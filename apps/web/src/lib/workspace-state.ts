import type { OfferChecklist, Project, WorkspaceData } from './types';
import { assistantStateSchema } from './ai/schema.ts';
import { storedProfile } from './profile.ts';

// Postgres JSONB can reorder keys. Profiles load separately from workspace drafts.
export const workspaceContent = ({ profile: _profile, ...workspace }: WorkspaceData) => JSON.stringify(workspace, (_key, value) => value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b))) : value);

const statuses = ['In progress', 'In review', 'Completed'];
const offerKeys = ['deliverable', 'revisions', 'usageWindow', 'territory'] as const;

export function blankOffer(): OfferChecklist {
  return { deliverable: '', revisions: '1', usageWindow: 'Not agreed', territory: 'Not agreed' };
}

export function readOffer(value: unknown): OfferChecklist {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value as Partial<OfferChecklist> : {};
  const offer = blankOffer();
  for (const key of offerKeys) {
    const field = source[key];
    if (typeof field === 'string') offer[key] = field;
  }
  return offer;
}

function offerIsValid(offer: unknown) {
  if (offer == null) return true;
  if (typeof offer !== 'object' || Array.isArray(offer)) return false;
  const record = offer as Record<string, unknown>;
  return offerKeys.every(key => record[key] == null || (typeof record[key] === 'string' && record[key].length <= 240));
}

export function isWorkspaceData(value: unknown): value is WorkspaceData {
  if (!value || typeof value !== 'object') return false;
  const data = value as WorkspaceData;
  return Array.isArray(data.projects) && data.projects.length <= 100 && data.projects.every(project =>
    project && ['id', 'title', 'brand', 'category', 'due', 'color', 'description'].every(key => typeof project[key as keyof Project] === 'string') &&
    statuses.includes(project.status) && Number.isFinite(project.budget) && project.budget >= 0 && Number.isFinite(project.progress) && project.progress >= 0 && project.progress <= 100 &&
    offerIsValid(project.offer)
  ) && Array.isArray(data.saved) && data.saved.every(item => typeof item === 'string') &&
    storedProfile.safeParse(data.profile).success &&
    !!data.messages && typeof data.messages === 'object' && !Array.isArray(data.messages) && Object.values(data.messages).every(list =>
      Array.isArray(list) && list.length <= 200 && list.every(message => message && typeof message.id === 'string' && typeof message.text === 'string' && message.text.length <= 4000 && typeof message.mine === 'boolean' && typeof message.time === 'string')
    ) && Array.isArray(data.activity) && data.activity.every(item => typeof item === 'string') &&
    (data.assistant === undefined || assistantStateSchema.safeParse(data.assistant).success);
}

export function normalizeWorkspace(data: WorkspaceData): WorkspaceData {
  return { ...data, projects: data.projects.map(project => ({ ...project, offer: readOffer(project.offer) })) };
}
