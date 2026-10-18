---
name: blast-radius
description: "Use for 'blast radius of X', 'what could this break', or a small diff you don't trust. Finds breakage beyond the diff, including FFI, WASM, schema, mock contract, deep link and lifecycle boundaries, and proves the one fact it is safe because of by running real code."
disable-model-invocation: true
---

# Blast radius

`how` says what code does. `why` says why. Blast radius says what it breaks somewhere else.

Listing callers is not the job. Grep does that in a second. The job is the breakage grep will not show you. A writeup that sounds right is worthless, because it reads as convincing whether or not it is true. Find the one or two facts the change depends on and prove them.

## Proof ladder

Push each load-bearing fact as far down as is cheap, and say where it stopped.

1. You said so. Worthless alone.
2. You pointed at the line: a real `file:line`, or the library source at the pinned version.
3. You walked the bad case step by step and showed it cannot reach.
4. You ran it: a throwaway script that calls the real code and fails loud if you are wrong.
5. You reproduced it in the running app: agent-device against astack-mock, per `skills/control-mobile/SKILL.md`, or the real web or CLI surface.

Step 4 is a scratch script, not a test file. Delete it or leave it in the scratchpad.

## Steps

1. Read the change: the diff, the symbols it adds, changes and deletes, and the behavior the diff does not spell out. Pull the PR and commits as in `skills/why/SKILL.md` step 2.
2. Find the one fact it is safe because of, such as "this only drops cache entries that are already dead". If it holds, most risks clear at once. Spend your time here.
3. Look where grep stops. Fan out gatherers per `skills/astack-mode/references/fan-out.md` when the change is wide, one boundary each:
   - Library source at the pinned version, and local patches.
   - Timing: main thread vs background, coroutine and actor hops, teardown, React or Compose recomposition.
   - Bytes another reader parses: API JSON, `mock/openapi.yaml` and scenario routes, DB columns and migrations, persisted files.
   - The Rust FFI surface: UniFFI types and generated Swift and Kotlin bindings, the WASM ABI and its JS glue.
   - Deep link and push payloads, which ship to installed old versions.
   - Process death, backgrounding and state restoration on iOS and Android.
   - Feature flags, and code three hops downstream.
4. Rate each risk honestly: real chance, real cost. Keep confirmed risks apart from cleared ones. Cite real `file:line`. A search that finds nothing is an answer. Never invent a caller or an API.
5. Prove the one fact. Run the script or the device repro and paste what happened.
6. For a big or cross-platform change, run `skills/arena/SKILL.md` with the blast-radius question as the task, so independent seats catch different bugs.

## Hand back

- **What it does.** Including the non-obvious part.
- **The one fact.** Stated, the ladder step it reached, the proof. Unproven if you could not prove it.
- **Risks.** How it breaks, `file:line`, likelihood and cost, how to check. Paste proof for the ones that matter.
- **Cleared.** What you checked and why it is fine.
- **Before you merge.** The cheapest repro that would catch the real bug, including the script or device steps.

Write it through `skills/unslop/SKILL.md`. Strip anything private before it goes public.

**Reply:** the writeup above, with the one safety fact proven or marked unproven.
