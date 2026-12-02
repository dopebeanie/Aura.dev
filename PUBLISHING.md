# Aura.dev: публикация исправленного сайта и кабинета

Подготовлено 2 декабря 2026 года для **dopebeanie/Aura.dev** и адреса **https://dopebeanie.github.io/Aura.dev/**.

## Что исправлено и что нужно подключить

Причина текущей поломки: опубликованный HTML запрашивает `/assets/...` и `/media/...`, хотя файлы находятся в `/Aura.dev/assets/...` и `/Aura.dev/media/...`. Браузер получает 404 для CSS, JavaScript, шрифта и изображений. В новой сборке пути начинаются с `/Aura.dev/`; добавлен `.nojekyll`, исправлены canonical/locale-ссылки и поддержка точки в имени базового пути.

Реализованы отдельный кабинет RU/EN, две темы, регистрация по одноразовому инвайту, вход, выход, сессии, блокировка перебора, отключение аккаунтов и скачивание настоящего EXE после серверной проверки. GitHub Pages размещает витрину; Cloudflare Workers выполняет авторизацию и выдаёт файл, D1 хранит записи.

**Публикация не выполнена автоматически:** в рабочей среде нет авторизованного GitHub/Cloudflare и не создана удалённая D1. Локальные тесты не означают, что сервис уже доступен в интернете. Шаги ниже завершают подключение в твоих аккаунтах. До настройки адреса кабинета витрина честно показывает, что он ещё не подключён.

Веб-аккаунт открывает скачивание. **Данные веб-аккаунта пока не работают для входа в лоадер 1.1.2:** ему отдельно нужен ранее настроенный локальный `account.dat` исходного Windows-пользователя. Если нужна единая авторизация сайта и лоадера, это следующая задача по нативному клиенту и серверной проверке; скрытого обхода или встроенного общего пароля нет.

## 1. Где лежат готовые файлы

В каталоге `artifacts/website/delivery-.../`:

```text
github-pages/           ← ТОЛЬКО содержимое этой папки публикуется на Pages
  index.html
  .nojekyll
  account-config.json
  assets/, media/, en/, docs/, licenses/
source/
  website/              ← редактируемые исходники сайта и lockfile
  account-service/      ← сервер, кабинет, миграции, тесты и инструменты
  content/              ← проверенные материалы для самостоятельной пересборки
private-loader/         ← EXE/readme/лицензия: не публиковать в GitHub
Connect-Account.ps1
Publish-Pages.ps1
DEPLOY-RU.md
manifest.json
```

Далее `$kit` — полный путь именно к `delivery-...`. ZIP, если используешь архив, сначала распакуй. Загрузка ZIP в корень репозитория не разворачивает содержащийся в нём сайт.

```powershell
$kit = 'E:\Opencode Projects\AuraDev\artifacts\website\delivery-20261202-invite-v1'
```

Установи Node.js **22.12 или новее** и Git for Windows; после установки открой новый PowerShell:

```powershell
node --version
npm --version
git --version
```

Если PowerShell запрещает `npm.ps1`, используй `npm.cmd` вместо `npm`, `npx.cmd` вместо `npx`. Разрешать выполнение всех системных скриптов не требуется.

## 2. Разверни кабинет в Cloudflare

Создай свой Cloudflare-аккаунт, если его ещё нет. Сайт Pages остаётся на прежнем адресе; переносить домен или покупать домен для первого запуска не требуется — адрес кабинета выдаст Cloudflare.

**О тарифе:** Workers Free ограничивает CPU одним запросом 10 мс. Проверка пароля в этой реализации может превысить лимит, поэтому для production может понадобиться Workers Paid. Проверяй тариф и лимиты перед включением; платный тариф автоматически не активируется. Не уменьшай стойкость проверки пароля ради квоты. Актуальные условия: https://developers.cloudflare.com/workers/platform/limits/.

В полном исходном проекте каталог сервера — `E:\Opencode Projects\AuraDev\account-service`. Для автономного комплекта:

```powershell
Set-Location "$kit\source\website"
npm ci
npm run build

Set-Location "$kit\source\account-service"
npm ci
node scripts/prepare.mjs ../../private-loader/AuraDev.Loader.exe
npm test
npx wrangler login
```

`prepare.mjs` проверит SHA-256 EXE и подготовит закрытые ресурсы. Окно браузера от Wrangler используй для входа в **свой** Cloudflare-аккаунт. Серверные секреты не присылай в чат и не сохраняй в публичном репозитории.

Создай базу:

```powershell
npx wrangler d1 create aura-dev-accounts
```

Команда выдаст `database_id`. В `source/account-service/wrangler.jsonc` замени:

```json
"database_id": "00000000-0000-0000-0000-000000000000"
```

