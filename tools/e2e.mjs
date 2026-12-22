// End-to-end test: plays lessons through the real UI with real Python on an iPhone 13 profile.
// It starts its own web server, so several can run at once.
//   node tools/e2e.mjs                         every lesson and project, answering correctly
//   node tools/e2e.mjs llm1l1 llm1l2           just these ids (prefixes are fine)
//   node tools/e2e.mjs --webkit                in Safari's engine instead of Chromium
//   node tools/e2e.mjs --wrong llm1l1          gets each step wrong first, then right
//   node tools/e2e.mjs --app                   screens, 2-minute mode, glossary, backup and offline
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pw = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const { WORLDS, PROJECTS } = await import(new URL('../js/content/index.js', import.meta.url).href);
const { BITES } = await import(new URL('../js/content/bites.js', import.meta.url).href);
const { SIMS } = await import(new URL('../js/sims.js', import.meta.url).href);

const flags = new Set(process.argv.slice(2).filter(a => a.startsWith('--')));
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const engine = flags.has('--webkit') ? 'webkit' : 'chromium';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(root, 'tools/.shots', engine) + '/';
mkdirSync(SHOTS, { recursive: true });

const MIME = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', wasm: 'application/wasm', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json', py: 'text/plain', txt: 'text/plain', zip: 'application/zip' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': MIME[file.split('.').pop()] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://localhost:${server.address().port}/`;

const problems = [];
const errors = [];
const b = await pw[engine].launch();
const ctx = await b.newContext({ ...pw.devices['iPhone 13'], defaultBrowserType: undefined, acceptDownloads: true });
const page = await ctx.newPage();
page.setDefaultTimeout(15000);
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('dialog', d => d.accept());
const shot = (name, o = {}) => page.screenshot({ path: `${SHOTS}${name}.png`, ...o });
const state = fn => page.evaluate(fn);
const check = (ok, msg) => { if (!ok) problems.push(msg); };

async function onboard(species = 'fox') {
  await page.goto(BASE);
  await page.click('.start');
  await page.click(`.species[data-id="${species}"]`);
  if (flags.has('--app')) await shot('01-species');
  await page.click('.next');
  await page.fill('.name-input', 'Ziggy');
  await page.click('.next');
  await page.waitForSelector('.home');
}

