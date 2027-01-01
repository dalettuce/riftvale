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
    lava: v => `Fire and lava hurt you ${pct(Math.min(0.9, v))} less`, resist: v => `Take ${pct(v)} ${v < 0 ? 'more' : 'less'} damage`, steady: v => v >= 1 ? 'Blows can’t knock you back' : `Blows knock you back ${pct(v)} less`, safe: v => `Stay untouchable for ${+v.toFixed(2)} s longer after a blow`,
    dashSafe: v => `Stay untouchable for ${+v.toFixed(2)} s after a dodge`, water: v => `Move ${pct(v)} faster in water`, waterHeal: v => `Water heals you for ${+v.toFixed(1)} health a second`, waterMana: v => `Mana refills ${pct(v)} faster in water`, waterStamina: v => `Stamina refills ${pct(v)} faster in water`, waterResist: v => `Take ${pct(v)} less damage in water`,
    quakeSize: v => `Quakes reach ${pct(v)} further`, petRest: v => `It rests ${pct(v)} less between attacks`, petSpeed: v => `It runs ${pct(v)} faster`
  };
  // What's worth adding up, in the order it's shown. Anything that takes words to explain is in the list below it instead.
  // OWN is what an item's trees do for that item alone. For the weapon in your hand, it joins the sums at the top.
  const VERSUS = ['burning', 'poisoned', 'chilled', 'soaked', 'tangled', 'withered', 'stunned'].map(s => `vs_${s}`);
  const OWN = {
    weapon: ['damage', 'crit', 'swingSpeed', 'reach', 'reload', 'shotSpeed', 'boomSize', 'quakeSize', 'stamCost', ...VERSUS, 'vs_monarch', 'speed', 'taken'],
    artefact: ['castPower', 'castWait', 'castCost', 'castTime', 'castRange', 'crit', 'shotSpeed', 'boomSize', 'quakeSize', ...VERSUS], pet: ['damage', 'petRest', 'petSpeed', 'crit', ...VERSUS, 'vs_monarch']
  };
  const ATTACK = ['damage', 'artefact', 'pet', 'finisher', 'storm', 'quake', 'boom', 'monarch', 'far'], DEFENCE = ['health', 'resist', 'resistShots', 'resistLow', 'resistStill', 'resistMonarch', 'regen', 'stillHeal', 'sap', 'food', 'lava', 'steady', 'safe', 'dashSafe'],
    REST = ['speed', 'dashWait', 'dodge', 'dashFar', 'maxStamina', 'stamina', 'maxMana', 'mana', 'thrift', 'recharge', 'leaves', 'magnet'], WATER = ['water', 'waterHeal', 'waterMana', 'waterStamina', 'waterResist'];
  const ICONS = { damage: 'might', artefact: 'orbs', pet: 'star', finisher: 'swap', storm: 'thunder', quake: 'fissure', boom: 'boom', monarch: 'target', far: 'arrow', health: 'heart', resist: 'guard', resistShots: 'guard', resistLow: 'guard', resistStill: 'guard', resistMonarch: 'guard', regen: 'heal', stillHeal: 'heal', sap: 'heal', food: 'heal', lava: 'flare',
    speed: 'haste', dashWait: 'haste', dodge: 'breath', dashFar: 'haste', maxStamina: 'breath', stamina: 'breath', maxMana: 'dew', mana: 'mana', thrift: 'mana', recharge: 'recharge', leaves: 'leaf', magnet: 'canopy',
    steady: 'guard', safe: 'guard', dashSafe: 'haste', water: 'soaked', waterHeal: 'soaked', waterMana: 'soaked', waterStamina: 'soaked', waterResist: 'soaked', crit: 'target', swingSpeed: 'haste', reach: 'arrow', reload: 'recharge', shotSpeed: 'arrow', boomSize: 'boom', quakeSize: 'fissure', stamCost: 'breath', vs_monarch: 'target', taken: 'guard',
    castPower: 'might', castWait: 'recharge', castCost: 'mana', castTime: 'still', castRange: 'orbs', petRest: 'recharge', petSpeed: 'haste', ...Object.fromEntries(VERSUS.map(k => [k, k.slice(3)])) };
  // These take something off a blow, and multiply instead of adding up. See `guarded` in rules.js.
  const SHARES = new Set(['resist', 'resistShots', 'resistLow', 'resistStill', 'resistMonarch', 'waterResist']);
  const LEAF = { health: 'heart', dashWait: 'quick', sap: 'sap' };
  const say = (key, v) => (WORDS[key] || Grow.PASSIVE[key])?.(v);

  // ---------- Adding up ----------
  const passives = it => it.trees.flatMap(t => DATA.trees[t.id].ups.slice(0, t.done)).filter(u => u.trigger === 'passive');
  // Trees often have their own words for a number, such as stabs for swings. One of those is borrowed, with the sum in it.
  function phrase(it, key, v) {
    for (const u of passives(it)) {
      const own = u.effect[key], n = own && pct(own);
      if (n && Object.keys(u.effect).length === 1 && u.text.split(n).length === 2 && !/another/i.test(u.text)) return u.text.replace(n, pct(v)).replace(/^(?=[\d.]+% more damage)/, 'Deals ');
    }
    return key === 'taken' ? say('resist', -v) : key === 'damage' ? `${Items.isWeapon(it) ? 'Deal' : 'It deals'} ${pct(v)} more damage` : say(key, v);
  }
  // What one of an item's own numbers comes to, with whatever everything else adds to it
  function own(g, it, key) {
    const k = Items.type(it), v = Items.bonus(it, key);
    if (Items.isWeapon(it)) return key === 'damage' ? v + Items.aid(g, 'damage') : key === 'stamCost' ? Math.min(0.7, v) : key === 'vs_monarch' ? v + Items.aid(g, 'monarch') : v;
    if (key === 'castCost') return k.fixed || !k.mana ? 0 : 1 - Rules.castCost(it, g) / k.mana;
    if (key === 'castWait') return k.wait ? 1 - Rules.castWait(g, it) / k.wait : 0;
    if (key === 'castPower') return v && v + Items.aid(g, 'artefact') + Items.aid(g, 'damage');
    if (key === 'damage') return v && v + Items.aid(g, 'pet');
    return key === 'petRest' ? Math.min(0.8, v) : v;
  }
  const row = (key, v, text) => ({ kind: 'stat', key, icon: ICONS[key], text, bad: key === 'taken' ? v > 0 : v < 0 });
  const stats = (g, it, keys = OWN[Items.type(it).cls] || []) => keys.map(k => [k, +own(g, it, k).toFixed(3)]).filter(([, v]) => Math.abs(v) > 0.004).map(([k, v]) => row(k, v, phrase(it, k, v)));

  // Everything that counts all the time, including the weapon in your hand
  function total(g, key) {
    const hand = Items.held(g);
    if (key === 'damage') return own(g, hand, 'damage');
    if (key === 'artefact') return Items.aid(g, 'artefact') + Items.aid(g, 'damage');
    if (key === 'monarch') return own(g, hand, 'vs_monarch');
    if (key === 'speed') return Items.aid(g, 'speed') + Items.bonus(hand, 'speed');
    if (SHARES.has(key)) return 1 - Items.shares(g, key).reduce((n, v) => n * (1 - Math.min(0.9, v)), 1) * (key === 'resist' ? 1 + Items.bonus(hand, 'taken') : 1);
    if (key === 'health') return Items.maxHealth(g) - DATA.player.hp;
    if (key === 'dashSafe') return Math.min(DATA.player.dashSafe, Items.aid(g, key));
    return Items.aid(g, key) + (LEAF[key] ? Items.blessing(g, LEAF[key]) : 0);
  }
  // [{ name, rows: [{ icon, text }] }]
  function totals(g) {
    const stops = Items.protection(g), hand = Items.held(g), rows = keys => keys.map(k => [k, total(g, k)]).filter(([, v]) => Math.abs(v) > 0.001).map(([k, v]) => ({ key: k, icon: ICONS[k], text: say(k, +v.toFixed(3)), bad: v < 0 }));
    const [first, ...rest] = ATTACK, swing = stats(g, hand, OWN.weapon.filter(k => !['damage', 'vs_monarch', 'speed', 'taken'].includes(k)));
    return [
      { name: `Attack, with your ${Items.type(hand).name.toLowerCase()}`, rows: [...rows([first]), ...swing, ...rows(rest)] },
      { name: 'Defence', rows: [...(stops > 0.001 ? [{ key: 'armour', icon: 'shell', text: `Your armour stops ${pct(+stops.toFixed(2))} of every blow` }] : []), ...rows(DEFENCE)] },
      { name: 'Everything else', rows: rows(REST) }, { name: 'In water', rows: rows(WATER) }
    ].filter(s => s.rows.length);
  }

  // Plain numbers are already in a sum somewhere, so only what's left needs its own line. Nothing counts on worn out items, which list everything.
  const EVERYONE = new Set([...ATTACK, ...DEFENCE, ...REST, ...WATER]);
  const summed = (effect, keys) => Object.keys(effect).every(k => keys.has(k));
  // What one item brings: its ethereal power, quirks, the upgrades grown on its trees, and the set steps that are open
  function fromItem(g, it) {
    const k = Items.type(it), off = Items.worn(it), mine = Items.isArmour(it) ? EVERYONE : new Set(OWN[k.cls]), rows = off || it === Items.held(g) || Items.isArmour(it) ? [] : stats(g, it), own = it.rarity === DATA.rarities.length - 1 && Items.powerOf(it);
    if (own) rows.push({ kind: 'power', name: own.name, text: own.text });
    const rift = Items.riftPower(it);
    if (rift) rows.push({ kind: 'rift', name: rift.name, text: rift.text });
    for (const [key, v] of Object.entries(k.wear || {})) if (off || !EVERYONE.has(key)) { const text = say(key, v); if (text) rows.push({ kind: 'wear', name: 'Built in', text }); }
    for (const q of it.quirks) if (off || !summed(DATA.quirks[q].effect, EVERYONE)) rows.push({ kind: 'quirk', name: DATA.quirks[q].name, text: DATA.quirks[q].text });
    for (const t of it.trees) for (const u of DATA.trees[t.id].ups.slice(0, t.done)) if (off || u.trigger !== 'passive' || !summed(u.effect, mine)) rows.push({ kind: 'tree', tree: t.id, name: u.name, text: u.text });
    if (k.set) { const step = Items.auraStep(g, k.set); for (const s of DATA.aura.branches[it.type]?.steps || []) if (s.at <= step && (off || s.trigger !== 'passive' || !summed(s.effect, mine))) rows.push({ kind: 'set', set: k.set, name: s.name, text: s.text }); }
    return rows;
  }
  // Every item in use, the weapon in hand first. Only the trees of the weapon you're holding change your swings.
  function items(g) {
    const hand = Items.held(g), all = [hand, ...Items.equipped(g).filter(it => it !== hand)];
    return all.map(it => ({ item: it, held: it === hand, off: Items.worn(it), idle: Items.isWeapon(it) && it !== hand, rows: fromItem(g, it) }));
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
  return { totals, total, items, charms, gifts, trial, events, now, say, KEYS: [...EVERYONE] };
})();
