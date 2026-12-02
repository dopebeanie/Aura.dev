import { ArrowUpRight, Check, ChevronDown, Copy, FolderCode, Info, Monitor, Terminal } from 'lucide-react';
import { useState } from 'react';
import { useWebsite } from '../context';
import { commands, copy, installationSteps } from '../data/copy';
import { asset } from '../config';

function Command({ title, value }: { title: string; value: string }) {
  const { language } = useWebsite();
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const doCopy = async () => {
    try { await navigator.clipboard.writeText(value); setStatus('copied'); }
    catch { setStatus('error'); }
  };

  return <div className="command-block"><div className="command-header"><span><Terminal size={14} />{title}</span><button className="text-button" onClick={doCopy}>{status === 'copied' ? <Check size={14} /> : <Copy size={14} />}{(status === 'copied' ? copy.copied : copy.copy)[language]}</button></div><pre tabIndex={0}><code>{value}</code></pre><span className={`copy-status ${status === 'error' ? 'copy-status-error' : ''}`} role="status" aria-live="polite">{status === 'error' ? copy.copyError[language] : status === 'copied' ? copy.copied[language] : ''}</span></div>;
}

export function InstallGuide() {
  const { language } = useWebsite();
  return <section id="installation" className="section container installation" aria-labelledby="installation-title">
    <div className="section-intro"><div><p className="eyebrow">{copy.installEyebrow[language]}</p><h2 id="installation-title">{copy.installTitle[language]}</h2></div><p className="section-description">{copy.installBody[language]}</p></div>
    <div className="compatibility-block"><span className="compatibility-icon"><Monitor size={24} strokeWidth={1.4} /></span><div><p className="micro-label">{copy.compatibility[language]}</p><h3>{copy.compatibilityBody[language]}</h3><p>{copy.compatibilityNote[language]}</p></div></div>
    <div className="install-steps">{installationSteps.map((step, index) => <article key={index}><span className="step-number">0{index + 1}<span aria-hidden="true">/</span></span><h3>{step.title[language]}</h3><p>{step.text[language]}</p>{index === 2 && <kbd>Insert<span aria-hidden="true">↵</span></kbd>}</article>)}</div>
    <p className="runtime-note"><Info size={16} />{copy.runtimeNote[language]}</p>
    <div className="download-status"><FolderCode size={23} strokeWidth={1.4} /><div><h3>{language === 'ru' ? 'Лоадер доступен в кабинете' : 'Get the loader in your account'}</h3><p>{language === 'ru' ? 'Для регистрации нужен одноразовый invite-код. Веб-аккаунт открывает скачивание; для входа в лоадер 1.1.2 отдельно нужен ранее настроенный локальный аккаунт.' : 'Registration requires a one-use invite code. Your web account unlocks downloads; Loader 1.1.2 separately requires a previously configured local account.'}</p></div><a className="text-link" href="#access">{language === 'ru' ? 'Получить доступ' : 'Get access'}<ArrowUpRight size={17} /></a></div>
    <details className="installation-details"><summary><span><Terminal size={19} />{copy.detailedInstall[language]}</span><ChevronDown size={18} /></summary><div className="installation-details-content"><p>{copy.prerequisites[language]}</p><Command title={copy.buildCommands[language]} value={commands.build} /><Command title={copy.installCommand[language]} value={commands.install} /><p>{copy.installCommandNote[language]}</p><p>{copy.scriptPaths[language]}</p><a className="text-link" href={asset('docs/readme.html')}>{copy.docsLink[language]}<ArrowUpRight size={15} /></a></div></details>
  </section>;
}
