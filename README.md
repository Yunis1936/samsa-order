# insta-samsa

Сайт заказа самсы. Код хранится в приватном [репозитории GitHub](https://github.com/Yunis1936/samsa-order), сайт опубликован в [ChatGPT Sites](https://samsa-u-doma-order.ymamedov.chatgpt.site/).

## Первый запуск

Прими приглашение в GitHub, склонируй репозиторий и открой его корень в Codex. Codex читает [AGENTS.md](AGENTS.md) при старте. Можно начать с запроса "Подними проект и проверь локальный заказ".

Нужны Git, Node.js 22.13+ и npm. Для Windows используй WSL2, так как npm-скрипты задают переменные окружения в синтаксисе POSIX.

```bash
git clone https://github.com/Yunis1936/samsa-order.git
cd samsa-order
npm ci
npm test
```

Если Git еще не авторизован для приватного репозитория, войди через `gh auth login --hostname github.com --web` и склонируй через `gh repo clone Yunis1936/samsa-order`. `npm test` собирает сайт и проверяет рендер и контракт формы.

## Локальный заказ

Для первого прогона используй чистый клон без других файлов `.env*` и `.dev.vars*`. Такие файлы могут перекрыть настройки заглушки. Для проверки правок в уже настроенном проекте используй изолированную копию с этими правками и локальными настройками.

В первом терминале из корня проекта запусти заглушку:

```bash
node examples/local-orders/mock-orders.mjs
```

Во втором терминале подготовь настройки и запусти сайт:

```bash
(test -e .env.local || cp -n examples/local-orders/local.env.example .env.local) &&
  cmp .env.local examples/local-orders/local.env.example &&
  git check-ignore .env.local &&
  (
    unset GOOGLE_ORDERS_WEBHOOK_URL GOOGLE_ORDERS_WEBHOOK_SECRET
    unset CLOUDFLARE_ENV CLOUDFLARE_INCLUDE_PROCESS_ENV CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV
    npm run dev -- --port 4173
  )
```

Команда сохраняет существующий `.env.local` и запускает сайт только при его совпадении с примером. После правок локальных переменных перезапусти dev-сервер.

1. Открой [http://localhost:4173/](http://localhost:4173/), добавь одну самсу в корзину.
2. Укажи имя "ТЕСТ" и фамилию "Локальный", отправь заказ. Страница должна показать подтверждение, очистить корзину и поля.
3. Проверь терминал заглушки и выполни `curl -fsS http://127.0.0.1:8788/health`. После одного заказа на только что запущенной заглушке ожидается `{"receivedOrders":1}`.

Заглушка слушает только `127.0.0.1` и хранит счетчик в памяти. Без локальных переменных страница откроется, а отправка вернет HTTP 503. Если локальный запуск в песочнице падает с `EPERM` на порту 9229 или на loopback, разреши локальные порты или запусти серверы во внешнем терминале.

## Устройство проекта

- `app/page.tsx`, `app/globals.css` и `public/` содержат меню, корзину, форму и оформление.
- `app/api/orders/route.ts` принимает `POST /api/orders`, проверяет заказ и вызывает Google Apps Script. Скрипт пишет во вкладку "Заказы" в [Google Sheets](https://docs.google.com/spreadsheets/d/1T5HLdoSol5iFLEJcw2qx_5R6CzV8y2qwVyqz8k4oa08/edit?gid=1488496470#gid=1488496470). Для локальной проверки хватает заглушки.
- `worker/index.ts`, `vite.config.ts` и `.openai/hosting.json` задают Worker и сборку для Sites. Локальная база и миграции для сайта не нужны.
- `GOOGLE_ORDERS_WEBHOOK_URL` и `GOOGLE_ORDERS_WEBHOOK_SECRET` задаются на сервере отдельно для каждого окружения. В репозитории есть только локальный пример.

После ревью изменения попадают в `main`. Публикацию на текущий сайт сопровождающий выполняет отдельно через Sites по согласованному SHA.
