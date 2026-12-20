// Uses only the three fictional demo accounts; test publications are archived in finally.
import assert from 'node:assert/strict';
const base='http://127.0.0.1:3000';
async function session(role) {
 const result=await fetch(base+'/api/demo-login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({role})});
 assert.equal(result.status,200);
 const cookie=result.headers.getSetCookie().map(value=>value.split(';')[0]).join('; ');
 return (path,init={})=>fetch(base+path,{...init,headers:{Origin:base,Cookie:cookie,...init.headers}});
}
const [brand,creator,manager]=await Promise.all(['brand','creator','manager'].map(session));
const pending=[];
const write=async(request,post,id,revision)=>request('/api/community',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({post,...(id?{id,revision}:{})})});
const fixture={role:'brand',kind:'requirement',status:'draft',title:'QA verification — not an offer',body:'Fictional integration test of community publications. No commercial offer or real client.',author_name:'QA demo brand',client_name:'Fictional client without an account',country:'India',category:'Video',platforms:['YouTube'],budget:100,currency:'INR',due_date:null,deliverables:'Fictional sample video',usage_terms:'Test only, no rights are granted.',work_url:''};
try {
 for(const [request,fields] of [[brand,fixture],[manager,{...fixture,role:'manager',kind:'work',work_url:'https://example.com/work'}]]) {
  const created=await write(request,fields); assert.equal(created.status,201,await created.clone().text());
  const record=(await created.json()).post; const saved={request,record,fields};pending.push(saved);
  const privateFeed=await (await creator('/api/community')).json(); assert.equal(privateFeed.posts.some(p=>p.id===record.id),false);
  const published=await write(request,{...fields,status:'published'},record.id,record.revision);assert.equal(published.status,200);
  saved.record=(await published.json()).post;
  const publicFeed=await (await creator('/api/community')).json();assert.ok(publicFeed.posts.some(p=>p.id===record.id));
  assert.equal((await write(creator,{...fields,status:'published',title:'Attempted foreign edit'},record.id,saved.record.revision)).status,409);
  assert.equal((await write(request,fields,record.id,record.revision)).status,409);
  assert.equal((await request('/api/community?page=-1')).status,400);
 }
 assert.equal((await write(creator,{...fixture,role:'creator'})).status,400);
 console.log('PASS: real API create, reload, publish, cross-account visibility, stale-write protection, foreign-edit rejection and input guards.');
} finally {
 for(const {request,record,fields} of pending) {
  const archived=await write(request,{...fields,status:'archived'},record.id,record.revision); assert.equal(archived.status,200,'Archive QA fixture');
 }
 console.log('QA publications archived; no test offers remain on the member feed.');
}
