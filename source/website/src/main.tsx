import { createRoot, hydrateRoot } from 'react-dom/client';
import './fonts.css';
import { App } from './App';
import './styles.css';

const root = document.getElementById('root')!;
const language = document.documentElement.lang === 'en' ? 'en' : 'ru';
const notFound = document.body.dataset.page === '404';
const app = <App initialLanguage={language} notFound={notFound} />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
