// The scanner: a pulse that travels out from the ship, reads a planet and
// answers with its vein, its hazard and any anomaly. Scanning costs a little
// fuel and takes a moment — the answer is worth the wait.
import { planetInRange } from './world.js';
import { logScan } from './log.js';

export const SCAN_RANGE = 620;
export const SCAN_TIME = 1.6;

export function createScanner() {
  return { active: false, progress: 0, pulse: 0, target: null, result: null, resultAge: 0 };
}

// Begin a scan. Returns false when there is nothing in range to scan.
export function startScan(scanner, world, ship) {
  const target = planetInRange(world, ship.x, ship.y, SCAN_RANGE);
  if (!target) return false;
  scanner.active = true;
  scanner.progress = 0;
  scanner.pulse = 0;
  scanner.target = target;
  scanner.result = null;
  return true;
}

export function updateScanner(scanner, world, ship, log, sol, dt, onFound) {
  if (!scanner.active) {
    if (scanner.result) scanner.resultAge += dt;
    return;
  }
  scanner.progress += dt / SCAN_TIME;
  scanner.pulse += dt;
  if (scanner.progress >= 1) {
    scanner.active = false;
    scanner.pulse = 0;
    const planet = scanner.target;
    planet.scanned = true;
    scanner.result = planet;
    scanner.resultAge = 0;
    logScan(log, sol, planet);
    onFound(planet);
  }
}

// The scan is finished when the ship drifts out of range mid-pulse.
export function scanInterrupted(scanner, ship) {
  if (!scanner.active || !scanner.target) return false;
  return Math.hypot(scanner.target.x - ship.x, scanner.target.y - ship.y) - scanner.target.radius > SCAN_RANGE + 40;
}

export function cancelScan(scanner) {
  scanner.active = false;
  scanner.progress = 0;
  scanner.target = null;
}
