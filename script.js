const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const levelScreen = document.getElementById('level-screen');
const instructionsScreen = document.getElementById('instructions-screen');
const hud = document.getElementById('hud');
const statusText = document.getElementById('status-text');

const btnStart = document.getElementById('btn-start');
const btnLevels = document.getElementById('btn-levels');
const btnInstructions = document.getElementById('btn-instructions');
const btnLevelsBack = document.getElementById('btn-levels-back');
const btnInstructionsBack = document.getElementById('btn-instructions-back');

const gameState = {
  screen: 'menu', // 'menu' | 'levels' | 'instructions' | 'playing'
  currentLevel: 1,
  lastTime: 0,
  elapsed: 0,
  windSpeed: 120,
  anemometerAngle: 0,
  embers: Array.from({ length: 55 }, () => createEmber(true)),
  windStreaks: Array.from({ length: 28 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * (canvas.height - 100),
    speedFactor: 0.6 + Math.random() * 0.8,
    length: 14 + Math.random() * 24,
    alpha: 0.12 + Math.random() * 0.25,
  })),
};

function createEmber(randomY = false) {
  return {
    x: Math.random() * canvas.width,
    y: randomY ? Math.random() * canvas.height : canvas.height + 10,
    vx: (Math.random() - 0.35) * 35,
    vy: -(35 + Math.random() * 75),
    radius: 1.2 + Math.random() * 2.6,
    alpha: 0.4 + Math.random() * 0.6,
  };
}

function showScreen(screenName) {
  gameState.screen = screenName;
  startScreen.classList.toggle('hidden', screenName !== 'menu');
  levelScreen.classList.toggle('hidden', screenName !== 'levels');
  instructionsScreen.classList.toggle('hidden', screenName !== 'instructions');
  hud.classList.toggle('hidden', screenName !== 'playing');
}

btnStart.addEventListener('click', () => {
  statusText.textContent = `Level ${gameState.currentLevel} — Forge Active`;
  showScreen('playing');
});

btnLevels.addEventListener('click', () => showScreen('levels'));
btnInstructions.addEventListener('click', () => showScreen('instructions'));
btnLevelsBack.addEventListener('click', () => showScreen('menu'));
btnInstructionsBack.addEventListener('click', () => showScreen('menu'));

document.querySelectorAll('.level-card').forEach((card) => {
  card.addEventListener('click', () => {
    gameState.currentLevel = Number(card.dataset.level);
    statusText.textContent = `Level ${gameState.currentLevel} — Forge Active`;
    showScreen('playing');
  });
});

function update(dt) {
  gameState.elapsed += dt;
  gameState.anemometerAngle += gameState.windSpeed * 0.025 * dt;

  for (const e of gameState.embers) {
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.alpha -= 0.12 * dt;
    if (e.y < -10 || e.alpha <= 0) {
      Object.assign(e, createEmber(false));
    }
  }

  for (const s of gameState.windStreaks) {
    s.x += gameState.windSpeed * s.speedFactor * dt;
    if (s.x - s.length > canvas.width) {
      s.x = -s.length;
      s.y = Math.random() * (canvas.height - 100);
    }
  }
}

function drawFoundryBackground() {
  // Deep forge backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, '#0f0906');
  bgGrad.addColorStop(0.65, '#1c100a');
  bgGrad.addColorStop(1, '#3a1708');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Molten crucible glow at bottom center
  const pulse = 0.85 + Math.sin(gameState.elapsed * 2.4) * 0.15;
  const glowGrad = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height + 20,
    30,
    canvas.width / 2,
    canvas.height + 20,
    380 * pulse
  );
  glowGrad.addColorStop(0, 'rgba(255, 130, 30, 0.55)');
  glowGrad.addColorStop(0.5, 'rgba(210, 65, 12, 0.22)');
  glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Industrial girders silhouette
  ctx.fillStyle = '#0c0705';
  ctx.fillRect(0, canvas.height - 56, canvas.width, 56);
  ctx.fillRect(70, 0, 26, canvas.height - 56);
  ctx.fillRect(canvas.width - 96, 0, 26, canvas.height - 56);

  // Rising embers
  for (const e of gameState.embers) {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 155, 55, ${Math.max(0, e.alpha)})`;
    ctx.fill();
  }
}

function drawAnemometer(cx, cy, radius, angle) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#ffb347';
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const armAngle = angle + (i * Math.PI * 2) / 3;
    const armX = Math.cos(armAngle) * radius;
    const armY = Math.sin(armAngle) * radius;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(armX, armY);
    ctx.strokeStyle = '#8c6b53';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(armX, armY, 12, armAngle, armAngle + Math.PI);
    ctx.fillStyle = i === 0 ? '#ff6b2b' : '#f4e8dc';
    ctx.fill();
  }

  ctx.restore();
}

function render() {
  drawFoundryBackground();

  if (gameState.screen === 'playing') {
    ctx.lineWidth = 1.5;
    for (const s of gameState.windStreaks) {
      ctx.strokeStyle = `rgba(255, 179, 71, ${s.alpha})`;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + s.length, s.y);
      ctx.stroke();
    }

    drawAnemometer(canvas.width / 2, canvas.height / 2, 70, gameState.anemometerAngle);
  }
}

function gameLoop(timestamp) {
  if (!gameState.lastTime) {
    gameState.lastTime = timestamp;
  }
  const dt = Math.min((timestamp - gameState.lastTime) / 1000, 0.1);
  gameState.lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
