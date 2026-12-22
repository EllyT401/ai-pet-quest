// Progress saved on this device (localStorage): XP, streak, coins, pet, completed lessons.
import { stageFor, STAGES } from './pet.js';

const KEY = 'aiquest-v1';

export const SHOP = [
  // colours
  { id: 'color:classic', type: 'color', value: 'classic', name: 'Classic', cost: 0, swatch: 'linear-gradient(135deg,#38bdf8,#c08457,#a78bfa,#fb923c)' },
  { id: 'color:pink', type: 'color', value: 'pink', name: 'Bubblegum', cost: 30, swatch: '#f472b6' },
  { id: 'color:mint', type: 'color', value: 'mint', name: 'Mint', cost: 30, swatch: '#34d399' },
  { id: 'color:sky', type: 'color', value: 'sky', name: 'Sky', cost: 30, swatch: '#38bdf8' },
  { id: 'color:purple', type: 'color', value: 'purple', name: 'Grape', cost: 40, swatch: '#a78bfa' },
  { id: 'color:gold', type: 'color', value: 'gold', name: 'Gold', cost: 60, swatch: '#fbbf24' },
  { id: 'color:midnight', type: 'color', value: 'midnight', name: 'Midnight', cost: 60, swatch: '#475569' },
  { id: 'color:rainbow', type: 'color', value: 'rainbow', name: 'Rainbow', cost: 150, swatch: 'linear-gradient(135deg,#f87171,#fbbf24,#4ade80,#60a5fa,#c084fc)' },
  { id: 'color:ocean', type: 'color', value: 'ocean', name: 'Ocean', cost: 50, swatch: '#06b6d4' },
  { id: 'color:forest', type: 'color', value: 'forest', name: 'Leafy', cost: 50, swatch: '#65a30d' },
  { id: 'color:sunset', type: 'color', value: 'sunset', name: 'Sunset', cost: 120, level: 5, swatch: 'linear-gradient(180deg,#f472b6,#fb923c,#facc15)' },
  { id: 'color:candy', type: 'color', value: 'candy', name: 'Candy cane', cost: 140, level: 8, swatch: 'repeating-linear-gradient(135deg,#f43f5e 0 8px,#fff1f2 8px 16px)' },
  { id: 'color:lava', type: 'color', value: 'lava', name: 'Lava', cost: 160, level: 10, swatch: 'linear-gradient(135deg,#fbbf24,#f97316,#dc2626)' },
  { id: 'color:galaxy', type: 'color', value: 'galaxy', name: 'Galaxy', cost: 200, level: 14, swatch: 'radial-gradient(circle at 35% 30%,#a78bfa,#6d28d9,#1e1b4b)' },
  { id: 'color:legendgold', type: 'color', value: 'legendgold', name: 'Legend gold', cost: 250, stage: 'legend', swatch: 'linear-gradient(135deg,#fde68a,#facc15,#fef9c3,#d97706)' },
  // hats
  { id: 'hat:none', type: 'hat', value: null, name: 'No hat', cost: 0, icon: '🚫' },
  { id: 'hat:bow', type: 'hat', value: '🎀', name: 'Bow', cost: 20, icon: '🎀' },
  { id: 'hat:flower', type: 'hat', value: '🌸', name: 'Flower', cost: 20, icon: '🌸' },
  { id: 'hat:cap', type: 'hat', value: '🧢', name: 'Cap', cost: 35, icon: '🧢' },
  { id: 'hat:party', type: 'hat', value: '🥳', name: 'Party face', cost: 35, icon: '🥳' },
  { id: 'hat:headphones', type: 'hat', value: '🎧', name: 'Headphones', cost: 45, icon: '🎧' },
  { id: 'hat:tophat', type: 'hat', value: '🎩', name: 'Top hat', cost: 60, icon: '🎩' },
  { id: 'hat:grad', type: 'hat', value: '🎓', name: 'Graduate', cost: 80, icon: '🎓' },
  { id: 'hat:crown', type: 'hat', value: '👑', name: 'Crown', cost: 120, icon: '👑' },
  { id: 'hat:sunhat', type: 'hat', value: '👒', name: 'Sun hat', cost: 30, icon: '👒' },
  { id: 'hat:sunflower', type: 'hat', value: '🌻', name: 'Sunflower', cost: 30, icon: '🌻' },
  { id: 'hat:mushroom', type: 'hat', value: '🍄', name: 'Mushroom', cost: 40, icon: '🍄' },
  { id: 'hat:helmet', type: 'hat', value: '⛑️', name: 'Helmet', cost: 50, icon: '⛑️' },
  { id: 'hat:star', type: 'hat', value: '⭐', name: 'Gold star', cost: 70, level: 4, icon: '⭐' },
  { id: 'hat:sparkles', type: 'hat', value: '✨', name: 'Sparkles', cost: 90, level: 6, icon: '✨' },
  { id: 'hat:unicorn', type: 'hat', value: '🦄', name: 'Unicorn', cost: 130, level: 9, icon: '🦄' },
  { id: 'hat:planet', type: 'hat', value: '🪐', name: 'Planet', cost: 160, level: 12, icon: '🪐' },
  { id: 'hat:diamond', type: 'hat', value: '💎', name: 'Diamond', cost: 250, stage: 'legend', icon: '💎' },
  // rooms
  { id: 'room:meadow', type: 'room', value: 'meadow', name: 'Meadow', cost: 0, icon: '🌼' },
  { id: 'room:beach', type: 'room', value: 'beach', name: 'Beach', cost: 40, icon: '🏖️' },
  { id: 'room:bedroom', type: 'room', value: 'bedroom', name: 'Cosy room', cost: 40, icon: '🛏️' },
  { id: 'room:forest', type: 'room', value: 'forest', name: 'Forest', cost: 60, icon: '🌲' },
  { id: 'room:city', type: 'room', value: 'city', name: 'City lights', cost: 80, icon: '🌃' },
  { id: 'room:space', type: 'room', value: 'space', name: 'Outer space', cost: 120, icon: '🚀' },
  { id: 'room:snow', type: 'room', value: 'snow', name: 'Snowy hill', cost: 60, icon: '⛄' },
  { id: 'room:desert', type: 'room', value: 'desert', name: 'Desert dunes', cost: 60, icon: '🏜️' },
  { id: 'room:library', type: 'room', value: 'library', name: 'Library', cost: 80, level: 4, icon: '📚' },
  { id: 'room:underwater', type: 'room', value: 'underwater', name: 'Under the sea', cost: 110, level: 7, icon: '🐠' },
  { id: 'room:candyland', type: 'room', value: 'candyland', name: 'Candy land', cost: 130, level: 9, icon: '🍭' },
  { id: 'room:festive', type: 'room', value: 'festive', name: 'Festive', cost: 130, level: 9, icon: '🎄' },
  { id: 'room:castle', type: 'room', value: 'castle', name: 'Legend castle', cost: 300, stage: 'legend', icon: '🏰' },
  // toys (sit in the room next to your pet)
  { id: 'toy:none', type: 'toy', value: null, name: 'No toy', cost: 0, icon: '🚫' },
  { id: 'toy:teddy', type: 'toy', value: '🧸', name: 'Teddy', cost: 25, icon: '🧸' },
  { id: 'toy:plant', type: 'toy', value: '🪴', name: 'Pot plant', cost: 25, icon: '🪴' },
  { id: 'toy:ball', type: 'toy', value: '⚽', name: 'Ball', cost: 30, icon: '⚽' },
  { id: 'toy:duck', type: 'toy', value: '🦆', name: 'Rubber duck', cost: 30, icon: '🦆' },
  { id: 'toy:book', type: 'toy', value: '📘', name: 'AI book', cost: 40, icon: '📘' },
  { id: 'toy:guitar', type: 'toy', value: '🎸', name: 'Guitar', cost: 60, level: 3, icon: '🎸' },
  { id: 'toy:skate', type: 'toy', value: '🛹', name: 'Skateboard', cost: 60, level: 5, icon: '🛹' },
  { id: 'toy:game', type: 'toy', value: '🎮', name: 'Game pad', cost: 80, level: 7, icon: '🎮' },
  { id: 'toy:scope', type: 'toy', value: '🔭', name: 'Telescope', cost: 100, level: 10, icon: '🔭' },
  { id: 'toy:gift', type: 'toy', value: '🎁', name: 'Mystery gift', cost: 120, level: 12, icon: '🎁' },
  { id: 'toy:trophy', type: 'toy', value: '🏆', name: 'Trophy', cost: 200, stage: 'legend', icon: '🏆' },
];

