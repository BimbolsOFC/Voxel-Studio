> Latest extension: [inspiration modes verification](docs/inspiration-2026-12-12/README.md) and [machine evidence](docs/inspiration-2026-12-12/EVIDENCE.json). Current local candidate r7: 146 app / 63 Node tests, real recorded-video inference and packaged mode checks. Full upgrade incomplete; physical acceptance pending; unpublished.

> Latest: [Final implementation-pass verification](docs/upgrade-2026-12-12/FINAL-PASS.md). Current local candidate r5: 136 application / 60 Node tests, 29 Java tests per modern target, 15 legacy tests. Full upgrade incomplete; no publication. The report below is the preserved earlier checkpoint.

# Voxel Studio verification

Current unpublished candidate: [12 December verification](docs/upgrade-2026-12-12/VERIFICATION.md). 114 application tests and 51 Node tests pass, with production build, phone/Deck/scene browser checks and final native candidate verification. Full upgrade and physical/installed-upgrade checks remain incomplete. Earlier sections below are historical evidence.

## Historical rework verification — Voxel Studio 1.2.3

Automated checks test actual rig/retargeting functions, local HTTP/WebSocket transport, skin decoding, the renderer, and the Electron application. They do not substitute for checking your camera placement, motion range, or Minecraft mod combinations. No real webcam was opened during these checks; the provided video and a published MediaPipe test portrait were used as input fixtures.

## Left arm

Automated: raising landmark chain 11→13→15 raises the anatomical left arm while preserving the right arm. The rendered rig keeps the left shoulder at the Java pivot. Real-camera left/right confirmation remains manual, especially if Mirror movement is enabled.

## Right arm

Automated: raising chain 12→14→16 affects only the right arm. Preview mirroring is independent of joint mapping. Confirm the result with your camera after calibration.

## Elbows

Automated: a 90° forearm bend produces the expected lower-segment direction while the upper arm remains down. Per-joint angular limits and confidence rejection are tested. Rendered upper/forearm/hand geometry uses separate connected pivots. Extreme crossed-arm occlusion still needs human evaluation.

## Head tilt

Automated: known pitch, yaw, and roll in face landmarks are recovered with the same basis as the body; neck × head reconstructs the intended orientation. Native neutral head/neck calibration capture passed. Confirm tilt direction and sensitivity with your camera.

## Leaning

Automated: rotated shoulder/hip landmarks recover the intended chest orientation. The renderer pivots the chest at the waist and preserves attached arm/head hierarchy. Physical leaning at different camera heights remains manual.

## Simultaneous arms and crossing

Automated: both arm chains can raise and cross the center line independently, with separately solved forearms. The real worker replay of the provided webcam segment detected both arms and the head in all 12 sampled frames. This establishes detection/processing of that input, not a quantified accuracy guarantee for every gesture.

## Sitting

Automated: making all hip/knee/ankle landmarks invisible preserves the chest, head, and arm solves. No leg rotations are invented. The replayed upper-body camera crop also produced both arm chains without enabling full-body tracking.

## Missing landmarks

Automated: absent, low-confidence, and zero-length limbs produce no replacement observation. Each joint holds its last reliable rotation, then returns toward idle independently. Incoming rotations are normalized, limited, smoothed, and subject to angular-velocity bounds. Long occlusions, camera unplugging, and lighting changes remain manual checks.

## Skins and geometry

Browser checks verified classic/slim arm widths 4/3, player bounds 16×32×8, shoulder (5,22,0), elbow (6,18,0), ankle (2,1,0), 20 named joints, modern transparent overlays, legacy conversion, invalid dimensions, and disabling facial overlays on imported skins. Test textures verify UV regions/caps; inspect your particular skin from all sides for unusual layouts.

## OBS synchronization

Five local relay integration tests passed. OBS and the Minecraft observer receive the identical 20-joint packet. Animation evaluation with the same absolute phase produces equal rig rotations in separate avatar instances. The native output window was opened and checked for transparent background, a functioning 3D canvas, no controls, and no camera/video element. Actual OBS Studio capture, source refresh after app restart, and streaming load remain manual.

## Persistence

