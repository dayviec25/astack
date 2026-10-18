---
name: android
description: Kotlin and Jetpack Compose rules. UDF, ViewModel and StateFlow, offline-first Room, Navigation 3, Metro or Hilt, Material 3, performance (Baseline Profiles, R8, stability, reportFullyDrawn), and mock buildType wiring. Use when reading, writing, or reviewing any .kt or .kts file or Android UI.
---

# Android

These rules apply the principles in `skills/principles/SKILL.md` (shape-the-data, performance-first, own-your-state) to Kotlin, following Google's guide to app architecture. Examples are in `references/patterns.md`.

The codebase comes first. In Fragment, View, or RxJava code, small changes follow the local pattern. Add Compose only to modules that already support it. Use these rules for new screens and modules, or when the task is a migration. Don't refactor working code in passing.

## Architecture

| Rule | Summary |
|---|---|
| Layers | Composables + `ViewModel` → repositories → data sources (Room, API client). Use cases only when one holds real logic reused across ViewModels. Dependencies point inward. |
| Offline first | The repository exposes `Flow` from Room. The network only writes into Room. The UI never renders a network response directly. |
| Parse at the boundary | DTOs generated from the OpenAPI spec and Room entities stay in the data layer. Map to domain models before they leave it. |
| Modules | `:app`, `:feature:<name>`, `:core:{data,model,designsystem,network,database}`. Features never depend on each other. Convention plugins and `gradle/libs.versions.toml`. |
| Dependency injection | Constructor injection, one graph. Metro for new projects, Hilt where it already exists, a hand-written `AppGraph` for tiny apps. Inject dispatchers. |
| Rust core | Only behind `skills/rust-core/SKILL.md`. Call it coarsely on `Dispatchers.Default`, never per row. |

## UI state

| Rule | Summary |
|---|---|
| One state per screen | `sealed interface XUiState` with `Loading`, `Success`, `Empty`, `Error`. No separate loading, error, and data flows. The verifier's state coverage maps onto these cases. |
| StateFlow | `repository.items().map(...).stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), XUiState.Loading)`. Expose read-only types. |
| Lifecycle-aware | `collectAsStateWithLifecycle()`. Never `collectAsState()`. |
| One-off events are state | Messages and navigation results are state fields the UI consumes and acknowledges. No `Channel` or `SharedFlow` for UI events. |
| Process death | Arguments and small input live in `SavedStateHandle`. |

## Coroutines

| Rule | Summary |
|---|---|
| Structured | `viewModelScope` or `lifecycleScope`. No `GlobalScope`, no `runBlocking` in app code. |
| Main-safe data layer | The data layer switches dispatchers itself (`withContext`, `flowOn`). |
| Cold flows | Repositories return `Flow`. `StateFlow` only at the ViewModel. |
| Errors | Map to a typed error state at the repository or ViewModel. Never swallow `CancellationException`. |

## Compose

| Rule | Summary |
|---|---|
| Route and screen | `XRoute` collects state. `XScreen(uiState, onEvent...)` is stateless and is what previews render. |
| Hoisting | Hoist to the lowest common owner. Leaves take `value` and `onValueChange`. |
| Modifier parameter | Every public composable takes `modifier: Modifier = Modifier` and applies it to its root. |
| Effects | Work in `LaunchedEffect` or `rememberCoroutineScope`. `derivedStateOf` for derived values. |
| Previews per state | One `@Preview` per UI state, plus dark mode and 2× font scale. |
| Verification IDs | `Modifier.semantics { testTagsAsResourceId = true }` once at the root. Every control an agent drives gets `Modifier.testTag`, named per `skills/control-mobile/SKILL.md`. |

## Navigation

| Rule | Summary |
|---|---|
| Navigation 3 | The back stack is state you own: a list of `@Serializable` keys. Navigation Compose with `composable<Route>` where the project already uses it. |
| Deep links | Parse every deep link into a route key in one function, plus the manifest intent filter. |
| UI layer only | ViewModels never hold navigation state objects. Pass `onNavigateToX` lambdas. |

