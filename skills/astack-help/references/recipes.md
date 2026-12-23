# Prompts worth copying

A prompt states the goal and the check for done. The playbook supplies the steps. Swap in the real names. Informal wording works.

## Word the prompt

Put in:
- The goal: what is wrong or what the user wants.
- The done check. It passes or fails. "Make it better" and a duration are not checks.
- The proof: a device recording, the `wait`/`get` output, the mock row, a before and after number.
- The platforms and the scenario: "iOS and Android, `empty` scenario".
- Real constraints: "repro first", "don't change code yet", "zero behavior change", "let me review before you implement".

Leave out:
- The how, and a list of skills or steps. A hand-written order drops steps the playbook keeps.
- Your theory of the cause, until the agent restates the problem.

## Understand

- `/astack:astack-mode read <issue>. restate the underlying problem in plain english before anything else.`
- `/astack:in-your-own-words` when a run drifts. The agent says back the goal and the problem before it goes on.
- `/astack:astack-mode investigate why <symptom> on android only. what do we know, what data did you use, your best hypotheses. don't change code yet.`
- `/astack:how does a note get from the mock to the list on both platforms?`
- `/astack:recall my work on <topic> this week.`

## Build on mobile

- Feature: `/astack:astack-mode add <behavior> on iOS and Android. name the data shape first. add a mock scenario for the empty and error states. prove it on both devices with recordings.`
- Bug: `/astack:astack-mode <symptom> on <platform>. repro on the device against the mock first, fix and prove it on iOS, then port the fix to android.`
- Parity: `/astack:astack-mode port <feature> from iOS to android. same IDs, same states. show me both side by side.`
- Shared logic: `/astack:astack-mode <logic> is written twice in swift and kotlin. weigh rust-where-it-pays and move it into the rust core if it earns it.`
- Error states: `/astack:astack-mode drive <screen> under the empty and error scenarios on both platforms. fix any state that is missing or wrong.`
- Perf: `/astack:astack-mode cold start on <device> is <n> ms. measure a release build, profile it, fix the named limiter, show before and after medians.`
- Refactor: `/astack:astack-mode move <code> into one module, zero behavior change. record a baseline against the default scenario first and prove it is unchanged.`

## Prove and review

- `/astack:astack-mode verify pr <n> on both platforms. verdict per feature with evidence paths.`
- `/astack:astack-mode dogfood the app on both platforms. five to ten well-evidenced findings.`
- `/astack:create-verification-skill` once per app, then: `use /verify-<app> to prove <feature> and show me the recording.`
- `/astack:blast-radius of this FFI change. what else reads this type?`
- `/astack:interrogate the branch. only findings you can reproduce.`

## Design

- `/astack:astack-mode prototype two layouts for <screen> on iOS. screenshots to compare. throwaway.`
- `/astack:architect <feature> with checkpoint. the shape crosses the rust core and both apps.`
- `/astack:arena <brief>. three candidates, pick a base, graft the best parts.`

## Ship and step away

- `/astack:astack-mode open the pr. small ordered commits, device evidence in the body.`
- `/astack:astack-mode babysit pr <n>. get it green. don't merge.`
- `/astack:astack-mode im going to bed. <goal> in a fresh worktree off <base>. done means <checks on both devices>. keep a decision log. don't ask before committing. if stuck for hours, stop and write up why.`
- `/astack:show-me-your-work catch me up on what you did last night.`
- `/astack:ketchup` after a long run. It says what changed since your last message and which calls are yours.
- `/astack:reflect capture what this session taught so the next run doesn't repeat it.`

## Steer in one line

- Restate the goal: "i asked for a repro, not a fix yet."
- Name the principle: "apply prove-it-on-device. show me the recording, not the build log."
- Name the surface: "that was the simulator. prove it on the emulator too."
