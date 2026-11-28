const BIN_ID = "6b0b18db75de94618d323137";
const API_KEY = "$2a$10$Cru3JlLjNvz/criuEjTsAeT/wmHXUmAmOoyE/Y/nQQsK/zAIjZYhC";
const JSONBIN_URL = `https://jsonbin.io{BIN_ID}`;

let selectedEmoji = '🔴';
document.querySelectorAll('.ornament-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ornament-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedEmoji = btn.dataset.emoji;
  });
});

window.toggleLogMobile = function() {
  const logEl = document.getElementById('activityLog');
  const iconEl = document.getElementById('logToggleIcon');
  if (!logEl) return;
  logEl.classList.toggle('expanded');
  if (iconEl) iconEl.innerText = logEl.classList.contains('expanded') ? '▲' : '▼';
};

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

let sharedData = {
  ornaments: [],
  lightsOn: true,
  snowman: { hat: 0, scarf: 0, face: 0, name: "Снежок", updatedBy: "" },
  lastAction: "✨ Нарядите ёлку или снеговика — это увидят все гости!",
  history: []
};

try {
  const localCache = JSON.parse(localStorage.getItem('ny_workshop_backup'));
  if (localCache && Array.isArray(localCache.ornaments)) sharedData = { ...sharedData, ...localCache };
} catch (e) {}

let isSyncing = false;
let lastPushTime = 0;

function addLogEntry(text) {
  const now = new Date();
  const timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  if (!Array.isArray(sharedData.history)) sharedData.history = [];
  sharedData.history.unshift({ time: timeStr, text });
  if (sharedData.history.length > 15) sharedData.history.pop();
  sharedData.lastAction = text;
}

function renderActivityLog() {
  const listEl = document.getElementById('activityList');
  if (!listEl) return;

  if (!sharedData.history || sharedData.history.length === 0) {
    listEl.innerHTML = '<li class="log-empty">Пока тихо... Украсьте ёлку или снеговика!</li>';
    return;
  }

  listEl.innerHTML = sharedData.history.map(entry =>
    `<li class="log-item"><span class="log-time">${entry.time}</span>${entry.text}</li>`
  ).join('');
}

function setFeedStatus(text) {
  const feedEl = document.getElementById('liveFeed');
  if (feedEl) feedEl.innerText = text;
}

function renderWorkshop() {
  const layer = document.getElementById('ornamentsLayer');
  if (layer) {
    layer.innerHTML = '';
    (sharedData.ornaments || []).forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = 'placed-ornament';
      el.style.left = item.x + 'px';
      el.style.top = item.y + 'px';
      el.innerHTML = `<span>${item.emoji}</span><span class="tag">${item.name || 'Гость'}</span>`;
      el.onclick = (e) => {
        e.stopPropagation();
        sharedData.ornaments.splice(idx, 1);
        addLogEntry(`🧹 ${getGuestName(false)} снял(а) ${item.emoji}`);
        pushSharedData();
      };
      layer.appendChild(el);
    });
  }

  const lightsGroup = document.getElementById('treeLightsGroup');
  const star = document.getElementById('treeStar');
  const lightsBtn = document.getElementById('treeLightsBtn');
  if (lightsGroup && star && lightsBtn) {
    lightsGroup.classList.toggle('lit', sharedData.lightsOn);
    star.classList.toggle('lit', sharedData.lightsOn);
    lightsBtn.innerText = sharedData.lightsOn ? '✨ Огни: Вкл' : '✨ Огни: Выкл';
  }

  const sm = sharedData.snowman || { hat: 0, scarf: 0, face: 0, name: "Снежок" };
  const hEl = document.getElementById('snowmanHat');
  const sEl = document.getElementById('snowmanScarf');
  const fEl = document.getElementById('snowmanFace');
  const nEl = document.getElementById('snowmanNameDisplay');
  if (hEl && sEl && fEl && nEl) {
    hEl.innerHTML = hats[sm.hat % hats.length];
    sEl.innerHTML = scarves[sm.scarf % scarves.length];
    fEl.innerHTML = faces[sm.face % faces.length];
    nEl.innerText = `⛄ ${sm.name}`;
  }

  if (sm.updatedBy) {
    const authEl = document.getElementById('snowmanAuthor');
    if (authEl) authEl.innerText = `Последним наряжал(а): ${sm.updatedBy}`;
  }

  setFeedStatus(sharedData.lastAction);
  renderActivityLog();
}

