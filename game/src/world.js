// The surveyed system: seven planets, the home station, the asteroid belt and
// the solar-flare zones. Everything is placed once from a fixed seed so the map
// the player learns is the map every player gets.
import { mulberry32 } from './random.js';

export const WORLD_WIDTH = 4200;
export const WORLD_HEIGHT = 3200;
export const WIN_CARGO = 120;

export function buildWorld() {
  const rand = mulberry32(20261204);
  const planets = [
    { name: 'Vireo',    x: 600,  y: 600,  radius: 92,  color: '#5aa9e6', dark: '#2c5f8f', helium: 18, hazard: 'Calm shallows — good first survey.', discovery: 'Vireo tide-pools hold He-3 in frozen brine.' },
    { name: 'Thalos',   x: 1500, y: 420,  radius: 118, color: '#e07a4f', dark: '#8a3f22', helium: 34, hazard: 'Dust storms scour the low orbit.', discovery: 'Thalos dunes sing at dawn — He-3 trapped in glass sand.' },
    { name: 'Mire',     x: 2600, y: 700,  radius: 84,  color: '#7fc97f', dark: '#3f7a44', helium: 42, hazard: 'Spore clouds fog the scanners.', discovery: 'Mire\'s bogs vent He-3 with every geyser sigh.' },
    { name: 'Keth',     x: 3400, y: 1400, radius: 132, color: '#c9a86a', dark: '#7d6435', helium: 55, hazard: 'Ring debris — mind the rocks.', discovery: 'Keth\'s rings are ground-up comet ice, rich in He-3.' },
    { name: 'Sable',    x: 2900, y: 2500, radius: 96,  color: '#9a7fd0', dark: '#5b3f8f', helium: 61, hazard: 'Magnetic storms scramble the compass.', discovery: 'Sable\'s violet storms crack He-3 out of the mantle.' },
    { name: 'Iona',     x: 1500, y: 2600, radius: 78,  color: '#e6e6e6', dark: '#8f8f8f', helium: 47, hazard: 'Ice geysers erupt without warning.', discovery: 'Iona\'s white plains hide He-3 under a metre of frost.' },
    { name: 'Pyrrhos',  x: 700,  y: 2100, radius: 148, color: '#d94f4f', dark: '#7d2222', helium: 80, hazard: 'Solar flares lick the far side.', discovery: 'Pyrrhos bleeds He-3 from cracks in its burning crust.' },
  ];
  for (const p of planets) {
    p.scanned = false;
    p.mined = 0;
    p.anomaly = null;
  }
  planets[1].anomaly = 'Derelict probe "Longshot" — its log names a richer vein.';
  planets[3].anomaly = 'Ring shepherd moon — a perfect slingshot lane.';
  planets[6].anomaly = 'Crimson crystal spire — the survey\'s prize find.';

  const stars = [];
  for (let i = 0; i < 520; i++) {
    stars.push({ x: rand() * WORLD_WIDTH, y: rand() * WORLD_HEIGHT, r: 0.5 + rand() * 1.6, twinkle: rand() * Math.PI * 2 });
  }
  const asteroids = [];
  for (let i = 0; i < 52; i++) {
    const a = 1.15 + rand() * 1.4;
    asteroids.push({
      x: 2350 + Math.cos(a) * (560 + rand() * 320),
      y: 1450 + Math.sin(a) * (430 + rand() * 260),
      r: 10 + rand() * 22, spin: (rand() - 0.5) * 0.6, angle: rand() * Math.PI * 2,
    });
  }
  const flares = [
    { x: 1150, y: 1850, r: 260 },
    { x: 3050, y: 1100, r: 220 },
  ];
  const station = { name: 'Hearth Station', x: 920, y: 920, radius: 46 };
  return { planets, stars, asteroids, flares, station };
}

// The planet under the ship's nose, if any, within mining range.
export function planetInRange(world, x, y, range) {
  let best = null;
  let bestDist = Infinity;
  for (const p of world.planets) {
    const d = Math.hypot(p.x - x, p.y - y) - p.radius;
    if (d < range && d < bestDist) { best = p; bestDist = d; }
  }
  return best;
}

export function insideFlare(world, x, y) {
  return world.flares.some((f) => Math.hypot(f.x - x, f.y - y) < f.r);
}
