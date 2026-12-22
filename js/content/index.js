import llm1 from './llm1.js';
import llm1p from './llm1-project.js';
import { TRICKS } from './tricks.js';

// Every subject is open from day one. Worlds unlock in order inside a subject.
export const SUBJECTS = [
  { id: 'llm', title: 'LLM basics', short: 'LLMs', emoji: '💬' },
  { id: 'prompt', title: 'Prompting', short: 'Prompting', emoji: '✍️' },
  { id: 'rag', title: 'RAG', short: 'RAG', emoji: '📚' },
  { id: 'agent', title: 'AI agents', short: 'Agents', emoji: '🤖' },
  { id: 'ml', title: 'Machine learning', short: 'ML', emoji: '📈' },
];

export const WORLDS = [llm1];
export const PROJECTS = [llm1p];

// Each world's last lesson ends with a bonus step teaching its new pet trick.
for (const w of WORLDS) {
  const t = TRICKS.find(x => x.world === w.id);
  const last = w.lessons[w.lessons.length - 1];
  if (t && !last.steps.includes(t.step)) last.steps.push(t.step);
  w.trick = t ? t.name : undefined;
}

// Shown on the map as "coming soon" so the path ahead is visible.
export const COMING_SOON = [
  { subject: 'llm', title: 'Reality Reef', emoji: '🪸', blurb: 'Made-up answers, privacy, and checking what AI tells you.' },
  { subject: 'prompt', title: 'Prompt Plaza', emoji: '🎪', blurb: 'Role, context, format, examples and limits.' },
  { subject: 'prompt', title: 'Workshop Wharf', emoji: '🔧', blurb: 'Big tasks, tidy outputs, and testing your prompts.' },
  { subject: 'rag', title: 'Library Lake', emoji: '🏞️', blurb: 'Chunks, embeddings and finding the right notes.' },
  { subject: 'rag', title: 'Source Summit', emoji: '⛰️', blurb: 'Citing sources and fixing bad retrieval.' },
  { subject: 'agent', title: 'Toolbox Town', emoji: '🧰', blurb: 'The agent loop, tools, memory and knowing when to stop.' },
  { subject: 'agent', title: 'Guardrail Gorge', emoji: '🛟', blurb: 'Permissions, approvals and safer agents.' },
  { subject: 'ml', title: 'Pattern Park', emoji: '🎡', blurb: 'Features, labels, training and testing.' },
  { subject: 'ml', title: 'Judgement Junction', emoji: '🚦', blurb: 'Fair measures, messy data and explaining results.' },
];
