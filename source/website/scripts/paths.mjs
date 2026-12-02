import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

export const paths = {
  root: resolve(dirname(fileURLToPath(import.meta.url)), '..'),
  project: existsSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../content'))
    ? resolve(dirname(fileURLToPath(import.meta.url)), '../../content')
    : resolve(dirname(fileURLToPath(import.meta.url)), '../..'),
};

export function normalizeBase(value) {
  const path = (value || '').trim().replace(/^\/+|\/+$/g, '');
  if (path && (!/^(?:[a-zA-Z0-9_.-]+\/)*[a-zA-Z0-9_.-]+$/.test(path) || path.split('/').some(part => part === '.' || part === '..'))) {
    throw new Error('VITE_BASE_PATH must be a path such as / or /aura/, not a URL or filesystem path.');
  }
  return path ? `/${path}/` : '/';
}
