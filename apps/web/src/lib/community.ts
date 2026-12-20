import { z } from 'zod';
export const postFields = z.object({
  role:z.enum(['creator','brand','manager']), kind:z.enum(['requirement','work']), status:z.enum(['draft','published','archived']),
  title:z.string().trim().min(3).max(120), body:z.string().trim().min(20).max(4000),
  author_name:z.string().trim().min(1).max(120), client_name:z.string().trim().max(120),
  country:z.string().trim().min(2).max(80), category:z.string().trim().min(2).max(80),
  platforms:z.array(z.string().trim().min(1).max(40)).max(10), budget:z.number().min(0).max(100000000).nullable(),
  currency:z.enum(['USD','INR','EUR','GBP','CAD','AUD','SGD','AED','JPY']),
  due_date:z.iso.date().nullable(), deliverables:z.string().trim().max(1000), usage_terms:z.string().trim().max(1000),
  work_url:z.string().trim().max(500).refine(value => { if(!value) return true; try { const url=new URL(value); return url.protocol==='https:' && !url.username && !url.password; } catch { return false; } },'Use an HTTPS link without credentials.'),
}).strict().superRefine((post,ctx)=>{
  if(post.kind==='requirement' && post.role==='creator') ctx.addIssue({code:'custom',message:'Requirements are posted by brands or managers.',path:['kind']});
  if(post.status==='published' && post.kind==='requirement' && post.deliverables.length<3) ctx.addIssue({code:'custom',message:'Describe the deliverables before publishing.',path:['deliverables']});
  if(post.status==='published' && post.kind==='work' && !post.work_url) ctx.addIssue({code:'custom',message:'Add a link to the work before publishing.',path:['work_url']});
});
export const postWrite=z.object({post:postFields,id:z.uuid().optional(),revision:z.number().int().min(0).max(2147483646).optional()}).strict().refine(value=>Boolean(value.id)===(value.revision!==undefined),'An edit needs its ID and revision.');
export type PostFields=z.infer<typeof postFields>;
export type CommunityPost=PostFields & {id:string;owner_id:string;revision:number;created_at:string};
