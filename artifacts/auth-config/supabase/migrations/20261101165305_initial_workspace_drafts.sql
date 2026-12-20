create table public.workspace_drafts (
  owner_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('creator', 'brand', 'manager')),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 262144),
  revision integer not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now(),
  primary key (owner_id, role)
);

alter table public.workspace_drafts enable row level security;
revoke all on public.workspace_drafts from anon, authenticated;
grant select, insert, update on public.workspace_drafts to authenticated;

create policy "Owners read their drafts" on public.workspace_drafts
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Owners create their drafts" on public.workspace_drafts
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Owners update their drafts" on public.workspace_drafts
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

;
