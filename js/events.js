// Visitors who turn up between waves with a choice to make. Text and odds live in DATA.events, what each choice does is in Events below.
// To add one: write it in DATA.events, then add a function with the same name to CHOICES that returns its options.
Object.assign(DATA, {
  // How likely a visitor is after each quiet wave, and how long they wait for you
  eventOdds: { quiet: 1, each: 0.14, most: 0.7, stay: 14 },
  events: {
    smith: { name: 'The Old Smith', level: 1, weight: 5, face: 'smith', hail: 'A smith has set up an anvil nearby',
      text: 'Someone has balanced an anvil on a flat rock and is already rolling up their sleeves. “One piece,” they say. “But I’ll do it properly.”', ask: 'Pick a piece of gear to be reforged' },
    gambler: { name: 'The Gambler', level: 3, weight: 4, face: 'gambler', hail: 'Someone is shuffling boxes and smiling',
      text: 'Three boxes, one folding table, and a smile with rather a lot of teeth in it. “Everybody wins,” says the dealer. “Eventually.”', ask: 'Place your bet' },
    pact: { name: 'The Red Bargain', level: 8, weight: 4, face: 'stranger', hail: 'A masked stranger is waiting for you',
      text: 'The stranger holds up three fingers, then points at the rift. Three hard waves. Something wrapped in silk glows under their arm.', ask: 'Your next three waves are 4 levels higher, with every mob a tier stronger. Survive them all for an ethereal. Fall once and the deal is off' },
    feast: { name: 'The Warm Hearth', level: 1, weight: 4, face: 'cook', hail: 'Something smells wonderful',
      text: 'A pot is bubbling over a small fire. The cook hands you a spoon without asking who you are or which side you’re on.', ask: 'Choose a dish. It lasts for 5 waves' },
    gardener: { name: 'The Gardener', level: 4, weight: 4, face: 'gardener', hail: 'A gardener is watering the rocks',
      text: 'They water a perfectly ordinary stone, nod at it, and turn to you. “Things grow better when you talk to them. You too, I expect.”', ask: 'Accept one gift' },
    lanterns: { name: 'The Lantern Road', level: 5, weight: 3, face: 'lantern', main: true, hail: 'Lights are moving in the distance',
      text: 'A line of lanterns is crossing the far side of the rocks, big ones in front and little ones behind. Someone is humming. They haven’t noticed you.', ask: 'What will you do?' },
    collector: { name: 'The Collector', level: 6, weight: 4, face: 'collector', hail: 'A collector would like a word about your bag',
      text: 'They peer into your bag and gasp. “You’re just carrying these around? Together? In a bag?” They reach for their gloves.', ask: 'Trade away the clutter' },
    duel: { name: 'The Challenger', level: 5, weight: 4, face: 'banner', hail: 'A banner has been planted in the ground',
      text: 'A banner snaps in a wind you can’t feel. Under it, in very neat handwriting: “Ring the bell if you think you’re hard enough. Please wipe your feet.”', ask: 'Your next wave is a single monarch, which always drops an item of its own tier' },
    idol: { name: 'The Two Faces', level: 7, weight: 3, face: 'idol', hail: 'An old idol is watching you with both faces',
      text: 'One face is laughing and the other is not. Whichever way you walk round it, you always seem to end up in front of the wrong one.', ask: 'Every blessing has its price. Both last for 5 waves' }
  },
  // Strange waves: some waves come with a twist. `from` is the first wave that can have one, `pay` multiplies the XP and leaves of every mob.
  // After one there are at least `gap` - 1 ordinary waves. In a challenge, two floors in a row never have one.
  // hp, dmg, pace and size change the mobs themselves. Everything else a twist does is in rules.js, under "Strange waves".
  strange: { from: 4, chance: 0.15, gap: 3, run: 0.25, pay: 1.5 },
  twists: {
    swarm: { name: 'Small Fry', badge: 'spores', text: 'Twice as many mobs, at half their size and health', hp: 0.5, dmg: 0.7, size: 0.75, pace: 1.1, alive: 4, pay: 0.75 },
    giants: { name: 'Big Bones', badge: 'fissure', text: 'Half as many mobs, but they’re enormous', hp: 2, dmg: 1.2, size: 1.45, pace: 0.85, pay: 2.5 },
    fuses: { name: 'Short Fuse', badge: 'boom', text: 'Mobs blow up a moment after they fall. The blast hurts them as well', fuse: { r: 34, time: 1, share: 0.25 } },
    halves: { name: 'Two for One', badge: 'double', text: 'Every mob you beat splits into two little ones', halves: { hp: 0.28, size: 0.62, dmg: 0.6 } },
    dark: { name: 'Lights Out', badge: 'lantern', text: 'You can only see what’s close to you, or about to hit you', dark: true },
    stars: { name: 'Falling Stars', badge: 'star', text: 'Stars keep landing around you. Lead the mobs underneath', stars: { every: 2.6, r: 27, damage: 15, share: 0.15 } },
    wild: { name: 'Wild Magic', badge: 'recharge', text: 'Artefacts recharge three times faster and mana pours in, but mobs are tougher', hp: 1.35, cool: 3, mana: 15 },
    runaway: { name: 'The Runaway', badge: 'leaf', text: 'A raven is making off with a sack of loot. Catch it before it gets away', runner: 22, pay: 1 }
  },
  // Meals and blessings. Each effect works like a quirk.
  boons: {
    stew: { name: 'Ember stew', badge: 'might', text: 'Deal 15% more damage', effect: { damage: 0.15 } },
    loaf: { name: 'Honey loaf', badge: 'heal', text: '+30 maximum health', effect: { health: 30 } },
    pie: { name: 'Moonberry pie', badge: 'mana', text: 'Mana and stamina refill 40% faster', effect: { mana: 0.4, stamina: 0.4 } },
    glass: { name: 'Heart of Glass', badge: 'might', text: 'Deal 40% more damage, but lose 30 maximum health', effect: { damage: 0.4, health: -30 } },
    stone: { name: 'Feet of Stone', badge: 'guard', text: 'Take 25% less damage, but move 15% slower', effect: { resist: 0.25, speed: -0.15 } },
    gold: { name: 'Hand of Gold', badge: 'spores', text: 'Mobs drop twice as many leaves, but are 4 levels higher', effect: { leaves: 1, level: 4 } }
  }
});

