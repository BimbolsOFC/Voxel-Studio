# Major upgrade audit — 10 December 2026

Baseline: local, unpublished Voxel Studio 1.3.0. Existing delivered installer/source ZIP remain unchanged during this development stage.

## Confirmed gaps

- Mandatory 26.2 adapter is absent. Metadata changes alone cannot establish compatibility.
- Common pose/response/validation/transition/animation code was duplicated or stored under the 26.3 adapter. Extracted into common/src/main/java without changing package names or renderer hooks.
- Phone capture forces facingMode=user, has no rear-camera control or wake-lock lifecycle, and reports tracking FPS but no measured phone RTT.
- In-game settings lack the requested full diagnostics/reset/disconnect experience.
- Minecraft studio image output remains a bounded 5 FPS GUI capture, not a simultaneous independent recording camera.
- Mod manager has reviewed install/update/repair and backups, but no uninstall/explicit rollback UI.
- CPM mapping is JSON-based; visual mapping and secondary-motion parameters are missing.
- Scene history/hierarchy, avatar search/favorites/duplication, custom expression/gesture authoring, authenticated stream deck and optional OBS WebSocket integration require implementation.
- CPU/GPU/RAM measurements, redacted diagnostic export and native safe mode require implementation; unavailable sensors must remain labeled unavailable.

## Verification boundaries

Prior 1.3.0 tests and startup evidence do not certify new 26.2 behavior or physical streaming performance. Both target builds, real client startup, pairing and rendering must be tested independently. Existing protected tracking/calibration behavior remains the baseline for regressions.

## Work order

1. Shared core and baseline regression builds.
2. Independently verified 26.2 toolchain and real adapter, packaging and manager version selection.
3. Tracking/phone reliability and diagnostics, followed by functional editors and integrations.
4. Independent target/runtime validation, compatibility matrix and rebuilt local application.
5. Actual editable 15-slide European Portuguese presentation, PDF, notes and assets, reflecting verified final capabilities.

No new public release, benchmarks, Canva project or 26.2 compatibility is claimed.
