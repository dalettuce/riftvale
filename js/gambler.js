// Gambler's Legacy, the one item that only comes as an ethereal and only turns up in caches from the leaf shop. Loads after outfits.js.
// It fires dice, and every hit stops one of three reels. What the reels pay is in rules.js: search for spinReel.
{
  const { P, W, fx, tree } = Grow;
  DATA.types.gambler = {
    name: 'Gambler’s Legacy', ethereal: 'Gambler’s Legacy', cls: 'weapon', only: 4, base: 27, stamina: 8, reach: 185, swing: 0.16, from: 0.04, drag: 0.6, front: 0.45,
    ammo: 6, reload: 1.5, clip: true, shot: 'die', shotSpeed: 320, shotLife: 0.62, unit: 'Dice',
    dice: [0.4, 0.65, 0.9, 1.15, 1.5, 2.3], splash: { share: 0.5, radius: 26, each: 4 }, // A one reaches 30 and a six reaches 50
    text: 'Fires dice. A one barely tickles and a six hits more than twice as hard. They burst on impact, and high numbers burst wider. All 6 reload at once', swap: 'First throw is always a six',
    combo: [{ dmg: 1, push: 80, rest: 0.22 }],
    trees: ['highroller', 'snakeeyes', 'colddeck', 'doubledown', 'fourleaf', 'goldenticket'], quirks: ['deepquiver', 'longsight', 'oxhearted']
  };
  DATA.signatures.gambler = {
    name: 'Jackpot', text: 'Every hit stops one of three reels, and three of a kind pays out. Cherries heal you, bells stun everything nearby, clovers make your next 6 dice sixes, coins burst out in all directions, and three sevens win the jackpot. Every losing spin makes the next one luckier',
    win: 0.15, luckier: 0.1, sure: 0.9, cherry: 16, bell: { power: 14, radius: 110, stun: 1.4 }, clover: 6, coin: { power: 15, count: 14 }, seven: { power: 60, radius: 210, heal: 0.3, leaves: 3 },
    reels: { cherry: 28, bell: 22, clover: 20, coin: 22, seven: 8 }
  };
  // How likely it is to come out of a cache, next to any other ethereal
  DATA.legacy = { type: 'gambler', weight: 0.5 };
  Object.assign(DATA.trees, {
    highroller: tree('High Roller', 'Flame', ['Big spender', P('damage', 0.1)], ['Hot dice', W('hit', fx.burn(3, 6), { every: 3 }, 'Every 3rd hit sets the enemy alight for 3 s')], ['Raise the stakes', P('sixes', 0.06)], ['On fire', W('kill', { type: 'arrows', power: 1 }, 'Kills give one die back')],
      ['Burn the table', W('hit', { type: 'boom', power: 20, radius: 38 }, { every: 6 }, 'Every 6th hit explodes')]),
    snakeeyes: tree('Snake Eyes', 'Venom', ['Bad luck', W('hit', { type: 'status', status: 'poisoned', time: 4, power: 5 }, { every: 2 }, 'Every 2nd hit poisons for 4 s')], ['Loaded', P('loaded', 1)], ['Slippery', P('reload', 0.2)], ['Kick them while they’re down', P('vs_poisoned', 0.15)],
      ['Two ones', W('hit', fx.spirits(10, 2, 2), { every: 11 }, 'Every 11th hit sends out two spirits that hunt for you')]),
    colddeck: tree('Cold Deck', 'Frost', ['Chilled', W('hit', fx.status('chilled', 2.5), { every: 3 }, 'Every 3rd hit chills for 2.5 s')], ['Straight-faced', P('damage', 0.1)], ['Extra dice', P('ammo', 1, 'Carry one more die')], ['Cold hands', P('vs_chilled', 0.15)],
      ['Freeze the game', W('hit', fx.shards(12, 8), { every: 8 }, 'Every 8th hit throws out eight splinters of ice')]),
    doubledown: tree('Double Down', 'Thunder', ['Quick wrists', P('swingSpeed', 0.1)], ['Lightning strikes twice', W('hit', fx.strike(12), { every: 6 }, 'Every 6th hit calls lightning')], ['Double or nothing', P('crit', 0.1)], ['Fast shuffle', P('reload', 0.2)],
      ['Both at once', W('shoot', { type: 'fan' }, { every: 5 }, 'Every 5th throw sends three dice')]),
    fourleaf: tree('Four Leaf', 'Nature', ['Lucky sock', P('luck', 0.04)], ['Green fingers', W('kill', fx.heal(3))], ['Rabbit’s foot', P('speed', 0.05)], ['Find a penny', P('luck', 0.04)],
      ['Luck of the forest', W('hit', { type: 'status', status: 'tangled', time: 1.5, radius: 70 }, { every: 9 }, 'Every 9th hit tangles everything nearby for 1.5 s')]),
    goldenticket: tree('Golden Ticket', 'Metal', ['Polished', P('shotSpeed', 0.2)], ['Weighted', P('loaded', 1)], ['VIP', P('sixes', 0.06)], ['Deep pockets', P('ammo', 1, 'Carry one more die')],
      ['House edge', W('kill', fx.might(0.2, 3))])
  });
  DATA.tales.items.gambler = 'Won in a bet, lost in a bet, and won again before lunch.';
  DATA.tales.ethereals.gambler = 'Its last owner bet they’d live forever. Nobody has come to collect yet.';
}
