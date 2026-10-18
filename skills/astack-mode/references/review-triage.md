# Review triage

For review-bot and security-review threads (Bugbot, CodeRabbit, Copilot review, Claude code review). Bots catch real bugs and also file noise. Assess each thread on its merits.

## Rubric

Classify every thread before acting.

- `fix`. A plausible correctness, security, privacy, data-loss, auth, billing, migration, idempotency, race or shipped-behavior issue. Fix it in the lowest owning PR, reply with the commit, resolve.
- `dismiss`. Matches a pattern below and the current code proves no change is needed. Reply with the concrete reason, resolve.
- `ask`. Novel, high-severity or ambiguous. Ask the human.

When in doubt, ask. When a claim is cheap to check, run the check before classifying.

## Never auto-dismiss

- Security, privacy, auth, billing, data retention and permission boundaries.
- High-severity findings.
- Migration, persisted schema, FFI contract, idempotency, concurrency and cross-platform behavior.
- A small fix that clearly reduces risk.

## Learned patterns

Add a pattern only after a real dismissal, in this shape. Promote `candidate` to `recurring` after several, to `strong` only when narrow and repeatedly verified.

```markdown
### <short name>

- Confidence: candidate | recurring | strong
- Skip when: <conditions that must hold>
- Do not skip when: <risk boundaries>
- Example signal: <phrases or code context>
- Source: <PR or comment URL>
```

No patterns yet.
