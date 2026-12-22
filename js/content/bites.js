// Quick stand-alone ideas for 2-minute mode: one short card and one question.
// They must make sense without having done any lesson.
export const BITES = [
  {
    id: 'b-next', subject: 'llm', title: 'LLMs predict what comes next',
    steps: [
      { type: 'learn', title: 'One idea: predict what comes next', text: 'An [[llm|LLM]] writes by predicting a likely next piece of text, adding it, then predicting again.\n\nSo a fluent answer tells you the words **fit well together**. It doesn\'t prove they\'re **true**.' },
      { type: 'mcq', q: 'A chat tool gives you a smooth, confident answer. What does that prove?', options: ['The words fit together well', 'The facts have been checked', 'It looked the answer up'], answer: 0, explain: 'Fluent isn\'t the same as correct. For anything that matters, check it against a source.' },
    ],
  },
  {
    id: 'b-token', subject: 'llm', title: 'AI reads in tokens',
    steps: [
      { type: 'learn', title: 'One idea: tokens', text: 'LLMs don\'t read letters or whole sentences. They read [[token|tokens]]: chunks that are often a word or part of a word.\n\nLimits on AI tools are often measured in tokens, so long documents use up more of the limit.' },
      { type: 'mcq', q: 'Which of these would use the most tokens?', options: ['A 40-page contract', 'A one-line question', 'A short thank-you email'], answer: 0, explain: 'More text means more tokens.' },
    ],
  },
  {
    id: 'b-window', subject: 'llm', title: 'The context window',
    steps: [
      { type: 'learn', title: 'One idea: a limited desk', text: 'Think of the [[context-window|context window]] as a desk. The model can only use what\'s on the desk right now.\n\nIn a very long chat, early details may no longer fit, and some apps drop or shorten them.' },
      { type: 'mcq', q: 'Deep into a long chat, the AI ignores a rule you gave at the start. What\'s a good first move?', options: ['Repeat the rule in your next message', 'Assume it\'s being stubborn', 'Type in capital letters'], answer: 0, explain: 'Putting the key detail back in front of the model is quick and often works. Starting a fresh chat with the key facts is another good option.' },
    ],
  },
  {
    id: 'b-cutoff', subject: 'llm', title: 'Models have a cutoff',
    steps: [
      { type: 'learn', title: 'One idea: training stops', text: 'A model learns from text gathered up to a certain point, its [[cutoff|knowledge cutoff]].\n\nIt can still use newer facts if you **paste them in**, or if the app lets it **search**.' },
      { type: 'mcq', q: 'You need an answer about a policy your company changed this morning. What helps most?', options: ['Paste the new policy into the prompt', 'Ask the same question twice', 'Ask it to try harder'], answer: 0, explain: 'The model can\'t have learned it in training, so give it the text to work from.' },
    ],
  },
  {
    id: 'b-role', subject: 'prompt', title: 'Say who it\'s for',
    steps: [
      { type: 'learn', title: 'One idea: name the reader', text: 'One of the easiest ways to improve a [[prompt]] is to say **who the answer is for**.\n\n"Explain our refund rules" becomes "Explain our refund rules **to a first-week shop assistant**".' },
      { type: 'better', q: 'You want a safety notice for visitors. Which prompt is better?', options: ['Write a safety notice.', 'Write a safety notice for first-time visitors to our warehouse. Use plain English and 5 short bullet points.'], answer: 1, reasons: ['It gives the reader, the place and the shape of the answer', 'Longer prompts always win', 'It uses polite words'], reason: 0, explain: 'Length isn\'t the point. The second one answers questions the AI would otherwise have to guess.' },
    ],
  },
  {
    id: 'b-shape', subject: 'prompt', title: 'Ask for a shape and a limit',
    steps: [
      { type: 'learn', title: 'One idea: shape and limit', text: 'If you don\'t say what the answer should look like, the AI has to guess.\n\nAdd a **shape** (bullets, a table, an email) and a **limit** ("under 80 words", "no jargon").' },
      { type: 'fixprompt', q: 'This prompt is too vague. Say who it\'s for, what shape you want, and one limit.', starter: 'Tell me about our new parking rules.', needs: ['task', 'audience', 'format', 'constraints'],
        hints: ['Start with an action word, like "Write" or "Summarise".', 'Add a reader, such as "for staff", and a shape, such as "bullet points".', 'Finish with a limit, such as "under 80 words".'],
        solution: 'Summarise our new parking rules for staff as 4 bullet points. Use plain English and keep it under 80 words.',
        explain: 'You\'ve told it what to do, who it\'s for, what it should look like and when to stop. You\'d still paste the actual rules in, because it can\'t know them.' },
    ],
  },
  {
    id: 'b-rag', subject: 'rag', title: 'Look it up, then answer',
    steps: [
      { type: 'learn', title: 'One idea: open-book answers', text: 'An LLM answering from memory is like a closed-book exam.\n\n**RAG** makes it open-book: the app first **finds** useful passages in your documents, then gives them to the model with your question.' },
      { type: 'mcq', q: 'In RAG, what happens before the model writes its answer?', options: ['Relevant passages are found and added to the prompt', 'The model is retrained on your files', 'A person approves the question'], answer: 0, explain: 'Find first, then write. The model itself isn\'t changed.' },
    ],
  },
  {
    id: 'b-agent', subject: 'agent', title: 'Agents use tools in a loop',
    steps: [
      { type: 'learn', title: 'One idea: think, act, look, repeat', text: 'A chatbot replies. An **AI agent** can also **use tools**, such as a calendar or a search, look at the result, and decide what to do next.\n\nMore power means more need for limits and approvals.' },
      { type: 'bucket', q: 'Which actions should wait for a person\'s OK?', buckets: ['✅ Fine alone', '🙋 Ask first'], items: [{ t: 'Look up a meeting time', b: 0 }, { t: 'Send an email to all customers', b: 1 }, { t: 'Delete old records', b: 1 }, { t: 'Draft a summary for you to read', b: 0 }], explain: 'A handy rule: the harder something is to undo, the more it needs a person\'s OK.' },
    ],
  },
  {
    id: 'b-overfit', subject: 'ml', title: 'Memorising isn\'t learning',
    steps: [
      { type: 'learn', title: 'One idea: test on new examples', text: 'A student who memorises last year\'s answers can ace the practice paper and fail the real exam.\n\nMachine learning models can do this too. It\'s called **overfitting**, and it\'s why we test on examples the model **hasn\'t seen**.' },
      { type: 'mcq', q: 'A model scores 99% on its training examples and 62% on new ones. What\'s the most likely story?', options: ['It memorised instead of learning the pattern', 'It\'s nearly perfect', 'The new examples must be wrong'], answer: 0, explain: 'A big gap between training and new examples is the classic sign of overfitting.' },
    ],
  },
  {
    id: 'b-check', subject: 'llm', title: 'Match the check to the stakes',
    steps: [
      { type: 'learn', title: 'One idea: what if it\'s wrong?', text: 'Before you check an AI answer, ask: **what happens if this is wrong?**\n\nA so-so quiz idea costs nothing. A wrong allergy note could hurt someone. Spend your checking time where it counts.' },
      { type: 'bucket', q: 'Quick look or careful check?', buckets: ['👀 Quick look', '🔬 Careful check'], items: [{ t: 'Names for a team mascot', b: 0 }, { t: 'Figures in a grant application', b: 1 }, { t: 'Emergency contact details', b: 1 }, { t: 'A caption for a staff photo', b: 0 }], explain: 'Facts that affect money, safety or people get the careful check.' },
    ],
  },
  {
    id: 'b-sure', subject: 'llm', title: '"Are you sure?" isn\'t a check',
    steps: [
      { type: 'learn', title: 'One idea: it likes to agree', text: 'Push back on an AI and it may change its answer even when it was right. It tends to **go along with you**.\n\nSo use a real source to settle facts, and ask neutral questions like "What are the arguments for and against?"' },
      { type: 'mcq', q: 'Which question will get you the most honest feedback?', options: ['What are the three weakest parts of this plan?', 'This plan is great, isn\'t it?', 'You agree with me, right?'], answer: 0, explain: 'It doesn\'t hint at the answer you\'re hoping for.' },
    ],
  },
  {
    id: 'b-example', subject: 'prompt', title: 'Show an example',
    steps: [
      { type: 'learn', title: 'One idea: show, don\'t describe', text: 'Struggling to explain the style you want? Paste in one or two examples you like and say "write it like this".\n\nThe AI picks up the pattern. Keep the examples clean, because it copies mistakes too.' },
      { type: 'mcq', q: 'The AI\'s captions never sound like your team. What\'s the best next step?', options: ['Add two captions your team loves', 'Write "sound like us!!!"', 'Ask for longer captions'], answer: 0, explain: 'It can\'t know what "us" sounds like until you show it.' },
    ],
  },
  {
    id: 'b-exit', subject: 'prompt', title: 'Give it an exit',
    steps: [
      { type: 'learn', title: 'One idea: allow "I don\'t know"', text: 'If you demand an answer, you\'ll usually get one, right or wrong.\n\nAdd an exit: "If it isn\'t in the notes, write **not stated**." It won\'t stop every made-up detail, but it helps.' },
      { type: 'better', q: 'You\'re pulling phone numbers from a contact list. Which is safer?', options: ['Give me a phone number for everyone on the list.', 'Give me the phone number for each person. If there isn\'t one, write "none listed".'], answer: 1, reasons: ['Missing numbers have an honest answer', 'It finds hidden numbers', 'It sounds friendlier'], reason: 0, explain: 'Now a gap in the list shows up as a gap, not as a made-up number.' },
    ],
  },
  {
    id: 'b-openbook', subject: 'rag', title: 'The open-book trick',
    steps: [
      { type: 'learn', title: 'One idea: look it up first', text: 'An AI hasn\'t read your workplace\'s documents. **RAG** fixes that: the app finds the right page, adds it to the prompt, then the AI answers from it.\n\nThink of it as an open-book exam.' },
      { type: 'mcq', q: 'A RAG helper gives an old closing time. What do you check first?', options: ['Whether an old document is still in its library', 'Whether the AI is tired', 'Whether the question was polite'], answer: 0, explain: 'It answers from what it finds. If an old page is there, it may well find it.' },
    ],
  },
  {
    id: 'b-source', subject: 'rag', title: 'Open the source',
    steps: [
      { type: 'learn', title: 'One idea: a citation isn\'t proof', text: 'When an AI shows a source, **open it**. Does the page really say that?\n\nSometimes the link is real but doesn\'t back up the claim.' },
      { type: 'bucket', q: 'Source: "The hall seats 120 people." Does it back up the claim?', buckets: ['✅ Yes', '❌ No'], items: [{ t: 'The hall can seat 100 guests', b: 0 }, { t: 'The hall has a kitchen', b: 1 }, { t: 'You can\'t seat 200 there', b: 0 }, { t: 'Hall hire is free', b: 1 }], explain: 'The kitchen might exist, but this source doesn\'t say so.' },
    ],
  },
  {
    id: 'b-loop', subject: 'agent', title: 'Chat or agent?',
    steps: [
      { type: 'learn', title: 'One idea: agents act', text: 'A chatbot **tells** you how. An **AI agent** has a go at **doing** it: it takes a step, looks at what happened, then picks the next step.\n\nThat makes it more useful, and more important to keep an eye on.' },
      { type: 'mcq', q: 'Which of these is an agent at work?', options: ['It tries a supplier, finds no stock, then tries another', 'It writes a poem about suppliers', 'It explains what a supplier is'], answer: 0, explain: 'It acted, looked at the result and chose what to do next.' },
    ],
  },
  {
    id: 'b-undo', subject: 'agent', title: 'Can it be undone?',
    steps: [
      { type: 'learn', title: 'One idea: pause before the point of no return', text: 'Before letting an AI act for you, ask: **can this be undone?**\n\nDrafts and searches are easy to undo. Sending, paying, deleting and posting aren\'t, so a person should approve those.' },
      { type: 'bucket', q: 'Go ahead, or ask a person first?', buckets: ['🟢 Go ahead', '✋ Ask first'], items: [{ t: 'Draft a reply', b: 0 }, { t: 'Send a refund', b: 1 }, { t: 'Look up a bus time', b: 0 }, { t: 'Post to the public page', b: 1 }], explain: 'Reading and drafting are low risk. The other two are hard to take back.' },
    ],
  },
  {
    id: 'b-unseen', subject: 'ml', title: 'Test on something new',
    steps: [
      { type: 'learn', title: 'One idea: hide some examples', text: 'A model can look perfect on examples it\'s already seen, just like a student who has the exam answers.\n\nSo keep some examples **hidden** while it learns, then test it on those. That\'s the honest score.' },
      { type: 'mcq', q: 'A supplier says "99% accurate". What do you ask first?', options: ['Was that on data it had never seen?', 'Can we have it in blue?', 'Is 100% coming soon?'], answer: 0, explain: 'Then ask if the test data looked like yours.' },
    ],
  },
  {
    id: 'b-rare', subject: 'ml', title: 'When 95% means nothing',
    steps: [
      { type: 'learn', title: 'One idea: beat the lazy guess', text: 'If 95 of 100 parcels arrive safely, a "model" that always says **safe** is 95% accurate, and it never spots a problem.\n\nAlways compare with the lazy guess.' },
      { type: 'bucket', q: 'Which mistake is usually worse here?', buckets: ['🔔 False alarm', '😶 Miss'], items: [{ t: 'Smoke detector', b: 1 }, { t: 'Accusing someone of cheating', b: 0 }, { t: 'Checking for a cracked climbing rope', b: 1 }], explain: 'It depends on who gets hurt, so people should decide, not the model.' },
    ],
  },
  {
    id: 'b-cause', subject: 'ml', title: 'Together isn\'t because',
    steps: [
      { type: 'learn', title: 'One idea: a link isn\'t a cause', text: 'Ice cream sales and sunburn rise together. Ice cream doesn\'t cause sunburn. **Sunny days** cause both.\n\nModels are great at spotting links. They don\'t tell you why.' },
      { type: 'mcq', q: 'Staff who use the gym take fewer sick days. What can you say for sure?', options: ['The two go together', 'The gym prevents illness', 'Sick days stop people exercising'], answer: 0, explain: 'Any of those stories could be true. You\'d need a proper trial to find out.' },
    ],
  },
];
