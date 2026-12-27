// Everything about armour: the four plain pieces (more kinds are in wardrobe.js), their quirks, 24 skill trees, 24 ethereal powers and their descriptions.
// Armour has its own four slots. Its upgrades keep you standing rather than making you hit harder.
// Passive upgrades here are added up over everything you wear by Items.aid in items.js.
{
  const on = (name, text, trigger, effect, condition) => ({ name, text, trigger, effect, ...(condition && { condition }) });
  const always = (name, text, effect) => ({ name, text, trigger: 'passive', effect });
  const tree = (name, element, ethereal, ups) => ({ name, element, ethereal, ups: ups.map(u => ({ ...u, element })) });
  const when = (trigger, effect, condition) => ({ trigger, effect, condition });
  const power = (name, text, ...ups) => ({ name, text, ups });
  const own = effect => ({ trigger: 'passive', effect });

  DATA.parts = { head: 'Head', body: 'Body', legs: 'Legs', feet: 'Feet' };
  // Armour rolls these instead of sharpness and knockback.
  DATA.armourStats = { protection: 'Less damage taken', vitality: 'Extra health', durability: 'Blows before it needs repair', effectiveness: 'Skill tree power' };
  // What the points are worth: protection on each piece by itself, health over all four. Each point does a little less than the one before.
  DATA.armour = { protect: { most: 0.12, half: 225 }, health: { most: 70, half: 650 }, resistCap: 0.55 };

  Object.assign(DATA.types, {
    helmet: { name: 'helmet', cls: 'armour', part: 'head', text: 'Worn on the head. Its trees look after your mana and your wits',
      trees: ['starcrown', 'deepcurrent', 'stormbrow', 'skysight', 'nightveil', 'stagcrest'], quirks: ['deepminded', 'unbowed', 'hearthkept'] },
    chest: { name: 'chestpiece', cls: 'armour', part: 'body', text: 'Worn on the body. Its trees soak up blows and answer them',
      trees: ['ironheart', 'emberplate', 'frostmail', 'oakskin', 'stonewall', 'voidmantle'], quirks: ['oxhearted', 'ironwilled', 'steadfast'] },
    leggings: { name: 'leggings', cls: 'armour', pair: true, part: 'legs', text: 'Worn on the legs. Their trees keep your stamina and cooldowns moving',
      trees: ['longstride', 'riverguard', 'earthbound', 'stormweave', 'serpentscale', 'dreamweave'], quirks: ['tireless', 'tidebound', 'quickened'] },
    boots: { name: 'boots', cls: 'armour', pair: true, part: 'feet', text: 'Worn on the feet. Their trees change how you dodge and move',
      trees: ['embertread', 'windwalker', 'frosttread', 'shadowstep', 'rootwalker', 'starstep'], quirks: ['lightstep', 'fleetfooted', 'cindersoled'] }
  });

  Object.assign(DATA.quirks, {
    deepminded: { name: 'Deep-minded', text: '+25 maximum mana', effect: { maxMana: 25 } },
    unbowed: { name: 'Unbowed', text: 'Take 4% less damage for each stunned enemy near you, up to 16%', effect: { perStunned: 0.04 } },
    hearthkept: { name: 'Hearthkept', text: 'Food heals 30% more', effect: { food: 0.3 } },
    ironwilled: { name: 'Iron-willed', text: 'Stay untouchable for 0.4 s longer after a blow', effect: { safe: 0.4 } },
    steadfast: { name: 'Steadfast', text: 'Blows knock you back half as far', effect: { steady: 0.5 } },
    tireless: { name: 'Tireless', text: 'Stamina refills 20% faster', effect: { stamina: 0.2 } },
    tidebound: { name: 'Tidebound', text: 'Water heals you for 3 health a second', effect: { waterHeal: 3 } },
    fleetfooted: { name: 'Fleet-footed', text: 'Move 6% faster', effect: { speed: 0.06 } },
    cindersoled: { name: 'Cinder-soled', text: 'Fire and lava hurt you 70% less', effect: { lava: 0.7 } }
  });

  Object.assign(DATA.trees, {
    // ---------- Helmet ----------
    starcrown: tree('Starcrown', 'Mind', 'Quiet Crown', [
      always('Clear night', '+15 maximum mana', { maxMana: 15 }),
      always('Stargazer', 'Mana refills 20% faster', { mana: 0.2 }),
      on('Falling light', 'Kills give 6 mana', 'onKill', { type: 'mana', power: 6 }),
      always('Second sky', 'Artefacts and pets cost 15% less mana', { thrift: 0.15 }),
      on('Astral mind', 'Casting anything gives you a barrier that absorbs 7 damage', 'onCast', { type: 'barrier', power: 7, time: 6 })]),
    deepcurrent: tree('Deepcurrent', 'Wave', 'Drowned Crown', [
      always('Salt blood', 'Water heals you for 4 health a second', { waterHeal: 4 }),
      always('Sea legs', 'Move 30% faster in water', { water: 0.3 }),
      on('Spring tide', 'Getting hurt leaves a puddle that soaks enemies and heals you like water', 'onHurt', { type: 'puddle', life: 6 }),
      always('Undersea calm', 'Mana refills 60% faster in water', { waterMana: 0.6 }),
      always('Child of the deep', 'Take 25% less damage in water', { waterResist: 0.25 })]),
    stormbrow: tree('Stormbrow', 'Thunder', 'Tempest Helm', [
      always('Eye of the storm', 'Take 5% less damage for each stunned enemy near you, up to 20%', { perStunned: 0.05 }),
      on('Static', 'Getting hurt stuns the nearest enemy for 0.8 s', 'onHurt', { type: 'stun', time: 0.8 }),
      always('Lightning wits', 'Artefacts recharge 10% faster', { recharge: 0.1 }),
      on('Charged air', 'Kills give 8 stamina', 'onKill', { type: 'stamina', power: 8 }),
      on('Thunderhead', 'Every 3rd blow you take stuns everything around you for 1.5 s', 'onHurt', { type: 'nova', power: 5, radius: 80, stun: 1.5 }, { every: 3 })]),
    skysight: tree('Skysight', 'Gust', 'Owl’s Gaze', [
      always('Keen sight', 'Shots hurt you 15% less', { resistShots: 0.15 }),
      always('Tailwind', 'Move 4% faster', { speed: 0.04 }),
      always('Read the wind', 'Dodge recharges 10% faster', { dashWait: 0.1 }),
      on('Slipstream', 'Kills make you 15% faster for 2 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.15, time: 2 }),
      always('Eagle’s calm', 'Shots hurt you another 30% less', { resistShots: 0.3 })]),
    nightveil: tree('Nightveil', 'Void', 'Long Night', [
      always('Hooded', 'Take 10% less damage below half health', { resistLow: 0.1 }),
      on('Dark comfort', 'Kills recharge your artefacts by 0.5 s', 'onKill', { type: 'cool', power: 0.5 }),
      on('Borrowed breath', 'Getting hurt gives 12 mana', 'onHurt', { type: 'mana', power: 12 }),
      always('Unseen', 'Stay untouchable for 0.2 s longer after a blow', { safe: 0.2 }),
      always('Long night', 'Take another 20% less damage below half health', { resistLow: 0.2 })]),
    stagcrest: tree('Stagcrest', 'Nature', 'Spring Antlers', [
      always('Forager', 'Food heals 25% more', { food: 0.25 }),
      always('New growth', 'Heal 6 more after every wave', { sap: 6 }),
      always('Heartwood', '+10 maximum health', { health: 10 }),
      always('Gatherer', 'Leaves come to you from twice as far', { magnet: 1 }),
      on('First spring', 'Eating gives you a barrier that absorbs 20 damage', 'onFood', { type: 'barrier', power: 20, time: 12 })]),

    // ---------- Chestpiece ----------
    ironheart: tree('Ironheart', 'Metal', 'Undying Aegis', [
      always('Tempered', 'Take 5% less damage', { resist: 0.05 }),
      always('Broad shoulders', '+10 maximum health', { health: 10 }),
      always('Anchored', 'Blows knock you back 40% less', { steady: 0.4 }),
      on('Set your jaw', 'Getting hurt cuts damage by 20% for 3 s', 'onHurt', { type: 'buff', buff: 'guard', power: 0.2, time: 3 }),
      always('Bulwark', 'Take 4% less damage for each enemy near you, up to 16%', { resistCrowd: 0.04 })]),
    emberplate: tree('Emberplate', 'Flame', 'Molten Heart', [
      on('Hot to the touch', 'Getting hurt sets the nearest enemy alight', 'onHurt', { type: 'status', status: 'burning', time: 3, power: 6 }),
      always('Banked coals', 'Heal 0.6 health a second while an enemy burns near you', { burnHeal: 0.6 }),
      always('Forge-born', 'Fire and lava hurt you 50% less', { lava: 0.5 }),
      always('Smoulder', 'Take 10% less damage while an enemy burns near you', { resistBurning: 0.1 }),
      on('Backdraught', 'Getting hurt bursts into flame around you', 'onHurt', { type: 'nova', power: 14, radius: 60, push: 180, status: 'burning', time: 3, dot: 6 }, { wait: 2 })]),
    frostmail: tree('Frostmail', 'Frost', 'Winter King', [
      on('Rime', 'Getting hurt chills nearby enemies for 3 s', 'onHurt', { type: 'status', status: 'chilled', time: 3, radius: 70 }),
      always('Cold comfort', 'Take 3% less damage for each chilled enemy near you, up to 12%', { perChilled: 0.03 }),
      always('Thick ice', 'Nothing can slow you', { slowproof: 1 }),
      always('Numb', '+10 maximum health', { health: 10 }),
      on('Permafrost', 'Getting hurt gives you a barrier that absorbs 14 damage', 'onHurt', { type: 'barrier', power: 14, time: 8 }, { wait: 5 })]),
    oakskin: tree('Oakskin', 'Nature', 'Ancient Bark', [
      always('Sapling', 'Heal 0.4 health a second', { regen: 0.4 }),
      always('Ring by ring', '+10 maximum health', { health: 10 }),
      on('Deep roots', 'Getting hurt grows moss that slows enemies', 'onHurt', { type: 'moss', power: 3, radius: 34, life: 4 }),
      always('Green heart', 'Heal 0.6 more a second', { regen: 0.6 }),
      always('Ancient oak', 'All healing over time is doubled below half health', { regenLow: 1 })]),
    stonewall: tree('Stonewall', 'Earth', 'Unmoved Mountain', [
      always('Planted', 'Take 10% less damage while you stand still', { resistStill: 0.1 }),
      always('Heavyset', 'Blows knock you back 40% less', { steady: 0.4 }),
      on('Aftershock', 'Getting hurt shakes the ground around you', 'onHurt', { type: 'quake', power: 9, radius: 50 }),
      always('Bedrock', 'Take 5% less damage', { resist: 0.05 }),
      always('Mountain’s patience', 'Standing still for a second heals 2 health a second', { stillHeal: 2 })]),
    voidmantle: tree('Voidmantle', 'Void', 'Starless Mantle', [
      on('Hunger', 'Getting hurt gives 10 mana', 'onHurt', { type: 'mana', power: 10 }),
      always('Hollow', '+15 maximum mana', { maxMana: 15 }),
      on('Siphon', 'Getting hurt withers the nearest enemy for 4 s', 'onHurt', { type: 'status', status: 'withered', time: 4 }),
      always('Weightless', 'Move 4% faster', { speed: 0.04 }),
      on('Event horizon', 'Every 3rd blow you take opens a void that drags enemies in', 'onHurt', { type: 'well', power: 4, radius: 90, life: 1.4 }, { every: 3 })]),

    // ---------- Leggings ----------
    longstride: tree('Longstride', 'Gust', 'Four Winds', [
      always('Second wind', 'Stamina refills 15% faster', { stamina: 0.15 }),
      always('Deep breath', '+15 maximum stamina', { maxStamina: 15 }),
      always('Light on your feet', 'Move 4% faster', { speed: 0.04 }),
      on('Runner’s high', 'Kills give 12 stamina', 'onKill', { type: 'stamina', power: 12 }),
      always('Tireless wind', 'Stamina refills another 25% faster', { stamina: 0.25 })]),
    riverguard: tree('Riverguard', 'Wave', 'River’s Blessing', [
      always('Wading', 'Move 40% faster in water', { water: 0.4 }),
      always('River’s mercy', 'Water heals you for 3 health a second', { waterHeal: 3 }),
      on('Splash', 'Dodging leaves a puddle that soaks enemies and heals you like water', 'onDash', { type: 'puddle', life: 3 }, { wait: 1 }),
      always('Current', 'Stamina refills 50% faster in water', { waterStamina: 0.5 }),
      on('Floodgate', 'Getting hurt throws a wave out on every side', 'onHurt', { type: 'tide', count: 4, power: 8, push: 200 }, { wait: 3 })]),
    earthbound: tree('Earthbound', 'Earth', 'Giant’s Stride', [
      always('Sure-footed', 'Blows knock you back 50% less', { steady: 0.5 }),
      always('Stone thighs', '+10 maximum health', { health: 10 }),
      always('Braced', 'Take 15% less damage from monarchs and bosses', { resistMonarch: 0.15 }),
      on('Rooted', 'Getting hurt gives 20 stamina', 'onHurt', { type: 'stamina', power: 20 }),
      on('Upheaval', 'Getting hurt throws nearby enemies back', 'onHurt', { type: 'nova', power: 8, radius: 65, push: 320 }, { wait: 3 })]),
    stormweave: tree('Stormweave', 'Thunder', 'Woven Storm', [
      always('Conductor', 'Artefacts recharge 8% faster', { recharge: 0.08 }),
      always('Grounded', 'Take 3% less damage for each stunned enemy near you, up to 12%', { perStunned: 0.03 }),
      on('Spark', 'Dodging recharges your artefacts by 0.3 s', 'onDash', { type: 'cool', power: 0.3 }),
      always('Live wire', 'Stamina refills 15% faster', { stamina: 0.15 }),
      on('Overload', 'Casting anything makes you 25% faster for 3 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.25, time: 3 })]),
    serpentscale: tree('Serpentscale', 'Venom', 'Serpent Coils', [
      on('Barbed', 'Getting hurt poisons the nearest enemy', 'onHurt', { type: 'status', status: 'poisoned', time: 4, power: 6 }),
      always('Supple', 'Dodges cost 15% less stamina', { dodge: 0.15 }),
      always('Cold-blooded', 'Take 2% less damage for each effect on enemies near you, up to 12%', { perStatus: 0.02 }),
      always('Coiled', 'Stay untouchable for 0.2 s longer after a blow', { safe: 0.2 }),
      on('Spitting image', 'Getting hurt poisons everything around you', 'onHurt', { type: 'status', status: 'poisoned', time: 4, power: 7, radius: 80 })]),
    dreamweave: tree('Dreamweave', 'Mind', 'Dreamer’s Silk', [
      always('Daydream', 'Mana refills 15% faster', { mana: 0.15 }),
      always('Lucid', 'Artefacts and pets cost 10% less mana', { thrift: 0.1 }),
      on('Soft landing', 'Below half health, getting hurt heals you a little', 'onHurt', { type: 'heal', power: 5 }, { low: true }),
      always('Drift', 'Artefacts recharge 10% faster', { recharge: 0.1 }),
      on('Deep sleep', 'Casting anything heals you a little', 'onCast', { type: 'heal', power: 2.5 })]),

    // ---------- Boots ----------
    embertread: tree('Embertread', 'Flame', 'Phoenix Step', [
      always('Hot soles', 'Fire and lava hurt you 60% less', { lava: 0.6 }),
      on('Kindling', 'Dodging makes you 15% faster for 1.5 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.15, time: 1.5 }),
      always('Ashwalker', 'Dodge recharges 10% faster', { dashWait: 0.1 }),
      always('Never cold', 'Nothing can slow you', { slowproof: 1 }),
      on('Phoenix step', 'Dodging below half health heals you', 'onDash', { type: 'heal', power: 4 }, { low: true, wait: 2 })]),
    windwalker: tree('Windwalker', 'Gust', 'Sky Sandals', [
      always('Featherweight', 'Dodges cost 15% less stamina', { dodge: 0.15 }),
      always('Breeze', 'Move 5% faster', { speed: 0.05 }),
      always('Long leap', 'Dodges carry you 20% further', { dashFar: 0.2 }),
      always('Gale-shod', 'Dodge recharges 15% faster', { dashWait: 0.15 }),
      on('Updraught', 'Every 3rd dodge gives you a barrier that absorbs 10 damage', 'onDash', { type: 'barrier', power: 10, time: 5 }, { every: 3 })]),
    frosttread: tree('Frosttread', 'Frost', 'First Snow', [
      on('Cold trail', 'Dodging chills enemies you pass', 'onDash', { type: 'status', status: 'chilled', time: 2.5, radius: 45 }),
      always('Sure ice', 'Nothing can slow you', { slowproof: 1 }),
      always('Snowshoes', 'Take 3% less damage for each chilled enemy near you, up to 12%', { perChilled: 0.03 }),
      always('Skater', 'Dodges cost 15% less stamina', { dodge: 0.15 }),
      on('Black ice', 'Every 4th dodge freezes everything around you for 1 s', 'onDash', { type: 'nova', power: 5, radius: 60, stun: 1 }, { every: 4 })]),
    shadowstep: tree('Shadowstep', 'Void', 'Silent Shade', [
      always('Soft-soled', 'Stay untouchable for 0.1 s after a dodge', { dashSafe: 0.1 }),
      always('Lengthening', 'Dodges carry you 15% further', { dashFar: 0.15 }),
      on('Dusk toll', 'Kills give 10 stamina', 'onKill', { type: 'stamina', power: 10 }),
      always('Slip away', 'Take 10% less damage below half health', { resistLow: 0.1 }),
      always('Unseen', 'Stay untouchable for another 0.15 s after a dodge', { dashSafe: 0.15 })]),
    rootwalker: tree('Rootwalker', 'Nature', 'Verdant Path', [
      always('Barefoot', 'Heal 0.4 health a second', { regen: 0.4 }),
      on('Undergrowth', 'Dodging leaves moss that slows enemies', 'onDash', { type: 'moss', power: 2, radius: 24, life: 3 }, { wait: 1.5 }),
      always('Gatherer', 'Leaves come to you from twice as far', { magnet: 1 }),
      always('Soft earth', 'Heal 6 more after every wave', { sap: 6 }),
      always('Green path', 'Moss you stand on heals 3 health a second', { mossRest: 3 })]),
    starstep: tree('Starstep', 'Plasma', 'Astral Steps', [
      always('Spring heel', 'Dodge recharges 10% faster', { dashWait: 0.1 }),
      on('Star trail', 'Dodging gives 3 mana', 'onDash', { type: 'mana', power: 3 }),
      always('Bright path', 'Move 4% faster', { speed: 0.04 }),
      always('Orbit', 'Artefacts recharge 8% faster', { recharge: 0.08 }),
      on('Shooting star', 'Dodging recharges your artefacts by 0.6 s', 'onDash', { type: 'cool', power: 0.6 })])
  });

  // Ethereal armour, by first tree
  Object.assign(DATA.powers, {
    starcrown: power('Boundless Mind', 'Casting anything recharges all your artefacts by 1.5 s', when('onCast', { type: 'cool', power: 1.5 })),
    deepcurrent: power('The Tide Remembers', 'Getting hurt sends great waves out on every side, carrying enemies away. Ready every 4 s', when('onHurt', { type: 'tide', count: 6, power: 13, push: 280 }, { wait: 4 })),
    stormbrow: power('Heaven’s Wrath', 'Getting hurt calls lightning on every enemy near you', when('onHurt', { type: 'strikeAll', power: 17, radius: 110 })),
    skysight: power('Turn of the Wind', 'Dodging sweeps enemy shots out of the air around you. Ready every 1.5 s', when('onDash', { type: 'nova', power: 5, radius: 60, push: 120, clear: true }, { wait: 1.5 })),
    nightveil: power('One With the Dark', 'Below half health, getting hurt hides you for 1.5 s, when nothing can hurt you. Ready every 8 s', when('onHurt', { type: 'veil', time: 1.5, power: 0.3 }, { low: true, wait: 8 })),
    stagcrest: power('Eternal Spring', 'Getting hurt grows a ring of flowers that heals you while you stand in it. Ready every 6 s', when('onHurt', { type: 'field', power: 0, radius: 38, life: 5, heal: 7, self: true }, { wait: 6 })),
    ironheart: power('Undying Vow', 'A blow that should finish you leaves you with half your health instead. Ready every 90 s', own({ defy: 90 })),
    emberplate: power('Forge’s Wrath', 'Getting hurt turns the ground around you molten for 4 s', when('onHurt', { type: 'field', power: 10, radius: 46, life: 4, status: 'burning', self: true }, { wait: 2 })),
    frostmail: power('Winter’s Domain', 'Every 2nd blow you take freezes everything near you for 2 s', when('onHurt', { type: 'nova', power: 9, radius: 100, stun: 2 }, { every: 2 })),
    oakskin: power('World Tree', 'You heal 1.5 health a second, always', own({ regen: 1.5 })),
    stonewall: power('Mountain’s Calm', 'Take 35% less damage and never budge while you stand still', own({ resistStill: 0.35, stillSteady: 1 })),
    voidmantle: power('Hollow Sky', 'Half of every blow is paid for with mana, while you have it', own({ manaShield: 0.5 })),
    longstride: power('The Endless Road', 'Stamina refills at full speed, even while you fight', own({ stamAlways: 1 })),
    riverguard: power('Gift of the River', 'Dodging draws up clear water that follows you and heals you for 3 s. Ready every 5 s', when('onDash', { type: 'field', power: 0, radius: 28, life: 3, heal: 5, follow: true }, { wait: 5 })),
    earthbound: power('Tread of Giants', 'Dodging shakes the ground hard enough to throw enemies back', when('onDash', { type: 'quake', power: 14, radius: 58 }, { wait: 0.8 })),
    stormweave: power('Gathering Storm', 'Every 3rd dodge leaves a storm where you stood for 5 s', when('onDash', { type: 'stormThere', power: 9, life: 5 }, { every: 3 })),
    serpentscale: power('Shed Skin', 'Getting hurt leaves a cloud of venom behind and makes you 40% faster for 2 s', when('onHurt', { type: 'field', power: 5, radius: 48, life: 5, status: 'poisoned', self: true }), when('onHurt', { type: 'buff', buff: 'haste', power: 0.4, time: 2 })),
    dreamweave: power('Waking Dream', 'A barrier that absorbs 14 damage forms around you every 12 s', own({ ward: 12 })),
    embertread: power('Rise From Ash', 'Dodging leaves an explosion where you stood. Ready every 1.2 s', when('onDash', { type: 'boom', power: 17, radius: 42, self: true, quiet: true }, { wait: 1.2 })),
    windwalker: power('Twin Winds', 'You can dodge twice in a row', own({ twice: 1 })),
    frosttread: power('Frozen Wake', 'Dodging leaves a path of ice that chills whatever follows you', when('onDash', { type: 'trail', power: 5, life: 4, status: 'chilled', time: 2.5 })),
    shadowstep: power('Shadow Twin', 'Dodging leaves a shade behind that fights for you. Ready every 2 s', when('onDash', { type: 'spirits', count: 1, power: 10, hits: 4 }, { wait: 2 })),
    rootwalker: power('Garden of Thorns', 'Dodging plants a snare that roots the first enemy to step on it. Ready every 1.5 s', when('onDash', { type: 'field', power: 8, radius: 20, life: 8, snare: true, time: 1.6, self: true }, { wait: 1.5 })),
    starstep: power('Fall of Stars', 'Dodging brings two stars down on nearby enemies. Ready every 2 s', when('onDash', { type: 'meteor', power: 16, radius: 32, count: 2 }, { wait: 2 }))
  });

  Object.assign(DATA.tales.items, {
    helmet: 'Protects your most important part, and your hair.',
    chest: 'Mostly metal. The rest is optimism and leather straps.',
    leggings: 'They squeak a bit when you sneak. Nobody has mentioned it.',
    boots: 'Broken in by someone else, who must have done a lot of walking.'
  });
  Object.assign(DATA.tales.ethereals, {
    starcrown: 'You can hear the stars thinking. They’re mostly thinking about lunch.',
    deepcurrent: 'It never quite dries out. Neither will you.',
    stormbrow: 'Comes with free weather. Please don’t frown indoors.',
    skysight: 'You can see for miles. Unfortunately, so can everything looking back.',
    nightveil: 'Wearing it makes you mysterious. Taking it off makes you late for dinner.',
    stagcrest: 'Mind the doorways. And the low branches. And other deer.',
    ironheart: 'The last owner is still fine, thank you. They just wanted something lighter.',
    emberplate: 'Keeps you warm in winter, summer, and at your own barbecue.',
    frostmail: 'The Winter King asked for it back. He was told to put on a jumper.',
    oakskin: 'Water twice a week. A squirrel has already asked about the rent.',
    stonewall: 'Several armies have tried to move whoever wears it. One brought a lever.',
    voidmantle: 'There’s nothing in the pockets. There is a great deal of nothing in the pockets.',
    longstride: 'They were made for walking. Then somebody made them again, for showing off.',
    riverguard: 'The river gave these up willingly. It says you looked like you needed them.',
    earthbound: 'Every step says you have arrived. So does the crockery falling off the shelves.',
    stormweave: 'Washing instructions: don’t.',
    serpentscale: 'One size fits all, eventually. Just keep breathing out.',
    dreamweave: 'The comfiest armour ever made. Many brave heroes have slept through battles in it.',
    embertread: 'You’ll never need to wipe your feet again, because the mat won’t be there.',
    windwalker: 'Lost property from someone who stopped using the ground.',
    frosttread: 'Leaves a beautiful trail. Leaves a very annoyed person behind on it, too.',
    shadowstep: 'You can’t hear them coming. You can’t find them in the morning either.',
    rootwalker: 'Daisies grow wherever they tread. The bees have started following you.',
    starstep: 'One small step for you. One long explanation for the astronomers.'
  });
  for (const t of ['helmet', 'chest', 'leggings', 'boots']) for (const id of DATA.types[t].trees) DATA.powers[id].ups = DATA.powers[id].ups.map(u => ({ ...u, element: DATA.trees[id].element }));
}
