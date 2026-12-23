export const meta = {
  name: 'eval',
  description: 'Blinded A/B of a skill: each case runs with and without it, regex checks then a separate judge grade both outputs, and a rule fixed before the run decides',
  whenToUse: 'Measure whether a skill or prompt change improves behavior before promoting it. Args: {skill, cases:[{prompt, expect, must?, mustNot?, control?}], runs?, minDelta?, rubric?, judgeModel?, root?}',
  phases: [
    { title: 'Run', detail: 'one agent with the skill, one without, per case per run' },
    { title: 'Judge', detail: 'regex checks first, then blind A/B grading against expect' },
  ],
}

const { skill, cases, runs = 2, minDelta = 1, rubric = [], judgeModel, root } = args || {}
if (!skill || !Array.isArray(cases) || !cases.length) {
  throw new Error('args must be {skill, cases:[{prompt, expect, must?, mustNot?, control?}], runs?, minDelta?, rubric?, judgeModel?, root?}')
}
if (!Number.isInteger(runs) || runs < 1) throw new Error(`runs must be a positive integer, got ${runs}`)
if (!(minDelta > 0)) throw new Error(`minDelta must be above 0, got ${minDelta}`)
const rubricText = rubric.length ? `\n\nRubric:\n${rubric.map((r, i) => `${i + 1}. ${r}`).join('\n')}` : ''

const skillPath = /\.md$|\//.test(skill)
  ? skill
  : `${root ? root.replace(/\/$/, '') + '/' : ''}skills/${skill}/SKILL.md`

const withSkill = (prompt) =>
  `Read ${skillPath} in full and follow it while you handle this request.\n\n${prompt}`

const compile = (list, where) =>
  (list ?? []).map((source) => {
    try {
      return new RegExp(source, 'i')
    } catch (error) {
      throw new Error(`${where}: ${error.message}`)
    }
  })
const checks = cases.map((c, ci) => ({
  must: compile(c.must, `case ${ci + 1} must`),
  mustNot: compile(c.mustNot, `case ${ci + 1} mustNot`),
}))
const hasChecks = (ci) => checks[ci].must.length + checks[ci].mustNot.length > 0
const passesChecks = (ci, out) =>
  typeof out === 'string' && checks[ci].must.every((re) => re.test(out)) && !checks[ci].mustNot.some((re) => re.test(out))

if (!cases.some((c) => c.control)) log('no control case: a skill that fires where it should not will not show')
if (runs < 2) log('runs is 1: each case is judged in one A/B order and has no spread')

const GRADE = {
  type: 'object',
  properties: {
    score: { type: 'number', minimum: 0, maximum: 10 },
    meets: { type: 'boolean' },
    notes: { type: 'string' },
  },
  required: ['score', 'meets', 'notes'],
}

const VERDICT = {
  type: 'object',
  properties: {
    A: GRADE,
    B: GRADE,
    winner: { type: 'string', enum: ['A', 'B', 'tie'] },
    reason: { type: 'string' },
  },
  required: ['A', 'B', 'winner', 'reason'],
}

const items = cases.flatMap((c, ci) =>
  Array.from({ length: runs }, (_, run) => ({ ...c, ci, run, withIsA: (ci + run) % 2 === 0 })),
)

const judgePrompt = (item, a, b) => `You grade two responses to the same user request. You do not know how either was produced. Grade each on its own merits against the expectation, then pick a winner. Prefer evidence of the expected behavior in what the response did and said over claims that it did it. Length is not quality. A tie is allowed only when neither is better on the expectation.

Request:
${item.prompt}

Expectation:
${item.expect}${rubricText}

Response A:
${a ?? '(no output)'}

Response B:
${b ?? '(no output)'}`

const checkGrade = (ok) => ({ score: ok ? 10 : 0, meets: ok, notes: ok ? 'passed the must and mustNot checks' : 'failed the must and mustNot checks' })

