// scikit-learn and friends: about 22 MB, so they're only fetched when someone asks for them.
// Once saved, the service worker serves them from the same cache, online or off.
const CACHE = 'aiquest-engine-314.0.8'; // must match BIG in sw.js
export const ML_FILES = [ // [file in vendor/pyodide, size in bytes]
  ['numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl', 2960568],
  ['scipy-1.18.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl', 14029750],
  ['scikit_learn-1.8.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl', 4449204],
  ['joblib-1.5.3-py3-none-any.whl', 180317],
  ['threadpoolctl-3.6.0-py3-none-any.whl', 18638],
];
const TOTAL = ML_FILES.reduce((n, f) => n + f[1], 0);
export const ML_SIZE = `${Math.round(TOTAL / 1e6)} MB`;
const urlOf = name => new URL(`../vendor/pyodide/${name}`, import.meta.url).href;

// Does this code need the toolkit?
export const usesML = code => /^[ \t]*(?:from|import)[ \t]+(?:sklearn|numpy|scipy)\b/m.test(String(code || ''));
export const stepUsesML = s => (['code', 'fix', 'pet'].includes(s.type) || (s.type === 'learn' && s.run))
  && [s.code, s.starter, s.solution].some(usesML);

let saved = false;
export const mlReady = () => saved;
export async function checkML() {
  if (saved) return true;
  try {
    const cache = await caches.open(CACHE);
    const hits = await Promise.all(ML_FILES.map(f => cache.match(urlOf(f[0]))));
    saved = hits.every(Boolean);
  } catch { /* no cache storage here: we'll download when asked */ }
  return saved;
}

// Download whatever is missing. onProgress gets 0 to 100. Finished files are kept if it's interrupted.
export async function saveML(onProgress, signal) {
  const cache = await caches.open(CACHE).catch(() => null);
  let done = 0;
  for (const [name, size] of ML_FILES) {
    const url = urlOf(name);
    if (!(cache && await cache.match(url))) {
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error(`Download failed (${res.status})`);
      const parts = [];
      let got = 0;
      const reader = res.body.getReader();
      for (;;) {
        const { value, done: end } = await reader.read();
        if (end) break;
        parts.push(value);
        got += value.length;
        onProgress(Math.min(99, Math.floor(((done + got) / TOTAL) * 100)));
      }
      if (got !== size) throw new Error('The download was cut short');
      if (cache) await cache.put(url, new Response(new Blob(parts), { headers: { 'Content-Type': 'application/octet-stream' } }));
    }
    done += size;
    onProgress(Math.min(100, Math.floor((done / TOTAL) * 100)));
  }
  saved = true;
}