Settings and resized-panel values were restored after renderer reload. The desktop uses the same localhost origin across launches. A full native process restart restored the saved panel split (0.51); changing HTTP/HTTPS origin or port intentionally creates another browser-storage namespace. Export a profile before changing origins.

## Minecraft and CPM

The Fabric 1.21.1 companion builds against actual mapped game classes and CPM API 0.6.27. Four Java tests cover basis conversion, malformed input, loopback restrictions, per-joint recovery, and tracking loss. A real Java WebSocket client authenticated to a temporary local relay and received a pose successfully.

No Minecraft world was launched for verification. Mixin injection order, third-person appearance, texture/clothing behavior with other rendering mods, CPM model-specific channels, first-person hands, and real multiplayer compatibility require manual game testing. The included mod is client-only. Multiplayer forwarding and Forge/NeoForge adapters are not implemented.

## Other checks

- TypeScript and the production Vite build pass.
- 23 TypeScript unit/regression tests pass.
- Five local relay integration tests pass, including read-only Minecraft authorization.
- Custom GLB import, mapped node discovery, and embedded animation playback pass with a generated model.
- The 1920×1080 capture workspace fits without page scrolling; native controls, calibration, diagnostics, and microphone-denial feedback were exercised.
- FPS and latency are measured. No target-rate claim is made for the test machine: the three-model reference replay measured about 7.4 tracking FPS while other builds were running. Hardware testing is needed to choose practical CPU/GPU, resolution, and FPS settings for gaming/streaming.

## Packaged Windows application

The 1.1.0 NSIS installer was built successfully. The packaged executable was launched directly and passed native bridge/Node isolation, transparent output-window, real MediaPipe reference-video replay, 20-joint diagnostics, calibration, and microphone-denial checks. All 15 renderer/Electron files checked inside the archive match the final build; the unpacked server matches its source. Browser libraries are bundled in the renderer; only the WebSocket server package is shipped as a runtime dependency. Installing/uninstalling through NSIS was not exercised. This development release is unsigned.

## GitHub updater in 1.2

The 1.2.0 NSIS installer was built and its update metadata signed with a separate local Voxel Ed25519 key. All 17 renderer/Electron files checked inside the application archive match the final source/build. No private key is in the packaged app.

Eleven updater tests passed: numerical stable versions; malformed/tampered/wrong-key manifest rejection; repository/path/size/checksum pinning; HTTPS redirect allowlisting; background download and verified offline cache restore; current-version/downgrade prevention; corrupt/missing/truncated input rejection; stable-only feeds; rechecking disk bytes before installation; installer failure recovery; and concurrent checks/development-mode behavior. The installer handoff is mocked in these tests and cannot execute the test fixture. The existing 23 TypeScript and five relay tests passed again; the relay needed localhost access outside the restricted sandbox.

The actual 1.2 packaged executable passed its sandboxed update bridge, update dialog, public release-check request, 1920×1080 layout, and clean output-window tests. The output window has neither controls nor the privileged updater bridge. Installing/uninstalling via NSIS and the complete Windows replacement/relaunch step remain manual checks. Versions 1.1 and earlier require the first updater-enabled installer manually.

Published `v1.2.0` as GitHub Latest, draft=false and prerelease=false. Both uploaded asset sizes and SHA-256 digests match the local installer and manifest. The packaged app reads the published feed and reports 1.2.0 is up to date. A separate updater initialized as version 1.1.0 downloaded the full public installer, verified the publisher signature and SHA-256, and reached the install handoff with the fixed NSIS arguments. That test mocked process launch; it did not install software or replace an existing installation. The public check is repeatable with `node tests/public-update.mjs`.

## Head underside direction in 1.2.1

The exterior -Y cap had the correct skin region but the wrong V direction. Reversing V fixes the front/back alignment without reversing the left/right corners. Eight new tests check actual vertex positions against skin coordinates for the base head, outer head, torso, classic/slim arms and feet, plus unchanged front/top and internal cap mappings. All 31 TypeScript tests pass. A real WebGL render of both head layers with an asymmetric four-color texture reproduced the old error as a control, then verified every corrected corner with pixel readback. The before/after image is `head-underside-verification.png`.

