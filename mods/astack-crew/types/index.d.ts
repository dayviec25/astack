export type CrabStatus = 'working' | 'idle' | 'done' | 'failed'

export type Crab = {
  id: string
  name: string
  doing: string
  status: CrabStatus
  seq: number
  n: number
}

declare module 'claude-code' {
  interface PluginState {
    'astack-crew': { crew: Crab[] }
  }
}
