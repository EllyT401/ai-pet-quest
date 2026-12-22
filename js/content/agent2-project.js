import { c } from './util.js';

const HEAD = c`
  rules = {"read": "go", "draft": "go", "send": "ask"}
  log = []
`;
const G1 = c`
  def guard(action, approved=False):
      rule = rules.get(action, "never")
      if rule == "never":
          return "blocked"
      return "done"
`;
const G2 = c`
  def guard(action, approved=False):
      rule = rules.get(action, "never")
      if rule == "never":
          return "blocked"
      if rule == "ask" and not approved:
          return "waiting"
      return "done"
`;
const RUN = c`
  def run(actions, limit=4):
      for action in actions[:limit]:
          result = guard(action)
          log.append((action, result))
      if len(actions) > limit:
          log.append(("STOP", "step limit"))
`;
const SHOW = c`
  for action, result in log:
      print(action, "->", result)
`;
const S1 = `${HEAD}\n\n${G1}\n\nprint(guard("read"))\nprint(guard("delete"))`;
const S2 = `${HEAD}\n\n${G2}\n\nprint(guard("send"))\nprint(guard("send", approved=True))`;
const S3 = `${HEAD}\n\n${G2}\n\n${RUN}\n\nrun(["read", "draft", "send"])\n${SHOW}`;
const S4 = `${HEAD}\n\n${G2}\n\n${RUN}\n\nrun(["read", "delete", "read", "read", "read", "read"])\n${SHOW}`;

export default {
  id: 'pagent2', world: 'agent2', title: 'Safety Harness', emoji: '🪢',
  blurb: 'Wrap an agent in rules, approvals, a log and a limit.',
  steps: [
    { type: 'learn', title: 'Clip in before you climb',
      text: 'You\'re going to build the safety layer that sits **between** an agent and the real world.\n\nWhatever the AI asks for, it has to pass through your code first.',
      simplified: 'no AI runs here. We play the agent by sending lists of actions, which is also a handy way to test a real one.' },
    { type: 'code', q: '**Step 1: block by default.** In `guard()`, look up the action\'s rule, and use `"never"` if it isn\'t listed.',
      starter: S1.replace('rules.get(action, "never")', '"go"'), solution: S1,
      check: { output: 'done\nblocked', contains: ['rules'] },
      hints: ['`.get()` takes a fallback value.', '`rule = rules.get(action, "never")`'],
      explain: '"delete" was never mentioned in the rules, so it\'s blocked.' },
    { type: 'code', q: '**Step 2: ask first.** If the rule is `"ask"` and it isn\'t approved, return `"waiting"`.',
      starter: `${HEAD}\n\n${G1}\n\nprint(guard("send"))\nprint(guard("send", approved=True))`, solution: S2,
      check: { output: 'waiting\ndone', py: c`assert ns['guard']("draft") == "done" and ns['guard']("delete", True) == "blocked", "Drafts should still go through, and delete should stay blocked even if approved."` },
      hints: ['Add it above `return "done"`.', '`if rule == "ask" and not approved:`', 'Then `return "waiting"`'],
      explain: 'Notice that approval doesn\'t unlock "never". Some doors stay shut.' },
    { type: 'code', q: '**Step 3: keep a log.** In `run()`, add `(action, result)` to `log` for each action.',
      starter: S3.replace('log.append((action, result))', 'pass'), solution: S3,
      check: { output: 'read -> done\ndraft -> done\nsend -> waiting', contains: ['log.append((action'] },
      hints: ['Swap `pass` for a line that adds to the log.', '`log.append((action, result))`'],
      explain: 'Now anyone can see what happened, including what was held back.' },
    { type: 'code', q: '**Step 4: test a runaway.** Call `run()` with `["read", "delete", "read", "read", "read", "read"]`, above the loop that prints the log.',
      starter: `${HEAD}\n\n${G2}\n\n${RUN}\n\n\n${SHOW}`, solution: S4,
      check: { output: 'read -> done\ndelete -> blocked\nread -> done\nread -> done\nSTOP -> step limit' },
      hints: ['Put the call on the empty line above `for action, result in log:`', '`run(["read", "delete", "read", "read", "read", "read"])`'],
      explain: 'Six actions went in. One was blocked, and the limit stopped the rest after four.' },
    { type: 'bucket', q: 'What does your harness protect against?',
      buckets: ['🛡️ Covered', '⚠️ Still a risk'],
      items: [
        { t: 'Deleting files', b: 0 },
        { t: 'A draft with a wrong fact in it', b: 1 },
        { t: 'Running forever', b: 0 },
        { t: 'A person approving without reading', b: 1 },
        { t: 'Sending without approval', b: 0 },
      ],
      explain: 'Guardrails limit what it can **do**. They don\'t make what it writes true. You still need people and checks.' },
    { type: 'explain', q: 'Your team wants to switch an agent on tomorrow. Explain why it needs a harness first.',
      starters: ['Before it can act', 'Anything we haven\'t', 'It won\'t stop'],
      points: [
        { label: 'Actions are checked first', any: ['check', 'rule', 'pass', 'harness'] },
        { label: 'Risky things need a person', any: ['approve', 'person', 'ask'] },
        { label: 'It isn\'t a full guarantee', any: ['still', 'won\'t stop', 'mistake', 'not perfect'] },
      ],
      model: 'Before it can act, every request goes through our rules. Anything we haven\'t listed is blocked, and sending needs a person to approve it. We also get a log and a step limit. It won\'t stop every mistake, so someone still has to read the drafts, but it keeps the mistakes small.' },
    { type: 'learn', title: 'Clipped in! 🪢',
      text: 'Rules, approvals, a log and a limit, in about 20 lines.\n\n**Make it yours:** in the Playground, write the `rules` for a job at your own workplace. Which actions are "go", which are "ask", and what have you left out on purpose?' },
  ],
};
