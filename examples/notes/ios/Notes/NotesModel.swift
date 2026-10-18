import Foundation
import NotesCore
import Observation

extension Note: @retroactive Identifiable {}

enum NotesState: Equatable {
    case loading
    case loaded([Note])
    case empty
    case failed(AppError)
}

@Observable
final class NotesModel {
    private(set) var state: NotesState = .loading
    var draft = ""
    var query = ""
    private var notes: [Note]?
    private let api: NotesAPI

    init(api: NotesAPI) {
        self.api = api
    }

    func load() async {
        state = .loading
        do throws(AppError) {
            notes = try await api.list()
            await applySearch()
        } catch {
            state = .failed(error)
        }
    }

    func add() async {
        let text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        do throws(AppError) {
            try await api.add(text: text)
            draft = ""
            await load()
        } catch {
            state = .failed(error)
        }
    }

    func applySearch() async {
        guard let notes else { return }
        state = notes.isEmpty ? .empty : .loaded(await Self.search(notes, query))
    }

    @concurrent
    private static func search(_ notes: [Note], _ query: String) async -> [Note] {
        NotesCore.search(notes: notes, query: query)
    }
}
