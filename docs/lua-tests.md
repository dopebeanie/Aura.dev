# MoonLoader smoke tests

Run these tests only in a backed-up GTA: San Andreas installation with the compatible SA:MP client expected by the preserved original startup, plus the target MoonLoader 0.26 package and ASI loader installed. The supplied project is not a verified single-player conversion.

1. Copy `AuraDevBridge.lua` from the repository's `moonloader/` folder into the game's `moonloader/` directory. Restart the game and check that the manager reports a connection.
2. Copy `AuraDevIndependentHeartbeat.lua` and `AuraDevIsolatedError.lua` into `<game>/Aura.dev/lua/`.
3. In Aura.dev → Lua scripts, refresh and enable both test scripts. The first should keep logging once per second; the second should report its intentional error and terminate.
4. Confirm the heartbeat keeps running while the error script stops; inspect its status, last error, and `<game>/Aura.dev/logs/lua.log`.
5. Disable, re-enable and reload the heartbeat from the menu. Re-edit the file and reload to verify that MoonLoader reads the current version.
6. Remove the test scripts from `<game>/Aura.dev/lua/` after testing. Do not put the intentional error test in MoonLoader's auto-start `moonloader/` directory.

These are manual in-runtime tests. The MoonLoader 0.26.5-beta test installation is available, but the game has not yet been launched with Aura.dev and none of these tests have been executed.

`aura-render-checks.lua` is an automated fixture invoked by the native UI suite with `AURA_TEST_LUA51` pointing to an external Lua 5.1 runtime. It executes the actual bundled Render source with stubbed MoonLoader/ImGui calls and checks all 76 switches, save/reload, title-bar and keyboard close behavior, blocked input, independent keycard, attachment handles, cleanup and save-error retry. Do not install this fixture in a live game. `tests/ui/RenderMenuCapture.h` separately calls the actual Lua `OnDrawFrame` through a native ImGui adapter to verify layout and capture PNGs; it uses game/INI fixtures and does not validate the real MoonLoader backend.
