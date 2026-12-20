begin;
create schema if not exists private;

create table public.user_profiles (
  owner_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('creator','brand','manager')),
  name text not null check (length(name) between 1 and 80),
  bio text not null default '' check (length(bio)<=1000),
  country text not null default '' check (length(country)<=80),
  specialty text not null default '' check (length(specialty)<=100),
  city text not null default '' check (length(city)<=80),
  timezone text not null default '' check (length(timezone)<=80),
  company text not null default '' check (length(company)<=120),
  website text not null default '' check (length(website)<=500 and (website='' or website like 'https://%')),
  languages text[] not null default '{}' check (cardinality(languages)<=20 and length(array_to_string(languages,','))<=1620),
  industries text[] not null default '{}' check (cardinality(industries)<=20 and length(array_to_string(industries,','))<=1620),
  services text[] not null default '{}' check (cardinality(services)<=20 and length(array_to_string(services,','))<=1620),
  availability text not null default 'unspecified' check (availability in ('unspecified','open','busy','unavailable')),
  contact_email text not null default '' check (length(contact_email)<=254),
  contact_phone text not null default '' check (length(contact_phone)<=30),
  socials jsonb not null default '[]' check (jsonb_typeof(socials)='array' and jsonb_array_length(socials)<=8 and octet_length(socials::text)<=5000),
  avatar_path text check (avatar_path is null or avatar_path ~ ('^'||owner_id::text||'/'||role||'/[a-f0-9-]{36}[.]webp$')),
  revision integer not null default 0 check (revision>=0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key(owner_id,role)
);
alter table public.user_profiles enable row level security;
revoke all on public.user_profiles from public, anon, authenticated;
grant select, insert, update on public.user_profiles to authenticated;
create policy "Owners read profiles" on public.user_profiles for select to authenticated
  using ((select auth.uid())=owner_id and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
create policy "Owners insert profiles" on public.user_profiles for insert to authenticated
  with check ((select auth.uid())=owner_id and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
create policy "Owners update profiles" on public.user_profiles for update to authenticated
  using ((select auth.uid())=owner_id and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false))
  with check ((select auth.uid())=owner_id and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));

-- Auth inserts have no end-user session; NEW.id is authoritative and the trigger is not executable by API roles.
create function private.sosh_create_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if not coalesce(new.is_anonymous,false) then
    insert into public.user_profiles(owner_id,role,name)
    values(new.id, case when new.raw_user_meta_data->>'role' in ('creator','brand','manager') then new.raw_user_meta_data->>'role' else 'creator' end,
      coalesce(nullif(left(trim(new.raw_user_meta_data->>'full_name'),80),''),'Your workspace')) on conflict do nothing;
  end if;
  return new;
end $$;
revoke all on function private.sosh_create_profile() from public, anon, authenticated;
create trigger sosh_profile_after_signup after insert on auth.users for each row execute function private.sosh_create_profile();
insert into public.user_profiles(owner_id,role,name)
select id, case when raw_user_meta_data->>'role' in ('creator','brand','manager') then raw_user_meta_data->>'role' else 'creator' end,
 coalesce(nullif(left(trim(raw_user_meta_data->>'full_name'),80),''),'Your workspace') from auth.users where not coalesce(is_anonymous,false)
on conflict do nothing;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('profile-photos','profile-photos',false,524288,array['image/webp'])
on conflict(id) do update set public=false,file_size_limit=524288,allowed_mime_types=array['image/webp'];
create policy "Owners read profile photos" on storage.objects for select to authenticated
using(bucket_id='profile-photos' and (storage.foldername(name))[1]=(select auth.uid())::text and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
create policy "Owners upload profile photos" on storage.objects for insert to authenticated
with check(bucket_id='profile-photos' and (storage.foldername(name))[1]=(select auth.uid())::text and (storage.foldername(name))[2] in ('creator','brand','manager')
 and name ~ '^[a-f0-9-]{36}/(creator|brand|manager)/[a-f0-9-]{36}[.]webp$' and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
create policy "Owners remove profile photos" on storage.objects for delete to authenticated
using(bucket_id='profile-photos' and (storage.foldername(name))[1]=(select auth.uid())::text and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));

create table private.ai_usage (
  request_id uuid primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  started_at timestamptz not null default clock_timestamp(),
  reserved_steps integer not null check (reserved_steps in (1,3)),
  finished_at timestamptz
);
alter table private.ai_usage enable row level security;
revoke all on private.ai_usage from public, anon, authenticated;
create index ai_usage_day on private.ai_usage(started_at);
create index ai_usage_owner_day on private.ai_usage(owner_id,started_at);
create index ai_usage_active on private.ai_usage(started_at) where finished_at is null;

-- A private definer is needed to serialize the installation-wide allowance without exposing other users' rows.
create function private.sosh_reserve_ai(p_request uuid,p_agent boolean) returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); steps integer:=case when p_agent then 3 else 1 end;
 day_start timestamptz:=date_trunc('day',clock_timestamp() at time zone 'UTC') at time zone 'UTC';
begin
 if actor is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(87632011);
 if exists(select 1 from private.ai_usage where request_id=p_request) then raise exception 'Request already attempted' using errcode='P0001'; end if;
 if exists(select 1 from private.ai_usage where finished_at is null and started_at>clock_timestamp()-interval '90 seconds') then raise exception 'Another request is running' using errcode='P0001'; end if;
 if (select coalesce(sum(reserved_steps),0) from private.ai_usage where started_at>=day_start)+steps>30
 or (select coalesce(sum(reserved_steps),0) from private.ai_usage where owner_id=actor and started_at>=day_start)+steps>15 then
   raise exception 'Daily model-step allowance reached' using errcode='P0001';
 end if;
 insert into private.ai_usage(request_id,owner_id,reserved_steps) values(p_request,actor,steps);
end $$;
create function private.sosh_finish_ai(p_request uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sign in required' using errcode='42501'; end if;
 update private.ai_usage set finished_at=coalesce(finished_at,clock_timestamp()) where request_id=p_request and owner_id=auth.uid();
end $$;
revoke all on function private.sosh_reserve_ai(uuid,boolean),private.sosh_finish_ai(uuid) from public,anon,authenticated;
grant usage on schema private to authenticated;
grant execute on function private.sosh_reserve_ai(uuid,boolean),private.sosh_finish_ai(uuid) to authenticated;
create function public.reserve_ai_usage(p_request uuid,p_agent boolean) returns void language sql security invoker set search_path='' as $$select private.sosh_reserve_ai(p_request,p_agent)$$;
create function public.finish_ai_usage(p_request uuid) returns void language sql security invoker set search_path='' as $$select private.sosh_finish_ai(p_request)$$;
revoke all on function public.reserve_ai_usage(uuid,boolean),public.finish_ai_usage(uuid) from public,anon,authenticated;
grant execute on function public.reserve_ai_usage(uuid,boolean),public.finish_ai_usage(uuid) to authenticated;
commit;
