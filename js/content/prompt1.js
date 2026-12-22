import { c } from './util.js';

export default {
  id: 'prompt1', subject: 'prompt', title: 'Prompt Plaza', emoji: '🎪', color: '#be185d',
  blurb: 'Role, context, format, examples and limits.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'prompt1l1', title: 'Say what you mean', emoji: '🎯',
      steps: [
        { type: 'learn', title: 'Brief it like a new helper',
          text: 'A [[prompt]] is what you send to the AI. The best mental picture is a **brief for a capable helper on their first day**.\n\nThey\'re quick and well read, but they don\'t know your workplace, your customer or what you had in mind. Anything you leave out, they\'ll guess.' },
        { type: 'diagram', title: 'The parts of a good prompt', text: 'You won\'t need them all every time. The first two do most of the work.',
          nodes: [
            { emoji: '🎯', label: 'Task', text: 'What do you want done? Start with a clear verb: write, list, compare, shorten.' },
            { emoji: '🧭', label: 'Context', text: 'What\'s going on, who\'s it for, and why?' },
            { emoji: '📐', label: 'Format', text: 'What shape should the answer be?' },
            { emoji: '🖼️', label: 'Examples', text: 'What does good look like?' },
            { emoji: '🚧', label: 'Limits', text: 'What should it avoid, and when should it stop?' },
          ] },
        { type: 'bucket', q: 'Which part of the prompt is each line?',
          buckets: ['🎯 Task', '🧭 Context'],
          items: [
            { t: 'Write a reminder message', b: 0 },
            { t: 'Our pool closes on Monday for repairs', b: 1 },
            { t: 'List five questions to ask', b: 0 },
            { t: 'Most of our members are over 60', b: 1 },
            { t: 'Compare these two quotes', b: 0 },
            { t: 'Last year\'s event ran an hour late', b: 1 },
          ],
          explain: 'The task says what to do. The context helps it do the right version of that.' },
        { type: 'better', q: 'You need a message to tell members the pool is closing. Which prompt is better?',
          options: ['Write something about the pool.', 'Write a short message telling swim club members that the pool closes on Monday for two weeks of repairs. Point them to our sister pool on Park Road.'],
          answer: 1, reasons: ['It gives a clear task and the facts to work with', 'It sounds more formal', 'AI prefers messages about swimming'], reason: 0,
          explain: 'With the first one, the AI has to invent the reason, the dates and what members should do.' },
        { type: 'mcq', q: 'The AI\'s answer is fine but far too general. What\'s the most likely fix?',
          options: ['Add details about your situation', 'Add "please" to the prompt', 'Ask exactly the same thing again'],
          answer: 0, explain: 'General prompt, general answer. Politeness is lovely, but it doesn\'t supply facts.' },
        { type: 'fixprompt', q: 'Give this prompt a clear **task** and some **background**.', starter: 'Bake sale stuff', needs: ['task', 'context'],
          hints: ['Start with a verb: "Write", "List" or "Plan".', 'Add what\'s happening and why: "We\'re raising money for…"'],
          solution: 'Write a short notice about our bake sale. We are raising money for new library books, and we need volunteers to bring cakes on Friday morning.',
          explain: 'Now there\'s a job to do and a reason for it.' },
      ],
      cheat: {
        text: 'Brief the AI like a capable helper on day one. Start with a clear **task**, then the **context** it can\'t know.',
        say: '"If a new starter would need to ask, put it in the prompt."',
      },
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'prompt1l2', title: 'Who\'s talking to whom?', emoji: '🎭',
      steps: [
        { type: 'learn', title: 'Name the reader',
          text: 'The same facts need different words for different people. Compare:\n\n"Explain our booking system **to a new volunteer**."\n\n"Explain our booking system **to the IT team**."\n\nNaming the [[prompt|prompt\'s]] audience sets the detail, the vocabulary and the length in one go.' },
        { type: 'learn', title: 'Give it a role',
          text: 'A [[role]] tells the AI whose shoes to stand in: "You are a patient first-aid trainer."\n\nIt changes the **voice and focus**. It doesn\'t add knowledge or qualifications, so "You are a lawyer" won\'t make legal advice safe to rely on.',
          simplified: 'how much a role helps varies by model and task. Clear context usually matters more.' },
        { type: 'match', q: 'Match the role to the job it suits.',
          pairs: [['Patient trainer', 'Explain a process to beginners'], ['Strict editor', 'Cut a report in half'], ['Sceptical customer', 'Find holes in a sales pitch'], ['Friendly host', 'Write a welcome message']],
          explain: 'The sceptical customer is a favourite: it\'s a quick way to stress-test your own work.' },
        { type: 'mcq', q: 'You write "You are a world-class doctor" and ask about chest pain. What have you got?',
          options: ['An answer that sounds more like a doctor, but isn\'t medical care', 'Advice as reliable as a doctor\'s', 'Access to medical records'],
          answer: 0, explain: 'A role is a costume. For real symptoms, contact a health professional or emergency services.' },
        { type: 'bucket', q: 'Which tone would you ask for?',
          buckets: ['🌞 Warm and casual', '👔 Calm and formal'],
          items: [
            { t: 'Invite to a staff picnic', b: 0 },
            { t: 'Letter about a safety incident', b: 1 },
            { t: 'Welcome note for a kids\' club', b: 0 },
            { t: 'Reply to a formal complaint', b: 1 },
          ],
          explain: 'Two or three tone words, such as "calm, clear, kind", are usually enough.' },
        { type: 'fixprompt', q: 'Add a **role**, an **audience** and a **tone** to this prompt.', starter: 'Explain how to use the coffee machine.', needs: ['role', 'audience', 'tone'],
          hints: ['Begin with "You are a…"', 'Say who it\'s for: "for new staff".', 'Add a tone, such as "friendly" or "plain English".'],
          solution: 'You are a cheerful café trainer. Explain how to use the coffee machine to new staff who have never made coffee before. Use a friendly tone.',
          explain: 'Same topic, but now it knows who\'s speaking, who\'s listening and how it should feel.' },
      ],
      cheat: {
        text: 'Name the **audience** and the **tone**. A **role** sets voice and focus, not expertise.',
        say: '"Telling it who the reader is does more than telling it to write well."',
      },
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'prompt1l3', title: 'Ask for a shape', emoji: '📐',
      steps: [
        { type: 'learn', title: 'Shape saves time',
          text: 'If you\'ll paste the answer into something, ask for the shape that fits: a table, a checklist, three bullet points, an email with a subject line.\n\nOtherwise you may get an essay you have to pull apart yourself.' },
        { type: 'match', q: 'Match the job to a good shape.',
          pairs: [['Compare three venues', 'Table'], ['Closing-up routine', 'Checklist'], ['How to reset the till', 'Numbered steps'], ['Update for a busy boss', 'Three bullet points']],
          explain: 'Think about how the reader will **use** it, then ask for that.' },
        { type: 'better', q: 'You\'re choosing between three caterers. Which prompt gets something you can use in the meeting?',
          options: ['Compare these three caterers in detail and tell me everything about them.', 'Compare these three caterers in a table. Columns: menu fit, set-up time, dietary options. Add one line under it with the main trade-off.'],
          answer: 1, reasons: ['It names the shape and what to compare', 'Tables make the facts more accurate', 'It asks for more detail'], reason: 0,
          explain: 'You chose the columns, so the answer covers what **you** care about. The facts still need checking.' },
        { type: 'mcq', q: 'What\'s the clearest way to ask for a short answer?',
          options: ['"Keep it under 80 words"', '"Be brief-ish"', '"Not too long, thanks"'],
          answer: 0, explain: 'Numbers beat vague words. Models don\'t count perfectly, so treat it as a target and check if the limit really matters.' },
        { type: 'learn', title: 'Give it a skeleton',
          text: 'For a precise layout, show it:\n\n**Subject:** …\n**What happened:** one sentence\n**What we need:** one sentence\n**By when:** date\n\nThe AI fills in the blanks, and every update comes out looking the same. A reusable skeleton is called a [[template|prompt template]].' },
        { type: 'code', q: 'Python can fill in a template for you. Finish the f-string so it ends with the word limit, like `under 60 words.`',
          starter: c`
            topic = "the car park closure"
            limit = 60
            prompt = f"Write a notice about {topic} in under"
            print(prompt)
          `,
          solution: c`
            topic = "the car park closure"
            limit = 60
            prompt = f"Write a notice about {topic} in under {limit} words."
            print(prompt)
          `,
          check: { output: 'Write a notice about the car park closure in under 60 words.', contains: ['{limit}'] },
          hints: ['Put the variable in curly brackets: `{limit}`', 'The end should read `in under {limit} words."`'],
          explain: 'Change `topic` and you\'ve got a new prompt with the same quality. That\'s how many AI features are built.' },
      ],
      cheat: {
        text: 'Ask for the **shape** you need: table, checklist, steps, bullets. Name the columns and give a number for length.',
        say: '"Tell it what you\'ll do with the answer, and ask for that shape."',
        code: c`
          topic = "the car park closure"
          limit = 60
          prompt = f"Write a notice about {topic} in under {limit} words."
          print(prompt)
        `,
      },
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'prompt1l4', title: 'Show, don\'t tell', emoji: '🖼️',
      steps: [
        { type: 'learn', title: 'Examples are powerful',
          text: 'Some things are hard to describe but easy to show, like your team\'s writing style.\n\nPutting a few examples in the prompt is called [[few-shot]] prompting. The model picks up the pattern and carries it on.\n\nIt isn\'t being retrained. The examples just sit in its [[context]] for this chat.' },
        { type: 'learn', title: 'What it looks like',
          text: 'Turn product notes into shelf labels. Examples:\n\nNotes: blue mug, big, dishwasher ok\nLabel: **The Big Blue. Happy in the dishwasher.**\n\nNotes: wool scarf, green, handmade\nLabel: **The Forest Wrap. Made by hand.**\n\nNotes: steel bottle, keeps drinks cold\nLabel: …\n\nYou never had to explain "short name, full stop, one cheerful fact".' },
        { type: 'mcq', q: 'In that prompt, what would you expect the next label to look like?',
          options: ['A short name, then one cheerful fact', 'A long paragraph about steel', 'A copy of the scarf label'],
          answer: 0, explain: 'The pattern does the explaining.' },
        { type: 'bucket', q: 'What makes a good set of examples?',
          buckets: ['👍 Helps', '👎 Hurts'],
          items: [
            { t: 'They all follow the same layout', b: 0 },
            { t: 'They include one tricky case', b: 0 },
            { t: 'One has a mistake in it', b: 1 },
            { t: 'They\'re all almost identical', b: 1 },
            { t: 'They use real customers\' details', b: 1 },
          ],
          explain: 'Models copy what they see, mistakes included. Use a few varied, clean, made-up examples.' },
        { type: 'mcq', q: 'All three of your examples are happy reviews labelled "positive". What might go wrong?',
          options: ['It may lean towards "positive" for everything', 'It will refuse to answer', 'Nothing, because more of the same is always better'],
          answer: 0, explain: 'Show each kind of answer you want, including "unclear".' },
        { type: 'fixprompt', q: 'Your team keeps saying the subject lines are "not our style". Add an **example** and say what **format** you want.',
          starter: 'Write subject lines for our gardening newsletter.', needs: ['task', 'examples', 'format'],
          hints: ['Add "For example:" followed by one you like.', 'Say how many and what shape: "a numbered list of 5".'],
          solution: 'Write 5 subject lines for our gardening newsletter as a numbered list. For example: "Your tomatoes called. They\'re thirsty."',
          explain: 'One good example can replace a paragraph about style.' },
      ],
      cheat: {
        text: '**Few-shot** = put a few examples in the prompt. Keep them clean, varied and in the same layout.',
        say: '"Don\'t describe our style, paste in two bits of writing we love."',
      },
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'prompt1l5', title: 'Fences and exits', emoji: '🚧',
      steps: [
        { type: 'learn', title: 'Limits that help',
          text: 'Limits stop the AI wandering off. Useful ones cover:\n\n**Length:** "under 100 words"\n**Scope:** "only the Saturday events"\n**Words:** "no jargon"\n**Boundaries:** "don\'t promise a refund"' },
        { type: 'learn', title: 'Say what to do, not just what not to do',
          text: '"Don\'t be boring" leaves it guessing. "Open with a surprising fact" gives it something to aim for.\n\nWhere you can, pair a "don\'t" with a "do": "**Don\'t use jargon. Use words a 12-year-old would know.**"' },
        { type: 'match', q: 'Match each vague limit to a clearer one.',
          pairs: [['Don\'t be too long', 'Use 3 bullets at most'], ['Don\'t be stuffy', 'Write like a friendly neighbour'], ['Don\'t go off topic', 'Only cover the parking changes'], ['Don\'t confuse people', 'Use one idea per sentence']],
          explain: 'Each one on the right is something you could actually check.' },
        { type: 'learn', title: 'Give it an exit',
          text: 'If you demand an answer, you\'ll usually get one, right or wrong. So leave the door open:\n\n"If the notes don\'t say, write **not stated**."\n"If you need more information, **ask me first**."\n\nThis cuts down on made-up details, though it won\'t remove them completely.' },
        { type: 'better', q: 'You\'re pulling dates out of meeting notes. Which prompt is safer?',
          options: ['Find the deadline for every task. Make sure every task has one.', 'Find the deadline for each task. If a task has no deadline in the notes, write "not stated".'],
          answer: 1, reasons: ['It gives an honest option when the date is missing', 'It uses the word "each"', 'It will find more deadlines'], reason: 0,
          explain: 'The first prompt practically orders it to make dates up.' },
        { type: 'fixprompt', q: 'Add at least one **limit**, and say what to do **if it\'s unsure**.', starter: 'List the allergens in each dish on this menu.', needs: ['task', 'constraints', 'unsure'],
          hints: ['A limit: "Only use the ingredients listed."', 'An exit: "If you\'re not sure, say so."'],
          solution: 'List the allergens in each dish on this menu. Only use the ingredients listed. If you\'re not sure about a dish, say so and don\'t guess.',
          explain: 'Much better. And because this is about safety, someone still checks it against the real ingredients.' },
      ],
      cheat: {
        text: 'Set **limits** you could check, pair each "don\'t" with a "do", and give an **exit**: "If it isn\'t there, say so."',
        say: '"Always give it permission to say it doesn\'t know."',
      },
    },
    // ------------------------------------------------------------------ 6
    {
      id: 'prompt1l6', title: 'Boss: the grand prompt show', emoji: '🎪',
      steps: [
        { type: 'learn', title: 'It\'s showtime!',
          text: 'The plaza is full, and everyone\'s brought a prompt that isn\'t working.\n\nTask, context, audience, format, examples, limits. You\'ve got the whole toolkit.' },
        { type: 'match', q: 'What\'s missing? Match the complaint to the fix.',
          pairs: [['"It\'s way too long"', 'Give a number for length'], ['"It\'s so generic"', 'Add context'], ['"It doesn\'t sound like us"', 'Show an example'], ['"It made up a date"', 'Give it an exit'], ['"I had to turn it into a table"', 'Ask for a format']],
          explain: 'Diagnose first, then fix one thing. That\'s faster than rewriting everything.' },
        { type: 'mcq', q: 'Someone says: *"I found a magic phrase online that makes any prompt perfect."* What\'s your take?',
          options: ['Clear context usually beats magic words', 'Use it on everything', 'Magic phrases only work in the morning'],
          answer: 0, explain: 'Tricks come and go as models change. Being clear about what you want keeps working.' },
        { type: 'better', q: 'A clinic wants a no-show reminder. Which prompt would you put on stage?',
          options: ['You are the greatest writer ever. Write the best, most amazing, most perfect reminder message in the world for our clinic.', 'Write a text message for patients who missed an appointment. Kind, not blaming. Under 40 words. Include how to rebook: reply YES or call reception.'],
          answer: 1, reasons: ['It gives an audience, tone, limit and the key facts', 'It has more adjectives', 'It flatters the AI'], reason: 0,
          explain: 'Praise isn\'t information. Every phrase in the second prompt changes the result.' },
        { type: 'order', prose: true, runnable: false, q: 'Build a prompt in a sensible order.',
          lines: ['Say the task', 'Add the background', 'Name the reader and tone', 'Ask for a shape and a limit', 'Say what to do if unsure'],
          explain: 'Models don\'t demand this exact order, but it\'s an easy one to remember and hard to leave gaps in.' },
        { type: 'fixprompt', q: 'The big finish! Turn this into a full prompt with a **task**, **context**, **audience**, **format** and **limit**.', starter: 'volunteer day email', needs: ['task', 'context', 'audience', 'format', 'constraints'],
          hints: ['Task and format together: "Write an email…"', 'Who and why: "to our volunteers, because…"', 'Finish with a limit: "under 100 words".'],
          solution: 'Write an email to our volunteers about the beach clean-up on Saturday. We are short of drivers because two people are away. Use a clear subject line, 3 short paragraphs, and keep it under 100 words.',
          explain: 'A prompt like this takes 30 seconds longer to write and saves you three rounds of fixing.' },
        { type: 'explain', q: 'A colleague says: **"I tried AI and it gave me rubbish."** Help them out.',
          starters: ['Think of it like', 'Try telling it', 'And give it'],
          points: [
            { label: 'It only knows what you tell it', any: ['tell', 'know', 'brief', 'new starter', 'guess'] },
            { label: 'Add context and audience', any: ['context', 'background', 'who', 'audience', 'reader'] },
            { label: 'Ask for a shape or limit', any: ['format', 'shape', 'bullet', 'table', 'words', 'length', 'limit'] },
          ],
          model: 'Think of it like briefing someone on their first day: it only knows what you tell it, and it guesses the rest. Say who the reader is and what\'s going on, then ask for the shape you want, like three bullet points under 80 words. If it\'s still off, show it an example you like.' },
      ],
      cheat: {
        text: '**The plaza checklist:** task, context, reader, shape, limit, exit. Fix one missing piece at a time.',
        say: '"Better prompts aren\'t clever, they\'re clear."',
      },
    },
  ],
};
