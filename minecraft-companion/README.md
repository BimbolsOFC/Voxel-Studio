# Voxel Capture — Fabric companions

Voxel Capture receives the desktop application's corrected pose. It changes render-model transforms only: no entity movement, look direction, hitbox, physics, combat or server-authoritative gameplay changes. The mod never opens a webcam or microphone. Voxel Studio also works without Minecraft.

## Supported builds

| Build | Runtime | Features |
| --- | --- | --- |
| `26.3/` — `voxel-capture-fabric-26.3-1.3.0.jar` | Minecraft 26.3, Java 25, Fabric Loader 0.20.1+, matching Fabric API | Full integration: local pairing, visual tracking/blending, CPM channels, controls, events, cameras, isolated studio, optional server synchronization. |
| Root — `voxel-capture-fabric-1.21.1-1.3.0.jar` | Minecraft 1.21.1, Java 21, Fabric Loader, matching Fabric API | Retained local tracking/CPM adapter, automatic pairing and blending. Advanced 26.3 game cameras, events, settings screen and multiplayer transport are not backported. |

Forge/NeoForge binaries and direct `.cpmmodel`, `.cpmproject`, `.bbmodel` import are not included. Standalone custom models use embedded GLB. Never install both companion builds in one mods folder.

## Install and pair through the desktop app

1. Install the desired Fabric instance and the matching Fabric API using your launcher. Start it once to finish launcher setup, then close Minecraft.
2. In Voxel Studio open **Minecraft link → Instances**. Official Launcher, Modrinth, CurseForge and Prism instances are inspected. Use **Choose instance folder** for custom locations; a custom Modrinth data root with `app.db` is also supported. Unverifiable game versions/loaders are blocked rather than guessed.
3. Choose **Install Mod** and review the native confirmation. Only the companion JAR and its configuration/pairing files are provisioned. Old managed files are preserved under `config/voxel-studio-backups/`. An older manually installed Voxel Capture copy can be adopted through Update after reviewing its backup and new pairing identity. Repair can preserve and reset corrupt owned settings or identity, requiring fresh approval when credentials change. Duplicate copies, linked paths and incompatible dependencies require attention first.
4. Start that Minecraft instance. Approve its labeled pairing request in Voxel Studio. Approval is remembered for that installed instance; hourly connection keys renew automatically. Restarting Voxel Studio does not require copying credentials.
5. Start and calibrate tracking in Voxel Studio. With a low phone camera, look naturally at the monitor and use **Recenter head**. This uses the existing desktop calibration exactly once. Minecraft performs only its model-coordinate conversion.
6. Use **Disconnect** in the desktop workspace to revoke the connection. **Connect** allows the installed mod to request pairing again. Update and Repair use the same review/backup process. Open Mods Folder does not create or alter mods.

Secrets are absent from the UI, telemetry, source packages and multiplayer payloads. The installed bootstrap key lives only in the instance's private configuration; the desktop registry stores its hash. Keep these local files private. Pairing is loopback-only, protocol-negotiated and explicitly approved. HTTPS loopback requires a certificate trusted by Java. Discovery is read-only. Filesystem actions use native main-frame IPC; there is no HTTP installation endpoint.

Legacy read-only session-token configuration remains available for developer setups. The desktop installer is the normal setup path.

## Tracking and blending

Head/neck, torso/pelvis, shoulders, independent arms and legs use normalized quaternions. Each part has its own confidence/loss recovery, tracking weight and sensitivity. Vanilla clothes follow their model part, and saved vanilla transforms are restored before the next player is rendered. No camera-angle calibration happens in this mod.

Balanced, Vanilla and Tracking priorities control how tracking combines with walking/sprinting, jumping, crouching, swimming, riding/sitting and item actions. Held-item and mining protection defaults on. Missing observations fade toward vanilla; network interruptions retain the last observation long enough to fade rather than instantly snapping. Emergency disable is immediate.

Vanilla player arms and legs are rigid. Elbow, wrist, knee, ankle, eye and facial motion requires authored custom geometry. The companion does not invent joints in vanilla meshes. Root translation is intentionally not applied to the game entity.

## CPM 26.3 value layers and manual mapping

A real Fabric 26.3 CPM release (`26.3v0.6.27f-fabric`) and API 0.6.27 were verified. CPM is optional, separately installed, and not redistributed. The adapter uses CPM's `registerClientGameTick`, `getAnimationMaxValue` and `playAnimation`; it controls existing named value layers, not arbitrary undiscovered rigs.

