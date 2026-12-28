// Draws the newer artefacts and the Angelic and Demonic sets, ordinary and ethereal. Adds itself to AuraArt, so it loads after auraart.js and before art.js.
// In HELD and HELD_ETHEREAL, u runs from the grip to the tip and v runs across. The rest are drawn upright from the middle.
{
  const before = globalThis.AuraArt;
  globalThis.AuraArt = tools => {
    const { oval, noise, INK } = tools, was = before(tools);
    const seg = (u, v, a, b, c, d, w) => { const x = c - a, y = d - b, t = Math.max(0, Math.min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y))); return Math.hypot(u - a - x * t, v - b - y * t) < w; };
    const ring = (x, y, a, b, r, w) => Math.abs(Math.hypot(x - a, y - b) - r) < w;
    const star = (x, y, a, b, r) => { const p = Math.abs(x - a), q = Math.abs(y - b); return p + q < r * 0.55 || p < 0.8 && q < r || q < 0.8 && p < r; };
    const heart = (x, y, a, b, r) => { x -= a; y -= b; return oval(x, y, -r * 0.5, 0, r * 0.62, r * 0.62) || oval(x, y, r * 0.5, 0, r * 0.62, r * 0.62) || y > 0 && y < r * 1.4 && Math.abs(x) < r * 1.1 - y * 0.8; };
    const step = (list, k) => list[Math.max(0, Math.min(list.length - 1, Math.floor(k * list.length)))];
    const FIRE = ['#ffffff', '#fff0b0', '#ffd23f', '#ff8f3d', '#e8472a', '#8a1f2a'], GOLD = ['#fffbe6', '#ffe9a0', '#f7c948', '#c98a2a'], WHITE = ['#ffffff', '#f7f1de', '#e2d3ac', '#b59a62'], IRON = ['#8a5a68', '#6a3446', '#4a1c30', '#2a0f20'], BLOOD = ['#ff9a6a', '#ff4d4a', '#c81f3c', '#7a1230'];

    // A golden six-shooter with a fruit machine for a drum. It looks the same whichever tree it starts with.
    const legacy = (u, v) => {
      if (oval(u, v, -8.4, -8, 2.2, 2.2)) return oval(u, v, -9, -8.6, 0.8, 0.8) ? '#ffffff' : '#e8274a';
      if (seg(u, v, -5.6, -3.6, -8, -6.6, 0.9)) return '#c4ccd8';
      if (u > 12.4 && u < 14.6 && Math.abs(v + 1.6) < 2.8) return GOLD[1];
      if (u > 4 && u <= 12.4 && Math.abs(v + 1.6) < 1.9) return v < -2.2 ? GOLD[0] : v < -1 ? GOLD[2] : GOLD[3];
      if (u > -6.4 && u <= 4.6 && v > -5.4 && v < 3) {
        for (const [i, c] of ['#e8274a', '#3fae5a', '#7a3fc0'].entries()) { const x = -4 + i * 3.4; if (Math.abs(u - x) < 1.4 && Math.abs(v + 1.2) < 2.6) return Math.abs(u - x) < 0.9 && Math.abs(v + 1.2) < 1.2 ? c : '#ffffff'; }
        return v < -4.2 ? GOLD[0] : v > 1.8 ? GOLD[3] : GOLD[2];
      }
      if (ring(u, v, -0.6, 4.6, 2.2, 0.7)) return GOLD[3];
      if (seg(u, v, -5, 3, -9, 9.4, 2.5)) return seg(u, v, -5.4, 3.6, -8.4, 8.4, 0.8) ? '#b8443f' : '#7a2436';
      return null;
    };
    const HELD = {
      gambler: legacy,
      angelharp(u, v, col) {
        // A frame that curls over at the top, with the strings between
        if (oval(u, v, 9.4, -6, 2.6, 2.6)) return oval(u, v, 9.4, -6, 1, 1) ? '#ffffff' : col;
        if (seg(u, v, -9, -5, 9, -6.5, 1.8)) return v < -6 ? GOLD[0] : GOLD[2];
        if (seg(u, v, -9, -5, 3, 7, 2.1)) return u > 0 ? col : v > u * 0.9 + 3.6 ? GOLD[3] : GOLD[1];
        if (seg(u, v, 3, 7, 9, -4, 1.4)) return GOLD[2];
        for (let i = 0; i < 4; i++) if (Math.abs(u - (-5 + i * 3.6)) < 0.5 && v > -5 && v < Math.min(u * 0.95 + 3, 12 - u * 1.5)) return '#ffffff';
        return null;
      },
      angelmace(u, v, col) {
        const a = Math.abs(v);
        if (oval(u, v, 8.4, 0, 3.4, 3.4)) return oval(u, v, 7.6, -1, 1.4, 1.4) ? '#ffffff' : col;
        if (u > 3 && u < 9 && a > 2.8 && a < 8.6 - (u - 3) * 0.3 && a > 2.8 + (u - 3) * 0.4) return Math.floor(a) % 3 ? '#ffffff' : '#e2d3ac';
        if (u > 2 && u < 5 && a < 2.8) return GOLD[2];
        if (u > -14 && u <= 2 && a < 1.3) return Math.floor(u + 20) % 5 === 0 ? col : v < 0 ? WHITE[0] : WHITE[2];
        return oval(u, v, -14, 0, 1.9, 1.9) ? GOLD[2] : null;
      },
      demonaxe(u, v, col) {
        const a = Math.abs(v), edge = 6.2 + a * 0.34;
        if (a > 1.2 && a < 10.4 && Math.abs(u - 6) < 1.4 + a * 0.52 && !(a > 7 && Math.abs(u - 6) < (a - 7) * 1.4)) return a > 8 ? '#ffd7c2' : a > 6.6 ? col : a < 3 ? IRON[3] : u > edge ? IRON[0] : IRON[1];
        if (u > 3 && u < 12 && a <= 1.6) return u > 10 ? '#ffb03f' : BLOOD[2];
        if (u > -15 && u <= 3 && a < 1.3) return Math.floor(u + v + 40) % 4 ? IRON[2] : IRON[0];
        return oval(u, v, -14.6, 0, 1.8, 1.8) ? col : null;
      },
      demoncannon(u, v, col) {
        const a = Math.abs(v), wide = u > 8 ? 5.4 : u > 5 ? 3.8 : 3.4;
        if (u > -5 && u < 12 && a < wide) return u > 10.8 ? '#ff8f3d' : u > 8 ? (a < 2.4 ? INK : col) : Math.abs(u - 1) < 1 || Math.abs(u + 3.4) < 1 ? col : v < -1 ? IRON[0] : v < 1.6 ? IRON[1] : IRON[2];
        if (u > 6 && u <= 11 && a >= 4 && a < 7.4 - Math.abs(u - 9)) return '#f4ead2';
        if (oval(u, v, -6, 0, 3.2, 3.4)) return oval(u, v, -6, 0, 1.4, 1.4) ? '#ffb03f' : IRON[2];
        return seg(u, v, -7, 2, -10, 8, 1.8) ? '#4a2a1f' : null;
      }
    };
    const HELD_ETHEREAL = {
      // A harp made of one great wing, strung with sunbeams
      firstnote(u, v) {
        for (let i = 0; i < 6; i++) { const w = -2.2 + i * 0.32, x = -7 + Math.cos(w) * 18, y = -1 + Math.sin(w) * 9 - 2; if (seg(u, v, -8, -2, x, y, 1.7 - i * 0.12)) return i % 2 ? '#ffffff' : '#ffe9a0'; }
        if (seg(u, v, -9, -3, 2, 9, 1.6)) return '#ffc24a';
        if (seg(u, v, 2, 9, 10, 2, 1.2)) return '#ffe27a';
        for (let i = 0; i < 4; i++) if (Math.abs(u - (-4 + i * 3.4)) < 0.5 && v > -4 && v < 8 - Math.abs(u - 2) * 0.7) return ['#ffb8d2', '#fff6c9', '#a8f0ff', '#c9ee82'][i];
        return star(u, v, 2, 9, 3.4) ? '#ffffff' : null;
      },
      // A little sun on a stick, with rays
      goldenrule(u, v) {
        const d = Math.hypot(u - 7, v), w = Math.atan2(v, u - 7);
        if (d < 3.2) return d < 1.6 ? '#ffffff' : '#fff0b0';
        if (d < 5) return '#ffc24a';
        if (d < (Math.cos(w * 8) > 0.3 ? 9 : 5)) return d > 7.4 ? '#ff9a3d' : '#ffe27a';
        if (u > -15 && u < 2 && Math.abs(v - Math.sin(u * 0.9) * 1.4) < 1) return '#ffffff';
        return u > -15 && u < 2 && Math.abs(v + Math.sin(u * 0.9) * 1.4) < 1 ? '#f7c948' : null;
      },
      // One enormous crescent with an eye in it that never shuts
      headsman(u, v) {
        const d = Math.hypot(u - 4, v), e = Math.hypot(u - 0.5, v);
        if (oval(u, v, 6.6, 0, 2.6, 3.4)) return Math.abs(v) < 2 && Math.abs(u - 6.6) < 0.9 ? INK : '#ffd23f';
        if (d < 11 && e > 7.6 && u > -2) return d > 9.6 ? '#ffe0d0' : d > 8 ? '#ff4d4a' : (Math.floor(Math.atan2(v, u) * 6 + 20) % 3 ? '#7a1230' : '#ff8f3d');
        if (u > -2 && u < 5 && Math.abs(v) < 1.6) return '#ff8f3d';
        return u > -15 && u < 0 && Math.abs(v) < 1.4 ? (Math.floor(u + 20) % 3 ? '#2a0f20' : '#ff4d4a') : null;
      },
      // A dragon's head with its mouth wide open
      brimstone(u, v) {
        const jaw = Math.abs(v) - 1.5 - Math.max(0, u - 1) * 0.42;
        if (u > 0 && u < 13 && jaw > 0 && jaw < 3.4 - (u - 6) * 0.12) return jaw < 0.9 && Math.floor(u) % 2 ? '#ffffff' : v < 0 ? '#c81f3c' : '#8a1a34';
        if (u > 1 && u < 11 && jaw <= 0) return u > 7 ? '#ffd23f' : u > 4 ? '#ff8f3d' : '#fff0b0';
        if (oval(u, v, 1, -5.4, 1.5, 1.2)) return '#fff0b0';
        if (seg(u, v, -1, -5, -9, -9, 1.5) || seg(u, v, -1, 5, -8, 8, 1.3)) return '#f4ead2';
        if (oval(u, v, -3, 0, 5, 5.2)) return Math.floor(u + Math.abs(v)) % 3 ? '#a81f3c' : '#5a1028';
        return seg(u, v, -7, 2, -12, 6, 1.7) ? '#3a0f20' : null;
      }
    };

    const trousers = (x, y) => y > -9 && y < 9 && (y < -4 ? Math.abs(x) < 7.4 : Math.abs(Math.abs(x) - 4.4 - (y + 4) * 0.06) < 3);
    const boot = (x, y) => { const q = Math.abs(x) - 5.2, s = x < 0 ? -1 : 1; return y > -7 && y < 3 && Math.abs(q) < 2.7 || y >= 3 && y < 8 && (x - s * 5.2) * s > -2.8 && (x - s * 5.2) * s < 5; };
    const vest = (x, y) => y > -9 && y < 9.6 && Math.abs(x) < 6.6 + Math.max(0, y) * 0.24 && !(y < -5.6 && Math.abs(x) < 2.6);
    const card = (x, y, a, b, turn, w = 3.2, h = 4.8) => { const c = Math.cos(turn), n = Math.sin(turn), p = (x - a) * c + (y - b) * n, q = -(x - a) * n + (y - b) * c; return Math.abs(p) < w && Math.abs(q) < h ? [p, q] : null; };
    // The paper you, with a face drawn on
    const doll = (x, y, face, paper, edge) => {
      if (oval(x, y, 0, -5.6, 4, 4)) return Math.abs(Math.abs(x) - 1.6) < 0.6 && Math.abs(y + 6) < 0.9 ? INK : face(x, y) ? '#e8476f' : paper;
      if (Math.abs(x) < 3.2 + (y + 2) * 0.24 && y > -2 && y < 6) return Math.abs(x) < 0.6 && y > -1 ? edge : paper;
      if (Math.abs(y - 0.4 - Math.abs(x) * 0.12) < 1.5 && Math.abs(x) < 9) return paper;
      return y >= 6 && y < 10.4 && Math.abs(Math.abs(x) - 2.6) < 1.6 ? edge : null;
    };
    const ICON = {
      comet(x, y) {
        const d = Math.hypot(x - 1.6, y - 2);
        if (d < 6.6) return step(FIRE, d / 8 + noise(Math.round(x) + 20, Math.round(y) + 20) * 0.12);
        const back = (-x - y) * 0.7071, side = (x - y) * 0.7071;
        return back > 0 && back < 13 && Math.abs(side - Math.sin(back * 0.8)) < 5.4 - back * 0.36 ? step(FIRE, 0.35 + back / 22) : null;
      },
      starmap(x, y) {
        if (Math.abs(Math.abs(x) - 9) < 1.4 && Math.abs(y) < 8) return y < -5.4 || y > 5.4 ? '#f7d86c' : '#8a5638';
        if (Math.abs(x) > 8 || Math.abs(y) > 6.4) return null;
        if ([[-5, -3], [-1, 1], [3, -2.6], [5.4, 3]].some(([a, b], i) => star(x, y, a, b, i % 2 ? 2.4 : 1.8))) return '#fff6c9';
        return seg(x, y, -5, -3, -1, 1, 0.5) || seg(x, y, -1, 1, 3, -2.6, 0.5) || seg(x, y, 3, -2.6, 5.4, 3, 0.5) ? '#8fa8ff' : Math.abs(y) > 5.4 ? '#4a5fb0' : '#232c66';
      },
      hourglass(x, y) {
        const a = Math.abs(x), b = Math.abs(y), wide = 1.2 + b * 0.62;
        if (b > 7.6 && b < 10.4 && a < 7.4) return b > 9.4 ? '#f7d86c' : '#a8703e';
        if (Math.abs(a - 6.2) < 0.9 && b <= 7.6) return '#c98f52';
        if (b > 7.6 || a > wide) return null;
        if (a > wide - 1) return '#e6fbff';
        return y < -2.4 || y > 4.4 - (4 - a) * 0.4 || a < 0.7 && y > -3 ? '#ffd98a' : '#8fc9e8';
      },
      smoke(x, y) {
        if (oval(x, y, 1, 3, 6.4, 6.4)) return oval(x, y, -1.4, 0.6, 1.8, 1.6) ? '#c4ccd8' : x + y > 6 ? '#2b3245' : '#4a5468';
        if (Math.abs(x - 3.6) < 1.6 && y > -5.4 && y < -2.4) return '#f7d86c';
        if (oval(x, y, 5, -7.6, 2.6, 2) || oval(x, y, 1.4, -9, 2.4, 1.8) || oval(x, y, 8.4, -9.4, 1.6, 1.4)) return y < -8.6 ? '#ffffff' : '#c9c3dc';
        return null;
      },
      cards(x, y) {
        const suits = ['#ff4d63', '#2b3245', '#ff4d63'];
        for (let i = 2; i >= 0; i--) {
          const turn = (i - 1) * 0.5, c = card(x, y, (i - 1) * 5, 0.6 + Math.abs(i - 1) * 1.4, turn, 3.6, 7);
          if (c) return Math.abs(c[0]) > 2.7 || Math.abs(c[1]) > 6.1 ? '#c4ccd8' : heart(c[0], -c[1] * (i % 2 ? 1 : -1), 0, -0.6, 1.7) ? suits[i] : '#ffffff';
        }
        return null;
      },
      decoy: (x, y) => doll(x, y, (u, v) => Math.abs(v + 3.8) < 0.5 && Math.abs(u) < 1.4, '#fff8e6', '#d9c9a0'),
      spring(x, y) {
        // A stone basin with something kind bubbling up in it
        if (oval(x, y, 0, 3, 9.6, 4.4)) return oval(x, y, 0, 2.2, 7.6, 2.9) ? (oval(x, y, -2, 1.6, 2.6, 0.9) ? '#ffffff' : '#ff9fae') : '#9aa7b0';
        if (y > 5 && y < 9.6 && Math.abs(x) < 6.6 - (y - 5) * 0.4) return y > 8.4 ? '#5f6e78' : '#7b8a94';
        if (heart(x, y, 0, -7, 2.6)) return y < -7.4 && x < 0 ? '#ffffff' : '#ff5f7d';
        return Math.abs(Math.abs(x) - 2.6 + (y + 6) * 0.3) < 0.9 && y > -4 && y < 2 ? '#ffd6dc' : null;
      },
      chalice(x, y) {
        const a = Math.abs(x);
        if (y > -8 && y < 1 && a < 6.4 - Math.max(0, y + 3) ** 2 * 0.24) return y < -5.6 ? (a < 5 ? '#ff4d63' : '#fff0b0') : oval(x, y, 0, -2.4, 2, 2) ? (x < -0.4 ? '#ffd1dc' : '#d8325f') : x < -2 ? '#ffe9a0' : '#f7c948';
        if (y >= 1 && y < 6.6 && a < 1.3) return '#c98a2a';
        if (oval(x, y, 0, 3.4, 2.4, 1.2)) return '#ffe9a0';
        return y >= 6.6 && y < 9 && a < 2 + (y - 5.6) * 1.4 ? (y > 8 ? '#c98a2a' : '#f7c948') : null;
      },
      angelhymn(x, y, col) {
        // An open book of songs with a note rising from it
        if (y > 0 && y < 8.6 && Math.abs(x) < 9.6) { const top = 1 + Math.abs(Math.abs(x) - 4.6) * 0.3; if (y < top) return null; return Math.abs(x) < 0.7 ? '#b59a62' : y > 7.2 ? col : Math.abs((y - top) % 2 - 0.6) < 0.5 && Math.abs(Math.abs(x) - 4.8) < 3 ? '#e2c98a' : '#ffffff'; }
        if (oval(x, y, -1.4, -2.6, 2.2, 1.7) || oval(x, y, 4.4, -4, 2.2, 1.7)) return GOLD[2];
        return Math.abs(x - 0.2) < 0.8 && y > -10 && y < -2.6 || Math.abs(x - 6) < 0.8 && y > -11 && y < -4 || x > 0 && x < 6.4 && Math.abs(y + 9.6 + x * 0.16) < 1 ? GOLD[1] : null;
      },
      angelfeather(x, y, col) {
        const u = (x - y) * 0.7071, v = (x + y) * 0.7071;
        if (Math.abs(v - u * u * 0.012) < 0.7 && u > -12 && u < 9) return u < -7 ? col : GOLD[2];
        const wide = u > -6.4 && u < 11 ? 4.6 * Math.sin((u + 6.4) / 17.4 * Math.PI) ** 0.7 : 0;
        return Math.abs(v) < wide && !(Math.floor(u * 0.9 + Math.abs(v)) % 5 === 0 && Math.abs(v) > 2) ? (v < 0 ? '#ffffff' : '#f0e2ba') : null;
      },
      demonbanner(x, y, col) {
        if (Math.abs(x + 6.6) < 1.1 && y > -11 && y < 11) return Math.floor(y + 20) % 5 ? IRON[1] : col;
        if (star(x, y, -6.6, -10, 2.4)) return '#ffb03f';
        if (x > -5.6 && x < 8.8 && y > -8.6 && y < 5 + Math.abs(x % 5 - 2.4) * 1.5) {
          if (Math.abs(Math.abs(x - 1.6) - 2) < 1.1 && Math.abs(y + 3) < 1.2) return '#ffd23f';
          if (Math.abs(y - 1) < 1 && Math.abs(x - 1.6) < 3.4) return Math.floor(x + 20) % 2 ? '#ffffff' : INK;
          return y < -7 ? col : x > 6 ? BLOOD[3] : BLOOD[2];
        }
        return null;
      },
      demonpact(x, y, col) {
        if (oval(x, y, 4.4, 5, 3.4, 3.4)) return oval(x, y, 4.4, 5, 1.6, 1.6) ? '#ff9a6a' : '#c81f3c';
        const edge = 6.6 + Math.sin(y * 1.7) * 0.7;
        if (Math.abs(y) < 9.6 && Math.abs(x) < edge) return Math.abs(y) > 8 ? '#a8703e' : y < 2 && Math.abs((y + 20) % 2.6 - 1) < 0.5 && x > -5 && x < 4.4 - (Math.floor(y + 20) % 5) ? '#5a2a30' : Math.abs(x) > edge - 1.2 ? '#c9a06a' : '#ecd3a0';
        return Math.abs(y) >= 9.6 && Math.abs(y) < 11 && Math.abs(x) < 8 ? col : null;
      },
      angelhalo(x, y, col) {
        const q = Math.hypot(x / 9.6, (y + 2) / 4.2);
        if (q < 1.1 && q > 0.72) return y < -2 ? GOLD[1] : q > 0.98 ? GOLD[2] : '#ffffff';
        for (const s of [-1, 1]) if (x * s > 5 && x * s < 11 && y > 1 && y < 9 - (x * s - 5) * 0.9) return Math.floor(y) % 3 ? '#ffffff' : '#e2d3ac';
        return star(x, y, 0, 6, 3.2) ? col : null;
      },
      angelrobe(x, y, col) {
        const a = Math.abs(x);
        if (a > 5.6 && a < 11.4 && y > -8.6 + (a - 5.6) * 0.3 && y < 5.6 - (a - 5.6) * 0.9 + (Math.floor(a) % 2) * 1.4) return Math.floor(a) % 3 === 2 ? '#e2d3ac' : '#ffffff';
        if (!(y > -9 && y < 10 && a < 5 + Math.max(0, y) * 0.34) || y < -6 && a < 2.2) return null;
        return a < 0.9 || y > 8.6 ? col : Math.abs(y + 0.6) < 1 ? GOLD[2] : x < -1.6 ? '#ffffff' : '#efe4c6';
      },
      angelskirt(x, y, col) {
        const a = Math.abs(x);
        if (y < -8.6 || y > 9 || a > (y < -4 ? 6 : 5.6 + (y + 4) * 0.36) || y > 0 && a < 1) return null;
        return y < -6.4 ? col : y > 7.6 ? GOLD[2] : Math.sin(x * 1.5) > 0.3 ? '#ffffff' : '#e8dab4';
      },
      angelsandals(x, y, col) {
        const s = x < 0 ? -1 : 1, q = (x - s * 5.2) * s;
        if (y > -8 && y < 1 && q > 1 && q < 6.4 && Math.abs(y + 3 - (q - 1) * -0.7) < 2.4 - q * 0.16) return '#ffffff';
        if (y > 6 && y < 8.4 && q > -3 && q < 5.4) return GOLD[3];
        return boot(x, y) && (Math.abs((y + 20) % 3.6 - 1) < 1 || y > 4 && q > 2.6) ? (y < -5 ? col : GOLD[1]) : boot(x, y) && Math.abs(q) < 2 ? '#f0c9a0' : null;
      },
      demonhorns(x, y, col) {
        const a = Math.abs(x);
        if (seg(a, y, 5, 0, 9.4, -4, 2) || seg(a, y, 9.4, -4, 8, -10.6, 1.5)) return y < -8.6 ? '#ffffff' : y < -4 ? '#f0d6b0' : '#b98a68';
        if (y > -5 && y < 8.6 && a < 7 - Math.max(0, y - 3) * 0.5) return Math.abs(a - 3) < 1.7 && Math.abs(y - 1.6 + a * 0.3) < 1.1 ? '#ffb03f' : a < 0.9 ? col : y > 5 && Math.floor(a) % 2 ? '#f4ead2' : x < -2 ? IRON[0] : y < -2 ? IRON[1] : IRON[2];
        return null;
      },
      demonplate(x, y, col) {
        const a = Math.abs(x);
        if (a > 6 && a < 11 && y > -10 + (a - 6) * 0.1 && y < -1.6 - (a - 6) * 0.3) return y < -8.4 && Math.floor(a) % 2 ? '#f4ead2' : a > 9.6 ? col : IRON[1];
        if (!vest(x, y)) return null;
        if (oval(x, y, 0, -0.4, 2.8, 2.8)) return Math.hypot(x, y + 0.4) < 1.4 ? '#fff0b0' : '#ff8f3d';
        return a < 0.7 && y > 2 || Math.abs(y - 4.6 - a * 0.3) < 0.8 ? '#ff4d4a' : y > 8 ? col : x < -2.4 ? IRON[0] : IRON[2];
      },
      demongreaves(x, y, col) {
        const a = Math.abs(x);
        if (y > -1.6 && y < 1.8 && a > 7 && a < 10.6 - Math.abs(y)) return '#f4ead2';
        if (!trousers(x, y)) return null;
        return y < -6.6 ? col : oval(a, y, 4.6, 0, 1.8, 1.8) ? '#ff8f3d' : Math.floor(y + 20) % 4 === 0 ? IRON[3] : x < -4 || x > 0 && x < 4 ? IRON[0] : IRON[2];
      },
      demonboots(x, y, col) {
        const s = x < 0 ? -1 : 1, q = (x - s * 5.2) * s;
        if (q > 4.6 && q < 7 && y > 4 && y < 8 && Math.abs(y - 6) < 7.4 - q) return '#f4ead2';
        if (y >= 8 && y < 9.6 && q > -3 && q < 5) return '#ff8f3d';
        return !boot(x, y) ? null : y < -5 ? col : Math.abs(y - 0.4) < 0.9 ? '#ff4d4a' : q < -1 ? IRON[3] : q < 1 ? IRON[1] : IRON[0];
      }
    };

    const UPRIGHT = {
      // The sun, wearing a ring of planets
      comet(x, y) {
        const d = Math.hypot(x, y), w = Math.atan2(y, x), k = Math.hypot(x / 11, (y - x * 0.35) / 3);
        if (k > 0.82 && k < 1.12 && (y - x * 0.35 > 0 || d > 6)) return Math.floor(w * 3 + 20) % 4 === 0 ? '#8ff5ff' : '#ffb8d2';
        if (d < 6) return step(FIRE, d / 9);
        return d < 6 + (Math.sin(w * 9) > 0.1 ? 3.6 : 1) ? (d > 8 ? '#e8472a' : '#ff8f3d') : null;
      },
      // A sky in a hoop, with the stars coming loose
      starmap(x, y) {
        const d = Math.hypot(x, y + 2);
        for (const [a, b, r] of [[-7, 8, 2.2], [0, 9.4, 1.8], [7, 7.6, 2.4]]) { if (star(x, y, a, b, r)) return '#fff6c9'; if (Math.abs(x - a) < 0.5 && y < b && y > b - 5 && d > 8.6) return '#8fa8ff'; }
        if (d > 8.8) return null;
        if (d > 7.4) return '#f7d86c';
        return star(x, y, -2, -4, 2.8) || star(x, y, 3.4, -1, 2) || star(x, y, -3.6, 2, 1.6) ? '#ffffff' : oval(x, y, 1, -1, 5, 2) ? '#7a4fc0' : oval(x, y, -1, 1, 6, 3) ? '#3f3a9a' : '#1d1a55';
      },
      // Two teardrops of sand going round each other for ever
      hourglass(x, y) {
        const w = Math.atan2(y, x), d = Math.hypot(x, y);
        if (d > 10.8) return null;
        if (d > 9.4) return Math.floor(w * 6 / Math.PI + 12) % 2 ? '#f7d86c' : '#fff6c9';
        if (oval(x, y, 0, -4.4, 1.6, 1.6)) return '#5a7fd0';
        if (oval(x, y, 0, 4.4, 1.6, 1.6)) return '#ffd98a';
        const light = oval(x, y, 0, -4.4, 4.6, 4.6) || x > 0 && !oval(x, y, 0, 4.4, 4.6, 4.6);
        return light ? (noise(Math.round(x) + 40, Math.round(y) + 40) > 0.8 ? '#ffffff' : '#ffd98a') : noise(Math.round(x) + 50, Math.round(y) + 50) > 0.85 ? '#a9c8ff' : '#33458f';
      },
      // A cat made of smoke
      smoke(x, y) {
        const a = Math.abs(x);
        if (Math.abs(a - 2.8) < 1.3 && Math.abs(y + 1) < 1.1) return '#ffe45c';
        if (a > 2.4 && a < 6.8 && y > -10.4 && y < -4 && a - 2.4 > (-y - 6) * 0.2 && 6.8 - a > (-y - 5) * 0.5) return y > -7 && Math.abs(a - 4.6) < 1 ? '#c08cf5' : '#3a2f5e';
        if (oval(x, y, 0, -0.6, 7.2, 5.6)) return y > 2 && a < 0.9 ? '#ffb8d2' : y < -3 ? '#54467f' : '#3a2f5e';
        const w = Math.sin(y * 1.1) * 1.8;
        return y >= 4 && y < 11 && Math.abs(x - w) < 6.4 - (y - 4) * 0.7 ? (Math.floor(y + x + 40) % 3 ? '#6c5ca0' : '#a89ad0') : null;
      },
      // Five cards in a crown
      cards(x, y) {
        for (const i of [2, 1, 3, 0, 4]) {
          const w = (i - 2) * 0.42, c = card(x, y, Math.sin(w) * 9, 6 - Math.cos(w) * 9, w, 2.6, 5);
          if (c) return Math.abs(c[0]) > 1.8 || Math.abs(c[1]) > 4.2 ? '#f7d86c' : Math.abs(c[0]) + Math.abs(c[1]) < 1.8 ? ['#ff4d63', '#c08cf5', '#ff4d63', '#6fdfe0', '#ff4d63'][i] : '#ffffff';
        }
        if (y > 5 && y < 9.6 && Math.abs(x) < 6) return y < 6.2 ? '#fff6c9' : star(x, y, 0, 7.6, 2) ? '#ff4d63' : '#d8a02a';
        return null;
      },
      // Two paper people holding hands
      decoy(x, y) {
        const s = x < 0 ? -1 : 1, q = x * s - 5.4;
        if (heart(x, y, 0, -1, 1.7)) return '#ff5f7d';
        if (oval(q, y, 0, -5.4, 3.4, 3.4)) return Math.abs(Math.abs(q) - 1.3) < 0.6 && Math.abs(y + 5.8) < 0.8 ? INK : s < 0 ? '#ffffff' : '#c9e8ff';
        if (Math.abs(q) < 2.4 + (y + 2) * 0.3 && y > -2.4 && y < 6) return s < 0 ? (y > 4.6 ? '#ffb8d2' : '#fff0f5') : y > 4.6 ? '#7fb8f0' : '#e0f2ff';
        if (Math.abs(y - 0.6) < 1.1 && Math.abs(q) < 5.8) return s < 0 ? '#ffd1dc' : '#a9d4ff';
        return y >= 6 && y < 10 && Math.abs(Math.abs(q) - 1.8) < 1.1 ? (s < 0 ? '#ffb8d2' : '#7fb8f0') : null;
      },
      // Three bowls, one above another, always overflowing
      spring(x, y) {
        for (const [b, r] of [[-5, 3.6], [0.4, 6.4], [6.4, 10]]) { if (oval(x, y, 0, b, r, 1.7)) return oval(x, y, 0, b - 0.4, r - 1.4, 0.9) ? '#ffffff' : '#ffd23f'; if (y > b && y < b + 4 && Math.abs(Math.abs(x) - r + 1) < 0.8) return Math.floor(y + 20) % 2 ? '#ffffff' : '#ff9fae'; }
        if (heart(x, y, 0, -9.6, 1.9)) return '#ff5f7d';
        return Math.abs(x) < 1.6 && y > -5 && y < 10 ? '#f0a83a' : null;
      },
      // A cup with a whole garden of roses in it
      chalice(x, y) {
        const a = Math.abs(x);
        for (const [i, [b, c]] of [[-4.4, -6.4], [4.4, -6.4], [0, -8]].entries()) if (oval(x, y, b, c, 3.2, 3)) { const d = Math.hypot(x - b, y - c); return d < 1 ? '#7a1230' : Math.sin(d * 2.6 + Math.atan2(y - c, x - b)) > 0 ? '#ff5f7d' : ['#d8325f', '#d8325f', '#ff8fa8'][i]; }
        if (y > -5.6 && y < -3.6 && a < 9 && Math.floor(a) % 3) return '#7fbf4d';
        if (y > -4 && y < 3 && a < 6 - Math.max(0, y) * 1.1) return x < -2 ? '#ffffff' : Math.abs(y + 1) < 0.8 ? '#ff5f7d' : '#c9d2ff';
        if (Math.abs(a - 7.4) < 0.9 && Math.abs(y + 1) < 2.4 || Math.abs(y - 1.6) < 0.8 && a > 5 && a < 7.4) return '#8fa8ff';
        return y >= 3 && y < 10 && a < 1.2 + Math.max(0, y - 6.6) * 1.5 ? (y > 9 ? '#8fa8ff' : '#e6ebff') : null;
      },
      // A dove with a ribbon of music
      angelhymn(x, y) {
        if (oval(x, y, 7, -5, 2.6, 2.4)) return Math.abs(x - 7.6) < 0.6 && Math.abs(y + 5.4) < 0.6 ? INK : '#ffffff';
        if (x > 9 && x < 11.6 && Math.abs(y + 4.8) < (11.6 - x) * 0.6) return '#ffb03f';
        if (oval(x, y, 1.6, -1, 6, 3.4)) return y > 0.6 ? '#e8dab4' : '#ffffff';
        if (x > -5 && x < 4 && y > -11 && y < -2 && y > -11 + Math.abs(x + 2) * 1.2) return Math.floor(x + 20) % 3 ? '#ffffff' : '#ffe27a';
        if (x < -3 && x > -10.6 && Math.abs(y - 0.6) < (-x - 2) * 0.36) return Math.floor(y + 20) % 2 ? '#ffffff' : '#ffe9a0';
        const w = 7 + Math.sin(x * 0.7) * 1.6;
        return Math.abs(y - w) < 1 && Math.abs(x) < 10 ? '#ff9fae' : oval(x, y, -6, w - 2, 1.4, 1.2) || oval(x, y, 3, w - 2.4, 1.4, 1.2) ? '#f7c948' : null;
      },
      // An open hand made of light with a feather resting on it
      angelfeather(x, y) {
        const u = x * 0.5 - y * 0.87, v = x * 0.87 + y * 0.5;
        if (u > -1 && u < 11 && Math.abs(v) < 3.4 * Math.sin((u + 1) / 12 * Math.PI) ** 0.7) return Math.abs(v) < 0.6 ? '#ffc24a' : v < 0 ? '#ffffff' : '#d6f1ff';
        for (let i = 0; i < 4; i++) if (seg(x, y, -5 + i * 3, 5, -7.6 + i * 4.6, -0.6 - (i === 1 || i === 2 ? 1.6 : 0), 1.3)) return '#fff0b0';
        if (oval(x, y, -0.6, 6.6, 6.2, 3.6)) return y > 8 ? '#f0a83a' : '#ffe27a';
        return seg(x, y, 5, 7, 9.4, 3, 1.4) ? '#fff0b0' : null;
      },
      // A face carved in fire on a broken spear
      demonbanner(x, y) {
        if (Math.abs(x) < 1 && y > 4) return '#5a2a30';
        const top = -8 + Math.abs(Math.sin(x * 0.9)) * 3, a = Math.abs(x);
        if (a < 9 - Math.max(0, y) * 0.6 && y > top - (9 - a) * 0.3 && y < 5) {
          if (a > 1.6 && a < 5.6 && Math.abs(y + 2 + a * 0.4 - 1) < 1.2) return '#ffffff';
          if (y > 0.6 && y < 3 && a < 4.6) return Math.floor(a) % 2 ? '#fff0b0' : INK;
          return y < -6 ? '#ffd23f' : y < -3 ? '#ff8f3d' : a > 6 ? '#8a1230' : '#e8274a';
        }
        return a < 6 && Math.abs(y - 6) < 0.9 ? '#f4ead2' : null;
      },
      // A heart in chains, still burning
      demonpact(x, y) {
        if (Math.abs(y + x * 0.5 - 1) < 1 && Math.abs(x) < 9.4 || Math.abs(y - x * 0.5 - 1) < 1 && Math.abs(x) < 9.4) return Math.floor(x + 20) % 3 ? '#c4ccd8' : '#6a7183';
        if (heart(x, y, 0, -1, 7)) return oval(x, y, -3, -2.4, 1.6, 1.6) ? '#ffd1dc' : y > 4 ? '#7a1230' : x > 3 ? '#a81f3c' : '#e8274a';
        return y < -4 && y > -11.4 + Math.abs(Math.sin(x * 1.3)) * 4 && Math.abs(x) < 5.6 ? (y > -7 ? '#ffd23f' : '#ff8f3d') : null;
      },
      // A sunrise you can wear
      angelhalo(x, y) {
        const d = Math.hypot(x, y - 4), w = Math.atan2(y - 4, x);
        if (y > 4.6 && y < 7.4 && Math.abs(x) < 9.6) return y < 5.6 ? '#ffffff' : '#ffc24a';
        if (y > 4.6) return null;
        if (d < 4) return d < 2.2 ? '#ffffff' : '#fff0b0';
        if (d > 5 && d < 6.6) return '#ff9fae';
        return d > 7.4 && d < (Math.cos(w * 14) > 0 ? 12 : 9) ? (d > 10 ? '#ffb03f' : '#ffe27a') : null;
      },
      // Six wings and no body to speak of
      angelrobe(x, y) {
        const a = Math.abs(x);
        if (star(x, y, 0, -1, 4)) return '#fff6c9';
        for (const [b, slope, c] of [[-4, -0.75, '#ffffff'], [1, -0.1, '#ffe9a0'], [5, 0.5, '#ffd0a0']]) if (a > 1.4 && a < 11.4 && Math.abs(y - b - (a - 1.4) * slope) < 2.6 - a * 0.14 + (Math.floor(a) % 2) * 0.5) return Math.floor(a) % 4 === 3 ? '#e2b85a' : c;
        return a < 1.6 && y > -6 && y < 9 ? '#ffc24a' : null;
      },
      // A skirt of falling petals
      angelskirt(x, y) {
        const a = Math.abs(x);
        if (y > -9 && y < -6 && a < 6) return y < -8 ? '#ffffff' : '#ffc24a';
        for (let r = 2; r >= 0; r--) { const top = -6 + r * 4.4, n = 4 + r, w = (6 + r * 2) * 2 / n; for (let i = 0; i < n; i++) { const c = -(6 + r * 2) + w * (i + 0.5); if (oval(x, y, c, top + 2.4, w * 0.6, 3.6)) return Math.abs(x - c) < 0.6 ? '#ffb8c4' : ['#ffffff', '#fff0f0', '#ffe0d6'][r]; } }
        return null;
      },
      // Sandals with a cloud under each and a wing on every side
      angelsandals(x, y) {
        const s = x < 0 ? -1 : 1, q = (x - s * 5.2) * s;
        if (oval(q, y, 0, 8, 5, 2.2) || oval(q, y, 2.6, 6.8, 2.4, 1.8)) return y > 8.6 ? '#a9d4ff' : '#ffffff';
        if (q > 1 && q < 7 && y > -9 && y < 2 && Math.abs(y + 2 + q * 0.9) < 2.8 - q * 0.1) return Math.floor(q) % 2 ? '#ffffff' : '#ffe9a0';
        return Math.abs(q) < 2.4 && y > -6 && y < 6 ? (Math.floor(y + 20) % 3 ? '#ffc24a' : '#fff6c9') : null;
      },
      // A volcano between two horns
      demonhorns(x, y) {
        const a = Math.abs(x);
        if (seg(a, y, 5, 3, 10.4, -2, 2.2) || seg(a, y, 10.4, -2, 7, -10.6, 1.6)) return y < -7 ? '#ff8f3d' : y < -2 ? '#5a1c30' : '#2a0f20';
        if (y > -5 && y < 9 && a < 3 + (y + 5) * 0.4) return y < -3 ? '#ffd23f' : Math.abs(x - Math.sin(y * 1.2) * 1.6) < 0.9 ? '#ff8f3d' : Math.abs(a - 3) < 1.4 && Math.abs(y - 4) < 1.1 ? '#fff0b0' : '#4a1c30';
        return y <= -5 && y > -11 && a < 1.6 + Math.sin(y * 2) * 0.8 ? '#ff4d4a' : null;
      },
      // A furnace with its door open
      demonplate(x, y) {
        const a = Math.abs(x);
        if (a > 6.4 && a < 9 && y > -11.4 && y < -5) return y < -9.6 ? '#c9c3dc' : '#4a1c30';
        if (y < -7 || y > 9.6 || a > 8.4 - (y < -5 ? 1 : 0)) return null;
        if (oval(x, y, 0, 2, 5, 5)) return Math.abs(x % 2.6) < 0.7 && y < 5 ? '#2a0f20' : step(FIRE, 0.1 + Math.hypot(x, y - 5) / 9);
        return oval(x, y, 0, 2, 6.2, 6.2) ? '#f7c948' : a > 7 || y > 8.4 ? '#2a0f20' : (Math.abs(a - 6.8) < 0.8 && Math.floor(y + 20) % 4 === 0) ? '#ffb03f' : '#6a3446';
      },
      // Two basalt columns with lava between the blocks
      demongreaves(x, y) {
        const s = x < 0 ? -1 : 1, q = (x - s * 5) * s, lean = Math.abs(q) < 3.4 + (y > 6 ? 1.4 : 0);
        if (y > -10 && y < -7 && Math.abs(x) < 9) return '#ffb03f';
        if (!lean || y <= -7 || y > 10) return null;
        const row = Math.floor((y + 20) / 3.6);
        return (y + 20) % 3.6 < 0.9 ? '#ff8f3d' : Math.abs(q - (row % 2 ? 1 : -1)) < 0.5 ? '#ff4d4a' : q < 0 ? '#7a6a78' : '#4a3a4a';
      },
      // Hooves shod with lightning
      demonboots(x, y) {
        const s = x < 0 ? -1 : 1, q = (x - s * 5.2) * s;
        if (y > 7 && y < 10 && Math.abs(q) < 5) return Math.abs(q) < 0.9 ? INK : '#ffe45c';
        if (y > 1 && y <= 7 && Math.abs(q) < 2.4 + (y - 1) * 0.4) return Math.abs(q) < 0.5 && y > 4 ? INK : y < 2.6 ? '#ff8f3d' : '#3a1628';
        if (y > -9 && y <= 1 && Math.abs(q) < 2.6) return Math.abs(q - Math.sin(y * 1.6) * 1.2) < 0.7 ? '#ffe45c' : '#8a2436';
        return y > -2 && y < 3 && Math.abs(q) < 5 && Math.sin(q * 3) > 0.4 ? '#ff4d4a' : null;
      }
    };

    // Worn on the body. Letters stand for colours: see metal() in hero.js.
    const mid = x => Math.abs(x - 5.5);
    const helm = (d, x, y) => y === 0 && mid(x) < 2 ? 'm' : y > 0 && y < 4 && mid(x) < (y === 1 ? 3 : 4) ? (y === 3 ? 'd' : mid(x) < 1 ? 't' : 'm') : y > 3 && y < 7 && (d === 'up' ? mid(x) < 4 : d === 'side' ? x > 1 && x < 5 : mid(x) === 3.5) ? 'd' : null;
    const HEAD = {
      angelhalo: (d, x, y) => y === -2 && mid(x) < 3 || y === -1 && mid(x) === 3.5 || y === 0 && mid(x) < 3 ? (y === 0 ? 't' : 'w') : null,
      haloed: (d, x, y) => mid(x) < 6.6 && [[0, -5], [2, -5], [4, -4], [5, -2], [6, 0]].some(([a, b]) => Math.floor(mid(x)) === a && y === b) ? 't' : y === -2 && mid(x) < 3 || y === -1 && mid(x) === 3.5 || y === 0 && mid(x) < 3 ? 'w' : null,
      demonhorns: (d, x, y) => mid(x) === 4.5 && y > 0 && y < 3 || mid(x) === 5.5 && y > -3 && y < 1 ? 'w' : helm(d, x, y),
      hornedking: (d, x, y) => mid(x) === 4.5 && y > 0 && y < 3 || mid(x) === 5.5 && y > -2 && y < 2 || mid(x) === 6.5 && y > -5 && y < 0 ? (y < -2 ? 't' : 'w') : y < 0 && y > -4 && mid(x) < 1 ? 'x' : helm(d, x, y)
    };
    const wings = (x, y, far) => mid(x) > 3.6 && mid(x) < far && y > 9 - mid(x) * 0.9 && y < 12.6 - Math.abs(mid(x) - 5) * 1.1 ? (Math.floor(mid(x)) % 2 ? 'w' : 'l') : null;
    const gown = (x, y) => y > 11 && y < 15 && mid(x) < 3.6 + (y - 12) * 0.5 ? (mid(x) < 1 ? 't' : x > 6 ? 'd' : 'm') : mid(x) < 1 && y === 9 ? 't' : null;
    const BODY = {
      angelrobe: (x, y) => wings(x, y, 6.6) || gown(x, y), wingspread: (x, y) => wings(x, y, 9) || gown(x, y),
      demonplate: (x, y) => mid(x) > 3 && mid(x) < 6.6 && y > 4 && y < 9 ? (y === 5 ? (x % 2 ? 'w' : 'l') : mid(x) > 5.4 ? 'd' : 'm') : mid(x) < 1 && y === 9 ? 't' : null,
      heartoflava: (x, y) => mid(x) > 3 && mid(x) < 7.6 && y > 3 && y < 9 ? (y === 4 ? (x % 2 ? 't' : null) : mid(x) > 5.4 ? 'd' : 'm') : mid(x) < 2 && y > 7 && y < 11 ? 'x' : null
    };
    const FEET = {
      angelsandals: (x, y) => mid(x) === 4.5 && y === 12 || mid(x) === 5.5 && y === 11 ? 'w' : null, cloudwalk: (x, y) => mid(x) === 4.5 && y > 11 || mid(x) === 5.5 && y === 11 || y === 14 && mid(x) < 6 && mid(x) > 0.6 ? 'w' : null,
      demonboots: (x, y) => y === 14 && mid(x) === 4.5 ? 'w' : mid(x) === 4.5 && y === 12 ? 't' : null, hoofbeat: (x, y) => y === 14 && mid(x) > 0.6 && mid(x) < 5.6 ? 't' : mid(x) === 4.5 && y > 11 ? 'd' : null
    };
    const LEGS = {
      angelskirt: (x, y) => y > 10 && y < 14 && mid(x) < 3.6 + (y - 11) * 0.5 ? (y === 13 ? 't' : x % 2 ? 'l' : 'm') : null,
      demongreaves: (x, y) => y === 12 && mid(x) > 2 && mid(x) < 5 ? (mid(x) > 4 ? 'w' : 't') : null
    };
    const both = (a, b) => ({ ...a, ...b });
    for (const id of DATA.types.gambler.trees) HELD_ETHEREAL[id] = legacy;
    return { HELD: both(was.HELD, HELD), HELD_ETHEREAL: both(was.HELD_ETHEREAL, HELD_ETHEREAL), ICON: both(was.ICON, ICON), UPRIGHT: both(was.UPRIGHT, UPRIGHT), HEAD: both(was.HEAD, HEAD), BODY: both(was.BODY, BODY), FEET: both(was.FEET, FEET), LEGS: both(was.LEGS, LEGS) };
  };
}
