# Epistemics

Code does not carry its own motive. You can read what it does. Why it exists lives in commits, PRs, tickets, docs and chat, all partial and sometimes missing. A confident guess misleads the user, who will act on it.

## Tiers

Every claim sits in one tier. The tier decides the section and the phrasing.

1. **Direct.** An author wrote the reason down. A PR body saying "fixes pagination past 1000 items", a ticket citing a customer requirement, a comment saying "clamp to 100 because upstream rejects more". Phrase plainly: "This exists because X." Cite it.
2. **Supported.** Several indirect signals converge. A PR titled "improve performance", a `perf` label, and neighboring commits on the same hot path. Phrase: "The evidence points strongly to X: [items]." Cite each.
3. **Inferred.** A reasonable reading with no explicit support. Show the chain: "Given A and B, C seems likely because D." Hedge.
4. **Speculative.** Plausible, thin, and other stories fit as well. Phrase: "One possibility is X, but we found no direct evidence." Goes under Competing hypotheses.
5. **Unknown.** You looked and could not find out. Say exactly what was searched: "Searched issues for A and B, read the 6 PRs touching this file since 2024, grepped for the constant. None gave a reason."

## Phrasing

These words claim Direct or Supported confidence. Put a citation next to them or do not use them: "because", "the reason is", "was designed to", "fixes", "solves", "the team decided".

Hedges for inferences: "appears to", "likely", "suggests", "is consistent with", "one reading is", "may have been".

Never: "obviously", "clearly", "of course", "just", "I think". Write "the evidence suggests".

## Traps

- **Rationalizing.** Do not assume the author did the right thing and work backward. A pattern repeated across the codebase may be copy-paste, not intent.
- **Absence.** No one mentioning a concern is not evidence the concern did not exist.
- **Sycophancy.** A question like "I assume it's for performance?" is a candidate to test, not a conclusion to confirm. Check it like any other hypothesis.
- **Code as evidence of intent.** A function name or style shows mechanics, not motive.
- **Tidy stories.** When two sources disagree, show both with citations. Do not pick the neater one.

## Gaps

An honest "we don't know" is a valuable answer. It tells the user the reason is not in the obvious places and who to ask. Name each gap: the question, the sources searched, the queries run, what came back.

## Calibration check

Before finalizing:

1. Every Direct or Supported claim has a citation. If not, move it down a tier.
2. Phrasing matches the tier.
3. No claim cites the code as evidence for its own intent.
4. A "What we don't know" section exists. If it is empty, be suspicious.
