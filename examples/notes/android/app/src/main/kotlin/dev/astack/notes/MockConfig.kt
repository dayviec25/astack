package dev.astack.notes

import android.content.Intent
import okhttp3.Interceptor

data class MockConfig(val baseUrl: String, val scenario: String?) {
    val interceptor = Interceptor { chain ->
        val request = chain.request()
        chain.proceed(scenario?.let { request.newBuilder().header("X-Mock-Scenario", it).build() } ?: request)
    }

    companion object {
        fun from(intent: Intent): MockConfig {
            if (BuildConfig.BUILD_TYPE != "mock") return MockConfig(BuildConfig.API_BASE_URL, null)
            return MockConfig(
                baseUrl = intent.getStringExtra("API_BASE_URL") ?: BuildConfig.API_BASE_URL,
                scenario = intent.getStringExtra("MOCK_SCENARIO"),
            )
        }
    }
}
