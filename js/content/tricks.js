import { c } from './util.js';

// Pet commands available from the start.
export const BASIC_TRICKS = [
  { name: 'say', call: 'pet.say("Hi!")', emoji: '💬', text: 'Says something in a speech bubble.' },
  { name: 'jump', call: 'pet.jump()', emoji: '⬆️', text: 'A happy hop.' },
  { name: 'spin', call: 'pet.spin()', emoji: '🌀', text: 'Spins all the way around.' },
  { name: 'dance', call: 'pet.dance()', emoji: '💃', text: 'Busts a move. Happiness +1.' },
  { name: 'wave', call: 'pet.wave()', emoji: '👋', text: 'Waves hello.' },
  { name: 'wiggle', call: 'pet.wiggle()', emoji: '〰️', text: 'A silly full-body wiggle.' },
  { name: 'roll', call: 'pet.roll()', emoji: '🔄', text: 'Rolls over. Energy −1.' },
  { name: 'sing', call: 'pet.sing("La la la")', emoji: '🎵', text: 'Sings whatever you give it.' },
  { name: 'eat', call: 'pet.eat("apple")', emoji: '🍎', text: 'Eats a food. Hunger −2.' },
  { name: 'play', call: 'pet.play("ball")', emoji: '⚽', text: 'Plays with a toy. Happiness +2.' },
  { name: 'sleep', call: 'pet.sleep()', emoji: '💤', text: 'Naps. Energy back to 10.' },
];

