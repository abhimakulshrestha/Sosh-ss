import type { AssistantState } from './ai/schema';
import type { UserProfile } from './profile';

export type Role = 'creator' | 'brand' | 'manager';
export const roles: Role[] = ['creator', 'brand', 'manager'];
export function isRole(value: unknown): value is Role { return roles.includes(value as Role); }

export type OfferChecklist = {
  deliverable: string;
  revisions: string;
  usageWindow: string;
  territory: string;
};

export type Project = {
  id: string;
  title: string;
  brand: string;
  category: string;
  status: 'In progress' | 'In review' | 'Completed';
  progress: number;
  due: string;
  budget: number;
  color: string;
  description: string;
  offer?: OfferChecklist;
};

export type DeskPiece = {
  title: string;
  state: 'doing' | 'available';
  due: string;
  by: string;
};

export type Person = {
  id: string;
  name: string;
  initials: string;
  category: string;
  country: string;
  description: string;
  color: string;
  platform: string;
  price: string;
  seat: Role;
  work: DeskPiece[];
};

export type Message = { id: string; text: string; mine: boolean; time: string };

export type WorkspaceData = {
  assistant?: AssistantState;
  projects: Project[];
  saved: string[];
  messages: Record<string, Message[]>;
  profile: UserProfile;
  activity: string[];
};
