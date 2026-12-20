import { notFound } from 'next/navigation';
import { Workspace } from '@/components/workspace';
import { isRole } from '@/lib/types';

export default async function Demo({ params }: { params: Promise<{ role: string; page?: string[] }> }) {
  const { role, page = ['dashboard'] } = await params;
  if (!isRole(role) || !['dashboard', 'board', 'discover', 'calendar', 'projects', 'campaigns', 'inbox', 'portfolio', 'settings', 'clients'].includes(page[0])) notFound();
  if (page.length > 2 || (page.length === 2 && page[0] !== 'projects') || (page[0] === 'clients' && role !== 'manager')) notFound();
  return <Workspace key={role} role={role} section={page[0]} detail={page[1]} demo />;
}
