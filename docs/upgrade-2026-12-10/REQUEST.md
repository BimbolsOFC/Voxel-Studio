# Voxel Studio — Major Application Upgrade, Multi-Version Minecraft Integration & Project Presentation

Perform a major functionality, quality, performance, compatibility and user experience upgrade to the existing Voxel Studio application and its Minecraft companion mod.

Additionally, create a complete professional presentation of the Voxel Studio project designed for Canva.

Before implementing anything, inspect the entire current codebase, AGENTS.md, project documentation, tracking architecture, Minecraft companion mod, communication protocols and rendering systems.

Identify existing bugs, unfinished features, performance bottlenecks and architectural weaknesses.

Preserve the Voxel Studio name, branding, existing functionality, user settings and assets.

Do not unnecessarily rebuild the application or duplicate existing systems.

## 1. Advanced Face Tracking

Improve facial tracking accuracy, responsiveness and natural appearance.

Implement or improve:

- Independent eye blinking.
- Horizontal and vertical eye movement.
- Eyebrow movement.
- Mouth tracking.
- Natural smiling.
- Facial expression recognition.
- Microphone-assisted lip synchronization.
- Automatic face calibration.
- Head rotation accuracy.
- Camera angle compensation.
- Adaptive tracking smoothing.
- Individual facial feature sensitivity.
- Tracking recovery.
- Expression transitions.

Combine microphone-based lip synchronization with camera-based mouth tracking.

Prevent facial animation jitter, unnatural movements and excessive blinking.

Preserve the Minecraft pixel-art aesthetic.

## 2. Advanced Body and Hand Tracking

Improve the existing body tracking system.

Implement or improve:

- Independent shoulder tracking.
- Elbow rotation.
- Wrist rotation.
- Neck movement.
- Torso movement.
- Natural arm positioning.
- Hand tracking.
- Finger tracking on compatible models.
- Gesture recognition.
- Sitting and standing calibration.
- Independent body-part sensitivity.
- Movement limits.
- Confidence-aware tracking.
- Smooth tracking recovery.

Prevent inverted joints, broken limbs, unnatural stretching and unstable rotations.

Maintain compatibility with existing Minecraft avatars and custom models.

## 3. Smartphone Tracking Improvements

Improve smartphone tracking and pairing.

Include:

- QR code pairing.
- Automatic reconnection.
- Connection latency measurements.
- Tracking FPS measurements.
- Camera quality settings.
- Front and rear camera selection.
- Portrait and landscape support.
- Improved low-light tracking.
- Low-camera-angle compensation.
- Monitor-relative calibration.
- Head-only recalibration.
- Reduced battery consumption.
- Screen wake lock where supported.

Keep camera processing local whenever possible.

Do not expose unauthenticated endpoints.

## 4. Minecraft Multi-Version Fabric Companion Mod

Develop and maintain fully functional companion mods for:

- Minecraft Java Edition 26.2 — Fabric.
- Minecraft Java Edition 26.3 — Fabric.

Both versions are mandatory targets.

Do not simply change the Minecraft version declared in the mod metadata.

Implement actual compatibility with each version's rendering systems, networking APIs, mappings or official names, mixins and Fabric APIs.

Consult official documentation:

- https://www.fabricmc.net/2026/06/15/262.html
- https://www.fabricmc.net/2026/09/15/263.html
- https://fabricmc.net/develop/
- https://docs.fabricmc.net/

Verify the appropriate Java, Gradle, Fabric Loom, Fabric Loader and Fabric API requirements independently for each version.

## 5. Shared Minecraft Mod Architecture

Design a maintainable multi-version architecture.

Use a shared core for functionality that does not depend on specific Minecraft APIs.

Suggested structure, adapted to the existing repository:

- minecraft-companion/
  - common/
  - fabric-26.2/
  - fabric-26.3/

The common module should contain, wherever practical:

- Connection protocol.
- Authentication.
- Pose data structures.
- Quaternion calculations.
- Animation interpolation.
- Expression data.
- Configuration models.
- Packet validation.
- Shared utilities.

Version-specific modules should handle:

- Minecraft rendering hooks.
- Version-specific mixins.
- Fabric networking integration.
- Player model modifications.
- Gameplay event detection.
- In-game settings.
- Version-specific compatibility adapters.

Avoid maintaining two completely duplicated codebases.

Produce two independent, installable JAR files using the existing release naming conventions.

