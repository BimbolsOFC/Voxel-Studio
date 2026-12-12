# Shared modern Fabric implementation

Identical networking, settings UI, events, studio, camera and support classes used by the 26.2 and 26.3 builds. Both targets compile these sources against their own actual Minecraft/Fabric dependencies. Shared tests likewise compile and run independently per target.

Version-specific entrypoints, config target identity, CPM swing binding and render/advancement mixins remain under each version. The platform-independent math, interpolation, bounded subscriber and wire validation stay in ../common. Runtime testing is still necessary on both versions.
