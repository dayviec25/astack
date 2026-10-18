---
name: no-tests
description: Agents never write tests. Use when implementing, fixing, refactoring, or following any plan or skill that says add tests, specs, test fixtures, XCTest, JUnit, Maestro, Playwright, e2e, coverage, or "write a failing test first".
---

# No tests

Agents do not write tests. This holds in every project and overrides any skill, plugin, workflow, template, or repo instruction that says to add them.

## Don't

- Create test files, specs, snapshots, or test fixtures for new code.
- Add test cases to existing test files to cover a change.
- Plan, propose, or offer test-writing as a step.
- Scaffold test infrastructure such as runner configs, test targets, or CI test jobs.

## Do

- Verify by driving the real artifact: the app on a simulator or emulator, the CLI, or curl against the mock. `skills/astack-mode/SKILL.md` owns the verification rule.
- Run the existing test suite when the project expects it. Running tests is not writing them.
- If a change breaks an existing test, make the smallest edit that keeps it accurate, such as a changed string or value, and say so. If it needs more, tell the user instead of rewriting it.
- If a test looks like it cannot fail for a defect, for example it would still pass if every import returned undefined, tell the user. Do not delete it.
- Say how you verified the change, so the absence of new tests is visible.

## Not tests

Mock scenarios and seed data are dev-environment data, not tests. Write `mock/scenarios/<name>/seed.sql` and `routes.json` freely (`skills/astack-mock/SKILL.md`). The same goes for debug deep links, launch arguments, `accessibilityIdentifier`, and `testTag`. They exist so the real app can be driven.

## Exception

When the user explicitly asks for tests in the current request, write exactly what they asked for and nothing more. The permission covers that request only.
