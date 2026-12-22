// Main-thread wrapper around the Python worker: loading status, timeouts, restarts.
import { usesML } from './ml.js';

const TIMEOUT_MS = 6000;
const ML_TIMEOUT_MS = 20000; // training a model on an older phone can take a while

let worker = null;
let readyPromise = null;
let isReady = false;
let nextId = 1;
const pending = new Map();
const listeners = new Set();

// If Python hasn't started after a while (or fails to), the app offers a "Try again".
const SLOW_MS = globalThis.__pythonSlowMs || 25000;
let slowTimer = null;
const slowListeners = new Set();
export const onPythonSlow = fn => slowListeners.add(fn);
const tellSlow = why => slowListeners.forEach(fn => fn(why));
export function retryPython() { restart(); }

// The machine learning toolkit sits on top of Python and has its own status.
let mlPromise = null;
let isML = false;
let wantML = false;
const mlListeners = new Set();
const emitML = () => mlListeners.forEach(fn => fn(isML));

function emit() { listeners.forEach(fn => fn(isReady)); }
export function onPythonStatus(fn) { listeners.add(fn); fn(isReady); return () => listeners.delete(fn); }
// Tell me when Python is ready for this kind of code.
export function onReadyFor(ml, fn) {
  if (!ml) return onPythonStatus(fn);
  mlListeners.add(fn); fn(isML); return () => mlListeners.delete(fn);
}
export function pythonReady() { return isReady; }

function spawn() {
  worker = new Worker(new URL('./py-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = (e) => {
    const p = pending.get(e.data.id);
    if (!p) return;
    pending.delete(e.data.id);
    clearTimeout(p.timer);
    if (e.data.fatal) p.reject(new Error(e.data.fatal));
    else p.resolve(e.data);
  };
  worker.onerror = (e) => {
    pending.forEach(p => { clearTimeout(p.timer); p.reject(new Error(e.message || 'Python worker failed')); });
    pending.clear();
  };
}

function send(msg, timeout) {
  if (!worker) spawn();
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = timeout ? setTimeout(() => {
      pending.delete(id);
      restart();
      resolve({ timedOut: true });
    }, timeout) : null;
    pending.set(id, { resolve, reject, timer });
    worker.postMessage({ id, ...msg });
  });
}

function restart() {
  if (worker) worker.terminate();
  worker = null;
  isReady = false;
  readyPromise = null;
  // Nothing is listening to the old worker now, so don't leave its callers waiting.
  pending.forEach(p => { clearTimeout(p.timer); p.reject(new Error('Python was restarted')); });
  pending.clear();
  mlPromise = null;
  isML = false;
  emit();
  emitML();
  (wantML ? ensureML() : ensurePython()).catch(() => {});
}

export function ensurePython() {
  if (!readyPromise) {
    clearTimeout(slowTimer);
    slowTimer = setTimeout(() => tellSlow('slow'), SLOW_MS);
    const mine = send({ type: 'init' }).then(() => { clearTimeout(slowTimer); isReady = true; emit(); }).catch(err => {
      if (readyPromise === mine) { // not already replaced by a retry
        readyPromise = null;
        clearTimeout(slowTimer);
        tellSlow('failed');
      }
      throw err;
    });
    readyPromise = mine;
  }
  return readyPromise;
}

export function ensureML() {
  wantML = true;
  if (!mlPromise) {
    const slow = setTimeout(() => tellSlow('slow'), SLOW_MS * 2);
    const mine = ensurePython().then(() => send({ type: 'ml' })).then(() => { clearTimeout(slow); isML = true; emitML(); }).catch(err => {
      clearTimeout(slow);
      if (mlPromise === mine) { mlPromise = null; tellSlow('failed'); }
      throw err;
    });
    mlPromise = mine;
  }
  return mlPromise;
}

// Returns harness result: { ok, output, error, actions, passed, feedback }
export async function runPython(code, options = {}) {
  const clean = cleanCode(code);
  const ml = usesML(clean);
  await (ml ? ensureML() : ensurePython());
  const res = await send({ type: 'run', code: clean, options }, ml ? ML_TIMEOUT_MS : TIMEOUT_MS);
  if (res.timedOut) {
    return {
      ok: false, output: '', actions: [], passed: false,
      feedback: 'Your code took too long, so it was stopped.',
      error: { type: 'Timeout', message: 'The code ran for too long and was stopped.', line: null,
        hint: 'This usually means a loop that never ends. Check that your while loop changes something each time.' },
    };
  }
  return res.result;
}

// Phones love "smart" punctuation. Python doesn't.
export function cleanCode(code) {
  return String(code)
    .replace(/[“”„‟″]/g, '"')
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/ /g, ' ')
    .replace(/\t/g, '    ');
}
