begin;

select plan(4);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'RLS is enabled on profiles'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.plots'::regclass),
  'RLS is enabled on plots'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.inquiries'::regclass),
  'RLS is enabled on inquiries'
);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.admin_audit_logs'::regclass),
  'RLS is enabled on admin_audit_logs'
);

select * from finish();

rollback;
