// Concept step types: sorting, matching, sliders, tap-through diagrams and prompt work.
// Each renderer gets (wrap, step, index, api). See CONTENT_GUIDE.md for the formats.
import { md, mdi, esc } from './markup.js';
import { SIMS } from './sims.js';
import { checkPrompt, ROUGH_NOTE } from './prompt-check.js';
import { sfx, buzz } from './fx.js';

const good = () => { sfx('correct'); buzz(15); };
const bad = () => { sfx('wrong'); buzz([30, 40, 30]); };
const shuffled = a => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const simplified = s => (s.simplified ? `<div class="note simp">✂️ <b>Simplified:</b> ${mdi(s.simplified)}</div>` : '');

// ---------- diagram: tap through a process ----------
function diagram(wrap, s, i, api) {
  wrap.append(el(`<div class="tag">🗺️ Tap through</div>`), el(`<h2>${esc(s.title)}</h2>`));
  if (s.text) wrap.append(el(`<div class="prose">${md(s.text)}</div>`));
  const flow = el('<div class="flow"></div>');
  wrap.append(flow);
  let shown = 0;
  const add = () => {
    const n = s.nodes[shown];
    if (shown) flow.append(el('<div class="flow-arrow" aria-hidden="true">↓</div>'));
    flow.querySelectorAll('.flow-node').forEach(x => x.classList.remove('now'));
    const node = el(`<div class="flow-node now"><span class="flow-ic">${n.emoji}</span><div><b>${shown + 1}. ${esc(n.label)}</b>${md(n.text)}</div></div>`);
    flow.append(node);
    api.onRender(node);
    shown++;
    if (shown === s.nodes.length) {
      if (s.loop) flow.append(el(`<div class="flow-loop">🔁 ${mdi(s.loop)}</div>`));
      if (s.simplified) wrap.append(el(simplified(s)));
    }
    if (shown > 1) flow.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    foot();
  };
  const foot = () => {
    const last = shown === s.nodes.length;
    api.setFoot(`<button class="btn big go">${last ? 'Continue' : `Next step (${shown}/${s.nodes.length}) ↓`}</button>`)
      .querySelector('.go').onclick = () => { if (last) api.finish(); else { sfx('tap'); add(); } };
  };
  add();
}

// ---------- bucket: sort cards into groups ----------
function bucket(wrap, s, i, api) {
  wrap.append(el('<div class="tag">🧺 Sort it</div>'), el(`<h2 class="q">${md(s.q)}</h2>`));
  const card = el('<div class="sort-card" aria-live="polite"></div>');
  const grid = el(`<div class="buckets n${s.buckets.length}">${s.buckets.map((b, k) => `<div class="bucket" data-b="${k}"><button class="bucket-btn">${mdi(b)}</button><div class="bucket-items"></div></div>`).join('')}</div>`);
  wrap.append(card, grid);
  const queue = shuffled(s.items.map((_, k) => k));
  const placed = new Map();
  let locked = false;
  const go = api.setFoot('<button class="btn big go" disabled>Check</button>').querySelector('.go');
  const draw = () => {
    const cur = queue.find(k => !placed.has(k));
    card.className = 'sort-card' + (cur === undefined ? ' empty' : '');
    card.innerHTML = cur === undefined ? 'All sorted! Tap a card to move it, or check your answer.' : `<small>${placed.size + 1} of ${s.items.length}. Tap a group below.</small><b>${mdi(s.items[cur].t)}</b>`;
    if (cur === undefined) delete card.dataset.k; else card.dataset.k = cur;
    grid.querySelectorAll('.bucket').forEach(bEl => {
      const list = bEl.querySelector('.bucket-items');
      list.innerHTML = '';
      placed.forEach((b, k) => {
        if (b !== +bEl.dataset.b) return;
        const ok = s.items[k].b === b;
        const chip = el(`<button class="sorted ${locked ? (ok ? 'right' : 'wrong') : ''}">${mdi(s.items[k].t)}${locked && !ok ? `<small>→ ${mdi(s.buckets[s.items[k].b])}</small>` : ''}</button>`);
        chip.onclick = () => { if (!locked) { placed.delete(k); sfx('tap'); draw(); } };
        list.append(chip);
      });
    });
    go.disabled = placed.size !== s.items.length;
  };
  grid.querySelectorAll('.bucket-btn').forEach((b, bi) => b.onclick = () => {
    const cur = queue.find(k => !placed.has(k));
    if (locked || cur === undefined) return;
    placed.set(cur, bi);
    sfx('tap');
    draw();
  });
  go.onclick = () => {
    const ok = [...placed].every(([k, b]) => s.items[k].b === b);
    locked = true;
    draw();
    api.markResult(i, ok);
    ok ? good() : bad();
    api.verdict(ok, md(s.explain));
  };
  draw();
}

