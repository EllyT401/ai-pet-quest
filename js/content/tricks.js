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
    name: 'chatter', world: 'llm1', call: 'pet.chatter("Hello there")', emoji: '🗯️', text: 'Talks one word at a time, like an LLM.',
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
];
