import { NextRequest, NextResponse } from 'next/server';
import { serverSupabase } from './supabase/server';

export const privateJson = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
export function sameOrigin(request: NextRequest) { return request.headers.get('origin') === `${request.nextUrl.protocol}//${request.headers.get('host')}`; }
export async function signedIn() {
  const client = await serverSupabase();
  if (!client) return null;
  const { data: { user }, error } = await client.auth.getUser();
  return !error && user && !user.is_anonymous ? { client, user } : null;
}
export async function readLimited(request: Request, limit: number) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Missing request body.');
  const chunks: Uint8Array[] = []; let size = 0;
  for (;;) { const item = await reader.read(); if (item.done) break; size += item.value.byteLength; if (size > limit) { await reader.cancel(); throw new Error('Request is too large.'); } chunks.push(item.value); }
  return Buffer.concat(chunks);
}
