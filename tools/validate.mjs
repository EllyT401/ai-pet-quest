// Validates lesson content. Runs every example, starter, solution and "what prints?"
// question through the same Pyodide engine the app uses, so results match the phone.
// Usage: node tools/validate.mjs            (everything)
//        node tools/validate.mjs llm1       (only ids starting with llm1; projects start with p)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SUBJECTS, WORLDS, PROJECTS, COMING_SOON } from '../js/content/index.js';
import { TRICKS } from '../js/content/tricks.js';
import { TERMS } from '../js/content/glossary.js';
import { BITES } from '../js/content/bites.js';
import { TEMPLATES } from '../js/content/templates.js';
import { ML_FILES, usesML } from '../js/ml.js';
import { createHash } from 'node:crypto';
import { SIMS } from '../js/sims.js';
import { RULES, checkPrompt } from '../js/prompt-check.js';
import { loadPyodide } from '../vendor/pyodide/pyodide.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv[2] || '';
const wanted = x => x.id.startsWith(only);

const errors = [];
const jobs = [];
const ids = new Set();
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const norm = s => String(s).replace(/\r\n/g, '\n').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n+$/, '');
const job = (where, code, options, expect) => jobs.push({ where, code, options, expect });

const HANDS_ON = new Set(['code', 'fix', 'order', 'pet', 'bucket', 'match', 'better', 'slider', 'fixprompt']);
const TYPES = new Set(['learn', 'diagram', 'mcq', 'predict', 'explain', ...HANDS_ON]);
const subjects = new Set(SUBJECTS.map(s => s.id));

function uniqueId(id, where) {
  if (!id) return err(where, 'missing id');
  if (ids.has(id)) err(where, `duplicate id ${id}`);
  ids.add(id);
}

// Every piece of learner-facing text: check glossary links, and flag facts that will date.
const DATED = [
  [/\b(?:chat\s?gpt|gpt-?\d|openai|claude|anthropic|gemini|copilot|llama|mistral|deepseek)\b/i, 'names a specific AI product'],
  [/\b(?:latest|newest|best|state-of-the-art) (?:ai |language )?models?\b/i, 'makes a "latest/best model" claim'],
  [/[$€£]\s?\d/, 'states a price'],
];
const NO_TERMS = new Set(['options', 'reasons', 'lines', 'pairs', 'items', 'buckets', 'starters', 'label', 'title']);
function scanText(v, where, key = '') {
  if (typeof v === 'string') {
    for (const [re, why] of DATED) if (re.test(v)) err(where, `${why}: ${JSON.stringify(v.match(re)[0])}`);
    // Python lists such as [[1]] aren't glossary links.
    if (/^(?:code|starter|solution|py)$/.test(key)) return;
    v = v.replace(/`[^`]+`/g, '');
    for (const m of v.matchAll(/\[\[([\w-]+)(?:\|[^\]]+)?\]\]/g)) {
      if (!TERMS[m[1]]) err(where, `unknown glossary term [[${m[1]}]]`);
      if (NO_TERMS.has(key)) err(where, `glossary links can't go inside "${key}"`);
    }
    if (/\[\[[^\]]*$/.test(v) && !/code|starter|solution/.test(key)) err(where, 'unclosed [[');
  } else if (Array.isArray(v)) v.forEach(x => scanText(x, where, key));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) scanText(x, where, NO_TERMS.has(key) ? key : k);
}

const need = (s, where, keys) => keys.forEach(k => { if (s[k] === undefined || s[k] === '') err(where, `missing ${k}`); });
function checkOptions(list, answer, where, label) {
  if (!Array.isArray(list) || list.length < 2) return err(where, `needs 2+ ${label}`);
  if (new Set(list.map(String)).size !== list.length) err(where, `duplicate ${label}`);
  if (!(answer >= 0 && answer < list.length)) err(where, `${label}: answer index out of range`);
}

