# Third-party dependency and license audit

This note records what could be established from the supplied source tree. It is not a legal opinion or redistribution permission.

| Component | In-tree evidence | Release action |
|---|---|---|
| Dear ImGui | Bundled source identifies version 1.79 and references its MIT license. | Retain upstream copyright/license notices if the source or binary is redistributed; verify the full applicable license text for the exact vendored tree. |
| nlohmann/json | Bundled single-header source identifies version 3.8.0 and contains MIT license notices. | Preserve its notices and verify bundled code/notice requirements before redistribution. |
| Microsoft Detours | Bundled header identifies Detours 3.0 Build 316 and includes Microsoft copyright/licensing text; the matching `.lib` is supplied separately. | Confirm the redistributable terms and provenance of the exact binary library before distributing it. |
| Plugin-SDK | Build verification used DK22Pac Plugin-SDK **v1005** (change log dates that release 2026-08-10). The local SDK source copy had no Git metadata; verified public API headers matched the SDK directory used for setup. | Record the exact upstream source commit/package checksum and retain the applicable SDK license/notices with any redistributed build. A version number is not a source-revision pin. |
| DirectX SDK / D3DX9 | External legacy SDK headers and libraries referenced by environment properties. | Verify the applicable Microsoft redistribution terms for the exact SDK components. |
| Original mod and embedded resources | The provided tree had no root `LICENSE`/`COPYING` file; the supplied README listed upstream projects and authors. The former embedded wordmark and icon-font assets are no longer active Aura.dev UI resources. | Obtain/establish the original code/resource rights before redistribution. Keep all existing source notices and give appropriate credit. |

No external runtime, C++ package, or replacement font/image was downloaded as part of these phases. The MoonLoader bridge is source supplied in this repository and expects the user to install their own licensed/authorized MoonLoader 0.26 distribution. The project is **not cleared for redistribution** on the basis of this source-tree inspection alone.
