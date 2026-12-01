/* ============================================================
   Canvas art — procedural Rebel outpost battlefield
   All game visuals are drawn with the 2D canvas (no assets).
   ============================================================ */

import { DECOR, ENEMY_TYPES, TOWERS, clamp } from './data.js';

const TAU = Math.PI * 2;
const TOWER_ART = 1.32;
const ENEMY_ART = 2.02;

/* ============================================================
   TOWER SKINS
   The same tower silhouettes are re-dressed for every planet.
   Armour, cloth, metal and construction-pad tones shift so a
   Trooper Nest on Hoth reads as snow gear while the Kamino one
   keeps the clean white clone finish.
   ============================================================ */

const TOWER_SKINS = {
  desert: {
    baseOuter: '#574b3a', baseMid: '#7d6a50', baseRim: '#b2946a', baseIn: '#3a332a',
    armor: '#e9ddc2', armorShade: '#b7a582', armorLine: '#8b7759',
    cloth: '#c9a878', clothShade: '#9c7a4c', leather: '#7a5c3b',
    metal: '#9a927f', metalDark: '#5e584a', glow: '#ffcf74',
    trim: '#d8ad66', tarp: '#ad8552', terrain: 'sand',
    fur: '#6b4527', furLight: '#a97d4c', furDark: '#3d2717',
  },
  ice: {
    baseOuter: '#465b68', baseMid: '#6d8794', baseRim: '#b6d3de', baseIn: '#31434d',
    armor: '#eef7fb', armorShade: '#b6cfda', armorLine: '#7f9daa',
    cloth: '#c9dde6', clothShade: '#95b3c0', leather: '#65808d',
    metal: '#a3b6c0', metalDark: '#5f7783', glow: '#bfeaff',
    trim: '#8fd8f0', tarp: '#a9c9d6', terrain: 'snow',
    fur: '#8a9aa3', furLight: '#ccd9de', furDark: '#55646d',
  },
  lava: {
    baseOuter: '#3a2a26', baseMid: '#57403a', baseRim: '#8a5a44', baseIn: '#241a18',
    armor: '#8d8178', armorShade: '#5d544d', armorLine: '#38312c',
    cloth: '#6a4a3c', clothShade: '#4a3028', leather: '#33241f',
    metal: '#7a665a', metalDark: '#42332d', glow: '#ff8a45',
    trim: '#ff7339', tarp: '#7c4430', terrain: 'ember',
    fur: '#4a3a33', furLight: '#826a5c', furDark: '#2a201c',
  },
  forest: {
    baseOuter: '#3f4a32', baseMid: '#5c6a45', baseRim: '#93a56a', baseIn: '#2a3322',
    armor: '#b9c0a0', armorShade: '#89926f', armorLine: '#5e6748',
    cloth: '#7d8a5c', clothShade: '#596440', leather: '#4b5134',
    metal: '#8a8b70', metalDark: '#525542', glow: '#c9f08a',
    trim: '#a9d46a', tarp: '#6f7d4c', terrain: 'moss',
    fur: '#5d5a34', furLight: '#96915a', furDark: '#34321c',
  },
  ocean: {
    baseOuter: '#566a72', baseMid: '#8098a2', baseRim: '#c3dde5', baseIn: '#3c4d54',
    armor: '#f2f8fa', armorShade: '#c4d9e1', armorLine: '#8fb0bd',
    cloth: '#bcd9e4', clothShade: '#8fb6c5', leather: '#6e93a1',
    metal: '#b2c6cf', metalDark: '#6c8792', glow: '#8fe6ff',
    trim: '#7fd8f5', tarp: '#a7ccd9', terrain: 'rain',
    fur: '#5f7a80', furLight: '#98b6bb', furDark: '#37494e',
  },
  canyon: {
    baseOuter: '#4f362c', baseMid: '#744a38', baseRim: '#a9674a', baseIn: '#33231d',
    armor: '#b8a08c', armorShade: '#8a7160', armorLine: '#5d493d',
    cloth: '#a56246', clothShade: '#7a4632', leather: '#573427',
    metal: '#8f7564', metalDark: '#564137', glow: '#ff9a5c',
    trim: '#e8845a', tarp: '#8a4d36', terrain: 'dust',
    fur: '#7a4a32', furLight: '#b17a56', furDark: '#482a1c',
  },
};

function towerSkin(theme) {
  return TOWER_SKINS[theme] || TOWER_SKINS.desert;
}

/* A small clone-trooper figure seen from the game's three-quarter
   top-down angle. Reads as a soldier rather than a blob: helmet dome,
   dark T-visor, armoured chest, shoulder bells and a blaster. */
function drawTrooperFig(ctx, x, y, skin, opts = {}) {
  const s = opts.scale || 1;
  const lvl = opts.level || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // shadow
  ctx.fillStyle = 'rgba(20, 14, 9, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0.8, 2.2, 3.4, 2.0, 0, 0, TAU);
  ctx.fill();

  // legs / boots
  ctx.strokeStyle = skin.armorShade;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-1.2, -1.1); ctx.lineTo(-4.2, -1.8);
  ctx.moveTo(-1.2, 1.1); ctx.lineTo(-4.2, 1.8);
  ctx.stroke();
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-4.0, -1.8); ctx.lineTo(-4.8, -1.8);
  ctx.moveTo(-4.0, 1.8); ctx.lineTo(-4.8, 1.8);
  ctx.stroke();

  // torso armour
  const body = ctx.createLinearGradient(-2.5, -2, 2.5, 2);
  body.addColorStop(0, skin.armor);
  body.addColorStop(0.62, skin.armorShade);
  body.addColorStop(1, skin.armorLine);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(-0.4, 0, 3.1, 2.7, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.armorLine;
  ctx.lineWidth = 0.45;
  ctx.stroke();

  // chest plate seam + belt
  ctx.strokeStyle = 'rgba(40, 38, 34, 0.5)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-0.2, -2.1);
  ctx.lineTo(-0.2, 2.1);
  ctx.stroke();
  ctx.fillStyle = skin.clothShade;
  roundRect(ctx, -2.6, -2.2, 1.0, 4.4, 0.5);
  ctx.fill();

  // shoulder bells
  for (const sy of [-2.5, 2.5]) {
    ctx.fillStyle = skin.armor;
    ctx.beginPath();
    ctx.ellipse(0.4, sy, 1.7, 1.3, sy * 0.12, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = skin.armorLine;
    ctx.lineWidth = 0.4;
    ctx.stroke();
  }
  // rank stripe on one shoulder
  ctx.strokeStyle = skin.trim;
  ctx.lineWidth = lvl >= 3 ? 0.8 : 0.5;
  ctx.beginPath();
  ctx.moveTo(-0.3, -3.35);
  ctx.lineTo(1.1, -3.05);
  ctx.stroke();

  // helmet
  const helm = ctx.createRadialGradient(1.1, -0.9, 0.2, 1.1, -0.9, 3.2);
  helm.addColorStop(0, '#ffffff');
  helm.addColorStop(0.35, skin.armor);
  helm.addColorStop(1, skin.armorShade);
  ctx.fillStyle = helm;
  ctx.beginPath();
  ctx.arc(0.9, 0, 2.55, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.armorLine;
  ctx.lineWidth = 0.4;
  ctx.stroke();

  // T-visor
  ctx.fillStyle = '#1b1d1f';
  ctx.beginPath();
  ctx.moveTo(2.1, -0.65);
  ctx.lineTo(3.3, -0.55);
  ctx.lineTo(3.3, 0.55);
  ctx.lineTo(2.1, 0.65);
  ctx.lineTo(1.7, 0.2);
  ctx.lineTo(1.7, -0.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0d0e0f';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(3.2, 0);
  ctx.lineTo(2.0, 0);
  ctx.stroke();

  // brow trim + breather
  ctx.strokeStyle = skin.trim;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.arc(0.9, 0, 2.55, -0.9, 0.9);
  ctx.stroke();
  ctx.fillStyle = skin.metalDark;
  ctx.beginPath();
  ctx.arc(2.55, 1.15, 0.42, 0, TAU);
  ctx.fill();

  if (opts.backpack) {
    ctx.fillStyle = skin.clothShade;
    roundRect(ctx, -4.3, -1.5, 1.8, 3.0, 0.7);
    ctx.fill();
  }
  if (opts.gun) {
    ctx.strokeStyle = skin.metalDark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(1.4, -0.5);
    ctx.lineTo(6.4, -0.5);
    ctx.stroke();
    ctx.fillStyle = skin.metal;
    roundRect(ctx, 3.6, -1.15, 3.2, 1.3, 0.4);
    ctx.fill();
    ctx.fillStyle = skin.metalDark;
    ctx.fillRect(6.1, -0.85, 0.9, 0.7);
  }
  ctx.restore();
}

/* Mandalorian-style helmet used by the Bounty Hunter tower. */
function drawMandoHelmet(ctx, x, y, r, skin, glow) {
  const helm = ctx.createLinearGradient(x, y - r, x, y + r);
  helm.addColorStop(0, skin.metal);
  helm.addColorStop(0.55, skin.metalDark);
  helm.addColorStop(1, '#2a2622');
  ctx.fillStyle = helm;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.trim;
  ctx.lineWidth = 0.55;
  ctx.stroke();

  // cheek shading
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y + r * 0.25, r * 0.8, 0.6, 2.5);
  ctx.fill();

  // T-visor
  ctx.fillStyle = '#121417';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.78, y - r * 0.22);
  ctx.lineTo(x - r * 0.2, y - r * 0.36);
  ctx.lineTo(x + r * 0.2, y - r * 0.36);
  ctx.lineTo(x + r * 0.78, y - r * 0.22);
  ctx.lineTo(x + r * 0.62, y + r * 0.02);
  ctx.lineTo(x + r * 0.16, y - r * 0.06);
  ctx.lineTo(x + r * 0.12, y + r * 0.55);
  ctx.lineTo(x - r * 0.12, y + r * 0.55);
  ctx.lineTo(x - r * 0.16, y - r * 0.06);
  ctx.lineTo(x - r * 0.62, y + r * 0.02);
  ctx.closePath();
  ctx.fill();
  // visor glint
  ctx.fillStyle = `rgba(255, 231, 180, ${0.35 + glow * 0.35})`;
  ctx.beginPath();
  ctx.ellipse(x + r * 0.34, y - r * 0.24, r * 0.16, r * 0.07, -0.2, 0, TAU);
  ctx.fill();
  // rangefinder
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x + r * 0.55, y - r * 0.72);
  ctx.lineTo(x + r * 0.9, y - r * 1.02);
  ctx.stroke();
  ctx.fillStyle = skin.glow;
  ctx.beginPath();
  ctx.arc(x + r * 0.92, y - r * 1.04, 0.55, 0, TAU);
  ctx.fill();
}

/* Terrain dressing around the construction pad, so each planet's
   towers feel planted in that world's ground. */
function drawPadTerrain(ctx, skin, time, phase) {
  const g = skin.terrain;
  if (g === 'snow') {
    ctx.fillStyle = 'rgba(245, 252, 255, 0.85)';
    for (let i = 0; i < 5; i++) {
      const a = i * 1.9 + 0.4;
      const r = 15.5 + (i % 2) * 1.8;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.62 + 3, 2.6 + (i % 3), 1.2, a, 0, TAU);
      ctx.fill();
    }
  } else if (g === 'moss') {
    ctx.fillStyle = 'rgba(128, 156, 78, 0.7)';
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.2;
      const r = 15.2 + (i % 3) * 1.1;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 0.7 + 2, 1.0 + (i % 2) * 0.5, 0, TAU);
      ctx.fill();
    }
  } else if (g === 'ember') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.3 + phase;
      const r = 15.8 + (i % 2) * 1.6;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.66 + 2.5;
      const glowAmt = 0.35 + Math.sin(time * 3 + i) * 0.2;
      ctx.fillStyle = `rgba(255, 120, 52, ${glowAmt})`;
      ctx.beginPath();
      ctx.arc(px, py, 0.9, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  } else if (g === 'rain') {
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.32)';
    ctx.lineWidth = 0.7;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.5 + 0.3;
      const r = 16.4;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.62 + 3;
      ctx.beginPath();
      ctx.moveTo(px - 1.6, py - 2.2);
      ctx.lineTo(px + 0.3, py + 0.4);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(140, 205, 225, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 2.4, 16, 8.2, 0, 0, TAU);
    ctx.fill();
  } else if (g === 'dust') {
    ctx.fillStyle = 'rgba(180, 96, 64, 0.4)';
    for (let i = 0; i < 7; i++) {
      const a = i * 1.1 + 0.4;
      const r = 15.6 + (i % 3) * 1.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 0.66 + 2.5, 0.9 + (i % 2) * 0.4, 0, TAU);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(226, 193, 137, 0.42)';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.25 + 0.5;
      const r = 15.8 + (i % 2) * 1.5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 0.66 + 2.5, 0.8 + (i % 2) * 0.4, 0, TAU);
      ctx.fill();
    }
  }
}

/* ============================================================
   PLANET THEMES
   Every battlefield is generated from a palette so the same
   procedural pipeline can paint sand, snow, lava or forest floor.
   ============================================================ */

const THEMES = {
  desert: {
    extra: 'desert',
    ground: ['#d8ad72', '#cfa067', '#bf8e58'],
    dunes: [
      { x: -0.05, y: 0.02, w: 0.52, h: 0.28, c: 'rgba(246, 215, 163, 0.24)' },
      { x: 0.45, y: 0.02, w: 0.62, h: 0.22, c: 'rgba(246, 215, 163, 0.17)' },
      { x: 0.03, y: 0.78, w: 0.42, h: 0.30, c: 'rgba(160, 112, 64, 0.15)' },
      { x: 0.55, y: 0.73, w: 0.50, h: 0.34, c: 'rgba(247, 213, 157, 0.14)' },
      { x: 0.33, y: 0.35, w: 0.37, h: 0.23, c: 'rgba(246, 215, 163, 0.10)' },
    ],
    ripple: '126, 85, 45',
    speckleDark: '111, 74, 38',
    speckleLight: '250, 226, 174',
    pathShadow: 'rgba(79, 48, 23, 0.20)',
    pathBank: '#9c6a3b',
    pathFill: ['#e8c48c', '#edcc95', '#e3bb80'],
    pathHi: 'rgba(255, 233, 184, 0.22)',
    track: 'rgba(129, 84, 41, 0.17)',
    scrub: '105, 108, 54',
    caveRim: ['#9d7347', '#7b5534', '#5f4127'],
    caveDark: ['#120d08', '#24190f'],
    caveLip: 'rgba(226, 184, 122, 0.34)',
    caveEdge: 'rgba(58, 36, 17, 0.55)',
    caveStyle: 'rock',
    rock: ['#a67c51', '#7a5738', '#5e422b'],
    rockLit: 'rgba(232, 193, 137, 0.26)',
    rockShadow: 'rgba(53, 31, 13, 0.30)',
    pebbleShadow: 'rgba(86, 57, 32, 0.26)',
    pebble: ['#aa7a4b', '#8c613a'],
    pebbleLit: 'rgba(247, 216, 165, 0.32)',
    pad: '#9b9790',
    padEdge: '#6e6a63',
    dome: ['#c9c3b8', '#8f8b82', '#5d5a53'],
    vignette: 'rgba(46, 26, 9, 0.30)',
    ambient: { mode: 'dust', color: 'rgba(255, 233, 185, 0.35)', density: 1 },
  },
  ice: {
    extra: 'ice',
    ground: ['#d3e7ef', '#accaD7', '#83a7b8'],
    dunes: [
      { x: -0.04, y: 0.00, w: 0.56, h: 0.30, c: 'rgba(255, 255, 255, 0.42)' },
      { x: 0.40, y: 0.03, w: 0.68, h: 0.24, c: 'rgba(255, 255, 255, 0.28)' },
      { x: 0.00, y: 0.76, w: 0.48, h: 0.34, c: 'rgba(74, 120, 142, 0.18)' },
      { x: 0.52, y: 0.70, w: 0.54, h: 0.38, c: 'rgba(255, 255, 255, 0.22)' },
      { x: 0.30, y: 0.34, w: 0.40, h: 0.26, c: 'rgba(240, 252, 255, 0.20)' },
    ],
    ripple: '104, 146, 168',
    speckleDark: '78, 118, 138',
    speckleLight: '255, 255, 255',
    pathShadow: 'rgba(42, 78, 98, 0.24)',
    pathBank: '#7d9dae',
    pathFill: ['#e8f4f8', '#d8eaf1', '#c3dbe4'],
    pathHi: 'rgba(255, 255, 255, 0.50)',
    track: 'rgba(104, 142, 160, 0.20)',
    scrub: '118, 150, 128',
    caveRim: ['#dcecf2', '#a8c8d4', '#7ea3b2'],
    caveDark: ['#081923', '#16303e'],
    caveLip: 'rgba(224, 248, 255, 0.55)',
    caveEdge: 'rgba(58, 100, 122, 0.55)',
    caveStyle: 'ice',
    rock: ['#c7dde6', '#96b8c6', '#6d93a4'],
    rockLit: 'rgba(255, 255, 255, 0.50)',
    rockShadow: 'rgba(48, 88, 108, 0.28)',
    pebbleShadow: 'rgba(58, 98, 118, 0.22)',
    pebble: ['#a4c0cc', '#82a4b3'],
    pebbleLit: 'rgba(255, 255, 255, 0.42)',
    pad: '#a9bcc4',
    padEdge: '#6f8895',
    dome: ['#dbe8ec', '#9fb4bd', '#65808c'],
    vignette: 'rgba(12, 30, 44, 0.34)',
    ambient: { mode: 'snow', color: 'rgba(255, 255, 255, 0.85)', density: 1.7 },
  },
  lava: {
    extra: 'lava',
    ground: ['#3a2824', '#291b18', '#180f0e'],
    dunes: [
      { x: -0.05, y: 0.00, w: 0.56, h: 0.26, c: 'rgba(134, 76, 56, 0.30)' },
      { x: 0.42, y: 0.02, w: 0.64, h: 0.22, c: 'rgba(92, 50, 38, 0.26)' },
      { x: 0.02, y: 0.78, w: 0.46, h: 0.32, c: 'rgba(255, 96, 30, 0.10)' },
      { x: 0.52, y: 0.72, w: 0.54, h: 0.36, c: 'rgba(255, 120, 40, 0.08)' },
      { x: 0.32, y: 0.36, w: 0.38, h: 0.24, c: 'rgba(152, 82, 58, 0.14)' },
    ],
    ripple: '168, 88, 56',
    speckleDark: '10, 6, 5',
    speckleLight: '255, 130, 60',
    pathShadow: 'rgba(0, 0, 0, 0.48)',
    pathBank: '#130c0a',
    pathFill: ['#4b3933', '#3a2b27', '#2a1e1b'],
    pathHi: 'rgba(255, 142, 58, 0.30)',
    track: 'rgba(8, 5, 4, 0.34)',
    scrub: '96, 62, 42',
    caveRim: ['#5a3325', '#3c2018', '#24120e'],
    caveDark: ['#ff6a1a', '#7a1f08'],
    caveLip: 'rgba(255, 146, 64, 0.55)',
    caveEdge: 'rgba(18, 8, 6, 0.75)',
    caveStyle: 'lava',
    rock: ['#4c3731', '#332420', '#211614'],
    rockLit: 'rgba(255, 120, 60, 0.24)',
    rockShadow: 'rgba(0, 0, 0, 0.50)',
    pebbleShadow: 'rgba(0, 0, 0, 0.35)',
    pebble: ['#4e3a32', '#33251f'],
    pebbleLit: 'rgba(255, 130, 70, 0.32)',
    pad: '#635550',
    padEdge: '#31241f',
    dome: ['#a28f86', '#675650', '#3d302b'],
    vignette: 'rgba(14, 5, 3, 0.52)',
    ambient: { mode: 'ember', color: 'rgba(255, 150, 70, 0.9)', density: 1.25 },
  },
  forest: {
    extra: 'forest',
    ground: ['#405733', '#314827', '#24371d'],
    dunes: [
      { x: -0.05, y: 0.00, w: 0.58, h: 0.28, c: 'rgba(198, 220, 130, 0.16)' },
      { x: 0.42, y: 0.02, w: 0.66, h: 0.24, c: 'rgba(148, 190, 96, 0.11)' },
      { x: 0.00, y: 0.76, w: 0.48, h: 0.32, c: 'rgba(8, 22, 8, 0.30)' },
      { x: 0.52, y: 0.72, w: 0.54, h: 0.36, c: 'rgba(180, 215, 110, 0.10)' },
      { x: 0.30, y: 0.36, w: 0.40, h: 0.24, c: 'rgba(14, 32, 12, 0.22)' },
    ],
    ripple: '120, 152, 88',
    speckleDark: '20, 35, 15',
    speckleLight: '188, 216, 128',
    pathShadow: 'rgba(8, 18, 6, 0.38)',
    pathBank: '#4c3b25',
    pathFill: ['#8f7649', '#7b633c', '#66512f'],
    pathHi: 'rgba(226, 204, 144, 0.28)',
    track: 'rgba(50, 36, 18, 0.28)',
    scrub: '118, 160, 80',
    caveRim: ['#706b5d', '#4d4a3f', '#35332b'],
    caveDark: ['#060c07', '#12200f'],
    caveLip: 'rgba(184, 204, 144, 0.32)',
    caveEdge: 'rgba(18, 28, 14, 0.62)',
    caveStyle: 'bunker',
    rock: ['#5f6d54', '#45513e', '#2f3929'],
    rockLit: 'rgba(184, 214, 142, 0.22)',
    rockShadow: 'rgba(8, 16, 6, 0.42)',
    pebbleShadow: 'rgba(8, 16, 6, 0.30)',
    pebble: ['#5d6c4e', '#46543b'],
    pebbleLit: 'rgba(192, 216, 152, 0.26)',
    pad: '#7d8178',
    padEdge: '#4f544c',
    dome: ['#b4bcae', '#7d8778', '#525b4d'],
    vignette: 'rgba(5, 16, 6, 0.46)',
    ambient: { mode: 'mote', color: 'rgba(220, 255, 170, 0.40)', density: 1 },
  },
  ocean: {
    extra: 'ocean',
    ground: ['#0a2233', '#07182a', '#04101d'],
    dunes: [
      { x: -0.05, y: 0.00, w: 0.58, h: 0.28, c: 'rgba(96, 168, 205, 0.13)' },
      { x: 0.42, y: 0.02, w: 0.66, h: 0.24, c: 'rgba(72, 138, 178, 0.11)' },
      { x: 0.00, y: 0.74, w: 0.50, h: 0.34, c: 'rgba(2, 8, 17, 0.36)' },
      { x: 0.52, y: 0.70, w: 0.54, h: 0.38, c: 'rgba(110, 186, 220, 0.07)' },
      { x: 0.30, y: 0.36, w: 0.40, h: 0.26, c: 'rgba(120, 196, 228, 0.06)' },
    ],
    ripple: '150, 214, 240',
    speckleDark: '2, 9, 16',
    speckleLight: '178, 230, 250',
    pathShadow: 'rgba(0, 8, 16, 0.50)',
    pathBank: '#5b7284',
    pathFill: ['#e9f0f4', '#ccd9e0', '#a9bcc7'],
    pathHi: 'rgba(255, 255, 255, 0.6)',
    track: 'rgba(92, 116, 132, 0.28)',
    scrub: '130, 190, 210',
    caveRim: ['#dbe7ee', '#aebdc7', '#7c8f9c'],
    caveDark: ['#041220', '#0b2233'],
    caveLip: 'rgba(190, 235, 255, 0.65)',
    caveEdge: 'rgba(74, 112, 136, 0.6)',
    caveStyle: 'hangar',
    rock: ['#b9c6ce', '#8fa0ab', '#667885'],
    rockLit: 'rgba(236, 250, 255, 0.55)',
    rockShadow: 'rgba(6, 18, 28, 0.38)',
    pebbleShadow: 'rgba(4, 14, 24, 0.32)',
    pebble: ['#9fb3c0', '#7b909e'],
    pebbleLit: 'rgba(230, 248, 255, 0.5)',
    pad: '#dbe6ec',
    padEdge: '#94a7b3',
    dome: ['#eef4f7', '#c3d2da', '#8ba0ad'],
    vignette: 'rgba(2, 8, 16, 0.54)',
    ambient: { mode: 'rain', color: 'rgba(196, 230, 245, 0.55)', density: 8 },
  },
  canyon: {
    extra: 'canyon',
    ground: ['#a9542c', '#8d3e22', '#6d2d18'],
    dunes: [
      { x: -0.05, y: 0.00, w: 0.56, h: 0.30, c: 'rgba(244, 150, 84, 0.20)' },
      { x: 0.42, y: 0.02, w: 0.66, h: 0.24, c: 'rgba(232, 118, 58, 0.14)' },
      { x: 0.00, y: 0.76, w: 0.48, h: 0.34, c: 'rgba(62, 21, 12, 0.28)' },
      { x: 0.52, y: 0.70, w: 0.54, h: 0.38, c: 'rgba(247, 162, 92, 0.10)' },
      { x: 0.30, y: 0.36, w: 0.40, h: 0.26, c: 'rgba(180, 74, 38, 0.12)' },
    ],
    ripple: '222, 128, 72',
    speckleDark: '54, 18, 10',
    speckleLight: '255, 190, 124',
    pathShadow: 'rgba(48, 14, 7, 0.32)',
    pathBank: '#6f2b16',
    pathFill: ['#bd6237', '#ad502d', '#8f3d21'],
    pathHi: 'rgba(255, 171, 108, 0.24)',
    track: 'rgba(75, 28, 14, 0.26)',
    scrub: '174, 112, 54',
    caveRim: ['#c06738', '#8a3b20', '#5b2414'],
    caveDark: ['#180806', '#30110a'],
    caveLip: 'rgba(255, 173, 102, 0.4)',
    caveEdge: 'rgba(50, 16, 8, 0.75)',
    caveStyle: 'canyon',
    rock: ['#b65b32', '#8b3a20', '#622715'],
    rockLit: 'rgba(255, 184, 116, 0.3)',
    rockShadow: 'rgba(42, 12, 6, 0.42)',
    pebbleShadow: 'rgba(48, 15, 8, 0.34)',
    pebble: ['#a04a2a', '#7a311b'],
    pebbleLit: 'rgba(255, 186, 122, 0.34)',
    pad: '#8e6a52',
    padEdge: '#503527',
    dome: ['#ba7a54', '#81543b', '#4d3123'],
    vignette: 'rgba(38, 10, 4, 0.46)',
    ambient: { mode: 'dust', color: 'rgba(255, 170, 102, 0.42)', density: 1.5 },
  },
};

export function getTheme(name) {
  return THEMES[name] || THEMES.desert;
}

export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function tracePoints(ctx, pts) {
  if (!pts.length) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
}

function offsetPath(pts, off) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    let dx = next[0] - prev[0];
    let dy = next[1] - prev[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l; dy /= l;
    out.push([p[0] - dy * off, p[1] + dx * off]);
  }
  return out;
}

/* ============================================================
   KAMINO — storm ocean and Tipoca City bridge network
   ============================================================ */

/* Dark, rain-lashed water: rolling swells, deep troughs and whitecaps. */
function drawKaminoOcean(ctx, w, h, S, rng, pathPts) {
  ctx.save();
  ctx.lineCap = 'round';

  // deep troughs first, so the swell highlights ride on top of them
  for (let i = 0; i < 11; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const rx = (120 + rng() * 240) * S;
    const ry = rx * (0.16 + rng() * 0.2);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
    g.addColorStop(0, 'rgba(1, 7, 14, 0.3)');
    g.addColorStop(1, 'rgba(1, 7, 14, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (rng() - 0.5) * 0.35, 0, TAU);
    ctx.fill();
  }

  // long storm swells
  for (let i = 0; i < 30; i++) {
    const x = rng() * w;
    const y = rng() * h;
    if (distanceToPath(x, y, pathPts) < 34 * S) continue;
    const len = (90 + rng() * 280) * S;
    const amp = (4 + rng() * 11) * S;
    ctx.strokeStyle = `rgba(140, 205, 232, ${0.035 + rng() * 0.07})`;
    ctx.lineWidth = (0.9 + rng() * 3.2) * S;
    ctx.beginPath();
    ctx.moveTo(x - len * 0.5, y);
    ctx.bezierCurveTo(x - len * 0.2, y - amp, x + len * 0.2, y + amp, x + len * 0.5, y);
    ctx.stroke();
  }

  // scattered whitecaps
  for (let i = 0; i < 190; i++) {
    const x = rng() * w;
    const y = rng() * h;
    if (distanceToPath(x, y, pathPts) < 30 * S) continue;
    const len = (3 + rng() * 12) * S;
    ctx.strokeStyle = `rgba(212, 241, 252, ${0.05 + rng() * 0.14})`;
    ctx.lineWidth = (0.55 + rng() * 1.05) * S;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y - 1.6 * S, x + len, y);
    ctx.stroke();
  }

  // cold storm light bleeding in from the horizon
  const glow = ctx.createRadialGradient(w * 0.82, -h * 0.12, 0, w * 0.82, -h * 0.12, Math.max(w, h) * 0.85);
  glow.addColorStop(0, 'rgba(146, 216, 246, 0.11)');
  glow.addColorStop(0.5, 'rgba(96, 172, 214, 0.035)');
  glow.addColorStop(1, 'rgba(96, 172, 214, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/* Clean white-and-steel platform bridges joining circular landing pads. */
function drawKaminoBridges(ctx, w, h, S, pathPts, pw, pads) {
  if (!pathPts.length) return;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // shadow cast onto the water
  tracePoints(ctx, offsetPath(pathPts, 6 * S));
  ctx.strokeStyle = 'rgba(0, 9, 18, 0.5)';
  ctx.lineWidth = pw + 21 * S;
  ctx.stroke();

  // outer metallic edge girder
  tracePoints(ctx, pathPts);
  ctx.strokeStyle = '#8fa3b1';
  ctx.lineWidth = pw + 10 * S;
  ctx.stroke();
  tracePoints(ctx, pathPts);
  ctx.strokeStyle = '#dbe6ec';
  ctx.lineWidth = pw + 5 * S;
  ctx.stroke();

  // clean deck
  const deck = ctx.createLinearGradient(0, 0, w, h);
  deck.addColorStop(0, '#f4f8fa');
  deck.addColorStop(0.45, '#dfe8ed');
  deck.addColorStop(1, '#bcccd5');
  tracePoints(ctx, pathPts);
  ctx.strokeStyle = deck;
  ctx.lineWidth = pw;
  ctx.stroke();

  // border rails
  for (const side of [-1, 1]) {
    tracePoints(ctx, offsetPath(pathPts, side * (pw / 2 - 3 * S)));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2.4 * S;
    ctx.stroke();
    tracePoints(ctx, offsetPath(pathPts, side * (pw / 2 - 5.4 * S)));
    ctx.strokeStyle = 'rgba(112, 138, 154, 0.35)';
    ctx.lineWidth = 1 * S;
    ctx.stroke();
  }

  // centre guide stripe
  tracePoints(ctx, pathPts);
  ctx.setLineDash([10 * S, 16 * S]);
  ctx.strokeStyle = 'rgba(120, 148, 165, 0.38)';
  ctx.lineWidth = 1.8 * S;
  ctx.stroke();
  ctx.setLineDash([]);

  // transverse deck seams
  let run = 0;
  for (let i = 1; i < pathPts.length; i++) {
    const a = pathPts[i - 1];
    const b = pathPts[i];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / (seg || 1);
    const dy = (b[1] - a[1]) / (seg || 1);
    const nx = -dy;
    const ny = dx;
    run += seg;
    const step = 27 * S;
    while (run >= step) {
      run -= step;
      const px = b[0] - dx * run;
      const py = b[1] - dy * run;
      ctx.strokeStyle = 'rgba(104, 132, 150, 0.34)';
      ctx.lineWidth = 1.1 * S;
      ctx.beginPath();
      ctx.moveTo(px - nx * pw * 0.46, py - ny * pw * 0.46);
      ctx.lineTo(px + nx * pw * 0.46, py + ny * pw * 0.46);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.moveTo(px - nx * pw * 0.46 + dx * 1.6 * S, py - ny * pw * 0.46 + dy * 1.6 * S);
      ctx.lineTo(px + nx * pw * 0.46 + dx * 1.6 * S, py + ny * pw * 0.46 + dy * 1.6 * S);
      ctx.stroke();
    }
  }

  // glowing edge marker lights
  ctx.save();
  ctx.shadowColor = 'rgba(130, 224, 255, 0.9)';
  ctx.shadowBlur = 7 * S;
  run = 0;
  for (let i = 1; i < pathPts.length; i++) {
    const a = pathPts[i - 1];
    const b = pathPts[i];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    run += seg;
    if (run < 52 * S) continue;
    run = 0;
    const dx = (b[0] - a[0]) / (seg || 1);
    const dy = (b[1] - a[1]) / (seg || 1);
    for (const side of [-1, 1]) {
      ctx.fillStyle = 'rgba(168, 240, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(b[0] - dy * (pw * 0.5 + 2 * S) * side, b[1] + dx * (pw * 0.5 + 2 * S) * side, 1.5 * S, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();

  // circular landing pads at every bridge junction
  for (const pad of pads) {
    const cx = pad[0] * w;
    const cy = pad[1] * h;
    const r = Math.max(pw * 1.03, 24 * S);

    ctx.fillStyle = 'rgba(0, 10, 20, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx + 4 * S, cy + 6 * S, r * 1.06, r * 1.06, 0, 0, TAU);
    ctx.fill();

    // outer steel rim
    const rim = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.2, cx, cy, r);
    rim.addColorStop(0, '#f6fafc');
    rim.addColorStop(0.62, '#d3dfe6');
    rim.addColorStop(1, '#93a7b3');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#7e93a0';
    ctx.lineWidth = 1.8 * S;
    ctx.stroke();

    // inset deck and ring markings
    ctx.fillStyle = '#c6d5dd';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.82, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 1.6 * S;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.66, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(108, 138, 156, 0.45)';
    ctx.lineWidth = 1.2 * S;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.5, 0, TAU);
    ctx.stroke();

    // landing chevrons
    ctx.strokeStyle = 'rgba(120, 150, 168, 0.4)';
    ctx.lineWidth = 1.4 * S;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.56, cy + Math.sin(a) * r * 0.56);
      ctx.lineTo(cx + Math.cos(a) * r * 0.76, cy + Math.sin(a) * r * 0.76);
      ctx.stroke();
    }

    // cool running lights around the rim
    ctx.save();
    ctx.shadowColor = 'rgba(140, 228, 255, 0.85)';
    ctx.shadowBlur = 6 * S;
    ctx.fillStyle = 'rgba(186, 245, 255, 0.9)';
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + 0.3;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92, 1.35 * S, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/* ============================================================
   GEONOSIS — red canyon floor and Separatist foundry works
   ============================================================ */

/* Layered red sandstone butte seen from above. */
function drawCanyonSpire(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);

  // long shadow cast toward the lower right
  ctx.fillStyle = 'rgba(46, 12, 6, 0.36)';
  ctx.beginPath();
  ctx.ellipse(r * 0.26, r * 0.34, r * 1.22, r * 0.68, 0.14, 0, TAU);
  ctx.fill();

  // eroded outer skirt
  const skirt = ctx.createLinearGradient(-r, -r, r, r);
  skirt.addColorStop(0, '#b45a31');
  skirt.addColorStop(0.52, '#8b3a20');
  skirt.addColorStop(1, '#5c2313');
  ctx.fillStyle = skirt;
  ctx.beginPath();
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const rr = r * (0.82 + rng() * 0.32);
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr * 0.72;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(57, 18, 8, 0.72)';
  ctx.lineWidth = 0.9 * S;
  ctx.stroke();

  // stacked rock shelves with sunlit lips
  for (let layer = 0; layer < 3; layer++) {
    const t = 1 - layer * 0.19;
    const lr = r * (0.72 - layer * 0.14);
    const lx = -r * 0.08 + layer * r * 0.045;
    const ly = -r * 0.11 + layer * r * 0.035;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(layer * 0.2 - 0.12);
    const g = ctx.createRadialGradient(-lr * 0.35, -lr * 0.4, lr * 0.1, 0, 0, lr);
    g.addColorStop(0, layer === 2 ? '#e1864d' : '#c96a3c');
    g.addColorStop(0.58, layer === 2 ? '#b9562d' : '#9e4525');
    g.addColorStop(1, '#6a2916');
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      const rr = lr * (0.76 + rng() * 0.3) * t;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr * 0.7;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(69, 22, 10, 0.6)';
    ctx.lineWidth = 0.65 * S;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 186, 120, 0.3)';
    ctx.lineWidth = 1.1 * S;
    ctx.beginPath();
    ctx.arc(0, 0, lr * 0.66, -2.7, -1.2);
    ctx.stroke();
    ctx.restore();
  }

  // sediment strata and cracks
  ctx.strokeStyle = 'rgba(79, 25, 11, 0.42)';
  ctx.lineWidth = 0.7 * S;
  for (let i = 0; i < 4; i++) {
    const yy = -r * 0.32 + i * r * 0.19;
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, yy);
    ctx.quadraticCurveTo(0, yy - r * 0.09, r * 0.6, yy + r * 0.03);
    ctx.stroke();
  }
  ctx.restore();
}

/* A run of sealed foundry pipe lying across the canyon floor. */
function drawFoundryPipe(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  const ang = (rng() - 0.5) * 0.55;
  ctx.rotate(ang);

  const len = r * 2.9;
  const wide = r * 0.31;

  // ground shadow
  ctx.fillStyle = 'rgba(42, 12, 6, 0.34)';
  ctx.beginPath();
  ctx.ellipse(r * 0.12, wide * 0.85, len * 0.54, wide * 1.2, 0, 0, TAU);
  ctx.fill();

  // support saddles
  ctx.fillStyle = '#34231c';
  for (const sx of [-len * 0.3, len * 0.3]) {
    roundRect(ctx, sx - r * 0.18, -wide * 1.15, r * 0.36, wide * 2.3, 1.5 * S);
    ctx.fill();
  }

  // main pipe body
  const body = ctx.createLinearGradient(0, -wide, 0, wide);
  body.addColorStop(0, '#9aa7a1');
  body.addColorStop(0.28, '#66766f');
  body.addColorStop(0.62, '#3c4a45');
  body.addColorStop(1, '#212b28');
  ctx.fillStyle = body;
  roundRect(ctx, -len * 0.5, -wide * 0.72, len, wide * 1.44, wide * 0.72);
  ctx.fill();
  ctx.strokeStyle = '#1a211f';
  ctx.lineWidth = 0.85 * S;
  ctx.stroke();

  // second smaller conduit riding alongside
  ctx.fillStyle = '#4b5a54';
  roundRect(ctx, -len * 0.46, wide * 0.82, len * 0.9, wide * 0.62, wide * 0.3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(13, 19, 17, 0.9)';
  ctx.lineWidth = 0.6 * S;
  ctx.stroke();

  // coupling rings and rivets
  for (const t of [-0.3, 0, 0.3]) {
    const cx = len * t;
    ctx.strokeStyle = 'rgba(27, 36, 33, 0.9)';
    ctx.lineWidth = 1.3 * S;
    ctx.beginPath();
    ctx.moveTo(cx, -wide * 0.8);
    ctx.lineTo(cx, wide * 0.8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(197, 211, 201, 0.3)';
    ctx.lineWidth = 0.5 * S;
    ctx.beginPath();
    ctx.moveTo(cx + 1.1 * S, -wide * 0.75);
    ctx.lineTo(cx + 1.1 * S, wide * 0.75);
    ctx.stroke();
    ctx.fillStyle = 'rgba(207, 219, 208, 0.32)';
    for (const sy of [-0.55, 0.55]) {
      ctx.beginPath();
      ctx.arc(cx, wide * sy, 0.55 * S, 0, TAU);
      ctx.fill();
    }
  }

  // pale top highlight and a hot amber status lamp
  ctx.strokeStyle = 'rgba(226, 236, 225, 0.34)';
  ctx.lineWidth = Math.max(0.7 * S, wide * 0.12);
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, -wide * 0.38);
  ctx.lineTo(len * 0.44, -wide * 0.38);
  ctx.stroke();
  ctx.save();
  ctx.shadowColor = 'rgba(255, 160, 60, 0.9)';
  ctx.shadowBlur = 6 * S;
  ctx.fillStyle = 'rgba(255, 190, 92, 0.95)';
  ctx.beginPath();
  ctx.arc(len * 0.46, 0, 1.25 * S, 0, TAU);
  ctx.fill();
  ctx.restore();

  // scorch marks under the joints
  ctx.fillStyle = 'rgba(46, 16, 8, 0.35)';
  for (const t of [-0.24, 0.24]) {
    ctx.beginPath();
    ctx.ellipse(len * t, wide * 1.15, r * 0.52, wide * 0.35, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/* Ground-level canyon strata, cracked hardpan and eroded shelves. */
function drawGeonosisTerrain(ctx, w, h, S, rng, pathPts) {
  ctx.save();

  // wind-scoured sandstone bands
  ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const y0 = (0.04 + i * 0.105) * h + (rng() - 0.5) * 20 * S;
    const x0 = -0.08 * w;
    const amp = (12 + rng() * 26) * S;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(
      w * 0.26, y0 - amp,
      w * 0.62, y0 + amp * 0.9,
      w * 1.08, y0 - amp * 0.35,
    );
    ctx.strokeStyle = `rgba(${i % 3 === 0 ? '246, 164, 98' : '92, 30, 14'}, ${i % 3 === 0 ? 0.08 : 0.11})`;
    ctx.lineWidth = (7 + rng() * 13) * S;
    ctx.stroke();
  }

  // broken rock shelves and flat mesa ledges
  const shelves = [
    [0.080, 0.235, 0.060], [0.245, 0.205, 0.044], [0.505, 0.105, 0.050],
    [0.705, 0.185, 0.040], [0.905, 0.235, 0.046], [0.120, 0.535, 0.043],
    [0.305, 0.435, 0.034], [0.860, 0.475, 0.038], [0.455, 0.735, 0.036],
    [0.075, 0.825, 0.040], [0.690, 0.825, 0.034], [0.965, 0.705, 0.036],
  ];
  for (const [nx, ny, nr] of shelves) {
    const x = nx * w;
    const y = ny * h;
    const r = nr * Math.min(w, h);
    if (distanceToPath(x, y, pathPts) < 44 * S + r) continue;
    drawCanyonSpire(ctx, x, y, r, S, rng);
  }

  // cracked hardpan plates
  for (let i = 0; i < 14; i++) {
    const x = rng() * w;
    const y = rng() * h;
    if (distanceToPath(x, y, pathPts) < 52 * S) continue;
    const rx = (18 + rng() * 48) * S;
    const ry = rx * (0.4 + rng() * 0.25);
    const rot = rng() * TAU;
    ctx.fillStyle = `rgba(73, 24, 11, ${0.08 + rng() * 0.08})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(59, 18, 8, 0.2)';
    ctx.lineWidth = 0.65 * S;
    for (let c = 0; c < 7; c++) {
      const a = rng() * TAU;
      const cr = rx * (0.18 + rng() * 0.66);
      const cx = x + Math.cos(a) * cr;
      const cy = y + Math.sin(a) * cr * 0.55;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + (rng() - 0.5) * 20 * S, cy + (rng() - 0.5) * 13 * S);
      ctx.stroke();
    }
  }

  // loose scree and dry scrub
  for (let i = 0; i < 64; i++) {
    const x = rng() * w;
    const y = rng() * h;
    if (distanceToPath(x, y, pathPts) < 34 * S) continue;
    const a = rng() * TAU;
    const s = (1.2 + rng() * 2.8) * S;
    ctx.fillStyle = rng() > 0.45 ? 'rgba(96, 35, 17, 0.34)' : 'rgba(255, 176, 108, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x, y, s, s * (0.42 + rng() * 0.3), a, 0, TAU);
    ctx.fill();
  }
  for (let i = 0; i < 26; i++) {
    const x = rng() * w;
    const y = rng() * h;
    if (distanceToPath(x, y, pathPts) < 40 * S) continue;
    ctx.strokeStyle = `rgba(138, 105, 53, ${0.16 + rng() * 0.14})`;
    ctx.lineWidth = 0.8 * S;
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(x, y + 1.5 * S);
      ctx.quadraticCurveTo(x + b * 2.8 * S, y - 2.6 * S, x + b * (4.0 + rng() * 2.2) * S, y - (5.2 + rng() * 2.4) * S);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/* Large industrial foundry silhouettes and pipe runs around the canyon. */
function drawGeonosisFoundry(ctx, w, h, S, pathPts) {
  const rng = mulberry32(0x3d91e7);
  const m = Math.min(w, h);

  // main foundry deck along the north rim
  const deckX = 0.715 * w;
  const deckY = 0.075 * h;
  const deckW = 0.255 * w;
  const deckH = 0.085 * h;
  ctx.save();
  ctx.fillStyle = 'rgba(36, 13, 7, 0.42)';
  roundRect(ctx, deckX - deckW * 0.5 + 5 * S, deckY - deckH * 0.5 + 7 * S, deckW, deckH, 6 * S);
  ctx.fill();
  const deck = ctx.createLinearGradient(0, deckY - deckH, 0, deckY + deckH);
  deck.addColorStop(0, '#645a50');
  deck.addColorStop(0.5, '#3b3832');
  deck.addColorStop(1, '#24231f');
  ctx.fillStyle = deck;
  roundRect(ctx, deckX - deckW * 0.5, deckY - deckH * 0.5, deckW, deckH, 6 * S);
  ctx.fill();
  ctx.strokeStyle = '#171613';
  ctx.lineWidth = 1.2 * S;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(191, 179, 159, 0.18)';
  ctx.lineWidth = 0.55 * S;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(deckX - deckW * 0.5 + (deckW * i) / 7, deckY - deckH * 0.42);
    ctx.lineTo(deckX - deckW * 0.5 + (deckW * i) / 7, deckY + deckH * 0.42);
    ctx.stroke();
  }

  // overhead pipe manifold
  for (const off of [-0.028, -0.008, 0.014]) {
    const py = deckY + off * h;
    ctx.strokeStyle = '#1d211f';
    ctx.lineWidth = 5 * S;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0.575 * w, py);
    ctx.lineTo(0.845 * w, py + 2 * S);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(155, 170, 159, 0.36)';
    ctx.lineWidth = 1.1 * S;
    ctx.beginPath();
    ctx.moveTo(0.575 * w, py - 1.7 * S);
    ctx.lineTo(0.845 * w, py + 0.3 * S);
    ctx.stroke();
  }

  // tank farm and vent stacks on the deck
  for (const [tx, ty, tr] of [
    [0.660, 0.058, 0.026], [0.742, 0.050, 0.020], [0.808, 0.070, 0.024], [0.882, 0.048, 0.017],
  ]) {
    const x = tx * w;
    const y = ty * h;
    const r = tr * m;
    ctx.fillStyle = 'rgba(24, 9, 5, 0.4)';
    ctx.beginPath();
    ctx.ellipse(x + r * 0.18, y + r * 0.24, r * 1.08, r * 0.82, 0, 0, TAU);
    ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.38, r * 0.1, x, y, r);
    g.addColorStop(0, '#8b857a');
    g.addColorStop(0.5, '#555049');
    g.addColorStop(1, '#292723');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#161411';
    ctx.lineWidth = 1 * S;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(207, 195, 174, 0.22)';
    ctx.lineWidth = 0.55 * S;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.62, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 166, 62, 0.85)';
    ctx.shadowColor = 'rgba(255, 138, 38, 0.8)';
    ctx.shadowBlur = 5 * S;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.16, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // conveyor gantry climbing away toward the east
  ctx.strokeStyle = 'rgba(31, 28, 24, 0.9)';
  ctx.lineWidth = 4 * S;
  ctx.beginPath();
  ctx.moveTo(0.815 * w, 0.115 * h);
  ctx.lineTo(0.905 * w, 0.185 * h);
  ctx.lineTo(0.955 * w, 0.150 * h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(178, 151, 104, 0.45)';
  ctx.lineWidth = 1.2 * S;
  ctx.stroke();

  // a second pumping station tucked into the south-west canyon
  const pumpX = 0.115 * w;
  const pumpY = 0.855 * h;
  ctx.fillStyle = 'rgba(35, 12, 6, 0.4)';
  roundRect(ctx, pumpX - 0.075 * w, pumpY - 0.032 * h, 0.15 * w, 0.064 * h, 4 * S);
  ctx.fill();
  ctx.fillStyle = '#36332d';
  roundRect(ctx, pumpX - 0.07 * w, pumpY - 0.028 * h, 0.14 * w, 0.056 * h, 4 * S);
  ctx.fill();
  ctx.strokeStyle = '#171511';
  ctx.lineWidth = 1 * S;
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#22241f';
    ctx.beginPath();
    ctx.arc(pumpX + side * 0.035 * w, pumpY, 0.018 * m, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(186, 172, 146, 0.26)';
    ctx.lineWidth = 0.7 * S;
    ctx.beginPath();
    ctx.arc(pumpX + side * 0.035 * w, pumpY, 0.011 * m, 0, TAU);
    ctx.stroke();
  }
  ctx.save();
  ctx.shadowColor = 'rgba(255, 150, 42, 0.85)';
  ctx.shadowBlur = 7 * S;
  ctx.fillStyle = 'rgba(255, 184, 76, 0.9)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(pumpX + side * 0.06 * w, pumpY - 0.015 * h, 1.5 * S, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // steam venting from the works, kept off the trail
  const steam = [
    [0.760, 0.120, 36], [0.905, 0.175, 28], [0.150, 0.825, 24],
  ];
  for (const [nx, ny, rr] of steam) {
    const x = nx * w;
    const y = ny * h;
    if (distanceToPath(x, y, pathPts) < 54 * S) continue;
    const r = rr * S;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(218, 206, 188, 0.18)');
    g.addColorStop(0.55, 'rgba(206, 190, 170, 0.08)');
    g.addColorStop(1, 'rgba(206, 190, 170, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.7, -0.2 + rng() * 0.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/* ============================================================
   MUSTAFAR — volcanic refinery set dressing
   Large-scale lava flows, basalt shelves and an industrial
   complex are painted around the route so the battlefield reads
   as a working Black Sun refinery instead of empty ground.
   ============================================================ */

function mustafarRng(w, h) {
  return mulberry32(0x7a5f13 + Math.floor(w * 3.1 + h * 1.7));
}

function lavaRiverPath(ctx, w, h, pts, width, S, rng, glow = 1) {
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
    for (let i = 1; i < pts.length; i += 3) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[Math.min(pts.length - 1, i + 1)];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const x0 = p0[0] * w, y0 = p0[1] * h;
      const x1 = p1[0] * w, y1 = p1[1] * h;
      const x2 = p2[0] * w, y2 = p2[1] * h;
      const x3 = p3[0] * w, y3 = p3[1] * h;
      ctx.bezierCurveTo(
        x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6,
        x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6,
        x2, y2,
      );
    }
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // scorched basalt shoulders
  ctx.strokeStyle = 'rgba(8, 5, 4, 0.62)';
  ctx.lineWidth = width + 20 * S;
  trace();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(42, 21, 17, 0.95)';
  ctx.lineWidth = width + 9 * S;
  trace();
  ctx.stroke();
  // molten body with a hot core
  ctx.shadowColor = 'rgba(255, 86, 18, 0.95)';
  ctx.shadowBlur = (18 + 8 * glow) * S;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#a92f10');
  g.addColorStop(0.32, '#f0641d');
  g.addColorStop(0.56, '#ff9632');
  g.addColorStop(0.78, '#e34f17');
  g.addColorStop(1, '#7c210d');
  ctx.strokeStyle = g;
  ctx.lineWidth = width;
  trace();
  ctx.stroke();
  // pale molten centre line
  ctx.shadowBlur = (8 + 6 * glow) * S;
  ctx.strokeStyle = `rgba(255, 214, 126, ${0.55 + glow * 0.25})`;
  ctx.lineWidth = Math.max(1.4 * S, width * 0.13);
  trace();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // cooled crust islands drifting on the surface
  const islands = Math.max(4, Math.round(width / (12 * S)));
  for (let i = 0; i < islands; i++) {
    const p = pts[Math.floor(rng() * pts.length)];
    if (!p) continue;
    const ox = (rng() - 0.5) * width * 0.82;
    const oy = (rng() - 0.5) * width * 0.7;
    const ir = (2.4 + rng() * 5.2) * S;
    ctx.fillStyle = `rgba(28, 15, 12, ${0.55 + rng() * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(p[0] * w + ox, p[1] * h + oy, ir * 1.7, ir, rng() * TAU, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 132, 40, 0.22)';
    ctx.beginPath();
    ctx.ellipse(p[0] * w + ox - ir * 0.3, p[1] * h + oy - ir * 0.25, ir * 1.2, ir * 0.55, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function obsidianShelf(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(r * 0.22, r * 0.28, r * 1.25, r * 0.58, 0.08, 0, TAU);
  ctx.fill();
  const plates = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < plates; i++) {
    const a = rng() * TAU;
    const d = rng() * r * 0.55;
    const pr = r * (0.46 + rng() * 0.48);
    ctx.save();
    ctx.translate(Math.cos(a) * d, Math.sin(a) * d * 0.7);
    ctx.rotate((rng() - 0.5) * 0.7);
    const g = ctx.createLinearGradient(-pr, -pr, pr, pr);
    g.addColorStop(0, '#3b2e29');
    g.addColorStop(0.42, '#241b18');
    g.addColorStop(1, '#120d0b');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-pr, -pr * 0.16);
    ctx.lineTo(-pr * 0.44, -pr * 0.82);
    ctx.lineTo(pr * 0.52, -pr * 0.6);
    ctx.lineTo(pr, pr * 0.02);
    ctx.lineTo(pr * 0.3, pr * 0.78);
    ctx.lineTo(-pr * 0.66, pr * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(8, 6, 5, 0.92)';
    ctx.lineWidth = 0.9 * S;
    ctx.stroke();
    // lava-lit rim
    ctx.strokeStyle = `rgba(255, 112, 38, ${0.12 + rng() * 0.16})`;
    ctx.lineWidth = 0.7 * S;
    ctx.beginPath();
    ctx.moveTo(-pr * 0.74, -pr * 0.14);
    ctx.lineTo(-pr * 0.34, -pr * 0.66);
    ctx.stroke();
    ctx.restore();
  }
  // glowing pressure crack across the shelf
  if (rng() > 0.35) {
    ctx.strokeStyle = 'rgba(255, 112, 34, 0.62)';
    ctx.shadowColor = 'rgba(255, 78, 16, 0.9)';
    ctx.shadowBlur = 8 * S;
    ctx.lineWidth = 0.8 * S;
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, r * 0.08);
    ctx.lineTo(-r * 0.18, -r * 0.22);
    ctx.lineTo(r * 0.12, r * 0.16);
    ctx.lineTo(r * 0.68, -r * 0.08);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function refineryTank(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  // drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(r * 0.16, r * 0.24, r * 1.1, r * 0.86, 0, 0, TAU);
  ctx.fill();
  // hot bottom rim
  ctx.strokeStyle = 'rgba(255, 116, 36, 0.28)';
  ctx.lineWidth = 1.4 * S;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.02, r * 0.9, 0, 0.2, Math.PI * 0.82);
  ctx.stroke();
  // shell
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.32, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#7f7168');
  g.addColorStop(0.42, '#574a43');
  g.addColorStop(0.8, '#332a26');
  g.addColorStop(1, '#1a1513');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#100c0b';
  ctx.lineWidth = 1.2 * S;
  ctx.stroke();
  // roof rings and plate seams
  ctx.strokeStyle = 'rgba(190, 172, 156, 0.22)';
  ctx.lineWidth = 0.7 * S;
  for (const rr of [0.72, 0.44]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * rr, 0, TAU);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(12, 9, 8, 0.5)';
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + 0.3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42);
    ctx.lineTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98);
    ctx.stroke();
  }
  // centre vent
  ctx.fillStyle = '#241e1b';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 132, 44, ${0.55 + rng() * 0.3})`;
  ctx.shadowColor = 'rgba(255, 96, 24, 0.9)';
  ctx.shadowBlur = 7 * S;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.11, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  // safety stripe
  ctx.strokeStyle = 'rgba(238, 175, 71, 0.5)';
  ctx.lineWidth = 1.4 * S;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0.6, 1.3);
  ctx.stroke();
  ctx.restore();
}

function refineryPlatform(ctx, x, y, w, h, rot, S) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(w * 0.04, h * 0.12, w * 0.54, h * 0.56, 0, 0, TAU);
  ctx.fill();
  // steel deck
  const g = ctx.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
  g.addColorStop(0, '#4d4540');
  g.addColorStop(0.45, '#37302c');
  g.addColorStop(1, '#221c19');
  ctx.fillStyle = g;
  roundRect(ctx, -w * 0.5, -h * 0.5, w, h, 5 * S);
  ctx.fill();
  ctx.strokeStyle = '#14100e';
  ctx.lineWidth = 1.2 * S;
  ctx.stroke();
  // deck plate grid
  ctx.strokeStyle = 'rgba(143, 129, 116, 0.18)';
  ctx.lineWidth = 0.55 * S;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.5 + (w * i) / 6, -h * 0.42);
    ctx.lineTo(-w * 0.5 + (w * i) / 6, h * 0.42);
    ctx.stroke();
  }
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.44, -h * 0.5 + (h * i) / 4);
    ctx.lineTo(w * 0.42, -h * 0.5 + (h * i) / 4);
    ctx.stroke();
  }
  // hot edge and hazard corners
  ctx.strokeStyle = 'rgba(255, 116, 38, 0.34)';
  ctx.lineWidth = 1.1 * S;
  ctx.beginPath();
  ctx.moveTo(-w * 0.48, h * 0.44);
  ctx.lineTo(w * 0.46, h * 0.44);
  ctx.stroke();
  ctx.fillStyle = 'rgba(218, 163, 62, 0.5)';
  for (const [cx, cy] of [[-w * 0.46, -h * 0.46], [w * 0.46, -h * 0.46], [-w * 0.46, h * 0.46], [w * 0.46, h * 0.46]]) {
    ctx.fillRect(cx - 2.4 * S, cy - 1.2 * S, 4.8 * S, 2.4 * S);
  }
  ctx.restore();
}

function drawMustafarTerrain(ctx, w, h, S, pathPts) {
  const rng = mustafarRng(w, h);

  // Broad lava flows frame the battlefield along the safe edges.
  lavaRiverPath(ctx, w, h, [
    [-0.08, 0.115], [0.11, 0.075], [0.27, 0.105], [0.43, 0.085],
    [0.57, 0.095], [0.65, 0.055], [0.76, 0.07], [0.91, 0.055], [1.08, 0.095],
  ], 17 * S, S, rng, 1.1);
  lavaRiverPath(ctx, w, h, [
    [0.48, 1.035], [0.59, 0.955], [0.71, 0.995], [0.81, 0.925],
    [0.91, 0.955], [1.0, 0.89], [1.08, 0.92],
  ], 11 * S, S, rng, 0.9);
  lavaRiverPath(ctx, w, h, [
    [-0.05, 0.39], [0.025, 0.34], [0.045, 0.25], [0.02, 0.16],
  ], 6.5 * S, S, rng, 0.75);
  lavaRiverPath(ctx, w, h, [
    [0.965, 0.20], [1.005, 0.30], [0.998, 0.39], [1.055, 0.47],
  ], 7 * S, S, rng, 0.8);

  // Scattered cooling shelves break up the flat basalt plain.
  const shelves = [
    [0.085, 0.265, 0.070], [0.235, 0.135, 0.060], [0.435, 0.155, 0.048],
    [0.705, 0.120, 0.052], [0.845, 0.225, 0.050], [0.125, 0.545, 0.052],
    [0.335, 0.390, 0.045], [0.505, 0.330, 0.038], [0.925, 0.410, 0.050],
    [0.080, 0.815, 0.055], [0.330, 0.935, 0.050], [0.590, 0.865, 0.044],
    [0.715, 0.905, 0.042], [0.985, 0.725, 0.052],
  ];
  for (const [x, y, r] of shelves) {
    if (distanceToPath(x * w, y * h, pathPts) < 44 * S + r * Math.min(w, h)) continue;
    obsidianShelf(ctx, x * w, y * h, r * Math.min(w, h), S, rng);
  }

  // A huge cracked obsidian field fills the quiet middle west pocket.
  for (let i = 0; i < 7; i++) {
    const x = (0.025 + rng() * 0.16) * w;
    const y = (0.58 + rng() * 0.22) * h;
    if (distanceToPath(x, y, pathPts) < 48 * S) continue;
    obsidianShelf(ctx, x, y, (0.022 + rng() * 0.026) * Math.min(w, h), S, rng);
  }

  // Molten veins spiderweb through the basalt, avoiding the route.
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    let x = rng() * w;
    let y = rng() * h;
    if (distanceToPath(x, y, pathPts) < 58 * S) continue;
    const len = (26 + rng() * 74) * S;
    const a = rng() * TAU;
    ctx.strokeStyle = `rgba(255, 112, 35, ${0.18 + rng() * 0.2})`;
    ctx.shadowColor = 'rgba(255, 82, 20, 0.8)';
    ctx.shadowBlur = 6 * S;
    ctx.lineWidth = (0.7 + rng() * 0.9) * S;
    ctx.beginPath();
    ctx.moveTo(x, y);
    let px = x, py = y;
    for (let s = 0; s < 3; s++) {
      const aa = a + (rng() - 0.5) * 0.9;
      px += Math.cos(aa) * len * 0.34;
      py += Math.sin(aa) * len * 0.34;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  ctx.restore();

  // Ash fall deposits: soft pale-gray drifts over the cooled rock.
  for (let i = 0; i < 12; i++) {
    const x = rng() * w;
    const y = rng() * h;
    if (distanceToPath(x, y, pathPts) < 48 * S) continue;
    const rx = (22 + rng() * 66) * S;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
    g.addColorStop(0, 'rgba(138, 116, 104, 0.10)');
    g.addColorStop(0.62, 'rgba(114, 95, 87, 0.05)');
    g.addColorStop(1, 'rgba(114, 95, 87, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, rx * (0.34 + rng() * 0.24), rng() * TAU, 0, TAU);
    ctx.fill();
  }
}

function drawMustafarCauseway(ctx, w, h, S, pathPts, pw) {
  const rng = mustafarRng(w + 31, h + 17);
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';

  // Sampling the route lets us lay down steel ties and hot rivets.
  const samples = [];
  for (let i = 0; i < pathPts.length - 1; i++) {
    const p = pathPts[i];
    const q = pathPts[i + 1];
    const dist = Math.hypot((q[0] - p[0]) * w, (q[1] - p[1]) * h);
    const steps = Math.max(2, Math.ceil(dist / (8 * S)));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      samples.push([(p[0] + (q[0] - p[0]) * t) * w, (p[1] + (q[1] - p[1]) * t) * h]);
    }
  }

  // Heavy transverse deck seams.
  const seen = new Set();
  for (let i = 8; i < samples.length - 4; i += 11) {
    const key = Math.floor(i / 11);
    if (seen.has(key)) continue;
    seen.add(key);
    const p = samples[i];
    const pn = samples[i + 1];
    const dx = pn[0] - p[0];
    const dy = pn[1] - p[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    ctx.strokeStyle = 'rgba(13, 9, 7, 0.58)';
    ctx.lineWidth = 1.8 * S;
    ctx.beginPath();
    ctx.moveTo(p[0] - nx * pw * 0.43, p[1] - ny * pw * 0.43);
    ctx.lineTo(p[0] + nx * pw * 0.43, p[1] + ny * pw * 0.43);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(168, 144, 118, 0.10)';
    ctx.lineWidth = 0.6 * S;
    ctx.beginPath();
    ctx.moveTo(p[0] - nx * pw * 0.43, p[1] - ny * pw * 0.43 - 1.1 * S);
    ctx.lineTo(p[0] + nx * pw * 0.43, p[1] + ny * pw * 0.43 - 1.1 * S);
    ctx.stroke();
    // rivets either side
    ctx.fillStyle = 'rgba(207, 182, 148, 0.28)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(p[0] + nx * pw * 0.39 * side, p[1] + ny * pw * 0.39 * side, 0.9 * S, 0, TAU);
      ctx.fill();
    }
  }

  // Narrow service rails run along the shoulder.
  for (const side of [-1, 1]) {
    ctx.setLineDash([5 * S, 9 * S]);
    tracePoints(ctx, offsetPath(pathPts, side * (pw * 0.31)));
    ctx.strokeStyle = 'rgba(18, 13, 11, 0.30)';
    ctx.lineWidth = 1.1 * S;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Hazard plates at intervals along the outer lips.
  for (let i = 16; i < samples.length - 10; i += 34) {
    const p = samples[i];
    const pn = samples[i + 2] || samples[i + 1];
    const dx = pn[0] - p[0];
    const dy = pn[1] - p[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    const ang = Math.atan2(dy, dx);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(p[0] + nx * (pw * 0.5 - 2.2 * S) * side, p[1] + ny * (pw * 0.5 - 2.2 * S) * side);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(229, 169, 66, 0.46)';
      for (let b = -1; b <= 1; b++) {
        ctx.save();
        ctx.translate(b * 4.0 * S, 0);
        ctx.rotate(0.62);
        ctx.fillRect(-1.1 * S, -0.5 * S, 2.2 * S, 1.0 * S);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // Amber guidance lamps on short posts, spaced along the route.
  for (let i = 12; i < samples.length - 8; i += 27) {
    const p = samples[i];
    const pn = samples[i + 1];
    const dx = pn[0] - p[0];
    const dy = pn[1] - p[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    for (const side of [-1, 1]) {
      const lx = p[0] + nx * (pw * 0.5 + 4.2 * S) * side;
      const ly = p[1] + ny * (pw * 0.5 + 4.2 * S) * side;
      ctx.fillStyle = 'rgba(16, 11, 9, 0.8)';
      ctx.beginPath();
      ctx.arc(lx, ly, 2.0 * S, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 171, 64, 0.9)';
      ctx.shadowColor = 'rgba(255, 120, 30, 0.95)';
      ctx.shadowBlur = 6 * S;
      ctx.beginPath();
      ctx.arc(lx, ly, 0.85 * S, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  // Fine heat shimmer is laid over the road surface.
  ctx.setLineDash([2 * S, 12 * S]);
  tracePoints(ctx, offsetPath(pathPts, -pw * 0.09));
  ctx.strokeStyle = `rgba(255, 176, 86, ${0.10 + rng() * 0.05})`;
  ctx.lineWidth = 1.2 * S;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawMustafarRefinery(ctx, w, h, S, pathPts) {
  const rng = mustafarRng(w + 89, h + 61);
  const m = Math.min(w, h);

  // Main refinery deck, upper right.
  refineryPlatform(ctx, 0.825 * w, 0.115 * h, 0.24 * w, 0.14 * h, -0.03, S);
  refineryTank(ctx, 0.765 * w, 0.100 * h, 0.030 * m, S, rng);
  refineryTank(ctx, 0.845 * w, 0.085 * h, 0.023 * m, S, rng);
  refineryTank(ctx, 0.902 * w, 0.128 * h, 0.026 * m, S, rng);
  // pipe runs across the deck
  ctx.save();
  ctx.strokeStyle = '#1b1513';
  ctx.lineWidth = 5.4 * S;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0.74 * w, 0.145 * h);
  ctx.quadraticCurveTo(0.80 * w, 0.15 * h, 0.86 * w, 0.152 * h);
  ctx.lineTo(0.95 * w, 0.15 * h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 122, 40, 0.44)';
  ctx.lineWidth = 1.1 * S;
  ctx.beginPath();
  ctx.moveTo(0.74 * w, 0.145 * h);
  ctx.quadraticCurveTo(0.80 * w, 0.15 * h, 0.86 * w, 0.152 * h);
  ctx.lineTo(0.95 * w, 0.15 * h);
  ctx.stroke();
  ctx.restore();

  // Flare stack: a hot beacon in the top-right corner.
  const fx = 0.945 * w;
  const fy = 0.090 * h;
  ctx.save();
  ctx.strokeStyle = '#2c2521';
  ctx.lineWidth = 3.2 * S;
  ctx.beginPath();
  ctx.moveTo(fx, fy + 8 * S);
  ctx.lineTo(fx, fy - 14 * S);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 168, 58, 0.9)';
  ctx.shadowColor = 'rgba(255, 104, 24, 1)';
  ctx.shadowBlur = 12 * S;
  ctx.beginPath();
  ctx.moveTo(fx - 2.0 * S, fy - 12 * S);
  ctx.quadraticCurveTo(fx - 4.4 * S, fy - 22 * S, fx, fy - 31 * S);
  ctx.quadraticCurveTo(fx + 4.2 * S, fy - 21 * S, fx + 1.7 * S, fy - 12 * S);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();

  // Pumping station at the upper-left edge.
  refineryPlatform(ctx, 0.075 * w, 0.095 * h, 0.15 * w, 0.11 * h, 0.04, S);
  refineryTank(ctx, 0.055 * w, 0.078 * h, 0.022 * m, S, rng);
  refineryTank(ctx, 0.102 * w, 0.116 * h, 0.017 * m, S, rng);
  ctx.save();
  ctx.strokeStyle = 'rgba(24, 17, 14, 0.9)';
  ctx.lineWidth = 3.4 * S;
  ctx.beginPath();
  ctx.moveTo(0.115 * w, 0.092 * h);
  ctx.lineTo(0.18 * w, 0.085 * h);
  ctx.lineTo(0.26 * w, 0.095 * h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 128, 42, 0.4)';
  ctx.lineWidth = 0.8 * S;
  ctx.beginPath();
  ctx.moveTo(0.115 * w, 0.092 * h);
  ctx.lineTo(0.18 * w, 0.085 * h);
  ctx.stroke();
  ctx.restore();

  // Cooling towers and storage tanks bottom-left and bottom-right.
  refineryPlatform(ctx, 0.135 * w, 0.945 * h, 0.20 * w, 0.10 * h, 0.02, S);
  refineryTank(ctx, 0.095 * w, 0.938 * h, 0.026 * m, S, rng);
  refineryTank(ctx, 0.165 * w, 0.955 * h, 0.019 * m, S, rng);

  refineryPlatform(ctx, 0.855 * w, 0.935 * h, 0.19 * w, 0.09 * h, -0.02, S);
  refineryTank(ctx, 0.815 * w, 0.928 * h, 0.023 * m, S, rng);
  refineryTank(ctx, 0.885 * w, 0.948 * h, 0.017 * m, S, rng);

  // Relay landing deck: a broad octagonal refinery pad beneath the outpost.
  const bx = 0.952 * w;
  const by = 0.60 * h;
  const br = 0.105 * m;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(bx + br * 0.1, by + br * 0.18, br * 1.18, br * 0.78, 0, 0, TAU);
  ctx.fill();
  const deck = ctx.createLinearGradient(bx - br, by - br, bx + br, by + br);
  deck.addColorStop(0, '#51463f');
  deck.addColorStop(0.5, '#332a25');
  deck.addColorStop(1, '#1d1714');
  ctx.fillStyle = deck;
  const sides = 8;
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * TAU + Math.PI / 8;
    const px = bx + Math.cos(a) * br;
    const py = by + Math.sin(a) * br * 0.72;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#120e0c';
  ctx.lineWidth = 1.5 * S;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 138, 52, 0.28)';
  ctx.lineWidth = 1.0 * S;
  ctx.beginPath();
  ctx.ellipse(bx, by, br * 0.92, br * 0.65, 0, 0.12, Math.PI * 0.86);
  ctx.stroke();
  // painted hazard ring and deck plates
  ctx.strokeStyle = 'rgba(224, 170, 74, 0.5)';
  ctx.lineWidth = 1.6 * S;
  ctx.setLineDash([7 * S, 9 * S]);
  ctx.beginPath();
  ctx.ellipse(bx, by, br * 0.72, br * 0.5, 0, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(153, 137, 122, 0.16)';
  ctx.lineWidth = 0.55 * S;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    ctx.beginPath();
    ctx.moveTo(bx + Math.cos(a) * br * 0.34, by + Math.sin(a) * br * 0.24);
    ctx.lineTo(bx + Math.cos(a) * br * 0.96, by + Math.sin(a) * br * 0.68);
    ctx.stroke();
  }
  // floodlights marking the landing deck
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * 0.25 + i * Math.PI * 0.5;
    const lx = bx + Math.cos(a) * br * 0.88;
    const ly = by + Math.sin(a) * br * 0.6;
    ctx.fillStyle = 'rgba(255, 184, 82, 0.9)';
    ctx.shadowColor = 'rgba(255, 124, 34, 0.9)';
    ctx.shadowBlur = 8 * S;
    ctx.beginPath();
    ctx.arc(lx, ly, 1.3 * S, 0, TAU);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.restore();

  // Catwalk linking the last refinery gantry to the landing deck.
  ctx.save();
  ctx.strokeStyle = '#181311';
  ctx.lineWidth = 8.0 * S;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0.895 * w, 0.565 * h);
  ctx.quadraticCurveTo(0.925 * w, 0.575 * h, 0.948 * w, 0.592 * h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(154, 133, 112, 0.28)';
  ctx.lineWidth = 1.2 * S;
  ctx.beginPath();
  ctx.moveTo(0.895 * w, 0.565 * h);
  ctx.quadraticCurveTo(0.925 * w, 0.575 * h, 0.948 * w, 0.592 * h);
  ctx.stroke();
  ctx.restore();

  // Long perimeter pipes tie the complexes together.
  ctx.save();
  ctx.lineCap = 'round';
  const pipes = [
    [[0.02, 0.18], [0.02, 0.04], [0.30, 0.02], [0.62, 0.035], [0.78, 0.04]],
    [[0.97, 0.20], [0.985, 0.42], [0.982, 0.62], [0.99, 0.80], [0.95, 0.90]],
    [[0.05, 0.86], [0.05, 0.985], [0.35, 0.998], [0.62, 0.985], [0.75, 0.95]],
  ];
  for (const line of pipes) {
    for (const [lw, col] of [[5.2 * S, '#171210'], [2.1 * S, '#4a3a31']]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      line.forEach(([x, y], i) => i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 126, 40, 0.24)';
    ctx.lineWidth = 0.8 * S;
    ctx.beginPath();
    line.forEach(([x, y], i) => i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h));
    ctx.stroke();
    // flange collars
    for (const [x, y] of line.slice(1, -1)) {
      ctx.fillStyle = 'rgba(119, 100, 86, 0.55)';
      ctx.beginPath();
      ctx.arc(x * w, y * h, 3.1 * S, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();

  // Floodlight pools wash the deck in warm sodium light.
  for (const [x, y, r] of [[0.83, 0.12, 0.19], [0.08, 0.10, 0.13], [0.15, 0.94, 0.11], [0.86, 0.93, 0.10]]) {
    const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * m);
    g.addColorStop(0, 'rgba(255, 196, 110, 0.12)');
    g.addColorStop(0.55, 'rgba(255, 150, 62, 0.045)');
    g.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x * w, y * h, r * m, r * m * 0.52, 0, 0, TAU);
    ctx.fill();
  }
}

/* ============================================================
   STATIC MAP
   ============================================================ */

export function buildBackground(w, h, pathPts, S, dpr = 1, map = {}) {
  const theme = getTheme(map.theme);
  const decor = map.decor || DECOR;
  const basePos = map.base || { x: 0.952, y: 0.60 };
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.floor(w * dpr));
  c.height = Math.max(1, Math.floor(h * dpr));
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  const rng = mulberry32(0x5a7b21 + hashString(map.id || 'tatooine'));
  const m = Math.min(w, h);

  // --- base terrain ----------------------------------------------
  const bg = ctx.createLinearGradient(0, 0, w * 0.4, h);
  bg.addColorStop(0, theme.ground[0]);
  bg.addColorStop(0.44, theme.ground[1]);
  bg.addColorStop(1, theme.ground[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // huge soft terrain bands
  for (const d of theme.dunes) {
    ctx.save();
    ctx.translate(d.x * w, d.y * h);
    ctx.beginPath();
    ctx.ellipse(d.w * w * 0.5, d.h * h * 0.55, d.w * w * 0.5, d.h * h * 0.5, -0.16, 0, TAU);
    const g = ctx.createLinearGradient(0, 0, 0, d.h * h);
    g.addColorStop(0, d.c);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }

  // ground character (before the path so the route stays readable)
  drawTerrainDetail(ctx, w, h, S, rng, pathPts, theme);
  if (theme.extra === 'lava') drawMustafarTerrain(ctx, w, h, S, pathPts);

  // wind / terrain ripples
  ctx.save();
  ctx.lineCap = 'round';
  const rippleCount = theme.extra === 'forest' ? 60 : 44;
  for (let i = 0; i < rippleCount; i++) {
    const x = rng() * w;
    const y = rng() * h;
    if (distanceToPath(x, y, pathPts) < 44 * S) continue;
    const len = (12 + rng() * 46) * S;
    const bend = (rng() - 0.5) * 18 * S;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y + bend, x + len, y + bend * 0.2);
    ctx.strokeStyle = `rgba(${theme.ripple}, ${0.05 + rng() * 0.07})`;
    ctx.lineWidth = (0.8 + rng() * 1.4) * S;
    ctx.stroke();
  }
  ctx.restore();

  // speckles / pebbles
  const speckleCount = theme.extra === 'desert' ? 560 : 380;
  for (let i = 0; i < speckleCount; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const s = (0.4 + rng() * 1.7) * S;
    ctx.fillStyle = rng() > 0.5
      ? `rgba(${theme.speckleDark}, ${0.05 + rng() * 0.15})`
      : `rgba(${theme.speckleLight}, ${0.06 + rng() * 0.16})`;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, TAU);
    ctx.fill();
  }

  // --- the route ------------------------------------------------
  const ocean = theme.extra === 'ocean';
  const pw = clamp((ocean ? 29 : 34) * S, ocean ? 24 : 28, 54);
  if (ocean) {
    drawKaminoBridges(ctx, w, h, S, pathPts, pw, map.landingPads || []);
  } else {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ambient shadow
  tracePoints(ctx, offsetPath(pathPts, 5 * S));
  ctx.strokeStyle = theme.pathShadow;
  ctx.lineWidth = pw + 17 * S;
  ctx.stroke();

  // outer bank
  tracePoints(ctx, pathPts);
  ctx.strokeStyle = theme.pathBank;
  ctx.lineWidth = pw + 9 * S;
  ctx.stroke();

  // packed surface
  tracePoints(ctx, pathPts);
  const pathGrad = ctx.createLinearGradient(0, 0, w, h);
  pathGrad.addColorStop(0, theme.pathFill[0]);
  pathGrad.addColorStop(0.5, theme.pathFill[1]);
  pathGrad.addColorStop(1, theme.pathFill[2]);
  ctx.strokeStyle = pathGrad;
  ctx.lineWidth = pw;
  ctx.stroke();

  // inner highlight
  tracePoints(ctx, offsetPath(pathPts, -pw * 0.12));
  ctx.strokeStyle = theme.pathHi;
  ctx.lineWidth = pw * 0.5;
  ctx.stroke();

  // wheel / boot tracks
  ctx.setLineDash([12 * S, 20 * S]);
  ctx.lineCap = 'butt';
  for (const off of [-pw * 0.19, pw * 0.19]) {
    tracePoints(ctx, offsetPath(pathPts, off));
    ctx.strokeStyle = theme.track;
    ctx.lineWidth = 1.8 * S;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // terrain-specific route edges
  drawPathEdges(ctx, w, h, S, rng, pathPts, pw, theme);
  if (theme.extra === 'lava') drawMustafarCauseway(ctx, w, h, S, pathPts, pw);

  // stones lining the path
  for (let i = 0; i < pathPts.length; i += 3) {
    const p = pathPts[i];
    const prev = pathPts[Math.max(0, i - 1)];
    const next = pathPts[Math.min(pathPts.length - 1, i + 1)];
    let dx = next[0] - prev[0];
    let dy = next[1] - prev[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l; dy /= l;
    for (const side of [-1, 1]) {
      if (rng() > 0.82) continue;
      const off = (pw / 2 + 3 + rng() * 7) * side;
      const sx = p[0] - dy * off;
      const sy = p[1] + dx * off;
      drawPebble(ctx, sx, sy, (1.5 + rng() * 3) * S, rng, rng() * TAU, theme);
    }
  }

  // path edge scrub
  for (let i = 0; i < 34; i++) {
    const p = pathPts[Math.floor(rng() * pathPts.length)];
    if (!p) continue;
    const ang = rng() * TAU;
    const off = pw * 0.5 + (4 + rng() * 14) * S;
    const x = p[0] + Math.cos(ang) * off;
    const y = p[1] + Math.sin(ang) * off;
    ctx.strokeStyle = `rgba(${theme.scrub}, ${0.14 + rng() * 0.12})`;
    ctx.lineWidth = 1.1 * S;
    ctx.beginPath();
    for (let b = -1; b <= 1; b++) {
      ctx.moveTo(x + b * 2 * S, y + 3 * S);
      ctx.quadraticCurveTo(x + b * 3 * S, y - 4 * S, x + b * 6 * S, y - 6 * S);
    }
    ctx.stroke();
  }
  }

  // --- army entrance ---------------------------------------------
  drawSpawnCave(ctx, w, h, S, rng, theme, pathPts);

  // --- decorations ----------------------------------------------
  for (const d of decor) {
    const x = d.x * w;
    const y = d.y * h;
    const r = d.r * m;
    drawDecor(ctx, d, x, y, r, S, rng, theme);
  }

  if (theme.extra === 'lava') drawMustafarRefinery(ctx, w, h, S, pathPts);
  if (theme.extra === 'canyon') drawGeonosisFoundry(ctx, w, h, S, pathPts);

  // --- relay base -------------------------------------------------
  drawRelayBaseStatic(ctx, basePos.x * w, basePos.y * h, m, S, rng, theme);

  // foreground atmosphere (canopy shade, drifting ash glow, etc.)
  drawForeground(ctx, w, h, S, rng, theme, pathPts);

  // Twin-sun key light and low desert haze.
  if (theme.extra === 'desert') {
    ctx.save();
    const light = ctx.createRadialGradient(w * 0.14, -h * 0.08, 0, w * 0.14, -h * 0.08, Math.max(w, h) * 0.9);
    light.addColorStop(0, 'rgba(255, 238, 186, 0.26)');
    light.addColorStop(0.45, 'rgba(255, 220, 158, 0.08)');
    light.addColorStop(1, 'rgba(255, 220, 158, 0)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, w, h);
    const haze = ctx.createLinearGradient(0, h * 0.38, 0, h * 0.86);
    haze.addColorStop(0, 'rgba(255, 220, 168, 0)');
    haze.addColorStop(0.6, 'rgba(255, 216, 160, 0.055)');
    haze.addColorStop(1, 'rgba(178, 118, 66, 0.07)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, h * 0.38, w, h * 0.48);
    ctx.restore();
  }

  // vignette
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.82);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, theme.vignette);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  return c;
}

function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* Terrain-specific marks drawn under the route. */
function drawTerrainDetail(ctx, w, h, S, rng, pathPts, theme) {
  if (theme.extra === 'ocean') {
    drawKaminoOcean(ctx, w, h, S, rng, pathPts);
    return;
  }
  if (theme.extra === 'canyon') {
    drawGeonosisTerrain(ctx, w, h, S, rng, pathPts);
    return;
  }
  if (theme.extra === 'desert') {
    // Wind-carved dune crests: a soft shadow under each ridge and a sunlit lip.
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 13; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 66 * S) continue;
      const len = (100 + rng() * 220) * S;
      const rot = -0.24 + (rng() - 0.5) * 0.4;
      const bend = (10 + rng() * 22) * S;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      for (const [off, col, lw] of [
        [4.4 * S, 'rgba(116, 77, 38, 0.11)', 9 * S],
        [-2.6 * S, 'rgba(255, 238, 194, 0.16)', 4.4 * S],
        [-4.4 * S, 'rgba(255, 246, 213, 0.10)', 1.6 * S],
      ]) {
        ctx.beginPath();
        ctx.moveTo(-len / 2, off);
        ctx.quadraticCurveTo(0, -bend + off, len / 2, off);
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();

    // Cracked salt pans and dry mud flats.
    for (let i = 0; i < 5; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 72 * S) continue;
      const rx = (26 + rng() * 58) * S;
      const ry = rx * (0.4 + rng() * 0.25);
      const rot = rng() * TAU;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, 'rgba(241, 218, 172, 0.22)');
      g.addColorStop(0.72, 'rgba(214, 181, 132, 0.11)');
      g.addColorStop(1, 'rgba(214, 181, 132, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(112, 76, 40, 0.14)';
      ctx.lineWidth = 0.8 * S;
      for (let c = 0; c < 6; c++) {
        const a = rng() * TAU;
        const cr = rx * (0.2 + rng() * 0.7);
        const cx = x + Math.cos(a) * cr;
        const cy = y + Math.sin(a) * cr * 0.55;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + (rng() - 0.5) * 16 * S, cy + (rng() - 0.5) * 10 * S);
        ctx.stroke();
      }
    }

    // Tough desert scrub, drawn small so it reads as ground cover.
    for (let i = 0; i < 34; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 38 * S) continue;
      ctx.strokeStyle = `rgba(${rng() > 0.5 ? '116, 112, 62' : '136, 120, 70'}, ${0.16 + rng() * 0.16})`;
      ctx.lineWidth = 0.85 * S;
      for (let b = -1; b <= 1; b++) {
        ctx.beginPath();
        ctx.moveTo(x, y + 1.5 * S);
        ctx.quadraticCurveTo(x + b * 2.6 * S, y - 2.4 * S, x + b * (3.6 + rng() * 2.4) * S, y - (4.8 + rng() * 2.2) * S);
        ctx.stroke();
      }
    }
  } else if (theme.extra === 'ice') {
    // Broad glacial flow bands sweep across the field under everything.
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const y0 = (0.10 + i * 0.20) * h;
      const x0 = -0.08 * w + rng() * 0.2 * w;
      const len = (0.75 + rng() * 0.45) * w;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + len * 0.45, y0 - (14 + rng() * 26) * S, x0 + len, y0 + (rng() - 0.5) * 30 * S);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.10 + rng() * 0.10})`;
      ctx.lineWidth = (16 + rng() * 22) * S;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = `rgba(91, 142, 164, ${0.05 + rng() * 0.06})`;
      ctx.lineWidth = (3 + rng() * 3) * S;
      ctx.stroke();
    }
    ctx.restore();

    // wind-carved sastrugi
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 52 * S) continue;
      const len = (30 + rng() * 110) * S;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len * 0.5, y - 5 * S, x + len, y + 2 * S);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.10 + rng() * 0.16})`;
      ctx.lineWidth = (1.4 + rng() * 2.4) * S;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 3 * S, y + 3 * S);
      ctx.quadraticCurveTo(x + len * 0.5, y - 1 * S, x + len, y + 5 * S);
      ctx.strokeStyle = `rgba(76, 116, 138, ${0.06 + rng() * 0.08})`;
      ctx.lineWidth = 1.2 * S;
      ctx.stroke();
    }
    ctx.restore();

    // long pressure ridges with a sunlit lip and a blue lee shadow
    for (let i = 0; i < 7; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 88 * S) continue;
      const len = (70 + rng() * 150) * S;
      const rot = -0.22 + (rng() - 0.5) * 0.28;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-len / 2, 5 * S);
      ctx.quadraticCurveTo(0, -7 * S, len / 2, 3 * S);
      ctx.strokeStyle = 'rgba(58, 105, 128, 0.16)';
      ctx.lineWidth = 7 * S;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-len / 2, 0);
      ctx.quadraticCurveTo(0, -9 * S, len / 2, -2 * S);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 2.4 * S;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-len / 2, -2 * S);
      ctx.quadraticCurveTo(0, -11 * S, len / 2, -4 * S);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1.1 * S;
      ctx.stroke();
      ctx.restore();
    }

    // frozen melt pools with pale ice centres
    for (let i = 0; i < 11; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 70 * S) continue;
      const rx = (18 + rng() * 46) * S;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, 'rgba(196, 233, 245, 0.5)');
      g.addColorStop(0.45, 'rgba(132, 188, 208, 0.3)');
      g.addColorStop(0.7, 'rgba(174, 214, 228, 0.16)');
      g.addColorStop(1, 'rgba(174, 214, 228, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.55, rng() * TAU, 0, TAU);
      ctx.fill();
      // a couple of hairline cracks
      ctx.strokeStyle = 'rgba(86, 140, 162, 0.22)';
      ctx.lineWidth = 0.5 * S;
      for (let c = 0; c < 3; c++) {
        const a = rng() * TAU;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * rx * 0.62, y + Math.sin(a) * rx * 0.3);
        ctx.stroke();
      }
    }
  } else if (theme.extra === 'lava') {
    // glowing fissures that never cross the route
    for (let i = 0; i < 16; i++) {
      let x = rng() * w;
      let y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 76 * S) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255, 96, 30, 0.9)';
      ctx.shadowBlur = 12 * S;
      ctx.beginPath();
      ctx.moveTo(x, y);
      let px = x;
      let py = y;
      for (let s = 0; s < 5; s++) {
        px += (rng() - 0.3) * 26 * S;
        py += (rng() - 0.5) * 22 * S;
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(255, 118, 34, 0.55)';
      ctx.lineWidth = (1.4 + rng() * 1.8) * S;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 226, 150, 0.85)';
      ctx.lineWidth = 0.7 * S;
      ctx.stroke();
      ctx.restore();
    }
    // scorched basalt patches
    for (let i = 0; i < 40; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 40 * S) continue;
      ctx.fillStyle = `rgba(12, 7, 6, ${0.10 + rng() * 0.18})`;
      ctx.beginPath();
      ctx.ellipse(x, y, (8 + rng() * 30) * S, (5 + rng() * 16) * S, rng() * TAU, 0, TAU);
      ctx.fill();
    }
  } else if (theme.extra === 'forest') {
    // leaf litter and mossy patches
    for (let i = 0; i < 220; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const c = rng() > 0.5 ? '110, 140, 60' : '60, 88, 38';
      ctx.fillStyle = `rgba(${c}, ${0.06 + rng() * 0.16})`;
      ctx.beginPath();
      ctx.ellipse(x, y, (1.2 + rng() * 3.4) * S, (0.8 + rng() * 1.6) * S, rng() * TAU, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 18; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 46 * S) continue;
      const rx = (16 + rng() * 42) * S;
      const moss = ctx.createRadialGradient(x, y, 0, x, y, rx);
      moss.addColorStop(0, `rgba(139, 165, 77, ${0.12 + rng() * 0.08})`);
      moss.addColorStop(0.62, 'rgba(86, 119, 53, 0.08)');
      moss.addColorStop(1, 'rgba(62, 91, 43, 0)');
      ctx.fillStyle = moss;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * (0.38 + rng() * 0.2), rng() * TAU, 0, TAU);
      ctx.fill();
    }
    // Fallen leaves and root-like traces add scale without muddying the route.
    for (let i = 0; i < 72; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 34 * S) continue;
      const a = rng() * TAU;
      const len = (2.2 + rng() * 5.2) * S;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.fillStyle = rng() > 0.5 ? 'rgba(190, 151, 78, 0.25)' : 'rgba(92, 119, 49, 0.30)';
      ctx.beginPath();
      ctx.ellipse(0, 0, len, (0.7 + rng() * 0.55) * S, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 24; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 58 * S) continue;
      const len = (12 + rng() * 28) * S;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len * 0.35, y + (rng() - 0.5) * 9 * S, x + len, y + (rng() - 0.5) * 15 * S);
      ctx.strokeStyle = `rgba(35, 54, 29, ${0.12 + rng() * 0.12})`;
      ctx.lineWidth = (1 + rng() * 1.8) * S;
      ctx.stroke();
    }
    ctx.restore();
  }
}

/* Extra edges and glow applied directly around the route. */
function drawPathEdges(ctx, w, h, S, rng, pathPts, pw, theme) {
  if (theme.extra === 'desert') {
    // Fine blown-sand lip along the trail.
    ctx.save();
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      tracePoints(ctx, offsetPath(pathPts, side * (pw * 0.5 + 2.2 * S)));
      ctx.strokeStyle = 'rgba(255, 238, 197, 0.20)';
      ctx.lineWidth = 3.4 * S;
      ctx.stroke();
      tracePoints(ctx, offsetPath(pathPts, side * (pw * 0.5 + 6.2 * S)));
      ctx.strokeStyle = 'rgba(122, 82, 42, 0.09)';
      ctx.lineWidth = 2.2 * S;
      ctx.stroke();
    }
    ctx.restore();

    // Small three-toed animal tracks crossing the open sand.
    for (let i = 8; i < pathPts.length - 8; i += 13) {
      const p = pathPts[i];
      const prev = pathPts[i - 1];
      const next = pathPts[i + 1];
      let dx = next[0] - prev[0];
      let dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      const side = i % 26 === 8 ? 1 : -1;
      const off = side * (pw * 0.5 + (6 + rng() * 15) * S);
      const tx = p[0] - dy * off + (rng() - 0.5) * 12 * S;
      const ty = p[1] + dx * off + (rng() - 0.5) * 12 * S;
      const a = Math.atan2(dy, dx) + 0.55;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(a);
      ctx.fillStyle = 'rgba(104, 68, 34, 0.18)';
      for (let step = -1; step <= 1; step++) {
        const px = step * 4.4 * S;
        for (let toe = -1; toe <= 1; toe++) {
          ctx.beginPath();
          ctx.ellipse(px + toe * 1.2 * S, toe * 1.35 * S, 1.1 * S, 0.52 * S, toe * 0.4, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  } else if (theme.extra === 'canyon') {
    // Dusty red shoulders and broken rock lip along the dirt trail.
    ctx.save();
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      tracePoints(ctx, offsetPath(pathPts, side * (pw * 0.5 + 2.6 * S)));
      ctx.strokeStyle = 'rgba(247, 164, 98, 0.24)';
      ctx.lineWidth = 3.6 * S;
      ctx.stroke();
      tracePoints(ctx, offsetPath(pathPts, side * (pw * 0.5 + 6.8 * S)));
      ctx.strokeStyle = 'rgba(70, 22, 10, 0.2)';
      ctx.lineWidth = 2.4 * S;
      ctx.stroke();
    }
    // Embedded stones and dry ruts.
    for (let i = 6; i < pathPts.length - 4; i += 9) {
      const p = pathPts[i];
      const prev = pathPts[i - 1];
      const next = pathPts[i + 1];
      let dx = next[0] - prev[0];
      let dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      for (const side of [-1, 1]) {
        if (rng() > 0.7) continue;
        const off = side * (pw * 0.5 + (2 + rng() * 10) * S);
        const sx = p[0] - dy * off;
        const sy = p[1] + dx * off;
        ctx.fillStyle = `rgba(84, 29, 13, ${0.2 + rng() * 0.2})`;
        ctx.beginPath();
        ctx.ellipse(sx, sy, (1.2 + rng() * 2.2) * S, (0.7 + rng() * 1.2) * S, rng() * TAU, 0, TAU);
        ctx.fill();
      }
    }
    // Hairline cracks spidering out from the route.
    ctx.strokeStyle = 'rgba(61, 18, 8, 0.16)';
    ctx.lineWidth = 0.7 * S;
    for (let i = 4; i < pathPts.length - 2; i += 5) {
      const p = pathPts[i];
      const prev = pathPts[i - 1];
      const next = pathPts[i + 1];
      let dx = next[0] - prev[0];
      let dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      const side = rng() > 0.5 ? 1 : -1;
      const off = side * (pw * 0.5 + (4 + rng() * 13) * S);
      const sx = p[0] - dy * off;
      const sy = p[1] + dx * off;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (rng() - 0.5) * 15 * S, sy + (rng() - 0.5) * 10 * S);
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme.extra === 'lava') {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255, 98, 26, 0.85)';
    ctx.shadowBlur = 10 * S;
    for (const side of [-1, 1]) {
      tracePoints(ctx, offsetPath(pathPts, side * (pw * 0.5 + 1.5 * S)));
      ctx.strokeStyle = 'rgba(255, 132, 42, 0.65)';
      ctx.lineWidth = 1.6 * S;
      ctx.stroke();
    }
    ctx.restore();
    // molten seams
    ctx.save();
    ctx.setLineDash([7 * S, 15 * S]);
    tracePoints(ctx, offsetPath(pathPts, pw * 0.27));
    ctx.strokeStyle = 'rgba(255, 170, 80, 0.4)';
    ctx.lineWidth = 1 * S;
    ctx.stroke();
    ctx.restore();
  } else if (theme.extra === 'ice') {
    ctx.save();
    for (const side of [-1, 1]) {
      tracePoints(ctx, offsetPath(pathPts, side * (pw * 0.5 + 2 * S)));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 2.2 * S;
      ctx.stroke();
      tracePoints(ctx, offsetPath(pathPts, side * (pw * 0.5 + 5 * S)));
      ctx.strokeStyle = 'rgba(74, 118, 140, 0.18)';
      ctx.lineWidth = 1.2 * S;
      ctx.stroke();
    }
    ctx.restore();
    // glinting ice chips
    for (let i = 0; i < 26; i++) {
      const p = pathPts[Math.floor(rng() * pathPts.length)];
      if (!p) continue;
      const off = (pw * 0.5 + (3 + rng() * 12) * S) * (rng() > 0.5 ? 1 : -1);
      const x = p[0] + off;
      const y = p[1] + (rng() - 0.5) * 10 * S;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + rng() * 0.5})`;
      ctx.beginPath();
      ctx.arc(x, y, (0.6 + rng() * 1.2) * S, 0, TAU);
      ctx.fill();
    }
  } else if (theme.extra === 'forest') {
    ctx.save();
    for (const side of [-1, 1]) {
      tracePoints(ctx, offsetPath(pathPts, side * (pw * 0.5 + 2 * S)));
      ctx.strokeStyle = 'rgba(48, 66, 30, 0.45)';
      ctx.lineWidth = 2 * S;
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 60; i++) {
      const p = pathPts[Math.floor(rng() * pathPts.length)];
      if (!p) continue;
      const off = (pw * 0.5 + (2 + rng() * 9) * S) * (rng() > 0.5 ? 1 : -1);
      ctx.fillStyle = `rgba(${rng() > 0.5 ? '120, 158, 72' : '88, 66, 38'}, ${0.18 + rng() * 0.22})`;
      ctx.beginPath();
      ctx.ellipse(p[0] + off, p[1] + (rng() - 0.5) * 8 * S, (1 + rng() * 2.4) * S, (0.6 + rng() * 1.1) * S, rng() * TAU, 0, TAU);
      ctx.fill();
    }
  }
}

/* Arcade foreground layers: canopy shade, snow haze, heat shimmer. */
function drawForeground(ctx, w, h, S, rng, theme, pathPts) {
  if (theme.extra === 'ocean') {
    ctx.save();
    // drifting curtains of rain haze
    for (let i = 0; i < 8; i++) {
      const x = (0.02 + rng() * 0.96) * w;
      const y = (0.05 + rng() * 0.9) * h;
      const rx = (90 + rng() * 170) * S;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, 'rgba(150, 214, 240, 0.05)');
      g.addColorStop(1, 'rgba(150, 214, 240, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
    }
    // faint sheet-lightning bloom near the horizon
    const bloom = ctx.createRadialGradient(w * 0.18, h * 0.02, 0, w * 0.18, h * 0.02, Math.max(w, h) * 0.7);
    bloom.addColorStop(0, 'rgba(176, 232, 255, 0.055)');
    bloom.addColorStop(0.55, 'rgba(120, 198, 236, 0.02)');
    bloom.addColorStop(1, 'rgba(120, 198, 236, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    return;
  }
  if (theme.extra === 'canyon') {
    ctx.save();
    // Low ochre dust banks rolling across the canyon floor.
    for (let i = 0; i < 8; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 58 * S) continue;
      const rx = (70 + rng() * 160) * S;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, `rgba(226, 144, 84, ${0.06 + rng() * 0.06})`);
      g.addColorStop(0.6, 'rgba(188, 92, 48, 0.03)');
      g.addColorStop(1, 'rgba(188, 92, 48, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * (0.24 + rng() * 0.18), rng() * 0.6 - 0.3, 0, TAU);
      ctx.fill();
    }
    // Warm foundry haze in the upper corners.
    const glow = ctx.createRadialGradient(w * 0.78, h * 0.08, 0, w * 0.78, h * 0.08, Math.max(w, h) * 0.6);
    glow.addColorStop(0, 'rgba(255, 154, 74, 0.08)');
    glow.addColorStop(0.55, 'rgba(214, 92, 42, 0.03)');
    glow.addColorStop(1, 'rgba(214, 92, 42, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    // Fine windblown grit.
    for (let i = 0; i < 24; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.fillStyle = `rgba(255, 196, 136, ${0.08 + rng() * 0.12})`;
      ctx.beginPath();
      ctx.arc(x, y, (0.5 + rng() * 1.1) * S, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  } else if (theme.extra === 'forest') {
    ctx.save();
    for (let i = 0; i < 7; i++) {
      const x = rng() * w;
      const y = rng() * h;
      if (distanceToPath(x, y, pathPts) < 70 * S) continue;
      const rx = (60 + rng() * 150) * S;
      ctx.fillStyle = `rgba(4, 16, 6, ${0.06 + rng() * 0.10})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.55, rng() * TAU, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  } else if (theme.extra === 'ice') {
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const g = ctx.createRadialGradient(x, y, 0, x, y, (70 + rng() * 100) * S);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 160 * S, y - 160 * S, 320 * S, 320 * S);
    }
    // static wind streaks give the whiteout a sense of direction
    ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const len = (30 + rng() * 90) * S;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.05 + rng() * 0.08})`;
      ctx.lineWidth = (0.8 + rng() * 1.8) * S;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len * 0.5, y - (2 + rng() * 6) * S, x + len, y + (rng() - 0.5) * 5 * S);
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme.extra === 'lava') {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const g = ctx.createRadialGradient(x, y, 0, x, y, (90 + rng() * 120) * S);
      g.addColorStop(0, 'rgba(255, 96, 30, 0.11)');
      g.addColorStop(1, 'rgba(255, 96, 30, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 200 * S, y - 200 * S, 400 * S, 400 * S);
    }
    // Low ash haze drifts across the refinery floor.
    for (let i = 0; i < 7; i++) {
      const x = rng() * w;
      const y = (0.16 + rng() * 0.8) * h;
      const rx = (80 + rng() * 170) * S;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, 'rgba(136, 116, 106, 0.055)');
      g.addColorStop(0.6, 'rgba(122, 102, 94, 0.024)');
      g.addColorStop(1, 'rgba(122, 102, 94, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.3, -0.06, 0, TAU);
      ctx.fill();
    }
    // Fine drifting sparks.
    for (let i = 0; i < 18; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.fillStyle = `rgba(255, ${150 + rng() * 60}, 70, ${0.14 + rng() * 0.22})`;
      ctx.beginPath();
      ctx.arc(x, y, (0.5 + rng() * 0.9) * S, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawSpawnCave(ctx, w, h, S, rng, theme, pathPts) {
  const start = (pathPts && pathPts[0]) || [0, h * 0.64];
  const cx = start[0] - 10 * S;
  const cy = start[1];
  const style = theme.caveStyle;

  ctx.save();
  if (style === 'hangar') {
    drawKaminoHangar(ctx, cx, cy, S, rng, theme);
    ctx.restore();
    return;
  }
  if (style === 'bunker') {
    drawBunkerGate(ctx, cx, cy, S, rng, theme);
    ctx.restore();
    return;
  }

  const rx = (style === 'lava' ? 70 : 62) * S;
  const ry = (style === 'lava' ? 46 : 42) * S;

  // outer shadow and bank
  ctx.fillStyle = style === 'lava' ? 'rgba(0, 0, 0, 0.45)' : 'rgba(26, 42, 52, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx + 18 * S, cy + 8 * S, rx * 1.06, ry * 1.04, -0.06, 0, TAU);
  ctx.fill();

  const rim = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
  rim.addColorStop(0, theme.caveRim[0]);
  rim.addColorStop(0.5, theme.caveRim[1]);
  rim.addColorStop(1, theme.caveRim[2]);
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  ctx.fill();

  // inner darkness / glow
  const dark = ctx.createRadialGradient(cx + rx * 0.45, cy, 4, cx + rx * 0.3, cy, rx);
  dark.addColorStop(0, style === 'lava' ? '#3a0d00' : theme.caveDark[0]);
  dark.addColorStop(0.62, theme.caveDark[1]);
  dark.addColorStop(1, 'rgba(36, 25, 15, 0)');
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(cx + 5 * S, cy, rx * 0.82, ry * 0.72, 0, 0, TAU);
  ctx.fill();

  if (style === 'ice') {
    // pale frozen rim
    ctx.strokeStyle = theme.caveLip;
    ctx.lineWidth = 2.4 * S;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.94, ry * 0.94, 0, -1.05, 1.05);
    ctx.stroke();
    // icicles
    ctx.fillStyle = 'rgba(226, 250, 255, 0.72)';
    for (let i = 0; i < 8; i++) {
      const a = -0.95 + i * 0.27;
      const ix = cx + Math.cos(a) * rx * 0.92;
      const iy = cy + Math.sin(a) * ry * 0.94;
      const len = (4 + rng() * 9) * S;
      ctx.beginPath();
      ctx.moveTo(ix - 1.6 * S, iy);
      ctx.lineTo(ix + 1.6 * S, iy);
      ctx.lineTo(ix, iy + len);
      ctx.closePath();
      ctx.fill();
    }
    // cold blue glow
    ctx.save();
    ctx.shadowColor = 'rgba(140, 220, 255, 0.8)';
    ctx.shadowBlur = 10 * S;
    ctx.fillStyle = 'rgba(170, 232, 255, 0.7)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + rx * 0.76, cy + side * ry * 0.66, 2.2 * S, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  } else if (style === 'lava') {
    // molten lip and rising heat
    ctx.save();
    ctx.shadowColor = 'rgba(255, 96, 24, 0.95)';
    ctx.shadowBlur = 16 * S;
    ctx.strokeStyle = theme.caveLip;
    ctx.lineWidth = 3.4 * S;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.94, ry * 0.94, 0, -1.05, 1.05);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 154, 62, 0.85)';
    ctx.lineWidth = 1.4 * S;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.9, ry * 0.9, 0, 2.1, 4.15);
    ctx.stroke();
    ctx.restore();
    // fire jets
    ctx.fillStyle = 'rgba(255, 140, 40, 0.5)';
    for (let i = 0; i < 5; i++) {
      const a = -0.7 + i * 0.35;
      const fx = cx + Math.cos(a) * rx * 1.02;
      const fy = cy + Math.sin(a) * ry * 1.02;
      ctx.beginPath();
      ctx.ellipse(fx, fy, (5 + rng() * 6) * S, (2 + rng() * 3) * S, a, 0, TAU);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = theme.caveLip;
    ctx.lineWidth = 2.2 * S;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.94, ry * 0.94, 0, -1.05, 1.05);
    ctx.stroke();
    ctx.strokeStyle = theme.caveEdge;
    ctx.lineWidth = 3.2 * S;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.9, ry * 0.9, 0, 2.1, 4.15);
    ctx.stroke();
  }

  // jagged rocks on the rim
  for (let i = 0; i < 7; i++) {
    const a = -0.9 + i * 0.3 + rng() * 0.12;
    const rr = 0.98 + rng() * 0.1;
    const px = cx + Math.cos(a) * rx * rr;
    const py = cy + Math.sin(a) * ry * rr;
    drawPebble(ctx, px, py, (3 + rng() * 4) * S, rng, rng() * TAU, theme);
  }

  // warning chevrons
  ctx.save();
  ctx.translate(cx + rx * 0.78, cy);
  ctx.globalAlpha = 0.72;
  for (let i = -1; i <= 1; i++) {
    ctx.fillStyle = i === 0 ? '#dba64d' : 'rgba(20, 12, 8, 0.8)';
    ctx.save();
    ctx.translate(0, i * 10 * S);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3.2 * S, -3.2 * S, 6.4 * S, 6.4 * S);
    ctx.restore();
  }
  ctx.restore();

  // alert lamps
  for (const side of [-1, 1]) {
    const lx = cx + rx * 0.76;
    const ly = cy + side * ry * 0.66;
    ctx.fillStyle = style === 'lava' ? 'rgba(255, 160, 60, 0.95)' : 'rgba(255, 92, 62, 0.9)';
    ctx.shadowColor = style === 'lava' ? 'rgba(255, 120, 40, 0.9)' : 'rgba(255, 80, 50, 0.9)';
    ctx.shadowBlur = 8 * S;
    ctx.beginPath();
    ctx.arc(lx, ly, 2.2 * S, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

/* White Tipoca City hangar mouth at the left edge of the field. */
function drawKaminoHangar(ctx, cx, cy, S, rng, theme) {
  const r = 60 * S;
  ctx.save();

  // cold light spilling out of the hangar
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.1);
  glow.addColorStop(0, 'rgba(126, 216, 255, 0.28)');
  glow.addColorStop(0.5, 'rgba(96, 186, 226, 0.09)');
  glow.addColorStop(1, 'rgba(96, 186, 226, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - r * 2.2, cy - r * 2.2, r * 4.4, r * 4.4);

  // platform disc
  const disc = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  disc.addColorStop(0, '#f4f9fb');
  disc.addColorStop(0.65, '#d6e2e8');
  disc.addColorStop(1, '#9db0bb');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#7f94a0';
  ctx.lineWidth = 2.4 * S;
  ctx.stroke();

  // concentric deck rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1.8 * S;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.8, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(112, 142, 158, 0.4)';
  ctx.lineWidth = 1.2 * S;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, 0, TAU);
  ctx.stroke();

  // dark hangar mouth facing the bridge
  ctx.fillStyle = '#05121d';
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.3, cy, r * 0.63, r * 0.78, 0, -Math.PI / 2, Math.PI / 2, false);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(24, 52, 70, 0.9)';
  ctx.lineWidth = 2 * S;
  ctx.stroke();

  // lit inner lip
  ctx.strokeStyle = 'rgba(126, 224, 255, 0.85)';
  ctx.lineWidth = 3 * S;
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.3, cy, r * 0.6, r * 0.76, 0, -Math.PI / 2.2, Math.PI / 2.2);
  ctx.stroke();

  // amber approach strobes on the rim
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.shadowColor = 'rgba(255, 196, 84, 0.9)';
    ctx.shadowBlur = 9 * S;
    ctx.fillStyle = 'rgba(255, 214, 120, 0.95)';
    ctx.beginPath();
    ctx.arc(cx + r * 0.72, cy + side * r * 0.62, 2.2 * S, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // deck grime
  ctx.strokeStyle = 'rgba(90, 118, 134, 0.22)';
  ctx.lineWidth = 1.1 * S;
  for (let i = 0; i < 5; i++) {
    const a = -1.2 + rng() * 2.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.34, cy + Math.sin(a) * r * 0.34);
    ctx.lineTo(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86);
    ctx.stroke();
  }

  ctx.restore();
}

/* Imperial style blast door used on Endor. */
function drawBunkerGate(ctx, cx, cy, S, rng, theme) {
  const wdt = 54 * S;
  const hgt = 66 * S;
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(cx + 14 * S, cy + hgt * 0.34, wdt * 0.95, 14 * S, 0, 0, TAU);
  ctx.fill();
  // concrete shell
  ctx.fillStyle = theme.caveRim[1];
  ctx.beginPath();
  ctx.moveTo(cx - wdt * 0.72, cy + hgt * 0.6);
  ctx.lineTo(cx - wdt * 0.58, cy - hgt * 0.1);
  ctx.quadraticCurveTo(cx, cy - hgt * 0.72, cx + wdt * 0.55, cy - hgt * 0.1);
  ctx.lineTo(cx + wdt * 0.7, cy + hgt * 0.6);
  ctx.closePath();
  ctx.fill();
  // door slabs
  const g = ctx.createLinearGradient(cx - wdt * 0.5, 0, cx + wdt * 0.5, 0);
  g.addColorStop(0, '#3a3d36');
  g.addColorStop(0.5, '#565b4f');
  g.addColorStop(1, '#2c2f28');
  ctx.fillStyle = g;
  ctx.fillRect(cx - wdt * 0.42, cy - hgt * 0.26, wdt * 0.84, hgt * 0.78);
  ctx.strokeStyle = 'rgba(10, 14, 8, 0.8)';
  ctx.lineWidth = 2 * S;
  ctx.strokeRect(cx - wdt * 0.42, cy - hgt * 0.26, wdt * 0.84, hgt * 0.78);
  ctx.beginPath();
  ctx.moveTo(cx, cy - hgt * 0.26);
  ctx.lineTo(cx, cy + hgt * 0.52);
  ctx.stroke();
  // ridge lines
  ctx.strokeStyle = 'rgba(140, 150, 130, 0.25)';
  ctx.lineWidth = 1 * S;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - wdt * 0.42, cy - hgt * 0.26 + i * hgt * 0.19);
    ctx.lineTo(cx + wdt * 0.42, cy - hgt * 0.26 + i * hgt * 0.19);
    ctx.stroke();
  }
  // red door lamps
  for (const side of [-1, 1]) {
    ctx.fillStyle = 'rgba(255, 74, 54, 0.95)';
    ctx.shadowColor = 'rgba(255, 70, 50, 0.9)';
    ctx.shadowBlur = 8 * S;
    ctx.beginPath();
    ctx.arc(cx + side * wdt * 0.44, cy - hgt * 0.34, 2.4 * S, 0, TAU);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  // moss and vines
  ctx.strokeStyle = 'rgba(88, 122, 54, 0.55)';
  ctx.lineWidth = 1.6 * S;
  for (let i = 0; i < 4; i++) {
    const vx = cx - wdt * 0.5 + rng() * wdt;
    ctx.beginPath();
    ctx.moveTo(vx, cy - hgt * 0.42);
    ctx.quadraticCurveTo(vx + 4 * S, cy - hgt * 0.1, vx - 2 * S, cy + hgt * 0.16);
    ctx.stroke();
  }
  ctx.restore();
}

function distanceToPath(x, y, pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy || 1;
    let t = ((x - ax) * dx + (y - ay) * dy) / l2;
    t = clamp(t, 0, 1);
    const px = ax + dx * t, py = ay + dy * t;
    best = Math.min(best, Math.hypot(x - px, y - py));
  }
  return best;
}

function drawPebble(ctx, x, y, r, rng, rot, theme = THEMES.desert) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = theme.pebbleShadow;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.3, r * 1.1, r * 0.7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = rng() > 0.5 ? theme.pebble[0] : theme.pebble[1];
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.72, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = theme.pebbleLit;
  ctx.beginPath();
  ctx.ellipse(-r * 0.22, -r * 0.22, r * 0.48, r * 0.28, -0.3, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawRock(ctx, x, y, r, rng, theme = THEMES.desert) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = theme.rockShadow;
  ctx.beginPath();
  ctx.ellipse(r * 0.3, r * 0.55, r * 1.15, r * 0.56, -0.15, 0, TAU);
  ctx.fill();

  const pts = [];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const rr = r * (0.68 + rng() * 0.35);
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.76 - r * 0.12]);
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, theme.rock[0]);
  g.addColorStop(0.55, theme.rock[1]);
  g.addColorStop(1, theme.rock[2]);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = theme.rockShadow;
  ctx.lineWidth = r * 0.09;
  ctx.stroke();

  // lit face
  ctx.beginPath();
  ctx.moveTo(-r * 0.7, -r * 0.15);
  ctx.lineTo(-r * 0.1, -r * 0.72);
  ctx.lineTo(r * 0.42, -r * 0.28);
  ctx.lineTo(-r * 0.05, -r * 0.02);
  ctx.closePath();
  ctx.fillStyle = theme.rockLit;
  ctx.fill();
  ctx.restore();
}

function drawVaporator(ctx, x, y, r, S) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(55, 33, 15, 0.3)';
  ctx.beginPath();
  ctx.ellipse(r * 0.6, r * 0.35, r * 2.1, r * 0.55, 0.1, 0, TAU);
  ctx.fill();

  const hgt = r * 6.1;
  const wdt = Math.max(2.2 * S, r * 0.6);
  const g = ctx.createLinearGradient(-wdt, 0, wdt, 0);
  g.addColorStop(0, '#6f6d64');
  g.addColorStop(0.45, '#c0bbab');
  g.addColorStop(0.7, '#9a968a');
  g.addColorStop(1, '#5a5851');
  ctx.fillStyle = g;
  ctx.fillRect(-wdt, -hgt, wdt * 2, hgt);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(-wdt * 0.45, -hgt + 2, wdt * 0.4, hgt - 4);

  // rings
  for (let i = 1; i < 5; i++) {
    ctx.fillStyle = 'rgba(61, 58, 51, 0.4)';
    ctx.fillRect(-wdt * 1.15, -hgt * (i / 5), wdt * 2.3, Math.max(1, r * 0.18));
  }
  // head
  ctx.fillStyle = '#8f8c80';
  ctx.beginPath();
  ctx.ellipse(0, -hgt, r * 1.1, r * 0.55, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#5b594f';
  ctx.beginPath();
  ctx.ellipse(0, -hgt - r * 0.28, r * 0.7, r * 0.3, 0, 0, TAU);
  ctx.fill();
  // little solar panel
  ctx.save();
  ctx.translate(r * 1.35, -hgt * 0.74);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#26333a';
  ctx.fillRect(-r * 0.9, -r * 0.45, r * 1.8, r * 0.9);
  ctx.strokeStyle = 'rgba(112, 172, 186, 0.45)';
  ctx.lineWidth = 0.6 * S;
  ctx.strokeRect(-r * 0.9, -r * 0.45, r * 1.8, r * 0.9);
  ctx.restore();
  ctx.restore();
}

function drawHut(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(51, 30, 13, 0.32)';
  ctx.beginPath();
  ctx.ellipse(r * 0.55, r * 0.65, r * 1.5, r * 0.62, -0.1, 0, TAU);
  ctx.fill();

  // dome
  const g = ctx.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.25);
  g.addColorStop(0, '#e6cfa4');
  g.addColorStop(0.5, '#c8aa7b');
  g.addColorStop(1, '#9c7c52');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI, TAU);
  ctx.quadraticCurveTo(r, r * 0.35, r * 0.8, r * 0.45);
  ctx.lineTo(-r * 0.8, r * 0.45);
  ctx.quadraticCurveTo(-r, r * 0.35, -r, 0);
  ctx.closePath();
  ctx.fill();

  // door
  ctx.fillStyle = '#3a2a1b';
  roundRect(ctx, -r * 0.26, -r * 0.42, r * 0.52, r * 0.85, r * 0.26);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 197, 100, 0.3)';
  ctx.fillRect(-r * 0.2, -r * 0.32, r * 0.4, r * 0.06);

  // antenna
  ctx.strokeStyle = '#6b5a44';
  ctx.lineWidth = Math.max(0.8 * S, r * 0.055);
  ctx.beginPath();
  ctx.moveTo(r * 0.46, -r * 0.62);
  ctx.lineTo(r * 0.72, -r * 1.4);
  ctx.stroke();
  ctx.fillStyle = '#d6b379';
  ctx.beginPath();
  ctx.arc(r * 0.72, -r * 1.4, r * 0.11, 0, TAU);
  ctx.fill();

  // seam
  ctx.strokeStyle = 'rgba(100, 72, 42, 0.4)';
  ctx.lineWidth = 0.7 * S;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, Math.PI * 1.06, Math.PI * 1.94);
  ctx.stroke();
  ctx.restore();
}

function drawBone(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35 + rng() * 0.7);
  ctx.fillStyle = 'rgba(54, 32, 14, 0.25)';
  ctx.beginPath();
  ctx.ellipse(r * 0.4, r * 0.32, r * 1.7, r * 0.38, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#d3bd98';
  ctx.lineWidth = Math.max(1.1 * S, r * 0.14);
  ctx.lineCap = 'round';
  // spine
  ctx.beginPath();
  ctx.moveTo(-r * 1.6, 0);
  ctx.quadraticCurveTo(0, r * 0.3, r * 1.7, -r * 0.05);
  ctx.stroke();
  // ribs
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const rx = -r * 1.1 + t * r * 2;
    const ry = Math.sin(t * Math.PI) * r * 0.2;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + r * 0.2, -r * 0.7, rx + r * 0.65, -r * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + r * 0.05, r * 0.4, rx + r * 0.35, r * 0.6);
    ctx.stroke();
  }
  // skull
  ctx.fillStyle = '#d8c39f';
  ctx.beginPath();
  ctx.ellipse(r * 1.48, -r * 0.15, r * 0.42, r * 0.3, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#5a452d';
  ctx.beginPath();
  ctx.arc(r * 1.35, -r * 0.22, r * 0.08, 0, TAU);
  ctx.arc(r * 1.58, -r * 0.24, r * 0.08, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawCactus(ctx, x, y, r, S) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(53, 33, 15, 0.25)';
  ctx.beginPath();
  ctx.ellipse(r * 0.4, r * 0.15, r * 0.8, r * 0.28, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#7b7c46';
  ctx.lineWidth = Math.max(1.2 * S, r * 0.38);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, r * 0.1);
  ctx.lineTo(0, -r * 1.35);
  ctx.moveTo(0, -r * 0.4);
  ctx.quadraticCurveTo(-r * 0.65, -r * 0.55, -r * 0.65, -r * 0.95);
  ctx.moveTo(0, -r * 0.75);
  ctx.quadraticCurveTo(r * 0.55, -r * 0.9, r * 0.55, -r * 1.25);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(170, 180, 104, 0.5)';
  ctx.lineWidth = Math.max(0.5 * S, r * 0.1);
  ctx.beginPath();
  ctx.moveTo(-r * 0.12, r * 0.05);
  ctx.lineTo(-r * 0.12, -r * 1.3);
  ctx.stroke();
  ctx.restore();
}

function drawCrate(ctx, x, y, r, S, theme = THEMES.desert) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.1);
  ctx.fillStyle = theme.rockShadow;
  ctx.fillRect(-r * 0.8 + 2, -r * 0.6 + 3, r * 1.7, r * 1.3);
  ctx.fillStyle = theme.extra === 'desert' ? '#7e6441' : '#59605d';
  ctx.fillRect(-r * 0.85, -r * 0.65, r * 1.7, r * 1.3);
  ctx.strokeStyle = theme.extra === 'desert' ? '#57432b' : '#343a37';
  ctx.lineWidth = 1.2 * S;
  ctx.strokeRect(-r * 0.85, -r * 0.65, r * 1.7, r * 1.3);
  ctx.beginPath();
  ctx.moveTo(-r * 0.85, -r * 0.65);
  ctx.lineTo(r * 0.85, r * 0.65);
  ctx.moveTo(r * 0.85, -r * 0.65);
  ctx.lineTo(-r * 0.85, r * 0.65);
  ctx.strokeStyle = theme.pebbleLit;
  ctx.stroke();
  ctx.restore();
}

/* —— Hoth props —— */
function drawIceCrystal(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(20, 50, 66, 0.22)';
  ctx.beginPath();
  ctx.ellipse(r * 0.2, r * 0.3, r * 1.1, r * 0.34, 0, 0, TAU);
  ctx.fill();
  const shards = 4;
  for (let i = 0; i < shards; i++) {
    const a = -0.9 + i * 0.55;
    const h = r * (1.2 + rng() * 1.8);
    const w = r * (0.22 + rng() * 0.18);
    const g = ctx.createLinearGradient(0, -h, 0, 0);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    g.addColorStop(0.45, 'rgba(168, 220, 238, 0.85)');
    g.addColorStop(1, 'rgba(84, 140, 164, 0.55)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.2 - w, 0);
    ctx.lineTo(Math.cos(a) * h * 0.45, -h);
    ctx.lineTo(Math.cos(a) * r * 0.2 + w, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 0.6 * S;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSnowdrift(ctx, x, y, r, S) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(40, 74, 92, 0.18)';
  ctx.beginPath();
  ctx.ellipse(r * 0.16, r * 0.34, r * 1.35, r * 0.4, 0, 0, TAU);
  ctx.fill();
  const g = ctx.createLinearGradient(0, -r * 0.75, 0, r * 0.3);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  g.addColorStop(0.6, 'rgba(214, 236, 244, 0.95)');
  g.addColorStop(1, 'rgba(158, 194, 210, 0.9)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.35, r * 0.72, 0, Math.PI, TAU);
  ctx.quadraticCurveTo(r * 1.35, r * 0.22, r * 0.9, r * 0.24);
  ctx.lineTo(-r * 0.9, r * 0.24);
  ctx.quadraticCurveTo(-r * 1.35, r * 0.22, -r * 1.35, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1 * S;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.05, r * 0.85, r * 0.42, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.restore();
}

function drawAntenna(ctx, x, y, r, S) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(40, 60, 70, 0.28)';
  ctx.beginPath();
  ctx.ellipse(r * 0.2, r * 0.25, r * 1.6, r * 0.4, 0, 0, TAU);
  ctx.fill();
  // base
  ctx.fillStyle = '#6f7f86';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.05, r * 0.36, 0, 0, TAU);
  ctx.fill();
  // mast
  ctx.strokeStyle = '#9fb2ba';
  ctx.lineWidth = Math.max(1.2 * S, r * 0.16);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-r * 0.25, -r * 2.1);
  ctx.stroke();
  // dish
  ctx.save();
  ctx.translate(-r * 0.2, -r * 1.9);
  ctx.rotate(-0.6);
  const g = ctx.createLinearGradient(0, -r * 0.7, 0, r * 0.7);
  g.addColorStop(0, '#e5eef1');
  g.addColorStop(1, '#8799a1');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.9, r * 0.42, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#5c6c73';
  ctx.lineWidth = 0.8 * S;
  ctx.stroke();
  ctx.restore();
  // beacon
  ctx.fillStyle = 'rgba(255, 96, 70, 0.95)';
  ctx.shadowColor = 'rgba(255, 80, 60, 0.9)';
  ctx.shadowBlur = 7 * S;
  ctx.beginPath();
  ctx.arc(-r * 0.25, -r * 2.2, Math.max(1.2 * S, r * 0.14), 0, TAU);
  ctx.fill();
  ctx.restore();
}

/* —— Hoth landmarks —— */
function drawHothCliff(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  // long blue shadow cast by the prevailing wind
  ctx.fillStyle = 'rgba(35, 72, 92, 0.24)';
  ctx.beginPath();
  ctx.ellipse(r * 0.65, r * 0.55, r * 1.9, r * 0.66, 0.12, 0, TAU);
  ctx.fill();

  // layered ice wall
  const wall = ctx.createLinearGradient(0, -r * 0.4, 0, r * 0.95);
  wall.addColorStop(0, '#d9edf5');
  wall.addColorStop(0.38, '#9dc2d2');
  wall.addColorStop(0.72, '#6f98ab');
  wall.addColorStop(1, '#4d7488');
  ctx.fillStyle = wall;
  ctx.beginPath();
  ctx.moveTo(-r * 1.55, -r * 0.12);
  ctx.lineTo(-r * 1.1, -r * 0.58);
  ctx.lineTo(-r * 0.15, -r * 0.78);
  ctx.lineTo(r * 0.92, -r * 0.54);
  ctx.lineTo(r * 1.5, -r * 0.02);
  ctx.lineTo(r * 1.15, r * 0.82);
  ctx.lineTo(r * 0.1, r * 0.98);
  ctx.lineTo(-r * 0.9, r * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(55, 91, 108, 0.65)';
  ctx.lineWidth = Math.max(0.7 * S, r * 0.035);
  ctx.stroke();

  // snow-capped top shelf
  const top = ctx.createLinearGradient(0, -r * 0.8, 0, r * 0.28);
  top.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  top.addColorStop(0.55, '#e9f7fc');
  top.addColorStop(1, '#c3e0eb');
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(-r * 1.48, -r * 0.16);
  ctx.lineTo(-r * 1.02, -r * 0.52);
  ctx.lineTo(-r * 0.12, -r * 0.7);
  ctx.lineTo(r * 0.86, -r * 0.5);
  ctx.lineTo(r * 1.38, -r * 0.06);
  ctx.lineTo(r * 0.98, r * 0.34);
  ctx.lineTo(-r * 0.04, r * 0.5);
  ctx.lineTo(-r * 0.95, r * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = Math.max(0.5 * S, r * 0.025);
  ctx.stroke();

  // wind-scoured grooves and fracture lines
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const yy = -r * 0.35 + i * r * 0.16;
    ctx.strokeStyle = `rgba(107, 153, 173, ${0.18 + rng() * 0.2})`;
    ctx.lineWidth = (0.5 + rng() * 0.6) * S;
    ctx.beginPath();
    ctx.moveTo(-r * (0.85 + rng() * 0.4), yy);
    ctx.quadraticCurveTo(0, yy - r * 0.12, r * (0.8 + rng() * 0.4), yy + r * 0.04);
    ctx.stroke();
  }
  // blue ice strata on the exposed face
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(76, 134, 160, ${0.22 + rng() * 0.16})`;
    ctx.lineWidth = (0.7 + rng() * 0.7) * S;
    ctx.beginPath();
    ctx.moveTo(-r * 1.2 + i * r * 0.18, r * 0.1 + i * r * 0.18);
    ctx.quadraticCurveTo(0, r * 0.35 + i * r * 0.12, r * 1.1, r * 0.08 + i * r * 0.17);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function drawShieldGen(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(28, 58, 76, 0.28)';
  ctx.beginPath();
  ctx.ellipse(r * 0.3, r * 0.7, r * 1.65, r * 0.52, -0.08, 0, TAU);
  ctx.fill();

  // armoured base ring
  const base = ctx.createLinearGradient(0, -r * 0.35, 0, r * 0.6);
  base.addColorStop(0, '#c2d5dd');
  base.addColorStop(0.5, '#7f98a5');
  base.addColorStop(1, '#445d6b');
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.2, r * 1.15, r * 0.55, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#314954';
  ctx.lineWidth = Math.max(0.7 * S, r * 0.04);
  ctx.stroke();
  ctx.fillStyle = 'rgba(190, 224, 237, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.08, r * 0.88, r * 0.34, 0, 0, TAU);
  ctx.fill();

  // support struts
  ctx.strokeStyle = '#607b89';
  ctx.lineWidth = Math.max(1.0 * S, r * 0.075);
  for (const side of [-1, 0, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.78, r * 0.18);
    ctx.lineTo(side * r * 0.42, -r * 0.56);
    ctx.stroke();
  }

  // tilted parabolic dish
  ctx.save();
  ctx.translate(0, -r * 0.72);
  ctx.rotate(-0.18);
  const dish = ctx.createLinearGradient(-r * 1.25, -r * 0.7, r * 1.1, r * 0.7);
  dish.addColorStop(0, '#f8fdff');
  dish.addColorStop(0.42, '#d7e9f0');
  dish.addColorStop(0.78, '#9dbac7');
  dish.addColorStop(1, '#6f8f9e');
  ctx.fillStyle = dish;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.3, r * 0.72, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#526f7d';
  ctx.lineWidth = Math.max(0.8 * S, r * 0.045);
  ctx.stroke();
  // concentric dish panels
  ctx.strokeStyle = 'rgba(88, 120, 134, 0.55)';
  ctx.lineWidth = 0.55 * S;
  for (const k of [0.3, 0.58, 0.82]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.3 * k, r * 0.72 * k, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-r * 1.25, 0);
  ctx.lineTo(r * 1.25, 0);
  ctx.stroke();
  // receiver hub
  ctx.fillStyle = '#3c515b';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#d9f4ff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.1, 0, TAU);
  ctx.fill();
  // dish edge lights
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + 0.35;
    ctx.fillStyle = i % 2 ? 'rgba(255, 118, 88, 0.95)' : 'rgba(138, 232, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 1.18, Math.sin(a) * r * 0.64, r * 0.055, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // shield projector glow
  const glow = ctx.createRadialGradient(0, -r * 0.75, 0, 0, -r * 0.75, r * 1.8);
  glow.addColorStop(0, 'rgba(134, 232, 255, 0.26)');
  glow.addColorStop(0.55, 'rgba(134, 232, 255, 0.08)');
  glow.addColorStop(1, 'rgba(134, 232, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -r * 0.75, r * 1.8, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawSnowSpeeder(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.34 + rng() * 0.22);
  ctx.fillStyle = 'rgba(31, 58, 74, 0.28)';
  ctx.beginPath();
  ctx.ellipse(r * 0.18, r * 0.42, r * 1.7, r * 0.45, 0.06, 0, TAU);
  ctx.fill();

  // bent starboard wing and ski
  ctx.fillStyle = '#8fa6b1';
  ctx.beginPath();
  ctx.moveTo(-r * 0.3, r * 0.15);
  ctx.lineTo(r * 1.45, r * 1.02);
  ctx.lineTo(r * 1.22, r * 1.28);
  ctx.lineTo(-r * 0.55, r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a616e';
  ctx.lineWidth = 0.6 * S;
  ctx.stroke();

  // port wing
  ctx.fillStyle = '#b6c8d0';
  ctx.beginPath();
  ctx.moveTo(-r * 0.35, -r * 0.12);
  ctx.lineTo(-r * 1.15, -r * 0.82);
  ctx.lineTo(-r * 0.92, -r * 1.0);
  ctx.lineTo(-r * 0.08, -r * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#556c79';
  ctx.lineWidth = 0.6 * S;
  ctx.stroke();

  // fuselage
  const hull = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
  hull.addColorStop(0, '#f1f7f9');
  hull.addColorStop(0.45, '#c4d4da');
  hull.addColorStop(1, '#8097a2');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-r * 0.85, -r * 0.24);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.52, r * 0.78, -r * 0.34);
  ctx.quadraticCurveTo(r * 1.24, -r * 0.18, r * 1.36, 0);
  ctx.quadraticCurveTo(r * 1.24, r * 0.18, r * 0.78, r * 0.34);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.52, -r * 0.85, r * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4f6672';
  ctx.lineWidth = 0.7 * S;
  ctx.stroke();

  // orange Rebel stripes and cockpit
  ctx.fillStyle = 'rgba(234, 112, 48, 0.85)';
  ctx.fillRect(-r * 0.62, -r * 0.32, r * 0.28, r * 0.64);
  ctx.fillRect(-r * 0.12, -r * 0.38, r * 0.2, r * 0.76);
  ctx.fillStyle = '#263c47';
  ctx.beginPath();
  ctx.ellipse(r * 0.28, 0, r * 0.33, r * 0.26, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(144, 222, 244, 0.85)';
  ctx.beginPath();
  ctx.ellipse(r * 0.32, 0, r * 0.16, r * 0.12, 0, 0, TAU);
  ctx.fill();

  // snow piled over the wreck
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, r * 0.34, r * 0.9, r * 0.24, 0.12, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(r * 0.98, r * 0.46, r * 0.48, r * 0.16, -0.3, 0, TAU);
  ctx.fill();
  // scorched patch
  ctx.fillStyle = 'rgba(52, 49, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.55, -r * 0.12, r * 0.35, r * 0.22, 0.3, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawFrozenLake(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  // snow bank rim
  ctx.fillStyle = 'rgba(44, 82, 101, 0.18)';
  ctx.beginPath();
  ctx.ellipse(r * 0.12, r * 0.22, r * 1.65, r * 0.95, -0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.52, r * 0.84, -0.1, 0, TAU);
  ctx.fill();

  // pale blue ice
  const ice = ctx.createRadialGradient(-r * 0.2, -r * 0.1, r * 0.1, 0, 0, r * 1.25);
  ice.addColorStop(0, 'rgba(203, 238, 249, 0.95)');
  ice.addColorStop(0.52, 'rgba(143, 198, 220, 0.9)');
  ice.addColorStop(1, 'rgba(92, 151, 178, 0.9)');
  ctx.fillStyle = ice;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.32, r * 0.7, -0.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 0.8 * S;
  ctx.stroke();

  // pressure cracks radiating from the centre
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = rng() * TAU;
    const len = r * (0.35 + rng() * 0.6);
    ctx.strokeStyle = `rgba(59, 114, 140, ${0.22 + rng() * 0.22})`;
    ctx.lineWidth = (0.4 + rng() * 0.55) * S;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len * 0.45, Math.sin(a) * len * 0.28);
    ctx.lineTo(Math.cos(a + 0.14) * len, Math.sin(a + 0.14) * len * 0.62);
    ctx.stroke();
  }
  ctx.restore();

  // wind-burnished highlight and a dusting of snow
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1.0 * S;
  ctx.beginPath();
  ctx.ellipse(-r * 0.18, -r * 0.08, r * 0.92, r * 0.42, -0.16, Math.PI * 0.92, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath();
  ctx.ellipse(r * 0.55, -r * 0.22, r * 0.42, r * 0.13, -0.22, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawCrevasse(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.28 + rng() * 0.5);
  // bright snow lip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.75, r * 0.52, 0, 0, TAU);
  ctx.fill();

  // jagged fracture
  const pts = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    pts.push([(t - 0.5) * r * 3.1, (rng() - 0.5) * r * 0.48]);
  }
  ctx.fillStyle = 'rgba(20, 56, 76, 0.9)';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1] - r * 0.2);
  for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1] - r * 0.2);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + r * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(119, 187, 213, 0.85)';
  ctx.lineWidth = 0.8 * S;
  ctx.stroke();

  // deep blue inner glow
  ctx.strokeStyle = 'rgba(68, 144, 177, 0.7)';
  ctx.lineWidth = 1.2 * S;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
    else ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.stroke();

  // snow bridges
  for (let i = 1; i < n - 1; i += 3) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.1 * S;
    ctx.beginPath();
    ctx.moveTo(pts[i][0] - r * 0.12, pts[i][1] - r * 0.22);
    ctx.lineTo(pts[i][0] + r * 0.1, pts[i][1] + r * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

/* —— Mustafar props —— */
function drawBasalt(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(r * 0.2, r * 0.3, r * 1.15, r * 0.4, 0, 0, TAU);
  ctx.fill();
  const cols = 4;
  for (let i = 0; i < cols; i++) {
    const a = -0.8 + i * 0.5 + rng() * 0.1;
    const h = r * (1.5 + rng() * 1.6);
    const w = r * (0.3 + rng() * 0.22);
    const bx = Math.cos(a) * r * 0.5;
    const g = ctx.createLinearGradient(bx - w, 0, bx + w, 0);
    g.addColorStop(0, '#4c3731');
    g.addColorStop(0.45, '#33241f');
    g.addColorStop(1, '#1b1210');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(bx - w, 0);
    ctx.lineTo(bx - w * 0.6, -h);
    ctx.lineTo(bx + w * 0.62, -h * 0.94);
    ctx.lineTo(bx + w, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 110, 40, 0.22)';
    ctx.lineWidth = 0.7 * S;
    ctx.stroke();
  }
  ctx.restore();
}

function drawLavaPool(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  // scorched rim
  ctx.fillStyle = 'rgba(10, 6, 5, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.5, r * 0.78, 0, 0, TAU);
  ctx.fill();
  // molten glow
  ctx.shadowColor = 'rgba(255, 96, 24, 0.9)';
  ctx.shadowBlur = 18 * S;
  const g = ctx.createRadialGradient(0, -r * 0.1, r * 0.15, 0, 0, r * 1.2);
  g.addColorStop(0, 'rgba(255, 226, 150, 0.95)');
  g.addColorStop(0.35, 'rgba(255, 156, 52, 0.95)');
  g.addColorStop(0.7, 'rgba(214, 62, 16, 0.9)');
  g.addColorStop(1, 'rgba(80, 20, 6, 0.9)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.15, r * 0.55, 0, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  // crust islands
  for (let i = 0; i < 5; i++) {
    const a = rng() * TAU;
    const d = rng() * r * 0.85;
    ctx.fillStyle = 'rgba(28, 14, 10, 0.8)';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d * 0.5, (3 + rng() * 6) * S, (2 + rng() * 3) * S, rng() * TAU, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawPipe(ctx, x, y, r, S) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(-r * 1.8 + 2, r * 0.35, r * 3.6, r * 0.36);
  const g = ctx.createLinearGradient(0, -r * 0.7, 0, r * 0.4);
  g.addColorStop(0, '#8a7568');
  g.addColorStop(0.45, '#5c4a41');
  g.addColorStop(1, '#332621');
  ctx.fillStyle = g;
  ctx.fillRect(-r * 1.9, -r * 0.55, r * 3.8, r * 0.95);
  ctx.strokeStyle = '#241a16';
  ctx.lineWidth = 1.1 * S;
  ctx.strokeRect(-r * 1.9, -r * 0.55, r * 3.8, r * 0.95);
  // flanges
  for (const fx of [-r * 1.5, 0, r * 1.5]) {
    ctx.fillStyle = '#6f5b50';
    ctx.fillRect(fx - r * 0.16, -r * 0.68, r * 0.32, r * 1.2);
  }
  // warning stripe
  ctx.fillStyle = 'rgba(255, 176, 60, 0.65)';
  ctx.fillRect(-r * 0.55, -r * 0.28, r * 1.1, r * 0.12);
  ctx.restore();
}

/* —— Endor props —— */
function drawTree(ctx, x, y, r, S, rng, theme) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(4, 14, 5, 0.4)';
  ctx.beginPath();
  ctx.ellipse(r * 0.25, r * 0.3, r * 1.3, r * 0.4, 0, 0, TAU);
  ctx.fill();
  // trunk
  const g = ctx.createLinearGradient(-r * 0.4, 0, r * 0.4, 0);
  g.addColorStop(0, '#4a3a26');
  g.addColorStop(0.45, '#6a5537');
  g.addColorStop(1, '#2f2417');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-r * 0.38, 0);
  ctx.quadraticCurveTo(-r * 0.3, -r * 2.2, -r * 0.55, -r * 3.4);
  ctx.lineTo(r * 0.45, -r * 3.55);
  ctx.quadraticCurveTo(r * 0.28, -r * 2.1, r * 0.36, 0);
  ctx.closePath();
  ctx.fill();
  // roots
  ctx.strokeStyle = '#3c2e1d';
  ctx.lineWidth = Math.max(1.2 * S, r * 0.1);
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.3, -r * 0.1);
    ctx.quadraticCurveTo(side * r * 0.9, r * 0.1, side * r * 1.2, r * 0.28);
    ctx.stroke();
  }
  // canopy
  const cy = -r * 3.3;
  for (let i = 0; i < 6; i++) {
    const a = rng() * TAU;
    const d = rng() * r * 1.15;
    const rx = r * (0.9 + rng() * 0.7);
    ctx.fillStyle = i % 2 ? 'rgba(56, 92, 42, 0.92)' : 'rgba(74, 116, 52, 0.9)';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * d, cy + Math.sin(a) * d * 0.5, rx, rx * 0.62, rng() * TAU, 0, TAU);
    ctx.fill();
  }
  // sunlit crown
  ctx.fillStyle = 'rgba(146, 186, 92, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.4, cy - r * 0.5, r * 0.9, r * 0.5, -0.3, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawFern(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(6, 18, 6, 0.3)';
  ctx.beginPath();
  ctx.ellipse(r * 0.2, r * 0.2, r * 1.2, r * 0.32, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(104, 150, 66, 0.9)';
  ctx.lineWidth = Math.max(0.8 * S, r * 0.1);
  ctx.lineCap = 'round';
  const fronds = 7;
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI + (i / (fronds - 1)) * Math.PI;
    const len = r * (1.3 + rng() * 0.8);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * len * 0.5, Math.sin(a) * len * 0.5 - len * 0.35, Math.cos(a) * len, Math.sin(a) * len * 0.45);
    ctx.strokeStyle = i % 2 ? 'rgba(104, 150, 66, 0.85)' : 'rgba(72, 116, 48, 0.9)';
    ctx.stroke();
  }
  ctx.restore();
}

function drawLog(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.32 + rng() * 0.3);
  ctx.fillStyle = 'rgba(6, 16, 6, 0.35)';
  ctx.beginPath();
  ctx.ellipse(r * 0.15, r * 0.3, r * 1.8, r * 0.4, 0, 0, TAU);
  ctx.fill();
  const g = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
  g.addColorStop(0, '#6c5637');
  g.addColorStop(0.5, '#4d3d27');
  g.addColorStop(1, '#2d2417');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(-r * 1.4, 0, r * 0.28, r * 0.5, 0, 0, TAU);
  ctx.lineTo(r * 1.3, -r * 0.5);
  ctx.ellipse(r * 1.4, 0, r * 0.28, r * 0.5, 0, 0, TAU);
  ctx.lineTo(-r * 1.4, r * 0.5);
  ctx.closePath();
  ctx.fill();
  // rings on the cut end
  ctx.strokeStyle = 'rgba(180, 152, 102, 0.5)';
  ctx.lineWidth = 0.6 * S;
  ctx.beginPath();
  ctx.ellipse(r * 1.4, 0, r * 0.16, r * 0.3, 0, 0, TAU);
  ctx.stroke();
  // moss
  ctx.strokeStyle = 'rgba(96, 140, 62, 0.6)';
  ctx.lineWidth = Math.max(0.8 * S, r * 0.08);
  ctx.beginPath();
  ctx.moveTo(-r * 1.2, -r * 0.4);
  ctx.quadraticCurveTo(0, -r * 0.7, r * 1.2, -r * 0.4);
  ctx.stroke();
  ctx.restore();
}

function drawBunker(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(4, 12, 4, 0.4)';
  ctx.beginPath();
  ctx.ellipse(r * 0.2, r * 0.35, r * 1.35, r * 0.4, 0, 0, TAU);
  ctx.fill();
  // concrete block
  const g = ctx.createLinearGradient(0, -r * 0.8, 0, r * 0.3);
  g.addColorStop(0, '#8b9186');
  g.addColorStop(1, '#4a4f46');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-r * 1.1, r * 0.3);
  ctx.lineTo(-r * 0.95, -r * 0.55);
  ctx.lineTo(r * 0.85, -r * 0.55);
  ctx.lineTo(r * 1.1, r * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#333730';
  ctx.lineWidth = 1.1 * S;
  ctx.stroke();
  // slit
  ctx.fillStyle = '#111712';
  ctx.fillRect(-r * 0.62, -r * 0.3, r * 1.2, r * 0.2);
  // red lamp
  ctx.fillStyle = 'rgba(255, 84, 62, 0.95)';
  ctx.shadowColor = 'rgba(255, 70, 50, 0.9)';
  ctx.shadowBlur = 6 * S;
  ctx.beginPath();
  ctx.arc(r * 0.72, -r * 0.12, Math.max(1 * S, r * 0.09), 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  // dish
  ctx.strokeStyle = '#6e756b';
  ctx.lineWidth = Math.max(1 * S, r * 0.08);
  ctx.beginPath();
  ctx.moveTo(-r * 0.45, -r * 0.55);
  ctx.lineTo(-r * 0.65, -r * 1.15);
  ctx.stroke();
  ctx.fillStyle = '#9aa297';
  ctx.beginPath();
  ctx.ellipse(-r * 0.68, -r * 1.2, r * 0.3, r * 0.16, -0.5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/* Tipoca City dome platform: white rings, a lit dome cap and support struts. */
function drawKaminoDome(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);

  // deep water shadow, offset away from the storm light
  ctx.fillStyle = 'rgba(0, 7, 14, 0.32)';
  ctx.beginPath();
  ctx.ellipse(r * 0.18, r * 0.24, r * 1.1, r * 1.0, 0.1, 0, TAU);
  ctx.fill();

  // outer landing ring: bright white deck with a dark metallic edge
  const rim = ctx.createRadialGradient(-r * 0.34, -r * 0.36, r * 0.06, 0, 0, r);
  rim.addColorStop(0, '#ffffff');
  rim.addColorStop(0.55, '#e6eef3');
  rim.addColorStop(1, '#8ea4b1');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#5c7484';
  ctx.lineWidth = 2.4 * S;
  ctx.stroke();

  // inner deck plate, deliberately darker so the white rim pops
  ctx.fillStyle = '#c2d1da';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(69, 92, 107, 0.55)';
  ctx.lineWidth = 1.2 * S;
  ctx.stroke();

  // service ring and radial struts
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 1.9 * S;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(78, 102, 119, 0.45)';
  ctx.lineWidth = 1.2 * S;
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + 0.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
    ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
    ctx.stroke();
  }

  // dark foundation seam under the dome cap
  ctx.fillStyle = 'rgba(46, 68, 84, 0.5)';
  ctx.beginPath();
  ctx.arc(r * 0.05, r * 0.08, r * 0.64, 0, TAU);
  ctx.fill();

  // dome itself, lit from the upper left
  const dome = ctx.createRadialGradient(-r * 0.26, -r * 0.3, r * 0.03, 0, 0, r * 0.62);
  dome.addColorStop(0, '#ffffff');
  dome.addColorStop(0.34, '#f4f9fb');
  dome.addColorStop(0.72, '#ccdae3');
  dome.addColorStop(1, '#7d94a1');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#5d7686';
  ctx.lineWidth = 1.5 * S;
  ctx.stroke();

  // crisp specular arc and lower bounce light
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 2.2 * S;
  ctx.beginPath();
  ctx.arc(-r * 0.02, -r * 0.03, r * 0.47, -2.55, -1.05);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(160, 226, 250, 0.5)';
  ctx.lineWidth = 1.2 * S;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.56, 0.7, 2.1);
  ctx.stroke();

  // concentric dome seams
  ctx.strokeStyle = 'rgba(94, 120, 136, 0.5)';
  ctx.lineWidth = 1 * S;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.4, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 0.8 * S;
  ctx.beginPath();
  ctx.arc(-r * 0.02, -r * 0.02, r * 0.4, -2.6, -1.2);
  ctx.stroke();

  // dark viewport slots around the base and lit landing beacons
  ctx.fillStyle = 'rgba(28, 48, 62, 0.65)';
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + 0.39;
    ctx.save();
    ctx.translate(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
    ctx.rotate(a + Math.PI / 2);
    roundRect(ctx, -r * 0.055, -r * 0.02, r * 0.11, r * 0.04, r * 0.015);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.shadowColor = 'rgba(132, 224, 255, 0.95)';
  ctx.shadowBlur = 6 * S;
  ctx.fillStyle = 'rgba(198, 248, 255, 0.95)';
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + 0.5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.91, Math.sin(a) * r * 0.91, Math.max(0.8 * S, r * 0.024), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

/* Slender city spire seen from above: stacked white rings climbing to a point. */
function drawKaminoSpire(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0, 9, 18, 0.38)';
  ctx.beginPath();
  ctx.ellipse(r * 0.34, r * 0.4, r * 0.96, r * 0.42, 0.35, 0, TAU);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const rr = r * (1 - i * 0.19);
    const shade = 0.9 - i * 0.06;
    ctx.fillStyle = `rgba(${224 * shade + 12}, ${235 * shade + 12}, ${242 * shade + 10}, 1)`;
    ctx.beginPath();
    ctx.arc(-i * r * 0.06, -i * r * 0.07, rr, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(110, 138, 154, ${0.3 + i * 0.08})`;
    ctx.lineWidth = 1 * S;
    ctx.stroke();
  }

  ctx.fillStyle = '#f8fcfd';
  ctx.beginPath();
  ctx.arc(-r * 0.18, -r * 0.21, r * 0.16, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(130, 220, 250, 0.7)';
  ctx.lineWidth = 1.2 * S;
  ctx.stroke();

  // signal light
  ctx.save();
  ctx.shadowColor = 'rgba(255, 92, 72, 0.9)';
  ctx.shadowBlur = 7 * S;
  ctx.fillStyle = 'rgba(255, 120, 98, 0.95)';
  ctx.beginPath();
  ctx.arc(-r * 0.18, -r * 0.21, Math.max(0.8 * S, r * 0.045), 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/* Small comms platform with a cross-arm mast and dish. */
function drawKaminoAntenna(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0, 9, 18, 0.36)';
  ctx.beginPath();
  ctx.ellipse(r * 0.18, r * 0.24, r * 1.05, r * 0.72, 0.15, 0, TAU);
  ctx.fill();

  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r);
  g.addColorStop(0, '#f3f9fb');
  g.addColorStop(0.7, '#cfdde4');
  g.addColorStop(1, '#93a7b2');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#7d929e';
  ctx.lineWidth = 1.2 * S;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(116, 144, 160, 0.55)';
  ctx.lineWidth = 1 * S;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, TAU);
  ctx.stroke();

  // mast and cross arms
  ctx.strokeStyle = '#9fb2bd';
  ctx.lineWidth = Math.max(1.2 * S, r * 0.12);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.1);
  ctx.lineTo(0, -r * 0.92);
  ctx.moveTo(-r * 0.5, -r * 0.55);
  ctx.lineTo(r * 0.5, -r * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#eef6f9';
  ctx.beginPath();
  ctx.arc(0, -r * 0.95, Math.max(1.1 * S, r * 0.12), 0, TAU);
  ctx.fill();

  // dish
  ctx.fillStyle = '#dbe7ed';
  ctx.strokeStyle = '#8fa4af';
  ctx.lineWidth = 1 * S;
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.5, r * 0.3, r * 0.17, -0.6, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // beacon
  ctx.save();
  ctx.shadowColor = 'rgba(130, 224, 255, 0.9)';
  ctx.shadowBlur = 6 * S;
  ctx.fillStyle = 'rgba(184, 244, 255, 0.95)';
  ctx.beginPath();
  ctx.arc(0, -r * 0.95, Math.max(0.8 * S, r * 0.08), 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/* Open-water construction pad: the preferred tower mount on Kamino. */
function drawKaminoBuildPad(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0, 8, 16, 0.34)';
  ctx.beginPath();
  ctx.ellipse(r * 0.12, r * 0.18, r * 1.06, r * 1.0, 0, 0, TAU);
  ctx.fill();

  const deck = ctx.createRadialGradient(-r * 0.32, -r * 0.36, r * 0.06, 0, 0, r);
  deck.addColorStop(0, '#ffffff');
  deck.addColorStop(0.52, '#e2ecf1');
  deck.addColorStop(1, '#869caa');
  ctx.fillStyle = deck;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#546c7c';
  ctx.lineWidth = 2.1 * S;
  ctx.stroke();

  const plate = ctx.createRadialGradient(-r * 0.24, -r * 0.26, r * 0.05, 0, 0, r * 0.8);
  plate.addColorStop(0, '#c8d7df');
  plate.addColorStop(1, '#93a8b5');
  ctx.fillStyle = plate;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.8, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1.2 * S;
  ctx.stroke();

  // amber construction ring — reads as "mount a tower here"
  ctx.save();
  ctx.shadowColor = 'rgba(255, 206, 122, 0.9)';
  ctx.shadowBlur = 8 * S;
  ctx.strokeStyle = 'rgba(255, 219, 148, 0.95)';
  ctx.lineWidth = Math.max(1.4 * S, r * 0.055);
  ctx.setLineDash([r * 0.34, r * 0.2]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.74, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // inward construction chevrons
  ctx.strokeStyle = 'rgba(255, 224, 164, 0.8)';
  ctx.lineWidth = Math.max(1 * S, r * 0.04);
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4;
    const ox = Math.cos(a);
    const oy = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(ox * r * 0.58 - oy * r * 0.1, oy * r * 0.58 + ox * r * 0.1);
    ctx.lineTo(ox * r * 0.44, oy * r * 0.44);
    ctx.lineTo(ox * r * 0.58 + oy * r * 0.1, oy * r * 0.58 - ox * r * 0.1);
    ctx.stroke();
  }

  // inner cross and corner clamps
  ctx.strokeStyle = 'rgba(102, 132, 148, 0.5)';
  ctx.lineWidth = 1.2 * S;
  ctx.beginPath();
  ctx.moveTo(-r * 0.34, 0);
  ctx.lineTo(r * 0.34, 0);
  ctx.moveTo(0, -r * 0.34);
  ctx.lineTo(0, r * 0.34);
  ctx.stroke();
  ctx.fillStyle = 'rgba(122, 150, 166, 0.6)';
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4 + Math.PI / 4;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, Math.max(0.9 * S, r * 0.05), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/* Layered sandstone butte. Drawn with a sunlit cap and deep strata
   so the desert map reads as a real Tatooine landmark, not a pebble. */
function drawMesa(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);

  // long cast shadow
  ctx.fillStyle = 'rgba(66, 38, 13, 0.28)';
  ctx.beginPath();
  ctx.ellipse(r * 0.72, r * 0.6, r * 1.55, r * 0.5, -0.08, 0, TAU);
  ctx.fill();

  // talus apron
  ctx.fillStyle = '#a77748';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.42, r * 1.3, r * 0.45, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 226, 173, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.2, r * 0.3, r * 1.0, r * 0.25, 0, 0, TAU);
  ctx.fill();

  const cliff = () => {
    ctx.beginPath();
    ctx.moveTo(-r * 1.12, r * 0.36);
    ctx.lineTo(-r * 1.04, -r * 0.32);
    ctx.quadraticCurveTo(-r * 0.98, -r * 0.86, -r * 0.56, -r * 0.93);
    ctx.lineTo(r * 0.58, -r * 0.93);
    ctx.quadraticCurveTo(r * 0.98, -r * 0.82, r * 1.04, -r * 0.32);
    ctx.lineTo(r * 1.12, r * 0.36);
    ctx.quadraticCurveTo(0, r * 0.67, -r * 1.12, r * 0.36);
    ctx.closePath();
  };

  const g = ctx.createLinearGradient(-r, -r, r, r * 0.6);
  g.addColorStop(0, '#d9ab70');
  g.addColorStop(0.34, '#b98350');
  g.addColorStop(0.72, '#8d5d34');
  g.addColorStop(1, '#6d4526');
  cliff();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(71, 43, 20, 0.6)';
  ctx.lineWidth = Math.max(0.7 * S, r * 0.025);
  ctx.stroke();

  // stratified bands clipped to the cliff face
  ctx.save();
  cliff();
  ctx.clip();
  for (let i = 0; i < 5; i++) {
    const yy = -r * 0.62 + i * r * 0.22;
    ctx.beginPath();
    ctx.moveTo(-r * 1.2, yy);
    ctx.quadraticCurveTo(-r * 0.1, yy + r * 0.06, r * 1.2, yy - r * 0.02);
    ctx.strokeStyle = i % 2 ? 'rgba(255, 222, 166, 0.22)' : 'rgba(79, 47, 21, 0.28)';
    ctx.lineWidth = Math.max(0.5 * S, r * 0.02);
    ctx.stroke();
  }
  // vertical erosion channels
  for (let i = 0; i < 7; i++) {
    const vx = -r * 0.85 + i * r * 0.28 + (rng() - 0.5) * r * 0.08;
    ctx.beginPath();
    ctx.moveTo(vx, -r * 0.8);
    ctx.quadraticCurveTo(vx + r * 0.05, -r * 0.2, vx - r * 0.04, r * 0.42);
    ctx.strokeStyle = 'rgba(75, 44, 20, 0.18)';
    ctx.lineWidth = Math.max(0.4 * S, r * 0.018);
    ctx.stroke();
  }
  // rubble shading at the foot
  const foot = ctx.createLinearGradient(0, r * 0.1, 0, r * 0.58);
  foot.addColorStop(0, 'rgba(68, 39, 16, 0)');
  foot.addColorStop(1, 'rgba(68, 39, 16, 0.42)');
  ctx.fillStyle = foot;
  ctx.fillRect(-r * 1.3, r * 0.05, r * 2.6, r * 0.6);
  ctx.restore();

  // flat sunlit cap
  const cap = ctx.createLinearGradient(0, -r * 1.08, 0, -r * 0.78);
  cap.addColorStop(0, '#efcd94');
  cap.addColorStop(1, '#c3925c');
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.93, r * 0.62, r * 0.24, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(94, 59, 29, 0.55)';
  ctx.lineWidth = Math.max(0.6 * S, r * 0.02);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 241, 200, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.16, -r * 0.97, r * 0.34, r * 0.11, 0, 0, TAU);
  ctx.fill();

  // cracks on the cap
  ctx.strokeStyle = 'rgba(100, 64, 32, 0.35)';
  ctx.lineWidth = Math.max(0.35 * S, r * 0.012);
  for (let i = 0; i < 3; i++) {
    const cx = (rng() - 0.5) * r * 0.8;
    const cy = -r * 0.95 + (rng() - 0.5) * r * 0.12;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + (rng() - 0.5) * r * 0.3, cy + r * 0.13);
    ctx.stroke();
  }

  // scree at the base
  for (let i = 0; i < 9; i++) {
    const ang = rng() * TAU;
    const dist = r * (0.8 + rng() * 0.6);
    drawPebble(ctx, Math.cos(ang) * dist, r * 0.42 + Math.sin(ang) * r * 0.22, (0.8 + rng() * 1.5) * S, rng, rng() * TAU, THEMES.desert);
  }
  ctx.restore();
}

/* Half-buried krayt skeleton — a landmark that hints at the final boss. */
function drawKraytSkull(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.14 + rng() * 0.1);

  // shadow beneath the bones
  ctx.fillStyle = 'rgba(63, 36, 14, 0.24)';
  ctx.beginPath();
  ctx.ellipse(r * 0.1, r * 0.56, r * 1.7, r * 0.55, 0, 0, TAU);
  ctx.fill();

  // spine
  ctx.strokeStyle = '#cdb58d';
  ctx.lineWidth = Math.max(1.1 * S, r * 0.09);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 1.6, r * 0.2);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.42, r * 1.12, -r * 0.06);
  ctx.stroke();
  ctx.lineWidth = Math.max(0.6 * S, r * 0.03);
  ctx.strokeStyle = 'rgba(245, 229, 197, 0.55)';
  ctx.beginPath();
  ctx.moveTo(-r * 1.55, r * 0.14);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.34, r * 1.1, -r * 0.13);
  ctx.stroke();
  // vertebrae
  ctx.fillStyle = '#d8c29a';
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const vx = -r * 1.55 + t * r * 2.45;
    const vy = r * 0.2 - Math.sin(t * Math.PI) * r * 0.18 + t * r * 0.15;
    ctx.beginPath();
    ctx.ellipse(vx, vy, r * 0.075, r * 0.12, 0.2, 0, TAU);
    ctx.fill();
  }

  // ribcage
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const rx = -r * 1.34 + t * r * 1.55;
    const ry = r * 0.22 - Math.sin(t * Math.PI) * r * 0.1;
    const span = r * (0.92 - t * 0.28);
    for (const side of [-1, 1]) {
      ctx.strokeStyle = side < 0 ? '#c6ae85' : '#b69c73';
      ctx.lineWidth = Math.max(0.9 * S, r * 0.06);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.bezierCurveTo(rx - r * 0.18, ry + side * span * 0.55, rx + r * 0.22, ry + side * span, rx + r * 0.42, ry + side * span * 0.92);
      ctx.stroke();
      // rib highlight
      ctx.strokeStyle = 'rgba(247, 232, 201, 0.42)';
      ctx.lineWidth = Math.max(0.35 * S, r * 0.02);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.bezierCurveTo(rx - r * 0.15, ry + side * span * 0.5, rx + r * 0.24, ry + side * span * 0.88, rx + r * 0.4, ry + side * span * 0.84);
      ctx.stroke();
    }
  }

  // skull: heavy wedge with horns and hollow sockets
  ctx.save();
  ctx.translate(r * 1.24, -r * 0.12);
  ctx.rotate(0.08);
  const sg = ctx.createLinearGradient(-r * 0.45, -r * 0.4, r * 0.55, r * 0.4);
  sg.addColorStop(0, '#e6d1a8');
  sg.addColorStop(0.55, '#c9b189');
  sg.addColorStop(1, '#a38a65');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(-r * 0.46, -r * 0.35);
  ctx.quadraticCurveTo(-r * 0.08, -r * 0.58, r * 0.34, -r * 0.38);
  ctx.lineTo(r * 0.7, -r * 0.2);
  ctx.quadraticCurveTo(r * 0.86, 0, r * 0.7, r * 0.16);
  ctx.lineTo(r * 0.32, r * 0.36);
  ctx.quadraticCurveTo(-r * 0.08, r * 0.5, -r * 0.46, r * 0.3);
  ctx.quadraticCurveTo(-r * 0.58, 0, -r * 0.46, -r * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7e6545';
  ctx.lineWidth = Math.max(0.55 * S, r * 0.025);
  ctx.stroke();
  // eye sockets
  ctx.fillStyle = '#3a2a19';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(r * 0.03, side * r * 0.2, r * 0.14, r * 0.1, side * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2a1c10';
    ctx.beginPath();
    ctx.ellipse(r * 0.05, side * r * 0.21, r * 0.065, r * 0.05, side * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3a2a19';
  }
  // nasal cavity and jaw seam
  ctx.fillStyle = '#4c371f';
  ctx.beginPath();
  ctx.ellipse(r * 0.38, 0, r * 0.07, r * 0.11, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(97, 74, 46, 0.8)';
  ctx.lineWidth = Math.max(0.45 * S, r * 0.02);
  ctx.beginPath();
  ctx.moveTo(-r * 0.4, r * 0.16);
  ctx.quadraticCurveTo(r * 0.1, r * 0.26, r * 0.66, r * 0.1);
  ctx.stroke();
  // teeth
  ctx.fillStyle = '#f3e8cf';
  for (let i = 0; i < 4; i++) {
    const tx = r * (0.32 + i * 0.1);
    ctx.beginPath();
    ctx.moveTo(tx, r * 0.1);
    ctx.lineTo(tx + r * 0.04, r * 0.18);
    ctx.lineTo(tx + r * 0.07, r * 0.08);
    ctx.closePath();
    ctx.fill();
  }
  // horns sweeping back
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(1, side);
    ctx.fillStyle = '#c7ad83';
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, -r * 0.26);
    ctx.bezierCurveTo(-r * 0.5, -r * 0.62, -r * 0.92, -r * 0.72, -r * 1.18, -r * 0.58);
    ctx.bezierCurveTo(-r * 0.82, -r * 0.5, -r * 0.56, -r * 0.34, -r * 0.4, -r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(112, 88, 56, 0.65)';
    ctx.lineWidth = Math.max(0.35 * S, r * 0.015);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // wind-blown sand drift burying the lower half
  const drift = ctx.createLinearGradient(0, r * 0.1, 0, r * 0.62);
  drift.addColorStop(0, 'rgba(224, 190, 133, 0)');
  drift.addColorStop(0.55, 'rgba(224, 190, 133, 0.55)');
  drift.addColorStop(1, 'rgba(214, 176, 116, 0.9)');
  ctx.fillStyle = drift;
  ctx.beginPath();
  ctx.moveTo(-r * 1.85, r * 0.46);
  ctx.quadraticCurveTo(-r * 0.5, r * 0.08, r * 0.6, r * 0.35);
  ctx.quadraticCurveTo(r * 1.25, r * 0.52, r * 1.8, r * 0.34);
  ctx.lineTo(r * 1.8, r * 0.8);
  ctx.lineTo(-r * 1.85, r * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* A distant Jawa sandcrawler parked on the flats. */
function drawSandcrawler(ctx, x, y, r, S, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.03);

  // shadow
  ctx.fillStyle = 'rgba(61, 34, 12, 0.3)';
  ctx.beginPath();
  ctx.ellipse(r * 0.18, r * 0.58, r * 1.9, r * 0.45, 0, 0, TAU);
  ctx.fill();

  // treads
  for (const side of [-1, 1]) {
    const ty = side * r * 0.62;
    ctx.fillStyle = '#2f2923';
    roundRect(ctx, -r * 1.62, ty - r * 0.22, r * 3.28, r * 0.44, r * 0.19);
    ctx.fill();
    ctx.strokeStyle = '#17130f';
    ctx.lineWidth = Math.max(0.4 * S, r * 0.02);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(137, 119, 92, 0.4)';
    ctx.lineWidth = Math.max(0.3 * S, r * 0.012);
    for (let i = -1.5; i <= 1.5; i += 0.32) {
      ctx.beginPath();
      ctx.moveTo(r * i, ty - r * 0.16);
      ctx.lineTo(r * i, ty + r * 0.16);
      ctx.stroke();
    }
  }

  // rusted hull
  const hull = ctx.createLinearGradient(-r * 1.4, -r * 0.6, r * 1.4, r * 0.6);
  hull.addColorStop(0, '#b57a49');
  hull.addColorStop(0.4, '#8a5835');
  hull.addColorStop(0.8, '#6c432a');
  hull.addColorStop(1, '#4e2f1e');
  ctx.fillStyle = hull;
  roundRect(ctx, -r * 1.5, -r * 0.56, r * 2.9, r * 1.12, r * 0.12);
  ctx.fill();
  ctx.strokeStyle = '#3b2414';
  ctx.lineWidth = Math.max(0.6 * S, r * 0.028);
  ctx.stroke();

  // angled command nose
  ctx.fillStyle = '#96613b';
  ctx.beginPath();
  ctx.moveTo(r * 1.36, -r * 0.42);
  ctx.lineTo(r * 1.86, -r * 0.24);
  ctx.lineTo(r * 1.9, r * 0.2);
  ctx.lineTo(r * 1.36, r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3b2414';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 205, 120, 0.9)';
  ctx.shadowColor = 'rgba(255, 185, 90, 0.8)';
  ctx.shadowBlur = 5 * S;
  roundRect(ctx, r * 1.63, -r * 0.12, r * 0.15, r * 0.24, r * 0.04);
  ctx.fill();
  ctx.shadowBlur = 0;

  // panel seams and rivets
  ctx.strokeStyle = 'rgba(54, 32, 17, 0.6)';
  ctx.lineWidth = Math.max(0.35 * S, r * 0.014);
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(r * i * 0.72, -r * 0.5);
    ctx.lineTo(r * i * 0.72, r * 0.5);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-r * 1.4, -r * 0.06);
  ctx.lineTo(r * 1.3, -r * 0.1);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 186, 135, 0.45)';
  for (let i = -1.35; i < 1.35; i += 0.45) {
    for (const sy of [-0.4, 0.36]) {
      ctx.beginPath();
      ctx.arc(r * i, r * sy, Math.max(0.3 * S, r * 0.012), 0, TAU);
      ctx.fill();
    }
  }

  // rust streaks and weathering
  for (let i = 0; i < 12; i++) {
    const sx = -r * 1.35 + rng() * r * 2.6;
    const sy = -r * 0.46 + rng() * r * 0.3;
    ctx.strokeStyle = `rgba(63, 34, 17, ${0.12 + rng() * 0.2})`;
    ctx.lineWidth = Math.max(0.5 * S, r * 0.014);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (rng() - 0.5) * r * 0.1, sy + r * (0.12 + rng() * 0.3));
    ctx.stroke();
  }

  // roof hatch and antenna
  ctx.fillStyle = '#5a3822';
  roundRect(ctx, -r * 0.85, -r * 0.38, r * 0.5, r * 0.32, r * 0.05);
  ctx.fill();
  ctx.strokeStyle = '#bca987';
  ctx.lineWidth = Math.max(0.4 * S, r * 0.014);
  ctx.beginPath();
  ctx.moveTo(r * 0.2, -r * 0.48);
  ctx.lineTo(r * 0.26, -r * 0.88);
  ctx.stroke();
  ctx.fillStyle = '#ffb35a';
  ctx.beginPath();
  ctx.arc(r * 0.26, -r * 0.9, Math.max(0.5 * S, r * 0.026), 0, TAU);
  ctx.fill();

  // dust skirt
  ctx.fillStyle = 'rgba(226, 190, 133, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.55, r * 1.75, r * 0.18, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawDecor(ctx, d, x, y, r, S, rng, theme = THEMES.desert) {
  switch (d.type) {
    case 'rock': drawRock(ctx, x, y, r, rng, theme); break;
    case 'mesa': drawMesa(ctx, x, y, r, S, rng); break;
    case 'kraytskull': drawKraytSkull(ctx, x, y, r, S, rng); break;
    case 'sandcrawler': drawSandcrawler(ctx, x, y, r, S, rng); break;
    case 'basalt': drawBasalt(ctx, x, y, r, S, rng); break;
    case 'vaporator': drawVaporator(ctx, x, y, r, S); break;
    case 'hut': drawHut(ctx, x, y, r, S, rng); break;
    case 'bone': drawBone(ctx, x, y, r, S, rng); break;
    case 'cactus': drawCactus(ctx, x, y, r, S); break;
    case 'crate': drawCrate(ctx, x, y, r, S, theme); break;
    case 'ice': drawIceCrystal(ctx, x, y, r, S, rng); break;
    case 'snowdrift': drawSnowdrift(ctx, x, y, r, S); break;
    case 'antenna': drawAntenna(ctx, x, y, r, S); break;
    case 'hothcliff': drawHothCliff(ctx, x, y, r, S, rng); break;
    case 'shieldgen': drawShieldGen(ctx, x, y, r, S, rng); break;
    case 'snowspeeder': drawSnowSpeeder(ctx, x, y, r, S, rng); break;
    case 'frozenlake': drawFrozenLake(ctx, x, y, r, S, rng); break;
    case 'crevasse': drawCrevasse(ctx, x, y, r, S, rng); break;
    case 'lavapool': drawLavaPool(ctx, x, y, r, S, rng); break;
    case 'pipe': drawPipe(ctx, x, y, r, S); break;
    case 'tree': drawTree(ctx, x, y, r, S, rng, theme); break;
    case 'fern': drawFern(ctx, x, y, r, S, rng); break;
    case 'log': drawLog(ctx, x, y, r, S, rng); break;
    case 'bunker': drawBunker(ctx, x, y, r, S, rng); break;
    case 'canyonspire': drawCanyonSpire(ctx, x, y, r, S, rng); break;
    case 'foundrypipe': drawFoundryPipe(ctx, x, y, r, S, rng); break;
    case 'kaminodome': drawKaminoDome(ctx, x, y, r, S, rng); break;
    case 'kaminospire': drawKaminoSpire(ctx, x, y, r, S, rng); break;
    case 'kaminoantenna': drawKaminoAntenna(ctx, x, y, r, S, rng); break;
    case 'buildpad': drawKaminoBuildPad(ctx, x, y, r, S, rng); break;
    default: break;
  }
}

function drawRelayBaseStatic(ctx, x, y, m, S, rng, theme = THEMES.desert) {
  const R = clamp(m * 0.055, 22, 54);
  ctx.save();
  ctx.translate(x, y);

  // landing pad
  ctx.fillStyle = theme.rockShadow;
  ctx.beginPath();
  ctx.ellipse(0, R * 0.34, R * 1.4, R * 0.72, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = theme.pad;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * 1.25, R * 0.75, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = theme.padEdge;
  ctx.lineWidth = Math.max(1.4 * S, R * 0.05);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(233, 205, 151, 0.35)';
  ctx.lineWidth = Math.max(1 * S, R * 0.035);
  ctx.beginPath();
  ctx.ellipse(0, 0, R * 0.88, R * 0.52, 0, 0, TAU);
  ctx.stroke();
  // pad stripes
  ctx.strokeStyle = 'rgba(45, 38, 28, 0.35)';
  ctx.lineWidth = Math.max(1 * S, R * 0.06);
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(-R * 0.5 + i * R * 0.35, R * 0.42);
    ctx.lineTo(-R * 0.4 + i * R * 0.35, R * 0.6);
    ctx.stroke();
  }

  // dome
  const dh = R * 0.98;
  const g = ctx.createLinearGradient(0, -dh, 0, 0);
  g.addColorStop(0, theme.dome[0]);
  g.addColorStop(0.48, theme.dome[1]);
  g.addColorStop(1, theme.dome[2]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -R * 0.12, dh, Math.PI, TAU);
  ctx.lineTo(dh, -R * 0.12);
  ctx.lineTo(-dh, -R * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = theme.padEdge;
  ctx.lineWidth = Math.max(1.2 * S, R * 0.05);
  ctx.stroke();

  // reactor window (Rebel blue on every world)
  ctx.fillStyle = '#264a5c';
  roundRect(ctx, -R * 0.34, -R * 0.72, R * 0.68, R * 0.3, R * 0.15);
  ctx.fill();
  ctx.fillStyle = 'rgba(104, 225, 255, 0.85)';
  roundRect(ctx, -R * 0.27, -R * 0.67, R * 0.54, R * 0.19, R * 0.1);
  ctx.fill();

  // tower / antenna
  ctx.strokeStyle = theme.padEdge;
  ctx.lineWidth = Math.max(1.4 * S, R * 0.06);
  ctx.beginPath();
  ctx.moveTo(R * 0.52, -R * 0.35);
  ctx.lineTo(R * 0.72, -R * 1.3);
  ctx.stroke();
  ctx.fillStyle = '#e6b75f';
  ctx.beginPath();
  ctx.arc(R * 0.72, -R * 1.32, Math.max(1.4 * S, R * 0.1), 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 223, 146, 0.35)';
  ctx.lineWidth = 0.8 * S;
  ctx.beginPath();
  ctx.arc(R * 0.72, -R * 1.32, R * 0.2, 0, TAU);
  ctx.stroke();

  // side fins
  ctx.fillStyle = theme.dome[1];
  ctx.beginPath();
  ctx.moveTo(-dh * 0.9, -R * 0.14);
  ctx.lineTo(-dh * 1.25, R * 0.22);
  ctx.lineTo(-dh * 0.7, R * 0.15);
  ctx.closePath();
  ctx.fill();

  // beacon lights
  for (let i = 0; i < 3; i++) {
    const a = -0.6 + i * 0.6;
    ctx.fillStyle = i === 1 ? 'rgba(255, 208, 105, 0.9)' : 'rgba(255, 130, 95, 0.8)';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * R * 1.02, Math.sin(a) * R * 0.56 + R * 0.1, Math.max(0.8 * S, R * 0.04), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/* ============================================================
   DYNAMIC MAP PIECES
   ============================================================ */

export function drawBaseShield(ctx, w, h, time, flash, base = { x: 0.952, y: 0.60 }) {
  const m = Math.min(w, h);
  const R = clamp(m * 0.055, 22, 54);
  const x = w * base.x;
  const y = h * base.y - R * 0.12;
  const pulse = 0.06 + Math.sin(time * 1.7) * 0.015 + flash * 0.22;
  ctx.save();
  ctx.translate(x, y);
  const rad = R * 1.55;
  const g = ctx.createRadialGradient(0, -R * 0.2, rad * 0.25, 0, -R * 0.2, rad);
  g.addColorStop(0, `rgba(112, 225, 255, ${0.035 + flash * 0.1})`);
  g.addColorStop(0.7, `rgba(80, 190, 230, ${0.06 + pulse * 0.15})`);
  g.addColorStop(1, 'rgba(80, 190, 230, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -R * 0.2, rad, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = `rgba(122, 226, 255, ${0.22 + pulse + flash * 0.4})`;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 5]);
  ctx.lineDashOffset = -time * 12;
  ctx.beginPath();
  ctx.arc(0, -R * 0.2, rad * 0.82, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  // beacon blink
  const blink = (Math.sin(time * 3.2) + 1) * 0.5;
  ctx.fillStyle = `rgba(255, 205, 100, ${0.3 + blink * 0.7})`;
  ctx.shadowColor = 'rgba(255, 200, 90, 0.8)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(R * 0.72, -R * 1.32, 1.6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/* ============================================================
   TOWERS
   ============================================================ */

export function drawRange(ctx, x, y, r, color = '#f1c76f', alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.015)');
  g.addColorStop(0.75, color + '12');
  g.addColorStop(1, color + '24');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = color + 'aa';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawTowerShadow(ctx, tower, S) {
  ctx.save();
  ctx.translate(tower.x, tower.y);
  ctx.fillStyle = 'rgba(47, 29, 12, 0.30)';
  ctx.beginPath();
  ctx.ellipse(3 * S, 6 * S, 22 * S * TOWER_ART, 11 * S * TOWER_ART, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawTower(ctx, tower, time, S, selected = false, alpha = 1, theme = 'desert') {
  const def = TOWERS[tower.type];
  if (!def) return;
  const skin = towerSkin(theme);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(tower.x, tower.y);
  ctx.scale(S * TOWER_ART, S * TOWER_ART);
  const ang = tower.angle || 0;
  const lvl = tower.level || 1;
  const accent = def.color;

  // ground shadow + terrain dressing
  ctx.fillStyle = 'rgba(42, 27, 13, 0.22)';
  ctx.beginPath();
  ctx.ellipse(2, 5, 19.5, 10.5, 0, 0, TAU);
  ctx.fill();
  drawPadTerrain(ctx, skin, time, tower.phase || 0);

  // outer construction ring
  const outer = ctx.createLinearGradient(0, -18, 0, 18);
  outer.addColorStop(0, skin.baseRim);
  outer.addColorStop(0.55, skin.baseMid);
  outer.addColorStop(1, skin.baseOuter);
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(0, 0, 17.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 16, 12, 0.4)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // deck plating
  ctx.fillStyle = skin.baseIn;
  ctx.beginPath();
  ctx.arc(0, 0, 15.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.baseRim;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // radial deck seams + bolts
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 6; i++) {
    const a = i * (TAU / 6) + Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8.6, Math.sin(a) * 8.6);
    ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  for (let i = 0; i < 6; i++) {
    const a = i * (TAU / 6) + Math.PI / 6;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 16.2, Math.sin(a) * 16.2, 0.62, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // inner light ring in the team accent
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.32 + Math.sin(time * 2.2 + (tower.phase || 0)) * 0.06;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, 0, 14.0, 0, TAU);
  ctx.stroke();
  ctx.restore();

  // Each world leaves its own marks on the deck: snow, ash, moss,
  // rain sheen, sand or canyon dust. Same silhouette, local flavour.
  drawPlanetDressing(ctx, skin, time, tower.phase || 0);

  // level pips
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + (i - 1.5) * 0.38;
    ctx.fillStyle = i < lvl ? accent : 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 16.5, Math.sin(a) * 16.5, 1.35, 0, TAU);
    ctx.fill();
    if (i < lvl) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 16.5 - 0.35, Math.sin(a) * 16.5 - 0.35, 0.45, 0, TAU);
      ctx.fill();
    }
  }

  if (tower.type === 'scout') {
    drawScout(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'ion') {
    drawIon(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'rocket') {
    drawRocketPod(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'laser') {
    drawLaser(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'jedi') {
    drawJedi(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'bounty') {
    drawBounty(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'wookiee') {
    drawWookiee(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'droideka') {
    drawDroideka(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'shaman') {
    drawShaman(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'assassin') {
    drawAssassin(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'sith') {
    drawSith(ctx, ang, tower, lvl, accent, time, skin);
  } else if (tower.type === 'flame') {
    drawFlame(ctx, ang, tower, lvl, accent, time, skin);
  }

  if (selected) {
    ctx.strokeStyle = 'rgba(255, 225, 160, 0.95)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 5]);
    ctx.lineDashOffset = -time * 22;
    ctx.beginPath();
    ctx.arc(0, 0, 21.5, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    // brackets
    ctx.strokeStyle = '#ffe9b0';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + time * 0.45;
      const r1 = 24.5;
      ctx.beginPath();
      ctx.arc(0, 0, r1, a - 0.1, a + 0.1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawScout(ctx, ang, tower, lvl, accent, time, skin) {
  const recoil = tower.recoil || 0;
  const back = -recoil * 2.4;

  // sandbag / supply ring around the nest
  ctx.save();
  ctx.fillStyle = skin.clothShade;
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * 0.32 + i * 0.52;
    const bx = Math.cos(a) * 10.2;
    const by = Math.sin(a) * 10.2 * 0.8;
    ctx.beginPath();
    ctx.ellipse(bx, by, 2.9, 1.55, a, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30, 22, 14, 0.35)';
    ctx.lineWidth = 0.4;
    ctx.stroke();
  }
  ctx.restore();

  // central turret mount
  const mount = ctx.createRadialGradient(-1.5, -3, 1, 0, -1, 7.4);
  mount.addColorStop(0, skin.metal);
  mount.addColorStop(0.65, skin.metalDark);
  mount.addColorStop(1, '#26231f');
  ctx.fillStyle = mount;
  ctx.beginPath();
  ctx.arc(0, -1, 7.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // two clone troopers flanking the emplacement, clear of the mount
  drawTrooperFig(ctx, -3.4, -10.2, skin, { scale: 1.05, level: lvl, gun: lvl >= 2, backpack: lvl >= 3 });
  drawTrooperFig(ctx, -3.4, 10.2, skin, { scale: 1.05, level: lvl, backpack: lvl >= 2 });

  // gunner braced behind the turret
  drawTrooperFig(ctx, -6.6, -0.4, skin, { scale: 0.92, level: lvl });

  // rotating twin blaster
  ctx.save();
  ctx.rotate(ang);
  // receiver
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, 1.4 + back, -4.6, 9.4, 9.2, 2.4);
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // power cell
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(4.6 + back, 0, 2.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 250, 230, 0.85)';
  ctx.beginPath();
  ctx.arc(4.0 + back, -0.7, 0.9, 0, TAU);
  ctx.fill();
  // ammo drum
  ctx.fillStyle = skin.metal;
  ctx.beginPath();
  ctx.ellipse(2.0 + back, 3.6, 2.3, 1.6, 0.3, 0, TAU);
  ctx.fill();

  // twin barrels
  for (const side of [-2.0, 2.0]) {
    ctx.fillStyle = skin.metal;
    roundRect(ctx, 8.2 + back, side - 1.05, 15.5, 2.1, 1.0);
    ctx.fill();
    ctx.fillStyle = skin.metalDark;
    roundRect(ctx, 12.5 + back, side - 1.3, 4.2, 2.6, 0.8);
    ctx.fill();
    // muzzle
    ctx.fillStyle = '#2c2f33';
    ctx.fillRect(22.8 + back, side - 1.2, 1.9, 2.4);
    ctx.fillStyle = 'rgba(255, 200, 120, 0.55)';
    ctx.fillRect(24.2 + back, side - 0.55, 0.6, 1.1);
  }
  // top rail sight
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, 6.0 + back, -0.75, 7.5, 1.5, 0.6);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(13.0 + back, 0, 1.0, 0, TAU);
  ctx.fill();

  if (lvl >= 3) {
    // side plates
    ctx.fillStyle = skin.armorShade;
    roundRect(ctx, 6.5 + back, -5.6, 7, 1.5, 0.7);
    ctx.fill();
    roundRect(ctx, 6.5 + back, 4.1, 7, 1.5, 0.7);
    ctx.fill();
  }
  if (lvl >= 4) {
    ctx.strokeStyle = 'rgba(255, 208, 120, 0.75)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(3.4 + back, -4.6);
    ctx.lineTo(9.6 + back, -4.6);
    ctx.moveTo(3.4 + back, 4.6);
    ctx.lineTo(9.6 + back, 4.6);
    ctx.stroke();
  }
  ctx.restore();

  // antenna + beacon
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-6.8, -6.6);
  ctx.lineTo(-9.0, -13.0);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(-9.0, -13.0, 1.1 + Math.sin(time * 4 + (tower.phase || 0)) * 0.15, 0, TAU);
  ctx.fill();
}

function drawIon(ctx, ang, tower, lvl, accent, time, skin) {
  // tripod support legs
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = i * (TAU / 3) + 0.45;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 5.2, Math.sin(a) * 5.2);
    ctx.lineTo(Math.cos(a) * 11.4, Math.sin(a) * 11.4);
    ctx.stroke();
    ctx.fillStyle = skin.metal;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 11.6, Math.sin(a) * 11.6, 1.5, 0, TAU);
    ctx.fill();
  }

  // power cells on the deck
  for (const side of [-1, 1]) {
    ctx.fillStyle = skin.metalDark;
    roundRect(ctx, -10.4, side * 6.2 - 2.2, 4.2, 4.4, 1.1);
    ctx.fill();
    ctx.strokeStyle = skin.metal;
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.fillStyle = `rgba(130, 235, 255, ${0.55 + Math.sin(time * 3 + side) * 0.15})`;
    ctx.beginPath();
    ctx.arc(-8.3, side * 6.2, 0.9, 0, TAU);
    ctx.fill();
  }

  // rotating emitter assembly
  ctx.save();
  ctx.rotate(ang);

  // rear capacitor drum
  ctx.fillStyle = skin.metal;
  roundRect(ctx, -13.5, -4.2, 7.5, 8.4, 2.2);
  ctx.fill();
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(120, 225, 250, ${0.5 - i * 0.1})`;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-12.4 + i * 2.0, -3.6);
    ctx.lineTo(-12.4 + i * 2.0, 3.6);
    ctx.stroke();
  }

  // main barrel
  const barrel = ctx.createLinearGradient(0, -3, 0, 3);
  barrel.addColorStop(0, skin.metal);
  barrel.addColorStop(0.5, skin.metalDark);
  barrel.addColorStop(1, '#20282c');
  ctx.fillStyle = barrel;
  roundRect(ctx, -6.2, -3.1, 18.5, 6.2, 2.1);
  ctx.fill();
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // focusing prongs around the muzzle
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  for (const sy of [-3.9, 3.9]) {
    ctx.beginPath();
    ctx.moveTo(8.0, sy);
    ctx.lineTo(15.5, sy * 0.72);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(15.7, sy * 0.72, 0.9, 0, TAU);
    ctx.fill();
  }

  // glowing ion orb at the muzzle
  const pulse = 0.8 + Math.sin(time * 3 + (tower.phase || 0)) * 0.2;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(16.2, 0, 0.4, 16.2, 0, 9 * pulse);
  g.addColorStop(0, 'rgba(225, 253, 255, 0.95)');
  g.addColorStop(0.3, 'rgba(103, 220, 245, 0.6)');
  g.addColorStop(1, 'rgba(40, 140, 180, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(16.2, 0, 9 * pulse, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#d8fbff';
  ctx.beginPath();
  ctx.arc(16.2, 0, 2.2, 0, TAU);
  ctx.fill();

  // coil rings along the barrel
  for (let i = 0; i < (lvl >= 2 ? 3 : 2); i++) {
    ctx.strokeStyle = `rgba(130, 235, 255, ${0.4 + i * 0.06})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(-3.0 + i * 3.6, 0, 1.1, 3.05, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  // central ion core housing
  ctx.fillStyle = skin.metalDark;
  ctx.beginPath();
  ctx.arc(0, -1.5, 6.8, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  const core = 0.8 + Math.sin(time * 3.4 + (tower.phase || 0)) * 0.16;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const cg = ctx.createRadialGradient(0, -1.5, 0.4, 0, -1.5, 6.8 * core);
  cg.addColorStop(0, 'rgba(235, 255, 255, 0.98)');
  cg.addColorStop(0.35, 'rgba(103, 220, 245, 0.6)');
  cg.addColorStop(1, 'rgba(40, 140, 180, 0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, -1.5, 6.8 * core, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#dffcff';
  ctx.beginPath();
  ctx.arc(0, -1.5, 2.1, 0, TAU);
  ctx.fill();

  // dish arms / sensor mast
  ctx.save();
  ctx.rotate(ang);
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-2.5, -6.4);
  ctx.lineTo(4.5, -8.0);
  ctx.stroke();
  ctx.fillStyle = skin.metalDark;
  ctx.beginPath();
  ctx.arc(5.0, -8.2, 1.8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(5.0, -8.2, 0.8, 0, TAU);
  ctx.fill();
  ctx.restore();

  if (lvl >= 2) {
    ctx.strokeStyle = `rgba(130, 235, 255, ${0.28 + Math.sin(time * 2.2) * 0.08})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, -0.8, 0.8);
    ctx.stroke();
  }
  if (lvl >= 3) {
    // orbiting ion ring
    ctx.strokeStyle = 'rgba(150, 240, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -1.5, 13.5, 5.1, time * 0.9, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = 'rgba(220, 252, 255, 0.9)';
    const oa = time * 0.9;
    ctx.beginPath();
    ctx.arc(Math.cos(oa) * 13.5, -1.5 + Math.sin(oa) * 5.1, 1.0, 0, TAU);
    ctx.fill();
  }
}

function drawRocketPod(ctx, ang, tower, lvl, accent, time, skin) {
  // turntable base + ammunition crates
  ctx.fillStyle = skin.metalDark;
  ctx.beginPath();
  ctx.arc(0, 0, 9.0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = skin.clothShade;
    roundRect(ctx, -11.5, side * 7.4 - 2.3, 5.0, 4.6, 1.0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 14, 9, 0.35)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    // warhead tip poking out
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-9.0, side * 7.4, 0.95, 0, TAU);
    ctx.fill();
  }

  ctx.save();
  ctx.rotate(ang);
  const recoil = (tower.recoil || 0) * 2.6;

  // main pod body
  const body = ctx.createLinearGradient(0, -9, 0, 9);
  body.addColorStop(0, skin.metal);
  body.addColorStop(0.45, skin.metalDark);
  body.addColorStop(1, '#2a241f');
  ctx.fillStyle = body;
  roundRect(ctx, -8.5 - recoil, -8.8, 20.5, 17.6, 3.6);
  ctx.fill();
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // hazard stripe across the pod
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, -8.5 - recoil, -8.8, 20.5, 17.6, 3.6);
  ctx.clip();
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(-8.5 - recoil, -1.1, 20.5, 2.2);
  ctx.globalAlpha = 1;
  ctx.restore();

  // rocket tubes, arranged in a honeycomb
  const cols = lvl >= 2 ? 3 : 2;
  const rows = lvl >= 3 ? 3 : 2;
  for (let cx = 0; cx < cols; cx++) {
    for (let cy = 0; cy < rows; cy++) {
      const tx = 8.4 - cols * 2.15 + cx * 4.2;
      const ty = -rows * 2.05 + cy * 4.1 + (rows === 3 ? -0.3 : 0.35);
      // tube rim
      ctx.fillStyle = skin.metal;
      ctx.beginPath();
      ctx.arc(tx - recoil, ty, 1.95, 0, TAU);
      ctx.fill();
      // bore
      ctx.fillStyle = '#17120e';
      ctx.beginPath();
      ctx.arc(tx - recoil, ty, 1.45, 0, TAU);
      ctx.fill();
      // loaded warhead
      ctx.fillStyle = '#b9573a';
      ctx.beginPath();
      ctx.arc(tx - recoil, ty, 1.05, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 175, 120, 0.85)';
      ctx.beginPath();
      ctx.arc(tx - recoil - 0.25, ty - 0.25, 0.42, 0, TAU);
      ctx.fill();
    }
  }

  // targeting sensor eye
  ctx.fillStyle = skin.metalDark;
  ctx.beginPath();
  ctx.arc(-1.2 - recoil, 0, 2.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(-1.2 - recoil, 0, 1.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 235, 200, 0.9)';
  ctx.beginPath();
  ctx.arc(-1.5 - recoil, -0.4, 0.55, 0, TAU);
  ctx.fill();

  // rear stabiliser fins
  ctx.fillStyle = skin.metal;
  ctx.beginPath();
  ctx.moveTo(-8.5 - recoil, -8.8);
  ctx.lineTo(-14.5 - recoil, -10.8);
  ctx.lineTo(-9.8 - recoil, -4.8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8.5 - recoil, 8.8);
  ctx.lineTo(-14.5 - recoil, 10.8);
  ctx.lineTo(-9.8 - recoil, 4.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 0.5;
  ctx.stroke();

  // muzzle heat glow
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const recoilGlow = 0.25 + Math.min(0.7, (tower.recoil || 0) * 2.2);
  ctx.fillStyle = `rgba(255, 140, 70, ${recoilGlow})`;
  ctx.beginPath();
  ctx.arc(15.5 - recoil, 0, 3.2, 0, TAU);
  ctx.fill();
  ctx.restore();

  if (lvl >= 4) {
    ctx.strokeStyle = 'rgba(255, 170, 100, 0.6)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-5.5 - recoil, -10.2);
    ctx.lineTo(9.5 - recoil, -10.2);
    ctx.moveTo(-5.5 - recoil, 10.2);
    ctx.lineTo(9.5 - recoil, 10.2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLaser(ctx, ang, tower, lvl, accent, time, skin) {
  // tripod legs
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = i * (TAU / 3) + 0.3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 9.4, Math.sin(a) * 9.4);
    ctx.stroke();
    ctx.fillStyle = skin.metal;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 9.7, Math.sin(a) * 9.7, 1.2, 0, TAU);
    ctx.fill();
  }

  // cooling vanes at the rear
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? skin.metal : skin.metalDark;
    roundRect(ctx, -12.4 + i * 1.5, -4.2, 0.9, 8.4, 0.35);
    ctx.fill();
  }

  ctx.save();
  ctx.rotate(ang);

  // emitter housing
  const housing = ctx.createLinearGradient(0, -5, 0, 5);
  housing.addColorStop(0, skin.metal);
  housing.addColorStop(0.5, skin.metalDark);
  housing.addColorStop(1, '#211d1a');
  ctx.fillStyle = housing;
  roundRect(ctx, -6.2, -5.2, 8.4, 10.4, 2.4);
  ctx.fill();
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // focusing prongs
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1.6, -4.6); ctx.lineTo(5.4, -6.8);
  ctx.moveTo(1.6, 4.6); ctx.lineTo(5.4, 6.8);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(5.6, -6.9, 0.8, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(5.6, 6.9, 0.8, 0, TAU);
  ctx.fill();

  // focusing crystal
  const pulse = 0.85 + Math.sin(time * 5 + (tower.phase || 0)) * 0.15;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 11 * pulse);
  g.addColorStop(0, 'rgba(255, 240, 220, 0.92)');
  g.addColorStop(0.35, 'rgba(255, 110, 92, 0.52)');
  g.addColorStop(1, 'rgba(255, 80, 60, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 11 * pulse, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ff8c78';
  ctx.beginPath();
  ctx.moveTo(3.2, 0);
  ctx.lineTo(-1.4, -4.6);
  ctx.lineTo(-4.6, 0);
  ctx.lineTo(-1.4, 4.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 230, 210, 0.75)';
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe7d8';
  ctx.beginPath();
  ctx.arc(0.4, -0.6, 1.25, 0, TAU);
  ctx.fill();

  // long barrel
  const barrel = ctx.createLinearGradient(0, -2.2, 0, 2.2);
  barrel.addColorStop(0, skin.metal);
  barrel.addColorStop(0.55, skin.metalDark);
  barrel.addColorStop(1, '#2a2521');
  ctx.fillStyle = barrel;
  roundRect(ctx, 4.6, -2.0, 15.2, 4.0, 1.6);
  ctx.fill();
  // barrel rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(8.0 + i * 3.4, -2.0);
    ctx.lineTo(8.0 + i * 3.4, 2.0);
    ctx.stroke();
  }
  // muzzle lens
  ctx.fillStyle = skin.metal;
  roundRect(ctx, 19.2, -2.6, 2.6, 5.2, 1.0);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(255, 140, 110, ${0.5 + Math.sin(time * 6) * 0.2})`;
  ctx.beginPath();
  ctx.arc(21.6, 0, 1.5, 0, TAU);
  ctx.fill();
  ctx.restore();

  if (lvl >= 2) {
    ctx.fillStyle = skin.metalDark;
    roundRect(ctx, 6.2, -5.2, 9.0, 1.7, 0.8);
    ctx.fill();
    roundRect(ctx, 6.2, 3.5, 9.0, 1.7, 0.8);
    ctx.fill();
  }
  if (lvl >= 3) {
    // secondary emitter prongs
    ctx.strokeStyle = accent;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(10.5, -5.0); ctx.lineTo(14.5, -5.0);
    ctx.moveTo(10.5, 5.0); ctx.lineTo(14.5, 5.0);
    ctx.stroke();
  }
  ctx.restore();

  // cooling ring
  ctx.strokeStyle = `rgba(255, 122, 100, ${0.2 + Math.sin(time * 2.4) * 0.08})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 12.8, 0, TAU);
  ctx.stroke();
}

function drawJedi(ctx, ang, tower, lvl, accent, time, skin) {
  const pulse = 0.9 + Math.sin(time * 3 + (tower.phase || 0)) * 0.1;
  // soft aura
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 13 * pulse);
  halo.addColorStop(0, 'rgba(120, 210, 255, 0.20)');
  halo.addColorStop(1, 'rgba(60, 140, 220, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 13 * pulse, 0, TAU);
  ctx.fill();
  ctx.restore();

  // outer cloak with a pointed hem, so the figure reads as a robed Jedi
  ctx.fillStyle = skin.clothShade;
  ctx.beginPath();
  ctx.moveTo(-4.8, -2.0);
  ctx.quadraticCurveTo(-8.6, 0.2, -8.0, 4.6);
  ctx.lineTo(-5.2, 7.8);
  ctx.lineTo(-2.4, 5.6);
  ctx.lineTo(0, 8.0);
  ctx.lineTo(2.4, 5.6);
  ctx.lineTo(5.2, 7.8);
  ctx.lineTo(8.0, 4.6);
  ctx.quadraticCurveTo(8.6, 0.2, 4.8, -2.0);
  ctx.quadraticCurveTo(0, -5.0, -4.8, -2.0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 16, 12, 0.35)';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // lighter robe front panel
  const robe = ctx.createLinearGradient(0, -3, 0, 7);
  robe.addColorStop(0, skin.cloth);
  robe.addColorStop(0.55, skin.clothShade);
  robe.addColorStop(1, skin.leather);
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-3.8, -1.6);
  ctx.quadraticCurveTo(-5.4, 1.2, -4.6, 5.0);
  ctx.lineTo(0, 7.0);
  ctx.lineTo(4.6, 5.0);
  ctx.quadraticCurveTo(5.4, 1.2, 3.8, -1.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 0.5;
  ctx.stroke();

  // robe folds
  ctx.strokeStyle = 'rgba(25, 19, 13, 0.32)';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(-1.6, 0.2);
  ctx.quadraticCurveTo(-2.2, 3.0, -1.4, 6.2);
  ctx.moveTo(1.6, 0.2);
  ctx.quadraticCurveTo(2.2, 3.0, 1.4, 6.2);
  ctx.stroke();

  // shoulders
  for (const side of [-1, 1]) {
    ctx.fillStyle = skin.cloth;
    ctx.beginPath();
    ctx.ellipse(side * 4.1, -1.0, 2.5, 1.7, side * 0.25, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(25, 19, 13, 0.32)';
    ctx.lineWidth = 0.45;
    ctx.stroke();
  }

  // arms folded out toward the saber grips
  for (const side of [-1, 1]) {
    ctx.strokeStyle = skin.clothShade;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(side * 3.6, -0.6);
    ctx.quadraticCurveTo(side * 5.6, 0.5, side * 5.7, 2.3);
    ctx.stroke();
    ctx.fillStyle = skin.cloth;
    ctx.beginPath();
    ctx.arc(side * 5.7, 2.4, 1.25, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = skin.armorLine;
    ctx.lineWidth = 0.4;
    ctx.stroke();
  }

  // belt / sash
  ctx.fillStyle = skin.leather;
  roundRect(ctx, -4.6, 1.3, 9.2, 1.9, 0.7);
  ctx.fill();
  ctx.strokeStyle = skin.trim;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(-4.2, 2.2);
  ctx.lineTo(4.2, 2.2);
  ctx.stroke();
  // belt buckle
  ctx.fillStyle = skin.trim;
  ctx.beginPath();
  ctx.arc(0, 2.25, 0.85, 0, TAU);
  ctx.fill();

  // hood
  const hood = ctx.createRadialGradient(-0.4, -2.8, 0.5, -0.4, -2.4, 4.8);
  hood.addColorStop(0, skin.cloth);
  hood.addColorStop(0.65, skin.clothShade);
  hood.addColorStop(1, skin.leather);
  ctx.fillStyle = hood;
  ctx.beginPath();
  ctx.arc(0, -2.2, 4.2, Math.PI * 0.84, Math.PI * 2.16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 16, 12, 0.35)';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // hood lining
  ctx.strokeStyle = skin.cloth;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(0, -2.2, 3.4, Math.PI * 0.92, Math.PI * 2.08);
  ctx.stroke();

  // face inside the hood
  ctx.fillStyle = '#c79b74';
  ctx.beginPath();
  ctx.ellipse(0.2, -1.35, 2.15, 2.45, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(70, 42, 24, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0.2, -2.0, 2.3, 1.1, 0, Math.PI, TAU);
  ctx.fill();
  // eyes catch the saber light
  ctx.fillStyle = '#2a1d14';
  ctx.beginPath();
  ctx.arc(-0.55, -1.25, 0.36, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0.95, -1.25, 0.36, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 235, 255, 0.75)';
  ctx.beginPath();
  ctx.arc(-0.45, -1.35, 0.16, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1.05, -1.35, 0.16, 0, TAU);
  ctx.fill();

  // sabers
  const spin = time * (lvl >= 3 ? 4.2 : 3.2) + (tower.phase || 0);
  const blades = lvl >= 4 ? 2 : 1;
  for (let b = 0; b < blades; b++) {
    const a = spin + b * Math.PI;
    ctx.save();
    ctx.rotate(a);
    const blade = accent || '#7fd2ff';
    // outer glow
    ctx.strokeStyle = 'rgba(110, 205, 255, 0.18)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(6.5, 0);
    ctx.lineTo(25, 0);
    ctx.stroke();
    // coloured blade
    ctx.strokeStyle = blade;
    ctx.globalAlpha = 0.92;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(6.5, 0);
    ctx.lineTo(24, 0);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // white-hot core
    ctx.strokeStyle = '#f2fbff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(7.5, 0);
    ctx.lineTo(24, 0);
    ctx.stroke();
    // hilt
    ctx.strokeStyle = '#b9c3ca';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(2.2, 0);
    ctx.lineTo(6.5, 0);
    ctx.stroke();
    ctx.strokeStyle = skin.metalDark;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(3.4, 0);
    ctx.lineTo(4.8, 0);
    ctx.stroke();
    ctx.restore();
  }
  if (lvl >= 2) {
    ctx.strokeStyle = 'rgba(110, 200, 255, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 13.8, time * 0.7, time * 0.7 + 2.2);
    ctx.stroke();
  }
  if (lvl >= 3) {
    ctx.fillStyle = skin.trim;
    ctx.beginPath();
    ctx.arc(0, -5.9, 0.9, 0, TAU);
    ctx.fill();
  }
}

function drawBounty(ctx, ang, tower, lvl, accent, time, skin) {
  const recoil = (tower.recoil || 0) * 1.6;
  const glint = 0.5 + Math.sin(time * 2.2 + (tower.phase || 0)) * 0.35;

  // long cape pooled behind the hunter
  ctx.fillStyle = skin.clothShade;
  ctx.beginPath();
  ctx.moveTo(-1.5, -5.4);
  ctx.quadraticCurveTo(-10.5, -7.6, -13.6, -1.4);
  ctx.quadraticCurveTo(-11.2, 1.2, -13.0, 5.6);
  ctx.quadraticCurveTo(-8.2, 6.8, -1.5, 5.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 15, 10, 0.4)';
  ctx.lineWidth = 0.6;
  ctx.stroke();
  // cape creases
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-4.2, -4.4);
  ctx.quadraticCurveTo(-9.0, -3.0, -11.0, 0.2);
  ctx.moveTo(-4.6, 4.2);
  ctx.quadraticCurveTo(-9.2, 3.0, -11.2, 0.4);
  ctx.stroke();

  // jetpack
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, -7.4, -3.4, 4.6, 6.8, 1.6);
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.5;
  ctx.stroke();
  for (const sy of [-2.0, 2.0]) {
    ctx.fillStyle = skin.metal;
    ctx.beginPath();
    ctx.arc(-6.4, sy, 1.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 180, 110, 0.55)';
    ctx.beginPath();
    ctx.arc(-6.4, sy, 0.6, 0, TAU);
    ctx.fill();
  }

  // armoured body
  const body = ctx.createLinearGradient(-6, -5, 3, 5);
  body.addColorStop(0, skin.metal);
  body.addColorStop(0.55, skin.metalDark);
  body.addColorStop(1, '#2a2622');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(-1.6, 0, 5.4, 4.6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 15, 10, 0.5)';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // chest plates + belt
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-3.6, -3.4);
  ctx.lineTo(0.8, -2.0);
  ctx.moveTo(-3.6, 3.4);
  ctx.lineTo(0.8, 2.0);
  ctx.stroke();
  ctx.fillStyle = skin.leather;
  roundRect(ctx, -5.4, -3.6, 1.7, 7.2, 0.7);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(-4.5, 0, 0.8, 0, TAU);
  ctx.fill();

  // shoulder pauldrons
  for (const sy of [-4.4, 4.4]) {
    ctx.fillStyle = skin.metal;
    ctx.beginPath();
    ctx.ellipse(-1.8, sy, 2.5, 1.6, sy * 0.06, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 15, 10, 0.5)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  // rotating long rifle held across the body
  ctx.save();
  ctx.rotate(ang);
  ctx.translate(0, 2.3);
  const back = -recoil;
  // stock
  ctx.fillStyle = skin.leather;
  roundRect(ctx, -11.5 + back, -1.4, 6.4, 2.9, 1.0);
  ctx.fill();
  // receiver
  ctx.fillStyle = '#2c2924';
  roundRect(ctx, -6.0 + back, -1.5, 14.0, 3.0, 1.1);
  ctx.fill();
  // long barrel
  ctx.fillStyle = skin.metal;
  roundRect(ctx, 7.2 + back, -1.0, 16.2, 2.0, 0.9);
  ctx.fill();
  // muzzle brake
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, 22.6 + back, -1.5, 2.8, 3.0, 0.8);
  ctx.fill();
  // scope
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, -1.0 + back, -3.9, 7.4, 2.0, 0.8);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 214, 130, ${glint})`;
  ctx.beginPath();
  ctx.arc(5.6 + back, -2.9, 1.05, 0, TAU);
  ctx.fill();
  // side greebles
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, 2.0 + back, 1.4, 3.4, 1.4, 0.5);
  ctx.fill();
  ctx.restore();

  // gloved hands on the grip and fore-end
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (const hx of [-1.5, 7.5]) {
    ctx.fillStyle = skin.leather;
    ctx.beginPath();
    ctx.arc(ca * hx - sa * 2.3, sa * hx + ca * 2.3, 1.15, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 15, 10, 0.5)';
    ctx.lineWidth = 0.4;
    ctx.stroke();
  }

  // helmet sits above the rifle so the T-visor stays readable
  drawMandoHelmet(ctx, 1.2, -0.2, 4.0, skin, glint);

  // tracking scan ring at high level
  if (lvl >= 2) {
    ctx.strokeStyle = `rgba(255, 195, 110, ${0.14 + Math.sin(time * 2) * 0.05})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 12.4, 0, TAU);
    ctx.stroke();
  }
  if (lvl >= 4) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 0.8;
    ctx.setLineDash([2, 4]);
    ctx.lineDashOffset = -time * 10;
    ctx.beginPath();
    ctx.arc(0, 0, 14.4, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/* —— World dressing ——
   A handful of tiny, terrain-specific details scattered on the
   construction deck. They keep the same twelve silhouettes readable
   while making a Hoth emplacement feel genuinely frozen, a Mustafar
   one scorched, and an Endor one overgrown. */
function drawPlanetDressing(ctx, skin, time, phase) {
  const terrain = skin.terrain;
  ctx.save();
  if (terrain === 'snow') {
    ctx.fillStyle = 'rgba(245, 252, 255, 0.82)';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + 0.3;
      const r = 14.2 + (i % 2) * 1.6;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 2.4 + (i % 3) * 0.8, 1.1, a, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 4; i++) {
      const a = i * 1.6 + phase;
      const r = 11 + (i % 2) * 2.2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(x - 0.8, y); ctx.lineTo(x + 0.8, y);
      ctx.moveTo(x, y - 0.8); ctx.lineTo(x, y + 0.8);
      ctx.stroke();
    }
  } else if (terrain === 'ember') {
    ctx.strokeStyle = `rgba(255, 120, 48, ${0.34 + Math.sin(time * 2.4 + phase) * 0.14})`;
    ctx.lineWidth = 0.7;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.6;
      const r0 = 10.5 + i;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a + 0.22) * (r0 + 1.8), Math.sin(a + 0.22) * (r0 + 1.8));
      ctx.lineTo(Math.cos(a + 0.12) * (r0 + 3.6), Math.sin(a + 0.12) * (r0 + 3.6));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 160, 80, 0.5)';
    for (let i = 0; i < 3; i++) {
      const a = i * 2.4 + phase;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 13.4, Math.sin(a) * 13.4, 0.7, 0, TAU);
      ctx.fill();
    }
  } else if (terrain === 'moss') {
    ctx.fillStyle = 'rgba(118, 152, 74, 0.8)';
    for (let i = 0; i < 7; i++) {
      const a = i * 0.92 + 0.25;
      const r = 13.6 + (i % 3) * 1.2;
      ctx.save();
      ctx.translate(Math.cos(a) * r, Math.sin(a) * r);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.8, 0.75, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(214, 238, 148, 0.65)';
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 1;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 12.4, Math.sin(a) * 12.4, 0.55, 0, TAU);
      ctx.fill();
    }
  } else if (terrain === 'rain') {
    ctx.fillStyle = 'rgba(168, 214, 232, 0.36)';
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.4;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 13.2, Math.sin(a) * 13.2, 2.6, 1.1, a, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = `rgba(205, 242, 255, ${0.35 + Math.sin(time * 3 + phase) * 0.12})`;
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.4 + time * 0.3 + phase;
      const r0 = 11.5 + (i % 2);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a + 0.16) * (r0 - 1.5), Math.sin(a + 0.16) * (r0 - 1.5));
      ctx.stroke();
    }
  } else if (terrain === 'dust') {
    ctx.strokeStyle = 'rgba(255, 156, 92, 0.3)';
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 3; i++) {
      const a = i * 1.5 + phase;
      const r0 = 12.4 + i * 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, r0, a, a + 0.55);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(112, 64, 43, 0.7)';
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + 0.3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 13.8, Math.sin(a) * 13.8, 0.7 + (i % 2) * 0.3, 0, TAU);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = 'rgba(255, 232, 186, 0.22)';
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 4; i++) {
      const a = i * 1.2 + phase;
      const r0 = 10.6 + (i % 3);
      ctx.beginPath();
      ctx.arc(0, 0, r0, a, a + 0.8);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(196, 162, 108, 0.55)';
    for (let i = 0; i < 3; i++) {
      const a = i * 2.2 + 0.6;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 13.6, Math.sin(a) * 13.6, 0.65, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

/* —— Wookiee Warrior ——
   A broad, shaggy silhouette with a bandolier, a fierce face and a
   pair of chunky ryyk blades. Fur is tinted by the world palette, so
   Endor's warriors look mossy and Hoth's look frost-bleached. */
function drawWookiee(ctx, ang, tower, lvl, accent, time, skin) {
  const p = tower.phase || 0;
  const breathe = Math.sin(time * 2 + p) * 0.24;
  const fur = skin.fur || skin.cloth;
  const furDark = skin.furDark || skin.clothShade;
  const furLight = skin.furLight || skin.trim;
  ctx.save();
  ctx.scale(1.14, 1.14);

  // planted feet
  ctx.fillStyle = furDark;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * 4.6, 4.8 + breathe, 2.8, 1.8, s * 0.22, 0, TAU);
    ctx.fill();
  }

  // shaggy torso silhouette
  const body = ctx.createRadialGradient(-2, -3, 1, 0, 0, 10);
  body.addColorStop(0, furLight);
  body.addColorStop(0.55, fur);
  body.addColorStop(1, furDark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -0.4 + breathe, 7.8, 6.5, 0, 0, TAU);
  ctx.fill();

  // fur tufts around the shoulders
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const r0 = 6.3 + Math.sin(i * 2.7) * 0.7;
    const r1 = 8.6 + Math.sin(i * 1.9) * 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.86 - 0.4);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.86 - 0.4);
    ctx.stroke();
  }

  // shoulder pads
  ctx.fillStyle = furDark;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * 5.4, -2.0, 2.6, 2.1, s * 0.35, 0, TAU);
    ctx.fill();
  }

  // bandolier with metal studs
  ctx.save();
  ctx.strokeStyle = skin.leather;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-5.4, -3.6);
  ctx.lineTo(4.6, 3.4);
  ctx.stroke();
  ctx.fillStyle = skin.metal;
  for (let i = 0; i < 4; i++) {
    const t = 0.16 + i * 0.22;
    ctx.beginPath();
    ctx.arc(-5.4 + t * 10, -3.6 + t * 7, 0.55, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // head and face
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.arc(0, -6.8 + breathe, 3.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.fillStyle = '#241a13';
  ctx.beginPath();
  ctx.ellipse(0.3, -6.4 + breathe, 2.2, 1.9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = accent;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(0.3 + s * 0.85, -6.9 + breathe, 0.42, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255, 244, 220, 0.75)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-0.7, -5.6 + breathe);
  ctx.quadraticCurveTo(0.3, -5.2 + breathe, 1.3, -5.6 + breathe);
  ctx.stroke();
  // brow tufts
  ctx.strokeStyle = furDark;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2.2, -8.2 + breathe); ctx.lineTo(-0.9, -7.4 + breathe);
  ctx.moveTo(2.2, -8.2 + breathe); ctx.lineTo(0.9, -7.4 + breathe);
  ctx.stroke();

  // swinging ryyk blades follow the target angle
  ctx.save();
  ctx.rotate(ang);
  const reach = lvl >= 2 ? 13.2 : 11.4;
  const glow = lvl >= 4 ? 0.55 : 0.25;
  for (const s of [-1, 1]) {
    // arm
    ctx.strokeStyle = fur;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(2.0, s * 3.2);
    ctx.quadraticCurveTo(6.0, s * 5.0, 8.2, s * 3.6);
    ctx.stroke();
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // hand
    ctx.fillStyle = furLight;
    ctx.beginPath();
    ctx.arc(8.2, s * 3.6, 1.15, 0, TAU);
    ctx.fill();

    // curved ryyk blade
    ctx.strokeStyle = '#d7d2c2';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(8.6, s * 3.4);
    ctx.quadraticCurveTo(reach * 0.7, s * 5.4, reach, s * 2.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 0.55;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 210, 140, ${glow})`;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(8.6, s * 3.4);
    ctx.quadraticCurveTo(reach * 0.7, s * 5.4, reach, s * 2.2);
    ctx.stroke();
    // wooden grip
    ctx.strokeStyle = skin.leather;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(7.2, s * 3.7);
    ctx.lineTo(9.2, s * 3.2);
    ctx.stroke();
  }
  ctx.restore();

  if (lvl >= 3) {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-5.6, -0.2, 0.8, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/* —— Droideka ——
   A destroyer droid in firing configuration: three splayed legs, a
   heavy armoured core, twin blasters and a translucent shield bubble. */
function drawDroideka(ctx, ang, tower, lvl, accent, time, skin) {
  const p = tower.phase || 0;
  const pulse = 0.94 + Math.sin(time * 2.6 + p) * 0.045;

  // shield bubble
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.55;
  const shield = ctx.createRadialGradient(0, 0, 6, 0, 0, 17.5 * pulse);
  shield.addColorStop(0, 'rgba(90, 220, 255, 0)');
  shield.addColorStop(0.72, 'rgba(90, 220, 255, 0.05)');
  shield.addColorStop(1, `${accent}44`);
  ctx.fillStyle = shield;
  ctx.beginPath();
  ctx.arc(0, 0, 17.5 * pulse, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = `${accent}77`;
  ctx.lineWidth = 0.7;
  ctx.setLineDash([3, 4]);
  ctx.lineDashOffset = -time * 9;
  ctx.beginPath();
  ctx.arc(0, 0, 16.2 * pulse, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // three heavy legs
  ctx.strokeStyle = skin.metalDark;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = i * (TAU / 3) + 0.52;
    const kx = Math.cos(a) * 8.2;
    const ky = Math.sin(a) * 8.2;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 4.2, Math.sin(a) * 4.2);
    ctx.lineTo(kx, ky);
    ctx.stroke();
    ctx.strokeStyle = skin.metal;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(Math.cos(a) * 14.0, Math.sin(a) * 14.0);
    ctx.stroke();
    ctx.strokeStyle = skin.metalDark;
    // clawed foot
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 13.4, Math.sin(a) * 13.4);
    ctx.lineTo(Math.cos(a + 0.3) * 15.4, Math.sin(a + 0.3) * 15.4);
    ctx.moveTo(Math.cos(a) * 13.4, Math.sin(a) * 13.4);
    ctx.lineTo(Math.cos(a - 0.3) * 15.4, Math.sin(a - 0.3) * 15.4);
    ctx.stroke();
  }

  // ring of stabiliser fins
  ctx.fillStyle = skin.metalDark;
  for (let i = 0; i < 6; i++) {
    const a = i * (TAU / 6);
    roundRect(ctx, Math.cos(a) * 6.2 - 1.0, Math.sin(a) * 6.2 - 0.5, 2.2, 1.0, 0.4);
    ctx.save();
    ctx.translate(Math.cos(a) * 6.2, Math.sin(a) * 6.2);
    ctx.rotate(a);
    ctx.fill();
    ctx.restore();
  }

  // armoured core
  const core = ctx.createRadialGradient(-1.8, -2.2, 0.8, 0, 0, 8.4);
  core.addColorStop(0, skin.metal);
  core.addColorStop(0.55, skin.metalDark);
  core.addColorStop(1, '#1f1d1b');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, 7.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.arc(0, 0, 4.6, 0, TAU);
  ctx.stroke();

  // rotating twin blaster head
  ctx.save();
  ctx.rotate(ang);
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, 1.2, -4.6, 6.2, 9.2, 2.0);
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.6;
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.fillStyle = skin.metal;
    roundRect(ctx, 5.6, s * 2.4 - 0.85, 10.4, 1.7, 0.8);
    ctx.fill();
    ctx.fillStyle = '#24282b';
    ctx.fillRect(15.2, s * 2.4 - 0.7, 1.6, 1.4);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(6.4, s * 2.4, 0.55, 0, TAU);
    ctx.fill();
  }
  // central sensor
  ctx.fillStyle = `rgba(255, 92, 74, ${0.6 + Math.sin(time * 4 + p) * 0.3})`;
  ctx.beginPath();
  ctx.arc(1.4, 0, 1.0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff0e4';
  ctx.beginPath();
  ctx.arc(1.1, -0.25, 0.35, 0, TAU);
  ctx.fill();
  ctx.restore();

  if (lvl >= 3) {
    ctx.strokeStyle = `${accent}aa`;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, time * 0.8, time * 0.8 + 2.4);
    ctx.stroke();
  }
}

/* —— Ewok Shaman ——
   A small hooded forest mystic with a gnarled staff and a floating
   spirit orb. Bone charms and wisps orbit the staff head. */
function drawShaman(ctx, ang, tower, lvl, accent, time, skin) {
  const p = tower.phase || 0;
  const bob = Math.sin(time * 1.7 + p) * 0.22;
  const orb = 3.0 + lvl * 0.18;

  // staff
  ctx.save();
  ctx.translate(5.4, 3.4);
  ctx.rotate(0.12);
  ctx.strokeStyle = skin.leather;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 6.4);
  ctx.quadraticCurveTo(-0.8, 0, -1.1, -8.6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.3)';
  ctx.lineWidth = 0.45;
  ctx.stroke();
  // fork at the top
  ctx.strokeStyle = skin.leather;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-1.1, -8.2);
  ctx.lineTo(-2.4, -10.4);
  ctx.moveTo(-1.1, -8.2);
  ctx.lineTo(0.2, -10.6);
  ctx.stroke();
  // hanging charms
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  ctx.moveTo(-2.4, -10.2); ctx.lineTo(-2.4, -8.4);
  ctx.moveTo(0.2, -10.4); ctx.lineTo(0.2, -8.8);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(-2.4, -8.1, 0.5, 0, TAU);
  ctx.fill();
  ctx.restore();

  // spirit orb above the staff
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pulse = 1 + Math.sin(time * 2.6 + p) * 0.12;
  const g = ctx.createRadialGradient(4.4, -7.4, 0, 4.4, -7.4, orb * 2.4 * pulse);
  g.addColorStop(0, 'rgba(240, 255, 230, 0.95)');
  g.addColorStop(0.28, `${accent}cc`);
  g.addColorStop(1, `${accent}00`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(4.4, -7.4, orb * 2.4 * pulse, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#f2ffe6';
  ctx.beginPath();
  ctx.arc(4.4, -7.4, 0.9, 0, TAU);
  ctx.fill();

  // orbiting wisps
  ctx.fillStyle = accent;
  for (let i = 0; i < (lvl >= 3 ? 4 : 2); i++) {
    const a = time * 1.6 + i * (TAU / (lvl >= 3 ? 4 : 2)) + p;
    ctx.globalAlpha = 0.55 + Math.sin(time * 3 + i) * 0.25;
    ctx.beginPath();
    ctx.arc(4.4 + Math.cos(a) * 3.6, -7.4 + Math.sin(a) * 2.4, 0.5, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // feet
  ctx.fillStyle = skin.leather;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * 2.0, 4.6, 1.5, 1.0, 0, 0, TAU);
    ctx.fill();
  }

  // robe with pointed hem
  const robe = ctx.createLinearGradient(0, -4, 0, 6);
  robe.addColorStop(0, skin.cloth);
  robe.addColorStop(0.6, skin.clothShade);
  robe.addColorStop(1, skin.leather);
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-3.2, -2.2 + bob);
  ctx.quadraticCurveTo(-6.0, 1.2, -4.6, 4.4);
  ctx.lineTo(-2.4, 3.2);
  ctx.lineTo(0, 5.0);
  ctx.lineTo(2.4, 3.2);
  ctx.lineTo(4.6, 4.4);
  ctx.quadraticCurveTo(6.0, 1.2, 3.2, -2.2 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(24, 18, 12, 0.35)';
  ctx.lineWidth = 0.5;
  ctx.stroke();

  // hood and ears
  ctx.fillStyle = skin.clothShade;
  ctx.beginPath();
  ctx.moveTo(-3.6, -2.6 + bob);
  ctx.quadraticCurveTo(0, -7.8 + bob, 3.6, -2.6 + bob);
  ctx.quadraticCurveTo(0, -4.4 + bob, -3.6, -2.6 + bob);
  ctx.fill();
  ctx.fillStyle = skin.cloth;
  ctx.beginPath();
  ctx.arc(0, -3.4 + bob, 2.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.clothShade;
  ctx.lineWidth = 0.6;
  ctx.stroke();
  // ears
  ctx.fillStyle = skin.clothShade;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 2.1, -3.8 + bob);
    ctx.lineTo(s * 4.4, -5.2 + bob);
    ctx.lineTo(s * 2.6, -2.4 + bob);
    ctx.closePath();
    ctx.fill();
  }
  // shadowed face + eyes
  ctx.fillStyle = '#241c15';
  ctx.beginPath();
  ctx.ellipse(0, -3.1 + bob, 1.55, 1.35, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = accent;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * 0.55, -3.3 + bob, 0.3, 0, TAU);
    ctx.fill();
  }
  // bone necklace
  ctx.fillStyle = '#e8dfc6';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-1.0 + i, -0.6 + bob + Math.abs(i - 1) * 0.4, 0.38, 0, TAU);
    ctx.fill();
  }
  void ang;
}

/* —— Assassin Droid ——
   A spindly hunter-killer with a very long anti-materiel rifle and a
   single red sensor slit. Deliberately reads as a machine, not a
   person, so it never gets confused with the Bounty Hunter. */
function drawAssassin(ctx, ang, tower, lvl, accent, time, skin) {
  const p = tower.phase || 0;
  const recoil = (tower.recoil || 0) * 2.2;

  // thin stabiliser legs
  ctx.strokeStyle = skin.metalDark;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.5;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, s * 2.6);
    ctx.lineTo(-2.6, s * 6.0);
    ctx.lineTo(-5.2, s * 7.2);
    ctx.stroke();
    ctx.fillStyle = skin.metal;
    ctx.beginPath();
    ctx.ellipse(-5.4, s * 7.4, 1.7, 0.9, s * 0.4, 0, TAU);
    ctx.fill();
  }

  // narrow armoured torso
  const body = ctx.createLinearGradient(0, -5, 0, 5);
  body.addColorStop(0, skin.metal);
  body.addColorStop(0.5, skin.metalDark);
  body.addColorStop(1, '#1e1c1b');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-5.4, -3.2);
  ctx.lineTo(4.2, -2.2);
  ctx.lineTo(4.6, 2.2);
  ctx.lineTo(-5.4, 3.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.6;
  ctx.stroke();
  // shoulder blades
  ctx.fillStyle = skin.metal;
  roundRect(ctx, -3.6, -4.4, 5.4, 1.2, 0.5);
  ctx.fill();
  roundRect(ctx, -3.6, 3.2, 5.4, 1.2, 0.5);
  ctx.fill();

  // long rifle
  ctx.save();
  ctx.rotate(ang);
  ctx.translate(-recoil, 0);
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, -4.8, -1.4, 13.5, 2.8, 1.0);
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.5;
  ctx.stroke();
  // power cell + receiver
  ctx.fillStyle = accent;
  roundRect(ctx, 0.2, -1.9, 3.2, 3.8, 1.0);
  ctx.fill();
  ctx.fillStyle = '#24221f';
  roundRect(ctx, 6.4, -1.0, 5.0, 2.0, 0.6);
  ctx.fill();
  // very long barrel
  ctx.fillStyle = skin.metal;
  roundRect(ctx, 10.2, -0.65, 15.2, 1.3, 0.55);
  ctx.fill();
  ctx.fillStyle = '#1c1b1a';
  ctx.fillRect(24.6, -0.9, 1.8, 1.8);
  // muzzle brake
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, 20.0, -1.25, 2.2, 2.5, 0.6);
  ctx.fill();
  // scope
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, 4.0, -3.4, 5.6, 1.6, 0.7);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 90, 80, ${0.6 + Math.sin(time * 3 + p) * 0.3})`;
  ctx.beginPath();
  ctx.arc(8.8, -2.6, 0.6, 0, TAU);
  ctx.fill();
  // folded bipod
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(18.4, 0.6); ctx.lineTo(20.2, 2.6);
  ctx.moveTo(18.4, -0.6); ctx.lineTo(20.2, -2.6);
  ctx.stroke();
  ctx.restore();

  // wedge head with sensor slit
  ctx.fillStyle = skin.metalDark;
  ctx.beginPath();
  ctx.moveTo(2.0, -2.4);
  ctx.lineTo(6.6, -1.4);
  ctx.lineTo(6.6, 1.4);
  ctx.lineTo(2.0, 2.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(5.2, 0, 0.7 + Math.sin(time * 4 + p) * 0.12, 0, TAU);
  ctx.fill();

  // antenna
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-1.4, -3.4); ctx.lineTo(-3.2, -9.4);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(-3.2, -9.4, 0.55, 0, TAU);
  ctx.fill();

  if (lvl >= 3) {
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(0, 0, 8.8, time * 1.4, time * 1.4 + 1.8);
    ctx.stroke();
  }
}

/* —— Sith Acolyte ——
   A hooded duellist wrapped in a dark cloak. One red blade at low
   levels, a second blade and a wider storm at higher tiers. */
function drawSith(ctx, ang, tower, lvl, accent, time, skin) {
  const p = tower.phase || 0;
  const pulse = 1 + Math.sin(time * 3 + p) * 0.05;

  // dark-side aura
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 14 * pulse);
  halo.addColorStop(0, 'rgba(255, 70, 90, 0.22)');
  halo.addColorStop(0.6, 'rgba(190, 30, 60, 0.08)');
  halo.addColorStop(1, 'rgba(150, 0, 40, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 14 * pulse, 0, TAU);
  ctx.fill();
  ctx.restore();

  // long ragged cloak behind the figure
  ctx.fillStyle = '#191219';
  ctx.beginPath();
  ctx.moveTo(-2.6, -4.6);
  ctx.quadraticCurveTo(-11.0, -6.4, -13.4, -0.6);
  ctx.quadraticCurveTo(-10.6, 1.0, -12.0, 5.4);
  ctx.quadraticCurveTo(-7.6, 6.4, -2.2, 4.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 90, 110, 0.18)';
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 150, 160, 0.12)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-4.0, -3.6);
  ctx.quadraticCurveTo(-8.6, -2.4, -10.6, 0.4);
  ctx.moveTo(-4.2, 3.4);
  ctx.quadraticCurveTo(-8.4, 2.6, -10.2, 0.2);
  ctx.stroke();

  // robe
  const robe = ctx.createLinearGradient(0, -4, 0, 6);
  robe.addColorStop(0, '#2c1d27');
  robe.addColorStop(0.6, '#1c121b');
  robe.addColorStop(1, '#110b12');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(-4.0, -2.6);
  ctx.quadraticCurveTo(-6.6, 1.4, -5.0, 5.2);
  ctx.lineTo(0, 3.2);
  ctx.lineTo(5.0, 5.2);
  ctx.quadraticCurveTo(6.6, 1.4, 4.0, -2.6);
  ctx.quadraticCurveTo(0, -5.2, -4.0, -2.6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 0.5;
  ctx.stroke();

  // hood
  ctx.fillStyle = '#251722';
  ctx.beginPath();
  ctx.moveTo(-4.2, -2.8);
  ctx.quadraticCurveTo(0, -9.4, 4.2, -2.8);
  ctx.quadraticCurveTo(0, -5.0, -4.2, -2.8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 120, 130, 0.22)';
  ctx.lineWidth = 0.5;
  ctx.stroke();
  // face shadow
  ctx.fillStyle = '#080608';
  ctx.beginPath();
  ctx.ellipse(0, -3.0, 1.8, 1.7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 70, 82, ${0.7 + Math.sin(time * 4 + p) * 0.3})`;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * 0.7, -3.2, 0.32, 0, TAU);
    ctx.fill();
  }

  // sabers
  const blades = lvl >= 2 ? [-1, 1] : [1];
  for (const s of blades) {
    ctx.save();
    ctx.rotate(ang + (s < 0 ? Math.PI + 0.5 : 0));
    const len = lvl >= 4 ? 15.4 : lvl >= 3 ? 13.8 : 12.2;
    const hum = 1 + Math.sin(time * 9 + p + s) * 0.06;
    // hilt
    ctx.fillStyle = '#3a3440';
    roundRect(ctx, 3.4, -0.85, 3.6, 1.7, 0.6);
    ctx.fill();
    ctx.fillStyle = skin.metal;
    roundRect(ctx, 3.6, -0.55, 0.7, 1.1, 0.2);
    ctx.fill();
    // blade glow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.shadowColor = '#ff2a46';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = 'rgba(255, 46, 70, 0.8)';
    ctx.lineWidth = 2.6 * hum;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6.8, 0);
    ctx.lineTo(6.8 + len, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 232, 236, 0.95)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(6.8, 0);
    ctx.lineTo(6.8 + len, 0);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // spinning blade trail
  if (lvl >= 2) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.4;
    ctx.strokeStyle = 'rgba(255, 70, 90, 0.8)';
    ctx.lineWidth = 1.0;
    const spin = time * (lvl >= 3 ? 3.4 : 2.2) + p;
    ctx.beginPath();
    ctx.arc(0, 0, lvl >= 4 ? 16 : 13.4, spin, spin + 2.1);
    ctx.stroke();
    ctx.restore();
  }
}

/* —— Flame Trooper ——
   A heavy armoured trooper with twin fuel tanks, a hose and a wide
   flamethrower nozzle with a flickering pilot light. */
function drawFlame(ctx, ang, tower, lvl, accent, time, skin) {
  const p = tower.phase || 0;
  const recoil = (tower.recoil || 0) * 1.8;

  // fuel tanks on the back
  for (const s of [-1, 1]) {
    const tank = ctx.createLinearGradient(-6.6, s * 4 - 2, -3.0, s * 4 + 2);
    tank.addColorStop(0, skin.metal);
    tank.addColorStop(0.55, skin.metalDark);
    tank.addColorStop(1, '#2a2520');
    ctx.fillStyle = tank;
    roundRect(ctx, -7.2, s * 4.2 - 2.1, 4.2, 4.2, 1.8);
    ctx.fill();
    ctx.strokeStyle = skin.metalDark;
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-5.1, s * 4.2, 0.75, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 190, 0.5)';
    ctx.beginPath();
    ctx.arc(-5.3, s * 4.2 - 0.3, 0.28, 0, TAU);
    ctx.fill();
  }

  // boots
  ctx.fillStyle = skin.armorShade;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(-1.4, s * 3.2, 2.4, 1.5, 0, 0, TAU);
    ctx.fill();
  }

  // bulky torso
  const body = ctx.createLinearGradient(-5, -4, 3, 4);
  body.addColorStop(0, skin.armor);
  body.addColorStop(0.6, skin.armorShade);
  body.addColorStop(1, skin.armorLine);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(-0.6, 0, 5.6, 4.4, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24, 18, 12, 0.3)';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // shoulder bells
  ctx.fillStyle = skin.armorShade;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(-0.4, s * 4.0, 2.2, 1.6, s * 0.3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 0.55;
    ctx.stroke();
  }

  // helmet
  ctx.fillStyle = skin.armor;
  ctx.beginPath();
  ctx.arc(0.8, -0.2, 2.7, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = skin.armorLine;
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.fillStyle = '#20262a';
  roundRect(ctx, 1.2, -1.2, 2.4, 1.1, 0.45);
  ctx.fill();
  // breather
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, 2.0, 0.5, 1.2, 1.1, 0.35);
  ctx.fill();

  // hose from tanks to nozzle
  ctx.strokeStyle = skin.metalDark;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-4.8, -3.4);
  ctx.quadraticCurveTo(2.4, -5.2, 4.6, -1.4);
  ctx.stroke();

  // flamethrower
  ctx.save();
  ctx.rotate(ang);
  ctx.translate(-recoil, 0);
  ctx.fillStyle = skin.metalDark;
  roundRect(ctx, 2.6, -2.3, 7.4, 4.6, 1.2);
  ctx.fill();
  ctx.strokeStyle = skin.metal;
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.fillStyle = accent;
  roundRect(ctx, 3.6, -1.5, 2.2, 3.0, 0.7);
  ctx.fill();
  // barrel
  ctx.fillStyle = skin.metal;
  roundRect(ctx, 9.2, -1.5, 6.6, 3.0, 0.9);
  ctx.fill();
  // flared nozzle
  ctx.fillStyle = skin.metalDark;
  ctx.beginPath();
  ctx.moveTo(15.0, -1.4);
  ctx.lineTo(17.6, -2.4);
  ctx.lineTo(17.6, 2.4);
  ctx.lineTo(15.0, 1.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // pilot flame
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const flick = 0.75 + Math.sin(time * 15 + p) * 0.25;
  const fg = ctx.createRadialGradient(18.6, 0, 0, 18.6, 0, 5.2 * flick);
  fg.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
  fg.addColorStop(0.35, 'rgba(255, 170, 60, 0.85)');
  fg.addColorStop(1, 'rgba(255, 80, 20, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(18.6, 0, 5.2 * flick, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // level trim
  if (lvl >= 3) {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(-2.0, -2.6, 0.55, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-2.0, 2.6, 0.55, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/* ============================================================
   ENEMIES
   ============================================================ */

export function drawEnemy(ctx, e, time, S) {
  const def = ENEMY_TYPES[e.type];
  if (!def) return;
  const slow = e.slowT > 0;
  const flash = e.hitFlash > 0;
  const V = S * ENEMY_ART;

  ctx.save();
  ctx.translate(e.x, e.y);
  // shadow
  const body = def.body || 'droid';
  const flying = body === 'stap' || body === 'probe' || body === 'droidboss' || body === 'bikerscout' || body === 'aiwha' || body === 'geonosian';
  const bob = flying ? Math.sin(time * 8 + e.phase) * 1.4 * V : 0;
  ctx.fillStyle = 'rgba(20, 16, 12, 0.28)';
  ctx.beginPath();
  ctx.ellipse(2 * V, (def.radius * 0.62 + 3) * V, def.radius * 0.95 * V, def.radius * 0.4 * V, 0, 0, TAU);
  ctx.fill();

  ctx.translate(0, bob);
  ctx.rotate(e.angle || 0);
  ctx.scale(V, V);

  if (body === 'womprat') drawWompratBody(ctx, e, time);
  else if (body === 'bantha') drawBanthaBody(ctx, e, time);
  else if (body === 'krayt') drawKraytBody(ctx, e, time);
  else if (body === 'droid') drawDroidBody(ctx, e, time, slow);
  else if (body === 'stap') drawStapBody(ctx, e, time);
  else if (body === 'b2') drawB2Body(ctx, e, time);
  else if (body === 'droidboss') drawDroidGunshipBody(ctx, e, time);
  else if (body === 'scrabbler') drawScrabblerBody(ctx, e, time);
  else if (body === 'tauntaun') drawTauntaunBody(ctx, e, time);
  else if (body === 'wampa') drawWampaBody(ctx, e, time);
  else if (body === 'snowtrooper') drawSnowtrooperBody(ctx, e, time);
  else if (body === 'probe') drawProbeBody(ctx, e, time);
  else if (body === 'atst') drawAtstBody(ctx, e, time);
  else if (body === 'atat') drawAtAtBody(ctx, e, time);
  else if (body === 'mustafarian') drawMustafarianBody(ctx, e, time);
  else if (body === 'xandank') drawXandankBody(ctx, e, time);
  else if (body === 'magmabeast') drawMagmaBeastBody(ctx, e, time);
  else if (body === 'ewok') drawEwokBody(ctx, e, time);
  else if (body === 'boarwolf') drawBoarWolfBody(ctx, e, time);
  else if (body === 'gorax') drawGoraxBody(ctx, e, time);
  else if (body === 'aquadroid') drawAquaDroidBody(ctx, e, time);
  else if (body === 'aiwha') drawAiwhasBody(ctx, e, time);
  else if (body === 'seamonster') drawSeaMonsterBody(ctx, e, time);
  else if (body === 'geonosian') drawGeonosianBody(ctx, e, time);
  else if (body === 'reek') drawReekBody(ctx, e, time);
  else if (body === 'acklay') drawAcklayBody(ctx, e, time);
  else if (body === 'stormtrooper') drawStormtrooperBody(ctx, e, time);
  else if (body === 'bikerscout') drawBikerScoutBody(ctx, e, time);
  else if (body === 'commando') drawCommandoBody(ctx, e, time);
  else if (body === 'commandwalker') drawCommandWalkerBody(ctx, e, time);

  if (flash) {
    ctx.globalAlpha = 0.55 * Math.min(1, flash / 0.09);
    ctx.fillStyle = '#fff5e0';
    ctx.beginPath();
    ctx.arc(0, 0, def.radius * 0.9, 0, TAU);
    ctx.fill();
  }
  if (slow) {
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = 'rgba(110, 225, 255, 0.9)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, def.radius + 2.4, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = time * 3 + i * 2.1 + (e.phase || 0);
      ctx.fillStyle = 'rgba(160, 240, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (def.radius + 2), Math.sin(a) * (def.radius + 2), 0.9, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();

  // burning enemies glow and shed embers
  if (e.burnT > 0) {
    const r = Math.max(6, def.radius * V);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r * 1.8);
    fg.addColorStop(0, 'rgba(255, 190, 90, 0.28)');
    fg.addColorStop(0.55, 'rgba(255, 110, 40, 0.16)');
    fg.addColorStop(1, 'rgba(255, 70, 20, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(e.x, e.y, r * 1.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 200, 110, 0.85)';
    for (let i = 0; i < 3; i++) {
      const a = time * 4 + i * 2.1 + (e.phase || 0);
      ctx.beginPath();
      ctx.arc(
        e.x + Math.cos(a) * r * 0.7,
        e.y - Math.abs(Math.sin(a)) * r * 1.1,
        0.9 + (i % 2) * 0.5,
        0, TAU,
      );
      ctx.fill();
    }
    ctx.restore();
  }

  // health bar
  const showBar = e.hp < e.maxHp - 0.2 || def.boss;
  if (showBar) {
    const bw = (def.boss ? 46 : Math.max(18, def.radius * 1.9)) * V;
    const bh = (def.boss ? 4 : 2.6) * V;
    const bx = e.x - bw / 2;
    const by = e.y - (def.radius * V + 9 * S);
    ctx.fillStyle = 'rgba(25, 15, 8, 0.72)';
    roundRect(ctx, bx - 1, by - 1, bw + 2, bh + 2, 2);
    ctx.fill();
    const pct = clamp(e.hp / e.maxHp, 0, 1);
    const col = pct > 0.55 ? '#8fd45f' : pct > 0.25 ? '#e7b84c' : '#ef6a4f';
    ctx.fillStyle = col;
    roundRect(ctx, bx, by, Math.max(0.5, bw * pct), bh, 1.5);
    ctx.fill();
    if (def.boss) {
      ctx.fillStyle = 'rgba(255, 214, 150, 0.8)';
      ctx.fillRect(bx + bw * 0.5 - 0.5, by - 1, 1, bh + 2);
    }
  }
}

/* —— Tatooine · womp rat ——————————————————————————————
   A low, hunched desert rodent seen from above: scruffy grey-brown
   fur, oversized hind paws, and a long bare tail that whips behind it. */
function drawWompratBody(ctx, e, time) {
  const p = e.phase || 0;
  const stride = Math.sin(time * 17 + p);
  const strideB = Math.sin(time * 15.5 + p + 1.9);
  const tailWave = Math.sin(time * 7.4 + p);
  const tailWave2 = Math.sin(time * 7.4 + p - 0.9);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Long bare tail: thick at the root, tapering to a whip. Ring marks
  // and a pale underside keep it from reading as a fifth leg.
  const tailPts = [
    [-9.6, 0.2],
    [-14.4, tailWave * 0.5],
    [-19.6, 0.6 + tailWave * 1.4],
    [-24.4, 1.0 + tailWave2 * 2.4],
    [-28.4, 1.2 + tailWave2 * 3.2],
  ];
  const tailW = [2.6, 2.0, 1.4, 0.9, 0.45];
  for (let i = 0; i < tailPts.length - 1; i++) {
    ctx.strokeStyle = i < 2 ? '#8d6a55' : '#9c7863';
    ctx.lineWidth = tailW[i];
    ctx.beginPath();
    ctx.moveTo(tailPts[i][0], tailPts[i][1]);
    ctx.quadraticCurveTo(
      (tailPts[i][0] + tailPts[i + 1][0]) / 2,
      (tailPts[i][1] + tailPts[i + 1][1]) / 2,
      tailPts[i + 1][0], tailPts[i + 1][1],
    );
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(224, 192, 166, 0.42)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-10.2, 0.1);
  ctx.quadraticCurveTo(-19.0, 0.3, -27.4, 1.0 + tailWave2 * 3.2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(84, 58, 44, 0.5)';
  ctx.lineWidth = 0.45;
  for (let i = 1; i < 4; i++) {
    const [tx, ty] = tailPts[i];
    ctx.beginPath();
    ctx.moveTo(tx - 0.3, ty - tailW[i] * 0.8);
    ctx.lineTo(tx + 0.5, ty + tailW[i] * 0.8);
    ctx.stroke();
  }

  // Four short, bent legs tucked close to the body. Paws are broad and
  // toed, which reads as a scurrying rodent rather than an insect.
  const legs = [
    { hx: 4.6, hy: -3.9, kx: 5.7, ky: -5.7, px: 7.7, py: -6.5, s: stride },
    { hx: 4.6, hy: 3.9, kx: 5.7, ky: 5.7, px: 7.7, py: 6.5, s: -stride },
    { hx: -5.4, hy: -4.0, kx: -6.6, ky: -5.9, px: -8.8, py: -6.7, s: -strideB },
    { hx: -5.4, hy: 4.0, kx: -6.6, ky: 5.9, px: -8.8, py: 6.7, s: strideB },
  ];
  for (const leg of legs) {
    const swing = leg.s * 0.95;
    ctx.strokeStyle = '#5f4a3a';
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.moveTo(leg.hx, leg.hy);
    ctx.lineTo(leg.kx + swing * 0.35, leg.ky);
    ctx.stroke();
    ctx.strokeStyle = '#705947';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(leg.kx + swing * 0.35, leg.ky);
    ctx.lineTo(leg.px + swing, leg.py);
    ctx.stroke();
    // broad paw with three toe marks
    ctx.fillStyle = '#4f3d31';
    ctx.beginPath();
    ctx.ellipse(leg.px + swing, leg.py, 2.15, 1.3, Math.atan2(leg.py, leg.px), 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(194, 166, 136, 0.5)';
    ctx.lineWidth = 0.35;
    for (let toe = -1; toe <= 1; toe++) {
      ctx.beginPath();
      ctx.moveTo(leg.px + swing, leg.py);
      ctx.lineTo(leg.px + swing + Math.cos(leg.py * 0.14 + toe * 0.28) * 2.3,
        leg.py + toe * 0.95 + Math.sign(leg.py) * 0.6);
      ctx.stroke();
    }
  }

  // Pear-shaped torso: narrow at the shoulders, heavy at the rump.
  const body = ctx.createLinearGradient(-8, -6, 8, 6);
  body.addColorStop(0, '#ab9074');
  body.addColorStop(0.38, '#947b62');
  body.addColorStop(0.78, '#7b6451');
  body.addColorStop(1, '#665143');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-11.2, 0);
  ctx.bezierCurveTo(-11.4, -3.6, -7.8, -5.4, -2.0, -5.6);
  ctx.bezierCurveTo(2.8, -5.8, 6.2, -4.6, 7.8, -2.4);
  ctx.lineTo(7.8, 2.4);
  ctx.bezierCurveTo(6.2, 4.6, 2.8, 5.8, -2.0, 5.6);
  ctx.bezierCurveTo(-7.8, 5.4, -11.4, 3.6, -11.2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(67, 48, 35, 0.55)';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // Scruffy fur fringe, mostly along the sides and rump rather than a
  // perfect radial ring.
  const furCols = ['rgba(88, 68, 52, 0.8)', 'rgba(186, 160, 130, 0.55)', 'rgba(111, 89, 69, 0.75)'];
  for (let i = 0; i < 18; i++) {
    const a = 0.52 + (i / 17) * (TAU - 1.04);
    const bx = Math.cos(a) * 8.5;
    const by = Math.sin(a) * 4.7;
    const len = 0.75 + ((i * 5) % 4) * 0.28;
    const sweep = 0.32 + Math.abs(Math.cos(a)) * 0.25;
    ctx.strokeStyle = furCols[i % furCols.length];
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(bx * 0.93, by * 0.93);
    ctx.lineTo(bx + Math.cos(a + sweep) * len, by + Math.sin(a + sweep) * len);
    ctx.stroke();
  }
  // soft fur strokes following the spine
  ctx.strokeStyle = 'rgba(214, 190, 160, 0.32)';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(-8.8, 0.4);
  ctx.quadraticCurveTo(-1.4, -1.0, 6.0, -0.2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(77, 57, 42, 0.22)';
  ctx.lineWidth = 0.5;
  for (let i = 0; i < 5; i++) {
    const sx = -7.8 + i * 2.6;
    const sy = -3.4 + (i % 2) * 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 1.4, sy - 0.7);
    ctx.moveTo(sx + 0.2, sy + 1.1);
    ctx.lineTo(sx + 1.6, sy + 0.4);
    ctx.stroke();
  }

  // High shoulder hump, blended into the coat instead of a pasted circle.
  const hump = ctx.createRadialGradient(2.4, -0.9, 0.4, 2.4, -0.5, 5.4);
  hump.addColorStop(0, 'rgba(193, 169, 139, 0.55)');
  hump.addColorStop(0.55, 'rgba(134, 108, 84, 0.32)');
  hump.addColorStop(1, 'rgba(112, 88, 68, 0)');
  ctx.fillStyle = hump;
  ctx.beginPath();
  ctx.ellipse(2.4, -0.3, 5.2, 5.0, 0, 0, TAU);
  ctx.fill();

  // Head: blunt wedge with round ears, dark eyes, whiskers, incisors.
  const hg = ctx.createLinearGradient(6.0, -4, 15.8, 4);
  hg.addColorStop(0, '#a68b6f');
  hg.addColorStop(0.52, '#8d735a');
  hg.addColorStop(1, '#6d5745');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(6.2, -3.5);
  ctx.quadraticCurveTo(9.0, -4.6, 11.5, -3.7);
  ctx.quadraticCurveTo(14.3, -2.8, 15.5, 0);
  ctx.quadraticCurveTo(14.3, 2.8, 11.5, 3.7);
  ctx.quadraticCurveTo(9.0, 4.6, 6.2, 3.5);
  ctx.quadraticCurveTo(5.5, 0, 6.2, -3.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#57432f';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // ears, set wide and angled back
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#745c48';
    ctx.beginPath();
    ctx.ellipse(7.7, side * 4.0, 2.15, 1.45, side * 0.62, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(211, 162, 140, 0.85)';
    ctx.beginPath();
    ctx.ellipse(7.85, side * 4.0, 1.15, 0.72, side * 0.62, 0, TAU);
    ctx.fill();
  }

  // eyes
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#1d140f';
    ctx.beginPath();
    ctx.arc(11.2, side * 1.9, 0.82, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 202, 108, 0.95)';
    ctx.beginPath();
    ctx.arc(11.34, side * 1.86, 0.28, 0, TAU);
    ctx.fill();
  }

  // nose, nostrils, short whiskers
  ctx.fillStyle = '#c08674';
  ctx.beginPath();
  ctx.ellipse(15.2, 0, 0.68, 0.54, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#54382e';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(15.45, side * 0.28, 0.16, 0.12, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(234, 211, 182, 0.6)';
  ctx.lineWidth = 0.3;
  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(13.3, side * 0.82);
      ctx.quadraticCurveTo(14.8, side * (1.45 + i * 0.42), 16.6, side * (2.1 + i * 0.55));
      ctx.stroke();
    }
  }
  // two small incisors
  ctx.fillStyle = '#f0e3c8';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(14.4, side * 0.52);
    ctx.lineTo(15.5, side * 0.18);
    ctx.lineTo(14.4, side * -0.02);
    ctx.closePath();
    ctx.fill();
  }
  // cheek tufts
  ctx.strokeStyle = 'rgba(118, 94, 72, 0.85)';
  ctx.lineWidth = 0.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(9.6, side * 3.4);
    ctx.lineTo(8.3, side * 4.5);
    ctx.moveTo(10.8, side * 3.2);
    ctx.lineTo(9.9, side * 4.4);
    ctx.stroke();
  }

  // quick whisker twitch
  const twitch = Math.sin(time * 13 + p) * 0.2;
  ctx.strokeStyle = 'rgba(234, 214, 184, 0.4)';
  ctx.lineWidth = 0.24;
  ctx.beginPath();
  ctx.moveTo(13.5, -0.5);
  ctx.lineTo(16.2, -2.3 + twitch);
  ctx.moveTo(13.5, 0.5);
  ctx.lineTo(16.2, 2.3 - twitch);
  ctx.stroke();
}

/* —— Tatooine · bantha ————————————————————————————————
   A mountain of dark shaggy fur on four column legs. The huge
   ivory horns sweep forward from a low, bearded head. */
function drawBanthaBody(ctx, e, time) {
  const p = e.phase || 0;
  const gait = Math.sin(time * 4.6 + p);
  const gaitB = Math.sin(time * 4.6 + p + 2.1);
  const tailSway = Math.sin(time * 2.3 + p);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tufted tail.
  ctx.strokeStyle = '#3f2a1d';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-16.5, 0);
  ctx.quadraticCurveTo(-22.6, tailSway * 1.4, -26.4, tailSway * 2.2);
  ctx.stroke();
  ctx.fillStyle = '#3a2618';
  ctx.beginPath();
  ctx.ellipse(-27.4, tailSway * 2.3, 3.4, 2.1, tailSway * 0.35, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(154, 113, 77, 0.5)';
  ctx.lineWidth = 0.55;
  for (let i = 0; i < 5; i++) {
    const a = -0.8 + i * 0.4;
    ctx.beginPath();
    ctx.moveTo(-27.2, tailSway * 2.3);
    ctx.lineTo(-27.2 + Math.cos(a) * 4.6, tailSway * 2.3 + Math.sin(a) * 3.5);
    ctx.stroke();
  }

  // Four heavy column legs, set wide enough to carry the body.
  const legs = [
    { x: 8.0, y: -7.2, kx: 8.6, kx2: 8.9, ky: -13.4, fx: 9.8, fy: -18.0, s: gait },
    { x: 8.0, y: 7.2, kx: 8.6, kx2: 8.9, ky: 13.4, fx: 9.8, fy: 18.0, s: -gait },
    { x: -10.2, y: -6.8, kx: -10.8, kx2: -11.1, ky: -12.8, fx: -12.4, fy: -17.4, s: -gaitB },
    { x: -10.2, y: 6.8, kx: -10.8, kx2: -11.1, ky: 12.8, fx: -12.4, fy: 17.4, s: gaitB },
  ];
  for (const leg of legs) {
    const swing = leg.s * 1.2;
    const dir = Math.sign(leg.y);
    // upper leg, shaggy at the shoulder
    ctx.strokeStyle = '#573b26';
    ctx.lineWidth = 7.4;
    ctx.beginPath();
    ctx.moveTo(leg.x, leg.y);
    ctx.lineTo(leg.kx + swing * 0.3, leg.ky);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122, 87, 58, 0.8)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(leg.x + 1.6, leg.y - dir * 1.0);
    ctx.lineTo(leg.kx + swing * 0.3 + 1.4, leg.ky - dir * 0.8);
    ctx.stroke();
    // knee and lower leg
    ctx.fillStyle = '#3b2819';
    ctx.beginPath();
    ctx.ellipse(leg.kx + swing * 0.3, leg.ky, 3.6, 2.8, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6b4a30';
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.moveTo(leg.kx2 + swing * 0.55, leg.ky);
    ctx.lineTo(leg.fx + swing, leg.fy);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(142, 102, 68, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(leg.kx2 + swing * 0.55 + 1.0, leg.ky + dir * 0.6);
    ctx.lineTo(leg.fx + swing + 0.8, leg.fy - dir * 0.5);
    ctx.stroke();
    // broad hoof
    ctx.fillStyle = '#2c1c12';
    ctx.beginPath();
    ctx.ellipse(leg.fx + swing, leg.fy, 3.9, 2.3, Math.atan2(leg.fy, leg.fx), 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 113, 78, 0.6)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(leg.fx + swing - 1.7, leg.fy);
    ctx.lineTo(leg.fx + swing + 1.7, leg.fy);
    ctx.stroke();
    // shaggy fringe over the knee
    ctx.strokeStyle = 'rgba(30, 18, 11, 0.8)';
    ctx.lineWidth = 0.9;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(leg.kx + swing * 0.3 + i * 1.7, leg.ky + dir * 1.2);
      ctx.lineTo(leg.kx + swing * 0.3 + i * 2.0, leg.ky + dir * 3.4);
      ctx.stroke();
    }
  }

  // Massive barrel body with a high shoulder hump and heavy rump.
  const body = ctx.createLinearGradient(-8, -11, 17, 11);
  body.addColorStop(0, '#684a31');
  body.addColorStop(0.34, '#533724');
  body.addColorStop(0.72, '#442d1c');
  body.addColorStop(1, '#322014');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-18.0, 0);
  ctx.bezierCurveTo(-18.2, -5.0, -14.4, -7.4, -7.4, -7.8);
  ctx.bezierCurveTo(0.2, -8.2, 6.6, -8.8, 10.6, -6.8);
  ctx.bezierCurveTo(14.0, -5.0, 15.8, -2.4, 16.0, 0);
  ctx.bezierCurveTo(15.8, 2.4, 14.0, 5.0, 10.6, 6.8);
  ctx.bezierCurveTo(6.6, 8.8, 0.2, 8.2, -7.4, 7.8);
  ctx.bezierCurveTo(-14.4, 7.4, -18.2, 5.0, -18.0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#180e08';
  ctx.lineWidth = 1.15;
  ctx.stroke();

  // Shaggy silhouette: overlapping fur clumps break the smooth oval so
  // the body reads as a coat rather than a beetle shell.
  for (let i = 0; i < 26; i++) {
    const a = 1.42 + (i / 25) * (TAU - 2.84);
    const bx = Math.cos(a) * 15.6;
    const by = Math.sin(a) * 7.6;
    const len = 2.2 + ((i * 5) % 4) * 0.55;
    const tx = bx + Math.cos(a) * len;
    const ty = by + Math.sin(a) * len;
    const px = -Math.sin(a) * 2.1;
    const py = Math.cos(a) * 2.1;
    ctx.fillStyle = i % 3 === 0 ? '#5b3d27' : i % 3 === 1 ? '#382417' : '#482f1e';
    ctx.beginPath();
    ctx.moveTo(bx + px, by + py);
    ctx.quadraticCurveTo(bx + Math.cos(a) * len * 0.55 + px * 0.4, by + Math.sin(a) * len * 0.55 + py * 0.4, tx, ty);
    ctx.quadraticCurveTo(bx + Math.cos(a) * len * 0.55 - px * 0.4, by + Math.sin(a) * len * 0.55 - py * 0.4, bx - px, by - py);
    ctx.closePath();
    ctx.fill();
  }

  // Shaggy coat fringe: short, irregular clumps along the flanks and rump.
  const furCols = ['rgba(96, 64, 41, 0.8)', 'rgba(58, 38, 24, 0.85)', 'rgba(132, 94, 61, 0.42)'];
  for (let i = 0; i < 20; i++) {
    const a = 1.35 + (i / 19) * (TAU - 2.7);
    const bx = Math.cos(a) * 16.0;
    const by = Math.sin(a) * 7.7;
    const len = 1.0 + ((i * 5) % 4) * 0.4;
    const sweep = -0.4 + Math.sign(Math.cos(a)) * 0.22;
    ctx.strokeStyle = furCols[i % furCols.length];
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(bx * 0.95, by * 0.95);
    ctx.lineTo(bx + Math.cos(a + sweep) * len, by + Math.sin(a + sweep) * len);
    ctx.stroke();
  }
  // Matted fur texture: short, chaotic strands that follow the coat
  // instead of long parallel ribs.
  for (let i = 0; i < 42; i++) {
    const sx = -14.4 + ((i * 17) % 292) / 10;
    const sy = -8.4 + ((i * 29) % 168) / 10;
    if ((sx / 15.8) ** 2 + (sy / 8.4) ** 2 > 0.9) continue;
    const len = 1.1 + ((i * 7) % 5) * 0.38;
    const rise = (((i * 11) % 7) - 3) * 0.14;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(180, 137, 94, 0.28)' : 'rgba(26, 16, 10, 0.42)';
    ctx.lineWidth = 0.62;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + len * 0.5, sy + rise * 1.6, sx + len, sy + rise);
    ctx.stroke();
  }
  // darker spine crease and a lighter shoulder sheen
  ctx.strokeStyle = 'rgba(24, 14, 8, 0.35)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-14.6, 0.2);
  ctx.quadraticCurveTo(-2.0, -1.0, 11.0, -0.2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190, 148, 104, 0.22)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6.0, -5.4);
  ctx.quadraticCurveTo(3.0, -7.0, 10.2, -4.4);
  ctx.stroke();

  // Shoulder hump, built from matted fur.
  const hump = ctx.createRadialGradient(3.0, -1.0, 1.0, 3.4, 0, 8.4);
  hump.addColorStop(0, 'rgba(132, 92, 60, 0.7)');
  hump.addColorStop(0.6, 'rgba(60, 39, 24, 0.42)');
  hump.addColorStop(1, 'rgba(48, 30, 18, 0)');
  ctx.fillStyle = hump;
  ctx.beginPath();
  ctx.ellipse(3.4, 0, 8.0, 6.4, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(178, 136, 94, 0.24)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 7; i++) {
    const sx = -2.6 + ((i * 13) % 80) / 10;
    const sy = -4.4 + ((i * 7) % 70) / 10;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 1.6, sy - 0.7);
    ctx.stroke();
  }

  // Low-slung neck and heavy mane, trimmed back so the skull stays readable.
  ctx.fillStyle = '#352216';
  ctx.beginPath();
  ctx.ellipse(11.4, 0, 5.2, 6.6, 0, 0, TAU);
  ctx.fill();
  // jagged mane fringe
  for (let i = 0; i < 14; i++) {
    const a = 0.8 + (i / 13) * (TAU - 1.6);
    const bx = 11.4 + Math.cos(a) * 4.8;
    const by = Math.sin(a) * 6.0;
    const len = 1.4 + (i % 3) * 0.5;
    const px = -Math.sin(a) * 1.3;
    const py = Math.cos(a) * 1.3;
    ctx.fillStyle = i % 2 ? '#2c1b11' : '#402a1b';
    ctx.beginPath();
    ctx.moveTo(bx + px, by + py);
    ctx.quadraticCurveTo(bx - 0.7 + Math.cos(a) * 0.8, by + Math.sin(a) * 1.2, bx - 1.2 + Math.cos(a) * len, by + Math.sin(a) * len);
    ctx.quadraticCurveTo(bx - 0.7 - Math.cos(a) * 0.4, by + Math.sin(a) * 0.8, bx - px, by - py);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(122, 85, 56, 0.8)';
  ctx.lineWidth = 0.95;
  for (let i = 0; i < 18; i++) {
    const a = 0.7 + (i / 17) * (TAU - 1.4);
    const bx = 11.4 + Math.cos(a) * 4.6;
    const by = Math.sin(a) * 5.8;
    const len = 1.0 + (i % 3) * 0.4;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 1.3 - Math.abs(Math.cos(a)) * 1.2, by + Math.sin(a) * len);
    ctx.stroke();
  }

  // Head: broad skull tapering to a blunt muzzle.
  const hg = ctx.createLinearGradient(14, -6, 29, 6);
  hg.addColorStop(0, '#7d5b3e');
  hg.addColorStop(0.5, '#63452b');
  hg.addColorStop(1, '#472e1c');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(15.6, -5.4);
  ctx.quadraticCurveTo(21.0, -6.8, 25.4, -4.9);
  ctx.lineTo(28.2, -2.4);
  ctx.quadraticCurveTo(29.4, 0, 28.2, 2.4);
  ctx.lineTo(25.4, 4.9);
  ctx.quadraticCurveTo(21.0, 6.8, 15.6, 5.4);
  ctx.quadraticCurveTo(14.4, 0, 15.6, -5.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#201309';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // muzzle pad and nostrils
  ctx.fillStyle = 'rgba(150, 110, 76, 0.32)';
  ctx.beginPath();
  ctx.ellipse(26.2, 0, 2.3, 3.2, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#150c07';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(27.8, side * 1.15, 0.66, 0.4, side * 0.3, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#24150c';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(27.3, 0);
  ctx.quadraticCurveTo(28.2, 0, 28.6, 0);
  ctx.stroke();
  // eyes, deep-set under a brow
  for (const side of [-1, 1]) {
    ctx.fillStyle = 'rgba(24, 14, 8, 0.85)';
    ctx.beginPath();
    ctx.ellipse(22.4, side * 4.2, 1.7, 1.15, side * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0e0906';
    ctx.beginPath();
    ctx.arc(22.5, side * 4.2, 1.0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 194, 102, 0.95)';
    ctx.beginPath();
    ctx.arc(22.65, side * 4.2, 0.34, 0, TAU);
    ctx.fill();
  }

  // Enormous ivory horns: broad crescents that sweep out and forward from
  // the skull, framing the head without crossing the muzzle.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(1, side);
    const horn = ctx.createLinearGradient(17, 4, 36, 17);
    horn.addColorStop(0, '#7f6544');
    horn.addColorStop(0.32, '#ab936b');
    horn.addColorStop(0.66, '#d6c199');
    horn.addColorStop(0.9, '#bfa67d');
    horn.addColorStop(1, '#8f734c');
    ctx.fillStyle = horn;
    ctx.beginPath();
    ctx.moveTo(17.8, 5.0);
    ctx.bezierCurveTo(22.8, 13.4, 28.4, 17.8, 34.6, 13.6);
    ctx.bezierCurveTo(29.6, 9.6, 23.6, 7.0, 20.2, 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6a5336';
    ctx.lineWidth = 0.65;
    ctx.stroke();
    // growth rings
    ctx.strokeStyle = 'rgba(104, 79, 47, 0.4)';
    ctx.lineWidth = 0.42;
    for (let i = 0; i < 3; i++) {
      const t = 0.2 + i * 0.26;
      const bx = 20.4 + t * 11.6;
      const by = 6.8 + t * 7.0;
      ctx.beginPath();
      ctx.moveTo(bx - 0.9, by - 1.7);
      ctx.lineTo(bx + 0.9, by + 1.9);
      ctx.stroke();
    }
    // polished outer edge
    ctx.strokeStyle = 'rgba(255, 246, 219, 0.5)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(19.6, 7.0);
    ctx.quadraticCurveTo(27.0, 15.4, 33.8, 13.9);
    ctx.stroke();
    ctx.restore();
  }

  // Beard tufts hanging from the jaw, kept clear of the face.
  ctx.strokeStyle = 'rgba(26, 15, 9, 0.85)';
  ctx.lineWidth = 1.1;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const bx = 24.8 - i * 0.9;
      const by = side * (4.4 + i * 0.5);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 1.6, by + side * 0.9, bx - 2.6, by + side * 1.8);
      ctx.stroke();
    }
  }
  // small lower tusks
  ctx.fillStyle = '#d6c29c';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(25.4, side * 3.9);
    ctx.lineTo(27.9, side * 4.6);
    ctx.lineTo(26.2, side * 3.0);
    ctx.closePath();
    ctx.fill();
  }
}

/* —— Tatooine · krayt dragon ————————————————————————————
   The final-boss silhouette: a long tan armored reptile, wide
   shoulders, splayed claws, a horned skull, and a sweeping spiked tail. */
function drawKraytBody(ctx, e, time) {
  const p = e.phase || 0;
  const sway = Math.sin(time * 2.7 + p);
  const swayB = Math.sin(time * 2.7 + p - 0.8);
  const gait = Math.sin(time * 3.6 + p);
  const gaitB = Math.sin(time * 3.6 + p + Math.PI * 0.75);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* --- tail ---------------------------------------------------------- */
  // Long, tapered and sinuous. Built from a sampled centerline so the
  // silhouette stays smooth while the tip whips behind the boss.
  const TAIL_N = 20;
  const tailUpper = [];
  const tailLower = [];
  for (let i = 0; i <= TAIL_N; i++) {
    const t = i / TAIL_N;
    const x = -11 - 51 * t;
    const cy = swayB * 9.2 * t * t + sway * 1.4 * t * (1 - t);
    const w = 6.8 * Math.pow(1 - t, 0.82) + 0.12;
    tailUpper.push([x, cy - w]);
    tailLower.push([x, cy + w]);
  }
  const tailGrad = ctx.createLinearGradient(-10, -4, -58, 6);
  tailGrad.addColorStop(0, '#b58b56');
  tailGrad.addColorStop(0.55, '#a07848');
  tailGrad.addColorStop(1, '#7f5b36');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(tailUpper[0][0], tailUpper[0][1]);
  for (let i = 1; i <= TAIL_N; i++) ctx.lineTo(tailUpper[i][0], tailUpper[i][1]);
  for (let i = TAIL_N; i >= 0; i--) ctx.lineTo(tailLower[i][0], tailLower[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c3f27';
  ctx.lineWidth = 0.95;
  ctx.stroke();

  // dorsal stripe follows the same centerline
  ctx.strokeStyle = '#7a5732';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  for (let i = 0; i <= TAIL_N; i++) {
    const t = i / TAIL_N;
    const x = -11 - 51 * t;
    const cy = swayB * 9.2 * t * t + sway * 1.4 * t * (1 - t);
    if (i === 0) ctx.moveTo(x, cy);
    else ctx.lineTo(x, cy);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(241, 214, 172, 0.32)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let i = 0; i <= TAIL_N; i++) {
    const t = i / TAIL_N;
    const x = -11 - 51 * t;
    const cy = swayB * 9.2 * t * t + sway * 1.4 * t * (1 - t) - 1.2 * (1 - t);
    if (i === 0) ctx.moveTo(x, cy);
    else ctx.lineTo(x, cy);
  }
  ctx.stroke();

  // transverse scale bands
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.4) / 6;
    const x = -11 - 51 * t;
    const cy = swayB * 9.2 * t * t + sway * 1.4 * t * (1 - t);
    const w = (6.8 * Math.pow(1 - t, 0.82) + 0.12) * 0.92;
    ctx.strokeStyle = `rgba(84, 57, 32, ${0.3 + t * 0.2})`;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x + 0.8, cy - w);
    ctx.quadraticCurveTo(x - 1.2, cy, x + 0.8, cy + w);
    ctx.stroke();
  }

  // dorsal spines along the tail
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.3) / 7;
    const x = -11 - 51 * t;
    const cy = swayB * 9.2 * t * t + sway * 1.4 * t * (1 - t);
    const w = 6.8 * Math.pow(1 - t, 0.82) + 0.12;
    const len = 4.6 * (1 - t * 0.5);
    ctx.fillStyle = i % 2 ? '#6f4e2e' : '#7d5935';
    ctx.beginPath();
    ctx.moveTo(x + len * 0.5, cy - w);
    ctx.lineTo(x - len * 0.7, cy - w - len);
    ctx.lineTo(x - len * 0.25, cy - w + 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(239, 212, 169, 0.3)';
    ctx.lineWidth = 0.45;
    ctx.stroke();
  }

  /* --- legs ---------------------------------------------------------- */
  const legs = [
    { hx: 10.0, hy: -8.0, kx: 15.0, ky: -15.0, ax: 20.5, ay: -20.5, s: gait, front: true },
    { hx: 10.0, hy: 8.0, kx: 15.0, ky: 15.0, ax: 20.5, ay: 20.5, s: -gait, front: true },
    { hx: -9.0, hy: -8.2, kx: -14.0, ky: -14.6, ax: -19.5, ay: -19.8, s: -gaitB, front: false },
    { hx: -9.0, hy: 8.2, kx: -14.0, ky: 14.6, ax: -19.5, ay: 19.8, s: gaitB, front: false },
  ];
  for (const leg of legs) {
    const swing = leg.s * 0.9;
    const dir = Math.sign(leg.hy);
    // upper limb
    ctx.strokeStyle = leg.front ? '#8a6741' : '#7b5a39';
    ctx.lineWidth = leg.front ? 8.6 : 9.6;
    ctx.beginPath();
    ctx.moveTo(leg.hx, leg.hy);
    ctx.lineTo(leg.kx + swing * 0.3, leg.ky);
    ctx.stroke();
    // knee
    ctx.fillStyle = '#715234';
    ctx.beginPath();
    ctx.ellipse(leg.kx + swing * 0.3, leg.ky, 4.4, 3.8, 0, 0, TAU);
    ctx.fill();
    // lower limb
    ctx.strokeStyle = '#967247';
    ctx.lineWidth = 5.6;
    ctx.beginPath();
    ctx.moveTo(leg.kx + swing * 0.3, leg.ky);
    ctx.lineTo(leg.ax + swing * 0.65, leg.ay);
    ctx.stroke();
    // ankle pad
    ctx.fillStyle = '#7b5a39';
    ctx.beginPath();
    ctx.ellipse(leg.ax + swing * 0.65, leg.ay, 3.4, 2.9, 0, 0, TAU);
    ctx.fill();
    // three curved talons
    const baseX = leg.ax + swing * 0.65;
    const baseY = leg.ay;
    const ang = Math.atan2(baseY - leg.ky, baseX - leg.kx);
    for (let c = -1; c <= 1; c++) {
      const a = ang + c * 0.34 + (leg.front ? 0.05 : 0);
      const tipX = baseX + Math.cos(a) * 6.6;
      const tipY = baseY + Math.sin(a) * 6.6;
      ctx.fillStyle = c === 0 ? '#e2d0a8' : '#d3bd92';
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.quadraticCurveTo(baseX + Math.cos(a) * 3.8, baseY + Math.sin(a) * 3.8 - 0.8, tipX, tipY);
      ctx.quadraticCurveTo(baseX + Math.cos(a - 0.28) * 3.4, baseY + Math.sin(a - 0.28) * 3.4, baseX + Math.cos(a - 0.5) * 1.5, baseY + Math.sin(a - 0.5) * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(93, 67, 36, 0.55)';
      ctx.lineWidth = 0.35;
      ctx.stroke();
    }
    // scale plates on the shoulder
    ctx.fillStyle = 'rgba(122, 87, 50, 0.55)';
    ctx.beginPath();
    ctx.ellipse(leg.hx + 1.2, leg.hy - dir * 1.0, 3.4, 2.2, dir * 0.35, 0, TAU);
    ctx.fill();
  }

  /* --- body ---------------------------------------------------------- */
  const bodyGrad = ctx.createLinearGradient(-8, -13, 18, 13);
  bodyGrad.addColorStop(0, '#e0c493');
  bodyGrad.addColorStop(0.35, '#c9a36e');
  bodyGrad.addColorStop(0.72, '#a87f50');
  bodyGrad.addColorStop(1, '#8a653e');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-16.0, 0);
  ctx.bezierCurveTo(-16.0, -6.0, -12.0, -10.6, -4.0, -11.5);
  ctx.bezierCurveTo(4.0, -12.3, 13.0, -10.6, 17.0, -6.8);
  ctx.bezierCurveTo(19.0, -4.2, 19.0, 4.2, 17.0, 6.8);
  ctx.bezierCurveTo(13.0, 10.6, 4.0, 12.3, -4.0, 11.5);
  ctx.bezierCurveTo(-12.0, 10.6, -16.0, 6.0, -16.0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5b3f26';
  ctx.lineWidth = 1.15;
  ctx.stroke();

  // Dark dorsal armour, kept narrow so the tan flanks stay visible.
  const armor = ctx.createLinearGradient(-12, -8, 15, 8);
  armor.addColorStop(0, '#8d673d');
  armor.addColorStop(0.45, '#785530');
  armor.addColorStop(1, '#5c4025');
  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.moveTo(-13.0, 0);
  ctx.bezierCurveTo(-13.0, -4.8, -9.0, -7.6, -3.0, -8.0);
  ctx.bezierCurveTo(3.0, -8.4, 10.0, -6.8, 14.0, -3.8);
  ctx.bezierCurveTo(15.4, -1.3, 15.4, 1.3, 14.0, 3.8);
  ctx.bezierCurveTo(10.0, 6.8, 3.0, 8.4, -3.0, 8.0);
  ctx.bezierCurveTo(-9.0, 7.6, -13.0, 4.8, -13.0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(58, 38, 20, 0.7)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // raised armor rim
  ctx.strokeStyle = 'rgba(226, 194, 146, 0.32)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-11.8, -4.2);
  ctx.bezierCurveTo(-8.0, -7.0, 1.0, -8.2, 9.0, -6.2);
  ctx.stroke();

  // overlapping flank scales
  for (const side of [-1, 1]) {
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 4; i++) {
        const sx = -9.0 + i * 4.4 + r * 1.6;
        const sy = side * (10.0 - r * 1.6);
        ctx.fillStyle = r === 0 ? 'rgba(196, 157, 108, 0.5)' : 'rgba(150, 112, 72, 0.45)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 2.2, 1.5, side * 0.35, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(88, 60, 33, 0.35)';
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }
    }
  }

  // dorsal scutes (raised plates, not a beetle shell)
  for (let i = 0; i < 5; i++) {
    const sx = -9.4 + i * 4.7;
    const size = 3.8 - i * 0.3;
    const g = ctx.createLinearGradient(sx - size, 0, sx + size, 0);
    g.addColorStop(0, '#6b4a2c');
    g.addColorStop(0.55, '#a37b4d');
    g.addColorStop(1, '#d0ad78');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sx + size, 0);
    ctx.quadraticCurveTo(sx + 0.4, -size * 1.05, sx - size * 1.4, -size * 0.15);
    ctx.quadraticCurveTo(sx + 0.4, size * 1.05, sx + size, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(58, 38, 20, 0.65)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 231, 185, 0.4)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(sx + size * 0.7, -0.2);
    ctx.quadraticCurveTo(sx + 0.2, -size * 0.8, sx - size * 1.0, -size * 0.2);
    ctx.stroke();
  }

  // prominent shoulder spikes
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const bx = 6.0 - i * 5.2;
      const by = side * (10.6 + i * 0.3);
      const len = 5.4 - i * 0.7;
      ctx.fillStyle = i === 0 ? '#8f6a3e' : '#7a5732';
      ctx.beginPath();
      ctx.moveTo(bx - 2.4, by);
      ctx.lineTo(bx + 0.6, by + side * len);
      ctx.lineTo(bx + 2.6, by);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(64, 43, 24, 0.6)';
      ctx.lineWidth = 0.45;
      ctx.stroke();
      ctx.fillStyle = 'rgba(236, 207, 163, 0.35)';
      ctx.beginPath();
      ctx.moveTo(bx - 1.2, by);
      ctx.lineTo(bx + 0.5, by + side * (len - 1.2));
      ctx.lineTo(bx + 1.2, by);
      ctx.closePath();
      ctx.fill();
    }
  }

  /* --- neck ---------------------------------------------------------- */
  ctx.fillStyle = '#ad8658';
  ctx.beginPath();
  ctx.moveTo(14.0, -8.0);
  ctx.quadraticCurveTo(19.0, -7.2, 21.5, -4.6);
  ctx.lineTo(21.5, 4.6);
  ctx.quadraticCurveTo(19.0, 7.2, 14.0, 8.0);
  ctx.quadraticCurveTo(15.6, 0, 14.0, -8.0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5b3f26';
  ctx.lineWidth = 0.85;
  ctx.stroke();
  // neck armour bands
  ctx.strokeStyle = 'rgba(77, 52, 28, 0.6)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(15.2 + i * 2.1, -6.4 + i * 0.6);
    ctx.quadraticCurveTo(17.6 + i * 2.1, 0, 15.2 + i * 2.1, 6.4 - i * 0.6);
    ctx.stroke();
  }

  /* --- crown horns --------------------------------------------------- */
  // Drawn before the skull so the head overlaps their roots. They sweep
  // out past the cheeks and forward, leaving the face readable.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(1, side);
    const horn = ctx.createLinearGradient(19, 5, 43, 17);
    horn.addColorStop(0, '#8a6b46');
    horn.addColorStop(0.45, '#bfa67a');
    horn.addColorStop(0.8, '#e8d8b2');
    horn.addColorStop(1, '#cbb188');
    ctx.fillStyle = horn;
    ctx.beginPath();
    ctx.moveTo(20.2, 6.1);
    ctx.bezierCurveTo(24.4, 14.8, 33.0, 19.6, 43.0, 13.2);
    ctx.bezierCurveTo(34.6, 10.8, 27.4, 8.6, 22.8, 3.0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6a5336';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    // growth rings
    ctx.strokeStyle = 'rgba(104, 79, 47, 0.4)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 4; i++) {
      const t = 0.18 + i * 0.2;
      const bx = 23.0 + t * 17.0;
      const by = 6.8 + t * 7.0;
      ctx.beginPath();
      ctx.moveTo(bx - 1.2, by - 2.6);
      ctx.lineTo(bx + 1.0, by + 2.2);
      ctx.stroke();
    }
    // polished outer edge
    ctx.strokeStyle = 'rgba(255, 248, 223, 0.6)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(22.0, 9.0);
    ctx.quadraticCurveTo(32.0, 19.0, 42.4, 13.6);
    ctx.stroke();
    ctx.restore();
  }

  /* --- head ---------------------------------------------------------- */
  const headGrad = ctx.createLinearGradient(18, -10, 41, 10);
  headGrad.addColorStop(0, '#e2c692');
  headGrad.addColorStop(0.5, '#cba470');
  headGrad.addColorStop(1, '#9a7448');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(18.6, -8.6);
  ctx.bezierCurveTo(23.0, -10.8, 32.0, -9.2, 37.3, -4.4);
  ctx.bezierCurveTo(40.4, -1.4, 40.4, 1.4, 37.3, 4.4);
  ctx.bezierCurveTo(32.0, 9.2, 23.0, 10.8, 18.6, 8.6);
  ctx.bezierCurveTo(16.6, 3.2, 16.6, -3.2, 18.6, -8.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5b3e24';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // darker cranial plating
  ctx.fillStyle = 'rgba(139, 100, 58, 0.35)';
  ctx.beginPath();
  ctx.ellipse(23.6, 0, 5.2, 7.2, 0, 0, TAU);
  ctx.fill();

  // brow ridges and eyes
  for (const side of [-1, 1]) {
    ctx.fillStyle = 'rgba(105, 72, 40, 0.7)';
    ctx.beginPath();
    ctx.ellipse(28.0, side * 5.8, 5.0, 2.2, side * 0.18, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1b1009';
    ctx.beginPath();
    ctx.ellipse(29.2, side * 5.6, 2.3, 1.8, side * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffc45f';
    ctx.beginPath();
    ctx.ellipse(29.3, side * 5.6, 1.55, 1.2, side * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#24140a';
    ctx.beginPath();
    ctx.ellipse(29.5, side * 5.6, 0.5, 1.0, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 244, 194, 0.9)';
    ctx.beginPath();
    ctx.arc(29.8, side * 5.3, 0.27, 0, TAU);
    ctx.fill();
  }

  // muzzle, nostrils, jaw line
  ctx.fillStyle = 'rgba(233, 207, 164, 0.45)';
  ctx.beginPath();
  ctx.ellipse(35.0, 0, 3.4, 4.6, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3b2716';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(37.4, side * 1.5, 0.8, 0.5, side * 0.3, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#4b3019';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(33.4, 0);
  ctx.quadraticCurveTo(36.0, 0, 37.6, 0);
  ctx.stroke();
  // jaw
  ctx.strokeStyle = 'rgba(70, 45, 24, 0.75)';
  ctx.lineWidth = 0.9;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(19.0, side * 8.2);
    ctx.quadraticCurveTo(28.0, side * 7.2, 36.0, side * 3.0);
    ctx.stroke();
  }
  // teeth along the jaw
  ctx.fillStyle = '#ecdbb8';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const tx = 24.0 + i * 2.4;
      const jaw = side * (8.0 - i * 1.05);
      const h = 1.0 - i * 0.1;
      ctx.beginPath();
      ctx.moveTo(tx, jaw);
      ctx.lineTo(tx + 0.9, jaw);
      ctx.lineTo(tx + 0.45, jaw - side * h);
      ctx.closePath();
      ctx.fill();
    }
  }

  // central nose horn
  ctx.fillStyle = '#e0cba4';
  ctx.beginPath();
  ctx.moveTo(43.0, 0);
  ctx.lineTo(37.6, -1.9);
  ctx.lineTo(37.6, 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6f5636';
  ctx.lineWidth = 0.45;
  ctx.stroke();

  // small cheek spikes behind the jaw
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const bx = 20.6 + i * 1.9;
      const by = side * (8.4 + i * 0.3);
      ctx.fillStyle = i % 2 ? '#9b7649' : '#85623d';
      ctx.beginPath();
      ctx.moveTo(bx - 1.0, by);
      ctx.lineTo(bx - 2.6, by + side * 2.8);
      ctx.lineTo(bx + 0.8, by + side * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/* —— Tatooine · B1 battle droid —— */
function drawDroidBody(ctx, e, time) {
  const walk = Math.sin(time * 12 + (e.phase || 0)) * 1.2;
  const walk2 = Math.cos(time * 12 + (e.phase || 0)) * 0.7;

  // long thin legs, exposed pistons
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#5b4727';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-4, -3.6);
  ctx.lineTo(-10 + walk2, -8.2);
  ctx.lineTo(-6 + walk, -13);
  ctx.moveTo(-4, 3.6);
  ctx.lineTo(-10 - walk2, 8.2);
  ctx.lineTo(-6 - walk, 13);
  ctx.stroke();
  ctx.strokeStyle = '#8e7141';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-4, -3.6);
  ctx.lineTo(-10 + walk2, -8.2);
  ctx.moveTo(-4, 3.6);
  ctx.lineTo(-10 - walk2, 8.2);
  ctx.stroke();
  // feet
  ctx.fillStyle = '#4a3920';
  roundRect(ctx, -9 + walk, -14.2, 5.8, 2.2, 1);
  ctx.fill();
  roundRect(ctx, -9 - walk, 12, 5.8, 2.2, 1);
  ctx.fill();

  // backpack and antenna
  ctx.fillStyle = '#7f6538';
  roundRect(ctx, -11.4, -4.2, 4.2, 8.4, 1.5);
  ctx.fill();
  ctx.strokeStyle = '#3f321b';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.strokeStyle = '#b99a5f';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-9, -3.4);
  ctx.lineTo(-13, -8.5);
  ctx.stroke();
  ctx.fillStyle = '#ff6a4a';
  ctx.beginPath();
  ctx.arc(-13, -8.5, 0.9, 0, TAU);
  ctx.fill();

  // narrow ribbed torso
  const g = ctx.createLinearGradient(0, -6, 0, 6);
  g.addColorStop(0, '#ead49a');
  g.addColorStop(0.48, '#c6a365');
  g.addColorStop(1, '#8d6c3c');
  ctx.fillStyle = g;
  roundRect(ctx, -8, -5.2, 13, 10.4, 2.6);
  ctx.fill();
  ctx.strokeStyle = '#5e4928';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // chest ridges
  ctx.strokeStyle = 'rgba(91, 68, 33, 0.75)';
  ctx.lineWidth = 0.75;
  for (let i = -3; i <= 3; i += 1.5) {
    ctx.beginPath();
    ctx.moveTo(-6.8, i);
    ctx.lineTo(3.8, i);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 244, 204, 0.32)';
  roundRect(ctx, -6.8, -4.2, 4.5, 1.2, 0.6);
  ctx.fill();

  // long B1 head
  const hg = ctx.createLinearGradient(4, -4.2, 13, 4.2);
  hg.addColorStop(0, '#e5cb92');
  hg.addColorStop(0.55, '#c4a061');
  hg.addColorStop(1, '#8c6b39');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(4, -4.1);
  ctx.lineTo(12.2, -3.2);
  ctx.quadraticCurveTo(15.2, 0, 12.2, 3.2);
  ctx.lineTo(4, 4.1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5e4928';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // face plate
  ctx.fillStyle = '#8f7242';
  roundRect(ctx, 8.6, -2.4, 4.4, 4.8, 1.2);
  ctx.fill();
  // photo-receptors
  ctx.fillStyle = '#ff6146';
  ctx.shadowColor = 'rgba(255, 86, 58, 0.95)';
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.arc(11.2, -1.85, 1.05, 0, TAU);
  ctx.arc(11.2, 1.85, 1.05, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffe8c0';
  ctx.beginPath();
  ctx.arc(11.5, -1.85, 0.35, 0, TAU);
  ctx.arc(11.5, 1.85, 0.35, 0, TAU);
  ctx.fill();
  // head antenna
  ctx.strokeStyle = '#9e8049';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(6.2, -3.7);
  ctx.lineTo(3.6, -8.4);
  ctx.stroke();
  ctx.fillStyle = '#ffb15f';
  ctx.beginPath();
  ctx.arc(3.6, -8.4, 0.7, 0, TAU);
  ctx.fill();

  // E-5 blaster
  ctx.fillStyle = '#33291a';
  roundRect(ctx, 7.5, 2.2, 11.5, 1.35, 0.6);
  ctx.fill();
  ctx.fillStyle = '#7b6338';
  roundRect(ctx, 8, 1.4, 4.4, 2.6, 1);
  ctx.fill();
  ctx.strokeStyle = '#c6a66c';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(9, 2.1);
  ctx.lineTo(18.7, 2.1);
  ctx.stroke();
}

/* —— Tatooine · STAP scout —— */
function drawStapBody(ctx, e, time) {
  const flap = Math.sin(time * 13 + (e.phase || 0)) * 0.8;
  const sway = Math.sin(time * 9 + (e.phase || 0)) * 0.8;

  // repulsor wash
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const wash = ctx.createRadialGradient(-3, 0, 1, -3, 0, 15);
  wash.addColorStop(0, 'rgba(173, 255, 120, 0.28)');
  wash.addColorStop(1, 'rgba(140, 255, 90, 0)');
  ctx.fillStyle = wash;
  ctx.beginPath();
  ctx.ellipse(-3, 0, 15, 8, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  // side outrigger struts and pods
  ctx.strokeStyle = '#6f8178';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-1, -2.2);
  ctx.lineTo(-3, -7);
  ctx.lineTo(-8, -7.4);
  ctx.moveTo(-1, 2.2);
  ctx.lineTo(-3, 7);
  ctx.lineTo(-8, 7.4);
  ctx.stroke();
  for (const side of [-1, 1]) {
    const py = side * 7.4;
    const g = ctx.createLinearGradient(-10, py - 2, 1, py + 2);
    g.addColorStop(0, '#455650');
    g.addColorStop(0.5, '#94a79a');
    g.addColorStop(1, '#405048');
    ctx.fillStyle = g;
    roundRect(ctx, -10.5, py - 2.4, 9.5, 4.8, 2.2);
    ctx.fill();
    ctx.strokeStyle = '#2c3833';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // repulsor vent
    ctx.fillStyle = 'rgba(177, 255, 118, 0.9)';
    ctx.shadowColor = 'rgba(160, 255, 100, 0.9)';
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.ellipse(-10, py, 1.1, 1.8, 0, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // central STAP spine
  const g = ctx.createLinearGradient(-10, -2.2, 8, 2.2);
  g.addColorStop(0, '#3e4a45');
  g.addColorStop(0.45, '#8b9d91');
  g.addColorStop(1, '#53645c');
  ctx.fillStyle = g;
  roundRect(ctx, -11, -2.3, 18, 4.6, 2.2);
  ctx.fill();
  ctx.strokeStyle = '#2b3530';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // forward control vanes
  ctx.fillStyle = '#60736a';
  ctx.beginPath();
  ctx.moveTo(7, -2.2);
  ctx.lineTo(12.5, -4.8 + flap);
  ctx.lineTo(10.2, 0);
  ctx.lineTo(12.5, 4.8 - flap);
  ctx.lineTo(7, 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#33403a';
  ctx.stroke();

  // rider battle droid
  ctx.fillStyle = '#7b6338';
  roundRect(ctx, -3.5, -3.2, 7.2, 6.4, 2.2);
  ctx.fill();
  ctx.strokeStyle = '#49391e';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  // rider arms to handlebars
  ctx.strokeStyle = '#9d8048';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(1.8, -2.6);
  ctx.lineTo(6.2, -1.2);
  ctx.moveTo(1.8, 2.6);
  ctx.lineTo(6.2, 1.2);
  ctx.stroke();
  // rider head
  const hg = ctx.createLinearGradient(1, -3, 10, 3);
  hg.addColorStop(0, '#dfc58c');
  hg.addColorStop(1, '#a3834d');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(2.4, -2.8);
  ctx.lineTo(8.8, -2.1);
  ctx.quadraticCurveTo(10.6, 0, 8.8, 2.1);
  ctx.lineTo(2.4, 2.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#57441f';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.fillStyle = '#ff5c42';
  ctx.shadowColor = 'rgba(255, 80, 50, 0.9)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(8.1, -0.9, 0.75, 0, TAU);
  ctx.arc(8.1, 0.9, 0.75, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  // rider blaster
  ctx.fillStyle = '#2f2718';
  roundRect(ctx, 6, 2.7, 9.6, 1.2, 0.5);
  ctx.fill();
  // handlebars
  ctx.strokeStyle = '#2f3a34';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(6.4, -1.2);
  ctx.lineTo(6.4, -3.4);
  ctx.moveTo(6.4, 1.2);
  ctx.lineTo(6.4, 3.4);
  ctx.stroke();

  // engine exhausts
  ctx.fillStyle = 'rgba(190, 255, 135, 0.9)';
  ctx.shadowColor = 'rgba(160, 255, 100, 0.95)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.ellipse(-11.4, -1.4, 1.5, 0.9, 0, 0, TAU);
  ctx.ellipse(-11.4, 1.4, 1.5, 0.9, 0, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
}

/* —— Tatooine · B2 super battle droid —— */
function drawB2Body(ctx, e, time) {
  const walk = Math.sin(time * 9 + (e.phase || 0)) * 1.35;
  const walk2 = Math.cos(time * 9 + (e.phase || 0)) * 0.7;

  // heavy legs
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#4c2f21';
  ctx.lineWidth = 3.3;
  ctx.beginPath();
  ctx.moveTo(-4, -5.4);
  ctx.lineTo(-9 + walk2, -11);
  ctx.lineTo(-5 + walk, -16);
  ctx.moveTo(-4, 5.4);
  ctx.lineTo(-9 - walk2, 11);
  ctx.lineTo(-5 - walk, 16);
  ctx.stroke();
  ctx.strokeStyle = '#7c513a';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-4, -5.4);
  ctx.lineTo(-9 + walk2, -11);
  ctx.moveTo(-4, 5.4);
  ctx.lineTo(-9 - walk2, 11);
  ctx.stroke();
  // wide feet
  ctx.fillStyle = '#33231a';
  roundRect(ctx, -8 + walk, -17.5, 7.6, 3, 1.2);
  ctx.fill();
  roundRect(ctx, -8 - walk, 14.5, 7.6, 3, 1.2);
  ctx.fill();

  // broad armored torso
  const g = ctx.createLinearGradient(0, -11, 0, 11);
  g.addColorStop(0, '#c1896d');
  g.addColorStop(0.42, '#92563f');
  g.addColorStop(1, '#5a3225');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.quadraticCurveTo(-4, -11.5, 7, -9);
  ctx.quadraticCurveTo(11, -6, 10, 0);
  ctx.quadraticCurveTo(11, 6, 7, 9);
  ctx.quadraticCurveTo(-4, 11.5, -12, 8);
  ctx.quadraticCurveTo(-15, 0, -12, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3f241a';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  // chest plate and reactor slot
  ctx.fillStyle = '#ae7357';
  roundRect(ctx, -5, -5.2, 10.5, 10.4, 2.5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 32, 23, 0.7)';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.fillStyle = '#3c2118';
  roundRect(ctx, -1.5, -4.4, 4.6, 8.8, 1.8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 116, 74, 0.9)';
  ctx.shadowColor = 'rgba(255, 104, 60, 0.95)';
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.arc(0.8, 0, 1.4, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  // shoulder pauldrons
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#a36950';
    roundRect(ctx, -8, side * 9 - 2.4, 11, 4.8, 2);
    ctx.fill();
    ctx.strokeStyle = '#4b2b1f';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  // arm cannons
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#714a38';
    roundRect(ctx, 2, side * 8.4 - 2.2, 11.5, 4.4, 1.8);
    ctx.fill();
    ctx.strokeStyle = '#3b2319';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = '#33251d';
    roundRect(ctx, 10.5, side * 8.4 - 1.2, 8.4, 2.4, 1);
    ctx.fill();
    ctx.fillStyle = '#ff6a4a';
    ctx.shadowColor = 'rgba(255, 90, 60, 0.9)';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(19.4, side * 8.4, 0.9, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  // small angular head
  ctx.fillStyle = '#a26549';
  ctx.beginPath();
  ctx.moveTo(7, -3.8);
  ctx.lineTo(13.4, -2.6);
  ctx.lineTo(14.6, 0);
  ctx.lineTo(13.4, 2.6);
  ctx.lineTo(7, 3.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#48291d';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = '#ff6247';
  ctx.shadowColor = 'rgba(255, 78, 52, 0.95)';
  ctx.shadowBlur = 4;
  roundRect(ctx, 11.3, -1.4, 2.2, 2.8, 0.7);
  ctx.fill();
  ctx.shadowBlur = 0;
}

/* —— Tatooine · droid command gunship —— */
function drawDroidGunshipBody(ctx, e, time) {
  const pulse = 0.75 + Math.sin(time * 5 + (e.phase || 0)) * 0.25;

  // engine trails
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const side of [-1, 1]) {
    const tg = ctx.createLinearGradient(-24, side * 7, -42, side * 7);
    tg.addColorStop(0, 'rgba(255, 152, 74, 0.6)');
    tg.addColorStop(1, 'rgba(255, 120, 50, 0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-23, side * 7 - 2.2);
    ctx.lineTo(-42, side * 7);
    ctx.lineTo(-23, side * 7 + 2.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // wing pylons and missile pods
  ctx.fillStyle = '#6e5744';
  ctx.fillRect(-15, -20, 9, 34);
  ctx.strokeStyle = '#38291f';
  ctx.lineWidth = 1;
  ctx.strokeRect(-15, -20, 9, 34);
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#816750';
    roundRect(ctx, -9, side * 16 - 3.4, 17, 6.8, 2.4);
    ctx.fill();
    ctx.strokeStyle = '#3c2c21';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    // missile tubes
    ctx.fillStyle = '#2a1e17';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(2.5, side * 16 - 1.8 + i * 1.8, 0.75, 0, TAU);
      ctx.fill();
    }
  }

  // main crescent hull
  const g = ctx.createLinearGradient(0, -16, 0, 16);
  g.addColorStop(0, '#b49172');
  g.addColorStop(0.38, '#80634d');
  g.addColorStop(1, '#49362a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-24, -12);
  ctx.quadraticCurveTo(-12, -17, 10, -13);
  ctx.lineTo(23, -5);
  ctx.quadraticCurveTo(27, 0, 23, 5);
  ctx.lineTo(10, 13);
  ctx.quadraticCurveTo(-12, 17, -24, 12);
  ctx.quadraticCurveTo(-30, 0, -24, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f2219';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // armored dorsal plates
  ctx.fillStyle = 'rgba(211, 181, 145, 0.3)';
  roundRect(ctx, -19, -7, 15, 14, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(44, 30, 20, 0.62)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-18, -9);
  ctx.lineTo(-14, 9);
  ctx.moveTo(-8, -10);
  ctx.lineTo(-5, 10);
  ctx.stroke();

  // forward sensor array
  const hg = ctx.createLinearGradient(8, -8, 25, 8);
  hg.addColorStop(0, '#9a7b60');
  hg.addColorStop(1, '#5d4636');
  ctx.fillStyle = hg;
  roundRect(ctx, 7, -8, 16, 16, 5);
  ctx.fill();
  ctx.strokeStyle = '#34251b';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  // red command eye
  ctx.fillStyle = `rgba(255, 96, 58, ${pulse})`;
  ctx.shadowColor = 'rgba(255, 90, 45, 1)';
  ctx.shadowBlur = 12 * pulse;
  ctx.beginPath();
  ctx.ellipse(19, 0, 3.2, 4.8, 0, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffe4b2';
  ctx.beginPath();
  ctx.ellipse(19.8, 0, 1, 2.2, 0, 0, TAU);
  ctx.fill();

  // twin long-barrel cannons
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#33251c';
    roundRect(ctx, 21, side * 4.4 - 1.2, 16, 2.4, 1);
    ctx.fill();
    ctx.fillStyle = '#8d7056';
    roundRect(ctx, 20, side * 4.4 - 2, 5.8, 4, 1.4);
    ctx.fill();
  }

  // rear thrusters
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#3d2c21';
    roundRect(ctx, -26, side * 6 - 2.2, 5, 4.4, 1.6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 158, 82, 0.95)';
    ctx.shadowColor = 'rgba(255, 130, 50, 1)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(-26.6, side * 6, 1.2, 1.9, 0, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // command antenna
  ctx.strokeStyle = '#c5a37b';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-11, -24);
  ctx.stroke();
  ctx.fillStyle = '#ffb35f';
  ctx.shadowColor = 'rgba(255, 179, 95, 0.9)';
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.arc(-11, -24, 1.6, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
}

/* —— Hoth · ice scrabbler ————————————————————————————————
   A palm-sized snow lizard seen from above. Four splayed legs, a
   wedge-shaped head and a broad flattened tail make the silhouette
   read as a reptile at a glance — never an insect. */
function drawScrabblerBody(ctx, e, time) {
  const p = e.phase || 0;
  const stride = Math.sin(time * 18 + p);
  const strideB = Math.sin(time * 18 + p + Math.PI);
  const tailWave = Math.sin(time * 10.5 + p);
  const tailWaveB = Math.sin(time * 10.5 + p - 1.1);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* --- flattened paddle tail -------------------------------------- */
  const N = 14;
  const upper = [];
  const lower = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = -8.2 - 19.6 * t;
    const cy = tailWaveB * 3.0 * t * t + tailWave * 0.9 * t;
    const w = 3.5 * Math.pow(1 - t, 0.72) + 0.7;
    upper.push([x, cy - w]);
    lower.push([x, cy + w]);
  }
  const tailGrad = ctx.createLinearGradient(-8, 0, -28, 0);
  tailGrad.addColorStop(0, '#eaf8ff');
  tailGrad.addColorStop(0.55, '#c9e8f5');
  tailGrad.addColorStop(1, '#94c6dc');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(upper[0][0], upper[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(upper[i][0], upper[i][1]);
  for (let i = N; i >= 0; i--) ctx.lineTo(lower[i][0], lower[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(86, 139, 162, 0.7)';
  ctx.lineWidth = 0.65;
  ctx.stroke();

  // pale centre ridge and flat scale bands
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = -8.2 - 19.6 * t;
    const cy = tailWaveB * 3.0 * t * t + tailWave * 0.9 * t;
    if (i === 0) ctx.moveTo(x, cy);
    else ctx.lineTo(x, cy);
  }
  ctx.stroke();
  for (let i = 2; i < N; i += 2) {
    const t = i / N;
    const x = -8.2 - 19.6 * t;
    const cy = tailWaveB * 3.0 * t * t + tailWave * 0.9 * t;
    const w = (3.5 * Math.pow(1 - t, 0.72) + 0.7) * 0.86;
    ctx.strokeStyle = `rgba(96, 150, 174, ${0.26 + t * 0.2})`;
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(x + 0.8, cy - w);
    ctx.quadraticCurveTo(x - 0.7, cy, x + 0.8, cy + w);
    ctx.stroke();
  }

  /* --- four splayed lizard legs ----------------------------------- */
  const legs = [
    { hx: 4.4, hy: -3.6, kx: 7.0, ky: -7.2, fx: 9.2, fy: -10.5, s: stride, side: -1, front: true },
    { hx: 4.4, hy: 3.6, kx: 7.0, ky: 7.2, fx: 9.2, fy: 10.5, s: -stride, side: 1, front: true },
    { hx: -5.0, hy: -3.5, kx: -7.6, ky: -7.4, fx: -10.4, fy: -10.8, s: -strideB, side: -1, front: false },
    { hx: -5.0, hy: 3.5, kx: -7.6, ky: 7.4, fx: -10.4, fy: 10.8, s: strideB, side: 1, front: false },
  ];
  for (const leg of legs) {
    const swing = leg.s * 1.35;
    // upper limb
    ctx.strokeStyle = '#c5e5f2';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(leg.hx, leg.hy);
    ctx.lineTo(leg.kx + swing * 0.22, leg.ky);
    ctx.stroke();
    // knee
    ctx.fillStyle = '#dff3fb';
    ctx.beginPath();
    ctx.ellipse(leg.kx + swing * 0.22, leg.ky, 1.35, 1.15, 0, 0, TAU);
    ctx.fill();
    // lower limb
    ctx.strokeStyle = '#b6dbea';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(leg.kx + swing * 0.22, leg.ky);
    ctx.lineTo(leg.fx + swing * 0.6, leg.fy);
    ctx.stroke();
    // splayed toes with tiny claws
    const baseX = leg.fx + swing * 0.6;
    const baseY = leg.fy;
    const toeAng = Math.atan2(baseY - leg.ky, baseX - leg.kx);
    for (let toe = -1; toe <= 1; toe++) {
      const a = toeAng + toe * 0.34;
      ctx.strokeStyle = toe === 0 ? '#eaf9ff' : '#cfeaf6';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.lineTo(baseX + Math.cos(a) * 2.7, baseY + Math.sin(a) * 2.7);
      ctx.stroke();
      ctx.fillStyle = '#7fb5cb';
      ctx.beginPath();
      ctx.arc(baseX + Math.cos(a) * 2.9, baseY + Math.sin(a) * 2.9, 0.34, 0, TAU);
      ctx.fill();
    }
    // little shoulder scale
    ctx.fillStyle = 'rgba(154, 204, 222, 0.65)';
    ctx.beginPath();
    ctx.ellipse(leg.hx + 0.4, leg.hy, 1.45, 1.05, leg.side * 0.4, 0, TAU);
    ctx.fill();
  }

  /* --- scaled torso ------------------------------------------------ */
  const bodyGrad = ctx.createLinearGradient(-10, -5, 10, 5);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.42, '#e6f6fd');
  bodyGrad.addColorStop(0.78, '#c4e3f0');
  bodyGrad.addColorStop(1, '#a4cedf');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-10.6, 0);
  ctx.bezierCurveTo(-10.4, -3.2, -7.2, -5.1, -1.4, -5.2);
  ctx.bezierCurveTo(3.8, -5.3, 7.3, -4.4, 8.8, -2.2);
  ctx.lineTo(8.8, 2.2);
  ctx.bezierCurveTo(7.3, 4.4, 3.8, 5.3, -1.4, 5.2);
  ctx.bezierCurveTo(-7.2, 5.1, -10.4, 3.2, -10.6, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(91, 145, 166, 0.72)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  // overlapping scale rows, deliberately rounded and organic
  for (const side of [-1, 1]) {
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 5; i++) {
        const sx = -7.2 + i * 3.35 + r * 1.0;
        const sy = side * (4.25 - r * 1.25);
        ctx.fillStyle = r === 0 ? 'rgba(255, 255, 255, 0.72)' : 'rgba(185, 224, 238, 0.6)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 1.55, 1.02, side * 0.28, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(112, 166, 185, 0.32)';
        ctx.lineWidth = 0.35;
        ctx.stroke();
      }
    }
  }

  // pale dorsal ridge plates (flat scutes, not a shell)
  for (let i = 0; i < 6; i++) {
    const sx = -7.0 + i * 2.55;
    const size = 1.45 - i * 0.1;
    ctx.fillStyle = i % 2 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(210, 239, 249, 0.9)';
    ctx.beginPath();
    ctx.moveTo(sx - size, 0);
    ctx.lineTo(sx, -size * 0.72);
    ctx.lineTo(sx + size, 0);
    ctx.lineTo(sx, size * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(115, 169, 188, 0.4)';
    ctx.lineWidth = 0.3;
    ctx.stroke();
  }

  // frosty side fringe
  for (let i = 0; i < 12; i++) {
    const a = 0.65 + (i / 11) * (TAU - 1.3);
    const bx = Math.cos(a) * 8.7;
    const by = Math.sin(a) * 4.5;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(157, 205, 222, 0.6)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(bx * 0.95, by * 0.95);
    ctx.lineTo(bx + Math.cos(a) * 1.1, by + Math.sin(a) * 0.85);
    ctx.stroke();
  }

  /* --- wedge head with brow crests -------------------------------- */
  const headGrad = ctx.createLinearGradient(8, -5, 18, 5);
  headGrad.addColorStop(0, '#f7fdff');
  headGrad.addColorStop(0.55, '#dcf1f9');
  headGrad.addColorStop(1, '#b6dbe9');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(7.8, -3.7);
  ctx.quadraticCurveTo(11.6, -5.0, 14.6, -3.4);
  ctx.quadraticCurveTo(17.8, -2.0, 18.2, 0);
  ctx.quadraticCurveTo(17.8, 2.0, 14.6, 3.4);
  ctx.quadraticCurveTo(11.6, 5.0, 7.8, 3.7);
  ctx.quadraticCurveTo(7.1, 0, 7.8, -3.7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(84, 137, 158, 0.8)';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // swept-back ice crests
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#e8f8ff';
    ctx.beginPath();
    ctx.moveTo(10.3, side * 2.9);
    ctx.quadraticCurveTo(9.2, side * 5.1, 6.8, side * 5.5);
    ctx.quadraticCurveTo(8.2, side * 3.8, 8.8, side * 2.4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(111, 167, 187, 0.5)';
    ctx.lineWidth = 0.35;
    ctx.stroke();
  }

  // eyes, nostrils and jaw line
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#16323f';
    ctx.beginPath();
    ctx.ellipse(13.2, side * 2.1, 1.05, 0.86, side * 0.28, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(151, 235, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(13.45, side * 2.06, 0.38, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(80, 129, 146, 0.75)';
    ctx.beginPath();
    ctx.ellipse(17.0, side * 0.62, 0.32, 0.22, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(91, 143, 160, 0.8)';
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(14.4, 0);
  ctx.quadraticCurveTo(16.2, 0.5, 17.5, 0);
  ctx.stroke();
  // tiny frost fangs
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(15.2, side * 0.48);
    ctx.lineTo(16.1, side * 0.18);
    ctx.lineTo(15.2, side * 0.02);
    ctx.closePath();
    ctx.fill();
  }

  // breath frost catches the light when the lizard sprints
  const puff = 0.16 + (Math.sin(time * 9 + p) * 0.5 + 0.5) * 0.16;
  ctx.fillStyle = `rgba(238, 253, 255, ${puff})`;
  ctx.beginPath();
  ctx.ellipse(19.6, 0.4, 2.1, 1.0, 0, 0, TAU);
  ctx.fill();
}

/* —— Hoth · tauntaun ————————————————————————————————————
   A big bipedal snow lizard: barrel chest, long furry tail, small
   forearms, and a pair of thick ram horns curling around the skull. */
function drawTauntaunBody(ctx, e, time) {
  const p = e.phase || 0;
  const gait = Math.sin(time * 5.2 + p);
  const gaitB = Math.sin(time * 5.2 + p + Math.PI);
  const sway = Math.sin(time * 2.9 + p);
  const tailSway = Math.sin(time * 2.4 + p + 0.6);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* --- long shaggy tail ------------------------------------------- */
  const N = 16;
  const upper = [];
  const lower = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = -14.5 - 31 * t;
    const cy = tailSway * 7.8 * t * t + sway * 0.8 * t;
    const w = 5.2 * Math.pow(1 - t, 0.78) + 0.25;
    upper.push([x, cy - w]);
    lower.push([x, cy + w]);
  }
  const tailGrad = ctx.createLinearGradient(-14, -4, -46, 5);
  tailGrad.addColorStop(0, '#f8fdff');
  tailGrad.addColorStop(0.5, '#dcebf2');
  tailGrad.addColorStop(1, '#b4ceda');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(upper[0][0], upper[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(upper[i][0], upper[i][1]);
  for (let i = N; i >= 0; i--) ctx.lineTo(lower[i][0], lower[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 154, 168, 0.72)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // fur tufts along the tail and a warm under-shadow
  for (let i = 1; i < N; i += 2) {
    const t = i / N;
    const x = -14.5 - 31 * t;
    const cy = tailSway * 7.8 * t * t + sway * 0.8 * t;
    const w = 5.2 * Math.pow(1 - t, 0.78) + 0.25;
    for (const side of [-1, 1]) {
      ctx.strokeStyle = i % 4 === 1 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(150, 183, 196, 0.62)';
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(x, cy + side * w * 0.82);
      ctx.lineTo(x - 2.0 * (1 - t * 0.5), cy + side * (w + 1.35 * (1 - t * 0.5)));
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(137, 171, 185, 0.35)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = -14.5 - 31 * t;
    const cy = tailSway * 7.8 * t * t + sway * 0.8 * t + 1.1 * (1 - t);
    if (i === 0) ctx.moveTo(x, cy);
    else ctx.lineTo(x, cy);
  }
  ctx.stroke();

  /* --- two powerful hind legs ------------------------------------- */
  const legs = [
    { hx: -6.8, hy: -6.2, kx: -9.4, ky: -14.0, fx: -3.0, fy: -21.0, s: gait, side: -1 },
    { hx: -6.8, hy: 6.2, kx: -9.4, ky: 14.0, fx: -3.0, fy: 21.0, s: gaitB, side: 1 },
  ];
  for (const leg of legs) {
    const swing = leg.s * 1.5;
    // thigh
    ctx.strokeStyle = '#c6dde8';
    ctx.lineWidth = 8.2;
    ctx.beginPath();
    ctx.moveTo(leg.hx, leg.hy);
    ctx.lineTo(leg.kx + swing * 0.2, leg.ky);
    ctx.stroke();
    // shin
    ctx.strokeStyle = '#e5f2f8';
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(leg.kx + swing * 0.2, leg.ky);
    ctx.lineTo(leg.fx + swing * 0.55, leg.fy);
    ctx.stroke();
    // broad three-toed foot
    const baseX = leg.fx + swing * 0.55;
    const baseY = leg.fy;
    const toeAng = Math.atan2(baseY - leg.ky, baseX - leg.kx);
    ctx.fillStyle = '#f7fdff';
    ctx.beginPath();
    ctx.ellipse(baseX, baseY, 4.3, 3.0, toeAng, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 167, 182, 0.7)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
    for (let toe = -1; toe <= 1; toe++) {
      const a = toeAng + toe * 0.38;
      ctx.strokeStyle = toe === 0 ? '#d9edf5' : '#c4dfe9';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.lineTo(baseX + Math.cos(a) * 5.5, baseY + Math.sin(a) * 5.5);
      ctx.stroke();
      ctx.fillStyle = '#7f9eac';
      ctx.beginPath();
      ctx.arc(baseX + Math.cos(a) * 5.9, baseY + Math.sin(a) * 5.9, 0.52, 0, TAU);
      ctx.fill();
    }
    // shaggy thigh fringe
    for (let i = 0; i < 5; i++) {
      const t = 0.2 + i * 0.15;
      const x = leg.hx + (leg.kx - leg.hx) * t;
      const y = leg.hy + (leg.ky - leg.hy) * t;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(x, y + leg.side * 3.2);
      ctx.lineTo(x - 1.6, y + leg.side * 5.4);
      ctx.stroke();
    }
  }

  /* --- small tucked forearms -------------------------------------- */
  for (const side of [-1, 1]) {
    const swing = side === -1 ? -gait : gait;
    const hx = 7.2;
    const hy = side * 6.6;
    const ex = 12.0 + swing * 0.5;
    const ey = side * 10.4;
    const fx = 15.2 + swing * 0.9;
    const fy = side * 11.6;
    ctx.strokeStyle = '#d8eaf2';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(ex, ey);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    for (let claw = -1; claw <= 1; claw++) {
      ctx.strokeStyle = '#a9c9d8';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 2.4, fy + claw * 1.1);
      ctx.stroke();
    }
  }

  /* --- barrel body with shaggy coat ------------------------------- */
  const bodyGrad = ctx.createLinearGradient(-16, -12, 17, 12);
  bodyGrad.addColorStop(0, '#d6e8f1');
  bodyGrad.addColorStop(0.28, '#f8fdff');
  bodyGrad.addColorStop(0.64, '#e6f3f8');
  bodyGrad.addColorStop(1, '#b9d3df');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-16.5, 0);
  ctx.bezierCurveTo(-16.5, -7.0, -11.0, -11.0, -2.0, -11.6);
  ctx.bezierCurveTo(6.0, -12.2, 13.0, -10.2, 16.0, -6.4);
  ctx.bezierCurveTo(18.0, -3.8, 18.0, 3.8, 16.0, 6.4);
  ctx.bezierCurveTo(13.0, 10.2, 6.0, 12.2, -2.0, 11.6);
  ctx.bezierCurveTo(-11.0, 11.0, -16.5, 7.0, -16.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(119, 153, 168, 0.75)';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // shaggy coat fringe around the flanks and rump
  for (let i = 0; i < 26; i++) {
    const a = 0.42 + (i / 25) * (TAU - 0.84);
    const bx = Math.cos(a) * 14.7;
    const by = Math.sin(a) * 9.8;
    const len = 1.2 + ((i * 7) % 5) * 0.32;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(255, 255, 255, 0.9)' : i % 3 === 0 ? 'rgba(188, 216, 228, 0.75)' : 'rgba(147, 179, 194, 0.62)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(bx * 0.94, by * 0.94);
    ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
    ctx.stroke();
  }

  // broad shoulder hump and spine shading
  const hump = ctx.createRadialGradient(5.6, 0, 0.8, 5.6, 0, 9.6);
  hump.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
  hump.addColorStop(0.6, 'rgba(231, 244, 250, 0.4)');
  hump.addColorStop(1, 'rgba(183, 211, 224, 0)');
  ctx.fillStyle = hump;
  ctx.beginPath();
  ctx.ellipse(5.6, 0, 9.6, 8.0, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(143, 177, 192, 0.38)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-13.5, 0.6);
  ctx.quadraticCurveTo(-1.0, -1.8, 13.8, 0.2);
  ctx.stroke();

  /* --- Rebel saddle and field pack -------------------------------- */
  const saddle = ctx.createLinearGradient(-6, -8, 6, 8);
  saddle.addColorStop(0, '#7f6b52');
  saddle.addColorStop(0.55, '#5c4a37');
  saddle.addColorStop(1, '#3d3126');
  ctx.fillStyle = saddle;
  roundRect(ctx, -5.2, -7.4, 11.0, 14.8, 2.8);
  ctx.fill();
  ctx.strokeStyle = '#2c241b';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 187, 126, 0.45)';
  roundRect(ctx, -3.7, -6.1, 2.0, 12.2, 0.9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(43, 34, 25, 0.8)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-6.2, -8.2);
  ctx.quadraticCurveTo(-1.0, -11.0, 6.2, -8.2);
  ctx.moveTo(-6.2, 8.2);
  ctx.quadraticCurveTo(-1.0, 11.0, 6.2, 8.2);
  ctx.stroke();
  // bedroll behind the saddle
  ctx.fillStyle = '#8e7a5c';
  roundRect(ctx, -9.6, -4.6, 4.2, 9.2, 1.9);
  ctx.fill();
  ctx.strokeStyle = '#4a3c2b';
  ctx.lineWidth = 0.55;
  ctx.stroke();

  /* --- neck and ram-horned head ----------------------------------- */
  ctx.fillStyle = '#e7f4f9';
  ctx.beginPath();
  ctx.moveTo(11.0, -7.6);
  ctx.quadraticCurveTo(17.0, -7.8, 19.8, -4.2);
  ctx.lineTo(19.8, 4.2);
  ctx.quadraticCurveTo(17.0, 7.8, 11.0, 7.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(130, 164, 179, 0.65)';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  // mane
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const t = Math.floor(i / 2) / 5;
    const x = 10.5 + t * 8.2;
    const y = side * (7.0 + t * 0.6);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(180, 209, 222, 0.75)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2.0, y + side * 2.2);
    ctx.stroke();
  }

  const headGrad = ctx.createLinearGradient(17, -6, 29, 6);
  headGrad.addColorStop(0, '#fbfeff');
  headGrad.addColorStop(0.52, '#e9f5fa');
  headGrad.addColorStop(1, '#c3dde8');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(18.0, -5.4);
  ctx.quadraticCurveTo(23.0, -6.8, 26.5, -4.0);
  ctx.quadraticCurveTo(29.4, -1.8, 29.8, 0);
  ctx.quadraticCurveTo(29.4, 1.8, 26.5, 4.0);
  ctx.quadraticCurveTo(23.0, 6.8, 18.0, 5.4);
  ctx.quadraticCurveTo(17.0, 0, 18.0, -5.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(116, 151, 166, 0.8)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  // thick curved ram horns, built from a dark outline plus bone core
  for (const side of [-1, 1]) {
    const hornPts = [
      [19.2, side * 4.2],
      [23.2, side * 8.2],
      [25.0, side * 13.0],
      [22.2, side * 16.2],
      [17.0, side * 15.0],
      [14.6, side * 11.4],
    ];
    const strokeHorn = (width, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(hornPts[0][0], hornPts[0][1]);
      ctx.bezierCurveTo(hornPts[1][0], hornPts[1][1], hornPts[2][0], hornPts[2][1], hornPts[3][0], hornPts[3][1]);
      ctx.bezierCurveTo(hornPts[4][0], hornPts[4][1], hornPts[5][0], hornPts[5][1], hornPts[5][0] - 0.8, hornPts[5][1] - side * 1.4);
      ctx.stroke();
    };
    strokeHorn(5.4, '#7e715f');
    strokeHorn(4.2, '#cdbd9f');
    strokeHorn(2.1, '#eadfc7');
    // horn growth rings
    for (let i = 1; i <= 4; i++) {
      const t = i / 5.2;
      const hx = 19.2 + 6.4 * t;
      const hy = side * (4.2 + 10.6 * t);
      ctx.strokeStyle = 'rgba(104, 90, 70, 0.55)';
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(hx - 1.0, hy - side * 1.8);
      ctx.lineTo(hx + 1.0, hy + side * 1.8);
      ctx.stroke();
    }
  }

  // ears, eyes, muzzle
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#d3e6ee';
    ctx.beginPath();
    ctx.ellipse(19.2, side * 5.5, 2.0, 1.25, side * 0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#35525f';
    ctx.beginPath();
    ctx.ellipse(23.2, side * 3.0, 1.35, 1.05, side * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 216, 154, 0.95)';
    ctx.beginPath();
    ctx.arc(23.45, side * 2.98, 0.48, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#6f7f83';
  ctx.beginPath();
  ctx.ellipse(29.4, 0, 1.25, 0.9, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(83, 118, 130, 0.8)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(25.8, 0);
  ctx.quadraticCurveTo(27.6, 0.6, 29.1, 0);
  ctx.stroke();
  // cheek fur tufts
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(176, 207, 220, 0.75)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(21.0 + i * 1.5, side * 5.2);
      ctx.lineTo(20.0 + i * 1.5, side * 7.0);
      ctx.stroke();
    }
  }
}

/* —— Hoth · wampa ————————————————————————————————————————
   The wave-25 horror: a broad-shouldered yeti with a shaggy white
   pelt, huge clawed hands, and thick horns sweeping from its skull. */
function drawWampaBody(ctx, e, time) {
  const p = e.phase || 0;
  const breathe = Math.sin(time * 1.9 + p);
  const stride = Math.sin(time * 3.2 + p);
  const strideB = Math.sin(time * 3.2 + p + Math.PI);
  const armSway = Math.sin(time * 2.2 + p + 0.7);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* --- two heavy feet behind the body ----------------------------- */
  const legs = [
    { hx: -15.0, hy: -8.6, kx: -21.0, ky: -15.0, fx: -18.0, fy: -23.0, s: stride, side: -1 },
    { hx: -15.0, hy: 8.6, kx: -21.0, ky: 15.0, fx: -18.0, fy: 23.0, s: strideB, side: 1 },
  ];
  for (const leg of legs) {
    const swing = leg.s * 1.8;
    ctx.strokeStyle = '#b6ccd8';
    ctx.lineWidth = 13.5;
    ctx.beginPath();
    ctx.moveTo(leg.hx, leg.hy);
    ctx.lineTo(leg.kx + swing * 0.2, leg.ky);
    ctx.stroke();
    ctx.strokeStyle = '#e4f1f7';
    ctx.lineWidth = 9.0;
    ctx.beginPath();
    ctx.moveTo(leg.kx + swing * 0.2, leg.ky);
    ctx.lineTo(leg.fx + swing * 0.55, leg.fy);
    ctx.stroke();
    // broad splayed foot
    const baseX = leg.fx + swing * 0.55;
    const baseY = leg.fy;
    ctx.fillStyle = '#eff9fd';
    ctx.beginPath();
    ctx.ellipse(baseX, baseY, 7.8, 5.6, Math.atan2(baseY - leg.ky, baseX - leg.kx), 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(117, 151, 166, 0.65)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // four long black claws
    const toeAng = Math.atan2(baseY - leg.ky, baseX - leg.kx);
    for (let claw = -1.5; claw <= 1.5; claw++) {
      const a = toeAng + claw * 0.28;
      const tx = baseX + Math.cos(a) * 9.6;
      const ty = baseY + Math.sin(a) * 9.6;
      ctx.fillStyle = '#26343c';
      ctx.beginPath();
      ctx.moveTo(baseX + Math.cos(a - 0.14) * 4.0, baseY + Math.sin(a - 0.14) * 4.0);
      ctx.quadraticCurveTo(baseX + Math.cos(a) * 7.6, baseY + Math.sin(a) * 7.6 - 1.0, tx, ty);
      ctx.quadraticCurveTo(baseX + Math.cos(a + 0.1) * 6.2, baseY + Math.sin(a + 0.1) * 6.2, baseX + Math.cos(a + 0.16) * 4.0, baseY + Math.sin(a + 0.16) * 4.0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(191, 224, 237, 0.45)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    // shaggy ankle cuff
    for (let i = 0; i < 6; i++) {
      const t = 0.45 + i * 0.08;
      const x = leg.hx + (leg.fx - leg.hx) * t;
      const y = leg.hy + (leg.fy - leg.hy) * t;
      ctx.strokeStyle = i % 2 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(177, 207, 221, 0.7)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(x, y + leg.side * 4.0);
      ctx.lineTo(x - 2.2, y + leg.side * 7.2);
      ctx.stroke();
    }
  }

  /* --- giant shaggy torso ----------------------------------------- */
  const bodyGrad = ctx.createLinearGradient(-26, -20, 24, 20);
  bodyGrad.addColorStop(0, '#a9c5d3');
  bodyGrad.addColorStop(0.28, '#f1fafd');
  bodyGrad.addColorStop(0.62, '#d9eaf2');
  bodyGrad.addColorStop(1, '#8fb2c4');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-28.0, 0);
  ctx.bezierCurveTo(-28.0, -7.5, -24.0, -13.5, -17.0, -16.5);
  ctx.bezierCurveTo(-11.0, -19.5, -5.0, -25.5, 6.0, -26.0);
  ctx.bezierCurveTo(18.0, -26.5, 25.5, -21.5, 28.0, -14.0);
  ctx.bezierCurveTo(29.5, -7.5, 29.5, 7.5, 28.0, 14.0);
  ctx.bezierCurveTo(25.5, 21.5, 18.0, 26.5, 6.0, 26.0);
  ctx.bezierCurveTo(-5.0, 25.5, -11.0, 19.5, -17.0, 16.5);
  ctx.bezierCurveTo(-24.0, 13.5, -28.0, 7.5, -28.0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(104, 139, 155, 0.75)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // layered shoulder and flank fur breaks up the round silhouette
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const x = -24.0 + t * 48.0;
    const spread = Math.sin(t * Math.PI) * 0.92;
    for (const side of [-1, 1]) {
      const y = side * (15.5 + spread * 8.0);
      const len = 1.8 + ((i * 5) % 4) * 0.55;
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(255, 255, 255, 0.9)' : i % 3 === 0 ? 'rgba(190, 217, 230, 0.8)' : 'rgba(132, 167, 183, 0.65)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 1.0, y + side * len);
      ctx.stroke();
    }
  }
  // dark crease between the shoulder blades
  ctx.strokeStyle = 'rgba(120, 153, 169, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-15.0, 0);
  ctx.quadraticCurveTo(0.0, -1.2, 17.0, 0);
  ctx.stroke();

  // shaggy pelt fringe, long around the shoulders and hips
  for (let i = 0; i < 42; i++) {
    const a = 0.24 + (i / 41) * (TAU - 0.48);
    const bx = Math.cos(a) * 23.8;
    const by = Math.sin(a) * 20.4;
    const len = 1.4 + ((i * 11) % 7) * 0.4;
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(255, 255, 255, 0.95)' : i % 3 === 0 ? 'rgba(199, 224, 235, 0.85)' : 'rgba(143, 176, 192, 0.7)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(bx * 0.95, by * 0.95);
    ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
    ctx.stroke();
  }

  // broad shoulder mass and frosty spine
  const shoulder = ctx.createRadialGradient(6.0, -2.0, 1.0, 6.0, 0, 18.0);
  shoulder.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  shoulder.addColorStop(0.55, 'rgba(231, 244, 250, 0.48)');
  shoulder.addColorStop(1, 'rgba(181, 211, 225, 0)');
  ctx.fillStyle = shoulder;
  ctx.beginPath();
  ctx.ellipse(6.0, 0, 18.0, 15.0, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(135, 169, 184, 0.45)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-21.0, breathe * 0.6);
  ctx.quadraticCurveTo(-2.0, -2.4 + breathe * 0.4, 23.0, 0.2);
  ctx.stroke();
  // dark chest shadow beneath the mane
  const chest = ctx.createRadialGradient(16.0, 0, 1.0, 16.0, 0, 13.0);
  chest.addColorStop(0, 'rgba(123, 158, 175, 0.32)');
  chest.addColorStop(1, 'rgba(123, 158, 175, 0)');
  ctx.fillStyle = chest;
  ctx.beginPath();
  ctx.ellipse(16.0, 0, 13.0, 11.0, 0, 0, TAU);
  ctx.fill();

  /* --- massive arms with hooked claws ----------------------------- */
  for (const side of [-1, 1]) {
    const lift = side === -1 ? armSway : -armSway;
    const shoulderX = 3.0;
    const shoulderY = side * 18.5;
    const elbowX = 21.0 + lift * 0.7;
    const elbowY = side * 29.0;
    const wristX = 37.0 + lift * 1.0;
    const wristY = side * 30.0;
    // dark rim and drop shadow separate the limb from the shaggy torso
    ctx.save();
    ctx.shadowColor = 'rgba(38, 67, 82, 0.55)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    ctx.strokeStyle = '#4f7488';
    ctx.lineWidth = 20.0;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();
    ctx.strokeStyle = '#4f7488';
    ctx.lineWidth = 15.4;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(wristX, wristY);
    ctx.stroke();
    ctx.restore();
    // upper arm
    ctx.strokeStyle = '#9dbfce';
    ctx.lineWidth = 16.0;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(233, 247, 252, 0.72)';
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(shoulderX + 1.0, shoulderY - side * 4.0);
    ctx.lineTo(elbowX + 1.0, elbowY - side * 4.0);
    ctx.stroke();
    // forearm
    ctx.strokeStyle = '#c6e0ea';
    ctx.lineWidth = 11.8;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(wristX, wristY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(244, 252, 255, 0.78)';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(elbowX + 1.0, elbowY - side * 3.0);
    ctx.lineTo(wristX + 1.0, wristY - side * 3.0);
    ctx.stroke();
    // thick shoulder tufts
    for (let i = 0; i < 7; i++) {
      const a = side * (0.25 + i * 0.14);
      const bx = shoulderX + Math.cos(a) * 12.0;
      const by = shoulderY + Math.sin(a) * 9.0;
      ctx.strokeStyle = i % 2 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(158, 191, 206, 0.72)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a) * 4.0, by + Math.sin(a) * 5.2);
      ctx.stroke();
    }
    // shaggy arm fringe
    for (let i = 0; i < 8; i++) {
      const t = 0.1 + i * 0.11;
      const x = shoulderX + (wristX - shoulderX) * t;
      const y = shoulderY + (wristY - shoulderY) * t;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(148, 184, 200, 0.75)';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(x, y + side * 6.2);
      ctx.lineTo(x - 3.0, y + side * 10.4);
      ctx.stroke();
    }
    // palm
    ctx.fillStyle = '#f4fbfe';
    ctx.beginPath();
    ctx.ellipse(wristX, wristY, 8.6, 5.8, side * 0.25, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(105, 143, 160, 0.72)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
    // four long curved claws
    const handAng = side * 0.38;
    for (let claw = -1.5; claw <= 1.5; claw++) {
      const a = handAng + claw * 0.24;
      const bx = wristX + Math.cos(a) * 5.4;
      const by = wristY + Math.sin(a) * 5.4;
      const tx = wristX + Math.cos(a) * 16.5;
      const ty = wristY + Math.sin(a) * 16.5;
      ctx.fillStyle = '#202d35';
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(a - 0.18) * 1.9, by + Math.sin(a - 0.18) * 1.9);
      ctx.quadraticCurveTo(wristX + Math.cos(a) * 11.6, wristY + Math.sin(a) * 11.6, tx, ty);
      ctx.quadraticCurveTo(wristX + Math.cos(a + 0.18) * 9.2, wristY + Math.sin(a + 0.18) * 9.2, bx + Math.cos(a + 0.18) * 1.9, by + Math.sin(a + 0.18) * 1.9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(210, 237, 248, 0.5)';
      ctx.lineWidth = 0.55;
      ctx.stroke();
    }
  }

  /* --- skull, face and huge curved horns -------------------------- */
  // thick neck ruff
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1;
    const t = Math.floor(i / 2) / 7;
    const x = 18.0 + t * 7.0;
    const y = side * (13.0 + t * 1.0);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.95)' : 'rgba(183, 213, 226, 0.8)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3.0, y + side * 3.2);
    ctx.stroke();
  }

  const headGrad = ctx.createLinearGradient(20, -12, 39, 12);
  headGrad.addColorStop(0, '#fdfeff');
  headGrad.addColorStop(0.5, '#edf7fb');
  headGrad.addColorStop(1, '#bfd8e4');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(19.0, -12.5);
  ctx.quadraticCurveTo(29.0, -15.2, 36.0, -9.6);
  ctx.quadraticCurveTo(42.2, -5.2, 43.0, 0);
  ctx.quadraticCurveTo(42.2, 5.2, 36.0, 9.6);
  ctx.quadraticCurveTo(29.0, 15.2, 19.0, 12.5);
  ctx.quadraticCurveTo(16.6, 0, 19.0, -12.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(105, 141, 157, 0.8)';
  ctx.lineWidth = 0.95;
  ctx.stroke();

  // thick horns on the sides of the skull
  for (const side of [-1, 1]) {
    const hornPath = (w, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(25.0, side * 8.5);
      ctx.bezierCurveTo(34.0, side * 10.5, 40.5, side * 14.5, 41.5, side * 20.0);
      ctx.bezierCurveTo(42.0, side * 24.5, 36.0, side * 25.5, 31.5, side * 22.0);
      ctx.stroke();
    };
    hornPath(7.8, '#6f6557');
    hornPath(6.2, '#b8a98e');
    hornPath(3.2, '#e9ddc5');
    // horn ridges
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      const hx = 25.0 + 13.0 * t;
      const hy = side * (8.5 + 12.5 * t);
      ctx.strokeStyle = 'rgba(93, 81, 64, 0.5)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(hx - 1.2, hy - side * 2.2);
      ctx.lineTo(hx + 1.4, hy + side * 2.2);
      ctx.stroke();
    }
    // warm inner-ear / horn root
    ctx.fillStyle = 'rgba(168, 144, 112, 0.55)';
    ctx.beginPath();
    ctx.ellipse(25.6, side * 9.4, 2.2, 1.6, side * 0.4, 0, TAU);
    ctx.fill();
  }

  // brow ridges, eyes and snarling muzzle
  for (const side of [-1, 1]) {
    ctx.fillStyle = 'rgba(176, 205, 218, 0.85)';
    ctx.beginPath();
    ctx.ellipse(30.0, side * 6.8, 4.1, 2.2, side * 0.25, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#16232b';
    ctx.beginPath();
    ctx.ellipse(33.2, side * 5.3, 1.9, 1.45, side * 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 184, 92, 0.95)';
    ctx.beginPath();
    ctx.arc(33.5, side * 5.3, 0.65, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(33.75, side * 5.15, 0.22, 0, TAU);
    ctx.fill();
  }
  // muzzle
  ctx.fillStyle = '#d7e9f1';
  ctx.beginPath();
  ctx.ellipse(39.0, 0, 6.2, 5.0, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(103, 137, 152, 0.75)';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.fillStyle = '#3f5058';
  ctx.beginPath();
  ctx.ellipse(41.6, 0, 1.9, 1.4, 0, 0, TAU);
  ctx.fill();
  // snarl and fangs
  ctx.strokeStyle = 'rgba(76, 105, 118, 0.9)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(35.8, 0);
  ctx.quadraticCurveTo(38.6, 1.5, 41.2, 0.2);
  ctx.stroke();
  ctx.fillStyle = '#f8f4e9';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const fx = 36.4 + i * 1.45;
      const fy = side * (1.0 + i * 0.18);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 0.9, fy + side * 1.45);
      ctx.lineTo(fx + 1.55, fy);
      ctx.closePath();
      ctx.fill();
    }
  }
  // frost breath
  const breath = 0.14 + (Math.sin(time * 2.6 + p) * 0.5 + 0.5) * 0.12;
  ctx.fillStyle = `rgba(231, 250, 255, ${breath})`;
  ctx.beginPath();
  ctx.ellipse(45.0, -1.4, 4.4, 2.2, -0.2, 0, TAU);
  ctx.ellipse(49.2, -3.0, 3.2, 1.7, -0.3, 0, TAU);
  ctx.fill();

  // snow crusted into the shoulder fur
  for (let i = 0; i < 12; i++) {
    const a = i * 1.9;
    const d = 9 + (i % 5) * 3.2;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.45 + (i % 3) * 0.15})`;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d + 4, Math.sin(a) * d * 0.75, 0.55 + (i % 3) * 0.25, 0, TAU);
    ctx.fill();
  }
}

/* —— Hoth · snowtrooper —— */
function drawSnowtrooperBody(ctx, e, time) {
  const walk = Math.sin(time * 10 + (e.phase || 0)) * 1.2;

  // legs
  ctx.strokeStyle = '#8fa7b3';
  ctx.lineWidth = 2.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -4.6);
  ctx.lineTo(-8 + walk, -9.5);
  ctx.lineTo(-4 + walk, -13);
  ctx.moveTo(-3, 4.6);
  ctx.lineTo(-8 - walk, 9.5);
  ctx.lineTo(-4 - walk, 13);
  ctx.stroke();
  // snow boots
  ctx.fillStyle = '#e7f1f4';
  roundRect(ctx, -7 + walk, -15, 6.4, 3, 1.2);
  ctx.fill();
  roundRect(ctx, -7 - walk, 12, 6.4, 3, 1.2);
  ctx.fill();

  // cold-weather kama / skirt flaps
  ctx.fillStyle = '#d3e2e7';
  ctx.beginPath();
  ctx.moveTo(-7, -5);
  ctx.lineTo(-14, -8.5);
  ctx.lineTo(-11.5, -1.5);
  ctx.lineTo(-14, 5.5);
  ctx.lineTo(-7, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7f98a5';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(104, 132, 146, 0.65)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-12.6, -6.5);
  ctx.lineTo(-10.5, -2);
  ctx.moveTo(-12.4, 3.8);
  ctx.lineTo(-10.2, 1.2);
  ctx.stroke();

  // torso
  const g = ctx.createLinearGradient(0, -8, 0, 8);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.48, '#d6e5ea');
  g.addColorStop(1, '#96b0bb');
  ctx.fillStyle = g;
  roundRect(ctx, -8, -6.8, 14, 13.6, 3.8);
  ctx.fill();
  ctx.strokeStyle = '#68828f';
  ctx.lineWidth = 1;
  ctx.stroke();
  // chest plate
  ctx.fillStyle = '#eef6f8';
  roundRect(ctx, -5, -4.8, 8.6, 9.6, 2.2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(83, 110, 122, 0.65)';
  ctx.lineWidth = 0.65;
  ctx.stroke();
  // belt
  ctx.fillStyle = '#607985';
  ctx.fillRect(-6.4, -1.4, 10.2, 2.8);
  ctx.fillStyle = '#d7e6eb';
  ctx.fillRect(-3.4, -1.4, 2.2, 2.8);

  // insulated backpack + antenna
  ctx.fillStyle = '#6e8996';
  roundRect(ctx, -12, -5.6, 5, 11.2, 1.8);
  ctx.fill();
  ctx.strokeStyle = '#415965';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.fillStyle = 'rgba(170, 226, 246, 0.8)';
  ctx.fillRect(-11.1, -4.2, 1.5, 8.4);
  ctx.strokeStyle = '#b7cdd6';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-10.5, -5.5);
  ctx.lineTo(-14.5, -11);
  ctx.stroke();

  // hood and helmet
  ctx.fillStyle = '#c6d9e0';
  ctx.beginPath();
  ctx.ellipse(5.8, 0, 7.4, 6.8, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#6f8995';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  const hg = ctx.createLinearGradient(4, -5, 14, 5);
  hg.addColorStop(0, '#ffffff');
  hg.addColorStop(0.55, '#dceaf0');
  hg.addColorStop(1, '#a5bcc6');
  ctx.fillStyle = hg;
  roundRect(ctx, 5, -4.6, 9.2, 9.2, 3.8);
  ctx.fill();
  ctx.strokeStyle = '#637f8c';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // frost goggles / face slit
  ctx.fillStyle = '#22343d';
  roundRect(ctx, 8.1, -3.5, 4.9, 7, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(158, 226, 248, 0.8)';
  roundRect(ctx, 8.8, -2.6, 3.6, 1.1, 0.5);
  ctx.fill();
  // respirator
  ctx.fillStyle = '#7f98a4';
  roundRect(ctx, 9.5, -0.7, 3.2, 2.8, 1.2);
  ctx.fill();
  // helmet trim
  ctx.strokeStyle = '#9fb8c2';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(5.8, -1);
  ctx.lineTo(13.4, -1);
  ctx.stroke();

  // blaster rifle
  ctx.fillStyle = '#39474e';
  roundRect(ctx, 7, 2.8, 13.5, 1.5, 0.6);
  ctx.fill();
  ctx.fillStyle = '#d3e2e7';
  roundRect(ctx, 8, 1.8, 4.8, 3.4, 1.2);
  ctx.fill();
  ctx.strokeStyle = '#92adb8';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(9, 2.7);
  ctx.lineTo(19.8, 2.7);
  ctx.stroke();
}

/* —— Hoth · probe droid —— */
function drawProbeBody(ctx, e, time) {
  const wobble = Math.sin(time * 6 + (e.phase || 0)) * 0.7;

  // dangling manipulators
  ctx.strokeStyle = '#3d4b52';
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    const sway = Math.sin(time * 4.5 + i * 1.7 + (e.phase || 0)) * 1.8;
    ctx.beginPath();
    ctx.moveTo(-2 + i * 2, 3.5);
    ctx.quadraticCurveTo(-5 + i * 3 + sway, 9, -8 + i * 4 + sway, 13);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2 + i * 2, -3.5);
    ctx.quadraticCurveTo(-5 + i * 3 - sway, -9, -8 + i * 4 - sway, -13);
    ctx.stroke();
  }
  // repulsor ring
  ctx.strokeStyle = 'rgba(147, 220, 241, 0.5)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(-3, 0, 5.6, 3, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = 'rgba(150, 225, 245, 0.6)';
  ctx.beginPath();
  ctx.ellipse(-4, 0, 2.8, 1.4, 0, 0, TAU);
  ctx.fill();

  // main shell
  const g = ctx.createRadialGradient(-2, -3 + wobble, 1, 0, 0, 9);
  g.addColorStop(0, '#d3e3e8');
  g.addColorStop(0.42, '#7b96a2');
  g.addColorStop(1, '#25353d');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, wobble * 0.25, 8.6, 7.6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#17252c';
  ctx.lineWidth = 0.95;
  ctx.stroke();
  // panel seams and dome
  ctx.strokeStyle = 'rgba(214, 240, 247, 0.28)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 5.8, 4.8, 0, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-1, 0, 8.1, -1.2, 1.2);
  ctx.stroke();
  // eye cluster
  ctx.fillStyle = '#0b1419';
  ctx.beginPath();
  ctx.ellipse(4.9, -0.5, 3.6, 3, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ff5b3f';
  ctx.shadowColor = 'rgba(255, 80, 50, 1)';
  ctx.shadowBlur = 7;
  ctx.beginPath();
  ctx.arc(6, -0.5, 1.55, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffe2b0';
  ctx.beginPath();
  ctx.arc(6.4, -0.5, 0.55, 0, TAU);
  ctx.fill();
  // smaller sensor lens
  ctx.fillStyle = '#8be0ff';
  ctx.shadowColor = 'rgba(120, 220, 255, 0.85)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(2.6, -3.4, 0.8, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  // side vents
  ctx.fillStyle = 'rgba(28, 44, 52, 0.9)';
  roundRect(ctx, -4.8, 4.7, 4.6, 1.7, 0.8);
  ctx.fill();
  // antennae
  ctx.strokeStyle = '#91a9b3';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-3, -6.5);
  ctx.lineTo(-6.5, -12);
  ctx.moveTo(-0.5, -7.4);
  ctx.lineTo(-0.5, -13.2);
  ctx.stroke();
  ctx.fillStyle = '#9fe6ff';
  ctx.shadowColor = 'rgba(140, 225, 255, 0.85)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(-6.5, -12, 0.9, 0, TAU);
  ctx.arc(-0.5, -13.2, 0.9, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
}

/* —— Hoth · AT-ST —— */
function drawAtstBody(ctx, e, time) {
  const walk = Math.sin(time * 7 + (e.phase || 0)) * 2.6;

  // mechanical legs
  ctx.strokeStyle = '#39474c';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-4, side * 3.6);
    ctx.lineTo(-11 + walk * 0.55, side * 10);
    ctx.lineTo(-4 + walk, side * 15.5);
    ctx.stroke();
    ctx.fillStyle = '#778b92';
    ctx.beginPath();
    ctx.arc(-11 + walk * 0.55, side * 10, 2.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#54666c';
    roundRect(ctx, -8 + walk, side * 15.5 - 1.7, 8, 3.4, 1.3);
    ctx.fill();
    ctx.strokeStyle = '#2f3b3f';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.strokeStyle = '#39474c';
    ctx.lineWidth = 2.8;
  }
  // hip block
  ctx.fillStyle = '#56686e';
  roundRect(ctx, -10, -5.2, 9, 10.4, 3);
  ctx.fill();

  // armored hull
  const g = ctx.createLinearGradient(0, -9.5, 0, 9.5);
  g.addColorStop(0, '#c3d1d5');
  g.addColorStop(0.5, '#8c9fa5');
  g.addColorStop(1, '#53656b');
  ctx.fillStyle = g;
  roundRect(ctx, -8.5, -8.5, 17.5, 17, 4.8);
  ctx.fill();
  ctx.strokeStyle = '#2f3c41';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // armor panels
  ctx.fillStyle = 'rgba(255, 255, 255, 0.17)';
  roundRect(ctx, -6.4, -6.9, 11.5, 4.2, 1.5);
  ctx.fill();
  roundRect(ctx, -6.4, 2.7, 11.5, 4.2, 1.5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(55, 74, 80, 0.55)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-6, -2.4);
  ctx.lineTo(6, -2.4);
  ctx.stroke();
  // side rocket pod
  ctx.fillStyle = '#3d4b50';
  roundRect(ctx, 1, -11.8, 4.6, 4.8, 1.3);
  ctx.fill();
  ctx.fillStyle = '#ffb05e';
  ctx.beginPath();
  ctx.arc(3.3, -9.4, 0.8, 0, TAU);
  ctx.fill();

  // head
  const hg = ctx.createLinearGradient(0, -6, 13, 6);
  hg.addColorStop(0, '#c2d0d4');
  hg.addColorStop(1, '#667a80');
  ctx.fillStyle = hg;
  roundRect(ctx, 7, -6.2, 10.5, 12.4, 3.2);
  ctx.fill();
  ctx.strokeStyle = '#2e3b3f';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  // twin visor slits
  ctx.fillStyle = '#ff8a4a';
  ctx.shadowColor = 'rgba(255, 124, 60, 0.95)';
  ctx.shadowBlur = 6;
  roundRect(ctx, 11.6, -4.1, 4.9, 2.4, 0.9);
  ctx.fill();
  roundRect(ctx, 11.6, 1.7, 4.9, 2.4, 0.9);
  ctx.fill();
  ctx.shadowBlur = 0;
  // chin blaster and side gun
  ctx.fillStyle = '#303c40';
  roundRect(ctx, 15, -1.3, 9, 1.8, 0.8);
  ctx.fill();
  ctx.fillStyle = '#4a5a5f';
  roundRect(ctx, 14.4, 3.2, 7.2, 2.2, 0.9);
  ctx.fill();
  // top hatch / snow cap
  ctx.fillStyle = '#6d8188';
  roundRect(ctx, -3.2, -10.2, 7.4, 2.6, 1.2);
  ctx.fill();
  ctx.fillStyle = 'rgba(245, 252, 255, 0.8)';
  roundRect(ctx, -5.8, -10.8, 6.4, 1.3, 0.6);
  ctx.fill();
  // snow weathering
  ctx.fillStyle = 'rgba(240, 250, 255, 0.5)';
  ctx.beginPath();
  ctx.ellipse(-3.6, 6.8, 4.2, 1.2, -0.16, 0, TAU);
  ctx.fill();
}

/* —— Hoth · AT-AT —— */
function drawAtAtBody(ctx, e, time) {
  const legPairs = [-15, -3, 8, 18];
  ctx.strokeStyle = '#38464b';
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < legPairs.length; i++) {
    const lx = legPairs[i];
    const side = i % 2 === 0 ? -1 : 1;
    const shift = Math.sin(time * 5 + i * 1.7 + (e.phase || 0)) * 2.5;
    ctx.beginPath();
    ctx.moveTo(lx, side * 4);
    ctx.lineTo(lx - 3 + shift, side * 11.5);
    ctx.lineTo(lx + shift, side * 17);
    ctx.stroke();
    ctx.fillStyle = '#61747b';
    ctx.beginPath();
    ctx.arc(lx - 3 + shift, side * 11.5, 2.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2b3539';
    roundRect(ctx, lx + shift - 3.4, side * 17 - 2.2, 8, 4.4, 1.7);
    ctx.fill();
  }

  // hull
  const g = ctx.createLinearGradient(0, -14, 0, 14);
  g.addColorStop(0, '#c7d4d7');
  g.addColorStop(0.46, '#94a6ab');
  g.addColorStop(1, '#5d7077');
  ctx.fillStyle = g;
  roundRect(ctx, -23, -12, 40, 24, 6.5);
  ctx.fill();
  ctx.strokeStyle = '#344247';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // armor plating
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.21)';
  ctx.lineWidth = 0.9;
  for (let i = -19; i < 13; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, -10.4);
    ctx.lineTo(i + 2.4, 10.4);
    ctx.stroke();
  }
  // side pods
  ctx.fillStyle = '#7f9298';
  roundRect(ctx, -21, -14.8, 13, 3.6, 1.5);
  ctx.fill();
  roundRect(ctx, -21, 11.2, 13, 3.6, 1.5);
  ctx.fill();
  ctx.strokeStyle = '#3a484d';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // neck
  const ng = ctx.createLinearGradient(14, -7, 24, 7);
  ng.addColorStop(0, '#8fa1a6');
  ng.addColorStop(1, '#5d7077');
  ctx.fillStyle = ng;
  ctx.beginPath();
  ctx.moveTo(14, -7.4);
  ctx.lineTo(24, -6.2);
  ctx.lineTo(25, 5.2);
  ctx.lineTo(14, 7.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#344247';
  ctx.stroke();
  // neck armor ridges
  ctx.strokeStyle = 'rgba(48, 62, 67, 0.7)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(16 + i * 2.6, -6.8);
    ctx.lineTo(17 + i * 2.6, 6.8);
    ctx.stroke();
  }
  // head
  const hg = ctx.createLinearGradient(21, -8, 34, 8);
  hg.addColorStop(0, '#cbd7da');
  hg.addColorStop(1, '#6e8187');
  ctx.fillStyle = hg;
  roundRect(ctx, 22, -6.8, 13, 13.6, 3.6);
  ctx.fill();
  ctx.strokeStyle = '#344247';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  // viewports
  ctx.fillStyle = '#ff7d3d';
  ctx.shadowColor = 'rgba(255, 110, 50, 0.95)';
  ctx.shadowBlur = 7;
  roundRect(ctx, 28, -3.8, 5.4, 2.2, 0.8);
  ctx.fill();
  roundRect(ctx, 28, 1.6, 5.4, 2.2, 0.8);
  ctx.fill();
  ctx.shadowBlur = 0;
  // chin cannons
  ctx.fillStyle = '#303c40';
  roundRect(ctx, 33, -4.8, 9, 1.9, 0.8);
  ctx.fill();
  roundRect(ctx, 33, 2.9, 9, 1.9, 0.8);
  ctx.fill();
  // snow caps and blast scars
  ctx.fillStyle = 'rgba(241, 250, 253, 0.72)';
  roundRect(ctx, -20, -12.4, 8, 1.6, 0.8);
  ctx.fill();
  roundRect(ctx, 1, -12.6, 9, 1.3, 0.6);
  ctx.fill();
  ctx.fillStyle = 'rgba(39, 50, 54, 0.34)';
  ctx.beginPath();
  ctx.arc(-12, 6.6, 2.6, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-4.8, 7.4, 1.7, 0, TAU);
  ctx.fill();
  // command antenna
  ctx.strokeStyle = '#aab8bc';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-19, -12);
  ctx.lineTo(-25, -19);
  ctx.stroke();
  ctx.fillStyle = '#ffb05e';
  ctx.shadowColor = 'rgba(255, 176, 94, 0.9)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(-25, -19, 1.6, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
}

/* —— Mustafar · Xandank ————————————————————————————————
   A fast four-legged hunting hound seen from above: long wedge skull,
   layered dark-red scale plates, a whip tail and molten cracks glowing
   between the armour along its spine. No insect limbs or carapace. */
function drawXandankBody(ctx, e, time) {
  const p = e.phase || 0;
  const gallop = Math.sin(time * 19 + p);
  const gallopB = Math.sin(time * 19 + p + Math.PI);
  const breathe = Math.sin(time * 4.6 + p);
  const pulse = 0.72 + Math.sin(time * 5.4 + p) * 0.28;

  ctx.save();
  ctx.translate(0, Math.sin(time * 38 + p) * 0.38);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* whip tail, held high and cracking with heat */
  ctx.strokeStyle = '#2a0d0b';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-11.5, 0);
  ctx.quadraticCurveTo(-18.5, gallop * 2.2, -23.5, gallop * 4.4);
  ctx.stroke();
  ctx.strokeStyle = '#6a211b';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-12.5, 0);
  ctx.quadraticCurveTo(-18.5, gallop * 2.2, -22.5, gallop * 4.2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 118, 36, ${0.55 + pulse * 0.35})`;
  ctx.lineWidth = 0.8;
  ctx.shadowColor = 'rgba(255, 92, 22, 0.9)';
  ctx.shadowBlur = 6 * pulse;
  ctx.beginPath();
  ctx.moveTo(-14.5, gallop * 0.6);
  ctx.quadraticCurveTo(-18.5, gallop * 2.2, -22, gallop * 4.1);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#1b0807';
  ctx.beginPath();
  ctx.moveTo(-23.2, gallop * 4.3);
  ctx.lineTo(-27.2, gallop * 5.2 - 1.4);
  ctx.lineTo(-26.6, gallop * 5.2 + 0.4);
  ctx.lineTo(-23.2, gallop * 4.7);
  ctx.closePath();
  ctx.fill();

  /* far-side legs, tucked under the body */
  const legs = [
    { x: 5.4, y: -5.4, kx: 3.2, ky: -10.6, fx: 8.4, fy: -13.4, s: gallopB, front: true },
    { x: 5.4, y: 5.4, kx: 3.2, ky: 10.6, fx: 8.4, fy: 13.4, s: gallop, front: true },
    { x: -6.6, y: -5.2, kx: -10.0, ky: -10.4, fx: -14.2, fy: -13.0, s: gallop, front: false },
    { x: -6.6, y: 5.2, kx: -10.0, ky: 10.4, fx: -14.2, fy: 13.0, s: gallopB, front: false },
  ];
  const drawLeg = (leg, far) => {
    const swing = leg.s * 2.3;
    const toeX = leg.fx + (leg.front ? swing * 0.8 : -swing * 0.8);
    const toeY = leg.fy + (leg.y < 0 ? -1.1 : 1.1);
    ctx.strokeStyle = far ? '#3a1210' : '#50201a';
    ctx.lineWidth = far ? 4.3 : 5.0;
    ctx.beginPath();
    ctx.moveTo(leg.x, leg.y);
    ctx.lineTo(leg.kx + swing * 0.25, leg.ky);
    ctx.lineTo(toeX, toeY);
    ctx.stroke();
    // lit edge of the foreleg
    if (!far) {
      ctx.strokeStyle = 'rgba(157, 57, 41, 0.7)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(leg.x + 0.5, leg.y - (leg.y < 0 ? 1.5 : -1.5));
      ctx.lineTo(leg.kx + swing * 0.25, leg.ky - (leg.y < 0 ? 1.5 : -1.5));
      ctx.stroke();
    }
    // broad hound paw and three claws
    ctx.save();
    ctx.translate(toeX, toeY);
    ctx.rotate(leg.front ? 0.25 : -0.25);
    ctx.fillStyle = far ? '#2c0d0b' : '#3c1411';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.4, 3.1, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#170605';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.fillStyle = '#dcc7a4';
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(2.0, c * 1.7);
      ctx.lineTo(5.4, c * 2.7);
      ctx.lineTo(2.2, c * 0.8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };
  drawLeg(legs[0], true);
  drawLeg(legs[1], true);
  drawLeg(legs[2], false);
  drawLeg(legs[3], false);

  /* lean armored torso */
  const body = ctx.createLinearGradient(-14, -7, 11, 7);
  body.addColorStop(0, '#3b1210');
  body.addColorStop(0.32, '#74251d');
  body.addColorStop(0.66, '#8f2e23');
  body.addColorStop(1, '#4a1713');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-13.4, 0);
  ctx.bezierCurveTo(-12.6, -4.6, -8.4, -7.0, -2.2, -6.4);
  ctx.bezierCurveTo(2.8, -6.1, 7.8, -5.2, 10.2, -3.1);
  ctx.bezierCurveTo(12.0, -1.3, 12.0, 1.3, 10.2, 3.1);
  ctx.bezierCurveTo(7.8, 5.2, 2.8, 6.1, -2.2, 6.4);
  ctx.bezierCurveTo(-8.4, 7.0, -12.6, 4.6, -13.4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1b0806';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  /* overlapping scale plates, each with a hot crack beneath it */
  ctx.save();
  for (let row = 0; row < 2; row++) {
    const side = row === 0 ? -1 : 1;
    for (let i = 0; i < 6; i++) {
      const x = -10.6 + i * 3.4;
      const y = side * (1.5 + Math.sin(i * 1.1) * 0.4);
      const w = 3.9 - i * 0.16;
      const h = 3.0 - i * 0.1;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(side * 0.18 + 0.05);
      const sg = ctx.createLinearGradient(-w, -h, w, h);
      sg.addColorStop(0, '#a13a2a');
      sg.addColorStop(0.5, '#7b281f');
      sg.addColorStop(1, '#451310');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-w, -h * 0.3);
      ctx.quadraticCurveTo(-w * 0.2, -h, w, -h * 0.1);
      ctx.quadraticCurveTo(w * 0.3, h, -w, h * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(28, 7, 6, 0.9)';
      ctx.lineWidth = 0.65;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(210, 93, 61, 0.45)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(-w * 0.6, -h * 0.45);
      ctx.quadraticCurveTo(0, -h * 0.9, w * 0.65, -h * 0.2);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();

  /* central spine ridge */
  ctx.fillStyle = '#2a0c0a';
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.quadraticCurveTo(0, -1.1, 11, 0);
  ctx.quadraticCurveTo(0, 1.1, -11, 0);
  ctx.fill();
  ctx.strokeStyle = `rgba(255, 128, 42, ${0.45 + pulse * 0.5})`;
  ctx.shadowColor = 'rgba(255, 94, 22, 0.95)';
  ctx.shadowBlur = 7 * pulse;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-9.6, -0.2);
  ctx.lineTo(-5.2, 0.4);
  ctx.lineTo(-1.4, -0.5);
  ctx.lineTo(3.0, 0.3);
  ctx.lineTo(7.8, -0.3);
  ctx.stroke();
  ctx.shadowBlur = 0;

  /* branching molten cracks on the back */
  ctx.save();
  ctx.strokeStyle = `rgba(255, 136, 45, ${0.6 + pulse * 0.36})`;
  ctx.shadowColor = 'rgba(255, 92, 20, 1)';
  ctx.shadowBlur = 8 * pulse;
  ctx.lineWidth = 0.85;
  const cracks = [
    [-7.0, -1.8, -4.6, -4.7, -1.8, -3.5, 0.8, -5.4],
    [-3.4, 1.5, -1.0, 4.4, 2.8, 3.2, 5.4, 5.8],
    [1.0, -0.8, 3.4, -3.4, 6.0, -2.6, 8.2, -4.2],
    [4.0, 1.6, 6.2, 3.6, 8.0, 2.6, 9.8, 4.2],
  ];
  for (const c of cracks) {
    ctx.beginPath();
    ctx.moveTo(c[0], c[1]);
    ctx.lineTo(c[2], c[3]);
    ctx.lineTo(c[4], c[5]);
    ctx.lineTo(c[6], c[7]);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  ctx.restore();

  /* wedge skull, brow armor and jaw */
  ctx.fillStyle = '#5b1c17';
  ctx.beginPath();
  ctx.moveTo(8.2, -4.7);
  ctx.lineTo(13.0, -5.7);
  ctx.lineTo(18.6, -3.6);
  ctx.lineTo(20.8, 0);
  ctx.lineTo(18.6, 3.6);
  ctx.lineTo(13.0, 5.7);
  ctx.lineTo(8.2, 4.7);
  ctx.quadraticCurveTo(6.6, 0, 8.2, -4.7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1b0706';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // angular skull plate
  const skull = ctx.createLinearGradient(10, -5, 19, 5);
  skull.addColorStop(0, '#8f2c21');
  skull.addColorStop(0.55, '#5b1a15');
  skull.addColorStop(1, '#2d0d0b');
  ctx.fillStyle = skull;
  ctx.beginPath();
  ctx.moveTo(10.2, -4.0);
  ctx.lineTo(15.8, -3.1);
  ctx.lineTo(18.4, 0);
  ctx.lineTo(15.8, 3.1);
  ctx.lineTo(10.2, 4.0);
  ctx.lineTo(12.2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 128, 50, 0.5)';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // cheek spikes
  ctx.fillStyle = '#3d1210';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(12.0, side * 4.4);
    ctx.lineTo(8.8, side * 8.6);
    ctx.lineTo(14.8, side * 5.0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#180605';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }

  // glowing eyes
  ctx.fillStyle = `rgba(255, 179, 72, ${0.85 + pulse * 0.15})`;
  ctx.shadowColor = 'rgba(255, 104, 24, 1)';
  ctx.shadowBlur = 7 * pulse;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(14.4, side * 2.36, 1.25, 0.8, side * 0.25, 0, TAU);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  // narrow pupils
  ctx.fillStyle = '#1a0705';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(14.7, side * 2.36, 0.34, 0.62, 0, 0, TAU);
    ctx.fill();
  }

  // split jaw with teeth
  ctx.strokeStyle = '#1b0706';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(16.0, 0);
  ctx.lineTo(20.6, 0);
  ctx.stroke();
  ctx.fillStyle = '#efe1c6';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const tx = 16.6 + i * 1.4;
      ctx.beginPath();
      ctx.moveTo(tx, side * 0.55);
      ctx.lineTo(tx + 0.7, side * 2.0);
      ctx.lineTo(tx + 1.1, side * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }
  // nostril heat
  ctx.fillStyle = `rgba(255, 140, 54, ${0.5 + pulse * 0.35})`;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(19.5, side * 1.25, 0.42, 0, TAU);
    ctx.fill();
  }

  /* trailing sparks kicked up by the pack */
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = 'rgba(255, 158, 66, 0.85)';
  for (let i = 0; i < 3; i++) {
    const t = (time * 2.6 + i * 0.34 + p) % 1;
    ctx.beginPath();
    ctx.arc(-16 - t * 7, Math.sin(i * 2.2 + time * 3) * 3.2, 0.6 + (1 - t) * 0.4, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/* —— Mustafar · Mustafarian ————————————————————————————
   Tall, thin heat-armour infantry. The top-down silhouette keeps a narrow
   plated torso, long stride and a long staff tipped with molten orange. */
function drawMustafarianBody(ctx, e, time) {
  const p = e.phase || 0;
  const walk = Math.sin(time * 9 + p);
  const walkB = Math.sin(time * 9 + p + Math.PI);
  const sway = Math.sin(time * 1.9 + p);
  const heat = 0.72 + Math.sin(time * 4.2 + p) * 0.28;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* long thin legs with armored shins */
  const legs = [
    { hx: -7.4, hy: -3.0, kx: -12.8 + walk * 1.3, ky: -6.0, fx: -18.2 + walk * 2.6, fy: -5.2, far: true },
    { hx: -7.4, hy: 3.0, kx: -12.8 + walkB * 1.3, ky: 5.4, fx: -18.2 + walkB * 2.6, fy: 6.6, far: false },
  ];
  for (const leg of legs) {
    ctx.strokeStyle = leg.far ? '#24282c' : '#343b40';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(leg.hx, leg.hy);
    ctx.lineTo(leg.kx, leg.ky);
    ctx.lineTo(leg.fx, leg.fy);
    ctx.stroke();
    // shin plate
    ctx.strokeStyle = leg.far ? '#4a5055' : '#687178';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(leg.kx - 0.6, leg.ky);
    ctx.lineTo(leg.fx + 0.5, leg.fy + (leg.hy < 0 ? -0.8 : 0.8));
    ctx.stroke();
    // boot
    ctx.fillStyle = '#1a1d20';
    ctx.beginPath();
    ctx.ellipse(leg.fx, leg.fy, 4.0, 2.5, leg.hy < 0 ? -0.16 : 0.16, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#0d0f11';
    ctx.lineWidth = 0.6;
    ctx.stroke();
    // ember sole line
    ctx.strokeStyle = `rgba(255, 126, 40, ${0.35 + heat * 0.3})`;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(leg.fx - 2.2, leg.fy + (leg.hy < 0 ? -1.5 : 1.5));
    ctx.lineTo(leg.fx + 2.4, leg.fy + (leg.hy < 0 ? -1.5 : 1.5));
    ctx.stroke();
  }

  /* tattered heat cloak trailing behind the hips */
  ctx.fillStyle = '#2a2525';
  ctx.beginPath();
  ctx.moveTo(-7.0, -5.4);
  ctx.lineTo(-16.0 + sway * 0.8, -9.8);
  ctx.lineTo(-14.2 + sway * 1.2, -2.8);
  ctx.lineTo(-6.0, -1.8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7.0, 5.4);
  ctx.lineTo(-15.2 + sway * 0.8, 9.2);
  ctx.lineTo(-13.4 + sway * 1.2, 2.4);
  ctx.lineTo(-6.0, 1.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 122, 37, 0.38)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-8.2, -4.6);
  ctx.lineTo(-14.8 + sway * 0.8, -8.0);
  ctx.moveTo(-8.2, 4.6);
  ctx.lineTo(-14.2 + sway * 0.8, 7.8);
  ctx.stroke();

  /* narrow armored torso */
  const torso = ctx.createLinearGradient(-6, -7, 8, 7);
  torso.addColorStop(0, '#1d2125');
  torso.addColorStop(0.4, '#40474d');
  torso.addColorStop(0.68, '#596168');
  torso.addColorStop(1, '#23282c');
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-7.6, -5.4);
  ctx.lineTo(2.2, -6.4);
  ctx.lineTo(8.4, -3.6);
  ctx.lineTo(9.4, 0);
  ctx.lineTo(8.4, 3.6);
  ctx.lineTo(2.2, 6.4);
  ctx.lineTo(-7.6, 5.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#101315';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  /* segmented chest plates and orange heat seams */
  ctx.strokeStyle = '#111518';
  ctx.lineWidth = 0.65;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-4.8 + i * 3.5, -5.7 + i * 0.2);
    ctx.lineTo(-3.6 + i * 3.5, 5.7 - i * 0.2);
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(255, 126, 38, ${0.6 + heat * 0.38})`;
  ctx.shadowColor = 'rgba(255, 90, 20, 0.95)';
  ctx.shadowBlur = 6 * heat;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-4.8, -3.6);
  ctx.lineTo(-0.8, -1.1);
  ctx.lineTo(-3.4, 2.4);
  ctx.lineTo(1.8, 4.2);
  ctx.moveTo(3.2, -4.0);
  ctx.lineTo(5.2, -1.1);
  ctx.lineTo(2.8, 1.8);
  ctx.stroke();
  ctx.shadowBlur = 0;

  /* heat-exchanger backpack and twin vents */
  ctx.fillStyle = '#252b2f';
  roundRect(ctx, -8.0, -4.6, 5.4, 9.2, 1.6);
  ctx.fill();
  ctx.strokeStyle = '#101316';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 132, 44, ${0.72 + heat * 0.28})`;
  ctx.shadowColor = 'rgba(255, 94, 20, 0.95)';
  ctx.shadowBlur = 5 * heat;
  for (const side of [-1, 1]) {
    roundRect(ctx, -7.1, side * 1.6 - 0.75, 1.7, 1.5, 0.5);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  /* angular shoulder pauldrons */
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? '#353c41' : '#4b545b';
    ctx.beginPath();
    ctx.moveTo(2.2, side * 4.6);
    ctx.lineTo(5.8, side * 10.8);
    ctx.lineTo(9.4, side * 8.4);
    ctx.lineTo(8.0, side * 4.4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#13171a';
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 132, 44, ${0.42 + heat * 0.35})`;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(4.4, side * 5.5);
    ctx.lineTo(7.4, side * 8.8);
    ctx.stroke();
  }

  /* long thin arms; the right hand grips the staff */
  const armSwing = sway * 1.2;
  ctx.strokeStyle = '#30373c';
  ctx.lineWidth = 3.1;
  ctx.beginPath();
  ctx.moveTo(4.2, -6.4);
  ctx.lineTo(8.8, -9.2 + armSwing * 0.5);
  ctx.lineTo(11.8, -6.0 + armSwing);
  ctx.stroke();
  ctx.strokeStyle = '#4a535a';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(4.2, 6.4);
  ctx.lineTo(8.2, 8.8 - armSwing * 0.5);
  ctx.lineTo(10.4, 5.2 - armSwing);
  ctx.stroke();
  // gauntlets
  ctx.fillStyle = '#171b1e';
  ctx.beginPath();
  ctx.ellipse(11.8, -6.0 + armSwing, 2.0, 1.6, 0.25, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10.4, 5.2 - armSwing, 2.0, 1.6, -0.25, 0, TAU);
  ctx.fill();

  /* helmet: narrow, ridged and heat-scarred */
  const helm = ctx.createLinearGradient(7, -4, 17, 4);
  helm.addColorStop(0, '#343a3f');
  helm.addColorStop(0.55, '#555e64');
  helm.addColorStop(1, '#24292d');
  ctx.fillStyle = helm;
  ctx.beginPath();
  ctx.moveTo(7.2, -4.4);
  ctx.lineTo(12.8, -4.9);
  ctx.lineTo(16.8, -2.4);
  ctx.lineTo(17.8, 0);
  ctx.lineTo(16.8, 2.4);
  ctx.lineTo(12.8, 4.9);
  ctx.lineTo(7.2, 4.4);
  ctx.quadraticCurveTo(6.0, 0, 7.2, -4.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0e1113';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // helmet crest ridges
  ctx.strokeStyle = '#767f84';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(8.2, -3.6);
  ctx.lineTo(13.6, -4.1);
  ctx.moveTo(8.2, 3.6);
  ctx.lineTo(13.6, 4.1);
  ctx.moveTo(13.4, -3.8);
  ctx.lineTo(15.8, 0);
  ctx.lineTo(13.4, 3.8);
  ctx.stroke();
  // narrow glowing visor
  ctx.fillStyle = `rgba(255, 170, 62, ${0.85 + heat * 0.15})`;
  ctx.shadowColor = 'rgba(255, 104, 24, 1)';
  ctx.shadowBlur = 7 * heat;
  roundRect(ctx, 11.7, -1.2, 4.5, 2.4, 0.8);
  ctx.fill();
  ctx.shadowBlur = 0;
  // respirator
  ctx.fillStyle = '#171b1e';
  roundRect(ctx, 14.2, 2.3, 2.8, 2.2, 0.7);
  ctx.fill();
  ctx.strokeStyle = '#525c62';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(16.0, 3.4);
  ctx.lineTo(18.4, 3.4);
  ctx.stroke();

  /* staff held diagonally: dark shaft, molten caps */
  ctx.save();
  ctx.rotate(-0.22);
  ctx.strokeStyle = '#141719';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(7.4, -15.6);
  ctx.lineTo(11.2, 15.8);
  ctx.stroke();
  ctx.strokeStyle = '#6b5545';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(7.5, -14.8);
  ctx.lineTo(11.0, 14.6);
  ctx.stroke();
  // metal collars
  ctx.strokeStyle = '#87909a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(7.0, -9.2);
  ctx.lineTo(7.6, -8.8);
  ctx.moveTo(10.5, 8.2);
  ctx.lineTo(11.1, 8.6);
  ctx.stroke();
  // molten staff heads
  for (const [sx, sy] of [[7.3, -15.9], [11.3, 16.1]]) {
    ctx.fillStyle = '#d9581f';
    ctx.shadowColor = 'rgba(255, 98, 24, 1)';
    ctx.shadowBlur = 10 * heat;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 3.4);
    ctx.lineTo(sx + 1.9, sy);
    ctx.lineTo(sx, sy + 3.4);
    ctx.lineTo(sx - 1.9, sy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(255, 223, 151, ${0.8 + heat * 0.2})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.1, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  /* heat shimmer and drifting sparks */
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = 'rgba(255, 158, 66, 0.8)';
  for (let i = 0; i < 2; i++) {
    const t = (time * 1.3 + i * 0.5 + p) % 1;
    ctx.beginPath();
    ctx.arc(-11 - t * 5, Math.sin(i * 3.1 + time * 2) * 4.0, 0.5 + (1 - t) * 0.35, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* —— Mustafar · Magma Beast ——————————————————————————————
   The wave-25 boss: a hulking basalt golem-beast. Enormous shoulders,
   knuckle-dragging arms, plate armour and a molten furnace burning
   through every crack in its body. */
function drawMagmaBeastBody(ctx, e, time) {
  const p = e.phase || 0;
  const breathe = Math.sin(time * 1.7 + p);
  const stride = Math.sin(time * 2.7 + p);
  const strideB = Math.sin(time * 2.7 + p + Math.PI);
  const armSway = Math.sin(time * 2.1 + p + 0.6);
  const pulse = 0.7 + Math.sin(time * 3.6 + p) * 0.3;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* massive rear legs, planted wide */
  for (const side of [-1, 1]) {
    const s = side < 0 ? stride : strideB;
    const hipX = -15.0;
    const hipY = side * 13.0;
    const kneeX = -23.0 + s * 1.2;
    const kneeY = side * 20.0;
    const footX = -30.0 + s * 2.0;
    const footY = side * 19.5;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    ctx.strokeStyle = '#1b1715';
    ctx.lineWidth = 15.0;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.stroke();
    ctx.strokeStyle = '#2e2723';
    ctx.lineWidth = 11.0;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.restore();
    // igneous leg plates
    ctx.strokeStyle = 'rgba(111, 89, 77, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(hipX - 2.0, hipY);
    ctx.lineTo(kneeX + 1.0, kneeY);
    ctx.lineTo(footX + 1.0, footY);
    ctx.stroke();
    // foot slab and claws
    ctx.fillStyle = '#241e1b';
    ctx.beginPath();
    ctx.ellipse(footX, footY, 10.0, 7.0, side * 0.15, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#0f0c0b';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.fillStyle = '#0c0908';
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(footX - 3.0, footY + c * 3.2);
      ctx.lineTo(footX - 11.0, footY + c * 5.2);
      ctx.lineTo(footX - 3.0, footY + c * 1.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  /* broad, hunched torso of layered rock */
  const bodyGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 31);
  bodyGrad.addColorStop(0, '#4a3730');
  bodyGrad.addColorStop(0.42, '#2d2521');
  bodyGrad.addColorStop(0.78, '#1b1715');
  bodyGrad.addColorStop(1, '#100d0c');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-25.0, -8.0);
  ctx.quadraticCurveTo(-22.0, -20.0, -10.0, -25.0);
  ctx.quadraticCurveTo(2.0, -29.0, 12.0, -22.0);
  ctx.lineTo(17.0, -9.0);
  ctx.lineTo(15.0, 9.0);
  ctx.lineTo(8.0, 22.0);
  ctx.quadraticCurveTo(-4.0, 27.0, -15.0, 21.0);
  ctx.quadraticCurveTo(-24.0, 16.0, -25.0, 8.0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0c0908';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  /* overlapping basalt plates across the back */
  const plates = [
    { x: -12, y: -14, r: 10.5, a: -0.3 },
    { x: -1, y: -17, r: 11.0, a: 0.12 },
    { x: 9, y: -12, r: 9.5, a: 0.3 },
    { x: -15, y: -1, r: 9.0, a: -0.4 },
    { x: 2, y: -3, r: 12.0, a: 0.06 },
    { x: 11, y: 4, r: 9.0, a: 0.36 },
    { x: -12, y: 12, r: 8.2, a: -0.25 },
    { x: 0, y: 14, r: 9.2, a: 0.12 },
  ];
  for (const pl of plates) {
    ctx.save();
    ctx.translate(pl.x + breathe * 0.4, pl.y);
    ctx.rotate(pl.a);
    const pg = ctx.createLinearGradient(-pl.r, -pl.r, pl.r, pl.r);
    pg.addColorStop(0, '#5b4a42');
    pg.addColorStop(0.42, '#332b27');
    pg.addColorStop(1, '#161311');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(-pl.r, -pl.r * 0.25);
    ctx.lineTo(-pl.r * 0.45, -pl.r * 0.9);
    ctx.lineTo(pl.r * 0.55, -pl.r * 0.72);
    ctx.lineTo(pl.r, -pl.r * 0.05);
    ctx.lineTo(pl.r * 0.4, pl.r * 0.82);
    ctx.lineTo(-pl.r * 0.62, pl.r * 0.66);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(8, 6, 5, 0.95)';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(157, 121, 98, 0.32)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-pl.r * 0.7, -pl.r * 0.1);
    ctx.lineTo(pl.r * 0.62, -pl.r * 0.46);
    ctx.stroke();
    ctx.restore();
  }

  /* molten furnace core and branching veins */
  const core = ctx.createRadialGradient(1, 2, 1, 1, 2, 22);
  core.addColorStop(0, `rgba(255, 236, 168, ${0.5 + pulse * 0.4})`);
  core.addColorStop(0.28, `rgba(255, 134, 42, ${0.36 + pulse * 0.28})`);
  core.addColorStop(0.68, 'rgba(206, 58, 16, 0.12)');
  core.addColorStop(1, 'rgba(160, 38, 8, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.ellipse(1, 2, 22, 20, 0, 0, TAU);
  ctx.fill();

  ctx.save();
  ctx.strokeStyle = `rgba(255, 142, 46, ${0.65 + pulse * 0.32})`;
  ctx.shadowColor = 'rgba(255, 86, 18, 1)';
  ctx.shadowBlur = 12 * pulse;
  ctx.lineWidth = 1.4;
  const veins = [
    [-19, -5, -11, -1, -13, 6, -5, 9, 0, 16],
    [-7, -18, -3, -11, 3, -13, 5, -5, 9, -2, 5, 5],
    [3, -17, 6, -8, 11, -5, 9, 2, 14, 8],
    [-16, 15, -9, 11, -6, 5, 1, 8, 5, 2],
    [11, -9, 15, -3, 12, 3, 16, 9],
    [-20, 2, -14, 4, -9, 1, -4, 4],
  ];
  for (const v of veins) {
    ctx.beginPath();
    ctx.moveTo(v[0], v[1]);
    for (let i = 2; i < v.length; i += 2) ctx.lineTo(v[i], v[i + 1]);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  ctx.restore();

  /* jagged rock spires rising from the shoulders */
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const bx = -2 + i * 6;
      const by = side * (19 + i * 1.2);
      ctx.fillStyle = i === 1 ? '#4d3c34' : '#372d28';
      ctx.beginPath();
      ctx.moveTo(bx - 3.0, by);
      ctx.lineTo(bx + 1.4, by + side * (7.0 + i * 1.3));
      ctx.lineTo(bx + 4.0, by + side * 1.2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#120e0c';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  /* colossal knuckle-dragging arms */
  for (const side of [-1, 1]) {
    const lift = side === -1 ? armSway : -armSway;
    const shoulderX = 1.0;
    const shoulderY = side * 23.0;
    const elbowX = 12.0 + lift * 0.9;
    const elbowY = side * 33.0;
    const fistX = 27.0 + lift * 1.4;
    const fistY = side * 33.5;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 4;
    ctx.strokeStyle = '#171311';
    ctx.lineWidth = 22.0;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(fistX, fistY);
    ctx.stroke();
    ctx.restore();
    // upper arm
    ctx.strokeStyle = '#332b27';
    ctx.lineWidth = 17.0;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();
    ctx.strokeStyle = '#5e4b40';
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.moveTo(shoulderX + 1.0, shoulderY - side * 4.0);
    ctx.lineTo(elbowX + 1.0, elbowY - side * 4.0);
    ctx.stroke();
    // forearm
    ctx.strokeStyle = '#2a231f';
    ctx.lineWidth = 14.0;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(fistX, fistY);
    ctx.stroke();
    ctx.strokeStyle = '#514137';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(elbowX + 1.0, elbowY - side * 3.5);
    ctx.lineTo(fistX + 1.0, fistY - side * 3.0);
    ctx.stroke();
    // arm fissures
    ctx.strokeStyle = `rgba(255, 126, 38, ${0.55 + pulse * 0.35})`;
    ctx.shadowColor = 'rgba(255, 82, 16, 1)';
    ctx.shadowBlur = 9 * pulse;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(shoulderX + 5, shoulderY + side * 3);
    ctx.lineTo(elbowX - 2, elbowY + side * 2);
    ctx.lineTo(fistX - 5, fistY + side * 1);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // enormous boulder fist
    ctx.fillStyle = '#241e1b';
    ctx.beginPath();
    ctx.ellipse(fistX, fistY, 11.0, 8.2, side * 0.22, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#0e0b0a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#3d302a';
    ctx.beginPath();
    ctx.ellipse(fistX - 2.0, fistY - side * 1.5, 6.5, 5.0, side * 0.3, 0, TAU);
    ctx.fill();
    // obsidian knuckle claws
    ctx.fillStyle = '#0b0908';
    for (let c = -1; c <= 1; c++) {
      const a = side * 0.3 + c * 0.24;
      ctx.beginPath();
      ctx.moveTo(fistX + Math.cos(a) * 5.0, fistY + Math.sin(a) * 4.5);
      ctx.lineTo(fistX + Math.cos(a) * 15.0, fistY + Math.sin(a) * 13.0);
      ctx.lineTo(fistX + Math.cos(a + 0.2) * 5.4, fistY + Math.sin(a + 0.2) * 5.0);
      ctx.closePath();
      ctx.fill();
    }
    // glowing fist seams
    ctx.strokeStyle = `rgba(255, 138, 44, ${0.5 + pulse * 0.35})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(fistX - 7, fistY - side * 2.5);
    ctx.lineTo(fistX - 2, fistY + side * 1.2);
    ctx.lineTo(fistX + 4, fistY - side * 1.0);
    ctx.stroke();
  }

  /* low armored head with furnace eyes and a cracked maw */
  const headGrad = ctx.createLinearGradient(12, -13, 34, 13);
  headGrad.addColorStop(0, '#4b3b33');
  headGrad.addColorStop(0.5, '#2c2420');
  headGrad.addColorStop(1, '#161210');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(10.0, -12.0);
  ctx.lineTo(20.0, -15.0);
  ctx.lineTo(30.0, -9.5);
  ctx.lineTo(34.0, 0);
  ctx.lineTo(30.0, 9.5);
  ctx.lineTo(20.0, 15.0);
  ctx.lineTo(10.0, 12.0);
  ctx.quadraticCurveTo(7.0, 0, 10.0, -12.0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0b0807';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // brow plate
  ctx.fillStyle = '#40342d';
  ctx.beginPath();
  ctx.moveTo(15.0, -11.0);
  ctx.lineTo(26.0, -12.0);
  ctx.lineTo(29.0, -5.0);
  ctx.lineTo(16.0, -4.0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#120e0c';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // molten eyes
  ctx.fillStyle = `rgba(255, 212, 116, ${0.9 + pulse * 0.1})`;
  ctx.shadowColor = 'rgba(255, 92, 20, 1)';
  ctx.shadowBlur = 13 * pulse;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(24.0, side * 6.4, 3.0, 1.75, side * 0.18, 0, TAU);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#2a0b04';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(24.7, side * 6.4, 0.9, 1.45, 0, 0, TAU);
    ctx.fill();
  }
  // cracked maw
  ctx.strokeStyle = `rgba(255, 126, 36, ${0.7 + pulse * 0.3})`;
  ctx.shadowColor = 'rgba(255, 80, 14, 1)';
  ctx.shadowBlur = 10 * pulse;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(27.0, 0);
  ctx.lineTo(32.0, -1.2);
  ctx.lineTo(30.4, 4.2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0d0907';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const tx = 26.0 + i * 2.0;
      ctx.beginPath();
      ctx.moveTo(tx, side * 2.0);
      ctx.lineTo(tx + 1.0, side * 5.2);
      ctx.lineTo(tx + 1.6, side * 2.0);
      ctx.closePath();
      ctx.fill();
    }
  }
  // horn plates sweeping back from the skull
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#4a3a31';
    ctx.beginPath();
    ctx.moveTo(14.0, side * 11.0);
    ctx.lineTo(8.0, side * 20.0);
    ctx.lineTo(18.0, side * 14.0);
    ctx.lineTo(22.0, side * 12.0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#120e0c';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 129, 40, 0.45)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(13.0, side * 12.5);
    ctx.lineTo(9.5, side * 18.0);
    ctx.stroke();
  }

  /* furnace glow spills out between plates */
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const spill = ctx.createRadialGradient(2, 0, 2, 2, 0, 32);
  spill.addColorStop(0, `rgba(255, 116, 32, ${0.18 + pulse * 0.12})`);
  spill.addColorStop(0.5, 'rgba(255, 82, 18, 0.06)');
  spill.addColorStop(1, 'rgba(255, 82, 18, 0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.ellipse(2, 0, 34, 30, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  /* rising embers and ash */
  ctx.globalAlpha = 0.75;
  for (let i = 0; i < 5; i++) {
    const t = (time * 0.9 + i * 0.21 + p) % 1;
    const ex = -18 + i * 9 + Math.sin(time * 1.7 + i) * 3;
    const ey = -20 - t * 20;
    ctx.fillStyle = `rgba(255, ${140 + i * 10}, 58, ${0.8 * (1 - t)})`;
    ctx.shadowColor = 'rgba(255, 96, 22, 0.9)';
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.arc(ex, ey, 0.7 + (1 - t) * 0.9, 0, TAU);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

/* —— Endor · forest creatures —— */
function drawEwokBody(ctx, e, time) {
  const p = e.phase || 0;
  const step = Math.sin(time * 13 + p) * 1.15;
  // Little furred feet and round body.
  ctx.strokeStyle = '#59402f';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -3.4); ctx.lineTo(-5 + step, -7.1); ctx.lineTo(-2 + step, -8.2);
  ctx.moveTo(-2, 3.4); ctx.lineTo(-5 - step, 7.1); ctx.lineTo(-2 - step, 8.2);
  ctx.stroke();
  ctx.fillStyle = '#65452f';
  ctx.beginPath();
  ctx.ellipse(-1.5, 0, 6.4, 5.3, 0, 0, TAU);
  ctx.fill();
  // A warm rim keeps the small silhouette legible against Endor's dark trail.
  ctx.strokeStyle = '#e0c58f';
  ctx.lineWidth = 1.25;
  ctx.stroke();
  // shaggy edge, kept soft and rounded rather than spiky.
  ctx.fillStyle = '#a87546';
  for (let i = 0; i < 7; i++) {
    const a = i * TAU / 7;
    ctx.beginPath();
    ctx.arc(-1.5 + Math.cos(a) * 4.7, Math.sin(a) * 4.1, 1.8, 0, TAU);
    ctx.fill();
  }
  // Bright hood and little face stay distinct when several Ewoks bunch together.
  ctx.fillStyle = '#e6c783';
  ctx.beginPath();
  ctx.ellipse(4.2, 0, 5.1, 5.4, 0, -Math.PI / 2, Math.PI / 2);
  ctx.quadraticCurveTo(8, 0, 4.2, -5.4);
  ctx.fill();
  ctx.strokeStyle = '#49372a';
  ctx.lineWidth = 1.05;
  ctx.stroke();
  ctx.fillStyle = '#704832';
  ctx.beginPath();
  ctx.ellipse(6.7, 0, 2.7, 3, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f2d89a';
  ctx.beginPath();
  ctx.arc(7.5, -1.05, 0.62, 0, TAU);
  ctx.arc(7.5, 1.05, 0.62, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#241b16';
  ctx.beginPath();
  ctx.arc(7.75, -1.05, 0.28, 0, TAU);
  ctx.arc(7.75, 1.05, 0.28, 0, TAU);
  ctx.fill();
  // Wooden spear, carried forward with a pale edge for gameplay readability.
  ctx.strokeStyle = '#493425';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(1, 3.1); ctx.lineTo(19, 2.1);
  ctx.stroke();
  ctx.strokeStyle = '#d6bd89';
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(1, 3.1); ctx.lineTo(19, 2.1);
  ctx.stroke();
  ctx.strokeStyle = '#d4c8a7';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(19, 2.1); ctx.lineTo(23, 1.25); ctx.lineTo(19, 3.1);
  ctx.stroke();
  ctx.strokeStyle = '#9b7147';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(1.7, 2.8); ctx.lineTo(4, 4.2);
  ctx.stroke();
}

function drawBoarWolfBody(ctx, e, time) {
  const p = e.phase || 0;
  const gait = Math.sin(time * 8 + p) * 1.5;
  // Four sturdy legs under a broad, muscular body.
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#424b4e';
  ctx.lineWidth = 4.1;
  ctx.beginPath();
  ctx.moveTo(-7, -5); ctx.lineTo(-10 + gait, -10); ctx.lineTo(-8 + gait, -13);
  ctx.moveTo(5, -5); ctx.lineTo(8 - gait, -10); ctx.lineTo(11 - gait, -12);
  ctx.moveTo(-7, 5); ctx.lineTo(-10 - gait, 10); ctx.lineTo(-8 - gait, 13);
  ctx.moveTo(5, 5); ctx.lineTo(8 + gait, 10); ctx.lineTo(11 + gait, 12);
  ctx.stroke();
  ctx.fillStyle = '#30383b';
  for (const [x, y] of [[-8 + gait, -13], [11 - gait, -12], [-8 - gait, 13], [11 + gait, 12]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 3.2, 1.9, 0, 0, TAU); ctx.fill();
  }
  const fur = ctx.createLinearGradient(-7, -8, 8, 8);
  fur.addColorStop(0, '#697477'); fur.addColorStop(0.52, '#515b5f'); fur.addColorStop(1, '#394346');
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(-1, 0, 11.5, 8.3, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(207, 218, 202, 0.54)'; ctx.lineWidth = 1.15; ctx.stroke();
  ctx.strokeStyle = 'rgba(231, 226, 194, 0.42)'; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(-1, 0, 10.3, -2.55, -0.75); ctx.stroke();
  // Heavy shoulder blends into the thick neck and forward-set boar muzzle.
  ctx.fillStyle = '#4b5659';
  ctx.beginPath(); ctx.ellipse(5, 0, 6, 7.5, 0, 0, TAU); ctx.fill();
  // Thick neck, angular muzzle and small dark mane ridge.
  ctx.fillStyle = '#667276';
  ctx.beginPath();
  ctx.moveTo(3, -6.8); ctx.quadraticCurveTo(8, -8, 10, -4.5);
  ctx.lineTo(14.5, -3.2); ctx.lineTo(16.2, 0); ctx.lineTo(14.5, 3.2);
  ctx.lineTo(9, 5); ctx.lineTo(3, 6.8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#262c2f';
  ctx.beginPath();
  ctx.moveTo(2, -6); ctx.lineTo(5, -10); ctx.lineTo(7, -6.7);
  ctx.lineTo(10, -10); ctx.lineTo(11, -5.7); ctx.closePath(); ctx.fill();
  // Tusks curve up from the broad snout.
  ctx.fillStyle = '#d9d4c4';
  ctx.beginPath();
  ctx.moveTo(10, -2.2); ctx.quadraticCurveTo(13.2, -3.4, 13.5, -7.1);
  ctx.quadraticCurveTo(15.8, -3.5, 14.1, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, 2.2); ctx.quadraticCurveTo(13.2, 3.4, 13.5, 7.1);
  ctx.quadraticCurveTo(15.8, 3.5, 14.1, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#171d20';
  ctx.beginPath(); ctx.ellipse(15.1, 0, 1.6, 2.2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f2c56b';
  ctx.beginPath(); ctx.arc(8.7, -3.2, 0.8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#202528';
  ctx.beginPath(); ctx.arc(9, -3.2, 0.36, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(190, 199, 198, 0.22)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.arc(-1, -0.5, 8.5, -2.6, -0.7); ctx.stroke();
}

function drawGoraxBody(ctx, e, time) {
  const p = e.phase || 0;
  const swing = Math.sin(time * 5 + p) * 2.2;
  // Massive legs and long knuckle-dragging arms establish the hulking scale.
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#33251f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-7, 8); ctx.lineTo(-10 + swing * 0.25, 18); ctx.lineTo(-8, 25);
  ctx.moveTo(4, 8); ctx.lineTo(8 - swing * 0.25, 18); ctx.lineTo(12, 24);
  ctx.stroke();
  ctx.fillStyle = '#241b17';
  ctx.beginPath(); ctx.ellipse(-5, 26, 6, 3.1, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14, 25, 6, 3.1, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#644b37';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(-8, -7); ctx.lineTo(-16 + swing, 1); ctx.lineTo(-19 + swing, 12); ctx.lineTo(-16 + swing, 23);
  ctx.moveTo(8, -7); ctx.lineTo(14 - swing, 0); ctx.lineTo(18 - swing, 11); ctx.lineTo(22 - swing, 20);
  ctx.stroke();
  ctx.fillStyle = '#38271f';
  ctx.beginPath(); ctx.ellipse(-16 + swing, 24, 5.6, 3, -0.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(23 - swing, 21, 5.6, 3, 0.25, 0, TAU); ctx.fill();
  // Broad chest and shoulders.
  const fur = ctx.createLinearGradient(-11, -12, 12, 12);
  fur.addColorStop(0, '#8a694b'); fur.addColorStop(0.48, '#6b4d36'); fur.addColorStop(1, '#493629');
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(-10, -8); ctx.quadraticCurveTo(-14, -17, -6, -20);
  ctx.lineTo(3, -18); ctx.quadraticCurveTo(13, -16, 13, -7);
  ctx.lineTo(10, 8); ctx.quadraticCurveTo(0, 16, -9, 8); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190, 157, 118, 0.88)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(229, 199, 155, 0.55)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-8, -8); ctx.quadraticCurveTo(-10, -16, -4, -18); ctx.stroke();
  // Rounded head, heavy brow and glowing eyes.
  ctx.fillStyle = '#856246';
  ctx.beginPath(); ctx.ellipse(8, -12, 8.3, 7.6, 0.15, 0, TAU); ctx.fill();
  ctx.fillStyle = '#38271f';
  ctx.beginPath(); ctx.ellipse(12, -9.1, 4.8, 3.2, 0.1, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffe16a';
  ctx.shadowColor = 'rgba(255, 207, 63, 0.95)'; ctx.shadowBlur = 7;
  ctx.beginPath(); ctx.ellipse(10.3, -12, 1.25, 1.05, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14.2, -11.7, 1.25, 1.05, 0, 0, TAU); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#251b17';
  ctx.beginPath(); ctx.arc(10.6, -12, 0.45, 0, TAU); ctx.arc(14.5, -11.7, 0.45, 0, TAU); ctx.fill();
  ctx.fillStyle = '#33231c';
  ctx.beginPath(); ctx.ellipse(16, -7, 3.6, 2.5, 0.1, 0, TAU); ctx.fill();
  ctx.fillStyle = '#171412';
  ctx.beginPath(); ctx.arc(17.2, -7, 0.7, 0, TAU); ctx.fill();
  // Fur grooves and knuckles.
  ctx.strokeStyle = 'rgba(190, 139, 91, 0.38)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-6, -7); ctx.quadraticCurveTo(-1, -2, 4, -5);
  ctx.moveTo(-5, 2); ctx.quadraticCurveTo(1, 7, 7, 3); ctx.stroke();
  ctx.strokeStyle = '#967253'; ctx.lineWidth = 0.75;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(19 - swing + i * 2, 20); ctx.lineTo(18 - swing + i * 2, 22.2); ctx.stroke();
  }
}

/* ============================================================
   KAMINO — custom enemy art
   ============================================================ */

/* —— Kamino · Aqua Droid ————————————————————————————————
   Sleek silver-blue humanoid battle droid with a narrow visor,
   layered shoulder armour and long finned legs trailing behind. */
function drawAquaDroidBody(ctx, e, time) {
  const p = e.phase || 0;
  const stride = Math.sin(time * 13 + p);
  const strideB = Math.sin(time * 13 + p + Math.PI);
  const sway = Math.sin(time * 2.2 + p);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* finned legs */
  const legs = [
    { hx: -4.2, hy: -3.0, kx: -8.4 + stride * 0.8, ky: -8.2, fx: -10.8 + stride * 1.6, fy: -13.4, side: -1 },
    { hx: -4.2, hy: 3.0, kx: -8.4 + strideB * 0.8, ky: 8.2, fx: -10.8 + strideB * 1.6, fy: 13.4, side: 1 },
  ];
  for (const leg of legs) {
    ctx.strokeStyle = '#7f97a8';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(leg.hx, leg.hy);
    ctx.lineTo(leg.kx, leg.ky);
    ctx.stroke();
    ctx.strokeStyle = '#c8d8e1';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(leg.kx, leg.ky);
    ctx.lineTo(leg.fx, leg.fy);
    ctx.stroke();

    // curved swim fin along the outside of the shin
    const mx = (leg.kx + leg.fx) / 2;
    const my = (leg.ky + leg.fy) / 2;
    const fin = ctx.createLinearGradient(mx, my, mx - 1.5, my + leg.side * 9);
    fin.addColorStop(0, 'rgba(138, 210, 238, 0.92)');
    fin.addColorStop(0.55, 'rgba(92, 168, 204, 0.7)');
    fin.addColorStop(1, 'rgba(48, 108, 146, 0.12)');
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(leg.kx, leg.ky);
    ctx.quadraticCurveTo(mx - 1.6, my + leg.side * 8.4, leg.fx, leg.fy);
    ctx.quadraticCurveTo(mx + 1.4, my + leg.side * 2.4, leg.kx, leg.ky);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(206, 242, 255, 0.62)';
    ctx.lineWidth = 0.42;
    ctx.stroke();

    // fin ribs
    ctx.strokeStyle = 'rgba(214, 246, 255, 0.4)';
    ctx.lineWidth = 0.32;
    for (let k = 1; k <= 3; k++) {
      const t = k / 4;
      const rx = leg.kx + (leg.fx - leg.kx) * t;
      const ry = leg.ky + (leg.fy - leg.ky) * t;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 1.6, ry + leg.side * 3.2);
      ctx.stroke();
    }

    // hip actuator
    ctx.fillStyle = '#91a9b8';
    ctx.beginPath();
    ctx.arc(leg.hx, leg.hy, 1.5, 0, TAU);
    ctx.fill();

    // armoured foot
    ctx.fillStyle = '#b6c8d3';
    ctx.beginPath();
    ctx.ellipse(leg.fx, leg.fy, 2.15, 1.15, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(88, 118, 136, 0.6)';
    ctx.lineWidth = 0.35;
    ctx.stroke();
  }

  /* sleek torso */
  const body = ctx.createLinearGradient(-7, -6, 6, 6);
  body.addColorStop(0, '#a9bdc9');
  body.addColorStop(0.44, '#eaf1f5');
  body.addColorStop(1, '#7f98a8');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(6.4, 0);
  ctx.quadraticCurveTo(4.6, -5.2, -1.8, -5.9);
  ctx.quadraticCurveTo(-5.8, -5.4, -6.9, -2.6);
  ctx.lineTo(-6.9, 2.6);
  ctx.quadraticCurveTo(-5.8, 5.4, -1.8, 5.9);
  ctx.quadraticCurveTo(4.6, 5.2, 6.4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#58798c';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  // blue dorsal seam and chest core
  ctx.strokeStyle = 'rgba(96, 178, 214, 0.85)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-5.4, 0);
  ctx.lineTo(3.6, 0);
  ctx.stroke();
  ctx.save();
  ctx.shadowColor = 'rgba(130, 232, 255, 0.95)';
  ctx.shadowBlur = 4;
  ctx.fillStyle = 'rgba(186, 246, 255, 0.95)';
  ctx.beginPath();
  ctx.arc(0.6, 0, 1.15, 0, TAU);
  ctx.fill();
  ctx.restore();

  /* shoulder pauldrons */
  for (const side of [-1, 1]) {
    const pg = ctx.createLinearGradient(0, side * 3, 2, side * 7.5);
    pg.addColorStop(0, '#f2f7fa');
    pg.addColorStop(0.55, '#c3d3dd');
    pg.addColorStop(1, '#7e97a7');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(2.4 + sway * 0.15, side * 5.0, 3.7, 2.5, side * 0.28, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#5d7d90';
    ctx.lineWidth = 0.6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(104, 190, 230, 0.85)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(2.4 + sway * 0.15, side * 5.0, 2.4, side > 0 ? 0.2 : 2.9, side > 0 ? 2.4 : 5.1);
    ctx.stroke();
  }

  /* forward arms and blaster */
  for (const side of [-1, 1]) {
    ctx.strokeStyle = side < 0 ? '#8ea6b6' : '#b7cad5';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(3.6, side * 3.9);
    ctx.lineTo(8.4 + sway * 0.35, side * 2.9);
    ctx.lineTo(10.4, side * 1.4);
    ctx.stroke();
    ctx.fillStyle = '#d8e5ec';
    ctx.beginPath();
    ctx.ellipse(10.7, side * 1.2, 1.15, 0.85, 0, 0, TAU);
    ctx.fill();
  }

  // blaster rifle held level
  ctx.strokeStyle = '#26333d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(7.6, 2.4);
  ctx.lineTo(16.2, 0.4);
  ctx.stroke();
  ctx.strokeStyle = '#718b9c';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(7.6, 2.0);
  ctx.lineTo(16.2, 0.0);
  ctx.stroke();
  ctx.fillStyle = '#334754';
  ctx.beginPath();
  ctx.ellipse(10.2, 1.55, 1.8, 0.85, -0.14, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(130, 236, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(16.5, 0.35, 0.5, 0, TAU);
  ctx.fill();

  /* narrow helmet with cyan visor */
  const head = ctx.createLinearGradient(5, -4, 10, 4);
  head.addColorStop(0, '#eef5f8');
  head.addColorStop(0.55, '#b9cbd6');
  head.addColorStop(1, '#7690a1');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.moveTo(5.2, -3.6);
  ctx.quadraticCurveTo(8.2, -4.3, 10.9, -2.3);
  ctx.lineTo(12.0, 0);
  ctx.lineTo(10.9, 2.3);
  ctx.quadraticCurveTo(8.2, 4.3, 5.2, 3.6);
  ctx.quadraticCurveTo(4.4, 0, 5.2, -3.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#547487';
  ctx.lineWidth = 0.65;
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = 'rgba(133, 238, 255, 0.95)';
  ctx.shadowBlur = 4;
  ctx.fillStyle = 'rgba(178, 244, 255, 0.95)';
  ctx.beginPath();
  ctx.ellipse(9.15, 0, 1.35, 2.35, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#0d3646';
  ctx.beginPath();
  ctx.ellipse(9.4, 0, 0.55, 1.75, 0, 0, TAU);
  ctx.fill();

  // swept head fin behind the helmet
  ctx.fillStyle = 'rgba(116, 198, 232, 0.85)';
  ctx.beginPath();
  ctx.moveTo(5.6, -2.6);
  ctx.quadraticCurveTo(2.6, 0, 5.6, 2.6);
  ctx.quadraticCurveTo(3.4, 0, 5.6, -2.6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(196, 240, 255, 0.6)';
  ctx.lineWidth = 0.4;
  ctx.stroke();

  // crown stripe and rim light
  ctx.strokeStyle = 'rgba(104, 194, 232, 0.9)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(5.8, 0);
  ctx.lineTo(10.2, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.arc(-1.0, 0, 4.8, -2.4, -1.1);
  ctx.stroke();
}

/* —— Kamino · Aiwhas ————————————————————————————————————
   Large grey-blue gliding whale with a broad manta-like wingspan,
   a pale belly stripe and a long forked tail. */
function drawAiwhasBody(ctx, e, time) {
  const p = e.phase || 0;
  const flap = Math.sin(time * 3.4 + p);
  const drift = Math.sin(time * 1.5 + p * 0.7);
  const tail = Math.sin(time * 2.5 + p);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* long tail with a forked fluke */
  const tailGrad = ctx.createLinearGradient(-12, 0, -30, 0);
  tailGrad.addColorStop(0, '#6d8ba0');
  tailGrad.addColorStop(0.6, '#557289');
  tailGrad.addColorStop(1, '#3b576c');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(-10, -5.2);
  ctx.quadraticCurveTo(-20, -3.0 + tail * 1.4, -29, -2.8 + tail * 3.8);
  ctx.quadraticCurveTo(-26, 0, -29, 2.8 + tail * 3.8);
  ctx.quadraticCurveTo(-20, 3.0 + tail * 1.4, -10, 5.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(32, 54, 72, 0.85)';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // broad fluke lobes
  ctx.fillStyle = '#4e6a80';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-28, side * 1.2 + tail * 3.8);
    ctx.quadraticCurveTo(-36, side * 5.6 + tail * 4.8, -38.6, side * 10.4 + tail * 5.0);
    ctx.quadraticCurveTo(-32, side * 5.8 + tail * 4.2, -27, side * 3.4 + tail * 4.0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(26, 46, 62, 0.7)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  /* huge gliding wings, manta-broad but whale-soft along the edges */
  for (const side of [-1, 1]) {
    const span = 1 + flap * 0.05;
    ctx.save();
    ctx.translate(2, 0);
    ctx.rotate(side * flap * 0.05);
    const wing = ctx.createLinearGradient(2, side * 5, -6, side * 30 * span);
    wing.addColorStop(0, '#b3c9d7');
    wing.addColorStop(0.34, '#93aec0');
    wing.addColorStop(0.68, '#7290a5');
    wing.addColorStop(0.9, '#547186');
    wing.addColorStop(1, '#3f5b70');
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(10.0, side * 4.6);
    ctx.bezierCurveTo(5.0, side * 14.0, -1.0, side * 24.0 * span, -8.0, side * 29.6 * span);
    ctx.bezierCurveTo(-13.0, side * 33.0 * span, -20.0, side * 31.4 * span, -23.0, side * 27.0 * span);
    ctx.bezierCurveTo(-19.5, side * 20.0, -16.0, side * 13.0, -12.0, side * 8.2);
    ctx.quadraticCurveTo(-5.0, side * 4.6, 10.0, side * 4.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 62, 80, 0.75)';
    ctx.lineWidth = 0.75;
    ctx.stroke();

    // membrane ribs fanning to the wingtip
    ctx.strokeStyle = 'rgba(202, 228, 242, 0.28)';
    ctx.lineWidth = 0.4;
    for (let k = 0; k < 4; k++) {
      const t = 0.26 + k * 0.18;
      ctx.beginPath();
      ctx.moveTo(4.5 - k * 1.6, side * (5.4 + k * 0.8));
      ctx.quadraticCurveTo(-7.0 - k * 1.2, side * (12 + k * 2.4), -11.0 - k * 1.6, side * (23 + k * 1.6) * span);
      ctx.stroke();
    }
    // pale leading edge
    ctx.strokeStyle = 'rgba(232, 246, 252, 0.6)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(10.0, side * 4.6);
    ctx.bezierCurveTo(5.0, side * 14.0, -1.0, side * 24.0 * span, -8.0, side * 29.6 * span);
    ctx.stroke();
    ctx.restore();
  }

  /* heavy whale body */
  const body = ctx.createLinearGradient(-12, 0, 18, 0);
  body.addColorStop(0, '#4c6a80');
  body.addColorStop(0.28, '#7e9cb0');
  body.addColorStop(0.62, '#a8c1d0');
  body.addColorStop(0.86, '#b9cfdb');
  body.addColorStop(1, '#7c98ab');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(17.4, 0);
  ctx.quadraticCurveTo(17.0, -5.8, 11.0, -8.4);
  ctx.quadraticCurveTo(4.0, -10.2, -3.0, -8.6);
  ctx.quadraticCurveTo(-9.5, -6.8, -11.5, -2.4);
  ctx.quadraticCurveTo(-12.5, 1.6, -11.0, 4.8);
  ctx.quadraticCurveTo(-8.0, 8.8, -1.0, 9.6);
  ctx.quadraticCurveTo(7.0, 10.2, 12.4, 7.2);
  ctx.quadraticCurveTo(16.8, 4.4, 17.4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(38, 62, 78, 0.9)';
  ctx.lineWidth = 0.85;
  ctx.stroke();

  /* bulbous rostrum over the front of the body */
  const snout = ctx.createLinearGradient(12, -6, 22, 6);
  snout.addColorStop(0, '#c4d8e3');
  snout.addColorStop(0.6, '#a8c1d0');
  snout.addColorStop(1, '#7d99ac');
  ctx.fillStyle = snout;
  ctx.beginPath();
  ctx.moveTo(11.0, -6.6);
  ctx.quadraticCurveTo(19.5, -5.0, 22.4, 0);
  ctx.quadraticCurveTo(19.5, 5.0, 11.0, 6.6);
  ctx.quadraticCurveTo(8.6, 0, 11.0, -6.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(46, 74, 92, 0.65)';
  ctx.lineWidth = 0.55;
  ctx.stroke();

  /* pale throat grooves under the head */
  ctx.strokeStyle = 'rgba(214, 234, 244, 0.6)';
  ctx.lineWidth = 0.55;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(20.4 - i * 1.2, 2.2 + i * 1.5);
    ctx.quadraticCurveTo(15.4 - i * 1.0, 4.4 + i * 1.4, 11.4 - i * 0.8, 4.8 + i * 1.2);
    ctx.stroke();
  }

  /* eyes, blowhole and mouth */
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#eef6fa';
    ctx.beginPath();
    ctx.ellipse(13.6, side * 4.5, 1.35, 0.95, side * 0.24, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#16303e';
    ctx.beginPath();
    ctx.ellipse(13.8, side * 4.5, 0.65, 0.66, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(13.4, side * 4.2, 0.28, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40, 68, 86, 0.85)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(22.0, 0.3);
  ctx.quadraticCurveTo(18.6, 3.4, 13.8, 4.0);
  ctx.stroke();
  ctx.fillStyle = 'rgba(28, 52, 70, 0.9)';
  ctx.beginPath();
  ctx.ellipse(6.6, 0, 0.95, 0.6, 0, 0, TAU);
  ctx.fill();

  /* back mottling and a soft gliding highlight */
  ctx.fillStyle = 'rgba(52, 86, 108, 0.3)';
  for (let i = 0; i < 6; i++) {
    const x = -6 + i * 3.4;
    ctx.beginPath();
    ctx.ellipse(x + drift * 0.14, (i % 2 ? 1.6 : -1.6), 1.15, 0.6, 0.4, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(240, 250, 254, 0.5)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.arc(1.0, 0, 7.3, -2.15, -0.85);
  ctx.stroke();
}

/* —— Kamino · Giant Sea Monster ——————————————————————————
   A massive dark-blue leviathan: four broad flippers, a long
   whipping tail, armoured back ridges and glowing yellow eyes. */
function drawSeaMonsterBody(ctx, e, time) {
  const p = e.phase || 0;
  const swim = Math.sin(time * 3.2 + p);
  const swimB = Math.sin(time * 3.2 + p + 1.7);
  const tailWave = Math.sin(time * 2.6 + p);
  const pulse = 0.72 + Math.sin(time * 3.4 + p) * 0.28;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* long tapering tail */
  const N = 16;
  const upper = [];
  const lower = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = -13 - 47 * t;
    const cy = Math.sin(time * 2.6 + p + t * 3.2) * 8.5 * t * t;
    const w = 8.4 * Math.pow(1 - t, 0.72) + 0.8;
    upper.push([x, cy - w]);
    lower.push([x, cy + w]);
  }
  const tailGrad = ctx.createLinearGradient(-14, 0, -58, 0);
  tailGrad.addColorStop(0, '#2f6f9b');
  tailGrad.addColorStop(0.55, '#1f5578');
  tailGrad.addColorStop(1, '#0c2b42');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(upper[0][0], upper[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(upper[i][0], upper[i][1]);
  for (let i = N; i >= 0; i--) ctx.lineTo(lower[i][0], lower[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(6, 24, 38, 0.9)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // tail fluke
  const tipX = -59;
  const tipY = Math.sin(time * 2.6 + p + 3.2) * 8.5;
  ctx.fillStyle = '#1d4d70';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(tipX + 3, tipY);
    ctx.quadraticCurveTo(tipX - 3, tipY + side * 7, tipX - 7, tipY + side * 12);
    ctx.quadraticCurveTo(tipX - 1, tipY + side * 6, tipX + 5, tipY + side * 2.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(6, 24, 38, 0.75)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  /* four broad flippers */
  const flippers = [
    { x: 10, y: -10, tx: 32, ty: -31, s: swim, len: 1.05 },
    { x: 10, y: 10, tx: 32, ty: 31, s: swimB, len: 1.05 },
    { x: -9, y: -8.5, tx: -20, ty: -25, s: swimB, len: 0.82 },
    { x: -9, y: 8.5, tx: -20, ty: 25, s: swim, len: 0.82 },
  ];
  for (const f of flippers) {
    const dx = f.tx - f.x;
    const dy = f.ty - f.y;
    const len = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx) + f.s * 0.1;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(ang);
    const wg = ctx.createLinearGradient(0, 0, len, 0);
    wg.addColorStop(0, '#2a638a');
    wg.addColorStop(0.7, '#1d4a6b');
    wg.addColorStop(1, '#113451');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(0, -5.6 * f.len);
    ctx.quadraticCurveTo(len * 0.5, -8.4 * f.len, len, -1.2);
    ctx.quadraticCurveTo(len * 1.04, 0.2, len * 0.96, 2.2);
    ctx.quadraticCurveTo(len * 0.5, 7.6 * f.len, 0, 5.6 * f.len);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(5, 22, 36, 0.85)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    // paddle ridges
    ctx.strokeStyle = 'rgba(120, 178, 210, 0.34)';
    ctx.lineWidth = 0.5;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(len * 0.1, k * 2.4 * f.len);
      ctx.quadraticCurveTo(len * 0.55, k * 4.6 * f.len, len * 0.9, k * 1.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* massive muscular body */
  const body = ctx.createRadialGradient(2, -3, 4, 0, 0, 30);
  body.addColorStop(0, '#3f85b2');
  body.addColorStop(0.42, '#255f88');
  body.addColorStop(0.78, '#143e5d');
  body.addColorStop(1, '#0a2438');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(31.0, 0);
  ctx.quadraticCurveTo(29.0, -9.6, 17.0, -15.2);
  ctx.quadraticCurveTo(1.0, -18.4, -12.0, -11.0);
  ctx.quadraticCurveTo(-18.0, -5.2, -17.0, 0);
  ctx.quadraticCurveTo(-18.0, 5.2, -12.0, 11.0);
  ctx.quadraticCurveTo(1.0, 18.4, 17.0, 15.2);
  ctx.quadraticCurveTo(29.0, 9.6, 31.0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#061c2c';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // heavy shoulder muscle bulges
  ctx.fillStyle = 'rgba(56, 126, 164, 0.42)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(11, side * 12.4, 8.4, 4.4, side * 0.32, 0, TAU);
    ctx.fill();
  }

  // pectoral / flank musculature
  ctx.strokeStyle = 'rgba(120, 184, 216, 0.3)';
  ctx.lineWidth = 0.9;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(12, side * 6.5);
    ctx.quadraticCurveTo(4, side * 12.5, -7, side * 9.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, side * 2.5);
    ctx.quadraticCurveTo(5, side * 4.5, -3, side * 3.5);
    ctx.stroke();
  }

  // pale underbelly wedge
  const belly = ctx.createLinearGradient(0, 10, 0, -10);
  belly.addColorStop(0, 'rgba(122, 180, 208, 0.34)');
  belly.addColorStop(0.5, 'rgba(122, 180, 208, 0.08)');
  belly.addColorStop(1, 'rgba(122, 180, 208, 0.34)');
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(-1, 0, 17.5, 7.2, 0, 0, TAU);
  ctx.fill();

  /* armoured dorsal ridge */
  for (let i = 0; i < 6; i++) {
    const x = 1 + i * 4.2;
    const s = 1 - i * 0.08;
    ctx.fillStyle = i % 2 ? '#2a5f83' : '#337398';
    ctx.beginPath();
    ctx.moveTo(x - 2.4 * s, 0);
    ctx.lineTo(x, -2.6 * s);
    ctx.lineTo(x + 2.4 * s, 0);
    ctx.lineTo(x, 2.6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(8, 30, 46, 0.5)';
    ctx.lineWidth = 0.4;
    ctx.stroke();
  }

  /* broad head and jaw */
  const head = ctx.createLinearGradient(19, -12, 37, 12);
  head.addColorStop(0, '#3a7ba6');
  head.addColorStop(0.55, '#215879');
  head.addColorStop(1, '#0e3148');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.moveTo(19.0, -10.5);
  ctx.quadraticCurveTo(30.0, -10.2, 35.0, -3.6);
  ctx.lineTo(36.6, 0);
  ctx.lineTo(35.0, 3.6);
  ctx.quadraticCurveTo(30.0, 10.2, 19.0, 10.5);
  ctx.quadraticCurveTo(15.5, 0, 19.0, -10.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#051a29';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // snout highlight and nostrils
  ctx.strokeStyle = 'rgba(150, 210, 236, 0.45)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(22, -8.2);
  ctx.quadraticCurveTo(30, -5.4, 34, -1.2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(4, 20, 32, 0.85)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(33.2, side * 2.1, 1.1, 0.65, side * 0.2, 0, TAU);
    ctx.fill();
  }

  // jaw line and teeth
  ctx.strokeStyle = 'rgba(4, 18, 30, 0.95)';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(35.8, 0.4);
  ctx.quadraticCurveTo(32.0, 8.8, 20.5, 9.8);
  ctx.stroke();
  ctx.fillStyle = '#e8eee4';
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const x = 35.0 - t * 13.4;
    const y = 0.9 + t * 8.0;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 0.85, y + 0.95);
    ctx.lineTo(x + 0.35, y + 1.2);
    ctx.closePath();
    ctx.fill();
  }

  // gill slits behind the jaw
  ctx.strokeStyle = 'rgba(9, 34, 50, 0.8)';
  ctx.lineWidth = 0.9;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(18.4 + i * 1.8, side * 7.6);
      ctx.quadraticCurveTo(17.6 + i * 1.8, side * 10.2, 18.8 + i * 1.8, side * 12.2);
      ctx.stroke();
    }
  }

  // glowing yellow eyes
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.shadowColor = 'rgba(255, 214, 70, 0.95)';
    ctx.shadowBlur = 10 * pulse;
    ctx.fillStyle = `rgba(255, 224, 104, ${0.88 + pulse * 0.12})`;
    ctx.beginPath();
    ctx.ellipse(26.2, side * 8.2, 2.9, 1.8, side * 0.24, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#1b1405';
    ctx.beginPath();
    ctx.ellipse(26.8, side * 8.2, 0.85, 1.55, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 220, 0.9)';
    ctx.beginPath();
    ctx.arc(26.0, side * 7.7, 0.5, 0, TAU);
    ctx.fill();
  }

  // brow ridges over the eyes
  ctx.strokeStyle = 'rgba(10, 36, 54, 0.9)';
  ctx.lineWidth = 1.6;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(22.5, side * 10.0);
    ctx.quadraticCurveTo(26.0, side * 11.4, 30.0, side * 9.0);
    ctx.stroke();
  }

  // scarred flank detail
  ctx.strokeStyle = 'rgba(160, 210, 232, 0.26)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-4, -8.5);
  ctx.lineTo(2, -6.8);
  ctx.lineTo(6, -8.0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-8, 6.5);
  ctx.lineTo(-2, 8.0);
  ctx.stroke();

  // bioluminescent spots along the flanks
  ctx.fillStyle = 'rgba(122, 226, 255, 0.55)';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-12 + i * 6.5, side * 13.2, 0.75, 0, TAU);
      ctx.fill();
    }
  }

  // shifting surface highlight
  ctx.strokeStyle = 'rgba(198, 236, 252, 0.34)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(1.5, 0, 12.5, -2.5, -1.0);
  ctx.stroke();
}

/* ============================================================
   GEONOSIS — custom enemy art
   ============================================================ */

/* —— Geonosis · Geonosian Warrior ————————————————————————
   Lean tan insectoid soldier with four translucent wings and a
   sonic blaster held forward. */
function drawGeonosianBody(ctx, e, time) {
  const p = e.phase || 0;
  const flap = Math.sin(time * 17 + p);
  const flapB = Math.sin(time * 17 + p + 1.15);
  const drift = Math.sin(time * 3.2 + p);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* far pair of wings, slightly darker behind the near pair */
  const wingSets = [
    { side: -1, phase: flapB, back: true },
    { side: 1, phase: flap, back: true },
    { side: -1, phase: flap, back: false },
    { side: 1, phase: flapB, back: false },
  ];
  for (const wing of wingSets) {
    const side = wing.side;
    const spread = (wing.back ? 0.83 : 1) * (0.86 + wing.phase * 0.14);
    const len = wing.back ? 15.5 : 19.5;
    ctx.save();
    ctx.translate(-1.5, side * 2.4);
    ctx.rotate(side * (0.18 + wing.phase * 0.26));
    const g = ctx.createLinearGradient(0, 0, -len * 0.7, side * len);
    g.addColorStop(0, 'rgba(220, 248, 255, 0.54)');
    g.addColorStop(0.48, 'rgba(160, 224, 246, 0.31)');
    g.addColorStop(1, 'rgba(102, 178, 214, 0.08)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-4 * spread, side * 7 * spread, -12 * spread, side * 14 * spread, -len * 0.78, side * len * spread);
    ctx.bezierCurveTo(-len * 0.5, side * len * 0.6, -len * 0.2, side * len * 0.2, 1.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(228, 252, 255, 0.62)';
    ctx.lineWidth = 0.38;
    ctx.stroke();

    // wing veins
    ctx.strokeStyle = 'rgba(224, 250, 255, 0.38)';
    ctx.lineWidth = 0.28;
    for (let k = 1; k <= 3; k++) {
      const t = k / 4;
      ctx.beginPath();
      ctx.moveTo(-0.5, side * 0.8);
      ctx.quadraticCurveTo(-len * 0.32 * spread, side * len * 0.42 * t, -len * 0.64 * spread, side * len * (0.72 + t * 0.16) * spread);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* thin rear legs trailing under the abdomen */
  ctx.strokeStyle = '#7c5a35';
  ctx.lineWidth = 1.5;
  const legSwing = drift * 0.8;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-4, side * 3.2);
    ctx.lineTo(-8.8 + legSwing * side, side * 7.2);
    ctx.lineTo(-12.4 + legSwing * 1.5, side * 9.4);
    ctx.stroke();
    ctx.strokeStyle = '#b48a54';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-8.8 + legSwing * side, side * 7.2);
    ctx.lineTo(-12.4 + legSwing * 1.5, side * 9.4);
    ctx.stroke();
    ctx.strokeStyle = '#7c5a35';
    ctx.lineWidth = 1.5;
  }

  /* tapered chitin abdomen */
  const abd = ctx.createLinearGradient(-15, 0, 2, 0);
  abd.addColorStop(0, '#9a7444');
  abd.addColorStop(0.5, '#c39a61');
  abd.addColorStop(1, '#8a6338');
  ctx.fillStyle = abd;
  ctx.beginPath();
  ctx.moveTo(1.5, -4.2);
  ctx.quadraticCurveTo(-7, -5.4, -13.6, -3.0);
  ctx.quadraticCurveTo(-17.5, 0, -13.6, 3.0);
  ctx.quadraticCurveTo(-7, 5.4, 1.5, 4.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a3e22';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(231, 197, 145, 0.45)';
  ctx.lineWidth = 0.55;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-5.5 - i * 2.8, 0, 3.5 - i * 0.5, -1.1, 1.1);
    ctx.stroke();
  }

  /* narrow thorax and layered shoulder plates */
  const thorax = ctx.createRadialGradient(-1, -1.5, 0.5, 0, 0, 6);
  thorax.addColorStop(0, '#e1bd83');
  thorax.addColorStop(0.6, '#b78b52');
  thorax.addColorStop(1, '#7f5b33');
  ctx.fillStyle = thorax;
  ctx.beginPath();
  ctx.ellipse(-0.5, 0, 5.6, 4.4, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#5a3e22';
  ctx.lineWidth = 0.75;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(82, 54, 28, 0.55)';
  ctx.lineWidth = 0.55;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-2.5, side * 3.5);
    ctx.quadraticCurveTo(0.5, side * 5.1, 3.2, side * 3.2);
    ctx.stroke();
  }

  /* head with helmet plates, antennae and compound eyes */
  const head = ctx.createLinearGradient(4, -4, 12, 4);
  head.addColorStop(0, '#d4ad74');
  head.addColorStop(0.55, '#a77c46');
  head.addColorStop(1, '#704d29');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.moveTo(4.0, -3.8);
  ctx.quadraticCurveTo(8.0, -4.8, 10.4, -2.6);
  ctx.lineTo(12.4, 0);
  ctx.lineTo(10.4, 2.6);
  ctx.quadraticCurveTo(8.0, 4.8, 4.0, 3.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#51361d';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // central helmet ridge
  ctx.strokeStyle = 'rgba(242, 211, 158, 0.65)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(4.6, 0);
  ctx.lineTo(10.8, 0);
  ctx.stroke();

  // antennae
  ctx.strokeStyle = '#5a3e22';
  ctx.lineWidth = 0.62;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(6.2, side * 2.6);
    ctx.quadraticCurveTo(8.0, side * 5.2, 12.4, side * 5.8);
    ctx.stroke();
    ctx.fillStyle = '#d6b27c';
    ctx.beginPath();
    ctx.arc(12.5, side * 5.9, 0.55, 0, TAU);
    ctx.fill();
  }

  // dark compound eyes
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#211711';
    ctx.beginPath();
    ctx.ellipse(8.7, side * 2.1, 1.35, 1.05, side * 0.25, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 222, 150, 0.7)';
    ctx.beginPath();
    ctx.arc(8.45, side * 1.85, 0.34, 0, TAU);
    ctx.fill();
  }

  /* sonic blaster clamped under the right arm */
  ctx.save();
  ctx.translate(7.6, 3.6);
  ctx.rotate(0.07 * drift);
  ctx.fillStyle = '#2b302c';
  roundRect(ctx, -2.4, -1.05, 8.2, 2.1, 0.7);
  ctx.fill();
  ctx.strokeStyle = '#121714';
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.fillStyle = '#59635b';
  roundRect(ctx, 3.6, -0.72, 4.2, 1.44, 0.55);
  ctx.fill();
  ctx.strokeStyle = 'rgba(213, 234, 219, 0.4)';
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  ctx.moveTo(-1.6, -0.62);
  ctx.lineTo(4.5, -0.62);
  ctx.stroke();
  // sonic emitter rings
  ctx.strokeStyle = `rgba(156, 232, 246, ${0.55 + Math.sin(time * 9 + p) * 0.2})`;
  ctx.lineWidth = 0.55;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.ellipse(6.6 + i * 1.5, 0, 0.9, 1.25, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(190, 246, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(8.2, 0, 0.55, 0, TAU);
  ctx.fill();
  // clawed grip
  ctx.strokeStyle = '#b78b52';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(1.2, -0.8);
  ctx.lineTo(3.0, -2.8);
  ctx.moveTo(1.2, 0.8);
  ctx.lineTo(3.0, 2.6);
  ctx.stroke();
  ctx.restore();

  // pale carapace highlight
  ctx.strokeStyle = 'rgba(247, 219, 168, 0.42)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(-0.5, 0, 4.2, -2.3, -0.8);
  ctx.stroke();
}

/* —— Geonosis · Reek ————————————————————————————————————
   Massive red-skinned rhino beast with a humped back and three
   curved horns sweeping off its snout. */
function drawReekBody(ctx, e, time) {
  const p = e.phase || 0;
  const lumber = Math.sin(time * 8.5 + p);
  const lumberB = Math.sin(time * 8.5 + p + Math.PI);
  const breathe = Math.sin(time * 3.1 + p);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.save();
  ctx.scale(1.12, 1.12);

  /* short fighting tail */
  ctx.strokeStyle = '#4e1a12';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-14.5, 0);
  ctx.quadraticCurveTo(-20, lumber * 2.0, -24, lumber * 4.2);
  ctx.stroke();
  ctx.fillStyle = '#3a120d';
  ctx.beginPath();
  ctx.ellipse(-24.2, lumber * 4.3, 2.2, 1.6, 0.35, 0, TAU);
  ctx.fill();

  /* four heavy legs, far pair beneath the body */
  const legs = [
    { x: 7.2, y: -5.2, kx: 9.6, ky: -10.0, fx: 11.6, fy: -14.2, s: lumberB, far: true },
    { x: 7.2, y: 5.2, kx: 9.6, ky: 10.0, fx: 11.6, fy: 14.2, s: lumber, far: true },
    { x: -7.8, y: -5.4, kx: -10.6, ky: -10.8, fx: -13.2, fy: -15.2, s: lumber, far: false },
    { x: -7.8, y: 5.4, kx: -10.6, ky: 10.8, fx: -13.2, fy: 15.2, s: lumberB, far: false },
  ];
  for (const leg of legs) {
    const swing = leg.s * 1.4;
    ctx.strokeStyle = leg.far ? '#4a1710' : '#642219';
    ctx.lineWidth = leg.far ? 5.2 : 6.6;
    ctx.beginPath();
    ctx.moveTo(leg.x, leg.y);
    ctx.lineTo(leg.kx + swing * 0.25, leg.ky);
    ctx.lineTo(leg.fx + swing * 0.65, leg.fy);
    ctx.stroke();
    if (!leg.far) {
      ctx.strokeStyle = 'rgba(190, 83, 58, 0.55)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(leg.x + 0.8, leg.y);
      ctx.lineTo(leg.kx + swing * 0.25 + 0.8, leg.ky);
      ctx.stroke();
    }
    // broad three-toed foot
    ctx.fillStyle = leg.far ? '#33100b' : '#45160f';
    ctx.beginPath();
    ctx.ellipse(leg.fx + swing * 0.65, leg.fy, 3.6, 2.8, 0.2 * Math.sign(leg.fy), 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#d6bd94';
    ctx.lineWidth = 0.55;
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(leg.fx + swing * 0.65 + c * 1.3, leg.fy + 1.5 * Math.sign(leg.fy));
      ctx.lineTo(leg.fx + swing * 0.65 + c * 1.6, leg.fy + 3.7 * Math.sign(leg.fy));
      ctx.stroke();
    }
  }

  /* mountainous barrel body */
  const hide = ctx.createRadialGradient(-2, -5, 2, 0, 0, 20);
  hide.addColorStop(0, '#bc503a');
  hide.addColorStop(0.38, '#9a3c2b');
  hide.addColorStop(0.74, '#71271c');
  hide.addColorStop(1, '#45140e');
  ctx.fillStyle = hide;
  ctx.beginPath();
  ctx.moveTo(17.5, 0);
  ctx.bezierCurveTo(16.8, -7.6, 10.5, -12.4, 0.5, -12.8);
  ctx.bezierCurveTo(-9.5, -13.2, -16.6, -9.0, -18.4, -3.8);
  ctx.bezierCurveTo(-19.2, 0, -19.2, 0, -18.4, 3.8);
  ctx.bezierCurveTo(-16.6, 9.0, -9.5, 13.2, 0.5, 12.8);
  ctx.bezierCurveTo(10.5, 12.4, 16.8, 7.6, 17.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#330e09';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // shoulder hump and back ridges
  ctx.fillStyle = 'rgba(206, 91, 65, 0.38)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(5.5, side * 7.7, 8.0, 4.1, side * 0.25, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(56, 15, 9, 0.55)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 4; i++) {
    const x = 4 - i * 4.1;
    ctx.beginPath();
    ctx.moveTo(x, -6.8 + i * 0.2);
    ctx.quadraticCurveTo(x - 1.2, 0, x, 6.8 - i * 0.2);
    ctx.stroke();
  }
  // scarred hide creases
  ctx.strokeStyle = 'rgba(231, 131, 102, 0.26)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(0.5, 0, 12.5, -2.4, -0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-10, -8.2);
  ctx.quadraticCurveTo(-6, -4.6, -2.5, -7.4);
  ctx.stroke();

  // dorsal armour lumps
  ctx.fillStyle = '#5e1c13';
  for (const [x, r] of [[-6, 2.6], [-1, 3.2], [4.5, 2.4]]) {
    ctx.beginPath();
    ctx.ellipse(x, 0, r, r * 0.7, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(210, 104, 78, 0.34)';
    ctx.lineWidth = 0.55;
    ctx.stroke();
  }

  /* broad snout with breathing nostril bumps */
  const snout = ctx.createLinearGradient(13, -6, 26, 6);
  snout.addColorStop(0, '#a94330');
  snout.addColorStop(0.6, '#7d2b1e');
  snout.addColorStop(1, '#4e1710');
  ctx.fillStyle = snout;
  ctx.beginPath();
  ctx.moveTo(13.0, -7.2);
  ctx.quadraticCurveTo(20.0, -8.4, 24.8, -4.3);
  ctx.lineTo(26.2, 0);
  ctx.lineTo(24.8, 4.3);
  ctx.quadraticCurveTo(20.0, 8.4, 13.0, 7.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#35100a';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // mouth line and nostrils
  ctx.strokeStyle = 'rgba(44, 12, 8, 0.9)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(25.3, 0);
  ctx.quadraticCurveTo(20.5, 4.2, 14.0, 3.6);
  ctx.stroke();
  ctx.fillStyle = '#2c0e09';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(23.4, side * 1.7, 1.0, 0.68, side * 0.2, 0, TAU);
    ctx.fill();
  }

  /* three curved snout horns */
  const horn = ctx.createLinearGradient(17, -9, 29, 9);
  horn.addColorStop(0, '#f1dfbd');
  horn.addColorStop(0.55, '#ceb084');
  horn.addColorStop(1, '#80603c');
  ctx.fillStyle = horn;
  const horns = [
    { bx: 21.0, by: 0.0, tx: 31.0, ty: 0.0, w: 3.0 },
    { bx: 19.6, by: -4.2, tx: 27.0, ty: -10.2, w: 2.4 },
    { bx: 19.6, by: 4.2, tx: 27.0, ty: 10.2, w: 2.4 },
  ];
  for (const h of horns) {
    ctx.beginPath();
    ctx.moveTo(h.bx, h.by - h.w * 0.5);
    ctx.quadraticCurveTo(h.bx + (h.tx - h.bx) * 0.52, h.by + (h.ty - h.by) * 0.25 - h.w * 0.45, h.tx, h.ty);
    ctx.quadraticCurveTo(h.bx + (h.tx - h.bx) * 0.45, h.by + (h.ty - h.by) * 0.55 + h.w * 0.45, h.bx, h.by + h.w * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(86, 56, 30, 0.55)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    // growth rings
    ctx.strokeStyle = 'rgba(255, 244, 214, 0.35)';
    ctx.lineWidth = 0.4;
    for (let k = 1; k <= 3; k++) {
      const t = k / 4;
      ctx.beginPath();
      ctx.moveTo(h.bx + (h.tx - h.bx) * t - 0.6, h.by + (h.ty - h.by) * t - h.w * 0.22);
      ctx.lineTo(h.bx + (h.tx - h.bx) * t + 0.6, h.by + (h.ty - h.by) * t + h.w * 0.22);
      ctx.stroke();
    }
  }

  // small deep-set eyes under a brow ridge
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#f5be58';
    ctx.beginPath();
    ctx.ellipse(15.6, side * 5.0, 1.05, 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#211108';
    ctx.beginPath();
    ctx.arc(15.9, side * 5.0, 0.42, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#4a1710';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(13.0, side * 6.3);
    ctx.quadraticCurveTo(15.4, side * 6.8, 17.2, side * 5.5);
    ctx.stroke();
  }

  // dusty breath
  ctx.globalAlpha = 0.18 + Math.max(0, breathe) * 0.1;
  ctx.strokeStyle = 'rgba(255, 198, 148, 0.9)';
  ctx.lineWidth = 0.9;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(26.4, side * 1.4);
    ctx.quadraticCurveTo(29.8, side * 2.6, 32.0, side * 1.0);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/* —— Geonosis · Acklay ————————————————————————————————————
   A towering green-and-tan crustacean horror: six razor claw
   legs, a spined carapace and a wide fanned crest behind the jaw. */
function drawAcklayBody(ctx, e, time) {
  const p = e.phase || 0;
  const scuttle = Math.sin(time * 11 + p);
  const breathe = Math.sin(time * 2.8 + p);
  const pulse = 0.68 + Math.sin(time * 4.2 + p) * 0.32;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.save();
  ctx.scale(1.3, 1.3);

  /* six long segmented claw legs */
  const legSets = [
    { side: -1, bx: 10.5, by: -4.0, len: 29, lift: 0.0, far: true },
    { side: 1, bx: 10.5, by: 4.0, len: 29, lift: 1.9, far: true },
    { side: -1, bx: 1.0, by: -5.2, len: 33, lift: 1.1, far: false },
    { side: 1, bx: 1.0, by: 5.2, len: 33, lift: 3.0, far: false },
    { side: -1, bx: -8.0, by: -4.4, len: 27, lift: 2.2, far: false },
    { side: 1, bx: -8.0, by: 4.4, len: 27, lift: 0.7, far: false },
  ];
  for (const leg of legSets) {
    const side = leg.side;
    const step = Math.sin(time * 11 + p + leg.lift) * 2.6;
    const hipX = leg.bx;
    const hipY = leg.by;
    const kneeX = leg.bx + 7 + step * 0.45;
    const kneeY = side * (11 + leg.len * 0.18);
    const ankleX = leg.bx - 5 - step * 0.3;
    const ankleY = side * (leg.len * 0.72);
    const clawX = ankleX - 10 - step * 0.5;
    const clawY = side * (leg.len * 0.92);
    const dark = leg.far;

    ctx.strokeStyle = dark ? '#2d3f24' : '#456032';
    ctx.lineWidth = dark ? 3.5 : 4.3;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();
    // lit tan underside
    ctx.strokeStyle = dark ? 'rgba(140, 153, 101, 0.35)' : 'rgba(214, 206, 152, 0.6)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX - 0.7, kneeY);
    ctx.lineTo(ankleX - 0.7, ankleY);
    ctx.stroke();
    // joints
    ctx.fillStyle = dark ? '#24351d' : '#374d28';
    for (const [jx, jy, jr] of [[kneeX, kneeY, 2.0], [ankleX, ankleY, 1.55]]) {
      ctx.beginPath();
      ctx.arc(jx, jy, jr, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(193, 192, 136, 0.38)';
      ctx.lineWidth = 0.45;
      ctx.stroke();
    }
    // hooked razor claw
    ctx.fillStyle = '#e6dfb2';
    ctx.beginPath();
    ctx.moveTo(ankleX, ankleY);
    ctx.quadraticCurveTo(ankleX - 4.6, ankleY + side * 1.6, clawX, clawY);
    ctx.quadraticCurveTo(ankleX - 3.7, ankleY - side * 2.3, ankleX, ankleY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5f542f';
    ctx.lineWidth = 0.55;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 226, 0.55)';
    ctx.beginPath();
    ctx.moveTo(ankleX - 1.0, ankleY);
    ctx.lineTo(clawX + 0.8, clawY);
    ctx.lineTo(clawX - 0.4, clawY);
    ctx.closePath();
    ctx.fill();
  }

  /* broad crustacean body in mottled green and tan */
  const shell = ctx.createRadialGradient(-2, -5, 2, 0, 0, 23);
  shell.addColorStop(0, '#91a95c');
  shell.addColorStop(0.32, '#6f8a45');
  shell.addColorStop(0.68, '#4c6332');
  shell.addColorStop(1, '#2b3b1e');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.moveTo(20.0, 0);
  ctx.bezierCurveTo(19.0, -8.8, 11.0, -14.6, 0.0, -15.0);
  ctx.bezierCurveTo(-10.5, -15.4, -18.5, -10.4, -20.0, -4.2);
  ctx.bezierCurveTo(-20.8, 0, -20.8, 0, -20.0, 4.2);
  ctx.bezierCurveTo(-18.5, 10.4, -10.5, 15.4, 0.0, 15.0);
  ctx.bezierCurveTo(11.0, 14.6, 19.0, 8.8, 20.0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1b2914';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // pale underbelly showing at the flanks
  const belly = ctx.createLinearGradient(0, 12, 0, -12);
  belly.addColorStop(0, 'rgba(213, 203, 143, 0.36)');
  belly.addColorStop(0.5, 'rgba(213, 203, 143, 0.05)');
  belly.addColorStop(1, 'rgba(213, 203, 143, 0.36)');
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(-1, 0, 14.5, 8.2, 0, 0, TAU);
  ctx.fill();

  // overlapping carapace plates
  for (let i = 0; i < 5; i++) {
    const x = 6.5 - i * 4.6;
    const w = 4.6 - i * 0.36;
    const h = 11.4 - i * 0.8;
    ctx.beginPath();
    ctx.moveTo(x - w, -h);
    ctx.quadraticCurveTo(x + w * 0.9, 0, x - w, h);
    ctx.quadraticCurveTo(x + w * 0.35, 0, x - w, -h);
    ctx.closePath();
    const pg = ctx.createLinearGradient(x - w, 0, x + w, 0);
    pg.addColorStop(0, i % 2 ? '#7d9750' : '#6d8644');
    pg.addColorStop(1, '#3e5229');
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(27, 41, 20, 0.65)';
    ctx.lineWidth = 0.65;
    ctx.stroke();
  }

  // dorsal spines
  ctx.fillStyle = '#d7cc92';
  for (const [sx, sy, sr] of [[5, -8.6, 2.6], [-1, -10.0, 3.0], [-7, -8.8, 2.4], [5, 8.6, 2.6], [-1, 10.0, 3.0], [-7, 8.8, 2.4]]) {
    ctx.beginPath();
    ctx.moveTo(sx - 1.5, sy);
    ctx.lineTo(sx, sy + Math.sign(sy) * sr);
    ctx.lineTo(sx + 1.5, sy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(84, 78, 44, 0.55)';
    ctx.lineWidth = 0.4;
    ctx.stroke();
  }

  // mottled shell markings
  ctx.fillStyle = 'rgba(90, 112, 54, 0.5)';
  for (let i = 0; i < 9; i++) {
    const a = i * 1.7 + p;
    const rr = 4.5 + (i % 3) * 2.8;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * rr, Math.sin(a) * rr * 0.7, 1.7, 1.0, a, 0, TAU);
    ctx.fill();
  }

  /* fanned crest sweeping back from the head */
  ctx.save();
  ctx.translate(12.0, 0);
  ctx.rotate(breathe * 0.025);
  for (let i = 0; i < 9; i++) {
    const t = (i / 8) * 2 - 1;
    const spread = t * 1.05;
    const len = 14.5 - Math.abs(t) * 4.2;
    ctx.save();
    ctx.rotate(spread * 0.72);
    const fg = ctx.createLinearGradient(0, 0, len, 0);
    fg.addColorStop(0, 'rgba(110, 132, 68, 0.95)');
    fg.addColorStop(0.62, 'rgba(176, 174, 110, 0.86)');
    fg.addColorStop(1, 'rgba(222, 210, 146, 0.2)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(0, -1.1);
    ctx.lineTo(len, -0.25);
    ctx.lineTo(len - 1.4, 0.7);
    ctx.lineTo(0, 1.1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(41, 57, 27, 0.75)';
    ctx.lineWidth = 0.45;
    ctx.stroke();
    // barb along the crest spine
    ctx.fillStyle = '#e5d9a2';
    ctx.beginPath();
    ctx.moveTo(len * 0.55, -0.9);
    ctx.lineTo(len * 0.58, -2.8);
    ctx.lineTo(len * 0.68, -0.7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  /* fanged head and manipulator mandibles */
  const head = ctx.createLinearGradient(17, -8, 32, 8);
  head.addColorStop(0, '#8da65a');
  head.addColorStop(0.48, '#637d3f');
  head.addColorStop(1, '#354725');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.moveTo(16.0, -8.0);
  ctx.quadraticCurveTo(25.5, -9.6, 30.0, -4.2);
  ctx.lineTo(32.2, 0);
  ctx.lineTo(30.0, 4.2);
  ctx.quadraticCurveTo(25.5, 9.6, 16.0, 8.0);
  ctx.quadraticCurveTo(13.2, 0, 16.0, -8.0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1c2a15';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // pointed rostrum
  ctx.fillStyle = '#d9cf98';
  ctx.beginPath();
  ctx.moveTo(30.0, -2.0);
  ctx.lineTo(35.8, 0);
  ctx.lineTo(30.0, 2.0);
  ctx.closePath();
  ctx.fill();

  // four glowing eyes
  for (const side of [-1, 1]) {
    for (const [ex, ey, er] of [[23.5, side * 4.0, 1.5], [20.4, side * 5.6, 1.1]]) {
      ctx.save();
      ctx.shadowColor = 'rgba(222, 246, 120, 0.9)';
      ctx.shadowBlur = 7 * pulse;
      ctx.fillStyle = `rgba(226, 246, 134, ${0.8 + pulse * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(ex, ey, er, er * 0.72, side * 0.2, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#1b230d';
      ctx.beginPath();
      ctx.ellipse(ex + 0.25, ey, er * 0.34, er * 0.55, 0, 0, TAU);
      ctx.fill();
    }
  }

  // mandibles and fangs
  ctx.strokeStyle = '#d9cf98';
  ctx.lineWidth = 1.6;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(29.4, side * 2.5);
    ctx.quadraticCurveTo(34.4, side * 5.2, 32.0, side * 8.2);
    ctx.stroke();
    ctx.fillStyle = '#f2e8bc';
    ctx.beginPath();
    ctx.moveTo(31.4, side * 7.5);
    ctx.lineTo(32.4, side * 9.8);
    ctx.lineTo(30.4, side * 9.0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e9dfb0';
  for (let i = 0; i < 4; i++) {
    const x = 28.5 - i * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 2.0);
    ctx.lineTo(x - 0.8, 4.0);
    ctx.lineTo(x + 0.5, 4.2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, -2.0);
    ctx.lineTo(x - 0.8, -4.0);
    ctx.lineTo(x + 0.5, -4.2);
    ctx.closePath();
    ctx.fill();
  }

  // shell highlight
  ctx.strokeStyle = 'rgba(222, 232, 154, 0.4)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(-1, 0, 12.6, -2.5, -0.9);
  ctx.stroke();
  ctx.restore();
}

/* —— Endor · stormtrooper —— */
function drawStormtrooperBody(ctx, e, time) {
  const walk = Math.sin(time * 10.5 + (e.phase || 0)) * 1.15;

  // legs
  ctx.strokeStyle = '#7d888a';
  ctx.lineWidth = 2.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -4.4);
  ctx.lineTo(-8 + walk, -9.4);
  ctx.lineTo(-4 + walk, -13.2);
  ctx.moveTo(-3, 4.4);
  ctx.lineTo(-8 - walk, 9.4);
  ctx.lineTo(-4 - walk, 13.2);
  ctx.stroke();
  ctx.fillStyle = '#eff3f1';
  roundRect(ctx, -7 + walk, -14.8, 6, 2.8, 1.1);
  ctx.fill();
  roundRect(ctx, -7 - walk, 12, 6, 2.8, 1.1);
  ctx.fill();

  // torso
  const g = ctx.createLinearGradient(0, -8, 0, 8);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, '#d8dedb');
  g.addColorStop(1, '#929c98');
  ctx.fillStyle = g;
  roundRect(ctx, -8, -6.6, 14, 13.2, 3.6);
  ctx.fill();
  ctx.strokeStyle = '#5d6864';
  ctx.lineWidth = 1;
  ctx.stroke();
  // chest plate
  ctx.fillStyle = '#f2f5f2';
  roundRect(ctx, -5, -4.8, 8.4, 9.6, 2.2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(78, 91, 86, 0.65)';
  ctx.lineWidth = 0.65;
  ctx.stroke();
  // abdomen ridges
  ctx.strokeStyle = 'rgba(76, 89, 84, 0.55)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-4.6, 1.8 + i * 1.7);
    ctx.lineTo(2.6, 1.8 + i * 1.7);
    ctx.stroke();
  }
  // belt
  ctx.fillStyle = '#5b6662';
  ctx.fillRect(-6.2, -1.3, 9.8, 2.6);
  ctx.fillStyle = '#e6ebe8';
  ctx.fillRect(-3.2, -1.3, 2, 2.6);
  // shoulder pauldron detail
  ctx.fillStyle = '#cfd7d3';
  roundRect(ctx, -7.8, -7, 4.2, 3.2, 1.2);
  ctx.fill();

  // helmet
  const hg = ctx.createLinearGradient(4, -5, 14, 5);
  hg.addColorStop(0, '#ffffff');
  hg.addColorStop(0.55, '#e2e8e5');
  hg.addColorStop(1, '#a7b2ae');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(5, -5);
  ctx.lineTo(10.4, -4.6);
  ctx.quadraticCurveTo(14.8, -2.8, 14.8, 0);
  ctx.quadraticCurveTo(14.8, 2.8, 10.4, 4.6);
  ctx.lineTo(5, 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5f6b66';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // black eye lenses
  ctx.fillStyle = '#20282a';
  ctx.beginPath();
  ctx.ellipse(10.1, -1.8, 2.1, 1.45, -0.2, 0, TAU);
  ctx.ellipse(10.1, 1.8, 2.1, 1.45, 0.2, 0, TAU);
  ctx.fill();
  // frown vents
  ctx.strokeStyle = '#4b5652';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(11.1, 0.25);
  ctx.lineTo(12.7, 0.25);
  ctx.moveTo(11.1, -0.25);
  ctx.lineTo(12.7, -0.25);
  ctx.stroke();
  // helmet ridge
  ctx.strokeStyle = '#8d9994';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(6.2, -4.6);
  ctx.lineTo(8.2, -5.6);
  ctx.lineTo(9.2, -4.9);
  ctx.stroke();

  // E-11 blaster
  ctx.fillStyle = '#252d2f';
  roundRect(ctx, 7.2, 2.8, 13.6, 1.5, 0.6);
  ctx.fill();
  ctx.fillStyle = '#d9e0dd';
  roundRect(ctx, 8.2, 1.7, 5, 3.5, 1.2);
  ctx.fill();
  ctx.strokeStyle = '#8d9994';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(9.1, 2.6);
  ctx.lineTo(20.1, 2.6);
  ctx.stroke();
}

/* —— Endor · scout trooper on speeder bike —— */
function drawBikerScoutBody(ctx, e, time) {
  const lean = Math.sin(time * 7 + (e.phase || 0)) * 0.6;

  // engine trail
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const tg = ctx.createLinearGradient(-12, 0, -34, 0);
  tg.addColorStop(0, 'rgba(138, 224, 255, 0.55)');
  tg.addColorStop(1, 'rgba(100, 200, 255, 0)');
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(-11, -2.4);
  ctx.lineTo(-34, 0);
  ctx.lineTo(-11, 2.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // rear engine block
  ctx.fillStyle = '#4d5a5e';
  roundRect(ctx, -15, -4.8, 8, 9.6, 2.8);
  ctx.fill();
  ctx.strokeStyle = '#232c2e';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // engine nozzles
  ctx.fillStyle = 'rgba(156, 232, 255, 0.95)';
  ctx.shadowColor = 'rgba(130, 220, 255, 0.95)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(-14.8, -2.1, 1.1, 0, TAU);
  ctx.arc(-14.8, 2.1, 1.1, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;

  // long speeder chassis
  const g = ctx.createLinearGradient(-12, -3.2, 20, 3.2);
  g.addColorStop(0, '#9aa9ad');
  g.addColorStop(0.45, '#e2e9e9');
  g.addColorStop(1, '#7d8d91');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-10, -5.4);
  ctx.lineTo(10, -3.2);
  ctx.lineTo(20, -1.1);
  ctx.lineTo(20, 1.1);
  ctx.lineTo(10, 3.2);
  ctx.lineTo(-10, 5.4);
  ctx.quadraticCurveTo(-13, 0, -10, -5.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#465358';
  ctx.lineWidth = 1;
  ctx.stroke();
  // central stripe
  ctx.fillStyle = '#6f7f83';
  roundRect(ctx, -9, -1.1, 26, 2.2, 1);
  ctx.fill();
  // forward steering vanes
  ctx.fillStyle = '#c7d2d4';
  ctx.beginPath();
  ctx.moveTo(17, -1.2);
  ctx.lineTo(26, -5 + lean);
  ctx.lineTo(23.5, 0);
  ctx.lineTo(26, 5 - lean);
  ctx.lineTo(17, 1.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4d5b5f';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // handlebars
  ctx.strokeStyle = '#313b3e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(7, -2.2);
  ctx.lineTo(9, -5.4);
  ctx.moveTo(7, 2.2);
  ctx.lineTo(9, 5.4);
  ctx.stroke();

  // rider in scout armor
  ctx.fillStyle = '#dbe4e4';
  roundRect(ctx, -5, -4.6, 9.6, 9.2, 3.2);
  ctx.fill();
  ctx.strokeStyle = '#69787c';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // back plate
  ctx.fillStyle = '#8b9a9d';
  roundRect(ctx, -6.6, -3.8, 3.6, 7.6, 1.4);
  ctx.fill();
  // arms to bars
  ctx.strokeStyle = '#d3dedf';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1.5, -3.4);
  ctx.lineTo(7.6, -4.8);
  ctx.moveTo(1.5, 3.4);
  ctx.lineTo(7.6, 4.8);
  ctx.stroke();
  // scout helmet
  const hg = ctx.createLinearGradient(2, -4.5, 11, 4.5);
  hg.addColorStop(0, '#f2f6f5');
  hg.addColorStop(1, '#aebcbe');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(2.6, -4.4);
  ctx.lineTo(8.4, -3.8);
  ctx.quadraticCurveTo(11, -1.8, 11, 0);
  ctx.quadraticCurveTo(11, 1.8, 8.4, 3.8);
  ctx.lineTo(2.6, 4.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c6c70';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // visor band
  ctx.fillStyle = '#1c2528';
  roundRect(ctx, 6.2, -2.4, 3.8, 4.8, 1.5);
  ctx.fill();
  ctx.fillStyle = 'rgba(135, 225, 255, 0.55)';
  roundRect(ctx, 6.7, -1.8, 2.8, 1.1, 0.4);
  ctx.fill();
  // blaster held at side
  ctx.fillStyle = '#283033';
  roundRect(ctx, 0, 4.4, 11, 1.3, 0.5);
  ctx.fill();
}

/* —— Endor · storm commando —— */
function drawCommandoBody(ctx, e, time) {
  const walk = Math.sin(time * 9 + (e.phase || 0)) * 1.2;

  // legs
  ctx.strokeStyle = '#1d2225';
  ctx.lineWidth = 3.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -4.6);
  ctx.lineTo(-8 + walk, -9.6);
  ctx.lineTo(-4 + walk, -13.4);
  ctx.moveTo(-3, 4.6);
  ctx.lineTo(-8 - walk, 9.6);
  ctx.lineTo(-4 - walk, 13.4);
  ctx.stroke();
  ctx.fillStyle = '#0f1214';
  roundRect(ctx, -7.4 + walk, -15.2, 6.6, 3, 1.1);
  ctx.fill();
  roundRect(ctx, -7.4 - walk, 12.2, 6.6, 3, 1.1);
  ctx.fill();

  // armored kama
  ctx.fillStyle = '#272d31';
  ctx.beginPath();
  ctx.moveTo(-6.4, -4.8);
  ctx.lineTo(-12.6, -8.4);
  ctx.lineTo(-10.2, -1);
  ctx.lineTo(-12.2, 5.2);
  ctx.lineTo(-6.2, 4.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0b0d0f';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // torso
  const g = ctx.createLinearGradient(0, -8, 0, 8);
  g.addColorStop(0, '#727a80');
  g.addColorStop(0.5, '#41474c');
  g.addColorStop(1, '#1c2023');
  ctx.fillStyle = g;
  roundRect(ctx, -8, -7, 14, 14, 3.8);
  ctx.fill();
  ctx.strokeStyle = '#0c0e10';
  ctx.lineWidth = 1;
  ctx.stroke();
  // chest armor
  ctx.fillStyle = '#4d545a';
  roundRect(ctx, -5, -5, 8.8, 10, 2.2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10, 12, 14, 0.8)';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  // red sigil
  ctx.fillStyle = '#b3342a';
  ctx.beginPath();
  ctx.arc(0.6, 0, 1.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#ff6a54';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.arc(0.6, 0, 2.4, 0, TAU);
  ctx.stroke();
  // heavy shoulder pauldron
  ctx.fillStyle = '#2a3034';
  roundRect(ctx, -6.8, -10.2, 9.4, 4.4, 1.6);
  ctx.fill();
  ctx.strokeStyle = '#0a0c0d';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.fillStyle = '#a83a2c';
  ctx.fillRect(-1, -9.7, 2.4, 1);

  // backpack and antenna
  ctx.fillStyle = '#1c2124';
  roundRect(ctx, -12.2, -5.4, 5, 10.8, 1.7);
  ctx.fill();
  ctx.strokeStyle = '#080a0b';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 86, 68, 0.8)';
  ctx.fillRect(-11.4, -4, 1.3, 8);
  ctx.strokeStyle = '#7c878c';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-10.6, -5.2);
  ctx.lineTo(-14.6, -11.2);
  ctx.stroke();

  // angular commando helmet
  const hg = ctx.createLinearGradient(4, -5, 14, 5);
  hg.addColorStop(0, '#5b6369');
  hg.addColorStop(0.55, '#343a3f');
  hg.addColorStop(1, '#171b1e');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(4.4, -5.1);
  ctx.lineTo(9.8, -4.9);
  ctx.lineTo(14.6, -2.6);
  ctx.lineTo(14.6, 2.6);
  ctx.lineTo(9.8, 4.9);
  ctx.lineTo(4.4, 5.1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#090b0c';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // red visor strip
  ctx.fillStyle = '#ff5644';
  ctx.shadowColor = 'rgba(255, 76, 54, 0.95)';
  ctx.shadowBlur = 7;
  roundRect(ctx, 9, -1.3, 5.4, 2.6, 0.9);
  ctx.fill();
  ctx.shadowBlur = 0;
  // brow plate
  ctx.fillStyle = '#22282c';
  roundRect(ctx, 7, -4.4, 5.4, 1.4, 0.6);
  ctx.fill();
  // respirator
  ctx.strokeStyle = '#5c676d';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(6.4, 3.8);
  ctx.quadraticCurveTo(4.4, 6.6, 1.2, 5.8);
  ctx.stroke();

  // long heavy blaster
  ctx.fillStyle = '#101416';
  roundRect(ctx, 6.6, 2.8, 16.8, 1.7, 0.7);
  ctx.fill();
  ctx.fillStyle = '#3d454a';
  roundRect(ctx, 7.6, 1.6, 6.2, 4, 1.3);
  ctx.fill();
  ctx.fillStyle = '#ff7b62';
  ctx.shadowColor = 'rgba(255, 100, 76, 0.9)';
  ctx.shadowBlur = 4;
  roundRect(ctx, 21.4, 2.7, 2.4, 1.8, 0.6);
  ctx.fill();
  ctx.shadowBlur = 0;
}

/* —— Endor · AT-ST commander —— */
function drawCommandWalkerBody(ctx, e, time) {
  const walk = Math.sin(time * 6.4 + (e.phase || 0)) * 2.9;
  const pulse = 0.75 + Math.sin(time * 4 + (e.phase || 0)) * 0.25;
  ctx.save();
  ctx.scale(1.12, 1.12);

  // heavy armored legs
  ctx.strokeStyle = '#242d30';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-4, side * 4);
    ctx.lineTo(-12 + walk * 0.5, side * 10.8);
    ctx.lineTo(-4 + walk, side * 16.5);
    ctx.stroke();
    ctx.fillStyle = '#59686c';
    ctx.beginPath();
    ctx.arc(-12 + walk * 0.5, side * 10.8, 2.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#354044';
    roundRect(ctx, -9 + walk, side * 16.5 - 2, 9, 4, 1.5);
    ctx.fill();
    // leg armor plate
    ctx.fillStyle = '#6d7c80';
    roundRect(ctx, -9 + walk * 0.5, side * 12.2 - 1.2, 6.4, 2.4, 0.8);
    ctx.fill();
  }
  // hip block
  ctx.fillStyle = '#3d4a4e';
  roundRect(ctx, -11, -6, 10, 12, 3.4);
  ctx.fill();

  // wide command hull
  const g = ctx.createLinearGradient(0, -11, 0, 11);
  g.addColorStop(0, '#9aa9ad');
  g.addColorStop(0.45, '#65757a');
  g.addColorStop(1, '#354145');
  ctx.fillStyle = g;
  roundRect(ctx, -9, -10, 19, 20, 5);
  ctx.fill();
  ctx.strokeStyle = '#1c2427';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  // extra command armor
  ctx.fillStyle = '#566569';
  roundRect(ctx, -7, -12.4, 12.6, 4.4, 1.6);
  ctx.fill();
  ctx.strokeStyle = '#1b2325';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 0.8;
  roundRect(ctx, -7.2, -7.8, 13.4, 4.4, 1.4);
  ctx.stroke();
  roundRect(ctx, -7.2, 3.4, 13.4, 4.4, 1.4);
  ctx.stroke();
  // side pods
  ctx.fillStyle = '#465458';
  roundRect(ctx, -2, -13.4, 6, 3.4, 1.2);
  ctx.fill();
  roundRect(ctx, -2, 10, 6, 3.4, 1.2);
  ctx.fill();
  // command dish
  ctx.strokeStyle = '#79898d';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-5, -12);
  ctx.lineTo(-8, -19);
  ctx.stroke();
  ctx.fillStyle = '#a7b5b8';
  ctx.beginPath();
  ctx.ellipse(-9, -20, 4.2, 2, -0.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#4a575b';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 92, 64, ${pulse})`;
  ctx.shadowColor = 'rgba(255, 80, 54, 0.95)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(-8.4, -19.6, 1, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  // tall antenna
  ctx.strokeStyle = '#b7c3c5';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-1, -12.4);
  ctx.lineTo(2.4, -21);
  ctx.stroke();
  ctx.fillStyle = '#ffb35f';
  ctx.beginPath();
  ctx.arc(2.4, -21, 1.2, 0, TAU);
  ctx.fill();

  // command head with twin long cannons
  const hg = ctx.createLinearGradient(6, -7, 20, 7);
  hg.addColorStop(0, '#a7b5b8');
  hg.addColorStop(1, '#4e5c60');
  ctx.fillStyle = hg;
  roundRect(ctx, 8, -7.4, 11.4, 14.8, 3.6);
  ctx.fill();
  ctx.strokeStyle = '#1d2528';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // red commander visor
  ctx.fillStyle = `rgba(255, 74, 60, ${pulse})`;
  ctx.shadowColor = 'rgba(255, 60, 48, 0.95)';
  ctx.shadowBlur = 8;
  roundRect(ctx, 12.8, -4.2, 5.2, 2.6, 0.9);
  ctx.fill();
  roundRect(ctx, 12.8, 1.6, 5.2, 2.6, 0.9);
  ctx.fill();
  ctx.shadowBlur = 0;
  // twin long-barrel chin guns
  ctx.fillStyle = '#222b2e';
  roundRect(ctx, 16, -4, 12, 1.9, 0.8);
  ctx.fill();
  roundRect(ctx, 16, 2.1, 12, 1.9, 0.8);
  ctx.fill();
  ctx.fillStyle = '#69797d';
  roundRect(ctx, 15, -4.8, 4.2, 3.2, 1);
  ctx.fill();
  roundRect(ctx, 15, 1.6, 4.2, 3.2, 1);
  ctx.fill();
  // chin armor
  ctx.fillStyle = '#57666a';
  roundRect(ctx, 10, 5.4, 7, 2.2, 0.8);
  ctx.fill();
  ctx.restore();
}

/* ============================================================
   PROJECTILES & PARTICLES & EFFECTS
   ============================================================ */

export function drawProjectile(ctx, p, S) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle || 0);
  if (p.kind === 'bullet') {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255, 205, 100, 0.9)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(2, 0);
    ctx.stroke();
    ctx.fillStyle = '#fff2c0';
    ctx.beginPath();
    ctx.arc(2, 0, 1.7, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 180, 80, 0.25)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(-2, 0);
    ctx.stroke();
  } else if (p.kind === 'rocket') {
    ctx.fillStyle = '#4e4a43';
    roundRect(ctx, -6, -2.2, 12, 4.4, 2);
    ctx.fill();
    ctx.fillStyle = '#d98d5a';
    ctx.beginPath();
    ctx.moveTo(5, -2.2);
    ctx.lineTo(9, 0);
    ctx.lineTo(5, 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6d675c';
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(-7, -4);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-7, 4);
    ctx.lineTo(-4, 2);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(-8, 0, 0, -8, 0, 8 * S);
    g.addColorStop(0, 'rgba(255, 230, 160, 1)');
    g.addColorStop(0.4, 'rgba(255, 140, 60, 0.8)');
    g.addColorStop(1, 'rgba(255, 80, 30, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else if (p.kind === 'ion') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hue = TOWERS[p.towerType]?.color || '#78e6ff';
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 13);
    g.addColorStop(0, 'rgba(240, 255, 255, 1)');
    g.addColorStop(0.28, `${hue}e6`);
    g.addColorStop(1, `${hue}00`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `${hue}bf`;
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const a = p.spin + i * 2.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 2, Math.sin(a) * 2);
      ctx.lineTo(Math.cos(a + 0.7) * 6, Math.sin(a + 0.7) * 6);
      ctx.lineTo(Math.cos(a + 1.1) * 4, Math.sin(a + 1.1) * 4);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/* Animated storm weather overlay. Currently used by Kamino's rain, but
   keyed off the theme so other planets can add weather without new hooks. */
export function drawWeather(ctx, w, h, time, S, theme) {
  const amb = theme && theme.ambient;
  if (!amb || amb.mode !== 'rain') return;
  ctx.save();

  // distant sheet lightning
  const flash = Math.pow(Math.max(0, Math.sin(time * 0.62 + 0.9)), 28);
  if (flash > 0.004) {
    ctx.fillStyle = `rgba(186, 232, 255, ${0.16 * flash})`;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.lineCap = 'round';
  const layers = [
    { count: 150, speed: 640, len: 15, alpha: 0.20, width: 1.0, drift: 64, slant: 0.24 },
    { count: 100, speed: 940, len: 27, alpha: 0.28, width: 1.5, drift: 96, slant: 0.3 },
  ];
  for (const layer of layers) {
    ctx.strokeStyle = 'rgba(198, 232, 248, 1)';
    ctx.lineWidth = layer.width * S;
    for (let i = 0; i < layer.count; i++) {
      const seed = i * 97.13 + layer.count * 7.3;
      const spanX = w + 260 * S;
      const x = (seed * 3.7 + time * layer.drift) % spanX - 130 * S;
      const y = (seed * 7.9 + time * layer.speed) % (h + 200 * S) - 100 * S;
      const len = layer.len * S;
      ctx.globalAlpha = layer.alpha * (0.65 + ((i * 17) % 7) / 10);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - layer.slant * len, y - len);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawParticles(ctx, particles, waterOnly = false) {
  ctx.save();
  for (const p of particles) {
    if (waterOnly !== (p.kind === 'waterTrail')) continue;
    const life = p.life / p.max;
    if (life <= 0) continue;
    ctx.globalAlpha = Math.min(1, life * 1.4);
    if (p.kind === 'waterTrail') {
      const pulse = 0.92 + Math.sin((1 - life) * 9 + p.x * 0.04) * 0.08;
      const rx = p.size * (1.45 + (1 - life) * 0.55) * pulse;
      const ry = p.size * 0.62 * pulse;
      const fade = Math.min(0.9, life * 0.95);

      // Soft churned pool with a pale foam core.
      ctx.globalAlpha = fade * 0.68;
      const pool = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rx);
      pool.addColorStop(0, 'rgba(210, 252, 255, 0.9)');
      pool.addColorStop(0.42, 'rgba(98, 214, 240, 0.72)');
      pool.addColorStop(1, 'rgba(48, 142, 184, 0)');
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rx, ry, 0, 0, TAU);
      ctx.fill();

      ctx.globalAlpha = fade * 0.82;
      ctx.fillStyle = 'rgba(226, 253, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rx * 0.34, ry * 0.42, 0, 0, TAU);
      ctx.fill();

      // Two expanding rings sell the ripple as the pool fades out.
      ctx.lineWidth = Math.max(0.8, p.size * 0.06);
      ctx.strokeStyle = 'rgba(226, 253, 255, 0.95)';
      ctx.globalAlpha = fade * 0.85;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rx * 0.66, ry * 0.7, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(128, 226, 247, 0.75)';
      ctx.globalAlpha = fade * 0.55;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rx * 0.96, ry * 0.94, 0, 0, TAU);
      ctx.stroke();

      // Leading glint keeps the newest edge of the wake crisp.
      ctx.strokeStyle = '#ecffff';
      ctx.globalAlpha = Math.min(0.9, life * 1.2);
      ctx.lineWidth = Math.max(0.7, p.size * 0.045);
      ctx.beginPath();
      ctx.ellipse(p.x - p.size * 0.12, p.y - p.size * 0.08, rx * 0.56, ry * 0.48, 0, Math.PI * 1.08, Math.PI * 1.78);
      ctx.stroke();
    } else if (p.glow) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
      g.addColorStop(0, p.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 3, 0, TAU);
      ctx.fill();
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.square) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      } else {
        ctx.arc(p.x, p.y, p.size * Math.max(0.25, life), 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawEffects(ctx, effects, time) {
  for (const fx of effects) {
    const life = clamp(fx.life / fx.max, 0, 1);
    ctx.save();
    if (fx.kind === 'ring') {
      const t = 1 - life;
      const r = fx.r + (fx.maxR - fx.r) * (1 - Math.pow(1 - t, 2));
      ctx.globalAlpha = life * (fx.alpha ?? 0.8);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = Math.max(1, fx.width * life);
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, TAU);
      ctx.stroke();
      if (fx.fill) {
        const g = ctx.createRadialGradient(fx.x, fx.y, r * 0.2, fx.x, fx.y, r);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.8, fx.fill);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, r, 0, TAU);
        ctx.fill();
      }
    } else if (fx.kind === 'beam') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = life;
      ctx.strokeStyle = fx.color;
      ctx.lineCap = 'round';
      ctx.shadowColor = fx.color;
      ctx.shadowBlur = 12;
      ctx.lineWidth = fx.width * (0.5 + life * 0.5);
      ctx.beginPath();
      ctx.moveTo(fx.x1, fx.y1);
      ctx.lineTo(fx.x2, fx.y2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = Math.max(1, fx.width * 0.25);
      ctx.beginPath();
      ctx.moveTo(fx.x1, fx.y1);
      ctx.lineTo(fx.x2, fx.y2);
      ctx.stroke();
    } else if (fx.kind === 'arc') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = life;
      ctx.shadowColor = fx.color;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = fx.width || 2;
      ctx.beginPath();
      const pts = fx.points;
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    } else if (fx.kind === 'slash') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = life * 0.8;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = fx.width || 3;
      ctx.shadowColor = fx.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.r, fx.a0 + (1 - life) * 0.7, fx.a1 + (1 - life) * 0.7);
      ctx.stroke();
    } else if (fx.kind === 'flame') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = life * 0.9;
      ctx.translate(fx.x, fx.y);
      ctx.rotate(fx.angle || 0);
      const cone = fx.cone || 0.72;
      const g = ctx.createRadialGradient(0, 0, 3, 0, 0, fx.r);
      g.addColorStop(0, 'rgba(255, 250, 214, 0.95)');
      g.addColorStop(0.3, 'rgba(255, 186, 74, 0.72)');
      g.addColorStop(0.7, 'rgba(255, 108, 34, 0.36)');
      g.addColorStop(1, 'rgba(255, 60, 16, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, fx.r, -cone, cone);
      ctx.closePath();
      ctx.fill();
      // licking tongues of flame
      ctx.strokeStyle = 'rgba(255, 226, 150, 0.72)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const a = (i - 1) * cone * 0.62 + Math.sin(time * 18 + i) * 0.05;
        const rr = fx.r * (0.55 + ((i + time * 6) % 3) * 0.12);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        ctx.stroke();
      }
    } else if (fx.kind === 'flash') {
      ctx.globalAlpha = life * 0.55;
      const g = ctx.createRadialGradient(fx.x, fx.y, 0, fx.x, fx.y, fx.r);
      g.addColorStop(0, fx.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.r, 0, TAU);
      ctx.fill();
    } else if (fx.kind === 'text') {
      ctx.globalAlpha = life;
      ctx.fillStyle = fx.color;
      ctx.font = `800 ${fx.size || 12}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(fx.text, fx.x, fx.y - (1 - life) * 22);
    }
    ctx.restore();
  }
}

export function drawAura(ctx, tower, S, time) {
  const t = TOWERS[tower.type];
  if (!t) return;
  const r = tower.range || 86;
  const color = t.effectColor || '#8fd6ff';
  ctx.save();
  ctx.globalAlpha = 0.5;
  const pulse = 1 + Math.sin(time * 2 + (tower.phase || 0)) * 0.02;
  const g = ctx.createRadialGradient(tower.x, tower.y, r * 0.2, tower.x, tower.y, r * pulse);
  g.addColorStop(0, `${color}08`);
  g.addColorStop(0.8, `${color}12`);
  g.addColorStop(1, `${color}30`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(tower.x, tower.y, r * pulse, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = `${color}66`;
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 6]);
  ctx.lineDashOffset = time * 14;
  ctx.beginPath();
  ctx.arc(tower.x, tower.y, r, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

export function drawPreview(ctx, type, x, y, valid, time, S, theme = 'desert') {
  const def = TOWERS[type];
  if (!def) return;
  ctx.save();
  ctx.globalAlpha = 0.55;
  drawRange(ctx, x, y, def.range[0] * S, valid ? '#9ee6a3' : '#ff7766', 0.85);
  ctx.globalAlpha = 1;
  const fake = {
    x, y, type, level: 1, angle: -Math.PI / 2 + Math.sin(time * 0.8) * 0.25,
    recoil: 0, phase: 0,
  };
  if (!valid) {
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.filter = 'sepia(0.5) saturate(1.4) hue-rotate(-30deg)';
    drawTower(ctx, fake, time, S, false, 0.85, theme);
    ctx.filter = 'none';
    ctx.restore();
    // red slash mark
    ctx.strokeStyle = 'rgba(255, 90, 70, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 8);
    ctx.lineTo(x + 8, y + 8);
    ctx.moveTo(x + 8, y - 8);
    ctx.lineTo(x - 8, y + 8);
    ctx.stroke();
  } else {
    drawTower(ctx, fake, time, S, false, 0.8, theme);
    ctx.strokeStyle = 'rgba(160, 240, 160, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(x, y, 21 * S, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSpawnGlow(ctx, pathPts, time) {
  if (!pathPts.length) return;
  const [x, y] = pathPts[0];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x + 18, y, 0, x + 18, y, 70);
  g.addColorStop(0, 'rgba(255, 90, 70, 0.20)');
  g.addColorStop(1, 'rgba(255, 50, 30, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x + 18, y, 70, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawBuildFlash(ctx, x, y, time, S) {
  // reserved for placement flourish
  void ctx; void x; void y; void time; void S;
}

/* ============================================================
   TOWER PORTRAITS
   The shop, hangar and inspector all use the exact same renderer
   as the battlefield, so a preview can never drift away from the
   model you actually deploy. Portraits are cached per
   type + planet theme + pixel size.
   ============================================================ */
const towerPortraitCache = new Map();

export function towerThumbnail(type, theme = 'desert', size = 96) {
  const key = `${type}|${theme}|${size}`;
  const hit = towerPortraitCache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return '';
  const dpr = 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const S = size / 76;
  const fake = {
    x: size * 0.5,
    y: size * 0.53,
    type,
    level: 1,
    angle: -Math.PI / 2 + 0.34,
    recoil: 0,
    phase: 0.8,
  };
  drawTower(ctx, fake, 0.9, S, false, 1, theme);
  const url = canvas.toDataURL('image/png');
  towerPortraitCache.set(key, url);
  return url;
}
