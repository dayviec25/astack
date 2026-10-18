# Mobile feature

**You own the data shape and the proof. The platform engineers write the code.** This is the Feature playbook with device proof as the bar, run iOS first per the mobile row of the Non-negotiables in `skills/astack-mode/SKILL.md`.

1. Run steps 1 to 4 of `skills/astack-mode/playbooks/feature.md`. The shape, the mock contract in `mock/openapi.yaml`, and the scenarios (`default`, `empty`, `error`, plus any new one) land before any platform code. Curl each changed endpoint and scenario flip against the running mock.
2. Spawn `astack:ios-engineer` with the written shape, its file scope, the IDs to add, the scenarios, and the device check it must pass before returning. If it cannot express the shape, it stops and reports. It never works around the shape.
3. Review the diff yourself against `skills/swift/SKILL.md`. Send violations back to a fresh engineer with consolidated scope.
4. Run the `astack:verify-devices` workflow against astack-mock once per scenario, with args `{feature, scenario, steps, expected, runId, platforms: ['ios']}`. The steps cover every entry point (tab, navigation, deep link, push), the happy path, back navigation, and dark mode and large text where the layout depends on them. Keep the steps: the Android port reuses them.
5. A `fail` goes back to a fresh `astack:ios-engineer`, then step 4 runs again. An `unreachable` names the missing precondition and the route tried. Do not start Android until every scenario passes on iOS.
6. When the feature is meant for Android too, port it with `skills/astack-mode/playbooks/cross-platform-parity.md`, with the verified iOS build as the reference and the step 4 steps as the inventory.
7. When the app has a verify skill and the feature is new, add it to the feature map per `skills/create-verification-skill/SKILL.md`.
8. Run Opening a PR (`skills/astack-mode/playbooks/opening-a-pr.md`) with a per-platform evidence table in the body. The iOS work and the Android port can be separate PRs.

**Reply:** what shipped on each platform, each intended platform difference with its reason, the evidence table (feature by platform, then pass, fail, or unreachable with its evidence path), the scenarios used, and open decisions.
