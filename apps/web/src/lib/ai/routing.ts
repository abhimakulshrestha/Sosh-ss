import type { AssistTask } from './schema';

export function modelRoute(task: AssistTask, agent: boolean, env: Record<string, string | undefined> = process.env) {
  const review = agent || ['brief', 'scope', 'report', 'plan'].includes(task);
  return {
    tier: review ? 'review' : 'economy',
    model: review ? env.GEMINI_REVIEW_MODEL || 'gemini-3.5-flash-lite' : env.GEMINI_ECONOMY_MODEL || 'gemini-3.1-flash-lite',
    reason: agent ? 'Bounded read-only tool use' : review ? 'Brief, scope or multi-step project analysis' : 'Short drafting, rewriting or summarization',
  };
}
