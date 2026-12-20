import { redirect } from 'next/navigation';
import { serverSupabase } from '@/lib/supabase/server';
import { isRole } from '@/lib/types';
import { Entry } from '@/components/entry';

export default async function Home() {
  const supabase = await serverSupabase();
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    // This metadata selects presentation only; it never grants organization access.
    if (user) redirect(`/app/${isRole(user.user_metadata.role) ? user.user_metadata.role : 'creator'}/dashboard`);
  }
  return <Entry />;
}
