// Steps that don't count towards stars (you can't get them wrong).
export const isScored = s => !['learn', 'diagram', 'explain'].includes(s.type) && !(s.type === 'slider' && !s.target);

// Tag for code blocks in lesson files: c`...`
// Keeps backslashes exactly as typed (so "\n" stays "\n" in Python code),
// removes the common leading indentation, and trims blank first/last lines.
export function c(strings, ...values) {
  const raw = String.raw({ raw: strings.raw }, ...values);
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  while (lines.length && lines[0].trim() === '') lines.shift();
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
  const indents = lines.filter(l => l.trim()).map(l => l.match(/^ */)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map(l => l.slice(cut)).join('\n');
}