## Remembered camera and microphone access in 1.2.1

Ten permission-store and Electron-handler tests pass. They cover separate camera/mic approval, persisted grants restored by a fresh instance, unchecked Remember lasting only a session, Cancel and retry, reset on disk, concurrent requests, invalid state files, origin binding, the checked Remember option, and denying output windows/iframes/display capture. Only explicit remembered Allow grants are stored; exported browser profiles do not contain device grants.

The isolated native permission harness could not initialize in this environment, so actual Windows dialog clicks and persistence across a full installed-app reboot remain a manual check. No real camera or microphone was opened. Permission persistence itself was verified with separate store instances reading the saved JSON, and the actual handler callbacks were exercised with a session/dialog fixture.

The final archive's 18 renderer/Electron files match the source build, including the permission module and reset bridge. The packaged modules were loaded in an isolated Electron profile on a separate local port: version 1.2.1, live 3D canvas, permission-state IPC, the General settings reset control, and absence of renderer Node globals passed. This check did not change the user's saved permissions or open any input device.

## Published 1.2.1 update

GitHub `/releases/latest` identifies stable `v1.2.1` with both assets uploaded. GitHub's installer and manifest digests match the local files. The updater initialized as version 1.2.0 downloaded the full public installer and verified the Ed25519 signature, size, and SHA-256. The fixed NSIS handoff arguments passed with process launch mocked; Windows replacement/relaunch remains a manual check. Both fixes are available at https://github.com/BimbolsOFC/Voxel-Studio/releases/tag/v1.2.1.

## Arm freezing and wrong directions in 1.2.2

Five new motion regressions cover each upper arm moving without its wrist, real rig endpoint directions after loading old arm calibration, a straight arm sweeping through shoulder height without an axial flip, and forearm recovery. The existing missing-landmark test now expects the visible upper segment to remain tracked while the unobserved lower segment is absent. All 39 TypeScript tests pass, including the blink checks below.

A browser integration test exercised Retargeter → calibration → Avatar smoothing/limits → world joint positions. The rendered upper arm followed the visible elbow with its wrist hidden, and the rendered forearm matched the measured direction when the wrist reappeared. Old per-arm calibration rotations did not reverse the chain. Live-camera occlusion and anatomical accuracy still need hardware evaluation; missing elbows cannot supply an observed upper-arm direction.

An actual local PoseLandmarker worker replayed the supplied camera segment with only Arms enabled (Face, Head, Torso, Hands and Legs off). Capture started successfully and produced 12 pose packets, with both upper arms observed in seven packets. This confirms the channel setup and inference path; it does not imply perfect detection on every video frame. No real webcam was opened.

## Blink direction in 1.2.2

Three new unit tests verify top-row coverage, clamping, and the automatic close/hold/open timing. An asymmetric blue/red eye texture was rendered at 0/25/50/75% closure. Canvas pixel readback verified that coverage advances downward, the remaining lower eye pixels keep their original positions/colors, and a left wink leaves the right eye open. The proof image is `arms-blink-verification.png`.

## Native 1.2.2 package

All 18 renderer/Electron files checked inside the archive match the final build. In an isolated desktop profile, the packaged modules passed the 1.2.2 sandboxed bridge, native transparent output window, actual local-worker video replay, 20-joint diagnostics, head/neck calibration capture, and microphone-denial feedback. No real webcam or microphone was opened. Installed-app replacement/relaunch and accuracy with the user's live camera remain manual checks.

## Published 1.2.2 update

GitHub Latest identifies stable v1.2.2 with both assets uploaded. GitHub's installer and manifest digests match the local files. The updater initialized as 1.2.1 downloaded the complete public installer, verified its publisher signature, size and SHA-256, and passed the NSIS handoff with execution mocked. Windows replacement/relaunch and live-camera accuracy remain manual checks.

## Motion stability and fast response in 1.2.3

