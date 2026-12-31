import { strictEqual } from "node:assert";
import { performance } from "node:perf_hooks";
import { countWords } from "../src/index.ts";

// Frozen from v1.0.10 (the same implementation as v1.0.4 and v1.0.11).
// Keeping it here lets the benchmark run without fetching tags or packages.
function baseline(text: string, separator = " "): number {
  let count = 1;
  text = text.trim();

  if (text.length === 0) {
    return 0;
  }

  let previous = "";
  for (const chunk of text) {
    const prev = previous;
    previous = chunk;

    if (chunk !== separator) {
      continue;
    } else {
      if (prev === chunk) {
        continue;
      }
    }

    count++;
  }

  return count;
}

const cases: [
  name: string,
  text: string,
  separator: string | undefined,
  oldCount: number,
  newCount: number,
][] = [
  ["Two words", "Hello World", undefined, 2, 2],
  ["Sentence", "The quick brown fox jumps over the lazy dog", undefined, 9, 9],
  ["Long text", "alpha beta gamma delta ".repeat(1024), undefined, 4096, 4096],
  ["One-letter words", "a b c d ".repeat(1024), undefined, 4096, 4096],
  ["One long word", "x".repeat(32768), undefined, 1, 1],
  ["Comma-separated", Array(4096).fill("apple").join(","), ",", 4096, 4096],
  // These cases exercise the counting errors reported in #29.
  [
    "Mixed whitespace",
    "one\ntwo\tthree\u00a0four ".repeat(1024),
    undefined,
    1024,
    4096,
  ],
  ["Empty fields", ",apple,,banana,", ",", 4, 2],
  ["Multi-character", "apple, banana, orange", ", ", 1, 3],
];

function median(times: number[]) {
  times.sort((a, b) => a - b);
  return times[Math.floor(times.length / 2)];
}

console.log("Node", process.version, "· median µs/call (lower is better)");
console.table(
  cases.map(([name, text, separator, oldCount, newCount]) => {
    strictEqual(baseline(text, separator), oldCount, name);
    strictEqual(countWords(text, separator), newCount, name);

    // Time at least 256 calls and two million characters per batch.
    const calls = Math.max(256, Math.ceil(2_000_000 / text.length));
    const before = { fn: baseline, count: oldCount, times: [] as number[] };
    const after = { fn: countWords, count: newCount, times: [] as number[] };
    const order = [before, after];

    // Discard two warm-up batches and alternate which version goes first.
    for (let round = -2; round < 11; round++) {
      for (const { fn, count, times } of order) {
        let total = 0;
        const start = performance.now();
        for (let i = 0; i < calls; i++) {
          total += fn(text, separator);
        }
        const elapsed = performance.now() - start;
        strictEqual(total, calls * count, name);
        if (round >= 0) {
          times.push((elapsed * 1000) / calls);
        }
      }
      order.reverse();
    }

    return {
      input: name,
      "v1.0.10 words": oldCount,
      "current words": newCount,
      "v1.0.10 µs": median(before.times).toFixed(3),
      "current µs": median(after.times).toFixed(3),
    };
  }),
);
