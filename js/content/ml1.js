import { c } from './util.js';

export default {
  id: 'ml1', subject: 'ml', title: 'Pattern Park', emoji: '🎡', color: '#a21caf',
  blurb: 'Features, labels, training and testing.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'ml1l1', title: 'Rules or examples?', emoji: '🎠',
      steps: [
        { type: 'learn', title: 'Two ways to teach a computer',
          text: '**Write rules:** "If the bag weighs over 20 kg, charge extra." You know the rule, so you write it down.\n\n**Show examples:** here are 5,000 photos of ripe and unripe mangoes. Nobody can write down the exact rule, so the computer looks for the pattern.\n\nThat second way is [[ml|machine learning]].' },
        { type: 'bucket', q: 'Would you write a rule, or learn from examples?',
          buckets: ['📏 Write a rule', '🔍 Learn from examples'],
          items: [
            { t: 'Under-5s get in free', b: 0 },
            { t: 'Tell a cough from a sneeze in a recording', b: 1 },
            { t: 'Books are due after 21 days', b: 0 },
            { t: 'Guess which members might not renew', b: 1 },
            { t: 'Spot scratched tiles in photos', b: 1 },
          ],
          explain: 'If you can write the rule in a sentence, write it. It\'s cheaper, clearer and easier to fix.' },
        { type: 'learn', title: 'How do all these words fit together?',
          text: '**AI** is the big umbrella: software that does smart-seeming things.\n\n**Machine learning** is one way to build AI, by learning from examples.\n\n**LLMs** are one kind of machine learning, trained on text.\n\nSo every LLM is machine learning, but most machine learning isn\'t an LLM.' },
        { type: 'match', q: 'What kind of answer does each question need?',
          pairs: [['Will this machine fail this week?', 'A category (yes or no)'], ['How many umbrellas will we sell?', 'A number'], ['Which customers are alike?', 'Groups']],
          explain: 'Their names are **classification**, **regression** and **clustering**. The first two learn from examples with known answers.' },
        { type: 'mcq', q: 'A café has 12 days of sales and wants machine learning to predict next year. What do you say?',
          options: ['That\'s too little history to learn from. Start with a simple average', 'Perfect, the less data the better', 'Use an LLM, as they know everything'],
          answer: 0, explain: 'A model can only learn patterns that show up in its examples. Twelve days doesn\'t include a single winter.' },
        { type: 'explain', q: 'A colleague asks: **"What\'s the difference between AI and machine learning?"**',
          starters: ['AI is the', 'Machine learning is', 'For example'],
          points: [
            { label: 'AI is the broader idea', any: ['umbrella', 'broad', 'bigger', 'big', 'wider'] },
            { label: 'Machine learning learns from examples', any: ['example', 'learn', 'data', 'pattern'] },
          ],
          model: 'AI is the big umbrella for software that does smart-seeming things. Machine learning is one way to build it: you show the computer lots of examples and it finds the pattern. For example, nobody writes the rules for spotting a scratched tile, so we show it thousands of photos.' },
      ],
      cheat: {
        text: '**Machine learning** finds patterns in examples. Use it when you can\'t write the rule. It can predict a category, predict a number, or find groups.',
        say: '"If you can write the rule in a sentence, you don\'t need machine learning."',
      },
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'ml1l2', title: 'Clues and answers', emoji: '🏷️',
      steps: [
        { type: 'learn', title: 'Every row is an example',
          text: 'Picture a spreadsheet of past gym members. Each **row** is one person.\n\nThe [[feature|features]] are the clues: visits per week, months as a member.\n\nThe [[label]] is the answer you want to predict: did they stay or leave?' },
        { type: 'bucket', q: 'A bakery wants to predict **how many loaves it will sell** each day. Clue or answer?',
          buckets: ['🔍 Feature (clue)', '🏷️ Label (answer)'],
          items: [
            { t: 'Day of the week', b: 0 },
            { t: 'Loaves sold that day', b: 1 },
            { t: 'Was it raining?', b: 0 },
            { t: 'Is there a market nearby?', b: 0 },
          ],
          explain: 'There\'s usually just one label. Choosing it well is the most important decision in the project.' },
        { type: 'code', q: 'Split the rows into clues and answers. `X` holds the first two values of each row. Make `y` a list of the **last** value of each row.',
          starter: c`
            rows = [(3, 12, "stayed"), (1, 2, "left"), (4, 8, "stayed")]
            X = [r[:2] for r in rows]
            y = []
            print(X)
            print(y)
          `,
          solution: c`
            rows = [(3, 12, "stayed"), (1, 2, "left"), (4, 8, "stayed")]
            X = [r[:2] for r in rows]
            y = [r[2] for r in rows]
            print(X)
            print(y)
          `,
          check: { output: "[(3, 12), (1, 2), (4, 8)]\n['stayed', 'left', 'stayed']" },
          hints: ['Copy the shape of the line above it.', '`y = [r[2] for r in rows]`'],
          explain: 'By tradition, the clues are called `X` and the answers `y`. You\'ll see those names everywhere.' },
        { type: 'mcq', q: 'A theatre wants to predict which **bookings will be cancelled**. Which clue would be most useful?',
          options: ['How far ahead they booked', 'The seat\'s fabric colour', 'The order the rows were typed in'],
          answer: 0, explain: 'Good clues have a believable link to the answer, and you must **know them at the time** you\'re predicting.' },
        { type: 'better', q: 'Which label is clearer to learn from?',
          options: ['Is this a good customer?', 'Did this customer order again within 90 days?'],
          answer: 1, why: 'Yes! Why is that one better?', reasons: ['Two people would label it the same way', 'It has a number in it', 'It\'s a longer question'], reason: 0,
          explain: 'If people can\'t agree on the answer, a model can\'t learn it.' },
        { type: 'mcq', q: 'To predict who\'ll quit the gym, someone includes the clue "date they handed back their key". What\'s wrong?',
          options: ['You only know that after they\'ve quit', 'Dates can\'t be used', 'Keys aren\'t important'],
          answer: 0, explain: 'That clue gives away the answer. It\'s called [[leakage]], and it makes a model look brilliant until you try it for real.' },
      ],
      cheat: {
        text: '**Features** (X) are the clues. The **label** (y) is the answer. Only use clues you\'d really have at prediction time.',
        say: '"What are we predicting, and what will we know at that moment?"',
        code: c`
          rows = [(3, 12, "stayed"), (1, 2, "left")]
          X = [r[:2] for r in rows]
          y = [r[2] for r in rows]
          print(X, y)
        `,
      },
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'ml1l3', title: 'Train your first model', emoji: '🚂',
      steps: [
        { type: 'learn', title: 'Learning means adjusting',
          text: 'Training sounds mysterious, but the idea is simple:\n\n**1.** Make a guess.\n**2.** Count the mistakes.\n**3.** Adjust, and see if there are fewer.\n\nNext, you\'ll do it by hand.' },
        { type: 'slider', sim: 'split', q: 'Some regulars have stopped coming (😴) and some are still active (🙂). Slide the cut-off to get **as many right as you can**.',
          data: { unit: 'Weeks since last visit', yes: ['😴', 'stopped coming'], no: ['🙂'], dots: [[1, false], [3, false], [5, false], [7, true], [9, false], [11, false], [13, true], [15, true], [17, true], [19, true]] },
          start: 2, target: [11, 12],
          explain: '9 out of 10 is as good as one cut-off can do. You just trained a model by hand! Real data is rarely perfect, and that\'s normal.' },
        { type: 'learn', title: 'Now the computer\'s turn',
          text: 'This is **real** machine learning with a toolkit called scikit-learn. A [[decision-tree]] finds good cut-offs for you.\n\n`fit` means learn. `predict` means have a go at a new one. Run it, then change the 16.',
          code: c`
            from sklearn.tree import DecisionTreeClassifier

            weeks = [[1], [3], [5], [13], [15], [19]]
            status = ["active", "active", "active", "gone", "gone", "gone"]
            model = DecisionTreeClassifier(random_state=0)
            model.fit(weeks, status)
            print(model.predict([[16]])[0])
          `, run: true },
        { type: 'code', q: 'Your turn. Train the model with `fit(X, y)`, so it can predict whether a 2 kg parcel goes by `bike` or `van`.',
          starter: c`
            from sklearn.tree import DecisionTreeClassifier

            X = [[1], [3], [12], [20]]
            y = ["bike", "bike", "van", "van"]
            model = DecisionTreeClassifier(random_state=0)

            print(model.predict([[2]])[0])
          `,
          solution: c`
            from sklearn.tree import DecisionTreeClassifier

            X = [[1], [3], [12], [20]]
            y = ["bike", "bike", "van", "van"]
            model = DecisionTreeClassifier(random_state=0)
            model.fit(X, y)
            print(model.predict([[2]])[0])
          `,
          check: { output: 'bike', contains: ['.fit('] },
          hints: ['Add one line above the `print`.', '`model.fit(X, y)`'],
          explain: 'Without `fit`, there\'s nothing learned, so it refuses to predict. Learn first, then guess.' },
        { type: 'order', runnable: false, q: 'Put a scikit-learn program in order.',
          lines: ['from sklearn.tree import DecisionTreeClassifier', 'model = DecisionTreeClassifier()', 'model.fit(X, y)', 'model.predict(new_X)'],
          explain: 'Import, make, fit, predict. Nearly every model in this toolkit works the same way.' },
        { type: 'mcq', q: 'You trained on parcels up to 20 kg. What happens if you ask about a 500 kg piano?',
          options: ['It answers "van" without any warning', 'It says it isn\'t sure', 'It learns about pianos'],
          answer: 0, explain: 'A model will answer questions far outside anything it\'s seen. Knowing its limits is **your** job.' },
      ],
      cheat: {
        text: '**Training** means adjusting to make fewer mistakes on examples. In scikit-learn: make the model, `fit(X, y)`, then `predict(...)`.',
        say: '"It guesses, checks its mistakes and adjusts, over and over."',
        code: c`
          from sklearn.tree import DecisionTreeClassifier

          model = DecisionTreeClassifier(random_state=0)
          model.fit([[1], [3], [12], [20]], ["bike", "bike", "van", "van"])
          print(model.predict([[2]])[0])
        `,
      },
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'ml1l4', title: 'Keep some back', emoji: '🙈',
      steps: [
        { type: 'learn', title: 'Don\'t mark your own homework',
          text: 'If a teacher hands out the exam questions as homework, a perfect score proves nothing.\n\nModels are the same. So before training, hide some examples: the [[test-set]].\n\nTrain on the rest, then check the model on examples it has **never seen**.' },
        { type: 'learn', title: 'Shuffle and split',
          text: '`train_test_split` shuffles your rows and deals them into two piles. `test_size=0.25` hides a quarter.\n\n`random_state` fixes the shuffle, so you get the same piles every time.',
          code: c`
            from sklearn.model_selection import train_test_split

            X = [[n] for n in range(20)]
            y = [n > 9 for n in range(20)]
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)
            print(len(X_train), "to learn from")
            print(len(X_test), "hidden")
          `, run: true },
        { type: 'predict', q: 'There are 40 rows, and `test_size=0.25`. How many are used for training?',
          code: c`
            rows = 40
            hidden = int(rows * 0.25)
            print(rows - hidden)
          `,
          options: ['30', '10', '40'], answer: 0,
          explain: 'A quarter is hidden, so 30 are left to learn from.' },
        { type: 'code', q: 'This model is being scored on data it has already seen. Change the last line to score it on the **test** data.',
          starter: c`
            from sklearn.tree import DecisionTreeClassifier

            X_train, y_train = [[1], [2], [8], [9]], ["low", "low", "high", "high"]
            X_test, y_test = [[3], [4], [6], [7]], ["low", "high", "high", "high"]
            model = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)
            print(model.score(X_train, y_train))
          `,
          solution: c`
            from sklearn.tree import DecisionTreeClassifier

            X_train, y_train = [[1], [2], [8], [9]], ["low", "low", "high", "high"]
            X_test, y_test = [[3], [4], [6], [7]], ["low", "high", "high", "high"]
            model = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)
            print(model.score(X_test, y_test))
          `,
          check: { output: '0.75', contains: ['.score(X_test, y_test)'] },
          hints: ['Only the last line needs to change.', '`model.score(X_test, y_test)`'],
          explain: 'It scored 1.0 on its homework and 0.75 on the exam. The second number is the honest one.' },
        { type: 'mcq', q: 'You try 200 versions of your model and keep the one that scores highest on the test set. What\'s the catch?',
          options: ['It may just be lucky on that test set', 'Nothing, that\'s ideal', 'Test sets wear out from use'],
          answer: 0, explain: 'Keep checking the exam and it turns into homework. Teams often use a third pile, called **validation** data, for comparing versions.' },
        { type: 'bucket', q: 'Is this a fair test?',
          buckets: ['✅ Fair', '❌ Unfair'],
          items: [
            { t: 'Rows hidden before training began', b: 0 },
            { t: 'The same customers in both piles', b: 1 },
            { t: 'Train on last year, test on this year', b: 0 },
            { t: 'Test on the easy rows only', b: 1 },
          ],
          explain: 'A test should look like the real job. If you\'ll be predicting the future, test on the most recent data.' },
      ],
      cheat: {
        text: 'Hide a **test set** before training. The score on unseen examples is the honest one.',
        say: '"How does it do on data it\'s never seen?"',
        code: c`
          from sklearn.model_selection import train_test_split

          X = [[n] for n in range(20)]
          y = [n > 9 for n in range(20)]
          X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)
          print(len(X_train), len(X_test))
        `,
      },
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'ml1l5', title: 'Too good to be true', emoji: '🪞',
      steps: [
        { type: 'learn', title: 'Memorising isn\'t learning',
          text: 'A student who memorises every past paper freezes when the question changes.\n\nA model can do that too. It learns every quirk and typo in its examples, so it looks perfect in practice but does worse on new data. That\'s [[overfitting]].\n\nThe opposite, **underfitting**, is being too simple to see the pattern at all.' },
        { type: 'slider', sim: 'depth', q: 'More questions means a more complicated tree. Find the setting that does **best on new data**.',
          start: 10, target: [2, 2],
          explain: 'At 10 questions it aced the practice data (99%) but dropped to 69% on new data. With just 2, it learned the real pattern.',
          simplified: 'these are average results from 30 made-up data sets with some deliberately wrong answers mixed in. The sweet spot differs for every problem.' },
        { type: 'bucket', q: 'Diagnose each model by its two scores.',
          buckets: ['🪞 Overfitting', '🥱 Underfitting', '👍 Healthy'],
          items: [
            { t: 'Practice 99%, new 61%', b: 0 },
            { t: 'Practice 54%, new 53% (coin toss)', b: 1 },
            { t: 'Practice 88%, new 86%', b: 2 },
            { t: 'Practice 100%, new 70%', b: 0 },
          ],
          explain: 'A big gap means overfitting. Both low means underfitting. Both good and close together is what you\'re after.' },
        { type: 'code', q: 'One label here is a typo: `3` should be `small`. The tree memorised it. Add `max_depth=1` inside the brackets so it can only ask **one** question.',
          starter: c`
            from sklearn.tree import DecisionTreeClassifier

            X = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9]]
            y = ["small"] * 3 + ["big"] + ["small"] + ["big"] * 5
            model = DecisionTreeClassifier(random_state=0)
            model.fit(X, y)
            print(model.predict([[3]])[0])
          `,
          solution: c`
            from sklearn.tree import DecisionTreeClassifier

            X = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9]]
            y = ["small"] * 3 + ["big"] + ["small"] + ["big"] * 5
            model = DecisionTreeClassifier(random_state=0, max_depth=1)
            model.fit(X, y)
            print(model.predict([[3]])[0])
          `,
          check: { output: 'small', contains: ['max_depth', '["big"] + ["small"]'] },
          hints: ['Separate it from `random_state=0` with a comma.', '`DecisionTreeClassifier(random_state=0, max_depth=1)`'],
          explain: 'Kept simple, the model ignored the typo and saw the bigger pattern.' },
        { type: 'mcq', q: 'Which of these usually helps with overfitting?',
          options: ['More varied examples, or a simpler model', 'Training for longer on the same few rows', 'Hiding the test score'],
          answer: 0, explain: 'More variety makes quirks harder to memorise. A simpler model has less room to memorise them.' },
        { type: 'mcq', q: 'A supplier says their model is "99.9% accurate". What do you ask first?',
          options: ['Was that on data it had never seen?', 'Can it reach 100%?', 'What colour is the dashboard?'],
          answer: 0, explain: 'And then: how was the test data chosen, and does it look like **our** data?' },
      ],
      cheat: {
        text: '**Overfitting:** great on practice data, worse on new data. Try simpler models and more varied examples. **Underfitting:** poor on both.',
        say: '"It memorised the homework, but it didn\'t learn the subject."',
        code: c`
          from sklearn.tree import DecisionTreeClassifier

          model = DecisionTreeClassifier(max_depth=1, random_state=0)
          print(model.fit([[1], [2], [8], [9]], ["small", "small", "big", "big"]).predict([[7]])[0])
        `,
      },
    },
    // ------------------------------------------------------------------ 6
    {
      id: 'ml1l6', title: 'Boss: the big wheel', emoji: '🎢',
      steps: [
        { type: 'learn', title: 'Queue trouble',
          text: 'Pattern Park\'s big wheel has terrible queues. The owner has two years of records and wants to predict **busy days**, so there are enough staff.\n\nTake it from "we have a spreadsheet" to "we have a tested model".' },
        { type: 'order', prose: true, runnable: false, q: 'Plan the project.',
          lines: ['Agree what counts as a "busy day"', 'Gather past days with their clues', 'Hide some days for testing', 'Train a simple model', 'Score it on the hidden days', 'Try it alongside the usual staff planning'],
          explain: 'The definition comes first. If "busy" is fuzzy, everything after it is too.' },
        { type: 'bucket', q: 'Which clues could you use **the day before**?',
          buckets: ['👍 Can use', '🚫 Too late'],
          items: [
            { t: 'Is tomorrow a school holiday?', b: 0 },
            { t: 'Tomorrow\'s weather forecast', b: 0 },
            { t: 'Tomorrow\'s ticket sales total', b: 1 },
            { t: 'Day of the week', b: 0 },
            { t: 'Number of queue complaints tomorrow', b: 1 },
          ],
          explain: 'The last two only exist once the day is over. That\'s [[leakage]] again.' },
        { type: 'code', q: 'Each day is `[is_weekend, temperature]`. Train the model, then print its prediction for a **weekend** day (`1`) at **28** degrees.',
          starter: c`
            from sklearn.tree import DecisionTreeClassifier

            X = [[1, 30], [1, 26], [1, 12], [0, 29], [0, 14], [0, 25]]
            y = ["busy", "busy", "quiet", "quiet", "quiet", "quiet"]
            model = DecisionTreeClassifier(random_state=0)
          ` + '\n',
          solution: c`
            from sklearn.tree import DecisionTreeClassifier

            X = [[1, 30], [1, 26], [1, 12], [0, 29], [0, 14], [0, 25]]
            y = ["busy", "busy", "quiet", "quiet", "quiet", "quiet"]
            model = DecisionTreeClassifier(random_state=0)
            model.fit(X, y)
            print(model.predict([[1, 28]])[0])
          `,
          check: { output: 'busy', contains: ['.fit(', '.predict('], py: c`assert ns['model'].predict([[0, 28]])[0] == 'quiet', "Train the model with fit(X, y)."` },
          hints: ['First `model.fit(X, y)`', 'Then `print(model.predict([[1, 28]])[0])`'],
          explain: 'It worked out that busy needs **both** a weekend and warm weather. Nobody told it that.' },
        { type: 'mcq', q: 'It scores 98% on the days it trained on and 71% on the hidden days. What do you tell the owner?',
          options: ['"Expect about 71%, and we\'ll try a simpler model"', '"It\'s 98% accurate!"', '"It averages 84.5%"'],
          answer: 0, explain: 'The hidden-day score is the one that predicts real life. The gap hints at [[overfitting]].' },
        { type: 'explain', q: 'The owner asks: **"How did the computer learn this, and how do you know it works?"**',
          starters: ['We showed it', 'It looked for', 'Then we tested it'],
          points: [
            { label: 'It learned from past examples', any: ['past', 'example', 'record', 'showed'] },
            { label: 'It found patterns in the clues', any: ['pattern', 'clue', 'weekend', 'weather'] },
            { label: 'You tested it on days it hadn\'t seen', any: ['hidden', 'hadn\'t seen', 'never seen', 'new days', 'kept back'] },
          ],
          model: 'We showed it two years of past days, with clues like the weather and whether it was a weekend. It looked for the pattern that separates busy days from quiet ones. Then we tested it on days we\'d kept hidden, and it got about 7 out of 10 right. So it\'s a useful guide, not a promise.' },
      ],
      cheat: {
        text: '**Park checklist:** a clear label, clues you\'d really have, a hidden test set, a simple model first, and an honest score.',
        say: '"Good on the past isn\'t enough. Show me how it did on days it hadn\'t seen."',
      },
    },
  ],
};
