// Merge into app/build.gradle.kts. Put network_security_config.xml in src/mock/res/xml/.
android {
    buildFeatures { buildConfig = true }
    defaultConfig {
        buildConfigField("String", "API_BASE_URL", "\"https://api.example.com\"")
    }
    buildTypes {
        create("mock") {
            initWith(getByName("debug"))
            applicationIdSuffix = ".mock"
            matchingFallbacks += "debug"
            buildConfigField("String", "API_BASE_URL", "\"http://127.0.0.1:8787\"")
        }
    }
}
