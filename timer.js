let celebrated = false;
let statMode = 0;
let lastDiffMs = 0;
const funStatEl = document.getElementById('funStat');

function renderFunStat(diff) {
  if (!funStatEl) return;
  if (diff <= 0) {
    funStatEl.innerText = "🥂 Ура! Праздник наступил!";
    return;
  }

  const h = Math.floor(diff / (1000 * 60 * 60));
  const m = Math.floor(diff / (1000 * 60));

  const modes = [
    () => `🍊 Это ~${(h * 2).toLocaleString('ru-RU')} мандаринов до боя курантов ↻`,
    () => `📺 Это ${Math.max(1, Math.floor(h / 3)).toLocaleString('ru-RU')} просмотров «Иронии судьбы» подряд ↻`,
    () => `🥗 Это примерно ${Math.max(1, Math.floor(h / 6)).toLocaleString('ru-RU')} тазиков оливье ↻`,
    () => `✨ Можно зажечь ${Math.floor(m / 2).toLocaleString('ru-RU')} бенгальских огней подряд ↻`,
    () => `😴 Осталось всего ${Math.max(1, Math.floor(h / 8))} полноценных ночей сна до 2027 года ↻`
  ];

  funStatEl.innerText = modes[statMode]();
}

if (funStatEl) {
  funStatEl.onclick = () => {
    statMode = (statMode + 1) % 5;
    renderFunStat(lastDiffMs);
    if (typeof playBell === 'function') playBell(659.25);
  };
}

function updateTimer() {
  const now = new Date();
  const nextYear = now.getFullYear() + 1;
  const isJanFirst = now.getMonth() === 0 && now.getDate() === 1;

  if (typeof updateHolidayButtonsState === 'function') {
    updateHolidayButtonsState();
  }

  if (isJanFirst) {
    document.getElementById('title').innerText = `С Новым ${now.getFullYear()} годом! 🎄`;
    document.getElementById('days').innerText = "00";
    document.getElementById('hours').innerText = "00";
    document.getElementById('minutes').innerText = "00";
    document.getElementById('seconds').innerText = "00";
    lastDiffMs = 0;
    renderFunStat(0);
    if (!celebrated && typeof launchFireworks === 'function') {
      launchFireworks();
      celebrated = true;
    }
    return;
  }

  const target = new Date(`January 1, ${nextYear} 00:00:00`);
  const diff = target - now;
  lastDiffMs = diff;

  document.getElementById('title').innerText = `До Нового ${nextYear} года осталось`;
  document.getElementById('days').innerText = String(Math.floor(diff / 86400000)).padStart(2, '0');
  document.getElementById('hours').innerText = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
  document.getElementById('minutes').innerText = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
  document.getElementById('seconds').innerText = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');

  renderFunStat(diff);
}

updateTimer();
setInterval(updateTimer, 1000);
