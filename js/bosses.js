// The five bosses who came after Odrun: what they are, where they're fought and how they fight.
// Loads after foes.js. Bosses() gives rules.js their behaviour, and bossart.js draws them.
// Every boss is tough until it's staggered, and each is staggered in a way of its own.
{
  const hall = { x: 320, y: 140, start: { x: 320, y: 270 }, stone: 0.6, cracked: 1.6, tier: 3 };
  const omen = level => ({ level, quiet: 5, each: 0.1, most: 0.6, warning: 6 });
  Object.assign(DATA.bosses, {
    pyraxis: { ...hall, name: 'Pyraxis, Inferno Dragon', text: 'Older than the mountain it sleeps in, and a much worse neighbour', hint: 'It can’t get up straight away after a dive', needs: { area: 'deepspine', wave: 10 }, minLevel: 16, star: 'dragonfire',
      omen: omen(16), hp: 1000, damage: 18, stagger: 3.6, breath: { time: 1.25, reach: 235, wide: 0.2 }, dive: 50, lines: ['Little spark.', 'BURN.', 'Warm… at last.'] },
    colossus: { ...hall, name: 'Colossus, Unseen Titan', text: 'So tall that nobody has ever seen its face. You are roughly the size of a crumb', hint: 'Hit its hand while it rests on the floor', needs: { area: 'deepspine', wave: 10 }, minLevel: 20, star: 'titanbone',
      omen: omen(20), hp: 920, damage: 20, stone: 1.1, cracked: 1.1, palm: 44, rest: 2.6, lines: ['A TICKLE.', 'WHERE DID YOU GO?', 'SMALL. BUT NOT WEAK.'] },
    malakar: { ...hall, name: 'Malakar, Rift Summoner', text: 'He never fights alone, which is either clever or a bit sad', hint: 'Beat everything he calls to break his shield', needs: { area: 'deepspine', wave: 10 }, minLevel: 13, star: 'riftglass',
      omen: omen(13), hp: 940, damage: 17, shield: 0.12, stagger: 4.2, lines: ['Come, all of you!', 'Every rift, open!', 'They… wanted to come home.'] },
    blight: { ...hall, y: 160, late: 32, name: 'Corrupt Yggdrasil', text: 'Something got into the roots. It would like to get into you as well', hint: 'Destroy the saplings to open its heart', needs: { area: 'deepspine', wave: 10 }, minLevel: 24, star: 'heartsap',
      omen: omen(24), hp: 960, damage: 15, shield: 0.35, stagger: 5.4, lines: ['It hurts.', 'IT HURTS.', 'Thank you.'] },
    chronarch: { ...hall, y: 196, name: 'Chronarch, Lord of Hours', text: 'It has all the time in the world, and none of it for you', hint: 'Dodge through its hands, and strike when they stop', needs: { area: 'deepspine', wave: 10 }, minLevel: 28, star: 'stillhour', start: { x: 320, y: 284 },
      omen: omen(28), hp: 1020, damage: 19, stagger: 3.6, hands: 118, rewind: 0.1, lines: ['Again.', 'Faster.', 'So that is… midnight.'] }
  });
  DATA.bosses.odrun.hint = 'Hit the boulders into him, and hide behind them';
  Object.assign(DATA.stars, {
    dragonfire: { name: 'Dragonfire', text: 'You deal 8% more damage', aid: { damage: 0.08 } },
    titanbone: { name: 'Titanbone', text: 'You take 6% less damage', aid: { resist: 0.06 } },
    riftglass: { name: 'Riftglass', text: 'Your mana refills 20% faster', aid: { mana: 0.2 } },
    heartsap: { name: 'Heartsap', text: 'You heal 1 health every second', aid: { regen: 1 } },
    stillhour: { name: 'Still Hour', text: 'Artefacts and pets recharge 12% faster', aid: { recharge: 0.12 } }
  });
  const body = { boss: true, tier: 3, speed: 0, xp: 400, moves: [], guide: {}, rest: 1, windup: 1 };
  Object.assign(DATA.mobs, {
    pyraxis: { ...body, name: DATA.bosses.pyraxis.name, hp: 1050, radius: 25, damage: 19, gear: { sword: 24, wyrm: 26, bow: 20, lens: 14, warplate: 18, helmet: 12 } },
    colossus: { ...body, name: DATA.bosses.colossus.name, hp: 960, radius: 26, damage: 22, gear: { hammer: 30, anchor: 26, totem: 18, sabatons: 18, boots: 10, chest: 12 } },
    malakar: { ...body, name: DATA.bosses.malakar.name, hp: 940, radius: 12, damage: 17, gear: { staff: 30, bell: 24, lens: 18, robe: 18, hat: 18 } },
    blight: { ...body, name: DATA.bosses.blight.name, hp: 1120, radius: 27, damage: 20, gear: { quickroot: 28, beehive: 24, bow: 16, totem: 14, waders: 12, hood: 12, leggings: 10 } },
    chronarch: { ...body, name: DATA.bosses.chronarch.name, hp: 1020, radius: 20, damage: 19, gear: { concertina: 24, crossbow: 22, ball: 18, bell: 16, kilt: 14, hat: 10, robe: 10 } },
    // Grown by Corrupt Yggdrasil. Its strength comes from the tree.
    sapling: { prop: true, name: 'Corrupt sapling', gear: {}, hp: 34, speed: 0, radius: 9, damage: 7, xp: 12, moves: [], windup: 0.7, wait: 3.2, shotSpeed: 95, guide: {} }
  });
  Object.assign(DATA.run, { bossEvery: 13 }); // One floor in every thirteen, and the code decides which

  const room = (x, y) => x < 11 || x > 28 || y < 6 || y > 18, corner = (x, y, n) => Math.min(x - 11, 28 - x) + Math.min(y - 6, 18 - y) < n;
  Object.assign(DATA.layouts, {
    pyraxis: (x, y) => room(x, y) ? '#' : (x === 11 || x === 28) && y > 8 ? '!' : '.',
    colossus: (x, y) => room(x, y) ? '#' : '.',
    malakar: (x, y) => room(x, y) || [14, 25].includes(x) && [10, 15].includes(y) ? '#' : '.',
    blight: (x, y) => room(x, y) ? '#' : corner(x, y, 3) && y > 12 ? '~' : '.',
    chronarch: (x, y) => room(x, y) || corner(x, y, 4) ? '#' : '.'
  });
}

