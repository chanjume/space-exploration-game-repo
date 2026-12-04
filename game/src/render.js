// Everything the player sees of space: the starfield, the seven planets, the
// station, the belt, the flare zones, the ship and its thrust, scan and mining
// effects — plus the minimap that makes the whole system readable at a glance.
import { WORLD_WIDTH, WORLD_HEIGHT } from './world.js';

export function drawSpace(ctx, world, ship, scanner, camera, time) {
  // Deep-space backdrop.
  const grad = ctx.createRadialGradient(
    camera.x + 640, camera.y + 360, 80, camera.x + 640, camera.y + 360, 1100);
  grad.addColorStop(0, '#0a1230');
  grad.addColorStop(1, '#04060f');
  ctx.fillStyle = grad;
  ctx.fillRect(camera.x - 20, camera.y - 20, 1320, 760);

  // Stars, twinkling gently.
  for (const s of world.stars) {
    if (s.x < camera.x - 10 || s.x > camera.x + 1300 || s.y < camera.y - 10 || s.y > camera.y + 740) continue;
    const a = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + s.twinkle));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#cfe0ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Solar-flare zones: a warning glow the ship should not linger in.
  for (const f of world.flares) {
    const fg = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.r);
    fg.addColorStop(0, 'rgba(255, 120, 40, 0.10)');
    fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 150, 60, 0.35)';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 170, 90, 0.85)';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SOLAR FLARE', f.x, f.y - f.r - 8);
  }

  drawStation(ctx, world.station, time);
  for (const p of world.planets) drawPlanet(ctx, p, time);
  for (const a of world.asteroids) drawAsteroid(ctx, a);
  drawScanPulse(ctx, scanner, ship, time);
  drawShip(ctx, ship, time);
  drawMiningBeam(ctx, ship, world, time);
}

