// Every sprite is drawn in code at load, so there are no image files to manage.
globalThis.Art = (() => {
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const noise = (x, y) => {
    let n = Math.imul(Math.floor(x) + 71, 374761393) ^ Math.imul(Math.floor(y) + 37, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };

  const cache = {}, plots = {};

  let dressUp = null; // Made on first use, once the colours below exist
  const heroArt = () => dressUp ||= HeroArt({ AURA, canvas, blend, TINT, REGAL, INK }), hero = (...how) => heroArt()(...how);
  Object.defineProperty(hero, 'kit', { get: heroArt });

  // The tortoise is worked out pixel by pixel, so it can face 16 ways and stay crisp.
  // heat: 0 cold, 1 warm, 2 blazing. pace: 0 to 3. tuck: how far its head has pulled in, or -1 to stretch it out.
  function tortoise(face, heat, pace, look, bare = false, big = 1, tuck = 0) {
    big = Math.round(big * 20) / 20;
    const dir = ((Math.round(face / (Math.PI / 8)) % 16) + 16) % 16;
    const pose = `t${dir}${heat}${pace % 4}${look === 'young'}${bare}${big}${tuck}`, key = pose + look;
    if (cache[key]) return cache[key];
    const small = look === 'young', size = small ? 0.5 : big, n = big > 1 ? Math.ceil(23 * big) * 2 : 46, c = canvas(n, n);
    const a = dir * Math.PI / 8, cos = Math.cos(a), sin = Math.sin(a), stride = [1.9, 0, -1.9, 0][pace % 4], head = 12.4 - tuck * 2.2;
    const inside = (u, v, cu, cv, ru, rv) => ((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2 < 1;
    const lava = [['#5b2c2f', '#43222a'], ['#ff8f3d', '#d9472f'], ['#fff6c9', '#ffc24d']][heat];
    const at = (px, py) => {
      const dx = (px + 0.5 - n / 2) / size, dy = (py + 0.5 - n / 2) / size;
      const u = dx * cos + dy * sin, v = -dx * sin + dy * cos, light = -dx * 0.6 - dy, g = noise(Math.round(u * 1.3) + 50, Math.round(v * 1.3) + 50);
      for (const e of [2.5, -2.5]) if (inside(u, v, head + 1, e, 1.3, 1.1)) return heat > 1 ? '#fff6c9' : '#1b1524';
      if (!small && !bare && u > head - 5 && inside(u, v, head - 4, 0, 3.4, 9.5)) return Math.abs(v) > 7.6 ? '#ffe9c0' : light > 2 ? '#fdf6e0' : g > 0.75 ? '#a99e8e' : '#c9bfae';
      if (inside(u, v, 0, 0, 10.8, 9.4)) {
        // Six-sided plates of cooled rock, with lava moving between them and a vent in the middle
        const vent = Math.hypot(u + 0.5, v);
        if (!small && vent < 2.3) return heat ? (vent < 1.2 ? '#fffbe0' : lava[0]) : '#43222a';
        const seam = Math.min(Math.abs(Math.abs(v) - 3.3 - Math.sin(u * 0.9) * 0.7), Math.abs(u) > 1 ? Math.abs(Math.abs(u) - 4.8 + Math.sin(v * 0.8) * 0.6) : 9, vent - 2.3);
        if (seam < 0.85) return (u * 0.7 + pace * 2 + 40) % 6 < 3 ? lava[0] : lava[1];
        // Spikes along the ridge
        if (!small && Math.abs(v) < 1.2 && Math.abs(Math.abs(u + 0.5) - 6.6) < 1.6) return '#f0a35e';
        return light > 5 ? (g > 0.6 ? '#d9785a' : '#b85a48') : light > 0 ? (g > 0.8 ? '#a94a40' : '#8f3f3c') : light > -5 ? '#6f2f38' : '#54252f';
      }
      if (inside(u, v, head, 0, 4.4, 4)) return u > head + 2.6 && Math.abs(v) < 1 ? '#c9763f' : light > -8 ? (g > 0.8 ? '#ffc48a' : '#f0a35e') : '#c9763f';
      for (const [x, y, way] of [[6, 9.4, 1], [-6.4, 9.4, -1], [6, -9.4, -1], [-6.4, -9.4, 1]]) {
        if (inside(u, v, x + stride * way + 2.2, y, 1.5, 2.2)) return '#ffe9c0';
        if (inside(u, v, x + stride * way, y, 3.4, 2.9)) return g > 0.75 ? '#e59a5c' : '#c9763f';
      }
      if (inside(u, v, -12, stride * 0.7, 3.6, 1.5)) return u < -13.6 ? lava[0] : '#c9763f';
      return null;
    };
    return cache[key] = print(c, plots[pose] ||= plot(n, n, at), look);
  }

  // Works out every pixel once: the colours, plus an outline round them. Sprites are made in the middle of a fight, so this has to be quick.
  const DARK = '#1b1524', INKS = new Map();
  // A colour as one number, the way a canvas keeps it in memory
  const inkOf = col => { let n = INKS.get(col); if (n === undefined) { const h = col.length === 4 ? col.replace(/[0-9a-f]/gi, d => d + d) : col; INKS.set(col, n = (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0); } return n; };
  function plot(w, h, at) {
    const raw = new Uint32Array(w * h), out = new Uint32Array(w * h), dark = inkOf(DARK);
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { const col = at(i, j); if (col) raw[k] = inkOf(col); }
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; out[k] = raw[k] || (raw[k + 1] || raw[k - 1] || raw[k + w] || raw[k - w] ? dark : 0); }
    return out;
  }
  // Puts a plot on a canvas, mirrored if it should be, with any status tint
  function print(c, dots, look, flip = false, damp = 0.84, icy = 0.55) {
    const w = c.width, h = c.height, x = c.getContext('2d'), image = x.createImageData(w, h), to = new Uint32Array(image.data.buffer), [white, wet, cold] = ['#ffffff', '#8fe3ec', '#d6f1ff'].map(inkOf);
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) {
      const col = dots[flip ? k + w - 1 - 2 * i : k];
      if (col) to[k] = look === 'flash' ? white : look === 'wet' && noise(i, j) > damp ? wet : look === 'cold' && noise(i, j) > icy ? cold : col;
    }
    x.putImageData(image, 0, 0);
    return c;
  }
  const paint = (c, at, look) => print(c, plot(c.width, c.height, at), look);

  const oval = (u, v, cu, cv, ru, rv) => ((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2 < 1;
  const INK = '#1b1524';

  // Each creature is a colour for a point (u, v), measured from its centre. s holds its current state.
  const CREATURE = {
    // A straw dummy on a post, with a target painted on its chest
    dummy(u, v, s) {
      if (s.pose === 'windup') u -= v < 6 ? 2 : 0;
      const n = noise(Math.round(u) + 20, Math.round(v) + 60);
      if (Math.abs(v + 6.5) < 0.9 && Math.abs(Math.abs(u) - 2.2) < 0.9) return INK;
      if (oval(u, v, 0, -8, 5.4, 5)) return n > 0.7 ? '#fff0b8' : u + v < -9 ? '#f0d58a' : '#d9b25f';
      if (Math.abs(v + 2.6) < 1 && Math.abs(u) < 4.6) return '#c33f5c';
      if (v > -2 && v < 9 && Math.abs(u) < 6.4) { const d = Math.hypot(u, v - 3.2); return d < 1.6 ? '#e8476f' : d < 3.2 ? '#f7f0dc' : d < 4.6 ? '#e8476f' : n > 0.72 ? '#fff0b8' : u < -2 ? '#f0d58a' : '#d9b25f'; }
      if (Math.abs(v - 0.5) < 1.6 && Math.abs(u) < 13) return Math.abs(u) > 11 ? '#f0d58a' : '#a8703e';
      if (v >= 9 && v < 15 && Math.abs(u) < 1.6) return u < 0 ? '#a8703e' : '#7a4a3a';
      return null;
    }
  };
  Object.assign(CREATURE, BeastArt({ noise, oval, INK }));

  // Odrun, drawn big: down on one knee, with both arms up against the ceiling. mood is hold, strike or hurt.
  function odrun(mood, phase, look) {
    return cache[`odrun${mood}${phase}${look}`] ||= paint(canvas(132, 122), (i, j) => {
      const u = i - 66, v = j - 64, n = noise(i >> 1, j >> 1), hurt = mood === 'hurt';
      const stone = (light, mid, dark) => { const l = u * 0.6 + v * 0.7 + (n - 0.5) * 14; return l < -16 ? light : l < 14 ? mid : dark; };
      // Cracks open as he weakens, with the light of the Cragheart behind them.
      const crack = k => phase >= k && Math.abs(Math.sin(u * 0.23 + k * 2) * 6 + (v - 4) * 0.5 - u * 0.3 + k * 3) < (hurt ? 1.5 : 0.9) && Math.abs(u) < 24;
      if (Math.abs(u) < 9 && Math.abs(v - 6) + Math.abs(u) < 10) return Math.abs(v - 6) + Math.abs(u) < 5 ? '#fff6c9' : hurt ? '#ffb03f' : '#f7d86c';
      for (const x of [-7, 7]) if (oval(u, v, x, hurt ? -24 : -25, 3, hurt ? 1.2 : 2)) return hurt ? '#ff8f3d' : '#fff0b0';
      if (oval(u, v, 0, -25, 15, 14)) {
        if (v > -21 && Math.abs(u) < 11 + Math.sin(u) * 2) return n > 0.55 ? '#7fae52' : '#5a8a49';
        return v < -30 ? (n > 0.6 ? '#7fae52' : '#8fa79b') : stone('#a9beb0', '#7f9a90', '#5b766f');
      }
      if (oval(u, v, 0, -11, 11, 9)) return n > 0.5 ? '#6d9c4e' : '#4a7440';
      for (const side of [-1, 1]) {
        const a = u * side, struck = mood === 'strike' && side > 0;
        if (struck) { if (oval(a, v, 47, 38, 13, 11)) return stone('#a9beb0', '#7f9a90', '#4d6862'); if (v > -6 && v < 34 && Math.abs(a - 33 - (v + 6) * 0.32) < 8) return stone('#93ab9f', '#6d8a81', '#4d6862'); }
        else {
          if (oval(a, v, 44, -54, 13, 7)) return stone('#a9beb0', '#7f9a90', '#5b766f');
          if (v > -52 && v < -4 && Math.abs(a - 42 + (v + 28) * 0.18) < 7.5) return Math.floor(v / 9) % 2 && n > 0.75 ? '#7fae52' : stone('#93ab9f', '#6d8a81', '#4d6862');
        }
        if (oval(a, v, 30, -4, 13, 11)) return n > 0.8 && v < -6 ? '#7fae52' : stone('#a9beb0', '#7f9a90', '#5b766f');
      }
      if ([0, 1, 2].some(crack) && oval(u, v, 0, 8, 26, 22)) return hurt ? '#fff0b0' : '#ffb03f';
      if (oval(u, v, 0, 8, 27, 23)) return stone('#93ab9f', '#6d8a81', '#4d6862');
      if (oval(u, v, -22, 36, 17, 12)) return stone('#a9beb0', '#7f9a90', '#5b766f');
      if (oval(u, v, 20, 42, 24, 9)) return stone('#93ab9f', '#6d8a81', '#4d6862');
      if (oval(u, v, -24, 49, 14, 6)) return '#4d6862';
      return null;
    }, look);
  }
  const boulder = worn => cache[`boulder${worn}`] ||= paint(canvas(30, 28), (i, j) => {
    const u = i - 14.5, v = j - 13.5, n = noise(i + 5, j + 9);
    if (!oval(u, v, 0, 0, 12.5 - (n > 0.8 ? 1 : 0), 11.5)) return null;
    if (worn && Math.abs(u * 0.7 + Math.sin(v * 0.8) * 2.4) < 0.9) return INK;
    return v < -6 && n > 0.45 ? '#7fae52' : u + v < -7 ? '#b9ccc0' : u + v < 6 ? '#8ba59a' : '#5f7b73';
  }, '');

  const STILL = { lit: true, walk: 0, breath: 0, wind: 0, hit: false, down: false, dive: false, look: 0, air: false, charge: false, broken: false };
  function creature(kind, flip, s, look, big = 1) {
    s = { ...STILL, ...s };
    if (kind === 'wickling') big *= 0.84; // Imps are small
    big = Math.round(big * 20) / 20;
    const pose = `c${kind}${s.lit}${s.walk}${s.breath}${s.wind}${s.hit}${s.down}${s.dive}${s.air}${s.charge}${s.broken}${s.look}${s.pose === 'windup'}/${big}`, key = `${pose}${flip}${look}`;
    if (cache[key]) return cache[key];
    const n = Math.ceil((ROOMY[kind] || 23) * Math.max(1, big) * (big > 1 ? 1.03 : 1)) * 2;
    // Facing the other way, flashing, wet and cold are all the same drawing.
    const dots = plots[pose] ||= plot(n, n, (i, j) => CREATURE[kind]((i + 0.5 - n / 2) / big, (j + 0.5 - n / 2) / big, s));
    return cache[key] = print(canvas(n, n), dots, look, flip);
  }
  const ROOMY = { skywyrm: 25, magpie: 24, tollkeeper: 24, cog: 25, drone: 25, jelly: 25 };

  // A Shadow Twin is you, armour and all, drawn in the colours of the night.
  function shadowOf(look, armour, dir, step, flip, mood, tint = '', big = 1) {
    big = Math.round(big * 10) / 10;
    const key = `twin${JSON.stringify(look)}${JSON.stringify(armour)}${dir}${JSON.stringify(step)}${flip}${mood}${tint}${big}`;
    if (cache[key]) return cache[key];
    const from = hero(dir, step, flip, look, armour), w = from.width, h = from.height, px = from.getContext('2d').getImageData(0, 0, w, h).data;
    const at = (i, j) => {
      const x = Math.floor((i - 3) / big), y = Math.floor((j - 3) / big), o = (y * w + x) * 4;
      if (x < 0 || y < 0 || x >= w || y >= h || !px[o + 3]) return null;
      const l = (px[o] * 0.3 + px[o + 1] * 0.55 + px[o + 2] * 0.15) / 255;
      if (from.eyes.some(e => e[0] === x && e[1] === y)) return mood ? '#ffffff' : '#ff5fa8';
      return l < 0.15 ? (mood ? '#ff5fa8' : '#1c1236') : l < 0.35 ? '#3a2670' : l < 0.6 ? '#5a40a8' : l < 0.82 ? '#8464d8' : '#c0a8ff';
    };
    return cache[key] = paint(canvas(Math.ceil(w * big) + 6, Math.ceil(h * big) + 6), at, tint);
  }

  // Areas share the same tiles and swap the colours.
  const PALETTE = {
    glowcap: {
      '#7d9f86': '#3f5a5e', '#789a82': '#3a5458', '#8db096': '#5f8f86', '#698b76': '#2f464c', '#5c7f6d': '#26383f', '#10282b': '#10131f', '#183639': '#1c2233',
      '#2f6660': '#4a3548', '#5fa08e': '#7a5a6a', '#234f4d': '#33243a', '#3d7a70': '#5f8f86', '#2d8fa3': '#6a3f9a', '#1d5f72': '#4a2a72', '#7fb09a': '#b98ae0', '#bff0e6': '#d6b3ff',
      '#4f7a4d': '#2f8f8a', '#76a45b': '#6ff0d0', '#f7d86c': '#6ff0d0', '#fff6c9': '#ffffff'
    },
    clockwork: {
      '#7d9f86': '#a8906e', '#789a82': '#a08866', '#8db096': '#c9b088', '#698b76': '#86704f', '#5c7f6d': '#6a5640', '#10282b': '#241c22', '#183639': '#362a30',
      '#2f6660': '#7a4f3a', '#5fa08e': '#e0b560', '#234f4d': '#55362c', '#3d7a70': '#c9964a', '#4f7a4d': '#6f7f94', '#76a45b': '#c9d6e8', '#f7d86c': '#ffb03f', '#fff6c9': '#fff0c0'
    },
    starfall: {
      '#7d9f86': '#5a5a86', '#789a82': '#54547e', '#8db096': '#8a86c0', '#698b76': '#44446c', '#5c7f6d': '#36365a', '#10282b': '#0d0b1f', '#183639': '#1b1838',
      '#2f6660': '#4a3f86', '#5fa08e': '#c0b0ff', '#234f4d': '#332a66', '#3d7a70': '#7a6fd0', '#4f7a4d': '#7a6fd0', '#76a45b': '#ffd6f5', '#f7d86c': '#ff9fdc', '#fff6c9': '#ffffff',
      '#7ec4e6': '#120e2a', '#a9dcf2': '#3a2a6a', '#d5f0fb': '#ffffff', '#76a14e': '#c0b0ff', '#674c3a': '#4a3f86', '#8a6a4a': '#7a6fd0', '#4d382e': '#2a2352'
    },
    yard: { '#7d9f86': '#a8a06a', '#789a82': '#a29a64', '#8db096': '#c4bb82', '#698b76': '#8c8454', '#5c7f6d': '#746c48', '#10282b': '#26341f', '#183639': '#33482a', '#2f6660': '#7a5a3a', '#5fa08e': '#c99a5c', '#234f4d': '#5a4030', '#3d7a70': '#9a7448' },
    deepspine: {},
    stillwinter: {
      '#7d9f86': '#c6d5e8', '#789a82': '#bfcfe4', '#8db096': '#e6eef8', '#698b76': '#a9bcd6', '#5c7f6d': '#93a6c6', '#10282b': '#1c2342', '#183639': '#2a3259',
      '#2f6660': '#8a5a4e', '#5fa08e': '#ffffff', '#234f4d': '#5f3b3c', '#3d7a70': '#c9d8ee', '#2d8fa3': '#7db8e0', '#1d5f72': '#4f83b8', '#7fb09a': '#f4f9ff', '#bff0e6': '#ffffff',
      '#4f7a4d': '#c33f5c', '#76a45b': '#f7d86c', '#f7d86c': '#8fd0ff', '#fff6c9': '#ffffff'
    },
    choir: {
      '#7d9f86': '#74809f', '#789a82': '#6e7a99', '#8db096': '#8995b3', '#698b76': '#5d6988', '#5c7f6d': '#4a5474', '#10282b': '#171b36', '#183639': '#232a4e',
      '#2f6660': '#4a5487', '#5fa08e': '#a4aede', '#234f4d': '#333c66', '#3d7a70': '#5f6aa6', '#2d8fa3': '#23788a', '#1d5f72': '#15505f', '#7fb09a': '#a4aede', '#bff0e6': '#9ff0dc',
      '#4f7a4d': '#2d6f5a', '#76a45b': '#6fc09a', '#f7d86c': '#c08cf5', '#fff6c9': '#f0e0ff'
    },
    kilnlands: {
      '#7d9f86': '#8d6a5e', '#789a82': '#866358', '#8db096': '#a8806c', '#698b76': '#6e4e4a', '#5c7f6d': '#55393c', '#10282b': '#24141c', '#183639': '#38202a',
      '#2f6660': '#6a3a3a', '#5fa08e': '#d98a5a', '#234f4d': '#472630', '#3d7a70': '#8a4f45', '#4f7a4d': '#3a2830', '#76a45b': '#e8543a', '#f7d86c': '#ff8f3d', '#fff6c9': '#ffe27a'
    },
    steppe: {
      '#7d9f86': '#94bf62', '#789a82': '#8db85c', '#8db096': '#b4d97a', '#698b76': '#76a14e', '#5c7f6d': '#5f8a4a', '#10282b': '#2b5470', '#183639': '#3a6a88',
      '#2f6660': '#8a6a4a', '#5fa08e': '#d9c08a', '#234f4d': '#674c3a', '#3d7a70': '#a9d070', '#4f7a4d': '#5f9149', '#76a45b': '#ffffff', '#f7d86c': '#9fe0f0', '#fff6c9': '#ffffff'
    },
    glass: {
      '#7d9f86': '#dcb894', '#789a82': '#d6b08c', '#8db096': '#f3d8b4', '#698b76': '#bd9276', '#5c7f6d': '#9a7268', '#10282b': '#3a2750', '#183639': '#54386e',
      '#2f6660': '#5d8fb5', '#5fa08e': '#e6fbff', '#234f4d': '#3f6590', '#3d7a70': '#9fdcf0', '#2d8fa3': '#54a8c4', '#1d5f72': '#347a9c', '#7fb09a': '#fff0d0', '#bff0e6': '#ffffff',
      '#4f7a4d': '#8fd9f2', '#76a45b': '#ffffff', '#f7d86c': '#ffc7ec', '#fff6c9': '#ffffff'
    },
    odrun: { '#7d9f86': '#6b8a78', '#789a82': '#668573', '#8db096': '#7f9f8a', '#698b76': '#577666', '#5c7f6d': '#48665a' },
    pyraxis: { '#7d9f86': '#7a5148', '#789a82': '#724b44', '#8db096': '#98685a', '#698b76': '#5e3b3a', '#5c7f6d': '#472c30', '#10282b': '#1c0f16', '#183639': '#331a22', '#2f6660': '#5d2c34', '#5fa08e': '#c9643f', '#234f4d': '#3b1c26', '#3d7a70': '#7b3f3a', '#4f7a4d': '#3a2830', '#76a45b': '#f7d86c', '#f7d86c': '#ff8f3d', '#fff6c9': '#ffe27a' },
    colossus: { '#7d9f86': '#a8a294', '#789a82': '#a19b8d', '#8db096': '#c4bdac', '#698b76': '#8b8578', '#5c7f6d': '#6f6a62', '#10282b': '#23304a', '#183639': '#34456a', '#2f6660': '#7d7568', '#5fa08e': '#ded5bf', '#234f4d': '#585249', '#3d7a70': '#aaa28f', '#4f7a4d': '#6f9152', '#76a45b': '#a5c46a', '#f7d86c': '#ffffff', '#fff6c9': '#ffffff' },
    malakar: { '#7d9f86': '#3f4a7d', '#789a82': '#3b4676', '#8db096': '#5663a0', '#698b76': '#323b68', '#5c7f6d': '#282f57', '#10282b': '#120f2a', '#183639': '#221c46', '#2f6660': '#5a3f86', '#5fa08e': '#b98ae0', '#234f4d': '#3a2a60', '#3d7a70': '#6f55a8', '#4f7a4d': '#4a3f8c', '#76a45b': '#ff9fdc', '#f7d86c': '#ffffff', '#fff6c9': '#ffffff' },
    blight: { '#7d9f86': '#5d5468', '#789a82': '#574e62', '#8db096': '#786a80', '#698b76': '#4a4156', '#5c7f6d': '#3a3246', '#10282b': '#170d1d', '#183639': '#2a1530', '#2f6660': '#4f2745', '#5fa08e': '#a3456f', '#234f4d': '#321833', '#3d7a70': '#6d3558', '#2d8fa3': '#7a1c48', '#1d5f72': '#4f1234', '#7fb09a': '#786a80', '#bff0e6': '#ff5f9d', '#4f7a4d': '#7a2450', '#76a45b': '#d6245a', '#f7d86c': '#ff5f9d', '#fff6c9': '#ffe0ec' },
    chronarch: { '#7d9f86': '#b89a6c', '#789a82': '#b09266', '#8db096': '#d6ba88', '#698b76': '#977a54', '#5c7f6d': '#775e42', '#10282b': '#1a1b30', '#183639': '#2b2d4a', '#2f6660': '#6a4a30', '#5fa08e': '#f0c868', '#234f4d': '#4a3224', '#3d7a70': '#a8742c', '#4f7a4d': '#a8742c', '#76a45b': '#e0b04a', '#f7d86c': '#fff0c0', '#fff6c9': '#ffffff' }
  };

  function room(area) {
    const { T, COLS, ROWS } = Rules, map = Rules.maps[area], swap = PALETTE[area], c = canvas(COLS * T, ROWS * T), x = c.getContext('2d');
    const dot = (col, a, b, w = 1, h = 1) => { x.fillStyle = swap[col] || col; x.fillRect(a, b, w, h); };
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const px = i * T, py = j * T, t = map[j][i], r = noise(i, j);
      if (t === '#') {
        const front = map[j + 1] && map[j + 1][i] !== '#';
        dot('#10282b', px, py, T, T);
        if (r > 0.5) dot('#183639', px + 3 + r * 6, py + 4, 4, 2);
        if (front) {
          dot('#2f6660', px, py + 3, T, 13);
          dot('#5fa08e', px, py + 3, T, 2);
          dot('#234f4d', px, py + 12, T, 4);
          dot('#234f4d', px + 4 + Math.floor(r * 6), py + 5, 1, 7);
          dot('#234f4d', px, py + 8, 6 + Math.floor(r * 5), 1);
          // Lit windows in the town, stained glass in the cathedral
          if (area === 'stillwinter' && i % 2) { dot(INK, px + 5, py + 6, 6, 7); x.fillStyle = '#ffd66b'; x.fillRect(px + 6, py + 7, 4, 5); }
          if (area === 'choir' && i % 3 === 1) ['#e8476f', '#f7d86c', '#6fdfe0'].forEach((q, n) => { x.fillStyle = q; x.fillRect(px + 5 + n * 2, py + 5, 2, 7); });
        }
        if (map[j - 1] && map[j - 1][i] !== '#') dot('#3d7a70', px, py, T, 1);
      } else if (t === '<' || t === '>') {
        dot('#4a3f3a', px, py, T, T); dot('#5c4f46', px, py + 2, T, 12);
        if (map[j - 1][i] !== t) { dot('#e0b560', px, py, T, 2); dot('#6a4a2a', px + 6, py, 3, 2); }
        if (map[j + 1][i] !== t) { dot('#e0b560', px, py + 14, T, 2); dot('#6a4a2a', px + 6, py + 14, 3, 2); }
      } else if (t === '!') {
        dot('#e8543a', px, py, T, T);
        for (let n = 0; n < 4; n++) dot(n % 2 ? '#ffb03f' : '#ff7a35', px + Math.floor(noise(i * 5 + n, j) * 11), py + Math.floor(noise(i, j * 5 + n) * 14), 5, 2);
        if (map[j - 1][i] !== '!') { dot('#43202a', px, py, T, 4); dot('#8f2f35', px, py + 4, T, 1); }
        if (map[j][i - 1] !== '!') dot('#8f2f35', px, py, 2, T);
        if (map[j][i + 1] !== '!') dot('#ffe27a', px + T - 1, py, 1, T);
      } else if (t === '_') {
        // Open sky, with the cut edge of the island above it
        dot('#7ec4e6', px, py, T, T);
        if (r > 0.6) dot('#a9dcf2', px + 1 + Math.floor(r * 5), py + 6, 9, 3);
        if (r > 0.75) dot('#d5f0fb', px + 3 + Math.floor(r * 5), py + 5, 6, 2);
        if (map[j - 1][i] !== '_') { dot('#76a14e', px, py, T, 3); dot('#674c3a', px, py + 3, T, 6); dot('#8a6a4a', px + Math.floor(r * 8), py + 5, 5, 2); dot('#4d382e', px + 2, py + 9, 5 + Math.floor(r * 6), 3); }
      } else if (t === '~') {
        dot('#2d8fa3', px, py, T, T);
        if (map[j - 1][i] !== '~') { dot('#1d5f72', px, py, T, 4); dot('#7fb09a', px, py, T, 1); }
        if (map[j + 1][i] !== '~') dot('#bff0e6', px, py + T - 1, T, 1);
        if (map[j][i - 1] !== '~') dot('#1d5f72', px, py, 2, T);
        if (map[j][i + 1] !== '~') dot('#bff0e6', px + T - 1, py, 1, T);
      } else {
        dot((i + j) % 2 ? '#7d9f86' : '#789a82', px, py, T, T);
        for (let n = 0; n < 5; n++) {
          const a = noise(i * 9 + n, j * 5), b = noise(j * 7, i * 3 + n);
          dot(a > 0.5 ? '#8db096' : '#698b76', px + Math.floor(a * 14), py + Math.floor(b * 14), a > 0.7 ? 3 : 2, 1);
        }
        if (map[j - 1][i] === '#') dot('#5c7f6d', px, py, T, 4);
        if (r > 0.965) { // Crystal cluster
          ['...o.....', '..oyo....', '..oyo.o..', '.owyyooyo', '.owyyowyo', '.owyyowyo', '.owyyowyo', '..oooooo.'].forEach((row, b) =>
            [...row].forEach((q, a) => q !== '.' && dot({ o: '#1b1524', y: '#f7d86c', w: '#fff6c9' }[q], px + 3 + a, py + 4 + b)));
        } else if (r < 0.1) { // Moss tuft
          dot('#4f7a4d', px + 4, py + 7, 7, 3); dot('#76a45b', px + 5, py + 6, 2, 2); dot('#76a45b', px + 8, py + 7, 2, 1);
        }
      }
    }
    if (DECOR[area]) for (let j = 1; j < ROWS; j++) for (let i = 1; i < COLS - 4; i++) if (map[j][i] === '#' && map[j][i - 1] !== '#' && map[j - 1][i] !== '#') DECOR[area](x, i * T, j * T, noise(i * 3, j * 3), map[j][i + 1] === '#');
    return c;
  }
  // Something to look at on top of each block inside an area, drawn from its top left corner
  const DECOR = {
    glowcap(x, a, b, r, wide) {
      const r0 = (k, i, j, w, h) => { x.fillStyle = k; x.fillRect(Math.round(a + i), Math.round(b + j), Math.round(w), Math.round(h)); };
      if (!wide) return;
      const [cap, edge, spot] = r > 0.6 ? ['#4fd6c0', '#1f7f86', '#d6fff4'] : r > 0.3 ? ['#e06ad0', '#8a3a96', '#ffe0fb'] : ['#5f9bff', '#3a55b0', '#dcebff'];
      r0(INK, 9, 2, 14, 28); r0('#d9c9b0', 10, 2, 12, 27); r0('#a8957c', 18, 2, 4, 27); r0('#f4ead2', 11, 2, 2, 27);
      for (let j = -16; j < 6; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - ((j - 5) / 22) ** 2)) * 25); r0(INK, 15 - w, j, w * 2 + 2, 1); r0(j > 2 ? edge : cap, 16 - w, j, w * 2, 1); if (j < 3) r0(edge, 16 + w * 0.55, j, w * 0.45, 1); }
      r0(INK, 16 - 23, 6, 46, 1);
      for (const [i, j, w] of [[2, -6, 6], [14, -13, 5], [25, -4, 5], [12, -1, 3], [-4, 1, 3]]) r0(spot, i, j, w, w * 0.7);
    },
    clockwork(x, a, b, r, wide) {
      if (!wide) return;
      const cx = a + 16, cy = b + 9, big = 11;
      for (let j = -big; j <= big; j++) for (let i = -big; i <= big; i++) {
        const d = Math.hypot(i, j), tooth = Math.cos(Math.atan2(j, i) * 8 + r * 6) > 0.1 ? big : big - 2.6;
        if (d > tooth || d < 2.4) continue;
        x.fillStyle = d > tooth - 1.2 ? INK : d < 4 ? '#6a4a2a' : i + j < -4 ? '#ffe9a0' : i + j < 6 ? '#d9a93f' : '#96682c'; x.fillRect(Math.round(cx + i), Math.round(cy + j), 1, 1);
      }
    },
    starfall(x, a, b, r) {
      for (const [i, h, w] of [[2, 20, 5], [8, 30, 6], [14, 16, 4]]) for (let j = 0; j < h; j++) {
        const k = Math.max(1, Math.round(w * Math.min(1, (j + 1) / 7))), l = Math.round(a + i - k / 2), y = b + 13 - h + j;
        x.fillStyle = INK; x.fillRect(l - 1, y, k + 2, 1); x.fillStyle = r > 0.5 ? '#7a6fd0' : '#d06ab8'; x.fillRect(l, y, k, 1); x.fillStyle = '#ffffff'; x.fillRect(l, y, Math.max(1, Math.round(k / 3)), 1);
      }
    }
  };

  // Artefact icons, drawn like the creatures: a colour for each point from the centre
  const ARTEFACTS = {
    staff(u, v) {
      const a = (u - v) * 0.7071, b = (u + v) * 0.7071;
      if (oval(a, b, 7, 0, 2.6, 2.6)) return a + b < 6.4 ? '#ffffff' : '#9df3ff';
      if (oval(a, b, 7, 0, 5, 5) && !oval(a, b, 7.8, 0, 3.8, 3.8) ) return '#f7d86c';
      return Math.abs(b) < 1.2 && a < 4 && a > -11 ? (Math.floor(a + 20) % 4 ? '#6c57ad' : '#f7d86c') : null;
    },
    quickroot(u, v) {
      if (oval(u, v, 4, -5.5, 3.4, 2) || oval(u, v, -3, -7.5, 2.8, 1.8)) return '#a4e060';
      if (Math.abs(u) < 0.9 && v < 0 && v > -7) return '#5f8a3c';
      if (Math.abs(v - 0.5) < 1.2 && Math.abs(u) < 4.6) return '#f4ead2';
      return oval(u, v, 0, 4.6, 7, 5) ? (u + v < 0 ? '#c98f52' : '#96623a') : null;
    },
    totem(u, v) {
      if (Math.abs(u) > 5.4) return Math.abs(v + 6) < 2 && Math.abs(u) < 9 ? '#c08a52' : null;
      if (Math.abs(v) > 9.4) return null;
      if (Math.abs(Math.abs(u) - 2.4) < 1.1 && Math.abs(v + 5.5) < 1.1) return '#9df3ff';
      if (Math.abs(u) < 3 && Math.abs(v + 1.6) < 0.8) return INK;
      if (Math.abs(v - 1.4) < 0.8) return '#6b3f2e';
      return Math.abs(Math.abs(u) - 2.4) < 1.1 && Math.abs(v - 4.6) < 1.1 ? '#f7d86c' : u < -1 ? '#d9a066' : '#a8703e';
    },
    horn(u, v) {
      const d = Math.hypot(u + 2, v + 6), wide = 1.4 + (u + 10) * 0.2;
      if (oval(u, v, 7.4, -3, 2, 4.6)) return '#7a4a3a';
      if (v > -5 && Math.abs(d - 9) < wide) return Math.floor(u + 20) % 5 ? '#f4ead2' : '#7fd6b4';
      return null;
    },
    lens(u, v) {
      if (oval(u, v, 1.5, -2, 5, 5)) return u + v < -2 ? '#f0d6ff' : '#b06be8';
      if (oval(u, v, 1.5, -2, 7, 7)) return '#f7d86c';
      return Math.abs(u + v - 0.5) < 1.6 && u < -2 && u > -9 ? '#7a4a3a' : null;
    },
    bell(u, v) {
      if (oval(u, v, 0, 7.6, 2, 1.8)) return '#f7d86c';
      if (oval(u, v, 0, -8, 2, 1.8)) return '#8571c6';
      if (Math.abs(v - 5) < 1.3 && Math.abs(u) < 8) return '#8571c6';
      if (v > -7 && v < 5 && Math.abs(u) < 3.6 + Math.max(0, v + 2) * 0.45) return noise(Math.round(u) + 12, Math.round(v) + 77) > 0.86 ? '#ffffff' : u < -1.5 ? '#4b3b82' : '#2a2050';
      return null;
    }
  };
  // Weapons that came later and pets are drawn the same way. col is the rarity colour, u runs from grip to tip.
  const GEAR = {
    dagger(u, v, col) {
      if (oval(u, v, -9, 0, 1.6, 1.6)) return '#f7d86c';
      if (u > -3 && u < -0.6 && Math.abs(v) < 4) return '#f7d86c';
      if (u <= -3 && u > -9 && Math.abs(v) < 1.3) return Math.floor(u) % 2 ? '#8a5638' : '#6b3f2e';
      return u >= -0.6 && u < 10 && Math.abs(v) < Math.min(2.4, (10 - u) * 0.6) ? (Math.abs(v) < 0.6 ? '#ffffff' : v < 0 ? col : '#8b7f8f') : null;
    },
    crossbow(u, v, col) {
      if (Math.abs(v) < 0.8 && u > -3 && u < 11) return u > 8 ? '#ffffff' : '#f4ead2';
      if (Math.abs(v) < 2 && u > -11 && u <= 6) return u < -7 ? '#6b3f2e' : v < 0 ? '#a8703e' : '#8a5638';
      if (Math.abs(u - 6 + Math.abs(v) * 0.35) < 1.3 && Math.abs(v) < 10) return Math.abs(v) > 8 ? '#f7d86c' : col;
      return Math.abs(u - 2.4 + (9.5 - Math.abs(v)) * 0.42) < 0.6 && Math.abs(v) < 9.5 ? '#f4ead2' : null;
    },
    anchor(u, v, col) {
      if (oval(u, v, -9.5, 0, 2.6, 2.6)) return oval(u, v, -9.5, 0, 1.2, 1.2) ? null : '#f7d86c';
      if (Math.abs(u + 5) < 1.1 && Math.abs(v) < 5) return '#8a5638';
      const d = Math.hypot(u - 0.5, v);
      if (u > 9 && u < 11.5 && Math.abs(v) < 11.5 - u) return '#ffffff';
      if (u > 1.5 && Math.abs(d - 8.6) < 1.7) return Math.abs(v) > 6.6 ? '#ffffff' : v < 0 ? col : '#8b7f8f';
      if (Math.abs(Math.abs(v) - 7.6) < 2.4 - (u < 1.5 ? (1.5 - u) * 0.9 : 9) && u > -1.5) return '#ffffff';
      return Math.abs(v) < 1.3 && u > -7 && u < 8.6 ? (v < 0 ? col : '#8b7f8f') : null;
    },
    rod(u, v, col) {
      if (oval(u, v, -5, 2.4, 2.4, 2.4)) return oval(u, v, -5, 2.4, 1, 1) ? '#ffffff' : col;
      if (Math.abs(v) < 1.3 && u > -12 && u < -3) return Math.floor(u) % 3 ? '#8a5638' : '#6b3f2e';
      if (Math.abs(v + (u + 3) * 0.05) < 0.8 && u >= -3 && u < 11) return '#d9a066';
      if (Math.abs(u - 10) < 0.6 && v > 0 && v < 5) return '#f4ead2';
      return Math.abs(Math.hypot(u - 8.8, v - 6) - 1.7) < 0.7 && !(u < 8.5 && v < 6) ? '#c4ccd8' : null;
    },
    umbrella(u, v, col) {
      if (u > 10 && u < 12 && Math.abs(v) < 0.8) return '#f7d86c';
      const dome = oval(u, v, 1, 0, 9.4, 10) && u > 1.6 + (Math.floor(Math.abs(v) / 3.4) % 2 ? 1.1 : 0);
      if (dome) return Math.abs(v) < 2 ? '#f4ead2' : Math.abs(v) < 5.6 ? col : '#f4ead2';
      if (Math.abs(v) < 0.8 && u > -9 && u < 3) return '#c4ccd8';
      return Math.abs(Math.hypot(u + 9, v - 2.2) - 2.2) < 0.9 && u < -8.6 ? '#8a5638' : null;
    },
    concertina(u, v, col) {
      if (Math.abs(Math.abs(u) - 8) < 1.8 && Math.abs(v) < 6.4) return Math.abs(v) < 1 || Math.abs(Math.abs(v) - 3.4) < 0.8 ? '#f7d86c' : u < 0 ? '#8a5638' : '#6b3f2e';
      const fold = Math.floor((u + 12) / 1.6) % 2;
      return Math.abs(u) <= 6.2 && Math.abs(v) < (fold ? 6.2 : 4.8) ? (fold ? col : v < 0 ? '#e8476f' : '#a81f4a') : null;
    },
    beehive(u, v, col) {
      if (oval(u, v, 4, -0.6, 1.7, 1.7)) return INK;
      if (oval(u, v, 4.2, 0, 7, 6.6)) return Math.abs(u - 0.4) < 0.8 ? col : Math.floor((u + 12) / 2.2) % 2 ? '#f7c948' : u + v < 3 ? '#ffe27a' : '#d9932f';
      return grip(u, v, '#8a5638', '#6b3f2e');
    },
    ball(u, v, col) {
      if (oval(u, v, 9.6, 0, 1.7, 1.7)) return '#fff0b0';
      if (u > 7 && u < 9 && Math.abs(v) < 1.6) return col;
      if (!oval(u, v, 0, 0, 7.8, 7.8)) return null;
      if (Math.abs(v) < 0.6 || Math.abs(u) < 0.6 || Math.abs(Math.hypot(u, Math.abs(v) - 9.5) - 5.4) < 0.6) return '#43271f';
      return v < -2.5 ? '#ffb469' : v < 3 ? '#f08a3c' : '#c4632a';
    }
  };
  // The flat pixel grid: pets and artefacts sit upright, weapons lie along the diagonal.
  const petIcon = (i, j, col) => {
    const u = i - 11.5, v = j - 12.5;
    if (oval(u, v, 6.4, 1, 0.9, 1.1)) return INK;
    if (oval(u, v, -1.5, 0, 7, 5.6) && v < 2.4) return Math.abs(v + 1.4) < 0.6 || Math.abs(u + 1.5) < 0.6 ? '#ff8f3d' : u + v < -5 ? '#c4624a' : '#98423d';
    if (oval(u, v, 7, 1.6, 3.4, 3)) return '#f0a35e';
    if (v >= 2.4 && v < 3.6 && Math.abs(u + 1.5) < 7) return col;
    return (oval(u, v, -5.5, 5.4, 2, 2.2) || oval(u, v, 2.5, 5.4, 2, 2.2) || oval(u, v, -9, 2.6, 1.8, 1)) ? '#c9763f' : null;
  };
  // The hatchling: a big head, stubby wings that flap in two strokes, and a collar in the colour of its rarity.
  const hatchling = (x, y, col, step = 0) => {
    const a = Math.abs(x), k = (a - 3) / 8, bend = 2.4 + Math.sin(y * 0.55) * 2;
    for (const side of [-1, 1]) {
      if (oval(x, y, side * 2.5, -4.4, 1.2, 1.7)) return x > side * 2.5 && y < -4.6 ? '#ffffff' : INK;
      if (oval(x, y, side * 3.6 + side * Math.max(0, -8 - y) * 0.5, -9.2, 1, 2.2)) return '#f7d86c';
    }
    if (oval(x, y, 0, -1.9, 2.7, 1.5)) return a > 0.6 && a < 1.7 && y < -2 ? '#2f7399' : '#fff3d6';
    if (oval(x, y, 0, -4.6, 5.6, 4.5)) return y < -7 ? '#8fdcf0' : x > 3.4 ? '#3f8fb8' : '#5fb9dc';
    if (a < 3.2 && y > -0.4 && y < 1.4) return col;
    if (oval(x, y, 0, 5, 2.3, 3.4)) return Math.floor(y + 30) % 2 ? '#ffffff' : '#d5f4fb';
    if (oval(x, y, 0, 4.4, 4, 4.4)) return x > 1.6 ? '#3f8fb8' : '#5fb9dc';
    for (const side of [-1, 1]) if (oval(x, y, side * 2.5, 9, 1.7, 1.2)) return '#2f7399';
    // Wings: a dark bone along the top, and two scallops of skin below it
    if (k > -0.1 && k < 1) {
      const top = step ? 1 + k * 4 - Math.sin(k * 3.1) * 2.4 : 1.5 - k * 6.5, deep = 5.4 * (1 - k * 0.6) * (0.65 + 0.35 * Math.abs(Math.sin(k * 6.3)));
      if (y > top - 1 && y < top + deep) return y < top + 0.6 ? '#2f7399' : y > top + deep - 1.2 ? '#6fc2e0' : '#a5dff0';
    }
    if (y > 6 && y < 10.4 && Math.abs(x - 4.4 - (y - 6) * 0.5) < 1.3) return '#3f8fb8';
    return oval(x, y, 7.6, 9, 1.7, 1.5) ? '#f7d86c' : null;
  };
  const wyrmIcon = (i, j, col) => hatchling(i - 11.5, j - 11.5, col);
  const drawn = (type, col) => (i, j) => NEW.ARMOUR[type] ? NEW.ARMOUR[type](i - 11.5, j - 11.5, col) : type === 'pet' ? petIcon(i, j, col) : type === 'wyrm' ? wyrmIcon(i, j, col) : ARTEFACTS[type] ? ARTEFACTS[type](i - 11.5, j - 11.5) : (AURA.HELD[type] || GEAR[type])((i - j) * 0.7071, (i + j - 23) * 0.7071, col);
  // Ethereals without art of their own glow in the colours of their first tree.
  const glowing = (at, col) => (i, j) => at(i, j) || (at(i + 2, j) || at(i - 2, j) || at(i, j + 2) || at(i, j - 2) || at(i + 1, j + 1) || at(i - 1, j - 1) || at(i + 1, j - 1) || at(i - 1, j + 1) ? col : (i * 7 + j * 5) % 23 === 0 && (at(i + 4, j) || at(i - 4, j) || at(i, j + 4) || at(i, j - 4)) ? '#ffffff' : null);
  // Their greys and browns are recast in the element's own dark, middle and light, so no two trees' ethereals look the same.
  const channels = h => [1, 3, 5].map(n => parseInt(h.slice(n, n + 2), 16));
  const blend = (a, b, t) => `#${channels(a).map((v, n) => Math.round(v + (channels(b)[n] - v) * t).toString(16).padStart(2, '0')).join('')}`;
  const REGAL = { Flame: ['#7a1f1a', '#ffd23f'], Plasma: ['#5a1f7a', '#8ff5ff'], Mind: ['#8a2f63', '#fff0c2'], Void: ['#1f1440', '#ff7be0'], Venom: ['#23401f', '#c08cf5'], Thunder: ['#2a2f6e', '#ffffff'], Wave: ['#144a6e', '#ffd6c2'], Earth: ['#4a2a1f', '#ffb469'], Metal: ['#2b3245', '#f7d86c'], Nature: ['#2f4a26', '#ffb8d2'], Gust: ['#2f6e68', '#f7d86c'], Frost: ['#2b3f8a', '#ffffff'], Life: ['#7a2438', '#fff0c2'] };
  const regal = (at, element) => {
    const main = TINT[element], [dark, trim] = REGAL[element];
    return (i, j) => {
      const c = at(i, j);
      if (!c || c === INK) return c;
      const [r, g, b] = channels(c), light = (r * 0.3 + g * 0.59 + b * 0.11) / 255, spread = Math.max(r, g, b) - Math.min(r, g, b);
      if (light > 0.78) return blend(main, '#ffffff', 0.75);
      // The brightest metalwork becomes trim, and everything else keeps its shading.
      if (spread > 110 && light > 0.55) return trim;
      return light < 0.42 ? blend(dark, main, light) : blend(dark, main, 0.45 + light * 0.75 > 1 ? 1 : 0.45 + light * 0.75);
    };
  };
  const pixels = type => (i, j) => {
    const row = ICONS[type][j - 5], p = row && row[i - 5], ink = { L: '#ffffff', l: '#ffd1dc', D: '#8b7f8f', w: '#8a5638', g: '#f7d86c', s: '#f4ead2', o: INK };
    return ink[p] || null;
  };

  const artefact = id => cache[`a${id}`] ||= paint(canvas(24, 24), (i, j) => ARTEFACTS[id](i - 11.5, j - 11.5), '');

  const ICONS = {
    sword: ['..........ooo', '.........oLlo', '........oLlo.', '.......oLlo..', '......oLlo...', '.oo..oLlo....', '.ogooLlo.....', '..ogglo......', '...oggo......', '..owoggo.....', '.owo.ooo.....', 'owo..........', 'oo...........'],
    hammer: ['.....ooooo...', '....oLLLLlo..', '...oLLllllDo.', '...oLllllDDo.', '...ollllDDDo.', '....oDDDDDo..', '....owooooo..', '...owo.......', '..owo........', '.owo.........', 'owo..........', 'oo...........', '.............'],
    bow: ['....ooooo....', '..oowwwwLo...', '.owwoooooso..', '.owo....so...', 'owo....s.o...', 'owo...s.LLo..', 'owooosooLlo..', 'owo.s...ooo..', '.owsoo.......', '.osowwo......', '.oL.owwo.....', '..oo.ooo.....', '.............']
  };

  // Ethereal weapons have their own art. u runs from the grip to the tip, v runs across.
  const limb = (u, v) => Math.hypot(u + 7, v) - 13;
  const grip = (u, v, col, dark) => Math.abs(v) < 1.2 && u > -12 && u < 4 ? (Math.floor(u) % 3 ? col : dark) : null;
  const NEW = EtherealArt({ oval, noise, INK }), AURA = AuraArt({ oval, noise, INK });
  Object.assign(NEW.ARMOUR, AURA.ICON); Object.assign(NEW.UPRIGHT, AURA.UPRIGHT);
  const ETHEREAL = {
    ...NEW.HELD, ...AURA.HELD_ETHEREAL,
    stormcaller(u, v) {
      if (oval(u, v, -11, 0, 1.9, 1.9)) return '#f7d86c';
      if (u > -5 && u < -2.6 && Math.abs(v) < 5.2) return Math.abs(v) > 3.6 ? '#fff6c9' : '#f7d86c';
      const w = v - (Math.floor((u + 3) / 3.6) % 2 ? 1.5 : -1.5), wide = u > 8 ? (13 - u) * 0.55 : 2.7;
      if (u >= -2.6 && u < 13 && Math.abs(w) < wide) return Math.abs(w) < 0.9 ? '#ffffff' : w < 0 ? '#9df3ff' : '#3fa9e0';
      return u < -4 ? grip(u, v, '#3b4a8a', '#232c5c') : null;
    },
    tidecutter(u, v) {
      if (oval(u, v, -11, 0, 1.8, 1.8)) return '#ffd6c2';
      if (oval(u, v, -3.4, 0, 2.2, 5)) return Math.floor(v + 20) % 2 ? '#ff9d86' : '#ffd6c2';
      const w = v - Math.sin(u * 0.55) * 2.1, wide = u > 6 ? (13 - u) * 0.5 : 3.2;
      if (u > -2 && u < 13 && Math.abs(w) < wide) return w < -wide + 1.4 ? '#ffffff' : w < 0.6 ? '#6fdfe0' : '#2688ad';
      return u < -4 ? grip(u, v, '#2d6f8a', '#1d4a66') : null;
    },
    aftershock(u, v) {
      if (u > 2.6 && u < 11 && Math.abs(v) < 8.4 - Math.max(0, u - 9)) {
        const crack = Math.abs(u - 6.8 - Math.sin(v * 1.4) * 1.7);
        if (crack < 0.9) return '#fff0b0';
        if (crack < 1.9) return '#ff8f3d';
        return u + v * 0.4 > 8 ? '#a89a86' : noise(Math.round(u) + 9, Math.round(v) + 30) > 0.7 ? '#6b5f58' : '#857668';
      }
      return oval(u, v, -11.5, 0, 1.7, 1.7) ? '#ff8f3d' : grip(u, v, '#6b3f2e', '#43271f');
    },
    grudgeholder(u, v) {
      if (oval(u, v, 6.6, 0, 1.6, 2.4)) return Math.abs(v) < 0.8 ? '#1b1524' : '#ff4d63';
      if (u > 3 && u < 10.4 && Math.abs(v) < 7) return Math.abs(Math.abs(v) - 5.2) < 0.8 && Math.abs(u - 6.7) > 2 ? '#f4ead2' : u > 8 ? '#c4ccd8' : u > 5 ? '#8790a3' : '#5a6178';
      if (Math.abs(v) >= 7 && Math.abs(v) < 11 && Math.abs(u - 6.7) < (11 - Math.abs(v)) * 0.8) return '#e6ebf2';
      return oval(u, v, -11.5, 0, 1.8, 1.8) ? '#c4ccd8' : grip(u, v, '#a81f4a', '#6e1735');
    },
    mosstrous(u, v) {
      const n = noise(Math.round(u) + 60, Math.round(v) + 60);
      if (oval(u, v, 11.4, -3.4, 2, 2.6)) return n > 0.7 ? '#ffe9e0' : '#f0657e';
      if (oval(u, v, 6.4, 8, 3.4, 1.6) || oval(u, v, 6.4, -8, 3.4, 1.6)) return oval(u, v, 6.4, v > 0 ? 8 : -8, 1.6, 0.9) ? '#a8774a' : '#e0bd84';
      if (u > 2.8 && u < 10.6 && Math.abs(v) < 8) return u > 7 + Math.sin(v * 1.3) * 1.3 ? (n > 0.65 ? '#c9ee82' : '#7fbf4d') : n > 0.6 ? '#6b3f2e' : '#8a5638';
      if (oval(u, v, -3.6, 3, 2.8, 1.7) || oval(u, v, -7, -2.8, 2.4, 1.5)) return u > -4 ? '#c9ee82' : '#7fbf4d';
      return grip(u, v, '#8a5638', '#5f8a3c');
    },
    galefletcher(u, v) {
      const d = limb(u, v), a = Math.abs(v);
      if (Math.abs(v) < 0.8 && u > -6 && u < 11) return u > 8 ? '#f7d86c' : u < -4 ? '#7fd6b4' : '#f4ead2';
      if (u > -2 && a > 3.5 && a < 12 && d > 1 && d < 1 + (a - 3) * 0.55) return Math.floor(a) % 2 ? '#ffffff' : '#bff0dc';
      if (u > -2 && a < 11.6 && Math.abs(d) < 1.5) return a < 2.5 ? '#f7d86c' : d > 0 ? '#7fd6b4' : '#3f9c86';
      return Math.abs(u + 1.2) < 0.6 && a < 11 ? '#f4ead2' : null;
    },
    frostmark(u, v) {
      const d = limb(u, v), a = Math.abs(v);
      if (a < 0.8 && u > -6 && u < 11) return u > 8 ? '#ffffff' : '#b9a6ff';
      if (u > -2 && a > 1.5 && a < 11.5 && d > 1 && d < 4.2 - Math.abs((a % 3.6) - 1.8) * 2) return '#ffffff';
      if (u > -2 && a < 11.6 && Math.abs(d) < 1.6) return d > 0.3 ? '#d6f1ff' : a % 3 < 1 ? '#ffffff' : '#7f9cf0';
      return Math.abs(u + 1.2) < 0.6 && a < 11 ? '#d6f1ff' : null;
    },
    emberedge(u, v) {
      if (oval(u, v, -11, 0, 1.9, 1.9)) return '#ffd23f';
      if (u > -5 && u < -2.4 && Math.abs(v) < 5.6 - Math.abs(u + 3.6)) return Math.abs(v) > 3.4 ? '#ffd23f' : '#7a1f1a';
      const w = v - Math.sin(u * 1.1) * 1.1, wide = u > 7 ? (13 - u) * 0.55 : 3.1;
      if (u >= -2.4 && u < 13 && Math.abs(w) < wide) return Math.abs(w) < 0.9 ? '#fff0b0' : Math.abs(w) < 2 ? '#ffb03f' : '#e8543a';
      return u < -4 ? grip(u, v, '#7a1f1a', '#4a1216') : null;
    },
    duskblade(u, v) {
      if (oval(u, v, -11, 0, 1.8, 1.8)) return '#ff7be0';
      if (oval(u, v, -3.6, 0, 2.6, 5.4) && !oval(u, v, -1.4, 0, 2.6, 3.4)) return '#c08cf5';
      const w = v - (u * u) * 0.018 + 0.8, wide = u > 6 ? (13 - u) * 0.5 : 3.1;
      if (u >= -3.4 && u < 13 && Math.abs(w) < wide) return w < -wide + 1.3 ? '#f0d6ff' : (Math.round(u) * 7 + Math.round(v) * 3) % 11 === 0 ? '#ffffff' : w < 0.6 ? '#7a4fd0' : '#3a2470';
      return u < -4 ? grip(u, v, '#3a2470', '#1f1440') : null;
    },
    winterguard(u, v) {
      if (oval(u, v, -11, 0, 1.9, 1.9)) return '#ffffff';
      if (u > -5 && u < -2.2 && Math.abs(v) < 6.2 && Math.abs(v) > (u + 2.2) * 1.4) return Math.abs(v) > 4.4 ? '#ffffff' : '#7f9cf0';
      const a = Math.abs(v), wide = u > 8 ? (13 - u) * 0.8 : 2.4 + ((u + 24) % 3.4) * 0.6;
      if (u >= -2.4 && u < 13 && a < wide) return a < 0.7 ? '#ffffff' : v < 0 ? '#d6f1ff' : a > wide - 1.2 ? '#4f6fd0' : '#a9c8ff';
      return u < -4 ? grip(u, v, '#4f6fd0', '#2b3f8a') : null;
    },
    mirrorblade(u, v) {
      if (oval(u, v, -11, 0, 1.8, 1.8)) return '#fff0c2';
      if (oval(u, v, -3.4, 0, 2.4, 2.4)) return oval(u, v, -3.4, 0, 1.1, 1.1) ? '#ffffff' : '#ff7d9b';
      if (u > -4.6 && u < -2.4 && Math.abs(v) < 5.4) return '#fff0c2';
      const a = Math.abs(Math.abs(v) - 2.5), wide = u > 9 ? (13 - u) * 0.45 : 1.7;
      if (u >= -2.4 && u < 13 && a < wide) return Math.abs(v) > 2.5 ? (v < 0 ? '#ffffff' : '#c4527f') : '#ffb8d2';
      return u < -4 ? grip(u, v, '#c4527f', '#8a2f63') : null;
    },
    skybreaker(u, v) {
      const a = Math.abs(v);
      if (u > 3 && u < 11 && a < 8.6 && a > 0) {
        const jag = Math.abs(u - 7 - (Math.floor((v + 20) / 2.4) % 2 ? 1.1 : -1.1));
        return jag < 0.9 ? '#ffffff' : a > 6.8 ? '#ffe45c' : u > 8.4 ? '#7f9cf0' : u > 5 ? '#4a5fc0' : '#2a2f6e';
      }
      if (a < 1.4 && u >= 11 && u < 13) return '#ffe45c';
      return oval(u, v, -11.5, 0, 1.8, 1.8) ? '#ffe45c' : grip(u, v, '#4a5fc0', '#2a2f6e');
    },
    emberforge(u, v) {
      const a = Math.abs(v);
      if (u > 2.4 && u < 11.4 && a < 7 + (u - 7) * 0.3) return a < 1.2 ? '#fff0b0' : a < 2.4 ? '#ffb03f' : (Math.round(u) + Math.round(v) * 2) % 7 === 0 ? '#ff8f3d' : u > 9 ? '#8b5a5a' : u > 5 ? '#5a3a40' : '#3a2530';
      if (oval(u, v, 1.8, 0, 1.6, 3)) return '#ffd23f';
      return oval(u, v, -11.5, 0, 1.8, 1.8) ? '#ff8f3d' : grip(u, v, '#8a4a2f', '#4a2420');
    },
    worldweight(u, v) {
      const d = Math.hypot(u - 6, v);
      if (d < 5.6) return Math.hypot(u - 7.6, v + 1.8) < 1.4 ? '#c9a8f5' : Math.hypot(u - 4.4, v - 2) < 1.6 || Math.hypot(u - 8, v - 2.8) < 1 ? '#5a3a9a' : u - v > 8 ? '#f0d6ff' : u - v > 3 ? '#a87be8' : '#7a4fd0';
      // A tilted ring
      const r = Math.hypot((u - 6) * 1.9, v);
      if (r > 7.4 && r < 9.8) return v < 0 ? '#ff7be0' : '#c4527f';
      return oval(u, v, -11.5, 0, 1.8, 1.8) ? '#ff7be0' : grip(u, v, '#5a3a9a', '#2a1a50');
    },
    starfall(u, v) {
      const d = limb(u, v), a = Math.abs(v);
      if (Math.abs(u - 9) + a < 3 || (Math.abs(u - 9) < 0.7 && a < 4)) return a < 1 ? '#ffffff' : '#ffd6f5';
      if (a < 0.8 && u > -6 && u < 9) return '#8ff5ff';
      if (Math.hypot(u - 0.5, a - 10.6) < 1.8) return '#8ff5ff';
      if (u > -2 && a < 11.6 && Math.abs(d) < 1.7) return (Math.round(a) + 1) % 4 === 0 ? '#ffffff' : d > 0.2 ? '#ff7be0' : '#8a3fb0';
      return Math.abs(u + 1.2) < 0.6 && a < 11 ? '#ffd6f5' : null;
    },
    sunpiercer(u, v) {
      const d = limb(u, v), a = Math.abs(v);
      if (a < 0.8 && u > -6 && u < 12) return u > 8 ? '#ffffff' : '#ffd23f';
      if (oval(u, v, 6, 0, 2.6, 2.6)) return '#fff0b0';
      if (u > -2 && a > 2 && a < 11 && d > 1 && d < 3.8 && Math.floor(a) % 3 === 0) return '#ffd23f';
      if (u > -2 && a < 11.6 && Math.abs(d) < 1.7) return d > 0.3 ? '#ffb03f' : '#e8543a';
      return Math.abs(u + 1.2) < 0.6 && a < 11 ? '#fff0b0' : null;
    },
    wildwood(u, v) {
      const d = limb(u, v), a = Math.abs(v);
      if (a < 0.8 && u > -6 && u < 11) return u > 8 ? '#c9ee82' : '#e0bd84';
      if (oval(u, a, 5, 4.6, 1.9, 1.3) || oval(u, a, 2.6, 8.6, 1.9, 1.4)) return v < 0 ? '#c9ee82' : '#7fbf4d';
      if (oval(u, v, 8, 2.6, 1.5, 1.5)) return '#ffb8d2';
      if (u > -2 && a < 11.6 && Math.abs(d) < 1.6) return d > 0.2 ? '#a8703e' : '#6b3f2e';
      return Math.abs(u + 1.2) < 0.6 && a < 11 ? '#a4e060' : null;
    },
    farseer(u, v) {
      const d = limb(u, v), a = Math.abs(v);
      if (oval(u, v, 5.6, 0, 2.9, 3.6)) return oval(u, v, 6, 0, 1.1, 1.4) ? '#1b1524' : oval(u, v, 5.8, 0, 2, 2.2) ? '#ff7d9b' : '#ffffff';
      if (a < 0.8 && u > -6 && u < 3) return '#fff0c2';
      if (Math.hypot(u - 0.2, a - 10.8) < 1.6) return '#fff0c2';
      if (u > -2 && a < 11.6 && Math.abs(d) < 1.6) return d > 0.3 ? '#ffd1e0' : a % 4 < 1 ? '#fff0c2' : '#c4527f';
      return Math.abs(u + 1.2) < 0.6 && a < 11 ? '#ffffff' : null;
    }
  };

  // Small symbols for each element, shown under weapons in the hotbar.
  const TINT = { Flame: '#ff8f3d', Plasma: '#ff7be0', Mind: '#ffb8d2', Void: '#c08cf5', Venom: '#b7e04a', Thunder: '#ffe45c', Wave: '#6fdfe0', Earth: '#e0a368', Metal: '#c4ccd8', Nature: '#a4e060', Gust: '#c5f5e2', Frost: '#a9c8ff', Aura: '#a8f0ff', Life: '#ff8b98', Angelic: '#ffe9a8', Demonic: '#f0405c' };
  const SYMBOLS = {
    Flame: ['...x...', '..xx...', '..xxx..', '.xxxxx.', '.xx.xx.', '.x...x.', '..xxx..'],
    Plasma: ['.x...x.', '..xxx..', '.xx.xx.', 'xx...xx', '.xx.xx.', '..xxx..', '.x...x.'],
    Mind: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'],
    Void: ['..xxx..', '.x...x.', 'x..x..x', 'x.xxx.x', 'x..x..x', '.x...x.', '..xxx..'],
    Venom: ['.xxxxx.', 'xxxxxxx', 'x..x..x', 'xxxxxxx', '.xx.xx.', '..xxx..', '..x.x..'],
    Thunder: ['....xx.', '...xx..', '..xx...', '.xxxxx.', '...xx..', '..xx...', '.xx....'],
    Wave: ['...x...', '...x...', '..xxx..', '.xxxxx.', '.xxxxx.', '.xxxxx.', '..xxx..'],
    Earth: ['.......', '...x...', '..xxx..', '..xxxx.', '.xxxxx.', 'xxxxxxx', 'xxxxxxx'],
    Metal: ['xxx.xxx', 'xxxxxxx', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'],
    Nature: ['....xxx', '..xxxxx', '.xxxx.x', '.xxx.xx', '.xx.xx.', '.x.xx..', 'x......'],
    Gust: ['..xxx..', '.....x.', 'xxxxx..', '.......', 'xxxxxx.', '......x', '...xxx.'],
    Frost: ['...x...', '.x.x.x.', '..xxx..', 'xxxxxxx', '..xxx..', '.x.x.x.', '...x...'],
    Aura: ['...x...', '..xxx..', '.x.x.x.', 'xxx.xxx', '.x.x.x.', '..xxx..', '...x...'],
    Life: ['..xxx..', '..xxx..', 'xxxxxxx', 'xxxxxxx', 'xxxxxxx', '..xxx..', '..xxx..'],
    Angelic: ['.xxxxx.', 'x.....x', '.xxxxx.', '...x...', '..xxx..', '.xxxxx.', '..x.x..'],
    Demonic: ['x.....x', 'xx...xx', 'xxxxxxx', 'x..x..x', 'xxxxxxx', '.xxxxx.', '.x.x.x.']
  };
  // A little picture for the top right corner of everything in a set: a star, a pair of wings under a halo, or a horned face
  const CORNER = {
    aura: ['....x....', '....x....', '...xwx...', '..xwwwx..', 'xxwwwwwxx', '..xwwwx..', '...xwx...', '....x....', '....x....'],
    angelic: ['..xxxxx..', '..xxxxx..', '.........', 'x...w...x', 'xx.www.xx', 'xxxwwwxxx', '.xxwwwxx.', '..x.w.x..', '....w....'],
    demonic: ['x.......x', 'xx.....xx', 'xxx.x.xxx', '.xxxxxxx.', '.xwwxwwx.', '.xxwxwxx.', '..xxxxx..', '..xwxwx..', '...xxx...']
  };
  function setBadge(img, set) {
    const STAR = CORNER[set], shine = DATA.sets[set].shine;
    const size = Math.max(img.width, 24), out = canvas(size + 5, img.height + 5), c = out.getContext('2d'), left = size - 4;
    c.drawImage(img, 0, 5); // The star sits in a corner of its own, so it never covers the item
    const dot = (x, y, col) => { c.fillStyle = col; c.fillRect(left + x, y, 1, 1); }, on = (x, y) => (STAR[y] || '')[x] === 'x' || (STAR[y] || '')[x] === 'w';
    for (let y = 0; y < 10; y++) for (let x = -1; x < 9; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) dot(x, y, INK);
    STAR.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') dot(x, y, ch === 'w' ? '#ffffff' : shine[Math.min(3, Math.floor((set === 'aura' ? x + y : y * 2) / 4.25))]); }));
    return out;
  }
  function symbol(element) {
    const key = `s${element}`;
    return cache[key] ||= paint(canvas(11, 11), (i, j) => (SYMBOLS[element][j - 2] || '')[i - 2] === 'x' ? TINT[element] : null, '');
  }

  // Badges for everything that can happen to a mob or the player. x is the main colour, w is white, d is a darker shade.
  const BADGE = {
    heart: ['#ff5f86', '.xx...xx.|xwwx.xxxx|xwxxxxxxx|xxxxxxxxx|xxxxxxxxx|.xxxxxxx.|..xxxxx..|...xxx...|....x....'],
    drop: ['#c08cf5', '....x....|...xxx...|...xxx...|..xxxxx..|.xxxxxxx.|.xwxxxxx.|.xwwxxxx.|..xwxxx..|...xxx...'],
    dew: ['#9fd8ff', '....x....|...xxx...|...xxx...|..xxxxx..|.xxxxxxx.|.xwxxxxx.|.xwwxxxx.|..xwxxx..|...xxx...'],
    leaf: ['#a9e36b', '......xxx|....xxxxx|..xxxxwxx|.xxxxwxx.|.xxxwxxx.|.xxwxxx..|.xwxxx...|.xxx.....|x........'],
    root: ['#d9a066', '....x....|...xxx...|...xwx...|...xxx...|..xxxxx..|.xx.x.xx.|xx..x..xx|x..xx...x|...x.....'],
    bark: ['#c98f5c', 'xxxxxxxxx|xwx.xx.xx|xwx.xx.xx|xxxxxx.xx|x.xxxxxxx|x.xx.xxxx|.xxx.xxx.|..xxxxx..|....x....'],
    fruit: ['#ff8f6b', '....x.xx.|....xxx..|..xxxxx..|.xxxxxxx.|xxwxxxxxx|xxwxxxxxx|xxxxxxxxx|.xxxxxxx.|..xx.xx..'],
    bough: ['#f7d86c', '.xx...xx.|xxxx.xxxx|.xxx.xxx.|...x.x...|.xx.x....|xxxxx.xx.|.xx.xxxxx|....x.xx.|....x....'],
    canopy: ['#7fd6b4', '..xxxxx..|.xxwwxxx.|xxwxxxxxx|xxxxxxxxx|.xx.x.xx.|....x....|....x....|....x....|..xxxxx..'],
    soaked: ['#6fd8ec', '....x....|...xxx...|...xxx...|..xxxxx..|.xxxxxxx.|.xwxxxxx.|.xwwxxxx.|..xxxxx..|...xxx...'],
    chilled: ['#bfe6ff', '....x....|.x..x..x.|..x.x.x..|...xxx...|xxxxwxxxx|...xxx...|..x.x.x..|.x..x..x.|....x....'],
    tangled: ['#a4e060', '.......xx|..x..xxx.|...xxx...|xx..x..xx|.xxxxxxx.|....x....|..xxx..x.|.x..xxx..|x.....xx.'],
    burning: ['#ff8f3d', '....x....|...xx....|...xxx.x.|.x.xxxxx.|.xxxxxxx.|xxxxwxxxx|xxxwwwxxx|.xxwwwxx.|..xxxxx..'],
    poisoned: ['#b7e04a', '..xxxxx..|.xxxxxxx.|xxxxxxxxx|x...x...x|x...x...x|xxxx.xxxx|.xxxxxxx.|..x.x.x..|..x.x.x..'],
    withered: ['#d9a3ff', '..xxxxx..|.x.....x.|x...x...x|x..xwx..x|x..xwx..x|.x..x..x.|..xxxxx..|....x....|...xxx...'],
    stunned: ['#f7d86c', '....x....|....x....|...xxx...|xxxxxxxxx|.xxxwxxx.|..xxxxx..|..xxxxx..|.xxx.xxx.|.x.....x.'],
    broken: ['#e9ddc2', 'xxx..xxxx|xxxx.xxxx|xxx..xxxx|xxxx..xxx|xxx..xxxx|.xxx..xx.|.xx..xxx.|..xx..x..|....x....'],
    snuffed: ['#b9c7cc', '...x.....|....x....|...x.....|....x....|.........|...xxx...|...xwx...|...xwx...|..xxxxx..'],
    warded: ['#ff9fd0', 'xxxxxxxxx|xwwwxxxxx|xwxxxxxxx|xwxxxxxxx|xxxxxxxxx|.xxxxxxx.|.xxxxxxx.|..xxxxx..|....x....'],
    still: ['#d6f1ff', '.........|..xxxxx..|.x.....x.|x..xxx..x|x..xwx..x|x..xxx..x|.x.....x.|..xxxxx..|.........'],
    charge: ['#9df3ff', '.....xx..|....xx...|...xx....|..xxxxxx.|.....xx..|....xx...|...xx....|..xx.....|..x......'],
    arrow: ['#f4ead2', '.....xxxx|......xxx|.....xxxx|....xx..x|...xx....|x.xx.....|xxx......|.xxx.....|..xx.....'],
    mana: ['#c08cf5', '....x....|...xxx...|..xxxxx..|.xxwxxxx.|xxwxxxxxx|.xxxxxxx.|..xxxxx..|...xxx...|....x....'],
    haste: ['#7fd6b4', '.........|x...x....|xx..xx...|.xx..xx..|..xx..xx.|.xx..xx..|xx..xx...|x...x....|.........'],
    guard: ['#7fc4ff', 'xxxxxxxxx|xwwwxxxxx|xwxxxxxxx|xwxxxxxxx|xxxxxxxxx|.xxxxxxx.|.xxxxxxx.|..xxxxx..|....x....'],
    might: ['#ff7d9b', '.......xx|......xxx|.....xxx.|x...xxx..|xx.xxx...|.xxxx....|..xxx....|.xx.xx...|xx...x...'],
    fused: ['#ff9ff0', '....x....|.x..x..x.|..xxxxx..|..xwwwx..|xxxwwwxxx|..xwwwx..|..xxxxx..|.x..x..x.|....x....'],
    barrier: ['#ffe9a8', '..xxxxx..|.x.....x.|x..ww...x|x.ww....x|x.w.....x|x.......x|x.......x|.x.....x.|..xxxxx..'],
    swap: ['#f7d86c', '..x......|.xx......|xxxxxxxx.|.xx......|..x...x..|......xx.|.xxxxxxxx|......xx.|......x..'],
    breath: ['#7fc4ff', '...xxx...|......x..|xxxxxx...|.........|xxxxxxxx.|........x|......xx.|xxxx.....|....x....'],
    target: ['#f4ead2', '....x....|..xxxxx..|.x..x..x.|.x.....x.|xxx.x.xxx|.x.....x.|.x..x..x.|..xxxxx..|....x....'],
    heal: ['#a9e36b', '...xxx...|...xxx...|...xxx...|xxxxxxxxx|xxxxxxxxx|xxxxxxxxx|...xxx...|...xxx...|...xxx...'],
    worn: ['#ff7d9b', '......xx.|.....xxx.|....xxx..|...x.....|.....x...|..xxx....|.xxx.....|xxx......|xx.......'],
    bag: ['#e0a368', '...xxx...|..x...x..|.xxxxxxx.|xxxxxxxxx|xxxwwwxxx|xxxwxwxxx|xxxwwwxxx|xxxxxxxxx|.xxxxxxx.'],
    recharge: ['#ff8f3d', '..xxxxx..|.xx...xx.|xx.....xx|xx.......|xx....x..|xx...xxx.|.xx.xxxxx|..x...x..|......x..'],
    flare: ['#ffb03f', '....x....|...xxx...|...xwx...|....x....|.x.....x.|xxx...xxx|xwx...xwx|.x.....x.|.........'],
    lantern: ['#ffb03f', '...xxx...|....x....|..xxxxx..|.xxwwwxx.|.xwwwwwx.|.xwwwwwx.|.xxwwwxx.|..xxxxx..|...xxx...'],
    // What the bosses carry
    charm_cragheart: ['#c9bfae', '....x....|..xxxxx..|.xxwxxxx.|.xwxx.xx.|xxxx.xxxx|xxx.xxxxx|xxxx.xxxx|.xxxxxxx.|..xxxxx..'],
    charm_dragonfire: ['#ff8f3d', '.....x...|....xx...|...xxx.x.|.x.xxxxx.|xxxxwxxxx|xxxwwxxxx|xxwwwwxxx|.xxwwwxx.|..xxxxx..'],
    charm_titanbone: ['#f4ead2', '.xx...xx.|xxxx.xxxx|xxxxxxxxx|.xxxxxxx.|...xxx...|.xxxxxxx.|xxxxxxxxx|xxxx.xxxx|.xx...xx.'],
    charm_riftglass: ['#c08cf5', '....x....|...xwx...|..xwwxx..|.xwwxxxx.|xwwxxxxxx|.xxxxxxx.|..xxxxx..|...xxx...|....x....'],
    charm_heartsap: ['#a9e36b', '....x....|....x....|...xxx...|..xxxxx..|.xxwxxxx.|.xwwxxxx.|.xwxxxxx.|..xxxxx..|...xxx...'],
    charm_stillhour: ['#7fdcff', 'xxxxxxxxx|.x.....x.|.xwwwwwx.|..xwwwx..|...xwx...|..x.w.x..|.x..w..x.|.x.www.x.|xxxxxxxxx'],
    star: ['#7ff0d0', '....x....|....x....|...xxx...|..xxwxx..|xxxwwwxxx|..xxwxx..|...xxx...|....x....|....x....'],
    leap: ['#b7e04a', '...xxx...|.xx...xx.|x.......x|x.......x|x.......x|x.....xxx|x......x.|.........|xxx......'],
    bubbles: ['#b7e04a', '..xxx....|.x...x...|x.w...x..|x.....x.x|.x...x.x.|..xxx.x.x|.......x.|.xx......|.xx......'],
    bounce: ['#b7e04a', '.........|.xx...xx.|x..x.x..x|x...x...x|x...x...x|x...x...x|x...x...x|.........|xxxxxxxxx'],
    sporelings: ['#ff8f6a', '...xxx...|..xxwxx..|..xxxxx..|....x....|.xx...xx.|xwxx.xxwx|xxxx.xxxx|.x.....x.|.x.....x.'],
    again: ['#ffb03f', 'x...x...x|.x..x..x.|..xxxxx..|..xwwwx..|xxxwwwxxx|..xwwwx..|..xxxxx..|.x..x..x.|x...x...x'],
    gear: ['#d9a93f', '....x....|.xxxxxxx.|.xx...xx.|.x..x..x.|xx.x.x.xx|.x..x..x.|.xx...xx.|.xxxxxxx.|....x....'],
    overwind: ['#ffe9a0', '..xxxx...|.x....x..|x......x.|x...xx.xx|x...x.xxx|x.......x|x......x.|.x....x..|..xxxx...'],
    bombs: ['#ff7d6b', '.....x.x.|....x.x..|...xx....|..xxxx...|.xwxxxx..|.xwxxxx..|.xxxxxx..|..xxxx...|.........'],
    prism: ['#ff4a5e', 'x........|.xx.....x|...xx.xx.|xx..xxx..|..xxxxxxx|xx..xxx..|...xx.xx.|.xx.....x|x........'],
    orbs: ['#a78bff', '....x....|.x.....x.|...xxx...|..x...x..|x.x.w.x.x|..x...x..|...xxx...|.x.....x.|....x....'],
    warp: ['#ff9fdc', '...xxx...|.xx...xx.|.x.xx..x.|x.x..x..x|x.x.wx..x|x..xx...x|.x.....x.|.xx...xx.|...xxx...'],
    crescent: ['#a78bff', '..xxx....|....xxx..|.....xxx.|......xxx|......xxx|......xxx|.....xxx.|....xxx..|..xxx....'],
    behind: ['#ff5fa8', '.......x.|......xx.|.....xx..|....xx...|x..xx....|.xxx.....|..xx.....|.x..x....|x........'],
    erupt: ['#ff8f3d', 'x...x...x|..x.x.x..|...xxx...|x..xwx..x|..xxwxx..|..xxwxx..|.xxxwxxx.|.xxxwxxx.|xxxxxxxxx'],
    vanish: ['#ffb03f', '...x.x...|.x.....x.|...xxx...|x.x...x.x|..x.w.x..|x.x...x.x|...xxx...|.x.....x.|...x.x...'],
    fissure: ['#b9dc9f', 'xx.....xx|xxx....xx|xxxx..xxx|xxx..xxxx|xxxx..xxx|xx..xxxxx|xxx..xxxx|xxxx..xxx|xxx..xxxx'],
    icepath: ['#bfe9ff', '....x....|....x....|.x.xwx...|.x.xwx.x.|xwxxwx.x.|xwxxwxxwx|xwxxwxxwx|xwxxwxxwx|xxxxxxxxx'],
    shower: ['#f7d86c', '.xx...xx.|xwwx.xwwx|xwwx.xwwx|.xx...xx.|....x....|...xxx...|..xwwwx..|..xwwwx..|...xxx...'],
    boom: ['#ffb469', '..x...x..|.x..x..x.|x..x.x..x|x.x...x.x|x.x.w.x.x|x.x...x.x|x..x.x..x|.x..x..x.|..x...x..'],
    thunder: ['#9df3ff', '.xxxxxxx.|xxxxxxxxx|.xxxxxxx.|...xx....|..xx.....|.xxxxx...|...xx....|..xx.....|..x......'],
    burst: ['#d9a8ff', 'x...x...x|.x..x..x.|..x...x..|....w....|xx.www.xx|....w....|..x...x..|.x..x..x.|x...x...x'],
    whirl: ['#8fe0d8', '..xxxxx..|.x.....x.|x..xxx..x|...x...x.|.x.x.x.x.|.x...x...|x..xxx..x|.x.....x.|..xxxxx..'],
    spores: ['#c9ee82', '..xxx....|.xxxxx...|.xxwxx.x.|..xxx.xxx|.......x.|..x......|.xxx..xx.|..x..xxxx|......xx.'],
    ripple: ['#f7d86c', '..xxxxx..|.x.....x.|x..xxx..x|x.x...x.x|x.x.w.x.x|x.x...x.x|x..xxx..x|.x.....x.|..xxxxx..'],
    darts: ['#7fd6d2', '......xxx|....xxxxx|...xxwxx.|..xxwxxx.|..xwxxx..|..wxxx...|.w.......|w........|.........'],
    swoop: ['#a9c8ff', '...xxx...|...xxx...|...xxx...|...xxx...|xxxxxxxxx|.xxxxxxx.|..xxxxx..|...xxx...|....x....'],
    double: ['#f7d86c', '..xxx....|.xxwxx...|xxwxxxx..|xxwxx.xx.|xxwx.xxxx|.xxx.xwxx|..xx.xwxx|.....xxxx|......xx.']
  };
  Object.assign(BADGE, {
    trait_frenzied: ['#ff7d9b', 'x.......x|xx.....xx|.xx...xx.|..x...x..|.........|.xx...xx.|.xx...xx.|.........|xxxxxxxxx'],
    trait_ironhide: ['#c4ccd8', 'xxxxxxxxx|xwx.x.xwx|xxxxxxxxx|x.......x|x.xx.xx.x|x.......x|xxxxxxxxx|xwx.x.xwx|xxxxxxxxx'],
    trait_mending: BADGE.heal, trait_stormcalled: BADGE.charge, trait_warding: BADGE.warded
  });
  BADGE.cinder = BADGE.burning; BADGE.interest = BADGE.heal; BADGE.frostbite = BADGE.chilled; BADGE.lurch = BADGE.haste;
  Object.assign(BADGE, {
    air: ['#9fe0f0', '.........|xx.....xx|xxx...xxx|xxxx.xxxx|.xxxwxxx.|..xxwxx..|...xwx...|....x....|.........'],
    chorus: ['#ffd9a0', '...x....x|...xx...x|...x.x..x|...x..x.x|...x...xx|.xxx....x|xxxx..xxx|.xx..xxxx|......xx.'],
    feedback: ['#e58b5c', 'x.......x|.x..x..x.|..x.x.x..|.........|...xxx...|..xxwxx..|..xwwwx..|..xxwxx..|...xxx...'],
    shell: ['#f7d86c', '....x....|...xxx...|..xxwxx..|.xxwwxxx.|xxxwxxxxx|.xxxxxxx.|..xxxxx..|...xxx...|....x....'],
    unarmoured: ['#f7d86c', 'x...x...x|.x..x..x.|...xxx...|..xxwxx..|xxxwwwxxx|..xxwxx..|...xxx...|.x..x..x.|x...x...x']
  });
  Object.assign(BADGE, {
    taunt: ['#ff6a3d', 'x.......x|xx.....xx|xxx...xxx|xxxxxxxxx|xwxxxxxwx|xxwxxxwxx|xxxxxxxxx|.xxwwwxx.|..xxxxx..'],
    thirst: ['#ff5f86', 'xxxxxxxxx|xwwwwwwwx|xxxxxxxxx|.xxxxxxx.|..xxxxx..|....x....|....x....|...xxx...|..xxxxx..'],
    paw: ['#ffb8d2', '..x...x..|.xxx.xxx.|.xxx.xxx.|x.x...x.x|xx.xxx.xx|xx.xxx.xx|..xxxxx..|.xxxxxxx.|.xxx.xxx.'],
    stoneleaf: ['#b9c9cf', '......xxx|....xxxxx|..xxxxwxx|.xxxxwxx.|.xxxwxxx.|.xxwxxx..|.xwxxx...|.xxx.....|x........'],
    linked: ['#a4e060', '.xx......|x..x.....|x..x.....|.xxxx....|...xwx...|....xxxx.|.....x..x|.....x..x|......xx.'],
    veil: ['#d9a3ff', '...xxx...|..xxxxx..|.xxxxxxx.|.xwxxxwx.|.xwxxxwx.|.xxxxxxx.|.xxxxxxx.|.xxxxxxx.|.x.x.x.x.'],
    focus: ['#ffb469', 'x...x...x|.x..x..x.|.........|..xxxxx..|xx.xwx.xx|..xxxxx..|.........|.x..x..x.|x...x...x']
  });
  BADGE.gale = BADGE.haste; BADGE.circle = BADGE.swoop; BADGE.refract = BADGE.swap;
  BADGE.mirage ||= ['#ff9fdc', '.........|x.x...x.x|xxx.w.xxx|xwx.w.xwx|xxxwwwxxx|...www...|...w.w...|.........|.........'];
  BADGE.burst ||= ['#8fd9f2', '....x....|.x..x..x.|..x.w.x..|....w....|xxwwwwwxx|....w....|..x.w.x..|.x..x..x.|....x....'];
  function badge(id) {
    const [col, rows] = BADGE[id], map = rows.split('|');
    return cache[`b${id}`] ||= paint(canvas(13, 13), (i, j) => ({ x: col, w: '#ffffff' })[(map[j - 2] || '')[i - 2]] || null, '');
  }
  const badgeTint = id => BADGE[id][0];

  // Food that mobs drop
  const FOOD = {
    roll: (u, v) => !oval(u, v, 0, 1, 7, 4.6) ? null : Math.abs(u + v * 0.6 + 2.5) < 0.7 || Math.abs(u + v * 0.6 - 2) < 0.7 ? '#ffe0a3' : v < 0 ? '#e0a356' : '#b87333',
    tart: (u, v) => oval(u, v, -2.4, -1.5, 2, 1.8) || oval(u, v, 2, -2, 2, 1.8) ? '#8571ff' : oval(u, v, 0, -0.4, 6, 3.2) ? '#d8325f' : v > 0 && v < 5 && Math.abs(u) < 7 - v * 0.5 ? (Math.floor(u + 20) % 3 ? '#e0a356' : '#b87333') : null,
    lunch: (u, v) => oval(u, v, -2.4, -5, 2.6, 1.6) || oval(u, v, 2.4, -5, 2.6, 1.6) ? '#f4ead2' : Math.abs(u) < 1.4 && v > -5 && v < -1.5 ? '#cfc0a4' : oval(u, v, 0, 2, 7, 5) ? ((Math.floor((u + 30) / 3) + Math.floor((v + 30) / 3)) % 2 ? '#e8476f' : '#ffd6e2') : null
  };
  // Adds what makes an ethereal pet its own: a tower, a mane of fire, a halo of sunlight.
  const dressed = (id, at, where) => (i, j) => { const [x, y] = where(i, j); return NEW.OVER[id]?.(x, y) || at(i, j) || NEW.UNDER[id]?.(x, y) || null; };
  // Pets as they look in the world. An ethereal pet is recast in its element's colours.
  function pet(it, face, hot, step) {
    const own = Items.isEthereal(it) && DATA.trees[it.trees[0].id].element, first = own && it.trees[0].id, wyrm = it.type === 'wyrm', turn = wyrm ? Math.cos(face) < 0 : Math.round(face / (Math.PI / 8)) & 15;
    const key = `pet${it.type}${wyrm ? it.rarity : ''}${own}${first}${turn}${hot}${step}`;
    if (cache[key]) return cache[key];
    if (wyrm) {
      const at = (i, j) => hatchling((i - 14.5) * (turn ? -1 : 1), j - 14.5, DATA.rarities[it.rarity].colour, step);
      return cache[key] = paint(canvas(30, 30), own ? dressed(first, regal(at, own), (i, j) => [i - 14.5, j - 14.5]) : at, '');
    }
    const base = tortoise(face, hot ? 2 : 1, step, 'young');
    if (!own) return cache[key] = base;
    const n = base.width, data = base.getContext('2d').getImageData(0, 0, n, n).data;
    const at = (i, j) => { const k = (j * n + i) * 4; return data[k + 3] < 128 ? null : `#${[0, 1, 2].map(o => data[k + o].toString(16).padStart(2, '0')).join('')}`; };
    return cache[key] = paint(canvas(n, n), dressed(it.trees[0].id, regal(at, own), (i, j) => [i - n / 2 + 0.5, j - n / 2 + 0.5]), '');
  }

  const food = id => cache[`f${id}`] ||= paint(canvas(18, 16), (i, j) => FOOD[id](i - 8.5, j - 7.5), '');

  // Weapon metal takes the colour of the item's rarity.
  function icon(it) {
    const { type, rarity } = it, own = Items.isEthereal(it) && (it.classic ? DATA.types[type].trees[0] : it.trees[0].id), key = `i${type}${rarity}${own}${own ? DATA.trees[own].element : ''}`;
    if (cache[key]) return cache[key];
    const col = DATA.rarities[rarity].colour, big = canvas(24, 24);
    if (own && ETHEREAL[own]) return cache[key] = paint(big, (i, j) => NEW.HELD[own] ? ETHEREAL[own]((i - j) * 0.78 + 2.4, (i + j - 23) * 0.78) : ETHEREAL[own]((i - j) * 0.7071, (i + j - 23) * 0.7071), '');
    const upright = own && (NEW.UPRIGHT[own] || NEW.UPRIGHT[type]);
    if (upright) return cache[key] = paint(big, (i, j) => upright(i - 11.5, j - 11.5), '');
    if (own && (type === 'pet' || type === 'wyrm')) { const down = type === 'pet' ? 3 : 0, base = regal(drawn(type, col), DATA.trees[own].element), at = (i, j) => base(i, j - down); return cache[key] = paint(big, dressed(own, at, (i, j) => type === 'pet' ? [(i - 10) / 1.25, (j - 14.5) / 1.25] : [(i - 11.5) / 1.02, (j - 11.5) / 1.02]), ''); }
    if (own) return cache[key] = paint(big, glowing(regal(ICONS[type] ? pixels(type) : drawn(type, col), DATA.trees[own].element), TINT[DATA.trees[own].element]), '');
    if (!ICONS[type]) return cache[key] = paint(big, drawn(type, col), '');
    const c = canvas(13, 13), x = c.getContext('2d');
    const ink = { o: '#1b1524', L: '#ffffff', l: col, D: '#8b7f8f', w: '#8a5638', g: '#f7d86c', s: '#f4ead2' };
    ICONS[type].forEach((row, j) => [...row].forEach((p, i) => { if (ink[p]) { x.fillStyle = ink[p]; x.fillRect(i, j, 1, 1); } }));
    return cache[key] = c;
  }

  return { plot, print, setBadge, shadowOf, badge, badgeTint, food, artefact, TINT, symbol, hero, pet, tortoise, creature, odrun, boulder, room, noise, icon };
})();
