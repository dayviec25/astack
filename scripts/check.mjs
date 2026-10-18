#!/usr/bin/env node
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, dirname, basename, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEST_PATH } from './test-paths.mjs';
import { agentFiles, render } from './codex-agents.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', 'target', 'build', '.gradle', 'DerivedData', '.astack', '.build', 'out']);
const TEXT_EXT = new Set(['.md', '.js', '.mjs', '.json', '.sh', '.ts', '.tsx', '.swift', '.kt', '.kts', '.rs', '.toml', '.yaml', '.yml', '.sql', '.xcconfig', '.xml', '.gradle', '']);
const CODE_EXT = new Set(['.rs', '.swift', '.kt', '.kts', '.ts', '.tsx', '.js', '.mjs', '.sh', '.toml', '.yaml', '.yml', '.sql', '.xcconfig', '.gradle']);
const REF_PREFIX = /^(skills|agents|scripts|templates|workflows|examples)\//;
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FORBIDDEN = [
  [/\bTask tool\b/, 'Task tool'],
  [/subagent_type:\s*"generalPurpose"/, 'subagent_type: "generalPurpose"'],
  [/\bgeneralPurpose\b/, 'generalPurpose'],
  [/\breadonly:/, 'readonly:'],
  [/\bAskQuestion\b/, 'AskQuestion'],
  [/\.cursor\//, '.cursor/'],
  [/\bgrok-/, 'grok-'],
  [/\bis_background\b/, 'is_background'],
  [/\/add-plugin\b/, '/add-plugin'],
  [/\bgt submit\b/, 'gt submit'],
  [/\bOrigin CLI\b/, 'Origin CLI'],
];
const problems = [];
const report = (file, msg) => problems.push(`${file}: ${msg}`);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(join(dir, entry.name), out);
    } else if (entry.isFile()) {
      out.push(relative(ROOT, join(dir, entry.name)));
    }
  }
  return out;
}

const files = walk(ROOT);
const inResearch = (f) => f.startsWith('research/');
const exempt = (f) => inResearch(f) || f === 'scripts/check.mjs';
const read = (f) => readFileSync(join(ROOT, f), 'utf8');

function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return null;
  const fields = {};
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^[>|][-+]?$/.test(value)) {
      const block = [];
      while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || lines[i + 1].trim() === '')) block.push(lines[++i].trim());
      value = block.join(value.startsWith('|') ? '\n' : ' ').trim();
    } else if (/^(['"]).*\1$/.test(value)) {
      value = value.slice(1, -1);
    }
    fields[kv[1]] = value;
  }
  return fields;
}

function checkFrontmatter(file, expectedName) {
  const fm = frontmatter(read(file));
  if (!fm) return report(file, 'missing or unterminated frontmatter');
  if (!fm.name) report(file, 'frontmatter has no name');
  else if (fm.name !== expectedName) report(file, `name "${fm.name}" does not match "${expectedName}"`);
  else if (!NAME_RE.test(fm.name) || fm.name.length > 64) report(file, `name "${fm.name}" is not kebab-case or exceeds 64 chars`);
  if (!fm.description) report(file, 'frontmatter has no description');
  else if (fm.description.length > 300) report(file, `description is ${fm.description.length} chars (max 300)`);
  const dmi = fm['disable-model-invocation'];
  if (dmi !== undefined && dmi !== 'true' && dmi !== 'false') report(file, 'disable-model-invocation must be true or false');
}

const skillsDir = join(ROOT, 'skills');
if (existsSync(skillsDir)) {
  for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skill = `skills/${entry.name}/SKILL.md`;
    if (!existsSync(join(ROOT, skill))) report(`skills/${entry.name}`, 'no SKILL.md');
    else checkFrontmatter(skill, entry.name);
  }
}
for (const f of files) {
  if (/^agents\/[^/]+\.md$/.test(f)) checkFrontmatter(f, basename(f, '.md'));
}

const stripCode = (text) => text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '');

