export const meta = {
  name: 'eval',
  description: 'Blinded A/B of a skill: each case runs with and without it, a separate judge grades both outputs against the expectation',
  whenToUse: 'Measure whether a skill or prompt change improves behavior before promoting it. Args: {skill, cases:[{prompt, expect}], runs, rubric?, judgeModel?, root?}',
  phases: [
    { title: 'Run', detail: 'one agent with the skill, one without, per case per run' },
    { title: 'Judge', detail: 'blind A/B grading against expect' },
  ],
}

const { skill, cases, runs = 1, rubric = [], judgeModel, root } = args || {}
if (!skill || !Array.isArray(cases) || !cases.length) {
  throw new Error('args must be {skill, cases:[{prompt, expect}], runs?, rubric?, judgeModel?, root?}')
}
const rubricText = rubric.length ? `\n\nRubric:\n${rubric.map((r, i) => `${i + 1}. ${r}`).join('\n')}` : ''

const skillPath = /\.md$|\//.test(skill)
  ? skill
  : `${root ? root.replace(/\/$/, '') + '/' : ''}skills/${skill}/SKILL.md`

const withSkill = (prompt) =>
  `Read ${skillPath} in full and follow it while you handle this request.\n\n${prompt}`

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

const judgePrompt = (item, a, b) => `You grade two responses to the same user request. You do not know how either was produced. Grade each on its own merits against the expectation, then pick a winner. Prefer evidence of the expected behavior in what the response did and said over claims that it did it. A tie is allowed only when neither is better on the expectation.

Request:
${item.prompt}

Expectation:
${item.expect}${rubricText}

Response A:
${a ?? '(no output)'}

Response B:
${b ?? '(no output)'}`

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
    return { ci: item.ci, run: item.run, winner, with: w, without: wo, reason: v.reason }
  },
)

const graded = results.filter(Boolean)
const dropped = items.length - graded.length
if (dropped) log(`${dropped} of ${items.length} runs produced no verdict and are excluded`)

const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null)
const round = (x) => (x === null ? null : Math.round(x * 100) / 100)

const perCase = cases.map((c, ci) => {
  const rs = graded.filter((r) => r.ci === ci)
  const tally = { with: 0, without: 0, tie: 0 }
  rs.forEach((r) => tally[r.winner]++)
  const winner = tally.with > tally.without ? 'with' : tally.without > tally.with ? 'without' : 'tie'
  const scoreWith = mean(rs.map((r) => r.with.score))
  const scoreWithout = mean(rs.map((r) => r.without.score))
  return {
    prompt: c.prompt,
    expect: c.expect,
    winner,
    tally,
    scoreWith: round(scoreWith),
    scoreWithout: round(scoreWithout),
    delta: scoreWith === null ? null : round(scoreWith - scoreWithout),
    meetsWith: rs.filter((r) => r.with.meets).length,
    meetsWithout: rs.filter((r) => r.without.meets).length,
    runs: rs.map(({ run, winner, with: w, without: wo, reason }) => ({ run, winner, with: w, without: wo, reason })),
  }
})

const scored = perCase.filter((c) => c.delta !== null)
return {
  skill: skillPath,
  runs,
  dropped,
  delta: round(mean(scored.map((c) => c.delta))),
  wins: {
    with: perCase.filter((c) => c.winner === 'with').length,
    without: perCase.filter((c) => c.winner === 'without').length,
    tie: perCase.filter((c) => c.winner === 'tie').length,
  },
  cases: perCase,
}
