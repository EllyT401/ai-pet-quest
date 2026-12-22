// Runs Python (Pyodide) off the main thread so an infinite loop can't freeze the app.
import { loadPyodide } from '../vendor/pyodide/pyodide.mjs';

let ready = null;
let ml = null;

// The machine learning toolkit loads on top, the first time it's needed.
async function bootML() {
  await ready;
  await engine.loadPackage('scikit-learn', { messageCallback: () => {} });
  // loadPackage reports a failed download without throwing, so the import is the real test.
  // Importing here also keeps the slow first import out of the learner's time limit.
  engine.runPython('import sklearn.linear_model, sklearn.tree, sklearn.metrics, sklearn.model_selection, sklearn.neighbors, sklearn.dummy');
}
let engine = null;

async function boot() {
  const indexURL = new URL('../vendor/pyodide/', import.meta.url).href;
  const py = await loadPyodide({ indexURL });
  engine = py;
  const src = await (await fetch(new URL('../py/harness.py', import.meta.url))).text();
  py.FS.writeFile('/home/pyodide/harness.py', src);
  const toy = await (await fetch(new URL('../py/toyai.py', import.meta.url))).text();
  py.FS.writeFile('/home/pyodide/toyai.py', toy);
  py.runPython('import sys\nsys.path.insert(0, "/home/pyodide")\nimport harness');
  return py.globals.get('harness');
}

self.onmessage = async (e) => {
  const { id, type, code, options } = e.data;
  try {
    if (!ready) ready = boot();
    const harness = await ready;
    if (type === 'init') return self.postMessage({ id, ready: true });
    if (type === 'ml') {
      if (!ml) ml = bootML();
      try { await ml; } catch (err) { ml = null; return self.postMessage({ id, fatal: String(err && err.message || err) }); }
      return self.postMessage({ id, ready: true });
    }
    const json = harness.run_json(code, JSON.stringify(options || {}));
    self.postMessage({ id, result: JSON.parse(json) });
  } catch (err) {
    ready = null;
    self.postMessage({ id, fatal: String(err && err.message || err) });
  }
};
