// Every sound is synthesised with Web Audio: no audio files, nothing to load.
let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, { type = 'square', vol = 0.2, slide = 0, delay = 0 } = {}) {
  if (!ensure() || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, { vol = 0.25, freq = 900, delay = 0 } = {}) {
  if (!ensure() || muted) return;
  const t = ctx.currentTime + delay;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  unlock: () => { const c = ensure(); if (c && c.state === 'suspended') c.resume(); },
  jump: () => tone(380, 0.16, { slide: 380, vol: 0.12 }),
  flap: () => noise(0.08, { vol: 0.12, freq: 1600 }),
  gobble: () => { for (let i = 0; i < 4; i++) tone(520 - i * 40, 0.05, { type: 'sawtooth', vol: 0.09, delay: i * 0.06 }); },
  corn: () => { tone(880, 0.08, { type: 'triangle', vol: 0.12 }); tone(1320, 0.1, { type: 'triangle', vol: 0.1, delay: 0.06 }); },
  bonk: () => { tone(140, 0.2, { slide: -80, vol: 0.25 }); noise(0.12, { vol: 0.2, freq: 300 }); },
  hurt: () => { tone(300, 0.3, { type: 'sawtooth', slide: -220, vol: 0.18 }); },
  flame: () => noise(0.6, { vol: 0.28, freq: 500 }),
  knife: () => { noise(0.25, { vol: 0.15, freq: 3200 }); tone(1900, 0.2, { type: 'sine', slide: -900, vol: 0.06 }); },
  spotted: () => { tone(660, 0.1, { vol: 0.16 }); tone(990, 0.22, { vol: 0.16, delay: 0.1 }); },
  hide: () => tone(240, 0.25, { type: 'triangle', slide: -100, vol: 0.12 }),
  stage: () => [523, 659, 784].forEach((f, i) => tone(f, 0.14, { type: 'triangle', vol: 0.14, delay: i * 0.09 })),
  escaped: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.15, delay: i * 0.11 })),
  caught: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, { type: 'sawtooth', vol: 0.12, delay: i * 0.18 })),
  toggleMute: () => { muted = !muted; if (muted) stopMusic(); return muted; },
  startMusic,
  stopMusic,
};

// A plucky banjo-ish loop in a major pentatonic, two bars long.
function startMusic() {
  if (!ensure() || muted || musicTimer) return;
  const melody = [392, 440, 523, 587, 659, 587, 523, 440, 392, 523, 659, 784, 659, 523, 440, 392];
  const bass = [98, 98, 131, 131, 147, 147, 131, 98];
  let step = 0;
  musicTimer = setInterval(() => {
    if (muted) return;
    tone(melody[step % 16], 0.12, { type: 'triangle', vol: 0.05 });
    if (step % 2 === 0) tone(bass[(step / 2) % 8], 0.2, { type: 'sine', vol: 0.08 });
    step++;
  }, 150);
}
function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; }
