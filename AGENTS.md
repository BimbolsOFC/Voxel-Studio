## Authorized prerelease publication — 12 December 2026

The user explicitly authorized publishing the current verified source and existing 1.3.0 artifacts as v1.3.0-preview.1, prerelease=true, make_latest=false, without rebuilding, signing or changing the stable feed. Include verified test counts and limitations. These explicit instructions supersede the stable-release-only rules below for this prerelease. Never upload keys, credentials, personal media or machine-private paths.

# Voxel Studio releases

The advanced Minecraft integration build (1.3.0) is local and unpublished. Do not create or publish a public release until the user explicitly requests publication.

Publish future Voxel Studio Windows updates to https://github.com/BimbolsOFC/Voxel-Studio/releases. This is a public release repository, separate from Jarvis. Keep changes and verification in this source directory; the public repository distributes the installer and signed update manifest.

Before publishing, increase the stable semver in package.json, update the Electron bridge/header version, regenerate package-lock.json, build and run the relevant checks. Build NSIS using `npm run desktop:pack`, then run `npm run release:sign` with the existing Voxel publisher key. Never regenerate that key for a routine release; clients trust its public key. Back up `.release-keys` privately. Never upload private signing keys, credentials, personal media, preferences, or profiles.

Create a stable GitHub Latest release tagged `v<version>`, prerelease=false. Upload the matching `Voxel-Studio-Setup-<version>.exe` and `voxel-update.json` together before publishing. Include a short plain-language changelog without test results. Keep evidence in VERIFICATION.md. Verify the public /releases/latest feed, verify the manifest signature, and exercise an older-version updater against the published assets. Do not claim publication until checked.

Version 1.1 and earlier require the first updater-enabled installer to be installed manually. From 1.2 onward the desktop checks on startup and every four hours, downloads in the background, and installs only when Restart & install is clicked. Updates must preserve the stable appId, localhost port, and user-data directory.
