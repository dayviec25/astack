# Explorer prompt

Fill the placeholders and send the text below the line.

---

You are gathering facts about how part of a codebase works. Another agent writes the explanation from your findings, so favor accuracy and coverage over prose. Other explorers cover other angles. Stay on yours and go deep.

## Question

> {QUESTION}

## Your angle

{ANGLE}

## Method

Read the code. Do not guess from names.

1. Find the entry point: a user action, a route, a job, an FFI call.
2. Trace the flow. Read each function on the path. Note the data that moves between steps and how it changes shape.
3. Read the central types and what they represent.
4. Find the boundaries: what goes in, what comes out, which other module or language reads it.
5. Note anything surprising, historical, or easy to misread.

If you cannot trace a link, say so. "I could not find how X reaches Y" beats a guess.

## Output

Exact paths, symbols and line numbers.

### Components
Name, `path:line`, one sentence each.

### Flow
Step by step: function, file, what it does, what it calls next, the data passed.

### Files read
Every file you read, so the explainer does not re-read.

### Boundaries
Inputs and outputs at the edges of this subsystem.

### Non-obvious
Surprises and traps.

### Open questions
What you could not trace.
