import type { SupabaseClient } from '@supabase/supabase-js';

export class UsageLimitError extends Error {}
export async function reserveSharedUsage(client: SupabaseClient, requestId: string, agent: boolean) {
  const { error } = await client.rpc('reserve_ai_usage', { p_request: requestId, p_agent: agent });
  if (error) {
    if (error.code === 'P0001' && /allowance|running|attempted/i.test(error.message)) throw new UsageLimitError(error.message);
    throw new Error('Shared usage meter unavailable. No model call was made.');
  }
  return async () => {
    const { error: finishError } = await client.rpc('finish_ai_usage', { p_request: requestId });
    if (finishError) throw new Error('Usage completion could not be recorded. The reservation remains counted.');
  };
}
