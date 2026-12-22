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
];
