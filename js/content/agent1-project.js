import { c } from './util.js';

const HEAD = c`
  from toyai import pretend_decide

  seats = {"Friday": 6, "Sunday": 2}
`;
const T1 = c`
  def check_tables(day):
      return seats.get(day, 0)

  def book_table(day):
      return "booked"

  tools = {"check_tables": check_tables, "book_table": book_table}
`;
const RUN = c`
  def run_tool(move):
      tool = tools[move["tool"]]
      return tool(move["input"])
`;
const AGENT = c`
  def agent(goal, limit=5):
      seen = []
      for turn in range(limit):
          move = pretend_decide(goal, seen)
          if move["tool"] == "finish":
              return move["input"]
          result = run_tool(move)
          print("🔧", move["tool"], "->", result)
          seen.append((move["tool"], result))
      return "Out of steps. Please help!"
`;
const base = `${HEAD}\n\n${T1}`;
const S1 = `${base}\n\nprint(check_tables("Friday"))\nprint(check_tables("Monday"))`;
const S2 = `${base}\n\n${RUN}\n\nprint(run_tool({"tool": "check_tables", "input": "Sunday"}))`;
const S3 = `${base}\n\n${RUN}\n\n${AGENT}\n\nprint(agent("Book 4 seats on Friday"))`;
const S4 = `${base}\n\n${RUN}\n\n${AGENT}\n\nprint(agent("Book 4 seats on Sunday"))\nprint(agent("Book 4 seats on Friday", limit=1))`;

export default {
  id: 'pagent1', world: 'agent1', title: 'Booking Helper', emoji: '🍽️',
  blurb: 'Build a small agent that checks tables, books one and knows when to stop.',
  steps: [
    { type: 'learn', title: 'Your first agent',
      text: 'A noodle bar wants a helper that turns "Book 4 seats on Friday" into a real booking, or an honest "sorry".\n\nYou\'ll build the tools, the part that runs them, and the loop.',
      simplified: '`pretend_decide` is scripted and only knows this one job. In a real agent, an LLM makes the decisions, and the code around it looks much like yours.' },
    { type: 'code', q: '**Step 1: a tool.** Make `check_tables()` return how many seats a day has, or `0` if the day isn\'t listed.',
      starter: S1.replace('return seats.get(day, 0)', 'pass'), solution: S1,
      check: { output: '6\n0' },
      hints: ['`seats.get(day, 0)` gives 0 when the day is missing.', 'Swap `pass` for `return seats.get(day, 0)`'],
      explain: 'A good tool gives a sensible answer even when it\'s asked something odd.' },
    { type: 'code', q: '**Step 2: the runner.** Finish `run_tool()`: call `tool` with `move["input"]` and return the result.',
      starter: S2.replace('return tool(move["input"])', 'return None'), solution: S2,
      check: { output: '2' },
      hints: ['`tool` is a function, so you can call it.', '`return tool(move["input"])`'],
      explain: 'The decider asks, the runner does. Keeping them separate gives you a place to add checks later.' },
    { type: 'code', q: '**Step 3: the loop.** One line is missing: add `(move["tool"], result)` to `seen` at the end of each turn.',
      starter: S3.replace('        seen.append((move["tool"], result))\n', ''), solution: S3,
      check: { output: '🔧 check_tables -> 6\n🔧 book_table -> booked\nBooked 4 seats for Friday.', contains: ['seen.append('] },
      hints: ['Line it up with `result` and `print`, inside the `for`.', '`seen.append((move["tool"], result))`'],
      explain: 'It checked, saw 6 seats, booked, saw "booked", and stopped. Your agent works!' },
    { type: 'code', q: '**Step 4: try to trip it up.** Print the agent\'s answer for `"Book 4 seats on Sunday"`, then for `"Book 4 seats on Friday"` with `limit=1`.',
      starter: `${base}\n\n${RUN}\n\n${AGENT}\n\n`, solution: S4,
      check: { output: "🔧 check_tables -> 2\nSorry, I couldn't book Sunday.\n🔧 check_tables -> 6\nOut of steps. Please help!" },
      hints: ['`print(agent("Book 4 seats on Sunday"))`', '`print(agent("Book 4 seats on Friday", limit=1))`'],
      explain: 'Two good failures: it said sorry when there was no room, and it asked for help when it ran out of steps.' },
    { type: 'mcq', q: 'In our toy, `book_table` always says "booked" but never lowers the number of free seats. In real life, what would happen?',
      options: ['It would keep selling the same seats', 'Bookings would get faster', 'Nothing, the agent would notice'],
      answer: 0, explain: 'Agents believe what their tools report. A tool that says "done" when it isn\'t is a serious bug.' },
    { type: 'explain', q: 'Show the noodle bar owner how it works.',
      starters: ['First it checks', 'Then it', 'If something goes wrong'],
      points: [
        { label: 'It checks before it books', any: ['check', 'first', 'looks'] },
        { label: 'It decides from the result', any: ['enough', 'result', 'depending', 'if there'] },
        { label: 'It stops and says so when stuck', any: ['stop', 'sorry', 'help', 'limit'] },
      ],
      model: 'First it checks how many seats are free that day. If there\'s enough room, it books the table and tells you. If something goes wrong, or there\'s no room, it stops and says so. It also has a limit on steps, so it can\'t run all night.' },
    { type: 'learn', title: 'Order up! 🍜',
      text: 'You\'ve built tools, a runner, a loop and a limit. That\'s the skeleton of nearly every agent.\n\n**Make it yours:** in the Playground, add more days to `seats` and see how the agent copes.' },
  ],
};
