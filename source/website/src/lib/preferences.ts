export function readPreference(key: 'theme' | 'language'): string | null {
  try { return window.localStorage.getItem(`aura.website.${key}`); }
  catch { return null; }
}

export function savePreference(key: 'theme' | 'language', value: string): void {
  try { window.localStorage.setItem(`aura.website.${key}`, value); }
  catch { /* The interface remains usable when browser storage is unavailable. */ }
}
