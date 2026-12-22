# 🤖 AI Pet Quest

A phone-first game for learning how AI works: LLMs, prompting, RAG, AI agents and
machine learning. Short lessons, sorting games, sliders, tap-through diagrams and a
little real Python, plus a pet that hatches, grows and learns tricks as you learn.

Built on the engine from [python-pet-quest](https://github.com/EllyT401/python-pet-quest).
It assumes basic Python and aims for practical understanding you can explain to others.

## What's inside

**10 worlds, 60 lessons and 10 projects.**

| Subject | Worlds |
|---|---|
| LLM basics | Token Town, Reality Reef |
| Prompting | Prompt Plaza, Workshop Wharf |
| RAG | Library Lake, Source Summit |
| AI agents | Toolbox Town, Guardrail Gorge |
| Machine learning | Pattern Park, Judgement Junction |

- **Five subjects,** all open from day one. Lessons unlock in order inside a subject.
- **Concept steps:** sort into buckets, match pairs, pick the better prompt and say why,
  fix a prompt, sliders, tap-through diagrams and "explain it to a colleague".
- **Code steps** run real Python on your phone with [Pyodide](https://pyodide.org).
- **Prompt workbench:** draft, check, save and copy prompts, with templates. Nothing is sent anywhere.
- **2-minute mode:** one quick idea plus up to three review questions.
- **Notes:** a cheat-sheet card per lesson with a line you can say at work, your own
  explanations, and a glossary of the jargon you've met.
- **Smart review:** spaced repetition for quiz-style questions.
- **Your pet:** a robot pup, owl, octopus or fox. Egg to Legend, with moods, a shop and tricks.
- **Game layer:** XP, levels, coins, streak, daily goal and 1–3 stars per lesson.
- **Private:** progress stays on your device. No account, tracking, AI calls or API keys.

## Honest about what's pretend

- `py/toyai.py` is a tiny pretend tokeniser, next-word model, topic search and scripted
  stand-ins for a message sorter and an agent.
  It isn't a real LLM, and the app says so wherever it's used. Slider simulations are labelled too.
- Prompt checks (`js/prompt-check.js`) look for tell-tale words. They're a rough guide,
  not real grading, and the app says that as well.
- Lessons mark simplifications with a ✂️ note. They avoid product names, prices and
  "best model" claims, and the validator checks for these.

## Put it on your phone

1. Open the GitHub Pages link in Safari (iPhone) or Chrome (Android).
2. iPhone: tap **Share**, then **Add to Home Screen**. Android: tap **Install app**
   (or ⋮, then **Add to Home screen**).
3. Open it once while online so the Python engine (about 13 MB) downloads. After that
   it works offline.

### Turning on GitHub Pages (one time)

Repo **Settings → Pages → Build and deployment**: Source **Deploy from a branch**,
branch **main**, folder **/ (root)**, then **Save**. After a minute or two the site is at
`https://ellyt401.github.io/ai-pet-quest/`.

## Working on it

There's no build step. It's plain HTML, CSS and JavaScript modules. The tools need
[Node](https://nodejs.org), and the phone test needs Playwright (`npm install -g playwright`,
then `npx playwright install chromium webkit`).

```bash
python3 -m http.server 8000        # then open http://localhost:8000
node tools/validate.mjs            # checks content and runs every example in Pyodide
node tools/prompt-check.test.mjs   # tries the prompt checks on real phrasings
node tools/e2e.mjs --ml            # the scikit-learn download: interrupted, retried and offline
node tools/e2e.mjs                 # plays every lesson on an iPhone 13 profile
node tools/e2e.mjs --webkit        # the same in Safari's engine
node tools/e2e.mjs --wrong         # gets every step wrong first
node tools/e2e.mjs --app           # screens, 2-minute mode, backup and offline
```

- Lessons are in `js/content/`. See **[CONTENT_GUIDE.md](CONTENT_GUIDE.md)**.
- Workbench templates are in `js/content/templates.js`.
- `js/ml.js` fetches scikit-learn (about 22 MB) the first time it's needed, or from the
  **Me** tab. It isn't part of the normal install.
- `js/steps.js` draws the concept steps, and `js/sims.js` holds the slider simulations.
- `sw.js` makes it work offline. Add new files to its list (the validator checks) and bump
  `VERSION` if an update doesn't show up.

### Sharing a site with python-pet-quest

Both apps live on the same `github.io` address, so they share browser storage. This app only
uses names starting with `aiquest-` for storage and caches. Never use `pypet-` names here,
and never delete a cache that isn't ours.

## Credits

- Machine learning: [scikit-learn](https://github.com/scikit-learn/scikit-learn), [NumPy](https://github.com/numpy/numpy) and
  [SciPy](https://github.com/scipy/scipy) (BSD-3-Clause), with joblib and threadpoolctl (BSD-3-Clause), in `vendor/pyodide/`.
- Python in the browser: [Pyodide](https://github.com/pyodide/pyodide) (MPL-2.0), in `vendor/pyodide/`.
- Font: [Nunito](https://github.com/googlefonts/nunito) (SIL Open Font License), in `fonts/`.
