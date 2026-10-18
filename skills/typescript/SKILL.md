---
name: typescript
description: TypeScript rules for types, narrowing and boundaries. Use when reading, writing or reviewing any .ts or .tsx file.
---

# TypeScript

Apply `skills/principles/principles/shape-the-data.md` first. This file holds only the TypeScript syntax for it. Examples for each row are in `references/patterns.md`.

| Rule | Do |
|---|---|
| Discriminated unions | Model variants with one literal discriminant (`kind`). No bag of optional fields. |
| Branded types | Brand primitives with `& { readonly __brand: "X" }`. Validate once at the boundary. |
| Constructive modeling | Build the shape so the illegal value cannot exist: `[T, ...T[]]` for non-empty, `[T, T][]` for pairs, start plus duration for a range. |
| Simplest total type | Keep `T[]` while every operation stays total. Strengthen only where the loose type forces `!`, a cast or a "should never happen" throw. |
| `unknown` over `any` | External data is `unknown` until parsed. |
| Schemas before guards | Use the repo's schema library and infer the type from it (`z.infer`). Do not add a schema dependency for one guard. |
| No `as` | Cast only after validation. Prefer `satisfies`, which checks without widening literals. |
| Narrowing order | Discriminant switch, then `in`, then `typeof` or `instanceof`, then a type guard, then `as`. |
| Honest guards | A guard named `isX` or `hasX` must check the whole claim. A lying guard is worse than `as`. |
| Exhaustiveness | `const _exhaustive: never = x;` in every default arm. |
| Generated types | Derive from OpenAPI, proto or SQL codegen with `Pick`, `Omit`, `ReturnType`, `Awaited`. Never redeclare a generated shape. |
| Object args | Pass one object, not positional args, except on hot paths such as per-frame render or parsers. |
| Logging | Structured logger with an id to debug from. No `console.log` in shipped code. |
| Verification | Prove behavior in a running build per `skills/astack-mode/SKILL.md`. Point the app at `skills/astack-mock/SKILL.md` instead of mocking modules. |
