const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const overlay = document.getElementById('overlay');

const scoreNode = document.getElementById('score');
const levelNode = document.getElementById('level');
const livesNode = document.getElementById('lives');
const bestNode = document.getElementById('best');

const MEME_WORDS = [
  'SKIBIDI',
  'RIZZ',
  'OHIO',
  'GYATT',
  'NPC',
  'SIGMA',
  'CAP',
  'NO CAP',
  'SUS',
  'DELU',
  'AURA -1000'
];

const state = {
  running: false,
  score: 0,
  level: 1,
  lives: 3,
  best: Number(localStorage.getItem('brainrot-best') || 0),
  player: { x: canvas.width / 2, y: canvas.height - 70, speed: 7, w: 48, h: 26 },
  hazards: [],
  keys: new Set(),
  lastSpawn: 0,
  spawnEveryMs: 750,
  speedScale: 1,
  lastTs: 0
};

bestNode.textContent = state.best;

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function spawnHazard() {
  const size = random(60, 125);
  const word = MEME_WORDS[Math.floor(Math.random() * MEME_WORDS.length)];
  state.hazards.push({
    x: random(0, canvas.width - size),
    y: -30,
    w: size,
    h: 28,
    v: random(1.8, 3.6) * state.speedScale,
    word,
    spin: random(-0.015, 0.015)
  });
}

function reset() {
  state.score = 0;
  state.level = 1;
  state.lives = 3;
  state.hazards = [];
  state.player.x = canvas.width / 2;
  state.lastSpawn = 0;
  state.spawnEveryMs = 750;
  state.speedScale = 1;
  state.lastTs = 0;
  updateHud();
}

function updateHud() {
  scoreNode.textContent = state.score;
  levelNode.textContent = state.level;
  livesNode.textContent = state.lives;
  bestNode.textContent = state.best;
}

function drawPlayer() {
  const { x, y, w, h } = state.player;
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = '#6be7ff';
  ctx.beginPath();
  ctx.moveTo(0, -h / 2);
  ctx.lineTo(w / 2, h / 2);
  ctx.lineTo(-w / 2, h / 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e8fcff';
  ctx.fillRect(-4, -2, 8, 10);

  ctx.restore();
}

function drawHazard(hazard) {
  ctx.save();
  ctx.translate(hazard.x + hazard.w / 2, hazard.y + hazard.h / 2);
  ctx.rotate(hazard.spin * performance.now() / 14);

  ctx.fillStyle = '#ff5b85';
  ctx.fillRect(-hazard.w / 2, -hazard.h / 2, hazard.w, hazard.h);

  ctx.strokeStyle = '#ffd8e3';
  ctx.lineWidth = 2;
  ctx.strokeRect(-hazard.w / 2, -hazard.h / 2, hazard.w, hazard.h);

  ctx.fillStyle = '#2a0312';
  ctx.font = `bold ${Math.max(12, hazard.h - 12)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hazard.word, 0, 0);
  ctx.restore();
}

function collides(a, b) {
  return (
    a.x - a.w / 2 < b.x + b.w &&
    a.x + a.w / 2 > b.x &&
    a.y - a.h / 2 < b.y + b.h &&
    a.y + a.h / 2 > b.y
  );
}

function movePlayer() {
  const left = state.keys.has('ArrowLeft') || state.keys.has('a') || state.keys.has('A');
  const right = state.keys.has('ArrowRight') || state.keys.has('d') || state.keys.has('D');

  if (left) state.player.x -= state.player.speed;
  if (right) state.player.x += state.player.speed;

  const halfW = state.player.w / 2;
  state.player.x = Math.max(halfW, Math.min(canvas.width - halfW, state.player.x));
}

function tick(ts) {
  if (!state.running) return;

  if (!state.lastTs) state.lastTs = ts;
  const delta = ts - state.lastTs;
  state.lastTs = ts;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  movePlayer();

  state.lastSpawn += delta;
  if (state.lastSpawn >= state.spawnEveryMs) {
    spawnHazard();
    state.lastSpawn = 0;
  }

  for (let i = state.hazards.length - 1; i >= 0; i -= 1) {
    const hz = state.hazards[i];
    hz.y += hz.v;

    drawHazard(hz);

    if (collides(state.player, hz)) {
      state.hazards.splice(i, 1);
      state.lives -= 1;
      overlay.textContent = `Brain hit! ${state.lives} lives left.`;
      if (state.lives <= 0) {
        gameOver();
        return;
      }
    } else if (hz.y > canvas.height + hz.h) {
      state.hazards.splice(i, 1);
      state.score += 10;
    }
  }

  state.level = 1 + Math.floor(state.score / 120);
  state.speedScale = 1 + state.level * 0.12;
  state.spawnEveryMs = Math.max(260, 760 - state.level * 40);

  drawPlayer();
  updateHud();

  requestAnimationFrame(tick);
}

function gameOver() {
  state.running = false;
  if (state.score > state.best) {
    state.best = state.score;
    localStorage.setItem('brainrot-best', String(state.best));
  }
  updateHud();
  overlay.textContent = `💀 Too much brainrot. Final score: ${state.score}. Press Start to run it back.`;
}

startBtn.addEventListener('click', () => {
  reset();
  overlay.textContent = 'Survive as long as you can!';
  state.running = true;
  requestAnimationFrame(tick);
});

window.addEventListener('keydown', (event) => state.keys.add(event.key));
window.addEventListener('keyup', (event) => state.keys.delete(event.key));

ctx.fillStyle = '#d8c9ff';
ctx.font = '22px sans-serif';
ctx.textAlign = 'center';
ctx.fillText('🧠 Press Start', canvas.width / 2, canvas.height / 2);
