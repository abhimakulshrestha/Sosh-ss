import { people } from './sample-data';
import type { Person, Role, WorkspaceData } from './types';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function parseDue(due: string): Date | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(due)) {
    const [year, month, day] = due.split('-').map(Number);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day, 12);
  }
  const match = due.match(/^([A-Za-z]{3})\s+(\d{1,2})$/);
  if (!match) return null;
  const month = months.findIndex(item => item.toLowerCase() === match[1].toLowerCase());
  if (month < 0) return null;
  return new Date(2026, month, Number(match[2]), 12);
}

export function formatDay(due: string) {
  const date = parseDue(due);
  if (!date) return due;
  return `${date.getDate()} ${months[date.getMonth()]}`;
}

export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export type Mark = {
  id: string;
  title: string;
  state: 'doing' | 'available' | 'yours';
  due: Date;
  by: string;
  href: string;
};

export function calendarMarks(data: WorkspaceData, base: string): Mark[] {
  const yours = data.projects.flatMap(project => {
    const due = parseDue(project.due);
    if (!due) return [];
    return [{ id: project.id, title: project.title, state: 'yours' as const, due, by: data.profile.name, href: `${base}/projects/${project.id}` }];
  });
  const others = people.flatMap(person => person.work.flatMap(piece => {
    const due = parseDue(piece.due);
    if (!due) return [];
    return [{ id: `${person.id}:${piece.title}`, title: piece.title, state: piece.state, due, by: piece.by, href: `${base}/discover?person=${person.id}` }];
  }));
  return [...yours, ...others].sort((a, b) => a.due.getTime() - b.due.getTime());
}

export function peopleIn(seat: Role): Person[] {
  return people.filter(person => person.seat === seat);
}

export const seatName: Record<Role, string> = { creator: 'Creators', brand: 'Brands', manager: 'Managers' };
export const fellowName: Record<Role, string> = { creator: 'Fellow creators', brand: 'Fellow brands', manager: 'Fellow managers' };
