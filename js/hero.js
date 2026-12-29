// Draws you, and the visitors who turn up between waves: one small body, dressed from DATA.looks and whatever armour is worn.
// Every shape below is a small pattern, 12 wide and 15 tall. They're enlarged, shaded, posed and outlined at the end.
globalThis.HeroArt = ({ AURA, canvas, blend, TINT, REGAL, INK }) => {
  const WIDE = 20, LEFT = 4;
  const BODY = {
    down: ['....rrrr....', '...crrrrC...', '..cccccrC...', '..scccCRs...', '...ccCCR....', '...bbbbbb...', '...cccCCC...'],
    up: ['....rrrr....', '...crrrrC...', '..cccrcCC...', '..sccrRCs...', '...ccRCC....', '...bbbbbb...', '...cccCCC...'],
    side: ['....rrrr....', '...rrrrC....', '..RccccC....', '..RccssC....', '...cccCC....', '...bbbbbb...', '...cccCCC...']
  };
  const mid = x => Math.abs(x - 5.5);
  const cap = (dir, x, y) => y < 1 || y > 5 || mid(x) > (y === 1 ? 1.5 : 2.5) ? false : y < 3 || dir === 'up' || (dir === 'down' ? x === 3 || x > 6 && y === 3 : x < 3 + [3, 2, 1][y - 3]);
  const HAIR = {
    short: cap, bald: () => false,
    long: (d, x, y) => cap(d, x, y) || (d === 'up' ? y > 1 && y < 10 && mid(x) < 4 : d === 'down' ? y > 2 && y < 10 && mid(x) === 3.5 : y > 2 && y < 10 && x > 1 && x < 5 - (y > 5)),
    spikes: (d, x, y) => cap(d, x, y) || y === 0 && mid(x) < 3 || y === 1 && mid(x) < 4 || y === -1 && [2, 5, 6, 9].includes(x) || y === -2 && [5, 9, 2].includes(x),
    bun: (d, x, y) => cap(d, x, y) || (d === 'side' ? y < 1 && y > -3 && x > 1 && x < 5 : y < 1 && y > -3 && mid(x) < (y === -2 ? 1 : 2)),
    curls: (d, x, y) => cap(d, x, y) || y === 0 && mid(x) < 3 || y > 0 && y < 3 && mid(x) < 5 || y > 2 && y < 6 && (d === 'side' ? x > 0 && x < 4 : mid(x) > 2.6 && mid(x) < 5 || d === 'up' && mid(x) < 4),
    ponytail: (d, x, y) => cap(d, x, y) || (d === 'side' ? y > 1 && y < 9 && x > (y < 5 ? 0 : -1) && x < (y < 3 ? 3 : 2) : d === 'up' ? y > 4 && y < 11 && mid(x) < 1 : y > 1 && y < 6 && x > 8 && x < 11),
    crest: (d, x, y) => d === 'side' ? y > -3 && y < 2 && x > 2 + (y < -1) && x < 8 - (y < -1) || y > 0 && y < 5 && x === 3 : y > -4 && y < (d === 'up' ? 6 : 3) && mid(x) < 1,
    bob: (d, x, y) => cap(d, x, y) || (d === 'side' ? y > 1 && y < 7 && x > 1 && x < 5 : y > 1 && y < 7 && (mid(x) === 3.5 || d === 'up' && mid(x) < 4)),
    hood: (d, x, y) => y === 0 && mid(x) < 2 || y === 1 && mid(x) < 3 || y > 1 && y < 7 && mid(x) < 4 && (d === 'up' || y === 2 || (d === 'side' ? x < 5 : mid(x) > 2.6))
  };
  // Each returns the letter of a colour for one pixel of the head
  const HELMET = {
    plain: (d, x, y) => y === 0 && mid(x) < 2 ? 't' : y > 0 && y < 4 && mid(x) < (y === 1 ? 3 : 4) ? (y === 3 ? 't' : 'm') : y > 3 && y < 6 && (d === 'up' ? mid(x) < 4 : d === 'side' ? x > 1 && x < 5 : mid(x) === 3.5) ? 'd' : null,
    starcrown: (d, x, y) => y > 0 && y < 3 && mid(x) < 3.6 ? (y === 1 && mid(x) % 2 < 1 ? 'l' : 't') : y === 0 && mid(x) % 2 === 0.5 && mid(x) < 4 ? 't' : y === -1 && mid(x) < 1 ? 'l' : y === -2 && mid(x) < 1 ? 'w' : null,
    deepcurrent: (d, x, y) => HELMET.plain(d, x, y) && y > 0 ? HELMET.plain(d, x, y) : y < 1 && y > -4 && mid(x) < 1 ? 'l' : mid(x) === 4.5 && y > 0 && y < 3 || mid(x) === 5.5 && y < 2 && y > -2 ? 't' : null,
    stormbrow: (d, x, y) => mid(x) === 4.5 && y > -2 && y < 4 ? 'l' : mid(x) === 5.5 && y > -4 && y < 2 ? 'w' : HELMET.plain(d, x, y),
    skysight: (d, x, y) => y < 1 && y > -3 && [1.5, 3.5].includes(mid(x)) ? 'w' : d === 'down' && y === 4 && (x === 4 || x === 7) || d === 'side' && y === 4 && x === 7 ? 't' : y > 0 && y < 6 && mid(x) < 4 ? ((x + y) % 3 ? 'm' : 'l') : null,
    nightveil: (d, x, y) => y === 0 && mid(x) < 2 || y === -1 && x === 5 ? 'm' : y > 0 && y < 7 && mid(x) < (y === 1 ? 3 : 4) ? (d === 'up' || y < 3 || mid(x) > 3 || d === 'side' && x < 5 ? 'm' : y === 4 && (d === 'down' ? x === 4 || x === 7 : x === 7) ? 't' : 'k') : null,
    stagcrest: (d, x, y) => y === 2 && mid(x) < 4 ? (mid(x) < 1 ? 't' : 'm') : mid(x) === 2.5 && y < 2 && y > -2 || mid(x) === 3.5 && y < -1 && y > -5 || mid(x) === 4.5 && y === -2 || mid(x) === 1.5 && y === -2 ? 'n' : null
  };
  // The other kinds of headgear, and what their ethereals add to them
  const cowl = (d, x, y) => y === 0 && mid(x) < 2 || y === -1 && x === 5 ? 'l' : y > 0 && y < 7 && mid(x) < (y === 1 ? 3 : 4) && (d === 'up' || y < 3 || mid(x) > 3 || d === 'side' && x < 5) ? (y > 4 ? 'd' : 'm') : null;
  const cone = (d, x, y) => y === 2 && mid(x) < 6 ? 'd' : y === 1 && mid(x) < 3 ? 't' : y === 0 && mid(x) < 3 || y === -1 && mid(x) < 2 || y === -2 && mid(x) < 2 ? (x < 5 ? 'l' : 'm') : y === -3 && mid(x) < 1 || y === -4 && (x === 6 || x === 7) ? 'm' : null;
  Object.assign(HELMET, {
    hood: (d, x, y) => y === 7 && mid(x) < 4 && mid(x) > 1 ? 't' : cowl(d, x, y), hat: cone,
    firefly: (d, x, y) => mid(x) === 5.5 && y === 1 || x === -1 && y === 4 || x === 9 && y === -1 ? 'w' : mid(x) === 4.5 && y === 1 ? 't' : cowl(d, x, y),
    owlight: (d, x, y) => mid(x) === 2.5 && y === 0 || mid(x) === 3.5 && y < 1 && y > -3 ? 'w' : y === 3 && mid(x) < 1 && d !== 'up' ? 't' : cowl(d, x, y),
    wolfsong: (d, x, y) => mid(x) === 2.5 && y < 1 && y > -3 || mid(x) === 3.5 && (y === 0 || y === -1) ? (y < 0 ? 'l' : 'd') : y === 2 && mid(x) < 2 ? 'w' : cowl(d, x, y),
    moonwell: (d, x, y) => y === -5 && x > 5 && x < 9 || y === -4 && x === 8 || y === -3 && x > 6 && x < 9 ? 'w' : cone(d, x, y),
    sparkbrim: (d, x, y) => [[7, -6], [6, -5], [7, -4], [8, -4], [7, -3], [6, -2]].some(([a, b]) => a === x && b === y) ? 't' : y === 2 && mid(x) > 4 && mid(x) < 7 ? 'l' : cone(d, x, y),
    raincall: (d, x, y) => y === 2 && mid(x) < 7 ? 'd' : y === 1 && mid(x) < 5 ? 'm' : y === 0 && mid(x) < 3 ? 'l' : y === -1 && mid(x) < 1 ? 't' : mid(x) === 6.5 && y > 2 && y < 5 ? 'w' : null
  });
  const HOODED = new Set(['nightveil', 'hood', 'firefly', 'owlight', 'wolfsong', ...AURA.HOODED]);
  // What a chestpiece adds outside the body. Robes reach the ground.
  const gown = (x, y) => y > 11 && y < 15 && mid(x) < 3.6 + (y - 12) * 0.5 ? (mid(x) < 1 ? 't' : x > 6 ? 'd' : 'm') : mid(x) === 4.5 && y > 7 && y < 11 ? 'm' : null;
  const CLOAK = {
    ironheart: (x, y) => y === 9 && mid(x) < 1 ? 'x' : mid(x) === 4.5 && y > 6 && y < 9 ? 'l' : null,
    emberplate: (x, y) => mid(x) === 4.5 && y > 5 && y < 8 ? 't' : mid(x) === 5.5 && y > 3 && y < 7 ? 'l' : null,
    frostmail: (x, y) => y === 6 && mid(x) < 4 || y === 7 && mid(x) > 3 && mid(x) < 5 ? 'w' : null,
    oakskin: (x, y) => mid(x) === 4.5 && y > 5 && y < 8 ? 'l' : mid(x) === 5.5 && y === 6 ? 't' : mid(x) < 2 && y === 9 ? 'n' : null,
    stonewall: (x, y) => mid(x) > 3 && mid(x) < 6 && y > 5 && y < 9 ? (y === 6 ? 'l' : 'd') : null,
    robe: gown,
    warplate: (x, y) => mid(x) > 3 && mid(x) < 6 && y > 5 && y < 9 ? (y === 6 ? 'l' : y === 8 ? 't' : 'm') : null,
    starlace: (x, y) => y === 13 && [3, 8].includes(x) || y === 9 && x === 7 ? 'w' : gown(x, y),
    frostsilk: (x, y) => mid(x) > 2 && mid(x) < 5 && y > 3 && y < 7 ? 'w' : y === 14 && mid(x) < 5 ? 'w' : gown(x, y),
    mothwing: (x, y) => mid(x) > 3.6 && mid(x) < 7 - Math.abs(y - 8) * 0.6 && y > 4 && y < 13 ? (mid(x) === 4.5 && y === 8 ? 'w' : y > 9 ? 'd' : 'l') : null,
    dragonscale: (x, y) => mid(x) > 3.6 && mid(x) < 6.6 && y > 4 && y < 4 + (mid(x) - 2.6) * 1.6 ? 't' : mid(x) === 4.5 && y > 6 && y < 10 ? 'd' : null,
    ironclad: (x, y) => mid(x) > 3 && mid(x) < 7 && y > 4 && y < 9 ? (y === 5 ? 'w' : mid(x) > 5.6 ? 'd' : 'l') : mid(x) < 1 && y === 9 ? 'x' : null,
    landslide: (x, y) => mid(x) > 3 && mid(x) < 6.6 && y > 3 + (x % 2) && y < 9 ? (x % 2 ? 'l' : 'd') : null,
    voidmantle: (x, y) => mid(x) > 2.6 && mid(x) < 3.6 + (y - 7) * 0.35 && y > 6 && y < 14 ? 'd' : y === 8 && mid(x) < 1 ? 't' : null
  };
  const FOOT = {
    embertread: (x, y) => mid(x) === 4.5 && y > 11 && y < 14 ? 't' : null,
    windwalker: (x, y) => mid(x) === 4.5 && y > 11 && y < 14 || mid(x) === 5.5 && y === 12 ? 'w' : null,
    starstep: (x, y) => y === 14 && mid(x) === 4.5 || y === 13 && mid(x) === 5.5 ? 't' : null,
    rootwalker: (x, y) => mid(x) === 4.5 && y > 13 ? 'n' : null
  };

  Object.assign(FOOT, {
    sandals: (x, y) => null,
    sabatons: (x, y) => y === 14 && mid(x) === 4.5 ? 'l' : null,
    sunstride: (x, y) => y === 12 && mid(x) === 4.5 || y === 14 && mid(x) === 4.5 ? 'w' : null,
    cloudstep: (x, y) => y === 14 && mid(x) < 6 && mid(x) > 0.6 || y === 13 && mid(x) === 4.5 ? 'w' : null,
    wayfarer: (x, y) => y === 12 && (x === 1 || x === 10) || y === 13 && mid(x) === 4.5 ? 't' : null,
    ironmarch: (x, y) => mid(x) === 4.5 && y > 11 ? (y === 12 ? 't' : 'd') : null,
    meteorite: (x, y) => mid(x) === 4.5 && y === 14 || mid(x) === 5.5 && y === 13 || mid(x) === 6.5 && y === 12 ? 'w' : null,
    glacier: (x, y) => mid(x) === 4.5 && y > 10 || mid(x) === 5.5 && y > 12 ? 'l' : null
  });
  Object.assign(HELMET, AURA.HEAD); Object.assign(CLOAK, AURA.BODY); Object.assign(FOOT, AURA.FEET);
  // Kilts and waders change the outline of the legs too
  const LEGS = {
    kilt: (x, y) => y > 10 && y < 14 && mid(x) < 3.6 + (y - 11) * 0.5 ? (y === 13 ? 't' : x % 2 ? 'd' : 'm') : null,
    ...AURA.LEGS,
    waders: (x, y) => y > 9 && y < 13 && mid(x) < 4 ? (y === 10 ? 't' : x < 6 ? 'm' : 'd') : mid(x) === 2.5 && y > 6 && y < 10 ? 'd' : null
  };
  // The colours of one piece of armour
  function metal(it) {
    const tree = it.rarity > 3 && it.trees[0] && DATA.trees[it.trees[0].id], fixed = { w: '#ffffff', k: '#120b26', n: '#a8703e', x: '#ff4d63' };
    const [m, l, d] = Items.type(it).cloth || ['#aeb6c6', '#dfe6ee', '#7b8296'];
    if (!tree) return { m, l, d, t: DATA.rarities[it.rarity].colour, ...fixed };
    // Angelic and Demonic ethereals keep the colours of their set.
    const set = DATA.sets[Items.type(it).set];
    if (set && set.element !== 'Aura') return { m, l, d, t: set.shine[set.element === 'Angelic' ? 2 : 0], ...fixed };
    const main = TINT[tree.element], [dark, trim] = REGAL[tree.element];
    return { m: blend(main, dark, 0.2), l: blend(main, '#ffffff', 0.6), d: blend(main, dark, 0.65), t: trim, ...fixed };
  }
  const own = it => it?.rarity > 3 && it.trees[0]?.id;

  const cache = new Map(), blends = new Map();
  const mix = (a, b, k) => { const key = a + b + k; return blends.get(key) || (blends.set(key, blend(a, b, k)), blends.get(key)); };
  const colour = (look, part) => DATA.looks[part].options.find(o => o.id === look[part])?.col, dark = c => mix(c, '#2a1638', 0.24);

  // ---------- From the pattern to the figure ----------
  // The patterns above are small. They're drawn a quarter bigger, with their corners rounded off, onto a canvas with room to lean and swing.
  // CX is the line down the middle of the figure and GROUND the row its soles stand on.
  const W = 40, H = 44, CX = 20, GROUND = 40, STAND = 3;
  const page = () => new Array(W * H);
  const dot = (buf, x, y, col) => { if (col && x > 0 && y > 0 && x < W - 1 && y < H - 1) buf[Math.round(y) * W + Math.round(x)] = col; };
  function stamp(buf, cells, dy) {
    const grid = new Array(48 * 48), at = (x, y) => x < -16 || x > 31 || y < -16 || y > 31 ? undefined : grid[(y + 16) * 48 + x + 16];
    for (const [k, col] of cells) { const [x, y] = k.split(','); if (x >= -16 && x < 32 && y >= -16 && y < 32) grid[(+y + 16) * 48 + +x + 16] = col; }
    for (let v = -9; v < 25; v++) for (let u = -13; u < 14; u++) {
      const x3 = u < 0 ? 17 - Math.floor(2.4 * (-1 - u)) : 18 + Math.floor(2.4 * u), y3 = Math.floor(2.4 * v), x = Math.floor(x3 / 3), y = Math.floor(y3 / 3), e = at(x, y);
      const b = at(x, y - 1), d = at(x - 1, y), f = at(x + 1, y), h = at(x, y + 1); let col = e;
      if (b !== h && d !== f) {
        const a = () => at(x - 1, y - 1), c = () => at(x + 1, y - 1), g = () => at(x - 1, y + 1), i = () => at(x + 1, y + 1);
        switch ((y3 - y * 3) * 3 + x3 - x * 3) {
          case 0: col = d === b ? d : e; break;
          case 1: col = d === b && e !== c() || b === f && e !== a() ? b : e; break;
          case 2: col = b === f ? f : e; break;
          case 3: col = d === b && e !== g() || d === h && e !== a() ? d : e; break;
          case 5: col = b === f && e !== i() || h === f && e !== c() ? f : e; break;
          case 6: col = d === h ? d : e; break;
          case 7: col = d === h && e !== i() || h === f && e !== g() ? h : e; break;
          case 8: col = h === f ? f : e;
        }
      }
      dot(buf, CX + u, 22 + v + dy, col);
    }
  }
  // Light falls from the top left, so edges on that side are brighter and the far ones darker.
  function shade(buf) {
    const from = buf.slice();
    from.forEach((c, i) => {
      if (!c || c === INK) return;
      if (!from[i - W]) buf[i] = mix(c, '#ffffff', 0.2); else if (!from[i + 1] || !from[i + W]) buf[i] = mix(c, '#2a1638', 0.2); else if (!from[i - 1]) buf[i] = mix(c, '#ffffff', 0.1);
    });
  }
  const lay = (onto, buf, lean = 0) => { for (let y = 1; y < H - 1; y++) { const push = Math.round(lean * Math.max(0, 35 - y) / 16); for (let x = 1; x < W - 1; x++) if (buf[y * W + x]) dot(onto, x + push, y, buf[y * W + x]); } };
  // A sleeve and a hand. Where it crosses the body it gets a dark edge, so it doesn't melt into it.
  function limb(buf, [x0, y0], [x1, y1], sleeve, hand) {
    const n = 12, on = buf.slice();
    for (const edge of [true, false]) for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n), r = edge ? 2 : 1;
      for (let a = -r; a <= r; a++) for (let b = edge ? -1 : 0; b <= (edge ? 1 : 0); b++) {
        if (edge) { if (on[(y + b) * W + x + a]) dot(buf, x + a, y + b, mix(sleeve, INK, 0.55)); }
        else dot(buf, x + a, y, i > n - 4 ? (a > 0 ? dark(hand) : hand) : a > 0 ? dark(sleeve) : a < 0 ? mix(sleeve, '#ffffff', 0.12) : sleeve);
      }
    }
    dot(buf, Math.round(x1), Math.round(y1) + 1, dark(hand)); dot(buf, Math.round(x1) - 1, Math.round(y1) + 1, hand);
  }

  // Where everything is in one moment of a movement. Feet and hands are measured from where they rest.
  // The first leg and arm are the ones on the left of the picture, or nearest to us from the side.
  const RUN = 8;
  function posture(dir, at, n) {
    const side = dir === 'side', p = { up: STAND, lean: 0, feet: [[0, 0], [0, 0]], hands: [[0, 0], [0, 0]], sway: 0, shut: false };
    if (at === 'idle') { p.up += n ? 0 : 1; p.hands = n ? [[0, 0], [0, 0]] : [[0, -1], [0, -1]]; if (side) p.feet = [[-1, 0], [1, 0]]; }
    if (at === 'run') {
      const a = n / RUN * Math.PI * 2, step = b => side ? [Math.round(Math.cos(b) * 5), -Math.round(Math.max(0, -Math.sin(b)) * 4)] : [0, -Math.round(Math.max(0, -Math.sin(b)) * 4)];
      p.feet = [step(a), step(a + Math.PI)]; p.up += Math.abs(Math.sin(a)) > 0.6 ? 1 : -1 + (side ? 0 : 1); p.lean = side ? 2 : 0; p.sway = side ? 0 : Math.round(Math.sin(a) * 1.2);
      p.hands = side ? [[Math.round(-Math.cos(a) * 5), Math.abs(Math.cos(a)) > 0.6 ? -2 : 0], [Math.round(Math.cos(a) * 5), Math.abs(Math.cos(a)) > 0.6 ? -2 : 0]] : [[1, Math.round(Math.sin(a) * 2) - 1], [-1, -Math.round(Math.sin(a) * 2) - 1]];
    }
    if (at === 'dash') { p.up = side ? 1 : 1 + n; p.lean = side ? 6 : 0; p.feet = side ? [[-8, -2], [5, -1]] : [[-3, 0], [3, -3]]; p.hands = side ? [[-9, -4], [-7, -3]] : [[-4, -3], [4, -3]]; }
    if (at === 'strike') { p.up = 2; p.lean = side ? 3 : 0; p.feet = side ? [[-4, 0], [5, 0]] : [[-2, 0], [2, 1]]; p.hands = side ? [[3, -2], [-6, -2]] : [[-2, -2], [3, -2]]; }
    if (at === 'cast') { p.up = 4; p.feet = side ? [[-2, 0], [2, 0]] : [[-1, 0], [1, 0]]; p.hands = side ? [[1, -1], [8, -11]] : dir === 'down' ? [[0, 0], [3, -13]] : [[-3, -13], [0, 0]]; }
    if (at === 'hurt') { p.up = 2; p.lean = side ? -4 : 0; p.feet = side ? [[-3, 0], [3, -1]] : [[-2, 0], [2, 0]]; p.hands = side ? [[5, -5], [4, -4]] : [[-3, -4], [3, -4]]; p.shut = true; }
    return p;
  }

  // `pose` says what the body is doing: { at: 'idle' | 'run' | 'dash' | 'strike' | 'cast' | 'hurt', n, shut, one }.
  // `n` is the step of a movement, `shut` closes the eyes, and `one` leaves out the arm that holds a weapon. A 0 means standing still.
  function hero(dir, pose, flip, look = DATA.look, armour = {}) {
    if (look.armour === 'hidden') armour = {};
    const { at = 'idle', n = 1, shut = false, one = false } = pose || {};
    const { head, body, legs, feet } = armour, id = it => it ? `${it.type}${it.rarity}${own(it) || ''}` : '';
    // An ethereal's own shape if it has one, then the shape of its kind
    const cut = (shapes, it) => it && (shapes[own(it)] || shapes[it.type]);
    const key = [dir, at, n, shut, one, flip, ...Object.values(look), id(head), id(body), id(legs), id(feet)].join();
    if (cache.has(key)) return cache.get(key);
    if (cache.size > 900) cache.clear(); // Trying on a lot of looks shouldn't pile up drawings
    const skin = colour(look, 'skin'), dye = colour(look, 'dye'), scarf = colour(look, 'scarf'), cloth = colour(look, 'clothes'), leather = colour(look, 'boots');
    let cells;
    const fresh = () => { cells = new Map(); }, put = (x, y, col) => col && x > -LEFT && x < WIDE - LEFT - 1 && cells.set(`${x},${y}`, col);
    const each = (from, to, f) => { for (let y = from; y <= to; y++) for (let x = -3; x < 15; x++) put(x, y, f(x, y)); };
    const p = posture(dir, at, n), side = dir === 'side', all = page(), plate = body ? metal(body) : null, shin = legs ? metal(legs) : null, sole = feet ? metal(feet) : null;

    // Legs and feet. The far leg is darker.
    const hip = GROUND - 7, thigh = shin ? shin.m : mix(cloth, leather, 0.6);
    const leg = (i, far) => {
      const buf = page(), [fx, fy] = p.feet[i], base = side ? CX - 1 : i ? CX + 1 : CX - 4, bottom = GROUND + fy, dim = c => far ? mix(c, '#2a1638', 0.32) : c;
      for (let y = hip; y <= bottom; y++) {
        const k = Math.min(1, (y - hip) / Math.max(1, bottom - hip - 1)), x = Math.round(base + fx * k), boot = y > bottom - 4;
        const col = boot ? (sole ? (y === bottom ? sole.d : y === bottom - 3 ? sole.l : sole.m) : y === bottom ? dark(leather) : leather) : thigh;
        for (let j = 0; j < (boot && y > bottom - 2 && side ? 5 : 3); j++) dot(buf, x + j, y, dim(j === 2 ? dark(col) : col));
      }
      lay(all, buf);
      if (!sole) return;
      fresh(); each(11, 14, (x, y) => (side ? !far : i ? x > 5 : x < 6) ? sole[cut(FOOT, feet)?.(x, y)] : null); const extra = page(); stamp(extra, cells, 0);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (extra[y * W + x]) dot(all, x + fx, y + fy, dim(extra[y * W + x]));
    };
    const sleeve = plate ? plate.m : cloth, torso = page(), high = -p.up;
    const shoulder = i => side ? [CX - 1 + (i ? 2 : 0), 31 + high] : [i ? CX + 4 : CX - 5, 31 + high];
    const arm = (buf, i) => { if (one && i === (dir === 'up' ? 1 : 0)) return; const [x, y] = shoulder(i), [a, b] = p.hands[i]; limb(buf, [x, y], [x + a, y + 6 + b], side && i ? dark(sleeve) : sleeve, side && i ? dark(skin) : skin); };
    if (side) { const back = page(); arm(back, 1); lay(all, back, p.lean); leg(1, true); leg(0, false); } else { leg(0, false); leg(1, false); }

    // Body
    fresh();
    BODY[dir].forEach((row, j) => [...row].forEach((q, x) => {
      const skirt = j === 6;
      put(x, j + 6, q === 's' ? skin : q === 'r' ? scarf : q === 'R' ? dark(scarf) : q === 'b' ? (plate ? plate.t : leather)
        : q === '.' ? null : skirt && shin ? (q === 'c' ? shin.m : shin.d) : plate && !skirt ? (q === 'C' ? plate.d : j < 3 && x < 5 ? plate.l : plate.m) : q === 'c' ? cloth : dark(cloth));
    }));
    const cutLegs = cut(LEGS, legs);
    if (cutLegs) each(6, 14, (x, y) => shin[cutLegs(x, y)]);
    stamp(torso, cells, high); shade(torso);
    // A buckle, and a fold down the front of a plain shirt
    if (dir === 'down') { dot(torso, CX - 1, 36 + high, '#f7d86c'); dot(torso, CX, 36 + high, '#f7d86c'); if (!plate) for (let y = 33; y < 35; y++) dot(torso, CX, y + high, dark(cloth)); }
    if (!side) { arm(torso, 0); arm(torso, 1); }
    const drape = cut(CLOAK, body), over = page();
    if (plate) { fresh(); each(3, 14, (x, y) => drape ? plate[drape(x, y)] : mid(x) > 3 && mid(x) < 5 && (y === 7 || y === 6 && mid(x) < 4) ? plate.t : null); stamp(over, cells, high); lay(torso, over); }
    if (side) arm(torso, 0);
    lay(all, torso, p.lean);

    // Head
    const top = page(), f = dir === 'up' ? '' : look.face, front = dir === 'down', closed = shut || p.shut;
    fresh();
    each(1, 5, (x, y) => mid(x) > (y === 1 ? 1.5 : 2.5) ? null : y === 5 && x === 3 ? dark(skin) : skin);
    if (f === 'freckles') for (const x of front ? [3, 5, 8] : [6, 8]) put(x, 5, mix(skin, '#7a3a2a', 0.45));
    if (f === 'beard') each(5, 7, (x, y) => (front ? mid(x) < [3, 3, 2][y - 5] : x > 4 && x < [9, 9, 8][y - 5]) && !(y === 5 && (front ? mid(x) < 1 : x === 7)) ? (y === 7 ? dark(dye) : dye) : null);
    if (f === 'paint') for (const x of front ? [3, 4, 7, 8] : [5, 6, 7]) put(x, 5, scarf);
    stamp(top, cells, high); shade(top);
    const eyes = dir === 'up' ? [] : front ? [CX - 3, CX + 1] : [CX + 1], look0 = 27 + high;
    for (const x of eyes) {
      for (const j of [0, 1]) { if (!closed) dot(top, x + j, look0, INK); dot(top, x + j, look0 + 1, closed ? dark(dark(skin)) : INK); }
      if (!closed) dot(top, x + (front && x > CX ? 1 : 0), look0, '#ffffff');
      if (f !== 'beard' && f !== 'paint') dot(top, front ? (x < CX ? x - 1 : x + 2) : x - 1, look0 + 2, mix(skin, '#e8476f', 0.35));
    }
    const extra = page(); fresh();
    if (!HOODED.has(own(head) || head?.type)) each(-4, 10, (x, y) => {
      if (!HAIR[look.hair](dir, x, y)) return null;
      // Under a helmet only the hair below the brim shows.
      if (head && own(head) !== 'starcrown' && !['auracirclet', 'angelhalo', 'garland', 'mask'].includes(head.type) && own(head) !== 'stagcrest' && y < 4) return null;
      const main = look.hair === 'hood' ? cloth : dye;
      return look.hair === 'curls' && (x * 2 + y * 3) % 5 === 0 || y < 2 && x > 3 && x < 7 ? mix(main, '#ffffff', 0.2) : x > 7 || y > 6 || look.hair === 'hood' && y > 3 ? dark(main) : main;
    });
    if (f === 'glasses') for (const x of front ? [3, 4, 5, 6, 7, 8] : [6, 7, 8]) put(x, 4, x === 4 || x === 7 ? '#c9efff' : '#3a3346');
    if (f === 'patch') for (const [x, y] of front ? [[7, 4], [8, 4], [6, 4], [7, 5], [7, 3], [6, 3], [5, 3], [4, 2]] : [[7, 4], [8, 4], [7, 5], [6, 4], [5, 3], [4, 3], [6, 3]]) put(x, y, '#2a2233');
    stamp(extra, cells, high); shade(extra); lay(top, extra);
    if (head) { const hat = page(), iron = metal(head); fresh(); each(-6, 7, (x, y) => iron[(cut(HELMET, head) || HELMET.plain)(dir, x, y)]); stamp(hat, cells, high); shade(hat); lay(top, hat); }
    // The head leans a little further than the body and moves from side to side in a run.
    const moved = page(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (top[y * W + x]) dot(moved, x + p.sway, y, top[y * W + x]);
    lay(all, moved, p.lean);

    const c = canvas(W, H), pen = c.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, col = all[i] || (x && all[i - 1] || x < W - 1 && all[i + 1] || all[i - W] || all[i + W] ? INK : null);
      if (col) { pen.fillStyle = col; pen.fillRect(flip ? W - 1 - x : x, y, 1, 1); }
    }
    const push = p.sway + Math.round(p.lean * (35 - look0) / 16);
    c.eyes = eyes.flatMap(x => [x, x + 1]).map(x => [flip ? W - 1 - x - push : x + push, look0 + 1]);
    cache.set(key, c);
    return c;
  }
  // The colours of a sleeve and a hand, for an arm that's drawn along with the weapon in it
  hero.arm = (look = DATA.look, armour = {}) => { const body = look.armour !== 'hidden' && armour.body, sleeve = body ? metal(body).m : colour(look, 'clothes'), skin = colour(look, 'skin'); return { sleeve, sleeveDark: dark(sleeve), hand: skin, handDark: dark(skin), scarf: colour(look, 'scarf'), scarfDark: dark(colour(look, 'scarf')) }; };
  // How far the middle of the picture is from the player's own spot
  Object.assign(hero, { X: CX, Y: GROUND - 7, RUN });
  return hero;
};
