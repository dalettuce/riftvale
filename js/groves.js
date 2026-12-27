// Skill trees that replaced shared ones, so that every tree now belongs to a single kind of item. Loads after aura.js.
// `DATA.regrown` says which old tree each one took over from, so items in old saves keep their progress.
{
  const on = (name, text, trigger, effect, condition) => ({ name, text, trigger, effect, ...(condition && { condition }) });
  const always = (name, text, effect) => ({ name, text, trigger: 'passive', effect });
  const tree = (name, element, ups) => ({ name, element, ethereal: '', ups: ups.map(u => ({ ...u, element })) });

  DATA.regrown = {
    quickroot: { wellspring: 'dewroot' },
    totem: { bulwark: 'oldwatch', wellspring: 'rainmaker', verdance: 'hearthwood', quakeheart: 'standingstone', sunfire: 'beacon' },
    horn: { deepwinter: 'frostcall', stormheart: 'thunderclap', catalyst: 'warcry', zephyr: 'fairwind', nightshade: 'foulwind', umbral: 'hollowcall' },
    lens: { catalyst: 'prism', echo: 'secondglance', wellspring: 'dewdrop', umbral: 'blindspot', nightshade: 'evileye', sunfire: 'burningglass' },
    bell: { stormheart: 'stormbell', echo: 'afterring', bulwark: 'curfew', umbral: 'nightbell', quakeheart: 'tremolo', zephyr: 'windchime' },
    hood: { stormbrow: 'weathereye', nightveil: 'footpad', stagcrest: 'foxglove' },
    hat: { skysight: 'highbrow', nightveil: 'sleepcap', stagcrest: 'toadstool' },
    robe: { emberplate: 'candlewick', oakskin: 'mosscloak', stonewall: 'claycoat' },
    warplate: { frostmail: 'icebreaker', oakskin: 'oldgrowth', voidmantle: 'blackiron' },
    kilt: { riverguard: 'saltspray', serpentscale: 'nettlehem', dreamweave: 'lullstitch' },
    waders: { longstride: 'marathon', earthbound: 'mudlark', stormweave: 'eelskin' },
    sandals: { frosttread: 'snowdrift', shadowstep: 'moonshade', starstep: 'stardust' },
    sabatons: { embertread: 'firebrand', shadowstep: 'duskmarch', rootwalker: 'thornheel' },
    auralance: { stormcaller: 'radiance', tidecutter: 'narwhal', emberedge: 'solarflare', duskblade: 'eclipsepoint', winterguard: 'icicle' },
    auraboomerang: { frostmark: 'fullcircle', thunderbolt: 'livewing', sunpiercer: 'sunwheel', siegebreaker: 'sawtooth', nightwatch: 'crescentmoon' },
    aurapulser: { slamdunk: 'brightcore', hothand: 'plasmaburn', galefletcher: 'solarwind', thunderdrop: 'ballstorm', tidebreaker: 'bubblegun' },
    auradome: { bulwark: 'safehaven', catalyst: 'greenhouse', verdance: 'rosewindow', quakeheart: 'bedrock', sunfire: 'suntrap' },
    aurahealer: { deepwinter: 'brightside', zephyr: 'freshair', verdance: 'herbgarden', bulwark: 'chickensoup', catalyst: 'shocktherapy' },
    auracirclet: { deepcurrent: 'brightmind', stormbrow: 'brainstorm', skysight: 'daydream', nightveil: 'thirdeye', stagcrest: 'flowercrown' },
    auramantle: { emberplate: 'openarms', frostmail: 'snowglobe', oakskin: 'patchwork', stonewall: 'pillowfort', voidmantle: 'nightlight' },
    auragreaves: { riverguard: 'secondnature', earthbound: 'moonwalk', stormweave: 'jumpstart', serpentscale: 'quickstep', longstride: 'highkick' },
    aurastriders: { embertread: 'goodvibes', starstep: 'comettrail', frosttread: 'iceskates', shadowstep: 'hopscotch', rootwalker: 'daisychain' }
  };
  // Each one goes exactly where the shared tree used to be.
  for (const [type, swaps] of Object.entries(DATA.regrown)) DATA.types[type].trees = DATA.types[type].trees.map(id => swaps[id] || id);

  Object.assign(DATA.trees, {
    // ---------- Quickroot ----------
    dewroot: tree('Dewroot', 'Wave', [
      on('Morning dew', 'Casting leaves a puddle that soaks', 'onCast', { type: 'puddle', life: 6 }),
      always('Deep drink', 'Costs 18% less mana', { castCost: 0.18 }),
      on('Watering can', 'Kills it helps with heal you', 'onKill', { type: 'heal', power: 4 }),
      always('Spreading roots', 'Reaches 20% further', { castRange: 0.2 }),
      on('Flash flood', 'Casting sends a wave out on every side', 'onCast', { type: 'tide', count: 6, power: 13, push: 190 })]),

    // ---------- Totem ----------
    oldwatch: tree('Old Watch', 'Metal', [
      on('On duty', 'Casting gives you a barrier that absorbs 12 damage', 'onCast', { type: 'barrier', power: 12, time: 8 }),
      always('Night shift', 'Stands for 20% longer', { castTime: 0.2 }),
      on('Halt', 'Casting throws nearby enemies back', 'onCast', { type: 'nova', power: 8, radius: 60, push: 300 }),
      always('Long patrol', 'Shelters 20% more ground', { castRange: 0.2 }),
      on('Return to sender', 'Casting turns every shot near you back on whoever fired it', 'onCast', { type: 'return', power: 22, radius: 130 })]),
    rainmaker: tree('Rainmaker', 'Wave', [
      on('First drops', 'Casting soaks everything nearby for 5 s', 'onCast', { type: 'status', status: 'soaked', time: 5, radius: 90 }),
      on('Rain barrel', 'Kills it helps with give 7 mana', 'onKill', { type: 'mana', power: 7 }),
      always('Steady shower', 'Stands for 25% longer', { castTime: 0.25 }),
      on('Petrichor', 'Kills it helps with heal you a little', 'onKill', { type: 'heal', power: 2 }),
      on('Cloudburst', 'Casting brings rain that follows you and heals you for 5 s', 'onCast', { type: 'field', power: 0, radius: 32, life: 5, heal: 4, follow: true })]),
    hearthwood: tree('Hearthwood', 'Nature', [
      always('Seasoned timber', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Kindling pile', 'Kills it helps with refill 14 stamina', 'onKill', { type: 'stamina', power: 14 }),
      always('Family tree', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Splinters', 'Casting throws out eight wooden splinters', 'onCast', { type: 'shards', power: 9, count: 8 }),
      on('Living carving', 'Casting calls two forest spirits that hunt for you', 'onCast', { type: 'spirits', count: 2, power: 12, hits: 5 })]),
    standingstone: tree('Standing Stone', 'Earth', [
      on('Heave', 'Casting shakes the ground around you', 'onCast', { type: 'quake', power: 11, radius: 48 }),
      always('Older than hills', 'Stands for 30% longer', { castTime: 0.3 }),
      always('Stone circle', 'Quakes reach 40% further', { quakeSize: 0.4 }),
      on('Dig in', 'Casting cuts damage taken by 25% for 4 s', 'onCast', { type: 'buff', buff: 'guard', power: 0.25, time: 4 }),
      on('Rockfall', 'Casting drops four boulders on nearby enemies', 'onCast', { type: 'meteor', power: 20, radius: 34, count: 4 })]),
    beacon: tree('Beacon', 'Flame', [
      on('Light the way', 'Casting sets everything nearby alight for 3 s', 'onCast', { type: 'status', status: 'burning', time: 3, power: 6, radius: 70 }),
      always('Long wick', 'Stands for 20% longer', { castTime: 0.2 }),
      on('Rally', 'Casting makes you hit 25% harder for 4 s', 'onCast', { type: 'buff', buff: 'might', power: 0.25, time: 4 }),
      always('Seen for miles', 'Shelters 25% more ground', { castRange: 0.25 }),
      on('Signal fire', 'Four seconds after casting, the totem’s spot goes up in a great blaze', 'onCast', { type: 'after', wait: 4, power: 38, radius: 80, push: 160, status: 'burning', time: 3, dot: 8 })]),

    // ---------- Horn ----------
    frostcall: tree('Frostcall', 'Frost', [
      on('Cold snap', 'Casting chills everything nearby for 2.5 s', 'onCast', { type: 'status', status: 'chilled', time: 2.5, radius: 85 }),
      always('Big lungs', 'Reaches 15% further', { castRange: 0.15 }),
      on('Visible breath', 'Kills give 8 mana', 'onKill', { type: 'mana', power: 8 }),
      always('Icy tone', '20% more damage', { castPower: 0.2 }),
      on('Avalanche warning', 'Every 2nd cast freezes everything near you for 1.4 s', 'onCast', { type: 'nova', power: 10, radius: 95, stun: 1.4 }, { every: 2 })]),
    thunderclap: tree('Thunderclap', 'Thunder', [
      on('Count to three', 'Every 3rd cast calls heavy lightning', 'onCast', { type: 'strike', power: 26 }, { every: 3 }),
      always('Low rumble', '15% more damage', { castPower: 0.15 }),
      always('Brass fittings', 'Lightning jumps to two more enemies', { chains: 2 }),
      on('Ringing ears', 'Casting stuns the nearest enemy for 1 s', 'onCast', { type: 'stun', time: 1 }),
      on('Encore from above', 'Casting calls lightning on every enemy near you', 'onCast', { type: 'strikeAll', power: 11, radius: 120 })]),
    warcry: tree('War Cry', 'Plasma', [
      on('Battle ready', 'Casting makes you hit 15% harder for 5 s', 'onCast', { type: 'buff', buff: 'might', power: 0.15, time: 5 }),
      on('Deep lungs', 'Casting refills 25 stamina', 'onCast', { type: 'stamina', power: 25 }),
      on('Keep it up', 'Kills recharge your artefacts by 1 s', 'onKill', { type: 'cool', power: 1 }),
      always('Louder', '20% more damage', { castPower: 0.2 }),
      on('Everybody now', 'Casting makes your whole team hit 35% harder for 5 s', 'onCast', { type: 'buff', buff: 'might', power: 0.35, time: 5, all: true })]),
    fairwind: tree('Fair Wind', 'Gust', [
      on('Set sail', 'Casting makes you 25% faster for 3 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.25, time: 3 }),
      always('Easy breath', 'Costs 20% less mana', { castCost: 0.2 }),
      always('Second wind', 'Recharges 18% faster', { castWait: 0.18 }),
      always('Open sky', 'Reaches 20% further', { castRange: 0.2 }),
      on('Runaway gust', 'Casting releases a whirlwind that hunts enemies for 4 s', 'onCast', { type: 'field', power: 13, radius: 24, life: 4, hunt: 80 })]),
    foulwind: tree('Foul Wind', 'Venom', [
      on('Garlic bread', 'Casting poisons everything nearby for 3 s', 'onCast', { type: 'status', status: 'poisoned', time: 3, power: 5, radius: 85 }),
      always('Ripe', '15% more damage', { castPower: 0.15 }),
      on('Clear the room', 'Kills make you 20% faster for 2 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.2, time: 2 }),
      always('It travels', 'Reaches 15% further', { castRange: 0.15 }),
      on('Bad air', 'Casting leaves a cloud of poison for 6 s', 'onCast', { type: 'field', power: 7, radius: 60, life: 6, status: 'poisoned', self: true })]),
    hollowcall: tree('Hollow Call', 'Void', [
      on('Whisper', 'Casting withers the nearest enemy for 4 s', 'onCast', { type: 'status', status: 'withered', time: 4 }),
      on('Echo of nothing', 'Kills give 6 mana', 'onKill', { type: 'mana', power: 6 }),
      always('From below', '18% more damage', { castPower: 0.18 }),
      always('Long silence', 'Recharges 12% faster', { castWait: 0.12 }),
      on('It calls back', 'A moment after the horn blows, everything it pushed is dragged in again', 'onCast', { type: 'after', wait: 0.7, power: 18, radius: 150, push: -330 })]),

    // ---------- Lens ----------
    prism: tree('Prism', 'Plasma', [
      always('Clean glass', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Bright idea', 'Kills it helps with give 9 mana', 'onKill', { type: 'mana', power: 9 }),
      always('Wide angle', 'Reaches 20% further', { castRange: 0.2 }),
      on('Dazzle', 'Casting stuns the nearest enemy for 0.8 s', 'onCast', { type: 'stun', time: 0.8 }),
      on('Rainbow', 'Casting fires seven rays of light in every direction', 'onCast', { type: 'star', count: 7, power: 14, length: 120, width: 5 })]),
    secondglance: tree('Second Glance', 'Mind', [
      always('Look closer', 'Withers for 20% longer', { castTime: 0.2 }),
      on('Noted', 'Kills it helps with recharge your artefacts by 1 s', 'onKill', { type: 'cool', power: 1 }),
      always('Short sighted', 'Costs 18% less mana', { castCost: 0.18 }),
      on('Weak spot', 'Casting makes you hit 20% harder for 4 s', 'onCast', { type: 'buff', buff: 'might', power: 0.2, time: 4 }),
      on('Double vision', 'Every other cast happens twice, and refills 20 mana', 'onCast', { type: 'echo', mana: 20 }, { every: 2 })]),
    dewdrop: tree('Dewdrop', 'Wave', [
      on('Condensation', 'Casting soaks everything nearby for 4 s', 'onCast', { type: 'status', status: 'soaked', time: 4, radius: 80 }),
      on('Refreshing', 'Casting heals you a little', 'onCast', { type: 'heal', power: 4 }),
      always('Clear water', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Reflection', 'Kills it helps with refill 16 stamina', 'onKill', { type: 'stamina', power: 16 }),
      on('Ripple', 'Casting opens a whirlpool under the nearest enemy', 'onCast', { type: 'well', power: 7, radius: 60, life: 1.8, foe: true })]),
    blindspot: tree('Blind Spot', 'Void', [
      always('Tunnel vision', 'Withers for 25% longer', { castTime: 0.25 }),
      on('Gone already', 'Kills it helps with make you 20% faster for 2 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.2, time: 2 }),
      on('Look away', 'Casting cuts damage taken by 20% for 3 s', 'onCast', { type: 'buff', buff: 'guard', power: 0.2, time: 3 }),
      always('Blink', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Nobody there', 'Casting hides you for 1.5 s, when nothing can hurt you. Ready every 12 s', 'onCast', { type: 'veil', time: 1.5, power: 0.25 }, { wait: 12 })]),
    evileye: tree('Evil Eye', 'Venom', [
      on('Dirty look', 'Casting poisons the nearest enemy for 4 s', 'onCast', { type: 'status', status: 'poisoned', time: 4, power: 7 }),
      always('Unblinking', 'Withers for 20% longer', { castTime: 0.2 }),
      on('Told you so', 'Kills it helps with heal you', 'onKill', { type: 'heal', power: 3 }),
      always('Across the room', 'Reaches 15% further', { castRange: 0.15 }),
      on('Shared bad luck', 'Casting ties nearby enemies together for 5 s, so each feels half of what hurts the others', 'onCast', { type: 'link', time: 5 })]),
    burningglass: tree('Burning Glass', 'Flame', [
      on('Smoking dot', 'Casting sets the nearest enemy alight for 4 s', 'onCast', { type: 'status', status: 'burning', time: 4, power: 8 }),
      always('Noon', 'Recharges 12% faster', { castWait: 0.12 }),
      always('Steady hand', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Hot spot', 'Casting leaves burning ground under the nearest enemy', 'onCast', { type: 'field', power: 6, radius: 24, life: 3, status: 'burning', foe: true }),
      on('Focused sun', 'Casting burns a line of light through everything ahead', 'onCast', { type: 'ray', power: 34, length: 220, width: 8, status: 'burning', time: 3, dot: 6 })]),

    // ---------- Bell ----------
    stormbell: tree('Storm Bell', 'Thunder', [
      on('First toll', 'Casting calls lightning on the nearest enemy', 'onCast', { type: 'strike', power: 12 }),
      always('Copper clapper', '15% more damage', { castPower: 0.15 }),
      on('Rolling thunder', 'Kills refill 12 stamina', 'onKill', { type: 'stamina', power: 12 }),
      always('Long note', 'Pulls for 20% longer', { castTime: 0.2 }),
      on('Eye of the bell', 'Casting leaves a storm over the enemies it gathers', 'onCast', { type: 'stormThere', power: 11, life: 5, foe: true })]),
    afterring: tree('Afterring', 'Mind', [
      always('Pure tone', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Clear thoughts', 'Kills give 9 mana', 'onKill', { type: 'mana', power: 9 }),
      always('Resonance', '22% more damage', { castPower: 0.22 }),
      always('Perfect pitch', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Still ringing', 'Every 3rd cast rings again by itself, a moment later', 'onCast', { type: 'encore', wait: 1.6 }, { every: 3 })]),
    curfew: tree('Curfew', 'Metal', [
      on('Doors shut', 'Casting gives you a barrier that absorbs 10 damage', 'onCast', { type: 'barrier', power: 10, time: 6 }),
      always('Iron rim', '15% more damage', { castPower: 0.15 }),
      on('Last orders', 'Kills recharge your artefacts by 1 s', 'onKill', { type: 'cool', power: 1 }),
      always('Heavy bronze', 'Pulls from 15% further', { castRange: 0.15 }),
      on('Everybody home', 'When the bell falls quiet, everything it gathered is stunned for 1.5 s', 'onCast', { type: 'after', wait: 1.8, foe: true, power: 14, radius: 70, stun: 1.5 })]),
    nightbell: tree('Night Bell', 'Void', [
      on('Midnight', 'Casting withers everything nearby for 2.5 s', 'onCast', { type: 'status', status: 'withered', time: 2.5, radius: 90 }),
      always('Slow swing', 'Pulls for 25% longer', { castTime: 0.25 }),
      on('Bad dreams', 'Kills heal you a little', 'onKill', { type: 'heal', power: 3 }),
      always('Hush', 'Costs 12% less mana', { castCost: 0.12 }),
      on('Bats', 'Casting wakes three bats that hunt and wither', 'onCast', { type: 'spirits', count: 3, power: 8, hits: 4, status: 'withered', time: 3 })]),
    tremolo: tree('Tremolo', 'Earth', [
      on('Rattle', 'Casting shakes the ground around you', 'onCast', { type: 'quake', power: 8, radius: 54 }),
      always('Cracked bell', '20% more damage', { castPower: 0.2 }),
      on('Footing', 'Casting refills 18 stamina', 'onCast', { type: 'stamina', power: 18 }),
      always('Deep hum', 'Pulls from 20% further', { castRange: 0.2 }),
      on('Shatterpoint', 'Casting cracks the ground open under the nearest enemy, then twice more', 'onCast', { type: 'split', count: 3, power: 16, radius: 36, gap: 24, foe: true })]),
    windchime: tree('Windchime', 'Gust', [
      on('Tinkle', 'Casting makes you 15% faster for 4 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.15, time: 4 }),
      always('Garden gate', 'Recharges 20% faster', { castWait: 0.2 }),
      on('Light breeze', 'Kills make you 20% faster for 2 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.2, time: 2 }),
      always('Hollow reeds', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Glass and silver', 'Casting sets five chimes circling you for 5 s', 'onCast', { type: 'orbit', count: 5, power: 9, life: 5 })]),

    // ---------- Hood ----------
    weathereye: tree('Weather Eye', 'Thunder', [
      always('Red sky', 'Shots hurt you 12% less', { resistShots: 0.12 }),
      on('Hair on end', 'Getting hurt recharges your artefacts by 0.6 s', 'onHurt', { type: 'cool', power: 0.6 }),
      always('Storm chaser', 'Move 4% faster', { speed: 0.04 }),
      always('Read the clouds', 'Dodge again 10% sooner', { dashWait: 0.1 }),
      on('Struck twice', 'Every 6th kill calls lightning on everything near you', 'onKill', { type: 'strikeAll', power: 14, radius: 110 }, { every: 6 })]),
    footpad: tree('Footpad', 'Void', [
      always('Hugging walls', 'Stay untouchable for 0.08 s after a dodge', { dashSafe: 0.08 }),
      on('Light fingers', 'Kills give 4 mana', 'onKill', { type: 'mana', power: 4 }),
      always('Alley cat', 'Dodges cost 12% less stamina', { dodge: 0.12 }),
      on('Slip the net', 'Getting hurt makes you 25% faster for 2 s', 'onHurt', { type: 'buff', buff: 'haste', power: 0.25, time: 2 }),
      on('Out of sight', 'Every 5th kill hides you for 1.2 s, when nothing can hurt you', 'onKill', { type: 'veil', time: 1.2, power: 0.25 }, { every: 5 })]),
    foxglove: tree('Foxglove', 'Nature', [
      always('Foraged', 'Food heals 20% more', { food: 0.2 }),
      on('Prickle', 'Getting hurt tangles enemies near you for 1.5 s', 'onHurt', { type: 'status', status: 'tangled', time: 1.5, radius: 60 }),
      always('Den mother', '+10 maximum health', { health: 10 }),
      always('Home before dark', 'Heal 6 more after every wave', { sap: 6 }),
      on('Fox fire', 'Every 4th kill sends a fox spirit after the next enemy', 'onKill', { type: 'spirits', count: 1, power: 12, hits: 6 }, { every: 4 })]),

    // ---------- Wizard hat ----------
    highbrow: tree('Highbrow', 'Gust', [
      always('Head in the clouds', '+12 maximum mana', { maxMana: 12 }),
      on('Hot air', 'Casting anything makes you 12% faster for 2 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.12, time: 2 }),
      always('Long words', 'Artefacts recharge 8% faster', { recharge: 0.08 }),
      always('Brush it off', 'Shots hurt you 15% less', { resistShots: 0.15 }),
      on('Actually', 'Casting anything blows enemy shots out of the air around you', 'onCast', { type: 'nova', power: 6, radius: 85, push: 150, clear: true })]),
    sleepcap: tree('Sleepcap', 'Void', [
      always('Early night', 'Mana refills 15% faster', { mana: 0.15 }),
      on('Snooze', 'Getting hurt gives 10 mana', 'onHurt', { type: 'mana', power: 10 }),
      always('Heavy eyelids', 'Take 10% less damage below half health', { resistLow: 0.1 }),
      on('Counting sheep', 'Casting anything withers the nearest enemy for 3 s', 'onCast', { type: 'status', status: 'withered', time: 3 }),
      on('Nightmare', 'Every 3rd cast opens a dark hole beside you that drags enemies in', 'onCast', { type: 'well', power: 6, radius: 80, life: 1.6 }, { every: 3 })]),
    toadstool: tree('Toadstool', 'Nature', [
      always('Spotted cap', '+8 maximum mana', { maxMana: 8 }),
      on('Spores', 'Casting anything poisons the nearest enemy for 3 s', 'onCast', { type: 'status', status: 'poisoned', time: 3, power: 5 }),
      always('Mushroom soup', 'Food heals 25% more', { food: 0.25 }),
      on('Underground friends', 'Kills give 5 mana', 'onKill', { type: 'mana', power: 5 }),
      on('Fairy ring', 'Casting anything grows a ring of toadstools that heals you while you stand in it. Ready every 6 s', 'onCast', { type: 'field', power: 0, radius: 36, life: 5, heal: 4, self: true }, { wait: 6 })]),

    // ---------- Robe ----------
    candlewick: tree('Candlewick', 'Flame', [
      on('Drip', 'Casting anything sets the nearest enemy alight', 'onCast', { type: 'status', status: 'burning', time: 3, power: 5 }),
      always('Reading light', 'Mana refills 12% faster', { mana: 0.12 }),
      always('Wax coat', 'Fire and lava hurt you 40% less', { lava: 0.4 }),
      on('Warm hands', 'Casting anything refills 6 stamina', 'onCast', { type: 'stamina', power: 6 }),
      on('Both ends', 'Casting anything fires a flame ahead of you and another behind', 'onCast', { type: 'star', count: 2, power: 12, length: 95, width: 7, status: 'burning', time: 3, dot: 5 }, { wait: 1 })]),
    mosscloak: tree('Moss Cloak', 'Nature', [
      always('Soft lining', 'Heal 0.3 health a second', { regen: 0.3 }),
      on('Shedding', 'Casting anything grows moss that slows enemies', 'onCast', { type: 'moss', power: 3, radius: 30, life: 4 }, { wait: 1.5 }),
      always('Damp but happy', '+10 maximum health', { health: 10 }),
      always('Comfy', 'Moss you stand on heals 2 health a second', { mossRest: 2 }),
      on('Sit and grow', 'Casting anything grows a flower that throws thorns for 6 s. Ready every 3 s', 'onCast', { type: 'turret', flower: true, power: 7, life: 6 }, { wait: 3 })]),
    claycoat: tree('Claycoat', 'Earth', [
      always('Fired twice', 'Take 4% less damage', { resist: 0.04 }),
      on('Slip', 'Getting hurt cuts damage by 15% for 3 s', 'onHurt', { type: 'buff', buff: 'guard', power: 0.15, time: 3 }),
      always('Potter’s calm', 'Take 10% less damage while you stand still', { resistStill: 0.1 }),
      on('Thumbprint', 'Casting anything heals you a little. Ready every 2 s', 'onCast', { type: 'heal', power: 3 }, { wait: 2 }),
      on('Clay army', 'Every 4th cast raises three clay helpers that charge at enemies', 'onCast', { type: 'spirits', count: 3, power: 9, hits: 4 }, { every: 4 })]),

    // ---------- Warplate ----------
    icebreaker: tree('Icebreaker', 'Frost', [
      always('Reinforced bow', 'Take 3% less damage for each chilled enemy near you, up to 12%', { perChilled: 0.03 }),
      on('Cold iron', 'Getting hurt chills the nearest enemy for 4 s', 'onHurt', { type: 'status', status: 'chilled', time: 4 }),
      always('Full steam', 'Nothing can slow you', { slowproof: 1 }),
      always('Double hull', '+12 maximum health', { health: 12 }),
      on('Pack ice', 'Getting hurt throws twelve ice shards out around you. Ready every 2 s', 'onHurt', { type: 'shards', power: 12, count: 12 }, { wait: 2 })]),
    oldgrowth: tree('Old Growth', 'Nature', [
      always('Heart rot', '+12 maximum health', { health: 12 }),
      on('Sap', 'Getting hurt refills 12 stamina', 'onHurt', { type: 'stamina', power: 12 }),
      always('Growth rings', 'Take 4% less damage', { resist: 0.04 }),
      always('Evergreen', 'Heal 8 more after every wave', { sap: 8 }),
      on('Family of trees', 'Getting hurt grows a sapling that throws thorns for 5 s. Ready every 3 s', 'onHurt', { type: 'sapling', power: 9, life: 5 }, { wait: 3 })]),
    blackiron: tree('Black Iron', 'Void', [
      on('Cold forge', 'Getting hurt gives 7 mana', 'onHurt', { type: 'mana', power: 7 }),
      always('No shine', 'Take 12% less damage below half health', { resistLow: 0.12 }),
      on('Dread', 'Getting hurt withers the nearest enemy for 3 s', 'onHurt', { type: 'status', status: 'withered', time: 3 }),
      always('Unmoved', 'Blows knock you back 35% less', { steady: 0.35 }),
      on('Paid in full', 'Every 4th blow you take is added to your next hit, three times over', 'onHurt', { type: 'store', power: 3 }, { every: 4 })]),

    // ---------- Kilt ----------
    saltspray: tree('Saltspray', 'Wave', [
      always('Sea air', 'Stamina refills 12% faster', { stamina: 0.12 }),
      on('Wet hem', 'Dodging soaks enemies you pass', 'onDash', { type: 'status', status: 'soaked', time: 4, radius: 45 }),
      always('Harbour swim', 'Move 30% faster in water', { water: 0.3 }),
      always('Salt cure', 'Water heals you for 3 health a second', { waterHeal: 3 }),
      on('Bow wave', 'Every 3rd dodge sends a wave out ahead of you', 'onDash', { type: 'tide', count: 1, power: 16, push: 240 }, { every: 3 })]),
    nettlehem: tree('Nettle Hem', 'Venom', [
      on('Sting', 'Dodging poisons enemies you pass', 'onDash', { type: 'status', status: 'poisoned', time: 3, power: 5, radius: 42 }),
      always('Itchy feet', 'Dodge again 10% sooner', { dashWait: 0.1 }),
      always('Used to it', 'Take 2% less damage for each effect on enemies near you, up to 12%', { perStatus: 0.02 }),
      on('Bitter tea', 'Kills give 9 stamina', 'onKill', { type: 'stamina', power: 9 }),
      on('Rash decision', 'Dodging spreads every effect from the nearest enemy to the rest. Ready every 2 s', 'onDash', { type: 'spread', radius: 110 }, { wait: 2 })]),
    lullstitch: tree('Lullstitch', 'Mind', [
      always('Humming', 'Mana refills 12% faster', { mana: 0.12 }),
      on('Soft hem', 'Kills heal you a little', 'onKill', { type: 'heal', power: 2 }),
      always('Easy rest', '+12 maximum stamina', { maxStamina: 12 }),
      always('One more verse', 'Artefacts recharge 8% faster', { recharge: 0.08 }),
      on('Bedtime story', 'Every 4th dodge puts everything near you to sleep for 1.5 s', 'onDash', { type: 'nova', power: 2, radius: 70, stun: 1.5 }, { every: 4 })]),

    // ---------- Waders ----------
    marathon: tree('Marathon', 'Gust', [
      always('Warm up', '+15 maximum stamina', { maxStamina: 15 }),
      always('Good pace', 'Move 4% faster', { speed: 0.04 }),
      on('Water station', 'Kills refill 10 stamina', 'onKill', { type: 'stamina', power: 10 }),
      always('Through the wall', 'Stamina refills 15% faster', { stamina: 0.15 }),
      always('Runner’s high', 'You speed up as you run without stopping, by up to 22%', { stride: 0.22 })]),
    mudlark: tree('Mudlark', 'Earth', [
      always('Treasure hunter', 'Leaves come to you from twice as far', { magnet: 1 }),
      always('Caked on', '+10 maximum health', { health: 10 }),
      on('Mudslide', 'Getting hurt tangles enemies near you for 1.5 s', 'onHurt', { type: 'status', status: 'tangled', time: 1.5, radius: 65 }),
      always('Stuck fast', 'Blows knock you back 40% less', { steady: 0.4 }),
      on('Low tide', 'Getting hurt drags everything near you into the mud and holds it there. Ready every 5 s', 'onHurt', { type: 'nova', power: 9, radius: 90, push: -230, status: 'tangled', time: 2.5 }, { wait: 5 })]),
    eelskin: tree('Eelskin', 'Thunder', [
      always('Slippery', 'Dodges cost 12% less stamina', { dodge: 0.12 }),
      on('Tingle', 'Dodging recharges your artefacts by 0.3 s', 'onDash', { type: 'cool', power: 0.3 }),
      always('Cold current', 'Move 30% faster in water', { water: 0.3 }),
      on('Defence', 'Getting hurt calls lightning on the nearest enemy', 'onHurt', { type: 'strike', power: 11 }),
      on('Live bait', 'Dodging leaves crackling ground behind for 3 s', 'onDash', { type: 'field', power: 8, radius: 28, life: 3, zap: true, self: true }, { wait: 1 })]),

    // ---------- Sandals ----------
    snowdrift: tree('Snowdrift', 'Frost', [
      on('Kick up powder', 'Dodging chills enemies you pass', 'onDash', { type: 'status', status: 'chilled', time: 2, radius: 45 }),
      always('Brave toes', 'Nothing can slow you', { slowproof: 1 }),
      always('Sledge', 'Dodges carry you 15% further', { dashFar: 0.15 }),
      on('Fresh snow', 'Kills give 8 stamina', 'onKill', { type: 'stamina', power: 8 }),
      on('Snowball fight', 'Dodging throws five snowballs out around you', 'onDash', { type: 'shards', power: 8, count: 5 }, { wait: 0.6 })]),
    moonshade: tree('Moonshade', 'Void', [
      always('Tiptoe', 'Move 4% faster', { speed: 0.04 }),
      on('Long shadow', 'Dodging withers enemies you pass', 'onDash', { type: 'status', status: 'withered', time: 2, radius: 42 }),
      always('Cool dark', 'Take 12% less damage below half health', { resistLow: 0.12 }),
      on('Night swim', 'Dodging gives 2 mana', 'onDash', { type: 'mana', power: 2 }),
      on('Behind you', 'Dodging towards an enemy carries you behind it, and you hit harder for a moment. Ready every 3 s', 'onDash', { type: 'blink', range: 90 }, { wait: 3 })]),
    stardust: tree('Stardust', 'Plasma', [
      always('Glitter', 'Artefacts recharge 7% faster', { recharge: 0.07 }),
      always('Weightless', 'Dodge again 10% sooner', { dashWait: 0.1 }),
      on('Twinkle toes', 'Dodging makes you 12% faster for 1.5 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.12, time: 1.5 }),
      on('Wish', 'Kills give 5 mana', 'onKill', { type: 'mana', power: 5 }),
      on('It gets everywhere', 'Dodging plants a star in the nearest enemy, which bursts 0.8 s later', 'onDash', { type: 'fuse', power: 18, radius: 40, time: 0.8 }, { wait: 0.8 })]),

    // ---------- Sabatons ----------
    firebrand: tree('Firebrand', 'Flame', [
      always('Hot steel', 'Fire and lava hurt you 50% less', { lava: 0.5 }),
      on('Sparks fly', 'Dodging sets enemies you pass alight', 'onDash', { type: 'status', status: 'burning', time: 2.5, power: 5, radius: 42 }),
      always('Coal carrier', 'Take 10% less damage while an enemy burns near you', { resistBurning: 0.1 }),
      always('Stoked', '+10 maximum health', { health: 10 }),
      on('Scorched earth', 'Dodging leaves a line of fire behind you. Ready every 2 s', 'onDash', { type: 'trail', power: 7, life: 3, status: 'burning' }, { wait: 2 })]),
    duskmarch: tree('Dusk March', 'Void', [
      always('Late shift', 'Take 3% less damage for each enemy near you, up to 12%', { resistCrowd: 0.03 }),
      on('Drumbeat', 'Every 2nd blow you take withers everything near you for 3 s', 'onHurt', { type: 'status', status: 'withered', time: 3, radius: 80 }, { every: 2 }),
      always('Forced march', '+15 maximum stamina', { maxStamina: 15 }),
      on('Spoils', 'Kills recharge your artefacts by 0.4 s', 'onKill', { type: 'cool', power: 0.4 }),
      on('No survivors', 'Every 5th kill throws dark crescents out on six sides', 'onKill', { type: 'tide', count: 6, power: 14, push: 0, dark: true }, { every: 5 })]),
    thornheel: tree('Thornheel', 'Nature', [
      always('Hobnails', 'Blows knock you back 35% less', { steady: 0.35 }),
      on('Trodden in', 'Dodging leaves moss that slows enemies', 'onDash', { type: 'moss', power: 3, radius: 24, life: 3 }, { wait: 1.5 }),
      always('Tough soles', 'Take 3% less damage', { resist: 0.03 }),
      always('Garden path', 'Heal 6 more after every wave', { sap: 6 }),
      on('Bramble patch', 'Every 4th dodge plants three snares that root whatever steps on them', 'onDash', { type: 'field', power: 9, radius: 18, life: 9, count: 3, snare: true, time: 1.6, self: true }, { every: 4 })]),

    // ---------- Aura Lance ----------
    narwhal: tree('Narwhal', 'Wave', [
      on('Cold water', 'Combos soak enemies for 4 s', 'onFinisherHit', { type: 'status', status: 'soaked', time: 4 }),
      always('Sea unicorn', 'Deal 18% more to soaked enemies', { vs_soaked: 0.18 }),
      always('Smooth swimmer', 'Thrusts cost 20% less stamina', { stamCost: 0.2 }),
      on('Blowhole', 'Dodging leaves a puddle that soaks', 'onDash', { type: 'puddle', life: 4 }),
      on('Breach', 'Combos bring something large up from below', 'onFinisher', { type: 'meteor', power: 17, radius: 40, count: 1, below: true })]),
    solarflare: tree('Solar Flare', 'Flame', [
      on('Warm front', 'Every 4th hit sets the enemy alight for 3 s', 'onHit', { type: 'status', status: 'burning', time: 3, power: 6 }, { every: 4 }),
      always('Sunburn', 'Deal 18% more to burning enemies', { vs_burning: 0.18 }),
      always('Long day', 'Thrusts reach 8% further', { reach: 0.08 }),
      on('Heatwave', 'Kills make you hit 20% harder for 3 s', 'onKill', { type: 'buff', buff: 'might', power: 0.2, time: 3 }),
      on('Corona', 'Hitting with the tip of a combo leaves the ground burning beneath the enemy', 'onTip', { type: 'field', power: 12, radius: 34, life: 3, status: 'burning', there: true })]),
    eclipsepoint: tree('Eclipse Point', 'Void', [
      always('First shadow', 'Deal 18% more to enemies above 80% health', { healthy: 0.18 }),
      on('Totality', 'Every 5th hit withers the enemy for 3 s', 'onHit', { type: 'status', status: 'withered', time: 3 }, { every: 5 }),
      always('Don’t look up', 'Deal 15% more from behind', { behind: 0.15 }),
      on('Ring of fire', 'Kills recharge your artefacts by 0.8 s', 'onKill', { type: 'cool', power: 0.8 }),
      on('Pierce the dark', 'Combos on enemies below half health send a dark crescent on through them', 'onFinisherHit', { type: 'crescent', power: 22 }, { targetLow: 0.5, wait: 0.3 })]),
    icicle: tree('Icicle', 'Frost', [
      on('Drip', 'Combos chill enemies for 3 s', 'onFinisherHit', { type: 'status', status: 'chilled', time: 3 }),
      always('Snap', 'Deal 18% more to chilled enemies', { vs_chilled: 0.18 }),
      always('Hung from the roof', 'Take 8% less damage', { taken: -0.08 }),
      on('Brittle', 'Kills throw out six ice shards', 'onKill', { type: 'shards', power: 8, count: 6 }),
      on('Ice spine', 'Combos raise a line of ice behind the enemy', 'onFinisherHit', { type: 'line', power: 12, steps: 5, gap: 20, radius: 18, status: 'chilled', time: 3 }, { wait: 0.4 })]),

    // ---------- Aura Boomerang ----------
    livewing: tree('Livewing', 'Thunder', [
      on('Static wing', 'Every 5th hit calls lightning', 'onHit', { type: 'strike', power: 14 }, { every: 5 }),
      always('Crackle', 'Lightning jumps to one more enemy', { chains: 1 }),
      always('Fast hands', 'Throw 10% faster', { swingSpeed: 0.1 }),
      on('Charged return', 'Kills refill 10 stamina', 'onKill', { type: 'stamina', power: 10 }),
      on('Arc welder', 'Every 3rd hit ties nearby enemies together with lightning for 4 s, so each feels half of what hurts the others', 'onHit', { type: 'link', time: 4 }, { every: 3 })]),
    sunwheel: tree('Sunwheel', 'Flame', [
      on('Catherine wheel', 'Every 3rd hit sets the enemy alight for 3 s', 'onHit', { type: 'status', status: 'burning', time: 3, power: 6 }, { every: 3 }),
      always('Tinder', 'Deal 18% more to burning enemies', { vs_burning: 0.18 }),
      always('Midsummer', 'Deal 10% more damage', { damage: 0.1 }),
      on('Afterburn', 'Kills explode', 'onKill', { type: 'boom', power: 11, radius: 32 }),
      on('Sunset', 'Every 3rd throw also fires six rays of sunlight', 'onShoot', { type: 'star', count: 6, power: 12, length: 90, width: 5, status: 'burning', time: 2, dot: 5 }, { every: 3 })]),
    sawtooth: tree('Sawtooth', 'Metal', [
      always('Serrated', '8% chance to deal double damage', { crit: 0.08 }),
      always('Weighted edge', 'Deal 12% more damage', { damage: 0.12 }),
      on('Sawdust', 'Every 6th hit stuns for 0.7 s', 'onHit', { type: 'stun', time: 0.7 }, { every: 6 }),
      always('Well balanced', 'Throws cost 20% less stamina', { stamCost: 0.2 }),
      always('Grindstone', 'Each hit in a row on the same enemy deals 9% more, up to 72%', { ramp: 0.09 })]),
    crescentmoon: tree('Crescent Moon', 'Void', [
      on('Waxing', 'Every 4th hit withers the enemy for 3 s', 'onHit', { type: 'status', status: 'withered', time: 3 }, { every: 4 }),
      always('Waning', 'Deal 18% more to withered enemies', { vs_withered: 0.18 }),
      on('Dark side', 'Kills give 8 mana', 'onKill', { type: 'mana', power: 8 }),
      always('High orbit', 'It flies 15% faster and further', { shotSpeed: 0.15 }),
      on('New moon', 'Kills open a small dark hole that drags the rest in', 'onKill', { type: 'well', power: 6, radius: 58, life: 1.4 }, { wait: 1.5 })]),

    // ---------- Aura Pulser ----------
    plasmaburn: tree('Plasma Burn', 'Flame', [
      on('Singe', 'Bursts set enemies alight for 3 s', 'onBoom', { type: 'status', status: 'burning', time: 3, power: 5 }),
      always('Overheat', 'Deal 15% more damage', { damage: 0.15 }),
      on('Vent', 'Kills make you 20% faster for 2 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.2, time: 2 }),
      always('Coolant', 'Charges refill 15% faster', { reload: 0.15 }),
      on('Meltdown', 'Your last charge leaves the ground burning wherever it bursts', 'onBoom', { type: 'field', power: 14, radius: 40, life: 4, status: 'burning', there: true }, { once: true, empty: true })]),
    solarwind: tree('Solar Wind', 'Gust', [
      always('Tailwind', 'Spheres fly 20% faster and further', { shotSpeed: 0.2 }),
      on('Blown away', 'Kills refill 12 stamina', 'onKill', { type: 'stamina', power: 12 }),
      always('Light trigger', 'Fire 12% faster', { swingSpeed: 0.12 }),
      always('Deep breath', 'Shots cost 20% less stamina', { stamCost: 0.2 }),
      on('Dust devil', 'Bursts let go a whirlwind that hunts enemies for 3 s. Ready every 2.5 s', 'onBoom', { type: 'field', power: 9, radius: 22, life: 3, hunt: 75, there: true }, { once: true, wait: 2.5 })]),
    ballstorm: tree('Ball Storm', 'Thunder', [
      on('Sparks', 'Bursts call lightning on the first enemy they catch', 'onBoom', { type: 'strike', power: 8 }, { once: true }),
      always('Conductor', 'Lightning jumps to one more enemy', { chains: 1 }),
      always('Capacitor', 'Carry one more charge', { ammo: 1 }),
      on('Discharge', 'Kills recharge your artefacts by 0.7 s', 'onKill', { type: 'cool', power: 0.7 }),
      on('Storm in a bottle', 'Bursts leave a small storm behind for 3 s. Ready every 2 s', 'onBoom', { type: 'stormThere', power: 9, life: 3, there: true }, { once: true, wait: 2 })]),
    bubblegun: tree('Bubble Gun', 'Wave', [
      on('Soapy', 'Bursts soak enemies for 4 s', 'onBoom', { type: 'status', status: 'soaked', time: 4 }),
      always('Slippery', 'Deal 18% more to soaked enemies', { vs_soaked: 0.18 }),
      always('Big wand', 'Bursts reach 12% further', { boomSize: 0.12 }),
      on('Bubble bath', 'Kills heal you a little', 'onKill', { type: 'heal', power: 3 }),
      on('Pop, pop, pop', 'Bursts split into three smaller ones. Ready every 1 s', 'onBoom', { type: 'split', count: 3, power: 9, radius: 28, gap: 30, there: true }, { once: true, wait: 1 })]),

    // ---------- Aura Dome ----------
    greenhouse: tree('Greenhouse', 'Nature', [
      always('Watered daily', 'Lasts 20% longer', { castTime: 0.2 }),
      on('Creepers', 'Casting tangles everything nearby for 2 s', 'onCast', { type: 'status', status: 'tangled', time: 2, radius: 90 }),
      always('Compost', 'Costs 15% less mana', { castCost: 0.15 }),
      always('Extension', 'Covers 12% more ground', { castRange: 0.12 }),
      on('Ripe tomatoes', 'Casting grows a warm patch that heals you while you stand in it for 6 s', 'onCast', { type: 'field', power: 0, radius: 60, life: 6, heal: 4, self: true })]),
    rosewindow: tree('Rose Window', 'Mind', [
      on('Coloured light', 'Casting gives 12 mana back', 'onCast', { type: 'mana', power: 12 }),
      always('Leaded', 'Lasts 15% longer', { castTime: 0.15 }),
      on('Quiet pews', 'Casting makes you hit 20% harder for 5 s', 'onCast', { type: 'buff', buff: 'might', power: 0.2, time: 5 }),
      always('Echoing', 'Recharges 12% faster', { castWait: 0.12 }),
      on('Stained glass', 'Casting fires twelve rays of light through the walls of the dome', 'onCast', { type: 'star', count: 12, power: 15, length: 130, width: 4 })]),
    bedrock: tree('Bedrock', 'Earth', [
      on('Foundations', 'Casting shakes the ground around you', 'onCast', { type: 'quake', power: 12, radius: 60 }),
      always('Dug in', 'Recharges 15% faster', { castWait: 0.15 }),
      on('Hard hat', 'Casting cuts damage taken by 25% for 4 s', 'onCast', { type: 'buff', buff: 'guard', power: 0.25, time: 4 }),
      always('Stone floor', 'Lasts 20% longer', { castTime: 0.2 }),
      on('Aftershocks', 'Four more quakes follow, one every second', 'onCast', { type: 'pulses', count: 4, gap: 1, power: 11, radius: 85, push: 110 })]),
    suntrap: tree('Suntrap', 'Flame', [
      on('South facing', 'Casting sets everything nearby alight for 3 s', 'onCast', { type: 'status', status: 'burning', time: 3, power: 6, radius: 90 }),
      always('Long afternoon', 'Costs 15% less mana', { castCost: 0.15 }),
      on('Basking', 'Casting heals you', 'onCast', { type: 'heal', power: 6 }),
      always('Deckchairs', 'Covers 15% more ground', { castRange: 0.15 }),
      on('Magnifying glass', 'Casting burns the ground under the nearest enemy for 6 s, and the fire follows enemies about', 'onCast', { type: 'field', power: 12, radius: 26, life: 6, status: 'burning', hunt: 55, foe: true })]),

    // ---------- Aura Healer ----------
    freshair: tree('Fresh Air', 'Gust', [
      always('Open window', 'Recharges 12% faster', { castWait: 0.12 }),
      on('Up you get', 'Casting refills 50 stamina', 'onCast', { type: 'stamina', power: 50 }),
      on('Out of bed', 'Casting makes you 30% faster for 5 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.3, time: 5 }),
      always('Airing cupboard', 'Recharges another 12% faster', { castWait: 0.12 }),
      on('Clear the air', 'Casting blows every enemy shot away and makes your whole team 25% faster for 6 s', 'onCast', { type: 'buff', buff: 'haste', power: 0.25, time: 6, all: true, clears: true })]),
    herbgarden: tree('Herb Garden', 'Nature', [
      on('Chamomile', 'Casting tangles everything near you for 3 s', 'onCast', { type: 'status', status: 'tangled', time: 3, radius: 90 }),
      always('Drying rack', 'Recharges 12% faster', { castWait: 0.12 }),
      on('Peppermint', 'Casting gives 20 mana back', 'onCast', { type: 'mana', power: 20 }),
      always('Green fingers', 'Recharges another 12% faster', { castWait: 0.12 }),
      on('Something in the tea', 'Casting brings a healing cloud that follows you for 8 s', 'onCast', { type: 'field', power: 0, radius: 44, life: 8, heal: 5, follow: true })]),
    chickensoup: tree('Chicken Soup', 'Flame', [
      on('Second helping', 'Casting heals you as well', 'onCast', { type: 'heal', power: 14 }),
      always('Slow cooker', 'Recharges 12% faster', { castWait: 0.12 }),
      on('Thick blanket', 'Casting cuts damage taken by 30% for 5 s', 'onCast', { type: 'buff', buff: 'guard', power: 0.3, time: 5 }),
      always('Family recipe', 'Recharges another 10% faster', { castWait: 0.1 }),
      on('Enough for everyone', 'Casting also heals everybody in your team', 'onCast', { type: 'heal', power: 18, all: true })]),
    shocktherapy: tree('Shock Therapy', 'Thunder', [
      on('Clear!', 'Casting stuns the nearest enemy for 2 s', 'onCast', { type: 'stun', time: 2 }),
      always('Charged paddles', 'Recharges 12% faster', { castWait: 0.12 }),
      on('Jolt', 'Casting makes you hit 25% harder for 5 s', 'onCast', { type: 'buff', buff: 'might', power: 0.25, time: 5 }),
      always('On standby', 'Recharges another 12% faster', { castWait: 0.12 }),
      on('It’s alive', 'Casting calls lightning on every enemy near you, twice', 'onCast', { type: 'pulses', count: 2, gap: 0.5, bolts: 20, radius: 140 })]),

    // ---------- Aura Circlet ----------
    brainstorm: tree('Brainstorm', 'Thunder', [
      always('Quick wits', 'Artefacts recharge 8% faster', { recharge: 0.08 }),
      on('Sudden thought', 'Casting anything calls lightning on the nearest enemy', 'onCast', { type: 'strike', power: 8 }),
      always('Whiteboard', '+10 maximum mana', { maxMana: 10 }),
      on('Bounce ideas', 'Kills recharge your artefacts by 0.5 s', 'onKill', { type: 'cool', power: 0.5 }),
      on('No bad ideas', 'Every 4th cast leaves a storm over you for 6 s', 'onCast', { type: 'storm', power: 10, life: 6 }, { every: 4 })]),
    daydream: tree('Daydream', 'Gust', [
      always('Miles away', 'Shots hurt you 12% less', { resistShots: 0.12 }),
      always('Wandering', 'Move 4% faster', { speed: 0.04 }),
      on('Lost in thought', 'Getting hurt gives 9 mana', 'onHurt', { type: 'mana', power: 9 }),
      always('Cloud watching', 'Mana refills 12% faster', { mana: 0.12 }),
      on('Snap out of it', 'Getting hurt turns every enemy shot near you back on its owner. Ready every 4 s', 'onHurt', { type: 'return', power: 16, radius: 120 }, { wait: 4 })]),
    thirdeye: tree('Third Eye', 'Void', [
      on('Wide open', 'Casting anything withers the nearest enemy for 3 s', 'onCast', { type: 'status', status: 'withered', time: 3 }),
      always('Saw it coming', 'Stay untouchable for 0.2 s longer after a blow', { safe: 0.2 }),
      always('Inner peace', '+12 maximum mana', { maxMana: 12 }),
      on('All seeing', 'Kills give 5 mana', 'onKill', { type: 'mana', power: 5 }),
      on('Stare', 'Casting anything fires a dark beam ahead of you. Ready every 1.5 s', 'onCast', { type: 'ray', power: 20, length: 170, width: 7, status: 'withered', time: 3 }, { wait: 1.5 })]),
    flowercrown: tree('Flower Crown', 'Nature', [
      always('Festival', 'Food heals 25% more', { food: 0.25 }),
      always('Fresh cut', 'Heal 0.3 health a second', { regen: 0.3 }),
      on('Pollen', 'Kills give 4 mana', 'onKill', { type: 'mana', power: 4 }),
      always('Pressed petals', '+10 maximum health', { health: 10 }),
      on('Bouquet', 'Eating heals your whole team as well', 'onFood', { type: 'heal', power: 14, all: true })]),

    // ---------- Aura Mantle ----------
    snowglobe: tree('Snow Globe', 'Frost', [
      on('Shaken', 'Getting hurt chills nearby enemies for 3 s', 'onHurt', { type: 'status', status: 'chilled', time: 3, radius: 75 }),
      always('Cosy inside', 'Take 3% less damage for each chilled enemy near you, up to 12%', { perChilled: 0.03 }),
      always('Thick glass', '+12 maximum health', { health: 12 }),
      on('Settling', 'Getting hurt gives you a barrier that absorbs 8 damage', 'onHurt', { type: 'barrier', power: 8, time: 6 }, { wait: 4 }),
      on('Blizzard season', 'Getting hurt starts a snowstorm that follows you for 5 s. Ready every 7 s', 'onHurt', { type: 'field', power: 6, radius: 52, life: 5, status: 'chilled', time: 2, follow: true }, { wait: 7 })]),
    patchwork: tree('Patchwork', 'Nature', [
      always('Scraps', '+10 maximum health', { health: 10 }),
      always('Good stitching', 'Heal 0.4 health a second', { regen: 0.4 }),
      on('Hand me down', 'Kills heal you a little', 'onKill', { type: 'heal', power: 2 }),
      always('Darned again', 'Heal 8 more after every wave', { sap: 8 }),
      on('Shared blanket', 'Every 5th kill heals your whole team', 'onKill', { type: 'heal', power: 7, all: true }, { every: 5 })]),
    pillowfort: tree('Pillow Fort', 'Earth', [
      always('Extra cushions', 'Blows knock you back 40% less', { steady: 0.4 }),
      always('Snack drawer', 'Food heals 20% more', { food: 0.2 }),
      always('Load bearing', 'Take 4% less damage', { resist: 0.04 }),
      on('Pillow fight', 'Getting hurt throws nearby enemies back', 'onHurt', { type: 'nova', power: 6, radius: 60, push: 320 }, { wait: 3 }),
      on('Password?', 'Every 3rd blow you take gives your whole team a barrier that absorbs 16 damage', 'onHurt', { type: 'barrier', power: 16, time: 8, all: true }, { every: 3 })]),
    nightlight: tree('Night Light', 'Void', [
      always('Nothing under the bed', 'Take 12% less damage below half health', { resistLow: 0.12 }),
      on('Glow worms', 'Getting hurt gives 8 mana', 'onHurt', { type: 'mana', power: 8 }),
      always('Tucked in', 'Stay untouchable for 0.2 s longer after a blow', { safe: 0.2 }),
      always('Warm milk', '+10 maximum mana', { maxMana: 10 }),
      on('Monster repellent', 'Below half health, getting hurt frightens everything away from you and withers it', 'onHurt', { type: 'nova', power: 10, radius: 110, push: 420, status: 'withered', time: 4 }, { low: true, wait: 5 })]),

    // ---------- Aura Greaves ----------
    moonwalk: tree('Moonwalk', 'Earth', [
      always('Low gravity', 'Dodges carry you 15% further', { dashFar: 0.15 }),
      always('Moon boots', 'Blows knock you back 40% less', { steady: 0.4 }),
      on('One small step', 'Dodging refills 4 stamina', 'onDash', { type: 'stamina', power: 4 }),
      always('Space suit', '+10 maximum health', { health: 10 }),
      on('Giant leap', 'Every 4th dodge brings a boulder down where you land', 'onDash', { type: 'pulses', count: 1, gap: 0.35, power: 26, radius: 62, push: 220 }, { every: 4 })]),
    jumpstart: tree('Jump Start', 'Thunder', [
      on('Cables', 'Dodging recharges your artefacts by 0.3 s', 'onDash', { type: 'cool', power: 0.3 }),
      always('Full battery', '+15 maximum stamina', { maxStamina: 15 }),
      always('Idle engine', 'Stamina refills 12% faster', { stamina: 0.12 }),
      on('Backfire', 'Getting hurt refills 16 stamina', 'onHurt', { type: 'stamina', power: 16 }),
      on('Ignition', 'Every 3rd dodge calls lightning on everything near you', 'onDash', { type: 'strikeAll', power: 11, radius: 90 }, { every: 3 })]),
    quickstep: tree('Quickstep', 'Venom', [
      always('Lead foot', 'Dodge again 12% sooner', { dashWait: 0.12 }),
      on('Toe tap', 'Dodging poisons enemies you pass', 'onDash', { type: 'status', status: 'poisoned', time: 3, power: 5, radius: 42 }),
      always('In time', 'Dodges cost 12% less stamina', { dodge: 0.12 }),
      on('Change partners', 'Kills make you 15% faster for 2 s', 'onKill', { type: 'buff', buff: 'haste', power: 0.15, time: 2 }),
      on('Dance floor', 'Every 3rd dodge leaves a pool of venom that drifts after enemies', 'onDash', { type: 'field', power: 6, radius: 30, life: 5, status: 'poisoned', hunt: 45, self: true }, { every: 3 })]),
    highkick: tree('High Kick', 'Gust', [
      always('Stretching', 'Move 4% faster', { speed: 0.04 }),
      on('Follow through', 'Dodging pushes back whatever is beside you', 'onDash', { type: 'nova', power: 5, radius: 42, push: 220 }, { wait: 1 }),
      always('Core strength', 'Stamina refills 12% faster', { stamina: 0.12 }),
      on('Crowd pleaser', 'Kills refill 8 stamina', 'onKill', { type: 'stamina', power: 8 }),
      on('Roundhouse', 'Dodging makes your hits 30% harder for 1.2 s', 'onDash', { type: 'buff', buff: 'might', power: 0.3, time: 1.2 }, { wait: 2 })]),

    // ---------- Aura Striders ----------
    comettrail: tree('Comet Trail', 'Plasma', [
      on('Ice and dust', 'Dodging gives 2 mana', 'onDash', { type: 'mana', power: 2 }),
      always('Escape speed', 'Move 4% faster', { speed: 0.04 }),
      always('Long orbit', 'Artefacts recharge 7% faster', { recharge: 0.07 }),
      on('Bright tail', 'Dodging makes you 12% faster for 1.5 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.12, time: 1.5 }),
      on('Once in a lifetime', 'Every 5th dodge brings a comet down on the nearest enemy', 'onDash', { type: 'meteor', power: 44, radius: 58, count: 1 }, { every: 5 })]),
    iceskates: tree('Ice Skates', 'Frost', [
      always('Figure of eight', 'Dodge again 10% sooner', { dashWait: 0.1 }),
      on('Spray', 'Dodging chills enemies you pass', 'onDash', { type: 'status', status: 'chilled', time: 2.5, radius: 45 }),
      always('Glide', 'Dodges carry you 15% further', { dashFar: 0.15 }),
      always('Warm socks', 'Nothing can slow you', { slowproof: 1 }),
      always('Sharp blades', 'Dodging through enemies cuts them', { dashcut: 20 })]),
    hopscotch: tree('Hopscotch', 'Void', [
      always('Chalk', 'Dodges cost 12% less stamina', { dodge: 0.12 }),
      always('Skip a square', 'Stay untouchable for 0.08 s after a dodge', { dashSafe: 0.08 }),
      on('Double jump', 'Kills refill 8 stamina', 'onKill', { type: 'stamina', power: 8 }),
      always('Playground legs', 'Move 4% faster', { speed: 0.04 }),
      on('Don’t step on the line', 'Every 4th dodge leaves a dark hole behind that drags enemies in', 'onDash', { type: 'well', power: 6, radius: 70, life: 1.6 }, { every: 4 })]),
    daisychain: tree('Daisy Chain', 'Nature', [
      always('Barefoot', 'Heal 0.3 health a second', { regen: 0.3 }),
      always('Picked fresh', 'Leaves come to you from twice as far', { magnet: 1 }),
      on('Trampled', 'Dodging leaves moss that slows enemies', 'onDash', { type: 'moss', power: 2, radius: 24, life: 3 }, { wait: 1.5 }),
      always('Lie in the grass', 'Moss you stand on heals 2 health a second', { mossRest: 2 }),
      on('Loves me, loves me not', 'Every 4th dodge heals your whole team a little', 'onDash', { type: 'heal', power: 4, all: true }, { every: 4 })]),

    // ---------- The Aura trees ----------
    // One for each Aura item: four boosts that help with anything, then something nothing else can do.
    radiance: tree('Radiance', 'Aura', [
      always('Bright edge', 'Deal 10% more damage', { damage: 0.1 }),
      always('Quick light', 'Thrust 8% faster', { swingSpeed: 0.08 }),
      always('Sharp light', '8% chance to deal double damage', { crit: 0.08 }),
      always('Long light', 'Thrusts reach 8% further', { reach: 0.08 }),
      on('Morning star', 'Combos burst into a star of six beams', 'onFinisher', { type: 'star', count: 6, power: 13, length: 105, width: 5 })]),
    fullcircle: tree('Full Circle', 'Aura', [
      always('Bright rim', 'Deal 10% more damage', { damage: 0.1 }),
      always('Snappy', 'Throw 10% faster', { swingSpeed: 0.1 }),
      always('Follows through', 'It flies 12% faster and further', { shotSpeed: 0.12 }),
      always('Clean cut', '8% chance to deal double damage', { crit: 0.08 }),
      on('What goes around', 'Every other throw sends a second one out behind you', 'onShoot', { type: 'behind' }, { every: 2 })]),
    brightcore: tree('Bright Core', 'Aura', [
      always('Clean power', 'Deal 10% more damage', { damage: 0.1 }),
      always('Wide beam', 'Bursts reach 10% further', { boomSize: 0.1 }),
      always('Fast cells', 'Charges refill 15% faster', { reload: 0.15 }),
      always('Reserve tank', 'Carry one more charge', { ammo: 1 }),
      on('Little sun', 'Every 6th shot leaves a sun where you stand, which fires at enemies for 5 s', 'onShoot', { type: 'turret', flower: true, power: 9, life: 5 }, { every: 6 })]),
    safehaven: tree('Safe Haven', 'Aura', [
      always('Light work', 'Costs 10% less mana', { castCost: 0.1 }),
      always('Quick return', 'Recharges 10% faster', { castWait: 0.1 }),
      always('Stay a while', 'Lasts 15% longer', { castTime: 0.15 }),
      always('Room for more', 'Covers 10% more ground', { castRange: 0.1 }),
      always('Home advantage', 'Everyone inside the dome takes 25% less damage', { haven: 0.25 })]),
    brightside: tree('Bright Side', 'Aura', [
      always('Good morning', 'Recharges 8% faster', { castWait: 0.08 }),
      on('Glass half full', 'Casting gives 15 mana back', 'onCast', { type: 'mana', power: 15 }),
      on('Spring in your step', 'Casting refills 30 stamina', 'onCast', { type: 'stamina', power: 30 }),
      always('Better every day', 'Recharges another 10% faster', { castWait: 0.1 }),
      on('Everybody up', 'Casting puts every fallen friend back on their feet. On your own, it recharges your other artefacts by 10 s instead', 'onCast', { type: 'raise', cool: 10 })]),
    brightmind: tree('Bright Mind', 'Aura', [
      always('Awake', '+10 maximum mana', { maxMana: 10 }),
      always('Focused', 'Mana refills 10% faster', { mana: 0.1 }),
      always('Prepared', 'Artefacts recharge 6% faster', { recharge: 0.06 }),
      always('Well rested', '+8 maximum health', { health: 8 }),
      always('On the house', 'Every 4th cast costs no mana', { freeCast: 4 })]),
    openarms: tree('Open Arms', 'Aura', [
      always('Big heart', '+10 maximum health', { health: 10 }),
      always('Thick skin', 'Take 3% less damage', { resist: 0.03 }),
      always('Warm inside', 'Heal 0.3 health a second', { regen: 0.3 }),
      always('Steady now', 'Blows knock you back 25% less', { steady: 0.25 }),
      always('Got your back', 'Everyone in your team takes 8% less damage, you too', { shelter: 0.08 })]),
    secondnature: tree('Second Nature', 'Aura', [
      always('Easy breathing', 'Stamina refills 10% faster', { stamina: 0.1 }),
      always('Deep tank', '+10 maximum stamina', { maxStamina: 10 }),
      always('Smooth moves', 'Dodges cost 8% less stamina', { dodge: 0.08 }),
      always('Toned', '+8 maximum health', { health: 8 }),
      always('Perfect timing', 'Dodging right through an attack fills your stamina and makes you hit 40% harder for 3 s', { nearMiss: 0.4 })]),
    goodvibes: tree('Good Vibes', 'Aura', [
      always('Upbeat', 'Move 3% faster', { speed: 0.03 }),
      always('Bouncy', 'Dodge again 8% sooner', { dashWait: 0.08 }),
      always('Springy', 'Dodges carry you 10% further', { dashFar: 0.1 }),
      always('Feeling good', '+8 maximum health', { health: 8 }),
      on('Pass it on', 'Every 3rd dodge makes your whole team 20% faster for 3 s', 'onDash', { type: 'buff', buff: 'haste', power: 0.2, time: 3, all: true }, { every: 3 })])
  });
}