function checkStep(s, where) {
  if (!TYPES.has(s.type)) return err(where, 'unknown type');
  scanText(s, where);
  const opts = { inputs: s.inputs || [], pet_stats: s.petStats || {}, files: s.files || {} };
  switch (s.type) {
    case 'learn':
      need(s, where, ['text']);
      if (s.run && s.code) job(where, s.code, opts, s.expectError ? 'errors' : 'runs');
      if (s.run && !s.code) err(where, 'run:true but no code');
      break;
    case 'diagram':
      need(s, where, ['title', 'nodes']);
      if ((s.nodes || []).length < 3) err(where, 'needs 3+ nodes');
      (s.nodes || []).forEach((n, k) => need(n, `${where} node ${k + 1}`, ['emoji', 'label', 'text']));
      break;
    case 'mcq':
      need(s, where, ['q', 'explain']);
      checkOptions(s.options, s.answer, where, 'options');
      break;
    case 'predict':
      need(s, where, ['code', 'explain']);
      checkOptions(s.options, s.answer, where, 'options');
      if (s.code) job(where, s.code, opts, { predict: s.options, answer: s.answer });
      break;
    case 'order':
      need(s, where, ['q', 'explain']);
      if (!Array.isArray(s.lines) || s.lines.length < 2) err(where, 'needs 2+ lines');
      else if (new Set(s.lines).size !== s.lines.length) err(where, 'duplicate lines');
      else if (s.runnable !== false) job(where, s.lines.join('\n'), opts, 'runs');
      if (s.prose && s.runnable !== false) err(where, 'prose order needs runnable: false');
      break;
    case 'bucket':
      need(s, where, ['q', 'explain', 'buckets', 'items']);
      if (s.items.length < 3) err(where, 'needs 3+ items');
      if (new Set(s.items.map(x => x.t)).size !== s.items.length) err(where, 'duplicate items');
      s.items.forEach(x => { if (!(x.b >= 0 && x.b < s.buckets.length)) err(where, `bad bucket for "${x.t}"`); });
      s.buckets.forEach((b, k) => { if (!s.items.some(x => x.b === k)) err(where, `nothing belongs in "${b}"`); });
      break;
    case 'match':
      need(s, where, ['q', 'explain', 'pairs']);
      if (s.pairs.length < 3) err(where, 'needs 3+ pairs');
      for (const side of [0, 1]) if (new Set(s.pairs.map(p => p[side])).size !== s.pairs.length) err(where, 'both sides must be unique');
      break;
    case 'better':
      need(s, where, ['q', 'explain']);
      checkOptions(s.options, s.answer, where, 'options');
      checkOptions(s.reasons, s.reason, where, 'reasons');
      break;
    case 'slider': {
      need(s, where, ['q', 'sim']);
      const sim = SIMS[s.sim];
      if (!sim) return err(where, `unknown sim ${s.sim}`);
      const min = s.min ?? sim.min, max = s.max ?? sim.max, start = s.start ?? sim.start;
      for (let v = min; v <= max + 1e-9; v += sim.step) sim.view(+v.toFixed(4), s.data);
      if (s.target) {
        need(s, where, ['explain']);
        const [lo, hi] = s.target;
        if (start >= lo && start <= hi) err(where, 'the slider starts on the answer');
        let hit = false;
        for (let k = 0; min + k * sim.step <= max + 1e-9; k++) { const v = +(min + k * sim.step).toFixed(4); if (v >= lo && v <= hi) hit = true; }
        if (!hit) err(where, 'no slider position reaches the target');
      }
      break;
    }
    case 'fixprompt':
      need(s, where, ['q', 'starter', 'needs', 'solution', 'hints', 'explain']);
      for (const n of s.needs) if (!RULES[n]) return err(where, `unknown prompt rule ${n}`);
      if (checkPrompt(s.starter, s.needs).every(r => r.ok)) err(where, 'starter already passes');
      checkPrompt(s.solution, s.needs).forEach(r => { if (!r.ok) err(where, `solution fails "${r.label}"`); });
      break;
    case 'explain':
      need(s, where, ['q', 'model', 'points']);
      (s.points || []).forEach(p => { if (!p.any.some(w => s.model.toLowerCase().includes(w))) err(where, `the model answer misses its own point "${p.label}"`); if (p.any.some(w => w !== w.toLowerCase())) err(where, 'point keywords must be lower case'); });
      break;
    default: { // code, fix, pet
      need(s, where, ['q', 'solution', 'check', 'hints', 'explain']);
      if (!Array.isArray(s.hints) || !s.hints.length) err(where, 'needs hints');
      if (s.type === 'fix' && !s.starter) err(where, 'fix needs a broken starter');
      if (s.check && !Object.keys(s.check).length) err(where, 'empty check');
      const o = { ...opts, check: s.check || {} };
      if (s.solution) job(where + ' solution', s.solution, o, 'pass');
      job(where + ' starter', s.starter || '', o, 'fail');
    }
  }
}

