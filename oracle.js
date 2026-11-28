window.switchTab = function(tabName) {
  document.getElementById('tabMain').classList.toggle('active', tabName === 'main');
  document.getElementById('tabWorkshop').classList.toggle('active', tabName === 'workshop');
  document.getElementById('tabChat').classList.toggle('active', tabName === 'chat');

  document.getElementById('tabBtnMain').classList.toggle('active', tabName === 'main');
  document.getElementById('tabBtnWorkshop').classList.toggle('active', tabName === 'workshop');
  document.getElementById('tabBtnChat').classList.toggle('active', tabName === 'chat');

  if (tabName === 'chat' && typeof markChatAsRead === 'function') {
    markChatAsRead();
  }
  if (typeof playBell === 'function') playBell(659.25);
};


function initGuestAuth() {
  const savedFirst = localStorage.getItem('ny_first_name') || '';
  const savedLast = localStorage.getItem('ny_last_name') || '';
  if (!savedFirst) {
    document.getElementById('authOverlay').classList.add('visible');
  } else {
    updateGuestBadge(savedFirst, savedLast);
  }
}

function updateGuestBadge(first, last) {
  const badge = document.getElementById('guestBadge');
  if (!badge) return;
  const fullName = last ? `${first} ${last}` : first;
  badge.innerHTML = `👤 ${fullName} <span class="edit-hint">✏️</span>`;
}

window.openRegistration = function() {
  document.getElementById('regFirstName').value = localStorage.getItem('ny_first_name') || '';
  document.getElementById('regLastName').value = localStorage.getItem('ny_last_name') || '';
  document.getElementById('authOverlay').classList.add('visible');
};

window.submitRegistration = function() {
  const firstInput = document.getElementById('regFirstName');
  const lastInput = document.getElementById('regLastName');
  const first = firstInput.value.trim();
  const last = lastInput.value.trim();

  if (!first) {
    firstInput.style.borderColor = '#ff4757';
    firstInput.focus();
    return;
  }

  localStorage.setItem('ny_first_name', first);
  localStorage.setItem('ny_last_name', last);
  updateGuestBadge(first, last);
  document.getElementById('authOverlay').classList.remove('visible');
  if (typeof playBell === 'function') playBell(880);
};

window.getGuestName = function(shortMode = false) {
  const first = localStorage.getItem('ny_first_name') || '';
  const last = localStorage.getItem('ny_last_name') || '';
  if (!first) return 'Гость';
  if (shortMode && last) return `${first} ${last}.`;
  return last ? `${first} ${last}` : first;
};

initGuestAuth();

window.isHolidayAvailable = function() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('test') === '1') return true;
  const now = new Date();
  return (now.getMonth() === 11 && now.getDate() === 31) || (now.getMonth() === 0 && now.getDate() === 1);
};

window.updateHolidayButtonsState = function() {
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
};

function showLockedMessage() {
  const box = document.getElementById('resultBox');
  box.classList.remove('oracle-mode');
  document.getElementById('cardBadge').innerText = '⏳ Ещё рано!';
  document.getElementById('cardText').innerText = 'Предсказания и задания откроются 31 декабря. Пока наряди общую ёлку во второй вкладке!';
  if (typeof playBell === 'function') playBell(523.25);
}

const predictions = [
  "в 2027 году твоя зарплата вырастет быстрее, чем цены на мандарины в декабре!",
  "готовь чемоданы: весной тебя ждёт спонтанная поездка, которая станет лучшим событием года.",
  "в наступающем году ты наконец-то выспишься и закроешь все задачи на раз-два!",
  "Огненная Коза обещает денежную удачу уже в первые три месяца 2027 года.",
  "в 2027 году ты освоишь новое крутое хобби и станешь звездой любой компании.",
  "звёзды говорят: все твои смелые идеи в этом году сработают с первой попытки!"
];

const challenges = [
  "📸 Сделайте общее селфи, где все держат мандарины вместо глаз.",
  "🏆 Назовите главное событие этого года за 10 секунд.",
  "🎶 Спойте всей компанией первую строчку любой новогодней песни.",
  "🕵️ Найдите в комнате предмет красного цвета быстрее всех!",
  "🥂 Придумайте тост со словом «синхрофазотрон».",
  "📱 Покажите самую смешную фотку из галереи за этот год."
];

window.askOracle = function() {
  if (!isHolidayAvailable()) return showLockedMessage();
  const name = getGuestName(false);
  const box = document.getElementById('resultBox');
  box.classList.add('oracle-mode');
  document.getElementById('cardBadge').innerText = "🔮 Оракул 2027 года";
  document.getElementById('cardText').innerText = `${name}, ` + predictions[Math.floor(Math.random() * predictions.length)];
  if (typeof playBell === 'function') playBell(783.99);
};

window.showChallenge = function() {
  if (!isHolidayAvailable()) return showLockedMessage();
  const box = document.getElementById('resultBox');
  box.classList.remove('oracle-mode');
  document.getElementById('cardBadge').innerText = "🎲 Быстрое задание";
  document.getElementById('cardText').innerText = challenges[Math.floor(Math.random() * challenges.length)];
};