на реальный идентификатор. Сохрани имя binding **DB** и остальные настройки assets без изменений. Особенно важны `run_worker_first: true`, `html_handling: "none"` и `preview_urls: false`: они сохраняют серверную проверку перед выдачей файлов и правильную загрузку кабинета.

Примени миграцию и опубликуй:

```powershell
npm run db:remote
npm run deploy
```

База должна создаваться один раз; миграции можно применять повторно через штатный инструмент. `npm run deploy` проверит состав ресурсов, базу и хеш лоадера до загрузки. Он выведет настоящий HTTPS-адрес Worker — сохрани его. Не выдумывай адрес по примеру.

Создай длинный случайный секрет:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
npx wrangler secret put AUTH_PEPPER
```

Во второй команде вставь полученную строку. Сохрани её в менеджере паролей: она понадобится для восстановления данных/смены пароля оператором. Локальная `.dev.vars` служит только разработке и сама не переносится в production. Без `AUTH_PEPPER` сервис намеренно отвечает `not_configured`; после его добавления вход начинает работать. Не меняй секрет произвольно после создания аккаунтов.

Открой **реальный адрес Worker + `/account/`**. Регистрация должна открываться в кабинете на Worker, а не в форме на GitHub Pages. Там доступны логин, пароль и invite-код, темы и RU/EN.

Проверь реальную маршрутизацию файлов (команда ничего не меняет в базе):

```powershell
node scripts/smoke-deployed.mjs 'https://АДРЕС_ИЗ_CLOUDFLARE/'
```

## 3. Выпусти первый одноразовый инвайт

Из `source/account-service`:

```powershell
npm run invite -- --remote --days 7
```

Команда выдаст случайный код вида `AURA-...`. Код действует семь дней и создаёт один аккаунт. Для нового приглашённого запускай команду снова. Список кодов не встроен в сайт. Исходники или просмотр Network не раскрывают другие действующие приглашения.

Для проверки создай себе аккаунт через вкладку «По приглашению», войди и нажми «Скачать лоадер». Проверь скачанный файл:

```powershell
Get-FileHash "$env:USERPROFILE\Downloads\AuraDev.Loader.exe" -Algorithm SHA256
```

Ожидается:

```text
C0704AC653945BABC6BCC380C795E8E1080BA4B91F81EDDEAB759F53A0D1AE45
```

Повторная регистрация по использованному коду должна отклоняться. Без входа `/api/download` возвращает 401, прямой `/payload/AuraDev.Loader.exe` — 404. После выхода загрузка также блокируется.

Управление доступом:

```powershell
npm run disable -- --remote --username USER_LOGIN
npm run enable -- --remote --username USER_LOGIN
```

`--remote` означает настоящую базу; `--local` — отдельную локальную. Не используй локальный инвайт на опубликованном сайте. Восстановление/удаление аккаунтов и технические ограничения описаны в `source/account-service/README.md`.

## 4. Подключи кабинет к витрине

Подставь **реальный адрес**, выданный Cloudflare, с окончанием `/account/`:

```powershell
& "$kit\Connect-Account.ps1" -AccountUrl 'https://АДРЕС_ИЗ_CLOUDFLARE/account/'
```

Если выполнение локального скрипта блокируется политикой, запусти отдельный процесс:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$kit\Connect-Account.ps1" -AccountUrl 'https://АДРЕС_ИЗ_CLOUDFLARE/account/'
```

Скрипт меняет только `github-pages/account-config.json`. Пересобирать все изображения и JavaScript для смены адреса не нужно. В этом файле нет секретов. После публикации шапка и раздел «Твой доступ» начнут вести к кабинету.

Если публикуешь исправленную витрину раньше кабинета, этот шаг пропусти: сайт заработает, а сообщение о неподключённом кабинете останется до настройки. Не подставляй тестовый или выдуманный адрес.

## 5. Опубликуй в СУЩЕСТВУЮЩИЙ репозиторий без лимита 100 файлов

Ограничение **100 файлов за одну операцию** относится к веб-форме Upload files. Оно не ограничивает обычный `git push`. Источник: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository.

У тебя репозиторий уже существует, поэтому **клонируй его**, чтобы сохранить историю и лицензию. Не создавай поверх него независимую историю и не используй force push.

Автоматизированный вариант, из любой папки:

```powershell
& "$kit\Publish-Pages.ps1" -CloneDirectory 'E:\Opencode Projects\Aura.dev-publish' -Push
```

Он клонирует `https://github.com/dopebeanie/Aura.dev.git`, проверит чистоту рабочей папки и адрес origin, скопирует только публичную сборку, создаст коммит и отправит его в `main`. Существующие посторонние файлы, LICENSE и история сохраняются. Папка с незакоммиченными изменениями намеренно не перезаписывается. Устаревшие ассеты старой сборки могут остаться, но новая страница на них не ссылается.

