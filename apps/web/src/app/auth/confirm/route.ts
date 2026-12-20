import { NextResponse, type NextRequest } from 'next/server';
import { serverSupabase } from '@/lib/supabase/server';
export async function GET(request: NextRequest) {
  const token_hash = request.nextUrl.searchParams.get('token_hash');
  const type = request.nextUrl.searchParams.get('type');
  const client = await serverSupabase();
  if (client && token_hash && (type === 'signup' || type === 'recovery' || type === 'email')) {
    const { error } = await client.auth.verifyOtp({ token_hash, type });
    if (!error) return NextResponse.redirect(new URL(type === 'recovery' ? '/auth/update-password' : '/', request.url));
  }
  return NextResponse.redirect(new URL('/login?error=verification', request.url));
}
