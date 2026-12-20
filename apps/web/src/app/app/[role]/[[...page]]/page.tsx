import { notFound, redirect } from 'next/navigation';
import { Workspace } from '@/components/workspace';
import { serverSupabase } from '@/lib/supabase/server';
import { isRole } from '@/lib/types';

export default async function AppPage({ params }: { params: Promise<{ role: string; page?: string[] }> }) {
  const { role, page = ['dashboard'] } = await params;
  if (!isRole(role) || !['dashboard', 'board', 'discover', 'calendar', 'projects', 'campaigns', 'inbox', 'portfolio', 'settings', 'clients'].includes(page[0])) notFound();
  if (page.length > 2 || (page.length === 2 && page[0] !== 'projects') || (page[0] === 'clients' && role !== 'manager')) notFound();
  const supabase = await serverSupabase();
  if (!supabase) redirect('/login');
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return <Workspace key={`${user.id}:${role}`} role={role} section={page[0]} detail={page[1]} demo={false} userId={user.id} name={String(user.user_metadata.full_name || 'Your workspace')} />;
}
