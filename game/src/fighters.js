// Fighter state + combat rules for Ember & Frost.
// A fighter is a plain object; update() is pure step logic driven by input.
import { BODY_W, BLOCK_CHIP, BLOCK_FACTOR, FLOOR_Y, GRAVITY, JUMP_V, MOVES, WALK_SPEED } from './config.js';

export function createFighter(kind, x, dir) {
  return {
    kind,                 // 'pyra' | 'glacia'
    x, y: FLOOR_Y,        // feet position
    vx: 0, vy: 0,
    dir,                  // 1 = facing right, -1 = facing left
    hp: 100,
    wins: 0,
    state: 'idle',        // idle | walk | jump | attack | block | hit | ko
    stateT: 0,            // seconds in this state
    move: null,           // active move key: 'jab' | 'kick'
    moveHit: false,       // whether the active move already landed
    blastCd: 0,           // ember/frost blast cooldown, seconds
    blocking: false,
    onGround: true,
    walkPhase: 0,
    flash: 0,             // white hit-flash timer
    koFall: 0,            // 0..1 fall progress when KO'd
  };
}

export function resetFighter(f, x, dir) {
  f.x = x; f.y = FLOOR_Y; f.vx = 0; f.vy = 0; f.dir = dir;
  f.hp = 100; f.state = 'idle'; f.stateT = 0; f.move = null; f.moveHit = false;
  f.blastCd = 0; f.blocking = false; f.onGround = true; f.flash = 0; f.koFall = 0;
}

// Input shape per fighter: { left, right, jump, block, jab, kick, blast }
// (edge-triggered actions arrive as one-frame pulses via pressed().)
export function updateFighter(f, foe, input, dt, events) {
  f.stateT += dt;
  if (f.flash > 0) f.flash -= dt;
  if (f.blastCd > 0) f.blastCd -= dt;
  if (f.state === 'ko') { f.koFall = Math.min(1, f.koFall + dt * 2.2); return; }

  // Face the opponent while standing.
  if (f.state === 'idle' || f.state === 'walk' || f.state === 'block') {
    f.dir = foe.x >= f.x ? 1 : -1;
  }

  const busy = f.state === 'attack' || f.state === 'hit';
  const moveDef = f.move ? MOVES[f.move] : null;

  if (f.state === 'attack' && moveDef) {
    const total = moveDef.startup + moveDef.active + moveDef.recover;
    // Active window: one hit check per frame, first connect wins.
    if (!f.moveHit && f.stateT >= moveDef.startup && f.stateT < moveDef.startup + moveDef.active) {
      const dist = Math.abs(foe.x - f.x);
      const facing = Math.sign(foe.x - f.x) === f.dir || dist < BODY_W;
      if (facing && dist <= moveDef.range && foe.state !== 'ko') {
        f.moveHit = true;
        hurtFighter(foe, moveDef.dmg, moveDef.knock * f.dir, events, f);
      }
    }
    if (f.stateT >= total) { f.state = 'idle'; f.stateT = 0; f.move = null; }
  } else if (f.state === 'hit') {
    if (f.stateT >= 0.28) { f.state = 'idle'; f.stateT = 0; }
  }

  if (!busy) {
    // Block (hold).
    f.blocking = !!input.block && f.onGround;
    if (f.blocking) f.state = 'block';
    else if (f.state === 'block') f.state = 'idle';

    // Attacks (edge-triggered by the caller through input pulses).
    if (input.jab && f.onGround) startAttack(f, 'jab', events);
    else if (input.kick && f.onGround) startAttack(f, 'kick', events);
    else if (input.blast && f.onGround && f.blastCd <= 0) {
      f.blastCd = MOVES.blast.cooldown;
      events.push({ type: 'blast', from: f });
    }

    // Movement.
    let mx = 0;
    if (input.left) mx -= 1;
    if (input.right) mx += 1;
    if (f.state !== 'attack') {
      f.vx = mx * WALK_SPEED;
      if (mx !== 0 && f.onGround) {
        f.state = 'walk';
        f.walkPhase += dt * 11;
      } else if (f.onGround && !f.blocking) {
        f.state = 'idle';
      }
    }
    if (input.jump && f.onGround) {
      f.vy = -JUMP_V; f.onGround = false; f.state = 'jump';
      events.push({ type: 'jump', from: f });
    }
  } else {
    f.vx *= 0.8;
  }

  // Gravity + floor.
  f.vy += GRAVITY * dt;
  f.y += f.vy * dt;
  if (f.y >= FLOOR_Y) { f.y = FLOOR_Y; f.vy = 0; if (!f.onGround) { f.onGround = true; if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; } } }
  f.x += f.vx * dt;

  // Arena bounds + body separation (fighters cannot pass through each other).
  f.x = Math.max(70, Math.min(1210, f.x));
  const gap = (BODY_W * 0.9);
  if (Math.abs(foe.x - f.x) < gap && Math.abs(foe.y - f.y) < 120) {
    const push = (gap - Math.abs(foe.x - f.x)) / 2;
    f.x += foe.x > f.x ? -push : push;
  }
}

function startAttack(f, move, events) {
  f.state = 'attack'; f.stateT = 0; f.move = move; f.moveHit = false;
  f.vx = f.dir * MOVES[move].lunge;
  events.push({ type: 'swing', from: f, move });
}

export function hurtFighter(f, dmg, knock, events, attacker) {
  if (f.state === 'ko') return;
  const blocked = f.blocking && Math.sign(attacker.x - f.x) !== f.dir;
  const real = blocked ? Math.max(BLOCK_CHIP, Math.round(dmg * BLOCK_FACTOR)) : dmg;
  f.hp = Math.max(0, f.hp - real);
  f.flash = 0.12;
  if (blocked) {
    events.push({ type: 'block', at: { x: f.x + f.dir * 34, y: f.y - 95 }, from: f });
    f.vx = knock * 0.25;
  } else {
    f.state = 'hit'; f.stateT = 0; f.move = null;
    f.vx = knock;
    events.push({ type: 'hit', at: { x: f.x - f.dir * 10, y: f.y - 100 }, dmg: real, heavy: dmg >= 10, from: f });
  }
  if (f.hp <= 0) {
    f.state = 'ko'; f.stateT = 0; f.koFall = 0;
    events.push({ type: 'ko', from: f });
  }
}

// A blast projectile: { x, y, vx, owner, kind, size, alive }
export function updateProjectiles(list, a, b, dt, events) {
  for (const p of list) {
    if (!p.alive) continue;
    p.x += p.vx * dt;
    p.t += dt;
    const foe = p.owner === a ? b : a;
    if (foe.state !== 'ko' && Math.abs(p.x - foe.x) < 46 && Math.abs((p.y) - (foe.y - 95)) < 85) {
      p.alive = false;
      hurtFighter(foe, MOVES.blast.dmg, 340 * Math.sign(p.vx), events, p.owner);
      events.push({ type: 'burst', at: { x: p.x, y: p.y }, kind: p.kind });
    }
    if (p.x < -40 || p.x > 1320) p.alive = false;
  }
  return list.filter((p) => p.alive);
}
