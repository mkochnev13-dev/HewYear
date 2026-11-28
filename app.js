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

// --- КОНСТРУКТОР СНЕГОВИКА ---
const snowmanHats = [
  // 0: Классическое ведро
  `<polygon points="110,62 150,62 144,30 116,30" fill="#64748b" stroke="#334155" stroke-width="2"/>
   <path d="M113,42 Q130,22 147,42" fill="none" stroke="#94a3b8" stroke-width="2"/>`,
  // 1: Колпак Санты
  `<path d="M104,63 Q130,15 162,48 L150,63 Z" fill="#ef4444"/>
   <rect x="102" y="57" width="56" height="9" rx="4" fill="#ffffff"/>
   <circle cx="164" cy="49" r="6" fill="#ffffff"/>`,
  // 2: Чёрный цилиндр с красной лентой
  `<rect x="98" y="58" width="64" height="6" rx="3" fill="#1e293b"/>
   <rect x="111" y="26" width="38" height="33" rx="2" fill="#1e293b"/>
   <rect x="111" y="51" width="38" height="6" fill="#ef4444"/>`,
  // 3: Зимние наушники
  `<path d="M101,82 A29,29 0 0,1 159,82" fill="none" stroke="#38bdf8" stroke-width="5"/>
   <circle cx="101" cy="83" r="8" fill="#f43f5e"/>
   <circle cx="159" cy="83" r="8" fill="#f43f5e"/>`
];

const snowmanScarves = [
  // 0: Красный шарф
  `<rect x="104" y="106" width="52" height="11" rx="5" fill="#ef4444"/>
   <rect x="136" y="114" width="12" height="34" rx="4" fill="#dc2626"/>`,
  // 1: Сине-золотой шарф
  `<rect x="104" y="106" width="52" height="11" rx="5" fill="#2563eb"/>
   <rect x="136" y="114" width="12" height="34" rx="4" fill="#1d4ed8"/>
   <rect x="136" y="136" width="12" height="5" fill="#ffd700"/>`,
  // 2: Изумрудный шарф
  `<rect x="104" y="106" width="52" height="11" rx="5" fill="#10b981"/>
   <rect x="112" y="114" width="12" height="34" rx="4" fill="#059669"/>`,
  // 3: Без шарфа (галстук-бабочка)
  `<polygon points="130,111 118,104 118,118" fill="#a855f7"/>
   <polygon points="130,111 142,104 142,118" fill="#a855f7"/>
   <circle cx="130" cy="111" r="3" fill="#ffd700"/>`
];

const snowmanFaces = [
  // 0: Классическая морковка и улыбка
  `<polygon points="130,82 130,89 154,86" fill="#f97316"/>
   <path d="M119,93 Q130,102 141,93" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>`,
  // 1: Широкая радостная улыбка и румянец
  `<circle cx="113" cy="87" r="4" fill="#fda4af" opacity="0.8"/>
   <circle cx="147" cy="87" r="4" fill="#fda4af" opacity="0.8"/>
   <polygon points="130,82 130,89 152,85" fill="#f97316"/>
   <path d="M118,92 Q130,105 142,92 Z" fill="#ef4444"/>`,
  // 2: Крутой снеговик в тёмных очках
  `<rect x="110" y="72" width="17" height="10" rx="2" fill="#0f172a"/>
   <rect x="133" y="72" width="17" height="10" rx="2" fill="#0f172a"/>
   <line x1="127" y1="76" x2="133" y2="76" stroke="#0f172a" stroke-width="2"/>
   <polygon points="130,83 130,89 152,86" fill="#f97316"/>
   <path d="M121,95 Q130,99 139,94" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>`
];

let snowmanState = JSON.parse(localStorage.getItem('ny_snowman_2027') || '{"hat":0,"scarf":0,"face":0,"name":"Снежок"}');

function renderSnowman() {
  document.getElementById('snowmanHat').innerHTML = snowmanHats[snowmanState.hat];
  document.getElementById('snowmanScarf').innerHTML = snowmanScarves[snowmanState.scarf];
  document.getElementById('snowmanFace').innerHTML = snowmanFaces[snowmanState.face];
  document.getElementById('snowmanNameDisplay').innerText = `⛄ ${snowmanState.name}`;
  localStorage.setItem('ny_snowman_2027', JSON.stringify(snowmanState));
}

function nextSnowmanPart(part) {
  if (part === 'hat') snowmanState.hat = (snowmanState.hat + 1) % snowmanHats.length;
  if (part === 'scarf') snowmanState.scarf = (snowmanState.scarf + 1) % snowmanScarves.length;
  if (part === 'face') snowmanState.face = (snowmanState.face + 1) % snowmanFaces.length;

  renderSnowman();
  if (typeof playBell === 'function') playBell(987.77);
}

function renameSnowman() {
  const newName = prompt('Как назовём семейного снеговика?', snowmanState.name);
  if (newName && newName.trim()) {
    snowmanState.name = newName.trim().slice(0, 18);
    renderSnowman();
    if (typeof playBell === 'function') playBell(1046.50);
  }
}

renderSnowman();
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
