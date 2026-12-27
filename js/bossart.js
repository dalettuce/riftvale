// Draws the five newer bosses. Each is painted pixel by pixel once for every pose it takes, then kept.
// Loads after art.js and adds itself to it. Odrun is in art.js.
globalThis.BossArt = (() => {
  const INK = '#1b1524', cache = {}, noise = Art.noise;
  const oval = (u, v, a, b, r, s) => ((u - a) / r) ** 2 + ((v - b) / s) ** 2 < 1;
  const limb = (u, v, a, b, c, d, w, e = w) => {
    const x = c - a, y = d - b, t = Math.max(0, Math.min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y || 1)));
    return Math.hypot(u - a - x * t, v - b - y * t) < w + (e - w) * t;
  };
  const pick = (l, n, cols, step) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor((l + (n - 0.5) * step * 0.8) / step + cols.length / 2)))];
  // Like paint() in art.js, but it works each pixel out only once, because these are big.
  function paint(key, w, h, at, look) {
    key += look;
    if (cache[key]) return cache[key];
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d'), grid = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) grid.push(i && j && i < w - 1 && j < h - 1 ? at(i - w / 2 + 0.5, j - h / 2 + 0.5, noise(i + 9, j + 9)) : null);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const o = j * w + i, col = grid[o] || (grid[o + 1] || grid[o - 1] || grid[o + w] || grid[o - w] ? INK : null);
      if (!col) continue;
      x.fillStyle = look === 'flash' ? '#ffffff' : look === 'cold' && noise(i, j) > 0.6 ? '#d6f1ff' : look === 'wet' && noise(i, j) > 0.86 ? '#8fe3ec' : col;
      x.fillRect(i, j, 1, 1);
    }
    return cache[key] = c;
  }

  // pose: hold, breath, strike or hurt. beat: 0 to 3, one stroke of its wings.
  function pyraxis(pose, beat, look) {
    const hurt = pose === 'hurt', open = pose === 'breath' ? 7 : pose === 'strike' ? 3 : hurt ? 2 : 0, flap = hurt ? 16 : [-8, 0, 8, 0][beat], hy = hurt ? 26 : pose === 'breath' ? 12 : [2, 3, 4, 3][beat];
    const RED = ['#ff9a5c', '#d8412f', '#9c2433', '#5f1530'], BELLY = ['#ffe9a0', '#ffc24d', '#d9822c'];
    return paint(`p${pose}${beat}`, 190, 130, (u, v, n) => {
      const a = Math.abs(u), side = u < 0 ? -1 : 1;
      // Head: horns, brow, glowing eyes, and a jaw that drops
      if (limb(a, v, 7, hy - 12, 17, hy - 28, 3.4, 0.8) || limb(a, v, 11, hy - 5, 21, hy - 12, 2.6, 0.7)) return v < hy - 20 ? '#fff6c9' : pick(u + v - hy + 16, n, ['#ffe9a0', '#d9a93f', '#96682c'], 6);
      if (limb(a, v, 5, hy - 2.4, 9.4, hy - 4.6, 1.7, 1.3)) return hurt ? INK : a < 6 ? '#ffffff' : '#ffe27a';
      if (limb(a, v, 4, hy - 5.4, 11, hy - 8.4, 1.6, 1)) return '#5f1530';
      if (oval(a, v, 3, hy + 8.4, 1.2, 0.9)) return INK;
      if (oval(u, v, 0, hy + 6, 7.6, 7) || oval(u, v, 0, hy - 4, 11.6, 9)) return a < 1.4 && v < hy ? '#ff9a5c' : pick(u * 0.7 + v - hy, n, RED, 6);
      if (open && a < 6.6 && v > hy + 11 && v < hy + 12 + open) return v > hy + 9 + open && a > 3 ? '#fff6c9' : pose === 'breath' ? (a < 3 ? '#ffffff' : '#ffb03f') : '#5b1f3f';
      if (oval(u, v, 0, hy + 11 + open, 6.4, 4)) return a > 4 && v < hy + 10 + open ? '#fff6c9' : pick(u + v - hy - 12, n, RED.slice(1), 5);
      // Neck and chest with plates down the front
      if (limb(u, v, 0, hy, 0, 22, 9, 13)) return a < 5.6 ? (Math.floor(v + 90) % 4 ? pick(u, n, BELLY, 4) : '#96502c') : pick(u + v * 0.3, n, RED, 9);
      if (oval(u, v, 0, 30, 22, 20)) { if (a < 11 && v > 14) return Math.floor(v + 90) % 5 ? pick(u + (v - 30) * 0.3, n, BELLY, 7) : '#96502c'; if ((Math.floor(u + v * 0.5 + 90) % 6 === 0) && n > 0.45) return '#ff9a5c'; return pick(u * 0.7 + v - 30, n, RED, 11); }
      // Front feet, with claws over the edge
      if (oval(a, v, 25, 46, 9, 7)) return pick(u * side + v - 50, n, RED, 6);
      for (const q of [18, 24, 30]) if (limb(a, v, q, 50, q - 1, 57, 2.2, 0.7)) return v > 53 ? '#fff6c9' : '#d9a93f';
      if (limb(a, v, 16, 24, 25, 44, 7, 6)) return pick(u * side * 0.6 + v - 40, n, RED, 9);
      // Wings: an arm, three fingers, and skin that lets the light through
      const wx = 46, wy = -22 + flap, tip = [[88, -14 + flap * 1.7], [80, 16 + flap * 1.3], [62, 34 + flap * 0.8]];
      if (limb(a, v, 14, 12, wx, wy, 5, 3.4)) return pick(v - wy, n, RED, 8);
      if (limb(a, v, wx, wy, wx + 3, wy - 9, 2, 0.6)) return '#ffe9a0';
      for (const [x, y] of tip) if (limb(a, v, wx, wy, x, y, 2.4, 1)) return '#5f1530';
      const poly = [[14, 14], [wx, wy], tip[0], [76, 6 + flap * 1.3], tip[1], [66, 20 + flap], tip[2], [44, 24 + flap * 0.4], [22, 34]];
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (poly[i][1] > v !== poly[j][1] > v && a < (poly[j][0] - poly[i][0]) * (v - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) inside = !inside;
      if (inside) { const d = Math.hypot(a - wx, v - wy); return n > 0.9 ? '#ff9a5c' : d < 16 ? '#8a2038' : d < 34 ? '#b83a35' : '#e0653f'; }
      // Tail curling round behind it
      if (limb(u, v, 18, 42, 48, 50, 7, 5) || limb(u, v, 48, 50, 66, 40, 5, 2.4)) return pick(v - 46, n, RED, 5);
      if (oval(u, v, 69, 37, 5, 5) && a + v > 101) return beat % 2 ? '#ffc24d' : '#ff8f3d';
      return null;
    }, look);
  }

  // The back of a colossal stone hand. It lies flat, or stands on its edge to swat.
  function hand(pose, phase, look) {
    const swat = pose === 'swat', STONE = ['#e6dcc8', '#b8a98f', '#857762', '#574c42'];
    return paint(`h${pose}${phase}`, swat ? 110 : 116, swat ? 96 : 120, (u, v, n) => {
      const rune = (x, y, r) => Math.abs(Math.hypot(u - x, v - y) - r) < 1.1 || Math.abs(u - x) < 0.8 && Math.abs(v - y) < r;
      if (swat) {
        for (let i = 0; i < 4; i++) { const y = -14 + i * 11; if (limb(u, v, 6, y, 40 - Math.abs(i - 1.4) * 5, y + 1, 5.6, 4.4)) { if (u > 34 - Math.abs(i - 1.4) * 5 && v < y) return '#f4ead2'; return Math.abs(u - 23) < 0.8 ? '#574c42' : pick(u * 0.1 + (v - y) * 1.6, n, STONE, 5); } }
        if (limb(u, v, 0, -18, 20, -34, 6.5, 5)) return pick(v + 26, n, STONE, 7);
        if (oval(u, v, -6, 2, 23, 25)) return phase > 0 && Math.abs(u * 0.5 + v + Math.sin(u) * 3) < 1 ? '#8ff5ff' : pick(u * 0.4 + v, n, STONE, 14);
        if (u < -10 && u > -56 && Math.abs(v - 2) < 16 + (u + 10) * -0.12) return Math.abs(u + 28) < 4 ? pick(v, n, ['#ffe9a0', '#d9a93f', '#96682c'], 10) : pick(v, n, STONE, 9);
        return null;
      }
      // Fingers point down the hall, towards you
      for (let i = 0; i < 4; i++) {
        const x = -24 + i * 16, len = [40, 50, 48, 36][i];
        if (limb(u, v, x, 6, x * 1.16, len, 7.6, 6)) {
          if (v > len - 5 && Math.abs(u - x * 1.16) < 4.4 && v < len + 3) return v < len - 3 ? '#ffffff' : '#e6dcc8';
          if (Math.abs(v - len * 0.56) < 1.2) return '#574c42';
          return pick((u - x) * 1.4 + (v - 26) * 0.12, n, STONE, 5.4);
        }
      }
      if (limb(u, v, 24, -14, 45, 8, 9, 6.6)) return v > 5 && u > 42 ? '#ffffff' : pick(u - 34 + v * 0.4, n, STONE, 7);
      if (oval(u, v, 0, -8, 33, 25)) {
        if (rune(0, -8, 11) || rune(0, -8, 5)) return phase > 1 ? '#ff7d6b' : phase ? '#ffe27a' : '#8ff5ff';
        if (phase && Math.abs(u * 0.7 - v + Math.sin(u * 0.6) * 4 + 12) < 0.9) return '#574c42';
        return pick(u * 0.6 + v + 8, n, STONE, 15);
      }
      // Wrist, a bracelet as wide as a cartwheel, and an arm that goes up out of sight
      if (v > -58 && v < -20 && Math.abs(u) < 19) return v > -46 && v < -34 ? (Math.abs(v + 40) < 2 && Math.floor(u + 60) % 8 < 3 ? '#8ff5ff' : pick(u, n, ['#ffe9a0', '#d9a93f', '#96682c'], 13)) : v < -50 && n > (v + 58) / 8 ? null : pick(u, n, STONE, 10);
      return null;
    }, look);
  }
  const foot = () => paint('foot', 104, 86, (u, v, n) => {
    const STONE = ['#cfc3ad', '#a5967e', '#776a58', '#4c4239'];
    for (let i = 0; i < 4; i++) { const x = -30 + i * 20; if (oval(u, v, x, 30, 11, 10)) return v > 32 && Math.abs(u - x) < 6 ? '#e6dcc8' : pick(u - x + v - 28, n, STONE, 7); }
    if (oval(u, v, 0, 14, 42, 22)) return Math.abs(v - 16 - Math.abs(u) * 0.12) < 1.4 ? '#96682c' : n > 0.93 ? '#7fae52' : pick(u * 0.4 + v - 10, n, STONE, 13);
    if (Math.abs(u) < 26 - (v + 43) * -0.06 && v < 6) return v > -14 && v < -4 ? pick(u, n, ['#ffe9a0', '#d9a93f', '#96682c'], 17) : v < -26 && n > (v + 44) / 18 ? null : pick(u, n, STONE, 13);
    return null;
  }, '');

  // A summoner under a wide starry hood, with an open book floating by his hand
  function malakar(pose, beat, look) {
    const call = pose === 'strike', hurt = pose === 'hurt', b = hurt ? 6 : [0, -1, -2, -1][beat], up = call ? -15 : 0, ROBE = ['#6fd6d0', '#2c7f96', '#1f4a78', '#18264f'];
    return paint(`m${pose}${beat}`, 96, 92, (u, y, n) => {
      const v = y - b, sway = [1.4, 0, -1.4, 0][beat];
      // Staff with a small rift caught in its ring
      const sx = 24, top = -26 + up * 0.5;
      const d = Math.hypot(u - sx, v - top);
      if (d < 5) return d < 2 ? '#ffffff' : (Math.atan2(v - top, u - sx) * 2 + d + beat * 1.5 + 20) % 2 < 1 ? '#ff5fa8' : '#b98ae0';
      if (d < 8 && d > 5.6 && !(v < top - 5 && Math.abs(u - sx) < 2)) return pick(u - sx + v - top, n, ['#ffe9a0', '#d9a93f', '#96682c'], 5);
      if (Math.abs(u - sx) < 1.5 && v > top + 7 && v < 36) return n > 0.5 ? '#8a5638' : '#6f4a2f';
      // The book
      const bx = -25, by = 2 + up * 0.3 + sway;
      if (Math.abs(u - bx) < 8.6 && Math.abs(v - by + Math.abs(u - bx) * 0.3) < 5) return Math.abs(u - bx) < 0.8 ? '#96682c' : Math.abs(v - by + Math.abs(u - bx) * 0.3) > 3.6 ? '#7a2f4f' : Math.floor(v - by + 40) % 2 && Math.abs(u - bx) > 2 && Math.abs(u - bx) < 7 ? '#b9a98f' : '#fff6e0';
      if (call) for (let i = 0; i < 5; i++) if (oval(u, v, bx + Math.sin(i * 2.1 + beat) * 6, by - 8 - i * 4, 1.4, 1.4)) return i % 2 ? '#ff9fdc' : '#ffffff';
      // Hood and face: only two eyes and a long white beard
      if (!hurt) for (const x of [-3.4, 3.4]) if (oval(u, v, x, -13, 1.8, 1.3)) return call ? '#ffffff' : '#ff5fa8';
      if (hurt) for (const x of [-3.4, 3.4]) if (Math.abs(v + 13) < 0.7 && Math.abs(u - x) < 2) return '#ff9fdc';
      if (v > -10 && v < 9 && Math.abs(u - sway * 0.3 * (v + 10) / 18) < 5.4 - (v + 10) * 0.24) return Math.floor(u + v * 0.4 + 50) % 3 ? '#f0ece0' : '#b8c4d6';
      if (oval(u, v, 0, -13, 7, 6)) return INK;
      const hoodTop = -34;
      if (v > hoodTop && v < -4 && Math.abs(u + (v < -20 ? (v + 20) * 0.35 : 0)) < Math.min(12.5, (v - hoodTop) * 0.72)) { if (Math.abs(Math.hypot(u, (v + 13) * 1.15) - 8.6) < 1.1) return '#ffe9a0'; if (noise(Math.round(u) + 300, Math.round(v) + 300) > 0.955) return '#ffffff'; return pick(u + v + 16, n, ROBE, 8); }
      // Arms
      if (limb(u, v, 9, -1, 22, 4 + up, 5, 5.4)) return Math.hypot(u - 22, v - 4 - up) < 3 ? '#f2c39b' : pick(u - 14, n, ROBE, 6);
      if (limb(u, v, -9, -1, -19, 8 + up, 5, 5.4)) return Math.hypot(u + 20, v - 8 - up) < 3 ? '#f2c39b' : pick(u + 14, n, ROBE, 6);
      if (Math.abs(v + 3) < 2.4 && Math.abs(u) < 13) return '#ffe9a0';
      // Robe, with stars sewn into it
      if (v > -4 && v < 34 - (Math.floor(u + 60 + sway) % 5) * 1.2 && Math.abs(u - sway * v * 0.04) < 9 + (v + 4) * 0.28) {
        if (Math.abs(u) < 2) return '#d9a93f';
        if (v > 27 && v < 29.6) return '#ffe9a0';
        return noise(Math.round(u) + 300, Math.round(v) + 300) > 0.965 ? '#ffffff' : pick(u * 0.9 + v * 0.3 - 4, n, ROBE, 8);
      }
      return null;
    }, look);
  }

  // A great tree gone wrong. Thorned boughs hang like claws, and something red looks out of the trunk.
  function blight(pose, beat, look) {
    const hurt = pose === 'hurt', angry = pose === 'strike', BARK = ['#8a4a66', '#4f2745', '#321833', '#1f0f24'], eye = hurt ? 8 : angry ? 5 : 3.4, sway = [0, 1, 0, -1][beat];
    const BOUGHS = [[8, -14, 34, -38, 7, 4], [34, -38, 62, -40, 4, 3], [62, -40, 78, -14, 3, 1], [20, -26, 28, -56, 5, 2.6], [28, -56, 46, -62, 2.6, 1], [34, -38, 54, -20, 3.4, 2], [54, -20, 58, 2, 2, 0.8], [14, 6, 44, 6, 4, 2.6], [44, 6, 54, 26, 2.6, 1]];
    const ROOTS = [[10, 36, 34, 48, 7, 4], [34, 48, 60, 44, 4, 2], [60, 44, 70, 54, 2, 0.8], [6, 42, 20, 58, 6, 2], [34, 48, 44, 60, 3, 1]];
    return paint(`b${pose}${beat}`, 184, 142, (u, v, n) => {
      const a = Math.abs(u), side = u < 0 ? -1 : 1, off = side > 0 ? 3 : 0;
      // The heart, behind a split in the bark
      const split = Math.abs(u - Math.sin(v * 0.2) * 2), dy = Math.abs(v - 12);
      if (dy < 19 && split < eye * (1 - (dy / 19) ** 2)) {
        const d = Math.hypot(u, (v - 12) * 0.7);
        return hurt ? (d < 4 ? '#ffffff' : d < 7 ? '#ffe9a0' : '#ff9a5c') : d < 2.4 ? INK : d < 5 ? '#ff3d5e' : '#a3123f';
      }
      if (dy < 22 && split < eye * (1 - (dy / 22) ** 2) + 2) return hurt ? '#ffc24d' : '#ff5fa8';
      for (const [x, y, r] of [[-11, -8, 2.4], [12, -4, 2]]) if (oval(u, v, x, y, r, r * 0.6)) return hurt ? '#4f2745' : '#ff5f7d';
      // Thorn blossoms: dark red clusters edged with hot pink
      for (const [x, y, r] of [[34, -44, 10], [60, -44, 12], [78, -16, 8], [46, -62, 9], [22, -58, 11], [58, 0, 7], [54, 26, 6], [6, -52, 11], [44, -30, 8]]) {
        const X = (x + (off ? 2 : 0)) * side, Y = y + (off ? -2 : 0) + sway * (x > 50 ? 1.5 : 0.5), d = Math.hypot(u - X, (v - Y) * 1.15), spike = r * (0.7 + 0.42 * Math.abs(Math.sin(Math.atan2(v - Y, u - X) * 3.5 + x)));
        if (d < spike) return d < r * 0.2 ? '#ffe0ec' : d > spike - 1.8 ? '#ff5f9d' : pick(u - X + v - Y, n, ['#d6245a', '#96194c', '#5a1038'], r * 0.7);
      }
      for (const [x, y, c, d, w, e] of BOUGHS) if (limb(a, v, x, y + off, c, d + off + sway * (c > 50 ? 1.5 : 0), w, e)) return pick(v - y + (u * side - x) * -0.2, n, BARK, w * 0.9);
      // Thorns on the boughs
      for (const [x, y, c, d] of [[48, -40, 50, -49], [70, -28, 78, -32], [40, -30, 36, -20], [30, 6, 32, -3], [50, 16, 58, 14]]) if (limb(a, v, x, y + off, c, d + off, 2, 0.4)) return '#ff5f9d';
      const wide = 15 + Math.max(0, v - 26) ** 1.5 * 0.16 + Math.max(0, -v - 6) * 0.32 + Math.sin(v * 0.3) * 1.4;
      if (v > -44 && v < 56 && a < wide) { const grain = Math.sin(u * 0.8 + Math.sin(v * 0.12) * 3); if (grain > 0.9) return '#1f0f24'; if (Math.abs(Math.sin(u * 0.32 + v * 0.13) * 8 + v * 0.3 - 8) < 0.7) return hurt ? '#ffc24d' : '#ff5f9d'; return pick(u + (n - 0.5) * 6, n, BARK, 9); }
      for (const [x, y, c, d, w, e] of ROOTS) if (limb(a, v, x, y, c, d, w, e)) return pick(v - y, n, BARK, w * 0.8);
      return null;
    }, look);
  }
  const sapling = (beat, wind, look) => paint(`s${beat}${wind}`, 40, 44, (u, v, n) => {
    const s = [0, 1, 0, -1][beat], r = 9 + wind * 1.4, d = Math.hypot(u - s, v + 7), spike = r * (0.72 + 0.4 * Math.abs(Math.sin(Math.atan2(v + 7, u - s) * 3.5)));
    for (const x of [-2.8, 2.8]) if (oval(u - s, v, x, -7, 1.5, wind ? 2.2 : 1.6)) return wind ? '#ffffff' : '#ffe27a';
    if (d < spike) return d > spike - 1.6 ? '#ff5f9d' : pick(u + v + 7, n, ['#d6245a', '#96194c', '#5a1038'], 6);
    if (limb(u, v, s, 0, 0, 14, 2.4, 3.4)) return n > 0.6 ? '#8a4a66' : '#4f2745';
    for (const q of [-1, 1]) if (limb(u, v, 0, 13, q * 9, 17, 2.6, 0.8) || limb(u, v, 0, 6, q * 8, 2 + s * q, 1.5, 0.5)) return '#321833';
    return null;
  }, look);

  // A clock face with an eye, ringed with gears. Its hands are drawn separately, because they turn.
  function chronarch(pose, beat, phase, look) {
    const hurt = pose === 'hurt', GOLD = ['#fff0c0', '#e0b04a', '#a8742c', '#6a4420'], turn = beat * 0.2;
    return paint(`c${pose}${beat}${phase}`, 112, 112, (u, v, n) => {
      const d = Math.hypot(u, v), a = Math.atan2(v, u);
      if (d < 36) {
        const e = Math.hypot(u, v * (hurt ? 3 : pose === 'strike' ? 1 : 1.35));
        if (e < 11) return hurt ? (e < 9 ? '#6a4420' : '#fff0c0') : Math.abs(u) < 1.8 && e < 9 ? INK : e < 9 ? ['#5fd6ff', '#ffb03f', '#ff5f7d'][phase] : '#ffffff';
        if (e < 13) return '#6a4420';
        const h = ((a + Math.PI / 2) / (Math.PI / 6) + 12.5) % 1 - 0.5, big = Math.round((a + Math.PI / 2) / (Math.PI / 6) + 12) % 3 === 0;
        if (d > (big ? 25 : 28) && d < 33 && Math.abs(h) * d * 0.52 < (big ? 1.8 : 1)) return big ? '#c33f5c' : '#3a2f4a';
        if (d > 34.6) return '#a8742c';
        return n > 0.93 ? '#d9c9a8' : pick(u + v, n, ['#fffbf0', '#f4ead2', '#dccfb2'], 22);
      }
      if (d < 41) return (Math.abs(d - 38.4) < 0.7) ? '#6a4420' : pick(u + v, n, GOLD, 22);
      const teeth = Math.cos((a + turn) * 16) > 0;
      if (d < (teeth ? 47 : 43)) return pick(u + v, n, GOLD.slice(1), 26);
      // Crown and wings of smaller gears
      for (const [x, y, r] of [[0, -49, 6], [-46, 26, 9], [46, 26, 9]]) { const q = Math.hypot(u - x, v - y), t = Math.cos((Math.atan2(v - y, u - x) - turn * 2.4) * 8) > 0 ? r : r - 2; if (q < t && q > 2) return pick(u - x + v - y, n, GOLD, 5); }
      return null;
    }, look);
  }
  return { pyraxis, hand, foot, malakar, blight, sapling, chronarch };
})();
