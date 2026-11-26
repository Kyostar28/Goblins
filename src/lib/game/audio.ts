/**
 * Procedural Web Audio sound design. Everything is synthesized, so there are
 * no audio files to load. Created lazily on first user gesture (browser rule).
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambience: { stop: () => void } | null = null;

function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return master ? { ctx, out: master } : null;
}

function noiseBuffer(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0) {
  const a = audio();
  if (!a) return;
  const t = a.ctx.currentTime + delay;
  const osc = a.ctx.createOscillator();
  const g = a.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
  return { osc, t };
}

export const sfx = {
  /** Metallic pickaxe clink with random pitch. */
  clink() {
    const pitch = 1 + (Math.random() - 0.5) * 0.3;
    tone(1850 * pitch, 0.25, "triangle", 0.25);
    tone(2730 * pitch, 0.18, "sine", 0.15);
    tone(4100 * pitch, 0.08, "square", 0.04);
  },
  /** Ore breaking crunch: band-passed noise burst. */
  crunch() {
    const a = audio();
    if (!a) return;
    const t = a.ctx.currentTime;
    const src = a.ctx.createBufferSource();
    src.buffer = noiseBuffer(a.ctx, 0.4);
    const filter = a.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, t);
    filter.frequency.exponentialRampToValueAtTime(200, t + 0.35);
    const g = a.ctx.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    src.connect(filter).connect(g).connect(a.out);
    src.start(t);
    tone(90, 0.3, "sine", 0.4);
  },
  /** Bright two-note chime for a sweet-spot hit. */
  crit() {
    tone(880, 0.25, "triangle", 0.2);
    tone(1320, 0.4, "triangle", 0.2, 0.08);
  },
  /** Cheerful goblin chuckle: wobbling nasal square wave "heh-heh-heh". */
  chuckle() {
    const a = audio();
    if (!a) return;
    for (let i = 0; i < 4; i++) {
      const r = tone(320 - i * 18, 0.11, "sawtooth", 0.12, i * 0.13);
      if (r) r.osc.frequency.exponentialRampToValueAtTime(210 - i * 12, r.t + 0.1);
    }
  },
  /** Short low grunt for failures. */
  grunt() {
    const r = tone(140, 0.22, "sawtooth", 0.15);
    if (r) r.osc.frequency.exponentialRampToValueAtTime(80, r.t + 0.2);
  },
  coin() {
    tone(1568, 0.1, "square", 0.06);
    tone(2093, 0.25, "square", 0.06, 0.07);
  },
};

/** Cave ambience: low drone, filtered wind, and random water drops. */
export function startAmbience() {
  const a = audio();
  if (!a || ambience) return;
  const c = a.ctx;
  const bus = c.createGain();
  bus.gain.setValueAtTime(0, c.currentTime);
  bus.gain.linearRampToValueAtTime(0.35, c.currentTime + 2);
  bus.connect(a.out);

  const wind = c.createBufferSource();
  wind.buffer = noiseBuffer(c, 4);
  wind.loop = true;
  const windFilter = c.createBiquadFilter();
  windFilter.type = "lowpass";
  windFilter.frequency.value = 380;
  const windGain = c.createGain();
  windGain.gain.value = 0.25;
  wind.connect(windFilter).connect(windGain).connect(bus);
  wind.start();

  const drones = [55, 82.4, 110].map((f, i) => {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = 0.08 / (i + 1);
    o.connect(g).connect(bus);
    o.start();
    return o;
  });

  // Echo for water drops.
  const delay = c.createDelay(1);
  delay.delayTime.value = 0.32;
  const feedback = c.createGain();
  feedback.gain.value = 0.35;
  delay.connect(feedback).connect(delay);
  delay.connect(bus);

  const dropTimer = window.setInterval(() => {
    if (Math.random() > 0.55) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    const f = 900 + Math.random() * 900;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.06);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g);
    g.connect(bus);
    g.connect(delay);
    o.start(t);
    o.stop(t + 0.15);
  }, 1400);

  ambience = {
    stop() {
      window.clearInterval(dropTimer);
      bus.gain.linearRampToValueAtTime(0, c.currentTime + 0.8);
      window.setTimeout(() => {
        wind.stop();
        drones.forEach((o) => o.stop());
        bus.disconnect();
      }, 900);
    },
  };
}

export function stopAmbience() {
  ambience?.stop();
  ambience = null;
}