function drawPlanet(ctx, p, time) {
  // Atmosphere halo.
  const halo = ctx.createRadialGradient(p.x, p.y, p.radius * 0.7, p.x, p.y, p.radius * 1.45);
  halo.addColorStop(0, p.color + '44');
  halo.addColorStop(1, p.color + '00');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Body with a terminator shadow so the planet reads as a sphere.
  const body = ctx.createRadialGradient(p.x - p.radius * 0.4, p.y - p.radius * 0.4, p.radius * 0.1, p.x, p.y, p.radius);
  body.addColorStop(0, p.color);
  body.addColorStop(0.75, p.color);
  body.addColorStop(1, p.dark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.fill();

  // Surface bands and craters, one per planet, from its name.
  ctx.strokeStyle = p.dark;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(p.x, p.y - p.radius * 0.25, p.radius * 0.7, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x, p.y + p.radius * 0.3, p.radius * 0.55, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Ring for Keth, the ringed giant.
  if (p.name === 'Keth') {
    ctx.strokeStyle = 'rgba(220, 200, 150, 0.55)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.radius * 1.7, p.radius * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Name plate, and a marker once the planet is scanned.
  ctx.fillStyle = '#e8f0ff';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(p.name.toUpperCase(), p.x, p.y - p.radius - 14);
  ctx.font = '12px monospace';
  ctx.fillStyle = p.scanned ? '#8dff9e' : '#9fb4d8';
  ctx.fillText(p.scanned ? `He-3 ${p.helium - p.mined} left` : 'UNSCANNED', p.x, p.y + p.radius + 20);
  if (p.anomaly && p.scanned) {
    ctx.fillStyle = '#ffd166';
    ctx.fillText('◆ ANOMALY', p.x, p.y + p.radius + 38);
  }
}

function drawStation(ctx, station, time) {
  ctx.save();
  ctx.translate(station.x, station.y);
  ctx.rotate(time * 0.25);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, station.radius, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -station.radius);
    ctx.lineTo(0, -station.radius - 18);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(station.x, station.y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a1230';
  ctx.beginPath();
  ctx.arc(station.x, station.y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('HEARTH STATION', station.x, station.y - station.radius - 26);
  // Dotted docking ring: drift inside it, slow, to sell cargo and refuel.
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.4)';
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(station.x, station.y, station.radius + 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('DOCK TO SELL He-3 + REFUEL', station.x, station.y + station.radius + 22);
}

function drawAsteroid(ctx, a) {
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.angle);
  ctx.fillStyle = '#6b6f7d';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const rr = a.r * (0.75 + ((i * 37) % 10) / 28);
    if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a3e4d';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawScanPulse(ctx, scanner, ship, time) {
  if (!scanner.active || !scanner.target) return;
  const t = scanner.target;
  const maxR = Math.hypot(t.x - ship.x, t.y - ship.y) + t.radius + 30;
  const r = 20 + (maxR - 20) * scanner.progress;
  ctx.strokeStyle = `rgba(80, 220, 255, ${0.9 - scanner.progress * 0.5})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(80, 220, 255, 0.5)';
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.radius + 12 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#7fe7ff';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`SCANNING ${t.name.toUpperCase()}… ${Math.round(scanner.progress * 100)}%`, t.x, t.y - t.radius - 30);
}

function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  // Engine flame while thrusting.
  if (ship.thrusting) {
    const flicker = 14 + Math.sin(time * 40) * 5;
    const flame = ctx.createLinearGradient(0, 12, 0, 12 + flicker + 14);
    flame.addColorStop(0, '#ffd166');
    flame.addColorStop(1, 'rgba(255, 90, 40, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 12 + flicker + 14);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
  }
  // Kestrel-9 silhouette: a dart with swept wings and a gold stripe.
  ctx.fillStyle = '#dfe8ff';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(6, 8);
  ctx.lineTo(14, 14);
  ctx.lineTo(5, 10);
  ctx.lineTo(0, 13);
  ctx.lineTo(-5, 10);
  ctx.lineTo(-14, 14);
  ctx.lineTo(-6, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-2, -12, 4, 16);
  ctx.fillStyle = '#50dcff';
  ctx.beginPath();
  ctx.arc(0, -6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMiningBeam(ctx, ship, world, time) {
  if (!ship.mining) return;
  let target = null;
  for (const p of world.planets) {
    if (Math.hypot(p.x - ship.x, p.y - ship.y) - p.radius < 220) { target = p; break; }
  }
  if (!target) return;
  const wobble = Math.sin(time * 30) * 3;
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ship.x + wobble, ship.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`MINING ${target.name.toUpperCase()} — He-3 FLOWING`, (ship.x + target.x) / 2, (ship.y + target.y) / 2 - 14);
}

// The minimap: the whole system in one corner, ship, planets and station as dots.
export function drawMinimap(ctx, world, ship, x, y, size) {
  const scale = size / Math.max(WORLD_WIDTH, WORLD_HEIGHT);
  ctx.fillStyle = 'rgba(6, 12, 28, 0.82)';
  ctx.fillRect(x, y, size * (WORLD_WIDTH / WORLD_HEIGHT), size);
  ctx.strokeStyle = 'rgba(160, 190, 255, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, size * (WORLD_WIDTH / WORLD_HEIGHT), size);
  const px = (wx) => x + wx * scale;
  const py = (wy) => y + wy * scale;
  for (const f of world.flares) {
    ctx.fillStyle = 'rgba(255, 120, 40, 0.25)';
    ctx.beginPath();
    ctx.arc(px(f.x), py(f.y), Math.max(3, f.r * scale), 0, Math.PI * 2);
    ctx.fill();
  }
  for (const p of world.planets) {
    ctx.fillStyle = p.scanned ? p.color : '#5a6b8c';
    ctx.beginPath();
    ctx.arc(px(p.x), py(p.y), Math.max(3, p.radius * scale * 1.4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(px(world.station.x), py(world.station.y), 4, 0, Math.PI * 2);
  ctx.fill();
  // The ship, bright and unmissable.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px(ship.x), py(ship.y), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#50dcff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(px(ship.x), py(ship.y), 7, 0, Math.PI * 2);
  ctx.stroke();
}
