begin;
select pg_advisory_xact_lock(87632011);
select set_config('test.creator',(select id::text from auth.users where email='creator@soshss-demo.example'),true);
select set_config('test.brand',(select id::text from auth.users where email='brand@soshss-demo.example'),true);
-- Isolate counter assertions under the same lock as production requests; ROLLBACK restores existing counters.
delete from private.ai_usage;
select set_config('request.jwt.claims',json_build_object('sub',current_setting('test.creator'),'role','authenticated','is_anonymous',false)::text,true);
set local role authenticated;
do $$declare n integer; before_revision integer; rid uuid;
begin
 if (select count(*) from public.user_profiles)<>1 then raise exception 'Profile owner isolation failed'; end if;
 if exists(select 1 from public.user_profiles where owner_id=current_setting('test.brand')::uuid) then raise exception 'Cross-user profile read'; end if;
 begin update public.user_profiles set owner_id=current_setting('test.brand')::uuid where owner_id=auth.uid(); raise exception 'Ownership change allowed'; exception when insufficient_privilege then null; end;
 begin update public.user_profiles set avatar_path=current_setting('test.brand')||'/creator/11111111-1111-1111-1111-111111111111.webp' where owner_id=auth.uid(); raise exception 'Foreign avatar allowed'; exception when check_violation then null; end;
 select revision into before_revision from public.user_profiles where owner_id=auth.uid() and role='creator';
 update public.user_profiles set revision=revision+1 where owner_id=auth.uid() and role='creator' and revision=before_revision;
 update public.user_profiles set bio='stale overwrite' where owner_id=auth.uid() and role='creator' and revision=before_revision;
 get diagnostics n=row_count; if n<>0 then raise exception 'Stale update matched'; end if;
 if exists(select 1 from storage.objects where bucket_id='profile-photos' and (storage.foldername(name))[1]<>auth.uid()::text) then raise exception 'Cross-user photo read'; end if;
 begin insert into storage.objects(bucket_id,name) values('profile-photos',current_setting('test.brand')||'/creator/11111111-1111-1111-1111-111111111111.webp'); raise exception 'Cross-user photo write allowed'; exception when insufficient_privilege then null; end;
 rid=gen_random_uuid(); perform public.reserve_ai_usage(rid,true);
 begin perform public.reserve_ai_usage(gen_random_uuid(),false); raise exception 'Concurrent reservation allowed'; exception when raise_exception then if sqlerrm<>'Another request is running' then raise; end if; end;
 perform public.finish_ai_usage(rid);
 begin perform public.reserve_ai_usage(rid,false); raise exception 'Duplicate reservation allowed'; exception when raise_exception then if sqlerrm<>'Request already attempted' then raise; end if; end;
 for n in 1..4 loop rid=gen_random_uuid(); perform public.reserve_ai_usage(rid,true); perform public.finish_ai_usage(rid); end loop;
 begin perform public.reserve_ai_usage(gen_random_uuid(),false); raise exception 'Personal allowance exceeded'; exception when raise_exception then if sqlerrm<>'Daily model-step allowance reached' then raise; end if; end;
end $$;
reset role;
select set_config('request.jwt.claims',json_build_object('sub',current_setting('test.brand'),'role','authenticated','is_anonymous',false)::text,true);
set local role authenticated;
do $$declare n integer; rid uuid; begin
 for n in 1..5 loop rid=gen_random_uuid(); perform public.reserve_ai_usage(rid,true); perform public.finish_ai_usage(rid); end loop;
 begin perform public.reserve_ai_usage(gen_random_uuid(),false); raise exception 'Global allowance exceeded'; exception when raise_exception then if sqlerrm<>'Daily model-step allowance reached' then raise; end if; end;
end $$;
reset role;
select set_config('request.jwt.claims',json_build_object('sub',current_setting('test.creator'),'role','authenticated','is_anonymous',true)::text,true);
set local role authenticated;
do $$begin
 if exists(select 1 from public.user_profiles) then raise exception 'Anonymous auth user read profiles'; end if;
 begin perform public.reserve_ai_usage(gen_random_uuid(),false); raise exception 'Anonymous auth user reserved usage'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role anon;
do $$begin
 begin perform 1 from public.user_profiles; raise exception 'Unauthenticated profile read allowed'; exception when insufficient_privilege then null; end;
 begin perform public.reserve_ai_usage(gen_random_uuid(),false); raise exception 'Unauthenticated usage reserve allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'Profile, storage, revision, anonymous-access and shared-budget assertions passed; fixture changes roll back.' as result;
rollback;
