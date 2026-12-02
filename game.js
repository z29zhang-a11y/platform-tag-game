const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const menu = document.getElementById("menu");
const gameView = document.getElementById("gameView");
const overlay = document.getElementById("overlay");
const score1El = document.getElementById("score1");
const score2El = document.getElementById("score2");
const roundLabelEl = document.getElementById("roundLabel");
const matchTargetEl = document.getElementById("matchTarget");
const resultTitle = document.getElementById("resultTitle");

const WIDTH = 1100;
const HEIGHT = 650;
const GROUND_Y = 610;
const GRAVITY = 0.58;
const PLAYER_W = 48;
const PLAYER_H = 62;
const BALL_R = 20;

const courts = {
  sunset: { sky: ["#718ab8", "#d59a79"], ground: "#bd9c64", line: "#f7ecda", board: "#f1ede1", accent: "#ef6b45" },
  neon: { sky: ["#171b43", "#71346a"], ground: "#24283e", line: "#67d9df", board: "#c6edee", accent: "#f06a9a" },
  ice: { sky: ["#b9dfe5", "#edf7f3"], ground: "#b9dce0", line: "#efffff", board: "#eff6f3", accent: "#5e9ed1" }
};

const keys = new Set();
let court = courts.sunset;
let courtName = "sunset";
let targetScore = 5;
let scores = [0, 0];
let round = 1;
let gameState = "menu";
let countdown = 3;
let roundTimer = 0;
let lastFrame = performance.now();
let players = [];
let ball;
let platforms = [];
let celebration = null;

function makePlayer(id, x, color) {
  return {
    id,
    x,
    y: GROUND_Y - PLAYER_H,
    vx: 0,
    vy: 0,
    w: PLAYER_W,
    h: PLAYER_H,
    color,
    grounded: false,
    facing: id === 1 ? 1 : -1,
    angle: 0,
    angularVelocity: 0,
    shootCooldown: 0
  };
}

function resetPlayers() {
  players = [
    makePlayer(1, 250, "#ef6b45"),
    makePlayer(2, 800, "#397ed0")
  ];
  players[0].facing = 1;
  players[1].facing = -1;
}

function resetRound(scoredBy = 0) {
  resetPlayers();
  ball = { x: WIDTH / 2, y: 180, vx: (Math.random() - 0.5) * 3, vy: -1, r: BALL_R, spin: 0 };
  platforms = [];

  if (courtName === "neon" && Math.random() > 0.5) {
    platforms.push({ x: 450, y: 430, w: 200, h: 18 });
  } else if (courtName === "sunset" && Math.random() > 0.72) {
    platforms.push({ x: 360, y: 470, w: 380, h: 16 });
  } else if (courtName === "ice" && Math.random() > 0.55) {
    platforms.push({ x: 470, y: 390, w: 160, h: 16 });
  }

  if (scoredBy) ball.vx = scoredBy === 1 ? 3 : -3;
  countdown = 2.7;
  gameState = "countdown";
  roundTimer = 0;
  updateHud();
}

function startMatch() {
  scores = [0, 0];
  round = 1;
  menu.classList.add("hidden");
  gameView.classList.remove("hidden");
  overlay.classList.add("hidden");
  resetRound();
}

function updateHud() {
  score1El.textContent = scores[0];
  score2El.textContent = scores[1];
  roundLabelEl.textContent = `ROUND ${round}`;
  matchTargetEl.textContent = `FIRST TO ${targetScore}`;
}

function isPressed(code) {
  return keys.has(code);
}

