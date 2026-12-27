// The second wave of creatures and the three places they come from. Loads straight after data.js,
// and Foes() gives rules.js their behaviour.
Object.assign(DATA.areas, {
  glowcap: { name: 'Glowcap Grove', text: 'A forest that never sees the sun. The mushrooms do the lighting', level: 14, needs: { area: 'deepspine', wave: 10 }, mobs: {
    toad: { from: 1, weight: 4 }, shroom: { from: 2, weight: 4 }, wickling: { from: 3, weight: 2 }, mossmother: { from: 4, weight: 2 } } },
  clockwork: { name: 'Clockwork City', text: 'Nobody has lived here for years, but everything still runs. Mind the moving floors', level: 32, needs: { area: 'choir', wave: 8 }, belts: 34, mobs: {
    cog: { from: 1, weight: 4 }, drone: { from: 2, weight: 3 }, tollkeeper: { from: 3, weight: 2 }, magpie: { from: 4, weight: 2 } } },
  starfall: { name: 'Starfall Crater', text: 'A piece of the night sky landed here, and more of it keeps landing', level: 50, needs: { area: 'glass', wave: 6 }, strikes: { every: 6, radius: 25, damage: 22, share: 0.1, kind: 'star' }, mobs: {
    jelly: { from: 1, weight: 4 }, twin: { from: 2, weight: 3 }, parallax: { from: 3, weight: 2 }, skywyrm: { from: 4, weight: 2 }, drone: { from: 5, weight: 2 } } }
});

