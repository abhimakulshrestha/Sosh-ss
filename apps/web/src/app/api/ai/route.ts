import { NextRequest, NextResponse } from 'next/server';
import { createGoogle } from '@ai-sdk/google';
import { z } from 'zod';
import { serverSupabase } from '@/lib/supabase/server';
import { inputSchema, taskNames, type AssistTask } from '@/lib/ai/schema';
import { modelRoute } from '@/lib/ai/routing';
import { runModel } from '@/lib/ai/model';
import { reserveSharedUsage, UsageLimitError } from '@/lib/ai/shared-usage';

export const runtime = 'nodejs';
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
function configuration() {
  const configured = !!process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  return { configured, enabled: configured && process.env.AI_ENABLED === 'true', usageStore: 'supabase', routes: Object.fromEntries(Object.keys(taskNames).map(task => [task, modelRoute(task as AssistTask, false)])), agentRoute: modelRoute('plan', true) };
}
export async function GET() { return json({ ...configuration(), provider: 'Gemini', requiresSignIn: true, dailyModelSteps: 30, perUserModelSteps: 15, maxAgentSteps: 3 }); }

const requestSchema = z.object({ id: z.string().uuid(), agent: z.boolean(), consent: z.literal(true), input: inputSchema }).strict();
export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== `${request.nextUrl.protocol}//${request.headers.get('host')}`) return json({ error: 'Invalid request origin.' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'JSON required.' }, 415);
  if (!configuration().enabled) return json({ error: 'Gemini is disabled. Local checks and templates remain available.' }, 503);
  let user; let client;
  try { client = await serverSupabase(); user = client ? (await client.auth.getUser()).data.user : null; }
  catch { return json({ error: 'Sign-in verification is unavailable. No model call was made.' }, 503); }
  if (!client || !user || user.is_anonymous) return json({ error: 'Sign in to use Gemini. Demo workspaces support local checks and templates.' }, 401);
  const reader = request.body?.getReader();
  if (!reader) return json({ error: 'Missing request.' }, 400);
  const chunks: Uint8Array[] = []; let size = 0;
  try {
    for (;;) { const chunk = await reader.read(); if (chunk.done) break; size += chunk.value.byteLength; if (size > 28000) { await reader.cancel(); return json({ error: 'Select less context. The request is too large.' }, 413); } chunks.push(chunk.value); }
  } catch { return json({ error: 'The request was interrupted.' }, 400); }
  let parsed;
  try { parsed = requestSchema.parse(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { return json({ error: 'Invalid task or context. No model call was made.' }, 400); }
  if (parsed.input.task === 'report' && new Set(parsed.input.context.projects.map(p => p.brand)).size > 1) return json({ error: 'Select one client for each report.' }, 400);
  if (parsed.input.task === 'report' && (parsed.input.context.notes.length || parsed.input.context.events.length)) return json({ error: 'Client reports cannot use unscoped notes or activity.' }, 400);
  let finish: (() => Promise<void>) | undefined;
  try { finish = await reserveSharedUsage(client, parsed.id, parsed.agent); }
  catch (error) {
    const expected = error instanceof UsageLimitError;
    return json({ error: expected ? error.message : 'Usage meter unavailable. No model call was made.' }, expected ? 429 : 503);
  }
  try {
    const google = createGoogle({ apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY });
    const route = modelRoute(parsed.input.task, parsed.agent);
    const output = await runModel(google(route.model), parsed.input, parsed.agent, AbortSignal.any([request.signal, AbortSignal.timeout(45000)]));
    return json({ ...output, model: route.model, tier: route.tier });
  } catch (error) {
    const interrupted = request.signal.aborted || (error instanceof Error && /abort|timeout/i.test(error.name));
    return json({ error: interrupted ? 'Generation stopped. Nothing was applied. A started provider call may still count toward usage.' : 'Gemini could not return a valid proposal. Nothing was applied. Check the configured model, key and quota, or use local tools.' }, interrupted ? 408 : 502);
  } finally { try { await finish?.(); } catch { /* Reserved steps remain counted; only the concurrency lock expires after 90 seconds. */ } }
}
