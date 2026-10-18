import NotesCore
import SwiftUI

struct NotesScreen: View {
    @Bindable var model: NotesModel

    var body: some View {
        NavigationStack {
            VStack(spacing: 12) {
                ComposeBar(draft: $model.draft) { Task { await model.add() } }
                TextField("Search", text: $model.query)
                    .textFieldStyle(.roundedBorder)
                    .autocorrectionDisabled()
                    .accessibilityIdentifier("notes.search")
                NotesContent(state: model.state) { Task { await model.load() } }
            }
            .padding(.horizontal)
            .navigationTitle("Notes")
        }
        .task { await model.load() }
        .task(id: model.query) { await model.applySearch() }
    }
}

struct ComposeBar: View {
    @Binding var draft: String
    let onAdd: () -> Void

    var body: some View {
        HStack {
            TextField("New note", text: $draft)
                .textFieldStyle(.roundedBorder)
                .onSubmit(onAdd)
                .accessibilityIdentifier("notes.input")
            Button("Add", action: onAdd)
                .buttonStyle(.borderedProminent)
                .disabled(draft.trimmingCharacters(in: .whitespaces).isEmpty)
                .accessibilityIdentifier("notes.add")
        }
    }
}

struct NotesContent: View {
    let state: NotesState
    let onRetry: () -> Void

    var body: some View {
        switch state {
        case .loading:
            ProgressView().frame(maxHeight: .infinity)
        case .empty:
            ContentUnavailableView("No notes yet", systemImage: "note.text", description: Text("Add one above."))
                .accessibilityIdentifier("notes.empty")
        case .failed(let error):
            ContentUnavailableView {
                Label("Couldn't load notes", systemImage: "exclamationmark.icloud")
            } description: {
                Text(error.message).accessibilityIdentifier("notes.error")
            } actions: {
                Button("Retry", action: onRetry).accessibilityIdentifier("notes.retry")
            }
        case .loaded(let notes):
            List(notes) { note in
                Text(note.text).accessibilityIdentifier("notes.row.\(note.id)")
            }
            .listStyle(.plain)
            .accessibilityIdentifier("notes.list")
        }
    }
}

#Preview("Loading") { NotesContent(state: .loading) {} }
#Preview("Empty") { NotesContent(state: .empty) {} }
#Preview("Error") { NotesContent(state: .failed(.server(status: 503))) {} }
#Preview("Loaded") {
    NotesContent(state: .loaded([Note(id: 1, text: "Buy oat milk", createdAt: "2026-01-01T00:00:00Z")])) {}
}