const norm = s => s.replace(/\s+/g, ' ').trim();
const plain = s => norm(s.replace(/[`*]/g, '').replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1'));
async function tapText(selector, text) {
  for (const x of await page.$$(selector)) if (norm(await x.textContent()) === plain(text)) { await x.click(); return true; }
  return false;
}
const go = () => page.click('.foot-row .go');
async function setSlider(v) {
  await page.$eval('.sim input', (el, val) => { el.value = val; el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
}
const kinds = new Set();

// Plays the step on screen. With wrong=true it deliberately gets it wrong.
async function playStep(s, where, wrong, name) {
  const type = s.type;
  const snap = async () => { if (!kinds.has(type)) { kinds.add(type); await page.waitForTimeout(350); await shot(`step-${type}-${name}`); } };
  const wide = await page.evaluate(() => { const x = document.querySelector('.lesson-body'); return x.scrollWidth - x.clientWidth; });
  if (wide > 1) problems.push(`${where}: content is ${wide}px too wide for the phone`);
  const verdict = async ok => {
    await page.waitForSelector(ok ? '.sheet.good' : '.sheet.bad', { timeout: 4000 }).catch(() => problems.push(`${where}: expected ${ok ? 'correct' : 'wrong'}`));
    await go();
  };
  if (type === 'learn') {
    if (s.run) {
      await page.click('.run-small:not([disabled])', { timeout: 60000 });
      await page.waitForSelector('.step .console');
      const hasErr = !!(await page.$('.step .error-box'));
      if (hasErr !== !!s.expectError) problems.push(`${where}: error=${hasErr}: ${await page.textContent('.step .output-area')}`);
    }
    await snap();
    return go();
  }
  if (type === 'diagram') { for (let k = 1; k < s.nodes.length; k++) await go(); check((await page.$$('.flow-node')).length === s.nodes.length, `${where}: nodes missing`); await snap(); return go(); }
  if (type === 'mcq' || type === 'predict') {
    await page.click(`.option[data-k="${wrong ? (s.answer + 1) % s.options.length : s.answer}"]`);
    await snap(); await go(); return verdict(!wrong);
  }
  if (type === 'order') {
    const lines = wrong ? [...s.lines].reverse() : s.lines;
    for (const line of lines) check(await page.evaluate(t => { const x = [...document.querySelectorAll('.order-pool .chip-line')].find(e => e.textContent === t); if (x) x.click(); return !!x; }, line), `${where}: line not found`);
    await snap(); await go(); return verdict(!wrong);
  }
  if (type === 'bucket') {
    for (let k = 0; k < s.items.length; k++) {
      const cur = +(await page.getAttribute('.sort-card', 'data-k'));
      const right = s.items[cur].b;
      if (k === 2) await snap();
      await page.click(`.bucket[data-b="${wrong && k === 0 ? (right + 1) % s.buckets.length : right}"] .bucket-btn`);
    }
    await go(); return verdict(!wrong);
  }
  if (type === 'match') {
    const tap = (side, k) => page.click(`.match-item[data-side="${side}"][data-k="${k}"]`);
    if (wrong) { await tap(0, 0); await tap(1, 1); await page.waitForTimeout(500); }
    for (let k = 0; k < s.pairs.length; k++) { await tap(0, k); await tap(1, k); if (k === 1) await snap(); }
    return verdict(true);
  }
  if (type === 'better') {
    await page.click(`.prompts .option[data-k="${wrong ? 1 - s.answer : s.answer}"]`);
    await go();
    if (!wrong) { await page.click(`.reasons .option[data-k="${s.reason}"]`); await snap(); await go(); }
    return verdict(!wrong);
  }
  if (type === 'slider') {
    const sim = SIMS[s.sim];
    const [min, max] = [s.min ?? sim.min, s.max ?? sim.max];
    if (!s.target) { await setSlider(min); const lo = await page.textContent('.sim-view'); await setSlider(max); check(lo !== await page.textContent('.sim-view'), `${where}: slider changes nothing`); if (sim.action) { await page.click('.sim-act'); await page.waitForSelector('.sim-out'); } await snap(); return go(); }
    if (wrong) { await setSlider(s.target[0] > min ? min : max); await go(); await page.waitForSelector('.sim .feedback'); }
    const hit = Array.from({ length: Math.round((max - min) / sim.step) + 1 }, (_, k) => +(min + k * sim.step).toFixed(4)).find(v => v >= s.target[0] && v <= s.target[1]);
    await setSlider(hit); await snap(); await go(); return verdict(true);
  }
  if (type === 'fixprompt') {
    if (wrong) { await go(); await page.waitForSelector('.check small'); }
    await page.fill('.prompt-box', s.solution); await go(); await snap(); return verdict(true);
  }
  if (type === 'explain') {
    if (wrong) await page.click('.skip');
    else { await page.fill('.prompt-box', s.model); await go(); check((await page.$$('.check input:checked')).length === s.points.length, `${where}: model answer doesn't tick every point`); }
    await page.waitForSelector('.quote'); await snap(); return go();
  }
  // code, fix, pet
  await page.waitForSelector('.run:not([disabled])', { timeout: 60000 });
  if (wrong) { await page.click('.run'); await page.waitForSelector('.step .feedback, .step .error-box'); }
  await page.fill('.step textarea', s.solution);
  await page.click('.run');
  const r = await Promise.race([
    page.waitForSelector('.sheet.good', { timeout: 14000 }).then(() => 'ok'),
    ...(wrong ? [] : [page.waitForSelector('.step .feedback, .step .error-box', { timeout: 14000 }).then(() => 'fail')]),
  ]).catch(() => 'timeout');
  if (r !== 'ok') { problems.push(`${where}: solution didn't pass in the browser: ${await page.textContent('.step .output-area').catch(() => '')}`); await shot(`FAIL-${name}`); throw new Error('stuck'); }
  await snap(); return go();
}

// Machine learning lessons ask before a big download. (WebKit forgets its cache here, so it can ask again.)
async function passGate() {
  await page.waitForSelector('.lesson-body .step, .ml-gate:not([hidden])', { timeout: 20000 });
  if (await page.$('.ml-gate')) { await page.click('.ml-get'); await page.waitForSelector('.lesson-body .step', { timeout: 60000 }); }
}

async function playThrough(steps, id, wrong) {
  await passGate();
  await page.waitForSelector('.lesson-body .step');
  const tried = new Set();
  for (let guard = 0; guard < 60; guard++) {
    if (await page.$('.screen-complete .complete')) return true;
    const i = +(await page.getAttribute('.lesson-body .step', 'data-i'));
    current = `${id} step ${i + 1} (${steps[i].type})`;
    const firstTime = !tried.has(i);
    tried.add(i);
    try { await playStep(steps[i], `${id} step ${i + 1} (${steps[i].type})`, wrong && firstTime, `${id}-${i + 1}`); } catch (e) { problems.push(`${id} step ${i + 1} (${steps[i].type}): ${e.message.split('\n')[0]}`); return false; }
    await page.waitForTimeout(40);
  }
  return false;
}

async function playItem(item, wrong) {
  const project = !item.world.lessons;
  // Unlock everything before this item.
  await page.evaluate(([before, all]) => { const S = window.aiquest.state; before.forEach(id => { S.getState().completed[id] ??= { stars: 3, times: 1 }; }); if (all) S.getState().hatched = true; S.save(); }, [item.before, item.before.length > 0]);
  await page.goto(`${BASE}#/${project ? 'project' : 'lesson'}/${item.id}`);
  const done = await playThrough(item.steps, item.id, wrong);
  if (!done) problems.push(`${item.id}: didn't finish`);
  else {
    const got = await page.evaluate(([id, pr]) => { const s = window.aiquest.state.getState(); return (pr ? s.projects : s.completed)[id]; }, [item.id, project]);
    if (!got) problems.push(`${item.id}: progress not saved`);
    else if (!wrong && got.stars !== 3) problems.push(`${item.id}: perfect run got ${got.stars} stars`);
    else if (wrong && got.stars === 3) problems.push(`${item.id}: mistakes still got 3 stars`);
  }
  process.stdout.write(done ? '.' : 'x');
  return done;
}

const ITEMS = [];
for (const w of WORLDS) {
  const same = WORLDS.filter(x => x.subject === w.subject).flatMap(x => x.lessons);
  w.lessons.forEach(l => ITEMS.push({ ...l, world: w, before: same.slice(0, same.indexOf(l)).map(x => x.id) }));
  PROJECTS.filter(p => p.world === w.id).forEach(p => ITEMS.push({ ...p, before: w.lessons.map(l => l.id) }));
}

// Prompt workbench: templates, gaps, checks, saving and leaving a draft.
async function benchChecks() {
  await page.goto(BASE + '#/home'); await page.click('.bench');
  await page.click('.tpl[data-id="summary"]');
  check(/gaps in/.test(await page.textContent('.gaps')), 'workbench: gaps not counted');
  check((await page.$$('.pill.on')).length >= 5, 'workbench: template should tick at least 5 items');
  await page.waitForTimeout(300); await shot('17-workbench');
  await page.click('.keep'); await page.waitForSelector('.saved-row'); await shot('17-workbench-full', { fullPage: true });
  await page.click('.copy'); await page.waitForSelector('.toast');
  await page.click('.clear'); check((await page.inputValue('.prompt-box')) === '', 'workbench: clear failed');
  await page.click('.saved .open'); check((await page.inputValue('.prompt-box')).startsWith('Summarise'), 'workbench: saved prompt did not open');
  await page.goto(BASE + '#/home'); await page.goto(BASE + '#/bench'); check((await page.inputValue('.prompt-box')).startsWith('Summarise'), 'workbench: draft was lost');
}

// Jam the Python download once, and make sure "Try again" recovers.
async function stuckPython() {
  const c2 = await b.newContext({ ...pw.devices['iPhone 13'], defaultBrowserType: undefined });
  const p = await c2.newPage();
  await p.addInitScript(() => { window.__pythonSlowMs = 1500; });
  let jam = true;
  await c2.route('**/harness.py', r => (jam ? undefined : r.continue()));
  await p.goto(BASE);
  await p.evaluate(() => { window.aiquest.state.setPet({ species: 'fox', name: 'Z' }); });
  await p.goto(BASE + '#/play');
  await p.waitForSelector('.py-slow', { timeout: 15000 }).catch(() => problems.push('stuck Python: no message'));
  await p.screenshot({ path: `${SHOTS}18-python-stuck.png` });
  jam = false;
  await p.click('.py-slow .btn');
  await p.click('.run:not([disabled])', { timeout: 30000 }).catch(() => problems.push('stuck Python: try again did not recover'));
  await p.waitForSelector('.console').catch(() => problems.push('stuck Python: code did not run after retry'));
  check(!(await p.$('.py-slow')), 'stuck Python: message stayed after recovery');
  await c2.close();
}

// The scikit-learn download: say no, get cut off, try again, then use it offline.
async function mlChecks() {
  await onboard('owl');
  await page.evaluate(() => { const S = window.aiquest.state; ['ml1l1', 'ml1l2'].forEach(id => { S.getState().completed[id] = { stars: 3, times: 1 }; }); S.getState().hatched = true; S.save(); });
  await page.goto(BASE + '#/lesson/ml1l1'); await page.waitForSelector('.lesson-body .step');
  check(!(await page.$('.ml-gate')), 'a lesson with no machine learning code asked to download');
  await page.goto(BASE + '#/lesson/ml1l3'); await page.waitForSelector('.ml-gate:not([hidden])'); await shot('20-ml-gate');
  await page.click('.ml-later'); await page.waitForSelector('.map');
  let cut = true;
  await ctx.route('**/scipy-*.whl', r => (cut ? r.abort() : r.continue()));
  await page.goto(BASE + '#/lesson/ml1l3'); await page.click('.ml-get');
  await page.waitForSelector('.ml-fail', { timeout: 30000 }); await shot('21-ml-cut-off');
  cut = false;
  await page.click('.ml-get'); await page.waitForSelector('.lesson-body .step', { timeout: 60000 });
  await ctx.unroute('**/scipy-*.whl');
  check(await playThrough(ITEMS.find(x => x.id === 'ml1l3').steps, 'ml1l3', false), 'ml1l3 did not finish after a retry');

  // A never-ending loop is stopped, and the toolkit comes back afterwards.
  await page.goto(BASE + '#/play');
  const box = '.pg-editor textarea';
  await page.fill(box, 'import numpy\nwhile True:\n    pass'); await page.click('.run:not([disabled])', { timeout: 60000 });
  await page.waitForSelector('.error-box', { timeout: 60000 }); check(/too long/.test(await page.textContent('.error-box')), 'endless loop: wrong message');
  const SK = 'from sklearn.tree import DecisionTreeClassifier\nprint(DecisionTreeClassifier(random_state=0).fit([[1], [9]], ["a", "b"]).predict([[8]])[0])';
  const runSK = async why => {
    await page.fill(box, SK); await page.click('.run:not([disabled])', { timeout: 60000 });
    const got = await page.waitForFunction(() => { const x = document.querySelector('.console pre'); return x && x.textContent.trim() === 'b'; }, null, { timeout: 60000 }).catch(() => null);
    check(got, `scikit-learn didn't run ${why}: ${await page.textContent('.output-area').catch(() => '')}`);
  };
  await runSK('after an endless loop');

  if (engine === 'chromium') {
    await page.goto(BASE + '#/me'); await page.waitForFunction(() => /Saved on this device/.test(document.querySelector('.ml-text').textContent)); await shot('22-ml-saved', { fullPage: true });
    await page.goto(BASE + '?sw#/home');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 60000 });
    await new Promise(r => { server.close(r); server.closeAllConnections(); });
    await page.reload(); await page.waitForSelector('.home');
    await page.goto(BASE + '?sw#/play'); await runSK('offline');
    console.log('scikit-learn offline: checked');
  } else {
    await page.goto(BASE + '#/me'); await page.waitForSelector('.ml-card');
  }

  // Everything finished: home and map still make sense.
  await page.evaluate(ids => { const s = window.aiquest.state.getState(); ids.forEach(([id, pr]) => { (pr ? s.projects : s.completed)[id] = { stars: 3, times: 1 }; }); window.aiquest.state.save(); }, ITEMS.map(x => [x.id, !x.world.lessons]));
  await page.goto(BASE + (engine === 'chromium' ? '?sw' : '') + '#/map'); check(!(await page.$('.node.locked')), 'something is still locked after finishing everything');
  await page.goto(BASE + (engine === 'chromium' ? '?sw' : '') + '#/home'); await page.waitForSelector('.home'); await page.waitForTimeout(400); await shot('23-all-done', { fullPage: true });
}

