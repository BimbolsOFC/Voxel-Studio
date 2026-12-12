# Shared companion core

Platform-independent production sources used directly by the retained 1.21.1 and 26.3 Gradle builds. Each target compiles these classes into its own installable JAR; no additional runtime mod is required.

Shared: normalized pose storage/interpolation and recovery, bounded HTTP response subscriber, gameplay transition detection, allowlisted pose export, and procedural visual animation calculations.

Minecraft/Fabric rendering hooks, settings bindings, network registrations and optional model adapters remain in the version-specific sources. Configuration and transport still reference platform bindings and have not yet been extracted. The 26.2 adapter is pending; this directory does not establish 26.2 compatibility.
