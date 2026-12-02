import { asset } from '../config';

export function Brand({ linked = true, href = asset('') }: { linked?: boolean; href?: string }) {
  const content = <><img src={asset('media/aura.png')} width="34" height="34" alt="" /><span>Aura<span className="brand-dot">.</span>dev</span></>;
  return linked ? <a href={href} className="brand" aria-label="Aura.dev">{content}</a> : <span className="brand">{content}</span>;
}
