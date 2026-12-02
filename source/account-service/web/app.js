const $ = id => document.getElementById(id);
const text = {
  ru: {
    title:'Добро пожаловать.', intro:'Войди в аккаунт или используй приглашение.', eyebrow:'ТВОЙ ДОСТУП К AURA.DEV',
    login:'Вход', register:'По приглашению', username:'Логин', usernameHint:'3–32 символа: латинские буквы, цифры и _.', password:'Пароль', passwordHint:'От 12 до 128 символов. Используй уникальный пароль.',
    invite:'Invite-код', inviteHint:'Один код — один аккаунт. Приглашение выдаёт владелец доступа.', show:'Показать', hide:'Скрыть', signIn:'Войти', create:'Создать аккаунт',
    signedIn:'ТЫ ВОШЁЛ КАК', download:'Скачать лоадер', signOut:'Выйти из аккаунта', back:'← Вернуться на сайт',
    privacy:'Сохраняем логин, защищённую проверку пароля и cookie сессии. Инвайт привязывается к аккаунту. Для удаления или восстановления доступа обратись к тому, кто выдал приглашение.',
    loaderNote:'Веб-аккаунт открывает скачивание. Лоадеру 1.1.2 отдельно нужен ранее настроенный локальный аккаунт.',
    light:'Светлая тема', dark:'Тёмная тема', checking:'Проверяем сессию…', working:'Проверяем данные…', downloading:'Получаем файл…', downloaded:'Файл получен. Сохрани AuraDev.Loader.exe в удобную папку.',
    authLabel:'Авторизация', cabinetTitle:'Твой кабинет.', cabinetIntro:'Доступ к загрузке открыт.',
    invalid_input:'Проверь логин и пароль: логин 3–32 символа, пароль 12–128 символов.', invite_invalid:'Приглашение недействительно, уже использовано или истекло.',
    registration_conflict:'Не удалось создать аккаунт: логин занят или приглашение уже использовано.', credentials_invalid:'Неверный логин или пароль либо доступ отключён.',
    try_later:'Слишком много попыток. Подожди 15 минут.', unauthorized:'Сессия истекла. Войди ещё раз.', not_configured:'Сервис доступа ещё не настроен. Обратись к владельцу приглашения.',
    service_unavailable:'Сервис временно недоступен. Попробуй позже.', download_unavailable:'Файл временно недоступен. Попробуй позже.', origin_rejected:'Обнови страницу и повтори попытку.'
  },
  en: {
    title:'Welcome back.', intro:'Sign in or use your invitation.', eyebrow:'YOUR ACCESS TO AURA.DEV',
    login:'Sign in', register:'Use an invite', username:'Username', usernameHint:'3–32 characters: Latin letters, numbers and _.', password:'Password', passwordHint:'12–128 characters. Use a unique password.',
    invite:'Invite code', inviteHint:'One code, one account. Ask the access owner for an invitation.', show:'Show', hide:'Hide', signIn:'Sign in', create:'Create account',
    signedIn:'SIGNED IN AS', download:'Download loader', signOut:'Sign out', back:'← Back to the website',
    privacy:'We store your username, protected password verifier and a session cookie. Your invite is linked to your account. Contact the person who invited you to recover or delete access.',
    loaderNote:'Your web account unlocks the download. Loader 1.1.2 separately requires a previously configured local account.',
    light:'Light theme', dark:'Dark theme', checking:'Checking your session…', working:'Checking your details…', downloading:'Getting your file…', downloaded:'File received. Save AuraDev.Loader.exe to a folder of your choice.',
    authLabel:'Authentication', cabinetTitle:'Your account.', cabinetIntro:'Your download is ready.',
    invalid_input:'Check your details: username 3–32 characters, password 12–128 characters.', invite_invalid:'This invite is invalid, used or expired.',
    registration_conflict:'Could not create an account: username taken or invitation already used.', credentials_invalid:'Incorrect username or password, or access disabled.',
    try_later:'Too many attempts. Try again in 15 minutes.', unauthorized:'Your session expired. Sign in again.', not_configured:'Access is not configured yet. Contact the person who invited you.',
    service_unavailable:'Service temporarily unavailable. Try again later.', download_unavailable:'The file is temporarily unavailable. Try again later.', origin_rejected:'Refresh this page and try again.'
  }
};
let language = 'ru', theme = 'dark', mode = 'login', user = null, busy = false, message = '', messageKind = '';
try { language = localStorage.getItem('aura.website.language') === 'en' ? 'en' : 'ru'; theme = localStorage.getItem('aura.website.theme') === 'light' ? 'light' : 'dark'; } catch {}
if (new URLSearchParams(location.search).get('lang') === 'en') language = 'en';
function status(code = '', kind = '') { message = code; messageKind = kind; $('status').textContent = text[language][code] || ''; $('status').dataset.kind = kind; }
function render() {
  const t = text[language];
  document.documentElement.lang = language;
  document.documentElement.dataset.theme = theme;
  document.title = language === 'ru' ? 'Aura.dev — личный кабинет' : 'Aura.dev — account';
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0e0e11' : '#f6f4f3';
  document.querySelectorAll('[data-text]').forEach(node => { node.textContent = t[node.dataset.text] || ''; });
  $('theme').textContent = theme === 'dark' ? t.light : t.dark;
  $('language').textContent = language === 'ru' ? 'EN' : 'RU';
  $('language').setAttribute('aria-label', language === 'ru' ? 'Switch to English' : 'Переключить на русский');
  $('tabs').setAttribute('aria-label', t.authLabel);
  $('login-tab').setAttribute('aria-pressed', String(mode === 'login'));
  $('register-tab').setAttribute('aria-pressed', String(mode === 'register'));
  $('invite-field').hidden = mode !== 'register';
  $('invite').required = mode === 'register';
  $('password').autocomplete = mode === 'register' ? 'new-password' : 'current-password';
  $('submit').textContent = busy ? t.working : mode === 'register' ? t.create : t.signIn;
  $('reveal').textContent = $('password').type === 'password' ? t.show : t.hide;
  $('reveal').setAttribute('aria-pressed', String($('password').type === 'text'));
  $('account-title').textContent = user ? t.cabinetTitle : t.title;
  $('intro').textContent = user ? t.cabinetIntro : t.intro;
  $('auth').hidden = !!user;
  $('cabinet').hidden = !user;
  $('cabinet-title').textContent = user?.username || '';
  document.querySelectorAll('form input, #submit, #login-tab, #register-tab, #download, #logout').forEach(control => { control.disabled = busy; });
  status(message, messageKind);
}
async function api(path, payload) {
  const response = await fetch(`/api/${path}`, { method: payload === undefined ? 'GET' : 'POST', credentials:'same-origin', cache:'no-store', redirect:'error', headers:payload === undefined ? {} : {'Content-Type':'application/json'}, body:payload === undefined ? undefined : JSON.stringify(payload), signal:AbortSignal.timeout(20000) });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.error && text.en[detail.error] ? detail.error : 'service_unavailable');
  }
  return response;
}
function fail(error) {
  const code = error instanceof Error && text.en[error.message] ? error.message : 'service_unavailable';
  if (code === 'unauthorized') { user = null; $('password').value = ''; $('invite').value = ''; }
  status(code, 'error');
}
function switchMode(next) { if (busy) return; mode = next; $('password').value = ''; $('password').type = 'password'; $('invite').value = ''; status(); render(); }
$('login-tab').addEventListener('click', () => switchMode('login'));
$('register-tab').addEventListener('click', () => switchMode('register'));
$('reveal').addEventListener('click', () => { $('password').type = $('password').type === 'password' ? 'text' : 'password'; render(); });
$('language').addEventListener('click', () => { language = language === 'ru' ? 'en' : 'ru'; try { localStorage.setItem('aura.website.language', language); } catch {} render(); });
$('theme').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('aura.website.theme', theme); } catch {} render(); });
$('auth-form').addEventListener('submit', async event => {
  event.preventDefault(); if (busy) return;
  const payload = { username:$('username').value.trim(), password:$('password').value, ...(mode === 'register' ? {invite:$('invite').value.trim()} : {}) };
  busy = true; status('working'); render();
  try { user = (await (await api(mode, payload)).json()).user; $('auth-form').reset(); $('password').type = 'password'; status(); }
  catch (error) { fail(error); }
  finally { busy = false; render(); }
});
$('logout').addEventListener('click', async () => {
  if (busy) return; busy = true; render();
  try { await api('logout', {}); user = null; $('auth-form').reset(); status(); }
  catch (error) { fail(error); }
  finally { busy = false; render(); }
});
$('download').addEventListener('click', async () => {
  if (busy) return; busy = true; status('downloading'); render();
  try {
    const response = await api('download');
    if (!response.headers.get('Content-Type')?.includes('application/octet-stream')) throw new Error('download_unavailable');
    const blob = await response.blob();
    if (blob.size < 2) throw new Error('download_unavailable');
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), { href:url, download:'AuraDev.Loader.exe' });
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status('downloaded');
  } catch (error) { fail(error); }
  finally { busy = false; render(); }
});
async function start() {
  busy = true; status('checking'); render();
  try { user = (await (await api('me')).json()).user; status(); }
  catch (error) { if (error instanceof Error && error.message === 'unauthorized') status(); else fail(error); }
  finally { busy = false; render(); }
}
start();
