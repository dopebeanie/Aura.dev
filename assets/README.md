# Supplied preview assets

The character and weapon images were supplied by the project owner for this interface task and remain unchanged in artwork.

- `previews/cj.png`: the supplied `CJ Preview Asset.png`, decoded from its actual WebP format and re-encoded as a 500 x 894 BGRA PNG with transparency. Character pose and artwork are preserved.
- `previews/vehicle.png`: the supplied `CAR Esp Asset.png`, copied byte-for-byte (SHA-256 `D7660805EFB13A1B30826E6CEFF1AA9BD8992941A38E5E91C0A1054F1E43142D`). Resource 103 embeds the original 1280 x 889 transparent PNG; preview UVs crop only its empty padding at draw time.
- `weapons/*.png`: 47 supplied images copied without modification. The resource table embeds the 44 images mapped to GTA weapon IDs 0–18 and 22–46. Unused supplied icons remain available as source assets.
- `brand/aura.png`: original 256 x 256 transparent red ribbon/aura mark rasterized locally by `tools/New-AuraLogo.ps1`. The requested image-generation service was attempted but returned `Invalid credential`; no AI-generated image was produced or used. The local PNG replaces the old ImGui procedural mark.
- `AuraDev.Core/AuraAssets.rc` embeds the logo, skin and weapon textures with relative resource paths. The compiled ASI needs no external asset directory.

Character/weapon artwork is user-provided, not newly authored or independently licensed by this project. Existing artwork ownership is unchanged. The separate brand PNG is newly authored for this menu.
