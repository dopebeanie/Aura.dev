# Aura.dev Lua API and MoonLoader 0.26 compatibility

## Runtime and installation

Aura.dev uses **the installed MoonLoader runtime**; it does not bundle LuaJIT, ship `lua51.dll`, or reimplement MoonLoader. The compatibility target is the publicly documented **MoonLoader 0.26 line**, with **v.026.5-beta** as the reference build because it is the last `.026` build listed in the public MoonLoader change history. MoonLoader 0.26.5-beta is present in the test installation, but Aura.dev has not been loaded into GTA:SA there; binary/runtime integration remains unverified.

Install the official MoonLoader 0.26 distribution with its usual ASI loader and runtime. Copy `moonloader/AuraDevBridge.lua` from this repository into the GTA game's existing `moonloader/` folder, then restart the game. Aura.dev scripts are kept in:

```text
<GTA SA game directory>/Aura.dev/lua/
```

This intentionally does **not** scan or auto-load all files in `<game>/moonloader/`. The bridge accepts only explicit enable, disable, and reload requests from the Aura.dev manager and sends the requests to the installed MoonLoader script manager. Use the menu's Refresh and script controls to discover and manage `.lua`, `.lu` and `.luac` files. Discovery and command routing support these extensions; compiled bytecode still has to match the installed LuaJIT build.

The bridge writes a small tab-separated command/status exchange under `<game>/Aura.dev/bridge/` and keeps the latest script log under `<game>/Aura.dev/logs/lua.log`. The native manager validates relative `.lua` paths before sending a command. No Lua runtime is implemented in the ASI.

## Script library and bridge 1.3

The Scripts tab includes search, runtime/bundled filters, per-script states, known missing modules, and the last error/log. Bundled script resources are extracted only when the destination does not already exist. `ammo-render.lua` and `aura-render.lua` retain their original bytes and stay disabled until explicitly enabled; the former is compiled LuaJIT bytecode despite its `.lua` extension. File discovery does not establish compatibility with a particular LuaJIT build. Known module requirements and SHA-256 hashes are recorded in `assets/scripts/manifest.json`.

Bridge 1.3 uses the same protocol as 1.2: `READY<TAB>version<TAB>bridge-session`. Native commands use `command-id<TAB>action<TAB>relative-path<TAB>bridge-session`; refresh uses an empty relative path. Each command ID has a native process/session prefix. The bridge rejects commands for earlier bridge sessions and remembers recent acknowledgements so retries do not repeat a reload. The native manager matches the published command ID before releasing a pending operation, cancels outstanding operations when the bridge session changes, and clears a pending operation with an error after ten seconds without confirmation. A timeout does not establish whether a previously published operation ran; inspect the bridge log and current state before retrying. Update the ASI and bridge together, then restart the game.

Version 1.3 converts UTF-8 command filenames to the Windows codepage expected by MoonLoader's file/script API and converts native paths/messages back for the menu, when LuaJIT FFI is available. Names must be representable in the active Windows codepage. Load errors persist in later status snapshots and repeated identical errors do not repeatedly append to the native log. Known-module file checks include `.luac` and `init.luac` and are advisory: custom `package.path`, `package.cpath` or preloaded modules may resolve a module that a file scan does not find. Actual errors from the installed loader remain authoritative.

The supplied Aura Render script requires `inicfg`, which was absent from the local installation. `moonloader/lib/inicfg.lua` is a project-owned Lua 5.1 helper implementing defaults/section parsing, typed values, escaping and checked save/replacement. The installer copies it only when no existing INI module is found; supplied scripts and existing module files are not edited. Other third-party modules/opcodes are still separate requirements. The bridge's own `package.path` belongs to its Lua state and does not guarantee a search-path change inside independently loaded MoonLoader scripts.

The standalone UI harness executes the actual bridge through an installed Lua 5.1-compatible DLL when `AURA_TEST_LUA51` is set. Its MoonLoader APIs are mocked: these tests cover spaced paths, enable/disable/reload, duplicate and stale commands, invalid paths, dependency failures and recovery. Native-manager tests cover session changes, unrelated acknowledgements and timeout handling. These checks do not verify MoonLoader's scheduler, event delivery or actual script compatibility in GTA:SA.

## Optional managed CLEO scripts

The same library discovers `.cs` files under `<game>/Aura.dev/cleo/`. Its baseline runtime is an already-loaded **CLEO 4**, including older CLEO 4.1 builds. Enable, Disable and Reload use CLEO 4's native `0A92`/`0A93` opcodes through GTA's script dispatcher; upgrading to CLEO 5 is not required. CLEO 5's exported management API remains an optional alternative. Aura.dev neither loads nor replaces CLEO, and a missing/unsupported runtime leaves the controls unavailable. The supplied encrypted `UnoccupiedCarTP.cs` is extracted unchanged into `cleo/bundled/` and stays disabled by default. Its internal opcode/plugin requirements cannot be inferred from the encrypted file, and it has not been executed in-game here. See [CLEO runtime integration](cleo-runtime.md) for compatibility details and the in-game checklist.

