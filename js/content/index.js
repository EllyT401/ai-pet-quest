import llm1 from './llm1.js';
import llm1p from './llm1-project.js';
import llm2 from './llm2.js';
import llm2p from './llm2-project.js';
import prompt1 from './prompt1.js';
import prompt1p from './prompt1-project.js';
import prompt2 from './prompt2.js';
import prompt2p from './prompt2-project.js';
import { TRICKS } from './tricks.js';

// Every subject is open from day one. Worlds unlock in order inside a subject.
export const SUBJECTS = [
  { id: 'llm', title: 'LLM basics', short: 'LLMs', emoji: '💬' },
  { id: 'prompt', title: 'Prompting', short: 'Prompting', emoji: '✍️' },
  { id: 'rag', title: 'RAG', short: 'RAG', emoji: '📚' },
  { id: 'agent', title: 'AI agents', short: 'Agents', emoji: '🤖' },
  { id: 'ml', title: 'Machine learning', short: 'ML', emoji: '📈' },
];

export const WORLDS = [llm1, llm2, prompt1, prompt2];
export const PROJECTS = [llm1p, llm2p, prompt1p, prompt2p];

// Each world's last lesson ends with a bonus step teaching its new pet trick.
for (const w of WORLDS) {
  const t = TRICKS.find(x => x.world === w.id);
  const last = w.lessons[w.lessons.length - 1];
  if (t && !last.steps.includes(t.step)) last.steps.push(t.step);
  w.trick = t ? t.name : undefined;
}

// Shown on the map as "coming soon" so the path ahead is visible.
export const COMING_SOON = [
  { subject: 'rag', title: 'Library Lake', emoji: '🏞️', blurb: 'Chunks, embeddings and finding the right notes.' },
  { subject: 'rag', title: 'Source Summit', emoji: '⛰️', blurb: 'Citing sources and fixing bad retrieval.' },
  { subject: 'agent', title: 'Toolbox Town', emoji: '🧰', blurb: 'The agent loop, tools, memory and knowing when to stop.' },
  { subject: 'agent', title: 'Guardrail Gorge', emoji: '🛟', blurb: 'Permissions, approvals and safer agents.' },
  { subject: 'ml', title: 'Pattern Park', emoji: '🎡', blurb: 'Features, labels, training and testing.' },
  { subject: 'ml', title: 'Judgement Junction', emoji: '🚦', blurb: 'Fair measures, messy data and explaining results.' },
];
