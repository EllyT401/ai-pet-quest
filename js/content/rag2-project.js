import { c } from './util.js';

const HEAD = c`
  from toyai import search

  notes = ["Pets stay outside", "Lunch is at the café", "Free parking"]
  tests = [
      ("Can my dog come in?", "Pets stay outside"),
      ("Where's the car park?", "Free parking"),
      ("Is Fido allowed?", "Pets stay outside"),
      ("I'm starving", "Lunch is at the café"),
  ]
`;
const F1 = c`
  def is_hit(question, right):
      return right in search(question, notes)
`;
const F2 = c`
  def report():
      hits = 0
      for question, right in tests:
          if is_hit(question, right):
              hits = hits + 1
          else:
              print("MISS:", question)
      print(f"Hit rate: {hits / len(tests):.0%}")
`;
const F3 = c`
  same_as = {"Fido": "dog", "starving": "hungry"}

  def reword(question):
      for word, better in same_as.items():
          question = question.replace(word, better)
      return question
`;
const F1b = F1.replace('search(question, notes)', 'search(reword(question), notes)');
const S1 = `${HEAD}\n\n${F1}\n\nprint(is_hit("Can my dog come in?", "Pets stay outside"))\nprint(is_hit("Is Fido allowed?", "Pets stay outside"))`;
const S2 = `${HEAD}\n\n${F1}\n\n${F2}\n\nreport()`;
const S3 = `${HEAD}\n\n${F3}\n\n${F1}\n\n${F2}\n\nprint(reword("Is Fido allowed?"))`;
const S4 = `${HEAD}\n\n${F3}\n\n${F1b}\n\n${F2}\n\nreport()`;

export default {
  id: 'prag2', world: 'rag2', title: 'Search Scoreboard', emoji: '🏅',
  blurb: 'Measure a search, find its misses and prove your fix worked.',
  steps: [
    { type: 'learn', title: 'From grumbles to numbers',
      text: 'Visitors say the garden centre\'s helper "never finds anything". Is that fair?\n\nYou\'ll build a scoreboard that measures the **hit rate**, shows each miss, and proves whether your fix worked.',
      simplified: 'the toy search only knows words from five topics, so it misses more than a real one would. The way you measure it is the same.' },
    { type: 'code', q: '**Step 1: spot a hit.** Make `is_hit()` return whether `right` is in the search results.',
      starter: S1.replace('return right in search(question, notes)', 'return None'), solution: S1,
      check: { output: 'True\nFalse' },
      hints: ['`search(question, notes)` returns a list.', '`return right in search(question, notes)`'],
      explain: 'The dog question hits. Poor Fido misses.' },
    { type: 'code', q: '**Step 2: build the report.** Add 1 to `hits` for each hit.',
      starter: S2.replace('hits = hits + 1', 'pass'), solution: S2,
      check: { output: "MISS: Is Fido allowed?\nMISS: I'm starving\nHit rate: 50%" },
      hints: ['Swap `pass` for a line that adds 1.', '`hits = hits + 1`'],
      explain: 'So "never" wasn\'t fair, but 50% isn\'t good either. And now you know exactly what it misses.' },
    { type: 'mcq', q: 'Look at the misses: "Is Fido allowed?" and "I\'m starving". What do they have in common?',
      options: ['People used words that the search doesn\'t connect to the notes', 'The notes are missing', 'The questions are too long'],
      answer: 0, explain: 'The answers are in the library. The wording is the problem, so rewording could help.' },
    { type: 'code', q: '**Step 3: reword.** Finish `reword()` so it swaps each `word` in the question for the `better` one.',
      starter: S3.replace('question = question.replace(word, better)', 'pass'), solution: S3,
      check: { output: 'Is dog allowed?', py: c`assert ns['reword']("I'm starving") == "I'm hungry", "Swap every word in same_as."` },
      hints: ['Text has a `.replace(old, new)` method.', '`question = question.replace(word, better)`'],
      explain: 'It\'s clumsy English, but the search doesn\'t mind. A real system might ask an LLM to do the rewording.' },
    { type: 'code', q: '**Step 4: prove it.** Make `is_hit()` search with `reword(question)`, then see the new score.',
      starter: `${HEAD}\n\n${F3}\n\n${F1}\n\n${F2}\n\nreport()`, solution: S4,
      check: { output: 'Hit rate: 100%', contains: ['reword(question)'] },
      hints: ['Only the line inside `is_hit()` changes.', '`return right in search(reword(question), notes)`'],
      explain: 'From 50% to 100% on the same four questions. That\'s evidence.' },
    { type: 'mcq', q: 'Why should you be a little suspicious of that 100%?',
      options: ['You wrote the fix for those exact questions. Try new ones', 'Percentages can\'t reach 100', 'The computer rounded it up'],
      answer: 0, explain: 'Keep some questions aside that you never tune for. You\'ll see this idea again in Machine Learning, where it\'s a golden rule.' },
    { type: 'explain', q: 'Report back to the garden centre.',
      starters: ['We tested it with', 'The problem was', 'Next we should'],
      points: [
        { label: 'The before and after scores', any: ['50', 'half', '100', 'four', 'score', 'hit rate'] },
        { label: 'What was wrong', any: ['word', 'different', 'reword', 'fido'] },
        { label: 'What to do next', any: ['next', 'more', 'new question'] },
      ],
      model: 'We tested it with four questions, and it found the right note for half of them. The problem was that people use different words from our notes, like a dog\'s name or "starving". After we added rewording, it got all four. Next we should try it on new questions from real visitors, because four isn\'t many.' },
    { type: 'learn', title: 'Scoreboard complete! 🏅',
      text: 'You measured, diagnosed, fixed and measured again. That\'s how reliable AI systems get built.\n\n**Make it yours:** in the Playground, add a question that has **no** answer in the notes. What should count as a "hit" for that one?' },
  ],
};
