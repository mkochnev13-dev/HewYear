function isHolidayAvailable() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('test') === '1') return true;
  const now = new Date();
  return (now.getMonth() === 11 && now.getDate() === 31) || (now.getMonth() === 0 && now.getDate() === 1);
}

function updateHolidayButtonsState() {
  const oBtn = document.querySelector('.btn-oracle');
  const cBtn = document.querySelector('.btn-challenge');
  if (!oBtn || !cBtn) return;

  if (!isHolidayAvailable()) {
    oBtn.classList.add('locked-btn');
    cBtn.classList.add('locked-btn');
    oBtn.innerText = '🔒 Предсказание (31 дек)';
    cBtn.innerText = '🔒 Задание (31 дек)';
  } else {
    oBtn.classList.remove('locked-btn');
    cBtn.classList.remove('locked-btn');
    oBtn.innerText = '🔮 Предсказание на 2027';
    cBtn.innerText = '🎲 Задание';
  }
}

function showLockedMessage() {
  const box = document.getElementById('resultBox');
  box.classList.remove('oracle-mode');
  document.getElementById('cardBadge').innerText = '⏳ Ещё рано!';
  document.getElementById('cardText').innerText = 'Предсказания и задания откроются 31 декабря. Пока наряди ёлку и слепи снеговика!';
  if (typeof playBell === 'function') playBell(523.25);
}

const predictions = [
  "в 2027 году твоя зарплата вырастет быстрее, чем цены на мандарины в декабре!",
  "готовь чемоданы: весной тебя ждёт спонтанная поездка, которая станет лучшим событием года.",
  "в наступающем году ты наконец-то выспишься и закроешь все задачи на раз-два!",
  "Огненная Коза обещает денежную удачу уже в первые три месяца 2027 года.",
  "в 2027 году ты освоишь новое крутое хобби и станешь звездой любой компании.",
  "звёзды говорят: все твои смелые идеи в этом году сработают с первой попытки!",
  "тебя ждёт год приятных сюрпризов, вкусной еды без лишних калорий и верных друзей."
];

const challenges = [
  "📸 Сделайте общее селфи, где все держат мандарины вместо глаз.",
  "🏆 Назовите главное событие этого года за 10 секунд.",
  "🎶 Спойте всей компанией первую строчку любой новогодней песни.",
  "🕵️ Найдите в комнате предмет красного цвета быстрее всех!",
  "🥂 Придумайте тост со словом «синхрофазотрон».",
  "📱 Покажите самую смешную фотку из галереи за этот год.",
  "🥶 Изобразите без слов новогодний фильм, а остальные пусть угадают."
];

window.askOracle = function() {
  if (!isHolidayAvailable()) return showLockedMessage();
  const name = document.getElementById('guestName').value.trim();
  const box = document.getElementById('resultBox');
  box.classList.add('oracle-mode');
  document.getElementById('cardBadge').innerText = "🔮 Оракул 2027 года";
  document.getElementById('cardText').innerText = (name ? name + ", " : "Счастливчик, ") + predictions[Math.floor(Math.random() * predictions.length)];
  if (typeof playBell === 'function') playBell(783.99);
};

window.showChallenge = function() {
  if (!isHolidayAvailable()) return showLockedMessage();
  const box = document.getElementById('resultBox');
  box.classList.remove('oracle-mode');
  document.getElementById('cardBadge').innerText = "🎲 Быстрое задание";
  document.getElementById('cardText').innerText = challenges[Math.floor(Math.random() * challenges.length)];
};

// --- ЁЛКА ---
let selectedEmoji = '🔴';
document.querySelectorAll('.ornament-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ornament-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedEmoji = btn.dataset.emoji;
  });
});

let savedOrnaments = [];
try { savedOrnaments = JSON.parse(localStorage.getItem('ny_tree_2027') || '[]'); } catch (e) {}

function renderOrnaments() {
  const layer = document.getElementById('ornamentsLayer');
  if (!layer) return;
  layer.innerHTML = '';
  savedOrnaments.forEach((item, idx) => {
    const el = document.createElement('div');
    el.className = 'placed-ornament';
    el.style.left = item.x + 'px';
    el.style.top = item.y + 'px';
    el.innerHTML = `<span>${item.emoji}</span>` + (item.name ? `<span class="tag">${item.name}</span>` : '');
    el.onclick = (e) => {
      e.stopPropagation();
      savedOrnaments.splice(idx, 1);
      saveTree();
    };
    layer.appendChild(el);
  });
}

function saveTree() {
  try { localStorage.setItem('ny_tree_2027', JSON.stringify(savedOrnaments)); } catch (e) {}
  renderOrnaments();
}

const treeStage = document.getElementById('treeStage');
if (treeStage) {
  treeStage.onclick = (e) => {
    const r = treeStage.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (y < 25 || y > 275) return;
    const name = document.getElementById('guestName').value.trim().slice(0, 12);
    savedOrnaments.push({ x, y, emoji: selectedEmoji, name });
    if (typeof playBell === 'function') playBell(880);
    saveTree();
  };
}

