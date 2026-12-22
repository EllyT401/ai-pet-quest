// AI Pet Quest: screens and navigation.
import { SUBJECTS, WORLDS, PROJECTS, COMING_SOON } from './content/index.js';
import { TERMS } from './content/glossary.js';
import { BITES } from './content/bites.js';
import { TEMPLATES } from './content/templates.js';
import { RULES, checkPrompt, ROUGH_NOTE } from './prompt-check.js';
import { isScored } from './content/util.js';
import { TRICKS, BASIC_TRICKS } from './content/tricks.js';
import * as S from './state.js';
import { SPECIES, STAGES, PetStage, petSVG, stageFor, nextStage } from './pet.js';
import { playSteps, renderOutput } from './lesson.js';
import { createEditor } from './editor.js';
import { runPython, ensurePython, onPythonStatus, onReadyFor, onPythonSlow, retryPython } from './python.js';
import { ML_SIZE, mlReady, checkML, saveML, usesML, stepUsesML } from './ml.js';
import { esc, md, mdi, codeBlock } from './markup.js';
import { sfx, buzz, confetti, toast } from './fx.js';

const app = document.getElementById('app');
const ALL_LESSONS = WORLDS.flatMap(w => w.lessons.map(l => ({ ...l, world: w })));
const lessonById = id => ALL_LESSONS.find(l => l.id === id);
const projectById = id => PROJECTS.find(p => p.id === id);
const worldById = id => WORLDS.find(w => w.id === id);

// Quiz-style steps go into the smart review deck, keyed by lesson and position.
const REVIEWABLE = new Set(['mcq', 'predict', 'order', 'bucket', 'match', 'better']);
const STEP_BY_KEY = new Map();
ALL_LESSONS.forEach(l => l.steps.forEach((s, i) => { if (REVIEWABLE.has(s.type)) STEP_BY_KEY.set(`${l.id}:${i}`, { step: s, lesson: l }); }));
const keysForLesson = l => l.steps.map((s, i) => `${l.id}:${i}`).filter(k => STEP_BY_KEY.has(k));

const worldDone = w => !!S.getState().completed[w.lessons[w.lessons.length - 1].id];
const unlockedTricks = () => TRICKS.filter(t => worldDone(worldById(t.world) || { lessons: [{ id: '_' }] }));
const lockedTrickNames = () => TRICKS.filter(t => !unlockedTricks().includes(t)).map(t => t.name);

const ROOM_DECOR = {
  meadow: ['🌼', '🌷', '🦋', '☁️', '🌿'],
  beach: ['🌴', '🐚', '🦀', '☀️', '🌊'],
  bedroom: ['🖼️', '🪴', '🧸', '💡', '📚'],
  forest: ['🌲', '🍄', '🌳', '🐿️', '🌲'],
  city: ['🏙️', '🌙', '✨', '🏢', '⭐'],
  space: ['🪐', '⭐', '🚀', '🌙', '✨'],
  snow: ['⛄', '❄️', '🌲', '☁️', '❄️'],
  desert: ['🌵', '☀️', '🐪', '🌵', '🦎'],
  library: ['📚', '🕯️', '📜', '🪟', '📖'],
  underwater: ['🐠', '🫧', '🐙', '🪸', '🐟'],
  candyland: ['🍭', '🧁', '🍬', '☁️', '🍩'],
  festive: ['🎄', '⭐', '🎁', '❄️', '🔔'],
  castle: ['🏰', '🚩', '✨', '🐉', '👑'],
};
const TAP_LINES = ['Hehe!', 'Beep… I mean, hi!', 'Tokens are tasty!', 'Ask me anything!', 'Is that a fact? Let\'s check!', 'You\'re doing great!', 'Wheee!', 'Let\'s learn!', 'Snack time?', 'Boop!', 'I believe in you!'];

let current = null; // active screen's cleanup
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });

// ---------- helpers ----------
const st = () => S.getState();
const look = () => {
  const s = st();
  const p = s.pet || { species: 'robot' };
  return { species: p.species, color: p.color, hat: p.hat, stage: stageFor(s.xp, s.hatched).id, mood: S.petMood() };
};
const petName = () => (st().pet && st().pet.name) || 'Pet';

// Every subject is open from day one. Lessons unlock in order inside a subject.
const lessonsIn = subject => ALL_LESSONS.filter(l => l.world.subject === subject);
function isUnlocked(lesson) {
  const list = lessonsIn(lesson.world.subject);
  const i = list.indexOf(lesson);
  return i === 0 || !!st().completed[list[i - 1].id] || !!st().completed[lesson.id];
}
const nextIn = subject => lessonsIn(subject).find(l => !st().completed[l.id]) || null;
// Carry on with the subject you studied last, then the first unfinished one.
function nextLesson() {
  const last = st().lastSubject;
  return (last && nextIn(last)) || SUBJECTS.map(x => nextIn(x.id)).find(Boolean) || null;
}
const starsHTML = n => [1, 2, 3].map(k => `<span class="star ${k <= n ? 'on' : ''}">★</span>`).join('');

function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

