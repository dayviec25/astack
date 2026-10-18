export const meta = {
  name: 'swarm',
  description: 'Run N lanes from one brief schema in parallel, then reduce them to one verdict',
  whenToUse: 'Parallel coverage, races, gauntlets and verification lanes driven by /astack:swarm',
  phases: [
    { title: 'Fan out', detail: 'one agent per lane, one retry for a malformed report' },
    { title: 'Reduce', detail: 'coverage verdict, race rule, gaps' },
  ],
}

const input = args || {}
const lanes = input.lanes || []
const shape = input.shape || 'partition'
const rule = input.rule || 'best-of'
const needs = input.require || {}

if (!input.goal || !lanes.length) {
  throw new Error('swarm needs args.goal and args.lanes [{id, brief, slice?, model?, agentType?, isolate?}]')
}
if (shape !== 'partition' && !['first-pass', 'rank-all', 'best-of'].includes(rule)) {
  throw new Error('race and mixed shapes need args.rule: first-pass | rank-all | best-of')
}

const LANE = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['PASS', 'ISSUES', 'BLOCKED'] },
    summary: { type: 'string' },
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: { title: { type: 'string' }, evidence: { type: 'string' } },
        required: ['title', 'evidence'],
      },
    },
    evidence: { type: 'array', items: { type: 'string' } },
    shas: { type: 'array', items: { type: 'string' } },
    method: { type: 'string' },
    score: { type: 'number' },
  },
  required: ['status', 'summary', 'issues', 'evidence'],
}

const contract = [
  '',
  'Report contract:',
  '- status PASS, ISSUES or BLOCKED. A lane that can prove a defect reports ISSUES and lists every issue it can prove, not only the first.',
  '- evidence: paths, commands run with their output, SHAs, screenshots. A claim without a pointer does not count.',
  needs.shas ? `- shas: record exactly these SHAs as the ones you measured or verified: ${needs.shas.join(', ')}` : '',
  needs.method ? `- method: record the method you used. Required method: ${needs.method}` : '',
  shape !== 'partition' ? '- score: a number where higher is better, by the measure the brief names.' : '',
].filter(Boolean).join('\n')

function malformed(r) {
  if (!r) return 'no result'
  if (needs.shas && !needs.shas.every(s => (r.shas || []).includes(s))) return 'missing SHAs'
  if (needs.method && !r.method) return 'missing method'
  return null
}

const ASTACK_AGENTS = ['astack-agent', 'scout', 'device-verifier', 'ios-engineer', 'android-engineer', 'rust-engineer', 'comment-sicko']
const namespaced = (type) => (ASTACK_AGENTS.includes(type) ? `astack:${type}` : type)

async function runLane(lane, i) {
  const opts = {
    label: `lane ${lane.id || i + 1}`,
    phase: 'Fan out',
    schema: LANE,
    agentType: namespaced(lane.agentType || 'astack-agent'),
  }
  if (lane.model) opts.model = lane.model
  if (lane.isolate) opts.isolation = 'worktree'
  const prompt = `Swarm goal: ${input.goal}\n\nYour lane: ${lane.id || i + 1}\n\n${lane.brief}\n${contract}`
  let r = await agent(prompt, opts)
  let miss = malformed(r)
  if (miss) {
    log(`lane ${lane.id || i + 1}: ${miss}, respawning once`)
    r = await agent(`${prompt}\n\nA previous attempt was rejected: ${miss}. Meet the report contract exactly.`, { ...opts, label: `${opts.label} retry` })
    miss = malformed(r)
  }
  return { lane, index: i, result: miss ? null : r, gap: miss }
}

phase('Fan out')
const runs = await parallel(lanes.map((lane, i) => () => runLane(lane, i)))

phase('Reduce')
const rows = runs.map((run, i) => run || { lane: lanes[i], index: i, result: null, gap: 'lane crashed' })

const groups = {}
for (const row of rows) {
  const key = shape === 'race' ? 'race' : (row.lane.slice || row.lane.id || String(row.index + 1))
  ;(groups[key] = groups[key] || []).push(row)
}

function rank(members) {
  const done = members.filter(m => m.result)
  const order = { PASS: 0, ISSUES: 1, BLOCKED: 2 }
  return done.slice().sort((a, b) =>
    order[a.result.status] - order[b.result.status] ||
    (b.result.score ?? -Infinity) - (a.result.score ?? -Infinity) ||
    a.index - b.index)
}

function pick(members) {
  if (shape === 'partition') return members[0]
  if (rule === 'first-pass') return members.find(m => m.result && m.result.status === 'PASS') || null
  return rank(members)[0] || null
}

const slices = Object.entries(groups).map(([slice, members]) => {
  const winner = pick(members)
  return {
    slice,
    winner: winner ? (winner.lane.id || String(winner.index + 1)) : null,
    status: winner && winner.result ? winner.result.status : 'GAP',
    ranking: shape === 'partition' ? null : rank(members).map(m => m.lane.id || String(m.index + 1)),
  }
})

const statuses = slices.map(s => s.status)
const verdict = statuses.every(s => s === 'PASS')
  ? 'PASS'
  : statuses.includes('ISSUES') ? 'ISSUES'
  : statuses.includes('GAP') ? 'INCOMPLETE' : 'BLOCKED'

const table = rows.map(r => ({
  lane: r.lane.id || String(r.index + 1),
  slice: r.lane.slice || null,
  status: r.result ? r.result.status : 'GAP',
  summary: r.result ? r.result.summary : r.gap,
  issues: r.result ? r.result.issues.length : 0,
}))

const issues = rows.flatMap(r => (r.result ? r.result.issues.map(x => ({ lane: r.lane.id || String(r.index + 1), ...x })) : []))
const gaps = rows.filter(r => !r.result).map(r => ({ lane: r.lane.id || String(r.index + 1), reason: r.gap }))
if (gaps.length) log(`${gaps.length} lane(s) recorded as gaps; a gap is not a pass`)

return {
  goal: input.goal,
  shape,
  rule: shape === 'partition' ? null : rule,
  verdict,
  slices,
  table,
  issues,
  gaps,
  evidence: rows.filter(r => r.result).map(r => ({ lane: r.lane.id || String(r.index + 1), evidence: r.result.evidence, shas: r.result.shas || [], method: r.result.method || null })),
}
