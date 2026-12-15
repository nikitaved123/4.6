const networkStatus = document.getElementById('network-status');
const swStatus = document.getElementById('sw-status');
const installBtn = document.getElementById('install-btn');
const refreshBtn = document.getElementById('refresh-btn');
const newsList = document.getElementById('news-list');
const tipsList = document.getElementById('tips-list');
const newsTime = document.getElementById('news-time');
const tipsTime = document.getElementById('tips-time');
const newsMessage = document.getElementById('news-message');
const tipsMessage = document.getElementById('tips-message');

let deferredPrompt = null;

function renderNetworkStatus() {
  const online = navigator.onLine;
  networkStatus.textContent = online ? 'Онлайн' : 'Вы офлайн';
  networkStatus.classList.toggle('is-online', online);
  networkStatus.classList.toggle('is-offline', !online);
}

function showMessage(node, text) {
  node.hidden = !text;
  node.textContent = text || '';
}

function formatServerTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const local = date.toLocaleString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  return `${local} (${iso})`;
}

function renderNews(items) {
  newsList.replaceChildren();
  items.forEach((item) => {
    const li = document.createElement('li');
    const category = document.createElement('p');
    category.className = 'category';
    category.textContent = item.category;

    const title = document.createElement('h3');
    title.textContent = item.title;

    const summary = document.createElement('p');
    summary.textContent = item.summary;

    li.append(category, title, summary);
    newsList.append(li);
  });
}

function renderTips(items) {
  tipsList.replaceChildren();
  items.forEach((item) => {
    const li = document.createElement('li');
    const title = document.createElement('h3');
    title.textContent = item.title;
    const summary = document.createElement('p');
    summary.textContent = item.summary;
    li.append(title, summary);
    tipsList.append(li);
  });
}

async function loadNews() {
  showMessage(newsMessage, 'Загрузка новостей…');
  try {
    const response = await fetch('/api/news');
    const data = await response.json();
    if (!response.ok || data.offline) {
      renderNews([]);
      newsTime.textContent = '—';
      showMessage(newsMessage, 'Нет сохранённой копии новостей.');
      return;
    }
    renderNews(Array.isArray(data.items) ? data.items : []);
    newsTime.textContent = formatServerTime(data.serverTime);
    newsTime.dateTime = data.serverTime || '';
    showMessage(newsMessage, '');
  } catch (err) {
    renderNews([]);
    newsTime.textContent = '—';
    showMessage(newsMessage, 'Не удалось загрузить новости.');
    console.error(err);
  }
}

async function loadTips() {
  showMessage(tipsMessage, 'Загрузка советов…');
  try {
    const response = await fetch('/api/tips');
    const data = await response.json();
    if (!response.ok || data.offline) {
      renderTips([]);
      tipsTime.textContent = '—';
      showMessage(tipsMessage, 'Нет сохранённой копии советов.');
      return;
    }
    renderTips(Array.isArray(data.items) ? data.items : []);
    tipsTime.textContent = formatServerTime(data.updatedAt);
    tipsTime.dateTime = data.updatedAt || '';
    showMessage(tipsMessage, '');
  } catch (err) {
    renderTips([]);
    tipsTime.textContent = '—';
    showMessage(tipsMessage, 'Не удалось загрузить советы.');
    console.error(err);
  }
}

function loadAll() {
  return Promise.all([loadNews(), loadTips()]);
}

function waitForController() {
  if (navigator.serviceWorker.controller) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, 4000);
    navigator.serviceWorker.addEventListener('controllerchange', done, { once: true });
    if (navigator.serviceWorker.controller) done();
  });
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    swStatus.textContent = 'Service Worker в этом браузере недоступен.';
    return;
  }

  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    await waitForController();
    const state = reg.active ? 'активен' : 'зарегистрирован';
    swStatus.textContent = `Service Worker ${state}, scope: ${reg.scope}`;
    console.log('SW зарегистрирован, scope:', reg.scope);
  } catch (err) {
    swStatus.textContent = 'Ошибка регистрации Service Worker.';
    console.error('Ошибка регистрации SW:', err);
  }
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event;
  installBtn.hidden = false;
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  installBtn.hidden = true;
});

refreshBtn.addEventListener('click', async () => {
  refreshBtn.disabled = true;
  try {
    await loadAll();
  } finally {
    refreshBtn.disabled = false;
  }
});

window.addEventListener('online', renderNetworkStatus);
window.addEventListener('offline', renderNetworkStatus);
renderNetworkStatus();

window.addEventListener('load', async () => {
  await registerServiceWorker();
  await loadAll();
});
