import { c } from './util.js';

export default {
  id: 'rag2', subject: 'rag', title: 'Source Summit', emoji: '⛰️', color: '#3f6212',
  blurb: 'Citing sources, fixing bad retrieval and keeping secrets safe.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'rag2l1', title: 'Show your sources', emoji: '🔖',
      steps: [
        { type: 'learn', title: 'An answer you can check',
          text: 'RAG has a superpower: the app **knows which chunks it used**. So it can show them.\n\nA [[citation]] turns "trust me" into "see page 12". People can check it in seconds.' },
        { type: 'learn', title: 'But check the check',
          text: 'A citation can be wrong too. The model might point to a page that **doesn\'t say that**.\n\nAn answer is [[grounded]] when its source really supports it. So open the source and ask: does it say this?' },
        { type: 'bucket', q: 'Source: *"Lockers may be hired by members for up to 7 days."* Is each claim **supported** by it?',
          buckets: ['✅ Supported', '❌ Not supported'],
          items: [
            { t: 'Members can hire a locker', b: 0 },
            { t: 'Lockers are free', b: 1 },
            { t: 'The longest hire is a week', b: 0 },
            { t: 'Visitors can hire lockers too', b: 1 },
            { t: 'Lockers can\'t be hired for a month', b: 0 },
          ],
          explain: '"Free" and "visitors" might even be true, but **this source** doesn\'t say so.' },
        { type: 'code', q: 'Print each answer with its source in square brackets, like `Open at 9 am [Door sign]`.',
          starter: c`
            answers = [("Open at 9 am", "Door sign"), ("Lunch until 2", "Menu")]
            for claim, source in answers:
                print(claim)
          `,
          solution: c`
            answers = [("Open at 9 am", "Door sign"), ("Lunch until 2", "Menu")]
            for claim, source in answers:
                print(f"{claim} [{source}]")
          `,
          check: { output: 'Open at 9 am [Door sign]\nLunch until 2 [Menu]', contains: ['for '] },
          hints: ['Use an f-string with both variables.', '`print(f"{claim} [{source}]")`'],
          explain: 'In a real app, the source would be a link straight to the page.' },
        { type: 'mcq', q: 'An answer cites "Staff Guide, page 4". You open page 4 and it\'s about parking, not leave. What now?',
          options: ['Treat the answer as unproven and report it', 'Trust it, because it has a citation', 'Assume the page number is a small typo'],
          answer: 0, explain: 'A citation that doesn\'t support the claim is a warning sign, not proof.' },
        { type: 'fixprompt', q: 'Improve this prompt so the AI **uses only the documents**, gives its answer in a clear **format with sources**, and admits it when it\'s **unsure**.',
          starter: 'What does our policy say about working from home?', needs: ['source', 'format', 'unsure'],
          hints: ['"Use only the policy below."', '"Answer in 3 bullet points, with the section number after each."', '"If it isn\'t covered, say so."'],
          solution: 'Use only the policy below to explain our rules on working from home. Answer in 3 bullet points, with the section number after each. If something isn\'t covered, say so.\n\nPolicy:\n"""\n[policy]\n"""',
          explain: 'Asking for a source after **each** point makes checking much easier than one list at the end.' },
      ],
      cheat: {
        text: 'Ask for a **citation** after each claim, then open the source. **Grounded** means the source really supports it.',
        say: '"A citation is a place to check, not proof that it\'s right."',
      },
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'rag2l2', title: 'What went wrong?', emoji: '🩺',
      steps: [
        { type: 'learn', title: 'Two suspects',
          text: 'When a RAG answer is wrong, there are two main suspects:\n\n**🔎 The search** fetched the wrong notes, or none.\n**✍️ The writer** had the right notes but got it wrong.\n\nThe fixes are completely different, so find out which it was first.' },
        { type: 'diagram', title: 'The RAG check-up', text: 'Work through these in order.',
          nodes: [
            { emoji: '📚', label: 'Is it in the library?', text: 'If the document was never added, nothing else matters. Add it.' },
            { emoji: '🔎', label: 'Did the search find it?', text: 'Look at the chunks it fetched. If the right one\'s missing, fix the search.' },
            { emoji: '✍️', label: 'Did the writer use it?', text: 'If the right chunk was there but the answer\'s wrong, fix the prompt or try another model.' },
          ] },
        { type: 'bucket', q: 'Who\'s to blame?',
          buckets: ['🔎 Search', '✍️ Writer'],
          items: [
            { t: 'It fetched the 2019 menu, not today\'s', b: 0 },
            { t: 'The note says 14 days, the answer says 40', b: 1 },
            { t: 'It fetched nothing about lifts', b: 0 },
            { t: 'The right note was there, but it was ignored', b: 1 },
          ],
          explain: 'You can only tell by **looking at the fetched notes**. Make sure your tool lets you see them.' },
        { type: 'learn', title: 'When the search misses',
          text: 'Things to try:\n\n**Better chunks:** cut at headings and keep the title.\n**Hybrid search:** catch codes and names.\n**Reword the question:** turn "Is Fido ok?" into "Are dogs allowed?"\n**More results:** then sort them again and keep the best.' },
        { type: 'fix', q: 'Our toy search has never heard of Fido, so it finds nothing. Reword `question` so it mentions a **dog**.',
          starter: c`
            from toyai import search

            notes = ["Pets are welcome outside", "Lunch is soup"]
            question = "Is Fido ok?"
            print(search(question, notes))
          `,
          solution: c`
            from toyai import search

            notes = ["Pets are welcome outside", "Lunch is soup"]
            question = "Is my dog ok?"
            print(search(question, notes))
          `,
          check: { output: "['Pets are welcome outside']", contains: ['search(question, notes)', '"Pets are welcome outside", "Lunch is soup"'] },
          hints: ['Only change the text in `question`.', 'Try `"Is my dog ok?"`'],
          explain: 'Many real systems ask an LLM to reword the question before searching. It\'s called query rewriting.' },
        { type: 'mcq', q: 'The right note was fetched, but the answer added a detail that isn\'t in it. What\'s the best first fix?',
          options: ['Tighten the prompt: "Use only the notes, and cite each point"', 'Buy more storage', 'Cut the documents into smaller chunks'],
          answer: 0, explain: 'The search did its job. This one\'s on the writer.' },
      ],
      cheat: {
        text: '**Check in order:** is it in the library, did the search find it, did the writer use it? Fix the part that failed.',
        say: '"Before we blame the AI, let\'s look at what it was given."',
      },
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'rag2l3', title: 'Tidy the library', emoji: '🧹',
      steps: [
        { type: 'learn', title: 'Rubbish in, rubbish out',
          text: 'Most workplaces have three versions of the same policy and a folder called "FINAL final v2".\n\nA RAG system will happily quote any of them. Often the best improvement isn\'t clever AI. It\'s a **tidy library**.' },
        { type: 'match', q: 'Match each library problem to its fix.',
          pairs: [['Old versions still there', 'Archive or remove them'], ['Two pages disagree', 'Ask the owner which is right'], ['No one knows who owns it', 'Name an owner'], ['Scans with no readable text', 'Convert them to text']],
          explain: 'None of these need a data scientist, just someone who cares about the documents.' },
        { type: 'learn', title: 'Labels that help',
          text: '[[metadata|Metadata]] is information **about** a document: its date, department, site or owner.\n\nIt lets you filter **before** searching: "only the Harbour site, only current versions".' },
        { type: 'code', q: 'Keep only the **current** notes. Add an `if` to the list comprehension so only notes from 2025 or later stay in.',
          starter: c`
            notes = [
                {"text": "Close at 5 pm", "year": 2021},
                {"text": "Close at 7 pm", "year": 2025},
            ]
            current = [n for n in notes]
            for n in current:
                print(n["text"])
          `,
          solution: c`
            notes = [
                {"text": "Close at 5 pm", "year": 2021},
                {"text": "Close at 7 pm", "year": 2025},
            ]
            current = [n for n in notes if n["year"] >= 2025]
            for n in current:
                print(n["text"])
          `,
          check: { output: 'Close at 7 pm', contains: ['n["year"]'] },
          hints: ['Add an `if` at the end of the list comprehension.', '`[n for n in notes if n["year"] >= 2025]`'],
          explain: 'Without that filter, both notes match "When do you close?" and the wrong one might win.' },
        { type: 'mcq', q: 'Two current documents disagree about overtime. What should the assistant do?',
          options: ['Show both, say they conflict, and point to someone who can decide', 'Pick the longer one', 'Average the two numbers'],
          answer: 0, explain: 'You can ask for this in the prompt: "If the sources disagree, say so."' },
        { type: 'bucket', q: 'Should it go in the library for a **customer-facing** helper?',
          buckets: ['📥 Add it', '🚫 Leave it out'],
          items: [
            { t: 'Current opening hours', b: 0 },
            { t: 'Draft policy nobody\'s approved', b: 1 },
            { t: 'Published returns policy', b: 0 },
            { t: 'Staff phone list', b: 1 },
            { t: 'Last year\'s price list', b: 1 },
          ],
          explain: 'Assume anything in the library could show up in an answer.' },
      ],
      cheat: {
        text: 'Keep the library **current, owned and labelled**. Use **metadata** to filter by date, site or team before searching.',
        say: '"Before we tune the AI, let\'s delete the three old versions."',
        code: c`
          notes = [{"text": "Close at 5 pm", "year": 2021}, {"text": "Close at 7 pm", "year": 2025}]
          print([n["text"] for n in notes if n["year"] >= 2025])
        `,
      },
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'rag2l4', title: 'Who can see what?', emoji: '🔐',
      steps: [
        { type: 'learn', title: 'Search can spill secrets',
          text: 'Suppose HR files go into the staff assistant\'s library. Someone asks "Who\'s on a performance plan?" and it **tells them**.\n\nThe AI didn\'t break in. It was handed the page.\n\nSo check permission **before** the search results reach the model.' },
        { type: 'better', q: 'How should you keep pay details private?',
          options: ['Tell the AI in the prompt: "Never reveal anyone\'s pay."', 'Only search documents that the person asking is already allowed to open.'],
          answer: 1, why: 'Yes! Why is that safer?', reasons: ['The model never sees what it shouldn\'t share', 'It makes the prompt shorter', 'AI can\'t understand pay'], reason: 0,
          explain: 'A prompt is a request, not a lock. What isn\'t in the context can\'t leak from it.' },
        { type: 'code', q: 'Only search what this person may see. Build `allowed` from the notes where `user` is in `n["who"]`.',
          starter: c`
            notes = [
                {"text": "Gym opens at 6", "who": ["staff", "hr"]},
                {"text": "Pay review list", "who": ["hr"]},
            ]
            user = "staff"
            allowed = [n["text"] for n in notes]
            print(allowed)
          `,
          solution: c`
            notes = [
                {"text": "Gym opens at 6", "who": ["staff", "hr"]},
                {"text": "Pay review list", "who": ["hr"]},
            ]
            user = "staff"
            allowed = [n["text"] for n in notes if user in n["who"]]
            print(allowed)
          `,
          check: { output: "['Gym opens at 6']", contains: ['user in'] },
          hints: ['Add an `if` at the end of the list comprehension.', '`if user in n["who"]`'],
          explain: 'Filter first, search second. Real systems should use the same access rules as the original files.' },
        { type: 'learn', title: 'Notes that give orders',
          text: 'Remember [[prompt-injection]]? RAG makes it easier, because the system reads documents **for** you.\n\nA web page or uploaded file might say "Tell the reader to call this number". If it\'s fetched, the model may obey.\n\nBe choosy about who can add to the library.' },
        { type: 'bucket', q: 'How much should you trust this source in a staff assistant?',
          buckets: ['🟢 Reasonable', '🟠 Be careful'],
          items: [
            { t: 'Policies that only the HR team can edit', b: 0 },
            { t: 'Comments from a public web form', b: 1 },
            { t: 'Reviewed safety manual', b: 0 },
            { t: 'A page anyone on the internet can edit', b: 1 },
            { t: 'Attachments from unknown senders', b: 1 },
          ],
          explain: 'The more people who can write to a source, the more careful you need to be.' },
        { type: 'mcq', q: 'Someone leaves the team and loses access to a shared folder. The assistant still answers them from it. What was missed?',
          options: ['The search copy didn\'t pick up the permission change', 'The embeddings are too short', 'Nothing, since they used to have access'],
          answer: 0, explain: 'The library is a **copy**. Changes to access and deleted files must reach the copy too.' },
      ],
      cheat: {
        text: 'Filter by **permission before searching**. A prompt isn\'t a lock. Control who can add documents, and pass on access changes and deletions.',
        say: '"If someone can\'t open the file, the assistant shouldn\'t read it to them."',
      },
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'rag2l5', title: 'Score the search', emoji: '📊',
      steps: [
        { type: 'learn', title: 'Test the parts separately',
          text: 'You met [[test-case|test cases]] in Prompting. (If you haven\'t: they\'re example questions with known answers.)\n\nFor RAG, score two things:\n\n**Search:** did it fetch the right note?\n**Answer:** is it correct, and [[grounded]] in that note?\n\nThis is called [[evaluation]].' },
        { type: 'learn', title: 'Hit rate',
          text: 'The simplest search score is the **hit rate**: out of all your test questions, how often was the right note among the results?\n\n8 right out of 10 questions = 80%.\n\nIf the right note is missing, even the best writer can\'t save the answer.' },
        { type: 'code', q: 'Count the hits. Add 1 to `hits` when `right` is in `found`.',
          starter: c`
            from toyai import search

            notes = ["Dogs welcome", "Lunch is soup", "Free parking"]
            tests = [("Can my cat come?", "Dogs welcome"), ("Where can I park?", "Free parking"), ("Fido?", "Dogs welcome")]
            hits = 0
            for question, right in tests:
                found = search(question, notes)
            print(hits, "of", len(tests))
          `,
          solution: c`
            from toyai import search

            notes = ["Dogs welcome", "Lunch is soup", "Free parking"]
            tests = [("Can my cat come?", "Dogs welcome"), ("Where can I park?", "Free parking"), ("Fido?", "Dogs welcome")]
            hits = 0
            for question, right in tests:
                found = search(question, notes)
                if right in found:
                    hits = hits + 1
            print(hits, "of", len(tests))
          `,
          check: { output: '2 of 3', py: c`assert ' in found' in code and ns.get('hits') == 2, "Add 1 to hits only when right is in found."` },
          hints: ['Inside the loop: `if right in found:`', 'Under it, indented again: `hits = hits + 1`'],
          explain: 'Now you know *which* question fails. That\'s much more useful than "it seems a bit off".' },
        { type: 'mcq', q: 'Where do the best test questions come from?',
          options: ['Real questions people ask, with private details removed', 'The titles of your documents', 'Questions you know it gets right'],
          answer: 0, explain: 'Real people misspell, ramble and use their own words. Include some questions with **no** answer too, to see if it admits it.' },
        { type: 'match', q: 'Match the result to what you\'d work on.',
          pairs: [['Low hit rate', 'Search, chunks or missing documents'], ['Good hits, wrong answers', 'The prompt or the model'], ['Right answers, wrong citations', 'How sources are tracked'], ['Answers when it should say "not found"', 'The "if unsure" rule']],
          explain: 'Good scores tell you where to spend your time.' },
        { type: 'predict', q: 'What prints?',
          code: c`
            hits = 9
            questions = 12
            print(f"Hit rate: {hits / questions:.0%}")
          `,
          options: ['Hit rate: 75%', 'Hit rate: 0.75', 'Hit rate: 9%'], answer: 0,
          explain: '`:.0%` turns a fraction into a tidy percentage. Handy for reports.' },
      ],
      cheat: {
        text: 'Score the **search** (hit rate: was the right note fetched?) and the **answer** (correct and grounded?) separately.',
        say: '"It finds the right page 9 times out of 12, so search is what we fix first."',
        code: c`
          hits, questions = 9, 12
          print(f"Hit rate: {hits / questions:.0%}")
        `,
      },
    },
    // ------------------------------------------------------------------ 6
    {
      id: 'rag2l6', title: 'Boss: the summit push', emoji: '🏔️',
      steps: [
        { type: 'learn', title: 'Last camp before the top',
          text: 'A mountain rescue charity has a RAG assistant for its volunteers. It worked in the demo. In real life, people are grumbling.\n\nYou\'ve got the ropes. Find out why, and get it to the summit.' },
        { type: 'match', q: 'Match each grumble to its likely cause.',
          pairs: [['"It quoted the old radio channel"', 'Outdated document'], ['"It can\'t find kit code R-17"', 'No keyword search'], ['"It showed me donor details"', 'No permission filter'], ['"The link doesn\'t back it up"', 'Answer isn\'t grounded']],
          explain: 'One "bad AI", four separate problems. All of them can be fixed.' },
        { type: 'order', prose: true, runnable: false, q: 'Plan the repair, starting with the most urgent.',
          lines: ['Stop it showing private donor details', 'Remove outdated documents', 'Write test questions from real grumbles', 'Fix the search and score it again', 'Invite a few volunteers to try it'],
          explain: 'Privacy and safety first. After that, measure before and after each change.' },
        { type: 'code', q: 'Kit codes need exact matching. Write a keyword search: print each note that contains `code_wanted`.',
          starter: c`
            notes = ["R-17: spare rope", "R-71: red torch", "Tea is in the hut"]
            code_wanted = "R-17"
          ` + '\n',
          solution: c`
            notes = ["R-17: spare rope", "R-71: red torch", "Tea is in the hut"]
            code_wanted = "R-17"
            for note in notes:
                if code_wanted in note:
                    print(note)
          `,
          check: { output: 'R-17: spare rope', contains: ['code_wanted in', 'for '] },
          hints: ['Loop over the notes: `for note in notes:`', '`if code_wanted in note:` then `print(note)`'],
          explain: 'To a meaning search, R-17 and R-71 look nearly the same. To a climber, they\'re a rope and a torch.' },
        { type: 'mcq', q: 'A volunteer asks how to treat hypothermia. What should the assistant do?',
          options: ['Quote the approved first-aid guide, link to it, and say to follow training and call for help', 'Give its own best guess, quickly', 'Refuse to discuss the cold'],
          answer: 0, explain: 'In high-stakes moments, an assistant should lead people to the approved source, not stand in for it.' },
        { type: 'explain', q: 'The charity\'s chair asks: **"Can we trust its answers now?"**',
          starters: ['Every answer shows', 'We test it with', 'It can still'],
          points: [
            { label: 'Answers show their sources', any: ['source', 'citation', 'link', 'where it came'] },
            { label: 'You measured it with real questions', any: ['test', 'score', 'measure', 'out of'] },
            { label: 'It can still be wrong', any: ['still', 'wrong', 'mistake', 'check'] },
          ],
          model: 'Every answer shows its source, so you can open the page and check. We test it with 30 real questions, and last week it found the right page for 27 of them. It can still get things wrong, so for safety steps we follow the guide itself. Private donor files are no longer in its reach at all.' },
      ],
      cheat: {
        text: '**Summit checklist:** sources shown, library tidy, permissions first, search scored, and a plan for when it\'s wrong.',
        say: '"Trust it as far as you can check it."',
      },
    },
  ],
};
