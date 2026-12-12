> Latest: [Final implementation-pass verification](FINAL-PASS.md). Current local candidate r5: 136 application / 60 Node tests, 29 Java tests per modern target, 15 legacy tests. Full upgrade incomplete; no publication. The report below is the preserved earlier checkpoint.

# Recovery and local candidate verification — 12 December 2026

This is an unpublished development candidate, version 1.3.0. The complete upgrade remains in progress. Nothing was signed or published. The stable application identity is unchanged. Historical reports describe their own snapshots; this report supersedes their test counts and candidate status.

## Recovered implementation and test evidence

Logs below are relative to the workspace root, outside the application source. The interrupted commands completed and their actual output was recovered. This source directory has no Git metadata; `work/upgrade-2026-12-10/recovered-source-diff.json` records a content comparison against the preserved old source ZIP, not a Git diff.

| Check | Observed result | Evidence |
| --- | --- | --- |
| Application tests | 114 passed, 15 files after scene and phone-status changes | `work/upgrade-2026-12-12/final-app-tests.log` |
| TypeScript | Passed | `work/upgrade-2026-12-12/final-typescript.log` |
| Production build | Passed, including tsc -b | `work/upgrade-2026-12-12/final-build.log` |
| Node suites | 51 passed, none skipped, including 13 installer fixtures, 4 Deck transport tests and native hotkey allowlist assertions | `work/upgrade-2026-12-12/final-node-tests.log` |
| Paired-phone Deck browser | 9 groups passed after scene implementation | `work/upgrade-2026-12-12/deck-browser-stage2.log` |
| Phone lifecycle browser | 7 groups passed after reconnect-status fix | `work/upgrade-2026-12-12/phone-browser-fixed.log` |
| Saved scenes browser | 6 groups passed, including real local background bytes, undo/redo, reload, authenticated phone switching, configurable hotkeys and quota-failure recovery | `work/upgrade-2026-12-12/scenes-browser.log` |
| Facial canvas pixels | 4 cases passed: forced-open without jaw, closed cleanup, configured-region smile, speaking while smiling | `work/upgrade-2026-12-12/expression-render-browser.log` |
| Packaged executable | Final r2 startup, version/bridge, scene controls, shared validator/server, all 3 companion hashes, fixture profile migration/relaunch, read-only installation discovery and isolated native output passed | `work/upgrade-2026-12-12/native-candidate-final-result.json` |
| Windows NSIS package | Final r2 installer and blockmap generated, unsigned, publish never | `work/upgrade-2026-12-12/candidate-package-r2.log` |

Browser transport used actual disposable HTTPS and authenticated WebSockets. Phone camera/inference and wake-lock platform APIs were simulated. No physical camera or microphone was opened. The native test launched `win-unpacked/Voxel Studio.exe` using a temporary profile and disabled updater networking only in that QA environment. It preserved fixture settings/calibration across a relaunch on the same origin; it did **not** execute the NSIS installer or modify the user's installed app. Output had no desktop bridge or Node access; both windows used sandbox/context isolation. Read-only installation discovery found 26 entries and did not install into any of them.

## Sodium/Iris investigation

| Target | Actual optional dependencies loaded | Result and boundary |
| --- | --- | --- |
| Fabric 26.2 | CPM 0.6.27c, Sodium 0.9.2+mc26.2, Iris 1.11.4+mc26.2, no Mod Menu | Real startup/rendered frames/model hook/native Voxel settings screen passed. CPM loaded voxel_capture. `fabric-262-render-mods-compatible.log`: VOXEL_SMOKE_PASS and BUILD SUCCESSFUL, task executed. |
| Fabric 26.3 | CPM 0.6.27f, Mod Menu 21.0.2, Sodium 0.9.3+mc26.3, Iris 1.12.3+mc26.3, placeholder-api 3.2.0+26.3 | Real independent startup/render/settings passed. `fabric-263-render-mods.log`: VOXEL_SMOKE_PASS and BUILD SUCCESSFUL, task executed. |
| Fabric 26.2 rejected pair | Sodium 0.9.4+mc26.2 with Iris 1.11.4+mc26.2 | Loader rejects dependency combination before companion initialization. Manager reports this exact hard incompatibility. No optional mod is changed automatically. |
| Fabric 26.2 CPM/Menu | CPM 0.6.27c with Mod Menu 20.0.5 | Published CPM declares a Mod Menu class absent from its JAR. Existing warning remains. Independent startup without Menu passes. |

Runtime logs are under `work/upgrade-2026-12-10/`. Selected downloaded JARs were checked against saved Modrinth metadata. Sodium 0.9.3 was unavailable for 26.2 and was not tested there. No shader pack, authored CPM model, physical tracking or real-world multiplayer gameplay was exercised. Both compatibility tasks now track optional mod inputs, execute on explicit invocation and synchronize only their guarded, task-owned build test directories so stale optional JARs cannot contaminate reruns. No real instance/world was changed.

The production companion Java code/JAR bytes are unchanged from the verified builds: each modern target passed 25 Java regressions plus production-client startup and real Java pairing/pose/RTT/session-expiry/reconnect checks. Legacy 1.21.1 retains its earlier 15-test build evidence. Their packaged hashes matched the manifest in the native candidate test.

## Remaining release and physical checks

