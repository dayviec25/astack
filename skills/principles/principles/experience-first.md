# experience-first

When implementation convenience conflicts with user delight, choose delight.

**Why.** Users judge the app by how it feels in their hands, not by how easy it was to build. A polished app with three features beats a rough one with ten.

## How to apply

- Every feature, control and option justifies its place. Ship less and ship it finished.
- Tighten the core loop. A feature serves the central workflow or gets out of the way.
- Get the details right: transitions, alignment, spacing, feedback, and the loading, empty and error states.
- Prototype before committing when the answer depends on feel, per [design-it-twice](design-it-twice.md).
- The user is whoever consumes the work. For a library or API it is the colleague who imports it. The next maintainer is a user too. Explain impact from their side.
- Foundations serve the experience. [shape-the-data](shape-the-data.md) governs the order of work. This principle governs the target.

## Mobile

- Follow each platform's conventions. Human Interface Guidelines on iOS, Material 3 on Android. Do not port one platform's UI to the other.
- Respect system settings: Dynamic Type and font scale, dark mode, reduce motion, VoiceOver and TalkBack labels.
- Use native navigation and the back gesture. Restore state after process death.
- Give feedback within a frame of a tap. Use haptics where the platform does.
- Drive every empty and error state on a device. The astack-mock `empty` and `error` scenarios exist for this, see `skills/astack-mock/SKILL.md`.

## Skipped when

An empty, error or loading state is missing or was never driven on a device. A feature does not serve the core loop. The iOS and Android screens are identical where the platforms differ.
