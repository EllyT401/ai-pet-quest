// Plays a list of steps: explanations, quizzes, puzzles and code challenges.
import { md, esc, codeBlock } from './markup.js';
import { createEditor } from './editor.js';
import { runPython, ensurePython, ensureML, onReadyFor } from './python.js';
import { stepUsesML } from './ml.js';
import { PetStage } from './pet.js';
import { sfx, buzz } from './fx.js';
import { CONCEPT_STEPS, simplified } from './steps.js';

const PRAISE = ['Nice!', 'Brilliant!', 'You got it!', 'Spot on!', 'Awesome!', 'Nailed it!', 'Great work!', 'Yes!'];
const ENCOURAGE = ['Not quite', 'Almost!', 'Good try', 'So close'];
const pick = a => a[Math.floor(Math.random() * a.length)];

const needsPython = s => ['code', 'fix', 'pet'].includes(s.type) || (s.type === 'learn' && s.run);

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  // avoid handing over the puzzle already solved
  if (a.length > 1 && a.every((x, i) => x === arr[i])) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

// Code that uses the toy AI tools always says so.
const toyNote = s => (/\btoyai\b/.test(`${s.code || ''}${s.starter || ''}${s.solution || ''}`)
  ? '<div class="note simp">🎭 <b>Toy model:</b> <code>toyai</code> is a tiny pretend version made for this app. It runs on your phone and isn\'t a real LLM.</div>' : '');