Seven new quality tests cover strong acquisition versus continued borderline confidence, real loss, separate joints, time/reset boundaries, renderer confidence acceptance, lower stationary jitter than the prior filter, quicker settling after a fast 90° turn with bounded per-frame motion, quaternion sign equivalence, and zero-smoothing/reset behavior. Synthetic alternating-noise power is below 85% of the prior filter's result; this is a controlled signal test, not a camera accuracy score. Rendered arm direction/recovery and downward blink pixel checks passed again.

## Capture scheduling in 1.2.3

Seven new scheduling tests cover one frame in flight with newest-frame selection, capture timestamps and resize/transport latency, hidden-video callback watchdog behavior, releasing late bitmaps and camera streams, canceling startup cleanly, and resolution adaptation from measured inference cost. Together with existing regressions, 53 TypeScript tests pass. No real camera or microphone was opened for these checks.

## Recorded-video comparison in 1.2.3

A fixed 30-frame GPU replay observed left/right upper arms in 29/29 frames and elbows in 23/21 frames with the lightweight model. The fuller official model observed elbows in 20/19 frames, so it was not shipped. This comparison measures retained observations on one clip; there is no ground-truth anatomical accuracy score.

In separate real-time replays with face, body and hands enabled, the old capture loop produced 20.87 packets/s (median interval 45.5 ms, 95th percentile 74.4 ms). The updated loop produced 23.52 packets/s (median 41.9 ms, 95th percentile 63.4 ms). Forty packets after warm-up were measured in each run on this machine. GPU load, initialization order, frame selection and test duration can affect these figures; they do not establish a universal speedup or detection-coverage improvement. Raw reference video and private signing material are excluded from release/source archives.

## Native 1.2.3 package

All 18 renderer/Electron files checked inside the archive match the final build. In an isolated desktop profile on a separate local port, the packaged modules passed the 1.2.3 sandboxed bridge, native transparent output window, actual local-worker video replay, 20-joint diagnostics, head/neck calibration capture, microphone-denial feedback and saved panel resize. No real webcam or microphone was opened. Installed-app replacement/relaunch and accuracy with the user's live camera remain manual checks.

## Published 1.2.3 update

GitHub `/releases/latest` identifies stable `v1.2.3`, draft=false and prerelease=false, with both assets uploaded. GitHub's installer and manifest sizes and SHA-256 digests match the local files. The manifest signature verifies with the pinned Voxel publisher key.

An updater initialized as 1.2.2 accepted the public signed metadata and began downloading the actual public installer. The first stalled connection was canceled; a clean retry exceeded the existing ten-minute download deadline on this connection. The retry reached more than 65% before timeout. The partial file was removed by the updater and no installer was executed. Full public-download verification and the NSIS handoff therefore did not pass for this release in this environment. GitHub's reported digest independently matches the completed local installer. A direct download is available at https://github.com/BimbolsOFC/Voxel-Studio/releases/tag/v1.2.3 if an in-app download times out. Windows replacement/relaunch and live-camera accuracy remain manual checks.

## Measured smartphone camera compensation in 1.2.4

The head and neck are composed in their existing torso-local coordinate space. The measured neutral is inverted on the left of the current combined orientation, sensitivity/dead zone is applied, then manual avatar-parent-space pitch/yaw/roll offsets and the total rotation limit are applied. The corrected orientation is distributed 15% to neck and the exact remaining rotation to head. Old per-joint head/neck calibration is composed as one fallback neutral. A new measured neutral takes precedence; they are never both applied.

The desktop `processed()` path is shared by webcam frames and incoming phone packets. Only its corrected pose is rendered or forwarded. Phone capture sends raw tracking observations and the OBS/native overlay consumes the corrected packet without calibrating again. Render smoothing, confidence hysteresis, adaptive resolution, worker/frame scheduling and the arm/elbow solves remain in place.

## Head-only calibration checks in 1.2.4

Head-only and full calibration offer a three-second neutral head capture while looking naturally at the monitor. Samples must be valid, unique, timestamped after capture starts, at most 250 ms old, and have reliable head/neck confidence. At least ten samples must cover at least 2.4 seconds, including the beginning/end of the capture, with no long missing interval. Body observations are not required. A medoid/MAD filter rejects brief orientation outliers and a sign-invariant Markley mean estimates the neutral; substantial movement asks for a retry. Head-only capture preserves torso, position and expression calibration.

