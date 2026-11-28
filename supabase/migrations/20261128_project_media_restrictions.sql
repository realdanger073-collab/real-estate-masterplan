-- Ensure the bucket exists on installations that apply migrations without the baseline schema.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-media', 'project-media', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Ensure the migration ledger exists regardless of application order.
create table if not exists public.schema_migrations (
  version text primary key,
  applied_at timestamptz not null default now()
);

-- Restrict project media uploads to a stable project folder and safe image formats.
update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif']
where id = 'project-media';

drop policy if exists "Admins can upload project media" on storage.objects;
create policy "Admins can upload project media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'project-media'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'properties'
);

drop policy if exists "Admins can update project media" on storage.objects;
create policy "Admins can update project media"
on storage.objects for update to authenticated
using (
  bucket_id = 'project-media'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'waleed-masterplan'
)
with check (
  bucket_id = 'project-media'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'waleed-masterplan'
);

drop policy if exists "Admins can delete project media" on storage.objects;
create policy "Admins can delete project media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'project-media'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'waleed-masterplan'
);

insert into public.schema_migrations(version)
values ('20261128_project_media_restrictions')
on conflict (version) do nothing;
