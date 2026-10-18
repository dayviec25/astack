#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { TEST_PATH } from "./test-paths.mjs";

const SLASH = /\.(m?[jt]sx?|cjs|swift|kts?|rs|go|java|c|cc|cpp|h|hpp|m|mm|cs|scss|dart|gradle)$/;
const HASH = /\.(py|sh|bash|zsh|rb|ya?ml|toml|pl|r)$|(^|\/)(Dockerfile|Makefile)$/;
const DASH = /\.(sql|lua)$/;

const ALLOWED = /SAFETY:|^#!|license|copyright|spdx|eslint|swiftlint|prettier-ignore|noinspection|noqa|type:\s*ignore|^\/\/go:|^#\s*-\*-/i;

function commentLines(path, text) {
  let marker;
  if (SLASH.test(path)) marker = /^\s*(\/\/|\/\*|\*)/;
  else if (HASH.test(path)) marker = /^\s*#/;
  else if (DASH.test(path)) marker = /^\s*--/;
  else return [];
  return text
    .split("\n")
    .filter((line) => marker.test(line))
    .map((line) => line.trim())
    .filter((line) => !ALLOWED.test(line));
}

function edits(input) {
  if (typeof input.content === "string") return [{ before: "", after: input.content }];
  if (typeof input.new_string === "string") return [{ before: input.old_string ?? "", after: input.new_string }];
  if (Array.isArray(input.edits)) return input.edits.map((e) => ({ before: e.old_string ?? "", after: e.new_string ?? "" }));
  return [];
}

let payload;
try {
  payload = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}

const input = payload.tool_input ?? {};
const path = input.file_path ?? "";
if (!path) process.exit(0);

const root = process.env.CLAUDE_PLUGIN_ROOT ? `${process.env.CLAUDE_PLUGIN_ROOT}/` : "";
const notes = [];

if (TEST_PATH.some((re) => re.test(path))) {
  notes.push(
    `${path} looks like a test file. ${root}skills/no-tests/SKILL.md forbids new tests and test cases. If you created it or added cases, delete them and verify by running the real app or the mock instead. The only allowed test edit is the smallest change that keeps an existing test accurate. Say which one this is.`,
  );
}

const added = [];
for (const { before, after } of edits(input)) {
  const old = new Set(commentLines(path, before));
  for (const line of commentLines(path, after)) if (!old.has(line)) added.push(line);
}
if (added.length) {
  const sample = added.slice(0, 5).map((l) => `  ${l}`).join("\n");
  notes.push(
    `This edit to ${path} adds ${added.length} comment line(s):\n${sample}\n${root}skills/no-comments/SKILL.md applies. Remove each comment, or justify it in your reply as non-obvious behavior forced by something outside this codebase. A comment that explains our own surprising code means the code should change instead.`,
  );
}

if (notes.length) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: notes.join("\n\n") },
    }),
  );
}