Example output:

- VoxelStudio-Fabric-26.2-[version].jar
- VoxelStudio-Fabric-26.3-[version].jar

Preserve older supported companion versions separately.

Make it easier to support future Minecraft versions without rewriting the entire mod.

## 6. Minecraft Motion Capture Improvements

Improve real-time synchronization between Voxel Studio and Minecraft.

Support:

- Head pitch, yaw and roll.
- Neck movement.
- Upper-body orientation.
- Shoulder movement.
- Independent arm movements.
- Elbow articulation on compatible models.
- Wrist articulation on compatible models.
- Facial expressions.
- Blinking.
- Eye movement.
- Lip synchronization.
- Additional animation channels on compatible rigs.

Use the same calibrated tracking pose as the desktop application.

Never apply camera compensation twice.

Motion capture must only affect visual animations.

Do not modify Minecraft hitboxes, combat mechanics, movement speed, physics or server-authoritative gameplay.

## 7. Intelligent Animation Blending

Improve blending between vanilla Minecraft animations and real-life tracking.

Support:

- Walking.
- Sprinting.
- Sneaking.
- Jumping.
- Swimming.
- Mining.
- Eating.
- Using items.
- Riding entities.
- Sleeping.
- Idle animations.

Allow independent tracking weights for each body part.

Add configurable animation priorities.

Prevent held items from appearing incorrectly positioned.

Smoothly return to vanilla animations when tracking is disconnected.

Maintain equivalent behavior in Minecraft 26.2 and 26.3 wherever supported.

## 8. Customizable Player Models Integration

Improve optional CPM integration for both Minecraft versions.

Verify the availability of compatible CPM releases and APIs independently.

Support configurable animation channels for:

- Ears.
- Tails.
- Hair.
- Antennas.
- Wings.
- Fingers.
- Additional limbs.
- Facial geometry.
- Custom eyes.
- Custom mouths.
- Accessories.

Create a visual tracking-channel mapping interface in Voxel Studio.

Allow users to configure:

- Rotation limits.
- Sensitivity.
- Animation intensity.
- Interpolation.
- Secondary motion.
- Default positions.

Support natural secondary movement for compatible tails, ears and accessories.

If CPM is unavailable for either Minecraft version, keep its integration optional and ensure the companion works without it.

Do not invent CPM APIs or claim universal compatibility with arbitrary models.

## 9. Minecraft Reactive Expressions

Improve bidirectional communication between Minecraft and Voxel Studio.

Support automatic avatar reactions to events such as:

- Taking damage.
- Low health.
- Death.
- Respawning.
- Finding valuable items.
- Completing advancements.
- Changing dimensions.
- Entering different biomes.
- Sleeping.
- Swimming.
- Becoming AFK.
- Returning from AFK.

Create a visual reaction editor.

Allow each reaction to have:

- Facial expression.
- Animation.
- Sound effect.
- Intensity.
- Duration.
- Cooldown.
- Priority.

Manual expressions must override automatic reactions when necessary.

Allow reactions to be disabled individually.

Ensure each event uses real Minecraft event hooks available in the target version.

## 10. Minecraft In-Game Settings

Create a professional in-game configuration interface for both Fabric versions.

Include:

- Voxel Studio connection status.
- Mod version.
- Minecraft version.
- Protocol version.
- Connection latency.
- Tracking update rate.
- Head tracking toggle.
- Body tracking toggle.
- Facial tracking toggle.
- Animation blending settings.
- Movement sensitivity.
- Reactive expressions toggle.
- Recenter tracking.
- Disconnect.
- Reset settings.

Add configurable keybindings.

Support Mod Menu when a compatible version is available.

Provide a native configuration screen when Mod Menu is unavailable.

## 11. Multiplayer Motion Capture

Improve optional multiplayer synchronization.

Players using compatible versions of the companion should be able to see each other's visual motion capture on supported servers.

Include:

- Optional server-side synchronization.
- Explicit player consent.
- Server administrator controls.
- Pose interpolation.
- Distance-based update rates.
- Packet validation.
- Bandwidth optimization.
- Rate limits.
- Connection cleanup.
- Protocol compatibility checks.

Multiplayer synchronization must be disabled by default.

Transmit only necessary skeletal rotation and expression data.

Never transmit raw camera footage, microphone recordings or private credentials.

Preserve standalone tracking on servers without the companion server mod.