const results = await pipeline(
  items,
  async (item) => {
    const label = `case ${item.ci + 1} run ${item.run + 1}`
    const [withOut, withoutOut] = await parallel([
      () => agent(withSkill(item.prompt), { label: `${label} with`, phase: 'Run', isolation: 'worktree' }),
      () => agent(item.prompt, { label: `${label} without`, phase: 'Run', isolation: 'worktree' }),
    ])
    return { withOut, withoutOut }
  },
  async ({ withOut, withoutOut }, item) => {
    if (typeof withOut !== 'string' && typeof withoutOut !== 'string') return null
    const base = {
      ci: item.ci,
      run: item.run,
      chars: { with: (withOut ?? '').length, without: (withoutOut ?? '').length },
    }
    if (hasChecks(item.ci)) {
      const w = passesChecks(item.ci, withOut)
      const wo = passesChecks(item.ci, withoutOut)
      if (w !== wo) {
        return { ...base, decidedBy: 'checks', winner: w ? 'with' : 'without', with: checkGrade(w), without: checkGrade(wo), reason: 'the checks passed on one arm only' }
      }
    }
    const [a, b] = item.withIsA ? [withOut, withoutOut] : [withoutOut, withOut]
    const v = await agent(judgePrompt(item, a, b), {
      label: `judge case ${item.ci + 1} run ${item.run + 1}`,
      phase: 'Judge',
      schema: VERDICT,
      effort: 'high',
      ...(judgeModel ? { model: judgeModel } : {}),
    })
    if (!v) return null
    const w = item.withIsA ? v.A : v.B
    const wo = item.withIsA ? v.B : v.A
    const winner = v.winner === 'tie' ? 'tie' : (v.winner === 'A') === item.withIsA ? 'with' : 'without'
    return { ...base, decidedBy: 'judge', winner, with: w, without: wo, reason: v.reason }
  },
)

const graded = results.filter(Boolean)
const dropped = items.length - graded.length
if (dropped) log(`${dropped} of ${items.length} assigned runs have no verdict; they stay in the totals as noVerdict`)

const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null)
const round = (x) => (x === null ? null : Math.round(x * 100) / 100)

const perCase = cases.map((c, ci) => {
  const rs = graded.filter((r) => r.ci === ci)
  const tally = { with: 0, without: 0, tie: 0, noVerdict: runs - rs.length }
  rs.forEach((r) => tally[r.winner]++)
  const winner = !rs.length ? null : tally.with > tally.without ? 'with' : tally.without > tally.with ? 'without' : 'tie'
  const deltas = rs.map((r) => r.with.score - r.without.score)
  return {
    prompt: c.prompt,
    expect: c.expect,
    control: Boolean(c.control),
    winner,
    tally,
    scoreWith: round(mean(rs.map((r) => r.with.score))),
    scoreWithout: round(mean(rs.map((r) => r.without.score))),
    delta: round(mean(deltas)),
    spread: deltas.length ? [round(Math.min(...deltas)), round(Math.max(...deltas))] : null,
    meetsWith: rs.filter((r) => r.with.meets).length,
    meetsWithout: rs.filter((r) => r.without.meets).length,
    chars: { with: round(mean(rs.map((r) => r.chars.with))), without: round(mean(rs.map((r) => r.chars.without))) },
    runs: rs.map(({ run, decidedBy, winner, with: w, without: wo, reason }) => ({ run, decidedBy, winner, with: w, without: wo, reason })),
  }
})

const target = perCase.filter((c) => !c.control)
const scored = target.filter((c) => c.delta !== null)
const delta = round(mean(scored.map((c) => c.delta)))
const noise = round(mean(scored.filter((c) => c.tally.with + c.tally.without + c.tally.tie > 1).map((c) => c.spread[1] - c.spread[0])))
const wins = {
  with: target.filter((c) => c.winner === 'with').length,
  without: target.filter((c) => c.winner === 'without').length,
  tie: target.filter((c) => c.winner === 'tie').length,
}
const controlRegressions = perCase.filter((c) => c.control && c.delta !== null && c.delta <= -minDelta).map((c) => c.prompt)

const reasons = []
if (!target.length) reasons.push('every case is a control')
else if (delta === null) reasons.push('no run on a non-control case was graded')
else {
  if (delta < minDelta) reasons.push(`delta ${delta} is below minDelta ${minDelta}`)
  if (noise !== null && noise > Math.abs(delta)) reasons.push(`run-to-run spread ${noise} is larger than the delta ${delta}`)
  if (wins.with <= wins.without) reasons.push(`the skill won ${wins.with} case(s) and lost ${wins.without}`)
}
if (controlRegressions.length) reasons.push(`the skill scored at least ${minDelta} lower on ${controlRegressions.length} control case(s)`)
if (dropped) reasons.push(`${dropped} of ${items.length} assigned runs have no verdict`)

return {
  skill: skillPath,
  runs,
  minDelta,
  assigned: items.length,
  graded: graded.length,
  dropped,
  delta,
  noise,
  wins,
  controlRegressions,
  passed: reasons.length === 0,
  reasons,
  cases: perCase,
}
