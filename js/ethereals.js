// A drawing of its own for every ethereal. Swords, warhammers and bows are in art.js, everything newer is here.
// Each function is given a point and returns its colour, or nothing. In HELD, u runs from the grip to the tip and v runs across.
// In UPRIGHT, x runs right and y runs down, and both start from the middle of a 24 by 24 square.
globalThis.EtherealArt = ({ oval, noise, INK }) => {
  const ring = (u, v, cu, cv, r, w) => Math.abs(Math.hypot(u - cu, v - cv) - r) < w;
  const rect = (u, v, a, b, c, d) => u > a && u < b && v > c && v < d;
  const star = (u, v, cu, cv, r) => { const a = Math.abs(u - cu), b = Math.abs(v - cv); return a + b < r * 0.62 || a < 0.8 && b < r || b < 0.8 && a < r; };
  const grain = (u, v, k = 0) => noise(Math.round(u) + 40 + k, Math.round(v) + 40);
  const step = (n, size, k = 2) => ((Math.floor(n / size) % k) + k) % k;
  const grip = (u, v, col, dark, from = -12, to = -2) => Math.abs(v) < 1.2 && u > from && u < to ? (step(u, 1, 3) ? col : dark) : null;
  // Five points, one of them along u
  const five = (u, v, r) => Math.hypot(u, v) < r * (0.42 + 0.58 * Math.pow(Math.abs(Math.cos(Math.atan2(v, u) * 2.5)), 2.6));

  const HELD = {
    // ---------- Daggers ----------
    sparkthief(u, v) {
      if (star(u, v, 5, -3.4, 4.4)) return oval(u, v, 5, -3.4, 1.5, 1.5) ? '#ffffff' : '#ffe45c';
      if (ring(u, v, 4.4, -3.4, 7.2, 1.7) && (v > -4 || u < 0)) return Math.hypot(u - 4.4, v + 3.4) > 7.4 ? '#8a3fb0' : v > 2 ? '#ffd6f5' : '#ff7be0';
      return oval(u, v, -11, 1, 1.8, 1.8) ? '#8ff5ff' : grip(u, v - 1, '#5a1f7a', '#38104f', -11, -1);
    },
    nightstep(u, v) {
      if (Math.abs(v) < (u > 6 ? (13.5 - u) * 0.2 : 1.4) && u > -1 && u < 13.5) return Math.abs(v) < 0.6 ? '#c08cf5' : '#2c1b57';
      if (oval(u, v, -3, 0, 4.4, 8) && !oval(u, v, 0.4, 0, 4.4, 7)) return Math.abs(v) > 5 ? '#ffffff' : '#d9c8ff';
      if (star(u, v, 5, 5.4, 2.2) || star(u, v, 8, -4.6, 2)) return '#fff6c9';
      return oval(u, v, -11.4, 0, 1.7, 1.7) ? '#c08cf5' : grip(u, v, '#2c1b57', '#150c30');
    },
    venomkiss(u, v) {
      const w = v - Math.sin(u * 0.95) * 1.9;
      if (u > 9 && u < 13 && Math.abs(Math.abs(w) - (u - 8.4) * 0.7) < 0.9) return '#ff4d86';
      if (u > -2 && u <= 9.4 && Math.abs(w) < 2.3) return w < -1 ? '#e6ff9a' : w < 0.7 ? '#8ecb3a' : '#4d7d28';
      if (oval(u, v, -3.6, 0, 2.2, 4.6)) return Math.abs(Math.abs(v) - 2.2) < 0.9 ? '#ffe45c' : '#3b6b2a';
      if (oval(u, v, 3, 5.4, 1, 1.6) || oval(u, v, 6.6, -4.6, 0.9, 1.4)) return '#c08cf5';
      const g = v - Math.sin(u * 1.2) * 0.9;
      return u > -13 && u < -4 && Math.abs(g) < 1.5 ? (step(u, 1.4) ? '#6fa53a' : '#7d4fb0') : null;
    },
    quicksilver(u, v) {
      const a = Math.abs(v), w = a - 2.6 - Math.max(0, u) * 0.26;
      if (u > -1 && u < 12 && Math.abs(w) < (u > 7 ? (12 - u) * 0.34 : 1.8)) return w < -0.5 ? '#ffffff' : v < 0 ? '#dfe6ee' : '#8b97ab';
      if (oval(u, v, 9, 0, 1.4, 1.4) || oval(u, v, 4.6, 0, 1, 1)) return '#ffffff';
      if (u > -4 && u <= -1 && a < 5.6 && a > (u + 1) * -0.6) return a < 1.6 ? '#f7d86c' : '#aab4c6';
      return oval(u, v, -11.2, 0, 2, 2) ? '#f7d86c' : grip(u, v, '#5a6480', '#363e57');
    },
    galedancer(u, v) {
      const a = Math.abs(v);
      if (u > -1 && u < 9.6 && a < (u > 5 ? (9.6 - u) * 0.5 : 2.2)) return a < 0.7 ? '#ffffff' : v < 0 ? '#d8fff0' : '#6cc8ae';
      if (a > 1 && a < 12 && u > -5 + a * 0.55 && u < -1.4 + a * 0.75 - step(a, 2.2) * 1.3) return step(a, 2.2) ? '#ffffff' : a > 7 ? '#a8ead2' : '#c5f5e2';
      if (oval(u, v, -2.6, 0, 1.8, 1.8)) return '#f7d86c';
      return oval(u, v, -11.2, 0, 1.6, 1.6) ? '#f7d86c' : grip(u, v, '#2f8a7a', '#1c5a55');
    },
    frostfang(u, v) {
      const bend = v - (u + 1) ** 2 * 0.022 + 0.6, wide = 4.6 * Math.sqrt(Math.max(0, 1 - (u + 1) / 14));
      if (u > -1 && u < 13 && Math.abs(bend) < wide) return bend < -wide + 1.6 ? '#ffffff' : bend < 0.8 ? '#cfe6ff' : '#7fa4ea';
      if (oval(u, v, -2.6, 0, 2.4, 6.2)) return grain(u, v) > 0.45 ? '#ffffff' : '#c3d2ea';
      if (oval(u, v, -11.4, 0, 1.8, 1.8)) return '#7f9cf0';
      return grip(u, v, '#3c58b0', '#263a7c');
    },

    // ---------- Crossbows ----------
    bankshot(u, v) {
      const a = Math.abs(v);
      if (oval(u, a, 4.4, 9.6, 2.6, 2.6)) return oval(u, a, 4.4, 9.6, 1.2, 1.2) ? '#ffffff' : '#9fb4d6';
      if (a < 0.8 && u > 0 && u < 13) return u > 10 ? '#ffffff' : '#f7d86c';
      if (ring(u, v, 1.6, 0, 3.6, 0.9)) return '#f7d86c';
      if (Math.abs(u - 5.4 + a * 0.1) < 1.5 && a < 8) return u > 5 ? '#ffffff' : '#c4ccd8';
      return a < 2 && u > -12 && u < -1 ? (u < -8 ? '#2b3245' : v < 0 ? '#7b88a6' : '#4d5874') : null;
    },
    thunderbolt(u, v) {
      const a = Math.abs(v), z = step(a, 2.6) ? 1.6 : -0.6;
      if (u > 5 && u < 14 && a < (14 - u) * 0.36) return a < 0.7 ? '#ffffff' : '#ffe45c';
      if (a < 11.5 && a > 1.4 && Math.abs(u - 5.4 + a * 0.45 - z) < 1.6) return Math.abs(u - 5.4 + a * 0.45 - z) < 0.6 ? '#ffffff' : '#ffd23f';
      if (a < 1.8 && u > -12 && u < 6) return a < 0.6 ? '#9df3ff' : u < -7 ? '#232858' : '#4a5fc0';
      return rect(u, v, -7.4, -5, 0, 4.6) ? '#ffe45c' : null;
    },
    trapper(u, v) {
      const a = Math.abs(v), w = u - 6 + a * 0.42 - Math.sin(a * 1.1) * 0.9;
      if (oval(u, v, 6.4, 0, 3.6, 3.6)) return ring(u, v, 6.4, 0, 2.2, 0.6) || oval(u, v, 6.4, 0, 0.8, 0.8) ? '#8f1f45' : '#f0587e';
      if (a < 11.5 && Math.abs(w) < 1.3) return w > 0 ? '#8ecb5a' : '#4f7a3a';
      if (a < 11 && a > 3.6 && w > 0 && w < 3 && step(a, 1.2, 3) === 0) return '#f4ead2';
      if (oval(u, a, 0.2, 5.4, 2, 1.2)) return '#a4e060';
      return a < 2 && u > -12 && u < 4 ? (step(u + v, 2.4) ? '#8a5638' : '#6b3f2e') : null;
    },
    frostlock(u, v) {
      const x = u - 4.6, d = Math.hypot(x, v), k = Math.PI / 3, a = Math.abs(((Math.atan2(v, x) % k) + k * 1.5) % k - k / 2), off = d * Math.sin(a), along = d * Math.cos(a);
      if (d < 1.8) return '#ffffff';
      if (d < 8.8 && off < 0.9) return d > 7 ? '#ffffff' : '#cfe6ff';
      if (d < 9 && Math.abs(along - 5 - off) < 0.8 && off < 2.6) return '#8fb4ff';
      if (ring(u, v, 4.6, 0, 3.4, 0.6)) return '#7f9cf0';
      return Math.abs(v) < 1.7 && u > -13 && u < -3 ? (v < -0.4 ? '#a9c8ff' : u < -9 ? '#2b3f8a' : '#4f6fd0') : null;
    },
    siegebreaker(u, v) {
      const a = Math.abs(v);
      if (u > 4 && u < 10 && a < 9.4 && !(u > 8 && step(v + 20, 2.7))) return Math.abs(u - 6.2) < 0.5 || step(v + (u > 6 ? 1.4 : 0) + 20, 2.8, 2) === 0 && Math.abs(((v + (u > 6 ? 1.4 : 0) + 20) % 2.8) - 0.3) < 0.5 ? '#7a5a40' : v < 0 ? '#e8bd8a' : '#c08e5c';
      if (u >= 9 && u < 13.5 && a < 1.5) return u > 11.5 ? '#ffffff' : '#c4ccd8';
      if (oval(u, a, 1.6, 4.6, 2.4, 2.4)) return oval(u, a, 1.6, 4.6, 1, 1) ? '#f7d86c' : '#5a3a28';
      return a < 2.5 && u > -12 && u <= 4 ? (u < -8 ? '#4a2a1f' : step(u, 3) ? '#8a5638' : '#a8703e') : null;
    },
    nightwatch(u, v) {
      const a = Math.abs(v);
      if (oval(u, v, 4.6, 0, 2.6, 2.6)) return oval(u, v, 4.8, 0, 1, 1.9) ? '#ffe45c' : '#ff7be0';
      const edge = 8.6 - (a - 6) ** 2 * 0.1, low = 1.4 + Math.abs(((a + 1) % 4) - 2) * 1.5 - a * 0.35;
      if (a > 1.6 && a < 12.4 && u < edge && u > low) return u > edge - 1.4 ? '#c08cf5' : step(a, 1, 4) === 1 ? '#7a4fd0' : '#3a2470';
      return a < 1.7 && u > -12 && u < 3 ? (step(u, 2) ? '#4b3b82' : '#2a2050') : null;
    },

    // ---------- Anchors ----------
    riptide(u, v) {
      const a = Math.abs(v), d = Math.hypot(u - 1, v);
      if (ring(u, v, -9.6, 0, 2.2, 0.9)) return '#ffd6c2';
      if (oval(u, a, -5, 5, 1.7, 1.7)) return '#ff9d86';
      if (Math.abs(u + 5) < 1.1 && a < 5) return '#ffd6c2';
      if (u > 1 && Math.abs(d - 8.4) < 2) return d > 9.4 ? '#ffffff' : d > 8 ? '#8ff0f0' : '#2688ad';
      if (oval(u, a, -0.6, 8.4, 3, 2) && !oval(u, a, -2, 7, 1.7, 1.2)) return '#ffffff';
      return a < 1.4 && u > -8 && u < 8 ? (step(u + v, 2) ? '#3fa9c8' : '#6fdfe0') : null;
    },
    dreadnought(u, v) {
      const a = Math.abs(v);
      if (ring(u, v, -9.8, 0, 2.3, 1)) return '#f7d86c';
      if (oval(u, a, 7.6, 5, 0.8, 0.8) || oval(u, v, 7.6, 0, 0.9, 0.9) || oval(u, a, -4.6, 4.6, 0.7, 0.7)) return '#f7d86c';
      if (rect(u, a, -6.2, -3, -1, 6.4)) return '#8d9ab4';
      if (rect(u, a, 5, 10.6, -1, 8.4)) return u > 9 ? '#4d5874' : v < 0 ? '#c4ccd8' : '#8d9ab4';
      if (a >= 6 && a < 11 && u > -1.4 && u <= 6 && a - 6 > (2 - u) * 0.5) return u < 1 ? '#ffffff' : '#c4ccd8';
      return a < 2 && u > -8 && u <= 5 ? (v < 0 ? '#aeb9cc' : '#626e8c') : null;
    },
    fathom(u, v) {
      const x = u - 5;
      if (five(x, v, 9.6)) { const d = Math.hypot(x, v); return d < 2 ? '#ffffff' : d < 4 ? '#ff9ff0' : Math.abs(v) < 0.8 || step(Math.atan2(v, x) * 5, 1.57) ? '#a06be8' : '#6a3fc0'; }
      if (ring(u, v, -10, 0, 2, 0.9)) return '#ff7be0';
      return Math.abs(v) < 1.3 && u > -8.4 && u < 2 ? (step(u, 1.7) ? '#3a2470' : '#c08cf5') : null;
    },
    maelstrom(u, v) {
      const x = u - 4.6, d = Math.hypot(x, v), a = Math.atan2(v, x);
      if (d < 2.2) return d < 1 ? INK : '#f7d86c';
      const arm = ((a + d * 0.62) % (Math.PI * 2 / 3) + Math.PI * 2) % (Math.PI * 2 / 3);
      if (d < 9.8 && arm < 1.15 - d * 0.03) return arm < 0.4 ? '#ffffff' : arm < 0.8 ? '#a8ead2' : '#3f9c86';
      if (ring(u, v, -10, 0, 2, 0.9)) return '#f7d86c';
      return Math.abs(v) < 1.3 && u > -8.4 && u < 0 ? (step(u, 1.6) ? '#2f8a7a' : '#c5f5e2') : null;
    },
    leviathan(u, v) {
      const a = Math.abs(v), d = Math.hypot(u - 0.6, v);
      if (oval(u, a, 0.4, 5.4, 1.1, 1.1)) return '#ffe45c';
      if (d < 7.2 && d > 4.6 && u > 2 && step(Math.atan2(v, u - 0.6) * 5, 1) && d > 5.2) return '#fdf6e0';
      if (u > 0 && Math.abs(d - 9) < 2.1 || oval(u, a, 0.2, 7, 3, 3.6)) return grain(u, v) > 0.75 ? '#c08cf5' : v < 0 ? '#8ecb3a' : '#4d7d28';
      if (ring(u, v, -9.8, 0, 2.2, 1)) return '#c08cf5';
      const w = v - Math.sin(u * 1.1) * 0.8;
      return Math.abs(w) < 1.6 && u > -8 && u < 7 ? (step(u, 1.5) ? '#3b6b2a' : '#6fa53a') : null;
    },
    stormwake(u, v) {
      const a = Math.abs(v), z = v - (step(u + 9, 4) ? 1.5 : -1.5), d = Math.hypot(u - 1, v);
      if (u > -7 && u < 9 && Math.abs(z) < 1.5) return Math.abs(z) < 0.6 ? '#ffffff' : '#ffe45c';
      if (u > 2 && Math.abs(d - 8.6) < 1.6) return v < 0 ? '#7f9cf0' : '#4a5fc0';
      if (a > 6 && a < 11.4 && Math.abs(u - 1.6 + (a - 8.6) * (a > 8.6 ? 1 : -1) * 1.1) < 1.2) return '#ffe45c';
      return ring(u, v, -9.4, 0, 1.9, 0.8) || ring(u, v, -12.6, 0, 1.6, 0.7) ? '#c4ccd8' : null;
    },

    // ---------- Fishing rods ----------
    bigcatch(u, v) {
      if (oval(u, v, -5, 3, 2.7, 2.7)) return oval(u, v, -5, 3, 1.1, 1.1) ? '#d8325f' : '#f7d86c';
      if (oval(u, v, 7, 6.4, 3, 3.6)) return oval(u, v, 8, 5.4, 0.7, 0.7) ? INK : grain(u, v) > 0.6 ? '#fff0b0' : '#f7b53c';
      if (oval(u, v, 3.4, 9, 2, 1.8)) return '#e8803a';
      if (Math.abs(v) < 0.95 && u >= -3 && u < 12.6) return step(u, 3) ? '#5f9149' : '#8a5638';
      if (oval(u, v, 1, -2, 1.9, 1.1) || oval(u, v, 6.6, -2, 1.9, 1.1)) return '#a4e060';
      return grip(u, v, '#7a4a2c', '#4a2a1a', -13, -3);
    },
    livewire(u, v) {
      const z = v - (step(u + 3, 3.4) ? 1.2 : -1.2);
      if (u > -3 && u < 11 && Math.abs(z) < 1.2) return Math.abs(z) < 0.5 ? '#ffffff' : '#ffe45c';
      if (rect(u, v, 9.4, 11, 0, 5) || Math.abs(u - 9 + (v - 5) * 0.9) < 1.1 && v >= 4 && v < 8 || rect(u, v, 6.6, 10.4, 7.2, 8.8) || Math.abs(u - 9.4 + (v - 9) * 1) < 1 && v >= 8.4 && v < 12) return '#9df3ff';
      if (oval(u, v, -5, 2.6, 2.6, 2.6)) return ring(u, v, -5, 2.6, 1.3, 0.5) ? '#ffe45c' : '#4a5fc0';
      return grip(u, v, '#3b4a8a', '#ffd23f', -13, -3);
    },
    icefisher(u, v) {
      if (rect(u, v, 5, 11.6, 3.6, 9.4)) return oval(u, v, 8.4, 6.4, 2.3, 1.2) ? '#3c58b0' : u + v > 18.4 || u + v < 10 ? '#ffffff' : '#a9d8ff';
      if (Math.abs(v) < 1 && u > -3 && u < 13) return v < 0 ? '#ffffff' : '#a9c8ff';
      if (u > -2 && u < 12 && v < 0 && v > -1 - (1.7 - Math.abs(((u + 2) % 3.4) - 1.7)) * 2) return '#d6f1ff';
      if (Math.abs(u - 8) < 0.6 && v > 0 && v < 4) return '#7f9cf0';
      if (oval(u, v, -5, 2.6, 2.5, 2.5)) return star(u, v, -5, 2.6, 2.2) ? '#ffffff' : '#4f6fd0';
      return grip(u, v, '#2b3f8a', '#7f9cf0', -13, -3);
    },
    moonlure(u, v) {
      if (oval(u, v, 8, -0.6, 5.4, 5.4) && !oval(u, v, 6, 1.6, 4.4, 4.4)) return u - v > 11 ? '#ffffff' : '#fff0c2';
      if (star(u, v, 5.6, 2, 3.2)) return '#ffb8d2';
      if (Math.abs(v - Math.sin((u + 3) * 0.4) * 0.8) < 0.95 && u > -3 && u < 5) return '#c4527f';
      if (oval(u, v, -5, 2.8, 2.6, 2.6)) return oval(u, v, -4.4, 2.2, 1.5, 1.5) ? '#fff0c2' : '#8a2f63';
      if (star(u, v, 0.4, -5, 1.9) || star(u, v, 0, 7, 1.7)) return '#fff0c2';
      return grip(u, v, '#8a2f63', '#5a1c46', -13, -3);
    },
    deepcaller(u, v) {
      const w = v - (u > 0 ? -u * u * 0.055 : 0), wide = 2.3 - (u + 3) * 0.09;
      if (oval(u, v, 6.4, 4, 3, 3)) return oval(u, v, 6.4, 4, 1.1, 1.1) ? '#ffffff' : ring(u, v, 6.4, 4, 2.4, 0.6) ? '#ff7be0' : '#8ff5ff';
      if (u > -3 && u < 11 && Math.abs(w) < wide) return w > wide - 1.1 && step(u, 1.3) ? '#ff9ff0' : w < -0.4 ? '#8a5fd8' : '#5a3aa8';
      if (ring(u, v, 9.6, -1.6, 4.4, 0.9) && u > 9.8) return '#8a5fd8';
      if (oval(u, v, -5, 2.6, 2.6, 2.6)) return oval(u, v, -5, 2.6, 0.9, 1.9) ? '#ffe45c' : '#2c1b57';
      return grip(u, v, '#2c1b57', '#5a3aa8', -13, -3);
    },
    serpentline(u, v) {
      const coil = Math.sin((u + 12) * 0.85) * 2.7;
      if (oval(u, v, 10.4, 0.6, 3.2, 2.6)) return oval(u, v, 11, -0.6, 0.8, 0.8) ? '#ff4d63' : v > 1.6 ? '#e6ff9a' : '#8ecb3a';
      if (rect(u, v, 12, 15, 1.2, 2.6)) return '#ff4d86';
      if (u > -9 && u < 9.4 && Math.abs(v - coil) < 1.3) return step(u, 1.6) ? '#8ecb3a' : '#4d7d28';
      return Math.abs(v) < 0.9 && u > -13 && u < 9 ? (u < -5 ? '#4a2a5a' : '#7d4fb0') : null;
    },

    // ---------- Umbrellas ----------
    raincheck(u, v) {
      const a = Math.abs(v);
      if (oval(u, v, 6.4, 0, 5, 4.6) || oval(u, a, 4.4, 5.4, 3.6, 3.8) || oval(u, a, 3, 9, 2.4, 2.4)) return u > 7 + Math.sin(v) ? '#ffffff' : u > 3.6 ? '#cfe8f0' : '#86b4cc';
      if (a > 2 && a < 10.5 && u < 1.6 && u > -6 && step(a, 2.6) === 1 && Math.abs(a % 2.6 - 1.3) < 0.8 && step(u + a, 2.4)) return '#3fa9e0';
      if (a < 0.9 && u > -9 && u < 3) return '#5a7a8a';
      return ring(u, v, -9, 2.2, 2.2, 0.9) && u < -8.6 ? '#2688ad' : null;
    },
    stormproof(u, v) {
      const a = Math.abs(v);
      if (u > 9.4 && u < 14 && a < (14 - u) * 0.45) return '#ffffff';
      if (oval(u, v, 6, 0, 1.8, 1.8)) return '#f7d86c';
      if (oval(u, v, 1.6, 0, 8.6, 10.4) && u > 1) return u < 2.6 ? '#f7d86c' : a < 0.7 || Math.abs(a - 5.2) < 0.6 ? '#4d5874' : v < -1 ? '#d5dce6' : '#8d9ab4';
      if (oval(u, a, 1.8, 10, 1.7, 1.7)) return '#f7d86c';
      return a < 1.3 && u > -13 && u <= 1 ? (u < -8 ? '#a81f4a' : '#626e8c') : null;
    },
    highsociety(u, v) {
      const a = Math.abs(v), wide = u < 0 ? 4.6 - Math.abs(u + 1) * 0.2 : 4.6 * (1 - u / 13);
      if (oval(u, a, -4.6, 3, 1.6, 2.6)) return a < 1.6 ? '#ffffff' : '#ff7d9b';
      if (u > -5 && u < 12.6 && a < wide) return step(u - a * 0.8 + 20, 2.6) ? (v < 0 ? '#fff0f5' : '#ffc9dc') : '#f28fb8';
      if (u > -6.4 && u <= -4.4 && a < 5.6 && step(v + 20, 1.6)) return '#ffffff';
      if (oval(u, v, 13, 0, 1.2, 1.2)) return '#fff0c2';
      if (a < 0.8 && u > -11 && u < -4) return '#f7d86c';
      return ring(u, v, -10.6, 2, 2, 0.8) && u < -10 ? '#f7d86c' : null;
    },
    sunshade(u, v) {
      const x = u - 3.4, d = Math.hypot(x, v), a = Math.atan2(v, x);
      if (d < 3.4 && x > -1.6) return d < 1.8 ? '#fff6c9' : '#e8803a';
      if (x > -1.6 && d < 10.4 - Math.abs(((a + 6.6) % 0.52) - 0.26) * 13) return d > 8 ? '#fff0b0' : d > 5.4 ? '#ffd23f' : '#ff9a3c';
      if (Math.abs(v) < 0.9 && u > -9 && u < 2) return step(u, 2.4) ? '#5f9149' : '#7fbf4d';
      if (oval(u, v, -3, -1.9, 2, 1.2) || oval(u, v, -6, 1.9, 2, 1.2)) return '#a4e060';
      return ring(u, v, -9, 2.2, 2.2, 0.9) && u < -8.6 ? '#5f9149' : null;
    },
    windrider(u, v) {
      const a = Math.abs(v);
      if (oval(u, v, 7.4, 0, 2.2, 2.2)) return '#f7d86c';
      const top = 9 - (a - 5) ** 2 * 0.12, low = 1 - a * 0.42 + step(a, 2.1) * 1.8;
      if (a < 12.6 && u < top && u > low) return u > top - 2 ? '#ffffff' : step(a, 2.1) ? '#a8ead2' : '#d8fff0';
      if (a < 0.9 && u > -9 && u < 3) return '#c4ccd8';
      if (ring(u, v, -3.4, 5, 2, 0.6) && v > 4 || ring(u, v, -5, -5, 1.7, 0.6) && v < -4.4) return '#ffffff';
      return ring(u, v, -9, 2.2, 2.2, 0.9) && u < -8.6 ? '#3f9c86' : null;
    },
    starveil(u, v) {
      const a = Math.abs(v);
      if (star(u, v, 12, 0, 2.6)) return '#fff6c9';
      if (star(u, v, 6.4, -3, 2) || star(u, v, 4.4, 4.6, 2.2) || star(u, v, 3, -7, 1.6)) return '#ffffff';
      if (oval(u, v, 1, 0, 9.4, 10.4) && u > 1) return u < 2.2 ? '#ff7be0' : u + v * 0.4 > 6 ? '#8a3fb0' : '#4a1f78';
      if (a > 3 && a < 10 && u <= 1 && u > -5 - Math.sin(a * 1.7) * 2.4 && step(a, 1.4)) return u < -3 ? '#ffd6f5' : '#c86fd8';
      return a < 0.9 && u > -11 && u <= 1 ? '#8ff5ff' : ring(u, v, -11, 1.8, 1.8, 0.8) && u < -10.6 ? '#8ff5ff' : null;
    },

    // ---------- Hivestaffs ----------
    honeypot(u, v) {
      if (rect(u, v, 9, 11.4, -4.6, 4.6)) return '#a8703e';
      if (oval(u, v, 4, 0, 6.4, 7.4) && u <= 9.2) return u > 5 + Math.sin(v * 1.2) * 2.2 ? (v < -2 ? '#fff0a8' : '#ffc93c') : v < -3 ? '#f4ead2' : '#d9b98a';
      if (oval(u, v, 0.4, -4.6, 2.6, 1.4) || oval(u, v, -1.6, -4.6, 1, 1)) return '#ffc93c';
      if (oval(u, v, 7, 9, 1.4, 1.6) || oval(u, v, 0, 8.6, 1.2, 1.4)) return step(u, 0.9) ? INK : '#ffe27a';
      return grip(u, v, '#6fa445', '#3f7350', -13, -1);
    },
    royaljelly(u, v) {
      const a = Math.abs(v);
      if (u > 7.4 && u < 10.4 && a < 6 || u >= 10 && u < 13.4 && Math.min(Math.abs(v), Math.abs(a - 4.8)) < (13.4 - u) * 0.6) return oval(u, v, 9, 0, 1.1, 1.1) ? '#ff4d86' : oval(u, a, 9, 3.6, 0.8, 0.8) ? '#8ff5ff' : '#f7d86c';
      if (oval(u, v, 3, 0, 6.4, 7)) return oval(u, v, 2, 0, 1.6, 1.8) ? '#5a1c46' : step(u + 20, 2.4) ? '#ffd1e0' : '#f28fb8';
      if (oval(u, a, -2, 5.6, 1.6, 2.4)) return '#ffffff';
      return grip(u, v, '#8a2f63', '#f7d86c', -13, -2);
    },
    stingoperation(u, v) {
      const a = Math.abs(v);
      if (u > 8 && u < 14 && a < (14 - u) * 0.3) return '#e6ff9a';
      const wide = u > 3 ? (11 - u) * 0.85 : 6.4 - (3 - u) * 0.7;
      if (u > -3.4 && u < 10 && a < wide) return oval(u, a, 4, 2.6, 1.2, 1) ? '#ffe45c' : step(u + Math.sin(v) + 20, 2.2) ? '#3c2a52' : '#8ecb3a';
      if (a > 4 && a < 12 && oval(u, a, 0, 8, 2.4, 4) ) return a > 10 ? '#ffffff' : '#c9d8f0';
      return grip(u, v, '#3c2a52', '#6fa53a', -13, -3);
    },
    emberwing(u, v) {
      const a = Math.abs(v), f = 4.4 - Math.abs(u - 2) * 0.55;
      if (u > -1.6 && u < 8.6 && a < f) return a < f - 2.4 ? '#ffffff' : a < f - 1.2 ? '#ffe27a' : '#ff8f3d';
      if (rect(u, a, -3.4, -1.6, -1, 5) || rect(u, a, 8.6, 10.2, -1, 5) || ring(u, v, 11.6, 0, 1.5, 0.7)) return '#f7d86c';
      if (u > -2 && u < 9 && Math.abs(a - 4.6) < 0.7) return '#8a3a24';
      if (oval(u, a, 5, 8.4, 2.4, 3.4) || oval(u, a, 0.6, 7.6, 1.8, 2.6)) return a > 9 ? '#fff0b0' : '#ffb03f';
      return grip(u, v, '#8a3a24', '#5a2016', -13, -3);
    },
    stormswarm(u, v) {
      const a = Math.abs(v);
      if (u > 2 && u < 13 && Math.abs(a - 4.6) < 1.4) return u > 11 ? '#ffffff' : v < 0 ? '#f7d86c' : '#c99a2e';
      if (u > 0 && u < 3 && a < 6 - (3 - u) * 0.9) return '#f7d86c';
      if (u > 4 && u < 12 && Math.abs(v - (step(u, 1.8) ? 1.2 : -1.2)) < 0.9) return '#ffffff';
      if (oval(u, a, 6, 9, 1.4, 1.8) || oval(u, a, 10.4, 7.8, 1.1, 1.3)) return step(u, 0.9) ? '#2a2f6e' : '#ffe45c';
      return grip(u, v, '#4a5fc0', '#2a2f6e', -13, 0.4);
    },
    sunpollen(u, v) {
      const x = u - 5, d = Math.hypot(x, v), k = ((Math.atan2(v, x) + 7) % 1.257) - 0.628;
      if (d < 2.4) return d < 1.2 ? '#ffffff' : '#ffe45c';
      if (d < 8.6 - Math.abs(k) * 6) return Math.abs(k) < 0.14 ? '#ffffff' : d > 6 ? '#ffd6f5' : d > 4 ? '#ff7be0' : '#b04fd0';
      if (star(u, v, 12, 6, 1.9) || star(u, v, -1, -7, 1.9) || star(u, v, -1.6, 6.8, 1.6)) return '#8ff5ff';
      if (oval(u, v, -6, 2, 2.4, 1.3) || oval(u, v, -8, -2, 2.2, 1.2)) return '#8ecb5a';
      return grip(u, v, '#5f9149', '#3f7350', -13, -1);
    }
  };

  // How far each ray of a sun or star reaches at an angle
  const rays = (x, y, n, spin = 0) => Math.abs(((Math.atan2(y, x) + spin + Math.PI * 4) % (Math.PI * 2 / n)) - Math.PI / n) / (Math.PI / n);
  const ears = (x, y, cx, cy, r) => oval(Math.abs(x), y, cx, cy, r, r);
  // The common shapes that armour is cut from
  const dome = (x, y) => oval(x, y, 0, 1, 7.4, 8.6) && y < 7;
  const plate = (x, y) => { const a = Math.abs(x); return y > -7 && y < 9 && a < (y < 0 ? 7.2 : 7.2 - y * 0.24) && !(a < 2.6 && y < -4.4); };
  const pads = (x, y) => oval(Math.abs(x), y, 8, -4.4, 3.2, 3.2);
  const trousers = (x, y) => { const a = Math.abs(x); return y > -9 && y < 9.4 && a < 6.6 && !(y > -2 && a < 0.9 + (y + 2) * 0.09); };
  const boot = (x, y) => { const a = Math.abs(x), b = x < 0 ? x + 6 : x - 5.4; return rect(b, y, -2.7, 2.2, -7, 8) || rect(b, y, -2.7, 4.6, 3.4, 8) && a < 11; };
  const local = x => x < 0 ? x + 6 : x - 5.4;

  const cowl = (x, y) => y > -11 && y < 9 && Math.abs(x) < (y < -2 ? 8 * Math.sqrt(Math.max(0, 1 - ((y + 2) / 9) ** 2)) : 8 + (y + 2) * 0.2);
  const face = (x, y) => oval(x, y, 0, 2.4, 4.6, 5.4);
  const bend = y => y < -3 ? (-3 - y) * 0.55 : 0;
  const cone = (x, y) => y > -11 && y < 6 && Math.abs(x - bend(y)) < (y + 11) * 0.4 + 0.5;
  const brim = (x, y, w = 11) => oval(x, y, 0, 6.4, w, 2.7);
  const gown = (x, y) => { const a = Math.abs(x); return y > -9 && y < 10.6 && a < 3.4 + (y + 9) * 0.31 && !(a < 1.8 && y < -7) || a > 3 && a < 10.6 && Math.abs(y - (-6.4 + (a - 3) * 1.05)) < 2.6; };
  const skirt = (x, y) => y > -7.4 && y < 8 - Math.abs(Math.sin(x * 0.8)) * 0.9 && Math.abs(x) < 6 + (y + 7.4) * 0.27;
  const dungarees = (x, y) => { const a = Math.abs(x); return y > -4 && y < 8 && a < 7 && !(y > 0 && a < 0.8) || y >= 5.4 && y < 9.6 && a > 0.8 && a < 8.4 || y <= -4 && y > -10 && Math.abs(a - 4) < 1; };
  const sole = (b, y) => rect(b, y, -3, 5, 6, 8.4), strap = (b, y) => y > -7 && y <= 6 && b > -2.6 && b < 3.4 && (Math.abs(b - 0.4 - (y - 1) * 0.4) < 0.9 || Math.abs(b - 0.4 + (y - 1) * 0.4) < 0.9 || y < -5);
  const greave = (b, y) => rect(b, y, -3.2, 2.6, -9, 9) || rect(b, y, -3.2, 5.4, 3, 9);

  const UPRIGHT = {
    // ---------- Hoods ----------
    firefly(x, y) {
      for (const [u, v] of [[-8.6, -7], [9, -3.4], [7.4, -9], [-10, 1.6]]) { if (oval(x, y, u, v, 0.9, 0.9)) return '#ffffff'; if (oval(x, y, u, v, 1.9, 1.9)) return '#ffd23f'; }
      if (face(x, y)) return oval(x, y, 0, 4.4, 2.2, 2.2) ? '#fff0a8' : oval(x, y, 0, 4.4, 3.4, 3.4) ? '#ff9a3c' : '#3a1a20';
      return cowl(x, y) ? (y > 7 || ring(x, y, 0, 2.4, 5.8, 0.7) ? '#ffd23f' : x < -3 ? '#b8553a' : '#8a3a30') : null;
    },
    owlight(x, y) {
      const a = Math.abs(x);
      if (y < -5 && y > -11.6 + Math.abs(a - 6.4) * 2.2 && a > 4) return '#f4fbf6';
      if (oval(a, y, 2.6, 1, 2, 2)) return oval(a, y, 2.6, 1, 1, 1) ? '#ffe45c' : '#1f4a44';
      if (a < 1 && y > 2 && y < 5.4) return '#f2a83c';
      if (face(x, y)) return '#dff5ea';
      return cowl(x, y) ? (step(y + x * 0.3 + 30, 2.2) ? '#7fc9b4' : '#a8ead2') : null;
    },
    wolfsong(x, y) {
      const a = Math.abs(x);
      if (y < -3 && y > -11.4 + Math.abs(a - 6) * 2.6) return Math.abs(a - 6) < 1 && y > -8 ? '#f2b6c4' : '#8fa6cf';
      if (oval(x, y, 0, -0.8, 1.4, 1)) return '#1b1524';
      if (face(x, y)) return y < 0.6 ? '#ffffff' : oval(a, y, 2, 3.4, 1, 0.8) ? '#8ff5ff' : '#1c2440';
      return cowl(x, y) ? (y > 6.4 && step(x + 30, 1.4) ? null : a < 2.4 && y < -1 ? '#d6e4fa' : oval(a, y, 4.4, -2.4, 1, 0.8) ? '#1b1524' : x < 0 ? '#a9bde0' : '#7f94c4') : null;
    },

    // ---------- Wizard hats ----------
    moonwell(x, y) {
      if (oval(x, y, 5.4, -7, 4.4, 4.4) && !oval(x, y, 7.4, -8, 3.6, 3.6)) return '#fff6c9';
      if (y > 2.6 && y < 5.2 && cone(x, y)) return '#ffffff';
      if (star(x, y, -1.4, -1, 2) || star(x, y, 2.6, 1.4, 1.3)) return '#fff6c9';
      return cone(x, y) ? (x < bend(y) - 1 ? '#d57bb8' : '#9a4f8f') : brim(x, y) ? (y < 5.6 ? '#e79acb' : '#6e3569') : null;
    },
    sparkbrim(x, y) {
      const z = Math.abs(x - 2 - (step(y + 30, 3.2) ? 1.6 : -1.6));
      if (y > -12 && y < 3 && z < 1.3) return z < 0.6 ? '#ffffff' : '#ffe45c';
      if (Math.abs(x) > 8 && Math.abs(x) < 11.6 && Math.abs(y - 2.4 + step(x + 30, 1.5) * 1.6) < 0.8) return '#ffe45c';
      return y > 2.6 && y < 5 && cone(x, y) ? '#ffe45c' : cone(x, y) ? (x < bend(y) - 1 ? '#5f74d6' : '#36428f') : brim(x, y) ? (y < 5.6 ? '#7f9cf0' : '#232858') : null;
    },
    raincall(x, y) {
      const a = Math.abs(x);
      if (y > 4 && y < 11 && a < 10.6 && Math.abs(((x + 22) % 4.2) - 2.1) < 0.8 && (y + Math.floor((x + 22) / 4.2) * 2) % 4 < 2.4) return '#8ff0f0';
      if (y > -8 && y < 3.4 && a < (y + 8) * 1.02 + 0.6) return a < 1.2 && y < -5 ? '#f7d86c' : step(y + a * 0.35 + 30, 2) ? (x < 0 ? '#6fc8d0' : '#3f8fa8') : '#2a6f8a';
      return y >= 3.4 && y < 4.6 && a < 11.4 ? '#bff0f0' : null;
    },

    // ---------- Robes ----------
    starlace(x, y) {
      if (star(x, y, -3, 5, 2) || star(x, y, 3.4, 1, 1.6) || star(x, y, 2, 7.6, 1.4) || star(x, y, -8, -1, 1.4) || star(x, y, 0, -3, 1.5)) return '#ffffff';
      return gown(x, y) ? (y > 9 ? '#ff9ff0' : Math.abs(x) < 0.7 ? '#ffe45c' : y > 4 ? '#7a3fb0' : x < -2 ? '#5a3aa8' : '#38246e') : null;
    },
    frostsilk(x, y) {
      const a = Math.abs(x);
      if (y < -4 && y > -11.4 + Math.abs(((a + 1.4) % 2.8) - 1.4) * 2.4 && a > 1.6 && a < 7.6) return y < -8 ? '#ffffff' : '#c3dcff';
      if (!gown(x, y)) return null;
      return star(x, y, 0, 3, 2.8) ? '#ffffff' : y > 8.4 ? (grain(x, y) > 0.4 ? '#ffffff' : '#c3d2ea') : a < 1 ? '#ffffff' : x < -2 ? '#a9c8ff' : '#7f9cf0';
    },
    mothwing(x, y) {
      const a = Math.abs(x);
      if (oval(a, y, 6.8, -2, 1.9, 2.1)) return oval(a, y, 6.8, -2, 0.9, 1) ? '#ffffff' : '#ff7be0';
      if (a < 1.8 && y > -7 && y < 9) return step(y + 30, 1.8) ? '#e8dcc8' : '#b8a68c';
      if (a < 4 && y <= -7 && Math.abs(a - (-y - 6) * 0.7) < 0.8) return '#e8dcc8';
      if (oval(a, y, 6.4, -2.4, 5.4, 6) || oval(a, y, 4.8, 5.4, 4.2, 4.6)) return a > 9.4 || y > 8 ? '#120b26' : y > 2 ? '#5a4a80' : '#8f7ac0';
      return null;
    },

    // ---------- Warplates ----------
    dragonscale(x, y) {
      const a = Math.abs(x);
      if (a > 5.4 && a < 11.6 && y < -2 && y > -3 - (a - 5.4) * 1.3 && y < -1 - (a - 5.4) * 0.5) return a > 9.6 ? '#fff0b0' : '#ffb03f';
      if (!plate(x, y)) return null;
      if (oval(x, y, 0, 0, 2.6, 3)) return a < 0.7 ? '#1b1524' : '#ffd23f';
      return Math.abs((y + 30 + Math.abs(((x + 30) % 3) - 1.5)) % 2.6) < 0.7 ? '#6e1f24' : x < -2 ? '#e8543a' : '#b8362f';
    },
    ironclad(x, y) {
      const a = Math.abs(x);
      if (oval(a, y, 8.4, -5.4, 3.4, 4.6)) return y < -8 ? '#ffffff' : ring(a, y, 8.4, -5, 1.4, 0.6) ? '#f7d86c' : a > 10 ? '#6f7b94' : '#b9c4d8';
      if (y > -10 && y < -5 && a < 3.6) return Math.abs(y + 7.4) < 0.8 ? '#8ff5ff' : '#8a96ae';
      if (!plate(x, y) && !(y >= -5 && y < 0 && a < 3)) return null;
      return oval(x, y, 0, 0.6, 2.4, 2.4) ? '#8ff5ff' : ring(x, y, 0, 0.6, 3.2, 0.8) ? '#f7d86c' : a > 5 && Math.abs(y - 5) < 0.8 ? '#f7d86c' : x < 0 ? '#aeb9cc' : '#7f8aa3';
    },
    landslide(x, y) {
      for (const [u, v, w, h, c] of [[-8, -5, 3.6, 3.6, '#b98d5e'], [8, -5.6, 3.4, 3.2, '#a37a50'], [-3, -3, 3.8, 3, '#d9b98a'], [3.4, -1.6, 3.6, 3.4, '#c29b6c'], [-3.2, 3.4, 3.6, 3.2, '#a37a50'], [3, 5, 3.4, 3, '#d9b98a'], [-1, 8.4, 3, 2, '#8a6a4a']]) {
        const d = ((x - u) / w) ** 2 + ((y - v) / h) ** 2;
        if (d < 1) return d > 0.66 ? '#6b4d38' : x + y < u + v - 2 ? '#f0dcb8' : c;
      }
      return Math.abs(x) < 6.4 && y > -6 && y < 9 ? '#ffb03f' : null;
    },

    // ---------- Kilts ----------
    gustpleat(x, y) {
      if (y > -10 && y < -7 && Math.abs(x) < 6.6) return Math.abs(x) < 1.6 ? '#f7d86c' : '#2f5f58';
      const u = x - Math.max(0, y) * 0.3; // Blown to one side
      if (x > 7 && y > 2 && y < 9 && Math.abs(y - 5 - Math.sin(x) * 1.4) < 0.8) return '#ffffff';
      return skirt(u, y) ? (step(u + 30, 4.4) && step(u + 32, 4.4) ? '#3f8f7e' : Math.abs((y + 30) % 4.4 - 2) < 0.6 ? '#f7d86c' : Math.abs((u + 30) % 4.4 - 2) < 0.6 ? '#ffffff' : '#7fd1b4') : null;
    },
    briarknit(x, y) {
      for (const [u, v] of [[-4.6, 1], [4, -2], [0.4, 5.6], [6.8, 4.6]]) { const d = Math.hypot(x - u, y - v); if (d < 2.3) return d < 0.8 ? '#8a1f3a' : step(Math.atan2(y - v, x - u) * 2 + d + 30, 1.2) ? '#ff7d9b' : '#e8476f'; }
      if (Math.abs(x) < 6.8 && y > -10 && y < -7) return '#8a5638';
      if (!skirt(x, y)) return null;
      return Math.abs(Math.sin(x * 0.7 + y * 0.5)) < 0.24 ? '#6b3f2e' : grain(x, y) > 0.6 ? '#a4e060' : '#4f8a42';
    },
    stormjig(x, y) {
      const a = Math.abs(x);
      if (y > -10 && y < -7 && a < 6.8) return a < 1.8 ? '#ffffff' : '#ffe45c';
      const hem = 5 + (step(x + 30, 2.6) ? 4 : 0);
      if (y >= -7 && y < hem && a < 6 + (y + 7) * 0.4) return y > hem - 1.4 ? '#ffe45c' : Math.abs(x - (step(y + 30, 3) ? 1.2 : -1.2)) < 0.9 ? '#ffffff' : step(x + 30, 2.6) ? '#36428f' : '#5f74d6';
      return null;
    },

    // ---------- Waders ----------
    reedwader(x, y) {
      if (oval(x, y, 6.4, -2.8, 3, 2)) return x > 6 && x < 6.8 ? '#4f8a42' : '#a4e060';
      if (oval(x, y, 6.4, -4.8, 1.6, 1.6)) return '#ffb8d2';
      if (!dungarees(x, y)) return null;
      const w = Math.sin(x * 0.9) * 0.8;
      return y < -4 ? '#f7d86c' : y > 7.6 ? '#1d5f82' : Math.abs(y - 1 - w) < 0.7 || Math.abs(y - 4.4 - w) < 0.7 ? '#ffffff' : x < 0 ? '#5fc4d0' : '#3f9ab8';
    },
    bogwalker(x, y) {
      if (oval(x, y, -9.2, -6, 1.8, 2.2) || oval(x, y, 9.4, -2, 1.5, 1.9)) return y < -5.6 || x > 9 && y < -2 ? '#ffffff' : '#c6ee5a';
      if (!dungarees(x, y)) return Math.abs(x) < 7 && y >= 9.6 && y < 11 && step(x + 30, 1.6) ? '#8ecb3a' : null;
      return y < -4 ? '#8a5638' : oval(x, y, -3.4, 2, 1.4, 1.4) || oval(x, y, 4, 4.4, 1.6, 1.4) ? '#e6ff9a' : y > 5 + Math.sin(x * 1.4) ? '#3b4a24' : x < 0 ? '#7a8a3f' : '#5a6a30';
    },
    icewader(x, y) {
      const a = Math.abs(x);
      if (y > -5.6 && y < -2.4 && a < 7.8) return grain(x, y) > 0.4 ? '#ffffff' : '#c3d2ea';
      if (x > 8 && x < 9.4 && y > -10 && y < 3) return '#8a5638';
      if (oval(x, y, 8.8, 5, 1.6, 2.4)) return y > 6.4 ? '#ff9d86' : '#ffd6c2';
      if (!dungarees(x, y)) return null;
      return y > 4.6 && y < 6.4 ? '#ffffff' : y > 6 ? '#3c58b0' : y < -4 ? '#6f8fe0' : star(x, y, -3.6, 1.4, 2) ? '#ffffff' : x < 0 ? '#8fb4ff' : '#6f8fe0';
    },

    // ---------- Sandals ----------
    sunstride(x, y) {
      const b = local(x), d = Math.hypot(b - 0.4, y - 0.4);
      if (d < 2.2) return d < 1.2 ? '#ffffff' : '#ffd23f';
      if (d < 2.6 + rays(b - 0.4, y - 0.4, 8) * 2 && y < 5) return '#ff9a3c';
      return sole(b, y) ? (y > 7.4 ? '#7a1f1a' : '#e8543a') : strap(b, y) ? '#ffd23f' : null;
    },
    cloudstep(x, y) {
      const b = local(x);
      if (oval(b, y, -2, 7.4, 2.2, 1.9) || oval(b, y, 1, 6.8, 2.6, 2.3) || oval(b, y, 3.8, 7.8, 1.9, 1.6)) return y > 8 ? '#a8d8e8' : '#ffffff';
      return strap(b, y) ? (y < -5 ? '#f7d86c' : '#8fd8e0') : null;
    },
    wayfarer(x, y) {
      const b = local(x);
      if (oval(b, y, -2.8, -4, 1.5, 2.2) || oval(b, y, 3.6, -3.4, 1.3, 2)) return step(y + b + 30, 1.2) ? '#a4e060' : '#5f9149';
      if (sole(b, y)) return y > 7.4 ? '#5a3a24' : '#c99a6a';
      return strap(b, y) || y > 2 && y < 3.6 && b > -2.6 && b < 4 ? (oval(b, y, 0.4, 1, 1.2, 1.2) ? '#f7d86c' : '#96623a') : null;
    },

    // ---------- Sabatons ----------
    ironmarch(x, y) {
      const b = local(x);
      if (!greave(b, y) && !(y > -11 && y <= -9 && b > -4 && b < 3.4)) return null;
      return y < -8 ? '#f7d86c' : y > 7.6 ? '#4a5268' : b > 2.4 ? (step(b + 30, 1.2) ? '#ffffff' : '#8a96ae') : Math.abs(b) < 0.7 && y < 3 ? '#ff4d63' : Math.abs((y + 30) % 3) < 0.8 ? '#5f6a82' : b < 0 ? '#dfe6ee' : '#aeb9cc';
    },
    meteorite(x, y) {
      const b = local(x);
      if (b < -1.6 && b > -5.6 && y < 6 && Math.abs(y - 3 - (b + 1.6) * 2.2) < 2) return b < -3.6 ? '#8ff5ff' : '#ff7be0';
      if (!greave(b, y)) return null;
      if (y < -7 + step(b + 30, 1.4) * 1.6) return null;
      return oval(b, y, 0.2, 5, 1.4, 1.2) || oval(b, y, -0.6, -2, 1, 1.2) ? '#8ff5ff' : grain(x, y) > 0.66 ? '#ff7be0' : b < 0 ? '#5a3f78' : '#38244f';
    },
    glacier(x, y) {
      const b = local(x);
      const spike = [[-3.4, -10], [-0.4, -11.4], [2.4, -8]].some(([u, v]) => y > v && y < 9 && Math.abs(b - u) < Math.min(1.7, (y - v) * 0.4));
      const toe = [[4.4, 0]].some(([u, v]) => y > v && y < 9 && Math.abs(b - u) < Math.min(1.8, (y - v) * 0.4));
      return spike || toe ? (y > 7.4 ? '#ffffff' : (b + 20) % 2.8 < 1.2 ? '#ffffff' : y < -3 ? '#cfe4ff' : '#7fa4f0') : null;
    },
    // ---------- Basketbombs ----------
    slamdunk(x, y) {
      const d = Math.hypot(x, y);
      if (d > 9.4) return null;
      const crack = Math.abs(x + Math.sin(y * 1.1) * 1.6 - 0.6) < 0.8 || Math.abs(y - 2 - Math.sin(x * 0.9) * 1.4) < 0.6 && x > 0;
      if (crack) return '#ffd23f';
      return noise(Math.floor(x / 3) + 51, Math.floor(y / 3) + 13) > 0.52 ? (x + y < -3 ? '#a4e060' : '#5f9149') : x + y < -4 ? '#c99a6a' : x + y > 7 ? '#6b4a34' : '#96704e';
    },
    hothand(x, y) {
      const d = Math.hypot(x, y), r = rays(x, y, 10);
      if (d < 5.6) return d < 2.4 ? '#ffffff' : d < 4.2 ? '#fff0a8' : '#ffd23f';
      return d < 7 ? '#ff9a3c' : d < 7 + r * 4.4 ? (d > 9 ? '#e8543a' : '#ff7a2f') : null;
    },
    fullcourt(x, y) {
      const d = Math.hypot(x, y), w = Math.abs(y - x * -0.35);
      if (d > 7.4 && d < 11 && w < 1.3 && Math.abs(x) > 6) return '#ffffff';
      if (w < 1.1 && d < 11) return '#c5f5e2';
      if (d > 7.6) return null;
      if (y > 1.4 - x * 0.1 && y < 3 + Math.sin(x * 1.4)) return '#f7d86c';
      return y > 2 ? (x < 0 ? '#5f9149' : '#3f7350') : Math.hypot(x - 2.6, y + 3) < 1.7 ? '#ffffff' : y < -3 ? '#5fb4e8' : '#9fe0f0';
    },
    thunderdrop(x, y) {
      const u = (x - y) * 0.7071, v = (x + y) * 0.7071; // Falls to the bottom left
      const d = Math.hypot(u + 5.4, v);
      if (d < 4.8) return Math.abs(v - (step(u, 1.8) ? 0.9 : -0.9)) < 0.8 ? '#ffffff' : d < 3.4 ? '#4a5fc0' : '#2a2f6e';
      if (d < 6 && u < -3) return '#ffe45c';
      const w = 5.6 * (1 - (u + 4) / 18);
      return u > -5 && u < 14 && Math.abs(v) < w ? (step(v + u * 0.12 + 20, 1.8) ? (u > 6 ? '#9df3ff' : '#ffe45c') : u > 8 ? null : '#ffb03f') : null;
    },
    tidebreaker(x, y) {
      const d = Math.hypot(x, y), a = Math.atan2(y, x);
      if (d > 10 + Math.sin(a * 5) * 0.8) return null;
      if (d < 1.8) return '#0f3350';
      const s = ((a + d * 0.55) % 1.57 + 6.28) % 1.57;
      return s < 0.35 ? '#ffffff' : s < 0.8 ? '#8ff0f0' : s < 1.2 ? '#3fa9c8' : '#1d5f82';
    },
    supernova(x, y) {
      const a = Math.abs(x), b = Math.abs(y), d = Math.hypot(x, y), t = Math.abs(Math.hypot((x + y) * 0.7, (x - y) * 1.9) - 9.4);
      if (d < 2.6) return '#ffffff';
      if (Math.min(a, b) < 2.6 - Math.max(a, b) * 0.22) return Math.min(a, b) < 0.8 ? '#ffffff' : '#ffd6f5';
      if (t < 1.1) return '#8ff5ff';
      return d < 5.6 ? (d < 4.2 ? '#ff9ff0' : '#b04fd0') : null;
    },

    // ---------- Concertinas ----------
    seashanty(x, y) {
      const a = Math.abs(x), b = a - 3.4, d = Math.hypot(b, y);
      if (a > 3.4 && d < 8.2 && Math.abs(y) < 9) return d < 1.8 ? '#ffd6c2' : step(Math.atan2(y, b) * 4 + 20, 1) ? (d > 7 ? '#ffffff' : '#ff9d86') : '#e8745e';
      return a <= 4 && Math.abs(y) < (step(x + 20, 1.4) ? 6 : 4.6) ? (step(x + 20, 1.4) ? '#6fdfe0' : '#2688ad') : null;
    },
    dirge(x, y) {
      const a = Math.abs(x);
      if (oval(a, y, 9, -9, 0.8, 1.6)) return '#ff9ff0';
      if (rect(a, y, 8.2, 9.8, -7.6, -5)) return '#f4ead2';
      if (a > 5.4 && a < 11.4 && Math.abs(y) < 7 - Math.abs(a - 8.6) * 0.9) return Math.abs(y) < 0.8 && a > 7 && a < 10.4 || Math.abs(a - 8.6) < 0.6 && y > -3 && y < 4 ? '#c08cf5' : '#241a42';
      return a <= 5.6 && Math.abs(y) < 5.6 - step(x + 20, 1.8) * 1.6 ? (step(x + 20, 1.8) ? '#5a3a9a' : '#efe8ff') : null;
    },
    jig(x, y) {
      const a = Math.abs(x);
      if (y < -2.6 && y > -11 + Math.abs(Math.sin(x * 0.9)) * 6 + a * 0.24 && a < 8.6) return y < -7 ? '#ffd23f' : y < -5 ? '#ff9a3c' : '#e8543a';
      if (a > 6 && a < 10.4 && y > -4 && y < 8) return oval(a, y, 8.2, 2, 1.3, 1.3) ? '#fff0b0' : '#7a1f1a';
      return a <= 6 && y >= -2.6 && y < (step(x + 20, 1.5) ? 7.4 : 6) ? (step(x + 20, 1.5) ? '#ffb03f' : '#c8402f') : null;
    },
    thundersong(x, y) {
      const a = Math.abs(x);
      if (oval(a, y, 8.4, 0, 3, 8)) return oval(a, y, 8.8, 0, 1.6, 5.4) ? '#fff6c9' : step(y + 20, 2.6) ? '#4a5fc0' : '#f7d86c';
      const z = step(x + 20, 2.4) ? 2.2 : -2.2;
      if (a < 6.4 && Math.abs(y - z) < 1.2) return '#ffffff';
      return a < 6.4 && Math.abs(y - z) < 3.8 ? (step(x + 20, 1.2) ? '#ffe45c' : '#2a2f6e') : null;
    },
    lullaby(x, y) {
      const a = Math.abs(x);
      if (oval(a, y, 6.4, 0, 5.2, 8.4) && !oval(a, y, 3.2, 0, 4.4, 6.8)) return a > 9.6 ? '#ffffff' : '#c3d8ff';
      if (star(x, y, 0, -8.4, 3)) return '#ffffff';
      return a < 5.6 && Math.abs(y) < (step(x + 20, 1.4) ? 4.6 : 3.4) ? (step(x + 20, 1.4) ? '#7f9cf0' : '#3c58b0') : null;
    },
    heartsong(x, y) {
      const a = Math.abs(x), inside = oval(a, y, 4.6, -3, 5.4, 5.4) || y > -3 && a < 9.8 - (y + 3) * 0.82 && y < 9;
      if (!inside) return ears(x, y, 11, -8.4, 1.1) ? '#fff0c2' : null;
      if (Math.abs(y - 0.4) < 0.8 && a > 5) return '#fff0c2';
      if (a > 5.6) return x < 0 ? '#ff9fc0' : '#e0608f';
      return step(x + 20, 1.5) ? '#fff0c2' : y < -2 ? '#ff7d9b' : '#c4527f';
    },

    // ---------- Artefacts ----------
    staff(x, y) {
      const u = (x - y) * 0.7071, v = (x + y) * 0.7071;
      if (x > 1 && x < 8 && Math.abs(x - 5 + (y + 3) * 0.5 - (step(y, 2.4) ? 1 : -1)) < 1 && y > -4 && y < 5) return '#ffe45c';
      if (oval(x, y, 4, -7, 4.2, 3.4) || oval(x, y, 7.8, -5.2, 3, 2.6) || oval(x, y, 0.8, -5.6, 2.8, 2.4)) return y < -8 ? '#ffffff' : y < -5.4 ? '#cfdcff' : '#7f8fd0';
      if (ring(u, v, 1.6, 0, 2.4, 0.8)) return '#f7d86c';
      return Math.abs(v) < 1.3 && u < 4 && u > -14 ? (step(u + 20, 3) ? '#4a3f9a' : '#9df3ff') : null;
    },
    quickroot(x, y) {
      if (oval(x, y, -4, -5, 1.2, 1.2) || oval(x, y, 3.4, -7.6, 1.3, 1.3) || oval(x, y, 5.4, -3, 1.2, 1.2) || oval(x, y, -0.4, -4, 1, 1)) return '#ffb8d2';
      if (oval(x, y, 0, -7, 5, 3.6) || oval(x, y, -4.4, -4.4, 4, 3) || oval(x, y, 4.6, -4, 4, 3)) return y + x * 0.4 < -7 ? '#e3ff9a' : y < -4 ? '#a4e060' : '#5f9149';
      if (Math.abs(x + Math.sin(y) * 0.7) < 1.5 && y > -4 && y < 4) return '#8a5638';
      if (y > 2.4 && y < 4.4 && Math.abs(x) < 9) return '#f7d86c';
      if (oval(x, y, 0, 4, 8, 6) && y >= 4) return Math.abs(Math.sin(x * 0.9) * 2 + 6.4 - y) < 0.7 ? '#f4ead2' : x < -2 ? '#8fd8c4' : '#4fa08e';
      return null;
    },
    totem(x, y) {
      const a = Math.abs(x);
      if (a > 4.6 && a < 11.6 && y > -8.6 + (a - 5) * 0.2 + step(a, 2.2) && y < 2.6 - (a - 4.6) * 0.8) return step(a, 2.2) ? '#ffffff' : '#f7d86c';
      if (y < -8.4 && y > -11.4 && Math.abs(a - 2.4) < (y + 11.4) * 0.6) return '#f7d86c';
      if (a > 5 || y < -8.8 || y > 10.4) return null;
      if (Math.abs(a - 2.3) < 1.2 && Math.abs(y + 5) < 1.2) return '#7ff0d0';
      if (oval(x, y, 0, 3.6, 2, 2.4)) return oval(x, y, -0.4, 3, 0.8, 1) ? '#ffffff' : '#7ff0d0';
      if (Math.abs(y + 1) < 0.9 || y > 8.6) return '#f7d86c';
      return a < 2.6 && Math.abs(y + 2.6) < 0.6 ? INK : x < -1.4 ? '#c98f52' : '#8a5638';
    },
    horn(x, y) {
      const d = Math.hypot(x - 1, y - 0.6), a = (Math.atan2(y - 0.6, x - 1) + Math.PI * 2) % (Math.PI * 2);
      if (oval(x, y, -8, -5.4, 2.6, 4)) return oval(x, y, -8.4, -5.4, 1.2, 2.4) ? '#2f6e68' : '#f7d86c';
      if (ring(x, y, -10, 3, 1.6, 0.5) && x < -9.6 || Math.abs(y - 6.4) < 0.5 && x < -7 && x > -11.6) return '#ffffff';
      for (let turn = 0; turn < 2; turn++) { const r = 2.2 + (a / 6.283 + turn) * 3.6, w = 1 + (a / 6.283 + turn) * 0.9; if (Math.abs(d - r) < w && a / 6.283 + turn < 1.62) return Math.abs(d - r) > w - 0.9 ? '#c9a06a' : step(a * 2.4, 1.9) ? '#fff6e0' : '#8fd8c4'; }
      return x < -4 && x > -7 && Math.abs(y + 5.6) < 2.6 ? '#fff6e0' : null;
    },
    lens(x, y) {
      const d = Math.hypot(x, y + 1), a = Math.atan2(y + 1, x);
      if (oval(x, y, 0, -1, 1.1, 3.4)) return INK;
      if (d < 3.4) return d < 2.4 ? '#ffe45c' : '#ff7be0';
      if (d < 5.8) return x + y < -3 ? '#f0e6ff' : '#b9a3e8';
      if (d < 7.6) return step(a * 3 + 20, 1) ? '#5a3aa8' : '#2c1b57';
      const r = 7.4 + 3.6 * (1 - rays(x, y + 1, 7, d * 0.12)) * 1;
      return d < r - 0.4 ? (d > 9.4 ? '#c08cf5' : '#5a3aa8') : null;
    },
    bell(x, y) {
      const a = Math.abs(x);
      if (Math.abs(Math.hypot(x, (y + 9) * 2.8) - 5.6) < 1.2) return '#f7d86c';
      if (y > -7 && y < 6 && a < 3 + Math.max(0, y + 3) * 0.55 + (y > 4 ? 1.2 : 0)) {
        if (Math.abs(x - 1.4 - Math.sin(y * 1.3) * 1.3) < 0.7 && y > -3) return '#ff7be0';
        return star(x, y, -2.6, 0, 1.9) || star(x, y, 4, 3, 1.5) ? '#ffffff' : y > 4 ? '#c08cf5' : x < -1.6 ? '#4b3b82' : '#1f1440';
      }
      return oval(x, y, 0, 9, 1.4, 1.1) || oval(a, y, 5, 9.4, 0.9, 0.7) ? '#7a4fd0' : null;
    },

    // ---------- Helmets ----------
    starcrown(x, y) {
      const a = Math.abs(x);
      if (star(x, y, 0, -8, 3.8) || star(x, y, -8, -5, 2.4) || star(x, y, 8, -5, 2.4)) return '#fff6c9';
      if (y > 0 && y < 7 && a < 9.4 - Math.abs(y - 4) * 0.2) return Math.abs(y - 3.6) < 1.5 && (a < 1.5 || Math.abs(a - 5.4) < 1.2) ? '#ff7d9b' : y < 1.6 ? '#ffffff' : y > 5.4 ? '#c99a2e' : '#f7d86c';
      const p = Math.min(Math.abs(a), Math.abs(a - 4.4), Math.abs(a - 8.6));
      return y > -4 && y <= 0.4 && p < (y + 4) * 0.5 ? '#f7d86c' : null;
    },
    deepcurrent(x, y) {
      const a = Math.abs(x);
      if (a > 6 && a < 11.5 && Math.abs(y + 2 - (a - 6) * -0.9 + Math.sin(a * 2)) < 1.2) return '#ff9d86';
      if (y < -4 && y > -11.4 && a < 2.4 && y > -11 + a * 1.4) return step(y, 1.4) ? '#8ff0f0' : '#2688ad';
      if (dome(x, y)) { if (oval(x, y, 0, 2.4, 4.6, 3.6)) return ring(x, y, 0, 2.4, 3.8, 0.7) ? '#f7d86c' : x + y < 1 ? '#bff0f0' : '#1d5f82'; return oval(x, y, 0, -3.6, 1.2, 1.2) ? '#ffffff' : x < -2 ? '#6fc8d0' : '#3f8fa8'; }
      return y >= 7 && y < 9 && a < 8 ? '#f7d86c' : null;
    },
    stormbrow(x, y) {
      const a = Math.abs(x);
      if (a > 6.4 && a < 11.6 && y < 1 - (a - 6.4) * 0.2 && y > -4 - (a - 6.4) * 1.3 + step(a, 1.8)) return step(a, 1.8) ? '#ffffff' : '#ffe45c';
      if (dome(x, y)) { if (a < 1.4 + Math.max(0, y) * 0.1 && y > 1) return '#1b1524'; if (Math.abs(y - 1) < 1.2 && a > 1 && a < 5.6) return '#9df3ff'; return Math.abs(x - (step(y + 20, 2.6) ? 1 : -1)) < 1 && y < 0 ? '#ffe45c' : x < -2 ? '#5f74d6' : '#36428f'; }
      return null;
    },
    skysight(x, y) {
      const a = Math.abs(x);
      if (oval(a, y, 3.8, 1.4, 2.2, 2.2)) return oval(x < 0 ? x + 4.4 : x - 3.2, y, 0, 0.8, 0.9, 0.9) ? '#ffffff' : '#f2a83c';
      if (oval(a, y, 3.8, 1.4, 3.4, 3.4)) return '#f7d86c';
      if (a < 1.4 && y > 3 && y < 7.6 - a) return '#f2a83c';
      if (y < -4 && a < 9 && y > -11 + Math.abs(a - 5) * 1.3 + (a < 3 ? 3 - a : 0)) return step(a, 1.6) ? '#ffffff' : '#8fd8c4';
      return dome(x, y) ? (grain(x, y) > 0.6 ? '#ffffff' : '#a8ead2') : null;
    },
    nightveil(x, y) {
      const a = Math.abs(x);
      if (oval(a, y - (a - 2.8) * -0.35, 2.8, 2, 1.7, 0.9)) return '#ff7be0';
      if (oval(x, y, 0, 2, 4.8, 5.6)) return a < 0.5 ? '#c08cf5' : '#120b26';
      if (star(x, y, 4.4, -5.4, 1.7)) return '#ffffff';
      const w = y < -2 ? 8 * Math.sqrt(Math.max(0, 1 - ((y + 2) / 9) ** 2)) : 8 + (y + 2) * 0.22;
      return y > -11 && y < 9.6 - step(a, 2) * 1.4 && a < w ? (ring(x, y, 0, 2, 5.6, 0.7) ? '#7a4fd0' : x < -3 ? '#4b3485' : '#2c1b57') : null;
    },
    stagcrest(x, y) {
      const a = Math.abs(x);
      if (Math.abs(a - 5 - (2 - y) * 0.36) < 1 && y < 1 && y > -11 || Math.abs(a - 6 - (-3 - y) * -1.1) < 0.9 && y > -9 && y < -3 && a < 7 || Math.abs(y + 3.6 + (a - 7) * 0.9) < 0.9 && a > 7 && a < 11.4) return y < -8 || a > 10 ? '#fff6e0' : '#c99a6a';
      if (y > 1 && y < 6 && a < 8.6) return oval(x, y, 0, 3.4, 1.5, 1.5) ? '#ff7d9b' : Math.abs((a % 3.4) - 1.7) < 1.2 - Math.abs(y - 3.4) * 0.2 ? '#a4e060' : '#5f9149';
      return y >= 6 && y < 9 && (a > 5 && a < 8) ? '#ffb8d2' : null;
    },

    // ---------- Chestpieces ----------
    ironheart(x, y) {
      const a = Math.abs(x), heart = oval(a, y, 1.5, -1, 1.9, 1.9) || y > -1 && y < 3.6 && a < 3.2 - (y + 1) * 0.75;
      if (heart) return x + y < -1.6 ? '#ffffff' : '#ff4d63';
      if (ring(x, y, 0, 0.6, 5.4, 0.8)) return '#f7d86c';
      if (oval(a, y, 8.4, -5, 3.2, 3.6)) return y < -6 ? '#ffffff' : a > 10 ? '#f7d86c' : '#aeb9cc';
      return plate(x, y) ? (y > 7.4 ? '#f7d86c' : rays(x, y - 0.6, 12) < 0.4 ? '#dfe6ee' : '#9aa6bd') : null;
    },
    emberplate(x, y) {
      const a = Math.abs(x);
      if (a > 5 && a < 11.4 && y < -3 && y > -10.6 + Math.abs(Math.sin(a * 1.5)) * 4.4) return y < -7 ? '#ffd23f' : '#ff7a2f';
      if (Math.abs(x) < 4.4 && y > -1.4 && y < 5.4) return step(x + 21, 1.5) ? '#5a2a24' : y > 3 ? '#fff0b0' : '#ff9a3c';
      if (a < 5.4 && y > -2.6 && y < 6.6) return '#2c1a1e';
      return plate(x, y) || oval(a, y, 8.2, -2, 2.6, 2.4) ? (x < -3 ? '#8b5a5a' : '#5a3a40') : null;
    },
    frostmail(x, y) {
      const a = Math.abs(x);
      if (oval(x, y, 0, -7, 8.4, 3.2)) return grain(x, y) > 0.4 ? '#ffffff' : '#c3d2ea';
      if (a > 6 && a < 11.6 && y > -6 && y < -4 + (1.4 - Math.abs(((a - 6) % 2.8) - 1.4)) * 5) return '#d6f1ff';
      if (!plate(x, y)) return null;
      if (star(x, y, 0, 0, 3)) return '#ffffff';
      return (Math.floor(x * 0.7 + 30) + Math.floor(y * 0.7 + 30)) % 2 ? '#6f8fe0' : y > 6 ? '#ffffff' : '#a9c8ff';
    },
    oakskin(x, y) {
      const a = Math.abs(x);
      if (oval(a, y, 8, -6, 3.6, 3) || oval(a, y, 10, -2.6, 1.8, 2)) return oval(a, y, 9, -6.6, 1, 1) ? '#ffb8d2' : y < -6.6 ? '#c9ee82' : '#7fbf4d';
      if (!plate(x, y) && !(y >= 8.6 && y < 11 && (a < 1.2 || Math.abs(a - 4) < 1))) return null;
      if (ring(x, y, 0, 1, 3.8, 0.6) || ring(x, y, 0, 1, 1.8, 0.6)) return '#5a3a24';
      return Math.hypot(x, y - 1) < 4.4 ? '#e0bd84' : step(x + Math.sin(y * 0.8) + 20, 1.8) ? '#96623a' : '#6b3f2e';
    },
    stonewall(x, y) {
      const a = Math.abs(x), peak = Math.min(y - 5, 0) + 8 - Math.min(Math.abs(x + 1.4) * 1.5, Math.abs(x - 3.4) * 1.7 + 2.4);
      if (a > 5 && a < 11.4 && y > -8.6 && y < 0) return y < -6.4 && step(a + 1.2, 1.7) ? null : y < -5 ? '#e8d2b0' : Math.abs(y + 2.6) < 0.5 ? '#7a5a40' : '#b98d5e';
      if (!plate(x, y)) return null;
      if (peak > 0 && y < 5.4) return peak < 2.4 && y < 1 ? '#ffffff' : x > 0 ? '#7a6a5c' : '#a08c78';
      return y > 5.4 && y < 6.6 ? '#7a5a40' : y > 6 ? '#b98d5e' : '#d9b98a';
    },
    voidmantle(x, y) {
      const a = Math.abs(x), d = Math.hypot(x, y - 0.4);
      if (oval(x, y, 0, -7.6, 3.4, 1.8)) return '#f7d86c';
      if (d < 4.6) return d < 1.4 ? '#ffffff' : ((Math.atan2(y - 0.4, x) + d * 0.6) % 2.09 + 4.18) % 2.09 < 0.9 ? '#ff7be0' : '#0f0920';
      if (d < 5.6) return '#ff7be0';
      const w = 4 + (y + 8) * 0.44;
      return y > -8 && y < 10.6 - Math.abs(Math.sin(x * 0.9)) * 2.4 && a < w ? (star(x, y, -6.6, 5, 1.7) || star(x, y, 6, 7, 1.5) || star(x, y, 5, -3.4, 1.4) ? '#ffffff' : x < -3 ? '#5a3aa8' : '#3a2470') : null;
    },

    // ---------- Leggings ----------
    longstride(x, y) {
      const a = Math.abs(x);
      if (y > -10 && y < -6.4 && a < 6.6) return '#f7d86c';
      if (x > 5 && x < 11.6 && Math.abs(y + 6 - Math.sin(x * 0.9) * 1.6 - (x - 5) * 0.7) < 1.3) return '#ffffff';
      const w = 3.4 + Math.sin((y + 6) / 14 * Math.PI) * 2.2;
      if (y >= -6.4 && y < 7 && Math.abs(a - 4.2) < w * 0.8 && a > 0.5 + (y + 6) * 0.05) return step(x * 0.6 + y + 20, 3) ? (x < 0 ? '#d8fff0' : '#a8ead2') : '#6cc8ae';
      return y >= 7 && y < 9.4 && Math.abs(a - 4.2) < 2 ? '#f7d86c' : null;
    },
    riverguard(x, y) {
      const a = Math.abs(x);
      if (oval(x, y, 0, -7, 2.4, 2.4)) return step(Math.atan2(y + 9, x) * 5 + 20, 1) ? '#ffd6c2' : '#ff9d86';
      if (y > -9 && y < -5.4 && a < 7) return '#f7d86c';
      const w = 6 + (y + 6) * 0.42;
      if (y >= -5.4 && y < 2 + Math.sin(x * 1.1) * 1.4 && a < w) return y > 0.4 + Math.sin(x * 1.1) * 1.4 ? '#ffffff' : step(x + Math.sin(y) + 20, 2.2) ? '#6fdfe0' : '#3fa9c8';
      return trousers(x, y) && y > 0 ? (y > 7.4 ? '#ffd6c2' : '#1d5f82') : null;
    },
    earthbound(x, y) {
      const a = Math.abs(x), b = Math.abs(a - 4.4);
      if (y > -9.4 && y < -5.4 && a < 8) return oval(x, y, 0, -7.4, 1.6, 1.4) ? '#a4e060' : '#e8bd8a';
      if (y >= -5.4 && y < -3 && b < 3.6 || y > 6.4 && y < 9.8 && b < 3.9) return y > 8 || y < -4.2 ? '#f0dcb8' : '#c08e5c';
      return y >= -3 && y <= 6.4 && b < 2.7 ? (step(a + 20.3, 1.35) ? '#d9b98a' : '#8a6a4a') : null;
    },
    stormweave(x, y) {
      const a = Math.abs(x);
      if (a > 5.6 && a < 11 && Math.abs(y - 1 - (step(a, 1.8) ? 2 : -2) + (a - 6) * 1) < 1.1) return '#ffe45c';
      if (!trousers(x, y)) return null;
      if (y < -6.4) return a < 1.6 ? '#ffe45c' : '#7f9cf0';
      const b = a - 3.8;
      return Math.abs(b - (step(y + 20, 2.6) ? 1 : -1)) < 0.9 ? '#ffffff' : x < 0 ? '#36428f' : '#232858';
    },
    serpentscale(x, y) {
      const a = Math.abs(x);
      if (oval(x, y, 5.4, -7, 3, 2.4)) return oval(x, y, 6.2, -7.6, 0.8, 0.8) ? '#ff4d63' : '#c6ee5a';
      if (rect(x, y, 8, 11.4, -6.6, -5.4)) return '#ff4d86';
      if (y > -9 && y < -5.4 && a < 7.2) return step(x + 20, 1.8) ? '#8ecb3a' : '#4d7d28';
      if (!trousers(x, y)) return null;
      return y > 7.6 ? '#c08cf5' : (Math.floor(x * 0.8 + 30) + Math.floor(y * 0.6 + 30)) % 2 ? '#6fa53a' : y > 2 && a > 5 ? '#c08cf5' : '#3b6b2a';
    },
    dreamweave(x, y) {
      const a = Math.abs(x);
      if (oval(x, y, 0, -7.4, 2.6, 2.6) && !oval(x, y, 1.4, -8, 2, 2)) return '#ffffff';
      if (y > -9 && y < -5.6 && a < 6.4) return '#8a2f63';
      const b = Math.abs(a - 4), w = y > 5 ? 4 : 3.2;
      if (y >= -5.6 && y < 9.4 && b < w && a > 0.5) {
        if (star(x, y, -4.4, -1, 1.8) || star(x, y, 4, 3, 2) || star(x, y, 4.6, -3.4, 1.3) || star(x, y, -3.6, 4.4, 1.3)) return '#fff0c2';
        return y > 7 ? '#ffffff' : x < 0 ? '#ffd1e0' : '#f2a3c4';
      }
      return null;
    },

    // ---------- Boots ----------
    embertread(x, y) {
      const b = local(x);
      if (b < -1.4 && b > -5.6 && y > -9 - b * -0.9 + 1 + Math.abs(Math.sin(y * 1.3)) * 2 && y < 3 && b > -5.4 + Math.abs(y + 2) * 0.35) return y < -3 ? '#ffd23f' : '#ff7a2f';
      if (y > 7 && y < 9.6 && b > 1 && b < 5 && step(b + 20, 1.2)) return '#ffd23f';
      if (!boot(x, y)) return null;
      return y < -5 ? '#ffd23f' : y > 6.4 ? '#7a1f1a' : step(y + b + 20, 2.2) ? '#e8543a' : '#ff9a3c';
    },
    windwalker(x, y) {
      const b = local(x);
      if (b < 0 && b > -5.6 && y < 1 && y > -9 + (b + 5.6) * 1.1 && y < -2 + (b + 5.6) * 0.9) return step(y + 20, 1.8) ? '#ffffff' : '#a8ead2';
      if (rect(b, y, -2.6, 4.8, 5.8, 8)) return '#c99a2e';
      if (boot(x, y)) return step(y + 20 - b * 0.5, 2.4) ? '#f7d86c' : y > 2 ? '#f2c39b' : null;
      return null;
    },
    frosttread(x, y) {
      const b = local(x);
      if (y > 9 && y < 10.6 && b > -3.4 && b < 5.4 || y >= 8 && y <= 9 && (Math.abs(b + 1.6) < 0.7 || Math.abs(b - 3) < 0.7)) return '#ffffff';
      if (oval(b, y, -0.2, -6.4, 3.4, 2.4)) return grain(x, y) > 0.4 ? '#ffffff' : '#c3d2ea';
      if (!boot(x, y)) return null;
      return star(b, y, -0.2, -0.4, 2) ? '#ffffff' : y > 6 ? '#3c58b0' : x < 0 ? '#8fb4ff' : '#7f9cf0';
    },
    shadowstep(x, y) {
      const b = local(x);
      if (ring(b, y, 4, 4.4, 1.9, 0.8) && (b > 4 || y < 4)) return '#c08cf5';
      if (b < -2 && b > -5 && y > 0 && Math.abs(y - 5 - Math.sin(b * 2) * 1.6) < 1) return '#7a4fd0';
      if (!boot(x, y) || b > 4) return null;
      if (y < -5 + step(b + 20, 1.2) * 1.4) return y < -6.4 && step(b + 20, 1.2) ? null : '#7a4fd0';
      return oval(b, y, -0.4, 0, 1, 1) ? '#ff7be0' : y > 6.6 ? '#120b26' : '#2c1b57';
    },
    rootwalker(x, y) {
      const b = local(x);
      if (oval(b, y, 0.6, -7, 1.5, 1.5)) return oval(b, y, 0.6, -7, 0.6, 0.6) ? '#ffe45c' : '#ffb8d2';
      if (oval(b, y, -2.6, -5.6, 2, 1.3) || oval(b, y, 2.6, -4.6, 1.8, 1.2)) return '#a4e060';
      if (y > 5 && y < 9.6 && b > 1 && b < 5.6 && Math.abs(((b + 0.4) % 1.8) - 0.9) < 0.6 - (y - 9) * 0.2) return '#c99a6a';
      if (rect(b, y, -2.6, 2.1, -5, 8) || rect(b, y, -2.6, 4, 4, 8)) return step(b + Math.sin(y * 0.9) + 20, 1.4) ? '#96623a' : grain(x, y) > 0.7 ? '#7fbf4d' : '#6b3f2e';
      return null;
    },
    starstep(x, y) {
      const b = local(x), t = Math.abs(Math.hypot(b * 0.9 + (y + 1) * 0.5, (y + 1) * 1.9 - b * 0.6) - 4.4);
      if (t < 0.8 && !(y < -1 && Math.abs(b) < 2)) return '#8ff5ff';
      if (star(b, y, 3.6, 8.6, 2) || star(b, y, -2, 8.8, 1.8)) return '#ffe45c';
      if (rect(b, y, -3, 2.6, -7.4, -4.6)) return '#ffffff';
      if (rect(b, y, -2.6, 2.2, -4.6, 7) || rect(b, y, -2.6, 4.8, 2.6, 7)) return y > 5 ? '#ffffff' : y > 2 && b > 2.4 ? '#ffd6f5' : x + y < -4 ? '#ff9ff0' : '#b04fd0';
      return null;
    }
  };

  // Plain armour. col is the colour of the item's rarity.
  const ARMOUR = {
    hood(x, y, col) {
      if (face(x, y)) return '#241c33';
      return cowl(x, y) ? (ring(x, y, 0, 2.4, 5.6, 0.7) || y > 7.4 ? col : x < -3 ? '#a9bb8c' : x > 4 ? '#55644a' : '#7d8f6a') : null;
    },
    hat(x, y, col) {
      if (y > 2.6 && y < 5.2 && cone(x, y)) return col;
      return cone(x, y) ? (x < bend(y) - 1 ? '#8a90cf' : x > bend(y) + 2.4 ? '#3c3f70' : '#5a5f9e') : brim(x, y) ? (y < 5.6 ? '#8a90cf' : '#3c3f70') : null;
    },
    robe(x, y, col) {
      if (!gown(x, y)) return null;
      return Math.abs(x) < 1 || y > 9 || y > -0.6 && y < 1 && Math.abs(x) < 6 ? col : x < -2.4 ? '#b797c9' : x > 4 ? '#5f4670' : '#8a6a9e';
    },
    warplate(x, y, col) {
      const a = Math.abs(x);
      if (oval(a, y, 8.2, -5, 3.6, 4.4)) return y < -7 ? '#ffffff' : a > 10.4 || y > -2.4 ? col : '#c9d0dc';
      if (y > -10 && y < -5 && a > 2 && a < 5) return '#7b8296';
      if (!plate(x, y)) return null;
      return y > 7 || a < 0.8 ? col : Math.abs((y + 30) % 3.4) < 0.8 ? '#5f6780' : x < 0 ? '#aeb6c6' : '#8d95a9';
    },
    kilt(x, y, col) {
      if (y > -10 && y < -7 && Math.abs(x) < 6.6) return Math.abs(x) < 1.6 ? '#f7d86c' : '#4a3a4f';
      return skirt(x, y) ? (y > 6 ? col : Math.abs((y + 30) % 4.4 - 2) < 0.6 ? col : step(x + 30, 2.2) ? '#d97a72' : '#a8484f') : null;
    },
    waders(x, y, col) {
      if (!dungarees(x, y)) return null;
      return y < -4 || y > -1 && y < 0.4 ? col : y > 5.6 ? '#3e4a52' : x < -2 ? '#8fbaa4' : x > 4.6 ? '#3e5f55' : '#5f8a7a';
    },
    sandals(x, y, col) {
      const b = local(x);
      return sole(b, y) ? (y > 7.4 ? '#7a5636' : '#e0b980') : strap(b, y) ? (y < -5 || y > 3 ? col : '#b98a55') : null;
    },
    sabatons(x, y, col) {
      const b = local(x);
      if (!greave(b, y)) return null;
      return y < -6.6 ? col : y > 7.6 ? '#4a3a4f' : b > 2.4 ? (y < 4.4 ? '#ffffff' : '#c9d0dc') : Math.abs((y + 30) % 3) < 0.8 ? '#7b8296' : b < -1.6 ? '#8d95a9' : '#dfe6ee';
    },
    helmet(x, y, col) {
      if (Math.abs(x) < 1.4 && y < -6 && y > -10.4) return col;
      if (!dome(x, y)) return null;
      if (Math.abs(y - 1.8) < 1.1 && Math.abs(x) < 5.4 || Math.abs(x) < 0.9 && y > 1.8) return INK;
      return y < 0 && y > -1.4 || y > 5.6 ? col : x < -2.4 ? '#dfe6ee' : x > 4 ? '#7b8296' : '#aeb6c6';
    },
    chest(x, y, col) {
      if (pads(x, y)) return y < -5.4 ? '#dfe6ee' : col;
      if (!plate(x, y)) return null;
      return y > 7 || Math.abs(x) < 0.8 ? col : y > 3.4 && y < 4.4 ? '#7b8296' : x < -1.6 ? '#dfe6ee' : x > 4.4 ? '#7b8296' : '#aeb6c6';
    },
    leggings(x, y, col) {
      if (!trousers(x, y)) return null;
      if (y < -6) return Math.abs(x) < 1.6 ? '#f7d86c' : col;
      return oval(Math.abs(x), y, 4, 2, 2, 2) ? col : Math.abs(x) > 5.4 ? '#7b8296' : x < 0 ? '#c9d0dc' : '#aeb6c6';
    },
    boots(x, y, col) {
      if (!boot(x, y)) return null;
      return y < -4.6 ? col : y > 6.6 ? '#4a3a4f' : local(x) > 2.4 ? '#dfe6ee' : local(x) < -1.4 ? '#7b8296' : '#aeb6c6';
    }
  };

  // What an ethereal pet has that others don't. OVER is drawn on it and UNDER behind it, measured from its middle.
  const OVER = {
    oldfaithful: (x, y) => rect(x, y, -3.6, 3.6, -9.4, -2) && !(y < -7.6 && step(x + 20.4, 1.3)) ? (rect(x, y, -1, 1, -6, -3) ? '#ffd23f' : x < 0 ? '#dfe6ee' : '#8d9ab4') : rect(x, y, -0.5, 0.6, -12, -9) || rect(x, y, 0, 3, -12.4, -10.4) ? '#e8476f' : null,
    hothead: (x, y) => y < -0.5 && y > -10.6 + Math.abs(x) * 1.1 + Math.abs(Math.sin(x * 1.3)) * 3 && Math.abs(x) < 5.4 ? (y > -3.4 ? '#fff0b0' : y > -6 ? '#ffb03f' : '#e8543a') : null,
    shellshock: (x, y) => y < 0 && y > -10 + Math.min(Math.abs(x + 1) * 1.6, Math.abs(x - 3) * 1.7 + 3.4) ? (y < -7 + (x > 1 ? 2 : 0) ? '#ffffff' : x < -0.6 ? '#c99a6a' : '#86623f') : null,
    stormshell: (x, y) => oval(x, y, 0, -8.4, 4.4, 2.6) || oval(x, y, -3.4, -7, 2.6, 1.9) || oval(x, y, 3.6, -7, 2.8, 2) ? (y < -8.6 ? '#ffffff' : '#a9b4e0') : y >= -6 && y < 0 && Math.abs(x - (step(y + 20, 2) ? 1 : -0.6)) < 0.9 ? '#ffe45c' : null,
    mossback: (x, y) => oval(x, y, -1.6, -8.4, 1, 1) || oval(x, y, 1.8, -6.6, 1, 1) || oval(x, y, 4.4, -1, 1, 1) || oval(x, y, -4, -0.6, 1, 1) ? '#ffb8d2' : oval(x, y, 0, -7.6, 4, 3) ? (y < -8 ? '#c9ee82' : '#7fbf4d') : rect(x, y, -0.9, 0.9, -5.4, -1) ? '#8a5638' : oval(x, y, 0, -0.6, 5.4, 2.4) ? '#5f9149' : null,
    frostshell: (x, y) => { for (const [cx, tall, wide, lean] of [[0, 9.6, 1.7, 0], [-3, 6.8, 1.4, 0.35], [3.2, 7, 1.4, -0.35], [-5, 3.6, 1.1, 0.5], [5.2, 3.6, 1.1, -0.5]]) { const h = -y, w = x - cx + h * lean * 0.6; if (h > -1 && h < tall && Math.abs(w) < wide * Math.min(1, (tall - h) / 3)) return w < 0 ? '#ffffff' : '#9fc4ff'; } return null; },
    dreamwing: (x, y) => { const a = Math.abs(x); return oval(a, y, 7.4, 0.4, 1.7, 1.5) ? (oval(a, y, 7.4, 0.4, 0.8, 0.7) ? '#8a2f63' : '#fff0c2') : oval(a, y, 3.6, -11, 1, 1) ? '#ff7d9b' : null; },
    cloudheart: (x, y) => Math.abs(y - 2) < 3.4 && Math.abs(x - (step(y + 20, 1.7) ? 0.7 : -0.7)) < 0.9 ? '#ffe45c' : null,
    snowfeather: (x, y) => y < -7.6 && y > -13 + Math.abs(x) * 1.1 && Math.abs(x) < 3.4 ? (Math.abs(x) < 0.7 ? '#a9c8ff' : '#ffffff') : oval(x, y, 0, -1, 3.2, 1.6) ? '#ffffff' : null
  };
  const UNDER = {
    sunscale: (x, y) => { const d = Math.hypot(x, y + 3), r = rays(x, y + 3, 12); return d < 9.6 && d > 7.4 ? '#ffe27a' : d >= 9.6 && d < 9.4 + r * 3.6 ? '#ff9a3c' : null; },
    cloudheart: (x, y) => oval(Math.abs(x), y, 4.4, 9, 3.4, 2.4) || oval(x, y, 0, 8, 4, 3) || oval(Math.abs(x), y, 8, 7.6, 2.4, 1.8) ? (y < 8 ? '#ffffff' : '#a9b4e0') : null,
    eclipse: (x, y) => { const d = Math.hypot(x, y + 2); return d < 9 ? '#120b26' : d < 10 ? '#ffffff' : d < 10 + rays(x, y + 2, 8, d * 0.1) * 2.6 ? '#ff7be0' : null; },
    snowfeather: (x, y) => y > 6 && y < 14 && Math.abs(Math.abs(x) - (y - 5) * 0.55) < 1.2 ? '#d6f1ff' : null,
    highwind: (x, y) => { const a = Math.abs(x); return a > 1 && a < 12.6 && y > 5 - a * 0.1 && y < 8.4 + Math.sin(a) - a * 0.16 ? (step(a, 1.9) ? '#ffffff' : '#6cc8ae') : a < 9 && y > 7 && y < 14 && Math.abs(a - 3 - Math.sin(y * 0.8) * 1.6) < 0.9 ? '#f7d86c' : a > 2 && a < 7 && Math.abs(y + 9 + (a - 2) * 0.7) < 1.1 ? '#f7d86c' : null; }
  };
  return { HELD, UPRIGHT, ARMOUR, OVER, UNDER, CUT: { ring, rect, star, grain, step, rays, dome, plate, pads, trousers, boot, local, cowl, face, bend, cone, brim, gown, skirt, dungarees, sole, strap, greave } };
};
