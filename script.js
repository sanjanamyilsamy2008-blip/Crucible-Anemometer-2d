const SoundFX = {
  ctx: null,
  furnaceStarted: false,
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  playButton() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(240, this.ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.06);
  },
  playRotor() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(320, this.ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  },
  playVictory() {
    this.init();
    if (!this.ctx) return;
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = this.ctx.currentTime + idx * 0.09;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + 0.35);
    });
  },
  startFurnace() {
    this.init();
    if (!this.ctx || this.furnaceStarted) return;
    this.furnaceStarted = true;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(55, this.ctx.currentTime);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(120, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.025, this.ctx.currentTime);
    osc.connect(filter).connect(gain).connect(this.ctx.destination);
    osc.start();
  },
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const levelScreen = document.getElementById('level-screen');
const instructionsScreen = document.getElementById('instructions-screen');
const hud = document.getElementById('hud');
const hudTelemetry = document.getElementById('hud-telemetry');
const towerTelemetry = document.getElementById('tower-telemetry');
const objectiveBadge = document.getElementById('objective-badge');
const titleBadge = document.getElementById('title-badge');
const resourceBadge = document.getElementById('resource-badge');
const gravityBadge = document.getElementById('gravity-badge');
const statusText = document.getElementById('status-text');
const tutorialBox = document.getElementById('tutorial-box');
const tutorialStepLabel = document.getElementById('tutorial-step-label');
const tutorialText = document.getElementById('tutorial-text');
const btnTutorialSkip = document.getElementById('btn-tutorial-skip');
const victoryScreen = document.getElementById('victory-screen');
const pauseScreen = document.getElementById('pause-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const victoryStats = document.getElementById('victory-stats');
const btnHudPause = document.getElementById('btn-hud-pause');
const btnResume = document.getElementById('btn-resume');
const btnPauseRestart = document.getElementById('btn-pause-restart');
const btnPauseMenu = document.getElementById('btn-pause-menu');
const btnGameoverRetry = document.getElementById('btn-gameover-retry');
const btnGameoverMenu = document.getElementById('btn-gameover-menu');
const btnNextLevel = document.getElementById('btn-next-level');
const btnReplayLevel = document.getElementById('btn-replay-level');
const btnVictoryMenu = document.getElementById('btn-victory-menu');

const btnHudRestart = document.getElementById('btn-hud-restart');
const btnHudMenu = document.getElementById('btn-hud-menu');

btnHudPause.addEventListener('click', () => {
  if (gameState.screen === 'playing') showScreen('paused');
});
btnResume.addEventListener('click', () => showScreen('playing'));
btnPauseRestart.addEventListener('click', () => {
  loadLevel(gameState.currentLevel);
  showScreen('playing');
});
btnPauseMenu.addEventListener('click', () => showScreen('menu'));
btnGameoverRetry.addEventListener('click', () => {
  loadLevel(gameState.currentLevel);
  showScreen('playing');
});
btnGameoverMenu.addEventListener('click', () => showScreen('menu'));

btnHudRestart.addEventListener('click', () => loadLevel(gameState.currentLevel));
btnHudMenu.addEventListener('click', () => showScreen('menu'));

const btnStart = document.getElementById('btn-start');
const btnLevels = document.getElementById('btn-levels');
const btnInstructions = document.getElementById('btn-instructions');
const btnLevelsBack = document.getElementById('btn-levels-back');
const btnInstructionsBack = document.getElementById('btn-instructions-back');

const PLATFORMS = [
  { x: 160, y: 420, w: 200, h: 12 },
  { x: 600, y: 420, w: 200, h: 12 },
  { x: 350, y: 310, w: 260, h: 12 },
];

const COOLING_SLAG_OBSTACLES = [
  { x: 222, y: 372, r: 18 },
  { x: 480, y: 268, r: 20 },
  { x: 738, y: 365, r: 18 },
];

const LEVELS = {
  1: {
    name: 'Smelting Floor',
    windSpeed: 60,
    maxResources: 200,
    tolerance: 5,
    platforms: PLATFORMS,
    obstacles: [],
    towers: [
      { id: 1, x: 240, y: 546, height: 170, windSpeed: 24, initialAngle: -0.35 },
      { id: 2, x: 480, y: 310, height: 125, windSpeed: 38, initialAngle: 0.35 },
      { id: 3, x: 720, y: 546, height: 170, windSpeed: 31, initialAngle: 0 },
    ],
  },
  2: {
    name: 'Bellows Shaft',
    windSpeed: 130,
    maxResources: 100,
    platforms: [
      ...PLATFORMS,
      { x: 110, y: 240, w: 150, h: 12 },
      { x: 700, y: 240, w: 150, h: 12 },
    ],
    obstacles: [
      { x: 235, y: 365, baseX: 235, baseY: 365, r: 18, moveX: 28, moveY: 14, speed: 1.3, phase: 0 },
      { x: 480, y: 268, baseX: 480, baseY: 268, r: 20, moveX: 45, moveY: 0, speed: 1.1, phase: 1.5 },
      { x: 725, y: 365, baseX: 725, baseY: 365, r: 18, moveX: 28, moveY: 14, speed: 1.3, phase: 3.1 },
    ],
    towers: [
      { id: 1, x: 185, y: 546, height: 175, windSpeed: 14, initialAngle: -Math.PI / 2 },
      { id: 2, x: 380, y: 310, height: 130, windSpeed: 48, initialAngle: Math.PI / 2 },
      { id: 3, x: 580, y: 310, height: 145, windSpeed: 20, initialAngle: -Math.PI / 4 },
      { id: 4, x: 775, y: 546, height: 190, windSpeed: 42, initialAngle: Math.PI / 3 },
    ],
  },
};

function createWindTowers(levelNum = 1) {
  const level = LEVELS[levelNum] || LEVELS[1];
  return level.towers.map((cfg) => ({
    id: cfg.id,
    x: cfg.x,
    y: cfg.y,
    height: cfg.height,
    rotorX: cfg.x,
    rotorY: cfg.y - cfg.height,
    rotorRadius: 34,
    rotorAngle: cfg.initialAngle !== undefined ? cfg.initialAngle : Math.random() * Math.PI * 2,
    windSpeed: cfg.windSpeed,
    baseWindSpeed: cfg.windSpeed,
    maxWindSpeed: 60,
    phaseOffset: Math.random() * Math.PI * 2,
    manualSpinVelocity: 0,
    collisionFlash: 0,
    status: 'normal',
  }));
}

const gameState = {
  screen: 'menu', // 'menu' | 'levels' | 'instructions' | 'playing'
  currentLevel: 1,
  selectedTowerId: 1,
  resources: 100,
  maxResources: 100,
  isEqualized: false,
  levelCompleted: false,
  completionAnimTime: 0,
  windSpread: 0,
  gravityDir: 0, // 0: DOWN, 1: LEFT, 2: UP, 3: RIGHT (90° CW per step)
  validActionCount: 0,
  keyActionAccum: 0,
  collisionMessage: '',
  collisionTimer: 0,
  tutorialStep: 1, // 1: select, 2: rotate/adjust, 3: equalize, 4: done, 0: skipped
  isDraggingRotor: false,
  lastDragAngle: 0,
  keys: {},
  lastTime: 0,
  elapsed: 0,
  windSpeed: 70,
  anemometerAngle: 0,
  windTowers: createWindTowers(1),
  platforms: PLATFORMS,
  obstacles: [],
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
  pauseScreen.classList.toggle('hidden', screenName !== 'paused');
  gameoverScreen.classList.toggle('hidden', screenName !== 'gameover');
  victoryScreen.classList.toggle('hidden', screenName !== 'victory');
  hud.classList.toggle('hidden', screenName !== 'playing');
  hudTelemetry.classList.toggle('hidden', screenName !== 'playing');
  if (screenName !== 'playing') {
    tutorialBox.classList.add('hidden');
  }
}

const TUTORIAL_STEPS = {
  1: { label: 'STEP 1 OF 3 — SELECT', text: 'Click any rotor or press keys 1–3 to select a tower.' },
  2: { label: 'STEP 2 OF 3 — ROTATE & ADJUST', text: 'Drag the rotor or hold A/D (or ←/→) to spin it and adjust its wind-speed gauge.' },
  3: { label: 'STEP 3 OF 3 — EQUALIZE', text: 'Adjust all 3 towers until their wind-speed gauges are within 3 m/s of each other!' },
  4: { label: 'TUTORIAL COMPLETE', text: 'Great job! All tower gauges are equalized.' },
};

function updateTutorialUI() {
  const show = gameState.screen === 'playing' && gameState.currentLevel === 1 && gameState.tutorialStep > 0;
  tutorialBox.classList.toggle('hidden', !show);
  if (!show) return;

  const step = TUTORIAL_STEPS[gameState.tutorialStep];
  if (step) {
    tutorialStepLabel.textContent = step.label;
    tutorialText.textContent = step.text;
  }
}

btnTutorialSkip.addEventListener('click', () => {
  gameState.tutorialStep = 0;
  updateTutorialUI();
});

const GRAVITY_LABELS = ['↓ DOWN', '← LEFT', '↑ UP', '→ RIGHT'];

function recordValidAction() {
  gameState.validActionCount += 1;
  if (gameState.validActionCount % 5 === 0) {
    gameState.gravityDir = (gameState.gravityDir + 1) % 4;
    // Gravity shift nudges unobstructed rotors slightly
    for (const tower of gameState.windTowers) {
      const candidate = tower.rotorAngle + 0.25;
      if (!checkRotorCollision(tower, candidate)) {
        tower.rotorAngle = candidate;
      }
    }
  }
}

function loadLevel(levelNum) {
  const level = LEVELS[levelNum] || LEVELS[1];
  gameState.currentLevel = levelNum;
  gameState.selectedTowerId = 1;
  gameState.keys = {};
  gameState.isDraggingRotor = false;
  gameState.windSpeed = level.windSpeed;
  gameState.maxResources = level.maxResources;
  gameState.resources = level.maxResources;
  gameState.platforms = level.platforms || PLATFORMS;
  gameState.obstacles = level.obstacles;
  gameState.windTowers = createWindTowers(levelNum);
  gameState.isEqualized = false;
  gameState.levelCompleted = false;
  gameState.completionAnimTime = 0;
  gameState.gravityDir = 0;
  gameState.validActionCount = 0;
  gameState.keyActionAccum = 0;
  gameState.collisionTimer = 0;
  gameState.tutorialStep = levelNum === 1 ? 1 : 0;
  updateHudStatus();
  updateTutorialUI();
}

btnNextLevel.addEventListener('click', () => {
  const next = gameState.currentLevel + 1;
  if (LEVELS[next]) {
    loadLevel(next);
    showScreen('playing');
  } else {
    showScreen('levels');
  }
});

btnReplayLevel.addEventListener('click', () => {
  loadLevel(gameState.currentLevel);
  showScreen('playing');
});

btnVictoryMenu.addEventListener('click', () => {
  showScreen('menu');
});

document.querySelectorAll('button').forEach((btn) => {
  btn.addEventListener('click', () => SoundFX.playButton());
});

btnStart.addEventListener('click', () => {
  SoundFX.startFurnace();
  loadLevel(gameState.currentLevel);
  showScreen('playing');
});

btnLevels.addEventListener('click', () => showScreen('levels'));
btnInstructions.addEventListener('click', () => showScreen('instructions'));
btnLevelsBack.addEventListener('click', () => showScreen('menu'));
btnInstructionsBack.addEventListener('click', () => showScreen('menu'));

document.querySelectorAll('.level-card').forEach((card) => {
  card.addEventListener('click', () => {
    loadLevel(Number(card.dataset.level));
    showScreen('playing');
  });
});

function getNormalizedAngleDeg(rad) {
  return ((Math.round((rad * 180) / Math.PI) % 360) + 360) % 360;
}

function updateHudStatus() {
  const tower = gameState.windTowers.find((t) => t.id === gameState.selectedTowerId);
  const deg = tower ? getNormalizedAngleDeg(tower.rotorAngle) : 0;
  const res = Math.ceil(gameState.resources);
  titleBadge.textContent = `LVL ${gameState.currentLevel} — ${(LEVELS[gameState.currentLevel] || LEVELS[1]).name.toUpperCase()}`;
  resourceBadge.textContent = `Energy: ${res} / ${gameState.maxResources}`;
  resourceBadge.classList.toggle('low', res <= 20);
  const gravLabel = GRAVITY_LABELS[gameState.gravityDir];
  gravityBadge.textContent = `Gravity: ${gravLabel} | Actions: ${gameState.validActionCount} (${gameState.validActionCount % 5}/5)`;
  towerTelemetry.textContent = gameState.windTowers
    .map((t) => `T${t.id}: ${Math.round(t.windSpeed)}m/s (${getNormalizedAngleDeg(t.rotorAngle)}°)`)
    .join('  |  ');
  objectiveBadge.textContent = gameState.isEqualized
    ? 'Objective: COMPLETE!'
    : 'Objective: Equalize all gauges (≤ 3 m/s)';
  const eqLabel = gameState.isEqualized
    ? 'EQUALIZED!'
    : gameState.resources <= 0
      ? 'OUT OF ENERGY! Press R to Restart'
      : `Spread: ${Math.round(gameState.windSpread)} m/s`;
  const msg = gameState.collisionTimer > 0 ? ` | ${gameState.collisionMessage}` : '';
  statusText.textContent = `T${gameState.selectedTowerId} (${deg}°) | ${eqLabel}${msg}`;
}

function circleRectCollides(cx, cy, cr, rx, ry, rw, rh) {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function checkRotorCollision(tower, candidateAngle) {
  const cupRadius = 12;
  for (let i = 0; i < 3; i++) {
    const armAngle = candidateAngle + (i * Math.PI * 2) / 3;
    const cupX = tower.rotorX + Math.cos(armAngle) * tower.rotorRadius;
    const cupY = tower.rotorY + Math.sin(armAngle) * tower.rotorRadius;

    for (const p of gameState.platforms) {
      if (circleRectCollides(cupX, cupY, cupRadius, p.x, p.y, p.w, p.h)) {
        return 'Platform collision!';
      }
    }

    for (const slag of gameState.obstacles) {
      if (Math.hypot(cupX - slag.x, cupY - slag.y) < cupRadius + slag.r) {
        return 'Cooling slag obstacle!';
      }
    }
  }

  for (const other of gameState.windTowers) {
    if (other.id === tower.id) continue;
    const dist = Math.hypot(tower.rotorX - other.rotorX, tower.rotorY - other.rotorY);
    if (dist < tower.rotorRadius + other.rotorRadius) {
      return 'Rotor-to-rotor collision!';
    }
  }

  return null;
}

canvas.addEventListener('mousedown', (e) => {
  if (gameState.screen !== 'playing') return;

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  for (const tower of gameState.windTowers) {
    const dx = mx - tower.rotorX;
    const dy = my - tower.rotorY;
    if (Math.hypot(dx, dy) <= tower.rotorRadius + 18) {
      gameState.selectedTowerId = tower.id;
      gameState.isDraggingRotor = true;
      gameState.lastDragAngle = Math.atan2(dy, dx);
      if (gameState.resources >= 5) {
        tower.manualSpinVelocity += e.button === 2 ? -4.5 : 4.5;
        gameState.resources = Math.max(0, gameState.resources - 5);
        SoundFX.playRotor();
        recordValidAction();
        if (gameState.tutorialStep === 1) gameState.tutorialStep = 2;
      }
      updateHudStatus();
      updateTutorialUI();
      break;
    }
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (!gameState.isDraggingRotor || gameState.screen !== 'playing') return;

  const tower = gameState.windTowers.find((t) => t.id === gameState.selectedTowerId);
  if (!tower) return;

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  const currentAngle = Math.atan2(my - tower.rotorY, mx - tower.rotorX);
  let delta = currentAngle - gameState.lastDragAngle;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;

  const cost = Math.abs(delta) * 4;
  if (gameState.resources > 0) {
    const candidateAngle = tower.rotorAngle + delta;
    const hit = checkRotorCollision(tower, candidateAngle);
    if (hit) {
      tower.manualSpinVelocity = 0;
      tower.collisionFlash = 0.4;
      gameState.collisionMessage = hit;
      gameState.collisionTimer = 1.2;
    } else {
      tower.rotorAngle = candidateAngle;
      tower.manualSpinVelocity = delta * 12;
      gameState.resources = Math.max(0, gameState.resources - cost);
      if (gameState.tutorialStep === 2) gameState.tutorialStep = 3;
      updateTutorialUI();
    }
  }
  gameState.lastDragAngle = currentAngle;
  updateHudStatus();
});

window.addEventListener('mouseup', () => {
  gameState.isDraggingRotor = false;
});

window.addEventListener('keydown', (e) => {
  gameState.keys[e.key] = true;
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
    if (gameState.screen === 'playing') {
      showScreen('paused');
      return;
    } else if (gameState.screen === 'paused') {
      showScreen('playing');
      return;
    }
  }
  if (gameState.screen !== 'playing') return;

  if (e.key === 'r' || e.key === 'R') {
    loadLevel(gameState.currentLevel);
    return;
  }
  if (e.key >= '1' && e.key <= '4') {
    const id = Number(e.key);
    if (gameState.windTowers.some((t) => t.id === id)) {
      gameState.selectedTowerId = id;
      if (gameState.tutorialStep === 1) gameState.tutorialStep = 2;
      updateHudStatus();
      updateTutorialUI();
    }
  }
});

window.addEventListener('keyup', (e) => {
  gameState.keys[e.key] = false;
});

function updateTowers(dt) {
  for (const tower of gameState.windTowers) {
    // Keyboard control for selected tower
    if (tower.id === gameState.selectedTowerId && gameState.screen === 'playing' && gameState.resources > 0) {
      let adjusted = false;
      if (gameState.keys['ArrowLeft'] || gameState.keys['a'] || gameState.keys['A']) {
        tower.manualSpinVelocity -= 18 * dt;
        adjusted = true;
      }
      if (gameState.keys['ArrowRight'] || gameState.keys['d'] || gameState.keys['D']) {
        tower.manualSpinVelocity += 18 * dt;
        adjusted = true;
      }
      if (adjusted) {
        gameState.resources = Math.max(0, gameState.resources - 12 * dt);
        gameState.keyActionAccum += dt;
        if (gameState.keyActionAccum >= 0.35) {
          gameState.keyActionAccum = 0;
          recordValidAction();
        }
        if (gameState.tutorialStep === 2) {
          gameState.tutorialStep = 3;
          updateTutorialUI();
        }
      }
    }

    const angleStep = (tower.windSpeed * 0.04 + tower.manualSpinVelocity) * dt;
    const candidateAngle = tower.rotorAngle + angleStep;
    const hit = checkRotorCollision(tower, candidateAngle);
    if (hit) {
      tower.manualSpinVelocity = 0;
      tower.collisionFlash = 0.35;
      if (hit === 'Cooling slag obstacle!') {
        gameState.resources = Math.max(0, gameState.resources - 8 * dt);
      }
      if (tower.id === gameState.selectedTowerId) {
        gameState.collisionMessage = hit;
        gameState.collisionTimer = 1.0;
      }
    } else {
      tower.rotorAngle = candidateAngle;
    }
    tower.manualSpinVelocity *= Math.pow(0.15, dt);
    if (tower.collisionFlash > 0) {
      tower.collisionFlash = Math.max(0, tower.collisionFlash - dt);
    }

    // Connect rotor angle & spin velocity to wind-speed value
    const angleFactor = (Math.sin(tower.rotorAngle) + 1) / 2;
    const spinBonus = Math.min(15, Math.abs(tower.manualSpinVelocity) * 1.5);
    tower.windSpeed = Math.max(
      5,
      Math.min(tower.maxWindSpeed, 10 + angleFactor * 42 + spinBonus)
    );

    if (tower.windSpeed >= 45) {
      tower.status = 'critical';
    } else if (tower.windSpeed >= 30) {
      tower.status = 'warning';
    } else {
      tower.status = 'normal';
    }
  }

  // Check gauge equalization across all towers
  const tolerance = (LEVELS[gameState.currentLevel] && LEVELS[gameState.currentLevel].tolerance) || 3;
  const speeds = gameState.windTowers.map((t) => t.windSpeed);
  gameState.windSpread = Math.max(...speeds) - Math.min(...speeds);
  gameState.isEqualized = gameState.windSpread <= tolerance;
  if (gameState.isEqualized && gameState.tutorialStep === 3) {
    gameState.tutorialStep = 4;
    updateTutorialUI();
  }
  if (gameState.isEqualized && gameState.screen === 'playing' && !gameState.levelCompleted) {
    gameState.levelCompleted = true;
    gameState.completionAnimTime = 0;
    SoundFX.playVictory();
    const res = Math.ceil(gameState.resources);
    victoryStats.textContent = `All tower gauges equalized! Energy remaining: ${res} / ${gameState.maxResources}`;
    showScreen('victory');
  } else if (gameState.resources <= 0 && !gameState.isEqualized && gameState.screen === 'playing') {
    showScreen('gameover');
  }
}

function update(dt) {
  if (gameState.screen === 'paused') return;
  gameState.elapsed += dt;
  gameState.anemometerAngle += gameState.windSpeed * 0.025 * dt;
  if (gameState.levelCompleted) {
    gameState.completionAnimTime += dt;
  }
  if (gameState.collisionTimer > 0) {
    gameState.collisionTimer = Math.max(0, gameState.collisionTimer - dt);
  }
  for (const slag of gameState.obstacles) {
    if (slag.baseX !== undefined) {
      slag.x = slag.baseX + Math.sin(gameState.elapsed * slag.speed + slag.phase) * slag.moveX;
      slag.y = slag.baseY + Math.cos(gameState.elapsed * slag.speed + slag.phase) * slag.moveY;
    }
  }
  updateTowers(dt);
  if (gameState.screen === 'playing') {
    updateHudStatus();
  }

  const gravVectors = [
    { gx: 0, gy: -1 }, // DOWN gravity -> embers rise UP
    { gx: 1, gy: 0 },  // LEFT gravity -> embers drift RIGHT
    { gx: 0, gy: 1 },  // UP gravity -> embers fall DOWN
    { gx: -1, gy: 0 }, // RIGHT gravity -> embers drift LEFT
  ];
  const gv = gravVectors[gameState.gravityDir];

  for (const e of gameState.embers) {
    const speed = Math.hypot(e.vx, e.vy);
    e.x += (gv.gx * speed + e.vx * 0.25) * dt;
    e.y += (gv.gy * speed + e.vy * 0.25) * dt;
    e.alpha -= 0.12 * dt;
    if (e.y < -10 || e.y > canvas.height + 10 || e.x < -10 || e.x > canvas.width + 10 || e.alpha <= 0) {
      Object.assign(e, createEmber(true));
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
  for (const p of gameState.platforms) {
    // Platform deck
    ctx.fillStyle = '#2b1d15';
    ctx.fillRect(p.x, p.y, p.w, p.h);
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

  // Active cooling slag crusts & dangerous zones
  const slagPulse = 0.7 + Math.sin(gameState.elapsed * 4.2) * 0.3;
  for (const slag of gameState.obstacles) {
    // Pulsing outer danger zone ring
    ctx.beginPath();
    ctx.arc(slag.x, slag.y, slag.r + 8 + slagPulse * 4, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 77, 46, ${0.25 + slagPulse * 0.35})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cooling slag crust body
    ctx.beginPath();
    ctx.arc(slag.x, slag.y, slag.r, 0, Math.PI * 2);
    ctx.fillStyle = '#2d1a14';
    ctx.fill();
    ctx.strokeStyle = '#ff6b2b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing magma veins inside the crust
    ctx.strokeStyle = `rgba(255, 179, 71, ${0.5 + slagPulse * 0.4})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(slag.x - slag.r * 0.55, slag.y - 3);
    ctx.lineTo(slag.x, slag.y + 4);
    ctx.lineTo(slag.x + slag.r * 0.5, slag.y - 5);
    ctx.stroke();
  }

  // Rising embers
  for (const e of gameState.embers) {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 155, 55, ${Math.max(0, e.alpha)})`;
    ctx.fill();
  }
}

function drawAnemometer(cx, cy, radius, angle, isSelected = false) {
  ctx.save();
  ctx.translate(cx, cy);

  if (isSelected) {
    ctx.beginPath();
    ctx.arc(0, 0, radius + 14, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 179, 71, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (let i = 0; i < 3; i++) {
    const armAngle = angle + (i * Math.PI * 2) / 3;
    const armX = Math.cos(armAngle) * radius;
    const armY = Math.sin(armAngle) * radius;

    // Rotor arm
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(armX, armY);
    ctx.strokeStyle = '#8c6b53';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Cup-shaped anemometer bowl
    ctx.save();
    ctx.translate(armX, armY);
    ctx.rotate(armAngle + Math.PI / 2);

    // Outer cup shell
    ctx.beginPath();
    ctx.arc(0, 0, 12, Math.PI * 0.15, Math.PI * 1.15);
    ctx.closePath();
    ctx.fillStyle = i === 0 ? '#ff6b2b' : '#d6c3b2';
    ctx.fill();
    ctx.strokeStyle = '#4a2e1b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner concave shadow
    ctx.beginPath();
    ctx.ellipse(0, 1, 8, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? '#9e3308' : '#7a5c46';
    ctx.fill();

    ctx.restore();
  }

  // Center hub cap
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#ffb347';
  ctx.fill();
  ctx.strokeStyle = '#4a2e1b';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

function drawWindTower(tower) {
  const { x, y, rotorX, rotorY, rotorRadius, rotorAngle, windSpeed, maxWindSpeed, status, id } = tower;

  // Tower base pedestal
  ctx.fillStyle = '#2b1d15';
  ctx.fillRect(x - 18, y - 10, 36, 10);
  ctx.strokeStyle = '#5c3820';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 18, y - 10, 36, 10);

  // Tapered lattice mast
  ctx.strokeStyle = '#6b4730';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 10);
  ctx.lineTo(rotorX - 4, rotorY);
  ctx.moveTo(x + 10, y - 10);
  ctx.lineTo(rotorX + 4, rotorY);
  ctx.stroke();

  // Cross bracing
  ctx.strokeStyle = '#4a2e1b';
  ctx.lineWidth = 1.5;
  const steps = 4;
  for (let i = 0; i < steps; i++) {
    const t1 = i / steps;
    const t2 = (i + 1) / steps;
    const y1 = y - 10 - (y - 10 - rotorY) * t1;
    const y2 = y - 10 - (y - 10 - rotorY) * t2;
    const w1 = 10 - 6 * t1;
    const w2 = 10 - 6 * t2;
    ctx.beginPath();
    ctx.moveTo(x - w1, y1);
    ctx.lineTo(x + w2, y2);
    ctx.moveTo(x + w1, y1);
    ctx.lineTo(x - w2, y2);
    ctx.stroke();
  }

  // Rotor at tower top
  drawAnemometer(rotorX, rotorY, rotorRadius, rotorAngle, id === gameState.selectedTowerId);

  if (tower.collisionFlash > 0) {
    ctx.beginPath();
    ctx.arc(rotorX, rotorY, rotorRadius + 16, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 77, 46, ${Math.min(1, tower.collisionFlash * 2.5)})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Individual wind-speed gauge beside the tower
  const gaugeW = 10;
  const gaugeH = 54;
  const gx = x + 22;
  const gy = rotorY + 12;
  const ratio = Math.min(1, windSpeed / maxWindSpeed);

  ctx.fillStyle = 'rgba(15, 9, 6, 0.85)';
  ctx.fillRect(gx, gy, gaugeW, gaugeH);
  ctx.strokeStyle = '#5c3820';
  ctx.lineWidth = 1;
  ctx.strokeRect(gx, gy, gaugeW, gaugeH);

  const fillColor =
    status === 'critical' ? '#ff4d2e' : status === 'warning' ? '#ffb347' : '#58d68d';
  const fillH = gaugeH * ratio;
  ctx.fillStyle = fillColor;
  ctx.fillRect(gx + 1, gy + gaugeH - fillH, gaugeW - 2, fillH);

  // Numeric wind-speed readout & tower label
  ctx.fillStyle = '#f4e8dc';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`T${id}`, gx - 2, gy - 6);
  ctx.fillStyle = fillColor;
  ctx.fillText(`${Math.round(windSpeed)} m/s`, gx + 14, gy + gaugeH - 4);

  // Selected rotor angle badge
  if (id === gameState.selectedTowerId) {
    const deg = getNormalizedAngleDeg(rotorAngle);
    ctx.fillStyle = 'rgba(15, 9, 6, 0.88)';
    ctx.fillRect(rotorX - 24, rotorY - rotorRadius - 32, 48, 18);
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 1;
    ctx.strokeRect(rotorX - 24, rotorY - rotorRadius - 32, 48, 18);
    ctx.fillStyle = '#ffb347';
    ctx.textAlign = 'center';
    ctx.fillText(`${deg}°`, rotorX, rotorY - rotorRadius - 19);
  }
}

function render() {
  drawFoundryBackground();

  if (
    gameState.screen === 'playing' ||
    gameState.screen === 'victory' ||
    gameState.screen === 'paused' ||
    gameState.screen === 'gameover'
  ) {
    ctx.lineWidth = 1.5;
    for (const s of gameState.windStreaks) {
      ctx.strokeStyle = `rgba(255, 179, 71, ${s.alpha})`;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + s.length, s.y);
      ctx.stroke();
    }

    for (const tower of gameState.windTowers) {
      drawWindTower(tower);
    }

    if (gameState.isEqualized) {
      // Visual feedback connecting equalized towers
      ctx.save();
      ctx.strokeStyle = 'rgba(88, 214, 141, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      gameState.windTowers.forEach((t, idx) => {
        if (idx === 0) ctx.moveTo(t.rotorX, t.rotorY);
        else ctx.lineTo(t.rotorX, t.rotorY);
      });
      ctx.stroke();

      // Equalization banner
      ctx.fillStyle = 'rgba(15, 9, 6, 0.88)';
      ctx.fillRect(canvas.width / 2 - 130, 52, 260, 32);
      ctx.strokeStyle = '#58d68d';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(canvas.width / 2 - 130, 52, 260, 32);
      ctx.fillStyle = '#58d68d';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAUGES EQUALIZED!', canvas.width / 2, 73);

      // Completion animation: expanding celebration rings around each rotor
      if (gameState.levelCompleted) {
        const ringRadius = 36 + ((gameState.completionAnimTime * 45) % 45);
        const ringAlpha = 1 - ((gameState.completionAnimTime * 45) % 45) / 45;
        ctx.strokeStyle = `rgba(255, 179, 71, ${ringAlpha * 0.8})`;
        ctx.lineWidth = 2;
        for (const t of gameState.windTowers) {
          ctx.beginPath();
          ctx.arc(t.rotorX, t.rotorY, ringRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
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
