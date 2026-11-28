-- Extend land listings with the fields required by the approved property website scope.
-- Existing plot records remain unpublished until an administrator completes and publishes them.
alter table public.plots
  add column if not exists title text,
  add column if not exists description text,
  add column if not exists location_label text,
  add column if not exists google_maps_url text,
  add column if not exists cover_image_url text,
  add column if not exists gallery_images text[] not null default '{}';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'plots_title_length_check' and conrelid = 'public.plots'::regclass) then
    alter table public.plots add constraint plots_title_length_check
      check (title is null or char_length(title) between 3 and 160);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plots_description_length_check' and conrelid = 'public.plots'::regclass) then
    alter table public.plots add constraint plots_description_length_check
      check (description is null or char_length(description) <= 8000);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plots_location_label_length_check' and conrelid = 'public.plots'::regclass) then
    alter table public.plots add constraint plots_location_label_length_check
      check (location_label is null or char_length(location_label) <= 240);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plots_google_maps_url_check' and conrelid = 'public.plots'::regclass) then
    alter table public.plots add constraint plots_google_maps_url_check
      check (google_maps_url is null or google_maps_url ~ '^https://(maps[.]app[.]goo[.]gl|([a-z0-9-]+[.])*google[.](com|sa))(/|$)');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plots_cover_image_url_check' and conrelid = 'public.plots'::regclass) then
    alter table public.plots add constraint plots_cover_image_url_check
      check (cover_image_url is null or char_length(cover_image_url) <= 2048);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plots_gallery_images_count_check' and conrelid = 'public.plots'::regclass) then
    alter table public.plots add constraint plots_gallery_images_count_check
      check (cardinality(gallery_images) <= 30);
  end if;
end $$;

create index if not exists plots_public_listing_idx
  on public.plots (created_at desc)
  where is_published = true and is_demo = false;

comment on column public.plots.title is 'Public property title shown in listings and property details.';
comment on column public.plots.description is 'Administrator-managed property description.';
comment on column public.plots.location_label is 'Human-readable property location.';
comment on column public.plots.google_maps_url is 'HTTPS Google Maps URL for the property.';
comment on column public.plots.cover_image_url is 'Public cover image URL stored in project-media.';
comment on column public.plots.gallery_images is 'Public gallery image URLs, maximum 30.';