Nineteen new unit regressions cover 15°, 30° and 45° low-camera rotations, natural motion in both directions on every axis, mixed camera axes, legacy calibration, one-time composition, manual offsets after sensitivity, camera presets without guessed angles, torso parenting, stale/future/duplicate/weak/invalid observations, coverage gaps, antipodal quaternions, outliers, head-only capture with weak body confidence, reset behavior, eye neutral and old/new profile serialization. The previous sensitivity limit assertion now checks the combined head/neck orientation, matching the required joint distribution. All 72 TypeScript tests pass. TypeScript and the production Vite build pass before the version bump, and the 1.2.4 packaging build runs both again.

## Live controls, eyes and OBS checks in 1.2.4

The real app UI, driven with simulated local camera observations, captured a neutral head over three seconds without body landmarks or restarting capture. Up/down movement stayed directional, manual pitch/eye offsets changed the live pose, and the neutral/offsets survived reload. The same incoming-phone handler produced the same correction. A real authenticated local relay delivered identical corrected head/neck and gaze values to the OBS viewer, and the two rendered head world orientations agreed. The development viewer test redirects only its WebSocket from Vite's port to the separate local relay; production already uses one origin.

Canvas readback verifies that eyeLookUp moves eye pixels upward and eyeLookDown moves them downward, including a quantization-threshold refresh. Expression closure, independent blinking, configured region clipping and the existing top-to-bottom blink checks pass. The original asymmetric head underside and custom-model/animation checks pass. Existing rendered arm/forearm recovery and layout/skin/animation/persistence checks pass. All 26 updater, media-permission and relay tests pass. The four Java companion tests remain successful in the cached Gradle test task.

## Physical smartphone checks still required for 1.2.4

No physical smartphone, real webcam or microphone was opened for the new checks. Use a phone below the monitor, look comfortably at the monitor, run Recenter Head, and confirm the resting avatar is neutral. Repeat above, at eye level and to the side; record actual camera placement rather than assuming preset degrees. Test up/down, left/right, roll and combined gestures; eye gaze direction; frontal versus mirrored phone preview; low light and partial face visibility; camera movement and recalibration while live; restarting with saved settings; and toggling body tracking followed by recentering. Compare the main viewport, native output window and actual OBS capture during a real stream/gaming load. These hardware checks, physical accuracy and the complete Windows installer replacement/relaunch are not claimed as passed.

## Native 1.2.4 package

The final NSIS installer builds successfully using the installed official Electron 39.8.10 distribution after the default runtime download failed to connect. All 18 renderer/Electron files inside the application archive match the final source/build. In an isolated desktop profile on a separate local port, the package passes its 1.2.4 sandboxed bridge and Node isolation, transparent native output window, actual worker replay of the recorded reference clip, 20-joint diagnostics, microphone-denial feedback and saved panel resize.

The moving reference clip was rejected for neutral calibration with the expected request to hold still. A stationary recorded frame redrawn into a local canvas camera at 30 Hz then supplied fresh video frames to the actual MediaPipe worker. With Body, Arms and Hands disabled, the three-second head-only calibration completed and saved its measured neutral without any torso calibration. This is a controlled recorded-input check, not physical smartphone testing. No private signing key or personal reference media is included in release/source archives.

## Published 1.2.4 update

GitHub `/releases/latest` identifies stable `v1.2.4`, draft=false and prerelease=false. Both assets are uploaded. GitHub's installer size (120,637,376 bytes) and installer/manifest SHA-256 digests match the local files. The Ed25519 manifest signature, installer size and SHA-256 also verify locally against the pinned publisher key. The 1.2.3 `quality.ts`, `tracking.ts`, `tracking.worker.ts`, `rig.ts` and `avatar.ts` modules are byte-for-byte unchanged against that version's source archive.

The public updater test initialized as 1.2.3 could not establish its network fetch from this environment, including one retry with IPv4 preference. Full public asset download and the NSIS handoff therefore remain unverified for this release. No installer was executed. This is separate from the passing updater regression suite, published asset/digest checks, native app checks and compensation tests. The installer remains available at https://github.com/BimbolsOFC/Voxel-Studio/releases/tag/v1.2.4.

