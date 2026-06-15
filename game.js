const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const menu = document.getElementById("menu");
const gameView = document.getElementById("gameView");
const startButton = document.getElementById("startButton");
const powerupsToggle = document.getElementById("powerupsToggle");
const timerEl = document.getElementById("timer");
const taggerTextEl = document.getElementById("taggerText");
const powerupTextEl = document.getElementById("powerupText");
const restartButton = document.getElementById("restartButton");
const playAgainButton = document.getElementById("playAgainButton");
const overlay = document.getElementById("overlay");
const resultTitle = document.getElementById("resultTitle");
const resultCopy = document.getElementById("resultCopy");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GAME_SECONDS = 100;
const COUNTDOWN_SECONDS = 3;
const GRAVITY = 0.72;
const FRICTION = 0.82;
const AIR_CONTROL = 0.72;
const BASE_MOVE_SPEED = 0.78;
const BASE_MAX_SPEED = 6.2;
const BASE_JUMP_FORCE = 15;
const TAG_COOLDOWN = 0.75;
const POWERUP_INTERVAL = 20;
const POWERUP_DURATION = 5;

const maps = {
  skyline: {
    name: "Skyline Scramble",
    platformTop: "#8190a4",
    platformBottom: "#3b4658",
    spawn1: { x: 116, y: 556 },
    spawn2: { x: 940, y: 556 },
    platforms: [
      { x: 0, y: 612, w: 1100, h: 38, kind: "ground" },
      { x: 84, y: 494, w: 172, h: 22 },
      { x: 360, y: 516, w: 148, h: 22 },
      { x: 682, y: 486, w: 164, h: 22 },
      { x: 926, y: 404, w: 126, h: 22 },
      { x: 188, y: 366, w: 138, h: 22 },
      { x: 498, y: 344, w: 138, h: 22 },
      { x: 782, y: 278, w: 118, h: 22 },
      { x: 58, y: 224, w: 122, h: 22 },
      { x: 350, y: 194, w: 146, h: 22 },
      { x: 612, y: 158, w: 136, h: 22 },
      { x: 918, y: 172, w: 116, h: 22 }
    ]
  },
  cavern: {
    name: "Crystal Cavern",
    platformTop: "#6de3ef",
    platformBottom: "#245767",
    spawn1: { x: 68, y: 556 },
    spawn2: { x: 984, y: 556 },
    platforms: [
      { x: 0, y: 612, w: 1100, h: 38, kind: "ground" },
      { x: 54, y: 512, w: 142, h: 22 },
      { x: 278, y: 462, w: 122, h: 22 },
      { x: 512, y: 516, w: 132, h: 22 },
      { x: 760, y: 456, w: 124, h: 22 },
      { x: 948, y: 516, w: 112, h: 22 },
      { x: 142, y: 354, w: 116, h: 22 },
      { x: 380, y: 318, w: 112, h: 22 },
      { x: 602, y: 356, w: 114, h: 22 },
      { x: 836, y: 300, w: 106, h: 22 },
      { x: 246, y: 196, w: 108, h: 22 },
      { x: 520, y: 178, w: 116, h: 22 },
      { x: 776, y: 166, w: 106, h: 22 }
    ]
  },
  factory: {
    name: "Neon Factory",
    platformTop: "#ff9f7c",
    platformBottom: "#704659",
    spawn1: { x: 120, y: 556 },
    spawn2: { x: 924, y: 556 },
    platforms: [
      { x: 0, y: 612, w: 1100, h: 38, kind: "ground" },
      { x: 72, y: 486, w: 216, h: 22 },
      { x: 410, y: 516, w: 116, h: 22 },
      { x: 648, y: 474, w: 222, h: 22 },
      { x: 938, y: 368, w: 110, h: 22 },
      { x: 230, y: 356, w: 180, h: 22 },
      { x: 536, y: 324, w: 154, h: 22 },
      { x: 782, y: 238, w: 132, h: 22 },
      { x: 52, y: 238, w: 132, h: 22 },
      { x: 344, y: 172, w: 130, h: 22 },
      { x: 612, y: 146, w: 126, h: 22 }
    ]
  }
};

const powerupTypes = [
  { id: "speed", label: "SPEED", color: "#70e000", speed: true },
  { id: "shield", label: "SHIELD", color: "#4dabf7", shield: true },
  { id: "jump", label: "JUMP", color: "#f783ac", jump: true },
  { id: "combo", label: "BOOST", color: "#ffd43b", speed: true, jump: true }
];