function updatePlayer(player, dt) {
  const controls = player.id === 1
    ? { left: "KeyA", right: "KeyD", jump: "KeyW", shoot: "KeyS" }
    : { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", shoot: "ArrowDown" };

  player.shootCooldown = Math.max(0, player.shootCooldown - dt);

  if (isPressed(controls.left)) {
    player.vx -= player.grounded ? 1.15 : 0.82;
    player.facing = -1;
  }
  if (isPressed(controls.right)) {
    player.vx += player.grounded ? 1.15 : 0.82;
    player.facing = 1;
  }
  if (isPressed(controls.jump) && player.grounded) {
    player.vy = -17.2;
    player.grounded = false;
    player.angularVelocity = player.facing * 0.055;
  }
  if (isPressed(controls.shoot) && player.shootCooldown <= 0) {
    attemptShoot(player);
  }

  player.vx *= player.grounded ? 0.76 : 0.97;
  player.vx = clamp(player.vx, -9.2, 9.2);
  player.vy += GRAVITY;

  if (!player.grounded) {
    player.angularVelocity += player.vx * 0.0009;
  }
  player.angularVelocity *= 0.985;
  player.angle = clamp(player.angle + player.angularVelocity, -0.55, 0.55);
  if (player.grounded) {
    player.angle *= 0.72;
  }

  movePlayer(player, player.vx, 0);
  movePlayer(player, 0, player.vy);

  player.x = clamp(player.x, 20, WIDTH - player.w - 20);
  if (player.y > HEIGHT + 100) {
    player.x = player.id === 1 ? 250 : 800;
    player.y = GROUND_Y - PLAYER_H;
    player.vx = 0;
    player.vy = 0;
  }
}

function movePlayer(player, dx, dy) {
  if (dx) {
    player.x += dx;
  }
  if (dy) {
    player.y += dy;
    player.grounded = false;
  }

  const colliders = [{ x: 0, y: GROUND_Y, w: WIDTH, h: 40 }, ...platforms];
  for (const box of colliders) {
    if (rectsOverlap(player, box)) {
      if (dy > 0) {
        player.y = box.y - player.h;
        player.vy = 0;
        player.grounded = true;
      } else if (dy < 0) {
        player.y = box.y + box.h;
        player.vy = 0;
      } else if (dx > 0) {
        player.x = box.x - player.w;
        player.vx = 0;
      } else if (dx < 0) {
        player.x = box.x + box.w;
        player.vx = 0;
      }
    }
  }

  collideBallWithPlayer(player);
}

function collideBallWithPlayer(player) {
  const cx = player.x + player.w / 2;
  const cy = player.y + player.h / 2;
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const rx = player.w / 2 + ball.r * 0.58;
  const ry = player.h / 2 + ball.r * 0.58;
  if (Math.abs(dx) < rx && Math.abs(dy) < ry) {
    const nx = dx / rx;
    const ny = dy / ry;
    const overlapX = rx - Math.abs(dx);
    const overlapY = ry - Math.abs(dy);
    if (overlapX < overlapY) {
      ball.x += dx < 0 ? -overlapX : overlapX;
    } else {
      ball.y += dy < 0 ? -overlapY : overlapY;
    }
    const push = 5.4 + Math.abs(player.vx) * 0.38;
    ball.vx += nx * push + player.vx * 0.65;
    ball.vy += ny * 4.2 + player.vy * 0.25;
  }
}

function attemptShoot(player) {
  const handX = player.x + player.w / 2 + player.facing * (player.w * 0.72);
  const handY = player.y + player.h * 0.38;
  const dx = ball.x - handX;
  const dy = ball.y - handY;
  const distance = Math.hypot(dx, dy);

  if (distance > 108) return;

  player.shootCooldown = 0.42;
  const targetX = player.id === 1 ? 968 : 132;
  const targetY = 322;
  let shotX = targetX - ball.x;
  let shotY = targetY - ball.y;
  const shotDistance = Math.max(1, Math.hypot(shotX, shotY));

  ball.vx = (shotX / shotDistance) * 10.8 + player.facing * 2.2;
  ball.vy = (shotY / shotDistance) * 10.2 - 7.4;
  ball.x += player.facing * 12;

  player.angularVelocity = -player.facing * 0.16;
  player.vx -= player.facing * 0.7;
}

function updateBall(dt) {
  ball.vy += GRAVITY;
  ball.x += ball.vx * dt * 60;
  ball.y += ball.vy * dt * 60;
  ball.vx *= 0.995;
  ball.spin += ball.vx * 0.02;

  if (ball.x - ball.r < 18) {
    ball.x = 18 + ball.r;
    ball.vx = Math.abs(ball.vx) * 0.78;
  }
  if (ball.x + ball.r > WIDTH - 18) {
    ball.x = WIDTH - 18 - ball.r;
    ball.vx = -Math.abs(ball.vx) * 0.78;
  }
  if (ball.y - ball.r < 0) {
    ball.y = ball.r;
    ball.vy = Math.abs(ball.vy) * 0.75;
  }
  if (ball.y + ball.r > GROUND_Y) {
    ball.y = GROUND_Y - ball.r;
    ball.vy = -Math.abs(ball.vy) * 0.74;
    ball.vx *= 0.985;
  }

  for (const box of platforms) collideCircleBox(ball, box);
  collideHoop(132, 332);
  collideHoop(968, 332);
  collideBackboard(72, 205, 16, 145);
  collideBackboard(1012, 205, 16, 145);
}

function collideCircleBox(circle, box) {
  const nearestX = clamp(circle.x, box.x, box.x + box.w);
  const nearestY = clamp(circle.y, box.y, box.y + box.h);
  const dx = circle.x - nearestX;
  const dy = circle.y - nearestY;
  const dist = Math.hypot(dx, dy);
  if (dist < circle.r) {
    if (dist === 0) {
      circle.y = box.y - circle.r;
      circle.vy = -Math.abs(circle.vy) * 0.72;
      return;
    }
    const nx = dx / dist;
    const ny = dy / dist;
    circle.x = nearestX + nx * circle.r;
    circle.y = nearestY + ny * circle.r;
    const dot = circle.vx * nx + circle.vy * ny;
    circle.vx -= 1.7 * dot * nx;
    circle.vy -= 1.7 * dot * ny;
  }
}

function collideHoop(cx, cy) {
  for (const side of [-1, 1]) {
    const px = cx + side * 58;
    const dx = ball.x - px;
    const dy = ball.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < ball.r + 7) {
      const nx = dx / (dist || 1);
      const ny = dy / (dist || 1);
      ball.x = px + nx * (ball.r + 7);
      ball.y = cy + ny * (ball.r + 7);
      const dot = ball.vx * nx + ball.vy * ny;
      ball.vx -= 1.8 * dot * nx;
      ball.vy -= 1.8 * dot * ny;
    }
  }
}

