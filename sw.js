// Offline support. App files: network first (so updates arrive), falling back to the cache.
// Python engine, fonts and icons: cache first (they're big and rarely change).
const VERSION = 'v4';
const SHELL = `aiquest-shell-${VERSION}`;
const BIG = 'aiquest-engine-314.0.8';
// Other apps share this site, and caches are shared too. Only ever tidy up our own.
const OURS = 'aiquest-';

const SHELL_FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/app.js', 'js/state.js', 'js/pet.js', 'js/lesson.js', 'js/editor.js', 'js/markup.js',
  'js/python.js', 'js/ml.js', 'js/py-worker.js', 'js/fx.js', 'py/harness.py',
  'js/steps.js', 'js/sims.js', 'js/prompt-check.js', 'py/toyai.py',
  'js/content/index.js', 'js/content/util.js', 'js/content/tricks.js',
  'js/content/glossary.js', 'js/content/bites.js', 'js/content/templates.js',
  'js/content/llm1.js', 'js/content/llm1-project.js',
  'js/content/llm2.js', 'js/content/llm2-project.js',
  'js/content/prompt1.js', 'js/content/prompt1-project.js',
  'js/content/prompt2.js', 'js/content/prompt2-project.js',
  'js/content/rag1.js', 'js/content/rag1-project.js',
  'js/content/rag2.js', 'js/content/rag2-project.js',
  'js/content/agent1.js', 'js/content/agent1-project.js',
  'js/content/agent2.js', 'js/content/agent2-project.js',
  'js/content/ml1.js', 'js/content/ml1-project.js',
  'js/content/ml2.js', 'js/content/ml2-project.js',
];
// The machine learning toolkit (listed in js/ml.js) isn't here on purpose: it's saved when asked for.
const BIG_FILES = [
  'vendor/pyodide/pyodide.mjs', 'vendor/pyodide/pyodide.asm.mjs', 'vendor/pyodide/pyodide.asm.wasm',
  'vendor/pyodide/python_stdlib.zip', 'vendor/pyodide/pyodide-lock.json',
  'fonts/nunito.woff2', 'icons/icon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await (await caches.open(SHELL)).addAll(SHELL_FILES);
    const big = await caches.open(BIG);
    await Promise.all(BIG_FILES.map(async f => { if (!(await big.match(f))) await big.add(f); }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL, BIG]);
    for (const k of await caches.keys()) if (k.startsWith(OURS) && !keep.has(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

const isBig = url => /\/(vendor|fonts|icons)\//.test(url.pathname);

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (isBig(url)) {
    event.respondWith((async () => {
      const cache = await caches.open(BIG);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(SHELL);
    try {
      const res = await Promise.race([
        fetch(req),
        new Promise((_, reject) => setTimeout(() => reject(new Error('slow')), 4000)),
      ]);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch {
      const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' && await cache.match('index.html'));
      if (hit) return hit;
      return fetch(req);
    }
  })());
});
