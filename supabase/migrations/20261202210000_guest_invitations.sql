create table public.guest_invitations (
  id uuid primary key default gen_random_uuid(),
  token uuid not null unique default gen_random_uuid(),
  guest_name text not null check (char_length(guest_name) between 1 and 120),
  message text not null check (char_length(message) between 1 and 1000),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz
);

alter table public.guest_invitations enable row level security;
revoke all on public.guest_invitations from public, anon, authenticated;
grant select, insert, update on public.guest_invitations to authenticated;
create policy "Administrators manage guest invitations"
on public.guest_invitations for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create function public.read_guest_invitation(invite_token uuid)
returns table (guest_name text, message text, expires_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select invitation.guest_name, invitation.message, invitation.expires_at
  from public.guest_invitations as invitation
  where invitation.token = invite_token
    and invitation.revoked_at is null
    and invitation.expires_at > now();
$$;

revoke all on function public.read_guest_invitation(uuid) from public, anon, authenticated;
grant execute on function public.read_guest_invitation(uuid) to anon, authenticated;
