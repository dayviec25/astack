import Foundation

enum MockConfig {
    static let baseURL: URL = {
        #if MOCK
        if let override = UserDefaults.standard.string(forKey: "API_BASE_URL"), let url = URL(string: override) {
            return url
        }
        #endif
        guard let raw = Bundle.main.object(forInfoDictionaryKey: "APIBaseURL") as? String, let url = URL(string: raw) else {
            preconditionFailure("Info.plist APIBaseURL is missing or invalid")
        }
        return url
    }()

    static let scenario: String? = {
        #if MOCK
        UserDefaults.standard.string(forKey: "MOCK_SCENARIO")
        #else
        nil
        #endif
    }()

    static func sessionConfiguration() -> URLSessionConfiguration {
        let configuration = URLSessionConfiguration.default
        if let scenario {
            configuration.httpAdditionalHeaders = ["X-Mock-Scenario": scenario]
        }
        return configuration
    }
}
