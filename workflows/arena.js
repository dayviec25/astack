export const meta = {
  name: 'arena',
  description: 'N independent candidates at one task, a judge panel scores them on a hidden rubric, the base absorbs the best grafts, an independent check verifies',
  whenToUse: 'Bakeoffs and design sketches driven by /astack:arena or /astack:architect',
  phases: [
    { title: 'Fan out', detail: 'independent candidates, each with its own output path' },
    { title: 'Judge', detail: 'read-only panel scores every candidate per criterion' },
    { title: 'Graft', detail: 'fold the best parts of the losers into the base' },
    { title: 'Verify', detail: 'a non-author checks the result against the rubric' },
  ],
}

const input = args || {}
if (!input.task || !input.outDir || !(input.rubric && input.rubric.length)) {
  throw new Error('arena needs args.task, args.outDir and args.rubric (3-6 criteria)')
}
const n = input.n || (input.angles ? input.angles.length : 3)
const judgeModels = input.judgeModels || ['opus', 'sonnet']
const labels = Array.from({ length: n }, (_, i) => `candidate-${i + 1}`)

const CANDIDATE = {
  type: 'object',
  properties: {
    path: { type: 'string' },
    branch: { type: 'string' },
    summary: { type: 'string' },
    rationale: { type: 'string' },
    rejected: { type: 'array', items: { type: 'string' } },
  },
  required: input.isolate ? ['path', 'branch', 'summary', 'rationale', 'rejected'] : ['path', 'summary', 'rationale', 'rejected'],
}

const SCORES = {
  type: 'object',
  properties: {
    scores: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          criteria: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                criterion: { type: 'string' },
                score: { type: 'number', minimum: 1, maximum: 5 },
                note: { type: 'string' },
              },
              required: ['criterion', 'score', 'note'],
            },
          },
        },
        required: ['label', 'criteria'],
      },
    },
    base: { type: 'string' },
    why: { type: 'string' },
    converged: { type: 'boolean' },
    diverged: { type: 'boolean' },
  },
  required: ['scores', 'base', 'why', 'converged', 'diverged'],
}

const SYNTHESIS = {
  type: 'object',
  properties: {
    path: { type: 'string' },
    notePath: { type: 'string' },
    grafts: {
      type: 'array',
      items: { type: 'object', properties: { from: { type: 'string' }, what: { type: 'string' } }, required: ['from', 'what'] },
    },
    rejected: {
      type: 'array',
      items: { type: 'object', properties: { from: { type: 'string' }, what: { type: 'string' }, why: { type: 'string' } }, required: ['from', 'what', 'why'] },
    },
  },
  required: ['path', 'notePath', 'grafts', 'rejected'],
}

const VERDICT = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['VERIFIED', 'NOT VERIFIED', 'INCONCLUSIVE'] },
    evidence: { type: 'array', items: { type: 'string' } },
    problems: { type: 'array', items: { type: 'string' } },
  },
  required: ['verdict', 'evidence', 'problems'],
}

const readVia = input.isolate ? '\n\nCandidates live on their own branches. Read each candidate with `git show <branch>:<path>`.' : ''
const grounding = input.grounding ? `\n\nGrounding (read before you start):\n${input.grounding}` : ''
const runner = input.runnerPrompt ? `\n\nRead ${input.runnerPrompt} first and follow it.` : ''

phase('Fan out')
const made = await parallel(labels.map((label, i) => () => {
  const angle = input.angles && input.angles[i] ? `\n\nYour angle: ${input.angles[i]}. Commit to it fully.` : ''
  const out = `${input.outDir}/${label}`
  const opts = { label, phase: 'Fan out', schema: CANDIDATE, agentType: 'astack:astack-agent' }
  if (input.models && input.models[i]) opts.model = input.models[i]
  if (input.isolate) opts.isolation = 'worktree'
  return agent(
    `Assignment: ${input.task}\n\nArtifact: ${input.artifact || 'see task'}${grounding}${runner}${angle}\n\n` +
    `Write your artifact under ${out}${input.isolate ? ' in your worktree, and commit it on a branch named arena/' + label : ''}. ` +
    `Also write ${out}/RATIONALE.md: the alternatives you considered and what you rejected. ` +
    'Other candidates work on the same task independently. Do not look for them. Produce the best version you can, not a safe middle.',
    opts,
  )
}))

const candidates = made.map((c, i) => (c ? { label: labels[i], ...c } : null)).filter(Boolean)
const dropouts = labels.filter((_, i) => !made[i])
if (dropouts.length) log(`dropped out: ${dropouts.join(', ')}`)
if (candidates.length < 2) {
  return { status: 'insufficient', candidates, dropouts }
}

