import { Entry } from '@/components/entry';
import { redirect } from 'next/navigation';
import { serverSupabase } from '@/lib/supabase/server';
import { isRole } from '@/lib/types';

export default async function Login() {
  const client = await serverSupabase();
  const user = client ? (await client.auth.getUser()).data.user : null;
  if (user) redirect(`/app/${isRole(user.user_metadata.role) ? user.user_metadata.role : 'creator'}/dashboard`);
  return <Entry />;
}
