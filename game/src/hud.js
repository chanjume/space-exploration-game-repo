// The heads-up display: fuel, cargo, credits, the sol clock, the objective,
// the scan result card and the discovery log — everything a survey pilot
// needs, drawn on the canvas so it is in every screenshot.
import { WIN_CARGO } from './world.js';
import { lastEntries } from './log.js';

const PANEL = 'rgba(6, 12, 28, 0.82)';
const LINE = 'rgba(160, 190, 255, 0.45)';
const TEXT = '#e8f0ff';
const DIM = '#9fb4d8';

export function drawHud(ctx, state, width, height) {
  const { ship, sol, elapsed } = state;
  drawResourcePanel(ctx, ship, sol, elapsed);
  drawObjectivePanel(ctx, ship, width);
  drawLogPanel(ctx, state, height);
  drawControlsHint(ctx, width, height);
  if (state.scanner.result && state.scanner.resultAge < 9) {
    drawScanResult(ctx, state.scanner.result, width, height);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}

function drawResourcePanel(ctx, ship, sol, elapsed) {
  panel(ctx, 14, 14, 268, 152);
  ctx.textAlign = 'left';
  ctx.fillStyle = TEXT;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('KESTREL-9', 28, 38);
  ctx.font = '12px monospace';
  ctx.fillStyle = DIM;
  const mm = Math.floor(elapsed / 60);
  const ss = Math.floor(elapsed % 60).toString().padStart(2, '0');
  ctx.fillText(`SOL ${sol}   T+${mm}:${ss}`, 28, 58);

  drawBar(ctx, 28, 70, 200, 12, ship.fuel / 100, ship.fuel < 25 ? '#ff5a5a' : '#50dcff', 'FUEL');
  ctx.fillStyle = TEXT;
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`${Math.round(ship.fuel)}%`, 234, 81);

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`He-3  ${Math.floor(ship.cargo)} / 60`, 28, 106);
  ctx.fillStyle = TEXT;
  ctx.fillText(`CREDITS  ${ship.credits}`, 28, 128);
  ctx.fillStyle = ship.hull < 50 ? '#ff5a5a' : DIM;
  ctx.font = '12px monospace';
  ctx.fillText(`HULL ${Math.round(ship.hull)}%`, 196, 128);
  ctx.fillStyle = DIM;
  ctx.font = '12px monospace';
  ctx.fillText(`DELIVERED ${ship.delivered} / ${WIN_CARGO}`, 150, 146);
}

function drawBar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.fillStyle = DIM;
  ctx.font = '11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 4);
}

function drawObjectivePanel(ctx, ship, width) {
  const text = ship.delivered >= WIN_CARGO
    ? 'CONTRACT COMPLETE — He-3 quota met!'
    : `OBJECTIVE: deliver ${WIN_CARGO} He-3 to Hearth Station (${ship.delivered}/${WIN_CARGO})`;
  ctx.font = 'bold 13px monospace';
  const w = ctx.measureText(text).width + 28;
  panel(ctx, width - w - 14, 14, w, 30);
  ctx.fillStyle = ship.delivered >= WIN_CARGO ? '#8dff9e' : '#ffd166';
  ctx.textAlign = 'left';
  ctx.fillText(text, width - w, 34);
}

function drawLogPanel(ctx, state, height) {
  const entries = lastEntries(state.log, 5);
  const h = 34 + entries.length * 20;
  panel(ctx, 14, height - h - 14, 560, h);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('— DISCOVERY LOG —', 28, height - h + 4);
  ctx.font = '12px monospace';
  entries.forEach((e, i) => {
    ctx.fillStyle = e.kind === 'find' ? '#ffd166' : e.kind === 'good' ? '#8dff9e' : e.kind === 'scan' ? '#7fe7ff' : TEXT;
    const line = `[SOL ${e.sol}] ${e.text}`;
    ctx.fillText(line.length > 78 ? line.slice(0, 77) + '…' : line, 28, height - h + 26 + i * 20);
  });
}

function drawControlsHint(ctx, width, height) {
  ctx.fillStyle = DIM;
  ctx.font = '12px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('W/↑ thrust · A/D turn · S brake · E scan · SPACE mine · M sound', width - 16, height - 18);
}

function drawScanResult(ctx, planet, width, height) {
  const lines = [
    `${planet.name.toUpperCase()} — SURVEY COMPLETE`,
    `He-3 vein: ${planet.helium} units (${planet.helium - planet.mined} left)`,
    `Hazard: ${planet.hazard}`,
    planet.anomaly ? `Anomaly: ${planet.anomaly}` : 'No anomaly detected.',
  ];
  const w = 430;
  const h = 30 + lines.length * 22;
  const x = width - w - 14;
  const y = height - h - 40;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'left';
  lines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? '#7fe7ff' : TEXT;
    ctx.font = i === 0 ? 'bold 13px monospace' : '12px monospace';
    ctx.fillText(line.length > 62 ? line.slice(0, 61) + '…' : line, x + 14, y + 24 + i * 22);
  });
}

// Full-screen states: title, victory and defeat.
export function drawTitleScreen(ctx, width, height) {
  ctx.fillStyle = 'rgba(3, 5, 14, 0.72)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 44px monospace';
  ctx.fillText('KESTREL-9', width / 2, height / 2 - 110);
  ctx.fillStyle = TEXT;
  ctx.font = 'bold 22px monospace';
  ctx.fillText('HELIUM HARVEST', width / 2, height / 2 - 72);
  ctx.fillStyle = DIM;
  ctx.font = '15px monospace';
  ctx.fillText('Seven planets. One survey ship. A hold full of helium-3 to bring home.', width / 2, height / 2 - 36);
  ctx.fillStyle = TEXT;
  ctx.font = '14px monospace';
  ctx.fillText('Fly with W A S D or arrow keys — thrust, turn, brake.', width / 2, height / 2 + 6);
  ctx.fillText('Press E near a planet to SCAN it, hold SPACE to MINE He-3,', width / 2, height / 2 + 30);
  ctx.fillText('dock at Hearth Station to sell your cargo and refuel.', width / 2, height / 2 + 54);
  ctx.fillStyle = '#8dff9e';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`Deliver ${WIN_CARGO} He-3 to complete the contract. Watch your fuel.`, width / 2, height / 2 + 88);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 17px monospace';
  ctx.fillText('— PRESS ENTER OR CLICK TO LAUNCH —', width / 2, height / 2 + 132);
}

export function drawEndScreen(ctx, width, height, won, ship) {
  ctx.fillStyle = 'rgba(3, 5, 14, 0.78)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#8dff9e' : '#ff5a5a';
  ctx.font = 'bold 36px monospace';
  ctx.fillText(won ? 'CONTRACT COMPLETE' : 'SHIP ADRIFT', width / 2, height / 2 - 60);
  ctx.fillStyle = TEXT;
  ctx.font = '16px monospace';
  ctx.fillText(
    won
      ? `Kestrel-9 delivered ${ship.delivered} He-3 and earned ${ship.credits} credits. The system is mapped.`
      : 'Fuel empty, drifting cold between the stars. Hearth Station sends a tug — the survey ends here.',
    width / 2, height / 2 - 20);
  ctx.fillStyle = DIM;
  ctx.font = '14px monospace';
  ctx.fillText(`Delivered ${ship.delivered} He-3 · ${ship.credits} credits · press R to fly again`, width / 2, height / 2 + 18);
}
