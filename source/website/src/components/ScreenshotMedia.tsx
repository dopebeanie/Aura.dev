import { Expand, ImageOff, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { asset } from '../config';
import { useWebsite } from '../context';
import { copy } from '../data/copy';
import type { Screenshot } from '../types';

export function ScreenshotMedia({ item, priority = false, sizes = '(min-width: 1280px) 560px, (min-width: 768px) 45vw, 100vw',
  collection, viewer = false, actualSize = false }: {
  item: Screenshot; priority?: boolean; sizes?: string; collection?: string[]; viewer?: boolean; actualSize?: boolean;
}) {
  const { language, openScreenshot } = useWebsite();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const original = asset(`media/${item.id}.png`);
  const alt = `Aura.dev: ${item.title[language]}. ${item.caption[language]}`;
  const widths = [400, 640, 960, 1280].filter(width => width <= item.width);
  if (!widths.includes(item.width)) widths.push(item.width);

  const image = <picture key={`${item.id}-${attempt}`}>
    <source type="image/webp" srcSet={widths.map(width => `${asset(`media/${item.id}-${width}.webp`)} ${width}w`).join(', ')} sizes={sizes} />
    <img src={original} width={item.width} height={item.height} alt={alt} loading={priority || viewer ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'} decoding="async" onError={() => setFailed(true)} />
  </picture>;

  return <div className={`screenshot-media ${viewer ? 'viewer-media' : ''} ${actualSize ? 'actual-size' : ''}`} style={{ aspectRatio: `${item.width} / ${item.height}` }}>
    {failed ? <div className="image-error" role="status">
      <ImageOff size={28} /><strong>{copy.imageError[language]}</strong><p>{copy.imageErrorBody[language]}</p>
      <button className="button button-small" onClick={() => { setFailed(false); setAttempt(value => value + 1); }}><RotateCw size={15} />{copy.retry[language]}</button>
      <a href={original} target="_blank" rel="noreferrer">{copy.openOriginal[language]}</a>
    </div> : viewer ? image : <a href={original} className="media-trigger" aria-label={`${copy.enlarge[language]}: ${item.title[language]}`}
      onClick={event => { event.preventDefault(); openScreenshot(item.id, collection); }}>
      {image}<span className="media-expand"><Expand size={16} /><span>{copy.enlarge[language]}</span></span>
    </a>}
  </div>;
}