## 12. Minecraft Cinematic Camera System

Improve recording-focused camera modes.

Include:

- Front-facing avatar camera.
- Third-person camera.
- Orbit camera.
- Fixed camera.
- Shoulder camera.
- Camera presets.
- Smooth transitions.
- Adjustable field of view.
- Adjustable camera distance.
- Camera movement smoothing.

Where technically practical, implement an independent recording camera without changing the gameplay camera.

Allow isolated avatar output for OBS where supported.

Respect server restrictions and avoid exposing hidden gameplay information.

## 13. Voxel Studio Scene Editor

Create or improve the virtual scene editor.

Allow customization of:

- Background images.
- Supported video backgrounds.
- Transparent backgrounds.
- Green screens.
- Lighting.
- Shadows.
- Avatar position.
- Avatar scale.
- Camera rotation.
- Camera zoom.
- Environmental effects.
- Decorative objects.
- Text overlays.
- Image overlays.

Add scene presets, scene switching, undo and redo.

Create a clear hierarchy for managing scene objects.

Allow scene changes using configurable hotkeys.

## 14. Avatar Customization

Improve avatar management.

Include:

- Avatar library.
- Avatar thumbnails.
- Favorites.
- Search and filtering.
- Avatar duplication.
- Animation presets.
- Expression presets.
- Accessory management.
- Texture replacement.
- Minecraft skin customization.
- Independent accessory visibility.
- Avatar-specific tracking settings.

Support existing model formats and compatible GLB models.

Validate imported models and textures.

Preserve existing assets and user data.

## 15. Expression and Gesture Editor

Create an improved expression and gesture editor.

Allow users to:

- Create custom expressions.
- Combine facial movements.
- Configure expression intensity.
- Configure transitions.
- Assign keyboard shortcuts.
- Create temporary and toggle expressions.
- Bind expressions to supported hand gestures.
- Preview expressions.
- Import and export presets.

Prevent conflicts between manual expressions, reactive expressions and real-time tracking.

## 16. OBS and Streaming Improvements

Improve existing OBS integration.

Support:

- Transparent avatar output.
- Independent output resolution.
- Configurable output FPS.
- Multiple output configurations.
- Clean output without interface elements.
- Standalone output window.
- Browser source output.
- Scene switching through hotkeys.
- Automatic reconnection.
- Optional OBS WebSocket integration.

Where supported, react to OBS events such as scene changes, recording status and streaming status.

Protect OBS credentials.

Ensure the main viewport, Minecraft companion and streaming output use consistent avatar poses.

## 17. Virtual Stream Deck

Create an optional smartphone control panel for Voxel Studio.

Allow users to remotely:

- Change expressions.
- Switch avatars.
- Switch scenes.
- Recenter tracking.
- Toggle tracking.
- Trigger animations.
- Control supported OBS functions.
- Switch Minecraft camera presets.

Allow customizable button layouts and icons.

Use authenticated pairing and restrict access to approved devices.

Keep the interface lightweight and responsive.

## 18. User Interface Improvements

Improve the existing application interface while preserving the Voxel Studio identity.

Focus on:

- Main dashboard.
- Navigation.
- Avatar preview.
- Tracking settings.
- Minecraft integration.
- Scene editor.
- Avatar library.
- Expression editor.
- Output controls.
- Connection indicators.
- Error messages.
- Tooltips.
- Loading states.

Add collapsible panels and adjustable workspace layouts.

Keep the avatar preview as the primary focus.

Use a clean, modern, professional design with restrained animations.

Do not unnecessarily rename existing features or sections.

## 19. Multi-Version Minecraft Mod Manager

Expand the existing mod manager to support Minecraft 26.2 and 26.3 independently.

Detect installations from:

- Official Minecraft Launcher.
- Modrinth App.
- CurseForge.
- Prism Launcher.
- Custom installations.

Display each detected instance's:

- Minecraft version.
- Mod loader.
- Fabric Loader version.
- Companion mod version.
- Required dependencies.
- Compatibility status.

Include:

- Install Mod.
- Update Mod.
- Repair Installation.
- Uninstall Companion.
- Open Mods Folder.
- Select Custom Instance.

Automatically select the correct companion JAR for each Minecraft version.

Prevent installation of the 26.3 companion into a 26.2 instance and vice versa.

Allow both versions to be installed in separate Minecraft instances simultaneously.

