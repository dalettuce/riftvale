// Admin commands, for the owner and whoever they pick. Loads before main.js, which hands AdminPanel what it needs.
globalThis.Admin = (() => {
  const RARITY = DATA.rarities.map(r => r.id), HELP = [
    ['give dagger ethereal 40', 'Any item, with an optional rarity, level and amount (x3). Add "riftborn" for a riftborn one'],
    ['kit ethereal 40', 'One of every item'],
    ['kit angelic 40', 'A whole Aura, Angelic or Demonic set'],
    ['max', 'Unlock every upgrade on everything equipped, and repair it'],
    ['level 40', 'Set the level of everything equipped'],
    ['wave 25', 'Jump to a wave in this area'],
    ['next', 'Skip to the next wave'],
    ['area choir', `Go to ${Object.keys(DATA.areas).join(', ')}`],
    ['boss dragon', `Fight a boss: odrun, pyraxis, colossus, malakar, yggdrasil or chronarch`],
    ['unlock', 'Open every area and all 7 slots'],
    ['spawn magpie epic x2', 'Add mobs. Put "monarch" on the end for a monarch'],
    ['kill', 'Beat every mob on screen'],
    ['god', 'No damage, and endless mana and stamina. Type it again to stop'],
    ['heal', 'Full health, mana and stamina, and every cooldown ready'],
    ['leaves 500', 'Add leaves'],
    ['xp 2000', 'Add XP to everything equipped'],
    ['event smith', `Meet a visitor: ${Object.keys(DATA.events).join(', ')}`],
    ['clear', 'Empty the bag, apart from items you keep safe'],
    ['undo', 'Go back to your save from before you used admin commands']
  ];

  // Finds the one name that a word belongs to, so "basket" or "quick" is enough.
  const match = (word, names) => names.find(([id, name]) => id === word || name === word)?.[0] ?? names.find(([id, name]) => id.startsWith(word) || name.split(' ').some(w => w.startsWith(word)))?.[0];
  const TYPES = Object.entries(DATA.types).map(([id, k]) => [id, k.name.toLowerCase()]);
  const MOBS = Object.entries(DATA.mobs).filter(([, k]) => !k.boss && !k.prop).map(([id, k]) => [id, k.name.toLowerCase()]);
  const AREAS = Object.entries(DATA.areas).map(([id, a]) => [id, a.name.toLowerCase()]);
  const EVENTS = Object.entries(DATA.events).map(([id, e]) => [id, e.name.toLowerCase()]);
  const { equipped } = Items;

  // Sorts the words after a command into a level, an amount, a rarity and whatever is left.
  function read(words) {
    const out = { rest: [], count: 1 };
    for (const w of words) {
      const r = RARITY.findIndex(id => id === w);
      if (/^x\d+$/.test(w)) out.count = Math.min(20, Math.max(1, +w.slice(1)));
      else if (/^\d+$/.test(w)) out.number = +w;
      else if (r >= 0) out.rarity = r;
      else if (w === 'monarch') out.monarch = true;
      else if (w === 'riftborn') out.rift = true;
      else out.rest.push(w);
    }
    return out;
  }
  const levelFor = (g, n) => Math.min(DATA.peakLevel, Math.max(1, n ?? 9 + Math.floor(Items.mobLevel(g) * 0.9)));

  function give(g, type, rarity, level, count, rift) {
    let made = 0;
    for (let i = 0; i < count; i++) {
      const it = Items.make(g.nextItem++, type, rarity, level, () => Rules.random(g));
      if (rift && !DATA.types[type].aura && !DATA.types[type].only) Items.imbue(it, () => Rules.random(g));
      if (Items.take(g, it)) made++;
    }
    return made;
  }
  function jump(g, wave) {
    Rules.clearField(g, 1);
    g.arena = null; g.won = false;
    if (g.run) { g.wave = Math.min(999, Math.max(1, wave)); g.area = Items.stage(g.wave).area; g.run.choose = false; Items.openSlots(g); return `Floor ${g.wave} of this run.`; }
    g.wave = Math.min(999, Math.max(1, wave));
    const here = g.progress[g.area];
    here.wave = g.wave; here.best = Math.max(here.best, g.wave);
    Items.openSlots(g);
    return `Wave ${g.wave} in ${DATA.areas[g.area].name}, with level ${Items.mobLevel(g)} mobs.`;
  }

  const DO = {
    help: () => HELP.map(([c, t]) => `${c}: ${t}`).join('\n'),
    give(g, o) {
      const type = o.rest[0] && match(o.rest[0], TYPES);
      if (!type) return `Which item? ${TYPES.map(t => t[1]).join(', ')}.`;
      const rarity = o.rarity ?? 0, level = levelFor(g, o.number), n = give(g, type, rarity, level, o.count, o.rift);
      return n ? `Added ${n} ${DATA.rarities[rarity].id}${o.rift ? ' riftborn' : ''} ${DATA.types[type].name}, level ${level}.${n < o.count ? ' Your bag is full.' : ''}` : 'Your bag is full.';
    },
    kit(g, o) {
      // A whole set by name: kit angelic
      const set = Object.keys(DATA.sets).find(s => o.rest.includes(s)), rarity = o.rarity ?? 4, level = levelFor(g, o.number), wanted = TYPES.filter(([id]) => !set || DATA.types[id].set === set), n = wanted.reduce((a, [id]) => a + give(g, id, rarity, level, 1), 0);
      return `Added ${n} ${DATA.rarities[rarity].id} items, level ${level}.${n < wanted.length ? ' Your bag is full.' : ''}`;
    },
    max(g) {
      for (const it of equipped(g)) { it.wear = 0; for (let t; (t = Items.nextTree(it));) t.done = DATA.costs.length; }
      return 'Every upgrade on your equipped items is unlocked.';
    },
    level(g, o) {
      if (!o.number) return 'Which level? For example: level 40';
      const level = levelFor(g, o.number);
      for (const it of equipped(g)) Items.setLevel(it, level);
      return `Everything equipped is now level ${level}.`;
    },
    wave: (g, o) => o.number ? jump(g, o.number) : 'Which wave? For example: wave 25',
    next: g => jump(g, g.wave + 1),
    boss(g, o) {
      if (g.run) return 'In a run, use wave 6 to reach the boss.';
      const id = { dragon: 'pyraxis', titan: 'colossus', mage: 'malakar', tree: 'blight', clock: 'chronarch' }[o.rest[0]] || Object.keys(DATA.bosses).find(k => o.rest.some(w => DATA.bosses[k].name.toLowerCase().includes(w))) || 'odrun', n = DATA.bosses[id].needs, p = g.progress[n.area];
      p.best = Math.max(p.best, n.wave);
      return Rules.fight(g, id) ? `${DATA.bosses[id].name} is waiting.` : 'You are already there.';
    },
    area(g, o) {
      if (g.run) return 'Runs choose their own areas. Use wave to skip ahead.';
      const area = o.rest[0] && match(o.rest[0], AREAS);
      if (!area) return `Which area? ${AREAS.map(a => a[0]).join(', ')}.`;
      if (area === g.area && !g.arena) return 'You are already there.';
      for (let a = area; DATA.areas[a].needs; a = DATA.areas[a].needs.area) { const p = g.progress[DATA.areas[a].needs.area]; p.best = Math.max(p.best, DATA.areas[a].needs.wave); }
      Rules.travel(g, area);
      Items.openSlots(g);
      return `Welcome to ${DATA.areas[area].name}.`;
    },
    unlock(g) {
      for (const a in g.progress) g.progress[a].best = Math.max(g.progress[a].best, 10);
      Items.openSlots(g);
      return `Every area is open and you have ${g.slots.length} slots.`;
    },
    spawn(g, o) {
      const kind = o.rest[0] && match(o.rest[0], MOBS);
      if (!kind) return `Which mob? ${MOBS.map(m => m[1]).join(', ')}.`;
      const tier = Math.max(o.monarch ? DATA.monarch.minTier : 0, o.rarity ?? 0);
      for (let i = 0; i < o.count; i++) Rules.spawn(g, { kind, tier, monarch: o.monarch });
      g.queue ||= [];
      return `${o.count} ${DATA.rarities[tier].id} ${DATA.mobs[kind].name}${o.monarch ? ' Monarch' : ''} at the rift.`;
    },
    kill(g) {
      const all = g.enemies.filter(e => e.hp > 0);
      for (const e of all) Rules.defeat(g, e);
      return `Beat ${all.length}.`;
    },
    god(g) { g.god = !g.god; return g.god ? 'God mode is on.' : 'God mode is off.'; },
    heal(g) {
      Object.assign(g.player, { hp: Items.maxHealth(g), mana: Items.maxMana(g), stamina: Items.maxStamina(g), cool: {}, quiver: {} });
      return 'Good as new.';
    },
    leaves(g, o) { Items.gain(g, o.number ?? 100); return `You have ${Items.purse(g)} leaves.`; },
    xp(g, o) { for (const it of equipped(g)) it.xp += o.number ?? 1000; return `Added ${o.number ?? 1000} XP to everything equipped.`; },
    event(g, o) {
      const id = o.rest[0] && match(o.rest[0], EVENTS);
      if (!id) return `Which one? ${EVENTS.map(e => e[0]).join(', ')}.`;
      if (g.arena || g.run?.choose) return 'Not right now.';
      Rules.meet(g, id);
      return `${DATA.events[id].name}.`;
    },
    clear(g) {
      const before = g.items.length;
      g.items = g.items.filter(it => it.keep || Items.inUse(g, it.id));
      return `Removed ${before - g.items.length} items.`;
    }
  };

  function run(g, text) {
    const [name, ...words] = text.toLowerCase().replace(/^\//, '').trim().split(/\s+/);
    if (!Object.hasOwn(DO, name)) return `There is no "${name}" command. Type help for the list.`;
    if (g.run && name !== 'help') g.run.tampered = true; // It no longer counts as a score
    return DO[name](g, read(words));
  }

  // God mode tops everything up after each step.
  const step = Rules.step;
  Rules.step = (g, input, dt) => {
    step(g, input, dt);
    if (g.god && g.player.dead <= 0) Object.assign(g.player, { mana: Items.maxMana(g), stamina: Items.maxStamina(g) });
  };
  return { run, HELP };
})();

// ---------- The panel ----------
globalThis.AdminPanel = P => {
  const BACKUP = 'pixelrifts-before-admin', SAVE = 'pixelrifts-save';
  const css = document.createElement('style');
  css.textContent = `#admin{margin:12px 3px 0;background:var(--stone);padding:14px;display:grid;gap:10px}#admin[hidden]{display:none}#admin form{display:flex;gap:8px}
    #admin input{flex:1;min-height:44px;font:16px ui-monospace,monospace;background:var(--dark);color:var(--ink);border:2px solid var(--edge);padding:0 10px}
    #admin .crew{display:grid;border-top:3px solid var(--edge);padding-top:14px}#admin .crew[hidden]{display:none}#admin .crew div{display:flex;gap:8px}#admin .crew p{margin:0;overflow-wrap:anywhere;color:var(--soft)}#admin .crew .told{color:var(--hot)}#admin button{background:#2f6660;padding:4px 14px}#admin .quick{display:flex;flex-wrap:wrap;gap:8px}#admin pre{margin:0;white-space:pre-wrap;font:15px/1.45 "Atkinson Hyperlegible",sans-serif;color:var(--hot);max-height:260px;overflow:auto}`;
  document.head.append(css);
  const QUICK = [['Every ethereal', 'kit ethereal'], ['Unlock areas and slots', 'unlock'], ['Max out equipped', 'max'], ['God mode', 'god'], ['Next wave', 'next'], ['1000 XP', 'xp 1000'], ['500 leaves', 'leaves 500'], ['Fight Odrun', 'boss'], ['Spawn a monarch', 'spawn kilnback epic monarch'], ['All commands', 'help'], ['Undo everything', 'undo']];
  const panel = document.createElement('section');
  panel.id = 'admin'; panel.hidden = true;
  panel.innerHTML = `<form><input aria-label="Admin command" placeholder="Try: give basketbomb ethereal 40" autocomplete="off" autocapitalize="off" spellcheck="false"><button>Run</button></form>
    <div class="quick">${QUICK.map(([name, c]) => `<button type="button" data-run="${c}">${name}</button>`).join('')}</div><pre role="status">Your normal save is backed up before the first command. Undo brings it back.</pre>
    <form class="crew" hidden><h3>Make someone an admin</h3><p>Type their username, then send them the link. It only works for that username, and only you can make these.</p><div><input aria-label="Their username" maxlength="16" placeholder="Their username" autocomplete="off" autocapitalize="off" spellcheck="false"><button>Copy their link</button></div><p role="status" class="told"></p></form>`;
  const open = document.createElement('button');
  open.textContent = 'Admin'; open.hidden = true;
  panel.dataset.in = 'more';
  document.getElementById('moreRow').append(open);
  document.getElementById('moreRow').after(panel);
  const field = panel.querySelector('input'), out = panel.querySelector('pre'), past = [];
  let at = 0;

  function toggle() {
    if (open.hidden || P.game.run?.coop || P.game.yard) return;
    panel.hidden = !panel.hidden;
    open.setAttribute('aria-expanded', !panel.hidden);
    if (panel.hidden) return;
    P.pause(); P.show('more');
    field.focus({ preventScroll: true });
  }
  function command(text) {
    if (!text.trim()) return;
    if (/^\/?undo$/i.test(text.trim())) {
      let save = null;
      try { save = Rules.readSave(JSON.parse(localStorage.getItem(BACKUP))); } catch {}
      if (!save) { out.textContent = 'There is nothing to undo.'; return; }
      P.load(save); P.save();
      localStorage.removeItem(BACKUP);
      out.textContent = 'Your save is back to how it was before admin commands.';
      return;
    }
    const looking = /^\/?help$/i.test(text.trim());
    P.save();
    try { if (!looking && !localStorage.getItem(BACKUP)) localStorage.setItem(BACKUP, localStorage.getItem(SAVE)); } catch {}
    out.textContent = Admin.run(P.game, text);
    P.events(); P.save();
  }
  open.addEventListener('click', toggle);
  panel.querySelector('form').addEventListener('submit', e => { e.preventDefault(); past.push(field.value); at = past.length; command(field.value); field.value = ''; });
  panel.querySelector('.quick').addEventListener('click', e => { const b = e.target.closest('[data-run]'); if (b) command(b.dataset.run); });
  field.addEventListener('keydown', e => {
    if (e.key === 'Escape') toggle();
    // The up arrow brings back earlier commands.
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1))); field.value = past[at] || ''; }
  });
  addEventListener('keydown', e => {
    if (e.code !== 'Backquote' || e.repeat || (/^(INPUT|SELECT)$/.test(e.target.tagName) && e.target !== field)) return;
    e.preventDefault();
    toggle();
  });

  // ---------- Who is an admin ----------
  // There's no server to ask, so rights are signed. The owner's key makes a pass for one username, and this public half can only check it.
  const KEY = { kty: 'EC', crv: 'P-256', x: 'oZEfGY4ZhnOwJBHref_A8YIoWIrIVYawe3dgUmyGUVI', y: 'MXDzj_QUxIrJtWNRIp_ech37hUFIFQlCiTR81YaIZGw' }, OWNER = 'ebdfb981df43230ddbaf16020f7ab1ed33cfcb4f28f737de64a1e427d9eea94c';
  const MINE = 'riftvale-owner', PASS = 'riftvale-admin', MADE = 'riftvale-admins', HOW = { name: 'ECDSA', namedCurve: 'P-256' }, SIGN = { name: 'ECDSA', hash: 'SHA-256' };
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const bytes = text => new TextEncoder().encode(text), pack = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unpack = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const same = name => String(name || '').normalize('NFC').toLowerCase(), claim = name => bytes(`riftvale-admin:${same(name)}`);
  const verify = async (name, sig) => crypto.subtle.verify(SIGN, await crypto.subtle.importKey('jwk', KEY, HOW, false, ['verify']), sig, claim(name));
  const sign = async (name, d) => crypto.subtle.sign(SIGN, await crypto.subtle.importKey('jwk', { ...KEY, d }, HOW, false, ['sign']), claim(name));
  async function rights(name) {
    try {
      const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes(same(name)))), b => b.toString(16).padStart(2, '0')).join('');
      const d = store.get(MINE);
      if (d && hash === OWNER && await verify(name, await sign(name, d))) return 'owner';
    } catch {}
    try { const [who, sig] = store.get(PASS).split('.'); if (same(new TextDecoder().decode(unpack(who))) === same(name) && await verify(name, unpack(sig))) return 'admin'; } catch {}
    return '';
  }
  let everyone = false, asked = 0;
  async function check() {
    const turn = ++asked, is = await rights(P.game.name);
    if (turn !== asked) return is;
    open.hidden = !(is || everyone);
    if (open.hidden) panel.hidden = true;
    picks.hidden = is !== 'owner' || !/^https?:$/.test(location.protocol);
    return is;
  }
  const picks = panel.querySelector('.crew'), told = picks.querySelector('.told');
  const made = () => { try { return JSON.parse(store.get(MADE)) || []; } catch { return []; } };
  const listMade = () => { const all = made(); return all.length ? `Links made so far on this device: ${all.join(', ')}.` : ''; };
  told.textContent = listMade();
  picks.addEventListener('submit', async e => {
    e.preventDefault();
    const box = picks.querySelector('input'), name = Rules.cleanName(box.value).trim();
    if (!name) { told.textContent = 'Type their username first.'; return; }
    let link;
    try { link = `${location.origin}${location.pathname}#admin=${pack(bytes(name))}.${pack(await sign(name, store.get(MINE)))}`; } catch { told.textContent = 'That didn’t work. Open your owner link again.'; return; }
    store.set(MADE, JSON.stringify([...new Set([...made(), name])]));
    try { await navigator.clipboard.writeText(link); told.textContent = `Copied. Send it to ${name}. ${listMade()}`; box.value = ''; } catch { told.textContent = `Send this to ${name}: ${link}`; }
  });

  // Opening an owner or admin link keeps it on this device and takes it out of the address bar.
  const box = document.createElement('dialog');
  box.setAttribute('aria-label', 'Admin link');
  document.body.append(box);
  function tell(title, text, name) {
    box.innerHTML = '<h2></h2><p></p><div class="acts"></div>';
    box.querySelector('h2').textContent = title; box.querySelector('p').textContent = text;
    const button = (label, act) => { const b = document.createElement('button'); b.textContent = label; b.addEventListener('click', () => { box.close(); act?.(); }); box.querySelector('.acts').append(b); };
    if (name) button(`Use the name ${name}`, () => { P.rename(name); check().then(is => is && tell('You’re an admin', 'The Admin button is under the game, in More.')); });
    button(name ? 'Not now' : 'Got it');
    if (!box.open) box.showModal();
  }
  async function arrive() {
    const [, kind, who, code] = /^#(owner|admin)=([\w-]+)\.([\w-]+)$/.exec(location.hash) || [];
    if (!kind) return;
    history.replaceState(null, '', location.pathname + location.search);
    let name, good = false;
    try { name = Rules.cleanName(new TextDecoder().decode(unpack(who))).trim(); good = await verify(name, kind === 'owner' ? await sign(name, code) : unpack(code)); } catch {}
    if (!good) return tell('That link doesn’t work', 'Check that you copied all of it.');
    if (kind === 'owner') store.set(MINE, code); else store.set(PASS, `${who}.${code}`);
    if (!P.game.name) P.rename(name);
    if (await check()) tell(kind === 'owner' ? 'Welcome back' : 'You’re an admin', `The Admin button is under the game on this device, in More, for as long as your username is ${P.game.name}.`);
    else tell('One more step', `This link is for the username ${name}. Yours is ${P.game.name}.`, name);
  }
  addEventListener('hashchange', arrive);
  check(); arrive();
  return { check };
};
