import { ArrowUpRight, ChevronDown, ListFilter, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useWebsite } from '../context';
import { categories, features } from '../data/features';
import { copy } from '../data/copy';
import { getScreenshot } from '../data/gallery';
import { filterFeatures } from '../lib/search';
import type { CategoryId, Feature } from '../types';
import { asset } from '../config';

const firstIds = ['silent', 'smooth', 'esp-layout', 'esp-equipment', 'vehicle-telemetry', 'tracer-materials', 'radar-core', 'script-library'];
const overviewFeatures = [...firstIds.map(id => features.find(feature => feature.id === id)!), ...features.filter(feature => !firstIds.includes(feature.id))];

function FeatureCard({ feature }: { feature: Feature }) {
  const { language, openScreenshot } = useWebsite();
  const category = categories.find(item => item.id === feature.category)!;
  return <details className="feature-card" id={`feature-${feature.id}`}>
    <summary><span className="feature-heading"><span className="micro-label">{category.title[language]}</span><h3>{feature.title[language]}</h3><span className="feature-summary">{feature.summary[language]}</span></span><span className="feature-plus" aria-hidden="true">+</span></summary>
    <div className="feature-details"><p>{feature.description[language]}</p><div className="menu-path"><span className="micro-label">{copy.menuPath[language]}</span><code>{feature.menuPath}</code></div>
      <h4>{copy.controls[language]}</h4><ul>{feature.controls[language].map(control => <li key={control}>{control}</li>)}</ul>
      {feature.limitations[language].length > 0 && <div className="feature-limitations"><h4>{copy.limitations[language]}</h4>{feature.limitations[language].map(text => <p key={text}>{text}</p>)}</div>}
      {feature.screenshotIds.length > 0 && <div className="feature-screenshots"><span className="small muted">{copy.relatedScreenshots[language]}</span>{feature.screenshotIds.map(id => <a key={id} href={asset(`media/${id}.png`)} onClick={event => { event.preventDefault(); openScreenshot(id, feature.screenshotIds); }}>{getScreenshot(id).title[language]}<ArrowUpRight size={13} /></a>)}</div>}
      <a className="feature-permalink" href={`#feature-${feature.id}`} aria-label={`${language === 'ru' ? 'Ссылка на функцию' : 'Link to feature'}: ${feature.title[language]}`}># {feature.title[language]}</a>
    </div>
  </details>;
}

export function FeatureCatalog({ category, setCategory }: { category: CategoryId | 'all'; setCategory: (category: CategoryId | 'all') => void }) {
  const { language } = useWebsite();
  const [query, setQuery] = useState('');
  const results = useMemo(() => filterFeatures(overviewFeatures, query, category, language), [query, category, language]);
  const isFiltered = query.trim() !== '' || category !== 'all';
  const visible = isFiltered ? results : results.slice(0, 8);
  const remaining = isFiltered ? [] : results.slice(8);
  const reset = () => { setQuery(''); setCategory('all'); };

  useEffect(() => {
    const openLinkedFeature = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id.startsWith('feature-') || !features.some(item => `feature-${item.id}` === id)) return;
      setQuery(''); setCategory('all');
      requestAnimationFrame(() => {
        const element = document.getElementById(id);
        if (!(element instanceof HTMLDetailsElement)) return;
        element.open = true;
        const parent = element.closest('.catalog-more');
        if (parent instanceof HTMLDetailsElement) parent.open = true;
        element.scrollIntoView({ block: 'start' });
      });
    };
    openLinkedFeature();
    window.addEventListener('hashchange', openLinkedFeature);
    return () => window.removeEventListener('hashchange', openLinkedFeature);
  }, [setCategory]);

  return <section id="catalog" className="section container catalog" aria-labelledby="catalog-title">
    <div className="section-intro"><div><p className="eyebrow">{copy.catalogEyebrow[language]}</p><h2 id="catalog-title">{copy.catalogTitle[language]}</h2></div><p className="section-description">{copy.catalogBody[language]}</p></div>
    <div className="catalog-search"><Search size={21} /><label className="sr-only" htmlFor="feature-search">{copy.searchLabel[language]}</label><input id="feature-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={copy.searchPlaceholder[language]} autoComplete="off" />{query && <button className="icon-button" onClick={() => setQuery('')} aria-label={copy.clearSearch[language]}><X size={18} /></button>}<span className="search-mark" aria-hidden="true">A / Z</span></div>
    <div className="catalog-body"><aside className="catalog-sidebar"><div className="category-intro"><ListFilter size={14} /><span className="micro-label">{copy.categoryLabel[language]}</span></div>
      <div className="category-list" role="group" aria-label={copy.categoryLabel[language]}>
        <button aria-pressed={category === 'all'} onClick={() => setCategory('all')}><span>{copy.allFeatures[language]}</span><span>{features.length}</span></button>
        {categories.map(item => <button key={item.id} aria-pressed={category === item.id} onClick={() => setCategory(item.id)}><span>{item.title[language]}</span><span>{features.filter(feature => feature.category === item.id).length}</span></button>)}
      </div></aside>
      <div className="catalog-results"><div className="catalog-results-top"><p role="status" aria-live="polite">{copy.results[language]} <strong>{results.length}</strong><span className="muted"> / {features.length}</span></p>{isFiltered && <button className="text-button" onClick={reset}>{copy.reset[language]}<X size={13} /></button>}</div>
        {results.length === 0 ? <div className="empty-state"><Search size={32} strokeWidth={1} /><h3>{copy.noResults[language]}</h3><p>{copy.noResultsBody[language]}</p><button className="button" onClick={reset}>{copy.reset[language]}</button></div> : <>
          <div className="feature-grid">{visible.map(feature => <FeatureCard key={feature.id} feature={feature} />)}</div>
          {remaining.length > 0 && <details className="catalog-more"><summary className="button button-wide">{language === 'ru' ? `Ещё ${remaining.length} групп настроек` : `${remaining.length} more setting groups`}<ChevronDown size={17} /></summary><div className="feature-grid">{remaining.map(feature => <FeatureCard key={feature.id} feature={feature} />)}</div></details>}
        </>}
      </div>
    </div>
  </section>;
}
