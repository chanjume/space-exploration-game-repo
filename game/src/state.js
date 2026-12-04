// The game state: one object holding the world, the ship, the scanner, the
// log and the clock, plus the rules that turn a flight into a survey —
// collisions, flare drain, docking, winning and losing.
import { buildWorld, planetInRange, insideFlare, WIN_CARGO } from './world.js';
import { createShip, updateShip, minePlanet, dockAtStation } from './ship.js';
import { createScanner, startScan, updateScanner, scanInterrupted, cancelScan } from './scan.js';
import { createLog, logEntry, logDelivery, logDiscovery } from './log.js';

export function createGame() {
  const world = buildWorld();
  const ship = createShip(world.station.x + 120, world.station.y + 90);
  return {
    world,
    ship,
    scanner: createScanner(),
    log: createLog(),
    audio: null,
    phase: 'title', // title | playing | won | lost
    sol: 1,
    elapsed: 0,
    time: 0,
    warnedLowFuel: false,
    rescueTimer: 0,
  };
}

export function startGame(state) {
  state.phase = 'playing';
  logEntry(state.log, state.sol, 'Kestrel-9 launched from Hearth Station. Survey the seven planets.', 'info');
  logEntry(state.log, state.sol, 'Objective: scan planets, mine He-3, deliver 120 units home.', 'info');
}

// One simulation step while the game is playing.
export function updateGame(state, keys, dt, sounds) {
  if (state.phase !== 'playing') return;
  const { ship, world, scanner } = state;
  state.elapsed += dt;
  state.time += dt;
  state.sol = 1 + Math.floor(state.elapsed / 75);
  ship.mining = false;

  updateShip(ship, keys, dt);

  // Solar flares sip fuel from any ship that lingers inside them.
  if (insideFlare(world, ship.x, ship.y)) {
    ship.fuel = Math.max(0, ship.fuel - 3 * dt);
  }

  // Asteroids dent the hull; a slow bump is a warning, a fast one hurts.
  for (const a of world.asteroids) {
    a.angle += a.spin * dt;
    const d = Math.hypot(a.x - ship.x, a.y - ship.y);
    if (d < a.r + 14) {
      const speed = Math.hypot(ship.vx, ship.vy);
      if (speed > 60) {
        ship.hull -= Math.min(18, speed * 0.06);
        ship.vx *= -0.5;
        ship.vy *= -0.5;
        logEntry(state.log, state.sol, 'Hull strike on an asteroid — slow down in the belt.', 'warn');
        sounds.warning();
      }
    }
  }

  // Scanning.
  if (scanInterrupted(scanner, ship)) {
    cancelScan(scanner);
    logEntry(state.log, state.sol, 'Scan lost — drifted out of range.', 'warn');
  }
  updateScanner(scanner, world, ship, state.log, state.sol, dt, (planet) => {
    sounds.discovery();
    if (planet.anomaly) logDiscovery(state.log, state.sol, `Survey note: ${planet.discovery}`);
  });

  // Mining while Space is held near a planet.
  if (keys.has('Space')) {
    const planet = planetInRange(world, ship.x, ship.y, 220);
    if (planet) {
      const got = minePlanet(ship, planet, dt);
      if (got > 0 && Math.random() < dt * 2) sounds.mine();
      if (planet.helium - planet.mined <= 0 && !planet.depleted) {
        planet.depleted = true;
        logEntry(state.log, state.sol, `${planet.name}'s vein is exhausted — move on.`, 'warn');
      }
    }
  }

  // Docking: slow and close to Hearth Station sells the cargo.
  const dockDist = Math.hypot(world.station.x - ship.x, world.station.y - ship.y);
  const speed = Math.hypot(ship.vx, ship.vy);
  if (dockDist < world.station.radius + 46 && speed < 90 && ship.cargo > 0) {
    const before = ship.delivered;
    const earned = dockAtStation(ship);
    logDelivery(state.log, state.sol, earned, ship.delivered - before);
    sounds.delivery();
    if (ship.delivered >= WIN_CARGO) {
      state.phase = 'won';
      logEntry(state.log, state.sol, 'Contract complete — the Kestrel-9 survey is a success.', 'good');
    }
  }

  // Low-fuel warning, once per dip below a quarter tank.
  if (ship.fuel < 25 && !state.warnedLowFuel) {
    state.warnedLowFuel = true;
    logEntry(state.log, state.sol, 'WARNING: fuel below 25% — return to Hearth Station.', 'warn');
    sounds.warning();
  }
  if (ship.fuel > 40) state.warnedLowFuel = false;

  // Out of fuel and barely moving: the rescue clock runs.
  if (ship.fuel <= 0 && speed < 12) {
    state.rescueTimer += dt;
    if (state.rescueTimer > 8) state.phase = 'lost';
  } else {
    state.rescueTimer = 0;
  }
  if (ship.hull <= 0) state.phase = 'lost';
}

export function resetGame(state) {
  const fresh = createGame();
  Object.assign(state, fresh);
  startGame(state);
}
