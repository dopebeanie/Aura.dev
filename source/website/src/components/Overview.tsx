import { ArrowUpRight, CarFront, Code2, Crosshair, Eye, MoveUpRight, Radar } from 'lucide-react';
import { useWebsite } from '../context';
import { copy, highlights } from '../data/copy';
import type { CategoryId } from '../types';

const icons = { aim: Crosshair, esp: Eye, vehicle: CarFront, tracers: MoveUpRight, radar: Radar, scripts: Code2 };

export function Overview({ selectCategory }: { selectCategory: (category: CategoryId) => void }) {
  const { language } = useWebsite();
  return <section id="possibilities" className="section container overview" aria-labelledby="overview-title">
    <div className="section-intro"><div><p className="eyebrow">{copy.overviewEyebrow[language]}</p><h2 id="overview-title">{copy.overviewTitle[language]}</h2></div><p className="section-description">{copy.overviewBody[language]}</p></div>
    <div className="highlight-grid">{highlights.map((item, index) => {
      const Icon = icons[item.icon];
      return <article className="highlight-card" key={item.icon}>
        <div className="highlight-top"><span className="highlight-icon"><Icon size={24} strokeWidth={1.4} /></span><span className="index-number">0{index + 1}</span></div>
        <p className="micro-label">{item.label}</p><h3>{item.title[language]}</h3><p>{item.text[language]}</p>
        <div className="highlight-bottom"><div className="tags">{item.tags.map(tag => <span key={tag}>{language === 'ru' ? ({ '7 materials': '7 материалов', '3 sources': '3 источника', 'Drag & drop': 'Перетаскивание', 'Colors': 'Цвета', 'Preview': 'Preview', 'Per-weapon': 'Для оружия', 'Telemetry': 'Телеметрия', 'Layout': 'Раскладка', 'Filters': 'Фильтры', 'Players': 'Игроки', 'Vehicles': 'Транспорт', 'Labels': 'Подписи', 'Profiles': 'Профили' } as Record<string, string>)[tag] || tag : tag}</span>)}</div>
          <a className="round-link" href="#catalog" onClick={() => selectCategory(item.category)} aria-label={`${copy.details[language]}: ${item.label}`}><ArrowUpRight size={19} /></a></div>
      </article>;
    })}</div>
  </section>;
}
