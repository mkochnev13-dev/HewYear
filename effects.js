// --- МУЗЫКАЛЬНАЯ ГИРЛЯНДА ---
const garlandEl = document.getElementById('garland');
const bulbColors = ['#ff4757', '#ffd700', '#2ed573', '#1e90ff', '#ff6b81', '#a55eea'];
const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50];
let audioCtx = null;

function playBell(freq) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.9);
  } catch (e) {}
}

function buildGarland() {
  if (!garlandEl) return;
  const count = window.innerWidth < 500 ? 10 : 16;
  garlandEl.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const bulb = document.createElement('div');
    bulb.className = 'bulb';
    const color = bulbColors[i % bulbColors.length];
    bulb.style.backgroundColor = color;
    bulb.style.boxShadow = `0 0 14px ${color}, 0 0 28px ${color}`;
    bulb.style.animationDelay = `${(i % 4) * 0.4}s`;

    const freq = notes[i % notes.length];
    const triggerBulb = () => {
      playBell(freq);
      bulb.classList.add('active');
      setTimeout(() => bulb.classList.remove('active'), 250);
    };

    bulb.addEventListener('mousedown', triggerBulb);
    bulb.addEventListener('touchstart', (e) => {
      e.preventDefault();
      triggerBulb();
    });

    garlandEl.appendChild(bulb);
  }
}
buildGarland();

// --- СНЕГ И САЛЮТ ---
const canvas = document.getElementById('snowCanvas');
const ctx = canvas.getContext('2d');
let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;
let snowEnabled = true;

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  buildGarland();
});

const snowflakes = Array.from({ length: 90 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: Math.random() * 3 + 1.2,
  speedY: Math.random() * 1.2 + 0.4,
  speedX: Math.random() * 0.6 - 0.3,
  opacity: Math.random() * 0.6 + 0.3
}));

let fireworkParticles = [];
const fwColors = ['#ffd700', '#ff4757', '#2ed573', '#1e90ff', '#ff6b81', '#eccc68', '#ffffff'];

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
      color: fwColors[Math.floor(Math.random() * fwColors.length)],
      alpha: 1,
      decay: Math.random() * 0.015 + 0.012
    });
  }
}

window.launchFireworks = function() {
  createBurst(width * 0.5, height * 0.4);
  setTimeout(() => createBurst(width * 0.25, height * 0.35), 200);
  setTimeout(() => createBurst(width * 0.75, height * 0.35), 400);
};

function animate() {
  ctx.clearRect(0, 0, width, height);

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

  for (let i = fireworkParticles.length - 1; i >= 0; i--) {
    const p = fireworkParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08;
    p.vx *= 0.98;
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

window.toggleSnow = function() {
  snowEnabled = !snowEnabled;
  document.getElementById('snowToggleBtn').innerText = snowEnabled ? '❄️ Снег: Вкл' : '❄️ Снег: Выкл';
};
