// --- НАСТРОЙКА ХОЛСТА (СНЕГ + САЛЮТ) ---
const canvas = document.getElementById('snowCanvas');
const ctx = canvas.getContext('2d');
let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;
let snowEnabled = true;

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

const snowflakes = Array.from({ length: 90 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: Math.random() * 3 + 1.2,
  speedY: Math.random() * 1.2 + 0.4,
  speedX: Math.random() * 0.6 - 0.3,
  opacity: Math.random() * 0.6 + 0.3
}));

// Массив частиц для встроенного салюта
let fireworkParticles = [];
const colors = ['#ffd700', '#ff4757', '#2ed573', '#1e90ff', '#ff6b81', '#eccc68', '#ffffff'];

function createBurst(x, y) {
  for (let i = 0; i < 65; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6 + 2;
    fireworkParticles.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: Math.random() * 3 + 1.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      decay: Math.random() * 0.015 + 0.012
    });
  }
}

function launchFireworks() {
  // Запускаем 3 залпа в разных точках экрана
  createBurst(width * 0.5, height * 0.4);
  setTimeout(() => createBurst(width * 0.25, height * 0.35), 200);
  setTimeout(() => createBurst(width * 0.75, height * 0.35), 400);
}

// Общий цикл отрисовки снега и салюта
function animate() {
  ctx.clearRect(0, 0, width, height);

  // 1. Рисуем снег
  if (snowEnabled) {
    for (let flake of snowflakes) {
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
      ctx.fill();

      flake.y += flake.speedY;
      flake.x += flake.speedX + Math.sin(flake.y * 0.01) * 0.3;

      if (flake.y > height) {
        flake.y = -5;
        flake.x = Math.random() * width;
      }
      if (flake.x > width) flake.x = 0;
      if (flake.x < 0) flake.x = width;
    }
  }

  // 2. Рисуем частицы салюта
  for (let i = fireworkParticles.length - 1; i >= 0; i--) {
    const p = fireworkParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08; // легкая гравитация
    p.vx *= 0.98; // сопротивление воздуха
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      fireworkParticles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }

  requestAnimationFrame(animate);
}
animate();

function toggleSnow() {
  snowEnabled = !snowEnabled;
  document.getElementById('snowToggleBtn').innerText = snowEnabled ? '❄️ Снег: Вкл' : '❄️ Снег: Выкл';
}

// --- ЛОГИКА ТАЙМЕРА И ЗАДАНИЙ ---
const challenges = [
  "📸 Сделайте общее селфи, где все держат мандарины вместо глаз.",
  "🏆 Назовите главное событие или достижение этого года за 10 секунд.",
  "🎶 Спойте всей компанией первую строчку любой новогодней песни.",
  "🕵️ Найдите в комнате предмет красного цвета быстрее всех!",
  "🥂 Придумайте самый необычный тост, используя слово «синхрофазотрон».",
  "📱 Покажите самую смешную фотку из своей галереи за этот год.",
  "🔮 Придумайте шуточное предсказание на 2027 год для человека справа от вас.",
  "🥶 Изобразите без слов любой новогодний фильм, а остальные пусть угадают."
];

let celebrated = false;

function updateTimer() {
  const now = new Date();
  const nextYear = now.getFullYear() + 1;
  const isJanFirst = now.getMonth() === 0 && now.getDate() === 1;
  
  if (isJanFirst) {
    document.getElementById('title').innerText = `С Новым ${now.getFullYear()} годом! 🎄`;
    document.getElementById('days').innerText = "00";
    document.getElementById('hours').innerText = "00";
    document.getElementById('minutes').innerText = "00";
    document.getElementById('seconds').innerText = "00";
    document.getElementById('funStat').innerText = "🥂 Ура! Праздник наступил!";
    if (!celebrated) {
      launchFireworks();
      celebrated = true;
    }
    return;
  }

  const target = new Date(`January 1, ${nextYear} 00:00:00`);
  const diff = target - now;

  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / 1000 / 60) % 60);
  const s = Math.floor((diff / 1000) % 60);

  document.getElementById('title').innerText = `До Нового ${nextYear} года осталось`;
  document.getElementById('days').innerText = String(d).padStart(2, '0');
  document.getElementById('hours').innerText = String(h).padStart(2, '0');
  document.getElementById('minutes').innerText = String(m).padStart(2, '0');
  document.getElementById('seconds').innerText = String(s).padStart(2, '0');

  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const mandarins = totalHours * 2;
  const movies = Math.floor(totalHours / 3);
  document.getElementById('funStat').innerText = 
    `🍊 Это ~${mandarins.toLocaleString('ru-RU')} мандаринов или ${movies} просмотров «Иронии судьбы»`;
}

function showChallenge() {
  const box = document.getElementById('challengeBox');
  const random = challenges[Math.floor(Math.random() * challenges.length)];
  box.classList.remove('visible');
  setTimeout(() => {
    box.innerText = random;
    box.classList.add('visible');
  }, 150);
}

document.getElementById('challengeBox').classList.add('visible');
updateTimer();
setInterval(updateTimer, 1000);
