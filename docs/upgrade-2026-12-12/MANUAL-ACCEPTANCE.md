# Manual acceptance — local 1.3.0 candidate

Status on 12 December 2026: **all checks below are pending**. Automated simulated-pose, browser, protocol-fixture and disposable-profile checks are separate evidence. A successful startup with Iris is not a shader-pack or gameplay pass. Do not publish, purchase certificates, alter real instances, or install an upgrade as part of automatic QA.

Record tester/date, OS/GPU driver, phone/browser, Minecraft/Loader/Fabric API/optional-mod versions, candidate SHA-256, steps, observed behavior and evidence for each check. Use disposable profiles/worlds/instances and backups before any installation. Never include private source URLs, keys, passwords, recordings of people or personal media in diagnostic evidence.

## Physical smartphone and webcam

- [ ] Use a real phone below the monitor over the documented authenticated HTTPS pairing path. Confirm local camera processing and no raw camera/audio packets. Verify permission approval behavior across tracking restarts and app/browser restarts; OS/browser permissions remain independently controlled.
- [ ] Look naturally at the monitor for the three-second head-only calibration, with body/hands disabled and no shoulders/hips visible. Confirm fresh-sample progress and rejection of stale/disconnected input.
- [ ] After calibration, monitor gaze produces a neutral avatar. Look up/down/left/right, tilt and return to neutral; no fixed upward bias, inverted movement, clipped direction or double correction in main/native/browser output.
- [ ] Move the phone and recalibrate without restarting tracking. Exercise every manual pitch/yaw/roll/gaze offset, preset selection and reset; verify immediate output and persistence after normal restart.
- [ ] Run seated and standing full calibration, independent face-only neutral capture and a saved legacy calibration profile. Confirm body capture does not rebase or break arm/elbow motion.
- [ ] Test open/closed/occluded hands, rotated wrists, raised/forward arms, elbow crossing and recovery. Confirm bounded motion, no frozen joints and finger curls only on a correctly authored CPM model. GLB finger-bone mapping remains incomplete.
- [ ] Check tracked blinking top-to-bottom, asymmetric blinking, horizontal/vertical gaze, eyebrows, smiling while talking, microphone/camera/combined mouth modes and manual/reactive expression priorities.
- [ ] Test front/rear camera switching, portrait/landscape, low light, FPS/channel changes, network drop/reconnect, screen wake/background recovery and battery/temperature over a realistic stream. Record measured limitations; low-light and battery improvement are not assumed.
- [ ] Confirm phone Stream Deck buttons, avatar/scene cycling, layout/icon editing, recentering and acknowledgements; revoked/unpaired phones cannot act. Commands issued offline must not replay after reconnection.

## Real OBS and streaming

- [ ] Add the authenticated clean browser source in a real OBS installation. Match resolution/FPS, test transparent/green/media backgrounds, text/image overlays and output visibility/reconnection. Main/native/OBS poses and scene contents must agree.
- [ ] Enable OBS WebSocket 5 with a test password, explicitly connect to loopback, and verify scene discovery/selection, record/stream status events and UI capability handling. Integration must never auto-connect, auto-record or auto-stream.
- [ ] With an explicitly configured disposable recording/output destination, test desktop and approved-phone start/stop actions. Streaming requires a deliberately configured test destination and the tester's explicit action. Do not use a production broadcast for QA.
- [ ] Verify wrong passwords, disconnects, OBS restart, timeouts, missing capabilities and no action replay. Explicitly test remembering/forgetting with Windows encryption. Inspect the exported diagnostic report for private data.
- [ ] Measure end-to-end video/audio delay and pose consistency under real capture + Minecraft + OBS load. Protocol fixtures do not establish these results.

## Fabric 26.2 and 26.3, CPM, shaders and multiplayer