const worlds = WORLDS.filter(wanted);
const projects = PROJECTS.filter(p => p.id.startsWith(only) || p.world.startsWith(only));
for (const w of worlds) {
  need(w, w.id || '?', ['id', 'subject', 'title', 'emoji', 'color', 'blurb', 'lessons']);
  if (!subjects.has(w.subject)) err(w.id, `unknown subject ${w.subject}`);
  uniqueId(w.id, 'world');
  if (!w.trick) err(w.id, 'no pet trick');
  if (!PROJECTS.some(p => p.world === w.id)) err(w.id, 'no project');
  for (const l of w.lessons || []) {
    need(l, l.id || '?', ['id', 'title', 'emoji', 'steps', 'cheat']);
    uniqueId(l.id, `${w.id} lesson`);
    if (!l.id.startsWith(w.id + 'l')) err(l.id, `id should start with ${w.id}l`);
    if (!(l.steps || []).some(s => HANDS_ON.has(s.type))) err(l.id, 'no hands-on step');
    (l.steps || []).forEach((s, i) => checkStep(s, `${l.id} step ${i + 1} (${s.type})`));
    if (l.cheat) {
      scanText(l.cheat, `${l.id} cheat`);
      need(l.cheat, `${l.id} cheat`, ['text', 'say']);
      if (l.cheat.code) job(`${l.id} cheat`, l.cheat.code, { inputs: l.cheat.inputs || [], files: l.cheat.files || {} }, 'runs');
    }
  }
}
for (const p of projects) {
  need(p, p.id || '?', ['id', 'world', 'title', 'emoji', 'blurb', 'steps']);
  uniqueId(p.id, 'project');
  if (!(p.steps || []).some(s => HANDS_ON.has(s.type))) err(p.id, 'project needs hands-on steps');
  (p.steps || []).forEach((s, i) => checkStep(s, `${p.id} step ${i + 1} (${s.type})`));
}

