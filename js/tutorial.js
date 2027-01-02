// The tutorial: a training yard of its own, one thing to try at a time. Nothing in here touches the browser.
// To add a lesson, add an entry to STEPS. `enter` sets the yard up, `count` says how much each moment adds, and `need` is when it's done.
globalThis.Lessons = (() => {
  const SPOTS = [{ x: 205, y: 215 }, { x: 260, y: 262 }, { x: 300, y: 180 }];
  const seen = (events, type) => events.filter(e => e.type === type).length;
  const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
  // Puts an item in a slot, freshly made and with nothing unlocked
  function give(g, type, slot) {
    const it = Items.make(g.nextItem++, type, 1, 5, () => 0.5);
    g.items.push(it); g.slots[slot] = it.id;
  }
  const fetch = g => { g.player.x = Math.min(g.player.x, 290); };

  const STEPS = [
    { title: 'Find your feet', need: 3, text: t => `${t ? 'Drag the stick' : `Use ${[Settings.walk(0), Settings.walk(1)].filter(Boolean).join(' or ')}`} to walk. Step into each circle of light.`,
      spot: g => SPOTS[g.lesson.got], count: g => near(g.player, SPOTS[g.lesson.got] || { x: -99, y: 0 }, 14) ? 1 : 0 },
    { title: 'Swing your sword', need: 6, text: t => `${t ? 'Tap <b>Attack</b>' : Settings.has('attack') ? `Click, or press ${Settings.show('attack')},` : 'Click'} next to a straw dummy, or hold it down for weaker swings. Every third swing in a row is a combo, and hits hardest.`,
      count: (g, ev) => seen(ev, 'damage') },
    { title: 'Dodge', need: 3, text: t => `The dummies throw straw now. ${t ? 'Tap <b>Dodge</b>' : Settings.has('dodge') ? `Press ${Settings.show('dodge')}, or right-click,` : 'Right-click'} while you move, and nothing can hit you. Swings and dodges use the blue bar, your <b>stamina</b>. Pause for a moment and it refills.`,
      enter: g => { g.yard.spar = true; }, count: (g, ev) => seen(ev, 'dash') },
    { title: 'Fight from far away', need: 4, text: t => `You have a bow. ${t ? 'Tap its slot' : Settings.has('slot2') ? `Press ${Settings.show('slot2')}, or scroll,` : 'Click its slot, or scroll,'} to hold it, step back and shoot. Arrows hit harder the further they fly, and they grow back by themselves.`,
      enter: g => { g.yard.spar = false; give(g, 'bow', 1); fetch(g); }, count: (g, ev) => Items.held(g).type === 'bow' ? seen(ev, 'damage') : 0 },
    { title: 'Artefacts and mana', need: 2, text: t => `This is Quickroot. ${t ? 'Tap its slot' : Settings.has('slot3') ? `Press ${Settings.show('slot3')}` : 'Click its slot'} near the dummies to hold them still. Artefacts go off at once and use the purple bar, your <b>mana</b>. It refills slowly, and faster if you keep hitting things.`,
      enter: g => { give(g, 'quickroot', 2); g.player.mana = Items.maxMana(g); }, count: (g, ev) => seen(ev, 'cast') },
    { title: 'Put on some armour', need: 1, text: () => 'Someone has left a chestpiece in the circle. Walk over it to pick it up. The first piece you find goes on by itself, and armour never takes up a slot.',
      spot: () => ({ x: 230, y: 250 }), enter: g => { g.drops.push({ x: 230, y: 250, t: 0, item: Items.make(g.nextItem++, 'chest', 1, 5, () => 0.5) }); }, count: g => g.armour.body ? 1 : 0 },
    { title: 'Take a hit', need: 2, text: () => 'Let the straw hit you twice. Your health bar shakes, and the pale part shows what you just lost. Its colour changes when something is wrong: orange is burning, and icy blue is chilled.',
      enter: g => { g.yard.spar = true; }, count: (g, ev) => seen(ev, 'hurt') },
    { title: 'Fire and water', need: 2, text: t => 'Step into the lava at the bottom right, just for a moment. You’ll keep burning after you leave it. Then put yourself out: wade into the water at the top left, or dodge a few times.',
      enter: g => { g.yard.spar = false; g.player.hp = Items.maxHealth(g); }, spot: g => g.lesson.got ? { x: 232, y: 160 } : { x: 432, y: 284 },
      count: g => g.lesson.got ? (g.player.burning > 0 ? 0 : 1) : g.player.burning > 0 ? 1 : 0 },
    { title: 'Grow your sword', need: 1, button: 'Unlock it', text: t => `Beaten mobs give XP to the weapon in your hand, and your sword has enough for its first upgrade. ${t || !Settings.has('upgrade') ? `${t ? 'Tap' : 'Click'} <b>Unlock it</b>` : `Press ${Settings.show('upgrade')}`}. Every item has up to three skill trees, and you’ll find them all in your bag.`,
      enter: g => { const it = g.items[0]; g.held = 0; it.xp = Math.max(it.xp, DATA.costs[0]); }, count: g => g.items[0].trees.some(t => t.done) ? 1 : 0 },
    { title: 'Food and leaves', need: 4, text: () => 'Mobs drop food when you’re hurt, and leaves whenever they fall. Pick up everything in the circle. Leaves buy lasting gifts and caches in the <b>Leaf shop</b>.',
      spot: () => ({ x: 230, y: 245 }), enter: g => {
        g.player.hp = Math.min(g.player.hp, Items.maxHealth(g) * 0.5); fetch(g);
        g.drops.push({ x: 230, y: 245, t: 0, food: Object.keys(DATA.foods)[0] }, ...[-12, 0, 12].map(n => ({ x: 230 + n, y: 256, t: 0 })));
      }, count: (g, ev) => seen(ev, 'eat') + seen(ev, 'leaf') },
    { title: 'A real fight', need: 3, text: () => 'Three Lava Turtles. Their faces are armoured, so go round and hit them from behind, or use everything you’ve learnt. If you fall, you get straight back up.',
      enter: g => {
        g.yard.quiet = true; g.enemies = []; g.shots = []; g.foeShots = []; g.player.hp = Items.maxHealth(g); fetch(g);
        for (const [x, y] of [[400, 170], [430, 215], [400, 262]]) { Rules.spawn(g, { kind: 'kilnback', tier: 0 }); Object.assign(g.enemies.at(-1), { x, y }); }
        g.young = [];
      }, count: (g, ev) => seen(ev, 'kill') }
  ];

  // ---------- Solo roguelites ----------
  // These happen in the same yard, with a small run or a small team of its own. Nothing in them touches your real ones.
  const three = (g, left = 400) => {
    g.yard.quiet = true; g.enemies = []; g.shots = []; g.foeShots = []; g.young = []; fetch(g);
    for (const [x, y] of [[left, 170], [left + 30, 215], [left, 262]]) { Rules.spawn(g, { kind: 'kilnback', tier: 0 }); Object.assign(g.enemies.at(-1), { x, y }); }
  };
  const bought = g => Object.values(g.boosts || {}).reduce((a, b) => a + b, 0) + g.items.filter(it => it.loan).length;
  const openTree = t => Settings.has('trial') && !t ? `Press ${Settings.show('trial')}, or the button below,` : `${t ? 'Tap' : 'Click'} the button below`;
  const RUN = [
    { title: 'Start from nothing', need: 3, text: () => 'Every roguelite run starts with a plain sword and five lives. Your own gear waits safely at home. Beat all three Lava Turtles to clear the floor. Their faces are armoured, so go round them.',
      enter: g => three(g), count: (g, ev) => seen(ev, 'kill') },
    { title: 'Pick two rewards', need: 2, text: () => 'Pick two of the six. Whatever you take goes straight into use if there’s room.',
      tip: 'This comes up after every floor. There’s always a weapon, some armour and an artefact among them, and the last one is a boost. Pick any two.',
      enter: g => { g.wave = 2; g.run.choose = true; g.run.got = 0; g.run.taken = []; }, count: g => (g.run.choose ? g.run.got || 0 : 2) - g.lesson.got },
    { title: 'Spend trial leaves', need: 1, button: 'Stone tree', act: 'tree', text: t => `Mobs in a run drop stone leaves, and every floor pays some too. ${openTree(t)} to visit the stone tree. Buy any gift, or borrow some gear, then close it again. The fight always waits.`,
      enter: g => { g.trial = 30; }, count: g => bought(g) ? 1 : 0 },
    { title: 'Open an XP chest', need: 1, button: 'Stone tree', act: 'tree', text: t => `XP buys upgrades, but in a run it also buys chests. They’re at the bottom of the stone tree, and here’s enough for a <b>Lucky chest</b>. ${openTree(t)} and open it.`,
      enter: g => { const it = Items.held(g); it.xp = Math.max(it.xp, DATA.run.chests.lucky.xp); }, count: g => { if (!g.run.chests?.lucky) return 0; g.lesson.found = Items.finds(g).at(-1); return 1; } },
    { title: 'Take one home', need: 1, button: 'Finish', act: 'finish', text: () => 'That one is <b>riftborn</b>: it has a power of its own and an extra skill tree. A run ends when your lives run out or you give up, and then you choose one riftborn item to keep for good. From floor 10 on it gets harder and harder, so see how far you can go!',
      count: g => g.lesson.ready ? 1 : 0 }
  ];

  // ---------- Co-op ----------
  const TEAM = [
    { title: 'Fight side by side', need: 3, text: () => 'Up to four of you fight the same mobs, each on your own device. This is Fern, who is here to help. Beat all three Lava Turtles together. Everybody gets their own loot, so there’s nothing to race for.',
      enter: g => three(g), count: (g, ev) => seen(ev, 'kill') },
    { title: 'Help a friend up', need: 1, text: () => 'Fern is down! Stand beside a fallen friend for two seconds to get them up. If everybody is down at once, the team loses one of its lives.',
      enter: g => { const p = g.team[1].player; Object.assign(p, { x: 320, y: 232, hp: 0, dead: 1.8, help: 0, swing: null, dash: 0 }); fetch(g); }, spot: g => { const p = g.team[1].player; return { x: p.x, y: p.y }; }, count: g => g.team[1].player.dead > 0 ? 0 : 1 },
    { title: 'Spend trial leaves', need: 1, button: 'Stone tree', act: 'tree', text: t => `Dungeons grow stone leaves too. They’re yours alone, and they don’t leave the dungeon. ${openTree(t)} and buy something. With friends the fight doesn’t stop for you, so the best time to shop is between floors.`,
      enter: g => { g.trial = 30; }, count: g => bought(g) ? 1 : 0 },
    { title: 'Use a set together', need: 1, text: () => 'Dungeons are where the <b>Aura, Angelic and Demonic</b> sets come from. Pick up both pieces. One alone is weaker than ordinary gear, but every other piece of the same set that you use yourself makes all of them stronger and opens the next step of each.',
      spot: () => ({ x: 330, y: 235 }), enter: g => { g.trial = 0; fetch(g); for (const [n, t] of [['weapon', -10], ['armour', 10]]) { const type = Object.keys(DATA.types).find(k => DATA.types[k].set === 'aura' && DATA.types[k].cls === n); g.drops.push({ x: 330 + t, y: 235, t: 0, item: Items.make(g.nextItem++, type, 2, 12, () => 0.5) }); } }, count: g => Items.auraStep(g, 'aura') > 1 ? 1 : 0 },
    { title: 'Choose your prize', need: 1, text: () => 'Choose one of the three.', tip: 'Finish a dungeon and everybody chooses one of five pieces like these. How rare they are suits your own gear, and longer dungeons do better. Aura is for attack, Angelic helps the team, and Demonic is tough and slow.',
      count: g => g.lesson.prize ? 1 : 0 }
  ];
  const COURSES = { basics: STEPS, run: RUN, team: TEAM };

  function run(look) {
    const g = begin(look);
    Object.assign(g, { trial: 0, boosts: {}, restock: 0, run: { code: 'LESSON', seed: Math.floor(Math.random() * 1e9), lives: DATA.run.lives, time: 0, hp: 0, choose: false, fresh: 0, got: 0, taken: [], over: false, lesson: true }, lesson: { at: 0, got: 0, rest: 0, course: 'run' } });
    RUN[0].enter(g);
    return g;
  }
  // Fern is a second player who steers by themselves. `home` is your own game, which decides how good the prizes are.
  function team(look, home) {
    const save = Rules.toSave(Rules.create(null, 1)), all = Party.start([{ name: home.name || 'You', save }, { name: 'Fern', save }], { mode: 'rogue', seed: 7, floors: DATA.coop.least }), g = all[0];
    all[0].look = look; all[1].look = { ...look, ...Object.fromEntries(Object.entries(DATA.looks).filter(([k]) => k !== 'armour').map(([k, l]) => [k, l.options[(l.options.findIndex(o => o.id === look[k]) + 2) % l.options.length].id])) };
    g.yard = { spar: false, wait: [], quiet: true }; g.queue = []; g.enemies = [];
    all.forEach((m, i) => Object.assign(m.player, DATA.yard.start, { y: DATA.yard.start.y + i * 26 }));
    const rand = Math.random, types = Object.keys(DATA.sets).map(set => { const of = Object.keys(DATA.types).filter(t => DATA.types[t].set === set); return of[Math.floor(rand() * of.length)]; }), from = Rules.create(Rules.readSave(Rules.toSave(home)), 1);
    // Never a common one the first time.
    g.lesson = { at: 0, got: 0, rest: 0, course: 'team', offers: types.map(t => { let it; do it = Items.auraPrize(from, rand, DATA.coop.least, [t]); while (!it.rarity); return it; }) };
    TEAM[0].enter(g);
    return g;
  }
  // What everyone does this moment: you, and then Fern, who fights whatever is nearest or stays close to you.
  function inputs(g, mine) {
    if (!g.team) return mine;
    const p = g.team[1].player, me = g.player, d = o => Math.hypot(o.x - p.x, o.y - p.y), foe = g.enemies.filter(e => e.hp > 0 && e.state !== 'emerge').sort((a, b) => d(a) - d(b))[0], to = foe || me, far = d(to), a = Math.atan2(to.y - p.y, to.x - p.x), go = far > (foe ? 20 : 34);
    return [mine, { x: go ? Math.cos(a) * 0.8 : 0, y: go ? Math.sin(a) * 0.8 : 0, attack: !!foe && far < 30 && g.time % 1.1 < 0.03, dash: false, cast: null, castAim: null, aim: foe ? a : null, hold: false }];
  }

  function begin(look) {
    const g = Rules.openYard({ type: 'sword', level: 5, look });
    const sword = Items.starter(1);
    Object.assign(g, { items: [sword], slots: [1, null, null], held: 0, nextItem: 2, lesson: { at: 0, got: 0, rest: 0 } });
    Object.assign(g.yard, { spar: false, item: 1 });
    STEPS[0].enter?.(g);
    return g;
  }
  const steps = g => COURSES[g.lesson.course] || STEPS, now = g => steps(g)[g.lesson.at];
  // Returns what changed: 'more' for progress, 'done' when a lesson is complete, 'next' when a new one starts, and 'end'.
  function step(g, events, dt) {
    const l = g.lesson, s = now(g);
    if (!s) return null;
    if (l.rest > 0) {
      if ((l.rest -= dt) > 0) return null;
      l.at++; l.got = 0;
      if (!now(g)) return 'end';
      now(g).enter?.(g);
      return 'next';
    }
    const more = s.count(g, events);
    if (!(more > 0)) return null;
    l.got = Math.min(s.need, l.got + more);
    if (l.got < s.need) return 'more';
    l.rest = 1.1;
    return 'done';
  }
  const spot = g => g.lesson.rest > 0 ? null : now(g)?.spot?.(g) || null;
  return { STEPS, COURSES, begin, run, team, inputs, steps, step, now, spot };
})();