globalThis.Events = (() => {
  const { find, held, bag, label, make, take } = Items;
  const seeded = (g, n) => Items.seeded(g.event.seed, n);
  const level = g => Items.mobLevel(g);
  const ANY = Object.keys(DATA.types).filter(t => !DATA.types[t].aura && !DATA.types[t].only);
  const ofClass = list => ANY.filter(t => list.includes(DATA.types[t].cls));
  // How an item is spoken of in the middle of a sentence: ethereals by name, the rest as "a rare sword" or "your rare sword"
  const lower = it => Items.isEthereal(it) ? label(it) : label(it)[0].toLowerCase() + label(it).slice(1);
  const gift = it => Items.isEthereal(it) || Items.type(it).pair ? lower(it) : `${/^[aeiou]/.test(lower(it)) ? 'an' : 'a'} ${lower(it)}`;
  const mine = it => Items.isEthereal(it) ? label(it) : `your ${lower(it)}`;
  const some = (list, rand) => list[Math.floor(rand() * list.length)];
  const standard = g => Items.dropLevel(g, () => 0.99);
  const room = g => bag(g).length < Items.bagSize(g);
  // Hands over an item, on the ground if there's nowhere to put it
  function hand(g, type, rarity, rand, extra = 0) {
    const it = make(g.nextItem++, type, rarity, Math.min(Items.topLevel(g), standard(g) + extra), rand);
    if (!take(g, it)) g.drops.push({ x: g.player.x + 10, y: g.player.y + 4, t: 0, item: it });
    return it;
  }
  const bless = (g, id) => { g.boon = { id, waves: 5, effect: DATA.boons[id].effect }; g.player.hp = Math.min(Items.maxHealth(g), g.player.hp + Math.max(0, DATA.boons[id].effect.health || 0)); return { text: `${DATA.boons[id].name}: ${DATA.boons[id].text.toLowerCase()} for 5 waves.` }; };
  const boon = (g, id) => ({ badge: DATA.boons[id].badge, name: DATA.boons[id].name, text: DATA.boons[id].text, run: () => bless(g, id) });
  const spare = g => bag(g).filter(it => !it.keep && !it.practice);

  const CHOICES = {
    smith: g => Items.equipped(g).filter(it => !it.practice).map(it => {
      const to = Math.min(Items.topLevel(g), Math.max(it.level + 2, standard(g) + 3));
      return { item: it, name: label(it), text: to > it.level ? `Level ${it.level} to ${to}, and fully repaired` : 'Already as good as it gets', can: to > it.level, run: () => { Items.setLevel(it, to); it.wear = 0; return { text: `${label(it)} is now level ${to}.`, item: it }; } };
    }),
    gambler(g) {
      const best = spare(g).filter(it => it.rarity < 4).sort((a, b) => Items.score(b) - Items.score(a))[0];
      const bet = (n, name, cost, odds, text) => ({ badge: 'bag', name, text, cost, can: room(g), run() { const r = seeded(g, n), it = hand(g, some(ANY, r), Items.roll(odds, r), r); return { text: `The box holds ${gift(it)}.`, item: it }; } });
      return [bet(1, 'The plain box', 30, [0, 62, 30, 7, 1], 'Always rare, usually nothing more'), bet(2, 'The gilded box', 90, [0, 0, 55, 40, 5], 'At least epic, and mythic nearly half the time'),
        { item: best, badge: 'swap', name: 'Double or nothing', text: best ? `Stake ${mine(best)}. Get it back a rarity higher, or not at all. The odds are slightly in your favour` : 'You need something in your bag to stake', can: !!best, run() {
          const r = seeded(g, 3);
          if (r() < 0.55) { const was = mine(best); Items.raise(best, r); return { text: `You put down ${was}, and get back ${gift(best)}.`, item: best }; }
          g.items = g.items.filter(i => i !== best);
          return { text: `The box is empty. The dealer looks almost sorry about ${mine(best)}.`, lost: true };
        } }];
    },
    pact: g => [['weapon', 'A weapon', 'might', ['weapon']], ['armour', 'A piece of armour', 'guard', ['armour']], ['magic', 'An artefact or companion', 'mana', ['artefact', 'pet']]].map(([id, name, badge]) => ({ badge, name: `Fight for ${name[0].toLowerCase() + name.slice(1)}`, text: 'Ethereal, and up to date when you win it', run() { g.pact = { left: 3, prize: id }; return { text: 'The stranger bows. Three hard waves, starting with the next one.' }; } })),
    feast: g => ['stew', 'loaf', 'pie'].map(id => boon(g, id)),
    gardener(g) {
      const it = held(g), left = !!Items.nextTree(it), n = 30 + Math.floor(level(g) * 1.2), others = Items.type(it).quirks.filter(q => !it.quirks.includes(q));
      return [{ item: it, name: 'Swift growth', text: left ? `Unlock the next two upgrades on ${mine(it)}` : `${label(it)} has nothing left to unlock`, can: left, run() { for (let i = 0; i < 2; i++) { const t = Items.nextTree(it); if (t) t.done++; } return { text: `${label(it)} has two new upgrades.`, item: it }; } },
        { item: it, name: 'A new nature', text: it.quirks.length ? `Swap ${DATA.quirks[it.quirks[0]].name} on ${mine(it)} for a different quirk` : 'Only works on an epic weapon or better', can: it.quirks.length > 0, run() { const q = some(others, seeded(g, 1)); it.quirks[0] = q; return { text: `${label(it)} is now ${DATA.quirks[q].name}: ${DATA.quirks[q].text.toLowerCase()}.`, item: it }; } },
        { badge: 'spores', name: 'An armful of leaves', text: `${n} leaves to spend`, run() { Items.gain(g, n); return { text: `You have ${Items.purse(g)} leaves.` }; } }];
    },
    lanterns: g => [
      { badge: 'lantern', name: 'Let them pass', text: 'Your next wave never comes. Rest, and heal completely', run() { g.skip = true; g.player.hp = Items.maxHealth(g); return { text: 'The humming fades. In the morning there’s a neat stack of leaves where they stopped to rest.', after: () => { g.leaves += 20; } }; } },
      { badge: 'heal', name: 'Share your supper', text: 'Lose a quarter of your health, and see what they do', can: g.player.hp > Items.maxHealth(g) * 0.3, run() { const r = seeded(g, 1); g.player.hp -= Items.maxHealth(g) * 0.25; const it = hand(g, some(ANY, r), 1 + Items.roll([45, 40, 15], r), r); return { text: `The smallest one runs back and presses something into your hands: ${gift(it)}.`, item: it }; } }],
    collector(g) {
      const all = spare(g).sort((a, b) => Items.score(a) - Items.score(b)), five = all.slice(0, 5), top = Math.min(3, Math.max(0, ...five.map(i => i.rarity)) + 1);
      const trade = (n, name, cls, badge) => ({ badge, name, text: `Your five weakest spare items for one ${DATA.rarities[top].name.toLowerCase()}`, can: five.length === 5, run() { const r = seeded(g, n); g.items = g.items.filter(i => !five.includes(i)); const it = hand(g, some(ofClass(cls), r), top, r, 1); return { text: `“Marvellous,” says the collector, and hands you ${gift(it)}.`, item: it }; } });
      return [trade(1, 'Ask for a weapon', ['weapon'], 'might'), trade(2, 'Ask for armour', ['armour'], 'guard'), trade(3, 'Ask for an artefact or companion', ['artefact', 'pet'], 'mana')];
    },
    duel: g => (level(g) < 14 ? [1, 2, 3] : [2, 3, 4]).map(tier => ({ badge: 'might', tint: DATA.rarities[tier].colour, name: `Face ${/^[aeiou]/i.test(DATA.rarities[tier].name) ? 'an' : 'a'} ${DATA.rarities[tier].name.toLowerCase()} monarch`, text: ['', 'A fair fight', 'A hard fight', 'Bring your best', 'Are you quite sure?'][tier], run() { g.duel = tier; return { text: 'You ring the bell. Something on the other side of the rift stands up.' }; } })),
    idol: g => ['glass', 'stone', 'gold'].map(id => boon(g, id))
  };

  const options = g => g.event && !g.event.result ? CHOICES[g.event.id](g).map(o => ({ can: true, cost: 0, ...o })).map(o => ({ ...o, can: o.can && Items.purse(g) >= o.cost })) : [];
  function pick(g, n) {
    const o = options(g)[n];
    if (!o || !o.can) return false;
    Items.gain(g, -o.cost);
    const { after, ...result } = o.run();
    after?.();
    g.event.result = result;
    return true;
  }
  // Walks away, or carries on once the choice is made
  function leave(g) { g.event = null; g.guest = null; g.spawnIn = Math.min(g.spawnIn, 2.5); }

  const fits = (g, id) => { const e = DATA.events[id]; return level(g) >= e.level && !(e.main && g.run) && id !== g.met && !(id === 'pact' && g.pact) && !((id === 'feast' || id === 'idol') && g.boon) && !(id === 'collector' && spare(g).length < 5) && !(id === 'duel' && g.pact); };
  // Decides whether anyone turns up now. In a run it depends only on the challenge code and your choices.
  function visit(g, rand) {
    const o = DATA.eventOdds;
    g.calm++;
    if (level(g) < 3 || rand() > Math.min(o.most, (g.calm - o.quiet) * o.each)) return null;
    const ids = Object.keys(DATA.events).filter(id => fits(g, id));
    if (!ids.length) return null;
    g.calm = 0;
    g.met = ids[Items.roll(ids.map(id => DATA.events[id].weight), rand)];
    return { id: g.met, seed: Math.floor(rand() * 4294967295) };
  }
  const prize = (g, kind, rand) => hand(g, some(ofClass(kind === 'magic' ? ['artefact', 'pet'] : [kind]), rand), 4, rand, 1);
  // Only keeps what makes sense from a save
  function read(raw, num) {
    const ok = v => v && typeof v === 'object', own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), out = {};
    if (ok(raw.guest) && own(DATA.events, raw.guest.id)) out.guest = { id: raw.guest.id, seed: num(raw.guest.seed, 4294967295) };
    if (ok(raw.pact) && ['weapon', 'armour', 'magic'].includes(raw.pact.prize) && num(raw.pact.left, 3)) out.pact = { left: num(raw.pact.left, 3), prize: raw.pact.prize };
    if (ok(raw.boon) && own(DATA.boons, raw.boon.id) && num(raw.boon.waves, 5)) out.boon = { id: raw.boon.id, waves: num(raw.boon.waves, 5), effect: DATA.boons[raw.boon.id].effect };
    if (num(raw.duel, 4)) out.duel = num(raw.duel, 4);
    if (own(DATA.events, raw.met)) out.met = raw.met;
    return out;
  }
  return { options, pick, leave, visit, prize, read };
})();
