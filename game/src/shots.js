// Staged screenshots: ?shot=1..4 freezes the game on one composed frame.
// Shot 1 — faceoff at the start of round 1.
// Shot 2 — mid-fight: Pyra's ember blast in flight, Glacia answering with a kick.
// Shot 3 — Glacia at low HP taking a heavy kick, damage number and sparks.
// Shot 4 — K.O.: Glacia down, PYRA WINS banner, final score.
import { FLOOR_Y, MOVES } from './config.js';

export function applyShot(game, shot) {
  if (!shot || !['1', '2', '3', '4'].includes(shot)) return;
  game.frozen = true;
  game.time = 3.7; // fixed clock so the frame is identical every load
  const { p1, p2 } = game;

  if (shot === '1') {
    game.phase = 'intro';
    game.phaseT = 0.95; // "ROUND 1" + "FIGHT!" both visible
    game.round = 1;
    game.timer = 60;
    p1.x = 430; p1.y = FLOOR_Y; p1.dir = 1; p1.hp = 100; p1.state = 'idle';
    p2.x = 850; p2.y = FLOOR_Y; p2.dir = -1; p2.hp = 100; p2.state = 'idle';
  }

  if (shot === '2') {
    game.phase = 'fight';
    game.round = 1;
    game.timer = 47;
    p1.hp = 78; p2.hp = 71;
    p1.x = 520; p1.y = FLOOR_Y; p1.dir = 1;
    p1.state = 'attack'; p1.move = 'jab'; p1.stateT = 0.10; p1.moveHit = false;
    p2.x = 700; p2.y = FLOOR_Y; p2.dir = -1;
    p2.state = 'attack'; p2.move = 'kick'; p2.stateT = 0.16; p2.moveHit = false;
    game.projectiles = [{
      x: 578, y: FLOOR_Y - 108, vx: MOVES.blast.speed,
      owner: p1, kind: 'pyra', size: MOVES.blast.size, t: 0.2, alive: true,
    }];
    p1.blastCd = 3.1;
    game.particles = [
      { kind: 'spark', x: 690, y: 520, vx: 0, vy: 0, life: 0.5, max: 0.7, size: 4, color: '#ffb347' },
      { kind: 'spark', x: 712, y: 505, vx: 0, vy: 0, life: 0.4, max: 0.7, size: 3, color: '#ff8c1a' },
      { kind: 'spark', x: 668, y: 540, vx: 0, vy: 0, life: 0.55, max: 0.7, size: 3.5, color: '#ffd166' },
      { kind: 'ring', x: 700, y: 522, vx: 0, vy: 0, life: 0.3, max: 0.35, size: 14, color: '#ffffff' },
    ];
  }

  if (shot === '3') {
    game.phase = 'fight';
    game.round = 2;
    game.timer = 18;
    p1.hp = 46; p2.hp = 12;
    p1.wins = 1; p2.wins = 0;
    p1.x = 560; p1.y = FLOOR_Y; p1.dir = 1;
    p1.state = 'attack'; p1.move = 'kick'; p1.stateT = 0.16; p1.moveHit = true;
    p2.x = 660; p2.y = FLOOR_Y; p2.dir = -1;
    p2.state = 'hit'; p2.stateT = 0.12; p2.flash = 0.12;
    game.particles = [
      { kind: 'spark', x: 648, y: 512, vx: 0, vy: 0, life: 0.5, max: 0.7, size: 5, color: '#ffd166' },
      { kind: 'spark', x: 676, y: 528, vx: 0, vy: 0, life: 0.45, max: 0.7, size: 4, color: '#ffb347' },
      { kind: 'spark', x: 630, y: 545, vx: 0, vy: 0, life: 0.6, max: 0.7, size: 4, color: '#ff8c1a' },
      { kind: 'spark', x: 690, y: 500, vx: 0, vy: 0, life: 0.4, max: 0.7, size: 3, color: '#ffffff' },
      { kind: 'ring', x: 662, y: 522, vx: 0, vy: 0, life: 0.3, max: 0.35, size: 18, color: '#ffd166' },
      { kind: 'dmg', x: 662, y: 470, vx: 0, vy: 0, life: 0.7, max: 0.8, size: 10, color: '#ffd166', label: '-10' },
    ];
  }

  if (shot === '4') {
    game.phase = 'matchEnd';
    game.phaseT = 0.5;
    game.round = 3;
    game.timer = 0;
    p1.wins = 2; p2.wins = 1;
    game.winner = p1;
    p1.hp = 38; p2.hp = 0;
    p1.x = 470; p1.y = FLOOR_Y; p1.dir = 1; p1.state = 'idle';
    p2.x = 850; p2.y = FLOOR_Y; p2.dir = -1;
    p2.state = 'ko'; p2.stateT = 1.2; p2.koFall = 1;
    game.particles = [
      { kind: 'spark', x: 850, y: 540, vx: 0, vy: 0, life: 0.5, max: 0.7, size: 4, color: '#8fdcff' },
      { kind: 'spark', x: 880, y: 555, vx: 0, vy: 0, life: 0.45, max: 0.7, size: 3, color: '#cfeeff' },
      { kind: 'ring', x: 850, y: 545, vx: 0, vy: 0, life: 0.3, max: 0.35, size: 20, color: '#ffffff' },
    ];
  }
}
