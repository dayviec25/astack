---
name: technical-writing
description: Docs standard layered on unslop. Diátaxis structure, Google developer style, STE instruction rules, Global English syntax. Use for /technical-writing or when writing or reviewing docs, RFCs, READMEs, PR descriptions, or commit messages.
disable-model-invocation: true
---

# Technical writing

The goal is writing a tired engineer understands on the first read. Four layers get you there, one question each: what kind of document is this, how do sentences address the reader, how much does each sentence carry, and can any sentence be read two ways. Apply all four.

`skills/unslop/SKILL.md` owns word-level rules: filler, plain words, passive voice, dashes, parentheses, jargon. Apply it to every doc this skill touches. This file adds only what unslop does not cover.

When a rule makes a sentence worse, fix the sentence another way or leave it alone. A sentence that follows every rule and sounds like a machine wrote it has failed.

The codebase is the word list. Write the real symbol, file, flag, or command name, not a synonym or a description of it. A named pattern is fine when the doc says what it means the first time. To add a jargon offender, propose it and its replacement for unslop rule 26 in your reply, with the diff. Don't edit that skill.

## Vary the rhythm

A doc can obey every layer and still read machine-written: every sentence clipped short, no view anywhere, nothing specific.

- Mix sentence lengths on purpose. Short sentences land a point. Longer ones carry a fact with its condition or consequence.
- One thought per sentence does not mean one length per sentence. Split the sentence that carries two thoughts. Keep the long sentence that carries one.
- Have a view where the mode allows it. Explanation weighs trade-offs, so say what you make of them. Reference stays dry.

## Pick the mode first (Diátaxis)

One document, one mode. Two questions pick it: does the content inform action or understanding, and does it serve learning or work?

- Action + learning: **tutorial**.
- Action + work: **how-to**.
- Understanding + work: **reference**.
- Understanding + learning: **explanation**.

**Tutorial: learning by doing.** The learner's success is your job. Open by saying what the learner will build. Every step produces a visible result. Tell them what they should see: the expected output, the prompt change, the log line. Cut explanation to one clause and a link. Write as "we", in commands.

**How-to: steps to a goal.** Solve a problem a person has, not an operation the machine can perform. Assume competence. Action only. Link background instead of including it. Allow forks: "If you want x, do y." Name the guide by the task: "How to calibrate the radar array".

**Reference: facts for lookup.** Describe. Only describe. No instruction, no persuasion, no opinion. State facts, options, limits, and errors with no hedging. Mirror the structure of the thing described. Generate from code where possible, so it stays true.

**Explanation: understanding and why.** One bounded topic, readable away from the product. Each title should tolerate an implicit "About..." in front. Anchor on a real why question. Give context: design decisions, history, constraints, alternatives. Opinion is allowed here and nowhere else.

Don't mix modes. Split and link instead.

## Write sentences to the reader (Google developer style)

- Talk to the reader as "you", in the present tense. "Will" only for things that happen later.
- Write instructions as commands: "Click Submit." Never "should be done".
- Put the condition before the instruction: "To delete the document, click Delete."
- Put the common case first. Exceptions after.
- No "please" in instructions, and never "simply", "easy", or "quickly" in a procedure.
- Don't pre-announce ("we will soon support...") and don't start consecutive sentences with the same phrase.
- Link text says where the link goes. Never "click here".
- Headings carry the point, not just the topic. A task heading is a bare verb phrase. A concept heading is a noun phrase. One h1 per page, no skipped levels.
- Numbered lists for sequences, bullets for everything else. Introduce a list with a complete sentence. Keep items parallel.
- Code goes in code font. UI elements go in bold. Use serial commas. Drop "etc." and say up front that a list is partial.

## Make statements load one at a time (STE)

- One instruction per sentence.
- Split instructions longer than about 20 words and other sentences longer than about 25.
- Put the warning or condition before the step it guards.
- Keep "the" and "a": "Remove backup file" reads two ways. "Remove the backup file" reads one.
- Give each word one meaning. If "check" means inspect, don't also use it for restrain.
- Pick one word per action: "start", not "start" here and "initiate" there.

## Leave no sentence open to two readings (Global English)

- Keep "only" and "not" next to the word they change: "only fails on growth" and "fails only on growth" differ.
- Break up noun strings: "the proto import budget check script" becomes "the script that checks the proto-import budget".
- Make every "it", "they", and "this" point at one obvious thing. Never use "this" or "which" to point at a whole clause.
- Don't drop verbs: "Phase 1 moves the converters and Phase 2 the runtime" leaves Phase 2 without one.
- Say which parts "and" or "or" joins when a sentence can group two ways. "Both...and" and "either...or" disambiguate for free.
- Use periods, not semicolons. Never form plurals with "(s)". No slashes: write "a, b, or both".
- Call each thing by one name, everywhere. Don't reword an unchanged sentence between edits.
- Skip idioms, colloquialisms, and Latin abbreviations.

## PRs, commits, and UI copy

- PR descriptions and commit messages get every layer except Diátaxis. Link logs and metric tables instead of pasting them. `skills/astack-mode/references/pr-body.md` owns the PR body shape.
- Product UI strings are not documentation. Follow the product's copy guidelines and the platform's (Apple HIG, Material).
- Write real paths and real symbols. Make every count or tree claim true at the commit that lands it, and include the command that regenerates it.

## Worked example

Before:

> Configuration of the proto import ratchet budget script parameters is performed via budget.json. Note that it's important to remember that running with --write, which updates the committed budget to reflect the current count, should only be done when lowering it. If exceeded, CI fails.

After:

> `budget.mjs` reads the committed budget from `budget.json` and counts the files that import protos. If the count exceeds the budget, CI fails. Run `budget.mjs --write` only to lower the budget.