if (!only) {
  for (const b of BITES) {
    need(b, b.id || '?', ['id', 'subject', 'title', 'steps']);
    uniqueId(b.id, 'bite');
    if (!subjects.has(b.subject)) err(b.id, `unknown subject ${b.subject}`);
    b.steps.forEach((s, i) => checkStep(s, `${b.id} step ${i + 1} (${s.type})`));
  }
  for (const [id, t] of Object.entries(TERMS)) { need(t, `term ${id}`, ['term', 'text']); scanText(t, `term ${id}`); }
  for (const t of TEMPLATES) { need(t, `template ${t.id}`, ['id', 'emoji', 'name', 'text']); scanText(t.text, `template ${t.id}`, 'code'); if (!/\[[^\]]+\]/.test(t.text)) err(`template ${t.id}`, 'has no [gaps]'); if (!checkPrompt(t.text, ['task', 'format'])[0].ok) err(`template ${t.id}`, 'has no clear task'); }
  for (const w of COMING_SOON) if (!subjects.has(w.subject)) err(w.title, 'unknown subject');
  const harness = readFileSync(path.join(root, 'py/harness.py'), 'utf8');
  for (const t of TRICKS) if (!harness.includes(`"${t.name}":`)) err(`trick ${t.name}`, 'missing from TRICKS in py/harness.py');

  // Offline: every app file must be in the service worker's list, and every listed file must exist.
  const sw = readFileSync(path.join(root, 'sw.js'), 'utf8');
  const listed = new Set([...sw.matchAll(/'((?:js|css|py|vendor|fonts|icons)\/[^']+)'/g)].map(m => m[1]));
  for (const f of listed) if (!existsSync(path.join(root, f))) err('sw.js', `lists a missing file ${f}`);
  for (const dir of ['js', 'js/content', 'css', 'py']) for (const f of readdirSync(path.join(root, dir))) {
    if (/\.(js|css|py)$/.test(f) && !listed.has(`${dir}/${f}`)) err('sw.js', `${dir}/${f} isn't cached, so it won't work offline`);
  }
  // The machine learning toolkit: right files, right sizes, matching the official fingerprints.
  const lock = Object.values(JSON.parse(readFileSync(path.join(root, 'vendor/pyodide/pyodide-lock.json'), 'utf8')).packages);
  for (const [name, size] of ML_FILES) {
    const file = path.join(root, 'vendor/pyodide', name);
    if (!existsSync(file)) { err('js/ml.js', `missing file ${name}`); continue; }
    const body = readFileSync(file);
    if (body.length !== size) err('js/ml.js', `${name} is ${body.length} bytes, not ${size}`);
    if (createHash('sha256').update(body).digest('hex') !== lock.find(p => p.file_name === name)?.sha256) err('js/ml.js', `${name} doesn't match its fingerprint`);
  }
  const big = f => readFileSync(path.join(root, f), 'utf8').match(/'(aiquest-engine-[^']+)'/)[1];
  if (big('sw.js') !== big('js/ml.js')) err('js/ml.js', 'uses a different cache from sw.js');
  // Shared site: nothing may use the Python app's names.
  const files = ['sw.js', 'index.html', ...readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f)];
  for (const f of files) if (/['"`]pypet-/.test(readFileSync(path.join(root, f), 'utf8'))) err(f, 'uses a python-pet-quest storage or cache name');
}

const py = await loadPyodide();
if (jobs.some(j => usesML(j.code))) await py.loadPackage('scikit-learn', { messageCallback: () => {} });
for (const f of ['harness.py', 'toyai.py']) py.FS.writeFile(`/home/pyodide/${f}`, readFileSync(path.join(root, 'py', f), 'utf8'));
py.runPython('import sys\nsys.path.insert(0, "/home/pyodide")\nimport harness');
const harness = py.globals.get('harness');
for (const j of jobs) {
  const r = JSON.parse(harness.run_json(j.code, JSON.stringify(j.options)));
  const e = r.error ? `${r.error.type}: ${r.error.message} (line ${r.error.line})` : '';
  if (j.expect === 'errors' && r.ok) err(j.where, 'expectError but the code ran fine');
  if (j.expect === 'runs' && !r.ok) err(j.where, `code errors: ${e}`);
  if (j.expect === 'pass' && !r.passed) err(j.where, `should pass but failed: ${e || r.feedback} | output: ${JSON.stringify(r.output)}`);
  if (j.expect === 'fail' && r.passed) err(j.where, 'starter already passes the check (make the check stricter)');
  if (j.expect.predict) {
    const out = r.ok ? norm(r.output) : 'Error';
    const want = norm(j.expect.predict[j.expect.answer]);
    if (!r.ok && want !== 'Error') err(j.where, `code errors: ${e}`);
    else if (out !== want) err(j.where, `real output ${JSON.stringify(out)} != answer ${JSON.stringify(want)}`);
    j.expect.predict.forEach((o, k) => { if (k !== j.expect.answer && norm(o) === out) err(j.where, `option ${k} also matches the real output`); });
  }
}

const lessons = worlds.reduce((n, w) => n + w.lessons.length, 0);
const steps = worlds.reduce((n, w) => n + w.lessons.reduce((m, l) => m + l.steps.length, 0), 0) + projects.reduce((n, p) => n + p.steps.length, 0);
const summary = `${worlds.length} world(s), ${lessons} lessons, ${projects.length} project(s), ${steps} steps, ${jobs.length} Python runs`;
if (errors.length) {
  console.log(errors.join('\n'));
  console.log(`\n✗ ${errors.length} problem(s) in ${summary}.`);
  process.exit(1);
}
console.log(`✓ All good: ${summary}.`);
process.exit(0);
