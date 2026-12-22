import { c } from './util.js';

export default {
  id: 'agent1', subject: 'agent', title: 'Toolbox Town', emoji: '🧰', color: '#92400e',
  blurb: 'The agent loop, tools, memory and knowing when to stop.',
  lessons: [
    // ------------------------------------------------------------------ 1
    {
      id: 'agent1l1', title: 'From chat to action', emoji: '🚀',
      steps: [
        { type: 'learn', title: 'Talking versus doing',
          text: 'A chatbot **tells** you how to book a table. An [[agent|AI agent]] can **book it**.\n\nAn agent is an LLM in a loop with some tools. It gets a goal, picks an action, looks at what happened, then picks the next one.',
          simplified: 'people use the word "agent" loosely. In this app it means the AI **chooses its own next step**.' },
        { type: 'diagram', title: 'The agent loop', text: 'Goal: "Find a table for 4 on Friday."',
          nodes: [
            { emoji: '🎯', label: 'Goal', text: 'A person says what they want.' },
            { emoji: '🤔', label: 'Decide', text: 'The LLM picks a next step: "I should check Friday\'s tables."' },
            { emoji: '🔧', label: 'Act', text: 'The software runs that tool and gets a result: "6 seats free".' },
            { emoji: '👀', label: 'Look', text: 'The result goes back into the context. Is the goal met yet?' },
          ],
          loop: 'Not finished? Back to Decide. Finished? Stop and report.' },
        { type: 'bucket', q: 'Is this a plain chatbot reply, or an agent at work?',
          buckets: ['💬 Chat', '🤖 Agent'],
          items: [
            { t: 'Explains how to fix a puncture', b: 0 },
            { t: 'Checks stock, sees none, then tries another supplier', b: 1 },
            { t: 'Suggests a name for a kitten', b: 0 },
            { t: 'Reads a test error, edits the code, runs the test again', b: 1 },
          ],
          explain: 'Look for the loop: act, see what happened, choose what\'s next.' },
        { type: 'learn', title: 'Agent or workflow?',
          text: 'In a [[workflow]], **people** fix the steps ahead of time: read the form, sort it, send a receipt. An LLM might do one of the steps.\n\nIn an agent, the **AI** picks the steps.\n\nWorkflows are more predictable. Agents handle surprises better, but can wander.' },
        { type: 'bucket', q: 'Which would you choose?',
          buckets: ['🛤️ Workflow', '🤖 Agent'],
          items: [
            { t: 'Every invoice gets the same 4 steps', b: 0 },
            { t: 'Track down why a website is slow', b: 1 },
            { t: 'Send a receipt after each donation', b: 0 },
            { t: 'Research five venues and follow up what you find', b: 1 },
          ],
          explain: 'If you can write the steps down in advance, use a workflow. It\'s usually cheaper, faster and easier to test.' },
        { type: 'mcq', q: 'A team wants an agent to add up timesheets the same way each week. Your advice?',
          options: ['Use a spreadsheet or a simple script', 'Use the most capable agent possible', 'Use three agents that vote'],
          answer: 0, explain: 'The best tool is the simplest one that does the job. That\'s often not an agent.' },
      ],
      cheat: {
        text: 'An **agent** is an LLM in a loop with tools: decide, act, look, repeat. If you know the steps in advance, a **workflow** is usually better.',
        say: '"A chatbot tells you how. An agent has a go at doing it."',
      },
    },
    // ------------------------------------------------------------------ 2
    {
      id: 'agent1l2', title: 'Open the toolbox', emoji: '🔧',
      steps: [
        { type: 'learn', title: 'What\'s a tool?',
          text: 'A [[tool]] is something the AI is allowed to use: a search, a calculator, a calendar.\n\nHere\'s the key bit: **the LLM doesn\'t run it**. It writes a request like "use `check_weather` with Hobart". Your **software** runs it and hands back the result.' },
        { type: 'order', prose: true, runnable: false, q: 'What happens in one tool call?',
          lines: ['The LLM sees a list of tools', 'It asks for one by name, with an input', 'The software checks the request', 'The software runs the tool', 'The result goes back to the LLM'],
          explain: 'That middle step, checking the request, is where safety rules live.' },
        { type: 'code', q: 'Tools are often just functions. Run the one the AI asked for: look it up in `tools`, then call it with the input.',
          starter: c`
            def shout(text):
                return text.upper()

            tools = {"shout": shout, "length": len}
            request = {"tool": "shout", "input": "hello"}
            result = "?"
            print(result)
          `,
          solution: c`
            def shout(text):
                return text.upper()

            tools = {"shout": shout, "length": len}
            request = {"tool": "shout", "input": "hello"}
            result = tools[request["tool"]](request["input"])
            print(result)
          `,
          check: { output: 'HELLO', contains: ['tools[', 'request['] },
          hints: ['`tools[request["tool"]]` gives you the function.', 'Then call it: `tools[request["tool"]](request["input"])`'],
          explain: 'That one line sits at the heart of most agents. Try changing the request to `"length"`.' },
        { type: 'better', q: 'The AI picks tools by reading their descriptions. Which one is better?',
          options: ['lookup: gets data', 'find_booking: Finds one booking by its reference, such as "HB-204". Returns the name, date and party size. Doesn\'t change anything.'],
          answer: 1, reasons: ['It says what it needs, what it returns and that it\'s safe', 'Longer names run faster', 'It includes a number'], reason: 0,
          explain: 'A tool description is really a prompt. If a new colleague couldn\'t use the tool from it, the AI will struggle too.' },
        { type: 'match', q: 'LLMs are weak at some things. Which tool helps?',
          pairs: [['Exact sums', 'Calculator or code'], ['Today\'s information', 'Search'], ['Your team\'s rules', 'Document lookup (RAG)'], ['Free time next week', 'Calendar']],
          explain: 'Good tools cover the model\'s weak spots.' },
        { type: 'mcq', q: 'You could give the agent 60 tools or the 5 it needs. Which is usually better?',
          options: ['The 5 it needs', 'All 60, just in case', 'None, so it has to think harder'],
          answer: 0, explain: 'Every extra tool is another way to choose wrongly, and more to keep safe.' },
      ],
      cheat: {
        text: 'The LLM **asks** for a tool, your software **runs** it. Give each tool a clear name, input, output and warning. Fewer is better.',
        say: '"The AI writes the request. Our system decides whether to run it."',
        code: c`
          tools = {"shout": str.upper, "length": len}
          request = {"tool": "length", "input": "hello"}
          print(tools[request["tool"]](request["input"]))
        `,
      },
    },
    // ------------------------------------------------------------------ 3
    {
      id: 'agent1l3', title: 'Round and round', emoji: '🔁',
      steps: [
        { type: 'learn', title: 'Meet the pretend decider',
          text: '`pretend_decide(goal, seen)` plays the LLM in a table-booking agent. `seen` is what\'s happened so far.\n\nIt\'s **scripted**, so it always makes the same choices. Run it: with nothing seen yet, what does it want to do?',
          code: c`
            from toyai import pretend_decide

            goal = "Book 4 seats on Friday"
            print(pretend_decide(goal, []))
          `, run: true },
        { type: 'predict', q: 'It checked the tables, and there are 6 seats. Which tool does it ask for now?',
          code: c`
            from toyai import pretend_decide

            goal = "Book 4 seats on Friday"
            seen = [("check_tables", 6)]
            print(pretend_decide(goal, seen)["tool"])
          `,
          options: ['book_table', 'check_tables', 'finish'], answer: 0,
          explain: 'Same goal, but the new information led to a new decision.' },
        { type: 'predict', q: 'And if there were only 2 seats free?',
          code: c`
            from toyai import pretend_decide

            goal = "Book 4 seats on Friday"
            seen = [("check_tables", 2)]
            print(pretend_decide(goal, seen)["tool"])
          `,
          options: ['finish', 'book_table', 'check_tables'], answer: 0,
          explain: 'Two seats aren\'t enough for four people, so it stops and reports back. That\'s what the "look" step is for.' },
        { type: 'code', q: 'Close the loop! After running the tool, add `(move["tool"], result)` to `seen` so the agent knows what happened.',
          starter: c`
            from toyai import pretend_decide

            results = {"check_tables": 6, "book_table": "booked"}
            seen = []
            for turn in range(5):
                move = pretend_decide("Book 4 seats on Friday", seen)
                print(move["tool"])
                if move["tool"] == "finish":
                    break
                result = results[move["tool"]]
          `,
          solution: c`
            from toyai import pretend_decide

            results = {"check_tables": 6, "book_table": "booked"}
            seen = []
            for turn in range(5):
                move = pretend_decide("Book 4 seats on Friday", seen)
                print(move["tool"])
                if move["tool"] == "finish":
                    break
                result = results[move["tool"]]
                seen.append((move["tool"], result))
          `,
          check: { output: 'check_tables\nbook_table\nfinish', contains: ['seen.append('] },
          hints: ['Add one line at the end of the loop, lined up with `result`.', '`seen.append((move["tool"], result))`', 'Note the double brackets: you\'re adding one pair.'],
          explain: 'Decide, act, look, repeat. You\'ve just built an agent loop.' },
        { type: 'mcq', q: 'Before you added that line, the agent checked the tables five times. Why?',
          options: ['It never saw the result, so each turn looked like the first', 'It enjoys checking', 'Friday was full'],
          answer: 0, explain: 'The model only knows what\'s in its [[context]]. If results don\'t go back in, it\'s stuck at the start.' },
        { type: 'order', runnable: false, q: 'Put the loop in order.',
          lines: ['move = decide(goal, seen)', 'if move["tool"] == "finish": stop', 'result = run_tool(move)', 'seen.append(result)'],
          explain: 'Decide, check for the end, act, remember. Then go again.' },
      ],
      cheat: {
        text: 'The **agent loop**: decide, act, add the result to the context, and go again until it chooses to finish.',
        say: '"It takes a step, looks at what happened, then decides what to do next."',
        code: c`
          from toyai import pretend_decide

          results = {"check_tables": 6, "book_table": "booked"}
          seen = []
          for turn in range(5):
              move = pretend_decide("Book 4 seats on Friday", seen)
              print(move)
              if move["tool"] == "finish":
                  break
              seen.append((move["tool"], results[move["tool"]]))
        `,
      },
    },
    // ------------------------------------------------------------------ 4
    {
      id: 'agent1l4', title: 'Notes to self', emoji: '🗒️',
      steps: [
        { type: 'learn', title: 'It doesn\'t remember you',
          text: 'By itself, an LLM keeps nothing between chats. When an app "remembers" that you\'re vegetarian, it **saved a note** and put it back into the [[context]].\n\nThat\'s [[memory|agent memory]]: a notebook, not a brain.' },
        { type: 'bucket', q: 'Which kind of memory fits?',
          buckets: ['📝 This job only', '📒 Keep for next time'],
          items: [
            { t: 'The search results from two steps ago', b: 0 },
            { t: 'This client always wants invoices as PDFs', b: 1 },
            { t: 'Which files it\'s already checked today', b: 0 },
            { t: 'Our team writes dates as day/month/year', b: 1 },
          ],
          explain: 'Short-term notes live in the context window. Long-term notes are saved somewhere, then looked up when needed.' },
        { type: 'code', q: 'Save a note for next time. Add the key `"seat"` with the value `"window"` to `memory`, so the greeting works.',
          starter: c`
            memory = {"name": "Bo"}

            print(f"Hi {memory['name']}, a {memory.get('seat', '???')} seat again?")
          `,
          solution: c`
            memory = {"name": "Bo"}
            memory["seat"] = "window"
            print(f"Hi {memory['name']}, a {memory.get('seat', '???')} seat again?")
          `,
          check: { output: 'Hi Bo, a window seat again?', py: c`assert ns.get('memory', {}).get('seat') == 'window', 'Save "window" in memory under the key "seat".'` },
          hints: ['Add to a dictionary with square brackets.', '`memory["seat"] = "window"`'],
          explain: 'No magic: something was written down, then read back.' },
        { type: 'learn', title: 'Long jobs fill up',
          text: 'Each step adds more to the context. After dozens of steps, the window fills up or the important bits get buried.\n\nCommon fixes: **summarise** the story so far, keep a **to-do list** outside the chat, and drop results that are no longer needed.' },
        { type: 'better', q: 'The context is nearly full. Which summary should the agent keep?',
          options: ['Did lots of work on venues. Going well.', 'Goal: hall for 80 on 12 May. Checked: Pier Hall (too small), Elm Hall (free, needs deposit). Next: ask Elm Hall about parking.'],
          answer: 1, reasons: ['It keeps the goal, the findings and the next step', 'It mentions more halls', 'Shorter notes are always worse'], reason: 0,
          explain: 'A good handover note works for AI just as it does for the next person on shift.' },
        { type: 'mcq', q: 'An agent saves a wrong note: "This customer is allergic to nuts" (they aren\'t). What could happen?',
          options: ['The mistake comes back in every future chat until someone fixes it', 'It corrects itself overnight', 'Nothing, notes don\'t affect answers'],
          answer: 0, explain: 'So let people **see, edit and delete** what\'s remembered, and be careful about saving anything personal.' },
      ],
      cheat: {
        text: 'Agent **memory** is saved notes put back into the context. Summarise long jobs, and let people see and delete what\'s stored.',
        say: '"It isn\'t remembering you. It\'s reading its notes about you."',
        code: c`
          memory = {"name": "Bo"}
          memory["seat"] = "window"
          print(memory)
        `,
      },
    },
    // ------------------------------------------------------------------ 5
    {
      id: 'agent1l5', title: 'Know when to stop', emoji: '🛑',
      steps: [
        { type: 'learn', title: 'The agent that wouldn\'t quit',
          text: 'Loops are powerful and a bit dangerous. An agent can retry the same broken thing forever, using up time and money.\n\nSo decide **before** you start: What does "done" look like? When should it give up? When should it ask for help?' },
        { type: 'predict', q: 'The tables tool is broken and always says "error". How many times does it try?',
          code: c`
            from toyai import pretend_decide

            seen = []
            tries = 0
            while tries < 3:
                move = pretend_decide("Book 4 seats on Friday", seen)
                seen.append((move["tool"], "error"))
                tries = tries + 1
            print(tries)
          `,
          options: ['3', '1', 'Error'], answer: 0,
          explain: 'It would happily have gone on forever. Only the [[step-limit]] stopped it.' },
        { type: 'better', q: 'Which goal gives an agent a clear finish line?',
          options: ['Improve our events page.', 'Find every past event on our events page and list them with their dates. Stop when you\'ve checked the whole page, or after 15 steps.'],
          answer: 1, reasons: ['You can tell when it\'s done, and there\'s a limit', 'It sounds more ambitious', 'It uses the number 15'], reason: 0,
          explain: '"Improve" never ends. "List every past event" does.' },
        { type: 'code', q: 'Spot a stuck agent. If the last **two** entries in `seen` are the same, print `Stuck! Ask a person`.',
          starter: c`
            seen = [("search", "ok"), ("email", "error"), ("email", "error")]
          ` + '\n',
          solution: c`
            seen = [("search", "ok"), ("email", "error"), ("email", "error")]
            if seen[-1] == seen[-2]:
                print("Stuck! Ask a person")
          `,
          check: { output: 'Stuck! Ask a person', contains: ['if '], py: c`
            import io, contextlib
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                exec(code.replace('("search", "ok"), ("email", "error"), ("email", "error")', '("search", "ok"), ("email", "sent")'), {})
            assert buf.getvalue().strip() == '', "Only print when the last two entries match."
          ` },
          hints: ['`seen[-1]` is the last item. `seen[-2]` is the one before it.', '`if seen[-1] == seen[-2]:`'],
          explain: 'Repeating the same action with the same result is a classic sign of being stuck.' },
        { type: 'bucket', q: 'What should the agent do next?',
          buckets: ['🔁 Try again', '✋ Stop and ask'],
          items: [
            { t: 'The website was busy for a second', b: 0 },
            { t: 'Two customers have the same name', b: 1 },
            { t: 'It\'s failed the same way 3 times', b: 1 },
            { t: 'The search had a typo in it', b: 0 },
            { t: 'The job costs more than the budget', b: 1 },
          ],
          explain: 'Small hiccups deserve a retry. Real uncertainty deserves a person.' },
        { type: 'mcq', q: 'The agent says "All done! I emailed all 12 suppliers." What\'s the best check?',
          options: ['Look in the sent folder', 'Ask it "Are you sure?"', 'Trust it, since it sounds certain'],
          answer: 0, explain: 'Check the **result in the real world**, not the agent\'s description of it.' },
      ],
      cheat: {
        text: 'Set a clear **finish line**, a **step limit**, and a rule for when to **ask a person**. Check results, not reports.',
        say: '"Before we start it, let\'s agree on what makes it stop."',
        code: c`
          seen = [("email", "error"), ("email", "error")]
          if seen[-1] == seen[-2]:
              print("Stuck! Ask a person")
        `,
      },
    },
    // ------------------------------------------------------------------ 6
    {
      id: 'agent1l6', title: 'Boss: the town fair', emoji: '🎡',
      steps: [
        { type: 'learn', title: 'Too many jobs, one mayor',
          text: 'Toolbox Town\'s fair is in three weeks. The mayor wants "an AI agent to sort it all out".\n\nShow them what an agent can do, what it needs, and where a simple checklist would win.' },
        { type: 'bucket', q: 'Sort the mayor\'s jobs.',
          buckets: ['🛤️ Fixed steps', '🤖 Agent could help', '🧑 Person decides'],
          items: [
            { t: 'Send each stallholder a receipt', b: 0 },
            { t: 'Look into why three stallholders haven\'t replied', b: 1 },
            { t: 'Cancel the fair because of a storm warning', b: 2 },
            { t: 'Compare tent hire options and chase missing details', b: 1 },
            { t: 'Print the same badge for every helper', b: 0 },
          ],
          explain: 'Most real projects are a mix of all three.' },
        { type: 'match', q: 'What went wrong? Match it to the missing piece.',
          pairs: [['Checked the weather 40 times', 'Step limit'], ['Forgot the budget halfway through', 'Notes or memory'], ['Picked the wrong tool', 'Clear tool description'], ['Never said it was finished', 'A clear finish line']],
          explain: 'None of these needs a "smarter AI". They need better design.' },
        { type: 'code', q: 'The agent may ask for a tool that doesn\'t exist. If `request` isn\'t in `tools`, print `No such tool`. Otherwise print `Running`.',
          starter: c`
            tools = ["check_weather", "find_tents"]
            request = "launch_fireworks"
          ` + '\n',
          solution: c`
            tools = ["check_weather", "find_tents"]
            request = "launch_fireworks"
            if request in tools:
                print("Running")
            else:
                print("No such tool")
          `,
          check: { output: 'No such tool', contains: ['request'], py: c`
            import io, contextlib
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                exec(code.replace('"launch_fireworks"', '"find_tents"'), {})
            assert buf.getvalue().strip() == "Running", "A tool from the list should print Running."
          ` },
          hints: ['`if request in tools:`', '`print("Running")`, then `else:` and `print("No such tool")`'],
          explain: 'Models sometimes invent tools. Your software should always check, then tell the agent so it can try something else.' },
        { type: 'order', prose: true, runnable: false, q: 'Plan the mayor\'s first agent.',
          lines: ['Pick one small, low-risk job', 'Write down what "done" means', 'Give it only the tools it needs', 'Try it on practice data', 'Let it help with the real fair, with someone watching'],
          explain: 'Start small and earn trust. The next world covers how to keep it safe.' },
        { type: 'explain', q: 'The mayor asks: **"So what IS an AI agent?"**',
          starters: ['It\'s an AI that', 'It works in a loop:', 'It needs'],
          points: [
            { label: 'It takes actions, not just chats', any: ['action', 'does', 'do things', 'doing', 'act'] },
            { label: 'It loops: step, look, decide', any: ['loop', 'step', 'again', 'next'] },
            { label: 'It needs tools and limits', any: ['tool', 'limit', 'stop', 'finish'] },
          ],
          model: 'It\'s an AI that can take actions, not just chat. It works in a loop: it takes a step, looks at what happened, and decides what to do next. It needs the right tools, a clear finish line and a limit on how long it keeps trying. For jobs with fixed steps, a simple checklist is still the better choice.' },
      ],
      cheat: {
        text: '**Town checklist:** does it really need an agent? Then: clear goal, few tools, good notes, a finish line and a limit.',
        say: '"Start with the simplest thing that works, and add an agent only where the steps can\'t be planned."',
      },
    },
  ],
};
