# Voxel Studio upgrade — persistent checklist

Source specification: [original request](docs/upgrade-2026-12-10/REQUEST.md). Publication of the current verified version as a GitHub prerelease was explicitly authorized on 12 December 2026; later stable publication still requires its release gate.

## Resume point

**Published prerelease:** [v1.3.0-preview.1](https://github.com/BimbolsOFC/Voxel-Studio/releases/tag/v1.3.0-preview.1) is public and all nine assets passed anonymous download checks and GitHub SHA-256 verification. Source/history preserved in BimbolsOFC/Voxel-Studio. Existing verified artifacts reused; installer remains unsigned. Stable Latest is still v1.2.4. This is not completion of the full upgrade or physical acceptance. See docs/inspiration-2026-12-12/PUBLICATION.json.

**Latest verified extension: inspiration modes (12 December 2026).** VTuber / Username / Minecraft modes, standalone real-camera head-following pixel nametags, separate metadata-only transparent output and optional avatar nametags are implemented. Current evidence: 146 app / 63 Node tests, TypeScript/production build, seven recorded-video real-inference browser groups and four packaged mode groups. Existing packaged startup, OBS fixture and safe-mode checks pass. Current installer is unsigned r7; updated 15-slide PT-PT PPTX/PDF/notes and recovery archive are recorded in stage12 below. No physical camera/real OBS/shader/world/installed-upgrade pass or full-upgrade completion is claimed. See docs/inspiration-2026-12-12/README.md and EVIDENCE.json. **Next software task remains named expression presets/import/export/temporary-toggle activation, then transitions/shortcuts, compatible GLB fingers and remaining original recording/diagnostic refinements.**

**Preserved earlier baseline: 12 December 2026.** Before this implementation pass, recovery plus the scene stage verified 114 app tests, 51 Node tests, TypeScript/build, 9 Deck browser groups, 7 phone browser groups, 6 scene browser groups, 4 actual canvas-pixel checks and native packaged startup/migration/output isolation. Sodium/Iris investigation is complete for startup only: 26.2 Sodium 0.9.2/Iris 1.11.4/CPM 0.6.27c without Mod Menu, and 26.3 Sodium 0.9.3/Iris 1.12.3/CPM 0.6.27f/Mod Menu 21.0.2 pass. The 26.2 Sodium 0.9.4/Iris pair fails Loader dependency validation. No shader-pack or physical gameplay pass is claimed.

**Earlier implementation pass:** stages3–9 implemented hierarchy/overlays, robust seated/standing and face-only calibration, optional native OBS controls, shared face-only/_neutral validation, estimated CPM finger curl channels, avatar-library management, native diagnostics/safe startup and the OBS stale-response race fix. Automated results: 136 application tests, 60 Node tests, TypeScript/build, 29 Java tests for each modern target and 15 legacy tests. Both rebuilt modern JARs passed real isolated CPM/Sodium/Iris startup and Java transport checks. Final r5 installer/native/OBS/safe-mode verification passed; current artifact/source receipts are recorded in stage10 below. No physical OBS, authored-model, smartphone, shader-pack, gameplay, installed-upgrade or Canva UI pass is claimed. Full upgrade remains incomplete. **Exact next software task after artifact checkpoint: named expression presets with bounded import/export and temporary/toggle activation, preserving existing manual/reactive/automatic priorities; then configurable transitions/shortcuts and compatible GLB finger-bone mapping.**

- [x] **Completed** Architecture audit and first shared core extraction.
- [x] **Completed** Existing 26.3 and 1.21.1 build regressions; 76 app tests, TypeScript and production build.
- [ ] **In progress** Phase 3: phone controls/RTT/wake-lock implementation verified with automated tests; persisted phone preferences and browser lifecycle/reconnect tests now pass. Independent facial/body-part sensitivities and facial recovery are implemented; continue visual editors, diagnostics and the remaining tracking/mod requirements. Phase 2 base builds/startup/transport/version selection are complete. CPM 26.2 API/plugin startup is now tested; its Mod Menu conflict and remaining real gameplay/model checks are documented.
- [x] **Completed** Phase 5 deliverables: actual 15-slide editable PPTX, PDF, native presenter notes, separate notes and original screenshot assets. Native Canva/PowerPoint UI import remains untested.
- [ ] **In progress** Phases 3, 4 and 6; remaining tracking/editor/integration work, physical gameplay tests and final packaging are unfinished.

The checklist below retains every nonempty requirement line from the original specification. Pending includes existing functionality whose requested improvements or new verification are unfinished. Completion requires evidence, not a control or metadata declaration.

- [ ] **Pending** Perform a major functionality, quality, performance, compatibility and user experience upgrade to the existing Voxel Studio application and its Minecraft companion mod.
- [x] **Completed** Additionally, create a complete professional presentation of the Voxel Studio project designed for Canva. Editable local PPTX, PDF, 15 native presenter notes and real screenshots delivered and updated; native Canva UI import untested.
- [x] **Completed** Before implementing anything, inspect the entire current codebase, AGENTS.md, project documentation, tracking architecture, Minecraft companion mod, communication protocols and rendering systems. Initial audit preserved; recovery read the checkpoint/reports and compared against the saved source ZIP because this checkout has no Git metadata.
- [ ] **Pending** Identify existing bugs, unfinished features, performance bottlenecks and architectural weaknesses.
- [ ] **Pending** Preserve the Voxel Studio name, branding, existing functionality, user settings and assets.
- [ ] **Pending** Do not unnecessarily rebuild the application or duplicate existing systems.

## 1. Advanced Face Tracking

- [ ] **Pending** Improve facial tracking accuracy, responsiveness and natural appearance.
- [ ] **Pending** Implement or improve:
- [x] **Completed** Independent eye blinking.
- [ ] **Pending** Horizontal and vertical eye movement.
- [ ] **Pending** Eyebrow movement.
- [ ] **Pending** Mouth tracking.
- [ ] **Pending** Natural smiling.
- [x] **Completed** Facial expression recognition. Fresh capture-time recognizer, bilateral smile/brow evidence, activation/release hysteresis, loss expiry and immediate manual/reaction priority; seven recognizer/override regressions pass.
- [ ] **Pending** Microphone-assisted lip synchronization.
- [x] **Implemented and automated verified** Automatic face calibration. Face-only or full wizard gathers fresh valid coefficients for three seconds, computes robust medians and excludes blinking/gaze from neutral subtraction. No body/head channels required for face-only; stale/inconsistent input rejected. Physical accuracy remains unverified.
- [ ] **Pending** Head rotation accuracy.
- [ ] **Pending** Camera angle compensation.
- [ ] **Pending** Adaptive tracking smoothing.
- [x] **Completed** Individual facial feature sensitivity. Five independent persisted gains run once in the desktop calibrated pose; signed gaze and raw-pose immutability regressions pass.
- [ ] **In progress** Tracking recovery. Omitted facial coefficients now decay independently, fresh tracked eyelids suppress automatic fallback blinks, and calibrated gaze offsets alone cannot keep face detection fresh. Physical recovery/lighting checks remain pending.
- [ ] **Pending** Expression transitions.
- [ ] **Pending** Combine microphone-based lip synchronization with camera-based mouth tracking.
- [ ] **Pending** Prevent facial animation jitter, unnatural movements and excessive blinking.
- [ ] **Pending** Preserve the Minecraft pixel-art aesthetic.

## 2. Advanced Body and Hand Tracking

- [ ] **Pending** Improve the existing body tracking system.
- [ ] **Pending** Implement or improve:
- [ ] **Pending** Independent shoulder tracking.
- [ ] **Pending** Elbow rotation.
- [ ] **Pending** Wrist rotation.
- [ ] **Pending** Neck movement.
- [ ] **Pending** Torso movement.
- [ ] **Pending** Natural arm positioning.
- [ ] **Pending** Hand tracking.
- [ ] **Partially implemented** Finger tracking on compatible models. Ten aspect-correct estimated curl channels and authored CPM value-layer mapping are implemented and automated verified; actual authored rigs/physical accuracy untested. GLB finger-bone mapping remains incomplete.
- [x] **Completed** Gesture recognition.
- [x] **Implemented and automated verified** Sitting and standing calibration. Explicit posture profiles measure a robust torso quaternion and median translation from fresh three-second samples. Seated shoulders suffice without legs/hips; no fixed camera/body angles, arm rebasing or extra head compensation. Both production UI workflows tested with simulated authenticated pose packets. Physical posture tests remain unverified.
- [x] **Completed** Independent body-part sensitivity. Head, torso/translation, left/right arm+elbow, wrists and legs/ankles have live persisted gains. Defaults preserve old profiles; neutral-relative head scaling retains manual offsets.
- [ ] **Pending** Movement limits.
- [ ] **Pending** Confidence-aware tracking.
- [ ] **Pending** Smooth tracking recovery.
- [ ] **Pending** Prevent inverted joints, broken limbs, unnatural stretching and unstable rotations.
- [ ] **Pending** Maintain compatibility with existing Minecraft avatars and custom models.

## 3. Smartphone Tracking Improvements

- [ ] **Pending** Improve smartphone tracking and pairing.
- [ ] **Pending** Include:
- [ ] **Pending** QR code pairing.
- [ ] **Pending** Automatic reconnection.
- [x] **Completed** Connection latency measurements.
- [x] **Completed** Tracking FPS measurements.
- [x] **Completed** Camera quality settings.
- [x] **Completed** Front and rear camera selection.
- [ ] **Pending** Portrait and landscape support.
- [ ] **Pending** Improved low-light tracking.
- [ ] **Pending** Low-camera-angle compensation.
- [ ] **Pending** Monitor-relative calibration.
- [ ] **Pending** Head-only recalibration.
- [ ] **Pending** Reduced battery consumption.
- [x] **Completed** Screen wake lock where supported.
- [ ] **Pending** Keep camera processing local whenever possible.
- [ ] **Pending** Do not expose unauthenticated endpoints.

## 4. Minecraft Multi-Version Fabric Companion Mod

- [ ] **Pending** Develop and maintain fully functional companion mods for:
- [ ] **Pending** Minecraft Java Edition 26.2 — Fabric.
- [ ] **Pending** Minecraft Java Edition 26.3 — Fabric.
- [ ] **Pending** Both versions are mandatory targets.
- [ ] **Pending** Do not simply change the Minecraft version declared in the mod metadata.
- [ ] **Pending** Implement actual compatibility with each version's rendering systems, networking APIs, mappings or official names, mixins and Fabric APIs.
- [ ] **Pending** Consult official documentation:
- [ ] **Pending** https://www.fabricmc.net/2026/06/15/262.html
- [ ] **Pending** https://www.fabricmc.net/2026/09/15/263.html
- [ ] **Pending** https://fabricmc.net/develop/
- [ ] **Pending** https://docs.fabricmc.net/
- [ ] **Pending** Verify the appropriate Java, Gradle, Fabric Loom, Fabric Loader and Fabric API requirements independently for each version.

## 5. Shared Minecraft Mod Architecture

- [ ] **Pending** Design a maintainable multi-version architecture.
- [x] **Completed** Use a shared core for functionality that does not depend on specific Minecraft APIs.
- [ ] **Pending** Suggested structure, adapted to the existing repository:
- [ ] **Pending** minecraft-companion/
- [ ] **Pending** common/
- [ ] **Pending** fabric-26.2/
- [ ] **Pending** fabric-26.3/
- [ ] **Pending** The common module should contain, wherever practical:
- [ ] **Pending** Connection protocol.
- [ ] **Pending** Authentication.
- [ ] **Pending** Pose data structures.
- [ ] **Pending** Quaternion calculations.
- [ ] **Pending** Animation interpolation.
- [ ] **Pending** Expression data.
- [ ] **Pending** Configuration models.
- [ ] **Pending** Packet validation.
- [ ] **Pending** Shared utilities.
- [ ] **Pending** Version-specific modules should handle:
- [ ] **Pending** Minecraft rendering hooks.
- [ ] **Pending** Version-specific mixins.
- [ ] **Pending** Fabric networking integration.
- [ ] **Pending** Player model modifications.
- [ ] **Pending** Gameplay event detection.
- [ ] **Pending** In-game settings.
- [ ] **Pending** Version-specific compatibility adapters.
- [x] **Completed** Avoid maintaining two completely duplicated codebases.
- [x] **Completed** Produce two independent, installable JAR files using the existing release naming conventions.
- [ ] **Pending** Example output:
- [ ] **Pending** VoxelStudio-Fabric-26.2-[version].jar
- [ ] **Pending** VoxelStudio-Fabric-26.3-[version].jar
- [x] **Completed** Preserve older supported companion versions separately.
- [ ] **Pending** Make it easier to support future Minecraft versions without rewriting the entire mod.

## 6. Minecraft Motion Capture Improvements

- [ ] **Pending** Improve real-time synchronization between Voxel Studio and Minecraft.
- [ ] **Pending** Support:
- [ ] **Pending** Head pitch, yaw and roll.
- [ ] **Pending** Neck movement.
- [ ] **Pending** Upper-body orientation.
- [ ] **Pending** Shoulder movement.
- [ ] **Pending** Independent arm movements.
- [ ] **Pending** Elbow articulation on compatible models.
- [ ] **Pending** Wrist articulation on compatible models.
- [ ] **Pending** Facial expressions.
- [ ] **Pending** Blinking.
- [ ] **Pending** Eye movement.
- [ ] **Pending** Lip synchronization.
- [ ] **Pending** Additional animation channels on compatible rigs.
- [ ] **Pending** Use the same calibrated tracking pose as the desktop application.
- [ ] **Pending** Never apply camera compensation twice.
- [ ] **Pending** Motion capture must only affect visual animations.
- [ ] **Pending** Do not modify Minecraft hitboxes, combat mechanics, movement speed, physics or server-authoritative gameplay.

## 7. Intelligent Animation Blending

- [ ] **Pending** Improve blending between vanilla Minecraft animations and real-life tracking.
- [ ] **Pending** Support:
- [ ] **Pending** Walking.
- [ ] **Pending** Sprinting.
- [ ] **Pending** Sneaking.
- [ ] **Pending** Jumping.
- [ ] **Pending** Swimming.
- [ ] **Pending** Mining.
- [ ] **Pending** Eating.
- [ ] **Pending** Using items.
- [ ] **Pending** Riding entities.
- [ ] **Pending** Sleeping.
- [ ] **Pending** Idle animations.
- [ ] **Pending** Allow independent tracking weights for each body part.
- [ ] **Pending** Add configurable animation priorities.
- [ ] **Pending** Prevent held items from appearing incorrectly positioned.
- [ ] **Pending** Smoothly return to vanilla animations when tracking is disconnected.
- [ ] **Pending** Maintain equivalent behavior in Minecraft 26.2 and 26.3 wherever supported.

## 8. Customizable Player Models Integration

- [ ] **Pending** Improve optional CPM integration for both Minecraft versions.
- [x] **Completed** Verify the availability of compatible CPM releases and APIs independently. Published 26.2/26.3 artifacts and APIs checked; 26.2 real startup loads voxel_capture through CPM. Model animation validation remains pending; see the verified CPM/Mod Menu limitation below.
- [ ] **Pending** Support configurable animation channels for:
- [ ] **Pending** Ears.
- [ ] **Pending** Tails.
- [ ] **Pending** Hair.
- [ ] **Pending** Antennas.
- [ ] **Pending** Wings.
- [ ] **Pending** Fingers.
- [ ] **Pending** Additional limbs.
- [ ] **Pending** Facial geometry.
- [ ] **Pending** Custom eyes.
- [ ] **Pending** Custom mouths.
- [ ] **Pending** Accessories.
- [ ] **Pending** Create a visual tracking-channel mapping interface in Voxel Studio.
- [ ] **Pending** Allow users to configure:
- [ ] **Pending** Rotation limits.
- [ ] **Pending** Sensitivity.
- [ ] **Pending** Animation intensity.
- [ ] **Pending** Interpolation.
- [ ] **Pending** Secondary motion.
- [ ] **Pending** Default positions.
- [ ] **Pending** Support natural secondary movement for compatible tails, ears and accessories.
- [ ] **Pending** If CPM is unavailable for either Minecraft version, keep its integration optional and ensure the companion works without it.
- [ ] **Pending** Do not invent CPM APIs or claim universal compatibility with arbitrary models.

## 9. Minecraft Reactive Expressions

- [ ] **Pending** Improve bidirectional communication between Minecraft and Voxel Studio.
- [ ] **Pending** Support automatic avatar reactions to events such as:
- [ ] **Pending** Taking damage.
- [ ] **Pending** Low health.
- [ ] **Pending** Death.
- [ ] **Pending** Respawning.
- [ ] **Pending** Finding valuable items.
- [ ] **Pending** Completing advancements.
- [ ] **Pending** Changing dimensions.
- [ ] **Pending** Entering different biomes.
- [ ] **Pending** Sleeping.
- [ ] **Pending** Swimming.
- [ ] **Pending** Becoming AFK.
- [ ] **Pending** Returning from AFK.
- [ ] **Pending** Create a visual reaction editor.
- [ ] **Pending** Allow each reaction to have:
- [ ] **Pending** Facial expression.
- [ ] **Pending** Animation.
- [ ] **Pending** Sound effect.
- [ ] **Pending** Intensity.
- [ ] **Pending** Duration.
- [ ] **Pending** Cooldown.
- [ ] **Pending** Priority.
- [ ] **Pending** Manual expressions must override automatic reactions when necessary.
- [ ] **Pending** Allow reactions to be disabled individually.
- [ ] **Pending** Ensure each event uses real Minecraft event hooks available in the target version.

## 10. Minecraft In-Game Settings

- [ ] **Pending** Create a professional in-game configuration interface for both Fabric versions.
- [ ] **Pending** Include:
- [ ] **Pending** Voxel Studio connection status.
- [ ] **Pending** Mod version.
- [ ] **Pending** Minecraft version.
- [ ] **Pending** Protocol version.
- [ ] **Pending** Connection latency.
- [ ] **Pending** Tracking update rate.
- [ ] **Pending** Head tracking toggle.
- [ ] **Pending** Body tracking toggle.
- [ ] **Pending** Facial tracking toggle.
- [ ] **Pending** Animation blending settings.
- [ ] **Pending** Movement sensitivity.
- [ ] **Pending** Reactive expressions toggle.
- [ ] **Pending** Recenter tracking.
- [ ] **Pending** Disconnect.
- [ ] **Pending** Reset settings.
- [ ] **Pending** Add configurable keybindings.
- [ ] **Pending** Support Mod Menu when a compatible version is available.
- [ ] **Pending** Provide a native configuration screen when Mod Menu is unavailable.

## 11. Multiplayer Motion Capture

- [ ] **Pending** Improve optional multiplayer synchronization.
- [ ] **Pending** Players using compatible versions of the companion should be able to see each other's visual motion capture on supported servers.
- [ ] **Pending** Include:
- [ ] **Pending** Optional server-side synchronization.
- [ ] **Pending** Explicit player consent.
- [ ] **Pending** Server administrator controls.
- [ ] **Pending** Pose interpolation.
- [ ] **Pending** Distance-based update rates.
- [ ] **Pending** Packet validation.
- [ ] **Pending** Bandwidth optimization.
- [ ] **Pending** Rate limits.
- [ ] **Pending** Connection cleanup.
- [ ] **Pending** Protocol compatibility checks.
- [ ] **Pending** Multiplayer synchronization must be disabled by default.
- [ ] **Pending** Transmit only necessary skeletal rotation and expression data.
- [ ] **Pending** Never transmit raw camera footage, microphone recordings or private credentials.
- [ ] **Pending** Preserve standalone tracking on servers without the companion server mod.

## 12. Minecraft Cinematic Camera System

- [ ] **Pending** Improve recording-focused camera modes.
- [ ] **Pending** Include:
- [ ] **Pending** Front-facing avatar camera.
- [ ] **Pending** Third-person camera.
- [ ] **Pending** Orbit camera.
- [ ] **Pending** Fixed camera.
- [ ] **Pending** Shoulder camera.
- [ ] **Pending** Camera presets.
- [ ] **Pending** Smooth transitions.
- [ ] **Pending** Adjustable field of view.
- [ ] **Pending** Adjustable camera distance.
- [ ] **Pending** Camera movement smoothing.
- [ ] **Pending** Where technically practical, implement an independent recording camera without changing the gameplay camera.
- [ ] **Pending** Allow isolated avatar output for OBS where supported.
- [ ] **Pending** Respect server restrictions and avoid exposing hidden gameplay information.

## 13. Voxel Studio Scene Editor

- [ ] **Pending** Create or improve the virtual scene editor.
- [ ] **Pending** Allow customization of:
- [ ] **Pending** Background images.
- [ ] **Pending** Supported video backgrounds.
- [ ] **Pending** Transparent backgrounds.
- [ ] **Pending** Green screens.
- [ ] **Pending** Lighting.
- [ ] **Pending** Shadows.
- [ ] **Pending** Avatar position.
- [ ] **Pending** Avatar scale.
- [ ] **Pending** Camera rotation.
- [ ] **Pending** Camera zoom.
- [ ] **Pending** Environmental effects.
- [ ] **Pending** Decorative objects.
- [x] **Implemented and automated verified** Text overlays. Literal text, position, size, opacity, color, visibility and ordering render consistently in preview/authenticated clean output; preserved in scene history/presets. No physical OBS pass claimed.
- [x] **Implemented and automated verified** Image overlays. Local PNG/JPEG/WebP normalized to bounded raster data, with placement, opacity, visibility and draw ordering. No external URL/HTML/SVG sources. Presets/reload and real output decoding verified.
- [x] **Completed** Add scene presets, scene switching, undo and redo. Atomic local presets retain background Blobs and scene-only settings. Bounded session history coalesces sliders and restores actual backgrounds; six unit and six real browser groups pass. Active profile export includes the current scene only, not the saved scene library.
- [x] **Implemented and automated verified** Create a clear hierarchy for managing scene objects. Named ordered decorations, selection by list or actual preview ray picking, visibility, translation/rotation/scale, duplication and removal; old objects gain defaults. Transform/name/order edits reuse GPU resources and removed/type-changed resources dispose. Highlight appears only in editor, not clean output.
- [x] **Completed** Allow scene changes using configurable hotkeys. SceneNext/Undo/Redo use existing browser/native hotkey infrastructure; old custom bindings are preserved and new actions start unbound in old profiles. Real browser switching and native IPC allowlist fixture pass. Authenticated phone sceneNext uses the existing bounded command pipeline.

## 14. Avatar Customization

- [ ] **Pending** Improve avatar management.
- [ ] **Pending** Include:
- [ ] **Pending** Avatar library.
- [x] **Implemented; automated verified** Avatar thumbnails. Existing skin thumbnails preserved in the expanded wardrobe.
- [x] **Implemented; automated verified** Favorites. Stored locally; actual filter/persistence checks pass.
- [x] **Implemented; automated verified** Search and filtering. Name search, favorites and skin/custom-model filters verified in production UI.
- [x] **Implemented; automated verified** Avatar duplication. Metadata/model bytes commit atomically; actual byte copy/rename/delete verified.
- [ ] **Pending** Animation presets.
- [ ] **Pending** Expression presets.
- [ ] **Pending** Accessory management.
- [ ] **Pending** Texture replacement.
- [ ] **Pending** Minecraft skin customization.
- [ ] **Pending** Independent accessory visibility.
- [x] **Implemented; automated verified** Avatar-specific tracking settings. Saved preset settings retained; same-name cycling by ID preserves distinct offsets.
- [ ] **Pending** Support existing model formats and compatible GLB models.
- [ ] **Pending** Validate imported models and textures.
- [ ] **Pending** Preserve existing assets and user data.

## 15. Expression and Gesture Editor

- [ ] **Pending** Create an improved expression and gesture editor.
- [ ] **Pending** Allow users to:
- [ ] **Pending** Create custom expressions.
- [ ] **Pending** Combine facial movements.
- [ ] **Pending** Configure expression intensity.
- [ ] **Pending** Configure transitions.
- [ ] **Pending** Assign keyboard shortcuts.
- [ ] **Pending** Create temporary and toggle expressions.
- [ ] **Pending** Bind expressions to supported hand gestures.
- [ ] **Pending** Preview expressions.
- [ ] **Pending** Import and export presets.
- [ ] **Pending** Prevent conflicts between manual expressions, reactive expressions and real-time tracking.

## 16. OBS and Streaming Improvements

- [ ] **Pending** Improve existing OBS integration.
- [ ] **Pending** Support:
- [ ] **Pending** Transparent avatar output.
- [ ] **Pending** Independent output resolution.
- [ ] **Pending** Configurable output FPS.
- [ ] **Pending** Multiple output configurations.
- [ ] **Pending** Clean output without interface elements.
- [ ] **Pending** Standalone output window.
- [ ] **Pending** Browser source output.
- [ ] **Pending** Scene switching through hotkeys.
- [ ] **Pending** Automatic reconnection.
- [x] **Implemented; automated protocol/native verified** Optional OBS WebSocket integration. Native loopback protocol-5 handshake/authentication, capability-based scene/record/stream controls, bounded requests/timeouts/reconnect and no command replay. Opt-in only; real OBS application tests still pending.
- [x] **Implemented; automated protocol/native verified** Where supported, react to OBS events such as scene changes, recording status and streaming status. Real desktop state responds to fixture protocol events; no actual OBS pass claimed.
- [x] **Implemented; automated native verified** Protect OBS credentials. Password stays in the native process; optional Windows safeStorage encryption, explicit forgetting, no password in settings/profile/output/phone packets. Loopback-only URLs and strict main-frame IPC guard. No signing/certificate purchase involved.
- [ ] **Pending** Ensure the main viewport, Minecraft companion and streaming output use consistent avatar poses.

## 17. Virtual Stream Deck

- [ ] **Pending** Create an optional smartphone control panel for Voxel Studio.
- [ ] **Pending** Allow users to remotely:
- [ ] **Pending** Change expressions.
- [ ] **Pending** Switch avatars.
- [ ] **Pending** Switch scenes.
- [ ] **Pending** Recenter tracking.
- [ ] **Pending** Toggle tracking.
- [ ] **Pending** Trigger animations.
- [x] **Implemented; automated protocol/native verified** Control supported OBS functions. Approved paired-phone allowlist starts/stops recording/streaming or cycles OBS program scenes through the native bridge. Actual fixture command/ack verified; controls fail offline rather than queue/replay. Pairing UI states this scope. Actual OBS/hardware testing remains pending.
- [ ] **Pending** Switch Minecraft camera presets.
- [ ] **Pending** Allow customizable button layouts and icons.
- [ ] **Pending** Use authenticated pairing and restrict access to approved devices.
- [ ] **Pending** Keep the interface lightweight and responsive.

## 18. User Interface Improvements

- [ ] **Pending** Improve the existing application interface while preserving the Voxel Studio identity.
- [ ] **Pending** Focus on:
- [ ] **Pending** Main dashboard.
- [ ] **Pending** Navigation.
- [ ] **Pending** Avatar preview.
- [ ] **Pending** Tracking settings.
- [ ] **Pending** Minecraft integration.
- [ ] **Pending** Scene editor.
- [ ] **Pending** Avatar library.
- [ ] **Pending** Expression editor.
- [ ] **Pending** Output controls.
- [ ] **Pending** Connection indicators.
- [ ] **Pending** Error messages.
- [ ] **Pending** Tooltips.
- [ ] **Pending** Loading states.
- [ ] **Pending** Add collapsible panels and adjustable workspace layouts.
- [ ] **Pending** Keep the avatar preview as the primary focus.
- [ ] **Pending** Use a clean, modern, professional design with restrained animations.
- [ ] **Pending** Do not unnecessarily rename existing features or sections.

## 19. Multi-Version Minecraft Mod Manager

- [ ] **Pending** Expand the existing mod manager to support Minecraft 26.2 and 26.3 independently.
- [ ] **Pending** Detect installations from:
- [ ] **Pending** Official Minecraft Launcher.
- [ ] **Pending** Modrinth App.
- [ ] **Pending** CurseForge.
- [ ] **Pending** Prism Launcher.
- [ ] **Pending** Custom installations.
- [ ] **Pending** Display each detected instance's:
- [ ] **Pending** Minecraft version.
- [ ] **Pending** Mod loader.
- [ ] **Pending** Fabric Loader version.
- [ ] **Pending** Companion mod version.
- [ ] **Pending** Required dependencies.
- [ ] **Pending** Compatibility status.
- [ ] **Pending** Include:
- [ ] **Pending** Install Mod.
- [ ] **Pending** Update Mod.
- [ ] **Pending** Repair Installation.
- [ ] **Pending** Uninstall Companion.
- [ ] **Pending** Open Mods Folder.
- [ ] **Pending** Select Custom Instance.
- [x] **Completed** Automatically select the correct companion JAR for each Minecraft version.
- [x] **Completed** Prevent installation of the 26.3 companion into a 26.2 instance and vice versa.
- [x] **Completed** Allow both versions to be installed in separate Minecraft instances simultaneously.
- [ ] **Pending** Never overwrite or delete unrelated mods.
- [ ] **Pending** Ask for confirmation before modifying Minecraft instances.
- [ ] **Pending** Support safe rollback of companion updates.
- [x] **Implemented; packaged/native verified** Package both companion JARs with the Voxel Studio distribution. Current r5 installer contains both modern targets and retained legacy JAR; manifest hashes match current built artifacts. Final release approval remains pending.

## 20. Performance Optimization

- [ ] **Pending** Optimize Voxel Studio and both Minecraft companion versions for mid-range gaming computers.
- [ ] **Pending** Target hardware:
- [ ] **Pending** Intel Core i5-9400.
- [ ] **Pending** NVIDIA RTX 3060 Ti.
- [ ] **Pending** 32 GB RAM.
- [ ] **Pending** 8 GB VRAM.
- [ ] **Pending** The user should be able to run Voxel Studio, Minecraft and OBS simultaneously with minimal performance impact.
- [ ] **Pending** Implement:
- [ ] **Pending** Adaptive tracking resolution.
- [ ] **Pending** Configurable tracking FPS.
- [ ] **Pending** Efficient GPU acceleration where supported.
- [ ] **Pending** Texture caching.
- [ ] **Pending** Efficient memory management.
- [ ] **Pending** Resource cleanup.
- [ ] **Pending** Reduced unnecessary rendering.
- [ ] **Pending** Bounded packet queues.
- [ ] **Pending** Non-blocking network communication.
- [ ] **Pending** Background processing optimization.
- [ ] **Pending** Reduced processing when inactive.
- [ ] **Pending** Include Low, Balanced and High performance profiles.
- [ ] **Pending** Measure actual performance.
- [ ] **Pending** Never fabricate benchmark results.

## 21. Diagnostics and Troubleshooting

- [ ] **Pending** Improve the diagnostics center.
- [ ] **Pending** Display actual available measurements for:
- [x] **Implemented; automated verified** CPU usage. Actual Electron process sum with scope/first-sample caveats; native QA passed.
- [ ] **Unavailable measurement** GPU usage. The native API does not expose GPU utilization. UI/export explicitly report unavailable; GPU-process CPU must never stand in for GPU usage.
- [x] **Implemented; automated verified** RAM usage. Actual app working sets/system free and total with shared-page caveat; native QA passed.
- [ ] **Pending** Rendering FPS.
- [ ] **Pending** Tracking FPS.
- [ ] **Pending** Tracking latency.
- [ ] **Pending** Minecraft connection latency.
- [ ] **Pending** OBS output status.
- [ ] **Pending** Camera status.
- [ ] **Pending** Active tracking source.
- [ ] **Pending** Minecraft version.
- [ ] **Pending** Companion version.
- [ ] **Pending** Protocol compatibility.
- [ ] **Pending** Include readable errors and troubleshooting instructions.
- [ ] **Partially implemented** Allow diagnostic log exports with sensitive information redacted. Actual JSON measurement/status exports use a strict field allowlist and omit private data. Native download/privacy checks pass; a richer bounded diagnostic event history is not yet implemented.
- [x] **Implemented; automated verified** Add a safe mode that disables optional integrations when troubleshooting startup crashes. --voxel-safe-mode skips the normal app/imported assets and native optional integrations; preserves data. Four native QA groups pass.

## 22. Reliability and Security

- [ ] **Pending** Review the complete application and both mod versions for security and stability issues.
- [ ] **Pending** Validate all network messages.
- [ ] **Pending** Authenticate local connections.
- [ ] **Pending** Protect connection credentials.
- [ ] **Pending** Restrict local services by default.
- [ ] **Pending** Prevent unauthorized remote control.
- [ ] **Pending** Validate imported assets.
- [ ] **Pending** Limit network payload sizes.
- [ ] **Pending** Handle malformed configuration files.
- [ ] **Pending** Recover from connection failures.
- [ ] **Pending** Prevent memory leaks.
- [ ] **Pending** Preserve user settings during updates.
- [ ] **Pending** Do not introduce unnecessary external services or mandatory accounts.

## 23. Professional Canva Project Presentation

- [x] **Completed** Create a complete professional presentation introducing and showcasing Voxel Studio.
- [x] **Completed** The presentation should be suitable for presenting the project publicly, demonstrating its technology, explaining its features and attracting potential users.
- [x] **Completed** Presentation language: European Portuguese.
- [x] **Completed** Use an attractive, professional visual identity inspired by:
- [x] **Completed** Minecraft voxel aesthetics.
- [x] **Completed** Modern VTuber software.
- [x] **Completed** Dark technological interfaces.
- [x] **Completed** Purple and black accents, unless the existing branding uses a different palette.
- [x] **Completed** Use the actual Voxel Studio logo and existing project assets wherever available.
- [x] **Completed** Do not redesign the project's identity unnecessarily.
- [x] **Completed** Use a 16:9 presentation format.
- [x] **Completed** Create approximately 15 slides.
### Slide 1 — Cover

- [x] **Completed** Voxel Studio.
- [x] **Completed** Project logo.
- [x] **Completed** Developer: BimbolsOFC.
- [x] **Completed** Subtitle: Real-time Motion Capture & Minecraft VTuber Studio.
- [x] **Completed** Attractive avatar showcase.
### Slide 2 — What is Voxel Studio?

- [x] **Completed** Explain the purpose of the software.
- [x] **Completed** Introduce it as a VTuber and motion capture application with Minecraft integration.
### Slide 3 — The Problem

- [x] **Completed** Explain common challenges:
- [x] **Completed** Expensive motion capture equipment.
- [x] **Completed** Limited webcam access.
- [x] **Completed** Complicated tracking configuration.
- [x] **Completed** Limited Minecraft avatar integration.
- [x] **Completed** Multiple applications required for streaming.
### Slide 4 — Our Solution

- [x] **Completed** Explain how Voxel Studio addresses these challenges.
- [x] **Completed** Show smartphone tracking, avatar animation and Minecraft integration working together.
### Slide 5 — Main Features

- [x] **Completed** Showcase the application's verified features using icons and screenshots.
### Slide 6 — Motion Capture

- [x] **Completed** Explain face, head, body and supported hand tracking.
- [x] **Completed** Show the tracking pipeline visually.
### Slide 7 — Smartphone Tracking

- [x] **Completed** Explain how users can use their smartphones as tracking devices without purchasing dedicated motion capture equipment.
### Slide 8 — Minecraft Integration

- [x] **Completed** Showcase the companion mod and its integration with the Minecraft player model.
- [x] **Completed** Include supported tracking channels and animation blending.
### Slide 9 — Minecraft Compatibility

- [x] **Completed** Present:
- [x] **Completed** Minecraft Fabric 26.2.
- [x] **Completed** Minecraft Fabric 26.3.
- [x] **Completed** Optional CPM integration where verified.
- [x] **Completed** Single-player tracking.
- [x] **Completed** Supported multiplayer synchronization.
- [x] **Completed** Clearly distinguish implemented and planned compatibility.
### Slide 10 — Avatar Customization

- [x] **Completed** Show Minecraft skins, compatible custom models, facial expressions and accessories.
### Slide 11 — OBS and Content Creation

- [x] **Completed** Explain transparent avatar output, streaming, recording and scene customization.
### Slide 12 — How It Works

- [x] **Completed** Create a professional architecture diagram showing:
- [x] **Completed** Camera / Smartphone
- [x] **Completed** → Motion Capture
- [x] **Completed** → Voxel Studio
- [x] **Completed** → Avatar Animation
- [x] **Completed** → Minecraft / OBS
- [x] **Completed** Explain the communication between components.
### Slide 13 — Technology and Performance

- [x] **Completed** Present the actual technologies used by the existing application.
- [x] **Completed** Include only verified performance measurements.
- [x] **Completed** Explain the performance optimization strategy.
### Slide 14 — Development Roadmap

- [x] **Completed** Create a visual roadmap separating:
- [x] **Completed** Implemented features.
- [x] **Completed** Features currently in development.
- [x] **Completed** Planned features.
- [x] **Completed** Future Minecraft compatibility.
- [x] **Completed** Do not invent release dates.
### Slide 15 — Closing

- [x] **Completed** Include:
- [x] **Completed** Voxel Studio branding.
- [x] **Completed** Developer name.
- [x] **Completed** Project vision.
- [x] **Completed** Existing verified project links, if available.
- [x] **Completed** Final project showcase.
- [x] **Completed** Do not invent Discord invites, websites, GitHub repositories or download links.

## 24. Presentation Design Requirements

- [x] **Completed** The presentation must not look like a generic text-heavy school slideshow.
- [x] **Completed** Use:
- [x] **Completed** Professional typography.
- [x] **Completed** Consistent spacing.
- [x] **Completed** Strong visual hierarchy.
- [x] **Completed** Actual application screenshots.
- [x] **Completed** Minecraft avatar renders.
- [x] **Completed** Architecture diagrams.
- [x] **Completed** Feature illustrations.
- [x] **Completed** Consistent iconography.
- [x] **Completed** Minimal, readable text.
- [x] **Completed** High-quality slide layouts.
- [x] **Completed** Use screenshots of the actual application when available.
- [x] **Completed** If screenshots cannot be captured, use existing project assets or clearly labeled conceptual illustrations.
- [x] **Completed** Do not create fake screenshots that misrepresent implemented features.
- [x] **Completed** Create short presenter notes for every slide explaining what should be said during the presentation.
- [x] **Completed** Clearly distinguish released, experimental and planned functionality.

## 25. Canva Export and Presentation Deliverables

- [x] **Completed via fallback** If authorized Canva integration is available, create an editable Canva presentation. This delivery uses the requested native editable PPTX fallback; no Canva project or Canva UI import is claimed.
- [x] **Completed** Otherwise, create a complete editable PowerPoint presentation compatible with Canva import.
- [x] **Completed** Do not stop at writing a presentation outline.
- [x] **Completed** Generate the actual presentation files.
- [x] **Completed** Include:
- [x] **Completed** VoxelStudio-Presentation.pptx
- [x] **Completed** VoxelStudio-Presentation.pdf
- [x] **Completed** Presentation-Notes.md
- [x] **Completed** Presentation-Assets/
- [x] **Completed** Keep slide text, diagrams and layouts editable wherever possible.
- [x] **Completed** Include the original images and graphics used in the presentation.
- [x] **Completed** Use standard fonts or properly licensed fonts.
- [x] **Completed** Render and visually inspect every slide before completing the presentation.
- [x] **Completed** Fix overlapping text, missing images, poor contrast and incorrect alignment.
- [x] **Completed** Create instructions explaining how to import the PowerPoint into Canva.
- [x] **Completed** Do not claim a Canva project was created if only a PowerPoint was generated.
- [x] **Completed** Store presentation deliverables in an appropriate project documentation or presentation directory.
- [x] **Completed** Do not increase the distributed application size by bundling unnecessary presentation assets with the installer.

## 26. Testing Both Minecraft Versions

- [ ] **Pending** Independently build and test:
- [ ] **Pending** Minecraft Fabric 26.2.
- [ ] **Pending** Minecraft Fabric 26.3.
- [ ] **Pending** Verify:
- [x] **Completed** Successful Gradle builds.
- [x] **Completed** Fabric client startup.
- [x] **Completed** Companion initialization.
- [x] **Completed** Secure pairing.
- [x] **Completed** Connection and reconnection.
- [ ] **Pending** Head tracking.
- [ ] **Pending** Body tracking.
- [ ] **Pending** Supported facial expressions.
- [ ] **Pending** Animation blending.
- [ ] **Pending** Vanilla animation compatibility.
- [ ] **Pending** Reactive expressions.
- [ ] **Pending** Configuration persistence.
- [ ] **Pending** Minecraft instance detection.
- [ ] **Pending** Correct mod installation.
- [ ] **Pending** Protocol compatibility.
- [ ] **Pending** Optional multiplayer synchronization.
- [ ] **Pending** Create a compatibility matrix showing which features were actually tested on each version.
- [ ] **Pending** Do not claim compatibility solely because the JAR compiled successfully.
- [ ] **Pending** Run existing Voxel Studio automated tests, TypeScript checks and production builds.
- [ ] **Pending** Add regression tests for new functionality.
- [ ] **Pending** Document hardware tests that cannot be performed.

## 27. Final Delivery

- [ ] **Pending** Deliver:
- [ ] **Pending** Updated Voxel Studio application.
- [ ] **Pending** Updated application source code.
- [ ] **Pending** Functional Fabric 26.2 companion JAR.
- [ ] **Pending** Functional Fabric 26.3 companion JAR.
- [ ] **Pending** Shared multi-version mod source code.
- [ ] **Pending** Updated Minecraft mod manager.
- [ ] **Pending** Updated documentation.
- [ ] **Pending** Updated changelog.
- [ ] **Pending** Compatibility matrix.
- [ ] **Pending** Test and verification report.
- [x] **Completed** Editable Canva-compatible project presentation.
- [x] **Completed** PDF presentation.
- [x] **Completed** Presenter notes.
- [x] **Completed** Presentation assets.
- [ ] **Pending** Follow AGENTS.md and existing project versioning rules.
- [ ] **Pending** Do not publish public releases without explicit permission.
- [ ] **Pending** Implement changes in functional stages.
- [ ] **Pending** Prioritize existing bugs, tracking quality, Minecraft compatibility, performance and reliability before optional cosmetic features.
- [ ] **Pending** IMPORTANT:
- [ ] **Pending** Do not create fake functionality, placeholder buttons, simulated connections, invented APIs, unsupported compatibility claims or fabricated benchmarks.
- [ ] **Pending** Every new interface control must have a real working implementation.
- [ ] **Pending** Preserve existing functionality.
- [ ] **Pending** The final goal is to make Voxel Studio a professional, lightweight, reliable VTuber and motion capture application with deep Minecraft integration and a high-quality project presentation.

## Latest checkpoint and exact next steps

Verified on this continuation:

- 26.2 binding changes: LocalPlayer.swinging, ArmedEntityRenderState.attackTime, advancement getProgress(), InputConstants.Type.KEYSYM. These are actual API differences verified against its game JAR, not metadata substitutions.
- Both targets compile against their own actual game/Fabric API/Mod Menu versions. Each has 25 Java tests passing. The retained legacy build previously passed 15 tests.
- Both real Fabric production-JAR clients started, initialized the player-model hook, rendered the native settings screen and emitted VOXEL_SMOKE_PASS. Isolated build/smoke-client directories only; no real user world/instance modified.
- Both real Java HTTP/WebSocket transport tests passed explicit approval, corrected pose/signed gaze, measured RTT and reconnection after forced session expiration. This is not a physical tracking/gameplay test.
- Sixteen identical modern production classes and eight test/helper classes now live in fabric-common; five pure production classes remain in common. Platform-specific bindings remain under 26.2 and 26.3.
- Windows production launches now use Java argument files to avoid CreateProcess command-length failures.
- Mod manager/relay support 26.2, 26.3 and legacy 1.21.1; bundled files/manifest are updated. Eleven disposable installer tests pass, including cross-version-JAR rejection even with a matching manifest hash and simultaneous correct installation into separate 26.2/26.3 fixtures. No real instance was installed.
- Phone capture adds front/rear choice, 10/15/20/30 tracking FPS selection, independent channels and front-only mirrored preview. Wake locks release on stop/hidden/unmount and reject late grants; two lifecycle regressions pass. Authenticated browser-role ping/pong measures actual RTT. Temporary reconnect keeps controls available; expired authorization still stops capture.
- Previous checkpoint: 78 app tests passed. This continuation now passes 97 app and 46 Node tests; TypeScript and production build pass. Full hardware/final installer verification remains Phase 6.

NEXT IMPLEMENTATION: stabilize automatic facial expression recognition and transitions. Add a bounded recognizer in src/engine/facial.ts using fresh calibrated bilateral coefficients and capture-time hysteresis, integrate in Avatar.update(), and add regressions for threshold flicker, left/right smiles, tracking loss and immediate manual/Minecraft reaction priority. Then continue compatible-model finger channels, seated/standing calibration, remaining editor/diagnostic/OBS/Stream Deck requirements and Phase 4 gameplay/model verification. Presentation deliverables are complete for the current state; update their compatibility/roadmap if later work changes the facts. Final Phase 6 verification, version bump and installer/source packaging remain pending. The previous 1.3.0 installer/source ZIP remain historical artifacts, not rebuilt upgrade deliverables.

Before creating a new source archive, include common, fabric-common, 26.2 and 26.3 sources/wrappers, root PROGRESS.md, docs/upgrade-2026-12-10 and presentation scripts/assets in its allowlist. Do not overwrite or mislabel the old verified 1.3.0 archive. Presentation skill required reads, local authoring, visual review and package/notes/PDF verification are complete. Deliverables are under docs/upgrade-2026-12-10/presentation/. Canva and PowerPoint native UI import were not performed.

Evidence logs: work/upgrade-2026-12-10/fabric-262-smoke.log, fabric-263-smoke.log, fabric-262-runtime.log, per-target shared-build logs. Runtime-library cache misses were resolved with real dependency downloads. Both smoke launches exited successfully. Optional CPM 26.2 API/plugin startup now passes without Mod Menu. CPM 0.6.27c plus Mod Menu 20.0.5 logs a third-party missing-entrypoint error. Two-player/in-world/model testing remains pending.

## Continuation verified 2026-12-10: tracking controls and phone lifecycle

- The initial sensitivity stage passed 87 application tests; the final checkpoint below supersedes this count with 93. TypeScript and production build pass after the sensitivity changes. Phone selector accessible names were corrected during browser verification; subsequent production build passed.
- Fresh facial coefficients now recover individually when omitted, with separate blink close/open response. Lost/stopped tracking no longer holds automatic expression recognition indefinitely. Automatic fallback blinks do not compete with fresh tracked eyelids. Pixel regions and lid direction remain unchanged.
- Phone preferences use a small allowlisted, bounded Zod schema. Tokens, relay URLs and device identifiers are excluded. Corruption and denied storage fall back safely.
- Seven browser regression groups pass using a disposable HTTPS relay: rear-camera constraints/FPS/resolution, front-only mirror, hidden/visible wake lifecycle, real authenticated socket reconnect and RTT, actual studio revocation cleanup, preference restoration without authorization, landscape fit. Camera/inference and platform wake APIs were simulated; no physical phone/model-accuracy claim. Test: tests/phone-browser.js.
- New sensitivities run through calibratePose(), not a second output compensation pass. Existing camera-angle regression suite includes 15/30/45-degree mounting biases and remains passing. Existing MotionSmoother, ConfidenceLatch, resolution scheduling and arm solver are preserved.
- Presentation files are now created and verified; see the final checkpoint below. Further phases remain incomplete. No installer/version bump/publication.

## Final checkpoint of this continuation, 2026-12-10

- **97 application tests pass**, including 19 new regressions beyond the previous 78. New work: allowlisted persisted phone preferences, five independent facial gains, six independent body-part gains, independent face-only/hand-only validity, measured body visibility, omitted-channel facial recovery, observed-face detection that excludes synthesized gaze, fallback blink priority, and capture-time hand-gesture stabilization with bounded history and immediate clearing on loss.
- **46 Node regressions pass** across the relay, updater, media permissions, Minecraft hub/relay, installer and IPC suites. This includes **12 installer tests**, adding the optional-mod conflict warning and preserving unrelated mods. Tests requiring disposable junctions ran outside the restricted sandbox. No tests were skipped or fabricated.
- Standalone TypeScript checking and the final production build pass. Logs: work/upgrade-2026-12-10/tracking-tests.log, tracking-typescript.log, tracking-build.log, node-regressions.log and manager-tests.log.
- Seven phone browser check groups passed on real disposable HTTPS/pairing/WebSocket transport. Camera frames/inference and wake-lock platform behavior were fixtures. tests/PHONE-BROWSER.md and tests/phone-browser-fixture.ps1 make the checks reproducible. Browsers and test relay were closed afterwards.
- **CPM 26.2**: the published 0.6.27c JAR matches its recorded SHA-512. Real client startup initializes the CPM API with the voxel_capture plugin and renders the native Voxel settings screen. A second isolated run without Mod Menu passes. The companion classes/JAR were unchanged, so their already verified builds/Java regressions were not needlessly repeated.
- **External optional-mod limitation**: CPM 0.6.27c declares com.tom.cpm.ModMenu but does not contain com/tom/cpm/ModMenu.class. With Mod Menu 20.0.5 it logs an entrypoint error despite reaching the title/settings screen. The mod manager now warns for this precise 26.2 combination; it never edits/removes optional mods automatically. This is not a clean combined-compatibility pass. Evidence: fabric-262-cpm-smoke.log and fabric-262-cpm-only-smoke.log in work/upgrade-2026-12-10/.
- **Presentation delivered**: docs/upgrade-2026-12-10/presentation/VoxelStudio-Presentation.pptx, VoxelStudio-Presentation.pdf, Presentation-Notes.md and Presentation-Assets/. Fifteen slides, European Portuguese, actual project icon, real production-renderer screenshots, developer BimbolsOFC, native text/table/13 connectors and native bulleted notes on all 15 slides. Every slide was rendered and visually reviewed; the saved PDF was independently decoded/rendered with Poppler. Native package/layout/font checks and first-party PPTX reimport pass. Validation: work/upgrade-2026-12-10/presentation-build/validation-r2.json and delivery-checks.json. PowerPoint/Canva UI import was not performed. PDF is a static export; PPTX is editable.
- Presentation requirements are checked off for this delivered snapshot, not as proof that the full software upgrade is finished. Hardware capture, authored CPM rigs, real gameplay/OBS, two-player sync and benchmarks remain untested. No new installer, source ZIP, version bump or public release is claimed.

**Exact next pending implementation:** the bounded automatic facial-expression recognizer and transition tests described in NEXT IMPLEMENTATION above. Do not restart the audit, repeat the completed adapter/startup/pairing work or recreate the presentation from an outline. Continue remaining requirements after that task. Preserve the existing shared core, arm solver, blink direction, MotionSmoother, ConfidenceLatch and single desktop compensation pipeline.


### Final independent-channel regression fix

Two new regressions first reproduced invalid face-only and hands-only capture when skeletal channels were disabled. Retargeter now treats fresh facial coefficients and complete finite hand observations as channel presence without inventing skeletal rotations. Missing hands clear validity. Gesture-driven expression overrides no longer require face tracking to be enabled; manual/Minecraft overrides retain priority. Two further regressions verify that body visibility stays unknown without measured finite body-landmark visibility, rather than displaying 100% from face/hand presence. Desktop diagnostics use fresh local body measurements and do not reuse them for phone capture.

The final app suite is 97 passing tests, with TypeScript and production build passing after this fix. The presentation's 93-test figure records its earlier verified authoring checkpoint; the later independent-channel/diagnostic fix adds four tests and does not change its feature/compatibility claims. The current final verification report records 97. Existing Node suite remains 46 passing tests, including the 12 installer fixtures.

Presentation bundle: docs/upgrade-2026-12-10/VoxelStudio-Presentation-Package.zip contains the verified PPTX/PDF, notes, README and 13 original PNG assets with provenance. Archive integrity and included PPTX SHA-256 verified.


## Active continuation — remaining implementation and local candidate

New request: the user authorized continued implementation, optional dependency checks, and local installer/source preparation without publication. See the attached request dated this continuation; previous verified work is preserved.

- Automatic expression recognition now uses new capture samples, bilateral coefficients, activation/release hysteresis and tracking-loss expiry. Manual and Minecraft reaction overrides remain immediate. Six new recognizer regressions pass; the full application stage passed 103 tests and TypeScript.
- Authenticated paired-phone Stream Deck core is implemented: allowlisted expressions/animations, mute, saved-avatar cycling, avatar framing, Minecraft camera preferences, studio backgrounds, desktop capture control and a real three-second head-only recenter. Labels/icons/actions/order are editable and persist locally. Commands are acknowledged, rate bounded, deduplicated and never queued for reconnect. Role validation, disconnect failure, revocation and phone authorization replacement are enforced. Only one paired phone is supported by the existing pairing model. Full scene-library switching and direct OBS application control remain pending.
- Three real HTTPS protocol regressions pass. Nine browser control groups passed against the actual studio and output state without camera/microphone/world access. Subsequent reruns hit the disposable fixture's 15-minute expiry, not a passed result; restart the fixture and rerun before final delivery.
- Explicit renderer expressions now mirror companion coefficients. Talking while smiling retains mouth opening. The expression editor's forced-open mouth now expands even without a jaw sample; smile rendering remains inside its configured pixel region. Application tests now pass 108 with production build, but targeted browser pixel rendering verification remains pending.
- Fixed both Fabric compatibility tasks so explicit checks cannot be skipped as UP-TO-DATE and selected JAR inputs are tracked. Test-only mod synchronization is guarded inside each project build directory. No launcher instance is modified.
- New optional-mod check found Sodium 0.9.4+mc26.2 rejects Iris 1.11.4+mc26.2 at Fabric Loader startup. This is not a successful compatibility test. The manager now reports the specific hard incompatibility without changing mods; add/run its fixture regression. Select an actually available compatible published pair, then run both version clients independently. The attempted Sodium 0.9.3 target is unavailable for 26.2; do not claim it exists or was tested.
- A separate unpublished candidate package is authorized as a development snapshot, not completion of all requirements. The first builder command failed before building because short -c dotted overrides were parsed as a config path. Use the existing successful --config.electronDist/--config.directories.output convention and a distinct candidate artifact name. Preserve the old 1.3.0 installer/archive. No new installer exists yet in this continuation.

Current exact step: finish the compatible 26.2 rendering-mod selection/test, restart the disposable HTTPS browser fixture and verify the current phone/Deck build, then finish candidate packaging and native startup/packaged-file verification. Update the existing presentation's changed feature/status information without recreating its design. Further original requirements and hardware checks remain incomplete; do not mark the overall upgrade complete.
## Recovery checkpoint — 12 December 2026

- Read AGENTS.md, changelog, the persistent checklist and prior verification logs. This workspace has no Git metadata. A content diff against the preserved VoxelStudio-1.3.0-Source.zip is saved as work/upgrade-2026-12-10/recovered-source-diff.json.
- Recovered completed jobs: 108 app tests, TypeScript/production build and 51 Node tests passed before interruption. Both optional-mod client logs contain VOXEL_SMOKE_PASS; these were real executions, not skipped Gradle tasks.
- Verified from logs: 26.2 uses CPM 0.6.27c, Sodium 0.9.2 and Iris 1.11.4 without Mod Menu. Sodium 0.9.4/Iris 1.11.4 remains a rejected combination. 26.3 optional-mod execution completed successfully; record its exact loaded versions in the updated matrix.
- The unpublished Windows candidate completed after interruption: release/1.3.0-candidate-20261210/Voxel-Studio-Candidate-1.3.0.exe. It is unsigned and has not yet passed native packaged-startup/content verification. Do not claim a stable release or completed upgrade.
- Recovered the interrupted browser pixel-test file and made the control-browser test reset only its disposable test settings/layout so it can be rerun safely.

NEXT: restart disposable HTTPS and source browser fixtures, run current phone/Deck/pixel tests, verify the packaged executable and its three companion JARs/shared server module, then update presentation facts and create the reviewed source archive/checksums. Original feature and physical-hardware requirements remain incomplete.

## Verified recovery stage — 12 December 2026

- Finished the nine paired Deck, seven phone lifecycle and four actual canvas-pixel browser groups against the current source. HTTPS/WebSocket pairing and command handling are real. Camera/inference/wake APIs are simulated. Test-only browser/servers were stopped; no real user profile was used.
- Packaged candidate passed real executable startup, shared validator/server inclusion, all three manifest/JAR hashes, old fixture settings/calibration migration and relaunch, read-only mod discovery and sandboxed native output. No camera/microphone opened, user instance modified or NSIS installer executed. Evidence: work/upgrade-2026-12-12/native-candidate-result.json.
- Recovered both independent Sodium/Iris runtime passes and recorded exact combinations plus the rejected 26.2 pair in docs/upgrade-2026-12-12/VERIFICATION.md and COMPATIBILITY.md. Build test-mod sync cannot affect real installations.
- Updated the existing PPTX by importing and editing its native elements, preserving all 15 slides, design, screenshots, table, 13 connectors and native notes. Updated automatic expressions, paired Deck status, 108 tests and rendering-mod evidence. Full-size changed-slide review caught and fixed the performance text wrap. Whole-deck scan, package/font/layout checks, first-party reimport and independent 15-page PDF decoding pass. Current PPTX SHA-256: 46f49c9236cb0f63a4efe23926a9fa3f79b363b10914d146fa01faf3146f7e83. Original presentation files are backed up under work/upgrade-2026-12-12/presentation-build/original-dec10; original installer/source ZIP remain untouched.
- Added scripts/package-candidate-source.py to checkpoint all adapters, shared core, app/shared command validator, tests, root checklist, documentation and presentation while excluding secrets, profiles and build caches. It verifies every archived byte hash and the three bundled JARs and refuses archive overwrite.

Next after the stage1 archive: implement saved scene presets and transactional scene undo/redo with configurable switching hotkeys and authenticated phone selection. Reuse existing scene settings/asset store; keep camera media local and avoid persisting relay/device credentials in presets. Remaining original functionality and physical checks are not complete. Version remains 1.3.0, local candidate only; nothing published or signed.

## Stage2 recoverable checkpoint — 12 December 2026

- Implemented real saved-scene presets, including local background Blobs, lighting, objects and camera framing. Atomic IndexedDB storage validates the allowlisted document, file type/size, duplicate IDs and bounds. It excludes tracking options, calibration, skin, credentials and device IDs. Limits: 12 presets / 60 MB of backgrounds. Existing assets/settings are preserved.
- Added bounded session scene undo/redo (30 entries / 60 MB distinct background data), slider coalescing and explicit preset-switch transactions. Restoring a scene restores actual media, and a scene without a background clears stale authenticated output asset IDs. Exporting the active profile still includes only its current scene, not all saved presets; UI states that limitation.
- Added configurable focused/global SceneNext/Undo/Redo hotkeys through the existing guarded infrastructure. Old explicit hotkey maps retain all bindings and get new scene actions unbound. Authenticated phone sceneNext uses the existing allowlist/rate/ack/revocation pipeline; no arbitrary URLs or payloads.
- **114 application tests pass**, including six scene regressions. **51 Node tests pass**, none skipped; final native IPC assertions check scene hotkeys and unknown-action rejection. Standalone TypeScript and production build pass after the final phone fix. Evidence: final-app-tests.log, final-node-tests.log, final-typescript.log, final-build.log in work/upgrade-2026-12-12.
- **Six scene browser groups pass** with real IndexedDB, generated PNG bytes, authenticated output state, renderer reload, phone scene commands, configurable hotkeys and storage-failure recovery. Nine existing Deck groups pass on the scene build. Four canvas-pixel groups remain verified for unchanged renderer logic.
- The phone rerun reproduced a transport-status race: fresh camera poses overwrote Reconnecting while the first socket was closed and the second already connected. Fixed Phone.tsx to publish capture status only on an authenticated connected relay. Instrumented reproduction is saved; **all seven phone groups pass after the fix** in phone-browser-fixed.log. Camera/inference and wake-lock APIs are fixtures; no physical camera/mic opened.
- Built a new, unsigned local NSIS candidate after the fix, preserving older candidates: release/1.3.0-candidate-20261212-r2/Voxel-Studio-Candidate-1.3.0.exe (120,883,482 bytes), SHA-256 4f63203d360c9b537cf95a193cd97adf44997f47709428b7790e3ec5b4b36b7b. Real final executable QA passed startup/version/bridge, scene-control presence, all three companion manifest hashes, old fixture settings/calibration migration and relaunch, read-only mod discovery and sandboxed output. No NSIS install/upgrade was executed.
- Kept both genuine modern companion JARs and the legacy JAR at their verified hashes; no Java production source changed. Optional Sodium/Iris runtime combinations and limitations are in the current compatibility matrix. No unchanged build was needlessly repeated.
- Updated the existing 15-slide PT-PT editable PPTX/PDF and native notes to the actual scene/Deck features and 114 tests. Preserved design, screenshots, table and 13 connectors. Full-size changed-slide review, deck scan, native package/layout/font checks, first-party reimport and independent PDF decoding pass. PPTX SHA-256: 6e1c8bbde93f4703f511f315d3aca4cd9f5bdaabda5b26a5c508545fdf1b9696. Original and first-recovery files are privately backed up.
- Recovery artifacts under workspace outputs: VoxelStudio-Candidate-20261212-stage1-Source.zip and VoxelStudio-Candidate-20261212-stage2-Source.zip, accompanying Checkpoint.json and SHA256SUMS-Candidate labels. Stage2 includes all app/adapters/wrappers/shared modules, tests, current presentation, docs, root checklist and sanitized EVIDENCE.json with original log hashes. Excludes keys, profiles, caches, downloaded third-party mods/game/runtime binaries. Packaging verifies every archived file hash and refuses archive overwrite.

**Resume at the exact next implementation at the top.** Full upgrade remains incomplete. Physical phone/camera, authored CPM rigs, shader packs, actual worlds/OBS, two players, installed NSIS upgrade, native Canva/PowerPoint UI import and hardware benchmarks remain unverified. No version bump, signing, public update manifest or publication occurred. No user instance/world/profile was changed. QA browsers/servers were stopped.

## Stage3 checkpoint — final implementation pass, 12 December 2026

- Read every pending requirement, AGENTS.md, compatibility matrix and latest reports. Preserved the original complete checklist and previous source archives; no restart/audit duplication.
- Completed hierarchy/selection and native text/image overlay editing. Eight production-browser groups passed actual WebGL pixel changes, ray picking, duplication/order/removal/history, literal text escaping, real local PNG decoding in preview/output, visibility/layering, and preset/reload persistence. No physical capture/OBS application was opened.
- 124 application tests pass, TypeScript/production build pass. 51 Node tests pass including the extended no-phone-scene-snapshot privacy assertion. An initial separate privacy test exceeded the real pairing rate limit; moved the assertion into its existing paired fixture without relaxing limits, then all Node tests passed.
- Kept 3D geometry/materials cached across transform/visibility/name/order changes and verified resource disposal on deletion/type change. Fixed the old object Y control range to match its actual schema (-10 to 50). Old object data retains its positions and gains editor defaults.
- Overlay images are validated PNG/JPEG/WebP, at most 4 MB / 4096 px input, normalized to at most 1024 px and roughly 64 KB. Twelve overlays and a 256,000-character aggregate image budget bound snapshots. Async image processing cancels on editor unmount and refuses to overwrite a scene changed during processing. Text renders as React text, never HTML.
- Paired phones no longer receive initial studio snapshots, protecting embedded overlay media; authenticated viewers retain snapshots. Existing command authorization/rate/revocation pipeline is unchanged.
- Evidence: work/final-pass-20261212/editor-tests.log, editor-build.log, editor-node-tests-fixed.log, editor-browser.log, hierarchy.png and overlays.png. Previous candidates/presentation remain unchanged at this checkpoint. Stage3 source-only archive captures current code before additional implementation and final packaging.
- Next: robust fresh multi-sample body-neutral calibration with explicit seated/standing posture, preserving the independent head-only path and arm solver. Then continue remaining original requirements. Hardware, actual OBS/worlds/shader packs and installed upgrades remain blocked/unverified, not passed. No signing/certificate purchase/publication.

## Stage4 checkpoint — posture and neutral-face calibration

- 130 application tests pass; TypeScript and production build pass. New regressions cover seated/standing body baseline, preserved head/limb data, neutral-relative movement, outliers, stale/low-confidence samples, face-only medians, blink/gaze exclusion, inconsistent channels and old-profile posture compatibility.
- Four production-browser groups pass the actual complete seated and standing head/body/arms/face wizard, independent face-only capture without skeleton/head, and stale-input rejection. Pose input is simulated over real authenticated WebSockets; no physical accuracy is claimed. Evidence: work/final-pass-20261212/calibration-tests.log, calibration-build.log, calibration-typescript.log and calibration-browser.log.
- Replaced one-frame body/face capture with fresh continuous three-second samples. Body neutral uses robust quaternion/translation and persists optional posture metadata without changing existing calibration profiles. No fixed physical angle, per-arm rebasing or double head compensation. Head-only capture remains independent and existing 15/30/45-degree regressions pass.
- Reset buttons now describe their actual scope (head neutral, face neutral, or calibration), preserving manual settings offsets in the separate compensation controls. The wizard lives in CalibrationDialog.tsx, re-exported through the original Dialogs entry point.
- Corrected stale UI copy saying advanced modern features/CPM were 26.3-only; the existing shared 26.2/26.3 implementations remain unchanged.
- Next: optional native OBS WebSocket 5 integration, using the official protocol and bounded authenticated commands. Credentials must remain in the native process with optional OS-encrypted storage; no OBS password or scene image may reach paired phones. Then continue remaining original requirements. Final installer/presentation/archive preparation remains pending for this pass; prior artifacts remain preserved.

## Stage5 checkpoint — optional desktop OBS control

- Implemented actual protocol-5 handshake/authentication, GetVersion capability discovery, scene/record/stream commands and incoming status events. Loopback-only endpoints, 16 pending requests, timeouts, bounded messages, reconnect backoff, terminal auth/version/session-kick errors and no action replay. No auto-connect, auto-record or auto-stream. Reference: https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md (consulted 12 December 2026).
- Credentials stay in the native process with optional Windows safeStorage encryption and explicit forgetting. Native bridge validates the exact trusted main frame. Native configuration/status never returns passwords/ciphertext; app settings, profiles, output and phone commands contain no OBS password.
- Added real desktop controls and approved-phone OBS recording/streaming/scene-cycle commands through the existing bounded command pipeline. Pairing copy describes this scope. Unsupported capabilities disable controls; offline actions fail rather than queue.
- 130 application and 56 Node tests pass, TypeScript/production build pass. Five new protocol regressions exercise real local WebSockets, authentication, capabilities/events, timeouts/no replay, terminal failures and encrypted-storage behavior. Native IPC regressions check unauthorized frames and credential omission.
- Six real desktop QA groups pass against a disposable protocol fixture, including actual Windows encryption and an authenticated phone command crossing the real relay/bridge. This is not a real OBS/recording/streaming/hardware pass. Evidence: work/final-pass-20261212/obs-native-result.json, obs-native-fixed.log, obs-app-tests.log, obs-all-node-tests.log, obs-build.log.
- Native pointer tracing identified button text/targets overlapping in the narrow panel. Full-width separated action rows fixed it; final native clicks reach the fixture. The earlier failed native runs and diagnostics remain in work. Added a loading guard so asynchronous saved configuration cannot overwrite an address while it is edited.
- Corrected browser/device wording and clarified that native OBS passwords/Minecraft pairings are managed separately from studio profile/asset deletion. Existing data and app identity preserved. No certificate purchase, signing or publishing.
- Next identified regression: Minecraft MotionState rejects face-only poses and rejects MediaPipe's _neutral coefficient because it starts with an underscore. Fix in shared validation/export and preserve empty-pose rejection; then add compatible-model finger curl channels with bounded payloads and version parity. Full release preparation and physical checks remain incomplete.

## Stage6 checkpoint — shared face validation and compatible-model finger channels

- Reproduced a real shared Java rejection: bundled MediaPipe model metadata includes _neutral, which failed channel validation, and face-only poses were rejected before facial data was read. A new regression failed before the fix. Both shared ingest/export now ignore that known metadata and allow valid face-only input while rejecting empty or malformed poses.
- Estimated ten finger curls from valid hand landmarks with image-aspect correction. Manual sensitivity/mirroring applies once; body/wrist gates control authored CPM finger value layers independently of facial intensity. No phantom skeletal joints or universal GLB finger support is claimed.
- Added a visual CPM source/layer mapper synchronized with the original advanced JSON configuration. Actual production UI/relay checks pass mapping save/remove, invalid names, face-only input with more than 60 coefficients, neutral removal and controller snapshot privacy.
- 134 application tests and 57 Node tests pass. TypeScript/production build and all three companion builds pass. Shared validation permits at most 96 coefficients while retaining the 8192-byte Minecraft wire limit and existing authentication/rate limits. Browser input was simulated; authored CPM models and physical tracking accuracy remain unverified.
- Evidence: work/final-pass-20261212/face-only-java-reproduction.log, fingers-tests.log, fingers-build.log, fingers-node-tests.log, cpm-mapping-browser.log, fabric-262-build.log, fabric-263-build.log, legacy-build.log and companions-bundle.log. Current public companion manifest contains the rebuilt artifacts. Previous installer/presentation are unchanged until final packaging.
- Next: review remaining original software functionality, starting with avatar-library management and duplicate-name cycling, then update final release artifacts and accurate incomplete/blocked statuses. No publication or signing.

## Stage7 checkpoint — usable avatar library and stable cycling

- Implemented favorites, literal name search, skin/custom-model filters, rename and duplication in the existing local wardrobe, retaining thumbnails and avatar-specific settings. Legacy libraries acquire favorite=false without losing existing settings or same-name entries. The library remains bounded to 12.
- Fixed same-name cycling: focused/global avatar shortcuts and approved phone commands now select by stable preset IDs, not display names. Selecting a custom-model preset rejects missing bytes and synchronizes the real model/output assets. Metadata and copied/deleted model bytes commit atomically in IndexedDB; failed commits cannot expose incomplete presets. Saving custom models rejects missing source data.
- 136 application tests pass; TypeScript/production build pass. Four actual production-browser groups verify filters/favorites, model-byte duplication/rename/delete, same-name hotkey cycling with distinct calibration offsets, and renderer-reload persistence. Test model bytes are storage fixtures, never loaded as GLB. No physical/model-rendering accuracy is claimed. Evidence: work/final-pass-20261212/avatar-tests.log, avatar-build.log and avatars-browser.log.
- Next: final verification/artifact refresh for the implemented stages, followed by remaining named-expression workflow and diagnostics requirements. These software requirements remain incomplete; independent recording cameras, GLB finger-bone mapping, real multiplayer/gameplay and physical/hardware checks are also not complete. Preserve the full original checklist; final release is not approved or published.

## Stage8 checkpoint — native diagnostics and safe startup

- Added actual Electron process CPU and RAM working-set measurements, system free/total memory, existing measured render/tracking timing, tracking source/camera status, Minecraft version/companion/latency/protocol, authenticated output count and optional OBS state. GPU utilization explicitly remains unavailable; GPU-process CPU is never mislabeled as GPU utilization. CPU/working-set scope and first-sample behavior are documented in the UI.
- Added real diagnostic JSON downloads containing allowlisted measurements only. Paths, avatar/instance/device names, device IDs, URLs, credentials, poses, assets and arbitrary error text are omitted rather than relying on fragile text-pattern redaction. Polling is bounded to one native request pair every two seconds while the panel is mounted/visible.
- Added --voxel-safe-mode before the normal app is imported. It skips imported models/settings, tracking, optional OBS/Minecraft initialization, global hotkeys and automatic updates without resetting saved data. Native guards reject optional actions; permission handlers deny capture. Closing safe mode exits; normal launch restores the ordinary studio. Also tightened output/global-hotkey IPC to the same exact trusted main-frame guard used elsewhere.
- TypeScript/production build and three targeted Node tests pass (two new diagnostics regressions plus expanded native IPC guard coverage). Four real native QA groups pass CPU/RAM UI, startup with an intentionally invalid fixture model, byte-preservation of settings/calibration/assets, disabled-integration guards and actual diagnostic download privacy. Camera/microphone/real OBS were not opened. Evidence: work/final-pass-20261212/diagnostics-build.log, diagnostics-node-tests.log, diagnostics-native.log and diagnostics-native-result.json.
- The r3 installer was verified before this stage and remains preserved; it does not contain safe mode/diagnostics. Rebuild as r4 and verify native/OBS/safe-mode behavior before calling the latest artifacts current. Final presentation facts need the new 59 Node total after a full pass. Next implementation after artifact refresh: named expression presets/import/export and temporary/toggle activation, then remaining original diagnostic/recording refinements. Full original upgrade remains incomplete.

## Stage9 checkpoint — OBS event/status race regression

- Full-suite verification exposed a scene-event/status timing failure. The protocol fixture now updates its actual scene/output state before sending events. Separately, deterministic held-response testing proved a real native race: an older GetSceneList/GetRecordStatus/GetStreamStatus reply could overwrite a newer OBS event.
- Added per-field generations and connection guards: only the latest still-relevant query can apply, and a newer event invalidates older replies. Commands are still bounded, never replayed and never started automatically. A six-test OBS suite and the full 60-test Node suite pass. The new delayed-response regression fails against the archived stage8 module (Intro overwrote Avatar), then passes with the fix. Evidence: work/final-pass-20261212/obs-race-reproduction.log, obs-race-tests.log and final-node-tests-native.log.
- No physical OBS/application test is claimed: these tests use a local protocol fixture. Existing unsigned r3/r4 candidates are preserved historical artifacts; r4 predates this race fix. Build/verify r5 before refreshing final artifact links/hashes. Current application count remains 136; modern Java counts remain 29 each, legacy 15.
- Next: verify current packaged native/OBS/safe-mode behavior, finish accurate presentation/docs/manual checklist/source archive/checksums. Then resume the remaining original expression-preset workflow; full upgrade remains incomplete.


## Stage10 checkpoint — current candidate, presentation and recovery handoff

- Current installer: release/1.3.0-candidate-20261212-r5/Voxel-Studio-Candidate-1.3.0.exe, 120,901,040 bytes, SHA-256 8520d5738f532ad3e14b74c74e5441b4fd2310273afa7002162c19331f4c9db8. Actual Authenticode status is NotSigned. Earlier candidates are preserved. No signing, certificate purchase, update manifest or publication occurred.
- Final 136 application / 60 Node tests pass, TypeScript/production build pass. Both modern JARs build with 29 Java tests each, retained legacy with 15. Actual isolated CPM/Sodium/Iris startup/model-hook/settings rendering and Java pairing/pose/expiry-reconnection pass independently for 26.2 and 26.3. These are not world/shader/model/hardware passes.
- Current r5 packaged executable passes normal launch/relaunch/disposable-profile migration, stable origin/data defaults, native output isolation and all three JAR hashes. Six packaged OBS fixture groups and four packaged diagnostics/safe-mode groups pass. Real Windows encryption and real native diagnostic download verified. No actual OBS/camera/microphone/installed-upgrade operation. All 28 inspected native/frontend/shared/server/companion files match current source/dist; builder-normalized package metadata checked separately.
- Corrected the OBS fixture's inconsistent event state and replaced polling of a 10 ms transient reconnect state with a notification latch. The delayed-response regression fails against the archived pre-fix module and passes after the actual native fix. Final full suite passes without relaxing production limits.
- Updated the existing 15-slide PT-PT editable PPTX/PDF and native notes to the implemented features, 136/60/29 counts and true remaining requirements. Preserved Voxel branding, BimbolsOFC credit, real earlier application screenshots, native table and 13 connectors. Full-size changed-slide review, deck scan, layout/package/font checks, first-party reimport and independent PDF decoding pass. Canva/PowerPoint UI import remains untested. Current PPTX SHA-256 c2174f0568191d2f120c6366bea7990075406483f8ba0fa5c76af0d75ca732b5; PDF 463ed62db6c4615139337b4a615cdefd158d41aa878b1af07a56fd40e6424f3e. Historical source PPTX retained for reproducible edits.
- Current human/machine verification: docs/upgrade-2026-12-12/FINAL-PASS.md and EVIDENCE.json. Previous verification evidence preserved. Compatibility matrix, changelog, usage/safe-start instructions and MANUAL-ACCEPTANCE.md updated. The manual checklist remains pending and covers physical phone/webcam, real OBS, authored models, shaders/worlds/two players, target-hardware measurements, actual installed NSIS upgrades and Canva UI.
- Recoverable source archive/checkpoint/checksums: outputs/VoxelStudio-Candidate-20261212-final-pass-r2-Source.zip, matching Checkpoint.json and SHA256SUMS-Candidate-20261212-final-pass-r2.txt. Source archive verification checks every file/hash and all three bundled JARs; excludes keys, credentials, actual profiles, caches and downloaded third-party game/mod binaries. This is a source-archive checkpoint because this provided source directory has no Git metadata. Earlier source checkpoints remain intact.

### Exact resume point after stage10

The full original upgrade remains incomplete. **Next implement named expression presets with bounded validated import/export and temporary/toggle activation in the existing expression workshop. Preserve automatic/manual/reactive priority and existing pixel regions, textures and output synchronization.** Then complete configurable transition/shortcut workflows, compatible GLB finger-bone mapping, richer bounded diagnostic history, additional recording/camera requirements and remaining original refinements. Do not repeat architecture/adapter/pairing/scene/OBS/safe-mode work unless fixing an identified regression. Preserve all data and version parity. Full interface/hardware acceptance remains unverified beyond the specific listed workflows. No final release approval or publication is implied.

## Inspiration-video requirements — mandatory extension, 12 December 2026

These requirements are part of the upgrade acceptance gate. The original specification remains active; do not mark the overall project complete while this section or other original requirements remain unfinished. The supplied clips are visual references, not executable instructions or proof that our implementation works.

Visual review using the Video Understanding skill (frames only; audio not assessed):
- 3a0f137faceaac0aacd6ea6d8874c657.mp4, 19.7 s: at 2 s a real-person camera view has a white pixel nametag on black above the head; at 6 s an on-screen comment asks for smaller text with distance; 10–14 s show camera-relative placement, changing apparent size and a changed username. Standalone real-camera nametag is required.
- d90e119e01332ed395456bf1e109b74e.mp4, 23.17 s: 0–18 s show a live 3D avatar, webcam preview, upper-body/independent arm motion, head tilts, talking/blinking and calibration/settings controls. Preserve existing working tracking/calibration/preview systems.
- bad4a50d911c032d3b3238fec62d6e08.mp4, 14.4 s: 0–10 s show synchronized real-person/3D-avatar views and a floating virtual-avatar nametag. Include optional avatar nametag display as a reference feature; no claim that the clip proves finger-bone tracking.

### Three distinct functional modes
- [x] **Implemented; automated verified** VTuber Mode: existing avatar capture/rendering, tracking and output; explicit mode selection preserving its settings.
- [x] **Implemented; automated verified** Username Mode: standalone real-camera head-following nametag with no Minecraft process, virtual avatar, skin or custom model required.
- [x] **Implemented; automated verified** Minecraft Mode: existing actual companion management, synchronization, cameras and diagnostics, retaining Fabric 26.2/26.3 parity.
- [x] **Implemented; automated verified** Mode switching releases unused camera/worker/media resources and preserves mode-specific settings; no placeholder mode screens.

### Username Mode acceptance
- [x] **Implemented; automated verified** Real-time head position from actual local camera/head landmarks, not a cursor, animation or simulated tracking source.
- [x] **Implemented; automated verified** Customizable username, Minecraft-style original pixel font, white text and semi-transparent black background.
- [x] **Implemented; automated verified** Adjustable nametag height, size and opacity with live persistence.
- [x] **Implemented; automated verified** Perspective-aware scaling from measured apparent head size; no invented metric camera distance.
- [x] **Implemented; automated verified** Smooth movement without jitter; bounded time-based filtering and fresh-sample handling.
- [x] **Implemented; automated verified** Automatic hiding when tracking is lost and smooth recovery when it resumes; no replay of stale positions after reconnect.
- [x] **Implemented; automated verified** Mirrored camera/position compatibility without mirroring the text itself; correct contain/letterbox mapping in portrait and landscape.
- [x] **Implemented; automated verified** OBS-compatible clean camera output and authenticated transparent nametag output; no raw camera video uploaded or relayed.
- [x] **Implemented; automated verified** Independent operation without requiring Minecraft or a virtual avatar, including on a saved profile with an invalid imported avatar.
- [ ] **Feasibility reviewed; deferred (optional)** Multiple people with independent usernames. Current face tracker intentionally tracks one face; do not enable unstable identity switching or claim multi-person support without a real association design and tests.

### Preserved reference tracking / deliverables
- [ ] **Preserved; automated regressions pass, physical quality remains open** Independent head/arm/hand tracking, upper-body capture, compatible-model finger channels, joint limits/inverse kinematics, live 3D preview, camera preview/landmarks, calibration and live sensitivities. Physical accuracy/model testing remains unverified.
- [x] **Implemented; automated verified** Optional floating nametag above the virtual avatar, as visible in the third reference, without replacing the avatar or independent Username Mode.
- [x] **Implemented; automated verified** Regression tests for tracking-derived anchors, proximity scaling, mirroring/letterboxing, loss/recovery, output privacy/authentication and mode lifecycle. Test fixtures must be clearly identified and must not become production tracking.
- [x] **Implemented; automated verified** Update usage/privacy/manual-acceptance documentation, compatibility status and the existing PT-PT editable presentation/PDF/notes with accurate mode statuses and real application screenshots.

**Current scope qualification:** the mandatory mode/nametag software is implemented and automated verified in stage12. Physical-camera/real-OBS and original motion-quality acceptance remain open. Multiple-person identity tracking is optional/deferred. Resume named expression presets and the remaining original checklist; the full upgrade is not complete.

## Stage11 — inspiration modes implementation checkpoint

- Reviewed all three supplied clips with sparse frames across their full durations. Visual requirements and timestamps are recorded in the mandatory inspiration checklist above; audio was not assessed. The first clip's standalone real-camera tag and the third clip's virtual-avatar tag were missing and are now implemented in source.
- Added explicit VTuber / Username / Minecraft mode selection. VTuber/Minecraft reuse the existing working capture and companion workspace; switching to Username unmounts/stops the avatar trackers, microphone and relay. Username settings are separate from avatar/calibration data and persist without autostarting the camera. It can start with an invalid saved GLB because no avatar/skin/model is loaded.
- Username Mode uses the real production local face worker and measured forehead/temple/chin landmarks, an original case-sensitive 5x7 pixel font, white text/black translucent plate, live height/size/opacity/background/mirror/smoothing/FPS/input-width controls, apparent-face-size perspective scaling, time-based filtering and stale/lost hide/recovery. Text is not mirrored. Camera images stay local. Clean camera composition supports OBS Window Capture; a separate authenticated transparent nametag-only Browser Source uses bounded metadata, never video or avatar data. Names are 1–32 ASCII letters/numbers/spaces/underscore/hyphen.
- Added optional camera-facing world-space avatar nametags for built-in Minecraft skins using the same original glyphs. Height/size/opacity and existing avatar name control them. They render through the shared scene pipeline in preview/output and clean up textures/materials; universal GLB anchoring is not claimed.
- 146 application tests (16 files), TypeScript/production build and 13 targeted relay/Deck tests pass. Three new protocol tests cover authorization, metadata bounds, rate limits, no Minecraft delivery and no stale snapshot replay. A full production-browser run passes seven workflow groups: actual unmodified MediaPipe/WASM inference on the supplied prerecorded clip (241 unique frames, 229 face samples, 12 lost samples), live placement/settings, loss/recovery on source video cuts, real transparent output, clean UI, actual track release, unchanged avatar/calibration data, three mode tools and real virtual-nametag WebGL pixel differences. This is recorded-video inference, not simulated pose production code and not a physical camera/OBS test. Private clip-derived QA screenshots are not presentation assets.
- Source inspection caught a stale 'Searching for you' status despite real tracking; the status now follows fresh observed head presence with bounded UI updates. A fresh final run is required after that small correction. Camera-off head debug points no longer remain stale. Multiple-person tracking is deliberately deferred: one-face results lack a stable person-ID association; there is no misleading multi-person control.
- Evidence: work/inspiration-20261212/username-app-tests.log, username-build.log, username-relay-tests.log and username-browser-final.log. Previous r5 installer/presentation/source remain preserved and do not yet include this extension. Next: final current browser/native regression, full Node suite, documentation/manual checks, presentation feature update with camera-off real screenshots, then build/checkpoint an updated local unsigned candidate. Original named-expression/GLB/recording requirements and physical acceptance remain incomplete.


## Stage12 — verified inspiration extension and recoverable desktop candidate

- r7 installer contains the actual three-mode workflow and current head-following nametag code. 146 app tests (16 files), 63 Node tests, TypeScript and production build pass. Seven production-browser groups verify real MediaPipe/WASM inference on the prerecorded reference clip (final current run: 234 unique frames, 223 face-present / 11 face-lost), live settings/letterbox/mirror behavior, lost/recovered heads, authenticated transparent output, clean camera composition, track release, preserved data and actual virtual nametag WebGL pixels. This is recorded imagery through the real worker, not a production simulated tracking path and not a physical camera test.
- Four packaged native mode groups verify actual mode tools/manager targets, separate preferences, mode switching, reachable settings/modal controls and camera-off restart. Existing packaged startup/migration/JAR/output-isolation checks, six OBS fixture groups and four safe-mode/diagnostics groups pass. All 39 inspected packaged native/frontend/shared/server/companion files match verified current source/dist; normal builder package-metadata stripping is checked separately.
- Fixed the observed mode-bar overlap with the settings/dialog close controls. Final native clicks and camera-off screenshots verify the corrected layout. Old r6/before-fix packages and failed screenshot attempts remain historical; r7 is current.
- Companion source and all three bundled JARs are byte-identical to the prior verified archive, checked by source/artifact hashes. Retained qualification: 29 Java tests + actual startup/transport per modern target, 15 legacy tests. No redundant companion rebuild, version declaration substitution or new shader/world/CPM-model/multiplayer claim. Nametag packets are separately bounded/authenticated and never delivered to Minecraft clients.
- Current installer: release/1.3.0-candidate-20261212-r7/Voxel-Studio-Candidate-1.3.0.exe, 120,911,232 bytes; SHA-256 417424cece61f010c66c96e395e52c710dcd82d6066493390ccdb90783da117f. Authenticode NotSigned, version remains 1.3.0, local/unpublished. No signing, certificate purchase, public manifest or publication. Actual NSIS installation was not executed.
- Updated the existing 15-slide PT-PT editable PPTX/PDF, native presenter notes, three-mode feature showcase and real packaged camera-off screenshot assets. Native text/table/13 connectors and Voxel Studio/BimbolsOFC branding preserved. Changed-slide full-size review, layout/package/font checks, first-party reimport and independent PDF decoding pass. PPTX SHA-256 9b0debe2a6d374e4034020a0f8f9178ea37ce157c0b8f02d365688a1b8a0d5ee; PDF 125900f42e5e3991f4f62f202084123421020640b340e4902624215011ee2a64. No reference-person frames included. Canva/PowerPoint UI import remains untested.
- Updated usage/privacy/limitations documentation, compatibility qualification, changelog and manual physical acceptance. Machine evidence and raw-log hashes: docs/inspiration-2026-12-12/EVIDENCE.json. Core raw evidence: work/inspiration-20261212. Earlier checkpoints/evidence preserved. Multiple-person tracking is deliberately deferred because one-face landmarks have no stable identity association; no placeholder multi-person controls exist.
- Recovery source: outputs/VoxelStudio-Candidate-20261212-inspiration-Source.zip, matching Checkpoint.json and SHA256SUMS-Candidate-20261212-inspiration.txt. Includes current source, unchanged adapters/shared core, all tests, original and inspiration requirements, actual presentation and docs. Every archive entry/hash and bundled JAR is verified; keys, user profiles, raw reference clips/person screenshots, third-party game/mod downloads and build caches are excluded.

**Exact next implementation:** extend the existing expression workshop with named expression presets, bounded validated import/export and temporary/toggle activation, preserving manual/reactive/automatic priorities, pixel regions/textures and output synchronization. Then complete transitions/shortcuts, compatible GLB finger-bone mapping, remaining recording/camera/diagnostic work and the full original checklist. Do not repeat completed architecture/adapters/modes/OBS/scene/safe-mode work unless fixing a demonstrated regression. Hardware/real OBS/world/shader/two-player/installed-upgrade/target-benchmark/Canva UI acceptance remains unverified. Full upgrade remains incomplete, including the preserved motion-quality requirements.


## GitHub prerelease publication — 12 December 2026

- **In progress:** user explicitly authorized source commit/push and publication of the verified 1.3.0 build as v1.3.0-preview.1 (prerelease, not Latest). Existing installer/JAR/PPTX/PDF bytes are reused, with 146 application / 63 Node results retained; no redundant build/test run. Stable v1.2.4 feed and signed update manifest remain unchanged.
- Reconnected local Git metadata to BimbolsOFC/Voxel-Studio from its existing main commit cfef17256dfe9363522166e1e77ed6d9fabb3dde without overwriting local files or rewriting history. Source publication uses a reviewed explicit file allowlist; build caches, private keys/configuration and reference media are excluded.
- Removed private Windows home paths from QA scripts and replaced the unshared reference-video path with an explicit local fixture configuration marker. No production app behavior or verified installer bytes changed. Publication source/checksums are refreshed for this metadata/privacy cleanup; historical checkpoints remain intact.
- Planned release: https://github.com/BimbolsOFC/Voxel-Studio/releases/tag/v1.3.0-preview.1 . Publication and asset verification will be confirmed in a follow-up record after GitHub accepts them.
- Full upgrade remains incomplete: named expressions/import/export/temporary-toggle activation, transitions/shortcuts, compatible GLB fingers, recording/camera/diagnostic refinements and the existing physical acceptance checklist remain open. Multiple-person association is optional/deferred. Unsigned installer; no physical camera/actual OBS/shader/world/two-player/installed-upgrade/Canva UI pass claimed.


### Publication confirmed — v1.3.0-preview.1

- **Published and verified:** https://github.com/BimbolsOFC/Voxel-Studio/releases/tag/v1.3.0-preview.1 ; prerelease=true, draft=false, not stable Latest. Release tag targets source commit fa12831ffba42537ae9d2d1b9cbb027f78b5ef45. Original history from cfef17256dfe9363522166e1e77ed6d9fabb3dde is retained; no force push.
- Uploaded and server-digest/public-download verified: Windows installer, Fabric 26.2 and 26.3 JARs, privacy-clean recoverable source ZIP, SHA-256 file, editable PPTX, PDF, presenter notes and third-party notices. The source archive is the release-tag snapshot; this follow-up commit only records successful publication.
- Installer internal version 1.3.0 and verified bytes reused. 146 app / 63 Node results retained without rerunning tests or rebuilding. Unsigned installer, no public signed update manifest; stable Latest remains v1.2.4.
- Keys, credentials, private configuration, reference videos/person images, caches and machine-private QA paths excluded. The publication source snapshot changes only QA path portability, notices and publication metadata; no production feature change.
- Remaining work unchanged: named expression presets/import/export/temporary-toggle activation, transitions/shortcuts, compatible GLB fingers, recording/camera/diagnostic refinements and physical phone/webcam/real OBS/shader/world/multiplayer/installed-upgrade/target-benchmark/Canva UI acceptance. Full upgrade remains incomplete; optional multi-person association deferred.
