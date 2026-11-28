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
