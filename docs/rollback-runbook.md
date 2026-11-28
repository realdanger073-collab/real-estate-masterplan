# Rollback runbook

## Application rollback
1. Identify the last known-good deployment and its commit SHA in the hosting provider.
2. Confirm the incident is application-related and preserve relevant logs.
3. Use the hosting provider's rollback/promote-previous-deployment workflow.
4. Verify the rolled-back deployment is Ready.
5. Run the public-route, inquiry, admin-access, and health smoke tests.
6. Record the incident, affected commit, rollback deployment, and follow-up actions.

Do not force-push or rewrite shared Git history as a rollback method.

## Database rollback
- Review the exact migration's rollback instructions before applying any SQL.
- Take/export a backup before schema changes.
- Prefer a forward-fix for data migrations or destructive changes.
- Never drop tables, disable RLS, or delete records as an improvised rollback.
- For `20261128_quality_constraints`, the documented rollback removes only the email constraint and migration-ledger entry. It does not rewrite inquiry rows.

## Release safeguards
- Do not merge maintenance work into `main` without owner approval.
- Do not deploy while the hosting provider is rate-limiting builds.
- After rollback, keep the failing commit available for diagnosis and open a tracked corrective task.
