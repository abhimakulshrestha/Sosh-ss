import type { Person, Project, Role, WorkspaceData } from './types';

export const people: Person[] = [
  { id: 'maya', name: 'Maya Chen', initials: 'MC', category: 'Lifestyle', country: 'United States', description: 'Everyday stories, thoughtfully told. Lifestyle films and honest product stories.', color: 'peach', platform: 'Instagram', price: '$350', seat: 'creator', work: [
    { title: 'Morning ritual stills', state: 'doing', due: '2026-11-08', by: 'Maya Chen' },
    { title: 'One lifestyle film, a week open', state: 'available', due: '2026-11-20', by: 'Maya Chen' },
  ] },
  { id: 'arjun', name: 'Arjun Mehta', initials: 'AM', category: 'Technology', country: 'India', description: 'Making technology feel human. Product explainers, reviews and short-form stories.', color: 'blue', platform: 'YouTube', price: '$250', seat: 'creator', work: [
    { title: 'Sonar product explainers', state: 'doing', due: '2026-11-12', by: 'Arjun Mehta' },
    { title: 'A product review slot', state: 'available', due: '2026-11-25', by: 'Arjun Mehta' },
  ] },
  { id: 'sofia', name: 'Sofia Rossi', initials: 'SR', category: 'Fashion', country: 'Italy', description: 'A considered eye for fashion, form and the little things in between.', color: 'pink', platform: 'Instagram', price: '$450', seat: 'creator', work: [
    { title: 'Quiet tailoring lookbook', state: 'doing', due: '2026-11-14', by: 'Sofia Rossi' },
    { title: 'One fashion day', state: 'available', due: '2026-12-04', by: 'Sofia Rossi' },
  ] },
  { id: 'jordan', name: 'Jordan Ellis', initials: 'JE', category: 'Fitness', country: 'United Kingdom', description: 'Movement for everyone. Accessible training and outdoor adventures.', color: 'green', platform: 'TikTok', price: '$300', seat: 'creator', work: [
    { title: 'Outdoor training reel', state: 'doing', due: '2026-11-16', by: 'Jordan Ellis' },
    { title: 'Weekend movement brief', state: 'available', due: '2026-11-22', by: 'Jordan Ellis' },
  ] },
  { id: 'aura', name: 'Aura Studio', initials: 'AU', category: 'Lifestyle', country: 'India', description: 'Considered essentials for a slower, better everyday. Looking for authentic storytellers.', color: 'peach', platform: 'Brand', price: '$800–1,500', seat: 'brand', work: [
    { title: 'Autumn stills, one paid cut', state: 'doing', due: '2026-11-18', by: 'Aura Studio' },
    { title: 'The everyday, elevated', state: 'available', due: '2026-11-08', by: 'Aura Studio' },
  ] },
  { id: 'sonar', name: 'Sonar Audio', initials: 'SA', category: 'Technology', country: 'United States', description: 'A small audio house. The object stays in the room; the film explains the sound.', color: 'blue', platform: 'Brand', price: '$1,200–2,400', seat: 'brand', work: [
    { title: 'Launch film, waiting on notes', state: 'doing', due: '2026-11-21', by: 'Sonar Audio' },
    { title: 'Find your frequency', state: 'available', due: '2026-11-12', by: 'Sonar Audio' },
  ] },
  { id: 'field', name: 'Field Notes', initials: 'FN', category: 'Travel', country: 'India', description: 'Outdoor stories where the product stays secondary to the landscape.', color: 'green', platform: 'Brand', price: '$900–1,600', seat: 'brand', work: [
    { title: 'Spring open, still looking', state: 'doing', due: '2026-12-02', by: 'Field Notes' },
    { title: 'A little more outside', state: 'available', due: '2026-11-16', by: 'Field Notes' },
  ] },
  { id: 'orbit', name: 'Orbit Creative', initials: 'OC', category: 'Technology', country: 'United States', description: 'Independent creative management. Connecting good people with ambitious ideas.', color: 'blue', platform: 'Manager', price: 'Project-based', seat: 'manager', work: [
    { title: 'Aura shortlist of three', state: 'doing', due: '2026-11-18', by: 'Orbit Creative' },
    { title: 'One client slot open', state: 'available', due: '2026-11-28', by: 'Orbit Creative' },
  ] },
  { id: 'north', name: 'North Desk', initials: 'ND', category: 'Travel', country: 'United Kingdom', description: 'Holds outdoor assignments, dues and the people still deciding.', color: 'green', platform: 'Manager', price: 'Project-based', seat: 'manager', work: [
    { title: 'Field Notes travel desk', state: 'doing', due: '2026-11-28', by: 'North Desk' },
    { title: 'A December client, unfilled', state: 'available', due: '2026-12-09', by: 'North Desk' },
  ] },
  { id: 'lane', name: 'Lane & Co', initials: 'LC', category: 'Fashion', country: 'Italy', description: 'A fashion desk. Shortlists, fittings and the note that nothing is booked until it is written down.', color: 'pink', platform: 'Manager', price: 'Project-based', seat: 'manager', work: [
    { title: 'Sonar review queue', state: 'doing', due: '2026-11-12', by: 'Lane & Co' },
    { title: 'Open for one technology house', state: 'available', due: '2026-11-19', by: 'Lane & Co' },
  ] },
];

