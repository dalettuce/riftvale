// Artefacts have three ethereals each. The first one is in DATA.signatures, and the other two are here. Loads after gambler.js.
// Each one belongs to two starting trees, and the first of the pair is how the gallery and saves know it.
// Most are made of the same effects as skill trees. The rest are switches that cast() in rules.js looks for: search for extra(
{
  const up = (trigger, effect, condition) => ({ trigger, effect, ...(condition && { condition }) }), cast = (effect, c) => up('onCast', effect, c), blast = effect => up('onBoom', effect, { once: true });
  const FORMS = {
    staff: [
      [['echo', 'umbral'], 'Void', 'Midnight Spark', 'Dark Lightning', 'The lightning withers everything nearby for 3 s, and opens a dark hole under the nearest enemy', 'It used to be afraid of the dark. They’ve since come to an arrangement.',
        { ups: [cast({ type: 'status', status: 'withered', time: 3, radius: 150 }), cast({ type: 'well', power: 3.5, radius: 62, life: 1.2, foe: true })] }],
      [['sunfire', 'zephyr'], 'Flame', 'Sunbolt', 'Sunshower', 'Casting also drops three sparks of sunlight on the enemies around you', 'Please don’t look directly at the stick.', { ups: [cast({ type: 'meteor', power: 15, radius: 28, count: 3 })] }]
    ],
    quickroot: [
      [['bulwark', 'quakeheart'], 'Earth', 'Ironwood', 'Stand Your Ground', 'The ground shakes three times where you cast it, and you get a barrier that absorbs 12 damage', 'It has never lost a game of musical chairs.',
        { ups: [cast({ type: 'pulses', count: 3, gap: 0.55, power: 13, radius: 84, push: 40, fixed: true }), cast({ type: 'barrier', power: 12, time: 8 })] }],
      [['dewroot', 'nightshade'], 'Venom', 'Bogbloom', 'Creeping Vines', 'Poisonous vines spread around your feet and go wherever you go for 4 s', 'Smells lovely from a distance. The distance is about a mile.', { ups: [cast({ type: 'field', power: 5, radius: 66, life: 4, status: 'poisoned', time: 2, follow: true, self: true })] }]
    ],
    totem: [
      [['rainmaker', 'hearthwood'], 'Wave', 'Rain Dancer', 'Cloudburst', 'Four rings of rain burst out from you, one after another. They hurt enemies and heal your whole team', 'It only knows one dance, but it really commits.', { ups: [cast({ type: 'pulses', count: 4, gap: 1.4, power: 11, radius: 72, mend: 3, all: true })] }],
      [['catalyst', 'beacon'], 'Flame', 'Eternal Flame', 'Night Watch', 'It throws fire at the nearest enemy for 7 s', 'Somebody has to stay up. It volunteered a few thousand years ago.', { ups: [cast({ type: 'turret', power: 13, life: 7, look: 'fire' })] }]
    ],
    horn: [
      [['thunderclap', 'warcry'], 'Thunder', 'Thunder Horn', 'Wall of Sound', 'Casting fires five beams of sound, and makes your whole team 15% faster for 3 s', 'The neighbours moved out. Then their neighbours did.', { ups: [cast({ type: 'star', count: 5, power: 10, length: 125, width: 9 }), cast({ type: 'buff', buff: 'haste', power: 0.15, time: 3, all: true })] }],
      [['foulwind', 'hollowcall'], 'Void', 'Last Whisper', 'Something Answers', 'Every cast calls up two spirits that hunt for you and wither what they touch', 'You blow it, and a moment later somebody blows back.', { ups: [cast({ type: 'spirits', power: 9, count: 2, hits: 2, status: 'withered', time: 3 })] }]
    ],
    lens: [
      [['secondglance', 'dewdrop'], 'Wave', 'Looking Glass', 'Reflection', 'Casting turns every shot near you back on whoever fired it, and gives you a barrier that absorbs 10 damage', 'Your reflection is slightly better at this than you are.', { ups: [cast({ type: 'return', power: 18, radius: 105 }), cast({ type: 'barrier', power: 10, time: 5 })] }],
      [['blindspot', 'evileye'], 'Venom', 'Evil Omen', 'Seen You', 'Three waves of darkness roll out, one ahead of you and two behind', 'It blinks when you’re not looking. You’ve started to blink when it’s not looking.', { ups: [cast({ type: 'tide', dark: true, power: 15, count: 3, push: 0 })] }]
    ],
    bell: [
      [['afterring', 'curfew'], 'Metal', 'Dinner Bell', 'Second Helping', 'It rings again by itself 1.6 s later, and drags everything in once more', 'Nobody has ever been late when this one rings.', { ups: [cast({ type: 'encore', wait: 1.6 })] }],
      [['tremolo', 'windchime'], 'Earth', 'Rockfall', 'Mind Your Heads', 'Five boulders come down on whatever it gathers', 'Hung in a mountain pass for years with a sign saying “do not ring”.', { ups: [cast({ type: 'meteor', power: 17, radius: 34, count: 5 })] }]
    ],
    comet: [
      [['sunstone', 'bluestar'], 'Frost', 'Winter Comet', 'Deep Freeze', 'The blast throws out fourteen splinters of ice and freezes everything around it for 1 s', 'Falls once every seventy-six years, or whenever you press the button.', { ups: [blast({ type: 'shards', power: 17, count: 14 }), blast({ type: 'nova', power: 8, radius: 92, stun: 1, there: true })] }],
      [['backdraught', 'phoenixegg'], 'Life', 'Firebird', 'Rise Again', 'Four firebirds hatch from the blast and hunt for you', 'It’s had nine birthdays this week.', { ups: [blast({ type: 'spirits', power: 17, count: 4, hits: 3, there: true })] }]
    ],
    starmap: [
      [['northstar', 'moonfall'], 'Void', 'New Moon', 'Lights Out', 'The sky goes dark. Nothing can hurt you for 1 s, and every enemy around you is withered for 5 s', 'All the stars are still up there. They’ve just decided not to help.', { ups: [cast({ type: 'veil', time: 1, power: 0.25 }), cast({ type: 'status', status: 'withered', time: 5, radius: 175 })] }],
      [['whirlpool', 'wishlist'], 'Life', 'Wishing Star', 'Make a Wish', 'Any star that lands heals you a little and gives you 3 mana', 'It can’t do ponies. People keep asking.', { ups: [blast({ type: 'heal', power: 1.5 }), blast({ type: 'mana', power: 3 })] }]
    ],
    hourglass: [
      [['frozenhour', 'slowtide'], 'Frost', 'Frozen Moment', 'Cold Snap', 'Frost creeps over the ground around the nearest enemy for 5 s, hurting and chilling whatever stands on it', 'Someone was about to say something important in there.', { ups: [cast({ type: 'field', power: 3, radius: 74, life: 5, status: 'chilled', time: 1.5, foe: true })] }],
      [['borrowedtime', 'secondchance'], 'Life', 'Yesterday', 'Let’s Try That Again', 'Casting heals you, and makes your whole team 25% faster for 5 s', 'Turn it over and you’ve just had breakfast.', { ups: [cast({ type: 'heal', power: 11 }), cast({ type: 'buff', buff: 'haste', power: 0.25, time: 5, all: true })] }]
    ],
    smoke: [
      [['pepperbomb', 'deepfog'], 'Flame', 'Bonfire Night', 'Light the Fuse', 'Four fireworks go off inside the smoke, one after another', 'Best enjoyed from the other side of a field.', { ups: [cast({ type: 'pulses', count: 4, gap: 0.8, power: 17, radius: 62, push: 30, fixed: true })] }],
      [['foghorn', 'smokesignal'], 'Gust', 'Misty Morning', 'Nice and Quiet', 'Your whole team gets a barrier that absorbs 16 damage, and moves 20% faster for 5 s', 'Somewhere inside it there’s always a kettle on.', { ups: [cast({ type: 'barrier', power: 16, time: 8, all: true }), cast({ type: 'buff', buff: 'haste', power: 0.2, time: 5, all: true })] }]
    ],
    cards: [
      [['hotstreak', 'wildcard'], 'Mind', 'Joker’s Hand', 'Both Sleeves', 'Throws a second fan of cards behind you', 'Fifty-two jokers. It’s the only deck where everyone wins and nobody enjoys it.', { behind: true }],
      [['sleightofhand', 'coldhand'], 'Frost', 'Cold Deal', 'Clean Cut', 'Cards slice through two enemies and keep going', 'The dealer never smiles and the cards never stop.', { through: 2 }]
    ],
    decoy: [
      [['papertiger', 'jackinthebox'], 'Flame', 'Paper Dragon', 'Folded in Anger', 'When it bursts, three smaller blasts go off around it', 'A thousand folds, and every one of them holds a grudge.', { ups: [blast({ type: 'split', count: 3, power: 16, radius: 38, gap: 30, there: true })] }],
      [['inkblot', 'scarecrow'], 'Nature', 'Old Scarecrow', 'Made of Straw', 'It takes six more hits to break, and stuns everything around it for 1.5 s when it bursts', 'The crows are friends with it now. It hasn’t told anyone.', { ups: [up('passive', { hits: 6 }), blast({ type: 'nova', power: 12, radius: 70, stun: 1.5, there: true })] }]
    ],
    spring: [
      [['hotspring', 'springtime'], 'Nature', 'Secret Garden', 'Full Bloom', 'Eight petals circle you for 8 s and cut whatever they touch', 'You’re not supposed to be in here, but the flowers won’t tell.', { ups: [cast({ type: 'orbit', power: 9, count: 8, life: 8 })] }],
      [['wishingwell', 'holyground'], 'Earth', 'Sacred Spring', 'Well Blessed', 'For 8 s, your whole team hits 15% harder and takes 15% less damage', 'It’s fed by a river that nobody has ever found.', { ups: [cast({ type: 'buff', buff: 'might', power: 0.15, time: 8, all: true }), cast({ type: 'buff', buff: 'guard', power: 0.15, time: 8, all: true })] }]
    ],
    chalice: [
      [['bloodmoon', 'lastdrop'], 'Void', 'Vampire’s Cup', 'Never Enough', 'You heal for twice as much of the damage you deal', 'It’s very polite about it. It always asks to be invited in.', { thirsty: 2 }],
      [['hotchocolate', 'nightcap'], 'Flame', 'Winter Warmer', 'One Each', 'Your whole team gets 25 mana and a barrier that absorbs 14 damage', 'With marshmallows, if you’ve been good.', { ups: [cast({ type: 'mana', power: 25, all: true }), cast({ type: 'barrier', power: 14, time: 8, all: true })] }]
    ]
  };
  DATA.forms = {};
  for (const [type, list] of Object.entries(FORMS)) {
    DATA.forms[type] = list.map(([trees]) => trees[0]);
    for (const [trees, element, ethereal, name, text, tale, more] of list) for (const id of trees)
      DATA.powers[id] = { name, text, ethereal, tale, element, lead: trees[0], trees, ...more, ups: (more.ups || []).map(u => ({ ...u, element })) };
  }
}
