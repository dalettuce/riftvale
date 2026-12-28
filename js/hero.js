// Draws you, and the visitors who turn up between waves: one small body, dressed from DATA.looks and whatever armour is worn.
// The figure is 12 wide and 15 tall, set in a larger canvas so that hair and crests have room. Outlines are added at the end.
globalThis.HeroArt = ({ AURA, canvas, blend, TINT, REGAL, INK }) => {
  const WIDE = 20, TALL = 23, LEFT = 4, TOP = 6;
  const BODY = {
    down: ['....rrrr....', '...crrrrC...', '..cccccrC...', '..scccCRs...', '...ccCCR....', '...bbbbbb...', '...cccCCC...'],
    up: ['....rrrr....', '...crrrrC...', '..cccrcCC...', '..sccrRCs...', '...ccRCC....', '...bbbbbb...', '...cccCCC...'],
    side: ['....rrrr....', '...rrrrC....', '..RccccC....', '..RccssC....', '...cccCC....', '...bbbbbb...', '...cccCCC...']
  };
  // Which rows the feet reach in each step
  const FEET = [[2, 2], [2, 1], [1, 2]];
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
  const HOODED = new Set(['nightveil', 'hood', 'firefly', 'owlight', 'wolfsong']);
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

  const cache = new Map();
  const colour = (look, part) => DATA.looks[part].options.find(o => o.id === look[part])?.col;
  return function hero(dir, frame, flip, look = DATA.look, armour = {}) {
    if (look.armour === 'hidden') armour = {};
    const { head, body, legs, feet } = armour, id = it => it ? `${it.type}${it.rarity}${own(it) || ''}` : '';
    // An ethereal's own shape if it has one, then the shape of its kind
    const cut = (shapes, it) => it && (shapes[own(it)] || shapes[it.type]);
    const key = [dir, frame, flip, ...Object.values(look), id(head), id(body), id(legs), id(feet)].join();
    if (cache.has(key)) return cache.get(key);
    if (cache.size > 400) cache.clear(); // Trying on a lot of looks shouldn't pile up drawings
    const skin = colour(look, 'skin'), dye = colour(look, 'dye'), scarf = colour(look, 'scarf'), cloth = colour(look, 'clothes'), leather = colour(look, 'boots'), dark = c => blend(c, '#2a1638', 0.24);
    const cells = new Map(), put = (x, y, col) => col && x > -LEFT && x < WIDE - LEFT - 1 && cells.set(`${x},${y}`, col);
    const each = (from, to, f) => { for (let y = from; y <= to; y++) for (let x = -3; x < 15; x++) put(x, y, f(x, y)); };

    // Legs and feet
    const [left, right] = FEET[frame], shin = legs ? metal(legs) : null, sole = feet ? metal(feet) : null;
    for (const [x0, len] of [[3, left], [7, right]]) for (let i = 0; i < len; i++) for (const x of [x0, x0 + 1]) put(x, 13 + i, i === len - 1 && sole ? (x === x0 ? sole.m : sole.l) : i === 0 && shin ? (x === x0 ? shin.d : shin.m) : sole ? sole.d : x === x0 ? leather : dark(leather));
    if (sole) each(12, 14, (x, y) => sole[cut(FOOT, feet)?.(x, y)]);

    // Body
    const plate = body ? metal(body) : null;
    BODY[dir].forEach((row, j) => [...row].forEach((p, x) => {
      const skirt = j === 6;
      put(x, j + 6, p === 's' ? skin : p === 'r' ? scarf : p === 'R' ? dark(scarf) : p === 'b' ? (plate ? plate.t : leather)
        : p === '.' ? null : skirt && shin ? (p === 'c' ? shin.m : shin.d) : plate && !skirt ? (p === 'C' ? plate.d : j < 3 && x < 5 ? plate.l : plate.m) : p === 'c' ? cloth : dark(cloth));
    }));
    if (legs && LEGS[legs.type]) each(6, 14, (x, y) => shin[LEGS[legs.type](x, y)]);
    const drape = cut(CLOAK, body);
    if (plate) each(3, 14, (x, y) => drape ? plate[drape(x, y)] : mid(x) > 3 && mid(x) < 5 && (y === 7 || y === 6 && mid(x) < 4) ? plate.t : null);

    // Head
    each(1, 5, (x, y) => mid(x) > (y === 1 ? 1.5 : 2.5) ? null : dir !== 'up' && y === 4 && (dir === 'down' ? x === 4 || x === 7 : x === 7) ? INK : y === 5 && x === 3 ? dark(skin) : skin);
    const f = dir === 'up' ? '' : look.face, front = dir === 'down';
    if (f === 'freckles') for (const x of front ? [3, 5, 8] : [6, 8]) put(x, 5, blend(skin, '#7a3a2a', 0.45));
    if (f === 'beard') each(5, 7, (x, y) => (front ? mid(x) < [3, 3, 2][y - 5] : x > 4 && x < [9, 9, 8][y - 5]) && !(y === 5 && (front ? mid(x) < 1 : x === 7)) ? (y === 7 ? dark(dye) : dye) : null);
    if (f === 'paint') for (const x of front ? [3, 4, 7, 8] : [5, 6, 7]) put(x, 5, scarf);
    if (!HOODED.has(own(head) || head?.type)) each(-4, 10, (x, y) => {
      if (!HAIR[look.hair](dir, x, y)) return null;
      // Under a helmet only the hair below the brim shows.
      if (head && own(head) !== 'starcrown' && !['auracirclet', 'angelhalo'].includes(head.type) && own(head) !== 'stagcrest' && y < 4) return null;
      const main = look.hair === 'hood' ? cloth : dye;
      return look.hair === 'curls' && (x * 2 + y * 3) % 5 === 0 || y < 2 && x > 3 && x < 7 ? blend(main, '#ffffff', 0.2) : x > 7 || y > 6 || look.hair === 'hood' && y > 3 ? dark(main) : main;
    });
    if (f === 'glasses') for (const x of front ? [3, 4, 5, 6, 7, 8] : [6, 7, 8]) put(x, 4, x === 4 || x === 7 ? '#c9efff' : '#3a3346');
    if (f === 'patch') for (const [x, y] of front ? [[7, 4], [8, 4], [6, 4], [7, 5], [7, 3], [6, 3], [5, 3], [4, 2]] : [[7, 4], [8, 4], [7, 5], [6, 4], [5, 3], [4, 3], [6, 3]]) put(x, y, '#2a2233');
    if (head) { const iron = metal(head); each(-6, 7, (x, y) => iron[(cut(HELMET, head) || HELMET.plain)(dir, x, y)]); }

    const c = canvas(WIDE, TALL), pen = c.getContext('2d');
    for (let y = -TOP; y < TALL - TOP; y++) for (let x = -LEFT; x < WIDE - LEFT; x++) {
      const at = (i, j) => cells.get(`${x + i},${y + j}`), col = at(0, 0) || ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => at(i, j)) ? INK : null);
      if (col) { pen.fillStyle = col; pen.fillRect(flip ? WIDE - 1 - (x + LEFT) : x + LEFT, y + TOP, 1, 1); }
    }
    cache.set(key, c);
    return c;
  };
};