globalThis.Bosses = ({ zone, foeShot, emit, random, dist, angleDiff, hurtPlayer, later, ignite, dropRock, summon, useMove }) => {
  const nearLine = (p, x, y, a, from, len, w) => { const dx = p.x - x, dy = p.y - y, along = dx * Math.cos(a) + dy * Math.sin(a); return along > from && along < len && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < w; };
  const inHall = (x, y, r = 0) => [Math.max(186 + r, Math.min(454 - r, x)), Math.max(110 + r, Math.min(294 - r, y))];
  // Shared by all five: speaks when it moves into its second and third phase, and hands out its next attack
  function phaseOf(g, e, k) {
    const b = DATA.bosses[e.kind], share = e.hp / e.maxHp, phase = share < 0.33 ? 2 : share < 0.66 ? 1 : 0;
    if (phase <= e.phase) return false;
    e.phase = phase; e.turn = 0;
    emit(g, 'speak', { x: e.away ? 320 : e.x, y: e.away ? 130 : e.y, text: b.lines[phase - 1] });
    return true;
  }
  const next = (e, orders) => { const o = orders[e.phase]; return o[e.turn++ % o.length]; };
  const when = (g, e, t, run) => later(g, t, () => { if (e.hp > 0 && e.state !== 'stunned' && g.enemies.includes(e)) run(); });
  function stagger(g, e) { e.state = 'stunned'; e.t = DATA.bosses[e.kind].stagger; e.act = null; g.zones = g.zones.filter(z => z.owner !== e || z.t < 0.05); emit(g, 'break', { x: e.x, y: e.y }); }
  const minions = (g, e) => g.enemies.filter(o => o !== e && o.hp > 0);

  return {
    // Breathes fire in a sweep, throws lava, and dives. The dive leaves it stuck on the floor.
    pyraxis(g, e, k, a) {
      const b = DATA.bosses.pyraxis, p = g.player;
      phaseOf(g, e, k);
      if (e.state === 'windup') {
        if (e.act === 'breath') { if (e.t > 0.35) e.aim = a.toPlayer; if (e.t <= 0) { e.state = 'charge'; e.t = b.breath.time; e.way = random(g) < 0.5 ? 1 : -1; e.drip = 0; emit(g, 'roar', { x: e.x, y: e.y }); } }
        else if (e.act === 'dive') {
          // Up in the air, with only its shadow to go by
          e.away = true; e.x = 320; e.y = -200;
          if (e.t > 0.75) { [e.sx, e.sy] = inHall(p.x, p.y, 20); if (e.t - a.dt <= 0.75) zone(g, e.sx, e.sy, b.dive, 0.75, e.dmg * 1.3, 'dragon', e); }
          if (e.t <= 0) { e.away = false; e.x = e.sx; e.y = e.sy; stagger(g, e); e.home = 1; }
        }
        return;
      }
      if (e.home && e.state === 'hunt') { e.home = 0; emit(g, 'grounded', { x: e.x, y: e.y }); e.x = b.x; e.y = b.y; e.wait = 1; }
      if (e.state === 'charge') {
        const k2 = 1 - e.t / b.breath.time, way = e.breath = e.aim + e.way * (k2 - 0.5) * (1.3 + e.phase * 0.25);
        if (nearLine(p, e.x, e.y, way, 10, b.breath.reach, 13) && hurtPlayer(g, e.dmg * 0.8, way, e, true)) ignite(g, e.dmg * 0.12);
        if ((e.drip -= a.dt) <= 0) { e.drip = 0.13; const d = 60 + random(g) * 150, [x, y] = [e.x + Math.cos(way) * d, e.y + Math.sin(way) * d]; if (x > 180 && x < 460 && y < 300) g.fires.push({ x, y, r: 9, life: 1.8, dmg: e.dmg * 0.25 }); }
        if (e.t <= 0) { e.breath = null; e.state = 'hunt'; e.act = null; e.wait = 1.1; }
        return;
      }
      if (e.state !== 'hunt' || e.wait > 0) return;
      const what = next(e, [['bombs', 'breath', 'dive', 'claw'], ['breath', 'bombs', 'claw', 'dive', 'embers'], ['embers', 'breath', 'dive', 'bombs', 'breath', 'claw']]);
      e.wait = [1.7, 1.4, 1.1][e.phase]; e.armed = 0.8;
      if (what === 'breath') { a.windup(); e.t = 0.95; e.act = 'breath'; }
      if (what === 'dive') { a.windup(); e.t = 1.9; e.act = 'dive'; [e.sx, e.sy] = [p.x, p.y]; emit(g, 'roar', { x: e.x, y: e.y }); }
      if (what === 'bombs') for (let i = 0; i < 4 + e.phase; i++) { const [x, y] = inHall(i ? p.x + (random(g) - 0.5) * 160 : p.x, i ? p.y + (random(g) - 0.5) * 110 : p.y); zone(g, x, y, 21, 0.95 + i * 0.13, e.dmg * 0.8, 'lava', e); }
      if (what === 'claw') for (let i = 0; i < 3; i++) when(g, e, i * 0.4, () => { e.armed = 0.5; for (let j = -1; j < 2; j++) { const w = Math.atan2(p.y - e.y, p.x - e.x), d = Math.max(50, dist(p, e)); zone(g, e.x + Math.cos(w + j * 0.24) * d, e.y + Math.sin(w + j * 0.24) * d, 17, 0.7, e.dmg, 'claw', e); } });
      if (what === 'embers') for (let r = 0; r < 1 + e.phase; r++) when(g, e, r * 0.65, () => { e.armed = 0.4; for (let i = 0; i < 9; i++) foeShot(g, e, 0.15 + i * 0.35 + r * 0.17, 'ember', 105); });
    },

    // All you ever see is a hand, a shadow, and two feet at the edge of the hall. The hand can only be hit while it's down.
    colossus(g, e, k, a) {
      const b = DATA.bosses.colossus, p = g.player;
      phaseOf(g, e, k);
      const lift = () => { e.away = true; e.act = null; e.x = 320; e.y = -200; };
      const press = (x, y, t = 0.9) => { [e.sx, e.sy] = inHall(x, y, 16); e.act = 'palm'; e.state = 'windup'; e.t = e.total = t; zone(g, e.sx, e.sy, b.palm, t, e.dmg, 'palm', e); };
      if (e.state === 'windup') {
        if (e.act === 'palm' && e.t <= 0) { e.away = false; e.x = e.sx; e.y = e.sy; e.state = 'rest'; e.t = b.rest - e.phase * 0.3; e.down = 'palm'; if (e.phase === 2) g.waves.push({ x: e.x, y: e.y, r: 40, speed: 120, dmg: e.dmg * 0.7, most: 190 }); }
        if (e.act === 'swat' && e.t <= 0) { e.away = false; e.state = 'charge'; e.t = 0.62; e.x = e.way > 0 ? 150 : 490; e.y = e.sy; emit(g, 'swing', { heavy: true }); }
        return;
      }
      if (e.state === 'charge') {
        e.x += e.way * 480 * a.dt;
        if (Math.abs(p.x - e.x) < 34 && Math.abs(p.y - e.y) < 30) hurtPlayer(g, e.dmg * 1.1, e.way > 0 ? 0 : Math.PI, e);
        if (e.t <= 0) { e.x = Math.max(205, Math.min(435, e.x)); e.state = 'rest'; e.t = b.rest * 0.8; e.down = 'swat'; emit(g, 'slam', { x: e.x, y: e.y, r: 34, kind: 'fist' }); }
        return;
      }
      if (e.state === 'rest') return;
      if (!e.away) { lift(); emit(g, 'puff2', { x: e.x, y: e.y }); e.wait = 0.8; }
      if (e.wait > 0) return;
      const what = next(e, [['palm', 'palm', 'stomp', 'swat'], ['swat', 'palm', 'poke', 'stomp', 'palm'], ['poke', 'swat', 'palm', 'stomp', 'swat', 'palm']]);
      e.wait = [1.1, 0.9, 0.7][e.phase];
      if (what === 'palm') press(p.x, p.y, 1.05 - e.phase * 0.08);
      if (what === 'swat') { e.act = 'swat'; e.state = 'windup'; e.t = e.total = 1.05 - e.phase * 0.1; e.way = random(g) < 0.5 ? 1 : -1; [, e.sy] = inHall(0, p.y, 14); }
      if (what === 'stomp') { e.stomp = 0.7; for (let i = 0; i <= e.phase; i++) when(g, e, 0.6 + i * 0.8, () => { e.stomp = i < e.phase ? 0.7 : 0; g.waves.push({ x: 320 + (i % 2 ? 60 : -60), y: 100, r: 14, speed: 130, dmg: e.dmg * 0.8 }); emit(g, 'tremor', { x: 320, y: 100 }); }); e.wait = 1.6 + e.phase * 0.8; }
      if (what === 'poke') { for (let i = 0; i < 5; i++) when(g, e, i * 0.36, () => { const [x, y] = inHall(p.x + p.vx * 0.05, p.y); zone(g, x, y, 23, 0.62, e.dmg * 0.8, 'poke', e); }); e.wait = 2.5; }
    },

    // Blinks about the hall. While anything he has summoned still stands, almost nothing gets through to him.
    malakar(g, e, k, a) {
      const b = DATA.bosses.malakar, p = g.player, help = minions(g, e), turned = phaseOf(g, e, k);
      e.face = a.toPlayer;
      if (e.called && !help.length && e.state !== 'windup') { e.called = false; e.guarded = false; stagger(g, e); return; }
      e.guarded = help.length > 0;
      const call = () => {
        e.called = true; e.act = 'call'; e.armed = 1.2;
        const kinds = Object.keys(DATA.mobs).filter(id => { const homes = Object.values(DATA.areas).filter(h => h.mobs[id]); return homes.length && !DATA.mobs[id].hover && !['skywyrm', 'parallax', 'stillwight'].includes(id) && Math.min(...homes.map(h => h.level)) <= Math.max(12, e.level); });
        for (let i = 0; i < 2 + e.phase; i++) { const w = i / (2 + e.phase) * 6.28 + 0.6, [x, y] = inHall(320 + Math.cos(w) * 95, 205 + Math.sin(w) * 62, 10); summon(g, kinds[Math.floor(random(g) * kinds.length)], x, y, e, 0.5); emit(g, 'warp', { x, y }); }
      };
      if (turned) { call(); return; }
      if (e.state !== 'hunt' || e.wait > 0) return;
      const what = next(e, [['call', 'orbs', 'bolts', 'fan'], ['orbs', 'bolts', 'call', 'fan', 'orbs'], ['fan', 'call', 'orbs', 'bolts', 'spiral']]);
      // Somewhere else, but never on top of you
      const spots = [[320, 140], [230, 150], [410, 150], [230, 262], [410, 262], [320, 200]].filter(([x, y]) => Math.hypot(x - p.x, y - p.y) > 70 && Math.hypot(x - e.x, y - e.y) > 20), at = spots[Math.floor(random(g) * spots.length)];
      emit(g, 'warp', { x: e.x, y: e.y }); [e.x, e.y] = at; emit(g, 'warp', { x: e.x, y: e.y });
      const aim = () => Math.atan2(p.y - e.y, p.x - e.x);
      e.wait = [2, 1.7, 1.4][e.phase]; e.armed = 0.9; e.act = 'cast';
      if (what === 'call' && !help.length) call(); else if (what === 'call') e.wait = 0.4;
      if (what === 'orbs') when(g, e, 0.45, () => { for (let i = 0; i < 10 + e.phase * 2; i++) foeShot(g, e, i * 6.28 / (10 + e.phase * 2), 'orb', 78); });
      if (what === 'bolts') for (let i = 0; i < 4 + e.phase; i++) when(g, e, i * 0.32, () => zone(g, p.x + p.vx * 0.12, p.y + p.vy * 0.12, 22, 0.75, e.dmg, 'bolt', e));
      if (what === 'fan') for (let r = 0; r < 2 + (e.phase > 0); r++) when(g, e, 0.4 + r * 0.42, () => { e.armed = 0.35; for (const off of [-0.4, 0, 0.4]) foeShot(g, e, aim() + off + (r % 2 ? 0.2 : 0), 'crescent', 135); });
      if (what === 'spiral') { for (let i = 0; i < 26; i++) when(g, e, 0.4 + i * 0.07, () => foeShot(g, e, i * 0.62, 'orb', 95)); e.wait = 3; e.armed = 2.2; }
    },

    // Rooted to the spot, but its roots go everywhere. Saplings feed it until they're cut down.
    blight(g, e, k, a) {
      const b = DATA.bosses.blight, p = g.player, young = minions(g, e), turned = phaseOf(g, e, k);
      if (e.grown && !young.length) { e.grown = false; e.guarded = false; stagger(g, e); return; }
      e.guarded = young.length > 0;
      if (e.guarded) e.hp = Math.min(e.maxHp * [1, 0.65, 0.32][e.phase], e.hp + e.maxHp * 0.0005 * young.length * a.dt);
      const sprout = () => { e.grown = true; e.armed = 1; for (let i = 0; i < 3 + (e.phase > 1); i++) { const n = 3 + (e.phase > 1), w = 0.35 + i / (n - 1) * 2.45; const [x, y] = inHall(e.x + Math.cos(w) * 118, e.y + 24 + Math.sin(w) * 52, 6); summon(g, 'sapling', x, y, e, 1); emit(g, 'slam', { x, y, r: 16, kind: 'thorn' }); } };
      if (turned) { sprout(); e.wait = 1.4; return; }
      if (e.state !== 'hunt' || e.wait > 0) return;
      const what = next(e, [['roots', 'petals', 'sprout', 'ring'], ['ring', 'roots', 'petals', 'snare'], ['snare', 'roots', 'petals', 'ring', 'sprout']]);
      e.wait = [2.1, 1.9, 1.6][e.phase]; e.armed = 1;
      const line = way => { for (let i = 0; i < 10; i++) { const d = 40 + i * 22, x = e.x + Math.cos(way) * d, y = e.y + 14 + Math.sin(way) * d; if (x > 180 && x < 460 && y > 100 && y < 302) zone(g, x, y, 14, 0.6 + i * 0.07, e.dmg, 'thorn', e); } };
      if (what === 'sprout') { if (young.length) e.wait = 0.3; else sprout(); }
      if (what === 'roots') for (let i = 0; i < 2 + e.phase; i++) when(g, e, i * 0.5, () => { const w = Math.atan2(p.y - e.y - 14, p.x - e.x); line(w); if (e.phase) { line(w + 0.5); line(w - 0.5); } });
      if (what === 'ring') for (let r = 0; r < 1 + e.phase; r++) when(g, e, r * 0.7, () => { const c = { x: p.x, y: p.y }; for (let i = 0; i < 9; i++) { const w = i * 0.698, [x, y] = inHall(c.x + Math.cos(w) * 46, c.y + Math.sin(w) * 38, -4); zone(g, x, y, 14, 0.75, e.dmg, 'thorn', e); } when(g, e, 0.45, () => zone(g, c.x, c.y, 26, 0.7, e.dmg, 'thorn', e)); });
      if (what === 'snare') { for (let i = 0; i < 3; i++) when(g, e, i * 0.45, () => zone(g, p.x, p.y, 24, 0.7, e.dmg * 0.5, 'snare', e)); when(g, e, 1.9, () => line(Math.atan2(p.y - e.y - 14, p.x - e.x))); e.wait = 2.8; }
      if (what === 'petals') { const n = 13 + e.phase * 5, way = random(g) < 0.5 ? 1 : -1; for (let i = 0; i < n; i++) when(g, e, i * 0.075, () => { foeShot(g, e, 0.2 + ((i * 0.37 * way) % 2.75 + 2.75) % 2.75, 'petal', 92); }); e.wait = 2.4; e.armed = n * 0.075; }
    },

    // Throws petals now and then until somebody cuts it down
    sapling(g, e, k, a) {
      if (e.state === 'hunt' && e.wait <= 0) a.windup();
      else if (e.state === 'windup' && e.t <= 0) { for (const off of [-0.25, 0.25]) foeShot(g, e, a.toPlayer + off, 'petal', k.shotSpeed); emit(g, 'spit', {}); e.state = 'hunt'; e.wait = k.wait + random(g); }
    },

    // A clock with hands that cut. They stop once it has struck all twelve hours.
    chronarch(g, e, k, a) {
      const b = DATA.bosses.chronarch, p = g.player;
      e.hand ??= -Math.PI / 2; e.spin ??= 1;
      if (phaseOf(g, e, k)) { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * b.rewind); e.spin *= -1; e.hour = 0; emit(g, 'rewind', { x: e.x, y: e.y }); }
      const pace = [0.75, 0.95, 1.15][e.phase] * e.spin;
      e.hand += pace * a.dt; e.short = (e.short ?? Math.PI / 2) - pace * 0.55 * a.dt;
      const cuts = nearLine(p, e.x, e.y, e.hand, 14, b.hands, 8) || nearLine(p, e.x, e.y, e.short, 14, b.hands * 0.66, 9) || e.phase === 2 && nearLine(p, e.x, e.y, e.hand + Math.PI, 14, b.hands, 8);
      if (cuts && g.time > (e.cut || 0) && hurtPlayer(g, e.dmg * 0.8, a.toPlayer + 1.57 * e.spin, e)) e.cut = g.time + 0.6;
      if (e.state !== 'hunt' || e.wait > 0) return;
      const what = next(e, [['gears', 'strike', 'slow'], ['strike', 'gears', 'slow', 'turn'], ['gears', 'strike', 'turn', 'slow']]);
      e.wait = [1.6, 1.3, 1][e.phase]; e.armed = 0.8;
      if (what === 'gears') for (let r = 0; r < 2 + e.phase; r++) when(g, e, r * 0.5, () => { for (let i = 0; i < 8; i++) foeShot(g, e, i * 0.785 + r * 0.39, 'gear', 88); });
      if (what === 'turn') { e.spin *= -1; emit(g, 'rewind', { x: e.x, y: e.y }); e.wait = 0.7; }
      if (what === 'slow') for (let i = 0; i < 3; i++) when(g, e, i * 0.4, () => zone(g, p.x, p.y, 27, 0.8, e.dmg * 0.6, 'chrono', e));
      if (what === 'strike') {
        // One, two, three… all the way to midnight, and then it has to be wound again.
        for (let i = 0; i < 12; i++) when(g, e, i * 0.24, () => { const w = -Math.PI / 2 + (i + 1) * Math.PI / 6 * e.spin; e.hour = i + 1; for (const d of [58, 96]) { const [x, y] = [e.x + Math.cos(w) * d * 1.12, e.y + Math.sin(w) * d * 0.86]; if (x > 178 && x < 462 && y > 98 && y < 302) zone(g, x, y, 21, 0.7, e.dmg, 'hour', e); } });
        when(g, e, 3.7, () => { e.hour = 0; stagger(g, e); });
        e.wait = 4.4;
      }
    }
  };
};
