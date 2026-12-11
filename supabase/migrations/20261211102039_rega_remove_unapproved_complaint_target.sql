-- Preview migration applied 2026-12-11. Production requires separate approval.
alter table public.rega_complaints alter column due_at drop default, alter column due_at drop not null;
comment on column public.rega_complaints.due_at is 'Optional company-approved case deadline; no default target or statutory SLA implied.';
