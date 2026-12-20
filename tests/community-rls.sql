begin;
do $$declare test_id uuid:=gen_random_uuid(); begin
 insert into auth.users(id,email,is_anonymous,raw_user_meta_data) values(test_id,'onboarding-rollback@example.invalid',false,'{"full_name":"QA Agency","role":"manager","country":"India","company":"Test Studio","specialty":"Campaign production","organization_type":"agency"}'::jsonb);
 if not exists(select 1 from public.user_profiles where owner_id=test_id and role='manager' and country='India' and company='Test Studio' and specialty='Campaign production' and organization_type='agency') then raise exception 'Signup metadata did not reach the canonical profile'; end if;
end $$;
select set_config('test.brand',(select id::text from auth.users where email='brand@soshss-demo.example'),true);
select set_config('test.creator',(select id::text from auth.users where email='creator@soshss-demo.example'),true);
select set_config('request.jwt.claims',json_build_object('sub',current_setting('test.brand'),'role','authenticated','is_anonymous',false)::text,true);
set local role authenticated;
insert into public.community_posts(id,owner_id,role,kind,status,title,body,author_name,country,category,deliverables)
 values('f7c2d946-4444-4444-8444-000000000001',auth.uid(),'brand','requirement','draft','RLS private test','This is a rollback-only test of private brief isolation.','Test brand','India','Film','Three films');
insert into public.community_posts(id,owner_id,role,kind,status,title,body,author_name,country,category,deliverables)
 values('f7c2d946-4444-4444-8444-000000000002',auth.uid(),'brand','requirement','published','RLS published test','This is a rollback-only test of published brief visibility.','Test brand','India','Film','Three films');
reset role;
select set_config('request.jwt.claims',json_build_object('sub',current_setting('test.creator'),'role','authenticated','is_anonymous',false)::text,true);
set local role authenticated;
do $$declare affected integer; begin
 if exists(select 1 from public.community_posts where id='f7c2d946-4444-4444-8444-000000000001') then raise exception 'Private draft exposed'; end if;
 if not exists(select 1 from public.community_posts where id='f7c2d946-4444-4444-8444-000000000002') then raise exception 'Published brief not visible'; end if;
 update public.community_posts set title='Unauthorized edit' where id='f7c2d946-4444-4444-8444-000000000002';
 get diagnostics affected=row_count; if affected<>0 then raise exception 'Cross-owner update allowed'; end if;
 if exists(select 1 from public.user_profiles where owner_id=current_setting('test.brand')::uuid) then raise exception 'Private profile exposed'; end if;
 begin
  insert into public.community_posts(owner_id,role,kind,title,body,author_name,country,category) values(current_setting('test.brand')::uuid,'brand','requirement','Forged ownership','This must never be inserted into another owner account.','Forgery','India','Film');
  raise exception 'Forged ownership allowed';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
select set_config('request.jwt.claims',json_build_object('sub',current_setting('test.brand'),'role','authenticated','is_anonymous',false)::text,true);
set local role authenticated;
do $$declare affected integer; begin
 update public.community_posts set status='archived' where id='f7c2d946-4444-4444-8444-000000000002' and revision=0;
 if not exists(select 1 from public.community_posts where id='f7c2d946-4444-4444-8444-000000000002' and revision=1 and status='archived') then raise exception 'Revision/archival failed'; end if;
 update public.community_posts set title='Stale update' where id='f7c2d946-4444-4444-8444-000000000002' and revision=0;
 get diagnostics affected=row_count; if affected<>0 then raise exception 'Stale update matched'; end if;
end $$;
reset role;
select set_config('request.jwt.claims',json_build_object('sub',current_setting('test.creator'),'role','authenticated','is_anonymous',true)::text,true);
set local role authenticated;
do $$begin if exists(select 1 from public.community_posts) then raise exception 'Anonymous auth user can see board'; end if; end $$;
reset role;
set local role anon;
do $$begin begin perform 1 from public.community_posts; raise exception 'Unauthenticated read allowed'; exception when insufficient_privilege then null; end; end $$;
reset role;
select 'PASS: draft isolation, published visibility, owner writes, private-profile isolation, revisions and anonymous denial. All fixtures rolled back.' as result;
rollback;
