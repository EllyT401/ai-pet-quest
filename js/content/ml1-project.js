import { c } from './util.js';

const DATA = c`
  from sklearn.tree import DecisionTreeClassifier

  # (days booked ahead, past no-shows, what happened)
  rows = [
      (1, 0, "came"), (2, 0, "came"), (14, 2, "missed"), (3, 1, "came"),
      (20, 1, "missed"), (2, 0, "came"), (18, 3, "missed"), (5, 0, "came"),
      (16, 0, "missed"), (4, 1, "came"), (3, 2, "missed"), (6, 0, "came"),
  ]
`;
const XY = c`
  X = [[ahead, before] for ahead, before, result in rows]
  y = [result for ahead, before, result in rows]
`;
const SPLIT = c`
  X_train, X_test = X[:8], X[8:]
  y_train, y_test = y[:8], y[8:]
`;
const FIT = c`
  model = DecisionTreeClassifier(max_depth=2, random_state=0)
  model.fit(X_train, y_train)
`;
const SCORE = 'print("Model:", model.score(X_test, y_test))';
const BASE = c`
  always_came = ["came"] * len(y_test)
  right = sum(a == b for a, b in zip(always_came, y_test))
  print("Always 'came':", right / len(y_test))
`;
const S1 = `${DATA}\n\n${XY}\n\nprint(X[0], y[0])`;
const S2 = `${DATA}\n\n${XY}\n\n${SPLIT}\n\nprint(len(X_train), len(X_test))`;
const S3 = `${DATA}\n\n${XY}\n\n${SPLIT}\n\n${FIT}\n\nprint(model.predict([[21, 0]])[0])`;
const S4 = `${DATA}\n\n${XY}\n\n${SPLIT}\n\n${FIT}\n\n${SCORE}`;
const S5 = `${S4}\n\n${BASE}`;

export default {
  id: 'pml1', world: 'ml1', title: 'No-Show Predictor', emoji: '🪑',
  blurb: 'Train a real model to predict missed bookings, then test it fairly.',
  steps: [
    { type: 'learn', title: 'The empty chairs problem',
      text: 'A pottery studio loses money when people book a class and don\'t turn up. If it could guess who might miss, it could send them a friendly reminder.\n\nYou\'ll train a **real** [[decision-tree]] on past bookings, and test it honestly.',
      simplified: 'twelve made-up bookings keep this small enough to read. A real project would need hundreds or thousands.' },
    { type: 'code', q: '**Step 1: clues and answers.** `X` is done. Make `y` a list of each row\'s `result`.',
      starter: S1.replace('y = [result for ahead, before, result in rows]', 'y = ["?"]'), solution: S1,
      check: { output: '[1, 0] came', py: c`assert ns['y'].count("missed") == 5 and len(ns['y']) == 12, "y needs the result from all 12 rows."` },
      hints: ['Copy the shape of the line above.', '`y = [result for ahead, before, result in rows]`'],
      explain: 'Two clues and one answer for each booking.' },
    { type: 'code', q: '**Step 2: hide some.** Train on the first 8. Set `X_test` to `X[8:]` and `y_test` to `y[8:]`.',
      starter: S2.replace('X[:8], X[8:]', 'X[:8], []').replace('y[:8], y[8:]', 'y[:8], []'), solution: S2,
      check: { output: '8 4', py: c`assert ns['y_test'] == ns['y'][8:], "y_test should be y[8:]."` },
      hints: ['Swap each `[]` for a slice.', '`X[8:]` means from item 8 to the end.'],
      explain: 'The last 4 are the exam. With real data you\'d shuffle first, or keep the newest bookings for testing.' },
    { type: 'code', q: '**Step 3: train.** Fit the model on the **training** data, then see what it says about someone booking 21 days ahead.',
      starter: S3.replace('model.fit(X_train, y_train)', ''), solution: S3,
      check: { output: 'missed', contains: ['.fit(X_train, y_train)'] },
      hints: ['Add a line under `model = …`', '`model.fit(X_train, y_train)`'],
      explain: 'It noticed that people who book a long way ahead miss more often.' },
    { type: 'code', q: '**Step 4: the exam.** Print the model\'s score on the test data, like `Model: 0.75`.',
      starter: `${DATA}\n\n${XY}\n\n${SPLIT}\n\n${FIT}\n\n`, solution: S4,
      check: { output: 'Model: 0.75', contains: ['X_test'] },
      hints: ['`model.score(X_test, y_test)` gives the score.', '`print("Model:", model.score(X_test, y_test))`'],
      explain: 'Three out of four. Is that good? You can\'t tell until you compare it with something.' },
    { type: 'code', q: '**Step 5: beat the lazy guess.** What if we always guessed "came"? Finish `right` by counting where `a == b`.',
      starter: S5.replace('sum(a == b for a, b in zip(always_came, y_test))', '0'), solution: S5,
      check: { output: "Model: 0.75\nAlways 'came': 0.5" },
      hints: ['`zip` walks through two lists together.', '`right = sum(a == b for a, b in zip(always_came, y_test))`'],
      explain: 'The lazy guess gets 50%, so the model really is adding something. Always make that comparison.' },
    { type: 'mcq', q: 'How should the studio use this?',
      options: ['Send a friendly reminder to likely no-shows', 'Refuse bookings from them', 'Charge them double without saying why'],
      answer: 0, explain: 'It\'s wrong a quarter of the time in our tiny test. A reminder costs little if it\'s wrong. Turning people away is unfair and hard to defend.' },
    { type: 'explain', q: 'Explain your model to the studio owner.',
      starters: ['It learned from', 'On bookings it hadn\'t seen', 'I\'d use it to'],
      points: [
        { label: 'What it learned from', any: ['past', 'booking', 'learned'] },
        { label: 'How well it did', any: ['three', '75', 'out of', 'half', '50'] },
        { label: 'A sensible use', any: ['reminder', 'remind', 'text', 'nudge'] },
      ],
      model: 'It learned from past bookings, using how far ahead people booked and whether they\'d missed before. On bookings it hadn\'t seen, it got three out of four right, and always guessing "came" got half. That\'s a very small test, so I\'d use it to send friendly reminders and keep checking how it does.' },
    { type: 'learn', title: 'Trained and tested! 🪑',
      text: 'You prepared data, hid a test set, trained a real model and beat the lazy guess. That\'s the full cycle.\n\n**Make it yours:** in the Playground, add six bookings of your own. Does the score go up or down?' },
  ],
};
