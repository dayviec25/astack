---
name: how
description: "Use for 'how does X work', a walkthrough before changing code, or placement questions ('where should this live', 'which module owns this', 'is this the right layer'). Explains runtime flow and architecture. Use why for motivation."
disable-model-invocation: true
---

# How

Explain how a subsystem works at the level a senior engineer needs to start working in it. Enough for a mental model, not annotated source.

Follow `skills/astack-mode/references/fan-out.md` for roles, spawning and presenting.

1. Size it. If the scope is ambiguous, state your reading and go. The user can redirect.
   - Simple (one module, one function, a narrow question): one judgment-role agent explores and explains in one pass with `references/explainer-prompt.md`, findings section left out.
   - Complex (several files, a cross-platform flow, a full overview): 2 to 4 gatherers, each on one angle with `references/explorer-prompt.md`. Good angles split by seam: UI layer, shared core or FFI, network and mock contract, persistence.
   - When in doubt, take the simple path.
2. Complex only: when every explorer returns, one judgment-role agent writes the explanation from `references/explainer-prompt.md` with all findings pasted in.
3. Present it.

**Reply:** the explanation, in the sections the explainer prompt defines, dropping any that do not apply.
