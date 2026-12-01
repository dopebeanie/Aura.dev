# Aura.dev interface design

## Visual direction

Aura.dev uses a persistent navigation rail, a page header, wrapping subtabs, and a scrollable settings region. The day palette uses warm white surfaces and a crimson accent; the night palette uses charcoal surfaces and the same accent. Custom themes, palette editors, appearance presets, and checkbox customization have been removed. Legacy profiles cannot restore them. Only the fixed day/night toggle and RU/EN selection remain.

## Central tokens

`AuraDev.Core/UI/AuraTheme.h` owns the fixed palettes and base style. `Menu.cpp` calculates one display scale, applies it to spacing and fonts, and restores it after drawing. Colors are applied without resetting the active spacing stack. Language, night palette, menu dimensions and watermark controls live in Settings → Interface. The content child explicitly uses window padding, including its header and subtabs, so their labels start inside the left edge.

At reference scale, the main window is 920 x 680 pixels, the preview is 304 pixels wide with a 16-pixel gap, and navigation is 170 pixels wide. Both windows remain inside the display at the tested resolutions. Controls use wrapping labels and full-width inputs instead of fixed offsets between translated labels and sliders. Pages scroll vertically.

Preferred menu dimensions range from 760–1400 by 560–1000 reference pixels and are saved in profiles. A bottom-right grip resizes the centered group; display fitting preserves the saved preference. The optional watermark can be dragged while the menu is open and snaps to six screen anchors: top/bottom left, center and right. Free placement is stored as normalized coordinates. The watermark remains visible with the menu closed and then uses NoInputs.

The watermark uses four measured, unwrapped rows: build/FPS/frame time; connection/local ID/ping; configured Aim/ESP/Chams/Glow states; and Lua running/total count plus session duration. Width follows the longest localized row and scales down on narrow displays. Connection values come from the current SA-MP local-player pool only in the connected state; missing, invalid or reconnecting data renders as `—`, while a real zero ping remains `0 ms`. No new network queries or protocol changes are involved. The session timer starts with menu construction and continues while the watermark is hidden.

## Pages

- Weapon systems: Aimbot, Targeting, Weapons, Combat.
- Player systems: Movement, Player, Sync Modifications.
- Visual systems: Player ESP, ESP Settings, Chams / Glow, Colors, Layout, Vehicle ESP, World, Objects.
- Tools: Profiles and Damager.
- Lua scripts: the existing installed-MoonLoader bridge workspace.
- Settings: Menu controls, Hotkeys, Interface.

## Type, icons and states

The interface prefers installed Segoe UI Semibold, Segoe UI Bold or Arial Bold, falling back to installed Segoe UI/Tahoma, with Cyrillic and symbol coverage. Controls use restrained frame borders, slider accents, dropdown dividers and active-subtab underlines. Weapon categories show compact selector buttons and one bounded settings card. Navigation uses vector icons, while the brand is a transparent embedded PNG and ESP weapon graphics use the supplied original GTA PNGs. A crimson dot/rule replaces the sidebar Insert hint. Notifications retain their existing queue and animations. Insert still toggles the menu and Z retains the map overlay.

## Separate preview window and assets

The window to the left appears only on Weapon systems (Aim Hitbox Preview) and Visual systems (player ESP or Vehicle Preview ESP). Vehicle Preview ESP is active only when the Vehicle ESP subtab is selected, and uses a local vector car plus the same overlay helper used for streamed vehicles. Its sample fuel/battery labels explicitly say they are examples. Other Visuals pages and Aim retain the supplied CJ image. Aim points are aligned to its pose; clicking a joint selects the target bone and enables selected-bone aiming. Joint tooltips use unwrapped horizontal text. The main menu is centered alone on other tabs. Previews use no live remote-player/vehicle data.

`assets/brand/aura.png`, `assets/previews/cj.png` and the weapon images in `assets/weapons/` are embedded as RCDATA by `AuraAssets.rc` and loaded into managed DX9 textures. There is no dependency on an external asset folder after compilation. The supplied `CJ Preview Asset.png` contained WebP bytes; it was decoded and re-encoded as a transparent 500 x 894 PNG for DX9. Weapon PNGs were copied byte-for-byte. See `assets/README.md` for provenance.

