# Final implementation-pass checkpoint — 12 December 2026

**Local unsigned 1.3.0 candidate, unpublished. The full original upgrade remains incomplete.** Current artifacts are r5; r2/r3/r4 and earlier source archives remain historical checkpoints. Nothing was signed, uploaded or published, and no certificate was purchased.

## Implemented and verified in this pass

- Cached scene-object hierarchy, actual ray picking, transforms, visibility, ordering, duplication and disposal. Text/local raster overlays render in preview and authenticated clean output and survive scene history/presets/reload. Paired controllers receive no initial studio snapshot/media.
- Fresh three-second robust seated/standing body-neutral and independent face-neutral calibration. Existing monitor-relative/head-only calibration, 15/30/45-degree regressions, arm solver, blink direction, scheduler, confidence latches and smoothing remain preserved.
- Optional native local OBS WebSocket 5 controls and approved-phone scene/record/stream commands, capability discovery and events, bounded requests/reconnect and no replay. Passwords remain native with optional real Windows encryption. Fixed delayed status replies overwriting newer events, with a regression that fails against the archived pre-fix module.
- Shared Minecraft validation ignores MediaPipe's `_neutral` metadata and accepts valid face-only input while rejecting empty/malformed input. Ten aspect-correct estimated finger curls feed authored CPM value layers; the visual mapper and shared gates work across both modern targets. This does not implement GLB finger-bone mapping or prove physical/model accuracy.
- Avatar favorites, search, filters, rename and duplication, with atomic metadata/model-byte changes. Fixed same-name cycling using stable IDs and custom-model output synchronization; old settings are retained.
- Actual native process CPU/RAM/system memory and existing capture/connection diagnostics. GPU utilization explicitly unavailable. Diagnostic downloads omit private fields. `--voxel-safe-mode` bypasses imported content/tracking/native optional integrations without resetting saved settings, calibration or assets. Output/global-hotkey IPC now requires the exact trusted main frame.

## Automated and executable verification

| Check | Result | Scope |
| --- | --- | --- |
| Application | 136 / 136 pass, 15 files | Existing and new unit/regression suites |
| Node | 60 / 60 pass | Relay, Deck, updater, media permissions, Minecraft, OBS, diagnostics |
| TypeScript / production build | Pass | Current source and production assets |
| Fabric 26.2 | 29 Java tests, build, real production-client startup, Java transport pass | Isolated test directory; compatible cached CPM/Sodium/Iris set |
| Fabric 26.3 | 29 Java tests, build, real production-client startup, Java transport pass | Independent test directory; CPM/Mod Menu/Sodium/Iris/placeholder set |
| Retained 1.21.1 | 15 Java tests and build pass | No new legacy gameplay/model claim |
| New production-browser workflows | 8 editor + 4 calibration + 3 CPM mapper + 4 avatar groups pass | Real UI/WebGL/IndexedDB/authenticated transport; simulated poses/storage fixtures |
| Packaged native candidate | Pass | Startup/relaunch, disposable legacy-profile migration, stable origin, output isolation and all three bundled JAR hashes |
| Packaged OBS fixture | 6 groups pass | Real IPC/relay/Windows encryption; simulated OBS protocol endpoint, no real recording/streaming |
| Packaged diagnostics/safe mode | 4 groups pass | Real telemetry/download, deliberately invalid fixture model, byte-preserved data and disabled integrations |
| Package/source integrity | 28 files match current source/dist | Native modules, frontend chunks, server/shared modules, manifest and JARs; builder-normalized package metadata checked separately |
| Presentation | 15 slides/pages, native notes/table/13 connectors, no layout findings, reimport and PDF decoding pass | Real preserved application screenshots; static PDF export; Canva/PowerPoint UI not tested |

Raw evidence is in `work/final-pass-20261212/`, relative to the workspace root; sanitized machine-readable results and evidence hashes are in [EVIDENCE.json](EVIDENCE.json). Historical failed reproduction/sandbox/test runs remain available. The final Node run passes after the actual OBS race fix and fixture correction; no production timeout/security limit was relaxed. Packaging preserves appId `studio.voxel.desktop`, version 1.3.0 and the ordinary desktop origin/data directory.

## Current artifacts

- Installer: [r5 Windows candidate](../../release/1.3.0-candidate-20261212-r5/Voxel-Studio-Candidate-1.3.0.exe), 120,901,040 bytes, SHA-256 `8520d5738f532ad3e14b74c74e5441b4fd2310273afa7002162c19331f4c9db8`. Authenticode status: NotSigned. The packaged executable was launched; the NSIS installer itself was not executed.
- Companions: [Fabric 26.2](../../public/companions/voxel-capture-fabric-26.2-1.3.0.jar) and [Fabric 26.3](../../public/companions/voxel-capture-fabric-26.3-1.3.0.jar). Their exact hashes/sizes and retained legacy artifact are in [the bundled manifest](../../public/companions/manifest.json).
- Presentation: [editable PPTX](../upgrade-2026-12-10/presentation/VoxelStudio-Presentation.pptx), [PDF](../upgrade-2026-12-10/presentation/VoxelStudio-Presentation.pdf) and [presenter notes](../upgrade-2026-12-10/presentation/Presentation-Notes.md). European Portuguese, existing Voxel branding and BimbolsOFC credit preserved.
- Recoverable source: `outputs/VoxelStudio-Candidate-20261212-final-pass-r2-Source.zip` and its matching Checkpoint.json / SHA256SUMS file. This verified archive contains app/adapters/shared code, tests, original request, documentation/presentation and PROGRESS.md; excludes keys, credentials, user data, third-party game/mod downloads and build caches. Its metadata explicitly states that the full upgrade is incomplete.

## Incomplete software and unverified acceptance

The exact next implementation is **named expression presets with bounded validated import/export and temporary/toggle activation**, preserving current automatic/manual/reactive priorities. Configurable transitions/shortcuts, compatible GLB finger-bone mapping, richer bounded diagnostic event history, additional recording tools/independent world camera and remaining original refinements are not complete. Existing fixed expression editing, approved Deck controls and cinematic modes must be preserved while extending them. The full original checklist remains in [PROGRESS.md](../../PROGRESS.md).

No physical smartphone/webcam accuracy, low-light/battery improvement, authored CPM model, real OBS application, shader pack/world gameplay, two-player multiplayer, target-hardware benchmark, installed NSIS upgrade or Canva/PowerPoint UI import is marked passed. The [manual acceptance checklist](MANUAL-ACCEPTANCE.md) names the required environments, actions, expected results and privacy boundaries. [COMPATIBILITY.md](../upgrade-2026-12-10/COMPATIBILITY.md) preserves the exact known optional-mod conflicts; startup availability is not universal compatibility.
