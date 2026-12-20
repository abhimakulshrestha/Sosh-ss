import { NextRequest } from 'next/server';
import { privateJson as json, sameOrigin, readLimited, signedIn } from '@/lib/api';
import { postWrite } from '@/lib/community';
export async function GET(request:NextRequest) {
  try {
    const auth=await signedIn(); if(!auth) return json({error:'Please sign in.'},401);
    const kind=request.nextUrl.searchParams.get('kind'); const own=request.nextUrl.searchParams.get('own')==='true';
    const page=Number(request.nextUrl.searchParams.get('page') || '1');
    if(!Number.isInteger(page)||page<1||page>1000||(kind && !['work','requirement'].includes(kind))) return json({error:'Invalid filters.'},400);
    let query=auth.client.from('community_posts').select('*').order('created_at',{ascending:false}).order('id').range((page-1)*12,page*12);
    query=own?query.eq('owner_id',auth.user.id):query.eq('status','published');
    if(kind) query=query.eq('kind',kind);
    const {data,error}=await query;
    if(error) return json({error:'The community board is temporarily unavailable.'},503);
    return json({posts:data.slice(0,12),hasMore:data.length>12,userId:auth.user.id});
  } catch { return json({error:'The community board could not be loaded.'},503); }
}
export async function POST(request:NextRequest) {
  if(!sameOrigin(request)) return json({error:'Invalid origin.'},403);
  if(!request.headers.get('content-type')?.startsWith('application/json')) return json({error:'JSON required.'},415);
  try {
    const auth=await signedIn(); if(!auth) return json({error:'Please sign in.'},401);
    if(!auth.user.email_confirmed_at) return json({error:'Confirm your email before publishing.'},403);
    let value; try { value=postWrite.parse(JSON.parse((await readLimited(request,20000)).toString('utf8'))); } catch { return json({error:'Check the post fields, links and publishing requirements.'},400); }
    const {post,id,revision}=value;
    const result=id
      ?await auth.client.from('community_posts').update(post).eq('id',id).eq('owner_id',auth.user.id).eq('role',post.role).eq('revision',revision!).select('*').maybeSingle()
      :await auth.client.from('community_posts').insert({...post,owner_id:auth.user.id}).select('*').single();
    if(!result.error&&!result.data) return json({error:'This post changed elsewhere. Reload before editing.'},409);
    if(result.error) return json({error:result.error.code==='23503'?'Save your account profile before creating a post.':'Post could not be saved. Check your profile and the 200-post account limit.'},400);
    return json({post:result.data},id?200:201);
  } catch { return json({error:'Post service is temporarily unavailable.'},503); }
}
