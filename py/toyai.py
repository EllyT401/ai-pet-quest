"""Tiny pretend AI tools for lessons. They run offline and always act the same.

These are teaching toys, not real AI:
- split_tokens() uses a simple made-up rule. Real tokenisers learn their pieces
  from huge amounts of text, so real splits and counts differ.
- meaning() and search() use five hand-picked topics, not a trained model.
- pretend_sort, pretend_answer and pretend_decide are scripted, not real LLMs.
- NextWord only looks at ONE previous word. Real LLMs look at everything in
  their context window, using billions of learned numbers.
"""

import random
import re


def split_tokens(text):
    """Split text into toy tokens: short words stay whole, long words break up."""
    tokens = []
    for piece in re.findall(r"\w+|[^\w\s]", str(text)):
        if len(piece) <= 6:
            tokens.append(piece)
        else:
            tokens += [piece[i:i + 4] for i in range(0, len(piece), 4)]
    return tokens


def count_tokens(text):
    """How many toy tokens the text uses."""
    return len(split_tokens(text))


class NextWord:
    """A toy language model: counts which word follows which in its training text."""

    def __init__(self, training_text):
        words = re.findall(r"[\w']+", training_text.lower())
        self.counts = {}
        for now, after in zip(words, words[1:]):
            row = self.counts.setdefault(now, {})
            row[after] = row.get(after, 0) + 1

    def odds(self, word):
        """Chance of each next word, most likely first, e.g. {'tea': 0.75, 'milk': 0.25}."""
        row = self.counts.get(word.lower(), {})
        total = sum(row.values())
        ranked = sorted(row.items(), key=lambda kv: (-kv[1], kv[0]))
        return {w: round(n / total, 2) for w, n in ranked}

    def guess(self, word):
        """The most likely next word, or None if it never saw this word."""
        return next(iter(self.odds(word)), None)

    def write(self, start, count=5, temperature=0, seed=1):
        """Keep adding a next word. Temperature 0 always takes the top guess."""
        rng = random.Random(seed)
        words = [start]
        for _ in range(count):
            odds = self.odds(words[-1])
            if not odds:
                break
            if temperature <= 0:
                words.append(next(iter(odds)))
            else:
                weights = [p ** (1 / temperature) for p in odds.values()]
                words.append(rng.choices(list(odds), weights)[0])
        return " ".join(words)


def pretend_sort(prompt, message):
    """A scripted stand-in for an LLM that sorts customer messages.

    It follows a few fixed rules so you can practise testing prompts. A real
    LLM is far more flexible, and far less predictable.
    """
    rules = prompt.lower()
    text = message.lower()
    money = any(w in text for w in ("refund", "charged", "invoice", "paid"))
    fault = any(w in text for w in ("broken", "cracked", "won't", "stopped"))
    if money and fault:
        label = "fault" if "choose fault" in rules else "billing"
    else:
        label = "billing" if money else "fault" if fault else "other"
    if "one word" in rules:
        return label
    return f"Sure! I think this message is about {label}."


# ---------- pretend search ----------

TOPICS = {
    "money": "refund price cost pay paid fee cheap money discount charge much",
    "time": "open close closed hour when monday tuesday wednesday thursday friday saturday sunday late early tonight morning",
    "food": "lunch coffee cake eat food hungry meal snack café cafe menu sandwich dinner",
    "place": "parking park car lift stair wheelchair entrance map where",
    "animals": "dog puppy cat kitten pet animal",
}


def meaning(text):
    """A toy embedding: how many words the text has from each of five topics.

    We picked these topics by hand. Real embeddings are lists of hundreds or
    thousands of numbers that a model learned, and nobody labels each one.
    """
    words = re.findall(r"\w+", str(text).lower())
    words = [w[:-1] if len(w) > 3 and w.endswith("s") else w for w in words]
    return [sum(w in names.split() for w in words) for names in TOPICS.values()]


def similarity(a, b):
    """How close two texts are in meaning, from 0 (unrelated) to 1 (same direction)."""
    x, y = meaning(a), meaning(b)
    size = (sum(n * n for n in x) * sum(n * n for n in y)) ** 0.5
    return round(sum(p * q for p, q in zip(x, y)) / size, 2) if size else 0.0


def search(question, notes, k=1):
    """The k notes closest in meaning to the question, best first. Unrelated notes are left out."""
    ranked = sorted(notes, key=lambda note: -similarity(question, note))
    return [note for note in ranked if similarity(question, note) > 0][:k]


def chunk_words(text, size, overlap=0):
    """Split text into chunks of `size` words. Each chunk repeats the last `overlap` words."""
    if not 0 <= overlap < size:
        raise ValueError("overlap must be smaller than size")
    words = text.split()
    chunks = []
    for start in range(0, len(words), size - overlap):
        chunks.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
    return chunks


def pretend_answer(question, notes):
    """A scripted stand-in for an LLM that answers from numbered notes and cites one."""
    found = search(question, notes)
    if not found:
        return "I can't find that in the notes."
    return f"{found[0]} [{notes.index(found[0]) + 1}]"


# ---------- pretend agent ----------

def pretend_decide(goal, seen):
    """A scripted stand-in for the LLM inside a table-booking agent.

    `seen` is a list of (tool, result) pairs so far. Returns the next move, such as
    {"tool": "check_tables", "input": "Friday"}. A real LLM would choose for itself.
    """
    number = re.search(r"\d+", goal)
    people = int(number.group()) if number else 2
    day = re.search(r"(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day", goal)
    day = day.group() if day else "today"
    tool, result = seen[-1] if seen else ("check_tables", "error")
    if tool == "check_tables" and result == "error":
        return {"tool": "check_tables", "input": day}
    if tool == "check_tables" and isinstance(result, int) and result >= people:
        return {"tool": "book_table", "input": day}
    if tool == "book_table" and result == "booked":
        return {"tool": "finish", "input": f"Booked {people} seats for {day}."}
    return {"tool": "finish", "input": f"Sorry, I couldn't book {day}."}
