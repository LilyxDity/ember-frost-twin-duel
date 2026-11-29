// Synthesised sound effects — WebAudio only, no audio files, no network.
// The context is created lazily on the first user gesture (browser policy);
// every call before that is a silent no-op, so staged screenshots stay quiet.
let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
  } catch { ctx = null; }
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol, filterFreq, filterType = 'lowpass') {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filt = ctx.createBiquadFilter();
  filt.type = filterType;
  filt.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filt); filt.connect(g); g.connect(master);
  src.start(t0);
}

export const sfx = {
  swing()  { noise(0.12, 0.5, 1800, 'bandpass'); },
  hit()    { tone(160, 0.12, 'square', 0.5, 70); noise(0.10, 0.6, 900); },
  heavy()  { tone(110, 0.22, 'square', 0.7, 45); noise(0.18, 0.7, 600); },
  block()  { tone(1240, 0.09, 'triangle', 0.4, 900); tone(1860, 0.06, 'sine', 0.25); },
  jump()   { noise(0.14, 0.25, 1200, 'highpass'); },
  blast()  { tone(720, 0.35, 'sawtooth', 0.35, 140); noise(0.3, 0.3, 2400, 'bandpass'); },
  ko()     { tone(220, 0.9, 'sawtooth', 0.6, 40); noise(0.7, 0.5, 300); },
  bell()   { tone(880, 0.5, 'sine', 0.5); tone(1320, 0.4, 'sine', 0.3); },
  round()  { tone(660, 0.18, 'triangle', 0.5); tone(990, 0.3, 'triangle', 0.5); },
};
