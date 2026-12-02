import { expect, test } from 'vitest';
// @ts-expect-error Existing build utility is plain JavaScript.
import { normalizeBase } from '../../scripts/paths.mjs';

test('supports the actual GitHub project name and rejects traversal', () => {
  expect(normalizeBase('/Aura.dev/')).toBe('/Aura.dev/');
  expect(normalizeBase('/')).toBe('/');
  for (const input of ['../', '/a/../b/', '/a/./', 'https://example.com', 'C:\\site']) expect(() => normalizeBase(input)).toThrow();
});
