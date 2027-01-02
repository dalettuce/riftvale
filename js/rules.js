// Game rules only: no drawing, sound or browser calls, so bots can run this file in Node.
globalThis.Rules = (() => {
  const T = 16, COLS = 40, ROWS = 28;
  const START = { x: 150, y: 300 };
  const PILLARS = [[8, 7], [9, 7], [8, 8], [9, 8], [17, 20], [18, 20], [30, 18], [31, 18], [31, 19], [22, 5], [22, 6], [6, 14]];
  // Houses as x, y, width, height
  const HOUSES = [[6, 5, 4, 2], [14, 4, 3, 2], [24, 4, 3, 2], [5, 11, 3, 2], [29, 12, 3, 2], [14, 20, 4, 2], [22, 21, 4, 2], [31, 19, 3, 3]];

  const FORGES = [[6, 8, 2, 2], [19, 6, 3, 2], [19, 17, 3, 2], [33, 18, 2, 3], [7, 22, 3, 1]];
  const SPIRES = [[9, 8], [10, 8], [9, 9], [15, 16], [16, 16], [16, 17], [22, 6], [22, 7], [28, 12], [29, 12], [12, 21], [24, 20], [25, 20], [33, 17], [33, 18], [6, 13]];

  // What stands on each tile inside the outer wall. '#' wall, '~' water, '!' lava, '_' a drop, '.' floor
  const LAYOUT = {
    deepspine: (x, y) => PILLARS.some(p => p[0] === x && p[1] === y) ? '#' : ((x - 20) / 5.6) ** 2 + ((y - 13) / 3.3) ** 2 < 1 ? '~' : '.',
    stillwinter: (x, y) => HOUSES.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h) ? '#' : ((x - 20) / 3.4) ** 2 + ((y - 13) / 2.4) ** 2 < 1 ? '~' : '.',
    choir: (x, y) => {
      if ([10, 16, 23, 29].includes(x) && [6, 13, 20].includes(y)) return '#';
      return (y > 7 && y < 12 || y > 14 && y < 19) && x > 5 && x < 34 && x !== 19 && x !== 20 ? '~' : '.';
    },
    // Two channels of lava with a pair of bridges each, and troughs of water for whoever catches fire
    kilnlands: (x, y) => [12, 13].includes(y) && [8, 9, 19, 20, 30, 31].includes(x) ? '~' : FORGES.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h) ? '#'
      : x > 12 && x < 16 && ![8, 9, 18, 19].includes(y) || x > 24 && x < 28 && ![6, 7, 16, 17].includes(y) ? '!' : '.',
    // Islands with narrow crossings. Nobody can walk over the gaps, but anything can fly over them.
    steppe: (x, y) => x > 11 && x < 15 && !(y > 5 && y < 9 || y > 16 && y < 20) || x > 24 && x < 28 && !(y > 4 && y < 8 || y > 13 && y < 17) || y > 11 && y < 14 && x > 14 && x < 25 && x !== 19 && x !== 20 ? '_' : '.',
    glass: (x, y) => SPIRES.some(p => p[0] === x && p[1] === y) ? '#' : ((x - 20) / 2.6) ** 2 + ((y - 12) / 1.9) ** 2 < 1 ? '~' : '.',
    ...DATA.layouts,
    yard: (x, y) => x < 10 || x > 30 || y < 7 || y > 19 ? '#' : x > 12 && x < 16 && y > 8 && y < 11 ? '~' : x > 25 && x < 29 && y > 16 && y < 19 ? '!' : '.',
    odrun: (x, y) => x < 6 || x > 33 || y < 4 || y > 22 || [9, 30].includes(x) && [9, 17].includes(y) ? '#' : '.'
  };
  const maps = Object.fromEntries([...Object.keys(DATA.areas), ...Object.keys(DATA.bosses), 'yard'].map(area => [area, Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => {
    const edge = 2 + ((x * 7 + y * 13) % 5 === 0 ? 1 : 0);
    return x < edge || y < edge || x >= COLS - edge || y >= ROWS - edge ? '#' : LAYOUT[area](x, y);
  }))]));
  let map = maps.deepspine, rocks = []; // The area being stepped, and any boulders lying about in it
  // Open ground with room for a rift, in every area
  const CLEARINGS = Object.fromEntries(Object.keys(DATA.areas).map(area => [area, maps[area].flatMap((row, y) => row.map((_, x) => ({ x: x * T + T / 2, y: y * T + T / 2, ok: [-1, 0, 1].every(j => [-1, 0, 1].every(i => maps[area][y + j]?.[x + i] === '.')) }))).filter(s => s.ok)]));
  // Where you come in: the usual spot, or the nearest one with room for a whole team if a wall or a pit is in the way.
  const STARTS = Object.fromEntries(Object.entries(CLEARINGS).map(([area, spots]) => {
    const roomy = p => [-2, -1, 0, 1, 2].every(i => [-1, 0, 1].every(j => maps[area][Math.floor(p.y / T) + j]?.[Math.floor(p.x / T) + i] === '.'));
    return [area, roomy(START) ? START : spots.filter(roomy).sort((a, b) => Math.hypot(a.x - START.x, a.y - START.y) - Math.hypot(b.x - START.x, b.y - START.y))[0] || START];
  }));
  const tile = (x, y) => (map[Math.floor(y / T)] || [])[Math.floor(x / T)] || '#';

  const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const WALLS = new Set(['#', '_']);
  const inRock = (x, y, r) => rocks.find(o => !o.fly && Math.hypot(o.x - x, o.y - y) < o.r + r);
  const blocked = (x, y, r) => !!inRock(x, y, r - 2) ||
    [[-r, -r], [0, -r], [r, -r], [-r, 0], [r, 0], [-r, r], [0, r], [r, r]].some(([a, b]) => WALLS.has(tile(x + a, y + b)));

  // Moves on each axis separately so things slide along walls. Returns true on a bump.
  function move(e, dx, dy, r) {
    let bump = false;
    if (blocked(e.x + dx, e.y, r)) bump = true; else e.x += dx;
    if (blocked(e.x, e.y + dy, r)) bump = true; else e.y += dy;
    return bump;
  }

  // Nobody stays inside a wall, however they got there.
  function free({ player: p }) {
    const r = DATA.player.radius, walled = (x, y) => [[-r, -r], [r, -r], [-r, r], [r, r]].some(([a, b]) => WALLS.has(tile(x + a, y + b)));
    if (!walled(p.x, p.y)) return;
    for (let d = 4; d < 400; d += 4) for (let i = 0; i < 16; i++) {
      const x = p.x + Math.cos(i * Math.PI / 8) * d, y = p.y + Math.sin(i * Math.PI / 8) * d;
      if (!walled(x, y)) { p.x = x; p.y = y; return; }
    }
  }

  // How many of each species and tier have been beaten, for the mob gallery.
  const noneBeaten = () => Object.fromEntries(Object.keys(DATA.mobs).map(k => [k, { tiers: DATA.tiers.map(() => 0), monarchs: 0 }]));
  const noProgress = () => Object.fromEntries(Object.keys(DATA.areas).map(a => [a, { wave: 1, best: 1 }]));
  const isOpen = (g, area) => { const n = (DATA.areas[area] || DATA.bosses[area]).needs; return !n || g.progress[n.area].best >= n.wave; };
  const knows = (e, id) => DATA.mobs[e.kind].moves.some(m => m.id === id && e.level >= m.level);
  // Each ranged weapon keeps its own ammo, filed under the item's id.
  const ammoMax = (g, it) => Items.type(it).ammo + Items.quirk(g, 'ammo') + bonus(it, 'ammo');
  const ammo = (g, it) => Math.min(ammoMax(g, it), g.player.quiver[it.id] ?? 99);

  // Clears the field, as after dying or travelling.
  function clearField(g, wait) {
    for (const m of team(g)) Object.assign(m, { enemies: [], young: [], storms: [], shots: [], foeShots: [], zones: [], moss: [], fires: [], totems: [], wells: [], orbits: [], fields: [], wires: [], meteors: [], domes: [], spells: [], puddles: [], later: [], rocks: [], waves: [], queue: null, guest: null, event: null, twist: null, spawnIn: wait });
  }

  function travel(g, area) {
    if (g.run || g.arena && g.omen || area === g.area && !g.arena || !Object.hasOwn(DATA.areas, area) || !isOpen(g, area)) return false;
    g.progress[g.area].wave = g.wave;
    g.arena = null; g.won = false;
    g.area = area;
    g.wave = g.progress[area].wave;
    clearField(g, 1.5);
    g.drops = [];
    g.player = newPlayer(g);
    g.player.safe = 1.5;
    emit(g, 'travel', { area });
    return true;
  }

  function create(save, seed = 1) {
    const s = save || { items: [Items.starter(1)], slots: [1, null, null], armour: {}, look: { ...DATA.look }, held: 0, calm: 0, leaves: 0, kills: 0, looted: 0, dry: 0, area: 'deepspine', wave: 1, progress: noProgress(), found: ['sword'], custom: [], beaten: noneBeaten(), blessings: Object.fromEntries(Object.keys(DATA.blessings).map(k => [k, 0])), stars: {}, nextItem: 2 };
    return {
      ...s, kits: s.kits || Items.freshKits(), seen: { ...s.seen }, time: 0, stop: 0, seed, events: [], nextId: 1,
      player: newPlayer(s), enemies: [], young: [], drops: [], storms: [], shots: [], puddles: [], moss: [], mossTick: 0,
      foeShots: [], zones: [], fires: [], totems: [], wells: [], orbits: [], fields: [], wires: [], meteors: [], domes: [], spells: [], pets: [], later: [], rocks: [], waves: [], arena: null, won: false, sky: 3, queue: null, event: null, guest: s.guest ? { ...s.guest, ...standBy(STARTS[s.area] || START, s.area) } : null, spawnIn: s.omen ? 4 : s.guest ? DATA.eventOdds.stay : 1.5, depth: 0
    };
  }

  // A clear spot close to the player for a visitor to stand
  function standBy(p, area) {
    const was = map; map = maps[area];
    let at = null;
    for (let i = 0; i < 24 && !at; i++) { const a = -1.2 + i * 1.9, r = 62 - i, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!blocked(x, y, 9) && tile(x, y) === '.') at = { x, y }; }
    map = was;
    return at || { x: p.x + 20, y: p.y };
  }
  function welcome(g, rand) {
    const guest = Events.visit(g, rand);
    if (!guest) return;
    g.guest = { ...guest, ...standBy(g.player, g.area) };
    g.spawnIn = DATA.eventOdds.stay;
    emit(g, 'guest', { id: guest.id, x: g.guest.x, y: g.guest.y });
  }

  const newPlayer = g => ({
    ...(g.arena ? DATA.bosses[g.arena].start : { x: (STARTS[g.area] || START).x, y: (STARTS[g.area] || START).y }), shell: !!g.stars?.cragheart, spinning: false, hp: Items.maxHealth(g), face: 0, moving: false, vx: 0, vy: 0,
    swing: null, combo: 0, comboLeft: 0, buffer: 0, rest: 0, quiver: {}, reload: {}, stored: 0,
    cool: {}, haste: { t: 0, power: 0 }, guard: { t: 0, power: 0 }, might: { t: 0, power: 0 }, barrier: { t: 0, power: 0 },
    lastHit: 0, lastType: '', primed: 0, still: 0, veil: 0, taunt: 0, hidden: 0, thirst: { t: 0, power: 0 }, charges: {}, ready: {}, flurry: { n: 0, t: 0 }, focus: 0, auraTick: 0,
    tempo: 0, swungAt: -9, pressedAt: -9, lift: 0, liftWait: 0,
    stamina: Items.maxStamina(g), breath: 0, mana: Items.maxMana(g), slow: 0, burning: 0, burn: 0, heat: 0,
    dash: 0, dashWait: 0, dashDir: 0, safe: 0, calm: 9, dead: 0
  });

  const random = g => {
    g.seed = (g.seed * 1664525 + 1013904223) >>> 0;
    return g.seed / 4294967296;
  };
  const emit = (g, type, info) => g.events.push(g.team ? { type, who: g.seat, ...info } : { type, ...info });
  // ---------- Playing together ----------
  // In co-op every player has a g of their own. They share the enemies, the waves and the map, and keep their own gear, shots and loot. See party.js.
  const team = g => g.team || [g];
  const alive = g => team(g).filter(m => !(m.player.dead > 0));
  const IDLE = { x: 0, y: 0 };
  const leads = g => !g.team || g.team[0] === g;
  const crowd = (g, more) => 1 + more * (team(g).length - 1);
  // Mobs go for whoever is closest, and don't change their minds too often.
  function prey(g, e, dt) {
    const all = alive(g), copies = e.boss ? [] : team(g).flatMap(m => m.spells.filter(s => s.kind === 'decoy').map(s => [m, s]));
    const copy = copies.filter(([, s]) => dist(s, e) < 190).sort((a, b) => dist(a[1], e) - dist(b[1], e))[0];
    if (copy) return lure(...copy);
    const loud = all.find(m => m.player.taunt > 0 && dist(m.player, e) < 240);
    if (loud) return loud;
    // Mobs can't see into smoke unless they bump into you.
    const up = e.boss ? all : all.filter(m => !(m.player.hidden > 0 && dist(m.player, e) > e.r + 14));
    if (!up.length && all.length) return lure(all[0], all[0].player.ghost);
    if (up.length < 2) return up[0] || g;
    e.bored = (e.bored || 0) - dt;
    const was = up.find(m => m.seat === e.prey);
    if (was && e.bored > 0) return was;
    const next = up.reduce((a, b) => dist(b.player, e) < dist(a.player, e) ? b : a);
    e.prey = next.seat; e.bored = e.boss ? 5 : 2;
    return next;
  }
  function renew(g, keep) {
    for (const m of team(g)) {
      const was = m.player, hp = Items.maxHealth(m);
      m.player = newPlayer(m); m.player.safe = 1.5; m.drops = [];
      if (g.team) m.player.x += (m.seat - (g.team.length - 1) / 2) * 18;
      if (keep) m.player.hp = Math.min(hp, Math.max(was.dead > 0 ? 0 : was.hp, hp * keep));
    }
  }

  const { held, upgrades, bonus, sig } = Items;
  const later = (g, wait, run) => g.later.push({ t: wait, run });
  // Pushes from explosions and quakes. Several in a row would fling enemies across the room, so they brace after the first.
  function shove(e, angle, push) {
    const b = DATA.brace;
    if (e.monarch) push *= DATA.monarch.push;
    if (e.braced > 0) push *= b.share; else e.braced = b.time;
    e.vx += Math.cos(angle) * push; e.vy += Math.sin(angle) * push;
  }
  const effectPower = (it, n) => n * (1 + it.stats.effectiveness / 100);

  function swap(g, slot) {
    const next = Items.find(g, g.slots[slot]), p = g.player;
    if (!Items.isWeapon(next) || slot === g.held || p.dead > 0) return false;
    g.held = slot;
    p.swing = null; p.combo = 0; p.comboLeft = 0; p.buffer = 0; p.tempo = 0;
    p.rest = Math.max(p.rest, 0.12);
    p.primed = p.lastHit > 0 && p.lastType !== next.type ? DATA.player.swapWindow : 0;
    if (p.primed) runTrigger(g, 'onSwap', next);
    emit(g, 'swap', {});
    return true;
  }

  // Poison bites twice a second. Fire burns once a second, whoever it is on, and water puts it out.
  function burns(who, dt) {
    if (!(who.burning > 0)) { who.heat = 0; return false; }
    who.heat = (who.heat || 0) + dt;
    who.burning = Math.max(0, who.burning - dt);
    return who.heat > 1 - 1e-6 && ((who.heat -= 1), true);
  }
  // Sets an enemy alight. A weaker flame keeps a stronger one going but doesn't replace it.
  function kindle(e, power, time, item) {
    if (!(e.burning > 0 && e.dots.burning?.power > power)) e.dots.burning = { power, item };
    e.burning = Math.max(e.burning, time);
  }
  // Poison wears off by itself, and food clears it straight away.
  function poison(g, power, time = 4) {
    if (sheltered(g, g.player)) return;
    const p = g.player;
    if (g.god || p.dead > 0 || p.safe > 0 && !(p.poisoned > 0) && p.shell) return;
    p.venom = p.poisoned > 0 ? Math.max(p.venom, power) : power;
    p.poisoned = Math.max(p.poisoned || 0, time);
  }
  function ignite(g, power, time = DATA.fire.time) {
    const p = g.player;
    if (g.god || p.dead > 0 || inWater(g, p.x, p.y + 4) || sheltered(g, p)) return;
    p.burn = p.burning > 0 ? Math.max(p.burn, power) : power;
    p.burning = Math.max(p.burning, time);
  }
  const mob = e => DATA.mobs[e.kind];
  const trait = e => e.trait ? DATA.monarch.traits[e.trait] : {};
  const pick = (g, list) => list[Math.floor(random(g) * list.length)];

  function pickKind(g) {
    const here = DATA.areas[g.area].mobs, far = g.run ? Items.stage(g.wave, g).step * 2 : g.wave, open = Object.keys(here).filter(k => here[k].from <= far);
    return open[Items.roll(open.map(k => here[k].weight), () => random(g))];
  }

  // Mobs' health climbs faster than a weapon's damage does. When co-op lifts everyone's gear, this keeps a fight as long as it would be at the team's real level.
  const force = level => 1 + 0.036 * (9 + 0.9 * level);
  const lighter = (g, level) => { const lift = g.run?.lift, was = Math.max(1, level - lift), h = DATA.waves.health; return lift > 0 ? Math.min(1, h(was) / force(was) * force(level) / h(level)) : 1; };

  // The odds of each tier at a level, as shares that add up to 1.
  function tierOdds(level) {
    const rows = DATA.tierOdds, i = rows.findIndex(r => r.level >= level);
    const b = rows[i < 0 ? rows.length - 1 : i], a = i > 0 ? rows[i - 1] : b, k = a === b ? 0 : (level - a.level) / (b.level - a.level);
    const odds = a.odds.map((n, t) => n + (b.odds[t] - n) * k), sum = odds.reduce((x, y) => x + y);
    return odds.map(n => n / sum);
  }

  // A species always appears in the wave that introduces it. Any mob might turn out to be a monarch.
  function startWave(g) {
    g.player.shell = !!g.stars.cragheart;
    if (!g.run) return fillWave(g);
    const at = Items.stage(g.wave, g);
    if (at.boss) { enterArena(g, at.boss); return; }
    // The same challenge code always brings the same waves.
    const seed = g.seed, rand = Items.seeded(g.run.seed, g.wave + 5000);
    g.seed = Math.floor(rand() * 4294967296);
    fillWave(g);
    g.seed = seed;
  }
  function fillWave(g) {
    const w = DATA.waves, here = DATA.areas[g.area].mobs, many = crowd(g, 0.35), level = Items.mobLevel(g), rank = Math.max(1, level - (g.run?.lift || 0));
    const fresh = !g.run && Object.keys(here).find(k => here[k].from === g.wave);
    g.queue = Array.from({ length: Math.round(w.count(g.wave + (g.run?.coop === 'gear' ? 4 : g.area === 'deepspine' || g.run ? 0 : 3)) * many) }, () => ({ kind: pickKind(g), tier: Items.roll(tierOdds(rank), () => random(g)) }));
    // Only so many of the top tiers fit in a wave, and the toughest arrive last.
    for (const t of [4, 3]) {
      let room = DATA.tierCap[t](rank);
      for (const m of g.queue) if (m.tier === t && room-- <= 0) m.tier--;
    }
    for (const m of g.queue) m.order = m.tier + random(g) * 1.6;
    g.queue.sort((a, b) => a.order - b.order);
    if (fresh) g.queue[0].kind = fresh;
    // The stranger's bargain makes everything a tier tougher, and a duel is with one monarch.
    if (g.pact) for (const m of g.queue) m.tier = Math.min(4, m.tier + 1);
    if (g.duel) g.queue = [{ kind: g.queue[0].kind, tier: g.duel, monarch: true }];
    let crowns = g.duel ? DATA.monarch.perWave : 0;
    for (const m of g.queue) if (crowns < DATA.monarch.perWave && random(g) < DATA.monarch.chance(rank)) {
      crowns++;
      m.monarch = true;
      m.tier = Math.max(DATA.monarch.minTier, m.tier);
    }
    g.twist = twistFor(g, fresh);
    if (g.twist) { g.lastTwist = g.twist; g.twistAt = g.wave; twistQueue(g); }
    emit(g, 'wave', { wave: g.wave, level, fresh, twist: g.twist });
  }

  // ---------- Strange waves ----------
  // Which twist this wave gets, if any. In a challenge it only depends on the code and the floor.
  function twistFor(g, fresh) {
    const S = DATA.strange, all = Object.keys(DATA.twists), home = DATA.areas[g.area];
    if (fresh || g.pact || g.duel || g.wave < S.from) return null;
    const roll = w => Items.seeded(g.run.seed, w + 7000), rand = g.run ? roll(g.wave) : () => random(g);
    if (rand() > (g.run ? S.run : S.chance)) return null;
    if (g.run ? g.wave > S.from && roll(g.wave - 1)() <= S.run : Math.abs(g.wave - g.twistAt) < S.gap) return null;
    const fits = id => id !== g.lastTwist && !(id === 'stars' && home.strikes) && !(id === 'wild' && !team(g).some(m => m.slots.some(s => { const it = Items.find(m, s); return it && !Items.isWeapon(it); })));
    const at = Math.floor(rand() * all.length);
    for (let i = 0; i < all.length; i++) { const id = all[(at + i) % all.length]; if (fits(id)) return id; }
    return null;
  }
  const twist = g => DATA.twists[g.twist] || {};
  function twistQueue(g) {
    const t = twist(g);
    if (g.twist === 'swarm') g.queue = g.queue.flatMap(m => m.monarch ? [m] : [m, { ...m }]).slice(0, 26);
    if (g.twist === 'giants') g.queue = g.queue.filter((m, i) => m.monarch || i % 2 === 0);
    if (t.runner) g.queue.splice(1, 0, { kind: 'magpie', tier: Math.min(3, Math.max(...g.queue.map(m => m.tier))), runner: t.runner });
    g.sky = 3;
  }
  function stepTwist(g, dt) {
    const t = twist(g), up = alive(g);
    if (t.stars && up.length && g.enemies.length && (g.sky -= dt) <= 0) {
      const p = pick(g, up).player;
      g.sky = t.stars.every;
      for (let i = 0; i < 3; i++) { zone(g, p.x + (random(g) - 0.5) * 190, p.y + (random(g) - 0.5) * 130, t.stars.r, 1.1 + i * 0.25, t.stars.damage * DATA.waves.damage(Items.mobLevel(g)), 'star', SKY); g.zones.at(-1).blast = t.stars.share; }
    }
    if (g.enemies.some(e => e.gone)) g.enemies = g.enemies.filter(e => !e.gone);
  }
  // What a fallen mob does in a strange wave
  function lastTrick(g, e) {
    const t = twist(g);
    if (e.boss || e.clone || e.minion || e.half) return;
    if (t.fuse) { zone(g, e.x, e.y, t.fuse.r, t.fuse.time, e.dmg, 'bomb', SKY); g.zones.at(-1).blast = t.fuse.share; }
    if (t.halves && !e.runner) for (const side of [-1, 1]) {
      spawn(g, { kind: e.kind, tier: e.tier });
      const o = g.enemies.at(-1), hp = Math.round(e.maxHp * t.halves.hp * (e.monarch ? 0.5 : 1));
      Object.assign(o, { x: e.x, y: e.y, level: e.level, hp, maxHp: hp, half: true, size: e.size * t.halves.size, r: Math.max(6, Math.round(e.r * t.halves.size)), dmg: e.dmg * t.halves.dmg, t: 0.35, side, wait: 0.8 });
      move(o, side * 14, 0, o.r);
    }
  }
  // The raven with the sack never fights. It makes for whichever clearing is furthest from everyone, until its time is up.
  function runOff(g, e, dt) {
    if ((e.runner -= dt) <= 0) { e.gone = true; emit(g, 'escaped', { x: e.x, y: e.y }); return; }
    const near = alive(g).map(m => m.player).sort((a, b) => dist(a, e) - dist(b, e))[0];
    // The sack is heavy, so it has to stop for breath every few seconds.
    if (!near || e.runner % 4.5 < 1.1) return;
    if (!e.goal || dist(e, e.goal) < 16 || (e.think = (e.think || 0) - dt) <= 0) {
      e.think = 1.1;
      const spots = Array.from({ length: 10 }, () => pick(g, CLEARINGS[g.area])), away = Math.atan2(e.y - near.y, e.x - near.x);
      const good = s => Math.min(260, dist(s, near)) - Math.abs(angleDiff(Math.atan2(s.y - e.y, s.x - e.x), away)) * 70 + Math.min(80, dist(s, e));
      e.goal = spots.reduce((a, b) => good(b) > good(a) ? b : a);
    }
    const v = DATA.player.speed * (dist(near, e) < 130 ? 0.8 : 0.45) * (e.chilled > 0 ? 0.55 : 1) * (e.tangled > 0 ? 0.4 : 1) * dt, way = steer(g, e, Math.atan2(e.goal.y - e.y, e.goal.x - e.x));
    e.face = way; e.walk += v;
    move(e, Math.cos(way) * v, Math.sin(way) * v, e.r);
  }

  // Every wave opens its rifts in new places, away from you and from each other. In a challenge they're the same for everyone.
  function openRifts(g) {
    const w = DATA.waves, now = g.run ? g.wave : `${g.area}${g.wave}`, p = g.player;
    if (g.riftsFor === now) return;
    g.riftsFor = now;
    const rand = Items.seeded(g.run ? g.run.seed : g.seed, g.wave + 9000), from = g.run ? STARTS[g.area] || START : p, spots = CLEARINGS[g.area];
    g.rifts = [];
    for (let i = w.rifts(g.wave + (g.area === 'deepspine' || g.run ? 0 : 3)); i > 0; i--) {
      // The best of a few guesses, so they spread out without always landing in the corners
      const room = s => Math.min(dist(s, from), g.guest ? dist(s, g.guest) * 1.5 : 999, ...g.rifts.map(o => dist(o, s) * 0.8), 340), tries = Array.from({ length: 9 }, () => spots[Math.floor(rand() * spots.length)]);
      const at = tries.reduce((a, b) => room(b) > room(a) ? b : a);
      g.rifts.push({ x: at.x, y: at.y, born: g.time });
    }
  }
  // Mobs take turns between the rifts, but nothing steps out right on top of you.
  function riftFor(g) {
    openRifts(g);
    const far = g.rifts.filter(r => team(g).every(m => dist(r, m.player) > 90)), from = far.length ? far : g.rifts;
    return from[g.nextId % from.length];
  }

  // How much of their health the toughest mobs keep, from how close they are to the level of the best weapon you have out.
  function fair(g, tier, level) {
    const f = DATA.fair;
    if (!f.most[tier] || g.run?.lift) return 1;
    const best = Math.max(...team(g).flatMap(m => Items.equipped(m)).filter(Items.isWeapon).map(it => it.level));
    return 1 - f.most[tier] * Math.min(1, Math.max(0, (level - best - f.from) / (f.full - f.from)));
  }
  function spawn(g, { kind, tier, monarch, runner }) {
    const tw = twist(g);
    const rank = DATA.tiers[tier], k = DATA.mobs[kind], m = DATA.monarch, w = DATA.waves, a = random(g) * 6.28, rift = riftFor(g);
    const level = Math.max(1, Items.mobLevel(g) + Math.floor(random(g) * 3) - 1);
    const hp = Math.round((monarch ? m.hp(k.hp) * rank.monarchHp : k.hp * rank.hp) * w.health(level) * lighter(g, level) * crowd(g, 0.5) * fair(g, tier, level) * (tw.hp || 1) * (runner ? 0.7 : 1) * Items.deeper(g, 'health'));
    const e = {
      id: g.nextId++, kind, tier, level, monarch: !!monarch, trait: monarch ? pick(g, Object.keys(m.traits)) : null, name: monarch ? pick(g, m.names) : '',
      x: rift.x + Math.cos(a) * 12, y: rift.y + Math.sin(a) * 12, hp, maxHp: hp, r: Math.min(15, Math.round(k.radius * rank.size * (monarch ? 1.2 : 1) * (tw.size || 1) * (runner ? 0.8 : 1))), ...(runner && { runner, sack: true }),
      dmg: k.damage * rank.damage * w.damage(level) * (monarch ? m.damage : 1) * (tw.dmg || 1) * Items.deeper(g, 'damage'), pace: w.speed(level) * (tw.pace || 1), size: rank.size * (monarch ? m.size : 1) * (tw.size || 1) * (runner ? 0.75 : 1),
      crack: 0, broken: false, snuff: 0, charge: 0, caught: 0, side: random(g) < 0.5 ? -1 : 1, pulse: 3, cast: 2,
      face: Math.PI, state: 'emerge', t: 0.7, wait: 1, vx: 0, vy: 0, soaked: 0, chilled: 0, tangled: 0, withered: 0, burning: 0, poisoned: 0, dots: {}, dotTick: 0.5, stolen: 0, turned: false, flash: 0, walk: 0
    };
    g.enemies.push(e);
    if (kind === 'kilnback' && !monarch && e.id % 3 === 1) g.young.push({ x: e.x, y: e.y, face: Math.PI, parent: e.id, walk: 0, fleeing: false });
    emit(g, monarch ? 'monarch' : 'spawn', { x: e.x, y: e.y, mob: e });
  }

  // ---------- Boss fights ----------
  // The boss is level with the gear in your slots, so he's a fight whenever you come.
  function bossLevel(g, id) {
    if (g.run) return Math.max(6, Items.mobLevel(g));
    const gear = g.slots.map(s => Items.find(g, s)).filter(Boolean).map(i => i.level);
    return Math.max(DATA.bosses[id].minLevel, Math.round((gear.reduce((a, b) => a + b, 0) / gear.length - 9) / 0.9));
  }
  // How good the team's gear is, from 0 to 1: its tier, and how far its trees have grown. Bosses rise to meet it.
  function might(g) {
    const all = team(g).flatMap(m => m.slots.map(s => Items.find(m, s)).filter(Boolean));
    const share = all.reduce((n, it) => n + it.rarity / 4 * 0.5 + it.trees.reduce((a, t) => a + t.done, 0) / 15 * 0.5, 0) / Math.max(1, all.length);
    return Math.max(0, Math.min(1, share));
  }
  function enterArena(g, id) {
    const M = DATA.bossMight, over = Math.max(0, might(g) - M.from) / (1 - M.from), b = DATA.bosses[id], level = bossLevel(g, id), hp = Math.round(b.hp * (M.hp + M.more * over) * (g.run ? DATA.run.bossHp * Items.deeper(g, 'health', 0.5) : 1) * DATA.waves.health(level) * lighter(g, level) * crowd(g, 0.8));
    // Health and armour help, but a boss is used to people who bring plenty of both.
    const all = team(g), tough = Math.max(1, all.reduce((n, m) => n + Items.maxHealth(m) / 100 / Math.max(0.15, 1 - Items.protection(m)), 0) / all.length) ** M.tough;
    clearField(g, 99);
    Object.assign(g, { arena: id, won: false, queue: [] });
    renew(g, g.run ? 0.6 : 0);
    for (const m of team(g)) m.player.face = -Math.PI / 2;
    spawn(g, { kind: id, tier: b.tier, monarch: true });
    g.events.pop(); // Not a monarch, so no monarch fanfare
    Object.assign(g.enemies[0], { boss: true, trait: null, name: b.name, level, hp, maxHp: hp, x: b.x, y: b.y, r: DATA.mobs[id].radius, dmg: b.damage * Items.deeper(g, 'damage', 0.5) * DATA.waves.damage(level) * (1 + M.damage * over) * tough, size: 1, t: 2, rouse: 0, face: Math.PI / 2, phase: 0, turn: 0, wait: 1, drip: 2, parade: 1 });
    emit(g, 'boss', { id });
  }
  function fight(g, id) {
    if (g.run || g.arena || !Object.hasOwn(DATA.bosses, id) || !isOpen(g, id)) return false;
    g.progress[g.area].wave = g.wave;
    enterArena(g, id);
    return true;
  }
  function leaveArena(g) {
    g.arena = null; g.won = false; g.drops = [];
    clearField(g, 2);
    g.player = newPlayer(g);
    g.player.safe = 1.5;
    emit(g, 'travel', { area: g.area });
  }
  function felled(g, e) {
    const b = DATA.bosses[e.kind], first = !g.stars[b.star];
    // Who didn't have its charm yet. For everybody else it's a duplicate, which turns into an ethereal: see `found` in items.js.
    e.fresh = team(g).filter(m => !m.stars[b.star]).map(m => m.seat ?? 0); g.won = true; g.omen = null; g.zones = []; g.waves = []; g.foeShots = []; g.fires = [];
    for (const m of team(g)) { m.later = []; m.stars[b.star] = true; m.player.shell = true; }
    emit(g, 'felled', { x: e.x, y: e.y, id: e.kind, first, fresh: e.fresh });
  }

  function dropRock(g, x, y, delay) { if (g.enemies[0]?.kind === 'odrun') zone(g, x, y, 15, delay, g.enemies[0].dmg * 0.8, 'rock', g.enemies[0]); }
  // Any attack that touches a boulder sends it flying, and roughly at the boss is good enough.
  function launch(g, o, angle, item) {
    const e = g.enemies.find(q => q.boss);
    if (e && Math.abs(angleDiff(Math.atan2(e.y - o.y, e.x - o.x), angle)) < 0.75) angle = Math.atan2(e.y - o.y, e.x - o.x);
    o.fly = { angle, item, t: 1.2 };
    emit(g, 'launch', { x: o.x, y: o.y });
  }
  function stepRocks(g, dt) {
    for (const o of g.rocks) if (o.fly) {
      o.x += Math.cos(o.fly.angle) * 330 * dt; o.y += Math.sin(o.fly.angle) * 330 * dt;
      const foe = g.enemies.find(e => e.hp > 0 && e.state !== 'emerge' && dist(e, o) < e.r + o.r);
      if (foe?.boss) {
        const b = DATA.bosses[foe.kind];
        hurtEnemy(g, foe, foe.maxHp * b.rockHit / damageTaken(g, foe), 'quake', o.fly.item);
        if (foe.hp > 0 && foe.state !== 'stunned' && ++foe.crack >= b.hitsToStagger) { foe.crack = 0; foe.state = 'stunned'; foe.t = b.stagger; emit(g, 'break', { x: foe.x, y: foe.y }); }
      } else if (foe) hurtEnemy(g, foe, effectPower(o.fly.item, 30), 'quake', o.fly.item);
      if (foe || tile(o.x, o.y) === '#' || (o.fly.t -= dt) <= 0) o.hp = 0;
    }
    // A shockwave runs along the floor. Boulders shelter whoever is behind them, but only survive two.
    for (const w of g.waves) {
      const before = w.r;
      w.r += w.speed * dt;
      for (const o of g.rocks) { const d = dist(o, w); if (d > before && d <= w.r) o.hp--; }
      for (const m of team(g)) {
        const p = m.player, d = dist(p, w), met = w.met ||= new Set();
        if (d <= before - 4 || d > w.r + 4 || met.has(p)) continue;
        const a = Math.atan2(p.y - w.y, p.x - w.x);
        const covered = [...g.rocks].some(o => !o.fly && dist(o, w) < d && Math.abs(Math.sin(angleDiff(Math.atan2(o.y - w.y, o.x - w.x), a))) * dist(o, w) < o.r + 4 && Math.cos(angleDiff(Math.atan2(o.y - w.y, o.x - w.x), a)) > 0);
        if (covered) emit(m, 'sheltered', { x: p.x, y: p.y });
        if (covered || hurtPlayer(m, w.dmg, a, null)) met.add(p);
      }
    }
    g.waves = g.waves.filter(w => w.r < (w.most || (g.arena ? 460 : 330)));
    for (const o of g.rocks) if (o.hp <= 0) emit(g, 'shatter', { x: o.x, y: o.y });
    g.rocks = rocks = g.rocks.filter(o => o.hp > 0);
  }

  // ---------- The ground ----------
  // Lava, wind and lightning, which don't take sides
  function stepGround(g, dt) {
    const a = DATA.areas[g.area];
    if (!g.arena) ride(g, dt);
    for (const m of team(g)) {
      const p = m.player;
      if (tile(p.x, p.y + 4) !== '!' || p.dash > 0 || p.lift > 0 || p.dead > 0 || p.safe > 0 || g.god) continue;
      if (!(p.burning > 0)) p.heat = 1; // Lava doesn't wait a second before it hurts
      ignite(m, DATA.lava.player);
    }
    for (const e of g.enemies) if (tile(e.x, e.y) === '!' && !FIREPROOF.has(e.kind) && !e.air && e.state !== 'emerge' && e.hp > 0) {
      if (!(e.burning > 0)) e.heat = 1;
      e.soaked = 0;
      kindle(e, e.maxHp * DATA.lava.mobs * (e.monarch ? 1 / 3 : 1), DATA.fire.time, held(g));
    }
    if (g.arena) return;
    if (a.wind) {
      g.wind = Math.sin(g.time * 0.13) * 3.1;
      for (const s of [...team(g).flatMap(m => m.shots), ...g.foeShots]) if (s.kind !== 'bee') { s.x += Math.cos(g.wind) * a.wind * dt; s.y += Math.sin(g.wind) * a.wind * dt; }
    }
    const up = alive(g);
    if (a.strikes && up.length && g.enemies.length && (g.sky -= dt) <= 0) {
      const k = a.strikes, p = (up.length > 1 ? pick(g, up) : up[0]).player;
      g.sky = k.every;
      for (let i = 0; i < 3; i++) zone(g, p.x + (random(g) - 0.5) * 170, p.y + (random(g) - 0.5) * 120, k.radius, 1.1 + i * 0.2, k.damage, k.kind || 'sky', SKY);
    }
  }
  // Moving floors carry everything that walks, and food and leaves too.
  function ride(g, dt) {
    const v = !g.arena && !g.yard && DATA.areas[g.area].belts;
    if (!v) return;
    const way = o => ({ '>': 1, '<': -1 })[tile(o.x, o.y + 3)] || 0;
    for (const m of alive(g)) move(m.player, way(m.player) * v * dt, 0, 5);
    for (const e of g.enemies) if (!mob(e).hover && !e.air && !e.boss) move(e, way(e) * v * dt, 0, e.r);
    for (const m of team(g)) for (const d of m.drops) move(d, way(d) * v * dt, 0, 3);
  }
  const FIREPROOF = new Set(['kilnback', 'wickling', 'echolisk', 'drone', 'jelly']), SKY = { hp: 1, state: 'windup' };

  // Brings a flying mob down to where swords can reach it
  function ground(g, e) {
    if (!e.air || e.hp <= 0) return;
    e.air = false; e.tire = 0; e.state = 'stunned'; e.t = mob(e).grounded;
    emit(g, 'grounded', { x: e.x, y: e.y });
  }

  // How much of the damage gets through, from the species, monarch traits and debuffs.
  function damageTaken(g, e) {
    const k = mob(e);
    let m = trait(e).taken || 1;
    if (e.boss) m *= (e.state === 'stunned' ? DATA.bosses[e.kind].cracked : DATA.bosses[e.kind].stone) * (e.guarded ? DATA.bosses[e.kind].shield : 1);
    if (e.kind === 'wickling' && e.snuff <= 0) m *= k.litTaken;
    if (e.kind === 'mossmother' && e.chilled > 0) m *= k.coldTaken;
    if (e.kind === 'jelly' && e.state === 'windup') m *= k.open;
    if (e.withered > 0) m *= 1.25;
    if (warded(g, e)) m *= DATA.monarch.traits.warding.shield;
    return m;
  }
  const warded = (g, e) => g.enemies.some(o => o !== e && o.trait === 'warding' && o.hp > 0 && dist(o, e) < DATA.monarch.traits.warding.range);

  function snuff(g, e) {
    if (e.kind !== 'wickling') return;
    if (e.snuff <= 0) emit(g, 'snuff', { x: e.x, y: e.y });
    e.snuff = mob(e).snuffTime;
  }

  // What a beaten mob leaves behind: experience, leaves, gear and food
  function spoils(g, e, item) {
    if (e.minion || e.half) return; // Called up by a boss, who could do it all day
    if (e.boss) { felled(g, e); g.enemies = g.enemies.filter(o => o === e); }
    for (const m of team(g)) reward(m, e, m === g ? item : held(m));
    if (e.stolen) { gainMana(g, e.stolen * 2 + mob(e).bonus); emit(g, 'refund', { x: e.x, y: e.y }); }
    if (e.monarch) emit(g, 'dethroned', { x: e.x, y: e.y });
  }
  // In co-op everybody gets loot of their own from every mob.
  function reward(g, e, item) {
    g.kills++;
    g.beaten[e.kind].tiers[e.tier]++;
    if (e.monarch) g.beaten[e.kind].monarchs++;
    g.dry++;
    // The weapon that lands the kill learns most, but everything equipped learns something.
    const rank = DATA.tiers[e.tier], pay = g.twist ? twist(g).pay || DATA.strange.pay : 1, xp = Math.round(mob(e).xp * rank.xp * (e.monarch ? DATA.monarch.xp : 1) * pay);
    for (const o of Items.equipped(g)) if (o !== item) o.xp += Math.round(xp / 2);
    item.xp += xp;
    // Part of a leaf is a chance at a whole one.
    let leaves = (rank.leaves + (e.monarch ? DATA.monarch.leaves : 0)) * (1 + Items.aid(g, 'leaves')) * (g.run?.coop ? DATA.trial.more : g.run ? DATA.run.solo.leaves : 1) * pay + (e.sack ? 15 : 0);
    if (leaves % 1) leaves = Math.floor(leaves + random(g));
    for (let i = leaves; i > 0; i--) g.drops.push({ x: e.x + (random(g) - 0.5) * 24 * (e.size - 0.8), y: e.y + (random(g) - 0.5) * 24 * (e.size - 0.8), t: 0 });
    const found = g.run && g.run.coop !== 'gear' ? null : Items.loot(g, () => random(g), e);
    if (e.boss && found) {
      // Two more on the other side, and leaves all round
      for (const [i, it] of Items.bossLoot(g, () => random(g), e).entries()) { g.drops.push({ x: e.x + (i ? -34 : 34), y: e.y + 16, t: 0, item: it }); emit(g, 'loot', { x: e.x, y: e.y, rarity: it.rarity }); }
      for (let i = 0; i < DATA.bossLoot.leaves; i++) { const w = i * 6.28 / DATA.bossLoot.leaves; g.drops.push({ x: e.x + Math.cos(w) * 40, y: e.y + 10 + Math.sin(w) * 24, t: 0 }); }
    }
    if (found) {
      if (!e.monarch) g.looted++;
      g.dry = 0;
      g.drops.push({ x: e.x + (blocked(e.x + 10, e.y + 4, 4) ? 0 : 10), y: e.y + 4, t: 0, item: found });
      emit(g, 'loot', { x: e.x, y: e.y, rarity: found.rarity });
    }
    // Food turns up more often when you need it, and monarchs always carry some.
    const f = DATA.foodDrop, p = g.player;
    if (e.monarch || random(g) < (p.hp < Items.maxHealth(g) * f.hurtBelow ? f.hurt : f.chance)) {
      const foods = Object.keys(DATA.foods), food = e.monarch ? 'lunch' : foods[Items.roll(foods.map(k => DATA.foods[k].weight), () => random(g))];
      g.drops.push({ x: e.x - (blocked(e.x - 12, e.y + 4, 4) ? 0 : 12), y: e.y + 4, t: 0, food });
    }
  }

  function hurtEnemy(g, e, dmg, kind, item) {
    if (e.hp <= 0 || e.away) return;
    if (e.clone) { shatterClone(g, e, true); return; }
    if (Items.type(item).cls === 'artefact' && e.kind === 'tollkeeper') dmg *= 0.5;
    // Moss Golems soak up lightning, but too much of it overloads them.
    if (e.kind === 'mossmother' && kind === 'storm') {
      emit(g, 'absorb', { x: e.x, y: e.y });
      if (++e.charge < mob(e).absorb) return;
      e.charge = 0;
      stun(e, 2);
      emit(g, 'overload', { x: e.x, y: e.y });
      dmg = e.maxHp * (e.monarch ? mob(e).overload.monarch : mob(e).overload.hp);
    }
    if (kind === 'wave') snuff(g, e);
    dmg *= mob(e).takes?.[kind] || 1;
    // A swelling Boom Shroom goes off early when it's hit, among its own friends.
    if (e.kind === 'shroom' && e.state === 'windup' && dmg > 0 && kind !== 'link') {
      e.state = 'rest'; e.t = mob(e).rest;
      emit(g, 'slam', { x: e.x, y: e.y, r: mob(e).blast * e.size, kind: 'pop' });
      for (const o of [...g.enemies]) if (o !== e && !o.boss && o.hp > 0 && dist(o, e) < mob(e).blast * e.size + o.r) hurtEnemy(g, o, o.maxHp * mob(e).backfire * (o.monarch ? 1 / 3 : 1), 'link', item);
    }
    // Echolisks have already heard the item that hit them last. Shots tire a Cloud Drake until it has to land.
    if (e.kind === 'echolisk') { if (e.heard === item.id) dmg *= mob(e).heard; e.heard = item.id; }
    if (e.air && kind === 'gust') ground(g, e);
    if (kind === 'moss' && e.kind === 'mossmother') dmg *= mob(e).mossTaken;
    dmg *= 1 + (kind === 'storm' || kind === 'quake' || kind === 'boom' ? Items.quirk(g, kind) : 0) + (e.monarch ? Items.quirk(g, 'monarch') : 0);
    dmg *= damageTaken(g, e);
    // A ruby chalice turns some of it into health.
    const thirst = g.player.thirst;
    if (thirst?.t > 0 && !(g.player.dead > 0)) g.player.hp = Math.min(Items.maxHealth(g), g.player.hp + Math.min(5, Math.min(dmg, e.hp) * thirst.power));
    if (e.boss && !e.finished) {
      // No single blow takes much off a boss, and none carries it past the end of a phase.
      const M = DATA.bossMight, gate = M.gates.find(n => e.hp > e.maxHp * n), most = e.maxHp * M.burst;
      if (e.rouse > 0) { e.flash = 0.03; return; }
      if (dmg > most) dmg = most + Math.min(most, (dmg - most) * 0.15);
      if (gate && e.hp - dmg < e.maxHp * gate) { dmg = Math.max(0, e.hp - e.maxHp * (gate - 0.002)); e.rouse = M.rouse; if (e.state === 'stunned' || e.state === 'rest') { e.t = Math.min(e.t, 0.3); } emit(g, 'rouse', { x: e.x, y: e.y }); g.waves.push({ x: e.x, y: e.y, r: 12, speed: 170, dmg: e.dmg * 0.5, most: 120 }); }
    }
    e.hp -= dmg;
    e.flash = 0.09;
    // Linked enemies share their pain.
    if (e.linked > 0 && kind !== 'link') for (const o of [...g.enemies]) if (o !== e && o.linked > 0 && o.hp > 0 && dist(o, e) < 160) hurtEnemy(g, o, dmg * 0.5 / damageTaken(g, o), 'link', item);
    if (e.air && (e.tire = (e.tire || 0) + dmg) > e.maxHp * mob(e).tire) ground(g, e);
    if (e.kind === 'parallax' && e.hp > 0 && knows(e, 'refract') && e.state !== 'stunned' && (e.slip || 0) <= 0) swapClone(g, e);
    emit(g, 'damage', { x: e.x, y: e.y, dmg: Math.max(1, Math.round(dmg)), kind });
    if (e.hp > 0) return;
    if (!g.yard) { spoils(g, e, item); lastTrick(g, e); }
    emit(g, 'kill', { x: e.x, y: e.y, id: e.id });
    item.kills++;
    const queen = g.shots.length < 40 && sig(item, 'beehive');
    if (queen) for (let i = 0; i < queen.bees; i++) g.shots.push(newBee(g, item, e, random(g) * 6.28));
    spreadRoots(g, e);
    runTrigger(g, 'onKill', item, e);
    for (const it of Items.wearing(g)) if (it !== item) { it.kills++; runTrigger(g, 'onKill', it, e); }
    // Artefacts that do no damage themselves are credited with the kills they helped with.
    const helped = { quickroot: e.tangled > 0, lens: e.withered > 0, totem: g.totems.some(o => dist(o, g.player) < o.r) };
    for (const id of g.slots) {
      const it = Items.find(g, id);
      if (!it || it === item || !(helped[it.type] || g.player.aided?.[id] > g.time)) continue;
      it.kills++; runTrigger(g, 'onKill', it, e);
      const own = g.player.hidden > 0 && sig(it, 'smoke');
      if (own) for (const s of g.spells) if (s.item === it) s.life = Math.min(s.total, s.life + own.more);
    }
  }

  const gainMana = (g, n) => { g.player.mana = Math.min(Items.maxMana(g), g.player.mana + n); };

  // ---------- Artefacts ----------
  // Points bring a cost down quickly at first and then more slowly. Each level-up takes a little more off.
  const eased = (item, stat) => item.stats[stat] === undefined ? 1 : (1 - DATA.thrift.most * item.stats[stat] / (DATA.thrift.half + item.stats[stat])) * (1 - DATA.thrift.level * (item.level - item.born));
  // Everything that makes casting cheaper or quicker, put together
  const saved = share => { const { easy, rest } = DATA.thrift, off = 1 - share; return off <= easy ? share : 1 - easy - rest * (1 - Math.exp((easy - off) / rest)); };
  const castCost = (item, g) => Items.type(item).fixed ? Items.type(item).mana : Items.type(item).mana * saved(eased(item, 'thrift') * Math.max(0, 1 - bonus(item, 'castCost') - (g ? Items.aid(g, 'thrift') : 0)));
  const castWait = (g, item) => (Items.type(item).aura ? 1 - (Items.type(item).grows || 0) * (Math.max(1, Items.auraStep(g, Items.type(item).set)) - 1) : 1) * Items.type(item).wait * saved(eased(item, 'quickness') * Math.max(0, 1 - bonus(item, 'castWait') - Items.aid(g, 'recharge')));
  // Upgrades and quirks that make artefacts stronger. Effectiveness is added where the damage is dealt.
  const castPower = (g, item) => 1.25 * (1 + bonus(item, 'castPower') + Items.quirk(g, 'artefact') + Items.aid(g, 'damage'));
  // Swings and quakes pass under anything in the air.
  const reachable = e => e.hp > 0 && e.state !== 'emerge' && !e.air;
  const nearby = (g, r) => { const p = g.player; return g.enemies.filter(e => e.hp > 0 && e.state !== 'emerge' && dist(e, p) < r + e.r).sort((x, y) => dist(x, p) - dist(y, p)); };

  // A switch on an ethereal artefact's power: see forms.js
  const extra = (item, key) => !Items.worn(item) && Items.signature(item)?.[key];
  function cast(g, slot, aim) {
    const p = g.player, item = Items.find(g, g.slots[slot]);
    if (!item || Items.isWeapon(item) || p.dead > 0 || p.cool[item.id] > 0) return false;
    if (Items.worn(item)) { emit(g, 'worn', { x: p.x, y: p.y }); return false; }
    // Some headgear lets you cast for nothing now and then.
    const free = Items.aid(g, 'freeCast'), cost = free && ((p.casts || 0) + 1) % free === 0 ? 0 : castCost(item, g);
    if (p.mana < cost) { emit(g, 'noMana', { x: p.x, y: p.y }); return false; }
    // Nothing to hit, so don't waste the mana
    if (item.type === 'angelhymn' && !hurtMost(g) && !team(g).some(m => ['burning', 'poisoned', 'slow'].some(s => m.player[s] > 0))) { emit(g, 'noTarget', { x: p.x, y: p.y }); return false; }
    if (aim == null && ['comet', 'cards', 'starmap'].includes(item.type) && !nearby(g, Items.type(item).range).length) { emit(g, 'noTarget', { x: p.x, y: p.y }); return false; }
    if (item.type === 'aurahealer' && !hurtMost(g)) { emit(g, 'noTarget', { x: p.x, y: p.y }); return false; }
    if (((item.type === 'staff' || item.type === 'rod') && !nearby(g, Items.type(item).range).length) || (Items.type(item).cls === 'pet' && !nearby(g, 260).length)) { emit(g, 'noTarget', { x: p.x, y: p.y }); return false; }
    p.mana -= cost; p.casts = (p.casts || 0) + 1;
    p.cool[item.id] = castWait(g, item);
    p.rest = Math.max(p.rest, 0.12);
    item.casts++;
    if (++item.wear === Items.wearLimit(item)) emit(g, 'worn', { x: p.x, y: p.y });
    const info = {};
    perform(g, item, aim);
    if (Items.type(item).cls === 'artefact') runTrigger(g, 'onCast', item, null, info);
    for (const it of Items.wearing(g)) { it.casts++; runTrigger(g, 'onCast', it); }
    if (info.echo) perform(g, item, aim);
    return true;
  }

  // Who a healer should look after: whoever has fallen, or has the smallest share of their health left. Nobody, if everyone is fine.
  const share = (g, m) => { const who = m === g.me ? g : m; return who.player.dead > 0 ? -1 : who.player.hp / Items.maxHealth(who); };
  const hurtMost = g => { const [worst] = [...team(g)].sort((a, b) => share(g, a) - share(g, b)); return share(g, worst) < 0.99 ? worst : null; };
  function perform(g, item, aim) {
    const p = g.player, id = item.type, a = Items.type(item), target = nearby(g, 200)[0];
    const angle = aim ?? (target ? Math.atan2(target.y - p.y, target.x - p.x) : p.face);
    const power = (a.power || 0) * castPower(g, item), time = (a.time || 0) * (1 + item.stats.effectiveness / 500) * (1 + bonus(item, 'castTime')), range = (a.range || 0) * (1 + bonus(item, 'castRange')), near = nearby(g, range);
    const own = sig(item, id);
    emit(g, 'cast', { x: p.x, y: p.y, id, angle, r: range, own: !!own });
    if (a.cls === 'pet') for (const q of g.pets) if (q.item === item) { q.frenzy = a.frenzy; if (!q.small) special(g, q, nearby(g, 260).sort((x, y) => dist(x, q) - dist(y, q))[0]); }
    if (id === 'staff') {
      if (own && near[0]) g.storms.push({ x: near[0].x, y: near[0].y, life: own.life, zap: 0.4, power: own.power, item });
      for (const e of near.slice(0, a.targets)) strike(g, item, e, power);
    }
    // Hooks go to the enemies nearest to where you're aiming.
    if (id === 'rod') {
      const off = e => aim == null ? 0 : Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), aim)) * 60;
      const reach = 1 + bonus(item, 'shotSpeed');
      for (const e of nearby(g, a.range * reach).sort((x, y) => dist(x, p) + off(x) - dist(y, p) - off(y)).slice(0, a.targets))
        shoot(g, item, Math.atan2(e.y - p.y, e.x - p.x), { kind: 'hook', speed: 330 * reach, life: 0.55, power, pierce: 0, bounces: 0 });
    }
    if (id === 'quickroot') for (const e of near) root(g, e, time, item);
    if (id === 'totem') g.totems.push({ x: p.x, y: p.y, r: range, life: time, total: time, follow: own?.speed });
    const grown = 1 + (a.grows || 0) * Math.max(0, Items.auraStep(g, a.set) - 1);
    if (id === 'auradome') g.domes.push({ x: p.x, y: p.y, r: range * grown, life: time, total: time, stops: !!own, haven: bonus(item, 'haven') });
    if (id === 'aurahealer') {
      const m = hurtMost(g), who = m && (m === g.me ? g : m);
      if (who) {
        const q = who.player;
        if (q.dead > 0 && who !== g) getUp(who);
        q.hp = Items.maxHealth(who); q.burning = q.poisoned = q.slow = 0;
        emit(g, 'mended', { x: q.x, y: q.y, from: { x: p.x, y: p.y } });
      }
      if (own) for (const m of team(g)) { const q = (m === g.me ? g : m).player; if (!(q.dead > 0)) q.barrier = { t: 10, power: Math.max(own.barrier, q.barrier.t > 0 ? q.barrier.power : 0) }; }
    }
    if (id === 'horn') {
      const caught = g.foeShots.filter(f => dist(f, p) <= range + 20);
      g.foeShots = g.foeShots.filter(f => !caught.includes(f));
      if (own) for (const f of caught) {
        sendBack(g, f, item, own.power * castPower(g, item), near[0]);
      }
      for (const e of near) {
        const way = Math.atan2(e.y - p.y, e.x - p.x), push = a.push * (e.monarch ? DATA.monarch.push : 1);
        e.vx += Math.cos(way) * push; e.vy += Math.sin(way) * push;
        snuff(g, e);
        hurtEnemy(g, e, effectPower(item, power), 'gust', item);
      }
    }
    if (id === 'lens') for (const e of near) {
      const way = Math.atan2(e.y - p.y, e.x - p.x);
      if (own || Math.abs(Math.sin(angleDiff(way, angle))) * dist(e, p) < e.r + 9 && Math.cos(angleDiff(way, angle)) > 0) { e.withered = time; e.caught = 0; }
    }
    // Whatever lasts a while gets the credit for kills made in the meantime.
    if (a.time) (p.aided ||= {})[item.id] = g.time + time;
    relic(g, item, { id, a, p, angle, aim, power, time, range, near, own, grown });
    if (id === 'bell') {
      const reach = target && aim == null ? Math.min(75, dist(target, p)) : 60;
      g.wells.push({ x: p.x + Math.cos(angle) * reach, y: p.y + Math.sin(angle) * reach, r: range, life: time, tick: 0.2, power, item });
    }
  }

  // The newer artefacts and the ones from the Angelic and Demonic sets. What stays behind on the ground goes in g.spells.
  function relic(g, item, { id, a, p, angle, aim, power, time, range, near, own, grown }) {
    const stay = (kind, more) => { const s = { kind, x: p.x, y: p.y, r: range, life: time, total: time, item, follow: own?.speed || 0, ...more }; g.spells.push(s); return s; };
    const mend = (a.mend || a.power || 0) * (1 + bonus(item, 'castPower')) * grown, folk = alive(g).map(m => [m, m.player]);
    if (id === 'comet') {
      // It bursts where the enemy is, or at the end of its flight if you threw it somewhere yourself.
      const wide = own?.size || 1, size = a.size * wide, far = aim == null && near[0] ? Math.max(70, Math.min(a.range, dist(near[0], p) + 10)) : a.range;
      shoot(g, item, angle, { kind: 'comet', speed: a.speed, life: far / a.speed, again: 0.5, power: power * a.grind, burst: power, r: a.radius * wide, size, drag: own?.drag || 0, pierce: 99, bounces: 0, give: { status: 'burning', time: 3, power: 6 } });
    }
    if (id === 'starmap') for (let i = 0; i < a.stars + bonus(item, 'count'); i++) later(g, i * 0.2, () => {
      const all = nearby(g, range), e = all[Math.floor(random(g) * all.length)];
      if (e) g.meteors.push({ x: e.x + (random(g) - 0.5) * 16, y: e.y + (random(g) - 0.5) * 16, t: 0.45, total: 0.45, r: a.radius, power, item, col: COLOURS[DATA.trees[item.trees[0].id].element], loud: true });
    });
    if (id === 'cards') {
      const n = a.count + bonus(item, 'count');
      for (const turn of extra(item, 'behind') ? [0, Math.PI] : [0]) for (let i = 0; i < n; i++) shoot(g, item, angle + turn + (i - (n - 1) / 2) * 0.13, { kind: 'card', speed: 330, life: a.range / 330, power, pierce: extra(item, 'through') || 0, bounces: 0, back: false });
    }
    if (id === 'hourglass') { const off = near[0] && aim == null ? Math.min(90, dist(near[0], p)) : aim == null ? 0 : 70; stay('hour', { x: p.x + Math.cos(angle) * off, y: p.y + Math.sin(angle) * off, stop: !!own }); }
    if (id === 'smoke') stay('smoke', { might: 0.3 + bonus(item, 'ambush') });
    if (id === 'spring') stay('spring', { mend, haven: bonus(item, 'haven'), wash: !!own });
    if (id === 'decoy') {
      g.spells = g.spells.filter(s => s.kind !== 'decoy');
      const n = own?.copies || 1;
      for (let i = 0; i < n; i++) { const w = angle + (n > 1 ? (i ? 1.2 : -1.2) : 0), x = p.x + Math.cos(w) * 18, y = p.y + Math.sin(w) * 18, free = !blocked(x, y, 5); stay('decoy', { ...fake(free ? x : p.x, free ? y : p.y), r: a.radius, hits: a.hits + bonus(item, 'hits'), power, face: p.face }); }
    }
    if (id === 'chalice') for (const [m, q] of folk) { q.thirst = { t: time, power: a.thirst * (1 + bonus(item, 'castPower')) * (m.player === p && extra(item, 'thirsty') || 1) }; if (own) q.hp = Math.min(Items.maxHealth(m), q.hp + effectPower(item, own.gulp)); emit(m, 'heal', { x: q.x, y: q.y }); }
    if (id === 'angelhymn') for (const [m, q] of folk) { q.hp = Math.min(Items.maxHealth(m), q.hp + effectPower(item, mend)); q.burning = q.poisoned = q.slow = 0; emit(m, 'heal', { x: q.x, y: q.y }); }
    if (id === 'angelfeather') {
      for (const m of team(g)) if (m.player.dead > 0 && m !== g) getUp(m, 0.5);
      for (const m of alive(g)) { const q = m.player; q.barrier = { t: 10, power: Math.max(effectPower(item, mend), q.barrier.t > 0 ? q.barrier.power : 0) }; emit(m, 'feather', { x: q.x, y: q.y }); }
    }
    if (id === 'demonbanner') { p.taunt = time; if (p.guard.t <= 0 || p.guard.power <= a.guard) p.guard = { t: time, power: a.guard }; }
    if (id === 'demonpact') {
      if (!own) p.hp = Math.max(1, p.hp - Items.maxHealth(g) * a.price);
      p.might = { t: time, power: Math.max(a.might, p.might.t > 0 ? p.might.power : 0) };
      nova(g, item, p, { radius: range, power, push: 170 }, COLOURS.Demonic);
    }
  }
  // Something a mob takes for a player: a paper decoy, or the last place it saw you
  const fake = (x, y) => ({ x, y, fake: true, dead: 0, moving: true, vx: 0, vy: 0, dash: 0, safe: 0, swing: null, mana: 0, hp: 1, slow: 0, burning: 0, poisoned: 0, lift: 0 });
  function tear(g, s) {
    if (s.kind !== 'decoy' || s.torn > g.time) return;
    s.torn = g.time + 0.4;
    emit(g, 'torn', { x: s.x, y: s.y });
    if (--s.hits < 1) s.life = 0;
  }
  // A mob that has been fooled plays the same game with somebody else in it.
  const LURED = new WeakMap();
  function lure(m, body) {
    let v = LURED.get(body);
    if (!v) LURED.set(body, v = new Proxy(m, { get: (to, key) => key === 'player' ? body : to[key], set: (to, key, value) => { if (key !== 'player') to[key] = value; return true; } }));
    return v;
  }
  function stepSpells(g, dt) {
    const p = g.player;
    for (const s of g.spells) {
      s.life -= dt;
      const d = dist(s, p);
      if (s.follow && d > 5) { s.x += (p.x - s.x) / d * Math.min(d, s.follow * dt); s.y += (p.y - s.y) / d * Math.min(d, s.follow * dt); }
      if (s.kind === 'smoke' || s.kind === 'spring') for (const m of alive(g)) {
        const q = m.player;
        if (dist(q, s) > s.r) continue;
        if (s.kind === 'smoke') {
          // Mobs only remember roughly where you were.
          if (!(q.hidden > 0) || !q.ghost || q.ghost.until < g.time) { const a = random(g) * 6.28, far = 24 + random(g) * (s.r - 10); q.ghost = { ...fake(q.x + Math.cos(a) * far, q.y + Math.sin(a) * far), until: g.time + 1.3 }; }
          q.hidden = 0.15; q.veil = Math.max(q.veil, 0.1);
          if (q.might.t <= 0 || q.might.power <= s.might) q.might = { t: 0.8, power: s.might };
        } else {
          q.hp = Math.min(Items.maxHealth(m), q.hp + effectPower(s.item, s.mend) * dt);
          if (s.wash) q.burning = q.poisoned = q.slow = 0;
        }
      }
      if (s.kind === 'decoy' && s.life <= 0) { emit(g, 'burst', { x: s.x, y: s.y }); explode(g, s.item, s, s.power, s.r); }
    }
    g.spells = g.spells.filter(s => s.life > 0);
  }
  // How fast time runs somewhere: slower around an hourglass, though the biggest things push through it.
  function pace(g, o, big) {
    let k = 1;
    for (const m of team(g)) for (const s of m.spells) if (s.kind === 'hour' && dist(s, o) < s.r) k = Math.min(k, big === 'boss' ? 0.75 : s.stop && big !== 'mob' ? 0.04 : big === 'monarch' ? 0.55 : 0.32);
    return k;
  }

  // Back on your feet after a fall, right where you fell
  function getUp(m, share = 0) { const p = m.player; Object.assign(p, { dead: 0, safe: 2, help: 0 }); if (share) p.hp = Items.maxHealth(m) * share; emit(m, 'getUp', { x: p.x, y: p.y }); }
  const sheltered = (g, p) => team(g).flatMap(m => m.domes).some(d => dist(d, p) < d.r);

  // Roots remember who planted them, so a signature can pass them on.
  function root(g, e, time, item) {
    ground(g, e);
    stun(e, time);
    e.tangled = time;
    e.roots = { item, time };
  }
  function spreadRoots(g, e) {
    const own = e.tangled > 0 && e.roots && sig(e.roots.item, 'quickroot');
    if (!own) return;
    emit(g, 'cast', { x: e.x, y: e.y, id: 'quickroot', r: own.range });
    for (const o of g.enemies) if (o !== e && o.hp > 0 && o.state !== 'emerge' && dist(o, e) < own.range) root(g, o, e.roots.time * own.share, e.roots.item);
  }

  // An explosion. The blast can set off "when a blast hits" upgrades on everything it catches.
  function explode(g, item, at, power, radius, quiet) {
    const r = radius * (1 + bonus(item, 'boomSize'));
    emit(g, 'boom', { x: at.x, y: at.y, r });
    const own = !quiet && sig(item, 'dagger');
    if (own && g.shots.length < 60) {
      const near = g.enemies.filter(e => dist(e, at) < e.r + 8).map(e => e.id);
      for (let i = 0; i < own.knives; i++) g.shots.push({ x: at.x, y: at.y, angle: held(g).hits + i * Math.PI * 2 / own.knives, item, hit: new Set(near), kind: 'knife', speed: 280, life: 0.4, power: own.power, pierce: near.length + 1, bounces: 0 });
    }
    let first = true;
    if (!quiet) addCharge(g, 'onBlast', item);
    for (const e of [...g.enemies]) {
      if (e.hp <= 0 || e.state === 'emerge' || dist(e, at) > r + e.r * 0.6) continue;
      shove(e, Math.atan2(e.y - at.y, e.x - at.x), item.type === 'ball' ? Items.type(item).boom.push : 120);
      hurtEnemy(g, e, effectPower(item, power) * (armoured(e, at, item) ? 0.4 : 1), 'boom', item);
      if (!quiet) runTrigger(g, 'onBoom', item, e, { first });
      first = false;
    }
  }

  // ---------- Pets ----------
  // Every pet in a slot walks beside you and picks its own fights. They can't be hurt.
  function stepPets(g, dt) {
    const p = g.player, owned = petItems(g).flatMap(item => bonus(item, 'little') || sig(item, 'pet') ? [{ id: `${item.id}`, item }, { id: `${item.id}s`, item, small: true }] : [{ id: `${item.id}`, item }]);
    g.pets = owned.map(o => g.pets.find(q => q.id === o.id && q.item === o.item) || { ...o, x: p.x - 14, y: p.y + 8, face: 0, state: 'heel', t: 0.5, walk: 0, frenzy: 0, vx: 0, vy: 0 });
    g.pets.forEach((q, n) => {
      const item = q.item, k = Items.type(item), speed = k.speed * (1 + bonus(item, 'petSpeed'));
      q.t -= dt; q.frenzy = Math.max(0, q.frenzy - dt);
      const go = (angle, v) => { q.face = angle; q.walk += v * dt; return move(q, Math.cos(angle) * v * dt, Math.sin(angle) * v * dt, 4); };
      const far = dist(q, p);
      if (far > 230) { q.x = p.x; q.y = p.y; q.state = 'heel'; }
      if (q.state === 'heel') {
        if (k.ranged) { hover(g, q, n, dt, speed); return; }
        const foe = q.t <= 0 && p.dead <= 0 && nearby(g, k.range * (q.frenzy ? 1.6 : 1)).sort((a, b) => dist(a, q) - dist(b, q))[0];
        if (foe) { q.state = 'charge'; q.t = 1.1; q.foe = foe.id; return; }
        const goal = { x: p.x + Math.cos(2.4 + n * 1.3) * 24, y: p.y + Math.sin(2.4 + n * 1.3) * 20 }, d = dist(q, goal);
        if (d > 6) go(Math.atan2(goal.y - q.y, goal.x - q.x), Math.min(speed, d * 4));
        return;
      }
      const foe = g.enemies.find(e => e.id === q.foe && e.hp > 0);
      const rest = k.rest * Math.max(0.2, 1 - bonus(item, 'petRest')) * (q.frenzy ? 0.25 : 1);
      if (!foe || q.t <= 0) { q.state = 'heel'; q.t = rest; return; }
      go(Math.atan2(foe.y - q.y, foe.x - q.x), speed);
      if (dist(q, foe) > foe.r + 7) return;
      let more = 1 + bonus(item, 'damage') + Items.quirk(g, 'pet');
      for (const s of STATUSES) if (has(foe, s)) more += bonus(item, 'vs_' + s);
      const push = 130 * (0.8 + item.stats.sturdiness / 100) * (foe.monarch ? DATA.monarch.push : 1);
      foe.vx += Math.cos(q.face) * push; foe.vy += Math.sin(q.face) * push;
      item.hits++;
      if (!Items.worn(item)) item.wear++;
      emit(g, 'hit', { x: foe.x, y: foe.y, heavy: false });
      hurtEnemy(g, foe, k.base * (q.small ? DATA.signatures.pet.power : 1) * (1 + item.stats.sharpness / 100) * more * (armoured(foe, q, item) ? 0.4 : 1), 'sword', item);
      runTrigger(g, 'onHit', item, foe);
      if (!q.small && (q.n = (q.n || 0) + 1) % 4 === 0) special(g, q, foe);
      q.state = 'heel'; q.t = rest;
    });
  }

  // An ethereal pet's special attack. It comes from the pet, not the player.
  function special(g, q, foe) {
    if (!Items.signature(q.item) || Items.worn(q.item) || !foe) return;
    q.show = 0.5;
    emit(g, 'special', { x: q.x, y: q.y, name: Items.signature(q.item).name });
    runTrigger(g, 'onSpecial', q.item, foe, { at: { x: q.x, y: q.y }, angle: Math.atan2(foe.y - q.y, foe.x - q.x) });
  }
  // Flying pets stay by your shoulder and spit at whatever is closest, in the air or not.
  function hover(g, q, n, dt, speed) {
    const p = g.player, k = Items.type(q.item), goal = { x: p.x + Math.cos(g.time * 0.9 + n * 2) * 26, y: p.y - 16 + Math.sin(g.time * 0.9 + n * 2) * 12 }, d = dist(q, goal);
    if (d > 3) { const v = Math.min(speed, d * 5) * dt; q.x += (goal.x - q.x) / d * v; q.y += (goal.y - q.y) / d * v; }
    q.walk += dt * 60;
    const foe = p.dead <= 0 && nearby(g, k.range * (q.frenzy ? 1.4 : 1)).sort((a, b) => dist(a, q) - dist(b, q))[0];
    if (foe) q.face = Math.atan2(foe.y - q.y, foe.x - q.x); else if (d > 6) q.face = Math.atan2(goal.y - q.y, goal.x - q.x);
    if (!foe || q.t > 0) return;
    q.t = k.rest * Math.max(0.2, 1 - bonus(q.item, 'petRest')) * (q.frenzy ? 0.35 : 1);
    g.shots.push({ x: q.x, y: q.y, angle: q.face, item: q.item, hit: new Set(), kind: 'breath', col: COLOURS[DATA.trees[q.item.trees[0]?.id]?.element] || '#9fe0f0', speed: 230, life: 0.9, power: 0, pierce: 0, bounces: 0 });
    emit(g, 'puff', { x: q.x, y: q.y });
    if ((q.n = (q.n || 0) + 1) % 5 === 0) special(g, q, foe);
  }
  function breathHit(g, s, e) {
    const item = s.item, k = Items.type(item);
    let more = 1 + bonus(item, 'damage') + Items.quirk(g, 'pet') + (e.monarch ? bonus(item, 'vs_monarch') : 0);
    for (const x of STATUSES) if (has(e, x)) more += bonus(item, 'vs_' + x);
    item.hits++;
    if (!Items.worn(item)) item.wear++;
    if (random(g) < bonus(item, 'crit')) { more *= 2; emit(g, 'crit', { x: e.x, y: e.y }); }
    hurtEnemy(g, e, k.base * (1 + item.stats.sharpness / 100) * more * (armoured(e, s, item) ? 0.5 : 1), 'spirit', item);
    runTrigger(g, 'onHit', item, e);
  }

  function stepMagic(g, dt) {
    const p = g.player;
    for (const w of g.wells) {
      w.life -= dt;
      const hit = (w.tick -= dt) <= 0;
      if (hit) w.tick = 0.3;
      for (const e of g.enemies) {
        const d = dist(e, w);
        if (d > w.r || e.state === 'emerge' || e.hp <= 0) continue;
        ground(g, e);
        // A bell's pull wears off: whatever it has dragged braces itself, so the next ring barely moves it. Bosses don't budge at all.
        const bell = !w.col, k = Items.type(w.item).pull || 70;
        if (bell && !(e.rung > g.time - 9)) e.rung = g.time;
        const v = Math.min(d, (bell ? k : 90) * (bell && g.time - e.rung > 4 ? 0.12 : 1) * (e.monarch ? DATA.monarch.push : 1) * dt);
        if (d > 6 && !e.boss) move(e, (w.x - e.x) / d * v, (w.y - e.y) / d * v, e.r);
        if (hit) hurtEnemy(g, e, effectPower(w.item, w.power), 'void', w.item);
      }
    }
    // Blades that circle the player
    for (const o of g.orbits) {
      o.life -= dt; o.turn = (o.turn || 0) + dt * 4.5;
      for (let i = 0; i < o.count; i++) {
        const a = o.turn + i * Math.PI * 2 / o.count, x = p.x + Math.cos(a) * 34, y = p.y + Math.sin(a) * 34;
        for (const e of [...g.enemies]) if (reachable(e) && !(o.hit.get(e.id) > g.time) && Math.hypot(e.x - x, e.y - y) < e.r + 5) { o.hit.set(e.id, g.time + 0.45); hurtEnemy(g, e, effectPower(o.item, o.power) * (armoured(e, p, o.item) ? 0.4 : 1), 'orbit', o.item); }
      }
    }
    g.orbits = g.orbits.filter(o => o.life > 0 && p.dead <= 0);
    for (const w of g.wells) { const own = w.life <= 0 && sig(w.item, 'bell'); if (own) explode(g, w.item, w, own.power * castPower(g, w.item), own.radius); }
    for (const t of g.totems) {
      t.life -= dt;
      const d = dist(t, p);
      if (t.follow && d > 16) { t.x += (p.x - t.x) / d * t.follow * dt; t.y += (p.y - t.y) / d * t.follow * dt; }
    }
    for (const f of g.fires) {
      if (leads(g)) f.life -= dt;
      if (f.life > 0 && dist(f, p) < f.r + 2 && p.dash <= 0 && p.safe <= 0 && !p.shell) f.goo ? poison(g, f.dmg) : ignite(g, f.dmg * DATA.fire.foes);
    }
    g.wells = g.wells.filter(w => w.life > 0);
    g.totems = g.totems.filter(t => t.life > 0);
    g.fires = g.fires.filter(f => f.life > 0);
  }

  // Lightning on a target, then on to the nearest others for each chain.
  function strike(g, item, target, power) {
    const done = new Set();
    let from = null, e = target;
    for (let n = 1 + bonus(item, 'chains'); n > 0 && e; n--) {
      done.add(e);
      emit(g, 'lightning', { x: e.x, y: e.y, from });
      hurtEnemy(g, e, effectPower(item, power) * (armoured(e, g.player, item) ? 0.2 : 1), 'storm', item);
      from = { x: e.x, y: e.y };
      e = g.enemies.filter(o => !done.has(o) && o.hp > 0 && dist(o, from) < 90)
        .sort((a, b) => dist(a, from) - dist(b, from))[0];
    }
  }

  // Centred on the player unless given somewhere else. A pull drags enemies in instead of throwing them out.
  function quake(g, item, power, radius, p = g.player, pull = false) {
    const r = radius * (1 + bonus(item, 'quakeSize'));
    emit(g, 'quake', { x: p.x, y: p.y, r });
    for (const e of g.enemies) {
      const d = dist(e, p);
      if (d > r + 6 || !reachable(e)) continue;
      const a = Math.atan2(e.y - p.y, e.x - p.x);
      // Pulled enemies stop near the middle rather than flying out of the other side.
      if (pull) shove(e, a + Math.PI, Math.min(150, Math.max(0, d - 14) * 8)); else shove(e, a, 130);
      hurtEnemy(g, e, effectPower(item, power), 'quake', item);
    }
  }

  function growMoss(g, item, at, f) {
    g.moss.push({ x: at.x, y: at.y + 4, r: f.radius * (1 + bonus(item, 'mossSize')), life: f.life, power: f.power, drain: f.drain || 0, item });
    if (g.moss.length > 8) g.moss.shift();
  }

  // Overlapping moss doesn't add up: each enemy only feels the strongest patch it stands on.
  function stepMoss(g, dt) {
    for (const m of g.moss) m.life -= dt;
    g.moss = g.moss.filter(m => m.life > 0);
    const p = g.player, soft = p.dead <= 0 && g.moss.find(m => dist(m, p) < m.r && bonus(m.item, 'mossHeal'));
    if (soft) p.hp = Math.min(Items.maxHealth(g), p.hp + bonus(soft.item, 'mossHeal') * dt);
    const tick = (g.mossTick -= dt) <= 0;
    if (tick) g.mossTick = 0.5;
    for (const e of g.enemies) {
      if (leads(g)) e.tangled = Math.max(0, e.tangled - dt);
      if (!reachable(e)) continue;
      const on = g.moss.filter(m => dist(m, e) < m.r + e.r / 2).sort((a, b) => b.power - a.power || b.drain - a.drain)[0];
      if (!on) { e.rooting = 0; continue; }
      e.tangled = Math.max(e.tangled, 0.3);
      if (!tick) continue;
      e.rooting = (e.rooting || 0) + 1;
      const grown = bonus(on.item, 'mossGrow') ? Math.min(3, 1 + e.rooting * 0.25) : 1;
      hurtEnemy(g, e, effectPower(on.item, on.power) * grown + e.maxHp * on.drain * (e.monarch ? 1 / 3 : 1) / 2, 'moss', on.item);
    }
  }

  function shoot(g, item, angle, info) {
    const p = g.player;
    g.shots.push({ x: p.x + Math.cos(angle) * 8, y: p.y + Math.sin(angle) * 8, angle, item, hit: new Set(), ...info });
  }

  function stun(e, time) {
    if (e.boss || e.air) return; // Only boulders stagger a boss
    if (e.monarch) time *= DATA.monarch.stun;
    if (e.state !== 'emerge') { e.t = e.state === 'stunned' ? Math.max(time, e.t) : time; e.state = 'stunned'; } }

  // Info holds what set the trigger off: the damage taken, or the swing.
  const STATUSES = ['soaked', 'chilled', 'tangled', 'burning', 'poisoned', 'withered', 'stunned'];
  const has = (e, s) => s === 'stunned' ? e.state === 'stunned' : e[s] > 0;
  const COLOURS = { Flame: '#ff8f3d', Plasma: '#ff7be0', Mind: '#ffb8d2', Void: '#c08cf5', Venom: '#b7e04a', Thunder: '#ffe45c', Wave: '#6fdfe0', Earth: '#e0a368', Metal: '#c4ccd8', Nature: '#a4e060', Gust: '#c5f5e2', Frost: '#a9c8ff', Aura: '#a8f0ff', Life: '#ff8b98', Angelic: '#ffe9a8', Demonic: '#f0405c' };
  const COUNTER = { onShoot: 'shots', onCast: 'casts', onKill: 'kills', onDash: 'shots' }; // Armour counts dodges where weapons count shots
  const NEEDS_FOE = new Set(['strike', 'status', 'stun', 'fuse', 'spread', 'link']);
  function giveStatus(g, e, item, f) {
    const time = f.time * (f.status === 'chilled' ? 1 + Items.quirk(g, 'chill') : 1);
    if (f.status === 'soaked') { e.burning = 0; snuff(g, e); }
    if (f.status === 'burning') { if (e.kind !== 'wickling' && !(e.soaked > 0)) kindle(e, effectPower(item, f.power || 0), time, item); return; }
    e[f.status] = Math.max(e[f.status], time);
    if (f.power && f.status === 'poisoned') e.dots.poisoned = { power: effectPower(item, f.power), item };
  }
  function runTrigger(g, trigger, item, target, info = {}) {
    addCharge(g, trigger, item);
    const list = upgrades(item, trigger);
    if (!list.length || g.depth > 3) return;
    const p = g.player;
    g.depth++; // Explosions can set off more explosions, but only so many.
    for (const { condition: c = {}, effect: f, element } of list) {
      if (c.every && item[trigger === 'onDash' && !Items.isArmour(item) ? 'hits' : COUNTER[trigger] || 'hits'] % c.every) continue;
      if (c.targetHas && !(target && has(target, c.targetHas))) continue;
      if (c.once && !info.first) continue;
      if (c.low && p.hp >= Items.maxHealth(g) / 2) continue;
      if (c.crowd && nearby(g, 90).length < c.crowd) continue;
      if (c.targetLow && !(target && target.hp < target.maxHp * c.targetLow)) continue;
      if (c.fresh && !info.fresh || c.whack && !info.whack) continue;
      if (c.full && p.tempo < tempoMax(item)) continue;
      if (c.empty && ammo(g, item) >= 1) continue;
      if (c.stacks) { const s = target.stacks ||= {}; s[item.id] = (s[item.id] || 0) + 1; if (s[item.id] < c.stacks) continue; s[item.id] = 0; }
      if (c.still) { if (p.still < c.still) continue; p.still = 0; }
      if (c.charge) { if ((p.charges[item.id] || 0) < c.charge) continue; p.charges[item.id] = 0; }
      if (c.wait) { const key = `${item.id}${trigger}${f.type}${f.power}`; if (p.ready[key] > g.time) continue; p.ready[key] = g.time + c.wait; }
      const spot = f.here && info.at || f.foe && (target || nearby(g, 150)[0]) || f.there && target || (f.self || f.follow ? p : target || p), at = f.ahead ? { x: p.x + Math.cos(info.angle ?? p.face) * f.ahead, y: p.y + Math.sin(info.angle ?? p.face) * f.ahead } : spot;
      // Upgrades that need an enemy find the nearest one when the trigger doesn't come with one.
      const wants = NEEDS_FOE.has(f.type) && !(f.type === 'status' && f.radius), foe = target || (wants && nearby(g, 120)[0]) || null;
      if (wants && !foe) continue;
      const folks = f.all ? alive(g) : [g]; // Some things are shared with the whole team
      if (f.clears) g.foeShots = g.foeShots.filter(s => dist(s, p) > 180);
      switch (f.type) {
        case 'strike': strike(g, item, foe, f.power); break;
        case 'boom': { const at = f.self ? p : f.here && info.at || foe || p; explode(g, item, { x: at.x, y: at.y }, f.power, f.radius, f.quiet); break; }
        case 'storm': g.storms.push({ x: p.x, y: p.y - 6, life: f.life, zap: 0.3, power: f.power, item }); break;
        case 'blade': shoot(g, item, info.angle, { kind: 'blade', speed: 210, life: 0.42 * (1 + bonus(item, 'bladeRange')), power: f.power, pierce: 9 }); break;
        case 'puddle': g.puddles.push({ x: p.x, y: p.y + 4, life: f.life }); break;
        case 'quake': quake(g, item, f.power, f.radius, f.there && foe ? { x: foe.x, y: foe.y } : p, f.pull); break;
        case 'store': p.stored += (info.dmg || 0) * f.power; break;
        case 'heal': for (const m of folks) { const q = m.player; q.hp = Math.min(Items.maxHealth(m), q.hp + effectPower(item, f.power)); emit(m, 'heal', { x: q.x, y: q.y }); } break;
        case 'mana': for (const m of folks) gainMana(m, f.power); break;
        case 'stamina': for (const m of folks) m.player.stamina = Math.min(Items.maxStamina(m), m.player.stamina + f.power); break;
        case 'buff': for (const { player: q } of folks) if (q[f.buff].t <= 0 || f.power >= q[f.buff].power) q[f.buff] = { t: f.time, power: f.power }; break;
        case 'moss': if (f.under && foe) { foe.vx *= 0.25; foe.vy *= 0.25; } // Fresh roots hold an enemy where it was hit
          growMoss(g, item, f.under && foe ? foe : p, f); break;
        case 'arrows': { const w = Items.type(item).ammo ? item : held(g); if (Items.type(w).ammo) p.quiver[w.id] = Math.min(ammoMax(g, w), ammo(g, w) + f.power); break; }
        case 'status': for (const e of f.radius ? nearby(g, f.radius) : [foe]) giveStatus(g, e, item, f); break;
        case 'stun': stun(foe, f.time); emit(g, 'freeze', { x: foe.x, y: foe.y }); break;
        case 'fan': info.fan = true; break;
        case 'shards': { const at = info.at || foe || p, near = g.enemies.filter(e => dist(e, at) < e.r + 8).map(e => e.id);
          if (g.shots.length < 60) for (let i = 0; i < f.count; i++) g.shots.push({ x: at.x, y: at.y, angle: item.hits + i * Math.PI * 2 / f.count, item, hit: new Set(near), kind: 'splinter', col: COLOURS[element], speed: 240, life: 0.35, power: f.power, pierce: near.length + 1, bounces: 0 });
          break; }
        case 'fuse': if (!(foe.fused > 0)) { foe.fused = f.time; later(g, f.time, () => explode(g, item, { x: foe.x, y: foe.y }, f.power, f.radius, true)); } break;
        case 'spread': for (const o of g.enemies) if (o !== foe && o.hp > 0 && o.state !== 'emerge' && dist(o, foe) < f.radius) for (const s of STATUSES) if (s !== 'stunned' && foe[s] > 0) { o[s] = Math.max(o[s], foe[s]); if (foe.dots[s]) o.dots[s] = foe.dots[s]; }
          emit(g, 'spread', { x: foe.x, y: foe.y, r: f.radius, col: COLOURS[element] }); break;
        case 'orbit': { const was = g.orbits.find(o => o.item === item); if (was) was.life = f.life; else g.orbits.push({ item, life: f.life, count: f.count, power: f.power, col: COLOURS[element], hit: new Map() }); break; }
        case 'sapling': g.storms.push({ x: p.x, y: p.y, life: f.life, zap: 0.3, power: f.power, item, seed: true, col: COLOURS[element] });
          // Four at once is a garden. A fifth would be a lag spike.
          if (g.storms.filter(o => o.seed).length > 4) g.storms.splice(g.storms.findIndex(o => o.seed), 1);
          break;
        case 'barrier': for (const { player: q } of folks) q.barrier = { t: f.time, power: Math.max(f.power, q.barrier.t > 0 ? q.barrier.power : 0) }; break;
        case 'safe': for (const { player: q } of folks) q.safe = Math.max(q.safe, f.time); break;
        case 'cool': for (const id in p.cool) p.cool[id] = Math.max(0, p.cool[id] - f.power); break;
        case 'ghost': if (!info.echo) later(g, 0.24, () => ghostSwing(g, item, info.angle, f)); break;
        case 'echo': info.echo = true; if (f.mana) gainMana(g, f.mana); break;
        // The rest are mostly for ethereal powers.
        case 'strikeAll': for (const e of g.enemies.filter(e => e.hp > 0 && e.state !== 'emerge' && dist(e, spot === target ? p : spot) < f.radius).slice(0, 8)) strike(g, item, e, f.power); break;
        case 'strikeFar': for (const e of nearby(g, 190).filter(e => dist(e, p) > Items.type(item).reach + e.r + 8).slice(0, f.count)) strike(g, item, e, f.power); break;
        case 'stormThere': g.storms.push({ x: at.x, y: at.y, life: f.life, zap: 0.1, power: f.power, item }); break;
        case 'field': {
          if (f.follow) { const was = g.fields.find(o => o.follow && o.item === item); if (was) { was.life = f.life; break; } }
          for (let i = 0; i < (f.count || 1); i++) addField(g, item, i ? { x: at.x + Math.cos(i * 2.1) * f.radius * 1.4, y: at.y + Math.sin(i * 2.1) * f.radius * 1.4 } : at, f, COLOURS[element]);
          break; }
        case 'trail': p.trail = { item, f, col: COLOURS[element], tick: 0 }; break;
        case 'well': g.wells.push({ x: at.x, y: at.y, r: f.radius, life: f.life, tick: 0.2, power: f.power, item, col: COLOURS[element] }); break;
        case 'nova': nova(g, item, f.there && target ? target : f.here && info.at || p, f, COLOURS[element]); break;
        case 'tide': for (let i = 0; i < (f.count || 1); i++) shoot(g, item, (info.angle ?? p.face) + i * Math.PI * 2 / (f.count || 1), { kind: 'tide', dark: f.dark, speed: 190, life: 0.8, power: f.power, shove: f.push, pierce: 99, bounces: 0 }); break;
        case 'crescent': shoot(g, item, Math.atan2(target.y - p.y, target.x - p.x), { kind: 'tide', dark: true, speed: 260, life: 0.7, power: f.power, shove: 0, pierce: 99, bounces: 0 }); break;
        case 'ray': ray(g, item, info.at || p, info.at && target ? Math.atan2(target.y - info.at.y, target.x - info.at.x) : info.angle ?? p.face, f, COLOURS[element]); break;
        case 'line': spikes(g, item, foe, Math.atan2(foe.y - p.y, foe.x - p.x), f, COLOURS[element]); break;
        case 'erupt': nova(g, item, target, f, COLOURS[element]); break;
        case 'meteor': {
          const near = target ? g.enemies.filter(e => e.hp > 0 && e.state !== 'emerge' && dist(e, target) < 130).sort((a, b) => dist(a, target) - dist(b, target)) : nearby(g, 170);
          if (near.length) for (let i = 0; i < f.count; i++) { const e = near[i % near.length], off = i < near.length ? 0 : 22; g.meteors.push({ x: e.x + (random(g) - 0.5) * off, y: e.y + (random(g) - 0.5) * off, t: 0.45 + i * 0.12, total: 0.45 + i * 0.12, r: f.radius, power: f.power, item, col: COLOURS[element], below: f.below }); }
          break; }
        case 'spirits': for (let i = 0; i < f.count && g.shots.filter(s => s.kind === 'spirit').length < 14; i++) g.shots.push({ x: spot.x, y: spot.y, angle: random(g) * 6.28, item, hit: new Set(), kind: 'spirit', col: COLOURS[element], speed: 170, life: 6, power: f.power, hits: f.hits, give: f.status && { status: f.status, time: f.time, power: f.dot }, pierce: 0, bounces: 0 }); break;
        case 'turret': g.storms.push({ x: p.x, y: p.y, life: f.life, zap: 0.2, power: f.power, item, seed: true, look: f.look || (f.flower ? 'flower' : 'ballista'), col: COLOURS[element] });
          if (g.storms.filter(o => o.seed).length > 4) g.storms.splice(g.storms.findIndex(o => o.seed), 1);
          break;
        case 'link': for (const e of g.enemies) if (e.hp > 0 && e.state !== 'emerge' && dist(e, foe) < 75) { e.linked = f.time; e.linkCol = COLOURS[element]; } break;
        case 'wire': g.wires = g.wires.filter(w => w.foe !== target.id); g.wires.push({ foe: target.id, item, life: f.life, power: f.power, tick: 0.1, col: COLOURS[element] }); if (g.wires.length > 3) g.wires.shift(); break;
        case 'blink': blink(g, item, f.range); break;
        case 'veil': p.safe = Math.max(p.safe, f.time); p.veil = f.time; p.might = { t: 1.6, power: Math.max(f.power, p.might.t > 0 ? p.might.power : 0) }; break;
        // Beams of light on every side
        case 'star': { const from = info.at || p; for (let i = 0; i < f.count; i++) ray(g, item, { x: from.x, y: from.y }, (info.angle ?? p.face) + i * Math.PI * 2 / f.count, f, COLOURS[element]); break; }
        // Smaller blasts around where the first one was
        case 'split': { const { x, y } = at, turn = random(g) * 6.28; for (let i = 0; i < f.count; i++) later(g, 0.14 + i * 0.13, () => explode(g, item, { x: x + Math.cos(turn + i * 6.28 / f.count) * f.gap, y: y + Math.sin(turn + i * 6.28 / f.count) * f.gap }, f.power, f.radius, true)); break; }
        // One burst, a little later, in the same place
        case 'after': { const here = { x: at.x, y: at.y }; later(g, f.wait, () => nova(g, item, here, f, COLOURS[element])); break; }
        // Several, one after another, around you wherever you have got to
        case 'pulses': { const here = f.fixed && { x: p.x, y: p.y }; for (let i = 1; i <= f.count; i++) later(g, i * f.gap, () => { if (g.player.dead > 0) return; if (f.bolts) for (const e of nearby(g, f.radius).slice(0, 8)) strike(g, item, e, f.bolts); else nova(g, item, here || { x: g.player.x, y: g.player.y }, f, COLOURS[element]); if (f.mend) for (const m of f.all ? alive(g) : [g]) { m.player.hp = Math.min(Items.maxHealth(m), m.player.hp + effectPower(item, f.mend)); emit(m, 'heal', { x: m.player.x, y: m.player.y }); } }); break; }
        case 'return': for (const s of g.foeShots.filter(s => dist(s, p) < f.radius)) { sendBack(g, s, item, effectPower(item, f.power), nearby(g, 200)[0]); g.foeShots = g.foeShots.filter(o => o !== s); emit(g, 'swat', { x: s.x, y: s.y }); } break;
        case 'raise': if (g.team?.length > 1) { for (const m of team(g)) if (m.player.dead > 0) getUp(m, 0.5); } else for (const id in p.cool) if (id !== String(item.id)) p.cool[id] = Math.max(0, p.cool[id] - f.cool); break;
        case 'encore': later(g, f.wait, () => { if (!(g.player.dead > 0)) perform(g, item); }); break;
        case 'behind': info.behind = true; break;
        case 'rally': for (const q of g.pets) q.frenzy = Math.max(q.frenzy, f.time); break;
      }
    }
    g.depth--;
  }

  const hive = (g, it) => bonus(it, 'hive') && bonus(it, 'hive') * Math.min(10, g.shots.filter(o => o.kind === 'bee').length);
  // Ethereal powers that have to be charged up first
  function addCharge(g, trigger, item) {
    const own = Items.signature(item), c = own && !Items.worn(item) && own.charge, p = g.player;
    if (c && c.on === trigger) p.charges[item.id] = Math.min(c.max, (p.charges[item.id] || 0) + 1);
  }
  function addField(g, item, at, f, col) {
    g.fields.push({ x: at.x, y: at.y + (f.follow ? 0 : 3), r: f.radius, life: f.life, total: f.life, tick: 0, power: f.power, item, col, status: f.status, time: f.time || 1.2, heal: f.heal || 0, snare: f.snare, zap: f.zap, follow: f.follow, hunt: f.hunt });
    if (g.fields.length > 16) g.fields.shift();
  }
  // Patches of ground with an effect. Like moss, an enemy only feels the strongest it stands on.
  function stepFields(g, dt) {
    const p = g.player;
    for (const d of g.domes) { d.life -= dt; if (d.stops) g.foeShots = g.foeShots.filter(f => { const off = dist(f, d) - d.r; if (off > 0 || off < -14) return true; emit(g, 'swat', { x: f.x, y: f.y }); return false; }); }
    g.domes = g.domes.filter(d => d.life > 0);
    let healed = 0;
    for (const w of g.fields) {
      w.life -= dt;
      if (w.follow) { w.x = p.x; w.y = p.y; }
      if (w.hunt) {
        const foe = g.enemies.filter(e => reachable(e)).sort((a, b) => dist(a, w) - dist(b, w))[0], d = foe && dist(foe, w);
        if (d > 5) { w.x += (foe.x - w.x) / d * w.hunt * dt; w.y += (foe.y - w.y) / d * w.hunt * dt; }
      }
      if (w.heal && p.dead <= 0 && dist(w, p) < w.r) healed = Math.max(healed, w.heal);
    }
    if (healed && p.hp < Items.maxHealth(g)) p.hp = Math.min(Items.maxHealth(g), p.hp + healed * dt);
    for (const e of [...g.enemies]) {
      if (!reachable(e) || (e.fieldAt || 0) > g.time) continue;
      const w = g.fields.filter(w => w.life > 0 && dist(w, e) < w.r + e.r * 0.5).sort((a, b) => b.power - a.power)[0];
      if (!w) continue;
      if (w.snare) { w.life = 0; root(g, e, w.time, w.item); emit(g, 'cast', { x: e.x, y: e.y, id: 'quickroot', r: 22 }); }
      else e.fieldAt = g.time + 0.4;
      // Burning ground does its damage by setting things alight.
      if (w.status === 'burning') { giveStatus(g, e, w.item, { status: 'burning', time: DATA.fire.time, power: w.power * DATA.fire.field }); continue; }
      if (w.status && !w.snare) giveStatus(g, e, w.item, { status: w.status, time: w.time });
      if (w.zap) emit(g, 'lightning', { x: e.x, y: e.y, from: { x: w.x, y: w.y } });
      if (w.power) hurtEnemy(g, e, effectPower(w.item, w.power), w.zap ? 'storm' : 'field', w.item);
    }
    g.fields = g.fields.filter(w => w.life > 0);
    // A live fishing line
    for (const w of g.wires) {
      w.life -= dt;
      const foe = g.enemies.find(e => e.id === w.foe && e.hp > 0);
      if (!foe || dist(foe, p) > 210) { w.life = 0; continue; }
      if ((w.tick -= dt) > 0) continue;
      w.tick = 0.4;
      for (const e of [...g.enemies]) if (reachable(e) && onLine(e, p, foe, 4)) { emit(g, 'lightning', { x: e.x, y: e.y, from: { x: p.x, y: p.y } }); hurtEnemy(g, e, effectPower(w.item, w.power), 'storm', w.item); }
    }
    g.wires = g.wires.filter(w => w.life > 0);
    for (const m of g.meteors) if ((m.t -= dt) <= 0) explode(g, m.item, m, m.power, m.r, !m.loud);
    g.meteors = g.meteors.filter(m => m.t > 0);
  }
  function onLine(e, a, b, width) {
    const len = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), k = Math.max(0, Math.min(1, ((e.x - a.x) * (b.x - a.x) + (e.y - a.y) * (b.y - a.y)) / (len * len)));
    return Math.hypot(e.x - a.x - (b.x - a.x) * k, e.y - a.y - (b.y - a.y) * k) < e.r + width;
  }
  function ray(g, item, from, angle, f, col) {
    const to = { x: from.x + Math.cos(angle) * f.length, y: from.y + Math.sin(angle) * f.length };
    emit(g, 'ray', { x: from.x, y: from.y, to, width: f.width, col });
    for (const e of [...g.enemies]) if (e.hp > 0 && e.state !== 'emerge' && onLine(e, from, to, f.width)) {
      if (f.status) giveStatus(g, e, item, { status: f.status, time: f.time, power: f.dot });
      hurtEnemy(g, e, effectPower(item, f.power) * (armoured(e, from, item) ? 0.5 : 1), 'ray', item);
    }
  }
  // A burst around a point that can push, stun and leave a status
  function nova(g, item, at, f, col) {
    emit(g, 'nova', { x: at.x, y: at.y, r: f.radius, col });
    if (f.clear) g.foeShots = g.foeShots.filter(s => dist(s, at) > f.radius + 20);
    for (const e of [...g.enemies]) {
      if (e.hp <= 0 || e.state === 'emerge' || dist(e, at) > f.radius + e.r * 0.5) continue;
      if (f.push) shove(e, Math.atan2(e.y - at.y, e.x - at.x), f.push);
      if (f.status) giveStatus(g, e, item, { status: f.status, time: f.time, power: f.dot });
      if (f.stun) stun(e, f.stun * (e.monarch ? 0.5 : 1));
      hurtEnemy(g, e, effectPower(item, f.power), f.stun ? 'splinter' : 'nova', item);
    }
  }
  function spikes(g, item, from, angle, f, col) {
    for (let i = 1, open = true; i <= f.steps && open; i++) {
      const at = { x: from.x + Math.cos(angle) * i * f.gap, y: from.y + Math.sin(angle) * i * f.gap };
      open = tile(at.x, at.y) !== '#';
      if (open) later(g, i * 0.06, () => nova(g, item, at, f, col));
    }
  }
  // Slips past an enemy in the direction of the dodge
  function blink(g, item, range) {
    const p = g.player, foe = nearby(g, range).find(e => Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), p.dashDir)) < 0.6);
    if (!foe) return;
    const a = Math.atan2(foe.y - p.y, foe.x - p.x), at = { x: foe.x + Math.cos(a) * (foe.r + 12), y: foe.y + Math.sin(a) * (foe.r + 12) };
    if (blocked(at.x, at.y, DATA.player.radius)) return;
    emit(g, 'blink', { x: p.x, y: p.y, to: at });
    Object.assign(p, at, { dash: 0.02, face: a + Math.PI });
    p.safe = Math.max(p.safe, 0.25);
    foe.face = a;
    if (p.might.t <= 0 || p.might.power <= 0.6) p.might = { t: 1.2, power: 0.6 };
  }
  function stepSpirit(g, s, dt) {
    s.life -= dt; s.pause = Math.max(0, (s.pause || 0) - dt);
    const foe = g.enemies.filter(e => e.hp > 0 && e.state !== 'emerge').sort((a, b) => dist(a, s) - dist(b, s))[0], to = foe || g.player;
    const turn = angleDiff(Math.atan2(to.y - s.y, to.x - s.x) + (s.pause > 0 || !foe ? 1.7 : 0), s.angle);
    s.angle += Math.sign(turn) * Math.min(Math.abs(turn), 10 * dt);
    s.x += Math.cos(s.angle) * s.speed * dt; s.y += Math.sin(s.angle) * s.speed * dt;
    if (!foe || s.pause > 0 || dist(foe, s) > foe.r + 5) return;
    s.pause = 0.5;
    if (--s.hits < 1) s.life = 0;
    if (s.give) giveStatus(g, foe, s.item, s.give);
    hurtEnemy(g, foe, effectPower(s.item, s.power), 'spirit', s.item);
  }

  const armoured = (e, from, item) => (e.kind === 'kilnback' || e.kind === 'cog' && e.state !== 'rest') && e.state !== 'stunned' && !e.broken &&
    !(e.chilled > 0 && bonus(item, 'chillArmour')) &&
    Math.abs(angleDiff(Math.atan2(from.y - e.y, from.x - e.x), e.face)) < mob(e).frontAngle;

  // One weapon hit. "from" is where it came from, which decides whether armour blocks it.
  // ---------- Gambler's Legacy ----------
  function roll(g, item, six) {
    const p = g.player, r = p.reels;
    if (r?.sixes > 0) { r.sixes--; return 6; }
    return six || random(g) < bonus(item, 'sixes') ? 6 : Math.max(1 + bonus(item, 'loaded'), 1 + Math.floor(random(g) * 6));
  }
  // Dice burst where they land, and catch whatever stands around the one they hit.
  function scatter(g, s, foe) {
    const item = s.item, k = Items.type(item), r = (k.splash.radius + k.splash.each * s.die) * (1 + bonus(item, 'boomSize')), dmg = k.base * (1 + item.stats.sharpness / 100) * k.dice[s.die - 1] * k.splash.share * s.scale * (1 + bonus(item, 'damage') + Items.aid(g, 'damage'));
    emit(g, 'scatter', { x: foe.x, y: foe.y, r });
    for (const e of [...g.enemies]) if (e !== foe && e.hp > 0 && e.state !== 'emerge' && dist(e, foe) < r + e.r * 0.6) hurtEnemy(g, e, dmg * (armoured(e, foe, item) ? 0.4 : 1), 'boom', item);
  }
  // Every hit stops one more reel. How the spin will end is settled when the first one stops.
  function spinReel(g, item, foe) {
    const own = sig(item, 'gambler'), p = g.player;
    if (!own) return;
    const names = Object.keys(own.reels), weights = Object.values(own.reels), any = () => names[Items.roll(weights, () => random(g))];
    const r = p.reels ||= { got: [], next: [], lost: 0, sixes: 0, at: 0, won: '' };
    if (r.got.length === 3 || !r.got.length) {
      const one = any(), win = random(g) < Math.min(own.sure, own.win + bonus(item, 'luck') + own.luckier * r.lost);
      r.next = [one, one, one]; r.got = []; r.won = '';
      // A losing spin gets as far as two of a kind now and then, to keep you hoping.
      if (!win) { const other = names.filter(n => n !== one); r.next[2] = pick(g, other); if (random(g) < 0.5) r.next[1] = pick(g, other); }
    }
    r.got = [...r.got, r.next[r.got.length]]; r.at = g.time;
    emit(g, 'reel', { x: p.x, y: p.y, n: r.got.length });
    if (r.got.length < 3) return;
    const won = r.got.every(s => s === r.got[0]) ? r.got[0] : '';
    r.lost = won ? 0 : r.lost + 1; r.won = won;
    if (!won) return;
    emit(g, 'payout', { x: p.x, y: p.y, won });
    if (won === 'cherry') p.hp = Math.min(Items.maxHealth(g), p.hp + effectPower(item, own.cherry));
    if (won === 'bell') { for (const e of nearby(g, own.bell.radius)) { hurtEnemy(g, e, effectPower(item, own.bell.power), 'ray', item); if (e.hp > 0) stun(e, own.bell.stun); } emit(g, 'nova', { x: p.x, y: p.y, r: own.bell.radius, col: '#f7d86c' }); }
    if (won === 'clover') r.sixes = own.clover;
    if (won === 'coin' && g.shots.length < 60) for (let i = 0; i < own.coin.count; i++) g.shots.push({ x: foe.x, y: foe.y, angle: i * Math.PI * 2 / own.coin.count, item, hit: new Set([foe.id]), kind: 'coin', speed: 230, life: 0.5, power: own.coin.power, pierce: 2, bounces: 0 });
    if (won === 'seven') {
      const s = own.seven;
      p.hp = Math.min(Items.maxHealth(g), p.hp + Items.maxHealth(g) * s.heal); p.stamina = Items.maxStamina(g); gainMana(g, Items.maxMana(g)); p.quiver[item.id] = ammoMax(g, item);
      if (!g.yard) Items.gain(g, s.leaves);
      for (const e of nearby(g, s.radius)) hurtEnemy(g, e, effectPower(item, s.power), 'ray', item);
      emit(g, 'nova', { x: p.x, y: p.y, r: 120, col: '#ffe27a' });
    }
  }
  function weaponHit(g, e, item, from, step, w) {
    const p = g.player, k = Items.type(item), a = w.shot ? w.angle : Math.atan2(e.y - p.y, e.x - p.x), fresh = e.hp >= e.maxHp;
    if (bonus(item, 'flurry')) p.flurry = { n: Math.min(15, (p.flurry.t > 0 ? p.flurry.n : 0) + 1), t: 1.4 };
    const front = !(w.shot && w.primed) && k.front < 1 && armoured(e, from, item);
    let more = 1;
    for (const s of STATUSES) if (has(e, s)) more += bonus(item, 'vs_' + s);
    more += bonus(item, 'damage') + (w.bounced || 0) * ((k.bounceDamage || 0) + bonus(item, 'bounceDamage')) + (w.tempo || 0) * (k.tempo?.damage || 0) + (p.might.t > 0 ? p.might.power : 0);
    const behind = Math.abs(angleDiff(Math.atan2(from.y - e.y, from.x - e.x), e.face)) > 1.9;
    if (behind) more += bonus(item, 'behind');
    if (p.hp < Items.maxHealth(g) / 2) more += bonus(item, 'lowHealth');
    if (e.hp > e.maxHp * 0.8) more += bonus(item, 'healthy');
    if (e.monarch) more += bonus(item, 'vs_monarch');
    if (bonus(item, 'focus') && w.shot) { more += bonus(item, 'focus') * p.focus; if (!w.landed) { w.landed = true; p.focus = Math.min(10, p.focus + 1); } }
    if (bonus(item, 'crowd')) more += bonus(item, 'crowd') * Math.min(4, nearby(g, 90).length);
    if (bonus(item, 'perStatus')) more += bonus(item, 'perStatus') * STATUSES.filter(s => has(e, s)).length;
    // Hitting the same enemy again and again builds up to eight steps.
    if (bonus(item, 'ramp')) { g.ramp = g.ramp?.id === e.id && g.time - g.ramp.at < 2.5 ? { id: e.id, n: Math.min(8, g.ramp.n + 1), at: g.time } : { id: e.id, n: 0, at: g.time }; more += bonus(item, 'ramp') * g.ramp.n; }
    more += Items.aid(g, 'damage');
    const tipped = k.tip && dist(e, p) > w.reach * k.tip.from;
    if (tipped) { more += k.tip.more; emit(g, 'tip', { x: e.x, y: e.y }); }
    if (w.primed && k.primed) more += k.primed;
    if (k.fury) more += k.fury * (1 - Math.max(0, p.hp) / Items.maxHealth(g));
    if (k.aura) more *= Items.auraPower(g, k.set);
    if (w.combo === k.combo.length - 1 && !w.shot) more += Items.quirk(g, 'finisher');
    if (w.shot && dist(e, p) > DATA.longsightRange) more += Items.quirk(g, 'far');
    if (k.far) more *= k.far.least + (k.far.most - k.far.least) * Math.min(1, Math.max(0, (dist(e, p) - k.far.near) / (k.far.reach - k.far.near)));
    let dmg = k.base * (1 + item.stats.sharpness / 100) * step.dmg * more * (w.tired ? DATA.player.stamina.tired : 1) * (w.held ? DATA.player.held : 1) + p.stored;
    p.stored = 0;
    if (front) dmg *= Math.min(1, k.front + bonus(item, 'armourPierce'));
    if (bonus(item, 'crit') && random(g) < bonus(item, 'crit')) { dmg *= 2; emit(g, 'crit', { x: e.x, y: e.y }); }
    const end = bonus(item, 'execute') * (e.monarch ? 1 / 3 : 1);
    if (end && !front && !e.boss && e.hp - dmg * damageTaken(g, e) < e.maxHp * end) { dmg = Math.max(dmg, e.hp / Math.max(0.05, damageTaken(g, e)) + 1); emit(g, 'execute', { x: e.x, y: e.y }); }
    if (bonus(item, 'leech')) p.hp = Math.min(Items.maxHealth(g), p.hp + Math.min(4, dmg * bonus(item, 'leech')));
    const push = step.push * (0.8 + item.stats.sturdiness / 100) * (front ? 0.4 : 1) * (e.state === 'charge' ? 0.2 : 1) * (e.tangled > 0 ? 0.4 : 1) * (e.monarch ? DATA.monarch.push : 1);
    if (e.kind === 'magpie' && !w.shot) dmg *= mob(e).meleeTaken;
    if (e.kind === 'cog' && behind) { dmg *= mob(e).key; emit(g, 'crit', { x: e.x, y: e.y }); }
    if (w.shot && item.trees.some(t => t.id === 'galefletcher' && t.done)) snuff(g, e);
    e.vx += Math.cos(a) * push;
    e.vy += Math.sin(a) * push;
    const heavy = step.dmg > 1 || k.base > 20;
    if (!w.shot) g.stop = k.tempo ? 0.02 : heavy ? 0.085 : 0.045;
    item.hits++;
    gainMana(g, DATA.player.mana.onHit);
    if (!Items.worn(item)) { item.wear++; if (Items.worn(item)) emit(g, 'worn', { x: p.x, y: p.y }); }
    p.lastHit = DATA.player.swapWindow;
    p.lastType = item.type;
    emit(g, front ? 'clang' : 'hit', { x: e.x - Math.cos(a) * 8, y: e.y - Math.sin(a) * 8, heavy });
    // Angelic weapons look after your friends while you fight.
    const mend = (m, n) => { m.player.hp = Math.min(Items.maxHealth(m), m.player.hp + effectPower(item, n)); };
    if (k.mends) { const [m] = alive(g).sort((a, b) => share(g, a) - share(g, b)); if (m) mend(m, k.mends); }
    if (k.blesses && !w.shot && w.combo === k.combo.length - 1 && !w.blessed) { w.blessed = true; for (const m of alive(g)) { mend(m, k.blesses); emit(m, 'heal', { x: m.player.x, y: m.player.y }); } }
    let cracked = false;
    if (front && k.crack && ++e.crack >= k.crack) {
      e.broken = cracked = true;
      stun(e, 0.9);
      emit(g, 'break', { x: e.x, y: e.y });
    }
    if (w.primed && item.type === 'hammer') stun(e, 1.2);
    const last = !w.shot && w.combo === k.combo.length - 1;
    // Daggers spend mana on an explosion at the end of each combo.
    if (item.type === 'dagger' && (last || w.primed) && !w.burst) {
      const cost = Math.max(0, k.boom.mana - bonus(item, 'boomCost'));
      if (w.primed || p.mana >= cost) { w.burst = true; if (!w.primed) p.mana -= cost; explode(g, item, { x: e.x, y: e.y }, k.boom.power, k.boom.radius); }
      else emit(g, 'noMana', { x: p.x, y: p.y });
    }
    hurtEnemy(g, e, dmg, front ? 'blocked' : 'sword', item);
    if (cracked) runTrigger(g, 'onBreak', item, e);
    if (last) runTrigger(g, 'onFinisherHit', item, e);
    if (last && tipped) runTrigger(g, 'onTip', item, e, { angle: w.angle });
    const encore = last && !w.echo && !w.queued && sig(item, 'sword');
    if (encore) { w.queued = true; later(g, encore.wait, () => ghostSwing(g, item, w.angle, encore)); }
    if (last && w.tempo >= tempoMax(item)) { const own = sig(item, 'concertina'); if (own && e.hp > 0) { stun(e, own.time); emit(g, 'dance', { x: e.x, y: e.y }); } }
    runTrigger(g, 'onHit', item, e, { fresh });
  }

  const tempoMax = item => (Items.type(item).tempo?.max ?? Infinity) + bonus(item, 'tempoMax');

  // A fishing hook lands. Whatever is already close gets a whack instead of being reeled in.
  function hookHit(g, s, e) {
    const p = g.player, item = s.item, k = Items.type(item).whack, whack = dist(e, p) < k.range + e.r, a = Math.atan2(e.y - p.y, e.x - p.x), blocks = armoured(e, p, item);
    let more = 1 + (e.monarch ? bonus(item, 'vs_monarch') : 0) + bonus(item, 'crowd') * Math.min(4, nearby(g, 90).length);
    for (const x of STATUSES) if (has(e, x)) more += bonus(item, 'vs_' + x);
    if (whack) more *= k.damage + bonus(item, 'whack');
    if (random(g) < bonus(item, 'crit')) { more *= 2; emit(g, 'crit', { x: e.x, y: e.y }); }
    let dmg = effectPower(item, s.power) * more * (blocks ? 0.5 : 1);
    const end = bonus(item, 'execute') * (e.monarch ? 1 / 3 : 1);
    if (end && !e.boss && e.hp - dmg * damageTaken(g, e) < e.maxHp * end) { dmg = Math.max(dmg, e.hp / Math.max(0.05, damageTaken(g, e)) + 1); emit(g, 'execute', { x: e.x, y: e.y }); }
    item.hits++;
    ground(g, e);
    emit(g, blocks ? 'clang' : 'hit', { x: e.x - Math.cos(a) * 8, y: e.y - Math.sin(a) * 8, heavy: whack });
    if (whack) shove(e, a, k.push);
    hurtEnemy(g, e, dmg, blocks ? 'blocked' : 'sword', item);
    if (!whack && e.hp > 0) { reel(g, e, item); runTrigger(g, 'onReel', item, e); }
    runTrigger(g, 'onHit', item, e, { whack });
  }
  // Hauls an enemy in and turns it round, so its back is showing. Monarchs don't budge, so the player goes to them.
  function reel(g, e, item) {
    const p = g.player, own = sig(item, 'rod');
    const haul = o => {
      const a = Math.atan2(p.y - o.y, p.x - o.x), v = Math.max(0, dist(o, p) - 20 - o.r) * 8;
      o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v;
      o.face = a + Math.PI;
      stun(o, 0.45);
    };
    if (e.monarch) { const a = Math.atan2(e.y - p.y, e.x - p.x), v = Math.max(0, dist(e, p) - 20 - e.r) * 9; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; } else haul(e);
    if (own) for (const o of g.enemies.filter(o => o !== e && !o.monarch && o.hp > 0 && o.state !== 'emerge' && dist(o, e) < own.range).slice(0, own.count)) { haul(o); emit(g, 'hit', { x: o.x, y: o.y, heavy: false }); hurtEnemy(g, o, effectPower(item, own.power), 'sword', item); }
  }

  // The same finisher again from wherever the player is now
  function ghostSwing(g, item, angle, own) {
    const p = g.player, s = Items.type(item), step = s.combo[s.combo.length - 1], reach = s.reach * 1.2;
    if (p.dead > 0) return;
    emit(g, 'ghost', { x: p.x, y: p.y, angle, r: reach });
    for (const e of [...g.enemies]) if (reachable(e) && dist(e, p) < reach + e.r && Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), angle)) < s.arc)
      weaponHit(g, e, item, p, { ...step, dmg: step.dmg * own.power }, { combo: s.combo.length - 1, angle, echo: true });
  }

  // A crack that runs forward from the hammer until it meets a wall
  function crackGround(g, item, angle, own) {
    const from = { x: g.player.x, y: g.player.y };
    for (let i = 1, open = true; i <= own.steps && open; i++) {
      const at = { x: from.x + Math.cos(angle) * (14 + i * own.gap), y: from.y + Math.sin(angle) * (14 + i * own.gap) };
      open = tile(at.x, at.y) !== '#';
      if (open) later(g, i * 0.07, () => {
        emit(g, 'quake', { ...at, r: own.radius });
        for (const e of [...g.enemies]) if (reachable(e) && dist(e, at) < own.radius + e.r * 0.5) hurtEnemy(g, e, effectPower(item, own.power), 'quake', item);
      });
    }
  }

  // An umbrella covers the way the player faces, except while they are attacking or dodging.
  function blocking(g, from) {
    const p = g.player, b = Items.type(held(g)).block;
    return b && !p.swing && p.dash <= 0 && p.dead <= 0 && Math.abs(angleDiff(from, p.face)) < b.arc ? b : null;
  }
  const petItems = g => g.slots.map(id => Items.find(g, id)).filter(i => i && Items.type(i).cls === 'pet');
  const letGoOf = (g, input) => g.player.held && !input.hold;
  function throwAnchor(g, item, input) {
    const p = g.player, own = sig(item, 'anchor');
    if (!own || p.tempo < own.from || g.shots.some(s => s.kind === 'anchor')) return;
    const foe = nearby(g, 170)[0], angle = input.aim ?? (foe ? Math.atan2(foe.y - p.y, foe.x - p.x) : p.face);
    shoot(g, item, angle, { kind: 'anchor', speed: own.speed, life: 0.36, power: own.power * p.tempo, pierce: 99, bounces: 0 });
    p.swing = null; p.rest = 0.1; p.face = angle;
    p.tempo = own.keep;
    emit(g, 'hurl', { x: p.x, y: p.y });
  }
  // How much armour, trees and quirks take off a blow, and the conditions that some of them have
  function resist(g, e, shot) {
    const p = g.player, near = nearby(g, 100), full = Items.maxHealth(g);
    // What gets through. Every source takes its share of what the ones before it left.
    const a = (key, times = 1) => Items.shares(g, key).reduce((left, share) => left * (1 - Math.min(0.9, share * times)), 1);
    const some = (key, n, most) => a(key, Math.min(most, n()));
    const left = a('resist') * (p.hp < full / 2 ? a('resistLow') : 1) * (shot ? a('resistShots') : 1) * (p.still > 0.2 ? a('resistStill') : 1) * (e?.monarch ? a('resistMonarch') : 1) *
      (inWater(g, p.x, p.y + 4) ? a('waterResist') : 1) * (near.some(o => o.burning > 0) ? a('resistBurning') : 1) * some('resistCrowd', () => near.length, 4) *
      some('perStunned', () => near.filter(o => o.state === 'stunned').length, 4) * some('perChilled', () => near.filter(o => o.chilled > 0).length, 4) * some('perStatus', () => near.reduce((n, o) => n + STATUSES.filter(s => has(o, s)).length, 0), 6);
    return (1 - Items.protection(g)) * Math.max(1 - DATA.armour.resistCap, left);
  }
  function hurtPlayer(g, amount, angle, e, shot) {
    const p = g.player;
    // A dodge that takes you right through an attack
    if (p.dash > 0 && !(p.missAt > g.time) && !(p.dead > 0)) { const edge = Items.aid(g, 'nearMiss'); if (edge) { p.missAt = g.time + 1.5; p.stamina = Items.maxStamina(g); p.might = { t: 3, power: Math.max(edge, p.might.t > 0 ? p.might.power : 0) }; emit(g, 'nova', { x: p.x, y: p.y, r: 26, col: COLOURS.Aura }); } }
    if (p.fake) { tear(g, p); return true; }
    if (g.god || p.safe > 0 || p.dash > 0 || p.dead > 0) return false;
    if (p.shell) { p.shell = false; p.safe = DATA.player.safe; emit(g, 'shell', { x: p.x, y: p.y }); return true; }
    const cover = blocking(g, angle + Math.PI);
    if (cover) emit(g, 'clang', { x: p.x + Math.cos(p.face) * 8, y: p.y + Math.sin(p.face) * 8 });
    const guarded = team(g).flatMap(m => m.totems).some(t => dist(t, p) < t.r), tower = p.swing && p.tempo >= 3 ? bonus(held(g), 'fortress') : 0;
    if (cover) runTrigger(g, 'onBlock', held(g), null, { dmg: amount * cover.share });
    let dmg = amount * (1 + bonus(held(g), 'taken')) * (guarded ? DATA.types.totem.shield : 1) * (p.guard.t > 0 ? 1 - p.guard.power : 1) * (cover ? 1 - cover.share : 1) * (1 - tower) * resist(g, e, shot) * (1 - Math.min(0.3, Items.teamAid(g, 'shelter'))) * (1 - Math.max(0, ...team(g).flatMap(m => m.domes).filter(d => dist(d, p) < d.r).map(d => d.haven || 0))) * (1 - Math.max(0, ...team(g).flatMap(m => m.spells).filter(s => s.haven && dist(s, p) < s.r).map(s => s.haven)));
    // A barrier takes the damage first, and breaks when it has taken enough.
    if (p.barrier.t > 0) { const held = Math.min(dmg, p.barrier.power); dmg -= held; p.barrier.power -= held; if (p.barrier.power <= 0) p.barrier.t = 0; emit(g, 'clang', { x: p.x, y: p.y }); }
    const shield = Items.aid(g, 'manaShield');
    if (shield) { const paid = Math.min(dmg * shield, p.mana / 1.5); dmg -= paid; p.mana -= paid * 1.5; }
    p.hp -= dmg;
    p.safe = DATA.player.safe + Items.aid(g, 'safe');
    p.calm = 0;
    const thrown = 230 * (p.still > 0.2 && Items.aid(g, 'stillSteady') ? 0 : Math.max(0, 1 - Items.aid(g, 'steady')));
    p.vx = Math.cos(angle) * thrown;
    p.vy = Math.sin(angle) * thrown;
    g.stop = 0.09;
    emit(g, 'hurt', { x: p.x, y: p.y, dmg: Math.round(dmg) });
    const worn = Items.wearing(g);
    for (const it of worn) { it.hits++; if (!Items.worn(it)) { it.wear++; if (Items.worn(it)) emit(g, 'worn', { x: p.x, y: p.y }); } }
    for (const it of [held(g), ...petItems(g), ...worn]) runTrigger(g, 'onHurt', it, null, { dmg });
    outlast(g);
    return true;
  }
  // Some trees refuse to let you fall. Otherwise, no health means the end.
  function outlast(g) {
    const p = g.player, worn = Items.wearing(g);
    const sworn = p.hp <= 0 && [held(g), ...worn].find(it => bonus(it, 'defy') && !((g.oaths ||= {})[it.id] > g.time));
    if (sworn) {
      g.oaths[sworn.id] = g.time + bonus(sworn, 'defy'); p.hp = Items.maxHealth(g) * (Items.isArmour(sworn) ? 0.5 : 0.4); p.safe = 1.2;
      emit(g, 'defy', { x: p.x, y: p.y });
      nova(g, sworn, p, { radius: 95, power: 30, push: 300 }, COLOURS.Metal);
    }
    if (p.hp <= 0 && g.blessings.last && !g.lastLeaf) {
      g.lastLeaf = DATA.blessings.last.each; p.hp = Items.maxHealth(g) * 0.35; p.safe = 1.5; p.burning = p.poisoned = 0;
      emit(g, 'lastLeaf', { x: p.x, y: p.y });
    }
    if (p.hp <= 0) die(g);
  }
  function die(g) {
    const p = g.player;
    if (g.yard) { p.hp = Items.maxHealth(g); p.burning = 0; emit(g, 'heal', { x: p.x, y: p.y }); return; }
    p.hp = 0; p.dead = 1.8; p.swing = null;
    if (g.team) { fall(g); return; }
    if (g.run) g.run.lives--;
    if (g.pact) emit(g, 'pactLost', {});
    g.pact = null; g.duel = 0;
    emit(g, 'death', { x: p.x, y: p.y });
  }

  // In co-op you stay down until a friend stands beside you for a moment, a healer reaches you or the wave is won.
  function fall(g) {
    g.player.help = 0;
    emit(g, 'down', { x: g.player.x, y: g.player.y });
    if (alive(g).length) return;
    g.run.lives--; g.wiped = 2.2;
    emit(g, 'wipe', { left: g.run.lives });
  }
  function stepFallen(g, dt) {
    for (const m of g.team) if (m.player.dead > 0) {
      const p = m.player, near = alive(g).some(o => dist(o.player, p) < 24);
      p.help = near ? (p.help || 0) + dt : Math.max(0, (p.help || 0) - dt);
      if (p.help >= DATA.coop.help) getUp(m, 0.4);
    }
    if (!(g.wiped > 0) || (g.wiped -= dt) > 0) return;
    if (g.run.lives < 1) { g.run.over = true; emit(g, 'runOver', {}); return; }
    g.arena = null;
    clearField(g, 3); renew(g);
    emit(g, 'respawn', {});
  }

  // How fast somebody walks right now. Co-op uses it too, to move you before the leader's device has answered.
  function walkSpeed(g, p = g.player, item = held(g), s = Items.type(item)) {
    const k = DATA.player, aid = key => Items.aid(g, key);
    const wet = tile(p.x, p.y + 4) === '~' ? Math.max(aid('slowproof') ? 1 : 0, 0.8 + aid('water')) : 1;
    return k.speed * (1 + bonus(item, 'speed') + aid('speed') + Items.teamAid(g, 'tailwind') + aid('stride') * Math.min(1, (p.going || 0) / 3) + (p.burning > 0 ? aid('lavaSpeed') : 0) + (p.haste.t > 0 ? p.haste.power : 0)) * wet * (p.snared > 0 ? 0.05 : 1) * (p.swing ? s.drag + (s.tempo?.move || 0) * p.tempo : 1) * (p.slow > 0 ? 0.6 : 1);
  }
  function stepPlayer(g, input, dt) {
    const p = g.player, k = DATA.player, item = held(g), s = Items.type(item);
    if (p.dead > 0) {
      if (g.team) return;
      p.dead -= dt;
      if (p.dead <= 0) {
        // Falling to a boss costs nothing but the walk back. In a run, the same floor starts again.
        if (g.run) {
          if (g.run.lives < 1) { p.dead = 1; g.run.over = true; emit(g, 'runOver', {}); return; }
          g.arena = null;
          clearField(g, 2); g.drops = [];
          g.player = newPlayer(g); g.player.safe = 1.5;
          emit(g, 'respawn', {});
          return;
        }
        if (g.arena) {
          if (g.omen) { g.omen = null; g.wave = Math.max(1, g.wave - 1); } // He came to you, so it counts as any other fall
          leaveArena(g); emit(g, 'respawn', {}); return;
        }
        g.player = newPlayer(g);
        g.wave = Math.max(1, g.wave - 1);
        g.player.safe = 1.5;
        clearField(g, 2);
        emit(g, 'respawn', {});
      }
      return;
    }
    const wading = inWater(g, p.x, p.y + 4), aid = key => Items.aid(g, key), full = Items.maxHealth(g);
    for (const t of ['safe', 'dash', 'dashWait', 'comboLeft', 'buffer', 'rest', 'lastHit', 'primed', 'breath', 'slow', 'snared', 'liftWait', 'veil', 'taunt', 'hidden']) p[t] = Math.max(0, p[t] - dt);
    if (p.thirst) p.thirst.t = Math.max(0, p.thirst.t - dt);
    p.calm += dt;
    if (aid('clear')) for (const s of ['burning', 'poisoned', 'slow', 'snared']) if (p[s] > 0) p[s] = Math.max(0, p[s] - dt);
    if (sheltered(g, p)) p.burning = p.poisoned = p.slow = p.snared = 0;
    // The last step of the Aura Mantle
    if (aid('aurora') && (p.aurora = (p.aurora ?? 1) - dt) <= 0) {
      const b = DATA.aura.burst;
      p.aurora = b.every;
      g.foeShots = g.foeShots.filter(f => dist(f, p) > b.radius);
      for (const m of alive(g)) if (dist(m.player, p) < b.radius) m.player.hp = Math.min(Items.maxHealth(m), m.player.hp + b.heal);
      emit(g, 'aurora', { x: p.x, y: p.y, r: b.radius });
      const from = Items.wearing(g).find(it => bonus(it, 'aurora'));
      for (const e of nearby(g, b.radius)) hurtEnemy(g, e, effectPower(from, b.power), 'ray', from);
    }
    p.still = p.moving || p.dash > 0 ? 0 : p.still + dt;
    p.going = p.moving && p.still < 0.1 ? Math.min(3, (p.going || 0) + dt) : 0;
    if ((p.flurry.t -= dt) <= 0) p.flurry.n = 0;
    for (const id in p.cool) p.cool[id] = Math.max(0, p.cool[id] - dt * (twist(g).cool || 1));
    for (const b of ['haste', 'guard', 'might', 'barrier']) p[b].t = Math.max(0, p[b].t - dt);
    p.stamina = Math.min(Items.maxStamina(g), p.stamina + (p.breath > 0 && !aid('stamAlways') ? k.stamina.regen : k.stamina.rest) * (1 + aid('stamina') + (wading ? aid('waterStamina') : 0)) * dt);
    if (twist(g).mana) gainMana(g, twist(g).mana * dt);
    gainMana(g, k.mana.regen * (1 + aid('mana') + (wading ? aid('waterMana') : 0)) * dt);
    if (aid('slowproof')) p.slow = 0;
    // Armour that heals: always, in water, by a fire, in one, standing still or on moss
    if (p.hp < full) {
      const burn = aid('burnHeal'), moss = aid('mossRest');
      const mend = aid('regen') + (wading ? aid('waterHeal') : 0) + (burn && nearby(g, 100).some(e => e.burning > 0) ? burn : 0) + (p.still > 1 ? aid('stillHeal') : 0) + (p.burning > 0 ? aid('lavaHeal') : 0) + (moss && g.moss.some(m => dist(m, p) < m.r) ? moss : 0);
      if (mend) p.hp = Math.min(full, p.hp + mend * (p.hp < full / 2 ? 1 + aid('regenLow') : 1) * dt);
    }
    if (p.burning > 0 && wading) { p.burning = 0; emit(g, 'doused', { x: p.x, y: p.y }); }
    if (burns(p, dt)) {
      if (!g.god && !aid('fireproof')) { p.hp -= p.burn * (1 - Items.protection(g)) * Math.max(0.1, 1 - aid('lava')); p.calm = 0; }
      emit(g, 'sizzle', { x: p.x, y: p.y, you: true });
      outlast(g);
      if (p.dead > 0) return;
    }
    if (p.poisoned > 0) {
      const was = Math.ceil(p.poisoned); p.poisoned = Math.max(0, p.poisoned - dt);
      if (Math.ceil(p.poisoned) < was) { if (!g.god) p.hp -= p.venom * (1 - Items.protection(g)); p.calm = 0; emit(g, 'venom', { x: p.x, y: p.y }); outlast(g); if (p.dead > 0) return; }
    }
    const ward = aid('ward');
    if (ward && p.barrier.t <= 0 && !(p.wardAt > g.time)) { p.barrier = { t: ward, power: 14 }; p.wardAt = g.time + ward; }
    if (input.cast != null) cast(g, input.cast, input.castAim);
    p.hp = Math.min(p.hp, Items.maxHealth(g));
    // Equipping a different weapon while paused cancels the swing it interrupted.
    if (p.swing && p.swing.item !== item.id) p.swing = null;
    // Speed and tempo run out when the player stops for too long.
    if (!s.tempo) p.tempo = 0;
    if (p.tempo > 0 && !p.swing) {
      if (g.time - p.swungAt > s.tempo.hold + bonus(item, 'tempoHold')) p.tempo = 0;
    }
    // Letting go throws it at once, even in the middle of a spin.
    if (s.hold && p.tempo > 0 && (letGoOf(g, input) || !p.spinning && !p.swing && g.time - p.swungAt > s.swing + 0.1)) { throwAnchor(g, item, input); if (letGoOf(g, input)) runTrigger(g, 'onRelease', item, nearby(g, 170)[0]); }
    p.held = !!input.hold;
    if (p.lift > 0 && (p.lift -= dt) <= 0) { const own = DATA.signatures.umbrella; p.lift = 0; quake(g, item, own.power, own.radius); }
    if (s.tempo && p.tempo >= tempoMax(item) && bonus(item, 'whirlpool')) for (const e of nearby(g, 85)) {
      const d = dist(e, p), v = 70 * (e.monarch ? DATA.monarch.push : 1) * dt;
      if (d > 26 + e.r && !e.boss) move(e, (p.x - e.x) / d * v, (p.y - e.y) / d * v, e.r);
    }
    // Darkness gathers around an anchor at full speed.
    if (s.tempo && p.tempo >= tempoMax(item) && bonus(item, 'aura') && (p.auraTick -= dt) <= 0) {
      p.auraTick = 0.5;
      const near = nearby(g, 95).filter(reachable).slice(0, 6);
      emit(g, 'nova', { x: p.x, y: p.y, r: 95, col: COLOURS.Void, soft: true });
      for (const e of near) hurtEnemy(g, e, effectPower(item, bonus(item, 'aura')), 'void', item);
      p.hp = Math.min(Items.maxHealth(g), p.hp + near.length * 0.5);
    }
    // Fire left behind by a dodge
    if (p.trail) {
      if (p.dash <= 0) p.trail = null;
      else if ((p.trail.tick -= dt) <= 0) { p.trail.tick = 0.05; addField(g, p.trail.item, p, { radius: 17, ...p.trail.f }, p.trail.col); }
    }
    const cutter = p.dash > 0 && [item, ...Items.wearing(g)].sort((a, b) => bonus(b, 'dashcut') - bonus(a, 'dashcut'))[0];
    if (cutter && bonus(cutter, 'dashcut')) for (const e of [...g.enemies]) if (reachable(e) && !p.cut?.has(e.id) && dist(e, p) < e.r + 16) {
      p.cut.add(e.id);
      emit(g, 'crit', { x: e.x, y: e.y });
      hurtEnemy(g, e, effectPower(cutter, bonus(cutter, 'dashcut')), 'sword', cutter);
    }
    if (p.calm > 5) p.hp = Math.min(Items.maxHealth(g), p.hp + 5 * dt);

    const len = Math.hypot(input.x, input.y);
    p.moving = len > 0.15;
    if (p.moving && !p.swing) p.face = Math.atan2(input.y, input.x);

    for (const id of g.slots) {
      const it = Items.find(g, id), t = it && Items.type(it);
      if (!t || !t.ammo || ammo(g, it) >= ammoMax(g, it)) continue;
      // A weapon that's put away reloads at half speed.
      p.reload[id] = (p.reload[id] || 0) + dt * (it === item ? 1 : 0.5) * (1 + bonus(it, 'reload') + hive(g, it));
      if (p.reload[id] >= t.reload) { p.quiver[id] = t.clip ? ammoMax(g, it) : ammo(g, it) + 1; p.reload[id] = 0; }
    }

    const dodge = k.stamina.dash * Math.max(0.3, 1 - aid('dodge'));
    // Some boots allow a second dodge straight after the first.
    if (p.dashWait <= 0) p.spare = aid('twice');
    const ready = p.dashWait <= 0 || p.spare > 0 && p.dash <= 0;
    if (input.dash && ready && p.stamina < dodge) emit(g, 'tired', { x: p.x, y: p.y });
    else if (input.dash && !ready && p.dash <= 0) emit(g, 'early', { x: p.x, y: p.y });
    else if (input.dash && ready) {
      const second = p.dashWait > 0;
      if (second) p.spare--;
      p.stamina -= dodge;
      p.breath = k.stamina.wait;
      p.dash = k.dashTime * (1 + aid('dashFar'));
      p.burning = Math.max(0, p.burning - DATA.fire.dodge);
      const glow = Math.min(k.dashSafe, aid('dashSafe'));
      if (glow) p.safe = Math.max(p.safe, p.dash + glow);
      p.dashWait = p.dashFull = (second ? p.dashWait : 0) + p.dash + glow + Math.max(k.dashLeast, k.dashWait / (1 + Items.blessing(g, 'quick') + aid('dashWait')));
      p.dashDir = p.moving ? Math.atan2(input.y, input.x) : p.face;
      if (p.swing) p.rest = s.combo[p.swing.combo].rest;
      p.swing = null;
      p.cut = new Set();
      emit(g, 'dash', { x: p.x, y: p.y });
      for (const it of Items.wearing(g)) it.shots++;
      for (const it of [item, ...petItems(g), ...Items.wearing(g)]) runTrigger(g, 'onDash', it);
    }
    // An anchor keeps spinning for as long as attack is held.
    p.spinning = !!(s.hold && input.hold);
    if (p.spinning) { p.buffer = 0.05; p.aim = input.aim ?? null; }
    if (input.attack) { p.buffer = 0.16; p.aim = input.aim; p.pressedAt = g.time; }
    // Holding attack keeps swinging, as fast as the weapon allows. The short wait means a tap is still one swing.
    // Blows that come from holding are softer, so pressing in time is always worth it.
    // A concertina plays along on the beat, but only up to a middling tempo: the rest is for those who tap in time.
    p.grip = input.hold ? (p.grip || 0) + dt : 0;
    const auto = !s.hold && p.grip > 0.2 && p.buffer <= 0 && (!s.beat || g.time - p.swungAt >= s.beat.at);
    if (auto) { p.buffer = dt / 2; p.aim = input.aim ?? null; }
    // There's nothing to swing until a thrown anchor comes back.
    const away = s.hold && g.shots.some(o => o.kind === 'anchor');
    if (away) p.buffer = 0;
    if (p.buffer > 0 && !p.swing && p.rest <= 0 && p.dash <= 0) {
      p.buffer = 0;
      if (p.aim != null) p.face = p.aim;
      else {
        const near = g.enemies.filter(e => dist(e, p) < (s.ammo ? s.reach : s.reach + 26)).sort((a, b) => dist(a, p) - dist(b, p))[0];
        if (near) p.face = Math.atan2(near.y - p.y, near.x - p.x);
      }
      if (s.ammo && ammo(g, item) < 1) { p.rest = auto ? 0.05 : 0.2; if (!auto) emit(g, 'empty', { x: p.x, y: p.y }); }
      else {
        const last = s.combo.length - 1, primed = p.primed > 0;
        const combo = primed && (item.type === 'sword' || item.type === 'umbrella' || s.opens) ? last : p.comboLeft > 0 ? (p.combo + 1) % s.combo.length : 0;
        p.combo = combo;
        p.primed = 0;
        if (auto) p.pressedAt = g.time;
        if (s.tempo) p.tempo = Math.min(tempoMax(item), primed ? s.tempo.start : keepTime(g, item, s), auto && s.beat ? s.beat.held : 99);
        p.swungAt = g.time;
        const thrift = Math.max(0.3, 1 - bonus(item, 'stamCost'));
        p.swing = { tempo: s.tempo ? p.tempo : 0, t: 0, item: item.id, combo, angle: p.face, hit: new Set(), primed, done: false, tired: p.stamina < s.stamina * thrift, held: auto && !s.beat };
        if (p.swing.tired) emit(g, 'tired', { x: p.x, y: p.y });
        p.stamina = Math.max(0, p.stamina - s.stamina * thrift);
        p.breath = k.stamina.wait + s.swing;
        // A short step into the blow makes melee easier to land.
        if (s.lunge) { p.vx += Math.cos(p.face) * s.lunge; p.vy += Math.sin(p.face) * s.lunge; }
        emit(g, s.beat ? 'note' : s.ammo ? 'draw' : 'swing', { combo, heavy: s.base > 20, x: p.x, y: p.y, tempo: p.tempo, r: s.reach + (s.tempo?.reach || 0) * p.tempo });
        if (primed) emit(g, 'primed', { x: p.x, y: p.y });
      }
    }

    const speed = walkSpeed(g, p, item, s);
    let mx = 0, my = 0;
    if (p.moving) { mx = input.x / Math.max(1, len) * speed; my = input.y / Math.max(1, len) * speed; }
    if (p.dash > 0) { mx = Math.cos(p.dashDir) * k.dashSpeed; my = Math.sin(p.dashDir) * k.dashSpeed; }
    move(p, (mx + p.vx) * dt, (my + p.vy) * dt, k.radius);
    p.vx *= Math.exp(-9 * dt); p.vy *= Math.exp(-9 * dt);

    if (!p.swing) return;
    const w = p.swing, step = s.combo[w.combo], grown = s.aura ? Math.max(1, Items.auraStep(g, s.set)) - 1 : 0, reach = w.reach = (s.reach + (s.tempo?.reach || 0) * w.tempo) * (1 + bonus(item, 'reach') + (s.grows || 0) * grown + (s.tip && w.primed ? 0.5 : 0)), quick = 1 + (s.quickens || 0) * grown + bonus(item, 'swingSpeed') + (p.flurry.t > 0 ? bonus(item, 'flurry') * p.flurry.n : 0) + hive(g, item), arc = step.arc || s.arc;
    w.t += dt * quick;
    // Fires once per swing, at the moment the weapon connects.
    if (!w.done && w.t > s.from) {
      w.done = true;
      for (const o of g.rocks) if (!o.fly && dist(o, p) < Math.max(26, s.ammo ? 0 : reach) + o.r && Math.abs(angleDiff(Math.atan2(o.y - p.y, o.x - p.x), w.angle)) < Math.max(1.1, arc || 0)) launch(g, o, s.arc > 3 ? Math.atan2(o.y - p.y, o.x - p.x) : w.angle, item);
      const info = { angle: w.angle };
      if (s.ammo) {
        p.quiver[item.id] = ammo(g, item) - 1;
        if (s.clip) p.reload[item.id] = 0;
        item.shots++;
        runTrigger(g, 'onShoot', item, null, info);
        const speed = s.shotSpeed * (1 + bonus(item, 'shotSpeed'));
        if (w.primed && s.shot === 'bee') info.fan = true;
        for (const off of [...(s.spread ? [...s.spread, ...(info.fan ? [-0.5, 0.5] : [])] : info.fan ? [-0.2, 0, 0.2] : [0]), ...(info.behind ? [Math.PI] : [])])
          shoot(g, item, w.angle + off, { kind: s.shot, shot: true, speed, life: s.shotLife, stings: (s.stings || 0) + bonus(item, 'stings'), primed: w.primed, tired: w.tired, held: w.held, bounced: 0,
            ...(s.shot === 'boomerang' && { curl: (item.shots % 2 ? 1 : -1) * 1.5 }),
            pierce: s.shot === 'boomerang' ? 99 : s.spread ? (w.primed ? 9 : sig(item, 'angelharp')?.through || 0) : s.shot !== 'arrow' ? 0 : w.primed ? 9 : sig(item, 'bow') ? 99 : bonus(item, 'pierce'), scale: off && !s.spread ? 0.5 : 1, ...(s.dice && { die: roll(g, item, w.primed && !off) }),
            bounces: s.bounces ? s.bounces + bonus(item, 'bounces') + Items.quirk(g, 'bounces') + (w.primed && s.shot === 'bolt' ? 3 : 0) : 0 });
        emit(g, 'shoot', {});
      } else {
        runTrigger(g, 'onSwing', item, null, info);
        if (w.combo === s.combo.length - 1) {
          runTrigger(g, 'onFinisher', item, null, info);
          const own = sig(item, 'hammer');
          if (own) crackGround(g, item, w.angle, own);
          const up = sig(item, 'umbrella');
          if (up && p.liftWait <= 0) { p.lift = up.time; p.liftWait = up.wait; p.safe = Math.max(p.safe, up.time + 0.05); emit(g, 'lift', { x: p.x, y: p.y }); }
        }
      }
    }
    if (!s.ammo && w.t > s.from && w.t < s.to) for (const e of g.enemies) {
      if (w.hit.has(e.id) || !reachable(e)) continue;
      const d = dist(e, p);
      if (d > reach + e.r) continue;
      if (d > 12 && Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), w.angle)) > arc) continue;
      w.hit.add(e.id);
      weaponHit(g, e, item, p, step, w);
    }
    // Swings knock enemy shots out of the air.
    if (!s.ammo && w.t > s.from && w.t < s.to) for (const f of g.foeShots) {
      if (f.life > 0 && dist(f, p) < reach + 6 && Math.abs(angleDiff(Math.atan2(f.y - p.y, f.x - p.x), w.angle)) < arc) {
        f.life = 0;
        if (s.returns && step.arc || p.tempo >= 3 && bonus(item, 'fortress')) sendBack(g, f, item, (s.returns || DATA.types.umbrella.returns).power);
        runTrigger(g, 'onSwat', item);
        emit(g, 'swat', { x: f.x, y: f.y }); }
    }
    if (w.t >= s.swing) { p.rest = step.rest / quick; p.swing = null; p.comboLeft = p.rest + 0.4; }
  }

  // The speed or tempo of the next swing. Spinning only needs you to keep going, but notes have to land on the beat.
  function keepTime(g, item, s) {
    const p = g.player, since = p.pressedAt - p.swungAt, b = s.beat, ease = bonus(item, 'beatEase');
    if (g.time - p.swungAt > s.tempo.hold + bonus(item, 'tempoHold')) return 0;
    if (!b || since > b.at - b.early - ease && since < b.at + b.late + ease) return p.tempo + 1;
    return Math.max(0, p.tempo - 1);
  }

  // Turns an enemy shot into one of the player's, aimed at whoever fired it.
  function sendBack(g, f, item, power, other) {
    const to = g.enemies.includes(f.owner) && f.owner.hp > 0 ? f.owner : other;
    g.shots.push({ x: f.x, y: f.y, angle: to ? Math.atan2(to.y - f.y, to.x - f.x) : f.angle + Math.PI, item, hit: new Set(), kind: 'returned', speed: 260, life: 1.2, power, pierce: 0, bounces: 0 });
  }

  const newBee = (g, item, at, angle) => ({ x: at.x, y: at.y, angle, item, hit: new Set(), kind: 'bee', shot: true, speed: Items.type(item).shotSpeed, life: 3, stings: Items.type(item).stings, bounced: 0, pierce: 0, scale: 1, bounces: 0 });
  // Bees home in on the nearest enemy, sting it, circle for a moment and come again.
  function stepBee(g, s, dt) {
    s.life -= dt;
    s.pause = Math.max(0, (s.pause || 0) - dt);
    const weak = bonus(s.item, 'hunter');
    const foe = g.enemies.filter(e => e.hp > 0 && e.state !== 'emerge').sort((a, b) => weak ? a.hp - b.hp || dist(a, s) - dist(b, s) : dist(a, s) - dist(b, s))[0];
    const want = foe ? Math.atan2(foe.y - s.y, foe.x - s.x) + (s.pause > 0 ? 1.9 : 0) : s.angle + dt * 3, turn = angleDiff(want, s.angle);
    s.angle += Math.sign(turn) * Math.min(Math.abs(turn), 9 * dt);
    s.x = Math.max(T * 2, Math.min((COLS - 2) * T, s.x + Math.cos(s.angle) * s.speed * dt));
    s.y = Math.max(T * 2, Math.min((ROWS - 2) * T, s.y + Math.sin(s.angle) * s.speed * dt));
    if (!foe || s.pause > 0 || dist(foe, s) > foe.r + 4) return;
    s.pause = 0.42;
    if (--s.stings < 1) s.life = 0;
    const step = Items.type(s.item).combo[0];
    weaponHit(g, foe, s.item, s, { ...step, dmg: step.dmg * s.scale }, s);
  }

  function bounce(g, s) {
    s.bounces--; s.bounced++;
    s.life = Math.max(s.life, s.kind === 'ball' ? 0.6 : 0.4);
    emit(g, 'bounce', { x: s.x, y: s.y, ball: s.kind === 'ball' });
    runTrigger(g, 'onBounce', s.item, null, { at: s });
    const own = s.kind === 'bolt' && !s.split && g.shots.length < 60 && sig(s.item, 'crossbow');
    if (own) g.shots.push({ ...s, hit: new Set(s.hit), angle: s.angle + (random(g) < 0.5 ? 0.6 : -0.6), scale: s.scale * own.power, bounces: 1, split: true });
  }

  // Basketballs always go out with a bang, and an ethereal bow's arrows come home.
  function endShot(g, s) {
    const own = s.kind === 'arrow' && !s.back && !s.caught && sig(s.item, 'bow');
    if (own) { s.back = true; s.life = 1.5; s.scale *= own.power; s.hit.clear(); }
    if (s.kind === 'ball' || s.kind === 'aura') ballBoom(g, s, 1);
    if (s.kind === 'comet') explode(g, s.item, s, s.burst, s.r);
    const deal = s.kind === 'card' && !s.back && sig(s.item, 'cards');
    // A card that stopped in an enemy comes out the other side first, so that it cuts through it on the way back.
    if (deal && s.hit.size) { s.x += Math.cos(s.angle) * 16; s.y += Math.sin(s.angle) * 16; }
    if (deal) { s.back = true; s.life = 1.2; s.power *= deal.back; s.hit.clear(); s.pierce = 99; }
    // A boomerang turns round at the end of its throw, and can be thrown again once it's caught.
    if (s.kind === 'boomerang') { if (!s.back) { s.back = true; s.life = 1.6; s.hit.clear(); } else g.player.quiver[s.item.id] = Math.min(ammoMax(g, s.item), ammo(g, s.item) + 1); }
    if (s.kind === 'arrow' && !s.landed) g.player.focus = 0;
    if (s.kind === 'bee' || s.kind === 'bolt') runTrigger(g, 'onEnd', s.item, null, { at: s });
    // The anchor lands with a thump before it's hauled back.
    if (s.kind === 'anchor' && !s.back) { const own = DATA.signatures.anchor; quake(g, s.item, own.land, own.radius, { x: s.x, y: s.y }); s.back = true; s.life = 1.5; s.hit.clear(); }
  }
  function ballBoom(g, s, share) {
    const b = Items.type(s.item).boom;
    explode(g, s.item, s, b.power * share * (s.scale < 1 ? 0.6 : 1) * (Items.type(s.item).aura ? Items.auraPower(g, Items.type(s.item).set) : 1) * (s.tired ? 0.5 : 1) * (s.held ? DATA.player.held : 1) * (1 + bonus(s.item, 'damage') + (g.player.might.t > 0 ? g.player.might.power : 0)), b.radius * (s.primed ? 2 : 1) * (1 + (Items.type(s.item).grows || 0) * Math.max(0, Items.auraStep(g, Items.type(s.item).set) - 1)));
  }

  function stepShot(g, s, dt) {
    if (s.kind === 'bee') { stepBee(g, s, dt); return; }
    if (s.kind === 'spirit') { stepSpirit(g, s, dt); return; }
    const from = { x: s.x, y: s.y };
    if (s.back) {
      s.angle = Math.atan2(g.player.y - s.y, g.player.x - s.x);
      if (dist(s, g.player) < 9) { s.life = 0; return; }
    }
    s.x += Math.cos(s.angle) * s.speed * dt;
    s.y += Math.sin(s.angle) * s.speed * dt;
    s.life -= dt;
    const rock = !s.back && inRock(s.x, s.y, 2);
    if (rock) { launch(g, rock, s.angle, s.item); if (s.kind !== 'anchor') { s.life = 0; return; } }
    if (s.kind === 'boomerang' && !s.back) s.angle += s.curl * dt;
    if (s.kind === 'boomerang' && s.back && sig(s.item, 'auraboomerang')) for (const e of g.enemies) if (s.hit.has(e.id) && !e.boss && !e.monarch && e.hp > 0 && dist(e, s) < 34) move(e, Math.cos(s.angle) * s.speed * 0.55 * dt, Math.sin(s.angle) * s.speed * 0.55 * dt, e.r);
    // The comet orb's fireball keeps hurting whatever is still under it.
    if (s.kind === 'comet' && (s.again -= dt) <= 0) { s.again = 0.5; s.hit.clear(); }
    if (s.drag) for (const e of g.enemies) if ((s.hit.has(e.id) || s.kind === 'comet') && !e.boss && !e.monarch && e.hp > 0 && dist(e, s) < 13 * s.size + 4) move(e, Math.cos(s.angle) * s.speed * s.drag * dt, Math.sin(s.angle) * s.speed * s.drag * dt, e.r);
    const well = s.kind === 'aura' && sig(s.item, 'aurapulser');
    if (well) for (const e of g.enemies) { const d = dist(e, s); if (reachable(e) && !e.boss && d < well.range && d > 6) move(e, (s.x - e.x) / d * well.pull * dt, (s.y - e.y) / d * well.pull * dt, e.r); }
    if (s.kind === 'ball') s.speed = Math.max(90, s.speed - 110 * dt);
    if (tile(s.x, s.y) === '#' && !(s.back && (s.kind === 'anchor' || s.kind === 'boomerang' || s.kind === 'card'))) {
      const own = s.kind === 'ball' && (s.walls || 0) < DATA.signatures.ball.walls && sig(s.item, 'ball');
      if (own) { s.walls = (s.walls || 0) + 1; s.bounces++; }
      if (s.bounces < 1) { s.x = from.x; s.y = from.y; s.life = 0; if (!['ball', 'aura', 'comet'].includes(s.kind)) emit(g, 'fizzle', from); return; }
      // Turn round on whichever side hit the wall.
      const flipX = tile(s.x, from.y) === '#', flipY = tile(from.x, s.y) === '#';
      if (flipX || !flipY) s.angle = Math.PI - s.angle;
      if (flipY || !flipX) s.angle = -s.angle;
      s.x = from.x; s.y = from.y;
      bounce(g, s);
      if (own) { s.speed = own.speed; s.life = 1.2; ballBoom(g, s, own.power); }
      s.hit.clear();
    }
    for (const e of g.enemies) {
      if (s.life <= 0 || s.hit.has(e.id) || e.hp <= 0 || e.state === 'emerge' || dist(e, s) > e.r + (s.kind === 'tide' ? 17 : s.kind === 'blade' || s.kind === 'anchor' || s.kind === 'boomerang' ? 8 : s.kind === 'comet' ? 13 * s.size : s.kind === 'aura' || s.kind === 'card' ? 6 : 3)) continue;
      s.hit.add(e.id);
      const origin = { x: s.x - Math.cos(s.angle) * 40, y: s.y - Math.sin(s.angle) * 40 };
      // Iron Ravens snatch arrows that come at them from the front.
      if ((s.kind === 'arrow' || s.kind === 'bolt' && !s.bounced) && e.kind === 'magpie' && !s.primed && e.state !== 'stunned' && e.withered <= 0 && e.caught < mob(e).catchMax &&
          Math.abs(angleDiff(Math.atan2(origin.y - e.y, origin.x - e.x), e.face)) < mob(e).catchAngle) {
        e.caught++;
        s.life = 0; s.caught = true;
        emit(g, 'catch', { x: e.x, y: e.y });
        continue;
      }
      if (s.kind === 'breath') breathHit(g, s, e);
      else if (s.kind === 'hook') hookHit(g, s, e);
      else if (s.kind === 'blade') {
        e.soaked = 3; e.burning = 0;
        hurtEnemy(g, e, effectPower(s.item, s.power) * (armoured(e, origin, s.item) ? 0.2 : 1), 'wave', s.item);
      } else if (s.kind === 'tide') {
        if (!s.dark) { giveStatus(g, e, s.item, { status: 'soaked', time: 3 }); e.vx += Math.cos(s.angle) * s.shove * (e.monarch ? DATA.monarch.push : 1); e.vy += Math.sin(s.angle) * s.shove * (e.monarch ? DATA.monarch.push : 1); }
        hurtEnemy(g, e, effectPower(s.item, s.power) * (armoured(e, origin, s.item) ? 0.4 : 1), s.dark ? 'void' : 'wave', s.item);
      } else if (s.kind === 'card') {
        const behind = Math.abs(angleDiff(Math.atan2(origin.y - e.y, origin.x - e.x), e.face)) > 1.9, lucky = random(g) < bonus(s.item, 'crit');
        if (behind || lucky) emit(g, 'crit', { x: e.x, y: e.y });
        s.item.hits++; emit(g, 'hit', { x: e.x, y: e.y, heavy: false });
        hurtEnemy(g, e, effectPower(s.item, s.power) * (behind ? 2 : 1) * (lucky ? 2 : 1) * (armoured(e, origin, s.item) ? 0.4 : 1), 'sword', s.item);
        runTrigger(g, 'onHit', s.item, e);
      } else if (s.power !== undefined) {
        if (s.give) giveStatus(g, e, s.item, s.give);
        hurtEnemy(g, e, effectPower(s.item, s.power) * (armoured(e, origin, s.item) ? 0.4 : 1), 'sword', s.item);
      } else {
        const k = Items.type(s.item), step = k.combo[0];
        weaponHit(g, e, s.item, origin, { ...step, dmg: step.dmg * s.scale * (k.dice ? k.dice[s.die - 1] : 1) }, s);
        if (k.splash) scatter(g, s, e);
        if (k.dice) spinReel(g, s.item, e);
      }
      if (s.hit.size <= s.pierce) continue;
      if (s.bounces < 1) { s.life = 0; continue; }
      // On to the nearest enemy it hasn't hit, or straight back off this one.
      const next = g.enemies.filter(o => !s.hit.has(o.id) && o.hp > 0 && o.state !== 'emerge' && dist(o, s) < 130).sort((a, b) => dist(a, s) - dist(b, s))[0];
      s.angle = next ? Math.atan2(next.y - s.y, next.x - s.x) : s.angle + Math.PI + (random(g) - 0.5);
      s.pierce++;
      bounce(g, s);
    }
  }

  function foeShot(g, e, angle, kind, speed) {
    g.foeShots.push({ x: e.x + Math.cos(angle) * e.r, y: e.y + Math.sin(angle) * e.r, angle, speed, kind, owner: e, dmg: e.dmg * (kind === 'dart' ? mob(e).dart : 1), life: g.arena ? 3.2 : 1.9 });
  }
  const zone = (g, x, y, r, t, dmg, kind, owner) => g.zones.push({ x, y, r, t, total: t, dmg, kind, owner });
  const useMove = (g, e, id) => emit(g, 'move', { x: e.x, y: e.y, id });
  const heal = (e, share) => { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * share); };

  const BRAIN = {
    // Shuffles back to its post, and throws something soft now and then if it has been told to.
    dummy(g, e, k, a) {
      const post = DATA.yard.posts[e.post], d = dist(e, post);
      e.face = Math.cos(a.toPlayer) < 0 ? Math.PI : 0;
      if (d > 2 && !(e.tangled > 0)) move(e, (post.x - e.x) * 2.5 * a.dt, (post.y - e.y) * 2.5 * a.dt, e.r);
      if (!g.yard.spar) return;
      if (e.state === 'hunt' && e.wait <= 0) a.windup();
      else if (e.state === 'windup' && e.t <= 0) { foeShot(g, e, a.toPlayer, 'straw', k.shotSpeed); e.state = 'hunt'; e.wait = k.wait + random(g) * 2; }
    },

    kilnback(g, e, k, a) {
      if (e.state === 'hunt') {
        a.turn(k.turn);
        if (a.d > 34) a.go(k.speed);
        if (a.d < 125 && e.wait <= 0 && Math.abs(angleDiff(a.toPlayer, e.face)) < 0.3) a.windup();
      } else if (e.state === 'windup') {
        if (e.t > 0.22) a.turn(k.turn * 1.4);
        if (e.t <= 0) { e.state = 'charge'; e.t = k.chargeTime; e.trail = 0; if (knows(e, 'cinder')) useMove(g, e, 'cinder'); emit(g, 'charge', { x: e.x, y: e.y }); }
      } else if (e.state === 'charge') {
        const bump = a.go(k.chargeSpeed);
        if (knows(e, 'cinder') && (e.trail -= a.dt) <= 0) { e.trail = 0.09; g.fires.push({ x: e.x - Math.cos(e.face) * 14, y: e.y - Math.sin(e.face) * 14 + 4, r: 7, life: 2, dmg: e.dmg * 0.3 }); }
        if (a.d < e.r + 6 && hurtPlayer(g, e.dmg, e.face, e)) { e.state = 'rest'; e.t = k.rest; }
        else if (bump) { stun(e, k.stun); emit(g, 'slam', { x: e.x, y: e.y }); }
        else if (e.t <= 0) {
          e.turned = !e.turned && knows(e, 'recharge');
          if (e.turned) { useMove(g, e, 'recharge'); e.face = a.toPlayer; a.windup(); }
          else {
            e.state = 'rest'; e.t = k.rest;
            if (knows(e, 'erupt')) { useMove(g, e, 'erupt'); e.t = k.rest + 0.5; emit(g, 'erupt', { x: e.x, y: e.y }); for (let i = 0, w = random(g) * 6.28; i < 4; i++) zone(g, e.x + Math.cos(w + i * 1.57) * 40, e.y + Math.sin(w + i * 1.57) * 40, 17, 0.75 + i * 0.08, e.dmg * 0.5, 'lava', e); }
          }
        }
      }
    },

    // Keeps its distance and throws embers. Snuffed ones can only run.
    wickling(g, e, k, a) {
      if (e.soaked > 0) snuff(g, e);
      if (e.state === 'hunt') {
        e.face = a.toPlayer;
        const out = e.snuff > 0;
        if (!a.sees && !out) { a.go(k.speed); return; }
        // A hop to somewhere it can still see you from
        if (!out && a.d < 40 && knows(e, 'vanish') && g.time > (e.hop || 0)) {
          const from = { x: e.x, y: e.y }, w = random(g) * 6.28;
          for (let i = 0; i < 10; i++) {
            const to = { x: g.player.x + Math.cos(w + i * 0.63) * 100, y: g.player.y + Math.sin(w + i * 0.63) * 100 };
            if (blocked(to.x, to.y, e.r) || HAZARD.lava(g, to.x, to.y) || inWater(g, to.x, to.y) || !canSee(to, g.player)) continue;
            Object.assign(e, to); e.hop = g.time + 7; e.wait = Math.max(e.wait, 0.7);
            useMove(g, e, 'vanish'); emit(g, 'puff', from); emit(g, 'puff', to);
            g.fires.push({ ...from, r: 10, life: 1.6, dmg: e.dmg * 0.4 });
            return;
          }
        }
        if (a.d < k.near || (out && a.d < k.far)) { if (a.go(k.speed, a.toPlayer + Math.PI)) a.go(k.speed, a.toPlayer + e.side * 1.7); }
        else if (a.d > k.far && !out) a.go(k.speed);
        else if (a.go(k.speed * 0.5, a.toPlayer + e.side * 1.57)) e.side *= -1;
        if (!out && a.d < 170 && e.wait <= 0) a.windup();
      } else if (e.state === 'windup') {
        e.face = a.toPlayer;
        if (e.snuff > 0) { e.state = 'hunt'; e.wait = 1; }
        else if (e.t <= 0) {
          if (knows(e, 'lantern') && random(g) < 0.4) { useMove(g, e, 'lantern'); zone(g, g.player.x, g.player.y, 24, 0.9, e.dmg, 'fire', e); }
          else {
            const flare = knows(e, 'flare') && random(g) < 0.5;
            if (flare) useMove(g, e, 'flare');
            for (const off of e.monarch || flare ? [-0.35, 0, 0.35] : [0]) foeShot(g, e, a.toPlayer + off, 'ember', k.shotSpeed * e.pace);
          }
          emit(g, 'spit', {});
          e.state = 'hunt'; e.wait = k.wait * (0.8 + random(g) * 0.5);
        }
      }
    },

    mossmother(g, e, k, a) {
      if ((e.pulse -= a.dt) <= 0) {
        e.pulse = k.healEvery;
        const hurt = g.enemies.filter(o => o !== e && o.hp > 0 && o.hp < o.maxHp && dist(o, e) < k.healRange);
        if (hurt.length && e.chilled <= 0) { hurt.forEach(o => heal(o, k.heal)); emit(g, 'mend', { x: e.x, y: e.y, r: k.healRange }); }
      }
      if (e.state === 'hunt') {
        e.face = a.toPlayer;
        if (a.d > 26) a.go(k.speed);
        if (a.d < k.slam && e.wait <= 0) { a.windup(); zone(g, e.x, e.y + 4, k.slam * e.size, e.t, e.dmg, 'slam', e); e.lob = false; }
        else if (knows(e, 'spores') && a.d > 60 && a.d < 170 && e.wait <= 0) {
          a.windup(); e.lob = true; useMove(g, e, 'spores');
          for (let i = 0; i < 3; i++) { const w = random(g) * 6.28, far = i ? 34 : 0; zone(g, g.player.x + Math.cos(w) * far, g.player.y + Math.sin(w) * far, 19, 1 + i * 0.15, e.dmg * 0.55, 'spore', e); }
        }
      } else if (e.state === 'windup' && e.t <= 0) {
        e.state = 'rest'; e.t = k.rest; e.wait = 1.5;
        // The ground opens in a line towards you, one crack after another.
        if (!e.lob && knows(e, 'fissure')) { useMove(g, e, 'fissure'); for (let i = 0; i < 4; i++) { const far = k.slam * e.size + 10 + i * 21; zone(g, e.x + Math.cos(a.toPlayer) * far, e.y + 4 + Math.sin(a.toPlayer) * far, 13, 0.35 + i * 0.13, e.dmg * 0.45, 'fissure', e); } }
        if (!e.lob && knows(e, 'ripple')) { useMove(g, e, 'ripple'); e.t = 1.3; zone(g, e.x, e.y + 4, k.slam * e.size * 1.5, 0.9, e.dmg * 0.6, 'ripple', e); }
      }
    },

    magpie(g, e, k, a) {
      if (e.state === 'hunt') {
        a.turn(5);
        if (a.d > 24) a.go(k.speed);
        const swoop = knows(e, 'swoop') && a.d > 70 && a.d < 150 && !e.caught && random(g) < 0.5, darts = knows(e, 'darts') && a.d > 55 && a.d < 150;
        if (e.wait <= 0 && (a.d < k.reach || (e.caught && a.d < 160) || swoop || darts)) {
          a.windup();
          e.punch = a.d < k.reach;
          e.leap = null;
          if (!e.punch && swoop) {
            useMove(g, e, 'swoop');
            e.t = 0.75; e.leap = { vx: (g.player.x - e.x) / 0.75, vy: (g.player.y - e.y) / 0.75 };
            zone(g, g.player.x, g.player.y, 24 * e.size, 0.75, e.dmg, 'swoop', e);
          } else if (!e.punch && !e.caught) useMove(g, e, 'darts');
          if (e.punch) zone(g, e.x + Math.cos(e.face) * 20, e.y + Math.sin(e.face) * 20, 20 * e.size, e.t, e.dmg, 'punch', e);
        }
      } else if (e.state === 'windup' && e.leap && e.t > 0) move(e, e.leap.vx * a.dt, e.leap.vy * a.dt, e.r);
      else if (e.state === 'windup' && e.t <= 0) {
        if (!e.punch && !e.leap && !e.caught) {
          for (const off of [-0.3, 0, 0.3]) foeShot(g, e, a.toPlayer + off, 'dart', k.throwSpeed * 0.8);
          emit(g, 'shoot', { x: e.x, y: e.y, foe: true });
          e.wait = 2;
        } else if (!e.punch && !e.leap) {
          for (let i = 0; i < e.caught; i++) foeShot(g, e, a.toPlayer + (i - (e.caught - 1) / 2) * 0.22, 'arrow', k.throwSpeed);
          e.caught = 0;
          emit(g, 'shoot', { x: e.x, y: e.y, foe: true });
        }
        if (e.leap && knows(e, 'whirl')) { useMove(g, e, 'whirl'); emit(g, 'shoot', { x: e.x, y: e.y, foe: true }); for (let i = 0; i < 8; i++) foeShot(g, e, i * 0.785, 'dart', k.throwSpeed * 0.6); }
        e.state = 'rest'; e.t = k.rest;
      }
    },

    // stepEnemy freezes it whenever the player is still, so this only runs while they move.
    stillwight(g, e, k, a) {
      if (e.state === 'hunt') {
        e.face = a.toPlayer;
        if (a.d > 18) a.go(k.speed * (g.player.dash > 0 && knows(e, 'lurch') ? 2 : 1));
        if (a.d < k.reach && e.wait <= 0) { a.windup(); zone(g, e.x + Math.cos(e.face) * 16, e.y + Math.sin(e.face) * 16, 21 * e.size, e.t, e.dmg, 'grasp', e); }
      } else if (e.state === 'windup' && e.t <= 0) {
        e.state = 'rest'; e.t = k.rest;
        if (knows(e, 'icepath')) { useMove(g, e, 'icepath'); for (let i = 0; i < 3; i++) { const far = 38 + i * 20; zone(g, e.x + Math.cos(e.face) * far, e.y + Math.sin(e.face) * far, 12, 0.3 + i * 0.15, e.dmg * 0.5, 'ice', e); } }
      }
    },

    tollkeeper(g, e, k, a) {
      e.face = a.toPlayer;
      if (e.state === 'hunt') {
        if (!a.sees) { a.go(k.speed); return; }
        if (a.d < k.near) { if (a.go(k.speed, a.toPlayer + Math.PI)) a.go(k.speed, a.toPlayer + e.side * 1.7); }
        else if (a.d > k.far) a.go(k.speed);
        else if (a.go(k.speed * 0.4, a.toPlayer + e.side * 1.57)) e.side *= -1;
        if (a.d < 160 && e.wait <= 0) { a.windup(); e.coins = knows(e, 'double') ? 2 : 1; }
      } else if (e.state === 'windup' && e.t <= 0) {
        if (e.coins === 2 && knows(e, 'shower') && random(g) < 0.4) {
          useMove(g, e, 'shower'); emit(g, 'spit', {});
          for (let i = 0; i < 4; i++) { const w = random(g) * 6.28, far = i ? 36 : 0; zone(g, g.player.x + Math.cos(w) * far, g.player.y + Math.sin(w) * far, 13, 0.85 + i * 0.14, e.dmg * 0.7, 'coins', e); }
          e.state = 'hunt'; e.wait = k.wait * 1.2;
          return;
        }
        foeShot(g, e, a.toPlayer, 'coin', k.shotSpeed * e.pace);
        emit(g, 'spit', {});
        if (--e.coins > 0) { useMove(g, e, 'double'); e.t = 0.25; }
        else { e.state = 'hunt'; e.wait = k.wait * (0.8 + random(g) * 0.5); }
      }
    }
  };

  Object.assign(BRAIN, {
    // Keeps what it heard in a list and plays each attack back after the delay
    echolisk(g, e, k, a) {
      e.echoes ||= [];
      if (g.player.swungAt !== e.last) {
        e.last = g.player.swungAt;
        if (a.d < 190 && g.time - e.last < 0.1 && e.echoes.length < 2) {
          const far = !!Items.type(held(g)).ammo;
          for (let i = knows(e, 'chorus') ? 1 : 0; i >= 0; i--) e.echoes.push({ t: k.delay + i * 0.45, far, again: i > 0 });
        }
      }
      for (const o of e.echoes) o.t -= a.dt;
      const now = e.echoes.find(o => o.t <= 0);
      if (e.state === 'hunt') {
        e.face = a.toPlayer;
        if (now) {
          e.echoes.splice(e.echoes.indexOf(now), 1);
          if (now.again) useMove(g, e, 'chorus');
          a.windup(); e.far = now.far;
          emit(g, 'echo', { x: e.x, y: e.y });
          if (!e.far) { const m = Math.min(a.d, k.reach); zone(g, e.x + Math.cos(a.toPlayer) * m, e.y + Math.sin(a.toPlayer) * m, 24 * e.size, e.t, e.dmg, 'echo', e); }
        }
        else if (a.d < k.near) { if (a.go(k.speed, a.toPlayer + Math.PI)) a.go(k.speed, a.toPlayer + e.side * 1.7); }
        else if (a.d > k.far) a.go(k.speed);
        else if (a.go(k.speed * 0.5, a.toPlayer + e.side * 1.57)) e.side *= -1;
      } else if (e.state === 'windup' && e.t <= 0) {
        if (e.far && knows(e, 'feedback')) useMove(g, e, 'feedback');
        if (e.far) for (const off of knows(e, 'feedback') ? [-0.3, 0, 0.3] : [0]) foeShot(g, e, a.toPlayer + off, 'note', k.shotSpeed * e.pace);
        if (!e.far && knows(e, 'boom')) { useMove(g, e, 'boom'); g.waves.push({ x: e.x, y: e.y, r: 14, speed: 105, dmg: e.dmg * 0.6, most: 120, col: '#ffb469' }); }
        e.state = 'rest'; e.t = k.rest;
      }
    },

    // Flies over everything. It can only be hit by swings while it is on the ground.
    skywyrm(g, e, k, a) {
      const fly = (angle, v) => { e.x = Math.max(40, Math.min(COLS * T - 40, e.x + Math.cos(angle) * v * a.dt)); e.y = Math.max(40, Math.min(ROWS * T - 40, e.y + Math.sin(angle) * v * a.dt)); e.walk += v * a.dt; };
      if (e.state === 'hunt') {
        if (!e.air) { e.air = true; e.tire = 0; e.passes = knows(e, 'circle') ? 2 : 1; }
        const goal = { x: g.player.x - Math.cos(a.toPlayer + e.side * 0.5) * k.orbit, y: g.player.y - Math.sin(a.toPlayer + e.side * 0.5) * k.orbit };
        fly(Math.atan2(goal.y - e.y, goal.x - e.x), Math.min((a.d > 125 ? k.speed : k.circling) * e.pace, dist(goal, e) * 3));
        e.face = a.toPlayer;
        if (e.wait <= 0 && a.d < 135) {
          if (knows(e, 'gale') && random(g) < 0.35) { useMove(g, e, 'gale'); for (const off of [-0.35, 0, 0.35]) foeShot(g, e, a.toPlayer + off, 'dart', k.shotSpeed); e.wait = 1.6; return; }
          a.windup(); e.to = { x: g.player.x, y: g.player.y };
          zone(g, e.to.x, e.to.y, 25 * e.size, e.t + k.dive, e.dmg, 'dive', e);
        }
      } else if (e.state === 'windup') {
        if (e.t <= 0 && e.t > -k.dive) fly(Math.atan2(e.to.y - e.y, e.to.x - e.x), dist(e, e.to) / Math.max(0.03, k.dive + e.t));
        else if (e.t <= -k.dive) {
          // A gap is no place to land.
          if (--e.passes > 0 || blocked(e.x, e.y, 4)) { if (e.passes > 0) useMove(g, e, 'circle'); e.state = 'hunt'; e.wait = 0.5; }
          else {
            e.air = false; e.state = 'rest'; e.t = k.rest;
            if (knows(e, 'thunder')) { useMove(g, e, 'thunder'); for (let i = 0, w = random(g) * 6.28; i < 3; i++) zone(g, e.x + Math.cos(w + i * 2.09) * 48, e.y + Math.sin(w + i * 2.09) * 48, 18, 0.6 + i * 0.15, e.dmg * 0.6, 'bolt', e); }
          }
        }
      }
    },

    // Splits into clones that fight like it does. Only the real one has health, loot and a shadow.
    parallax(g, e, k, a) {
      const others = clonesOf(g, e.clone || e.id);
      e.slip = Math.max(0, (e.slip || 0) - a.dt);
      e.face = a.toPlayer;
      if (!e.clone && !others.length) e.split = (e.split ?? 0.6) - a.dt;
      if (e.state === 'hunt') {
        if (!a.sees) { a.go(k.speed); return; }
        if (!e.clone && e.split <= 0 && a.d < 190) { e.splitting = true; e.state = 'windup'; e.t = k.split; emit(g, 'windup', { x: e.x, y: e.y }); return; }
        if (a.d < k.near) { if (a.go(k.speed, a.toPlayer + Math.PI)) a.go(k.speed, a.toPlayer + e.side * 1.7); }
        else if (a.d > k.far) a.go(k.speed);
        else if (a.go(k.speed * 0.5, a.toPlayer + e.side * 1.57)) e.side *= -1;
        if (a.d < 165 && e.wait <= 0) a.windup();
      } else if (e.state === 'windup' && e.t <= 0) {
        e.state = 'hunt'; e.wait = k.wait * (0.8 + random(g) * 0.5);
        if (e.splitting) { e.splitting = false; e.split = k.again; split(g, e); return; }
        // One shard each while there are clones about, so counting shards doesn't give it away
        for (const off of others.length ? [0] : [-0.22, 0.22]) foeShot(g, e, a.toPlayer + off, 'shard', k.shotSpeed * e.pace);
        emit(g, 'spit', {});
      }
    },

    // Three phases, each with its own attacks. He leaps across the hall, so nowhere is safe for long.
    odrun(g, e, k, a) {
      const b = DATA.bosses.odrun, p = g.player, share = e.hp / e.maxHp, phase = share < 0.33 ? 2 : share < 0.66 ? 1 : 0;
      const when = (t, run) => later(g, t, () => { if (e.hp > 0 && e.state !== 'stunned') run(); });
      if (phase > e.phase) { e.phase = phase; e.turn = 0; emit(g, 'speak', { x: e.x, y: e.y, text: b.lines[phase - 1] }); for (let i = 0; i < 4; i++) dropRock(g, 140 + random(g) * 360, 170 + random(g) * 170, 1 + i * 0.15); }
      if (phase === 2 && (e.drip -= a.dt) <= 0) { e.drip = 1.9; dropRock(g, p.x + (random(g) - 0.5) * 60, p.y + (random(g) - 0.5) * 60, 1); }
      const fist = (x, y, t) => zone(g, x, y, 28, t, e.dmg, 'fist', e);
      const wave = () => { g.waves.push({ x: e.x, y: e.y, r: 20, speed: 135, dmg: e.dmg }); emit(g, 'tremor', { x: e.x, y: e.y }); };
      if (e.act === 'leap' && e.state !== 'windup') { e.act = null; e.away = false; }
      if (e.act === 'leap') {
        // Up out of reach, and down where the red ring is
        e.away = e.t < 0.9 && e.t > 0;
        if (e.t <= 0) { e.act = null; e.away = false; e.x = e.sx; e.y = e.sy; e.state = 'hunt'; e.wait = 1.3; g.waves.push({ x: e.x, y: e.y, r: 40, speed: 130, dmg: e.dmg * 0.7, most: 190 + phase * 60 }); g.rocks = g.rocks.filter(o => dist(o, e) > 40); }
        return;
      }
      if (e.state === 'windup') { if (e.t <= 0) { wave(); if (phase === 2) when(0.75, wave); e.state = 'hunt'; e.wait = 1.8; } return; }
      if (e.state !== 'hunt' || e.wait > 0) return;
      const what = Bosses.pick(e, [['slam', 'fall', 'tremor', 'leap'], ['slams', 'fall', 'sweep', 'tremor', 'leap', 'split'], ['slams', 'tremor', 'sweep', 'fall', 'leap', 'split']][phase], () => random(g));
      e.wait = Bosses.rest([1.9, 1.6, 1.25][phase], e, () => random(g)); e.armed = 0.9;
      if (what === 'slam') { fist(p.x, p.y, 0.85); when(0.5, () => fist(p.x, p.y, 0.8)); }
      if (what === 'slams') for (let i = 0; i < 4; i++) when(i * 0.45, () => { e.armed = 0.6; fist(p.x, p.y, 0.75); });
      if (what === 'fall') for (let i = 0; i < 5; i++) dropRock(g, i ? p.x + (random(g) - 0.5) * 170 : p.x, i ? p.y + (random(g) - 0.5) * 120 : p.y, 1 + i * 0.13);
      if (what === 'sweep') { const way = random(g) < 0.5 ? 1 : -1, d = Math.max(60, a.d); for (let i = 0; i < 7; i++) { const w = a.toPlayer + way * (i - 3) * 0.32; fist(e.x + Math.cos(w) * d, e.y + Math.sin(w) * d, 0.7 + i * 0.1); } }
      if (what === 'tremor') { a.windup(); }
      if (what === 'leap') { a.windup(); e.t = 1.3; e.act = 'leap'; [e.sx, e.sy] = Bosses.inHall(p.x, p.y, 26); zone(g, e.sx, e.sy, 50, 1.3, e.dmg * 1.2, 'fist', e); }
      // The floor splits along lines that run right across the hall
      if (what === 'split') for (let j = -1 - (phase > 1); j <= 1 + (phase > 1); j++) for (let i = 0; i < 14; i++) { const w = a.toPlayer + j * 0.42, d = 46 + i * 27, x = e.x + Math.cos(w) * d, y = e.y + Math.sin(w) * d; if (Bosses.inside(x, y)) zone(g, x, y, 15, 0.75 + i * 0.06, e.dmg * 0.85, 'fissure', e); }
    }
  });
  Object.assign(BRAIN, Foes({ zone, foeShot, useMove, emit, move, blocked, random, dist, angleDiff, knows, hurtPlayer, tile, poison }));
  // Something a boss calls up in the middle of its fight
  function summon(g, kind, x, y, boss, share) {
    spawn(g, { kind, tier: 0 });
    const e = g.enemies.at(-1), hp = Math.round(mob(e).hp * share * DATA.waves.health(boss.level) * lighter(g, boss.level));
    Object.assign(e, { x, y, level: boss.level, hp, maxHp: hp, dmg: mob(e).damage * DATA.waves.damage(boss.level) * 0.8, minion: true });
    g.young = [];
  }
  Object.assign(BRAIN, Bosses({ zone, foeShot, emit, random, dist, angleDiff, hurtPlayer, later, ignite, dropRock, summon, useMove }));
  const clonesOf = (g, id) => g.enemies.filter(o => o.clone === id && o.hp > 0);
  // Everyone ends up in a new place round the player, the real one included, so watching it closely doesn't help.
  function split(g, e) {
    const k = mob(e), n = k.clones + (e.level >= k.more ? 1 : 0), p = g.player, turn = random(g) * 6.28, spots = [];
    for (let i = 0; i <= n; i++) {
      const near = [[0, 1], [0.35, 1], [-0.35, 1], [0, 0.7], [0.35, 0.7], [-0.35, 0.7]].map(([a, far]) => ({ x: p.x + Math.cos(turn + i / (n + 1) * 6.28 + a) * k.around * far, y: p.y + Math.sin(turn + i / (n + 1) * 6.28 + a) * k.around * far * 0.85 }));
      const free = near.find(s => !blocked(s.x, s.y, e.r) && tile(s.x, s.y) !== '!' && canSee(s, p));
      if (free) spots.push(free);
    }
    useMove(g, e, 'mirage'); emit(g, 'vanish', { x: e.x, y: e.y });
    if (spots.length < 2) return;
    const own = Math.floor(random(g) * spots.length);
    spots.forEach((s, i) => {
      emit(g, 'vanish', s);
      if (i === own) { Object.assign(e, s); return; }
      g.enemies.push({ ...e, ...s, id: g.nextId++, clone: e.id, minion: true, trait: null, dmg: e.dmg / 2, side: random(g) < 0.5 ? -1 : 1, wait: 0.7 + random(g) * 1.6, dots: {}, stolen: 0, vx: 0, vy: 0, flash: 0, soaked: 0, chilled: 0, tangled: 0, withered: 0, burning: 0, poisoned: 0, linked: 0, fused: 0 });
    });
    e.wait = 0.7 + random(g) * 1.6;
  }
  // Any hit breaks a clone. Older foxes fill theirs with glass.
  function shatterClone(g, e, struck) {
    if (e.hp <= 0) return;
    e.hp = 0; g.enemies = g.enemies.filter(o => o !== e);
    emit(g, 'glassbreak', { x: e.x, y: e.y });
    if (!struck || !knows(e, 'burst')) return;
    useMove(g, e, 'burst');
    // The pieces hang for a moment, so the swing that broke it can't sweep them up as well.
    later(g, 0.35, () => { for (let i = 0, w = random(g) * 6.28; i < 4; i++) foeShot(g, e, w + i * 1.57, 'shard', mob(e).shotSpeed * 0.7); });
  }
  function swapClone(g, e) {
    const all = clonesOf(g, e.id), o = all[Math.floor(random(g) * all.length)];
    if (!o) return;
    e.slip = 2;
    [e.x, e.y, o.x, o.y] = [o.x, o.y, e.x, e.y];
    useMove(g, e, 'refract'); emit(g, 'vanish', { x: e.x, y: e.y }); emit(g, 'vanish', { x: o.x, y: o.y });
  }

  // A coin that lands takes stamina and mana as well as health.
  function steal(g, e) {
    const p = g.player, k = mob(e), took = Math.min(p.mana, k.mana);
    p.mana -= took;
    p.stamina = Math.max(0, p.stamina - k.stamina);
    e.stolen += took;
    if (knows(e, 'interest') && e.hp > 0) { heal(e, k.heal); useMove(g, e, 'interest'); }
    emit(g, 'stolen', { x: p.x, y: p.y });
  }

  // Whether something as wide as an ember could fly from one to the other without clipping a wall
  function canSee(a, b) {
    const d = dist(a, b), n = Math.ceil(d / 4), ox = -(b.y - a.y) / d * 3, oy = (b.x - a.x) / d * 3;
    for (let i = 1; i < n; i++) for (const side of [-1, 1]) if (tile(a.x + (b.x - a.x) * i / n + ox * side, a.y + (b.y - a.y) * i / n + oy * side) === '#') return false;
    return true;
  }
  const inWater = (g, x, y) => tile(x, y) === '~' || g.puddles.some(o => Math.hypot(o.x - x, o.y - y) < 20);
  const HAZARD = { lava: (g, x, y) => tile(x, y) === '!', water: inWater, moss: (g, x, y) => g.moss.some(m => Math.hypot(m.x - x, m.y - y) < m.r + 4) };
  const TURNS = [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2, -2, 2.7, -2.7];

  // Looks a few steps ahead in every direction and takes the best one near where the mob wants to go.
  // Walls count for everyone, and each species lists what else it avoids.
  function steer(g, e, angle) {
    if (e.wayWait > 0 && e.wanted !== undefined && Math.abs(angleDiff(angle, e.wanted)) < 0.4) return e.way;
    const avoids = [...(mob(e).avoids || []), ...(FIREPROOF.has(e.kind) ? [] : ['lava'])], shy = mob(e).near, p = g.player;
    let best = angle, low = Infinity;
    for (const turn of TURNS) {
      const a = angle + turn * e.side, c = Math.cos(a), n = Math.sin(a);
      let cost = Math.abs(turn) + (e.way !== undefined ? Math.abs(angleDiff(a, e.way)) * 0.25 : 0);
      if (blocked(e.x + c * 8, e.y + n * 8, e.r)) cost += 6;
      if (blocked(e.x + c * 20, e.y + n * 20, e.r)) cost += 2.5;
      for (const h of avoids) for (const far of [10, 22, 36]) if (HAZARD[h](g, e.x + c * far, e.y + n * far)) cost += 60 / far;
      if (shy && Math.hypot(e.x + c * 25 - p.x, e.y + n * 25 - p.y) < shy * 0.6) cost += 2;
      if (cost < low) { low = cost; best = a; }
    }
    e.way = best; e.wanted = angle; e.wayWait = 0.12;
    return best;
  }

  function stepEnemy(g, e, dt) {
    const k = mob(e), p = g.player, m = trait(e), toPlayer = Math.atan2(p.y - e.y, p.x - e.x), d = dist(e, p);
    const pace = e.pace * (m.speed || 1) * (e.chilled > 0 && e.kind !== 'stillwight' ? 0.55 : 1) * (e.tangled > 0 ? 0.65 : 1);
    const act = {
      dt, d, toPlayer, sees: canSee(e, p),
      turn(rate) { const a = angleDiff(toPlayer, e.face); e.face += Math.sign(a) * Math.min(Math.abs(a), rate * pace * dt); },
      go(speed, angle = e.face) {
        const v = speed * pace * dt;
        e.walk += v;
        const way = e.state === 'hunt' ? steer(g, e, angle) : angle;
        return move(e, Math.cos(way) * v, Math.sin(way) * v, e.r);
      },
      windup() { e.state = 'windup'; e.t = k.windup * (m.windup || 1); emit(g, 'windup', { x: e.x, y: e.y }); }
    };
    if (e.clone) {
      const real = g.enemies.find(o => o.id === e.clone && o.hp > 0);
      if (!real || real.state === 'stunned') { shatterClone(g, e); return; }
      e.hp = real.hp;
    }
    e.still = e.kind === 'stillwight' && e.state !== 'emerge' && e.state !== 'stunned' && p.dead <= 0 && !p.moving && p.dash <= 0 && !p.swing;
    if (!e.still) { e.t -= dt; e.wait -= dt; }
    e.flash -= dt;
    e.braced = Math.max(0, (e.braced || 0) - dt);
    if (burns(e, dt) && e.dots.burning) {
      emit(g, 'sizzle', { x: e.x, y: e.y });
      hurtEnemy(g, e, e.dots.burning.power, 'burning', e.dots.burning.item);
      if (e.hp <= 0) return;
    }
    for (const s of ['withered', 'poisoned']) e[s] = Math.max(0, e[s] - dt);
    e.wayWait = (e.wayWait || 0) - dt;
    if ((e.dotTick -= dt) <= 0) {
      e.dotTick = 0.5;
      if (e.poisoned > 0 && e.dots.poisoned) hurtEnemy(g, e, e.dots.poisoned.power / 2, 'poisoned', e.dots.poisoned.item);
      if (e.hp <= 0) return;
    }
    // Only a few mobs attack at once. The rest hold back and wait for a turn.
    if (e.state === 'hunt' && e.wait <= 0 && !e.monarch && !e.clone && g.enemies.filter(o => o !== e && !o.clone && (o.state === 'windup' || o.state === 'charge')).length >= DATA.waves.attackers(e.level) + team(g).length - 1) e.wait = 0.3;
    e.chilled = Math.max(0, e.chilled - dt);
    e.snuff = Math.max(0, e.snuff - dt);
    e.fused = Math.max(0, (e.fused || 0) - dt);
    e.linked = Math.max(0, (e.linked || 0) - dt);
    e.soaked = g.puddles.some(o => dist(o, e) < 18) || tile(e.x, e.y) === '~' ? 3 : Math.max(0, e.soaked - dt);

    if (e.soaked > 0) e.burning = 0;
    if (e.still) { /* Waits for the player to move */ }
    else if (e.state === 'emerge') { if (e.t <= 0) e.state = 'hunt'; }
    else if (e.state === 'rest' || e.state === 'stunned') { if (e.t <= 0) { e.state = 'hunt'; e.wait = 0.6 + random(g); } }
    else if (e.runner) { e.state = 'hunt'; runOff(g, e, dt); }
    else if (p.dead > 0) { e.state = 'hunt'; act.go(k.speed * 0.4); }
    else BRAIN[e.kind](g, e, k, act);

    if (e.trait === 'mending' && e.state !== 'emerge') {
      heal(e, m.self * dt);
      for (const o of g.enemies) if (o !== e && o.hp > 0 && dist(o, e) < m.range) heal(o, m.others * dt);
    }
    if (e.trait === 'stormcalled' && e.state !== 'stunned' && p.dead <= 0 && (e.cast -= dt) <= 0) {
      e.cast = m.every;
      zone(g, p.x + p.vx * 0.1, p.y, m.radius, 0.85, m.damage * DATA.tiers[e.tier].damage * DATA.waves.damage(e.level), 'bolt', e);
    }

    e.armed = Math.max(0, (e.armed || 0) - dt);
    if (e.rouse > 0) e.rouse -= dt;
    if (e.boss || e.air) { e.vx = e.vy = 0; }
    if (e.kind === 'jelly') { e.vx *= 0.5; e.vy *= 0.5; }
    move(e, e.vx * dt, e.vy * dt, e.r);
    e.vx *= Math.exp(-8 * dt); e.vy *= Math.exp(-8 * dt);
    if (!e.boss && !e.air) for (const o of g.enemies) if (o !== e) {
      const gap = dist(e, o);
      if (gap < e.r + o.r + 2 && gap > 0) move(e, (e.x - o.x) / gap * 40 * dt, (e.y - o.y) / gap * 40 * dt, e.r);
    }
  }

  // Blows already on their way when the attacker is stopped
  const AIMED = new Set(['bolt', 'fire', 'spore', 'ripple', 'rock', 'fist', 'sky', 'fissure', 'lava', 'ice', 'coins', 'bomb', 'star', 'dragon', 'palm', 'claw', 'poke', 'thorn', 'snare', 'hour', 'chrono']);

  function stepDanger(g, dt) {
    for (const f of g.foeShots) {
      const t = dt * pace(g, f);
      f.x += Math.cos(f.angle) * f.speed * t;
      f.y += Math.sin(f.angle) * f.speed * t;
      f.life -= t;
      for (const m of team(g)) for (const s of m.spells) if (s.kind === 'decoy' && dist(s, f) < 9) { f.life = 0; tear(m, s); }
      if (tile(f.x, f.y) === '#' || inRock(f.x, f.y, 1)) f.life = 0;
      for (const m of team(g)) {
        const p = m.player;
        const cover = f.life > 0 && dist(f, p) < 13 && blocking(m, Math.atan2(f.y - p.y, f.x - p.x)), cost = cover && !bonus(held(m), 'freeBlock') ? cover.stamina : 0;
        if (cover && p.stamina >= cost) { p.stamina -= cost; f.life = 0; runTrigger(m, 'onBlock', held(m), null, { dmg: f.dmg }); emit(m, 'swat', { x: f.x, y: f.y }); }
        if (f.life <= 0 || dist(f, p) >= 8 || !hurtPlayer(m, f.dmg, f.angle, f.owner, true)) continue;
        f.life = 0;
        if (f.kind === 'coin') steal(m, f.owner);
        if (f.kind === 'petal') poison(m, f.dmg * 0.07, 3);
        if (f.kind === 'bubble') poison(m, f.dmg * 0.14);
        if (f.kind === 'ember') ignite(m, f.dmg * DATA.fire.ember);
      }
    }
    for (const z of g.zones) {
      if (z.owner.still) continue;
      // Stunning or killing the attacker cancels its blow.
      if (!AIMED.has(z.kind) && (z.owner.hp <= 0 || z.owner.state !== 'windup' && z.owner.state !== 'charge') && z.t > 0.02) { z.t = -1; continue; }
      z.t -= dt;
      if (z.t > 0) continue;
      emit(g, z.kind === 'bolt' || z.kind === 'sky' ? 'lightning' : 'slam', { x: z.x, y: z.y, r: z.r, kind: z.kind, a: z.owner.face });
      if (z.kind === 'sky' || z.kind === 'star' || z.blast) for (const e of [...g.enemies]) if (e.hp > 0 && e.state !== 'emerge' && dist(e, z) < z.r + e.r * 0.5) hurtEnemy(g, e, e.maxHp * (z.blast || (DATA.areas[g.area].strikes || DATA.areas.glass.strikes).share) * (e.monarch ? 1 / 3 : 1), 'storm', held(g));
      if (z.kind === 'rock' && team(g).every(m => dist(z, m.player) > 22) && g.rocks.length < DATA.bosses.odrun.rocks && !inRock(z.x, z.y, 10) && dist(z, z.owner) > 46 && !blocked(z.x, z.y, 8)) g.rocks.push({ x: z.x, y: z.y, r: 11, hp: 2 });
      for (const m of team(g)) for (const s of m.spells) if (s.kind === 'decoy' && dist(s, z) < z.r + 4) tear(m, s);
      if (z.kind === 'fire' || z.kind === 'lava') g.fires.push({ x: z.x, y: z.y, r: 16, life: 2, dmg: z.dmg * 0.5 });
      for (const m of team(g)) {
        const p = m.player;
        if (dist(z, p) >= z.r + 3 || !hurtPlayer(m, z.dmg, Math.atan2(p.y - z.y, p.x - z.x), z.owner)) continue;
        if (z.kind === 'grasp' && knows(z.owner, 'frostbite')) { p.slow = mob(z.owner).slow; useMove(g, z.owner, 'frostbite'); }
        if (z.kind === 'ice') p.slow = Math.max(p.slow || 0, 1);
        if (z.kind === 'coins') steal(m, z.owner);
        if (z.kind === 'thorn') poison(m, z.dmg * 0.09, 3);
        if (z.kind === 'snare') { p.slow = 2.2; p.snared = 0.9; }
        if (z.kind === 'chrono') p.slow = 3;
        if (z.kind === 'goo') poison(m, z.dmg * 0.12);
      }
      if (z.kind === 'goo') g.fires.push({ x: z.x, y: z.y, r: z.r * 0.8, life: 4, dmg: z.dmg * 0.12, goo: true });
    }
    g.foeShots = g.foeShots.filter(f => f.life > 0);
    g.zones = g.zones.filter(z => z.t > 0);
  }

  function stepYoung(g, y, dt) {
    // Some just want to cross the hall behind Odrun.
    if (y.pass) { y.face = 0; y.x += 30 * dt; y.walk += 30 * dt; y.gone = y.x > 460; return; }
    const parent = g.enemies.find(e => e.id === y.parent);
    if (!parent) y.fleeing = true;
    const goal = parent ? { x: parent.x - Math.cos(parent.face) * 24, y: parent.y - Math.sin(parent.face) * 24 } : g.rifts.reduce((a, b) => dist(b, y) < dist(a, y) ? b : a);
    if (dist(y, goal) < 5) { if (y.fleeing) y.gone = true; return; }
    y.face = Math.atan2(goal.y - y.y, goal.x - y.x);
    const v = (y.fleeing ? 100 : 60) * dt;
    y.walk += v;
    // The young ignore walls when fleeing, so none can get stuck behind a pillar.
    if (y.fleeing) { y.x += Math.cos(y.face) * v; y.y += Math.sin(y.face) * v; }
    else move(y, Math.cos(y.face) * v, Math.sin(y.face) * v, 3);
  }

  function step(g, input, dt) {
    map = maps[g.yard ? 'yard' : g.arena || g.area]; rocks = g.rocks;
    if (g.run?.over || g.event || team(g).some(m => m.run?.choose)) return;
    if (g.team) g.stop = 0;
    if (g.stop > 0) { g.stop -= dt; if (input.cast != null) g.player.wish = input; if (input.attack) { g.player.buffer = 0.16; g.player.aim = input.aim; } return; }
    // A cast pressed during a hit pause happens straight after it.
    if (g.player.wish && !g.team) { input = { ...input, cast: input.cast ?? g.player.wish.cast, castAim: input.castAim ?? g.player.wish.castAim }; g.player.wish = null; }
    g.time += dt;
    if (g.run) g.run.time += dt;
    const boss = g.enemies.find(e => e.boss);
    if (boss?.kind === 'odrun' && (boss.parade -= dt) <= 0) { boss.parade = 2.2; g.young.push({ x: DATA.hall.l + 6, y: DATA.hall.t + 10, face: 0, walk: 0, pass: true }); }
    const all = team(g);
    Items.light(g);
    if (g.team) stepFallen(g, dt);
    if (g.run?.over) return;
    all.forEach(free);
    all.forEach(m => stepPlayer(m, g.team ? input[m.seat] || IDLE : input, dt));
    stepDanger(g, dt);
    stepRocks(g, dt);
    stepGround(g, dt);
    const slow = all.some(m => m.spells.some(s => s.kind === 'hour'));
    g.enemies.forEach(e => stepEnemy(prey(g, e, dt), e, slow ? dt * pace(g, e, e.boss ? 'boss' : e.monarch ? 'monarch' : 'mob') : dt));
    g.young.forEach(y => stepYoung(g, y, dt));
    all.forEach(m => stepStorms(m, dt));
    // Timed effects can queue more, so take the ones that are due out first.
    for (const m of all) {
      const due = m.later.filter(o => (o.t -= dt) <= 0);
      m.later = m.later.filter(o => o.t > 0);
      due.forEach(o => o.run());
    }
    for (const m of all) {
      stepMoss(m, dt);
      stepMagic(m, dt);
      m.shots.forEach(s => stepShot(m, s, dt));
      for (const s of m.shots) if (s.life <= 0) endShot(m, s);
      stepPets(m, dt);
      stepFields(m, dt);
      stepSpells(m, dt);
    }
    g.puddles.forEach(o => { o.life -= dt; });
    all.forEach(m => stepDrops(m, dt));
    g.enemies = g.enemies.filter(e => e.hp > 0);
    g.young = g.young.filter(y => !y.gone);
    for (const m of all) {
      m.storms = m.storms.filter(s => s.life > 0);
      m.drops = m.drops.filter(d => !d.taken);
      m.shots = m.shots.filter(s => s.life > 0);
    }
    g.puddles = g.puddles.filter(o => o.life > 0);

    stepWave(g, dt);
  }

  function stepStorms(g, dt) {
    for (const s of g.storms) {
      s.life -= dt; s.zap -= dt;
      if (s.zap <= 0) {
        s.zap = 0.55;
        // A sapling throws thorns, where a cloud throws lightning.
        if (s.seed) {
          const foe = g.enemies.filter(o => o.hp > 0 && o.state !== 'emerge' && dist(o, s) < 110).sort((a, b) => dist(a, s) - dist(b, s))[0];
          if (foe) g.shots.push({ x: s.x, y: s.y - 6, angle: Math.atan2(foe.y - s.y + 6, foe.x - s.x), item: s.item, hit: new Set(), kind: 'splinter', col: s.col, speed: 240, life: 0.55, power: s.power, pierce: 0, bounces: 0 });
          continue;
        }
        const e = g.enemies.filter(o => o.hp > 0 && dist(o, s) < 75).sort((a, b) => dist(a, s) - dist(b, s))[0];
        if (e) strike(g, s.item, e, s.power);
      }
    }
  }
  function stepDrops(g, dt) {
    for (const d of g.drops) {
      d.t += dt;
      const p = g.player, far = dist(d, p);
      if (d.food) {
        // Left on the ground at full health, so it's there when you need it.
        if (d.t > DATA.foodDrop.life) d.taken = true;
        else if (d.t > 0.4 && far < 13 && p.dead <= 0 && p.hp < Items.maxHealth(g) - 1) {
          d.taken = true;
          p.hp = Math.min(Items.maxHealth(g), p.hp + DATA.foods[d.food].heal * (1 + Items.aid(g, 'food')) * Items.maxHealth(g) / 100);
          for (const it of Items.wearing(g)) runTrigger(g, 'onFood', it);
          p.poisoned = 0;
          emit(g, 'eat', { x: p.x, y: p.y, food: d.food });
        }
        continue;
      }
      if (d.item) {
        d.told = Math.max(0, (d.told || 0) - dt);
        if (d.t < 0.6 || far > 13) continue;
        if (Items.take(g, d.item)) { d.taken = true; emit(g, 'pickup', { x: d.x, y: d.y, item: d.item }); }
        else if (!d.told) { d.told = 3; emit(g, 'full', { x: d.x, y: d.y }); }
        continue;
      }
      if (d.t > 0.5 && far < 50 * (1 + Items.aid(g, 'magnet'))) { d.x += (p.x - d.x) / far * 130 * dt; d.y += (p.y - d.y) / far * 130 * dt; }
      if (d.t > 0.5 && far < 9) { d.taken = true; Items.gain(g, 1); emit(g, 'leaf', { x: d.x, y: d.y }); }
    }
  }

  // On to the next floor, moving to another area if it's time. The fight waits until a reward is picked.
  function nextFloor(g) {
    const was = g.area, coop = g.run.coop;
    // Nothing that was dropped for you gets left behind.
    for (const m of team(g)) for (const d of m.drops) if (d.item) { if (coop) Items.take(m, d.item); } else if (!d.food) Items.gain(m, 1);
    for (const m of team(g)) for (const item of Trial.floor(m)) emit(m, 'returned', { item, x: m.player.x, y: m.player.y });
    if (coop && g.wave >= g.run.floors) { triumph(g); return; }
    if (!coop) Items.gain(g, DATA.run.solo.clear);
    g.patience = undefined;
    g.wave++;
    g.area = Items.stage(g.wave, g).area;
    for (const m of team(g)) { if (coop !== 'gear') m.run.choose = true; if (Items.openSlots(m)) emit(m, 'slot', { count: m.slots.length }); }
    clearField(g, coop === 'gear' ? 3 : 1.5);
    if (g.area !== was || Items.stage(g.wave - 1, g).boss) { const hp = team(g).map(m => m.player.hp); renew(g); team(g).forEach((m, i) => { m.player.hp = hp[i]; }); }
    else for (const m of team(g)) m.drops = m.drops.filter(d => d.food);
    if (!coop && !Items.stage(g.wave, g).boss) welcome(g, Items.seeded(g.run.seed, g.wave + 9000));
    emit(g, 'floor', {});
  }

  // The end of a dungeon you finished together. The prize suits the gear you own, not what you found on the way.
  function triumph(g) {
    g.run.over = g.run.won = true;
    for (const m of team(g)) m.prizes = Items.prizes(m.home || m, () => random(g), g.run.floors);
    emit(g, 'triumph', {});
  }

  // A fresh start with one sword, kept apart from the main save
  // Any word works as a challenge code. The same word always gives the same run.
  const cleanCode = text => String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  function startRun(text) {
    const code = cleanCode(text) || 'IOTA';
    let seed = 2166136261;
    for (const c of code) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619) >>> 0;
    TreeMaker.install([]);
    const g = create(null, seed);
    g.run = { code, seed, lives: DATA.run.lives, time: 0, hp: 0, choose: false, fresh: 0, got: 0, taken: [], over: false };
    g.trial = 0; g.boosts = {}; g.restock = 0;
    Items.openSlots(g);
    return g;
  }

  // ---------- Training yard ----------
  // A place to try things that costs nothing and gives nothing. It is a game of its own that is never saved.
  function openYard({ type, tree, power, level = 20, look, name, custom = [] }) {
    const g = create(null, 7), item = Items.sample(2, type, level, tree, power), weapon = Items.isWeapon(item);
    const sword = Items.sample(1, 'sword', level);
    Object.assign(g, { items: weapon ? [item] : [sword, item], slots: [weapon ? 2 : 1, null, null], held: 0, custom, name, look: look || g.look, yard: { spar: !!Items.type(item).block || Items.isArmour(item), wait: [], item: 2 } });
    if (Items.isArmour(item)) g.armour[Items.type(item).part] = 2; else if (!weapon) g.slots[1] = 2;
    g.player = Object.assign(newPlayer(g), DATA.yard.start);
    DATA.yard.posts.forEach((_, i) => stand(g, i));
    g.events.length = 0;
    return g;
  }
  function stand(g, i) {
    const y = DATA.yard, post = y.posts[i], score = Math.max(...g.items.map(Items.score)), hp = Math.round(y.hp * (1 + score / 400) * (post.big ? y.big : 1));
    spawn(g, { kind: 'dummy', tier: 0 });
    Object.assign(g.enemies.at(-1), { post: i, x: post.x, y: post.y, hp, maxHp: hp, size: post.big ? 1.3 : 1, r: post.big ? 13 : 10, state: 'hunt', wait: 1 + i, dmg: DATA.mobs.dummy.damage, side: 1 });
  }
  function stepYard(g, dt) {
    const w = g.yard.wait, p = g.player;
    if (!g.yard.quiet) DATA.yard.posts.forEach((_, i) => {
      if (g.enemies.some(e => e.post === i)) w[i] = DATA.yard.back;
      else if ((w[i] -= dt) <= 0) stand(g, i);
    });
    gainMana(g, DATA.yard.mana * dt);
    if (p.hp < Items.maxHealth(g) * 0.7 && !g.drops.length && (g.yard.food = (g.yard.food || 0) - dt) <= 0) { g.yard.food = 5; g.drops.push({ x: DATA.yard.start.x, y: DATA.yard.start.y + 40, t: 0, food: Object.keys(DATA.foods)[0] }); }
  }

  function stepWave(g, dt) {
    const w = DATA.waves, p = g.player;
    if (!alive(g).length) return;
    if (g.yard) { stepYard(g, dt); return; }
    if (g.arena) {
      if (!g.won) return;
      // The way out opens where the player came in, once anything he dropped has been picked up.
      g.exit = (g.exit || 0) + dt;
      if (g.run ? g.exit < 2.5 : g.drops.some(d => d.item) && g.exit < 30 || g.exit < 2 || dist(p, DATA.bosses[g.arena].start) > 16) return;
      g.exit = 0;
      if (!g.run) { leaveArena(g); return; }
      g.arena = null; g.won = false; g.drops = [];
      nextFloor(g);
      return;
    }
    stepTwist(g, dt);
    if (Trial.waiting(g, dt)) return;
    // Once a boss is on the way, nothing else comes first.
    if (g.omen) { if ((g.spawnIn -= dt) <= 0) enterArena(g, g.omen); return; }
    openRifts(g);
    g.spawnIn -= dt;
    // Walk up to a visitor to talk. They leave when the next wave comes.
    if (g.guest && !g.queue) {
      if (dist(p, g.guest) < 17) { g.event = { id: g.guest.id, seed: g.guest.seed }; emit(g, 'event', { id: g.guest.id }); return; }
      if (g.spawnIn <= 0) g.guest = null;
    }
    if (!g.queue && g.skip && g.spawnIn <= 1) { g.skip = false; nextWave(g); return; }
    if (!g.queue) { if (g.spawnIn <= 0) { startWave(g); g.spawnIn = 0.6; } return; }
    if (g.queue.length) {
      if (g.spawnIn <= 0 && g.enemies.length < w.alive(g.wave) + Math.min(DATA.run.solo.deep.most - 6, Math.floor(Items.depth(g) / DATA.run.solo.deep.crowd)) + (twist(g).alive || 0) + (team(g).length - 1) * 2) { spawn(g, g.queue.shift()); g.spawnIn = 1.1; }
      return;
    }
    if (g.enemies.length) return;
    for (const m of team(g)) { if (m.player.dead > 0) getUp(m, 0.3); m.player.hp = Math.min(Items.maxHealth(m), m.player.hp + w.heal + Items.blessing(m, 'sap') + Items.aid(m, 'sap')); }
    emit(g, 'clear', { wave: g.wave });
    g.duel = 0; g.twist = null;
    for (const m of team(g)) if (m.lastLeaf) m.lastLeaf--;
    if (g.boon && --g.boon.waves < 1) { g.boon = null; p.hp = Math.min(Items.maxHealth(g), p.hp); }
    if (g.pact && --g.pact.left < 1) { const { prize } = g.pact; g.pact = null; const it = Events.prize(g, prize, () => random(g)); emit(g, 'pactWon', { item: it }); }
    if (g.run) { nextFloor(g); return; }
    nextWave(g);
    if (!foretell(g)) welcome(g, () => random(g));
  }
  // Decides whether a boss comes for you after this wave
  function foretell(g) {
    if (g.pact) return false;
    const due = Object.entries(DATA.bosses).filter(([, b]) => Items.mobLevel(g) >= b.omen.level).map(([id]) => id);
    if (!due.length) return false;
    const o = DATA.bosses.odrun.omen;
    g.quiet = (g.quiet || 0) + 1;
    if (random(g) > Math.min(o.most, (g.quiet - o.quiet) * o.each)) return false;
    // Whoever you haven't beaten yet is likelier to come, and never the same one twice running.
    const odds = due.map(id => id === g.lastBoss && due.length > 1 ? 0 : g.stars[DATA.bosses[id].star] ? 1 : 3), id = due[Items.roll(odds, () => random(g))];
    g.quiet = 0; g.omen = g.lastBoss = id; g.spawnIn = o.warning;
    emit(g, 'omen', { id });
    return true;
  }
  function nextWave(g) {
    g.wave++;
    const mine = g.progress[g.area], shut = Object.keys(DATA.areas).filter(a => !isOpen(g, a));
    mine.wave = g.wave;
    mine.best = Math.max(mine.best, g.wave);
    for (const a of shut) if (isOpen(g, a)) emit(g, 'opened', { area: a });
    if (Items.openSlots(g)) emit(g, 'slot', { count: g.slots.length });
    g.queue = null;
    g.spawnIn = DATA.waves.rest;
  }

  // Up to 16 letters, numbers, spaces and a few marks. Anything else is left out.
  const cleanName = text => [...String(text ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._'-]/gu, '').replace(/ +/g, ' ').trimStart()].slice(0, 16).join('');

  const toSave = g => ({
    version: 2, forms: 1, learned: g.learned, name: g.name || undefined, lastBoss: g.lastBoss, hunt: g.hunt || undefined, stars: g.stars, run: g.run || undefined, area: g.area, wave: g.wave, progress: { ...g.progress, [g.area]: { ...g.progress[g.area], wave: g.wave } }, found: [...g.found], seen: Items.listSeen(g.seen), tags: g.tags?.some(Boolean) ? g.tags : undefined, kits: Items.saveKits(g), haul: g.haul?.length ? g.haul : undefined, custom: g.custom, beaten: g.beaten, blessings: { ...g.blessings }, leaves: g.leaves, kills: g.kills, looted: g.looted, dry: g.dry, held: g.held,
    armour: Object.fromEntries(Object.entries(g.armour).filter(([, id]) => id).map(([part, id]) => [part, g.items.findIndex(i => i.id === id)])), look: g.look, calm: g.calm, met: g.met, pact: g.pact || undefined, boon: g.boon ? { id: g.boon.id, waves: g.boon.waves } : undefined, duel: g.duel || undefined, omen: g.omen || undefined, quiet: g.quiet || undefined, lastLeaf: g.lastLeaf || undefined, taught: g.taught || undefined,
    guest: g.guest ? { id: g.guest.id, seed: g.guest.seed } : undefined,
    slots: g.slots.map(id => g.items.findIndex(i => i.id === id)), items: g.items.map(({ id, ...it }) => it.instead == null ? it : { ...it, instead: g.items.findIndex(i => i.id === it.instead) }),
    ...(g.run && { trial: g.trial || 0, boosts: { ...g.boosts }, restock: g.restock || 0 })
  });

  // Whatever isn't a known look falls back to the first choice.
  const readLook = raw => Object.fromEntries(Object.entries(DATA.looks).map(([k, l]) => [k, l.options.some(o => o.id === raw?.[k]) ? raw[k] : DATA.look[k]]));

  // Rejects anything malformed. Version 1 saves had one sword and shared experience.
  const num9 = id => typeof id === 'string' && /^my\d{1,4}$/.test(id) ? +id.slice(2) : 0;
  function readSave(raw) {
    if (!raw) return null;
    const n = Items.num, b = raw.blessings || {};
    // Saves from before waves start at a wave that suits how much they have played.
    const wave = n(raw.wave, 999) || 1 + Math.min(9, Math.floor(n(raw.kills) / 10));
    const beaten = noneBeaten();
    for (const k in beaten) {
      const was = (raw.beaten || {})[k] || {};
      beaten[k] = { tiers: beaten[k].tiers.map((_, t) => n((was.tiers || [])[t])), monarchs: n(was.monarchs) };
    }
    // Saves from before areas existed carry on in Deepspine.
    const progress = noProgress();
    for (const a in progress) {
      const was = (raw.progress || {})[a] || (a === 'deepspine' ? { wave, best: raw.best } : {});
      progress[a].wave = Math.max(1, n(was.wave, 999));
      progress[a].best = Math.max(progress[a].wave, n(was.best, 999));
    }
    const area = typeof raw.area === 'string' && Object.hasOwn(DATA.areas, raw.area) && isOpen({ progress }, raw.area) ? raw.area : 'deepspine';
    // Homemade trees have to be in place before the items that use them are read.
    const custom = (Array.isArray(raw.custom) ? raw.custom : []).slice(0, TreeMaker.max).map((t, i) => TreeMaker.clean(t, num9(t && t.id) || i + 1)).filter(Boolean);
    const ids = new Set(), unique = custom.filter(t => !ids.has(t.id) && ids.add(t.id));
    TreeMaker.install(raw.run ? [] : unique);
    const found = Object.keys(DATA.types).filter(t => (Array.isArray(raw.found) && raw.found.includes(t)) || (Array.isArray(raw.items) && raw.items.some(i => i && i.type === t)));
    const stars = Object.fromEntries(Object.keys(DATA.stars).filter(s => raw.stars && raw.stars[s]).map(s => [s, true]));
    const r = raw.run && typeof raw.run === 'object' ? raw.run : null;
    const run = r && { code: cleanCode(r.code), seed: n(r.seed, 4294967295), lives: Math.min(DATA.run.lives + 1, n(r.lives)), time: Number.isFinite(r.time) ? Math.max(0, r.time) : 0, hp: n(r.hp, 2000), choose: !!r.choose, fresh: n(r.fresh, 99), got: n(r.got, DATA.run.solo.picks - 1), taken: (Array.isArray(r.taken) ? r.taken : []).filter(i => Number.isInteger(i) && i >= 0 && i < 6).slice(0, 5), chests: Object.fromEntries(Object.keys(DATA.run.chests).map(k => [k, n(r.chests?.[k], 9999)])), over: !!r.over || !n(r.lives), tampered: !!r.tampered };
    const more = { name: typeof raw.name === 'string' ? cleanName(raw.name).trim() : '', hunt: Items.huntable(raw.hunt) ? raw.hunt : '', haul: raw.run ? [] : Items.readHaul(raw.haul), stars, seen: Items.readSeen(raw.seen), tags: DATA.tags.map((_, i) => Items.cleanTag(Array.isArray(raw.tags) ? raw.tags[i] : '').trim()), look: readLook(raw.look), calm: n(raw.calm, 99), quiet: n(raw.quiet, 99), lastBoss: typeof raw.lastBoss === 'string' && Object.hasOwn(DATA.bosses, raw.lastBoss) ? raw.lastBoss : undefined, lastLeaf: n(raw.lastLeaf, 8), ...(!raw.run && typeof raw.omen === 'string' && Object.hasOwn(DATA.bosses, raw.omen) && { omen: raw.omen }), ...(raw.taught && { taught: true }), ...(!raw.run && raw.learned && typeof raw.learned === 'object' && { learned: { run: raw.learned.run === true, team: raw.learned.team === true } }), ...Events.read(raw, n), ...(run && { run }), beaten, area, wave: progress[area].wave, progress, custom: raw.run ? [] : unique, found,
      blessings: Object.fromEntries(Object.entries(DATA.blessings).map(([k, v]) => [k, n(b[k], v.max)])) };
    if (run) {
      // Runs from before trial leaves grew here bring their ordinary ones along.
      more.trial = n(raw.trial ?? raw.leaves); more.restock = n(raw.restock, 1e4);
      more.boosts = Object.fromEntries(Object.entries(DATA.trial.gifts).map(([k, v]) => [k, n(raw.boosts?.[k], Math.min(99, v.max))]).filter(([, v]) => v));
    }
    if (run) { more.wave = Math.max(1, n(raw.wave, 999)); more.area = Items.stage(more.wave).area; }
    if (raw.version === 1) {
      const sword = Items.starter(1), done = Array.isArray(raw.owned) ? Math.min(5, raw.owned.length) : 0;
      Object.assign(sword, { xp: n(raw.xp), hits: n(raw.hits), trees: [{ id: 'stormcaller', done }] });
      return { ...more, armour: {}, items: [sword], slots: Array.from({ length: Items.slotCount(more) }, (_, i) => i ? null : 1), held: 0, leaves: n(raw.leaves), kills: n(raw.kills), looted: 0, dry: 0, nextItem: 2 };
    }
    if (raw.version !== 2 || !Array.isArray(raw.items) || !Array.isArray(raw.slots)) return null;
    const items = raw.items.slice(0, Items.bagSize(more) + 11).map((it, i) => Items.readItem(!raw.forms && it?.rarity === DATA.rarities.length - 1 ? { ...it, classic: true } : it, i + 1)); // Ethereal artefacts from before there were three of each stay as they were
    const size = Items.slotCount(more);
    const slots = Array.from({ length: size }, (_, i) => { const at = raw.slots[i]; return Number.isInteger(at) && items[at] && !Items.isArmour(items[at]) && raw.slots.indexOf(at) === i ? at + 1 : null; });
    if (run) {
      // Borrowed gear remembers what it replaced.
      raw.items.slice(0, items.length).forEach((was, i) => { if (items[i] && n(was?.loan)) Object.assign(items[i], { loan: n(was.loan, DATA.trial.stay), lent: String(was.lent ?? '').slice(0, 20), instead: items[was.instead] ? was.instead + 1 : null }); });
      // Runs from an older version had seven slots from the start. What was in the ones that are closed again moves up.
      for (const at of raw.slots.slice(size)) { const to = slots.indexOf(null); if (to >= 0 && items[at] && !Items.isArmour(items[at]) && !slots.includes(at + 1)) slots[to] = at + 1; }
    }
    const armour = {};
    for (const part in DATA.parts) { const at = raw.armour?.[part]; if (Number.isInteger(at) && items[at] && Items.type(items[at]).part === part) armour[part] = at + 1; }
    const good = items.filter(Boolean);
    let nextItem = items.length + 1;
    // Artefacts from older saves become items. The two that were ready to cast go into empty slots.
    if (raw.artefacts && typeof raw.artefacts === 'object') {
      const level = Math.max(10, ...good.map(i => i.level)), ready = Array.isArray(raw.magic) ? raw.magic : [];
      for (const kind of Object.keys(DATA.types).filter(t => DATA.types[t].cls === 'artefact' && Object.hasOwn(raw.artefacts, t))) {
        const it = Items.fromOldArtefact(kind, n(raw.artefacts[kind], DATA.rarities.length - 1), level, nextItem++);
        good.push(it);
        if (!found.includes(kind)) found.push(kind);
        if (ready.includes(kind) && slots.includes(null)) slots[slots.indexOf(null)] = it.id;
      }
    }
    const weapon = id => Items.isWeapon(good.find(i => i.id === id));
    if (!good.some(Items.isWeapon)) good.push(Items.starter(nextItem++));
    if (!slots.some(weapon)) slots[Math.max(0, slots.indexOf(null))] = good.find(Items.isWeapon).id;
    const held = weapon(slots[raw.held]) ? raw.held : slots.findIndex(weapon);
    return { ...more, kits: Items.readKits(raw.kits, items), items: good, slots, armour, held, leaves: run ? 0 : n(raw.leaves), kills: n(raw.kills), looted: n(raw.looted), dry: n(raw.dry), nextItem };
  }

  // Beats a mob outright, with its usual drops
  const meet = (g, id) => { g.event = { id, seed: Math.floor(random(g) * 4294967295) }; emit(g, 'event', { id }); };
  const defeat = (g, e) => { e.finished = true; e.kind === 'mossmother' && (e.charge = 0); hurtEnemy(g, e, 1e9, 'sword', held(g)); };

  // Moves someone on the map this game is played on
  function walk(g, p, dx, dy) { map = maps[g.arena || g.area]; rocks = g.rocks; return move(p, dx, dy, DATA.player.radius); }

  return { might, nextFloor, walk, walkSpeed, inWater, freshPlayer: newPlayer, move, alive, random, cleanName, openYard, meet, cleanCode, inRock, startRun, fight, leaveArena, bossLevel, tempoMax, blocking, clearField, spawn, defeat, tierOdds, ammoMax, ammo, castCost, castWait, STATUSES, has, isOpen, knows, travel, cast, maps, T, COLS, ROWS, tile, dist, angleDiff, create, step, swap, random, warded, toSave, readSave };
})();
