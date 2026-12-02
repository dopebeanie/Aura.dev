# CLEO runtime integration

Aura.dev uses **CLEO 4 as its baseline**, including older 4.1 builds. CLEO 5 is optional. The plugin queries an already-loaded `CLEO.asi`; it does not install, upgrade, replace or implicitly load the runtime. Lua remains a separate MoonLoader 0.26 integration.

## CLEO 4 backend

- Resolve both undecorated and x86 stdcall-decorated core exports. The locally installed CLEO 4.1.1.30f exposes `_CLEO_GetVersion@0`, not `CLEO_GetVersion`, and lacks the newer management exports.
- Start a managed `.cs` with native opcode `0A92` using GTA's existing `CRunningScript::ProcessOneCommand` dispatcher. No private CLEO function address, modification of CLEO's binary or emulated CLEO runtime is used.
- Pass a path relative to `<game>/cleo/`. CLEO 4.1 prepends `cleo\` to the operand; later CLEO 4 executes the opcode relative to that directory. Passing an absolute drive path would fail on the older implementation.
- Bound the encoded path to 127 bytes plus its terminator. Convert to the Windows code page without lossy substitutions and try an available short filename if needed. Unsupported paths produce a visible error rather than a truncated or substituted filename.
- Determine startup success from the active script queue before and after dispatch. CLEO 4.1's `0A92` does not set the condition flag. Newly loaded bytecode is scheduled by CLEO normally; the launcher does not run the script body itself.
- Keep the exact thread pointer and bytecode allocation for each script started through Aura.dev. Disable issues native `0A93` on that thread after checking it remains in the active queue. The controller does not stop threads by their eight-character script names. A naturally completed thread or an observed address with a different bytecode allocation loses its ownership entry.
- Observe GTA's native script queue removal and script initialization functions, forwarding their arguments and behavior unchanged. Removing a thread or resetting scripts invalidates its ownership lease, including when both thread and bytecode allocations are subsequently reused. The two GTA 1.0 US entry points match this project's Plugin-SDK target; no private CLEO entry points are assumed. If these lifecycle observers cannot be attached, managed startup fails with an error. Shutdown detaches them.
- Reload must stop successfully before queuing Enable on a later update. Failed stop commands preserve the prior instruction pointer and expose an error. Shutdown attempts to stop owned scripts only.
- Bundled files remain byte-for-byte unchanged and disabled by default. No scanning or adoption of scripts in the game's ordinary `cleo/` directory is added.

## Optional CLEO 5 backend

If CLEO 5 is already installed, Aura.dev resolves its Create/GetScriptByFilename/IsScriptRunning/Terminate exports, accepting decorated spellings too. A matching script already running outside Aura.dev is not adopted. Runtime disconnect/version changes invalidate remembered handles.

## Evidence and limits

The installed CLEO 4.1.1.30f export table and native `0A92`/`0A93` implementations were inspected without loading the ASI as executable code. Its SHA-256 is `CD398FDB1166F24B1145796492E131DCB3937B0060C372AAEC0D49B12282734F`. The isolated harness supplies a mock active queue and opcode dispatcher, covering the production controller and script-library command flow. It does not execute CLEO inside GTA.

Reference implementations and declarations:

- [CLEO 4 opcode implementations](https://github.com/cleolibrary/CLEO4/blob/master/source/CCustomOpcodeSystem.cpp)
- [CLEO 4 script lifecycle](https://github.com/cleolibrary/CLEO4/blob/master/source/CScriptEngine.cpp)
- [CLEO 4 public SDK](https://github.com/cleolibrary/CLEO4/blob/master/cleo_sdk/CLEO.h)
- [CLEO 5 public SDK](https://github.com/cleolibrary/CLEO5/blob/master/cleo_sdk/CLEO.h)

## In-game validation

1. Keep the existing CLEO 4 installation and start a compatible GTA:SA session. Open Scripts and confirm `CLEO 4 connected` (or its Russian translation).
2. Put a known compatible, harmless CLEO 4 `.cs` in `<game>/Aura.dev/cleo/`. Test Enable, duplicate Enable, Disable, Enable again and Reload. Confirm its own visible behavior agrees with the library state and no duplicate instance appears.
3. Run an unrelated ordinary CLEO script, preferably with the same internal thread name. Confirm Aura.dev's controls and shutdown leave it running.
4. Test natural script completion, game reload/new game, repeated restarts and paths containing spaces or non-ASCII characters. Check `cleo.log` for failures.
5. Test each supplied or third-party script separately. Compatibility with CLEO 4 does not install required opcode plugins or prove compatibility of encrypted bytecode.
