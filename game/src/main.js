// Ember & Frost — Twin Titans Duel: game loop, input, rounds, particles.
import { BODY_W, FLOOR_Y, H, MOVES, ROUND_TIME, ROUNDS_TO_WIN, W } from './config.js';
import { createFighter, resetFighter, updateFighter, updateProjectiles } from './fighters.js';
import { drawArena, drawBanner, drawFighter, drawHUD, drawParticles, drawProjectile, drawTitle } from './render.js';
import { ensureAudio, sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  phase: 'title',       // title | intro | fight | roundEnd | matchEnd
  phaseT: 0,
  time: 0,              // global animation clock
  round: 1,
  timer: ROUND_TIME,
  p1: createFighter('pyra', 430, 1),
  p2: createFighter('glacia', 850, -1),
  projectiles: [],
  particles: [],
  roundWinner: null,
  winner: null,
  shake: 0,
  frozen: false,        // shot mode: render a fixed frame, no updates
};

// ---------- input ----------
const keys = new Set();
const pressed = new Set(); // edge-triggered, consumed each frame
const KEYMAP = {
  KeyA: 'p1left', KeyD: 'p1right', KeyW: 'p1jump', KeyS: 'p1block',
  KeyF: 'p1jab', KeyG: 'p1kick', KeyH: 'p1blast',
  ArrowLeft: 'p2left', ArrowRight: 'p2right', ArrowUp: 'p2jump', ArrowDown: 'p2block',
  KeyK: 'p2jab', KeyL: 'p2kick', Semicolon: 'p2blast',
};
window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (!e.repeat) { keys.add(e.code); pressed.add(e.code); }
  ensureAudio();
  if (e.code === 'Enter' || e.code === 'Space') startOrRestart();
  if (e.code === 'KeyR' && (game.phase === 'matchEnd' || game.phase === 'roundEnd')) restartMatch();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
canvas.addEventListener('mousedown', () => { ensureAudio(); startOrRestart(); });

function held(code) { return keys.has(code); }
function pulse(code) { return pressed.has(code); }

function readInput(p) {
  const pre = p === 1 ? 'p1' : 'p2';
  const code = (name) => Object.keys(KEYMAP).find((k) => KEYMAP[k] === pre + name);
  return {
    left: held(code('left')),
    right: held(code('right')),
    jump: pulse(code('jump')),
    block: held(code('block')),
    jab: pulse(code('jab')),
    kick: pulse(code('kick')),
    blast: pulse(code('blast')),
  };
}

function startOrRestart() {
  if (game.phase === 'title') startRound(1);
  else if (game.phase === 'matchEnd') restartMatch();
}
function restartMatch() {
  game.p1.wins = 0; game.p2.wins = 0;
  startRound(1);
}
function startRound(n) {
  game.round = n;
  game.timer = ROUND_TIME;
  resetFighter(game.p1, 430, 1);
  resetFighter(game.p2, 850, -1);
  game.projectiles = [];
  game.particles = [];
  game.roundWinner = null;
  game.phase = 'intro';
  game.phaseT = 0;
  sfx.round();
}

// ---------- events -> effects ----------
function handleEvents(events) {
  for (const ev of events) {
    if (ev.type === 'swing') { sfx.swing(); }
    else if (ev.type === 'jump') { sfx.jump(); }
    else if (ev.type === 'blast') {
      sfx.blast();
      const f = ev.from;
      game.projectiles.push({
        x: f.x + f.dir * 52, y: f.y - 100, vx: f.dir * MOVES.blast.speed,
        owner: f, kind: f.kind, size: MOVES.blast.size, t: 0, alive: true,
      });
      burst(f.x + f.dir * 60, f.y - 100, f.kind === 'pyra' ? '#ff8c1a' : '#5ec8ff', 8, 90);
    } else if (ev.type === 'hit') {
      if (ev.heavy) sfx.heavy(); else sfx.hit();
      game.shake = ev.heavy ? 10 : 6;
      burst(ev.at.x, ev.at.y, ev.from.kind === 'pyra' ? '#ffb347' : '#8fdcff', ev.heavy ? 18 : 10, 220);
      ring(ev.at.x, ev.at.y, ev.heavy ? '#ffd166' : '#ffffff');
      dmgNumber(ev.at.x, ev.at.y - 30, '-' + ev.dmg, ev.heavy ? '#ffd166' : '#fff');
    } else if (ev.type === 'block') {
      sfx.block();
      burst(ev.at.x, ev.at.y, '#cfeeff', 8, 120);
      ring(ev.at.x, ev.at.y, '#bfefff');
    } else if (ev.type === 'burst') {
      burst(ev.at.x, ev.at.y, ev.kind === 'pyra' ? '#ff8c1a' : '#5ec8ff', 20, 260);
      ring(ev.at.x, ev.at.y, '#ffffff');
      game.shake = 8;
    } else if (ev.type === 'ko') {
      sfx.ko();
      game.shake = 14;
      burst(ev.from.x, ev.from.y - 90, '#ffffff', 26, 320);
    }
  }
}

