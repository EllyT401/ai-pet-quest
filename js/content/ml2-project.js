import { c } from './util.js';

const HEAD = c`
  from sklearn.metrics import accuracy_score, recall_score

  actual = ["ok", "ok", "leak", "ok", "ok", "leak", "ok", "ok", "leak", "ok"]
  guess = ["ok", "ok", "leak", "ok", "ok", "leak", "ok", "ok", "ok", "ok"]
  site = ["Pool", "Pool", "Pool", "Pool", "Pool", "Pool", "Gym", "Gym", "Gym", "Gym"]
`;
const P1 = 'print(f"Accuracy: {accuracy_score(actual, guess):.0%}")';
const P2 = c`
  lazy = ["ok"] * len(actual)
  print(f"Lazy guess: {accuracy_score(actual, lazy):.0%}")
`;
const P3 = 'print(f"Leaks found: {recall_score(actual, guess, pos_label=\'leak\'):.0%}")';
const P4 = c`
  for name in ["Pool", "Gym"]:
      rows = [i for i in range(len(site)) if site[i] == name]
      leaks = [i for i in rows if actual[i] == "leak"]
      found = [i for i in leaks if guess[i] == "leak"]
      print(f"{name}: found {len(found)} of {len(leaks)}")
`;
const S1 = `${HEAD}\n\n${P1}`;
const S2 = `${S1}\n\n${P2}`;
const S3 = `${S2}\n${P3}`;
const S4 = `${S3}\n\n${P4}`;

export default {
  id: 'pml2', world: 'ml2', title: 'Model Report Card', emoji: '📋',
  blurb: 'Grade a leak detector honestly, and decide if it\'s ready.',
  steps: [
    { type: 'learn', title: 'You\'re the examiner',
      text: 'A leisure centre is testing a model that listens to pipes and warns of **leaks**. The supplier says it\'s "90% accurate".\n\nYou\'ll use real measuring tools from scikit-learn to write the report card they didn\'t send.',
      simplified: 'ten made-up checks keep the sums easy to follow. You\'d want many more before making a real decision.' },
    { type: 'code', q: '**Step 1: check the claim.** Inside the f-string, use `accuracy_score(actual, guess)`.',
      starter: S1.replace('{accuracy_score(actual, guess):.0%}', '?'), solution: S1,
      check: { output: 'Accuracy: 90%', contains: ['accuracy_score('] },
      hints: ['Put the function in curly brackets.', '`print(f"Accuracy: {accuracy_score(actual, guess):.0%}")`'],
      explain: 'The supplier told the truth. But not the whole truth.' },
    { type: 'code', q: '**Step 2: the lazy guess.** Make `lazy` a list that says `"ok"` for every check.',
      starter: S2.replace('["ok"] * len(actual)', 'guess'), solution: S2,
      check: { output: 'Accuracy: 90%\nLazy guess: 70%', py: c`assert set(ns['lazy']) == {"ok"}, "lazy should say ok every time."` },
      hints: ['You can multiply a list to repeat it.', '`lazy = ["ok"] * len(actual)`'],
      explain: 'Doing nothing scores 70%. So the model adds 20 points, not 90.' },
    { type: 'code', q: '**Step 3: the question that matters.** What share of real leaks did it find? Use `recall_score(actual, guess, pos_label=\'leak\')`.',
      starter: S3.replace("{recall_score(actual, guess, pos_label='leak'):.0%}", '?'), solution: S3,
      check: { output: 'Accuracy: 90%\nLazy guess: 70%\nLeaks found: 67%', contains: ['recall_score('] },
      hints: ['It goes inside the curly brackets, followed by `:.0%`', '`{recall_score(actual, guess, pos_label=\'leak\'):.0%}`'],
      explain: 'It missed one leak in three. That\'s a very different story from "90% accurate".' },
    { type: 'code', q: '**Step 4: check each site.** Finish `found`: keep the leaks where `guess[i]` is `"leak"`.',
      starter: S4.replace('[i for i in leaks if guess[i] == "leak"]', '[]'), solution: S4,
      check: { output: 'Accuracy: 90%\nLazy guess: 70%\nLeaks found: 67%\nPool: found 2 of 2\nGym: found 0 of 1' },
      hints: ['Copy the shape of the `leaks` line.', '`found = [i for i in leaks if guess[i] == "leak"]`'],
      explain: 'Every leak at the pool was found, and none at the gym. The gym only had one, so it\'s a clue to look into, not proof.' },
    { type: 'mcq', q: 'What\'s the fairest conclusion?',
      options: ['Promising at the pool, but we need more gym data before relying on it', 'It\'s 90% accurate, so buy it', 'It missed one, so bin it'],
      answer: 0, explain: 'Good evaluation leads to a better next step, not only a yes or no.' },
    { type: 'explain', q: 'Write the comment at the bottom of the report card.',
      starters: ['The 90% claim is', 'What worries me is', 'I recommend'],
      points: [
        { label: 'Put 90% in context', any: ['70', 'lazy', 'nothing', 'guess'] },
        { label: 'It misses real leaks', any: ['miss', 'one in three', 'third', '67'] },
        { label: 'Give a next step', any: ['recommend', 'more', 'test', 'trial'] },
      ],
      model: 'The 90% claim is true, but saying "no leaks" every time would score 70%. What worries me is that it missed one leak in three, and the one it missed was at the gym. I recommend a longer trial with more gym data, and we keep doing our usual checks until then.' },
    { type: 'learn', title: 'Report card signed! 📋',
      text: 'You looked past the headline number, and that\'s one of the most valuable AI skills at any workplace.\n\n**Make it yours:** in the Playground, change one `guess` and see which numbers move. Which measure is most sensitive to a missed leak?' },
  ],
};
