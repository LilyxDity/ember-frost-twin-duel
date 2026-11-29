// All drawing for Ember & Frost: twin-volcano arena, canvas-drawn knights,
// HUD (health bars, timer, round pips), particles and banners. No images.
import { COLORS, FLOOR_Y, H, W } from './config.js';

// ---------- helpers ----------
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'center', weight = 800, font = 'system-ui, sans-serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function outlineText(ctx, s, x, y, size, color, stroke = '#12060a', lw = 8, weight = 900) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// ---------- arena ----------
export function drawArena(ctx, t) {
  // Dusk sky: ember horizon on the left, frost horizon on the right.
  const sky = ctx.createLinearGradient(0, 0, W, 0);
  sky.addColorStop(0, '#3a0d1e');
  sky.addColorStop(0.35, '#1c0b26');
  sky.addColorStop(0.65, '#0e1226');
  sky.addColorStop(1, '#0a1a33');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, FLOOR_Y + 98);

  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 46; i++) {
    const sx = (i * 271.7) % W;
    const sy = (i * 137.3) % 210;
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Low moon, off-centre so it never sits behind the HUD.
  const moon = ctx.createRadialGradient(985, 155, 8, 985, 155, 70);
  moon.addColorStop(0, 'rgba(255,244,214,0.95)');
  moon.addColorStop(0.35, 'rgba(255,244,214,0.35)');
  moon.addColorStop(1, 'rgba(255,244,214,0)');
  ctx.fillStyle = moon;
  ctx.beginPath(); ctx.arc(985, 155, 70, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(985, 155, 28, 0, Math.PI * 2); ctx.fill();

  // Twin volcanoes.
  volcano(ctx, 150, FLOOR_Y, 300, 330, true, t);   // ember (left)
  volcano(ctx, 1130, FLOOR_Y, 300, 330, false, t); // frost (right)

  // Lava pool between the volcanoes, under the floor line.
  const lava = ctx.createLinearGradient(0, FLOOR_Y + 30, 0, H);
  lava.addColorStop(0, '#ff7a1a');
  lava.addColorStop(0.5, '#c22e00');
  lava.addColorStop(1, '#4d0d00');
  ctx.fillStyle = lava;
  ctx.fillRect(0, FLOOR_Y + 30, W, H - FLOOR_Y - 30);
  ctx.fillStyle = 'rgba(255,190,80,0.75)';
  for (let i = 0; i < 12; i++) {
    const bx = 60 + ((i * 107 + Math.sin(t * 0.9 + i * 2.1) * 14) % 1160);
    const by = FLOOR_Y + 52 + (i % 3) * 18;
    ctx.beginPath();
    ctx.ellipse(bx, by, 26 + (i % 4) * 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arena floor: stone slabs with a glowing crack down the middle.
  ctx.fillStyle = '#241c2e';
  ctx.fillRect(0, FLOOR_Y - 6, W, 40);
  ctx.fillStyle = '#31263f';
  ctx.fillRect(0, FLOOR_Y - 6, W, 8);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let x = 80; x < W; x += 130) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR_Y + 2); ctx.lineTo(x - 14, FLOOR_Y + 34); ctx.stroke();
  }
  // Centre crack: lava glow.
  ctx.strokeStyle = '#ff8c2e';
  ctx.lineWidth = 4;
  ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(640, FLOOR_Y + 2);
  ctx.lineTo(618, FLOOR_Y + 16); ctx.lineTo(652, FLOOR_Y + 26); ctx.lineTo(632, FLOOR_Y + 36);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Banners on the floor edges.
  bannerPole(ctx, 60, FLOOR_Y - 6, COLORS.ember, true);
  bannerPole(ctx, 1220, FLOOR_Y - 6, COLORS.frost, false);
}

