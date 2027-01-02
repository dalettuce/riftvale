// The Aura set: five items and four pieces of armour, won by playing together. Loads after wardrobe.js.
// One piece is weaker than ordinary gear. Every other piece you use yourself makes all of them stronger,
// and opens the next step of the branch that belongs to each item.
{
  const on = (name, text, trigger, effect, condition) => ({ name, text, trigger, effect, ...(condition && { condition }) });
  const always = (name, text, effect) => ({ name, text, trigger: 'passive', effect });
  const tree = (name, element, ethereal, ups) => ({ name, element, ethereal, ups: ups.map(u => ({ ...u, element })) });
  const when = (trigger, effect, condition) => ({ trigger, effect, condition });

  DATA.aura = {
    // How strong Aura items are with one step of the set, and what each further step adds
    base: 0.75, each: 0.1, full: 7,
    // Long runs win stronger pieces: this much more gear score for every floor past the shortest run
    depth: { each: 0.015, most: 0.75, luck: 0.01, luckiest: 0.4 }, // Every extra floor also makes a piece one tier rarer 1% of the time
    // The tiers a team can win, by how good your own gear is, so that everybody meets them in turn
    prize: [{ level: 1, odds: [60, 32, 8, 0, 0] }, { level: 20, odds: [30, 40, 24, 6, 0] }, { level: 35, odds: [10, 28, 38, 20, 4] }, { level: 50, odds: [0, 12, 38, 38, 12] }, { level: 70, odds: [0, 0, 25, 50, 25] }, { level: 99, odds: [0, 0, 10, 50, 40] }],
    solo: 0.5, // In solo runs they only come as ethereals, this often compared with any other kind
    burst: { every: 3, radius: 92, power: 16, heal: 4 },
    // Every Aura item has a branch of its own, about one thing. `at` is how many pieces open each step.
    branches: {}
  };

  const gear = (name, text, more) => ({ name, aura: true, lead: 1, text, ...more });
  const worn = (part, name, text, wear, trees, quirks, ethereal) => gear(name, text, { cls: 'armour', part, plate: 0.85, wear, trees, quirks, ethereal, pair: part === 'legs' || part === 'feet', cloth: ['#7fc8e8', '#e6fbff', '#5a6fc0'] });
  Object.assign(DATA.types, {
    auralance: gear('Aura Lance', 'Long and narrow. The tip deals 50% more, so keep your distance. It grows with your Aura set', {
      cls: 'weapon', base: 11, stamina: 7, reach: 54, lunge: 60, arc: 0.44, swing: 0.24, from: 0.04, to: 0.16, drag: 0.55, front: 0.4, tip: { from: 0.64, more: 0.5 }, grows: 0.05, quickens: 0.04,
      swap: 'First thrust reaches half as far again', combo: [{ dmg: 1, push: 70, rest: 0.08 }, { dmg: 1, push: 70, rest: 0.08 }, { dmg: 2, push: 200, rest: 0.24, arc: 1.5 }],
      trees: ['dawnpoint', 'stormcaller', 'tidecutter', 'emberedge', 'duskblade', 'winterguard'], quirks: ['showstopper', 'kingbreaker', 'lightstep'], ethereal: 'First Light' }),
    auraboomerang: gear('Aura Boomerang', 'Flies out in a curve and comes back, cutting through everything both ways', {
      cls: 'weapon', base: 16, stamina: 8, reach: 135, swing: 0.18, from: 0.05, drag: 0.7, front: 0.4, ammo: 1, reload: 2.4, shot: 'boomerang', shotSpeed: 270, shotLife: 0.5, unit: 'Boomerangs',
      swap: 'First throw deals 60% more', primed: 0.6, combo: [{ dmg: 1, push: 45, rest: 0.2 }],
      trees: ['homespun', 'frostmark', 'thunderbolt', 'sunpiercer', 'siegebreaker', 'nightwatch'], quirks: ['longsight', 'trickster', 'lightstep'], ethereal: 'Long Way Home' }),
    aurapulser: gear('Aura Pulser', 'An energy cannon. Its slow spheres of light burst over a wide area', {
      cls: 'weapon', base: 7, stamina: 9, reach: 170, swing: 0.2, from: 0.07, drag: 0.5, front: 0.6, ammo: 4, reload: 1.15, shot: 'aura', shotSpeed: 125, shotLife: 1.35, unit: 'Charge', boom: { power: 15, radius: 42 }, grows: 0.05,
      swap: 'First sphere bursts twice as wide', combo: [{ dmg: 1, push: 40, rest: 0.34 }],
      trees: ['pulsewave', 'slamdunk', 'hothand', 'galefletcher', 'thunderdrop', 'tidebreaker'], quirks: ['volatile', 'deepquiver', 'brimming'], ethereal: 'Heart of Stars' }),
    auradome: gear('Aura Dome', 'A wide dome of light. Nothing inside it can burn, poison, slow or snare you or your friends', {
      cls: 'artefact', mana: 35, wait: 15, time: 7, range: 88, grows: 0.05,
      trees: ['stillglass', 'bulwark', 'catalyst', 'verdance', 'quakeheart', 'sunfire'], quirks: ['quickened', 'brimming', 'oxhearted'], ethereal: 'Second Sky' }),
    aurahealer: gear('Aura Healer', 'Heals whoever in your team has the least health, all the way to full. Always costs 100 mana', {
      cls: 'artefact', mana: 100, fixed: true, wait: 80, range: 0, grows: 0.05,
      trees: ['mercy', 'deepwinter', 'zephyr', 'verdance', 'bulwark', 'catalyst'], quirks: ['quickened', 'brimming', 'resonant'], ethereal: 'Morning Bell' }),
    auracirclet: worn('head', 'Aura Circlet', 'A ring of light that floats just above your ears. +10 maximum mana', { maxMana: 10 },
      ['halo', 'deepcurrent', 'stormbrow', 'skysight', 'nightveil', 'stagcrest'], ['deepminded', 'unbowed', 'quickened'], 'Halo of Dawn'),
    auramantle: worn('body', 'Aura Mantle', 'Woven from something that isn’t quite cloth. +10 maximum health', { health: 10 },
      ['lightweave', 'emberplate', 'frostmail', 'oakskin', 'stonewall', 'voidmantle'], ['oxhearted', 'ironwilled', 'steadfast'], 'Northern Sky'),
    auragreaves: worn('legs', 'Aura Greaves', 'Light enough to forget about. Stamina refills 8% faster', { stamina: 0.08 },
      ['shimmerstep', 'riverguard', 'earthbound', 'stormweave', 'serpentscale', 'longstride'], ['tireless', 'tidebound', 'quickened'], 'Dancing Lights'),
    aurastriders: worn('feet', 'Aura Striders', 'They leave a glow behind for a second. You move 3% faster', { speed: 0.03 },
      ['lightfoot', 'embertread', 'starstep', 'frosttread', 'shadowstep', 'rootwalker'], ['lightstep', 'fleetfooted', 'cindersoled'], 'Dawnrunners')
  });

  Object.assign(DATA.trees, {
    dawnpoint: tree('Dawnpoint', 'Mind', 'First Light', [
      always('Long morning', 'Swings reach 10% further', { reach: 0.1 }),
      on('Glint', 'Every 5th hit gives you 6 stamina', 'onHit', { type: 'stamina', power: 6 }, { every: 5 }),
      always('Keen light', '10% chance to deal double damage', { crit: 0.1 }),
      on('Warm hands', 'Kills heal you a little', 'onKill', { type: 'heal', power: 3 }),
      on('Sunbeam', 'Combos fire a beam of light', 'onFinisher', { type: 'ray', power: 15, length: 130, width: 7 })]),
    homespun: tree('Homespun', 'Gust', 'Long Way Home', [
      always('Good arm', 'It flies 20% faster and further', { shotSpeed: 0.2 }),
      on('Tailwind', 'Kills make you 20% faster for 2 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.2, time: 2 }),
      always('Clean catch', 'Throw 12% faster', { swingSpeed: 0.12 }),
      always('Wide curve', 'Deal 15% more damage', { damage: 0.15 }),
      on('Whirlwind', 'Every 4th throw sets three blades circling you for 4 s', 'onShoot', { type: 'orbit', count: 3, power: 10, life: 4 }, { every: 4 })]),
    pulsewave: tree('Pulsewave', 'Plasma', 'Heart of Stars', [
      always('Bigger glow', 'Bursts reach 15% further', { boomSize: 0.15 }),
      on('Recycled light', 'Kills give 8 mana', 'onKill', { type: 'mana', power: 8 }),
      always('Spare cell', 'Carry one more charge', { ammo: 1 }),
      always('Fast charge', 'Charges refill 20% faster', { reload: 0.2 }),
      on('Afterpulse', 'Bursts leave a spark in every enemy, which goes off 1 s later', 'onBoom', { type: 'fuse', power: 18, radius: 40, time: 1 })]),
    stillglass: tree('Stillglass', 'Frost', 'Second Sky', [
      always('Lighter load', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Cold shoulder', 'Casting chills everything nearby for 3 s', 'onCast', { type: 'status', status: 'chilled', time: 3, radius: 90 }),
      always('Quick to rise', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Breathing room', 'Casting heals you a little', 'onCast', { type: 'heal', power: 4 }),
      on('Thick glass', 'Casting gives you a barrier that absorbs 20 damage', 'onCast', { type: 'barrier', power: 20, time: 7 })]),
    mercy: tree('Mercy', 'Mind', 'Morning Bell', [
      always('Practised hands', 'Recharges 10% faster', { castWait: 0.1 }),
      on('Second breath', 'Casting refills 40 stamina', 'onCast', { type: 'stamina', power: 40 }),
      on('Head start', 'Casting makes you 25% faster for 4 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.25, time: 4 }),
      always('House call', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Bedside manner', 'Casting pushes away everything near you', 'onCast', { type: 'nova', power: 14, radius: 90, push: 320 })]),
    halo: tree('Halo', 'Mind', 'Halo of Dawn', [
      always('Clear head', '+10 maximum mana', { maxMana: 10 }),
      always('Glowing', 'Mana refills 12% faster', { mana: 0.12 }),
      on('Sparks', 'Kills give 4 mana', 'onKill', { type: 'mana', power: 4 }),
      always('Bright idea', 'Artefacts and pets cost 10% less mana', { thrift: 0.1 }),
      always('Halo effect', 'Artefacts recharge 12% faster', { recharge: 0.12 })]),
    lightweave: tree('Lightweave', 'Thunder', 'Northern Sky', [
      always('Close stitch', '+12 maximum health', { health: 12 }),
      always('Soft landing', 'Blows knock you back 25% less', { steady: 0.25 }),
      on('Static', 'Getting hurt calls lightning on the nearest enemy', 'onHurt', { type: 'strike', power: 12 }),
      always('Silver lining', 'Take 6% less damage', { resist: 0.06 }),
      always('Slow dawn', 'Heal 0.8 health every second', { regen: 0.8 })]),
    shimmerstep: tree('Shimmerstep', 'Plasma', 'Dancing Lights', [
      always('Loose knees', '+12 maximum stamina', { maxStamina: 12 }),
      always('Easy rhythm', 'Stamina refills 12% faster', { stamina: 0.12 }),
      on('Encore', 'Kills give 6 stamina', 'onKill', { type: 'stamina', power: 6 }),
      always('Light on your feet', 'Dodges cost 12% less stamina', { dodge: 0.12 }),
      on('Flash', 'Every 4th dodge bursts with light', 'onDash', { type: 'nova', power: 16, radius: 60, push: 120 }, { every: 4 })]),
    lightfoot: tree('Lightfoot', 'Gust', 'Dawnrunners', [
      always('Glow in the dark', 'Move 4% faster', { speed: 0.04 }),
      always('Springy', 'Dodge again 12% sooner', { dashWait: 0.12 }),
      on('Slipstream', 'Dodging makes you 12% faster for 1.5 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.12, time: 1.5 }),
      always('Sure steps', 'Nothing can slow you', { slowproof: 1 }),
      always('Blink of an eye', 'Stay untouchable for 0.12 s after a dodge', { dashSafe: 0.12 })])
  });

  const branch = (about, ...steps) => ({ about, steps: steps.map(([name, text, trigger, effect, condition], i) => ({ at: i + 2, name, text, trigger, effect, ...(condition && { condition }), element: 'Aura' })) });
  DATA.aura.branches = {
    auralance: branch('Damage',
      ['Honed light', 'It deals 8% more damage', 'passive', { damage: 0.08 }],
      ['Momentum', 'Its kills make you hit 12% harder for 4 s', 'onKill', { type: 'buff', buff: 'might', power: 0.12, time: 4 }],
      ['Light leak', 'Every 6th hit fires a beam of light', 'onHit', { type: 'ray', power: 11, length: 110, width: 6 }, { every: 6 }],
      ['Weak spots', '10% chance to deal double damage', 'passive', { crit: 0.1 }],
      ['Giant slayer', 'It deals 20% more to monarchs and bosses', 'passive', { vs_monarch: 0.2 }],
      ['Pillars of Dawn', 'Combos call down three pillars of light on the enemy and its neighbours', 'onFinisherHit', { type: 'meteor', power: 20, radius: 36, count: 3 }, { wait: 0.5 }]),
    auraboomerang: branch('Numbers',
      ['Warmed up', 'Throw 6% faster', 'passive', { swingSpeed: 0.06 }],
      ['Chips of light', 'Every 5th hit throws out four splinters', 'onHit', { type: 'shards', power: 6, count: 4 }, { every: 5 }],
      ['A matching pair', 'You throw a second boomerang', 'passive', { ammo: 1 }],
      ['The more the merrier', 'It deals 4% more for each enemy near you, up to 16%', 'passive', { crowd: 0.04 }],
      ['Straight back out', 'Its kills hand you a boomerang at once', 'onKill', { type: 'arrows', power: 1 }],
      ['Northern Lights', 'Every 3rd throw sets three ribbons of light circling you for 5 s', 'onShoot', { type: 'orbit', count: 3, power: 13, life: 5 }, { every: 3 }]),
    aurapulser: branch('Control',
      ['Wider glow', 'Bursts reach 8% further', 'passive', { boomSize: 0.08 }],
      ['Soft landing', 'Bursts chill enemies for 2 s', 'onBoom', { type: 'status', status: 'chilled', time: 2 }],
      ['Trickle charge', 'Charges refill 12% faster', 'passive', { reload: 0.12 }],
      ['Dazed', 'Bursts stun the first enemy they catch for 0.7 s. Ready every 2 s', 'onBoom', { type: 'stun', time: 0.7 }, { once: true, wait: 2 }],
      ['Spare battery', 'Carry one more charge', 'passive', { ammo: 1 }],
      ['Collapsing Star', 'Bursts fold in on themselves and drag everything to the middle. Ready every 4 s', 'onBoom', { type: 'after', wait: 0.45, power: 28, radius: 95, push: -260, stun: 0.6, there: true }, { once: true, wait: 4 }]),
    auradome: branch('Protection',
      ['Lingering', 'It lasts 10% longer', 'passive', { castTime: 0.1 }],
      ['Welcome in', 'Casting gives your whole team a barrier that absorbs 8 damage', 'onCast', { type: 'barrier', power: 8, time: 8, all: true }],
      ['Wider sky', 'It covers 10% more ground', 'passive', { castRange: 0.1 }],
      ['Lighter roof', 'It costs 12% less mana', 'passive', { castCost: 0.12 }],
      ['Safe and sound', 'Casting cuts what your whole team takes by 15% for 6 s', 'onCast', { type: 'buff', buff: 'guard', power: 0.15, time: 6, all: true }],
      ['Keep Out', 'The dome throws enemies out six times, once a second', 'onCast', { type: 'pulses', count: 6, gap: 1, power: 7, radius: 92, push: 260, fixed: true }]),
    aurahealer: branch('Recovery',
      ['Fresh start', 'Casting gives everyone in your team 10 mana', 'onCast', { type: 'mana', power: 10, all: true }],
      ['Early bird', 'It recharges 8% faster', 'passive', { castWait: 0.08 }],
      ['On your feet', 'Casting makes your whole team 15% faster for 4 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.15, time: 4, all: true }],
      ['Deep breaths', 'Casting gives everyone in your team 30 stamina', 'onCast', { type: 'stamina', power: 30, all: true }],
      ['Quick rounds', 'It recharges another 10% faster', 'passive', { castWait: 0.1 }],
      ['Second Sunrise', 'Casting makes your whole team untouchable for 2 s', 'onCast', { type: 'safe', time: 2, all: true }]),
    auracirclet: branch('Mana',
      ['Bright spark', '+8 maximum mana', 'passive', { maxMana: 8 }],
      ['Clear channel', 'Mana refills 8% faster', 'passive', { mana: 0.08 }],
      ['Ready again', 'Artefacts recharge 8% faster', 'passive', { recharge: 0.08 }],
      ['Loose change', 'Artefacts and pets cost 8% less mana', 'passive', { thrift: 0.08 }],
      ['Shared thoughts', 'Casting anything gives your whole team 3 mana', 'onCast', { type: 'mana', power: 3, all: true }, { wait: 1 }],
      ['Wide Awake', 'Every 5th cast recharges all your artefacts by 6 s', 'onCast', { type: 'cool', power: 6 }, { every: 5 }]),
    auramantle: branch('Support',
      ['Good heart', '+8 maximum health', 'passive', { health: 8 }],
      ['Close together', 'Everyone in your team takes 3% less damage, you too', 'passive', { shelter: 0.03 }],
      ['Shoulder to lean on', 'Getting hurt heals your whole team a little. Ready every 3 s', 'onHurt', { type: 'heal', power: 2, all: true }, { wait: 3 }],
      ['Good news travels', 'Every 6th kill heals your whole team', 'onKill', { type: 'heal', power: 3, all: true }, { every: 6 }],
      ['Under one roof', 'Getting hurt gives your whole team a barrier that absorbs 8 damage. Ready every 6 s', 'onHurt', { type: 'barrier', power: 8, time: 6, all: true }, { wait: 6 }],
      ['Aurora', 'Ribbons of light circle you. Every 3 s they burst, hitting enemies, wiping out shots and healing everyone in your team close to you', 'passive', { aurora: 1 }]),
    auragreaves: branch('Stamina',
      ['Fresh legs', 'Stamina refills 6% faster', 'passive', { stamina: 0.06 }],
      ['Extra gear', '+10 maximum stamina', 'passive', { maxStamina: 10 }],
      ['Barely trying', 'Dodges cost 8% less stamina', 'passive', { dodge: 0.08 }],
      ['Keep going', 'Kills refill 6 stamina', 'onKill', { type: 'stamina', power: 6 }],
      ['Firm footing', 'Blows knock you back 25% less', 'passive', { steady: 0.25 }],
      ['Light Double', 'Dodging leaves a double made of light behind you, which bursts a moment later. Ready every 1.5 s', 'onDash', { type: 'after', wait: 0.7, power: 24, radius: 62, push: 200, clear: true }, { wait: 1.5 }]),
    aurastriders: branch('Speed',
      ['Light feet', 'Move 4% faster', 'passive', { speed: 0.04 }],
      ['Itching to go', 'Dodge again 6% sooner', 'passive', { dashWait: 0.06 }],
      ['No stopping', 'Nothing can slow you', 'passive', { slowproof: 1 }],
      ['Shake it off', 'Fire, poison and slowness wear off twice as fast', 'passive', { clear: 1 }],
      ['Chase', 'Kills make you 12% faster for 2 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.12, time: 2 }],
      ['Tailwind', 'Everyone in your team moves 10% faster, you too', 'passive', { tailwind: 0.1 }])
  };

  // What an ethereal piece does on top. These come from the kind of item, not from its first tree.
  Object.assign(DATA.signatures, {
    auralance: { name: 'Break of Day', text: 'Combos that land with the tip send a second lance of light through everything behind', ups: [when('onTip', { type: 'ray', power: 22, length: 170, width: 9 })] },
    auraboomerang: { name: 'Never Lost', text: 'Enemies it passes on the way back are dragged along with it', drag: 0.55 },
    aurapulser: { name: 'Gravity Well', text: 'Its spheres pull nearby enemies in as they drift past', pull: 58, range: 62 },
    auradome: { name: 'Unbroken Sky', text: 'Enemy shots fade as they cross the edge of the dome', stops: 1 },
    aurahealer: { name: 'All Together', text: 'It also gives everyone in the team a barrier that absorbs 30 damage', barrier: 30 },
    auracirclet: { name: 'Open Eye', text: 'Casting anything makes you hit 20% harder for 3 s', ups: [when('onCast', { type: 'buff', buff: 'might', power: 0.2, time: 3 })] },
    auramantle: { name: 'Curtain of Light', text: 'Every 12 s you gain a barrier that absorbs 14 damage', ups: [{ trigger: 'passive', effect: { ward: 12 } }] },
    auragreaves: { name: 'Second Wind', text: 'You can dodge a second time straight after the first', ups: [{ trigger: 'passive', effect: { twice: 1 } }] },
    aurastriders: { name: 'Trailing Dawn', text: 'Dodging leaves a trail of light that hurts enemies', ups: [when('onDash', { type: 'trail', power: 6, life: 2 })] }
  });

  Object.assign(DATA.tales.items, {
    auralance: 'Do not run with it. Do run at things with it.',
    auraboomerang: 'It always comes back, which is more than you can say for most of your socks.',
    aurapulser: 'Slow, bright and extremely loud when it arrives. Like a very good birthday.',
    auradome: 'Bring everyone inside. Wipe your feet.',
    aurahealer: 'It smells of clean sheets and somebody saying it’s going to be all right.',
    auracirclet: 'People keep asking whether you’ve done something with your hair.',
    auramantle: 'Machine wash only if the machine is your friend.',
    auragreaves: 'They hum a little when you’re happy.',
    aurastriders: 'Nobody has ever successfully sneaked anywhere in these.'
  });
  Object.assign(DATA.tales.ethereals, {
    dawnpoint: 'The first thing the morning touches, and it touches rather hard.',
    homespun: 'It has been round the whole world and says yours is the best bit.',
    pulsewave: 'There is a star in there. It’s small, and it’s doing its best.',
    stillglass: 'The weather inside is always lovely. The weather outside is your problem.',
    mercy: 'It rings once for each of you, and it never miscounts.',
    halo: 'It fits everyone. It has never fitted anyone who tried to take it.',
    lightweave: 'Somebody unpicked the northern lights, very carefully, and promised to put them back.',
    shimmerstep: 'They know the steps. You just have to keep up.',
    lightfoot: 'You arrive slightly before you set off.'
  });
}
