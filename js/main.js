// Browser side: input, drawing, sound, interface and saving.
{
  const $ = id => document.getElementById(id);
  const view = $('view'), ctx = view.getContext('2d');
  let W = view.width, H = view.height;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { T, COLS, ROWS } = Rules, KEY = 'pixelrifts-save';

  // ---------- Saving ----------
  const readStore = () => { try { return Rules.readSave(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } };
  // Runs are kept apart, so nothing that happens in one can touch the main save.
  const RUN = 'pixelrifts-run', BEST = 'pixelrifts-best';
  const writeStore = () => { if (game.yard || game.run?.coop) return; try { localStorage.setItem(game.run ? RUN : KEY, JSON.stringify(Rules.toSave(game))); } catch {} };
  const readKey = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  let game = Rules.create(readStore(), Date.now() >>> 0);
  const inCoop = () => !!game.run?.coop;
  // Trial leaves grow in every kind of run, and replace Yggdrasil's until it's over
  const inRun = () => !!game.run;
  let running = false, resetArmed = false;
  const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

  // ---------- Input ----------
  const keys = new Set(), mouse = { x: W / 2, y: H / 2 }, stick = { x: 0, y: 0 };
  let casting = null, usingMouse = false;
  let attack = false, dash = false, aimMouse = false;
  const holding = new Set(); // Whatever is holding attack down: keys, the mouse or the touch button

  // Which key does what is up to the player: see settings.js.
  const MENUS = {
    mute: () => { setMuted(!Settings.muted); say(game.player, Settings.muted ? 'Sound off' : 'Sound on', '#d6f2ea', 1.2); },
    perks: () => showPerks(!perksOpen), items: () => game.yard || openAlmanac(), bag: () => game.yard || openGear(), mobs: () => game.yard || openGallery(),
    ...Object.fromEntries(Array.from({ length: DATA.kits }, (_, n) => [`kit${n + 1}`, () => wearKit(n)])),
    pause: () => coop.playing || (running ? pause() : start()), trial: () => inRun() && openTrial()
  };
  addEventListener('keydown', e => {
    if (/^(INPUT|SELECT)$/.test(e.target.tagName) || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    // Choices always go by number, whatever the numbers do in a fight.
    if (/^(Digit|Numpad)[1-9]$/.test(e.code) && !$('choices').hidden && (game.event || game.lesson?.offers || game.run?.choose || coop.end && !coop.end.got)) { if (!e.repeat) choose(e.code.at(-1) - 1); return; }
    const act = Settings.action(e.code), what = Settings.ACTIONS[act];
    if (!act || !running && e.code === 'Space' && e.target.closest('button,a,summary')) return;
    if (what.menu) { e.preventDefault(); if (!e.repeat) MENUS[act](); return; }
    if (!running) return;
    e.preventDefault();
    if (what.move) keys.add(Settings.clean(e.code));
    if (e.repeat) return;
    if (act === 'attack') { attack = true; holding.add(Settings.clean(e.code)); aimMouse = usingMouse = false; }
    if (act === 'dodge') dash = true;
    if (act === 'upgrade') buyNext();
    if (act === 'swap') cycle(1);
    if (what.slot !== undefined) useSlot(what.slot);
  });
  addEventListener('keyup', e => { const code = Settings.clean(e.code); keys.delete(code); holding.delete(code); });
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, e => holding.delete(e.pointerId));
  addEventListener('blur', () => running && pause());
  document.addEventListener('visibilitychange', () => document.hidden && running && pause());

  const track = e => {
    usingMouse = e.pointerType === 'mouse';
    const r = view.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width * W;
    mouse.y = (e.clientY - r.top) / r.height * H;
  };
  view.addEventListener('pointermove', e => { track(e); if (usingMouse && !(e.buttons & 1)) holding.delete('mouse'); });
  view.addEventListener('pointerdown', e => {
    if (!running) return;
    track(e);
    if (usingMouse) return;
    if (e.button === 2) dash = true; else { attack = true; holding.add(e.pointerId); aimMouse = false; }
  });
  // Pointer events only tell of the first button of a mouse, and you can dodge with the right one while the left is held.
  view.addEventListener('mousedown', e => {
    if (!running || !usingMouse) return;
    if (e.button === 2) dash = true; else { attack = true; holding.add('mouse'); aimMouse = true; }
  });
  addEventListener('mouseup', e => e.button !== 2 && holding.delete('mouse'));
  const cycle = way => { const all = game.slots.length; for (let n = 1; n < all; n++) if (Rules.swap(game, (game.held + way * n + all) % all)) return; };
  // Weapons come to hand, everything else goes off on the spot.
  const useSlot = i => { const it = Items.find(game, game.slots[i]); if (Items.isWeapon(it)) Rules.swap(game, i); else if (it) casting = i; };
  let wheelAt = 0;
  view.addEventListener('wheel', e => {
    if (!running) return;
    e.preventDefault();
    if (e.timeStamp - wheelAt > 160 && Math.abs(e.deltaY) > 3) { wheelAt = e.timeStamp; cycle(Math.sign(e.deltaY)); }
  }, { passive: false });
  view.addEventListener('contextmenu', e => e.preventDefault());

  // Sideways there is no room below the game, so the pad moves on top of it, under the pause screen.
  const sideways = matchMedia('(pointer:coarse) and (orientation:landscape)');
  const placePad = () => { sideways.matches ? $('cover').before($('pad')) : $('nav').after($('pad')); dropStick(); };
  sideways.addEventListener('change', placePad);
  const nub = $('stick').firstElementChild;
  const moveStick = e => {
    const r = $('stick').getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / 42, y = (e.clientY - r.top - r.height / 2) / 42;
    const n = Math.max(1, Math.hypot(x, y));
    stick.x = x / n; stick.y = y / n;
    nub.style.transform = `translate(${stick.x * 32}px,${stick.y * 32}px)`;
  };
  const dropStick = () => { stick.x = stick.y = 0; nub.style.transform = ''; };
  $('stick').addEventListener('pointerdown', e => { $('stick').setPointerCapture(e.pointerId); moveStick(e); });
  $('stick').addEventListener('pointermove', e => $('stick').hasPointerCapture(e.pointerId) && moveStick(e));
  $('stick').addEventListener('pointerup', dropStick);
  $('stick').addEventListener('pointercancel', dropStick);
  placePad();
  $('hitBtn').addEventListener('pointerdown', e => { attack = true; holding.add(e.pointerId); aimMouse = false; });
  $('dashBtn').addEventListener('pointerdown', () => { dash = true; });

  function readInput() {
    let x = stick.x, y = stick.y;
    for (const k of keys) { const way = Settings.ACTIONS[Settings.action(k)]?.move; if (way) { x += way[0]; y += way[1]; } }
    const input = { x, y, attack, dash, hold: holding.size > 0, aim: null };
    if (aimMouse) input.aim = Math.atan2(mouse.y + cam.y - game.player.y, mouse.x + cam.x - game.player.x);
    if (casting !== null) { input.cast = casting; input.castAim = usingMouse ? Math.atan2(mouse.y + cam.y - game.player.y, mouse.x + cam.x - game.player.x) : null; }
    attack = dash = false; casting = null;
    return input;
  }

  // ---------- Sound ----------
  // js/sounds.js makes them. This works out how loud, from which side, and what hit what.
  // Browsers only allow sound after a press or a click, so everything that starts the game calls this.
  const wakeSound = () => Sounds.wake();
  function hear(id, e = {}) {
    const p = game.player, dx = Number.isFinite(e.x) ? e.x - p.x : 0, dy = Number.isFinite(e.y) ? e.y - p.y : 0, far = Math.hypot(dx, dy);
    const foe = id === 'hit' || id === 'kill' ? game.enemies.find(o => o.id === e.id || o.x === e.x && o.y === e.y)?.kind : undefined;
    const as = id === 'pickup' && e.item?.rift ? 'rift' : id === 'pickup' && e.item && Items.isEthereal(e.item) ? 'rare' : id;
    Sounds.play(as, { ...e, hand: e.foe ? 'foe' : Items.held(game)?.type, foe, stone: inRun() }, Settings.loudness * Math.max(0.35, 1 - far / 700), dx / 320);
  }
  const SOUND = Object.fromEntries(Sounds.ids().map(id => [id, e => hear(id, e)]));

  // ---------- Effects ----------
  let bits = [], words = [], bolts = [], ghosts = [], rings = [], ghostArcs = [], rays = [], shake = 0, speech = null;
  const riftMote = p => ({ x: p.x + Math.random() * 20 - 10, y: p.y + Math.random() * 10 - 6, vx: Math.random() * 10 - 5, vy: -24, life: 0.6, col: Math.random() < 0.3 ? '#ffffff' : DATA.rift.colour });
  const burst = (x, y, cols, n, speed) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = speed * (0.3 + Math.random());
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.25 + Math.random() * 0.35, col: cols[i % cols.length] });
    }
  };
  function bolt(x, y, from) {
    const a = from || { x: x + 14, y: y - 130 }, pts = [[a.x, a.y]];
    for (let i = 1; i < 8; i++) pts.push([a.x + (x - a.x) * i / 8 + (Math.random() - 0.5) * 16, a.y + (y - a.y) * i / 8 + (Math.random() - 0.5) * 8]);
    pts.push([x, y]);
    bolts.push({ pts, life: 0.18 });
  }
  const KIND = { sword: '#fff6c9', blocked: '#c9bfae', storm: '#9df3ff', wave: '#8fe3ec', quake: '#f7d86c', moss: '#a4e060', orbit: '#ffe9a8', splinter: '#e3f3ff', gust: '#c5f5e2', void: '#c08cf5', boom: '#ffb03f', burning: '#ff8f3d', poisoned: '#b7e04a', ray: '#fff0b0', nova: '#ffd9f4', field: '#e6f7b0', spirit: '#f0d6ff', linked: '#a4e060' };
  let puffed = 0, beam = null;
  // Everyone in the fight, or only you
  const friends = () => game.team?.length ? game.team : [game], nameOf = seat => friends().find(m => m.seat === seat)?.name || 'Someone';
  // Draws something from each player's side, because it hangs on their own hero and gear
  const each = f => { const me = game; for (const m of friends()) { game = m; try { f(); } finally { game = me; } } };
  const mobName = e => `${DATA.rarities[e.tier].name} ${DATA.mobs[e.kind].name}`;
  let opened = null;
  const say = (e, text, col, life = 1.1) => words.push({ x: e.x, y: e.y - 20, text, life, col });
  // A symbol that floats up. "not" crosses it out, for things you're missing.
  const pop = (e, badge, not = false, life = 0.9) => words.push({ x: e.x, y: e.y - 22, badge, not, life });
  const EFFECT = {
    hit: e => { burst(e.x, e.y, ['#fff', '#f0a35e', '#f7d86c'], e.heavy ? 14 : 7, 120); shake = e.heavy ? 5 : 2; },
    clang: e => burst(e.x, e.y, ['#fff', '#c9bfae'], 5, 90),
    damage: e => words.push({ x: e.x + Math.random() * 10 - 5, y: e.y - 14, text: String(e.dmg), life: 0.6, col: KIND[e.kind] }),
    crit: e => { burst(e.x, e.y, ['#ffffff', '#f7d86c'], 12, 170); shake = Math.max(shake, 3); },
    execute: e => { burst(e.x, e.y, ['#c08cf5', '#ffffff', '#1b1524'], 18, 150); shake = Math.max(shake, 4); },
    spread: e => rings.push({ x: e.x, y: e.y, r: e.r, t: 0, col: e.col || '#b7e04a' }),
    lightning: e => { bolt(e.x, e.y, e.from); burst(e.x, e.y, ['#9df3ff', '#fff'], 8, 110); shake = Math.max(shake, 3); },
    hurt: e => { shake = 7; burst(e.x, e.y, ['#e8476f', '#fff'], 10, 100); words.push({ x: e.x, y: e.y - 14, text: String(e.dmg), life: 0.7, col: '#ff7d9b' }); },
    kill: e => { const last = views.get(e.id); if (last?.img) scene.part(last.img, e.x, e.y); burst(e.x, e.y, ['#ffffff', '#fff6c9'], 12, 130); shake = Math.max(shake, 5); },
    slam: e => scene.land(e),
    hop: e => { scene.mark('dust', e.x, e.y + 6, 14, 0.3); },
    unwound: e => scene.toss(e.x, e.y - 14, 8, ['#ffffff', '#c9d6e8'], { up: 40, float: true, speed: 20 }),
    laser: e => { rays.push({ x: e.x, y: e.y, to: e.to, col: '#ff4a5e', width: 7, life: 0.3 }); scene.toss(e.to.x, e.to.y, 6, ['#ff7d9b', '#ffffff'], { up: 70 }); shake = Math.max(shake, 5); },
    warp: e => { scene.mark('dust', e.x, e.y, e.small ? 10 : 20, 0.35, { col: '#a78bff' }); scene.toss(e.x, e.y - 6, e.small ? 5 : 14, ['#a78bff', '#2a1a4a', '#ff9fdc'], { up: 40, float: true }); },
    venom: e => { burst(e.x, e.y, ['#b7e04a', '#7fae2f'], 7, 45); },
    erupt: e => { scene.toss(e.x, e.y - 8, 18, ['#ffe27a', '#ff8f3d', '#e8543a'], { up: 210, speed: 50 }); shake = Math.max(shake, 5); },
    puff: e => { scene.mark('dust', e.x, e.y, 18, 0.4, { col: '#ffb03f' }); scene.toss(e.x, e.y, 10, ['#ff8f3d', '#ffe27a', '#8f8f8f'], { up: 60, float: true }); },
    note: e => rings.push({ x: e.x, y: e.y - 4, r: e.r, t: 0, col: ['#f4ead2', '#fff6c9', '#f7d86c', '#ffb469', '#ff8f3d'][Math.min(4, e.tempo)] }),
    lift: e => burst(e.x, e.y + 6, ['#ffffff', '#c5f5e2'], 18, 110),
    dance: e => { pop(e, 'stunned'); burst(e.x, e.y - 8, ['#ff7be0', '#f7d86c', '#7fd6b4'], 10, 80); },
    quake: e => { rings.push({ ...e, t: 0 }); shake = Math.max(shake, 4); },
    break: e => { shake = 7; burst(e.x, e.y, ['#fdf6e0', '#c9bfae', '#fff'], 20, 150); pop(e, 'broken'); },
    freeze: e => burst(e.x, e.y, ['#d6f1ff', '#fff'], 12, 70),
    heal: e => burst(e.x, e.y, ['#a9e36b'], 6, 40),
    empty: e => pop(e, 'arrow', true, 0.6),
    tired: e => { puffAt = performance.now() / 1000; if (performance.now() - puffed > 900) { puffed = performance.now(); pop(e, 'breath', true, 0.7); } },
    early: () => { earlyAt = performance.now() / 1000; },
    reel: e => burst(e.x, e.y - 26, ['#ffe27a', '#ffffff'], 3, 30),
    payout: e => {
      const [text, col] = { cherry: ['Cherries!', '#ff7d9b'], bell: ['Bells!', '#ffe27a'], clover: ['Clovers! Six sixes', '#a4e060'], coin: ['Coins!', '#f7d86c'], seven: ['JACKPOT!', '#ffffff'] }[e.won];
      say({ x: e.x, y: e.y - 30 }, text, col, 1.6);
      const big = e.won === 'seven'; shake = Math.max(shake, big ? 9 : 3);
      scene.toss(e.x, e.y - 20, big ? 46 : 10, big || e.won === 'coin' ? ['#f7d86c', '#ffe9a0', '#ffffff'] : [col, '#ffffff'], { up: big ? 130 : 60, speed: big ? 130 : 50 });
    },
    noTarget: e => pop(e, 'target', true, 0.7),
    noMana: e => { dryAt = performance.now() / 1000; pop(e, 'mana', true, 0.7); },
    move: e => pop({ x: e.x, y: e.y - 8 }, e.id),
    stolen: e => { burst(e.x, e.y, ['#f7d86c', '#c08cf5'], 12, 90); pop(e, 'mana', true); },
    refund: e => { burst(e.x, e.y, ['#c08cf5', '#f7d86c'], 24, 120); pop(e, 'mana'); },
    cast: e => {
      const col = { quickroot: '#a4e060', totem: '#e0a368', horn: '#c5f5e2', hourglass: '#f7d86c', starmap: '#c08cf5', spring: '#7fe0c0', demonbanner: '#ff6a3d', demonpact: '#e8274a' }[e.id];
      if (col) rings.push({ x: e.x, y: e.y, r: e.r, t: 0, col });
      if (e.id === 'horn') burst(e.x, e.y, ['#ffffff', '#c5f5e2'], 30, 260);
      if (e.id === 'smoke') for (let i = 0; i < 3; i++) scene.mark('dust', e.x + (i - 1) * 16, e.y + (i % 2) * 8, 30, 0.5, { col: '#8d8aa3' });
      if (e.id === 'comet') burst(e.x, e.y - 4, ['#ff8f3d', '#ffe27a', '#ffffff'], 22, 130);
      if (e.id === 'chalice' || e.id === 'demonpact') burst(e.x, e.y - 6, ['#e8274a', '#ff7d9b', '#ffffff'], 26, 110);
      if (e.id === 'demonbanner') { shake = Math.max(shake, 5); pop(e, 'taunt'); }
      if (e.id === 'angelhymn') for (const r of [40, 80, 130]) rings.push({ x: e.x, y: e.y - 4, r, t: 0, col: '#ffe27a' });
      if (e.id === 'lens') beam = { ...e, life: 0.35 };
    },
    hurl: e => { shake = Math.max(shake, 4); burst(e.x, e.y, ['#ffffff', '#c4ccd8'], 10, 120); },
    launch: e => { shake = Math.max(shake, 3); burst(e.x, e.y, ['#8ba59a', '#fff'], 8, 100); },
    shatter: e => { shake = Math.max(shake, 4); burst(e.x, e.y, ['#8ba59a', '#5f7b73', '#7fae52'], 18, 120); },
    sheltered: e => pop(e, 'guard'),
    tremor: () => { shake = 10; },
    boss: e => { shake = 9; banner(DATA.bosses[e.id].name, DATA.bosses[e.id].hint); note1.life = 4.5; },
    omen: e => { shake = 9; banner('The ground is shaking', `${DATA.bosses[e.id].name.split(/,? /)[0]} is coming, and there’s no way out of it`); note1.life = 5; },
    lastLeaf: e => { shake = 7; burst(e.x, e.y, ['#a9e36b', '#f7d86c', '#ffffff'], 40, 150); banner('Your last leaf holds', `It grows back in ${DATA.blessings.last.each} waves`); },
    rouse: e => { shake = 12; SOUND.roar(); burst(e.x, e.y, ['#fff6c9', '#ffb03f', '#ff5c5c'], 50, 190); for (let i = 0; i < 4; i++) scene.mark('sound', e.x, e.y - 10, 50 + i * 30, 0.6, { t: -i * 0.07, col: '#ffe9a0' }); },
    roar: e => { shake = Math.max(shake, 9); for (let i = 0; i < 3; i++) scene.mark('sound', e.x, e.y - 14, 34 + i * 22, 0.5, { t: -i * 0.08, col: '#ffb03f' }); },
    feather: e => { rings.push({ x: e.x, y: e.y - 4, r: 24, t: 0, col: '#fff6c9' }); scene.toss(e.x, e.y - 18, 9, ['#ffffff', '#fff6c9', '#ffe27a'], { up: 30, float: true, speed: 26 }); },
    torn: e => scene.toss(e.x, e.y - 8, 7, ['#f4ead2', '#ffffff', '#d8c9a4'], { up: 50, float: true, speed: 40 }),
    burst: e => scene.toss(e.x, e.y - 6, 16, ['#ff7be0', '#f7d86c', '#7fd6b4', '#7fdcff'], { up: 120, speed: 90 }),
    puff2: e => { scene.mark('dust', e.x, e.y, 50, 0.5); },
    rewind: e => { shake = Math.max(shake, 5); for (let i = 0; i < 4; i++) scene.mark('sound', e.x, e.y, 110 - i * 24, 0.6, { t: -i * 0.08, col: '#5fd6ff' }); },
    speak: e => { shake = 8; speech = { x: e.x, y: e.y + 62, text: e.text, life: 2.6 }; },
    felled: e => {
      const star = DATA.stars[DATA.bosses[e.id].star];
      shake = 12; burst(e.x, e.y, ['#f7d86c', '#fff6c9', '#8ba59a'], 80, 200);
      speech = { x: e.x, y: e.y + 62, text: DATA.bosses[e.id].lines[2], life: 4 };
      charm = { id: DATA.bosses[e.id].star, x: game.player.x + Math.max(-110, Math.min(110, e.x - game.player.x)), y: Math.max(e.y, game.player.y - 50), t: 0, first: !e.fresh || e.fresh.includes(game.seat ?? 0), x0: e.x + 10, y0: e.y };
      const rich = !game.run || game.run.coop === 'gear';
      if (!charm.first && rich) { charm.x = charm.x0; charm.y = charm.y0 + 24; }
      if (charm.first) { banner(`Boss charm: ${star.name}`, `${star.text}. It works from now on. See it under Bag`); note1.life = 7; } else banner(`${DATA.bosses[e.id].name} rests`, rich ? `You already have ${star.name}, so this charm turned into an ethereal` : 'You already have its charm. Leave by the light');
    },
    down: e => { shake = Math.max(shake, 6); burst(e.x, e.y, ['#e8476f', '#ffffff', '#1b1524'], 26, 120); if (e.who === game.seat) banner('You’re down', 'A friend can stand next to you to get you up'); else banner(`${nameOf(e.who)} is down`, 'Stand next to them to get them up'); },
    getUp: e => { for (const r of [18, 30]) rings.push({ x: e.x, y: e.y - 4, r, t: 0, col: '#a9e36b' }); burst(e.x, e.y, ['#a9e36b', '#ffffff'], 26, 100); },
    wipe: e => { shake = 9; banner('The whole team is down', e.left > 0 ? `${e.left} ${e.left === 1 ? 'life' : 'lives'} left. This floor starts again` : 'That was your last life'); note1.life = 4; },
    floor: () => { if (game.run?.coop === 'gear') banner(`Floor ${game.wave}`, Items.purse(game) >= 10 && game.wave % 2 === 0 ? `You have ${leavesText(Items.purse(game))} to spend. The next fight waits while you look` : Items.stage(game.wave, game).boss ? `${DATA.bosses[Items.stage(game.wave, game).boss].name} is waiting` : DATA.areas[game.area].name); },
    tip: e => { burst(e.x, e.y, ['#ffffff', '#7fdcff'], 7, 130); },
    aurora: e => { for (const [r, col] of [[1, '#7ff0c8'], [0.8, '#7fdcff'], [0.6, '#ff9fdc']]) rings.push({ x: e.x, y: e.y - 3, r: e.r * r, t: 0, col }); burst(e.x, e.y, ['#7ff0c8', '#ff9fdc', '#ffffff'], 18, 170); },
    mended: e => { rays.push({ x: e.from.x, y: e.from.y - 6, to: { x: e.x, y: e.y - 6 }, col: '#ff9fdc', width: 6, life: 0.5 }); for (const r of [20, 34]) rings.push({ x: e.x, y: e.y - 4, r, t: 0, col: '#ffffff' }); burst(e.x, e.y, ['#ff7fae', '#ffffff', '#7ff0c8'], 34, 110); pop(e, 'heal'); },
    echo: e => rings.push({ x: e.x, y: e.y - 8, r: 22, t: 0, col: '#ffd9a0' }),
    grounded: e => { shake = Math.max(shake, 4); burst(e.x, e.y + 6, ['#ffffff', '#9fe0f0'], 16, 90); },
    shell: e => { rings.push({ x: e.x, y: e.y, r: 26, t: 0, col: '#f7d86c' }); pop(e, 'shell'); },
    sizzle: e => burst(e.x, e.y + 4, ['#ff8f3d', '#ffe27a', '#8f8f8f'], e.you ? 9 : 5, 50),
    doused: e => burst(e.x, e.y, ['#e9f4f0', '#a9c8d0', '#6fdfe0'], 14, 45),
    travel: e => { speech = null; banner(DATA.areas[e.area].name, DATA.areas[e.area].text); },
    opened: e => { opened = e.area; },
    slot: e => banner('A new slot opened', `You can carry ${e.count} items now`),
    guest: e => { const v = DATA.events[e.id]; banner(v.name, `${v.hail}. Walk over to meet them`); note1.life = 4.5; rings.push({ x: e.x, y: e.y, r: 30, t: 0, col: '#fff6c9' }); burst(e.x, e.y, ['#fff6c9', '#7ff0d0'], 24, 90); },
    pactWon: e => { shake = 6; banner('The bargain is honoured', Items.label(e.item)); note1.life = 4.5; burst(game.player.x, game.player.y, [DATA.rarities[4].colour, '#fff'], 50, 170); },
    pactLost: () => { banner('The bargain is off', 'The stranger has gone, and so has the prize'); note1.life = 4; },
    ray: e => { rays.push({ ...e, life: 0.3 }); shake = Math.max(shake, 3); },
    scatter: e => { rings.push({ x: e.x, y: e.y - 5, r: e.r, t: 0, col: '#ffe27a' }); burst(e.x, e.y - 4, ['#ffe27a', '#fff6c9', '#ff9466'], 7, e.r * 3); },
    nova: e => { rings.push({ x: e.x, y: e.y - 5, r: e.r, t: 0, col: e.col }); burst(e.x, e.y, [e.col, '#fff'], e.soft ? 14 : 8, e.r * 3); if (!e.soft) shake = Math.max(shake, 3); },
    blink: e => { for (let i = 0; i < 5; i++) ghosts.push({ x: e.x + (e.to.x - e.x) * i / 4, y: e.y + (e.to.y - e.y) * i / 4, life: 0.12 + i * 0.05 }); burst(e.x, e.y, ['#c08cf5', '#1b1524', '#fff'], 14, 90); },
    defy: e => { shake = 9; for (const r of [40, 70, 100]) rings.push({ x: e.x, y: e.y, r, t: 0, col: '#f7d86c' }); burst(e.x, e.y, ['#f7d86c', '#fff'], 40, 170); pop(e, 'barrier'); },
    special: e => { rings.push({ x: e.x, y: e.y - 4, r: 24, t: 0, col: '#ffffff' }); burst(e.x, e.y - 4, ['#fff', '#f7d86c'], 12, 90); },
    boom: e => { shake = Math.max(shake, 5); rings.push({ ...e, y: e.y - 5, t: 0, col: '#fff0b0' }); burst(e.x, e.y, ['#ff8f3d', '#ffd27a', '#fff', '#e8543a'], 20, e.r * 4.5); },
    bounce: e => burst(e.x, e.y, ['#fff6c9'], 4, 70),
    eat: e => { burst(e.x, e.y, ['#a9e36b', '#fff'], 14, 60); pop(e, 'heal'); },
    primed: e => {},
    worn: e => pop(e, 'worn', true, 1.8),
    full: e => pop(e, 'bag', true),
    vanish: e => burst(e.x, e.y, ['#ffffff', '#bdf3ff', '#ff9fdc', '#b795f0'], 12, 90),
    glassbreak: e => { burst(e.x, e.y, ['#ffffff', '#bdf3ff', '#8fd9f2', '#d9c2ff'], 20, 150); },
    fizzle: e => burst(e.x, e.y, ['#cfe0cf'], 3, 40),
    loot: e => burst(e.x, e.y, [DATA.rarities[e.rarity].colour, '#fff'], 24, 90),
    ghost: e => { ghostArcs.push({ ...e, t: 0 }); burst(e.x + Math.cos(e.angle) * 20, e.y + Math.sin(e.angle) * 20, ['#9df3ff', '#fff'], 8, 80); },
    pickup: e => { const own = Items.signature(e.item); if (own) banner(Items.label(e.item), `${own.name}: ${own.text}`); else say(e, Items.label(e.item), DATA.rarities[e.item.rarity].colour, 1.8); },
    monarch: e => { shake = 9; banner(`${e.mob.name}, ${mobName(e.mob)} Monarch`, (q => `${q.name}: ${q.text}`)(DATA.monarch.traits[e.mob.trait])); burst(e.x, e.y, ['#ff9fd0', '#d8327f', '#fff'], 40, 150); },
    dethroned: e => { shake = 10; burst(e.x, e.y, ['#f7d86c', '#ff9fd0', '#fff'], 60, 190); },
    wave: e => e.twist ? (banner(DATA.twists[e.twist].name, DATA.twists[e.twist].text), note1.life = 5) : banner(`Wave ${e.wave}`, e.fresh ? `New: ${DATA.mobs[e.fresh].name}` : ''),
    escaped: e => { pop(e, 'leaf', true, 1); banner('It got away', 'The raven took the sack with it'); },
    clear: e => { if (!game.run) banner(`Wave ${e.wave} cleared`, 'Press I to spend your leaves'); },
    swat: e => burst(e.x, e.y, ['#ffb03f', '#fff'], 7, 90),
    catch: e => pop(e, 'arrow'),
    snuff: e => { burst(e.x, e.y, ['#7d929b', '#cfe0cf'], 12, 50); pop(e, 'snuffed'); },
    absorb: e => bolt(e.x, e.y),
    overload: e => { shake = 8; burst(e.x, e.y, ['#9df3ff', '#fff'], 30, 160); pop(e, 'charge'); },
    mend: e => { rings.push({ ...e, t: 0, col: '#a9e36b' }); },
    spawn: e => {
      const { kind, tier } = e.mob;
      burst(e.x, e.y, tier ? [DATA.rarities[tier].colour, '#fff'] : ['#ff9fd0', '#fff'], 16 + tier * 8, 80 + tier * 15);
      if (tier > 1 && !game.beaten[kind].tiers[tier]) banner(mobName(e.mob), 'Your first of this tier');
    },
    dash: e => burst(e.x, e.y + 6, ['#cfe0cf'], 6, 40),
    leaf: e => burst(e.x, e.y, inRun() ? ['#b9c9cf', '#ffffff', '#7d929b'] : ['#a9e36b', '#fff'], 6, 50),
    returned: e => { say(e, `${Items.label(e.item)} went back`, '#b9c9cf', 2.2); burst(e.x, e.y - 8, ['#b9c9cf', '#ffffff'], 16, 70); }
  };

  // ---------- Drawing ----------
  // Ground left by ethereal powers: fire, honey, moonlight, thorns, crackling ground, whirlwinds and rain clouds.
  function drawField(w, t) {
    const fade = Math.min(1, w.life * 2), n = Math.round(w.r * 0.9);
    const spot = (i, turn = 0) => { const a = i * 2.4 + turn, d = Math.sqrt((i + 0.5) / n) * w.r; return [w.x + Math.cos(a) * d, w.y + Math.sin(a) * d * 0.75]; };
    if (w.hunt) {
      for (let i = 0; i < 34; i++) { const k = i / 34, a = i * 0.9 - t * 9, d = 4 + k * w.r * 0.7; ctx.globalAlpha = fade * (1 - k * 0.4); box(i % 4 ? w.col : '#ffffff', w.x + Math.cos(a) * d, w.y + 6 - k * 34 + Math.sin(a) * d * 0.35, 3, 2); }
      ctx.globalAlpha = 1; return;
    }
    ctx.fillStyle = w.col; ctx.globalAlpha = fade * (w.follow ? 0.12 : 0.26);
    ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, w.r * 0.75, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = fade;
    if (w.follow) {
      for (let i = 0; i < n; i++) { const [x, y] = spot(i), k = (t * 2.4 + i * 0.37) % 1; if (k < 0.8) box('#bff0f7', x, y - 26 * (1 - k), 1, 5); else box('#ffffff', x - 1, y, 3, 1); }
      ctx.globalAlpha = 1; return;
    }
    for (let i = 0; i < n; i++) {
      const [x, y] = spot(i), beat = (t * 1.6 + i * 0.31) % 1;
      if (w.snare) { box('#2f4a26', x - 2, y, 5, 2); box(w.col, x, y - 3, 1, 5); box('#ffffff', x + (i % 2 ? 1 : -1), y - 4, 1, 1); }
      else if (w.status === 'burning') { const h = 2 + ((Math.floor(t * 9) + i * 3) % 4); box(i % 2 ? '#ff8f3d' : '#e8543a', x - 1, y - h, 3, h + 1); box('#fff0b0', x, y - 1, 1, 1); }
      else if (w.zap) { if ((Math.floor(t * 14) + i * 5) % 7 < 2) { box('#ffffff', x, y - 3, 1, 3); box(w.col, x + 1, y, 1, 3); } else if (i % 3 === 0) box(w.col, x, y, 2, 1); }
      else if (w.heal) box(i % 3 ? '#ffffff' : w.col, x, y - beat * 10, 1, i % 3 ? 2 : 3);
      else { box(w.col, x - 2, y, 4, 2); if (i % 4 === 0) box('#ffffff', x - 1, y - (beat > 0.7 ? 2 : 0), 2, 1); }
    }
    ctx.globalAlpha = 1;
  }
  function drawTurret(s, t) {
    shadow(s.x, s.y + 6, 9);
    if (s.life < 1.5 && Math.floor(t * 8) % 2) ctx.globalAlpha = 0.5;
    if (s.look === 'flower') {
      box('#1b1524', s.x - 2, s.y - 8, 4, 15); box('#5f9149', s.x - 1, s.y - 8, 2, 14); box('#5f9149', s.x + 1, s.y - 1, 4, 2);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t * 0.8, x = s.x + Math.cos(a) * 6, y = s.y - 13 + Math.sin(a) * 6; box('#1b1524', x - 3, y - 3, 6, 6); box(s.col, x - 2, y - 2, 4, 4); }
      box('#fff6c9', s.x - 3, s.y - 16, 6, 6); box('#ffb03f', s.x - 1, s.y - 14, 2, 2);
    } else if (s.look === 'fire') {
      for (let i = 0; i < 9; i++) { const k = calm ? 0.4 : (t * 1.6 + i * 0.37) % 1, w = 5 * (1 - k); box(['#fff0b0', '#ffd23f', '#ff8f3d', '#e8472a'][Math.floor(k * 4)], s.x + Math.sin(i * 2.4 + t * 3) * 4 * (1 - k * 0.6) - w / 2, s.y - 12 - k * 16, w, w); }
    } else {
      const foe = game.enemies.filter(e => e.hp > 0).sort((a, b) => Rules.dist(a, s) - Rules.dist(b, s))[0], a = foe ? Math.atan2(foe.y - s.y, foe.x - s.x) : 0, c = Math.cos(a), n = Math.sin(a);
      box('#1b1524', s.x - 6, s.y - 1, 12, 8); box('#8a5638', s.x - 5, s.y, 3, 6); box('#8a5638', s.x + 2, s.y, 3, 6);
      for (let i = -7; i <= 7; i++) box('#8a5638', s.x + c * i - 1, s.y - 5 + n * i, 3, 3);
      for (let i = -9; i <= 9; i++) { const f = 5 - i * i / 14; box(Math.abs(i) > 7 ? '#ffffff' : s.col, s.x + c * f - n * i, s.y - 5 + n * f + c * i, 2, 2); }
      box('#ffffff', s.x + c * 8, s.y - 5 + n * 8, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  const rooms = {}, roomOf = area => rooms[area] ||= Art.room(area), cam = { x: 0, y: 200 };
  const shade = document.createElement('canvas');
  // Boss fights pull the camera back, so you can see more of the hall.
  function frameView() {
    const wide = game.arena ? 480 : 320;
    if (view.width !== wide || !shade.painted) {
      if (view.width !== wide) { view.width = W = wide; view.height = H = wide * 0.625; cam.x = game.player.x - W / 2; cam.y = game.player.y - H / 2; }
      paintShade();
    }
  }
  function paintShade() {
    shade.width = W; shade.height = H; shade.painted = true;
    const s = shade.getContext('2d'), g = s.createRadialGradient(W / 2, H / 2, W * 0.22, W / 2, H / 2, W * 0.625);
    g.addColorStop(0, '#10282b00'); g.addColorStop(1, '#10282bcc');
    s.fillStyle = g; s.fillRect(0, 0, W, H);
  }
  // Lights Out: everything is black except around the players, around whatever is about to hit them, and where things glow.
  const gloom = document.createElement('canvas');
  function drawDark(t) {
    if (gloom.width !== W) { gloom.width = W; gloom.height = H; }
    const c = gloom.getContext('2d'), hole = (x, y, r) => {
      const a = x - cam.x, b = y - cam.y;
      if (a < -r || b < -r || a > W + r || b > H + r) return;
      const f = c.createRadialGradient(a, b, r * 0.35, a, b, r); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000');
      c.fillStyle = f; c.fillRect(a - r, b - r, r * 2, r * 2);
    };
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.fillStyle = '#070b16ee'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'destination-out';
    for (const m of friends()) { hole(m.player.x, m.player.y, 78 + (calm ? 0 : Math.sin(t * 3) * 2)); for (const s of m.shots || []) hole(s.x, s.y, 20); }
    for (const z of game.zones) hole(z.x, z.y, z.r + 14);
    for (const f of [...game.foeShots, ...game.fires]) hole(f.x, f.y, 18);
    for (const e of game.enemies) if (e.state === 'windup' || e.state === 'charge') hole(e.x, e.y, 30);
    for (const o of game.rifts) hole(o.x, o.y, 26);
    ctx.drawImage(gloom, 0, 0);
  }
  let scene = null; // Made below, once it has something to draw with
  const box = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const shadow = (x, y, w) => { ctx.fillStyle = '#10282b66'; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), w, w * 0.45, 0, 0, 7); ctx.fill(); };
  scene = Spectacle({ ctx, box, T, noise: Art.noise, calm, shakeBy: n => { shake = Math.max(shake, n); } });

  function drawRift(rift, t) {
    const wide = Math.min(1, Math.max(0, game.time - rift.born) * 1.6); // They tear open rather than appear
    if (wide <= 0) return;
    t += rift.x;
    shadow(rift.x, rift.y + 20, 14 * wide);
    for (let j = -22; j <= 22; j++) {
      const w = (1 - (j / 23) ** 2) * 9 + Math.sin(j * 0.9 + t * 5) * 1.6 * wide - 9 * (1 - wide);
      if (w < 1) continue;
      const x = rift.x + Math.sin(j * 0.35 + t * 2) * 2;
      box('#d8327f', x - w, rift.y + j, Math.round(w * 2), 1);
      box('#ffd6ec', x - w * 0.6, rift.y + j, Math.round(w * 1.2), 1);
      if (w > 4) box('#3a1740', x - w * 0.35, rift.y + j, Math.round(w * 0.7), 1);
    }
  }

  const place = (img, x, y, angle, size = 1, wide = 1) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(angle); ctx.scale(size * wide, size); ctx.rotate(Math.PI / 4); ctx.drawImage(img, -12, -12); ctx.restore(); };
  const chain = (x, y, a, b, col) => { const n = Math.floor(Math.hypot(a - x, b - y) / 4); for (let i = 1; i < n; i++) box(i % 2 ? col : '#6a7183', x + (a - x) * i / n - 1, y + (b - y) * i / n - 1, 2, 2); };
  // How the stranger weapons are held
  // A weapon that isn't being swung points down and forwards, whichever way you face.
  const restOf = p => p.face + (Math.cos(p.face) < -0.3 ? -0.9 : 0.9);
  const WIELD = {
    // Thrust straight out, except for the last blow, which sweeps. It grows along with the set.
    auralance(p, w, item) {
      const k = Items.type(item), reach = (w?.reach || k.reach) + 4, size = Math.min(1.6, reach / 46), sweep = w && w.combo === 2;
      const n = w ? Math.min(1, w.t / 0.1) : 0, out = w ? (sweep ? 1 : Math.sin(Math.min(1, w.t / k.swing) * Math.PI)) : 0.12;
      const a = w ? w.angle + (sweep ? -1.3 + 2.6 * Math.min(1, w.t / 0.16) : 0) : p.face + 0.35, far = 9 + 5 * size + (reach - 20 * size - 9) * out;
      if (w && !calm) { ctx.globalAlpha = 0.35; ctx.strokeStyle = sweep ? '#c9f7ff' : '#ffffff'; ctx.lineWidth = sweep ? 5 : 3; ctx.beginPath(); if (sweep) ctx.arc(p.x, p.y, reach - 6, a - 0.9 * n, a); else { ctx.moveTo(p.x + Math.cos(a) * 14, p.y + Math.sin(a) * 14); ctx.lineTo(p.x + Math.cos(a) * reach * out, p.y + Math.sin(a) * reach * out); } ctx.stroke(); ctx.globalAlpha = 1; }
      place(Art.icon(item), p.x + Math.cos(a) * far, p.y + Math.sin(a) * far, a, size);
    },
    auraboomerang(p, w, item, t) { if (Rules.ammo(game, item) > 0) place(Art.icon(item), p.x + Math.cos(p.face + 0.7) * 10, p.y + Math.sin(p.face + 0.7) * 10, p.face + (w ? w.t * 14 : 0), 0.85); },
    aurapulser(p, w, item, t) {
      const back = w && w.done ? 3 : 0, x = p.x + Math.cos(p.face) * (9 - back), y = p.y + Math.sin(p.face) * (9 - back), left = Math.cos(p.face) < 0;
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(p.face); if (left) ctx.scale(1, -1); ctx.rotate(Math.PI / 4); ctx.drawImage(Art.icon(item), -12, -12); ctx.restore();
      if (w && !w.done) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + Math.cos(p.face) * 12, y + Math.sin(p.face) * 12, 2 + w.t * 50, 0, 7); ctx.fill(); }
    },
    anchor(p, w, item) {
      if (game.shots.some(s => s.kind === 'anchor' && s.item === item)) return;
      const k = Items.type(item), a = w ? w.angle + w.t / k.swing * Math.PI * 2 : restOf(p), far = w ? k.reach - 10 + w.tempo * k.tempo.reach : 12;
      const x = p.x + Math.cos(a) * far, y = p.y + Math.sin(a) * far;
      if (w) chain(p.x, p.y, x, y, '#c4ccd8');
      place(Art.icon(item), x, y, a);
    },
    umbrella(p, w, item) {
      const k = w ? Math.min(1, w.t / 0.08) : 0, a = w ? w.angle : p.face, open = w && w.combo === 2, far = w ? 8 + 14 * k : 10;
      place(Art.icon(item), p.x + Math.cos(a) * far, p.y + Math.sin(a) * far, a, open ? 1 + k * 0.7 : 0.9);
    },
    concertina(p, w, item, t) {
      const squeeze = w ? 0.65 + Math.abs(w.t / 0.14 - 0.5) * 0.7 : 0.9 + Math.sin(t * 3) * 0.06, flat = Math.cos(p.face) * 5;
      place(Art.icon(item), p.x + flat, p.y + 4, 0, 0.75, squeeze);
    },
    beehive(p, w, item, t) {
      const a = p.face - (w ? 0.9 - w.t * 6 : 0.5), x = p.x + Math.cos(a) * 11, y = p.y + Math.sin(a) * 11;
      place(Art.icon(item), x, y, a);
      for (let i = 0; i < Math.min(3, Rules.ammo(game, item)); i++) box('#f7c948', x + Math.cos(t * 5 + i * 2.1) * 9, y + Math.sin(t * 6 + i * 2.1) * 8, 2, 2);
    }
  };

  // The ring that shows a concertina's beat. It turns gold when it's time to play.
  function drawBeat(p, item) {
    const k = Items.type(item).beat, since = game.time - p.swungAt, ease = Items.bonus(item, 'beatEase');
    if (!k || p.dead > 0 || since > k.at + k.late + ease) return;
    const now = since > k.at - k.early - ease;
    ctx.strokeStyle = now ? '#f7d86c' : '#f4ead2'; ctx.lineWidth = now ? 3 : 1.5; ctx.globalAlpha = now ? 1 : 0.55;
    ctx.beginPath(); ctx.arc(p.x, p.y, 13 + 30 * Math.max(0, 1 - since / k.at), 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
  }

  // What's being worn, for drawing
  const dressed = () => Object.fromEntries(Object.entries(game.armour).map(([part, id]) => [part, id && Items.find(game, id)]));

  // Visitors are drawn like you are, each with something of their own beside them.
  const GUESTS = {
    smith: { look: { skin: 'moss', hair: 'bald', dye: 'ginger', face: 'beard', scarf: 'white', clothes: 'rust', boots: 'leather' }, prop(x, y, t) { box('#1b1524', x + 8, y - 1, 16, 5); box('#7b88a6', x + 9, y, 14, 3); box('#1b1524', x + 11, y + 3, 10, 6); box('#4d5874', x + 12, y + 3, 8, 5); if (t % 1.2 < 0.25) for (let i = 0; i < 5; i++) box(i % 2 ? '#ffe27a' : '#ff8f3d', x + 12 + i * 2, y - 3 - (i * 7 % 5), 1, 2); } },
    gambler: { look: { skin: 'dusk', hair: 'crest', dye: 'rose', face: 'glasses', scarf: 'gold', clothes: 'plum', boots: 'red' }, prop(x, y, t) { for (let i = 0; i < 3; i++) { const h = Math.floor(t * 2) % 3 === i ? 3 : 0; box('#1b1524', x - 15 + i * 11, y + 9 - h, 9, 8); box(['#8ecb5a', '#6fb7ff', '#c08cf5'][i], x - 14 + i * 11, y + 10 - h, 7, 6); box('#f7d86c', x - 11 + i * 11, y + 10 - h, 1, 6); } } },
    stranger: { look: { skin: 'dusk', hair: 'hood', dye: 'black', face: 'paint', scarf: 'red', clothes: 'ink', boots: 'black' }, prop(x, y, t) { for (let i = 0; i < 3; i++) box('#e8476f', x + Math.cos(t * 2 + i * 2.1) * 15, y - 2 + Math.sin(t * 2 + i * 2.1) * 6, 3, 3); } },
    cook: { look: { skin: 'amber', hair: 'bun', dye: 'silver', face: 'freckles', scarf: 'green', clothes: 'cream', boots: 'leather' }, prop(x, y, t) { box('#e8543a', x + 11, y + 6, 9, 3); box('#ffd27a', x + 13 + Math.floor(t * 6) % 3, y + 5, 3, 3); box('#1b1524', x + 9, y - 3, 13, 9); box('#4d5874', x + 10, y - 1, 11, 6); box('#ffb469', x + 10, y - 2, 11, 2); for (let i = 0; i < 3; i++) box('#ffffff', x + 12 + i * 3 + Math.sin(t * 3 + i) * 1.5, y - 7 - (t * 9 + i * 5) % 10, 2, 2); } },
    gardener: { look: { skin: 'umber', hair: 'long', dye: 'leaf', face: 'plain', scarf: 'white', clothes: 'forest', boots: 'leather' }, prop(x, y, t) { box('#1b1524', x + 9, y + 1, 11, 8); box('#8b9aa6', x + 10, y + 2, 9, 6); box('#1b1524', x + 13, y - 6, 3, 8); box('#8ecb5a', x + 14, y - 5, 1, 7); box('#a4e060', x + 11, y - 6 + Math.sin(t * 2), 3, 2); box('#ffb8d2', x + 15, y - 8 + Math.sin(t * 2), 3, 3); } },
    collector: { look: { skin: 'fair', hair: 'bob', dye: 'indigo', face: 'glasses', scarf: 'purple', clothes: 'navy', boots: 'white' }, prop(x, y) { box('#1b1524', x + 8, y - 2, 14, 11); box('#a8703e', x + 9, y - 1, 12, 9); box('#f7d86c', x + 14, y + 2, 2, 3); box('#ffffff', x + 10, y - 5, 2, 4); box('#7ff0d0', x + 17, y - 5, 3, 4); } },
    lantern: { draw(x, y, t) { [0.75, 0.95, 0.65, 0.55].forEach((size, i) => { const at = x - 24 + i * 16, img = Art.creature('wickling', false, {}, 'dry', size); shadow(at, y + 6, 4); ctx.drawImage(img, Math.round(at - img.width / 2), Math.round(y - img.height / 2 - 3 + Math.sin(t * 3 + i) * 1.5)); }); } },
    banner: { draw(x, y, t) { box('#1b1524', x - 2, y - 32, 4, 42); box('#8a5638', x - 1, y - 31, 2, 40); for (let i = 0; i < 20; i++) { const w = Math.round(Math.sin(t * 5 - i * 0.4) * i / 8); box('#1b1524', x + 1 + i, y - 31 + w, 1, 18 - (i > 14 ? Math.abs(17 - i) * -2 + 6 : 0)); box(i % 7 === 3 ? '#f7d86c' : '#d8325f', x + 1 + i, y - 30 + w, 1, 15 - (i > 14 ? 5 : 0)); } box('#f7d86c', x - 2, y - 34, 4, 3); } },
    idol: { draw(x, y, t) { box('#1b1524', x - 11, y - 22, 22, 32); box('#8ba59a', x - 10, y - 21, 10, 30); box('#5f7b73', x, y - 21, 10, 30); box('#1b1524', x - 7, y - 14, 3, 3); box('#1b1524', x + 4, y - 14, 3, 3); const lit = Math.sin(t * 2) > 0; box(lit ? '#7ff0d0' : '#ff7be0', x + (lit ? -6 : 5), y - 13, 1, 1); box('#1b1524', x - 8, y - 5, 6, 2); box('#1b1524', x - 9, y - 6, 1, 2); box('#1b1524', x + 2, y - 5, 6, 2); box('#1b1524', x + 8, y - 4, 1, 2); box('#7fae52', x - 10, y - 21, 6, 3); box('#f7d86c', x - 10, y + 2, 20, 2); } }
  };
  function drawGuest(v, t) {
    const who = GUESTS[DATA.events[v.id].face], bob = calm ? 0 : Math.round(Math.sin(t * 4) * 1.5), tall = who.draw ? 40 : 28;
    if (who.draw) { shadow(v.x, v.y + 9, 12); who.draw(v.x, v.y, t); }
    else { shadow(v.x, v.y + 7, 6); ctx.drawImage(Art.hero(game.player.y < v.y - 20 ? 'up' : 'down', { n: calm ? 1 : Math.floor(t * 1.6) % 2 }, false, { ...DATA.look, ...who.look }), Math.round(v.x) - 20, Math.round(v.y) - 33); who.prop(Math.round(v.x), Math.round(v.y), t); }
    // The arrow bobs until you come over.
    for (let i = 0; i < 5; i++) { box('#1b1524', v.x - 6 + i, v.y - tall - 9 + i * 2 + bob, 12 - i * 2, 3); if (i < 4) box('#fff6c9', v.x - 4 + i, v.y - tall - 9 + i * 2 + bob, 8 - i * 2, 2); }
  }

  // Flames licking up whoever is on fire. They shrink as the fire runs out.
  function alight(who, t, wide, high) {
    if (!(who.burning > 0)) return;
    const n = who.burning > 1 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const at = (i / (n - 1) - 0.5) * 2, x = Math.round(who.x + at * wide / 2), y = Math.round(who.y + high - Math.abs(at) * 5), h = 3 + ((Math.floor(t * 10) + i * 3) % 4);
      box('#e8543a', x - 2, y - 3, 5, 3); box('#ff8f3d', x - 1, y - h, 3, h); box('#ffe27a', x, y - h - 2, 1, 3); box('#fff0b0', x, y - 2, 1, 2);
    }
  }
  // Someone waiting for a friend to help them up. The ring fills while a friend stands close.
  function drawFallen(p, t) {
    const k = Math.min(1, (p.help || 0) / DATA.coop.help), up = calm ? 0 : Math.sin(t * 4) * 2;
    shadow(p.x, p.y + 6, 11);
    ctx.save(); ctx.translate(Math.round(p.x), Math.round(p.y)); ctx.rotate(Math.PI / 2); const img = Art.hero('down', 0, false, game.look, dressed()); ctx.globalAlpha = 0.75; ctx.drawImage(img, -20, -29); ctx.restore(); ctx.globalAlpha = 1;
    ctx.lineWidth = 3; ctx.strokeStyle = '#1b1524'; ctx.beginPath(); ctx.arc(p.x, p.y, 22, 0, 7); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = '#e8476f'; ctx.beginPath(); ctx.arc(p.x, p.y, 22, 0, 7); ctx.stroke();
    if (k) { ctx.lineWidth = 4; ctx.strokeStyle = '#a9e36b'; ctx.beginPath(); ctx.arc(p.x, p.y, 22, -1.57, -1.57 + 6.283 * k); ctx.stroke(); }
    ctx.drawImage(Art.badge('heal'), Math.round(p.x - 6), Math.round(p.y - 36 + up));
  }
  // The floor of a dome is drawn under everyone, and its glass over them.
  function drawDome(d, t, over) {
    const open = Math.min(1, (d.total - d.life) * 4, d.life * 3), r = d.r * open;
    if (r < 9) return;
    if (!over) { ctx.globalAlpha = 0.16; ctx.fillStyle = '#7fdcff'; ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; return; }
    ctx.globalAlpha = 0.09; ctx.fillStyle = '#c9f7ff'; ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 7); ctx.fill();
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.28; ctx.strokeStyle = ['#7fdcff', '#8fa8ff', '#ff9fdc'][i]; ctx.beginPath(); ctx.ellipse(d.x, d.y, r, r * (0.25 + i * 0.28), 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(d.x, d.y, r * (0.25 + i * 0.28), r, 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 7); ctx.stroke();
    ctx.globalAlpha = 0.5; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(d.x, d.y, r - 7, 3.6 + (calm ? 0 : t * 0.3), 4.4 + (calm ? 0 : t * 0.3)); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // What the newer artefacts leave on the ground. Smoke goes over everyone's heads, the rest under their feet.
  function drawSpell(s, t, over) {
    const k = Math.min(1, (s.total - s.life) * 5, s.life * 2), r = s.r * k, time = calm ? 0 : t;
    if (r < 4 || s.kind === 'decoy' || (s.kind === 'smoke') !== over) return;
    const disc = (col, size, a) => { ctx.globalAlpha = a * k; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(s.x, s.y, size, 0, 7); ctx.fill(); };
    if (s.kind === 'smoke') {
      const own = Items.isEthereal(s.item);
      disc('#4d4a63', r, 0.3);
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4 + time * (i % 2 ? 0.25 : -0.18), d = Math.sqrt((i + 0.5) / 26) * r * 0.92, size = 13 + (i * 7) % 9 + Math.sin(time * 1.6 + i) * 2;
        ctx.globalAlpha = 0.3 * k; ctx.fillStyle = own ? ['#7a5fb8', '#4a3a7a', '#b9a3e8'][i % 3] : ['#a5a3b8', '#7d7a95', '#c9c7d6'][i % 3];
        ctx.beginPath(); ctx.arc(Math.round(s.x + Math.cos(a) * d), Math.round(s.y + Math.sin(a) * d), size, 0, 7); ctx.fill();
      }
    } else if (s.kind === 'hour') {
      disc('#f7d86c', r, 0.16); ctx.globalAlpha = 0.8 * k; ctx.strokeStyle = s.stop ? '#ffffff' : '#f7d86c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, w = i % 3 ? 2 : 4; box('#fff0c0', s.x + Math.cos(a) * (r - 7) - w / 2, s.y + Math.sin(a) * (r - 7) - w / 2, w, w); }
      for (const [turn, long] of [[0.5, 0.75], [0.06, 0.5]]) { const a = (s.stop ? 0 : time * turn) - 1.57; for (let j = 14; j < r * long; j += 3) box('#fff0c0', s.x + Math.cos(a) * j - 1, s.y + Math.sin(a) * j - 1, 2, 2); }
      const art = Art.icon(s.item); ctx.drawImage(art, Math.round(s.x - art.width / 2), Math.round(s.y - art.height / 2));
    } else if (s.kind === 'spring') {
      disc('#7fe0c0', r, 0.14); disc('#3fb8b0', r * 0.42, 0.5); disc('#a9f0e0', r * 0.3, 0.5);
      ctx.globalAlpha = 0.7 * k; ctx.strokeStyle = '#a9f0c8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.stroke();
      for (let i = 0; i < 3; i++) { const w = (time * 0.5 + i / 3) % 1; ctx.globalAlpha = (1 - w) * 0.7 * k; ctx.beginPath(); ctx.ellipse(s.x, s.y, r * 0.42 * w, r * 0.32 * w, 0, 0, 7); ctx.stroke(); }
      for (let i = 0; i < 14; i++) { const w = (time * 0.7 + i * 0.31) % 1, a = i * 2.4, d = Math.sqrt((i + 0.5) / 14) * r * 0.85, x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d - w * 14; ctx.globalAlpha = (1 - w) * k; box('#d6ffe0', x - 1, y, 3, 1); box('#d6ffe0', x, y - 1, 1, 3); }
    }
    ctx.globalAlpha = 1;
  }
  // A paper copy of whoever put it there, creased and a bit flat. The ethereal one looks just like you.
  const paper = new WeakMap();
  function drawDecoy(m, s, t) {
    const c = Math.cos(s.face), n = Math.sin(s.face), dir = Math.abs(c) > Math.abs(n) * 0.9 ? 'side' : n < 0 ? 'up' : 'down', me = game;
    let img;
    game = m; try { img = Art.hero(dir, 0, dir === 'side' && c < 0, m.look, dressed()); } finally { game = me; }
    if (!Items.isEthereal(s.item)) {
      if (!paper.has(img)) {
        const p = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), x = p.getContext('2d');
        x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.62; x.fillStyle = '#f4ead2'; x.fillRect(0, 0, p.width, p.height);
        x.globalAlpha = 0.5; x.fillStyle = '#b9a37c'; x.fillRect(0, Math.round(p.height / 2), p.width, 1); x.fillRect(Math.round(p.width / 2), 0, 1, p.height);
        paper.set(img, p);
      }
      img = paper.get(img);
    }
    const sway = calm ? 0 : Math.round(Math.sin(t * 5 + s.x)), hurt = s.torn > game.time ? 2 : 0;
    if (s.life < 1 && Math.floor(t * 12) % 2) ctx.globalAlpha = 0.6;
    shadow(s.x, s.y + 8, 7); ctx.drawImage(img, Math.round(s.x - img.width / 2 + sway * hurt), Math.round(s.y - 33)); ctx.globalAlpha = 1;
  }
  // Demonic banners planted at your back, for as long as everything is after you
  function drawTaunt(p, t) {
    if (!(p.taunt > 0) || p.dead > 0) return;
    for (let i = 0; i < 10; i++) { const a = i * 0.628 + (calm ? 0 : t * 1.5), h = 3 + (Math.floor(t * 9) + i * 3) % 4; box(i % 2 ? '#ff6a3d' : '#e8274a', p.x + Math.cos(a) * 15 - 1, p.y + 7 + Math.sin(a) * 6 - h, 3, h); }
  }
  const PIPS = { 1: [[0, 0]], 2: [[-3, -3], [3, 3]], 3: [[-3, -3], [0, 0], [3, 3]], 4: [[-3, -3], [3, -3], [-3, 3], [3, 3]], 5: [[-3, -3], [3, -3], [0, 0], [-3, 3], [3, 3]], 6: [[-3, -3], [-3, 0], [-3, 3], [3, -3], [3, 0], [3, 3]] };
  function drawDie(x, y, n, col) { box('#1b1524', x - 6, y - 6, 12, 12); box(col, x - 5, y - 5, 10, 10); box('#00000022', x - 5, y + 3, 10, 2); for (const [a, b] of PIPS[n] || PIPS[1]) box('#1b1524', x + a - 1, y + b - 1, 2, 2); }
  // The reels of Gambler's Legacy, over the head of whoever is holding it
  const REELS = {
    cherry: ['...gg..', '..g.g..', '.g..g..', 'rr..rr.', 'rwr.rwr', 'rrr.rrr', '.r...r.'], bell: ['...y...', '..yyy..', '..ywy..', '.yyyyy.', '.yyyyy.', 'yyyyyyy', '...o...'],
    clover: ['.gg.gg.', 'ggggggg', '.ggggg.', 'ggggggg', '.gg.gg.', '...g...', '..g....'], coin: ['..yyy..', '.ywyyy.', 'ywyoyyy', 'yyyoyyy', 'yyyoyyy', '.yyyyy.', '..yyy..'], seven: ['rrrrrr.', 'rrrrrr.', '....rr.', '...rr..', '..rr...', '..rr...', '..rr...']
  }, REEL_INK = { r: '#e8274a', g: '#3fae5a', y: '#f2b632', w: '#ffffff', o: '#8a4a12' };
  function drawReels(p, t) {
    const r = p.reels, item = Items.held(game), since = game.time - (r?.at ?? -9);
    if (!r || item?.type !== 'gambler' || p.dead > 0 || since > 2.5) return;
    const x = Math.round(p.x) - 19, y = Math.round(p.y) - 46, won = r.got.length === 3 && r.won, flash = won && since < 1.2 && !calm && Math.floor(t * 10) % 2;
    box('#1b1524', x - 1, y - 1, 40, 15); box(flash ? '#ffffff' : won ? '#ffe27a' : '#c98a2a', x, y, 38, 13);
    for (let i = 0; i < 3; i++) {
      const a = x + 2 + i * 12, id = r.got[i], spun = Object.keys(REELS)[Math.floor(t * 14 + i * 2) % 5];
      box('#fffbe6', a, y + 1, 10, 11);
      if (!id) ctx.globalAlpha = calm ? 0 : 0.35;
      REELS[id || spun].forEach((line, j) => [...line].forEach((c, k) => REEL_INK[c] && box(REEL_INK[c], a + 1.5 + k, y + 3 + j, 1, 1)));
      ctx.globalAlpha = 1;
    }
  }
  // Everything the friendly shots from the newer weapons and artefacts look like
  function drawNewShot(s, c, n, t) {
    if (s.kind === 'comet') {
      const r = 8 * s.size;
      shadow(s.x, s.y + r + 3, r);
      for (let i = 9; i > 0; i--) { ctx.globalAlpha = 0.75 - i * 0.07; ctx.fillStyle = i > 5 ? '#e8543a' : i > 2 ? '#ff8f3d' : '#ffe27a'; ctx.beginPath(); ctx.arc(s.x - c * i * r * 0.42 + Math.sin(t * 20 + i * 2) * 2, s.y - n * i * r * 0.42 + Math.cos(t * 17 + i) * 2, r * (1 - i * 0.075), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; for (const [col, k] of [['#1b1524', 1.12], ['#e8543a', 1], ['#ff8f3d', 0.8], ['#ffe27a', 0.55], ['#ffffff', 0.28]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(s.x + c * (1 - k) * 4, s.y + n * (1 - k) * 4, r * k, 0, 7); ctx.fill(); }
      if (running && !calm && Math.random() < 0.6) bits.push({ x: s.x - c * r, y: s.y - n * r, vx: Math.random() * 40 - 20, vy: -Math.random() * 30, life: 0.4, col: '#ff8f3d' });
    } else if (s.kind === 'die') drawDie(s.x, s.y, s.die, s.die === 6 ? '#ffd23f' : s.die === 1 ? '#ff9d9d' : '#ffffff');
    else if (s.kind === 'coin') { const w = 1 + Math.abs(Math.sin(t * 15 + s.angle * 5)) * 3; box('#1b1524', s.x - w - 1, s.y - 5, w * 2 + 2, 10); box('#f7d86c', s.x - w, s.y - 4, w * 2, 8); box('#fffbe6', s.x - w * 0.5, s.y - 3, 1, 5); }
    else if (s.kind === 'card') { const w = 1 + Math.abs(Math.sin(t * 16 + s.angle * 9)) * 3; box('#1b1524', s.x - w - 1, s.y - 5, w * 2 + 2, 10); box('#ffffff', s.x - w, s.y - 4, w * 2, 8); if (w > 2) box(s.back ? '#7a3fc0' : '#e8274a', s.x - 1, s.y - 2, 2, 4); }
    else if (s.kind === 'note') { const y = s.y + Math.sin(t * 14 + s.life * 9) * 2; box('#8a6a1c', s.x - 4, y - 7, 9, 12); box('#ffe27a', s.x + 1, y - 6, 2, 8); box('#fff6c9', s.x - 3, y, 5, 4); box('#ffffff', s.x + 2, y - 6, 2, 3); }
    else { box('#1b1524', s.x - 4, s.y - 4, 8, 8); box('#e8274a', s.x - 3, s.y - 3, 6, 6); box('#ffb03f', s.x - 2, s.y - 2, 3, 3); for (let i = 1; i < 4; i++) box('#ff6a3d', s.x - c * i * 4 - 1, s.y - n * i * 4 - 1, 3 - i * 0.6, 3 - i * 0.6); }
  }
  // A full set is wrapped in ribbons of light. Half a set only shimmers. Each set has its own colours.
  function drawAurora(p, t, over) {
    if (p.dead > 0) return;
    const [set, step] = Object.keys(DATA.sets).map(k => [k, Items.auraStep(game, k)]).reduce((a, b) => b[1] > a[1] ? b : a), shine = DATA.sets[set].shine;
    if (step < 3) return;
    const full = step >= DATA.aura.full, n = full ? 3 : 1, time = calm ? 1 : t;
    for (let i = 0; i < n; i++) for (let j = 0; j < 16; j++) {
      const a = time * 2.4 + i * 2.1 - j * 0.13, y = Math.sin(a);
      if (y > 0 !== over) continue;
      ctx.globalAlpha = (1 - j / 16) * (full ? 0.85 : 0.4);
      box(set === 'aura' ? ['#7ff0c8', '#7fdcff', '#ff9fdc'][i] : shine[i], p.x + Math.cos(a) * (15 + i * 3) - 1, p.y + y * (7 + i) - 2 - Math.sin(time * 3 + j * 0.4 + i) * 3, 3, full ? 6 : 2);
    }
    ctx.globalAlpha = 1;
  }
  // ---------- How your body moves ----------
  // What each player was doing a moment ago. It's worked out from what can be seen, so friends in co-op move just as well.
  const bodies = new WeakMap(), whites = new WeakMap();
  function whitened(img) {
    if (!whites.has(img)) { const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); whites.set(img, c); }
    return whites.get(img);
  }
  function bodyOf(p, t) {
    let b = bodies.get(p);
    if (!b) bodies.set(p, b = { hp: p.hp, casts: p.casts || 0, hurt: -9, cast: -9, landed: -9, walk: 0, x: p.x, y: p.y, t, echo: 0, tail: Array.from({ length: 6 }, () => ({ x: p.x, y: p.y - 12 })) });
    const dt = Math.min(0.05, Math.max(0, t - b.t)), gone = Math.hypot(p.x - b.x, p.y - b.y);
    if (p.hp < b.hp - 1.5) b.hurt = t;
    if ((p.casts || 0) > b.casts) b.cast = t;
    if (b.dashing && !(p.dash > 0)) b.landed = t;
    // Feet keep up with the ground that's covered, so they never slide.
    if (p.moving && gone < 30) b.walk += gone / 5.2;
    if (!(p.dead > 0)) b.fell = undefined;
    Object.assign(b, { hp: p.hp, casts: p.casts || 0, dashing: p.dash > 0, x: p.x, y: p.y, t, dt });
    const since = t - b.cast;
    b.left = Math.max(0, 0.32 - since); b.white = !calm && t - b.hurt < 0.07;
    [b.at, b.n] = p.dash > 0 ? ['dash', 0] : t - b.hurt < 0.18 ? ['hurt', 0] : since < 0.32 && !p.swing ? ['cast', 0] : p.moving ? ['run', Math.floor(b.walk) % Art.hero.kit.RUN] : p.swing ? ['strike', 0] : ['idle', calm ? 1 : Math.floor(t * 1.7) % 2];
    const soft = (at, long) => Math.max(0, 1 - (t - at) / long);
    b.squash = calm ? 0 : -0.14 * soft(b.landed, 0.14) - 0.1 * soft(b.hurt, 0.15);
    return b;
  }
  // Where a weapon's handle is, as an angle and a distance
  function gripOf(p, w, item) {
    const kind = item.type, big = kind === 'hammer', side = w && w.combo === 1 ? -1 : 1, k = w ? Math.max(0, Math.min(1, big ? (w.t - 0.16) / 0.12 : w.t / 0.13)) : 0;
    if (kind === 'concertina') return [p.face, 5];
    if (kind === 'anchor') return [w ? w.angle + w.t / Items.type(item).swing * Math.PI * 2 : restOf(p), 8];
    if (kind === 'auralance') return [w ? w.angle + (w.combo === 2 ? -1.3 + 2.6 * Math.min(1, w.t / 0.16) : 0) : p.face + 0.35, w ? 10 : 8];
    if (kind === 'umbrella') return [w ? w.angle : p.face, w ? 9 : 6];
    if (kind === 'auraboomerang') return [p.face + 0.7, 8];
    if (kind === 'beehive') return [p.face - (w ? 0.9 - w.t * 6 : 0.5), 8];
    if (Items.type(item).ammo) return [p.face, w && w.done ? 5 : 8];
    return [w ? w.angle + side * (-1.5 + 3 * k) : restOf(p), 7];
  }
  function drawArm(p, w, item, dir, left, me, tones) {
    const [a, far] = gripOf(p, w, item), x0 = Math.round(p.x) + (dir === 'side' ? (left ? 1 : -1) : dir === 'down' ? -5 : 4), y0 = Math.round(p.y) - 6 + (me.at === 'dash' ? 2 : 0);
    const reach = (x1, y1, from = x0) => {
      const n = Math.max(3, Math.ceil(Math.hypot(x1 - from, y1 - y0)));
      for (const edge of [true, false]) for (let i = 0; i <= n; i++) {
        const x = Math.round(from + (x1 - from) * i / n), y = Math.round(y0 + (y1 - y0) * i / n), hand = i > n - 3;
        if (edge) { if (i) box('#1b1524', x - 2, y - 2, 5, 5); } else { box(hand ? tones.handDark : tones.sleeveDark, x - 1, y - 1, 3, 3); box(hand ? tones.hand : tones.sleeve, x - 1, y - 1, 2, 2); }
      }
    };
    reach(p.x + Math.cos(a) * far, p.y - 2 + Math.sin(a) * far);
  }
  // The loose end of your scarf trails behind you and flutters when you stand still.
  function drawScarf(p, b, tones, now, t) {
    if (!now) return;
    const c = Math.cos(p.face), tail = b.tail, x0 = Math.round(p.x - Math.sign(c) * (Math.abs(c) > 0.67 ? 4 : 3)), y0 = Math.round(p.y) - 8 + (b.at === 'dash' ? 2 : 0);
    if (Math.hypot(tail[0].x - x0, tail[0].y - y0) > 60) for (const q of tail) { q.x = x0; q.y = y0; }
    tail[0].x = x0; tail[0].y = y0;
    const back = -Math.sign(c) || 1, still = calm ? 0 : 1;
    for (let i = 1; i < tail.length; i++) {
      const q = tail[i], o = tail[i - 1];
      q.x += (back * 16 + Math.sin(t * 7 - i * 0.9) * 10 * still) * b.dt; q.y += (30 + Math.cos(t * 6 - i) * 26 * still) * b.dt;
      const d = Math.hypot(q.x - o.x, q.y - o.y) || 1, most = 2.4;
      if (d > most) { q.x = o.x + (q.x - o.x) / d * most; q.y = o.y + (q.y - o.y) / d * most; }
    }
    for (const q of tail) box('#1b1524', q.x - 2, q.y - 1, 4, 5);
    tail.forEach((q, i) => { box(i % 3 === 2 ? tones.scarfDark : tones.scarf, q.x - 1, q.y, 2, 2); box(tones.scarfDark, q.x - 1, q.y + 2, 2, 1); });
  }
  function drawPlayer(p, t) {
    if (p.dead > 0) {
      // Down on your back, after a short tumble
      const b = bodyOf(p, t), left = Math.cos(p.face) < 0; b.fell ??= t;
      const k = calm ? 1 : Math.min(1, (t - b.fell) / 0.3);
      shadow(p.x, p.y + 6, 11); ctx.save(); ctx.translate(Math.round(p.x), Math.round(p.y + 2 * k - Math.sin(k * Math.PI) * 7)); ctx.rotate((left ? 1 : -1) * k * Math.PI / 2);
      ctx.drawImage(Art.hero('side', { at: 'hurt' }, left, game.look, dressed()), -20, -29); ctx.restore(); return;
    }
    if (p.safe > 0 && p.lift <= 0 && p.dash <= 0 && Math.floor(t * 18) % 2) return;
    const c = Math.cos(p.face), s = Math.sin(p.face);
    const dir = Math.abs(c) > Math.abs(s) * 0.9 ? 'side' : s < 0 ? 'up' : 'down', me = bodyOf(p, t), worn = dressed(), tones = Art.hero.kit.arm(game.look, worn);
    const gripped = Rules.ammo(game, Items.held(game)) > 0 || !['ball', 'auraboomerang'].includes(Items.held(game).type), { at, n } = me;
    const img = Art.hero(dir, { at, n, one: gripped, shut: !calm && t % 3.4 < 0.13 }, dir === 'side' && c < 0, game.look, worn);
    if (p.dash > 0 && running && !calm && t - me.echo > 0.035) { me.echo = t; shades.push({ img, x: p.x, y: p.y - 9, life: 0.2 }); }
    shadow(p.x, p.y + 7, 7);
    // An updraft lifts the drawing but leaves the shadow on the ground.
    if (p.lift > 0) p = { ...p, y: p.y - Math.sin(p.lift / DATA.signatures.umbrella.time * Math.PI) * 22 };
    const item = Items.held(game), kind = item.type, ranged = !!Items.type(item).ammo, metal = DATA.rarities[item.rarity].colour, w = p.swing;
    const weapon = () => {
      if (item.rift && running && Math.random() < (w ? 0.35 : 0.08)) bits.push(riftMote(p));
      // Ethereals swing their own sprite, trailing motes of their element.
      if (Items.isEthereal(item) || !['sword', 'hammer', 'bow'].includes(kind)) {
        const big = kind === 'hammer', side = w && w.combo === 1 ? -1 : 1, k = w ? Math.max(0, Math.min(1, big ? (w.t - 0.16) / 0.12 : w.t / 0.13)) : 0;
        const a = ranged ? p.face : w ? w.angle + side * (-1.5 + 3 * k) : restOf(p), far = ranged ? (kind === 'ball' ? 10 : 6) - (w && w.done ? 3 : 0) : w ? (kind === 'dagger' ? 16 : 20) : 11;
        if (kind === 'ball' && Rules.ammo(game, item) < 1) return;
        if (WIELD[kind]) { WIELD[kind](p, w, item, t); return; }
        const x = p.x + Math.cos(a) * far, y = p.y + Math.sin(a) * far, img = Art.icon(item);
        ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a + Math.PI / 4); if (kind === 'ball') ctx.scale(0.6, 0.6); ctx.drawImage(img, -12, -12); ctx.restore();
        if (Items.isEthereal(item) && running && Math.random() < (w ? 0.6 : 0.12)) bits.push({ x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 8, vx: Math.random() * 20 - 10, vy: -15, life: 0.5, col: Art.TINT[DATA.trees[item.trees[0].id].element] });
        return;
      }
      if (kind === 'bow') {
        const a = p.face, bx = p.x + Math.cos(a) * 8, by = p.y + Math.sin(a) * 8, pull = w && !w.done ? 4 : 0;
        for (let i = -7; i <= 7; i++) {
          const f = 3 - i * i / 14;
          box(Math.abs(i) > 5 ? metal : '#8a5638', bx + Math.cos(a) * f - Math.sin(a) * i, by + Math.sin(a) * f + Math.cos(a) * i, 2, 2);
          const g = -1 - pull * (1 - Math.abs(i) / 7);
          box('#f4ead2', bx + Math.cos(a) * g - Math.sin(a) * i, by + Math.sin(a) * g + Math.cos(a) * i, 1, 1);
        }
        return;
      }
      const big = kind === 'hammer', side = w && w.combo === 1 ? -1 : 1, k = w ? Math.max(0, Math.min(1, big ? (w.t - 0.16) / 0.12 : w.t / 0.13)) : 0;
      const a = w ? w.angle + side * (-1.5 + 3 * k) : restOf(p), len = w ? 26 : big ? 17 : 21;
      const at = (i, o, col, z) => box(col, p.x + Math.cos(a) * i - Math.sin(a) * o - 1, p.y + Math.sin(a) * i + Math.cos(a) * o, z, z);
      for (let i = 5; i < len; i++) box('#1b1524', p.x + Math.cos(a) * i - 2, p.y + Math.sin(a) * i - 1, 4, 4);
      if (!big) for (const o of [-3, -2, 2, 3]) at(10, o, '#f7d86c', 2);
      for (let i = 5; i < len; i++) at(i, 0, big || i < 8 ? '#6b3f2e' : i === 8 ? '#f7d86c' : i % 5 ? '#e9f4f0' : metal, 2);
      if (big) for (let i = len - 3; i < len + 4; i += 2) for (let o = -6; o <= 6; o += 2) at(i, o, Math.abs(o) > 4 ? '#1b1524' : i > len ? '#e9f4f0' : metal, 3);
    };
    // Weapons are held at chest height. The arm goes wherever the handle does.
    const armed = () => { ctx.save(); ctx.translate(0, -2); weapon(); ctx.restore(); if (gripped) drawArm(p, w, item, dir, c < 0, me, tones); };
    if (dir === 'up') armed();
    drawScarf(p, me, tones, dir !== 'up', t);
    if (p.veil > 0) ctx.globalAlpha = 0.4;
    // Landing, being hit and setting off each squash or stretch the body for a moment.
    const tall = 1 + me.squash, high = Math.round(img.height * tall), wide = Math.round(img.width * (2 - tall));
    ctx.drawImage(img, Math.round(p.x) - (wide >> 1), Math.round(p.y) + 7 - Math.round(40 * tall), wide, high);
    if (me.white) { ctx.globalAlpha = 0.75; ctx.drawImage(whitened(img), Math.round(p.x) - (wide >> 1), Math.round(p.y) + 7 - Math.round(40 * tall), wide, high); }
    ctx.globalAlpha = 1;
    drawScarf(p, me, tones, dir === 'up', t);
    if (dir !== 'up') armed();
    if (at === 'cast' && !calm) for (let i = 0; i < 5; i++) { const a = t * 9 + i * 1.26, x = p.x + (dir === 'side' ? Math.sign(c) * 9 : dir === 'down' ? 9 : -9), y = p.y - (dir === 'side' ? 8 : 10); box(i % 2 ? '#ffffff' : '#9fe0ff', x + Math.cos(a) * (3 + me.left * 14), y + Math.sin(a) * (3 + me.left * 14), 2, 2); }
    // A rod is in your other hand for as long as its lines are out.
    for (const line of new Map(game.shots.filter(o => o.kind === 'hook').map(o => [o.item.id, o])).values()) place(Art.icon(line.item), p.x + Math.cos(line.angle) * 12, p.y + Math.sin(line.angle) * 12, line.angle);
    if (w && !ranged && kind === 'anchor') {
      const r = DATA.types.anchor.reach - 8 + w.tempo * 2, a = w.angle + w.t / DATA.types.anchor.swing * Math.PI * 2;
      ctx.strokeStyle = w.combo === 3 ? '#f7d86c' : '#ffffff'; ctx.globalAlpha = 0.25 + w.tempo * 0.1; ctx.lineWidth = 3 + w.tempo * 0.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, a - 0.8 - w.tempo * 0.25, a); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (w && !ranged && kind !== 'concertina') {
      const t0 = kind === 'hammer' ? 0.16 : 0, k = (w.t - t0) / 0.12, last = w.combo === DATA.types[kind].combo.length - 1, size = DATA.types[kind].reach - 7;
      if (k > 0 && k < 1.4) {
        const d = w.combo === 1 ? -1 : 1, big = last ? 5 : 0;
        ctx.strokeStyle = last ? '#f7d86c' : '#ffffffdd';
        ctx.lineWidth = 3 + big / 2 + (kind === 'hammer' ? 2 : 0);
        ctx.beginPath();
        ctx.arc(p.x, p.y, size + big, w.angle + d * (-1.3 + 1.2 * Math.min(1, k)), w.angle + d * (-1.3 + 2.6 * Math.min(1, k)), d < 0);
        ctx.stroke();
      }
    }
    if (p.primed > 0) for (let i = 0; i < 4; i++) box('#f7d86c', p.x + Math.cos(t * 8 + i * 1.57) * 12, p.y + Math.sin(t * 8 + i * 1.57) * 9, 2, 2);
  }

  // What each mob was doing a moment ago, so its drawing can wind up, strike and flinch
  const views = new Map();
  function viewOf(e, t) {
    const v = views.get(e.id) || { was: e.state, wind: 1, struck: -9, hurt: -9, flash: 0 };
    if (e.state === 'windup' && v.was !== 'windup') v.wind = Math.max(0.1, e.t);
    if (v.was === 'windup' && e.state !== 'windup' && e.state !== 'stunned') v.struck = t;
    if (e.flash > 0 && v.flash <= 0) v.hurt = t;
    v.was = e.state; v.flash = e.flash; v.seen = t;
    views.set(e.id, v);
    if (views.size > 60) for (const [id, o] of views) if (t - o.seen > 3) views.delete(id);
    return v;
  }

  function drawEnemy(e, t) {
    const look = e.flash > 0 ? 'flash' : e.chilled > 0 ? 'cold' : e.soaked > 0 ? 'wet' : 'dry', pace = Math.floor(e.walk / 6) % 4, view = viewOf(e, t);
    const wind = e.state === 'windup' ? Math.min(3, 1 + Math.floor((1 - Math.max(0, e.t) / view.wind) * 3)) : 0, hit = t - view.struck < 0.24, still = e.walk === view.walk;
    view.walk = e.walk;
    const jolt = e.state === 'windup' ? Math.round(Math.sin(t * 70)) : 0;
    let img;
    const lift = liftOf(e, t);
    if (e.boss) { drawBoss(e, t, look); return; }
    if (e.kind === 'sapling') {
      const rise = e.state === 'emerge' ? 1 - Math.max(0, e.t) / 1.2 : 1, img = view.img = BossArt.sapling(calm ? 0 : Math.floor(t * 5 + e.id) % 4, wind, look), high = Math.max(1, Math.round(44 * Math.min(1, rise)));
      shadow(e.x, e.y + 14, 14); ctx.drawImage(img, 0, 0, 40, high, Math.round(e.x - 20 + jolt), Math.round(e.y + 18 - high), 40, high);
      return;
    }
    if (e.kind === 'kilnback') {
      const heat = e.state === 'charge' ? 2 : e.state === 'windup' ? (Math.floor(t * 14) % 2 ? 2 : 1) : e.state === 'stunned' ? 0 : 1;
      img = Art.tortoise(e.face, heat, pace, look, e.broken, e.size, e.state === 'charge' ? -1 : e.state === 'stunned' ? 2 : wind);
      if (running && heat && Math.random() < (heat > 1 ? 0.7 : 0.12)) bits.push({ x: e.x + Math.random() * 6 - 3, y: e.y - 8, vx: Math.random() * 10 - 5, vy: -30, life: 0.6, col: heat > 1 ? '#ffb03f' : '#8f8f8f' });
    } else if (e.kind === 'twin') {
      const c = Math.cos(e.face), s = Math.sin(e.face), dir = Math.abs(c) > Math.abs(s) * 0.9 ? 'side' : s < 0 ? 'up' : 'down';
      img = Art.shadowOf(game.look, dressed(), dir, e.state === 'charge' ? { at: 'dash', n: 0 } : e.state === 'windup' ? { at: 'strike' } : still ? 0 : { at: 'run', n: Math.floor(e.walk / 5.2) % 8 }, dir === 'side' && c < 0, e.state === 'windup' || e.state === 'charge', look === 'dry' ? '' : look, e.size);
      if (running && (e.state === 'charge' || e.slide > 0 || Math.random() < 0.15)) shades.push({ img, x: e.x, y: e.y - 9 * e.size, life: 0.25 });
    } else {
      img = Art.creature(e.kind, Math.cos(e.face) < 0, {
        lit: e.snuff <= 0, pose: e.state, walk: still && !e.air ? 1 : pace, breath: still && !e.still && Math.floor(t * 1.6 + e.id * 0.4) % 2 ? 1 : 0, wind, hit, air: e.kind === 'toad' && e.state === 'charge', charge: e.state === 'charge', broken: e.broken,
        down: e.state === 'stunned' || (e.kind === 'cog' || e.kind === 'shroom') && e.state === 'rest' && !hit || e.kind === 'skywyrm' && !e.air && e.state !== 'emerge', dive: e.air && e.state === 'windup' && e.t < 0, look: Math.sin(e.face) < -0.75 ? -1 : Math.sin(e.face) > 0.6 ? 1 : 0
      }, look, e.size);
    }
    if (e.tier) {
      ctx.strokeStyle = DATA.rarities[e.tier].colour; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(Math.round(e.x), Math.round(e.y + 8 * e.size), 15 * e.size, 7 * e.size, 0, 0, 7); ctx.stroke();
    }
    if (!e.clone) shadow(e.x, e.y + 7 * e.size, e.kind === 'wickling' ? 6 * e.size : 14 * e.size);
    if (e.monarch) {
      ctx.strokeStyle = '#ff9fd0'; ctx.lineWidth = 2; ctx.globalAlpha = 0.5 + Math.sin(t * 5) * 0.3;
      ctx.beginPath(); ctx.ellipse(e.x, e.y + 9, 21 + Math.sin(t * 5) * 2, 10, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      if (running && Math.random() < 0.3) bits.push({ x: e.x + Math.random() * 30 - 15, y: e.y + 8, vx: 0, vy: -45, life: 0.6, col: '#ff9fd0' });
    }
    view.img = img;
    // It climbs out of the rift, lunges when it strikes, and is knocked back and squashed when it's hit.
    const rise = e.state === 'emerge' ? Math.max(0.05, Math.min(1, 1 - e.t / 0.7)) : 1, ouch = calm ? 0 : Math.max(0, 1 - (t - view.hurt) / 0.16), lunge = hit && !calm && LUNGE[e.kind] ? Math.sin((t - view.struck) / 0.24 * Math.PI) * LUNGE[e.kind] : 0;
    const crouch = wind && !calm ? wind * 0.03 : 0, wide = (1 + ouch * 0.12 + crouch) * (0.6 + 0.4 * rise), tall = (1 - ouch * 0.14 - crouch) * rise, dx = Math.cos(e.face) * (lunge - ouch * 3), dy = Math.sin(e.face) * (lunge - ouch * 3);
    ctx.globalAlpha = Math.min(1, rise * 1.6);
    // A Mirage Fox pulls apart just before it splits.
    if (e.splitting && e.state === 'windup' && !calm) for (const side of [-1, 1]) { ctx.globalAlpha = 0.35; ctx.drawImage(img, Math.round(e.x + side * (view.wind - Math.max(0, e.t)) * 40 - img.width / 2), Math.round(e.y - img.height / 2 - 2)); ctx.globalAlpha = 1; }
    ctx.drawImage(img, Math.round(e.x + dx - img.width * wide / 2 + jolt), Math.round(e.y + dy + img.height * (0.5 - tall) - 2 - lift), Math.round(img.width * wide), Math.round(img.height * tall));
    ctx.globalAlpha = 1;
    if (e.kind === 'twin') drawShadowBlade(e, t, dx, dy);
    if (e.kind === 'drone' && e.state === 'windup') {
      const locked = e.t <= DATA.mobs.drone.lock, len = DATA.mobs.drone.beam;
      for (const off of e.level >= 45 ? [-0.35, 0, 0.35] : [0]) { ctx.strokeStyle = locked ? '#ff4a5e' : '#ff9fb6'; ctx.globalAlpha = locked ? 0.6 + Math.sin(t * 50) * 0.3 : 0.45; ctx.lineWidth = locked ? 3 : 1; ctx.beginPath(); ctx.moveTo(e.x, e.y - lift); ctx.lineTo(e.x + Math.cos(e.aim + off) * len, e.y + Math.sin(e.aim + off) * len); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    if (e.kind === 'jelly' && e.state === 'windup') for (let i = 0; i < 30; i++) { const k = (i / 30 + t * 1.1) % 1, a = i * 2.4 + k * 3, d = (1 - k) * DATA.mobs.jelly.reach * e.size; ctx.globalAlpha = k; box(i % 3 ? '#a78bff' : '#ffffff', e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.8, 2, 2); ctx.globalAlpha = 1; }
    const head = e.y - top(e) - lift;
    if (e.monarch) for (const [i, h] of [[-6, 6], [-4, 3], [-2, 4], [0, 8], [2, 4], [4, 3], [6, 6]]) box(h > 5 ? '#fff6c9' : '#f7d86c', e.x + i - 1, head + 5 - h, 2, h + 2);
    // The Runaway's sack, shining so you can find it
    if (e.sack) {
      const x = e.x - Math.cos(e.face) * 9, y = e.y - 9;
      box('#1b1524', x - 6, y - 7, 12, 13); box('#c98a4a', x - 5, y - 4, 10, 9); box('#e8b06a', x - 4, y - 3, 4, 4); box('#f7d86c', x - 3, y - 6, 6, 2);
      if (running && Math.random() < 0.4) bits.push({ x: x + Math.random() * 12 - 6, y: y + Math.random() * 10 - 5, vx: 0, vy: -14, life: 0.6, col: '#f7d86c' });
    }
    if (e.kind === 'magpie') for (let i = 0; i < e.caught; i++) box('#f4ead2', e.x - 10 + i * 5, e.y - 20, 2, 7);
    if (e.state === 'stunned') for (let i = 0; i < 3; i++) {
      const a = t * 5 + i * 2.1;
      box('#f7d86c', e.x + Math.cos(a) * 11, head + 4 + Math.sin(a) * 3, 2, 2);
    }
  }
  const LUNGE = { magpie: 9, stillwight: 7, cog: 2, mossmother: 3, parallax: 4, tollkeeper: 4, wickling: 3, echolisk: 3 };
  let shades = []; // What a Shadow Twin leaves behind it
  function drawShadowBlade(e, t, dx, dy) {
    if (e.state === 'stunned') return;
    const up = e.state === 'windup', going = e.state === 'charge', a = going ? e.face : up ? e.face - 2.3 : e.face + 0.9, len = 17 * e.size, x = e.x + dx + Math.cos(a) * 7, y = e.y + dy + Math.sin(a) * 6;
    for (let i = 0; i < len; i += 1.5) box(i < 4 ? '#2a1a4a' : up ? '#ffffff' : i > len - 4 ? '#ffffff' : '#a78bff', x + Math.cos(a) * i - 1, y + Math.sin(a) * i - 1, 2, 2);
    if (going) { ctx.strokeStyle = '#ff9fdc'; ctx.globalAlpha = 0.7; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(e.x - Math.cos(e.face) * 44, e.y - Math.sin(e.face) * 44); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke(); ctx.globalAlpha = 1; }
  }
  // How high off the ground something is drawn
  const liftOf = (e, t) => DATA.mobs[e.kind].hover ? (e.state === 'stunned' ? 0 : DATA.mobs[e.kind].hover + Math.round(Math.sin(t * 3 + e.id) * 2))
    : e.kind === 'toad' && e.state === 'charge' ? Math.round(Math.sin(Math.max(0, 1 - e.t / DATA.mobs.toad.hop) * Math.PI) * 26)
    : e.kind === 'twin' ? 9 * e.size : e.kind === 'wickling' ? Math.round(Math.abs(Math.sin(e.walk / 7)) * 4) : !e.air ? 0
    : e.state === 'windup' && e.t < 0 ? Math.round(24 * Math.max(0, 1 + e.t / DATA.mobs.skywyrm.dive)) : 24 + Math.round(Math.sin(t * 4 + e.id) * 2);
  // A boss leaves its charm hanging in the air, and it drifts over to you.
  let charm = null;
  function drawCharm(t, dt) {
    if (!charm) return;
    charm.t += running ? dt : 0;
    const p = game.player, k = charm.first ? Math.max(0, Math.min(1, (charm.t - 2.6) / 0.9)) : 0, ease = k * k;
    if (!charm.first && charm.t > 1.8) { burst(charm.x, charm.y - 20, [DATA.rarities[4].colour, '#ffffff', Art.badgeTint(`charm_${charm.id}`)], 40, 120); charm = null; return; }
    if (k >= 1) { burst(p.x, p.y - 12, [Art.badgeTint(`charm_${charm.id}`), '#ffffff'], 30, 90); charm = null; return; }
    const x = charm.x + (p.x - charm.x) * ease, y = charm.y - 24 - Math.sin(Math.min(1, charm.t * 2) * 1.57) * 22 + (calm ? 0 : Math.sin(t * 3) * 3) + (p.y - 12 - charm.y + 46) * ease, img = Art.badge(`charm_${charm.id}`), s = 34 * (1 - ease * 0.6);
    ctx.globalAlpha = charm.first ? 0.3 : 0.15; ctx.fillStyle = Art.badgeTint(`charm_${charm.id}`); for (const r of [30, 20]) { ctx.beginPath(); ctx.arc(x, y, r * s / 34, 0, 7); ctx.fill(); }
    ctx.globalAlpha = charm.first ? 1 : 0.6; ctx.drawImage(img, Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); ctx.globalAlpha = 1;
  }
  // The six charms, whether you have them yet or not
  function charmsHtml() {
    return Object.entries(DATA.bosses).sort((a, b) => a[1].omen.level - b[1].omen.level).map(([id, b]) => {
      const s = DATA.stars[b.star], own = game.stars[b.star], who = b.name.split(',')[0];
      return `<li class="${own ? '' : 'none'}" style="--r:${Art.badgeTint(`charm_${b.star}`)}"><img src="${Art.badge(`charm_${b.star}`).toDataURL()}" alt=""><div><b>${s.name}</b><span>${s.text}</span><em>${own ? `Won from ${who}` : `Beat ${who} to win it`}</em></div></li>`;
    }).join('');
  }
  // Bosses who aren't always on the floor cast a shadow of where they'll come down.
  function drawBoss(e, t, look) {
    if (e.rouse > 0 && !e.away) { ctx.fillStyle = '#ffe9a0'; ctx.strokeStyle = '#fff6c9'; ctx.lineWidth = 2; ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.arc(e.x, e.y - 12, 62, 0, 7); ctx.fill(); ctx.globalAlpha = 0.8; ctx.stroke(); ctx.globalAlpha = 1; }
    if (e.kind !== 'odrun') { BOSS[e.kind](e, t, look); if (e.state === 'stunned' && !calm) dizzy(e, t); return; }
    const mood = e.state === 'stunned' ? 'hurt' : e.armed > 0 ? 'strike' : 'hold', img = Art.odrun(mood, e.phase, look);
    const shiver = e.state === 'windup' ? Math.round(Math.sin(t * 60) * 1.5) : e.state === 'stunned' ? 0 : Math.round(Math.sin(t * 1.6));
    if (e.act === 'leap' && e.away) {
      const up = Math.sin(Math.max(0, Math.min(1, e.t / 0.9)) * Math.PI) * 190, k = 1 - e.t / 0.9, x = e.x + (e.sx - e.x) * k, y = e.y + (e.sy - e.y) * k;
      shadow(x, y + 34, 52 - up * 0.12); ctx.drawImage(img, Math.round(x - 66), Math.round(y - 74 - up)); return;
    }
    shadow(e.x, e.y + 34, 52);
    ctx.drawImage(img, Math.round(e.x - 66 + (e.state === 'windup' ? shiver : 0)), Math.round(e.y - 74 + (e.state === 'windup' ? 0 : shiver)));
    if (e.state === 'windup') { ctx.strokeStyle = '#ff5c5c'; ctx.lineWidth = 2; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(e.x, e.y, 20 + (1 - Math.max(0, e.t) / DATA.mobs.odrun.windup) * 26, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    if (e.state === 'stunned') for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.26; box('#f7d86c', e.x + Math.cos(a) * 24, e.y - 52 + Math.sin(a) * 6, 3, 3); }
  }

  const dizzy = (e, t) => { for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.26; box('#f7d86c', e.x + Math.cos(a) * 24, e.y - ({ malakar: 40, pyraxis: 40 }[e.kind] || 50) + Math.sin(a) * 6, 3, 3); } };
  const stamp = (img, x, y, jolt = 0) => ctx.drawImage(img, Math.round(x - img.width / 2 + jolt), Math.round(y - img.height / 2));
  const jolted = (e, t) => e.state === 'windup' && !calm ? Math.round(Math.sin(t * 60) * 1.5) : 0;
  const poseOf = e => e.state === 'stunned' ? 'hurt' : e.armed > 0 || e.state === 'windup' ? 'strike' : 'hold';
  // A bubble round a boss that something else is keeping safe, and a thread to each of its keepers
  function guarded(e, t, col, r) {
    if (!e.guarded) return;
    ctx.strokeStyle = col; ctx.lineWidth = 1.5;
    for (const o of game.enemies) if (o !== e && o.hp > 0) { ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.quadraticCurveTo((e.x + o.x) / 2, (e.y + o.y) / 2 - 18 + Math.sin(t * 3 + o.id) * 6, o.x, o.y - 4); ctx.stroke(); }
    ctx.globalAlpha = 0.16; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(e.x, e.y - 6, r, r * 1.05, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.8; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
  }
  const BOSS = {
    pyraxis(e, t, look) {
      const beat = calm ? 0 : Math.floor(t * (e.state === 'windup' ? 9 : 4)) % 4;
      if (e.away) {
        // Up, a circling shadow, and then down hard
        const gone = 1.9 - e.t, img = BossArt.pyraxis('strike', beat, look);
        if (e.act === 'raid') {
          // Flying low along the strip it's about to burn
          if (running) e.fly = e.passing === e.pass ? (e.fly ?? 9) + 0.016 : 0; e.passing = e.pass;
          const x = e.way > 0 ? DATA.hall.l - 60 + e.fly * 620 : DATA.hall.r + 60 - e.fly * 620;
          if (e.pass && e.fly > 0 && e.fly < 1) { shadow(x, e.sy + 20, 60); stamp(img, x, e.sy - 50); }
          return;
        }
        if (gone < 0.6) { shadow(320, 126, 60 - gone * 40); stamp(img, 320, 96 - gone * 420); }
        else if (e.t < 0.32) { shadow(e.sx, e.sy + 20, 66); stamp(img, e.sx, e.sy - 14 - e.t * 760); }
        else { const w = 44 + Math.sin(t * 9) * 3; ctx.globalAlpha = 0.4; ctx.fillStyle = '#1b1524'; const x = e.t < 0.75 ? e.sx : 320 + (e.sx - 320) * Math.min(1, (gone - 0.6) * 2), y = e.t < 0.75 ? e.sy : 126 + (e.sy - 126) * Math.min(1, (gone - 0.6) * 2); ctx.beginPath(); ctx.ellipse(x, y, w, 9, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y, 12, 20, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
        return;
      }
      const fire = e.state === 'charge' && e.breath != null, img = BossArt.pyraxis(e.state === 'stunned' ? 'hurt' : fire || e.act === 'breath' ? 'breath' : poseOf(e), beat, look);
      shadow(e.x, e.y + 28, 60); stamp(img, e.x, e.y - 26, jolted(e, t));
      if (e.act === 'breath' && e.state === 'windup') {
        // Shows where the first flame will go, and lights up the throat
        for (const [r, col] of [[9, '#ff8f3d'], [6, '#ffe27a'], [3, '#ffffff']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(e.x, e.y + 2, r * (1.2 - e.t * 0.6), 0, 7); ctx.fill(); }
        ctx.strokeStyle = '#ff5c5c'; ctx.globalAlpha = 0.6; ctx.lineWidth = 2; for (const side of [-0.65, 0.65]) { const w = e.aim + side; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(w) * 20, e.y + 2 + Math.sin(w) * 20); ctx.lineTo(e.x + Math.cos(w) * 290, e.y + 2 + Math.sin(w) * 290); ctx.stroke(); } ctx.globalAlpha = 1;
      }
      if (fire) for (const [share, cols] of [[1, ['#c43a3a', '#e8543a', '#ff8f3d']], [0.62, ['#ff8f3d', '#ffb03f', '#ffe27a']], [0.28, ['#ffe27a', '#ffffff', '#ffffff']]]) for (let d = 6; d < 326 * (0.7 + share * 0.3); d += 6) {
        const tick = Math.floor(t * 24), n = Art.noise(Math.floor(d / 6), tick), w = (4 + d * 0.075) * share * (0.8 + n * 0.4), a = e.breath + (Art.noise(tick, Math.floor(d / 6)) - 0.5) * 0.16, x = e.x + Math.cos(a) * d, y = e.y + 2 + Math.sin(a) * d;
        if (!Bosses.inside(x, y)) break;
        ctx.fillStyle = cols[d > 165 ? 0 : d > 80 ? 1 : 2]; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), w, 0, 7); ctx.fill();
        if (n > 0.8 && share === 1) box('#ffb03f', x - Math.sin(a) * w * 1.3, y + Math.cos(a) * w * 1.3, 3, 3);
      }
    },
    colossus(e, t, look) {
      // Two feet at the far wall. One lifts before it stamps.
      const step = e.stomp || 0, foot = BossArt.foot();
      if (step && running) e.stomp = Math.max(0.01, step - 0.016);
      for (const side of [-1, 1]) { const up = step > 0.02 && (step > 0.35 ? side < 0 : side > 0) ? Math.sin(Math.min(1, step / 0.7) * Math.PI) * 26 : 0; ctx.globalAlpha = 0.35; ctx.fillStyle = '#1b1524'; ctx.beginPath(); ctx.ellipse(320 + side * 62, 108, 50 - up * 0.5, 9, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; stamp(foot, 320 + side * 62, 68 - up); }
      if (e.act === 'palm' && e.state === 'windup') {
        const k = Math.max(0, e.t / e.total), size = 1.25 - k * 0.5;
        ctx.globalAlpha = 0.45 - k * 0.25; ctx.fillStyle = '#1b1524'; ctx.beginPath(); ctx.ellipse(e.sx, e.sy, 46 * size, 34 * size, 0, 0, 7); ctx.fill(); for (let i = -1; i < 3; i++) { ctx.beginPath(); ctx.ellipse(e.sx - 8 + i * 17 * size, e.sy + 34 * size, 7 * size, 20 * size, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
        if (e.t < 0.2) stamp(BossArt.hand('palm', e.phase, look), e.sx, e.sy - 6 - e.t * 1100);
      } else if (e.act === 'swat' && e.state === 'windup') {
        // Red across the whole hall, from the side the hand is coming from
        const { l, r } = DATA.hall, wide = r - l, x = e.way > 0 ? l + 8 : r - 8, k = 1 - e.t / e.total; ctx.fillStyle = '#ff5c5c'; ctx.globalAlpha = 0.18; ctx.fillRect(l, e.sy - 28, wide, 56); ctx.globalAlpha = 0.32; ctx.fillRect(e.way > 0 ? l : r - wide * k, e.sy - 28, wide * k, 56); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(Math.round(x - e.way * (30 + k * 24)), Math.round(e.sy)); ctx.scale(e.way, 1); const img = BossArt.hand('swat', e.phase, look); ctx.drawImage(img, -img.width / 2, -img.height / 2 - 4); ctx.restore();
      } else if (!e.away) {
        if (e.down === 'swat' && e.state === 'rest' || e.state === 'charge') { shadow(e.x, e.y + 24, 60); ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y)); ctx.scale(e.way, 1); const img = BossArt.hand('swat', e.phase, look); ctx.drawImage(img, -img.width / 2, -img.height / 2 - 4); ctx.restore(); if (e.state === 'charge' && !calm) for (let i = 0; i < 6; i++) box('#ffffff', e.x - e.way * (50 + i * 14), e.y - 24 + Art.noise(i, Math.floor(t * 30)) * 48, 16, 2); }
        else { shadow(e.x, e.y + 30, 70); stamp(BossArt.hand('palm', e.phase, look), e.x, e.y - 6); }
        if (e.state === 'rest' && e.t > 0.4) for (const s of [-1, 1]) { ctx.fillStyle = '#f7d86c'; ctx.globalAlpha = 0.6 + Math.sin(t * 8) * 0.3; ctx.beginPath(); ctx.ellipse(e.x, e.y, 44 + s * 3, 38 + s * 3, 0, 0, 7); ctx.lineWidth = 1.5; ctx.strokeStyle = '#f7d86c'; ctx.stroke(); ctx.globalAlpha = 1; }
      }
    },
    malakar(e, t, look) {
      const hover = e.state === 'stunned' || calm ? 0 : Math.sin(t * 2.4) * 3;
      shadow(e.x, e.y + 20, 22); stamp(BossArt.malakar(poseOf(e), calm ? 0 : Math.floor(t * 6) % 4, look), e.x, e.y - 14 + hover);
      if (e.armed > 0 && !calm) for (let i = 0; i < 6; i++) { const a = t * 3 + i * 1.05; box(i % 2 ? '#ff9fdc' : '#6fd6d0', e.x + Math.cos(a) * 32, e.y + 12 + Math.sin(a) * 9, 3, 3); }
      guarded(e, t, '#c08cf5', 34);
    },
    blight(e, t, look) {
      // The floor round it glows and throbs like something breathing
      const throb = calm ? 0.5 : 0.5 + Math.sin(t * 2.4) * 0.5;
      for (let i = 0; i < 9; i++) { const a = 0.15 + i * 0.355, n = 60 + (i * 37 % 50); ctx.globalAlpha = 0.35 + throb * 0.35; for (let d = 34; d < n; d += 3) box(d + 3 >= n ? '#ffe0ec' : '#d6245a', e.x + Math.cos(a + Math.sin(d * 0.12 + i) * 0.13) * d * 1.3, e.y + 26 + Math.sin(a + Math.sin(d * 0.12 + i) * 0.13) * d * 0.62, 3, 2); }
      ctx.globalAlpha = 1; shadow(e.x, e.y + 26, 56);
      stamp(BossArt.blight(poseOf(e), calm ? 0 : Math.floor(t * 3) % 4, look), e.x, e.y - 34, jolted(e, t));
      if (!calm && running && Math.random() < 0.25) scene.toss(e.x + Math.random() * 160 - 80, e.y - 70, 1, ['#ff5f9d', '#d6245a'], { up: 10, float: true, speed: 14 });
      guarded(e, t, '#ff5f9d', 62);
    },
    chronarch(e, t, look) {
      const stopped = e.state === 'stunned', beat = stopped || calm ? 0 : Math.floor(t * 5) % 4;
      const arm = (a, len, wide, col) => {
        const c = Math.cos(a), s = Math.sin(a);
        if (!stopped) { ctx.strokeStyle = '#ff5c5c'; ctx.globalAlpha = 0.2; ctx.lineWidth = wide * 4; ctx.beginPath(); ctx.moveTo(e.x + c * 40, e.y + s * 40); ctx.lineTo(e.x + c * len, e.y + s * len); ctx.stroke(); ctx.globalAlpha = 1; }
        for (const [w, q] of [[wide + 3, '#1b1524'], [wide, col]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(e.x + c * 14, e.y + s * 14); ctx.lineTo(e.x + c * (len - 5), e.y + s * (len - 5)); ctx.stroke(); }
        ctx.fillStyle = '#1b1524'; ctx.beginPath(); ctx.moveTo(e.x + c * (len + 4), e.y + s * (len + 4)); ctx.lineTo(e.x + c * (len - 16) - s * 9, e.y + s * (len - 16) + c * 9); ctx.lineTo(e.x + c * (len - 16) + s * 9, e.y + s * (len - 16) - c * 9); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(e.x + c * len, e.y + s * len); ctx.lineTo(e.x + c * (len - 14) - s * 6, e.y + s * (len - 14) + c * 6); ctx.lineTo(e.x + c * (len - 14) + s * 6, e.y + s * (len - 14) - c * 6); ctx.fill();
      };
      shadow(e.x, e.y + 44, 46); stamp(BossArt.chronarch(poseOf(e), beat, e.phase, look), e.x, e.y, jolted(e, t));
      if (e.hand == null) return;
      const len = DATA.bosses.chronarch.hands;
      arm(e.short, len * 0.66, 5, '#c33f5c'); arm(e.hand, len, 4, '#4a3f8c'); if (e.phase === 2) arm(e.hand + Math.PI, len, 4, '#4a3f8c');
      if (e.hour) label(String(e.hour), e.x, e.y - 62, 16, '#fff0c0', 'center');
    }
  };

  const top = e => ({ pyraxis: 60, colossus: 50, malakar: 46, blight: 90, chronarch: 60, sapling: 20,  kilnback: 15, wickling: 14, toad: 13, shroom: 18, cog: 19, drone: 15, jelly: 16, twin: 19, mossmother: 19, magpie: 17, stillwight: 20, tollkeeper: 17, echolisk: 17, skywyrm: 17, parallax: 19, odrun: 60, dummy: 19 })[e.kind] * e.size;

  // ---------- Status bars ----------
  // Drawn on a second canvas at full screen resolution, so small text stays sharp.
  const over = $('over'), pen = over.getContext('2d');
  let note1 = { text: '', sub: '', life: 0 };
  const banner = (text, sub) => { note1 = { text, sub, life: 2.6 }; };
  // The status badges on a mob: a symbol, the time left if it runs out, and a count if it holds something.
  const STATUS = [
    ['air', e => e.air], ['unarmoured', e => e.boss && e.state === 'stunned' && e.t], ['still', e => e.still], ['broken', e => e.broken], ['warded', e => e.guarded || Rules.warded(game, e)],
    ['stunned', e => !e.boss && e.state === 'stunned' && e.t], ['withered', e => e.withered], ['burning', e => e.burning], ['poisoned', e => e.poisoned],
    ['fused', e => e.fused], ['linked', e => e.linked], ['tangled', e => e.tangled], ['soaked', e => e.soaked], ['chilled', e => e.chilled], ['snuffed', e => e.kind === 'wickling' && e.snuff],
    ['mana', e => e.stolen > 0, e => Math.round(e.stolen)], ['charge', e => e.kind === 'mossmother' && e.charge > 0, e => e.charge], ['arrow', e => e.kind === 'magpie' && e.caught > 0, e => e.caught]
  ];
  const charge = p => { const it = Items.held(game), own = it && Items.powerOf(it), c = own && Items.isEthereal(it) && own.charge; return c ? p.charges[it.id] || 0 : 0; };
  const built = p => { const it = Items.held(game); return !it ? 0 : Items.bonus(it, 'flurry') ? p.flurry.n : Items.bonus(it, 'focus') ? p.focus : 0; };
  const MINE = [
    ['burning', p => p.burning], ['poisoned', p => p.poisoned],
    ['taunt', p => p.taunt], ['thirst', p => p.thirst?.t], ['veil', p => p.veil], ['charge', p => charge(p) > 0, charge], ['focus', p => built(p) > 0, built],
    ['shell', p => p.shell], ['barrier', p => p.barrier.t], ['swap', p => p.primed], ['might', p => p.might.t || p.stored > 0], ['haste', p => p.haste.t], ['guard', p => Math.max(p.guard.t, ...game.totems.filter(o => Rules.dist(o, p) < o.r).map(o => o.life))], ['chilled', p => p.slow]
  ];
  // The longest time seen for each status, so its ring starts full.
  const longest = new WeakMap();
  function statuses(who, table = STATUS) {
    if (!longest.has(who)) longest.set(who, {});
    const most = longest.get(who), out = [];
    for (const [id, on, count] of table) {
      const left = on(who);
      if (!left || left < 0) { delete most[id]; continue; }
      if (left === true) { out.push({ id, left: null, n: count?.(who) }); continue; }
      if (!(most[id] >= left)) most[id] = left;
      out.push({ id, left: left / most[id] });
    }
    return out;
  }
  // A row of round badges. The coloured ring drains as the time runs out.
  function badges(list, x, y, size) {
    const gap = size * 1.14;
    x -= gap * (list.length - 1) / 2;
    pen.imageSmoothingEnabled = false;
    for (const s of list) {
      const r = size / 2, art = Math.max(1, Math.round(size * 0.87 / 13)) * 13, col = Art.badgeTint(s.id);
      pen.fillStyle = '#10181f'; pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill();
      pen.lineWidth = size * 0.11; pen.strokeStyle = s.left === null ? col : '#4b5a66';
      pen.beginPath(); pen.arc(x, y, r * 0.86, 0, 7); pen.stroke();
      if (s.left !== null) { pen.strokeStyle = col; pen.beginPath(); pen.arc(x, y, r * 0.86, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.left); pen.stroke(); }
      pen.drawImage(Art.badge(s.id), Math.round(x - art / 2), Math.round(y - art / 2), art, art);
      if (s.n) label(String(s.n), x + r * 0.8, y + r * 1.05, size * 0.5, '#ffffff');
      x += gap;
    }
  }

  function label(text, x, y, size, col, align = 'center', font = '"Atkinson Hyperlegible", sans-serif') {
    text = String(text).replace(/f(?=[fil])/g, 'f\u200c'); // The pixel font joins “fl” into something that reads as an A
    const key = `${text}|${size}|${col}|${align}|${font}`, was = signs.get(key);
    if (was?.img) { pen.drawImage(was.img, Math.round(x - was.x), Math.round(y - was.y)); return; }
    write(pen, text, x, y, size, col, align, font);
    // Outlined writing is slow to draw, so anything that stays the same is kept as a picture from its second frame on.
    if (!was) { if (signs.size > 250) signs.clear(); signs.set(key, {}); return; }
    const wide = Math.ceil(pen.measureText(text).width + size), img = Object.assign(document.createElement('canvas'), { width: wide, height: Math.ceil(size * 1.9) }), at = align === 'center' ? wide / 2 : align === 'right' || align === 'end' ? wide - size / 2 : size / 2;
    write(img.getContext('2d'), text, at, size * 1.3, size, col, align, font);
    Object.assign(was, { img, x: at, y: size * 1.3 });
  }
  const signs = new Map();
  document.fonts?.addEventListener?.('loadingdone', () => signs.clear());
  function write(pen, text, x, y, size, col, align, font) {
    pen.font = `700 ${size}px ${font}`; pen.textAlign = align;
    pen.lineWidth = size / 4; pen.strokeStyle = '#10181f'; pen.lineJoin = 'round';
    pen.strokeText(text, x, y); pen.fillStyle = col; pen.fillText(text, x, y);
  }
  // Remembers how full each bar was, so a blow can shake it and leave a pale strip where the health used to be.
  const gauges = new WeakMap();
  function gauge(who, key, share, dt) {
    if (!gauges.has(who)) gauges.set(who, {});
    const m = gauges.get(who)[key] ||= { at: share, ghost: share, hit: 0, wait: 0 };
    if (share < m.at - 0.0005) { if (key === 'life') m.hit = Math.min(0.45, Math.max(m.hit, 0.2) + (m.at - share) * 1.5); if (m.wait <= 0) m.wait = 0.4; }
    m.at = share; m.hit = Math.max(0, m.hit - dt); m.wait -= dt;
    if (m.wait <= 0) m.ghost -= dt * Math.max(0.25, (m.ghost - share) * 4);
    m.ghost = Math.max(share, m.ghost);
    return m;
  }
  // [colour, highlight, shade]
  const LIFE = { plain: ['#e8476f', '#ff8fa8', '#a82850'], burning: ['#ff8a2e', '#ffd07a', '#c24a12'], poisoned: ['#74c043', '#c4f08a', '#447a22'], withered: ['#a866d8', '#dcb2ff', '#6c3a96'],
    chilled: ['#7cc6f2', '#dcf4ff', '#4585b5'], soaked: ['#4a92e0', '#a5d0ff', '#2b5c9e'], stunned: ['#e8bd3c', '#fff0a8', '#a47c1a'], tangled: ['#5f9d5a', '#a9d99a', '#38663a'] };
  const ailing = e => LIFE[Object.keys(LIFE).find(k => k !== 'plain' && (k === 'stunned' ? e.state === 'stunned' : e[k] > 0))] || LIFE.plain;
  // One chunky pixel bar. `hit` shakes it, `over` lays a second colour on top, such as a barrier.
  function meter(x, y, w, h, m, cols, { text = '', size = h, over = 0, marks = [], tremble = 0 } = {}) {
    const u = Math.max(1, Math.round(h / 9)), jolt = calm ? 0 : Math.max(m.hit * 9, tremble), now = performance.now() / 1000;
    x = Math.round(x + Math.sin(now * 83) * jolt * u); y = Math.round(y + Math.cos(now * 97) * jolt * u * 0.6); w = Math.round(w); h = Math.round(h);
    const part = (from, to, top, tall, col) => { const a = Math.round(w * Math.max(0, Math.min(1, from))), b = Math.round(w * Math.max(0, Math.min(1, to))); if (b > a) { pen.fillStyle = col; pen.fillRect(x + a, y + top, b - a, tall); } };
    pen.fillStyle = '#10181f'; pen.fillRect(x - 2 * u, y - u, w + 4 * u, h + 2 * u); pen.fillRect(x - u, y - 2 * u, w + 2 * u, h + 4 * u);
    part(0, 1, 0, h, '#35203a'); part(0, 1, 0, u, '#22142a');
    part(m.at, m.ghost, 0, h, '#ffe9c4');
    part(0, m.at, 0, h, cols[0]); part(0, m.at, 0, Math.max(u, Math.round(h * 0.28)), cols[1]); part(0, m.at, h - Math.max(u, Math.round(h * 0.22)), Math.max(u, Math.round(h * 0.22)), cols[2]);
    if (over > 0) { part(0, over, 0, Math.max(u, Math.round(h * 0.45)), '#ffe9a8'); part(0, over, 0, u, '#ffffff'); }
    for (const share of marks) { pen.fillStyle = '#10181f'; pen.fillRect(x + Math.round(w * share) - Math.ceil(u / 2), y, u, h); }
    if (m.hit > 0.18) { pen.globalAlpha = Math.min(0.75, (m.hit - 0.18) * 3); part(0, m.at, 0, h, '#ffffff'); pen.globalAlpha = 1; }
    if (text) label(text, x + w / 2, y + h / 2 + size * 0.35, size, '#ffffff');
  }
  // Your own three bars, in the corner of the screen
  let dryAt = -9, puffAt = -9, earlyAt = -9;
  function drawMine(css, dt) {
    const p = game.player, box = $('meters'), x = ($('hud').offsetLeft + box.offsetLeft) * css, y = ($('hud').offsetTop + box.offsetTop) * css, wide = box.offsetWidth * css, now = performance.now() / 1000;
    const full = Items.maxHealth(game), mana = Items.maxMana(game), stamina = Items.maxStamina(game), share = Math.max(0, p.hp) / full, small = box.offsetWidth < 150;
    const coin = (small ? 13 : 26) * css, left = x + coin + 5 * css, w = wide - coin - 7 * css, tall = (small ? 13 : 18) * css, thin = (small ? 7 : 12) * css, gap = (small ? 5 : 7) * css;
    const row = (icon, at, h, m, cols, more) => { pen.imageSmoothingEnabled = false; pen.drawImage(Art.badge(icon), Math.round(x), Math.round(at + h / 2 - coin / 2), coin, coin); meter(left, at, w, h, m, cols, more); };
    const life = gauge(p, 'life', share, dt), top = y + 2 * css;
    const cols = p.burning > 0 ? LIFE.burning : p.poisoned > 0 ? LIFE.poisoned : p.slow > 0 ? LIFE.chilled : LIFE.plain, low = share < 0.25 && p.dead <= 0;
    row('heart', top, tall, life, low && Math.sin(now * 9) > 0 && !calm ? [cols[1], '#ffffff', cols[0]] : cols, { text: small ? `${Math.ceil(Math.max(0, p.hp))}` : `${Math.ceil(Math.max(0, p.hp))} / ${full}`, size: tall * (small ? 0.85 : 0.78), over: p.barrier.t > 0 ? p.barrier.power / full : 0, tremble: low && running ? 0.7 : 0 });
    const puffed = p.stamina < DATA.player.stamina.dash;
    row('breath', top + tall + gap, thin, gauge(p, 'stamina', p.stamina / stamina, dt), puffed ? ['#8fa3bd', '#c9d6e6', '#5d6f88'] : ['#4aa8ff', '#a8d8ff', '#2a6cc0'], { text: small ? '' : `${Math.floor(p.stamina)}`, size: thin * 0.9, tremble: now - puffAt < 0.35 ? 2 : 0 });
    // The bar fills while a dodge recharges, and turns white for a moment if you ask for one too early.
    const fill = 1 - Math.min(1, p.dashWait / (p.dashFull || DATA.player.dashWait)), ready = p.dashWait <= 0 || p.spare > 0, early = now - earlyAt < 0.25;
    row('haste', top + tall + thin + gap * 2, thin, { at: fill, ghost: fill, hit: 0, wait: 0 }, early ? ['#ff9f7d', '#ffd9c9', '#a8502a'] : ready ? ['#4fd6b0', '#c0ffe9', '#26856c'] : ['#6f8f8a', '#a9c4be', '#47605c'], { text: small ? '' : p.dashWait > 0 ? `${p.dashWait.toFixed(1)} s` : 'Dodge', size: thin * 0.9, tremble: early ? 1.5 : 0 });
    const dry = now - dryAt < 0.45;
    row('drop', top + tall + thin * 2 + gap * 3, thin, gauge(p, 'mana', p.mana / mana, dt), dry ? ['#ff5f86', '#ffb0c2', '#a82850'] : ['#a86bf0', '#dcbcff', '#6d3cb0'], { text: small ? '' : `${Math.floor(p.mana)}`, size: thin * 0.9, tremble: dry ? 2 : 0 });
  }

  function drawBars(dt) {
    const dpr = Math.min(2, devicePixelRatio || 1), wide = Math.round(over.clientWidth * dpr), high = Math.round(over.clientHeight * dpr);
    if (over.width !== wide || over.height !== high) { over.width = wide; over.height = high; }
    pen.clearRect(0, 0, wide, high);
    const k = wide / W, css = dpr, size = Math.max(11, Math.min(14, over.clientWidth / 62)) * css, cx = Math.round(cam.x), cy = Math.round(cam.y);
    const badgeSize = over.clientWidth > 600 ? 30 : 22;
    // Labels nearest the bottom are placed first, and any that would overlap move up.
    const placed = [];
    for (const e of [...game.enemies].sort((a, b) => b.y - a.y)) {
      if (e.monarch || e.state === 'emerge') continue;
      const x = (e.x - cx) * k, y = (e.y - cy - top(e) - (e.kind === 'wickling' ? 7 : liftOf(e, 0))) * k, w = 62 * css, h = Math.round(size * 0.92);
      if (x < -w || x > wide + w || y < 0 || y > high + 40) continue;
      const list = statuses(e), coin = badgeSize * css, tall = size * 1.5 + (list.length ? coin * 1.12 : 0) + h, span = 150 * css;
      let base = y;
      for (let again = true; again;) {
        again = false;
        for (const o of placed) if (Math.abs(o.x - x) < span && base > o.y - o.tall && base - tall < o.y) { base = o.y - o.tall - 2 * css; again = true; }
      }
      placed.push({ x, y: base, tall });
      let line = base - h - 2 * css;
      if (list.length) { badges(list, x, line + h - coin / 2, coin); line -= coin * 1.12; }
      meter(x - w / 2, line, w, h, gauge(e, 'life', e.hp / e.maxHp, dt), ailing(e), { text: `${Math.ceil(e.hp)}`, size: size * 0.88 });
      if (e.kind !== 'dummy') label(`Lv ${e.level} ${mobName(e)}`, x, line - 5 * css, size, e.tier ? DATA.rarities[e.tier].colour : '#ffffff');
    }
    for (const [i, boss] of game.enemies.filter(e => e.monarch && !e.clone).entries()) {
      const w = Math.min(wide * 0.62, 460 * css), x = wide / 2, y = ((over.clientWidth > 600 ? 82 : 60) + i * 78) * css, big = size * 1.3;
      label(boss.boss ? boss.name : `${boss.name}, ${mobName(boss)} Monarch`, x, y - 8 * css, big, boss.boss ? '#f7d86c' : DATA.rarities[boss.tier].colour, 'center', '"Pixelify Sans", monospace');
      meter(x - w / 2, y, w, 16 * css, gauge(boss, 'life', boss.hp / boss.maxHp, dt), ailing(boss), { text: `${Math.ceil(boss.hp)} / ${boss.maxHp}`, size: size, marks: boss.boss ? [0.33, 0.66] : [] });
      badges([...(boss.boss ? [] : [{ id: 'trait_' + boss.trait, left: null }]), ...statuses(boss)], x, y + 36 * css, badgeSize * css);
    }
    drawMine(css, dt);
    // A mark at the edge of the screen for every rift that's out of sight and still has mobs to send
    const edgeMark = (o, tone, name) => {
      const x = (o.x - cx) * k, y = (o.y - cy) * k, pad = 20 * css;
      if (x > 0 && x < wide && y > 0 && y < high) return;
      const a = Math.max(pad, Math.min(wide - pad, x)), b = Math.max(pad * 3.4, Math.min(high - pad, y)), s = (calm ? 8 : 8 + Math.sin(game.time * 5) * 1.5) * css;
      pen.save(); pen.translate(a, b); pen.rotate(Math.atan2(y - b, x - a));
      for (const [col, n] of [['#10181f', s + 3 * css], [tone, s]]) { pen.fillStyle = col; pen.beginPath(); pen.moveTo(n * 1.2, 0); pen.lineTo(-n * 0.8, -n); pen.lineTo(-n * 0.3, 0); pen.lineTo(-n * 0.8, n); pen.fill(); }
      pen.restore();
      if (name) label(name, Math.max(pad * 2, Math.min(wide - pad * 2, a)), b + (b > high - pad * 2 ? -14 : 24) * css, size, tone, 'center');
    };
    if (!game.arena && !game.yard && !game.omen && (!game.queue || game.queue.length)) for (const r of game.rifts || []) edgeMark(r, '#ff5fa8');
    for (const m of friends()) if (m !== game) edgeMark(m.player, m.player.dead > 0 ? '#ff5f7e' : '#7fdcff', m.name);
    const p = game.player, mine = p.dead > 0 ? [] : statuses(p, MINE);
    for (const m of friends()) {
      const q = m.player, x = (q.x - cx) * k, y = (q.y - cy + 15) * k, me = m === game;
      if (!m.name || q.dead > 0 && !m.team) continue;
      label(m.name, x, y, size, me ? '#fff6c9' : '#9fe8ff', 'center');
      if (me || q.dead > 0) continue;
      const w = 44 * css, share = Math.max(0, Math.min(1, q.hp / Items.maxHealth(m)));
      pen.fillStyle = '#10181f'; pen.fillRect(x - w / 2 - css, y + size * 0.75, w + 2 * css, 7 * css); pen.fillStyle = share < 0.35 ? '#ff5f7e' : '#7fdc8a'; pen.fillRect(x - w / 2, y + size * 0.75 + css, w * share, 5 * css);
    }
    if (mine.length) badges(mine, (p.x - cx) * k, (p.y - cy - 18) * k, badgeSize * css);
    if (speech && (speech.life -= running ? dt : 0) > 0) {
      pen.globalAlpha = Math.min(1, speech.life * 2);
      label(speech.text, (speech.x - cx) * k, Math.max(120 * css, (speech.y - cy) * k), 24 * css, '#ffffff', 'center', '"Pixelify Sans", monospace');
      pen.globalAlpha = 1;
    }
    if (note1.life > 0) {
      if (running) note1.life -= dt;
      pen.globalAlpha = Math.max(0, Math.min(1, note1.life * 2));
      const mid = high * (game.arena ? 0.55 : 0.36);
      label(note1.text, wide / 2, mid, Math.min(34 * css, wide / Math.max(17, note1.text.length * 0.68)), '#fff6c9', 'center', '"Pixelify Sans", monospace');
      if (note1.sub) label(note1.sub, wide / 2, mid + 28 * css, size * 1.25, '#ffd6ec');
      pen.globalAlpha = 1;
    }
  }

  function draw(t, dt) {
    frameView();
    const p = game.player;
    // In a boss hall the view leans towards the boss, so both of you stay in sight.
    const hall = DATA.hall, foe = game.arena && game.enemies.find(e => e.boss && !e.away), lean = (a, b) => foe ? a + Math.max(-115, Math.min(115, (b - a) * 0.5)) : a;
    const tx = game.arena ? Math.max(hall.l - 32, Math.min(hall.r + 32 - W, lean(p.x, foe?.x) - W / 2)) : Math.max(0, Math.min(COLS * T - W, p.x - W / 2)), ty = game.arena ? Math.max(hall.t - 56, p.y + 74 - H, Math.min(hall.b + 32 - H, lean(p.y, foe?.y) - H * 0.55)) : Math.max(0, Math.min(ROWS * T - H, p.y - H / 2));
    cam.x += (tx - cam.x) * Math.min(1, dt * 7);
    cam.y += (ty - cam.y) * Math.min(1, dt * 7);
    shake = Math.max(0, shake - dt * 22);
    const sx = calm ? 0 : (Math.random() - 0.5) * shake, sy = calm ? 0 : (Math.random() - 0.5) * shake;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#10282b'; ctx.fillRect(0, 0, W, H);
    ctx.translate(-Math.round(cam.x + sx), -Math.round(cam.y + sy));
    const here = game.yard ? 'yard' : game.arena || game.area;
    ctx.drawImage(roomOf(here), 0, 0);
    scene.under(roomOf(here), running ? dt : 0);
    drawSecret(t);

    const map = Rules.maps[here];
    for (let j = 2; j < ROWS - 2; j++) for (let i = 2; i < COLS - 2; i++) if (map[j][i] === '~') {
      const n = Art.noise(i, j), f = (t * 0.5 + n) % 1;
      if (n > 0.45 && f < 0.6) box('#8fe3ec', i * T + 2 + n * 7, j * T + 3 + f * 9, 5, 1);
    } else if (map[j][i] === '!') {
      const n = Art.noise(i, j), f = (t * 0.35 + n) % 1;
      if (n > 0.4) box(f < 0.5 ? '#ffe27a' : '#ff9a45', i * T + 2 + n * 8, j * T + 5 + f * 6, f < 0.5 ? 3 : 5, 2);
    }
    for (let j = 2; j < ROWS - 2 && DATA.areas[here]?.belts; j++) for (let i = 2; i < COLS - 2; i++) if (map[j][i] === '<' || map[j][i] === '>') {
      const way = map[j][i] === '>' ? 1 : -1, at = ((t * DATA.areas[here].belts * way) % T + T) % T;
      ctx.fillStyle = '#7a6a5c'; for (const [x, y] of [[0, 4], [1, 5], [2, 6], [3, 7], [2, 8], [1, 9], [0, 10]]) ctx.fillRect(Math.round(i * T + (at + (way > 0 ? x : 4 - x)) % T), j * T + y, 2, 1);
    }
    if (game.arena && game.won) {
      const s = DATA.bosses[game.arena].start;
      for (const [r, a] of [[22, 0.18], [15, 0.3], [8, 0.5]]) { ctx.globalAlpha = a; ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.ellipse(s.x, s.y, r + Math.sin(t * 3) * 1.5, r * 0.6, 0, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    if (charm && !(game.arena && game.won)) charm = null;
    const goal = game.lesson && Lessons.spot(game);
    if (goal) for (const [size, a] of [[20, 0.2], [14, 0.32], [7, 0.55]]) { ctx.globalAlpha = a; ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.ellipse(goal.x, goal.y, size + (calm ? 0 : Math.sin(t * 4) * 1.5), size * 0.6, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    for (const w of game.waves) for (const [col, wide] of [[w.col || '#ff5c5c', 7], ['#ffd6a0', 2]]) { ctx.strokeStyle = col; ctx.lineWidth = wide; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }

    for (const d of friends().flatMap(m => m.domes)) drawDome(d, t, false);
    for (const o of game.puddles) {
      ctx.globalAlpha = Math.min(1, o.life) * 0.8; ctx.fillStyle = '#2d8fa3';
      ctx.beginPath(); ctx.ellipse(o.x, o.y, 15, 8, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      box('#8fe3ec', o.x - 6, o.y - 2, 5, 1);
    }
    for (const m of friends().flatMap(m => m.moss)) {
      ctx.globalAlpha = Math.min(1, m.life) * 0.75;
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4, d = Math.sqrt(i / 46) * m.r, x = m.x + Math.cos(a) * d, y = m.y + Math.sin(a) * d * 0.7;
        box(i % 3 ? '#4f7f45' : '#7fae52', x - 3, y - 2, 6, 4);
        if (i % 9 === 0) box(i % 2 ? '#f0657e' : '#c9ee82', x, y - 3, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
    for (const w of friends().flatMap(m => m.fields)) drawField(w, t);
    for (const s of friends().flatMap(m => m.spells)) drawSpell(s, t, false);
    ghostArcs = ghostArcs.filter(a => (a.t += dt) < 0.28);
    for (const a of ghostArcs) {
      const k = Math.min(1, a.t / 0.12);
      ctx.strokeStyle = '#9df3ff'; ctx.lineWidth = 6; ctx.globalAlpha = 0.8 * (1 - a.t / 0.28);
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r - 6, a.angle - 1.4, a.angle - 1.4 + 2.8 * k); ctx.stroke(); ctx.globalAlpha = 1;
    }
    rings = rings.filter(r => (r.t += dt) < 0.3);
    for (const r of rings) {
      ctx.strokeStyle = r.col || '#f7d86c'; ctx.globalAlpha = 1 - r.t / 0.3; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(r.x, r.y + 5, r.r * r.t / 0.3, r.r * 0.8 * r.t / 0.3, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    }

    for (const f of game.fires) if (f.goo) {
      ctx.globalAlpha = Math.min(1, f.life) * 0.85;
      ctx.fillStyle = '#5f8f2a'; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r + 1, f.r * 0.62 + 1, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#a3d63a'; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * 0.6, 0, 0, 7); ctx.fill();
      for (let i = 0; i < 5; i++) { const k = (t * 0.8 + i * 0.27) % 1, a = i * 2.4; box('#e8ff8a', f.x + Math.cos(a) * f.r * 0.6, f.y + Math.sin(a) * f.r * 0.3 - k * 5, k < 0.7 ? 3 : 1, k < 0.7 ? 3 : 1); }
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = Math.min(1, f.life * 2);
      for (let i = 0; i < f.r; i++) { const a = i * 2.4, d = Math.sqrt(i / f.r) * f.r, h = 2 + ((Math.floor(t * 9) + i * 3) % 4); box(i % 2 ? '#ff8f3d' : '#e8543a', f.x + Math.cos(a) * d - 1, f.y + Math.sin(a) * d * 0.7 - h, 3, h + 1); box('#fff0b0', f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.7 - 1, 1, 1); }
      ctx.globalAlpha = 1;
    }
    for (const o of friends().flatMap(m => m.totems)) {
      ctx.strokeStyle = '#e0a368'; ctx.fillStyle = '#e0a368'; ctx.lineWidth = 2;
      ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill();
      ctx.globalAlpha = Math.min(1, o.life) * 0.8; ctx.stroke(); ctx.globalAlpha = 1;
      shadow(o.x, o.y + 8, 8); ctx.drawImage(Art.artefact('totem'), Math.round(o.x - 12), Math.round(o.y - 15));
    }
    for (const o of friends().flatMap(m => m.wells)) {
      for (let i = 0; i < 40; i++) {
        const k = (i / 40 + t * 0.9) % 1, a = i * 2.4 + k * 5, d = (1 - k) * o.r * 0.8;
        box(i % 3 ? o.col || '#c08cf5' : '#ffffff', o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * 0.8, 2, 2);
      }
      ctx.fillStyle = o.col || '#c08cf5'; ctx.beginPath(); ctx.arc(o.x, o.y, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#1b1524'; ctx.beginPath(); ctx.arc(o.x, o.y, 7, 0, 7); ctx.fill();
    }
    for (const d of game.drops) {
      if (d.food) {
        if (d.t > DATA.foodDrop.life - 4 && Math.floor(t * 6) % 2) continue;
        shadow(d.x, d.y + 5, 7); ctx.drawImage(Art.food(d.food), Math.round(d.x - 9), Math.round(d.y - 9 + Math.sin(t * 3 + d.x) * 1.5));
        continue;
      }
      if (d.item) {
        const col = DATA.rarities[d.item.rarity].colour, up = Math.round(Math.sin(t * 3) * 2);
        ctx.globalAlpha = 0.35; box(col, d.x - 3, d.y - 46, 6, 48); ctx.globalAlpha = 0.6; box('#fff', d.x - 1, d.y - 40, 2, 42); ctx.globalAlpha = 1;
        shadow(d.x, d.y + 6, 8);
        const art = Art.icon(d.item);
        ctx.drawImage(art, Math.round(d.x - art.width / 2), Math.round(d.y - 3 - art.height / 2 + up));
        continue;
      }
      const y = d.y - Math.abs(Math.sin(t * 4)) * 3;
      shadow(d.x, d.y + 4, 4);
      if (inRun()) { box('#1b1524', d.x - 4, y - 4, 8, 8); box('#8fa3ab', d.x - 3, y - 3, 6, 6); box('#dfe9ec', d.x - 3, y - 3, 3, 2); box('#5f7078', d.x, y - 1, 1, 4); box('#5f7078', d.x + 1, y, 2, 1); continue; }
      box('#1b1524', d.x - 4, y - 4, 8, 8); box('#a9e36b', d.x - 3, y - 3, 6, 6); box('#e4ffc0', d.x - 1, y - 3, 1, 6);
    }
    // Red patches show where a blow is about to land
    for (const z of game.zones) {
      const full = 1 - z.t / z.total, col = ({ bolt: '#9df3ff', spore: '#c9ee82', fire: '#ff8f3d', lava: '#ff8f3d', ice: '#bfe9ff', grasp: '#bfe9ff', coins: '#f7d86c', sky: '#9df3ff', star: '#ff9fdc', dragon: '#ff8f3d', claw: '#ff8f3d', thorn: '#ff5f9d', snare: '#ff5f9d', hour: '#f7d86c', chrono: '#5fd6ff', goo: '#b7e04a', pop: '#ffb03f', void: '#a78bff', echo: '#ffb469' })[z.kind] || '#ff5c5c';
      ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * full, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      if (z.kind === 'star') { const h = 170 * (z.t / z.total) ** 1.2, x = z.x + h * 0.3; for (let i = 7; i >= 0; i--) box(i > 3 ? '#ff9fdc' : '#ffffff', x + i * 2.4 - 2, z.y - h - i * 7, 6 - i * 0.6, 6 - i * 0.6); box('#1b1524', x - 5, z.y - h - 5, 11, 11); box('#ff9fdc', x - 4, z.y - h - 4, 9, 9); box('#ffffff', x - 3, z.y - h - 3, 4, 4); }
      if (z.kind === 'bomb') { const h = 24 * (z.t / z.total) ** 1.5; box('#1b1524', z.x - 5, z.y - h - 6, 10, 11); box('#3a4560', z.x - 4, z.y - h - 5, 8, 9); box(Math.floor(z.t * 14) % 2 ? '#ff4a5e' : '#ffd23f', z.x - 1, z.y - h - 3, 3, 3); }
      if (z.kind === 'coins') { const h = 90 * (z.t / z.total) ** 1.3, w = 1 + Math.round(Math.abs(Math.sin(t * 14 + z.x)) * 3); box('#1b1524', z.x - w - 1, z.y - h - 5, w * 2 + 2, 10); box('#f7d86c', z.x - w, z.y - h - 4, w * 2, 8); }
      if (z.kind === 'spore') { const h = Math.sin((z.t / z.total) * Math.PI) * 46; box('#1b1524', z.x - 5, z.y - h - 5, 10, 10); box('#8fc45c', z.x - 4, z.y - h - 4, 8, 8); box('#f0657e', z.x - 2, z.y - h - 3, 3, 3); }
      if (z.kind === 'lava') { const h = Math.sin((z.t / z.total) * Math.PI) * 40, k = 1 - z.t / z.total, x = z.owner.x + (z.x - z.owner.x) * k, y = z.owner.y + (z.y - z.owner.y) * k; box('#1b1524', x - 4, y - h - 4, 8, 8); box('#ff8f3d', x - 3, y - h - 3, 6, 6); box('#fff0b0', x - 2, y - h - 2, 3, 3); }
      if (z.kind === 'rock') { const rock = Art.boulder(false); ctx.drawImage(rock, Math.round(z.x - 15), Math.round(z.y - 14 - 150 * (z.t / z.total) ** 1.5)); }
    }
    for (const m of friends().flatMap(m => m.meteors)) {
      const k = m.t / m.total;
      ctx.strokeStyle = m.col; ctx.fillStyle = m.col; ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.ellipse(m.x, m.y + 3, m.r * (1 - k), m.r * 0.7 * (1 - k), 0, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(m.x, m.y + 3, m.r, m.r * 0.7, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      if (m.below) { for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * 5, d = m.r * 0.7 * (i / 9); box(i % 3 ? m.col : '#ffffff', m.x + Math.cos(a) * d, m.y + Math.sin(a) * d * 0.7 - (1 - k) * 8 * (i % 3), 2, 3); } continue; }
      const x = m.x + 50 * k, y = m.y - 150 * k;
      for (let i = 7; i >= 0; i--) box(i > 3 ? m.col : '#fff6c9', x + i * 3 - 2, y - i * 8 - 2, 6 - i * 0.6, 6 - i * 0.6);
      box('#1b1524', x - 5, y - 5, 10, 10); box(m.col, x - 4, y - 4, 8, 8); box('#ffffff', x - 3, y - 3, 4, 4);
    }
    for (const { player: q } of friends()) if (q.dash > 0) ghosts.push({ x: q.x, y: q.y + 5, life: 0.2 });
    ghosts = ghosts.filter(g => (g.life -= dt) > 0);
    if (running) shades = shades.filter(s => (s.life -= dt) > 0);
    for (const s of shades) { ctx.globalAlpha = s.life * 1.6; ctx.drawImage(s.img, Math.round(s.x - s.img.width / 2), Math.round(s.y - s.img.height / 2 - 2)); }
    for (const g of ghosts) { ctx.globalAlpha = g.life * 2; box('#f4ead2', g.x - 5 + g.life * 10, g.y, 10 - g.life * 20, 2); }
    ctx.globalAlpha = 1;

    [
      ...(game.arena || game.yard || game.omen ? [] : (game.rifts || []).map(r => ({ y: r.y + 18, f: () => drawRift(r, calm ? 0 : t) }))),
      ...game.rocks.map(o => ({ y: o.y, f: () => { const rock = Art.boulder(o.hp < 2); shadow(o.x, o.y + 9, 12); ctx.drawImage(rock, Math.round(o.x - 15), Math.round(o.y - 15 - (o.fly ? 5 : 0))); } })),
      ...friends().map(m => ({ y: m.player.y, f: () => {
        const me = game, p = m.player;
        game = m;
        try { if (p.dead > 0 && m.team) drawFallen(p, t); else { drawAurora(p, t, false); drawPlayer(p, t); drawAurora(p, t, true); drawReels(p, t); drawTaunt(p, t); if (p.dead <= 0) alight(p, t, 12, 8); } } finally { game = me; }
      } })),
      ...(game.guest ? [{ y: game.guest.y, f: () => drawGuest(game.guest, t) }] : []),
      ...game.enemies.map(e => ({ y: e.y, f: () => { drawEnemy(e, t); if (e.hp > 0) alight(e, t, e.r * 1.6, e.r * 0.8); } })),
      ...friends().flatMap(m => m.spells.filter(s => s.kind === 'decoy').map(s => ({ y: s.y, f: () => drawDecoy(m, s, t) }))),
      ...friends().flatMap(m => m.pets).map(q => ({ y: q.y, f: () => {
        const it = q.item, big = q.small ? 0.7 : 1, side = Math.round(46 * big);
        ctx.strokeStyle = tint(it); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(Math.round(q.x), Math.round(q.y + 4), 9 * big, 4 * big, 0, 0, 7); ctx.stroke();
        if (it.rift && running && Math.random() < 0.12) bits.push(riftMote(q));
        // The hatchling hovers above its shadow and leans back when it lets its special attack go.
        const flies = it.type === 'wyrm', art = Art.pet(it, q.face, q.frenzy > 0, Math.floor(q.walk / (flies ? 8 : 5)) % 2), size = flies ? Math.round(art.width * big) : side, up = flies ? 9 + Math.sin(t * 5) * 1.5 : 1;
        if ((q.show = Math.max(0, (q.show || 0) - (running ? dt : 0))) > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y - up, 13 * big + q.show * 10, 0, 7); ctx.stroke(); }
        shadow(q.x, q.y + 4, 6 * big); ctx.drawImage(art, Math.round(q.x - size / 2), Math.round(q.y - size / 2 - up), size, size);
        if (running && (q.frenzy > 0 || Items.isEthereal(it)) && Math.random() < 0.4) bits.push({ x: q.x, y: q.y - 4, vx: Math.random() * 20 - 10, vy: -25, life: 0.4, col: q.frenzy > 0 ? '#ff8f3d' : Art.TINT[DATA.trees[it.trees[0].id].element] });
      } })),
      ...game.young.map(y => ({ y: y.y, f: () => { shadow(y.x, y.y + 4, 6); ctx.drawImage(Art.tortoise(y.face, 1, Math.floor(y.walk / 4) % 4, 'young'), Math.round(y.x - 23), Math.round(y.y - 24)); } }))
    ].sort((a, b) => a.y - b.y).forEach(o => o.f());

    for (const f of game.foeShots) {
      const c = Math.cos(f.angle), n = Math.sin(f.angle);
      if (f.kind === 'straw') { box('#1b1524', f.x - 4, f.y - 4, 9, 9); box('#d9b25f', f.x - 3, f.y - 3, 7, 7); box('#fff0b8', f.x - 2, f.y - 2, 3, 2); box('#a8703e', f.x - 3, f.y + 1, 7, 1); continue; }
      if (f.kind === 'bubble') { const r = 5 + Math.sin(t * 9 + f.life * 6); ctx.fillStyle = '#1b1524'; ctx.beginPath(); ctx.arc(f.x, f.y, r + 1, 0, 7); ctx.fill(); ctx.fillStyle = '#a3d63a'; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, 7); ctx.fill(); box('#ffffff', f.x - 3, f.y - 3, 2, 2); continue; }
      if (f.kind === 'petal') { const w = 2 + Math.abs(Math.sin(t * 8 + f.life * 5)) * 3; box('#1b1524', f.x - w - 1, f.y - 4, w * 2 + 2, 8); box('#ff5f9d', f.x - w, f.y - 3, w * 2, 6); box('#ffe0ec', f.x - 1, f.y - 1, 2, 2); continue; }
      if (f.kind === 'orb') { ctx.fillStyle = '#ff9fdc'; ctx.beginPath(); ctx.arc(f.x, f.y, 5 + Math.sin(t * 12), 0, 7); ctx.fill(); ctx.fillStyle = '#1d1450'; ctx.beginPath(); ctx.arc(f.x, f.y, 4, 0, 7); ctx.fill(); box('#ffffff', f.x - 2, f.y - 2, 2, 2); continue; }
      if (f.kind === 'gear') { for (let i = 0; i < 8; i++) { const a = t * 14 + i * 0.785; box('#1b1524', f.x + Math.cos(a) * 7 - 2, f.y + Math.sin(a) * 7 - 2, 4, 4); box('#d9a93f', f.x + Math.cos(a) * 6 - 1, f.y + Math.sin(a) * 6 - 1, 3, 3); } ctx.fillStyle = '#d9a93f'; ctx.beginPath(); ctx.arc(f.x, f.y, 5, 0, 7); ctx.fill(); box('#1b1524', f.x - 1, f.y - 1, 3, 3); continue; }
      if (f.kind === 'crescent') { for (let i = -9; i <= 9; i++) { const b = 5 - i * i / 11; box(i % 3 ? '#a78bff' : '#ffffff', f.x + c * b - n * i, f.y + n * b + c * i, 3, 3); box('#2a1a4a', f.x + c * (b - 4) - n * i, f.y + n * (b - 4) + c * i, 2, 2); } continue; }
      if (f.kind === 'coin') { const w = 1 + Math.round(Math.abs(Math.sin(t * 12 + f.life * 9)) * 3); box('#1b1524', f.x - w - 1, f.y - 5, w * 2 + 2, 10); box('#f7d86c', f.x - w, f.y - 4, w * 2, 8); box('#fff6c9', f.x - w, f.y - 4, 1, 6); continue; }
      if (f.kind === 'dart') { for (let i = -5; i < 6; i++) box(i > 3 ? '#ffffff' : i % 2 ? '#4fa3a0' : '#2f3b58', f.x + c * i - n * (i < 0 ? 1 : 0), f.y + n * i, 2, 2); continue; }
      if (f.kind === 'note') { const y = f.y + Math.sin(t * 14 + f.life * 5) * 2; box('#1b1524', f.x - 4, y - 7, 8, 12); box('#ffd9a0', f.x + 1, y - 6, 2, 8); box('#e58b5c', f.x - 3, y, 5, 4); box('#ffd9a0', f.x + 2, y - 6, 2, 3); continue; }
      if (f.kind === 'shard') { for (let i = -5; i < 6; i++) { const w = 2 - Math.abs(i) / 3; box(i > 2 ? '#ffffff' : i % 2 ? '#bdf3ff' : '#d9a8ff', f.x + c * i - w / 2, f.y + n * i - w / 2, Math.ceil(w) + 1, Math.ceil(w) + 1); } continue; }
      if (f.kind === 'arrow') { for (let i = -7; i < 5; i++) box(i > 2 ? '#ff5c5c' : '#f4ead2', f.x + c * i, f.y + n * i, 2, 2); continue; }
      for (let i = 3; i > 0; i--) box(i > 1 ? '#e8543a' : '#ff8f3d', f.x - c * i * 4 - 1, f.y - n * i * 4 - 1, 4 - i, 4 - i);
      box('#1b1524', f.x - 4, f.y - 4, 8, 8); box('#ff8f3d', f.x - 3, f.y - 3, 6, 6); box('#fff0b0', f.x - 2, f.y - 2, 3, 3);
    }
    for (const d of friends().flatMap(m => m.domes)) drawDome(d, t, true);
    for (const s of friends().flatMap(m => m.spells)) drawSpell(s, t, true);
    each(() => {
    for (const s of game.shots) {
      const c = Math.cos(s.angle), n = Math.sin(s.angle);
      if (s.kind === 'arrow') for (let i = -7; i < 5; i++) box(i > 2 ? DATA.rarities[s.item.rarity].colour : i < -5 ? '#e8476f' : s.primed ? '#f7d86c' : '#f4ead2', s.x + c * i, s.y + n * i, 2, 2);
      else if (s.kind === 'bolt') { for (let i = -5; i < 5; i++) box(i > 2 ? DATA.rarities[s.item.rarity].colour : i < -3 ? '#6fdfe0' : s.primed ? '#f7d86c' : '#a8703e', s.x + c * i, s.y + n * i, 3, 3); }
      else if (s.kind === 'boomerang') { shadow(s.x, s.y + 9, 7); if (!calm) for (let i = 1; i < 5; i++) { ctx.globalAlpha = 0.3 - i * 0.06; ctx.fillStyle = i % 2 ? '#7fdcff' : '#ff9fdc'; ctx.beginPath(); ctx.arc(s.x - c * i * 8, s.y - n * i * 8, 8 - i, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; place(Art.icon(s.item), s.x, s.y, t * (s.curl > 0 ? 18 : -18)); }
      else if (s.kind === 'aura') { const r = 7 + Math.sin(t * 10) * 1; shadow(s.x, s.y + 11, 8); for (const [size, col, a] of [[r + 7, '#b98cf5', 0.2], [r + 3, '#7fdcff', 0.4], [r, '#8fa8ff', 1], [r - 2, '#c9f7ff', 1], [r - 4.5, '#ffffff', 1]]) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(s.x, s.y, size, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; for (let i = 0; i < 3; i++) box('#ffffff', s.x + Math.cos(t * 7 + i * 2.1) * (r + 4), s.y + Math.sin(t * 7 + i * 2.1) * (r + 4), 2, 2); }
      else if (s.kind === 'ball') { const hop = Math.abs(Math.sin(s.life * 9)) * 6; shadow(s.x, s.y + 5, 5); for (const [col, r] of [['#1b1524', 5], [s.primed ? '#f7d86c' : '#f08a3c', 4]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(Math.round(s.x) + 0.5, Math.round(s.y - 1 - hop) + 0.5, r, 0, 7); ctx.fill(); } box('#43271f', s.x, s.y - 4 - hop, 1, 7); box('#43271f', s.x - 3, s.y - 1 - hop, 7, 1); box(Math.floor(t * 20) % 2 ? '#fff0b0' : '#ff5c5c', s.x + 3, s.y - 7 - hop, 2, 2); }
      else if (s.kind === 'bee') { const flap = Math.floor(t * 30 + s.life * 9) % 2; box('#1b1524', s.x - 3, s.y - 2, 6, 5); box('#f7c948', s.x - 2, s.y - 1, 1, 3); box('#f7c948', s.x, s.y - 1, 1, 3); box('#ffffff', s.x - 2, s.y - (flap ? 5 : 4), 2, 2); box('#ffffff', s.x + 1, s.y - (flap ? 4 : 5), 2, 2); }
      else if (s.kind === 'hook') { ctx.strokeStyle = '#f4ead2'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(game.player.x + Math.cos(s.angle) * 20, game.player.y + Math.sin(s.angle) * 20); ctx.lineTo(s.x, s.y); ctx.stroke(); box('#1b1524', s.x - 3, s.y - 3, 6, 6); box(DATA.rarities[s.item.rarity].colour, s.x - 2, s.y - 2, 4, 4); box('#ffffff', s.x - 1, s.y - 1, 1, 1); }
      else if (s.kind === 'anchor') { chain(game.player.x, game.player.y, s.x, s.y, '#c4ccd8'); place(Art.icon(s.item), s.x, s.y, s.angle + (s.back ? Math.PI : 0), 1.2); }
      else if (s.kind === 'splinter') for (let i = -3; i < 4; i++) box(i > 1 ? '#ffffff' : s.col, s.x + c * i, s.y + n * i, 2, 2);
      else if (s.kind === 'knife') for (let i = -4; i < 5; i++) box(i > 1 ? '#ffffff' : i > -2 ? '#c4ccd8' : '#8a5638', s.x + c * i, s.y + n * i, 2, 2);
      else if (s.kind === 'breath') for (let i = 4; i >= 0; i--) box(i > 2 ? s.col : i ? '#fff6c9' : '#ffffff', s.x - c * i * 3 - (i > 2 ? 1 : 2), s.y - n * i * 3 - 9 - (i > 2 ? 1 : 2), i > 2 ? 3 : 4, i > 2 ? 3 : 4);
      else if (s.kind === 'spirit') { for (let i = 5; i > 0; i--) box(s.col, s.x - c * i * 3 + Math.sin(t * 14 + i) * 1.5 - 1, s.y - n * i * 3 - 1, 4 - i * 0.6, 4 - i * 0.6); box('#1b1524', s.x - 4, s.y - 4, 8, 8); box(s.col, s.x - 3, s.y - 3, 6, 6); box('#ffffff', s.x - 2, s.y - 2, 2, 2); box('#ffffff', s.x + 1, s.y - 2, 1, 2); }
      else if (s.kind === 'tide') for (let i = -13; i <= 13; i++) { const f = (s.dark ? 9 : 6) - i * i / (s.dark ? 13 : 24), wide = s.dark ? 5 - Math.abs(i) / 3.4 : 5; for (let j = 0; j < wide; j += 2) box(j === 0 ? '#ffffff' : s.dark ? '#7a3fc0' : '#4fb8d8', s.x + c * (f - j) - n * i, s.y + n * (f - j) + c * i, 2, 2); }
      else if (/^(comet|card|note|iron|die|coin)$/.test(s.kind)) drawNewShot(s, c, n, t);
      else if (s.kind === 'returned') { box('#1b1524', s.x - 4, s.y - 4, 8, 8); box('#c5f5e2', s.x - 3, s.y - 3, 6, 6); box('#ffffff', s.x - 2, s.y - 2, 3, 3); }
      else for (let i = -10; i <= 10; i++) { const f = 5 - i * i / 12; box(i % 3 ? '#8fe3ec' : '#ffffff', s.x + c * f - n * i, s.y + n * f + c * i, 3, 2); }
    }
    });

    drawBeat(game.player, Items.held(game));
    each(() => {
    for (const o of game.orbits) for (let i = 0; i < o.count; i++) {
      const a = (o.turn || 0) + i * Math.PI * 2 / o.count, x = game.player.x + Math.cos(a) * 34, y = game.player.y - 4 + Math.sin(a) * 34;
      for (let j = -5; j <= 5; j++) { const bend = j * j / 9; box(Math.abs(j) < 3 ? '#ffffff' : o.col, x - Math.sin(a) * j - Math.cos(a) * bend, y + Math.cos(a) * j - Math.sin(a) * bend, 2, 2); }
    }
    });
    for (const s of friends().flatMap(m => m.storms)) {
      if (s.look) { drawTurret(s, t); continue; }
      if (s.seed) {
        const sway = Math.sin(t * 4 + s.x) > 0 ? 1 : 0;
        shadow(s.x, s.y + 6, 8);
        box('#1b1524', s.x - 2, s.y - 4, 5, 11); box('#8a5638', s.x - 1, s.y - 4, 3, 10);
        box('#1b1524', s.x - 8 + sway, s.y - 16, 17, 13); box('#1b1524', s.x - 5 + sway, s.y - 19, 11, 17);
        box(s.col, s.x - 7 + sway, s.y - 15, 15, 11); box(s.col, s.x - 4 + sway, s.y - 18, 9, 15);
        box('#ffffff', s.x - 4 + sway, s.y - 15, 3, 2); box('#ffb8d2', s.x + 3 + sway, s.y - 9, 2, 2); box('#ffb8d2', s.x - 5 + sway, s.y - 8, 2, 2);
        continue;
      }
      const y = s.y - 38 + Math.sin(t * 3) * 2;
      box('#1b1524', s.x - 13, y - 4, 26, 9); box('#4b6b7a', s.x - 12, y - 3, 24, 7); box('#7fa3ae', s.x - 8, y - 6, 14, 5); box('#9df3ff', s.x - 6 + (t * 20 % 12), y + 4, 1, 4);
    }

    scene.over(running ? dt : 0);
    drawCharm(t, dt);
    bits = bits.filter(b => (b.life -= dt) > 0);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.93; b.vy *= 0.93; box(b.col, b.x, b.y, b.life > 0.3 ? 2 : 1, b.life > 0.3 ? 2 : 1); }
    if (beam && (beam.life -= dt) > 0) for (const [col, w] of [['#b06be8', 14], ['#f0d6ff', 6]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w * beam.life / 0.35; ctx.globalAlpha = 0.8;
      // The ethereal lens sends eight beams instead of one.
      ctx.beginPath();
      for (let i = 0; i < (beam.own ? 8 : 1); i++) { const a = beam.angle + i * Math.PI / 4 + (beam.own ? (0.35 - beam.life) * 2 : 0); ctx.moveTo(beam.x + Math.cos(a) * 10, beam.y + Math.sin(a) * 10); ctx.lineTo(beam.x + Math.cos(a) * beam.r, beam.y + Math.sin(a) * beam.r); }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    each(() => {
    for (const w of game.wires) {
      const foe = game.enemies.find(e => e.id === w.foe);
      if (!foe) continue;
      const n = 10, live = Math.floor(t * 16);
      ctx.strokeStyle = w.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(game.player.x, game.player.y - 4);
      for (let i = 1; i <= n; i++) ctx.lineTo(game.player.x + (foe.x - game.player.x) * i / n + (i < n ? Math.sin(live * 7 + i * 5) * 3 : 0), game.player.y - 4 + (foe.y - game.player.y) * i / n + (i < n ? Math.cos(live * 5 + i * 3) * 3 : 0));
      ctx.stroke();
    }
    });
    // Enemies that share their pain are strung together, each to the next.
    const tied = game.enemies.filter(e => e.linked > 0 && e.hp > 0);
    tied.forEach((e, i) => {
      const o = tied[i + 1];
      if (!o) return;
      for (let j = 0; j <= 12; j++) { const k = j / 12; box(j % 3 ? e.linkCol : '#ffffff', e.x + (o.x - e.x) * k - 1, e.y + (o.y - e.y) * k + Math.sin(k * Math.PI) * 7 - 1, 3, 2); }
    });
    rays = rays.filter(r => (r.life -= dt) > 0);
    for (const r of rays) for (const [col, w] of [[r.col, 2.2], ['#ffffff', 0.8]]) {
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, r.width * w * r.life / 0.3); ctx.globalAlpha = 0.85; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.to.x, r.to.y); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineCap = 'butt';
    }
    bolts = bolts.filter(b => (b.life -= dt) > 0);
    for (const b of bolts) for (const [col, w] of [['#3fc4dc', 4], ['#ffffff', 1.5]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      b.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.stroke();
    }
    words = words.filter(w => (w.life -= dt) > 0);
    ctx.font = '700 11px "Pixelify Sans", monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#1b1524';
    for (const w of words) {
      w.y -= 24 * dt;
      if (w.badge) {
        const x = Math.round(w.x), y = Math.round(w.y);
        ctx.globalAlpha = Math.min(1, w.life * 4);
        ctx.drawImage(Art.badge(w.badge), x - 6, y - 6);
        if (w.not) for (const [col, wide] of [['#1b1524', 4], ['#ff4d63', 2]]) { ctx.strokeStyle = col; ctx.lineWidth = wide; ctx.beginPath(); ctx.moveTo(x - 6, y + 6); ctx.lineTo(x + 7, y - 6); ctx.stroke(); }
        ctx.lineWidth = 3; ctx.strokeStyle = '#1b1524'; ctx.globalAlpha = 1;
        continue;
      }
      ctx.strokeText(w.text, Math.round(w.x), Math.round(w.y));
      ctx.fillStyle = w.col; ctx.fillText(w.text, Math.round(w.x), Math.round(w.y));
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // The wind shows which way it's blowing.
    if (DATA.areas[game.area].wind && !game.arena && !calm) {
      const a = game.wind || 0;
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < 9; i++) { const f = (t * 0.7 + i * 0.37) % 1, x = (i * 97 + Math.cos(a) * f * 130 + 640) % W, y = (i * 53 + Math.sin(a) * f * 130 + 400) % H; for (let s = 0; s < 9; s++) box('#ffffff', x + Math.cos(a) * s * 2, y + Math.sin(a) * s * 2, 2, 1); }
      ctx.globalAlpha = 1;
    }
    if (game.twist === 'dark') drawDark(t);
    ctx.drawImage(shade, 0, 0);
    drawBars(dt);
  }

  // ---------- Interface ----------
  const roll = () => Rules.random(game);
  let sure = null, chosen = null, lastUi = '', lastHud = '';
  const picked = () => Items.find(game, chosen) || Items.held(game);
  const icons = {};
  const iconUrl = it => icons[it.type + it.rarity + (Items.isEthereal(it) ? (it.classic ? 'c' : '') + it.trees[0].id + DATA.trees[it.trees[0].id].element : '')] ||= (DATA.types[it.type].aura ? Art.setBadge(Art.icon(it), DATA.types[it.type].set) : Art.icon(it)).toDataURL();
  const elementUrl = el => icons[`el${el}`] ||= Art.symbol(el).toDataURL();
  const symbolUrl = id => elementUrl(DATA.trees[id].element);
  const thumbs = {};
  function areaUrl(area) {
    if (!thumbs[area]) {
      const c = Object.assign(document.createElement('canvas'), { width: 320, height: 150 });
      c.getContext('2d').drawImage(roomOf(area), 60, 56, 480, 225, 0, 0, 320, 150);
      thumbs[area] = c.toDataURL();
    }
    return thumbs[area];
  }

  function bossUrl(id) {
    if (!thumbs[id]) {
      const c = Object.assign(document.createElement('canvas'), { width: 320, height: 150 }), x = c.getContext('2d');
      x.drawImage(roomOf(id), 160, 92, 320, 150, 0, 0, 320, 150);
      const art = { odrun: () => Art.odrun('hold', 0, 'dry'), pyraxis: () => BossArt.pyraxis('breath', 0, ''), colossus: () => BossArt.hand('palm', 0, ''), malakar: () => BossArt.malakar('strike', 0, ''), blight: () => BossArt.blight('hold', 0, ''), chronarch: () => BossArt.chronarch('hold', 0, 0, '') }[id]();
      x.drawImage(art, 160 - (art.width >> 1), 80 - (art.height >> 1));
      thumbs[id] = c.toDataURL();
    }
    return thumbs[id];
  }

  function areasHtml() {
    const cards = Object.entries(DATA.bosses).sort((a, b) => a[1].omen.level - b[1].omen.level).map(([id, b]) => {
      const here = game.arena === id, coming = game.omen === id, due = Items.mobLevel(game) >= b.omen.level;
      const foot = here ? 'Fighting you now' : coming ? 'On the way' : due ? `Turns up between waves, at level ${Rules.bossLevel(game, id)} to suit your gear. There’s no turning it away` : `Comes looking for you once mobs reach level ${b.omen.level}`;
      return `<div class="boss ${here || coming ? 'here' : due || game.stars[b.star] ? '' : 'shut'}"><img src="${bossUrl(id)}" alt=""><b>${b.name}</b><span>${b.text}. ${game.stars[b.star] ? 'You have its charm' : 'Carries a charm'}, ${DATA.stars[b.star].name}: ${DATA.stars[b.star].text.toLowerCase()}.</span><em>${foot}</em></div>`;
    }).join('');
    return cards + Object.entries(DATA.areas).map(([id, a]) => {
      const open = Rules.isOpen(game, id), here = id === game.area && !game.arena, wave = id === game.area ? game.wave : game.progress[id].wave;
      const foot = open ? `Wave ${wave}, level ${a.level + wave - 1} mobs${here ? '. You are here' : ''}` : `Reach wave ${a.needs.wave} in ${DATA.areas[a.needs.area].name} to open`;
      return `<button data-area="${id}" class="${here ? 'here' : open ? '' : 'shut'}" aria-disabled="${!open || here || !!(game.arena && game.omen)}"><img src="${areaUrl(id)}" alt=""><b>${a.name}</b><span>${a.text}. Starts at level ${a.level}.</span><em>${foot}</em></button>`;
    }).join('');
  }

  const cap = s => s[0].toUpperCase() + s.slice(1);
  const maker = { fresh() {} }; // Filled in by the tree maker, where there is one
  const symbols = it => `<span class="syms">${it.trees.map(t => `<img src="${symbolUrl(t.id)}" alt="" class="${t.done ? '' : 'dim'}">`).join('')}</span>`;
  const tint = it => DATA.rarities[it.rarity].colour;
  // The mark in the corner of a riftborn item
  const born = it => it?.rift ? '<span class="born" aria-hidden="true"></span>' : '', bornText = it => it.rift ? ', riftborn' : '';
  const bornHtml = it => { const r = Items.riftPower(it); return r ? `<span class="bornLine"><b>Riftborn: ${r.name}</b> ${r.text}</span>` : ''; };
  const leavesText = (n, stone = inRun()) => `${n} ${stone ? 'trial ' : ''}${n === 1 ? 'leaf' : 'leaves'}`;

  // The cheapest upgrade the held weapon can afford.
  function affordable(it) {
    const i = it.trees.map((t, i) => i).filter(i => DATA.costs[it.trees[i].done] <= it.xp)
      .sort((a, b) => it.trees[a].done - it.trees[b].done)[0];
    return i ?? -1;
  }
  function buyNext() {
    const it = Items.held(game), i = affordable(it);
    if (i < 0) return;
    const up = DATA.trees[it.trees[i].id].ups[it.trees[i].done];
    if (Items.buy(game, it.id, i)) { say(game.player, up.name, '#f7d86c', 1.5); SOUND.buy(); writeStore(); }
  }

  // Green scores beat the weakest item of the same kind you have equipped.
  const beats = it => { const same = Items.equipped(game).filter(o => Items.kin(o) === Items.kin(it)); return !Items.inUse(game, it.id) && same.some(o => Items.score(it) > Items.score(o)); };
  // ---------- Labels and sorting ----------
  // The corner of a labelled item: its colour, and the first letter of the label's name for anyone who can't tell the colours apart
  const flag = it => it.tag ? `<b class="flag" style="--c:${DATA.tags[it.tag - 1].colour}" aria-hidden="true">${esc([...Items.tagName(game, it.tag)][0].toUpperCase())}</b>` : '';
  const sorting = { kind: 'all', order: 'best', tag: 0 };
  const KINDS = {
    all: { name: 'Everything', fits: () => true }, weapon: { name: 'Weapons', fits: it => Items.isWeapon(it) }, armour: { name: 'Armour', fits: it => Items.isArmour(it) },
    magic: { name: 'Artefacts and pets', fits: it => !Items.isWeapon(it) && !Items.isArmour(it) }, plain: { name: 'Not labelled', fits: it => !it.tag }
  };
  const ORDERS = {
    best: { name: 'Best first', by: () => 0 }, rare: { name: 'Rarest first', by: (a, b) => b.rarity - a.rarity }, new: { name: 'Newest first', by: (a, b) => b.id - a.id },
    type: { name: 'By kind', by: (a, b) => Object.keys(DATA.types).indexOf(a.type) - Object.keys(DATA.types).indexOf(b.type) }, tag: { name: 'By label', by: (a, b) => (a.tag || 99) - (b.tag || 99) }
  };
  const swatch = (n, on, act, text) => `<button data-act="${act}" data-v="${n}" class="swatch${on ? ' on' : ''}" style="--c:${DATA.tags[n - 1].colour}" aria-pressed="${on}" aria-label="${esc(text)}" title="${esc(Items.tagName(game, n))}">${esc([...Items.tagName(game, n)][0].toUpperCase())}</button>`;
  function drawSorting(all) {
    const options = (from, now) => Object.entries(from).map(([k, o]) => `<option value="${k}" ${k === now ? 'selected' : ''}>${o.name}</option>`).join(''), used = DATA.tags.map((_, i) => i + 1).filter(n => sorting.tag === n || all.some(it => it.tag === n));
    if (document.activeElement?.closest('#sorting select')) return;
    $('sorting').innerHTML = `<select data-sort="kind" aria-label="Show">${options(KINDS, sorting.kind)}</select><select data-sort="order" aria-label="Order">${options(ORDERS, sorting.order)}</select>${used.length ? `<div class="swatches">${used.map(n => swatch(n, sorting.tag === n, 'show', `Only show ${Items.tagName(game, n)}`)).join('')}</div>` : ''}`;
  }
  // On an item's own page
  const labelHtml = it => inCoop() || it.loan ? '' : `<div id="labels"><span>Label</span><div class="swatches">${DATA.tags.map((_, i) => swatch(i + 1, it.tag === i + 1, 'tag', `${it.tag === i + 1 ? 'Take off' : 'Label it'} ${Items.tagName(game, i + 1)}`)).join('')}</div>${it.tag ? `<input data-tagname="${it.tag}" maxlength="16" autocomplete="off" aria-label="Name of this label" value="${esc(Items.tagName(game, it.tag))}">` : '<span class="soft">Pick a colour to group it with others</span>'}</div>`;

  const tile = (it, act, value, extra = '') => `<button class="tile ${it && it === picked() ? 'on' : ''}" data-act="${act}" data-v="${value}" ${it ? `style="--r:${tint(it)}" aria-label="${Items.label(it)}, gear score ${Items.score(it)}${bornText(it)}${it.tag ? `, ${esc(Items.tagName(game, it.tag))} label` : ''}"` : 'disabled aria-label="Empty"'}>${it ? `<img src="${iconUrl(it)}" alt="">${born(it)}${flag(it)}${it.loan ? `<q class="loanTag" aria-label="Borrowed, ${it.loan} floors left">${it.loan}</q>` : ''}<small class="${beats(it) ? 'up' : ''}">${Items.score(it)}</small>` : ''}${extra}</button>`;

  // Only what you have and the next upgrade can be read. Everything after that is a surprise.
  const hiddenUp = (last, cost) => `<div class="shutUp ${last ? 'last' : ''}"><b aria-hidden="true">?</b><span>${last ? 'The last upgrade' : 'Hidden'}</span><em>${cost} XP</em></div>`;
  function treeHtml(it, t, i) {
    const tree = DATA.trees[t.id];
    const ups = tree.ups.map((u, n) => {
      if (n > t.done) return hiddenUp(n === tree.ups.length - 1, DATA.costs[n]);
      const own = n < t.done, can = n === t.done && it.xp >= DATA.costs[n];
      return `<button class="${own ? 'own' : can ? 'can' : ''} ${n === tree.ups.length - 1 ? 'last' : ''}" data-act="buy" data-v="${i}" data-n="${n}" aria-disabled="${!can}"><b>${u.name}</b><span>${u.text}</span><em>${own ? 'Unlocked' : can ? `Unlock for ${DATA.costs[n]} XP` : `${DATA.costs[n]} XP`}</em></button>`;
    }).join('');
    const reroll = it.loan || game.run?.coop === 'gear' ? '' : i === 0 && !it.practice ? '<p>The item’s first tree, so it can’t be rerolled</p>' : Items.canReroll(it, i) ? `<button data-act="reroll" data-v="${i}" ${Items.purse(game) < DATA.leafCost.reroll ? 'disabled' : ''}>Reroll for ${DATA.leafCost.reroll} leaves</button>` : '';
    return `<div class="tree"><div class="top"><h3><img src="${symbolUrl(t.id)}" alt="">${tree.name} <small>${tree.element}</small></h3><div class="acts">${reroll}</div></div><div class="ups">${ups}</div></div>`;
  }
  function treesHtml(it) {
    const list = it.trees.map((t, i) => treeHtml(it, t, i)).join('');
    if (it.practice || it.loan) return list;
    const n = it.trees.length, more = Items.type(it).trees.length - n;
    const shut = Array.from({ length: Items.slotsOf(it) - n }, (_, i) => `<div class="slot"><span>Slot ${n + i + 1} is closed. Better tiers start with more open.</span>${i || game.run?.coop === 'gear' ? '' : `<div class="acts"><button data-act="open" ${Items.purse(game) < DATA.leafCost.open ? 'disabled' : ''}>Open for ${DATA.leafCost.open} leaves</button></div>`}</div>`).join('');
    return `<div id="trees"><div class="top"><h2>Skill trees</h2><p><b>${n} of ${Items.slotsOf(it)}</b> slots open</p></div><p>${more} more ${more === 1 ? 'tree' : 'trees'} can turn up on ${Items.type(it).pair ? '' : /^[aeiou]/i.test(Items.type(it).name) ? 'an ' : 'a '}${Items.type(it).name.toLowerCase()}. ${n > 1 ? 'Reroll a slot to try for one. You get back any XP you spent there.' : 'Open a slot to try for one.'}</p>${list}${shut}</div>`;
  }

  // A set item's own branch, with the steps that are on lit up. Only the next one after those can be read.
  const stepsHtml = (branch, on, price) => branch.steps.map((s, n) => {
    const known = n === 0 || branch.steps[n - 1].at <= on, last = n === branch.steps.length - 1;
    return `<li class="${on >= s.at ? 'on' : ''} ${known ? '' : 'hid'} ${last ? 'last' : ''}"><i>${price(s.at)}</i><span>${known ? `<b>${s.name}</b> ${s.text}` : last ? 'The last step is a surprise' : 'Hidden'}</span></li>`;
  }).join('');
  function auraHtml(it) {
    const branch = DATA.aura.branches[it.type], set = Items.type(it).set, name = DATA.sets[set].name, have = Items.auraStep(game, set), on = Items.inUse(game, it.id) ? have : 0, idle = !Items.inUse(game, it.id);
    return `<div class="aura ${set}"><p><b>${branch.about} branch</b>, opened by using ${name} items together. You’re using ${have} ${have === 1 ? 'piece' : 'pieces'}${idle ? ', not counting this one' : ''}, and the last step opens at ${DATA.aura.full}. Your ${name} items are at ${Math.round(Items.auraPower(game, set) * 100)}% strength.${game.team?.length > 1 ? ' Everybody’s pieces count for themselves.' : ''}${it.floors ? ` This one was won on a ${it.floors}-floor run, so its stats are ${Math.round(Items.shine(it.floors) * 100)}% higher.` : ''}</p><ul>${stepsHtml(branch, on, at => at)}</ul></div>`;
  }
  // Protection reads as the share of every blow that this piece stops by itself.
  const stops = n => `${(n * 100).toFixed(1)}%`;
  const wearingIt = it => Items.protection(Object.create(game, { armour: { value: { ...game.armour, [Items.type(it).part]: it.id } } }));
  function guardRow(it, rival) {
    const value = Items.guards(game, it), diff = +((value - Items.guards(game, rival)) * 100).toFixed(1);
    return `<li><span>Protection</span><i><u style="width:${value / DATA.armour.protect.most * 100}%"></u></i><b>${stops(value)}</b><em class="${diff > 0 ? 'up' : diff ? 'down' : ''}">${it !== rival && diff ? (diff > 0 ? '+' : '−') + Math.abs(diff).toFixed(1) : ''}</em></li>`;
  }
  const kitNote = it => { const all = Items.kitsWith(game, it.id).map(n => `<b>${esc(Items.kitName(game, n))}</b>`); return all.length ? `<p class="soft">${Items.inUse(game, it.id) ? 'Also saved' : 'Saved'} in ${all.join(' and ')}.</p>` : ''; };
  // Three loadouts to switch between. The one you're on saves itself whenever you change your gear.
  let naming = false;
  function drawKits() {
    if (naming && document.activeElement?.closest('#kits input')) return;
    const { at } = game.kits;
    $('kits').innerHTML = `${game.kits.list.map((_, n) => { const name = esc(Items.kitName(game, n)), key = Settings.first(`kit${n + 1}`); return `<button data-kit="${n}" aria-pressed="${n === at}" title="${name}${key ? ` (${esc(key)})` : ''}">${name}</button>`; }).join('')}
      ${naming ? `<input maxlength="16" autocomplete="off" aria-label="Name of this loadout" value="${esc(Items.kitName(game, at))}">` : '<p class="soft">Saves as you change your gear</p>'}<button data-name="1" ${inCoop() ? 'disabled' : ''}>${naming ? 'Done' : 'Rename'}</button>`;
  }
  function wearKit(n) {
    if (game.yard || !Items.useKit(game, n)) return;
    naming = false; chosen = null; SOUND.buy(); say(game.player, Items.kitName(game, n), '#ffe27a', 1.2); writeStore(); refresh();
  }
  function nameKit(text) { if (!naming) return; naming = false; Items.nameKit(game, game.kits.at, text); writeStore(); lastUi = ''; refresh(); }
  $('kits').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b?.dataset.kit) wearKit(+b.dataset.kit);
    if (!b?.dataset.name) return;
    if (naming) { nameKit($('kits').querySelector('input').value); return; }
    naming = true; drawKits(); $('kits').querySelector('input').select();
  });
  $('kits').addEventListener('focusout', e => { if (e.target.matches('input') && e.relatedTarget?.dataset.name !== '1') nameKit(e.target.value); });
  $('kits').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); nameKit(e.target.value); } });
  // Feeding takes a second click, because the other item is gone afterwards.
  function feedHtml(it) {
    const eater = Items.eater(game, it), meals = Items.meals(game, it), up = (o, food) => Math.min(Items.topLevel(game), food.level);
    const ask = (key, text) => sure === key ? 'Really feed it? It’ll be gone' : text;
    return (eater ? `<button data-act="give" data-v="${eater.id}">${ask(`${eater.id}<${it.id}`, `Feed it to your ${Items.isEthereal(eater) ? Items.label(eater) : Items.label(eater).toLowerCase()}, which goes from level ${eater.level} to ${up(eater, it)}`)}</button>` : '')
      + meals.map(o => `<button data-act="eat" data-v="${o.id}">${ask(`${it.id}<${o.id}`, `Feed it your ${Items.isEthereal(o) ? `${Items.label(o)} (ethereal)` : Items.label(o).toLowerCase()} to reach level ${up(it, o)}`)}</button>`).join('')
      + (Items.huntable(it.type) && !game.run ? `<button data-act="hunt" aria-pressed="${game.hunt === it.type}">${game.hunt === it.type ? 'Stop hunting for more' : 'Hunt for more of these'}</button>` : '');
  }
  function cardHtml(it) {
    const grows = !it.loan && game.run?.coop !== 'gear'; // Upgrades wait until you're home, and borrowed gear goes back
    const k = Items.type(it), at = game.slots.indexOf(it.id), weapon = Items.isWeapon(it), wear = Items.isArmour(it), on = wear && game.armour[k.part] === it.id, rival = weapon ? Items.held(game) : wear ? Items.find(game, game.armour[k.part]) || it : game.slots.map(id => Items.find(game, id)).find(o => o && o !== it && o.type === it.type) || it, left = Math.max(0, Items.wearLimit(it) - it.wear);
    const most = Items.score(it) * DATA.statCap, own = Items.signature(it);
    // Artefacts show what a cast really costs, where a lower number is better.
    const form = Items.powerOf(it), byTree = !k.aura && !!DATA.powers[it.trees[0].id] && !it.classic || !!DATA.forms[it.type] && !it.classic, start = form.trees || (DATA.forms[it.type] ? k.trees.slice(0, k.lead).filter(id => !DATA.powers[id]) : [it.trees[0].id]), first = start.map(id => DATA.trees[id].name).join(' or ');
    const real = { thrift: o => +Rules.castCost(o, game).toFixed(1), quickness: o => +Rules.castWait(game, o).toFixed(1) }, unit = { thrift: '', quickness: ' s' };
    const stats = Items.statsOf(it.type).map(s => {
      if (s === 'protection') return guardRow(it, rival);
      const less = real[s], value = less ? less(it) : it.stats[s], diff = +(value - (less ? less(rival) : rival.stats[s])).toFixed(1);
      const name = less ? DATA.artefactStats[s] : cap(s), bar = less ? value / k[s === 'thrift' ? 'mana' : 'wait'] : it.stats[s] / most;
      return `<li><span>${name}</span><i><u style="width:${Math.min(100, bar * 100)}%"></u></i><b>${value}${unit[s] || ''}</b><em class="${diff && (diff > 0) !== !!less ? 'up' : diff ? 'down' : ''}">${it !== rival && diff ? (diff > 0 ? '+' : '−') + Math.abs(diff) : ''}</em></li>`;
    }).join('');
    const up = DATA.levelCost(it.level), next = DATA.rarities[it.rarity + 1];
    return `<div id="card" style="--r:${tint(it)}"><img src="${iconUrl(it)}" alt=""><div><h2>${Items.label(it)}</h2><p>${k.only ? 'One of a kind. ' : Items.isEthereal(it) ? `${Items.plain(it)}. ` : ''}Gear score ${Items.score(it)}, level ${it.level}. ${it.xp} XP to spend.</p>${it.loan ? `<p class="loan"><b>Borrowed.</b> It goes back in ${it.loan} ${it.loan === 1 ? 'floor' : 'floors'}.</p>` : ''}<p class="tale">${Items.tale(it)}</p><p>${k.text}. ${weapon ? `After a swap: ${k.swap[0].toLowerCase() + k.swap.slice(1)}` : wear ? `${k.outfit ? `Part of the ${DATA.outfits[k.outfit].name} outfit. ` : ''}Armour has places of its own, so it never takes up a slot` : k.cls === 'artefact' ? 'Levelling it up makes it cheaper and quicker to cast' : `${Math.round(Rules.castCost(it, game))} mana, ready again in ${Rules.castWait(game, it).toFixed(1)} s`}.</p>${it.practice ? '<p>A practice item with your own tree. It is worth nothing when broken down.</p>' : ''}</div></div>
      ${labelHtml(it)}
      ${own ? `<p id="signature"><b>${own.name}</b> ${own.text}. ${k.only ? 'There’s nothing else like it' : byTree ? `Only an ethereal that starts with ${first} can do this` : it.classic ? 'It’s from before artefacts had more than one ethereal, so it keeps this power whatever its trees' : 'Only ethereals can do this'}.</p>` : it.practice ? '' : `<p class="soft">${byTree ? `As an ethereal that starts with ${first}` : 'As an ethereal'}: ${(q => q[0].toLowerCase() + q.slice(1))(Items.powerOf(it).text)}.</p>`}
      ${it.rift ? `<p id="bornNote"><img src="${badgeUrl(Items.riftPower(it).badge)}" alt=""><span><b>Riftborn: ${Items.riftPower(it).name}</b> ${Items.riftPower(it).text}. It works while ${wear ? 'you’re wearing it' : weapon ? 'this is in your hand' : 'this is in any slot'}, and riftborn items have room for an extra skill tree.</span></p>` : ''}
      ${k.aura ? auraHtml(it) : ''}${it.quirks.length ? `<ul id="quirks">${it.quirks.map(q => `<li><b>${DATA.quirks[q].name}</b> ${DATA.quirks[q].text}</li>`).join('')}</ul><p class="soft">This quirk works while ${wear ? 'you’re wearing it' : 'the item is in any slot'}.</p>` : ''}
      ${kitNote(it)}<ul id="stats">${stats}</ul>${wear ? `<p class="soft">Protection is how much of every blow this piece stops, and vitality adds health. ${on ? `Everything you’re wearing stops ${stops(Items.protection(game))} together` : `Everything you’re wearing stops ${stops(Items.protection(game))} now, and ${stops(wearingIt(it))} with this on`}.</p>` : ''}${it !== rival ? `<p class="soft">Differences are against ${weapon ? 'the weapon in your hand' : wear ? `what you’re wearing, ${Items.label(rival)}` : `your ${Items.label(rival)}`}.</p>` : ''}
      ${wear ? `<div class="acts"><button data-act="${on ? 'unequip' : 'equip'}" data-v="${k.part}">${on ? 'Take it off' : 'Wear it'}</button></div>` : `<div class="acts"><span>${at < 0 ? 'Equip in slot' : 'Move to slot'}</span>${game.slots.map((_, i) => at === i ? '' : `<button data-act="equip" data-v="${i}" aria-label="${at < 0 ? 'Equip in' : 'Move to'} slot ${i + 1}">${i + 1}</button>`).join('')}${at >= 0 ? `<button data-act="unequip" data-v="${at}">Put in bag</button>` : ''}</div>`}
      ${inCoop() || it.level < Items.levelLimit(game, it) || it.level >= DATA.peakLevel ? '' : `<p class="soft">${it.level >= Items.topLevel(game) ? `Level ${it.level} is as high as your items go for now.${game.run ? '' : ' World’s crown, in the leaf shop, raises that.'}` : `It dropped at level ${it.born}, so it can’t grow past ${it.level}. Newer drops can.`}</p>`}
      <div class="acts">
        ${!grows ? '' : `${!it.practice && it.level < Items.levelLimit(game, it) ? `<button data-act="level" ${it.xp < up.xp || Items.purse(game) < up.leaves ? 'disabled' : ''}>Level up for ${up.leaves} leaves and ${up.xp} XP</button>` : ''}
        ${next && !it.practice ? `<button data-act="ascend" ${Items.purse(game) < DATA.leafCost.ascend[it.rarity] ? 'disabled' : ''}>Raise to ${next.name.toLowerCase()} for ${DATA.leafCost.ascend[it.rarity]} leaves</button>` : ''}
        <button data-act="reforge" ${Items.purse(game) < DATA.leafCost.reforge ? 'disabled' : ''}>Reroll stats for ${DATA.leafCost.reforge} leaves</button>
        <button data-act="repair" ${!it.wear || Items.purse(game) < DATA.leafCost.repair ? 'disabled' : ''}>Repair for ${DATA.leafCost.repair} leaves (${left ? `${left} hits left` : 'worn out'})</button>`}
        ${grows && !it.loan ? feedHtml(it) : ''}
        ${it.loan ? '' : !Items.inUse(game, it.id) ? `<button data-act="keep" aria-pressed="${!!it.keep}">${it.keep ? 'Stop keeping it' : 'Keep it safe'}</button>${game.run?.coop === 'gear' ? '' : `<button data-act="scrap">${sure === it.id ? 'Really destroy it?' : it.practice ? 'Throw away' : `Break down for ${leavesText(DATA.rarities[it.rarity].scrap)}${Items.lessons(it) ? ` and ${Items.lessons(it)} XP for ${Items.heir(game, it) === Items.held(game) ? 'the weapon in hand' : 'what you’re wearing'}` : ''}`}</button>`}` : ''}
      </div>
      ${grows && (Items.meals(game, it).length || Items.eater(game, it)) ? '<p class="soft">An item that’s fed keeps its trees, tier and quirks, and gets all of the other one’s XP.</p>' : ''}
      ${Items.worn(it) ? '<p class="warn">Worn out: its skill trees are off until you repair it.</p>' : ''}
      ${treesHtml(it)}`;
  }

  // ---------- The part under the game ----------
  // One tab at a time. A section says which tabs it's in with data-in.
  const TABS = { bag: 'bagBtn', map: 'mapBtn', looks: 'lookBtn', items: 'bookBtn', mobs: 'bookBtn', more: 'moreBtn' };
  function show(tab, look = true) {
    document.body.dataset.tab = tab;
    for (const id of new Set(Object.values(TABS))) $(id).setAttribute('aria-current', id === TABS[tab]);
    for (const [id, t] of [['itemBtn', 'items'], ['mobBtn', 'mobs']]) $(id).setAttribute('aria-current', t === tab);
    if (look) $('nav').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }

  // ---------- Leaf shop ----------
  const GIFT_ICONS = { heart: 'heart', quick: 'haste', sap: 'heal', dew: 'dew', spring: 'root', wind: 'breath', bark: 'bark', fruit: 'fruit', bough: 'bough', reach: 'canopy', last: 'leaf', bag: 'bag', peak: 'star' };
  const CACHE_ICONS = { any: 'leaf', weapon: 'might', armour: 'guard', magic: 'mana', veteran: 'swap', ethereal: 'star' };
  const badgeUrl = id => icons[`badge${id}`] ||= Art.badge(id).toDataURL();
  const bagFull = () => !game.slots.includes(null) && Items.bag(game).length >= Items.bagSize(game);
  const price = (cost, can, unit) => `<em class="price ${can ? '' : 'short'}"><img src="${badgeUrl(unit ? 'swap' : 'leaf')}" alt="">${cost.toLocaleString('en-GB')}${unit ? ` ${unit}` : '<span class="sr"> leaves</span>'}</em>`;
  const affords = c => c.xp ? (Items.payer(game)?.xp || 0) >= c.xp : Items.purse(game) >= c.cost;
  function drawShop() {
    if (!$('grove').open) return;
    const was = document.activeElement?.closest('#grove') ? { ...document.activeElement.dataset } : null, best = Items.bestTier(game), full = bagFull();
    $('purse2').innerHTML = `<img src="${badgeUrl('leaf')}" alt="">${leavesText(Items.purse(game))}`;
    $('shop').innerHTML = Object.entries(DATA.blessings).map(([k, b]) => {
      const n = game.blessings[k], cost = b.cost(n), done = n >= b.max, can = !done && Items.purse(game) >= cost;
      return `<button class="gift ${done ? 'done' : can ? 'can' : ''}" data-gift="${k}" aria-disabled="${!can}" style="--c:${Art.badgeTint(GIFT_ICONS[k])}"><i class="gem"><img src="${badgeUrl(GIFT_ICONS[k])}" alt=""></i><b>${b.name}</b><span>${b.text}</span>
        ${b.max > 20 ? `<u class="tally">${k === 'bag' ? `${Items.bagSize(game)} spaces now` : `Level ${Items.topLevel(game)} now, ${DATA.peakLevel} at most`}</u>` : `<u class="pips" role="img" aria-label="${n} of ${b.max} grown">${Array.from({ length: b.max }, (_, i) => `<s class="${i < n ? 'on' : ''}"></s>`).join('')}</u>`}${done ? '<em class="price">Fully grown</em>' : price(cost, can)}</button>`;
    }).join('');
    $('cacheNote').textContent = full ? 'Your bag is full, so make some room first.' : `Rare${best > 1 ? ` to ${DATA.rarities[best].name.toLowerCase()}` : ''}. Beat higher tiers of mob to find better things inside.`;
    const star = Items.sample(0, DATA.legacy.type, 20, null, '*'), have = game.items.some(it => it.type === star.type);
    $('legacy').innerHTML = `<img src="${iconUrl(star)}" alt=""><b>${Items.label(star)}${have ? ' ★' : ''}</b><span>A one-of-a-kind ethereal gun that fires dice and spins three reels. Three of a kind pays out. It’s hiding in one of these caches, if you’re lucky.</span>`;
    $('caches').innerHTML = Object.entries(DATA.caches).map(([k, c]) => { const can = !full && affords(c); return `<button class="gift ${can ? 'can' : ''}" data-cache="${k}" aria-disabled="${!can}" style="--c:${Art.badgeTint(CACHE_ICONS[k])}"><i class="gem box"><img src="${badgeUrl(CACHE_ICONS[k])}" alt=""></i><b>${c.name}</b><span>${c.text}</span>${c.xp ? price(c.xp, can, 'XP') : price(c.cost, can)}</button>`; }).join('');
    const from = Items.payer(game);
    $('xpNote').textContent = from ? `Crates marked XP are paid for by whichever finished item has the most to spare. That’s your ${Items.label(from)}, with ${from.xp.toLocaleString('en-GB')} XP.` : 'Crates marked XP are paid for by an item that has finished all its skill trees. None of yours has yet.';
    if (was) [...$('grove').querySelectorAll('button')].find(b => was.gift ? b.dataset.gift === was.gift : was.cache && b.dataset.cache === was.cache)?.focus({ preventScroll: true });
  }
  // Yggdrasil itself. It blossoms a little more with every gift you've bought.
  let sparks = [];
  // The one in a dungeon is the same tree in stone.
  function drawGrove(t) {
    const stone = $('trial').open;
    if (!stone && !$('grove').open) return;
    const x = $(stone ? 'stoneWorld' : 'world').getContext('2d'), r = (k, a, b, w, h) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); }, noise = Art.noise;
    ['#1a1430', '#2b1d3c', '#472c46', '#6b4149', '#94603f'].forEach((k, i) => r(k, 0, i * 20, 320, 21));
    for (let i = 0; i < 34; i++) if (calm || (t * 0.6 + noise(i, 9)) % 1 < 0.75) r('#fff3c9', noise(i, 1) * 320, noise(i, 2) * 52, 1, 1);
    for (let i = 0; i < 9; i++) { x.globalAlpha = 0.05; x.fillStyle = '#ffe9a0'; x.beginPath(); x.ellipse(160, 40, 150 - i * 13, 58 - i * 5, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
    r('#3a3420', 0, 88, 320, 12); for (let i = 0; i < 64; i++) r(i % 3 ? '#8a6f2c' : '#d9b24a', i * 5, 87 - noise(i, 3) * 3, 3, 3);
    // Trunk, roots and boughs
    for (let y = 34; y < 92; y++) { const w = 13 + Math.max(0, y - 72) ** 1.45 * 0.55 + Math.max(0, 46 - y) * 0.5, sway = Math.sin(y * 0.16) * 1.6; r('#4a2a18', 160 - w + sway - 1, y, w * 2 + 2, 1); r('#b0752a', 160 - w + sway, y, w * 2, 1); r('#f0c04a', 160 - w * 0.8 + sway, y, w * 0.45, 1); if (y % 5 < 2) r('#573a2c', 162 + sway, y, w * 0.5, 1); }
    for (const side of [-1, 1]) for (let i = 0; i < 74; i++) { const y = 46 - i * 0.34 + Math.sin(i * 0.12) * 3, w = 6 - i * 0.055; r('#4a2a18', 160 + side * (8 + i) - 1, y - 1, 3, w + 2); r('#b0752a', 160 + side * (8 + i), y, 2, w); }
    for (let i = 0; i < 150; i++) {
      const a = noise(i, 5) * 6.28, d = Math.sqrt(noise(i, 6)), px = 160 + Math.cos(a) * d * 128, py = 25 + Math.sin(a) * d * 21 + (calm ? 0 : Math.sin(t * 1.1 + px * 0.05) * 1.2), s = 7 + noise(i, 7) * 9;
      const k = py < 18 ? ['#f2c33c', '#fff3a6'] : py < 30 ? ['#d99a26', '#ffd95e'] : ['#a8661c', '#dc9c2b'];
      r(k[0], px - s / 2, py - s / 3, s, s * 0.62); r(k[1], px - s / 2 + 1, py - s / 3, s - 4, 2);
    }
    // One blossom for every gift
    const list = stone ? Object.entries(game.boosts || {}).flatMap(([k, n]) => Array(Math.min(n, 9)).fill('#ffffff')) : Object.entries(DATA.blessings).flatMap(([k]) => Array(Math.min(10, game.blessings[k])).fill(Art.badgeTint(GIFT_ICONS[k])));
    list.forEach((col, i) => { const a = noise(i, 15) * 6.28, d = Math.sqrt(noise(i, 16)) * 0.92, px = 160 + Math.cos(a) * d * 120, py = 25 + Math.sin(a) * d * 19, glow = calm ? 0.3 : 0.22 + Math.sin(t * 2 + i) * 0.1; x.globalAlpha = glow; r(col, px - 3, py - 3, 7, 7); x.globalAlpha = 1; r(col, px - 1, py - 1, 3, 3); r('#ffffff', px, py, 1, 1); });
    if (!calm) for (let i = 0; i < 16; i++) { const f = (t * (0.06 + noise(i, 11) * 0.05) + noise(i, 12)) % 1; r(i % 4 ? '#f7d86c' : '#fff6c9', noise(i, 13) * 320 + Math.sin(t + i) * 8, 30 + f * 62, Math.sin(t * 3 + i) > 0 ? 3 : 2, 2); }
    sparks = sparks.filter(s => (s.life -= 1 / 60) > 0);
    for (const s of sparks) { s.x += s.vx / 60; s.y += s.vy / 60; s.vy += 1; r(s.col, s.x, s.y, 2, 2); }
  }
  // ---------- Trial leaves ----------
  // The stone tree in a co-op dungeon. The next floor waits while somebody is looking, but a fight that has started doesn't.
  let backTo = false; // Carry on fighting once it's closed
  function openTrial() {
    if (!inRun() || game.run.over || inCoop() && game.run.choose || game.event) return;
    if (inCoop()) letGo(); else if (running) { pause(); backTo = true; }
    if (!$('trial').open) { $('trial').showModal(); if (inCoop()) Trial.browse(game, 1); }
    $('trialList').scrollTop = 0; drawTrial();
    if (game.lesson && Lessons.now(game)?.title === 'Open an XP chest') $('xpChests').scrollIntoView({ block: 'end' });
  }
  // Only touches the page when something really changed, so a click never lands on a button that has just been replaced.
  const paste = (id, html) => { const b = $(id); if (b.kept !== html) { b.kept = html; b.innerHTML = html; } };
  const fighting = () => !!(game.queue || game.enemies.length);
  function drawTrial() {
    const box = $('trial');
    if (!box.open) return;
    if (!inRun() || game.run.over) { box.close(); return; }
    const was = document.activeElement?.closest('#trial') ? { ...document.activeElement.dataset } : null, have = Items.purse(game), T = DATA.trial;
    const cost = (n, can) => `<em class="price ${can ? '' : 'short'}"><img src="${badgeUrl('stoneleaf')}" alt="">${n}<span class="sr"> trial leaves</span></em>`;
    $('purse3').innerHTML = `<img src="${badgeUrl('stoneleaf')}" alt="">${leavesText(have)}`;
    $('trialSay').textContent = !inCoop() ? 'The fight waits while you look.' : fighting() ? 'The fight is still going on out there!' : 'The next floor waits while you look, for a little while.';
    paste('gifts', Object.entries(T.gifts).map(([id, k]) => {
      const n = Trial.owned(game, id), done = n >= k.max, price = done ? 0 : Trial.cost(game, id), can = !done && have >= price;
      return `<button class="gift ${done ? 'done' : can ? 'can' : ''}" data-boost="${id}" aria-disabled="${!can}" style="--c:${Art.badgeTint(k.badge)}"><i class="gem"><img src="${badgeUrl(k.badge)}" alt=""></i><b>${inCoop() || id !== 'heart' ? k.name : 'Spare heart'}</b><span>${Trial.text(game, id)}</span>
        ${k.max > 1 && k.max < 99 ? `<u class="pips" role="img" aria-label="${n} of ${k.max} bought">${Array.from({ length: k.max }, (_, i) => `<s class="${i < n ? 'on' : ''}"></s>`).join('')}</u>` : '<u class="pips"></u>'}${done ? '<em class="price">All bought</em>' : cost(price, can)}</button>`;
    }).join(''));
    $('lendNote').textContent = `Goes back after ${T.stay} floors`; $('trialNote').textContent = inCoop() ? 'Trial leaves only work in this dungeon. Whatever you have left at the end can swap your five rewards for others.' : 'Trial leaves only work in this run. They also pay for upgrades to your gear, and for six other rewards.';
    paste('lend', Trial.stock(game).map((it, n) => {
      const gone = Trial.lent(game, n), price = T.price[it.rarity], can = !gone && have >= price, own = Items.signature(it);
      return `<button class="gift ${gone ? 'done' : can ? 'can' : ''}" data-lend="${n}" data-type="${it.type}" aria-disabled="${!can}" style="--c:${tint(it)}"><i class="gem box"><img src="${iconUrl(it)}" alt=""></i><b style="color:${tint(it)}">${Items.label(it)}</b><span>${own ? `<b class="small">${own.name}.</b> ${own.text}` : Items.type(it).text}.<br>Level ${it.level}, ${it.trees.map(t => DATA.trees[t.id].name).join(', ')}, with ${T.gear.done} upgrades each</span>${gone ? '<em class="price">You have it</em>' : cost(price, can)}</button>`;
    }).join(''));
    $('xpChests').hidden = inCoop();
    if (!inCoop()) {
      const spare = Items.spareXp(game), room = Items.chestRoom(game);
      $('spareXp').textContent = room ? `You have ${spare.toLocaleString('en-GB')} XP to spare` : 'Your bag is full, so make some room first';
      paste('runChests', Object.entries(DATA.run.chests).map(([id, c]) => { const can = room && spare >= c.xp; return `<button class="gift ${can ? 'can' : ''}" data-xp="${id}" aria-disabled="${!can}" style="--c:${Art.badgeTint(c.badge)}"><i class="gem box"><img src="${badgeUrl(c.badge)}" alt=""></i><b>${c.name}</b><span>${c.text}.</span>${price(c.xp, can, 'XP')}</button>`; }).join(''));
    }
    paste('restock', `Show me three others ${cost(T.restock, have >= T.restock)}`); $('restock').disabled = have < T.restock;
    if (was) [...box.querySelectorAll('button')].find(b => was.xp ? b.dataset.xp === was.xp : was.boost ? b.dataset.boost === was.boost : was.lend ? b.dataset.lend === was.lend : was.restock && b.dataset.restock)?.focus({ preventScroll: true });
  }
  $('trialBtn').addEventListener('click', openTrial);
  $('trial').addEventListener('close', () => { if (inCoop()) Trial.browse(game, 0); else if (backTo && inRun()) start(); backTo = false; });
  $('trial').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    if (b.dataset.shut) return $('trial').close();
    if (b.dataset.xp) return openChest(b.dataset.xp);
    const done = b.dataset.boost ? Trial.gift(game, b.dataset.boost) : b.dataset.lend ? Trial.borrow(game, +b.dataset.lend, b.dataset.type) : b.dataset.restock ? Trial.restock(game) : false;
    if (!done) return;
    SOUND.buy(); writeStore(); lastUi = ''; refresh();
    if (!calm) for (let i = 0; i < 24; i++) sparks.push({ x: 160 + (Math.random() - 0.5) * 200, y: 20 + Math.random() * 20, vx: Math.random() * 60 - 30, vy: Math.random() * -50, life: 0.5 + Math.random() * 0.6, col: i % 2 ? '#ffffff' : '#b9c9cf' });
  });
  function openShop() {
    if (inRun()) return openTrial();
    if (running) pause();
    if (!$('grove').open) $('grove').showModal();
    $('groveList').scrollTop = 0;
    drawShop();
  }
  $('shopBtn').addEventListener('click', openShop);
  $('visit').addEventListener('click', openShop);
  $('grove').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    if (b.dataset.shut) return $('grove').close();
    if (b.dataset.cache) return openChest(b.dataset.cache);
    if (!Items.bless(game, b.dataset.gift)) return;
    SOUND.buy(); writeStore(); refresh();
    if (!calm) for (let i = 0; i < 30; i++) sparks.push({ x: 160 + (Math.random() - 0.5) * 200, y: 20 + Math.random() * 20, vx: Math.random() * 60 - 30, vy: Math.random() * -50, life: 0.5 + Math.random() * 0.6, col: ['#fff6c9', Art.badgeTint(GIFT_ICONS[b.dataset.gift])][i % 2] });
  });

  // Cooldowns move every frame, so they skip the HTML rebuild.
  function refreshBars() {
    const p = game.player;
    for (const b of $('bar').querySelectorAll('.magic')) {
      const it = Items.find(game, game.slots[b.dataset.slot]);
      if (!it) continue;
      b.classList.toggle('dry', p.mana < Rules.castCost(it, game));
      b.querySelector('i').style.height = `${Math.min(1, (p.cool[it.id] || 0) / Rules.castWait(game, it)) * 100}%`;
    }
  }

  // ---------- Perks ----------
  // Beside the fight where there's room, and over it where there isn't, which pauses the game.
  const PERKS = 'pixelrifts-perks', beside = matchMedia('(min-width:900px)'), perkFold = new Map(), drawnPerks = {};
  let perksOpen = false;
  const fill = (id, html) => { if (drawnPerks[id] !== html) { drawnPerks[id] = html; $(id).innerHTML = html; } };
  function showPerks(open, keep = true) {
    if (open && (game.yard || titled)) return;
    perksOpen = open; $('perks').hidden = !open; document.body.classList.toggle('withPerks', open); $('perksBtn').setAttribute('aria-expanded', open);
    if (keep) try { localStorage.setItem(PERKS, open ? '1' : ''); } catch {}
    if (open) { if (!beside.matches && running) pause(); drawPerks(); if (!beside.matches) $('perksShut').focus(); }
  }
  const perkRow = (icon, name, text, left = '', bad = false) => `<li${bad ? ' class="bad"' : ''}><img src="${icon}" alt=""><div>${name ? `<b>${esc(name)}</b>` : ''}<span>${text}</span></div>${left ? `<em>${left}</em>` : ''}</li>`;
  const perkPart = (title, rows, more = '') => rows.length ? `<h3><span>${title}</span>${more}</h3><ul>${rows.join('')}</ul>` : '';
  function drawPerks() {
    if (!perksOpen || game.yard) return;
    const bySource = o => perkRow(badgeUrl(o.icon), o.name, o.text, o.left || (o.max > 1 ? `${o.n} of ${o.max}` : ''));
    fill('perkNow', perkPart('For now', [...Perks.now(game), ...Perks.events(game)].map(bySource)));
    const sums = Perks.totals(game), gear = Perks.items(game), all = gear.filter(o => o.rows.length), plain = gear.filter(o => !o.rows.length).map(o => esc(Items.label(o.item)));
    fill('perkSum', sums.length ? `<h3><span>All added up</span></h3>${sums.map(s => `<div class="sum"><h4>${s.name}</h4><ul>${s.rows.map(r => perkRow(badgeUrl(r.icon), '', r.text, '', r.bad)).join('')}</ul></div>`).join('')}` : '');
    const open = o => perkFold.get(o.item.id) ?? o.held, every = all.length > 0 && all.every(open);
    const row = (it, r) => perkRow(r.kind === 'tree' ? symbolUrl(r.tree) : r.kind === 'power' ? badgeUrl('star') : r.kind === 'rift' ? badgeUrl(Items.riftPower(it).badge) : r.kind === 'set' ? badgeUrl('linked') : r.kind === 'wear' ? badgeUrl('shell') : r.kind === 'stat' ? badgeUrl(r.icon) : badgeUrl('swap'), r.name || '', r.text, '', r.bad);
    fill('perkFrom', (all.length ? `<h3><span>From your gear</span><button data-fold="${every ? '' : '1'}">${every ? 'Close all' : 'Open all'}</button></h3><p class="soft">This is what takes words to explain. Artefacts, pets and your other weapons start with their own sums, which only count for them.</p>` : '') + all.map(o => `<details data-perk="${o.item.id}" class="${o.off ? 'off' : ''}" ${open(o) ? 'open' : ''} style="--r:${tint(o.item)}"><summary><img src="${iconUrl(o.item)}" alt=""><span><b>${esc(Items.label(o.item))}</b>${o.off ? '<small>Worn out, so these are off</small>' : o.held ? '<small>In your hand</small>' : o.idle ? '<small>Its trees work while you hold it</small>' : ''}</span><i>${o.rows.length}</i></summary><ul>${o.rows.map(r => row(o.item, r)).join('')}</ul></details>`).join('') + (plain.length ? `<p class="soft">${plain.length > 1 ? `${plain.slice(0, -1).join(', ')} and ${plain.at(-1)} only give` : `${plain[0]} only gives`} plain numbers, if anything.</p>` : '')
      + perkPart('Boss charms', Perks.charms(game).map(bySource)) + perkPart('From the leaf shop', Perks.gifts(game).map(o => bySource({ ...o, icon: GIFT_ICONS[o.id] }))) + perkPart('From trial leaves', Perks.trial(game).map(bySource)));
  }
  $('perksBtn').addEventListener('click', () => { showPerks(!perksOpen); $('perksBtn').blur(); });
  $('perksShut').addEventListener('click', () => showPerks(false));
  $('perks').addEventListener('keydown', e => { if (e.key === 'Escape') showPerks(false); });
  $('perkFrom').addEventListener('click', e => {
    const all = e.target.closest('[data-fold]'), one = e.target.closest('summary');
    if (all) for (const d of $('perkFrom').querySelectorAll('details')) perkFold.set(+d.dataset.perk, !!all.dataset.fold);
    else if (one) { e.preventDefault(); const d = one.parentElement; perkFold.set(+d.dataset.perk, !d.open); } else return;
    const was = one && one.parentElement.dataset.perk; drawPerks();
    (was ? $('perkFrom').querySelector(`[data-perk="${was}"] summary`) : $('perkFrom').querySelector('[data-fold]'))?.focus();
  });
  beside.addEventListener('change', () => perksOpen && !beside.matches && running && showPerks(false, false));
  // It comes back the way you left it, where it fits beside the fight.
  try { if (beside.matches && localStorage.getItem(PERKS)) setTimeout(() => { perksOpen = true; $('perks').hidden = false; document.body.classList.add('withPerks'); $('perksBtn').setAttribute('aria-expanded', true); drawPerks(); }); } catch {}

  // Every frame asks for this. In a fight it only brings the bars up to date each time, the line above the fight ten times a second and the bag twice.
  // Whenever you've just pressed something, or something is waiting for you, it all shows at once.
  let hudAt = 0, bagAt = 0, pressed = -9999;
  document.addEventListener('click', e => { if (e.target.closest?.('button,dialog,select,summary')) pressed = performance.now(); }, true);
  function refresh(soon) {
    const now = performance.now(), asked = game.event || game.run?.choose || game.run?.over || coop.end || now - pressed < 1000 || document.querySelector('dialog[open]'), busy = soon === true && !asked && $('choices').hidden && (running || coop.playing);
    if (busy && now - hudAt < 100) { refreshBars(); return; }
    hudAt = now;
    Items.light(game);
    const p = game.player, it = Items.held(game), k = Items.type(it);
    const hud = [game.area, game.arena, game.run?.lives, it.id, it.xp, it.hits % 10, k.ammo ? Rules.ammo(game, it) : k.tempo ? p.tempo : 0, game.items.map(o => [o.id, o.rarity, o.loan, o.trees.map(t => t.id + !!t.done + DATA.trees[t.id].element)]), Items.purse(game), game.wave, Items.maxHealth(game), game.twist, game.pact?.left, game.boon?.id, game.boon?.waves, game.slots, it.trees.map(t => t.done), Items.worn(it)].join();
    if (hud !== lastHud) {
      lastHud = hud;
      $('xp').innerHTML = `${it.xp} XP${affordable(it) >= 0 ? (Settings.has('upgrade') ? ` <i>(${Settings.show('upgrade')} to upgrade)</i>` : ' <i>(upgrade ready)</i>') : ''}`;
      $('leaves').textContent = leavesText(Items.purse(game));
      $('wave').innerHTML = game.yard ? 'Training yard' : game.run ? `${'♥'.repeat(game.run.lives)}<s>${'♥'.repeat(Math.max(0, (game.run.coop ? game.run.most : DATA.run.lives) - game.run.lives))}</s> floor ${game.wave}${game.run.coop ? ` of ${game.run.floors}` : ''}` : `<i>${game.arena ? DATA.bosses[game.arena].name : `${DATA.areas[game.area].name.replace('The ', '')}, `}</i>${game.arena ? '' : `wave ${game.wave}`}`;
      $('count').textContent = Items.worn(it) ? 'Worn out' : k.ammo ? `${k.unit} ${Rules.ammo(game, it)}/${Rules.ammoMax(game, it)}` : k.tempo ? `${k.tempo.unit} ${p.tempo}/${Rules.tempoMax(it)}` : it.trees.some(t => t.id === 'stormcaller' && t.done) ? `Hit ${it.hits % 10}/10` : '';
      const deal = (id, n, text) => `<span title="${text}"><img src="${Art.badge(id).toDataURL()}" alt="${text}">${n}</span>`;
      $('deals').innerHTML = (game.twist ? deal(DATA.twists[game.twist].badge, '', `${DATA.twists[game.twist].name}: ${DATA.twists[game.twist].text}`) : '') + (game.pact ? deal('charge', game.pact.left, `The Red Bargain: ${game.pact.left} hard waves to go`) : '') + (game.boon ? (b => deal(b.badge, game.boon.waves, `${b.name}: ${b.text}. Waves left: ${game.boon.waves}`))(DATA.boons[game.boon.id]) : '');
      $('bar').innerHTML = game.slots.map((id, i) => { const o = Items.find(game, id); return `<button data-slot="${i}" class="${i === game.held ? 'on' : ''}${o && !Items.isWeapon(o) ? ' magic' : ''}" ${o ? `style="--r:${tint(o)}" aria-label="Slot ${i + 1}: ${Items.label(o)}${bornText(o)}, ${o.trees.map(t => DATA.trees[t.id].name).join(', ')}"` : `disabled aria-label="Slot ${i + 1}: empty"`}>${o ? `${Items.isWeapon(o) ? '' : '<i></i>'}<img src="${iconUrl(o)}" alt="">${born(o)}${symbols(o)}${o.loan ? `<q class="loanTag">${o.loan}</q>` : ''}` : ''}<small>${esc(Settings.first(`slot${i + 1}`))}</small></button>`; }).join('');
    }
    refreshBars();
    if (busy && now - bagAt < 500) return;
    bagAt = now;
    drawPerks();
    const ui = JSON.stringify([game.items, game.slots, game.armour, game.look, game.event, game.held, Items.purse(game), game.blessings, game.boosts, game.restock, inCoop() && [fighting(), !!coop.end, coop.end?.times, !!coop.end?.got], chosen, sure, game.custom, game.hunt, game.area, game.arena, game.stars, game.tags, game.kits, naming, sorting, game.run && [game.run.lives, game.run.choose, game.run.fresh, game.run.got, game.run.over], game.wave, game.progress]);
    if (ui === lastUi) return;
    lastUi = ui;
    if (game.yard) { drawYard(); if (game.lesson) { showChoices(); drawTrial(); } return; }
    Items.study(game);
    const was = document.activeElement?.closest('#gear') ? { ...document.activeElement.dataset } : null;
    const all = Items.bag(game), bag = all.filter(it => (!sorting.tag || it.tag === sorting.tag) && KINDS[sorting.kind].fits(it)).sort((a, b) => !!b.keep - !!a.keep || ORDERS[sorting.order].by(a, b) || Items.score(b) - Items.score(a)), old = Items.outgrown(game).length;
    // Only as many rows as there are items, plus one, so the page stays short.
    const shown = sorting.tag || sorting.kind !== 'all' ? bag.length : Math.min(Items.bagSize(game), Math.max(20, Math.ceil((bag.length + 1) / 5) * 5));
    $('slots').innerHTML = game.slots.map((id, i) => tile(Items.find(game, id), 'pick', id, (Settings.has(`slot${i + 1}`) ? `<kbd>${esc(Settings.first(`slot${i + 1}`))}</kbd>` : ''))).join('');
    $('worn').innerHTML = Object.entries(DATA.parts).map(([part, name]) => { const it = Items.find(game, game.armour[part]); return it ? tile(it, 'pick', it.id) : `<button class="tile" disabled aria-label="${name}: nothing worn">${name}</button>`; }).join('');
    $('guardNote').textContent = Items.wearing(game).length ? `Stops ${stops(Items.protection(game))}` : 'Mobs drop it';
    $('bag').innerHTML = !shown ? '<p class="soft">Nothing here matches.</p>' : Array.from({ length: shown }, (_, i) => tile(bag[i], 'pick', bag[i]?.id, bag[i]?.keep ? '<s aria-label="Kept">★</s>' : bag[i] && !(game.run?.coop === 'gear') && Items.eater(game, bag[i]) ? '<s class="food" aria-label="Can raise something you use">▲</s>' : '')).join('');
    $('clearOut').disabled = !old;
    $('clearOut').textContent = !old ? 'Nothing outgrown' : `Break down ${old} outgrown ${old === 1 ? 'item' : 'items'}…`;
    $('bagCount').textContent = `${all.length} of ${Items.bagSize(game)}`;
    drawSorting(all); drawKits();
    const locked = DATA.slots.more[game.slots.length - DATA.slots.start], runSlot = DATA.run.slots[game.slots.length - DATA.slots.start];
    $('nextSlot').textContent = game.run?.coop === 'gear' ? '' : game.run ? (runSlot ? `Slot ${game.slots.length + 1} opens on floor ${runSlot}.` : '') : locked ? `Slot ${game.slots.length + 1} opens at wave ${locked.wave} in ${DATA.areas[locked.area].name}.` : '';
    $('purse').textContent = leavesText(Items.purse(game));
    $('charms').innerHTML = charmsHtml(); $('charmCount').textContent = `${Object.keys(game.stars).length} of ${Object.keys(DATA.stars).length}. They always work`;
    drawShop(); drawTrial();
    $('visit').textContent = inRun() ? 'Spend trial leaves' : 'Spend leaves at Yggdrasil';
    for (const id of ['areas', 'maker', 'treeBtn', 'reset', 'learnBtn']) if ($(id)) $(id).hidden = !!game.run;
    if (!game.run) $('areaList').innerHTML = areasHtml();
    $('challenge').innerHTML = runHtml();
    showChoices();
    drawLooks();
    $('detail').innerHTML = cardHtml(picked());
    if (was?.act) [...$('gear').querySelectorAll(`[data-act="${was.act}"]`)].find(b => b.dataset.v === was.v && b.dataset.n === was.n)?.focus({ preventScroll: true });
  }

  $('bar').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || !running) return; usingMouse = false; useSlot(+b.dataset.slot); });
  $('areaList').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.getAttribute('aria-disabled') === 'true' || !Rules.travel(game, b.dataset.area)) return;
    handleEvents(); writeStore(); refresh(); start();
  });
  // Nothing is broken down in bulk until every item has been listed. Pressing one spares it.
  const spared = new Set();
  function drawDoomed() {
    const list = Items.outgrown(game).sort((a, b) => b.rarity - a.rarity || Items.score(b) - Items.score(a)), go = list.filter(it => !spared.has(it.id));
    const leaves = go.reduce((n, it) => n + DATA.rarities[it.rarity].scrap, 0), xp = go.reduce((n, it) => n + Items.lessons(it), 0), fine = go.filter(it => it.rarity > 1).length;
    $('doomed').innerHTML = `<h2>${go.length ? `Destroy ${go.length} ${go.length === 1 ? 'item' : 'items'}?` : 'Everything is spared'}</h2>
      <p class="warn">Broken down items are gone for good.${fine ? ` ${fine} of these ${fine === 1 ? 'is' : 'are'} epic or better.` : ''}</p>
      <p>These are weaker than what you have equipped, and you haven’t upgraded them. Press one to keep it safe instead.</p>
      <ul>${list.map(it => `<li><button data-spare="${it.id}" class="${spared.has(it.id) ? 'spared' : ''}" aria-pressed="${spared.has(it.id)}" style="--r:${tint(it)}"><img src="${iconUrl(it)}" alt=""><span><b>${Items.label(it)}</b><em>Level ${it.level}, gear score ${Items.score(it)}${it.quirks.length ? `, ${DATA.quirks[it.quirks[0]].name}` : ''}</em></span><u>${spared.has(it.id) ? '★ Kept' : 'Destroy'}</u></button></li>`).join('')}</ul>
      <div class="acts"><button data-doom="no" autofocus>Cancel</button><button data-doom="yes" class="danger">${go.length ? `Destroy ${go.length} for ${leavesText(leaves)}${xp ? ` and ${xp} XP` : ''}` : 'Keep them all'}</button></div>`;
  }
  $('doomed').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.spare) {
      const id = +b.dataset.spare, top = $('doomed').querySelector('ul').scrollTop;
      if (!spared.delete(id)) spared.add(id);
      drawDoomed();
      $('doomed').querySelector('ul').scrollTop = top;
      $('doomed').querySelector(`[data-spare="${id}"]`).focus({ preventScroll: true });
      return;
    }
    if (b.dataset.doom === 'yes') { Items.clearOut(game, [...spared]); if (!Items.find(game, chosen)) chosen = null; SOUND.buy(); writeStore(); refresh(); }
    $('doomed').close();
  });
  // ---------- Leaf caches ----------
  // The item is already in the bag before the lid moves, so closing the box early never loses it.
  let chest = null;
  function openChest(kind) {
    const it = inRun() ? Items.openRunChest(game, kind) : Items.openCache(game, roll, kind);
    if (!it) return refresh();
    showChest(it, kind);
  }
  function showChest(it, kind) {
    chosen = it.id; writeStore();
    const box = $('cache');
    // Better finds rattle for longer.
    chest = { it, kind, from: performance.now(), opens: 0.9 + it.rarity * 0.18, heard: 0, open: false, told: false, bits: [] };
    box.style.removeProperty('--r');
    box.innerHTML = '<canvas width="128" height="104" aria-hidden="true"></canvas><div id="found" aria-live="polite"></div>';
    if (!box.open) box.showModal();
    if (calm) chest.from -= 9000;
    requestAnimationFrame(chestFrame);
  }
  function tellChest() {
    const { it, kind } = chest, run = inRun(), c = run ? DATA.run.chests[kind] : DATA.caches[kind], can = c && !bagFull() && (run ? Items.spareXp(game) >= c.xp : affords(c));
    chest.told = true;
    $('found').innerHTML = `<h2>${Items.label(it)}</h2><p>${Items.type(it).only ? 'One of a kind, level' : Items.isEthereal(it) ? `${Items.plain(it)}, level` : 'Level'} ${it.level}, gear score ${Items.score(it)}</p>${it.rift ? `<p>${bornHtml(it)}</p>` : ''}
      <div class="acts">${kind ? `<button data-chest="again" ${can ? '' : 'disabled'}>Open another for ${c.xp ? `${c.xp.toLocaleString('en-GB')} XP` : `${c.cost} leaves`}</button>` : ''}<button data-chest="done">Take it</button></div>`;
    $('found').querySelector('[data-chest=done]').focus({ preventScroll: true });
    refresh();
  }
  function chestFrame(now) {
    const c = chest, box = $('cache');
    if (!c || !box.open) return;
    const t = (now - c.from) / 1000, after = t - c.opens;
    if (t < c.opens && t > 0.3 && Math.floor((t - 0.3) / 0.2) >= c.heard) { c.heard++; SOUND.lid({ step: c.heard }); }
    if (after >= 0 && !c.open) {
      c.open = true; box.style.setProperty('--r', tint(c.it));
      SOUND.chest({ rarity: c.it.rarity });
      for (let i = 0; i < 16 + c.it.rarity * 8; i++) c.bits.push({ x: 64 + Math.random() * 30 - 15, y: 66, vx: Math.random() * 90 - 45, vy: -40 - Math.random() * 70, leaf: i % 3 > 0, turn: Math.random() * 6 });
    }
    drawChest(box.querySelector('canvas').getContext('2d'), c, t, after);
    if (after > 0.75 && !c.told) tellChest();
    if (!calm || !c.told) requestAnimationFrame(chestFrame);
  }
  function drawChest(x, c, t, after) {
    const col = tint(c.it), ink = '#1b1524', r = (k, a, b, w, h) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
    x.clearRect(0, 0, 128, 104);
    const drop = Math.max(0, 1 - t / 0.25), rattle = t > 0.3 && after < 0, beat = (t - 0.3) % 0.2;
    const sway = rattle && beat < 0.12 ? Math.sin(beat * 80) * (1 + t) : 0, hop = rattle && beat < 0.1 ? 2 : 0;
    const lid = Math.max(0, Math.min(1, after / 0.16)), left = 40 + sway, top = 66 - drop * drop * 60 - hop;
    // Light fanning out behind the chest, more of it for better tiers
    if (after > 0) {
      const fan = Math.min(1, after * 3), rays = 5 + c.it.rarity * 2;
      for (let i = 0; i < rays; i++) {
        const a = -Math.PI / 2 + (i - (rays - 1) / 2) * 0.3 + Math.sin(t * 0.8) * 0.12;
        x.globalAlpha = 0.16 + 0.05 * (i % 2); x.fillStyle = col;
        x.beginPath(); x.moveTo(64, 70); x.lineTo(64 + Math.cos(a - 0.07) * 95 * fan, 70 + Math.sin(a - 0.07) * 95 * fan); x.lineTo(64 + Math.cos(a + 0.07) * 95 * fan, 70 + Math.sin(a + 0.07) * 95 * fan); x.fill();
      }
      x.globalAlpha = 1;
    }
    r('#00000055', 38 + drop * 8, 94, 52 - drop * 16, 3);
    // The lid stands up behind the box once it's open, showing its dark inside.
    if (lid > 0.5) { r(ink, left - 1, top - 17, 50, 18); r('#6f4a2f', left, top - 16, 48, 16); r('#2a1a22', left + 3, top - 13, 42, 13); r('#3d2630', left + 3, top - 13, 42, 2); r('#7fae4f', left, top - 16, 48, 2); }
    if (after > 0) { r(col, left + 3, top - 3, 42, 4); r('#ffffff', left + 9, top - 2, 30, 2); }
    // The find rises out of the light.
    if (after > 0.08) {
      const up = 1 - (1 - Math.min(1, (after - 0.08) / 0.5)) ** 3, img = Art.icon(c.it), size = 36;
      x.imageSmoothingEnabled = false;
      x.save(); x.beginPath(); x.rect(0, 0, 128, top + 1); x.clip();
      x.drawImage(img, 64 - size / 2, top - up * 50 + (up === 1 && !calm ? Math.round(Math.sin(t * 3) * 1.5) : 0), size, size);
      x.restore();
    }
    // Box: bark boards, a mossy rim and a leaf for a clasp
    r(ink, left - 1, top, 50, 28); r('#8a5638', left, top + 1, 48, 26); r('#a56b45', left, top + 1, 48, 3);
    for (const k of [11, 23, 35]) r('#6b4029', left + k, top + 4, 1, 23);
    r('#5a7f3a', left, top + 1, 4, 26); r('#5a7f3a', left + 44, top + 1, 4, 26); r('#7fae4f', left, top + 1, 4, 3); r('#7fae4f', left + 44, top + 1, 4, 3); r('#6b4029', left + 4, top + 24, 40, 3);
    if (lid <= 0.5) {
      const h = 14 - lid * 16;
      r(ink, left - 2, top - h - 1, 52, h + 4); r('#9b633f', left - 1, top - h, 50, h + 2); r('#bd8154', left + 1, top - h, 46, 3); r('#6b4029', left - 1, top, 50, 2);
      for (const k of [2, 42]) { r('#5a7f3a', left + k, top - h, 4, h + 2); r('#7fae4f', left + k, top - h, 4, 2); }
      r(ink, left + 19, top - 5, 10, 12); r('#a9e36b', left + 20, top - 4, 8, 8); r('#7fae4f', left + 22, top + 4, 4, 2); r('#e4f7c0', left + 23, top - 3, 2, 8);
      // A sliver of the tier's colour leaks out while it rattles.
      if (rattle && beat < 0.12) r(col, left + 1, top + 2, 46, 1);
    }
    const dt = 1 / 60;
    for (const b of c.bits) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy = Math.min(b.leaf ? 18 : 60, b.vy + 120 * dt); b.vx *= 0.985;
      if (b.y > 98) continue;
      if (b.leaf) { const w = Math.sin(t * 6 + b.turn) > 0; r('#7fae4f', b.x, b.y, w ? 3 : 2, 2); r('#a9e36b', b.x, b.y, 1, 1); } else r(col, b.x, b.y, 1, 1);
    }
  }
  $('cache').addEventListener('click', e => {
    const b = e.target.closest('[data-chest]');
    if (b?.dataset.chest === 'again') return openChest(chest.kind);
    if (b) return $('cache').close();
    // A press anywhere else skips ahead to the opening.
    if (chest && !chest.told) chest.from = Math.min(chest.from, performance.now() - chest.opens * 1000);
  });
  $('cache').addEventListener('close', () => { chest = null; refresh(); });

  const feedTo = (id, food) => { const key = `${id}<${food}`; if (sure !== key) { sure = key; return false; } return Items.feed(game, id, food); };
  // Opening the bag stops the fight, so nobody gets hit while reading.
  $('gear').addEventListener('pointerdown', () => running && pause());
  $('gear').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'), it = picked();
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    if (running) pause();
    const v = b.dataset.v in DATA.parts ? b.dataset.v : +b.dataset.v;
    if (b.dataset.act === 'clear') { sure = null; spared.clear(); drawDoomed(); $('doomed').showModal(); return; }
    if (!['scrap', 'give', 'eat'].includes(b.dataset.act)) sure = null;
    const did = {
      pick: () => { chosen = v; return false; },
      equip: () => Items.equip(game, it.id, v),
      keep: () => Items.keep(game, it.id),
      tag: () => Items.tag(game, it.id, v),
      show: () => { sorting.tag = sorting.tag === v ? 0 : v; return false; },
      unequip: () => Items.unequip(game, v),
      buy: () => Items.buy(game, it.id, v),
      reroll: () => Items.reroll(game, it.id, v, roll),
      open: () => Items.openTree(game, it.id, roll),
      repair: () => Items.repair(game, it.id),
      level: () => Items.levelUp(game, it.id),
      ascend: () => Items.ascend(game, it.id, roll),
      give: () => feedTo(v, it.id),
      eat: () => feedTo(it.id, v),
      hunt: () => Items.hunt(game, it.type),
      reforge: () => Items.reforge(game, it.id, roll),
      // Epic and better, or anything with upgrades, needs a second click
      scrap: () => {
        if (sure !== it.id && (it.rarity > 1 || it.rift || Items.kitsWith(game, it.id).length || it.trees.some(t => t.done))) { sure = it.id; return false; }
        return Items.breakDown(game, it.id);
      }
    }[b.dataset.act]();
    if (did) { chosen = Items.find(game, it.id) ? it.id : b.dataset.act === 'give' ? v : null; if (b.dataset.act === 'give' || b.dataset.act === 'eat') sure = null; SOUND.buy(); writeStore(); }
    refresh();
  });
  $('sorting').addEventListener('change', e => { sorting[e.target.dataset.sort] = e.target.value; e.target.blur(); refresh(); $('sorting').querySelector(`[data-sort="${e.target.dataset.sort}"]`)?.focus({ preventScroll: true }); });
  $('detail').addEventListener('change', e => { const n = +e.target.dataset.tagname; if (n) { Items.nameTag(game, n, e.target.value); writeStore(); refresh(); } });
  $('detail').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.tagname) e.target.blur(); });
  // ---------- Challenge runs ----------
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const HOME = globalThis.top === globalThis.self && /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  let asked = Rules.cleanCode((/[#&]run=([^&]+)/.exec(location.hash) || [])[1]), runNote = '';
  const newCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  const result = g => `Riftvale challenge ${g.run.code}: ${g.name || 'I'} reached floor ${g.wave} and beat ${g.kills} mobs in ${clock(g.run.time)}. You get five lives. Beat that!${HOME ? ` ${HOME}#run=${g.run.code}` : ''}`;
  function keepBest() {
    if (game.run.tampered) return;
    const all = readKey(BEST) || {}, code = game.run.code, mine = { code, floor: game.wave, kills: game.kills, time: Math.round(game.run.time) };
    const beats = was => !was || mine.floor > was.floor || mine.floor === was.floor && (mine.kills > was.kills || mine.kills === was.kills && mine.time < was.time);
    if (beats(all.top)) all.top = mine;
    try { localStorage.setItem(BEST, JSON.stringify(all)); } catch {}
  }
  // Swaps the whole game over to another save, with the skill trees that belong to it
  function use(next) { writeStore(); swapTo(next); }
  function swapTo(next) {
    game = next; document.body.classList.toggle('inTeam', !!game.run?.coop); document.body.classList.toggle('inRun', !!game.run); $('teamBtn').textContent = game.run?.coop ? 'Team' : 'Friends'; if (inCoop()) show('bag', false); document.body.classList.toggle('ownGear', game.run?.coop === 'gear'); TreeMaker.install(game.run ? [] : game.custom);
    chosen = null; spoils = null; note1.life = 0; speech = null; bits = []; words = []; scene.clear(); views.clear();
    cam.x = game.player.x - W / 2; cam.y = game.player.y - H / 2;
    maker.fresh(); refresh();
  }
  // One challenge code hides a secret, written on the floor where you start. The words are scrambled so that reading the code doesn't spoil it.
  const SECRET = JSON.parse(atob('WyJXSE9NQURFTUUiLCAiRHJlYW1lZCB1cCBieSIsICJMRVRUVUNFIiwgIk1haW4gY29kZXIiLCAiQ0xBVURFIl0='));
  const secretRun = g => g.run?.code === SECRET[0];
  const newRun = code => {
    const g = Object.assign(Rules.startRun(code), { name: game.name, look: { ...game.look }, seen: { ...game.seen } });
    if (secretRun(g)) g.spawnIn = 14; // Time to read before the mobs come
    return g;
  };
  let secretInk = null;
  function secretLines() {
    return SECRET.slice(1).map((text, i) => {
      const c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true });
      c.width = 190; c.height = 36;
      q.font = `700 ${i % 2 ? 30 : 15}px "Pixelify Sans", monospace`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, 95, 18);
      const px = q.getImageData(0, 0, 190, 36); // Hard edges, so it looks like pixel art
      for (let k = 3; k < px.data.length; k += 4) px.data[k] = px.data[k] > 110 ? 255 : 0;
      q.putImageData(px, 0, 0); q.globalCompositeOperation = 'source-in';
      return q;
    });
  }
  function drawSecret(t) {
    if (!secretRun(game) || game.wave !== 1 || !document.fonts.check('700 30px "Pixelify Sans"')) return;
    secretInk ??= secretLines();
    secretInk.forEach((q, i) => {
      const x = 55, y = [210, 231, 301, 321][i]; // Either side of the starting spot
      q.fillStyle = '#1b1524'; q.fillRect(0, 0, 190, 36); ctx.drawImage(q.canvas, x + 1, y + 1);
      q.fillStyle = `hsl(${(t * (calm ? 12 : 60) + i * 50) % 360} 95% 72%)`; q.fillRect(0, 0, 190, 36); ctx.drawImage(q.canvas, x, y);
    });
  }
  // Anything first seen in a run still counts for the item gallery.
  const mainGame = () => { const main = Rules.create(readStore(), Date.now() >>> 0); Items.addSeen(main.seen, game.seen); return main; };
  function runHtml() {
    const all = readKey(BEST) || {}, saved = readKey(RUN), going = !game.run && saved?.run && !saved.run.over;
    const best = all.top ? `<p>Your best: <b>floor ${all.top.floor}</b>, ${all.top.kills} mobs in ${clock(all.top.time)}, on code ${all.top.code}.</p>` : '';
    if (game.run) return `<p>You’re on <b>floor ${game.wave}</b> of challenge <b>${game.run.code}</b> with ${game.run.lives} ${game.run.lives === 1 ? 'life' : 'lives'} left.${game.run.over ? '' : bornCount()}${game.run.tampered ? ' Admin commands were used, so it won’t count as your best run.' : ''}</p><div class="acts"><button data-run="share">Copy the challenge</button><button data-run="leave">Back to your main game</button>${sure === 'quit' ? '<button data-run="end">Really give up?</button>' : '<button data-run="quit">Give up this run</button>'}</div><p role="status">${runNote}</p>`;
    const h = game.haul?.[0], waiting = h ? `<div id="haul"><h3>Choose one riftborn item to take home</h3><p>You found ${h.items.length === 1 ? 'this' : 'these'} on challenge ${h.code}, which ended on floor ${h.floor}.</p>${haulHtml(h, Items.homeLevel(game))}</div>` : '';
    return `${waiting}<p>Start again with one sword and five lives. Pick two of six rewards after every floor. There’s always a weapon, a piece of armour and an artefact to choose from. The first floors are gentle, and it gets harder all the way down. Mobs drop trial leaves to spend at the stone tree. Your main game stays as it is, but some rewards are <b class="bornText">riftborn</b>, with a power of their own and an extra skill tree. When the run ends, you choose one of yours to take home.</p>${best}
      <div class="acts">${going ? `<button data-run="resume">Carry on with ${Rules.cleanCode(saved.run.code)}, floor ${+saved.wave || 1}</button>` : ''}<input id="runCode" aria-label="Challenge code" placeholder="A friend’s code, or any word" maxlength="12" autocomplete="off" spellcheck="false" value="${asked}"><button data-run="go">${going ? 'Start a new run instead' : 'Start a run'}</button><button data-run="learn">${game.learned?.run ? 'Tutorial' : 'Tutorial, with a riftborn prize'}</button></div><p role="status">${runNote || 'Everyone with the same code gets the same waves and the same rewards.'}</p>`;
  }
  async function share(where) {
    const text = result(game);
    try { await navigator.clipboard.writeText(text); runNote = 'Copied. Send it to a friend.'; } catch { runNote = text; }
    if (where) where.textContent = runNote;
    lastUi = '';
  }
  $('challenge').addEventListener('click', e => {
    const act = e.target.closest('[data-run]')?.dataset.run, home = e.target.closest('[data-home]')?.dataset.home;
    if (home) { if (running) pause(); takeHome(0, home); return; }
    if (!act) return;
    if (running) pause();
    runNote = '';
    if (act === 'share') { share(); return; }
    if (act === 'learn') { learn('run'); return; }
    if (act === 'quit') { sure = 'quit'; refresh(); return; }
    if (act === 'end') { if (game.run.over) return; sure = null; game.run.over = true; game.run.lives = 0; game.events.push({ type: 'runOver' }); handleEvents(); return; }
    if (act === 'leave') { use(mainGame()); pause(); return; }
    if (act === 'go') { const code = $('runCode').value || newCode(); asked = ''; stowOld(); use(newRun(code)); if (!secretRun(game)) banner(`Challenge ${game.run.code}`, 'Five lives. Good luck'); start(); return; }
    if (act === 'resume') { const save = Rules.readSave(readKey(RUN)); if (save?.run) { use(Rules.create(save, Date.now() >>> 0)); start(); } }
  });
  $('challenge').addEventListener('input', e => { asked = Rules.cleanCode(e.target.value); });
  $('challenge').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'runCode') $('challenge').querySelector('[data-run="go"]').click(); });

  // A moment passes before a choice counts, so nobody picks one by swinging wildly.
  let shownAt = 0;
  const tooSoon = () => performance.now() - shownAt < 600;
  function faceUrl(id) {
    const who = GUESTS[DATA.events[id].face];
    return icons[`face${id}`] ||= (who.look ? Art.hero('down', 0, false, { ...DATA.look, ...who.look }) : Art.badge({ lantern: 'burning', banner: 'might', idol: 'barrier' }[DATA.events[id].face])).toDataURL();
  }
  function visitorHtml() {
    const v = DATA.events[game.event.id], done = game.event.result, look = o => o.item ? iconUrl(o.item) : Art.badge(o.badge).toDataURL();
    const top = `<img class="face" src="${faceUrl(game.event.id)}" alt=""><h2>${v.name}</h2>`;
    if (done) return `${top}<div class="outcome" style="--r:${done.item ? tint(done.item) : 'var(--edge)'}">${done.item ? `<img src="${iconUrl(done.item)}" alt="">` : ''}<p>${done.text}</p></div><div class="acts"><button data-leave="1">Carry on</button></div>`;
    return `${top}<p class="tell">${v.text}</p><p class="ask">${v.ask}.</p><div class="picks many">${Events.options(game).map((o, i) => `<button data-pick="${i}" style="--r:${o.item ? tint(o.item) : o.tint || '#a9e36b'}" ${o.can ? '' : 'disabled'}>${i < 9 ? `<kbd>${i + 1}</kbd>` : ''}<img src="${look(o)}" alt=""><b>${o.name}</b><span>${o.text}.</span>${o.cost ? `<em>${leavesText(o.cost)}, and you have ${Items.purse(game)}</em>` : ''}</button>`).join('')}</div><div class="acts"><button data-leave="1">No, thank you</button></div>`;
  }
  const safe = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // The last screen of a co-op dungeon
  function teamEnd() {
    const r = game.run, got = coop.kept, end = coop.end, it = end?.got;
    const found = got && (got.items.length || got.lost) ? `<p>You ${r.won ? 'also ' : ''}brought home ${got.items.length} ${got.items.length === 1 ? 'item' : 'items'}${got.lost ? `. Your bag was full, so ${got.lost} more became leaves` : ''}.</p>` : '';
    if (r.won && end && !it) {
      const cost = Trial.rerollCost(end.times), main = Rules.create(readStore(), 1), has = t => main.items.some(i => i.type === t);
      return `<h2>You did it together. Choose one</h2><div class="picks five">${end.offers.map((o, i) => { const own = Items.signature(o), k = Items.type(o), set = DATA.sets[k.set]; return `<button data-prize="${i}" style="--r:${tint(o)}"><kbd>${i + 1}</kbd><img src="${iconUrl(o)}" alt=""><b>${Items.label(o)}</b><em>${set.name} ${k.cls}, level ${o.level}${has(o.type) ? ', and you have one' : ''}</em><span>${own ? `${own.name}: ${own.text}` : k.text}.</span></button>`; }).join('')}</div>
        <div class="acts"><button data-again="1" ${end.trial < cost ? 'disabled' : ''}>Show me five others for ${leavesText(cost)}</button></div><p>You have ${leavesText(end.trial)} left. They crumble when you leave.</p>`;
    }
    return `<h2>${r.won ? 'You did it together' : `The team fell on floor ${game.wave}`}</h2><p>${friends().map(m => `<b>${safe(m.name)}</b> beat ${m.kills}`).join(', ')}${r.won ? `, in ${clock(r.time)}` : ''}.</p>
      ${r.won && it ? `<div class="outcome" style="--r:${tint(it)}"><img src="${iconUrl(it)}" alt=""><b>${Items.label(it)}</b><p>Level ${it.level}${it.floors ? `, with ${Math.round(Items.shine(it.floors) * 100)}% higher stats for finishing ${it.floors} floors` : ''}. ${Items.type(it).text}</p></div>` : r.won ? '<p>Fetching your rewards…</p>' : `<p>Finish floor ${r.floors} to choose a reward each.</p>`}${found}<div class="acts"><button data-team="again">Back to the room</button><button data-team="quit">Leave the team</button></div>`;
  }
  function showChoices() {
    const r = game.run, box = $('choices'), was = box.hidden;
    const picking = r?.coop === 'rogue' ? friends().filter(m => m.run.choose) : [];
    const gifts = game.lesson && !(game.lesson.rest > 0) && Lessons.now(game)?.title === 'Choose your prize' && !game.lesson.prize, tip = game.lesson && Lessons.now(game)?.tip;
    box.hidden = !(gifts || game.event || r && (r.choose || r.over || picking.length));
    if (box.hidden) return;
    if (was) shownAt = performance.now();
    if (gifts) { box.innerHTML = `<h2>Choose your prize</h2><p class="ask">${tip}</p><div class="picks">${game.lesson.offers.map((it, i) => `<button data-gift="${i}" style="--r:${tint(it)}"><kbd>${i + 1}</kbd><img src="${iconUrl(it)}" alt=""><b>${Items.label(it)}</b><em>${DATA.sets[Items.type(it).set].name} set, level ${it.level}</em><span>${Items.type(it).text}</span></button>`).join('')}</div>${(away.learned || {}).team ? '<p class="soft">You’ve had your prize already, so this is only for practice.</p>' : ''}`; return; }
    if (game.event) { box.innerHTML = visitorHtml(); if (was) box.scrollTop = 0; return; }
    if (r.coop && r.over) { box.innerHTML = teamEnd(); return; }
    if (r.coop && !r.choose) { box.innerHTML = `<h2>Ready for floor ${game.wave}</h2><p>Waiting for ${picking.map(m => safe(m.name)).join(' and ')} to pick.</p>`; return; }
    if (r.over) {
      const loot = spoils?.got ? broughtHtml(spoils.got) : spoils ? `<h3>Choose one riftborn item to take home</h3>${haulHtml(spoils.h, spoils.level)}` : '';
      box.innerHTML = `<h2>The run ends on floor ${game.wave}</h2><p>${game.kills} mobs beaten in ${clock(r.time)}, on challenge <b>${r.code}</b>.${r.tampered ? ' Admin commands were used, so it doesn’t count as a best run.' : ''}</p>${loot}${spoils?.h ? '<p class="soft">You can also decide later, in your main game.</p>' : ''}<div class="acts"><button data-end="share">Copy the challenge</button><button data-end="again">Try ${r.code} again</button><button data-end="new">New run</button><button data-end="leave">Main game</button></div><p role="status" id="endNote"></p>`;
      return;
    }
    const next = Items.stage(game.wave, game);
    box.innerHTML = `<h2>Floor ${game.wave - 1} cleared. Pick ${r.got ? 'one more' : Items.picksLeft(game) > 1 ? 'two' : 'one'}</h2>${tip ? `<p class="ask">${tip}</p>` : ''}<div class="picks six">${Items.offers(game).map((o, i) => {
      const had = r.taken?.includes(i); if (had) return `<button class="had" disabled style="--r:${o.item ? tint(o.item) : '#a9e36b'}"><kbd>✓</kbd><img src="${o.item ? iconUrl(o.item) : badgeUrl(DATA.run.perks[o.perk].badge)}" alt=""><b>${o.item ? Items.label(o.item) : DATA.run.perks[o.perk].name}</b><span>It’s yours</span></button>`;
      if (o.perk) return `<button data-pick="${i}" style="--r:#a9e36b"><kbd>${i + 1}</kbd><img src="${Art.badge(DATA.run.perks[o.perk].badge).toDataURL()}" alt=""><b>${DATA.run.perks[o.perk].name}</b><span>${o.perk === 'leaves' && r.coop ? `${DATA.trial.windfall} trial leaves to spend in this dungeon` : DATA.run.perks[o.perk].text}</span></button>`;
      const k = Items.type(o.item), own = Items.signature(o.item);
      return `<button data-pick="${i}" class="${o.item.rift ? 'rifty' : ''}" style="--r:${tint(o.item)}"><kbd>${i + 1}</kbd><img src="${iconUrl(o.item)}" alt=""><b>${Items.label(o.item)}</b><em>Level ${o.item.level}, ${o.item.trees.map(t => DATA.trees[t.id].name).join(', ')}</em>${o.item.rift ? bornHtml(o.item) : `<span>${own ? `${own.name}: ${own.text}` : k.text}</span>`}</button>`;
    }).join('')}</div>${tip ? '' : `<div class="acts"><button data-others="1" ${Items.purse(game) < Items.othersCost(game) ? 'disabled' : ''}>Show me six others for ${leavesText(Items.othersCost(game))}</button>${r.coop ? '' : '<button data-stone="1">Visit the stone tree</button>'}</div><p>You have ${leavesText(Items.purse(game))}. Next: ${next.boss ? DATA.bosses[next.boss].name : DATA.areas[next.area].name}.${r.coop ? '' : bornCount()}</p>`}`;
  }
  // ---------- Bringing a riftborn item home ----------
  const bornCount = () => { const n = Items.finds(game).length; return n ? ` You have <b class="bornText">${n} riftborn ${n === 1 ? 'item' : 'items'}</b>, and one can come home when the run ends.` : ' Look out for <b class="bornText">riftborn</b> rewards: when the run ends, you can take one home.'; };
  // Changes the main game, whether or not it's the one being played. Its homemade trees are put away again afterwards.
  function atHome(change) {
    if (!game.run && !game.yard) { const out = change(game); writeStore(); return out; }
    const main = mainGame(), out = change(main);
    try { localStorage.setItem(KEY, JSON.stringify(Rules.toSave(main))); } catch {}
    TreeMaker.install([]);
    return out;
  }
  // The finds of a run that has just ended, and the one that was chosen
  let spoils = null;
  // One run to choose from, the newest when a run has just ended and the oldest in the main game
  function haulHtml(h, level) {
    return `<div class="picks haul">${h.items.map((it, i) => `<button data-home="${i}" class="rifty" style="--r:${tint(it)}"><img src="${iconUrl(it)}" alt=""><b>${Items.label(it)}</b><em>${DATA.rarities[it.rarity].name}, ${it.trees.map(t => `${DATA.trees[t.id].name}${t.done ? ` ${t.done}` : ''}`).join(', ')}</em>${bornHtml(it)}</button>`).join('')}</div>
      <div class="acts"><button data-home="none">${sure === 'none' ? 'Really leave them all?' : `Take ${Items.leftBehind(h)} leaves instead`}</button></div><p>It comes home at level ${level}, like the gear you use there, and keeps everything it has learned.</p>`;
  }
  const broughtHtml = got => got === true ? '<p>You left them behind and took the leaves.</p>' : `<div class="outcome rifty" style="--r:${tint(got)}"><img src="${iconUrl(got)}" alt=""><p><b>${Items.label(got)}</b> is in your main game now, at level ${got.level}.</p></div>`;
  function takeHome(at, v) {
    if (v === 'none' && sure !== 'none') { sure = 'none'; lastUi = ''; refresh(); return; }
    const got = atHome(main => { const it = Items.bringHome(main, at, v === 'none' ? null : +v); if (it) Items.study(main); return it; });
    sure = null; if (!got) return;
    (v === 'none' ? SOUND.buy : SOUND.triumph)({});
    if (spoils) spoils = { got };
    else { runNote = got === true ? 'You took the leaves.' : `${Items.label(got)} is in your bag.`; if (got !== true) chosen = got.id; }
    shownAt = performance.now(); lastUi = ''; refresh();
  }
  // Starting a new run while another is waiting ends that one, so what it found is kept too.
  function stowOld() { const raw = readKey(RUN), old = raw?.run && !raw.run.over && peek(raw); if (old?.run) atHome(main => Items.stow(main, old)); }
  function endRun() {
    const at = atHome(main => Items.stow(main, game) ? { at: main.haul.length - 1, h: main.haul.at(-1), level: Items.homeLevel(main) } : null);
    spoils = at;
  }
  function takePrize(n) { if (tooSoon() || !coop.pickPrize(n)) return; SOUND.pactWon(); shownAt = performance.now(); lastUi = ''; refresh(); }
  function choose(n) {
    if (coop.end && !coop.end.got) { takePrize(n); return; }
    if (tooSoon()) return;
    if (game.lesson?.offers && !$('choices').hidden) { if (!game.lesson.offers[n]) return; game.lesson.prize = game.lesson.offers[n]; SOUND.buy(); lastUi = ''; refresh(); return; }
    if (game.event) {
      if (Events.pick(game, n)) { SOUND.buy(); writeStore(); refresh(); $('choices').querySelector('[data-leave]')?.focus(); }
      return;
    }
    const rifty = game.run?.choose && Items.offers(game)[n]?.item?.rift;
    if (!Items.choose(game, n)) return;
    (rifty ? SOUND.rift : SOUND.buy)(); writeStore(); lastUi = '';
    if (game.run?.choose) { shownAt = performance.now() - 250; refresh(); return; }
    refresh(); start();
  }
  $('choices').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.stone) { openTrial(); return; }
    if (b.dataset.gift) { choose(+b.dataset.gift); return; }
    if (b.dataset.prize) { takePrize(+b.dataset.prize); return; }
    if (b.dataset.again) { if (!tooSoon() && coop.rerollPrizes()) { shownAt = performance.now(); SOUND.slot({}); lastUi = ''; refresh(); } return; }
    if (b.dataset.others) { if (!tooSoon() && Items.others(game)) { shownAt = performance.now(); SOUND.slot({}); writeStore(); lastUi = ''; refresh(); } return; }
    if (b.dataset.team) { if (tooSoon()) return; coop[b.dataset.team](); return; }
    if (b.dataset.leave) { if (tooSoon()) return; Events.leave(game); writeStore(); refresh(); start(); return; }
    if (b.dataset.pick) { choose(+b.dataset.pick); return; }
    if (b.dataset.home) { if (!tooSoon()) takeHome(spoils.at, b.dataset.home); return; }
    const code = game.run.code, act = b.dataset.end;
    if (!act) return;
    if (act === 'share') { share($('endNote')); return; }
    if (act === 'leave') { use(mainGame()); pause(); return; }
    use(newRun(act === 'again' ? code : newCode())); start();
  });

  function openGear() {
    if (running) pause();
    chosen = null; refresh(); show('bag');
  }

  // ---------- Your looks ----------
  let lastLook = '';
  // A portrait: the head for hair and faces, the whole figure for armour
  function stand(look, armour) {
    const c = Object.assign(document.createElement('canvas'), armour ? { width: 40, height: 44 } : { width: 22, height: 23 });
    c.getContext('2d').drawImage(Art.hero('down', 0, false, look, armour || {}), armour ? 0 : -9, armour ? 0 : -12);
    return c.toDataURL();
  }
  function drawLooks() {
    const now = JSON.stringify([game.look, Items.wearing(game).map(it => [it.id, it.rarity])]);
    if (now === lastLook) return;
    lastLook = now;
    const was = document.activeElement?.closest('#lookList') ? { ...document.activeElement.dataset } : null;
    $('lookList').innerHTML = Object.entries(DATA.looks).map(([k, l]) => `<div role="group" aria-label="${l.name}"><h3>${l.name} <small>${l.options.find(o => o.id === game.look[k]).name}</small></h3><div class="options">${l.options.map(o => {
      const on = game.look[k] === o.id, face = ['hair', 'face', 'armour'].includes(k);
      return `<button data-look="${k}" data-v="${o.id}" class="${on ? 'on' : ''} ${face ? 'pose' : 'dab'}" aria-pressed="${on}" aria-label="${o.name}" title="${o.name}" ${o.col ? `style="background:${o.col}"` : ''}>${face ? `<img src="${stand({ ...game.look, armour: 'shown', [k]: o.id }, k === 'armour' ? dressed() : null)}" alt="">` : ''}</button>`;
    }).join('')}</div></div>`).join('');
    if (was) [...$('lookList').querySelectorAll(`[data-look="${was.look}"]`)].find(b => b.dataset.v === was.v)?.focus({ preventScroll: true });
  }
  // The figure turns round slowly and walks on the spot.
  function drawMirror(t) {
    const pen = $('mirror').getContext('2d'), turn = calm ? 0 : Math.floor(t / 1.4) % 4, step = calm ? 0 : { at: 'run', n: Math.floor(t * 9) % 8 };
    pen.clearRect(0, 0, 40, 46);
    pen.fillStyle = '#10282b66'; pen.beginPath(); pen.ellipse(20, 41, 9, 3, 0, 0, 7); pen.fill();
    pen.drawImage(Art.hero(['down', 'side', 'up', 'side'][turn], step, turn === 3, game.look, dressed()), 0, 0);
  }
  // Your username floats under your feet and goes on your challenge results.
  function setName(text) {
    game.name = Rules.cleanName(text).trim();
    if (game.run) { const main = readKey(KEY); if (main) try { localStorage.setItem(KEY, JSON.stringify({ ...main, name: game.name })); } catch {} }
    writeStore();
  }
  const names = [...document.querySelectorAll('.myName')];
  const showName = () => names.forEach(n => { if (n !== document.activeElement) n.value = game.name || ''; });
  names.forEach(n => {
    n.addEventListener('input', () => { const tidy = Rules.cleanName(n.value); if (tidy !== n.value) n.value = tidy; setName(tidy); showName(); });
    n.addEventListener('focus', () => running && pause());
    n.addEventListener('keydown', e => { if (e.key === 'Enter') { n.blur(); if (n.closest('#cover')) start(); } });
  });
  function setLook(look) {
    game.look = { ...game.look, ...look };
    // Your looks are yours in every game, so a change made during a run reaches the main save too.
    if (game.run) { const main = readKey(KEY); if (main) try { localStorage.setItem(KEY, JSON.stringify({ ...main, look: game.look })); } catch {} }
    writeStore(); refresh();
  }
  $('looks').addEventListener('pointerdown', () => running && pause());
  $('looks').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.look) setLook({ [b.dataset.look]: b.dataset.v });
    else if (b.id === 'shuffle') setLook(Object.fromEntries(Object.entries(DATA.looks).filter(([k]) => k !== 'armour').map(([k, l]) => [k, l.options[Math.floor(Math.random() * l.options.length)].id])));
    else setLook(DATA.look);
  });
  $('lookBtn').addEventListener('click', () => { if (running) pause(); show('looks'); });

  // ---------- Mob gallery ----------
  let shown = { kind: 'kilnback', tier: 0 }, lastGallery = '';
  const CROWN = DATA.tiers.length; // The gallery's extra column, for monarchs
  const mobUrl = (kind, big) => icons[`mob${kind}${big}`] ||= (kind === 'twin' ? Art.shadowOf(DATA.look, {}, 'down', 0, false, false, '', big * 1.25) : kind === 'kilnback' ? Art.tortoise(0.4, 1, 0, 'dry', false, big) : Art.creature(kind, false, {}, 'dry', big)).toDataURL();
  const beatenCount = (kind, tier) => tier === CROWN ? game.beaten[kind].monarchs : game.beaten[kind].tiers[tier];
  // Older saves didn't count kills by species, so anything from an earlier wave counts as met.
  const met = (kind, tier) => beatenCount(kind, tier) > 0 || (tier === 0 && Object.entries(DATA.areas).some(([id, a]) => a.mobs[kind] && a.mobs[kind].from < game.progress[id].best));
  const homes = kind => Object.values(DATA.areas).filter(a => a.mobs[kind]);
  const COMMON = Object.keys(DATA.mobs).filter(k => !DATA.mobs[k].boss && !DATA.mobs[k].prop);
  const percent = n => n > 0 && n < 0.01 ? 'under 1%' : `${Math.round(n * 100)}%`;
  const barRow = (name, share, col) => `<li><span>${name}</span><i><u style="width:${share * 100}%;background:${col}"></u></i><b>${percent(share)}</b></li>`;

  function entryHtml({ kind, tier }) {
    const k = DATA.mobs[kind], crown = tier === CROWN, m = DATA.monarch, w = DATA.waves, home = homes(kind)[0], here = DATA.areas[game.area].mobs[kind], level = here ? Math.max(Items.mobLevel(game), DATA.areas[game.area].level + here.from - 1) : home.level + home.mobs[kind].from - 1, rank = DATA.tiers[crown ? m.minTier : tier];
    const name = crown ? `${k.name} Monarch` : `${DATA.rarities[tier].name} ${k.name}`, col = crown ? '#ff9fd0' : DATA.rarities[tier].colour;
    const hp = Math.round((crown ? m.hp(k.hp) * rank.monarchHp : k.hp * rank.hp) * w.health(level)), dmg = Math.round(k.damage * rank.damage * (crown ? m.damage : 1) * w.damage(level));
    const facts = [['Health', hp + (crown ? '+' : '')], ['Damage', dmg + (crown ? '+' : '')], ['XP', Math.round(k.xp * rank.xp * (crown ? m.xp : 1)) + (crown ? '+' : '')],
      ['Leaves', rank.leaves + (crown ? m.leaves : 0) + (crown ? '+' : '')], ['Beaten', beatenCount(kind, tier)]];
    const odds = crown ? m.chance(level) : Rules.tierOdds(level)[tier];
    const total = rank.drops.reduce((a, b) => a + b), gear = Object.values(k.gear).reduce((a, b) => a + b);
    const where = `Lives in ${homes(kind).map(a => a.name.replace('The ', 'the ')).join(' and ')}. ` + (crown ? (odds ? `At level ${level}, ${(odds * 100).toFixed(1)}% of mobs are monarchs.` : `Monarchs start appearing at level ${m.from}.`)
      : `At level ${level}, ${odds ? percent(odds) : 'none'} of the mobs are ${DATA.rarities[tier].name.toLowerCase()}.`);
    const moves = k.moves.map(q => `<li class="${level >= q.level ? '' : 'later'}"><em>Lv ${q.level}</em><span><b>${q.name}</b> ${q.text}</span></li>`).join('');
    return `<div class="mobTop" style="--r:${col}"><img src="${mobUrl(kind, 1)}" alt="" class="${met(kind, tier) ? '' : 'unmet'}"><div><h3>${name}</h3><p class="soft">${where}</p></div></div>
      <dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <p><b>Habit</b> ${k.guide.does}.</p><p><b>Resists</b> ${k.guide.resists}.</p><p><b>Weak to</b> ${k.guide.weak}.</p>
      <h4>Moves it learns</h4><ul id="moves">${moves}</ul>
      ${crown ? `<p><b>Traits</b> One of: ${Object.values(m.traits).map(t => `${t.name} (${t.text})`).join(', ')}.</p>` : ''}
      <div class="drops"><div><h4>${crown ? 'Always drops an item of its own tier' : `${percent(rank.chance)} chance to drop an item`}</h4>
        <ul>${crown ? Rules.tierOdds(level).reduce((a, n, t) => { a[Math.max(m.minTier, t)] += n; return a; }, [0, 0, 0, 0, 0]).map((n, t) => n ? barRow(DATA.rarities[t].name, n, DATA.rarities[t].colour) : '').join('')
          : rank.drops.map((n, t) => n ? barRow(DATA.rarities[t].name, n / total, DATA.rarities[t].colour) : '').join('')}</ul></div>
      <div><h4>Which item</h4><ul>${Object.entries(k.gear).map(([t, n]) => barRow(DATA.types[t].name[0].toUpperCase() + DATA.types[t].name.slice(1), n / gear, '#5fa08e')).join('')}</ul>
        ${k.hammerTree ? `<p class="soft">Its warhammers always have the ${DATA.trees[k.hammerTree].name} tree.</p>` : ''}</div></div>`;
  }

  function drawGallery() {
    const now = JSON.stringify([game.beaten, game.area, game.wave, game.progress, shown]);
    if (now === lastGallery) return;
    lastGallery = now;
    const focus = document.activeElement?.closest('#mobGrid') ? { ...document.activeElement.dataset } : null;
    const cols = [...DATA.rarities.map(r => [r.name, r.colour]), ['Monarch', '#ff9fd0']];
    $('mobGrid').innerHTML = cols.map(([n, c]) => `<span style="color:${c}">${n}</span>`).join('') + COMMON.map(kind => cols.map(([name, col], tier) => {
      const n = beatenCount(kind, tier), on = shown.kind === kind && shown.tier === tier;
      return `<button data-kind="${kind}" data-tier="${tier}" class="${on ? 'on' : ''}" aria-pressed="${on}" style="--r:${col}" aria-label="${tier === CROWN ? `${DATA.mobs[kind].name} Monarch` : `${name} ${DATA.mobs[kind].name}`}, ${n} beaten"><img src="${mobUrl(kind, 1)}" alt="" class="${met(kind, tier) ? '' : 'unmet'}">${n ? `<small>${n}</small>` : ''}</button>`;
    }).join('')).join('');
    const all = COMMON.length * cols.length, got = COMMON.reduce((a, k) => a + cols.filter((_, t) => beatenCount(k, t) > 0).length, 0);
    $('mobCount').textContent = `${got} of ${all} beaten. Dark ones are still out there`;
    $('mobEntry').innerHTML = entryHtml(shown);
    if (focus) $('mobGrid').querySelector(`[data-kind="${focus.kind}"][data-tier="${focus.tier}"]`)?.focus({ preventScroll: true });
  }
  $('mobGrid').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (running) pause();
    shown = { kind: b.dataset.kind, tier: +b.dataset.tier };
    drawGallery();
  });
  function openGallery() {
    if (running) pause();
    drawGallery();
    show('mobs');
  }

  // ---------- Item gallery ----------
  const SHELVES = [['Weapons', 'weapon'], ['Companions', 'pet'], ['Artefacts', 'artefact'], ['Armour', 'armour']];
  const GROUP = typeId => Object.keys(DATA.types).filter(t => DATA.types[t].cls === typeId);
  let leafed = 'sword', lastAlmanac = '';
  const owned = t => game.found.includes(t) || Object.keys(game.seen).some(k => k.startsWith(`${t}:`));
  const powersOf = t => { if (DATA.types[t].aura) return ['*']; if (DATA.forms[t]) return ['*', ...DATA.forms[t]]; const own = DATA.types[t].trees.slice(0, DATA.types[t].lead).filter(id => DATA.powers[id]); return own.length ? own : ['*']; };
  const knownTrees = t => DATA.types[t].trees.filter(id => game.seen[`${t}:${id}`]), knownPowers = t => powersOf(t).filter(id => game.seen[`${t}!${id}`]);
  const plainIcon = t => iconUrl({ type: t, rarity: 0, trees: [] });
  const ethereal = (t, power) => Items.sample(0, t, 20, null, power);
  const oneIn = n => +n.toFixed(1);

  function factsOf(t) {
    const k = DATA.types[t], even = Items.sample(0, t, 20), out = [];
    if (k.cls === 'weapon') {
      const pace = k.beat ? 1 / k.beat.at : k.combo.length / k.combo.reduce((n, c) => n + k.swing + c.rest, 0);
      out.push(['Damage', [...new Set(k.combo.map(c => oneIn(k.base * c.dmg)))].join(' then ')], ['Attacks a second', oneIn(pace)], ['Stamina', k.stamina], [k.ammo ? 'Range' : 'Reach', k.reach], ['Through armour', `${Math.round(Math.min(1, k.front) * 100)}%`]);
      if (k.boom) out.push(['Explosion', k.boom.power]);
      if (k.ammo) out.push([k.unit, k.ammo], ['Reload', `${k.reload} s${k.clip ? ' for all' : ' each'}`]);
    } else if (k.cls === 'armour') out.push(['Worn on the', DATA.parts[k.part].toLowerCase()], ['Protection', `${stops(Items.guards(game, even))} as a level 20 epic`], ['Uses a slot', 'No']);
    else {
      if (k.power || k.base) out.push(['Damage', k.power || k.base]);
      out.push(['Mana', oneIn(Rules.castCost(even))], ['Recharge', `${oneIn(Rules.castWait(game, even))} s`]);
      if (k.targets) out.push(['Targets', k.targets]);
      if (k.range) out.push(['Range', k.range]);
      if (k.time) out.push(['Lasts', `${k.time} s`]);
      if (k.speed) out.push(['Speed', k.speed]);
    }
    return out;
  }
  // Says which outfit a piece is part of, and that wearing all of it is only for looks.
  function outfitOf(t) {
    const o = DATA.outfits[DATA.types[t].outfit], rest = o?.pieces.filter(p => p !== t).map(p => DATA.types[p].name);
    return o ? `<p><b>${o.name} outfit</b> The other pieces are the ${rest.slice(0, -1).join(', ')} and ${rest.at(-1)}. Wearing all four gives no extra bonus, so mix them as you like.</p>` : '';
  }
  function pageHtml(t) {
    const k = DATA.types[t], name = cap(k.name), drops = Object.entries(DATA.mobs).filter(([, m]) => m.gear[t]).map(([id, m]) => [COMMON.includes(id) && !met(id, 0) ? 'something you haven’t met' : m.name, m.gear[t] / Object.values(m.gear).reduce((a, b) => a + b)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const from = [...new Set(drops.map(d => d[0]))].sort((a, b) => /^some/.test(a) - /^some/.test(b)), where = k.only ? '<p><b>Only comes out of caches</b> from the leaf shop, always as an ethereal. Nothing drops it.</p>' : k.aura ? '<p><b>Won</b> by finishing a dungeon with friends, where you choose one of five rewards. Ethereal ones also turn up in solo roguelites.</p>' : `<p><b>Dropped most by</b> ${from.length > 1 ? `${from.slice(0, -1).join(', ')} and ${from.at(-1)}` : from[0]}. Leaf caches can hold one too.</p>`;
    const chase = Items.huntable(t) && !game.run ? `<div class="acts"><button data-hunt="${t}" aria-pressed="${game.hunt === t}">${game.hunt === t ? 'Stop hunting this' : 'Hunt this'}</button><span>${game.hunt === t ? 'It turns up twice as often from mobs that carry it, and from caches.' : `Makes it turn up twice as often, from mobs that carry it and from caches.${game.hunt ? ' You can only hunt one thing at a time.' : ''}`}</span></div>` : '';
    if (!owned(t)) return `<div class="mobTop"><img src="${plainIcon(t)}" alt="" class="unmet"><div><h3>Not found yet</h3><p class="soft">Find one to fill in this page.</p></div></div>${where}${chase}`;
    const level = Items.held(away || game).level, trees = knownTrees(t), powers = knownPowers(t), all = powersOf(t);
    return `<div class="mobTop"><img src="${plainIcon(t)}" alt=""><div><h3>${name}</h3><p class="soft">${DATA.tales.items[t]}</p></div></div>
      <p>${k.text}.</p>${k.swap ? `<p><b>After a swap</b> ${k.swap}.</p>` : ''}
      <dl>${factsOf(t).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${outfitOf(t)}
      <div class="acts"><button data-try="${t}">Try it in the training yard</button></div>${chase}
      <h4>Tiers at level ${level}</h4><table><thead><tr><th>Tier</th><th>Gear score</th><th>Open tree slots</th><th>Quirks</th></tr></thead><tbody>${DATA.rarities.map((r, i) => k.only && i !== k.only ? '' : `<tr><td style="color:${r.colour}">${r.name}</td><td>${Items.score({ level, rarity: i })}</td><td>${r.trees}</td><td>${r.quirks || 'None'}${i === 4 ? ', plus a power' : ''}</td></tr>`).join('')}</tbody></table>
      <p><b>Possible quirks</b> ${k.quirks.map(q => `${DATA.quirks[q].name} (${DATA.quirks[q].text.toLowerCase()})`).join(', ')}.</p>${where}${k.aura ? `<h4>${DATA.aura.branches[t].about} branch</h4><div class="aura ${k.set}"><p>${DATA.sets[k.set].text}. Each step opens when you use that many ${DATA.sets[k.set].name} items at once.</p><ul>${stepsHtml(DATA.aura.branches[t], Items.inUse(game, game.items.find(o => o.type === t && Items.inUse(game, o.id))?.id) ? Items.auraStep(game, k.set) : 0, at => at)}</ul></div>` : ''}
      <h4>Ethereal powers <small>${powers.length} of ${all.length} found</small></h4>
      <ul class="powers">${all.map(id => {
        const it = ethereal(t, id), p = Items.powerOf(it);
        return powers.includes(id) ? `<li><img src="${iconUrl(it)}" alt=""><span><b>${Items.label(it)}</b> <i>${p.name}.</i> ${p.text}.</span><button data-try="${t}" data-power="${id}">Try</button></li>` : `<li class="hid"><img src="${iconUrl(it)}" alt="" class="unmet"><span>Own one to see what it does</span></li>`;
      }).join('')}</ul>
      <h4>Skill trees <small>${trees.length} of ${k.trees.length} found</small></h4>
      <ul class="powers">${k.trees.map(id => {
        const tree = DATA.trees[id];
        return trees.includes(id) ? `<li><img src="${symbolUrl(id)}" alt=""><details data-tree="${id}" ${unfolded.has(t + id) ? 'open' : ''}><summary><b>${tree.name}</b> ${tree.element}</summary><ol>${tree.ups.map((u, n) => `<li class="${n === tree.ups.length - 1 ? 'last' : ''}">${n < game.seen[`${t}:${id}`] ? `<b>${u.name}</b> ${u.text}` : 'Unlock the one before to read it'}</li>`).join('')}</ol></details><button data-try="${t}" data-tree="${id}">Try</button></li>` : `<li class="hid"><img src="${symbolUrl(id)}" alt=""><span>${['Earth', 'Aura'].includes(tree.element) ? 'An' : 'A'} ${tree.element} tree you haven’t found</span></li>`;
      }).join('')}</ul>`;
  }
  const unfolded = new Set(); // Trees left open while reading
  function drawAlmanac() {
    if (game.yard) return;
    const now = JSON.stringify([game.found, game.seen, leafed, Items.held(game).level, game.custom.length, game.kills, game.hunt]);
    if (now === lastAlmanac) return;
    lastAlmanac = now;
    const focus = document.activeElement?.closest('#shelves') && document.activeElement.dataset.type;
    const shelf = types => `<div>${types.map(t => {
      const own = owned(t), n = knownTrees(t).length + knownPowers(t).length, most = DATA.types[t].trees.length + powersOf(t).length;
      return `<button data-type="${t}" class="${leafed === t ? 'on' : ''} ${game.hunt === t ? 'hunted' : ''}" aria-pressed="${leafed === t}" aria-label="${game.hunt === t ? 'Hunting. ' : ''}${own ? `${cap(DATA.types[t].name)}, ${n} of ${most} secrets found` : 'Not found yet'}"><img src="${plainIcon(t)}" alt="" class="${own ? '' : 'unmet'}">${own ? `<small>${n === most ? '★' : `${n}/${most}`}</small>` : ''}</button>`;
    }).join('')}</div>`;
    // Armour stands outfit by outfit, then set by set.
    const racks = [...Object.values(DATA.outfits).map(o => [o.name, o.pieces]), ...Object.entries(DATA.sets).map(([id, set]) => [`${set.name} set`, GROUP('armour').filter(t => DATA.types[t].set === id)])];
    $('shelves').innerHTML = SHELVES.map(([name, cls]) => `<h3>${name}</h3>${cls === 'armour' ? racks.map(([rack, pieces]) => `<h4>${rack}</h4>${shelf(pieces)}`).join('') : shelf(GROUP(cls))}`).join('');
    const types = Object.keys(DATA.types);
    $('itemCount').textContent = `${types.filter(owned).length} of ${types.length} kinds found, with ${types.reduce((n, t) => n + knownPowers(t).length, 0)} of ${types.reduce((n, t) => n + powersOf(t).length, 0)} ethereal powers${game.hunt ? `. Hunting: ${owned(game.hunt) ? DATA.types[game.hunt].name : 'something new'}` : ''}`;
    $('itemPage').innerHTML = pageHtml(leafed);
    if (focus) $('shelves').querySelector(`[data-type="${focus}"]`)?.focus({ preventScroll: true });
  }
  $('shelves').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (running) pause();
    leafed = b.dataset.type; drawAlmanac();
    if (innerWidth <= 800) $('itemPage').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  });
  $('itemPage').addEventListener('toggle', e => { const id = leafed + e.target.dataset.tree; if (e.target.open) unfolded.add(id); else unfolded.delete(id); }, true);
  $('itemPage').addEventListener('click', e => { const h = e.target.closest('[data-hunt]'); if (h && Items.hunt(game, h.dataset.hunt)) { SOUND.buy(); writeStore(); lastUi = ''; refresh(); drawAlmanac(); $('itemPage').querySelector('[data-hunt]')?.focus({ preventScroll: true }); }
    const b = e.target.closest('[data-try]'); if (b) enterYard({ type: b.dataset.try, tree: b.dataset.tree, power: b.dataset.power }); });
  function openAlmanac() {
    if (running) pause();
    drawAlmanac();
    show('items');
  }
  $('itemBtn').addEventListener('click', openAlmanac);

  // ---------- Training yard ----------
  // Your own game waits, untouched, while you're in here.
  let away = null, trying = null, hits = [], best = 0;
  function enterYard(what) {
    const home = away || game, spar = away && what.type === trying.type ? game.yard.spar : null;
    const yard = Rules.openYard({ ...what, level: Items.held(home).level, look: { ...home.look }, name: home.name, custom: home.run ? [] : home.custom });
    if (spar !== null) yard.yard.spar = spar;
    trying = what; hits = []; best = 0;
    use(yard); away = home;
    document.body.classList.add('inYard');
    drawYard(); start();
    $('stage').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }
  function leaveYard() {
    const home = away, lesson = !!game.lesson;
    document.body.classList.remove('inYard'); $('coach').hidden = true;
    use(home); away = null; lastUi = lastHud = lastAlmanac = '';
    pause(); refresh(); drawAlmanac();
    (lesson ? $('stage') : $('almanac')).scrollIntoView({ block: lesson ? 'nearest' : 'start' });
  }
  function drawYard() {
    if (game.lesson) { $('yard').innerHTML = ''; return; }
    if (!away || !trying) return;
    const { type, tree, power } = trying, k = DATA.types[type], it = game.items.at(-1), seen = away.seen;
    const choice = (id, label, list, value, name) => `<label>${label}<select data-yard="${id}"><option value="">None</option>${list.map(v => `<option value="${v}" ${v === value ? 'selected' : ''}>${name(v)}</option>`).join('')}</select></label>`;
    const how = k.cls === 'weapon' ? k.text : k.cls === 'armour' ? 'You’re wearing it. Let the dummies throw straw at you to see it work' : `Press 2 to use it, or tap its slot. ${k.text}`;
    $('yard').innerHTML = `<img src="${iconUrl(it)}" alt=""><div><h2>${Items.label(it)}</h2><p>${how}.</p>${Items.signature(it) ? `<p><b>${Items.signature(it).name}</b> ${Items.signature(it).text}.</p>` : ''}
      <p id="meter" role="status">Hit something to measure it</p>
      <div class="acts">${choice('tree', 'Skill tree, fully grown', DATA.types[type].trees.filter(id => seen[`${type}:${id}`]), tree, id => DATA.trees[id].name)}${choice('power', 'Ethereal power', powersOf(type).filter(id => seen[`${type}!${id}`]), power, id => Items.label(ethereal(type, id)))}
      <button data-yard="spar" aria-pressed="${game.yard.spar}">Dummies throw straw: ${game.yard.spar ? 'on' : 'off'}</button><button data-yard="leave">Back to the gallery</button></div></div>`;
  }
  $('yard').addEventListener('click', e => {
    const act = e.target.closest('button')?.dataset.yard;
    if (act === 'leave') leaveYard();
    if (act === 'spar') { game.yard.spar = !game.yard.spar; drawYard(); start(); }
  });
  $('yard').addEventListener('change', e => enterYard({ ...trying, [e.target.dataset.yard]: e.target.value || undefined }));
  // ---------- Tutorial ----------
  const slim = matchMedia('(max-width:640px) and (orientation:portrait)');
  const placeCoach = () => slim.matches ? $('stage').after($('coach')) : $('cover').before($('coach'));
  slim.addEventListener('change', placeCoach); placeCoach();
  function learn(course = 'basics') {
    const home = away || game;
    if (home.run || coop.playing) { banner('Finish your run first', 'The tutorials start from your main game'); note1.life = 4; return; }
    for (const d of document.querySelectorAll('dialog[open]')) d.close();
    const g = course === 'basics' ? Lessons.begin({ ...home.look }) : Lessons[course]({ ...home.look }, home);
    trying = null; hits = [];
    use(g); away = home;
    document.body.classList.add('inYard');
    drawYard(); drawCoach(); start();
  }
  function drawCoach(cheer) {
    const s = Lessons.now(game), l = game.lesson, touch = matchMedia('(pointer:coarse)').matches;
    $('coach').hidden = !s;
    if (!s) return;
    $('coach').className = cheer ? 'cheer' : '';
    $('coach').innerHTML = `<div class="row"><b>${s.title}</b><span>${l.at + 1} of ${Lessons.steps(game).length}</span></div><p>${s.text(touch)}</p>
      <div class="row"><u class="pips" role="img" aria-label="${l.got} of ${s.need} done">${Array.from({ length: s.need }, (_, i) => `<s class="${i < l.got ? 'on' : ''}"></s>`).join('')}</u>${s.button && !cheer ? `<button data-coach="${s.act || 'unlock'}" class="go">${s.button}</button>` : ''}<button data-coach="leave">Leave</button></div>`;
  }
  $('coach').addEventListener('click', e => {
    const act = e.target.closest('button')?.dataset.coach;
    if (act === 'leave') leaveYard();
    if (act === 'unlock') buyNext();
    if (act === 'tree') openTrial();
    if (act === 'finish') { game.lesson.ready = true; if (!running) start(); }
  });
  function teach(dt) {
    const what = Lessons.step(game, game.events, dt);
    if (what === 'more') { SOUND.click(); drawCoach(); }
    if (what === 'done') { SOUND.tip(); drawCoach(true); }
    if (what === 'next') { drawCoach(); lastUi = ''; refresh(); }
    if (what === 'end') graduate();
  }
  // The first time through ends with a rare item. After that, it's just practice.
  function graduate() {
    const { course, prize } = game.lesson, found = course === 'run' ? Items.finds(game).at(-1) || game.lesson.found : prize;
    leaveYard();
    if (course === 'run' || course === 'team') {
      const again = game.learned?.[course], what = course === 'run' ? 'solo roguelites' : 'dungeons with friends';
      if (again || !found) { banner('Still got it', again ? 'You already have your prize from the first time' : `You’re ready for ${what}`); return; }
      const it = Items.gift(game, found);
      game.learned = { ...game.learned, [course]: true }; writeStore(); lastUi = ''; refresh();
      showChest(it);
      return;
    }
    if (game.taught) { banner('Still got it', 'You already have your gift from the first time'); return start(); }
    const types = Object.keys(DATA.types), it = Items.make(game.nextItem++, types[Math.floor(Math.random() * types.length)], 1, Items.dropLevel(game, roll), roll);
    if (!Items.take(game, it)) game.items.push(it);
    game.taught = true; $('learn').hidden = true; writeStore(); refresh();
    showChest(it);
  }
  $('learnBtn').addEventListener('click', () => learn());
  for (const b of document.querySelectorAll('[data-learn]')) b.addEventListener('click', () => learn(b.dataset.learn));

  // ---------- Settings ----------
  let awaited = null; // The place that is listening for a key, as an action and a number
  const setMuted = off => { Settings.muted = off; if (!off) wakeSound(); drawSound(); };
  function drawSound() {
    $('loud').value = Settings.volume; $('loud').style.setProperty('--at', `${Settings.volume}%`);
    $('loudNow').textContent = Settings.muted ? 'Off' : `${Settings.volume}%`;
    $('loud').setAttribute('aria-valuetext', $('loudNow').textContent);
    $('quiet').textContent = Settings.muted ? 'Turn sound on' : 'Turn sound off';
  }
  function drawKeys() {
    const groups = [...new Set(Object.values(Settings.ACTIONS).map(a => a.group))];
    $('keyList').innerHTML = groups.map(group => `<section><h3>${group}</h3>${Object.entries(Settings.ACTIONS).filter(([, a]) => a.group === group).map(([id, a]) => `<div><span>${a.name}</span>${Settings.keysOf(id).map((code, i) => {
      const on = awaited?.id === id && awaited.place === i, name = code ? esc(Settings.label(code)) : '';
      return `<button data-bind="${id}" data-place="${i}" class="${on ? 'on' : code ? '' : 'none'}" aria-label="${a.name}, ${i ? 'second' : 'first'} key: ${on ? 'press a key now' : name || 'none'}">${on ? 'Press a key' : name || '+'}</button>`;
    }).join('')}</div>`).join('')}</section>`).join('');
    $('keyReset').disabled = !Settings.changed();
  }
  const keySay = text => { $('keyNote').textContent = text; };
  const KEYHELP = 'Pick a box, then press the key you want. Delete empties a box.';
  // Everything on the page that names a key
  function nameKeys() {
    const s = Settings, one = (id, text) => s.has(id) ? `${s.show(id)} ${text}` : '', list = all => all.filter(Boolean), join = all => all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : all[0] || '';
    const slots = [1, 2, 3, 4, 5, 6, 7].map(n => s.first(`slot${n}`) && `<kbd>${esc(s.first(`slot${n}`))}</kbd>`).filter(Boolean), menus = join(list([one('upgrade', 'to buy an upgrade'), one('bag', 'for your bag'), one('perks', 'for your perks'), one('mobs', 'for the mob gallery'), one('items', 'for the item gallery'), one('trial', 'for trial leaves with friends'), one('pause', 'to pause'), one('mute', 'to turn the sound off')]));
    $('controls').innerHTML = `${join(list([s.walk(0), s.walk(1)])) || 'Nothing is set'} to move. Click${s.has('attack') ? `, or ${s.show('attack')},` : ''} to attack, or hold for weaker attacks. Right-click${s.has('dodge') ? `, or ${s.show('dodge')},` : ''} to dodge. ${slots.join(' ')} ${slots.length ? 'to use a slot' : 'Click a slot to use it'}: weapons come to hand, artefacts and pets go off at once. The scroll wheel${s.has('swap') ? ` or ${s.show('swap')}` : ''} swaps weapon.${menus ? ` Then there’s ${menus}.` : ''}`;
    $('perksBtn').innerHTML = `Perks ${s.show('perks').split(' or ')[0]}`;
    $('trialBtn').innerHTML = `Trial leaves ${s.show('trial').split(' or ')[0]}`;
    lastUi = lastHud = '';
    if (game.lesson) drawCoach();
  }
  function openSettings() {
    if (running) pause();
    letGo(); awaited = null; keySay(KEYHELP); drawSound(); drawKeys();
    $('keyBox').open = !matchMedia('(pointer:coarse)').matches; // Without a keyboard the list is only in the way
    if (!$('settings').open) $('settings').showModal();
    $('settingsList').scrollTop = 0;
  }
  function listen(what) {
    awaited = what; drawKeys();
    if (what) keySay(`Press the new key for “${Settings.ACTIONS[what.id].name}”. Escape keeps the old one, and Delete leaves it empty.`);
  }
  const boxOf = ({ id, place }) => $('keyList').querySelector(`[data-bind="${id}"][data-place="${place}"]`);
  // Listens before anything else does, so the key being chosen doesn't also do its old job.
  addEventListener('keydown', e => {
    if (!awaited) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    const at = awaited, { id, place } = at, name = Settings.ACTIONS[id].name, empty = e.code === 'Delete' || e.code === 'Backspace';
    if (e.code === 'Escape') { listen(null); keySay(KEYHELP); boxOf(at).focus(); return; }
    const also = Settings.bind(id, place, empty ? '' : e.code);
    if (also === false) { keySay(`That key is needed for something else. Try another for “${name}”.`); return; }
    listen(null); nameKeys(); boxOf(at).focus();
    const rest = also && Settings.keysOf(also).filter(Boolean).map(Settings.label).join(' or ');
    keySay(empty ? `That box for “${name}” is empty now.` : `${Settings.label(Settings.clean(e.code))} is now “${name}”.${also ? ` “${Settings.ACTIONS[also].name}” had it, and ${rest ? `now uses ${rest}` : 'has no key any more'}.` : ''}`);
  }, true);
  $('keyList').addEventListener('click', e => { const b = e.target.closest('[data-bind]'); if (!b) return; const what = { id: b.dataset.bind, place: +b.dataset.place }; listen(what); boxOf(what).focus(); });
  $('settings').addEventListener('pointerdown', e => { if (awaited && !e.target.closest('[data-bind]')) { listen(null); keySay(KEYHELP); } });
  $('settings').addEventListener('cancel', e => { if (awaited) e.preventDefault(); });
  $('settings').addEventListener('close', () => { awaited = null; });
  $('settings').addEventListener('click', e => { if (e.target === $('settings') || e.target.closest('[data-shut]')) $('settings').close(); });
  $('keyReset').addEventListener('click', () => { Settings.reset(); awaited = null; drawKeys(); nameKeys(); keySay('Every key is back to how it started.'); });
  let chimed = 0;
  $('loud').addEventListener('input', () => {
    Settings.volume = +$('loud').value; Settings.muted = false; wakeSound(); drawSound();
    if (performance.now() - chimed > 130) { chimed = performance.now(); SOUND.click(); }
  });
  $('quiet').addEventListener('click', () => { setMuted(!Settings.muted); SOUND.click(); });
  for (const id of ['setBtn', 'coverSet', 'infoSet']) $(id).addEventListener('click', openSettings);
  nameKeys();
  $('learn').addEventListener('click', () => learn());
  // Damage over the last four seconds, or since the first hit if that was sooner
  function measure() {
    if (!hits.length) return;
    const now = game.time, all = hits.filter(h => now - h.at < 4), span = Math.max(1, Math.min(4, now - all[0]?.at || 0)), rate = Math.round(all.reduce((n, h) => n + h.dmg, 0) / span);
    best = Math.max(best, rate);
    hits = all.length ? all : [];
    const text = all.length ? `Last hit ${all.at(-1).dmg}. ${rate} damage a second, best ${best}` : `Best: ${best} damage a second`;
    if ($('meter') && $('meter').textContent !== text) $('meter').textContent = text;
  }

  // ---------- Symbol guide ----------
  const GUIDE = [
    ['stunned', 'Stunned', 'can’t act'], ['soaked', 'Soaked', 'lightning hits harder, and it puts fire out'], ['chilled', 'Chilled', 'moves slowly'], ['tangled', 'Tangled', 'held back by moss or roots'],
    ['burning', 'Burning', 'loses health every second until it burns out. Water puts it out, and so does dodging a few times'], ['poisoned', 'Poisoned', 'loses health'], ['withered', 'Withered', 'takes 25% more damage'], ['broken', 'Armour broken', 'safe to hit from the front'],
    ['snuffed', 'Snuffed', 'a Lantern Imp that can’t throw embers'], ['warded', 'Warded', 'shielded by a monarch'], ['still', 'Frozen still', 'waits until you move'],
    ['charge', 'Charging up', 'storing your lightning'], ['arrow', 'Holding arrows', 'about to throw them back'], ['mana', 'Holding mana', 'beat it to get it back'],
    ['might', 'Might', 'you hit harder'], ['haste', 'Haste', 'you move faster'], ['air', 'Flying', 'out of reach of swings until you bring it down'], ['unarmoured', 'Armour open', 'a boss that takes extra damage'], ['linked', 'Bound together', 'shares the pain of everyone else who is bound'], ['veil', 'Veiled', 'enemies lose track of you'], ['focus', 'Focus', 'builds as you keep hitting'], ['fused', 'Marked by a star', 'about to burst, hurting everything nearby'], ['barrier', 'Barrier', 'absorbs damage until it breaks or fades'], ['shell', 'Cragheart', 'your next hit taken does nothing'], ['guard', 'Guard', 'you take less damage'], ['swap', 'Swap bonus', 'your next attack is special'],
    ...Object.entries(DATA.monarch.traits).map(([id, q]) => [`trait_${id}`, q.name, `monarch: ${q.text}`])
  ];
  $('guide').innerHTML = GUIDE.map(([id, name, text]) => `<li><img src="${Art.badge(id).toDataURL()}" alt=""><span><b>${name}</b> ${text}</span></li>`).join('');

  $('bagBtn').addEventListener('click', openGear);
  $('mapBtn').addEventListener('click', () => { if (running) pause(); show('map'); });
  $('bookBtn').addEventListener('click', openAlmanac);
  $('mobBtn').addEventListener('click', openGallery);

  // What happens to a friend: you see it, but it doesn't shake your screen or tell you things that are only theirs.
  const THEIRS = new Set(['tired', 'empty', 'noMana', 'noTarget', 'pickup', 'full', 'worn', 'slot', 'leaf', 'lastLeaf', 'loot', 'swap', 'buy', 'opened', 'draw', 'returned']), QUIET = new Set([...THEIRS, 'swing', 'shoot', 'dash', 'note', 'hit', 'cast', 'primed', 'eat', 'hurt', 'clang', 'puff', 'sizzle', 'venom', 'damage', 'crit', 'bounce', 'aurora']);
  function aside(e) {
    if (THEIRS.has(e.type)) return;
    const was = shake;
    EFFECT[e.type]?.(e);
    if (['hit', 'hurt', 'crit', 'quake', 'boom', 'lightning', 'ray', 'nova', 'hurl', 'execute'].includes(e.type)) shake = was;
    if (!QUIET.has(e.type)) SOUND[e.type]?.(e);
  }
  function handleEvents(dt = 0) {
    let save = false;
    if (game.lesson) { teach(dt); if (!game.lesson) return; }
    for (const e of game.events) {
      if (e.who !== undefined && e.who !== game.seat) { aside(e); continue; }
      if (game.yard && e.type === 'damage') hits.push({ at: game.time, dmg: e.dmg });
      EFFECT[e.type]?.(e);
      SOUND[e.type]?.(e);
      if (['kill', 'leaf', 'pickup', 'swap', 'clear', 'respawn', 'eat', 'slot', 'travel', 'felled', 'floor', 'death', 'runOver', 'guest', 'event', 'pactWon', 'pactLost', 'omen', 'lastLeaf'].includes(e.type)) save = true;
      if (e.type === 'runOver' && !game.run.coop) { running = false; keepBest(); endRun(); shownAt = performance.now(); }
      if ((e.type === 'floor' || e.type === 'event') && game.run?.coop) { keys.clear(); holding.clear(); dropStick(); }
      else if (e.type === 'floor' || e.type === 'event') { running = false; $('cover').hidden = true; keys.clear(); holding.clear(); }
    }
    game.events.length = 0;
    if (opened) { banner(`${DATA.areas[opened].name} is open`, `${Settings.has('pause') ? `Press ${Settings.first('pause')}` : 'Pause'}, then pick it under the game`); show('map', false); note1.life = 5; opened = null; }
    if (save) writeStore();
  }

  // ---------- The title screen ----------
  // It's up until the first time you play. After that the cover only says Paused.
  let titled = true;
  const title = TitleScene($('title'), { calm, hero: () => Art.hero('up', 0, false, game.look, dressed()) });
  const leaveTitle = () => { titled = false; $('stage').classList.remove('titled'); };
  $('withFriends').addEventListener('click', () => $('teamBtn').click());
  $('coverText').textContent = game.kills ? `${DATA.areas[game.area].name}, wave ${game.wave}` : 'Fight your way down, and find out where they’re all coming from';
  function start() {
    if (titled) leaveTitle();
    if (coop.playing) { running = true; chosen = null; $('cover').hidden = true; $('stage').scrollIntoView({ block: 'nearest' }); wakeSound(); refresh(); return; }
    if (game.event || game.run?.choose || game.run?.over) { $('cover').hidden = true; refresh(); return; }
    running = true;
    chosen = null;
    $('stage').scrollIntoView({ block: 'nearest' });
    $('cover').hidden = true;
    wakeSound();
    $('play').blur();
  }
  const letGo = () => { keys.clear(); holding.clear(); dropStick(); attack = dash = false; casting = null; };
  function pause() {
    letGo();
    if (coop.playing) return; // The others are still fighting
    running = false;
    $('coverTitle').textContent = 'Paused';
    $('coverText').textContent = game.yard ? 'Nothing in here counts. Your own game is waiting where you left it.' : game.run ? `Challenge ${game.run.code}, floor ${game.wave}, ${game.run.lives} ${game.run.lives === 1 ? 'life' : 'lives'} left. ${game.kills} mobs beaten.` : game.arena ? `${DATA.bosses[game.arena].name}. Hit the boulders into him, and stand behind one when the floor shakes.` : `${DATA.areas[game.area].name}, wave ${game.wave}. Best here: ${game.progress[game.area].best}. ${game.kills} creatures defeated.`;
    $('play').textContent = 'Carry on';
    $('learn').hidden = !newcomer(); $('naming').hidden = !!game.name || !!game.yard; showName();
    $('cover').hidden = !!(game.event || game.run?.choose || game.run?.over);
    writeStore(); drawKeep();
  }
  const newcomer = () => !game.run && !game.yard && !game.taught && game.kills < 30;
  $('learn').hidden = !newcomer(); $('naming').hidden = !!game.name || !!game.yard; showName();
  $('play').addEventListener('click', start);

  const note = text => { $('saveNote').textContent = text; };
  // ---------- Save files ----------
  // One file holds everything: the main game, a challenge run and the best score. A save code is the same thing as text.
  const UNDO = 'pixelrifts-undo', KEYS = { main: KEY, run: RUN, best: BEST };
  const put = (key, value) => { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key); };
  const pack = () => ({ riftvale: 1, saved: new Date().toISOString(), main: game.run ? readKey(KEY) : Rules.toSave(game), run: game.run ? Rules.toSave(game) : readKey(RUN), best: readKey(BEST) });
  // Reading a save puts its homemade trees in place, so the player's own have to go back afterwards.
  const peek = raw => { try { return Rules.readSave(raw); } catch { return null; } finally { TreeMaker.install(game.run ? [] : game.custom); } };
  const whole = v => Number.isFinite(+v) ? Math.max(0, Math.floor(+v)) : 0;
  const cleanBest = raw => raw?.top ? { top: { code: Rules.cleanCode(raw.top.code), floor: whole(raw.top.floor), kills: whole(raw.top.kills), time: whole(raw.top.time) } } : null;
  const toCode = data => btoa(Array.from(new TextEncoder().encode(JSON.stringify(data)), b => String.fromCharCode(b)).join(''));
  function fromCode(text) {
    const raw = atob(text.replace(/\s/g, ''));
    try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(raw, c => c.charCodeAt(0)))); } catch { return JSON.parse(raw); } // Older codes were plain text
  }
  // Takes the text of a save file or a save code. Older codes hold only one game, so whatever they leave out stays as it is.
  function unpack(text) {
    let data;
    try { data = text.trim().startsWith('{') ? JSON.parse(text) : fromCode(text); } catch { return null; }
    if (!data || typeof data !== 'object') return null;
    if (data.riftvale > 1) return { newer: true };
    const now = pack(), next = data.riftvale ? data : data.run ? { ...now, run: data } : { ...now, main: data };
    const main = next.main && peek(next.main), run = next.run && peek(next.run);
    if (next.main && !main || !main && !run?.run) return null;
    return { saved: data.riftvale ? Date.parse(data.saved) : NaN, main, raw: { main: next.main, run: run?.run ? next.run : null, best: cleanBest(next.best) } };
  }
  const describe = (main, run) => {
    const best = main && Object.values(main.progress).reduce((n, p) => Math.max(n, p.best), 1);
    return (main ? `${DATA.areas[main.area].name}, wave ${main.wave}. Best wave ${best}, ${main.kills.toLocaleString('en-GB')} mobs beaten, ${main.items.length} ${main.items.length === 1 ? 'item' : 'items'} and ${main.leaves.toLocaleString('en-GB')} leaves.` : 'A new game.')
      + (run && !run.over ? ` Also floor ${run.wave} of challenge ${run.code}.` : '');
  };
  const runOf = raw => { const s = raw && peek(raw); return s?.run ? { ...s.run, wave: s.wave } : null; };
  function bring(raw) {
    const main = peek(raw.main), run = raw.run && peek(raw.run);
    put(KEYS.run, run?.run ? raw.run : null); put(KEYS.best, cleanBest(raw.best));
    if (main) Rules.readSave(raw.main); // Its own trees have to be in place while the game is built
    else TreeMaker.install([]);
    swapTo(Rules.create(main, Date.now() >>> 0));
    writeStore();
  }
  const keepUndo = () => { try { put(UNDO, pack()); return true; } catch { return false; } };
  function drawKeep() {
    if (game.yard) return;
    let works = true;
    try { localStorage.setItem('pixelrifts-test', '1'); localStorage.removeItem('pixelrifts-test'); } catch { works = false; }
    const now = pack();
    $('keepNow').innerHTML = `<b>This device:</b> ${describe(now.main && peek(now.main), runOf(now.run))}${works ? '' : ' <b>This browser isn’t keeping saves, so download a file before you close the page.</b>'}`;
    $('undo').hidden = !readKey(UNDO);
  }
  $('moreBtn').addEventListener('click', () => { if (running) pause(); drawKeep(); show('more'); });
  show(asked ? 'map' : 'bag', false); // A friend's challenge link opens on the challenge
  $('saveFile').addEventListener('click', async () => {
    if (running) pause();
    const d = new Date(), two = n => String(n).padStart(2, '0');
    const file = new File([JSON.stringify(pack())], `riftvale-save-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`, { type: 'application/json' });
    // On a tablet or phone the share sheet is the surest way to a file: it can go to Files, AirDrop or a message.
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); note('Save file ready. Open it here on any device to carry on.'); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    note(`Look for ${file.name} in your downloads.`);
  });
  let waiting = null;
  function offer(text, what) {
    if (running) pause();
    const next = unpack(text);
    if (!next) return note(`That ${what} isn’t a Riftvale save, so nothing has changed.${what === 'code' ? ' Check that you copied all of it.' : ''}`);
    if (next.newer) return note('That save comes from a newer version of the game. Reload the page and try again.');
    waiting = next.raw;
    const now = pack(), when = Number.isFinite(next.saved) ? ` from ${new Date(next.saved).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}` : '';
    $('swap').innerHTML = `<h2>Open this save?</h2><dl><div><dt>The save you’re opening${when}</dt><dd>${describe(next.main, runOf(next.raw.run))}</dd></div><div><dt>On this device now</dt><dd>${describe(now.main && peek(now.main), runOf(now.run))}</dd></div></dl><p>It replaces what’s on this device. You can undo that afterwards.</p><div class="acts"><button data-swap="yes">Open it</button><button data-swap="no" autofocus>Keep what I have</button></div>`;
    $('swap').showModal();
  }
  $('swap').addEventListener('click', e => {
    const b = e.target.closest('[data-swap]');
    if (!b) return;
    $('swap').close();
    if (b.dataset.swap === 'no') return note('Nothing has changed.');
    if (!keepUndo()) return note('This browser has no room for saves, so nothing has changed.');
    bring(waiting); $('code').value = ''; drawKeep(); note('Save opened. Press Play to carry on.');
  });
  $('openFile').addEventListener('click', () => $('pickFile').click());
  $('pickFile').addEventListener('change', async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let text = '';
    if (file.size < 3e6) try { text = await file.text(); } catch {}
    offer(text, 'file');
  });
  $('copy').addEventListener('click', async () => {
    const code = toCode(pack());
    try { await navigator.clipboard.writeText(code); note('Copied. Paste it somewhere safe.'); }
    catch { $('code').value = code; $('code').select(); note('Copy the code from the box.'); }
  });
  $('load').addEventListener('click', () => offer($('code').value, 'code'));
  $('undo').addEventListener('click', () => {
    const was = readKey(UNDO);
    if (!was || !keepUndo()) return;
    bring(was); drawKeep(); note('Undone. Press Undo again to switch back.');
  });
  $('reset').addEventListener('click', () => {
    if (!resetArmed) { resetArmed = true; $('reset').textContent = 'Erase progress?'; setTimeout(() => { resetArmed = false; $('reset').textContent = 'Start again'; }, 4000); return; }
    resetArmed = false; $('reset').textContent = 'Start again';
    const kept = keepUndo();
    TreeMaker.install([]);
    swapTo(Rules.create(null, Date.now() >>> 0));
    writeStore(); drawKeep(); note(kept ? 'Progress erased. Press Undo if you change your mind.' : 'Progress erased.');
  });
  drawKeep();

  // ---------- Friends ----------
  const coop = CoopRoom({
    $, iconUrl, now: () => game, use: g => swapTo(g), start, press: letGo,
    banner: (a, b) => { banner(a, b); note1.life = 3.5; }, sound: id => SOUND[id]?.({}),
    // The clock while the leader's tab is hidden, and nothing to do when it isn't
    moved: dt => { if (dt) { coop.frame(dt, readInput, stride(dt)); handleEvents(dt); } },
    stop: () => { running = false; $('choices').hidden = true; swapTo(Rules.create(readStore(), Date.now() >>> 0)); pause(); },
    learn: () => learn('team'), learned: () => !!game.learned?.team, mainSave: () => game.run || game.yard ? readKey(KEY) || Rules.toSave(Rules.create(null, 1)) : Rules.toSave(game),
    myName: () => game.name || '',
    bankInto(haul) {
      const main = Rules.create(readStore(), Date.now() >>> 0), got = Party.bank(main, haul);
      Items.study(main); lastUi = '';
      try { localStorage.setItem(KEY, JSON.stringify(Rules.toSave(main))); } catch {}
      return got;
    }
  });
  // A reward from last time that nobody got to choose
  { const late = coop.rescue(); if (late) { swapTo(Rules.create(readStore(), Date.now() >>> 0)); banner(Items.label(late), 'The page closed before you chose a reward, so here’s the best one'); note1.life = 6; } }
  $('teamBtn').addEventListener('click', () => { if (running) pause(); if (game.run && !coop.playing) use(mainGame()); coop.open(); });

  // ---------- Loop ----------
  // A device that can't keep up takes steps twice as long, which halves the work and looks the same at that speed.
  let pace = 1 / 60;
  const STEP = 1 / 120, stride = dt => { pace += (dt - pace) * 0.05; return pace > 1 / 45 ? STEP * 2 : STEP; };
  let last = 0, owed = 0, named = game.name;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (coop.playing) { coop.frame(dt, readInput, stride(dt)); handleEvents(dt); }
    else if (running) {
      const step = stride(dt);
      owed += dt;
      while (owed >= step) { Rules.step(game, game.lesson ? Lessons.inputs(game, readInput()) : readInput(), step); owed -= step; }
      handleEvents(dt);
      if (game.yard && !game.lesson) measure();
    }
    if (game.name !== named) { named = game.name; admin.check(); }
    if (titled && (running || coop.playing || game.yard)) leaveTitle();
    if (titled) title(now / 1000); else draw(now / 1000, running ? dt : 0.001);
    refresh(true);
    if ($('trial').open) drawGrove(now / 1000);
    if (!running && !game.yard && !coop.playing) { drawGallery(); drawAlmanac(); drawMirror(now / 1000); drawGrove(now / 1000); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const admin = AdminPanel({ get game() { return game; }, show, load(save) { game = Rules.create(save, Date.now() >>> 0); TreeMaker.install(game.custom); chosen = null; maker.fresh(); }, save: writeStore, pause: () => running && pause(), events: handleEvents, rename: name => { setName(name); showName(); $('naming').hidden = true; } });
}
