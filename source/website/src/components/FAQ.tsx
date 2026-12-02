import { ArrowUpRight, Plus } from 'lucide-react';
import { useWebsite } from '../context';
import { copy, faq } from '../data/copy';
import { asset } from '../config';

export function FAQ() {
  const { language } = useWebsite();
  return <section id="faq" className="section container faq-section" aria-labelledby="faq-title"><div className="faq-intro"><p className="eyebrow">{copy.faqEyebrow[language]}</p><h2 id="faq-title">{copy.faqTitle[language]}</h2><p>{copy.faqBody[language]}</p><a className="text-link" href={asset('docs/lua-api.html')}>{copy.luaApi[language]}<ArrowUpRight size={15} /></a></div>
    <div className="faq-list">{faq.map((item, index) => <details key={item.id} id={`faq-${item.id}`}><summary><span className="index-number">{String(index + 1).padStart(2, '0')}</span><h3>{item.question[language]}</h3><Plus size={19} strokeWidth={1.5} /></summary><div className="faq-answer"><p>{item.answer[language]}</p><a href={`#faq-${item.id}`} className="feature-permalink" aria-label={`${language === 'ru' ? 'Ссылка на ответ' : 'Link to answer'}: ${item.question[language]}`}>#</a></div></details>)}</div>
  </section>;
}
