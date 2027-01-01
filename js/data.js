// All tunable content lives here, so balancing never means touching the rules.
globalThis.DATA = {
  rarities: [
    { id: 'common', name: 'Common', mult: 1, trees: 1, quirks: 0, weight: 42, scrap: 1, colour: '#c9bfae' },
    { id: 'rare', name: 'Rare', mult: 1.2, trees: 1, quirks: 0, weight: 28, scrap: 2, colour: '#5fb4e8' },
    { id: 'epic', name: 'Epic', mult: 1.45, trees: 2, quirks: 1, weight: 17, scrap: 4, colour: '#c08cf5' },
    { id: 'mythic', name: 'Mythic', mult: 1.7, trees: 2, quirks: 1, weight: 9, scrap: 7, colour: '#ff9466' },
    { id: 'ethereal', name: 'Ethereal', mult: 2, trees: 3, quirks: 1, weight: 4, scrap: 12, colour: '#7ff0d0' }
  ],
  stats: {
    sharpness: 'Damage', sturdiness: 'Knockback', durability: 'Hits before it needs repair', effectiveness: 'Skill tree power'
  },
  // Artefacts roll these instead. Points in the first two bring the real mana cost and cooldown down.
  artefactStats: { thrift: 'Mana cost', quickness: 'Cooldown', durability: 'Casts before it needs repair', effectiveness: 'Damage and duration' },
  // Points take off at most this share, half of it by "half" points, and every level-up a little more.
  // With trees and armour on top, savings past "easy" count for less and less, and never reach "easy" plus "rest".
  thrift: { most: 0.4, half: 150, level: 0.01, easy: 0.35, rest: 0.15 },
  statCap: 0.45,

  // Every item has three tree slots. Its rarity says how many are open, and leaves open the rest. What lands in them is up to luck.
  treeSlots: 3,
  kits: 3, // Loadouts
  leafCost: { repair: 3, reroll: 8, reforge: 15, open: 30, ascend: [35, 75, 150, 270] },
  // As far as items go to begin with, and with every step of World's crown bought at Yggdrasil
  maxLevel: 100, peakLevel: 255,
  // An item can only be levelled this far past the level it dropped at, so newer drops always win in the end.
  growth: 5,
  levelCost: level => ({ leaves: 8 + (level - 10), xp: 60 + 15 * (level - 10) }),
  blessings: {
    heart: { name: 'Heartwood', text: '+10 maximum health', max: 10, cost: n => 15 + 10 * n, each: 10 },
    quick: { name: 'Nimble bark', text: 'Dodge recharges 8% faster', max: 5, cost: n => 25 + 15 * n, each: 0.08 },
    sap: { name: 'Sweet sap', text: 'Heal 8 more after each wave', max: 5, cost: n => 20 + 12 * n, each: 8 },
    // The rest work like quirks: `aid` is the bonus they add to.
    dew: { name: 'Morning dew', text: '+10 maximum mana', max: 5, cost: n => 20 + 12 * n, each: 10, aid: 'maxMana' },
    spring: { name: 'Deep roots', text: 'Mana refills 8% faster', max: 5, cost: n => 25 + 15 * n, each: 0.08, aid: 'mana' },
    wind: { name: 'Second wind', text: '+10 maximum stamina', max: 5, cost: n => 20 + 12 * n, each: 10, aid: 'maxStamina' },
    bark: { name: 'Ironbark', text: 'Take 2% less damage', max: 5, cost: n => 40 + 25 * n, each: 0.02, aid: 'resist' },
    fruit: { name: 'Ripe fruit', text: 'Food heals 15% more', max: 4, cost: n => 20 + 12 * n, each: 0.15, aid: 'food' },
    bough: { name: 'Golden bough', text: 'Mobs drop 8% more leaves', max: 5, cost: n => 40 + 25 * n, each: 0.08, aid: 'leaves' },
    reach: { name: 'Wide canopy', text: 'Leaves drift to you from 30% further away', max: 3, cost: n => 25 + 15 * n, each: 0.3, aid: 'magnet' },
    last: { name: 'Last leaf', text: 'A blow that would fell you leaves you standing instead, once every 8 waves', max: 1, cost: () => 250, each: 8 },
    // These two take a number instead of a row of pips. The bag can grow for ever.
    bag: { name: 'Hollow trunk', text: '4 more spaces in your bag', max: Infinity, cost: n => 20 + 4 * n, each: 4 },
    peak: { name: 'World’s crown', text: 'Items can reach 1 level higher', max: 155, cost: n => 60 + 5 * n, each: 1 }
  },
  // Colours for sorting your gear. Players can name them.
  tags: [{ id: 'red', name: 'Red', colour: '#f0566f' }, { id: 'orange', name: 'Orange', colour: '#f59a3c' }, { id: 'yellow', name: 'Yellow', colour: '#f7dc55' }, { id: 'green', name: 'Green', colour: '#7fd069' }, { id: 'blue', name: 'Blue', colour: '#58a8f5' }, { id: 'purple', name: 'Purple', colour: '#b98af2' }],
  // Caches always hold something rare or better, but only up to the best tier of mob you've beaten.
  caches: {
    any: { name: 'Leaf cache', text: 'Could be anything', cost: 50 },
    weapon: { name: 'Weapon cache', text: 'A weapon', cost: 80, cls: ['weapon'] },
    armour: { name: 'Armour cache', text: 'A piece of armour', cost: 80, cls: ['armour'] },
    magic: { name: 'Charm cache', text: 'An artefact or a pet', cost: 80, cls: ['artefact', 'pet'] },
    // These are paid for in XP, by an item that has finished all its trees and has no other use for it.
    veteran: { name: 'Veteran crate', text: 'Rare or better, bought with spare XP', xp: 3000 },
    ethereal: { name: 'Ethereal crate', text: 'Always an ethereal', xp: 50000, rarity: 4 }
  },
  // Mobs of the two best tiers lose some health when they're level with your best weapon, so a fair fight doesn't drag on.
  fair: { most: [0, 0, 0, 0.25, 0.35], from: -7, full: 0 },
  loot: { pity: 7, bag: 80, fresh: 0.5 },
  // Slots open as the player explores, up to 7.
  slots: { start: 3, more: [{ area: 'deepspine', wave: 5 }, { area: 'deepspine', wave: 8 }, { area: 'stillwinter', wave: 8 }, { area: 'choir', wave: 8 }] },
  player: { hp: 100, speed: 92, safe: 1.1, radius: 5, dashSpeed: 270, dashTime: 0.17,
    // The recharge starts once a dodge and its afterglow are over, so there's always a gap when you can be hit. No upgrade gets it below dashLeast.
    dashWait: 0.8, dashLeast: 0.45, dashSafe: 0.25, swapWindow: 1.2,
    // Stamina refills slowly while you act and quickly once you pause. Swings without enough of it are weak.
    stamina: { max: 100, dash: 18, regen: 14, rest: 55, wait: 0.4, tired: 0.5 },
    held: 0.75, // What's left of a blow when you hold attack down instead of pressing it
    mana: { max: 100, regen: 5, onHit: 2 }
  },

  // Each area has its own wave count. A mob's level is the area's first level plus the wave.
  areas: {
    deepspine: { name: 'Deepspine', text: 'A hollow mountain, warm with Lava Turtles', level: 1, mobs: {
      kilnback: { from: 1, weight: 4 }, wickling: { from: 2, weight: 3 }, mossmother: { from: 4, weight: 2 }, magpie: { from: 5, weight: 2 } } },
    stillwinter: { name: 'Stillwinter', text: 'A town frozen in the middle of its festival', level: 10, needs: { area: 'deepspine', wave: 8 }, mobs: {
      stillwight: { from: 1, weight: 4 }, wickling: { from: 1, weight: 2 }, kilnback: { from: 3, weight: 2 }, magpie: { from: 4, weight: 2 } } },
    choir: { name: 'The Drowned Choir', text: 'A sunken cathedral where nearly everything is soaked', level: 20, needs: { area: 'stillwinter', wave: 8 }, mobs: {
      tollkeeper: { from: 1, weight: 4 }, mossmother: { from: 1, weight: 3 }, stillwight: { from: 3, weight: 2 }, magpie: { from: 4, weight: 2 } } },
    kilnlands: { name: 'The Kilnlands', text: 'A burning foundry. Lava sets anything alight that isn’t used to it, so push mobs in, and use the water troughs if it’s you', level: 28, needs: { area: 'choir', wave: 8 }, mobs: {
      echolisk: { from: 1, weight: 4 }, kilnback: { from: 1, weight: 3 }, wickling: { from: 2, weight: 2 }, tollkeeper: { from: 4, weight: 2 } } },
    steppe: { name: 'The Hanging Steppe', text: 'Drifting islands of grass, where the wind bends every shot', level: 36, needs: { area: 'kilnlands', wave: 8 }, wind: 26, mobs: {
      skywyrm: { from: 1, weight: 4 }, magpie: { from: 1, weight: 3 }, mossmother: { from: 3, weight: 2 }, wickling: { from: 4, weight: 2 } } },
    glass: { name: 'The Glass Desert', text: 'Lightning turned the sand to glass and never left. It isn’t fussy about who it hits', level: 44, needs: { area: 'steppe', wave: 8 }, strikes: { every: 5, radius: 26, damage: 20, share: 0.1 }, mobs: {
      parallax: { from: 1, weight: 4 }, stillwight: { from: 1, weight: 3 }, echolisk: { from: 3, weight: 2 }, skywyrm: { from: 5, weight: 2 } } }
  },
  // Fire burns once a second until it runs out or gets wet. Every dodge shakes a second off.
  // `field` is how hard burning ground burns for its power, `foes` how hard a mob's fire burns for its damage.
  fire: { time: 3, field: 2.1, foes: 0.45, ember: 0.12, dodge: 1 },
  // The training yard: where you start, where the dummies stand, and how long a beaten one stays down
  yard: { start: { x: 250, y: 215 }, posts: [{ x: 338, y: 188 }, { x: 338, y: 242 }, { x: 368, y: 215 }, { x: 440, y: 215, big: true }], back: 1.4, hp: 75, big: 12, mana: 14 },
  lava: { player: 6, mobs: 0.045 }, // Health a second, and share of a mob's health a second

  // Boss fights. Each has a hall of its own, and the boss is as strong as the gear you bring.
  hall: { l: 96, r: 544, t: 64, b: 368 }, // Every hall is this big, wall to wall
  bosses: {
    odrun: { name: 'Odrun, Mountain Guardian', text: 'He holds up the roof of the world. Hurting him brings some of it down', needs: { area: 'deepspine', wave: 10 }, minLevel: 12, tier: 3, star: 'cragheart',
      // He turns up by himself between waves. The chance grows with every wave since he last came, and there's no turning him away.
      omen: { level: 10, quiet: 5, each: 0.1, most: 0.6, warning: 6 },
      x: 320, y: 116, start: { x: 320, y: 326 }, hp: 1000, damage: 18, stone: 0.55, cracked: 1.6, rockHit: 0.05, hitsToStagger: 2, stagger: 3.4, rocks: 7,
      lines: ['Not yet.', 'A little longer.', 'Long enough.'] }
  },
  // The better your gear, the more health a boss brings and the harder it hits. Between phases it rouses itself, and nothing gets through for a moment.
  bossMight: { hp: 1, more: 2.2, damage: 0.9, tough: 0.65, from: 0.45, rouse: 1.5, gates: [0.66, 0.33], burst: 0.05 },
  // What a boss leaves behind, on top of its charm. The first time you beat one, the best piece is always ethereal.
  bossLoot: { epic: 0.4, level: 3, leaves: 20 },
  // Lodestars, one from each boss. They work all the time.
  stars: { cragheart: { name: 'Cragheart', text: 'The first blow of every wave does nothing to you' } },

  // Stone leaves that grow in co-op dungeons instead of Yggdrasil's. The rest of it is in trial.js.
  trial: { more: 2, windfall: 30 },

  // The roguelite mode: one item, five lives, and a choice of six rewards after every wave.
  run: {
    lives: 5, bossHp: 0.75, level: floor => 1 + Math.floor((floor - 1) * 1.5), slots: [3, 6, 10, 14],
    stages: [['deepspine', 5], ['odrun', 1], ['stillwinter', 5], ['choir', 5], ['kilnlands', 5], ['steppe', 5], ['glass', 5]],
    // Playing alone: you pick two rewards a floor, and trial leaves grow faster
    solo: {
      picks: 2, leaves: 1.5, clear: 12, // More leaves from mobs, and a handful for every floor
      // Gentler than co-op for the first ten floors or so, and then steeper all the way down
      level: floor => 1 + Math.floor((floor - 1) * 1.2 + (floor - 1) ** 2 * 0.04),
      // From `from` on, every floor also makes mobs this much tougher and harder hitting, and now and then one more of them fights you at once
      deep: { from: 10, health: 0.08, damage: 0.09, rush: 0.003, crowd: 6, most: 10 }
    },
    // Chests bought with the XP your gear hasn't spent, when playing alone. `least` is the worst tier inside, and `rift` the chance of a riftborn item.
    chests: {
      lucky: { name: 'Lucky chest', text: 'Could be anything, rare or better. 1 in 10 is riftborn', xp: 8000, least: 1, rift: 0.1, badge: 'swap' },
      ethereal: { name: 'Ethereal chest', text: 'Always an ethereal. 1 in 10 is riftborn', xp: 40000, least: 4, rift: 0.1, badge: 'star' },
      rift: { name: 'Riftborn chest', text: 'Always an ethereal, and always riftborn', xp: 100000, least: 4, rift: 1, badge: 'warp' }
    },
    others: 20, // Trial leaves for six other rewards, and 20 more each time on the same floor
    perks: {
      heart: { badge: 'guard', name: 'Thick bark', text: '+20 maximum health for the rest of the run' },
      whet: { badge: 'might', name: 'Whetstone', text: 'The weapon in your hand gains 4 levels' },
      insight: { badge: 'swap', name: 'Insight', text: 'Unlock the next two upgrades on the weapon in your hand' },
      leaves: { badge: 'spores', name: 'Windfall', text: '60 trial leaves to spend in this run' },
      quick: { badge: 'haste', name: 'Nimble bark', text: 'Your dodge recharges 8% faster' },
      sap: { badge: 'heal', name: 'Sweet sap', text: 'Heal 8 more after every wave' }
    }
  },


  // Waves get longer and tougher. The last three go by mob level, not wave. Dying drops you back one wave.
  waves: {
    count: w => Math.min(14, 2 + Math.floor(w * 0.8)),
    alive: w => Math.min(6, 2 + Math.floor(w / 3)),
    rifts: n => n < 3 ? 1 : n < 9 ? 2 : 3, // Places that mobs come through
    attackers: l => Math.min(4, 2 + Math.floor(l / 14)),
    health: l => l <= 28 ? 1 + 0.07 * (l - 1) + 0.0055 * (l - 1) ** 2 : 6.9 + 0.27 * (l - 28),
    speed: l => Math.min(1.4, 1 + 0.025 * (l - 1)),
    damage: l => Math.min(1.8, 1 + 0.016 * (l - 1)),
    rest: 3.5, heal: 30
  },

  // A mob's tier matches the item rarities. "drops" is the chance of each weapon rarity, never above the mob's own tier.
  tiers: [
    { hp: 1, monarchHp: 1, damage: 1, xp: 1, leaves: 1, size: 1, chance: 0.1, drops: [100, 0, 0, 0, 0] },
    { hp: 1.6, monarchHp: 1.4, damage: 1.12, xp: 1.6, leaves: 1, size: 1.1, chance: 0.16, drops: [45, 55, 0, 0, 0] },
    { hp: 2.6, monarchHp: 2.1, damage: 1.3, xp: 2.6, leaves: 2, size: 1.2, chance: 0.22, drops: [10, 45, 45, 0, 0] },
    { hp: 4.2, monarchHp: 3.1, damage: 1.5, xp: 4.2, leaves: 3, size: 1.32, chance: 0.28, drops: [0, 15, 45, 40, 0] },
    { hp: 7, monarchHp: 4.5, damage: 1.8, xp: 7, leaves: 5, size: 1.45, chance: 0.36, drops: [0, 0, 25, 40, 35] }
  ],
  // How often each tier appears. Levels in between blend the two nearest rows.
  tierOdds: [
    { level: 1, odds: [100, 0, 0, 0, 0] },
    { level: 8, odds: [55, 36, 9, 0, 0] },
    { level: 16, odds: [25, 40, 28, 7, 0] },
    { level: 26, odds: [10, 28, 38, 20, 4] },
    { level: 38, odds: [3, 15, 34, 34, 14] },
    { level: 55, odds: [0, 6, 24, 40, 30] }
  ],

  // The most mythic and ethereal mobs one wave can hold.
  tierCap: { 3: l => 2 + Math.floor(l / 12), 4: l => 1 + Math.floor(l / 20) },

  // "gear" is how likely each item type is when this species drops one.
  mobs: {
    kilnback: {
      guide: { does: 'Winds up, then charges in a straight line', resists: 'Hits to the face, until its armour breaks', weak: 'Strikes from behind, two hammer blows, or charging into a wall' },
      name: 'Lava Turtle', gear: { hammer: 24, anchor: 22, pet: 16, sword: 14, totem: 12, ball: 12, chest: 22, boots: 10 }, hp: 80, speed: 36, turn: 2.3, radius: 9, damage: 20, xp: 50,
      moves: [
        { id: 'charge', name: 'Charge', level: 1, text: 'Barrels at you in a straight line' },
        { id: 'cinder', name: 'Cinder trail', level: 9, text: 'Its charge leaves the ground burning' },
        { id: 'erupt', name: 'Eruption', level: 14, text: 'When it stops, its shell throws lava all around it' },
        { id: 'recharge', name: 'Turnabout', level: 19, text: 'Misses, turns and charges again' }],
      chargeSpeed: 205, chargeTime: 0.95, windup: 0.6, stun: 1.5, rest: 0.8, frontAngle: 1.05
    },
    wickling: {
      guide: { does: 'Keeps its distance and throws embers you can swat', resists: 'All damage while lit', weak: 'Water, water blades and Gale Fletcher arrows, which put it out' },
      name: 'Lantern Imp', gear: { sword: 22, dagger: 20, umbrella: 22, staff: 18, lens: 18, wyrm: 9, helmet: 8, hat: 11, hood: 9, sandals: 9, robe: 7 }, hp: 36, speed: 50, radius: 6, damage: 13, xp: 40,
      moves: [
        { id: 'ember', name: 'Ember', level: 1, text: 'Throws an ember you can swat' },
        { id: 'flare', name: 'Flare', level: 8, text: 'Throws three at once' },
        { id: 'vanish', name: 'Vanish', level: 13, text: 'Hops away in a puff when you get close, and leaves a flame behind' },
        { id: 'lantern', name: 'Falling lantern', level: 17, text: 'Drops fire where you are standing' }],
      avoids: ['water', 'moss'], near: 80, far: 135, windup: 0.45, wait: 2, shotSpeed: 125, litTaken: 0.4, snuffTime: 5
    },
    mossmother: {
      guide: { does: 'Slams the ground and heals nearby mobs', resists: 'Lightning and moss', weak: 'Cold, which also stops the healing. Eight bolts overload and stun it' },
      name: 'Moss Golem', gear: { hammer: 26, beehive: 24, quickroot: 20, bow: 16, totem: 14, leggings: 11, waders: 12, chest: 7, robe: 7 }, hammerTree: 'mosstrous', hp: 150, speed: 24, radius: 11, damage: 26, xp: 90,
      windup: 0.85, moves: [
        { id: 'slam', name: 'Slam', level: 1, text: 'Pounds the ground around it hard enough to shake it' },
        { id: 'fissure', name: 'Fissure', level: 9, text: 'The slam splits the ground open towards you' },
        { id: 'spores', name: 'Spore lob', level: 11, text: 'Lobs three bursting spores from a distance' },
        { id: 'ripple', name: 'Ripple', level: 22, text: 'A second, wider slam follows the first' }],
      slam: 42, rest: 1, healEvery: 4.5, heal: 0.1, healRange: 95, absorb: 8, overload: { hp: 0.2, monarch: 0.06 }, coldTaken: 1.3, mossTaken: 0.5
    },
    magpie: {
      guide: { does: 'Punches up close and throws back what it catches, up to two arrows', resists: 'Arrows from the front, until its hands are full', weak: 'Swords and hammers, which deal 25% more' },
      name: 'Iron Raven', gear: { bow: 24, crossbow: 26, rod: 18, wyrm: 14, horn: 14, dagger: 16, boots: 9, sabatons: 10, helmet: 8, warplate: 9 }, hp: 105, speed: 44, radius: 9, damage: 18, xp: 70,
      windup: 0.45, rest: 0.7, moves: [
        { id: 'punch', name: 'Punch', level: 1, text: 'Lunges with an iron wing' },
        { id: 'darts', name: 'Feather darts', level: 10, text: 'Fans three feathers from range' },
        { id: 'swoop', name: 'Swoop', level: 18, text: 'Leaps onto the spot where you stood' },
        { id: 'whirl', name: 'Feather storm', level: 26, text: 'Lands in a spin that flings feathers every way' }],
      reach: 32, avoids: ['moss'], catchAngle: 1.4, catchMax: 2, dart: 0.6, throwSpeed: 210, meleeTaken: 1.25
    },
    stillwight: {
      guide: { does: 'Only moves while you move, dodge or swing', resists: 'Cold, which never slows it', weak: 'Patience. Stand still to freeze it and get your breath back' },
      name: 'Frost Phantom', gear: { concertina: 26, ball: 22, crossbow: 18, bell: 18, umbrella: 16, chest: 10, robe: 9, leggings: 9, hood: 9 }, hp: 88, speed: 74, radius: 8, damage: 20, xp: 75,
      moves: [
        { id: 'grasp', name: 'Grasp', level: 1, text: 'Reaches for you up close' },
        { id: 'frostbite', name: 'Frostbite', level: 14, text: 'Its touch slows you for 2 s' },
        { id: 'icepath', name: 'Ice path', level: 18, text: 'Ice spikes run on past the spot it reached for' },
        { id: 'lurch', name: 'Lurch', level: 22, text: 'Closes in twice as fast while you dodge' }],
      windup: 0.5, reach: 30, rest: 0.9, slow: 2
    },
    tollkeeper: {
      guide: { does: 'Throws coins that steal stamina and mana', resists: 'Artefacts, which deal half damage', weak: 'Being caught. Beating it pays back double the mana it took' },
      name: 'Tollkeeper', gear: { rod: 18, dagger: 22, concertina: 20, bell: 16, staff: 16, lens: 14, hat: 10, helmet: 9, waders: 12, leggings: 7 }, hp: 76, speed: 46, radius: 8, damage: 14, xp: 85,
      moves: [
        { id: 'toll', name: 'Toll', level: 1, text: 'A coin that takes 25 mana and 20 stamina' },
        { id: 'double', name: 'Double toll', level: 25, text: 'Throws two coins, one after the other' },
        { id: 'shower', name: 'Coin shower', level: 28, text: 'Tosses a handful in the air. Mind where they land' },
        { id: 'interest', name: 'Interest', level: 31, text: 'Heals whenever it steals' }],
      avoids: ['moss'], near: 62, far: 120, windup: 0.5, wait: 2.2, shotSpeed: 150, mana: 25, stamina: 20, bonus: 20, heal: 0.12
    },
    echolisk: {
      guide: { does: 'Repeats your last attack 2 seconds later', resists: 'The item that hit it last', weak: 'Switching items between hits' },
      name: 'Echolisk', gear: { concertina: 24, crossbow: 22, sword: 20, umbrella: 18, staff: 16, boots: 9, sandals: 9, hood: 9, kilt: 9 }, hp: 92, speed: 52, radius: 9, damage: 17, xp: 95,
      moves: [
        { id: 'echo', name: 'Echo', level: 1, text: 'Copies your last attack, near or far' },
        { id: 'chorus', name: 'Chorus', level: 33, text: 'Every echo happens twice' },
        { id: 'feedback', name: 'Feedback', level: 39, text: 'Echoed shots fan out in threes' },
        { id: 'boom', name: 'Sound wave', level: 42, text: 'Echoed blows send out a ring of sound. Dodge through it' }],
      near: 45, far: 95, delay: 2, reach: 44, windup: 0.4, rest: 0.5, shotSpeed: 170, heard: 0.55
    },
    skywyrm: {
      guide: { does: 'Circles out of reach, then dives at you and rests where it lands', resists: 'Swings and quakes while it is in the air', weak: 'Shots, roots, void bells and gale horns, which bring it down' },
      name: 'Cloud Drake', gear: { bow: 28, wyrm: 24, horn: 18, rod: 16, beehive: 20, quickroot: 14, sandals: 11, boots: 8, kilt: 12, leggings: 6 }, hp: 104, speed: 78, radius: 10, damage: 21, xp: 105,
      moves: [
        { id: 'dive', name: 'Dive', level: 1, text: 'Drops onto the spot where you stood' },
        { id: 'gale', name: 'Wingbeat', level: 40, text: 'Beats its wings to fling three feathers' },
        { id: 'thunder', name: 'Thunderclap', level: 43, text: 'Lightning falls around the spot where it lands' },
        { id: 'circle', name: 'Second pass', level: 46, text: 'Dives twice before it rests' }],
      orbit: 85, circling: 46, windup: 0.65, dive: 0.5, rest: 1.9, grounded: 2.6, tire: 0.14, shotSpeed: 160, dart: 0.6
    },
    parallax: {
      guide: { does: 'Splits into clones and hides among them', resists: 'Being told apart', weak: 'Its shadow, because clones don’t have one, and anything that hits an area' },
      name: 'Mirage Fox', gear: { lens: 22, bell: 22, ball: 20, dagger: 18, anchor: 18, hat: 9, helmet: 7, kilt: 8, sabatons: 9, robe: 6 }, hp: 96, speed: 48, radius: 9, damage: 17, xp: 110,
      moves: [
        { id: 'shards', name: 'Shards', level: 1, text: 'Throws sharp glass. A clone’s glass only hurts half as much' },
        { id: 'mirage', name: 'Clones', level: 1, text: 'Vanishes and comes back as three foxes all around you. One hit breaks a clone' },
        { id: 'burst', name: 'Shatter', level: 50, text: 'Its clones burst into flying glass when they break' },
        { id: 'refract', name: 'Refract', level: 53, text: 'Swaps places with a clone when it is hit' }],
      near: 60, far: 115, windup: 0.5, wait: 2.1, shotSpeed: 165, split: 0.6, clones: 2, more: 50, again: 6.5, around: 88
    },
    odrun: { boss: true, name: 'Odrun, Mountain Guardian', gear: { hammer: 30, anchor: 25, totem: 20, sword: 15, umbrella: 10, warplate: 22, sabatons: 14, chest: 8 }, hp: 1050, speed: 0, radius: 24, damage: 21, xp: 400, moves: [], windup: 1.1, rest: 1, guide: {} },
    // Only stands in the training yard
    dummy: { prop: true, name: 'Training dummy', gear: {}, hp: 60, speed: 0, radius: 10, damage: 8, xp: 0, moves: [], windup: 0.6, wait: 3, shotSpeed: 130, guide: {} }
  },

  // Any mob can arrive as a monarch. The chance is per mob, starts at level 3 and keeps climbing.
  monarch: {
    from: 3, minTier: 1, perWave: 2, chance: w => w < 3 ? 0 : Math.min(0.08, 0.018 + 0.0025 * (w - 3)),
    hp: base => 200 + base * 2.2, damage: 1.25, size: 1.4, xp: 5, leaves: 8, push: 0.3, stun: 0.5,
    names: ['Oru', 'Tamsin', 'Big Hesk', 'Wen', 'Ibbo', 'Marrow', 'Little Sef', 'Dunya', 'Corrin', 'Yaffle'],
    traits: {
      frenzied: { name: 'Frenzied', text: 'faster, with quicker attacks', speed: 1.35, windup: 0.75 },
      ironhide: { name: 'Ironhide', text: 'takes 35% less damage', taken: 0.65 },
      mending: { name: 'Mending', text: 'heals itself and nearby mobs', self: 0.008, others: 0.03, range: 110 },
      stormcalled: { name: 'Stormcalled', text: 'calls lightning down on you', every: 2.8, radius: 22, damage: 18 },
      warding: { name: 'Warding', text: 'shields nearby mobs by 30%', shield: 0.7, range: 120 }
    }
  }
};

