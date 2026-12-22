import { c } from './util.js';

const START = c`
  source = "The fair ran for 3 days. 480 people came and 26 stalls took part."
  draft = "Over 3 days, 840 people enjoyed 26 stalls and 12 food trucks."
`;
const FN = c`
  def numbers(text):
      found = []
      for word in text.split():
          word = word.strip(".,")
          if word.isdigit():
              found.append(word)
      return found
`;
const S1 = `${START}\n\n${FN}\n\nprint(numbers(source))`;
const S2 = `${START}\n\n${FN}\n\nknown = numbers(source)\nclaimed = numbers(draft)\nprint(claimed)`;
const S3 = `${START}\n\n${FN}\n\nknown = numbers(source)\nclaimed = numbers(draft)\n` + c`
  for n in claimed:
      if n in known:
          print("✅", n)
      else:
          print("❓", n)
`;
const S4 = `${START}\n\n${FN}\n\nknown = numbers(source)\nclaimed = numbers(draft)\n` + c`
  problems = 0
  for n in claimed:
      if n in known:
          print("✅", n)
      else:
          print("❓", n)
          problems = problems + 1
  print(problems, "to check")
`;

export default {
  id: 'pllm2', world: 'llm2', title: 'Draft Detective', emoji: '🕵️',
  blurb: 'Build a tool that spots numbers an AI draft may have made up.',
  steps: [
    { type: 'learn', title: 'The case',
      text: 'An AI wrote a cheerful summary of the town fair for the newsletter. Something\'s fishy about the numbers.\n\nYou\'ll build a detective that compares every number in the **draft** with the **source** notes.',
      simplified: 'this only checks whether a number appears in the source. It can\'t tell if a right number is used in the wrong way.' },
    { type: 'code', q: '**Step 1: find the numbers.** Finish `numbers(text)`: when `word` is all digits, add it to `found`.',
      starter: S1.replace('found.append(word)', 'pass'),
      solution: S1, check: { output: "['3', '480', '26']" },
      hints: ['Swap `pass` for a line that adds to the list.', '`found.append(word)`'],
      explain: '`.strip(".,")` trims punctuation, so "stalls." or "480," don\'t trip us up.' },
    { type: 'code', q: '**Step 2: question the draft.** Store the source\'s numbers in `known` and the draft\'s numbers in `claimed`. Print `claimed`.',
      starter: `${START}\n\n${FN}\n\n`, solution: S2,
      check: { output: "['3', '840', '26', '12']", py: c`assert ns.get('known') == ['3', '480', '26'], "known should be numbers(source)"` },
      hints: ['`known = numbers(source)`', '`claimed = numbers(draft)`, then `print(claimed)`'],
      explain: 'Same function, two texts. Already you might spot trouble.' },
    { type: 'code', q: '**Step 3: compare.** For each `n` in `claimed`, print `✅` and the number if it\'s in `known`, otherwise `❓` and the number.',
      starter: `${START}\n\n${FN}\n\nknown = numbers(source)\nclaimed = numbers(draft)\nfor n in claimed:\n    print("✅", n)`,
      solution: S3, check: { output: '✅ 3\n❓ 840\n✅ 26\n❓ 12' },
      hints: ['Put `if n in known:` above the print, and indent the print under it.', 'Then `else:` with `print("❓", n)`'],
      explain: 'Got them! 480 became 840, and the 12 food trucks came from nowhere.' },
    { type: 'code', q: '**Step 4: count the problems.** Add 1 to `problems` for each `❓`, then print the total like `2 to check`.',
      starter: S4.replace('        problems = problems + 1\n', '').replace('print(problems, "to check")', ''),
      solution: S4, check: { output: '✅ 3\n❓ 840\n✅ 26\n❓ 12\n2 to check', py: c`assert ns.get('problems') == 2, "Add 1 to problems in the else part."` },
      hints: ['In the `else` part: `problems = problems + 1`', 'After the loop, with no indent: `print(problems, "to check")`'],
      explain: 'You\'ve built a small checking tool that never gets tired.' },
    { type: 'bucket', q: 'What can your detective catch?',
      buckets: ['🕵️ Catches it', '🙈 Misses it'],
      items: [
        { t: 'A number that isn\'t in the source', b: 0 },
        { t: '"26 people came and 480 stalls took part"', b: 1 },
        { t: '"Everyone loved it", with no evidence', b: 1 },
        { t: 'Swapped digits, like 54 for 45', b: 0 },
      ],
      explain: 'Every check has blind spots. Tools narrow down where to look, and a person still reads the draft.' },
    { type: 'explain', q: 'Tell the newsletter editor what went wrong and what you\'ll do next time.',
      starters: ['The draft said', 'The AI had', 'Next time we\'ll'],
      points: [
        { label: 'The numbers didn\'t match the notes', any: ['840', '480', 'number', 'match', 'wrong'] },
        { label: 'AI drafts can add details nobody gave it', any: ['made up', 'added', 'invent', 'sounds', 'truck'] },
        { label: 'We\'ll check drafts against the source', any: ['check', 'compare', 'source', 'notes'] },
      ],
      model: 'The draft said 840 people came, but our notes say 480, and it added food trucks nobody mentioned. AI drafts can include details that sound right but weren\'t in the information we gave it. Next time we\'ll compare every number with our notes before it goes out.' },
    { type: 'learn', title: 'Case closed! 🕵️',
      text: 'You turned "I hope this is right" into a repeatable check.\n\n**Make it yours:** in the Playground, paste in your own source and draft, or try catching names that aren\'t in the source.' },
  ],
};
