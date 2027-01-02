// Playing with friends: rooms, who is in them, and passing the fight between devices.
// The leader's device runs the whole fight. Everyone else sends what they press and draws what comes back.
// Devices talk to each other directly. A public PeerJS server only introduces them. Loads before main.js, which hands over what this needs.
globalThis.CoopRoom = ({ $, now, use, banner, start, stop, mainSave, bankInto, myName, iconUrl, sound, moved, press, learn, learned }) => {
  const VERSION = 18, PENDING = 'pixelrifts-prize', PREFIX = 'riftvale-coop-', LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', SAY = 1 / 20, HEAR = 1 / 30, LOST = 20000;
  const SECURE = globalThis.isSecureContext !== false && globalThis.top === globalThis.self && 'RTCPeerConnection' in globalThis;
  let peer = null, room = null, note = '', busy = false, home = null;
  // room: { code, lead, seat, mode, players: [{ seat, name, look, level, here }], links: Map(seat → link), team, mirror, playing, haul, banked, end }. end: { offers, trial, times, won } is the choice of reward, made on your own device
  const escape = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), n => LETTERS[n % LETTERS.length]).join('');
  const cleanCode = text => String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  const HOME = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  let typed = cleanCode((/[#&]team=([^&]+)/.exec(location.hash) || [])[1]);

  // ---------- Links ----------
  let library = null;
  const loadPeer = () => library ||= new Promise((done, fail) => {
    if (globalThis.Peer) { done(); return; }
    const s = Object.assign(document.createElement('script'), { src: 'js/peerjs.min.js', onload: () => done(), onerror: () => { library = null; fail(new Error('script')); } });
    document.head.append(s);
  });
  function link(conn, most, hear, shut) {
    const l = { conn, at: performance.now(), queue: [], open: true };
    const join = Sync.joiner(most, m => { l.at = performance.now(); try { hear(m, l); } catch (e) { console.warn('coop', e); } });
    conn.on('data', join);
    const end = () => { if (l.open) { l.open = false; shut(l); } };
    conn.on('close', end); conn.on('error', end);
    l.send = m => { if (!conn.open) return; try { for (const piece of Sync.split(JSON.stringify(m))) conn.send(piece); } catch {} };
    l.full = () => (conn.dataChannel?.bufferedAmount || 0) > 250000;
    l.close = () => { l.open = false; setTimeout(() => conn.close(), 200); };
    return l;
  }
  const WHY = { 'peer-unavailable': 'There’s no room with that code. Check it with your friend.', 'browser-incompatible': 'This browser can’t connect to friends.', network: 'Can’t reach the server that introduces you. Your network may block it.' };
  async function connect(id) {
    await loadPeer();
    return new Promise((done, fail) => {
      const p = new Peer(id, globalThis.RIFT_BROKER || undefined), late = setTimeout(() => { p.destroy(); fail({ type: 'network' }); }, 15000);
      p.on('open', () => { clearTimeout(late); done(p); });
      p.on('error', e => { clearTimeout(late); fail(e); });
      p.on('disconnected', () => { if (!p.destroyed && peer === p) setTimeout(() => { if (!p.destroyed && p.disconnected) try { p.reconnect(); } catch {} }, 3000); });
    });
  }

  const me = () => ({ v: VERSION, name: myName(), save: mainSave() });
  function player(seat, hello) {
    const g = Rules.create(Rules.readSave(hello.save), 1);
    return { seat, name: Rules.cleanName(hello.name).trim() || `Player ${seat + 1}`, look: g.look, level: Math.max(...Items.equipped(g).map(i => i.level)), sets: pieces(g), save: hello.save };
  }
  const pieces = g => Object.fromEntries(Object.keys(DATA.sets).map(s => [s, Items.auraStep(g, s)]));
  const setsText = sets => Object.keys(DATA.sets).filter(s => sets?.[s]).map(s => `, ${sets[s]} ${DATA.sets[s].name}`).join('');
  const shown = p => ({ seat: p.seat, name: p.name, look: p.look, level: p.level, sets: p.sets });
  const tell = m => { for (const l of room.links.values()) l.send(m); };
  const tellRoom = () => { tell({ t: 'room', players: room.players.map(shown), mode: room.mode, floors: room.floors }); draw(); };

  // ---------- Leading ----------
  async function host() {
    if (busy) return;
    busy = true; note = 'Opening a room…'; draw();
    for (let i = 0; i < 3 && !room; i++) {
      const code = newCode();
      try {
        peer = await connect(PREFIX + code);
        room = { code, lead: true, seat: 0, mode: 'gear', floors: DATA.coop.least, players: [player(0, me())], links: new Map(), playing: false };
        peer.on('connection', greet);
        note = '';
      } catch (e) { note = WHY[e.type] || (e.type === 'unavailable-id' ? '' : WHY.network); if (e.type !== 'unavailable-id') break; }
    }
    busy = false; draw();
  }
  function greet(conn) {
    const l = link(conn, 4000000, (m, l) => hear(m, l), l => { if (l.seat !== undefined && room?.links.get(l.seat) === l) goodbye(l.seat); });
    const refuse = why => { l.send({ t: 'no', why }); setTimeout(() => l.close(), 400); };
    function hear(m, l) {
      if (!room?.lead) return;
      if (m.t === 'hello' && l.seat === undefined) {
        if (m.v !== VERSION) return refuse('One of you has an older version of the game. Both refresh the page and try again.');
        if (room.playing) return refuse('They’ve already set off. Ask them to tell you when they’re back.');
        const seat = [1, 2, 3].find(n => !room.players.some(p => p.seat === n));
        if (!seat || room.players.length >= DATA.coop.most) return refuse('That room is full.');
        let who; try { who = player(seat, m); } catch { return refuse('Your save couldn’t be read.'); }
        l.seat = seat; room.links.set(seat, l); room.players.push(who);
        l.send({ t: 'yes', seat, code: room.code }); sound('slot'); tellRoom();
        return;
      }
      if (l.seat === undefined) return;
      if (m.t === 'save' && !room.playing) { const at = room.players.findIndex(p => p.seat === l.seat); try { room.players[at] = player(l.seat, m); } catch {} tellRoom(); }
      if (m.t === 'in' && room.playing) { const got = Sync.readInput(m), was = l.input || {}; l.input = { ...got, attack: got.attack || was.attack, dash: got.dash || was.dash, cast: got.cast ?? was.cast ?? null, castAim: got.cast !== null ? got.castAim : was.castAim ?? null, aim: got.aim ?? (was.attack ? was.aim : null) }; }
      if (m.t === 'do' && room.playing) obey(l.seat, m);
      if (m.t === 'again' && room.playing) l.sent = null;
      if (m.t === 'bye') { l.open = false; goodbye(l.seat); }
    }
    conn.on('open', () => { l.at = performance.now(); });
  }
  function goodbye(seat) {
    const who = room.players.find(p => p.seat === seat);
    room.links.get(seat)?.close(); room.links.delete(seat);
    room.players = room.players.filter(p => p.seat !== seat);
    if (room.playing && !now().run.over) { Party.leave(room.team, seat); room.team = now().team; if (who) banner(`${who.name} has left`, 'The rest of you carry on'); }
    tellRoom();
  }
  function setOff() {
    if (!room?.lead || room.playing) return;
    // Your own save may have changed since the room opened.
    room.players[0] = player(0, me());
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const players = [...room.players].sort((a, b) => a.seat - b.seat);
    const team = Party.start(players, { mode: room.mode, seed, floors: room.floors });
    // Seats have gaps when somebody left the room, so number the team the same way as the links.
    team.forEach((m, i) => { m.seat = players[i].seat; });
    Object.assign(room, { playing: true, packer: Sync.packer(), team, owed: 0, wait: 0, banked: false, end: null });
    for (const l of room.links.values()) Object.assign(l, { sent: null, queue: [], input: null, at: performance.now() });
    tell({ t: 'go', mode: room.mode });
    enter(team[0]);
  }
  // Things other players do in their bags, carried out here. Only these, and only on their own gear.
  const ACTS = new Set(['useKit', 'equip', 'unequip', 'swap', 'keep', 'choose', 'others', 'buy', 'reroll', 'openTree', 'repair', 'levelUp', 'feed', 'hunt', 'ascend', 'reforge', 'breakDown', 'gift', 'borrow', 'restock', 'browse']);
  const AT_HOME = new Set(['buy', 'reroll', 'openTree', 'repair', 'levelUp', 'feed', 'ascend', 'reforge', 'breakDown', 'clearOut', 'bless', 'openCache']);
  function obey(seat, { name, args }) {
    const g = room.team.find(m => m.seat === seat);
    if (!g || !ACTS.has(name) || !Array.isArray(args) || args.length > 4 || !args.every(a => a === null || Number.isFinite(a) || typeof a === 'string' && a.length < 24)) return;
    if (g.run.coop === 'gear' && AT_HOME.has(name)) return;
    if (name === 'unequip' && !(Number.isInteger(args[0]) || Object.hasOwn(DATA.parts, args[0]))) return;
    const rand = () => Rules.random(g);
    if (name === 'swap') Rules.swap(g, args[0]); else own[name](g, ...args.map(a => a === null ? rand : a), rand);
  }

  // ---------- Joining ----------
  async function join(code) {
    code = cleanCode(code);
    if (busy) return;
    if (code.length < 5) { note = 'Room codes have five letters or numbers.'; draw(); return; }
    busy = true; note = 'Looking for the room…'; draw();
    try {
      peer = await connect(undefined);
      await new Promise((done, fail) => {
        const late = setTimeout(() => fail({ type: 'slow' }), 20000), conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'raw' });
        peer.on('error', e => { clearTimeout(late); fail(e); });
        const l = link(conn, 4000000, m => {
          if (m.t === 'no') { clearTimeout(late); fail({ why: String(m.why).slice(0, 160) }); return; }
          if (m.t === 'yes') { clearTimeout(late); room = { code, lead: false, seat: m.seat, mode: 'gear', floors: DATA.coop.least, players: [], link: l, playing: false }; done(); return; }
          if (room) listen(m);
        }, () => { fail({ type: 'slow' }); if (room && !room.lead) lost('The leader closed the room.'); });
        conn.on('open', () => l.send({ t: 'hello', ...me() }));
      });
      note = '';
    } catch (e) { note = e.why || WHY[e.type] || 'The connection didn’t work. Some school and office networks stop devices from talking to each other, so try another network or a phone hotspot.'; peer?.destroy(); peer = null; room = null; }
    busy = false; draw();
  }
  function listen(m) {
    if (m.t === 'room') { room.players = (Array.isArray(m.players) ? m.players : []).slice(0, 4).map(p => ({ seat: Items.num(p.seat, 3), name: Rules.cleanName(p.name), look: p.look && typeof p.look === 'object' ? p.look : {}, level: Items.num(p.level, 999), sets: Object.fromEntries(Object.keys(DATA.sets).map(s => [s, Items.num(p.sets?.[s], 11)])) })); room.mode = m.mode === 'rogue' ? 'rogue' : 'gear'; room.floors = Party.cleanFloors(m.floors); draw(); }
    if (m.t === 'go') { settlePrize(); Object.assign(room, { mirror: Sync.mirror(room.seat), haul: null, end: null, banked: false, moves: [], seq: 0, wait: 0, heard: performance.now(), playing: true, entered: false }); }
    if (m.t === 'now' && room.playing && room.mirror) {
      const at = performance.now(), mine = room.game?.player, was = mine && { x: mine.x, y: mine.y };
      let g;
      // If a message went missing, start over from a full one.
      try { g = room.mirror.apply(m.d ?? {}, (at - room.heard) / 1000); } catch { room.mirror = Sync.mirror(room.seat); room.link.send({ t: 'again' }); return; }
      room.heard = at;
      if (!g) return;
      room.game = g; settle(g, m.k, was);
      if (!room.entered) { room.entered = true; enter(g); }
      g.events.push(...room.mirror.events(m.ev));
      moved();
    }
    if (m.t === 'haul') { room.haul = m.haul; if (m.last) takeHome(); }
    if (m.t === 'end') lost('The leader left.');
    if (m.t === 'wait') room.heard = performance.now();
  }
  // You move the moment you press something. When the leader's answer comes, whatever they haven't seen yet is played again on top of it.
  function settle(g, seen, was) {
    const p = g.player;
    room.moves = room.moves.filter(q => q.seq > seen);
    const [x, y] = [g.player.$a?.[2] ?? p.x, g.player.$a?.[3] ?? p.y], spot = { x, y };
    if (!(p.dead > 0)) for (const q of room.moves) Rules.walk(g, spot, q.dx, q.dy);
    if (!was || Math.hypot(was.x - spot.x, was.y - spot.y) > 60) { p.x = spot.x; p.y = spot.y; room.off = { x: 0, y: 0 }; }
    else { p.x = was.x; p.y = was.y; room.off = { x: spot.x - was.x, y: spot.y - was.y }; }
  }
  function lost(why) {
    if (!room) return;
    const playing = room.playing;
    if (playing) { takeHome(); settlePrize(); }
    const kept = room.kept;
    close();
    note = why;
    if (playing) { leaveFight(); banner('The team has split up', kept ? 'You kept what you found' : why); }
    draw();
  }

  // ---------- During the fight ----------
  // In a co-op fight, whatever changes your gear has to happen on the leader's device. Upgrades wait until you're home, unless it's a roguelite.
  const own = {};
  const wrap = (from, name) => {
    const was = own[name] = from[name];
    from[name] = (g, ...args) => {
      if (!room?.playing || g !== now() || !g.run?.coop) return was(g, ...args);
      if (g.run.coop === 'gear' && AT_HOME.has(name)) { banner('Upgrades wait until you’re home', 'You can still swap what you’re wearing'); return false; }
      if (room.lead) return was(g, ...args);
      if (!ACTS.has(name)) return false;
      if (name === 'swap' && (args[0] === g.held || !Items.isWeapon(Items.find(g, g.slots[args[0]])))) return false;
      room.link.send({ t: 'do', name, args: args.map(a => typeof a === 'function' ? null : a) });
      return true;
    };
  };
  for (const name of new Set([...ACTS, ...AT_HOME])) if (name !== 'swap') wrap(name in Trial ? Trial : Items, name);
  wrap(Rules, 'swap');

  function enter(g) { home = null; use(g); $('room').close(); start(); banner(DATA.coop.modes[g.run.coop].name, `${g.run.floors} floors, and a boss at the end. Stay close!`); }
  // One turn of the clock on the leader's device
  function lead(dt, mine) {
    const team = room.team, g = team[0], inputs = [];
    inputs[0] = mine;
    for (const [seat, l] of room.links) inputs[seat] = l.input || undefined;
    Rules.step(g, inputs, dt);
    for (const l of room.links.values()) if (l.input) l.input = { ...l.input, attack: false, dash: false, cast: null, aim: l.input.hold ? l.input.aim : null };
  }
  function gather(events) { if (events.length) for (const l of room.links.values()) l.queue.push(...events); }
  function share(dt) {
    room.wait -= dt;
    if (room.wait > 0) return;
    room.wait = SAY;
    const g = room.team[0], over = g.run.over, at = performance.now();
    let all = null;
    for (const [seat, l] of [...room.links]) {
      if (at - l.at > LOST) { goodbye(seat); continue; }
      if (l.full() && !over) continue;
      const v = room.packer.view(g.team, seat, all ||= room.packer.together(g.team)), d = Sync.diff(l.sent, v), ev = room.packer.events(l.queue.slice(-150));
      l.sent = v; l.queue = [];
      l.send({ t: 'now', d, ev, k: l.input?.seq || 0 });
    }
  }
  // What everyone would take home if it ended now. It goes out after every floor, so nobody loses much if the leader's device gives up.
  function hauls(last) { for (const [seat, l] of room.links) { const m = room.team[0].team.find(o => o.seat === seat); if (m) l.send({ t: 'haul', haul: Party.haul(m), last }); } if (last) { room.haul = Party.haul(now()); takeHome(); } }
  function takeHome() {
    if (!room || room.banked || !room.haul) return;
    room.banked = true;
    room.kept = bankInto(room.haul);
    const offers = (Array.isArray(room.haul.prizes) ? room.haul.prizes : []).slice(0, 5).map(raw => Items.readItem(raw, 0)).filter(it => it && Items.type(it).aura);
    if (offers.length) { room.end = { offers, trial: Items.num(room.haul.trial, 1e5), times: 0, got: null }; hold(); }
  }
  // Choosing a reward happens on your own device, so nobody has to wait for anybody and nothing is lost if the leader goes.
  // Until you've chosen, the rewards are written down, in case the page closes.
  const hold = () => { try { if (room?.end && !room.end.got) localStorage.setItem(PENDING, JSON.stringify(room.end.offers)); else localStorage.removeItem(PENDING); } catch {} };
  const mine = () => Rules.create(Rules.readSave(mainSave()), 1);
  function pickPrize(n) {
    const end = room?.end, it = end && !end.got && end.offers[n];
    if (!it) return false;
    end.got = bankInto({ prize: it }).prize; hold();
    return true;
  }
  function rerollPrizes() {
    const end = room?.end, cost = end && Trial.rerollCost(end.times);
    if (!end || end.got || end.trial < cost) return false;
    end.trial -= cost; end.times++;
    end.offers = Items.prizes(mine(), Math.random, room.floors); hold();
    return true;
  }
  // Somebody who leaves without choosing gets the best of the five.
  function settlePrize() { const end = room?.end; if (end && !end.got) pickPrize(end.offers.indexOf(Items.bestPrize(mine(), end.offers))); }
  // The page closed last time before a reward was chosen
  function rescue() {
    let list = null;
    try { list = JSON.parse(localStorage.getItem(PENDING)); localStorage.removeItem(PENDING); } catch {}
    const offers = (Array.isArray(list) ? list : []).slice(0, 5).map(raw => Items.readItem(raw, 0)).filter(it => it && Items.type(it).aura);
    return offers.length ? bankInto({ prize: Items.bestPrize(mine(), offers) }).prize : null;
  }

  // Called for every frame of a co-op fight, with a way to read the controls
  let owed = 0;
  function frame(dt, read, step) {
    if (!room) return;
    if (room.lead) {
      owed = Math.min(0.25, owed + dt);
      while (owed >= step) { lead(step, read()); owed -= step; }
      const g = room.team[0];
      gather(g.events);
      if (g.events.some(e => e.type === 'floor')) hauls(false);
      if (g.run.over && !room.banked) { share(1); hauls(true); }
      share(dt);
      return;
    }
    const g = room.game;
    if (!g) return;
    if (performance.now() - room.heard > LOST) { lost('The leader’s device stopped answering.'); return; }
    room.mirror.glide(dt, g.player);
    const input = read(), p = g.player, held = room.held ||= { attack: false, dash: false, cast: null, castAim: null, aim: null };
    held.attack ||= input.attack; held.dash ||= input.dash; if (input.aim !== null) held.aim = input.aim;
    if (input.cast != null) { held.cast = input.cast; held.castAim = input.castAim; }
    if (!(p.dead > 0) && !g.run.choose && !g.run.over) {
      const len = Math.hypot(input.x, input.y), v = len > 0.15 ? Rules.walkSpeed(g) : 0, dash = p.dash > 0;
      const dx = dash ? Math.cos(p.dashDir) * DATA.player.dashSpeed * dt : len > 0.15 ? input.x / Math.max(1, len) * v * dt : 0, dy = dash ? Math.sin(p.dashDir) * DATA.player.dashSpeed * dt : len > 0.15 ? input.y / Math.max(1, len) * v * dt : 0;
      if (dash) p.dash = Math.max(0, p.dash - dt);
      if (dx || dy) { Rules.walk(g, p, dx, dy); room.moves.push({ seq: room.seq + 1, dx, dy }); if (room.moves.length > 200) room.moves.shift(); }
      if (len > 0.15 && !p.swing) { p.face = Math.atan2(input.y, input.x); p.moving = true; }
    }
    if (room.off) { const k = Math.min(1, dt * 10); p.x += room.off.x * k; p.y += room.off.y * k; room.off.x *= 1 - k; room.off.y *= 1 - k; }
    if ((room.wait -= dt) > 0) return;
    room.wait = HEAR; room.seq++;
    room.link.send({ t: 'in', s: room.seq, x: +input.x.toFixed(2), y: +input.y.toFixed(2), h: input.hold, a: held.attack, d: held.dash, aim: held.aim, c: held.cast, ca: held.castAim });
    room.held = null;
  }
  // The leader's browser slows down when its tab is hidden, which would freeze everybody. A worker keeps time instead.
  let clock = null;
  function whenHidden() {
    if (!room?.playing) return;
    if (!document.hidden) { clock?.terminate(); clock = null; return; }
    press(); // Let go of everything
    if (clock) return;
    try {
      clock = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 16)'], { type: 'text/javascript' })));
      let last = performance.now();
      clock.onmessage = () => { const at = performance.now(), dt = Math.min(0.1, (at - last) / 1000); last = at; if (room?.playing && document.hidden) moved(dt); };
    } catch {}
  }
  document.addEventListener('visibilitychange', whenHidden);
  addEventListener('pagehide', () => { if (!room) return; if (room.lead) tell({ t: 'end' }); else room.link.send({ t: 'bye' }); });

  // ---------- Afterwards ----------
  function leaveFight() { clock?.terminate(); clock = null; stop(); }
  // Back to the room together, with everything you won in your save
  function again() {
    if (!room) { leaveFight(); return; }
    settlePrize();
    room.playing = false; room.game = room.team = room.mirror = null;
    leaveFight();
    if (room.lead) { room.players[0] = player(0, me()); tellRoom(); } else room.link.send({ t: 'save', ...me() });
    open();
  }
  function close() {
    if (!room && !peer) return;
    if (room?.lead) { for (const l of room.links.values()) l.close(); } else if (room) { room.link.send({ t: 'bye' }); room.link.open = false; }
    const p = peer; peer = null; room = null; setTimeout(() => p?.destroy(), 500);
  }
  // Walking out keeps what you've found, but not the prize.
  function quit() {
    if (!room) return;
    const playing = room.playing;
    if (playing) { if (room.lead) { if (!room.banked) hauls(true); } else takeHome(); settlePrize(); }
    close();
    if (playing) leaveFight();
    draw();
  }

  // ---------- The room ----------
  const face = look => {
    const c = Object.assign(document.createElement('canvas'), { width: 24, height: 24 });
    c.getContext('2d').drawImage(Art.hero('down', 0, false, { ...DATA.look, ...look }), -8, -11);
    return c.toDataURL();
  };
  // What a run of this length gives
  const promise = n => {
    const odds = Items.prizeOdds(mine()), can = odds.map((o, i) => o > 0 && DATA.rarities[i].name.toLowerCase()).filter(Boolean), top = DATA.rarities[odds.indexOf(Math.max(...odds))].name.toLowerCase();
    return `Everyone chooses one of five pieces from the Aura, Angelic and Demonic sets${n > DATA.coop.least ? `, with <b>${Math.round(Items.shine(n) * 100)}% higher stats</b>` : ''}. How rare they are suits your own gear. Yours run from ${can[0]} to ${can.at(-1)}, and most are ${top}. You share ${DATA.coop.livesFor(n)} lives.${n > DATA.coop.least ? '' : ' Longer runs win stronger and rarer items.'}`;
  };
  const lengthHtml = () => `<div class="floors"><div><b id="floorsName">How many floors</b>${room.lead && !room.playing ? `<span class="count"><button data-floors="-5" aria-label="Five fewer floors">−</button><input id="floors" type="number" inputmode="numeric" min="${DATA.coop.least}" max="${DATA.coop.longest}" value="${room.floors}" aria-labelledby="floorsName"><button data-floors="5" aria-label="Five more floors">+</button></span>` : `<span class="count"><b>${room.floors}</b></span>`}</div><p id="promise">${promise(room.floors)}</p></div>`;
  function setFloors(n) { room.floors = Party.cleanFloors(n); tell({ t: 'room', players: room.players.map(shown), mode: room.mode, floors: room.floors }); $('promise').innerHTML = promise(room.floors); }
  function draw() {
    const box = $('room');
    if (!box.open) return;
    // Somebody joining shouldn't interrupt the leader's typing.
    const typing = document.activeElement?.id === 'floors' ? $('floors').value : null;
    paintRoom(box);
    if (typing !== null && $('floors')) { $('floors').value = typing; $('floors').focus(); }
  }
  function paintRoom(box) {
    const said = note ? `<p role="status" class="say">${escape(note)}</p>` : '';
    if (!room) {
      box.innerHTML = `<h2>Play with friends</h2><p>Up to four of you fight the same waves on your own devices. Whoever leads picks how many floors, and finishing them lets everyone choose a piece of <b>Aura, Angelic or Demonic gear</b>.</p>${SECURE ? '' : '<p class="say">This page can’t connect to friends. Open the game on its own website.</p>'}
        <div class="doors"><div><h3>Lead a team</h3><p>Open a room and share its code.</p><button data-room="host" ${busy || !SECURE ? 'disabled' : ''}>Open a room</button></div><div><h3>Join a friend</h3><label>Their room code<input id="roomCode" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${typed}"></label><button data-room="join" ${busy || !SECURE ? 'disabled' : ''}>Join</button></div></div>${said}<div class="acts"><button data-room="learn">${learned() ? 'Co-op tutorial' : 'Co-op tutorial, with a prize to choose'}</button><button data-room="shut">Close</button></div>${myName() ? '' : '<p class="soft">You haven’t picked a username yet. There’s a box for it under Your looks.</p>'}`;
      return;
    }
    const seats = Array.from({ length: DATA.coop.most }, (_, i) => room.players[i]);
    const modes = Object.entries(DATA.coop.modes).map(([id, m]) => `<button data-mode="${id}" class="${room.mode === id ? 'on' : ''}" aria-pressed="${room.mode === id}" ${room.lead && !room.playing ? '' : 'disabled'}><b>${m.name}</b><span>${m.text}</span></button>`).join('');
    box.innerHTML = `<div class="code"><div><h2>Room <b>${room.code}</b></h2><p>${room.lead ? 'Friends press “Play with friends” and type this code' : 'You’re in. The leader starts the fight'}</p></div>${room.lead ? '<button data-room="copy">Copy invite</button>' : ''}</div>
      <ul class="seats">${seats.map(p => p ? `<li class="${p.seat === room.seat ? 'me' : ''}"><img src="${face(p.look)}" alt=""><b>${escape(p.name)}</b><span>${p.seat === 0 ? 'Leader' : p.seat === room.seat ? 'You' : 'Ready'}, gear level ${p.level}${setsText(p.sets)}</span></li>` : '<li class="free"><span>Waiting for a friend</span></li>').join('')}</ul>
      <div class="modes" role="group" aria-label="What to bring">${modes}</div>${lengthHtml()}${said}
      <div class="acts">${room.lead ? `<button data-room="go" ${room.playing ? 'disabled' : ''}>${room.players.length > 1 ? 'Set off' : 'Set off alone'}</button>` : ''}<button data-room="quit">${room.playing ? 'Leave the fight' : 'Leave the room'}</button>${room.playing ? '<button data-room="shut">Back to the fight</button>' : ''}</div>`;
  }
  function open() { const box = $('room'); if (!box.open) box.showModal(); draw(); }
  async function invite() {
    const text = `Come and play Riftvale with me! Room code ${room.code}${HOME ? `: ${HOME}#team=${room.code}` : ''}`;
    try { await navigator.clipboard.writeText(text); note = 'Copied. Send it to your friends.'; } catch { note = text; }
    draw();
  }
  $('room').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.floors && room?.lead && !room.playing) { setFloors(room.floors + +b.dataset.floors); $('floors').value = room.floors; return; }
    if (b.dataset.mode && room?.lead && !room.playing) { room.mode = b.dataset.mode; tellRoom(); return; }
    ({ host, join: () => join($('roomCode').value), shut: () => { note = ''; $('room').close(); }, copy: invite, go: setOff, learn: () => { $('room').close(); learn(); }, quit: () => { note = ''; quit(); } })[b.dataset.room]?.();
  });
  $('room').addEventListener('change', e => { if (e.target.id === 'floors' && room?.lead) e.target.value = room.floors; });
  $('room').addEventListener('input', e => { if (e.target.id === 'floors' && room?.lead && !room.playing) setFloors(e.target.value); if (e.target.id === 'roomCode') typed = cleanCode(e.target.value); });
  $('room').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'roomCode') { e.preventDefault(); join(e.target.value); } });
  // Hiding the room with Escape doesn't close it. The button brings it back.
  setInterval(() => { if (room?.lead && !room.playing) { tell({ t: 'wait' }); const at = performance.now(); for (const [seat, l] of [...room.links]) if (!l.conn.open && at - l.at > LOST) goodbye(seat); } }, 4000);
  if (typed && SECURE) setTimeout(open, 300);

  return { pickPrize, rerollPrizes, rescue, get end() { return room?.end; }, open, frame, again, quit, get playing() { return !!room?.playing; }, get room() { return room; }, get kept() { return room?.kept; }, get lead() { return !!room?.lead; } };
};
