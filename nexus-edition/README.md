# Museum Multiverse — The Lost Pages / Nexus R06

Internal first playable: museum hub and Page 01 only. Not a completed game or public Nexus release. Original Lost Pages Vite application and production release checks are unchanged.

## Run and verify locally

Use Node 22. Obtain the two exact authorized GLB assets from the project's internal R06 package, and place them in `lostpages/assets/` as `JR.glb` and `Museum_P25.glb`. The bytes and hashes are locked in `asset-lock.json`. This source-only repository candidate excludes the two unreleased asset binaries, generated builds, and review artifacts. Do not substitute models or distribute client assets until rights are confirmed.

1. `cd lostpages && npm test` (then return to this directory).
2. `node build.mjs && node verify-build.mjs`.
3. From `dist`, `python3 -m http.server 8080 --bind 127.0.0.1`, then open `http://127.0.0.1:8080/lostpages/` in a WebGL2 browser on that computer.

Touch joystick or WASD, Space/jump, E/interact, drag/Q/R camera, Escape/pause. Discover the book, enter the map, reach the green checkpoint, jump the gap, claim the fragment, and return. Pages 02–08 are explicitly unfinished. No camera required. The browser build is implemented; actual browser and physical device tests remain open.

## Five production passes after R01

- R02: jump buffer/coyote window; movement-driven locomotion animation.
- R03: quick keyboard taps, pointer ownership and joystick deadzone.
- R04: resume checkpoint via hub; preserve completed reward through retries; avoid scene-transition animation artifacts.
- R05: wall-aware camera, conservative visibility, bounded pixel count, mobile controls, storage-change pause and audio toggle.
- R06: asset SHA lock, exact manifest inventory and HTTP content hashes, compatibility-link generator, release guard.

Regression: 28 simulation/input/asset/presentation checks passed; 66 static file hashes, 82 HTTP requests passed; 30 legacy-link checks passed. Browser navigation returned `ERR_BLOCKED_BY_ADMINISTRATOR`; no actual browser screenshots or phone performance claims. R01 Blender review is historical, not R06 visual proof. Prior pin `55b7f33f6d008b2e3b120e370f09b96ed73105e9` (Nexus 0.0.3). Real Engine ECS and scene lifecycle; custom AABB collision and WebGL2 provider. Latest Core/Kits migration, original motion/audio, rights, remaining worlds, n:build/Vite release, AR/PDF disposition and actual mobile acceptance remain open.

## Transitional website compatibility link

`compatibility/test-link.mjs` verifies the canonical URL, eight numbered aliases, eight slug aliases, and eight direct AR routes map to the already-hosted legacy application. `compatibility/build-link.mjs NEW_DIRECTORY SOURCE_COMMIT` produces generated link-only HTML/JS plus ownership manifest, not the new game. This is a temporary address bridge, not a release and not a bypass of the existing `docs/STATIC-RELEASE.md` game gate. Legacy `/apps/lost-pages/` is untouched. Never publish the internal R06 build via the bridge. The existing release tool can verify the bridge inventory when a future fully accepted game replaces it.
