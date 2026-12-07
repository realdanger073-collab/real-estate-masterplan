-- MANUAL PREVIEW ONLY. NOT an auto-applied migration.
-- Gate: deployed server-only writer verified in live isolated Preview.
begin;
revoke insert on table public.inquiries from public, anon, authenticated;
-- Remove any column-level INSERT grants too, if present; fail closed before commit.
do $$
begin
  if has_table_privilege('anon','public.inquiries','INSERT')
     or has_table_privilege('authenticated','public.inquiries','INSERT')
     or exists (
       select 1 from pg_attribute a
       where a.attrelid='public.inquiries'::regclass and a.attnum>0 and not a.attisdropped
       and (has_column_privilege('anon','public.inquiries',a.attname,'INSERT')
         or has_column_privilege('authenticated','public.inquiries',a.attname,'INSERT'))
     )
     or not has_table_privilege('service_role','public.inquiries','INSERT')
  then raise exception 'Preview inquiry cutover privilege checks failed'; end if;
end $$;
commit;
-- Emergency rollback if the verified server writer fails:
-- grant insert on table public.inquiries to anon, authenticated;
-- Existing validated RLS policy is retained for rollback.
