# Feature hotkeys and occupied-vehicle visibility

## Assign a binding

Open `Settings → Hotkeys → Feature bindings`, search by function or category, choose a function and click its key field. The same editor opens from the gear beside a function checkbox. Both entry points use the same profile setting.

- Press a keyboard key or mouse button after starting capture. Keys/buttons already held when capture starts are ignored until released and pressed again.
- Modifiers capture as **LShift / RShift / LCtrl / RCtrl / LAlt / RAlt**. Each side has its own press/release state and profile value, including when the opposite side is held. Old profiles with a generic Shift/Ctrl/Alt keep their either-side behavior; releasing one side while the other is held does not generate another generic press.
- `Esc` cancels capture and keeps the previous assignment. Right-click the key field or use **Clear binding** to remove it. `Insert` remains reserved for opening the menu.
- A binding toggles the selected boolean setting once per press. Holding a key does not repeat the toggle. Several functions can share one key; the editor reports other feature assignments using it.
- Feature hotkeys pause while the GTA menu, Aura.dev menu, chat or text/key input is active. A held key does not trigger merely because the blocked input closes. Focus loss clears the key state.
- Save the current profile to retain assignments. Loading a profile replaces the assignments; older profiles start with feature bindings unassigned. Existing weapon-category and bike action keys retain their separate settings.

The registry contains **180 persisted feature checkboxes**, including nested filters, Radar 2D, tracers, individual weapon Enable flags, interface switches and the twelve watermark fields. A binding changes a checkbox, not a slider's numeric value. Temporary Preview-only state and action buttons such as unloading the plugin are not persisted feature toggles. Air Break and Map Run remain mutually exclusive.

Profiles store assignments under `Hotkeys.featureToggles`, keyed by stable field IDs such as `Visuals.bVehicleGlow` and `Visuals.radar.enabled`. IDs do not depend on language or navigation order. Unknown IDs, invalid key values and the reserved Insert/Escape keys are ignored on load. No feature is bound by default.

## Vehicle ESP

The local player's occupied vehicle is excluded from Vehicle ESP, vehicle Chams, vehicle Glow and the radar's vehicle contacts. Driver and all passenger seats are checked. An on-foot player's stale vehicle pointer alone does not hide that vehicle.

The occupancy test runs both when the ESP cache is populated and immediately before the vehicle model receives Chams/Glow. This prevents an old cache entry from highlighting the vehicle after the player enters it. Other vehicles remain eligible for the existing visibility/distance filters. Menu previews keep their demonstration vehicle.

## Verification

The isolated native harness tests the shared production occupancy predicate, every registered toggle, key edges, shared/mouse/OEM bindings, blocked input, profile round trips, malformed keys and movement-mode exclusion. It also clicks the real gear and Hotkeys controls and checks capture, Escape cancellation and right-click clearing. Navigation tests assert that every persisted checkbox reached by the menu has a registry entry. Native DX9 captures include full and 800×600 Russian binding editors.

An actual GTA/SA-MP session remains necessary to check client message handling and vehicle render-event timing:

1. Enable all Vehicle ESP elements, vehicle Chams and Glow. Enter a streamed vehicle as driver, then as passenger; verify all three disappear only for that vehicle. Exit and check that it becomes eligible again. Repeat with an occupied vehicle and changing seats.
2. Assign different functions through each editor. Close the menu and test press, hold, release and press again; repeat with a side mouse button and two functions sharing one key.
3. Open chat, type the bound key and close chat while keeping it held. Confirm the feature changes only after a fresh press outside chat. Repeat during binding capture and after switching application focus.
4. Save, switch and reload profiles, including an older profile without `featureToggles`. Confirm assignments are replaced and legacy action keys still work.
5. Bind different features to the left and right variants of Shift, Ctrl and Alt. Hold both sides, release/repress either side, and verify only its feature changes. Test capture while the opposite side is already held, and check the saved names after profile reload.

See [build verification](build-verification.md) for the recorded artifacts and test results. CLEO 4 remains the managed CLEO baseline; this change does not modify CLEO, MoonLoader or SA-MP/RakNet source files.
