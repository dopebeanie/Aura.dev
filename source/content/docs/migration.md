# Configuration migration

On first startup, Aura.dev copies regular files from the legacy `Documents/Stealth` directory to `Documents/Aura.dev` if the legacy directory exists and the new directory does not.

The migration does not rename or remove the old directory. It does not overwrite an existing Aura.dev directory or its files. The literal `Stealth` path in the configuration constructor is an internal, read-only compatibility alias for this one-time copy; it is not a user-facing name. To roll back, close the game and use the untouched legacy directory or the separately preserved project baseline.

This project phase is a rebrand only. SA:MP, RakNet, and related source remains unchanged.
