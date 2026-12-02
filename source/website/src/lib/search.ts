import type { CategoryId, Feature, Language } from '../types';

export const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFKC')
  .replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');

export function filterFeatures(features: Feature[], query: string, category: CategoryId | 'all', language: Language): Feature[] {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return features.filter(feature => {
    if (category !== 'all' && feature.category !== category) return false;
    const text = normalize([
      feature.title[language], feature.summary[language], feature.description[language],
      feature.menuPath, ...feature.controls[language], ...feature.searchTerms,
    ].join(' '));
    return terms.every(term => text.includes(term));
  });
}

export function wrapIndex(index: number, length: number): number {
  return length > 0 ? ((index % length) + length) % length : 0;
}
