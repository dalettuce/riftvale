// What attacks do to the scene: cracks, flying rocks, ice, feathers, and how a beaten mob goes. It is only for show,
// so nothing here changes the game itself.
globalThis.Spectacle = ({ ctx, box, T, noise, shakeBy, calm }) => {
  let marks = [], chunks = [], quakes = [];
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);

  // Something thrown up from the ground: it rises, falls, bounces once and fades.
  function toss(x, y, n, cols, { speed = 60, up = 110, size = 3, spread = 4, float = false, angle = null } = {}) {
    if (calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n && chunks.length < 420; i++) {
      const a = angle === null ? Math.random() * TAU : angle + rnd(-0.5, 0.5), v = speed * rnd(0.3, 1);
      chunks.push({ x: x + rnd(-spread, spread), y: y + rnd(-spread, spread) * 0.6, z: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: up * rnd(0.5, 1), size: Math.max(1, Math.round(rnd(0.6, 1.2) * size)), col: cols[i % cols.length], life: float ? rnd(0.7, 1.3) : rnd(0.5, 0.9), float, turn: Math.random() * 6 });
    }
  }
  const mark = (type, x, y, r, life, more) => { marks.push({ type, x, y, r, life, t: 0, seed: Math.floor(Math.random() * 900), ...more }); if (marks.length > 60) marks.shift(); };
  const quake = (x, y, r, force = 5) => { if (!calm) quakes.push({ x, y, r, t: 0, force }); };

  const STONE = ['#8db096', '#5c7f6d', '#c9d6bf', '#48665a'], ICE = ['#ffffff', '#bfe9ff', '#8fd0ff'], LAVA = ['#ff8f3d', '#ffe27a', '#e8543a', '#5b2c2f'], GRASS = ['#7fae52', '#c9ee82', '#8a5638'];
  // What each kind of blow looks like when it lands
  const LAND = {
    slam: (x, y, r) => { shakeBy(11); quake(x, y, r * 2.1, 6); mark('crack', x, y, r * 1.15, 2.2, { n: 9 }); mark('dust', x, y, r * 1.3, 0.5); toss(x, y, 26, [...STONE, ...GRASS], { speed: 120, up: 170, size: 4, spread: r * 0.7 }); },
    ripple: (x, y, r) => { shakeBy(12); quake(x, y, r * 1.8, 7); mark('dust', x, y, r * 1.2, 0.55); toss(x, y, 24, STONE, { speed: 140, up: 150, spread: r * 0.8 }); },
    fissure: (x, y, r, a) => { shakeBy(6); quake(x, y, r * 2, 4); mark('split', x, y, r * 1.3, 1.6, { a }); toss(x, y, 9, [...STONE, '#4a3a4f'], { speed: 50, up: 190, size: 4 }); },
    fist: (x, y, r) => { shakeBy(8); quake(x, y, r * 1.7, 5); mark('crack', x, y, r, 1.6, { n: 7 }); mark('dust', x, y, r * 1.2, 0.45); toss(x, y, 14, STONE, { speed: 100, up: 150, size: 4 }); },
    rock: (x, y, r) => { shakeBy(5); mark('crack', x, y, r, 1, { n: 5 }); toss(x, y, 10, STONE, { up: 120 }); },
    lava: (x, y, r) => { shakeBy(4); mark('crack', x, y, r, 1.4, { n: 6, hot: true }); toss(x, y, 14, LAVA, { speed: 60, up: 170 }); },
    fire: (x, y, r) => { shakeBy(4); mark('dust', x, y, r, 0.35, { col: '#ff8f3d' }); toss(x, y, 14, LAVA, { up: 150 }); },
    spore: (x, y, r) => { shakeBy(2); mark('dust', x, y, r * 1.3, 0.6, { col: '#c9ee82' }); toss(x, y, 16, ['#c9ee82', '#8fc45c', '#f0657e'], { speed: 50, up: 50, size: 3, float: true }); },
    punch: (x, y, r, a) => { shakeBy(5); mark('slash', x, y, r, 0.22, { a }); toss(x, y, 8, ['#dfe7ee', '#4fa3a0', '#2f3b58'], { angle: a, speed: 130, up: 60 }); },
    swoop: (x, y, r) => { shakeBy(7); quake(x, y, r * 1.6, 3); mark('dust', x, y, r * 1.3, 0.4); toss(x, y, 14, ['#4fa3a0', '#2f3b58', '#8fe0d8'], { speed: 80, up: 90, float: true }); },
    grasp: (x, y, r) => { shakeBy(3); mark('ice', x, y, r, 1.3, { n: 7 }); toss(x, y, 10, ICE, { up: 110 }); },
    ice: (x, y, r) => { shakeBy(3); mark('ice', x, y, r, 1.2, { n: 5 }); toss(x, y, 7, ICE, { up: 130 }); },
    coins: (x, y, r) => { shakeBy(2); toss(x, y, 9, ['#f7d86c', '#fff6c9', '#d9a93f'], { speed: 60, up: 140 }); mark('dust', x, y, r, 0.3, { col: '#f7d86c' }); },
    goo: (x, y, r) => { shakeBy(5); mark('dust', x, y, r, 0.35, { col: '#b7e04a' }); toss(x, y, 16, ['#b7e04a', '#7fae2f', '#e8ff8a'], { speed: 80, up: 110 }); },
    pop: (x, y, r) => { shakeBy(9); quake(x, y, r * 1.5, 4); mark('dust', x, y, r * 1.1, 0.6, { col: '#ffb03f' }); mark('dust', x, y, r * 0.7, 0.45, { col: '#ffe9c0' }); toss(x, y, 26, ['#ff8f6a', '#e8543a', '#ffe9c0', '#ffd23f'], { speed: 130, up: 130, size: 4 }); toss(x, y, 16, ['#ffe9c0', '#d9bd8a'], { speed: 60, up: 60, float: true }); },
    cut: (x, y, r, a) => { shakeBy(4); mark('slash', x, y, r, 0.2, { a }); toss(x, y, 6, ['#ffe9a0', '#ffffff'], { angle: a, speed: 120, up: 60, size: 2 }); },
    bomb: (x, y, r) => { shakeBy(6); mark('crack', x, y, r * 0.8, 1.2, { n: 6 }); mark('dust', x, y, r * 1.1, 0.4, { col: '#ff7d6b' }); toss(x, y, 14, ['#ff7d6b', '#ffd23f', '#3a4560'], { speed: 100, up: 140 }); },
    void: (x, y, r) => { shakeBy(9); mark('sound', x, y, r, 0.4, { col: '#a78bff' }); mark('sound', x, y, r * 1.3, 0.55, { t: -0.08, col: '#ff9fdc' }); toss(x, y, 26, ['#a78bff', '#ffffff', '#ff9fdc', '#1d1450'], { speed: 150, up: 50, float: true }); },
    star: (x, y, r) => { shakeBy(7); mark('crack', x, y, r, 1.6, { n: 7, hot: true }); mark('dust', x, y, r * 1.2, 0.4, { col: '#ff9fdc' }); toss(x, y, 16, ['#ffd6f5', '#ff9fdc', '#ffffff', '#7a6fd0'], { speed: 90, up: 170 }); },
    echo: (x, y, r) => { shakeBy(5); for (let i = 0; i < 3; i++) mark('sound', x, y, r * (0.8 + i * 0.45), 0.45, { t: -i * 0.09 }); },
    dragon: (x, y, r) => { shakeBy(15); quake(x, y, r * 2, 8); mark('crack', x, y, r * 1.2, 2.6, { n: 11, hot: true }); mark('dust', x, y, r * 1.5, 0.6, { col: '#ff8f3d' }); toss(x, y, 34, LAVA, { speed: 130, up: 190, spread: r * 0.6 }); },
    palm: (x, y, r) => { shakeBy(16); quake(x, y, r * 2.4, 9); mark('crack', x, y, r * 1.35, 2.8, { n: 12 }); mark('dust', x, y, r * 1.6, 0.6); toss(x, y, 34, STONE, { speed: 140, up: 170, spread: r * 0.8 }); },
    poke: (x, y, r) => { shakeBy(8); quake(x, y, r * 1.8, 5); mark('crack', x, y, r, 1.3, { n: 6 }); toss(x, y, 12, STONE, { up: 150 }); },
    claw: (x, y, r, a) => { shakeBy(4); mark('slash', x, y, r, 0.24, { a }); mark('split', x, y, r, 1, { a: a + 0.6 }); toss(x, y, 6, LAVA, { up: 90 }); },
    thorn: (x, y, r) => { shakeBy(3); mark('thorn', x, y, r, 0.7); toss(x, y, 6, ['#4f2745', '#ff5f9d', '#8a4a66'], { up: 120, speed: 40 }); },
    snare: (x, y, r) => { shakeBy(3); for (let i = 0; i < 3; i++) mark('thorn', x + (i - 1) * r * 0.6, y + (i % 2 ? r * 0.4 : -2), r * 0.6, 0.9); },
    hour: (x, y, r) => { shakeBy(4); mark('sound', x, y, r, 0.35, { col: '#f7d86c' }); toss(x, y, 8, ['#fff0c0', '#e0b04a'], { up: 110 }); },
    chrono: (x, y, r) => { shakeBy(2); mark('sound', x, y, r, 0.4, { col: '#5fd6ff' }); mark('sound', x, y, r * 0.6, 0.5, { t: -0.08, col: '#ffffff' }); },
    dive: (x, y, r) => { shakeBy(8); quake(x, y, r * 1.9, 5); mark('dust', x, y, r * 1.6, 0.5, { col: '#ffffff' }); toss(x, y, 18, ['#ffffff', '#c7eef8', '#5fb4d6'], { speed: 110, up: 80, float: true }); }
  };

  function land(e) {
    const show = LAND[e.kind];
    if (show) show(e.x, e.y, e.r, e.a || 0); else { shakeBy(6); toss(e.x, e.y, 14, STONE, { speed: 90 }); mark('crack', e.x, e.y, 18, 1, { n: 5 }); }
  }

  // A beaten mob comes apart into its own pixels, which drift upwards as if something were calling them home.
  function part(img, x, y, scale = 1) {
    if (!img || img.width > 160) return;
    const px = img.getContext('2d').getImageData(0, 0, img.width, img.height).data, step = calm ? 5 : Math.max(2, Math.round(img.width / 20));
    for (let j = 0; j < img.height; j += step) for (let i = 0; i < img.width; i += step) {
      const o = (j * img.width + i) * 4;
      if (!px[o + 3] || chunks.length > 900) continue;
      chunks.push({ x: x + (i - img.width / 2) * scale, y, z: (img.height / 2 - j) * scale, vx: (i - img.width / 2) * 1.6 + rnd(-8, 8), vy: 0, vz: 12 + (img.height - j) * 0.5 + rnd(0, 26), size: 2, col: `rgb(${px[o]},${px[o + 1]},${px[o + 2]})`, life: rnd(0.35, 1), rise: true, turn: 0 });
    }
  }

  const DRAW = {
    crack(m, k) {
      const grow = Math.min(1, m.t / 0.09), fade = Math.min(1, (1 - k) * 2.5);
      for (let i = 0; i < m.n; i++) {
        let a = i / m.n * TAU + noise(m.seed, i) * 0.6, x = m.x, y = m.y;
        const steps = Math.ceil(m.r / 3 * grow * (0.7 + noise(i, m.seed) * 0.5));
        for (let s = 0; s < steps; s++) {
          a += (noise(m.seed + s, i * 7) - 0.5) * 0.9; x += Math.cos(a) * 3; y += Math.sin(a) * 2.3;
          const w = Math.max(1, Math.round(4 * (1 - s / steps)));
          ctx.globalAlpha = fade * 0.9; box(m.hot ? '#5b1f1f' : '#1b2a2a', x - w / 2, y - 1, w + 1, w > 2 ? 3 : 2);
          if (m.hot) box(k < 0.6 ? '#ffb03f' : '#e8543a', x - w / 4, y - 1, Math.max(1, w - 1), 1);
          else { ctx.globalAlpha = fade * 0.35; box('#ffffff', x - w / 2, y + (w > 2 ? 2 : 1), w, 1); }
        }
      }
    },
    // A cluster of roots bursts up through the floor and sinks back
    thorn(m, k) {
      const up = Math.min(1, m.t / 0.07) * Math.min(1, (1 - k) * 4);
      for (let i = 0; i < 5; i++) {
        const x = m.x + (i - 2) * m.r * 0.36, y = m.y + (i % 2 ? 4 : -1), high = m.r * (1.5 - Math.abs(i - 2) * 0.28) * up;
        for (let q = 0; q < high; q += 2) { const w = Math.max(1, 5 * (1 - q / high)); box('#1b1524', x - w / 2 - 1 + (i - 2) * q * 0.1, y - q - 1, w + 2, 3); box(q > high * 0.7 ? '#ff5f9d' : i % 2 ? '#4f2745' : '#8a4a66', x - w / 2 + (i - 2) * q * 0.1, y - q, w, 2); }
      }
    },
    split(m, k) {
      const c = Math.cos(m.a), s = Math.sin(m.a), open = Math.min(1, m.t / 0.08) * Math.min(1, (1 - k) * 3);
      ctx.globalAlpha = Math.min(1, (1 - k) * 3);
      for (let i = -m.r; i <= m.r; i += 2) {
        const w = (3.5 - Math.abs(i) / m.r * 2.4) * open + 1, bend = (noise(m.seed + (i + 40 >> 1), 3) - 0.5) * 5, x = m.x + c * i - s * bend, y = m.y + (s * i + c * bend) * 0.9;
        box('#1b2022', x - 1, y - w / 2, 3, Math.ceil(w) + 1); box('#8db096', x - 1, y + w / 2 + 1, 3, 1);
      }
      // Slabs tipped up on either side
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
        const at = (i - 1) * m.r * 0.6, x = m.x + c * at - s * side * 6, y = m.y + s * at + c * side * 6, h = Math.round((6 + noise(m.seed, i + side) * 6) * open);
        box('#1b1524', x - 4, y - h - 1, 8, h + 2); box('#5c7f6d', x - 3, y - h, 6, h); box('#b9dc9f', x - 3, y - h, 6, 2);
      }
    },
    ice(m, k) {
      const up = Math.min(1, m.t / 0.1) * Math.min(1, (1 - k) * 4);
      for (let i = 0; i < m.n; i++) {
        const a = i / m.n * TAU + noise(m.seed, i), d = m.r * (0.25 + noise(i, m.seed) * 0.6), x = Math.round(m.x + Math.cos(a) * d), y = Math.round(m.y + Math.sin(a) * d * 0.7), h = Math.round((9 + noise(i, m.seed + 5) * 10) * up);
        for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round(3.4 * (1 - j / h))); box('#3f6fb0', x - w, y - j, w * 2 + 1, 1); box(j > h * 0.6 ? '#ffffff' : '#bfe9ff', x - w + 1, y - j, w, 1); }
      }
    },
    dust(m, k) {
      ctx.globalAlpha = (1 - k) * 0.7;
      const n = Math.round(m.r * 0.8), d = m.r * (0.35 + 0.75 * (1 - (1 - k) ** 2));
      for (let i = 0; i < n; i++) { const a = i / n * TAU, s = 2 + Math.round(noise(m.seed, i) * 5 * (1 - k)); box(m.col || (i % 3 ? '#cbd8c4' : '#a2b8a6'), m.x + Math.cos(a) * d - s / 2, m.y + Math.sin(a) * d * 0.72 - s / 2 - k * 4, s, s); }
    },
    slash(m, k) {
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5 * (1 - k) + 1;
      ctx.beginPath(); ctx.arc(m.x - Math.cos(m.a) * m.r, m.y - Math.sin(m.a) * m.r, m.r * 1.3, m.a - 1, m.a - 1 + 2 * Math.min(1, k * 2.4)); ctx.stroke();
    },
    sound(m, k) {
      ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = m.col || '#ffd9a0'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, d = m.r * (0.3 + k * 0.8) + Math.sin(a * 10 + m.t * 40) * 2.2; ctx.lineTo(m.x + Math.cos(a) * d, m.y + Math.sin(a) * d * 0.8); }
      ctx.stroke();
    }
  };

  // Drawn straight after the ground. An earthquake lifts the floor tiles in a ring that runs outwards.
  function under(room, dt) {
    quakes = quakes.filter(q => (q.t += dt) < 0.55);
    for (const q of quakes) {
      const front = q.r * q.t / 0.45, fade = 1 - q.t / 0.55;
      for (let j = Math.floor((q.y - q.r) / T); j <= (q.y + q.r) / T; j++) for (let i = Math.floor((q.x - q.r) / T); i <= (q.x + q.r) / T; i++) {
        const cx = i * T + T / 2, cy = j * T + T / 2, d = Math.hypot(cx - q.x, cy - q.y), h = Math.round(q.force * fade * Math.max(0, 1 - Math.abs(d - front) / 20));
        if (h < 1 || i < 0 || j < 0 || (i + 1) * T > room.width || (j + 1) * T > room.height) continue;
        box('#1b2a2a', i * T, j * T + T - h, T, h); ctx.drawImage(room, i * T, j * T, T, T, i * T, j * T - h, T, T); ctx.globalAlpha = 0.25; box('#ffffff', i * T, j * T - h, T, 1); ctx.globalAlpha = 1;
      }
    }
    marks = marks.filter(m => (m.t += dt) < m.life);
    for (const m of marks) if (m.t >= 0) { DRAW[m.type](m, m.t / m.life); ctx.globalAlpha = 1; }
  }
  function over(dt) {
    chunks = chunks.filter(c => (c.life -= dt) > 0);
    for (const c of chunks) {
      c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
      if (c.rise) c.vx *= 0.96;
      else if (c.float) { c.vz = Math.max(-14, c.vz - 200 * dt); c.vx *= 0.95; c.vy *= 0.95; c.x += Math.sin(c.life * 9 + c.turn) * 14 * dt; if (c.z < 0) c.z = 0; }
      else { c.vz -= 460 * dt; if (c.z < 0) { c.z = 0; c.vz *= -0.35; c.vx *= 0.5; c.vy *= 0.5; } }
      ctx.globalAlpha = Math.min(1, c.life * 4);
      const s = c.rise ? c.life > 0.4 ? 2 : 1 : c.size;
      if (!c.rise && !c.float && s > 2) box('#1b1524', c.x - 1, c.y - c.z - 1, s + 2, s + 2);
      box(c.col, c.x, c.y - c.z, c.float ? s + 1 : s, c.float ? Math.max(1, s - 1) : s);
    }
    ctx.globalAlpha = 1;
  }
  const clear = () => { marks = []; chunks = []; quakes = []; };
  return { land, part, toss, mark, quake, under, over, clear };
};
