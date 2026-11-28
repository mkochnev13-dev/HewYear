const BIN_ID = "6b0b18db75de94618d323137";
const API_KEY = "$2a$10$Cru3JlLjNvz/criuEjTsAeT/wmHXUmAmOoyE/Y/nQQsK/zAIjZYhC";
const JSONBIN_URL = `https://jsonbin.io{BIN_ID}`;

window.sharedData = {
  ornaments: [],
  lightsOn: true,
  snowman: { hat: 0, scarf: 0, face: 0, name: "Снежок", updatedBy: "" },
  lastAction: "✨ Нарядите ёлку или снеговика — это увидят все гости!",
  history: [],
  messages: []
};

try {
  const localCache = JSON.parse(localStorage.getItem('ny_workshop_backup'));
  if (localCache && typeof localCache === 'object') {
    window.sharedData = { ...window.sharedData, ...localCache };
  }
} catch (e) {}

let isSyncing = false;
let lastPushTime = 0;
let seenMessagesCount = (window.sharedData.messages || []).length;

// Помощник для запросов с жёстким таймаутом 3 секунды (чтобы ничего не зависало)
async function fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

window.getTimeStr = function() {
  const now = new Date();
  return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
};

window.toggleLogMobile = function() {
  const logEl = document.getElementById('activityLog');
  const iconEl = document.getElementById('logToggleIcon');
  if (!logEl) return;
  logEl.classList.toggle('expanded');
  if (iconEl) iconEl.innerText = logEl.classList.contains('expanded') ? '▲' : '▼';
};

window.addLogEntry = function(text) {
  if (!Array.isArray(window.sharedData.history)) window.sharedData.history = [];
  window.sharedData.history.unshift({ time: getTimeStr(), text });
  if (window.sharedData.history.length > 15) window.sharedData.history.pop();
  window.sharedData.lastAction = text;
};

window.renderActivityLog = function() {
  const listEl = document.getElementById('activityList');
  if (!listEl) return;

  if (!window.sharedData.history || window.sharedData.history.length === 0) {
    listEl.innerHTML = '<li class="log-empty">Пока тихо... Украсьте ёлку или снеговика!</li>';
    return;
  }

  listEl.innerHTML = window.sharedData.history.map(entry =>
    `<li class="log-item"><span class="log-time">${entry.time}</span>${entry.text}</li>`
  ).join('');
};

window.renderChat = function() {
  const box = document.getElementById('chatMessages');
  const badge = document.getElementById('chatBadge');
  const chatPanel = document.getElementById('tabChat');
  if (!box) return;

  const msgs = window.sharedData.messages || [];
  const isChatOpen = chatPanel && chatPanel.classList.contains('active');

  if (isChatOpen) {
    seenMessagesCount = msgs.length;
    if (badge) badge.classList.remove('visible');
  } else if (msgs.length > seenMessagesCount && badge) {
    badge.innerText = `+${msgs.length - seenMessagesCount}`;
    badge.classList.add('visible');
  }

  if (msgs.length === 0) {
    box.innerHTML = '<div class="chat-empty">Напишите первое поздравление в общий чат! 🥂</div>';
    return;
  }

  const currentAuthor = getGuestName(false);
  const wasAtBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;

  box.innerHTML = msgs.map(m => {
    const isMine = m.author === currentAuthor;
    const safeText = String(m.text).replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeAuthor = String(m.author).replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `
      <div class="msg-bubble ${isMine ? 'msg-mine' : 'msg-other'}">
        <div class="msg-meta">
          <span>${isMine ? 'Вы' : safeAuthor}</span>
          <span class="msg-time">${m.time}</span>
        </div>
        <div>${safeText}</div>
      </div>
    `;
  }).join('');

  if (wasAtBottom || isChatOpen) {
    box.scrollTop = box.scrollHeight;
  }
};

window.markChatAsRead = function() {
  seenMessagesCount = (window.sharedData.messages || []).length;
  const badge = document.getElementById('chatBadge');
  if (badge) badge.classList.remove('visible');
  const box = document.getElementById('chatMessages');
  if (box) box.scrollTop = box.scrollHeight;
};

window.sendChatMessage = function(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('chatInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  pushMessageToChat(text);
  input.value = '';
};

window.sendQuickSticker = function(stickerText) {
  pushMessageToChat(stickerText);
};

function pushMessageToChat(text) {
  if (!Array.isArray(window.sharedData.messages)) window.sharedData.messages = [];
  window.sharedData.messages.push({
    author: getGuestName(false),
    text: text.slice(0, 180),
    time: getTimeStr()
  });

  if (window.sharedData.messages.length > 40) {
    window.sharedData.messages = window.sharedData.messages.slice(-40);
  }

  seenMessagesCount = window.sharedData.messages.length;
  if (typeof playBell === 'function') playBell(987.77);
  pushSharedData();
}

window.setFeedStatus = function(text) {
  const feedEl = document.getElementById('liveFeed');
  if (feedEl) feedEl.innerText = text;
};

window.pushSharedData = async function() {
  lastPushTime = Date.now();
  try { localStorage.setItem('ny_workshop_backup', JSON.stringify(window.sharedData)); } catch (e) {}
  if (typeof renderWorkshop === 'function') renderWorkshop();

  if (!API_KEY || API_KEY.includes("ВСТАВЬТЕ")) return;

  isSyncing = true;
  try {
    const res = await fetchWithTimeout(JSONBIN_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Master-Key': API_KEY.trim() },
      body: JSON.stringify(window.sharedData)
    }, 3500);
    if (!res.ok) setFeedStatus(`⚠️ Ошибка облака (код ${res.status})`);
  } catch (e) {
    setFeedStatus(window.sharedData.lastAction + " (💾 Локально)");
  } finally {
    isSyncing = false;
  }
};

window.fetchSharedData = async function() {
  if (isSyncing || Date.now() - lastPushTime < 5000) return;
  if (!API_KEY || API_KEY.includes("ВСТАВЬТЕ")) return;

  try {
    const res = await fetchWithTimeout(`${JSONBIN_URL}/latest`, {
      headers: { 'X-Master-Key': API_KEY.trim() }
    }, 3000);
    if (!res.ok) return;
    const json = await res.json();
    const data = json.record;
    if (data && typeof data === 'object') {
      window.sharedData.ornaments = data.ornaments || [];
      window.sharedData.lightsOn = data.lightsOn !== undefined ? data.lightsOn : true;
      window.sharedData.snowman = data.snowman || window.sharedData.snowman;
      window.sharedData.lastAction = data.lastAction || window.sharedData.lastAction;
      window.sharedData.history = data.history || window.sharedData.history || [];
      window.sharedData.messages = data.messages || window.sharedData.messages || [];
      try { localStorage.setItem('ny_workshop_backup', JSON.stringify(window.sharedData)); } catch (e) {}
      if (typeof renderWorkshop === 'function') renderWorkshop();
    }
  } catch (e) {}
};
