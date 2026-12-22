// Slider simulations. Each one is a small, honest toy that shows what a setting does.
// sim = { label, min, max, step, start, fmt(v), view(v, data), action? }
import { esc } from './markup.js';

// Reshape next-word chances. Low temperature sharpens them, high flattens them.
export function withTemperature(probs, t) {
  if (t <= 0.05) { const top = Math.max(...probs); return probs.map(p => (p === top ? 1 : 0)); }
  const w = probs.map(p => p ** (1 / t));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map(x => x / sum);
}

// Newest messages are kept first. Anything that no longer fits is dropped.
export function fitMessages(messages, size) {
  let used = 0;
  let full = false;
  const keep = messages.map(() => false);
  for (let i = messages.length - 1; i >= 0; i--) {
    if (full || used + messages[i].tokens > size) { full = true; continue; }
    used += messages[i].tokens;
    keep[i] = true;
  }
  return { keep, used };
}

const LUNCH = { start: 'For lunch today I\'ll have a', words: [['sandwich', 0.46], ['salad', 0.27], ['burger', 0.15], ['pie', 0.08], ['trampoline', 0.04]] };

export const SIMS = {
  temperature: {
    label: 'Temperature', min: 0, max: 2, step: 0.1, start: 1, fmt: v => v.toFixed(1),
    view(v, data = LUNCH) {
      const probs = withTemperature(data.words.map(w => w[1]), v);
      return `<p class="sim-line">${esc(data.start)} <b>____</b></p>
        <div class="bars">${data.words.map(([w], k) => `<div class="bar-row"><span>${esc(w)}</span><i><em style="width:${(probs[k] * 100).toFixed(1)}%"></em></i><b>${Math.round(probs[k] * 100)}%</b></div>`).join('')}</div>`;
    },
    action: {
      label: '🎲 Write it 5 times',
      run(v, data = LUNCH) {
        const probs = withTemperature(data.words.map(w => w[1]), v);
        const one = () => { let r = Math.random(); for (let k = 0; k < probs.length; k++) { r -= probs[k]; if (r <= 0) return data.words[k][0]; } return data.words[0][0]; };
        return Array.from({ length: 5 }, () => `<div class="sim-out">…${esc(one())}.</div>`).join('');
      },
    },
  },
  context: {
    label: 'Context window', min: 10, max: 120, step: 5, start: 120, fmt: v => `${v} tokens`,
    view(v, data) {
      const { keep, used } = fitMessages(data.messages, v);
      return `<div class="chat">${data.messages.map((m, k) => `<div class="msg ${m.who === 'You' ? 'me' : 'ai'} ${keep[k] ? '' : 'gone'}"><small>${esc(m.who)} · ${m.tokens} tokens${keep[k] ? '' : ' · doesn\'t fit'}</small>${esc(m.text)}</div>`).join('')}</div>
        <p class="sim-line">Using <b>${used}</b> of ${v} tokens. The model can see <b>${keep.filter(Boolean).length}</b> of ${data.messages.length} messages.</p>`;
    },
  },
};
