import { inputSchema, taskNames, validateResult, type AssistInput, type AssistResult } from './schema.ts';

const missing = (value: string) => !value.trim() || /^(not (agreed|set|specified)|unknown|tbd|unspecified)$/i.test(value.trim());

export function checkBrief(project: AssistInput['context']['projects'][number]) {
  const gaps: string[] = [];
  for (const [key, label] of [['deliverable', 'deliverable'], ['revisions', 'revision allowance'], ['usageWindow', 'usage window / channels'], ['territory', 'territory']] as const) {
    if (missing(project.offer[key])) gaps.push(label);
  }
  if (missing(project.description)) gaps.push('creative direction');
  const date = new Date(`${project.due}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(project.due) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== project.due) gaps.push('unambiguous due date with year');
  return gaps;
}

export function localAssist(raw: AssistInput): AssistResult {
  const input = inputSchema.parse(raw);
  const { context, task } = input;
  const project = context.projects[0];
  const profile = context.profile;
  const result: AssistResult = { title: taskNames[task], summary: 'Local rules and templates. No model was called.', draft: '', findings: [], questions: [], tasks: [], matches: [], edit: null };
  const add = (kind: AssistResult['findings'][number]['kind'], text: string, sources: string[] = []) => result.findings.push({ kind, text, sources });
  if (task === 'help') {
    result.draft = 'Projects: create, edit, and review drafts. Brief: keep the deliverable, revisions, usage window, and territory explicit. Inbox: notes stay in the workspace and are not sent. Discover: three rooms, with the work each person is doing and what they have open. Opportunities: open posts only. Cloud copy: one manual snapshot, not automatic sync. Assistant: local checks need no key. Gemini needs a configured provider and your consent. A proposal cannot accept a contract, send a note, or move money.';
    return result;
  }
  if (task === 'profile') {
    if (!profile) { result.questions = ['Select your profile as context.']; return result; }
    result.draft = `${profile.name}\n${profile.specialty} · ${profile.country}\n\n${profile.bio}\n\n[Add the types of collaboration you welcome.]\n[Add a verified example of your contribution.]`;
    add('suggestion', 'Replace the bracketed prompts with your own verified facts. Model rewriting is available with Gemini.');
  } else if (task === 'reply') {
    if (!context.notes.length) result.questions = ['Select a conversation and explicitly include its local notes.'];
    result.draft = 'Thanks for sharing this. Before we move forward, can we confirm the deliverable, revision allowance, usage period, territory and full due date? I’ll review the details before agreeing to any change.';
    add('suggestion', 'This is a reply template, not a sent message or an agreement.');
  } else if (task === 'translate') {
    result.questions = ['Gemini is required for translation. Add the exact text in the comparison / translation field, choose a language, then review the translation against the original.'];
    add('unknown', 'Local mode does not translate text. Amounts, names, dates, exclusions and commercial meaning must be preserved.');
  } else if (task === 'search') {
    result.draft = input.prompt.trim();
    add('suggestion', 'Use this text in Discover. Local search matches words; Gemini can explain a natural-language request but cannot create missing live profiles.');
  } else if (task === 'digest') {
    context.events.forEach((event, index) => add('fact', event, [`event:${index}`]));
    if (!context.events.length) result.questions = ['No activity was selected. Choose workspace activity to create a local digest.'];
  } else if (task === 'matching') {
    if (!project) result.questions = ['Select a project brief to compare people in the directory.'];
    else {
      const candidates = context.candidates.filter(p => input.role === 'creator' ? p.platform === 'Brand' : !['Brand', 'Manager'].includes(p.platform));
      result.matches = candidates.filter(p => p.category.toLowerCase() === project.category.toLowerCase()).slice(0, 5).map(person => ({ personId: person.id, reason: `Both the draft and this profile are tagged ${person.category}. Availability, audience, rights, and a binding quote are unknown.`, sources: [`project:${project.id}`, `person:${person.id}`] }));
      add('unknown', 'Category overlap does not establish suitability, price, audience, or availability.');
      if (!result.matches.length) add('unknown', 'No profile has an exact category match. Broaden the criteria yourself. No hidden match is implied.');
    }
  } else if (task === 'scope') {
    if (!project) result.questions = ['Select a project checklist.'];
    else {
      add('fact', `Draft checklist: ${JSON.stringify(project.offer)}`, [`project:${project.id}`]);
      add('unknown', 'There is no accepted agreement on file. This is not a comparison against signed terms.');
      if (!input.reference.trim()) result.questions.push('Paste the proposed change in the comparison field.');
      else {
        add('fact', `Proposed change: ${input.reference.slice(0, 450)}`, ['reference']);
        result.draft = `Please clarify how the proposed change affects:\n• Deliverable: ${project.offer.deliverable}\n• Revisions: ${project.offer.revisions}\n• Usage: ${project.offer.usageWindow}\n• Territory: ${project.offer.territory}\n\nNo amendment has been accepted.`;
      }
    }
  } else if (task === 'creative') {
    if (!project) result.questions = ['Select a brief or describe the idea in your request.'];
    result.draft = `Creative worksheet${project ? ` for ${project.title}` : ''}\n\n1. Hook: [a true observation about the audience’s problem]\n2. Context: [show the real use case]\n3. Demonstration: [show the product without unsupported claims]\n4. Detail shot: [one specific feature from approved facts]\n5. Close: [an honest invitation, not a guaranteed outcome]\n\nConfirm the format, duration and approved product claims before filming.`;
    add('suggestion', 'This is a shot-list template. Enable Gemini for original variations grounded in your selected brief.');
  } else if (task === 'pitch') {
    if (!project || !profile) result.questions = ['Select a brief and include your profile.'];
    result.draft = `Hello${project ? ` ${project.brand}` : ''},\n\nI’m ${profile?.name || '[your name]'}, working in ${profile?.specialty || '[your specialty]'}. I’m interested in ${project?.title || '[the brief]'}.\n\n[Add one relevant, verified work example and your approach.]\n\nBefore confirming scope or price, could we align on deliverables, revision rounds, usage rights and the full due date?\n\n${profile?.name || '[your name]'}`;
    add('suggestion', 'Review this template. It does not quote a rate, claim experience or submit an application.');
  } else if (task === 'brief') {
    if (!project) {
      result.questions = ['What is being made, and for whom?', 'What format, duration and platform?', 'What are the revision allowance, usage window and territory?', 'What is the full due date, currency and proposed budget?'];
      result.draft = `Working idea: ${input.prompt || '[describe your idea]'}\nAudience: [confirm]\nDeliverable: [confirm]\nRevisions: [confirm]\nUsage and territory: [confirm]\nDue date with year and timezone: [confirm]\nBudget and currency: [confirm]\nApproval owner: [confirm]`;
    } else {
      const gaps = checkBrief(project);
      gaps.forEach(gap => add('unknown', `Confirm ${gap}.`, [`project:${project.id}`]));
      add('unknown', 'Audience, platform, approval owner and budget currency need explicit confirmation; the current form does not structure them.');
      result.questions = gaps.slice(0, 6).map(gap => `What is the ${gap}?`);
      result.draft = `${project.description}\n\nDeliverable: ${project.offer.deliverable || '[confirm]'}\nRevisions: ${project.offer.revisions || '[confirm]'}\nUsage: ${project.offer.usageWindow || '[confirm]'}\nTerritory: ${project.offer.territory || '[confirm]'}\nDue: ${project.due} [confirm year/timezone]\n\nThis remains a draft, not an agreement.`;
    }
  } else {
    if (!context.projects.length && !context.notes.length) result.questions = ['Choose a project or explicitly include selected local notes.'];
    const brands = new Set(context.projects.map(p => p.brand));
    if (task === 'report' && brands.size > 1) throw new Error('Choose one client for each report.');
    for (const item of context.projects) {
      const source = [`project:${item.id}`];
      add('fact', `${item.title}: ${item.status}. Due shown as “${item.due}”. Budget note: USD ${item.budget.toLocaleString('en-US')}; not a payment.`, source);
      const gaps = checkBrief(item);
      if (gaps.length) add('unknown', `${item.title}: confirm ${gaps.join(', ')}.`, source);
      if (task === 'plan' || task === 'report') result.tasks.push({ projectId: item.id, title: gaps.length ? 'Clarify the brief before committing' : 'Review the next step', detail: gaps.length ? `Confirm ${gaps.join(', ')}. No assignment or deadline has been made.` : 'Confirm the next handoff with the other party. This is a private task draft.', sources: source });
    }
    for (const note of context.notes.slice(-3)) add('fact', `Local note: “${note.text.slice(0, 450)}”`, [`note:${note.id}`]);
    result.draft = context.projects.map(item => `${item.title}\nStatus: ${item.status}\nDue as entered: ${item.due}\nNext clarification: ${checkBrief(item).join(', ') || 'confirm the next handoff'}\nNo delivery, acceptance or payment is established.`).join('\n\n');
  }
  result.findings = result.findings.slice(0, 16);
  return validateResult(result, input);
}