async function pushSharedData() {
  lastPushTime = Date.now();
  try { localStorage.setItem('ny_workshop_backup', JSON.stringify(sharedData)); } catch (e) {}
  renderWorkshop();

  if (!API_KEY || API_KEY.includes("ВСТАВЬТЕ")) return;

  isSyncing = true;
  try {
    const res = await fetch(JSONBIN_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Master-Key': API_KEY.trim() },
      body: JSON.stringify(sharedData)
    });
    if (!res.ok) setFeedStatus(`⚠️ Ошибка облака (код ${res.status}). Проверьте API_KEY!`);
  } catch (e) {
    setFeedStatus(sharedData.lastAction + " (💾 Локально)");
  } finally {
    isSyncing = false;
  }
}

async function fetchSharedData() {
  if (isSyncing || Date.now() - lastPushTime < 5000) return;
  if (!API_KEY || API_KEY.includes("ВСТАВЬТЕ")) return;

  try {
    const res = await fetch(`${JSONBIN_URL}/latest`, { headers: { 'X-Master-Key': API_KEY.trim() } });
    if (!res.ok) return;
    const json = await res.json();
    const data = json.record;
    if (data && (Array.isArray(data.ornaments) || data.snowman)) {
      sharedData.ornaments = data.ornaments || [];
      sharedData.lightsOn = data.lightsOn !== undefined ? data.lightsOn : true;
      sharedData.snowman = data.snowman || sharedData.snowman;
      sharedData.lastAction = data.lastAction || sharedData.lastAction;
      sharedData.history = data.history || sharedData.history || [];
      try { localStorage.setItem('ny_workshop_backup', JSON.stringify(sharedData)); } catch (e) {}
      renderWorkshop();
    }
  } catch (e) {}
}

const treeStage = document.getElementById('treeStage');
if (treeStage) {
  treeStage.onclick = (e) => {
    const r = treeStage.getBoundingClientRect();
    const x = Math.round(e.clientX - r.left);
    const y = Math.round(e.clientY - r.top);
    if (y < 25 || y > 275) return;

    sharedData.ornaments.push({ x, y, emoji: selectedEmoji, name: getGuestName(true) });
    addLogEntry(`🎄 ${getGuestName(false)} повесил(а) ${selectedEmoji} на ёлку`);
    if (typeof playBell === 'function') playBell(880);
    pushSharedData();
  };
}

window.clearTree = function() {
  sharedData.ornaments = [];
  addLogEntry(`🧹 ${getGuestName(false)} очистил(а) ёлку`);
  pushSharedData();
};

window.toggleTreeLights = function() {
  sharedData.lightsOn = !sharedData.lightsOn;
  addLogEntry(sharedData.lightsOn
    ? `✨ ${getGuestName(false)} зажёг(ла) огни на ёлке`
    : `🌑 ${getGuestName(false)} выключил(а) огни на ёлке`);
  if (sharedData.lightsOn && typeof playBell === 'function') playBell(1046.50);
  pushSharedData();
};

window.nextSnowmanPart = function(part) {
  const partNames = { hat: 'шапку', scarf: 'шарф', face: 'лицо' };
  if (part === 'hat') sharedData.snowman.hat = (sharedData.snowman.hat + 1) % hats.length;
  if (part === 'scarf') sharedData.snowman.scarf = (sharedData.snowman.scarf + 1) % scarves.length;
  if (part === 'face') sharedData.snowman.face = (sharedData.snowman.face + 1) % faces.length;
  sharedData.snowman.updatedBy = getGuestName(false);
  addLogEntry(`⛄ ${getGuestName(false)} поменял(а) ${partNames[part]} снеговику`);
  if (typeof playBell === 'function') playBell(987.77);
  pushSharedData();
};

window.renameSnowman = function() {
  const res = prompt('Как назовём общего снеговика?', sharedData.snowman.name);
  if (res && res.trim()) {
    sharedData.snowman.name = res.trim().slice(0, 18);
    sharedData.snowman.updatedBy = getGuestName(false);
    addLogEntry(`✏️ ${getGuestName(false)} назвал(а) снеговика «${sharedData.snowman.name}»`);
    if (typeof playBell === 'function') playBell(1046.50);
    pushSharedData();
  }
};

renderWorkshop();
fetchSharedData();
setInterval(fetchSharedData, 5000);
