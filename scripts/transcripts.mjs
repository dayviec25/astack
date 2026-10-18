#!/usr/bin/env node
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const USAGE = `usage:
  transcripts.mjs list    [--since 7d|24h|all] [--source claude|codex|all] [--subagents] [--limit N] [--cwd DIR]
  transcripts.mjs grep    <regex> [-i] [same filters]
  transcripts.mjs current [--match TEXT] [--cwd DIR]
  transcripts.mjs text    <file> [--tools] [--max N]

Scoped to one workspace (default: the current directory). There is no flag to read every project.`

const argv = process.argv.slice(2)
const cmd = argv.shift()
const flags = { since: '7d', source: 'all', limit: 50, cwd: process.cwd(), max: 400 }
const positional = []
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  if (a === '--subagents' || a === '--tools' || a === '-i') flags[a.replace(/^-+/, '')] = true
  else if (a.startsWith('--')) flags[a.slice(2)] = argv[++i]
  else positional.push(a)
}

function die(msg) {
  process.stderr.write(`${msg}\n${USAGE}\n`)
  process.exit(1)
}

function cutoff(since) {
  if (since === 'all') return 0
  const m = /^(\d+)([dhm])$/.exec(since)
  if (!m) die(`bad --since ${since}`)
  const unit = { d: 86400e3, h: 3600e3, m: 60e3 }[m[2]]
  return Date.now() - Number(m[1]) * unit
}

function walk(dir, keep, out = []) {
  let entries
  try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return out }
  for (const e of entries) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, keep, out)
    else if (e.name.endsWith('.jsonl') && keep(p)) out.push(p)
  }
  return out
}

function head(file, bytes = 262144) {
  const fd = fs.openSync(file, 'r')
  const buf = Buffer.alloc(bytes)
  const n = fs.readSync(fd, buf, 0, bytes, 0)
  fs.closeSync(fd)
  return buf.subarray(0, n).toString('utf8').split('\n').slice(0, -1)
}

function parse(line) {
  try { return JSON.parse(line) } catch { return null }
}

const claudeHome = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
const codexHome = process.env.CODEX_HOME || path.join(os.homedir(), '.codex')
const workspace = path.resolve(flags.cwd)

// Claude Code names a project dir by replacing every non-alphanumeric character of the cwd with '-'.
function claudeFiles() {
  const dir = path.join(claudeHome, 'projects', workspace.replace(/[^a-zA-Z0-9]/g, '-'))
  const top = (() => { try { return fs.readdirSync(dir) } catch { return [] } })()
  const files = top.filter(f => f.endsWith('.jsonl')).map(f => ({ path: path.join(dir, f), source: 'claude', subagent: false }))
  if (flags.subagents) {
    for (const f of top) {
      const sub = path.join(dir, f, 'subagents')
      for (const p of walk(sub, p => path.basename(p).startsWith('agent-'))) files.push({ path: p, source: 'claude', subagent: true })
    }
  }
  return files
}

function codexMeta(file) {
  for (const line of head(file, 65536).slice(0, 20)) {
    const o = parse(line)
    if (!o) continue
    const p = o.payload || o
    if (o.type === 'session_meta' && p.cwd) return { cwd: p.cwd, subagent: Boolean(p.source && p.source.subagent) || p.thread_source === 'subagent' }
    const text = JSON.stringify(o)
    const m = /<cwd>([^<]+)<\/cwd>/.exec(text)
    if (m) return { cwd: m[1], subagent: false }
  }
  return null
}

function codexFiles(after) {
  const root = path.join(codexHome, 'sessions')
  const day = new Date(after - 86400e3).toISOString().slice(0, 10).replace(/-/g, '/')
  const files = walk(root, p => {
    const m = /sessions\/(\d{4}\/\d{2}\/\d{2})\//.exec(p)
    return !m || m[1] >= day
  })
  const out = []
  for (const p of files) {
    const meta = codexMeta(p)
    if (!meta || path.resolve(meta.cwd) !== workspace) continue
    if (meta.subagent && !flags.subagents) continue
    out.push({ path: p, source: 'codex', subagent: meta.subagent })
  }
  return out
}

