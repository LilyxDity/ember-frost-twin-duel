// Ember & Frost — Twin Titans Duel: tuning constants (all in one place).
export const W = 1280;
export const H = 720;
export const FLOOR_Y = 622;          // top of the arena floor
export const GRAVITY = 2400;         // px / s^2
export const WALK_SPEED = 310;       // px / s
export const JUMP_V = 920;           // px / s
export const ROUND_TIME = 60;        // seconds per round
export const ROUNDS_TO_WIN = 2;      // best of 3

// A fighter's body box (feet at y, centre at x).
export const BODY_W = 62;
export const BODY_H = 148;

// Move table: range is measured centre-to-centre, in px.
export const MOVES = {
  jab:   { range: 84,  dmg: 6,  startup: 0.07, active: 0.10, recover: 0.16, knock: 130,  lunge: 60 },
  kick:  { range: 128, dmg: 10, startup: 0.13, active: 0.12, recover: 0.24, knock: 300,  lunge: 90 },
  blast: { dmg: 12, cooldown: 4.0, speed: 580, size: 30 },
};

export const BLOCK_CHIP = 1;         // damage that leaks through a block
export const BLOCK_FACTOR = 0.15;    // damage multiplier while blocking

// Colours.
export const COLORS = {
  ember:  '#ff5a1f',
  emberHi:'#ffb347',
  emberLo:'#8f1d00',
  frost:  '#39c6ff',
  frostHi:'#bfefff',
  frostLo:'#0b3d91',
  gold:   '#ffd166',
  floor:  '#2a2233',
};