For any supported joint, default layer names use `voxel_` followed by snake-case joint and axis, for example:

```text
voxel_left_elbow_x   voxel_left_elbow_y   voxel_left_elbow_z
voxel_right_wrist_x  voxel_right_wrist_y  voxel_right_wrist_z
voxel_left_knee_x    voxel_left_knee_y    voxel_left_knee_z
```

A rotation layer maps 0 to −180°, half its queried maximum to neutral, and maximum to +180°. Define the bone pivot and keyframes in CPM. Coordinates are Minecraft model coordinates after the desktop-to-game basis conversion. Joint weights, sensitivity and held-item protection apply before value-layer playback. Do not simultaneously author two controllers for the same rotation; set that joint's vanilla tracking weight to zero if the CPM rig fully controls it.

Face defaults keep MediaPipe names, such as `voxel_jawOpen`, `voxel_eyeBlinkLeft`, `voxel_eyeBlinkRight`, `voxel_browInnerUp`, `voxel_eyeLookUpLeft` and `voxel_eyeLookDownLeft`. Values range 0–1. Blink 1 means closed; author lids moving down from the top. Signed calibrated gaze channels `voxel_voxelEyeXLeft`, `voxel_voxelEyeYLeft`, and the Right equivalents map −1/0/+1 to 0/half/max. Positive gaze is right/down. Face, microphone or combined jaw input respects the desktop lip-sync setting. The standalone Minecraft pixel-art face regions/blink renderer remain unchanged.

In **Tracking → Custom model channels**, map a source to an authored CPM layer:

```json
{
  "leftElbow.x": "stream_elbow_bend",
  "torso.y": "stream_tail_sway",
  "head.z": "stream_ears_tilt",
  "face.voxelEyeYLeft": "stream_eye_vertical_left"
}
```

Extra limbs, ears and tails work only where those layers animate the corresponding geometry. Maximum 128 mappings; layer names use letters, numbers, `_`, `-`, and `.`. This is explicit channel mapping, not automatic compatibility with every CPM model. Remote extra geometry/CPM expression playback also depends on CPM's own server/model support and requires rig-specific testing; the optional Voxel relay renders remote vanilla skeletal parts.

## In-game controls (26.3)

| Default key | Action |
| --- | --- |
| F8 | Settings screen |
| F6 | Toggle visual tracking |
| F7 | Request head recentering in Voxel Studio |
| F9 | Toggle cinematic camera |
| F10 | Next framing preset |
| F4 | Toggle reactive expressions |
| End | Emergency disable |

Remap these in Minecraft Controls. Compatible Mod Menu 21.0.2 opens the same settings screen. Settings include head/body/face toggles, sensitivity, blend strength, priorities, held-item protection and multiplayer consent. In-game visual preferences synchronize with the desktop. `/voxelcapture` reports status, `reload` reloads the configuration, and `disconnect` disables visual capture.

## Gameplay reactions (26.3)

The local player supplies damage, death, respawn, water entry, sleep, dimension/biome changes, inactivity after 60 seconds and resumed activity. Diamonds means an observed increase in diamond items in the local inventory; no ore scanning or hidden-block discovery is performed. Completed advancements come from the normal advancement update packet; initial history is a baseline, not replayed events.

Every event rule starts disabled. In **Reactions**, select expression, procedural animation, local synthesized sound, OBS overlay effect, intensity, duration, cooldown and priority. A higher-priority active reaction blocks weaker reactions. Manual expressions override automatic ones. Sounds use local application audio; add Voxel Studio application-audio capture in OBS when desired. Imported GLB animation clips apply to the standalone renderer; the game companion uses its Wave/Dance/Laugh/Surprise clips and optional CPM layers.

## Cameras, studio and OBS (26.3)

Front, third-person, shoulder, orbit and fixed modes change the client camera only, with smoothing, distance, FOV and framing presets. Normal collision checks remain enabled and world-camera distance is capped at vanilla's four blocks. Fixed mode keeps an actual world camera position while within that radius, then safely recenters. Shoulder/orbit/fixed require singleplayer or explicit server camera approval. Front/third-person remain ordinary vanilla view options. Multiplayer server rules still apply.

