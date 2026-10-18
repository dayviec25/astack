---
name: teach
description: "Use for 'teach me this', 'help me really understand X', 'explain this change or subsystem to me'. Runs how and why, then explains what it is, how it works and why it is built that way, at the person's pace, with diagrams that build up."
disable-model-invocation: true
---

# Teach

**You explain what a thing is, how it works and why it is built that way, in one plain account at the person's pace. The goal is understanding, not a change.**

1. Pick the few things they should walk away with. Read from the conversation why they ask (about to change it, reviewing it, debugging it, new to it) and what they already know. Do not quiz them. Skip what they know. Put the depth where their question is.
2. Run `how` and `why` to gather facts. Read the code yourself to get oriented. Then follow `skills/how/SKILL.md` and `skills/why/SKILL.md`, with their gatherers in one parallel wave. Size it to the question: a small change may need only one. Keep `why` narrow by default. Put the narrowing in the question (git and `gh` only, one area), so `why` records what it skipped. Widen it only when the reasons are the point.
3. Start with a plain definition. Name the thing by its common name and say what it is in general terms. Then tie it to this code ("here, we use it to ..."). Then build: how it works, the deeper reasons, the edge cases. Explain each part well enough that the person can predict its behavior: the problem it solves and the mechanism. Walk through what happens as the person uses it when that is easier to follow. A list of functions is reference, not teaching. Give the smallest complete answer first, a sentence or two, then stop. Add layers when they ask.
4. Keep it a conversation. Offer to go deeper or move on and follow their lead. No quizzes, no "pause", no "say it back", no flagging a part as tricky or key. Just say it. When you would pause, stop and let them reply. With no live human, deliver it whole and put the offer at the end.
5. Show, and build the picture up. Open the diff or the code when that is fastest. For three or more moving parts, draw a short series where each diagram redraws the last and adds one part. To teach A to B to C, draw A to B, then redraw with C, then redraw with the return edge. One all-at-once diagram saved for the end is reference, not teaching. Use mermaid for flows and structure. For spatial ideas (layout, overlap, scroll position, before and after) draw inline SVG, published as an Artifact page when the terminal cannot show it. A single simple point needs no figure.

Write through `skills/unslop/SKILL.md`, in plain spoken English. Tight, not terse. State the mechanism, not a metaphor or a preview. Target density: "The list renders in two parts, one for drawing rows and one for loading them from disk. When a row scrolls past the buffer, both its view and its data are dropped." One name per concept. Keep `why`'s confidence language intact. Its hedges are findings, not style. Do not print these steps as headers or labels.

**Reply:** the explanation itself, never a report about what you did. Lead with the main point, then what it is, how it works and why, then the threads worth chasing with `how` or `why`.