export const briefs: Project[] = [
  { id: 'everyday', title: 'The everyday, elevated', brand: 'Aura Studio', category: 'Lifestyle', status: 'In progress', progress: 65, due: 'Nov 08', budget: 1200, color: 'peach', description: 'Three short-form stories capturing the quiet details of an everyday routine. Natural light, an honest voice, and a little room for the unexpected.', offer: { deliverable: 'Three films, 15–30 seconds', revisions: '2 rounds', usageWindow: '60 days, organic only', territory: 'India' } },
  { id: 'sound', title: 'Find your frequency', brand: 'Sonar Audio', category: 'Technology', status: 'In review', progress: 85, due: 'Nov 12', budget: 1800, color: 'blue', description: 'A product film and two short cutdowns exploring how sound transforms a space. Share the first concept for feedback before production.', offer: { deliverable: 'One film and two cutdowns', revisions: '1 round before production', usageWindow: '90 days, brand channels', territory: 'Worldwide, digital' } },
  { id: 'outside', title: 'A little more outside', brand: 'Field Notes', category: 'Travel', status: 'In progress', progress: 30, due: 'Nov 16', budget: 950, color: 'green', description: 'An outdoor photo story and a thirty-second reel. Show a real adventure, keep the product secondary, and let the landscape do the talking.', offer: { deliverable: 'Photo story and one reel', revisions: '1 round', usageWindow: '30 days', territory: 'Not agreed' } },
];

const brandProjects: Project[] = [
  { id: 'desk-autumn', title: 'Autumn stills, one paid cut', brand: 'Aura Studio', category: 'Lifestyle', status: 'In progress', progress: 40, due: 'Nov 18', budget: 2400, color: 'peach', description: 'Commission three still frames and one paid cut of the morning ritual. The object stays in the room.', offer: { deliverable: '3 stills and 1 paid cut', revisions: '2 rounds', usageWindow: '90 days, organic and paid', territory: 'India and United States' } },
  { id: 'desk-sonar', title: 'Sonar launch desk', brand: 'Sonar Audio', category: 'Technology', status: 'In review', progress: 85, due: 'Nov 21', budget: 3200, color: 'blue', description: 'A launch film waiting on the brand’s notes. Nothing is approved until the review is recorded here.', offer: { deliverable: 'Launch film, 45 seconds', revisions: '2 rounds', usageWindow: '6 months, owned channels', territory: 'Worldwide, digital' } },
  { id: 'desk-field', title: 'Field Notes, spring open', brand: 'Field Notes', category: 'Travel', status: 'In progress', progress: 15, due: 'Dec 02', budget: 1500, color: 'green', description: 'An open brief for one outdoor storyteller. Budget is a draft, not a payment.', offer: { deliverable: 'One outdoor story', revisions: '1 round', usageWindow: 'Not agreed', territory: 'Not agreed' } },
];

