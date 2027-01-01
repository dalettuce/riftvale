// Every sound effect, made from scratch while you play: there are no sound files. Each one is built from a few layers,
// such as a whoosh of noise, a thump, a ring of metal and a soft bell, then sent through a little echo.
// main.js says what happened and where. This file decides what it sounds like.
globalThis.Sounds = (() => {
  let ctx = null, bus = null, room = null, hiss = null;
  // What's being played right now: where it goes, how loud, and how far its pitch wanders
  let out = null, wet = null, base = 0, turn = 1, lately = [];
  const last = {}, busy = {}, CROWD = 7;

  // ---------- Wiring ----------
  // Everything runs into one limiter, so a big pile-up gets busier but never crackles.
  function use(context) {
    if (ctx === context) return;
    ctx = context; lately = []; for (const k in last) delete last[k];
    const squash = ctx.createDynamicsCompressor();
    squash.threshold.value = -16; squash.knee.value = 10; squash.ratio.value = 8; squash.attack.value = 0.002; squash.release.value = 0.16;
    bus = ctx.createGain(); bus.connect(squash).connect(ctx.destination);
    // White noise to cut whooshes and crunches from
    hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = hiss.getChannelData(0); let n = 22222;
    for (let i = 0; i < d.length; i++) { n = (n * 16807) % 2147483647; d[i] = n / 1073741823.5 - 1; }
    // A small stone room: noise that dies away
    const long = Math.floor(ctx.sampleRate * 0.9), echo = ctx.createBuffer(2, long, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const e = echo.getChannelData(c); let low = 0; for (let i = 0; i < long; i++) { n = (n * 16807) % 2147483647; low += (n / 1073741823.5 - 1 - low) * (0.5 - 0.38 * i / long); e[i] = low * (1 - i / long) ** 3.2; } }
    room = ctx.createConvolver(); room.buffer = echo;
    const back = ctx.createGain(); back.gain.value = 0.55; room.connect(back).connect(squash);
  }
  const wake = () => { try { use(ctx || new AudioContext()); ctx.resume(); } catch {} };

  // ---------- Layers ----------
  // Up quickly, then dying away. `slow` is how long it takes to arrive.
  function shaped(node, vol, time, at, slow = 0.004, dry = 1) {
    const g = ctx.createGain(), t = base + at;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + slow);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(slow + 0.01, time));
    node.connect(g); g.connect(out);
    if (dry) { const s = ctx.createGain(); s.gain.value = dry; g.connect(s).connect(wet); }
    return g;
  }
  // A note that slides from one pitch to another
  function tone(from, to, time, vol, { type = 'sine', at = 0, slow, echo = 0.25, cut = 0, wobble = 0 } = {}) {
    const o = ctx.createOscillator(), t = base + at;
    o.type = type; o.frequency.setValueAtTime(from * turn, t); o.frequency.exponentialRampToValueAtTime(Math.max(18, to * turn), t + time);
    if (wobble) { const w = ctx.createOscillator(), by = ctx.createGain(); w.frequency.value = wobble; by.gain.value = from * 0.05; w.connect(by).connect(o.frequency); w.start(t); w.stop(t + time); }
    let node = o;
    if (cut) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(80, cut * 0.35), t + time); o.connect(f); node = f; }
    shaped(node, vol, time, at, slow, echo); o.start(t); o.stop(t + time + 0.02);
  }
  // Noise through a filter that can sweep: wind, sand, sparks, crunches
  function air(from, to, time, vol, { q = 1, kind = 'bandpass', at = 0, slow, echo = 0.2 } = {}) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), t = base + at;
    s.buffer = hiss; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(from * turn, t); f.frequency.exponentialRampToValueAtTime(to * turn, t + time);
    s.connect(f); shaped(f, vol, time, at, slow, echo); s.start(t, Math.random() * 1.2, time + 0.05);
  }
  const thump = (f, time, vol, at = 0) => { tone(f * 2.4, f * 0.55, time, vol * 0.8, { at, slow: 0.002, echo: 0.15 }); tone(f * 5.2, f * 1.6, time * 0.7, vol * 0.45, { type: 'triangle', at, slow: 0.001, echo: 0.15 }); }; // The second one is for small speakers, which can’t play the first
  // Partials that don't line up, which is what makes metal sound like metal
  const metal = (f, time, vol, at = 0) => [1, 2.76, 5.4, 8.1].forEach((m, i) => tone(f * m, f * m * 0.995, time / (1 + i * 0.7), vol / (1 + i * 0.9), { at, slow: 0.001, echo: 0.35 }));
  const glass = (f, time, vol, at = 0) => [1, 1.52, 2.33, 3.1].forEach((m, i) => tone(f * m, f * m, time / (1 + i * 0.5), vol / (1 + i * 0.6), { at, slow: 0.001, echo: 0.5 }));
  // A soft bell for good news
  const bell = (f, time, vol, at = 0) => { tone(f, f, time, vol, { at, type: 'triangle', echo: 0.5 }); tone(f * 2, f * 2, time * 0.6, vol * 0.35, { at, echo: 0.5 }); tone(f * 4.02, f * 4, time * 0.25, vol * 0.14, { at, echo: 0.5 }); };
  const tune = (notes, gap, time, vol, at = 0) => notes.forEach((f, i) => bell(f, time, vol, at + i * gap));
  const swish = (from, to, time, vol, at = 0) => air(from, to, time, vol, { q: 1.4, at, slow: time * 0.35 });
  const spark = (n, vol, low = 2500, at = 0) => { for (let i = 0; i < n; i++) air(low + Math.random() * 4000, low, 0.03 + Math.random() * 0.03, vol * (0.5 + Math.random() * 0.5), { q: 5, at: at + i * 0.028 + Math.random() * 0.02, slow: 0.001 }); };
  const debris = (n, vol, at = 0) => { for (let i = 0; i < n; i++) air(300 + Math.random() * 900, 200, 0.06, vol * (0.4 + Math.random() * 0.6), { q: 2, at: at + 0.05 + i * 0.045 * (0.6 + Math.random()), slow: 0.002 }); };
  const growl = (from, to, time, vol, at = 0) => { tone(from, to, time, vol, { type: 'sawtooth', at, cut: from * 9, slow: 0.05, wobble: 23 }); tone(from * 1.49, to * 1.5, time * 0.9, vol * 0.5, { type: 'sawtooth', at, cut: from * 7, slow: 0.06 }); air(from * 5, to * 4, time, vol * 0.5, { q: 1.5, at, slow: 0.08 }); };
  const blast = (size, vol, at = 0) => { tone(150 / size, 30, 0.32 * size, vol, { at, slow: 0.002 }); air(2600 / size, 120, 0.34 * size, vol * 0.75, { kind: 'lowpass', q: 0.6, at, slow: 0.002, echo: 0.45 }); };
  const zap = (vol, at = 0) => { tone(2400, 90, 0.16, vol * 0.5, { type: 'sawtooth', at, cut: 7000 }); air(6500, 900, 0.2, vol, { q: 0.8, at, slow: 0.001 }); spark(3, vol * 0.7, 3500, at + 0.05); };

  // ---------- What weapons and bodies sound like ----------
  const SWING = {
    sword: h => { swish(900, 2600, h ? 0.24 : 0.15, 0.2); if (h) tone(240, 90, 0.2, 0.07); },
    dagger: () => swish(2000, 4600, 0.1, 0.3),
    hammer: () => { swish(260, 720, 0.3, 0.3); tone(110, 60, 0.26, 0.1, { slow: 0.08 }); },
    anchor: () => { swish(300, 900, 0.3, 0.28); metal(210, 0.18, 0.02, 0.04); metal(260, 0.14, 0.016, 0.12); },
    umbrella: h => { swish(700, 1700, 0.15, 0.18); air(420, 260, 0.08, h ? 0.16 : 0.1, { q: 2, at: 0.05 }); },
    auralance: () => { swish(1500, 3600, 0.14, 0.14); glass(1180, 0.2, 0.018); }, angelmace: () => { swish(700, 1900, 0.2, 0.2); bell(1046, 0.3, 0.02); },
    demonaxe: () => { swish(380, 1200, 0.25, 0.28); tone(95, 60, 0.22, 0.08, { type: 'sawtooth', cut: 700 }); }
  };
  const SHOT = {
    bow: () => { tone(330, 150, 0.11, 0.13, { type: 'triangle', slow: 0.001 }); swish(1400, 4200, 0.13, 0.12, 0.01); },
    crossbow: () => { air(1700, 300, 0.05, 0.2, { q: 1.5, slow: 0.001 }); tone(210, 85, 0.1, 0.2, { slow: 0.001 }); swish(2400, 4400, 0.1, 0.1, 0.02); },
    ball: () => { swish(380, 950, 0.18, 0.2); tone(150, 230, 0.1, 0.1); },
    beehive: () => { tone(230, 290, 0.17, 0.09, { type: 'sawtooth', cut: 1700, wobble: 31 }); tone(347, 420, 0.14, 0.055, { type: 'sawtooth', cut: 1800, wobble: 37 }); },
    auraboomerang: () => { for (let i = 0; i < 3; i++) swish(900, 2100, 0.09, 0.14, i * 0.075); }, aurapulser: () => { tone(260, 820, 0.14, 0.09, { type: 'triangle' }); glass(880, 0.2, 0.014); },
    angelharp: () => { const f = [523, 587, 659, 784, 880][Math.floor(Math.random() * 5)]; bell(f, 0.45, 0.07); }, demoncannon: () => { blast(1.1, 0.24); metal(180, 0.15, 0.025); },
    gambler: () => { air(3200, 500, 0.07, 0.2, { slow: 0.001 }); tone(300, 90, 0.09, 0.14, { slow: 0.001 }); metal(1900, 0.1, 0.012, 0.03); },
    foe: () => { swish(1100, 2100, 0.1, 0.12); tone(480, 260, 0.09, 0.08, { type: 'triangle' }); }
  };
  const BLUNT = new Set(['hammer', 'anchor', 'ball', 'angelmace', 'demoncannon', 'umbrella']);
  const BODY = {
    stone: v => { air(900, 300, 0.07, v, { q: 1.8, slow: 0.001 }); metal(520, 0.05, v * 0.1); }, metal: v => { metal(640, 0.16, v * 0.24); air(3000, 1200, 0.04, v * 0.5, { slow: 0.001 }); },
    wood: v => { tone(300, 130, 0.07, v * 0.7, { type: 'triangle', slow: 0.001 }); air(1100, 500, 0.05, v * 0.7, { q: 2, slow: 0.001 }); }, ghost: v => { tone(760, 420, 0.16, v * 0.3, { wobble: 12 }); air(2600, 900, 0.1, v * 0.5, { q: 3 }); },
    wet: v => { tone(190, 420, 0.08, v * 0.7, { slow: 0.002 }); air(700, 1500, 0.07, v * 0.6, { q: 4 }); }, flesh: v => air(1500, 380, 0.075, v, { q: 0.9, slow: 0.001 })
  };
  const KINDS = { kilnback: 'stone', odrun: 'stone', colossus: 'stone', cog: 'metal', drone: 'metal', magpie: 'metal', tollkeeper: 'metal', chronarch: 'metal', mossmother: 'wood', blight: 'wood', sapling: 'wood', shroom: 'wood', dummy: 'wood', stillwight: 'ghost', parallax: 'ghost', twin: 'ghost', malakar: 'ghost', jelly: 'wet', toad: 'wet' };
  const body = e => BODY[KINDS[e.foe] || 'flesh'];
  const CAST = {
    rod: () => { swish(1800, 4200, 0.16, 0.14); spark(4, 0.07, 3200, 0.05); }, staff: () => { tone(300, 1400, 0.1, 0.06, { type: 'triangle' }); zap(0.14, 0.06); },
    quickroot: () => { debris(5, 0.16); tone(120, 330, 0.28, 0.13, { type: 'triangle', slow: 0.05 }); }, totem: () => { thump(75, 0.3, 0.3); bell(262, 0.6, 0.05, 0.05); },
    horn: () => { for (const f of [220, 330, 441]) tone(f, f * 0.985, 0.6, 0.045, { type: 'sawtooth', cut: 1600, slow: 0.07 }); swish(400, 1500, 0.55, 0.14); }, lens: () => { glass(700, 0.4, 0.035); tone(900, 420, 0.4, 0.05, { wobble: 9 }); },
    bell: () => { for (const [m, v] of [[1, 0.2], [2.02, 0.07], [2.4, 0.06], [3.9, 0.03]]) tone(98 * m, 96 * m, 1.5 / Math.sqrt(m), v, { echo: 0.6 }); tone(60, 30, 0.9, 0.12, { slow: 0.2 }); },
    pet: () => { tone(230, 520, 0.14, 0.1, { type: 'triangle' }); tone(300, 640, 0.14, 0.07, { type: 'triangle', at: 0.13 }); }, wyrm: () => { tone(640, 1250, 0.13, 0.06, { type: 'triangle' }); tone(1250, 760, 0.22, 0.06, { type: 'triangle', at: 0.12 }); air(2400, 900, 0.25, 0.07, { at: 0.08 }); },
    comet: () => { swish(300, 1800, 0.45, 0.24); growl(80, 150, 0.4, 0.05); }, starmap: () => tune([988, 1319, 1760, 2093], 0.06, 0.4, 0.04), hourglass: () => { air(5200, 2600, 0.6, 0.1, { q: 2, slow: 0.1 }); for (let i = 0; i < 4; i++) tone(1900 - i * 330, 1500 - i * 300, 0.03, 0.06, { type: 'square', at: i * (0.07 + i * 0.03), cut: 4000 }); },
    smoke: () => { thump(90, 0.14, 0.18); air(1800, 260, 0.6, 0.2, { kind: 'lowpass', slow: 0.03 }); }, cards: () => { for (let i = 0; i < 5; i++) air(3400 + i * 300, 2200, 0.035, 0.14, { q: 2, at: i * 0.032, slow: 0.001 }); }, decoy: () => { air(2600, 900, 0.1, 0.16, { q: 2 }); air(1900, 3600, 0.08, 0.12, { q: 2, at: 0.1 }); tone(500, 900, 0.1, 0.05, { type: 'triangle', at: 0.08 }); },
    spring: () => { for (const [i, f] of [392, 494, 587, 784].entries()) tone(f, f * 1.5, 0.16, 0.06, { at: i * 0.06 }); air(900, 2600, 0.5, 0.05, { q: 3, slow: 0.1 }); }, chalice: () => { glass(520, 0.5, 0.045); tone(260, 390, 0.35, 0.09, { type: 'triangle', slow: 0.04 }); },
    auradome: () => { for (const f of [294, 440, 587]) tone(f * 0.75, f, 0.5, 0.05, { type: 'triangle', slow: 0.08 }); swish(700, 2400, 0.4, 0.08); }, aurahealer: () => tune([440, 587, 880], 0.09, 0.6, 0.05),
    angelhymn: () => { for (const [i, f] of [523, 659, 784, 1047].entries()) tone(f, f * 1.004, 0.9, 0.04, { type: 'triangle', slow: 0.1, at: i * 0.05, echo: 0.6 }); }, angelfeather: () => { swish(1400, 3600, 0.35, 0.1); tune([988, 1319, 1976], 0.07, 0.5, 0.04); },
    demonbanner: () => { growl(85, 125, 0.55, 0.09); thump(65, 0.3, 0.25); }, demonpact: () => { growl(60, 190, 0.4, 0.09); tone(420, 70, 0.5, 0.06, { type: 'sawtooth', cut: 1500, at: 0.15 }); }
  };

  // ---------- Everything that can happen ----------
  // e.hand is the weapon in hand and e.foe is what was hit. Loudness is set against the others in SCALE below.
  const PLAY = {
    swing: e => (SWING[e.hand] || SWING.sword)(e.heavy),
    note: e => { const n = [262, 294, 330, 392, 440, 523, 587][e.tempo] || 262; for (const d of [0.996, 1.004]) tone(n * d, n * d, 0.26, 0.05, { type: 'sawtooth', cut: n * 6, slow: 0.02 }); tone(n * 2, n * 2, 0.2, 0.02, { type: 'square', cut: n * 6, slow: 0.02 }); if (e.combo === 3) for (const m of [1.25, 1.5]) tone(n * m, n * m, 0.34, 0.035, { type: 'sawtooth', cut: n * 6, slow: 0.02 }); },
    draw: () => { tone(150, 240, 0.09, 0.04, { type: 'triangle', slow: 0.03 }); air(900, 1500, 0.08, 0.05, { q: 4, slow: 0.03 }); },
    shoot: e => (SHOT[e.hand] || SHOT.foe)(),
    hit: e => { const heavy = e.heavy || BLUNT.has(e.hand); thump(heavy ? 62 : 95, heavy ? 0.2 : 0.1, heavy ? 0.34 : 0.2); body(e)(heavy ? 0.24 : 0.2); },
    crit: () => { air(4200, 1600, 0.07, 0.24, { q: 1.2, slow: 0.001 }); metal(1250, 0.18, 0.035); thump(70, 0.16, 0.24); },
    execute: () => { swish(3200, 700, 0.2, 0.22); thump(55, 0.3, 0.32, 0.05); metal(820, 0.25, 0.03, 0.04); },
    kill: e => { body(e)(0.2); tone(260, 60, 0.24, 0.14, { type: 'triangle' }); air(1600, 240, 0.28, 0.15, { q: 0.8, at: 0.03 }); },
    clang: () => { metal(760, 0.32, 0.07); air(4200, 2200, 0.04, 0.14, { slow: 0.001 }); }, shell: () => { metal(430, 0.35, 0.05); tone(500, 900, 0.2, 0.06, { type: 'triangle' }); }, swat: () => { air(3000, 1400, 0.05, 0.16, { slow: 0.001 }); metal(1100, 0.14, 0.035); },
    hurt: () => { thump(80, 0.18, 0.34); tone(330, 110, 0.22, 0.09, { type: 'sawtooth', cut: 1400 }); air(1300, 400, 0.1, 0.2, { slow: 0.001 }); },
    down: () => { growl(190, 50, 0.7, 0.09); thump(48, 0.5, 0.3, 0.2); }, getUp: () => tune([330, 494, 659], 0.09, 0.4, 0.06), defy: () => { blast(1, 0.14); tune([440, 660, 880, 1320], 0.06, 0.6, 0.06, 0.05); },
    dash: () => swish(500, 2300, 0.17, 0.2), leap: () => swish(400, 1200, 0.2, 0.14), hop: () => { tone(170, 380, 0.13, 0.1, { type: 'triangle' }); swish(500, 1100, 0.12, 0.08); },
    early: () => tone(165, 120, 0.06, 0.07, { type: 'triangle' }), empty: () => { air(1500, 900, 0.03, 0.14, { slow: 0.001 }); tone(150, 110, 0.05, 0.06, { type: 'triangle' }); }, noMana: () => { tone(190, 130, 0.13, 0.08, { type: 'triangle' }); air(700, 350, 0.12, 0.06); },
    swap: () => { air(2600, 4200, 0.06, 0.1, { q: 2 }); metal(1500, 0.1, 0.016, 0.03); }, primed: () => { tone(620, 1300, 0.1, 0.06, { type: 'triangle' }); glass(1300, 0.18, 0.02, 0.06); }, worn: () => { metal(300, 0.3, 0.04); debris(4, 0.12); tone(260, 90, 0.35, 0.07, { type: 'triangle' }); },
    hurl: () => { swish(260, 1300, 0.28, 0.28); metal(190, 0.2, 0.025, 0.05); tone(85, 45, 0.24, 0.16); }, launch: () => { tone(120, 340, 0.14, 0.2, { type: 'triangle' }); swish(400, 1500, 0.2, 0.14); }, grounded: () => { thump(50, 0.3, 0.4); debris(4, 0.14); },
    bounce: e => e.ball ? (tone(190, 105, 0.11, 0.24, { slow: 0.001 }), air(700, 400, 0.04, 0.12)) : (metal(1300, 0.09, 0.03), air(3600, 2400, 0.03, 0.1, { slow: 0.001 })),
    boom: () => { blast(1.3, 0.34); debris(4, 0.12, 0.12); }, quake: () => { tone(85, 26, 0.42, 0.34, { slow: 0.004 }); debris(6, 0.18); }, slam: () => { thump(44, 0.42, 0.42); air(900, 140, 0.3, 0.2, { kind: 'lowpass', slow: 0.002 }); debris(3, 0.12); }, tremor: () => { tone(60, 22, 0.9, 0.34, { slow: 0.05, wobble: 9 }); debris(12, 0.16); },
    windup: () => { tone(85, 165, 0.42, 0.07, { type: 'sawtooth', cut: 620, slow: 0.25 }); air(300, 900, 0.42, 0.05, { slow: 0.3 }); }, overload: () => { tone(200, 1900, 0.22, 0.07, { type: 'sawtooth', cut: 5000 }); blast(1.2, 0.26, 0.2); zap(0.14, 0.2); },
    lightning: () => { zap(0.2); thump(60, 0.22, 0.16, 0.03); }, laser: () => { tone(1700, 190, 0.24, 0.08, { type: 'sawtooth', cut: 4200 }); tone(850, 95, 0.24, 0.06, { type: 'square', cut: 2600 }); air(5000, 1500, 0.16, 0.08); }, ray: () => { for (const d of [1, 1.01]) tone(900 * d, 240 * d, 0.28, 0.05, { type: 'sawtooth', cut: 3600 }); air(4200, 1300, 0.26, 0.1, { q: 2 }); },
    nova: e => { if (!e.soft) tone(130, 45, 0.26, 0.2); swish(600, 2300, 0.24, e.soft ? 0.08 : 0.16); tone(420, 840, 0.2, 0.05, { type: 'triangle' }); }, burst: () => { tone(420, 980, 0.1, 0.06, { type: 'triangle' }); air(2000, 3600, 0.1, 0.08); },
    freeze: () => { glass(1480, 0.28, 0.032); spark(4, 0.08, 4200); }, glassbreak: () => { for (let i = 0; i < 6; i++) glass(1700 + Math.random() * 2400, 0.12 + Math.random() * 0.12, 0.026, i * 0.022); air(6500, 3000, 0.16, 0.14, { slow: 0.001 }); }, shatter: () => { debris(6, 0.2); air(1400, 260, 0.2, 0.22, { slow: 0.001 }); glass(900, 0.12, 0.02); }, break: () => { air(2200, 260, 0.26, 0.28, { slow: 0.001 }); metal(420, 0.24, 0.045); thump(60, 0.3, 0.3); debris(5, 0.16); },
    echo: () => { swish(1100, 2800, 0.14, 0.12); swish(1100, 2800, 0.16, 0.07, 0.11); }, spread: () => { air(500, 1700, 0.24, 0.12, { q: 3 }); tone(260, 560, 0.2, 0.06, { type: 'triangle' }); }, venom: () => { tone(260, 120, 0.1, 0.08, { wobble: 30 }); air(900, 1900, 0.12, 0.08, { q: 5 }); }, sizzle: () => air(5200, 3000, 0.13, 0.09, { q: 1.5 }), doused: () => air(4600, 900, 0.42, 0.16, { kind: 'highpass', q: 0.6 }), snuff: () => { air(2200, 300, 0.26, 0.14); tone(480, 110, 0.22, 0.06); },
    warp: e => { const k = e.small ? 1.7 : 1; tone(300 * k, 980 * k, 0.16, 0.07, { type: 'triangle', wobble: 18 }); air(800 * k, 3000, 0.16, 0.07, { q: 4 }); }, blink: () => { tone(1500, 320, 0.13, 0.07, { type: 'triangle' }); swish(3800, 900, 0.15, 0.12); }, vanish: () => swish(1400, 4200, 0.16, 0.05), unwound: () => { for (let i = 0; i < 6; i++) tone(1300 - i * 130, 1000 - i * 110, 0.03, 0.06, { type: 'square', cut: 3500, at: i * (0.05 + i * 0.012) }); }, rewind: () => { tone(200, 900, 0.5, 0.08, { type: 'triangle', slow: 0.3 }); air(600, 4200, 0.5, 0.1, { q: 2, slow: 0.45 }); },
    spit: () => { tone(420, 210, 0.1, 0.08, { type: 'triangle' }); air(1300, 2600, 0.1, 0.09, { q: 3 }); }, catch: () => { thump(150, 0.07, 0.16); air(1800, 900, 0.05, 0.1); }, absorb: () => { tone(300, 560, 0.15, 0.08, { slow: 0.05 }); glass(900, 0.16, 0.012); }, torn: () => { air(3800, 1500, 0.1, 0.16, { q: 1.5, slow: 0.002 }); air(2600, 4400, 0.07, 0.1, { at: 0.06 }); }, puff: () => air(900, 400, 0.09, 0.09, { kind: 'lowpass' }), feather: () => { swish(1700, 3300, 0.26, 0.07); bell(1319, 0.3, 0.02); },
    cast: e => CAST[e.id]?.(), special: () => { tone(200, 560, 0.2, 0.1, { type: 'triangle' }); swish(700, 2400, 0.24, 0.12); tone(600, 1100, 0.22, 0.04, { at: 0.06 }); }, lift: () => { swish(500, 2500, 0.4, 0.12); tone(260, 820, 0.36, 0.06, { type: 'triangle' }); },
    mend: () => tune([523, 784], 0.07, 0.3, 0.035), mended: () => tune([523, 659, 1047], 0.08, 0.5, 0.05), refund: () => tune([784, 1175], 0.06, 0.3, 0.05), aurora: () => tune([659, 988], 0.08, 0.5, 0.025), sheltered: () => { bell(587, 0.35, 0.05); swish(900, 2000, 0.2, 0.06); }, returned: () => tune([784, 523], 0.09, 0.3, 0.045),
    // Mobs and bosses
    speak: () => growl(72, 55, 0.9, 0.08), roar: () => { growl(125, 48, 0.95, 0.15); tone(60, 30, 0.8, 0.2, { slow: 0.05 }); }, boss: () => { tone(44, 88, 1.4, 0.14, { type: 'sawtooth', cut: 500, slow: 0.5 }); for (const f of [55, 82.4, 98]) tone(f, f, 1.9, 0.06, { type: 'sawtooth', cut: 700, slow: 0.3, echo: 0.6 }); thump(40, 0.8, 0.3, 0.05); }, omen: () => { tone(52, 30, 1.7, 0.24, { slow: 0.3, wobble: 5 }); for (const f of [98, 104, 139]) tone(f, f * 0.97, 1.7, 0.035, { type: 'sawtooth', cut: 800, slow: 0.5, echo: 0.6 }); },
    monarch: () => { for (const [i, f] of [98, 147, 196].entries()) tone(f, f, 0.8 - i * 0.12, 0.07, { type: 'sawtooth', cut: 1300, slow: 0.04, at: i * 0.12 }); thump(50, 0.5, 0.26); }, stolen: () => { tone(900, 1500, 0.06, 0.07, { type: 'triangle' }); tone(1100, 600, 0.14, 0.07, { type: 'triangle', at: 0.08 }); metal(1700, 0.16, 0.018, 0.04); },
    // Good news
    wave: e => { tune([294, 440], 0.1, 0.4, 0.06); thump(70, 0.25, 0.14); if (e.monarch) growl(105, 62, 0.7, 0.07); }, clear: () => tune([523, 659, 784, 1047], 0.075, 0.45, 0.05), dethroned: () => { blast(1.1, 0.14); tune([392, 523, 659, 784, 1047], 0.08, 0.6, 0.06); }, felled: () => { blast(1.5, 0.2); tune([262, 392, 523, 659, 784, 1047], 0.11, 1, 0.065, 0.15); }, triumph: () => tune([392, 523, 659, 1047, 1319], 0.1, 0.9, 0.06), lastLeaf: () => { tune([392, 587, 784], 0.12, 0.8, 0.06); swish(700, 2400, 0.7, 0.07); },
    pickup: () => { thump(170, 0.06, 0.1); tune([659, 988], 0.07, 0.35, 0.055); }, rare: () => tune([784, 988, 1175, 1568], 0.07, 0.6, 0.05), rift: () => { tone(180, 720, 0.5, 0.07, { type: 'triangle', slow: 0.2, wobble: 7 }); tune([622, 932, 1245, 1865], 0.09, 0.8, 0.045, 0.16); air(1200, 5200, 0.6, 0.05, { q: 3, slow: 0.3 }); },
    leaf: e => e.stone ? (thump(210, 0.06, 0.1), glass(740, 0.16, 0.02)) : (bell(1175, 0.18, 0.035), air(3600, 5200, 0.07, 0.04, { q: 2 })), eat: () => { for (let i = 0; i < 2; i++) air(1500, 600, 0.05, 0.2, { q: 2, at: i * 0.1, slow: 0.001 }); tune([523, 698], 0.08, 0.25, 0.035, 0.16); }, buy: () => { metal(2100, 0.1, 0.012); tune([587, 880], 0.07, 0.35, 0.055); }, slot: () => tune([494, 740, 988], 0.08, 0.5, 0.05), opened: () => tune([330, 494, 659, 988], 0.11, 0.7, 0.055),
    guest: () => tune([440, 659, 554], 0.12, 0.45, 0.05), event: () => tune([523, 784], 0.09, 0.35, 0.045), pactWon: () => { tune([330, 494, 659, 988, 1319], 0.08, 0.7, 0.06); thump(60, 0.3, 0.14); }, pactLost: () => { tune([392, 370, 262], 0.15, 0.5, 0.05); tone(130, 60, 0.7, 0.1, { type: 'triangle' }); },
    reel: e => { air(2600, 1500, 0.025, 0.14, { slow: 0.001 }); tone(520 + e.n * 130, 480 + e.n * 130, 0.06, 0.06, { type: 'triangle' }); }, payout: e => { tune(e.won === 'seven' ? [523, 659, 784, 1047, 1319, 1568] : [659, 880, 1175], 0.08, 0.35, 0.055); if (e.won === 'seven') for (let i = 0; i < 9; i++) metal(2200 + Math.random() * 900, 0.12, 0.012, 0.3 + i * 0.06); },
    runOver: () => { tune([392, 330, 294, 196], 0.2, 0.8, 0.06); tone(98, 60, 1.2, 0.12, { slow: 0.1, at: 0.6 }); },
    // The page itself
    chest: e => { thump(90, 0.16, 0.2); tune([440, 554, 659, 880, 1109].slice(0, e.rarity + 1), 0.09, 0.5, 0.055, 0.09); },
    click: () => bell(620, 0.14, 0.05), lid: e => { tone(150 + e.step * 40, 110 + e.step * 30, 0.1, 0.12, { type: 'triangle' }); air(800, 1700, 0.09, 0.1, { q: 3 }); }, tip: () => tune([523, 659, 784], 0.08, 0.25, 0.05)
  };
  // Sounds that happen all the time wander a little in pitch, so a fight never sounds like a typewriter. Tunes never do.
  const STEADY = new Set(['note', 'clear', 'dethroned', 'felled', 'triumph', 'lastLeaf', 'pickup', 'rare', 'rift', 'runOver', 'chest', 'buy', 'slot', 'opened', 'guest', 'event', 'pactWon', 'pactLost', 'payout', 'reel', 'click', 'tip', 'mend', 'mended', 'refund', 'aurora', 'returned', 'wave', 'getUp', 'defy']);
  // Evens them out. Measured as a small speaker would play them, so a swing stays under a crit and a crit under a boss.
  const SCALE = { swing: 0.75, execute: 0.47, kill: 1.46, shell: 1.46, swat: 1.78, down: 0.5, getUp: 0.8, defy: 0.7, leap: 1.29, hop: 1.4, early: 1.55, empty: 1.93, swap: 1.74, primed: 1.45, launch: 1.46, grounded: 0.76, bounce: 2.54, boom: 0.76, quake: 1.46, slam: 0.56, tremor: 1.2, windup: 0.59, overload: 0.56, lightning: 0.79, ray: 1.7, burst: 1.88, freeze: 1.76, glassbreak: 0.79, shatter: 2.72, echo: 1.93, spread: 1.66, venom: 1.45, doused: 0.64, snuff: 1.62, warp: 1.27, blink: 1.38, vanish: 1.5, rewind: 0.81, spit: 1.76, absorb: 0.52, torn: 0.66, puff: 2.6, feather: 1.78, special: 1.43, lift: 1.97, aurora: 0.75, sheltered: 1.2, returned: 0.75, speak: 0.62, roar: 0.81, boss: 0.7, monarch: 0.58, wave: 0.66, clear: 0.83, lastLeaf: 0.68, leaf: 1.82, buy: 1.27, guest: 0.83, event: 0.62, pactLost: 0.56, reel: 2.19, click: 1.91, lid: 1.29 };

  // Ten hits in the same instant are one loud hit, not ten. Each sound has to wait its turn, and gets quieter when it's asked for over and over.
  // place runs from -1, far left, to 1, far right
  function play(id, e = {}, loudness = 1, place = 0) {
    const make = PLAY[id];
    if (!ctx || !make || loudness < 0.002) return false;
    const now = ctx.currentTime, key = id === 'cast' ? id + e.id : id, gap = now - (last[key] ?? -9);
    lately = lately.filter(t => now - t < 0.1);
    if (gap < 0.03 || lately.length >= CROWD && !STEADY.has(id) && id !== 'hurt') return false;
    lately.push(now);
    busy[key] = gap < 0.35 ? Math.min(6, (busy[key] || 0) * (1 - gap * 1.5) + 1) : 0;
    last[key] = now;
    out = ctx.createGain(); wet = ctx.createGain(); base = now + 0.003; turn = STEADY.has(id) ? 1 : 0.94 + Math.random() * 0.12;
    const vol = loudness * (SCALE[id] ?? 1) / (1 + busy[key] * 0.16), side = ctx.createStereoPanner?.();
    out.gain.value = vol; wet.gain.value = vol * 0.35;
    if (side) { side.pan.value = Math.max(-0.7, Math.min(0.7, place)); out.connect(side).connect(bus); } else out.connect(bus);
    wet.connect(room);
    make(e);
    return true;
  }
  return { use, wake, play, ids: () => Object.keys(PLAY), casts: () => Object.keys(CAST), SCALE, ready: () => !!ctx };
})();
