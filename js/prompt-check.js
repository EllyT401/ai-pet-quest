// Rough, rule-based prompt checks. They look for tell-tale words and shapes.
// They can't judge whether a prompt is actually good, and the app says so.

const has = (...res) => t => res.some(r => r.test(t));
const words = t => (t.match(/\S+/g) || []).length;

export const RULES = {
  role: { label: 'Gives a role', tip: 'Try "You are a friendly HR adviser…"',
    test: has(/\byou(?:'re| are) (?:an?|the|my|our)\b/i, /\bact (?:as|like)\b/i, /\bas an? (?:\w+ ){0,3}(?:expert|editor|teacher|coach|assistant|adviser|advisor|analyst|writer|manager|specialist)\b/i) },
  task: { label: 'Says what to do', tip: 'Use a clear action word: write, summarise, list, compare…',
    test: has(/\b(?:write|draft|summari[sz]e|list|compare|explain|rewrite|create|suggest|extract|classify|sort|turn|translate|edit|check|find|plan|describe|give me|identify|review)\b/i) },
  context: { label: 'Gives background', tip: 'Say what it\'s about and why, e.g. "This is for… We are…"',
    test: t => words(t) >= 12 && has(/\b(?:because|for (?:a|an|my|our|the)|we(?:'re| are| have| run)|our|my|this is|background|context|they|about)\b/i)(t) },
  audience: { label: 'Says who it\'s for', tip: 'Name the reader: "for new staff", "for customers"…',
    test: has(/\b(?:for|to) (?:a |an |my |our |the |all |some )?(?:\w+ ){0,3}(?:staff|customers?|clients?|team|manager|boss|beginners?|colleagues?|readers?|parents?|patients?|guests?|visitors?|volunteers?|employees|people|users?|members?|students?|audience|suppliers?|fans?)\b/i, /\b(?:audience|reader)\b/i) },
  format: { label: 'Asks for a format', tip: 'Say the shape you want: bullet points, a table, an email…',
    test: has(/\b(?:bullets?|bullet points|table|columns?|json|csv|numbered|headings?|paragraphs?|sentences?|subject line|checklist|steps|list of|email|format)\b/i) },
  constraints: { label: 'Sets limits', tip: 'Add a limit: "under 100 words", "plain English", "don\'t…"',
    test: has(/\b(?:under|at most|no more than|fewer than|less than|up to|max(?:imum)?|exactly|only|avoid|don'?t|do not|never|must|without|no jargon|keep it)\b/i, /\b\d+ (?:words?|sentences?|bullets?|points?|items?|lines?)\b/i) },
  tone: { label: 'Sets a tone', tip: 'Name a tone: friendly, formal, calm, plain English…',
    test: has(/\b(?:friendly|formal|casual|warm|calm|professional|plain english|simple language|upbeat|polite|tone|empathetic|apologetic)\b/i) },
  examples: { label: 'Shows an example', tip: 'Add "For example:" and show one.',
    test: has(/\b(?:for example|example:|examples:|e\.g\.|like this|such as|sample:)/i) },
  unsure: { label: 'Says what to do if unsure', tip: 'Try "If it isn\'t in the text, say you don\'t know."',
    test: has(/\b(?:if (?:you(?:'re| are)? (?:not sure|unsure|don'?t know|can'?t)|it(?:'s| is)? ?(?:not|isn'?t)|unsure|the (?:answer|info\w*) (?:is|isn))|don'?t (?:guess|make)|do not (?:guess|make)|say (?:so|you don'?t know|"?not (?:stated|sure|found)))\b/i) },
  source: { label: 'Sticks to a source', tip: 'Try "Use only the notes below."',
    test: has(/\b(?:only (?:use|from|the)|use only|based (?:only )?on|from the (?:text|notes|document|policy|email)|below)\b/i) },
};

export function checkPrompt(text, needs) {
  const t = String(text).replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  return needs.map(id => ({ id, label: RULES[id].label, tip: RULES[id].tip, ok: RULES[id].test(t) }));
}

export const ROUGH_NOTE = '🤖 Rough guide only: this checks for tell-tale words, not real quality. The true test is trying the prompt and reading the result.';
