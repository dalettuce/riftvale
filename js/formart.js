// A drawing for each of the ethereal artefacts in forms.js. Adds itself to AuraArt, so it loads after relicart.js and before art.js.
// x runs right and y runs down, and both start from the middle of a 24 by 24 square.
{
  const before = globalThis.AuraArt;
  globalThis.AuraArt = tools => {
    const { oval, noise, INK } = tools, was = before(tools), { abs, floor, hypot, atan2, sin, cos, max, min } = Math;
    const seg = (x, y, a, b, c, d, w) => { const p = c - a, q = d - b, t = max(0, min(1, ((x - a) * p + (y - b) * q) / (p * p + q * q))); return hypot(x - a - p * t, y - b - q * t) < w; };
    const ring = (x, y, a, b, r, w) => abs(hypot(x - a, y - b) - r) < w;
    const star = (x, y, a, b, r) => { const p = abs(x - a), q = abs(y - b); return p + q < r * 0.55 || p < 0.8 && q < r || q < 0.8 && p < r; };
    const five = (x, y, a, b, r) => { const w = atan2(y - b, x - a) + Math.PI / 2; return hypot(x - a, y - b) < r * (0.5 + 0.5 * Math.pow(abs(cos(w * 2.5)), 2.2)); };
    const box = (x, y, a, b, c, d) => x > a && x < b && y > c && y < d;
    const step = (list, k) => list[max(0, min(list.length - 1, floor(k * list.length)))];
    const grain = (x, y) => noise(Math.round(x) + 60, Math.round(y) + 60);
    const FIRE = ['#ffffff', '#fff0b0', '#ffd23f', '#ff8f3d', '#e8472a', '#8a1f2a'], GOLD = ['#fffbe6', '#ffe9a0', '#f7c948', '#c98a2a', '#8a5a1a'], ICE = ['#ffffff', '#d6f1ff', '#a9d8ff', '#6fa8f0', '#3a5fb0'], NIGHT = ['#6a4fc0', '#43328f', '#2a2060', '#171238'], WOOD = ['#c08a54', '#8a5638', '#5e3a26'], STONE = ['#d8d2c4', '#a39c90', '#6f6a66', '#46434a'], LEAF = ['#c9f07f', '#7fbf4d', '#3f8a45', '#24583a'];
    // A stick from bottom left to top right, for the staffs
    const stick = (x, y, cols, to = 3) => seg(x, y, -9.4, 9.8, to, -to, 1.2) ? cols[floor(x + 30) % 4 ? 1 : 2] : null;
    // A crescent moon that opens to the right
    const moon = (x, y, a, b, r) => hypot(x - a, y - b) < r && hypot(x - a - r * 0.55, y - b + r * 0.2) > r * 0.85;
    const DRAW = {
      // ---------- Staffs: a bolt of night caught in a claw, and a sunflower that is a sun ----------
      echo(x, y) {
        if (seg(x, y, 7.4, -10.4, 3.6, -5.6, 1.1) || seg(x, y, 3.6, -5.6, 7.4, -5.4, 1) || seg(x, y, 7.4, -5.4, 4, -0.8, 0.9)) return '#e6d0ff';
        const d = hypot(x - 5.4, y + 5.4);
        if (d < 5) return step(NIGHT, d / 5.4);
        if (d < 6.6 && x + -y < 15 && (x < 3 || y > -3)) return '#c4ccd8';
        return stick(x, y, ['#c08cf5', '#4a3a7a', '#2a2050'], 1);
      },
      sunfire(x, y) {
        const p = x - 4.6, q = y + 4.6, d = hypot(p, q), w = atan2(q, p);
        if (d < 3.4) return step(FIRE, d / 6);
        if (d < 5.4 + 1.8 * abs(sin(w * 4))) return d > 5.6 ? '#e8472a' : floor(w * 5 + 40) % 2 ? '#ffd23f' : '#ff8f3d';
        if (oval(x, y, -5.4, 2.6, 2.6, 1.5) || oval(x, y, -1.6, 6, 1.5, 2.4)) return LEAF[1];
        return stick(x, y, LEAF, 1);
      },
      // ---------- Seeds: a stump in armour, and a flower with teeth ----------
      bulwark(x, y) {
        if (oval(x, y, 0, -5.4, 7, 3)) return ring(x, y * 1 + 0, 0, -5.4, 0.8, 0.9) || abs(hypot(x / 7, (y + 5.4) / 3) - 0.62) < 0.12 ? WOOD[1] : '#e6bf8a';
        if (abs(x) < 7 && y > -5.4 && y < 6) { if (y > -1.6 && y < 1.6) return abs(abs(x) - 4) < 0.8 ? '#ffffff' : y < -0.6 ? '#c4ccd8' : '#7b88a6'; return floor(x * 0.8 + sin(y) + 30) % 3 ? WOOD[1] : WOOD[2]; }
        for (const [a, b] of [[-10, 9.4], [-3.4, 10.6], [4, 10.4], [10, 9]]) if (seg(x, y, a * 0.5, 4, a, b, 1.5)) return WOOD[2];
        return seg(x, y, 4, -8, 7.4, -10.4, 1.2) ? LEAF[1] : null;
      },
      dewroot(x, y) {
        const a = abs(x);
        if (y > -9.6 && y < 1.8 && a < 8.4 - abs(y + 3.6) * 0.5) {
          const jaw = abs(y + 3 - (a > 6 ? 0.4 : sin(x * 2.6) * 0.8));
          if (jaw < 0.8) return '#ffffff';
          if (jaw < 2.2 && a < 5.6) return '#7a1f4a';
          return grain(x, y) > 0.82 ? '#ffe45c' : y < -3 ? '#c05fb0' : '#8a3f94';
        }
        if (oval(x, y, -5.8, 8, 4.4, 2) || oval(x, y, 5.8, 7, 4.4, 2)) return y < 7 ? LEAF[0] : LEAF[2];
        return abs(x - sin(y * 0.8) * 1.2) < 1.2 && y > 1 && y < 11 ? LEAF[2] : null;
      },
      // ---------- Totems: a dancer with a cloud for a hat, and a brazier ----------
      rainmaker(x, y) {
        if (oval(x, y, 0, -7.6, 6, 2.8) || oval(x, y, -4.6, -6.2, 3.8, 2.4) || oval(x, y, 4.8, -6, 4, 2.6)) return y < -7.4 ? '#ffffff' : y < -5.4 ? '#d6e4f5' : '#8fa8c8';
        if (abs(x) < 3.8 && y > -3.6 && y < 3.4) return abs(abs(x) - 1.7) < 0.7 && abs(y + 1.2) < 0.9 ? INK : y > 0.6 && y < 1.8 && abs(x) < 1.6 ? '#7a2436' : y < -2.4 ? '#4fc0c8' : '#8fe3ec';
        if (seg(x, y, 3.4, 1, 8.8, -2, 1.1) || seg(x, y, -3.4, 1, -8, 4.4, 1.1)) return '#4fa3b8';
        if (abs(x) < 4.4 && y >= 3.4 && y < 6.6) return floor(x + 20) % 2 ? '#f7d86c' : '#e8543a';
        return seg(x, y, -1.6, 6, -3.4, 10.4, 1.2) || seg(x, y, 1.6, 6, 6, 9, 1.2) ? '#4fa3b8' : null;
      },
      catalyst(x, y) {
        const flame = hypot(x / (4.9 - max(0, -y - 3) * 0.55), (y + 3.4) / 7);
        if (y < 1.4 && flame < 1) return step(FIRE, flame * 0.9 + 0.02 + max(0, -y - 5) * 0.04);
        if (y >= 1 && y < 3.2 && abs(x) < 7.6) return y < 2 ? GOLD[1] : GOLD[3];
        if (y >= 3.2 && y < 6 && abs(x) < 6.4 - (y - 3) * 0.9) return abs(x) < 1 ? '#ff8f3d' : STONE[2];
        return y >= 6 && y < 11 && (abs(x) < 1.8 || y > 9 && abs(x) < 5) ? (x < 0 ? STONE[1] : STONE[3]) : null;
      },
      // ---------- Horns: one of brass with lightning, and one of bone with a mouth of its own ----------
      thunderclap(x, y) {
        const d = hypot(x + 2, y + 5), w = atan2(y + 5, x + 2);
        if (hypot(x - 7, y + 6) < 4.4) return hypot(x - 7, y + 6) < 2.6 ? '#6b3f12' : GOLD[1];
        if (w > -0.1 && w < 2.9 && abs(d - 9) < 1 + (3 - w) * 0.75) return floor(w * 5) % 4 === 0 ? '#4f6fd0' : d < 8.6 ? GOLD[1] : GOLD[3];
        if (seg(x, y, -4.4, -10, -7.4, -5.4, 1) || seg(x, y, -7.4, -5.4, -3.8, -5.6, 0.9) || seg(x, y, -3.8, -5.6, -6.6, -1.4, 0.9)) return '#ffe45c';
        return null;
      },
      foulwind(x, y) {
        if (oval(x, y, 4.4, -4.4, 6, 6)) { if (abs(abs(x - 4.4) - 2.4) < 1.1 && abs(y + 5.8) < 1.3) return '#c08cf5'; if (oval(x, y, 4.4, -1.6, 2.4, 1.9)) return '#171238'; return y < -7 ? '#ffffff' : '#e8dfcc'; }
        const w = -0.9 + (y + 1) * 0.09, line = -0.5 - (y - 1) * 0.86;
        if (y > 0 && y < 11 && abs(x - line) < 3 - y * 0.22) return floor(y) % 3 ? '#d8ccb0' : '#a3957a';
        return ring(x, y, -7, -5, 2.6, 0.7) || star(x, y, -7, -5, 1.6) || w > 9 ? '#8a5fd0' : null;
      },
      // ---------- Lenses: a silver hand mirror, and an eye with wings ----------
      secondglance(x, y) {
        if (oval(x, y, 0, -3.6, 5.4, 6)) return abs(x + y * 0.6 + 2) < 1 || abs(x + y * 0.6 - 1.4) < 0.5 ? '#ffffff' : y < -4 ? '#bdeaf5' : '#7fc4dc';
        if (oval(x, y, 0, -3.6, 7.2, 7.8)) return floor(atan2(y + 3.6, x) * 4 + 30) % 3 ? '#dfe6ee' : '#9aa7bd';
        return abs(x) < 1.4 + (y > 9 ? 0.8 : 0) && y > 3 && y < 11 ? (floor(y) % 3 ? '#c4ccd8' : '#5fc8c0') : null;
      },
      blindspot(x, y) {
        const a = abs(x), open = 4.8 - a * a * 0.075;
        if (abs(y) < open) return hypot(x, y) < 1.4 ? INK : a < 0.9 && abs(y) < 3.4 ? INK : hypot(x, y) < 3.4 ? (y < 0 ? '#d6ff5c' : '#8ecb3a') : '#fff3d8';
        if (abs(abs(y) - open) < 1.2 && a < 8) return '#5a2f7a';
        for (const i of [0, 1, 2]) if (seg(x, y, (x < 0 ? -1 : 1) * (2 + i * 2.6), -4.4 + i, (x < 0 ? -1 : 1) * (4 + i * 3), -9.6 + i * 2.4, 0.9)) return '#8a5fb0';
        return y > 4 && y < 10.6 && a < 1.2 - (y - 8) * 0.2 ? '#d6ff5c' : null;
      },
      // ---------- Bells: one with a spoon for a clapper, and a stone one on a rope ----------
      afterring(x, y) {
        const a = abs(x);
        if (y > 6.6 && y < 8.8 && a < 10.4) return y < 7.5 ? '#ffffff' : '#b9c4d6';
        if (y > -6 && y <= 6.6 && hypot(x / 8.6, (y - 6.6) / 11.4) < 1) return x < -3 && x > -5 && y > -2 ? '#ffffff' : y > 4.4 ? '#8fa0b8' : x > 3.4 ? '#9aa7bd' : '#dfe6ee';
        if (oval(x, y, 0, -7.6, 1.9, 1.9)) return GOLD[2];
        return a < 5 && y > 9 && y < 10.6 ? GOLD[3] : null;
      },
      tremolo(x, y) {
        const a = abs(x), wide = 5 + max(0, y + 1) * 0.5;
        if (seg(x, y, -5, -10.4, 0, -7, 1) || seg(x, y, 5, -10.4, 0, -7, 1)) return '#d9b27a';
        if (y > -6.6 && y < 6 && a < wide) return abs(x - sin(y * 1.1) * 1.6 - 1) < 0.6 ? '#ffb03f' : grain(x, y) > 0.75 ? LEAF[1] : x < -2 ? STONE[0] : x > 2.6 ? STONE[2] : STONE[1];
        for (const [b, c, r] of [[-7, 9, 2], [0, 8.6, 2.4], [7, 9.4, 1.7]]) if (oval(x, y, b, c, r, r)) return y < c ? STONE[1] : STONE[2];
        return null;
      },
      // ---------- Comets: a ball of ice, and a bird of fire ----------
      sunstone(x, y) {
        const d = hypot(x - 2.6, y - 2.6), w = atan2(y - 2.6, x - 2.6);
        if (d < 5.4 + 1.2 * abs(sin(w * 3))) return abs(x - y) < 0.7 && d < 4.6 || abs(x + y - 5.2) < 0.7 && d < 4.6 ? '#ffffff' : step(ICE, d / 8 + 0.12);
        const back = -(x + y) * 0.7071, side = (x - y) * 0.7071;
        for (const [s, far] of [[0, 14], [-4, 10.4], [4, 10.4]]) if (back > 0 && back < far && abs(side - s) < 1.5 * (1 - back / far) + 0.4) return step(ICE, back / 15);
        return star(x, y, 8.4, -6, 1.9) || star(x, y, -6, 8.4, 1.9) ? '#ffffff' : null;
      },
      backdraught(x, y) {
        const a = abs(x);
        if (oval(x, y, 0, -5.4, 2.6, 2.6)) return abs(a - 1) < 0.5 && abs(y + 5.8) < 0.6 ? INK : a < 0.8 && y > -5 ? '#ffffff' : '#ffd23f';
        if (a < 1.8 && y < -7 && y > -10.8) return a < 0.8 ? '#ffffff' : '#ff8f3d';
        if (a < 3.2 && y > -4 && y < 4) return y < 0 ? '#ff8f3d' : '#ffb03f';
        const wing = -1.8 - (a - 3) * 0.75;
        if (a >= 2.6 && a < 11.2 && y > wing - 2.6 && y < wing + 5 - (a - 3) * 0.2 + (floor(a) % 3 === 0 ? 1.4 : 0)) return step(FIRE, 0.3 + (y - wing + 2) * 0.1);
        return y >= 3.4 && y < 11 && (a < 1.2 || abs(a - (y - 3) * 0.6) < 1) ? step(FIRE, 0.9 - (y - 3) * 0.08) : null;
      },
      // ---------- Star maps: a dark disc with a rim of light, and a star in a jar ----------
      northstar(x, y) {
        const d = hypot(x, y), w = atan2(y, x);
        if (d < 7) return moon(x, y, -0.4, 0, 6) && grain(x, y) > 0.4 ? '#3a2f6e' : '#130f2c';
        if (d < 8.4) return w > -2.4 && w < -0.2 ? '#ffffff' : '#c08cf5';
        if (d < 10.6 && floor(w * 8 / Math.PI + 40) % 2) return w > -2.4 && w < -0.2 ? '#fff6c9' : '#5a3fa0';
        return null;
      },
      whirlpool(x, y) {
        const a = abs(x);
        if (y > -10.6 && y < -7.4 && a < 4.4) return y < -9 ? '#d9a066' : WOOD[1];
        if (five(x, y, 0, 2, 5.4)) return abs(a - 1.5) < 0.6 && abs(y - 1.4) < 0.9 ? INK : y < 1 ? '#fff6c9' : '#ffd23f';
        const jar = hypot(max(0, a - 4.6) / 3.6, max(0, abs(y - 1.8) - 5) / 3.6);
        if (y >= -7.4 && jar < 1) return jar > 0.55 || a > 7.2 ? '#bdeaf5' : x < -4.4 && y < 0 ? '#ffffff' : star(x, y, 5, 7, 1.4) || star(x, y, -5.4, 6, 1.4) ? '#ffe9a0' : '#3a4a8f';
        return null;
      },
      // ---------- Hourglasses: one frozen solid, and one full of morning ----------
      frozenhour(x, y) {
        const a = abs(x);
        if (abs(y) > 8 && abs(y) < 10.6 && a < 7.4) return y < 0 ? '#ffffff' : '#a9c8ff';
        if (abs(y) <= 8 && a < 1.2 + abs(y) * 0.72) return y > 2 && a < (y - 2) * 0.7 ? '#ffffff' : abs(x - y * 0.5) < 0.6 ? '#ffffff' : a > 0.4 + abs(y) * 0.62 ? '#8fc4ff' : '#4f7fd0';
        for (const [b, c] of [[-6, 3], [-3, 2], [4, 3.6], [6.6, 1.6]]) if (y > -8.4 && y < -8 + c * 1.6 && abs(x - b) < 1.2 - (y + 8) * 0.24) return '#d6f1ff';
        return star(x, y, 9, 0, 2.2) || star(x, y, -9, 1.6, 1.8) ? '#ffffff' : null;
      },
      borrowedtime(x, y) {
        const a = abs(x), turned = y * 0.9 + x * 0.3;
        if (abs(turned) > 8 && abs(turned) < 10.2 && abs(x * 0.95 - y * 0.3) < 6.6) return turned < 0 ? GOLD[1] : GOLD[3];
        const wide = abs(x * 0.95 - y * 0.3);
        if (abs(turned) <= 8 && wide < 1.2 + abs(turned) * 0.66) return turned < -5.4 ? '#ffb8d2' : turned < -2 ? '#ff9f7d' : turned > 3 ? '#8fd8f0' : wide < 0.8 ? '#fff6c9' : '#ffe2b8';
        return a > 8 && hypot(x, y) < 11.4 && abs(hypot(x, y) - 10.2) < 0.9 && (x > 0) === (y < 2) ? '#a9e36b' : null;
      },
      // ---------- Smoke bombs: a rocket with sparks, and a teapot of fog ----------
      pepperbomb(x, y) {
        const p = (x - y) * 0.7071, q = (x + y) * 0.7071;
        if (abs(q) < 2.6 && p > -4 && p < 6) return floor(p + 20) % 4 < 2 ? '#e8274a' : '#fff0e0';
        if (p >= 6 && p < 11.4 && abs(q) < (11.4 - p) * 0.75) return '#4f6fd0';
        if (abs(q) < 0.7 && p <= -4 && p > -13) return WOOD[1];
        for (const [a, b, c] of [[-7, -5, '#ffd23f'], [-2.4, -9, '#ff7be0'], [7, 6.6, '#7fdcff'], [2, 9.4, '#a4e060']]) if (star(x, y, a, b, 2.4)) return hypot(x - a, y - b) < 0.8 ? '#ffffff' : c;
        return null;
      },
      foghorn(x, y) {
        if (oval(x, y, 0, 5, 6.4, 4.8)) return y < 2 ? '#ffffff' : y > 4 && y < 5.6 ? '#8fc4a8' : x < -2 ? '#eef6f0' : '#c0d8cc';
        if (seg(x, y, 5.4, 6, 10, 1.4, 1.3)) return '#c0d8cc';
        if (ring(x, y, -7, 5, 2.8, 0.9) && x < -5.4) return '#c0d8cc';
        if (oval(x, y, 0, -0.4, 1.4, 1.2)) return '#5f9f80';
        for (const [a, b, r] of [[7.6, -2.4, 2.4], [4.4, -5.8, 3.2], [-0.8, -7.6, 3.4], [-6, -6.4, 2.6]]) if (oval(x, y, a, b, r, r * 0.8)) return y < b ? '#ffffff' : '#cfe0ea';
        return null;
      },
      // ---------- Cards: a joker with a grin, and cards made of ice ----------
      hotstreak(x, y) {
        const a = abs(x);
        for (const [b, c, col] of [[-7, -7, '#e8274a'], [0, -10, '#ffd23f'], [7, -7, '#4fa3d0']]) { if (oval(x, y, b * 1.24, c + 0.6, 1.3, 1.3)) return '#ffffff'; if (seg(x, y, b * 0.4, -2, b, c + 1.4, 2)) return col; }
        if (oval(x, y, 0, 2, 5.6, 5.8)) return abs(a - 2.2) < 0.9 && abs(y - 0.4) < 1.2 ? INK : y > 3 && abs(hypot(x, y - 1) - 4) < 0.9 && a < 3.8 ? '#e8274a' : oval(x, y, 0, 2.4, 1, 1) ? '#e8274a' : '#fff3e0';
        return y > 6 && y < 11 && a < 8.4 - abs(y - 8.6) && floor(x + 21) % 4 !== 0 ? (floor((x + 21) / 4) % 2 ? '#e8274a' : '#4fa3d0') : null;
      },
      sleightofhand(x, y) {
        for (const [b, w] of [[5, 0.36], [0, 0], [-5, -0.36]]) {
          const c = cos(w), n = sin(w), p = (x - b) * c + (y - abs(b) * 0.3) * n, q = -(x - b) * n + (y - abs(b) * 0.3) * c;
          if (abs(p) < 3.6 && abs(q) < 7 && abs(p) + abs(q) < 9.4) return abs(p) > 2.7 || abs(q) > 6 ? '#ffffff' : abs(p) + abs(q) * 0.7 < 2 ? '#3a5fb0' : p + q < 0 ? '#d6f1ff' : '#8fc4ff';
        }
        return star(x, y, -8.6, -8, 2) || star(x, y, 9, -8.4, 1.7) ? '#ffffff' : null;
      },
      // ---------- Decoys: a folded dragon, and a scarecrow with a crow on its arm ----------
      papertiger(x, y) {
        const face = (a, b, c, d, e, f) => { const s = (p, q, r, t) => (x - p) * (t - q) - (y - q) * (r - p) > 0; const k = s(a, b, c, d); return k === s(c, d, e, f) && k === s(e, f, a, b); };
        if (star(x, y, 9, -5.4, 1)) return INK;
        if (face(5, -9, 11, -4, 4, -3)) return '#ff9f7d';
        if (face(4, -8, 6, -3, 1, 3)) return '#e8543a';
        if (face(-9, -10, 2, 1, -5, 3)) return y < -4 ? '#ffd1b8' : '#ffb08f';
        if (face(-3, 2, 3, -2, 5, 7) || face(-6, 2, 3, 0, 1, 7)) return x > 1 ? '#c93a2a' : '#f0704a';
        if (face(-5, 3, 0, 6, -11, 9)) return '#ff9f7d';
        return face(4, 6, 1, 6, 4, 10.6) || face(-2, 5, 1, 6, -1, 10.6) ? '#c93a2a' : null;
      },
      inkblot(x, y) {
        const a = abs(x);
        if (a < 6.6 && y > -7.4 && y < -5.8) return '#a87f3a'; if (a < 3.4 - (-7 - y) * 0.3 && y <= -7.2 && y > -11) return y > -8.4 ? '#e8543a' : '#d9a94f';
        if (oval(x, y, 0, -3.6, 3.4, 3)) return abs(a - 1.4) < 0.6 && abs(y + 4) < 0.7 ? INK : y > -3 && a < 1.6 && y < -2.2 ? INK : '#f0d9a0';
        if (oval(x, y, 7.6, -2, 2.2, 1.7) || oval(x, y, 9.2, -3.6, 1.2, 1.2)) return '#2a2440';
        if (abs(y - 1) < 1.5 && a < 7.4) return floor(x + 20) % 4 ? '#5f8a4a' : '#7fb060';
        if (a >= 7.4 && a < 10.8 && abs(y - 1) < 1.7 && floor(y + x + 30) % 2) return '#f7d86c';
        if (a < 3.8 && y > 0 && y < 7) return abs(x - 1.4) < 1.2 && abs(y - 4) < 1.2 ? '#e8543a' : '#5f8a4a';
        return a < 1 && y >= 7 && y < 11 ? WOOD[1] : a < 3.4 && y >= 7 && y < 8.6 ? '#f7d86c' : null;
      },
      // ---------- Springs: a pond with a lily, and a well under an arch ----------
      hotspring(x, y) {
        for (const [i, w] of [-1.15, -0.55, 0, 0.55, 1.15].entries()) { const tx = sin(w) * 8, ty = 2.4 - cos(w) * 9.4, k = seg(x, y, sin(w) * 2.6, 0, tx, ty, 2.1); if (k) return hypot(x - tx, y - ty) < 2.4 ? '#ff7ba8' : i === 2 ? '#ffffff' : '#ffc0d8'; }
        if (oval(x, y, 0, 1.4, 2.8, 2)) return '#ffd23f';
        if (oval(x, y, 0, 6.4, 10.4, 4)) return oval(x, y, -5.4, 6.4, 3.4, 1.4) || oval(x, y, 6, 7.4, 3, 1.2) ? LEAF[1] : oval(x, y, 0, 6.2, 8.8, 2.8) ? (floor(y * 2 + 30) % 4 ? '#4fb0d0' : '#bdeaf5') : LEAF[2];
        return null;
      },
      wishingwell(x, y) {
        const a = abs(x), d = hypot(x, y - 0.4);
        if (star(x, y, 0, -1.2, 3)) return a + abs(y + 1.2) < 1.4 ? '#ffffff' : '#fff0b0';
        if (y < 1 && d > 7 && d < 10) return floor(atan2(y - 0.4, x) * 4 + 30) % 3 ? STONE[0] : GOLD[2];
        if (y >= 1 && y < 5 && a > 6.4 && a < 9.4) return STONE[1];
        if (oval(x, y, 0, 4.6, 8, 2.2)) return y < 4.4 ? '#8ff0ff' : '#4fb0e0';
        return y > 4 && y < 10.6 && a < 9.6 ? (floor(y / 2.2) % 2 ? floor(x / 4 + 20) % 2 : floor((x + 2) / 4 + 20) % 2) ? STONE[1] : STONE[2] : null;
      },
      // ---------- Chalices: a glass with fangs, and a mug of cocoa ----------
      bloodmoon(x, y) {
        const a = abs(x);
        if (y > -9 && y < 2 && a < 7.4 - max(0, y + 2) * 1.1) {
          if (y < -7) return '#8a7fb0'; if (y < -5.4) return '#ff4d63';
          if (abs(a - 3) < 1.2 - (y + 2.6) * 0.45 && y > -2.8 && y < 0.6) return '#ffffff';
          return a > 6 ? '#5a4f7f' : x < -3 ? '#e8274a' : '#8a1230';
        }
        for (const s of [-1, 1]) if (seg(x, y, s * 6.4, -3, s * 11, -8.6, 1.4) && floor(y + 30) % 3) return '#3a2f5e';
        if (y >= 1.6 && y < 9 && a < 1.3) return '#8a7fb0';
        if (y >= 7.6 && y < 10.6 && a < 2.4 + (y - 7.6) * 1.2) return y < 9 ? '#8a7fb0' : '#4a3f6e';
        return oval(x, y, 0, 4.4, 2.4, 1.6) ? '#e8274a' : null;
      },
      hotchocolate(x, y) {
        if (oval(x, y, -3, -4.6, 2, 1.7) || oval(x, y, 1.4, -5.2, 2.1, 1.8) || oval(x, y, 4.2, -4, 1.6, 1.4)) return y < -5 ? '#ffffff' : '#ffe0ea';
        if (abs(x) < 6.6 && y > -4 && y < 8.6 && !(abs(x) > 5.6 && y > 7.6)) {
          if (y < -2) return '#6b3a22'; if (y < -0.6) return '#ffffff';
          const s = floor((x + 21) / 3) % 2; return abs(y - 3.4) < 1.8 && abs(x) < 6 ? (star(x, y, 0, 3.4, 2.4) || abs(abs(x) - 4.4) < 0.8 ? '#ffffff' : '#c0283f') : s ? '#d8384f' : '#c0283f';
        }
        if (ring(x, y, 7.2, 2.4, 3, 1) && x > 6) return '#ffffff';
        for (const b of [-3, 1.4]) if (y < -7 && y > -11 && abs(x - b - sin(y * 1.6) * 0.9) < 0.7) return '#cfd8e8';
        return null;
      }
    };
    const UPRIGHT = { ...was.UPRIGHT };
    for (const [type, leads] of Object.entries(DATA.forms)) for (const id of leads) for (const tree of DATA.powers[id].trees) UPRIGHT[tree] = DRAW[id];
    return { ...was, UPRIGHT };
  };
}
