const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const gameState = {
  lastTime: 0,
  elapsed: 0,
  windSpeed: 120,
  anemometerAngle: 0,
  particles: Array.from({ length: 40 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    speedFactor: 0.6 + Math.random() * 0.8,
    length: 12 + Math.random() * 22,
    alpha: 0.2 + Math.random() * 0.5,
  })),
};

function update(dt) {
  gameState.elapsed += dt;
  gameState.anemometerAngle += (gameState.windSpeed * 0.025) * dt;

  for (const p of gameState.particles) {
    p.x += gameState.windSpeed * p.speedFactor * dt;
    if (p.x - p.length > canvas.width) {
      p.x = -p.length;
      p.y = Math.random() * canvas.height;
    }
  }
}

function drawAnemometer(cx, cy, radius, angle) {
  ctx.save();
  ctx.translate(cx, cy);

  // Center hub
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#58a6ff';
  ctx.fill();

  // Three rotating cups
  for (let i = 0; i < 3; i++) {
    const armAngle = angle + (i * Math.PI * 2) / 3;
    const armX = Math.cos(armAngle) * radius;
    const armY = Math.sin(armAngle) * radius;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(armX, armY);
    ctx.strokeStyle = '#8b949e';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(armX, armY, 12, armAngle, armAngle + Math.PI);
    ctx.fillStyle = i === 0 ? '#f78166' : '#e6edf3';
    ctx.fill();
  }

  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Wind streaks
  ctx.lineWidth = 1.5;
  for (const p of gameState.particles) {
    ctx.strokeStyle = `rgba(88, 166, 255, ${p.alpha})`;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + p.length, p.y);
    ctx.stroke();
  }

  // Center anemometer preview
  drawAnemometer(canvas.width / 2, canvas.height / 2, 70, gameState.anemometerAngle);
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