Object.assign(DATA.mobs, {
  toad: {
    guide: { does: 'Leaps at you and leaves a puddle of poison where it lands', resists: 'Poison', weak: 'Fire and burning, which deal 40% more' },
    name: 'Toxic Toad', gear: { rod: 24, ball: 20, dagger: 18, beehive: 18, quickroot: 14, waders: 16, sandals: 9, hood: 9, leggings: 7 }, hp: 92, speed: 40, radius: 9, damage: 18, xp: 72,
    moves: [
      { id: 'leap', name: 'Leap', level: 1, text: 'Lands on the spot where you stood' },
      { id: 'bubbles', name: 'Toxic bubbles', level: 17, text: 'Blows three slow bubbles that poison you' },
      { id: 'bounce', name: 'Double jump', level: 26, text: 'Leaps again as soon as it lands' }],
    avoids: ['lava'], windup: 0.5, hop: 0.55, reach: 120, rest: 0.9, land: 23, shotSpeed: 78, takes: { burning: 1.4, ember: 1.4, poisoned: 0.3 }
  },
  shroom: {
    guide: { does: 'Runs up to you, swells and bursts', resists: 'Nothing. It is a mushroom', weak: 'Any hit while it swells. It pops early and hurts its friends instead of you' },
    name: 'Boom Shroom', gear: { hammer: 20, beehive: 26, totem: 20, quickroot: 20, bell: 14, helmet: 9, hat: 12, warplate: 9, boots: 7 }, hp: 66, speed: 62, radius: 8, damage: 27, xp: 64,
    moves: [
      { id: 'burst', name: 'Burst', level: 1, text: 'Swells up and goes off' },
      { id: 'sporelings', name: 'Sporelings', level: 19, text: 'Leaves three little ones that go off too' },
      { id: 'again', name: 'Encore', level: 28, text: 'Swells up a second time straight away' }],
    avoids: ['water'], windup: 0.95, reach: 28, blast: 44, rest: 2.1, backfire: 0.22, wait: 1
  },
  cog: {
    guide: { does: 'Cuts at you three times in a row, then runs down and has to rewind', resists: 'Hits to its shield, until it breaks', weak: 'The key in its back, which takes 60% more, and two hammer blows to the shield' },
    name: 'Clockwork Knight', gear: { sword: 26, anchor: 22, hammer: 18, umbrella: 14, crossbow: 14, warplate: 18, sabatons: 13, helmet: 12, chest: 7 }, hp: 128, speed: 44, turn: 2.6, radius: 10, damage: 20, xp: 100,
    moves: [
      { id: 'combo', name: 'Three cuts', level: 1, text: 'Lunges and slashes three times' },
      { id: 'gear', name: 'Gear toss', level: 35, text: 'Throws a spinning gear when you keep away' },
      { id: 'overwind', name: 'Overwind', level: 43, text: 'Slashes five times instead of three' }],
    windup: 0.55, again: 0.3, lunge: 0.2, lungeSpeed: 250, reach: 60, rest: 2.3, frontAngle: 1, key: 1.6, shotSpeed: 150
  },
  drone: {
    guide: { does: 'Hovers out of reach and lines up a laser', resists: 'Poison. There is nobody inside to poison', weak: 'Lightning, which deals 60% more. Step aside once the red line stops following you' },
    name: 'Laser Drone', gear: { crossbow: 24, lens: 26, bow: 18, bell: 16, staff: 14, wyrm: 12, helmet: 9, sabatons: 9, hat: 8 }, hp: 74, speed: 56, radius: 8, damage: 18, xp: 92,
    moves: [
      { id: 'laser', name: 'Laser', level: 1, text: 'Lines up, holds still, then fires' },
      { id: 'bombs', name: 'Bombing run', level: 37, text: 'Flies over you and drops three bombs' },
      { id: 'prism', name: 'Split beam', level: 45, text: 'Fires three beams at once' }],
    hover: 11, near: 74, far: 130, windup: 0.95, lock: 0.38, beam: 260, width: 7, wait: 2.3, takes: { storm: 1.6, poisoned: 0.2 }
  },
  jelly: {
    guide: { does: 'Drags you in, then bursts with dark light', resists: 'Being pushed around', weak: 'Dodging away from it, and any hit while it pulls, which deals 30% more' },
    name: 'Void Jelly', gear: { bell: 28, staff: 20, lens: 18, concertina: 16, totem: 14, robe: 14, hat: 9, kilt: 9, sandals: 8 }, hp: 122, speed: 34, radius: 10, damage: 24, xp: 118,
    moves: [
      { id: 'pull', name: 'Undertow', level: 1, text: 'Pulls everything nearby towards it, then bursts' },
      { id: 'orbs', name: 'Dark orbs', level: 53, text: 'Lets go of eight slow orbs when it bursts' },
      { id: 'warp', name: 'Warp', level: 58, text: 'Blinks closer when you stay away too long' }],
    hover: 6, windup: 1.25, pull: 62, reach: 100, blast: 40, rest: 1.3, wait: 1.8, open: 1.3, shotSpeed: 62
  },
  twin: {
    guide: { does: 'Looks just like you. Sidesteps your swings and slashes straight through you', resists: 'Being hit twice in a row, because it steps aside', weak: 'The moment after its slash, when it stands still' },
    name: 'Shadow Twin', gear: { dagger: 26, sword: 22, bow: 16, concertina: 14, umbrella: 14, hood: 14, robe: 10, boots: 9, sandals: 9 }, hp: 118, speed: 84, radius: 7, damage: 22, xp: 124,
    moves: [
      { id: 'slash', name: 'Shadow slash', level: 1, text: 'Dashes through you, blade first' },
      { id: 'crescent', name: 'Crescent', level: 54, text: 'Swings a wave of darkness from a distance' },
      { id: 'behind', name: 'Backstab', level: 60, text: 'Vanishes, and comes back right behind you' }],
    near: 58, far: 88, windup: 0.42, dash: 0.24, dashSpeed: 330, rest: 1.1, wait: 1.5, step: 2.6, shotSpeed: 165
  }
});

// '#' wall, '~' water, '!' lava, '_' a drop, '<' and '>' moving floors, '.' floor
DATA.layouts = (() => {
  const inside = (list, x, y) => list.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
  const TRUNKS = [[7, 6, 2, 2], [14, 4, 2, 2], [25, 5, 2, 2], [32, 8, 2, 2], [6, 14, 2, 2], [12, 21, 2, 2], [20, 19, 2, 2], [28, 21, 2, 2], [33, 16, 2, 2], [18, 10, 2, 2]];
  const WORKS = [[7, 6, 4, 2], [16, 5, 3, 2], [22, 5, 3, 2], [30, 6, 4, 2], [18, 12, 4, 3], [7, 20, 4, 2], [16, 21, 3, 2], [22, 21, 3, 2], [30, 20, 4, 2]];
  const SHARDS = [[9, 6, 1, 2], [30, 5, 2, 1], [7, 18, 2, 1], [32, 19, 1, 2], [20, 4, 1, 2], [19, 22, 2, 1]];
  const blob = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  return {
    glowcap: (x, y) => inside(TRUNKS, x, y) ? '#' : blob(x, y, 12, 13.4, 3.6, 2.4) || blob(x, y, 27, 14, 4, 2.2) ? '~' : '.',
    clockwork: (x, y) => inside(WORKS, x, y) ? '#' : (y === 10 || y === 9) && x > 4 && x < 35 ? '>' : (y === 17 || y === 18) && x > 4 && x < 35 ? '<' : '.',
    starfall: (x, y) => inside(SHARDS, x, y) ? '#' : blob(x, y, 13, 11, 3.2, 2.2) || blob(x, y, 27, 16, 3.4, 2.2) || blob(x, y, 28, 8.4, 2.2, 1.5) || blob(x, y, 12, 18.6, 2.2, 1.5) ? '_' : '.'
  };
})();
DATA.run.stages = [['deepspine', 5], ['stillwinter', 5], ['glowcap', 5], ['choir', 5], ['kilnlands', 5], ['clockwork', 5], ['steppe', 5], ['glass', 5], ['starfall', 5]];

