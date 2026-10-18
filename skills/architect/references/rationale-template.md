# Rationale template

One page that ships beside the sketch. Sentence-case headings. Replace each note with content.

## Problem

One paragraph. What we are doing, and what about the system makes the shape non-obvious. Name constraints from grounding: types to interoperate with, callers we cannot break, invariants that cross the boundary.

## Usage

Write this first. The quickstart a consumer reads, plus two or three real call sites: what they import, call and get back. Include each platform that calls it (Swift, Kotlin, TypeScript) when the core is shared. The types derive from this. When they disagree, fix the types.

## Shape

Data structures first, then how data flows through the signatures. The load-bearing decisions. Which invariants live in types, where validation happens, what the system deliberately does not do. Judge interface depth: what the public API hides, what it exposes, why it is no bigger. Cite the principle behind each decision by path, such as `skills/principles/principles/shape-the-data.md`. Do not restate it.

## Synthesis decision

Filled by arena: which candidate became the base and why, what came from each other candidate, what was rejected and why.

## Tradeoffs accepted

One bullet each: "we accept X in exchange for Y". Include anything a reader might mistake for an oversight.

## Alternatives considered

Required. At least one other whole shape and one line on why it lost, judged on interface depth. If constraints forced the answer, say "this was the only viable shape because ...". These are design alternatives, not the other arena candidates.

## Open questions and risks

Phrased as questions, so the human's answer resolves them.

## Next step

One sentence. The first thing to build.
