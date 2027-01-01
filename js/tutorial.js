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

  function begin(look) {
    const g = Rules.openYard({ type: 'sword', level: 5, look });
    const sword = Items.starter(1);
    Object.assign(g, { items: [sword], slots: [1, null, null], held: 0, nextItem: 2, lesson: { at: 0, got: 0, rest: 0 } });
    Object.assign(g.yard, { spar: false, item: 1 });
    STEPS[0].enter?.(g);
    return g;
  }
  const now = g => STEPS[g.lesson.at];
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
    if (!more) return null;
    l.got = Math.min(s.need, l.got + more);
    if (l.got < s.need) return 'more';
    l.rest = 1.1;
    return 'done';
  }
  const spot = g => g.lesson.rest > 0 ? null : now(g)?.spot?.(g) || null;
  return { STEPS, begin, step, now, spot };
})();