const keys = new Set();
let players = [];
let tagger = 2;
let tagCooldown = 0;
let timeLeft = GAME_SECONDS;
let countdownLeft = COUNTDOWN_SECONDS;
let gameState = "menu";
let lastFrame = performance.now();
let selectedMap = maps.skyline;
let powerupsEnabled = false;
let powerups = [];
let nextPowerupSpawn = POWERUP_INTERVAL;

function makePlayer(id, name, x, y, color, controls) {
  return {
    id,
    name,
    x,
    y,
    w: 38,
    h: 52,
    vx: 0,
    vy: 0,
    color,
    controls,
    grounded: false,
    facing: 1,
    effects: {
      speed: 0,
      jump: 0,
      shield: 0
    }
  };
}

function setupMatch() {
  players = [
    makePlayer(1, "Player 1", selectedMap.spawn1.x, selectedMap.spawn1.y, "#4fd1c5", {
      left: "ArrowLeft",
      right: "ArrowRight",
      up: "ArrowUp",
      down: "ArrowDown"
    }),
    makePlayer(2, "Player 2", selectedMap.spawn2.x, selectedMap.spawn2.y, "#ff6b6b", {
      left: "KeyA",
      right: "KeyD",
      up: "KeyW",
      down: "KeyS"
    })
  ];

  tagger = 2;
  tagCooldown = 1;
  timeLeft = GAME_SECONDS;
  countdownLeft = COUNTDOWN_SECONDS;
  powerups = [];
  nextPowerupSpawn = POWERUP_INTERVAL;
  lastFrame = performance.now();
  overlay.classList.add("hidden");
  updateHud();
}

function startFromMenu() {
  startSelectedMatch();
}

function resetGame() {
  startSelectedMatch();
}

function startSelectedMatch() {
  const checkedMap = document.querySelector("input[name='map']:checked");
  selectedMap = maps[checkedMap.value];
  powerupsEnabled = powerupsToggle.checked;
  menu.classList.add("hidden");
  gameView.classList.remove("hidden");
  setupMatch();
  gameState = "countdown";
}

function updateHud() {
  timerEl.textContent = Math.max(0, Math.ceil(timeLeft));
  taggerTextEl.textContent = players.length ? `${getTagger().name} is it` : "Player 2 is it";
  powerupTextEl.textContent = powerupsEnabled ? "Powerups on" : "Powerups off";
}

function getTagger() {
  return players.find((player) => player.id === tagger);
}

function otherPlayer(id) {
  return players.find((player) => player.id !== id);
}

function isPressed(code) {
  return keys.has(code);
}

function updatePlayer(player, dt) {
  tickEffects(player, dt);

  const left = isPressed(player.controls.left);
  const right = isPressed(player.controls.right);
  const jump = isPressed(player.controls.up);
  const control = player.grounded ? 1 : AIR_CONTROL;
  const speedBonus = player.effects.speed > 0 ? 1.38 : 1;
  const jumpBonus = player.effects.jump > 0 ? 1.24 : 1;

  if (left) {
    player.vx -= BASE_MOVE_SPEED * speedBonus * control;
    player.facing = -1;
  }
  if (right) {
    player.vx += BASE_MOVE_SPEED * speedBonus * control;
    player.facing = 1;
  }
  if (jump && player.grounded) {
    player.vy = -BASE_JUMP_FORCE * jumpBonus;
    player.grounded = false;
  }

  player.vx *= player.grounded ? FRICTION : 0.96;
  player.vx = clamp(player.vx, -BASE_MAX_SPEED * speedBonus, BASE_MAX_SPEED * speedBonus);
  player.vy += GRAVITY;

  const steps = Math.ceil(Math.max(Math.abs(player.vx), Math.abs(player.vy)) / 8);
  for (let i = 0; i < steps; i += 1) {
    moveAxis(player, player.vx / steps, 0);
    moveAxis(player, 0, player.vy / steps);
  }

  if (player.y > HEIGHT + 120) {
    const spawn = player.id === 1 ? selectedMap.spawn1 : selectedMap.spawn2;
    player.x = spawn.x;
    player.y = 60;
    player.vx = 0;
    player.vy = 0;
  }
}

function tickEffects(player, dt) {
  for (const key of Object.keys(player.effects)) {
    player.effects[key] = Math.max(0, player.effects[key] - dt);
  }
}

