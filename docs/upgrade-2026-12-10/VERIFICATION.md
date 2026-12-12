# Unreleased continuation verification — 10 December 2026

The full major upgrade is still in progress. This report covers the source changes in this continuation, not a new installer or public release.

| Check | Result | Evidence |
| --- | --- | --- |
| Application regressions | 97 passed, 12 files | `work/upgrade-2026-12-10/tracking-tests.log` |
| TypeScript | Passed, exit 0 | `tracking-typescript.log` in the same directory |
| Production renderer build | Passed | `tracking-build.log` |
| Relay/updater/media/Minecraft desktop suites | 46 passed, none skipped | `node-regressions.log` |
| Installer fixtures | 12 passed, included in the 46 | `manager-tests.log` |
| Phone browser checks | Seven check groups passed on disposable HTTPS | `tests/phone-browser.js`, reproduction in `tests/PHONE-BROWSER.md` |
| Fabric 26.2 optional CPM startup | CPM API loads voxel_capture; game/model hook and native Voxel settings screen pass without Mod Menu | `fabric-262-cpm-only-smoke.log` |
| Fabric 26.2 CPM + Mod Menu | **Known third-party entrypoint error**; not a clean combined pass | `fabric-262-cpm-smoke.log` |
| Existing Fabric builds / Java transport | Previously verified 25 Java tests per modern target, real startup/pairing/reconnect per target retained | Earlier logs/checkpoint, not needlessly rerun |
| Presentation package | 15 editable slides, native table, 13 connectors, native bulleted notes on all slides; structural/layout/font checks and reimport pass | `presentation-build/validation-r2.json` |
| PDF | 15 pages, decoded/rendered with Poppler; reviewed against slide renders | `presentation-build/delivery-checks.json` |

Evidence paths in the table are relative to the workspace root, two levels above the application root. The full presentation and source assets are in `docs/upgrade-2026-12-10/presentation/`.

## Implemented and checked

- Individual persisted blink/gaze/brow/mouth/smile gains and head/torso/left-arm/right-arm/wrist/leg gains run through the existing desktop calibration path. Old profiles default to identity gains. Manual head offsets remain effective when head movement gain is zero.
- Missing facial coefficients recover independently. Independent tracked eyelids take priority over automatic blink fallback. Synthetic gaze offsets cannot keep facial tracking marked fresh. Pixel regions and top-down lids remain intact.
- Capture-time hand gesture hysteresis rejects transient classifications and small jitter. Wave detection uses a bounded time window, handles 15/30 FPS and resets after disappearance/gaps.
- Regressions first reproduced invalid face-only/hands-only capture, then passed after channel-presence handling was corrected. No skeletal rotation is invented for those modes. Body visibility uses actual finite body landmark measurements and remains unknown when unavailable.
- Phone capture preferences exclude tokens, URLs and camera identifiers. Actual local pairing, reconnect, RTT and revocation were exercised. **Camera frames, inference and platform wake locks were simulated**, so this is not physical tracking validation.
- Optional-mod discovery now warns about the tested CPM 0.6.27c / Mod Menu 26.2 combination without changing either mod. The published CPM artifact's SHA-512 matched the recorded Modrinth metadata. Archive inspection confirms its declared `com.tom.cpm.ModMenu` class is missing. Voxel's independent settings screen remains available.
- Presentation contains real production-renderer screenshots with camera/microphone off, the existing logo, editable diagrams/table/text, European Portuguese copy and notes, BimbolsOFC attribution, and a truthful compatibility/roadmap snapshot. The 93-test slide reflects its verified authoring checkpoint before the four final independent-channel/diagnostic regressions. Current application total is 97.

## Remaining physical and application checks

No physical phone, webcam or microphone was opened. Test below-monitor calibration while looking naturally at the monitor, then pitch/yaw/roll, gaze, blink independence, offsets live, recalibration and profile reload. Repeat front/rear cameras, portrait/landscape, occlusion, low light, screen lock and battery behavior. Verify face-only and hands-only capture using real landmark models.

Test authored CPM models and mappings, held items/armor, vanilla animation priorities and facial synchronization in both real Minecraft worlds. Verify reactions, cinematic views, wall clipping, camera restoration and recording tools. Test two consenting players with server administrator approval. No server EULA was accepted, account used, or user world/instance modified.

Test actual OBS/native output pose equality and sustained simultaneous Minecraft + OBS + capture on the target hardware. Startup on the actual GPU is not a benchmark. Canva UI import and opening in Microsoft PowerPoint were not performed; the PPTX is structurally validated and editable, and the PDF is a static export.

Further app/mod requirements remain in PROGRESS.md. No version bump, updated NSIS installer/source ZIP, signing operation or publication occurred.
