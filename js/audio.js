/* Emberwick — WebAudio synth: sfx + a tiny per-world ambient loop.
 * Everything is generated; no audio files.
 *
 * The context can't start without permission to play. Standalone that comes
 * from a click on this page; inside the console the page is a cross-origin
 * iframe that never gets clicked — every gesture lands on the console shell —
 * so it rides the iframe's `allow="autoplay"` delegation instead. Either way
 * the fix is the same: keep retrying. initAudio() is cheap and idempotent, so
 * call it from anything that signals the player is present (see main.js). */

let ctx = null;
let master = null;
let musicGain = null;
let musicTimer = null;
let currentWorld = -1;

export function initAudio() {
  if (ctx) {
    // "interrupted" is Safari's state after a fullscreen/background trip.
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.16;
    musicGain.connect(master);
    // The browser can suspend us at any time (tab hidden, fullscreen swap,
    // cartridge switch). Claw our way back instead of going quiet for good.
    ctx.addEventListener?.("statechange", () => {
      if (ctx && ctx.state !== "running" && !document.hidden) ctx.resume().catch(() => {});
    });
    ctx.resume().catch(() => {});
    if (currentWorld >= 0) startMusicLoop();
  } catch {
    /* no audio — fine */
  }
}

export function audioReady() {
  return !!ctx && ctx.state === "running";
}

function tone({ freq = 440, freq2 = null, type = "sine", dur = 0.12, vol = 0.5, attack = 0.005, when = 0 }) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (freq2 !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freq2), t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise({ dur = 0.2, vol = 0.3, freq = 1200, when = 0 }) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t);
}

export const sfx = {
  jump:       () => tone({ freq: 300, freq2: 620, type: "square", dur: 0.12, vol: 0.16 }),
  airJump:    () => { tone({ freq: 380, freq2: 720, type: "square", dur: 0.12, vol: 0.15 }); noise({ dur: 0.15, vol: 0.1, freq: 2400 }); },
  dash:       () => noise({ dur: 0.18, vol: 0.28, freq: 1600 }),
  mote:       () => tone({ freq: 1180 + Math.random() * 240, type: "sine", dur: 0.09, vol: 0.12 }),
  shard:      () => { tone({ freq: 660, type: "triangle", dur: 0.3, vol: 0.25 }); tone({ freq: 990, type: "triangle", dur: 0.4, vol: 0.2, when: 0.08 }); tone({ freq: 1320, type: "triangle", dur: 0.5, vol: 0.16, when: 0.16 }); },
  hurt:       () => { tone({ freq: 220, freq2: 90, type: "sawtooth", dur: 0.25, vol: 0.3 }); noise({ dur: 0.2, vol: 0.2, freq: 400 }); },
  douse:      () => { noise({ dur: 0.5, vol: 0.4, freq: 700 }); tone({ freq: 300, freq2: 60, type: "sine", dur: 0.6, vol: 0.3 }); },
  lantern:    () => { tone({ freq: 523, type: "triangle", dur: 0.35, vol: 0.22 }); tone({ freq: 784, type: "triangle", dur: 0.5, vol: 0.18, when: 0.12 }); },
  torch:      () => { noise({ dur: 0.25, vol: 0.18, freq: 900 }); tone({ freq: 700, freq2: 900, type: "sine", dur: 0.18, vol: 0.1 }); },
  stomp:      () => tone({ freq: 500, freq2: 200, type: "square", dur: 0.12, vol: 0.2 }),
  kill:       () => { noise({ dur: 0.2, vol: 0.22, freq: 600 }); tone({ freq: 400, freq2: 150, type: "square", dur: 0.16, vol: 0.14 }); },
  flare:      () => { noise({ dur: 0.7, vol: 0.4, freq: 500 }); tone({ freq: 180, freq2: 900, type: "sawtooth", dur: 0.5, vol: 0.2 }); },
  vent:       () => noise({ dur: 0.6, vol: 0.2, freq: 2000 }),
  blip:       () => tone({ freq: 880, type: "square", dur: 0.05, vol: 0.08 }),
  bossHit:    () => { tone({ freq: 140, freq2: 60, type: "sawtooth", dur: 0.4, vol: 0.4 }); noise({ dur: 0.35, vol: 0.3, freq: 300 }); },
  bossDown:   () => { tone({ freq: 110, freq2: 40, type: "sawtooth", dur: 1.2, vol: 0.45 }); noise({ dur: 1, vol: 0.35, freq: 250 }); },
  ability:    () => { for (let i = 0; i < 5; i++) tone({ freq: 440 * Math.pow(1.25, i), type: "triangle", dur: 0.4, vol: 0.18, when: i * 0.09 }); },
  beat:       () => tone({ freq: 660, type: "sine", dur: 0.06, vol: 0.07 }),
};

/* --- ambient music: slow arpeggio over a drone, per world --- */

const SCALES = [
  [220, 261.6, 329.6, 392],           // prologue/vale — A minor-ish, warm
  [220, 261.6, 329.6, 392],
  [196, 233.1, 293.7, 349.2],         // mill — lower, watery
  [246.9, 293.7, 370, 440],           // cliffs — brighter, restless
  [174.6, 207.7, 261.6, 311.1],       // mines — dark
  [233.1, 277.2, 349.2, 415.3],       // spire — tense
];

export function setMusicWorld(world) {
  if (world === currentWorld) return;
  currentWorld = world;
  if (ctx) startMusicLoop();
}

export function stopMusic() {
  currentWorld = -1;
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

function startMusicLoop() {
  if (musicTimer) clearInterval(musicTimer);
  let stepIndex = 0;
  musicTimer = setInterval(() => {
    if (!ctx || ctx.state !== "running" || currentWorld < 0) return;
    const scale = SCALES[currentWorld] ?? SCALES[0];
    const note = scale[[0, 2, 1, 3, 2, 0, 1, 2][stepIndex % 8]];
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = note;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.5, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.9);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(t);
    osc.stop(t + 2);
    if (stepIndex % 4 === 0) {
      const drone = ctx.createOscillator();
      const dg = ctx.createGain();
      drone.type = "sine";
      drone.frequency.value = note / 2;
      dg.gain.setValueAtTime(0, t);
      dg.gain.linearRampToValueAtTime(0.3, t + 0.4);
      dg.gain.exponentialRampToValueAtTime(0.001, t + 3.8);
      drone.connect(dg);
      dg.connect(musicGain);
      drone.start(t);
      drone.stop(t + 4);
    }
    stepIndex++;
  }, 2000);
}