function volcano(ctx, cx, baseY, w, h, ember, t) {
  const topY = baseY - h;
  const grad = ctx.createLinearGradient(cx - w / 2, topY, cx + w / 2, baseY);
  if (ember) { grad.addColorStop(0, '#7a2418'); grad.addColorStop(1, '#33141a'); }
  else { grad.addColorStop(0, '#22406a'); grad.addColorStop(1, '#12203a'); }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, baseY);
  ctx.lineTo(cx - 34, topY + 26);
  ctx.lineTo(cx + 34, topY + 26);
  ctx.lineTo(cx + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
  // Rim light on the slope facing the arena centre.
  ctx.strokeStyle = ember ? 'rgba(255,140,50,0.35)' : 'rgba(140,200,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + (ember ? 34 : -34), topY + 26);
  ctx.lineTo(cx + (ember ? w / 2 : -w / 2), baseY);
  ctx.stroke();
  // Crater glow.
  const glow = ctx.createRadialGradient(cx, topY + 22, 4, cx, topY + 22, 60);
  if (ember) {
    glow.addColorStop(0, 'rgba(255,170,40,0.95)');
    glow.addColorStop(0.5, 'rgba(255,90,20,0.45)');
  } else {
    glow.addColorStop(0, 'rgba(160,225,255,0.95)');
    glow.addColorStop(0.5, 'rgba(60,160,255,0.4)');
  }
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.ellipse(cx, topY + 22, 60, 22, 0, 0, Math.PI * 2); ctx.fill();
  // Lava / ice flow down the slope.
  ctx.fillStyle = ember ? 'rgba(255,110,20,0.85)' : 'rgba(120,200,255,0.8)';
  ctx.beginPath();
  const sway = Math.sin(t * 1.4 + cx) * 4;
  ctx.moveTo(cx - 26, topY + 30);
  ctx.lineTo(cx - 10 + sway, topY + 120);
  ctx.lineTo(cx + 16 + sway, topY + 120);
  ctx.lineTo(cx + 26, topY + 30);
  ctx.closePath(); ctx.fill();
  // Rising embers / snow motes.
  for (let i = 0; i < 14; i++) {
    const ph = (t * (ember ? 0.25 : 0.12) + i / 14) % 1;
    const px = cx + Math.sin(i * 7.3 + t) * 46 * (1 - ph * 0.4) - 10 + ph * 20;
    const py = topY + 20 - ph * 240;
    ctx.globalAlpha = (1 - ph) * 0.9;
    ctx.fillStyle = ember ? '#ffb347' : '#cfeeff';
    ctx.beginPath(); ctx.arc(px, py, ember ? 2.6 : 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function bannerPole(ctx, x, baseY, color, ember) {
  ctx.strokeStyle = '#1a121f';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - 92); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, baseY - 92); ctx.lineTo(x + 34, baseY - 80); ctx.lineTo(x, baseY - 58);
  ctx.closePath(); ctx.fill();
  // Drawn glyph (no emoji: headless fonts may lack them).
  const gx = x + 11, gy = baseY - 76;
  if (ember) {
    ctx.fillStyle = '#fff2c0';
    ctx.beginPath();
    ctx.moveTo(gx, gy - 9);
    ctx.quadraticCurveTo(gx + 8, gy, gx + 3, gy + 7);
    ctx.quadraticCurveTo(gx - 5, gy + 8, gx - 5, gy);
    ctx.quadraticCurveTo(gx - 3, gy - 5, gx, gy - 9);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let a = 0; a < 3; a++) {
      const ang = (a * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(gx - Math.cos(ang) * 8, gy - Math.sin(ang) * 8);
      ctx.lineTo(gx + Math.cos(ang) * 8, gy + Math.sin(ang) * 8);
      ctx.stroke();
    }
  }
}

// ---------- fighters ----------
function palette(kind) {
  return kind === 'pyra'
    ? { armor: '#c33d12', armorHi: '#ff7a2e', armorLo: '#6e1500', trim: '#ffd166', plume: '#ff9a1f', skin: '#f2c79b', glow: '#ff5a1f' }
    : { armor: '#1f6fb8', armorHi: '#5ec8ff', armorLo: '#0a2f5e', trim: '#bfefff', plume: '#7fe3ff', skin: '#e8d5c0', glow: '#39c6ff' };
}

export function drawFighter(ctx, f, t) {
  const p = palette(f.kind);
  const bob = f.onGround && f.state !== 'walk' ? Math.sin(t * 2.4 + (f.kind === 'pyra' ? 0 : 2)) * 2 : 0;
  const lean = f.state === 'hit' ? -0.22 * f.dir : f.state === 'walk' ? 0.08 * f.dir : 0;
  const koAngle = f.state === 'ko' ? f.koFall * (Math.PI / 2) * 0.94 * f.dir : 0;

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(f.x, FLOOR_Y + 34, 46 * (1 - Math.max(0, (FLOOR_Y - f.y)) / 600), 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y + bob);
  ctx.rotate(lean + koAngle);
  ctx.scale(f.dir * 1.12, 1.12);
  if (f.flash > 0) ctx.globalAlpha = 0.75;

  const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 16 : 0;
  const attacking = f.state === 'attack' && f.move;
  const moveT = attacking ? f.stateT : 0;
  const armReach = attacking ? (f.move === 'jab' ? 34 : 52) * Math.min(1, moveT * 9) : 0;
  const kickReach = attacking && f.move === 'kick' ? 58 * Math.min(1, moveT * 8) : 0;

  // Back leg + front leg.
  ctx.fillStyle = p.armorLo;
  leg(ctx, -14, -legSwing, 0);
  ctx.fillStyle = p.armor;
  leg(ctx, 10, legSwing + kickReach * 0.4, kickReach);

  // Torso (armoured cuirass).
  const torso = ctx.createLinearGradient(0, -148, 0, -70);
  torso.addColorStop(0, p.armorHi); torso.addColorStop(0.55, p.armor); torso.addColorStop(1, p.armorLo);
  ctx.fillStyle = torso;
  rr(ctx, -26, -148, 52, 82, 14); ctx.fill();
  ctx.fillStyle = p.trim;
  ctx.fillRect(-26, -96, 52, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.arc(0, -118, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.trim;
  ctx.beginPath(); ctx.arc(0, -118, 5, 0, Math.PI * 2); ctx.fill();

  // Back arm holding weapon, front arm.
  if (f.kind === 'pyra') drawSword(ctx, p, armReach, attacking);
  else drawStaff(ctx, p, armReach, attacking);

  // Head + helmet.
  ctx.fillStyle = p.skin;
  ctx.beginPath(); ctx.arc(6, -162, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.armor;
  ctx.beginPath(); ctx.arc(4, -165, 18, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = p.armorLo;
  ctx.fillRect(14, -172, 14, 6); // visor slit shadow
  ctx.fillStyle = '#fff';
  ctx.fillRect(18, -170, 8, 3);  // eye glint
  // Plume / crystal crest.
  if (f.kind === 'pyra') {
    ctx.fillStyle = p.plume;
    ctx.beginPath();
    ctx.moveTo(-8, -180); ctx.quadraticCurveTo(2, -206 - Math.sin(t * 6) * 4, 16, -182);
    ctx.quadraticCurveTo(6, -188, -8, -180);
    ctx.fill();
  } else {
    ctx.fillStyle = p.plume;
    ctx.beginPath();
    ctx.moveTo(0, -202); ctx.lineTo(10, -178); ctx.lineTo(-2, -176); ctx.lineTo(6, -196);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, -186); ctx.lineTo(-2, -172); ctx.lineTo(-12, -174); ctx.closePath(); ctx.fill();
  }

  // Blocking shield in front.
  if (f.state === 'block') {
    ctx.fillStyle = p.armorHi;
    ctx.strokeStyle = p.trim; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34, -146); ctx.lineTo(56, -128); ctx.lineTo(52, -84); ctx.lineTo(34, -66);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = p.glow;
    ctx.beginPath(); ctx.arc(44, -106, 6, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
  ctx.globalAlpha = 1;

  // Blast cooldown ring under the fighter, on the floor slab.
  if (f.blastCd > 0 && f.state !== 'ko') {
    const frac = 1 - f.blastCd / 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(f.x, FLOOR_Y + 16, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = p.glow;
    ctx.beginPath(); ctx.arc(f.x, FLOOR_Y + 16, 12, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
  }
}

function leg(ctx, x, swing, lift) {
  ctx.save();
  ctx.translate(x, -72);
  ctx.rotate(swing * 0.02);
  rr(ctx, -8, 0, 16, 66 - lift * 0.4, 6);
  ctx.fill();
  ctx.fillRect(-8, 58 - lift * 0.4, 24, 10); // boot
  ctx.restore();
}

function drawSword(ctx, p, reach, attacking) {
  // Arm.
  ctx.strokeStyle = p.armor; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, -132); ctx.lineTo(26 + reach, -118 + (attacking ? 6 : 0)); ctx.stroke();
  // Sword: hilt + glowing blade.
  const hx = 26 + reach, hy = -118 + (attacking ? 6 : 0);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(attacking ? -0.5 : -0.9);
  ctx.fillStyle = '#3a2412'; ctx.fillRect(-3, -6, 8, 14);
  const blade = ctx.createLinearGradient(0, -58, 0, 6);
  blade.addColorStop(0, '#fff2c0'); blade.addColorStop(0.4, '#ffb347'); blade.addColorStop(1, '#ff5a1f');
  ctx.fillStyle = blade;
  ctx.shadowColor = '#ff7a1f'; ctx.shadowBlur = attacking ? 22 : 10;
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(5, -48); ctx.lineTo(5, 4); ctx.lineTo(-5, 4); ctx.lineTo(-5, -48); ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawStaff(ctx, p, reach, attacking) {
  ctx.strokeStyle = p.armor; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, -132); ctx.lineTo(24 + reach, -120 + (attacking ? 4 : 0)); ctx.stroke();
  const hx = 24 + reach, hy = -120 + (attacking ? 4 : 0);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(attacking ? -0.4 : -0.75);
  ctx.strokeStyle = '#274b73'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -52); ctx.stroke();
  // Frost crystal on top.
  ctx.fillStyle = p.plume;
  ctx.shadowColor = '#7fe3ff'; ctx.shadowBlur = attacking ? 24 : 12;
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(10, -54); ctx.lineTo(0, -44); ctx.lineTo(-10, -54); ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();
}

// ---------- projectiles & particles ----------
export function drawProjectile(ctx, pr, t) {
  const ember = pr.kind === 'pyra';
  const r = pr.size / 2;
  const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, r * 2.2);
  glow.addColorStop(0, ember ? 'rgba(255,220,120,0.95)' : 'rgba(220,245,255,0.95)');
  glow.addColorStop(0.4, ember ? 'rgba(255,110,20,0.8)' : 'rgba(80,180,255,0.8)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(pr.x, pr.y, r * 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ember ? '#ff8c1a' : '#5ec8ff';
  ctx.beginPath(); ctx.arc(pr.x, pr.y, r * 0.75, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(pr.x - r * 0.2, pr.y - r * 0.2, r * 0.3, 0, Math.PI * 2); ctx.fill();
  // Trail.
  ctx.strokeStyle = ember ? 'rgba(255,140,40,0.6)' : 'rgba(120,200,255,0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(pr.x - Math.sign(pr.vx) * r * 2.4, pr.y); ctx.lineTo(pr.x - Math.sign(pr.vx) * r * 0.8, pr.y); ctx.stroke();
}

export function drawParticles(ctx, parts) {
  for (const pt of parts) {
    const a = Math.max(0, pt.life / pt.max);
    ctx.globalAlpha = a;
    if (pt.kind === 'spark') {
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * a + 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (pt.kind === 'ring') {
      ctx.strokeStyle = pt.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * (1 - a) + 4, 0, Math.PI * 2); ctx.stroke();
    } else if (pt.kind === 'dmg') {
      text(ctx, pt.label, pt.x, pt.y, 26, pt.color, 'center', 900);
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- HUD ----------
export function drawHUD(ctx, g) {
  const a = g.p1, b = g.p2;
  // Health bars.
  healthBar(ctx, 40, 26, 480, 30, a.hp, COLORS.ember, COLORS.emberHi, 'left');
  healthBar(ctx, 760, 26, 480, 30, b.hp, COLORS.frost, COLORS.frostHi, 'right');
  // Names + round pips.
  text(ctx, 'PYRA · EMBER KNIGHT', 44, 76, 17, '#ffb347', 'left', 800);
  text(ctx, 'GLACIA · FROST WARDEN', 1236, 76, 17, '#8fdcff', 'right', 800);
  pips(ctx, 44, 96, a.wins, COLORS.ember);
  pips(ctx, 1236, 96, b.wins, COLORS.frost, true);
  // Timer.
  ctx.fillStyle = 'rgba(10,6,16,0.85)';
  ctx.beginPath(); ctx.arc(640, 46, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(640, 46, 34, 0, Math.PI * 2); ctx.stroke();
  text(ctx, String(Math.max(0, Math.ceil(g.timer))), 640, 47, 30, '#fff', 'center', 900);
  text(ctx, 'ROUND ' + g.round, 640, 100, 16, '#e8d5ff', 'center', 800);
  // Controls hint during the fight, on a dark strip so it stays readable.
  if (g.phase === 'fight') {
    ctx.fillStyle = 'rgba(8,4,14,0.72)';
    ctx.fillRect(0, 692, 1280, 28);
    ctx.globalAlpha = 0.9;
    text(ctx, 'P1  A/D move · W jump · S block · F jab · G kick · H blast', 40, 706, 14, '#cfc4de', 'left', 600);
    text(ctx, 'P2  ←/→ move · ↑ jump · ↓ block · K jab · L kick · ; blast', 1240, 706, 14, '#cfc4de', 'right', 600);
    ctx.globalAlpha = 1;
  }
}

function healthBar(ctx, x, y, w, h, hp, color, hi, side) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 8); ctx.fill();
  const frac = Math.max(0, hp / 100);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color); grad.addColorStop(1, hi);
  ctx.fillStyle = grad;
  if (frac > 0.01) {
    if (side === 'left') {
      rr(ctx, x, y, w * frac, h, 6); ctx.fill();
    } else {
      rr(ctx, x + w * (1 - frac), y, w * frac, h, 6); ctx.fill();
    }
  }
  // Low-HP pulse.
  if (hp <= 25 && hp > 0) {
    ctx.strokeStyle = `rgba(255,60,60,${0.4 + 0.4 * Math.sin(Date.now() / 120)})`;
    ctx.lineWidth = 3;
    rr(ctx, x - 3, y - 3, w + 6, h + 6, 8); ctx.stroke();
  }
}

function pips(ctx, x, y, wins, color, right = false) {
  for (let i = 0; i < 2; i++) {
    const px = right ? x - i * 26 : x + i * 26;
    ctx.beginPath(); ctx.arc(px, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? color : 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  }
}

// ---------- banners / screens ----------
export function drawBanner(ctx, g, t) {
  if (g.phase === 'intro') {
    outlineText(ctx, 'ROUND ' + g.round, 640, 300, 64, '#ffd166');
    if (g.phaseT > 0.7) outlineText(ctx, 'FIGHT!', 640, 380, 44, '#ff5a1f');
  } else if (g.phase === 'roundEnd') {
    if (g.roundWinner) outlineText(ctx, 'K.O.!', 640, 300, 84, '#ff3b30');
    else outlineText(ctx, 'TIME!', 640, 300, 84, '#ffd166');
    const name = g.roundWinner ? (g.roundWinner.kind === 'pyra' ? 'PYRA TAKES THE ROUND' : 'GLACIA TAKES THE ROUND') : 'DRAW — NO POINT';
    outlineText(ctx, name, 640, 390, 30, '#fff');
  } else if (g.phase === 'matchEnd') {
    outlineText(ctx, g.winner.kind === 'pyra' ? 'PYRA WINS!' : 'GLACIA WINS!', 640, 280, 76, g.winner.kind === 'pyra' ? '#ffb347' : '#8fdcff');
    outlineText(ctx, `${g.p1.wins} — ${g.p2.wins}`, 640, 360, 40, '#fff');
    text(ctx, 'Press R or click to fight again', 640, 430, 22, '#e8d5ff', 'center', 700);
  }
}

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(8,4,14,0.55)';
  ctx.fillRect(0, 0, W, H);
  outlineText(ctx, 'EMBER & FROST', 640, 190, 72, '#ffd166');
  outlineText(ctx, 'TWIN TITANS DUEL', 640, 268, 40, '#fff');
  text(ctx, 'A two-player arena fight beneath twin volcanoes', 640, 322, 20, '#e8d5ff', 'center', 600);
  // Controls card.
  ctx.fillStyle = 'rgba(12,8,20,0.78)';
  rr(ctx, 340, 360, 600, 190, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 2;
  rr(ctx, 340, 360, 600, 190, 14); ctx.stroke();
  text(ctx, 'PLAYER 1 — PYRA, the Ember Knight', 640, 392, 18, '#ffb347', 'center', 800);
  text(ctx, 'A / D move · W jump · S block · F jab · G kick · H ember blast', 640, 424, 16, '#fff', 'center', 600);
  text(ctx, 'PLAYER 2 — GLACIA, the Frost Warden', 640, 462, 18, '#8fdcff', 'center', 800);
  text(ctx, '← / → move · ↑ jump · ↓ block · K jab · L kick · ; frost blast', 640, 494, 16, '#fff', 'center', 600);
  text(ctx, 'Best of 3 rounds · 60 seconds a round · block to shrug off blows', 640, 528, 15, '#cfc4de', 'center', 600);
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  outlineText(ctx, 'PRESS ENTER OR CLICK TO FIGHT', 640, 610, 26, '#fff');
  ctx.globalAlpha = 1;
}
