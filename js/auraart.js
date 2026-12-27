// Draws the Aura set. Ordinary pieces first, then the shapes they take as ethereals. Loads before art.js.
// In HELD and HELD_ETHEREAL, u runs from the grip to the tip and v runs across. The rest are drawn upright from the middle.
globalThis.AuraArt = ({ oval, noise, INK }) => {
  // Light that runs through every piece: white, ice blue, violet and pink
  const GLOW = ['#ffffff', '#c9f7ff', '#7fdcff', '#8fa8ff', '#b98cf5', '#ff9fdc'], STEEL = ['#f2f6ff', '#b9c4e6', '#6f79b8', '#3d3f7a'];
  const glow = k => GLOW[Math.max(0, Math.min(5, Math.floor(k * 6)))], steel = k => STEEL[Math.max(0, Math.min(3, Math.floor(k * 4)))];
  const seg = (u, v, a, b, c, d, w) => { const x = c - a, y = d - b, t = Math.max(0, Math.min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y))); return Math.hypot(u - a - x * t, v - b - y * t) < w; };
  const ring = (x, y, a, b, r, w) => Math.abs(Math.hypot(x - a, y - b) - r) < w;
  const star = (x, y, a, b, r) => { const p = Math.abs(x - a), q = Math.abs(y - b); return p + q < r * 0.55 || p < 0.8 && q < r || q < 0.8 && p < r; };

  const HELD = {
    auralance(u, v, col) {
      const a = Math.abs(v), tip = u > 4 && u < 15 && a < (15 - u) * 0.34 + 0.4;
      if (tip) return a < 0.8 ? '#ffffff' : glow(0.25 + (15 - u) * 0.055);
      if (u > 2 && u <= 4.4 && a < 4.6 - Math.abs(u - 3) * 1.4) return a < 1.4 ? col : steel(0.3 + a * 0.1);
      if (u > -15 && u <= 2 && a < 1.2) return Math.floor(u + 20) % 5 === 0 ? col : steel(v < 0 ? 0.3 : 0.6);
      return oval(u, v, -14.4, 0, 2, 2) ? col : null;
    },
    auraboomerang(u, v, col) {
      const one = seg(u, v, 7, 0, -4, -8.4, 2.5), two = seg(u, v, 7, 0, -4, 8.4, 2.5);
      if (!one && !two) return null;
      const d = Math.hypot(u - 7, v);
      return d < 2 ? '#ffffff' : d > 11.4 ? col : seg(u, v, 6, 0, -4, one ? -7.8 : 7.8, 0.9) ? '#ffffff' : glow(0.2 + d * 0.06);
    },
    aurapulser(u, v, col) {
      const a = Math.abs(v);
      if (ring(u, v, 2, 0, 5.2, 1) || oval(u, v, 2, 0, 3.4, 3.4)) return oval(u, v, 1.4, -0.8, 1.6, 1.6) ? '#ffffff' : ring(u, v, 2, 0, 5.2, 1) ? steel(0.2 + (v + 5) * 0.07) : glow(0.3 + Math.hypot(u - 2, v) * 0.13);
      if (u > 6 && u < 13 && a < 3.6 + (u > 10.6 ? 1 : 0)) return a < 1.6 ? glow((13 - u) * 0.1) : u > 10.6 ? col : steel(v < 0 ? 0.15 : 0.6);
      if (u > -12 && u < -2.6 && v > -3 && v < 2.6) return u > -7 && u < -5 ? col : steel(0.2 + (v + 3) * 0.12);
      if (seg(u, v, -8, 2, -10, 7, 1.7)) return '#3d3f7a';
      return null;
    }
  };
  const HELD_ETHEREAL = {
    // A lance of sunrise: a split crystal head with wings of light
    dawnpoint(u, v) {
      const a = Math.abs(v);
      if (star(u, v, 13, 0, 3)) return '#ffffff';
      if (u > 3 && u < 13 && a < (13.4 - u) * 0.42 && a > (u - 3) * 0.05) return a < 1 ? '#fff6c9' : glow(0.3 + (13 - u) * 0.05);
      if (u > -3 && u < 6 && Math.abs(a - 4.6 - (3 - u) * 0.45) < 1.1) return u > 3 ? '#ffffff' : '#ff9fdc';
      if (oval(u, v, 1.4, 0, 2.2, 2.6)) return '#f7d86c';
      if (u > -15 && u < 1 && a < 1.2) return Math.floor(u + v * 1.6 + 30) % 4 < 2 ? '#8fa8ff' : '#e6fbff';
      return star(u, v, -14, 0, 2.6) ? '#f7d86c' : null;
    },
    // Three arms, each ending in a small moon
    homespun(u, v) {
      for (let i = 0; i < 3; i++) {
        const w = i * 2.094, x = Math.cos(w) * 10, y = Math.sin(w) * 10;
        if (oval(u, v, x, y, 2.6, 2.6)) return oval(u, v, x - 0.6, y - 0.6, 1.2, 1.2) ? '#ffffff' : '#ffe9a0';
        if (seg(u, v, 0, 0, x, y, 2.2 - 0.05 * Math.hypot(u, v))) return Math.hypot(u, v) < 2.6 ? '#ffffff' : glow(0.15 + Math.hypot(u, v) * 0.08);
      }
      return ring(u, v, 0, 0, 5.6, 0.8) ? '#ff9fdc' : null;
    },
    // A star held between two prongs
    pulsewave(u, v) {
      const a = Math.abs(v);
      if (oval(u, v, 6, 0, 4, 4)) return Math.hypot(u - 5.4, v + 0.6) < 1.7 ? '#ffffff' : Math.hypot(u - 6, v) < 2.8 ? '#fff0c2' : '#ff9fdc';
      if (star(u, v, 6, 0, 6.6)) return '#fff6c9';
      if (u > -1 && u < 13 && Math.abs(a - 6.8 + Math.max(0, u - 8) * 0.7) < 1.3) return u > 9 ? '#ffffff' : v < 0 ? '#c9d2ff' : '#6f79b8';
      if (u > -3 && u <= 0 && a < 7.6) return a < 2 ? '#f7d86c' : '#6f79b8';
      if (u > -13 && u <= -3 && v > -2.8 && v < 2.4) return Math.floor(u + 20) % 4 === 0 ? '#ff9fdc' : v < -1 ? '#c9d2ff' : '#3d3f7a';
      return seg(u, v, -9, 2, -11, 7, 1.7) ? '#2a2358' : null;
    }
  };

  const trousers = (x, y) => y > -9 && y < 9 && (y < -4 ? Math.abs(x) < 7.4 : Math.abs(Math.abs(x) - 4.4 - (y + 4) * 0.06) < 3);
  const boot = (x, y) => { const q = Math.abs(x) - 5.2, s = x < 0 ? -1 : 1; return y > -7 && y < 3 && Math.abs(q) < 2.7 || y >= 3 && y < 8 && (x - s * 5.2) * s > -2.8 && (x - s * 5.2) * s < 5; };
  const vest = (x, y) => y > -9 && y < 9.6 && Math.abs(x) < 6.6 + Math.max(0, y) * 0.24 && !(y < -5.6 && Math.abs(x) < 2.6);
  const ICON = {
    auradome(x, y, col) {
      if (y > 5 && y < 9 && Math.abs(x) < 9 - (y - 5) * 0.8) return y < 6.4 ? col : steel(0.3 + (x + 8) * 0.04);
      const d = Math.hypot(x, y - 5);
      if (d < 11.4 && y <= 5) return d > 10 ? '#ffffff' : oval(x, y, -4, -1.6, 1.6, 3) ? '#ffffff' : oval(x, y, 0, 3, 2.6, 2.6) ? '#fff6c9' : (Math.floor(x + y + 40) % 5 === 0 || Math.floor(x - y + 40) % 5 === 0) ? '#c9f7ff' : glow(0.4 + d * 0.035);
      return null;
    },
    aurahealer(x, y, col) {
      // A lantern with a heart of light in it
      const heart = oval(x, y, -1.8, 0, 2.3, 2.3) || oval(x, y, 1.8, 0, 2.3, 2.3) || y > 0 && y < 5 && Math.abs(x) < 4 - y * 0.85;
      if (heart) return oval(x, y, -2, -0.6, 1, 1) ? '#ffffff' : '#ff7fae';
      if (oval(x, y, 0, 1.4, 7.4, 8)) return oval(x, y, 0, 1.4, 6, 6.6) ? (x + y < -4 ? '#ffffff' : '#c9f7ff') : steel(0.2 + (x + 7) * 0.05);
      if (y > -9 && y < -5.6 && Math.abs(x) < 3.4 || y > 8 && y < 11 && Math.abs(x) < 5) return col;
      return ring(x, y, 0, -9, 2.6, 0.8) && y < -8 ? col : null;
    },
    auracirclet(x, y, col) {
      const q = Math.hypot(x / 9.4, (y - 1) / 4.4);
      if (oval(x, y, 0, 4.4, 2.2, 2.6)) return oval(x, y, -0.5, 3.6, 0.9, 1) ? '#ffffff' : col;
      if (q < 1.12 && q > 0.76) return y < 0 ? steel(0.5) : glow(0.1 + (x + 9) * 0.045);
      for (const [a, h] of [[-5.6, 5], [0, 8], [5.6, 5]]) if (y < -1.4 + Math.abs(a) * 0.3 && y > 1.6 - h - 3 && Math.abs(x - a) < (y + h + 2) * 0.24) return y < -h + 1 ? '#ffffff' : '#7fdcff';
      return null;
    },
    auramantle(x, y, col) {
      const a = Math.abs(x);
      if (a > 6 && a < 10.6 - Math.abs(y + 3) * 0.35 && y > -8.6 && y < 8) return glow(0.25 + (y + 8) * 0.05);
      if (!vest(x, y)) return null;
      if (star(x, y, 0, 0, 3.4)) return '#ffffff';
      return a < 0.8 || y > 8 ? col : Math.abs(y - Math.sin(x * 0.7) * 1.2 - 4.4) < 0.8 ? '#ff9fdc' : steel(0.12 + (x + 6) * 0.05);
    },
    auragreaves(x, y, col) {
      if (!trousers(x, y)) return null;
      return y < -6.6 ? col : Math.abs(y + 0.6 + Math.sin(x) * 0.6) < 0.8 || Math.abs(y - 5 + Math.sin(x) * 0.6) < 0.8 ? '#7fdcff' : steel(0.12 + ((x + 20) % 9) * 0.07);
    },
    aurastriders(x, y, col) {
      const s = x < 0 ? -1 : 1, q = (x - s * 5.2) * s;
      if (y > -6 && y < 1 && q < -2.2 && q > -5.6 - y * 0.2 && Math.abs(y + 3 + q * 0.6) < 2) return '#c9f7ff';
      return !boot(x, y) ? null : y < -5 ? col : y > 6 ? '#ffffff' : Math.abs(y - 1) < 0.8 ? '#ff9fdc' : steel(0.12 + (q + 3) * 0.1);
    }
  };
  const UPRIGHT = {
    // Two domes, one inside the other, with stars between them
    stillglass(x, y) {
      if (y > 6 && y < 10 && Math.abs(x) < 10 - (y - 6)) return y < 7.4 ? '#ffffff' : '#3d3f9a';
      const d = Math.hypot(x, y - 6);
      if (y > 6 || d > 12) return null;
      if (d > 10.8) return '#ffffff';
      if (star(x, y, -5, -1.4, 2) || star(x, y, 5.6, 0, 1.8) || star(x, y, 0.4, -3, 2)) return '#fff6c9';
      return d < 5.6 && d > 4.4 ? '#ff9fdc' : d <= 4.4 ? (d < 2 ? '#ffffff' : '#ffe9a0') : ['#1d2a6b', '#2f4ba0', '#4f8fd0'][Math.floor((y + 6) / 4.2)] || '#4f8fd0';
    },
    // A winged bell with a heart for a clapper
    mercy(x, y) {
      const a = Math.abs(x);
      if (oval(x, y, -1.2, 7.6, 1.6, 1.6) || oval(x, y, 1.2, 7.6, 1.6, 1.6) || y > 7.6 && y < 10.6 && a < 2.8 - (y - 7.6)) return '#ff5f8d';
      if (y > -7 && y < 6 && a < 2.4 + (y + 7) ** 1.5 * 0.1) return y > 4 ? '#ffffff' : y > 1 && y < 2.4 ? '#ff9fdc' : x < -1 ? '#fff6c9' : '#f7d86c';
      if (ring(x, y, 0, -8.4, 1.8, 0.8)) return '#ffffff';
      return a > 3 && a < 11.4 && y < 1 - (a - 3) * 0.2 && y > -3 - (a - 3) * 0.75 + (Math.floor(a) % 3 === 0 ? 1.6 : 0) ? (Math.floor(a) % 3 ? '#e6fbff' : '#8fa8ff') : null;
    },
    // A ring of light with rays all the way round and nothing holding it up
    halo(x, y) {
      const q = Math.hypot(x / 9, (y + 1) / 5.2), w = Math.atan2((y + 1) / 5.2, x / 9);
      if (q > 0.72 && q < 1.04) return q < 0.86 ? '#ffffff' : '#ffe9a0';
      if (q >= 1.04 && q < (Math.cos(w * 9) > 0.55 ? 1.5 : 1.04)) return q > 1.3 ? '#ff9fdc' : '#c9f7ff';
      return star(x, y, 0, 7.4, 3) ? '#ffffff' : null;
    },
    // A cloak of northern lights
    lightweave(x, y) {
      const a = Math.abs(x), edge = 7 + (y + 9) * 0.22 + Math.sin(y * 0.9) * 0.8;
      if (y < -8.6 || y > 10 - Math.abs(Math.sin(x * 0.8)) * 2.6 || a > edge || y < -5 && a < 2.6) return null;
      if (oval(x, y, 0, -4, 1.8, 1.8)) return '#ffffff';
      if (a > edge - 1.2) return '#e6fbff';
      const w = Math.sin(x * 0.55 + Math.sin(y * 0.35) * 1.6);
      return w > 0.55 ? '#7ff0c8' : w > 0 ? '#5fb4e8' : w > -0.6 ? '#7a5fd0' : '#ff9fdc';
    },
    shimmerstep(x, y) {
      if (Math.abs(x) > 7 && Math.abs(x) < 10.4 && y > -7 && y < 7 && Math.sin(y * 0.9 + x) > 0.35) return '#7ff0c8';
      if (!trousers(x, y)) return null;
      if (y < -6.4) return '#ffe9a0';
      return ['#7ff0c8', '#7fdcff', '#8fa8ff', '#b98cf5', '#ff9fdc'][((Math.floor((y + Math.abs(x) * 0.8 + 20) / 2.2) % 5) + 5) % 5];
    },
    lightfoot(x, y) {
      const s = x < 0 ? -1 : 1, q = (x - s * 5.2) * s;
      if (y >= 8 && y < 10 && q > -4 && q < 6) return Math.floor(x + 40) % 3 ? '#ffe9a0' : '#ffffff';
      if (y > -10 && y < 2 && q < -1.6 && q > -6 && Math.abs(y + 3 + q * 1.1) < 3 + (Math.floor(y + 20) % 2)) return y < -5 ? '#ffffff' : '#ffe9a0';
      return !boot(x, y) ? null : star(x, y, s * 5.2, -1, 2.2) ? '#ffffff' : y < -5 ? '#ffe9a0' : q > 1 ? '#ff8fb8' : q > -1 ? '#ffb469' : '#fff0c2';
    }
  };

  // Worn on the body. Letters stand for colours: see metal() in hero.js.
  const mid = x => Math.abs(x - 5.5);
  const HEAD = {
    auracirclet: (d, x, y) => y === 2 && mid(x) < 4 ? (mid(x) < 1 ? 't' : 'l') : y === 1 && [0.5, 3.5].includes(mid(x)) ? 'l' : y === 0 && mid(x) < 1 ? 'w' : null,
    halo: (d, x, y) => y === -3 && mid(x) < 3 || y === -2 && mid(x) === 3.5 || y === -1 && mid(x) < 3 ? (y === -1 ? 'w' : 't') : y === -5 && mid(x) < 1 || y === -4 && mid(x) === 4.5 ? 'w' : null
  };
  const BODY = {
    auramantle: (x, y) => mid(x) > 3 && mid(x) < 5.6 && y > 5 && y < 9 ? (y === 6 ? 'w' : 'l') : mid(x) < 1 && y === 9 ? 't' : null,
    lightweave: (x, y) => mid(x) > 3.4 && mid(x) < 4.6 + (y - 6) * 0.2 && y > 5 && y < 13 ? ['w', 't', 'l', 'm'][(y + x) % 4] : mid(x) < 1 && y === 8 ? 'w' : null
  };
  const FEET = {
    aurastriders: (x, y) => y === 12 && mid(x) === 4.5 ? 'w' : null,
    lightfoot: (x, y) => mid(x) === 4.5 && y > 10 && y < 14 || mid(x) === 5.5 && y > 9 && y < 13 ? 'w' : null
  };
  const LEGS = { auragreaves: (x, y) => y === 12 && (x === 3 || x === 8) ? 'w' : null };
  return { HELD, HELD_ETHEREAL, ICON, UPRIGHT, HEAD, BODY, FEET, LEGS };
};
