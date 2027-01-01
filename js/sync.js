// Keeps everyone's screen in step in co-op. The leader's device runs the fight and sends what changed about twenty times a second.
// Loads after party.js, with no browser calls, so tests can run it in Node.
globalThis.Sync = (() => {
  const LISTS = ['foeShots', 'zones', 'fires', 'rocks', 'waves', 'puddles', 'young', 'rifts'], WORLD = ['time', 'area', 'arena', 'wave', 'won', 'spawnIn', 'wind', 'wiped', 'seed', 'twist'], RUN = ['code', 'seed', 'lives', 'time', 'over', 'won', 'coop', 'base', 'floors', 'most'];
  const MINE = ['shots', 'storms', 'orbits', 'fields', 'wires', 'meteors', 'totems', 'wells', 'domes', 'spells', 'moss', 'pets', 'drops'];
  const KIT = ['slots', 'armour', 'held', 'look', 'name', 'leaves', 'kills', 'blessings', 'stars', 'nextItem', 'lastLeaf', 'trial', 'boosts', 'restock', 'tags', 'kits'];
  // Things only the leader's side needs to know
  const SKIP = new Set(['dots', 'dotTick', 'wanted', 'way', 'wayWait', 'braced', 'fieldAt', 'bored', 'vx', 'vy', 'heard', 'pulse', 'hit', 'cut', 'met', 'rooting', 'told', 'wish', 'pressedAt', 'swungAt', 'auraTick', 'charges', 'ready', 'fused', 'trail', 'aided', 'ghost', 'torn', 'runner', 'goal', 'think']);
  const isItem = v => Array.isArray(v.trees) && v.rarity !== undefined && v.quirks, isMob = v => v.maxHp !== undefined && typeof v.kind === 'string';
  const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v);

  // ---------- Leader ----------
  // Numbers whatever has no id of its own, so both sides mean the same thing by it
  function packer() {
    const ids = new WeakMap(); let next = 1;
    const idOf = o => ids.get(o) || (ids.set(o, next), next++);
    let owner = new Map();
    function pack(v, depth = 0, raw = false) {
      if (v === undefined || typeof v === 'function' || depth > 7) return undefined;
      if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : v > 0 ? 1e9 : v < 0 ? -1e9 : 0;
      if (v === null || typeof v !== 'object') return v;
      if (v instanceof Set || v instanceof Map) return undefined;
      if (!raw && isItem(v)) return owner.has(v) ? { $i: owner.get(v) } : { $v: pack(v, depth + 1, true) };
      if (!raw && isMob(v)) return { $e: v.id };
      if (Array.isArray(v)) return v.map(o => pack(o, depth + 1) ?? null);
      const out = {};
      for (const k of Object.keys(v)) if (!SKIP.has(k)) { const p = pack(v[k], depth + 1); if (p !== undefined) out[k] = p; }
      return out;
    }
    const list = all => Object.fromEntries((all || []).map(o => [idOf(o), pack(o, 0, true)]));
    const pick = (from, keys) => { const out = {}; for (const k of keys) { const p = pack(from[k]); if (p !== undefined) out[k] = p; } return out; };
    // Everything the players need to draw the fight. What they all see is packed once, for everybody.
    function together(team) {
      const g = team[0];
      owner = new Map(team.flatMap(m => m.items.map(it => [it, `${m.seat}:${it.id}`])));
      const all = { w: pick(g, WORLD), run: pick(g.run, RUN), e: Object.fromEntries(g.enemies.map(e => [e.id, pack(e, 0, true)])), m: {}, more: g.queue ? g.queue.length : -1 };
      for (const k of LISTS) all[k] = list(g[k]);
      for (const m of team) {
        const mine = all.m[m.seat] = { kit: pick(m, KIT), hp: m.run.hp, choose: m.run.choose, fresh: m.run.fresh || 0, p: pack(m.player), i: Object.fromEntries(Items.equipped(m).map(o => [o.id, pack(o, 0, true)])) };
        for (const k of MINE) if (k !== 'drops') mine[k] = list(m[k]);
      }
      return all;
    }
    // One player's share of it. They see all of their own bag and drops, and only what the others are using.
    function view(team, seat, all = together(team)) {
      const m = team.find(o => o.seat === seat), mine = all.m[seat];
      if (!m) return all;
      return { ...all, m: { ...all.m, [seat]: { ...mine, i: Object.fromEntries(m.items.map(o => [o.id, mine.i[o.id] || pack(o, 0, true)])), drops: list(m.drops) } } };
    }
    return { together, view, events: all => all.map(e => pack(e)) };
  }

  // Only what is different. Undefined means nothing is.
  function diff(a, b) {
    if (a === b) return undefined;
    if (!plain(a) || !plain(b)) return !plain(a) && !plain(b) && JSON.stringify(a) === JSON.stringify(b) ? undefined : b;
    const out = {}; let any = false;
    for (const k of Object.keys(b)) { const d = diff(a[k], b[k]); if (d !== undefined) { out[k] = d; any = true; } }
    const gone = Object.keys(a).filter(k => !(k in b));
    if (gone.length) { out.$d = gone; any = true; }
    return any ? out : undefined;
  }
  const UNSAFE = new Set(['__proto__', 'constructor', 'prototype']);
  function merge(a, d) {
    if (!plain(d)) return d;
    const out = plain(a) ? a : {};
    if (Array.isArray(d.$d)) for (const k of d.$d) delete out[k];
    for (const k of Object.keys(d)) if (k !== '$d' && !UNSAFE.has(k)) out[k] = merge(out[k], d[k]);
    return out;
  }

  // ---------- Everyone else ----------
  // Builds a game out of what the leader sends. The same thing stays the same object, so the drawing code can follow it.
  function mirror(seat) {
    const world = Rules.create(null, 1), pool = new Map(), gone = { hp: 0, maxHp: 1, x: 0, y: 0, face: 0, kind: 'kilnback', state: 'rest', size: 1, tier: 0 };
    world.run = { code: 'TEAM', seed: 1, lives: 3, time: 0, over: false, won: false, coop: 'rogue', base: 1, floors: DATA.coop.least, most: 3 }; world.team = [];
    const members = {}; let raw = null, slid = 1, pace = 0.05;
    const sliding = new Set();
    const member = n => members[n] ||= Party.join(world, Rules.create(null, 1), +n);
    const get = key => { let o = pool.get(key); if (!o) pool.set(key, o = {}); return o; };
    function open(v) {
      if (v === null || typeof v !== 'object') return v;
      if (Array.isArray(v)) return v.map(open);
      if (v.$i) return pool.get(`i${v.$i}`) || Items.starter(0);
      if (v.$e !== undefined) return pool.get(`e${v.$e}`) || gone;
      if (v.$v) return Items.readItem(v.$v, 0) || Items.starter(0);
      return Object.fromEntries(Object.entries(v).map(([k, o]) => [k, open(o)]));
    }
    function fill(o, from, moves) {
      for (const k of Object.keys(o)) if (!(k in from) && k[0] !== '$') delete o[k];
      for (const k of Object.keys(from)) if (!moves || k !== 'x' && k !== 'y') o[k] = open(from[k]);
      if (!moves) return o;
      // Things glide to where they were last seen, unless they jumped.
      if (o.x === undefined || Math.hypot(from.x - o.x, from.y - o.y) > 70) { o.x = from.x; o.y = from.y; delete o.$a; sliding.delete(o); } // An old $a would drag them back to where they were
      else if (o.x !== from.x || o.y !== from.y) { o.$a = [o.x, o.y, from.x, from.y]; sliding.add(o); }
      else { delete o.$a; sliding.delete(o); }
      return o;
    }
    const all = (key, map, moves = true) => Object.entries(map || {}).map(([id, from]) => fill(get(key + id), from, moves));

    function apply(patch, wait) {
      raw = merge(raw, patch); pace = pace * 0.8 + Math.min(0.2, Math.max(0.02, wait || 0.05)) * 0.2; slid = 0;
      Object.assign(world, raw.w); Object.assign(world.run, raw.run);
      const used = new Set();
      // Items first and then mobs, because everything else points at them
      for (const [n, m] of Object.entries(raw.m)) { const g = member(n); g.items = Object.entries(m.i).map(([id, it]) => { const o = fill(get(`i${n}:${id}`), it); o.id = +id; return o; }); }
      for (const id of Object.keys(raw.e)) get(`e${id}`);
      world.enemies = all('e', raw.e);
      for (const k of LISTS) world[k] = all(k, raw[k]);
      world.queue = raw.more < 0 ? null : Array.from({ length: raw.more }, () => ({}));
      for (const [n, m] of Object.entries(raw.m)) {
        const g = member(n);
        for (const [k, v] of Object.entries(m.kit)) g[k] = open(v);
        g.run.hp = m.hp; g.run.choose = m.choose; g.run.fresh = m.fresh;
        const p = get(`p${n}`); fill(p, m.p, true); g.player = p;
        for (const k of MINE) g[k] = all(`${n}${k}`, m[k]);
      }
      world.team = Object.keys(raw.m).map(n => members[n]);
      if (pool.size > 900) { // Forget whatever has gone
        for (const l of [world, ...world.team]) for (const v of Object.values(l)) if (Array.isArray(v)) for (const o of v) used.add(o);
        for (const m of world.team) used.add(m.player);
        for (const [k, o] of pool) if (!used.has(o)) pool.delete(k);
      }
      Items.light(world);
      return members[seat];
    }
    // Moves everything a little further along. Your own hero is moved by your own input instead.
    function glide(dt, me) {
      slid = Math.min(1.25, slid + dt / pace);
      world.time += dt;
      for (const o of sliding) if (o !== me) { const [a, b, x, y] = o.$a; o.x = a + (x - a) * slid; o.y = b + (y - b) * slid; }
    }
    const events = list => (Array.isArray(list) ? list : []).map(open).filter(e => e && typeof e.type === 'string');
    return { apply, glide, events, get raw() { return raw; } };
  }

  // ---------- Messages ----------
  // Anything long goes in pieces, because a single message can only hold so much.
  const PIECE = 12000;
  const split = text => { const out = []; for (let i = 0; i < text.length || !i; i += PIECE) out.push((i + PIECE < text.length ? '+' : '.') + text.slice(i, i + PIECE)); return out; };
  function joiner(most, done) {
    let held = '';
    return piece => {
      if (typeof piece !== 'string') return;
      held += piece.slice(1);
      if (held.length > most) { held = ''; return; }
      if (piece[0] !== '.') return;
      const text = held; held = '';
      let msg = null; try { msg = JSON.parse(text); } catch { return; }
      if (msg && typeof msg === 'object') done(msg);
    };
  }
  // What a player pressed, cleaned up, since it came from somewhere else
  const near = (v, most) => Number.isFinite(v) ? Math.max(-most, Math.min(most, v)) : 0;
  const readInput = m => ({ seq: Items.num(m.s), x: near(m.x, 1), y: near(m.y, 1), hold: !!m.h, attack: !!m.a, dash: !!m.d, aim: Number.isFinite(m.aim) ? near(m.aim, 7) : null, cast: Number.isInteger(m.c) && m.c >= 0 && m.c < 12 ? m.c : null, castAim: Number.isFinite(m.ca) ? near(m.ca, 7) : null });

  return { packer, diff, merge, mirror, split, joiner, readInput };
})();
