// Longest palindromic substring length, one answer per input line.
//
// The grader puts the case in /input/<id>.in (the only file there) and
// takes answers from /output/<id>.out; grade-local hands the same
// directories over as MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR instead.
// Input is printable ASCII, every line LF-terminated, at most 5,000
// characters a line, so a character is one byte and the whole case is
// processed as raw bytes: case, spaces and punctuation all count
// exactly as written. An empty line answers 0; nothing after the
// final LF is a line.
//
// Manacher's algorithm gives the longest palindromic substring of a
// line in linear time: d1[i] is the radius count of odd palindromes
// centred at i (length 2*d1[i]-1) and d2[i] the radius of even
// palindromes centred between i-1 and i (length 2*d2[i]).

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function longestPalindrome(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;
  let best = 1;

  // Odd-length palindromes.
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    if (2 * k - 1 > best) best = 2 * k - 1;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  if (best === n) return best; // the whole line is a palindrome

  // Even-length palindromes.
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    if (2 * k > best) best = 2 * k;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }

  return best;
}

function solve(buf: Buffer): string {
  const answers: string[] = [];
  let lineStart = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 10) {
      answers.push(String(longestPalindrome(buf, lineStart, i)));
      lineStart = i + 1;
    }
  }
  // The spec ends every line with LF, so a remainder here would only
  // appear in a malformed case; treat it as one last line rather
  // than dropping it. A file ending in LF leaves no remainder, and
  // an empty file has no lines at all.
  if (lineStart < buf.length) {
    answers.push(String(longestPalindrome(buf, lineStart, buf.length)));
  }
  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

let inputName: string | undefined;
try {
  inputName = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort()[0];
} catch {
  inputName = undefined;
}

if (inputName !== undefined) {
  const data = readFileSync(join(inputDir, inputName));
  mkdirSync(outputDir, { recursive: true });
  const outputName = inputName.slice(0, -".in".length) + ".out";
  writeFileSync(join(outputDir, outputName), solve(data), { mode: 0o644 });
} else {
  // No case file (e.g. run by hand): fall back to the brief's plain
  // stdin -> stdout behaviour.
  const data = readFileSync(0);
  process.stdout.write(solve(data));
}