function moveAxis(player, dx, dy) {
  if (dx !== 0) {
    player.x += dx;
    for (const platform of selectedMap.platforms) {
      if (rectsOverlap(player, platform)) {
        if (dx > 0) player.x = platform.x - player.w;
        if (dx < 0) player.x = platform.x + platform.w;
        player.vx = 0;
      }
    }
  }

  if (dy !== 0) {
    player.y += dy;
    player.grounded = false;
    for (const platform of selectedMap.platforms) {
      if (rectsOverlap(player, platform)) {
        if (dy > 0) {
          player.y = platform.y - player.h;
          player.vy = 0;
          player.grounded = true;
        }
        if (dy < 0) {
          player.y = platform.y + platform.h;
          player.vy = 0;
        }
      }
    }
  }

  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  }
  if (player.x + player.w > WIDTH) {
    player.x = WIDTH - player.w;
    player.vx = 0;
  }
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function handleTagging() {
  if (tagCooldown > 0) return;

  const it = getTagger();
  const target = otherPlayer(it.id);
  if (target.effects.shield > 0 && rectsOverlap(it, target)) {
    tagCooldown = 0.45;
    return;
  }

  if (rectsOverlap(it, target)) {
    tagger = target.id;
    tagCooldown = TAG_COOLDOWN;
    updateHud();
  }
}

function updatePowerups(dt) {
  if (!powerupsEnabled) return;

  nextPowerupSpawn -= dt;
  if (nextPowerupSpawn <= 0) {
    spawnPowerup();
    nextPowerupSpawn += POWERUP_INTERVAL;
  }

  for (const player of players) {
    for (let i = powerups.length - 1; i >= 0; i -= 1) {
      if (rectsOverlap(player, powerups[i])) {
        applyPowerup(player, powerups[i].type);
        powerups.splice(i, 1);
      }
    }
  }
}

function spawnPowerup() {
  const ledges = selectedMap.platforms.filter((platform) => platform.kind !== "ground");
  const platform = ledges[Math.floor(Math.random() * ledges.length)];
  const type = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
  const size = 30;
  powerups.push({
    x: platform.x + 16 + Math.random() * Math.max(1, platform.w - size - 32),
    y: platform.y - size - 12,
    w: size,
    h: size,
    type
  });
}

function applyPowerup(player, type) {
  if (type.speed) player.effects.speed = POWERUP_DURATION;
  if (type.jump) player.effects.jump = POWERUP_DURATION;
  if (type.shield) player.effects.shield = POWERUP_DURATION;
}

function endGame() {
  gameState = "finished";
  const loser = getTagger();
  const winner = otherPlayer(loser.id);
  resultTitle.textContent = `${winner.name} Wins`;
  resultCopy.textContent = `${loser.name} was still it when the timer reached 0.`;
  overlay.classList.remove("hidden");
  updateHud();
}

function draw() {
  drawBackground();
  drawPlatforms();
  drawPowerups();
  if (players.length) {
    for (const player of players) drawPlayer(player);
    drawTagArrow(getTagger());
  }
  if (gameState === "countdown") drawCountdown();
  if (gameState === "menu") drawMenuCanvas();
}

