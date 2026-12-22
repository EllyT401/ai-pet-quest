# Writing lessons for AI Pet Quest

Run `node tools/validate.mjs` after every change. It runs every solution, starter and
"what prints?" question in Pyodide and fails loudly.

## Audience and tone

- Knows **basic Python** (variables, lists, dictionaries, loops, functions). Not an expert.
- Is learning **for work**: wants to use the ideas and explain them to others. No heavy maths.
- Is on a **phone**, for 2 to 30 minutes. Keep cards short.
- Warm, plain English with Australian spelling. Explain each new term the first time.
- Use a **wide mix** of made-up workplaces: clinics, cafés, museums, hotels, clubs, warehouses.

## Accuracy rules

- Teach ideas that last. **No product names, prices, model rankings or "latest model" claims.**
- If you simplify something, say so with `simplified: '…'`. It appears as a ✂️ note.
- Hedge where tools differ ("usually", "some apps").
- Label simulations. Sliders and any code that imports `toyai` get a label automatically.

## World and lesson shape

```js
export default {
  id: 'rag1', subject: 'rag',      // subject ids are in js/content/index.js
  title: 'Library Lake', emoji: '🏞️', color: '#0891b2', blurb: 'One line.',
  lessons: [{
    id: 'rag1l1',                  // world id + l + number
    title: '…', emoji: '📚',
    steps: [ /* 5–7 steps */ ],
    cheat: {
      text: 'The idea in 1–2 sentences.',
      say: '"A line you could say to a colleague."',
      code: c`…`,                  // optional, must run
    },
  }],
};
```

Each world has 6 lessons. The last is a "boss" that mixes everything and includes an
`explain` step. About 1 step in 5 is code (fewer in Prompting, more in RAG, Agents and ML).
Every lesson needs a hands-on step.

**Adding a world:** create the world and project files, import them in `js/content/index.js`,
remove the matching "coming soon" entry, add a trick to `tricks.js` **and** to `TRICKS` in
`py/harness.py`, and list the new files in `sw.js`.

**Changing a published lesson:** smart review remembers questions by position. Add steps at
the end, or replace one with another of the same kind. Don't insert steps in the middle.

## Text formatting

`` `code` ``, `**bold**`, blank lines between paragraphs, and glossary links: `[[token]]` or
`[[token|tokens]]`. Terms live in `glossary.js`. Links don't work inside options, buckets,
pairs, reasons, labels or titles, because those are already buttons or headings.

## Concept steps

```js
{ type: 'learn', title, text, simplified, code, run: true }

{ type: 'diagram', title, text, loop: 'Repeat until done.',
  nodes: [{ emoji: '📥', label: 'Read', text: '…' }] }                 // 3+ nodes

{ type: 'mcq', q, options: ['…', '…'], answer: 0, explain }

{ type: 'bucket', q, buckets: ['👍 Yes', '👎 No'],
  items: [{ t: 'Card text', b: 0 }], explain }                         // b = bucket number

{ type: 'match', q, pairs: [['Term', 'Meaning']], explain }            // 3–6 pairs

{ type: 'better', q, options: ['Prompt A', 'Prompt B'], answer: 1,
  why: 'Yes! What makes it work?', reasons: ['…', '…'], reason: 0, explain }

{ type: 'slider', sim: 'temperature', q }                              // just explore
{ type: 'slider', sim: 'context', q, data, start: 20, target: [55, 55], explain }

{ type: 'slider', sim: 'chunk', q, data: { text, facts: ['A whole sentence.'] }, target, explain }
{ type: 'slider', sim: 'topk', q, data: { notes: [['Text', true]] }, target, explain }
{ type: 'slider', sim: 'reliability', q, start: 80, target, explain }

{ type: 'slider', sim: 'split' | 'threshold' | 'depth', … }          // see the ml1 and ml2 worlds

{ type: 'fixprompt', q, starter, needs: ['audience', 'format'],
  hints: ['…'], solution, explain }

{ type: 'explain', q, starters: ['It works by'], model: 'A good answer…',
  points: [{ label: 'Says X', any: ['lower case', 'keywords'] }] }

{ type: 'order', prose: true, runnable: false, q, lines: ['First', 'Second'], explain }
```

- `needs` can use any rule in `js/prompt-check.js`: `role`, `task`, `context`, `audience`,
  `format`, `constraints`, `tone`, `examples`, `unsure`, `source`.
- After changing a rule, add phrasings to `tools/prompt-check.test.mjs` and run it.
- New sliders go in `js/sims.js`.
- `learn`, `diagram`, `explain` and target-free sliders don't affect stars.

## Code steps

`predict`, `order`, `code`, `fix` and `pet` work as they do in python-pet-quest. Write Python
inside `` c`…` ``. The starter must **fail** its check and the solution must **pass**.

```js
{ type: 'predict', code: c`print(1 + 1)`, options: ['2', '11'], answer: 0, explain }

{ type: 'code', q, starter, solution, hints: ['…'], explain,
  check: { output: '…', contains: ['for '], notContains: ['…'], py: c`assert ns['x'] == 1, "Tip"` } }
```

In `check.py` you can use `output`, `lines`, `code`, `ns`, `actions`, `acts`, `pet` and
`read_file(name)`. Keep answers to 1–6 short lines. Results must be the same on every run,
so always pass a `seed` when using chance.

### Toy AI tools (`py/toyai.py`)

`split_tokens(text)`, `count_tokens(text)` and `NextWord(training_text)` with `.odds(word)`,
`.guess(word)` and `.write(start, count, temperature, seed)`.
`pretend_sort(prompt, message)` is a scripted stand-in for an LLM that labels messages
`billing`, `fault` or `other`. Its reply changes if the prompt says "one word" or "choose fault".

Search: `meaning(text)`, `similarity(a, b)`, `search(question, notes, k=1)`,
`chunk_words(text, size, overlap=0)` and `pretend_answer(question, notes)`. They only know the
words listed in `TOPICS`, so check that your example questions use some.
Agents: `pretend_decide(goal, seen)` only knows one job, booking tables.

### Real machine learning

Any step that imports `sklearn`, `numpy` or `scipy` triggers the 22 MB download screen, so keep
them inside the ML subject. Always pass `random_state`. Print single values, such as
`model.predict(X)[0]`: whole NumPy arrays look messy. If you use a new part of scikit-learn, add
it to the warm-up import in `js/py-worker.js`.

## Projects and quick ideas

- **Projects** (`js/content/<world>-project.js`, id `p` + world id) build one useful thing over
  7–9 steps. Each code step's starter is the previous step's solution.
- **Quick ideas** (`bites.js`) feed 2-minute mode: one short `learn` card and one question.
  They must make sense without any lessons.
