import { c } from './util.js';

const FN = c`
  def make_prompt(task, reader, shape, limit):
      return f"{task} for {reader}. Use {shape}. Keep it under {limit} words."
`;
const CALL = 'print(make_prompt("Write a parking notice", "event visitors", "3 bullet points", 60))';
const S1 = `${FN}\n\n${CALL}`;
const FN2 = c`
  def make_prompt(task, reader, shape, limit):
      text = f"{task} for {reader}. Use {shape}. Keep it under {limit} words."
      return text + " If something isn't clear, ask me first."
`;
const S2 = `${FN2}\n\n${CALL}`;

export default {
  id: 'pprompt1', world: 'prompt1', title: 'Your Prompt Kit', emoji: '🧰',
  blurb: 'Make three reusable prompts and a tiny prompt machine.',
  steps: [
    { type: 'learn', title: 'Stop starting from scratch',
      text: 'People who get a lot from AI rarely write every prompt fresh. They keep a small kit of [[template|templates]] with gaps to fill in.\n\nYou\'ll make three, then a little Python machine that builds prompts for you.\n\nIf you like one, copy it into the **Prompt workbench** afterwards and save it.' },
    { type: 'fixprompt', q: '**Template 1: the update email.** Write a prompt with gaps in [square brackets]. It needs an **audience**, a **format**, a **limit** and a **tone**.',
      starter: 'Write an update about [topic].', needs: ['task', 'audience', 'format', 'constraints', 'tone'],
      hints: ['Put gaps where details change: "to [name], my manager".', 'Add "a clear subject line" and "under 100 words".', 'Add a tone, such as "friendly but professional".'],
      solution: 'Write an email for my manager about [topic]. Background: [what changed]. Include a clear subject line and 3 bullet points. Friendly but professional, under 100 words.',
      explain: 'The parts that never change are done for good. You only fill in the gaps.' },
    { type: 'fixprompt', q: '**Template 2: the meeting summary.** This one must **stick to the notes**, ask for a **format**, and say what to do **if something\'s missing**.',
      starter: 'Summarise this meeting: [notes]', needs: ['task', 'source', 'format', 'unsure'],
      hints: ['"Use only the notes below."', '"5 bullet points, then a list of actions."', '"If a date isn\'t in the notes, write not stated."'],
      solution: 'Summarise the meeting in 5 bullet points, then a list of actions with names. Use only the notes below. If a name or date isn\'t in the notes, write "not stated".\n\nNotes: [paste notes]',
      explain: 'This is the one you\'ll probably use most.' },
    { type: 'fixprompt', q: '**Template 3: the critic.** Make a prompt that gives your own work a tough but useful review. Give it a **role** and a **format**.',
      starter: 'Is this any good? [draft]', needs: ['role', 'task', 'format'],
      hints: ['"You are a sceptical customer…"', '"List the 3 weakest points as bullet points, with a fix for each."'],
      solution: 'You are a sceptical customer reading this for the first time. List the 3 weakest points as bullet points, with one suggested fix for each.\n\nDraft: [paste draft]',
      explain: 'Asking for weak points avoids the "looks great!" problem.' },
    { type: 'code', q: '**Prompt machine, part 1.** Finish the f-string so the prompt ends with `Keep it under 60 words.` using `limit`.',
      starter: S1.replace(' Keep it under {limit} words.', ''),
      solution: S1,
      check: { output: 'Write a parking notice for event visitors. Use 3 bullet points. Keep it under 60 words.', contains: ['{limit}'] },
      hints: ['Add to the end of the f-string, before the closing quote.', '`Keep it under {limit} words.`'],
      explain: 'One function, endless tidy prompts.' },
    { type: 'code', q: '**Prompt machine, part 2.** Every prompt should finish with an exit. Return `text` plus `" If something isn\'t clear, ask me first."`',
      starter: S2.replace(`text + " If something isn't clear, ask me first."`, 'text'),
      solution: S2,
      check: { output: "Write a parking notice for event visitors. Use 3 bullet points. Keep it under 60 words. If something isn't clear, ask me first." },
      hints: ['Join text with `+`.', '`return text + " If something isn\'t clear, ask me first."`', 'Mind the space at the start of the new sentence.'],
      explain: 'Now nobody on the team can forget it. Baking good habits into a tool is better than reminding people.' },
    { type: 'bucket', q: 'Which prompts deserve a place in a team kit?',
      buckets: ['🧰 Keep', '🗑️ Skip'],
      items: [
        { t: 'One you\'ve used and improved five times', b: 0 },
        { t: 'One with a real customer\'s details inside', b: 1 },
        { t: 'One with clear gaps to fill in', b: 0 },
        { t: 'One nobody has tested', b: 1 },
      ],
      explain: 'A good kit is small, tested and free of private details.' },
    { type: 'learn', title: 'Kit packed! 🧰',
      text: 'You\'ve got three templates and a prompt machine.\n\n**Try it for real:** open the **Prompt workbench** from the home screen, pick a template, fill in the gaps and copy it into the AI tool your workplace allows.' },
  ],
};
