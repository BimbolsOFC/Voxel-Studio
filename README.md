> **Public preview:** [Voxel Studio 1.3.0 Preview 1](https://github.com/BimbolsOFC/Voxel-Studio/releases/tag/v1.3.0-preview.1). Unsigned prerelease; full upgrade and physical hardware acceptance remain incomplete. Stable updater feed remains v1.2.4. [Publication verification](docs/inspiration-2026-12-12/PUBLICATION.json).

> New: VTuber / Username / Minecraft modes. See [standalone camera nametag usage, OBS setup and verification limits](docs/inspiration-2026-12-12/README.md). Local unsigned development candidate; full upgrade remains incomplete.

# Voxel Studio 1.3.0 — Minecraft Motion Capture

A Windows desktop Minecraft VTuber studio. The Electron app includes its own renderer, tracking models, local storage, tray menu, global hotkeys, and authenticated OBS relay. No website account, cloud subscription, API key, or internet connection is needed at runtime.

## Minecraft integration in 1.3.0

This is a **local development build**, not a published GitHub update. Open **Minecraft link** to manage the companion, approve pairing, configure tracking/CPM/reactions, preview the isolated character scene, and inspect measured connections and gameplay history.

1. Install a Fabric instance and the matching Fabric API through your launcher. The new companion targets **Minecraft 26.3 / Java 25**; a separate **1.21.1 / Java 21** local-tracking build is retained.
2. Close that game instance. In **Instances**, select a detected installation or choose its folder. Review **Install Mod** in the native confirmation dialog. Update and Repair preserve managed-file backups and reject unrelated-file replacement, unsupported versions/loaders and missing dependencies.
3. Launch Minecraft, then allow its labeled pairing request here. Approval persists; session credentials renew automatically. **Disconnect** revokes access, and **Connect** allows pairing again. No manual JSON/token copying is needed for normal desktop setup.
4. Start tracking and calibrate in Voxel Studio. The existing corrected webcam/phone pose is sent once. The mod does not access a camera or microphone, change entity/gameplay state, or repeat camera-angle compensation.

The 26.3 build adds per-part quaternion blending and priorities, held-item protection, optional authored CPM channels/mapping, in-game settings/keys/Mod Menu, observable gameplay reactions, collision-limited cameras and an isolated GUI recording scene. Every automatic event rule starts disabled; manual expressions take priority. Server synchronization requires both administrator enablement and individual player consent, defaults off, and transmits bounded skeletal/face values only.

**Output limits:** The isolated Minecraft scene renders the actual local player, skin, armor and held items without changing the gameplay camera or world. Its separate desktop/OBS image output is at most 640 pixels on the longest side and 5 FPS (2 FPS in low-performance/minimized mode). The GUI captures input while open. Transparent output is derived from green keying and can remove green clothing. Use Minecraft Game Capture for full-rate in-world cinematic recording; the existing standalone avatar browser/native output remains available. Advanced game cameras, events and multiplayer are specific to the 26.3 companion.

The installer checks Official Launcher, Modrinth App, CurseForge, Prism and custom instance metadata. No actual user instance was modified during development tests. See [companion setup, channels and server documentation](minecraft-companion/README.md) and [verification/manual checks](VERIFICATION.md). Real smartphone, authored CPM rigs, in-world visual correctness, actual OBS capture and two-player server tests are still required; client/bootstrap tests are not claims that these hardware/gameplay tests passed.

## Smartphone camera compensation in 1.2.4

Start your phone or webcam tracking, then open **Settings → Camera Compensation → Recenter Head**. Leave the camera in its streaming position and look naturally at your monitor, rather than at the lens. Capture three seconds of fresh head samples. Head-only mode does not need shoulders, hips, arms or body tracking, and does not restart capture. Recenter whenever you move your camera or change body tracking.

The measured neutral rotation corrects the combined neck/head orientation once in the desktop processing pipeline, before it is split back across those joints. Webcam and phone observations use this same path. OBS and the native output receive the corrected pose; viewers never repeat calibration. Natural up/down, left/right and tilt motion remains relative to the measured neutral. Existing head/neck calibration profiles load through a combined-rotation fallback.

Enable compensation to use the measured neutral and manual controls. Below, Above, Eye Level, Side and Custom select placement guidance; none assumes a physical camera angle. Head Pitch/Yaw/Roll offsets range from −45° to +45° and apply after motion sensitivity in the avatar parent frame. Horizontal/Vertical Eye Offsets range from −1 to +1 in normalized gaze (positive right/down). Controls apply live and persist with calibration/profile exports. **Reset Offsets** clears measured head/eye neutral and manual offsets while retaining body, position and expression calibration.

Vertical gaze uses MediaPipe eyeLookUp/eyeLookDown, with measured eye neutral and optional manual adjustment. Eye pixels stay clipped to the configured regions, retain their pixel styling, and preserve independent blinking and expression textures/states. Facial overlays still need to be enabled for an imported skin.

Automated regressions cover 15°, 30° and 45° camera-relative rotations, mixed camera axes, legacy profiles, fresh-sample coverage, outlier rejection, live controls and the authenticated OBS relay. No physical smartphone was used for these tests. See VERIFICATION.md for the required hardware checks.

## Tracking improvements in 1.2.3

Motion smoothing now adapts to angular speed: it steadies small resting movements and responds faster to deliberate turns and arm movements. The existing Smoothing control still applies. Reliable joints tolerate small confidence dips without repeatedly dropping out; weak new detections and genuinely missing joints are still rejected, and raw confidence remains visible in diagnostics.

Camera inference uses video-frame callbacks and immediately considers the latest image when the worker finishes, with one frame in flight. A watchdog keeps capture progressing if frame callbacks are suspended, and pending camera/bitmap requests are cleaned up when stopping or restarting. Capture timestamps now include resizing and transport in the latency measurement. Adaptive input resolution uses measured inference cost instead of a resetting FPS counter.

The official lightweight pose model is retained. A fixed-frame comparison with the full model did not improve forearm observation coverage on the supplied test clip. No universal detection accuracy or FPS claim is made; real lighting, camera placement, occlusion and competing GPU load still matter.

## Arm tracking and blinking in 1.2.2

Visible shoulders and elbows now keep the upper arm moving when the wrist leaves the frame. The forearm retains its own tracking-loss behavior and recovers when its wrist is detected again. Straight-arm bend frames are transported between observations to avoid abrupt twisting at shoulder height. Arms-only capture is allowed even with face, torso, and hand tracking disabled. Changing the arm model or skin while capturing restarts tracking with the matching rig width.

Arm and elbow rotations follow measured joint directions directly. Old saved per-limb rotation offsets are ignored because independently rebasing each joint distorted the solved chain. The arm step in calibration checks visibility; head/neck and torso neutral calibration still work. Existing profiles remain usable.

Blinking now covers the original eye pixels from top to bottom instead of shrinking the eye upward. Left and right eyes remain independent, and automatic blinking has a gradual close/hold/open cycle. Optional expression eye textures use the same clipping direction.

## Fixes in 1.2.1

The head underside now uses Minecraft's front-to-back texture orientation, including the outer head layer. The same shared correction also fixes the exterior undersides of body and limb boxes; internal joint caps retain their adjacent-row mapping.

The camera/microphone dialog now has **Remember this choice on this computer**, checked by default. Allow an input once with this checked to retain access after app restarts. Camera and microphone grants are independent. Cancel never grants access; unchecking Remember allows access only for the current app session. Saved grants apply only to the studio main window at its own local origin. **Settings → General settings → Reset saved camera & microphone access** clears them; restart the app to ask again. Windows privacy controls still apply.

## GitHub updates

Official releases: https://github.com/BimbolsOFC/Voxel-Studio/releases. Install `Voxel-Studio-Setup-1.2.0.exe` once if using 1.1 or earlier; those versions do not contain an updater. From 1.2, the packaged Windows app checks on startup and every four hours, downloads newer stable releases in the background, and shows **Update ready** in the header. Open **Updates → Restart & install** when ready. Tracking and OBS output stop during installation. Your stored profiles, assets, and calibration remain in the same user-data directory.

The update feed is public and needs no GitHub token. Only signed release metadata from the embedded Voxel publisher key is accepted. Installer size, SHA-256, stable version, repository URL, and HTTPS redirects are checked before installation; the installer is checked again immediately before execution. Downloads can resume from a fully verified cached file after restarting offline. A failed check does not stop local capture. The installer remains an unsigned Windows development build; the update signature is separate from an Authenticode publisher certificate.

Publishers: keep `.release-keys/voxel-update-private.pem` private and backed up. Run `npm run desktop:pack`, then `npm run release:sign`; upload the generated installer plus `release/voxel-update.json` together to a stable Latest release tagged `v<package version>`. The signing script rejects a key that does not match the shipped public key. This repository does not contain signing keys, user settings, or personal input videos. See `AGENTS.md` for the release checklist.


## Rework in 1.1

The main window is a motion-capture workspace: camera on the left, live avatar on the right, a compact tracking column, and measured diagnostics below. It fits 1920 × 1080 without page scrolling. Drag either divider to resize; camera, tracking settings, and diagnostics can be collapsed. Settings and input lists remain available without large dashboard cards.

The player rig now has 20 named joints with Java player proportions and shoulder pivots at ±5,22: head, neck, torso, pelvis, shoulders, upper arms, elbows, wrists, hips, upper legs, knees, and ankles. Wrist rotation moves the hand segment rather than the whole forearm. Upper-arm and forearm orientations are solved independently, and legs use their own parent frame. The skin UV caps and transparent secondary-layer handling were corrected.

Tracking no longer requires hips to be visible before solving arms. The seated fallback derives a chest frame from visible shoulders. Missing joints hold independently for the configured interval, then fade to rest; rendering uses bounded angular velocity and motion-dependent quaternion smoothing. Root translation responds to upper-body/full-body movement without changing bone lengths. Calibration includes the head and neck together. Recalibrate after changing cameras or moving from the old rig.

Mirror preview flips only the camera display. It does not swap anatomical joints. Mirror movement is a separate optional tracking setting, disabled by default. In the studio model basis, +X is anatomical left, +Y is up, and +Z is the player's front.

Debug mode shows detected body, face, and hand points, the live rig skeleton, joint rotations, confidence values, inference input dimensions, render/tracking FPS, and pipeline latency. Body scores come from landmark visibility; face/hand indicators represent detection presence, not a calibrated probability. Coordinate axes can be enabled in Scene settings. Diagnostics graphs plot actual measurements.

OBS and the main preview now share an absolute animation clock. A separate native **Output window** is available for OBS Window Capture; it has no controls, camera, or microphone permission. Browser Source output remains transparent and authenticated.

Two separately built Fabric companions are included for **26.3** and **1.21.1**. The 26.3 companion adds the integration described above; the older build retains local tracking and its original CPM adapter. See `minecraft-companion/README.md` for precise support and limitations. The standalone app works without the mod.

**Previous verification:** 72 TypeScript tests cover math, configuration, motion, skins, blinking, confidence, smoothing and capture scheduling. Additional checks include five relay integration tests, updater and permission tests, rendered rig/skin checks, recorded-video tracking comparisons, native output-window checks, four Java unit tests, and a real Java-to-relay transport check. See `VERIFICATION.md` for version-specific evidence and remaining manual checks. This is an unsigned development release, not a claim of tested compatibility with every webcam, game mod, or computer.

## Install and use

1. Run **`release/1.3.0-local/Voxel-Studio-Setup-1.3.0.exe`** on Windows 11 x64. This is an unsigned development release; it has no publisher certificate.
2. Launch **Voxel Studio** from your Start menu or desktop shortcut.
3. Use **Avatar → Import skin** to select a 64 × 64 or legacy 64 × 32 Minecraft PNG. The included explorer skin is an original, built-in asset.
4. Click **Start capture**, grant camera permission, and look naturally at the monitor. Enable the microphone separately for audio lip sync.
5. Click **Calibrate** to capture your neutral head, shoulders, resting arms, and neutral face. Enable body tracking and keep the relevant joints in view. Settings → Face tracking controls smoothing, confidence, dead zones, sensitivity, rotation limits, and loss hold time.
6. Open **OBS setup** to copy your private Browser Source URL.

Closing or minimizing the window keeps the app running in the system tray. Double-click the tray icon to restore it. Use **Quit Voxel Studio** in the tray menu to release the camera, microphone, hotkeys, and relay.

The unpacked executable at `release/win-unpacked/Voxel Studio.exe` can also run without installing; keep its entire directory together. No Node installation is needed for either packaged option.

## What is implemented

| Area | Behavior |
| --- | --- |
| Minecraft avatars | Per-face pixel UV mapping; classic/slim arms; legacy conversion; secondary layers; independently moving head, torso, arms, elbows, wrists, legs, and knees; rigid or articulated joints. |
| Tracking | MediaPipe Face, Pose, and Hand Landmarkers run in a dedicated worker with local WASM and local models. Face transformation matrices, 52 blendshapes, world-space limb retargeting, analytic two-bone IK, relative quaternion rotations, confidence checks, and frame backpressure. |
| Face | Independent blinking, eye direction, brows, jaw opening, smiles, configurable face regions, nine expressions, per-expression texture/state overrides, and optional face-layer disabling. |
| Hands | Independent hand detection, wrist orientation, open palm, fist, pointing, peace sign, wave detection, and gesture-triggered expressions. Standard hands remain cuboids. |
| Lip sync | Face, microphone, or combined input; Web Audio RMS analysis; sensitivity; noise gate; live input meter; mute; five mouth states; smoothed face and jaw values. No microphone playback or recording. |
| Calibration | Four captures, named local profiles, resettable offsets, mirror, sensitivity, smoothing, dead zones, confidence, last-pose hold, and a smooth return to idle on loss. Select saved profiles in the Setup guide. |
| Scene | Transparent/solid/green/image/video backgrounds; blur and brightness; light and shadow settings; orbit/pinch/pan; framing presets and saved custom camera; avatar transform; multiple decorative objects; secondary avatar. |
| Motion | Breathing, idle head/arm movement, wave, dance, laugh, surprise, blending, GLB/AnimationClip imports, and keyboard bindings. |
| Models | Self-contained glTF 2.0 `.glb` imports, node/bone mapping, bind-pose preservation, embedded animation clips, bounded mesh/vertex/file sizes, and rejection of external resources. |
| OBS | Transparent, menu-free output, authenticated WebSocket pose/state sync, scene assets, reconnect with backoff, 30/60 FPS targets, configurable output dimensions, setup tutorial, and a copyable URL. |
| Phone | Front-camera browser tracker with responsive controls, quality settings, single-use pairing code/QR, HTTPS-only LAN transport, and revocation from the studio. The phone sends pose values, never video. |
| Storage | Preferences, skin, model, animation, background, avatar presets, expression edits, hotkeys, calibration profiles, and custom camera persist locally. Complete profile export/import and a destructive-data confirmation are included. |
| Desktop | Installer, application icon, tray, minimize/close to tray, global shortcuts, device selectors, stable local origin, restricted IPC, context isolation, sandboxing, and disabled Node access in the renderer. |

## OBS Studio

1. Keep Voxel Studio running, including when minimized to its tray.
2. In OBS, add **Sources → + → Browser**.
3. Paste **Copy OBS source URL** from the app. A normal desktop session uses `http://localhost:4185/?overlay#token=…`.
4. Set the Browser Source width and height to the values shown in the app, normally **1920 × 1080**. Set custom FPS to **30** or **60**, matching your chosen target.
5. Keep OBS's default transparent Browser Source CSS. The overlay clears its WebGL canvas to alpha and has no menus or camera access.
6. Disable **Shutdown source when not visible** to avoid interruptions.

Expressions, skin, settings, animation selection, imported model, and scene objects synchronize. The preview background is intentionally excluded from transparent OBS output. Place stream backgrounds in OBS, or use Display/Window Capture with the app's solid/green background if needed.

Session keys are regenerated when the app/relay restarts. Copy a new source URL after restarting. The overlay reconnects automatically during temporary disconnections within the same relay session. Do not share source URLs: they authorize access to your rendered avatar state and selected scene assets. Overlay credentials cannot publish poses or upload assets.

This app does not install an operating-system virtual camera. Use OBS Virtual Camera to send the composition to Discord or another conferencing app.

## Phone tracking

The desktop app and OBS work entirely on loopback by default. A phone cannot use another computer's `localhost`. Phone camera permission requires a trusted secure origin, so plain HTTP LAN pairing is deliberately rejected.

For phone use:

1. Put the computer and phone on the same trusted private network.
2. Create a local HTTPS certificate containing **localhost**, **127.0.0.1**, and the computer's private LAN IP. A tool such as [mkcert](https://github.com/FiloSottile/mkcert) can create one. Install/trust its local CA on both devices, following that tool's device-specific instructions. Do not share the CA private key.
3. Quit the studio from its tray. Launch the installed executable with these environment variables in PowerShell, replacing the example paths and address:

```powershell
$env:VOXEL_LAN = '1'
$env:VOXEL_TLS_CERT = 'C:\certs\voxel.pem'
$env:VOXEL_TLS_KEY = 'C:\certs\voxel-key.pem'
& "$env:LOCALAPPDATA\Programs\Voxel Studio\Voxel Studio.exe"
```

If you chose a different install directory, launch that executable instead. Permit the app's port **4185** on your **private** firewall profile for the phone connection. Do not port-forward this service on your router.

4. The app opens its local HTTPS origin. Select **Use phone → Generate code**.
5. Scan the QR code or open the listed private HTTPS address on the phone. Enter the six-digit code within two minutes. Codes are single-use and rate limited.
6. Start the phone camera. The desktop stops its own camera when phone poses arrive. Calibrate from the desktop while the phone tracks you.
7. Use **Revoke phone access** to disconnect the phone. Restart without LAN environment variables to restore loopback-only mode.

Phone inputs are retargeted and calibrated on the desktop before forwarding to OBS. A phone session expires after eight hours. Only one phone can publish at a time. iOS/Android camera permission and certificate trust steps vary; real-device compatibility still needs hardware testing. This is a mobile browser companion, not a native Android or iOS installer.

## Skins, models, and animations

### Skins

- PNG only, 64 × 64 or 64 × 32, maximum 100 KB.
- Auto-detection checks transparent pixels used by slim-arm skins. Opaque or ambiguous exports need **Settings → Avatar & skin → Arm model** set manually.
- Secondary texture layers can be toggled. Bilinear texture smoothing and mipmaps are disabled.
- The optional facial layer affects explicit rectangles within the 8 × 8 head front. Configure each eye, eyebrow, and mouth rectangle in Face regions & expressions. Imported skins disable this layer until you opt in; original skin pixels are animated instead of adding generic cartoon features. Each feature can be disabled. The outer hat/hair layer renders above the facial layer.
- Expression texture overrides accept small PNGs up to 64 × 64 and 30 KB. Eye/brow overrides are resized to their pixel regions; mouth overrides replace the selected expression's mouth region.

### GLB models

Export **glTF 2.0 binary (.glb)** from Blockbench with textures and buffers embedded. Imports reject external resource URLs, files over 25 MB, over 500 meshes, over 1,000 nodes, or over one million vertices.

Use **Settings → Custom models** to map `head`, `torso`, `leftArm`, `leftElbow`, `rightArm`, `rightElbow`, `leftWrist`, `rightWrist`, `leftLeg`, `leftKnee`, `rightLeg`, `rightKnee`, `neck`, `pelvis`, shoulder/hip pivots, and ankles to model nodes. Unmapped nodes keep their bind pose. Rig rest axes should match the studio's convention: Y up, Z forward, limbs hanging down local -Y. Models with substantially different joint axes need preparation in Blockbench. Compressed Draco/KTX assets and raw `.bbmodel` project files are not supported.

### Animations

Use **Animation library → Import animation** for a GLB containing animation clips, or Three.js `AnimationClip` JSON. The first GLB clip is used. Clip duration is capped at ten minutes and 1,000 tracks. Tracks must match the target model's node names. The built-in rig names are the bone names listed above. The editor supports one imported clip at a time; save/export profiles to retain alternate clips.

The expression workshop has Preview expression and Automatic tracking controls. Hotkeys also select expressions. Wave, laugh, and surprise finish after four seconds. Dance loops until another motion is selected.

## Hotkeys

| Action | Default focused-app key |
| --- | --- |
| Happy / Angry / Surprised / Sleeping | 1 / 2 / 3 / 4 |
| Wave / Dance | 5 / 6 |
| Calibrate | C |
| Microphone mute | M |
| Start/stop camera | T |
| Switch saved avatars | V |
| Search settings | / |
| Restore hidden UI / close dialog | Esc |

Click a binding under **Settings → Hotkeys**, then press a key. Desktop global bindings use **Ctrl + Alt + the selected alphanumeric key**. Windows or other apps can reserve a shortcut; the registration result appears in the hotkey settings. No global key listener records typed input. Browser-focused shortcuts are ignored while typing in fields.

## Local data and privacy

- MediaPipe inference, webcam capture, and microphone analysis happen on the device. Models and WASM are bundled in the installer.
- The app does not record camera/audio, make cloud inference calls, or upload biometric data to external services.
- Normal runtime traffic is only to the built-in loopback relay. Enabling phone mode adds a private, encrypted LAN connection. Scene assets and numerical avatar poses cross that connection; camera frames do not.
- Preferences use localStorage; larger assets and saved avatars use IndexedDB. The desktop uses a stable local origin (`localhost:4185`) so settings survive restarts. Changing the port or HTTP/HTTPS origin creates a separate storage namespace; export/import a profile to transfer settings.
- **Settings → General settings → Export complete profile** includes the selected skin, model, animation, background, settings, and active calibration. Saved alternate wardrobe/calibration entries remain local; export each active preset if you want to back up every variant.
- **Delete all local data** asks for confirmation, then removes this origin's Voxel Studio storage. It does not erase the exported files you saved elsewhere. Quit the app to clear in-memory relay assets/session keys.
- No automatic updater or telemetry service is configured in this development release. Update by installing a new build with the same app identity; export a backup first.

## Development requirements

- Node.js **22.12+** or **24 LTS**, npm, Windows 11 x64 for installer packaging.
- A WebGL 2 capable GPU, working camera, and optional microphone. Enable hardware acceleration.
- A modern Chromium browser can be used to develop the renderer. The delivered product is the Electron application.
- Internet is needed to install npm dependencies, download official model assets if absent, and download Electron/NSIS during the first packaging build. It is not required for normal desktop tracking after packaging.

```powershell
npm ci
# If your npm installation blocks dependency lifecycle scripts:
node node_modules/electron/install.js

# Only needed when local public/models or public/wasm assets are absent:
npm run models

npm run build
npm run desktop
```

Additional commands:

```powershell
npm run dev                 # Vite renderer :5173 + development relay :4173
npm run build               # strict TypeScript + Vite production output
npm start                   # serve production renderer + relay on :4173
npm test                    # 23 math/configuration/motion regression cases
npm run test:relay          # real local HTTP/WebSocket integration tests
npm run desktop:pack        # Windows x64 NSIS installer in release/
npm run desktop:unpacked    # unpacked Electron app
```

Run the app only after a production build; `npm run desktop` serves `dist/`. `PORT` controls the standalone development relay; `VOXEL_DESKTOP_PORT` controls the desktop origin (default 4185).

Browser QA uses the optional [Playwright CLI](https://github.com/microsoft/playwright-cli):

```powershell
playwright-cli open http://127.0.0.1:5173/ --browser=msedge
playwright-cli run-code --filename=tests/rework-browser.js
playwright-cli run-code --filename=tests/tracking-smoke.js
```

These QA scripts are intended for disposable test profiles. The reference replay test needs the provided video fixture in the workspace; it is not bundled with the installer or source archive. The inference smoke test temporarily supplies Google's published test portrait through a canvas stream; it never opens a real camera. The application itself always uses actual selected device input.

### Architecture

- `src/engine/skin.ts`: skin validation, legacy conversion, UVs, nearest-neighbor textures.
- `src/engine/avatar.ts`: articulated rig, expressions, accessories, animation mixer, GLB validation/retargeting.
- `src/engine/tracking.worker.ts`: local landmarker inference; `tracking.ts`: capture and Web Audio.
- `src/engine/math.ts`: quaternion calibration, mirroring, gestures, and mouth states.
- `src/engine/retarget.ts`: world-space chest/limb frames, per-segment inverse rotations, seated fallback, and face/body coordinate alignment.
- `src/engine/rig.ts`: Java geometry, named joints, per-joint recovery/limits.
- `src/engine/face.ts`: explicitly selected original-skin pixel regions.
- `src/components/CaptureWorkspace.tsx`: resizable live capture and diagnostic panels.
- `src/engine/scene.ts`: Three.js renderer, camera, lighting, resources, measured render FPS.
- `src/engine/relay.ts` and `server/index.mjs`: role-separated sessions, synchronization, scene assets, pairing, heartbeat, bounded messages, and reconnect.
- `electron/main.cjs` and `preload.cjs`: native lifecycle, permission dialogs, sandboxed bridge, tray, global shortcuts.
- `scripts/models.mjs`: official model downloads and ESM wrappers for the pinned MediaPipe Emscripten factories. The wrapper supplies MediaPipe's async loader hook and a strict-mode debug binding; it does not use eval or relax the CSP.

## Performance and verification

High targets 60 render FPS / 30 tracking FPS; medium and low reduce input width, frequency, and pixel ratio. Backpressure allows only one inference in flight. Adaptive mode reduces resolution when tracking falls behind. Rendering and tracking use separate loops, with GPU inference in an OffscreenCanvas when available, automatic CPU fallback, and GPU WebGL rendering. Live FPS counters are measured, not target values.

The included tests cover quaternion/IK calibration, clamping, gestures, mouth states, malformed model rejection, settings validation, session authorization, OBS synchronization/reconnect snapshots, asset roles, and insecure-phone rejection. Browser checks cover legacy/slim skins, transparent skin layers, Java geometry and pivots, settings/panel persistence, explicit facial regions, synchronized animation evaluation, custom GLB clips, transparent output, and the 1920 × 1080 workspace. The Electron production renderer was checked for bridge availability, absence of Node globals, real-worker replay of the supplied reference camera segment, neutral head/neck calibration, a separate transparent output window, and denied microphone handling.

This is a development build. Actual webcam motion accuracy, hand occlusion recovery, arbitrary Blockbench rigs, OBS Studio capture, Windows installation on another PC, global shortcut conflicts, and iOS/Android devices still need real hardware testing. No claim is made that every computer will reach the target rates. The virtual test environment produced much slower tracking than the target when all three landmarkers ran together; use low/medium, CPU/GPU selection under Performance, or disable unneeded hand/body tracking on constrained devices.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| Camera denied or missing | Enable camera access in Windows privacy settings and in the app permission dialog. Close other apps using it. Select the input under General settings and restart capture. |
| Microphone missing / denied | Select an audio input before enabling it. Check Windows microphone access. Face-only lip sync works without a microphone. |
| Models cannot initialize | In source builds, run `npm run models` and rebuild. Keep the whole unpacked app directory together. Check that `dist/models` and `dist/wasm` are present. |
| Blank preview | Enable GPU acceleration and check GPU drivers/WebGL 2 availability. Try the low performance preset. |
| Face hidden or displaced | Adjust facial regions, or disable Enable skin facial animation for your skin. Reset calibration and recapture a neutral face. |
| Arms point strangely | Ensure shoulders, elbows, and wrists are visible, and recalibrate. Custom rigs must have suitable rest axes and correct bone mappings. |
| Low tracking FPS | Turn off hands/body you do not need, reduce input resolution/FPS, improve lighting, and reduce competing game/GPU/CPU load. |
| Overlay is frozen | Keep the app running. Check relay status, confirm the Browser Source URL uses the current session, and use OBS “Refresh cache of current page”. |
| Desktop cannot start | Ensure another app is not using port 4185. Quit duplicate studio instances from the tray. A custom desktop port needs a new imported profile because storage origins differ. |
| Phone pairing fails | Use trusted HTTPS on both devices, the same private network, a current code, and the correct private IP/port. Plain HTTP is intentionally blocked. |
| Imported GLB rejected | Export glTF 2.0 binary with embedded textures/buffers and without Draco/KTX compression. Reduce node/mesh/vertex counts. |
| Shortcut unavailable | Choose a different key; Windows or another app may already own Ctrl+Alt+that key. |
| Storage full / missing preset | Export the active profile, remove unneeded presets/assets, and import the backup. Browser/private/incognito storage does not necessarily survive closing. |

## Third-party references

Uses [React](https://react.dev/), [Three.js](https://threejs.org/), [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe/tree/master/mediapipe/tasks/web/vision), [Electron](https://www.electronjs.org/docs/latest/tutorial/security), [Vite](https://vite.dev/), Lucide icons, ws, Zod, and QRCode. Dependency licenses are retained in the source installation and Electron's bundled notices. The official MediaPipe face/pose/hand model bundles retain their upstream licensing. This project is not affiliated with Mojang or Microsoft.
