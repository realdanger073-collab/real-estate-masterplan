# Security incident response

## First response
1. Treat suspected credential exposure, unauthorized admin access, unexpected data disclosure, or malicious content changes as incidents.
2. Record the time, affected service, observed behavior, relevant commit/deployment IDs, and evidence location.
3. Restrict access to the incident record to people who need it.
4. Notify the project owner and the organization's designated security contact using an independently verified channel. This repository does not define a contact address.

## Containment
- Revoke or rotate affected credentials in the provider dashboard; never paste secrets into issues or chat.
- Remove unauthorized administrator roles and invalidate affected sessions where supported.
- Pause risky deployments or uploads while preserving logs and evidence.
- Do not disable RLS as a workaround.

## Recovery
- Restore from a verified known-good deployment or backup.
- Review Supabase Auth users, admin profiles, RLS policies, storage objects, and recent data changes.
- Run the production smoke tests before reopening normal operations.
- Document scope, timeline, root cause, corrective actions, and notification decisions.

## Prevention
- Use least-privilege access and individual accounts.
- Keep service-role credentials out of client code and Git.
- Review admin membership and provider audit logs periodically.
- Maintain tested backups and a documented escalation contact outside this repository.