Never overwrite or delete unrelated mods.

Ask for confirmation before modifying Minecraft instances.

Support safe rollback of companion updates.

Package both companion JARs with the Voxel Studio distribution.

## 20. Performance Optimization

Optimize Voxel Studio and both Minecraft companion versions for mid-range gaming computers.

Target hardware:

- Intel Core i5-9400.
- NVIDIA RTX 3060 Ti.
- 32 GB RAM.
- 8 GB VRAM.

The user should be able to run Voxel Studio, Minecraft and OBS simultaneously with minimal performance impact.

Implement:

- Adaptive tracking resolution.
- Configurable tracking FPS.
- Efficient GPU acceleration where supported.
- Texture caching.
- Efficient memory management.
- Resource cleanup.
- Reduced unnecessary rendering.
- Bounded packet queues.
- Non-blocking network communication.
- Background processing optimization.
- Reduced processing when inactive.

Include Low, Balanced and High performance profiles.

Measure actual performance.

Never fabricate benchmark results.

## 21. Diagnostics and Troubleshooting

Improve the diagnostics center.

Display actual available measurements for:

- CPU usage.
- GPU usage.
- RAM usage.
- Rendering FPS.
- Tracking FPS.
- Tracking latency.
- Minecraft connection latency.
- OBS output status.
- Camera status.
- Active tracking source.
- Minecraft version.
- Companion version.
- Protocol compatibility.

Include readable errors and troubleshooting instructions.

Allow diagnostic log exports with sensitive information redacted.

Add a safe mode that disables optional integrations when troubleshooting startup crashes.

## 22. Reliability and Security

Review the complete application and both mod versions for security and stability issues.

- Validate all network messages.
- Authenticate local connections.
- Protect connection credentials.
- Restrict local services by default.
- Prevent unauthorized remote control.
- Validate imported assets.
- Limit network payload sizes.
- Handle malformed configuration files.
- Recover from connection failures.
- Prevent memory leaks.
- Preserve user settings during updates.

Do not introduce unnecessary external services or mandatory accounts.

## 23. Professional Canva Project Presentation

Create a complete professional presentation introducing and showcasing Voxel Studio.

The presentation should be suitable for presenting the project publicly, demonstrating its technology, explaining its features and attracting potential users.

Presentation language: European Portuguese.

Use an attractive, professional visual identity inspired by:

- Minecraft voxel aesthetics.
- Modern VTuber software.
- Dark technological interfaces.
- Purple and black accents, unless the existing branding uses a different palette.

Use the actual Voxel Studio logo and existing project assets wherever available.

Do not redesign the project's identity unnecessarily.

Use a 16:9 presentation format.

Create approximately 15 slides.

### Slide 1 — Cover

- Voxel Studio.
- Project logo.
- Developer: BimbolsOFC.
- Subtitle: Real-time Motion Capture & Minecraft VTuber Studio.
- Attractive avatar showcase.

### Slide 2 — What is Voxel Studio?

Explain the purpose of the software.

Introduce it as a VTuber and motion capture application with Minecraft integration.

### Slide 3 — The Problem

Explain common challenges:

- Expensive motion capture equipment.
- Limited webcam access.
- Complicated tracking configuration.
- Limited Minecraft avatar integration.
- Multiple applications required for streaming.

### Slide 4 — Our Solution

Explain how Voxel Studio addresses these challenges.

Show smartphone tracking, avatar animation and Minecraft integration working together.

### Slide 5 — Main Features

Showcase the application's verified features using icons and screenshots.

### Slide 6 — Motion Capture

Explain face, head, body and supported hand tracking.

Show the tracking pipeline visually.

### Slide 7 — Smartphone Tracking

Explain how users can use their smartphones as tracking devices without purchasing dedicated motion capture equipment.

### Slide 8 — Minecraft Integration

Showcase the companion mod and its integration with the Minecraft player model.

Include supported tracking channels and animation blending.

### Slide 9 — Minecraft Compatibility

Present:

- Minecraft Fabric 26.2.
- Minecraft Fabric 26.3.
- Optional CPM integration where verified.
- Single-player tracking.
- Supported multiplayer synchronization.

Clearly distinguish implemented and planned compatibility.

### Slide 10 — Avatar Customization

Show Minecraft skins, compatible custom models, facial expressions and accessories.

### Slide 11 — OBS and Content Creation

Explain transparent avatar output, streaming, recording and scene customization.