globalThis.Foes = ({ zone, foeShot, useMove, emit, move, blocked, random, dist, angleDiff, knows, hurtPlayer, tile, poison }) => {
  // Straight over water and gaps, but never into a wall or off the edge
  const drift = (e, angle, v, dt) => { const x = e.x + Math.cos(angle) * v * dt, y = e.y + Math.sin(angle) * v * dt; if (tile(x, e.y) !== '#') e.x = x; if (tile(e.x, y) !== '#') e.y = y; e.walk += v * dt; };
  // How far a beam gets before a wall stops it
  const reachOf = (x, y, a, most) => { for (let d = 8; d < most; d += 6) if (tile(x + Math.cos(a) * d, y + Math.sin(a) * d) === '#') return d; return most; };
  const nearLine = (p, x, y, a, len, w) => { const dx = p.x - x, dy = p.y - y, along = dx * Math.cos(a) + dy * Math.sin(a); return along > 0 && along < len && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < w; };

  return {
    toad(g, e, k, a) {
      const p = g.player;
      if (e.state === 'hunt') {
        e.face = a.toPlayer;
        if (e.wait <= 0 && a.d < k.reach && a.sees) {
          e.blow = knows(e, 'bubbles') && a.d > 60 && random(g) < 0.4;
          a.windup(); e.hops = knows(e, 'bounce') ? 2 : 1;
        } else if (a.d > 30) a.go(k.speed);
      } else if (e.state === 'windup') {
        if (e.t > 0) return;
        if (e.blow) {
          useMove(g, e, 'bubbles'); emit(g, 'spit', {});
          for (const off of [-0.4, 0, 0.4]) foeShot(g, e, a.toPlayer + off, 'bubble', k.shotSpeed);
          e.state = 'rest'; e.t = k.rest;
          return;
        }
        const far = Math.min(a.d, 95), x = e.x + Math.cos(a.toPlayer) * far, y = e.y + Math.sin(a.toPlayer) * far;
        e.state = 'charge'; e.t = k.hop; e.face = a.toPlayer; e.hop = { vx: (x - e.x) / k.hop, vy: (y - e.y) / k.hop };
        emit(g, 'hop', { x: e.x, y: e.y });
        zone(g, x, y, k.land * e.size, k.hop, e.dmg, 'goo', e);
      } else if (e.state === 'charge') {
        move(e, e.hop.vx * a.dt, e.hop.vy * a.dt, e.r);
        if (e.t > 0) return;
        if (--e.hops > 0) { useMove(g, e, 'bounce'); e.state = 'windup'; e.t = 0.18; e.blow = false; }
        else { e.state = 'rest'; e.t = k.rest; e.wait = 0.8; }
      }
    },

    shroom(g, e, k, a) {
      if (e.state === 'hunt') {
        e.face = a.toPlayer;
        if (a.d > 18) a.go(k.speed);
        if (a.d < k.reach && e.wait <= 0) { a.windup(); e.encore = knows(e, 'again'); zone(g, e.x, e.y, k.blast * e.size, e.t, e.dmg, 'pop', e); }
      } else if (e.state === 'windup' && e.t <= 0) {
        if (knows(e, 'sporelings')) { useMove(g, e, 'sporelings'); for (let i = 0, w = random(g) * 6.28; i < 3; i++) zone(g, e.x + Math.cos(w + i * 2.09) * 46, e.y + Math.sin(w + i * 2.09) * 46, 18, 0.9 + i * 0.2, e.dmg * 0.5, 'spore', e); }
        if (e.encore) { e.encore = false; useMove(g, e, 'again'); e.t = k.windup * 0.9; zone(g, e.x, e.y, k.blast * e.size * 1.15, e.t, e.dmg, 'pop', e); }
        else { e.state = 'rest'; e.t = k.rest; }
      }
    },

    cog(g, e, k, a) {
      if (e.state === 'hunt') {
        a.turn(k.turn);
        if (a.d > 24) a.go(k.speed);
        const facing = Math.abs(angleDiff(a.toPlayer, e.face)) < 0.4;
        if (e.wait <= 0 && facing && a.d < k.reach) { e.cuts = knows(e, 'overwind') ? 5 : 3; if (e.cuts > 3) useMove(g, e, 'overwind'); a.windup(); }
        else if (e.wait <= 0 && facing && knows(e, 'gear') && a.d > 85 && a.d < 180 && a.sees) { useMove(g, e, 'gear'); emit(g, 'shoot', {}); foeShot(g, e, a.toPlayer, 'gear', k.shotSpeed); e.wait = 2.2; }
      } else if (e.state === 'windup') {
        a.turn(k.turn * 2);
        if (e.t > 0) return;
        e.state = 'charge'; e.t = k.lunge;
        emit(g, 'swing', { heavy: false });
        zone(g, e.x + Math.cos(e.face) * 26, e.y + Math.sin(e.face) * 26, 21 * e.size, k.lunge, e.dmg, 'cut', e);
      } else if (e.state === 'charge') {
        const z = g.zones.find(q => q.owner === e && q.kind === 'cut');
        a.go(k.lungeSpeed * Math.max(0, e.t / k.lunge));
        if (z) { z.x = e.x + Math.cos(e.face) * 18; z.y = e.y + Math.sin(e.face) * 18; }
        if (e.t > 0) return;
        if (--e.cuts > 0) { e.state = 'windup'; e.t = k.again; } else { e.state = 'rest'; e.t = k.rest; emit(g, 'unwound', { x: e.x, y: e.y }); }
      }
    },

    drone(g, e, k, a) {
      const p = g.player;
      if (e.state === 'hunt') {
        e.face = a.toPlayer;
        if (e.run > 0) {
          e.run -= a.dt; drift(e, e.course, k.speed * 3 * e.pace, a.dt);
          if ((e.drop -= a.dt) <= 0) { e.drop = 0.24; zone(g, e.x, e.y + 6, 22, 0.75, e.dmg * 0.8, 'bomb', e); }
          if (e.run <= 0) e.wait = 1.6;
          return;
        }
        if (a.d < k.near) drift(e, a.toPlayer + Math.PI + e.side * 0.5, k.speed * e.pace, a.dt);
        else if (a.d > k.far) drift(e, a.toPlayer, k.speed * e.pace, a.dt);
        else drift(e, a.toPlayer + e.side * 1.57, k.speed * 0.6 * e.pace, a.dt);
        if (random(g) < a.dt * 0.3) e.side *= -1;
        if (e.wait <= 0 && a.d < 190) {
          if (knows(e, 'bombs') && random(g) < 0.35) { useMove(g, e, 'bombs'); e.course = a.toPlayer; e.run = 0.75; e.drop = 0.12; }
          else if (a.sees) { a.windup(); e.aim = a.toPlayer; }
        }
      } else if (e.state === 'windup') {
        // The line follows you, then locks just before it fires.
        if (e.t > k.lock) { const t = angleDiff(a.toPlayer, e.aim); e.aim += Math.sign(t) * Math.min(Math.abs(t), 3 * a.dt); }
        e.face = e.aim;
        if (e.t > 0) return;
        const fan = knows(e, 'prism') ? [-0.35, 0, 0.35] : [0];
        if (fan.length > 1) useMove(g, e, 'prism');
        let hit = false;
        for (const off of fan) {
          const way = e.aim + off, len = reachOf(e.x, e.y, way, k.beam);
          emit(g, 'laser', { x: e.x, y: e.y - k.hover, to: { x: e.x + Math.cos(way) * len, y: e.y + Math.sin(way) * len } });
          if (!hit && nearLine(p, e.x, e.y, way, len, k.width + 4)) hit = hurtPlayer(g, e.dmg, way, e, true);
        }
        e.state = 'hunt'; e.wait = k.wait * (0.8 + random(g) * 0.5);
      }
    },

    jelly(g, e, k, a) {
      const p = g.player;
      if (e.state === 'hunt') {
        e.face = a.toPlayer;
        drift(e, a.toPlayer + Math.sin(g.time * 1.3 + e.id) * 0.8, k.speed * e.pace, a.dt);
        if (a.d > 130) e.lost = (e.lost || 0) + a.dt; else e.lost = 0;
        if (e.lost > 2 && knows(e, 'warp')) {
          for (let i = 0; i < 12; i++) {
            const w = random(g) * 6.28, x = p.x + Math.cos(w) * 70, y = p.y + Math.sin(w) * 70;
            if (blocked(x, y, e.r)) continue;
            useMove(g, e, 'warp'); emit(g, 'warp', { x: e.x, y: e.y }); e.x = x; e.y = y; emit(g, 'warp', { x, y }); e.lost = 0; e.wait = 0.6;
            break;
          }
        }
        if (a.d < k.reach * 0.85 && e.wait <= 0) { a.windup(); zone(g, e.x, e.y, k.blast * e.size, e.t, e.dmg, 'void', e); }
      } else if (e.state === 'windup') {
        if (a.d < k.reach * e.size && a.d > 8 && p.dash <= 0) move(p, Math.cos(a.toPlayer + Math.PI) * k.pull * a.dt, Math.sin(a.toPlayer + Math.PI) * k.pull * a.dt, 5);
        if (e.t > 0) return;
        if (knows(e, 'orbs')) { useMove(g, e, 'orbs'); for (let i = 0; i < 8; i++) foeShot(g, e, i * 0.785 + 0.39, 'orb', k.shotSpeed); }
        e.state = 'rest'; e.t = k.rest; e.wait = k.wait;
      }
    },

    twin(g, e, k, a) {
      const p = g.player;
      e.dodge = Math.max(0, (e.dodge || 0) - a.dt);
      if (e.slide > 0) { e.slide -= a.dt; move(e, Math.cos(e.slideTo) * 210 * a.dt, Math.sin(e.slideTo) * 210 * a.dt, e.r); return; }
      if (e.state === 'hunt') {
        e.face = a.toPlayer;
        // It sees a swing coming, but not two in a row.
        if (p.swing && p.swing.t < 0.08 && a.d < 62 && e.dodge <= 0) { e.dodge = k.step; e.slide = 0.16; e.slideTo = a.toPlayer + Math.PI / 2 * e.side + 0.5 * e.side; e.side *= -1; emit(g, 'warp', { x: e.x, y: e.y, small: true }); return; }
        if (e.wait <= 0 && knows(e, 'behind') && a.d > 40 && random(g) < 0.012) {
          const x = p.x - Math.cos(p.face) * 30, y = p.y - Math.sin(p.face) * 30;
          if (!blocked(x, y, e.r)) { useMove(g, e, 'behind'); emit(g, 'warp', { x: e.x, y: e.y }); e.x = x; e.y = y; emit(g, 'warp', { x, y }); a.windup(); e.t += 0.12; e.far = false; return; }
        }
        if (a.d < k.near) a.go(k.speed * 0.7, a.toPlayer + Math.PI * 0.75 * e.side); else if (a.d > k.far) a.go(k.speed); else if (a.go(k.speed * 0.8, a.toPlayer + e.side * 1.4)) e.side *= -1;
        if (e.wait <= 0 && a.sees && a.d < 105) { a.windup(); e.far = false; }
        else if (e.wait <= 0 && a.sees && a.d < 170 && knows(e, 'crescent')) { a.windup(); e.far = true; }
      } else if (e.state === 'windup') {
        if (e.t > 0.12) e.face = a.toPlayer;
        if (e.t > 0) return;
        if (e.far) { useMove(g, e, 'crescent'); emit(g, 'swing', { heavy: true }); foeShot(g, e, e.face, 'crescent', k.shotSpeed); e.state = 'rest'; e.t = k.rest * 0.6; return; }
        e.state = 'charge'; e.t = k.dash; e.cutAt = false; emit(g, 'swing', { heavy: true });
      } else if (e.state === 'charge') {
        const bump = move(e, Math.cos(e.face) * k.dashSpeed * a.dt, Math.sin(e.face) * k.dashSpeed * a.dt, e.r);
        e.walk += k.dashSpeed * a.dt;
        if (!e.cutAt && dist(e, p) < e.r + 9 && hurtPlayer(g, e.dmg, e.face, e)) e.cutAt = true;
        if (e.t <= 0 || bump) { e.state = 'rest'; e.t = k.rest; e.wait = k.wait; }
      }
    }
  };
};
