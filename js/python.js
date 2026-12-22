// Main-thread wrapper around the Python worker: loading status, timeouts, restarts.
const TIMEOUT_MS = 6000;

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

function emit() { listeners.forEach(fn => fn(isReady)); }
export function onPythonStatus(fn) { listeners.add(fn); fn(isReady); return () => listeners.delete(fn); }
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
  emit();
  ensurePython().catch(() => {});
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

// Returns harness result: { ok, output, error, actions, passed, feedback }
export async function runPython(code, options = {}) {
  await ensurePython();
  const clean = cleanCode(code);
  const res = await send({ type: 'run', code: clean, options }, TIMEOUT_MS);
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
