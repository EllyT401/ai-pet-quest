import { c } from './util.js';

export default {
  id: 'llm1',
  subject: 'llm',
  title: 'Token Town',
  emoji: '🏘️',
  color: '#7c3aed',
  blurb: 'How AI chat tools read, guess and remember.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'llm1l1', title: 'The next-word machine', emoji: '🔮',
      steps: [
        { type: 'learn', title: 'What is an LLM?',
          text: 'An [[llm|LLM]] (large language model) is the engine behind most AI chat tools.\n\nIts one core skill is **predicting what text is likely to come next**. It learned this by practising on a huge amount of text.\n\nThat sounds small, but to predict text really well you have to pick up grammar, facts, styles and patterns of reasoning along the way.',
          simplified: 'chat tools are also trained further, with feedback, to be helpful and follow instructions.' },
        { type: 'diagram', title: 'How a reply gets written',
          text: 'You ask: "What should I bring to a picnic?"',
          nodes: [
            { emoji: '📥', label: 'Read everything', text: 'The model takes in your question, plus any earlier chat and instructions. Together that\'s its [[context]].' },
            { emoji: '📊', label: 'Score what could come next', text: 'It gives every possible next chunk of text a [[probability|chance]]. "Bring" might be likely. "Volcano" isn\'t.' },
            { emoji: '👉', label: 'Pick one', text: 'One chunk is chosen, usually one of the likely ones.' },
            { emoji: '➕', label: 'Add it on', text: 'The chunk joins the reply. The model now reads the whole thing again, including what it just wrote.' },
          ],
          loop: 'Repeat until the reply is finished.',
          simplified: 'real systems use shortcuts so they don\'t redo all the work each time, but the loop is the same idea.' },
        { type: 'mcq', q: 'What is an LLM doing, at its core, when it answers you?',
          options: ['Predicting likely next pieces of text, one after another', 'Copying an answer from a database', 'Searching the web every time'],
          answer: 0, explain: 'Some apps **add** search or company documents on top. The model itself predicts text.' },
        { type: 'bucket', q: 'What would a plain LLM find easy, and where does it need extra help?',
          buckets: ['💪 Good at', '🧰 Needs help'],
          items: [
            { t: 'Rewriting an email to sound friendlier', b: 0 },
            { t: 'Summarising notes you paste in', b: 0 },
            { t: 'Knowing today\'s stock levels', b: 1 },
            { t: 'Suggesting names for an event', b: 0 },
            { t: 'Knowing who\'s on shift tonight', b: 1 },
            { t: 'Quoting an exact clause it hasn\'t been shown', b: 1 },
          ],
          explain: 'Working **with words you give it** plays to its strengths. **Live or private facts** need to be supplied, because it can\'t predict what it has never seen.' },
        { type: 'mcq', q: 'An AI tool writes a polished paragraph with a wrong date in it. Why can that happen?',
          options: ['It aims for likely-sounding text, and a wrong date can sound just as likely', 'It\'s broken and needs restarting', 'It only makes mistakes with short questions'],
          answer: 0, explain: 'This is often called a [[hallucination]]. Sounding right and being right are different things, so check what matters.' },
        { type: 'order', prose: true, runnable: false, q: 'Put the reply loop in order.',
          lines: ['Read the question and chat so far', 'Score possible next chunks', 'Pick one chunk', 'Add it to the reply, then go again'],
          explain: 'Read, score, pick, add, repeat. That loop writes everything from a haiku to a report.' },
      ],
      cheat: {
        text: 'An **LLM** predicts likely next text, one chunk at a time: read, score, pick, add, repeat. Fluent doesn\'t mean factual.',
        say: '"It\'s a very well-read autocomplete. Brilliant with words, but it doesn\'t automatically know what\'s true today."',
      },
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'llm1l2', title: 'Tokens: AI bite-sizes', emoji: '🍪',
      steps: [
        { type: 'learn', title: 'Text gets chopped up',
          text: 'Before an LLM reads your text, a [[tokeniser]] chops it into [[token|tokens]].\n\nA token is often a whole short word, part of a longer word, or a punctuation mark. Each token becomes a number the model can work with.\n\nA common rough guide for English: **100 tokens is about 75 words**.',
          simplified: 'real tokenisers learn their chunks from data, and each model family has its own.' },
        { type: 'learn', title: 'Try a toy tokeniser',
          text: 'Ours uses a simple made-up rule: words of up to 6 letters stay whole, and longer ones break into 4-letter pieces.\n\nRun it, then swap in your own sentence.',
          code: c`
            from toyai import split_tokens

            text = "Our volunteers are fantastic!"
            print(split_tokens(text))
          `, run: true },
        { type: 'predict', code: c`
            from toyai import count_tokens
            print(count_tokens("Lunch is ready!"))
          `, options: ['4', '3', '15'], answer: 0,
          explain: '`Lunch`, `is`, `ready` and `!` make 4 toy tokens. Punctuation counts too.' },
        { type: 'mcq', q: 'Why do people who use AI at work care about tokens?',
          options: ['Limits, speed and usage are often measured in tokens', 'Tokens are passwords for logging in', 'More tokens always means better answers'],
          answer: 0, explain: 'A long document uses more of the model\'s limit and takes longer to process. Trimming the bits that don\'t matter helps.' },
        { type: 'code', q: 'Your clinic\'s reminder text needs to be short. Use `count_tokens()` to print how many toy tokens `message` uses.',
          starter: c`
            from toyai import count_tokens

            message = "Hi Sam, your check-up is at 3pm on Friday."
          ` + '\n',
          solution: c`
            from toyai import count_tokens

            message = "Hi Sam, your check-up is at 3pm on Friday."
            print(count_tokens(message))
          `,
          check: { output: '13', contains: ['count_tokens(message)'] },
          hints: ['Put the variable name inside the brackets of `count_tokens( )`.', 'Wrap it in `print( )` to see the number.', '`print(count_tokens(message))`'],
          explain: 'The comma, hyphen and full stop each count, and `check-up` becomes three tokens.' },
        { type: 'match', q: 'Match each idea to its plain-English meaning.',
          pairs: [['Token', 'A small chunk of text'], ['Tokeniser', 'The tool that does the chopping'], ['75 words', 'Very roughly 100 tokens'], ['Longer text', 'Uses up more of the limit']],
          explain: 'You can now decode most "token limit" messages you\'ll see at work.' },
      ],
      cheat: {
        text: 'LLMs read **tokens**: words, parts of words and punctuation. Rough English guide: 100 tokens is about 75 words. `toyai` uses a made-up rule, so real counts differ.',
        say: '"AI tools measure text in tokens, which are roughly word-sized pieces. Long documents use up the limit."',
        code: c`
          from toyai import split_tokens, count_tokens

          text = "Our volunteers are fantastic!"
          print(split_tokens(text))
          print(count_tokens(text))
        `,
      },
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'llm1l3', title: 'Learning from text', emoji: '🏋️',
      steps: [
        { type: 'learn', title: 'How does it know what\'s likely?',
          text: 'Through [[training]]. The model sees a piece of text, guesses the next token, checks the real one, and nudges its [[parameter|internal numbers]] to guess better next time. Then it repeats that an enormous number of times.\n\nWhat it learned from is called its [[training-data|training data]].' },
        { type: 'learn', title: 'Train a tiny one yourself',
          text: 'This toy just counts which word follows which. It\'s called a [[bigram]] model.\n\n`odds("drink")` shows what it thinks comes after "drink".',
          simplified: 'a real LLM looks at everything in its context, not just one word, and learns far richer patterns than counts.',
          code: c`
            from toyai import NextWord

            model = NextWord("we drink tea we drink tea we drink coffee")
            print(model.odds("drink"))
          `, run: true },
        { type: 'predict', q: '`guess()` returns the most likely next word.',
          code: c`
            from toyai import NextWord
            model = NextWord("we drink tea we drink tea we drink coffee")
            print(model.guess("drink"))
          `, options: ['tea', 'coffee', 'None'], answer: 0,
          explain: '"tea" followed "drink" twice and "coffee" once, so "tea" wins.' },
        { type: 'code', q: 'What happens with a word it **never saw**? Print the model\'s guess for `"juice"`.',
          starter: c`
            from toyai import NextWord
            model = NextWord("we drink tea we drink tea we drink coffee")
          ` + '\n',
          solution: c`
            from toyai import NextWord
            model = NextWord("we drink tea we drink tea we drink coffee")
            print(model.guess("juice"))
          `,
          check: { output: 'None', contains: ['.guess('], notContains: ['print(None)', 'print("None")'] },
          hints: ['It works the same way as the last question, with a different word.', '`print(model.guess("juice"))`'],
          explain: 'Our toy gives up and says `None`. A real LLM rarely goes quiet. Unless it\'s been taught to say it\'s unsure, it may produce a **likely-sounding guess**.' },
        { type: 'learn', title: 'Training stops, the world doesn\'t',
          text: 'Training happens **before** you use the model. Its training data ends at some point, called the [[cutoff|knowledge cutoff]].\n\nChatting normally doesn\'t retrain the model on the spot. If it seems to remember you, the app is usually saving notes and adding them to the [[context]].',
          simplified: 'some services may use chats to train later versions. Check your workplace\'s settings and policy.' },
        { type: 'bucket', q: 'Could a model know this from training alone, or must you supply it?',
          buckets: ['🧠 From training', '📎 You supply it'],
          items: [
            { t: 'What a refund is', b: 0 },
            { t: 'Your shop\'s refund rules', b: 1 },
            { t: 'How a formal letter is laid out', b: 0 },
            { t: 'What was said in this morning\'s meeting', b: 1 },
            { t: 'Common interview questions', b: 0 },
            { t: 'Your team\'s leave balances', b: 1 },
          ],
          explain: 'Widely written-about things are probably in there. Private, local or brand-new things aren\'t, so paste them in (if your workplace allows it).' },
        { type: 'mcq', q: 'A model learned mostly from hotel reviews. What would you expect when it writes a legal letter?',
          options: ['It may be weak, because its training data had little like it', 'It\'ll be perfect, because writing is writing', 'It\'ll refuse to write anything'],
          answer: 0, explain: 'Models reflect their training data, including its gaps and slants.' },
      ],
      cheat: {
        text: '**Training** = guess the next token, check, adjust, repeat. It stops at a **knowledge cutoff**. Private or recent facts have to be put in the prompt.',
        say: '"It learned general patterns before we ever used it. It doesn\'t know our stuff unless we give it our stuff."',
        code: c`
          from toyai import NextWord

          model = NextWord("we drink tea we drink tea we drink coffee")
          print(model.odds("drink"))
          print(model.guess("drink"))
        `,
      },
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'llm1l4', title: 'Turning up the heat', emoji: '🌡️',
      steps: [
        { type: 'learn', title: 'Why answers change',
          text: 'Ask the same question twice and you may get different wording. That\'s because the next token is usually **picked with a bit of chance**, not always the top one.\n\n[[temperature|Temperature]] controls how much chance is involved.' },
        { type: 'slider', sim: 'temperature', q: 'Slide the temperature up and down and watch the chances change. Then tap **Write it 5 times** at a low and a high setting.',
          simplified: 'a real model scores many thousands of possible tokens, not five words.' },
        { type: 'slider', sim: 'temperature', start: 1.2, target: [0, 0.2], q: 'You want the **same safe answer** nearly every time. Get "sandwich" to at least **90%**.',
          explain: 'Low temperature sharpens the odds, so the favourite nearly always wins. That\'s steady, but it can feel samey.' },
        { type: 'mcq', q: 'If you turn the temperature right down, will the answers be **true**?',
          options: ['No. They\'ll be steadier, but a steady answer can still be wrong', 'Yes. Zero temperature means zero mistakes', 'Yes, but only for short answers'],
          answer: 0, explain: 'Temperature changes how **varied** the choices are, not what the model knows. If the favourite guess is wrong, you\'ll just get it more often.' },
        { type: 'bucket', q: 'Which setting would you start with?',
          buckets: ['🧊 Low', '🔥 Higher'],
          items: [
            { t: 'Pulling dates out of invoices', b: 0 },
            { t: 'Brainstorming festival themes', b: 1 },
            { t: 'Sorting support tickets into types', b: 0 },
            { t: 'Ten playful slogans for a café', b: 1 },
            { t: 'Filling in a standard form', b: 0 },
          ],
          explain: 'Low for consistent, structured jobs. Higher when you want variety. It\'s a starting point, so try it and see.' },
        { type: 'code', q: 'Our toy writer takes a `temperature` too. It\'s set to 2, which is wild. Change it to `0` so it always takes the top guess.',
          starter: c`
            from toyai import NextWord
            model = NextWord("the bus is late the bus is full the bus is late")
            print(model.write("the", 3, temperature=2, seed=5))
          `,
          solution: c`
            from toyai import NextWord
            model = NextWord("the bus is late the bus is full the bus is late")
            print(model.write("the", 3, temperature=0, seed=5))
          `,
          check: { output: 'the bus is late', py: c`assert 'temperature=0' in code.replace(' ', '') and 'temperature=0.' not in code.replace(' ', ''), "Set temperature to 0."` },
          hints: ['Find `temperature=2` on the last line.', 'Change it to `temperature=0`.'],
          explain: 'At 0 it always takes the most likely word: "late" beats "full" two to one.' },
        { type: 'learn', title: 'Good to know',
          text: 'Many everyday chat apps **don\'t show** a temperature setting. The maker has chosen one for you.\n\nYou can still steer with words: "Give me one standard answer" or "Give me ten very different ideas".\n\nAnd even at 0, some real systems can vary slightly from run to run.' },
      ],
      cheat: {
        text: '**Temperature** sets how adventurous the word choices are. Low = steady. High = varied. It doesn\'t make answers more truthful.',
        say: '"Low temperature for forms and facts, higher for brainstorming. It changes variety, not accuracy."',
        code: c`
          from toyai import NextWord

          model = NextWord("the bus is late the bus is full the bus is late")
          print(model.write("the", 3, temperature=0))
          print(model.write("the", 3, temperature=2, seed=7))
        `,
      },
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'llm1l5', title: 'The context window', emoji: '🪟',
      steps: [
        { type: 'learn', title: 'A desk, not a filing cabinet',
          text: 'The [[context-window|context window]] is the most text, in tokens, that a model can work with at once. Picture a desk: it can only use what\'s on the desk.\n\nYour question, the chat so far, pasted documents, hidden instructions (the [[system-prompt|system prompt]]) and usually the reply itself all share the space.' },
        { type: 'slider', sim: 'context', start: 20, target: [55, 55],
          q: 'This app keeps the **newest** messages that fit. Find the **smallest** window that still remembers Priya\'s allergy.',
          data: { messages: [
            { who: 'You', text: 'Hi, I\'m Priya. I run a bakery and I\'m allergic to nuts.', tokens: 15 },
            { who: 'AI', text: 'Nice to meet you, Priya! How can I help?', tokens: 10 },
            { who: 'You', text: 'Plan a staff lunch for 8 people.', tokens: 10 },
            { who: 'AI', text: 'How about wraps, salad and fruit?', tokens: 10 },
            { who: 'You', text: 'Great. Add a dessert I can eat too.', tokens: 10 },
          ] },
          simplified: 'token counts are rounded, windows are usually far bigger, and apps differ. Some summarise old messages, and others show an error.',
          explain: 'At 50 tokens the allergy falls off the desk, and the AI might happily suggest almond cake. Nothing warns you, so repeat the details that matter.' },
        { type: 'mcq', q: 'You pasted a very long report and the AI missed a point on page 2. What\'s a sensible next step?',
          options: ['Paste just the relevant pages and ask again', 'Assume page 2 has no useful information', 'Paste the whole report in twice'],
          answer: 0, explain: 'Even when everything fits, models can overlook details buried in long text. Less clutter usually helps.' },
        { type: 'code', q: 'Work out the space left for a document. Set `room` to the window **minus** the instructions **minus** the space saved for the reply, then print it.',
          starter: c`
            window = 8000
            instructions = 500
            reply = 1500
          ` + '\n',
          solution: c`
            window = 8000
            instructions = 500
            reply = 1500
            room = window - instructions - reply
            print(room)
          `,
          check: { output: '6000', py: c`
            assert ns.get('room') == 6000, "Store the answer in a variable called room."
            assert 'window' in code.split('room', 1)[1], "Work it out from window, instructions and reply."
          ` },
          hints: ['Start with `room = window - ...`', 'Subtract both `instructions` and `reply`.', '`room = window - instructions - reply`, then `print(room)`'],
          explain: 'Forgetting to leave room for the reply is a common reason long answers get cut off.' },
        { type: 'bucket', q: 'A long chat has gone off track. Which moves help?',
          buckets: ['👍 Helps', '👎 Doesn\'t'],
          items: [
            { t: 'Start a new chat with a short summary', b: 0 },
            { t: 'Repeat the key rules near your question', b: 0 },
            { t: 'Paste in extra files just in case', b: 1 },
            { t: 'Split the job into smaller parts', b: 0 },
            { t: 'Say "you should remember this"', b: 1 },
          ],
          explain: 'You\'re managing desk space: keep what matters, clear what doesn\'t.' },
        { type: 'mcq', q: 'What\'s the difference between **training** and **context**?',
          options: ['Training is what it learned earlier. Context is what it can see right now.', 'They\'re two names for the same thing', 'Context is permanent. Training is wiped after each chat.'],
          answer: 0, explain: 'Think of years of study versus the papers on the desk. You control the papers.' },
      ],
      cheat: {
        text: 'The **context window** is the desk: instructions + chat + documents + reply must all fit. If it isn\'t on the desk, the model can\'t use it.',
        say: '"It hasn\'t got a memory problem, it\'s got a small desk. Put the important page back on top."',
        code: c`
          window = 8000
          instructions = 500
          reply = 1500
          room = window - instructions - reply
          print(room, "tokens left for documents")
        `,
      },
    },
    // ------------------------------------------------------------------ 6
    {
      id: 'llm1l6', title: 'Boss: the town hall', emoji: '🏛️',
      steps: [
        { type: 'learn', title: 'Token Town needs you!',
          text: 'Your workplace is trying out an AI assistant, and everyone has questions. You\'re the friendly expert.\n\nUse everything from this world to help.' },
        { type: 'match', q: 'Warm up: match the term to how you\'d say it at work.',
          pairs: [['LLM', 'Predicts likely text'], ['Token', 'A bite-sized chunk of text'], ['Context window', 'The desk space'], ['Temperature', 'How adventurous it is'], ['Knowledge cutoff', 'Where its study stopped']],
          explain: 'Five terms, five plain phrases. That\'s most of the jargon in a typical AI meeting.' },
        { type: 'mcq', q: 'Dev from the museum says: *"It gave a different answer today, so it must have learned from me yesterday."* What\'s the most likely reason?',
          options: ['Chance in picking tokens, or different context', 'It retrained itself overnight', 'It forgot how to answer'],
          answer: 0, explain: 'The same question can take a different path each time. Chatting doesn\'t normally retrain it on the spot.' },
        { type: 'better', q: 'You need a reply to a guest who left an umbrella at your hotel. Which prompt gives the model what it needs?',
          options: ['Reply to the guest about the umbrella like we discussed last week.', 'Write a short, friendly reply to a hotel guest. We found their blue umbrella. They can collect it from reception before 6 pm on Friday, or we can post it.'],
          answer: 1, why: 'Yes! What makes it work?',
          reasons: ['It puts the facts in the context', 'It raises the temperature', 'It uses fewer tokens'], reason: 0,
          explain: 'In a new chat, "like we discussed last week" points at something that isn\'t on the desk. The better prompt puts every fact there.' },
        { type: 'fix', q: 'This helper should print `Too long` when a document needs more tokens than there\'s `room` for. It gets it backwards. Fix it.',
          starter: c`
            room = 6000
            document = 7500
            if document < room:
                print("Too long")
            else:
                print("It fits")
          `,
          solution: c`
            room = 6000
            document = 7500
            if document > room:
                print("Too long")
            else:
                print("It fits")
          `,
          check: { output: 'Too long', py: c`
            import io, contextlib
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                exec(code.replace('7500', '100'), {})
            assert buf.getvalue().strip() == 'It fits', "A small document should still print It fits."
          ` },
          hints: ['Say it out loud: "too long if the document is **bigger** than the room".', 'Swap `<` for `>`.'],
          explain: 'A small check like this can stop a long file being cut off without anyone noticing.' },
        { type: 'explain', q: 'A colleague asks: **"Why does the AI sound so sure when it\'s wrong?"** Explain it in two or three sentences.',
          starters: ['It works by predicting', 'Sounding confident', 'So before we use it, we should'],
          points: [
            { label: 'It predicts likely text', any: ['predict', 'likely', 'guess', 'next word', 'autocomplete', 'pattern'] },
            { label: 'Sounding right isn\'t the same as being right', any: ['sound', 'confiden', 'fluent', 'sure', 'true', 'fact'] },
            { label: 'Check the things that matter', any: ['check', 'verify', 'source', 'confirm', 'look up', 'double'] },
          ],
          model: 'It writes by predicting which words are likely to come next, and a wrong answer can sound just as natural as a right one. It has no built-in alarm that goes off when a fact is wrong. So use it for drafts and ideas, and check names, dates and numbers against a real source.' },
      ],
      cheat: {
        text: '**Token Town in one breath:** an LLM reads tokens, predicts the next one, and can only use its training plus what\'s in the context window.',
        say: '"Great at words, only sees what\'s in front of it, and always worth checking."',
      },
    },
  ],
};
