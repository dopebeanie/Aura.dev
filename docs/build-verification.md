# Build and deployment verification

Verification performed on 2026-12-01 from the AuraDev working copy with the installed Windows build tools and an external Plugin-SDK v1005 distribution. No toolchain, game, SDK, or temporary-dependency path is written into the project configuration.

## Latest verification: universal feature hotkeys and occupied-vehicle exclusion

On 2026-12-01, Release, Debug and the isolated native UI harness built successfully with the existing external Plugin-SDK and DirectX SDK configuration. No workstation, game or SDK path was embedded in project/source files. Build logs: `artifacts/hotkeys-vehicle-release-build.log`, `artifacts/hotkeys-vehicle-debug-build.log`, `artifacts/hotkeys-vehicle-ui-build.log`; test log: `artifacts/hotkeys-vehicle-tests.log`.

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `artifacts/GTASA/Release/AuraDev.asi` | 2,841,600 | `9DBC5060D3F7E64137A581267C8C290391F530C12DB3089EEE5F1071D8EA407B` |
| `artifacts/GTASA/Debug/AuraDev_d.asi` | 7,612,416 | `AA4C409F5340192E0B16586F1A656D97634B6E1FA177106DA16C0849AACBF83E` |
| `artifacts/tests/ui/AuraUI.Tests.exe` | 2,813,440 | `CF25037EA77057819310C7C6DB04EB96FF2610C804E502694CF3F81D6618CAFD` |

All three binaries are PE32/x86. All **28 test groups passed**, with no skips. Four new groups cover:

- the production occupancy predicate for the local driver, all eight passenger seats, flag/seat entry and exit transitions, null entities, stale on-foot vehicle pointers and a cache populated before a seat change;
- all **180 unique feature targets/IDs**, press/release edges, no hold-repeat, shared keys, mouse/OEM/function keys, blocked-input state and Air Break/Map Run exclusion;
- every feature binding plus existing weapon/bike shortcuts saved and loaded through real profile files, legacy default-unbound behavior and ignored unknown/invalid/reserved assignments;
- real ImGui clicks on the checkbox gear and Hotkeys tab, shared assignment state, ignoring held keys at capture start, Escape cancellation preserving the old key, mouse capture and right-click clearing, including compact RU/EN layout checks.

The menu navigation harness also asserts that every persisted checkbox it visits has a binding-registry entry. Existing coverage remains: **552 navigation cases**, now **280 compact card cases**, scrolling and preview transitions, aim/radar/tracers, Lua/CLEO 4, profiles, watermark, **40 native DX9 Chams cases**, **16 Glow cases** and device reset. **27 native menu PNGs** were captured, including full-size and 800×600 RU hotkey tabs/popups. They were copied byte-for-byte into `docs/screenshots/`; the refreshed manifest records dimensions, hashes and fixture provenance. The screenshots were inspected for placement and text fit.

Vehicle ESP and radar use the same live occupancy predicate. The vehicle render hook checks occupancy again before loading a cached Chams/Glow context. Feature hotkeys run from the existing keyboard hook, preserve key edges while input is blocked and recheck chat after the client handles the event. The harness exercises the shared predicate/dispatcher and the native editor; it does not execute the game's render events or SA-MP window procedure.

All **50 embedded Release resources** match their source hashes when the ASI is opened as data only. All three bundled scripts, six protected SA-MP/RakNet source files, fifteen protected installed runtime/plugin files and the installed MoonLoader bridge remain unchanged. A scan of **100** source/project/test/tool files found no embedded workstation/game/SDK paths. Records: `artifacts/hotkeys-vehicle-final-verification.json`, `artifacts/hotkeys-vehicle-test-results.json` and `artifacts/hotkeys-vehicle-build-results.json`.

Release was installed while GTA was closed, after a hash-verified backup of the previous `CC08EE59…` ASI. The backup suffix is `20261201-201905-907.bak`; staging and installed hashes match the Release above. Debug was not deployed. The installed CLEO **4.1.1.30f** and MoonLoader runtime were not replaced. Deployment record: `artifacts/hotkeys-vehicle-deployment.json`.

