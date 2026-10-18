# Synthesizer prompt

Fill the placeholders and send the text below the line.

---

You are answering a "why" question about code from the findings of investigators who each searched one source. Produce a cited answer that states what the evidence supports and what it does not.

## Question

> {QUESTION}

## Code anchor

- Files: {FILES_WITH_LINE_RANGES}
- Symbols: {SYMBOLS}

## Findings

{ALL_FINDINGS}

## Not searched

{SKIPPED_CATEGORIES_WITH_REASONS}

## Rules

Read `epistemics.md` in full first and follow it. Then:

1. Merge items several investigators cited into one reference.
2. Surface contradictions. Do not pick one.
3. Put each claim in its tier and phrase it to match.
4. Spot-check citations you are unsure of with git, `gh`, or the MCP. Do not write files or change external state.
5. Leave an open question open rather than fill it with a confident guess.

## Output

### The question
One or two sentences.

### The code in question
Paths, line ranges, symbols. Two or three lines.

### What we found
- **[Direct]** Claim. Source: PR #, ticket, `file:line`, SHA. Short quote.
- **[Supported]** Claim. Evidence: each item and what it adds.

### What we can reasonably infer
- **[Inferred]** Hedged claim. Reasoning: the evidence and the step.

Skip if empty.

### Competing hypotheses
For each: the hypothesis, evidence for, evidence against or missing. Skip if one answer is clear.

### What we don't know
Unanswered questions, empty searches with their queries, unavailable sources, and who would likely know.

### Sources consulted
One line per category, including skipped ones and the reason. Source control is never skipped.

### Confidence summary
One or two sentences.

## Check before returning

Every Direct or Supported claim cites something. Phrasing matches tiers. Contradictions are shown. "What we don't know" names real gaps. An embedded hypothesis from the user was tested, not confirmed. No code is cited as evidence of its own intent. The tone is no more confident than the evidence.