const listing = candidates.map(c => `- ${c.label}: ${c.path}${c.branch ? ` (branch ${c.branch})` : ''}`).join('\n')
const rubric = input.rubric.map((r, i) => `${i + 1}. ${r}`).join('\n')

phase('Judge')
const panel = (await parallel(judgeModels.map((model, j) => () => agent(
  `You are judge ${j + 1} of an arena. Do not edit anything.\n\nAssignment the candidates received:\n${input.task}\n\n` +
  `Candidates:\n${listing}${readVia}\n\nRubric:\n${rubric}\n\n` +
  'Read every candidate end to end before scoring. Score each criterion 1 to 5 per candidate with a one-line note. ' +
  'Recommend a base: the candidate a future maintainer can extend most easily without breaking invariants; prefer the smaller API on a tie. ' +
  'Set converged when the candidates landed on the same shape. Set diverged when they differ so wildly that the task was under-specified.',
  { label: `judge ${j + 1}`, phase: 'Judge', schema: SCORES, agentType: 'astack:scout', model },
)))).filter(Boolean)

if (!panel.length) {
  return { status: 'unjudged', candidates, dropouts }
}

const totals = {}
for (const c of candidates) totals[c.label] = 0
for (const judge of panel) {
  for (const s of judge.scores) {
    if (s.label in totals) totals[s.label] += s.criteria.reduce((sum, x) => sum + x.score, 0) / panel.length
  }
}
const votes = {}
for (const judge of panel) votes[judge.base] = (votes[judge.base] || 0) + 1
const ranking = candidates
  .map(c => c.label)
  .sort((a, b) => totals[b] - totals[a] || (votes[b] || 0) - (votes[a] || 0) || labels.indexOf(a) - labels.indexOf(b))
const base = candidates.find(c => c.label === ranking[0])
const majority = Math.floor(panel.length / 2) + 1
const diverged = panel.filter(j => j.diverged).length >= majority
const converged = panel.filter(j => j.converged).length >= majority
const judging = { totals, votes, ranking, notes: panel.map(j => ({ base: j.base, why: j.why })) }

if (diverged) {
  log('judges report the candidates diverged; reframe the task and re-run instead of averaging')
  return { status: 'reframe', candidates, dropouts, judging }
}

phase('Graft')
let synthesis
if (converged) {
  log('candidates converged; shipping the base without grafts')
  synthesis = { path: base.path, notePath: null, grafts: [], rejected: [], converged: true }
} else {
  const losers = candidates.filter(c => c.label !== base.label).map(c => `- ${c.label}: ${c.path}${c.branch ? ` (branch ${c.branch})` : ''}`).join('\n')
  synthesis = await agent(
    `You are grafting an arena result. Base: ${base.label} at ${base.path}${base.branch ? ` (branch ${base.branch})` : ''}.\nOther candidates:\n${losers}${readVia}\n\n` +
    `Rubric:\n${rubric}\n\nJudge notes:\n${judging.notes.map(n => `- base ${n.base}: ${n.why}`).join('\n')}\n\n` +
    `Copy the base to ${input.outDir}/synthesis. Walk each other candidate once and pick what is worth porting, usually one or two things each. ` +
    'Fold each graft in by hand so the result reads as one design, never a paste. ' +
    `Write ${input.outDir}/synthesis/SYNTHESIS.md naming the base and why, each graft with its source, each rejection with its reason, and the dropouts.`,
    { label: 'graft', phase: 'Graft', schema: SYNTHESIS, agentType: 'astack:astack-agent' },
  )
  if (!synthesis) return { status: 'graft-failed', candidates, dropouts, judging, base: base.label }
}

phase('Verify')
const check = await agent(
  `Verify an arena result. Do not edit anything.\n\nAssignment:\n${input.task}\n\nResult: ${synthesis.path}\n\nRubric:\n${rubric}\n\n` +
  (input.predicate ? `Done predicate: ${input.predicate}\n\n` : '') +
  'Inspect the artifact itself, run what can be run, and cite evidence. A result you could not check is INCONCLUSIVE, never VERIFIED.',
  { label: 'verify', phase: 'Verify', schema: VERDICT, agentType: 'astack:astack-agent', model: 'opus' },
)

return {
  status: 'done',
  base: base.label,
  result: synthesis,
  verification: check || { verdict: 'INCONCLUSIVE', evidence: [], problems: ['verifier did not return'] },
  judging,
  candidates,
  dropouts,
}
