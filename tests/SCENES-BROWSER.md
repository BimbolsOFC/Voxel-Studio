# Saved scene regression

Build the client, start the disposable loopback HTTPS fixture described in PHONE-BROWSER.md, and open a fresh Playwright CLI context with ignoreHTTPSErrors enabled. Run `playwright-cli -s=<disposable-session> run-code --filename=tests/scenes-browser.js`.

Six groups passed on 12 December 2026: real IndexedDB/Blob preset saving; single-transaction undo/redo restoring actual background bytes and shared output asset state; renderer reload persistence; authenticated paired-phone switching and confirmation; configurable focused-window scene hotkeys; and injected synchronous storage failure preserving existing data and releasing busy state. A generated 2×2 PNG is the only media fixture. No physical camera, microphone, phone or actual OBS application is opened.

Use a new context for each run. Presets intentionally remain in that disposable browser profile to test reload persistence. Close its browser and stop the HTTPS fixture afterwards. The fixture's certificate is temporary and never installed/trusted. All production files are served from dist, so rebuild after source changes.

Application regressions in scenes.test.ts verify settings/credential isolation, background MIME/bounds/IDs, coalescing/history limits, media restoration, redo invalidation and old-profile hotkey preservation. Node IPC assertions verify the native scene hotkey allowlist separately.
