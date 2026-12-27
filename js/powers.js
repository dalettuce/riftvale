// The power each ethereal gets from its first skill tree, so two ethereals of the same item play differently.
// "is" points at a signature in gear.js that rules.js runs itself. The rest are built from triggers and effects, like skill trees.
(() => {
  const on = (trigger, effect, condition) => ({ trigger, effect, condition });
  const always = effect => ({ trigger: 'passive', effect });
  const classic = is => ({ ...DATA.signatures[is], is });
  const power = (name, text, ...ups) => ({ name, text, ups });
  // Fills up on one trigger and is spent by an upgrade with the condition { charge: max }.
  const charged = (name, text, trigger, max, ...ups) => ({ name, text, ups, charge: { on: trigger, max } });

  DATA.powers = {
    // Sword
    stormcaller: charged('Tempest Unbound', 'Every 6 hits, your next finisher calls lightning on every enemy around you', 'onHit', 6, on('onFinisher', { type: 'strikeAll', power: 26, radius: 120 }, { charge: 6 })),
    tidecutter: power('Rising Tide', 'Finishers send out a great wave that soaks enemies and carries them away', on('onFinisher', { type: 'tide', power: 12, push: 260 })),
    emberedge: power('Trail of Embers', 'Dodging leaves a line of fire behind you', on('onDash', { type: 'trail', power: 9, life: 3.5, status: 'burning' })),
    duskblade: power('Harvest Moon', 'Finishers on enemies below half health throw a dark crescent through everything behind them', on('onFinisherHit', { type: 'crescent', power: 30 }, { targetLow: 0.5, wait: 0.2 })),
    winterguard: power('Glacier Heart', 'Getting hit freezes everything around you for 1.5 s. Ready every 4 s', on('onHurt', { type: 'nova', power: 24, radius: 80, stun: 1.5 }, { wait: 4 })),
    mirrorblade: classic('sword'),
    // Dagger
    sparkthief: classic('dagger'),
    nightstep: power('Between Shadows', 'Dodging towards an enemy carries you behind it, and your next hits land 60% harder for 1.2 s', on('onDash', { type: 'blink', range: 95 }, { wait: 0.8 })),
    venomkiss: power('Slow Undoing', 'Every 6th hit on the same enemy makes its poison erupt, spreading to everything nearby', on('onHit', { type: 'erupt', power: 15, radius: 60, status: 'poisoned', time: 4, dot: 6 }, { stacks: 6 })),
    quicksilver: power('Unending Flurry', 'Every hit in a row makes you attack 3% faster, up to 45%, until you stop', always({ flurry: 0.03 })),
    galedancer: power('Thousand Cuts', 'Dodging through enemies cuts them all', always({ dashcut: 30 })),
    frostfang: power('First Frost', 'Your first hit on an unhurt enemy freezes it for 1.5 s and bursts into ice', on('onHit', { type: 'stun', time: 1.5 }, { fresh: true }), on('onHit', { type: 'shards', power: 16, count: 8 }, { fresh: true })),
    // Warhammer
    aftershock: classic('hammer'),
    grudgeholder: power('Unbroken Oath', 'A blow that would beat you leaves you standing with 40% health, and throws everything back. Ready every 40 s', always({ defy: 40 })),
    mosstrous: power('Bound by Root', 'Finishers bind nearby enemies together with roots for 3 s, so each feels half of what hurts the others', on('onFinisherHit', { type: 'link', time: 3 })),
    skybreaker: charged('Thunder Leap', 'After a dodge, your next blow calls lightning on everything around you', 'onDash', 1, on('onSwing', { type: 'strikeAll', power: 15, radius: 75 }, { charge: 1 })),
    emberforge: power('Molten Ground', 'Every blow leaves a pool of molten ground where it lands', on('onSwing', { type: 'field', power: 7, radius: 24, life: 3, status: 'burning', ahead: 30 })),
    worldweight: power('Moonfall', 'Finishers open a small void that drags enemies in for 1.5 s', on('onFinisher', { type: 'well', power: 4, radius: 58, life: 1.5, ahead: 34 })),
    // Bow
    galefletcher: classic('bow'),
    frostmark: power('Glacial Spine', 'Every 4th arrow to hit raises a line of ice behind the enemy, chilling whatever it strikes', on('onHit', { type: 'line', power: 16, steps: 5, gap: 20, radius: 18, status: 'chilled', time: 3 }, { every: 4 })),
    starfall: power('Falling Sky', 'Every 6th arrow to hit brings three meteors down on nearby enemies', on('onHit', { type: 'meteor', power: 15, radius: 34, count: 3 }, { every: 6 })),
    sunpiercer: power('Sunlance', 'Stand still for 1 s and your next arrow becomes a beam of light through everything', on('onShoot', { type: 'ray', power: 46, length: 230, width: 9, status: 'burning', time: 3, dot: 7 }, { still: 1 })),
    wildwood: power('Call of the Wild', 'Every 5th arrow to hit calls a forest spirit that hunts for you', on('onHit', { type: 'spirits', count: 1, power: 11, hits: 6 }, { every: 5 })),
    farseer: power('Perfect Focus', 'Every arrow that hits adds 6% damage, up to 60%. Missing starts you over', always({ focus: 0.06 })),
    // Crossbow
    bankshot: classic('crossbow'),
    thunderbolt: power('Storm’s Anchor', 'Every other bounce leaves crackling ground for 2 s', on('onBounce', { type: 'field', power: 3, radius: 24, life: 2, zap: true, here: true }, { wait: 0.5 })),
    trapper: power('Briar Snare', 'Bolts that land leave a snare that roots whatever steps on it', on('onEnd', { type: 'field', power: 15, radius: 15, life: 9, status: 'tangled', time: 2, snare: true, here: true })),
    frostlock: power('Crystal Prison', 'Every 4th hit locks an enemy in ice for 1.2 s. Beating a frozen enemy shatters it', on('onHit', { type: 'stun', time: 1.2 }, { every: 4 }), on('onKill', { type: 'shards', power: 20, count: 10 }, { targetHas: 'stunned' })),
    siegebreaker: power('Siege Engine', 'Your last bolt plants a ballista that fights beside you for 7 s', on('onShoot', { type: 'turret', power: 10, life: 7 }, { empty: true })),
    nightwatch: power('Endless Night', 'Beating a withered enemy reloads your crossbow and withers its neighbours', on('onKill', { type: 'arrows', power: 9 }, { targetHas: 'withered' }), on('onKill', { type: 'status', status: 'withered', time: 4, radius: 90 }, { targetHas: 'withered' }), on('onHit', { type: 'status', status: 'withered', time: 4 }, { every: 2 })),
    // Basketbomb
    slamdunk: power('Giant’s Fall', 'Every 4th throw is followed by a boulder from the sky', on('onShoot', { type: 'meteor', power: 40, radius: 58, count: 1 }, { every: 4 })),
    hothand: power('Sunspot', 'Blasts leave burning ground for 4 s', on('onBoom', { type: 'field', power: 8, radius: 30, life: 4, status: 'burning' }, { once: true })),
    fullcourt: classic('ball'),
    thunderdrop: charged('Overcharge', 'Every 4 blasts, your next dodge strikes everything around you with lightning', 'onBlast', 4, on('onDash', { type: 'strikeAll', power: 34, radius: 125 }, { charge: 4 })),
    tidebreaker: power('Heart of the Sea', 'Blasts open a whirlpool that drags enemies in. Ready every 2.5 s', on('onBoom', { type: 'well', power: 8, radius: 62, life: 1.6, there: true }, { once: true, wait: 2.5 })),
    supernova: power('Chain of Stars', 'Every enemy it beats explodes, which can set off the next', on('onKill', { type: 'boom', power: 26, radius: 46 })),
    // Anchor
    riptide: power('High Tide', 'At full speed, every fourth spin sends a ring of water outward', on('onFinisher', { type: 'nova', power: 14, radius: 95, push: 160, status: 'soaked', time: 3 }, { full: true })),
    dreadnought: power('Iron Tempest', 'While you spin at speed 3 or more, blows hurt half as much and shots fly back', always({ fortress: 0.5 })),
    fathom: power('Drowning Dark', 'At full speed, darkness drains everything around you and heals you', always({ aura: 5 })),
    maelstrom: power('Unleashed Gale', 'Letting go at full speed releases a whirlwind that hunts enemies for 5 s', on('onRelease', { type: 'field', power: 18, radius: 26, life: 5, hunt: 75 }, { full: true, wait: 2 })),
    leviathan: classic('anchor'),
    stormwake: power('Storm Chain', 'Every fourth spin chains nearby enemies together with lightning for 4 s, so each feels half of what hurts the others', on('onFinisherHit', { type: 'link', time: 4 })),
    // Fishing rod
    bigcatch: classic('rod'),
    livewire: power('Living Current', 'After you reel an enemy in, the line stays live for 3 s and burns whatever touches it', on('onReel', { type: 'wire', power: 8, life: 3 })),
    icefisher: power('Shattering Catch', 'Whacks burst into a ring of ice that freezes everything close by', on('onHit', { type: 'nova', power: 9, radius: 55, stun: 0.9 }, { whack: true })),
    moonlure: power('Pool of Moonlight', 'Reeling an enemy in leaves moonlight that heals you and burns enemies', on('onReel', { type: 'field', power: 5, radius: 34, life: 4, heal: 8, self: true }, { wait: 2 })),
    deepcaller: power('The Deep Answers', 'Every 3rd hit, something vast strikes up from below', on('onHit', { type: 'meteor', power: 30, radius: 50, count: 1, below: true }, { every: 3 })),
    serpentline: power('Nest of Serpents', 'Every 3rd hit releases a spirit serpent that hunts and poisons', on('onHit', { type: 'spirits', count: 1, power: 6, hits: 5, status: 'poisoned', time: 3, dot: 5 }, { every: 3 })),
    // Umbrella
    raincheck: power('Private Monsoon', 'Opening it brings a downpour that follows you for 5 s, soaking whatever comes close', on('onFinisher', { type: 'field', power: 4.5, radius: 52, life: 5, status: 'soaked', time: 2, follow: true })),
    stormproof: power('Debt of Iron', 'Three times the damage you block is added to your next hit', on('onBlock', { type: 'store', power: 3 })),
    highsociety: power('Gone Like Smoke', 'Dodging hides you for 0.7 s, when nothing can hurt you, and your next blows land 50% harder. Ready every 3 s', on('onDash', { type: 'veil', time: 0.7, power: 0.5 }, { wait: 3 })),
    sunshade: power('Lance of Noon', 'Openings send a beam of light across the room', on('onFinisher', { type: 'ray', power: 24, length: 190, width: 12, status: 'burning', time: 3, dot: 7 })),
    windrider: classic('umbrella'),
    starveil: power('Borrowed Stars', 'Every blow or shot you turn aside becomes two stars that hunt enemies', on('onBlock', { type: 'spirits', count: 2, power: 12, hits: 2 }), on('onSwat', { type: 'spirits', count: 2, power: 12, hits: 2 }), on('onFinisherHit', { type: 'spirits', count: 1, power: 8, hits: 2 }, { wait: 0.3 })),
    // Concertina
    seashanty: power('Seven Seas', 'Every fourth note sends waves out in four directions', on('onFinisher', { type: 'tide', power: 12, push: 120, count: 4 })),
    dirge: power('Choir of Shades', 'Enemies it beats rise as shades that fight for you', on('onKill', { type: 'spirits', count: 2, power: 10, hits: 5 })),
    jig: classic('concertina'),
    thundersong: power('Voice of Thunder', 'At full tempo, every note strikes two enemies beyond its reach', on('onSwing', { type: 'strikeFar', power: 11, count: 2 }, { full: true })),
    lullaby: power('Drifting Snow', 'Every fourth note leaves falling snow that chills and hurts for 5 s', on('onFinisher', { type: 'field', power: 6, radius: 48, life: 5, status: 'chilled', time: 1.5 })),
    heartsong: power('Kindred Song', 'Every fourth note calls a spirit to your side, and stirs your pets into a frenzy for 3 s', on('onFinisher', { type: 'spirits', count: 1, power: 11, hits: 4 }), on('onFinisher', { type: 'rally', time: 3 })),
    // Hivestaff
    honeypot: power('Rivers of Honey', 'Every 9th sting spills honey that slows enemies and heals you while you stand in it', on('onHit', { type: 'field', power: 4, radius: 30, life: 5, status: 'tangled', time: 1, heal: 2.5 }, { every: 9 })),
    royaljelly: classic('beehive'),
    stingoperation: power('No Escape', 'Bees seek out the weakest enemy, and their stings finish off anything below 15% health', always({ hunter: 1, execute: 0.15 })),
    emberwing: power('Phoenix Swarm', 'Bees burst into flame when their stings run out', on('onEnd', { type: 'boom', power: 10, radius: 32, here: true })),
    stormswarm: power('One Mind', 'Every bee in the air makes you throw 7% faster and hatches the next bee sooner, up to 70%', always({ hive: 0.07 })),
    sunpollen: power('Garden of Light', 'Every 12th sting grows a flower that throws stars for 6 s', on('onHit', { type: 'turret', power: 5, life: 6, flower: true }, { every: 12 })),

    // Pets use these by themselves every fourth attack, and straight away when you press their key.
    oldfaithful: power('Living Bastion', 'It stamps, throwing enemies away from you and raising a barrier that absorbs 20 damage', on('onSpecial', { type: 'quake', power: 14, radius: 78 }), on('onSpecial', { type: 'barrier', power: 20, time: 6 })),
    hothead: power('Volcanic Rush', 'It erupts, leaving three pools of molten ground', on('onSpecial', { type: 'boom', power: 20, radius: 46, here: true, quiet: true }), on('onSpecial', { type: 'field', power: 7, radius: 28, life: 4, status: 'burning', here: true, count: 3 })),
    shellshock: power('Mountain’s Roar', 'It slams the ground, stunning everything around it for 1.2 s', on('onSpecial', { type: 'nova', power: 20, radius: 74, stun: 1.2, here: true })),
    stormshell: power('Rolling Thunder', 'Lightning leaps from its shell to every enemy nearby', on('onSpecial', { type: 'strikeAll', power: 15, radius: 100, here: true })),
    mossback: power('Kindred Spirit', 'It always brings its little one, and together they raise a thicket that holds enemies', on('onSpecial', { type: 'field', power: 6, radius: 44, life: 4, status: 'tangled', time: 1.5, here: true }), always({ little: 0.5 })),
    frostshell: power('Whirling Blizzard', 'It spins, throwing out sixteen shards of ice and chilling everything nearby', on('onSpecial', { type: 'shards', power: 15, count: 16 }), on('onSpecial', { type: 'nova', power: 8, radius: 60, status: 'chilled', time: 4, here: true })),
    sunscale: power('Dragon’s Breath', 'It breathes a line of fire that sets everything alight', on('onSpecial', { type: 'ray', power: 24, length: 170, width: 14, status: 'burning', time: 4, dot: 8, here: true })),
    snowfeather: power('Winter’s Descent', 'It dives, freezing everything around its target for 1.3 s', on('onSpecial', { type: 'nova', power: 18, radius: 62, stun: 1.3, there: true })),
    cloudheart: power('Cloud’s Wrath', 'It calls a storm over its target that keeps striking for 4 s', on('onSpecial', { type: 'stormThere', power: 8, life: 4 })),
    dreamwing: power('Flight of Dreams', 'Four dream wyrms peel away from it and hunt enemies', on('onSpecial', { type: 'spirits', count: 4, power: 9, hits: 3, here: true })),
    eclipse: power('Swallowed Sun', 'It opens a void beneath its target that drags enemies in', on('onSpecial', { type: 'well', power: 6, radius: 60, life: 2, there: true })),
    highwind: power('Wings of Refuge', 'A great gust throws enemies back, scatters their shots and makes you 30% faster for 4 s', on('onSpecial', { type: 'nova', power: 14, radius: 85, push: 260, clear: true }), on('onSpecial', { type: 'buff', buff: 'haste', power: 0.3, time: 4 }))
  };
  for (const [id, p] of Object.entries(DATA.powers)) p.ups = (p.ups || []).map(u => ({ ...u, element: DATA.trees[id].element }));
})();
