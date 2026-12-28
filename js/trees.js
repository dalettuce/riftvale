// Every skill tree. A tree is five upgrades: four small ones, then a finale.
// Each upgrade is a trigger (when), an optional condition (only if) and an effect (what happens).
// To add one here: write it below, then add its id to a weapon's "trees" list in gear.js.
{
  const on = (name, text, trigger, effect, condition) => ({ name, text, trigger, effect, ...(condition && { condition }) });
  const always = (name, text, effect) => ({ name, text, trigger: 'passive', effect });
  // Upgrades carry their tree's element, so the things they make can be drawn in its colour.
  const tree = (name, element, ethereal, ups) => ({ name, element, ethereal, ups: ups.map(u => ({ ...u, element })) });

  DATA.costs = [50, 100, 150, 250, 400];
  DATA.trees = {
    // ---------- Sword ----------
    stormcaller: tree('Stormcaller', 'Thunder', 'Tempest Edge', [
      on('Skycaller', 'Every 6th hit calls lightning', 'onHit', { type: 'strike', power: 22 }, { every: 6 }),
      on('Stormwrath', 'Getting hit leaves a small storm', 'onHurt', { type: 'storm', power: 7, life: 4 }),
      always('Quicksilver veins', '20% faster, but take 5% more damage', { speed: 0.2, taken: 0.05 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      on('Drowned thunder', 'Every hit on a soaked enemy calls lightning', 'onHit', { type: 'strike', power: 7 }, { targetHas: 'soaked' })]),
    tidecutter: tree('Tidecutter', 'Wave', 'Tidal Fury', [
      on('Water blade', 'Combos launch a blade that soaks', 'onFinisher', { type: 'blade', power: 14 }),
      always('Undertow', 'Deal 20% more to soaked enemies', { vs_soaked: 0.2 }),
      always('Long tide', 'Blades fly 60% further', { bladeRange: 0.6 }),
      on('Silver wake', 'Dodging leaves a puddle that soaks', 'onDash', { type: 'puddle', life: 4 }),
      on('High water', 'Every swing launches a water blade', 'onSwing', { type: 'blade', power: 9 })]),
    emberedge: tree('Emberedge', 'Flame', 'Last Ember', [
      on('Kindle', 'Combos set enemies alight for 3 s', 'onFinisherHit', { type: 'status', status: 'burning', time: 3, power: 7 }),
      always('Stoke', 'Deal 20% more to burning enemies', { vs_burning: 0.2 }),
      on('Firewalker', 'Dodging makes you 30% faster for 2 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.3, time: 2 }),
      on('Flashover', 'Kills explode', 'onKill', { type: 'boom', power: 14, radius: 36 }),
      on('Wildfire', 'Every hit sets enemies alight for 4 s', 'onHit', { type: 'status', status: 'burning', time: 4, power: 9 })]),
    duskblade: tree('Duskblade', 'Void', 'Eventide', [
      always('Gathering dark', 'Deal 20% more to enemies above 80% health', { healthy: 0.2 }),
      on('Umbral mark', 'Combos wither enemies for 3 s, so everything hurts them 25% more', 'onFinisherHit', { type: 'status', status: 'withered', time: 3 }),
      on('Last light', 'Kills recharge your artefacts by 1 s', 'onKill', { type: 'cool', power: 1 }),
      always('Long shadow', 'Swings reach 20% further', { reach: 0.2 }),
      always('Nightfall', 'Hits finish off enemies below 20% health, or 7% for monarchs', { execute: 0.2 })]),
    winterguard: tree('Winterguard', 'Frost', 'Winter’s Oath', [
      on('Rime shield', 'Combos give you a barrier that absorbs 12 damage', 'onFinisher', { type: 'barrier', power: 12, time: 4 }),
      on('Frostbite', 'Combos chill enemies for 3 s', 'onFinisherHit', { type: 'status', status: 'chilled', time: 3 }),
      always('Brittle bones', 'Deal 20% more to chilled enemies', { vs_chilled: 0.2 }),
      always('Snowblind', 'Take 12% less damage', { taken: -0.12 }),
      on('Shattering blow', 'Combos burst into shards of ice', 'onFinisherHit', { type: 'shards', power: 14, count: 8 })]),
    mirrorblade: tree('Mirrorblade', 'Mind', 'Twinsoul', [
      always('Clear mind', '10% chance to deal double damage', { crit: 0.1 }),
      on('Turning thought', 'Swapping to it mid-fight makes you hit 25% harder for 3 s', 'onSwap', { type: 'buff', buff: 'might', power: 0.25, time: 3 }),
      always('Flowing form', 'Swing 12% faster', { swingSpeed: 0.12 }),
      always('Foresight', 'Another 10% chance to deal double damage', { crit: 0.1 }),
      on('Reflection', 'A ghostly blade repeats every combo', 'onFinisher', { type: 'ghost', power: 0.6 })]),

    // ---------- Dagger ----------
    sparkthief: tree('Sparkthief', 'Plasma', 'Starstealer', [
      on('Manathief', 'Every hit steals 1 mana', 'onHit', { type: 'mana', power: 1 }),
      always('Bright powder', 'Explosions cost 5 less mana', { boomCost: 5 }),
      always('Greater spark', 'Explosions reach 30% further', { boomSize: 0.3 }),
      on('Vanishing act', 'Kills refill 25 stamina', 'onKill', { type: 'stamina', power: 25 }),
      on('Starburst', 'Every 3rd hit also explodes for free', 'onHit', { type: 'boom', power: 11, radius: 30 }, { every: 3 })]),
    nightstep: tree('Nightstep', 'Void', 'Midnight Whisper', [
      always('Backstab', 'Deal 30% more from behind', { behind: 0.3 }),
      on('Shadowstride', 'Dodging makes you 25% faster for 2 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.25, time: 2 }),
      on('Fade', 'Dodging cuts damage taken by 30% for 2 s', 'onDash', { type: 'buff', buff: 'guard', power: 0.3, time: 2 }),
      always('Merciless', 'Deal 25% more to stunned enemies', { vs_stunned: 0.25 }),
      on('Ambush', 'Dodging makes you hit 60% harder for 1.5 s', 'onDash', { type: 'buff', buff: 'might', power: 0.6, time: 1.5 })]),
    venomkiss: tree('Venomkiss', 'Venom', 'Serpent’s Kiss', [
      on('Envenom', 'Hits poison enemies for 3 s', 'onHit', { type: 'status', status: 'poisoned', time: 3, power: 5 }),
      always('Deep venom', 'Deal 20% more to poisoned enemies', { vs_poisoned: 0.2 }),
      on('Stillness', 'Every 8th hit stuns for 0.8 s', 'onHit', { type: 'stun', time: 0.8 }, { every: 8 }),
      on('Bitter nectar', 'Kills heal you', 'onKill', { type: 'heal', power: 4 }),
      on('Withering touch', 'Hits wither enemies, so everything hurts them 25% more', 'onHit', { type: 'status', status: 'withered', time: 2.5 })]),
    quicksilver: tree('Quicksilver', 'Metal', 'Silver Fangs', [
      always('Honed edge', '12% chance to deal double damage', { crit: 0.12 }),
      always('Swift hands', 'Stab 12% faster', { swingSpeed: 0.12 }),
      always('Effortless', 'Stabs cost 25% less stamina', { stamCost: 0.25 }),
      always('Seeking point', 'Another 12% chance to deal double damage', { crit: 0.12 }),
      always('Thousand cuts', 'Each hit in a row on the same enemy deals 6% more, up to 48%', { ramp: 0.06 })]),
    galedancer: tree('Galedancer', 'Gust', 'Zephyr Wings', [
      on('Slipstream', 'Dodging makes you 25% faster for 2 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.25, time: 2 }),
      on('Second breath', 'Kills refill 20 stamina', 'onKill', { type: 'stamina', power: 20 }),
      on('Whirling guard', 'Dodging gives you a barrier that absorbs 8 damage', 'onDash', { type: 'barrier', power: 8, time: 3 }),
      always('Featherlight', 'Move 12% faster', { speed: 0.12 }),
      on('Dance of blades', 'Dodging sets three blades circling you for 4 s', 'onDash', { type: 'orbit', count: 3, power: 9, life: 4 })]),
    frostfang: tree('Frostfang', 'Frost', 'Polar Fang', [
      on('Cold steel', 'Hits chill enemies for 2 s', 'onHit', { type: 'status', status: 'chilled', time: 2 }),
      always('Hunter’s winter', 'Deal 15% more to chilled enemies', { vs_chilled: 0.15 }),
      on('Splinter', 'Every 5th hit throws out six ice shards', 'onHit', { type: 'shards', power: 7, count: 6 }, { every: 5 }),
      always('Killing frost', 'Hits finish off enemies below 8% health', { execute: 0.08 }),
      on('Avalanche', 'Kills burst into twelve ice shards', 'onKill', { type: 'shards', power: 12, count: 12 })]),

    // ---------- Warhammer ----------
    aftershock: tree('Aftershock', 'Earth', 'Mountain Breaker', [
      on('Tremor', 'Combos shake the ground around you', 'onFinisher', { type: 'quake', power: 10, radius: 44 }),
      always('Wide fault', 'Quakes reach 35% further', { quakeSize: 0.35 }),
      always('Crushing weight', 'Deal 30% more to stunned enemies', { vs_stunned: 0.3 }),
      on('Shellbreaker', 'Breaking armour sets off a quake', 'onBreak', { type: 'quake', power: 18, radius: 52 }),
      on('Fault line', 'Every hit sets off a quake', 'onHit', { type: 'quake', power: 9, radius: 40 })]),
    grudgeholder: tree('Grudgebearer', 'Metal', 'Oathkeeper', [
      always('Iron hide', 'Take 20% less damage', { taken: -0.2 }),
      on('Reckoning', 'Damage you take is added to your next hit, plus half again', 'onHurt', { type: 'store', power: 1.5 }),
      on('Unbroken', 'Kills heal you', 'onKill', { type: 'heal', power: 4 }),
      on('Wrathwave', 'Getting hit throws enemies away', 'onHurt', { type: 'quake', power: 16, radius: 56 }),
      always('Nothing forgotten', 'Each hit in a row on the same enemy deals 14% more, up to 112%', { ramp: 0.14 })]),
    mosstrous: tree('Mosstrous', 'Nature', 'Mosstrous Mallet', [
      on('Seedfall', 'Combos grow moss that slows, holds and hurts enemies', 'onFinisherHit', { type: 'moss', power: 6, radius: 28, life: 5, under: true }),
      always('Soft ground', 'Standing on your moss heals you', { mossHeal: 4 }),
      always('Deep roots', 'Moss spreads 30% wider, and hurts more the longer enemies stand in it, up to triple', { mossSize: 0.3, mossGrow: 1 }),
      on('Tangle', 'Every 5th hit roots an enemy for 1.2 s', 'onHit', { type: 'stun', time: 1.2 }, { every: 5 }),
      on('Overgrowth', 'Every hit grows moss that also drains 3% of an enemy’s health a second, or 1% from monarchs', 'onHit', { type: 'moss', power: 6, radius: 28, life: 4, under: true, drain: 0.03 })]),
    skybreaker: tree('Skybreaker', 'Thunder', 'Thunder Herald', [
      on('Thunderclap', 'Combos call lightning', 'onFinisherHit', { type: 'strike', power: 12 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      on('Rolling thunder', 'Breaking armour leaves a storm', 'onBreak', { type: 'storm', power: 10, life: 4 }),
      always('Charged swing', 'Swing 12% faster', { swingSpeed: 0.12 }),
      on('Wrath of the sky', 'Every hit calls lightning', 'onHit', { type: 'strike', power: 13 })]),
    emberforge: tree('Emberforge', 'Flame', 'Eternal Forge', [
      on('Molten strike', 'Hits set enemies alight for 3 s', 'onHit', { type: 'status', status: 'burning', time: 3, power: 7 }),
      always('White heat', 'Deal 20% more to burning enemies', { vs_burning: 0.2 }),
      on('Tempered', 'Combos give you a barrier that absorbs 12 damage', 'onFinisher', { type: 'barrier', power: 12, time: 4 }),
      always('Forgemaster', 'Deal 12% more damage', { damage: 0.12 }),
      on('Eruption', 'Combos explode', 'onFinisherHit', { type: 'boom', power: 26, radius: 42 })]),
    worldweight: tree('Worldweight', 'Void', 'Fallen Moon', [
      on('Heavy air', 'Combos drag nearby enemies in', 'onFinisher', { type: 'quake', power: 5, radius: 66, pull: true }),
      always('Crushing dark', 'Deal 6% more for each enemy near you, up to 24%', { crowd: 0.06 }),
      on('Collapse', 'Kills wither everything nearby for 3 s', 'onKill', { type: 'status', status: 'withered', time: 3, radius: 80 }),
      always('Long reach', 'Swings reach 20% further', { reach: 0.2 }),
      on('Event horizon', 'Combos plant a dark star in the enemy, which bursts 1 s later', 'onFinisherHit', { type: 'fuse', power: 34, radius: 52, time: 1 })]),

    // ---------- Bow ----------
    galefletcher: tree('Gale Fletcher', 'Gust', 'Whispering Gale', [
      on('Fan of four', 'Every 4th shot fires three arrows', 'onShoot', { type: 'fan' }, { every: 4 }),
      always('Tailwind', 'Arrows fly 30% faster and further', { shotSpeed: 0.3 }),
      always('Clean through', 'Arrows pierce one more enemy', { pierce: 1 }),
      always('Featherfoot', 'Move 15% faster', { speed: 0.15 }),
      on('Squall', 'Every shot fires three arrows', 'onShoot', { type: 'fan' })]),
    frostmark: tree('Frostmark', 'Frost', 'Winter’s Reach', [
      on('Cold snap', 'Hits chill, slowing enemies for 2.5 s', 'onHit', { type: 'status', status: 'chilled', time: 2.5 }),
      always('Brittle', 'Deal 20% more to chilled enemies', { vs_chilled: 0.2 }),
      on('Gleaner', 'Kills return 3 arrows', 'onKill', { type: 'arrows', power: 3 }),
      on('Deep freeze', 'Every 6th hit freezes for 1.2 s', 'onHit', { type: 'stun', time: 1.2 }, { every: 6 }),
      always('Shattered ice', 'Chilled enemies lose their front armour', { chillArmour: 1 })]),
    starfall: tree('Starfall', 'Plasma', 'Skyfall', [
      on('Falling star', 'Every 5th hit drops an exploding star', 'onHit', { type: 'boom', power: 16, radius: 32 }, { every: 5 }),
      always('Wide sky', 'Explosions reach 30% further', { boomSize: 0.3 }),
      on('Stardust', 'Kills give 10 mana', 'onKill', { type: 'mana', power: 10 }),
      always('Clear night', 'Arrows fly 20% faster and further', { shotSpeed: 0.2 }),
      on('Meteor shower', 'Every hit drops a small star', 'onHit', { type: 'boom', power: 8, radius: 28 })]),
    sunpiercer: tree('Sunpiercer', 'Flame', 'Dawnbringer', [
      on('Burning arrow', 'Hits set enemies alight for 3 s', 'onHit', { type: 'status', status: 'burning', time: 3, power: 7 }),
      always('Sunlit', 'Deal 20% more to burning enemies', { vs_burning: 0.2 }),
      always('Clean flight', 'Arrows pierce one more enemy', { pierce: 1 }),
      always('First light', 'Deal 25% more to enemies above 80% health', { healthy: 0.25 }),
      on('Solar flare', 'Hits on burning enemies explode', 'onHit', { type: 'boom', power: 11, radius: 34 }, { targetHas: 'burning' })]),
    wildwood: tree('Wildwood', 'Nature', 'Elder Song', [
      on('Rootbound', 'Hits tangle enemies for 1.5 s', 'onHit', { type: 'status', status: 'tangled', time: 1.5 }),
      always('Stalker', 'Deal 20% more to tangled enemies', { vs_tangled: 0.2 }),
      on('New growth', 'Kills return 2 arrows', 'onKill', { type: 'arrows', power: 2 }),
      always('Deep quiver', 'Carry 3 more arrows', { ammo: 3 }),
      on('Forest’s call', 'Every 6th shot grows a sapling that throws thorns for 6 s', 'onShoot', { type: 'sapling', power: 10, life: 6 }, { every: 6 })]),
    farseer: tree('Farseer', 'Mind', 'Far Horizon', [
      always('Keen eye', '15% chance to deal double damage', { crit: 0.15 }),
      always('Swift draw', 'Shoot 15% faster', { swingSpeed: 0.15 }),
      always('Ready hands', 'Arrows refill 25% faster', { reload: 0.25 }),
      always('True sight', 'Another 15% chance to deal double damage', { crit: 0.15 }),
      always('Unblinking', 'Each hit in a row on the same enemy deals 7% more, up to 56%', { ramp: 0.07 })]),

    // ---------- Crossbow ----------
    bankshot: tree('Ricochet', 'Metal', 'True Flight', [
      always('Glancing bolt', 'Bolts bounce once more', { bounces: 1 }),
      always('Gathering force', 'Each bounce adds 20% damage', { bounceDamage: 0.2 }),
      on('Rebound', 'Each bounce refills 6 stamina', 'onBounce', { type: 'stamina', power: 6 }),
      always('Taut string', 'Bolts fly 25% faster and further', { shotSpeed: 0.25 }),
      always('Endless echo', 'Bolts bounce three more times', { bounces: 3 })]),
    thunderbolt: tree('Thunderbolt', 'Thunder', 'Heaven’s Lance', [
      on('Storm-tipped', 'Each bounce calls lightning on the nearest enemy', 'onBounce', { type: 'strike', power: 6 }),
      always('Rainbringer', 'Deal 20% more to soaked enemies', { vs_soaked: 0.2 }),
      on('Thunderstruck', 'Every 5th hit stuns for 0.8 s', 'onHit', { type: 'stun', time: 0.8 }, { every: 5 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      on('Skyfire', 'Every 2nd hit calls lightning', 'onHit', { type: 'strike', power: 9 }, { every: 2 })]),
    trapper: tree('Thornwarden', 'Nature', 'Crimson Briar', [
      on('Snare', 'Hits tangle enemies, slowing them for 2 s', 'onHit', { type: 'status', status: 'tangled', time: 2 }),
      always('Hunter’s mark', 'Deal 25% more to tangled enemies', { vs_tangled: 0.25 }),
      on('Bramble tip', 'Every 3rd hit grows moss under the enemy', 'onHit', { type: 'moss', power: 5, radius: 26, life: 4, under: true }, { every: 3 }),
      always('Thicket', 'Moss spreads 30% wider', { mossSize: 0.3 }),
      on('Iron roots', 'Every 3rd hit roots an enemy for 1.5 s', 'onHit', { type: 'stun', time: 1.5 }, { every: 3 })]),
    frostlock: tree('Frostlock', 'Frost', 'Winter Star', [
      on('Icebound', 'Hits chill enemies for 2.5 s', 'onHit', { type: 'status', status: 'chilled', time: 2.5 }),
      always('Frozen heart', 'Deal 20% more to chilled enemies', { vs_chilled: 0.2 }),
      on('Hoarfrost', 'Kills give you a barrier that absorbs 10 damage', 'onKill', { type: 'barrier', power: 10, time: 5 }),
      always('Clear air', 'Bolts fly 25% faster and further', { shotSpeed: 0.25 }),
      on('Crystal storm', 'Every bounce throws out four ice shards', 'onBounce', { type: 'shards', power: 7, count: 4 })]),
    siegebreaker: tree('Siegebreaker', 'Earth', 'Siege Bastion', [
      always('Heavy bolts', 'Deal 15% more damage', { damage: 0.15 }),
      always('Ram', 'Deal 25% more to monarchs', { vs_monarch: 0.25 }),
      on('Shockwave', 'Every 5th hit shakes the ground around the enemy', 'onHit', { type: 'quake', power: 12, radius: 46, there: true }, { every: 5 }),
      always('Quick winch', 'Reloads 25% faster', { reload: 0.25 }),
      always('Breach', 'Deal 40% more to enemies above 80% health', { healthy: 0.4 })]),
    nightwatch: tree('Nightwatch', 'Void', 'Twilight Wings', [
      on('Black fletching', 'Every 4th hit withers for 3 s, so everything hurts them 25% more', 'onHit', { type: 'status', status: 'withered', time: 3 }, { every: 4 }),
      always('Unseen', 'Deal 25% more from behind', { behind: 0.25 }),
      on('Vanish', 'Dodging makes you 25% faster for 2 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.25, time: 2 }),
      always('Sixth bolt', 'Carry one more bolt', { ammo: 1 }),
      on('Midnight', 'Every 3rd hit plants a dark star, which bursts 1 s later', 'onHit', { type: 'fuse', power: 24, radius: 42, time: 1 }, { every: 3 })]),

    // ---------- Basketbomb ----------
    slamdunk: tree('Meteorfall', 'Earth', 'Worldshaker', [
      on('Concussion', 'Blasts stun for 0.4 s', 'onBoom', { type: 'stun', time: 0.4 }),
      always('Star iron', 'Deal 15% more damage', { damage: 0.15 }),
      on('Shockfront', 'Getting hit throws enemies away', 'onHurt', { type: 'quake', power: 6, radius: 56 }),
      always('Wide crater', 'Explosions reach 30% further', { boomSize: 0.3 }),
      on('Gravity’s call', 'Every blast also sets off a quake that drags enemies into it', 'onBoom', { type: 'quake', power: 13, radius: 60, there: true, pull: true }, { once: true })]),
    hothand: tree('Blazeheart', 'Flame', 'Burning Sun', [
      on('Ignition', 'Blasts set enemies alight for 3 s', 'onBoom', { type: 'status', status: 'burning', time: 3, power: 7 }),
      on('Rising heat', 'Kills make you hit 25% harder for 4 s', 'onKill', { type: 'buff', buff: 'might', power: 0.25, time: 4 }),
      always('Searing light', 'Deal 25% more to burning enemies', { vs_burning: 0.25 }),
      on('Wildfire run', 'Kills make you 25% faster for 3 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.25, time: 3 }),
      on('Hot streak', 'Every 3rd throw fires five jets of flame around you', 'onShoot', { type: 'star', count: 5, power: 18, length: 100, width: 7, status: 'burning', time: 3, dot: 7 }, { every: 3 })]),
    fullcourt: tree('Skybound', 'Gust', 'World’s End', [
      always('Lightfall', 'Balls bounce once more', { bounces: 1 }),
      always('Far flight', 'Balls fly 25% faster and further', { shotSpeed: 0.25 }),
      on('Returning star', 'Kills return a ball', 'onKill', { type: 'arrows', power: 1 }),
      always('Tailwind', 'Move 12% faster', { speed: 0.12 }),
      on('Thunderous steps', 'Every bounce explodes too', 'onBounce', { type: 'boom', power: 13, radius: 30, here: true })]),
    thunderdrop: tree('Thunderdrop', 'Thunder', 'Thunder Comet', [
      on('Charged blast', 'Blasts call lightning', 'onBoom', { type: 'strike', power: 9 }, { once: true }),
      on('Aftercharge', 'Kills refill 15 stamina', 'onKill', { type: 'stamina', power: 15 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      always('Quick hands', 'Balls return 25% faster', { reload: 0.25 }),
      on('Thunderhead', 'Every bounce calls lightning', 'onBounce', { type: 'strike', power: 14 })]),
    tidebreaker: tree('Tidebreaker', 'Wave', 'Raging Maelstrom', [
      on('Splashdown', 'Blasts soak enemies for 3 s', 'onBoom', { type: 'status', status: 'soaked', time: 3 }),
      always('Heavy water', 'Deal 25% more to soaked enemies', { vs_soaked: 0.25 }),
      on('Spring tide', 'Kills heal you', 'onKill', { type: 'heal', power: 4 }),
      always('Great wave', 'Explosions reach 25% further', { boomSize: 0.25 }),
      on('Undertow', 'Every blast leaves a whirl that drags enemies in', 'onBoom', { type: 'quake', power: 15, radius: 66, there: true, pull: true }, { once: true })]),
    supernova: tree('Supernova', 'Plasma', 'Newborn Star', [
      always('Stellar core', 'Deal 15% more damage', { damage: 0.15 }),
      on('Stardust', 'Blasts throw out four sparks', 'onBoom', { type: 'shards', power: 13, count: 4 }, { once: true }),
      always('Fourth star', 'Carry one more ball', { ammo: 1 }),
      on('Radiance', 'Kills give 8 mana', 'onKill', { type: 'mana', power: 8 }),
      on('Second sun', 'Blasts leave a star in every enemy, which bursts 1 s later', 'onBoom', { type: 'fuse', power: 28, radius: 46, time: 1 })]),

    // ---------- Anchor ----------
    riptide: tree('Riptide', 'Wave', 'Undrowned', [
      on('Salt spray', 'Hits soak enemies for 3 s', 'onHit', { type: 'status', status: 'soaked', time: 3 }),
      always('Undertow', 'Deal 20% more to soaked enemies', { vs_soaked: 0.2 }),
      always('Sea legs', 'You keep your speed for 1 s longer between spins', { tempoHold: 1 }),
      always('Following wind', 'Move 15% faster', { speed: 0.15 }),
      always('Whirlpool', 'At full speed you drag nearby enemies in', { whirlpool: 1 })]),
    dreadnought: tree('Dreadnought', 'Metal', 'Titan’s Grip', [
      always('Ballast', 'Take 15% less damage', { taken: -0.15 }),
      always('Iron tide', 'Deal 15% more damage', { damage: 0.15 }),
      on('Broadside', 'Damage you take is added to your next hit, plus half again', 'onHurt', { type: 'store', power: 1.5 }),
      on('Safe harbour', 'Kills heal you', 'onKill', { type: 'heal', power: 4 }),
      on('Ramming speed', 'Every fourth spin stuns for 0.6 s', 'onFinisherHit', { type: 'stun', time: 0.6 })]),
    fathom: tree('Fathom', 'Void', 'Drowned Star', [
      on('Pressure', 'Every 6th hit withers for 3 s, so everything hurts them 25% more', 'onHit', { type: 'status', status: 'withered', time: 3 }, { every: 6 }),
      always('Dark water', 'Deal 20% more to withered enemies', { vs_withered: 0.2 }),
      on('Salvage', 'Kills give 8 mana', 'onKill', { type: 'mana', power: 8 }),
      on('Surface', 'Dodging makes you 25% faster for 2 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.25, time: 2 }),
      on('Drop anchor', 'Every fourth spin sets off a quake that drags enemies in', 'onFinisher', { type: 'quake', power: 14, radius: 64, pull: true })]),
    maelstrom: tree('Maelstrom', 'Gust', 'Storm’s Eye', [
      always('Quick turn', 'Spin 10% faster', { swingSpeed: 0.1 }),
      always('Easy rhythm', 'Spins cost 25% less stamina', { stamCost: 0.25 }),
      on('Gale guard', 'Every fourth spin gives you a barrier that absorbs 5 damage', 'onFinisher', { type: 'barrier', power: 5, time: 3 }),
      always('Wide arc', 'Spins reach 15% further', { reach: 0.15 }),
      on('Cyclone', 'Every fourth spin sets two blades circling you for 3 s', 'onFinisher', { type: 'orbit', count: 2, power: 9, life: 3 })]),
    leviathan: tree('Leviathan', 'Venom', 'Abyssal Maw', [
      on('Venomous wake', 'Hits poison enemies for 3 s', 'onHit', { type: 'status', status: 'poisoned', time: 3, power: 7 }),
      always('Blood in the water', 'Deal 15% more to poisoned enemies', { vs_poisoned: 0.15 }),
      always('Devour', 'Heal for 3% of the damage you deal', { leech: 0.03 }),
      always('Apex', 'Deal 20% more to monarchs', { vs_monarch: 0.2 }),
      on('Plague tide', 'Kills spread every effect to nearby enemies', 'onKill', { type: 'spread', radius: 90 })]),
    stormwake: tree('Stormwake', 'Thunder', 'Tempest Hook', [
      on('Skychain', 'Every 6th hit calls lightning', 'onHit', { type: 'strike', power: 14 }, { every: 6 }),
      on('Crackling', 'Getting hit leaves a small storm', 'onHurt', { type: 'storm', power: 7, life: 4 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      on('Surge', 'Kills make you 20% faster for 3 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.2, time: 3 }),
      on('Thunderous wake', 'Every fourth spin calls heavy lightning', 'onFinisherHit', { type: 'strike', power: 12 })]),

    // ---------- Fishing rod ----------
    bigcatch: tree('Wildriver', 'Nature', 'River King', [
      always('Golden lure', 'Deals 15% more damage', { castPower: 0.15 }),
      on('Quick cast', 'Kills recharge your artefacts by 1 s', 'onKill', { type: 'cool', power: 1 }),
      always('Long line', 'Casts fly 25% faster and further', { shotSpeed: 0.25 }),
      on('Netted', 'Hits tangle enemies, slowing them for 2 s', 'onHit', { type: 'status', status: 'tangled', time: 2 }),
      always('Kingfisher’s strike', 'Whacks up close hit 60% harder', { whack: 0.6 })]),
    livewire: tree('Stormline', 'Thunder', 'Lightning Leash', [
      on('Sudden strike', 'Every 4th hit calls lightning', 'onHit', { type: 'strike', power: 20 }, { every: 4 }),
      on('Rain-soaked', 'Hits soak enemies for 3 s', 'onHit', { type: 'status', status: 'soaked', time: 3 }),
      always('Conductive', 'Deal 20% more to soaked enemies', { vs_soaked: 0.2 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      on('Stormserpent', 'Every hit calls lightning', 'onHit', { type: 'strike', power: 8 })]),
    icefisher: tree('Winterlake', 'Frost', 'Frozen Deep', [
      on('Cold water', 'Hits chill, slowing enemies for 2.5 s', 'onHit', { type: 'status', status: 'chilled', time: 2.5 }),
      always('Hoarfrost', 'Deal 20% more to chilled enemies', { vs_chilled: 0.2 }),
      on('Hearthwarmth', 'Kills heal you', 'onKill', { type: 'heal', power: 4 }),
      on('Frozen solid', 'Every 6th hit freezes for 1.2 s', 'onHit', { type: 'stun', time: 1.2 }, { every: 6 }),
      on('Icebreaker', 'Every 2nd hit bursts into flying ice', 'onHit', { type: 'boom', power: 16, radius: 36 }, { every: 2 })]),
    moonlure: tree('Moonlure', 'Mind', 'Tidal Moon', [
      always('Moonlit', '15% chance to deal double damage', { crit: 0.15 }),
      on('Dreaming', 'Every 4th hit stuns for 0.8 s', 'onHit', { type: 'stun', time: 0.8 }, { every: 4 }),
      always('Sweet dreams', 'Deal 20% more to stunned enemies', { vs_stunned: 0.2 }),
      on('Moonglow', 'Kills give 10 mana', 'onKill', { type: 'mana', power: 10 }),
      always('Full moon', 'Another 25% chance to deal double damage', { crit: 0.25 })]),
    deepcaller: tree('Deepcaller', 'Void', 'Lurking Depths', [
      on('Undertow', 'Every 3rd hit drags nearby enemies in', 'onHit', { type: 'quake', power: 6, radius: 70, pull: true }, { every: 3 }),
      always('Schooling', 'Deal 6% more for each enemy near you, up to 24%', { crowd: 0.06 }),
      on('Dark offering', 'Kills recharge your artefacts by 1 s', 'onKill', { type: 'cool', power: 1 }),
      always('Longer line', 'Casts fly 25% faster and further', { shotSpeed: 0.25 }),
      on('Rise', 'Every 3rd hit plants a dark star, which bursts 1 s later', 'onHit', { type: 'fuse', power: 26, radius: 46, time: 1 }, { every: 3 })]),
    serpentline: tree('Serpentline', 'Venom', 'Basilisk’s Coil', [
      on('Venom hook', 'Hits poison enemies for 4 s', 'onHit', { type: 'status', status: 'poisoned', time: 4, power: 6 }),
      always('Coil', 'Deal 20% more to poisoned enemies', { vs_poisoned: 0.2 }),
      always('Swift strike', 'Recharges 15% faster', { castWait: 0.15 }),
      always('Killing bite', 'Hits finish off enemies below 10% health', { execute: 0.1 }),
      on('Contagion', 'Every 2nd hit spreads every effect to nearby enemies', 'onHit', { type: 'spread', radius: 80 }, { every: 2 })]),

    // ---------- Umbrella ----------
    raincheck: tree('Rainsong', 'Wave', 'Cloudburst', [
      on('Falling rain', 'Opening it launches a blade that soaks', 'onFinisher', { type: 'blade', power: 14 }),
      always('Drenched', 'Deal 20% more to soaked enemies', { vs_soaked: 0.2 }),
      always('Rain dance', 'Move 12% faster', { speed: 0.12 }),
      on('Silver pool', 'Getting hit leaves a puddle that soaks', 'onHurt', { type: 'puddle', life: 4 }),
      on('Downpour', 'Every poke launches a water blade', 'onSwing', { type: 'blade', power: 8 })]),
    stormproof: tree('Ironbloom', 'Metal', 'Iron Veil', [
      always('Steel ribs', 'Take 15% less damage', { taken: -0.15 }),
      always('Steady hand', 'Blocking costs no stamina', { freeBlock: 1 }),
      on('Stand fast', 'Opening it cuts damage taken by 25% for 2 s', 'onFinisher', { type: 'buff', buff: 'guard', power: 0.25, time: 2 }),
      on('Gust front', 'Getting hit throws enemies away', 'onHurt', { type: 'quake', power: 8, radius: 56 }),
      on('Thunderclap', 'Opening it sets off a quake', 'onFinisher', { type: 'quake', power: 16, radius: 54 })]),
    highsociety: tree('Silkstep', 'Mind', 'Silken Grace', [
      always('Hidden blade', 'Deal 25% more from behind', { behind: 0.25 }),
      on('Glide', 'Dodging makes you 25% faster for 2 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.25, time: 2 }),
      on('Withering glance', 'Openings wither enemies for 3 s, so everything hurts them 25% more', 'onFinisherHit', { type: 'status', status: 'withered', time: 3 }),
      on('Patience', 'Dodging makes you hit 30% harder for 1.5 s', 'onDash', { type: 'buff', buff: 'might', power: 0.3, time: 1.5 }),
      on('Breathtaking', 'Openings stun for 0.7 s', 'onFinisherHit', { type: 'stun', time: 0.7 })]),
    sunshade: tree('Highsummer', 'Flame', 'Summer Crown', [
      on('Sunflare', 'Openings set enemies alight for 3 s', 'onFinisherHit', { type: 'status', status: 'burning', time: 3, power: 8 }),
      always('Golden hour', 'Deal 20% more to burning enemies', { vs_burning: 0.2 }),
      on('Mirror of light', 'Blocking makes you hit 30% harder for 3 s', 'onBlock', { type: 'buff', buff: 'might', power: 0.3, time: 3 }),
      always('Warm breeze', 'Move 12% faster', { speed: 0.12 }),
      on('High noon', 'Openings explode around you', 'onFinisher', { type: 'boom', power: 24, radius: 58, self: true })]),
    windrider: tree('Windrider', 'Gust', 'Sky’s Embrace', [
      always('Quick fold', 'Attack 12% faster', { swingSpeed: 0.12 }),
      on('Updraught', 'Dodging refills 6 stamina', 'onDash', { type: 'stamina', power: 6 }),
      always('Long ribs', 'Attacks reach 20% further', { reach: 0.2 }),
      on('Eddy', 'Blocking throws enemies away', 'onBlock', { type: 'quake', power: 8, radius: 56 }),
      on('Petals on the wind', 'Openings set three blades circling you for 4 s', 'onFinisher', { type: 'orbit', count: 3, power: 9, life: 4 })]),
    starveil: tree('Starveil', 'Plasma', 'Starlit Canopy', [
      on('Starlit guard', 'Openings give you a barrier that absorbs 8 damage', 'onFinisher', { type: 'barrier', power: 8, time: 4 }),
      on('Returned light', 'Blocking throws out six sparks', 'onBlock', { type: 'shards', power: 9, count: 6 }),
      on('Stardrinker', 'Hits give 1 more mana', 'onHit', { type: 'mana', power: 1 }),
      on('Constellation', 'Kills recharge your artefacts by 1 s', 'onKill', { type: 'cool', power: 1 }),
      on('Falling heavens', 'Openings leave a star in every enemy, which bursts 1 s later', 'onFinisherHit', { type: 'fuse', power: 20, radius: 38, time: 1 })]),

    // ---------- Concertina ----------
    seashanty: tree('Tidesong', 'Wave', 'Ocean Song', [
      on('Spray', 'Every fourth note soaks enemies for 4 s', 'onFinisherHit', { type: 'status', status: 'soaked', time: 4 }),
      always('Chorus', 'Deal 40% more to soaked enemies', { vs_soaked: 0.4 }),
      on('Second breath', 'Kills refill 20 stamina', 'onKill', { type: 'stamina', power: 20 }),
      always('Rolling swell', 'Move 12% faster', { speed: 0.12 }),
      on('Rising chorus', 'Every fourth note heals you', 'onFinisher', { type: 'heal', power: 3 })]),
    dirge: tree('Requiem', 'Void', 'Last Lament', [
      on('Minor key', 'Every 6th hit withers for 3 s, so everything hurts them 25% more', 'onHit', { type: 'status', status: 'withered', time: 3 }, { every: 6 }),
      always('Sorrow', 'Deal 20% more to withered enemies', { vs_withered: 0.2 }),
      on('Last words', 'Kills give 10 mana', 'onKill', { type: 'mana', power: 10 }),
      always('Great hall', 'Explosions reach 25% further', { boomSize: 0.25 }),
      on('Final chord', 'Every fourth note explodes around you', 'onFinisher', { type: 'boom', power: 28, radius: 62, self: true })]),
    jig: tree('Firedance', 'Flame', 'Dancing Flame', [
      always('Perfect rhythm', 'The beat is easier to hit', { beatEase: 0.08 }),
      on('Quickstep', 'Every fourth note makes you 20% faster for 2.5 s', 'onFinisher', { type: 'buff', buff: 'haste', power: 0.2, time: 2.5 }),
      on('Dancing flames', 'Every fourth note sets enemies alight for 4 s', 'onFinisherHit', { type: 'status', status: 'burning', time: 4, power: 11 }),
      always('Stoked embers', 'Deal 20% more to burning enemies', { vs_burning: 0.2 }),
      always('Presto', 'Tempo can climb two steps higher', { tempoMax: 2 })]),
    thundersong: tree('Thundersong', 'Thunder', 'Storm Anthem', [
      on('Drumroll', 'Every fourth note calls lightning', 'onFinisherHit', { type: 'strike', power: 10 }),
      always('Resonance', 'Lightning jumps to one more enemy', { chains: 1 }),
      on('Crescendo', 'Kills make you hit 20% harder for 3 s', 'onKill', { type: 'buff', buff: 'might', power: 0.2, time: 3 }),
      always('Carrying voice', 'Notes reach 12% further', { reach: 0.12 }),
      on('Thunder’s chorus', 'Every 3rd hit calls lightning', 'onHit', { type: 'strike', power: 10 }, { every: 3 })]),
    lullaby: tree('Lullaby', 'Frost', 'Winter Lullaby', [
      on('Hush', 'Hits chill enemies for 2 s', 'onHit', { type: 'status', status: 'chilled', time: 2 }),
      always('Soft snow', 'Deal 20% more to chilled enemies', { vs_chilled: 0.2 }),
      on('Blanket', 'Every fourth note gives you a barrier that absorbs 6 damage', 'onFinisher', { type: 'barrier', power: 6, time: 4 }),
      always('Gentle breath', 'Notes cost 25% less stamina', { stamCost: 0.25 }),
      on('Deep sleep', 'Every fourth note bursts into six shards of ice', 'onFinisherHit', { type: 'shards', power: 8, count: 6 })]),
    heartsong: tree('Heartsong', 'Mind', 'Morning Hymn', [
      on('Warm welcome', 'Swapping to it mid-fight heals you', 'onSwap', { type: 'heal', power: 4 }),
      always('Shared joy', 'Deal 7% more for each enemy near you, up to 28%', { crowd: 0.07 }),
      on('Refrain', 'Every fourth note gives 5 mana', 'onFinisher', { type: 'mana', power: 5 }),
      always('Bright notes', '15% chance to deal double damage', { crit: 0.15 }),
      on('Encore', 'A ghostly note repeats every fourth note', 'onFinisher', { type: 'ghost', power: 0.8 })]),

    // ---------- Beehive ----------
    honeypot: tree('Wildbloom', 'Nature', 'Golden Hollow', [
      on('Golden honey', 'Stings tangle enemies, slowing them for 1.5 s', 'onHit', { type: 'status', status: 'tangled', time: 1.5 }),
      always('Amber grasp', 'Deal 15% more to tangled enemies', { vs_tangled: 0.15 }),
      on('Sweet nectar', 'Every 12th sting heals you', 'onHit', { type: 'heal', power: 3 }, { every: 12 }),
      always('Long summer', 'Each bee stings once more', { stings: 1 }),
      on('Wildflowers', 'Every 5th sting grows moss under the enemy', 'onHit', { type: 'moss', power: 6, radius: 26, life: 4, under: true }, { every: 5 })]),
    royaljelly: tree('Queensguard', 'Mind', 'Queen’s Crown', [
      always('Royal jelly', 'Deal 20% more damage', { damage: 0.2 }),
      always('Tailwind', 'Bees fly 30% faster', { shotSpeed: 0.3 }),
      on('Recruits', 'Kills return 2 bees', 'onKill', { type: 'arrows', power: 2 }),
      on('Hive mind', 'Kills make you hit 20% harder for 4 s', 'onKill', { type: 'buff', buff: 'might', power: 0.2, time: 4 }),
      on('Royal guard', 'Every 3rd throw calls four guard bees that circle you for 4 s', 'onShoot', { type: 'orbit', count: 4, power: 9, life: 4 }, { every: 3 })]),
    stingoperation: tree('Venomwing', 'Venom', 'Silent Swarm', [
      on('Venomous sting', 'Stings poison enemies for 3 s', 'onHit', { type: 'status', status: 'poisoned', time: 3, power: 3 }),
      always('Swelling', 'Deal 15% more to poisoned enemies', { vs_poisoned: 0.15 }),
      on('Paralysis', 'Every 14th sting stuns for 0.8 s', 'onHit', { type: 'stun', time: 0.8 }, { every: 14 }),
      on('Scatter', 'Dodging makes you 20% faster for 2 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.2, time: 2 }),
      on('Burst sac', 'Kills burst into a cloud of venom that lasts 4 s', 'onKill', { type: 'field', power: 6, radius: 42, life: 4, status: 'poisoned', time: 3, there: true })]),
    emberwing: tree('Emberwing', 'Flame', 'Ember Swarm', [
      on('Fireflies', 'Stings set enemies alight for 2 s', 'onHit', { type: 'status', status: 'burning', time: 2, power: 4 }),
      always('Drawn to flame', 'Deal 15% more to burning enemies', { vs_burning: 0.15 }),
      always('Seventh bee', 'Carry 2 more bees', { ammo: 2 }),
      on('Smoke', 'Kills cut damage taken by 25% for 3 s', 'onKill', { type: 'buff', buff: 'guard', power: 0.25, time: 3 }),
      on('Burning swarm', 'Every 5th sting explodes', 'onHit', { type: 'boom', power: 13, radius: 32 }, { every: 5 })]),
    stormswarm: tree('Stormswarm', 'Thunder', 'Thunder Choir', [
      on('Charged sting', 'Every 8th sting calls lightning', 'onHit', { type: 'strike', power: 14 }, { every: 8 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      always('Quick wings', 'Bees return 25% faster', { reload: 0.25 }),
      on('Cloudborn', 'Getting hit leaves a small storm', 'onHurt', { type: 'storm', power: 7, life: 4 }),
      on('Living storm', 'Every 12th sting calls lightning on everything near you', 'onHit', { type: 'strikeAll', power: 12, radius: 110 }, { every: 12 })]),
    sunpollen: tree('Starpollen', 'Plasma', 'Star Garden', [
      always('Lucky clover', '12% chance to deal double damage', { crit: 0.12 }),
      on('Glitter', 'Every 6th sting throws out four sparks', 'onHit', { type: 'shards', power: 6, count: 4 }, { every: 6 }),
      on('Sweet light', 'Every 10th sting gives 6 mana', 'onHit', { type: 'mana', power: 6 }, { every: 10 }),
      always('Busy season', 'Each bee stings once more', { stings: 1 }),
      on('Pollination', 'Every 6th sting plants a star, which bursts 1 s later', 'onHit', { type: 'fuse', power: 18, radius: 40, time: 1 }, { every: 6 })]),

    // ---------- Pet turtle ----------
    oldfaithful: tree('Stoneguard', 'Metal', 'Hearth Guardian', [
      on('Watchful', 'Its hits cut damage you take by 15% for 2 s', 'onHit', { type: 'buff', buff: 'guard', power: 0.15, time: 2 }),
      always('Swift paws', 'It runs 30% faster', { petSpeed: 0.3 }),
      on('Gentle heart', 'Its kills heal you', 'onKill', { type: 'heal', power: 5 }),
      always('Eager', 'It rests 30% less between charges', { petRest: 0.3 }),
      on('Guardian', 'When you are hurt it stamps, throwing enemies off you', 'onHurt', { type: 'quake', power: 16, radius: 62 })]),
    hothead: tree('Emberheart', 'Flame', 'Blazing Mane', [
      on('Warm shell', 'Its hits set enemies alight for 3 s', 'onHit', { type: 'status', status: 'burning', time: 3, power: 6 }),
      always('Slow roast', 'It deals 25% more to burning enemies', { vs_burning: 0.25 }),
      on('Backdraught', 'Every 4th hit explodes', 'onHit', { type: 'boom', power: 16, radius: 34 }, { every: 4 }),
      always('Racing embers', 'It runs 30% faster', { petSpeed: 0.3 }),
      on('Little furnace', 'Every hit explodes', 'onHit', { type: 'boom', power: 11, radius: 32 })]),
    shellshock: tree('Earthshaker', 'Earth', 'Old Mountain', [
      on('Stonebrow', 'Every 3rd hit stuns for 0.8 s', 'onHit', { type: 'stun', time: 0.8 }, { every: 3 }),
      always('Follow through', 'It deals 30% more to stunned enemies', { vs_stunned: 0.3 }),
      always('Growth spurt', 'It deals 20% more damage', { damage: 0.2 }),
      always('Eager', 'It rests 30% less between charges', { petRest: 0.3 }),
      on('Immovable', 'Every hit stuns for 0.7 s', 'onHit', { type: 'stun', time: 0.7 })]),
    stormshell: tree('Stormshell', 'Thunder', 'Walking Storm', [
      on('Static coat', 'Every 3rd hit calls lightning', 'onHit', { type: 'strike', power: 14 }, { every: 3 }),
      always('Swift paws', 'It runs 30% faster', { petSpeed: 0.3 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      on('Rain friend', 'Its hits soak enemies for 3 s', 'onHit', { type: 'status', status: 'soaked', time: 3 }),
      on('Thunderpaws', 'Every hit calls lightning', 'onHit', { type: 'strike', power: 12 })]),
    mossback: tree('Mossback', 'Nature', 'Grove Keeper', [
      on('Green shell', 'Its hits tangle enemies for 2 s', 'onHit', { type: 'status', status: 'tangled', time: 2 }),
      always('Forager', 'It deals 25% more to tangled enemies', { vs_tangled: 0.25 }),
      on('Clover', 'Its kills heal you', 'onKill', { type: 'heal', power: 5 }),
      always('Eager', 'It rests 30% less between charges', { petRest: 0.3 }),
      on('Little garden', 'Every 4th hit grows a sapling beside you that throws thorns for 6 s', 'onHit', { type: 'sapling', power: 11, life: 6 }, { every: 4 })]),
    frostshell: tree('Frostshell', 'Frost', 'Snow Warden', [
      on('Cold nose', 'Its hits chill enemies for 3 s', 'onHit', { type: 'status', status: 'chilled', time: 3 }),
      always('Snow hunter', 'It deals 25% more to chilled enemies', { vs_chilled: 0.25 }),
      on('Snowdrift', 'Its hits give you a barrier that absorbs 5 damage', 'onHit', { type: 'barrier', power: 5, time: 4 }),
      always('Winter coat', 'It deals 20% more damage', { damage: 0.2 }),
      on('Icicles', 'Every hit throws out six ice shards', 'onHit', { type: 'shards', power: 9, count: 6 })]),

    // ---------- Drake hatchling ----------
    sunscale: tree('Sunscale', 'Flame', 'Sun’s Heir', [
      on('Warm breath', 'Its hits set enemies alight for 3 s', 'onHit', { type: 'status', status: 'burning', time: 3, power: 5 }),
      always('Kindled', 'It deals 25% more to burning enemies', { vs_burning: 0.25 }),
      always('Bright eyes', '15% chance to deal double damage', { crit: 0.15 }),
      always('Quick breath', 'It rests 25% less between breaths', { petRest: 0.25 }),
      on('Dragonfire', 'Every 3rd hit explodes', 'onHit', { type: 'boom', power: 16, radius: 34 }, { every: 3 })]),
    snowfeather: tree('Snowfeather', 'Frost', 'Winter Herald', [
      on('Cold breath', 'Its hits chill enemies for 3 s', 'onHit', { type: 'status', status: 'chilled', time: 3 }),
      always('Clear skies', 'It deals 25% more to chilled enemies', { vs_chilled: 0.25 }),
      on('Under wing', 'Getting hurt gives you a barrier that absorbs 12 damage', 'onHurt', { type: 'barrier', power: 12, time: 5 }),
      always('Swift wings', 'It rests 25% less between breaths', { petRest: 0.25 }),
      on('Hailstorm', 'Every 2nd hit brings two great hailstones down', 'onHit', { type: 'meteor', power: 14, radius: 32, count: 2 }, { every: 2 })]),
    cloudheart: tree('Cloudheart', 'Thunder', 'Storm’s Child', [
      on('Spark', 'Every 4th hit calls lightning', 'onHit', { type: 'strike', power: 13 }, { every: 4 }),
      on('Raincloud', 'Its hits soak enemies for 3 s', 'onHit', { type: 'status', status: 'soaked', time: 3 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      always('Swift wings', 'It rests 25% less between breaths', { petRest: 0.25 }),
      on('Thunderborn', 'Every 2nd hit calls lightning', 'onHit', { type: 'strike', power: 11 }, { every: 2 })]),
    dreamwing: tree('Dreamwing', 'Mind', 'Dream Weaver', [
      always('Gentle gaze', '15% chance to deal double damage', { crit: 0.15 }),
      on('Shared thought', 'Its hits give you 2 mana', 'onHit', { type: 'mana', power: 2 }),
      on('Drowsy', 'Every 5th hit stuns for 0.8 s', 'onHit', { type: 'stun', time: 0.8 }, { every: 5 }),
      always('Bright dreams', 'It deals 30% more to stunned enemies', { vs_stunned: 0.3 }),
      on('Dream flock', 'Every 4th hit sends out a dream wyrm that hunts for you', 'onHit', { type: 'spirits', count: 1, power: 9, hits: 4 }, { every: 4 })]),
    eclipse: tree('Eclipse', 'Void', 'Sleeping Eclipse', [
      on('Shadow breath', 'Every 3rd hit withers for 3 s, so everything hurts them 25% more', 'onHit', { type: 'status', status: 'withered', time: 3 }, { every: 3 }),
      on('Dark tide', 'Its kills recharge your artefacts by 1 s', 'onKill', { type: 'cool', power: 1 }),
      always('Nightfall', 'It deals 25% more to withered enemies', { vs_withered: 0.25 }),
      always('Tireless', 'It rests 25% less between breaths', { petRest: 0.25 }),
      on('Swallow the sun', 'Every 3rd hit opens a dark hole that drags enemies in', 'onHit', { type: 'well', power: 8, radius: 62, life: 1.5 }, { every: 3 })]),
    highwind: tree('Highwind', 'Gust', 'Sky Dancer', [
      on('Tailwind', 'Its kills make you 25% faster for 3 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.25, time: 3 }),
      always('Swift wings', 'It rests 25% less between breaths', { petRest: 0.25 }),
      on('Updraught', 'Dodging refills 6 stamina', 'onDash', { type: 'stamina', power: 6 }),
      always('Keen talons', 'It deals 20% more damage', { damage: 0.2 }),
      on('Bladed wind', 'Dodging sets two blades circling you for 4 s', 'onDash', { type: 'orbit', count: 2, power: 9, life: 4 })]),

    // ---------- Artefacts (the rest are in groves.js) ----------
    wellspring: tree('Wellspring', 'Wave', '', [
      always('Shallow cost', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Cool draught', 'Casting heals you a little', 'onCast', { type: 'heal', power: 3 }),
      on('Snowmelt', 'Kills it helps with give 10 mana', 'onKill', { type: 'mana', power: 10 }),
      always('Quick refill', 'Recharges 20% faster', { castWait: 0.2 }),
      on('Overflow', 'Every 3rd cast gives 30 mana back', 'onCast', { type: 'mana', power: 30 }, { every: 3 })]),
    echo: tree('Echo', 'Mind', '', [
      always('Clear thought', '15% more damage', { castPower: 0.15 }),
      on('Afterimage', 'Every 4th cast happens twice', 'onCast', { type: 'echo' }, { every: 4 }),
      always('Reflex', 'Recharges 15% faster', { castWait: 0.15 }),
      always('Conviction', '20% more damage', { castPower: 0.2 }),
      on('Twice spoken', 'Every 2nd cast happens twice', 'onCast', { type: 'echo' }, { every: 2 })]),
    catalyst: tree('Catalyst', 'Plasma', '', [
      on('Kindled power', 'Casting makes you hit 20% harder for 3 s', 'onCast', { type: 'buff', buff: 'might', power: 0.2, time: 3 }),
      on('Deep breath', 'Casting refills 20 stamina', 'onCast', { type: 'stamina', power: 20 }),
      on('Charged legs', 'Casting makes you 20% faster for 3 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.2, time: 3 }),
      always('Reflex', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Critical mass', 'Casting makes you hit 50% harder for 4 s', 'onCast', { type: 'buff', buff: 'might', power: 0.5, time: 4 })]),
    stormheart: tree('Stormheart', 'Thunder', '', [
      on('Spark', 'Casting calls lightning on the nearest enemy', 'onCast', { type: 'strike', power: 10 }),
      always('Forked sky', 'Lightning jumps to one more enemy', { chains: 1 }),
      always('Voltage', '15% more damage', { castPower: 0.15 }),
      on('Lingering cloud', 'Every 3rd cast leaves a storm', 'onCast', { type: 'storm', power: 8, life: 5 }, { every: 3 }),
      on('Thunderhead', 'Casting calls a heavy bolt', 'onCast', { type: 'strike', power: 24 })]),
    deepwinter: tree('Deepwinter', 'Frost', '', [
      on('Cold touch', 'Casting chills the nearest enemy for 3 s', 'onCast', { type: 'status', status: 'chilled', time: 3 }),
      always('Black ice', '15% more damage', { castPower: 0.15 }),
      on('Snap freeze', 'Every 3rd cast freezes the nearest enemy for 1.5 s', 'onCast', { type: 'stun', time: 1.5 }, { every: 3 }),
      always('Long sleep', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Whiteout', 'Casting chills everything nearby for 4 s', 'onCast', { type: 'status', status: 'chilled', time: 4, radius: 100 })]),
    bulwark: tree('Bulwark', 'Metal', '', [
      on('Brace', 'Casting cuts damage taken by 20% for 3 s', 'onCast', { type: 'buff', buff: 'guard', power: 0.2, time: 3 }),
      on('Shockplate', 'Casting sets off a small quake', 'onCast', { type: 'quake', power: 7, radius: 46 }),
      always('Reflex', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Mending', 'Casting heals you a little', 'onCast', { type: 'heal', power: 3 }),
      on('Fortress', 'Casting cuts damage taken by 45% for 4 s', 'onCast', { type: 'buff', buff: 'guard', power: 0.45, time: 4 })]),
    sunfire: tree('Sunfire', 'Flame', '', [
      on('Kindling', 'Casting sets the nearest enemy alight for 3 s', 'onCast', { type: 'status', status: 'burning', time: 3, power: 7 }),
      always('Radiance', '15% more damage', { castPower: 0.15 }),
      always('Quick flame', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Warmth', 'Casting heals you a little', 'onCast', { type: 'heal', power: 3 }),
      on('Sunburst', 'Casting explodes around you', 'onCast', { type: 'boom', power: 20, radius: 60, self: true })]),
    umbral: tree('Umbral', 'Void', '', [
      on('Darken', 'Casting withers the nearest enemy for 3 s', 'onCast', { type: 'status', status: 'withered', time: 3 }),
      always('Quiet power', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Hunger', 'Kills it helps with recharge your artefacts by 1.5 s', 'onKill', { type: 'cool', power: 1.5 }),
      always('Depth', '15% more damage', { castPower: 0.15 }),
      on('Dark star', 'Casting plants a dark star in the nearest enemy, which bursts 1 s later', 'onCast', { type: 'fuse', power: 34, radius: 54, time: 1 })]),
    verdance: tree('Verdance', 'Nature', '', [
      on('Tendrils', 'Casting tangles everything nearby for 2 s', 'onCast', { type: 'status', status: 'tangled', time: 2, radius: 80 }),
      on('Renewal', 'Casting heals you a little', 'onCast', { type: 'heal', power: 3 }),
      always('Rich soil', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Soft moss', 'Every 2nd cast grows moss around you', 'onCast', { type: 'moss', power: 7, radius: 34, life: 5 }, { every: 2 }),
      on('Ancient grove', 'Casting grows a sapling that throws thorns for 6 s', 'onCast', { type: 'sapling', power: 13, life: 6 })]),
    zephyr: tree('Zephyr', 'Gust', '', [
      on('Tailwind', 'Casting makes you 20% faster for 3 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.2, time: 3 }),
      always('Light touch', 'Recharges 20% faster', { castWait: 0.2 }),
      on('Fresh air', 'Casting refills 20 stamina', 'onCast', { type: 'stamina', power: 20 }),
      always('Drifting', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Windblades', 'Casting sets three blades circling you for 5 s', 'onCast', { type: 'orbit', count: 3, power: 11, life: 5 })]),
    quakeheart: tree('Quakeheart', 'Earth', '', [
      on('Rumble', 'Casting shakes the ground around you', 'onCast', { type: 'quake', power: 9, radius: 50 }),
      always('Bedrock', '15% more damage', { castPower: 0.15 }),
      on('Stone skin', 'Casting gives you a barrier that absorbs 10 damage', 'onCast', { type: 'barrier', power: 10, time: 5 }),
      always('Wide fault', 'Quakes reach 30% further', { quakeSize: 0.3 }),
      on('Cataclysm', 'Every 2nd cast shakes the whole area', 'onCast', { type: 'quake', power: 30, radius: 80 }, { every: 2 })]),
    nightshade: tree('Nightshade', 'Venom', '', [
      on('Mist', 'Casting poisons everything nearby for 3 s', 'onCast', { type: 'status', status: 'poisoned', time: 3, power: 5, radius: 80 }),
      always('Potent', '15% more damage', { castPower: 0.15 }),
      always('Slow drip', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Bitter bloom', 'Kills it helps with give 8 mana', 'onKill', { type: 'mana', power: 8 }),
      on('Epidemic', 'Casting spreads every effect from the nearest enemy to the rest', 'onCast', { type: 'spread', radius: 110 })])
  };
}

// ---------- The tree maker ----------
// Everything a homemade tree may use, with the label, limits and starting value of each number.
globalThis.TreeMaker = (() => {
  const ELEMENTS = ['Thunder', 'Wave', 'Earth', 'Metal', 'Nature', 'Gust', 'Frost', 'Flame', 'Plasma', 'Mind', 'Void', 'Venom', 'Life'];
  const STATUS = ['soaked', 'chilled', 'tangled', 'burning', 'poisoned', 'withered', 'stunned'];
  const WEAPONS = Object.keys(DATA.types).filter(t => DATA.types[t].cls === 'weapon'), RANGED = WEAPONS.filter(t => DATA.types[t].ammo), MELEE = WEAPONS.filter(t => !DATA.types[t].ammo);
  const TRIGGERS = {
    passive: { name: 'Always on' }, onHit: { name: 'When you hit', target: true, not: ['artefact', 'armour'] }, onKill: { name: 'When you beat a mob' }, onHurt: { name: 'When you get hurt', not: ['artefact'] }, onDash: { name: 'When you dodge', not: ['artefact'] },
    onFinisher: { name: 'On the last hit of a combo', for: MELEE }, onSwing: { name: 'On every swing', for: MELEE },
    onShoot: { name: 'When you fire', for: RANGED }, onBounce: { name: 'On every bounce', for: ['crossbow', 'ball'] }, onBoom: { name: 'When a blast hits', for: ['dagger', 'ball'] },
    onSwap: { name: 'When you swap to it mid-fight', cls: 'weapon' }, onBlock: { name: 'When you block', for: ['umbrella'] },
    onCast: { name: 'When you cast', cls: ['artefact', 'armour'] }, onFood: { name: 'When you eat', cls: 'armour' }
  };
  const power = (max, start) => ({ label: 'Power', min: 1, max, start }), time = (max, start) => ({ label: 'Seconds', min: 0.2, max, start, step: 0.1 });
  const share = (label, max, start) => ({ label, min: 5, max, start, unit: '%' });
  const EFFECTS = {
    strike: { name: 'Call lightning', fields: { power: power(40, 10) }, say: f => `calls lightning (${f.power})` },
    boom: { name: 'Explode', fields: { power: power(40, 12), radius: { label: 'Size', min: 15, max: 70, start: 32 } }, say: f => `sets off an explosion (${f.power})` },
    quake: { name: 'Shake the ground', fields: { power: power(40, 10), radius: { label: 'Size', min: 20, max: 80, start: 44 } }, say: f => `shakes the ground around you (${f.power})` },
    status: { name: 'Give the enemy a status', fields: { status: { label: 'Status', options: STATUS.slice(0, 6) }, time: time(8, 3), power: power(20, 6) }, say: f => `leaves the enemy ${f.status} for ${f.time} s` },
    stun: { name: 'Stun the enemy', fields: { time: time(3, 0.8) }, say: f => `stuns for ${f.time} s` },
    buff: { name: 'Give yourself a boost', fields: { buff: { label: 'Boost', options: ['haste', 'guard', 'might'] }, power: share('Strength', 80, 25), time: time(10, 3) },
      say: f => `${{ haste: 'makes you faster', guard: 'cuts damage taken', might: 'makes you hit harder' }[f.buff]} by ${Math.round(f.power * 100)}% for ${f.time} s` },
    heal: { name: 'Heal', fields: { power: power(20, 4) }, say: f => `heals you (${f.power})` },
    mana: { name: 'Give mana', fields: { power: power(40, 6) }, say: f => `gives ${f.power} mana` },
    stamina: { name: 'Give stamina', fields: { power: power(60, 15) }, say: f => `gives ${f.power} stamina` },
    storm: { name: 'Leave a storm', fields: { power: power(20, 7), life: time(8, 4) }, say: f => `leaves a storm for ${f.life} s` },
    moss: { name: 'Grow moss', fields: { power: power(15, 5), radius: { label: 'Size', min: 15, max: 50, start: 26 }, life: time(8, 4) }, say: f => `grows moss for ${f.life} s` },
    puddle: { name: 'Leave a puddle', fields: { life: time(8, 4) }, say: f => `leaves a puddle for ${f.life} s` },
    blade: { name: 'Launch a water blade', fields: { power: power(30, 10) }, for: MELEE, triggers: ['onFinisher', 'onSwing'], say: f => `launches a water blade (${f.power})` },
    fan: { name: 'Fire three at once', fields: {}, for: RANGED, triggers: ['onShoot'], say: () => 'fires three at once' },
    shards: { name: 'Throw out shards', fields: { power: power(20, 8), count: { label: 'How many', min: 3, max: 12, start: 6 } }, say: f => `throws out ${f.count} shards (${f.power})` },
    fuse: { name: 'Plant a star that bursts', fields: { power: power(40, 18), radius: { label: 'Size', min: 20, max: 60, start: 40 }, time: time(3, 1) }, say: f => `plants a star that bursts after ${f.time} s (${f.power})` },
    orbit: { name: 'Set blades circling you', fields: { power: power(20, 8), count: { label: 'How many', min: 1, max: 4, start: 2 }, life: time(6, 3) }, say: f => `sets ${f.count} blades circling you for ${f.life} s` },
    sapling: { name: 'Grow a sapling', fields: { power: power(20, 10), life: time(8, 5) }, say: f => `grows a sapling that throws thorns for ${f.life} s` },
    barrier: { name: 'Give yourself a barrier', fields: { power: power(30, 8), time: time(8, 4) }, say: f => `gives you a barrier that absorbs ${f.power} damage` },
    spread: { name: 'Spread effects', fields: { radius: { label: 'Reach', min: 30, max: 120, start: 80 } }, say: () => 'spreads every effect on the enemy to its neighbours' },
    cool: { name: 'Recharge artefacts', fields: { power: { label: 'Seconds', min: 0.5, max: 4, start: 1, step: 0.5 } }, say: f => `recharges your artefacts by ${f.power} s` },
    ghost: { name: 'Repeat the blow', fields: { power: share('Strength', 80, 50) }, for: MELEE, triggers: ['onFinisher'], say: f => `repeats the blow at ${Math.round(f.power * 100)}% strength` },
    echo: { name: 'Cast it twice', fields: {}, cls: 'artefact', triggers: ['onCast'], say: () => 'casts it a second time' }
  };
  const pct = f => `${Math.round(Math.abs(f) * 100)}%`;
  const PASSIVES = {
    damage: { name: 'More damage', ...share('Amount', 60, 15), not: ['artefact', 'armour'], say: v => `Deal ${pct(v)} more damage` },
    speed: { name: 'Move faster', ...share('Amount', 40, 12), cls: ['weapon', 'armour'], say: v => `Move ${pct(v)} faster` },
    tough: { name: 'Take less damage', ...share('Amount', 40, 12), cls: 'weapon', say: v => `Take ${pct(v)} less damage` },
    lowHealth: { name: 'More damage below half health', ...share('Amount', 100, 40), cls: 'weapon', say: v => `Deal ${pct(v)} more below half health` },
    ...Object.fromEntries(STATUS.map(s => [`vs_${s}`, { name: `More damage to ${s} enemies`, ...share('Amount', 60, 20), not: ['artefact', 'armour'], say: v => `Deal ${pct(v)} more to ${s} enemies` }])),
    behind: { name: 'More damage from behind', ...share('Amount', 80, 30), cls: 'weapon', say: v => `Deal ${pct(v)} more from behind` },
    crit: { name: 'Chance of double damage', ...share('Chance', 40, 12), not: ['artefact', 'armour'], say: v => `${pct(v)} chance to deal double damage` },
    ramp: { name: 'Build up on one enemy', ...share('Each hit', 12, 6), cls: 'weapon', say: v => `Each hit in a row on the same enemy deals ${pct(v)} more, up to 8 times` },
    execute: { name: 'Finish off weak enemies', ...share('Below', 20, 10), cls: 'weapon', say: v => `Hits finish off enemies below ${pct(v)} health` },
    healthy: { name: 'More damage above 80% health', ...share('Amount', 60, 25), cls: 'weapon', say: v => `Deal ${pct(v)} more to enemies above 80% health` },
    swingSpeed: { name: 'Attack faster', ...share('Amount', 30, 12), cls: 'weapon', say: v => `Attack ${pct(v)} faster` },
    reach: { name: 'Reach further', ...share('Amount', 40, 15), for: MELEE, say: v => `Attacks reach ${pct(v)} further` },
    stamCost: { name: 'Costs less stamina', ...share('Amount', 50, 20), cls: 'weapon', say: v => `Attacks cost ${pct(v)} less stamina` },
    reload: { name: 'Reload faster', ...share('Amount', 60, 25), for: RANGED, say: v => `Reloads ${pct(v)} faster` },
    chains: { name: 'Lightning jumps further', label: 'Extra enemies', min: 1, max: 4, start: 1, say: v => `Lightning jumps to ${v} more` },
    boomSize: { name: 'Bigger explosions', ...share('Amount', 100, 30), say: v => `Explosions reach ${pct(v)} further` },
    shotSpeed: { name: 'Faster shots', ...share('Amount', 60, 20), for: RANGED, say: v => `Shots fly ${pct(v)} faster and further` },
    pierce: { name: 'Shots pierce', label: 'Extra enemies', min: 1, max: 4, start: 1, for: ['bow'], say: v => `Arrows pierce ${v} more` },
    bounces: { name: 'More bounces', label: 'Extra bounces', min: 1, max: 4, start: 1, for: ['crossbow', 'ball'], say: v => `Bounces ${v} more times` },
    stings: { name: 'More stings', label: 'Extra stings', min: 1, max: 4, start: 1, for: ['beehive'], say: v => `Each bee stings ${v} more times` },
    castCost: { name: 'Costs less mana', ...share('Amount', 50, 15), cls: 'artefact', say: v => `Costs ${pct(v)} less mana` },
    castWait: { name: 'Recharges faster', ...share('Amount', 50, 15), cls: 'artefact', say: v => `Recharges ${pct(v)} faster` },
    castPower: { name: 'More artefact damage', ...share('Amount', 60, 15), cls: 'artefact', say: v => `Deals ${pct(v)} more damage` },
    petSpeed: { name: 'Pet runs faster', ...share('Amount', 60, 25), cls: 'pet', say: v => `It runs ${pct(v)} faster` },
    petRest: { name: 'Pet rests less', ...share('Amount', 60, 25), cls: 'pet', say: v => `It rests ${pct(v)} less` },
    // Armour's passive upgrades work whatever you're holding.
    resist: { name: 'Take less damage', ...share('Amount', 15, 5), cls: 'armour', say: v => `Take ${pct(v)} less damage` },
    resistLow: { name: 'Take less damage below half health', ...share('Amount', 30, 10), cls: 'armour', say: v => `Take ${pct(v)} less damage below half health` },
    resistShots: { name: 'Shots hurt less', ...share('Amount', 40, 15), cls: 'armour', say: v => `Shots hurt you ${pct(v)} less` },
    health: { name: 'More health', label: 'Health', min: 5, max: 30, start: 10, cls: 'armour', say: v => `+${v} maximum health` },
    regen: { name: 'Heal over time', label: 'Health a second', min: 0.2, max: 1.5, start: 0.4, step: 0.1, cls: 'armour', say: v => `Heal ${v} health a second` },
    lavaHeal: { name: 'Fire heals you', label: 'Health a second', min: 1, max: 5, start: 2, step: 0.5, cls: 'armour', say: v => `Burning heals you for ${v} health a second` },
    lavaSpeed: { name: 'Move faster in fire', ...share('Amount', 40, 15), cls: 'armour', say: v => `Move ${pct(v)} faster while you burn` },
    waterHeal: { name: 'Water heals you', label: 'Health a second', min: 1, max: 6, start: 3, cls: 'armour', say: v => `Water heals you for ${v} health a second` },
    maxMana: { name: 'More mana', label: 'Mana', min: 5, max: 40, start: 15, cls: 'armour', say: v => `+${v} maximum mana` },
    maxStamina: { name: 'More stamina', label: 'Stamina', min: 5, max: 40, start: 15, cls: 'armour', say: v => `+${v} maximum stamina` },
    mana: { name: 'Mana refills faster', ...share('Amount', 40, 15), cls: 'armour', say: v => `Mana refills ${pct(v)} faster` },
    stamina: { name: 'Stamina refills faster', ...share('Amount', 40, 15), cls: 'armour', say: v => `Stamina refills ${pct(v)} faster` },
    thrift: { name: 'Everything costs less mana', ...share('Amount', 25, 10), cls: 'armour', say: v => `Artefacts and pets cost ${pct(v)} less mana` },
    recharge: { name: 'Artefacts recharge faster', ...share('Amount', 20, 8), cls: 'armour', say: v => `Artefacts recharge ${pct(v)} faster` },
    dodge: { name: 'Dodges cost less', ...share('Amount', 30, 15), cls: 'armour', say: v => `Dodges cost ${pct(v)} less stamina` },
    steady: { name: 'Knocked back less', ...share('Amount', 60, 30), cls: 'armour', say: v => `Blows knock you back ${pct(v)} less` }
  };

  const suits = (rule, type) => (!rule.for || rule.for.includes(type)) && (!rule.cls || [].concat(rule.cls).includes(DATA.types[type].cls)) && !(rule.not || []).includes(DATA.types[type].cls);
  const triggersFor = type => Object.keys(TRIGGERS).filter(t => suits(TRIGGERS[t], type));
  const effectsFor = (type, trigger) => Object.keys(EFFECTS).filter(e => suits(EFFECTS[e], type) && (!EFFECTS[e].triggers || EFFECTS[e].triggers.includes(trigger)));
  const passivesFor = type => Object.keys(PASSIVES).filter(p => suits(PASSIVES[p], type));

  const words = (v, max, other) => typeof v === 'string' && v.replace(/[<>&"]/g, '').trim() ? v.replace(/[<>&"]/g, '').trim().slice(0, max) : other;
  function amount(v, rule) {
    const scale = rule.unit === '%' ? 100 : 1, n = Number.isFinite(v) ? v * scale : rule.start, step = rule.step || 1;
    return Math.round(Math.min(rule.max, Math.max(rule.min, n)) / step) * step / scale;
  }

  // Turns anything into a safe upgrade, so a bad save or a typo can't break the game.
  function cleanUpgrade(raw, type, n) {
    const u = raw && typeof raw === 'object' ? raw : {}, trigger = triggersFor(type).includes(u.trigger) ? u.trigger : 'passive', given = u.effect && typeof u.effect === 'object' ? u.effect : {};
    const out = { name: words(u.name, 24, `Upgrade ${n + 1}`), trigger, effect: {} };
    if (trigger === 'passive') {
      const all = passivesFor(type), key = all.find(k => k in given) || all[0];
      out.effect[key] = amount(given[key], PASSIVES[key]);
      out.text = PASSIVES[key].say(out.effect[key]);
      return out;
    }
    const kind = effectsFor(type, trigger).includes(given.type) ? given.type : 'strike', rule = EFFECTS[kind];
    out.effect.type = kind;
    for (const [k, f] of Object.entries(rule.fields)) out.effect[k] = f.options ? (f.options.includes(given[k]) ? given[k] : f.options[0]) : amount(given[k], f);
    if (kind === 'moss' && TRIGGERS[trigger].target) out.effect.under = true;
    const c = u.condition && typeof u.condition === 'object' ? u.condition : {}, every = Math.floor(c.every);
    if (every > 1) out.condition = { every: Math.min(20, every) };
    else if (TRIGGERS[trigger].target && STATUS.includes(c.targetHas)) out.condition = { targetHas: c.targetHas };
    const when = TRIGGERS[trigger].name, only = out.condition?.targetHas ? ` a ${out.condition.targetHas} enemy` : '', nth = out.condition?.every;
    out.text = `${when}${only}${nth ? `, every ${nth}${['th', 'st', 'nd', 'rd'][nth % 100 > 10 && nth % 100 < 14 ? 0 : nth % 10] || 'th'} time` : ''}: ${rule.say(out.effect)}`;
    return out;
  }

  function clean(raw, n) {
    if (!raw || typeof raw !== 'object' || !Object.hasOwn(DATA.types, raw.type)) return null;
    const ups = Array.isArray(raw.ups) ? raw.ups : [];
    return { id: `my${n}`, type: raw.type, name: words(raw.name, 24, 'My tree'), element: ELEMENTS.includes(raw.element) ? raw.element : 'Mind',
      ups: Array.from({ length: 5 }, (_, i) => cleanUpgrade(ups[i], raw.type, i)) };
  }

  // Adds the player's trees to the game's own, replacing any from an earlier load.
  function install(list) {
    for (const id of Object.keys(DATA.trees)) if (DATA.trees[id].mine) delete DATA.trees[id];
    for (const t of Object.values(DATA.types)) t.trees = t.trees.filter(id => DATA.trees[id]);
    for (const t of list) {
      const ups = t.ups.map(u => u.effect.tough ? { ...u, effect: { taken: -u.effect.tough } } : u);
      DATA.trees[t.id] = { name: t.name, element: t.element, ethereal: '', mine: true, ups: ups.map(u => ({ ...u, element: t.element })) };
      DATA.types[t.type].trees.push(t.id);
    }
  }

  // The same tree written the way trees.js writes it, ready to paste into the game's code.
  function code(t) {
    const ups = DATA.trees[t.id]?.ups || t.ups;
    return `${t.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'mytree'}: ${JSON.stringify({ name: t.name, element: t.element, ethereal: '', ups }, null, 2)}\n// Then add its id to "trees" for "${t.type}" in gear.js`;
  }

  return { ELEMENTS, STATUS, TRIGGERS, EFFECTS, PASSIVES, triggersFor, effectsFor, passivesFor, clean, install, code, max: 12 };
})();
