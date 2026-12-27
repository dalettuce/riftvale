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
    },

    // A warty toad with a glowing throat. It squashes down before a leap and stretches out in the air.
    toad(u, v, s) {
      const n = grain(u, v, 71), air = s.air, squat = s.wind ? s.wind * 1.1 : 0, y = v - squat - (s.breath ? 0.5 : 0) + (air ? 3 : 0), throat = s.wind > 1 || s.hit ? 2 : s.breath;
      for (const side of [-1, 1]) {
        const a = u * side;
        if (s.look >= 0 && oval(a, y, 5.4, -7.6 + s.look * 0.6, 2, s.down ? 0.7 : 2)) return s.down ? INK : Math.abs(a - 5.4) < 1.5 && Math.abs(y + 7.6 - s.look * 0.6) < 0.7 ? INK : '#ffd23f';
        if (oval(a, y, 5.4, -7, 3.6, 3.6)) return n > 0.8 ? '#d6a5f0' : y < -8.6 ? '#a86ad0' : '#7f45ad';
      }
      if (s.look >= 0 && Math.abs(y + 0.4 - s.look + Math.abs(u) * -0.12) < 0.7 && Math.abs(u) < 8) return INK;
      if (oval(u, y, 0, 3.4, 6.6 + throat, 4 + throat)) return s.wind > 1 ? (n > 0.5 ? '#e8ff8a' : '#b7e04a') : n > 0.8 ? '#e8ff8a' : '#cfe07a';
      if (oval(u, y, 0, 0.6, 12.4, 8.4 - squat * 0.4)) {
        for (const [a, b, r] of [[-7, -3, 1.7], [-2, -5, 1.3], [3, -4.4, 1.6], [8, -2, 1.4], [-9.6, 1, 1.2], [9.6, 2, 1.2]]) if (oval(u, y, a, b, r, r)) return '#b7e04a';
        return shade(u + y, n, ['#a86ad0', '#7f45ad', '#5a2f86'], 7);
      }
      for (const side of [-1, 1]) {
        const a = u * side, [f, up] = foot(s, side);
        if (air ? limb(a, v, 8, 4, 14, 15, 3, 1.8) : oval(a, v, 10.4, 8 + squat * 0.3, 4.4, 4.8)) return n > 0.75 ? '#a86ad0' : '#5a2f86';
        if (air ? oval(a, v, 14.6, 16, 3.4, 1.6) : oval(a, v, 11 + f * 0.4, 13 - up, 4.4, 1.8)) return Math.floor(a) % 2 ? '#b7e04a' : '#7f45ad';
        if (limb(a, v, 5, 7, 6 + f * 0.5, 12 - up - (air ? 4 : 0), 1.9, 1.7)) return '#7f45ad';
      }
      return null;
    },

    // A mushroom with little legs, a cross face and a fuse of a stalk. It swells until its spots glow.
    shroom(u, v, s) {
      const n = grain(u, v, 83), big = 1 + s.wind * 0.13 - (s.hit || s.down ? 0.22 : 0), hot = s.wind > 1, b = bob(s), y = v - b, sag = s.down ? 2 : 0;
      const cx = u / big, cy = (y + 5 - sag) / big;
      if (cy < 2.4 && oval(cx, cy, 0, 1.6, 13, 11.6)) {
        for (const [a, d, r] of [[-7, -2.4, 2.4], [0, -5.6, 2.8], [7, -2, 2.2], [-2.4, 0.2, 1.4], [3.6, 0, 1.6]]) if (oval(cx, cy, a, d, r, r * 0.85)) return hot ? '#ffffff' : n > 0.8 ? '#ffffff' : '#ffe9c0';
        if (cy > 1) return hot ? '#ffd23f' : '#a83246';
        return hot ? (n > 0.5 ? '#ffb03f' : '#ff7a3a') : shade(cx + cy + 3, n, ['#ff8f6a', '#e8543a', '#b9333f'], 7);
      }
      if (cy >= 2.4 && cy < 4 && Math.abs(cx) < 10 - (cy - 2.4) * 2.4) return Math.floor(cx + 40) % 2 ? '#e5c79a' : '#c9a273';
      if (s.look >= 0) {
        const e = y - s.look * 0.6 - sag;
        for (const x of [-2.6, 2.8]) {
          if (oval(u, e, x, 3.2, 1.1, s.down ? 0.5 : 1.7)) return INK;
          if (!s.down && Math.abs(e - 0.9 - (x < 0 ? u - x : x - u) * 0.4) < 0.6 && Math.abs(u - x) < 2) return '#8a5638';
        }
        if (oval(u, e, 0.2, 6.4, hot ? 1.8 : 1.4, hot ? 1.6 : 0.6)) return hot ? '#8f2f33' : INK;
        if (oval(u, e, -5, 5.4, 1.3, 0.8) || oval(u, e, 5, 5.4, 1.3, 0.8)) return '#ffb0a0';
      }
      if (oval(u, y, 0, 5, 6.6 * (1 + s.wind * 0.05), 6.6)) return u < -3 ? '#fff6e0' : n > 0.85 ? '#d9bd8a' : u < 3.4 ? '#f7e6c0' : '#d9bd8a';
      for (const side of [-1, 1]) {
        const [f, up] = foot(s, side);
        if (limb(u, v, side * 6, 5 + b, side * 9, (hot ? 1 : 7) + b, 1.5, 1.3)) return '#e5c79a';
        if (oval(u, v, side * 3 + f, 13.4 - up, 2.8, 1.9)) return '#b98a5a';
      }
      return null;
    },

    // A knight of brass and blue steel, with a shield, a sabre and a key that turns in its back
    cog(u, v, s) {
      const n = grain(u, v, 97), b = bob(s) + (s.down ? 2 : 0), y = v - b, arm = [0, -5, -9, -11][s.wind], cut = s.hit || s.charge, turn = s.walk;
      const brass = l => shade(l, n, ['#ffe9a0', '#d9a93f', '#96682c'], 5), steel = l => shade(l, n, ['#a9c0dc', '#5f7ba6', '#3b4f78'], 5);
      // Helmet with a glowing slit and a plume
      if (s.look >= 0 && Math.abs(y + 8 - s.look * 0.7) < 1.1 && u > -3 && u < 6) return s.down ? '#3a2a33' : s.wind || cut ? '#ff7d6b' : '#8ff5ff';
      if (s.look >= 0 && y > -6.4 && y < -3 && u > 1 && u < 5 && Math.floor(u) % 2) return INK;
      for (let i = 0; i < 3; i++) if (limb(u, y, 0, -13, -6 - i * 2, -17 + i * 2.6 + (turn % 2), 1.7, 0.8)) return i % 2 ? '#ff7d9b' : '#d8325f';
      if (Math.abs(u - 1) < 0.9 && y < -9 && y > -14) return '#ffe9a0';
      if (oval(u, y, 1, -8, 5.8, 5.6)) return steel(u + y + 7);
      if (Math.abs(y + 2.4) < 1 && Math.abs(u - 0.6) < 4.8) return brass(u);
      // The shield, held in front
      if (!s.broken && !s.down) {
        const sx = s.wind ? 4 : 8, sy = 3 + b;
        if (oval(u, v, sx, sy, 6, 7.4)) { const d = Math.hypot((u - sx) / 6, (v - sy) / 7.4); return d > 0.82 ? '#ffe9a0' : d < 0.3 ? '#8ff5ff' : Math.abs(Math.atan2(v - sy, u - sx) * 4 / Math.PI % 1) < 0.24 ? '#3b4f78' : steel(u - sx + v - sy); }
      }
      // The sabre goes up behind its head, then comes down in front
      const hx = cut ? 13 : -6, hy = cut ? 4 : 3 + arm * 0.7, tx = cut ? 21 : s.wind ? -13 : -9, ty = cut ? 9 : s.wind ? -14 : -9;
      if (limb(u, v, hx, hy + b, tx, ty + b, 1.5, 0.7)) return n > 0.6 ? '#ffffff' : '#dfe7ee';
      if (oval(u, v, hx, hy + b, 2.6, 2.4)) return brass(u - hx);
      if (limb(u, v, cut ? 5 : -5, b, hx, hy + b, 2, 1.8)) return steel(u);
      // The winding key
      const kx = -12, wide = [4.4, 3, 1, 3][turn];
      if (Math.abs(y - 1.4) < 1 && u < -6 && u > -11) return '#96682c';
      for (const side of [-1, 1]) if (oval(u, y, kx, 1.4 + side * wide * 0.8, 2, Math.max(1, wide * 0.7)) && !oval(u, y, kx, 1.4 + side * wide * 0.8, 0.8, 0.8)) return '#ffe9a0';
      // Body with a window onto its gears
      if (oval(u, y, 0, 4, 3.4, 3.4)) { const a = Math.atan2(y - 4, u) + turn * 0.4; return Math.hypot(u, y - 4) < 1.1 ? '#ffe9a0' : Math.cos(a * 6) > 0 ? '#d9a93f' : '#4a2f2a'; }
      if (oval(u, y, 0, 3.4, 7.2, 7.4)) return y > 7 ? brass(u + 2) : steel(u + y - 3);
      for (const side of [-1, 1]) { const [f, up] = foot(s, side); if (limb(u, v, side * 3.4, 9 + b, side * 3.6 + f, 14 - up, 2, 1.8)) return v > 12.6 - up ? brass(u) : '#5f7ba6'; }
      return null;
    },

    // A flying lens with two rotors. The iris narrows as it takes aim.
    drone(u, v, s) {
      const n = grain(u, v, 113), b = [0, -0.7, 0, 0.7][s.walk] + (s.down ? 3 : 0), y = v - b, hot = s.wind > 1 || s.hit;
      const ex = 1.6, ey = 0.6 + s.look * 0.8;
      if (oval(u, y, ex, ey, 5.4, 5.4)) {
        const d = Math.hypot(u - ex, y - ey), iris = [2.6, 2.1, 1.5, 1.2][s.wind];
        if (s.down) return d > 4.2 ? '#d9e2ee' : Math.abs(u - ex) - Math.abs(y - ey) < 0.8 && Math.abs(u - ex) - Math.abs(y - ey) > -0.8 ? '#7d8aa0' : '#1f2433';
        return d > 4.3 ? '#ffffff' : d < iris * 0.5 ? '#ffffff' : d < iris ? (hot ? '#ff4a5e' : '#ff7d9b') : (Math.atan2(y - ey, u - ex) * 3 + s.walk + 20) % 2 < 0.5 ? '#3a4560' : '#1f2433';
      }
      if (oval(u, y, 0, 0, 8.6, 7.4)) return Math.abs(y + 4.6) < 0.7 ? '#ffd23f' : shade(u + y, n, ['#f4f7fb', '#b8c4d6', '#7d8aa0'], 5);
      for (const side of [-1, 1]) {
        const a = u * side;
        if (limb(a, y, 7, -3, 13, -7, 1.4, 1.2)) return '#7d8aa0';
        if (oval(a, y, 13.4, -8, 1.7, 2.4)) return hot ? '#ff4a5e' : '#ffd23f';
        if (Math.abs(y + 10.6) < 0.7 && Math.abs(a - 13.4) < (s.down ? 2 : [7, 5, 3, 5][(s.walk + (side > 0 ? 2 : 0)) % 4])) return '#dbe9f5';
        if (oval(a, y, 13.4, -10.6, 1.2, 1)) return '#3a4560';
        if (limb(a, y, 4, 6, 6, 11 + (s.walk % 2), 1.1, 0.8)) return '#7d8aa0';
      }
      if (limb(u, y, 0, 7, 0, 10, 2, 1.3)) return hot ? '#ffd23f' : '#3a4560';
      return null;
    },

    // A jellyfish full of night sky. Its bell opens as it pulls, and the stars inside spin.
    jelly(u, v, s) {
      const n = grain(u, v, 127), pulse = [0, 0.8, 1.4, 0.8][s.walk], open = s.wind * 1.1 + (s.hit ? 3 : 0), wide = 11 + pulse * 0.5 + open, y = v - (s.down ? 2 : 0) + pulse * 0.6;
      if (s.look >= 0) for (const x of [-3.4, 3.8]) { if (oval(u, y, x, -4 + s.look, 1.8, s.down ? 0.6 : 2.4)) return s.down ? '#cdb8ff' : s.wind ? '#ffffff' : Math.hypot(u - x + 0.6, y + 4.8 - s.look) < 0.9 ? '#ffffff' : '#ffe27a'; }
      if (y < 1 && oval(u, y, 0, 0.4, wide, 12)) {
        const rim = Math.hypot(u / wide, (y - 0.4) / 12);
        if (rim > 0.86) return u + y < -6 ? '#ffffff' : '#a78bff';
        const a = Math.atan2(y + 5, u) + s.walk * 0.5 + s.wind * 0.8, d = Math.hypot(u, y + 5);
        if (Math.abs(Math.sin(a * 1.5 + d * 0.5)) < (s.wind ? 0.3 : 0.14) && d > 2) return s.wind ? '#ff9fdc' : '#7a4fd0';
        if (noise(Math.round(u + s.walk) + 200, Math.round(y) + 200) > 0.93) return '#ffffff';
        return rim > 0.62 ? '#3d2a86' : '#1d1450';
      }
      if (y >= 1 && y < 3.4 && Math.abs(u) < wide - 0.6 && Math.sin(u * 1.5 + s.walk) * 1.2 + 2 > y - 1) return '#cdb8ff';
      for (let i = 0; i < 6; i++) {
        const root = (i - 2.5) * (3.4 + open * 0.2), wave = Math.sin(y * 0.5 + i * 1.4 + s.walk * 1.57) * (1.2 + y * 0.08), spread = (i - 2.5) * (s.wind ? 0.24 : 0.06) * y;
        if (y >= 1 && y < 13 + (i % 2) * 5 && Math.abs(u - root - wave - spread) < (i % 2 ? 0.8 : 1.5) - y * 0.02) return i % 2 ? '#ff9fdc' : y > 11 ? '#ffffff' : '#7a5fe0';
      }
      return null;
    }
  };
};