function mount(html, cls = '') {
  if (current) { current(); current = null; }
  document.querySelectorAll('.confetti').forEach(c => c.remove());
  app.className = cls;
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

function topBar() {
  const s = st();
  const lv = S.levelInfo();
  const streak = S.currentStreak();
  const doneToday = S.daysSinceActive() === 0;
  return `<header class="topbar">
    <div class="stat streak ${doneToday ? 'lit' : ''}" title="Day streak">🔥 <b>${streak}</b></div>
    <div class="stat lvl" title="Level"><span class="lvl-badge">Lv ${lv.level}</span><span class="mini-bar"><i style="width:${(lv.into / lv.need) * 100}%"></i></span></div>
    <div class="stat coins" title="Coins">🪙 <b>${s.coins}</b></div>
  </header>`;
}

function navBar(active) {
  const items = [['home', '🏠', 'Home'], ['map', '🗺️', 'Learn'], ['notes', '📒', 'Notes'], ['pet', '🎨', 'Pet'], ['me', '📊', 'Me']];
  return `<nav class="navbar">${items.map(([id, ic, label]) =>
    `<a href="#/${id}" class="nav-item ${active === id ? 'active' : ''}"><span class="nav-ic">${ic}</span><span>${label}</span></a>`).join('')}</nav>`;
}

function roomHTML(room, extra = '', toy = st().pet?.toy) {
  const decor = (ROOM_DECOR[room] || ROOM_DECOR.meadow).map((e, k) => `<span class="decor d${k}">${e}</span>`).join('');
  const toyHTML = toy ? `<span class="room-toy">${toy}</span>` : '';
  return `<div class="room room-${room}">${decor}<div class="room-floor"></div>${toyHTML}${extra}</div>`;
}

// ---------- onboarding ----------
function screenWelcome() {
  let chosen = 'robot';
  mount(`<div class="onboard">
    <div class="ob-step ob-1">
      <div class="logo-pets">${Object.keys(SPECIES).map(sp => `<div>${petSVG({ species: sp, stage: 'baby', mood: 'happy' })}</div>`).join('')}</div>
      <h1 class="logo">AI Pet Quest</h1>
      <p class="lead">Learn how AI really works in bite-sized lessons, and raise a pet that grows as you learn.</p>
      <button class="btn big start">Let's go!</button>
      <p class="small muted">No account needed. Your progress is saved on this device.</p>
    </div>
  </div>`, 'screen-onboard');

  app.querySelector('.start').onclick = () => { sfx('tap'); chooseSpecies(); };

  function chooseSpecies() {
    app.querySelector('.onboard').innerHTML = `<div class="ob-step">
      <h1>Choose your pet</h1>
      <p class="lead">They'll hatch when you finish your first lesson.</p>
      <div class="species-grid">${Object.entries(SPECIES).map(([id, sp]) => `
        <button class="species ${id === chosen ? 'selected' : ''}" data-id="${id}">
          ${petSVG({ species: id, stage: 'child', mood: 'happy' })}
          <b>${sp.short}</b><small>${esc(sp.blurb)}</small>
        </button>`).join('')}</div>
      <button class="btn big next">Next</button>
    </div>`;
    app.querySelectorAll('.species').forEach(b => b.onclick = () => {
      chosen = b.dataset.id;
      sfx('tap');
      app.querySelectorAll('.species').forEach(x => x.classList.toggle('selected', x === b));
    });
    app.querySelector('.next').onclick = nameIt;
  }

  function nameIt() {
    const sp = SPECIES[chosen];
    app.querySelector('.onboard').innerHTML = `<div class="ob-step">
      <div class="ob-pet">${petSVG({ species: chosen, stage: 'egg' })}</div>
      <h1>Name your ${sp.short.toLowerCase()}</h1>
      <input class="name-input" maxlength="16" value="${esc(sp.defaultName)}" aria-label="Pet name" autocomplete="off">
      <button class="btn big next">Get my egg 🥚</button>
    </div>`;
    const inp = app.querySelector('.name-input');
    inp.focus();
    inp.select();
    const done = () => {
      const name = inp.value.trim().replace(/[^\p{L}\p{N} _'-]/gu, '').slice(0, 16) || sp.defaultName;
      S.setPet({ species: chosen, name });
      sfx('win');
      confetti(50);
      go('#/home');
    };
    app.querySelector('.next').onclick = done;
    inp.onkeydown = e => { if (e.key === 'Enter') done(); };
  }
}

// ---------- home ----------
function screenHome() {
  const s = st();
  const stage = stageFor(s.xp, s.hatched);
  const nxt = nextStage(s.xp, s.hatched);
  const lesson = nextLesson();
  const today = S.todayXP();
  const goalPct = Math.min(100, (today / s.dailyGoal) * 100);
  const nStage = nxt ? `Grows into a <b>${nxt.name}</b> at ${nxt.xp} XP` : '✨ Legendary! The final form.';
  const stagePct = nxt ? Math.min(100, ((s.xp - stage.xp) / (nxt.xp - stage.xp)) * 100) : 100;
  const dueCount = S.dueReviewKeys().filter(k => STEP_BY_KEY.has(k)).length;
  const openProject = PROJECTS.find(p => worldDone(worldById(p.world)) && !s.projects[p.id]);

  mount(`${topBar()}
    <main class="home">
      <section class="pet-card">
        ${roomHTML(s.pet.room, '<div class="home-stage"></div>')}
        <div class="pet-info">
          <div class="pet-name">${esc(s.pet.name)} <span class="stage-pill">${s.hatched ? stage.name : 'Egg'}</span></div>
          <p class="mood">${esc(S.moodMessage(s.pet.name))}</p>
          ${s.hatched ? `<div class="grow"><div class="grow-bar"><i style="width:${stagePct}%"></i></div><small>${nStage}</small></div>` : ''}
        </div>
      </section>

      <section class="goal-card">
        <div class="ring" style="--p:${goalPct}"><span>${goalPct >= 100 ? '✅' : '🎯'}</span></div>
        <div><b>Daily goal</b><div class="muted">${today} / ${s.dailyGoal} XP today</div></div>
        <div class="streak-big ${S.daysSinceActive() === 0 ? 'lit' : ''}">🔥 ${S.currentStreak()}<small>day${S.currentStreak() === 1 ? '' : 's'}</small></div>
      </section>

      ${lesson ? `<button class="continue-card" style="--world:${lesson.world.color}">
          <span class="cc-emoji">${lesson.emoji}</span>
          <span class="cc-text"><small>${lesson.world.emoji} ${esc(lesson.world.title)}</small><b>${esc(lesson.title)}</b></span>
          <span class="cc-go">${s.hatched ? 'Continue' : 'Start'} ▶</span>
        </button>` : `<div class="continue-card done"><span class="cc-emoji">🏆</span><span class="cc-text"><b>All lessons complete!</b><small>New worlds coming soon. Keep your streak with practice.</small></span></div>`}

      ${openProject ? `<button class="project-card" data-id="${openProject.id}"><span class="cc-emoji">${openProject.emoji}</span><span class="cc-text"><small>🛠️ Project ready</small><b>${esc(openProject.title)}</b></span><span class="cc-go">Build ▶</span></button>` : ''}
      <div class="quick-row">
        <button class="quick wide two-min">⏱️<span class="t"><b>2-minute mode</b><small>One quick idea${Object.keys(s.completed).length ? ', plus a few reviews' : ''}</small></span></button>
        <button class="quick practice" ${Object.keys(s.completed).length ? '' : 'disabled'}>${dueCount ? `<span class="badge">${dueCount}</span>` : ''}🧠<b>Smart review</b><small>${!Object.keys(s.completed).length ? 'Unlocks after a lesson' : dueCount ? `${dueCount} question${dueCount === 1 ? '' : 's'} due` : 'All caught up! Practise anyway'}</small></button>
        <button class="quick wide bench">🧰<span class="t"><b>Prompt workbench</b><small>Draft a prompt to use at work</small></span></button>
        <button class="quick playground">🎮<b>Playground</b><small>Try code with ${esc(s.pet.name)}</small></button>
      </div>
      ${deferredInstall ? '<button class="install-banner">📲 Install AI Pet Quest on your home screen</button>' : ''}
    </main>${navBar('home')}`, 'screen-home');

  const stageEl = app.querySelector('.home-stage');
  const ps = new PetStage(stageEl, look);
  stageEl.onclick = () => {
    if (!s.hatched) { stageEl.querySelector('.pet-wrap').className = 'pet-wrap wobble'; setTimeout(() => ps.stop(), 800); return; }
    const acts = [{ a: 'jump' }, { a: 'spin' }, { a: 'dance' }, { a: 'wave' }];
    sfx('tap');
    ps.play([acts[Math.floor(Math.random() * acts.length)], { a: 'say', text: TAP_LINES[Math.floor(Math.random() * TAP_LINES.length)] }]);
  };
  const cc = app.querySelector('button.continue-card');
  if (cc) cc.onclick = () => go('#/lesson/' + lesson.id);
  app.querySelector('.two-min').onclick = () => go('#/quick');
  app.querySelector('.practice').onclick = () => go('#/practice');
  const pc = app.querySelector('.project-card');
  if (pc) pc.onclick = () => go('#/project/' + pc.dataset.id);
  app.querySelector('.bench').onclick = () => go('#/bench');
  app.querySelector('.playground').onclick = () => go('#/play');
  const ib = app.querySelector('.install-banner');
  if (ib) ib.onclick = installApp;
  current = () => ps.stop();
}

// ---------- map ----------
function screenMap() {
  const s = st();
  const worldCard = w => {
    const done = w.lessons.filter(l => s.completed[l.id]).length;
    const nodes = w.lessons.map((l, k) => {
      const c = s.completed[l.id];
      const unlocked = isUnlocked(lessonById(l.id));
      const isNext = nextIn(w.subject)?.id === l.id;
      return `<button class="node ${c ? 'done' : ''} ${unlocked ? '' : 'locked'} ${isNext ? 'next' : ''} pos${k % 4}" data-id="${l.id}" ${unlocked ? '' : 'disabled'} aria-label="${esc(l.title)}">
        <span class="node-circle">${unlocked ? l.emoji : '🔒'}</span>
        <span class="node-label">${esc(l.title)}</span>
        ${c ? `<span class="node-stars">${starsHTML(c.stars)}</span>` : ''}
      </button>`;
    }).join('');
    const proj = PROJECTS.find(p => p.world === w.id);
    const pOpen = worldDone(w);
    const pDone = proj && s.projects[proj.id];
    const projNode = proj ? `<button class="node project ${pOpen ? '' : 'locked'} ${pDone ? 'done' : ''} ${pOpen && !pDone ? 'next-proj' : ''}" data-project="${proj.id}" ${pOpen ? '' : 'disabled'}>
        <span class="node-circle">${pOpen ? proj.emoji : '🔒'}</span>
        <span class="node-label">🛠️ Project: ${esc(proj.title)}</span>
        ${pDone ? `<span class="node-stars">${starsHTML(pDone.stars)}</span>` : `<span class="node-sub">${pOpen ? esc(proj.blurb) : 'Finish this world to unlock'}</span>`}
      </button>` : '';
    const trick = TRICKS.find(t => t.world === w.id);
    return `<section class="world" style="--world:${w.color}">
      <div class="world-head"><span class="world-emoji">${w.emoji}</span><div><h2>${esc(w.title)}</h2><p>${esc(w.blurb)}</p></div><span class="world-count">${done}/${w.lessons.length}</span></div>
      <div class="path">${nodes}${projNode}</div>
      ${trick ? `<div class="world-reward ${pOpen ? 'got' : ''}">${pOpen ? '✅' : '🎁'} Pet trick: <code>${trick.call}</code></div>` : ''}
    </section>`;
  };
  const soonCard = w => `<section class="world soon"><div class="world-head"><span class="world-emoji">${w.emoji}</span><div><h2>${esc(w.title)}</h2><p>${esc(w.blurb)}</p></div><span class="world-count">Soon</span></div></section>`;
  const subjects = SUBJECTS.map(x => `<h2 class="subject" id="sub-${x.id}">${x.emoji} ${esc(x.title)}</h2>${WORLDS.filter(w => w.subject === x.id).map(worldCard).join('')}${COMING_SOON.filter(w => w.subject === x.id).map(soonCard).join('')}`).join('');
  const jump = `<div class="jump">${SUBJECTS.map(x => `<button class="chip" data-sub="${x.id}">${x.emoji} ${esc(x.short)}</button>`).join('')}</div>`;
  mount(`${topBar()}<main class="map"><h1 class="page-title">Your quest</h1>${jump}${subjects}</main>${navBar('map')}`, 'screen-map');
  app.querySelectorAll('.node:not(.locked)').forEach(b => b.onclick = () => go(b.dataset.project ? '#/project/' + b.dataset.project : '#/lesson/' + b.dataset.id));
  app.querySelectorAll('.jump .chip').forEach(b => b.onclick = () => { sfx('tap'); document.getElementById('sub-' + b.dataset.sub).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  const nl = nextLesson();
  const n = nl && app.querySelector(`.node[data-id="${nl.id}"]`);
  if (n && Object.keys(s.completed).length) n.scrollIntoView({ block: 'center' });
}

// ---------- machine learning toolkit ----------
// A big download, so ask first. Returns true if it's showing the question instead of the screen.
function askForML(needed, then, back) {
  if (!needed || mlReady()) return false;
  const stop = new AbortController();
  mount(`<main class="ml-gate" hidden>
    <div class="ml-emoji">🧪</div>
    <h1>Real machine learning ahead</h1>
    <p class="lead">This part trains models with <b>scikit-learn</b>, a toolkit used by data teams everywhere.</p>
    <p>It's a one-time download of about <b>${ML_SIZE}</b>. After that it works offline. If you're on mobile data, you might like to wait for wifi.</p>
    <div class="ml-status" role="status"></div>
    <button class="btn big ml-get">Download and start</button>
    <button class="btn big ghost ml-later">Not now</button>
  </main>`, 'screen-ml');
  const box = app.querySelector('.ml-gate');
  current = () => stop.abort();
  checkML().then(ok => {
    if (!box.isConnected) return;
    if (ok) return then();
    box.hidden = false;
  });
  box.querySelector('.ml-later').onclick = back;
  box.querySelector('.ml-get').onclick = () => fetchML(box.querySelector('.ml-get'), box.querySelector('.ml-status'), stop.signal).then(ok => { if (ok && box.isConnected) then(); });
  return true;
}

async function fetchML(btn, status, signal) {
  btn.disabled = true;
  btn.textContent = 'Downloading…';
  status.innerHTML = '<div class="ml-bar"><i></i></div><p class="ml-pct">0%</p>';
  try {
    await saveML(p => { status.querySelector('i').style.width = `${p}%`; status.querySelector('.ml-pct').textContent = `${p}%`; }, signal);
    return true;
  } catch (err) {
    if (err.name === 'AbortError') return false;
    status.innerHTML = `<p class="ml-fail">⚠️ That didn't finish. Check your connection and try again. Anything already downloaded is kept.</p>`;
    btn.disabled = false;
    btn.textContent = 'Try again';
    return false;
  }
}

// ---------- lesson ----------
function screenLesson(id) {
  const lesson = lessonById(id);
  if (!lesson || !isUnlocked(lesson)) return go('#/map');
  if (askForML(lesson.steps.some(stepUsesML), () => screenLesson(id), () => go('#/map'))) return;
  S.setSetting('lastSubject', lesson.world.subject);
  mount('<div class="lesson-root"></div>', 'screen-lesson');
  const player = playSteps(app.querySelector('.lesson-root'), lesson.steps, {
    color: lesson.world.color,
    getLook: look,
    petName: petName(),
    onRender: meet,
    onExplain: (i, text) => S.saveExplain(lesson.id, i, text),
    onExit: () => go('#/home'),
    onDone: ({ results, steps }) => finishLesson(lesson, results, steps),
  });
  current = () => player.destroy();
}

function finishLesson(lesson, results, steps) {
  const scored = steps.map((s, i) => ({ s, r: results[i] })).filter(x => isScored(x.s));
  const mistakes = scored.filter(x => !x.r.firstTry).length;
  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
  const before = st().completed[lesson.id];
  let xp = scored.reduce((n, x) => n + (x.r.firstTry ? 10 : 5), 0) + (before ? 10 : 20);
  const coins = before ? (stars === 3 ? 3 : 1) : 10 + (stars === 3 ? 5 : 0);
  steps.forEach((st2, i) => { const k = `${lesson.id}:${i}`; if (STEP_BY_KEY.has(k)) S.recordReview(k, results[i].firstTry); });
  const tricksBefore = unlockedTricks().length;
  const { hatchedNow } = S.completeLesson(lesson.id, stars);
  const newTrick = unlockedTricks().length > tricksBefore ? TRICKS.find(t => t.world === lesson.world.id) : null;
  const newProject = newTrick ? PROJECTS.find(p => p.world === lesson.world.id) : null;
  const info = S.addXP(xp);
  S.addCoins(coins);
  const accuracy = scored.length ? Math.round(((scored.length - mistakes) / scored.length) * 100) : 100;
  const next = nextIn(lesson.world.subject) || nextLesson();

  const events = [];
  if (hatchedNow) events.push(`<div class="event">🐣 <b>${esc(petName())} hatched!</b> Say hello to your new friend.</div>`);
  if (info.evolved) events.push(`<div class="event">✨ <b>${esc(petName())} grew into a ${STAGES.find(x => x.id === info.stage).name}!</b></div>`);
  if (info.levelUp) events.push(`<div class="event">⬆️ <b>Level ${info.level}!</b></div>`);
  if (info.streakUp) events.push(`<div class="event">🔥 <b>${S.currentStreak()} day streak!</b>${S.currentStreak() > 1 ? ' Keep it going tomorrow.' : ' Come back tomorrow to build it.'}</div>`);
  if (info.goalJustMet) events.push('<div class="event">🎯 <b>Daily goal reached!</b></div>');
  if (newTrick) events.push(`<div class="event">🪄 <b>New trick: <code>${newTrick.call}</code></b> Find it in the trick book on the Pet tab.</div>`);
  if (newProject) events.push(`<div class="event">🛠️ <b>Project unlocked: ${esc(newProject.title)}</b> ${esc(newProject.blurb)}</div>`);

  mount(`<main class="complete" style="--world:${lesson.world.color}">
    <h1>${hatchedNow ? 'It\'s hatching!' : 'Lesson complete!'}</h1>
    <div class="stars-big">${starsHTML(stars)}</div>
    <div class="complete-stage"></div>
    <div class="tiles">
      <div class="tile"><b>+${xp}</b><small>XP</small></div>
      <div class="tile"><b>+${coins}</b><small>🪙 coins</small></div>
      <div class="tile"><b>${accuracy}%</b><small>first try</small></div>
    </div>
    <div class="events">${events.join('')}</div>
    <div class="complete-actions">
      ${newProject ? `<button class="btn big build-project">🛠️ Build ${esc(newProject.title)}</button>` : ''}
      ${next ? `<button class="btn big ${newProject ? 'ghost' : ''} next-lesson">Next: ${esc(next.title)} ▶</button>` : ''}
      <button class="btn big ghost home">Back home</button>
    </div>
  </main>`, 'screen-complete');

  const stageEl = app.querySelector('.complete-stage');
  if (hatchedNow) {
    stageEl.innerHTML = `<div class="hatch">${petSVG({ species: st().pet.species, stage: 'egg' })}</div>`;
    setTimeout(() => {
      if (!stageEl.isConnected) return;
      stageEl.innerHTML = '';
      const ps = new PetStage(stageEl, look);
      ps.wrap.classList.add('pop');
      sfx('levelup');
      confetti(120);
      setTimeout(() => ps.play([{ a: 'jump' }, { a: 'say', text: `Hi! I'm ${petName()}!` }]), 700);
    }, 1600);
  } else {
    const ps = new PetStage(stageEl, look);
    sfx(info.levelUp || info.evolved ? 'levelup' : 'win');
    confetti(info.evolved || info.levelUp ? 140 : 70);
    const show = newTrick ? [{ a: newTrick.name, text: newTrick.demo, item: 'ball', colour: 'pink', thing: 'castle' }, { a: 'say', text: `I learned ${newTrick.name}!` }]
      : [{ a: 'jump' }, { a: 'dance' }, { a: 'say', text: stars === 3 ? 'Perfect!' : 'Yay, we did it!' }];
    setTimeout(() => ps.play(show), 400);
  }
  const bp = app.querySelector('.build-project');
  if (bp) bp.onclick = () => go('#/project/' + newProject.id);
  const nb = app.querySelector('.next-lesson');
  if (nb) nb.onclick = () => go('#/lesson/' + next.id);
  app.querySelector('.home').onclick = () => go('#/home');
}

// ---------- quick practice ----------
function screenPractice() {
  const s = st();
  const doneKeys = ALL_LESSONS.filter(l => s.completed[l.id]).flatMap(keysForLesson);
  if (!doneKeys.length) return go('#/home');
  // Due questions first, then the ones you find hardest, then a random mix.
  const chosen = [];
  const add = k => { if (chosen.length < 6 && STEP_BY_KEY.has(k) && !chosen.includes(k)) chosen.push(k); };
  const due = S.dueReviewKeys();
  due.forEach(add);
  S.weakReviewKeys().forEach(add);
  const rest = doneKeys.slice();
  while (chosen.length < 6 && rest.length) add(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
  const picks = chosen.map(k => STEP_BY_KEY.get(k).step);
  const dueCount = due.filter(k => chosen.includes(k)).length;
  mount('<div class="lesson-root"></div>', 'screen-lesson');
  const player = playSteps(app.querySelector('.lesson-root'), picks, {
    color: '#ec4899', getLook: look, petName: petName(), requeue: false, onRender: meet,
    onExit: () => go('#/home'),
    onDone: ({ results }) => {
      chosen.forEach((k, i) => S.recordReview(k, results[i].firstTry));
      const right = results.filter(r => r.firstTry).length;
      const xp = right * 5 + 5;
      const coins = right === picks.length ? 5 : 2;
      const info = S.addXP(xp);
      S.addCoins(coins);
      mount(`<main class="complete" style="--world:#ec4899">
        <h1>Review done!</h1>
        <p class="muted">${dueCount ? `${dueCount} due question${dueCount === 1 ? '' : 's'} reviewed. ` : ''}Right answers come back later; tricky ones come back tomorrow.</p>
        <div class="complete-stage"></div>
        <div class="tiles"><div class="tile"><b>${right}/${picks.length}</b><small>correct</small></div><div class="tile"><b>+${xp}</b><small>XP</small></div><div class="tile"><b>+${coins}</b><small>🪙 coins</small></div></div>
        <div class="events">${info.streakUp ? `<div class="event">🔥 <b>${S.currentStreak()} day streak!</b></div>` : ''}${info.goalJustMet ? '<div class="event">🎯 <b>Daily goal reached!</b></div>' : ''}${info.levelUp ? `<div class="event">⬆️ <b>Level ${info.level}!</b></div>` : ''}</div>
        <div class="complete-actions"><button class="btn big again">Review more</button><button class="btn big ghost home">Back home</button></div>
      </main>`, 'screen-complete');
      const ps = new PetStage(app.querySelector('.complete-stage'), look);
      sfx('win');
      confetti(50);
      setTimeout(() => ps.play([{ a: 'spin' }, { a: 'say', text: right === picks.length ? 'Flawless!' : 'Practice makes perfect!' }]), 300);
      app.querySelector('.again').onclick = () => screenPractice();
      app.querySelector('.home').onclick = () => go('#/home');
    },
  });
  current = () => player.destroy();
}

// ---------- 2-minute mode ----------
// One small stand-alone idea, plus up to three review questions.
function screenQuick() {
  const s = st();
  // Unseen ideas first, starting with the subject you're studying, then the one seen longest ago.
  const rank = b => (s.bites[b.id] || '') + (b.subject === s.lastSubject ? '0' : '1');
  const bite = BITES.slice().sort((a, b) => (rank(a) < rank(b) ? -1 : rank(a) > rank(b) ? 1 : 0))[0];
  const keys = [...new Set([...S.dueReviewKeys(), ...S.weakReviewKeys()])].filter(k => STEP_BY_KEY.has(k)).slice(0, 3);
  const steps = [...bite.steps, ...keys.map(k => STEP_BY_KEY.get(k).step)];
  mount('<div class="lesson-root"></div>', 'screen-lesson');
  const player = playSteps(app.querySelector('.lesson-root'), steps, {
    color: '#0891b2', getLook: look, petName: petName(), requeue: false, onRender: meet,
    onExit: () => go('#/home'),
    onDone: ({ results }) => {
      keys.forEach((k, i) => S.recordReview(k, results[bite.steps.length + i].firstTry));
      S.seeBite(bite.id);
      const scored = steps.map((x, i) => ({ x, r: results[i] })).filter(o => isScored(o.x));
      const right = scored.filter(o => o.r.firstTry).length;
      const xp = right * 5 + 5;
      const info = S.addXP(xp);
      S.addCoins(3);
      mount(`<main class="complete" style="--world:#0891b2">
        <h1>Quick win! ⏱️</h1>
        <p class="lead">Today's idea: <b>${esc(bite.title)}</b></p>
        <div class="complete-stage"></div>
        <div class="tiles"><div class="tile"><b>${right}/${scored.length}</b><small>correct</small></div><div class="tile"><b>+${xp}</b><small>XP</small></div><div class="tile"><b>+3</b><small>🪙 coins</small></div></div>
        <div class="events">${info.streakUp ? `<div class="event">🔥 <b>${S.currentStreak()} day streak!</b></div>` : ''}${info.goalJustMet ? '<div class="event">🎯 <b>Daily goal reached!</b></div>' : ''}${info.levelUp ? `<div class="event">⬆️ <b>Level ${info.level}!</b></div>` : ''}</div>
        <div class="complete-actions"><button class="btn big again">Another 2 minutes</button><button class="btn big ghost home">Back home</button></div>
      </main>`, 'screen-complete');
      const ps = new PetStage(app.querySelector('.complete-stage'), look);
      sfx('win');
      confetti(50);
      if (s.hatched) setTimeout(() => ps.play([{ a: 'jump' }, { a: 'say', text: 'Small steps count!' }]), 300);
      app.querySelector('.again').onclick = () => screenQuick();
      app.querySelector('.home').onclick = () => go('#/home');
    },
  });
  current = () => player.destroy();
}

// ---------- prompt workbench ----------
// Draft, check and copy prompts. Nothing is sent anywhere.
function screenBench() {
  const ids = Object.keys(RULES);
  const gaps = t => (t.match(/\[[^\]\n]+\]/g) || []).length;
  mount(`<header class="subbar"><a href="#/home" class="icon-btn" aria-label="Back">←</a><h1>Prompt workbench</h1><span></span></header>
    <main class="playground benchpage">
      <p class="muted">Draft a prompt here, then copy it into the AI tool you use. This app doesn't send it anywhere.</p>
      <b class="small">Start from a template</b>
      <div class="snips">${TEMPLATES.map(t => `<button class="chip tpl" data-id="${t.id}">${t.emoji} ${esc(t.name)}</button>`).join('')}</div>
      <textarea class="prompt-box" rows="11" aria-label="Your prompt" placeholder="Type a prompt, or pick a template above…"></textarea>
      <p class="gaps small" aria-live="polite"></p>
      <div class="btn-row"><button class="btn copy">📋 Copy</button><button class="btn ghost keep">💾 Save</button><button class="btn ghost clear">Clear</button></div>
      <h2 class="bench-h">What's in it?</h2>
      <div class="pills"></div>
      <p class="muted small tipline"></p>
      <p class="muted small">${ROUGH_NOTE} You won't need every item every time.</p>
      <div class="note">🔒 Before you paste work information into any AI tool, check it's one your workplace allows.</div>
      <h2 class="bench-h">Saved prompts</h2>
      <div class="saved"></div>
    </main>`, 'screen-bench');
  const ta = app.querySelector('.prompt-box');
  const draw = () => {
    const res = checkPrompt(ta.value, ids);
    app.querySelector('.pills').innerHTML = res.map(r => `<button class="pill ${r.ok ? 'on' : ''}" data-id="${r.id}">${r.ok ? '✅' : '＋'} ${esc(r.label)}</button>`).join('');
    const n = gaps(ta.value);
    app.querySelector('.gaps').textContent = n ? `✏️ ${n} gap${n === 1 ? '' : 's'} in [brackets] to fill in` : '';
    app.querySelectorAll('.copy, .keep, .clear').forEach(b => { b.disabled = !ta.value.trim(); });
  };
  const drawSaved = () => {
    const list = st().prompts;
    app.querySelector('.saved').innerHTML = list.length ? list.map((p, i) => `<div class="saved-row"><button class="open" data-i="${i}">${esc(p.text.replace(/\s+/g, ' ').slice(0, 90))}</button><button class="icon-btn del" data-i="${i}" aria-label="Delete saved prompt">🗑️</button></div>`).join('') : '<p class="muted small">Nothing saved yet.</p>';
  };
  const swap = text => { if (ta.value.trim() && ta.value !== text && !confirm('Replace what you\'ve written?')) return; ta.value = text; ta.oninput(); };
  ta.value = st().draft;
  ta.oninput = () => { S.setSetting('draft', ta.value.slice(0, 8000)); app.querySelector('.tipline').textContent = ''; draw(); };
  app.querySelectorAll('.tpl').forEach(b => b.onclick = () => { sfx('tap'); swap(TEMPLATES.find(t => t.id === b.dataset.id).text); });
  app.querySelector('.pills').onclick = e => { const b = e.target.closest('.pill'); if (b) app.querySelector('.tipline').textContent = `${RULES[b.dataset.id].label}: ${RULES[b.dataset.id].tip}`; };
  app.querySelector('.copy').onclick = async () => {
    try { await navigator.clipboard.writeText(ta.value); } catch { ta.focus(); ta.select(); document.execCommand('copy'); }
    sfx('coin');
    toast(gaps(ta.value) ? '📋 Copied. Some [gaps] still need filling in.' : '📋 Copied!');
  };
  app.querySelector('.keep').onclick = () => { S.savePrompt(ta.value.trim()); sfx('coin'); toast('💾 Saved on this phone'); drawSaved(); };
  app.querySelector('.clear').onclick = () => { if (confirm('Clear this draft?')) { ta.value = ''; ta.oninput(); } };
  app.querySelector('.saved').onclick = e => {
    const o = e.target.closest('.open');
    const d = e.target.closest('.del');
    if (o) { swap(st().prompts[+o.dataset.i].text); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    if (d && confirm('Delete this saved prompt?')) { S.deletePrompt(+d.dataset.i); drawSaved(); }
  };
  draw();
  drawSaved();
}

// ---------- glossary pop-up ----------
// Terms count as "met" once they've appeared in something you studied.
const meet = node => S.meetTerms([...node.querySelectorAll('.term')].map(b => b.dataset.term));

function showTerm(id) {
  const t = TERMS[id];
  if (!t) return;
  const pop = document.createElement('div');
  pop.className = 'term-pop';
  pop.innerHTML = `<div class="term-card" role="dialog" aria-modal="true" aria-label="${esc(t.term)}"><h2>${esc(t.term)}</h2><div class="prose">${md(t.text)}</div>${t.eg ? `<div class="say">👉 ${mdi(t.eg)}</div>` : ''}<button class="btn big close" style="margin-top:14px">Got it</button></div>`;
  const back = document.activeElement;
  const close = () => { pop.remove(); document.removeEventListener('keydown', onKey); if (back && back.isConnected) back.focus({ preventScroll: true }); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  pop.onclick = e => { if (e.target === pop || e.target.closest('.close')) close(); };
  document.addEventListener('keydown', onKey);
  document.body.appendChild(pop);
  pop.querySelector('.close').focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const b = e.target.closest('.term');
  if (!b) return;
  if (b.closest('.term-pop')) b.closest('.term-pop').remove();
  showTerm(b.dataset.term);
});
window.addEventListener('hashchange', () => document.querySelectorAll('.term-pop').forEach(p => p.remove()));

// ---------- playground ----------
const SNIPPETS = [
  ['Trick show', 'pet.say("Welcome to the show!")\nfor i in range(3):\n    pet.jump()\npet.spin()\npet.say("Ta-da!")'],
  ['Snack time', 'snacks = ["apple", "carrot", "cake"]\nfor food in snacks:\n    pet.eat(food)\nprint("Hunger is now", pet.hunger)'],
  ['Check-up', 'print("Hunger:", pet.hunger)\nprint("Energy:", pet.energy)\nif pet.is_hungry():\n    pet.eat("pizza")\nelse:\n    pet.play("ball")'],
  ['Toy tokens', 'from toyai import split_tokens, count_tokens\n\ntext = "Tokenisation is surprisingly fun!"\nprint(split_tokens(text))\nprint(count_tokens(text), "toy tokens")'],
  ['Toy writer', 'from toyai import NextWord\n\nmodel = NextWord("the cat sat on the mat and the cat ran to the door")\nprint(model.odds("the"))\npet.chatter(model.write("the", 6, temperature=1, seed=3))'],
  ['Toy search', 'from toyai import search\n\nnotes = ["Dogs are welcome", "Lunch is at noon", "Free parking"]\nprint(search("Can I bring my puppy?", notes))'],
  ['Real ML', 'from sklearn.tree import DecisionTreeClassifier\n\n# Hours of sun and mm of rain\nX = [[9, 0], [8, 1], [2, 12], [1, 20]]\ny = ["beach", "beach", "museum", "museum"]\nmodel = DecisionTreeClassifier(random_state=0)\nmodel.fit(X, y)\nprint(model.predict([[7, 2]])[0])'],
  ['Toy agent', 'from toyai import pretend_decide\n\nresults = {"check_tables": 6, "book_table": "booked"}\nseen = []\nfor turn in range(5):\n    move = pretend_decide("Book 4 seats on Friday", seen)\n    print(move)\n    if move["tool"] == "finish":\n        break\n    seen.append((move["tool"], results[move["tool"]]))'],
  ['Dance party', 'for i in range(4):\n    pet.dance()\n    pet.say(f"Move {i + 1}!")'],
];

function screenPlay() {
  const s = st();
  mount(`<header class="subbar"><a href="#/home" class="icon-btn" aria-label="Back">←</a><h1>Playground</h1><span></span></header>
    <main class="playground">
      <p class="muted">Write any Python you like. <code>toyai</code> has tiny pretend AI tools (not a real LLM). Your pet knows: ${[...BASIC_TRICKS, ...unlockedTricks()].map(t => `<code>${t.name}</code>`).join(' ')}</p>
      <div class="mini-stage big-stage"></div>
      <div class="snips">${SNIPPETS.map((x, k) => `<button class="chip" data-k="${k}">${x[0]}</button>`).join('')}</div>
      <div class="pg-editor"></div>
      <button class="btn big run" disabled>Loading Python…</button>
      <div class="output-area"></div>
    </main>`, 'screen-play');
  ensurePython().catch(() => {});
  const stage = new PetStage(app.querySelector('.mini-stage'), look);
  const saved = localStorage.getItem('aiquest-playground');
  const editor = createEditor(app.querySelector('.pg-editor'), { value: saved ?? SNIPPETS[0][1], onRun: () => run() });
  const btn = app.querySelector('.run');
  const out = app.querySelector('.output-area');
  const off = onPythonStatus(r => { if (!btn.dataset.busy) { btn.disabled = !r; btn.textContent = r ? '▶ Run code' : 'Loading Python…'; } });
  app.querySelectorAll('.snips .chip').forEach(b => b.onclick = () => { editor.value = SNIPPETS[+b.dataset.k][1]; sfx('tap'); });
  async function run() {
    if (btn.disabled) return;
    localStorage.setItem('aiquest-playground', editor.value);
    if (usesML(editor.value) && !await checkML()) { askForML(true, screenPlay, screenPlay); return; }
    btn.dataset.busy = '1';
    btn.disabled = true;
    btn.textContent = usesML(editor.value) ? 'Running… (the toolkit may take a moment)' : 'Running…';
    const res = await runPython(editor.value, { pet_name: s.pet.name, locked: lockedTrickNames() }).catch(err => ({ ok: false, output: '', actions: [], error: { type: 'Error', message: String(err.message || err), hint: '' } }));
    delete btn.dataset.busy;
    btn.disabled = false;
    btn.textContent = '▶ Run code';
    renderOutput(out, res);
    stage.play(res.actions || []);
  }
  btn.onclick = run;
  current = () => { off(); stage.stop(); localStorage.setItem('aiquest-playground', editor.value); };
}

// ---------- pet customise ----------
function screenPet(tab = 'color') {
  const s = st();
  const items = S.SHOP.filter(i => i.type === tab);
  const equipped = i => (s.pet[i.type] ?? null) === i.value || (i.type === 'color' && !s.pet.color && i.value === 'classic');
  mount(`${topBar()}<main class="petpage">
    <section class="pet-card">${roomHTML(tab === 'room' && s.preview ? s.preview : s.pet.room, '<div class="home-stage"></div>')}
      <div class="pet-info"><div class="pet-name">${esc(s.pet.name)} <button class="link rename">✏️ rename</button></div></div></section>
    ${s.hatched ? '' : '<p class="note">🥚 Your pet is still an egg. Finish a lesson to hatch it, then dress it up!</p>'}
    <div class="tabs">${[['color', '🎨 Colours'], ['hat', '🎩 Hats'], ['room', '🏡 Rooms'], ['toy', '🧸 Toys'], ['tricks', '🪄 Tricks']].map(([id, l]) => `<button class="tab ${tab === id ? 'active' : ''}" data-tab="${id}">${l}</button>`).join('')}</div>
    ${tab === 'tricks' ? trickBookHTML() : ''}
    <div class="shop-grid">${items.map(i => {
      const own = S.owns(i.id);
      const eq = equipped(i);
      const lock = own ? null : S.lockReason(i);
      const vis = i.type === 'color' ? `<span class="swatch" style="background:${i.swatch}"></span>` : `<span class="shop-ic">${i.icon}</span>`;
      const label = eq ? (i.type === 'hat' || i.type === 'color' ? '✓ Wearing' : '✓ Using') : own ? 'Tap to use' : lock ? `🔒 ${lock}` : `🪙 ${i.cost}`;
      return `<button class="shop-item ${eq ? 'equipped' : ''} ${own ? 'owned' : ''} ${lock ? 'locked' : ''} ${i.stage ? 'legendary' : ''}" data-id="${i.id}">${vis}<b>${esc(i.name)}</b>
        <small>${label}</small></button>`;
    }).join('')}</div>
    <p class="muted center small">Earn coins by finishing lessons and practice. Perfect lessons earn bonus coins! 🔒 items unlock as you level up.</p>
  </main>${navBar('pet')}`, 'screen-pet');
  const ps = new PetStage(app.querySelector('.home-stage'), look);
  app.querySelectorAll('.tab').forEach(b => b.onclick = () => { sfx('tap'); screenPet(b.dataset.tab); });
  app.querySelectorAll('.trick:not(.locked)').forEach(b => b.onclick = () => {
    if (!s.hatched) return toast('🥚 Hatch your egg first by finishing a lesson!');
    sfx('tap');
    ps.play([{ a: b.dataset.name, text: TRICKS.find(t => t.name === b.dataset.name)?.demo || (b.dataset.name === 'sing' ? 'La la la!' : 'Hi!'), food: 'apple', toy: 'ball', item: 'stick', colour: 'blue', thing: 'castle' }]);
  });
  app.querySelector('.rename').onclick = () => {
    const n = prompt('New name for your pet:', s.pet.name);
    if (n && n.trim()) { S.updatePet({ name: n.trim().slice(0, 16) }); screenPet(tab); }
  };
  app.querySelectorAll('.shop-item').forEach(b => b.onclick = () => {
    const item = S.SHOP.find(i => i.id === b.dataset.id);
    if (!S.owns(item.id)) {
      const lock = S.lockReason(item);
      if (lock) { buzz([30, 40, 30]); toast(item.stage ? `🔒 Unlocks when ${esc(st().pet.name)} becomes a ${lock} (${STAGES.find(x => x.id === item.stage).xp} XP).` : `🔒 Unlocks at ${lock}. Keep learning!`); return; }
      if (st().coins < item.cost) { buzz([30, 40, 30]); toast(`You need 🪙 ${item.cost - st().coins} more coins. Finish a lesson to earn some!`); return; }
      if (!confirm(`Buy ${item.name} for ${item.cost} coins?`)) return;
      S.buy(item);
      sfx('coin');
      confetti(30);
    }
    S.equip(item);
    sfx('tap');
    screenPet(tab);
    if (st().hatched) setTimeout(() => app.querySelector('.home-stage') && new PetStage(app.querySelector('.home-stage'), look).play([{ a: 'spin' }]), 50);
  });
  current = () => ps.stop();
}

function trickBookHTML() {
  const got = unlockedTricks();
  const row = (t, locked, where) => `<button class="trick ${locked ? 'locked' : ''}" data-name="${t.name}" ${locked ? 'disabled' : ''}>
      <span class="trick-ic">${locked ? '🔒' : t.emoji}</span>
      <span class="trick-text"><code>${esc(t.call)}</code><small>${locked ? `Finish ${esc(where)} to unlock` : esc(t.text)}</small></span>
      ${locked ? '' : '<span class="trick-play">▶</span>'}</button>`;
  return `<p class="muted small">Tap a trick to watch it. Use them in the Playground and in lessons.</p>
    <h3 class="trick-h">Starter commands</h3><div class="tricks">${BASIC_TRICKS.map(t => row(t, false)).join('')}</div>
    <h3 class="trick-h">Unlocked tricks · ${got.length}/${TRICKS.length}</h3><div class="tricks">${TRICKS.map(t => row(t, !got.includes(t), (worldById(t.world) || { title: 'a future world' }).title)).join('')}</div>`;
}

// ---------- notes (cheat sheet) ----------
function screenNotes() {
  const s = st();
  const worlds = WORLDS.map(w => {
    const cards = w.lessons.map(l => {
      if (!l.cheat) return '';
      if (!s.completed[l.id]) return `<div class="note-card locked" data-hay=""><b>🔒 ${esc(l.title)}</b><small>Finish this lesson to add it to your notes</small></div>`;
      const hay = esc(`${l.title} ${l.cheat.text} ${l.cheat.say || ''} ${l.cheat.code || ''}`.toLowerCase());
      return `<div class="note-card" data-hay="${hay}"><div class="note-head"><span>${l.emoji}</span><b>${esc(l.title)}</b></div>
        <div class="prose small">${md(l.cheat.text)}</div>${l.cheat.code ? codeBlock(l.cheat.code) : ''}
        ${l.cheat.say ? `<div class="say">🗣️ <b>Say it at work:</b> ${mdi(l.cheat.say)}</div>` : ''}
        ${S.explainsFor(l.id).map(t => `<div class="say mine">💬 <b>Your words:</b> ${esc(t)}</div>`).join('')}
        ${l.cheat.code ? `<button class="link try" data-id="${l.id}">▶ Try it in the Playground</button>` : ''}</div>`;
    }).join('');
    return `<section class="note-world" style="--world:${w.color}"><h2>${w.emoji} ${esc(w.title)}</h2>${cards}</section>`;
  }).join('');
  const any = Object.keys(s.completed).length;
  const metTerms = Object.keys(s.terms).filter(id => TERMS[id]).sort((a, b) => TERMS[a].term.localeCompare(TERMS[b].term));
  mount(`${topBar()}<main class="notes">
    <h1 class="page-title">Notes</h1>
    <p class="muted">Your AI cheat sheet. Every lesson you finish adds a card.</p>
    ${any ? '<input class="search" type="search" placeholder="🔍 Search, e.g. token, context, temperature" aria-label="Search notes">' : ''}
    <p class="muted center no-match" hidden>Nothing matches that yet.</p>
    ${metTerms.length ? `<section class="gloss-box"><h2>📖 Jargon you've met · ${metTerms.length}/${Object.keys(TERMS).length}</h2><div class="gloss">${metTerms.map(id => `<button class="term" data-term="${id}">${esc(TERMS[id].term)}</button>`).join('')}</div></section>` : ''}
    <div class="note-list">${any ? worlds : '<p class="muted center">Finish your first lesson to start your notes!</p>'}</div>
  </main>${navBar('notes')}`, 'screen-notes');
  const inp = app.querySelector('.search');
  if (inp) inp.oninput = () => {
    const q = inp.value.trim().toLowerCase();
    let shown = 0;
    app.querySelectorAll('.note-world').forEach(sec => {
      let n = 0;
      sec.querySelectorAll('.note-card').forEach(card => {
        const ok = !q || (card.dataset.hay && card.dataset.hay.includes(q));
        card.hidden = !ok;
        if (ok) n++;
      });
      sec.hidden = n === 0;
      shown += n;
    });
    app.querySelectorAll('.gloss .term').forEach(b => {
      const t = TERMS[b.dataset.term];
      b.hidden = !!q && !`${t.term} ${t.text}`.toLowerCase().includes(q);
      if (!b.hidden) shown++;
    });
    app.querySelector('.no-match').hidden = shown > 0;
  };
  app.querySelectorAll('.try').forEach(b => b.onclick = () => {
    localStorage.setItem('aiquest-playground', lessonById(b.dataset.id).cheat.code);
    go('#/play');
  });
}

// ---------- projects ----------
function screenProject(id) {
  const p = projectById(id);
  if (!p || !worldDone(worldById(p.world))) return go('#/map');
  if (askForML(p.steps.some(stepUsesML), () => screenProject(id), () => go('#/map'))) return;
  mount('<div class="lesson-root"></div>', 'screen-lesson');
  const w = worldById(p.world);
  const player = playSteps(app.querySelector('.lesson-root'), p.steps, {
    color: w.color, getLook: look, petName: petName(), onRender: meet,
    onExplain: (i, text) => S.saveExplain(p.id, i, text),
    onExit: () => go('#/map'),
    onDone: ({ results, steps }) => {
      const scored = steps.map((x, i) => ({ x, r: results[i] })).filter(o => isScored(o.x));
      const mistakes = scored.filter(o => !o.r.firstTry).length;
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const before = st().projects[p.id];
      const xp = scored.reduce((n, o) => n + (o.r.firstTry ? 10 : 5), 0) + (before ? 20 : 40);
      const coins = before ? 5 : 25 + (stars === 3 ? 10 : 0);
      S.completeProject(p.id, stars);
      const info = S.addXP(xp);
      S.addCoins(coins);
      const last = [...steps].reverse().find(x => x.solution);
      mount(`<main class="complete" style="--world:${w.color}">
        <h1>You built it! 🛠️</h1>
        <div class="stars-big">${starsHTML(stars)}</div>
        <p class="lead">${p.emoji} <b>${esc(p.title)}</b></p>
        <div class="complete-stage"></div>
        <div class="tiles"><div class="tile"><b>+${xp}</b><small>XP</small></div><div class="tile"><b>+${coins}</b><small>🪙 coins</small></div><div class="tile"><b>${scored.length ? Math.round(((scored.length - mistakes) / scored.length) * 100) : 100}%</b><small>first try</small></div></div>
        <div class="events">${info.levelUp ? `<div class="event">⬆️ <b>Level ${info.level}!</b></div>` : ''}${info.evolved ? `<div class="event">✨ <b>${esc(petName())} grew into a ${STAGES.find(x => x.id === info.stage).name}!</b></div>` : ''}${info.streakUp ? `<div class="event">🔥 <b>${S.currentStreak()} day streak!</b></div>` : ''}</div>
        ${last ? `<details class="final-code"><summary>📜 See the finished program</summary>${codeBlock(last.solution)}</details>` : ''}
        <div class="complete-actions">${last ? '<button class="btn big ghost tinker">✏️ Tinker with it in the Playground</button>' : ''}<button class="btn big home">Back to the map</button></div>
      </main>`, 'screen-complete');
      const ps = new PetStage(app.querySelector('.complete-stage'), look);
      sfx('levelup');
      confetti(140);
      setTimeout(() => ps.play([{ a: 'jump' }, { a: 'spin' }, { a: 'say', text: 'We built something real!' }]), 400);
      const tk = app.querySelector('.tinker');
      if (tk) tk.onclick = () => { localStorage.setItem('aiquest-playground', last.solution); go('#/play'); };
      app.querySelector('.home').onclick = () => go('#/map');
    },
  });
  current = () => player.destroy();
}

// ---------- me / settings ----------
function screenMe() {
  const s = st();
  const lv = S.levelInfo();
  const done = Object.keys(s.completed).length;
  const perfect = Object.values(s.completed).filter(c => c.stars === 3).length;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  mount(`${topBar()}<main class="me">
    <h1 class="page-title">Your progress</h1>
    <div class="stat-grid">
      <div class="tile"><b>${lv.level}</b><small>Level</small></div>
      <div class="tile"><b>${s.xp}</b><small>Total XP</small></div>
      <div class="tile"><b>${done}/${ALL_LESSONS.length}</b><small>Lessons</small></div>
      <div class="tile"><b>${perfect}</b><small>Perfect ★★★</small></div>
      <div class="tile"><b>🔥 ${S.currentStreak()}</b><small>Streak</small></div>
      <div class="tile"><b>${s.streak.best}</b><small>Best streak</small></div>
      <div class="tile"><b>${Object.keys(s.projects || {}).length}/${PROJECTS.length}</b><small>Projects</small></div>
      <div class="tile"><b>${unlockedTricks().length}/${TRICKS.length}</b><small>Tricks</small></div>
      <div class="tile"><b>${Object.keys(s.review || {}).length}</b><small>In review deck</small></div>
    </div>
    ${calendarHTML()}
    <section class="card">
      <h2>Daily goal</h2>
      <div class="seg">${S.DAILY_GOALS.map(g => `<button class="seg-btn ${s.dailyGoal === g ? 'active' : ''}" data-g="${g}">${g} XP<small>${g === 20 ? 'Casual' : g === 40 ? 'Regular' : 'Keen'}</small></button>`).join('')}</div>
    </section>
    <section class="card">
      <h2>Settings</h2>
      <label class="row"><span>🔊 Sound effects</span><input type="checkbox" class="toggle sound" ${s.sound ? 'checked' : ''}></label>
      ${standalone ? '<p class="muted small">✅ Installed on your home screen.</p>' : `
        <div class="install-help"><b>📲 Put it on your home screen</b>
        ${deferredInstall ? '<button class="btn install">Install app</button>' : isIOS
          ? '<p>In Safari, tap the <b>Share</b> button (square with an arrow), then <b>Add to Home Screen</b>.</p>'
          : '<p>Open your browser menu (⋮) and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>'}</div>`}
    </section>
    <section class="card ml-card">
      <h2>Machine learning, offline</h2>
      <p class="muted small ml-text">The Machine Learning lessons use a one-time ${ML_SIZE} download. Save it now to use them without internet.</p>
      <div class="ml-status" role="status"></div>
      <button class="btn ghost ml-save">⬇️ Save for offline</button>
    </section>
    <section class="card">
      <h2>Backup</h2>
      <p class="muted small">Your progress lives on this device. Save a backup file to move it to another phone.</p>
      <div class="btn-row"><button class="btn ghost export">⬇️ Save backup</button><label class="btn ghost">⬆️ Load backup<input type="file" accept=".json,application/json" class="import" hidden></label></div>
    </section>
    <button class="link danger reset">Reset all progress</button>
    <p class="muted small center">AI Pet Quest · real Python, pretend AI. Nothing you type leaves your phone.</p>
  </main>${navBar('me')}`, 'screen-me');
  app.querySelectorAll('.seg-btn').forEach(b => b.onclick = () => { S.setSetting('dailyGoal', +b.dataset.g); sfx('tap'); screenMe(); });
  app.querySelector('.sound').onchange = e => { S.setSetting('sound', e.target.checked); sfx('tap'); };
  const ib = app.querySelector('.install');
  if (ib) ib.onclick = installApp;
  const mlBtn = app.querySelector('.ml-save');
  const showSaved = () => { if (!mlBtn.isConnected) return; mlBtn.hidden = true; app.querySelector('.ml-card .ml-status').innerHTML = ''; app.querySelector('.ml-text').textContent = '✅ Saved on this device. The Machine Learning lessons work offline.'; };
  checkML().then(ok => { if (ok) showSaved(); });
  mlBtn.onclick = () => fetchML(mlBtn, app.querySelector('.ml-card .ml-status')).then(ok => { if (ok) showSaved(); });
  app.querySelector('.export').onclick = () => {
    const blob = new Blob([S.exportData()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ai-pet-quest-backup-${S.dayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  app.querySelector('.import').onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    try { S.importData(await f.text()); toast('✅ Backup loaded!'); go('#/home'); } catch (err) { toast('⚠️ ' + esc(err.message)); }
  };
  app.querySelector('.reset').onclick = () => {
    if (confirm('Reset ALL progress, coins and your pet? This cannot be undone.') && confirm('Are you really sure?')) { S.resetAll(); go('#/home'); }
  };
}

function calendarHTML() {
  const days = new Set(st().activeDays);
  const cells = [];
  const d = new Date();
  d.setDate(d.getDate() - 27);
  for (let k = 0; k < 28; k++) {
    const key = S.dayKey(d);
    cells.push(`<i class="${days.has(key) ? 'on' : ''} ${k === 27 ? 'today' : ''}" title="${key}"></i>`);
    d.setDate(d.getDate() + 1);
  }
  return `<section class="card"><h2>Last 4 weeks</h2><div class="cal">${cells.join('')}</div></section>`;
}

async function installApp() {
  if (!deferredInstall) return;
  deferredInstall.prompt();
  await deferredInstall.userChoice.catch(() => {});
  deferredInstall = null;
  route();
}

// ---------- stuck Python ----------
// Only speaks up when you're on a step that's waiting for Python.
let slowWhy = null;
function showSlow() {
  document.querySelector('.py-slow')?.remove();
  if (!slowWhy || ![...app.querySelectorAll('.run, .run-small')].some(b => b.disabled && !b.dataset.busy)) return;
  const bar = document.createElement('div');
  bar.className = 'py-slow';
  bar.setAttribute('role', 'status');
  bar.innerHTML = `<span>🐢 ${slowWhy === 'slow' ? 'Python is taking a while to load. A slow connection can do that the first time.' : 'Python couldn\'t start. Check your connection.'}</span><button class="btn">Try again</button>`;
  bar.querySelector('button').onclick = () => { slowWhy = null; bar.remove(); retryPython(); };
  document.body.appendChild(bar);
}
onPythonSlow(why => { slowWhy = why; showSlow(); });
onReadyFor(true, ready => { if (ready) { slowWhy = null; showSlow(); } });
onPythonStatus(ready => { if (ready) { slowWhy = null; showSlow(); } });
// Screens and steps change without a reload, so keep the message in step with them.
setInterval(() => { if (slowWhy || document.querySelector('.py-slow')) { if (!document.querySelector('.py-slow') || ![...app.querySelectorAll('.run, .run-small')].some(b => b.disabled)) showSlow(); } }, 1000);

// ---------- router ----------
function route() {
  const s = st();
  const h = location.hash.replace(/^#\/?/, '');
  const [name, arg] = h.split('/');
  if (!s.pet) return screenWelcome();
  switch (name) {
    case 'map': return screenMap();
    case 'lesson': return screenLesson(arg);
    case 'project': return screenProject(arg);
    case 'notes': return screenNotes();
    case 'practice': return screenPractice();
    case 'quick': return screenQuick();
    case 'bench': return screenBench();
    case 'play': return screenPlay();
    case 'pet': return screenPet();
    case 'me': return screenMe();
    default: return screenHome();
  }
}

// Lessons finished before smart review existed go into the deck too.
S.seedReview(ALL_LESSONS.filter(l => S.getState().completed[l.id]).flatMap(keysForLesson));

window.addEventListener('hashchange', route);
route();

// Warm up Python quietly once the app has settled, so the first code step is instant.
setTimeout(() => { if (st().pet) ensurePython().catch(() => {}); }, 2500);

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.search === '?sw')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Exposed for debugging in the browser console
window.aiquest = { state: S, md };
