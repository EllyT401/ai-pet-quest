import { c } from './util.js';

const HEAD = c`
  from toyai import pretend_sort

  tests = [
      ("I was charged twice", "billing"),
      ("The heater stopped", "fault"),
      ("Refund me, it's cracked", "fault"),
      ("Do you sell gift cards?", "other"),
  ]
`;
const FN = c`
  def score(prompt):
      right = 0
      for message, expected in tests:
          answer = pretend_sort(prompt, message)
          if answer == expected:
              right = right + 1
      return right
`;
const FN2 = c`
  def score(prompt):
      right = 0
      for message, expected in tests:
          answer = pretend_sort(prompt, message)
          if answer == expected:
              right = right + 1
          else:
              print("❌", message, "->", answer)
      return right
`;
const A = 'a = "Label: billing, fault or other."';
const B = 'b = a + " Answer in one word."';
const C = 'c = b + " If both, choose fault."';
const S1 = `${HEAD}\n\n${FN}\n\n${A}\nprint("A:", score(a))`;
const S2 = `${S1}\n\n${B}\nprint("B:", score(b))`;
const S3 = `${HEAD}\n\n${FN2}\n\n${A}\n${B}\nprint("B:", score(b))`;
const S4 = `${S3}\n${C}\nprint("C:", score(c))`;

export default {
  id: 'pprompt2', world: 'prompt2', title: 'Prompt Test Bench', emoji: '🧪',
  blurb: 'Build a scoreboard that shows which prompt really works best.',
  steps: [
    { type: 'learn', title: 'Settle the argument',
      text: 'Three people at a repair shop have three opinions about the best prompt for sorting messages.\n\nInstead of arguing, you\'ll build a test bench that scores each one on the same [[test-case|test cases]].',
      simplified: '`pretend_sort` is scripted so you can see cause and effect. With a real LLM you\'d use more tests and run each one several times.' },
    { type: 'code', q: '**Step 1: keep score.** In `score()`, add 1 to `right` when the answer matches. Then see how prompt A does.',
      starter: S1.replace('right = right + 1', 'pass'), solution: S1,
      check: { output: 'A: 0', py: c`assert ns['score']("one word") == 3, "Add 1 to right when answer == expected."` },
      hints: ['Swap `pass` for a line that adds 1.', '`right = right + 1`'],
      explain: 'Zero! The sorter had the right idea but replied in full sentences, so nothing matched.' },
    { type: 'code', q: '**Step 2: prompt B.** Make `b` by adding `" Answer in one word."` to `a`, and print its score like `B: 3`.',
      starter: `${S1}\n\n`, solution: S2,
      check: { output: 'A: 0\nB: 3' },
      hints: ['`b = a + " Answer in one word."`', '`print("B:", score(b))`'],
      explain: 'From 0 to 3 by fixing the format alone.' },
    { type: 'code', q: '**Step 3: see what failed.** Add an `else:` that prints `❌`, the message, `->` and the answer.',
      starter: `${HEAD}\n\n${FN}\n\n${A}\n${B}\nprint("B:", score(b))`, solution: S3,
      check: { output: "❌ Refund me, it's cracked -> billing\nB: 3" },
      hints: ['`else:` lines up with `if`.', '`print("❌", message, "->", answer)`'],
      explain: 'A score tells you **how much**. The failures tell you **why**.' },
    { type: 'code', q: '**Step 4: prompt C.** Write the missing rule. Make `c` by adding `" If both, choose fault."` to `b`, and print its score.',
      starter: `${S3}\n`, solution: S4,
      check: { output: "❌ Refund me, it's cracked -> billing\nB: 3\nC: 4" },
      hints: ['`c = b + " If both, choose fault."`', '`print("C:", score(c))`'],
      explain: 'Four out of four, and you can show exactly which change did it.' },
    { type: 'mcq', q: 'C scored 4 out of 4. What can you honestly claim?',
      options: ['It passes these four tests, and we should try more', 'It will never make a mistake', 'It\'s the best prompt possible'],
      answer: 0, explain: 'Four tests is a start. Each time something goes wrong in real use, add it as a new test.' },
    { type: 'explain', q: 'Tell the repair shop which prompt to use, and why.',
      starters: ['Use prompt C because', 'The biggest difference came from', 'Before we rely on it'],
      points: [
        { label: 'C scored highest on the same tests', any: ['score', 'best', 'four', '4', 'test'] },
        { label: 'What changed', any: ['one word', 'rule', 'format', 'both', 'fault'] },
        { label: 'More testing is needed', any: ['more', 'keep', 'real', 'before we'] },
      ],
      model: 'Use prompt C, because it got all four tests right when the others got none and three. Asking for one word made the replies usable, and adding a rule for mixed messages fixed the last mistake. Before we rely on it, let\'s add more real-style messages and keep checking the ones it gets wrong.' },
    { type: 'learn', title: 'Bench built! 🧪',
      text: 'You replaced opinions with evidence. This pattern works for prompts, search tools and whole AI systems.\n\n**Make it yours:** in the Playground, add two awkward messages of your own and see if prompt C survives.' },
  ],
};
