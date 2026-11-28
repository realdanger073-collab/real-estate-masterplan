# Supabase policy verification matrix

Run these checks against a non-production Supabase project after applying the schema and migrations. Use separate anonymous and authenticated sessions; never use a service-role key for these checks.

| Actor | Operation | Expected result |
|---|---|---|
| Anonymous | Select published non-demo plots | Allowed |
| Anonymous | Select unpublished or demo plots | No rows |
| Anonymous | Insert valid inquiry without plot reference | Allowed |
| Anonymous | Insert inquiry with non-public/demo plot id | Rejected |
| Anonymous | Select inquiries | Rejected |
| Authenticated viewer | Select own profile | Allowed |
| Authenticated viewer | Mutate plots or read inquiries | Rejected |
| Admin | Create/update/delete real plots | Allowed |
| Admin | Update inquiry status | Allowed |
| Admin | Modify demo plot records | Rejected by app guard; verify database expectations |
| Admin | Read audit log | Allowed |
| Anonymous | Read audit log | Rejected |

Record project, migration versions, date, actor, operation, and observed result in the release record. Do not mark policy tests complete until each row has been executed and evidence retained.
