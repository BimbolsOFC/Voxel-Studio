# Phone browser regression

Build the client, then start `pwsh -NoProfile -File tests/phone-browser-fixture.ps1` in a separate terminal. It serves only loopback HTTPS on port 4187 and stops after 15 minutes. Its temporary certificate is never trusted or installed.

Use a new disposable Playwright CLI session with this configuration:

```json
{"browser":{"browserName":"chromium","launchOptions":{"headless":true},"contextOptions":{"ignoreHTTPSErrors":true,"viewport":{"width":390,"height":844}}}}
```

Run `playwright-cli -s=voxel-phone open --config=<config.json>` and `playwright-cli -s=voxel-phone run-code --filename=tests/phone-browser.js`, then close that session. Restart only the disposable fixture if authorization from an interrupted test remains connected. In a restricted Windows sandbox, the browser and loopback server must run in the same accessible environment.

Seven browser check groups passed on 2026-12-10. Actual local HTTPS, one-use pairing, authenticated WebSocket reconnect, measured RTT and studio revocation run normally. Camera/inference and the platform wake-lock API are deterministic fixtures. No physical camera, microphone, phone or tracking-accuracy claim is made. Existing relay tests separately reject HTTP phone pairing.

Recovery verification on 12 December 2026: all seven groups pass after fixing live pose callbacks overwriting the Reconnecting status. A failed rerun and instrumented reproduction were retained in work/upgrade-2026-12-12/; phone-browser-fixed.log records the successful corrected run. The test now reports completed groups and resource/socket state on failure. Camera/inference and wake-lock APIs remain fixtures.
