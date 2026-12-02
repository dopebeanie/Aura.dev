import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useWebsite } from '../context';
import { copy } from '../data/copy';
import { galleryCategories, screenshots } from '../data/gallery';
import { asset } from '../config';
import type { Screenshot, ScreenshotCategory } from '../types';
import { ScreenshotMedia } from './ScreenshotMedia';

function GalleryCard({ item, collection, index }: { item: Screenshot; collection: string[]; index: number }) {
  const { language } = useWebsite();
  return <figure className="gallery-card"><ScreenshotMedia item={item} collection={collection} />
    <figcaption><div className="gallery-card-heading"><h3>{item.title[language]}</h3><span className="index-number">{String(index + 1).padStart(2, '0')}</span></div><p>{item.caption[language]}</p>
      <div className="gallery-meta"><span>{item.language.toUpperCase()}</span><span>{item.width} × {item.height}</span><span>{copy.sourceType[language]}</span></div>
    </figcaption></figure>;
}

export function ScreenshotGallery() {
  const { language } = useWebsite();
  const [category, setCategory] = useState<ScreenshotCategory | 'all'>('all');
  const filtered = screenshots.filter(item => category === 'all' || item.category === category);
  const collection = filtered.map(item => item.id);
  const first = filtered.slice(0, 6);
  const rest = filtered.slice(6);

  return <section id="gallery" className="section gallery-section" aria-labelledby="gallery-title"><div className="container">
    <div className="section-intro"><div><p className="eyebrow">{copy.galleryEyebrow[language]}</p><h2 id="gallery-title">{copy.galleryTitle[language]}</h2></div><p className="section-description">{copy.galleryBody[language]}</p></div>
    <div className="gallery-toolbar"><div className="filter-chips" role="group" aria-label={copy.galleryFilters[language]}>{galleryCategories.map(item => <button key={item.id} aria-pressed={category === item.id} onClick={() => setCategory(item.id)}>{item.label[language]}</button>)}</div><span className="small muted" role="status" aria-live="polite">{filtered.length} / {screenshots.length}</span></div>
    <div className="gallery-grid">{first.map((item, index) => <GalleryCard key={item.id} item={item} collection={collection} index={index} />)}</div>
    {rest.length > 0 && <details className="gallery-more" key={category}><summary className="button button-wide">{language === 'ru' ? `Все ${filtered.length} кадра` : `All ${filtered.length} captures`}<ChevronDown size={17} /></summary><div className="gallery-grid">{rest.map((item, index) => <GalleryCard key={item.id} item={item} collection={collection} index={index + 6} />)}</div></details>}
    <div className="gallery-provenance"><p>{copy.sourceNote[language]}</p><a href={asset('docs/manifest.json')} target="_blank" rel="noreferrer">{copy.sourceManifest[language]}<ArrowUpRight size={14} /></a></div>
  </div></section>;
}
