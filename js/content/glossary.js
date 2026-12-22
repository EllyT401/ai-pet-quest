// Jargon buster. Use [[id]] or [[id|words to show]] in lesson text to link a term.
// Keep each entry to one or two plain sentences, true for AI in general (no products).
export const TERMS = {
  ai: { term: 'AI', text: 'A broad label for software that does things we\'d usually call smart, like understanding text or spotting patterns.' },
  llm: { term: 'LLM', text: 'Large language model. Software trained on huge amounts of text to predict what comes next, which lets it write, summarise and answer.', eg: 'The engine behind most AI chat tools.' },
  model: { term: 'Model', text: 'The trained part of an AI system: a big set of numbers that turns an input into a prediction.' },
  token: { term: 'Token', text: 'A small chunk of text, often a word or part of a word. LLMs read and write in tokens.', eg: '"unbelievable" might be split into "un", "believ" and "able".' },
  tokeniser: { term: 'Tokeniser', text: 'The tool that chops text into tokens. Different models use different tokenisers, so counts vary.' },
  training: { term: 'Training', text: 'The stage where a model learns patterns by adjusting its numbers to make better predictions on lots of examples.' },
  'training-data': { term: 'Training data', text: 'The examples a model learned from. Gaps or slants in the data show up in the model.' },
  cutoff: { term: 'Knowledge cutoff', text: 'The point where a model\'s training data ends. It won\'t know about later events unless you tell it or it can look them up.' },
  parameter: { term: 'Parameters', text: 'The numbers inside a model that get adjusted during training. Large models have billions.' },
  prompt: { term: 'Prompt', text: 'What you send to the model: your question or instructions, plus any text you include.' },
  probability: { term: 'Probability', text: 'How likely something is, from 0% (never) to 100% (certain).' },
  temperature: { term: 'Temperature', text: 'A setting for how adventurous the word choices are. Low is steady and predictable. High is more varied and riskier.' },
  context: { term: 'Context', text: 'Everything the model can see while it writes: instructions, the chat so far, and any text you\'ve added.' },
  'context-window': { term: 'Context window', text: 'The most tokens a model can handle at once, usually counting both what goes in and what comes out.' },
  hallucination: { term: 'Hallucination', text: 'When an AI states something false or made up as if it were true. It often sounds just as confident as a correct answer.' },
  'system-prompt': { term: 'System prompt', text: 'Standing instructions the app\'s maker gives the model before your chat begins. You usually don\'t see them.' },
  bigram: { term: 'Bigram model', text: 'A very simple language model that looks at just one word to guess the next.' },
  inference: { term: 'Inference', text: 'Using a trained model to get an answer. Training is learning; inference is doing the job.' },
};
