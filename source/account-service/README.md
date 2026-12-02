# Aura.dev account service

Invite-only username/password registration, sign-in, sign-out and authenticated delivery of the verified AuraDev Loader 1.1.2. This service runs separately from the public GitHub Pages website, on Cloudflare Workers + D1. There is no payment, subscription, email verification, public admin endpoint or client-side invite list.

## Run locally

Use Node >=22.12.0. From this directory:

```powershell
npm ci
node scripts/prepare.mjs
npm run db:local
npm run invite -- --local --days 7
npm run dev
```

Open `http://127.0.0.1:8787/account/`. Use the invitation printed by the admin command to register. Production invitations are separate: `--local` never touches the remote database. `prepare.mjs` creates a random local development pepper in ignored `.dev.vars` and copies the exact verified loader and account UI to ignored `private-assets/`. In the exported delivery pass the loader explicitly: `node scripts/prepare.mjs ../../private-loader/AuraDev.Loader.exe` after building the exported `source/website` once.

Full publication steps, owner setup, file-upload limits and troubleshooting are in `../website/deployment/DEPLOY-RU.md`, or `DEPLOY-RU.md` at the root of the exported kit.

## Tests

```powershell
npm test
npx playwright install chromium
npx playwright test
npx wrangler deploy --dry-run --outdir test-results/deploy-dry-run
```

On Windows, `PLAYWRIGHT_CHROMIUM_EXECUTABLE` may point to Microsoft Edge. The native Worker tests use Miniflare/workerd and D1; browser tests start a fresh isolated Worker with a real EXE asset and a test-only invitation. They do not connect to the production database or modify any game. Browser fixtures, secrets, dependencies, SQLite state and private payloads are excluded from the source export/Git. `npm audit` should be checked when dependencies change; `ws` is overridden to the patched 8.23.0 in the lockfile.

## Auth and download design

- Invite: 256 random bits, seven-day default expiry, only SHA-256 stored. `users.invite_hash UNIQUE` and a conditional single-statement insert make consumption atomic. Duplicate usernames do not consume a fresh invite.
- Password: 12–128 characters, random per-user 128-bit salt, mandatory secret HMAC-SHA256 pepper, then PBKDF2-SHA256 at 100,000 iterations. This iteration count respects the current Workers production cap. It is a platform-constrained work factor, not a claim of the latest OWASP baseline. Keep the pepper separately from D1 backups; changing it invalidates existing password verifiers. Do not reduce the work factor to fit a free CPU quota.
- Session: 256 random bits, 24-hour expiry, only the hash in D1. Browser receives `__Host-aura_session` as an HttpOnly, Secure, SameSite=Strict cookie. No password, token or invite is stored in localStorage. Only theme/language preferences are stored there.
- Brute-force throttling: persistent fixed-window counters, 20 auth requests/IP/15 minutes and 10 requests/username/15 minutes. The client IP comes from Cloudflare. There is no claim that application throttling replaces provider abuse controls.
- Mutations: same-origin JSON POSTs only; explicit Origin checking and bounded 4 KiB request bodies. No cross-origin API policy or public privileged credential.
- Downloads: `/api/download` validates an unexpired session and an enabled account. The direct `/payload/AuraDev.Loader.exe` URL always returns 404. Every asset request must pass the Worker (`run_worker_first: true`); `html_handling: none` prevents an account-index redirect loop. Preview URLs are disabled. Responses use `no-store`.
- Deployment checks reject unexpected private assets, public routing changes, an unset D1 ID or a loader hash mismatch. Run the same checks when deploying through CI; do not bypass them with a static-only deployment.

For production, check Workers CPU limits for your plan. Password verification is intentionally expensive, so this implementation may require Workers Paid. No paid service has been enabled or charged by the local build. Cloud deployment and its actual CPU/usage limits need a live smoke check by the owner.

## Account administration

```powershell
npm run invite -- --remote --days 7
npm run disable -- --remote --username member_name
npm run enable -- --remote --username member_name
```

Disable/enable deletes existing sessions so re-enabling never revives a revoked cookie. Commands require an explicit `--local` or `--remote`. Invitations are displayed only after the database command succeeds; keep their output private. Do not commit it. The owner can revoke an unused invitation in D1 by setting its `revoked` value to 1; identify it by SHA-256 of the code, not a stored plaintext column.

Recovery is operator-assisted. There is no email reset form. For a reset, set the *existing* AUTH_PEPPER privately in your admin shell, then run `npm run reset-password -- --remote --username member_name`. It generates a random replacement password and deletes the user's sessions. The operator must verify the user's identity and privately transmit the new password. Do not paste the pepper, new password or database dumps into GitHub issues or chat. For deletion, revoke the user's invitation first, remove their sessions, and delete the user in a D1 transaction; retain invite revocation so an old code cannot become reusable.

## Boundaries

The web account controls account-service downloads. Loader 1.1.2 still uses its existing local DPAPI `account.dat`; web credentials do not configure or authenticate that native loader. No loader authentication or game code is changed by this website task. Once a legitimate user downloads a file, they can copy it; this service cannot prevent redistribution or DLL extraction. There is no new online licensing enforcement inside the payload.

Official references: [Worker-first asset routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/), [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/), [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/), [platform limits](https://developers.cloudflare.com/workers/platform/limits/), [Workers PBKDF2 cap](https://github.com/cloudflare/workerd/issues/1346).
