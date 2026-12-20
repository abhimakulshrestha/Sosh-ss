import test from 'node:test';
import assert from 'node:assert/strict';
import { postFields, postWrite } from '../apps/web/src/lib/community.ts';
import { signupDetails, authMessage } from '../apps/web/src/lib/onboarding.ts';
const post={role:'manager',kind:'work',status:'published',title:'A client campaign',body:'Creative direction and production for an external client.',author_name:'Example Agency',client_name:'Offline client',country:'India',category:'Film',platforms:['YouTube'],budget:null,currency:'INR',due_date:null,deliverables:'',usage_terms:'',work_url:'https://example.com/work'};
test('agency work does not require a client account, and publishing requires a safe work URL',()=>{
 assert.equal(postFields.parse(post).client_name,'Offline client');
 for(const work_url of ['', 'javascript:alert(1)','https://secret@example.com']) assert.equal(postFields.safeParse({...post,work_url}).success,false);
 assert.equal(postFields.safeParse({...post,status:'draft',work_url:''}).success,true);
});
test('requirements validate role, deliverables, currency and calendar dates',()=>{
 const requirement={...post,kind:'requirement',role:'brand',deliverables:'Three short videos',work_url:'',due_date:'2026-12-01',budget:12000};
 assert.equal(postFields.safeParse(requirement).success,true);
 for(const change of [{role:'creator'},{deliverables:''},{currency:'INVALID'},{budget:-1},{due_date:'2026-02-30'},{owner_id:'forged'}]) assert.equal(postFields.safeParse({...requirement,...change}).success,false);
});
test('edits require both post identity and revision',()=>{
 assert.equal(postWrite.safeParse({post}).success,true);
 assert.equal(postWrite.safeParse({post,id:'f7894657-2463-4df2-a1b8-47dd730913cd'}).success,false);
 assert.equal(postWrite.safeParse({post,id:'f7894657-2463-4df2-a1b8-47dd730913cd',revision:0}).success,true);
});
test('role onboarding collects company details without accepting authorization claims',()=>{
 const input={full_name:'Test Person',role:'manager',country:'India',company:'Example agency',specialty:'Social strategy',organization_type:'agency'};
 assert.equal(signupDetails.safeParse(input).success,true);
 assert.equal(signupDetails.safeParse({...input,company:''}).success,false);
 assert.equal(signupDetails.safeParse({...input,role:'creator',company:'',organization_type:'individual'}).success,true);
 assert.equal(signupDetails.safeParse({...input,is_admin:true}).success,false);
 assert.match(authMessage({code:'email_not_confirmed'}),/resend/);
 assert.match(authMessage({code:'over_email_send_rate_limit'}),/Wait/);
});
