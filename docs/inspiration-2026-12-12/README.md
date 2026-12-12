# Three modes and inspiration-video implementation

Local 1.3.0 desktop candidate, unpublished. This extension is mandatory scope in [PROGRESS.md](../../PROGRESS.md); the full original upgrade remains incomplete.

## Choose a mode

The top bar offers **VTuber Mode**, **Username Mode** and **Minecraft Mode**. VTuber uses the existing avatar capture/rendering pipeline. Minecraft opens the existing real companion manager, tracking settings, cinematic controls and diagnostics for Fabric 26.2/26.3. These two modes preserve their shared tracking session. Username is an independent camera workflow; entering it stops and unmounts the local avatar camera, microphone, worker and studio connection. Returning to avatar capture requires explicitly starting tracking again.

Mode choice and Username preferences persist. Cameras never start automatically. Username preferences use a separate local storage entry and do not replace avatar settings, calibration, skins, saved scenes or models. Active avatar profile export does not currently include these separate mode preferences. If a phone is capturing remotely, stop its camera on the phone when it is no longer needed; changing desktop modes does not remotely stop that device.

## Username Mode

1. Select Username Mode, choose a local/virtual camera, then click **Start username camera**. Changing camera devices stops capture; start again to use the chosen camera.
2. Enter 1–32 letters, numbers, spaces, underscores or hyphens. The original bitmap font includes case-sensitive ASCII glyphs, digits and those separators; it uses no downloaded font or Mojang asset.
3. Adjust height, size, whole-nametag opacity, black-background opacity and smoothing. The white text remains readable when the camera is mirrored. FPS is a requested tracking limit; actual throughput depends on camera/model cost. Input width changes the inference bitmap size.
4. The nametag follows measured forehead/temple/chin landmarks from the existing local MediaPipe worker. Body, hands, skin and avatar models are not required. Apparent face width drives bounded perspective scaling and the gap above the head. This is a relative distance cue, not a metric distance measurement; face yaw/occlusion and camera framing can affect it.
5. Missing, invalid or stale head observations fade the tag out. Recovery resets an invisible tag at the newly observed head and fades it in instead of sweeping from an old location. One person is supported; reframe or stop if several people enter. Multiple-person association is deferred because the current single-face result has no stable identity.
6. **Show measured head landmarks** draws only fresh measured anchor points. Stop capture or leave the mode to release the local tracks/worker.

## OBS output and privacy

- **Camera + nametag:** click **Clean camera output · Esc to return**, then use OBS **Window Capture** for Voxel Studio. The mode bar, settings and other controls disappear. Escape restores them. Keep the application window available to the capture method; real OBS/minimize behavior needs manual testing. No recording starts automatically.
- **Transparent nametag only:** copy its dedicated OBS URL and use an OBS Browser Source. This output contains no camera video or avatar. Put it above your separately configured camera source with the same aspect ratio, contain/letterbox layout and mirror setting. A phone/virtual-camera crop or independent OBS transform must be matched manually.
- The relay transports only the bounded username/style/head-anchor metadata. It never receives this mode's video or audio. A valid local studio connection can publish; viewer/phone/Minecraft clients cannot inject tags. Minecraft clients never receive the nametag packets. New viewers receive no stale head snapshot, and outputs hide absent/stale input.
- Treat the URL as private: it contains an output session key and changes when the app/relay restarts. Credentials are not stored in Username preferences. No new unauthenticated endpoint was added.

## Optional virtual-avatar nametag

In VTuber Mode, open Settings → Avatar & skin → **Show avatar nametag**. It uses the existing Avatar name with the original pixel glyphs. Height, size and opacity are live controls. The camera-facing sprite follows the built-in Minecraft head rig and uses actual 3D perspective attenuation in preview and clean avatar output. It is hidden for empty names and custom GLB models; universal custom-model name anchoring is not implemented. Existing avatar and facial tracking remain unchanged.

## Verification and limits

- 146 application tests, 63 Node tests, TypeScript and production build pass. New regressions cover real-landmark anchor geometry, malformed data, proximity, mirror/contain layouts, rate-independent smoothing, loss/recovery, separate preferences, original glyphs, channel authorization/bounds/rate limits and no stale/Minecraft delivery.
- Seven production-browser groups passed using the supplied prerecorded reference clip through browser video capture and the **unmodified production MediaPipe/WASM worker/models**. The final current run observed 234 unique inferred frames (223 with a face, 11 without). This is actual model inference on recorded human imagery, not a production simulated-pose path and not a physical-camera acceptance test.
- Four packaged native mode groups passed real controls, both Minecraft manager targets, settings/dialog reachability below the mode bar, separate preferences and camera-off restart. Existing packaged startup/migration/output isolation, six OBS protocol-fixture groups and four diagnostics/safe-mode groups also passed.
- The mode-bar overlap caught by UI QA was fixed in the packaged candidate. A fixture-generated invalid-model warning in an earlier presentation screenshot was removed by capturing a fresh disposable native profile. Failed/historical logs remain in the work directory.
- Fabric companion source/JARs are unchanged in this extension. Both existing modern JARs retain their previously verified 29-test/startup/transport evidence; 1.21.1 retains 15 Java tests. New nametag packets are deliberately excluded from Minecraft transport, with regression coverage. No new gameplay, shader-pack or authored-model pass is claimed.
- Physical cameras, real OBS application/capture/alignment, sustained jitter/occlusion/distance/low-light behavior, installed NSIS upgrades and Canva/PowerPoint UI import remain unverified. Use the appended [manual checklist](../upgrade-2026-12-12/MANUAL-ACCEPTANCE.md).

The updated presentation retains 15 editable PT-PT slides, native notes/table/connectors, branding and BimbolsOFC credit. New screenshot assets come from the real camera-off packaged application. Clip-derived images of the reference person stay in private QA work and are not presentation/source assets.

## Reference review

Frames across all three supplied clips were inspected; audio was not assessed. The first clip shows a real-person nametag and distance-size request/change (2 s, 6 s, 10–14 s). The second shows upper-body avatar motion/head tilts and live capture controls (0–18 s). The third shows an avatar nametag and matched upper-body gestures (0–10 s). These clips informed requirements; they are not evidence that Voxel Studio passed hardware testing. Exact filenames and requirement statuses are recorded in PROGRESS.md.


## Current files

- [Unsigned local Windows candidate r7](../../release/1.3.0-candidate-20261212-r7/Voxel-Studio-Candidate-1.3.0.exe), SHA-256 417424cece61f010c66c96e395e52c710dcd82d6066493390ccdb90783da117f.
- [Editable presentation](../upgrade-2026-12-10/presentation/VoxelStudio-Presentation.pptx), [PDF](../upgrade-2026-12-10/presentation/VoxelStudio-Presentation.pdf) and [native/separate notes](../upgrade-2026-12-10/presentation/Presentation-Notes.md).
- [Machine-readable evidence](EVIDENCE.json). Recoverable source/checkpoint/checksums are outputs/VoxelStudio-Candidate-20261212-inspiration-Source.zip and its matching JSON / SHA256SUMS-Candidate-20261212-inspiration.txt, relative to the workspace root.

The next original software requirement is named expression presets/import/export/temporary-toggle activation. Full upgrade completion and publication are not claimed.
