create table public.fleet_invitations (
 id uuid primary key default gen_random_uuid(),
 fleet_id uuid not null references public.fleets(id) on delete cascade,
 issuer uuid not null references auth.users(id) on delete cascade,
 recipient text not null check(length(recipient) between 3 and 254),
 expires_at timestamptz not null default now()+interval '7 days',
 accepted_by uuid references auth.users(id) on delete cascade,
 unique(fleet_id,recipient)
);
alter table public.fleet_invitations enable row level security;
revoke all on public.fleet_invitations from public, anon, authenticated;

create function public.fleet_invites_v1(action_name text, fleet uuid default null, email_address text default null, invitation uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare
 actor uuid:=auth.uid();
 mail text;
 dest text:=lower(trim(email_address));
 i public.fleet_invitations;
begin
 select lower(u.email) into mail from auth.users u where u.id=actor and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<now()) and u.deleted_at is null;
 if mail is null then raise exception 'Verified sign-in required'; end if;
 if action_name='inbox' then
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'label',f.name,'owner',u.email))
 from public.fleet_invitations a join public.fleets f on f.id=a.fleet_id and f.owner_id=a.issuer
 join auth.users u on u.id=a.issuer
 where a.recipient=mail and a.accepted_by is null and a.expires_at>now()),'[]'::jsonb);
 elsif action_name in ('list','invite') then
 if not exists(select from public.fleets f where f.id=fleet and f.owner_id=actor) then raise exception 'Owner required'; end if;
 if action_name='list' then
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'label',a.recipient,'state',case when a.accepted_by is not null then 'Member' when a.expires_at<=now() then 'Expired' else 'Pending' end)) from public.fleet_invitations a where a.fleet_id=fleet and a.issuer=actor),'[]'::jsonb);
 end if;
 if dest is null or dest=mail or dest !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then raise exception 'Enter another account email'; end if;
 if (select count(*) from public.fleet_invitations a where a.fleet_id=fleet and a.accepted_by is null and a.expires_at>now())>=100 then raise exception 'Pending invitation limit reached'; end if;
 insert into public.fleet_invitations(fleet_id,issuer,recipient) values(fleet,actor,dest)
 on conflict(fleet_id,recipient) do update set expires_at=now()+interval '7 days',issuer=actor where fleet_invitations.accepted_by is null;
 if not found then raise exception 'Already a member'; end if;
 return 'true';
 end if;
 select a.* into strict i from public.fleet_invitations a join public.fleets f on f.id=a.fleet_id and f.owner_id=a.issuer where a.id=invitation for update of a;
 if action_name='revoke' and actor=i.issuer then
 delete from public.fleet_members m where m.fleet_id=i.fleet_id and m.user_id=i.accepted_by and m.role='driver';
 elsif action_name in ('accept','decline') and i.recipient=mail and i.accepted_by is null and i.expires_at>now() and actor<>i.issuer then
 if action_name='accept' then
 insert into public.fleet_members(fleet_id,user_id,role) values(i.fleet_id,actor,'driver');
 update public.fleet_invitations set accepted_by=actor where id=i.id;
 return 'true';
 end if;
 else raise exception 'Invitation unavailable'; end if;
 delete from public.fleet_invitations where id=i.id;
 return 'true';
end $fn$;
revoke all on function public.fleet_invites_v1(text,uuid,text,uuid) from public,anon;
grant execute on function public.fleet_invites_v1(text,uuid,text,uuid) to authenticated;