No live GTA session was run. Driver/passenger rendering transitions, actual client chat/window handling and plugin coexistence still require the [in-game hotkey/vehicle checklist](feature-hotkeys.md#verification). CLEO 4 remains the baseline and its [in-game runtime checklist](cleo-runtime.md#in-game-validation) still applies. Existing conversion/deprecation/macro and Debug Detours PDB warnings remain non-fatal.

## Previous verification: CLEO 4 baseline and legacy script management

On 2026-12-01, the final Release, Debug and standalone UI harness built successfully after replacing the CLEO-5-only restriction with a CLEO 4 backend. The previously used temporary SDK libraries had been removed; matching Plugin-SDK libraries were regenerated from the installed SDK in a separate temporary dependency directory. Project paths and runtime installations were not changed. Logs: `artifacts/cleo4-release-build.log`, `artifacts/cleo4-debug-build.log`, `artifacts/cleo4-ui-build.log` and `artifacts/cleo4-tests.log`.

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `artifacts/GTASA/Release/AuraDev.asi` | 2,807,296 | `CC08EE5915B02BE2023F5C1FEBA70A0ECB5CEBAE0835FAD4457497FF63C73587` |
| `artifacts/GTASA/Debug/AuraDev_d.asi` | 7,566,848 | `550B39A03EEF88F20CC4C1F924916D53799881FAB6AAAFFC8E06E27EE4E33174` |
| `artifacts/tests/ui/AuraUI.Tests.exe` | 2,756,096 | `2A7404CF3298C497F5181173157BEC5713312D1F28E27BBCC21E162B64EAD56A` |

All three artifacts are PE32/x86. The final harness passed all **24 groups**, with no skips. The new CLEO checks exercise the production controller and script-library queue against a mock native dispatcher and active-thread queue:

- CLEO 4.1's decorated exports, undecorated CLEO 4 exports, missing/unsupported runtimes and optional CLEO 5 API handling;
- native `0A92` string/vararg encoding and paths relative to the game's `cleo/` directory, including spaces;
- successful CLEO 4.1 startup without a condition flag, duplicate-enable suppression, natural termination and exact owned-thread stopping despite identical internal script names;
- failed lifecycle-observer setup, invalid queues, failed loads, stop-error recovery and instruction-pointer restoration;
- ownership invalidation on script removal and game script reset, including reuse of both thread and bytecode addresses;
- library Enable/Disable, deferred Reload, rejection of a restart after a failed stop, and shutdown preserving unrelated scripts.

The existing 552 navigation cases, 276 card cases, scrolling/preview/input tests, Lua bridge 1.3/INI checks, profiles, aim/radar/tracers, 40 native DX9 Chams cases, 16 Glow cases, 23 captures and device reset also pass. GTA entry points are lazy host callbacks so the standalone executable does not run game-only SDK initialization. `artifacts/cleo4-test-results.json` records the isolated fixture directory and group counts.

The Release ASI was opened only as data/image resources, without executing plugin code. All 50 embedded resources match their source hashes. All three bundled script files remain unchanged and disabled by default. The six SA-MP/RakNet source files and all 15 protected installed plugin/runtime files match preflight; the installed MoonLoader bridge is unchanged. The scoped scan of 97 source/project/test/tool files found no embedded workstation/game/SDK paths. `artifacts/cleo4-final-verification.json` records these checks.

Release was installed while GTA was closed. The previous ASI matched `C4B2C9E6…`; its verified backup suffix is `20261201-185737-763.bak`. A hash-checked staging file was atomically moved into place, and the installed SHA-256 matches the new Release above. Debug was not deployed. `artifacts/cleo4-deployment.json` records the installation, backup and unchanged runtime hashes. In particular, the installed **CLEO 4.1.1.30f** was not replaced or upgraded.

The installed CLEO 4.1.1.30f export table and `0A92`/`0A93`/queue-removal implementations, plus the game script-dispatch/lifecycle entry points, were inspected statically. No GTA session or real CLEO script was executed here. Native lifecycle-hook coexistence with the installed plugins, actual script scheduling, repeated game reloads and each supplied script's opcode requirements still need the [in-game CLEO checks](cleo-runtime.md#in-game-validation). Existing compiler conversion/deprecation/macro and Debug Detours PDB warnings remain non-fatal.

## Previous verification: fixed-frame scrolling, preview transitions and bullet tracers

On 2026-12-01, Release, Debug and the isolated UI harness built successfully after the final preview input/opacity checks. Logs: `artifacts/tracers-release.log`, `artifacts/tracers-debug.log`, `artifacts/tracers-ui-build.log` and `artifacts/tracers-tests.log`. Final metadata is recorded in `artifacts/tracers-binaries.json`:

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `artifacts/GTASA/Release/AuraDev.asi` | 2,790,912 | `C4B2C9E6A834D49A7CEAD2D928E1331123897267BE7102DA366C7F2A5AAEF2B0` |
| `artifacts/GTASA/Debug/AuraDev_d.asi` | 7,379,968 | `3CEF8D47F1EE22C650982AEF920EA604D6F9503C16CD7335C3E87D86A2E6D2A2` |
| `artifacts/tests/ui/AuraUI.Tests.exe` | 2,708,992 | `31AD9859A0B2BE66EEDC0975DAE933FE794341A6051F955938DD7B4C32B815EE` |
| `moonloader/AuraDevBridge.lua` (1.3) | 12,536 | `51879AC00C51B883FC1B81827FFBC987D34504EB50F8ACEF518FAC08044AA6DE` |
| `moonloader/lib/inicfg.lua` | 4,513 | `66AEF26FEFA38B8DC6520AA0F21E2F846E3609CC0883C012E22A1AA799BE947D` |

All three executable artifacts have PE32/x86 headers (`Machine=0x014C`, optional-header magic `0x010B`). Both ASIs were also checked for the new tracer control strings. The final harness completed with exit code 0 and all 23 reported groups passed, with no skips:

- 552 tab/subtab/preview/language/theme/resolution cases and 276 compact-card cases, including all three Tracers cards, without horizontal overflow.
- Fixed root/sidebar/content/preview/canvas windows resist repeated vertical wheel input and injected stale scroll offsets at 1280×720 and 800×600 in EN/RU. Real overflow pages still scroll, horizontal/Shift-wheel displacement stays blocked, and switching to a short card resets the page offset.
- Preview entry/exit progresses with an eased opacity curve. The test checks actual vertex opacity, unchanged main-window and mouse positions, no request to warp the cursor, no focus theft, passive root and child windows during fade-out, and immediate transitions when animations are disabled. Both default and saved placement are covered at two resolutions.
- All eight combinations of Own/Enemy/Teammate source switches, no-team/team/color classification, exact-ray duplicate suppression, distinct pellets, sniper trail extension without lifetime reset, no resurrection of expired history, bounded capacity and invalid data rejection.
- Near-plane and viewport clipping, seven distinct tracer appearances, independent source colors, and suppression of disabled, transparent and expired rays. Tracer profile fields round-trip; old profiles default the feature off, and malformed colors/out-of-range values recover safely.
- Existing real mouse aim-joint selection, menu resizing, watermark dragging, ESP drag/snap, profile validation, notifications, radar and aim-math checks pass.
- The real bridge 1.3 source executes using an installed Lua 5.1-compatible DLL and mocked MoonLoader APIs, including UTF-8/`.lu`/`.luac` paths, persistent errors, session/duplicate handling and typed/escaped INI operations. Bundled-script byte-preservation and no-autostart checks pass.
- 40 native DX9 Chams and 16 player/vehicle Glow cases pass. Native textures, 23 DX9 screenshots, device reset and additive-tracer blend-state restoration pass. Captures are copied to `artifacts/tests/ui/tracers-screenshots/`; tracer source controls, Additive and Russian 800×600 appearance controls were visually inspected.

The actual Release ASI was opened as a data/image-resource module without executing plugin code. All 50 embedded resources match source hashes, recorded in `artifacts/tracers-resources.json`. The six SA-MP/RakNet files remain identical to the rollback baseline, bundled script hashes match the manifest, and the scan of 95 source/project/test/tool files found no embedded workstation/game/SDK paths (`artifacts/tracers-preflight.json`).

Native tracer observation uses `CWeapon::DoBulletImpact` before the stock cosmetic streak is shortened, plus the existing line-of-sight result during `CBulletInfo::Update` for sniper trails. The local SDK signatures and native executable disassembly were inspected for these call paths; records are `artifacts/tracers-native-impact-disassembly.txt`, `artifacts/tracers-native-driveby-disassembly.txt` and `artifacts/tracers-native-sniper-disassembly.txt`. Original calls, arguments, collision outputs and return values are forwarded; there are no additional raycasts or sync changes. This static inspection does not establish that a live SA-MP session takes every intended hook path.

The final Release, bridge 1.3 and previously absent INI helper were installed after confirming GTA was closed. The previous ASI matched the `76DD2D01…` radar/aim build and the previous bridge matched 1.2. Both existing files were backed up with suffix `20261201-164306-448.bak`, with backup hashes checked before replacement. PowerShell's initial `File.Replace` call rejected its null backup argument before changing any destination; target/staging/backup hashes were re-read, and the prepared files were then installed with the native Windows replacement API. Installed hashes match the table, staging files were consumed, and all 15 checked unrelated plugin/runtime files remain unchanged. `artifacts/tracers-deployment.json` records the installed targets and backups. Debug was not deployed, profiles were not replaced, and the idle SA-MP launcher was left open.

No GTA session was launched. The harness exercises real ImGui/DX9 rendering and source-side tracer logic but installs no game hooks; actual shot capture, remote-shot availability, live team metadata, cursor ownership, camera behavior and integration with the installed game plugins still need an in-game check. Tracers default off and can display only gunfire processed by the client. Existing compiler deprecation/conversion/macro and Debug Detours PDB warnings remain non-fatal. MoonLoader 0.26 and the installed CLEO runtime remained unchanged; at that revision, managed CLEO control still required CLEO 5. That restriction is superseded by the CLEO 4 integration documented in [cleo-runtime.md](cleo-runtime.md).

## Previous verification: vehicle effects, horizontal watermark, script library and bridge 1.2

Work resumed after the computer shutdown on 2026-12-01. The final Release, Debug and standalone UI harness all built successfully with exit code 0. Logs: `artifacts/final-release.log`, `artifacts/final-debug.log`, `artifacts/final-ui-build.log` and `artifacts/final-tests.log`. `artifacts/final-binaries.json` records the final artifact metadata:

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `artifacts/GTASA/Release/AuraDev.asi` | 2,722,816 | `D76A0F6F91A4C317504E70606AF5734C6D52EFFBDABE1553837E71DD036A0D4A` |
| `artifacts/GTASA/Debug/AuraDev_d.asi` | 7,288,320 | `A343A98557B580E4731AC292C45B1E9F07E4415B6FA4A943426D74F58A0822E7` |
| `artifacts/tests/ui/AuraUI.Tests.exe` | 2,633,216 | `3B83736A0D69211D21DD9D71E60C4A7CF1C27C4166B8C53D8E26FC72967AEDBB` |

All three artifacts have PE32/x86 headers (`Machine=0x014C`, optional-header magic `0x010B`). The final harness ran in a fresh isolated fixture directory using the installed game's Lua 5.1-compatible DLL for the bridge test. All 15 reported test groups passed with no skips:

- Horizontal watermark formatting and independent field filtering, local-player ping/connection lifecycle, feature/script/session data and locales; 12 field selections persist through the profile round trip.
- Bundled Lua/CLEO extraction matches resource bytes, does not auto-start scripts and preserves user-edited copies. Missing dependencies/runtimes reject commands gracefully. Spaced names, rescan states, CRLF status/ACK parsing, unrelated ACK rejection, duplicate queue rejection and invalid paths are covered.
- Bridge session tokens are included in published commands; a changed bridge token cancels pending operations. The ten-second timeout clears the pending script state and retains a visible error, tested by advancing the recorded command age without sleeping.
- The actual bridge 1.2 source executes through Lua with mocked MoonLoader APIs: enable/disable/reload, spaced paths, exactly-once duplicate reload, stale-session rejection, traversal rejection, dependency errors and recovery all pass.
- 504 navigation/preview/language/theme/resolution cases and 140 compact-category-card cases pass without horizontal overflow. Existing real mouse joint selection, resizing, watermark anchor dragging, ESP placement/snapping, profile validation and hidden-menu toast checks pass.
- 40 native DX9 Chams pixel/depth/state cases pass. The 16 player/vehicle Glow cases verify isolated mask resources, nested render-context restoration, visible/occluded exterior halos, no double composite and restored device state.
- Native DX9 texture loading, 15 screenshot captures and device reset pass. The captures are saved under `artifacts/tests/ui/screenshots/`; the script library, vehicle-effects page, watermark-field controls and Russian horizontal watermark at 800×600 were visually inspected.

The actual Release ASI was opened only as a data/image-resource module, without executing plugin code. All 50 resources match their source files by SHA-256: 47 PNG images and the three supplied scripts. `artifacts/final-resource-verification.json` records every resource. Script bytes also match `assets/scripts/manifest.json`. All six SA-MP/RakNet source files match the preserved rollback baseline, no CAC source directory is present, and the scoped source/project scan found no embedded workstation/game/SDK paths. Reports: `artifacts/final-preflight.json` and `artifacts/final-portability.json`.

The final Release ASI and `AuraDevBridge.lua` 1.2 were installed after confirming no GTA:SA/SA-MP process was running and checking the existing ASI against the previous `82CB3B3E…` build. Both old files were backed up with suffix `20261201-151237-242.bak`; both backups were hash-verified before replacement. The staged and installed files match their source hashes. Installed ASI SHA-256 is `D76A0F6F91A4C317504E70606AF5734C6D52EFFBDABE1553837E71DD036A0D4A`; installed bridge SHA-256 is `A60ABC15810CEF46F1AA26D0C23438887046C5E12D00FCC499279F7F83A39929`. `artifacts/final-deployment.json` records the targets, backups and hashes. The other 15 checked runtime/plugin files, including MoonLoader.asi, lua51.dll and CLEO.asi, remain unchanged. Debug was not deployed.

No game session was launched. Native DX9 checks use synthetic geometry, and bridge tests mock MoonLoader's script API; neither verifies actual GTA render hooks, live server telemetry, MoonLoader scheduling/events or the three supplied scripts in-game. At that earlier revision, managed CLEO control required CLEO 5's exports; the installed CLEO 4.1.1.30f remained unchanged and those controls were unavailable there. The newer CLEO 4 backend supersedes that restriction. The encrypted CLEO script's internal opcode requirements and the compiled LuaJIT script's runtime compatibility remain unverified. Existing macro/numeric-conversion, C++20 `u8path` deprecation and Debug Detours PDB warnings remain; none prevented a successful build.

## Previous verification: expanded watermark and local-player ping

On 2026-12-01, Release, Debug and the UI harness built successfully after completing the expanded watermark and compiling the pending supplied-vehicle-asset, Vehicle ESP layout and menu-movement changes. Logs: `artifacts/watermark-release.log`, `artifacts/watermark-debug.log`, `artifacts/watermark-ui-build.log` and `artifacts/watermark-tests.log`.

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `artifacts/GTASA/Release/AuraDev.asi` | 2,646,528 | `82CB3B3E8DA0DE420D32239801F838B4B9BA47227C04D7C9716EC592272BDA2E` |
| `artifacts/GTASA/Debug/AuraDev_d.asi` | 6,982,656 | `95FE070DC7352CCE859A3CBFFD5D2160755990B80FFDE8C249D8AD75F339A171` |
| `artifacts/tests/ui/AuraUI.Tests.exe` | 2,533,888 | `297BE9BF2DE8AD9A479D156D814CB5EA8D31523ABB5E2FEAB8A6C01E31274B44` |

All three artifacts have PE32/x86 headers (`Machine=0x014C`, optional-header magic `0x010B`). The harness passed with an isolated profile directory:

- Watermark reads the local player's ID and ping from the current SA-MP player pool. Fixtures check 0, 42, 9999 and unavailable/negative ping, player ID 0, invalid IDs, absent pools, and all known connecting/joining/restarting/waiting states. Reconnects never show a previous server's ID/ping.
- Watermark build/FPS/frame-time fields, configured feature states, Lua running/total count, unavailable runtime and session hours beyond 24 are checked in RU/EN.
- Real watermark mouse drags still snap to all six anchors; it ignores input when the menu is closed. Geometry stays inside the window/display in 36 language/resolution/anchor cases.
- Existing 504 menu/navigation cases, joint clicks/tooltips, resizing, player ESP drag/snap, profile compatibility and toast checks passed.
- Existing 40 native DX9 Chams and eight Glow checks passed. Embedded vehicle, logo, CJ and weapon textures load, and managed assets survive device reset.
- Twelve DX9 screenshots were copied to `artifacts/tests/ui/screenshots/`, including `watermark.png` and `watermark-800x600-ru.png`. The Russian watermark at 800×600 and the supplied vehicle asset in Vehicle ESP were visually inspected.

The Release ASI was installed after verifying that the existing file matched the previous `535472F4…` build and that no GTA game process was running. Backup suffix: `20261201-142747-946.bak`. The installed SHA-256 equals the Release hash above; `artifacts/watermark-deployment.json` and `artifacts/watermark-binaries.json` record the copy/hash/architecture checks. Installed MoonLoader.asi and AuraDevBridge.lua match their pre-copy hashes. The source SA-MP/RakNet tree and MoonLoader bridge match their pre-work hashes.

No game session was launched. The ping fixtures exercise the real local-pool reading helper using constructed structs; they do not verify that a live server updates that field. Real-game ping refresh, pending menu/Vehicle ESP interactions and gameplay rendering still require an in-game check. Existing legacy numeric-conversion/macro warnings and the Debug Detours PDB warnings remain.

## Previous verification: vehicle preview, Ammo, Glow and menu controls

The final Release and Debug builds completed with exit code 0 after finishing the menu wiring, horizontal tooltips, compact weapon card, resizable menu, watermark and Vehicle Preview ESP. Current logs are `artifacts/esp-update-release.log`, `artifacts/esp-update-debug.log`, `artifacts/esp-update-ui-build.log` and `artifacts/esp-update-tests.log`. The current binaries supersede the earlier build recorded below:

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `artifacts/GTASA/Release/AuraDev.asi` | 2,026,496 | `535472F4B1F245A9D2585C2CAFE9005CBA408B7F5E70A7FD10AA5C6A9A72DC0A` |
| `artifacts/GTASA/Debug/AuraDev_d.asi` | 6,147,072 | `40C8E7B821352F48055081649C31B35B786ACE589682B5FB19880560EBA6FA50` |
| `artifacts/tests/ui/AuraUI.Tests.exe` | 1,910,272 | `9F1E423A5DFD8E17DFA9AFA8B1F71E0D10E61E9CF17DA8CBBC6B7C5E4C992DA3` |

Release and Debug have PE32/x86 headers (`Machine=0x014C`, optional-header magic `0x010B`). The expanded harness passed:

- 504 menu/subtab/requested-preview/language/palette/resolution cases, including Vehicle Preview ESP active only in Visuals → Vehicle ESP;
- actual joint clicks and a visible, single-line horizontal tooltip;
- actual resize-grip dragging and preferred-size preservation after switching to 800×600;
- actual watermark dragging to all six snap anchors, and NoInputs rendering with the menu closed;
- existing player overlay placement, automatic bar orientation and optional snap/escape interactions;
- Default/Quarters geometry for HP, armor and ammo in both orientations, named weapon text rendering, and suppression of ammo for unsupported magazines;
- shared vehicle preview/live helper checks for disabled elements and separate visible/occluded health-bar colors;
- profile round-trip and invalid-bound normalization for ammo, weapon display, Glow, vehicle options, menu dimensions and watermark, alongside existing legacy/malformed-profile checks;
- 40 native DX9 Chams pixel/depth/state cases, preserving the previously working implementation;
- eight native DX9 Glow pixel/depth cases, checking visible/occluded colors, exterior halo without filling the model interior, one composite per frame, and target/depth/shader/vertex-stream restoration;
- embedded logo/CJ/44 weapon textures, ten native DX9 UI captures and device reset.

The ten captures are in `artifacts/tests/ui/screenshots/`, including `vehicle-preview.png`, `vehicle-800x600-ru.png`, `weapon-card.png`, `interface.png` and `quarter-bars.png`. Vehicle previews at 1280×720 and 800×600, compact weapons and Interface/watermark were visually inspected. The resize interaction check caught a grip hitbox clipped by the root window's padding; the grip now has a scoped full-window clip rectangle and its mouse test passes.

All six files in `AuraDev.Core/SAMP`, including RakNet, remain SHA-256 identical to the rollback baseline. No CAC source directory is present. A source/project scan found no embedded workstation/game/SDK paths. MoonLoader integration remains the existing 0.26 bridge.

The installed ASI was first verified against the previous `F19BDC8D…` Release hash, and no GTA:SA process was running. The PowerShell installer file could not execute under the machine's existing execution policy. Without changing that policy, equivalent backup/copy/hash-verification operations installed the final Release. The previous ASI is preserved with suffix `20261201-135912-484.bak`; the deployed hash equals the current Release hash above. MoonLoader.asi and AuraDevBridge.lua were hashed before/after and remained unchanged.

The user confirmed the previous Chams build worked in-game. This new build has not been launched in-game: real ped Glow, actual server/vehicle telemetry, Alt-Tab/reset integration and updated gameplay overlays still need a game check. The native DX9 tests use synthetic geometry, not GTA's complete render pipeline. Fuel/battery information is displayed only from server text explicitly attached to the vehicle; preview percentages are examples. Ammo reflects client-side ped magazine state and depends on what the game/server synchronizes.

## Earlier verification record

The remaining sections describe the preceding build and its historical artifact hashes.

## Toolchain

| Input | Verified value |
|---|---|
| Target | GTA: San Andreas 1.0 US, Win32/x86, `PLUGIN_SGV_10US` |
| Visual Studio | Visual Studio 2022 Build Tools, MSBuild 17.x |
| MSVC toolset | v143; `VCToolsVersion` 14.44.35207; x86 compiler 19.44.35230.0 |
| Windows SDK | 10.0.26100.0 headers and libraries |
| DirectX | Microsoft DirectX SDK (June 2010), including legacy D3DX9 |
| Plugin-SDK | DK22Pac Plugin-SDK v1005; its change log dates v1005 to 2026-08-10 |

The SDK copy used for this build did not include Git metadata, so its exact upstream commit cannot be established from the local package. SHA-256 values for selected API headers used during the port are recorded for identification, not as a complete SDK archive checksum:

| Header | SHA-256 |
|---|---|
| `shared/plugin.h` | `C31BA8686D71FE7510F59E1291D1D79FE8CD898ACCCF77E4D696F3EEA9B4DEC4` |
| `shared/game/CVector.h` | `130601203A3C35786A3EC18EC0E48934B494F9B5706113E65DA75F6686A26F18` |
| `plugin_sa/game_sa/CPed.h` | `7D3D8F61CD231991DE851AF168EC1BD2F78C9E1C5DB6783113CDC06E77BC860B` |
| `plugin_sa/game_sa/rw/rwcore.h` | `52C952A56A4C4E41A1D57607DE441D9246A041532671A3994719EAF31BCAB14B` |

## Build results

Both solution builds completed with exit code 0 after the conditional previews, inset/Interface-tab changes, optional snapping, bar styles, embedded PNG logo, object ESP and world-draw Chams repair. Release log: `artifacts/ui-update-release.log`; Debug log: `artifacts/ui-update-debug.log`.

```text
GTASA Release | x86  -> artifacts/GTASA/Release/AuraDev.asi
GTASA zDebug  | x86  -> artifacts/GTASA/Debug/AuraDev_d.asi
```

Before compiling AuraDev, the SDK's `plugin_sa.vcxproj` Release and zDebug static libraries were built from the same v1005 source distribution. The AuraDev project links those outputs as `Plugin.lib` and `Plugin_d.lib` from the configured SDK's `output/lib/` directory.

The artifacts have valid PE32 headers, machine type `0x014C` (x86), and PE32 optional-header magic `0x010B`. Release is 1,987,584 bytes; Debug is 6,147,072 bytes. SHA-256 for the final validated outputs:

| Artifact | SHA-256 |
|---|---|
| `AuraDev.asi` | `F19BDC8D6DD4792394C66AA9A14D61ADEBC4C508F986298568692F268B651E99` |
| `AuraDev_d.asi` | `88301BF352E973F94C0DD451DDA0B755F89180C39BAC2B44F3E9302A93643AC6` |

The SDK 1005 port updates game-facing vector, ped, weapon, radar, matrix, menu, and RenderWare access to the available headers. The existing `SAMP` and `SAMP/RakNet` source trees were checked file-by-file against the rollback baseline and remain identical. A scoped compatibility header supplies the legacy vector-field alias only while compiling the preserved Release RakNet translation unit, with its precompiled header disabled for that one file. A second duplicate `RakNet` source tree was removed; only the original `SAMP/RakNet` tree is compiled.

Compiler warnings remain, including legacy angle-macro redefinitions and numeric conversions. Debug additionally reports that the bundled Detours objects do not include their PDB; this did not prevent linking.

## Automated UI verification

The standalone `tests/ui/AuraUI.Tests.vcxproj` target builds `artifacts/tests/ui/AuraUI.Tests.exe` with the same menu, ESP drawing helpers, ImGui 1.79, locale, theme, toast queue, configuration implementation and embedded PNG resources. Geometry/interaction checks run without a game backend; a separate hidden-window capture pass uses a real DX9 device. No game hooks are installed. The final executable was run against a fresh isolated temporary profile directory and passed:

- 504 tab/subtab/requested-preview-mode/language/night-theme/resolution combinations at 1920x1080, 1280x720, and 800x600, including finite geometry, left content insets, display bounds, correct Aim/Visuals preview selection, hidden preview on other tabs, and no horizontal overflow;
- installed Windows font glyph coverage for Latin, digits, symbols, Cyrillic, em dash, and numero sign;
- actual ImGui click input on the CJ left-knee and right-wrist points, including selected-bone updates;
- real mouse dragging of the health bar above the player and the name below, including automatic horizontal bar orientation;
- real mouse dragging with optional edge/center snapping and escape past the magnetic threshold;
- shared live-overlay helper checks for above/below placement and distinct visible/occluded health-bar colors in draw vertices;
- Default/Quarters bar geometry for health and armor in both orientations;
- profile round-trip for dragged positions, individual colors, Chams mode, bars, snapping, objects, locale, palette and aim selection; legacy defaults/shared-color migration, removed-theme rejection, malformed JSON rollback, invalid bone/ESP/bar/object bounds normalization, and invalid profile operation rejection;
- bounded notification queue and expiry while the menu is hidden;
- native DX9 loading of the logo, CJ and all 44 mapped weapon images, preserved 500 x 894 CJ dimensions, actual menu rendering, seven PNG captures, and successful device resets with managed textures intact;
- 40 native DX9 Chams pixel/depth cases: five styles, fixed/custom-vertex-shader geometry, visible/occluded depth, and through-walls on/off. Checks read actual rendered pixels and verify render-state, vertex/pixel shader and vertex-constant restoration. The synthetic vertex shader is not a GTA skinning pipeline; real ped rendering and SDK hook integration are not exercised by this test.

The UI test executable is 1,871,360 bytes, PE32 x86, with SHA-256 `D56708AD64123A4B987E4D91BC2876CC572A7FD43FAAA37DB8E3EE63BF2E82F1`.

The captures were copied to `artifacts/tests/ui/screenshots/`: `menu-day.png`, `menu-night-ru.png`, `aim-preview.png`, `menu-800x600-ru.png`, `interface.png`, `objects.png` and `quarter-bars.png`. The night, aim and 800x600 views were visually inspected for insets, titles, logo and preview fit; Interface, Objects and quarter-bar captures show the added controls/styles. The earlier capture pass caught inconsistent font scaling and long Lua notices; those fixes remain in place.

## Asset/source checks

- All 47 copied weapon source images are SHA-256 identical to the user-supplied originals; 44 weapon IDs are embedded.
- The supplied CJ file had WebP contents despite its `.png` name. Decoded BGRA pixels, including alpha, are identical after PNG conversion: pixel-buffer SHA-256 `142D4B13BFB748648A4E3F50F79C090DEA79ED24F79F40F717DA42901CFDAAD8`.
- The actual Release ASI was opened as a data/image-resource module without executing plugin code. All 46 embedded image resources (logo, CJ and 44 weapons) matched source PNGs by SHA-256. The logo was rasterized locally with transparency after the requested image service returned an authorization error.
- The six files currently under `AuraDev.Core/SAMP`, including its RakNet subtree, were checked against the rollback baseline and match byte-for-byte. No CAC source directory is present.

## Deployment checks and limits

- The installer was run against isolated temporary game-folder fixtures, including a path containing spaces. It installed the built artifact and optional bridge, preserved pre-existing files as backups, verified `-SkipLuaBridge`, and did not create the MoonLoader folder when bridge installation was skipped.
- PE32 architecture checks passed for both actual artifacts. An x64 installer-rejection fixture also passed before it could overwrite the existing test file. The real game folder was not used for these fixture checks.
- The original source tree and saved rollback baseline were compared by SHA-256: all 69 files matched. The working `SAMP` and `SAMP/RakNet` trees also match the rollback baseline byte-for-byte.
- The x86 D3DX9 runtime dependency `d3dx9_43.dll` is present in the 32-bit Windows system directory. MoonLoader v0.26.5-beta is installed in the available test game; its existing `moonloader.log` identifies GTA:SA 1.0 US.
- After confirming no GTA:SA process was running, the updated Release ASI was installed into the existing test game with `-SkipLuaBridge`. The existing MoonLoader 0.26 installation and bridge were left in place. The installer backed up the previous 1,944,064-byte ASI with suffix `20261201-124630-387.bak`; the deployed ASI SHA-256 matches the Release hash above.
- The installed game has not been relaunched with this build. ASI loading, SDK ped-render hook integration, actual GTA skinning/Chams/culling, real-ped and object ESP, bridge IPC, script enable/disable/reload and Lua smoke tests remain unverified. Native DX9 tests validate the new pixel/depth implementation with synthetic geometry, not the full game pipeline.

For the game check, open Insert in an SA-MP session, switch all tabs to confirm preview visibility, test snapping/persistence/bar styles, enable Objects near streamed server objects, compare all five Chams styles with and without obstacles, and disable Chams to check restored player/world appearance. Check game device reset/Alt-Tab, streamed/unstreamed players and objects, fully engine-culled peds, unload, and existing Lua smoke scripts separately. Do not treat the PNG Chams tint preview or the synthetic DX9 test as proof of full game integration.
