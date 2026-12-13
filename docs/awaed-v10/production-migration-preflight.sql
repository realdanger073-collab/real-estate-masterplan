-- READ ONLY preflight. No migration or write.
begin read only;
select current_database() as database_name,
  to_regprocedure('public.is_admin()') is not null as is_admin_exists,
  to_regclass('public.sales_members') is not null as sales_members_exists,
  to_regclass('auth.users') is not null as auth_users_exists,
  to_regprocedure('auth.uid()') is not null as auth_uid_exists,
  to_regprocedure('auth.jwt()') is not null as auth_jwt_exists,
  to_regclass('public.rega_complaints') is not null as complaints_exists,
  to_regclass('public.rega_license_register') is not null as licenses_exists,
  to_regclass('public.rega_reviewer_access') is not null as reviewer_exists;
select table_name,column_name,data_type from information_schema.columns
where table_schema='public' and table_name='sales_members' and column_name in ('active','user_id');
rollback;
