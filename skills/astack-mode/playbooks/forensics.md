# Forensics

**You own the diagnosis. Measure, don't theorize from source.** The deliverable is a cited diagnosis. No fix unless asked.

1. Get the artifact.
   - **Live.** Capture the signal on the running app or process: agent-device perf and logs, an `xctrace` recording, a Perfetto or `simpleperf` trace, a heap dump, `/__mock/requests` for traffic. A real capture, not a guess.
   - **Handed over.** Identify the format and load it with its own tool. The artifact is a fixed dataset. Read it, don't rerun it.
2. Reduce it in a subagent. Dump samples, frames or nodes into sqlite, one row each, before you read. Keep only the reduced finding in the main thread.
3. Narrow to the cause. Find the frames that hold the most time and walk to the hot path. For a leak, follow the retainer chain to a root. For a hang, find the blocked thread and its wait reason.
4. Attribute to source: file, symbol and line. A frame with no symbols is not yet a diagnosis. Resolve them, or say the artifact lacks them.
5. Prove the mechanism. Live: add logging or a hotfix and watch it change. Handed over: diff against a paired capture. With neither, label the finding the strongest hypothesis the artifact supports.

**Reply:** the artifact and how it was captured, the reduced finding, the source location, how the mechanism was proved, artifact paths. Route to Bug fix or Perf once the cause is known.
