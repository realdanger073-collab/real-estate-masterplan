-- Keep the property media bucket aligned with the application upload contract.
-- Application and Storage limits: 8 MiB, JPEG/PNG/WebP, properties/{propertyId}/...
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-media', 'project-media', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.schema_migrations (
  version text primary key,
  applied_at timestamptz not null default now()
);

-- All property media writes must stay inside the per-property folder.
drop policy if exists "Admins can upload project media" on storage.objects;
create policy "Admins can upload project media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'project-media'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'properties'
  and array_length(storage.foldername(name), 1) >= 2
);

drop policy if exists "Admins can update project media" on storage.objects;
create policy "Admins can update project media"
on storage.objects for update to authenticated
using (
  bucket_id = 'project-media'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'properties'
  and array_length(storage.foldername(name), 1) >= 2
)
with check (
  bucket_id = 'project-media'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'properties'
  and array_length(storage.foldername(name), 1) >= 2
);

drop policy if exists "Admins can delete project media" on storage.objects;
create policy "Admins can delete project media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'project-media'
  and public.is_admin()
  and (storage.foldername(name))[1] = 'properties'
  and array_length(storage.foldername(name), 1) >= 2
);

insert into public.schema_migrations(version)
values ('20261128_project_media_restrictions')
on conflict (version) do nothing;
