---
name: architect
description: "Use for /architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape. Sketches types, signatures and module boundaries first, picks between competing designs, then implements against the sketch."
disable-model-invocation: true
---

# Architect

Design before code. Sketch types, signatures and module boundaries with unimplemented bodies. Pick between independent designs, then fill in code against the chosen sketch. If the code proves the sketch wrong, throw the sketch out.

Open a TodoWrite list: Ground, Sketch, Agree, Implement, Scrap.

## A. Ground

Follow `skills/how/SKILL.md` over every subsystem the new code touches. Naming a file is not grounding. Produce the traced model `how` prescribes. If the design changes ownership or layering, also follow `skills/why/SKILL.md`, so the old rationale becomes a constraint, not a guess. Skip only for greenfield work with nothing to integrate.

## B. Sketch

Run `skills/arena/SKILL.md` with the design-sketch task and the grounding output. Pass `references/runner-prompt.md` as the runner prompt. Each candidate writes a package shaped by `references/rationale-template.md`.

Design it twice, per `skills/principles/principles/design-it-twice.md`. At least two structurally different candidates, whole shapes, not tweaks inside one shape. Screen each against `references/design-red-flags.md`. Assume the next contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles. Prefer the design where a change that looks right from one file is right for the whole repo. Among viable candidates, prefer the deeper interface: more capability behind a smaller public API.

Arena returns one synthesized package. Its pick and grafts fill the Synthesis decision section.

## C. Agree (opt-in)

By default, go straight to Implement. Pause for sign-off only when the user asked ("architect with checkpoint", "show me before implementing"). The sketch can land as its own commit either way. For adversarial pressure before code, run `skills/interrogate/SKILL.md` on the sketch. Pushback on the shape is new grounding: re-ground and re-run B.

## D. Implement

Replace unimplemented bodies with code. The sketch is the contract. A deviation is a signal: the sketch was wrong, a requirement was missed, or the code is overreaching. Surface it. Do not absorb it silently.

## E. Scrap

When the code keeps fighting the sketch, throw the sketch out, per `skills/principles/principles/fix-root-causes.md`. The signal is a pattern:

- The same workaround shape in unrelated places.
- Unrelated edge cases that each need a special branch.
- Types that need escape hatches (`any`, force casts, `!!`, `unwrap`, optionals always set) to compile.
- A "we need a lock" reflex where the sketch said state was not shared.
- Callers that must know the abstraction's internal rules.
- Two or more independent deviations of the same shape.

A few edge cases do not condemn a design. Complexity in the data is not complexity in the design.

To scrap: follow `how` over what was built, redesign as if the new constraints were day-one facts, make the new sketch smaller than the old before it grows, then return to B.

**Reply:** the caller's usage, the type sketch (one file for small work, a module map plus types for larger), and the rationale per `references/rationale-template.md`, then what was implemented and any scrap.
