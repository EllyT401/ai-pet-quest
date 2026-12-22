// Main-thread wrapper around the Python worker: loading status, timeouts, restarts.
const TIMEOUT_MS = 6000;

let worker = null;
let readyPromise = null;
let isReady = false;
let nextId = 1;
const pending = new Map();
const listeners = new Set();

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
  emit();
  ensurePython();
}

export function ensurePython() {
  if (!readyPromise) {
    readyPromise = send({ type: 'init' }).then(() => { isReady = true; emit(); }).catch(err => {
      readyPromise = null;
      throw err;
    });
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
