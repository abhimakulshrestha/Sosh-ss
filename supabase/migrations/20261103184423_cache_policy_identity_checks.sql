begin;
alter policy "Owners read profiles" on public.user_profiles
 using(owner_id=(select auth.uid()) and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
alter policy "Owners insert profiles" on public.user_profiles
 with check(owner_id=(select auth.uid()) and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
alter policy "Owners update profiles" on public.user_profiles
 using(owner_id=(select auth.uid()) and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false))
 with check(owner_id=(select auth.uid()) and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
alter policy "Members read publications and their own drafts" on public.community_posts
 using(not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false) and (status='published' or owner_id=(select auth.uid())));
alter policy "Owners create posts" on public.community_posts
 with check(owner_id=(select auth.uid()) and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
alter policy "Owners update posts" on public.community_posts
 using(owner_id=(select auth.uid()) and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false))
 with check(owner_id=(select auth.uid()) and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
create index community_posts_recent on public.community_posts(created_at desc,id) where status='published';
commit;