window.clearTree = function() {
  savedOrnaments = [];
  saveTree();
};

let treeLightsOn = true;
window.toggleTreeLights = function() {
  treeLightsOn = !treeLightsOn;
  document.getElementById('treeLightsGroup').classList.toggle('lit', treeLightsOn);
  document.getElementById('treeStar').classList.toggle('lit', treeLightsOn);
  document.getElementById('treeLightsBtn').innerText = treeLightsOn ? '✨ Огни: Вкл' : '✨ Огни: Выкл';
  if (treeLightsOn && typeof playBell === 'function') playBell(1046.50);
};

renderOrnaments();

// --- СНЕГОВИК ---
const hats = [
  `<polygon points="110,62 150,62 144,30 116,30" fill="#64748b" stroke="#334155" stroke-width="2"/><path d="M113,42 Q130,22 147,42" fill="none" stroke="#94a3b8" stroke-width="2"/>`,
  `<path d="M104,63 Q130,15 162,48 L150,63 Z" fill="#ef4444"/><rect x="102" y="57" width="56" height="9" rx="4" fill="#fff"/><circle cx="164" cy="49" r="6" fill="#fff"/>`,
  `<rect x="98" y="58" width="64" height="6" rx="3" fill="#1e293b"/><rect x="111" y="26" width="38" height="33" rx="2" fill="#1e293b"/><rect x="111" y="51" width="38" height="6" fill="#ef4444"/>`,
  `<path d="M101,82 A29,29 0 0,1 159,82" fill="none" stroke="#38bdf8" stroke-width="5"/><circle cx="101" cy="83" r="8" fill="#f43f5e"/><circle cx="159" cy="83" r="8" fill="#f43f5e"/>`
];

const scarves = [
  `<rect x="104" y="106" width="52" height="11" rx="5" fill="#ef4444"/><rect x="136" y="114" width="12" height="34" rx="4" fill="#dc2626"/>`,
  `<rect x="104" y="106" width="52" height="11" rx="5" fill="#2563eb"/><rect x="136" y="114" width="12" height="34" rx="4" fill="#1d4ed8"/><rect x="136" y="136" width="12" height="5" fill="#ffd700"/>`,
  `<rect x="104" y="106" width="52" height="11" rx="5" fill="#10b981"/><rect x="112" y="114" width="12" height="34" rx="4" fill="#059669"/>`,
  `<polygon points="130,111 118,104 118,118" fill="#a855f7"/><polygon points="130,111 142,104 142,118" fill="#a855f7"/><circle cx="130" cy="111" r="3" fill="#ffd700"/>`
];

const faces = [
  `<polygon points="130,82 130,89 154,86" fill="#f97316"/><path d="M119,93 Q130,102 141,93" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>`,
  `<circle cx="113" cy="87" r="4" fill="#fda4af"/><circle cx="147" cy="87" r="4" fill="#fda4af"/><polygon points="130,82 130,89 152,85" fill="#f97316"/><path d="M118,92 Q130,105 142,92 Z" fill="#ef4444"/>`,
  `<rect x="110" y="72" width="17" height="10" rx="2" fill="#0f172a"/><rect x="133" y="72" width="17" height="10" rx="2" fill="#0f172a"/><line x1="127" y1="76" x2="133" y2="76" stroke="#0f172a" stroke-width="2"/><polygon points="130,83 130,89 152,86" fill="#f97316"/><path d="M121,95 Q130,99 139,94" fill="none" stroke="#0f172a" stroke-width="2.5"/>`
];

let sm = { hat: 0, scarf: 0, face: 0, name: "Снежок" };
try {
  const s = JSON.parse(localStorage.getItem('ny_snowman_2027'));
  if (s && typeof s.hat === 'number') sm = s;
} catch (e) {}

function renderSnowman() {
  const h = document.getElementById('snowmanHat');
  const s = document.getElementById('snowmanScarf');
  const f = document.getElementById('snowmanFace');
  const n = document.getElementById('snowmanNameDisplay');
  if (!h || !s || !f || !n) return;
  h.innerHTML = hats[sm.hat % hats.length];
  s.innerHTML = scarves[sm.scarf % scarves.length];
  f.innerHTML = faces[sm.face % faces.length];
  n.innerText = `⛄ ${sm.name}`;
  try { localStorage.setItem('ny_snowman_2027', JSON.stringify(sm)); } catch (e) {}
}

window.nextSnowmanPart = function(part) {
  if (part === 'hat') sm.hat = (sm.hat + 1) % hats.length;
  if (part === 'scarf') sm.scarf = (sm.scarf + 1) % scarves.length;
  if (part === 'face') sm.face = (sm.face + 1) % faces.length;
  renderSnowman();
  if (typeof playBell === 'function') playBell(987.77);
};

window.renameSnowman = function() {
  const val = document.getElementById('guestName').value.trim();
  const res = prompt('Как назовём снеговика?', val || sm.name);
  if (res && res.trim()) {
    sm.name = res.trim().slice(0, 18);
    renderSnowman();
    if (typeof playBell === 'function') playBell(1046.50);
  }
};

renderSnowman();