export const DAILY_GOALS = [20, 40, 60];

const fresh = () => ({
  version: 1,
  pet: null, // { species, name, color, hat, room }
  hatched: false,
  xp: 0,
  coins: 0,
  completed: {}, // lessonId -> { stars, times, last }
  streak: { count: 0, best: 0, last: null },
  activeDays: [],
  today: { date: null, xp: 0 },
  dailyGoal: 40,
  owned: ['color:classic', 'hat:none', 'room:meadow', 'toy:none'],
  review: {}, // stepKey -> { box, due, seen, wrong }
  projects: {}, // projectId -> { stars, times, last }
  terms: {}, // glossary term id -> day first met
  bites: {}, // quick idea id -> day last seen
  prompts: [], // saved in the workbench: { text, day }
  draft: '', // unfinished workbench prompt
  explains: {}, // stepKey -> your own explanation
  lastSubject: null, // so Continue follows the subject you're studying
  sound: true,
  createdAt: Date.now(),
});

let state = load();
const subs = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      return { ...fresh(), ...JSON.parse(raw) };
    }
  } catch { /* ignore */ }
  return fresh();
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or private mode */ }
  subs.forEach(fn => fn(state));
}

export const getState = () => state;
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }

export function resetAll() {
  state = fresh();
  save();
}

