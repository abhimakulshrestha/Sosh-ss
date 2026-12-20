import { z } from 'zod';

const optionalText = (max: number) => z.string().trim().max(max).default('');
const tags = z.array(z.string().trim().min(1).max(80)).max(20).default([]);
const webUrl = z.string().trim().max(500).refine(value => {
  if (!value) return true;
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; } catch { return false; }
}, 'Use a full HTTPS URL without credentials.');
export const profileFields = z.object({
  name: z.string().trim().min(1).max(80), bio: optionalText(1000), country: optionalText(80), specialty: optionalText(100),
  city: optionalText(80), timezone: optionalText(80).refine(value => { if (!value) return true; try { new Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; } }, 'Use a valid timezone, for example Asia/Kolkata.'),
  company: optionalText(120), website: webUrl.default(''), languages: tags, industries: tags, services: tags,
  organization_type: z.enum(['individual', 'brand', 'agency']).default('individual'),
  availability: z.enum(['unspecified', 'open', 'busy', 'unavailable']).default('unspecified'),
  contact_email: optionalText(254).refine(value => !value || z.email().safeParse(value).success, 'Enter a valid contact email.'),
  contact_phone: optionalText(30).refine(value => !value || /^[+\d ()-]{5,30}$/.test(value), 'Enter a valid contact number.'),
  socials: z.array(z.object({ platform: z.string().trim().min(1).max(40), url: webUrl.refine(Boolean, 'A URL is required.') }).strict()).max(8).default([]),
}).strict();
export type ProfileFields = z.infer<typeof profileFields>;
export type UserProfile = Pick<ProfileFields, 'name' | 'bio' | 'country' | 'specialty'> & Partial<Omit<ProfileFields, 'name' | 'bio' | 'country' | 'specialty'>> & { avatar_path?: string | null };
export const storedProfile = profileFields.extend({ avatar_path: z.string().max(180).nullable().optional() });
export const profileWrite = z.object({ profile: profileFields, revision: z.number().int().min(0).max(2147483646).nullable() }).strict();
export function editableProfile(profile: UserProfile): ProfileFields { const { avatar_path: _avatar, ...fields } = profile; return profileFields.parse(fields); }
export function profileContext(profile: UserProfile) { return { name: profile.name, bio: profile.bio, country: profile.country, specialty: profile.specialty }; }
export function avatarOwned(path: string, userId: string, role: string) { return path.startsWith(`${userId}/${role}/`) && /^[a-f0-9-]{36}\/((creator)|(brand)|(manager))\/[a-f0-9-]{36}\.webp$/.test(path); }
