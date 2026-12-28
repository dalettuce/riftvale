// Fills the gaps in the older kinds of armour and adds two whole new outfits, the rogue's and the druid's. Loads after halos.js.
// An outfit is only a look and a style of play. Unlike the Aura, Angelic and Demonic sets, its pieces do nothing for each other.
{
  const { P, W, fx, tree } = Grow;
  const pct = v => `${+(Math.abs(v) * 100).toFixed(1)}%`;
  // Passive upgrades that only armour has
  const WORDS = {
    resistShots: v => `Shots hurt you ${pct(v)} less`, resistStill: v => `Take ${pct(v)} less damage while you stand still`, resistLow: v => `Take ${pct(v)} less damage below half health`, resistMonarch: v => `Take ${pct(v)} less damage from monarchs and bosses`,
    water: v => `Move ${pct(v)} faster in water`, waterHeal: v => `Water heals you for ${v} health a second`, waterMana: v => `Mana refills ${pct(v)} faster in water`, waterStamina: v => `Stamina refills ${pct(v)} faster in water`, waterResist: v => `Take ${pct(v)} less damage in water`,
    lava: v => `Fire and lava hurt you ${pct(v)} less`, lavaHeal: v => `Burning heals you for ${v} health a second`, lavaSpeed: v => `Move ${pct(v)} faster while you burn`, burnHeal: v => `Heal ${v} health a second while an enemy burns near you`,
    perChilled: v => `Take ${pct(v)} less damage for each chilled enemy near you, up to ${pct(v * 4)}`, perStunned: v => `Take ${pct(v)} less damage for each stunned enemy near you, up to ${pct(v * 4)}`, perStatus: v => `Take ${pct(v)} less damage for each effect on enemies near you, up to ${pct(v * 6)}`,
    safe: v => `Stay untouchable for ${v} s longer after a blow`, sap: v => `Heal ${v} more after every wave`
  };
  const p = (name, key, value) => [name, P(key, value, WORDS[key]?.(value))], w = (name, ...how) => [name, W(...how)];
  const puddle = life => ({ type: 'puddle', life }), PUDDLE = 'a puddle that soaks enemies and heals you like water';
  const moss = { type: 'moss', power: 2, radius: 24, life: 3 };

  // ---------- The outfits ----------
  // Every piece says which outfit it's part of. The plain one and the older pieces are listed here too.
  DATA.outfits = {
    plain: { name: 'Adventurer', pieces: ['helmet', 'chest', 'leggings', 'boots'] },
    wizard: { name: 'Wizard', pieces: ['hat', 'robe', 'stockings', 'slippers'] },
    scout: { name: 'Scout', pieces: ['hood', 'jerkin', 'kilt', 'sandals'] },
    knight: { name: 'Knight', pieces: ['greathelm', 'warplate', 'greaves', 'sabatons'] },
    angler: { name: 'Angler', pieces: ['rainhat', 'raincoat', 'waders', 'wellies'] },
    rogue: { name: 'Rogue', pieces: ['mask', 'cloak', 'breeches', 'softshoes'] },
    druid: { name: 'Druid', pieces: ['garland', 'leafcoat', 'mosskirt', 'clogs'] }
  };

  // The first two trees of each kind decide what it is as an ethereal, so they're the only ones it can start with.
  const kind = (part, plate, wear, name, text, quirks, cloth, trees) => ({ name, cls: 'armour', part, plate, wear, text, quirks, lead: 2, trees: Object.keys(trees), ...(cloth && { cloth }), ...(['legs', 'feet'].includes(part) && !/skirt/.test(name) && { pair: true }), grow: trees });
  // A leading tree also has the ethereal's name, its power and a line about it.
  const lead = (made, ethereal, name, text, tale, ...ups) => Object.assign(made, { ethereal, power: { name, text, ups }, tale });
  const when = (trigger, effect, condition) => ({ trigger, effect, condition }), own = effect => ({ trigger: 'passive', effect });

  const NEW = {
    // ---------- Wizard ----------
    stockings: kind('legs', 0.5, { maxMana: 10, recharge: 0.06 }, 'stockings', 'Warm legs, clear thoughts. +10 maximum mana and artefacts recharge 6% faster, but they stop very little', ['deepminded', 'quickened', 'tireless'], ['#6b6fb5', '#a3a7e0', '#43467a'], {
      spellthread: lead(tree('Spellthread', 'Plasma', p('Loose thread', 'maxMana', 12), p('Neat stitching', 'recharge', 0.08), w('Sparkling hem', 'dodge', fx.mana(3)), p('Good yarn', 'thrift', 0.08), w('Pulled tight', 'cast', fx.shards(8, 6), { every: 4 })), 'Woven Light',
        'Loose Ends', 'Every 3rd cast sets three blades of light circling you for 5 s', 'Pull one thread and the whole sky gets shorter.', when('onCast', { type: 'orbit', power: 8, count: 3, life: 5 }, { every: 3 })),
      midnight: lead(tree('Midnight', 'Void', p('Past bedtime', 'mana', 0.12), w('Dark thoughts', 'hurt', fx.status('withered', 4, 60)), p('Quiet hours', 'dodge', 0.1), w('Second wind', 'kill', fx.mana(5)), p('Witching hour', 'manaShield', 0.15)), 'Midnight Sky',
        'Twelve Chimes', 'Every 5th cast gives back 25 mana, and casting anything withers everything near you for 3 s', 'It is always almost tomorrow.', when('onCast', { type: 'mana', power: 25 }, { every: 5 }), when('onCast', { type: 'status', status: 'withered', time: 3, radius: 80 })),
      pinstripe: tree('Pinstripe', 'Mind', p('Dressed to think', 'maxMana', 15), p('Smart', 'mana', 0.1), w('Good point', 'kill', fx.cool(0.4)), p('Well read', 'thrift', 0.08), w('Final word', 'cast', fx.barrier(7))),
      goosebumps: tree('Goosebumps', 'Frost', w('Shiver', 'hurt', fx.status('chilled', 3, 70)), p('Used to it', 'perChilled', 0.03), p('Fresh air', 'stamina', 0.12), p('Wool lining', 'health', 8), w('Cold snap', 'cast', fx.dazzle(0.8, 70), { every: 4 })),
      laddered: tree('Laddered', 'Thunder', p('Static cling', 'recharge', 0.07), w('Snag', 'hurt', fx.strike(9)), p('Quick change', 'dashWait', 0.08), w('Crackle', 'dodge', fx.cool(0.2)), w('Live wire', 'cast', fx.strike(14), { every: 2 })),
      softwool: tree('Soft Wool', 'Life', p('Cosy', 'health', 10), p('By the fire', 'stillHeal', 1.2), w('Darning', 'cast', fx.heal(1)), p('Thick knit', 'resist', 0.03), w('Tucked in', 'hurt', fx.heal(6), { wait: 5 }))
    }),
    slippers: kind('feet', 0.5, { mana: 0.1, thrift: 0.06 }, 'slippers', 'Not made for outside. Mana refills 10% faster and artefacts cost 6% less, but they stop very little', ['deepminded', 'lightstep', 'quickened'], ['#a0527e', '#d98ab0', '#6a3354'], {
      curltoe: lead(tree('Curl Toe', 'Mind', p('Bounce', 'dashFar', 0.1), p('Idle thoughts', 'mana', 0.12), w('Skip a page', 'dodge', fx.mana(4)), p('Daydreaming', 'maxMana', 12), w('Lucid', 'dodge', fx.barrier(8), { every: 3 })), 'Dream Walkers',
        'Sleepwalking', 'Stay untouchable for 0.3 s after a dodge, which also gives 5 mana', 'You walked here in your sleep. You were very polite about it.', own({ dashSafe: 0.3 }), when('onDash', { type: 'mana', power: 5 })),
      carpetshock: lead(tree('Carpet Shock', 'Thunder', w('Rub', 'dodge', fx.cool(0.25)), p('Shuffle', 'speed', 0.03), w('Zap', 'hurt', fx.strike(8)), p('Fluffy soles', 'dashWait', 0.08), w('Doorknob', 'dodge', fx.dazzle(0.7, 60), { every: 3 })), 'Static Slippers',
        'Built-up Charge', 'Every 3rd dodge calls lightning on every enemy near you and recharges your artefacts by 1 s', 'Please touch something metal before touching anyone else.', when('onDash', { type: 'strikeAll', power: 13, radius: 100 }, { every: 3 }), when('onDash', { type: 'cool', power: 1 }, { every: 3 })),
      warmhearth: tree('Warm Hearth', 'Flame', p('Toasted toes', 'lava', 0.4), p('Glow', 'burnHeal', 0.5), w('Stray ember', 'dodge', fx.burn(3, 5, 45)), p('Kettle on', 'mana', 0.1), w('Fire screen', 'hurt', fx.guard(0.15, 3))),
      tiptoe: tree('Tip Toe', 'Gust', p('Hush', 'speed', 0.03), p('Creak-free', 'dodge', 0.1), p('Light sleeper', 'nearMiss', 0.15), w('Past the guard', 'dodge', fx.haste(0.12, 1.5)), p('Gone', 'dashSafe', 0.1)),
      spilledtea: tree('Spilled Tea', 'Wave', w('Oops', 'dodge', puddle(3), { wait: 1.5 }, `Dodging leaves ${PUDDLE}`), p('Good brew', 'waterMana', 0.4), p('Second cup', 'food', 0.15), p('Saucer', 'waterHeal', 2), w('Whole pot', 'dodge', fx.tide(10, 4), { every: 4 })),
      bedtime: tree('Bedtime', 'Life', p('Lie in', 'stillHeal', 1.2), p('Story', 'maxMana', 10), p('Warm milk', 'food', 0.2), w('Goodnight', 'kill', fx.heal(2)), p('Sweet dreams', 'regen', 0.5))
    }),

    // ---------- Scout ----------
    jerkin: kind('body', 0.7, { speed: 0.04, dodge: 0.1 }, 'jerkin', 'Soft leather with room to breathe. You move 4% faster and dodges cost 10% less, but it’s thin', ['tireless', 'fleetfooted', 'oxhearted'], ['#8c6a45', '#bd9668', '#5e452c'], {
      feathervest: lead(tree('Feather Vest', 'Gust', p('Light', 'speed', 0.03), p('Quick', 'dashWait', 0.08), w('Updraft', 'kill', fx.stamina(8)), p('Ruffled', 'resistShots', 0.1), w('Stoop', 'dodge', fx.might(0.2, 1.5))), 'Falcon Coat',
        'Bird of Prey', 'Kills let you dodge again straight away and make you 20% faster for 2 s', 'Comes with one feather too many. Nobody can tell you which.', own({ twice: 1 }), when('onKill', { type: 'buff', buff: 'haste', power: 0.2, time: 2 })),
      stagleather: lead(tree('Stag Leather', 'Nature', p('Tough hide', 'health', 10), p('Grazing', 'food', 0.2), w('Startled', 'hurt', fx.haste(0.2, 2)), p('Forest paths', 'stamina', 0.12), w('Antlers', 'hurt', fx.nova(9, 60, 260), { wait: 3 })), 'Lord of the Glade',
        'Wild Hunt', 'Getting hurt calls two forest spirits that hunt for you. Ready every 3 s', 'It was a gift from the forest. The forest expects a card.', when('onHurt', { type: 'spirits', count: 2, power: 10, hits: 4 }, { wait: 3 })),
      campfire: tree('Campfire', 'Flame', p('Warm hands', 'lava', 0.35), p('Toast', 'food', 0.2), w('Sparks fly', 'hurt', fx.burn(3, 6, 60)), p('Night watch', 'burnHeal', 0.6), w('Bonfire', 'kill', fx.nova(14, 60, 120), { every: 4 })),
      thornlace: tree('Thorn Lace', 'Venom', w('Scratch', 'hurt', fx.status('poisoned', 4, 60, 6)), p('Wary', 'perStatus', 0.02), p('Thick leaves', 'resist', 0.03), w('Sting', 'dodge', fx.status('poisoned', 3, 45, 5)), w('Bramble wall', 'hurt', fx.shards(8, 8), { wait: 2 })),
      dewcatch: tree('Dew Catch', 'Wave', p('Early start', 'waterStamina', 0.4), p('Cool drink', 'waterHeal', 2), w('Splash', 'kill', puddle(4), { every: 2 }, `Every 2nd kill leaves ${PUDDLE}`), p('Hydrated', 'maxStamina', 15), w('Burst bank', 'hurt', fx.tide(9, 5, 200), { wait: 3 })),
      starscout: tree('Star Scout', 'Plasma', p('Look up', 'dashFar', 0.12), w('Shooting star', 'dodge', fx.mana(3)), p('Badge', 'health', 8), p('Compass', 'speed', 0.03), w('Fallen star', 'dodge', fx.meteor(14, 32, 1), { every: 3 }))
    }),

    // ---------- Knight ----------
    greathelm: kind('head', 1.35, { health: 12, speed: -0.03 }, 'greathelm', 'A bucket with ambitions. It stops a lot and gives +12 maximum health, but you move 3% slower', ['ironwilled', 'unbowed', 'steadfast'], null, {
      lionhelm: lead(tree('Lion Helm', 'Flame', p('Mane', 'health', 10), w('Growl', 'hurt', fx.burn(3, 5, 60)), p('Proud', 'resistMonarch', 0.1), w('Hot blood', 'kill', fx.guard(0.12, 3)), w('Roar', 'hurt', fx.nova(12, 75, 320), { every: 3 })), 'Lion Heart',
        'King’s Roar', 'Getting hurt stuns everything near you for 1 s and makes you hit 30% harder for 3 s. Ready every 6 s', 'Speaks for you in arguments. Wins most of them.', when('onHurt', { type: 'nova', power: 10, radius: 90, stun: 1 }, { wait: 6 }), when('onHurt', { type: 'buff', buff: 'might', power: 0.3, time: 3 }, { wait: 6 })),
      bellhelm: lead(tree('Bell Helm', 'Thunder', w('Ding', 'hurt', fx.dazzle(0.5, 50), { wait: 2 }), p('Ringing ears', 'perStunned', 0.04), p('Solid brass', 'resist', 0.03), p('Hum', 'recharge', 0.07), w('Toll', 'hurt', fx.strike(18), { wait: 1.5 })), 'Cathedral Bell',
        'Resonance', 'Getting hurt calls lightning on every enemy near you. Ready every 2 s', 'Rings on the hour. You are the hour.', when('onHurt', { type: 'strikeAll', power: 14, radius: 100 }, { wait: 2 })),
      coldface: tree('Cold Face', 'Frost', w('Glare', 'hurt', fx.status('chilled', 3, 70)), p('Unimpressed', 'perChilled', 0.03), p('Frozen smile', 'health', 10), p('Patience', 'resistStill', 0.08), w('Icy silence', 'hurt', fx.barrier(12), { wait: 4 })),
      blackvisor: tree('Black Visor', 'Void', w('Dark look', 'hurt', fx.status('withered', 3, 60)), p('No fear', 'resistLow', 0.12), p('Hollow voice', 'steady', 0.25), w('Collector', 'kill', fx.heal(2)), p('Empty armour', 'defy', 60)),
      kettle: tree('Kettle', 'Earth', p('Dented', 'resist', 0.03), p('Hard head', 'steady', 0.3), w('Clonk', 'hurt', fx.quake(9, 50)), p('Second helping', 'food', 0.2), w('Boil over', 'hurt', fx.nova(14, 65, 240), { every: 3 })),
      roundtable: tree('Round Table', 'Metal', p('Oath', 'health', 10), p('Plated', 'resist', 0.03), p('Quest', 'resistMonarch', 0.12), w('Honour', 'kill', fx.barrier(6)), w('Stand together', 'hurt', fx.guard(0.2, 4), { wait: 5 }))
    }),
    greaves: kind('legs', 1.35, { steady: 0.2, speed: -0.05 }, 'greaves', 'Knees of steel. They stop a lot and you’re harder to push, but you move 5% slower', ['steadfast', 'tireless', 'oxhearted'], null, {
      pillars: lead(tree('Pillars', 'Earth', p('Planted', 'steady', 0.3), p('Marble', 'health', 10), w('Tremor', 'dodge', fx.quake(9, 48)), p('Unmoved', 'resistStill', 0.1), w('Bring it down', 'hurt', fx.meteor(15, 34, 2), { every: 3 })), 'Temple Pillars',
        'Standing Ground', 'Standing still heals 3 health a second and nothing can push you', 'Hold up a roof for long enough and people start leaving offerings.', own({ stillHeal: 3, stillSteady: 1, resistStill: 0.12 })),
      dawnguard: lead(tree('Dawn Guard', 'Plasma', p('First light', 'health', 8), w('Sunrise', 'kill', fx.guard(0.1, 3)), p('Bright steel', 'resist', 0.03), p('Long watch', 'maxStamina', 15), w('Break of day', 'hurt', { type: 'star', count: 6, power: 10, length: 90, width: 6 }, { wait: 3 }, 'Getting hurt fires six beams of light around you')), 'Morning Star',
        'Daybreak', 'Every 4th blow you take heals you for 14 and bursts out at everything near you', 'The night shift hates to see you coming.', when('onHurt', { type: 'heal', power: 14 }, { every: 4 }), when('onHurt', { type: 'nova', power: 24, radius: 85, push: 260 }, { every: 4 })),
      rampart: tree('Rampart', 'Metal', p('Riveted', 'resist', 0.03), p('Buttress', 'steady', 0.25), p('Thick walls', 'health', 10), p('Arrow slits', 'resistShots', 0.12), w('Raise the gate', 'hurt', fx.barrier(12), { wait: 5 })),
      chillsteel: tree('Chill Steel', 'Frost', w('Frosted', 'dodge', fx.status('chilled', 3, 50)), p('Cold iron', 'perChilled', 0.03), p('Stiff', 'resistStill', 0.08), p('Numb', 'health', 8), w('Icebound', 'hurt', fx.dazzle(1, 65), { every: 4 })),
      lodeiron: tree('Lode Iron', 'Thunder', p('Pull', 'magnet', 0.5), w('Spark', 'hurt', fx.strike(10)), p('Grounded', 'perStunned', 0.04), w('Charge up', 'hurt', fx.stamina(8)), w('Discharge', 'dodge', fx.nova(12, 60, 200), { every: 3 })),
      rustproof: tree('Rustproof', 'Wave', p('Oiled', 'water', 0.2), p('Bath time', 'waterHeal', 2), p('Sealed', 'waterResist', 0.12), p('Drip dry', 'clear', 1), w('Floodgate', 'hurt', fx.tide(12, 5, 220), { every: 3 }))
    }),

    // ---------- Angler ----------
    rainhat: kind('head', 0.8, { water: 0.15, waterHeal: 1 }, 'rain hat', 'Keeps the weather off. You move 15% faster in water and it heals you for 1 health a second', ['tidebound', 'hearthkept', 'unbowed'], ['#d9a53c', '#f7d27a', '#96692a'], {
      stormpetrel: lead(tree('Storm Petrel', 'Gust', p('Sea breeze', 'speed', 0.03), w('Gust', 'hurt', fx.nova(6, 60, 280), { wait: 2 }), p('Tail feathers', 'dashFar', 0.1), p('Weatherwise', 'resistShots', 0.1), w('Ride the wind', 'kill', fx.haste(0.15, 3))), 'Storm Petrel',
        'Eye of the Gale', 'Getting hurt throws everything back and makes you 30% faster for 3 s. Ready every 4 s', 'It nests in thunderclouds. Your head was the next best thing.', when('onHurt', { type: 'nova', power: 12, radius: 95, push: 380 }, { wait: 4 }), when('onHurt', { type: 'buff', buff: 'haste', power: 0.3, time: 3 }, { wait: 4 })),
      lighthouse: lead(tree('Lighthouse', 'Flame', p('Lamp oil', 'burnHeal', 0.5), w('Warning light', 'hurt', fx.burn(3, 6, 65)), p('Keeper’s rest', 'stillHeal', 1.2), p('Rocky shore', 'health', 8), w('Sweep', 'kill', fx.ray(18, 150, 9), { every: 3 })), 'Lighthouse',
        'Guiding Light', 'Every 3rd cast sweeps six beams of light around you', 'Ships steer by you now. Try not to wander.', when('onCast', { type: 'star', count: 6, power: 13, length: 110, width: 7 }, { every: 3 })),
      drizzle: tree('Drizzle', 'Wave', w('Pitter patter', 'cast', fx.status('soaked', 4, 70)), p('Rain water', 'waterMana', 0.5), p('Damp', 'waterHeal', 2), w('Downpipe', 'kill', fx.mana(4)), w('Overflow', 'hurt', fx.tide(10, 4), { wait: 2 })),
      seafog: tree('Sea Fog', 'Void', p('Hard to see', 'resistShots', 0.12), w('Lost at sea', 'hurt', fx.status('withered', 4, 60)), p('Drift', 'dodge', 0.1), p('Muffled', 'safe', 0.2), w('Ghost ship', 'kill', fx.spirits(9, 2, 3), { every: 4 })),
      saltwind: tree('Salt Wind', 'Frost', w('Bitter cold', 'hurt', fx.status('chilled', 3, 70)), p('Weathered', 'resist', 0.03), p('Salt cured', 'health', 10), w('Sea spray', 'dodge', fx.status('chilled', 2, 45)), w('Winter tide', 'hurt', fx.dazzle(1, 70), { every: 3 })),
      barnacle: tree('Barnacle', 'Earth', p('Stuck on', 'steady', 0.3), p('Crusty', 'resist', 0.03), p('Low tide', 'resistStill', 0.08), w('Clamp', 'hurt', fx.guard(0.12, 3)), w('Reef', 'hurt', fx.shards(9, 8), { wait: 2 }))
    }),
    raincoat: kind('body', 0.9, { water: 0.15, resistShots: 0.08 }, 'raincoat', 'Big yellow buttons. You move 15% faster in water and shots hurt 8% less', ['oxhearted', 'steadfast', 'tidebound'], ['#d9a53c', '#f7d27a', '#96692a'], {
      calmweather: lead(tree('Calm Weather', 'Thunder', p('Rubber lining', 'perStunned', 0.04), w('Rumble', 'hurt', fx.strike(9)), p('Fresh after rain', 'mana', 0.1), p('Clear skies', 'recharge', 0.07), w('Lightning rod', 'hurt', fx.dazzle(0.8, 70), { wait: 4 })), 'Thunderhead',
        'Private Storm', 'Kills leave a storm cloud over you that hurts whatever comes near for 4 s', 'Has its own weather. The forecast is you.', when('onKill', { type: 'field', power: 8, radius: 46, life: 4, follow: true })),
      pearlcoat: lead(tree('Pearl Coat', 'Wave', p('Mother of pearl', 'health', 10), p('Sheen', 'resistShots', 0.1), p('Tide pool', 'waterHeal', 2.5), w('Oyster', 'hurt', fx.barrier(7), { wait: 3 }), w('Seventh wave', 'hurt', fx.tide(13, 6, 220), { every: 4 })), 'Pearl of the Deep',
        'Closed Shell', 'Getting hurt gives you a barrier that absorbs 16 damage and leaves a pool that heals you. Ready every 4 s', 'Took a hundred years and one very annoyed oyster.', when('onHurt', { type: 'barrier', power: 16, time: 6 }, { wait: 4 }), when('onHurt', { type: 'puddle', life: 5 }, { wait: 4 })),
      duckback: tree('Duck Back', 'Nature', p('Down lining', 'resist', 0.03), p('Paddle', 'water', 0.2), p('Bread', 'food', 0.25), p('Brushed off', 'clear', 1), w('Ducklings', 'hurt', fx.spirits(8, 3, 3), { wait: 4 })),
      sealskin: tree('Seal Skin', 'Frost', p('Blubber', 'health', 12), p('Cold water', 'perChilled', 0.03), w('Slippery', 'hurt', fx.haste(0.15, 2)), p('Lounging', 'stillHeal', 1.2), w('Ice floe', 'hurt', fx.status('chilled', 4, 90))),
      oilskin: tree('Oilskin', 'Flame', p('Waxed', 'lava', 0.4), w('Slick', 'dodge', fx.burn(3, 5, 45)), p('Lamplight', 'burnHeal', 0.6), p('Warm pockets', 'health', 8), w('Go up', 'hurt', fx.nova(16, 65, 180), { wait: 3 })),
      safeharbour: tree('Safe Harbour', 'Life', p('Moored', 'stillHeal', 1.5), p('Hot chowder', 'food', 0.25), p('Shelter', 'health', 10), w('Life ring', 'hurt', fx.heal(8), { wait: 6 }), p('Home port', 'regenLow', 1))
    }),
    wellies: kind('feet', 0.9, { water: 0.2, slowproof: 1 }, 'wellies', 'For puddles, mud and worse. You move 20% faster in water and nothing can slow you', ['tidebound', 'steadfast', 'lightstep'], ['#4f8a5a', '#83bd86', '#325a3e'], {
      puddlejump: lead(tree('Puddle Jump', 'Wave', w('Splosh', 'dodge', puddle(3), { wait: 1 }, `Dodging leaves ${PUDDLE}`), p('Soaked through', 'waterStamina', 0.4), p('Big leap', 'dashFar', 0.12), p('Muddy grin', 'waterHeal', 2), w('Cannonball', 'dodge', fx.tide(12, 6, 220), { every: 3 })), 'Rain Dancers',
        'Dance in the Rain', 'Dodging sends waves out on every side and soaks whatever they hit. Ready every 2 s', 'The puddles have started jumping back.', when('onDash', { type: 'tide', count: 6, power: 13, push: 200 }, { wait: 2 })),
      mudking: lead(tree('Mud King', 'Earth', p('Caked on', 'resist', 0.03), p('Stuck in', 'steady', 0.3), w('Squelch', 'dodge', fx.quake(8, 46)), p('Good soil', 'health', 10), w('Mudslide', 'dodge', fx.nova(15, 65, 260), { every: 3 })), 'Mud King',
        'Royal Mud', 'Dodging leaves deep mud that roots whatever steps in it. Ready every 3 s', 'His kingdom is wherever you didn’t wipe your feet.', when('onDash', { type: 'field', power: 8, radius: 34, life: 6, snare: true, time: 1.4, self: true }, { wait: 3 })),
      frogspawn: tree('Frogspawn', 'Nature', p('Hop', 'dashFar', 0.1), p('Lily pads', 'water', 0.2), w('Ribbit', 'kill', fx.heal(2)), w('Pond weed', 'dodge', moss, { wait: 1.5 }, 'Dodging leaves moss that slows enemies'), w('Chorus line', 'dodge', fx.spirits(8, 2, 3), { every: 4 })),
      slugtrail: tree('Slug Trail', 'Venom', w('Slime', 'dodge', fx.status('poisoned', 4, 45, 5)), p('Slow down', 'resistStill', 0.08), p('Slippery', 'dodge', 0.1), p('Squishy', 'health', 8), w('Salt in it', 'hurt', fx.status('poisoned', 5, 80, 8), { wait: 3 })),
      coldtoes: tree('Cold Toes', 'Frost', w('Slush', 'dodge', fx.status('chilled', 3, 50)), p('Two pairs of socks', 'health', 8), p('Snow day', 'perChilled', 0.03), p('Skate', 'speed', 0.03), w('Black frost', 'dodge', fx.dazzle(0.8, 60), { every: 3 })),
      stargazy: tree('Star Puddle', 'Plasma', w('Reflection', 'dodge', fx.mana(3)), p('Night walk', 'speed', 0.03), p('Deep sky', 'maxMana', 10), p('Afterimage', 'dashSafe', 0.1), w('Splashdown', 'dodge', fx.meteor(15, 34, 1), { every: 3 }))
    }),

    // ---------- Rogue ----------
    mask: kind('head', 0.6, { safe: 0.15, dodge: 0.08 }, 'mask', 'Nobody needs to know. You stay untouchable a little longer after a blow and dodges cost 8% less, but it’s thin', ['fleetfooted', 'ironwilled', 'deepminded'], ['#4a4358', '#7d7391', '#2d2838'], {
      foxface: lead(tree('Fox Face', 'Flame', p('Sly', 'speed', 0.03), w('Brush', 'dodge', fx.burn(3, 5, 45)), p('Sharp ears', 'resistShots', 0.1), w('Snatch', 'kill', fx.stamina(8)), w('Foxfire', 'dodge', fx.spirits(8, 2, 3), { every: 3 })), 'Trickster',
        'Foxfire', 'Dodging sends out a flame that hunts the nearest enemy, and kills make you 25% faster for 2 s', 'It grins first. You find out why later.', when('onDash', { type: 'spirits', count: 1, power: 9, hits: 3 }), when('onKill', { type: 'buff', buff: 'haste', power: 0.25, time: 2 })),
      crowmask: lead(tree('Crow Mask', 'Void', w('Bad omen', 'hurt', fx.status('withered', 4, 60)), p('Shiny things', 'magnet', 0.5), p('Beady eyes', 'safe', 0.2), w('Pickings', 'kill', fx.heal(2)), w('Murder', 'kill', fx.orbit(9, 3, 5), { every: 3 })), 'Plague Doctor',
        'House Call', 'Every kill withers everything near you for 5 s and heals you for 3', 'The doctor will see you now. All of you. At once.', when('onKill', { type: 'status', status: 'withered', time: 5, radius: 90 }), when('onKill', { type: 'heal', power: 3 })),
      blankstare: tree('Blank Stare', 'Mind', p('Poker face', 'maxMana', 12), w('Unreadable', 'hurt', fx.mana(6)), p('Calm', 'mana', 0.12), p('No comment', 'steady', 0.2), w('Look away', 'hurt', fx.stun(1), { wait: 2 })),
      quietword: tree('Quiet Word', 'Gust', p('Hushed', 'dodge', 0.1), p('Soft breath', 'stamina', 0.12), w('Slip off', 'hurt', fx.haste(0.2, 2)), p('Listen', 'nearMiss', 0.15), w('Whisper', 'dodge', fx.cool(0.5), { every: 2 })),
      venomgrin: tree('Venom Grin', 'Venom', w('Spit', 'hurt', fx.status('poisoned', 4, 60, 6)), p('Sour', 'perStatus', 0.02), p('Thick skinned', 'health', 8), w('Sweet tooth', 'kill', fx.stamina(6)), w('Last laugh', 'kill', { type: 'boom', power: 20, radius: 50 }, { every: 4 }, 'Every 4th kill blows up')),
      silverlie: tree('Silver Lie', 'Metal', p('Polished', 'resist', 0.03), p('Mirror finish', 'resistShots', 0.12), p('Two faced', 'dashWait', 0.08), w('False smile', 'dodge', fx.barrier(5)), w('Cutting remark', 'dodge', fx.shards(9, 6), { every: 3 }))
    }),
    cloak: kind('body', 0.6, { resistShots: 0.12, dashFar: 0.1 }, 'cloak', 'All swish. Shots hurt you 12% less and dodges carry you 10% further, but it’s thin', ['fleetfooted', 'ironwilled', 'tireless'], ['#4a4358', '#7d7391', '#2d2838'], {
      nightfall: lead(tree('Nightfall', 'Void', p('Dusk', 'dodge', 0.1), w('Long shadows', 'dodge', fx.status('withered', 3, 50)), p('Dark lining', 'resistLow', 0.12), w('Lights out', 'kill', fx.might(0.12, 3)), w('Blackout', 'hurt', { type: 'veil', time: 0.8, power: 0.2 }, { wait: 8 }, 'Getting hurt hides you for 0.8 s, when nothing can hurt you')), 'Cloak of Night',
        'Into the Dark', 'Every 4th dodge hides you for 1.2 s, when nothing can hurt you, and you hit 50% harder', 'Somebody left the night on a coat hook.', when('onDash', { type: 'veil', time: 1.2, power: 0.5 }, { every: 4 })),
      smokeweave: lead(tree('Smoke Weave', 'Flame', p('Cinders', 'lava', 0.35), w('Trailing smoke', 'dodge', fx.haste(0.12, 1.5)), p('Hard to hold', 'safe', 0.2), w('Ash cloud', 'hurt', fx.burn(3, 6, 65)), w('Flashover', 'dodge', fx.nova(14, 60, 160), { every: 3 })), 'Living Smoke',
        'No Fire Without', 'Dodging leaves burning smoke behind you. Ready every 1 s', 'You can’t fold it. You can only ask it nicely.', when('onDash', { type: 'field', power: 6, radius: 34, life: 3, status: 'burning', self: true }, { wait: 1 })),
      ravencoat: tree('Raven Coat', 'Thunder', p('Glide', 'dashFar', 0.12), w('Caw', 'hurt', fx.strike(9)), p('Storm bird', 'dashWait', 0.08), w('Peck', 'dodge', fx.cool(0.25)), w('Thunderbird', 'dodge', fx.strike(16), { every: 2 })),
      coldtrail: tree('Cold Trail', 'Frost', w('Footprints', 'dodge', fx.status('chilled', 3, 50)), p('Lost the scent', 'perChilled', 0.03), p('Bundled up', 'health', 8), p('Snow drift', 'speed', 0.03), w('Vanishing point', 'hurt', fx.dazzle(1, 70), { wait: 5 })),
      hiddenblade: tree('Hidden Blade', 'Metal', p('Chain lining', 'resist', 0.03), w('Up my sleeve', 'dodge', fx.shards(7, 4), { every: 2 }), p('Inside pocket', 'maxStamina', 15), w('Sharp exit', 'hurt', fx.shards(9, 6), { wait: 2 }), w('Ring of steel', 'kill', fx.orbit(9, 3, 5), { every: 3 })),
      moonthief: tree('Moon Thief', 'Mind', w('Lifted', 'kill', fx.mana(5)), p('Silver tongue', 'thrift', 0.08), p('Moonlight', 'mana', 0.1), w('Quick fingers', 'kill', fx.cool(0.4)), w('Stolen moment', 'dodge', fx.safe(0.6), { every: 3 }))
    }),
    breeches: kind('legs', 0.65, { stamina: 0.12, dashWait: 0.06 }, 'breeches', 'Cut for climbing. Stamina refills 12% faster and you can dodge again 6% sooner, but they’re thin', ['tireless', 'fleetfooted', 'quickened'], ['#5a4a3e', '#8a7460', '#382d25'], {
      alleycat: lead(tree('Alley Cat', 'Gust', p('On your feet', 'dashWait', 0.08), p('Fence hopping', 'dashFar', 0.12), w('Landed it', 'dodge', fx.haste(0.12, 1.5)), p('Lean', 'maxStamina', 20), p('Squeeze past', 'nearMiss', 0.2)), 'Nine Lives',
        'Nine Lives', 'A blow that would fell you leaves you standing, once every 45 s, and you move 6% faster', 'Seven left. You’ve been careful.', own({ defy: 45, speed: 0.06 })),
      quickspark: lead(tree('Quick Spark', 'Thunder', w('Flicker', 'dodge', fx.cool(0.25)), p('Jumpy', 'dashWait', 0.08), p('Restless', 'stamina', 0.12), w('Jolt', 'hurt', fx.strike(9)), w('Arc', 'dodge', fx.strike(13), { every: 2 })), 'Faster Than Sound',
        'Sonic Step', 'Dodging bursts out at everything near you and gives back 6 stamina. Ready every 1 s', 'You heard yourself arrive. You were already there.', when('onDash', { type: 'nova', power: 13, radius: 60, push: 160 }, { wait: 1 }), when('onDash', { type: 'stamina', power: 6 }, { wait: 1 })),
      deeppockets: tree('Deep Pockets', 'Mind', p('Room for more', 'maxMana', 12), p('Loose change', 'magnet', 0.5), w('Finders keepers', 'kill', fx.mana(4)), p('Light fingered', 'thrift', 0.07), w('Emergency biscuit', 'hurt', fx.heal(6), { wait: 6 })),
      ashrunner: tree('Ash Runner', 'Flame', p('Hot foot', 'lavaSpeed', 0.15), p('Singed', 'lava', 0.35), w('Kick up sparks', 'dodge', fx.burn(3, 5, 45)), p('Long legs', 'speed', 0.03), w('Flare', 'dodge', fx.nova(14, 55, 140), { every: 3 })),
      eelknot: tree('Eel Knot', 'Wave', p('Slippery customer', 'dodge', 0.12), p('Canal route', 'water', 0.25), w('Wash away', 'hurt', puddle(4), { wait: 2 }, `Getting hurt leaves ${PUDDLE}`), p('Refreshed', 'waterStamina', 0.4), w('Undertow', 'dodge', fx.tide(11, 4, 200), { every: 3 })),
      nettlestitch: tree('Nettle Stitch', 'Venom', w('Brush past', 'dodge', fx.status('poisoned', 4, 45, 5)), p('Itchy', 'perStatus', 0.02), p('Hardened', 'health', 8), w('Spite', 'hurt', fx.status('poisoned', 4, 70, 7)), w('Barbed', 'dodge', fx.shards(8, 6), { every: 3 }))
    }),
    softshoes: kind('feet', 0.55, { speed: 0.05, dashWait: 0.06 }, 'soft shoes', 'They make less noise than you do. You move 5% faster and can dodge again 6% sooner, but they stop very little', ['lightstep', 'fleetfooted', 'tireless'], ['#4a4358', '#7d7391', '#2d2838'], {
      whisperstep: lead(tree('Whisper Step', 'Mind', p('Shh', 'speed', 0.03), w('Clear head', 'dodge', fx.mana(3)), p('Balance', 'steady', 0.25), p('Light on it', 'dodge', 0.1), w('Second thoughts', 'dodge', fx.barrier(8), { every: 3 })), 'Forgotten Steps',
        'Was Never Here', 'Every 3rd dodge stuns everything near you for 1 s, because they forget what they were doing', 'You had these on yesterday. You think.', when('onDash', { type: 'nova', power: 7, radius: 80, stun: 1 }, { every: 3 })),
      silkspider: lead(tree('Silk Spider', 'Venom', w('Sticky', 'dodge', fx.status('poisoned', 4, 45, 5)), p('Eight legs', 'speed', 0.03), p('Dangling', 'dashFar', 0.12), w('Caught one', 'kill', fx.stamina(8)), w('Web', 'dodge', { type: 'field', power: 6, radius: 32, life: 5, snare: true, time: 1, self: true }, { every: 4 }, 'Every 4th dodge leaves a web that roots whatever steps on it')), 'Widow’s Walk',
        'Spinning Room', 'Every 2nd dodge lays a web that poisons and slows. Kills give back 12 stamina', 'Rent-free, as long as you don’t open that cupboard.', when('onDash', { type: 'field', power: 6, radius: 40, life: 5, status: 'poisoned', self: true }, { every: 2 }), when('onKill', { type: 'stamina', power: 12 })),
      coalwalk: tree('Coal Walk', 'Flame', p('Don’t stop', 'lava', 0.4), p('Keep moving', 'lavaSpeed', 0.15), w('Scorch', 'dodge', fx.burn(3, 5, 45)), p('Hot soles', 'dashWait', 0.08), w('Embers up', 'dodge', fx.shards(8, 6), { every: 3 })),
      icefoot: tree('Ice Foot', 'Frost', w('Black ice', 'dodge', fx.status('chilled', 3, 45)), p('Glide', 'dashFar', 0.12), p('Sure footed', 'steady', 0.25), p('Cool off', 'stamina', 0.1), w('Pirouette', 'dodge', fx.dazzle(0.7, 60), { every: 3 })),
      rooftops: tree('Rooftops', 'Gust', p('Run up', 'speed', 0.04), p('Leap', 'dashFar', 0.12), p('Tuck and roll', 'dashSafe', 0.1), w('Get away', 'kill', fx.haste(0.15, 2)), p('Over the edge', 'twice', 1)),
      shadowdance: tree('Shadow Dance', 'Void', w('Side step', 'dodge', fx.status('withered', 3, 45)), p('Dark corner', 'resistLow', 0.12), p('Twirl', 'dodge', 0.1), w('Partner', 'kill', fx.heal(2)), w('Last dance', 'dodge', fx.might(0.35, 1.5), { every: 3 }))
    }),

    // ---------- Druid ----------
    garland: kind('head', 0.55, { regen: 0.3, food: 0.15 }, 'garland', 'Freshly picked. You heal 0.3 health a second and food heals 15% more, but it stops very little', ['hearthkept', 'deepminded', 'unbowed'], ['#5f9149', '#a4d060', '#3c5f33'], {
      mayqueen: lead(tree('May Queen', 'Nature', p('In bloom', 'regen', 0.3), w('Petals', 'kill', fx.heal(2)), p('Honey cake', 'food', 0.2), p('Spring air', 'mana', 0.1), w('Maypole', 'cast', { type: 'field', power: 0, radius: 36, life: 5, heal: 4, self: true }, { every: 4 }, 'Every 4th cast grows a ring of flowers that heals you while you stand in it')), 'Queen of May',
        'Everything Blooms', 'Casting anything grows a ring of flowers that heals you for 5 s while you stand in it. Ready every 7 s', 'Bees bow. It’s mostly sweet.', when('onCast', { type: 'field', power: 0, radius: 40, life: 5, heal: 6, self: true }, { wait: 7 })),
      sunflower: lead(tree('Sunflower', 'Flame', p('Facing the sun', 'maxMana', 12), p('Warm soil', 'burnHeal', 0.6), w('Seeds', 'cast', fx.shards(7, 5), { every: 2 }), p('Tall', 'health', 8), w('High noon', 'cast', fx.burn(4, 8, 80), { every: 3 })), 'Crown of Summer',
        'Long Summer', 'Heal 1.5 health a second while an enemy burns near you, and every 2nd cast sets everything near you alight for 4 s', 'Turns to face the sun, whether or not your neck agrees.', own({ burnHeal: 1.5 }), when('onCast', { type: 'status', status: 'burning', time: 4, power: 8, radius: 85 }, { every: 2 })),
      bluebell: tree('Bluebell', 'Wave', p('Morning mist', 'waterMana', 0.4), w('Dew', 'cast', fx.status('soaked', 4, 70)), p('Woodland stream', 'waterHeal', 2), p('Cool shade', 'mana', 0.1), w('Ring out', 'cast', fx.tide(10, 5), { every: 3 })),
      mistletoe: tree('Mistletoe', 'Life', p('Evergreen', 'health', 10), w('A kiss', 'cast', fx.heal(2)), p('Together', 'food', 0.2), p('Winter green', 'regen', 0.3), w('Golden bough', 'hurt', fx.heal(8, true), { wait: 6 })),
      snowdrop: tree('Snowdrop', 'Frost', w('Late frost', 'hurt', fx.status('chilled', 3, 70)), p('First of the year', 'perChilled', 0.03), p('Hopeful', 'resistLow', 0.12), p('Hardy', 'health', 8), w('Last snow', 'cast', fx.dazzle(0.8, 75), { every: 4 })),
      beeline: tree('Bee Line', 'Thunder', p('Busy', 'recharge', 0.07), w('Buzz', 'cast', fx.spirits(6, 1, 2), { every: 2 }), p('Pollen', 'thrift', 0.07), w('Sting back', 'hurt', fx.strike(9)), w('Swarm', 'kill', fx.spirits(7, 3, 3), { every: 4 }))
    }),
    leafcoat: kind('body', 0.7, { regen: 0.4, health: 8 }, 'leaf coat', 'Still growing. You heal 0.4 health a second and gain +8 maximum health, but it’s thin', ['oxhearted', 'hearthkept', 'tireless'], ['#5f9149', '#a4d060', '#3c5f33'], {
      greenman: lead(tree('Green Man', 'Nature', p('Ivy', 'regen', 0.3), p('Bark', 'resist', 0.03), w('New shoots', 'kill', fx.heal(2)), p('Deep forest', 'health', 10), w('Overgrowth', 'hurt', { type: 'field', power: 8, radius: 34, life: 5, snare: true, time: 1.2, self: true }, { wait: 5 }, 'Getting hurt grows a ring of roots that holds whatever steps on it')), 'Heart of the Wood',
        'The Wood Remembers', 'All healing over time is doubled below half health, and you heal 1 health a second', 'Older than the forest. Younger than the moss.', own({ regenLow: 1, regen: 1 })),
      autumn: lead(tree('Autumn', 'Flame', w('Turning leaves', 'hurt', fx.burn(3, 6, 60)), p('Harvest', 'food', 0.25), p('Crisp air', 'speed', 0.03), p('Bonfire night', 'burnHeal', 0.6), w('Leaf fall', 'hurt', fx.shards(9, 8), { wait: 2 })), 'Autumn King',
        'The Fall', 'Every 2nd kill sheds a whirl of burning leaves that follows you for 5 s and heals you a little', 'Rakes itself. Then un-rakes itself. It likes the sound.', when('onKill', { type: 'field', power: 9, radius: 42, life: 5, follow: true, status: 'burning' }, { every: 2 }), when('onKill', { type: 'heal', power: 5 }, { every: 2 })),
      springwater: tree('Spring Water', 'Wave', p('Bubbling up', 'waterHeal', 2.5), w('Trickle', 'hurt', puddle(5), { wait: 2 }, `Getting hurt leaves ${PUDDLE}`), p('Clear', 'clear', 1), p('Refreshing', 'mana', 0.1), w('Source', 'kill', fx.heal(4), { every: 2 })),
      bramblecoat: tree('Bramble Coat', 'Venom', w('Prickles', 'hurt', fx.status('poisoned', 4, 60, 6)), p('Tangled up', 'perStatus', 0.02), p('Thicket', 'resist', 0.03), p('Blackberries', 'food', 0.2), w('Thorn burst', 'hurt', fx.shards(10, 8), { wait: 2 })),
      heartwood: tree('Heart Wood', 'Life', p('Rings', 'health', 12), p('Sap', 'sap', 6), p('Sheltered', 'stillHeal', 1.5), w('Knit together', 'hurt', fx.heal(6), { wait: 4 }), p('Old growth', 'regen', 0.6)),
      windfall: tree('Windfall', 'Gust', p('Rustle', 'speed', 0.03), p('Loose leaves', 'resistShots', 0.1), w('Swept up', 'kill', fx.haste(0.12, 2)), p('Gather in', 'magnet', 0.5), w('Whirlwind', 'hurt', fx.nova(10, 75, 320), { wait: 3 }))
    }),
    mosskirt: kind('legs', 0.7, { stillHeal: 1, maxMana: 8 }, 'moss skirt', 'Soft, green and slightly damp. Standing still heals 1 health a second and you have +8 maximum mana', ['oxhearted', 'tidebound', 'deepminded'], ['#6a8a45', '#a9c46a', '#445a2e'], {
      fairyring: lead(tree('Fairy Ring', 'Venom', w('Spores', 'hurt', fx.status('poisoned', 4, 65, 6)), p('Toadstools', 'perStatus', 0.02), p('Damp corner', 'stillHeal', 1), w('Puffball', 'dodge', fx.status('poisoned', 3, 45, 5)), w('Dance ring', 'kill', { type: 'field', power: 6, radius: 38, life: 5, status: 'poisoned', self: true }, { every: 3 }, 'Every 3rd kill grows a ring of toadstools that poisons whatever walks in')), 'Fairy Ring',
        'Don’t Step In', 'Getting hurt grows a ring of toadstools that poisons everything in it and heals you. Ready every 4 s', 'Enter politely. Leave before the music starts.', when('onHurt', { type: 'field', power: 7, radius: 46, life: 6, status: 'poisoned', heal: 3, self: true }, { wait: 4 })),
      cherryfall: lead(tree('Cherry Fall', 'Mind', p('Blossom', 'maxMana', 12), w('Drifting', 'dodge', fx.mana(3)), p('Soft pink', 'mana', 0.12), w('Passing beauty', 'kill', fx.mana(4)), w('Petal storm', 'cast', fx.shards(8, 8), { every: 3 })), 'Cherry Blossom',
        'One Perfect Week', 'Casting anything scatters eight petals and heals you a little. Ready every 1.5 s', 'Gone tomorrow. It says that every day.', when('onCast', { type: 'shards', power: 9, count: 8 }, { wait: 1.5 }), when('onCast', { type: 'heal', power: 2 }, { wait: 1.5 })),
      riverbed: tree('River Bed', 'Wave', p('Smooth stones', 'waterResist', 0.12), p('Current', 'water', 0.2), p('Moss bank', 'waterHeal', 2), w('Ripple', 'cast', fx.status('soaked', 4, 70)), w('Burst its banks', 'cast', fx.tide(11, 6, 180), { every: 4 })),
      deeproots: tree('Deep Roots', 'Earth', p('Rooted', 'steady', 0.3), p('Firm ground', 'resistStill', 0.1), p('Rich soil', 'health', 10), w('Upheaval', 'hurt', fx.quake(10, 52)), w('Old stones', 'hurt', fx.meteor(15, 34, 2), { every: 3 })),
      cradlesong: tree('Cradle Song', 'Life', p('Hum', 'stillHeal', 1.2), p('Rock gently', 'regen', 0.3), w('Hush now', 'cast', fx.heal(1)), p('Drowsy', 'mana', 0.08), w('Sleep tight', 'cast', fx.heal(6, true), { every: 4 })),
      fireflies: tree('Fireflies', 'Plasma', w('Glimmer', 'dodge', fx.mana(3)), p('Summer dusk', 'recharge', 0.07), p('Long grass', 'speed', 0.03), w('Catch one', 'kill', fx.mana(4)), w('Jar of light', 'cast', fx.orbit(8, 3, 5), { every: 3 }))
    }),
    clogs: kind('feet', 0.8, { health: 10, magnet: 0.5 }, 'clogs', 'Carved from one very patient tree. +10 maximum health, and leaves drift to you from 50% further away', ['steadfast', 'hearthkept', 'lightstep'], ['#b5834a', '#dcb27a', '#7c5530'], {
      tulipstep: lead(tree('Tulip Step', 'Nature', w('Sprout', 'dodge', moss, { wait: 1.5 }, 'Dodging leaves moss that slows enemies'), p('Garden path', 'regen', 0.3), p('Fresh air', 'stamina', 0.12), w('In a row', 'kill', fx.heal(2)), w('Flower bed', 'dodge', fx.heal(5), { every: 3 })), 'Garden of Kings',
        'Flowers in Your Wake', 'Dodging leaves flowers that heal you while you stand in them for 4 s. Ready every 4 s', 'Easy to follow. Impossible to be cross with.', when('onDash', { type: 'field', power: 0, radius: 32, life: 4, heal: 5, self: true }, { wait: 4 })),
      beanstalk: lead(tree('Beanstalk', 'Earth', p('Growing tall', 'health', 10), w('Thump', 'dodge', fx.quake(9, 50)), p('Magic beans', 'food', 0.2), p('Firm step', 'steady', 0.25), w('Fee fi fo', 'dodge', fx.quake(18, 70), { every: 3 })), 'Giant’s Clogs',
        'Big Feet', 'Dodging shakes the ground hard around you and stuns for half a second. Ready every 2.5 s', 'The giant wants them back. The giant wants a lot of things.', when('onDash', { type: 'quake', power: 20, radius: 70 }, { wait: 2.5 }), when('onDash', { type: 'nova', power: 4, radius: 70, stun: 0.5 }, { wait: 2.5 })),
      windmill: tree('Windmill', 'Gust', p('Turning', 'speed', 0.03), w('Sails', 'dodge', fx.nova(6, 55, 220)), p('Flour', 'food', 0.2), p('Steady wind', 'stamina', 0.12), w('Full tilt', 'dodge', fx.orbit(9, 4, 4), { every: 4 })),
      butterchurn: tree('Butter Churn', 'Life', p('Creamy', 'food', 0.25), p('Round and round', 'regen', 0.3), w('On toast', 'kill', fx.heal(2)), p('Full of goodness', 'health', 10), w('Second breakfast', 'dodge', fx.heal(4, true), { every: 4 })),
      frostmeadow: tree('Frost Meadow', 'Frost', w('Crunch', 'dodge', fx.status('chilled', 3, 50)), p('Winter wheat', 'health', 8), p('Bracing', 'perChilled', 0.03), p('Snowed under', 'resistStill', 0.08), w('Hard ground', 'dodge', fx.dazzle(0.8, 60), { every: 3 })),
      hayfever: tree('Hay Fever', 'Venom', w('Pollen cloud', 'dodge', fx.status('poisoned', 4, 50, 5)), p('Stuffy', 'resist', 0.03), p('Tissues', 'clear', 1), w('Sniffle', 'hurt', fx.status('poisoned', 4, 60, 6)), w('Achoo', 'dodge', fx.nova(13, 70, 300), { every: 4 }))
    })
  };

  for (const [type, k] of Object.entries(NEW)) {
    for (const [id, t] of Object.entries(k.grow)) {
      const { power, tale, ...plain } = t;
      DATA.trees[id] = plain;
      if (power) { DATA.powers[id] = { ...power, ups: power.ups.map(u => ({ ...u, element: t.element })) }; DATA.tales.ethereals[id] = tale; }
    }
    const { grow, ...made } = k;
    DATA.types[type] = made;
  }
  for (const [id, o] of Object.entries(DATA.outfits)) for (const type of o.pieces) DATA.types[type].outfit = id;

  Object.assign(DATA.tales.items, {
    stockings: 'One is always slightly longer. This is also magic.', slippers: 'The toes curl when somebody lies. Or when it’s cold.',
    jerkin: 'Smells of campfires and bad directions.', greathelm: 'Everything you say in it sounds important.', greaves: 'Sitting down is now a decision.',
    rainhat: 'The rain slides off. So does most advice.', raincoat: 'Every pocket has a bit of string in it.', wellies: 'One of them always has something in it. Check first.',
    mask: 'Everyone knows it’s you. They’re being nice.', cloak: 'Ninety per cent swish, ten per cent coat.', breeches: 'More pockets than anyone has counted. Some of them aren’t yours.', softshoes: 'So quiet that you keep surprising yourself.',
    garland: 'Water twice a week.', leafcoat: 'Squirrels have questions.', mosskirt: 'Don’t sit still for too long, or something will nest.', clogs: 'Clip, clop, and nobody is ever surprised.'
  });

  // Who drops what. Mobs still drop as much armour as before, only of more kinds.
  const DROPS = {
    wickling: { stockings: 8, mask: 9, jerkin: 8 }, kilnback: { greathelm: 10, greaves: 10, clogs: 7 }, mossmother: { leafcoat: 12, garland: 10, mosskirt: 10, clogs: 9 }, magpie: { cloak: 11, breeches: 9, jerkin: 9, greathelm: 6 },
    stillwight: { slippers: 10, stockings: 9, mask: 8, raincoat: 7 }, tollkeeper: { cloak: 10, softshoes: 10, rainhat: 9, slippers: 7 }, echolisk: { greaves: 9, greathelm: 9, rainhat: 8, garland: 7 }, skywyrm: { jerkin: 10, softshoes: 9, leafcoat: 7, raincoat: 8 },
    parallax: { mask: 11, slippers: 8, softshoes: 8, stockings: 7 }, toad: { wellies: 14, rainhat: 11, raincoat: 11, mosskirt: 9 }, shroom: { garland: 10, mosskirt: 11, clogs: 9, slippers: 7 }, cog: { greathelm: 14, greaves: 14, wellies: 6 },
    drone: { breeches: 9, wellies: 8, greaves: 8 }, jelly: { raincoat: 9, wellies: 9, stockings: 8, leafcoat: 7 }, twin: { cloak: 13, breeches: 12, softshoes: 11, mask: 10 },
    odrun: { greathelm: 12, greaves: 10 }, pyraxis: { greathelm: 12 }, colossus: { greaves: 14, clogs: 8 }, malakar: { stockings: 12, slippers: 12 }, blight: { garland: 11, leafcoat: 11, mosskirt: 9 }, chronarch: { cloak: 10, breeches: 8 }
  };
  for (const [mob, more] of Object.entries(DROPS)) {
    const gear = DATA.mobs[mob].gear, sum = list => list.reduce((n, v) => n + v, 0), worn = Object.keys(gear).filter(t => DATA.types[t].cls === 'armour'), before = sum(worn.map(t => gear[t])), all = Math.max(before, 24);
    Object.assign(gear, more);
    const share = all / (before + sum(Object.values(more)));
    for (const t of [...worn, ...Object.keys(more)]) gear[t] = +(gear[t] * share).toFixed(1);
  }
}
