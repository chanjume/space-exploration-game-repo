// Small synthesised sounds, made with the Web Audio API — no audio files,
// no network. A blip for a scan, a chime for a discovery, a low thrum for
// the engine, a fanfare for a delivery.
export function createAudio() {
  return { ctx: null, muted: false, engineOsc: null, engineGain: null };
}

function ensureContext(audio) {
  if (!audio.ctx) {
    try {
      audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function blip(audio, freq, dur, type, gainValue, when) {
  const ctx = ensureContext(audio);
  if (!ctx || audio.muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue || 0.08, ctx.currentTime + (when || 0));
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (when || 0) + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + (when || 0));
  osc.stop(ctx.currentTime + (when || 0) + dur + 0.02);
}

export function playScanSound(audio) {
  blip(audio, 880, 0.12, 'sine', 0.07, 0);
  blip(audio, 1320, 0.18, 'sine', 0.06, 0.1);
}

export function playDiscoverySound(audio) {
  blip(audio, 523, 0.15, 'triangle', 0.09, 0);
  blip(audio, 659, 0.15, 'triangle', 0.09, 0.12);
  blip(audio, 784, 0.3, 'triangle', 0.09, 0.24);
}

export function playMineSound(audio) {
  blip(audio, 220, 0.08, 'square', 0.03, 0);
}

export function playDeliverySound(audio) {
  [523, 659, 784, 1046].forEach((f, i) => blip(audio, f, 0.25, 'triangle', 0.09, i * 0.13));
}

export function playWarningSound(audio) {
  blip(audio, 180, 0.25, 'sawtooth', 0.05, 0);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.ctx) {
    if (audio.muted) audio.ctx.suspend();
    else audio.ctx.resume();
  }
  return audio.muted;
}
