# Dogfood

**You own coverage and findings. Findings come from runtime behavior only. No source reads and no fixes.**

1. **Name the app, the platforms, and the build.** Read `agent-device help dogfood` once for the current report shape and evidence commands.
2. **Start astack-mock with the `default` scenario** per `skills/astack-mock/SKILL.md`.
3. **Explore both platforms in parallel.** Spawn one `astack:device-verifier` per platform in one message, each following `agent-device help dogfood` and `skills/control-mobile/SKILL.md`. The brief maps the navigation, then exercises primary flows, forms, permissions, keyboard, orientation, accessibility labels, and visible stalls.
4. **Repeat the state-dependent flows under `empty` and `error`.** Relaunch each app with `--relaunch` and the `MOCK_SCENARIO` launch argument per `skills/control-mobile/SKILL.md`. Never POST `/__mock/scenario` while both platforms share the mock. For offline, relaunch with `API_BASE_URL` set to `http://127.0.0.1:9`, which refuses connections. Then relaunch with the mock URL to test retry.
5. **Write each finding as you find it:** severity, category, repro commands, expected, actual, evidence path. Never delete evidence. Aim for five to ten well-evidenced findings. If none turn up, report the coverage and the residual risk, never "bug-free".
6. **Reconcile across platforms.** The same failure on both platforms points at the shared core or the contract first. Write the report to `.astack/runs/<id>/dogfood.md`. Each finding the user picks becomes its own run of `skills/astack-mode/playbooks/bug-fix.md`.

**Reply:** severity counts per platform, the top findings with evidence paths, the coverage and scenarios run, the residual risk, and the report path.
