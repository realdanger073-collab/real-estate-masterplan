# Database backup and restore runbook

## Backup cadence
- Enable the backup/PITR option appropriate to the Supabase plan and recovery objectives.
- Before every schema migration or bulk import, create a fresh export or provider backup.
- For production, record the backup timestamp, project reference, operator, and retention location.
- Store exports in approved encrypted storage with access limited to administrators.

## Restore procedure
1. Declare the recovery point and identify the target Supabase project.
2. Confirm the selected backup is complete and corresponds to the intended project.
3. Restore to a separate recovery project first when practical.
4. Verify table counts, RLS enablement, policies, storage bucket configuration, and admin profile membership.
5. Validate representative inquiry and plot records against the approved source.
6. Switch application configuration only after owner approval and successful smoke tests.
7. Record recovery duration, data-loss window, and any follow-up reconciliation.

## Important safeguards
- Never put database exports, credentials, or service-role keys in this Git repository.
- Do not assume a Git commit backs up Supabase data or storage objects.
- Keep storage object backup/restore separate from Postgres database backups.
- Test restore capability periodically; an untested backup is not a verified recovery plan.

## 2026-12-13 production gate follow-up

Read-only organization metadata confirms Free plan. Supabase does not promise automatic daily backups for Free. Do not mark this gate complete based on Cloudflare Paid or the synthetic restore. Actual production backup timestamp and retention remain unverified. Before authorized migration, the owner or authorized database operator must verify a private encrypted logical dump (roles/schema/data) using approved Supabase CLI access, record timestamp/checksum/retention without exposing data or credentials, and rehearse isolated restoration. Include separate Storage objects inventory and protected copies where applicable. Never store data dumps or secrets in the public GitHub repository, CI artifacts, or logs. No live dump or restore was performed in this read-only gate session. See https://supabase.com/docs/guides/platform/backups .

## Manual encrypted export (approved Free plan approach)

Use the existing Supabase Free and Cloudflare Workers Paid plans. No new service or purchase. An authorized operator must first obtain a read-only logical export using approved database tools; pg_dump/Supabase CLI were not found on the laptop PATH. Do not put live exports in this repo, cloud-synced folders or CI. Create %LOCALAPPDATA%/Awaed/Backups and verify restrictive NTFS ACLs for authorized operator and system only before placing any export there. Keep passphrase in approved independent password storage; use a unique strong randomly generated passphrase, at least 20 characters. No passphrase in command line, Git, logs or chat.

Run from this checkout in PowerShell: scripts/private-backup.ps1 -Mode encrypt -InputFile export.sql -OutputFile export.awaed.enc (use .\scripts\private-backup.ps1). Verify using -Mode verify -InputFile export.awaed.enc; decrypt only in an approved private recovery location with -Mode decrypt -InputFile export.awaed.enc -OutputFile recovery.sql. Tool uses AES-256-GCM and scrypt with random salt and nonce, authenticates before writing plaintext, refuses overwrites, requires files within private backup directory, and limits each file to 256 MiB. Keep encrypted copy and checksum in a separate approved access-controlled location; verify both copies, then remove plaintext through approved retention process. Tool does not itself export the database, set ACLs, manage keys, or erase original files. Never test restore on production. Six cryptographic tests and eight synthetic CLI checks passed; actual production backup remains required before migration. Backup storage objects separately if applicable.
