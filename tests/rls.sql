-- All fixtures and writes are rolled back. No email or persisted test account.
begin;
insert into auth.users (id, email) values
  ('04000000-0000-4000-8000-000000000001', 'sosh-rls-a@example.invalid'),
  ('04000000-0000-4000-8000-000000000002', 'sosh-rls-b@example.invalid');
insert into public.workspace_drafts (owner_id, role, data) values
  ('04000000-0000-4000-8000-000000000001', 'creator', '{}'),
  ('04000000-0000-4000-8000-000000000002', 'creator', '{}');
set local role authenticated;
select set_config('request.jwt.claim.sub', '04000000-0000-4000-8000-000000000001', true);
do $$
declare affected integer;
begin
  if (select count(*) from public.workspace_drafts) <> 1 then raise exception 'Cross-owner read leaked'; end if;
  update public.workspace_drafts set revision=1 where owner_id='04000000-0000-4000-8000-000000000002';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Cross-owner update succeeded'; end if;
  begin
    insert into public.workspace_drafts(owner_id, role, data) values ('04000000-0000-4000-8000-000000000002', 'brand', '{}');
    raise exception 'Cross-owner insert succeeded';
  exception when insufficient_privilege then null;
  end;
  update public.workspace_drafts set revision=1 where owner_id='04000000-0000-4000-8000-000000000001' and revision=0;
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'Owner update failed'; end if;
  update public.workspace_drafts set revision=2 where owner_id='04000000-0000-4000-8000-000000000001' and revision=0;
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Stale update succeeded'; end if;
  begin
    update public.workspace_drafts set owner_id='04000000-0000-4000-8000-000000000002';
    raise exception 'Owner reassignment succeeded';
  exception when insufficient_privilege then null;
  end;
end $$;
set local role anon;
do $$ begin
  begin
    perform * from public.workspace_drafts;
    raise exception 'Anonymous read succeeded';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
rollback;
select 'Owner isolation, anonymous denial and stale-write checks passed; fixtures rolled back' as result;