function drawBackground() {
  if (selectedMap === maps.cavern) {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, "#221a38");
    gradient.addColorStop(0.56, "#12313b");
    gradient.addColorStop(1, "#08181e");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    for (let i = 0; i < 12; i += 1) {
      ctx.fillStyle = `rgba(109, 227, 239, ${0.1 + (i % 3) * 0.05})`;
      ctx.beginPath();
      ctx.moveTo((i * 103) % WIDTH, 0);
      ctx.lineTo(((i * 103) % WIDTH) + 36, 0);
      ctx.lineTo(((i * 103) % WIDTH) + 18, 120 + (i % 4) * 24);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (selectedMap === maps.factory) {
    ctx.fillStyle = "#151620";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = "rgba(255, 107, 107, 0.18)";
    for (let x = 0; x < WIDTH; x += 92) ctx.fillRect(x, 0, 8, HEIGHT);
    ctx.fillStyle = "rgba(255, 212, 59, 0.12)";
    for (let y = 70; y < HEIGHT; y += 118) ctx.fillRect(0, y, WIDTH, 4);
    return;
  }

  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#213956");
  sky.addColorStop(0.58, "#111923");
  sky.addColorStop(1, "#0d131a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "rgba(255,255,255,0.055)";
  for (let i = 0; i < 48; i += 1) {
    const x = (i * 173) % WIDTH;
    const y = (i * 91) % 310;
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawMenuCanvas() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
  ctx.font = "900 48px Segoe UI, Arial";
  ctx.textAlign = "center";
  ctx.fillText("Choose a map above", WIDTH / 2, HEIGHT / 2 - 10);
  ctx.font = "800 24px Segoe UI, Arial";
  ctx.fillText("Then press Start Game", WIDTH / 2, HEIGHT / 2 + 34);
  ctx.textAlign = "left";
}

function drawPlatforms() {
  for (const platform of selectedMap.platforms) {
    const gradient = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + platform.h);
    gradient.addColorStop(0, platform.kind === "ground" ? selectedMap.platformTop : lighten(selectedMap.platformTop));
    gradient.addColorStop(1, platform.kind === "ground" ? selectedMap.platformBottom : selectedMap.platformBottom);
    ctx.fillStyle = gradient;
    roundRect(platform.x, platform.y, platform.w, platform.h, 7);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    roundRect(platform.x + 5, platform.y + 4, platform.w - 10, 4, 3);
    ctx.fill();
  }
}

function drawPowerups() {
  for (const powerup of powerups) {
    const pulse = Math.sin(performance.now() / 130) * 2;
    ctx.save();
    ctx.translate(powerup.x + powerup.w / 2, powerup.y + powerup.h / 2);
    ctx.fillStyle = powerup.type.color;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#11151c";
    ctx.font = "900 9px Segoe UI, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(powerup.type.label.slice(0, 2), 0, 1);
    ctx.restore();
  }
}

function drawPlayer(player) {
  ctx.save();
  ctx.translate(player.x + player.w / 2, player.y + player.h / 2);

  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  ctx.beginPath();
  ctx.ellipse(0, player.h / 2 + 5, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (player.effects.shield > 0) {
    ctx.strokeStyle = "rgba(77, 171, 247, 0.86)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = player.color;
  roundRect(-player.w / 2, -player.h / 2, player.w, player.h, 8);
  ctx.fill();

  if (player.effects.speed > 0 || player.effects.jump > 0) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
    ctx.fillRect(-player.w / 2 + 5, -player.h / 2 + 6, player.w - 10, 5);
  }

  ctx.fillStyle = "#10151c";
  ctx.fillRect(player.facing === 1 ? 6 : -11, -11, 6, 6);
  ctx.fillRect(player.facing === 1 ? -1 : 4, -11, 6, 6);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-11, 11);
  ctx.quadraticCurveTo(0, 18, 12, 10);
  ctx.stroke();

  ctx.restore();
}

function drawTagArrow(player) {
  const bob = Math.sin(performance.now() / 150) * 4;
  const cx = player.x + player.w / 2;
  const top = player.y - 30 + bob;

  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.moveTo(cx, top + 24);
  ctx.lineTo(cx - 15, top);
  ctx.lineTo(cx + 15, top);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#211a08";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawCountdown() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 120px Segoe UI, Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(Math.ceil(countdownLeft), WIDTH / 2, HEIGHT / 2);
  ctx.font = "900 28px Segoe UI, Arial";
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.fillText(selectedMap.name, WIDTH / 2, HEIGHT / 2 + 88);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function lighten(color) {
  return color;
}

function loop(now) {
  const dt = Math.min(0.033, (now - lastFrame) / 1000);
  lastFrame = now;

  if (gameState === "countdown") {
    countdownLeft -= dt;
    if (countdownLeft <= 0) {
      gameState = "playing";
      lastFrame = now;
    }
  } else if (gameState === "playing") {
    timeLeft -= dt;
    tagCooldown = Math.max(0, tagCooldown - dt);
    for (const player of players) updatePlayer(player, dt);
    updatePowerups(dt);
    handleTagging();

    if (timeLeft <= 0) {
      timeLeft = 0;
      endGame();
    } else {
      updateHud();
    }
  }

  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  const activeCodes = [
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "KeyW",
    "KeyA",
    "KeyS",
    "KeyD"
  ];
  if (activeCodes.includes(event.code)) {
    event.preventDefault();
    keys.add(event.code);
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

document.querySelectorAll("input[name='map']").forEach((input) => {
  input.addEventListener("change", () => {
    document.querySelectorAll(".map-card").forEach((card) => card.classList.remove("selected"));
    input.closest(".map-card").classList.add("selected");
    selectedMap = maps[input.value];
  });
});

startButton.addEventListener("click", startFromMenu);
restartButton.addEventListener("click", resetGame);
playAgainButton.addEventListener("click", resetGame);

setupMatch();
gameState = "menu";
requestAnimationFrame(loop);
