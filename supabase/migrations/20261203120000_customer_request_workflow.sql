alter table public.customer_requests
  add column plot_id uuid references public.plots(id) on delete set null,
  add column assigned_to uuid references public.sales_members(user_id) on delete set null,
  add column followup_on date,
  add column internal_notes text not null default '' check (char_length(internal_notes) <= 2000),
  add column read_at timestamptz,
  add constraint customer_requests_interest_plot check (category = 'interest' or plot_id is null);

create index customer_requests_plot_idx on public.customer_requests (plot_id);
create index customer_requests_assignee_idx on public.customer_requests (assigned_to);
create index customer_requests_unread_idx on public.customer_requests (category, created_at desc) where read_at is null;

grant update (assigned_to, followup_on, internal_notes, read_at) on public.customer_requests to authenticated;
create policy "Administrators can list sales staff"
on public.sales_members for select to authenticated
using ((select public.is_admin()));
