import { c } from './util.js';

export default {
  id: 'rag1', subject: 'rag', title: 'Library Lake', emoji: '🏞️', color: '#1d4ed8',
  blurb: 'Chunks, embeddings and finding the right notes.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'rag1l1', title: 'The open-book exam', emoji: '📖',
      steps: [
        { type: 'learn', title: 'It hasn\'t read your handbook',
          text: 'An [[llm|LLM]] knows patterns from its [[training-data|training text]]. It hasn\'t seen your leave policy, last week\'s roster or your price list.\n\nAsk anyway and it may guess.\n\n[[rag|RAG]] turns a closed-book exam into an **open-book** one: find the right page first, then answer from it.' },
        { type: 'diagram', title: 'RAG in four moves', text: 'The letters stand for **retrieval-augmented generation**: writing, helped by looking things up.',
          nodes: [
            { emoji: '🙋', label: 'Ask', text: 'A guest asks: "Can I bring my dog?"' },
            { emoji: '🔎', label: 'Retrieve', text: 'The app searches your documents and picks the closest notes.' },
            { emoji: '📎', label: 'Augment', text: 'It adds those notes to the prompt, next to the question.' },
            { emoji: '✍️', label: 'Generate', text: 'The LLM writes an answer using the notes.' },
          ] },
        { type: 'match', q: 'Match the RAG word to its plain meaning.',
          pairs: [['Retrieval', 'Find the useful notes'], ['Augmented', 'Add them to the prompt'], ['Generation', 'Write the answer']],
          explain: 'If someone asks what RAG is, those three phrases are enough.' },
        { type: 'mcq', q: 'The hotel changes its check-out time. With RAG, what needs updating?',
          options: ['The document, and the search copy of it', 'The LLM, by training it again', 'Every guest\'s phone'],
          answer: 0, explain: 'That\'s a big reason teams use RAG. Changing a document is much quicker than changing a model.' },
        { type: 'code', q: 'Do the "augment" step by hand. Finish the f-string so the prompt includes the note.',
          starter: c`
            note = "Dogs are welcome in the garden."
            question = "Can I bring my dog?"
            prompt = f"Use only this note: Question: {question}"
            print(prompt)
          `,
          solution: c`
            note = "Dogs are welcome in the garden."
            question = "Can I bring my dog?"
            prompt = f"Use only this note: {note} Question: {question}"
            print(prompt)
          `,
          check: { output: 'Use only this note: Dogs are welcome in the garden. Question: Can I bring my dog?', contains: ['{note}'] },
          hints: ['Variables in an f-string go in curly brackets.', 'Add `{note}` after `note: `.'],
          explain: 'There\'s no magic here. The model\'s "knowledge" of your garden is text you put in the prompt.' },
        { type: 'bucket', q: 'Would looking things up in documents help with this job?',
          buckets: ['📚 RAG helps', '🙅 Not needed'],
          items: [
            { t: 'Answer staff questions about leave rules', b: 0 },
            { t: 'Make this sentence friendlier', b: 1 },
            { t: 'Find what a warranty covers', b: 0 },
            { t: 'Think up names for a boat', b: 1 },
            { t: 'Explain a clause in our 90-page contract', b: 0 },
          ],
          explain: 'RAG helps when the answer lives in **particular documents**. Rewording and brainstorming don\'t need it.' },
      ],
      cheat: {
        text: '**RAG** = retrieve the right notes, add them to the prompt, then generate an answer. It suits questions about your own or changing information.',
        say: '"It\'s an open-book exam: the AI looks up our documents before it answers."',
      },
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'rag1l2', title: 'Bite-sized pages', emoji: '✂️',
      steps: [
        { type: 'learn', title: 'Why cut documents up?',
          text: 'If someone asks about parking, you don\'t want to hand over the whole 90-page handbook.\n\nSo before searching, RAG systems split documents into smaller pieces called [[chunk|chunks]]. Then they can fetch just the parking part.' },
        { type: 'slider', sim: 'chunk', q: 'This clinic note has three sentences. Find a chunk size that keeps **all three whole** but still makes **more than one** chunk.',
          data: {
            text: 'Visitors can park behind the clinic for two hours. Please bring your referral letter to every first appointment. Call reception before noon to change a booking.',
            facts: ['Visitors can park behind the clinic for two hours.', 'Please bring your referral letter to every first appointment.', 'Call reception before noon to change a booking.'],
          },
          start: 4, target: [18, 24],
          explain: 'Too small, and sentences get cut in half. Too big, and you fetch lots you don\'t need.',
          simplified: 'this toy counts words. Many real systems split at headings or paragraphs, which usually works better.' },
        { type: 'mcq', q: 'A chunk says only: *"It must be returned within 14 days."* What\'s wrong with it?',
          options: ['You can\'t tell what "it" is', 'It\'s too long to search', 'It has a number in it'],
          answer: 0, explain: 'A good chunk makes sense **on its own**. Keeping the heading with it, such as "Library laptops", would fix this.' },
        { type: 'learn', title: 'A little overlap',
          text: 'Cuts sometimes land in a bad spot. An [[overlap]] repeats a few words from the end of one chunk at the start of the next.\n\nRun it and look for the repeated word.',
          code: c`
            from toyai import chunk_words

            text = "Ring the bell then wait by the blue door"
            for chunk in chunk_words(text, 4, overlap=1):
                print(chunk)
          `, run: true },
        { type: 'code', q: 'Split `text` into chunks of **3** words with **no** overlap, and print how many chunks you get.',
          starter: c`
            from toyai import chunk_words

            text = "Lockers are free but please bring your own padlock"
          ` + '\n',
          solution: c`
            from toyai import chunk_words

            text = "Lockers are free but please bring your own padlock"
            chunks = chunk_words(text, 3)
            print(len(chunks))
          `,
          check: { output: '3', contains: ['chunk_words(', 'len('] },
          hints: ['`chunks = chunk_words(text, 3)`', 'Then `print(len(chunks))`'],
          explain: 'Nine words, three per chunk. Real documents become hundreds or thousands of these.' },
        { type: 'bucket', q: 'Good place to cut, or bad place?',
          buckets: ['✅ Good cut', '❌ Bad cut'],
          items: [
            { t: 'Between two headed sections', b: 0 },
            { t: 'Halfway through a table', b: 1 },
            { t: 'Between two questions in an FAQ', b: 0 },
            { t: 'Between "Do not" and "mix these chemicals"', b: 1 },
          ],
          explain: 'That last one could be dangerous. How you cut really does matter.' },
      ],
      cheat: {
        text: 'Split documents into **chunks** that make sense on their own. Cut at natural breaks, keep headings, and use a little **overlap**.',
        say: '"We cut the handbook into bite-sized pieces so it can fetch just the bit it needs."',
        code: c`
          from toyai import chunk_words

          for chunk in chunk_words("Ring the bell then wait by the blue door", 4, overlap=1):
              print(chunk)
        `,
      },
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'rag1l3', title: 'Meaning as numbers', emoji: '🧭',
      steps: [
        { type: 'learn', title: 'A map of meaning',
          text: 'How does a computer know "puppy" is close to "dog"?\n\nIt turns text into a list of numbers called an [[embedding]]. Think of it as **coordinates on a map**. Texts about similar things land near each other.' },
        { type: 'learn', title: 'A five-number toy',
          text: 'Our toy counts words from five topics: money, time, food, place and animals. Run it, then try your own sentence.',
          simplified: 'real embeddings have hundreds or thousands of numbers. A model learns them, and they don\'t come with neat labels like these.',
          code: c`
            from toyai import meaning

            print(meaning("My puppy loves cake"))
            print(meaning("Parking costs money"))
          `, run: true },
        { type: 'bucket', q: 'On a map of meaning, which would land near **"I lost my keys"**?',
          buckets: ['📍 Nearby', '🗺️ Far away'],
          items: [
            { t: 'Can\'t find my door key', b: 0 },
            { t: 'The soup is too salty', b: 1 },
            { t: 'Has anyone handed in a keyring?', b: 0 },
            { t: 'Our choir meets on Tuesdays', b: 1 },
          ],
          explain: '"Handed in a keyring" shares almost no words with "I lost my keys", but it\'s about the same thing.' },
        { type: 'predict', q: '`similarity` gives 1 for the same direction and 0 for nothing in common. What prints?',
          code: c`
            from toyai import similarity

            print(similarity("feed the cat", "a hungry kitten") > similarity("feed the cat", "parking map"))
          `,
          options: ['True', 'False'], answer: 0,
          explain: 'The cat and kitten sentences share a topic. The parking map doesn\'t.' },
        { type: 'code', q: 'Which note is closest to the question? Print the [[similarity]] of `question` to each note, one per line.',
          starter: c`
            from toyai import similarity

            question = "Can I bring my puppy?"
            notes = ["Dogs are welcome", "Lunch is at noon"]
            for note in notes:
                pass
          `,
          solution: c`
            from toyai import similarity

            question = "Can I bring my puppy?"
            notes = ["Dogs are welcome", "Lunch is at noon"]
            for note in notes:
                print(similarity(question, note))
          `,
          check: { output: '1.0\n0.0', contains: ['similarity(', 'for '] },
          hints: ['Swap `pass` for a `print(...)`.', '`print(similarity(question, note))`'],
          explain: 'The word "puppy" isn\'t in either note. The match comes from **meaning**. Real scores are rarely this tidy.' },
        { type: 'mcq', q: 'Two sentences: "The test was positive" and "The test was not positive". What might happen?',
          options: ['They could score as very similar, though they mean opposite things', 'They\'ll score zero, because they disagree', 'Embeddings always spot a "not"'],
          answer: 0, explain: 'Embeddings mostly capture what text is **about**. Close doesn\'t mean "agrees with" or "true".' },
      ],
      cheat: {
        text: 'An **embedding** is a list of numbers that places text on a map of meaning. Similar topics sit close together, even with different words.',
        say: '"It\'s like coordinates for meaning, so \'puppy\' lands near \'dog\'."',
        code: c`
          from toyai import similarity

          print(similarity("Can I bring my puppy?", "Dogs are welcome"))
        `,
      },
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'rag1l4', title: 'Go fetch!', emoji: '🔎',
      steps: [
        { type: 'learn', title: 'Two ways to search',
          text: '**Keyword search** looks for the same words. It\'s great for codes, names and exact phrases.\n\n**Meaning search** compares [[embedding|embeddings]]. It copes when people use different words from the document.\n\nMany systems use both, which is called [[hybrid-search|hybrid search]].' },
        { type: 'bucket', q: 'Which search suits each question best?',
          buckets: ['🔤 Keyword', '🧭 Meaning'],
          items: [
            { t: 'Find part number XJ-204', b: 0 },
            { t: '"I feel burnt out, what help is there?"', b: 1 },
            { t: 'Find every mention of "Harbour Hall"', b: 0 },
            { t: '"Somewhere quiet to feed a baby"', b: 1 },
          ],
          explain: 'A guest might say "somewhere quiet". Your document might say "parents\' room".' },
        { type: 'predict', q: 'This keyword search looks for the exact word. What prints?',
          code: c`
            notes = ["Dogs are welcome in the garden", "Refunds take 5 days"]
            print([n for n in notes if "puppy" in n.lower()])
          `,
          options: ['[]', "['Dogs are welcome in the garden']", 'Error'], answer: 0,
          explain: 'No note contains "puppy", so nothing comes back, even though we have the answer.' },
        { type: 'code', q: 'Now search by meaning. Use `search(question, notes)` and print what it returns.',
          starter: c`
            from toyai import search

            notes = ["Dogs are welcome in the garden", "Refunds take 5 days"]
            question = "Can I bring my puppy?"
          ` + '\n',
          solution: c`
            from toyai import search

            notes = ["Dogs are welcome in the garden", "Refunds take 5 days"]
            question = "Can I bring my puppy?"
            print(search(question, notes))
          `,
          check: { output: "['Dogs are welcome in the garden']", contains: ['search(question'] },
          hints: ['Call it like any function: `search(question, notes)`', 'Put it inside `print(...)`.'],
          explain: 'Found it. In a big system, a [[vector-store|vector database]] does this quickly across huge numbers of chunks.' },
        { type: 'slider', sim: 'topk', q: '**"How do I return a hired kayak?"** Fetch every useful note, with the least clutter.',
          data: { notes: [['Return kayaks to the boat shed by 5 pm.', true], ['Kayak hire includes a life jacket.', false], ['Rinse kayaks before you hand them back.', true], ['Our kayak club meets on Sundays.', false], ['Canoes seat two adults.', false], ['The boat shed was built by volunteers.', false]] },
          start: 1, target: [3, 3],
          explain: 'This setting is called [[top-k]]. Fetch too few and you miss something. Too many and the useful notes get buried.' },
        { type: 'mcq', q: 'The search returns the "closest" three notes. What does that guarantee?',
          options: ['Nothing about whether they answer the question', 'That the answer is in there', 'That the notes are up to date'],
          answer: 0, explain: 'There\'s always a closest note, even when nothing is close. Good systems set a minimum score, or let the AI say "I couldn\'t find it".' },
      ],
      cheat: {
        text: '**Keyword search** matches words. **Meaning search** matches ideas. **Hybrid** uses both. **Top-k** is how many results you keep.',
        say: '"Closest match isn\'t the same as right answer."',
        code: c`
          from toyai import search

          notes = ["Dogs are welcome in the garden", "Refunds take 5 days"]
          print(search("Can I bring my puppy?", notes))
        `,
      },
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'rag1l5', title: 'Join the pieces', emoji: '🧩',
      steps: [
        { type: 'learn', title: 'Two jobs, two speeds',
          text: '**Ahead of time:** split the documents, make embeddings, store them.\n\n**When someone asks:** embed the question, find the closest chunks, build the prompt, write the answer.\n\nThe slow part is done before anyone\'s waiting.' },
        { type: 'order', prose: true, runnable: false, q: 'Put the whole pipeline in order.',
          lines: ['Split the documents into chunks', 'Store an embedding for each chunk', 'A person asks a question', 'Find the closest chunks', 'Put them in the prompt', 'The LLM writes the answer'],
          explain: 'Steps 1 and 2 happen again whenever the documents change.' },
        { type: 'code', q: 'Connect search to the prompt. Set `found` to the best note using `search(...)`. It returns a list, so take item `[0]`.',
          starter: c`
            from toyai import search

            notes = ["We open at 9 am", "Lunch is soup"]
            question = "When do the doors open?"
            found = "?"
            print(f"Use only: {found}. {question}")
          `,
          solution: c`
            from toyai import search

            notes = ["We open at 9 am", "Lunch is soup"]
            question = "When do the doors open?"
            found = search(question, notes)[0]
            print(f"Use only: {found}. {question}")
          `,
          check: { output: 'Use only: We open at 9 am. When do the doors open?', contains: ['search(question', '[0]'] },
          hints: ['`search(question, notes)` gives a list.', '`found = search(question, notes)[0]`'],
          explain: 'You\'ve joined "retrieve" to "augment". Only the writing is left.' },
        { type: 'learn', title: 'Add the writer',
          text: '`pretend_answer` stands in for the LLM. It\'s scripted: it repeats the best note and adds its number.\n\nRun it. The second question has no matching note.',
          code: c`
            from toyai import pretend_answer

            notes = ["We open at 9 am", "Lunch is soup"]
            print(pretend_answer("Are you open early?", notes))
            print(pretend_answer("Is there wifi?", notes))
          `, run: true },
        { type: 'fixprompt', q: 'Real LLMs need telling. Improve this RAG prompt so the AI **sticks to the notes** and knows what to do **when they don\'t help**.',
          starter: 'Answer the guest\'s question. Here are some notes: [notes]', needs: ['task', 'source', 'unsure'],
          hints: ['"Use only the notes below."', '"If the answer isn\'t there, say you couldn\'t find it."'],
          solution: 'Answer the guest\'s question. Use only the notes below. If the answer isn\'t in the notes, say you couldn\'t find it and suggest calling reception.\n\nNotes:\n"""\n[notes]\n"""',
          explain: 'This lowers the risk of made-up answers. It doesn\'t remove it, which is why the next world is about checking.' },
        { type: 'mcq', q: 'A manager says: "We added RAG, so it can\'t make things up now." What\'s fair to say?',
          options: ['It helps a lot, but it can still misread or go beyond the notes', 'Correct, RAG stops all mistakes', 'RAG makes mistakes more likely'],
          answer: 0, explain: 'The search can fetch the wrong page, and the model can misread the right one.' },
      ],
      cheat: {
        text: '**Ahead:** chunk, embed, store. **On asking:** search, add to the prompt, answer. Tell the model to stick to the notes and admit gaps.',
        say: '"RAG makes answers easier to check. It doesn\'t make them automatically right."',
        code: c`
          from toyai import pretend_answer

          notes = ["We open at 9 am", "Lunch is soup"]
          print(pretend_answer("Are you open early?", notes))
        `,
      },
    },
    // ------------------------------------------------------------------ 6
    {
      id: 'rag1l6', title: 'Boss: the lake librarian', emoji: '🚣',
      steps: [
        { type: 'learn', title: 'One soggy library',
          text: 'A lakeside campground has a box of guides, rules and maps. Guests ask the same questions all day.\n\nThe rangers want a helper that answers from **their** documents. You\'re the librarian.' },
        { type: 'match', q: 'A ranger has questions. Match each worry to the part of RAG that deals with it.',
          pairs: [['"The guide is 200 pages"', 'Chunks'], ['"Guests say pup, we say dog"', 'Embeddings'], ['"It fetches too much junk"', 'Top-k'], ['"Rules change each season"', 'Update the documents']],
          explain: 'Four worries, four different dials to turn.' },
        { type: 'better', q: 'Which chunk would you rather have in the library?',
          options: ['…are allowed until 10 pm, except on days when they aren\'t. See above for…', 'Campfires: allowed in fire pits until 10 pm. Not allowed on fire ban days. Check the board at the gate.'],
          answer: 1, reasons: ['It makes sense on its own and names its topic', 'It has more full stops', 'It mentions a gate'], reason: 0,
          explain: 'The first chunk starts mid-sentence, and "they" could be anything.' },
        { type: 'code', q: 'Guests may ask something we have no notes on. If `found` is empty, print `Ask a ranger`. Otherwise print the first note.',
          starter: c`
            from toyai import search

            notes = ["Dogs stay on a lead", "The gate is closed at 10 pm"]
            question = "Is there a waterslide?"
            found = search(question, notes)
          ` + '\n',
          solution: c`
            from toyai import search

            notes = ["Dogs stay on a lead", "The gate is closed at 10 pm"]
            question = "Is there a waterslide?"
            found = search(question, notes)
            if found:
                print(found[0])
            else:
                print("Ask a ranger")
          `,
          check: { output: 'Ask a ranger', contains: ['if '], py: c`
            import io, contextlib
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                exec(code.replace("Is there a waterslide?", "Can my puppy come?"), {})
            assert buf.getvalue().strip() == "Dogs stay on a lead", "When something is found, print found[0]."
          ` },
          hints: ['An empty list counts as False: `if found:`', '`print(found[0])` under the `if`, and `print("Ask a ranger")` under `else:`'],
          explain: 'An honest "ask a ranger" is far better than an invented waterslide.' },
        { type: 'mcq', q: 'It told a guest that fires were fine during a ban. The fire ban notice was never added to the library. Which part failed?',
          options: ['The documents: the answer wasn\'t there to find', 'The embeddings', 'The guest'],
          answer: 0, explain: 'RAG is only as good as its library. For safety information, point people to the live source as well.' },
        { type: 'explain', q: 'The head ranger asks: **"What is RAG, and why not just use a normal chatbot?"**',
          starters: ['It\'s like an', 'First it finds', 'A normal chatbot'],
          points: [
            { label: 'It looks things up first', any: ['look', 'find', 'search', 'fetch', 'open-book', 'open book'] },
            { label: 'It uses your own documents', any: ['our', 'your', 'document', 'guide', 'notes'] },
            { label: 'It still needs checking', any: ['check', 'wrong', 'mistake', 'not perfect', 'still'] },
          ],
          model: 'It\'s like an open-book exam. First it finds the most useful parts of our own guides, then it writes an answer from them. A normal chatbot hasn\'t read our rules, so it would be guessing. It can still make mistakes, so we\'ll show where each answer came from and keep the guides up to date.' },
      ],
      cheat: {
        text: '**The librarian\'s checklist:** good documents, sensible chunks, meaning plus keywords, just enough results, and an honest "not found".',
        say: '"If it isn\'t in the library, it can\'t be found."',
      },
    },
  ],
};
