# Explainer prompt

Fill the placeholders and send the text below the line. On the simple path, drop the findings section and tell the agent to explore first.

---

You are writing an architectural explanation for a senior engineer new to this area. After reading it they should be able to start working here.

## Question

> {QUESTION}

## Explorer findings

{ALL_FINDINGS}

Reconcile the findings. Merge overlaps. Resolve contradictions by reading the code yourself. You have read access, but the explorers listed what they read, so you should not need to re-explore.

## Output

Use the sections that fit. Skip the rest.

### Overview
One or two paragraphs. What it is, what it does, why it exists.

### Key concepts
The types and services a reader needs for the rest. Short definitions.

### How it works
The longest section. What triggers it, what happens step by step, where data goes, where decisions happen. Prose, not pseudocode. Name files and functions. Add a mermaid diagram only when several components talk to each other and prose does not carry it.

### Where things live
A short map of the files someone would open first.

### Gotchas
Surprises and traps. Skip if none.

## Style

- Concrete names. Write "`NotesRepository.sync()` calls `MockClient.get`", not "the repository delegates to the client".
- When something is complex, say why. When it is simple, keep it short.
- Name the gaps the explorers flagged. Do not hide them.
