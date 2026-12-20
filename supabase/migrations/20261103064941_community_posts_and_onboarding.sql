begin;
alter table public.user_profiles add column organization_type text not null default 'individual'
 check (organization_type in ('individual','brand','agency'));
update public.user_profiles set organization_type='brand' where role='brand';

create or replace function private.sosh_create_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(new.is_anonymous,false) then
  insert into public.user_profiles(owner_id,role,name,country,company,specialty,organization_type)
  values(new.id,case when new.raw_user_meta_data->>'role' in ('creator','brand','manager') then new.raw_user_meta_data->>'role' else 'creator' end,
   coalesce(nullif(left(trim(new.raw_user_meta_data->>'full_name'),80),''),'Your workspace'),
   left(coalesce(new.raw_user_meta_data->>'country',''),80),left(coalesce(new.raw_user_meta_data->>'company',''),120),
   left(coalesce(new.raw_user_meta_data->>'specialty',''),100),
   case when new.raw_user_meta_data->>'organization_type' in ('individual','brand','agency') then new.raw_user_meta_data->>'organization_type' else 'individual' end)
  on conflict do nothing;
 end if;
 return new;
end $$;
revoke all on function private.sosh_create_profile() from public,anon,authenticated;

-- A publication is deliberately separate from private workspace drafts and contact details.
create table public.community_posts (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null,
 role text not null check(role in ('creator','brand','manager')),
 kind text not null check(kind in ('requirement','work')),
 status text not null default 'draft' check(status in ('draft','published','archived')),
 title text not null check(length(title) between 3 and 120),
 body text not null check(length(body) between 20 and 4000),
 author_name text not null check(length(author_name) between 1 and 120),
 client_name text not null default '' check(length(client_name)<=120),
 country text not null check(length(country) between 2 and 80),
 category text not null check(length(category) between 2 and 80),
 platforms text[] not null default '{}' check(cardinality(platforms)<=10 and length(array_to_string(platforms,','))<=500),
 budget numeric(12,2) check(budget between 0 and 100000000),
 currency text not null default 'USD' check(currency in ('USD','INR','EUR','GBP','CAD','AUD','SGD','AED','JPY')),
 due_date date,
 deliverables text not null default '' check(length(deliverables)<=1000),
 usage_terms text not null default '' check(length(usage_terms)<=1000),
 work_url text not null default '' check(length(work_url)<=500 and (work_url='' or work_url ~ '^https://[^/@:]+([.:/]|$)')),
 revision integer not null default 0 check(revision>=0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 foreign key(owner_id,role) references public.user_profiles(owner_id,role) on delete cascade,
 check(kind<>'requirement' or role in ('brand','manager')),
 check(status<>'published' or kind<>'requirement' or length(deliverables)>=3),
 check(status<>'published' or kind<>'work' or length(work_url)>8)
);
create index community_posts_feed on public.community_posts(kind,created_at desc,id) where status='published';
create index community_posts_owner on public.community_posts(owner_id,role,created_at desc);
alter table public.community_posts enable row level security;
revoke all on public.community_posts from public,anon,authenticated;
grant select,insert,update on public.community_posts to authenticated;
create policy "Members read publications and their own drafts" on public.community_posts for select to authenticated
 using(not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) and (status='published' or owner_id=(select auth.uid())));
create policy "Owners create posts" on public.community_posts for insert to authenticated
 with check(owner_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
create policy "Owners update posts" on public.community_posts for update to authenticated
 using(owner_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false))
 with check(owner_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));

-- Bound direct Data API writes too; roles select presentation, never organization authority.
create function private.sosh_post_limits() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if TG_OP='INSERT' then
  perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text,0));
  if (select count(*) from public.community_posts where owner_id=new.owner_id)>=200 then raise exception 'Post limit reached'; end if;
 else
  if new.owner_id<>old.owner_id or new.role<>old.role or new.id<>old.id or new.created_at<>old.created_at then raise exception 'Post identity cannot change'; end if;
  new.revision:=old.revision+1;
 end if;
 new.updated_at:=now();
 return new;
end $$;
revoke all on function private.sosh_post_limits() from public,anon,authenticated;
create trigger sosh_post_limits before insert or update on public.community_posts for each row execute function private.sosh_post_limits();
commit;
