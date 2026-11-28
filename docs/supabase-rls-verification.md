# Supabase RLS verification

## Automated baseline

Run the SQL regression file against the intended Supabase database after migrations have been applied:

```bash
supabase test db
```

The test at `supabase/tests/rls_enabled.test.sql` asserts that row-level security is enabled on:

- `profiles`
- `plots`
- `inquiries`
- `admin_audit_logs`

The test uses pgTAP and rolls back its transaction. Ensure the local Supabase test database has the same migrations as the target environment before running it.

## Required policy behavior checks

RLS being enabled is necessary but does not prove that the policies are correct. Before production approval, add and execute role-scoped tests for each behavior below using Supabase's `anon` and `authenticated` roles and representative JWT claims:

| Table | Anonymous visitor | Authenticated non-admin | Admin |
| --- | --- | --- | --- |
| `profiles` | Cannot read profile rows | Can read only their own profile; cannot change their role | Can read only what administration requires; role changes remain separately controlled |
| `plots` | Can read published, non-demo public records only | Same public read boundary; no writes | Can manage real records; demo records remain immutable |
| `inquiries` | Can submit a validated inquiry; cannot read, update, or delete inquiries | Cannot read or mutate other visitors' inquiries | Can read and update inquiries |
| `admin_audit_logs` | No access | No access | Read access for authorized administration; writes only through trusted database triggers/functions |

The table describes the intended access contract, not a claim that the current live policies have been verified. Confirm actual policy definitions and test each denied operation as well as each allowed operation. In particular, verify that a user cannot promote themselves by changing `profiles.role`, and that public inquiry submission does not grant public inquiry read access.

## Release gate

- Apply migrations to a disposable local Supabase instance first.
- Run `supabase test db` and retain the output.
- Add role/JWT-based policy tests for all four tables before marking the policy matrix complete.
- Repeat the checks against staging after applying the exact migration set.
- Never use a service-role key in browser code or commit secrets to the repository.

This baseline test file has been added to the repository, but it has not been executed in this environment. It does not replace role-scoped policy tests or a review of the deployed policies.
