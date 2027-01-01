// Every weapon, artefact and companion. Tuning numbers live here, skill trees live in trees.js.
// cls: 'weapon' is held and swung or fired, 'artefact' is cast with mana, 'pet' follows you around.
Object.assign(DATA, {
  types: {
    sword: {
      name: 'sword', cls: 'weapon', base: 10, stamina: 8, reach: 34, lunge: 90, arc: 1.4, swing: 0.22, from: 0.03, to: 0.15, drag: 0.45, front: 0.2,
      text: 'Fast. Every third hit is a combo', swap: 'First swing is a full combo',
      combo: [{ dmg: 1, push: 90, rest: 0.08 }, { dmg: 1, push: 90, rest: 0.08 }, { dmg: 2.4, push: 240, rest: 0.22 }],
      trees: ['stormcaller', 'tidecutter', 'emberedge', 'duskblade', 'winterguard', 'mirrorblade'], quirks: ['stormtouched', 'otterblood', 'showstopper']
    },
    dagger: {
      name: 'dagger', cls: 'weapon', base: 7, stamina: 5, reach: 28, lunge: 120, arc: 1.2, swing: 0.13, from: 0.02, to: 0.1, drag: 0.7, front: 0.2,
      boom: { mana: 14, power: 20, radius: 32 },
      text: 'Very quick. Every fourth hit spends 14 mana on an explosion', swap: 'First stab explodes for free',
      combo: [{ dmg: 1, push: 40, rest: 0.03 }, { dmg: 1, push: 40, rest: 0.03 }, { dmg: 1, push: 40, rest: 0.03 }, { dmg: 1.8, push: 150, rest: 0.2 }],
      trees: ['sparkthief', 'nightstep', 'venomkiss', 'quicksilver', 'galedancer', 'frostfang'], quirks: ['volatile', 'lightstep', 'brimming']
    },
    hammer: {
      name: 'warhammer', cls: 'weapon', base: 22, stamina: 13, reach: 33, lunge: 75, arc: 1.7, swing: 0.44, from: 0.18, to: 0.3, drag: 0.3, front: 0.6, crack: 2,
      text: 'Slow. Two hits to the face break armour', swap: 'First blow stuns',
      combo: [{ dmg: 1, push: 200, rest: 0.18 }, { dmg: 1.6, push: 330, rest: 0.36 }],
      trees: ['aftershock', 'grudgeholder', 'mosstrous', 'skybreaker', 'emberforge', 'worldweight'], quirks: ['quarryborn', 'oxhearted', 'kingbreaker']
    },
    bow: {
      name: 'bow', cls: 'weapon', base: 25, far: { near: 40, reach: 150, least: 0.9, most: 1.35 }, stamina: 8, reach: 190, swing: 0.16, from: 0.05, drag: 0.6, front: 0.2,
      ammo: 8, reload: 0.85, shot: 'arrow', shotSpeed: 330, shotLife: 0.62, unit: 'Arrows',
      text: '8 arrows that refill over time, and hit harder the further they fly', swap: 'First arrow pierces everything',
      combo: [{ dmg: 1, push: 70, rest: 0.26 }],
      trees: ['galefletcher', 'frostmark', 'starfall', 'sunpiercer', 'wildwood', 'farseer'], quirks: ['deepquiver', 'longsight', 'wintering']
    },
    crossbow: {
      name: 'crossbow', cls: 'weapon', base: 19, stamina: 10, reach: 200, swing: 0.18, from: 0.05, drag: 0.5, front: 0.5, bounceDamage: 0.1,
      ammo: 5, reload: 2.5, clip: true, shot: 'bolt', shotSpeed: 380, shotLife: 0.75, bounces: 2, unit: 'Bolts',
      text: 'Punches through armour. Bolts bounce twice, hitting 10% harder each time, and all 5 reload at once', swap: 'First bolt bounces three more times',
      combo: [{ dmg: 1, push: 110, rest: 0.3 }],
      trees: ['bankshot', 'thunderbolt', 'trapper', 'frostlock', 'siegebreaker', 'nightwatch'], quirks: ['trickster', 'longsight', 'deepquiver']
    },
    ball: {
      name: 'basketbomb', cls: 'weapon', base: 20, stamina: 10, reach: 130, swing: 0.2, from: 0.08, drag: 0.6, front: 0.5,
      ammo: 3, reload: 1.5, shot: 'ball', shotSpeed: 210, shotLife: 1.1, bounces: 1, unit: 'Balls', boom: { power: 23, radius: 36, push: 50 },
      text: 'Bounces off one enemy or wall, then explodes', swap: 'First throw explodes twice as wide',
      combo: [{ dmg: 1, push: 60, rest: 0.34 }],
      trees: ['slamdunk', 'hothand', 'fullcourt', 'thunderdrop', 'tidebreaker', 'supernova'], quirks: ['volatile', 'deepquiver', 'oxhearted']
    },
    anchor: {
      name: 'anchor', cls: 'weapon', base: 6.5, stamina: 5.5, reach: 42, swing: 0.28, from: 0.01, to: 0.27, drag: 1.05, hold: true, front: 0.3, arc: 3.2,
      tempo: { max: 5, damage: 0.2, reach: 2, move: 0.06, hold: 0.8, unit: 'Speed', start: 3 },
      text: 'Hold attack to spin it all the way round you. It hits harder and you run faster the longer you spin', swap: 'Starts at speed 3',
      combo: [{ dmg: 1, push: 10, rest: 0 }, { dmg: 1, push: 10, rest: 0 }, { dmg: 1, push: 10, rest: 0 }, { dmg: 1.6, push: 20, rest: 0 }],
      trees: ['riptide', 'dreadnought', 'fathom', 'maelstrom', 'leviathan', 'stormwake'], quirks: ['otterblood', 'oxhearted', 'showstopper']
    },
    umbrella: {
      name: 'umbrella', cls: 'weapon', base: 11, stamina: 8, reach: 40, lunge: 90, arc: 0.7, swing: 0.2, from: 0.03, to: 0.14, drag: 0.6, front: 0.3,
      block: { arc: 1.2, stamina: 6, share: 0.4 }, returns: { power: 14 },
      text: 'Two pokes, then it opens and sends shots back. Between attacks it blocks shots and softens blows from the front', swap: 'First attack is the opening',
      combo: [{ dmg: 1, push: 50, rest: 0.08 }, { dmg: 1, push: 50, rest: 0.08 }, { dmg: 2, push: 230, rest: 0.26, arc: 1.7 }],
      trees: ['raincheck', 'stormproof', 'highsociety', 'sunshade', 'windrider', 'starveil'], quirks: ['oxhearted', 'showstopper', 'lightstep']
    },
    concertina: {
      name: 'concertina', cls: 'weapon', base: 8, stamina: 6, reach: 46, swing: 0.14, from: 0.02, to: 0.1, drag: 0.8, front: 0.6, arc: 3.2,
      tempo: { max: 4, damage: 0.38, reach: 5, hold: 1.1, unit: 'Tempo', start: 2 }, beat: { at: 0.56, early: 0.12, late: 0.2, held: 2 },
      text: 'Each note hits everything around you. Play again as the ring closes to build tempo, for up to two and a half times the damage. Holding attack only keeps it at tempo 2', swap: 'Starts at tempo 2',
      combo: [{ dmg: 1, push: 25, rest: 0.18 }, { dmg: 1, push: 25, rest: 0.18 }, { dmg: 1, push: 25, rest: 0.18 }, { dmg: 1.6, push: 90, rest: 0.18 }],
      trees: ['seashanty', 'dirge', 'jig', 'thundersong', 'lullaby', 'heartsong'], quirks: ['showstopper', 'brimming', 'lightstep']
    },
    beehive: {
      name: 'hivestaff', cls: 'weapon', base: 5, stamina: 5, reach: 150, swing: 0.16, from: 0.05, drag: 0.75, front: 1,
      ammo: 6, reload: 0.75, shot: 'bee', shotSpeed: 150, shotLife: 4.5, stings: 4, unit: 'Bees',
      text: 'Bees chase the nearest enemy and sting 4 times each. They fly over walls and round armour', swap: 'First throw sends three bees',
      combo: [{ dmg: 1, push: 8, rest: 0.2 }],
      trees: ['honeypot', 'royaljelly', 'stingoperation', 'emberwing', 'stormswarm', 'sunpollen'], quirks: ['deepquiver', 'oxhearted', 'longsight']
    },
    pet: {
      name: 'Turtle companion', cls: 'pet', base: 17, mana: 15, wait: 8, frenzy: 4, speed: 150, rest: 1.2, range: 135,
      text: 'Charges at mobs by itself. Press its key to send it into a 4 s frenzy. It keeps looking back at the rift',
      trees: ['oldfaithful', 'hothead', 'shellshock', 'stormshell', 'mossback', 'frostshell'], quirks: ['loyal', 'oxhearted', 'kingbreaker']
    },
    wyrm: {
      name: 'Drake hatchling', cls: 'pet', ranged: true, base: 13, mana: 15, wait: 8, frenzy: 4, speed: 210, rest: 1.05, range: 150,
      text: 'Flies at your shoulder and breathes at whatever is closest, even in the air. Press its key to send it into a 4 s frenzy. It keeps count of everyone',
      trees: ['sunscale', 'snowfeather', 'cloudheart', 'dreamwing', 'eclipse', 'highwind'], quirks: ['loyal', 'brimming', 'lightstep']
    },
    rod: { name: 'fishing rod', cls: 'artefact', text: 'Hooks the 3 nearest enemies and reels them in, stunned. Anything already close gets a whack for more than double. Monarchs are too heavy, so they reel you in',
      mana: 22, wait: 2.6, power: 15, targets: 3, range: 140, whack: { range: 46, damage: 2.2, push: 170 },
      trees: ['bigcatch', 'livewire', 'icefisher', 'moonlure', 'deepcaller', 'serpentline'], quirks: ['quickened', 'resonant', 'kingbreaker'] },
    staff: { name: 'lightning staff', cls: 'artefact', text: 'Lightning strikes the 3 nearest enemies', mana: 25, wait: 1.8, power: 17, targets: 3, range: 150,
      trees: ['stormheart', 'echo', 'wellspring', 'sunfire', 'umbral', 'zephyr'], quirks: ['stormtouched', 'brimming', 'resonant'], ethereal: 'Storm’s Voice' },
    quickroot: { name: 'quickroot seeds', cls: 'artefact', text: 'Roots every enemy around you for 2 s', mana: 30, wait: 4, time: 2, range: 78,
      trees: ['deepwinter', 'bulwark', 'wellspring', 'verdance', 'nightshade', 'quakeheart'], quirks: ['quickened', 'brimming', 'oxhearted'], ethereal: 'First Garden' },
    totem: { name: 'shielding totem', cls: 'artefact', text: 'Halves the damage you take near it for 7 s', mana: 35, wait: 8, time: 7, range: 46, shield: 0.5,
      trees: ['bulwark', 'wellspring', 'catalyst', 'verdance', 'quakeheart', 'sunfire'], quirks: ['quickened', 'brimming', 'oxhearted'], ethereal: 'Old Sentinel' },
    horn: { name: 'gale horn', cls: 'artefact', text: 'Blows back enemies and shots, and puts Lantern Imps out', mana: 20, wait: 3, power: 8, range: 85, push: 380,
      trees: ['deepwinter', 'stormheart', 'catalyst', 'zephyr', 'nightshade', 'umbral'], quirks: ['quickened', 'resonant', 'otterblood'], ethereal: 'World’s Breath' },
    lens: { name: 'withering lens', cls: 'artefact', text: 'A beam that makes enemies take 25% more damage for 6 s, and stops golems catching', mana: 28, wait: 3, time: 6, range: 180,
      trees: ['catalyst', 'echo', 'wellspring', 'umbral', 'nightshade', 'sunfire'], quirks: ['quickened', 'brimming', 'kingbreaker'], ethereal: 'Void’s Eye' },
    bell: { name: 'void bell', cls: 'artefact', text: 'Drags nearby enemies together, ready for a big swing. They brace against another ring for a few seconds', mana: 50, wait: 12, time: 1.5, power: 5, range: 78, pull: 70,
      trees: ['stormheart', 'echo', 'bulwark', 'umbral', 'quakeheart', 'zephyr'], quirks: ['quickened', 'resonant', 'brimming'], ethereal: 'Silent Toll' }
  },

  // Epic, mythic and ethereal items get one quirk from their type's three. They can't be rerolled.
  // Quirks work from any slot, so one item can support another.
  quirks: {
    stormtouched: { name: 'Stormtouched', text: 'Lightning deals 25% more damage', effect: { storm: 0.25 } },
    otterblood: { name: 'Otterblood', text: 'Move 40% faster in water', effect: { water: 0.4 } },
    showstopper: { name: 'Showstopper', text: 'Combos deal 20% more damage', effect: { finisher: 0.2 } },
    quarryborn: { name: 'Quarryborn', text: 'Quakes deal 25% more damage', effect: { quake: 0.25 } },
    oxhearted: { name: 'Oxhearted', text: '+20 maximum health', effect: { health: 20 } },
    kingbreaker: { name: 'Kingbreaker', text: 'Deal 20% more damage to monarchs', effect: { monarch: 0.2 } },
    deepquiver: { name: 'Bottomless', text: 'Carry 2 more shots', effect: { ammo: 2 } },
    longsight: { name: 'Longsight', text: 'Shots deal 20% more damage to distant enemies', effect: { far: 0.2 } },
    wintering: { name: 'Wintering', text: 'Chills last 60% longer', effect: { chill: 0.6 } },
    volatile: { name: 'Volatile', text: 'Explosions deal 25% more damage', effect: { boom: 0.25 } },
    lightstep: { name: 'Lightstep', text: 'Dodges cost 25% less stamina', effect: { dodge: 0.25 } },
    trickster: { name: 'Trickster', text: 'Bolts and balls bounce once more', effect: { bounces: 1 } },
    loyal: { name: 'Loyal', text: 'Pets deal 25% more damage', effect: { pet: 0.25 } },
    brimming: { name: 'Brimming', text: 'Mana refills 30% faster', effect: { mana: 0.3 } },
    quickened: { name: 'Quickened', text: 'Artefacts recharge 15% faster', effect: { recharge: 0.15 } },
    resonant: { name: 'Resonant', text: 'Artefacts deal 20% more damage', effect: { artefact: 0.2 } }
  },
  // What makes an ethereal special. Artefacts use these as they are. Weapons and pets get a power from their first tree instead: see powers.js. The code for each is in rules.js: search for sig(
  signatures: {
    sword: { name: 'Echoing Blade', text: 'When a combo lands, a ghost of the swing hits everything again a moment later', power: 0.95, wait: 0.28 },
    dagger: { name: 'Storm of Knives', text: 'Its explosions throw knives in every direction', knives: 6, power: 9 },
    hammer: { name: 'Rending Earth', text: 'Combos send a crack racing forward through the ground, hitting everything on the way', steps: 5, gap: 24, radius: 22, power: 13 },
    bow: { name: 'Homeward Flight', text: 'Arrows pass through everything, then turn round and fly back to you through it all again', power: 0.6 },
    crossbow: { name: 'Splintering Light', text: 'Every bounce splits off another bolt', power: 0.5 },
    ball: { name: 'Boundless', text: 'Walls make it explode and fly off faster, up to 5 times a throw, without using up a bounce', walls: 5, power: 0.9, speed: 300 },
    anchor: { name: 'Leviathan’s Cast', text: 'Let go at speed 3 or more and the anchor flies where you aim, hitting everything both ways and shaking the ground where it lands', power: 16, land: 16, radius: 46, speed: 420, from: 3, keep: 2 },
    rod: { name: 'Net of Fates', text: 'Every catch brings up to three of its neighbours along and bruises them', count: 3, range: 75, power: 14 },
    umbrella: { name: 'Skyward', text: 'Opening it can lift you out of reach for a moment, and you land with a quake. Ready every 4 s', time: 0.7, wait: 4, power: 20, radius: 50 },
    concertina: { name: 'Enchanting Melody', text: 'At full tempo, every fourth note makes everyone who hears it dance on the spot', time: 1.1 },
    beehive: { name: 'Long Live the Queen', text: 'Every enemy it beats hatches five more bees', bees: 5 },
    pet: { name: 'Kindred Spirit', text: 'It brings its little one, which fights beside it at half strength', power: 0.5 },
    staff: { name: 'Lingering Storm', text: 'Leaves a storm over the nearest enemy that keeps striking for 4 s', power: 8, life: 4 },
    quickroot: { name: 'Endless Roots', text: 'When a rooted enemy falls, its roots spread to everything around it', range: 75, share: 0.75 },
    totem: { name: 'Faithful Guardian', text: 'The totem gets up and follows you', speed: 100 },
    horn: { name: 'Turning Wind', text: 'Enemy shots fly back at whoever sent them', power: 16 },
    lens: { name: 'Beacon', text: 'The beam sweeps all the way round you' },
    bell: { name: 'Final Toll', text: 'The void bursts when it closes', power: 30, radius: 65 }
  },
  longsightRange: 85,
  // An enemy caught in several blasts within this many seconds only feels the first one's full push.
  brace: { time: 0.7, share: 0.25 },

  // Dropped by mobs. Someone packed these for a long journey.
  foods: {
    roll: { name: 'Bread roll', heal: 12, weight: 55 },
    tart: { name: 'Berry tart', heal: 22, weight: 32 },
    lunch: { name: 'Wrapped lunch', heal: 40, weight: 13 }
  },
  foodDrop: { chance: 0.16, hurt: 0.36, hurtBelow: 0.4, life: 25 }
});