async function appChecks() {
  await stuckPython();
  // The Python app shares this site's storage. Plant its data and make sure it survives.
  await page.goto(BASE + 'fonts/LICENSE-nunito.txt');
  await page.evaluate(async () => { localStorage.setItem('pypet-quest-v1', '{"xp":123}'); localStorage.setItem('pypet-playground', 'mine'); await (await caches.open('pypet-shell-v3')).put('/x', new Response('keep me')); });
  await onboard('owl');
  await page.waitForTimeout(500);
  await shot('02-home-egg');

  // First lesson hatches the egg.
  await page.click('.continue-card');
  check(await playThrough(ITEMS[0].steps, ITEMS[0].id, false), 'first lesson did not finish');
  await page.waitForTimeout(2800); await shot('03-hatched');

  // Every quick idea, through 2-minute mode.
  const seen = new Set();
  for (let k = 0; k < BITES.length; k++) {
    await page.goto(BASE + '#/home'); await page.click('.two-min');
    await page.waitForSelector('.lesson-body .step');
    const title = await page.textContent('.step h2');
    const bite = BITES.find(x => x.steps[0].title === title);
    if (!bite) { problems.push(`2-minute mode: unknown idea ${title}`); break; }
    const keys = await page.evaluate(() => { const S = window.aiquest.state; return [...new Set([...S.dueReviewKeys(), ...S.weakReviewKeys()])].slice(0, 3); });
    const steps = [...bite.steps, ...keys.map(key => { const [id, i] = key.split(':'); return ITEMS.find(x => x.id === id).steps[+i]; })];
    check(await playThrough(steps, bite.id, false), `${bite.id}: didn't finish`);
    seen.add(bite.id);
  }
  check(seen.size === BITES.length, `2-minute mode showed ${seen.size} of ${BITES.length} ideas`);
  await shot('04-two-minute-done');

  // Smart review.
  await page.goto(BASE + '#/practice');
  await page.waitForSelector('.lesson-body .step'); await shot('05-review');

  // Glossary pop-up inside a lesson.
  await page.goto(BASE + '#/lesson/llm1l1');
  await page.click('.step .term'); await page.waitForSelector('.term-card'); await page.waitForTimeout(350); await shot('06-glossary');
  await page.click('.term-card .close'); check(!(await page.$('.term-pop')), 'glossary did not close');

  // Main screens, with some progress.
  await page.evaluate(() => { const S = window.aiquest.state; ['llm1l1', 'llm1l2', 'llm1l3', 'llm1l4', 'llm1l5', 'llm1l6'].forEach(id => { S.getState().completed[id] = { stars: 3, times: 1 }; }); S.addXP(700); S.addCoins(400); });
  for (const [hash, name] of [['home', '10-home'], ['map', '11-map'], ['notes', '12-notes'], ['pet', '13-pet'], ['me', '14-me']]) {
    await page.goto(BASE + '#/' + hash); await page.waitForTimeout(450);
    await shot(name); if (hash !== 'home') await shot(name + '-full', { fullPage: true });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(wide <= 1, `${hash}: page is ${wide}px too wide`);
  }
  await page.goto(BASE + '#/map'); check((await page.$$('.node:not(.locked)')).length === 6 + 1 + 5 && (await page.$$('.subject')).length === 5, 'map: expected Token Town, its project, and the next lesson in every subject to be open');
  await benchChecks();
  await page.goto(BASE + '#/notes'); await page.fill('.search', 'temperature'); check((await page.$$('.note-card:not([hidden])')).length > 0, 'notes search found nothing');
  await page.goto(BASE + '#/pet'); await page.click('.tab[data-tab="tricks"]'); await page.click('.trick[data-name="chatter"]'); await page.waitForTimeout(1300); await shot('15-tricks');
  await page.click('.tab[data-tab="hat"]'); await page.click('.shop-item[data-id="hat:tophat"]'); await page.waitForTimeout(300);
  check((await state(() => window.aiquest.state.getState().pet.hat)) === '🎩', 'could not buy a hat');

  // Playground runs the toy AI tools.
  await page.goto(BASE + '#/play'); await page.click('.chip[data-k="4"]'); await page.click('.run:not([disabled])', { timeout: 60000 });
  await page.waitForSelector('.console'); check(!(await page.$('.error-box')), 'playground snippet failed'); await page.waitForTimeout(900); await shot('16-playground');

  // Backup: save, reset, load. A Python Pet Quest file must be refused.
  await page.goto(BASE + '#/me');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.export')]);
  const backup = readFileSync(await dl.path());
  const xp = await state(() => window.aiquest.state.getState().xp);
  await page.setInputFiles('.import', { name: 'old.json', mimeType: 'application/json', buffer: Buffer.from('{"version":1,"xp":5,"pet":{"species":"snake"}}') });
  await page.waitForSelector('.toast'); check((await state(() => window.aiquest.state.getState().xp)) === xp, 'a Python Pet Quest backup was accepted');
  await state(() => window.aiquest.state.resetAll()); await page.goto(BASE + '#/home'); await page.reload(); await onboard('robot');
  await page.goto(BASE + '#/me'); await page.setInputFiles('.import', { name: 'b.json', mimeType: 'application/json', buffer: backup });
  await page.waitForSelector('.home'); check((await state(() => window.aiquest.state.getState().xp)) === xp, 'backup did not restore');

  // Offline: install the service worker, cut the network, reload, and run Python.
  if (engine === 'chromium') {
    await page.goto(BASE + '?sw#/home');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 60000 });
    await new Promise(r => { server.close(r); server.closeAllConnections(); });
    await page.reload(); await page.waitForSelector('.home');
    await page.goto(BASE + '?sw#/play'); await page.click('.run:not([disabled])', { timeout: 60000 });
    await page.waitForSelector('.console'); check(!(await page.$('.error-box')), 'Python failed offline');
    console.log('offline reload and Python: ok');
  }
  // (Playwright's WebKit loses cache entries between pages even with no app code, so caches are only checked in Chromium.)
  const kept = await page.evaluate(async () => ({ xp: localStorage.getItem('pypet-quest-v1'), pg: localStorage.getItem('pypet-playground'), cache: await (await (await caches.open('pypet-shell-v3')).match('/x'))?.text(), keys: await caches.keys() }));
  check(kept.xp === '{"xp":123}' && kept.pg === 'mine' && (engine === 'webkit' || kept.cache === 'keep me'), 'Python Pet Quest data was changed: ' + JSON.stringify(kept));
  console.log('caches', kept.keys.join(', '));
}