const managerProjects: Project[] = [
  { id: 'board-aura', title: 'Aura — three creators', brand: 'Aura Studio', category: 'Lifestyle', status: 'In progress', progress: 55, due: 'Nov 18', budget: 2400, color: 'peach', description: 'Hold the shortlist, the due date and the draft budget for Aura’s autumn desk in one row.', offer: { deliverable: 'Shortlist of 3, one selected film', revisions: '2 rounds', usageWindow: '90 days', territory: 'India' } },
  { id: 'board-sonar', title: 'Sonar review queue', brand: 'Sonar Audio', category: 'Technology', status: 'In review', progress: 85, due: 'Nov 12', budget: 1800, color: 'blue', description: 'The cutdowns are in. The client has not signed off. This row is the reminder.', offer: { deliverable: 'Film plus two cutdowns', revisions: '1 round left', usageWindow: '90 days, brand channels', territory: 'Worldwide, digital' } },
  { id: 'board-field', title: 'Field Notes travel desk', brand: 'Field Notes', category: 'Travel', status: 'In progress', progress: 20, due: 'Nov 28', budget: 950, color: 'green', description: 'One outdoor assignment. Usage and territory are still blank on purpose.', offer: { deliverable: 'Photo story and one reel', revisions: '1 round', usageWindow: 'Not agreed', territory: 'Not agreed' } },
];

const catalogs: Record<Role, Project[]> = { creator: briefs, brand: brandProjects, manager: managerProjects };

export function initialData(role: Role, name?: string): WorkspaceData {
  return {
    projects: structuredClone(catalogs[role]),
    saved: [],
    profile: {
      name: name || (role === 'creator' ? 'Alex Morgan' : role === 'brand' ? 'Aura Studio' : 'Orbit Creative'),
      bio: role === 'creator' ? 'Finding the extraordinary in the everyday. Lifestyle stories, thoughtful visuals, and content that feels like you.' : role === 'brand' ? 'A small house brand commissioning quiet, specific work.' : 'The desk between the client and the person making the work.',
      country: 'India',
      specialty: role === 'manager' ? 'Client coordination' : 'Lifestyle & storytelling',
    },
    activity: ['Workspace created. Your next chapter starts here.'],
    messages: {
      maya: [
        { id: '1', text: 'Hey! I love the direction for this collaboration. The natural light mood is exactly what I had in mind.', mine: false, time: '10:24 AM' },
        { id: '2', text: 'That sounds great. Let’s align on the creative brief before we start.', mine: true, time: '10:28 AM' },
        { id: '3', text: 'Absolutely. I’ve put together a few ideas for the first concept. What do you think about starting with the morning routine?', mine: false, time: '10:31 AM' },
      ],
      arjun: [{ id: '4', text: 'The sample product brief looks good. Ready when you are!', mine: false, time: 'Yesterday' }],
      sofia: [{ id: '5', text: 'Thanks for sharing your portfolio. Your approach to storytelling is lovely.', mine: false, time: 'Yesterday' }],
    },
  };
}

export function resetSample(role: Role, profile: WorkspaceData['profile']): WorkspaceData {
  const next = initialData(role);
  next.profile = { ...profile };
  return next;
}

export const roleCopy = {
  creator: { label: 'Creator', eyebrow: 'ON THE BENCH', heading: 'What is in progress.', description: 'The piece on the table, the queue beside it, and nothing pretending to be published.', action: 'Look for a brief', stats: [] as string[][] },
  brand: { label: 'Brand', eyebrow: 'COMMISSIONING DESK', heading: 'What you are asking for.', description: 'Each row is a draft brief. Budgets here are notes, not payments.', action: 'Open a brief', stats: [] as string[][] },
  manager: { label: 'Manager', eyebrow: 'CLIENT BOARD', heading: 'Who owes what, and when.', description: 'A denser board for the people holding the work together.', action: 'Add a client piece', stats: [] as string[][] },
};
