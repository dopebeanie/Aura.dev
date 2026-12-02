import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Minimize2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useWebsite } from '../context';
import { copy } from '../data/copy';
import { getScreenshot } from '../data/gallery';
import { asset } from '../config';
import { wrapIndex } from '../lib/search';
import { Modal } from './Modal';
import { ScreenshotMedia } from './ScreenshotMedia';

export type ViewerState = { ids: string[]; index: number };

export function Lightbox({ viewer, setViewer }: { viewer: ViewerState | null; setViewer: (value: ViewerState | null) => void }) {
  const { language } = useWebsite();
  const [actualSize, setActualSize] = useState(false);
  const item = viewer ? getScreenshot(viewer.ids[viewer.index]) : null;
  const move = (direction: number) => { if (viewer) { setViewer({ ...viewer, index: wrapIndex(viewer.index + direction, viewer.ids.length) }); setActualSize(false); } };

  useEffect(() => {
    if (!viewer) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        setViewer({ ...viewer, index: wrapIndex(viewer.index + (event.key === 'ArrowLeft' ? -1 : 1), viewer.ids.length) });
        setActualSize(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [viewer, setViewer]);

  return <Modal open={viewer !== null} onClose={() => setViewer(null)} label={copy.lightboxLabel[language]} className="lightbox">
    {viewer && item && <div className="lightbox-inner">
      <div className="lightbox-top"><div><span className="micro-label">AURA.DEV / {copy.sourceType[language]}</span><h2>{item.title[language]}</h2></div><button className="icon-button" onClick={() => setViewer(null)} aria-label={copy.close[language]}><X size={23} /></button></div>
      <div className={`lightbox-image ${actualSize ? 'scroll-original' : ''}`}><ScreenshotMedia key={item.id} item={item} viewer actualSize={actualSize} sizes="1280px" /></div>
      <div className="lightbox-caption" aria-live="polite"><p>{item.caption[language]}</p><span className="gallery-meta"><span>{item.language.toUpperCase()}</span><span>{item.width} × {item.height}</span><span>{copy.sourceType[language]}</span></span></div>
      <div className="lightbox-bottom"><div className="lightbox-nav"><button className="icon-button" onClick={() => move(-1)} aria-label={copy.previous[language]} disabled={viewer.ids.length < 2}><ArrowLeft size={20} /></button><span className="lightbox-counter" role="status">{String(viewer.index + 1).padStart(2, '0')}<span> / {String(viewer.ids.length).padStart(2, '0')}</span></span><button className="icon-button" onClick={() => move(1)} aria-label={copy.next[language]} disabled={viewer.ids.length < 2}><ArrowRight size={20} /></button></div>
        <span className="lightbox-help">{copy.lightboxHelp[language]}</span><div className="lightbox-tools"><button className="icon-button" onClick={() => setActualSize(value => !value)} aria-label={(actualSize ? copy.fitSize : copy.fullSize)[language]}>{actualSize ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button><a className="text-link" href={asset(`media/${item.id}.png`)} target="_blank" rel="noreferrer">{copy.openOriginal[language]}<ArrowUpRight size={15} /></a></div>
      </div>
    </div>}
  </Modal>;
}
