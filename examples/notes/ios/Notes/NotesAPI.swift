import Foundation
import NotesCore
import os

enum AppError: Error, Equatable {
    case offline
    case server(status: Int)
    case invalidResponse

    var message: String {
        switch self {
        case .offline: "You're offline."
        case .server(let status): "The server returned \(status)."
        case .invalidResponse: "The server sent notes we couldn't read."
        }
    }
}

struct NotesAPI {
    let baseURL: URL
    let session: URLSession
    private let log = Logger(subsystem: "dev.astack.notes", category: "api")

    func list() async throws(AppError) -> [Note] {
        let data = try await send(URLRequest(url: baseURL.appending(path: "notes")))
        return try await Self.parse(data)
    }

    func add(text: String) async throws(AppError) {
        var request = URLRequest(url: baseURL.appending(path: "notes"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try? JSONEncoder().encode(["text": text])
        _ = try await send(request)
    }

    private func send(_ request: URLRequest) async throws(AppError) -> Data {
        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await session.data(for: request)
        } catch {
            log.error("\(request.httpMethod ?? "GET") \(request.url?.path ?? "") failed: \(error.localizedDescription)")
            throw .offline
        }
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        log.info("\(request.httpMethod ?? "GET") \(request.url?.path ?? "") \(status)")
        guard (200..<300).contains(status) else { throw .server(status: status) }
        return data
    }

    @concurrent
    private static func parse(_ data: Data) async throws(AppError) -> [Note] {
        do {
            return try parseNotes(json: String(decoding: data, as: UTF8.self))
        } catch {
            throw .invalidResponse
        }
    }
}
