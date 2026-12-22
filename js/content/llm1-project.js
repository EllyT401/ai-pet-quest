import { c } from './util.js';

const START = c`
  # words in each document
  docs = {
      "Roster policy": 1500,
      "Supplier contract": 4500,
      "Meeting notes": 600,
  }
`;
const S1 = START + '\n\n' + c`
  def tokens(words):
      return round(words * 100 / 75)

  print(tokens(1500))
`;
const S2 = START + '\n\n' + c`
  def tokens(words):
      return round(words * 100 / 75)

  window = 8000
  reply = 1000
  room = window - reply
  print("Room:", room)
`;
const S3 = S2 + '\n' + c`
  for name, words in docs.items():
      print(name, tokens(words))
`;
const S4 = S2 + '\n' + c`
  for name, words in docs.items():
      need = tokens(words)
      if need <= room:
          room = room - need
          print("✅", name)
      else:
          print("❌", name)
`;
const S5 = S4 + '\nprint("Left over:", room)';

export default {
  id: 'pllm1',
  world: 'llm1',
  title: 'Will It Fit?',
  emoji: '🧳',
  blurb: 'Build a checker that packs documents into a context window.',
  steps: [
    { type: 'learn', title: 'The job',
      text: 'Your team keeps pasting huge files into an AI tool and getting patchy answers.\n\nYou\'ll build a small checker that estimates how many [[token|tokens]] each file needs, then packs the [[context-window|context window]] like a suitcase.',
      simplified: '100 tokens for 75 words is a rough guide for English. Tables, code and other languages can use many more. Use a tool\'s own counter when it has one.' },
    { type: 'code', q: '**Step 1: estimate tokens.** Finish `tokens(words)` so it returns the words × 100 ÷ 75, rounded.',
      starter: START + '\n\n' + c`
        def tokens(words):
            return 0

        print(tokens(1500))
      `,
      solution: S1,
      check: { output: '2000', py: c`assert ns['tokens'](600) == 800 and ns['tokens'](100) == 133, "Use round(words * 100 / 75)."` },
      hints: ['Replace the `0` with a sum that uses `words`.', '`return round(words * 100 / 75)`'],
      explain: '1,500 words is roughly 2,000 tokens.' },
    { type: 'code', q: '**Step 2: find the room.** The window is `8000` tokens. Save `1000` for the reply. Set `room` from those two, and print `Room:` with it.',
      starter: S1.replace('print(tokens(1500))', 'window = 8000\nreply = 1000\n'),
      solution: S2,
      check: { output: 'Room: 7000', py: c`assert ns.get('room') == 7000, "room should be window - reply"` },
      hints: ['`room = window - reply`', 'Then `print("Room:", room)`'],
      explain: 'Always leave space for the answer.' },
    { type: 'code', q: '**Step 3: size up every file.** Loop over `docs.items()` and print each name with its token estimate, like `Roster policy 2000`.',
      starter: S2 + '\n',
      solution: S3,
      check: { output: 'Room: 7000\nRoster policy 2000\nSupplier contract 6000\nMeeting notes 800', contains: ['for '] },
      hints: ['`for name, words in docs.items():`', 'Inside the loop: `print(name, tokens(words))`'],
      explain: 'Together they need 8,800 tokens, so they can\'t all come along.' },
    { type: 'code', q: '**Step 4: pack the suitcase.** If a file fits, take its tokens off `room`. Fill in the two gaps marked `# TODO`.',
      starter: S4.replace('if need <= room:', 'if False:  # TODO: does it fit?').replace('room = room - need', 'pass  # TODO: use up the room'),
      solution: S4,
      check: { output: 'Room: 7000\n✅ Roster policy\n❌ Supplier contract\n✅ Meeting notes', py: c`assert ns.get('room') == 4200, "Take need away from room each time a file fits."` },
      hints: ['It fits when `need <= room`.', 'Swap `pass` for `room = room - need`.'],
      explain: 'The contract needs 6,000 tokens, but only 5,000 were left when we reached it.' },
    { type: 'code', q: '**Step 5: finish the report.** After the loop, print `Left over:` and the `room` that remains.',
      starter: S4 + '\n',
      solution: S5,
      check: { output: 'Room: 7000\n✅ Roster policy\n❌ Supplier contract\n✅ Meeting notes\nLeft over: 4200' },
      hints: ['Don\'t indent it, or it will run inside the loop.', '`print("Left over:", room)`'],
      explain: 'You\'ve built a working context planner.' },
    { type: 'bucket', q: 'The contract didn\'t fit. Which plans are sensible?',
      buckets: ['👍 Good plan', '👎 Risky plan'],
      items: [
        { t: 'Send only the clauses you\'re asking about', b: 0 },
        { t: 'Ask about it section by section', b: 0 },
        { t: 'Paste it anyway and hope for the best', b: 1 },
        { t: 'Trust a summary without checking the original', b: 1 },
      ],
      explain: 'Send less, or work in parts. Finding just the right passages automatically is the idea behind RAG, which has its own subject later.' },
    { type: 'explain', q: 'Your manager asks: **"Why can\'t we just paste in the whole contract?"** Answer in plain English.',
      starters: ['The AI can only look at', 'The reply also needs', 'A better way is to'],
      points: [
        { label: 'There\'s a limit on how much it can see', any: ['limit', 'window', 'only', 'desk', 'fit', 'at once', 'space'] },
        { label: 'The reply shares that space', any: ['reply', 'answer', 'response', 'room'] },
        { label: 'What to do instead', any: ['section', 'part', 'only the', 'relevant', 'clause', 'smaller', 'split'] },
      ],
      model: 'The AI can only look at so much text at once, and its answer has to fit in that space too. If we overfill it, parts can be cut off or missed. Let\'s send just the clauses we\'re asking about, or go through it section by section.' },
    { type: 'learn', title: 'Built it! 🧳',
      text: 'You made a tool that turns a fuzzy problem ("the AI keeps missing things") into a clear answer ("that file won\'t fit").\n\n**Make it yours:** in the Playground, put in your own documents, or sort them so the smallest is packed first.' },
  ],
};
