# PocketPhone Android companion prototype

Floating Android launcher panel designed to be started before Minecraft/LeviLauncher. It can stay above the game when Android grants the special display-over-apps permission.

## Included
- Floating, draggable phone panel.
- Shortcuts for ChatGPT, Instagram, YouTube, YouTube Music, Chrome and Crunchyroll.
- Launches the real installed Android app when available; otherwise opens its official website.
- Built-in mini browser panel.
- Standard Android APK, buildable for ARM64 devices.

## Android limitation
Android does not let a normal LeviLauncher native mod host arbitrary third-party APK activities inside Minecraft's render surface. This companion uses Android's permitted overlay window. Tapping an installed app launches that real app and sends Minecraft to the background; it does not embed the full APK UI inside the game. The mini browser is rendered in the floating panel, and some websites may restrict WebView sign-in or playback.

## Build and install
Use the GitHub Actions workflow to build the debug APK. Install it, grant Display over other apps, tap Start PocketPhone, then open Minecraft.

This is a companion overlay prototype, not yet a LeviLauncher .levipack menu integration. The starter SDK does not expose a documented Android Activity/overlay bridge; that integration needs the actual LeviLauncher host API.