// ---------- match: tap a pair ----------
function match(wrap, s, i, api) {
  wrap.append(el('<div class="tag">🔗 Match</div>'), el(`<h2 class="q">${md(s.q)}</h2>`));
  const col = (side, order) => `<div class="match-col">${order.map(k => `<button class="match-item" data-side="${side}" data-k="${k}">${mdi(s.pairs[k][side])}</button>`).join('')}</div>`;
  const idx = s.pairs.map((_, k) => k);
  const grid = el(`<div class="match">${col(0, shuffled(idx))}${col(1, shuffled(idx))}</div>`);
  wrap.append(grid);
  let first = null;
  let left = s.pairs.length;
  let misses = 0;
  api.setFoot('<button class="btn big go" disabled>Tap one from each side</button>');
  grid.onclick = e => {
    const b = e.target.closest('.match-item');
    if (!b || b.disabled) return;
    if (!first || first.dataset.side === b.dataset.side) {
      if (first) first.classList.remove('selected');
      first = b;
      b.classList.add('selected');
      return sfx('tap');
    }
    const a = first;
    first = null;
    a.classList.remove('selected');
    if (a.dataset.k === b.dataset.k) {
      const n = s.pairs.length - left + 1; // same number and colour on both halves
      [a, b].forEach(x => { x.classList.add('right', `pair${n}`); x.disabled = true; x.insertAdjacentHTML('afterbegin', `<i class="pair-no">${n}</i>`); });
      sfx('tap');
      if (--left === 0) {
        if (misses) api.results[i].firstTry = false;
        api.markResult(i, true);
        good();
        api.verdict(true, md(s.explain));
      }
    } else {
      misses++;
      bad();
      [a, b].forEach(x => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong'), 450); });
    }
  };
}

// ---------- better: pick the better prompt, then say why ----------
function better(wrap, s, i, api) {
  wrap.append(el('<div class="tag">⚖️ Which is better?</div>'), el(`<h2 class="q">${md(s.q)}</h2>`));
  const choose = (texts, answer, cls, onRight, onWrong) => {
    let chosen = null;
    const list = el(`<div class="options ${cls}">${shuffled(texts.map((_, k) => k)).map(k => `<button class="option" data-k="${k}">${md(texts[k])}</button>`).join('')}</div>`);
    wrap.append(list);
    const go = api.setFoot('<button class="btn big go" disabled>Check</button>').querySelector('.go');
    list.onclick = e => {
      const b = e.target.closest('.option');
      if (!b || list.classList.contains('locked')) return;
      list.querySelectorAll('.option').forEach(o => o.classList.toggle('selected', o === b));
      chosen = +b.dataset.k;
      go.disabled = false;
      sfx('tap');
    };
    go.onclick = () => {
      list.classList.add('locked');
      list.querySelector(`[data-k="${answer}"]`).classList.add('right');
      if (chosen === answer) return onRight();
      list.querySelector(`[data-k="${chosen}"]`).classList.add('wrong');
      onWrong();
    };
  };
  const end = ok => { api.markResult(i, ok); ok ? good() : bad(); api.verdict(ok, md(s.explain)); };
  choose(s.options, s.answer, 'prompts', () => {
    sfx('correct');
    const why = el(`<h3 class="why">${mdi(s.why || 'Yes! Why is it better?')}</h3>`);
    wrap.append(why);
    choose(s.reasons, s.reason, 'reasons', () => end(true), () => end(false));
    why.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, () => end(false));
}

// ---------- slider: play with a setting ----------
function slider(wrap, s, i, api) {
  const sim = SIMS[s.sim];
  const start = s.start ?? sim.start;
  const [min, max] = [s.min ?? sim.min, s.max ?? sim.max];
  wrap.append(el(`<div class="tag">🎚️ ${s.target ? 'Set the slider' : 'Play with it'}</div>`), el(`<h2 class="q">${md(s.q)}</h2>`));
  const box = el(`<div class="sim"><div class="sim-badge">${sim.badge || '🎭 Simulation: a toy, not a real LLM'}</div><div class="sim-view"></div>
    <label class="sim-ctl"><span>${sim.label}: <b class="sim-val"></b></span><input type="range" min="${min}" max="${max}" step="${sim.step}" value="${start}"></label>
    ${sim.action ? `<button class="btn run-small sim-act">${sim.action.label}</button><div class="sim-outs"></div>` : ''}<div class="sim-msg"></div></div>`);
  wrap.append(box);
  if (s.simplified) wrap.append(el(simplified(s)));
  const inp = box.querySelector('input');
  const outs = box.querySelector('.sim-outs');
  const draw = () => {
    const v = +inp.value;
    box.querySelector('.sim-val').textContent = sim.fmt(v);
    inp.setAttribute('aria-valuetext', sim.fmt(v));
    box.querySelector('.sim-view').innerHTML = sim.view(v, s.data);
  };
  draw();
  const go = api.setFoot(`<button class="btn big go" disabled>${s.target ? 'Check' : 'Move the slider first'}</button>`).querySelector('.go');
  inp.oninput = () => {
    draw();
    if (outs) outs.innerHTML = '';
    box.querySelector('.sim-msg').innerHTML = '';
    go.disabled = false;
    if (!s.target) go.textContent = 'Continue';
  };
  if (outs) box.querySelector('.sim-act').onclick = () => { outs.innerHTML = sim.action.run(+inp.value, s.data); sfx('tap'); };
  go.onclick = () => {
    if (!s.target) return api.finish();
    const v = +inp.value;
    const [lo, hi] = s.target;
    if (v >= lo && v <= hi) {
      api.markResult(i, true);
      good();
      inp.disabled = true;
      return api.verdict(true, md(s.explain));
    }
    api.results[i].firstTry = false;
    bad();
    box.querySelector('.sim-msg').innerHTML = `<div class="feedback">🤔 Not there yet. Try sliding it ${v < lo ? 'higher ▶' : '◀ lower'}.</div>`;
  };
}

// ---------- fixprompt: improve a weak prompt ----------
function fixprompt(wrap, s, i, api) {
  wrap.append(el('<div class="tag">🛠️ Fix the prompt</div>'), el(`<h2 class="q">${md(s.q)}</h2>`));
  const ta = el('<textarea class="prompt-box" rows="6" aria-label="Your prompt"></textarea>');
  ta.value = s.starter || '';
  const list = el('<div class="checks"></div>');
  const hints = el('<div class="hints"></div>');
  wrap.append(ta, list, el(`<p class="muted small">${ROUGH_NOTE}</p>`), hints);
  const draw = (res, checked) => { list.innerHTML = res.map(r => `<div class="check ${checked && r.ok ? 'ok' : ''}">${checked && r.ok ? '✅' : '⬜'} ${esc(r.label)}${checked && !r.ok ? `<small>${esc(r.tip)}</small>` : ''}</div>`).join(''); };
  draw(checkPrompt('', s.needs), false);
  let revealed = false;
  let shown = 0;
  const foot = api.setFoot('<button class="btn hint-btn">💡 Hint</button><button class="btn big go">Check</button>');
  const hintBtn = foot.querySelector('.hint-btn');
  hintBtn.onclick = () => {
    sfx('tap');
    if (shown < s.hints.length) {
      shown++;
      hints.innerHTML = s.hints.slice(0, shown).map((h, k) => `<div class="hint"><b>Hint ${k + 1}</b> ${md(h)}</div>`).join('');
      if (shown === s.hints.length) hintBtn.textContent = '👀 Answer';
      hints.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (confirm('Show one good answer? You can still edit it before you check.')) {
      revealed = true;
      ta.value = s.solution;
      hintBtn.disabled = true;
    }
  };
  foot.querySelector('.go').onclick = () => {
    const res = checkPrompt(ta.value, s.needs);
    draw(res, true);
    if (res.every(r => r.ok)) {
      if (revealed) api.results[i].firstTry = false;
      api.markResult(i, true);
      good();
      api.verdict(true, `${md(s.explain)}<details class="final-code"><summary>See one good version</summary><div class="quote">${esc(s.solution)}</div></details>`);
    } else {
      api.results[i].firstTry = false;
      bad();
      list.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };
}

// ---------- explain: put it in your own words, then compare ----------
function explain(wrap, s, i, api) {
  wrap.append(el('<div class="tag">💬 Explain it to a colleague</div>'), el(`<h2 class="q">${md(s.q)}</h2>`));
  const ta = el('<textarea class="prompt-box" rows="5" aria-label="Your explanation" placeholder="Say it the way you would at work…"></textarea>');
  const starts = el(`<div class="snips">${(s.starters || []).map(x => `<button class="chip">${esc(x)}…</button>`).join('')}</div>`);
  const out = el('<div></div>');
  wrap.append(starts, ta, out);
  starts.onclick = e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + b.textContent.replace('…', ' ');
    ta.focus();
    ta.oninput();
  };
  const foot = api.setFoot('<button class="btn hint-btn skip">Just show me</button><button class="btn big go" disabled>Compare</button>');
  const go = foot.querySelector('.go');
  ta.oninput = () => { go.disabled = ta.value.trim().length < 25; };
  const reveal = () => {
    const mine = ta.value.trim();
    const t = mine.toLowerCase();
    ta.readOnly = true;
    starts.remove();
    if (mine) api.opts.onExplain?.(i, mine);
    out.innerHTML = `<h3>One good way to say it</h3><div class="quote">${md(s.model)}</div>
      <h3>Did yours cover these?</h3><div class="checks">${s.points.map(p => `<label class="check"><input type="checkbox" ${mine && p.any.some(w => t.includes(w)) ? 'checked' : ''}> ${esc(p.label)}</label>`).join('')}</div>
      <p class="muted small">🤖 The ticks are a guess from the words you used. You're the judge, so change any that are wrong.</p>`;
    api.onRender(out);
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    sfx('win');
    api.setFoot('<button class="btn big go">Continue</button>').querySelector('.go').onclick = api.finish;
  };
  go.onclick = reveal;
  foot.querySelector('.skip').onclick = reveal;
}

export const CONCEPT_STEPS = { diagram, bucket, match, better, slider, fixprompt, explain };