function collideBackboard(x, y, w, h) {
  collideCircleBox(ball, { x, y, w, h });
}

function checkBasket() {
  if (roundTimer < 0.55) return;
  if (ball.x < 132 && ball.y > 332 && ball.y < 470 && ball.vy > 0) scorePoint(2);
  if (ball.x > 968 && ball.y > 332 && ball.y < 470 && ball.vy > 0) scorePoint(1);
}

function scorePoint(playerId) {
  if (gameState !== "playing") return;
  scores[playerId - 1] += 1;
  celebration = { playerId, time: 1.8 };
  updateHud();

  if (scores[playerId - 1] >= targetScore) {
    gameState = "finished";
    resultTitle.textContent = `PLAYER ${playerId} WINS!`;
    overlay.classList.remove("hidden");
  } else {
    round += 1;
    gameState = "scored";
  }
}

function update(dt) {
  if (gameState === "countdown") {
    countdown -= dt;
    if (countdown <= 0) {
      countdown = 0;
      gameState = "playing";
    }
  } else if (gameState === "playing") {
    roundTimer += dt;
    for (const player of players) updatePlayer(player, dt);
    updateBall(dt);
    checkBasket();
  } else if (gameState === "scored") {
    if (!celebration) celebration = { playerId: 1, time: 1 };
    celebration.time -= dt;
    if (celebration.time <= 0) {
      celebration = null;
      resetRound();
    }
  }

  if (celebration) celebration.time -= gameState === "playing" ? 0 : 0;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function draw() {
  drawCourt();
  drawBackboards();
  drawPlatforms();
  drawHoops();
  for (const player of players) drawPlayer(player);
  drawBall();

  if (gameState === "countdown") drawCountdown();
  if (gameState === "scored" && celebration) drawScoreCelebration();
}

function drawCourt() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, court.sky[0]);
  gradient.addColorStop(1, court.sky[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  if (courtName === "sunset") {
    ctx.fillStyle = "rgba(255, 205, 114, 0.7)";
    ctx.beginPath();
    ctx.arc(870, 150, 58, 0, Math.PI * 2);
    ctx.fill();
  } else if (courtName === "neon") {
    ctx.strokeStyle = "rgba(111, 224, 231, 0.12)";
    ctx.lineWidth = 2;
    for (let x = -100; x < WIDTH; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 600, HEIGHT);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 30; i++) {
      const x = (i * 173) % WIDTH;
      const y = (i * 97) % 360;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = court.ground;
  ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(0, GROUND_Y, WIDTH, 8);

  ctx.strokeStyle = court.line;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(WIDTH / 2, GROUND_Y, 106, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2, 504);
  ctx.lineTo(WIDTH / 2, GROUND_Y);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawBackboards() {
  ctx.fillStyle = court.board;
  ctx.strokeStyle = "#5a6170";
  ctx.lineWidth = 7;
  ctx.fillRect(72, 205, 16, 145);
  ctx.strokeRect(72, 205, 16, 145);
  ctx.fillRect(1012, 205, 16, 145);
  ctx.strokeRect(1012, 205, 16, 145);

  ctx.strokeStyle = "#ef6b45";
  ctx.lineWidth = 5;
  ctx.strokeRect(80, 248, 48, 42);
  ctx.strokeRect(972, 248, 48, 42);
}

function drawPlatforms() {
  for (const platform of platforms) {
    ctx.fillStyle = court.accent;
    ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(platform.x + 5, platform.y + 4, platform.w - 10, 4);
  }
}

function drawHoops() {
  ctx.strokeStyle = "#ef5b55";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(132 - 58, 332);
  ctx.lineTo(132 + 58, 332);
  ctx.moveTo(968 - 58, 332);
  ctx.lineTo(968 + 58, 332);
  ctx.stroke();

  ctx.strokeStyle = "rgba(247,236,218,0.72)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(132, 332, 58, 0.06, Math.PI - 0.06);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(968, 332, 58, 0.06, Math.PI - 0.06);
  ctx.stroke();

  ctx.fillStyle = "#b9bdc3";
  ctx.fillRect(88, 205, 8, 127);
  ctx.fillRect(1004, 205, 8, 127);
}

function drawPlayer(player) {
  ctx.save();
  ctx.translate(player.x + player.w / 2, player.y + player.h / 2);
  ctx.rotate(player.angle);
  ctx.fillStyle = "rgba(16,22,29,0.25)";
  ctx.beginPath();
  ctx.ellipse(0, player.h / 2 + 8, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(player.facing, 1);
  ctx.fillStyle = player.color;
  ctx.beginPath();
  ctx.roundRect(-player.w / 2, -player.h / 2, player.w, player.h, 10);
  ctx.fill();
  ctx.fillStyle = "#f7ecda";
  ctx.fillRect(-18, -17, 36, 12);
  ctx.fillStyle = "#17202b";
  ctx.fillRect(7, -12, 7, 7);
  ctx.fillRect(-14, 12, 28, 7);
  ctx.fillStyle = "#f7ecda";
  ctx.fillRect(-20, 18, 40, 5);
  ctx.restore();
}

function drawBall() {
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.spin);
  ctx.fillStyle = "#ed7d42";
  ctx.beginPath();
  ctx.arc(0, 0, ball.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2c2630";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-ball.r, 0);
  ctx.lineTo(ball.r, 0);
  ctx.moveTo(0, -ball.r);
  ctx.lineTo(0, ball.r);
  ctx.arc(0, 0, ball.r * 0.72, 0.2, 1.6);
  ctx.stroke();
  ctx.restore();
}

function drawCountdown() {
  ctx.fillStyle = "rgba(16,22,29,0.18)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#f7ecda";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 120px Arial Black, Arial";
  ctx.fillText(Math.ceil(countdown), WIDTH / 2, HEIGHT / 2);
  ctx.font = "900 18px Arial Black, Arial";
  ctx.fillStyle = "#ffc83d";
  ctx.fillText(`ROUND ${round}`, WIDTH / 2, HEIGHT / 2 + 86);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawScoreCelebration() {
  ctx.fillStyle = "rgba(16,22,29,0.24)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#ffc83d";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 72px Arial Black, Arial";
  ctx.fillText(`PLAYER ${celebration.playerId} SCORES!`, WIDTH / 2, HEIGHT / 2);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function loop(now) {
  const dt = Math.min(0.033, (now - lastFrame) / 1000);
  lastFrame = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", event => {
  const codes = ["KeyA", "KeyD", "KeyW", "KeyS", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (codes.includes(event.code)) {
    event.preventDefault();
    keys.add(event.code);
  }
});
window.addEventListener("keyup", event => keys.delete(event.code));

document.querySelectorAll("input[name='court']").forEach(input => {
  input.addEventListener("change", () => {
    document.querySelectorAll(".court-card").forEach(card => card.classList.remove("selected"));
    input.closest(".court-card").classList.add("selected");
  });
});

document.querySelectorAll(".score-choice").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".score-choice").forEach(item => item.classList.remove("selected"));
    button.classList.add("selected");
  });
});

function setCourt() {
  courtName = document.querySelector("input[name='court']:checked").value;
  court = courts[courtName];
  targetScore = Number(document.querySelector(".score-choice.selected").dataset.score);
}

document.getElementById("startButton").addEventListener("click", () => {
  setCourt();
  startMatch();
});

document.getElementById("menuButton").addEventListener("click", () => {
  gameState = "menu";
  gameView.classList.add("hidden");
  menu.classList.remove("hidden");
});

document.getElementById("playAgainButton").addEventListener("click", startMatch);
document.getElementById("backButton").addEventListener("click", () => {
  overlay.classList.add("hidden");
  gameView.classList.add("hidden");
  menu.classList.remove("hidden");
  gameState = "menu";
});

const touchMap = { a: "KeyA", d: "KeyD", w: "KeyW", s: "KeyS", left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown" };
document.querySelectorAll(".touch-controls button").forEach(button => {
  const code = touchMap[button.dataset.control];
  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    keys.add(code);
  });
  const release = event => {
    event.preventEvent?.();
    keys.delete(code);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
});

resetPlayers();
ball = { x: 550, y: 180, vx: 0, vy: 0, r: BALL_R, spin: 0 };
requestAnimationFrame(loop);
