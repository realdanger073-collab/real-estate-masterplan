-- Apply only to kjajmbhuntdouhockaao. Remove this lock only after official
-- reconciliation and the owner's approval for the staged batch.
alter table public.plots add constraint doha_reference_drafts_unpublished
check (not is_published or id::text not like 'da722001-0510-4000-8000-%');
