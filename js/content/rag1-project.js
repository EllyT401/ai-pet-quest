import { c } from './util.js';

const NOTES = c`
  from toyai import search

  notes = [
      "Dogs are welcome in the garden",
      "The café serves lunch until 2 pm",
      "Refunds are paid within 5 days",
      "Free parking behind the hall",
  ]
`;
const F1 = c`
  def find(question):
      return search(question, notes, 2)
`;
const F2 = c`
  def make_prompt(question):
      text = "Use only these notes:"
      for note in find(question):
          text = text + " * " + note
      return text + " Question: " + question
`;
const F3 = c`
  def ask(question):
      found = find(question)
      if not found:
          return "Sorry, I couldn't find that."
      return found[0]
`;
const S1 = `${NOTES}\n\n${F1}\n\nprint(find("Is my puppy allowed?"))`;
const S2 = `${NOTES}\n\n${F1}\n\n${F2}\n\nprint(make_prompt("Is my puppy allowed?"))`;
const S3 = `${NOTES}\n\n${F1}\n\n${F2}\n\n${F3}\n\nprint(ask("Is my puppy allowed?"))\nprint(ask("Is there wifi?"))`;
const S4 = `${NOTES}\n\n${F1}\n\n${F2}\n\n${F3}\n\nfor q in ["Where do I park?", "Any food?", "Is there wifi?"]:\n    print(q, "->", ask(q))`;

export default {
  id: 'prag1', world: 'rag1', title: 'Ask the Handbook', emoji: '📗',
  blurb: 'Build a helper that answers from a venue\'s own notes.',
  steps: [
    { type: 'learn', title: 'Your first RAG helper',
      text: 'A community hall has a tiny handbook. You\'ll build a helper that finds the right notes, writes the prompt, and admits when it doesn\'t know.\n\nIt has the same shape as a real one, just smaller.',
      simplified: 'search uses the five-topic toy, and there\'s no real LLM. In a real app, the prompt you build in step 2 would be sent to one.' },
    { type: 'code', q: '**Step 1: retrieve.** Finish `find()` so it returns the best **2** notes for a question.',
      starter: S1.replace('return search(question, notes, 2)', 'return []'), solution: S1,
      check: { output: "['Dogs are welcome in the garden']", py: c`assert len(ns['find']("Can my dog have lunch?")) == 2, "Ask search for up to 2 notes."` },
      hints: ['`search` takes the question, the notes and how many to return.', '`return search(question, notes, 2)`'],
      explain: 'We asked for up to two, but only one was related, so only one came back.' },
    { type: 'code', q: '**Step 2: augment.** Finish `make_prompt()`. Inside the loop, add `" * "` and the note to `text`.',
      starter: S2.replace('text = text + " * " + note', 'pass'), solution: S2,
      check: { output: 'Use only these notes: * Dogs are welcome in the garden Question: Is my puppy allowed?' },
      hints: ['Build the text up a bit at a time.', '`text = text + " * " + note`'],
      explain: 'This is exactly what an LLM would receive.' },
    { type: 'code', q: '**Step 3: be honest.** In `ask()`, if nothing was found, return `"Sorry, I couldn\'t find that."`',
      starter: S3.replace('return "Sorry, I couldn\'t find that."', 'return "Yes, definitely!"'), solution: S3,
      check: { output: "Dogs are welcome in the garden\nSorry, I couldn't find that." },
      hints: ['Change the text on the line under `if not found:`', '`return "Sorry, I couldn\'t find that."`'],
      explain: 'It was about to promise wifi that may not exist. Now it\'s honest.' },
    { type: 'code', q: '**Step 4: open for questions.** Loop over `["Where do I park?", "Any food?", "Is there wifi?"]` and print each question, `->` and its answer.',
      starter: `${NOTES}\n\n${F1}\n\n${F2}\n\n${F3}\n\n`, solution: S4,
      check: { output: "Where do I park? -> Free parking behind the hall\nAny food? -> The café serves lunch until 2 pm\nIs there wifi? -> Sorry, I couldn't find that.", contains: ['for ', 'ask('] },
      hints: ['`for q in ["Where do I park?", "Any food?", "Is there wifi?"]:`', '`print(q, "->", ask(q))`'],
      explain: '"Any food?" found the café note without sharing a single word with it.' },
    { type: 'mcq', q: 'Someone asks **"How much is hall hire?"** and the helper replies with the refunds note. Why?',
      options: ['Both are about money, and there\'s no note on hire prices', 'The helper is broken', 'Refunds and hire are the same thing'],
      answer: 0, explain: 'Close in topic, but not an answer. The fix is to **add the missing note**, and to check that what you found really answers the question.' },
    { type: 'explain', q: 'Show your helper to the hall committee. How does it work?',
      starters: ['When someone asks a question', 'If it can\'t find', 'To improve it'],
      points: [
        { label: 'It searches the notes', any: ['search', 'find', 'look'] },
        { label: 'It admits when it can\'t find something', any: ['can\'t find', 'couldn\'t', 'sorry', 'doesn\'t know', 'admit'] },
        { label: 'Better notes give better answers', any: ['add', 'notes', 'update', 'handbook'] },
      ],
      model: 'When someone asks a question, it searches our handbook for the closest notes and answers from those. If it can\'t find anything, it says so and doesn\'t guess. To improve it, we add missing notes, like hire prices, and keep the old ones up to date.' },
    { type: 'learn', title: 'Handbook helper: done! 📗',
      text: 'You\'ve built retrieve, augment and an honest fallback.\n\n**Make it yours:** copy the code into the Playground and swap in notes about your own workplace, using made-up or public details. If a question finds nothing, remember that the toy only knows words from its five topics.' },
  ],
};
