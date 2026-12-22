// Tries the rough prompt checks against phrasings people really use.
// Run: node tools/prompt-check.test.mjs
import { checkPrompt, RULES } from '../js/prompt-check.js';

const YES = {
  role: ['You are a patient trainer.', 'You\'re an experienced editor', 'Act as a sceptical customer', 'Imagine you are a tour guide', 'Pretend to be a chef', 'As a friendly HR adviser, explain', 'Take the role of a coach'],
  task: ['Write a note', 'Summarize this', 'Make a list of ideas', 'Tell members the pool is shut', 'Help me plan a day', 'Can you draft an email', 'Shorten this', 'Answer the question', 'Plan a picnic', 'Give me ideas', 'Pull out the dates', 'What are the holiday hours?'],
  context: ['Write a notice about our bake sale because we need money for new library books', 'Explain leave rules. This is for new staff who started last week at the clinic', 'Our pool closes Monday for repairs so please write a message telling members where to go'],
  audience: ['for new staff', 'for [my manager], who missed it', 'to our volunteers', 'for customers', 'for my manager', 'explain to a 10-year-old', 'to parents of the kids in our club', 'aimed at first-time visitors', 'for people who have never cooked', 'write to our neighbours', 'The audience is retirees', 'for kids'],
  format: ['in bullet points', 'as a table', '3 short paragraphs', 'a numbered list', 'as an email', 'in one sentence', 'dot points please', 'a checklist', 'Give me a list', 'as a text message', 'write a letter'],
  constraints: ['under 100 words', 'no more than 3', 'max 50 words', 'Don\'t use jargon', 'keep it short', 'no jargon', 'Only cover Saturday', '3 bullet points', 'limit it to 80 words', 'within 60 words', 'about 100 words', 'Avoid clichés', 'Use one paragraph'],
  tone: ['friendly tone', 'in plain English', 'Keep it warm', 'sound professional', 'make it fun', 'use simple words', 'be kind', 'cheerful', 'casual style', 'serious but caring'],
  examples: ['For example: "Hi"', 'e.g. this', 'Here\'s an example', 'like this: Hello', 'such as roses', 'Examples: a, b', 'Here is one we liked'],
  unsure: ['If you\'re not sure, say so', 'If a name or date isn\'t in the notes, write "not stated"', 'If it is missing, tell me', 'Don\'t guess', 'If you don\'t know, ask me', 'If something is unclear, ask first', 'Say "not listed" if a day is missing', 'If you can\'t find it, leave it blank', 'do not make anything up', 'If there isn\'t a date, say none'],
  source: ['Use only the notes below', 'Only use the ingredients listed', 'based on the text', 'from the attached policy', 'Stick to the notes', 'Using the handbook below', 'according to the document', 'Just use what I\'ve pasted'],
};
const NO = {
  role: ['Write a note to staff', 'You are late', 'Tell me if you are able to help'],
  task: ['Bake sale stuff', 'parking'],
  context: ['Write an email', 'Bake sale stuff', 'List ideas for lunch'],
  audience: ['Write a safety notice.', 'Explain the coffee machine', 'Thanks for the help', 'Write for an hour'],
  format: ['Tell me about parking', 'Write something about the pool'],
  constraints: ['Write about our parking rules', 'Explain the menu'],
  tone: ['Explain how to use the coffee machine.', 'Write a report on sales'],
  examples: ['Write subject lines for our newsletter', 'I like roses'],
  unsure: ['List the allergens in each dish', 'If both, choose fault', 'If it rains, move it inside', 'Write a history of our museum'],
  source: ['Write a history of our museum with dates', 'List ideas'],
};
let bad = 0;
const run = (set, want) => { for (const [id, list] of Object.entries(set)) for (const t of list) if (checkPrompt(t, [id])[0].ok !== want) { bad++; console.log(`${id}: expected ${want ? 'a tick' : 'no tick'} for ${JSON.stringify(t)}`); } };
run(YES, true);
run(NO, false);
for (const id of Object.keys(RULES)) if (!YES[id] || !NO[id]) { bad++; console.log(`no phrases for ${id}`); }
console.log(bad ? `✗ ${bad} phrasing(s) misjudged` : '✓ Prompt checks judged every phrase as expected');
process.exit(bad ? 1 : 0);
