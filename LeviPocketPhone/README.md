# PocketPhone — LeviLauncher Mod Menu module

Native C++20 LeviLauncher module using preloader-android 0.2.2 public ModMenu API. Adds a PHONE HUD button, a drawn phone frame, app shortcut tiles, and a HOME control. This first native milestone is a visual in-game simulation: it does not embed or execute third-party APKs or websites. The public ModMenu API supplies HUD draw commands and button callbacks, not an Android WebView/activity host. Website rendering requires a separately supported Android host bridge.

Build: NDK 28.2.13676358, CMake 3.22+, Ninja, ARM64. See the workflow for the automated .levipack build.
