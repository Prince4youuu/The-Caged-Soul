# TonCrits Makima GUI — LeviLauncher native module

This module lives in the existing The-Caged-Soul repository on the dedicated
`toncrits-makima-gui` branch. The story add-on's `main` branch is untouched.

## Current build milestone
- Native Preloader module manifest and ARM64 CMake target.
- Mod Menu module with slow-motion, server-shortcut visibility and opacity settings.
- Three red-accent floating Mod Menu buttons.
- GitHub Actions workflow builds and uploads a `.levipack` artifact.

## Important implementation status
This first build is a native Mod Menu shell, not the completed custom HUD.
The public Mod Menu API used here exposes module settings and floating buttons;
this source does not yet draw a custom animated character, open a server list,
or join servers. Those need supported rendering and game-server integration
hooks. The button callbacks are intentionally no-op rather than pretending
they already perform those actions.

Planned server entries: Swim.gg, NetherGames, The Hive and CubeCraft.
The Makima visual direction is a slow, confident red-frock dance loop with
red/black controls. Animation assets are not yet wired into an in-game renderer.


Build pipeline note: Android NDK r28c is installed from Google's official archive to avoid SDK manager package-index failures.
