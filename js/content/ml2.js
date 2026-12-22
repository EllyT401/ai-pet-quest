import { c } from './util.js';

export default {
  id: 'ml2', subject: 'ml', title: 'Judgement Junction', emoji: '🚦', color: '#334155',
  blurb: 'Fair measures, messy data and explaining results.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'ml2l1', title: 'The 95% trap', emoji: '🪤',
      steps: [
        { type: 'learn', title: 'A useless model that scores 95%',
          text: 'Out of 100 lifts, 5 have a fault. Here\'s my model: **always say "fine"**.\n\nIt\'s right 95 times out of 100. It also never finds a single fault.\n\n[[accuracy|Accuracy]] is just the share of answers that are right. When one answer is rare, it can hide everything that matters.' },
        { type: 'predict', q: 'This "model" always says fine. What prints?',
          code: c`
            actual = ["fine"] * 95 + ["fault"] * 5
            guesses = ["fine"] * 100
            right = sum(a == g for a, g in zip(actual, guesses))
            print(right, "out of 100")
          `,
          options: ['95 out of 100', '5 out of 100', '100 out of 100'], answer: 0,
          explain: 'Impressive number, worthless model.' },
        { type: 'learn', title: 'Always have a baseline',
          text: 'A [[baseline]] is the simplest sensible guess: always pick the most common answer, or "same as last week".\n\nIf your clever model can\'t beat it, you don\'t need the clever model.' },
        { type: 'code', q: 'scikit-learn has a "lazy" model for exactly this. Fit `lazy` on `X` and `y`, then print its score.',
          starter: c`
            from sklearn.dummy import DummyClassifier

            X = [[0]] * 10
            y = ["fine"] * 8 + ["fault"] * 2
            lazy = DummyClassifier(strategy="most_frequent")
          ` + '\n',
          solution: c`
            from sklearn.dummy import DummyClassifier

            X = [[0]] * 10
            y = ["fine"] * 8 + ["fault"] * 2
            lazy = DummyClassifier(strategy="most_frequent")
            lazy.fit(X, y)
            print(lazy.score(X, y))
          `,
          check: { output: '0.8', contains: ['.fit(', '.score('] },
          hints: ['It works like any other model: `lazy.fit(X, y)`', 'Then `print(lazy.score(X, y))`'],
          explain: 'Any real model has to beat 80% here before it\'s worth talking about.' },
        { type: 'bucket', q: 'Could a high accuracy score be hiding a problem?',
          buckets: ['🚨 Be suspicious', '🙂 Probably OK'],
          items: [
            { t: 'Spotting a disease that 1 in 1,000 people have', b: 0 },
            { t: 'Telling cats from dogs, half of each', b: 1 },
            { t: 'Finding the few fake reviews among thousands', b: 0 },
            { t: 'Sorting mail into 4 evenly sized piles', b: 1 },
          ],
          explain: 'The rarer the thing you\'re looking for, the less accuracy tells you.' },
        { type: 'mcq', q: 'A vendor says "our model is 92% accurate at spotting unhappy customers". 90% of your customers are happy. What\'s your reaction?',
          options: ['That\'s barely better than always guessing "happy"', 'Wow, 92% is outstanding', 'It must be wrong, as 92 is even'],
          answer: 0, explain: 'The lazy guess gets 90%. Ask how many **unhappy** customers it really finds.' },
      ],
      cheat: {
        text: '**Accuracy** misleads when one answer is rare. Compare with a **baseline**, such as always guessing the most common answer.',
        say: '"What would we score if we just guessed the most common answer?"',
        code: c`
          from sklearn.dummy import DummyClassifier

          y = ["fine"] * 8 + ["fault"] * 2
          lazy = DummyClassifier(strategy="most_frequent").fit([[0]] * 10, y)
          print(lazy.score([[0]] * 10, y))
        `,
      },
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'ml2l2', title: 'Two ways to be wrong', emoji: '⚖️',
      steps: [
        { type: 'learn', title: 'False alarms and misses',
          text: 'A smoke alarm can be wrong in two ways:\n\n**🔔 False alarm:** it goes off for toast.\n**😶 Miss:** there\'s a fire and it stays quiet.\n\nBoth are mistakes, but they\'re not equally bad. Every yes/no model makes this same trade.' },
        { type: 'bucket', q: 'Which mistake would usually be **worse**?',
          buckets: ['🔔 False alarm', '😶 Miss'],
          items: [
            { t: 'Checking for a gas leak', b: 1 },
            { t: 'Accusing a shopper of stealing', b: 0 },
            { t: 'Screening for a serious illness', b: 1 },
            { t: 'Automatically deleting "spam" email', b: 0 },
          ],
          explain: 'There\'s no maths for this. It depends on who gets hurt, so it\'s a decision for people, not the model.' },
        { type: 'slider', sim: 'threshold', q: 'The model scores each message for how scammy it looks (🚩 = really a scam). **Catch all 5 scams** with as few false alarms as you can.',
          data: { real: '🚩', fine: '✉️', items: [[95, true], [90, true], [75, false], [70, true], [60, true], [55, false], [45, true], [40, false], [30, false], [20, false], [15, false], [5, false]] },
          start: 95, target: [45, 45],
          explain: 'Catching every scam cost you 2 false alarms. That line is called the **threshold**, and moving it swaps one kind of mistake for the other.' },
        { type: 'match', q: 'Two measures tell the story. Match them up.',
          pairs: [['Precision', 'When it raises an alarm, how often is it right?'], ['Recall', 'Of all the real cases, how many did it find?'], ['Accuracy', 'Of all its answers, how many were right?']],
          explain: 'Low [[precision]] means lots of false alarms. Low [[recall]] means lots of misses.' },
        { type: 'code', q: 'How many real leaks did it find? Print the recall using `recall_score(actual, guess, pos_label="leak")`.',
          starter: c`
            from sklearn.metrics import recall_score

            actual = ["leak", "leak", "leak", "leak", "ok", "ok"]
            guess = ["leak", "leak", "leak", "ok", "ok", "ok"]
          ` + '\n',
          solution: c`
            from sklearn.metrics import recall_score

            actual = ["leak", "leak", "leak", "leak", "ok", "ok"]
            guess = ["leak", "leak", "leak", "ok", "ok", "ok"]
            print(recall_score(actual, guess, pos_label="leak"))
          `,
          check: { output: '0.75', contains: ['recall_score(actual'] },
          hints: ['`pos_label` says which answer we\'re hunting for.', '`print(recall_score(actual, guess, pos_label="leak"))`'],
          explain: 'It found 3 of the 4 leaks, so recall is 75%. That fourth one is still dripping.' },
        { type: 'mcq', q: 'A hospital screening tool has 99% recall but low precision. What does that mean for patients?',
          options: ['It rarely misses anyone, but many people get called back unnecessarily', 'It misses most cases', 'It\'s wrong 99% of the time'],
          answer: 0, explain: 'That can be a reasonable trade for a first check, as long as a follow-up test sorts out the false alarms, and people are told what to expect.' },
      ],
      cheat: {
        text: '**Precision:** when it says yes, is it right? **Recall:** of the real cases, how many did it find? Decide which mistake hurts more.',
        say: '"Which would be worse for us, a false alarm or a miss?"',
        code: c`
          from sklearn.metrics import precision_score, recall_score

          actual = ["leak", "leak", "ok", "ok"]
          guess = ["leak", "ok", "ok", "ok"]
          print(precision_score(actual, guess, pos_label="leak"))
          print(recall_score(actual, guess, pos_label="leak"))
        `,
      },
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'ml2l3', title: 'Muddy data', emoji: '🧽',
      steps: [
        { type: 'learn', title: 'The unglamorous part',
          text: 'Much of the work in machine learning is cleaning data: gaps, typos, duplicates, and three spellings of "Saturday".\n\nIt\'s worth it. A simple model on clean data often beats a fancy one on mud.' },
        { type: 'match', q: 'Match the mess to a sensible first move.',
          pairs: [['Age is 999', 'Check what it means, treat as missing'], ['Same order listed twice', 'Remove the copy'], ['"Sat", "SAT", "Saturday"', 'Pick one spelling'], ['Half the phone numbers are blank', 'Find out why before filling gaps']],
          explain: 'Always ask **why** first. A blank might mean "not asked", "refused" or "none", and those are different.' },
        { type: 'code', q: 'Clean these temperatures. Keep only values that aren\'t `None` **and** are under `60`.',
          starter: c`
            temps = [21, None, 19, 999, 24]
            clean = [t for t in temps]
            print(clean)
          `,
          solution: c`
            temps = [21, None, 19, 999, 24]
            clean = [t for t in temps if t is not None and t < 60]
            print(clean)
          `,
          check: { output: '[21, 19, 24]', contains: ['temps', ' if '] },
          hints: ['Add an `if` at the end of the list comprehension.', '`if t is not None and t < 60`', 'Check for `None` first, because `None < 60` is an error.'],
          explain: 'One forgotten 999 could have dragged the average up to a very hot day indeed.' },
        { type: 'learn', title: 'Who\'s missing?',
          text: 'The hardest problem to see is data that **isn\'t there**.\n\nA survey sent by email misses people without email. Complaint records miss the people who gave up. A model trained on them won\'t know those people exist.' },
        { type: 'bucket', q: 'You\'re predicting **delivery time when an order is placed**. Safe clue, or leakage?',
          buckets: ['✅ Safe', '🚱 Leakage'],
          items: [
            { t: 'Distance to the customer', b: 0 },
            { t: 'Time the customer signed for it', b: 1 },
            { t: 'Number of orders waiting', b: 0 },
            { t: '"Late delivery" refund given', b: 1 },
          ],
          explain: '[[leakage|Leakage]] is when a clue secretly contains the answer. Ask: "Would I know this **at that moment**?"' },
        { type: 'mcq', q: 'Your first model scores 100% on the hidden test data. What should you do?',
          options: ['Look for leakage or repeated rows', 'Celebrate and launch', 'Make it more complicated'],
          answer: 0, explain: 'Real life is messy, so perfection usually means the answer slipped in somewhere.' },
      ],
      cheat: {
        text: 'Fix gaps, copies and odd values, and ask **why** they\'re there. Watch for **leakage**, and for people missing from the data.',
        say: '"If it looks perfect, let\'s find out what it\'s peeking at."',
        code: c`
          temps = [21, None, 19, 999, 24]
          print([t for t in temps if t is not None and t < 60])
        `,
      },
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'ml2l4', title: 'Fair for everyone?', emoji: '🤝',
      steps: [
        { type: 'learn', title: 'A good average can hide a bad deal',
          text: 'A speech tool is right 90% of the time overall. But for people with strong accents, it\'s right 60% of the time.\n\nThe average sounds fine. The experience isn\'t.\n\nSo don\'t only ask "how good is it?" Ask "**good for whom?**"' },
        { type: 'code', q: 'Score each group separately. For each site, print its name and how many it got right out of how many.',
          starter: c`
            results = [("North", True), ("North", True), ("North", True), ("South", True), ("South", False), ("South", False)]
            for site in ["North", "South"]:
                marks = [ok for s, ok in results]
                print(site, sum(marks), "of", len(marks))
          `,
          solution: c`
            results = [("North", True), ("North", True), ("North", True), ("South", True), ("South", False), ("South", False)]
            for site in ["North", "South"]:
                marks = [ok for s, ok in results if s == site]
                print(site, sum(marks), "of", len(marks))
          `,
          check: { output: 'North 3 of 3\nSouth 1 of 3', contains: ['site'] },
          hints: ['`marks` should only include rows from this site.', 'Add `if s == site` to the end of the list comprehension.'],
          explain: 'Overall it\'s 4 out of 6, which hides the fact that South is getting a terrible service.' },
        { type: 'learn', title: 'Where does unfairness come from?',
          text: '**Too few examples** of some people.\n**Old decisions** baked into the labels: "who we hired before" isn\'t "who would be good".\n**Stand-ins:** you remove gender, but another clue still gives it away.\n\nSo deleting a column doesn\'t make a model fair. You have to **measure** it.' },
        { type: 'bucket', q: 'Could this clue act as a stand-in for something personal?',
          buckets: ['⚠️ Could be', '🙂 Unlikely'],
          items: [
            { t: 'Postcode', b: 0 },
            { t: 'First name', b: 0 },
            { t: 'Parcel weight', b: 1 },
            { t: 'School attended', b: 0 },
            { t: 'Outside temperature', b: 1 },
          ],
          explain: 'Postcodes, names and schools can hint at background, income, age or culture, even when nobody meant them to.' },
        { type: 'mcq', q: 'A model for choosing interview candidates copies ten years of past choices. What\'s the danger?',
          options: ['It repeats any unfairness in those choices, faster and at scale', 'It will be too creative', 'None, because computers are neutral'],
          answer: 0, explain: 'The model learned "what we used to do". That can also break the law, so get expert advice before using AI in hiring, lending, housing or health.' },
        { type: 'order', prose: true, runnable: false, q: 'You find the model works badly for one group. What\'s a sensible order?',
          lines: ['Stop using it for decisions about people', 'Find out why the group does worse', 'Get better data or change the approach', 'Measure every group again', 'Let affected people question results'],
          explain: 'Limit the harm first, then fix the cause, then prove it.' },
      ],
      cheat: {
        text: 'Check scores **for each group**, not just the average. Bias can come from missing people, old decisions and stand-in clues.',
        say: '"It works 90% of the time. For whom?"',
      },
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'ml2l5', title: 'Why did it say that?', emoji: '🔦',
      steps: [
        { type: 'learn', title: 'Look inside',
          text: 'Some models are easy to read. A small [[decision-tree]] is a list of questions you could print on a poster.\n\nOthers mix thousands of numbers, so nobody can point to the reason.\n\nIf people need to know **why**, a simpler model may be the better choice, even if it scores a little lower.' },
        { type: 'learn', title: 'Which clues mattered?',
          text: 'Trees can report how much they relied on each clue. The numbers add up to 1.\n\nHere the label depends only on rain. Run it and see if the model worked that out.',
          code: c`
            from sklearn.tree import DecisionTreeClassifier

            X = [[0, 3], [9, 1], [1, 2], [8, 3], [0, 1], [7, 2]]
            y = ["picnic", "museum", "picnic", "museum", "picnic", "museum"]
            model = DecisionTreeClassifier(random_state=0).fit(X, y)
            for name, weight in zip(["rain", "group size"], model.feature_importances_):
                print(name, round(float(weight), 2))
          `, run: true },
        { type: 'mcq', q: 'A model finds that people who buy hiking boots also buy sunscreen. Will giving away boots sell more sunscreen?',
          options: ['Not necessarily. Sunny weekends may cause both', 'Yes, the model proved it', 'Yes, if the boots are nice'],
          answer: 0, explain: 'Models find things that happen **together**. They don\'t show that one **causes** the other. To find that out, you\'d run a trial.' },
        { type: 'learn', title: 'The world moves on',
          text: 'A model learns from the past, and then things change: new prices, a new bus route, a rainy summer. Slowly its guesses get worse. That\'s [[drift]].\n\nKeep scoring it on fresh results, and plan to retrain it.' },
        { type: 'code', q: 'Watch for drift. For each month, print the month and `Check me!` if its score is below `0.8`.',
          starter: c`
            scores = {"Jan": 0.91, "Feb": 0.88, "Mar": 0.74}
            for month, score in scores.items():
                pass
          `,
          solution: c`
            scores = {"Jan": 0.91, "Feb": 0.88, "Mar": 0.74}
            for month, score in scores.items():
                if score < 0.8:
                    print(month, "Check me!")
          `,
          check: { output: 'Mar Check me!', contains: ['score <'] },
          hints: ['Swap `pass` for an `if`.', '`if score < 0.8:` then `print(month, "Check me!")`'],
          explain: 'A tiny alarm like this is worth more than a fancy model nobody\'s watching.' },
        { type: 'better', q: 'You\'re presenting a model\'s results. Which sentence is better?',
          options: ['Our algorithm achieves state-of-the-art recall with robust generalisation.', 'It finds about 8 in 10 late payers. About 1 in 4 of its warnings is wrong, so we call before we act.'],
          answer: 1, reasons: ['It says what it does, how it fails and what you\'ll do about it', 'It avoids all numbers', 'It sounds more technical'], reason: 0,
          explain: '"8 in 10" is easier to picture than "0.8 recall", and naming the weakness builds trust.' },
      ],
      cheat: {
        text: 'Ask which clues mattered, remember that **together doesn\'t mean caused by**, and watch for **drift** as the world changes.',
        say: '"It spotted a link, not a cause."',
        code: c`
          scores = {"Jan": 0.91, "Feb": 0.88, "Mar": 0.74}
          for month, score in scores.items():
              if score < 0.8:
                  print(month, "Check me!")
        `,
      },
    },
    // ------------------------------------------------------------------ 6
    {
      id: 'ml2l6', title: 'Boss: the final signal', emoji: '🏁',
      steps: [
        { type: 'learn', title: 'Go, slow or stop?',
          text: 'A housing charity has a model that predicts **which tenants may fall behind on rent**, so it can offer help early.\n\nIt could do real good, or real harm. The board wants your signal: green, amber or red.' },
        { type: 'match', q: 'Match each board member\'s question to what you\'d look at.',
          pairs: [['"Is it better than guessing?"', 'Baseline'], ['"Who does it overlook?"', 'Recall'], ['"Does it work for every estate?"', 'Scores for each group'], ['"Will it still work next year?"', 'Watching for drift']],
          explain: 'Each question from the board is one lesson from this world.' },
        { type: 'code', q: 'Check recall first. It\'s the share of real cases found. Print `Too many missed` if `found / real` is below `0.7`, otherwise print `OK`.',
          starter: c`
            real = 40
            found = 24
          ` + '\n',
          solution: c`
            real = 40
            found = 24
            if found / real < 0.7:
                print("Too many missed")
            else:
                print("OK")
          `,
          check: { output: 'Too many missed', contains: ['found', 'real'], py: c`
            import io, contextlib
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                exec(code.replace("found = 24", "found = 36"), {})
            assert buf.getvalue().strip() == "OK", "When it finds 36 of 40, print OK."
          ` },
          hints: ['`found / real` is the recall.', '`if found / real < 0.7:`'],
          explain: '24 of 40 is 60%. Sixteen families would get no early help.' },
        { type: 'bucket', q: 'Would you allow the charity to use the model this way?',
          buckets: ['🟢 Go', '🟠 With care', '🔴 Stop'],
          items: [
            { t: 'Send everyone the same money-advice leaflet', b: 0 },
            { t: 'A caseworker phones to offer help', b: 1 },
            { t: 'Automatically start evictions', b: 2 },
            { t: 'Share scores with other landlords', b: 2 },
          ],
          explain: 'It\'s the same model with the same score each time. The **use** decides if it helps or harms.' },
        { type: 'mcq', q: 'The fairness check shows it wrongly flags tenants on one estate twice as often. What now?',
          options: ['Pause it, find out why, and tell the board', 'Launch, since the average is good', 'Leave that estate out of the report'],
          answer: 0, explain: 'Raising the problem **is** doing your job well.' },
        { type: 'explain', q: 'The board asks: **"Green, amber or red? Tell us why."**',
          starters: ['My signal is', 'It does well at', 'Before we go further'],
          points: [
            { label: 'You give a clear signal', any: ['green', 'amber', 'red'] },
            { label: 'You name a weakness', any: ['miss', 'wrong', 'unfair', 'overlook', 'twice'] },
            { label: 'You say what happens next', any: ['before', 'next', 'fix', 'check', 'pause'] },
          ],
          model: 'My signal is amber. It does better than guessing, but it misses 16 of 40 families who need help, and it\'s wrong twice as often on one estate. Before we go further, we need to fix that and check every estate again. Even then, it should only prompt a friendly call from a person, never a decision by itself.' },
      ],
      cheat: {
        text: '**Before you say go:** beats the baseline, finds enough real cases, fair to each group, explainable, watched, and used kindly.',
        say: '"The score tells us what it can do. How we use it is up to us."',
      },
    },
  ],
};