const t0 = Date.now();
// A frozen page should fail quickly and say where, not wait on every remaining step.
let current = 'start';
const LIMIT = 110;
setTimeout(() => { console.log(`\nPROBLEMS\ntimed out after ${LIMIT}s at ${current}\n${problems.join('\n')}\nJS ERRORS ${errors.join('\n') || 'none'}`); process.exit(1); }, LIMIT * 1000).unref();
if (flags.has('--app')) await appChecks();
else if (flags.has('--ml')) await mlChecks();
else {
  await onboard();
  for (const item of ITEMS) if (!only.length || only.some(o => item.id.startsWith(o))) { if (!await playItem(item, flags.has('--wrong'))) { problems.push('stopped at the first unfinished item'); break; } }
}
console.log(`\n${engine}${flags.has('--wrong') ? ' (wrong first)' : ''} ${only.join(' ')} ${Math.round((Date.now() - t0) / 1000)}s`);
// Failed fetches while deliberately offline are expected.
const real = [...new Set(errors)].filter(e => !((flags.has('--app') || flags.has('--ml')) && /ERR_CONNECTION_REFUSED|ERR_FAILED|Failed to load resource|access control checks/.test(e)));
console.log('PROBLEMS', problems.length ? '\n' + problems.join('\n') : 'none');
console.log('JS ERRORS', real.length ? '\n' + real.join('\n') : 'none');
await b.close();
process.exit(problems.length || real.length ? 1 : 0);
