# DevPulse — практическая работа №4.6

Устанавливаемое PWA «Технический дайджест»: веб-манифест, Service Worker и три стратегии кэширования в одном приложении.

- **Cache-First** — CSS, JS, иконки, шрифты и манифест (`static-v1`).
- **Network-First** — `GET /api/news`. В ответе есть `serverTime`. Если сети и кэша нет, Service Worker возвращает JSON `503`.
- **Stale-While-Revalidate** — `GET /api/tips`. Сервер отвечает с задержкой 700 мс; повторный запрос сразу берёт прошлый `updatedAt` из `runtime-v1` и обновляет кэш в фоне через `event.waitUntil`.
- Навигация: сеть, затем кэш, иначе `offline.html`.

## Запуск

Нужны Node.js 18+ и npm.

```bash
npm install
npm start
```

Сервер слушает порт `3000` (или `PORT` из окружения) и раздаёт `public/` плюс два JSON-эндпоинта. Для разработки с перезапуском: `npm run dev`.

Откройте http://localhost:3000 в Chrome или Edge. Не открывайте `index.html` через `file://`: Service Worker в этом случае не зарегистрируется.

## Что проверить

1. **Application → Manifest** — имя DevPulse, иконки 192 и 512, без ошибок установки. Кнопка «Установить приложение» появляется после `beforeinstallprompt`.
2. **Application → Service Workers и Cache Storage** — активный `/sw.js`, кэш `static-v1`. После первого открытия новостей и советов появляется `runtime-v1`.
3. Смените в `public/sw.js` константу `CACHE_VERSION` с `'v1'` на `'v2'`, обновите страницу. `static-v1` удаляется на `activate`, остаётся `static-v2`.
4. **Обновить данные** — у новостей `serverTime` меняется сразу (Network-First). У советов первое повторное нажатие ещё показывает прежнее `updatedAt` (ответ из кэша без паузы 700 мс), следующее — уже время фонового обновления.
5. **Network → Offline**, затем F5 на главной: статус «Вы офлайн», новости и советы из кэша, в Network ответы `(from ServiceWorker)`. Адрес http://localhost:3000/unknown-page открывает `offline.html`. Кнопка «Попробовать снова» перезагружает страницу.

`sw.js` лежит в корне `public/`, поэтому scope — весь сайт.

В `docs/` лежат снимки проверки: манифест и иконки, активный Service Worker, кэши `static-v1` и `runtime-v1`, главная страница в режиме Offline и `offline.html` на неизвестном адресе.
