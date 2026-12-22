// Rough, rule-based prompt checks. They look for tell-tale words and shapes.
// They can't judge whether a prompt is actually good, and the app says so.

const has = (...res) => t => res.some(r => r.test(t));
const words = t => (t.match(/\S+/g) || []).length;

export const RULES = {
  role: { label: 'Gives a role', tip: 'Try "You are a friendly HR adviser…"',
    test: has(/\byou(?:'re| are) (?:an?|the|my|our)\b/i, /\b(?:act|pretend) (?:as|like|to be)\b/i, /\brole of\b/i, /\bas an? (?:[\w-]+ ){0,3}(?:expert|editor|teacher|trainer|coach|assistant|adviser|advisor|analyst|writer|manager|specialist|guide)\b/i) },
  task: { label: 'Says what to do', tip: 'Use a clear action word: write, summarise, list, compare…',
    test: has(/\b(?:write|draft|summari[sz]e|list|compare|explain|rewrite|create|suggest|extract|classify|sort|turn|translate|edit|check|find|plan|describe|give me|identify|review|tell|shorten|answer|pull out|make|help me|design|outline|group|label|proofread|simplify|show me)\b/i, /^\s*(?:what|how|why|who|when|where|which)\b.*\?/i) },
  context: { label: 'Gives background', tip: 'Say what it\'s about and why, e.g. "This is for… We are…"',
    test: t => words(t) >= 12 && has(/\b(?:because|for (?:a|an|my|our|the)|we(?:'re| are| have| run)|our|my|this is|background|context|they|about)\b/i)(t) },
  audience: { label: 'Says who it\'s for', tip: 'Name the reader: "for new staff", "for customers"…',
    test: has(/\b(?:for|to|at) (?:(?:an?|my|our|the|all|some|any|your) )?(?:[\w'-]+ ){0,3}(?:staff|customers?|clients?|team|managers?|boss|board|beginners?|colleagues?|readers?|parents?|patients?|guests?|visitors?|volunteers?|employees|people|users?|members?|students?|audience|suppliers?|fans?|kids|children|teens|teenagers|adults|neighbou?rs|residents|friends?|family|families|public|tourists|shoppers|tenants|drivers|players|year-olds?|someone)\b/i, /\b\d+[- ]year[- ]olds?\b/i, /\b(?:audience|reader)\b/i) },
  format: { label: 'Asks for a format', tip: 'Say the shape you want: bullet points, a table, an email…',
    test: has(/\b(?:bullets?|(?:bullet|dot) points?|table|columns?|json|csv|numbered|headings?|paragraphs?|sentences?|subject line|checklist|steps|(?:a|as) list|list of|email|letter|text message|poster|script|format|template)\b/i) },
  constraints: { label: 'Sets limits', tip: 'Add a limit: "under 100 words", "plain English", "don\'t…"',
    test: has(/\b(?:under|within|at most|no more than|fewer than|less than|up to|max(?:imum)?|limit|exactly|only|just|avoid|don'?t|do not|never|must|without|no jargon|no repeats|keep (?:it|this|each))\b/i, /\b(?:\d+|one|two|three|four|five|six|ten) (?:[\w-]+ )?(?:words?|sentences?|bullets?|points?|items?|lines?|paragraphs?|pages?)\b/i) },
  tone: { label: 'Sets a tone', tip: 'Name a tone: friendly, formal, calm, plain English…',
    test: has(/\b(?:friendly|formal|informal|casual|warm|calm|professional|plain english|simple (?:language|words)|upbeat|cheerful|polite|tone|empathetic|apologetic|fun|funny|playful|kind|caring|serious|respectful|confident|encouraging|gentle|enthusiastic|reassuring)\b/i) },
  examples: { label: 'Shows an example', tip: 'Add "For example:" and show one.',
    test: has(/\b(?:for example|examples?:|an example|e\.g\.|like this|such as|sample:|in the style of|(?:one|some|two|three) (?:that )?we (?:like|love)d?)/i) },
  unsure: { label: 'Says what to do if unsure', tip: 'Try "If it isn\'t in the text, say you don\'t know."',
    test: has(/\bif (?:[\w'’,-]+ ){0,8}?(?:isn'?t|aren'?t|is not|are not|not sure|unsure|missing|unclear|don'?t know|can'?t|cannot|doesn'?t|don'?t say)\b/i, /\b(?:don'?t|do not|never) (?:guess|make (?:\w+ )?up|invent)\b/i, /\bnot (?:stated|listed|sure|found|given)\b/i, /\bsay (?:so|you don'?t know)\b/i, /\bask me (?:first|if)\b/i) },
  source: { label: 'Sticks to a source', tip: 'Try "Use only the notes below."',
    test: has(/\b(?:only (?:use|from|the)|use only|just use|using (?:only )?the|based (?:only )?on|according to|stick to|from the (?:[\w-]+ )?(?:text|notes|document|policy|email|handbook|letter|report|menu)|(?:text|notes|document|policy|handbook|letter|notice|email) below|attached|between the)\b/i) },
};

export function checkPrompt(text, needs) {
  const t = String(text).replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/[[\]]/g, ''); // template gaps like [my manager] count too
  return needs.map(id => ({ id, label: RULES[id].label, tip: RULES[id].tip, ok: RULES[id].test(t) }));
}

export const ROUGH_NOTE = '🤖 Rough guide only: this checks for tell-tale words, not real quality. The true test is trying the prompt and reading the result.';
