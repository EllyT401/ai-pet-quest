import { c } from './util.js';

export default {
  id: 'llm2', subject: 'llm', title: 'Reality Reef', emoji: '🪸', color: '#0e7490',
  blurb: 'Made-up answers, privacy, and checking what AI tells you.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'llm2l1', title: 'Confident fibs', emoji: '🐠',
      steps: [
        { type: 'learn', title: 'When AI makes things up',
          text: 'Sometimes an [[llm|LLM]] states something false as if it were fact. People call this a [[hallucination]].\n\nIt isn\'t lying, because it has no plan to fool you. It\'s producing **likely-sounding text**, and this time the likely-sounding text is wrong.' },
        { type: 'bucket', q: 'Which requests are more likely to get a made-up detail?',
          buckets: ['🎣 Riskier', '🏖️ Safer'],
          items: [
            { t: 'List five studies on shift work, with authors', b: 0 },
            { t: 'Make this paragraph shorter', b: 1 },
            { t: 'What did our local council decide last week?', b: 0 },
            { t: 'Turn these notes into bullet points', b: 1 },
            { t: 'Give me an exact quote from the founder', b: 0 },
            { t: 'Suggest a friendlier opening line', b: 1 },
          ],
          explain: 'Risk goes up when you ask for **specific facts it wasn\'t given**: sources, quotes, names, numbers and recent news. It goes down when the facts are already in your prompt.' },
        { type: 'learn', title: 'Why it doesn\'t just say "I don\'t know"',
          text: 'Remember our toy model? It said `None` when it had never seen a word. A real LLM can almost always find **something** that sounds plausible.\n\nModels can be trained to admit doubt, and many do it better than they used to. But you can\'t rely on it, so a confident tone tells you very little.' },
        { type: 'mcq', q: 'An AI gives you a report title, author and web address. The address leads nowhere. What\'s the best conclusion?',
          options: ['The source may be invented, so don\'t use it until you find it yourself', 'The report is real but the website is down', 'The author must have deleted it'],
          answer: 0, explain: 'Invented references are a classic. They follow the **pattern** of real ones perfectly.' },
        { type: 'match', q: 'Match each warning sign to what you\'d do.',
          pairs: [['A very exact number', 'Find where it came from'], ['A direct quote', 'Look up the original'], ['"Recent" news', 'Check the date and a live source'], ['A legal or health claim', 'Ask a qualified person']],
          explain: 'Different claims need different checks.' },
        { type: 'better', q: 'You need facts about your gym\'s holiday hours. Which prompt is less likely to get a made-up answer?',
          options: ['What are the holiday hours at Riverside Gym?', 'Using only the notice below, what are the holiday hours? If a day isn\'t listed, say "not listed".\n\nNotice: Closed 25 and 26 December. Open 9 am to 3 pm on 1 January.'],
          answer: 1, reasons: ['It supplies the facts and allows "not listed" as an answer', 'It mentions the gym by name', 'It asks politely'], reason: 0,
          explain: 'You\'ve turned a memory test into a reading task, and given it a safe way to say "I can\'t tell".' },
      ],
      cheat: {
        text: 'A **hallucination** is a false statement that sounds right. Risk is highest for sources, quotes, numbers and recent or local facts.',
        say: '"It isn\'t lying, it\'s guessing smoothly. The more specific the fact, the more we should check it."',
      },
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'llm2l2', title: 'Trust, but check', emoji: '🔍',
      steps: [
        { type: 'learn', title: 'Match the check to the stakes',
          text: 'You don\'t need to check everything equally. Ask one question: **what happens if this is wrong?**\n\nA so-so party theme costs nothing. A wrong allergy note could hurt someone.' },
        { type: 'diagram', title: 'A quick checking routine', text: 'It takes a couple of minutes and catches a lot.',
          nodes: [
            { emoji: '🖍️', label: 'Mark the facts', text: 'Pick out names, dates, numbers, quotes and "always" or "never" claims.' },
            { emoji: '📄', label: 'Trace each one', text: 'Find it in a source you trust. Asking the same AI "are you sure?" isn\'t a source.' },
            { emoji: '✂️', label: 'Fix or cut', text: 'If you can\'t find support for it, correct it or take it out.' },
            { emoji: '✍️', label: 'Own it', text: 'Once you send it, it\'s your work, whoever drafted it.' },
          ] },
        { type: 'mcq', q: 'You ask "Are you sure?" and the AI changes its answer. What have you learned?',
          options: ['Not much. It may be going along with your doubt', 'The second answer must be right', 'The first answer must be right'],
          answer: 0, explain: 'Models often lean towards agreeing with you, called [[sycophancy]]. A change of mind isn\'t evidence either way.' },
        { type: 'code', q: 'Let Python find a mismatch. Print every number in `summary` that **isn\'t** in `source`.',
          starter: c`
            source = ["120", "45", "9"]
            summary = ["120", "54", "9"]
            for number in summary:
          ` + '\n    ',
          solution: c`
            source = ["120", "45", "9"]
            summary = ["120", "54", "9"]
            for number in summary:
                if number not in source:
                    print(number)
          `,
          check: { output: '54', contains: ['not in'] },
          hints: ['Inside the loop, use `if number not in source:`', 'Then `print(number)` on the next line, indented again.'],
          explain: 'The AI swapped 45 for 54. Swapped digits are easy for tired eyes to miss and easy for code to catch.' },
        { type: 'bucket', q: 'How much checking does each one deserve?',
          buckets: ['👀 Quick read', '🔬 Careful check'],
          items: [
            { t: 'Ideas for a team quiz', b: 0 },
            { t: 'Dosage information for a clinic leaflet', b: 1 },
            { t: 'A thank-you note to a volunteer', b: 0 },
            { t: 'Figures going to the board', b: 1 },
            { t: 'A clause in a supplier contract', b: 1 },
          ],
          explain: 'High stakes or hard to undo means a careful check, often by someone with the right expertise.' },
        { type: 'order', prose: true, runnable: false, q: 'Put the checking routine in order.',
          lines: ['Mark the facts', 'Trace each one to a source', 'Fix or cut what you can\'t support', 'Take ownership and send'],
          explain: 'Mark, trace, fix, own.' },
      ],
      cheat: {
        text: '**Mark, trace, fix, own.** Check harder when the cost of being wrong is higher. "Are you sure?" isn\'t a fact-check.',
        say: '"Before this goes out, where did each number come from?"',
        code: c`
          source = ["120", "45", "9"]
          summary = ["120", "54", "9"]
          for number in summary:
              if number not in source:
                  print("Check this:", number)
        `,
      },
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'llm2l3', title: 'What not to paste', emoji: '🔐',
      steps: [
        { type: 'learn', title: 'Where does your text go?',
          text: 'Most AI tools run on someone else\'s computers, so what you type usually **leaves your device**.\n\nDepending on the tool and your settings, it might be stored, reviewed, or used to improve future models. Work accounts often have stronger promises than free personal ones.\n\nSo the first question is: **which tools has your workplace approved, and for what?**',
          simplified: 'rules depend on your country, contract and tool. This lesson gives good habits, not legal advice.' },
        { type: 'bucket', q: 'You\'re using a public AI tool with no work agreement. What\'s OK to paste?',
          buckets: ['✅ Probably fine', '🚫 Keep out'],
          items: [
            { t: 'Your published opening hours', b: 0 },
            { t: 'A patient\'s name and symptoms', b: 1 },
            { t: 'A job ad that\'s already online', b: 0 },
            { t: 'A password or access key', b: 1 },
            { t: 'Next month\'s unannounced sponsor deal', b: 1 },
            { t: 'A made-up example customer', b: 0 },
          ],
          explain: 'A handy test: would you be comfortable seeing this on a noticeboard? If not, keep it out.' },
        { type: 'learn', title: 'Swap it, don\'t send it',
          text: 'Often the AI doesn\'t need the private part. You can [[redact]] it: replace real details with labels, get your draft, then put the details back yourself.\n\n"Mrs Lee of 4 Hill St" becomes "[CUSTOMER] of [ADDRESS]".',
          simplified: 'removing names doesn\'t always hide who someone is. A rare job title or an unusual event can still give it away.' },
        { type: 'code', q: 'Use `.replace()` twice so the name becomes `[NAME]` and the phone number becomes `[PHONE]`, then print the note.',
          starter: c`
            note = "Ana Cruz called from 555-0142 about her booking."
          ` + '\n',
          solution: c`
            note = "Ana Cruz called from 555-0142 about her booking."
            note = note.replace("Ana Cruz", "[NAME]")
            note = note.replace("555-0142", "[PHONE]")
            print(note)
          `,
          check: { output: '[NAME] called from [PHONE] about her booking.', contains: ['.replace('] },
          hints: ['`note = note.replace("Ana Cruz", "[NAME]")`', 'Do the same for the phone number, then print.'],
          explain: 'This works when you know what to look for. For real records, use your workplace\'s approved process, because simple replacing misses things.' },
        { type: 'better', q: 'You want help replying to a complaint. Which is the safer prompt?',
          options: ['Help me reply to Joanna Pike, member 88213, who was charged twice after her knee operation.', 'Help me reply to a club member who was charged twice. Apologise, say a refund is on its way, and keep it under 80 words.'],
          answer: 1, why: 'Yes! What makes it safer?',
          reasons: ['It leaves out details the AI doesn\'t need', 'It\'s shorter to type', 'It says "help me"'], reason: 0,
          explain: 'The name, member number and operation add risk and don\'t improve the reply.' },
        { type: 'mcq', q: 'You\'ve already pasted something private by mistake. What\'s the best move?',
          options: ['Tell the right person at work quickly, and follow your process', 'Delete the chat and say nothing', 'Ask the AI to forget it'],
          answer: 0, explain: 'Deleting the chat may help, but it might not remove every copy. Early reporting gives your team the best chance to deal with it.' },
      ],
      cheat: {
        text: 'What you type usually leaves your device. Use **approved tools**, leave out what isn\'t needed, and **redact** private details.',
        say: '"Would we be happy to see it on a noticeboard? If not, it doesn\'t go in the prompt."',
        code: c`
          note = "Ana Cruz called about her booking."
          safe = note.replace("Ana Cruz", "[NAME]")
          print(safe)
        `,
      },
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'llm2l4', title: 'Right tool, right job', emoji: '🛠️',
      steps: [
        { type: 'learn', title: 'An LLM isn\'t always the answer',
          text: 'LLMs are great with **messy language**: drafting, rewording, summarising, sorting text.\n\nOrdinary software is better when there\'s **one exact answer**: sums, stock counts, bookings, rules. It gives the same result every time, and you can see why.' },
        { type: 'learn', title: 'Same job, two ways',
          text: 'An LLM asked to add up a long list **predicts** what the total might look like. It may be right, or slightly off.\n\nPython actually **adds**. Run it.',
          simplified: 'many AI tools can now hand sums to a calculator or run code. That works because the exact part is done by ordinary software.',
          code: c`
            takings = [418, 367, 502, 291, 688]
            print(sum(takings))
          `, run: true },
        { type: 'bucket', q: 'What would you reach for first?',
          buckets: ['💬 LLM', '🧮 Ordinary software'],
          items: [
            { t: 'Reword a grumpy email', b: 0 },
            { t: 'Add up last month\'s takings', b: 1 },
            { t: 'Check if a room is double-booked', b: 1 },
            { t: 'Group 200 survey comments by theme', b: 0 },
            { t: 'Work out leave owed under fixed rules', b: 1 },
            { t: 'Draft a first agenda', b: 0 },
          ],
          explain: 'Language and fuzziness suit an LLM. Exactness and rules suit ordinary software.' },
        { type: 'predict', q: 'A fixed rule, written in Python.',
          code: c`
            hours = 41
            if hours > 38:
                print("Overtime:", hours - 38)
            else:
                print("No overtime")
          `, options: ['Overtime: 3', 'No overtime', 'Overtime: 41'], answer: 0,
          explain: 'You get the same answer every time, and anyone can read the rule.' },
        { type: 'learn', title: 'Better together',
          text: 'Many good systems use both. For example:\n\n1. An LLM reads a messy email and pulls out the hours worked.\n2. Ordinary code applies the pay rules.\n3. A person approves anything unusual.\n\nEach part does what it\'s good at.' },
        { type: 'mcq', q: 'A café wants to know which table has been waiting longest. What fits best?',
          options: ['A simple list sorted by time', 'An LLM reading the orders and guessing', 'An LLM with a higher temperature'],
          answer: 0, explain: 'It\'s exact, cheap to run and easy to trust. "Do we need AI for this?" is a great question to ask in meetings.' },
      ],
      cheat: {
        text: 'Use an LLM for **messy language**. Use ordinary software for **exact answers and fixed rules**. Combine them when a job needs both.',
        say: '"Is there one right answer? Then let\'s use a formula, not a language model."',
        code: c`
          takings = [418, 367, 502, 291, 688]
          print(sum(takings))
        `,
      },
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'llm2l5', title: 'Fair and in charge', emoji: '⚖️',
      steps: [
        { type: 'learn', title: 'Learned from people, flaws included',
          text: 'Models learn from text written by people, so they can pick up unfair patterns. This is called [[bias]].\n\nIt can be quiet: which jobs it pairs with which names, whose English it calls "professional", or what it assumes is normal.' },
        { type: 'mcq', q: 'You ask for a story about "a nurse and a surgeon". The nurse is always a woman and the surgeon always a man. What\'s going on?',
          options: ['It\'s repeating a common pattern from its training data', 'It has checked the staff list', 'Its temperature is too low'],
          answer: 0, explain: 'One story is harmless. The same tilt in job ads or shortlists isn\'t.' },
        { type: 'bucket', q: 'Where should a person make the decision, not just the AI?',
          buckets: ['🙋 Person decides', '🤖 AI can handle it'],
          items: [
            { t: 'Who gets an interview', b: 0 },
            { t: 'Fixing typos in a newsletter', b: 1 },
            { t: 'Whether a claim is refused', b: 0 },
            { t: 'Suggesting three subject lines', b: 1 },
            { t: 'Disciplining a staff member', b: 0 },
          ],
          explain: 'When a decision really affects someone, keep a [[human-review|human in the loop]] who can explain it. In some places the law requires that too.' },
        { type: 'learn', title: 'Watch out for the yes-machine',
          text: 'Ask "Isn\'t my plan great?" and you\'ll probably hear that it is. That\'s [[sycophancy]].\n\nAsk neutral questions instead:\n\n"What are the three biggest risks in this plan?"\n\n"Argue the other side."' },
        { type: 'better', q: 'You want honest feedback on moving a festival indoors. Which prompt will help more?',
          options: ['I think we should move the festival indoors. That\'s the best idea, right?', 'We might move our festival indoors. Give the strongest case for and against, then list what we\'d need to find out.'],
          answer: 1, reasons: ['It asks for both sides without hinting at the answer', 'It uses the word "festival" once', 'It will get a shorter reply'], reason: 0,
          explain: 'Leading questions get agreeable answers. Neutral ones get useful answers.' },
        { type: 'fix', q: 'This check should flag a group for review when it\'s picked **less than half** as often as the top group. It flags the wrong one. Fix it.',
          starter: c`
            picked = {"Group A": 40, "Group B": 15}
            top = max(picked.values())
            for name, rate in picked.items():
                if rate > top / 2:
                    print("Review:", name)
          `,
          solution: c`
            picked = {"Group A": 40, "Group B": 15}
            top = max(picked.values())
            for name, rate in picked.items():
                if rate < top / 2:
                    print("Review:", name)
          `,
          check: { output: 'Review: Group B' },
          hints: ['"Less than half" uses which symbol?', 'Change `>` to `<`.'],
          explain: 'A gap like this doesn\'t prove unfairness, but it tells you where to look.' },
      ],
      cheat: {
        text: 'Models can repeat **bias** from their training data and tend to **agree with you**. Ask neutral questions, and keep a person in charge of decisions about people.',
        say: '"AI can help prepare the decision. A person makes it, and can explain it."',
      },
    },
    // ------------------------------------------------------------------ 6
    {
      id: 'llm2l6', title: 'Boss: the reef patrol', emoji: '🦈',
      steps: [
        { type: 'learn', title: 'Patrol the reef',
          text: 'Your workplace is writing its first "how we use AI" guide, and they want you on the team.\n\nSpot the sharks before they bite.' },
        { type: 'match', q: 'Match the problem to the habit that helps.',
          pairs: [['Made-up facts', 'Trace claims to a source'], ['Private data', 'Redact, or use an approved tool'], ['Yes-machine answers', 'Ask neutral questions'], ['Exact sums', 'Use ordinary software'], ['Decisions about people', 'Keep a human in charge']],
          explain: 'That\'s a decent one-page AI guide already.' },
        { type: 'mcq', q: 'A teammate says: *"I checked it. I asked the AI if it was right and it said yes."* What do you say?',
          options: ['"Let\'s check it against the original document"', '"Great, send it"', '"Ask it three times to be safe"'],
          answer: 0, explain: 'The check has to come from outside the model.' },
        { type: 'bucket', q: 'Sort these ideas for the staff guide.',
          buckets: ['📗 Do', '📕 Don\'t'],
          items: [
            { t: 'Say when AI helped with a report, if your team expects it', b: 0 },
            { t: 'Paste staff medical notes into a free tool', b: 1 },
            { t: 'Check quotes before publishing', b: 0 },
            { t: 'Let AI choose who to hire', b: 1 },
            { t: 'Use AI for first drafts', b: 0 },
          ],
          explain: 'Good guides say yes to plenty, and are very clear about the few hard noes.' },
        { type: 'fixprompt', q: 'This prompt invites made-up facts. Make it **stick to a source** and say **what to do if it\'s unsure**.',
          starter: 'Write a history of our museum with dates.', needs: ['task', 'source', 'unsure'],
          hints: ['Point it at a source: "Use only the notes below."', 'Add a way out: "If a date isn\'t in the notes, say so."'],
          solution: 'Write a short history of our museum. Use only the notes below. If a date isn\'t in the notes, say so. Don\'t guess.\n\nNotes: [paste notes]',
          explain: 'A source plus permission to say "I don\'t know" is one of the most useful pairs in prompting.' },
        { type: 'explain', q: 'Your manager asks: **"Can we just trust it now? It\'s so good."** What do you tell them?',
          starters: ['It\'s really useful for', 'But it can still', 'So we should'],
          points: [
            { label: 'It\'s useful for some things', any: ['useful', 'great', 'good', 'help', 'draft'] },
            { label: 'It can still be wrong and sound right', any: ['wrong', 'mistake', 'made-up', 'made up', 'make things up', 'false', 'error'] },
            { label: 'How much we check depends on the stakes', any: ['check', 'stakes', 'matter', 'important', 'risk'] },
          ],
          model: 'It\'s great for drafts, summaries and ideas, and we should use it for those. But it can still be wrong while sounding completely sure. So let\'s match the checking to the stakes: a quick read for low-risk things, and a proper check against the source for anything important.' },
      ],
      cheat: {
        text: '**Reef rules:** check facts against a source, keep private data out, ask neutral questions, use exact tools for exact jobs, and keep people in charge.',
        say: '"Use it a lot, trust it a little, and check what matters."',
      },
    },
  ],
};
