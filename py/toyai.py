"""Tiny pretend AI tools for lessons. They run offline and always act the same.

These are teaching toys, not real AI:
- split_tokens() uses a simple made-up rule. Real tokenisers learn their pieces
  from huge amounts of text, so real splits and counts differ.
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
