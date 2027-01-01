// Everything that is helping the player right now, and where it comes from. main.js draws it beside the fight.
globalThis.Perks = (() => {
  const pct = v => `${+(Math.abs(v) * 100).toFixed(1)}%`;
  // Effects that aren't written by Grow, or that read better here
  const WORDS = {
    health: v => `${v < 0 ? '−' : '+'}${Math.abs(v)} maximum health`, damage: v => `Deal ${pct(v)} more damage`, speed: v => `Move ${pct(v)} ${v < 0 ? 'slower' : 'faster'}`,
    dashWait: v => `Dodge recharges ${pct(v)} faster`, sap: v => `Heal ${v} more after every wave`, regen: v => `Heal ${+v.toFixed(1)} health a second`, artefact: v => `Artefacts deal ${pct(v)} more damage`, pet: v => `Pets deal ${pct(v)} more damage`,
    finisher: v => `Combos deal ${pct(v)} more damage`, storm: v => `Lightning deals ${pct(v)} more damage`, quake: v => `Quakes deal ${pct(v)} more damage`, boom: v => `Explosions deal ${pct(v)} more damage`, monarch: v => `Deal ${pct(v)} more to monarchs and bosses`, far: v => `Shots deal ${pct(v)} more to distant enemies`,
    chill: v => `Chills last ${pct(v)} longer`, ammo: v => `Carry ${v} more shots`, leaves: v => `Mobs drop ${pct(v)} more leaves`, dodge: v => `Dodges cost ${pct(v)} less stamina`, dashFar: v => `Dodges carry you ${pct(v)} further`,
    resistShots: v => `Shots hurt you ${pct(v)} less`, resistLow: v => `Take ${pct(v)} less damage below half health`, resistStill: v => `Take ${pct(v)} less damage while you stand still`, resistMonarch: v => `Take ${pct(v)} less damage from monarchs and bosses`, stillHeal: v => `Standing still heals ${+v.toFixed(1)} health a second`,
    lava: v => `Fire and lava hurt you ${pct(Math.min(0.9, v))} less`
  };
  // What's worth adding up, in the order it's shown. Anything that only one thing can give is in the list below it instead.
  const ATTACK = ['damage', 'artefact', 'pet', 'finisher', 'storm', 'quake', 'boom', 'monarch', 'far'], DEFENCE = ['health', 'resist', 'resistShots', 'resistLow', 'resistStill', 'resistMonarch', 'regen', 'stillHeal', 'sap', 'food', 'lava'],
    REST = ['speed', 'dashWait', 'dodge', 'dashFar', 'maxStamina', 'stamina', 'maxMana', 'mana', 'thrift', 'recharge', 'leaves', 'magnet'];
  const ICONS = { damage: 'might', artefact: 'orbs', pet: 'star', finisher: 'swap', storm: 'thunder', quake: 'fissure', boom: 'boom', monarch: 'target', far: 'arrow', health: 'heart', resist: 'guard', resistShots: 'guard', resistLow: 'guard', resistStill: 'guard', resistMonarch: 'guard', regen: 'heal', stillHeal: 'heal', sap: 'heal', food: 'heal', lava: 'flare',
    speed: 'haste', dashWait: 'haste', dodge: 'breath', dashFar: 'haste', maxStamina: 'breath', stamina: 'breath', maxMana: 'dew', mana: 'mana', thrift: 'mana', recharge: 'recharge', leaves: 'leaf', magnet: 'canopy' };
  // These take something off a blow, and multiply instead of adding up. See `guarded` in rules.js.
  const SHARES = new Set(['resist', 'resistShots', 'resistLow', 'resistStill', 'resistMonarch']);
  const LEAF = { health: 'heart', dashWait: 'quick', sap: 'sap' };
  const say = (key, v) => (WORDS[key] || Grow.PASSIVE[key])?.(v);

  function total(g, key) {
    if (SHARES.has(key)) return 1 - Items.shares(g, key).reduce((n, v) => n * (1 - Math.min(0.9, v)), 1);
    if (key === 'health') return Items.maxHealth(g) - DATA.player.hp;
    return Items.aid(g, key) + (LEAF[key] ? Items.blessing(g, LEAF[key]) : 0);
  }
  // [{ name, rows: [{ icon, text }] }]
  function totals(g) {
    const stops = Items.protection(g), rows = keys => keys.map(k => [k, total(g, k)]).filter(([, v]) => Math.abs(v) > 0.001).map(([k, v]) => ({ key: k, icon: ICONS[k], text: say(k, +v.toFixed(3)), bad: v < 0 }));
    return [
      { name: 'Attack', rows: rows(ATTACK) },
      { name: 'Defence', rows: [...(stops > 0.001 ? [{ key: 'armour', icon: 'shell', text: `Your armour stops ${pct(+stops.toFixed(2))} of every blow` }] : []), ...rows(DEFENCE)] },
      { name: 'Everything else', rows: rows(REST) }
    ].filter(s => s.rows.length);
  }

  // What one item brings: its ethereal power, quirks, the upgrades grown on its trees, and the set steps that are open
  function fromItem(g, it) {
    const k = Items.type(it), rows = [], own = it.rarity === DATA.rarities.length - 1 && Items.powerOf(it);
    if (own) rows.push({ kind: 'power', name: own.name, text: own.text });
    const rift = Items.riftPower(it);
    if (rift) rows.push({ kind: 'rift', name: rift.name, text: rift.text });
    for (const [key, v] of Object.entries(k.wear || {})) { const text = say(key, v); if (text) rows.push({ kind: 'wear', name: 'Built in', text }); }
    for (const q of it.quirks) rows.push({ kind: 'quirk', name: DATA.quirks[q].name, text: DATA.quirks[q].text });
    for (const t of it.trees) for (const u of DATA.trees[t.id].ups.slice(0, t.done)) rows.push({ kind: 'tree', tree: t.id, name: u.name, text: u.text });
    if (k.set) { const step = Items.auraStep(g, k.set); for (const s of DATA.aura.branches[it.type]?.steps || []) if (s.at <= step) rows.push({ kind: 'set', set: k.set, name: s.name, text: s.text }); }
    return rows;
  }
  // Every item in use, the weapon in hand first. Only the trees of the weapon you're holding change your swings.
  function items(g) {
    const hand = Items.held(g), all = [hand, ...Items.equipped(g).filter(it => it !== hand)];
    return all.map(it => ({ item: it, held: it === hand, off: Items.worn(it), idle: Items.isWeapon(it) && it !== hand, rows: fromItem(g, it) })).filter(o => o.rows.length);
  }
  const charms = g => Object.keys(g.stars || {}).filter(id => DATA.stars[id]).map(id => ({ id, icon: `charm_${id}`, name: DATA.stars[id].name, text: DATA.stars[id].text }));
  // Gifts from the leaf shop, added up to what they give now. Bag space and the level limit aren't perks in a fight.
  function gifts(g) {
    return Object.entries(DATA.blessings).filter(([id]) => g.blessings[id] > 0 && id !== 'bag' && id !== 'peak').map(([id, b]) => {
      const n = g.blessings[id], sum = +(b.each * n).toFixed(3), key = b.aid || Object.keys(LEAF).find(k => LEAF[k] === id);
      return { id, name: b.name, n, max: b.max, text: key && say(key, sum) || b.text };
    });
  }
  const trial = g => Object.entries(g.boosts || {}).filter(([id, n]) => n && DATA.trial.gifts[id]?.aid).map(([id, n]) => { const b = DATA.trial.gifts[id]; return { icon: b.badge, name: b.name, n, max: b.max, text: say(b.aid, +(b.each * n).toFixed(3)) }; });
  const waves = (n, what = 'wave') => `${n} ${what}${n === 1 ? '' : 's'} left`;
  // Meals, blessings and bargains from visitors, which run out
  function events(g) {
    const out = [], b = g.boon && DATA.boons[g.boon.id];
    const tw = DATA.twists[g.twist];
    if (tw) out.push({ icon: tw.badge, name: tw.name, text: tw.text, left: 'this wave' });
    if (b) out.push({ icon: b.badge, name: b.name, text: b.text, left: waves(g.boon.waves) });
    if (g.pact) out.push({ icon: 'charge', name: 'The Red Bargain', text: 'Every mob is a tier higher, and a prize waits at the end', left: waves(g.pact.left, 'hard wave') });
    if (g.run?.hp) out.push({ icon: 'guard', name: 'Thick bark', text: `+${g.run.hp} maximum health`, left: 'this run' });
    return out;
  }
  // Boosts that only last a few seconds
  function now(g) {
    const p = g.player, out = [], add = (id, name, text, t) => t > 0 && out.push({ icon: id, name, text, left: `${Math.ceil(t)} s` });
    add('might', 'Might', `Deal ${pct(p.might.power)} more damage`, p.might.t);
    add('haste', 'Haste', `Move and attack ${pct(p.haste.power)} faster`, p.haste.t);
    add('guard', 'Guard', `Take ${pct(p.guard.power)} less damage`, p.guard.t);
    add('barrier', 'Barrier', `Takes the next ${Math.ceil(p.barrier.hp ?? p.barrier.power ?? 0)} damage`, p.barrier.t);
    return out;
  }
  return { totals, total, items, charms, gifts, trial, events, now, say, KEYS: [...ATTACK, ...DEFENCE, ...REST] };
})();
