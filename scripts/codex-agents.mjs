#!/usr/bin/env node
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EFFORT = { sonnet: 'medium', haiku: 'low', opus: 'high' };
const WRITE_TOOLS = /\b(Edit|Write|MultiEdit|NotebookEdit)\b/;

function parse(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error('missing frontmatter');
  const fields = {};
  let list = null;
  for (const line of m[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.+)$/);
    if (item && list) list.push(item[1].trim());
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    list = kv[2] ? null : [];
    fields[kv[1]] = list ?? kv[2].trim();
  }
  return { fields, body: m[2].trim() };
}

export const codexName = (name) => (name.startsWith('astack-') ? name : `astack-${name}`);

export function render(file, root = ROOT) {
  const { fields, body } = parse(readFileSync(file, 'utf8'));
  const preface = [];
  if (fields.tools && !WRITE_TOOLS.test(fields.tools)) preface.push('Never edit product code, fixtures or skills. Write only where your instructions say. Codex does not enforce this for you.');
  if (Array.isArray(fields.skills)) {
    const paths = fields.skills.map((s) => `\`${join(root, 'skills', s.replace(/^astack:/, ''), 'SKILL.md')}\``);
    preface.push(`Before any work, read ${paths.join(' and ')} in full.`);
  }
  const instructions = [...preface, body].join('\n\n').replaceAll('${CLAUDE_PLUGIN_ROOT}', root);
  if (instructions.includes("'''")) throw new Error(`${file}: body contains ''' and cannot be a TOML literal string`);
  const lines = [
    `name = ${JSON.stringify(codexName(fields.name))}`,
    `description = ${JSON.stringify(fields.description)}`,
  ];
  if (EFFORT[fields.model]) lines.push(`model_reasoning_effort = ${JSON.stringify(EFFORT[fields.model])}`);
  lines.push(`developer_instructions = '''\n${instructions}\n'''`);
  return lines.join('\n') + '\n';
}

export const agentFiles = () =>
  readdirSync(join(ROOT, 'agents'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => join(ROOT, 'agents', f));

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = resolve(process.argv[2] ?? join(process.env.CODEX_HOME ?? join(homedir(), '.codex'), 'agents'));
  mkdirSync(out, { recursive: true });
  for (const file of agentFiles()) {
    const target = join(out, `${codexName(basename(file, '.md'))}.toml`);
    writeFileSync(target, render(file));
    console.log(target);
  }
}
