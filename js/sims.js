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
  // Cut a passage into chunks and see which facts get separated.
  chunk: {
    label: 'Chunk size', min: 4, max: 40, step: 2, start: 4, fmt: v => `${v} words`,
    view(v, data) {
      const words = data.text.split(/\s+/);
      const chunks = [];
      for (let k = 0; k < words.length; k += v) chunks.push(words.slice(k, k + v).join(' '));
      const whole = data.facts.filter(f => chunks.some(ch => ch.includes(f))).length;
      return `<div class="chunks">${chunks.map((ch, k) => `<div class="chunk"><small>Chunk ${k + 1}</small>${esc(ch)}</div>`).join('')}</div>
        <p class="sim-line"><b>${chunks.length}</b> chunk${chunks.length === 1 ? '' : 's'}. Sentences kept whole: <b>${whole}</b> of ${data.facts.length}.</p>`;
    },
  },
  // Take the top few search results. data.notes = [[text, isUseful]], best match first.
  topk: {
    label: 'Notes to fetch', min: 1, max: 6, step: 1, start: 1, fmt: v => `top ${v}`,
    view(v, data) {
      const kept = data.notes.slice(0, v);
      return `<div class="chunks tight">${data.notes.map(([t, ok], k) => `<div class="chunk ${k < v ? (ok ? 'yes' : 'noise') : 'gone'}">${k < v ? (ok ? '✅' : '🟡') : `${k + 1}.`} ${esc(t)}</div>`).join('')}</div>
        <p class="sim-line">✅ Useful: <b>${kept.filter(n => n[1]).length}</b> of ${data.notes.filter(n => n[1]).length} · 🟡 Clutter: <b>${kept.filter(n => !n[1]).length}</b></p>`;
    },
  },
  // Small slips add up over a long job.
  reliability: {
    label: 'Each step goes right', min: 80, max: 100, step: 1, start: 80, fmt: v => `${v}% of the time`,
    view(v) {
      return `<p class="sim-line">Chance the <b>whole job</b> goes right:</p>
        <div class="bars">${[1, 5, 10, 20].map(n => { const p = (v / 100) ** n * 100; return `<div class="bar-row"><span>${n} step${n === 1 ? '' : 's'}</span><i><em style="width:${p.toFixed(1)}%"></em></i><b>${Math.round(p)}%</b></div>`; }).join('')}</div>`;
    },
  },
  // One feature, one cut-off: the simplest possible "model".
  split: {
    label: 'Cut-off', min: 0, max: 20, step: 1, start: 2, fmt: v => `${v}`, badge: '🎭 Simulation: made-up data',
    view(v, data) {
      const right = data.dots.filter(([x, yes]) => (x > v) === yes).length;
      return `<div class="numline"><i class="cut" style="left:${v * 5}%"></i>${data.dots.map(([x, yes]) => `<span class="${(x > v) === yes ? '' : 'miss'}" style="left:${x * 5}%">${yes ? data.yes[0] : data.no[0]}</span>`).join('')}</div>
        <p class="sim-line">${esc(data.unit)} more than <b>${v}</b> → guess ${data.yes[0]} ${esc(data.yes[1])}. Right: <b>${right}</b> of ${data.dots.length}.</p>`;
    },
  },
  // How picky should an alarm be? data.items = [[score, isReal]]
  threshold: {
    label: 'Flag when the score is at least', min: 5, max: 95, step: 5, start: 95, fmt: v => `${v}%`, badge: '🎭 Simulation: made-up data',
    view(v, data) {
      const real = data.items.filter(x => x[1]).length;
      const hit = data.items.filter(x => x[1] && x[0] >= v).length;
      const wrong = data.items.filter(x => !x[1] && x[0] >= v).length;
      return `<div class="scores">${data.items.map(([p, r]) => `<span class="${p >= v ? 'on' : ''}">${r ? data.real : data.fine}<small>${p}</small></span>`).join('')}</div>
        <p class="sim-line">Caught: <b>${hit}</b> of ${real} ${data.real} · Missed: <b>${real - hit}</b> · False alarms: <b>${wrong}</b></p>`;
    },
  },
  // Average results from training real decision trees on 30 made-up, slightly messy data sets.
  depth: {
    label: 'Questions the tree may ask in a row', min: 1, max: 10, step: 1, start: 10, fmt: v => `${v}`, badge: '🎭 Real results, made-up data',
    view(v) {
      const [seen, fresh] = [[73, 70], [84, 78], [86, 76], [90, 74], [92, 72], [95, 71], [97, 70], [98, 69], [99, 69], [99, 69]][v - 1];
      return `<div class="bars">${[['Practice data', seen], ['New data', fresh]].map(([n, p]) => `<div class="bar-row"><span>${n}</span><i><em style="width:${p}%"></em></i><b>${p}%</b></div>`).join('')}</div>
        <p class="sim-line">Gap between them: <b>${seen - fresh}</b> points</p>`;
    },
  },
};