function burst(x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
    const v = speed * (0.4 + Math.random() * 0.8);
    game.particles.push({
      kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.45 + Math.random() * 0.25, max: 0.7, size: 2 + Math.random() * 3.5, color,
    });
  }
}
function ring(x, y, color) {
  game.particles.push({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0.35, max: 0.35, size: 10, color });
}
function dmgNumber(x, y, label, color) {
  game.particles.push({ kind: 'dmg', x, y, vx: 0, vy: -46, life: 0.8, max: 0.8, size: 10, color, label });
}

function updateParticles(dt) {
  for (const pt of game.particles) {
    pt.life -= dt;
    pt.x += (pt.vx || 0) * dt;
    pt.y += (pt.vy || 0) * dt;
    if (pt.kind === 'spark') pt.vy += 500 * dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
}

// ---------- round flow ----------
function endRound(winner) {
  game.roundWinner = winner;
  if (winner) winner.wins += 1;
  game.phase = 'roundEnd';
  game.phaseT = 0;
  if (winner && winner.wins >= ROUNDS_TO_WIN) {
    game.winner = winner;
  }
}

function update(dt) {
  game.time += dt;
  game.phaseT += dt;
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 26);

  if (game.phase === 'intro') {
    if (game.phaseT >= 1.4) { game.phase = 'fight'; game.phaseT = 0; sfx.bell(); }
  } else if (game.phase === 'fight') {
    game.timer -= dt;
    const events = [];
    updateFighter(game.p1, game.p2, readInput(1), dt, events);
    updateFighter(game.p2, game.p1, readInput(2), dt, events);
    game.projectiles = updateProjectiles(game.projectiles, game.p1, game.p2, dt, events);
    handleEvents(events);
    if (game.p1.hp <= 0 || game.p2.hp <= 0) endRound(game.p1.hp <= 0 ? game.p2 : game.p1);
    else if (game.timer <= 0) {
      game.timer = 0;
      endRound(game.p1.hp === game.p2.hp ? null : (game.p1.hp > game.p2.hp ? game.p1 : game.p2));
    }
  } else if (game.phase === 'roundEnd') {
    const events = [];
    updateFighter(game.p1, game.p2, { left: false, right: false, jump: false, block: false, jab: false, kick: false, blast: false }, dt, events);
    updateFighter(game.p2, game.p1, { left: false, right: false, jump: false, block: false, jab: false, kick: false, blast: false }, dt, events);
    handleEvents(events);
    if (game.phaseT >= 2.4) {
      if (game.winner) { game.phase = 'matchEnd'; game.phaseT = 0; }
      else startRound(game.round + 1);
    }
  }
  updateParticles(dt);
}

// ---------- render ----------
function render() {
  ctx.save();
  if (game.shake > 0) ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  drawArena(ctx, game.time);
  for (const pr of game.projectiles) drawProjectile(ctx, pr, game.time);
  drawFighter(ctx, game.p1, game.time);
  drawFighter(ctx, game.p2, game.time);
  drawParticles(ctx, game.particles);
  ctx.restore();
  if (game.phase !== 'title') drawHUD(ctx, game);
  if (game.phase === 'title') drawTitle(ctx, game.time);
  else drawBanner(ctx, game, game.time);
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) update(dt);
  render();
  pressed.clear();
  requestAnimationFrame(frame);
}

// Staged screenshots (?shot=1..4) set up a fixed, deterministic frame.
applyShot(game, new URLSearchParams(location.search).get('shot'));
requestAnimationFrame(frame);
