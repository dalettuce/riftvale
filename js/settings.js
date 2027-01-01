// Keys and sound. They belong to this device, so they have a place of their own and never travel in a save file.
// To add something a key can do, add it to ACTIONS and handle its id in main.js.
globalThis.Settings = (() => {
  const STORE = 'pixelrifts-settings', PLACES = 2;
  const ACTIONS = {
    up: { group: 'Moving', name: 'Up', keys: ['KeyW', 'ArrowUp'], move: [0, -1] },
    left: { group: 'Moving', name: 'Left', keys: ['KeyA', 'ArrowLeft'], move: [-1, 0] },
    down: { group: 'Moving', name: 'Down', keys: ['KeyS', 'ArrowDown'], move: [0, 1] },
    right: { group: 'Moving', name: 'Right', keys: ['KeyD', 'ArrowRight'], move: [1, 0] },
    attack: { group: 'Fighting', name: 'Attack', keys: ['KeyJ', 'Space'] },
    dodge: { group: 'Fighting', name: 'Dodge', keys: ['Shift', 'KeyK'] },
    swap: { group: 'Fighting', name: 'Next weapon', keys: ['KeyQ'] },
    ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(n => [`slot${n + 1}`, { group: 'Slots', name: `Slot ${n + 1}`, keys: [`Digit${n + 1}`], slot: n }])),
    ...Object.fromEntries([0, 1, 2].map(n => [`kit${n + 1}`, { group: 'Loadouts', name: `Loadout ${n + 1}`, keys: [`Digit${(n + 8) % 10}`], menu: true }])),
    upgrade: { group: 'Everything else', name: 'Buy an upgrade', keys: ['KeyE'] },
    pause: { group: 'Everything else', name: 'Pause', keys: ['KeyP'], menu: true },
    bag: { group: 'Everything else', name: 'Bag', keys: ['KeyI'], menu: true },
    perks: { group: 'Everything else', name: 'Perks', keys: ['KeyC'], menu: true },
    items: { group: 'Everything else', name: 'Item gallery', keys: ['KeyL'], menu: true },
    mobs: { group: 'Everything else', name: 'Mob gallery', keys: ['KeyG'], menu: true },
    trial: { group: 'Everything else', name: 'Trial leaves', keys: ['KeyT'], menu: true },
    mute: { group: 'Everything else', name: 'Sound on or off', keys: ['KeyM'], menu: true }
  };
  const IDS = Object.keys(ACTIONS);

  // Both Shift keys count as one, and so do the two sets of numbers.
  const clean = code => typeof code !== 'string' ? '' : code.replace(/^Shift(Left|Right)$/, 'Shift').replace(/^Numpad(\d)$/, 'Digit$1');
  // The browser or the computer needs these for itself.
  const allowed = code => /^(Key[A-Z]|Digit\d|Numpad\w+|Arrow(Up|Down|Left|Right)|Shift|Space|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Backslash|Comma|Period|Slash|Intl\w+|Home|End|Page(Up|Down)|Insert)$/.test(code) && code !== 'NumpadEnter';

  const plain = () => Object.fromEntries(IDS.map(id => [id, Array.from({ length: PLACES }, (_, i) => ACTIONS[id].keys[i] || '')]));
  // Whatever was stored, every action comes back with its two places and no key does two things.
  function tidy(raw) {
    const used = new Set(), out = plain();
    if (!raw || typeof raw !== 'object') return out;
    for (const id of IDS) if (Array.isArray(raw[id])) out[id] = out[id].map((_, i) => { const c = clean(raw[id][i]); return allowed(c) ? c : ''; });
    for (const id of IDS) out[id] = out[id].map(c => { if (!c || used.has(c)) return ''; used.add(c); return c; });
    return out;
  }
  const read = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
  const stored = read(), share = v => Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : 70;
  let keys = tidy(stored.keys), owner = {}, volume = share(stored.volume), muted = stored.muted === true;
  const index = () => { owner = {}; for (const id of IDS) for (const c of keys[id]) if (c) owner[c] = id; };
  index();
  const write = () => { try { localStorage.setItem(STORE, JSON.stringify({ keys, volume, muted })); } catch {} };

  // Puts a key in one of an action's places. If something else had it, that takes the old key in return.
  // Gives back the action that changed as well, if there is one, or false if the key can't be used.
  function bind(id, place, raw) {
    const code = clean(raw);
    if (code && !allowed(code)) return false;
    const old = keys[id][place], other = code ? owner[code] : null;
    if (code === old) return null;
    if (other) keys[other][keys[other].indexOf(code)] = old;
    keys[id][place] = code;
    index(); write();
    return other && other !== id ? other : null;
  }
  const reset = () => { keys = plain(); index(); write(); };

  // What's printed on a key. Browsers that can tell say what's on this keyboard, so a French one shows Z where an English one shows W.
  let printed = null;
  globalThis.navigator?.keyboard?.getLayoutMap?.().then(map => { printed = map; }, () => {});
  const NAMES = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: '\'', Backslash: '\\', Comma: ',', Period: '.', Slash: '/', IntlBackslash: '\\', PageUp: 'Page up', PageDown: 'Page down',
    NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num .' };
  const label = code => { const own = /^(Key|Minus|Equal|Bracket|Semicolon|Quote|Backslash|Comma|Period|Slash|Intl)/.test(code) && printed?.get(code); return own ? own.toUpperCase() : NAMES[code] || code.replace(/^(Key|Digit)/, ''); };
  const html = code => `<kbd>${label(code).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</kbd>`;
  const has = id => keys[id].some(Boolean);
  const first = id => { const c = keys[id].find(Boolean); return c ? label(c) : ''; };
  // Every key for an action, ready for a sentence, such as "J or Space". Empty if it has none.
  const show = id => keys[id].filter(Boolean).map(html).join(' or ');
  // The four ways to walk, one key each, such as "W A S D"
  const walk = place => ['up', 'left', 'down', 'right'].map(id => keys[id][place]).filter(Boolean).map(html).join('');

  return {
    ACTIONS, PLACES, bind, reset, label, has, first, show, walk, clean, allowed, tidy,
    keysOf: id => [...keys[id]], action: raw => owner[clean(raw)] || null, changed: () => JSON.stringify(keys) !== JSON.stringify(plain()),
    get volume() { return volume; }, set volume(v) { volume = share(v); write(); },
    get muted() { return muted; }, set muted(v) { muted = !!v; write(); },
    // 70 is as loud as the game has always been, and 100 is twice that.
    get loudness() { return muted ? 0 : (volume / 70) ** 2; }
  };
})();