## Performance

| Rule | Summary |
|---|---|
| R8 full mode | On for release. Never set `android.enableR8.fullMode=false`. Keep rules per `skills/rust-core/SKILL.md` when a Rust core exists. |
| Baseline Profiles | Ship `profileinstaller` and a Baseline Profile with `dexLayoutOptimization = true` for the critical journey. The `:baselineprofile` module lives under androidTest, so ask the user before adding it. |
| Stability | Strong skipping is on by default. Keep UI state immutable (`List` from `toList()`, `kotlinx.collections.immutable` for hot lists). Don't sprinkle `@Stable` or `@Immutable`. |
| Lazy lists | `key = { it.id }` and `contentType` on every `LazyColumn` item. Precompute labels in the ViewModel, not per item. |
| Defer reads | Read fast-changing state (scroll, animation) in lambdas (`Modifier.offset { }`, `graphicsLayer { }`), not in composition. |
| Startup | `reportFullyDrawn()` after the first database-backed content renders. Nothing heavy in `Application.onCreate`. |
| Named spans | `androidx.tracing` `trace("feed.firstRender") { }` around hot paths. They show in Perfetto for `skills/benchmark/SKILL.md`. |
| Database | Room 2.8 with `sqlite-bundled`, or Room 3 for KMP. SQLDelight when SQL-first. Index every filtered or sorted column. |
| Measure release | Numbers come from a release build with R8 on. |

## Design (Material 3)

| Rule | Summary |
|---|---|
| Tokens | `MaterialTheme` color, type, and shape. Dynamic color on Android 12+ with a brand fallback. No hard-coded colors or sizes. |
| Edge to edge | `enableEdgeToEdge()`. Insets through `Scaffold` padding or `WindowInsets`. |
| Adaptive | Window size classes, `NavigationSuiteScaffold`, list-detail scaffolds. |
| Predictive back | `enableOnBackInvokedCallback="true"` and `BackHandler`. Never override `onBackPressed`. |
| Text and touch | `sp` through the type scale, 48×48 dp targets, works at 200% font scale. |
| Accessibility | `contentDescription` on meaningful icons, `null` on decorative ones. Merge related semantics. |

## Kotlin

| Rule | Summary |
|---|---|
| Model the domain | `sealed interface` for variants, `@JvmInline value class` for IDs. Exhaustive `when` without `else`. |
| No `!!` | Null safety, or `requireNotNull` with a message at a boundary. |
| Storage | Room for structured data, DataStore for preferences. No new `SharedPreferences`. |
| Logging | Timber or tagged `Log`. Never log tokens or personal data. |

## Mock wiring

The app reaches astack-mock (`skills/astack-mock/SKILL.md`) through the boundary it already has: the base URL.

- Add the `mock` build type from `templates/android/mock-build-type.gradle.kts`. It sets `BuildConfig.API_BASE_URL` to the mock. Release never contains it.
- Put `templates/android/network_security_config.xml` in `src/mock/res/xml/` and reference it from `src/mock/AndroidManifest.xml` with `android:networkSecurityConfig="@xml/network_security_config"`. It allows cleartext to `127.0.0.1` and `10.0.2.2` only.
- Copy `templates/android/MockConfig.kt` into main and rename its package. It gates on `BuildConfig.BUILD_TYPE`, reads the intent extras, and adds `X-Mock-Scenario`. The composition root builds it from the launch intent before the HTTP client and adds its interceptor.
- Only `network_security_config.xml`, the mock manifest and `mockImplementation` of `HttpLoggingInterceptor` live in the mock source set. The logging interceptor lets `agent-device network dump` see requests.
- The emulator reaches the host through `adb reverse tcp:8787 tcp:8787`, so the app uses `http://127.0.0.1:8787` like iOS.
