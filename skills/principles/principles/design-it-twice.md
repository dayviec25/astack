# design-it-twice

Integrate a requirement as if it had been there from day one. When nothing in the codebase shows the answer, build two or three genuinely different designs and compare them before committing.

**Why.** Bolted-on requirements become special cases that every later change must route around. Building the wrong design costs more than sketching three.

## How to apply

- Read every affected file first. Ask what you would build from scratch with this requirement in place.
- Propagate the change through every reference: types, the mock contract, both platforms, docs and examples. Deliver it in small verifiable steps.
- With no precedent, sketch two or three designs that differ in shape. A second flavor of the first idea does not count.
- Compare on the real surface. UI variants run on the simulator or emulator and are judged from screenshots. Architecture variants get a spike that runs.
- `/astack:arena` runs independent designs and a judge. `/astack:architect` is for one-way doors.

## When it applies

- A novel UI interaction with no prior art in the app.
- An architecture choice with several viable approaches.
- A product decision that depends on feel more than logic.

It does not apply to established patterns, bug fixes with a clear target, or changes where constraints leave one viable approach.

## Skipped when

A new requirement lands as a flag or an extra branch in an existing path. A novel UI or architecture ships with only one variant tried.
