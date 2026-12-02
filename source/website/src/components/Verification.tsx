import { ArrowUpRight, Check } from 'lucide-react';
import { useWebsite } from '../context';
import { copy } from '../data/copy';
import { asset } from '../config';

export function Verification() {
  const { language } = useWebsite();
  return <section className="section verification-section" aria-labelledby="verification-title"><div className="container verification-inner">
    <div className="verification-copy"><p className="eyebrow">{copy.verificationEyebrow[language]}</p><h2 id="verification-title">{copy.verificationTitle[language]}</h2><p>{copy.verificationBody[language]}</p><a className="text-link" href={asset('docs/build-verification.html')}>{copy.verificationLink[language]}<ArrowUpRight size={16} /></a></div>
    <div className="verification-evidence"><div className="verification-build"><span><Check size={15} />Release</span><span><Check size={15} />Debug</span><span className="micro-label">PE32 / X86</span></div><div className="verification-numbers">{['28', '552', '280', '50'].map((value, index) => <div key={value}><strong>{value}</strong><span>{copy.verificationLabels[language][index]}</span></div>)}</div><p className="verification-limits">{copy.verificationLimits[language]}</p></div>
  </div></section>;
}