**Studio** opens an isolated GUI scene rendering the current player's skin, armor, held items and corrected pose. It creates no world, moves no entity and does not replace the gameplay camera. Background/color, green screen, lighting, position, framing and idle/turntable controls apply live. Escape returns to gameplay. The scene captures keyboard/mouse input while open; it is not a concurrent free-playing offscreen game renderer.

**Cameras & OBS** displays the actual isolated character image and offers a separate authenticated Minecraft Browser Source and native output window. Images stay on the local desktop relay: at most 640 pixels on the longest side and 5 FPS (2 FPS in low-performance/minimized mode), one image in flight. Transparent mode derives alpha by keying green and may remove green clothing; use the opaque background mode when that matters. Preview becomes empty after frames stop. No world frame is intentionally exported: only the opt-in studio screen is eligible, with scene identity/background checks.

For full-rate in-world recording, choose the cinematic mode and use OBS **Game Capture** for Minecraft. For isolated studio image output, use the copied Minecraft browser URL or native window. Switch back to the main workspace's ordinary OBS output for the standalone avatar. Neither OBS/native viewer performs calibration again. Physical OBS capture, custom rigs, held-item appearance and GPU-backend readback need the manual checks in VERIFICATION.md.

## Optional server synchronization (26.3)

The same 26.3 JAR can be installed with Fabric API on a dedicated server. It defaults off. The server administrator must enable `config/voxel-capture-server.json` and restart:

```json
{
  "enabled": true,
  "allowCinematicCameras": false,
  "maximumRate": 20,
  "distance": 48,
  "maximumPlayers": 32
}
```

Each player must separately enable **Multiplayer consent**. Both directions negotiate protocol 3; no compatible server means no motion packets. Sender identity comes from the authenticated Minecraft connection, not client JSON. The bounded 8 KiB payload contains only skeletal rotations and facial coefficients; position, camera images, audio, local keys and device information are excluded.

Finite/bounded normalized quaternions, allowed channels, face ranges, per-player rates and maximum peers are checked. Only consenting nearby mod clients in the same dimension receive values. Distance-based rates fall to 10 Hz beyond 16 blocks and 5 Hz beyond 32; the configured cutoff is capped at 64 blocks. Remote poses interpolate and expire; disconnect, dimension change and leaving range clear viewers. Unsupported players retain normal rendering/gameplay. Disable consent at any time. Client-only local tracking also works on ordinary servers.

Only server bootstrap to the EULA gate has been executed here. The EULA was not accepted and no server world was run. Actual two-player forwarding, permissions, distance transitions and CPM networking remain manual integration tests; do not treat bootstrap/unit tests as a multiplayer gameplay certification.

## Building and tests

26.3 uses Java 25, pinned Gradle 9.9.3 wrapper, Loom 1.19.7, Loader 0.20.1, Fabric API 0.169.0+26.3, CPM API 0.6.27 and optional compile-only Mod Menu 21.0.2. Minecraft 26.3 is unobfuscated; no old mappings are applied.

```powershell
cd minecraft-companion/26.3
./gradlew.bat build
./gradlew.bat smokeClient
```

The root 1.21.1 build uses Java 21, Gradle 8.14.3 wrapper, Loom 1.11.8, Yarn 1.21.1 build 3 and Fabric API 0.116.18+1.21.1:

```powershell
cd minecraft-companion
./gradlew.bat build
```

First builds need the official Maven/Minecraft downloads. SDKs, Minecraft JARs, third-party compatibility mods, worlds and credentials are not part of Voxel Studio's source/delivery archives. `npm run companions:bundle` copies only the two built companion JARs and creates the checked SHA-256 manifest for the desktop installer. `npm run test:minecraft-java` exercises the real Java HTTP/WebSocket client against a disposable Node relay after `writeSmokeClasspath`.

References: [official Minecraft 26.3](https://www.minecraft.net/en-us/article/minecraft-java-edition-26-3), [Fabric 26.3 guidance](https://fabricmc.net/2026/09/15/263.html), [Fabric rendering](https://docs.fabricmc.net/develop/rendering/basic-concepts), [Fabric production runs](https://docs.fabricmc.net/develop/loom/production-run-tasks), [CPM releases](https://modrinth.com/mod/custom-player-models/versions?g=26.3), [CPM API](https://github.com/tom5454/CustomPlayerModels/blob/master/Localization/wiki/start/API-documentation.md), [Mod Menu](https://modrinth.com/mod/modmenu/versions?g=26.3).