При первом запуске Git попросит авторизацию: войди в аккаунт с правом записи в **dopebeanie/Aura.dev**. Если не настроен автор коммитов, укажи своё имя и e-mail в этом клоне через `git config user.name` и `git config user.email`, затем выполни обычные `git commit`/`git push` для уже подготовленных изменений. Не используй чужое имя.

Для предварительного просмотра изменений убери `-Push`; скрипт только скопирует и подготовит файлы. После просмотра из папки клона:

```powershell
git diff --cached --stat
git commit -m "Fix Aura.dev Pages and add invite access"
git push origin main
```

Ручной вариант:

```powershell
git clone https://github.com/dopebeanie/Aura.dev.git 'E:\Opencode Projects\Aura.dev-publish'
Set-Location 'E:\Opencode Projects\Aura.dev-publish'
Get-ChildItem -LiteralPath "$kit\github-pages" -Force | ForEach-Object {
    Copy-Item -LiteralPath $_.FullName -Destination (Get-Location).Path -Recurse -Force
}
git add .
git diff --cached --stat
git commit -m "Fix Aura.dev Pages and add invite access"
git push origin main
```

Если удобнее GitHub Desktop: File → Clone repository → URL указанного репозитория; скопируй туда **содержимое `github-pages`**, Commit to main → Push origin. Это тоже Git, поэтому загружать файлы сотнями через браузер не требуется.

**Не загружай** `private-loader`, `private-assets`, `.dev.vars`, `node_modules`, `.wrangler`, локальные базы, инвайты, пароли и целиком весь исходный AuraDev. В Pages EXE отсутствует специально: иначе его можно скачать в обход кабинета. Ограничение размера одного файла через обычный Git — отдельный вопрос; этот публичный комплект крупных бинарников не содержит.

## 6. Проверь настройки GitHub Pages

Репозиторий → Settings → Pages:

```text
Source: Deploy from a branch
Branch: main
Folder: / (root)
```

Если у тебя выбран GitHub Actions, переключи на вариант выше для готовой статической сборки. Результат публикации проверь в Actions/Pages и затем на https://dopebeanie.github.io/Aura.dev/. Обнови страницу без кеша.

В корне репозитория должны лежать **сам `index.html` и `.nojekyll`**, а не дополнительная вложенная папка `github-pages`. CSS/JS/media обязаны запрашиваться с `/Aura.dev/`. Открывай также `/Aura.dev/en/`, переключай тему, поиск и галерею.

## 7. Если что-то не работает

| Симптом | Проверка |
|---|---|
| Белая страница или текст без оформления | Network: нет ли запросов `/assets/` вместо `/Aura.dev/assets/`? Публикуй новую сборку целиком, включая `assets/`, `media/` и `.nojekyll`. |
| 404 на главной | `index.html` в корне main, Pages смотрит на main/root. |
| Кабинет ещё не подключён | Открой `/Aura.dev/account-config.json`: там должен быть реальный HTTPS URL `/account/`, не `null`. Выполни Connect-Account и опубликуй изменённый файл. |
| not_configured | Проверь Worker secret `AUTH_PEPPER` и binding DB. |
| service_unavailable | Убедись, что миграция применена к **remote**, database_id правильный; проверь `npx wrangler tail` и лимит CPU/тариф. Не публикуй логи с данными пользователей. |
| Ошибка 1102 | Превышен лимит CPU Cloudflare: проверь тариф. Не ослабляй хеширование паролей. |
| Инвайт не принимается | Он выдан с --remote, не использован, не отозван и не истёк? Логин латиницей/цифрами/_; пароль 12–128 символов. |
| Загрузка 503 | Повтори prepare и deploy, проверь наличие точного EXE в private-assets/payload. Не загружай его в Pages как обход. |
| Скачивание прошло, логин лоадера не подходит | Веб-аккаунт и локальный вход лоадера 1.1.2 пока разные; см. начало инструкции. |
| Git push rejected | Войди с правом записи, подтяни изменения обычным pull, проверь защиту ветки. Не используй force push. |

## 8. Обновление сайта

Редактируемая версия — `source/website`; `npm ci`, затем `npm run build`. Копируй содержимое `dist` в новый комплект Pages. Сохрани настроенный `account-config.json` либо повторно выполни Connect-Account. Обычный git push обновляет сайт целиком без браузерного лимита 100 файлов.

Исходники C++, игровые хуки, SA-MP/RakNet, CLEO и native DLL/ASI этой задачей не менялись. После получения EXE авторизованный пользователь может скопировать его: закрытая загрузка не является защитой от последующего распространения или извлечения DLL.

Официальные источники: [Vite: GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages), [GitHub: ограничения Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [GitHub: публикация из ветки](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [Cloudflare: Worker перед assets](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/), [D1](https://developers.cloudflare.com/d1/get-started/), [секреты](https://developers.cloudflare.com/workers/configuration/secrets/).
