// More kinds of armour: two extra for each part of the body, with 24 skill trees and 24 ethereal powers of their own.
// Every kind does something the moment it's worn (`wear`), and `plate` is how well it protects next to ordinary armour.
// The first three trees belong to that kind alone. An item's first tree is always one of those (`lead`), so its ethereals are its own.
{
  const on = (name, text, trigger, effect, condition) => ({ name, text, trigger, effect, ...(condition && { condition }) });
  const always = (name, text, effect) => ({ name, text, trigger: 'passive', effect });
  const tree = (name, element, ethereal, ups) => ({ name, element, ethereal, ups: ups.map(u => ({ ...u, element })) });
  const when = (trigger, effect, condition) => ({ trigger, effect, condition });
  const power = (name, text, ...ups) => ({ name, text, ups });
  const own = effect => ({ trigger: 'passive', effect });
  const kind = (part, plate, wear, name, text, trees, quirks, more) => ({ name, cls: 'armour', part, plate, wear, text, trees, quirks, lead: 3, ...more });

  Object.assign(DATA.types, {
    hood: kind('head', 0.6, { speed: 0.05, resistShots: 0.1 }, 'hood', 'Light cloth. You move 5% faster and shots hurt 10% less, but it protects little more than half as well as a helmet',
      ['firefly', 'owlight', 'wolfsong', 'stormbrow', 'nightveil', 'stagcrest'], ['fleetfooted', 'hearthkept', 'tireless'], { cloth: ['#7d8f6a', '#a9bb8c', '#55644a'] }),
    hat: kind('head', 0.5, { maxMana: 20, mana: 0.15 }, 'wizard hat', 'All mana, no metal. +20 maximum mana, which refills 15% faster, but it protects half as well as a helmet',
      ['moonwell', 'sparkbrim', 'raincall', 'skysight', 'nightveil', 'stagcrest'], ['deepminded', 'quickened', 'unbowed'], { cloth: ['#5a5f9e', '#8a90cf', '#3c3f70'] }),
    robe: kind('body', 0.5, { recharge: 0.1, thrift: 0.1 }, 'robe', 'For people who cast. Artefacts recharge 10% faster and cost 10% less mana, but it protects half as well as a chestpiece',
      ['starlace', 'frostsilk', 'mothwing', 'emberplate', 'oakskin', 'stonewall'], ['deepminded', 'hearthkept', 'quickened'], { cloth: ['#8a6a9e', '#b797c9', '#5f4670'] }),
    warplate: kind('body', 1.35, { speed: -0.07, steady: 0.25 }, 'warplate', 'As heavy as it looks. It protects a third better than a chestpiece and you’re harder to push, but you move 7% slower',
      ['dragonscale', 'ironclad', 'landslide', 'frostmail', 'oakskin', 'voidmantle'], ['ironwilled', 'steadfast', 'oxhearted']),
    kilt: kind('legs', 0.6, { stamina: 0.15, dodge: 0.1 }, 'kilt', 'Room to move. Stamina refills 15% faster and dodges cost 10% less, but it protects little more than half as well as leggings',
      ['gustpleat', 'briarknit', 'stormjig', 'riverguard', 'serpentscale', 'dreamweave'], ['tireless', 'fleetfooted', 'unbowed'], { cloth: ['#a8484f', '#d97a72', '#6e2c3a'] }),
    waders: kind('legs', 0.85, { water: 0.3, waterHeal: 2, lava: 0.25 }, 'waders', 'Made for wet places. You move 30% faster in water, it heals you, and fire and lava hurt 25% less',
      ['reedwader', 'bogwalker', 'icewader', 'longstride', 'earthbound', 'stormweave'], ['tidebound', 'oxhearted', 'steadfast'], { pair: true, cloth: ['#5f8a7a', '#8fbaa4', '#3e5f55'] }),
    sandals: kind('feet', 0.5, { speed: 0.08 }, 'sandals', 'Hardly there at all. You move 8% faster, but they protect half as well as boots',
      ['sunstride', 'cloudstep', 'wayfarer', 'frosttread', 'shadowstep', 'starstep'], ['lightstep', 'fleetfooted', 'cindersoled'], { pair: true, cloth: ['#b98a55', '#e0b980', '#7a5636'] }),
    sabatons: kind('feet', 1.35, { speed: -0.04, slowproof: 1 }, 'sabatons', 'Steel shoes. They protect a third better than boots and nothing can slow you, but you move 4% slower',
      ['ironmarch', 'meteorite', 'glacier', 'embertread', 'shadowstep', 'rootwalker'], ['steadfast', 'ironwilled', 'cindersoled'], { pair: true })
  });

  Object.assign(DATA.trees, {
    // ---------- Hood ----------
    firefly: tree('Firefly', 'Flame', 'Summer Lantern', [
      always('Warm glow', 'Heal 0.6 health a second while an enemy burns near you', { burnHeal: 0.6 }),
      always('Night light', 'Move 4% faster', { speed: 0.04 }),
      on('Kindled', 'Getting hurt sets the nearest enemy alight', 'onHurt', { type: 'status', status: 'burning', time: 3, power: 6 }),
      always('Moth to flame', 'Take 10% less damage while an enemy burns near you', { resistBurning: 0.1 }),
      always('Bask', 'Burning heals you for 2 health a second', { lavaHeal: 2 })]),
    owlight: tree('Owlight', 'Gust', 'Silent Wing', [
      always('Soft feathers', 'Dodges cost 10% less stamina', { dodge: 0.1 }),
      on('Swoop', 'Dodging makes you 15% faster for 1.5 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.15, time: 1.5 }),
      always('Night eyes', 'Shots hurt you 15% less', { resistShots: 0.15 }),
      on('Fresh hunt', 'Kills give 10 stamina', 'onKill', { type: 'stamina', power: 10 }),
      on('Talons', 'Every 3rd dodge makes you hit 45% harder for 1.5 s', 'onDash', { type: 'buff', buff: 'might', power: 0.45, time: 1.5 }, { every: 3 })]),
    wolfsong: tree('Wolfsong', 'Frost', 'Winter Wolf', [
      always('Thick fur', '+10 maximum health', { health: 10 }),
      on('Cold breath', 'Getting hurt chills nearby enemies for 3 s', 'onHurt', { type: 'status', status: 'chilled', time: 3, radius: 70 }),
      always('Pack hunter', 'Take 3% less damage for each chilled enemy near you, up to 12%', { perChilled: 0.03 }),
      always('Snow paws', 'Nothing can slow you', { slowproof: 1 }),
      on('Hungry winter', 'Kills heal you a little', 'onKill', { type: 'heal', power: 3 })]),

    // ---------- Wizard hat ----------
    moonwell: tree('Moonwell', 'Mind', 'Full Moon', [
      always('Moonlit', '+15 maximum mana', { maxMana: 15 }),
      on('Silver drops', 'Kills give 5 mana', 'onKill', { type: 'mana', power: 5 }),
      always('High tide', 'Mana refills 20% faster', { mana: 0.2 }),
      on('Moon’s favour', 'Casting anything heals you a little', 'onCast', { type: 'heal', power: 2 }),
      always('Clear night', 'Artefacts and pets cost 15% less mana', { thrift: 0.15 })]),
    sparkbrim: tree('Sparkbrim', 'Thunder', 'Storm Crown', [
      always('Static brim', 'Artefacts recharge 8% faster', { recharge: 0.08 }),
      on('Short fuse', 'Getting hurt stuns the nearest enemy for 0.8 s', 'onHurt', { type: 'stun', time: 0.8 }),
      always('Live thoughts', 'Mana refills 15% faster', { mana: 0.15 }),
      on('Afterspark', 'Kills recharge your artefacts by 0.5 s', 'onKill', { type: 'cool', power: 0.5 }),
      on('Ground wire', 'Casting anything stuns the nearest enemy for 1 s', 'onCast', { type: 'stun', time: 1 }, { wait: 2 })]),
    raincall: tree('Raincall', 'Wave', 'First Rain', [
      always('Puddle jumper', 'Move 25% faster in water', { water: 0.25 }),
      on('Drizzle', 'Casting anything leaves a puddle that soaks enemies and heals you like water', 'onCast', { type: 'puddle', life: 5 }, { wait: 1.5 }),
      always('Sweet rain', 'Water heals you for 3 health a second', { waterHeal: 3 }),
      always('Reflections', 'Mana refills 60% faster in water', { waterMana: 0.6 }),
      on('Under the weather', 'Every 4th cast sends waves out on every side', 'onCast', { type: 'tide', count: 5, power: 11, push: 180 }, { every: 4 })]),

    // ---------- Robe ----------
    starlace: tree('Starlace', 'Plasma', 'Night Sky', [
      always('Stitched stars', '+15 maximum mana', { maxMana: 15 }),
      always('Orbit', 'Artefacts recharge 10% faster', { recharge: 0.1 }),
      on('Afterglow', 'Casting anything makes you 15% faster for 2 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.15, time: 2 }),
      on('Stardust', 'Kills give 6 mana', 'onKill', { type: 'mana', power: 6 }),
      on('Constellation', 'Casting anything gives you a barrier that absorbs 8 damage', 'onCast', { type: 'barrier', power: 8, time: 6 })]),
    frostsilk: tree('Frostsilk', 'Frost', 'Snow Queen', [
      on('Cold shoulder', 'Getting hurt chills nearby enemies for 3 s', 'onHurt', { type: 'status', status: 'chilled', time: 3, radius: 70 }),
      always('Snowed in', 'Take 3% less damage for each chilled enemy near you, up to 12%', { perChilled: 0.03 }),
      always('Clear head', 'Mana refills 20% faster', { mana: 0.2 }),
      on('Frozen moment', 'Getting hurt gives 12 mana', 'onHurt', { type: 'mana', power: 12 }),
      on('Glass coat', 'Every 3rd cast freezes the nearest enemy for 2 s', 'onCast', { type: 'stun', time: 2 }, { every: 3 })]),
    mothwing: tree('Mothwing', 'Void', 'Moonlit Moth', [
      always('Dusty wings', 'Move 4% faster', { speed: 0.04 }),
      on('Flutter', 'Dodging gives 3 mana', 'onDash', { type: 'mana', power: 3 }),
      always('Hard to catch', 'Stay untouchable for 0.2 s longer after a blow', { safe: 0.2 }),
      on('Fading light', 'Getting hurt withers the nearest enemy for 4 s', 'onHurt', { type: 'status', status: 'withered', time: 4 }),
      always('Last light', 'Take 25% less damage below half health', { resistLow: 0.25 })]),

    // ---------- Warplate ----------
    dragonscale: tree('Dragonscale', 'Flame', 'Dragon Heart', [
      always('Scaled', 'Fire and lava hurt you 50% less', { lava: 0.5 }),
      always('Warm blood', 'Burning heals you for 1.5 health a second', { lavaHeal: 1.5 }),
      on('Hot temper', 'Getting hurt sets everything near you alight', 'onHurt', { type: 'status', status: 'burning', time: 3, power: 5, radius: 60 }),
      always('Lava dancer', 'Move 20% faster while you burn', { lavaSpeed: 0.2 }),
      on('Dragon’s breath', 'Getting hurt bursts into flame around you', 'onHurt', { type: 'nova', power: 14, radius: 65, push: 160, status: 'burning', time: 3, dot: 6 }, { wait: 2 })]),
    ironclad: tree('Ironclad', 'Metal', 'Iron Giant', [
      always('Riveted', 'Take 4% less damage', { resist: 0.04 }),
      always('Well fed', '+10 maximum health', { health: 10 }),
      always('Braced', 'Take 15% less damage from monarchs and bosses', { resistMonarch: 0.15 }),
      on('Clang', 'Getting hurt throws nearby enemies back', 'onHurt', { type: 'nova', power: 7, radius: 60, push: 300 }, { wait: 3 }),
      always('Double plated', 'Take another 6% less damage', { resist: 0.06 })]),
    landslide: tree('Landslide', 'Earth', 'Falling Mountain', [
      always('Boulder', 'Blows knock you back 40% less', { steady: 0.4 }),
      on('Rubble', 'Getting hurt shakes the ground around you', 'onHurt', { type: 'quake', power: 8, radius: 50 }),
      always('Rock solid', '+10 maximum health', { health: 10 }),
      on('Gathering stones', 'Getting hurt cuts damage by 20% for 3 s', 'onHurt', { type: 'buff', buff: 'guard', power: 0.2, time: 3 }),
      on('Rockfall', 'Every 3rd blow you take stuns everything around you for 1.5 s', 'onHurt', { type: 'nova', power: 8, radius: 80, stun: 1.5 }, { every: 3 })]),

    // ---------- Kilt ----------
    gustpleat: tree('Gustpleat', 'Gust', 'Highland Gale', [
      always('Fresh air', 'Stamina refills 15% faster', { stamina: 0.15 }),
      always('Free knees', 'Move 5% faster', { speed: 0.05 }),
      on('Tailwind', 'Kills make you 15% faster for 2 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.15, time: 2 }),
      always('Long stride', 'Dodges carry you 15% further', { dashFar: 0.15 }),
      always('Hill runner', '+25 maximum stamina', { maxStamina: 25 })]),
    briarknit: tree('Briarknit', 'Nature', 'Wild Rose', [
      always('Woven roots', 'Heal 0.4 health a second', { regen: 0.4 }),
      on('Prickly', 'Getting hurt poisons the nearest enemy', 'onHurt', { type: 'status', status: 'poisoned', time: 4, power: 6 }),
      always('Picnic', 'Food heals 25% more', { food: 0.25 }),
      on('Overgrown', 'Dodging leaves moss that slows enemies', 'onDash', { type: 'moss', power: 2, radius: 24, life: 3 }, { wait: 1.5 }),
      on('Rose garden', 'Every 5th kill grows a ring of roses that heals you while you stand in it', 'onKill', { type: 'field', power: 0, radius: 36, life: 6, heal: 5, self: true }, { every: 5 })]),
    stormjig: tree('Stormjig', 'Thunder', 'Storm Dancer', [
      on('Quick step', 'Dodging recharges your artefacts by 0.3 s', 'onDash', { type: 'cool', power: 0.3 }),
      always('Keep the beat', 'Dodge recharges 10% faster', { dashWait: 0.1 }),
      always('Charged heels', 'Stamina refills 15% faster', { stamina: 0.15 }),
      on('Stamp', 'Every 3rd dodge stuns everything around you for 0.8 s', 'onDash', { type: 'nova', power: 5, radius: 55, stun: 0.8 }, { every: 3 }),
      always('Encore', 'Dodges cost 20% less stamina', { dodge: 0.2 })]),

    // ---------- Waders ----------
    reedwader: tree('Reedwader', 'Wave', 'Lake Spirit', [
      on('Splash', 'Dodging leaves a puddle that soaks enemies and heals you like water', 'onDash', { type: 'puddle', life: 3 }, { wait: 1 }),
      always('Rubber soles', 'Move 30% faster in water', { water: 0.3 }),
      always('Clean water', 'Water heals you for 3 health a second', { waterHeal: 3 }),
      always('Still waters', 'Stamina refills 50% faster in water', { waterStamina: 0.5 }),
      on('Pond life', 'Getting hurt calls three frog spirits that jump on enemies. Ready every 5 s', 'onHurt', { type: 'spirits', count: 3, power: 8, hits: 3 }, { wait: 5 })]),
    bogwalker: tree('Bogwalker', 'Venom', 'Marsh Light', [
      always('Mudproof', 'Nothing can slow you', { slowproof: 1 }),
      on('Bog water', 'Getting hurt poisons the nearest enemy', 'onHurt', { type: 'status', status: 'poisoned', time: 4, power: 6 }),
      always('Used to it', 'Take 2% less damage for each effect on enemies near you, up to 12%', { perStatus: 0.02 }),
      always('Thick skin', '+10 maximum health', { health: 10 }),
      on('Swamp gas', 'Every 4th kill goes up in a great burst of marsh gas', 'onKill', { type: 'boom', power: 22, radius: 50 }, { every: 4 })]),
    icewader: tree('Icewader', 'Frost', 'Frozen Lake', [
      on('Cold feet', 'Dodging chills enemies you pass', 'onDash', { type: 'status', status: 'chilled', time: 2.5, radius: 45 }),
      always('Patience', 'Standing still for a second heals 1.5 health a second', { stillHeal: 1.5 }),
      always('Wrapped up', 'Take 10% less damage while you stand still', { resistStill: 0.1 }),
      always('Good catch', 'Food heals 25% more', { food: 0.25 }),
      on('Thin ice', 'Every 3rd blow you take freezes everything around you for 1.2 s', 'onHurt', { type: 'nova', power: 6, radius: 75, stun: 1.2 }, { every: 3 })]),

    // ---------- Sandals ----------
    sunstride: tree('Sunstride', 'Flame', 'Summer Sun', [
      always('Hot sand', 'Fire and lava hurt you 50% less', { lava: 0.5 }),
      always('Quick, quick', 'Move 15% faster while you burn', { lavaSpeed: 0.15 }),
      on('Beach day', 'Dodging makes you 15% faster for 1.5 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.15, time: 1.5 }),
      always('Tanned', '+10 maximum health', { health: 10 }),
      on('Sandstorm', 'Every 4th dodge kicks up a sandstorm that follows you for 3 s', 'onDash', { type: 'field', power: 7, radius: 42, life: 3, follow: true }, { every: 4 })]),
    cloudstep: tree('Cloudstep', 'Gust', 'Cloud Nine', [
      always('Barely there', 'Dodges cost 15% less stamina', { dodge: 0.15 }),
      always('Drifting', 'Move 4% faster', { speed: 0.04 }),
      always('Long float', 'Dodges carry you 20% further', { dashFar: 0.2 }),
      always('Soft landing', 'Stay untouchable for 0.1 s after a dodge', { dashSafe: 0.1 }),
      always('Sky high', 'Move another 6% faster', { speed: 0.06 })]),
    wayfarer: tree('Wayfarer', 'Nature', 'Open Road', [
      always('Good legs', 'Stamina refills 15% faster', { stamina: 0.15 }),
      always('Gatherer', 'Leaves come to you from twice as far', { magnet: 1 }),
      always('Packed lunch', 'Food heals 25% more', { food: 0.25 }),
      always('Rested', 'Heal 6 more after every wave', { sap: 6 }),
      on('Second breakfast', 'Eating makes you 30% faster for 6 s', 'onFood', { type: 'buff', buff: 'haste', power: 0.3, time: 6 })]),

    // ---------- Sabatons ----------
    ironmarch: tree('Ironmarch', 'Metal', 'Iron Tide', [
      always('In step', 'Take 4% less damage', { resist: 0.04 }),
      always('Heavy boots', 'Blows knock you back 40% less', { steady: 0.4 }),
      always('Full pack', '+20 maximum stamina', { maxStamina: 20 }),
      on('Forward', 'Getting hurt gives 20 stamina', 'onHurt', { type: 'stamina', power: 20 }),
      on('Parade ground', 'Every 3rd dodge shakes the ground hard around you', 'onDash', { type: 'quake', power: 14, radius: 62 }, { every: 3 })]),
    meteorite: tree('Meteorite', 'Plasma', 'Falling Star', [
      always('Star iron', '+10 maximum health', { health: 10 }),
      on('Crater', 'Getting hurt shakes the ground around you', 'onHurt', { type: 'quake', power: 8, radius: 45 }),
      always('Escape speed', 'Dodge recharges 10% faster', { dashWait: 0.1 }),
      on('Bright trail', 'Dodging gives 3 mana', 'onDash', { type: 'mana', power: 3 }),
      on('Touchdown', 'Every 3rd dodge lands with a blast around you', 'onDash', { type: 'nova', power: 16, radius: 55, push: 200 }, { every: 3 })]),
    glacier: tree('Glacier', 'Frost', 'Moving Mountain', [
      on('Creeping cold', 'Getting hurt chills nearby enemies for 3 s', 'onHurt', { type: 'status', status: 'chilled', time: 3, radius: 70 }),
      always('Deep freeze', 'Take 3% less damage for each chilled enemy near you, up to 12%', { perChilled: 0.03 }),
      always('Slow and steady', '+10 maximum health', { health: 10 }),
      always('Unhurried', 'Take 10% less damage while you stand still', { resistStill: 0.1 }),
      on('Calving', 'Every 3rd blow you take drops three blocks of ice on nearby enemies', 'onHurt', { type: 'meteor', power: 18, radius: 36, count: 3 }, { every: 3 })])
  });

  const POWERS = {
    firefly: power('Lantern Festival', 'Every kill lets two fireflies out to hunt the next enemy', when('onKill', { type: 'spirits', count: 2, power: 8, hits: 3 })),
    owlight: power('Night Flight', 'Every kill makes you 35% faster for 3 s and recharges your artefacts by 1 s', when('onKill', { type: 'buff', buff: 'haste', power: 0.35, time: 3 }), when('onKill', { type: 'cool', power: 1 })),
    wolfsong: power('The Long Howl', 'Getting hurt freezes everything near you for 1.2 s and makes you 30% faster for 3 s. Ready every 6 s', when('onHurt', { type: 'nova', power: 8, radius: 85, stun: 1.2 }, { wait: 6 }), when('onHurt', { type: 'buff', buff: 'haste', power: 0.3, time: 3 }, { wait: 6 })),
    moonwell: power('Moonrise', 'Half of every blow is paid for with mana, and getting hurt gives 8 mana', own({ manaShield: 0.5 }), when('onHurt', { type: 'mana', power: 8 })),
    sparkbrim: power('Bolt From Blue', 'Casting anything calls lightning on every enemy near you. Ready every 2 s', when('onCast', { type: 'strikeAll', power: 12, radius: 110 }, { wait: 2 })),
    raincall: power('Blessed Rain', 'Casting anything brings rain that follows you and heals you for 3 s. Ready every 5 s', when('onCast', { type: 'field', power: 0, radius: 32, life: 3, heal: 5, follow: true }, { wait: 5 })),
    starlace: power('Starfall Waltz', 'Casting anything brings three stars down on nearby enemies. Ready every 2 s', when('onCast', { type: 'meteor', power: 15, radius: 32, count: 3 }, { wait: 2 })),
    frostsilk: power('Royal Winter', 'Casting anything freezes everything near you for 1.2 s. Ready every 5 s', when('onCast', { type: 'nova', power: 8, radius: 85, stun: 1.2 }, { wait: 5 })),
    mothwing: power('Vanishing Act', 'Casting anything hides you for 1 s, when nothing can hurt you. Ready every 8 s', when('onCast', { type: 'veil', time: 1, power: 0.3 }, { wait: 8 })),
    dragonscale: power('Bath of Fire', 'Fire and lava heal you for 6 health a second instead of hurting you', own({ fireproof: 1, lavaHeal: 6 })),
    ironclad: power('Never Bend', 'Take 12% less damage, and no blow can push you while you stand still', own({ resist: 0.12, stillSteady: 1 })),
    landslide: power('Avalanche', 'Getting hurt brings the ground down on everything near you. Ready every 3 s', when('onHurt', { type: 'quake', power: 24, radius: 85 }, { wait: 3 })),
    gustpleat: power('Highland Charge', 'Dodging makes you 40% faster for 2 s', when('onDash', { type: 'buff', buff: 'haste', power: 0.4, time: 2 })),
    briarknit: power('Bed of Roses', 'Getting hurt grows a ring of thorns that roots whatever steps on it. Ready every 3 s', when('onHurt', { type: 'field', power: 10, radius: 34, life: 7, snare: true, time: 1.6, self: true }, { wait: 3 })),
    stormjig: power('Lightning Reel', 'Every 2nd dodge calls lightning on every enemy near you', when('onDash', { type: 'strikeAll', power: 14, radius: 100 }, { every: 2 })),
    reedwader: power('Wherever Rivers Run', 'Water heals you for 8 health a second, and dodging always leaves some behind', own({ waterHeal: 8 }), when('onDash', { type: 'puddle', life: 5 })),
    bogwalker: power('Will of Wisps', 'Dodging leaves a cloud of marsh gas that poisons whatever follows you', when('onDash', { type: 'field', power: 5, radius: 36, life: 4, status: 'poisoned', self: true }, { wait: 1 })),
    icewader: power('Winter Lake', 'Getting hurt freezes the ground around you, which chills everything on it. Ready every 3 s', when('onHurt', { type: 'field', power: 6, radius: 60, life: 5, status: 'chilled', self: true }, { wait: 3 })),
    sunstride: power('Walk on Fire', 'Fire and lava can’t hurt you, and you move 45% faster while you burn', own({ fireproof: 1, lavaSpeed: 0.45 })),
    cloudstep: power('Walk on Air', 'Move 18% faster, always', own({ speed: 0.18 })),
    wayfarer: power('Miles to Go', 'Dodging heals you a little. Ready every 1.5 s', when('onDash', { type: 'heal', power: 3 }, { wait: 1.5 })),
    ironmarch: power('Hold the Line', 'Take 7% less damage for each enemy near you, up to 28%', own({ resistCrowd: 0.07 })),
    meteorite: power('Impact', 'Dodging lands with a blast that throws enemies back. Ready every 2 s', when('onDash', { type: 'nova', power: 20, radius: 65, push: 280 }, { wait: 2 })),
    glacier: power('Ice Age', 'Getting hurt gives you a barrier that absorbs 22 damage. Ready every 5 s', when('onHurt', { type: 'barrier', power: 22, time: 6 }, { wait: 5 }))
  };
  for (const [id, p] of Object.entries(POWERS)) DATA.powers[id] = { ...p, ups: p.ups.map(u => ({ ...u, element: DATA.trees[id].element })) };

  Object.assign(DATA.tales.items, {
    hood: 'Everyone looks wiser with their face in shadow. Nobody can see you guessing.',
    hat: 'Pointy, so the ideas have somewhere to go.',
    robe: 'Pockets on the inside. Snacks in the pockets.',
    warplate: 'Comes with its own echo.',
    kilt: 'Breezy. Heroically breezy.',
    waders: 'Keep the river out. Keep everything else in, sadly.',
    sandals: 'Worn without socks. This was a hard rule to agree on.',
    sabatons: 'Sneaking is still possible, if everyone agrees to pretend.'
  });
  Object.assign(DATA.tales.ethereals, {
    firefly: 'They only came in for a rest. Now they’re redecorating.',
    owlight: 'Turns your head all the way round. Please don’t test this.',
    wolfsong: 'Every dog in the village is suddenly very polite to you.',
    moonwell: 'The moon would like its reflection back when you’re finished.',
    sparkbrim: 'The tallest thing in any field. What could go wrong?',
    raincall: 'Your garden has never looked better. Your washing has.',
    starlace: 'Somebody unpicked the sky for this. Astronomers are furious.',
    frostsilk: 'She never raises her voice. She just lowers the room.',
    mothwing: 'Beautiful, mysterious, and completely helpless near a candle.',
    dragonscale: 'The dragon is fine. It was having a clear-out.',
    ironclad: 'Built for someone much larger. You’re welcome to grow into it.',
    landslide: 'A mountain sat down one day, and this is where it sat.',
    gustpleat: 'The wind has asked you to stop picking fights with it.',
    briarknit: 'Lovely to look at. Terrible to sit down in.',
    stormjig: 'You can’t stop dancing. The floor would like you to.',
    reedwader: 'The lake lets you borrow it. The frogs want a word about rent.',
    bogwalker: 'Follow the pretty light, said nobody who came back.',
    icewader: 'You caught a cold. It was this big.',
    sunstride: 'Holiday footwear for places that shouldn’t have beaches.',
    cloudstep: 'You haven’t touched the ground since Tuesday.',
    wayfarer: 'They know the way. They won’t tell you, but they know.',
    ironmarch: 'One pair of boots, somehow marching in formation.',
    meteorite: 'Made from a wish that somebody forgot to duck.',
    glacier: 'It will get there. It has never once been late, only early for the next age.'
  });
}
