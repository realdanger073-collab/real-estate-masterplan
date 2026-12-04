-- WhatsApp enquiries require name and phone, not a fabricated email.
-- Preserve existing records, email validation and admin-only read policies.
begin;

alter table public.inquiries alter column email drop not null;

alter policy "Visitors can submit inquiries" on public.inquiries
with check (
  char_length(name) between 2 and 120
  and (email is null or char_length(email) between 3 and 254)
  and phone is not null
  and char_length(phone) <= 40
  and regexp_replace(phone, '[().[:space:]-]', '', 'g') ~ '^[+]?[0-9]{8,15}$'
  and char_length(message) between 5 and 5000
  and status = 'new'
  and (
    plot_id is null or exists (
      select 1 from public.plots
      where plots.id = inquiries.plot_id
        and plots.is_published = true
        and plots.is_demo = false
    )
  )
);

insert into public.schema_migrations (version)
values ('20261204030326_whatsapp_inquiry_optional_email')
on conflict (version) do nothing;

commit;