## Minimal Aura.dev script

```lua
script_name('Aura.dev Hello')
script_author('Example')
script_version('1.0')

function main()
    print('[Aura.dev] ' .. thisScript().name .. ' is running')
    while true do
        wait(1000)
    end
end

function onScriptTerminate(scriptObject, quitGame)
    if scriptObject == thisScript() then
        print('[Aura.dev] Script stopped')
    end
end
```

See `samples/lua/` for standalone examples and `tests/lua/` for intentionally manual in-game smoke tests.

## Supported MoonLoader surface

The following names and patterns are the compatibility target provided by the genuine MoonLoader loader, not functions reimplemented by Aura.dev. Any additional game-mod APIs remain dependent on the installed MoonLoader release and extensions.

| Surface | Documented Aura.dev subset |
|---|---|
| Entry point | `main()`; an active script must yield with `wait(...)` instead of busy-looping. |
| Yield and scheduler | `wait(milliseconds)` inside a MoonLoader-managed script/thread. Use non-negative delays; `wait(0)` yields to the next update. |
| Metadata | Top-level `script_name(string)`, `script_author(string)`, `script_version(string)`, `script_description(string)`. |
| Current script | `thisScript()`, including the documented name, path, version, frozen state, and script-object `:reload()` / `:unload()` lifecycle methods where available. |
| Logging | `print(...)`; the Aura.dev bridge forwards MoonLoader script-message/system-message events to the manager and `logs/lua.log`. |
| Module loading | Standard MoonLoader `require(...)` for modules available through the current MoonLoader/module search path. The bridge adds the Aura.dev Lua directory and `?/init.lua` to `package.path`. |
| Lifecycle events | `onScriptLoad(scriptObject)`, `onScriptTerminate(scriptObject, quitGame)`, `onScriptMessage(message, scriptObject)`, and `onSystemMessage(message, type, scriptObject)` through the MoonLoader event dispatcher. |
| File discovery/loading | Aura.dev native `.lua` files are discovered in the dedicated Aura.dev Lua directory. The bridge loads them through MoonLoader's `script.load(path)` and manages loaded scripts with MoonLoader's `script.list()` and the script-object `:reload()` / `:unload()` interfaces. |

The exact list is intentionally limited: compatibility is asserted only for the documented `.026` core above, and no SA-MP API is part of the Aura.dev API. Availability of optional MoonLoader functions or libraries varies by installation.

## Explicitly unsupported or unverified

- SA-MP, RakNet, SAMPFUNCS, multiplayer packet/RPC, client anti-cheat, and multiplayer script APIs are not part of this documented Aura.dev Lua surface.
- `imgui`/mimgui and MoonLoader ImGui rendering integrations are not included or promised; Aura.dev's DX9 menu and MoonLoader drawing stacks are separate renderers.
- `ffi`, `mem`, raw process memory and arbitrary native hooks are not included as supported Aura.dev APIs. Other installed modules may independently expose them; Aura.dev does not adapt or verify those extensions.
- `.lu`/`.luac` files are discovered and passed to MoonLoader, but compatibility of arbitrary compiled scripts is unverified. Compiled LuaJIT bytecode is coupled to a particular LuaJIT/runtime build; source `.lua` files are preferred when available.
- Undocumented globals, third-party MoonLoader libraries and features beyond the enumerated subset are not tested or guaranteed.

## Security and filesystem limitation

**MoonLoader 0.26 does not provide a security sandbox for loaded scripts.** A script loaded by the real MoonLoader runs inside the game process with that process's Windows-user privileges. It may access standard Lua file/process APIs and any installed FFI/native modules. Putting a script under `Aura.dev/lua/`, validating its command path, catching menu-side script errors, or limiting the documented API does **not** technically prevent that script from writing to arbitrary paths or accessing the rest of the process. The bridge intentionally does not monkey-patch global libraries or claim to sandbox MoonLoader.

Therefore, the requirement that Lua file access be technically confined to an Aura.dev directory is **not satisfied** by this real-runtime adapter. Only load scripts you trust. Achieving actual process-level containment would require a different runtime/security architecture and would no longer be unmodified MoonLoader 0.26 script execution; this implementation does not claim otherwise.

The manager catches bridge commands and reports MoonLoader error/system-message events where MoonLoader exposes them. It cannot guarantee recovery from a native crash, process-wide LuaJIT fault, external plugin fault, or a failure within MoonLoader itself. Per-script isolation and reload/error behavior must be exercised in a real game before they can be claimed verified.

## Public references

- [MoonLoader scripting API](https://wiki.blast.hk/moonloader/scripting-api)
- [MoonLoader `LuaScript` class](https://blast.hk/wiki/lua:luascript)
- [MoonLoader lifecycle events](https://wiki.blast.hk/moonloader/events)
- [MoonLoader version history](https://blast.hk/wiki/moonloader:changelog)
