// Co-op without any networking: turns a list of players into one game that they all share.
// Loads after rules.js, and has no browser calls, so bots can test it in Node.
DATA.coop = {
  most: 4, least: 10, level: 99, pack: 80, longest: 999, stay: 5, lives: 3, help: 2, // Seconds a friend has to stand beside you
  modes: {
    gear: { name: 'Own gear', text: 'Everyone brings their own gear, and all of it counts as level 99, so nobody falls behind. Loot comes home at your own level, and you keep the XP.' },
    rogue: { name: 'Roguelite', text: 'Everyone starts with a plain sword and picks one of six rewards after each floor. Nothing you bring counts, and only the prize comes home.' }
  }
};
// One more life for every ten floors past the first ten
DATA.coop.livesFor = floors => Math.min(9, DATA.coop.lives + Math.floor((floors - DATA.coop.least) / 10));
globalThis.Party = (() => {
  const cleanFloors = n => Math.max(DATA.coop.least, Items.num(+n, DATA.coop.longest));
  // What each player keeps to themselves. Everything else in a game belongs to the whole team.
  const OWN = ['items', 'hunt', 'slots', 'armour', 'held', 'look', 'name', 'custom', 'blessings', 'stars', 'leaves', 'kills', 'looted', 'dry', 'found', 'seen', 'beaten', 'calm', 'met', 'boon', 'oaths', 'lastLeaf', 'nextItem', 'taught', 'progress',
    'player', 'shots', 'storms', 'orbits', 'fields', 'wires', 'meteors', 'totems', 'wells', 'domes', 'spells', 'moss', 'mossTick', 'pets', 'drops', 'later', 'home', 'homeTier', 'tags', 'kits', 'prizes', 'seat', 'trial', 'boosts', 'restock', 'browsing'];
  const SHARED = ['enemies', 'young', 'foeShots', 'zones', 'fires', 'rocks', 'waves', 'puddles', 'queue', 'rifts', 'riftsFor', 'events', 'time', 'stop', 'seed', 'area', 'arena', 'wave', 'spawnIn', 'won', 'exit', 'guest', 'event', 'omen', 'twist', 'lastTwist', 'twistAt', 'pact', 'duel', 'sky', 'wind', 'god',
    'team', 'nextId', 'quiet', 'lastBoss', 'yard', 'skip', 'depth', 'wiped', 'patience'];
  // Reads and writes go straight through to the shared object.
  const link = (to, world, keys) => { for (const key of keys) Object.defineProperty(to, key, { enumerable: true, configurable: true, get: () => world[key], set: v => { world[key] = v; } }); return to; };

  const gearLevel = g => { const all = Items.equipped(g).map(i => i.level); return (all.reduce((a, b) => a + b, 0) / Math.max(1, all.length) - 9) / 0.9; };

  // Everyone's own gear counts as the same level for the length of a dungeon. A huge bag leaves its weakest things at home, because all of it goes over the network.
  function level(kit) {
    const spare = Items.bag(kit).sort((a, b) => !!b.keep - !!a.keep || Items.kitsWith(kit, b.id).length - Items.kitsWith(kit, a.id).length || !!b.tag - !!a.tag || Items.score(b) - Items.score(a)).slice(DATA.coop.pack);
    kit.items = kit.items.filter(it => !spare.includes(it));
    for (const it of kit.items) Items.setLevel(it, DATA.coop.level);
  }
  const usual = g => { const all = Items.equipped(g).map(i => i.level); return Math.round(all.reduce((a, b) => a + b, 0) / Math.max(1, all.length)); };

  // One player's side of the game, tied to the world they share with the rest
  function join(world, kit, seat) {
    const m = { seat };
    for (const key of OWN) if (key !== 'seat' && kit[key] !== undefined) m[key] = kit[key];
    link(m, world, SHARED);
    m.run = link({ hp: 0, choose: false, fresh: 0 }, world.run, ['code', 'seed', 'lives', 'time', 'over', 'won', 'coop', 'base', 'lift', 'floors', 'most', 'tampered']);
    return m;
  }

  // Players are { name, look, save }, where save is their main game as it was written down. Returns everyone's side of the game, the leader's first.
  function start(players, { mode, seed, floors }) {
    floors = cleanFloors(floors);
    const homes = players.map(p => Rules.create(Rules.readSave(p.save), 1)), world = Rules.create(null, seed >>> 0);
    const tiers = homes.map(g => Rules.tierOdds(Math.max(1, gearLevel(g) + 3)).findLastIndex(n => n > 0));
    // How tough the mobs are goes by the team's real gear, whatever number it's lifted to.
    const real = 3 + Math.max(1, Math.round(homes.reduce((n, g) => n + gearLevel(g), 0) / homes.length));
    if (mode === 'gear') homes.forEach(level);
    const base = 3 + Math.max(1, Math.round(homes.reduce((n, g) => n + gearLevel(g), 0) / homes.length));
    world.run = { code: 'TEAM', seed: seed >>> 0, lives: DATA.coop.livesFor(floors), most: DATA.coop.livesFor(floors), floors, time: 0, over: false, won: false, coop: mode, base, lift: base - real };
    world.wave = 1; world.team = null;
    const team = players.map((p, seat) => {
      const kit = mode === 'gear' ? homes[seat] : Rules.create(null, 1);
      kit.name = Rules.cleanName(p.name).trim() || `Player ${seat + 1}`; kit.look = homes[seat].look; kit.taught = true;
      const m = join(world, kit, seat);
      m.home = Rules.create(Rules.readSave(p.save), 1);
      if (mode === 'gear') m.homeTier = tiers[seat];
      m.custom = []; m.trial = 0; m.boosts = {}; m.restock = 0;
      return m;
    });
    world.team = team;
    world.area = Items.stage(1, team[0]).area;
    for (const m of team) { m.player = Rules.freshPlayer(m); m.player.x += (m.seat - (team.length - 1) / 2) * 18; m.drops = []; }
    return team;
  }

  // Someone left. Their character goes, and the rest carry on.
  function leave(team, seat) {
    const left = team.filter(m => m.seat !== seat);
    team[0].team = left; // Shared, so it reaches everyone
    return left;
  }

  // What a player takes home. Items they brought are matched by their place in the save.
  function haul(m) {
    const gear = m.run.coop === 'gear', home = m.home;
    // Trial leaves only go as far as the rewards at the end, and borrowed gear stays behind.
    const out = { prizes: m.prizes ? m.prizes.map(strip) : null, trial: m.trial, kills: 0 };
    if (!gear) return out;
    const old = new Set(home.items.map(i => i.id));
    return { ...out, kills: Math.max(0, m.kills - home.kills), stars: Object.keys(m.stars).filter(s => !home.stars[s]),
      grown: home.items.map((was, at) => { const now = m.items.find(i => i.id === was.id); return now ? [at, Math.max(0, now.xp - was.xp), Math.max(0, now.hits - was.hits), Math.max(0, now.kills - was.kills), Math.max(0, now.wear - was.wear)] : null; }).filter(o => o && o.slice(1).some(Boolean)),
      // Whatever was found goes back to the level its owner is used to.
      loot: m.items.filter(i => !old.has(i.id) && !i.loan).map(i => { const it = { ...strip(i), stats: { ...i.stats } }; Items.setLevel(it, Math.max(1, Math.min(Items.topLevel(home), usual(home) + i.level - DATA.coop.level))); return it; }) };
  }
  const strip = ({ id, ...it }) => it;

  // Adds a haul to the player's own game. Everything in it came over the network, so all of it is checked.
  function bank(g, h) {
    const n = Items.num, got = { items: [], prize: null, lost: 0 };
    if (!h || typeof h !== 'object') return got;
    g.kills += n(h.kills, 5000);
    for (const row of Array.isArray(h.grown) ? h.grown.slice(0, 200) : []) {
      const it = Array.isArray(row) && g.items[row[0]];
      if (it) { it.xp += n(row[1], 1e6); it.hits += n(row[2], 1e5); it.kills += n(row[3], 5000); it.wear += n(row[4], 1e5); }
    }
    for (const s of Array.isArray(h.stars) ? h.stars : []) if (typeof s === 'string' && Object.hasOwn(DATA.stars, s)) g.stars[s] = true;
    const add = raw => {
      const it = Items.readItem(raw, g.nextItem++);
      if (!it) return null;
      if (Items.take(g, it)) return it;
      // No room, so it's broken down where it stands
      got.lost++; g.leaves += DATA.rarities[it.rarity].scrap;
      return null;
    };
    // The prize goes in first, and never gets broken down for want of a space.
    if (h.prize) { const it = Items.readItem(h.prize, g.nextItem++); if (it && !Items.take(g, it)) g.items.push(it); got.prize = it; }
    for (const raw of Array.isArray(h.loot) ? h.loot.slice(0, 60) : []) { const it = add(raw); if (it) got.items.push(it); }
    return got;
  }

  return { cleanFloors, start, leave, haul, bank, join, OWN, SHARED, gearLevel };
})();
