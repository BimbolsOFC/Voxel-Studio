# Current implementation-pass checkpoint

See [FINAL-PASS.md](FINAL-PASS.md), [EVIDENCE.json](EVIDENCE.json), [manual acceptance](MANUAL-ACCEPTANCE.md) and [the compatibility matrix](../upgrade-2026-12-10/COMPATIBILITY.md).

Current installer: [unsigned Windows r5 candidate](../../release/1.3.0-candidate-20261212-r5/Voxel-Studio-Candidate-1.3.0.exe). Current recoverable source is outputs/VoxelStudio-Candidate-20261212-final-pass-r2-Source.zip, with matching checkpoint and SHA-256 files. Previous r2/source-stage2 links below are historical.

Implemented in this pass: scene hierarchy/overlays, robust body/face calibration, optional native OBS controls, shared Minecraft face-only validation and estimated CPM finger channels, avatar favorites/search/duplication, native diagnostics/safe mode, and stale OBS status recovery. Current verification: 136 app / 60 Node, 29 Java per modern target and 15 legacy, TypeScript/build, isolated native/production-client checks. Full original upgrade and physical acceptance remain incomplete.

## Safe startup and diagnostics

Settings → Diagnostics shows actual available measurements and exports a private-data-free status report. GPU utilization remains unavailable. For startup problems, close the app fully (including tray) and launch `"<installation>/Voxel Studio.exe" --voxel-safe-mode`. This mode skips imported content, tracking and optional native integrations without changing saved profiles/assets. Close safe mode and start normally to restore the usual studio. It is not a reset or an asset-repair tool.

## Optional OBS control

Enable the real OBS WebSocket 5 server in OBS Tools, then explicitly connect from Settings → OBS integration using its loopback address and password. Remembering the password uses Windows encryption; forgetting is separate from studio asset deletion. No connection/recording/streaming starts automatically. Pairing grants the approved phone the displayed control scope. Commands fail offline and are never replayed. Automated checks used a local protocol fixture, not real OBS.

## Historical previous checkpoint

# Voxel Studio recovery candidate — 12 December 2026

This is a local, unsigned 1.3.0 development candidate, not a finished upgrade or public release. The completed tracking, automatic expressions, phone controls, authenticated Deck and modern Fabric adapters remain intact. This recovery adds saved scenes with local media, session undo/redo, configurable hotkeys, paired-phone scene switching and a verified reconnect-status fix.

## Local files

- Windows installer: [final candidate](../../release/1.3.0-candidate-20261212-r2/Voxel-Studio-Candidate-1.3.0.exe).
- Minecraft Fabric [26.2 companion](../../public/companions/voxel-capture-fabric-26.2-1.3.0.jar) and [26.3 companion](../../public/companions/voxel-capture-fabric-26.3-1.3.0.jar). Select the JAR for the exact game version. Both require Java 25; the manager chooses the correct target. Retained 1.21.1 is separate.
- [Editable presentation](../upgrade-2026-12-10/presentation/VoxelStudio-Presentation.pptx), [PDF](../upgrade-2026-12-10/presentation/VoxelStudio-Presentation.pdf), [presenter notes](../upgrade-2026-12-10/presentation/Presentation-Notes.md) and [presentation package](../upgrade-2026-12-10/VoxelStudio-Presentation-Package.zip).
- [Verification and manual checks](VERIFICATION.md), [sanitized evidence](EVIDENCE.json), [compatibility matrix](../upgrade-2026-12-10/COMPATIBILITY.md), [full checklist/resume point](../../PROGRESS.md).

The source checkpoint and SHA256SUMS are alongside the application folder in workspace outputs, labeled `Candidate-20261212-stage2`. The ZIP includes all three adapters and Gradle wrappers, shared core, app/shared command validator, tests, current documentation/presentation and root PROGRESS. It excludes private keys, user profiles and build caches. Older installer/source/presentation snapshots are preserved.

The final candidate passed 114 app tests, 51 Node tests, TypeScript/build, browser checks and isolated native executable QA. NSIS installation/upgrade was not executed. Phone camera/inference and wake locks were simulated; no physical hardware or actual OBS/gameplay/shader-pack/model compatibility pass is claimed. Canva/PowerPoint UI import remains untested. All remaining requirements stay in PROGRESS.md.

## Using scenes

Open Settings, then Scene & camera. Save a named preset after choosing the scene. To retain a freely orbited camera, first choose Save current orbit. Presets retain scene-only settings and the background file, independently of skin, tracking and calibration. Undo/redo lasts for the session. Configure SceneNext/Undo/Redo under Hotkeys. Existing profiles get these actions unbound to preserve earlier shortcuts; new profiles use N/U/R. Desktop global keys use Ctrl+Alt+the configured key.

On the paired phone, edit a Virtual Stream Deck button and choose Next saved scene. It cycles the computer's presets and reports actual success/failure. Commands are never queued across reconnect. The phone receives no stored background files. The active profile export includes its current scene; saved preset-library export is not implemented.
