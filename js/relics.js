// The newer artefacts and their trees, and the thirteenth element, Life, which is all about healing. Loads after groves.js.
// Most upgrades here are written as numbers only. Grow turns them into words, so the text can never disagree with what happens.
globalThis.Grow = (() => {
  const pct = v => `${+(Math.abs(v) * 100).toFixed(1)}%`, times = n => ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][n] || n;
  const PASSIVE = {
    castCost: v => `Costs ${pct(v)} less mana`, castWait: v => `Recharges ${pct(v)} faster`, castPower: v => `Deals ${pct(v)} more damage`, castTime: v => `Lasts ${pct(v)} longer`, castRange: v => `Covers ${pct(v)} more ground`,
    boomSize: v => `Blasts reach ${pct(v)} further`, count: v => `Throw ${times(v)} more`, hits: v => `It takes ${times(v)} more hits to break`, ambush: v => `You hit another ${pct(v)} harder from cover`,
    damage: v => `Deal ${pct(v)} more damage`, crit: v => `${pct(v)} chance to deal double damage`, reach: v => `Swings reach ${pct(v)} further`, swingSpeed: v => `Attack ${pct(v)} faster`, stamCost: v => `Attacks cost ${pct(v)} less stamina`,
    leech: v => `Heal for ${pct(v)} of the damage you deal`, lowHealth: v => `Deal ${pct(v)} more while you’re below half health`, behind: v => `Deal ${pct(v)} more from behind`, crowd: v => `Deal ${pct(v)} more for each enemy near you, up to ${pct(v * 4)}`,
    ramp: v => `Each hit in a row on the same enemy deals ${pct(v)} more, up to ${pct(v * 8)}`, healthy: v => `Deal ${pct(v)} more to enemies above 80% health`, execute: v => `Hits finish off enemies below ${pct(v)} health`,
    ammo: v => `Carry ${times(v)} more`, luck: v => `Your reels win ${pct(v)} more often`, sixes: v => `${pct(v)} of your dice turn into sixes`, loaded: v => `Your dice never roll below ${times(v + 1)}`, reload: v => `Refills ${pct(v)} faster`, shotSpeed: v => `Shots fly ${pct(v)} faster`, vs_monarch: v => `Deal ${pct(v)} more to monarchs and bosses`, defy: v => `A blow that would fell you leaves you standing, once every ${v} s`,
    maxMana: v => `+${v} maximum mana`, mana: v => `Mana refills ${pct(v)} faster`, maxStamina: v => `+${v} maximum stamina`, stamina: v => `Stamina refills ${pct(v)} faster`, health: v => `+${v} maximum health`, regen: v => `Heal ${v} health a second`,
    thrift: v => `Artefacts and pets cost ${pct(v)} less mana`, recharge: v => `Artefacts recharge ${pct(v)} faster`, resist: v => `Take ${pct(v)} less damage`, speed: v => `Move ${pct(v)} faster`, dodge: v => `Dodges cost ${pct(v)} less stamina`,
    dashWait: v => `Dodge again ${pct(v)} sooner`, dashFar: v => `Dodges carry you ${pct(v)} further`, dashSafe: v => `Stay untouchable for ${v} s after a dodge`, steady: v => `Blows knock you back ${pct(v)} less`, slowproof: () => 'Nothing can slow you',
    clear: () => 'Fire, poison and slowness wear off twice as fast', shelter: v => `Everyone in your team takes ${pct(v)} less damage, you too`, tailwind: v => `Everyone in your team moves ${pct(v)} faster, you too`, freeCast: v => `Every ${v}th cast costs no mana`,
    food: v => `Food heals ${pct(v)} more`, stillHeal: v => `Heal ${v} health a second while you stand still`, regenLow: () => 'All healing over time is doubled below half health', fireproof: () => 'Fire can’t hurt you', nearMiss: v => `Dodging right through an attack fills your stamina and makes you hit ${pct(v)} harder for 3 s`,
    manaShield: v => `${pct(v)} of every blow is paid for with mana instead`, twice: () => 'You can dodge a second time straight after the first', magnet: v => `Leaves drift to you from ${pct(v)} further away`
  };
  for (const s of ['burning', 'poisoned', 'chilled', 'soaked', 'tangled', 'withered', 'stunned']) PASSIVE[`vs_${s}`] = v => `Deal ${pct(v)} more to ${s} enemies`;
  // Who is doing it, one at a time and in general. The first kind takes a verb with an s.
  const WHEN = {
    cast: ['onCast', 'Casting', 'cast', 1], kill: ['onKill', 'Kills', 'kill'], helped: ['onKill', 'Kills while it lasts', 'kill while it lasts'], hit: ['onHit', 'Hits', 'hit'], combo: ['onFinisher', 'Combos', 'combo'], comboHit: ['onFinisherHit', 'Combos', 'combo'],
    shoot: ['onShoot', 'Shots', 'shot'], blast: ['onBoom', 'Blasts', 'blast'], hurt: ['onHurt', 'Getting hurt', 'blow you take', 1], dodge: ['onDash', 'Dodging', 'dodge', 1], eat: ['onFood', 'Eating', 'meal', 1]
  };
  const th = n => `${n}${n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
  // What an effect does, in words. Capitals stand for verbs that change with who does them.
  const who = f => f.all ? 'your whole team' : 'you';
  const SAY = {
    heal: f => `HEAL ${who(f)}${f.power < 7 ? ' a little' : ''}`, mana: f => `GIVE ${who(f)} ${f.power} mana`, stamina: f => `GIVE ${who(f)} ${f.power} stamina`, barrier: f => `GIVE ${who(f)} a barrier that absorbs ${f.power} damage`, cool: f => `RECHARGE your artefacts by ${f.power} s`,
    buff: f => ({ haste: `MAKE ${who(f)} ${pct(f.power)} faster for ${f.time} s`, might: `MAKE ${who(f)} hit ${pct(f.power)} harder for ${f.time} s`, guard: `CUT the damage ${f.all ? 'your whole team takes' : 'you take'} by ${pct(f.power)} for ${f.time} s` })[f.buff],
    strike: () => 'CALL lightning on the nearest enemy', nova: f => f.stun ? `STUN everything around you for ${f.stun} s` : f.push > 200 ? 'THROW back everything around you' : 'BURST out at everything around you',
    status: f => `${{ burning: 'SET', poisoned: 'POISON', chilled: 'CHILL', soaked: 'SOAK', withered: 'WITHER' }[f.status]} ${f.radius ? 'everything nearby' : 'the enemy'}${f.status === 'burning' ? ' alight' : ''} for ${f.time} s`,
    stun: f => `STUN the enemy for ${f.time} s`, safe: f => `MAKE ${who(f)} untouchable for ${f.time} s`, shards: f => `THROW out ${times(f.count)} splinters`, orbit: f => `SET ${times(f.count)} blades circling you for ${f.life} s`, spirits: f => `SEND out ${f.count > 1 ? `${times(f.count)} spirits that hunt` : 'a spirit that hunts'} for you`,
    tide: f => `SEND a wave out ${f.count > 1 ? 'on every side' : 'ahead of you'}`, quake: () => 'SHAKE the ground around you', ray: () => 'FIRE a beam ahead of you', fuse: f => `PLANT a spark in the enemy, which goes off ${f.time} s later`, meteor: f => `DROP ${f.count > 1 ? `${times(f.count)} rocks` : 'a rock'} from the sky`
  };
  const VERBS = { HEAL: 'heal', GIVE: 'give', RECHARGE: 'recharge', MAKE: 'make', CUT: 'cut', CALL: 'call', STUN: 'stun', THROW: 'throw', BURST: 'burst', SET: 'set', POISON: 'poison', CHILL: 'chill', SOAK: 'soak', WITHER: 'wither', SEND: 'send', SHAKE: 'shake', FIRE: 'fire', PLANT: 'plant', DROP: 'drop' };
  const conj = (text, one) => text.replace(/^[A-Z]+/, v => { const w = VERBS[v]; return one ? w + (/(s|sh|ch)$/.test(w) ? 'es' : 's') : w; });
  // Building blocks for upgrades
  const P = (key, value, text) => ({ trigger: 'passive', effect: { [key]: value }, text: text || PASSIVE[key](value) });
  function W(when, effect, condition, text) {
    const [trigger, all, one, single] = WHEN[when], c = condition;
    if (typeof c === 'string') return { trigger, effect, text: c };
    const words = text || `${c?.every ? `Every ${th(c.every)} ${one}` : all} ${conj(SAY[effect.type](effect), c?.every || single)}`;
    return { trigger, effect, text: c?.wait && !/Ready every/.test(words) ? `${words}. Ready every ${c.wait} s` : words, ...(c && { condition: c }) };
  }
  // Effects that come up again and again
  const fx = {
    heal: (power, all) => ({ type: 'heal', power, ...(all && { all }) }), mana: (power, all) => ({ type: 'mana', power, ...(all && { all }) }), stamina: (power, all) => ({ type: 'stamina', power, ...(all && { all }) }),
    haste: (power, time, all) => ({ type: 'buff', buff: 'haste', power, time, ...(all && { all }) }), might: (power, time, all) => ({ type: 'buff', buff: 'might', power, time, ...(all && { all }) }), guard: (power, time, all) => ({ type: 'buff', buff: 'guard', power, time, ...(all && { all }) }),
    barrier: (power, all) => ({ type: 'barrier', power, time: 8, ...(all && { all }) }), cool: power => ({ type: 'cool', power }), nova: (power, radius, push) => ({ type: 'nova', power, radius, push }), dazzle: (stun, radius) => ({ type: 'nova', power: 5, radius, stun }),
    burn: (time, power, radius) => ({ type: 'status', status: 'burning', time, power, ...(radius && { radius }) }), status: (status, time, radius, power) => ({ type: 'status', status, time, ...(radius && { radius }), ...(power && { power }) }),
    strike: power => ({ type: 'strike', power }), shards: (power, count) => ({ type: 'shards', power, count }), orbit: (power, count, life) => ({ type: 'orbit', power, count, life }), spirits: (power, count, hits) => ({ type: 'spirits', power, count, hits }), quake: (power, radius) => ({ type: 'quake', power, radius }),
    tide: (power, count, push = 160) => ({ type: 'tide', power, count, push }), ray: (power, length, width) => ({ type: 'ray', power, length, width }), fuse: (power, radius, time) => ({ type: 'fuse', power, radius, time }), stun: time => ({ type: 'stun', time }), safe: (time, all) => ({ type: 'safe', time, ...(all && { all }) }), meteor: (power, radius, count) => ({ type: 'meteor', power, radius, count })
  };
  // A tree is a name, an element and pairs of an upgrade's name and what it does.
  const tree = (name, element, ...ups) => ({ name, element, ethereal: '', ups: ups.map(([title, up]) => ({ name: title, element, ...up })) });
  const branch = (about, element, ...steps) => ({ about, steps: steps.map(([title, up], i) => ({ at: i + 2, name: title, element, ...up })) });
  return { PASSIVE, P, W, fx, tree, branch };
})();
{
  const { P, W, fx, tree } = Grow;
  const relic = (name, text, more) => ({ name, cls: 'artefact', text, ...more });
  Object.assign(DATA.types, {
    comet: relic('comet orb', 'Sends out a giant, slow fireball that grinds over everything in its way and sets it alight, then goes off with an enormous bang', { mana: 55, wait: 9, power: 95, radius: 92, range: 230, speed: 72, size: 2.6, grind: 0.22, trees: ['wildfire', 'sunstone', 'magmaheart', 'bluestar', 'backdraught', 'phoenixegg'], quirks: ['resonant', 'volatile', 'brimming'], ethereal: 'Second Sun' }),
    starmap: relic('star map', 'Ten stars fall on the enemies around you, one after another', { mana: 50, wait: 9, power: 15, radius: 28, range: 175, stars: 10, trees: ['shootingstar', 'northstar', 'moonfall', 'whirlpool', 'nightsky', 'wishlist'], quirks: ['resonant', 'quickened', 'volatile'], ethereal: 'Falling Heavens' }),
    hourglass: relic('hourglass', 'Slows time around one spot. Enemies and their shots crawl through it for 5 s, and you don’t', { mana: 40, wait: 11, time: 5, range: 74, trees: ['quicksand', 'frozenhour', 'borrowedtime', 'rustedhour', 'slowtide', 'secondchance'], quirks: ['quickened', 'brimming', 'wintering'], ethereal: 'Endless Minute' }),
    smoke: relic('smoke bomb', 'Fills the air with smoke for 5 s. Mobs lose sight of you inside it, and you hit 30% harder', { mana: 30, wait: 10, time: 5, range: 58, trees: ['blackout', 'pepperbomb', 'foghorn', 'catburglar', 'deepfog', 'smokesignal'], quirks: ['lightstep', 'quickened', 'trickster'], ethereal: 'Midnight Curtain' }),
    cards: relic('razor cards', 'Throws a fan of seven sharp cards. They deal double from behind', { mana: 20, wait: 2.4, power: 9, range: 165, count: 7, trees: ['fullhouse', 'hotstreak', 'acehigh', 'wildcard', 'sleightofhand', 'coldhand'], quirks: ['trickster', 'resonant', 'longsight'], ethereal: 'Royal Flush' }),
    decoy: relic('paper decoy', 'Leaves a paper copy of you for 6 s. Mobs go for it instead, and it bursts when it’s torn up. Bosses aren’t fooled', { mana: 30, wait: 9, time: 6, power: 22, radius: 52, hits: 4, trees: ['doublebluff', 'papertiger', 'jackinthebox', 'papercrane', 'inkblot', 'scarecrow'], quirks: ['lightstep', 'quickened', 'volatile'], ethereal: 'Perfect Copy' }),
    spring: relic('life spring', 'A spring of warm light that heals everyone standing in it for 3 health a second. Lasts 8 s', { mana: 45, wait: 15, time: 8, range: 46, mend: 3, trees: ['firstaid', 'hotspring', 'wishingwell', 'springtime', 'coolwater', 'holyground'], quirks: ['oxhearted', 'brimming', 'quickened'], ethereal: 'Fountain of Youth' }),
    chalice: relic('ruby chalice', 'For 6 s, everyone in your team heals for 5% of the damage they deal', { mana: 35, wait: 14, time: 6, thirst: 0.05, trees: ['toast', 'bloodmoon', 'hotchocolate', 'nightcap', 'sharedcup', 'lastdrop'], quirks: ['oxhearted', 'quickened', 'kingbreaker'], ethereal: 'Endless Feast' })
  });

  Object.assign(DATA.trees, {
    // ---------- Comet orb ----------
    wildfire: tree('Wildfire', 'Flame',
      ['Dry kindling', P('castPower', 0.12)], ['Feed the flames', W('kill', fx.mana(8))], ['Spread the word', P('boomSize', 0.15)], ['Warm hands', P('castWait', 0.12)],
      ['Forest fire', W('blast', { type: 'field', power: 9, radius: 48, life: 4, status: 'burning', there: true }, { once: true }, 'The blast leaves the ground burning for 4 s')]),
    sunstone: tree('Sunstone', 'Earth',
      ['Weighty', P('castPower', 0.15)], ['Solid core', P('boomSize', 0.12)], ['Thud', W('blast', fx.stun(0.7), { once: true }, 'The blast stuns the first enemy it catches for 0.7 s')], ['Pocket size', P('castCost', 0.15)],
      ['Rockslide', W('blast', { type: 'split', count: 4, power: 14, radius: 32, gap: 40, there: true }, { once: true }, 'The blast breaks into four smaller ones')]),
    magmaheart: tree('Magma Heart', 'Plasma',
      ['Overheat', P('castPower', 0.12)], ['Heat haze', W('cast', fx.haste(0.2, 3))], ['Vent', W('kill', fx.cool(0.6))], ['Slow burn', P('castCost', 0.12)],
      ['Afterburner', W('cast', { type: 'encore', wait: 0.5 }, 'A second fireball follows half a second behind the first')]),
    bluestar: tree('Blue Star', 'Frost',
      ['Cold fire', W('blast', fx.status('chilled', 3))], ['Clear night', P('castWait', 0.12)], ['Thin ice', W('kill', fx.shards(8, 6))], ['Star chart', P('boomSize', 0.12)],
      ['Absolute zero', W('blast', { type: 'nova', power: 12, radius: 95, stun: 1.3, there: true }, { once: true }, 'The blast freezes everything around it for 1.3 s')]),
    backdraught: tree('Backdraught', 'Gust',
      ['Deep breath', P('castCost', 0.15)], ['Bellows', P('castPower', 0.1)], ['Ride the blast', W('cast', fx.stamina(25))], ['Draw', P('castWait', 0.12)],
      ['Vacuum', W('blast', { type: 'after', wait: 0.35, power: 24, radius: 100, push: -280, there: true }, { once: true }, 'The blast sucks everything nearby back into the middle')]),
    phoenixegg: tree('Phoenix Egg', 'Life',
      ['Cosy', W('cast', fx.heal(4))], ['Hatching', P('castPower', 0.1)], ['Fresh feathers', W('kill', fx.heal(3))], ['Nesting', P('castWait', 0.12)],
      ['Rise again', W('blast', fx.heal(5, true), { once: true }, 'The blast heals your whole team a little')]),

    // ---------- Star map ----------
    shootingstar: tree('Shooting Star', 'Flame',
      ['Bright tail', P('castPower', 0.12)], ['Hot landing', W('blast', fx.burn(3, 6))], ['Look up', P('castWait', 0.12)], ['Wide sky', P('castRange', 0.15)],
      ['Meteor storm', P('count', 5, 'Five more stars fall')]),
    northstar: tree('North Star', 'Mind',
      ['Bearings', P('castCost', 0.15)], ['Guiding light', W('cast', fx.haste(0.15, 4))], ['True north', P('castWait', 0.12)], ['Stargazer', W('kill', fx.mana(7))],
      ['Constellation', W('cast', { type: 'link', time: 6 }, 'Casting ties nearby enemies together for 6 s, so each feels half of what hurts the others')]),
    moonfall: tree('Moonfall', 'Void',
      ['Dark side', P('castPower', 0.12)], ['Gravity', P('boomSize', 0.15)], ['New moon', P('castCost', 0.12)], ['Tidal pull', W('kill', fx.cool(0.8))],
      ['The big one', W('cast', { type: 'after', wait: 2.6, power: 40, radius: 90, push: 200, stun: 0.8, foe: true }, 'The moon itself comes down 2.6 s later')]),
    whirlpool: tree('Whirlpool', 'Wave',
      ['Splashdown', W('blast', fx.status('soaked', 3))], ['Ripples', P('boomSize', 0.15)], ['High tide', P('castPower', 0.1)], ['Reflection', P('castWait', 0.1)],
      ['Undertow', W('cast', { type: 'well', power: 7, radius: 85, life: 2.5, foe: true }, 'Casting opens a whirlpool that holds enemies under the stars for 2.5 s')]),
    nightsky: tree('Night Sky', 'Thunder',
      ['Static sky', P('castPower', 0.1)], ['Storm front', P('castRange', 0.15)], ['Conductor', W('kill', fx.strike(14))], ['Quick clouds', P('castWait', 0.12)],
      ['Thunderhead', W('cast', { type: 'stormThere', power: 13, life: 6, foe: true }, 'Casting leaves a storm over the enemy for 6 s')]),
    wishlist: tree('Wish List', 'Life',
      ['Small wish', W('cast', fx.heal(3, true))], ['Big wish', W('cast', fx.mana(12))], ['Fingers crossed', P('castWait', 0.12)], ['Lucky star', W('kill', fx.stamina(8))],
      ['Granted', W('cast', { type: 'field', heal: 5, power: 0, radius: 60, life: 5, self: true }, 'Casting lights a circle under you that heals 5 health a second for 5 s')]),

    // ---------- Hourglass ----------
    quicksand: tree('Quicksand', 'Earth',
      ['Fine grains', P('castTime', 0.15)], ['Dunes', P('castRange', 0.12)], ['Heavy sand', W('cast', fx.status('tangled', 3, 80), 'Casting tangles everything nearby for 3 s')], ['Sift', P('castCost', 0.15)],
      ['Sinkhole', W('cast', { type: 'pulses', count: 5, gap: 1, power: 9, radius: 80, push: -140, fixed: true }, 'The sand swallows, dragging enemies in five times')]),
    frozenhour: tree('Frozen Hour', 'Frost',
      ['Frosted glass', P('castTime', 0.12)], ['Cold minute', W('cast', fx.status('chilled', 4, 90))], ['Early frost', P('castWait', 0.12)], ['Snow day', W('helped', fx.barrier(8))],
      ['Stop the clock', W('cast', fx.dazzle(1.8, 100), 'Casting freezes everything around you for 1.8 s')]),
    borrowedtime: tree('Borrowed Time', 'Gust',
      ['Head start', W('cast', fx.haste(0.2, 5))], ['Short cut', P('castCost', 0.12)], ['Time to spare', P('castTime', 0.12)], ['Spare minute', P('castWait', 0.12)],
      ['Overtime', W('cast', fx.cool(5), 'Casting recharges your other artefacts by 5 s')]),
    rustedhour: tree('Rusted Hour', 'Metal',
      ['Worn cogs', W('cast', fx.status('withered', 5, 90))], ['Grind', P('castTime', 0.12)], ['Oil can', P('castWait', 0.12)], ['Loose spring', P('castRange', 0.12)],
      ['Falling to bits', W('helped', fx.shards(12, 8))]),
    slowtide: tree('Slow Tide', 'Wave',
      ['Ebb', P('castCost', 0.15)], ['Flow', P('castTime', 0.12)], ['Deep pockets', W('helped', fx.mana(6))], ['Low water', P('castRange', 0.12)],
      ['Turn of the tide', W('cast', { type: 'after', wait: 4, power: 26, radius: 110, push: 300 }, 'A wall of water bursts out 4 s after you cast')]),
    secondchance: tree('Second Chance', 'Life',
      ['Breather', W('cast', fx.heal(5))], ['No rush', P('castTime', 0.12)], ['Good timing', W('helped', fx.heal(3))], ['Rewind', P('castWait', 0.12)],
      ['Turn it back', W('cast', { type: 'pulses', count: 4, gap: 1, power: 4, radius: 60, push: 120, mend: 5 }, 'Time runs backwards for you, healing 5 health a second for 4 s')]),

    // ---------- Smoke bomb ----------
    blackout: tree('Blackout', 'Void',
      ['Lights off', P('ambush', 0.1)], ['Pitch dark', P('castTime', 0.15)], ['Quiet exit', W('helped', fx.haste(0.2, 3))], ['Snuffed out', P('castWait', 0.12)],
      ['Vanishing act', W('cast', { type: 'veil', time: 1.5, power: 0.4 }, 'Casting makes you untouchable for 1.5 s')]),
    pepperbomb: tree('Pepper Bomb', 'Flame',
      ['Sneeze', W('cast', fx.dazzle(0.6, 70))], ['Extra hot', P('ambush', 0.08)], ['Refill', P('castCost', 0.15)], ['Watering eyes', P('castTime', 0.12)],
      ['Catch a spark', W('cast', { type: 'after', wait: 2, power: 30, radius: 72, push: 160, status: 'burning', time: 3, dot: 7 }, 'The smoke catches fire and goes up 2 s later')]),
    foghorn: tree('Foghorn', 'Wave',
      ['Damp', W('cast', fx.status('soaked', 4, 80))], ['Rolling in', P('castRange', 0.15)], ['Sea legs', W('cast', fx.stamina(25))], ['Low cloud', P('castTime', 0.12)],
      ['Coming through', W('cast', fx.tide(16, 6, 240))]),
    catburglar: tree('Cat Burglar', 'Mind',
      ['Soft paws', W('cast', fx.haste(0.2, 5))], ['Finders keepers', W('helped', fx.mana(8))], ['Nine lives', W('cast', fx.barrier(10))], ['Back window', P('castCost', 0.12)],
      ['In and out', W('helped', fx.cool(3), 'Kills while it lasts recharge your artefacts by 3 s')]),
    deepfog: tree('Deep Fog', 'Venom',
      ['Bad air', W('cast', fx.status('poisoned', 4, 70, 5))], ['Thick', P('castTime', 0.15)], ['Clinging', P('castRange', 0.12)], ['Bitter', P('castWait', 0.12)],
      ['Swamp gas', W('cast', { type: 'field', power: 8, radius: 58, life: 6, status: 'poisoned', time: 3, self: true }, 'The smoke itself turns poisonous for 6 s')]),
    smokesignal: tree('Smoke Signal', 'Life',
      ['Wood smoke', W('cast', fx.heal(4, true))], ['Rally here', P('castRange', 0.15)], ['All clear', W('cast', fx.haste(0.12, 4, true))], ['Kettle on', P('castWait', 0.12)],
      ['Campfire', W('cast', { type: 'field', heal: 4, power: 0, radius: 58, life: 6, self: true }, 'A fire inside the smoke heals you 4 health a second for 6 s')]),

    // ---------- Razor cards ----------
    fullhouse: tree('Full House', 'Metal',
      ['Sharp edges', P('castPower', 0.12)], ['Thick deck', P('count', 2, 'Throw two more cards')], ['Shuffle', P('castWait', 0.12)], ['House rules', P('castCost', 0.12)],
      ['All in', W('cast', fx.orbit(11, 5, 4))]),
    hotstreak: tree('Hot Streak', 'Flame',
      ['Warming up', P('castPower', 0.1)], ['Red suit', W('hit', fx.burn(3, 5), { every: 3 }, 'Every 3rd card that hits sets the enemy alight for 3 s')], ['On a roll', W('kill', fx.mana(7))], ['Raise', P('castWait', 0.12)],
      ['House on fire', W('hit', { type: 'boom', power: 16, radius: 34 }, { every: 6 }, 'Every 6th card that hits explodes')]),
    acehigh: tree('Ace High', 'Thunder',
      ['Marked cards', P('crit', 0.1)], ['Quick deal', P('castWait', 0.12)], ['Ace up your sleeve', P('crit', 0.1)], ['Cash in', W('kill', fx.cool(0.8))],
      ['Four aces', W('hit', fx.strike(17), { every: 4 }, 'Every 4th card that hits calls lightning')]),
    wildcard: tree('Wild Card', 'Mind',
      ['Dealer’s choice', P('castCost', 0.15)], ['Odd one out', W('hit', fx.stun(0.6), { every: 7 }, 'Every 7th card that hits stuns for 0.6 s')], ['Lucky draw', W('kill', fx.stamina(9))], ['Extra pair', P('count', 2, 'Throw two more cards')],
      ['Joker', W('cast', fx.spirits(9, 3, 3), { every: 3 })]),
    sleightofhand: tree('Sleight of Hand', 'Void',
      ['Palmed', P('castCost', 0.12)], ['Misdirection', W('cast', fx.haste(0.18, 2.5))], ['Up the sleeve', P('castPower', 0.12)], ['Fast fingers', P('castWait', 0.12)],
      ['Pick a card', W('hit', { type: 'well', power: 7, radius: 60, life: 1.4, foe: true }, { every: 8 }, 'Every 8th card that hits opens a dark hole that drags enemies in')]),
    coldhand: tree('Cold Hand', 'Frost',
      ['Ice cold', W('hit', fx.status('chilled', 2.5), { every: 2 }, 'Every 2nd card that hits chills for 2.5 s')], ['Straight face', P('castPower', 0.1)], ['Cool head', P('castCost', 0.12)], ['Slow play', P('castWait', 0.12)],
      ['Freeze out', W('hit', fx.shards(10, 8), { every: 5 }, 'Every 5th card that hits throws out eight splinters of ice')]),

    // ---------- Paper decoy ----------
    doublebluff: tree('Double Bluff', 'Mind',
      ['Good likeness', P('castTime', 0.15)], ['Slip away', W('cast', fx.haste(0.2, 3))], ['Best paper', P('hits', 2)], ['Folded flat', P('castCost', 0.15)],
      ['Which one?', W('cast', { type: 'veil', time: 1.2, power: 0.3 }, 'Casting makes you untouchable for 1.2 s, and you come out hitting 30% harder')]),
    papertiger: tree('Paper Tiger', 'Metal',
      ['Card stock', P('hits', 2)], ['Paper cuts', P('castPower', 0.15)], ['Stiff corners', P('castWait', 0.12)], ['Growl', W('cast', fx.nova(9, 70, 240))],
      ['Shred', W('blast', fx.shards(13, 10), { once: true }, 'It bursts into ten splinters')]),
    jackinthebox: tree('Jack in the Box', 'Thunder',
      ['Wind it up', P('castPower', 0.15)], ['Bigger box', P('boomSize', 0.15)], ['Quick reset', P('castWait', 0.12)], ['Spare spring', P('castCost', 0.12)],
      ['Surprise!', W('blast', { type: 'strikeAll', power: 20, radius: 120 }, { once: true }, 'It bursts into lightning that hits everything nearby')]),
    papercrane: tree('Paper Crane', 'Gust',
      ['Light touch', P('castCost', 0.15)], ['Neat folds', P('castWait', 0.12)], ['On the breeze', W('cast', fx.stamina(25))], ['Wingspan', P('boomSize', 0.15)],
      ['A thousand cranes', W('blast', { type: 'spirits', power: 10, count: 4, hits: 4, there: true }, { once: true }, 'It bursts into four cranes that hunt for you')]),
    inkblot: tree('Inkblot', 'Venom',
      ['Wet ink', W('blast', fx.status('poisoned', 4, 0, 6), 'The burst poisons for 4 s')], ['Smudge', P('boomSize', 0.15)], ['Refill the pen', P('castWait', 0.12)], ['Permanent', P('castTime', 0.15)],
      ['Spilt ink', W('blast', { type: 'field', power: 9, radius: 50, life: 5, status: 'poisoned', time: 3, there: true }, { once: true }, 'It leaves a pool of poisonous ink for 5 s')]),
    scarecrow: tree('Scarecrow', 'Life',
      ['Straw heart', W('cast', fx.barrier(10))], ['Well stuffed', P('hits', 2)], ['Harvest', W('kill', fx.heal(3))], ['Field day', P('castWait', 0.12)],
      ['Good neighbour', W('blast', fx.heal(10, true), { once: true }, 'It heals your whole team when it bursts')]),

    // ---------- Life spring ----------
    firstaid: tree('First Aid', 'Life',
      ['Clean water', P('castPower', 0.12, 'Heals 12% more')], ['Bandages', W('cast', fx.heal(6, true))], ['Bedside', P('castTime', 0.12)], ['On call', P('castWait', 0.12)],
      ['Back on your feet', W('cast', { type: 'raise', cool: 8 }, 'Casting puts every fallen friend back on their feet. On your own, it recharges your other artefacts by 8 s instead')]),
    hotspring: tree('Hot Spring', 'Flame',
      ['Warm water', P('castPower', 0.1, 'Heals 10% more')], ['Towel off', P('castCost', 0.12)], ['Steam', W('cast', fx.burn(3, 6, 70))], ['Loosen up', W('cast', fx.stamina(30, true))],
      ['Geyser', W('cast', { type: 'pulses', count: 4, gap: 1.5, power: 14, radius: 62, push: 180, fixed: true }, 'The spring erupts four times')]),
    wishingwell: tree('Wishing Well', 'Mind',
      ['Penny', W('cast', fx.mana(10, true))], ['Deep well', P('castTime', 0.12)], ['Good luck', P('castWait', 0.12)], ['Bucket', P('castCost', 0.12)],
      ['Wish granted', W('cast', fx.might(0.25, 8, true))]),
    springtime: tree('Springtime', 'Nature',
      ['Green shoots', P('castRange', 0.15)], ['April shower', P('castPower', 0.1, 'Heals 10% more')], ['In bloom', P('castTime', 0.12)], ['Early spring', P('castWait', 0.12)],
      ['Full bloom', W('cast', { type: 'turret', flower: true, power: 10, life: 8 }, 'A flower grows beside it and throws thorns for 8 s')]),
    coolwater: tree('Cool Water', 'Wave',
      ['Rinse', W('cast', fx.status('soaked', 4, 70))], ['Shallows', P('castRange', 0.15)], ['Long drink', P('castTime', 0.12)], ['Top up', P('castCost', 0.12)],
      ['Spring tide', W('cast', fx.barrier(22, true))]),
    holyground: tree('Holy Ground', 'Earth',
      ['Common ground', P('castRange', 0.12)], ['Firm footing', W('cast', fx.guard(0.12, 6, true))], ['Old stones', P('castTime', 0.12)], ['Moss bed', P('castPower', 0.1, 'Heals 10% more')],
      ['Sanctuary', P('haven', 0.3, 'Everyone standing in it takes 30% less damage')]),

    // ---------- Ruby chalice ----------
    toast: tree('A Toast', 'Life',
      ['Cheers', P('castPower', 0.12, 'Heals 12% more')], ['Good health', W('cast', fx.heal(5, true))], ['Refill', P('castWait', 0.12)], ['Clink', W('helped', fx.heal(3, true))],
      ['To old friends', W('cast', { type: 'buff', buff: 'might', power: 0.2, time: 6, all: true })]),
    bloodmoon: tree('Blood Moon', 'Void',
      ['Rising', P('castTime', 0.12)], ['Red light', W('cast', fx.might(0.15, 6))], ['Moonstruck', P('castCost', 0.12)], ['Late night', P('castWait', 0.12)],
      ['Moonrise', W('helped', { type: 'spirits', power: 11, count: 2, hits: 3 }, 'Kills while it lasts send out two spirits that hunt for you')]),
    hotchocolate: tree('Hot Chocolate', 'Flame',
      ['Marshmallows', W('cast', fx.barrier(8, true))], ['Extra cocoa', P('castPower', 0.1, 'Heals 10% more')], ['Warm inside', W('cast', fx.stamina(30, true))], ['Seconds', P('castWait', 0.12)],
      ['Sugar rush', W('cast', fx.haste(0.25, 6, true))]),
    nightcap: tree('Nightcap', 'Frost',
      ['Ice cubes', W('cast', fx.status('chilled', 4, 90))], ['Sip slowly', P('castTime', 0.15)], ['On the rocks', P('castCost', 0.12)], ['Sweet dreams', P('castWait', 0.12)],
      ['Lights out', W('cast', fx.dazzle(1.5, 90))]),
    sharedcup: tree('Shared Cup', 'Wave',
      ['Pass it round', W('cast', fx.mana(8, true))], ['Bottomless', P('castTime', 0.15)], ['Pour', P('castWait', 0.12)], ['Overflow', P('castPower', 0.1, 'Heals 10% more')],
      ['Everyone’s round', W('helped', fx.barrier(10, true), { wait: 2 })]),
    lastdrop: tree('Last Drop', 'Venom',
      ['Bittersweet', P('castCost', 0.12)], ['Bite back', W('cast', fx.status('poisoned', 5, 90, 5))], ['Aged', P('castTime', 0.12)], ['Uncorked', P('castWait', 0.12)],
      ['Bottoms up', W('cast', { type: 'pulses', count: 6, gap: 1, power: 9, radius: 75, push: 60 }, 'It spills over once a second while it lasts, six times, hurting everything around you')]),

    // ---------- Life trees for older gear ----------
    evergreen: tree('Evergreen', 'Life', ['Sap', W('kill', fx.heal(3))], ['Green wood', P('damage', 0.1)], ['Second growth', P('leech', 0.02)], ['Deep breath', W('combo', fx.stamina(6))], ['Never wilt', W('comboHit', fx.heal(3, true), { wait: 1 })]),
    kindcut: tree('Kindest Cut', 'Life', ['Clean edge', P('damage', 0.1)], ['Stitches', W('kill', fx.heal(3))], ['Steady hand', P('crit', 0.08)], ['Transfusion', P('leech', 0.03)], ['Heart strings', W('hit', fx.heal(4, true), { every: 10 })]),
    sweetheart: tree('Sweetheart', 'Life', ['Love letter', P('damage', 0.1)], ['Soft spot', W('kill', fx.heal(3))], ['Long distance', P('shotSpeed', 0.15)], ['Heartfelt', P('crit', 0.08)], ['Cupid', W('hit', fx.heal(5, true), { every: 6 })]),
    heartbeat: tree('Heartbeat', 'Life', ['Pulse', W('kill', fx.heal(3))], ['Steady rhythm', P('castWait', 0.12)], ['Warm current', P('castPower', 0.1)], ['Skipped beat', P('castCost', 0.12)], ['Restart', W('cast', fx.heal(4, true), { every: 2 })]),
    wellwisher: tree('Well Wisher', 'Life', ['Good company', W('cast', fx.heal(4, true))], ['Stay a while', P('castTime', 0.12)], ['Open house', P('castRange', 0.12)], ['Come again', P('castWait', 0.12)], ['Get well soon', W('cast', { type: 'field', heal: 4, power: 0, radius: 46, life: 7, self: true }, 'You heal 4 health a second near where you cast it, for 7 s')]),
    linen: tree('Clean Linen', 'Life', ['Freshly washed', P('health', 10)], ['Soft', P('regen', 0.4)], ['Pressed', P('resist', 0.03)], ['Bandage roll', W('kill', fx.heal(2))], ['Under the weather', P('regenLow', 1)]),
    kindheart: tree('Kind Heart', 'Life', ['Big hearted', P('health', 12)], ['Thick skin', P('resist', 0.04)], ['Hearty meals', P('food', 0.2)], ['Mending', P('regen', 0.4)], ['Take care', W('hurt', fx.heal(5, true), { wait: 4 })]),
    headrest: tree('Head Rest', 'Life', ['Put your feet up', P('stillHeal', 1.5)], ['Clear mind', P('maxMana', 10)], ['Early night', P('mana', 0.1)], ['Rested', P('health', 8)], ['Sleep on it', W('cast', fx.heal(3, true), { wait: 1.5 })])
  });
  // Life joins a few older kinds of gear. An item can't start with one of these, because its first tree decides what it is as an ethereal.
  for (const [type, id] of Object.entries({ sword: 'evergreen', dagger: 'kindcut', bow: 'sweetheart', staff: 'heartbeat', totem: 'wellwisher', robe: 'linen', chest: 'kindheart', hat: 'headrest' })) { const k = DATA.types[type]; k.lead ||= k.trees.length; k.trees.push(id); }
  // Trees that were about healing all along
  for (const id of ['mercy', 'chickensoup', 'herbgarden']) { DATA.trees[id].element = 'Life'; for (const u of DATA.trees[id].ups) u.element = 'Life'; }

  Object.assign(DATA.signatures, {
    comet: { name: 'Sunfall', text: 'The fireball is a third as big again, and drags everything along with it', size: 1.33, drag: 0.8 },
    starmap: { name: 'Every Last Star', text: 'Any star that lands throws out four splinters', ups: [{ trigger: 'onBoom', effect: { type: 'shards', power: 9, count: 4 }, condition: { once: true }, element: 'Mind' }] },
    hourglass: { name: 'Standstill', text: 'Monarchs and shots stop dead in it, and it follows you about', speed: 70 },
    smoke: { name: 'Nobody Here', text: 'The smoke follows you, and kills inside it add 1 s to it', speed: 95, more: 1 },
    cards: { name: 'Come Back Here', text: 'The cards fly back to you at the end, hitting everything again', back: 0.5 },
    decoy: { name: 'Two of a Kind', text: 'It leaves two copies, one on each side of you', copies: 2 },
    spring: { name: 'Never Runs Dry', text: 'It follows you, and washes away fire, poison and slowness', speed: 75 },
    chalice: { name: 'One for the Road', text: 'It also heals everyone in the team by 15 straight away', gulp: 15 }
  });
  Object.assign(DATA.tales.items, {
    comet: 'Keep away from curtains. And sheds. And anywhere you’re fond of.', starmap: 'Every star on it is marked “you are here”, which is about to be true.', hourglass: 'The sand falls upwards if you look at it sideways.', smoke: 'The instructions say “light it and leave”. That’s all of them.',
    cards: 'Fifty-one of them. Nobody will say where the queen went.', decoy: 'It has your eyes. They’re drawn on, but still.', spring: 'It tastes faintly of peppermint and being looked after.', chalice: 'It’s only cherry juice. Probably.'
  });
  Object.assign(DATA.tales.ethereals, {
    comet: 'The first one got lonely.', starmap: 'The sky is a bit emptier tonight, and you know why.', hourglass: 'You could stay here for ages. You already have.', smoke: 'Somebody was standing here a moment ago.',
    cards: 'It never loses a hand, and it always gets them back.', decoy: 'It waved at your mum. She waved back.', spring: 'People who drink from it start climbing trees again.', chalice: 'However much you pour out, there’s always somebody left to share it with.'
  });
  // Which mobs carry them
  const carry = { comet: { wickling: 14, kilnback: 12, echolisk: 12 }, starmap: { parallax: 14, jelly: 14, skywyrm: 10 }, hourglass: { cog: 14, tollkeeper: 12, stillwight: 8 }, smoke: { twin: 16, tollkeeper: 14, wickling: 8 }, cards: { tollkeeper: 14, magpie: 14, twin: 12 }, decoy: { parallax: 16, twin: 12, stillwight: 10 }, spring: { mossmother: 14, toad: 10, jelly: 10 }, chalice: { stillwight: 12, shroom: 10, echolisk: 10 } };
  for (const [type, mobs] of Object.entries(carry)) for (const [mob, weight] of Object.entries(mobs)) if (DATA.mobs[mob]) DATA.mobs[mob].gear[type] = weight; else throw new Error(`No mob called ${mob}`);
  for (const [boss, more] of Object.entries({ pyraxis: { comet: 24 }, malakar: { starmap: 24, comet: 18 }, chronarch: { hourglass: 28 }, blight: { spring: 22 } })) Object.assign(DATA.mobs[boss].gear, more);
}

// Riftborn items: what they can do beyond their trees, and how often a challenge run offers one.
{
  const { P, W, fx } = Grow, ALL = ['weapon', 'pet'], MAGIC = ['artefact'], WORN = ['armour'];
  const power = (name, badge, on, element, ...ups) => ({ name, badge, on, text: ups.map(u => u.text).join('. '), ups: ups.map(u => ({ name, element, ...u })) });
  DATA.rift = {
    // Floors: none before `from`, always one on `sure` and after a boss, and `chance` on the others
    from: 3, sure: 5, chance: 0.16, grown: 2, waiting: 5, leaves: 4, colour: '#ff86dc',
    powers: {
      starfall: power('Falling Stars', 'orbs', ALL, 'Mind', W('hit', fx.meteor(12, 32, 2), { wait: 5 })),
      hunt: power('Wild Hunt', 'target', ALL, 'Void', W('kill', fx.spirits(8, 2, 2), { wait: 3 })),
      streak: power('Hot Streak', 'might', ALL, 'Flame', W('kill', fx.might(0.22, 5))),
      wire: power('Live Wire', 'charge', ALL, 'Thunder', W('hit', fx.strike(20), { every: 5 })),
      drink: power('Long Drink', 'heart', ['weapon'], 'Life', P('leech', 0.03), W('kill', fx.heal(2))),
      shove: power('Big Entrance', 'guard', ALL, 'Earth', W('hit', fx.nova(8, 62, 240), { wait: 6 })),
      encore: power('Encore', 'again', MAGIC, 'Mind', W('cast', { type: 'encore', wait: 0.7 }, { every: 3 }, 'Every 3rd cast happens twice')),
      warmup: power('Warm Up', 'might', MAGIC, 'Flame', W('cast', fx.might(0.2, 5))),
      cushion: power('Soft Landing', 'barrier', MAGIC, 'Metal', W('cast', fx.barrier(16), { wait: 6 })),
      clearhead: power('Clear Head', 'mana', MAGIC, 'Wave', P('castCost', 0.12), W('cast', fx.haste(0.15, 4))),
      wake: power('Long Wake', 'warp', MAGIC, 'Gust', W('cast', fx.nova(8, 78, 200))),
      thorns: power('Thin Skin', 'bark', WORN, 'Nature', W('hurt', fx.nova(18, 70, 260), { wait: 3 })),
      bark: power('Second Bark', 'barrier', WORN, 'Earth', W('hurt', fx.barrier(18), { wait: 9 })),
      slip: power('Slipstream', 'haste', WORN, 'Gust', W('dodge', fx.haste(0.22, 3))),
      roots: power('Deep Roots', 'root', WORN, 'Life', P('health', 18), P('regen', 0.5)),
      parting: power('Parting Gift', 'bombs', WORN, 'Plasma', W('dodge', fx.meteor(16, 34, 1), { wait: 4 })),
      focus: power('Steady Hand', 'target', WORN, 'Mind', P('damage', 0.07))
    }
  };
}