function textParts(content) {
  if (typeof content === 'string') return [content]
  if (!Array.isArray(content)) return []
  return content.filter(c => c && (c.type === 'text' || c.type === 'input_text' || c.type === 'output_text')).map(c => c.text)
}

function injected(text) {
  return !text || text.startsWith('<') || text.startsWith('# AGENTS.md') || text.startsWith('Caveat:')
}

function events(lines) {
  const out = []
  for (const line of lines) {
    const o = parse(line)
    if (!o) continue
    if (o.message && (o.type === 'user' || o.type === 'assistant')) {
      if (o.isMeta) continue
      const role = o.message.role
      for (const t of textParts(o.message.content)) out.push({ role, text: t })
      if (Array.isArray(o.message.content)) {
        for (const c of o.message.content) {
          if (c.type === 'tool_use') out.push({ role: 'tool', text: `${c.name} ${JSON.stringify(c.input)}` })
          if (c.type === 'tool_result') out.push({ role: 'result', text: textParts(c.content).join('\n') || String(c.content ?? '') })
        }
      }
    } else if (o.type === 'response_item' && o.payload) {
      const p = o.payload
      if (p.type === 'message') for (const t of textParts(p.content)) out.push({ role: p.role, text: t })
      if (p.type === 'function_call') out.push({ role: 'tool', text: `${p.name} ${p.arguments}` })
      if (p.type === 'function_call_output') out.push({ role: 'result', text: typeof p.output === 'string' ? p.output : JSON.stringify(p.output) })
    }
  }
  return out
}

function firstPrompt(file) {
  const e = events(head(file)).find(x => x.role === 'user' && !injected(x.text.trim()))
  return e ? e.text.replace(/\s+/g, ' ').slice(0, 120) : ''
}

function collect() {
  const after = cutoff(flags.since)
  let files = []
  if (flags.source !== 'codex') files.push(...claudeFiles())
  if (flags.source !== 'claude') files.push(...codexFiles(after))
  files = files
    .map(f => ({ ...f, mtime: fs.statSync(f.path).mtimeMs }))
    .filter(f => f.mtime >= after)
    .sort((a, b) => b.mtime - a.mtime)
  return files
}

function row(f, extra = '') {
  const id = path.basename(f.path, '.jsonl')
  return [new Date(f.mtime).toISOString(), f.source + (f.subagent ? ':sub' : ''), id, f.path, extra].join('\t')
}

if (cmd === 'list') {
  for (const f of collect().slice(0, Number(flags.limit))) console.log(row(f, firstPrompt(f.path)))
} else if (cmd === 'grep') {
  if (!positional[0]) die('grep needs a regex')
  const re = new RegExp(positional[0], flags.i ? 'gi' : 'g')
  let shown = 0
  for (const f of collect()) {
    if (shown >= Number(flags.limit)) break
    const hits = events(fs.readFileSync(f.path, 'utf8').split('\n')).filter(e => e.role !== 'result' && e.text.match(re))
    if (!hits.length) continue
    const t = hits[0].text.replace(/\s+/g, ' ')
    const at = Math.max(0, t.search(new RegExp(positional[0], flags.i ? 'i' : '')) - 40)
    console.log(row(f, `${hits.length}\t${t.slice(at, at + 160)}`))
    shown++
  }
} else if (cmd === 'current') {
  flags.since = 'all'
  flags.source = 'claude'
  const match = flags.match
  const f = collect().find(x => !match || events(head(x.path)).some(e => e.role === 'user' && e.text.includes(match)))
  if (!f) die('no transcript found for this workspace')
  console.log(f.path)
} else if (cmd === 'text') {
  const file = positional[0]
  if (!file || !fs.existsSync(file)) die('text needs a transcript path')
  const max = Number(flags.max)
  for (const e of events(fs.readFileSync(file, 'utf8').split('\n'))) {
    if (e.role === 'result' && !flags.tools) continue
    const t = e.text.trim()
    if (!t) continue
    console.log(`[${e.role}] ${t.length > max ? `${t.slice(0, max)} ...` : t}`)
  }
} else {
  die(cmd ? `unknown command ${cmd}` : 'missing command')
}
