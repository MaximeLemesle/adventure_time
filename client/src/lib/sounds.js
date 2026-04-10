function createCtx() {
  return new (window.AudioContext || window.webkitAudioContext)();
}

function tone(ctx, freq, start, duration, volume = 0.22) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.start(start);
  osc.stop(start + duration + 0.01);
}

export function playSessionStart() {
  try {
    const ctx = createCtx();
    const t = ctx.currentTime;
    tone(ctx, 523, t, 0.14);        // C5
    tone(ctx, 659, t + 0.11, 0.14); // E5
    tone(ctx, 784, t + 0.22, 0.28); // G5
  } catch {}
}

export function playSessionEnd() {
  try {
    const ctx = createCtx();
    const t = ctx.currentTime;
    tone(ctx, 784, t, 0.14);        // G5
    tone(ctx, 659, t + 0.13, 0.14); // E5
    tone(ctx, 523, t + 0.26, 0.38); // C5
  } catch {}
}
