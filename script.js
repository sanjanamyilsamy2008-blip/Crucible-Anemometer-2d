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

function drawTowersAndPipes() {
  // Distant smelting towers
  const towers = [
    { x: 110, w: 68, h: 290 },
    { x: 240, w: 52, h: 230 },
    { x: 650, w: 60, h: 260 },
    { x: 775, w: 74, h: 310 },
  ];

  for (const t of towers) {
    const topY = canvas.height - 70 - t.h;
    ctx.fillStyle = '#140c08';
    ctx.fillRect(t.x, topY, t.w, t.h);

    // Tower rim highlight
    ctx.fillStyle = '#29170e';
    ctx.fillRect(t.x, topY, 4, t.h);

    // Glowing furnace vent slits on towers
    ctx.fillStyle = 'rgba(255, 115, 29, 0.35)';
    ctx.fillRect(t.x + 14, topY + 28, t.w - 28, 8);
    ctx.fillRect(t.x + 14, topY + 52, t.w - 28, 6);
  }

  // Overhead industrial pipes
  const pipeYList = [58, 92];
  for (const py of pipeYList) {
    ctx.fillStyle = '#1d120c';
    ctx.fillRect(0, py, canvas.width, 16);
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, py + 2, canvas.width, 3);

    // Pipe flanges/joints
    ctx.fillStyle = '#4a2e1b';
    for (let x = 60; x < canvas.width; x += 140) {
      ctx.fillRect(x, py - 3, 10, 22);
    }
  }

  // Vertical side pipes
  for (const px of [44, canvas.width - 62]) {
    ctx.fillStyle = '#1a100b';
    ctx.fillRect(px, 0, 18, canvas.height - 70);
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(px + 3, 0, 3, canvas.height - 70);
  }
}

function drawFurnaces() {
  const pulse = 0.85 + Math.sin(gameState.elapsed * 3.1) * 0.15;
  const furnacePositions = [150, canvas.width - 150];

  for (const fx of furnacePositions) {
    const fy = canvas.height - 70;
    const fw = 96;
    const fh = 115;

    // Furnace housing
    ctx.fillStyle = '#180f0a';
    ctx.fillRect(fx - fw / 2, fy - fh, fw, fh);
    ctx.strokeStyle = '#4a2e1b';
    ctx.lineWidth = 2;
    ctx.strokeRect(fx - fw / 2, fy - fh, fw, fh);

    // Glowing arched opening
    const glow = ctx.createRadialGradient(fx, fy - 34, 6, fx, fy - 34, 58 * pulse);
    glow.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
    glow.addColorStop(0.45, 'rgba(255, 110, 24, 0.65)');
    glow.addColorStop(1, 'rgba(255, 80, 10, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(fx, fy - 34, 58 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff9d3b';
    ctx.beginPath();
    ctx.arc(fx, fy - 32, 22, Math.PI, 0);
    ctx.lineTo(fx + 22, fy);
    ctx.lineTo(fx - 22, fy);
    ctx.closePath();
    ctx.fill();
  }
}

function drawMoltenSlag() {
  const slagTop = canvas.height - 54;
  const pulse = 0.85 + Math.sin(gameState.elapsed * 2.4) * 0.15;

  // Ambient slag glow
  const glowGrad = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height + 10,
    40,
    canvas.width / 2,
    canvas.height + 10,
    440 * pulse
  );
  glowGrad.addColorStop(0, 'rgba(255, 130, 30, 0.55)');
  glowGrad.addColorStop(0.5, 'rgba(210, 65, 12, 0.22)');
  glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Slag channel base
  const slagGrad = ctx.createLinearGradient(0, slagTop, 0, canvas.height);
  slagGrad.addColorStop(0, '#ffb347');
  slagGrad.addColorStop(0.35, '#ff5e14');
  slagGrad.addColorStop(1, '#7a1c06');
  ctx.fillStyle = slagGrad;
  ctx.beginPath();
  ctx.moveTo(0, slagTop);
  for (let x = 0; x <= canvas.width; x += 24) {
    const wave = Math.sin(x * 0.03 + gameState.elapsed * 2.5) * 3;
    ctx.lineTo(x, slagTop + wave);
  }
  ctx.lineTo(canvas.width, canvas.height);
  ctx.lineTo(0, canvas.height);
  ctx.closePath();
  ctx.fill();
}

function drawMetalPlatforms() {
  const platforms = [
    { x: 160, y: 420, w: 200 },
    { x: 600, y: 420, w: 200 },
    { x: 350, y: 310, w: 260 },
  ];

  for (const p of platforms) {
    // Platform deck
    ctx.fillStyle = '#2b1d15';
    ctx.fillRect(p.x, p.y, p.w, 12);
    ctx.fillStyle = '#5c3820';
    ctx.fillRect(p.x, p.y, p.w, 3);

    // Underside support struts
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.x + 14, p.y + 12);
    ctx.lineTo(p.x + 34, p.y + 28);
    ctx.moveTo(p.x + p.w - 14, p.y + 12);
    ctx.lineTo(p.x + p.w - 34, p.y + 28);
    ctx.stroke();

    // Safety railing
    ctx.strokeStyle = '#4a2e1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 16);
    ctx.lineTo(p.x + p.w, p.y - 16);
    for (let rx = p.x; rx <= p.x + p.w; rx += 40) {
      ctx.moveTo(rx, p.y);
      ctx.lineTo(rx, p.y - 16);
    }
    ctx.stroke();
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

  drawTowersAndPipes();
  drawFurnaces();
  drawMoltenSlag();
  drawMetalPlatforms();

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