// What the player can choose to look like. Hair styles and faces are drawn in art.js.
DATA.looks = (() => {
  const of = list => list.map(([id, name, col]) => ({ id, name, col }));
  return {
    skin: { name: 'Skin', options: of([['fair', 'Fair', '#f8d8b8'], ['peach', 'Peach', '#f2c39b'], ['honey', 'Honey', '#dda06c'], ['amber', 'Amber', '#c08050'], ['chestnut', 'Chestnut', '#94593a'], ['umber', 'Umber', '#6b3f2b'], ['moss', 'Moss', '#9cc07a'], ['dusk', 'Dusk', '#a99bd8']]) },
    hair: { name: 'Hair', options: of([['short', 'Short'], ['long', 'Long'], ['spikes', 'Spikes'], ['bun', 'Bun'], ['curls', 'Curls'], ['ponytail', 'Ponytail'], ['crest', 'Crest'], ['bob', 'Bob'], ['hood', 'Hood'], ['bald', 'None']]) },
    dye: { name: 'Hair colour', options: of([['brown', 'Brown', '#6b3f2e'], ['black', 'Black', '#2c2433'], ['blonde', 'Blonde', '#e2b552'], ['ginger', 'Ginger', '#c9582e'], ['silver', 'Silver', '#c9ced8'], ['rose', 'Rose', '#e0709a'], ['teal', 'Teal', '#2f9c94'], ['indigo', 'Indigo', '#4f55b8'], ['leaf', 'Leaf', '#6fa445'], ['violet', 'Violet', '#8f57c4']]) },
    face: { name: 'Face', options: of([['plain', 'Plain'], ['freckles', 'Freckles'], ['glasses', 'Glasses'], ['beard', 'Beard'], ['patch', 'Eyepatch'], ['paint', 'War paint']]) },
    scarf: { name: 'Scarf', options: of([['red', 'Red', '#d8325f'], ['orange', 'Orange', '#ef8a35'], ['gold', 'Gold', '#f0c541'], ['green', 'Green', '#5aa852'], ['teal', 'Teal', '#35a7a0'], ['blue', 'Blue', '#3f7fd8'], ['purple', 'Purple', '#9355cf'], ['pink', 'Pink', '#f28fb8'], ['white', 'White', '#f0ece0'], ['black', 'Black', '#3a3346']]) },
    clothes: { name: 'Clothes', options: of([['cream', 'Cream', '#f4ead2'], ['sand', 'Sand', '#d8b582'], ['rust', 'Rust', '#b0573c'], ['olive', 'Olive', '#8c9450'], ['forest', 'Forest', '#3f7350'], ['sky', 'Sky', '#8cc4e8'], ['navy', 'Navy', '#3a4a86'], ['plum', 'Plum', '#7b4a7c'], ['slate', 'Slate', '#7d889c'], ['ink', 'Ink', '#443c55']]) },
    boots: { name: 'Belt and boots', options: of([['dusk', 'Dusk', '#4a3a4f'], ['leather', 'Leather', '#8a5638'], ['black', 'Black', '#2f2938'], ['white', 'White', '#dcd6ca'], ['red', 'Red', '#a83246'], ['blue', 'Blue', '#38589c']]) },
    armour: { name: 'Armour', options: of([['shown', 'Show it'], ['hidden', 'Hide it']]) }
  };
})();
DATA.look = { skin: 'peach', hair: 'short', dye: 'brown', face: 'plain', scarf: 'red', clothes: 'cream', boots: 'dusk', armour: 'shown' };
