// The survey ship Kestrel-9: thrust, drift, fuel burn and docking. Physics is
// deliberately Newtonian — thrust adds velocity, nothing slows the ship except
// the brake — so a route is a decision about fuel, not just distance.
import { clamp } from './random.js';

export const SHIP_THRUST = 240;
export const SHIP_TURN = 3.4;
export const SHIP_MAX_SPEED = 420;

export function createShip(x, y) {
  return {
    x, y, vx: 0, vy: 0, angle: -Math.PI / 2,
    fuel: 100, cargo: 0, credits: 0, delivered: 0,
    thrusting: false, braking: false, mining: false,
    hull: 100, docked: false,
  };
}

// Advance the ship one step. `keys` is the live input set; `dt` seconds.
export function updateShip(ship, keys, dt) {
  ship.thrusting = false;
  ship.braking = false;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) ship.angle -= SHIP_TURN * dt;
  if (keys.has('ArrowRight') || keys.has('KeyD')) ship.angle += SHIP_TURN * dt;
  if (keys.has('ArrowUp') || keys.has('KeyW')) {
    if (ship.fuel > 0) {
      ship.vx += Math.cos(ship.angle) * SHIP_THRUST * dt;
      ship.vy += Math.sin(ship.angle) * SHIP_THRUST * dt;
      ship.fuel = Math.max(0, ship.fuel - 5.5 * dt);
      ship.thrusting = true;
    }
  }
  if (keys.has('ArrowDown') || keys.has('KeyS')) {
    ship.vx *= Math.pow(0.12, dt);
    ship.vy *= Math.pow(0.12, dt);
    ship.braking = true;
  }
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP_MAX_SPEED) {
    ship.vx = (ship.vx / speed) * SHIP_MAX_SPEED;
    ship.vy = (ship.vy / speed) * SHIP_MAX_SPEED;
  }
  ship.x = clamp(ship.x + ship.vx * dt, 40, 4160);
  ship.y = clamp(ship.y + ship.vy * dt, 40, 3160);
  if (ship.x <= 40 || ship.x >= 4160) ship.vx *= -0.4;
  if (ship.y <= 40 || ship.y >= 3160) ship.vy *= -0.4;
}

// Mining yields He-3 while the drill is held near a planet; the vein runs dry.
export function minePlanet(ship, planet, dt) {
  const veinLeft = planet.helium - planet.mined;
  if (veinLeft <= 0 || ship.cargo >= 60) return 0;
  const rate = 7 * dt;
  const got = Math.min(rate, veinLeft, 60 - ship.cargo);
  planet.mined += got;
  ship.cargo += got;
  ship.fuel = Math.max(0, ship.fuel - 1.2 * dt);
  ship.mining = true;
  return got;
}

// Docking at Hearth Station sells the cargo and refuels the ship.
export function dockAtStation(ship) {
  const earned = Math.round(ship.cargo * 12);
  ship.credits += earned;
  ship.delivered += Math.round(ship.cargo);
  ship.cargo = 0;
  ship.fuel = 100;
  ship.hull = 100;
  ship.docked = true;
  return earned;
}
