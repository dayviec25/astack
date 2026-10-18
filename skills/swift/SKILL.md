---
name: swift
description: Swift and SwiftUI rules for iOS 17+ and Swift 6. Observation, strict concurrency, typed navigation, GRDB, HIG and Liquid Glass, performance (signposts, lazy containers, image decoding), and the Mock build wiring. Use when reading, writing, or reviewing any .swift file or iOS UI.
---

# Swift

These rules apply the principles in `skills/principles/SKILL.md` (shape-the-data, performance-first, own-your-state) to Swift. Examples are in `references/patterns.md`.

The codebase comes first. In UIKit or `ObservableObject` code, small changes follow the local pattern. Use these rules for new screens and modules, or when the task is a migration. Don't refactor working code in passing.

## Architecture

| Rule | Summary |
|---|---|
| Layers | View → model (`@MainActor @Observable final class`) → repository protocol → data sources (GRDB, API client, Keychain). Views never call `URLSession` or the database. No pass-through use-case types. |
| Offline first | The local database is the source of truth. The UI observes it (`ValueObservation` or SQLiteData `@FetchAll`). The network only writes into it. |
| Feature modules | Local SwiftPM packages per feature, plus `Core` and `CoreFFI` when a Rust core exists. Features depend on core, never on each other. |
| Dependency injection | Through `init`, or `Environment` for app-wide services. One composition root. No singletons reached from views. |
| Parse at the boundary | Decode into DTOs generated from the OpenAPI spec (swift-openapi-generator) in the data layer, then map to domain types. Views see domain types only. |
| Rust core | Only behind `skills/rust-core/SKILL.md`. Call it coarsely from a background executor, never per row. |

## State and data flow

| Rule | Summary |
|---|---|
| Observation | `@Observable` only. Owned: `@State private var model`. Passed in: `let`, or `@Bindable` for bindings. No `ObservableObject`, `@Published`, `@StateObject`, `@ObservedObject` in new code. |
| Screen state is one enum | `loading`, `loaded(Content)`, `empty`, `failed(AppError)`. Switch exhaustively in `body`. No boolean bags. The verifier's state coverage maps onto these cases. |
| One owner per state | Pass `Binding` or `@Bindable` down, events up through closures. Never copy state into a second `@State`. |
| Environment | `@Entry` for custom keys. |
| Identity | `ForEach` and `List` use stable `Identifiable` IDs. Never `\.self` on mutable values or indices. |

## Concurrency

| Rule | Summary |
|---|---|
| Defaults | Swift 6 language mode, complete checking, approachable concurrency, default actor isolation `MainActor` (`.defaultIsolation(MainActor.self)` in packages). |
| Off main | Heavy work goes in `@concurrent` functions or an actor. Never in `body` or `init`. |
| View lifetime | Load with `.task` or `.task(id:)`. No unstructured task spawned from `onAppear`. |
| async/await only | No Combine, GCD, or completion handlers in new code. Wrap a legacy callback once with `withCheckedThrowingContinuation`. |
| Shared mutable state | Behind an `actor`. No `@unchecked Sendable` without a written reason. |
| Cancellation | `CancellationError` is normal, not an error state. Check it in long loops. |

## Navigation

| Rule | Summary |
|---|---|
| Typed routes | `NavigationStack(path:)` with an enum `Route` and `.navigationDestination(for:)`. No `NavigationView`. |
| Deep links | One `Route(url:)` parser behind `.onOpenURL`. Every deep link goes through it. |
| Sheets | `.sheet(item:)` with an `Identifiable` enum. |
| Tabs | `TabView` with the `Tab` API. One `NavigationStack` per tab. |

## Views

| Rule | Summary |
|---|---|
| Small structs | Extract subviews into structs, not computed properties. |
| Pure body | No side effects, formatting, allocation, or object creation in `body`. |
| No `AnyView` | Use `@ViewBuilder`, `Group`, or generics. |
| Styles for reuse | `ButtonStyle`, `LabelStyle`, `ViewModifier`. |
| Previews per state | One `#Preview` per screen-state case with a fake repository. A screen with no error-state preview isn't designed. |

## Performance

| Rule | Summary |
|---|---|
| Narrow observation | A view re-renders when any property it reads changes. Pass child views the values they show, not the whole model. Split a model whose unrelated properties change at different rates. |
| Lazy containers | `List`, `LazyVStack`, `LazyVGrid` for long or unbounded content, with stable IDs. `ScrollView` + `VStack` only for short fixed content. |
| Images off main | Decode and downsample off the main actor (`byPreparingThumbnail(ofSize:)`) at display size. Never decode full-size images in a list cell. |
| Cheap cells | No date or number formatter creation, sorting, or filtering per cell. Precompute in the model. |
| Named spans | `OSSignposter` intervals around launch phases and hot paths (`feed.firstRender`). They make the number machine-readable for `skills/benchmark/SKILL.md`. |
| Database | GRDB 7 or SQLiteData. Index every column you filter or sort on. Read the query plan for a slow screen. WAL on. |
| Measure release | Numbers come from a release build. `Self._printChanges()` only while debugging, never committed. |

## Design (HIG)

| Rule | Summary |
|---|---|
| System first | `List`, `Form`, toolbars, `Menu`, `.searchable`, `ContentUnavailableView` before custom components. |
| Liquid Glass (iOS 26) | Standard bars and sheets adopt glass. Don't paint behind them. `.glassEffect()` only for custom floating controls, sparingly. |
| Type and color | Text styles with Dynamic Type, semantic and asset colors with dark variants. No fixed sizes or raw RGB. |
| Layout | Safe areas, size classes, 44×44 pt targets. |
| Motion | `.animation(_:value:)` scoped to the value. Honor Reduce Motion. Haptics via `.sensoryFeedback`. |
| Accessibility | `.accessibilityLabel` on icon-only controls. Reading order matches VoiceOver order. |
| Verification IDs | Every control an agent drives gets `.accessibilityIdentifier`, named per `skills/control-mobile/SKILL.md`. |

## Errors, logging, storage

| Rule | Summary |
|---|---|
| Typed errors | `enum AppError: Error` with user-facing cases, mapped at the boundary. |
| No crash operators | No `!`, `try!`, or `as!` outside previews. |
| Logging | `os.Logger` with subsystem and category. No `print`. |
| Storage | GRDB for structured data, Keychain for secrets, `@AppStorage` for small preferences. |

## Mock wiring

The app reaches astack-mock (`skills/astack-mock/SKILL.md`) through the boundary it already has: the base URL.

- Duplicate Debug as a `Mock` build configuration and a matching scheme, assign `templates/ios/Mock.xcconfig`, and add `APIBaseURL = $(API_BASE_URL)` to Info.plist. Release never contains the mock URL.
- Copy `templates/ios/MockConfig.swift`. Launch arguments `-API_BASE_URL` and `-MOCK_SCENARIO` land in `UserDefaults` with no parsing code. The composition root passes the base URL to the API client. Nothing else changes.
- In the Mock configuration only, the URL session adds `X-Mock-Scenario` when a scenario is set, and Info.plist sets `NSAppTransportSecurity > NSAllowsLocalNetworking = YES`. Never `NSAllowsArbitraryLoads`. The simulator reaches `127.0.0.1` directly.
- Log each request with `os.Logger` in Mock builds so `agent-device network dump` can see it.
