// Kestrel-9: Helium Harvest — bootstrap, the game loop, keyboard and mouse
// input, the camera, and the staged screenshot states (?shot=cover|scan|
// mine|discovery) that render one frozen, legible moment of the game.
import { createGame, startGame, updateGame, resetGame } from './state.js';
import { drawSpace, drawMinimap } from './render.js';
import { drawHud, drawTitleScreen, drawEndScreen } from './hud.js';
import { startScan } from './scan.js';
import { logEntry } from './log.js';
import { createAudio, playScanSound, playDiscoverySound, playMineSound, playDeliverySound, playWarningSound, toggleMute } from './audio.js';
import { WORLD_WIDTH, WORLD_HEIGHT } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const state = createGame();
state.audio = createAudio();
const sounds = {
  scan: () => playScanSound(state.audio),
  discovery: () => playDiscoverySound(state.audio),
  mine: () => playMineSound(state.audio),
  delivery: () => playDeliverySound(state.audio),
  warning: () => playWarningSound(state.audio),
};

const keys = new Set();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let camera = { x: 0, y: 0 };
let lastTime = performance.now();
let staged = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

window.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
  if (event.repeat) return;
  keys.add(event.code);
  if (event.code === 'KeyM') toggleMute(state.audio);
  if (event.code === 'Enter' && state.phase === 'title') startGame(state);
  if (event.code === 'KeyR' && (state.phase === 'won' || state.phase === 'lost')) resetGame(state);
  if (event.code === 'KeyE' && state.phase === 'playing' && !state.scanner.active) {
    if (startScan(state.scanner, state.world, state.ship)) sounds.scan();
    else logEntry(state.log, state.sol, 'Scan found nothing in range — fly closer to a planet.', 'warn');
  }
});
window.addEventListener('keyup', (event) => keys.delete(event.code));
canvas.addEventListener('mousedown', () => {
  if (state.phase === 'title') startGame(state);
});

// A staged state freezes one moment of play for a screenshot: the ship,
// the numbers and the log are placed exactly, then nothing moves.
function stageShot(name) {
  const { ship, world, log } = state;
  startGame(state);
  state.phase = 'playing';
  staged = true;
  if (name === 'cover') {
    ship.x = 800; ship.y = 750; ship.vx = 90; ship.vy = 30; ship.angle = -0.5;
    ship.fuel = 68; ship.cargo = 42; ship.credits = 504; ship.delivered = 42;
    ship.thrusting = true;
    world.planets[1].scanned = true;
    world.planets[0].scanned = true;
    logEntry(log, 1, 'Scanned Vireo: He-3 vein 18 units. Calm shallows — good first survey.', 'scan');
    logEntry(log, 1, 'Delivered 42 He-3 to Hearth Station — +504 credits.', 'good');
    logEntry(log, 1, 'Scanned Thalos: He-3 vein 34 units. Dust storms scour the low orbit.', 'scan');
    state.elapsed = 214;
  } else if (name === 'scan') {
    ship.x = 2380; ship.y = 860; ship.vx = 0; ship.vy = 0; ship.angle = 0.6;
    ship.fuel = 74; ship.cargo = 18; ship.credits = 216; ship.delivered = 18;
    world.planets[0].scanned = true;
    world.planets[2].scanned = false;
    state.scanner.active = true;
    state.scanner.progress = 0.62;
    state.scanner.target = world.planets[2];
    logEntry(log, 2, 'Scanned Vireo: He-3 vein 18 units. Calm shallows — good first survey.', 'scan');
    logEntry(log, 2, 'Mire spore clouds ahead — scanners will fog. Approach slow.', 'info');
    state.elapsed = 388;
  } else if (name === 'mine') {
    const keth = world.planets[3];
    ship.x = keth.x - keth.radius - 130; ship.y = keth.y + 60; ship.vx = 0; ship.vy = 0; ship.angle = 0.1;
    ship.fuel = 57; ship.cargo = 49; ship.credits = 588; ship.delivered = 49;
    ship.mining = true;
    keth.scanned = true;
    keth.mined = 31;
    world.planets[0].scanned = true;
    world.planets[1].scanned = true;
    logEntry(log, 3, 'Scanned Keth: He-3 vein 55 units. Ring debris — mind the rocks.', 'scan');
    logEntry(log, 3, 'Anomaly on Keth: Ring shepherd moon — a perfect slingshot lane.', 'find');
    logEntry(log, 3, 'Mining Keth — He-3 flowing into the hold.', 'info');
    state.elapsed = 512;
  } else if (name === 'discovery') {
    const pyrrhos = world.planets[6];
    ship.x = pyrrhos.x - pyrrhos.radius - 190; ship.y = pyrrhos.y - 120; ship.vx = 0; ship.vy = 0; ship.angle = 0.9;
    ship.fuel = 44; ship.cargo = 58; ship.credits = 1056; ship.delivered = 88;
    pyrrhos.scanned = true;
    pyrrhos.mined = 12;
    for (const p of world.planets) p.scanned = true;
    logEntry(log, 4, 'Scanned Sable: He-3 vein 61 units. Magnetic storms scramble the compass.', 'scan');
    logEntry(log, 4, 'Anomaly on Pyrrhos: Crimson crystal spire — the survey\'s prize find.', 'find');
    logEntry(log, 4, 'Survey note: Pyrrhos bleeds He-3 from cracks in its burning crust.', 'find');
    logEntry(log, 4, '32 He-3 left to the contract — one more run home.', 'info');
    state.elapsed = 743;
    state.scanner.result = pyrrhos;
    state.scanner.resultAge = 2;
  }
  state.sol = 1 + Math.floor(state.elapsed / 75);
}

function updateCamera() {
  const w = canvas.width;
  const h = canvas.height;
  camera.x = Math.max(0, Math.min(WORLD_WIDTH - w, state.ship.x - w / 2));
  camera.y = Math.max(0, Math.min(WORLD_HEIGHT - h, state.ship.y - h / 2));
  if (WORLD_WIDTH < w) camera.x = (WORLD_WIDTH - w) / 2;
  if (WORLD_HEIGHT < h) camera.y = (WORLD_HEIGHT - h) / 2;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!staged) {
    updateGame(state, keys, dt, sounds);
  }
  updateCamera();
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  drawSpace(ctx, state.world, state.ship, state.scanner, camera, state.time);
  ctx.restore();
  const mapSize = 190;
  drawMinimap(ctx, state.world, state.ship, canvas.width - mapSize * (WORLD_WIDTH / WORLD_HEIGHT) - 14, 58, mapSize);
  if (state.phase === 'title') drawTitleScreen(ctx, canvas.width, canvas.height);
  else if (state.phase === 'won' || state.phase === 'lost') {
    drawHud(ctx, state, canvas.width, canvas.height);
    drawEndScreen(ctx, canvas.width, canvas.height, state.phase === 'won', state.ship);
  } else {
    drawHud(ctx, state, canvas.width, canvas.height);
  }
  statusLine.textContent = `Sol ${state.sol}. Fuel ${Math.round(state.ship.fuel)} percent. Helium-3 cargo ${Math.floor(state.ship.cargo)}. Credits ${state.ship.credits}.`;
  requestAnimationFrame(frame);
}

if (shot) stageShot(shot);
requestAnimationFrame(frame);