- Execute NSIS install/upgrade on an appropriate disposable Windows system, verify shortcuts/uninstall and preservation of existing profiles. The current native fixture is migration evidence, not an installed-upgrade pass.
- Test physical below-monitor phone calibration while looking at the monitor, fresh head-only recenter, pitch/yaw/roll movement, live offsets, profile reload, gaze, blink independence, arms/hands, occlusion and low light. Repeat front/rear and portrait/landscape, screen lock, battery and reconnect behavior.
- Test authored CPM channels, facial synchronization, vanilla held-item/action blending, reactive expressions and cinematic camera restoration inside worlds on both versions. Load actual shader packs separately from startup checks. Test two consenting players with administrator configuration.
- Test real OBS browser-source pose equality, native output, recording and target-hardware combined Minecraft/OBS/capture performance. No benchmark or hardware pass is claimed.
- Remaining editor/scene/diagnostic/recording and direct OBS requirements are tracked individually in PROGRESS.md. Saved scene switching is implemented in this stage; direct OBS control, overlay editing and the full scene-object hierarchy remain pending.
- Presentation package checks do not establish native PowerPoint or Canva UI import. PDF is static; PPTX contains editable native text/diagrams/table/notes.

Keep the old installer/source archive. The new installer is a separate **candidate**, not a stable update. No publisher key or signed update manifest was generated or modified.

## Presentation recovery

The existing 15-slide PT-PT presentation was imported and edited without replacing its design or screenshots. Automatic expression/paired Deck status, saved scenes, 114-test count, optional rendering-mod startup evidence and roadmap are current. Fifteen native bulleted notes pages, 13 native connectors and the editable table remain. Changed slides were reviewed at full size and the whole deck scanned; a performance text wrap was repaired. Native package/layout/font checks and first-party PPTX reimport passed. The PDF has 15 pages, independently decoded/rendered with Poppler. Current PPTX SHA-256: `6e1c8bbde93f4703f511f315d3aca4cd9f5bdaabda5b26a5c508545fdf1b9696`. Original and first-recovery files are privately backed up in work; the presentation ZIP contains the updated deliverables and original assets. PowerPoint and Canva UI import remain untested.

## Scene implementation and reproduced phone regression

Scene presets use an allowlisted document of scene-only settings plus local background Blobs in an atomic IndexedDB record. They exclude capture options, calibration, skin, credentials and device IDs. Up to 12 presets / 60 MB of backgrounds; history is limited to 30 entries / 60 MB of distinct backgrounds, coalesces slider changes and remains in memory for the session. Switching a saved scene is a separate undo transaction. Missing/mismatched media, duplicate IDs and invalid bounds are rejected. Failed storage preserves existing presets and releases the operation lock. The active profile export includes the current scene, not the whole scene library, as stated in the UI.

The authenticated `sceneNext` command carries no file, URL, credentials or arbitrary payload. It uses the existing paired-phone allowlist/rate/ack/revocation pipeline. SceneNext/Undo/Redo also use existing browser/native hotkeys. Old profiles retain custom bindings, and the newly added actions start unbound in old explicit maps so they cannot steal existing keys. The native IPC fixture verifies the three scene actions and rejects an unknown shell action. Scene fields propagate through the same studio/output state; switching to a preset without a background clears stale output asset references.

The phone regression rerun initially timed out. Instrumentation showed capture still producing 14 FPS, a closed first socket and an open reconnected socket, but the UI repeatedly displayed 'Sending local pose data' instead of 'Reconnecting'. Fresh pose callbacks overwrote the transport status. `src/Phone.tsx` now updates capture status only when the relay is authenticated/connected. The previously failing test passes all seven groups after this fix. Evidence is preserved in phone-browser-stage2.log, phone-browser-final.log (reproduction), and phone-browser-fixed.log (pass). This was a real status defect, not a physical network or capture accuracy test.

The first broad Vitest discovery command also selected Node-native test files, which correctly reported no Vitest suites. The configured `npm test` command selects the proper 15 application files and passes 114 tests. Node files run separately under `node --test`; no discovery failure is counted as a pass.

## Final candidate checkpoint

Installer: `release/1.3.0-candidate-20261212-r2/Voxel-Studio-Candidate-1.3.0.exe` (120,883,482 bytes). It includes the saved-scene implementation and the verified phone reconnect-status fix. Earlier Dec10/Dec12 candidates remain preserved as historical snapshots. Native QA used the r2 directory and a fresh disposable profile. All 114 application tests and the TypeScript/production build passed after the phone fix; all 51 Node tests passed in the final run. Both modern companions and the retained legacy JAR were read from the package and matched their manifest hashes.

The three JARs remain the genuine, previously built and independently tested adapters. No production Java source changed in this recovery stage, so the verified bytes were retained and checked instead of rebuilding identical components. Availability/startup for optional rendering mods is limited to the exact combinations in the matrix above. No installed NSIS upgrade, physical tracking, authored rig, shader-pack, gameplay, actual OBS, two-player or hardware benchmark pass is claimed.

Recoverable archives/checksums are created with scripts/package-candidate-source.py. Stage1 preserves the recovered pre-scene implementation. Stage2 contains the final candidate source, all three adapters and wrappers, tests, current presentation, documentation and root PROGRESS.md, excluding keys, user profiles, caches and downloaded third-party game/mod JARs. See the accompanying checkpoint JSON and SHA256SUMS in workspace outputs. The next unimplemented editor task is scene-object hierarchy/selection followed by native text/image overlays; other original requirements remain open. No publication or signing occurred.
