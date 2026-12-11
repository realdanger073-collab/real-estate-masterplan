alter table public.rega_complaints add column action_summary text check (action_summary is null or char_length(action_summary) between 5 and 1000);
alter table public.rega_complaints add column privacy_policy_version text not null default 'rega-draft-2026-12-10';
alter table public.rega_complaints add column privacy_acknowledged_at timestamptz not null default statement_timestamp();
grant select(action_summary) on public.rega_complaints to authenticated;
grant update(action_summary) on public.rega_complaints to authenticated;
create or replace function public.rega_complaint_transition() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.status = old.status then raise exception 'status transition required' using errcode='23514'; end if;
 if not ((old.status='received' and new.status='reviewing') or (old.status='reviewing' and new.status='resolved') or (old.status='resolved' and new.status in ('closed','reviewing'))) then
 raise exception 'invalid complaint transition' using errcode='23514'; end if;
 if auth.uid() is null then raise exception 'actor required' using errcode='42501'; end if;
 if new.action_summary is null or char_length(btrim(new.action_summary)) not between 5 and 1000 then raise exception 'action summary required' using errcode='23514'; end if;
 new.history:=old.history||jsonb_build_array(jsonb_build_object('status',new.status,'at',statement_timestamp(),'actor',auth.uid(),'summary',btrim(new.action_summary)));
 return new;
end;
$$;
-- The trigger also intercepts attempts to edit the summary without a transition.
drop trigger rega_complaint_transition on public.rega_complaints;
create trigger rega_complaint_transition before update of status,action_summary on public.rega_complaints for each row execute function public.rega_complaint_transition();
revoke execute on function public.rega_complaint_transition() from public,anon,authenticated;