## 1.3.0 advanced Minecraft integration — local build, December 6, 2026

No public release was created or uploaded. No existing Minecraft instance, user world, account, camera or microphone was changed/opened for these checks.

### Regression tests

76 Vitest tests pass, including the original compensation/motion/arm/blink/confidence/scheduling/skin tests and four new Minecraft settings/reaction tests. Forty-three Node tests pass: existing relay/updater/media-permission checks plus installed-instance pairing, protocol/version/authentication, expiration/revocation, rates, bounded history, real HTTP/WebSocket pose/settings/event/frame forwarding, Unicode-key rejection, installer fixtures and native confirmation/main-frame IPC checks.

The 26.3 Java build passes 25 JUnit tests; the retained 1.21.1 build passes 15. Coverage includes malformed/atomic packets, normalized quaternions, 15/30/45-degree corrected neutral rotations without double compensation, signed gaze including CPM expression overrides, bounded interpolation/recovery, held-item priorities, old config compatibility, strict loopback identity, oversized response cancellation, skeletal-only multiplayer export/distance bounds, gameplay transitions/AFK and finite/expiring procedural reactions. The 26.3 Gradle wrapper pins 9.9.3 with SHA-256; the legacy wrapper pins 8.14.3.

The real Java client connects to a disposable Node relay with an installed bootstrap identity and explicit studio approval, receives the same corrected neutral head and negative gaze, measures a real round trip, and reconnects after forced session expiration. This is Java transport verification, not physical gameplay tracking.

### TypeScript and production build

TypeScript and the production Vite build pass. The original protected tracking/smoothing/rig/face/calibration modules are retained; Minecraft consumes the existing desktop `processed()` output. OBS/native viewers do not calibrate again. New settings default safely when existing profiles are read. Final package metadata is 1.3.0 after the implementation/regression checks.

### Native installation and renderer

Nine disposable filesystem fixtures pass: review-before-write, private bootstrap/hash registry, preserved unrelated mods, owned-file repair backups, reviewed adoption of an older manual installation, damaged-settings/identity repair with fresh approval, rollback after a simulated registry-persistence failure, stale-plan rejection, incompatible game/loader/API blocking, linked-path rejection and launcher metadata detection. An additional mocked Electron test confirms Cancel performs no commit, Confirm commits the reviewed plan, and iframe/other-window requests are rejected. The read-only real launcher scan detected 21 installations across installed launcher types and eight verified Fabric instances; no instance was modified. Prism detection was verified with disposable metadata.

Playwright exercised the existing desktop renderer with a disposable native-bridge fixture: install action forwarding/cancellation, tracking toggles, enabled reaction persistence, camera selection, diagnostics, and storage. No page errors or horizontal overflow at 1480x1000. A synthetic screenshot is included as `verification/minecraft-workspace.png`; it contains no camera input or personal instance names. These renderer/native-IPC fixture tests are distinct from a real user's installation confirmation.

### Actual Fabric client and optional-mod bootstrap

The actual built 26.3 production JAR loaded using Fabric Loader 0.20.1/Fabric API 0.169.0+26.3/Java 25. `VOXEL_MODEL_HOOK_LOADED` and `VOXEL_SMOKE_PASS` were observed after real game frames and the native CaptureScreen rendered; the client stopped normally. A second isolated client successfully loaded CPM 26.3v0.6.27f-fabric, Mod Menu 21.0.2 with placeholder-api 3.2.0+26.3, Sodium 0.9.3 and Iris 1.12.3 together. Downloads were SHA-512 verified against their Modrinth metadata. This verifies startup/resource/settings-screen compatibility on the available OpenGL/NVIDIA environment; it does not certify every custom rig, shader pack, world or Vulkan driver.

Dedicated Fabric server bootstrap loaded the same JAR's common bounded-protocol initializer without client-only class errors. It then stopped at `eula=false`; the EULA was not accepted and no server world/gameplay session was started. Two-player motion forwarding and server permissions therefore remain manual tests.

### Hardware and gameplay tests still required

