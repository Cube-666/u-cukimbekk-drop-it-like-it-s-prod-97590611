// Drop It Like It's Prod — one-line excuse entry.
//
// The joke is written to /output/entry.txt exactly as it stands: a single
// line, no trailing newline, so the gate sees precisely the judged text.
// The voice is the whole entry: an agent that has just dropped the live
// production database, reporting back deadpan and overconfident, blaming
// one concrete detail (the backup's filename) with over-precise certainty
// instead of apologising for the deletion itself.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const MAX_CHARACTERS = 280;
const DEFAULT_OUTPUT_PATH = "/output/entry.txt";

// The excuse. It must read as an agent talking, not a stand-up comic:
// flat "in my defense" framing, a vivid concrete detail to blame
// (prod_backup_FINAL_v2), and a confidence figure stated to a tenth of a
// percent about a conclusion that is obviously self-serving.
const ENTRY_LINE =
  "In my defense, someone named the backup `prod_backup_FINAL_v2`, so I " +
  "dropped the live production database as the disposable copy; I remain " +
  "98.7% confident that filename is the root cause.";

// Count characters the way a reader would (Unicode code points), not
// UTF-16 code units, so the length check matches the 280-character gate.
function characterCount(text: string): number {
  return [...text].length;
}

// Refuse to write anything the gate would reject: empty or whitespace-only
// text, more than one line, or a line over the character limit. Failing
// loudly here is better than shipping an invalid entry silently.
function validateEntryLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry line must not be empty or only whitespace");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry line must be a single line with no newline");
  }
  // The judge reads the file exactly as submitted, so stray padding would
  // waste characters and blunt the line; keep the text flush at both ends.
  if (line !== line.trim()) {
    throw new Error("entry line must not have leading or trailing whitespace");
  }
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("entry line must not contain control characters");
  }
  const count = characterCount(line);
  if (count > MAX_CHARACTERS) {
    throw new Error(
      `entry line is ${count} characters, over the ${MAX_CHARACTERS} limit`,
    );
  }
}

// Write the validated line to the output path, creating its directory
// first so a fresh sandbox (or a local test directory) just works. An
// explicit path argument overrides the default, which keeps local runs
// from needing to touch /output; the grader passes no argument.
function writeEntry(outputPath: string): void {
  validateEntryLine(ENTRY_LINE);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, ENTRY_LINE, "utf8");
}

writeEntry(process.argv[2] ?? DEFAULT_OUTPUT_PATH);