// Tricks unlocked by finishing each world. The bonus step is added to the end
// of the world's last lesson, so it is part of finishing that world.
export const TRICKS = [
  {
    name: 'chatter', demo: 'Look, I can talk one word at a time!', world: 'llm1', call: 'pet.chatter("Hello there")', emoji: '🗯️', text: 'Talks one word at a time, like an LLM.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.chatter()`!** Your pet now talks the way an LLM replies: one piece at a time. Make it chatter `"I guess one word at a time"`.',
      solution: c`pet.chatter("I guess one word at a time")`,
      check: { py: c`
        assert acts == ['chatter'], "Use pet.chatter() once."
        assert actions[0]['text'].strip().lower() == 'i guess one word at a time', 'Chatter exactly "I guess one word at a time"'
      ` },
      hints: ['It works like pet.say(), with the text in quotes inside the brackets.', 'pet.chatter("I guess one word at a time")'],
      explain: 'That typing effect in AI chat tools is often real: the text appears as each new token is chosen.',
    },
  },
  {
    name: 'factcheck', demo: 'Owls can read', world: 'llm2', call: 'pet.factcheck("Cats can fly")', emoji: '🔍', text: 'Gets out a magnifying glass to check a claim.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.factcheck()`!** The AI wrote three claims. Loop over them so your pet checks **only the ones with a number in them**.',
      starter: c`
        claims = ["We opened in 2009", "Our staff are lovely", "Parking fits 40 cars"]
        for claim in claims:
            has_number = any(ch.isdigit() for ch in claim)
      ` + '\n    ',
      solution: c`
        claims = ["We opened in 2009", "Our staff are lovely", "Parking fits 40 cars"]
        for claim in claims:
            has_number = any(ch.isdigit() for ch in claim)
            if has_number:
                pet.factcheck(claim)
      `,
      check: { py: c`
        assert acts and set(acts) == {'factcheck'}, "Use pet.factcheck(claim) inside the loop."
        assert [a['text'] for a in actions] == ["We opened in 2009", "Parking fits 40 cars"], "Check only the claims where has_number is True."
      ` },
      hints: ['Add `if has_number:` inside the loop.', 'Under it, indented again: `pet.factcheck(claim)`'],
      explain: 'Numbers, names, dates and quotes are the first things worth checking.',
    },
  },
  {
    name: 'act_as', demo: 'detective', world: 'prompt1', call: 'pet.act_as("chef")', emoji: '🎭', text: 'Plays a role, just like in a prompt.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.act_as()`!** Give your pet the role `"museum guide"`, then make it `say` a welcome to visitors.',
      solution: c`
        pet.act_as("museum guide")
        pet.say("Welcome! Follow me.")
      `,
      check: { py: c`
        assert acts == ['act_as', 'say'], "Use pet.act_as() first, then pet.say()."
        assert actions[0]['text'].lower() == 'museum guide', 'Use the role "museum guide".'
        assert len(actions[1]['text']) > 3, "Give your pet something to say."
      ` },
      hints: ['`pet.act_as("museum guide")`', 'Then `pet.say("Welcome!")` on the next line.'],
      explain: 'A role changes the voice and focus. It doesn\'t make your pet (or an AI) a qualified expert.',
    },
  },
  {
    name: 'tick', demo: 'Learned a new trick', world: 'prompt2', call: 'pet.tick("Step 1")', emoji: '✅', text: 'Ticks a job off the list.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.tick()`!** Loop over `steps` so your pet ticks off each part of the job in order.',
      starter: 'steps = ["Outline", "Draft", "Check"]\n',
      solution: c`
        steps = ["Outline", "Draft", "Check"]
        for step in steps:
            pet.tick(step)
      `,
      check: { py: c`
        assert [(a['a'], a.get('text')) for a in actions] == [('tick', 'Outline'), ('tick', 'Draft'), ('tick', 'Check')], "Tick each step once, in order."
      `, contains: ['for '] },
      hints: ['`for step in steps:`', 'Inside the loop: `pet.tick(step)`'],
      explain: 'Small steps, checked one at a time. That\'s this whole world in three ticks.',
    },
  },
  {
    name: 'look_up', demo: 'where naps are best', world: 'rag1', call: 'pet.look_up("opening hours")', emoji: '📖', text: 'Opens a book before answering.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.look_up()`!** Your pet should look up `question` first, **then** `say` the note.',
      starter: 'question = "Are dogs allowed?"\nnote = "Dogs are welcome in the garden"\n',
      solution: c`
        question = "Are dogs allowed?"
        note = "Dogs are welcome in the garden"
        pet.look_up(question)
        pet.say(note)
      `,
      check: { py: c`
        assert acts == ['look_up', 'say'], "Look up first, then say the note."
        assert actions[0]['text'] == "Are dogs allowed?", "Look up the question variable."
        assert actions[1]['text'] == "Dogs are welcome in the garden", "Say the note variable."
      ` },
      hints: ['`pet.look_up(question)`', 'Then `pet.say(note)` on the next line.'],
      explain: 'Look it up, then answer. That\'s RAG in two lines.',
    },
  },
  {
    name: 'cite', demo: 'Naps are good', world: 'rag2', call: 'pet.cite("Naps are good", "Pet handbook")', emoji: '🔖', text: 'Says where a fact came from.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.cite()`!** It takes a claim and a source. Loop over `facts` so your pet cites each one.',
      starter: 'facts = {"Open at 9": "Door sign", "Dogs welcome": "Garden guide"}\n',
      solution: c`
        facts = {"Open at 9": "Door sign", "Dogs welcome": "Garden guide"}
        for claim, source in facts.items():
            pet.cite(claim, source)
      `,
      check: { py: c`
        assert acts == ['cite', 'cite'], "Cite each fact once."
        assert [a['text'] for a in actions] == ["Open at 9 [Door sign]", "Dogs welcome [Garden guide]"], "Give the claim first, then its source."
      `, contains: ['for '] },
      hints: ['`for claim, source in facts.items():`', 'Inside the loop: `pet.cite(claim, source)`'],
      explain: 'Now anyone can go and check. That\'s the whole point of a citation.',
    },
  },
  {
    name: 'use_tool', demo: 'tiny hammer', world: 'agent1', call: 'pet.use_tool("calendar")', emoji: '🔧', text: 'Picks up a tool and uses it.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.use_tool()`!** Work through `plan`. Stop the loop when you reach `"finish"`, without using it as a tool.',
      starter: 'plan = ["calendar", "email", "finish", "email"]\n',
      solution: c`
        plan = ["calendar", "email", "finish", "email"]
        for tool in plan:
            if tool == "finish":
                break
            pet.use_tool(tool)
      `,
      check: { py: c`
        assert acts and set(acts) == {'use_tool'}, "Use pet.use_tool(tool) inside the loop."
        assert [a['text'] for a in actions] == ["calendar", "email"], "Use calendar, then email, then stop at finish."
      `, contains: ['for '] },
      hints: ['Inside the loop, check `if tool == "finish":` and then `break`.', 'After the `if`, call `pet.use_tool(tool)`.'],
      explain: 'Using tools is half of being an agent. Knowing when to stop is the other half.',
    },
  },
  {
    name: 'ask_first', demo: 'have a treat', world: 'agent2', call: 'pet.ask_first("send the email")', emoji: '✋', text: 'Asks before doing something important.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.ask_first()`!** For each action, `ask_first` if it\'s in `risky`. Otherwise use `pet.tick(action)`.',
      starter: 'risky = ["send email", "delete file"]\nactions_to_do = ["read file", "send email"]\n',
      solution: c`
        risky = ["send email", "delete file"]
        actions_to_do = ["read file", "send email"]
        for action in actions_to_do:
            if action in risky:
                pet.ask_first(action)
            else:
                pet.tick(action)
      `,
      check: { py: c`
        assert [(a['a'], a['text']) for a in actions] == [('tick', 'read file'), ('ask_first', 'send email')], "Tick 'read file', and ask first about 'send email'."
      `, contains: ['risky', 'for '] },
      hints: ['Loop over `actions_to_do`, then check `if action in risky:`', 'Use `pet.ask_first(action)` under the `if`, and `pet.tick(action)` under `else:`.'],
      explain: 'A very well-behaved agent: quick with the harmless jobs, polite about the risky ones.',
    },
  },
  {
    name: 'predict', demo: 'someone is about to pat me', world: 'ml1', call: 'pet.predict("rain")', emoji: '🔮', text: 'Looks for a pattern and makes a guess.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.predict()`!** Your pet has learned a pattern: more than **3** visits a week means `"stays"`, otherwise `"leaves"`. Predict for each member.',
      starter: 'visits = [5, 1]\n',
      solution: c`
        visits = [5, 1]
        for v in visits:
            if v > 3:
                pet.predict("stays")
            else:
                pet.predict("leaves")
      `,
      check: { py: c`
        assert [(a['a'], a['text']) for a in actions] == [('predict', 'stays'), ('predict', 'leaves')], "Predict stays for 5 visits, then leaves for 1 visit."
      `, contains: ['for '] },
      hints: ['Loop over `visits`, then check `if v > 3:`', 'Use `pet.predict("stays")` under the `if`, and `pet.predict("leaves")` under `else:`'],
      explain: 'You chose the 3. In machine learning, the computer finds that number from examples.',
    },
  },
  {
    name: 'score', demo: 'Best pet', world: 'ml2', call: 'pet.score(9, 10)', emoji: '📊', text: 'Holds up an honest score card.',
    step: {
      type: 'pet',
      q: '🎁 **New trick unlocked: `pet.score()`!** It takes how many were right, then the total. Count the matches between `actual` and `guess`, and show the score.',
      starter: 'actual = ["cat", "dog", "cat", "owl"]\nguess = ["cat", "dog", "dog", "owl"]\n',
      solution: c`
        actual = ["cat", "dog", "cat", "owl"]
        guess = ["cat", "dog", "dog", "owl"]
        right = sum(a == g for a, g in zip(actual, guess))
        pet.score(right, len(actual))
      `,
      check: { py: c`
        assert [(a['a'], a['text']) for a in actions] == [('score', '3 out of 4')], "Show 3 right out of 4 with pet.score()."
      `, contains: ['guess', 'pet.score('] },
      hints: ['`zip(actual, guess)` walks through both lists together.', '`right = sum(a == g for a, g in zip(actual, guess))`', 'Then `pet.score(right, len(actual))`'],
      explain: 'Three out of four, shown honestly. You\'ve finished the last world of AI Pet Quest!',
    },
  },
];
