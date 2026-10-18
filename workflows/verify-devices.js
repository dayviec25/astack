export const meta = {
  name: 'verify-devices',
  description: 'Verify one feature on iOS, Android or both in parallel with independent device-verifier lanes',
  whenToUse: 'After a mobile change, to get a per-platform pass, fail, or unreachable verdict with evidence. Args: {feature, scenario, steps, expected, runId, platforms?, devices?}.',
  phases: [{ title: 'Verify', detail: 'one device-verifier lane per platform, in parallel' }],
}

const VERDICT = {
  type: 'object',
  required: ['platform', 'verdict', 'build', 'scenario', 'evidenceDir', 'checks'],
  properties: {
    platform: { type: 'string', enum: ['ios', 'android'] },
    verdict: { type: 'string', enum: ['pass', 'fail', 'unreachable'] },
    build: { type: 'string', description: 'branch and commit, or install time' },
    scenario: { type: 'string' },
    evidenceDir: { type: 'string' },
    checks: {
      type: 'array',
      items: {
        type: 'object',
        required: ['expectation', 'entryPoint', 'verdict', 'proof', 'artifacts'],
        properties: {
          expectation: { type: 'string' },
          entryPoint: { type: 'string' },
          verdict: { type: 'string', enum: ['pass', 'fail', 'unreachable'] },
          proof: { type: 'string', description: 'verbatim wait/is/get or curl output' },
          artifacts: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    repro: { type: 'string', description: 'exact steps and observed vs expected, for a fail' },
    missingPrecondition: { type: 'string', description: 'for unreachable' },
    routeTried: { type: 'string', description: 'for unreachable' },
    notes: { type: 'string' },
  },
}

const list = (v) => (Array.isArray(v) ? v : [v]).filter(Boolean)
const bullets = (v) => list(v).map((s) => `- ${s}`).join('\n')

const { feature, scenario = 'default', steps, expected, runId, platforms = ['ios', 'android'], devices = {} } = args || {}
if (!feature || !runId || !list(steps).length || !list(expected).length) {
  throw new Error('verify-devices needs args {feature, scenario, steps, expected, runId, platforms?, devices?}')
}

const PLATFORMS = [
  { id: 'ios', session: 'verify-ios', setup: '' },
  { id: 'android', session: 'verify-android', setup: ', after adb reverse tcp:8787 tcp:8787' },
].filter((p) => platforms.includes(p.id))
if (!PLATFORMS.length) throw new Error('verify-devices args.platforms must name ios, android or both')

const device = (p) => (devices[p.id] || "the device named in the project's verify skill, else the first booted simulator or emulator in `agent-device devices`") + p.setup + '. Pin it with --device when you open the session'

const brief = (p) => `Verify feature "${feature}" on ${p.id}.

Platform: ${p.id}. Device: ${device(p)}. Session: ${p.session}.
Mock scenario: ${scenario}. Another platform's lane may run at the same time against the same mock, so select the scenario through the app's launch argument. Never POST /__mock/scenario or /__mock/reset.
Evidence folder: .astack/runs/${runId}/${p.id}/

Steps:
${bullets(steps)}

Expected, each proved by wait/is/get or curl output:
${bullets(expected)}

Follow the project's verify skill and feature map if they exist. Return one check per expectation and entry point.`

const reconcile = (p, r) => {
  if (!r) {
    return { platform: p.id, verdict: 'unreachable', build: 'unknown', scenario, evidenceDir: `.astack/runs/${runId}/${p.id}/`, checks: [], notes: 'lane returned nothing' }
  }
  const unproven = !r.checks.length || r.checks.some((c) => c.verdict !== 'pass' || !c.proof.trim())
  if (r.verdict === 'pass' && unproven) {
    return { ...r, verdict: 'fail', notes: `pass claimed without proof for every check. ${r.notes || ''}`.trim() }
  }
  return r
}

phase('Verify')
log(`${feature}: scenario ${scenario}, run ${runId}, ${PLATFORMS.map((p) => p.id).join(' and ')}`)

const lanes = await parallel(PLATFORMS.map((p) => () =>
  agent(brief(p), { agentType: 'astack:device-verifier', schema: VERDICT, label: p.session, phase: 'Verify' })
    .then((r) => reconcile(p, r))))

const results = Object.fromEntries(PLATFORMS.map((p, i) => [p.id, lanes[i] || reconcile(p, null)]))
const verdicts = Object.values(results).map((r) => r.verdict)
const overall = verdicts.every((v) => v === 'pass') ? 'pass' : verdicts.includes('fail') ? 'fail' : 'unreachable'

log(PLATFORMS.map((p) => `${p.id} ${results[p.id].verdict}`).join(', '))
return { feature, scenario, runId, overall, ...results }
