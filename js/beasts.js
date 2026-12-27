// How every creature is drawn and animated. Each one is a colour for a point (u, v), measured from its centre.
// s says what it is doing:
//   walk 0 to 3    step of its walk          breath 0 or 1   breathing while it stands
//   wind 0 to 3    how far into a wind-up    hit             true just after it strikes
//   down           stunned or resting        look -1, 0, 1   facing up, level or down
//   lit            for Lantern Imps          glow            flickers while winding up
globalThis.BeastArt = ({ noise, oval, INK }) => {
  // A limb from one point to another, w wide at the start and e at the end
  const limb = (u, v, a, b, c, d, w, e = w) => {
    const x = c - a, y = d - b, t = Math.max(0, Math.min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y || 1)));
    return Math.hypot(u - a - x * t, v - b - y * t) < w + (e - w) * t;
  };
  const grain = (u, v, k) => noise(Math.round(u) + 40 + k, Math.round(v) + 40 + k);
  // Light comes from the top left. Pixels near the edge of a shade are mixed, which gives a bit of texture.
  const shade = (l, n, cols, step) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor((l + (n - 0.5) * step * 0.7) / step + cols.length / 2)))];
  // Where a pair of feet are: how far forward, and how high off the ground
  const FORWARD = [2, 0, -2, 0], LIFT = [0, 0, 0, 2];
  const foot = (s, side) => { const at = (s.walk + (side > 0 ? 2 : 0)) % 4; return [FORWARD[at], LIFT[at]]; };
  const bob = s => (s.walk % 2 ? -1 : 0) + (s.breath ? 0.6 : 0);

  return {
    // An imp who carries a lantern nearly as big as it is
    wickling(u, v, s) {
      const lit = s.lit, b = bob(s), arms = [0, -2, -5, -7][s.wind], open = s.hit ? 2 : 0;
      const n = grain(u, v, 3), y = v - b;
      // Horns, ears and face
      if (limb(u, y, -4, -12, -7, -17 - s.wind, 1.5, 0.6) || limb(u, y, 4, -12, 7, -17 - s.wind, 1.5, 0.6)) return y < -15 ? '#ffe9c0' : '#c9763f';
      if (s.look >= 0) {
        for (const x of [-2.6, 3]) if (oval(u, y, x, -8 + s.look, 1.3, s.down ? 0.6 : 1.9)) return s.down ? INK : y < -8.4 + s.look ? '#ffffff' : lit ? '#ffe27a' : '#9fc3cf';
        if (Math.abs(u - 0.2) < 2 + open && Math.abs(y + 4.6 - s.look * 0.6) < 0.7 + open * 0.6) return open ? '#ffb03f' : INK;
      }
      if (limb(u, y, -5, -8, -10, -10 + (s.walk % 2), 2, 0.7) || limb(u, y, 5, -8, 10, -10 + (s.walk % 2), 2, 0.7)) return '#a3452f';
      if (oval(u, y, 0, -8.6, 6.6, 5.8)) return shade(u + y + 8.6, n, ['#f0815a', '#d9583f', '#a83b36'], 5);
      // The lantern, with a flame that leans as it walks
      const lx = 0, ly = 4 + b * 0.5 + (s.wind ? -s.wind : 0);
      if (oval(u, v, lx, ly - 7, 2, 1.2) && !oval(u, v, lx, ly - 7, 1, 0.5)) return '#8a6a3a';
      if (Math.abs(u - lx) < 4.6 && Math.abs(v - ly + 5) < 1) return '#d9b25f';
      if (Math.abs(u - lx) < 5.4 && Math.abs(v - ly - 5) < 1.2) return '#a87a35';
      if (Math.abs(u - lx) < 5.2 && Math.abs(v - ly) < 4.4) {
        if (Math.abs(Math.abs(u - lx) - 4.7) < 0.7) return '#d9b25f';
        if (!lit) return u + v < ly - 3 ? '#7d929b' : '#3c505c';
        const lean = [0.8, 0, -0.8, 0][s.walk] + (s.breath ? 0.5 : 0), f = Math.abs(u - lx - lean * (ly - v) * 0.25) / (1.4 + (v - ly + 4.4) * 0.28);
        return f < 0.55 ? '#fffbe0' : f < 1 ? '#ffe27a' : s.wind > 1 ? '#ffc24d' : '#ff9a3a';
      }
      // Arms either hold the lantern up or throw from it
      const throwing = s.hit ? 8 : 0;
      if (limb(u, v, -5, -3 + b, -7, 1 + arms * 0.6, 1.6, 1.4)) return '#c74f3b';
      if (limb(u, v, 5, -3 + b, 8 + throwing * 0.7, 1 + arms - throwing * 0.5, 1.6, 1.4)) return throwing && u > 11 && lit ? '#ffe27a' : '#c74f3b';
      for (const side of [-1, 1]) { const [f, up] = foot(s, side); if (limb(u, v, side * 2.6, 9, side * 2.8 + f * 0.6, 13 - up, 1.4, 1.7)) return '#8f2f33'; }
      if (limb(u, v, -4, 7, -11, 5 - s.walk % 2 * 2, 1.2, 0.7) || oval(u, v, -11.6, 4 - s.walk % 2 * 2, 1.6, 1.8)) return u < -10 && lit ? '#ffb03f' : '#a3452f';
      return null;
    },

    // A hill that got up. The mushrooms wobble, and both fists go over its head before a slam.
    mossmother(u, v, s) {
      const n = grain(u, v, 0), b = bob(s), up = [0, 6, 13, 16][s.wind], drop = s.hit ? 5 : 0, y = v - b - (s.wind > 1 ? -1.5 : 0) - drop * 0.5;
      const rock = (l, top = false) => top && n > 0.42 ? (n > 0.8 ? '#c9ee82' : '#7fae52') : shade(l, n, ['#a9b7a0', '#7f917f', '#5e7168', '#445650'], 6);
      // Fists, drawn in front of everything
      for (const side of [-1, 1]) {
        const [f] = foot(s, -side), fx = side * (s.wind > 1 ? 9 : 14.5), fy = s.hit ? 12 : 7 - up + (s.wind ? 0 : f * 0.7);
        if (oval(u, v, fx, fy, 5, 4.8)) { if (Math.abs((u - fx) % 2.6) < 0.5 && v > fy + 1) return '#445650'; return rock((u - fx) + (v - fy), v < fy - 2); }
        if (limb(u, v, side * 11, -3 + b, fx, fy, 3.4, 3)) return n > 0.55 ? '#7fae52' : '#5e7168';
      }
      // Face
      if (s.look >= 0) {
        const fy = y - s.look * 1.2;
        for (const x of [-3.6, 3.6]) if (oval(u, fy, x, -4, 1.7, s.down ? 0.7 : 1.5)) return s.down ? INK : s.wind ? '#ffd66b' : Math.abs(u - x) < 0.8 ? '#eafff0' : '#8ff0b0';
        if (Math.abs(fy + 6.4 + Math.abs(u) * -0.12) < 1 && Math.abs(u) < 7) return '#445650';
        if (Math.abs(u) < 3.6 && Math.abs(fy - 0.2) < (s.hit || s.wind > 1 ? 1.7 : 0.7)) return INK;
      }
      // Mushrooms and a sapling on its back
      const sway = [0.8, 0, -0.8, 0][s.walk];
      for (const [x, top, r, col, dark] of [[-6.5, -15, 4.6, '#f0657e', '#b93654'], [6, -16.4, 3.4, '#f0a35e', '#b9683a']]) {
        const cx = x + sway, cy = top + b;
        if (oval(u, v, cx, cy, r, r * 0.62) && v < cy + 1.2) return n > 0.8 ? '#fff0e6' : v < cy - 0.6 ? col : dark;
        if (Math.abs(u - x) < 1.2 && v > cy && v < cy + 6) return '#f4ead2';
      }
      if (limb(u, v, 0, -11 + b, 0.5 + sway, -18 + b, 0.7) ) return '#8a5638';
      if (oval(u, v, -1.4 + sway, -19 + b, 1.9, 1.2) || oval(u, v, 2.4 + sway, -18.4 + b, 1.9, 1.2)) return '#a9e36b';
      // Body: boulders with moss growing down from the top
      if (oval(u, y, 0, -2.4, 11.6, 9.4)) { if (y < -5.6 + Math.sin(u * 1.1) * 1.7) return n > 0.78 ? '#c9ee82' : u + y < -11 ? '#8fc45c' : '#5f9149'; if (Math.abs(Math.sin(u * 0.55 + y * 0.35) * 5 - y * 0.8 + 3) < 0.55) return '#445650'; return rock(u + y); }
      if (oval(u, y, 0, 6, 9.6, 5)) return n > 0.7 ? '#5f9149' : rock(u + y - 2);
      for (const side of [-1, 1]) { const [f, lift] = foot(s, side); if (oval(u, v, side * 5.4 + f * 0.6, 13 - lift, 4, 3)) return rock(u * side + v - 12, v < 12 - lift); }
      return null;
    },

    // A bird in riveted armour. Its wings beat when it runs and open wide before it strikes.
    magpie(u, v, s) {
      const b = bob(s), n = grain(u, v, 9), wide = [0, 3, 7, 9][s.wind], jab = s.hit ? 6 : 0, y = v - b;
      const hx = 3 + jab * 0.7, hy = -10 + s.look * 0.8 - (s.wind > 1 ? 1.5 : 0) + b;
      // Eye, beak and crest
      if (s.look >= 0 || true) {
        if (oval(u, v, hx + 1.6, hy, 1.6, s.down ? 0.6 : 1.5)) return s.down ? INK : s.wind ? '#ff7d6b' : '#ffe27a';
      }
      if (u > hx + 3.4 && u < hx + 11 && Math.abs(v - hy - 1.4) < 2.7 - (u - hx - 3.4) * 0.34) return v < hy + 1.2 ? '#e8eef5' : '#8b93a3';
      if (s.wind > 1 && u > hx + 3 && u < hx + 9 && Math.abs(v - hy - 4.4) < 1.6 - (u - hx - 3) * 0.24) return '#8b93a3';
      for (let i = 0; i < 3; i++) if (limb(u, v, hx - 3, hy - 3 + i * 1.6, hx - 9 - i, hy - 7 + i * 3 + (s.walk % 2), 1.4, 0.4)) return i % 2 ? '#4fa3a0' : '#2f3b58';
      if (oval(u, v, hx, hy, 5.2, 4.8)) return v < hy - 2 ? '#6c7fb0' : shade(u - hx + v - hy, n, ['#4c5c80', '#2f3b58', '#1f2740'], 4);
      // Near wing: a plate of iron with long feathers under it
      const flap = s.wind ? -wide : [0, -2, 0, 1][s.walk], w = u + 1;
      const root = -2 + b;
      for (let i = 0; i < 5; i++) {
        const tipx = -9 - i * 1.4 - wide * 0.5 + jab, tipy = root + 8 + flap * 1.6 - i * 2.6 + (s.down ? 5 : 0);
        if (limb(u, v, -2, root + 1, tipx, tipy, 2.4, 0.9)) { const t = Math.hypot(u + 2, v - root - 1); return t < 5 ? (n > 0.8 ? '#dfe7ee' : '#a9b4bd') : t < 5.9 ? '#5b6675' : i % 2 ? '#4fa3a0' : t > 11 ? '#8fe0d8' : '#2c6470'; }
      }
      if (s.wind || s.hit) for (let i = 0; i < 4; i++) if (limb(u, v, 5, root + 1, 11 + i * 1.6 + jab * 0.6, root + 5 + flap * 1.5 - i * 2.6, 2.2, 0.8)) return i % 2 ? '#2c6470' : '#1f3b52';
      // Body
      if (oval(u, y, 3.4, 2.4, 4.4, 5.4)) return Math.floor(y * 0.6 + 20) % 2 ? '#dfe7ee' : '#a9b4bd';
      if (Math.abs(u + 1) < 0.8 && Math.abs(y - 3) < 0.8) return '#f7d86c';
      if (oval(u, y, 0, 1.4, 7.6, 8)) return shade(u + y, n, ['#4c5c80', '#2f3b58', '#1f2740'], 6);
      for (let i = 0; i < 3; i++) if (limb(u, v, -5, 5 + b, -15 - i, 7 + i * 2.6 + b - (s.walk % 2), 2, 0.8)) return i % 2 ? '#4fa3a0' : '#2c6470';
      for (const side of [-1, 1]) { const [f, up] = foot(s, side), x = side * 3 + f, fy = 15 - up; if (limb(u, v, side * 2.4, 8 + b, x, fy, 1.3, 1)) return '#c79a4a'; if (v > fy - 1 && v < fy + 1.2 && u > x - 2 && u < x + 4.4) return '#e0b560'; }
      return null;
    },

    // A masked dancer frozen in ice, in a torn party coat. It floats, and the ice spreads down its arms as it reaches.
    stillwight(u, v, s) {
      const n = grain(u, v, 90), b = [0, -1, -2, -1][s.walk] + (s.breath ? 0.5 : 0), y = v - b, reach = [0, 1, 3, 4][s.wind] + (s.hit ? 6 : 0), sway = [1.5, 0, -1.5, 0][s.walk];
      if (oval(u, y, 2, -19.4, 1.7, 1.7)) return '#ffffff';
      if (y > -19 && y < -11 && Math.abs(u - 1.4 - (y + 11) * -0.08) < (y + 19) * 0.6) return Math.floor((y + u * 0.6 + 40) / 2) % 2 ? '#e8476f' : '#f7d86c';
      // Paper mask, cracked down one side, with a cold light behind it
      if (s.look >= 0) {
        const f = y - s.look * 0.8;
        for (const x of [-1.6, 3.6]) if (oval(u, f, x, -7, 1.4, s.down ? 0.6 : 1.9)) return s.wind || s.hit ? (Math.abs(u - x) < 0.7 ? '#ffffff' : '#e8476f') : Math.abs(u - x) < 0.8 && f < -6.6 ? '#9df3ff' : '#1d3a66';
        if (Math.abs(u - 1) < 2.8 && Math.abs(f + 3.2 + (u - 1) ** 2 * 0.13) < 0.6) return '#c33f5c';
        if (Math.abs(u - 4.6 - Math.sin(f) * 0.8) < 0.45 && f < -7 || oval(u, f, -3, -4.6, 1, 0.7)) return u > 2 ? '#8fb2e3' : '#ffb8d2';
      }
      if (oval(u, y, 1, -6.6, 5.6, 5.4)) return u + y < -8 ? '#ffffff' : u + y < -2 ? '#e6eefa' : '#bccfe8';
      // Arms of ice, reaching
      for (const [x, lag] of [[5, 0], [-5, 1]]) {
        const tx = x > 0 ? 9 + reach : -8 + reach * 1.6, ty = 3 - reach * 0.7 + lag * 2;
        if (limb(u, y, x, 0, tx, ty, 2.2, 1.6)) return n > 0.75 ? '#ffffff' : u > x ? '#8fd0ff' : '#c33f5c';
        for (const g of [-1.6, 0, 1.6]) if (limb(u, y, tx, ty, tx + 3.6, ty + g - 0.6, 0.9, 0.4)) return '#e6f7ff';
      }
      if (y > -2 && y < 1 && Math.abs(u) < 6) return n > 0.6 ? '#ffffff' : '#ffd6e2';
      for (let i = 0; i < 2; i++) if (limb(u, y, -3, -0.4, -13 - i * 2, 1 + i * 3 + sway, 1.6, 1)) return Math.floor(u / 3) % 2 ? '#e8476f' : '#f7f0dc';
      // Coat, fading into mist and icicles
      const wide = 5 + (y > 0 ? y * 0.28 : 0), hem = 13 - (Math.floor(u + 30 + sway) % 4) * 1.5;
      if (y >= 0 && y < hem && Math.abs(u - sway * y * 0.06) < wide) {
        if (Math.abs(u - 0.6) < 0.7 && Math.floor(y) % 3 === 0) return '#f7d86c';
        return y > 8 ? (n > 0.5 ? '#d6f1ff' : '#8fd0ff') : shade(u + y - 5, n, ['#6d7fd6', '#4a59ad', '#353f86'], 5);
      }
      if (y > 14 && y < 18 && n > 0.7 && Math.abs(u) < 7) return '#d6f1ff';
      return null;
    },

    // A hooded collector with a scale in one hand and a coin for an eye
    tollkeeper(u, v, s) {
      const n = grain(u, v, 17), b = bob(s), y = v - b, up = [0, -4, -8, -9][s.wind], tip = [1, 0, -1, 0][s.walk], fling = s.hit ? 7 : 0;
      if (s.look >= 0) {
        const ey = -8 + s.look * 0.8;
        if (oval(u, y, 1.6, ey, 2.7, s.down ? 1 : 2.7)) return Math.hypot(u - 1.6, y - ey) < 0.9 ? '#b9842c' : u + y < ey - 0.4 ? '#fff6c9' : '#f7d86c';
        if (oval(u, y, 1.2, ey + 0.4, 4.8, 4.6)) return y > ey + 3.6 && Math.floor(u) % 2 ? '#4b3b82' : INK;
      }
      if (limb(u, y, -3, -13, -8, -17 + tip, 2.6, 0.7)) return '#6c57ad';
      if (oval(u, y, 0, -8.6, 7.4, 7.6) && y < -2) return Math.abs(Math.hypot(u / 7.4, (y + 8.6) / 7.6) - 0.86) < 0.07 ? '#f7d86c' : shade(u + y + 8, n, ['#9a86d8', '#6c57ad', '#4b3b82'], 5);
      // Scales swing as it walks
      const sx = 12, sy = 2 + up, tilt = tip * 1.6 + (s.wind ? 2 : 0);
      if (Math.abs(u - sx) < 0.8 && v > sy - 9 && v < sy + 2) return '#f7d86c';
      if (oval(u, v, sx, sy - 10, 1.5, 1.5)) return '#fff6c9';
      if (Math.abs(v - sy + 8 - (u - sx) * tilt * 0.12) < 0.7 && Math.abs(u - sx) < 6.4) return '#f7d86c';
      for (const side of [-1, 1]) {
        const px = sx + side * 5.8, py = sy - 2 + side * tilt * 0.8;
        if (Math.abs(u - px) < 0.4 && v > sy - 8 && v < py) return '#b9842c';
        if (oval(u, v, px, py, 2.8, 1.6) && v > py - 0.6) return '#d9a93f';
        if (side < 0 && oval(u, v, px, py - 1.4, 1.6, 1.2)) return '#ffe9a0';
      }
      if (limb(u, v, 5, 0 + b, 11, 3 + up, 2.3, 1.7)) return u > 9.4 ? '#8fd6c4' : '#5d4a9c';
      if (limb(u, v, -5, 1 + b, -9 + fling * 2.4, 5 - fling, 2.3, 1.7)) return Math.abs(u - (-9 + fling * 2.4)) < 1.8 ? '#8fd6c4' : '#5d4a9c';
      // Robe with a money belt
      if (Math.abs(y - 4) < 1.2 && Math.abs(u) < 6.6) return Math.floor(u + 20) % 3 ? '#8a5638' : '#f7d86c';
      if (oval(u, y, -5, 7, 2.6, 2.8)) return n > 0.6 ? '#b9763f' : '#8a5638';
      if (Math.abs(u - 0.6) < 1.1 && y > -2 && y < 12) return '#f7d86c';
      if (y >= -4 && v < 15 - (Math.floor(u + 24 + s.walk) % 4) * 1.3 && Math.abs(u) < 5.6 + (y + 4) * 0.3) return shade(u + y * 0.4 - 2, n, ['#8571c6', '#5d4a9c', '#43346f'], 4.4);
      return null;
    },

    // A lizard with a pair of ears like gramophone horns, which open wide to play a sound back
    echolisk(u, v, s) {
      const n = grain(u, v, 31), b = bob(s), y = v - b, open = [0, 0.8, 1.8, 2.4][s.wind] + (s.hit ? 2.6 : 0), swish = [2, 0, -2, 0][s.walk];
      for (const side of [-1, 1]) {
        const a = u * side - 10 - open * 0.5, h = y + 9 + open * 0.4;
        if (oval(a, h, 0, 0, 5.6 + open, 6.6 + open)) {
          const d = Math.hypot(a - 0.6, h);
          if (d < 1.9) return INK;
          if (Math.abs(Math.hypot(a / (5.6 + open), h / (6.6 + open)) - 0.93) < 0.08) return '#ffe9a0';
          return Math.floor(d * 0.75 - (s.wind || s.hit ? s.walk + s.wind : 0)) % 2 ? '#e58b5c' : '#ffc98a';
        }
      }
      if (s.look >= 0) {
        const e = y - s.look;
        for (const x of [-3, 3]) if (oval(u, e, x, -5, 1.6, s.down ? 0.7 : 2.1)) return s.down ? INK : Math.abs(u - x) < 0.6 ? INK : '#c9ee82';
        if (Math.abs(u) < 3 + open * 0.6 && Math.abs(e - 0.4) < 0.6 + open * 0.7) return open ? (e > 0.8 ? '#ff8fa3' : '#5b1f3f') : INK;
        if (oval(u, e, 0, -1.6, 0.9, 0.5)) return INK;
      }
      for (let i = 0; i < 3; i++) if (Math.abs(u - (i - 1) * 2.6) < (y + 13 - (i === 1 ? 0 : -1)) * 0.28 && y > -13 && y < -7) return '#e58b5c';
      if (oval(u, y, 0, -3, 6.8, 6)) return shade(u + y + 3, n, ['#a79df0', '#7d72cf', '#5a4fa6'], 5);
      if (oval(u, y, 0, 6, 3.8, 5)) return Math.floor(y + 40) % 3 ? '#ffd9a0' : '#e5b478';
      if (oval(u, y, 0, 6, 7, 6.4)) return n > 0.86 ? '#a79df0' : u < -1 ? '#6a5fb8' : '#50468f';
      for (const side of [-1, 1]) if (limb(u, v, side * 6, 3 + b, side * (9 - open * 0.4), 7 - open + (s.walk % 2) * side, 1.7, 1.3)) return '#6a5fb8';
      if (limb(u, v, 5, 9 + b, 12, 11, 2.6, 1.9) || limb(u, v, 12, 11, 17, 7 + swish, 1.9, 0.8)) return Math.floor(u) % 3 ? '#50468f' : '#7d72cf';
      for (const side of [-1, 1]) { const [f, up] = foot(s, side); if (oval(u, v, side * 4.8 + f * 0.7, 14 - up, 3, 2)) return Math.floor(u * 1.2) % 3 ? '#50468f' : '#ffd9a0'; }
      return null;
    },

    // A drake with a belly like a cloud. Its wings beat in four strokes and fold for the dive.
    skywyrm(u, v, s) {
      const n = grain(u, v, 53), beat = s.down ? 6 : s.dive ? -9 : s.wind ? [-3, -5, -8, -9][s.wind] : [-6, -1, 5, 1][s.walk], b = s.down ? 2 : [1.4, 0, -1.4, 0][s.walk], y = v - b, w = Math.abs(u) - 4;
      if (s.look >= 0) {
        const e = y - s.look * 0.8;
        for (const x of [-2.7, 2.7]) if (oval(u, e, x, -9, 1.2, s.down ? 0.6 : 1.8)) return s.down ? INK : Math.abs(u) > Math.abs(x) + 0.2 ? INK : '#fff3a8';
        if (oval(u, e, 0, -5, 3.4, 2.4)) return Math.abs(Math.abs(u) - 1.2) < 0.5 && e < -5 ? INK : s.wind && e > -4.6 ? '#c33f5c' : '#fff3d6';
      }
      for (const side of [-1, 1]) if (limb(u * side, y, 3.4, -12, 7, -18, 1.6, 0.6)) return y < -16 ? '#fff6c9' : '#f7d86c';
      if (oval(u, y, 0, -8.4, 6, 5.4)) return shade(u + y + 8, n, ['#b5ecf7', '#6fc2e0', '#3f8fb8'], 5);
      if (oval(u, y, 0, 3.6, 4, 6.4)) return Math.floor(y + 30) % 3 ? '#ffffff' : '#d5f4fb';
      if (oval(u, y, 0, 3, 6.4, 8.4)) return n > 0.88 ? '#b5ecf7' : u < -2 ? '#5fb4d6' : '#3f8fb8';
      // Wings: a bone along the top, and skin stretched between three fingers
      const reach = s.dive ? 9 : 17;
      if (w > -1 && w < reach) {
        const k = w / reach, top = -3 + beat * k + Math.sin(k * 3.1) * -3 + b, deep = (s.dive ? 13 : 9.5) * (1 - k * 0.55) * (0.8 + 0.2 * Math.abs(Math.cos(k * 9.4)));
        if (v > top - 1.6 && v < top + deep) return v < top + 0.6 ? '#2f7399' : Math.abs((k * 3) % 1 - 0.5) > 0.42 ? '#5fb4d6' : v > top + deep - 1.8 ? '#ffffff' : k < 0.5 ? '#c7eef8' : '#a5dff0';
      }
      const bend = Math.sin(y * 0.5 + s.walk * 1.57) * 2.4;
      if (y > 9 && y < 21 && Math.abs(u - bend) < 2.8 - (y - 9) * 0.2) return Math.floor(y) % 3 ? '#3f8fb8' : '#6fc2e0';
      if (oval(u, y, bend, 20.4, 2.6, 1.7)) return '#f7d86c';
      for (const side of [-1, 1]) if (oval(u, y, side * 4, 11, 1.7, 2)) return y > 11.6 ? '#fff6c9' : '#2f7399';
      return null;
    },

    // A fox made of folded glass. Light runs along its edges, and its tail splits in two before it throws.
    parallax(u, v, s) {
      const b = bob(s), y = v - b, sheen = (u - y + s.walk * 5 + 60) % 20 < 2.4, wag = [2, 0, -2, 0][s.walk], glow = s.wind || s.hit;
      const face = Math.abs(u - 0.6) + Math.abs(y + 6) * 0.9;
      if (s.look >= 0) {
        const e = y - s.look;
        for (const x of [-2.6, 3.8]) if (Math.abs(u - x) + Math.abs(e + 6.2) * (s.down ? 2.4 : 0.8) < 1.9) return glow ? '#ffffff' : Math.abs(u - x) < 0.7 ? INK : '#ffe27a';
        if (oval(u, e, 0.6, -0.8, 1.3, 1)) return INK;
      }
      if (y < -9 && y > -21 && Math.abs(Math.abs(u - 0.6) - 5.4) < (y + 20.4) * 0.36) return Math.abs(u - 0.6) < 5.4 ? '#ff9fdc' : y < -16 ? '#ffffff' : '#b795f0';
      if (face < 9.6 && y < 2) return sheen ? '#ffffff' : u < 0 ? (y < -7 ? '#e8fbff' : '#bdf3ff') : y < -7 ? '#8fd9f2' : y > -3 ? '#ffd9f3' : '#d9c2ff';
      // A ruff of shards
      if (y > 0 && y < 6 && Math.abs(u) < 5.4 - Math.abs((u * 1.3 + 40) % 3 - 1.5) - (y - 2) * 0.3) return '#ffffff';
      if (Math.abs(u) + Math.abs(y - 7) * 0.8 < 8) return sheen ? '#ffffff' : u + y < 5 ? '#8fd9f2' : u > 2 ? '#7f6fd0' : '#b795f0';
      for (const [i, lift] of (glow ? [[0, 4], [1, -5]] : [[0, 0]])) {
        const bx = -4, by = 7, mx = -13, my = 5 - lift + wag * 0.5, tx = -15, ty = -6 - lift + wag;
        if (limb(u, y, bx, by, mx, my, 2, 3.6)) return sheen ? '#ffffff' : u < -10 ? '#ff9fdc' : '#b795f0';
        if (limb(u, y, mx, my, tx, ty, 3.6, 0.6)) return y < -1 - lift ? '#ffffff' : u < mx ? '#ffd9f3' : '#ff9fdc';
      }
      for (const [side, x] of [[-1, -4.4], [1, 4.4], [1, -2], [-1, 2]]) { const [f, up] = foot(s, side); if (limb(u, v, x, 10 + b, x + f, 15.4 - up, 1.5, 1)) return v > 14 - up ? '#ffffff' : '#6f8fd0'; }
      return null;
    }
  };
};
