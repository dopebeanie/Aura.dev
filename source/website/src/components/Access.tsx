import { ArrowUpRight, Download, KeyRound, UserRound } from 'lucide-react';
import { useAccountUrl } from '../lib/account-endpoint';
import { useWebsite } from '../context';
import '../access.css';

export function Access() {
  const { language } = useWebsite();
  const accountUrl = useAccountUrl();
  const ru = language === 'ru';
  return <section id="access" className="access-section container" aria-labelledby="access-title">
    <div><p className="eyebrow">AURA.DEV / ACCESS</p><h2 id="access-title">{ru ? 'Твой доступ. По приглашению.' : 'Your access. By invitation.'}</h2><p className="section-description">{ru ? 'Создай аккаунт с invite-кодом, войди в кабинет и скачай AuraDev Loader.' : 'Create an account with your invite code, sign in and download AuraDev Loader.'}</p></div>
    <ol className="access-steps"><li><KeyRound size={23} /><strong>{ru ? 'Используй инвайт' : 'Use your invitation'}</strong><span>{ru ? 'Приглашение выдаёт владелец доступа. Каждый код работает один раз.' : 'Ask the access owner for an invitation. Each code can be used once.'}</span></li><li><UserRound size={23} /><strong>{ru ? 'Создай аккаунт' : 'Create an account'}</strong><span>{ru ? 'Выбери свой логин и уникальный пароль в отдельном кабинете.' : 'Choose your username and a unique password on the account website.'}</span></li><li><Download size={23} /><strong>{ru ? 'Скачай лоадер' : 'Download the loader'}</strong><span>{ru ? 'Кнопка загрузки появляется после входа. Windows · x86 · Portable EXE.' : 'Your download is available after sign-in. Windows · x86 · Portable EXE.'}</span></li></ol>
    {accountUrl ? <a className="button button-primary" href={`${accountUrl}${accountUrl.includes('?') ? '&' : '?'}lang=${language}`}>{ru ? 'Войти / Регистрация' : 'Sign in / Register'}<ArrowUpRight size={18} /></a> : <p className="access-unavailable" role="status">{ru ? 'Кабинет ещё не подключён. Вход и скачивание станут доступны после подключения сервиса владельцем.' : 'The account service is not connected yet. Sign-in and downloads will become available when the owner connects it.'}</p>}
  </section>;
}
