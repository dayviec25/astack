import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Crab, CrabStatus } from '../types'

const PANE = 'astack-crew'
const LEAD = 'lead'
const MAX = 16
const CARD = 18
const crew = atom({ plugin: 'astack-crew', key: 'crew' } as const, [])

const COLORS = ['#D97757', '#6CB6FF', '#7EE787', '#D2A8FF', '#FFA657', '#56D4DD', '#F778BA', '#E5C07B', '#FF7B72', '#A5D6FF']
const EYES = ['o o', '^ ^', '• •', '° °', '◕ ◕', '0 0', '@ @', '¬ ¬', '* *', 'ò ó']

const base = (path: unknown) => String(path ?? '').split('/').pop() ?? ''
const short = (name: unknown, fallback: string) => String(name ?? fallback).replace(/^astack(-gtm)?:/, '')

const summarize = (tool: string, args: Record<string, unknown>) => {
  switch (tool) {
    case 'Bash':
      return String(args.description ?? args.command ?? 'shell')
    case 'Read':
      return `reading ${base(args.file_path)}`
    case 'Edit':
    case 'MultiEdit':
      return `editing ${base(args.file_path)}`
    case 'Write':
      return `writing ${base(args.file_path)}`
    case 'Grep':
      return `searching ${String(args.pattern ?? '')}`
    case 'Glob':
      return `finding ${String(args.pattern ?? '')}`
    case 'Agent':
      return `spawning ${short(args.subagent_type, 'agent')}`
    case 'Workflow':
      return `running ${short(args.name, 'a workflow')}`
    case 'Skill':
      return `using ${short(args.skill, 'a skill')}`
    case 'SendMessage':
      return `messaging ${String(args.to ?? 'an agent')}`
    case 'AskUserQuestion':
      return 'asking you'
    case 'WebFetch':
    case 'WebSearch':
      return 'reading the web'
    case 'TodoWrite':
      return 'planning'
    default:
      return tool.replace(/^mcp__[^_]+__/, '')
  }
}

const upsert = (list: Crab[], id: string, patch: Partial<Crab>, name = 'agent'): Crab[] => {
  const hit = list.find(c => c.id === id)
  if (hit) return list.map(c => (c.id === id ? { ...c, ...patch, seq: c.seq + 1 } : c))
  const n = list.reduce((m, c) => Math.max(m, c.n + 1), 0)
  const next = [...list, { id, name, doing: 'starting', status: 'working' as CrabStatus, seq: 0, n, ...patch }]
  if (next.length <= MAX) return next
  const drop = next.find(c => c.id !== LEAD && c.status !== 'working') ?? next.find(c => c.id !== LEAD)
  return next.filter(c => c !== drop)
}

const CrabCard = ({ crab, Box, Text }: { crab: Crab; Box: any; Text: any }) => {
  const color = crab.id === LEAD ? COLORS[0] : COLORS[1 + (crab.n % (COLORS.length - 1))]
  const faded = crab.status === 'done' || crab.status === 'idle'
  const eyes = crab.status === 'done' ? '- -' : crab.status === 'failed' ? 'x x' : EYES[crab.n % EYES.length]
  const claw = crab.status === 'working' && crab.seq % 2 ? '(/\\)' : '(\\/)'
  return (
    <Box flexDirection="column" width={CARD} marginBottom={1}>
      <Text color={color} dimColor={faded}>{crab.id === LEAD ? '     ♛' : ' '}</Text>
      <Text color={color} dimColor={faded}>{`${claw}   ${claw}`}</Text>
      <Text color={color} dimColor={faded}>{`  \\(${eyes})/`}</Text>
      <Text color={color} dimColor={faded}>{'  /(___)\\'}</Text>
      <Text bold dimColor={faded} wrap="truncate-end">{crab.name}</Text>
      <Text dimColor wrap="truncate-end">{crab.status === 'working' ? crab.doing : crab.status}</Text>
    </Box>
  )
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'crew', description: 'Show the astack crew: the lead and every subagent as Claude crabs' })
    await update($, crew, list => upsert(list, LEAD, { status: 'idle', doing: 'waiting for you' }, 'lead'))
    if (e.isInteractive) void $.ui.open({ id: PANE, title: 'astack crew' })
    return next(e)
  })

  on('command.run', { command: 'crew' }, async $ => {
    await $.ui.open({ id: PANE, title: 'astack crew' })
    return { text: 'astack crew pane opened.' }
  })

  on('agent.spawn', async ($, e, next) => {
    const ran = await next(e)
    if (ran.agentId) {
      const name = short(e.subagentType, 'agent')
      await update($, crew, list => upsert(list, ran.agentId!, { name, status: 'working', doing: e.description || 'starting' }, name))
    }
    return ran
  })

  on('turn.start', async ($, e, next) => {
    await update($, crew, list => upsert(list, e.agentId ?? LEAD, { status: 'working', doing: 'thinking' }))
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const doing = summarize(e.tool, e as unknown as Record<string, unknown>)
    await update($, crew, list => upsert(list, e.agentId ?? LEAD, { status: 'working', doing }))
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const id = e.agentId ?? LEAD
    const status: CrabStatus = id === LEAD ? 'idle' : e.reason === 'error' || e.reason === 'refusal' ? 'failed' : 'done'
    await update($, crew, list => upsert(list, id, { status, doing: id === LEAD ? 'waiting for you' : status }))
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, crew)
    const working = list.filter(c => c.status === 'working').length
    const done = list.filter(c => c.status === 'done').length
    return (
      <Box flexDirection="column">
        <Text dimColor>{`${list.length} crabs · ${working} working · ${done} done`}</Text>
        <Box flexDirection="row" flexWrap="wrap" columnGap={1} marginTop={1}>
          {list.map(crab => <CrabCard key={crab.id} crab={crab} Box={Box} Text={Text} />)}
        </Box>
      </Box>
    )
  })
}
