// Items: rolling, skill trees, the bag, and spending leaves. No browser calls.
globalThis.Items = (() => {
  const STATS = Object.keys(DATA.stats);
  const ARTEFACT = Object.keys(DATA.artefactStats);
  const ARMOUR = Object.keys(DATA.armourStats), PARTS = Object.keys(DATA.parts);
  // Artefacts and armour roll their own four stats.
  const statsOf = typeId => ({ artefact: ARTEFACT, armour: ARMOUR })[DATA.types[typeId].cls] || STATS;
  const score = it => Math.round(10 * it.level * DATA.rarities[it.rarity].mult * (1 + shine(it.floors)));
  // How much stronger an Aura item is for having been won on a long run
  const shine = floors => floors > DATA.coop?.least ? Math.min(DATA.aura.depth.most, (floors - DATA.coop.least) * DATA.aura.depth.each) : 0;
  const type = it => DATA.types[it.type];
  const plain = it => `${DATA.rarities[it.rarity].name} ${type(it).name}`;
  const isEthereal = it => it.rarity === DATA.rarities.length - 1;
  // Which co-op set a kind of item belongs to, if any
  const setElement = typeId => DATA.sets[DATA.types[typeId].set]?.element;
  // Ethereals are named after their first skill tree.
  // Artefacts have three each, shared between their starting trees. The ones people had before that keep the one they came with.
  const formOf = it => !it.classic && DATA.forms[it.type] && DATA.powers[it.trees[0]?.id] || null;
  const label = it => { const t = DATA.trees[it.trees[0].id]; return isEthereal(it) ? formOf(it)?.ethereal || type(it).ethereal || t.ethereal || `${t.name} ${type(it).name}` : plain(it); };
  // The line of flavour on an item's card. Ethereals have their own.
  const tale = it => (isEthereal(it) && (formOf(it)?.tale || DATA.tales.ethereals[it.trees[0].id] || DATA.tales.ethereals[it.type])) || DATA.tales.items[it.type];
  const isWeapon = it => !!it && type(it).cls === 'weapon';
  const isArmour = it => !!it && type(it).cls === 'armour';
  // The boost only ethereals have. It stops working when the item is worn out, like its trees.
  // It comes from the first skill tree, so the same item can have six. Homemade trees fall back on the item's own signature.
  const powerOf = it => !type(it).aura && !it.classic && DATA.powers[it.trees[0]?.id] || (DATA.signatures[it.type] ? { ...DATA.signatures[it.type], is: it.type } : DATA.powers[type(it).trees[0]]);
  const signature = it => it && isEthereal(it) ? powerOf(it) : null;
  const sig = (it, is) => { const own = it && !worn(it) && signature(it); return own && own.is === is ? own : null; };
  // Armour only wears when you take a blow, so it needs far fewer points to last.
  const wearLimit = it => isArmour(it) ? 40 + Math.floor(it.stats.durability * 1.5) : 60 + it.stats.durability * 6;
  const worn = it => it.wear >= wearLimit(it);
  const spent = t => DATA.costs.slice(0, t.done).reduce((a, b) => a + b, 0);
  // What free upgrades go into
  const nextTree = it => it.trees.find(t => t.done < DATA.costs.length);

  // Resizes stats to a new gear score while keeping their proportions.
  function resize(it) {
    const STATS = statsOf(it.type), total = score(it), cap = Math.floor(total * DATA.statCap), was = STATS.reduce((n, k) => n + it.stats[k], 0) || 1;
    for (const k of STATS) it.stats[k] = Math.min(cap, Math.floor(it.stats[k] * total / was));
    for (let left = total - STATS.reduce((n, k) => n + it.stats[k], 0), i = 0; left > 0; i = (i + 1) % STATS.length)
      if (it.stats[STATS[i]] < cap) { it.stats[STATS[i]]++; left--; }
  }

  // Splits the gear score between the stats at random, keeping each under the cap.
  function rollStats(typeId, total, rand) {
    const STATS = statsOf(typeId), cap = Math.floor(total * DATA.statCap), weights = STATS.map(() => 0.25 + rand());
    const sum = weights.reduce((a, b) => a + b), out = weights.map(w => Math.min(cap, Math.floor(total * w / sum)));
    for (let left = total - out.reduce((a, b) => a + b), i = 0; left > 0; i = (i + 1) % out.length) if (out[i] < cap) { out[i]++; left--; }
    return Object.fromEntries(STATS.map((s, i) => [s, out[i]]));
  }

  function addTree(it, rand) {
    // Some kinds always start with a tree that nothing else has.
    const all = type(it).trees, free = (it.trees.length || !type(it).lead ? all : all.slice(0, type(it).lead)).filter(id => !it.trees.some(t => t.id === id));
    // The second tree of a set item is always the one that belongs to its set.
    const own = it.trees.length === 1 && free.find(id => DATA.trees[id].element === setElement(it.type));
    if (free.length) it.trees.push({ id: own || free[Math.floor(rand() * free.length)], done: 0 });
  }
  // A riftborn item has room for one tree more than anything else of its tier.
  const slotsOf = it => DATA.treeSlots + (it.rift ? 1 : 0), startsWith = it => DATA.rarities[it.rarity].trees + (it.rift ? 1 : 0);
  function fillSlots(it, rand) { for (let i = startsWith(it) - it.trees.length; i > 0; i--) addTree(it, rand); }

  // Quirks are only ever added, up to the number the rarity allows.
  function addQuirks(it, rand) {
    while (it.quirks.length < DATA.rarities[it.rarity].quirks) {
      const free = type(it).quirks.filter(q => !it.quirks.includes(q));
      it.quirks.push(free[Math.floor(rand() * free.length)]);
    }
  }

  function make(id, typeId, rarity, level, rand, first) {
    rarity = DATA.types[typeId].only ?? rarity; // Some things only come in one tier
    const it = { id, type: typeId, rarity, level, born: level, xp: 0, hits: 0, shots: 0, casts: 0, kills: 0, wear: 0, trees: [], quirks: [] };
    it.stats = rollStats(it.type, score(it), rand);
    if (first) it.trees.push({ id: first, done: 0 });
    fillSlots(it, rand);
    addQuirks(it, rand);
    return it;
  }

  // ---------- Riftborn items ----------
  // They only turn up in solo challenge runs, and one from each run can come home. Each has a power of its own and an extra tree that has already begun to grow.
  const riftPower = it => it?.rift && DATA.rift.powers[it.rift] || null;
  const riftPowers = typeId => Object.keys(DATA.rift.powers).filter(id => DATA.rift.powers[id].on.includes(DATA.types[typeId].cls));
  function imbue(it, rand, power) {
    const all = riftPowers(it.type);
    if (it.rift || !all.length) return it;
    it.rift = all.includes(power) ? power : all[Math.floor(rand() * all.length)];
    const n = it.trees.length;
    addTree(it, rand);
    if (it.trees[n]) it.trees[n].done = DATA.rift.grown;
    return it;
  }

  const starter = id => ({
    id, type: 'sword', rarity: 0, level: 10, born: 10, xp: 0, hits: 0, shots: 0, casts: 0, kills: 0, wear: 0,
    stats: { sharpness: 40, sturdiness: 20, durability: 20, effectiveness: 20 }, trees: [{ id: 'stormcaller', done: 0 }], quirks: []
  });

  const find = (g, id) => g.items.find(i => i.id === id);
  const held = g => find(g, g.slots[g.held]);
  // What you're wearing, and everything in use: hotbar and armour together
  const wearing = g => PARTS.map(p => find(g, g.armour[p])).filter(Boolean);
  const inUse = (g, id) => g.slots.includes(id) || PARTS.some(p => g.armour[p] === id);
  const equipped = g => [...g.slots.map(id => find(g, id)).filter(Boolean), ...wearing(g)];
  const bag = g => g.items.filter(i => !inUse(g, i.id));
  const bagSize = g => DATA.loot.bag + (g.blessings?.bag || 0) * DATA.blessings.bag.each;
  // How far this player's items can go. Bringing your own gear to co-op sets everyone to the same level, so nothing holds the loot back there.
  const topLevel = g => g.run?.coop === 'gear' ? DATA.peakLevel : Math.min(DATA.peakLevel, DATA.maxLevel + (g.blessings?.peak || 0) * DATA.blessings.peak.each);

  // How many steps of its branch each set item in use has open. Worked out once a turn by light.
  const LIT = new WeakMap();
  const opened = it => { const step = LIT.get(it); return step > 1 ? DATA.aura.branches[it.type].steps.filter(s => s.at <= step) : []; };
  function light(g) { for (const m of g.team || [g]) for (const it of m.items) if (type(it).aura) LIT.set(it, inUse(m, it.id) ? auraStep(m, type(it).set) : 0); }
  // Returns the upgrades that are switched on for a trigger. Worn items have none.
  const upgrades = (it, trigger) => !it || worn(it) ? [] :
    [...it.trees.flatMap(t => DATA.trees[t.id].ups.slice(0, t.done)), ...(signature(it)?.ups || []), ...(riftPower(it)?.ups || []), ...opened(it)].filter(u => u.trigger === trigger);
  // Bonuses add together rather than multiplying.
  const bonus = (it, key) => upgrades(it, 'passive').reduce((n, u) => n + (u.effect[key] || 0), 0);

  // Adds up a quirk's effect across everything equipped. Worn out items don't count.
  const quirk = (g, key) => equipped(g).reduce((n, it) => worn(it) ? n : it.quirks.reduce((a, q) => a + (DATA.quirks[q].effect[key] || 0), n), 0);
  // Quirks, what your armour is made for, the passive upgrades on it, and any meal or gift that hasn't run out yet
  const GIFTS = Object.fromEntries(Object.entries(DATA.blessings).filter(([, b]) => b.aid).map(([k, b]) => [b.aid, k]));
  // Gifts bought with trial leaves, which only last for one dungeon
  const boosted = (g, key) => !g.boosts ? 0 : Object.keys(g.boosts).reduce((n, id) => n + (DATA.trial.gifts[id].aid === key ? g.boosts[id] * DATA.trial.gifts[id].each : 0), 0);
  // ---------- The Aura, Angelic and Demonic sets ----------
  // Only the pieces you use yourself count, and only towards their own set. A worn out piece still counts, though its own skills stay off.
  const auraStep = (g, set = 'aura') => equipped(g).filter(it => type(it).set === set).length;
  const auraPower = (g, set) => DATA.aura.base + DATA.aura.each * (Math.min(9, Math.max(1, auraStep(g, set))) - 1);
  // Things one player's armour does for the whole team. Two of the same don't add up: the best one counts.
  const teamAid = (g, key) => Math.max(0, ...(g.team || [g]).map(m => m.player?.dead > 0 ? 0 : wearing(m).reduce((n, it) => n + bonus(it, key), 0)));
  const aid = (g, key) => wearing(g).reduce((n, it) => n + bonus(it, key) + (!worn(it) && type(it).wear?.[key] || 0), quirk(g, key)) + Object.keys(g.stars || {}).reduce((n, s) => n + (DATA.stars[s]?.aid?.[key] || 0), 0) + (g.boon?.effect[key] || 0) + (GIFTS[key] ? (g.blessings?.[GIFTS[key]] || 0) * DATA.blessings[GIFTS[key]].each : 0) + boosted(g, key);
  // Points of one armour stat over all four pieces, turned into a share that never quite reaches its limit
  const points = (g, it, stat) => it.stats[stat] * (type(it).plate || 1) * (type(it).aura ? auraPower(g, type(it).set) : 1), curved = (n, curve) => curve.most * n / (n + curve.half);
  const plating = (g, stat, curve) => curved(wearing(g).reduce((a, it) => a + points(g, it, stat), 0), curve);
  // The share of a blow that one piece stops. Each piece only gets what the others let through, so 15% and 20% make 32%.
  const guards = (g, it) => curved(points(g, it, 'protection'), DATA.armour.protect);
  const protection = g => 1 - wearing(g).reduce((n, it) => n * (1 - guards(g, it)), 1);
  // The same goes for everything else that takes something off a blow: every source on its own, ready to multiply
  const shares = (g, key) => [...wearing(g).flatMap(it => [...upgrades(it, 'passive').map(u => u.effect[key]), !worn(it) && type(it).wear?.[key]]), ...equipped(g).flatMap(it => worn(it) ? [] : it.quirks.map(q => DATA.quirks[q].effect[key])),
    ...Object.keys(g.stars || {}).map(s => DATA.stars[s]?.aid?.[key]), g.boon?.effect[key], GIFTS[key] && (g.blessings?.[GIFTS[key]] || 0) * DATA.blessings[GIFTS[key]].each, boosted(g, key)].filter(Boolean);
  const maxMana = g => DATA.player.mana.max + aid(g, 'maxMana');
  const maxStamina = g => DATA.player.stamina.max + aid(g, 'maxStamina');

  function roll(weights, rand) {
    let n = rand() * weights.reduce((a, w) => a + w, 0);
    return Math.max(0, weights.findIndex(w => (n -= w) < 0));
  }

  // The highest mob tier beaten so far, which caps what a leaf cache can hold.
  const bestTier = g => Math.max(0, ...Object.values(g.beaten).flatMap(b => b.tiers.map((n, t) => n ? t : 0)));

  // The level of the mobs on the current wave
  // Where a floor of a run takes place: an area and how far into it, or a boss.
  // One floor in each stretch of thirteen belongs to a boss. The challenge code picks the floor and the boss.
  function bossOn(floor, g) {
    if (!g?.run) return null;
    // A co-op dungeon ends with a boss. Long ones meet others on the way, but never just before the end.
    const last = g.run.coop && Object.keys(DATA.bosses)[Math.floor(seeded(g.run.seed, 7000)() * Object.keys(DATA.bosses).length)];
    if (last && floor >= g.run.floors) return last;
    if (last && floor > g.run.floors - 5) return null;
    const every = DATA.run.bossEvery, block = Math.floor((floor - 1) / every), rand = seeded(g.run.seed, block + 7000), all = Object.keys(DATA.bosses);
    rand();
    const at = block * every + 5 + Math.floor(rand() * (every - 4));
    if (floor !== at) return null;
    // A shuffled order, so nobody comes back until all of them have been
    const lap = n => { const roll = seeded(g.run.seed, 7900 + n); return all.map(id => [roll(), id]).sort((a, b) => a[0] - b[0]).map(o => o[1]); };
    const n = Math.floor(block / all.length), order = lap(n);
    if (n && lap(n - 1).at(-1) === order[0]) [order[0], order[1]] = [order[1], order[0]];
    const at13 = block % all.length;
    return order[at13] === last ? order[(at13 + 1) % all.length] : order[at13];
  }
  function stage(floor, g) {
    const boss = bossOn(floor, g);
    if (g?.run?.coop) {
      // A few floors in each area, going round all of them in an order that belongs to this run
      const rand = seeded(g.run.seed, 7100), stay = DATA.coop.stay, areas = Object.keys(DATA.areas).map(a => [rand(), a]).sort((a, b) => a[0] - b[0]).map(o => o[1]);
      return { ...(boss && { boss }), area: areas[Math.floor((floor - 1) / stay) % areas.length], step: (floor - 1) % stay + 1 };
    }
    if (boss) return { boss, area: stage(floor).area, step: stage(floor).step };
    const all = DATA.run.stages, lap = all.reduce((n, s) => n + s[1], 0);
    let left = (floor - 1) % lap;
    for (const [place, length] of all) { if (left < length) return { area: place, step: left + 1 }; left -= length; }
  }
  // Everyone who plays the same challenge code is offered the same rewards.
  const seeded = (seed, floor) => { let n = (Math.imul(seed ^ (floor * 7919), 2654435761) ^ 1013904223) >>> 0; return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) >>> 8) / 16777216; };
  // Whether the floor just cleared gives a riftborn item, and which of the first four rewards it is. The challenge code decides.
  function riftOn(g, floor) {
    const R = DATA.rift;
    if (!g.run || g.run.coop || floor < R.from) return -1;
    const rand = seeded(g.run.seed, floor + 50000), lucky = rand() < R.chance;
    return lucky || floor === R.sure || stage(floor, g).boss ? Math.floor(rand() * 5) : -1;
  }
  // Six rewards after every floor: a weapon, a piece of armour, an artefact and two of anything, shuffled, and then a boost in the corner.
  // What can turn up in a solo run. Pieces of the co-op sets only join in as ethereals, and half as often as anything else.
  const SETTED = Object.keys(DATA.types).filter(t => DATA.types[t].aura);
  const turnUp = (g, rand, rarity, fits = () => true) => { const from = [...ORDINARY, ...(solo(g) && rarity === DATA.rarities.length - 1 ? SETTED : [])].filter(fits); return from[roll(from.map(t => share(t) * (DATA.types[t].aura ? DATA.aura.solo : 1)), rand)]; };
  function offers(g) {
    const floor = g.wave - 1, rand = seeded(g.run.seed + (g.seat || 0) * 977 + (g.run.fresh || 0) * 104729, floor), boss = !!stage(floor, g).boss, out = [], used = [];
    const perks = Object.keys(DATA.run.perks), level = Math.min(DATA.maxLevel, 11 + Math.floor(runLevel(g, floor) * 0.9));
    for (const cls of ['weapon', 'armour', 'artefact', '', '']) {
      const rarity = Math.min(4, Math.floor(rand() * 1.7 + floor / 8) + (boss ? 1 : 0)), type = turnUp(g, rand, rarity, t => !used.includes(t) && (!cls || DATA.types[t].cls === cls));
      used.push(type); out.push({ item: make(0, type, rarity, level, rand) });
    }
    const born = out[riftOn(g, floor)]?.item;
    if (born) { if (born.rarity < 1) raise(born, rand); imbue(born, rand); }
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    while (out.length < 6) { const perk = perks[Math.floor(rand() * perks.length)]; if (!used.includes(perk)) { used.push(perk); out.push({ perk }); } }
    return out;
  }
  // Leaves buy six others, for more each time until the next floor
  const othersCost = g => DATA.run.others * ((g.run?.fresh || 0) + 1);
  function others(g) {
    const cost = othersCost(g);
    if (!g.run?.choose || g.run.over || !pay(g, cost)) return false;
    g.run.taken = []; g.run.fresh = (g.run.fresh || 0) + 1;
    return true;
  }
  // Alone you take two of them, one after the other. In co-op it's one each.
  const picksLeft = g => (solo(g) ? DATA.run.solo.picks : 1) - (g.run?.got || 0);
  function choose(g, n) {
    const o = g.run?.choose && !g.run.taken?.includes(n) && offers(g)[n];
    if (!o) return false;
    const it = held(g);
    if (o.item && !take(g, { ...o.item, id: g.nextItem++ })) gain(g, DATA.rarities[o.item.rarity].scrap);
    if (o.perk === 'heart') g.run.hp += 20;
    if (o.perk === 'whet') { it.level = it.born = Math.min(DATA.maxLevel, it.level + 4); resize(it); }
    if (o.perk === 'insight') for (let i = 0; i < 2; i++) { const t = nextTree(it); if (t) t.done++; }
    if (o.perk === 'leaves') gain(g, g.run.coop ? DATA.trial.windfall : 60);
    if (o.perk === 'quick' || o.perk === 'sap') g.blessings[o.perk] = Math.min(DATA.blessings[o.perk].max, g.blessings[o.perk] + 1);
    if (picksLeft(g) > 1) { g.run.got = (g.run.got || 0) + 1; g.run.taken = [...(g.run.taken || []), n]; return true; }
    g.run.choose = false; g.run.fresh = g.run.got = 0; g.run.taken = [];
    return true;
  }

  const runLevel = (g, floor) => (solo(g) ? DATA.run.solo : DATA.run).level(floor);
  // How far past the gentle floors a run has gone, which makes everything tougher still
  const depth = g => solo(g) ? Math.max(0, g.wave - DATA.run.solo.deep.from) : 0;
  const deeper = (g, key, share = 1) => { const n = depth(g), D = DATA.run.solo.deep; return 1 + (n * D[key] + n * n * D.rush) * share; }; // Bosses only get half of it, because they're hard enough already
  const mobLevel = g => (g.run?.coop === 'gear' ? g.run.base + Math.min(g.wave, 10) - 1 + Math.floor(Math.max(0, g.wave - 10) / 2) : g.run ? runLevel(g, g.wave) : DATA.areas[g.area].level + g.wave - 1) + (g.pact ? 4 : 0) + (g.boon?.effect.level || 0);
  const dropLevel = (g, rand) => Math.min(topLevel(g), 9 + Math.floor(mobLevel(g) * 0.9) + Math.floor(rand() * 3));
  // Armour comes in many kinds, so each one turns up half as often. Otherwise it would crowd everything else out.
  // Aura items only come from playing together, so nothing else ever rolls one.
  const ORDINARY = Object.keys(DATA.types).filter(t => !DATA.types[t].aura && !DATA.types[t].only);
  // There are many kinds of armour, so each one is rarer. Together they turn up about as often as six kinds of weapon.
  const ARMOUR_SHARE = 6 / ORDINARY.filter(t => DATA.types[t].cls === 'armour').length;
  const anyType = (rand, from = ORDINARY) => from[roll(from.map(t => DATA.types[t].cls === 'armour' ? ARMOUR_SHARE : 1), rand)];

  // Picks a type by weight. Whatever you're hunting is exactly twice as likely as usual.
  const huntable = t => typeof t === 'string' && ORDINARY.includes(t);
  function sought(g, from, weights, rand) {
    const at = from.indexOf(g.hunt), p = at < 0 ? 0 : weights[at] / weights.reduce((a, b) => a + b, 0);
    return p > 0 && p < 1 && rand() < p / (1 - p) ? g.hunt : from[roll(weights, rand)];
  }
  // Hunting the same thing again calls it off.
  function hunt(g, t) { if (!huntable(t)) return false; g.hunt = g.hunt === t ? '' : t; return true; }

  // Rolls the item a mob drops. Species favour certain types, though half the time a type you've never owned comes first.
  // Monarchs always drop their own tier.
  function dropFrom(g, foe, rarity, rand) {
    const k = DATA.mobs[foe.kind], types = Object.keys(k.gear), fresh = types.filter(t => !g.found.includes(t));
    const from = fresh.length && rand() < DATA.loot.fresh ? fresh : types, kind = sought(g, from, from.map(t => k.gear[t]), rand);
    const it = make(g.nextItem++, kind, rarity, foe.boss ? bossLevel(g, foe) : Math.min(topLevel(g), dropLevel(g, rand) + (foe.monarch ? 1 : 0)), rand);
    if (k.hammerTree && it.type === 'hammer') it.trees = [{ id: k.hammerTree, done: 0 }, ...it.trees.filter(t => t.id !== k.hammerTree)].slice(0, it.trees.length);
    return it;
  }

  // The first few ordinary drops are fixed, so everyone gets a taste of each kind of item.
  const FIRST = [['hammer', 0], ['chest', 0], ['staff', 0], ['bow', 1]];
  // The rest of what a boss leaves: one more that is always mythic, and one that is mythic or epic
  const bossLoot = (g, rand, foe) => [3, rand() < DATA.bossLoot.epic ? 2 : 3].map(r => fitting(g, dropFrom(g, foe, r, rand), rand));
  const repeat = (g, foe) => foe.boss && !!foe.fresh && !foe.fresh.includes(g.seat ?? 0);
  const loot = (g, rand, foe) => repeat(g, foe) ? charmed(g, rand, foe) : fitting(g, found(g, rand, foe), rand);
  // A charm you already have turns into an ethereal of any ordinary kind, so never a co-op set piece or Gambler's Legacy.
  const charmed = (g, rand, foe) => make(g.nextItem++, sought(g, ORDINARY, ORDINARY.map(t => DATA.types[t].cls === 'armour' ? ARMOUR_SHARE : 1), rand), DATA.rarities.length - 1, bossLevel(g, foe), rand);
  const bossLevel = (g, foe) => Math.min(topLevel(g), 10 + Math.floor(foe.level * 0.9) + DATA.bossLoot.level);
  function fitting(g, it, rand) {
    // Everyone in co-op meets the same mobs, but nobody finds better things than they could at home.
    if (it && it.rarity > (g.homeTier ?? it.rarity)) return Object.assign(make(it.id, it.type, g.homeTier, it.level, rand), { trees: it.trees.slice(0, DATA.rarities[g.homeTier].trees) });
    return it;
  }
  function found(g, rand, foe) {
    const tier = DATA.tiers[foe.tier];
    if (foe.boss) return dropFrom(g, foe, 4, rand);
    if (foe.monarch) return dropFrom(g, foe, foe.tier, rand);
    if (g.looted < FIRST.length) return g.dry >= g.looted ? make(g.nextItem++, ...FIRST[g.looted], 10, rand) : null;
    if (!foe.sack && rand() > tier.chance && g.dry < DATA.loot.pity) return null;
    return dropFrom(g, foe, roll(tier.drops, rand), rand);
  }

  // ---------- Slots ----------
  const solo = g => !!g.run && !g.run.coop;
  const slotCount = g => g.run && g.run.coop !== 'gear' ? DATA.slots.start + DATA.run.slots.filter(f => g.wave >= f).length : DATA.slots.start + DATA.slots.more.filter(m => g.progress[m.area].best >= m.wave).length;
  function openSlots(g) {
    const before = g.slots.length;
    while (g.slots.length < slotCount(g)) g.slots.push(null);
    return g.slots.length - before;
  }

  function take(g, it) {
    if (!g.found.includes(it.type)) g.found.push(it.type);
    // The first piece for a part of the body goes straight on.
    if (isArmour(it) && !find(g, g.armour[type(it).part])) { g.items.push(it); g.armour[type(it).part] = it.id; return true; }
    if (isArmour(it)) { if (bag(g).length >= bagSize(g)) return false; g.items.push(it); return true; }
    const empty = g.slots.indexOf(null);
    if (empty < 0 && bag(g).length >= bagSize(g)) return false;
    g.items.push(it);
    if (empty >= 0) g.slots[empty] = it.id;
    return true;
  }

  // One slot always keeps a weapon, because something has to be in hand.
  function equip(g, id, slot) {
    if (isArmour(find(g, id))) { const part = type(find(g, id)).part; if (g.armour[part] === id) return false; g.armour[part] = id; return true; }
    if (!find(g, id) || !(slot in g.slots)) return false;
    const next = [...g.slots], from = next.indexOf(id);
    if (from >= 0) next[from] = next[slot];
    next[slot] = id;
    if (!next.some(i => isWeapon(find(g, i)))) return false;
    const inHand = g.slots[g.held];
    g.slots = next;
    // Keep holding the same weapon if it is still equipped, otherwise take the new one, or any other.
    g.held = next.includes(inHand) ? next.indexOf(inHand) : isWeapon(find(g, id)) ? slot : next.findIndex(i => isWeapon(find(g, i)));
    return true;
  }

  function unequip(g, slot) {
    if (slot in g.armour) { if (!g.armour[slot] || bag(g).length >= bagSize(g)) return false; g.armour[slot] = null; return true; }
    const id = g.slots[slot];
    if (id == null || bag(g).length >= bagSize(g) || !g.slots.some((i, n) => n !== slot && isWeapon(find(g, i)))) return false;
    g.slots[slot] = null;
    if (g.held === slot) g.held = g.slots.findIndex(i => isWeapon(find(g, i)));
    return true;
  }

  // ---------- Loadouts ----------
  // What you're using always belongs to the loadout you're on, so changing your gear is all it takes to edit one. The others wait in g.kits.list.
  const freshKits = () => ({ at: 0, list: Array.from({ length: DATA.kits }, () => ({ name: '' })) });
  const kitName = (g, n) => g.kits.list[n].name || `Loadout ${n + 1}`;
  const nameKit = (g, n, text) => { if (!g.kits.list[n]) return false; g.kits.list[n].name = cleanTag(text).trim(); return true; };
  const wornNow = g => ({ slots: [...g.slots], armour: { ...g.armour }, held: g.held });
  // Which of the other loadouts an item is in
  const kitsWith = (g, id) => (g.kits?.list || []).flatMap((k, n) => n !== g.kits.at && k.gear && (k.gear.slots.includes(id) || Object.values(k.gear.armour).includes(id)) ? [n] : []);
  // One that has never been used starts as a copy of what you have on. Anything you no longer own leaves a gap.
  function useKit(g, n) {
    if (!g.kits.list[n] || n === g.kits.at) return false;
    const now = wornNow(g), next = g.kits.list[n].gear || now, inHand = g.slots[g.held];
    g.kits.list[g.kits.at].gear = now;
    delete g.kits.list[n].gear;
    g.kits.at = n;
    const slots = g.slots.map((_, i) => { const it = find(g, next.slots[i]); return it && !isArmour(it) ? it.id : null; });
    // Something always has to be in hand.
    if (!slots.some(id => isWeapon(find(g, id)))) slots[Math.max(0, slots.indexOf(null))] = inHand;
    g.slots = slots;
    g.armour = Object.fromEntries(PARTS.map(p => { const it = find(g, next.armour[p]); return [p, it && type(it).part === p ? it.id : null]; }));
    g.held = isWeapon(find(g, slots[next.held])) ? next.held : slots.findIndex(id => isWeapon(find(g, id)));
    return true;
  }
  // In a save, items go by their place in the list, like everywhere else.
  function saveKits(g) {
    const at = id => g.items.findIndex(i => i.id === id);
    return { at: g.kits.at, list: g.kits.list.map(({ name, gear }) => ({ name: name || undefined, gear: gear && { slots: gear.slots.map(at), armour: Object.fromEntries(Object.entries(gear.armour).filter(([, id]) => at(id) >= 0).map(([p, id]) => [p, at(id)])), held: gear.held } })) };
  }
  function readKits(raw, items) {
    const kits = freshKits(), id = i => Number.isInteger(i) && items[i] ? items[i].id : null;
    if (!raw || !Array.isArray(raw.list)) return kits;
    kits.at = num(raw.at, DATA.kits - 1);
    kits.list = kits.list.map((_, n) => {
      const k = raw.list[n], out = { name: cleanTag(typeof k?.name === 'string' ? k.name : '').trim() };
      if (n !== kits.at && Array.isArray(k?.gear?.slots)) out.gear = { slots: k.gear.slots.slice(0, 9).map(id).map((v, i, all) => all.indexOf(v) === i ? v : null), armour: Object.fromEntries(PARTS.map(p => [p, id(k.gear.armour?.[p])])), held: num(k.gear.held, 8) };
      return out;
    });
    return kits;
  }

  // Half of everything the item ever learned passes to the weapon in hand, which softens moving on to new gear.
  const lessons = it => Math.floor((it.xp + it.trees.reduce((n, t) => n + spent(t), 0)) / 2);
  // Armour teaches whatever is worn on the same part of the body, and everything else teaches the weapon in hand.
  const heir = (g, it) => isArmour(it) && find(g, g.armour[type(it).part]) || held(g);
  function breakDown(g, id) {
    const it = find(g, id);
    if (!it || it.loan || inUse(g, id)) return false;
    g.items = g.items.filter(i => i !== it);
    if (!it.practice) { gain(g, DATA.rarities[it.rarity].scrap); heir(g, it).xp += lessons(it); }
    return true;
  }

  // A free, fully unlocked common item for trying out a homemade tree. It is worth nothing when broken down.
  function practice(g, treeId) {
    const typeId = Object.keys(DATA.types).find(t => DATA.types[t].trees.includes(treeId));
    if (!typeId || bag(g).length >= bagSize(g)) return null;
    const it = make(g.nextItem++, typeId, 0, Math.max(10, dropLevel(g, () => 0)), () => 0.5);
    Object.assign(it, { practice: true, trees: [{ id: treeId, done: 5 }] });
    g.items.push(it);
    return it;
  }

  // Items are only compared with others that could take their place.
  const kin = it => type(it).part || type(it).cls;
  // Everything in the bag that is weaker than all the equipped items of its kind, that nobody has put any work into and that nothing you use could be fed.
  function outgrown(g) {
    const low = {};
    for (const it of equipped(g)) low[kin(it)] = Math.min(low[kin(it)] ?? Infinity, score(it));
    return bag(g).filter(it => !it.keep && !it.tag && !kitsWith(g, it.id).length && !it.practice && !it.loan && score(it) < (low[kin(it)] ?? 0) && !it.rift && !it.trees.some(t => t.done) && !eater(g, it, false));
  }
  // Breaks down everything outgrown. Anything spared is kept safe from now on.
  function clearOut(g, spared = []) {
    const [stay, go] = [true, false].map(want => outgrown(g).filter(it => spared.includes(it.id) === want));
    for (const it of stay) it.keep = true;
    for (const it of go) breakDown(g, it.id);
    return go.length;
  }
  function keep(g, id) { const it = find(g, id); if (!it) return false; it.keep = !it.keep; return true; }
  // Colour labels, numbered from 1. Picking the same one again takes it off. Labelled gear is never called outgrown.
  function tag(g, id, n) {
    const it = find(g, id);
    if (!it || !DATA.tags[n - 1]) return false;
    if (it.tag === n) delete it.tag; else it.tag = n;
    return true;
  }
  const tagName = (g, n) => g.tags?.[n - 1] || DATA.tags[n - 1].name;
  const cleanTag = text => typeof text === 'string' ? text.replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, 16) : '';
  const nameTag = (g, n, text) => { g.tags = DATA.tags.map((t, i) => i === n - 1 ? cleanTag(text).trim() : g.tags?.[i] || ''); };

  function buy(g, id, treeIndex) {
    const it = find(g, id), t = it && it.trees[treeIndex], cost = t && DATA.costs[t.done];
    if (!cost || it.xp < cost) return false;
    it.xp -= cost;
    t.done++;
    return true;
  }

  // Leaves come from Yggdrasil, except in co-op dungeons and challenge runs, where only trial leaves grow.
  const purse = g => (g.run ? g.trial : g.leaves) || 0;
  const gain = (g, n) => { if (g.run) g.trial = (g.trial || 0) + n; else g.leaves += n; };
  const pay = (g, cost) => purse(g) >= cost && (gain(g, -cost), true);
  // An item's first tree is part of what it is, so only the others can be swapped.
  const canReroll = (it, treeIndex) => treeIndex > 0 && !it.practice && type(it).trees.length > it.trees.length;

  // Swaps one tree for another and gives back the experience spent on it.
  function reroll(g, id, treeIndex, rand) {
    const it = find(g, id), old = it && it.trees[treeIndex];
    if (!old || !canReroll(it, treeIndex) || !pay(g, DATA.leafCost.reroll)) return false;
    it.xp += DATA.costs.slice(0, old.done).reduce((a, b) => a + b, 0);
    addTree(it, rand);
    it.trees[treeIndex] = it.trees.pop();
    return true;
  }

  function openTree(g, id, rand) {
    const it = find(g, id);
    if (!it || it.practice || it.trees.length >= slotsOf(it) || !pay(g, DATA.leafCost.open)) return false;
    addTree(it, rand);
    return true;
  }

  function repair(g, id) {
    const it = find(g, id);
    if (!it || !it.wear || !pay(g, DATA.leafCost.repair)) return false;
    it.wear = 0;
    return true;
  }

  const levelLimit = (g, it) => Math.min(topLevel(g), it.born + DATA.growth);
  function levelUp(g, id) {
    const it = find(g, id), cost = it && DATA.levelCost(it.level);
    if (!it || it.practice || it.level >= levelLimit(g, it) || it.xp < cost.xp || !pay(g, cost.leaves)) return false;
    it.xp -= cost.xp;
    it.level++;
    resize(it);
    return true;
  }

  // Feeding an item another of its kind that's a higher level brings it up to that level. It keeps its trees, tier and quirks,
  // and gets all of the other one's experience. How far it had been levelled past its drop stays the same, so newer drops still have more room.
  const FEEDS = 6;
  const knows = it => it.xp + it.trees.reduce((n, t) => n + spent(t), 0);
  const edible = (g, it, food) => !!it && !!food && it !== food && it.type === food.type && Math.min(topLevel(g), food.level) > it.level && !it.practice && !it.loan && !food.practice && !food.loan && !food.keep && !food.rift && !inUse(g, food.id) && !kitsWith(g, food.id).length;
  const meals = (g, it) => g.items.filter(o => edible(g, it, o)).sort((a, b) => b.level - a.level || a.rarity - b.rarity).slice(0, FEEDS);
  // The item you use that would gain from this one: the one in your hands or on your back, or in another loadout, or that you're keeping
  const eater = (g, food, kept = true) => g.items.filter(o => (inUse(g, o.id) || kitsWith(g, o.id).length || kept && o.keep) && edible(g, o, food)).sort((a, b) => inUse(g, b.id) - inUse(g, a.id) || score(b) - score(a))[0] || null;
  function feed(g, id, foodId) {
    const it = find(g, id), food = find(g, foodId);
    if (!edible(g, it, food)) return false;
    const grown = Math.min(DATA.growth, it.level - it.born);
    it.level = Math.min(topLevel(g), food.level); it.born = it.level - grown;
    resize(it);
    it.xp += knows(food);
    g.items = g.items.filter(o => o !== food);
    return true;
  }

  function setLevel(it, level) { it.level = it.born = level; resize(it); }

  // Raises rarity. The item keeps its level, trees and upgrades.
  function ascend(g, id, rand) {
    const it = find(g, id);
    if (!it || it.practice || it.rarity >= DATA.rarities.length - 1 || !pay(g, DATA.leafCost.ascend[it.rarity])) return false;
    raise(it, rand);
    return true;
  }
  function raise(it, rand) {
    it.rarity++;
    resize(it);
    fillSlots(it, rand);
    addQuirks(it, rand);
  }

  function reforge(g, id, rand) {
    const it = find(g, id);
    if (!it || !pay(g, DATA.leafCost.reforge)) return false;
    it.stats = rollStats(it.type, score(it), rand);
    return true;
  }

  const cacheRarity = (g, rand) => 1 + roll(DATA.rarities.slice(1, Math.max(1, bestTier(g)) + 1).map(r => r.weight), rand);
  // The finished item with the most XP to spare
  const finished = it => !it.practice && it.trees.length > 0 && it.trees.every(t => t.done >= DATA.costs.length);
  const payer = g => g.items.filter(finished).reduce((a, b) => !a || b.xp > a.xp ? b : a, null);
  // What winning together offers: pieces of the three sets near your own level and in tiers that suit it, more often ones you don't have yet
  const auraLuck = floors => Math.min(DATA.aura.depth.luckiest, Math.max(0, floors - DATA.coop.least) * DATA.aura.depth.luck);
  // The level of the best four things someone uses
  const usual = g => { const all = equipped(g).map(i => i.level).sort((a, b) => b - a).slice(0, 4); return Math.round(all.reduce((a, b) => a + b, 0) / Math.max(1, all.length)); };
  function prizeOdds(g) {
    const rows = DATA.aura.prize, level = usual(g), i = rows.findIndex(r => r.level >= level), b = rows.at(i), a = i > 0 ? rows[i - 1] : b, k = a === b ? 0 : (level - a.level) / (b.level - a.level);
    return a.odds.map((n, t) => n + (b.odds[t] - n) * k);
  }
  function auraPrize(g, rand, floors = DATA.coop.least, from = Object.keys(DATA.types).filter(t => DATA.types[t].aura)) {
    const type = from[roll(from.map(t => g.items.some(i => i.type === t) ? 1 : 3), rand)], level = usual(g) + Math.floor(rand() * 4) - 1;
    const rarity = Math.min(DATA.rarities.length - 1, roll(prizeOdds(g), rand) + (rand() < auraLuck(floors) ? 1 : 0)), it = make(g.nextItem++, type, rarity, Math.max(5, Math.min(topLevel(g), level)), rand);
    if (floors > DATA.coop.least) { it.floors = floors; resize(it); }
    return it;
  }
  // Five to choose from: a weapon, some armour, an artefact and two that could be anything
  function prizes(g, rand, floors) {
    const all = Object.keys(DATA.types).filter(t => DATA.types[t].aura), out = [];
    for (const cls of ['weapon', 'armour', 'artefact', null, null]) out.push(auraPrize(g, rand, floors, all.filter(t => (!cls || DATA.types[t].cls === cls) && !out.some(o => o.type === t))));
    return out;
  }
  // The one to keep if nobody gets round to choosing: the rarest, then one you don't have
  const bestPrize = (g, list) => [...list].sort((a, b) => b.rarity - a.rarity || g.items.some(i => i.type === a.type) - g.items.some(i => i.type === b.type) || score(b) - score(a))[0];
  const share = t => DATA.types[t].cls === 'armour' ? ARMOUR_SHARE : 1;
  const inCache = kind => { const { cls } = DATA.caches[kind]; return cls ? ORDINARY.filter(t => cls.includes(DATA.types[t].cls)) : ORDINARY; };
  // Of the ethereals a cache can hold, how often it's Gambler's Legacy, which is a real jackpot
  const legacyShare = kind => { const all = inCache(kind), n = DATA.caches[kind].cls ? all.length : all.reduce((sum, t) => sum + share(t), 0); return DATA.legacy.weight / (n + DATA.legacy.weight); };
  // The chance of getting it from one cache, which is nothing until you've beaten an ethereal mob, except in crates that only hold ethereals
  function legacyOdds(g, kind) {
    const top = DATA.rarities.length - 1, tiers = DATA.rarities.slice(1), all = tiers.reduce((n, r) => n + r.weight, 0);
    return legacyShare(kind) * (DATA.caches[kind].rarity === top ? 1 : bestTier(g) >= top ? DATA.rarities[top].weight / all : 0);
  }
  // Caches start an item with a tree that none of your others of its kind start with, for as long as there are any left.
  // Ethereals go by power first, because some starting trees share one.
  function freshStart(g, typeId, rand, rarity) {
    const k = DATA.types[typeId], every = k.lead ? k.trees.slice(0, k.lead) : k.trees, mine = g.items.filter(it => it.type === typeId && isEthereal(it)).map(it => powerKey(typeId, it.trees[0].id, it.classic)), unmet = rarity === DATA.rarities.length - 1 ? every.filter(id => !mine.includes(powerKey(typeId, id))) : [], all = unmet.length ? unmet : every, free = all.filter(id => !g.items.some(it => it.type === typeId && it.trees[0]?.id === id)), from = free.length ? free : all;
    return from[Math.floor(rand() * from.length)];
  }
  function openCache(g, rand, kind = 'any') {
    const cache = DATA.caches[kind];
    if (!cache || !g.slots.includes(null) && bag(g).length >= bagSize(g)) return null;
    if (cache.xp) { const from = payer(g); if (!from || from.xp < cache.xp) return null; from.xp -= cache.xp; }
    else if (!pay(g, cache.cost)) return null;
    const fits = inCache(kind), rarity = cache.rarity ?? cacheRarity(g, rand), lucky = rarity === DATA.rarities.length - 1 && rand() < legacyShare(kind);
    const what = lucky ? DATA.legacy.type : sought(g, fits, fits.map(t => cache.cls ? 1 : share(t)), rand);
    const it = make(g.nextItem++, what, rarity, dropLevel(g, rand), rand, freshStart(g, what, rand, rarity));
    take(g, it);
    return it;
  }

  // ---------- XP chests ----------
  // Everything you carry in a solo run chips in for these, in proportion to the XP it has to spare.
  const spareXp = g => g.items.reduce((n, it) => n + it.xp, 0);
  const chestRoom = g => g.slots.includes(null) || bag(g).length < bagSize(g);
  function payXp(g, cost) {
    const all = spareXp(g);
    if (all < cost) return false;
    let owed = cost;
    for (const it of g.items) { const part = Math.floor(it.xp * cost / all); it.xp -= part; owed -= part; }
    for (const it of g.items) { const part = Math.min(owed, it.xp); it.xp -= part; owed -= part; }
    return true;
  }
  // Each kind deals its items in an order set by the challenge code, so going back to an older save never changes what's inside.
  function openRunChest(g, kind) {
    const c = Object.hasOwn(DATA.run.chests, kind) && DATA.run.chests[kind];
    if (!c || !solo(g) || g.run.over || !chestRoom(g) || !payXp(g, c.xp)) return null;
    const n = g.run.chests?.[kind] || 0, rand = seeded(g.run.seed + Object.keys(DATA.run.chests).indexOf(kind) * 7919, n + 90000);
    const rarity = c.least + roll(DATA.rarities.slice(c.least).map(r => r.weight), rand), what = turnUp(g, rand, rarity);
    const it = make(g.nextItem++, what, rarity, Math.min(DATA.maxLevel, 11 + Math.floor(runLevel(g, g.wave) * 0.9)), rand, freshStart(g, what, rand, rarity));
    if (rand() < c.rift || g.run.lesson) imbue(it, rand);
    g.run.chests = { ...g.run.chests, [kind]: n + 1 };
    take(g, it);
    return it;
  }

  function bless(g, key) {
    const b = DATA.blessings[key], n = g.blessings[key];
    if (!b || n >= b.max || !pay(g, b.cost(n))) return false;
    g.blessings[key]++;
    return true;
  }
  const blessing = (g, key) => g.blessings[key] * DATA.blessings[key].each;
  const maxHealth = g => DATA.player.hp + blessing(g, 'heart') + aid(g, 'health') + Math.round(plating(g, 'vitality', DATA.armour.health)) + (g.run?.hp || 0);

  const num = (v, max = 1e9) => Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0;

  // Trees that used to be shared have been replaced by one of the item's own, which keeps the upgrades.
  function regrow(raw) {
    const trees = Array.isArray(raw.trees) ? raw.trees : [], swaps = Object.hasOwn(DATA.regrown, raw.type) ? DATA.regrown[raw.type] : {}, has = id => typeof id === 'string' && Object.hasOwn(swaps, id);
    const glow = DATA.types[raw.type].aura && DATA.types[raw.type].trees.find(id => DATA.trees[id].element === setElement(raw.type)), from = glow && trees.find(t => t && has(t.id)); // Older Aura items get their Aura tree
    return trees.map(t => t && has(t.id) ? { ...t, id: t === from ? glow : from && swaps[t.id] === glow ? swaps[from.id] : swaps[t.id] } : t);
  }

  // Rebuilds an item from saved data, dropping anything that isn't valid.
  function readItem(raw, id) {
    if (!raw || !Object.hasOwn(DATA.types, raw.type)) return null;
    const it = { id, type: raw.type, rarity: DATA.types[raw.type].only ?? num(raw.rarity, 4), level: Math.max(1, num(raw.level, DATA.peakLevel)),
      xp: num(raw.xp), hits: num(raw.hits), shots: num(raw.shots), casts: num(raw.casts), kills: num(raw.kills), wear: num(raw.wear), trees: [], quirks: [], stats: {} };
    it.born = Math.min(it.level, num(raw.born) || it.level);
    if (raw.practice) it.practice = true;
    if (raw.classic && DATA.forms[it.type] && isEthereal(it)) it.classic = true;
    if (num(raw.tag, DATA.tags.length)) it.tag = num(raw.tag, DATA.tags.length);
    if (type(it).aura && num(raw.floors)) it.floors = num(raw.floors, DATA.coop.longest);
    // Artefacts used to have sharpness and sturdiness, so those points move to the stats that replaced them.
    const was = raw.stats || {}, old = { thrift: was.sharpness, quickness: was.sturdiness }, mine = statsOf(it.type);
    for (const s of mine) it.stats[s] = num(was[s] ?? old[s], Math.floor(score(it) * DATA.statCap));
    if (raw.keep) it.keep = true;
    if (typeof raw.rift === 'string' && riftPowers(it.type).includes(raw.rift) && !it.practice) it.rift = raw.rift;
    for (const t of regrow(raw)) if (t && type(it).trees.includes(t.id) && !it.trees.some(o => o.id === t.id)) it.trees.push({ id: t.id, done: num(t.done, 5) });
    if (!it.trees.length) it.trees.push({ id: type(it).trees[0], done: 0 });
    for (const q of Array.isArray(raw.quirks) ? raw.quirks : [])
      if (type(it).quirks.includes(q) && !it.quirks.includes(q) && it.quirks.length < DATA.rarities[it.rarity].quirks) it.quirks.push(q);
    // Items from before quirks existed get theirs now, worked out from their stats so it never changes.
    let n = mine.reduce((a, s, i) => a + it.stats[s] * (i * 7 + 3), 0);
    const rand = () => ((n = (n * 73 + 41) % 997) / 997);
    addQuirks(it, rand);
    // For a day items carried four trees. They go back to their slots, and whatever leaves gives its experience back.
    // An ethereal's first tree decides what it is, so that one stays. After that, the most grown do.
    if (raw.open || it.trees.length > slotsOf(it)) {
      const lead = isEthereal(it) && it.trees[0], grown = it.trees.filter(t => t.done || t === lead).length;
      const room = Math.min(slotsOf(it), Math.max(startsWith(it), num(raw.open), grown));
      const stay = [...it.trees].sort((a, b) => (b === lead) - (a === lead) || b.done - a.done).slice(0, room);
      for (const t of it.trees) if (!stay.includes(t)) it.xp += spent(t);
      it.trees = it.trees.filter(t => stay.includes(t));
    }
    if (!it.practice) fillSlots(it, rand);
    return it;
  }

  // ---------- Bringing one home ----------
  // What a run found is written into the main game as soon as it ends, so closing the page can't lose it. Each run is { code, floor, items }.
  const finds = g => g.run && !g.run.coop ? g.items.filter(it => it.rift) : [];
  function stow(main, g) {
    const items = finds(g).map(({ id, ...it }) => readItem(it, 0));
    if (!items.length) return false;
    (main.haul ||= []).push({ code: g.run.code, floor: g.wave, items });
    main.haul = main.haul.slice(-DATA.rift.waiting);
    return true;
  }
  const readHaul = raw => (Array.isArray(raw) ? raw : []).slice(-DATA.rift.waiting).map(h => ({ code: typeof h?.code === 'string' ? h.code.replace(/[^A-Z0-9]/g, '').slice(0, 12) : '', floor: num(h?.floor, 999), items: (Array.isArray(h?.items) ? h.items : []).slice(0, 80).map(it => readItem(it, 0)).filter(it => it?.rift) })).filter(h => h.items.length);
  // It comes home at the level of the gear you use there, with everything it learned.
  const homeLevel = g => Math.max(1, Math.min(topLevel(g), usual(g)));
  const leftBehind = h => h.items.length * DATA.rift.leaves;
  // Takes the nth find of a run, or leaves for all of them if n is null. Nothing here is lost for want of a space in the bag.
  function bringHome(g, at, n) {
    const h = g.haul?.[at], it = n === null ? null : h?.items[n];
    if (!h || n !== null && !it) return null;
    g.haul.splice(at, 1);
    if (!it) { g.leaves += leftBehind(h); return true; }
    return settle(g, it);
  }
  function settle(g, it) {
    it.id = g.nextItem++; it.wear = 0; it.keep = true;
    setLevel(it, homeLevel(g));
    if (!take(g, it)) g.items.push(it);
    return it;
  }
  // What a tutorial gives you, copied out of it
  const gift = (main, { id, ...it }) => settle(main, readItem(it, 0));

  // Artefacts used to be a separate list of rarities. Turns one into a proper item.
  function fromOldArtefact(kind, rarity, level, id) {
    let n = rarity * 131 + level * 17 + kind.length * 53;
    return make(id, kind, rarity, level, () => ((n = (n * 73 + 41) % 997) / 997));
  }

  // ---------- What the item gallery knows ----------
  // Trees are written down as type:tree and ethereal powers as type!tree. Artefacts have three powers, each known by its first starting tree (see forms.js).
  // A tree's number is one more than the most upgrades ever unlocked on it, and a save keeps that as type:tree.3.
  const powerKey = (typeId, treeId, classic) => `${typeId}!${DATA.powers[treeId] && !classic ? DATA.powers[treeId].lead || treeId : '*'}`;
  function study(g) {
    for (const it of g.items) if (!it.practice) {
      for (const t of it.trees) { const key = `${it.type}:${t.id}`; g.seen[key] = Math.max(g.seen[key] || 0, t.done + 1); }
      if (isEthereal(it)) g.seen[powerKey(it.type, it.trees[0].id, it.classic)] = 1;
    }
  }
  const listSeen = seen => Object.entries(seen).map(([k, n]) => n > 1 ? `${k}.${n - 1}` : k);
  const addSeen = (seen, more) => { for (const k in more) seen[k] = Math.max(seen[k] || 0, more[k]); return seen; };
  const readSeen = raw => (Array.isArray(raw) ? raw : []).map(k => /^(.*?)(?:\.(\d))?$/s.exec(String(k))).map(([, k, n]) => [k.replace(/^(\w+):(\w+)$/, (all, t, id) => Object.hasOwn(DATA.regrown, t) && Object.hasOwn(DATA.regrown[t], id) ? `${t}:${DATA.regrown[t][id]}` : all), 1 + Math.min(DATA.costs.length, +n || 0)]).filter(([k]) => {
    const [, t, mark, id] = /^(\w+)([:!])(\w+|\*)$/.exec(k) || [];
    return Object.hasOwn(DATA.types, t || '') && (id === '*' ? mark === '!' : DATA.types[t].trees.includes(id));
  }).reduce((seen, [k, n]) => addSeen(seen, { [k]: n }), {});
  // An item to try out: even stats, one finished tree if you like, and an ethereal power if you like.
  function sample(id, typeId, level, tree, power) {
    const it = make(id, typeId, power ? DATA.rarities.length - 1 : 2, level, () => 0.5), first = power && power !== '*' ? power : tree || type(it).trees[0];
    it.stats = Object.fromEntries(statsOf(typeId).map(s => [s, Math.floor(score(it) / 4)]));
    it.trees = [{ id: first, done: first === tree ? DATA.costs.length : 0 }, ...(tree && tree !== first ? [{ id: tree, done: DATA.costs.length }] : [])];
    it.quirks = [];
    return it;
  }

  return { usual, turnUp, prizeOdds, gift, solo, spareXp, chestRoom, openRunChest, picksLeft, runLevel, depth, deeper, slotsOf, startsWith, riftPower, riftPowers, imbue, riftOn, finds, stow, readHaul, homeLevel, leftBehind, bringHome, huntable, hunt, edible, meals, eater, feed, knows, formOf, legacyOdds, freshKits, kitName, nameKit, kitsWith, useKit, saveKits, readKits, bagSize, topLevel, tag, tagName, cleanTag, nameTag, purse, gain, prizes, bestPrize, light, shine, auraLuck, teamAid, auraStep, setElement, auraPower, auraPrize, payer, spent, nextTree, fillSlots, powerKey, study, readSeen, listSeen, addSeen, sample, stage, seeded, offers, others, othersCost, choose, tale, setLevel, statsOf, signature, powerOf, sig, outgrown, clearOut, keep, mobLevel, isWeapon, isArmour, wearing, equipped, inUse, aid, shares, guards, protection, maxMana, maxStamina, heir, kin, raise, dropLevel, slotCount, openSlots, unequip, practice, lessons, levelLimit, fromOldArtefact, plain, isEthereal, quirk, roll, bestTier, STATS, score, type, label, wearLimit, worn, make, starter, find, held, bag, upgrades, bonus,
    loot, bossLoot, take, equip, breakDown, buy, canReroll, reroll, openTree, repair, levelUp, ascend, reforge, openCache, bless, blessing, maxHealth, readItem, num };
})();
