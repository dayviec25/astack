import SwiftUI

@main
struct NotesApp: App {
    @State private var model = NotesModel(
        api: NotesAPI(baseURL: MockConfig.baseURL, session: URLSession(configuration: MockConfig.sessionConfiguration()))
    )

    var body: some Scene {
        WindowGroup {
            NotesScreen(model: model)
        }
    }
}