- [ ] Test each target independently in a new disposable instance using its exact bundled JAR, Java 25 and documented dependencies. Confirm version selection and rejection of a mismatched JAR without touching unrelated mods.
- [ ] Use the verified startup combinations from COMPATIBILITY.md. On 26.2, omit Mod Menu when testing CPM 0.6.27c. Confirm the manager warns for the known Mod Menu issue and rejects Sodium 0.9.4 + Iris 1.11.4.
- [ ] Load a disposable world. Test walking, sprinting, sneaking, jumping, swimming, mining, eating, item use, riding, sleeping and idle, including held-item position and return to vanilla after tracking loss. Check visual-only behavior and each joint weight/priority.
- [ ] Test authored CPM face, finger and additional-layer mappings on both versions, including tracking gates and values at rest/full curl. Vanilla has no extra facial/finger bones; availability of the CPM plugin is not a model animation pass.
- [ ] Test each intended shader pack on both versions: player rendering, CPM layers, cinematic views, isolated avatar output, transparency, resize and reconnect. Record pack/version/GPU/driver; do not generalize to all shader packs.
- [ ] Exercise each configured gameplay reaction, cooldown, duration, priority, manual override and disconnect recovery in real gameplay. Test settings/keybindings and the native settings screen on both versions.
- [ ] Test front/third/shoulder/orbit/fixed/studio cameras, FOV/distance/smoothing and transitions. Document limitations: an independent second world-render camera and additional recording tools remain incomplete.
- [ ] With explicit administrator and two-player consent, verify optional server synchronization, opt-out/default-off behavior, version negotiation, distances/rates, interpolation and cleanup. No pose/media/credential leakage to unapproved players; standalone tracking must still work without the server mod.

## Installed Windows upgrade, assets and reliability

- [ ] Back up a disposable older-version profile. Install/upgrade the unsigned candidate manually in an approved test environment. Confirm stable app identity/origin/user-data, settings/calibration/skins/models/backgrounds/hotkeys and existing pairings. Actual NSIS installation was not performed automatically.
- [ ] Launch, close-to-tray, reopen, quit and relaunch normally. Exercise all interface controls with representative valid and invalid assets. Check model mapping, skin layers/accessories, expressions, scene selection/picking/transforms/ordering, overlays, presets, undo/redo and focused/global hotkeys.
- [ ] Check avatar favorites/search/filters/rename/duplicate/delete and same-name cycling. Verify custom-model output sync, storage failures and limits without losing unrelated presets. The active profile export does not include complete saved avatar/scene libraries.
- [ ] Launch `"<installation>\Voxel Studio.exe" --voxel-safe-mode`. Confirm optional integrations and asset loading are disabled and that normal relaunch preserves the same saved profile/assets. Test with a backup of corrupted preferences/assets, never the only copy of user data.
- [ ] Review actual diagnostic measurements, unavailable GPU status, polling when hidden, download privacy and safe-mode instructions. Compare app working sets with OS tools using the documented scope; they are not whole-system memory use or a benchmark.
- [ ] Run a sustained session on the requested i5-9400 / RTX 3060 Ti / 32 GB target (if available). Record render/tracking FPS, latency, CPU/RAM, thermal/battery behavior and memory growth with real inputs. No performance numbers are asserted in advance.

## Presentation and release gate

- [ ] Open the editable PPTX in Microsoft PowerPoint and import it into Canva; inspect all 15 slides, native text/table/connectors, notes, images and fonts. Package parsing and first-party library reimport already pass; actual application import remains pending.
- [ ] Review the PDF and feature status against the current source, not a future roadmap. Keep incomplete/blocked requirements visible in PROGRESS.md.
- [ ] Verify installer/JAR/PPTX/PDF/source archive SHA-256 against the delivered sums and restore the source archive into a new directory. No signing, update-manifest generation, public upload or release without explicit permission.

## Inspiration modes — additional physical acceptance (all pending)

- [ ] On a real camera, start Username Mode without Minecraft or an avatar model. Check camera selection, requested FPS/input width and explicit camera permission; no autostart after mode changes/restart.
- [ ] Verify custom mixed-case names, original white pixel glyphs/translucent black plate, live height/size/opacity/smoothing, mirror position with readable text, portrait/landscape and letterbox alignment.
- [ ] Move nearer/farther, turn/tilt the head, walk sideways, occlude/leave/re-enter and vary lighting. Confirm appropriate perspective cue, reduced jitter, stale/lost hiding and smooth recovery; record yaw/occlusion limits rather than claiming metric distance accuracy.
- [ ] Capture clean camera + nametag in real OBS Window Capture, including Esc return, resize, focus/minimize and capture-method behavior. Verify the separate authenticated transparent nametag Browser Source over the same separately configured camera aspect/mirror/crop.
- [ ] Switch all three modes during a real session. Confirm local camera/worker/microphone release and preserved scenes/calibration/avatar/Username preferences. Stop an independently running phone camera on the phone; desktop mode changes do not remotely stop it.
- [ ] Test optional built-in avatar nametag height/size/opacity/name and output perspective. Verify it remains hidden for custom GLB/empty names as documented. Multiple-person tracking is not implemented; do not mark it passed.