- Use a physical phone below the monitor. Look naturally at the monitor, recenter the head, confirm neutral orientation, then test pitch/yaw/roll and eye direction. Repeat other placements, recalibration while live and persistence after restarting.
- In a disposable Minecraft 26.3 world, check actual first/third-person model transforms, clothing, held items, walking/sprinting, jumping, crouching, swimming, riding/sitting, eating and mining while tracking comes/goes. Confirm no entity movement/hitbox/gameplay changes.
- Load an authored CPM rig and verify elbow/wrist/knee/eye/blink/lip layers, every manual mapping, disabling weights and animation-controller conflicts. Test real skin/armor/held-item appearance in the isolated scene.
- Verify front/third/shoulder/orbit/fixed views and collision/clipping near walls, transitions, distance/FOV, world exit, server restriction behavior and restoration to ordinary gameplay. The studio GUI captures input; it is not a concurrent free-playing offscreen renderer.
- Verify the local isolated-image preview, browser source and native output together in actual OBS. The image stream is capped at 640 pixels/5 FPS (2 low/minimized); green-key transparency can remove green clothing. Test readback on the intended GPU/backend and retain opaque mode when needed. Full-rate gameplay recording uses Game Capture.
- With a server administrator who has accepted the Minecraft EULA and enabled the component, use two consenting clients. Verify negotiation, rate/distance LOD, same-dimension filtering, consent withdrawal, malformed/oversized packets, disconnect/respawn/dimension cleanup, vanilla clients and a server without the component. Test CPM's own remote model/expression support separately.
- Trigger each gameplay event in game, including advancement completion and the defined diamond-inventory increase. Confirm event history, per-event disabling, expression/animation/sound/OBS effect, intensity/duration/cooldown/priority and manual overrides.
- Exercise installation/update/repair on backed-up real launcher instances, the actual Windows installer replacement/relaunch, multi-hour streaming load, minimized performance, and available Sodium/Iris shader packs. Disposable installer fixtures and startup smoke tests do not replace these checks.

### Local Windows package verification

The 1.3.0 NSIS installer builds with the installed official Electron 39.8.10 runtime. The packaged native/relay files match the source, both companion JARs match the SHA-256 manifest, and an archive-entry audit finds no private keys, profiles, personal media, SDKs or Minecraft game files. Nine protected tracking/math/rig/face/calibration modules match the pre-integration source hashes.

The actual packaged executable was launched with a disposable user-data directory and a separate local relay port. Its sandboxed bridge reports 1.3.0, renderer Node access is absent, the native installer API is available, both bundled JARs are readable, and read-only discovery finds the installed launchers. The Minecraft output route opens in a separate window without a desktop bridge or Node access. No real instance was installed/updated, no camera/microphone was opened, and the installer itself was not executed. The installer remains an unsigned Windows development build; it was not published or connected to a new public update manifest.

## Unreleased continuation, 10 December 2026

97 application regressions and 46 Node relay/desktop/Minecraft regressions pass, with TypeScript and the current production build. Seven phone browser check groups pass with simulated capture/inference/wake APIs and real HTTPS/authenticated transport. CPM 26.2 API/plugin startup passes without Mod Menu; CPM 0.6.27c plus Mod Menu 20.0.5 has a verified upstream missing-class entrypoint error and now receives a discovery warning. A real 15-slide editable Portuguese PPTX, PDF, notes and screenshot assets were created and checked.

See `docs/upgrade-2026-12-10/VERIFICATION.md` for precise evidence and hardware limits, `COMPATIBILITY.md` in that directory for the version matrix, and root `PROGRESS.md` for unfinished requirements and the exact next task. The existing installer/source archive sections above describe older artifacts; neither was rebuilt or republished during this continuation.
## Current recovery checkpoint — 12 December 2026

See [current verification](docs/upgrade-2026-12-12/VERIFICATION.md) for 114 app/51 Node test results, saved-scene and phone-status regressions, current browser/native checks, exact Sodium/Iris runtime combinations and local candidate status. Earlier sections below are historical evidence. The overall upgrade is incomplete and unpublished; no installed NSIS upgrade, physical tracking, shader-pack or actual OBS pass is claimed.