function resolves(file, ref) {
  const clean = ref.replace(/[#?].*$/, '').replace(/:\d+(-\d+)?$/, '').replace(/[.,;:)]+$/, '');
  if (!clean || /[<>*{}$…]|\.\.\./.test(clean)) return true;
  const fileDir = dirname(join(ROOT, file));
  const skillRoot = file.match(/^skills\/[^/]+/)?.[0];
  const candidates = REF_PREFIX.test(clean) ? [join(ROOT, clean), join(fileDir, clean)] : [join(fileDir, clean)];
  if (skillRoot) candidates.push(join(ROOT, skillRoot, clean));
  return candidates.some((c) => existsSync(c));
}

for (const f of files) {
  if (exempt(f) || extname(f) !== '.md') continue;
  const text = read(f);
  for (const m of stripCode(text).matchAll(/`([^`\n]+)`/g)) {
    const token = m[1].trim().split(/\s+/)[0];
    if (REF_PREFIX.test(token) && !resolves(f, token)) report(f, `path does not resolve: ${token}`);
  }
  for (const m of stripCode(text).matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const target = m[1];
    if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(target)) continue;
    if (!resolves(f, decodeURI(target))) report(f, `link does not resolve: ${target}`);
  }
}

for (const f of files) {
  if (exempt(f) || !TEXT_EXT.has(extname(f))) continue;
  const text = read(f);
  for (const [re, label] of FORBIDDEN) {
    const line = text.split('\n').findIndex((l) => re.test(l));
    if (line >= 0) report(`${f}:${line + 1}`, `forbidden term "${label}"`);
  }
}

for (const f of files) {
  if (!inResearch(f) && TEST_PATH.some((re) => re.test(f))) report(f, 'test file');
}

for (const f of files) {
  if (inResearch(f) || extname(f) !== '.md') continue;
  const lines = stripCode(read(f)).split('\n');
  const line = lines.findIndex((l) => l.includes('—'));
  if (line >= 0) report(f, 'em dash in prose');
}

for (const f of files) {
  if (!/^workflows\/[^/]+\.js$/.test(f)) continue;
  if (!read(f).trimStart().startsWith('export const meta')) report(f, 'does not begin with export const meta');
}

const COMMENT = {
  slash: /^\s*(\/\/|\/\*|\*)/,
  hash: /^\s*#(?!!)/,
  dash: /^\s*--/,
};
const commentStyle = (ext) => (['.sh', '.toml', '.yaml', '.yml'].includes(ext) ? 'hash' : ext === '.sql' ? 'dash' : 'slash');
for (const f of files) {
  if (!/^(templates|examples)\//.test(f) || !CODE_EXT.has(extname(f))) continue;
  const lines = read(f).split('\n').filter((l) => l.trim());
  const re = COMMENT[commentStyle(extname(f))];
  const comments = lines.filter((l) => re.test(l) && !/SAFETY:/.test(l)).length;
  if (comments > 3 && comments / lines.length > 0.1) report(f, `comment density ${comments}/${lines.length} lines`);
}

const skillDescriptions = {};
for (const f of files) {
  const m = f.match(/^skills\/([^/]+)\/SKILL\.md$/);
  if (m) skillDescriptions[m[1]] = frontmatter(read(f))?.description;
}
for (const line of read('README.md').split('\n')) {
  const row = line.match(/^\| \[`\/astack:([^`]+)`\]\(skills\/[^)]+\) \| [^|]+ \| (.*) \|$/);
  if (row && row[2] !== skillDescriptions[row[1]]) report('README.md', `description for ${row[1]} differs from its SKILL.md frontmatter`);
}

function readJson(f) {
  try {
    return JSON.parse(read(f));
  } catch (err) {
    report(f, existsSync(join(ROOT, f)) ? `invalid JSON: ${err.message}` : 'missing');
    return null;
  }
}
const plugin = readJson('.claude-plugin/plugin.json');
const market = readJson('.claude-plugin/marketplace.json');
if (plugin && market) {
  const entry = market.plugins?.find((p) => p.name === plugin.name);
  if (!entry) report('.claude-plugin/marketplace.json', `no plugin entry named "${plugin.name}"`);
  else if (entry.version !== plugin.version) report('.claude-plugin/marketplace.json', `version ${entry.version} does not match plugin.json ${plugin.version}`);
  if (market.metadata?.version && market.metadata.version !== plugin.version) report('.claude-plugin/marketplace.json', `metadata.version ${market.metadata.version} does not match plugin.json ${plugin.version}`);
}

const portable = readJson('plugin.json');
const codexMarket = readJson('.agents/plugins/marketplace.json');
if (plugin && portable) {
  for (const prompt of portable.extensions?.['com.openai']?.interface?.defaultPrompt ?? []) {
    for (const m of prompt.matchAll(/\$([\w:-]+)/g)) if (!m[1].startsWith(`${plugin.name}:`)) report('plugin.json', `defaultPrompt uses bare $${m[1]}, write $${plugin.name}:${m[1]}`);
  }
  for (const key of ['name', 'version', 'description']) {
    if (portable[key] !== plugin[key]) report('plugin.json', `${key} does not match .claude-plugin/plugin.json`);
  }
}
if (plugin && codexMarket) {
  const entry = codexMarket.plugins?.find((p) => p.name === plugin.name);
  if (!entry) report('.agents/plugins/marketplace.json', `no plugin entry named "${plugin.name}"`);
  else {
    if (entry.version !== plugin.version) report('.agents/plugins/marketplace.json', `version ${entry.version} does not match plugin.json ${plugin.version}`);
    for (const key of ['source', 'policy', 'category']) if (!entry[key]) report('.agents/plugins/marketplace.json', `entry has no ${key}`);
  }
}
for (const file of agentFiles()) {
  try {
    render(file);
  } catch (err) {
    report(relative(ROOT, file), `codex agent: ${err.message}`);
  }
}

if (problems.length) {
  console.error(`check: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`check: ok (${files.length} files)`);
