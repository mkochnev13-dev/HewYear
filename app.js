// --- 1. ПРОВЕРКА ДАТЫ (ДОСТУП ТОЛЬКО 31 ДЕКАБРЯ, 1 ЯНВАРЯ ИЛИ ПО ?test=1) ---
function isHolidayAvailable() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('test') === '1') {
    return true;
  }

  const now = new Date();
  const month = now.getMonth(); // 11 — декабрь, 0 — январь
  const day = now.getDate();

  return (month === 11 && day === 31) || (month === 0 && day === 1);
}

function updateHolidayButtonsState() {
  const oracleBtn = document.querySelector('.btn-oracle');
  const challengeBtn = document.querySelector('.btn-challenge');
  if (!oracleBtn || !challengeBtn) return;

  const available = isHolidayAvailable();

  if (!available) {
    oracleBtn.classList.add('locked-btn');
    challengeBtn.classList.add('locked-btn');
    oracleBtn.innerText = '🔒 Предсказание (31 дек)';
    challengeBtn.innerText = '🔒 Задание (31 дек)';
  } else {
    oracleBtn.classList.remove('locked-btn');
    challengeBtn.classList.remove('locked-btn');
    oracleBtn.innerText = '🔮 Предсказание на 2027';
    challengeBtn.innerText = '🎲 Задание';
  }
}

function showLockedMessage() {
  const box = document.getElementById('resultBox');
  const badge = document.getElementById('cardBadge');
  const text = document.getElementById('cardText');

  box.classList.remove('oracle-mode');
  badge.innerText = '⏳ Ещё рано!';
  text.innerText = 'Предсказания и задания откроются ровно 31 декабря. А пока можно нарядить ёлку и поиграть на гирлянде!';
  if (typeof playBell === 'function') playBell(523.25);
}

// --- ОРАКУЛ И ЗАДАНИЯ ---
const predictions = [
  "в 2027 году твоя зарплата вырастет быстрее, чем цены на мандарины в декабре!",
  "готовь чемоданы: весной тебя ждёт спонтанная поездка, которая станет лучшим воспоминанием года.",
  "в наступающем году ты наконец-то выспишься и закроешь все старые задачи на раз-два!",
  "Огненная Коза обещает тебе неожиданную денежную удачу уже в первые три месяца 2027 года.",
  "в 2027 году ты освоишь новое крутое хобби и станешь звездой любой компании.",
  "звёзды говорят: все твои смелые идеи в этом году сработают с первой попытки!",
  "тебя ждёт год приятных сюрпризов, вкусной еды без лишних калорий и верных друзей рядом.",
  "в 2027 году ты случайно окажешься в нужное время в нужном месте — не упусти этот шанс!"
];

const challenges = [
  "📸 Сделайте общее селфи, где все держат мандарины вместо глаз.",
  "🏆 Назовите главное событие или достижение этого года за 10 секунд.",
  "🎶 Спойте всей компанией первую строчку любой новогодней песни.",
  "🕵️ Найдите в комнате предмет красного цвета быстрее всех!",
  "🥂 Придумайте самый необычный тост, используя слово «синхрофазотрон».",
  "📱 Покажите самую смешную фотку из своей галереи за этот год.",
  "🥶 Изобразите без слов любой новогодний фильм, а остальные пусть угадают."
];

function askOracle() {
  if (!isHolidayAvailable()) {
    showLockedMessage();
    return;
  }

  const nameInput = document.getElementById('guestName').value.trim();
  const box = document.getElementById('resultBox');
  const badge = document.getElementById('cardBadge');
  const text = document.getElementById('cardText');

  const randomPred = predictions[Math.floor(Math.random() * predictions.length)];
  const prefix = nameInput ? `${nameInput}, ` : "Счастливчик, ";

  box.classList.add('oracle-mode');
  badge.innerText = "🔮 Оракул 2027 года";
  text.innerText = prefix + randomPred;
  if (typeof playBell === 'function') playBell(783.99);
}

function showChallenge() {
  if (!isHolidayAvailable()) {
    showLockedMessage();
    return;
  }

  const box = document.getElementById('resultBox');
  const badge = document.getElementById('cardBadge');
  const text = document.getElementById('cardText');

  const randomChal = challenges[Math.floor(Math.random() * challenges.length)];

  box.classList.remove('oracle-mode');
  badge.innerText = "🎲 Быстрое задание";
  text.innerText = randomChal;
}

// --- 2. ИНТЕРАКТИВНАЯ ЁЛКА ---
let selectedEmoji = '🔴';
const ornamentButtons = document.querySelectorAll('.ornament-btn');
const treeStage = document.getElementById('treeStage');
const ornamentsLayer = document.getElementById('ornamentsLayer');

ornamentButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    ornamentButtons.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedEmoji = btn.dataset.emoji;
  });
});

let savedOrnaments = JSON.parse(localStorage.getItem('ny_tree_2027') || '[]');

function renderOrnaments() {
  ornamentsLayer.innerHTML = '';
  savedOrnaments.forEach((item, index) => {
    const el = document.createElement('div');
    el.className = 'placed-ornament';
    el.style.left = `${item.x}px`;
    el.style.top = `${item.y}px`;
    el.innerHTML = `<span>${item.emoji}</span>` + (item.name ? `<span class="tag">${item.name}</span>` : '');

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      savedOrnaments.splice(index, 1);
      saveAndRenderTree();
    });

    ornamentsLayer.appendChild(el);
  });
}

function saveAndRenderTree() {
  localStorage.setItem('ny_tree_2027', JSON.stringify(savedOrnaments));
  renderOrnaments();
}

treeStage.addEventListener('click', (e) => {
  const rect = treeStage.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  if (y < 25 || y > 275) return;

  const guestName = document.getElementById('guestName').value.trim().slice(0, 12);
  savedOrnaments.push({ x, y, emoji: selectedEmoji, name: guestName });
  if (typeof playBell === 'function') playBell(880);
  saveAndRenderTree();
});

function clearTree() {
  savedOrnaments = [];
  saveAndRenderTree();
}

let treeLightsOn = true;

function toggleTreeLights() {
  treeLightsOn = !treeLightsOn;
  const lights = document.getElementById('treeLightsGroup');
  const star = document.getElementById('treeStar');
  const btn = document.getElementById('treeLightsBtn');

  if (treeLightsOn) {
    lights.classList.add('lit');
    star.classList.add('lit');
    btn.innerText = '✨ Огни: Вкл';
    if (typeof playBell === 'function') playBell(1046.50);
  } else {
    lights.classList.remove('lit');
    star.classList.remove('lit');
    btn.innerText = '✨ Огни: Выкл';
  }
}

renderOrnaments();

// --- 3. ТАЙМЕР И СМЕНА НОВОГОДНИХ ЕДИНИЦ ---
let celebrated = false;
let statMode = 0; // Индекс текущего режима отображения
let lastDiffMs = 0;

const funStatEl = document.getElementById('funStat');

function renderFunStat(diff) {
  if (diff <= 0) {
    funStatEl.innerText = "🥂 Ура! Праздник наступил!";
    return;
  }

  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const totalMinutes = Math.floor(diff / (1000 * 60));

  const modes = [
    () => {
      const mandarins = totalHours * 2;
      return `🍊 Это ~${mandarins.toLocaleString('ru-RU')} мандаринов до боя курантов ↻`;
    },
    () => {
      const movies = Math.max(1, Math.floor(totalHours / 3));
      return `📺 Это ${movies.toLocaleString('ru-RU')} просмотров «Иронии судьбы» подряд ↻`;
    },
    () => {
      const olivie = Math.max(1, Math.floor(totalHours / 6));
      return `🥗 Это примерно ${olivie.toLocaleString('ru-RU')} тазиков оливье ↻`;
    },
    () => {
      const sparklers = Math.floor(totalMinutes / 2);
      return `✨ Можно зажечь ${sparklers.toLocaleString('ru-RU')} бенгальских огней подряд ↻`;
    },
    () => {
      const sleepNights = Math.max(1, Math.floor(totalHours / 8));
      return `😴 Осталось всего ${sleepNights} полноценных ночей сна до 2027 года ↻`;
    }
  ];

  funStatEl.innerText = modes[statMode]();
}

// Переключение по клику на плашку
funStatEl.addEventListener('click', () => {
  statMode = (statMode + 1) % 5;
  renderFunStat(lastDiffMs);
  if (typeof playBell === 'function') playBell(659.25);
});

function updateTimer() {
  const now = new Date();
  const nextYear = now.getFullYear() + 1;
  const isJanFirst = now.getMonth() === 0 && now.getDate() === 1;
  
  updateHolidayButtonsState();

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

  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / 1000 / 60) % 60);
  const s = Math.floor((diff / 1000) % 60);

  document.getElementById('title').innerText = `До Нового ${nextYear} года осталось`;
  document.getElementById('days').innerText = String(d).padStart(2, '0');
  document.getElementById('hours').innerText = String(h).padStart(2, '0');
  document.getElementById('minutes').innerText = String(m).padStart(2, '0');
  document.getElementById('seconds').innerText = String(s).padStart(2, '0');

  renderFunStat(diff);
}

updateTimer();
setInterval(updateTimer, 1000);