### Slide 12 — How It Works

Create a professional architecture diagram showing:

Camera / Smartphone
→ Motion Capture
→ Voxel Studio
→ Avatar Animation
→ Minecraft / OBS

Explain the communication between components.

### Slide 13 — Technology and Performance

Present the actual technologies used by the existing application.

Include only verified performance measurements.

Explain the performance optimization strategy.

### Slide 14 — Development Roadmap

Create a visual roadmap separating:

- Implemented features.
- Features currently in development.
- Planned features.
- Future Minecraft compatibility.

Do not invent release dates.

### Slide 15 — Closing

Include:

- Voxel Studio branding.
- Developer name.
- Project vision.
- Existing verified project links, if available.
- Final project showcase.

Do not invent Discord invites, websites, GitHub repositories or download links.

## 24. Presentation Design Requirements

The presentation must not look like a generic text-heavy school slideshow.

Use:

- Professional typography.
- Consistent spacing.
- Strong visual hierarchy.
- Actual application screenshots.
- Minecraft avatar renders.
- Architecture diagrams.
- Feature illustrations.
- Consistent iconography.
- Minimal, readable text.
- High-quality slide layouts.

Use screenshots of the actual application when available.

If screenshots cannot be captured, use existing project assets or clearly labeled conceptual illustrations.

Do not create fake screenshots that misrepresent implemented features.

Create short presenter notes for every slide explaining what should be said during the presentation.

Clearly distinguish released, experimental and planned functionality.

## 25. Canva Export and Presentation Deliverables

If authorized Canva integration is available, create an editable Canva presentation.

Otherwise, create a complete editable PowerPoint presentation compatible with Canva import.

Do not stop at writing a presentation outline.

Generate the actual presentation files.

Include:

- VoxelStudio-Presentation.pptx
- VoxelStudio-Presentation.pdf
- Presentation-Notes.md
- Presentation-Assets/

Keep slide text, diagrams and layouts editable wherever possible.

Include the original images and graphics used in the presentation.

Use standard fonts or properly licensed fonts.

Render and visually inspect every slide before completing the presentation.

Fix overlapping text, missing images, poor contrast and incorrect alignment.

Create instructions explaining how to import the PowerPoint into Canva.

Do not claim a Canva project was created if only a PowerPoint was generated.

Store presentation deliverables in an appropriate project documentation or presentation directory.

Do not increase the distributed application size by bundling unnecessary presentation assets with the installer.

## 26. Testing Both Minecraft Versions

Independently build and test:

- Minecraft Fabric 26.2.
- Minecraft Fabric 26.3.

Verify:

- Successful Gradle builds.
- Fabric client startup.
- Companion initialization.
- Secure pairing.
- Connection and reconnection.
- Head tracking.
- Body tracking.
- Supported facial expressions.
- Animation blending.
- Vanilla animation compatibility.
- Reactive expressions.
- Configuration persistence.
- Minecraft instance detection.
- Correct mod installation.
- Protocol compatibility.
- Optional multiplayer synchronization.

Create a compatibility matrix showing which features were actually tested on each version.

Do not claim compatibility solely because the JAR compiled successfully.

Run existing Voxel Studio automated tests, TypeScript checks and production builds.

Add regression tests for new functionality.

Document hardware tests that cannot be performed.

## 27. Final Delivery

Deliver:

- Updated Voxel Studio application.
- Updated application source code.
- Functional Fabric 26.2 companion JAR.
- Functional Fabric 26.3 companion JAR.
- Shared multi-version mod source code.
- Updated Minecraft mod manager.
- Updated documentation.
- Updated changelog.
- Compatibility matrix.
- Test and verification report.
- Editable Canva-compatible project presentation.
- PDF presentation.
- Presenter notes.
- Presentation assets.

Follow AGENTS.md and existing project versioning rules.

Do not publish public releases without explicit permission.

Implement changes in functional stages.

Prioritize existing bugs, tracking quality, Minecraft compatibility, performance and reliability before optional cosmetic features.

IMPORTANT:

Do not create fake functionality, placeholder buttons, simulated connections, invented APIs, unsupported compatibility claims or fabricated benchmarks.

Every new interface control must have a real working implementation.

Preserve existing functionality.

The final goal is to make Voxel Studio a professional, lightweight, reliable VTuber and motion capture application with deep Minecraft integration and a high-quality project presentation.