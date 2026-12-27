// The title screen: a night on the mountain, the rift, Yggdrasil in gold and everything that comes through.
// Purely for looks. main.js draws it until you press Play. Loads after bossart.js.
globalThis.TitleScene = (canvas, { hero, calm }) => {
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d'), noise = Art.noise, GROUND = H * 0.8;
  const sheet = (w = W, h = H) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
  const dot = (x, k, a, b, w = 1, h = w) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(b), w, h); };
  const RIFT = { x: W * 0.5, y: H * 0.5 }, TREE = { x: W * 0.855, y: GROUND - 6 };

  // Four nights, one after another: sky from top to bottom, far hills, near hills, ground, aurora.
  const NIGHTS = [
    { sky: ['#140f2e', '#2b1c56', '#5b2d74', '#b8507a', '#f09a6a'], far: '#3a2558', near: '#22183f', land: ['#17324a', '#0f2233', '#3f8f86'], glow: ['#7ff0c8', '#7fdcff'], mobs: ['kilnback', 'wickling', 'mossmother', 'toad', 'magpie'], boss: 'pyraxis' },
    { sky: ['#0a1734', '#12305c', '#245f8f', '#5fb0c9', '#d8f3f4'], far: '#1f4a72', near: '#122f4e', land: ['#cfe8ef', '#7fa9bf', '#ffffff'], glow: ['#8fd6ff', '#b98cf5'], mobs: ['stillwight', 'tollkeeper', 'cog', 'magpie', 'jelly'], boss: 'malakar' },
    { sky: ['#1d0b1c', '#4a1530', '#93293a', '#e0603c', '#ffc860'], far: '#5e1f34', near: '#331226', land: ['#3a1c28', '#220f1a', '#d9603c'], glow: ['#ffb35c', '#ff6f91'], mobs: ['echolisk', 'kilnback', 'drone', 'wickling', 'shroom'], boss: 'pyraxis' },
    { sky: ['#071d24', '#0d3f43', '#1c6e5e', '#6fb36a', '#f7e08a'], far: '#14534f', near: '#0b3336', land: ['#1f5a3c', '#123a2c', '#8fd45f'], glow: ['#c9ff8a', '#7ff0d0'], mobs: ['skywyrm', 'mossmother', 'parallax', 'toad', 'shroom'], boss: 'chronarch' }
  ];
  const hill = (x, seed, rough, tall) => { let n = 0; for (let k = 1, size = rough; k <= 4; k++, size /= 2) { const i = Math.floor(x / size), f = x / size - i, s = f * f * (3 - 2 * f); n += (noise(i, seed + k) * (1 - s) + noise(i + 1, seed + k) * s) / 2 ** k; } return n * tall; };

  // The parts that never move, painted once for each night
  function backdrop(n) {
    const [c, x] = sheet(), look = NIGHTS[n];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i += 2) {
      const at = Math.min(3.999, Math.max(0, j / GROUND * 4 + (((i / 2 + j) % 2) - 0.5) * 0.22 + (noise(i, j) - 0.5) * 0.1));
      dot(x, look.sky[Math.floor(at + 0.5)], i, j, 2, 1);
    }
    for (let i = 0; i < W; i++) {
      const far = GROUND - 26 - hill(i, 40 + n, 90, 74) - Math.max(0, 40 - Math.abs(i - W * 0.2) * 0.5), near = GROUND - 4 - hill(i, 70 + n, 60, 44);
      x.fillStyle = look.far; x.fillRect(i, Math.round(far), 1, H);
      if (noise(i, 5) > 0.4) dot(x, look.sky[3], i, far, 1, 1);
      x.fillStyle = look.near; x.fillRect(i, Math.round(near), 1, H);
      // Pines along the near ridge
      if (i % 7 === 0 && noise(i, 9 + n) > 0.35) { const tall = 7 + noise(i, 3) * 13; for (let k = 0; k < tall; k++) dot(x, look.near, i - k * 0.24, near - tall + k + 2, Math.max(1, Math.round(k * 0.48)), 1); }
      const land = GROUND + hill(i, 100, 50, 7);
      for (let j = Math.floor(land); j < H; j++) { const g = noise(i, j), deep = (j - land) / (H - land); dot(x, deep < 0.05 ? look.land[2] : g > 0.95 ? look.land[2] : g > deep * 1.15 ? look.land[0] : look.land[1], i, j); }
    }
    return c;
  }
  const backs = [], back = n => backs[n] ||= backdrop(n);
  const landAt = x => GROUND + hill(Math.max(0, Math.round(x)), 100, 50, 7);

  // Yggdrasil, in gold, standing over the whole valley
  const tree = (() => {
    const [c, x] = sheet(170, 210), GOLD = ['#fff6c9', '#ffe27a', '#f7c548', '#d9952c', '#9c6424'];
    const limb = (ax, ay, bx, by, w, e) => { const n = Math.hypot(bx - ax, by - ay); for (let k = 0; k <= n; k++) { const f = k / n, r = w + (e - w) * f; for (let q = -r; q <= r; q++) dot(x, q < -r * 0.3 ? '#c98f4a' : noise(k, q + 40) > 0.75 ? '#6a3f22' : '#8f5c30', ax + (bx - ax) * f + q, ay + (by - ay) * f); } };
    limb(85, 210, 85, 96, 11, 6); limb(85, 205, 62, 210, 6, 3); limb(85, 205, 110, 210, 6, 3);
    limb(85, 130, 40, 84, 5, 2); limb(85, 124, 132, 78, 5, 2); limb(85, 106, 84, 50, 5, 2);
    for (const [cx, cy, r] of [[38, 82, 32], [134, 78, 32], [60, 56, 36], [112, 54, 36], [86, 36, 34], [84, 80, 32]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j * 1.15) / r, g = noise(i + cx, j + cy);
      if (d < 0.86 + g * 0.16) dot(x, GOLD[Math.max(0, Math.min(4, Math.floor((i + j) / r * 1.3 + 1.6 + (g - 0.5) * 2)))], cx + i, cy + j);
    }
    return c;
  })();

  const stars = Array.from({ length: 90 }, (_, i) => ({ x: noise(i, 1) * W, y: noise(i, 2) * GROUND * 0.62, at: noise(i, 3) * 6, big: noise(i, 4) > 0.86 }));
  const leaves = Array.from({ length: 26 }, (_, i) => ({ at: noise(i, 11), speed: 0.03 + noise(i, 12) * 0.05, x: noise(i, 13), sway: noise(i, 14) * 6 }));
  const LIFE = 14, WALK = 26;

  function aurora(t, cols, alpha) {
    for (let b = 0; b < 2; b++) for (let i = 0; i < W; i += 3) {
      const y = 34 + b * 26 + Math.sin(i * 0.013 + t * 0.22 + b * 2) * 16 + Math.sin(i * 0.031 - t * 0.31) * 7, tall = 18 + Math.sin(i * 0.05 + t * 0.7 + b) * 9;
      for (let k = 0; k < 4; k++) { ctx.globalAlpha = alpha * (0.2 - k * 0.045); dot(ctx, cols[b], i, y - k * tall / 3, 3, Math.ceil(tall / 3)); }
    }
    ctx.globalAlpha = 1;
  }

  // The rift: a tear in the air, with light spilling out of it
  function rift(t, cols) {
    const tall = landAt(RIFT.x) - 62, beat = 1 + Math.sin(t * 1.7) * 0.08;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let r = 5; r > 0; r--) { ctx.globalAlpha = 0.055; ctx.fillStyle = r % 2 ? '#8f5cff' : cols[1]; ctx.beginPath(); ctx.ellipse(RIFT.x, 62 + tall * 0.55, (18 + r * 15) * beat, tall * (0.36 + r * 0.06), 0, 0, 7); ctx.fill(); }
    ctx.restore();
    for (let j = 0; j < tall; j++) {
      const f = j / tall, wide = Math.sin(Math.min(1, f * 1.06) * Math.PI * 0.86 + 0.02) * 21 * beat * (0.8 + noise(Math.floor(j / 5), 21) * 0.4), mid = RIFT.x + Math.sin(j * 0.11) * 4 + (noise(Math.floor(j / 4), 22) - 0.5) * 6 + Math.sin(t * 2 + j * 0.07) * 1.5;
      dot(ctx, '#1b1033', mid - wide - 3, 62 + j, Math.round(wide * 2 + 6), 1);
      dot(ctx, '#7a4fd0', mid - wide - 1, 62 + j, Math.round(wide * 2 + 2), 1);
      dot(ctx, '#c9a4ff', mid - wide * 0.82, 62 + j, Math.round(wide * 1.64), 1);
      dot(ctx, '#ffffff', mid - wide * 0.5, 62 + j, Math.round(wide), 1);
      if (noise(j, Math.floor(t * 7)) > 0.9) dot(ctx, cols[0], mid + (noise(j, 33) - 0.5) * wide * 4, 62 + j, 2);
    }
    // Shards of the air it broke, hanging round it
    for (let i = 0; i < 12; i++) { const a = i * 0.524 + t * 0.12, r = 46 + noise(i, 41) * 34, s = 2 + Math.floor(noise(i, 42) * 4), x = RIFT.x + Math.cos(a) * r, y = 62 + tall * 0.5 + Math.sin(a) * r * 1.05 + Math.sin(t + i) * 3; dot(ctx, '#1b1033', x - 1, y - 1, s + 2); dot(ctx, i % 3 ? '#b98cf5' : '#ffffff', x, y, s); }
  }

  function boss(kind, t, f) {
    // Glides over once a night. It's far off, so it's small and hazy.
    const beat = calm ? 0 : Math.floor(t * 5) % 4, x = W * (1.25 - f * 1.5), hover = Math.sin(t * 1.3) * 5;
    const img = kind === 'pyraxis' ? BossArt.pyraxis(f > 0.42 && f < 0.6 ? 'breath' : 'hold', beat, '') : kind === 'malakar' ? BossArt.malakar(f > 0.4 && f < 0.6 ? 'strike' : 'hold', beat, '') : BossArt.chronarch('hold', beat, 0, '');
    const size = 0.72, w = img.width * size, h = img.height * size;
    ctx.save(); ctx.globalAlpha = 0.9; ctx.translate(Math.round(x), Math.round(150 + hover - Math.sin(f * Math.PI) * 24)); ctx.drawImage(img, Math.round(-w / 2), Math.round(-h / 2), Math.round(w), Math.round(h)); ctx.restore();
  }

  // Creatures step out of the rift and walk off, half to the left and half to the right.
  function parade(night, t) {
    const all = NIGHTS[night].mobs, list = [];
    for (let i = 0; i < 8; i++) {
      const age = calm ? 2 + i * 1.15 : (t + i * 2.05) % 16.4, round = calm ? 0 : Math.floor((t + i * 2.05) / 16.4), way = i % 2 ? 1 : -1, x = RIFT.x + way * (6 + age * WALK * (0.8 + noise(i, 51) * 0.35));
      if (x > -30 && x < W + 30) list.push({ kind: all[(i + round * 3) % all.length], x, age, way, lane: 10 + noise(i + round * 8, 52) * 26 });
    }
    for (const m of list.sort((a, b) => a.lane - b.lane)) {
      const grow = Math.min(1, m.age / 1.2), step = calm ? 0 : Math.floor(t * 6 + m.lane) % 4, y = landAt(m.x) + m.lane, flies = ['magpie', 'skywyrm', 'drone', 'jelly', 'wickling'].includes(m.kind), face = m.way > 0 ? 0.3 : Math.PI - 0.3;
      const img = m.kind === 'kilnback' ? Art.tortoise(face, 1, step, 'dry') : Art.creature(m.kind, m.way < 0, { lit: true, walk: step, pose: 'hunt' }, 'dry');
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#0a0f1c'; ctx.beginPath(); ctx.ellipse(Math.round(m.x), Math.round(y + 8), 14 * grow, 4 * grow, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = grow; const s = 0.4 + grow * 0.6, up = flies ? 13 + Math.sin(t * 3 + m.lane) * 3 : 5;
      ctx.drawImage(img, Math.round(m.x - img.width * s / 2), Math.round(y - up - img.height * s / 2), Math.round(img.width * s), Math.round(img.height * s));
      ctx.globalAlpha = 1;
    }
  }

  // You, on a ledge at the front, with a fire and your back to us
  function camp(t) {
    const x = W * 0.13, y = H - 40;
    for (let j = 0; j < 46; j++) { const wide = 74 - Math.max(0, 7 - j) * 5 - Math.floor(j * 0.25) + noise(j, 61) * 5; dot(ctx, j < 2 ? '#5fa08e' : '#141a2b', 0, y + j, Math.round(x + wide - 40), 1); if (j > 3 && j % 6 === 0) dot(ctx, '#232c44', 8 + noise(j, 62) * 60, y + j, 14, 2); }
    const fx = x - 26, live = calm ? 0 : Math.floor(t * 9);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.1 + noise(live, 63) * 0.04; ctx.fillStyle = '#ff9a3c'; for (const r of [46, 30, 16]) { ctx.beginPath(); ctx.ellipse(fx, y - 5, r, r * 0.7, 0, 0, 7); ctx.fill(); } ctx.restore();
    dot(ctx, '#6a3f22', fx - 8, y - 2, 16, 3); dot(ctx, '#8f5c30', fx - 6, y - 4, 12, 2);
    for (let i = -5; i <= 5; i++) { const h = (6 - Math.abs(i)) * 2 + noise(i + 9, live) * 6; dot(ctx, '#e8472f', fx + i, y - 4 - h, 1, h); dot(ctx, '#ffb03f', fx + i, y - 4 - h * 0.7, 1, h * 0.7); if (Math.abs(i) < 3) dot(ctx, '#fff6c9', fx + i, y - 4 - h * 0.35, 1, h * 0.35); }
    if (!calm) for (let i = 0; i < 7; i++) { const f = (t * 0.5 + i / 7) % 1; ctx.globalAlpha = 1 - f; dot(ctx, '#ffd27a', fx + Math.sin(i * 9 + t * 2) * 7 * f, y - 14 - f * 48); } ctx.globalAlpha = 1;
    const me = hero(), s = 2;
    ctx.fillStyle = '#0a0f1c88'; ctx.beginPath(); ctx.ellipse(x + 8, y + 1, 14, 4, 0, 0, 7); ctx.fill();
    ctx.drawImage(me, Math.round(x + 8 - me.width * s / 2), Math.round(y + 3 - me.height * s), me.width * s, me.height * s);
  }

  return t => {
    if (calm) t = 5;
    ctx.imageSmoothingEnabled = false;
    const night = Math.floor(t / LIFE) % NIGHTS.length, f = t % LIFE / LIFE, turn = Math.max(0, (f - 0.88) / 0.12), next = (night + 1) % NIGHTS.length, look = NIGHTS[night];
    ctx.globalAlpha = 1; ctx.drawImage(back(night), 0, 0);
    if (f > 0.5) back(next); // Ready before it's needed
    if (turn) { ctx.globalAlpha = turn; ctx.drawImage(back(next), 0, 0); ctx.globalAlpha = 1; }
    for (const s of stars) if (Math.sin(t * 1.4 + s.at) > -0.5) { dot(ctx, '#fff6e0', s.x, s.y); if (s.big) { dot(ctx, '#c9b8ff', s.x - 1, s.y, 3, 1); dot(ctx, '#c9b8ff', s.x, s.y - 1, 1, 3); } }
    aurora(t, look.glow, 1 - turn * 0.6);
    boss(look.boss, t, f);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const r of [96, 70, 46]) { ctx.globalAlpha = 0.07; ctx.fillStyle = '#ffd35c'; ctx.beginPath(); ctx.arc(TREE.x, TREE.y - 126, r + Math.sin(t) * 3, 0, 7); ctx.fill(); } ctx.restore();
    ctx.drawImage(tree, Math.round(TREE.x - 74), Math.round(TREE.y - 173), 148, 183);
    rift(t, look.glow);
    parade(night, t);
    for (const l of leaves) { const q = (l.at + t * l.speed) % 1; ctx.globalAlpha = Math.min(1, (1 - q) * 3); dot(ctx, q * 20 % 2 < 1 ? '#ffe27a' : '#f7c548', TREE.x - 80 + l.x * 160 - q * 150 + Math.sin(t * 1.5 + l.sway) * 8, TREE.y - 170 + q * 200, 2, q * 30 % 2 < 1 ? 1 : 2); } ctx.globalAlpha = 1;
    camp(t);
  };
};
