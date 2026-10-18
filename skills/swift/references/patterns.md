# Swift patterns

## Screen state as one enum, loaded with `.task`

```swift
enum ViewState<Content> {
    case loading
    case loaded(Content)
    case empty
    case failed(AppError)
}

@MainActor
@Observable
final class NoteListModel {
    private(set) var state: ViewState<[Note]> = .loading
    private let repository: NoteRepository

    init(repository: NoteRepository) {
        self.repository = repository
    }

    func observe() async {
        do {
            for try await notes in repository.notes() {
                state = notes.isEmpty ? .empty : .loaded(notes)
            }
        } catch is CancellationError {
            return
        } catch {
            state = .failed(AppError(error))
        }
    }
}

struct NoteListScreen: View {
    @State private var model: NoteListModel

    init(repository: NoteRepository) {
        _model = State(initialValue: NoteListModel(repository: repository))
    }

    var body: some View {
        content
            .navigationTitle("Notes")
            .task { await model.observe() }
    }

    @ViewBuilder
    private var content: some View {
        switch model.state {
        case .loading:
            ProgressView()
        case .loaded(let notes):
            NoteList(notes: notes)
        case .empty:
            ContentUnavailableView("No notes yet", systemImage: "note.text")
                .accessibilityIdentifier("notes.empty")
        case .failed(let error):
            ErrorView(error: error)
        }
    }
}
```

## Narrow observation and a cheap lazy list

```swift
struct NoteList: View {
    let notes: [Note]

    var body: some View {
        List(notes) { note in
            NoteRow(title: note.title, updated: note.updatedLabel)
                .accessibilityIdentifier("notes.row.\(note.id)")
        }
        .accessibilityIdentifier("notes.list")
    }
}

struct NoteRow: View {
    let title: String
    let updated: String

    var body: some View {
        VStack(alignment: .leading) {
            Text(title).font(.headline)
            Text(updated).font(.subheadline).foregroundStyle(.secondary)
        }
    }
}
```

`updatedLabel` is computed once when the domain type is built, not per render.

## Offline-first repository on GRDB

```swift
protocol NoteRepository: Sendable {
    func notes() -> AsyncValueObservation<[Note]>
    func refresh() async throws
}

struct LiveNoteRepository: NoteRepository {
    let db: DatabaseQueue
    let api: Client

    func notes() -> AsyncValueObservation<[Note]> {
        ValueObservation
            .tracking { try NoteRecord.order(Column("updatedAt").desc).fetchAll($0) }
            .map { $0.map(Note.init) }
            .values(in: db)
    }

    @concurrent
    func refresh() async throws {
        let remote = try await api.listNotes().ok.body.json
        try await db.write { db in
            for dto in remote { try NoteRecord(dto).upsert(db) }
        }
    }
}
```

## Typed navigation and one deep-link parser

```swift
enum Route: Hashable {
    case note(Note.ID)
    case mockScenario(String)
}

extension Route {
    init?(url: URL) {
        let parts = url.pathComponents.filter { $0 != "/" }
        switch (url.host(), parts.first) {
        case ("note", let id?):
            self = .note(Note.ID(id))
        #if MOCK
        case ("debug", "mock"):
            guard let name = URLComponents(url: url, resolvingAgainstBaseURL: false)?
                .queryItems?.first(where: { $0.name == "scenario" })?.value else { return nil }
            self = .mockScenario(name)
        #endif
        default:
            return nil
        }
    }
}
```

## Signposted span

```swift
let signposter = OSSignposter(subsystem: "app.notes", category: .pointsOfInterest)

func firstRender() async {
    let state = signposter.beginInterval("feed.firstRender")
    defer { signposter.endInterval("feed.firstRender", state) }
    await model.loadFirstPage()
}
```

## Image downsampled off main

```swift
@concurrent
func thumbnail(_ data: Data, side: CGFloat) async -> UIImage? {
    await UIImage(data: data)?.byPreparingThumbnail(ofSize: CGSize(width: side, height: side))
}
```

## Previews per state with a fake repository

```swift
#Preview("Loaded") { NavigationStack { NoteListScreen(repository: FakeNoteRepository(.samples)) } }
#Preview("Empty") { NavigationStack { NoteListScreen(repository: FakeNoteRepository([])) } }
#Preview("Failed") { NavigationStack { NoteListScreen(repository: FakeNoteRepository(error: .offline)) } }
```
