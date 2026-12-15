const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const NEWS = [
  {
    id: 1,
    title: 'Манифест делает сайт устанавливаемым',
    category: 'Manifest',
    summary: 'name, short_name, start_url, display: standalone и две иконки 192 и 512 — минимум, который Chromium проверяет перед установкой.'
  },
  {
    id: 2,
    title: 'Service Worker живёт отдельно от страницы',
    category: 'Service Worker',
    summary: 'Скрипт sw.js работает в своём потоке, перехватывает запросы внутри scope и не запускается по протоколу file://.'
  },
  {
    id: 3,
    title: 'App Shell кладётся в кэш на install',
    category: 'App Shell',
    summary: 'HTML, CSS, JS и иконки сохраняются до первого офлайна, поэтому оболочка открывается без сети.'
  },
  {
    id: 4,
    title: 'activate чистит старые имена кэшей',
    category: 'Версии',
    summary: 'После смены CACHE_VERSION в Cache Storage остаётся только новая пара static-* и runtime-*.'
  },
  {
    id: 5,
    title: 'Новости читаются Network-First',
    category: 'Network-First',
    summary: 'Пока сеть есть, serverTime в этом блоке совпадает с часами сервера. Без сети отдаётся последняя сохранённая копия.'
  },
  {
    id: 6,
    title: 'Справочник обновляется в фоне',
    category: 'SWR',
    summary: 'Советы ниже приходят с задержкой 700 мс, но повторный запрос Stale-While-Revalidate не ждёт сеть.'
  },
  {
    id: 7,
    title: 'Неизвестный маршрут в офлайне',
    category: 'Offline',
    summary: 'Если навигация не удалась и страницы нет в кэше, Service Worker отдаёт offline.html вместо ошибки браузера.'
  }
];

const TIPS = [
  {
    id: 1,
    title: 'sw.js только в корне',
    summary: 'Файл в public/js/ ограничит scope префиксом /js/, и запросы к / и /api/ останутся без перехвата.'
  },
  {
    id: 2,
    title: 'Тело ответа одноразовое',
    summary: 'В cache.put передавайте response.clone(), а исходный Response возвращайте странице.'
  },
  {
    id: 3,
    title: 'В кэш попадает только response.ok',
    summary: 'Ответы 404 и 500 нельзя сохранять: иначе приложение будет раз за разом читать сломанную копию.'
  },
  {
    id: 4,
    title: 'Cache API принимает только GET',
    summary: 'POST, PUT, DELETE и адреса chrome-extension:// в обработчике fetch нужно пропускать.'
  },
  {
    id: 5,
    title: 'Фоновое обновление держит waitUntil',
    summary: 'Иначе браузер остановит Service Worker сразу после ответа из кэша, и новая запись не успеет записаться.'
  }
];

app.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const site = req.get('Sec-Fetch-Site');
  if (site && site !== 'same-origin' && site !== 'none') {
    res.status(403).json({ error: 'cross-site request refused' });
    return;
  }
  if (!site) {
    const origin = req.get('Origin');
    if (!origin || origin === 'null') {
      res.status(403).json({ error: 'cross-site request refused' });
      return;
    }
  }
  next();
});

app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders(res, filePath) {
    if (filePath.endsWith('.webmanifest')) {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    }
  }
}));

app.get('/api/news', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({
    serverTime: new Date().toISOString(),
    items: NEWS
  });
});

app.get('/api/tips', (req, res) => {
  setTimeout(() => {
    res.set('Cache-Control', 'no-store');
    res.json({
      updatedAt: new Date().toISOString(),
      items: TIPS
    });
  }, 700);
});

app.listen(PORT, HOST, () => {
  console.log(`DevPulse: http://localhost:${PORT}`);
});
