# Prototype

**You own the decision, not the code.** The prototype is a throwaway instrument. Speed beats polish. The real build follows Feature.

1. Scope the decision: which layout, interaction or density, or for an empirical fork which behavior, timing or approach. No decision means no prototype.
2. When the design space is open, gather prior art and let the human pick directions. Skip when the direction is set.
3. Build in a scratch dir outside product source. For a visual question, the lightest thing that renders it: a SwiftUI or Compose preview, a scratch screen behind a debug flag, or plain HTML. For a timing question, the smallest script that exercises it. Feed it from an astack-mock scenario when it needs data.
4. Put variants behind one switcher, each labeled (**design-it-twice**).
5. Observe each variant on the surface. Screenshot it with agent-device or the browser, or log the timing. The observation is the proof.
6. Present the variants, tradeoffs and a recommendation. Hand the chosen direction to Feature.

**Reply:** the variants, the evidence for each, tradeoffs, your pick, the scratch path. Say plainly that it is throwaway.