// opts: { title, color, getLook, petName, onExit(), onDone({ results }), onRender(el), onExplain(i, text), requeue: true }
export function playSteps(root, steps, opts) {
  const queue = steps.map((_, i) => i);
  const results = steps.map(() => ({ correct: false, firstTry: true, done: false }));
  const requeued = new Set();
  let pos = 0;
  let cleanup = [];

  if (steps.some(needsPython)) (steps.some(stepUsesML) ? ensureML() : ensurePython()).catch(() => {});

  root.innerHTML = `
    <div class="lesson" style="--world:${opts.color || 'var(--violet)'}">
      <header class="lesson-top">
        <button class="icon-btn quit" aria-label="Quit lesson">✕</button>
        <div class="progress"><div class="progress-fill"></div></div>
        <span class="lesson-count"></span>
      </header>
      <main class="lesson-body"></main>
      <footer class="lesson-foot">
        <div class="sheet" hidden></div>
        <div class="foot-row"></div>
      </footer>
    </div>`;
  const body = root.querySelector('.lesson-body');
  const footRow = root.querySelector('.foot-row');
  const sheet = root.querySelector('.sheet');
  const fill = root.querySelector('.progress-fill');
  const count = root.querySelector('.lesson-count');

  root.querySelector('.quit').onclick = () => {
    if (confirm('Leave this lesson? Progress in this lesson won\'t be saved.')) { teardown(); opts.onExit(); }
  };

  function teardown() { cleanup.forEach(fn => fn()); cleanup = []; }

  function updateProgress() {
    const done = results.filter(r => r.done).length;
    fill.style.width = `${Math.max(4, (done / steps.length) * 100)}%`;
    count.textContent = `${Math.min(done + 1, steps.length)}/${steps.length}`;
  }

  function next() {
    teardown();
    sheet.hidden = true;
    sheet.className = 'sheet';
    pos++;
    if (pos >= queue.length) {
      opts.onDone({ results, steps });
      return;
    }
    show();
  }

  function setFoot(html) { footRow.innerHTML = html; return footRow; }

  function showSheet(ok, title, html, onContinue, label = 'Continue') {
    sheet.hidden = false;
    sheet.className = 'sheet ' + (ok ? 'good' : 'bad');
    sheet.innerHTML = `<div class="sheet-title">${ok ? '🎉' : '💡'} ${esc(title)}</div><div class="sheet-text">${html}</div>`;
    setFoot(`<button class="btn big ${ok ? 'green' : 'coral'} go">${label}</button>`);
    footRow.querySelector('.go').onclick = onContinue;
    footRow.querySelector('.go').focus({ preventScroll: true });
  }

  function markResult(i, correct) {
    const r = results[i];
    if (!correct) {
      r.firstTry = false;
      if (opts.requeue !== false && !requeued.has(i)) { requeued.add(i); queue.push(i); }
    } else {
      r.correct = true;
      r.done = true;
    }
    if (!correct && (opts.requeue === false || (requeued.has(i) && queue.lastIndexOf(i) === pos))) r.done = true;
    updateProgress();
  }

  function show() {
    const i = queue[pos];
    const s = steps[i];
    const retry = queue.indexOf(i) !== pos;
    body.scrollTop = 0;
    body.innerHTML = '';
    updateProgress();
    const wrap = document.createElement('div');
    wrap.className = `step step-${s.type}`;
    wrap.dataset.i = i;
    body.appendChild(wrap);
    if (retry) wrap.insertAdjacentHTML('beforeend', '<div class="retry-tag">🔁 Let\'s try this one again</div>');
    const renderers = { learn: renderLearn, mcq: renderChoice, predict: renderChoice, order: renderOrder, code: renderCode, fix: renderCode, pet: renderCode, ...CONCEPT_STEPS };
    renderers[s.type](wrap, s, i, api);
    onRender(wrap);
  }

  const onRender = node => opts.onRender && opts.onRender(node);
  // What the concept steps in steps.js can use.
  const api = {
    opts, results, setFoot, markResult, onRender,
    verdict: (ok, html) => { showSheet(ok, ok ? pick(PRAISE) : pick(ENCOURAGE), html, next); onRender(sheet); },
    finish: () => { const r = results[queue[pos]]; r.correct = true; r.done = true; next(); },
  };

  // ---------- learn ----------
  function renderLearn(wrap, s, i) {
    wrap.insertAdjacentHTML('beforeend', `<div class="tag">📖 Learn</div>${s.title ? `<h2>${esc(s.title)}</h2>` : ''}<div class="prose">${md(s.text)}</div>${simplified(s)}${toyNote(s)}${filesHTML(s.files)}`);
    if (s.code && s.run) {
      const sandbox = codeSandbox(wrap, s, { label: s.expectError ? '▶ Run it (see the error)' : '▶ Run it', small: true });
      cleanup.push(sandbox.destroy);
    } else if (s.code) {
      wrap.insertAdjacentHTML('beforeend', codeBlock(s.code));
    }
    setFoot('<button class="btn big go">Continue</button>');
    footRow.querySelector('.go').onclick = () => { results[i].correct = true; results[i].done = true; next(); };
  }

  // ---------- mcq / predict ----------
  function renderChoice(wrap, s, i) {
    const isPredict = s.type === 'predict';
    const q = isPredict ? (s.q ? `${s.q} What will this print?` : 'What will this print?') : s.q;
    wrap.insertAdjacentHTML('beforeend', `<div class="tag">${isPredict ? '🔮 Predict' : '❓ Quiz'}</div><h2 class="q">${md(q)}</h2>${toyNote(s)}${filesHTML(s.files)}${s.code ? codeBlock(s.code) : ''}`);
    const order = shuffle(s.options.map((_, k) => k));
    const list = document.createElement('div');
    list.className = 'options' + (isPredict ? ' mono' : '');
    let chosen = null;
    order.forEach(k => {
      const b = document.createElement('button');
      b.className = 'option';
      b.innerHTML = isPredict ? `<pre>${esc(s.options[k])}</pre>` : md(s.options[k]);
      b.onclick = () => {
        if (list.classList.contains('locked')) return;
        list.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
        b.classList.add('selected');
        chosen = k;
        sfx('tap');
        footRow.querySelector('.go').disabled = false;
      };
      b.dataset.k = k;
      list.appendChild(b);
    });
    wrap.appendChild(list);
    setFoot('<button class="btn big go" disabled>Check</button>');
    footRow.querySelector('.go').onclick = () => {
      if (chosen === null) return;
      list.classList.add('locked');
      const ok = chosen === s.answer;
      list.querySelector(`[data-k="${s.answer}"]`).classList.add('right');
      if (!ok) list.querySelector(`[data-k="${chosen}"]`).classList.add('wrong');
      markResult(i, ok);
      ok ? (sfx('correct'), buzz(15)) : (sfx('wrong'), buzz([30, 40, 30]));
      showSheet(ok, ok ? pick(PRAISE) : pick(ENCOURAGE), md(s.explain), next);
    };
  }

  // ---------- order ----------
  function renderOrder(wrap, s, i) {
    wrap.insertAdjacentHTML('beforeend', `<div class="tag">🧩 Puzzle</div><h2 class="q">${md(s.q)}</h2>
      <div class="order-answer" aria-label="Your answer"></div>
      <div class="order-hint">${s.prose ? 'Tap the steps in order' : 'Tap lines in the order they should run'}</div>
      <div class="order-pool"></div>`);
    if (s.prose) wrap.classList.add('prose-order');
    const answer = wrap.querySelector('.order-answer');
    const pool = wrap.querySelector('.order-pool');
    const pieces = shuffle(s.lines.map((_, k) => k));
    const picked = [];
    const draw = () => {
      answer.innerHTML = picked.length ? '' : '<div class="order-empty">' + (s.prose ? 'Your answer will appear here' : 'Your code will appear here') + '</div>';
      picked.forEach((k, idx) => {
        const b = document.createElement('button');
        b.className = 'chip-line placed';
        b.innerHTML = `<span class="ln">${idx + 1}</span><pre>${esc(s.lines[k])}</pre>`;
        b.onclick = () => { picked.splice(idx, 1); sfx('tap'); draw(); };
        answer.appendChild(b);
      });
      pool.innerHTML = '';
      pieces.filter(k => !picked.includes(k)).forEach(k => {
        const b = document.createElement('button');
        b.className = 'chip-line';
        b.innerHTML = `<pre>${esc(s.lines[k])}</pre>`;
        b.onclick = () => { picked.push(k); sfx('tap'); draw(); };
        pool.appendChild(b);
      });
      const go = footRow.querySelector('.go');
      if (go) go.disabled = picked.length !== s.lines.length;
    };
    setFoot('<button class="btn big go" disabled>Check</button>');
    draw();
    footRow.querySelector('.go').onclick = () => {
      const got = picked.map(k => s.lines[k]);
      const ok = got.join('\n') === s.lines.join('\n');
      answer.classList.add(ok ? 'right' : 'wrong');
      answer.querySelectorAll('button').forEach(b => { b.disabled = true; });
      markResult(i, ok);
      ok ? (sfx('correct'), buzz(15)) : (sfx('wrong'), buzz([30, 40, 30]));
      const extra = ok ? '' : `<p>The right order:</p>${s.prose ? `<ol>${s.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ol>` : codeBlock(s.lines.join('\n'))}`;
      showSheet(ok, ok ? pick(PRAISE) : pick(ENCOURAGE), extra + md(s.explain), next);
    };
  }

  // ---------- code / fix / pet ----------
  function renderCode(wrap, s, i) {
    const tag = { code: '⌨️ Write code', fix: '🐞 Bug hunt', pet: '🐾 Pet code' }[s.type];
    wrap.insertAdjacentHTML('beforeend', `<div class="tag">${tag}</div><h2 class="q">${md(s.q)}</h2>${toyNote(s)}`);
    wrap.insertAdjacentHTML('beforeend', filesHTML(s.files));
    if (s.inputs && s.inputs.length) {
      wrap.insertAdjacentHTML('beforeend', `<div class="note">🎤 When your code uses <code>input()</code>, we'll type: ${s.inputs.map(v => `<b>${esc(v)}</b>`).join(', ')}</div>`);
    }
    let stage = null;
    if (s.type === 'pet') {
      const st = document.createElement('div');
      st.className = 'mini-stage';
      wrap.appendChild(st);
      stage = new PetStage(st, opts.getLook);
    }
    const edWrap = document.createElement('div');
    wrap.appendChild(edWrap);
    const editor = createEditor(edWrap, { value: s.starter || '', onRun: () => run() });
    const outEl = document.createElement('div');
    outEl.className = 'output-area';
    wrap.appendChild(outEl);
    const hintEl = document.createElement('div');
    hintEl.className = 'hints';
    wrap.appendChild(hintEl);

    let hintsShown = 0;
    let revealed = false;
    let fails = 0;

    setFoot(`<button class="btn hint-btn">💡 Hint</button><button class="btn big go run" disabled>Loading Python…</button>`);
    const runBtn = footRow.querySelector('.run');
    const hintBtn = footRow.querySelector('.hint-btn');
    const waiting = stepUsesML(s) ? 'Loading toolkit…' : 'Loading Python…';
    const off = onReadyFor(stepUsesML(s), ready => {
      if (!runBtn.isConnected || runBtn.dataset.busy) return;
      runBtn.disabled = !ready;
      runBtn.textContent = ready ? '▶ Run code' : waiting;
    });
    cleanup.push(off, () => stage && stage.stop());

    hintBtn.onclick = () => {
      sfx('tap');
      if (hintsShown < s.hints.length) {
        hintsShown++;
        hintEl.innerHTML = s.hints.slice(0, hintsShown).map((h, k) => `<div class="hint"><b>Hint ${k + 1}</b> ${md(h)}</div>`).join('');
        if (hintsShown === s.hints.length) hintBtn.textContent = '👀 Answer';
        hintEl.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else if (!revealed) {
        if (!confirm('Show the answer? You can still run it to finish this step.')) return;
        revealed = true;
        editor.value = s.solution;
        hintEl.insertAdjacentHTML('beforeend', '<div class="hint answer"><b>Answer</b> loaded into the editor. Read it through, then tap Run.</div>');
        hintBtn.disabled = true;
      }
    };

    async function run() {
      if (runBtn.disabled) return;
      runBtn.dataset.busy = '1';
      runBtn.disabled = true;
      runBtn.textContent = 'Running…';
      let res;
      try {
        res = await runPython(editor.value, { inputs: s.inputs || [], files: s.files || {}, check: s.check, pet_name: opts.petName, pet_stats: s.petStats || {} });
      } catch (err) {
        res = { ok: false, output: '', actions: [], passed: false, error: { type: 'Error', message: String(err.message || err), hint: 'Python had trouble starting. Check your connection and try again.' } };
      }
      delete runBtn.dataset.busy;
      if (!runBtn.isConnected) return;
      runBtn.disabled = false;
      runBtn.textContent = '▶ Run code';
      renderOutput(outEl, res);
      if (stage) stage.play(res.actions || []);
      if (res.passed) {
        const first = fails === 0 && !revealed;
        results[i].firstTry = first;
        markResult(i, true);
        sfx('correct'); buzz(15);
        const delay = stage && res.actions && res.actions.length ? Math.min(res.actions.length * 900, 3000) : 0;
        setTimeout(() => {
          if (!wrap.isConnected) return;
          showSheet(true, pick(PRAISE), md(s.explain), next);
        }, delay);
      } else {
        fails++;
        results[i].firstTry = false;
        sfx('wrong'); buzz([30, 40, 30]);
        if (!res.error) outEl.insertAdjacentHTML('beforeend', `<div class="feedback">🤔 ${md(res.feedback || 'Not quite yet. Check the goal and try again.')}</div>`);
        if (fails >= 2 && hintsShown === 0) hintBtn.classList.add('pulse');
        outEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
    runBtn.onclick = run;
  }

  // A runnable example inside a learn card
  function codeSandbox(wrap, s, { label }) {
    let stage = null;
    if (s.pet) {
      const st = document.createElement('div');
      st.className = 'mini-stage';
      wrap.appendChild(st);
      stage = new PetStage(st, opts.getLook);
    }
    const edWrap = document.createElement('div');
    edWrap.className = 'sandbox';
    wrap.appendChild(edWrap);
    const editor = createEditor(edWrap, { value: s.code });
    edWrap.insertAdjacentHTML('beforeend', '<div class="sandbox-note">✏️ You can change this code and run it again</div>');
    const btn = document.createElement('button');
    btn.className = 'btn run-small';
    btn.textContent = 'Loading Python…';
    btn.disabled = true;
    wrap.appendChild(btn);
    const outEl = document.createElement('div');
    outEl.className = 'output-area';
    wrap.appendChild(outEl);
    const waiting = stepUsesML(s) ? 'Loading toolkit…' : 'Loading Python…';
    const off = onReadyFor(stepUsesML(s), ready => { if (!btn.dataset.busy) { btn.disabled = !ready; btn.textContent = ready ? label : waiting; } });
    btn.onclick = async () => {
      btn.dataset.busy = '1';
      btn.disabled = true;
      const res = await runPython(editor.value, { inputs: s.inputs || [], files: s.files || {}, pet_name: opts.petName }).catch(err => ({ ok: false, output: '', actions: [], error: { type: 'Error', message: String(err.message || err), hint: '' } }));
      delete btn.dataset.busy;
      btn.disabled = false;
      btn.textContent = label;
      renderOutput(outEl, res);
      if (stage) stage.play(res.actions || []);
      sfx('tap');
    };
    return { destroy: () => { off(); stage && stage.stop(); } };
  }

  show();
  return { destroy: teardown };
}

// Shows the files a step provides, like little documents you can tap open.
export function filesHTML(files) {
  const names = Object.keys(files || {});
  if (!names.length) return '';
  return `<div class="files">${names.map(n => `<details class="file"><summary>📄 ${esc(n)}</summary><pre>${esc(files[n])}</pre></details>`).join('')}</div>`;
}

export function renderOutput(el, res) {
  const out = res.output || '';
  let html = `<div class="console"><div class="console-head">Output</div><pre>${out ? esc(out) : '<span class="muted">(nothing printed)</span>'}</pre></div>`;
  if (res.error) {
    const e = res.error;
    html += `<div class="error-box"><div class="error-title">⚠️ ${esc(e.type)}${e.line ? ` on line ${e.line}` : ''}</div>
      <div class="error-msg">${esc(e.message)}</div>${e.hint ? `<div class="error-hint">${esc(e.hint)}</div>` : ''}</div>`;
  }
  el.innerHTML = html;
}