## ESP controls

Player options include name/ID, four box styles (2D, 3D, corners, rounded), independently colored fill, bones, head marker, weapon image, distance, health/armor bars and numeric values, AFK/dead state, and three snapline origins. Filters cover teammates, visibility, AFK, dead players, and distance. Text size, outline/background, weapon size, head radius, line/bar thickness, bar borders, health coloring, and empty-armor suppression are configurable.

HP, armor and ammo each have an independent Default/Quarters bar selector. Quarter separators follow either bar orientation and do not round the represented value. Ammo displays client-side ped weapon clip/capacity and is hidden for weapons without a supported magazine; accuracy depends on what the game/server synchronizes. Weapon ESP can display its embedded icon or a text name such as M4 or Deagle.

Colors are independent for 30 player/vehicle elements, including visible and occluded variants. The former shared color fields are migrated when loading a legacy profile without per-element settings. Vehicles use line-of-sight visibility and an optional visible-only filter.

Name, weapon, health/armor/ammo bars, distance, numeric values, and state are draggable in the left player preview. Their centers are stored relative to player bounds and used by the same drawing helpers in the game. Bars become vertical at either side and horizontal above or below the player. Layout controls also provide numeric positions, four placement shortcuts, and reset. Colors and placement survive profile save/load.

Optional Snap to edges is available in the preview and Layout page. It attracts element edges to the player bounds with a 4-pixel gap and also aligns centers, within a scaled 9-pixel threshold. Dragging uses the original mouse-down offset so small motions can accumulate past the threshold. Snapping defaults off for legacy/new profiles and its state is saved in profiles.

Chams has Flat, Textured, Wireframe, Additive, and Pulse modes, opacity, and optional through-wall depth testing. It now scopes a DrawIndexedPrimitive overlay to the SDK ped-render before/after events. It replays the actual world geometry with the existing vertex shader, constants, matrices, textures and buffers; it no longer re-renders a ped from Present or mutates RenderWare geometry/materials. Each overlay restores the captured device state. The visible pass uses LESSEQUAL depth; the optional occluded pass uses GREATER and its own color. The PNG preview represents tint/opacity/pulse; it cannot reproduce the game's 3D mesh, depth, or material pipeline. Engine integration and real peds still require in-game validation, including peds excluded entirely by engine culling.

Objects renders streamed GTA CObject pool entries, including streamed SA-MP objects, with optional model ID, distance, collision bounding box, range and a separate color. It skips empty slots, unprojectable/offscreen objects and objects outside the configured range; static world buildings in other pools are outside this feature.

Glow captures actual ped draws into a separate color mask, preserves the world depth buffer, applies horizontal/vertical Gaussian blur and composites the halo outside the mask. Radius, strength, through-wall rendering and visible/occluded colors are independent of Chams. Default-pool resources are released before device reset and unload. The CJ menu preview approximates a tinted halo; it is not the game's mesh/shader pipeline.

Vehicle ESP includes health value/bar, engine/lock state, range, speed, 2D/3D/corner/rounded bounds and fill, snapline, tires, damaged doors/panels and vehicle-attached server text. Automobile wheel names use the SDK's named status fields. Bikes show front/rear states; unsupported vehicle damage classes omit those labels. Fuel and battery have no universal native GTA values and are shown only when the server provides them in attached 3D text labels, without changing the preserved SA-MP/RakNet implementation.

## Compatibility and verification

The bundled ImGui 1.79 and DX9/Win32 backend remain in use. Automated checks cover 504 navigation/language/palette/resolution combinations, Vehicle-only preview activation, horizontal tooltips, real menu resize and watermark drags to all six anchors, player-layout interactions, profile migration/validation and native DX9 PNG loading/rendering/reset. Native pixel tests cover 40 Chams and eight Glow cases with fixed/custom vertex shaders. Ten UI captures are written under the test fixture and copied to `artifacts/tests/ui/screenshots/` for review. These checks do not load the ASI, install game hooks, render real peds/vehicles, or exercise MoonLoader IPC; see `build-verification.md` for the exact scope.
