plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.prince.pocketphone"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.prince.pocketphone"
        minSdk = 26
        targetSdk = 35
        versionCode = 2
        versionName = "0.2.0-demo"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}
