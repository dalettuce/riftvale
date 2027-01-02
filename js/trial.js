// Trial leaves: stone leaves that only grow inside co-op dungeons and challenge runs, and what they buy there.
// None of it leaves the dungeon. Loads after rules.js and before party.js, with no browser calls.
Object.assign(DATA.trial, {
  // How many floors borrowed gear stays, and how long the next floor waits for people who are still looking
  stay: 4, patience: 45,
  // What a new set of rewards costs at the end, going up every time
  reroll: { base: 30, each: 20 },
  restock: 6, price: [8, 12, 18, 30, 50],
  // Borrowed gear comes with some of its upgrades open, or it would only be worth having for its stats.
  gear: { weights: [0, 0, 45, 40, 15], set: 0.3, done: 3, above: 2 },
  gifts: {
    skin: { badge: 'bark', name: 'Stone skin', text: 'Take 6% less damage', max: 4, cost: n => 12 + 9 * n, aid: 'resist', each: 0.06 },
    flint: { badge: 'might', name: 'Sharp flint', text: 'Deal 8% more damage', max: 5, cost: n => 14 + 12 * n, aid: 'damage', each: 0.08 },
    roots: { badge: 'heart', name: 'Thick roots', text: '+20 maximum health', max: 4, cost: n => 10 + 8 * n, aid: 'health', each: 20 },
    ember: { badge: 'recharge', name: 'Warm stones', text: 'Artefacts recharge 8% faster', max: 4, cost: n => 12 + 9 * n, aid: 'recharge', each: 0.08 },
    pool: { badge: 'mana', name: 'Clear pool', text: 'Mana refills 15% faster', max: 3, cost: n => 10 + 8 * n, aid: 'mana', each: 0.15 },
    moss: { badge: 'haste', name: 'Light moss', text: 'Move 5% faster', max: 3, cost: n => 12 + 9 * n, aid: 'speed', each: 0.05 },
    soup: { badge: 'heal', name: 'Stone soup', text: 'Heals everyone in the team by half, right now', max: Infinity, cost: () => 12 },
    heart: { badge: 'star', name: 'Shared heart', text: 'One more life for the whole team', max: 1, cost: () => 60 }
  }
});
globalThis.Trial = (() => {
  const T = DATA.trial, owned = (g, id) => g.boosts?.[id] || 0;
  const cost = (g, id) => T.gifts[id].cost(owned(g, id));
  const pay = (g, n) => g.trial >= n && ((g.trial -= n), true);
  function gift(g, id) {
    const k = Object.hasOwn(T.gifts, id) && T.gifts[id];
    if (!k || !g.run || g.run.over || owned(g, id) >= k.max || !pay(g, cost(g, id))) return false;
    g.boosts = { ...g.boosts, [id]: owned(g, id) + 1 };
    if (id === 'roots') g.player.hp = Math.min(Items.maxHealth(g), g.player.hp + k.each);
    if (id === 'heart') g.run.lives++;
    if (id === 'soup') for (const m of g.team || [g]) if (!(m.player.dead > 0)) { m.player.hp = Math.min(Items.maxHealth(m), m.player.hp + Items.maxHealth(m) / 2); m.events.push({ type: 'heal', who: m.seat, x: m.player.x, y: m.player.y }); }
    return true;
  }

  // ---------- Borrowed gear ----------
  // One weapon, one piece of armour and one artefact. Every floor has its own, and so does every player.
  function stock(g) {
    const rand = Items.seeded(g.run.seed + (g.seat || 0) * 977, g.wave * 31 + (g.restock || 0) * 7 + 5000), all = Object.keys(DATA.types);
    const levels = Items.equipped(g).filter(it => !it.loan).map(it => it.level).sort((a, b) => b - a).slice(0, 4), level = Math.round(levels.reduce((a, b) => a + b, 0) / Math.max(1, levels.length)) + T.gear.above;
    return ['weapon', 'armour', 'artefact'].map(cls => {
      // On your own, pieces of a set are only ever ethereal. With friends they can be lent at any rarity.
      const set = !Items.solo(g) && rand() < T.gear.set, from = all.filter(t => DATA.types[t].cls === cls && !DATA.types[t].only && !!DATA.types[t].aura === set), rarity = Items.solo(g) ? Items.roll(T.gear.weights, rand) : null;
      const it = Items.make(0, rarity === null ? from[Math.floor(rand() * from.length)] : Items.turnUp(g, rand, rarity, t => DATA.types[t].cls === cls), rarity ?? Items.roll(T.gear.weights, rand), Math.min(Items.topLevel(g), level), rand);
      for (const t of it.trees) t.done = T.gear.done;
      return Object.assign(it, { loan: T.stay });
    });
  }
  // The type is there so that nobody pays for something they weren't looking at, when a floor ends at that very moment.
  function borrow(g, n, type) {
    const it = g.run && !g.run.over && stock(g)[n];
    if (!it || it.type !== type || g.items.some(i => i.loan && i.lent === key(g, n)) || g.trial < T.price[it.rarity] || !g.slots.includes(null) && Items.bag(g).length >= Items.bagSize(g)) return false;
    pay(g, T.price[it.rarity]);
    Object.assign(it, { id: g.nextItem++, lent: key(g, n) });
    // It goes straight into use. Whatever it takes the place of comes back when it leaves.
    const part = Items.type(it).part;
    if (part) it.instead = g.armour[part] ?? null;
    Items.take(g, it);
    if (!Items.inUse(g, it.id)) {
      const like = i => Items.type(Items.find(g, i)).cls === Items.type(it).cls, slot = part ? 0 : like(g.slots[g.held]) ? g.held : g.slots.findIndex(like);
      if (slot >= 0) { if (!part) it.instead = g.slots[slot]; Items.equip(g, it.id, slot); }
    }
    return true;
  }
  const key = (g, n) => `${g.wave}.${g.restock || 0}.${n}`;
  const lent = (g, n) => g.items.some(i => i.loan && i.lent === key(g, n));
  function restock(g) { if (!g.run || g.run.over || !pay(g, T.restock)) return false; g.restock = (g.restock || 0) + 1; return true; }

  function handBack(g, it) {
    const part = Items.type(it).part, old = it.instead != null && Items.find(g, it.instead), free = old && !Items.inUse(g, old.id) ? old : null;
    if (part) { if (g.armour[part] === it.id) g.armour[part] = free ? free.id : null; }
    else {
      const at = g.slots.indexOf(it.id);
      if (at >= 0) g.slots[at] = free ? free.id : null;
      // Somebody who only has borrowed weapons left takes the best one out of their bag.
      const armed = i => Items.isWeapon(Items.find(g, i));
      if (!g.slots.some(i => i !== it.id && armed(i))) {
        const spare = Items.bag(g).filter(i => i !== it && Items.isWeapon(i)).sort((a, b) => Items.score(b) - Items.score(a))[0];
        const to = Math.max(0, at >= 0 ? at : g.slots.indexOf(null));
        if (spare) g.slots[to] = spare.id; else { const sword = Items.starter(g.nextItem++); g.items.push(sword); g.slots[to] = sword.id; }
      }
      if (!armed(g.slots[g.held])) g.held = g.slots.findIndex(armed);
    }
    g.items = g.items.filter(i => i !== it);
  }
  // Called at the end of every floor. Returns what went back.
  function floor(g) {
    const gone = g.items.filter(it => it.loan && --it.loan < 1);
    for (const it of gone) handBack(g, it);
    return gone;
  }

  // Everyone gets a moment to look around between floors.
  function browse(g, on) { g.browsing = !!on; return true; }
  const waiting = (g, dt) => !!g.run?.coop && !g.queue && !g.enemies.length && (g.patience ?? T.patience) > 0 && (g.team || [g]).some(m => m.browsing) && ((g.patience = (g.patience ?? T.patience) - dt), true);
  const rerollCost = times => T.reroll.base + T.reroll.each * times;

  // Some gifts read differently when there's no team.
  const text = (g, id) => Items.solo(g) && { soup: 'Heals you by half, right now', heart: 'One more life' }[id] || T.gifts[id].text;
  return { text, gift, cost, owned, stock, borrow, lent, restock, floor, browse, waiting, rerollCost };
})();
