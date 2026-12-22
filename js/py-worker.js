// Runs Python (Pyodide) off the main thread so an infinite loop can't freeze the app.
import { loadPyodide } from '../vendor/pyodide/pyodide.mjs';

let ready = null;

async function boot() {
  const indexURL = new URL('../vendor/pyodide/', import.meta.url).href;
  const py = await loadPyodide({ indexURL });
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
    const json = harness.run_json(code, JSON.stringify(options || {}));
    self.postMessage({ id, result: JSON.parse(json) });
  } catch (err) {
    ready = null;
    self.postMessage({ id, fatal: String(err && err.message || err) });
  }
};
