import { describe, expect, it } from 'vitest';
import { categories, features } from '../../src/data/features';
import { getScreenshot, screenshots } from '../../src/data/gallery';
import { filterFeatures, normalize, wrapIndex } from '../../src/lib/search';

describe('feature search', () => {
  it('normalizes keyboard-friendly spelling and Russian keyboard forms', () => {
    expect(normalize('Ёмкость · БОЕЗАПАС')).toBe('емкость боезапас');
    expect(normalize('Hot-keys_F8')).toBe('hot keys f8');
  });

  it('finds user-facing Russian names and native English setting names', () => {
    expect(filterFeatures(features, 'патроны', 'all', 'ru').some(item => item.id === 'esp-equipment')).toBe(true);
    expect(filterFeatures(features, 'Smooth', 'all', 'ru').some(item => item.id === 'smooth')).toBe(true);
    expect(filterFeatures(features, '180 toggles', 'all', 'en').some(item => item.id === 'feature-bindings')).toBe(true);
  });

  it('combines category filters with every search word without mutating its input', () => {
    const first = features[0];
    const original = [...features];
    expect(filterFeatures(features, 'battery telemetry', 'vehicle', 'en').map(item => item.id)).toContain('vehicle-telemetry');
    expect(filterFeatures(features, 'battery telemetry', 'aim', 'en')).toHaveLength(0);
    expect(features).toEqual(original);
    expect(first.id).toBe('aim-range');
  });

  it('returns usable category counts and a stable ID for every catalogue entry', () => {
    const ids = features.map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const category of categories) {
      expect(features.some(item => item.category === category.id)).toBe(true);
      expect(filterFeatures(features, '', category.id, 'ru').every(item => item.category === category.id)).toBe(true);
    }
  });

  it('treats boundaries, grouped identifiers and slider names deterministically', () => {
    expect(filterFeatures(features, 'bone 16', 'aim', 'ru').some(item => item.id === 'aim-bones')).toBe(true);
    expect(filterFeatures(features, 'pulse material', 'tracers', 'en').some(item => item.id === 'tracer-materials')).toBe(true);
    expect(filterFeatures(features, 'moonloader runtime', 'tools', 'en').some(item => item.id === 'moonloader-bridge')).toBe(true);
    expect(filterFeatures(features, 'moonloader runtime', 'aim', 'en')).toHaveLength(0);
  });
});

describe('screenshot index', () => {
  it('includes all 27 unique real screenshots with helpful dimensions and localized descriptions', () => {
    expect(screenshots).toHaveLength(27);
    expect(new Set(screenshots.map(item => item.id)).size).toBe(27);
    for (const item of screenshots) {
      expect(item.width).toBeGreaterThanOrEqual(800);
      expect([720, 600]).toContain(item.height);
      expect(item.caption.ru.length).toBeGreaterThan(30);
      expect(item.caption.en.length).toBeGreaterThan(30);
      expect(() => getScreenshot(item.id)).not.toThrow();
    }
    expect(screenshots.filter(item => item.language === 'ru')).toHaveLength(7);
  });

  it('wraps at both ends and remains safe for an empty gallery', () => {
    expect(wrapIndex(1, 27)).toBe(1);
    expect(wrapIndex(27, 27)).toBe(0);
    expect(wrapIndex(-1, 27)).toBe(26);
    expect(wrapIndex(12, 0)).toBe(0);
  });
});