// ----- dates -----
export function dayKey(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function addDays(key, n) {
  const d = new Date(key + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return dayKey(d);
}
function daysBetween(a, b) {
  const pa = new Date(a + 'T00:00:00');
  const pb = new Date(b + 'T00:00:00');
  return Math.round((pb - pa) / 86400000);
}
export function daysSinceActive() {
  if (!state.streak.last) return null;
  return daysBetween(state.streak.last, dayKey());
}

// Streak shown on screen: drops to 0 if a day was missed.
export function currentStreak() {
  const d = daysSinceActive();
  if (d === null || d > 1) return 0;
  return state.streak.count;
}

export function todayXP() {
  return state.today.date === dayKey() ? state.today.xp : 0;
}

// ----- level -----
export function levelInfo(xp = state.xp) {
  // Each level needs a bit more XP than the last: 100, 120, 140, ...
  let level = 1;
  let need = 100;
  let rest = xp;
  while (rest >= need) { rest -= need; level++; need += 20; }
  return { level, into: rest, need };
}

// ----- mood -----
export function petMood() {
  const d = daysSinceActive();
  if (d === null) return 'ok';
  if (d === 0) return todayXP() >= state.dailyGoal ? 'happy' : 'ok';
  if (d === 1) return 'ok';
  if (d === 2) return 'sleepy';
  return 'sad';
}

export function moodMessage(name) {
  const d = daysSinceActive();
  const n = name || 'Your pet';
  if (!state.hatched) return 'Your egg is wobbling… finish a lesson to hatch it!';
  if (d === 0 && todayXP() >= state.dailyGoal) return `${n} is over the moon. Daily goal smashed! 🎉`;
  if (d === 0) return `${n} is happy you're here. Keep going to hit today's goal!`;
  if (d === 1) return `${n} missed you! Do a lesson today to keep your streak alive. 🔥`;
  if (d === 2) return `${n} is getting sleepy… a quick lesson would perk them up.`;
  return `${n} is a bit sad. A 2-minute practice would cheer them right up!`;
}

// ----- earning -----
// Records activity for today (streak + daily XP). Returns info about what changed.
export function addXP(amount) {
  const before = { level: levelInfo().level, stage: stageFor(state.xp, state.hatched).id };
  const today = dayKey();
  if (state.today.date !== today) state.today = { date: today, xp: 0 };
  const wasGoalMet = state.today.xp >= state.dailyGoal;
  state.today.xp += amount;
  state.xp += amount;

  let streakUp = false;
  if (state.streak.last !== today) {
    const gap = state.streak.last ? daysBetween(state.streak.last, today) : null;
    state.streak.count = gap === 1 ? state.streak.count + 1 : 1;
    state.streak.last = today;
    state.streak.best = Math.max(state.streak.best, state.streak.count);
    streakUp = true;
    if (!state.activeDays.includes(today)) state.activeDays.push(today);
    if (state.activeDays.length > 400) state.activeDays = state.activeDays.slice(-400);
  }
  const after = { level: levelInfo().level, stage: stageFor(state.xp, state.hatched).id };
  save();
  return {
    streakUp,
    levelUp: after.level > before.level,
    level: after.level,
    evolved: after.stage !== before.stage && before.stage !== 'egg',
    stage: after.stage,
    goalJustMet: !wasGoalMet && state.today.xp >= state.dailyGoal,
  };
}

// ----- smart review (spaced repetition) -----
// Each quiz question sits in a "box". Right answers move it up a box and push
// the next review further away; a wrong answer sends it back to box 0 (tomorrow).
const INTERVALS = [1, 2, 4, 8, 16, 32];

export function recordReview(key, correct) {
  const r = state.review[key] || { box: 0, seen: 0, wrong: 0 };
  r.seen++;
  if (correct) r.box = Math.min(r.box + 1, INTERVALS.length - 1);
  else { r.box = 0; r.wrong++; }
  r.due = addDays(dayKey(), INTERVALS[r.box]);
  state.review[key] = r;
}

// Adds questions that aren't in the deck yet, spread over the next few days.
export function seedReview(keys) {
  let n = 0;
  for (const k of keys) {
    if (state.review[k]) continue;
    state.review[k] = { box: 1, seen: 0, wrong: 0, due: addDays(dayKey(), 1 + (n++ % 4)) };
  }
  if (n) save();
}

export function dueReviewKeys() {
  const today = dayKey();
  return Object.entries(state.review)
    .filter(([, r]) => r.due <= today)
    .sort((a, b) => (a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : a[1].box - b[1].box))
    .map(([k]) => k);
}

// Questions you find hardest, for topping up a practice round.
export function weakReviewKeys() {
  return Object.entries(state.review)
    .filter(([, r]) => r.wrong > 0 || r.box <= 1)
    .sort((a, b) => a[1].box - b[1].box || b[1].wrong - a[1].wrong)
    .map(([k]) => k);
}

export function completeProject(id, stars) {
  const prev = state.projects[id];
  state.projects[id] = { stars: Math.max(stars, prev ? prev.stars : 0), times: (prev ? prev.times : 0) + 1, last: dayKey() };
  save();
  return { first: !prev };
}

export function addCoins(n) { state.coins += n; save(); }

export function completeLesson(lessonId, stars) {
  const prev = state.completed[lessonId];
  const first = !prev;
  state.completed[lessonId] = {
    stars: Math.max(stars, prev ? prev.stars : 0),
    times: (prev ? prev.times : 0) + 1,
    last: dayKey(),
  };
  let hatchedNow = false;
  if (!state.hatched) { state.hatched = true; hatchedNow = true; }
  save();
  return { first, hatchedNow };
}

// ----- pet & shop -----
export function setPet(pet) { state.pet = { color: 'classic', hat: null, room: 'meadow', ...pet }; save(); }
export function updatePet(patch) { state.pet = { ...state.pet, ...patch }; save(); }
export const owns = id => state.owned.includes(id);
// Some items unlock at a level or at a growth stage (Legend).
export function lockReason(item) {
  if (item.level && levelInfo().level < item.level) return `Level ${item.level}`;
  if (item.stage) {
    const need = STAGES.findIndex(st => st.id === item.stage);
    const have = STAGES.indexOf(stageFor(state.xp, state.hatched));
    if (have < need) return STAGES[need].name;
  }
  return null;
}
export function buy(item) {
  if (owns(item.id) || state.coins < item.cost || lockReason(item)) return false;
  state.coins -= item.cost;
  state.owned.push(item.id);
  save();
  return true;
}
export function equip(item) {
  if (!owns(item.id)) return;
  updatePet({ [item.type]: item.value });
}
export function setSetting(k, v) { state[k] = v; save(); }

// ----- glossary, quick ideas -----
export function meetTerms(ids) {
  let n = 0;
  for (const id of ids) if (!state.terms[id]) { state.terms[id] = dayKey(); n++; }
  if (n) save();
}
// Your own explanations show up in Notes.
export function saveExplain(id, i, text) { state.explains[`${id}:${i}`] = text.slice(0, 1200); save(); }
export const explainsFor = id => Object.entries(state.explains).filter(([k]) => k.startsWith(id + ':')).map(([, t]) => t);
export function savePrompt(text) {
  state.prompts = [{ text, day: dayKey() }, ...state.prompts.filter(p => p.text !== text)].slice(0, 30);
  save();
}
export function deletePrompt(i) { state.prompts.splice(i, 1); save(); }
export function seeBite(id) { state.bites[id] = dayKey(); save(); }

const APP = 'ai-pet-quest';
export function exportData() { return JSON.stringify({ app: APP, ...state }); }
export function importData(text) {
  const data = JSON.parse(text);
  // Python Pet Quest backups look similar, so check the app name too.
  if (!data || typeof data !== 'object' || data.app !== APP || !('xp' in data)) throw new Error('That isn\'t an AI Pet Quest backup.');
  delete data.app;
  state = { ...fresh(), ...data };
  save();
}
