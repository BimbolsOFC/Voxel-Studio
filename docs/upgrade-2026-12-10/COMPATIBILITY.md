# Compatibility evidence — upgrade in progress

| Check | Fabric 26.2 | Fabric 26.3 | Retained 1.21.1 |
| --- | --- | --- | --- |
| Runtime metadata | Java 25 verified from Mojang manifest | Java 25 verified previously | Java 21 existing build |
| Fabric API release | 0.161.1+26.2 available | 0.169.0+26.3 existing tested dependency | 0.116.18+1.21.1 existing dependency |
| Optional CPM release | 26.2v0.6.27c-fabric API/plugin startup passes without Mod Menu; authored models untested | 26.3v0.6.27f-fabric startup tested previously | Original adapter retained |
| Optional Mod Menu | 20.0.5 loads, but CPM 0.6.27c declares a missing Mod Menu class; combined startup logs an error | 21.0.2 startup tested previously | No new adapter claimed |
| Installable adapter | Real compiled JAR available | Real compiled JAR available | Retained compiled JAR |
| Shared-core regression build | 29 Java tests pass | 29 Java tests pass | 15 Java tests pass |
| Actual client startup | Production JAR, model hook and settings screen pass | Rebuilt production JAR, model hook and settings screen pass | No new startup claim |
| Physical tracking/gameplay/OBS | Not tested | Manual verification still required | Manual verification still required |
| Multiplayer gameplay | Not tested | Bootstrap/unit evidence only; two-player test pending | Not implemented |

Availability of a release is not proof of API or runtime compatibility. Both modern adapters, selection and bundled hashes have been independently verified. These checks do not establish gameplay/model/shader-pack compatibility.

Sources: [Fabric 26.2 guidance](https://www.fabricmc.net/2026/06/15/262.html), [Fabric 26.3 guidance](https://www.fabricmc.net/2026/09/15/263.html), [Mojang 26.2 metadata](https://piston-meta.mojang.com/v1/packages/5d60a1dceaec1b87c0e0482536ed93cc38aed256/26.2.json), and version-filtered Modrinth metadata saved in the development workspace. No benchmark or new public release is claimed.

Real Java pairing/pose/expiry-reconnection checks passed separately for 26.2 and 26.3. New development bundles include both targets and the retained legacy JAR. Physical gameplay, authored model animation and multiplayer testing are still pending. CPM 26.2 startup was independently tested as described below. See ../../PROGRESS.md for the active checklist.


### New optional-mod runtime evidence

CPM 26.2 0.6.27c (published SHA-512 c260f75cbc345dcf097bd9af7166ae8f9c825b99260af78f7ee8334e3c29adfe34eb44bdb5c0992c95eb498595d5299d81216fbc9febe12de328f5c2189cdad9) initializes its API and loads voxel_capture. Real production-client startup, player-model hook and Voxel settings-screen rendering pass without Mod Menu.

With Mod Menu 20.0.5, the same CPM file declares `com.tom.cpm.ModMenu` but lacks that class. It logs a broken ModMenuApi entrypoint error. This combination is not claimed as clean compatibility. The mod manager warns without modifying either optional mod. Evidence logs: `work/upgrade-2026-12-10/fabric-262-cpm-smoke.log` (combination) and `fabric-262-cpm-only-smoke.log` (CPM only), relative to the workspace root. No user instance/world was changed. Authenticated account/gameplay and model-specific channels were not tested.

## Recovered rendering-mod checks — 12 December 2026

| Target | Tested combination | Evidence |
| --- | --- | --- |
| 26.2 | CPM 0.6.27c + Sodium 0.9.2+mc26.2 + Iris 1.11.4+mc26.2, without Mod Menu | `fabric-262-render-mods-compatible.log`: real rendered startup, CPM plugin, model hook and settings screen; VOXEL_SMOKE_PASS / BUILD SUCCESSFUL |
| 26.3 | CPM 0.6.27f + Mod Menu 21.0.2 + Sodium 0.9.3+mc26.3 + Iris 1.12.3+mc26.3 + placeholder-api 3.2.0+26.3 | `fabric-263-render-mods.log`: independent real rendered startup and settings; VOXEL_SMOKE_PASS / BUILD SUCCESSFUL |
| 26.2 rejected | Sodium 0.9.4+mc26.2 + Iris 1.11.4+mc26.2 | Fabric Loader dependency rejection before Voxel initializes; manager reports exact conflict |

Logs are in workspace `work/upgrade-2026-12-10/`. These checks executed after fixing the Gradle task's optional-input tracking and stale task-owned test-mod directory. They were not skipped as UP-TO-DATE. Sodium 0.9.3 is not a tested 26.2 option. No shader pack or authored model was loaded. The CPM/Mod Menu 26.2 limitation above remains. Startup does not establish universal authored-model or shader-pack compatibility. See [current verification](../upgrade-2026-12-12/VERIFICATION.md).

## Final implementation-pass artifact scope — 12 December 2026

The rebuilt 26.2 and 26.3 JARs pass 29 Java regressions each, actual isolated production-client startup/model-hook/settings rendering with the compatible optional mod combinations above, and independent actual Java HTTP/WebSocket pairing/pose/expiry-reconnection checks. The retained legacy build passes 15 tests; no new legacy runtime/model support is claimed.

| Feature / verification | Fabric 26.2 | Fabric 26.3 | Limits |
| --- | --- | --- | --- |
| Shared neutral/face-only validation | Implemented, Java/transport verified | Same shared implementation, verified | Ignores MediaPipe _neutral; still rejects empty/malformed input |
| Estimated finger curl channels | Implemented, Java + production UI/relay verified | Equivalent shared channel gates/mappings | Authored CPM value layers required; no physical/model accuracy pass or GLB finger mapping |
| Vanilla blending/reactive/cameras | Existing version-specific hooks retained | Equivalent shared behavior retained | Actual world/gameplay and two-player checks pending |
| CPM + Sodium + Iris startup | CPM 0.6.27c, Sodium 0.9.2, Iris 1.11.4; no Mod Menu; pass | CPM 0.6.27f, Sodium 0.9.3, Iris 1.12.3, Mod Menu 21.0.2, placeholder-api 3.2.0+26.3; pass | No shader pack/world loaded; no general shader compatibility claim |
| Desktop calibrated output | Shared processed pose preserved | Same pose/protocol | Physical phone/OBS agreement still manual |

Current startup evidence: work/final-pass-20261212/final-262-compatibility.log and final-263-compatibility.log. Transport evidence: final-java-262-transport-native.log and final-java-263-transport-native.log in that directory. Bundled filenames and SHA-256 are in public/companions/manifest.json and the final source-checkpoint sums. See ../upgrade-2026-12-12/MANUAL-ACCEPTANCE.md for physical, world, shader and installed-upgrade checks. Full original implementation remains incomplete in PROGRESS.md; these are local, unpublished artifacts.

## Inspiration-mode extension — 12 December 2026

The desktop now has VTuber / Username / Minecraft modes. Username is a standalone local face-landmark camera nametag and uses a separate metadata-only authenticated output channel. Its packets never reach Minecraft clients. Companion source and all three bundled JAR hashes are unchanged; the existing 29-test/startup/transport evidence for each modern target and 15 legacy tests remain the applicable qualification. Native mode verification confirms both targets still appear in the actual manager. No new shader-pack/world/CPM-model/two-player compatibility claim is made. See ../inspiration-2026-12-12/README.md for scope and limits.
