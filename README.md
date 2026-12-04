# Voxel Studio

Minecraft motion capture for Windows: your webcam on the left, your avatar on the right, and local tracking controls and diagnostics.

## Download

Get the Windows x64 installer from [Latest release](https://github.com/BimbolsOFC/Voxel-Studio/releases/latest). This is an unsigned development release.

## Automatic updates

Install version 1.2.0 or later once. Earlier builds have no updater and require this first install manually.

Voxel Studio checks this repository's stable GitHub Releases on startup and every four hours. New versions download in the background. Open **Updates → Restart & install** when ready. Updating briefly stops camera capture and OBS output; saved profiles, skins, and calibration are kept.

The app verifies publisher-signed update metadata and the installer's size and SHA-256 before installation. No GitHub account or token is needed. The update signature is separate from Windows publisher certification.

If offline, local capture still works. A previously verified download stays available to install. If an update fails, retry from Updates or download the latest installer here.

## Release files

- `Voxel-Studio-Setup-<version>.exe` — Windows installer and update.
- `voxel-update.json` — publisher-signed update manifest used by the app.

This repository distributes releases. Private signing keys, credentials, personal camera footage, and local user profiles are never included. Camera frames and microphone audio are processed locally.

The optional Minecraft companion currently targets Fabric 1.21.1. Forge/NeoForge and multiplayer forwarding are not implemented. Minecraft/CPM compatibility and live capture quality still need hardware testing.

Not affiliated with Mojang or Microsoft.
