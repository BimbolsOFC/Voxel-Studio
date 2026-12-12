# Voxel Studio 1.3.0 Preview 1

**Prerelease — the full upgrade and physical hardware acceptance remain incomplete.** This preview reuses the verified 1.3.0 Windows build; its internal version remains 1.3.0. Install manually if you choose to try the preview. It is not the stable Latest release and does not change the stable signed updater feed.

## Included

- **VTuber Mode:** live 3D avatar preview with improved face, head, upper-body, arm and hand tracking, existing inverse kinematics/smoothing and compatible-model finger channels.
- **Username Mode:** standalone local camera tracking with dynamic Minecraft-style pixel nametags, white text/translucent black background, live height/size/opacity, mirror support, apparent-head-size scaling and smooth tracking-loss/recovery. No Minecraft process or virtual avatar is required.
- **Minecraft Mode:** actual companion management, synchronization, animation blending, supported reactive expressions and cinematic controls for **Fabric 26.2 and 26.3**.
- Monitor-relative calibration/camera angle compensation; smartphone pairing/tracking and controls; authenticated **Virtual Stream Deck**.
- Scene presets, undo/redo, object hierarchy, text/image overlays, avatar library/favorites/search/duplication and optional avatar nametags.
- Clean avatar/camera output and transparent nametag output for OBS; optional local OBS WebSocket controls with Windows-encrypted remembered credentials.
- Actual available diagnostics, private-data-free status exports and startup safe mode without resetting saved profiles/assets.

## Verification

The existing verified checkpoint passed **146 application tests and 63 Node tests**, TypeScript checks, the production build and packaged native checks. Username tracking was exercised with the real production MediaPipe/WASM models on prerecorded reference-video frames; it is not a physical-camera acceptance test. Unchanged companion JARs retain prior independent verification: 29 Java tests plus startup/transport per modern target, and 15 legacy Java tests. No unnecessary rebuild or repeated test run was performed for publication.

## Limitations and unfinished work

- **Unsigned Windows installer:** no Windows publisher certificate. No new signed updater manifest is provided for this prerelease.
- Physical webcam/smartphone tracking quality, low-light/battery behavior, real OBS capture/alignment/recording/streaming, shader packs/world gameplay, authored CPM rigs, two-player synchronization, target-hardware performance, actual installed upgrades and Canva/PowerPoint UI import remain unverified.
- Username Mode supports one person. Multiple-person identity association is deferred. Scale uses apparent face size, not measured distance in meters. The transparent Browser Source contains only a nametag and must match the separate camera crop/aspect/mirror; camera + tag uses clean Window Capture.
- Virtual avatar nametags target the built-in Minecraft rig. Universal GLB anchoring/finger mapping, named expression presets/import/export/temporary-toggle workflows, further recording/camera/diagnostic refinements and other original checklist items remain incomplete.
- Known optional-mod constraints: Fabric 26.2 CPM 0.6.27c was verified without Mod Menu; its Mod Menu integration has a known error. Sodium 0.9.4 + Iris 1.11.4 on 26.2 is incompatible; see the compatibility matrix for independently checked startup combinations. Startup with Iris is not a shader-pack compatibility pass.

See **PROGRESS.md**, the compatibility matrix, verification reports and manual acceptance checklist in the repository/source archive. The editable PT-PT PPTX, PDF and presenter notes preserve Voxel Studio branding and credit developer **BimbolsOFC**. Private reference videos, personal media, pairing credentials and signing keys are excluded. Third-party notices accompany this preview.
