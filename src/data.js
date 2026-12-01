/* ============================================================
   Game data — towers, enemies, waves, planets
   ============================================================ */

export const TOTAL_WAVES = 25;
export const START_CREDITS = 500;
export const START_LIVES = 20;

/* Map path control points in normalized map space (0..1). */
export const PATH_POINTS = [
  [-0.05, 0.64],
  [0.075, 0.64],
  [0.135, 0.35],
  [0.30, 0.265],
  [0.375, 0.585],
  [0.25, 0.80],
  [0.45, 0.885],
  [0.61, 0.725],
  [0.565, 0.36],
  [0.715, 0.19],
  [0.855, 0.335],
  [0.785, 0.645],
  [0.885, 0.775],
  [1.07, 0.60],
];

/* Hoth — a frozen trench line curling through drifts and ice ridges. */
const HOTH_PATH = [
  [-0.05, 0.30],
  [0.10, 0.30],
  [0.175, 0.60],
  [0.32, 0.72],
  [0.42, 0.40],
  [0.55, 0.29],
  [0.63, 0.64],
  [0.50, 0.855],
  [0.70, 0.885],
  [0.795, 0.58],
  [0.875, 0.31],
  [0.945, 0.545],
  [1.07, 0.60],
];

/* Mustafar — a mining route forced around lava channels and basalt spires. */
const MUSTAFAR_PATH = [
  [-0.05, 0.70],
  [0.10, 0.70],
  [0.16, 0.40],
  [0.30, 0.235],
  [0.405, 0.52],
  [0.30, 0.775],
  [0.455, 0.90],
  [0.615, 0.755],
  [0.575, 0.42],
  [0.715, 0.215],
  [0.845, 0.405],
  [0.765, 0.68],
  [0.885, 0.835],
  [1.07, 0.60],
];

/* Endor — a narrow forest trail that doubles back on itself. */
const ENDOR_PATH = [
  [-0.05, 0.78],
  [0.08, 0.78],
  [0.14, 0.50],
  [0.26, 0.30],
  [0.38, 0.46],
  [0.34, 0.70],
  [0.48, 0.86],
  [0.60, 0.62],
  [0.555, 0.32],
  [0.70, 0.16],
  [0.82, 0.32],
  [0.775, 0.62],
  [0.90, 0.78],
  [1.07, 0.60],
];

/* Geonosis — a winding red dirt trail through the droid foundry canyons. */
const GEONOSIS_PATH = [
  [-0.05, 0.72],
  [0.095, 0.72],
  [0.165, 0.44],
  [0.305, 0.295],
  [0.395, 0.555],
  [0.295, 0.805],
  [0.475, 0.905],
  [0.615, 0.715],
  [0.565, 0.405],
  [0.705, 0.215],
  [0.845, 0.405],
  [0.775, 0.665],
  [0.905, 0.845],
  [1.07, 0.60],
];

/* Kamino — storm bridges strung between Tipoca City's landing pads. */
const KAMINO_PATH = [
  [-0.05, 0.74],
  [0.105, 0.74],
  [0.215, 0.47],
  [0.345, 0.62],
  [0.455, 0.37],
  [0.585, 0.54],
  [0.705, 0.29],
  [0.825, 0.50],
  [0.878, 0.76],
  [0.938, 0.62],
  [1.07, 0.60],
];

/* Circular landing pads the bridges terminate at (normalized map space). */
const KAMINO_PADS = [
  [0.105, 0.74], [0.215, 0.47], [0.345, 0.62], [0.455, 0.37],
  [0.585, 0.54], [0.705, 0.29], [0.825, 0.50], [0.878, 0.76],
];

/* Floating construction platforms beside the bridge network; these are the
   only valid tower mounts on Kamino. */
const KAMINO_BUILD_PADS = [
  { x: 0.155, y: 0.145, r: 0.052 },
  { x: 0.475, y: 0.130, r: 0.048 },
  { x: 0.700, y: 0.545, r: 0.052 },
  { x: 0.060, y: 0.930, r: 0.048 },
  { x: 0.215, y: 0.945, r: 0.044 },
  { x: 0.952, y: 0.925, r: 0.050 },
];

const GEONOSIS_DECOR = [
  /* Red-rock canyon spires and weathered buttes frame the foundry floor. */
  { type: 'canyonspire', x: 0.045, y: 0.125, r: 0.062, seed: 11 },
  { type: 'canyonspire', x: 0.170, y: 0.075, r: 0.042, seed: 17 },
  { type: 'canyonspire', x: 0.380, y: 0.105, r: 0.050, seed: 23 },
  { type: 'canyonspire', x: 0.635, y: 0.085, r: 0.046, seed: 29 },
  { type: 'canyonspire', x: 0.925, y: 0.135, r: 0.058, seed: 31 },
  { type: 'canyonspire', x: 0.055, y: 0.925, r: 0.056, seed: 37 },
  { type: 'canyonspire', x: 0.255, y: 0.955, r: 0.043, seed: 41 },
  { type: 'canyonspire', x: 0.665, y: 0.945, r: 0.050, seed: 43 },
  { type: 'canyonspire', x: 0.955, y: 0.915, r: 0.055, seed: 47 },
  { type: 'canyonspire', x: 0.465, y: 0.455, r: 0.029, seed: 53 },
  { type: 'canyonspire', x: 0.175, y: 0.585, r: 0.026, seed: 59 },
  { type: 'canyonspire', x: 0.855, y: 0.565, r: 0.022, seed: 61 },
  /* Separatist droid foundry pipes and hardware. */
  { type: 'foundrypipe', x: 0.275, y: 0.125, r: 0.034, seed: 67 },
  { type: 'foundrypipe', x: 0.765, y: 0.108, r: 0.032, seed: 71 },
  { type: 'foundrypipe', x: 0.115, y: 0.345, r: 0.024, seed: 73 },
  { type: 'foundrypipe', x: 0.795, y: 0.895, r: 0.027, seed: 79 },
  { type: 'crate', x: 0.320, y: 0.145, r: 0.014, seed: 83 },
  { type: 'crate', x: 0.355, y: 0.125, r: 0.012, seed: 89 },
  { type: 'crate', x: 0.825, y: 0.852, r: 0.013, seed: 97 },
  { type: 'rock', x: 0.535, y: 0.245, r: 0.018, seed: 101 },
  { type: 'rock', x: 0.705, y: 0.885, r: 0.020, seed: 103 },
  { type: 'rock', x: 0.935, y: 0.775, r: 0.016, seed: 107 },
];

const KAMINO_DECOR = [
  /* Tipoca City: white domed platforms and slender spires rising from the sea. */
  { type: 'kaminodome', x: 0.040, y: 0.135, r: 0.062, seed: 11 },
  { type: 'kaminodome', x: 0.250, y: 0.125, r: 0.048, seed: 17 },
  { type: 'kaminodome', x: 0.952, y: 0.170, r: 0.052, seed: 23 },
  { type: 'kaminodome', x: 0.140, y: 0.885, r: 0.050, seed: 29 },
  { type: 'kaminospire', x: 0.858, y: 0.105, r: 0.040, seed: 31 },
  { type: 'kaminospire', x: 0.548, y: 0.090, r: 0.030, seed: 37 },
  { type: 'kaminoantenna', x: 0.692, y: 0.075, r: 0.024, seed: 41 },
  { type: 'kaminoantenna', x: 0.388, y: 0.940, r: 0.022, seed: 43 },
  { type: 'crate', x: 0.085, y: 0.320, r: 0.012, seed: 47 },
  { type: 'crate', x: 0.115, y: 0.345, r: 0.011, seed: 53 },
  { type: 'crate', x: 0.665, y: 0.745, r: 0.012, seed: 59 },
  { type: 'crate', x: 0.933, y: 0.335, r: 0.011, seed: 61 },
  /* Build pads are drawn as decor but are valid tower mounts. */
  ...KAMINO_BUILD_PADS.map((p, i) => ({ type: 'buildpad', ...p, zone: 'pad', seed: 67 + i * 6 })),
];

/* Static set dressing. Radii are normalized to the map's short edge. */
export const DECOR = [
  { type: 'rock', x: 0.045, y: 0.19, r: 0.030, seed: 11 },
  { type: 'rock', x: 0.205, y: 0.105, r: 0.020, seed: 23 },
  { type: 'rock', x: 0.425, y: 0.105, r: 0.026, seed: 31 },
  { type: 'rock', x: 0.665, y: 0.105, r: 0.018, seed: 47 },
  { type: 'rock', x: 0.935, y: 0.145, r: 0.027, seed: 53 },
  { type: 'rock', x: 0.955, y: 0.905, r: 0.033, seed: 67 },
  { type: 'rock', x: 0.055, y: 0.895, r: 0.026, seed: 73 },
  { type: 'rock', x: 0.33, y: 0.43, r: 0.012, seed: 89 },
  { type: 'rock', x: 0.69, y: 0.47, r: 0.015, seed: 97 },
  { type: 'rock', x: 0.52, y: 0.49, r: 0.011, seed: 101 },
  { type: 'rock', x: 0.755, y: 0.90, r: 0.020, seed: 113 },
  { type: 'bone', x: 0.705, y: 0.885, r: 0.030, seed: 131 },
  { type: 'bone', x: 0.325, y: 0.135, r: 0.024, seed: 137 },
  { type: 'vaporator', x: 0.155, y: 0.84, r: 0.020, seed: 149 },
  { type: 'vaporator', x: 0.515, y: 0.115, r: 0.020, seed: 151 },
  { type: 'vaporator', x: 0.945, y: 0.49, r: 0.018, seed: 157 },
  { type: 'hut', x: 0.06, y: 0.895, r: 0.040, seed: 163 },
  { type: 'hut', x: 0.475, y: 0.105, r: 0.034, seed: 167 },
  { type: 'hut', x: 0.905, y: 0.185, r: 0.036, seed: 173 },
  { type: 'hut', x: 0.585, y: 0.935, r: 0.033, seed: 179 },
  { type: 'crate', x: 0.855, y: 0.875, r: 0.016, seed: 181 },
  { type: 'crate', x: 0.915, y: 0.855, r: 0.014, seed: 191 },
  { type: 'cactus', x: 0.247, y: 0.105, r: 0.012, seed: 193 },
  { type: 'cactus', x: 0.795, y: 0.235, r: 0.011, seed: 197 },
  { type: 'cactus', x: 0.505, y: 0.64, r: 0.010, seed: 199 },
  { type: 'cactus', x: 0.375, y: 0.925, r: 0.010, seed: 211 },
  /* Tatooine landmarks: layered mesas, a half-buried krayt skeleton,
     and a distant sandcrawler caravan. */
  { type: 'mesa', x: 0.034, y: 0.115, r: 0.046, seed: 223 },
  { type: 'mesa', x: 0.665, y: 0.052, r: 0.042, seed: 227 },
  { type: 'mesa', x: 0.968, y: 0.942, r: 0.048, seed: 229 },
  { type: 'sandcrawler', x: 0.455, y: 0.055, r: 0.043, seed: 233 },
  { type: 'kraytskull', x: 0.178, y: 0.928, r: 0.050, seed: 239 },
  { type: 'bone', x: 0.615, y: 0.955, r: 0.022, seed: 241 },
];

const HOTH_DECOR = [
  /* Northern ridge and the Echo Base shield array. */
  { type: 'hothcliff', x: 0.205, y: 0.055, r: 0.064, seed: 11 },
  { type: 'rock', x: 0.052, y: 0.118, r: 0.029, seed: 17 },
  { type: 'ice', x: 0.125, y: 0.128, r: 0.026, seed: 23 },
  { type: 'snowdrift', x: 0.315, y: 0.095, r: 0.038, seed: 31 },
  { type: 'snowspeeder', x: 0.405, y: 0.150, r: 0.035, seed: 37 },
  { type: 'ice', x: 0.505, y: 0.092, r: 0.022, seed: 41 },
  { type: 'hothcliff', x: 0.608, y: 0.050, r: 0.052, seed: 43 },
  { type: 'crate', x: 0.655, y: 0.115, r: 0.015, seed: 47 },
  { type: 'crate', x: 0.690, y: 0.137, r: 0.012, seed: 49 },
  { type: 'rock', x: 0.735, y: 0.078, r: 0.022, seed: 53 },
  { type: 'shieldgen', x: 0.822, y: 0.142, r: 0.052, seed: 59 },
  { type: 'antenna', x: 0.936, y: 0.148, r: 0.030, seed: 61 },
  { type: 'crate', x: 0.888, y: 0.246, r: 0.014, seed: 67 },
  { type: 'crate', x: 0.850, y: 0.268, r: 0.011, seed: 69 },
  { type: 'frozenlake', x: 0.338, y: 0.215, r: 0.058, seed: 71 },
  { type: 'crevasse', x: 0.485, y: 0.205, r: 0.042, seed: 73 },

  /* The open middle of the trench field. */
  { type: 'snowdrift', x: 0.058, y: 0.665, r: 0.030, seed: 79 },
  { type: 'antenna', x: 0.045, y: 0.548, r: 0.026, seed: 83 },
  { type: 'ice', x: 0.245, y: 0.468, r: 0.018, seed: 89 },
  { type: 'snowdrift', x: 0.495, y: 0.498, r: 0.024, seed: 97 },
  { type: 'ice', x: 0.728, y: 0.452, r: 0.016, seed: 101 },
  { type: 'ice', x: 0.952, y: 0.708, r: 0.019, seed: 103 },

  /* Southern drifts, wrecks and the frozen melt lake. */
  { type: 'hothcliff', x: 0.072, y: 0.775, r: 0.055, seed: 107 },
  { type: 'crevasse', x: 0.185, y: 0.890, r: 0.046, seed: 109 },
  { type: 'rock', x: 0.105, y: 0.942, r: 0.030, seed: 113 },
  { type: 'snowspeeder', x: 0.372, y: 0.930, r: 0.031, seed: 127 },
  { type: 'snowdrift', x: 0.305, y: 0.952, r: 0.036, seed: 131 },
  { type: 'ice', x: 0.638, y: 0.955, r: 0.024, seed: 137 },
  { type: 'rock', x: 0.758, y: 0.935, r: 0.020, seed: 139 },
  { type: 'frozenlake', x: 0.868, y: 0.918, r: 0.064, seed: 149 },
  { type: 'snowdrift', x: 0.955, y: 0.895, r: 0.044, seed: 151 },
];

const MUSTAFAR_DECOR = [
  { type: 'rock', x: 0.045, y: 0.115, r: 0.034, seed: 11 },
  { type: 'basalt', x: 0.155, y: 0.105, r: 0.028, seed: 19 },
  { type: 'lavapool', x: 0.615, y: 0.105, r: 0.038, seed: 29 },
  { type: 'pipe', x: 0.775, y: 0.105, r: 0.034, seed: 37 },
  { type: 'basalt', x: 0.925, y: 0.125, r: 0.030, seed: 41 },
  { type: 'lavapool', x: 0.955, y: 0.905, r: 0.036, seed: 47 },
  { type: 'rock', x: 0.075, y: 0.925, r: 0.030, seed: 53 },
  { type: 'pipe', x: 0.265, y: 0.925, r: 0.028, seed: 59 },
  { type: 'basalt', x: 0.655, y: 0.945, r: 0.026, seed: 67 },
  { type: 'crate', x: 0.355, y: 0.105, r: 0.014, seed: 71 },
  { type: 'crate', x: 0.405, y: 0.125, r: 0.012, seed: 73 },
  { type: 'pipe', x: 0.505, y: 0.495, r: 0.020, seed: 79 },
  { type: 'basalt', x: 0.925, y: 0.495, r: 0.020, seed: 83 },
  { type: 'lavapool', x: 0.245, y: 0.545, r: 0.022, seed: 89 },
  { type: 'rock', x: 0.66, y: 0.555, r: 0.016, seed: 97 },
];

const ENDOR_DECOR = [
  { type: 'tree', x: 0.045, y: 0.095, r: 0.062, seed: 11 },
  { type: 'tree', x: 0.155, y: 0.105, r: 0.050, seed: 17 },
  { type: 'fern', x: 0.255, y: 0.115, r: 0.020, seed: 19 },
  { type: 'tree', x: 0.465, y: 0.105, r: 0.058, seed: 23 },
  { type: 'tree', x: 0.585, y: 0.105, r: 0.046, seed: 29 },
  { type: 'fern', x: 0.665, y: 0.115, r: 0.018, seed: 31 },
  { type: 'tree', x: 0.775, y: 0.105, r: 0.052, seed: 37 },
  { type: 'bunker', x: 0.915, y: 0.145, r: 0.040, seed: 41 },
  { type: 'tree', x: 0.965, y: 0.925, r: 0.058, seed: 43 },
  { type: 'fern', x: 0.875, y: 0.955, r: 0.022, seed: 47 },
  { type: 'log', x: 0.075, y: 0.945, r: 0.036, seed: 53 },
  { type: 'tree', x: 0.215, y: 0.945, r: 0.048, seed: 59 },
  { type: 'fern', x: 0.335, y: 0.925, r: 0.020, seed: 61 },
  { type: 'tree', x: 0.655, y: 0.945, r: 0.044, seed: 67 },
  { type: 'fern', x: 0.745, y: 0.935, r: 0.018, seed: 71 },
  { type: 'fern', x: 0.045, y: 0.565, r: 0.020, seed: 73 },
  { type: 'tree', x: 0.235, y: 0.475, r: 0.040, seed: 79 },
  { type: 'fern', x: 0.725, y: 0.475, r: 0.018, seed: 83 },
  { type: 'log', x: 0.925, y: 0.585, r: 0.030, seed: 89 },
];

/* ---------------- towers ---------------- */

const creditsCost = (base, mul) => Math.round((base * mul) / 5) * 5;

export const TOWERS = {
  scout: {
    cost: 90,
    name: 'Trooper Nest',
    short: 'Trooper',
    role: 'RAPID FIRE',
    desc: 'Two clone troopers and a repeating blaster. Cheap, quick, and dependable.',
    hotkey: '1',
    color: '#ffca68',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12.5 25.5c0-8.2 5-14.5 11.5-14.5S35.5 17.3 35.5 25.5v5.2c0 3.1-2.3 5.3-5.2 5.3h-2.6l-1 5h-5.4l-1-5h-2.6c-2.9 0-5.2-2.2-5.2-5.3z" fill="#e9e3d1" stroke="#9a927f" stroke-width="1.5"/><path d="M16.7 22.2h14.6v4.1h-4.5v6.4h-5.6v-6.4h-4.5z" fill="#24262a"/><path d="M20 17.9h8" stroke="#ffca68" stroke-width="2.1" stroke-linecap="round"/><circle cx="19.6" cy="31.6" r="1.35" fill="#8b949e"/><circle cx="28.4" cy="31.6" r="1.35" fill="#8b949e"/><path d="M6.5 38.5l9.2-5.1M41.5 38.5l-9.2-5.1" stroke="#aeb6bf" stroke-width="3" stroke-linecap="round"/><rect x="17.5" y="42" width="13" height="3" rx="1.5" fill="#4a5058"/></svg>`,
    range: [118, 126, 138, 152],
    damage: [3, 5, 7.5, 10.5],
    cooldown: [0.42, 0.37, 0.32, 0.27],
    projectileSpeed: 820,
    attack: 'bullet',
    upgradeCost: [80, 145, 250],
    upgradeNote: ['+2 damage · faster fire', '+2.5 damage · +range', '+3 damage · heavy blaster'],
  },
  ion: {
    cost: 170,
    name: 'Ion Cannon',
    short: 'Ion',
    role: 'SLOW FIELD',
    desc: 'Ion bursts scramble droid servos, slowing everything caught in the blast.',
    hotkey: '2',
    color: '#6fe1ff',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="11" cy="31" r="6.4" fill="#2c4653" stroke="#5c8798" stroke-width="1.5"/><rect x="9.5" y="20" width="27" height="9" rx="4.5" fill="#3d5a66" stroke="#6f95a3" stroke-width="1.4"/><path d="M8.5 14.5l7 5.5M40.5 14.5L33.5 20" stroke="#7a9aa7" stroke-width="2.4" stroke-linecap="round"/><circle cx="37" cy="24.5" r="6.2" fill="#7fe3ff"/><circle cx="37" cy="24.5" r="2.6" fill="#e9fdff"/><path d="M30.5 24.5h6.7" stroke="#d6f8ff" stroke-width="1.6" stroke-linecap="round"/><path d="M18 20v9M23 20v9" stroke="#6f95a3" stroke-width="1.3" opacity=".7"/></svg>`,
    range: [132, 140, 150, 162],
    damage: [5, 8, 12, 18],
    cooldown: [1.3, 1.18, 1.06, 0.94],
    projectileSpeed: 600,
    attack: 'ion',
    slow: [0.45, 0.5, 0.55, 0.62],
    slowDuration: [1.7, 2.0, 2.4, 3.0],
    upgradeCost: [120, 195, 320],
    upgradeNote: ['stronger slow · +damage', 'longer slow field', 'heavy ion burst'],
  },
  rocket: {
    cost: 260,
    name: 'Rocket Pod',
    short: 'Rockets',
    role: 'SPLASH DAMAGE',
    desc: 'Dumb-fire concussion rockets. Excellent against tight droid columns.',
    hotkey: '3',
    color: '#ff9a58',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="22" width="28" height="15" rx="4" fill="#2e2d31" stroke="#645d53" stroke-width="1.6"/><circle cx="17" cy="29.5" r="3.4" fill="#8f3d28"/><circle cx="24" cy="29.5" r="3.4" fill="#8f3d28"/><circle cx="31" cy="29.5" r="3.4" fill="#8f3d28"/><path d="M17 22V9.5l3.4-4 3.4 4V22M24 18V7" fill="none" stroke="#c0704e" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 22l-3-5M34 22l3-5" stroke="#8e877b" stroke-width="2" stroke-linecap="round"/><path d="M22 43c1-3 3-3 4 0" stroke="#ffb066" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
    range: [150, 158, 168, 180],
    damage: [16, 26, 40, 58],
    cooldown: [1.75, 1.6, 1.45, 1.3],
    projectileSpeed: 360,
    attack: 'rocket',
    splash: [44, 50, 57, 65],
    upgradeCost: [180, 295, 470],
    upgradeNote: ['+10 damage · bigger blast', 'faster reload · +range', 'heavy warheads'],
  },
  laser: {
    cost: 380,
    name: 'Laser Lance',
    short: 'Laser',
    role: 'PIERCING BEAM',
    desc: 'Focused tibanna laser. The beam punches through the front ranks.',
    hotkey: '4',
    color: '#ff7c6e',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6l7 11-7 22-7-22z" fill="#412b2a" stroke="#8d5650" stroke-width="1.4"/><path d="M24 11l3 7-3 13-3-13z" fill="#ff8174"/><circle cx="24" cy="18" r="2.4" fill="#ffe4d4"/><path d="M12 33h24M18 38h12" stroke="#6d6156" stroke-width="3" stroke-linecap="round"/><path d="M8 18h9M31 18h9" stroke="#ff6b5c" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></svg>`,
    range: [172, 182, 194, 208],
    damage: [11, 17, 25, 36],
    cooldown: [0.7, 0.62, 0.54, 0.46],
    attack: 'laser',
    chain: [1, 1, 2, 2],
    upgradeCost: [260, 420, 650],
    upgradeNote: ['+6 beam damage', 'beam splits to 3 targets', 'overcharged crystal'],
  },
  jedi: {
    cost: 500,
    name: 'Jedi Sentinel',
    short: 'Jedi',
    role: 'AREA MELEE',
    desc: 'A Jedi guard spins a lightsaber through anything that gets too close.',
    hotkey: '5',
    color: '#63b8ff',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="12" fill="#1f2d3c" stroke="#426587" stroke-width="1.6"/><path d="M24 7c6 4 8 10 8 16 0 5-3 9-8 11-5-2-8-6-8-11 0-6 2-12 8-16z" fill="#273a4d" stroke="#5a8fbd" stroke-width="1.2"/><path d="M20 21h8" stroke="#9ddcff" stroke-width="2" stroke-linecap="round"/><path d="M11 16l8 8M37 16l-8 8" stroke="#7fd2ff" stroke-width="2.4" stroke-linecap="round"/><path d="M10 15l1.4-2.4M38 15l-1.4-2.4" stroke="#d7f3ff" stroke-width="2"/></svg>`,
    range: [86, 94, 102, 112],
    damage: [6, 9, 14, 21],
    cooldown: [0.38, 0.34, 0.30, 0.26],
    attack: 'aura',
    upgradeCost: [320, 510, 760],
    upgradeNote: ['faster saber sweep', '+damage · +radius', 'Jedi master reflexes'],
  },
  bounty: {
    cost: 700,
    name: 'Bounty Hunter',
    short: 'Bounty',
    role: 'LONG RANGE',
    desc: 'A hired marksman with a long rifle. Deals double damage to commanders.',
    hotkey: '6',
    color: '#d9a86b',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5c8 0 12 5 12 12v7c0 4-3 7-6 8l3 11H15l3-11c-3-1-6-4-6-8v-7C12 10 16 5 24 5z" fill="#6b5b49" stroke="#a8957c" stroke-width="1.5"/><path d="M14 18h20v5H14z" fill="#241f19"/><path d="M24 18v7" stroke="#d9b986" stroke-width="1.6"/><path d="M36 9l6 7M12 9L6 16" stroke="#8b7a63" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="11" r="2" fill="#d9b986"/><path d="M22 36h4v9h-4z" fill="#2f2820"/></svg>`,
    range: [260, 276, 294, 318],
    damage: [70, 115, 180, 280],
    cooldown: [2.4, 2.2, 2.0, 1.7],
    attack: 'sniper',
    bossBonus: 1.75,
    upgradeCost: [450, 690, 1020],
    upgradeNote: ['+45 damage · +range', 'faster shots · boss bonus', 'elite anti-armor rounds'],
  },
  wookiee: {
    cost: 230,
    name: 'Wookiee Warrior',
    short: 'Wookiee',
    role: 'MELEE BRUISER',
    desc: 'A towering Wookiee with twin ryyk blades. Shreds anything that reaches the outpost.',
    hotkey: '7',
    color: '#d79a5b',
    range: [76, 84, 92, 102],
    damage: [10, 16, 25, 38],
    cooldown: [0.72, 0.64, 0.56, 0.48],
    attack: 'aura',
    effectColor: '#ffcf7a',
    auraSound: 'wookiee',
    upgradeCost: [150, 240, 390],
    upgradeNote: ['+6 damage · wider swing', 'second ryyk blade', 'Wookiee rage'],
  },
  droideka: {
    cost: 330,
    name: 'Droideka',
    short: 'Droideka',
    role: 'RAPID LASER',
    desc: 'A rebuilt destroyer droid. Twin blasters and a shield bubble make it a stubborn anchor.',
    hotkey: '8',
    color: '#73d8ff',
    range: [150, 160, 172, 186],
    damage: [4.5, 7, 11, 16],
    cooldown: [0.34, 0.30, 0.26, 0.22],
    attack: 'laser',
    chain: [1, 2, 2, 3],
    beamColor: '#79e2ff',
    upgradeCost: [210, 340, 540],
    upgradeNote: ['+2.5 damage · twin-linked', 'third blaster', 'overcharged shield'],
  },
  shaman: {
    cost: 300,
    name: 'Ewok Shaman',
    short: 'Shaman',
    role: 'SPIRIT SLOW',
    desc: 'A forest mystic whose spirit orb slows enemies across a wide radius.',
    hotkey: '9',
    color: '#9ff0a8',
    range: [128, 138, 148, 160],
    damage: [4, 7, 11, 17],
    cooldown: [1.15, 1.02, 0.90, 0.78],
    projectileSpeed: 520,
    attack: 'ion',
    slow: [0.36, 0.42, 0.48, 0.56],
    slowDuration: [1.8, 2.1, 2.5, 3.1],
    upgradeCost: [190, 310, 500],
    upgradeNote: ['stronger spirit slow', 'wider spirit burst', 'ancestral totem'],
  },
  assassin: {
    cost: 640,
    name: 'Assassin Droid',
    short: 'Assassin',
    role: 'ARMOR PIERCE',
    desc: 'A lean hunter-killer droid. Its long rifle ignores armour and deletes heavy targets.',
    hotkey: '0',
    color: '#ff6b5e',
    range: [270, 286, 304, 330],
    damage: [58, 96, 150, 232],
    cooldown: [2.7, 2.45, 2.2, 1.9],
    attack: 'sniper',
    pierceArmor: true,
    bossBonus: 1.35,
    beamColor: '#ff6b5e',
    upgradeCost: [420, 660, 980],
    upgradeNote: ['+38 damage · +range', 'faster targeting', 'anti-materiel payload'],
  },
  sith: {
    cost: 780,
    name: 'Sith Acolyte',
    short: 'Sith',
    role: 'DARK AURA',
    desc: 'A hooded dark-side duellist. A red saber storm cuts down everything in reach.',
    hotkey: 'Q',
    color: '#ff4d5e',
    range: [88, 96, 104, 114],
    damage: [10, 16, 24, 35],
    cooldown: [0.44, 0.40, 0.36, 0.32],
    attack: 'aura',
    effectColor: '#ff4d5e',
    auraSound: 'sith',
    upgradeCost: [310, 500, 760],
    upgradeNote: ['+6 damage · faster spins', 'dual-phase saber', 'Sith fury'],
  },
  flame: {
    cost: 210,
    name: 'Flame Trooper',
    short: 'Flame',
    role: 'BURN ZONE',
    desc: 'A heavy flamethrower trooper. Bathes a short cone in fire and leaves enemies burning.',
    hotkey: 'E',
    color: '#ff9b3d',
    range: [104, 112, 120, 132],
    damage: [5, 8, 12, 18],
    cooldown: [0.52, 0.46, 0.40, 0.34],
    attack: 'flame',
    cone: [0.66, 0.72, 0.78, 0.86],
    burn: [2, 3.5, 5, 7.5],
    burnDuration: [1.8, 2.0, 2.2, 2.6],
    upgradeCost: [150, 250, 410],
    upgradeNote: ['hotter fuel · longer burn', 'twin nozzles', 'plasma afterburn'],
  },
};

export const TOWER_ORDER = [
  'scout', 'ion', 'rocket', 'laser', 'jedi', 'bounty',
  'wookiee', 'droideka', 'shaman', 'assassin', 'sith', 'flame',
];

/* Hangar filter tabs. Every class belongs to exactly one field role so the
   four role tabs always add up to the full roster. */
export const TOWER_GROUPS = [
  { id: 'all', label: 'ALL', types: TOWER_ORDER },
  { id: 'blasters', label: 'BLASTERS', types: ['scout', 'laser', 'droideka'] },
  { id: 'heavy', label: 'HEAVY', types: ['rocket', 'bounty', 'assassin'] },
  { id: 'control', label: 'CONTROL', types: ['ion', 'shaman', 'flame'] },
  { id: 'melee', label: 'MELEE', types: ['jedi', 'wookiee', 'sith'] },
];

export const TARGET_MODES = [
  { id: 'first', label: 'FIRST', desc: 'Closest to the relay' },
  { id: 'last', label: 'LAST', desc: 'Furthest back' },
  { id: 'strong', label: 'STRONG', desc: 'Most health' },
  { id: 'close', label: 'CLOSE', desc: 'Nearest to tower' },
];

export function towerLevel(type, level) {
  const t = TOWERS[type];
  const i = Math.max(0, Math.min(3, level - 1));
  return {
    ...t,
    level,
    maxLevel: 4,
    range: t.range[i],
    damage: t.damage[i],
    cooldown: t.cooldown[i],
    splash: t.splash ? t.splash[i] : 0,
    slow: t.slow ? t.slow[i] : 0,
    slowDuration: t.slowDuration ? t.slowDuration[i] : 0,
    chain: t.chain ? t.chain[i] : 1,
    cone: t.cone ? t.cone[i] : 0,
    burn: t.burn ? t.burn[i] : 0,
    burnDuration: t.burnDuration ? t.burnDuration[i] : 0,
    upgrade: level < 4 ? t.upgradeCost[level - 1] : 0,
    nextLevel: level < 4 ? level + 1 : 0,
    note: level < 4 ? t.upgradeNote[level - 1] : '',
    dps: t.attack === 'aura'
      ? Math.round(t.damage[i] / t.cooldown[i])
      : t.attack === 'laser'
        ? Math.round((t.damage[i] * t.chain[i]) / t.cooldown[i])
        : Math.round(t.damage[i] / t.cooldown[i]),
  };
}

export function sellValue(tower) {
  const spent = tower.spent || TOWERS[tower.type].cost || 0;
  return Math.max(1, Math.floor(spent * 0.7));
}

/* ---------------- enemies ---------------- */

/* Every planet fields its own army. `body` selects the canvas silhouette,
   `palette` recolors it, and short/boss/heavy drive the UI and combat rules. */
export const ENEMY_TYPES = {
  /* —— Tatooine: dune-sea wildlife —— */
  womprat: {
    name: 'Womp Rat', short: 'RAT', body: 'womprat',
    hp: 0.62, speed: 98, radius: 8.5, reward: 0.9, leak: 1, armor: 0, gap: 0.42,
    color: '#a8896a',
  },
  bantha: {
    name: 'Bantha', short: 'BANTHA', body: 'bantha',
    hp: 5.8, speed: 37, radius: 17, reward: 2.8, leak: 2, armor: 3, gap: 1.35,
    heavy: true, color: '#75503a',
  },
  krayt: {
    name: 'Krayt Dragon', short: 'KRAYT', body: 'krayt', boss: true,
    hp: 34, speed: 27, radius: 31, reward: 34, leak: 12, armor: 6, gap: 1.8,
    color: '#c7a06a',
  },

  /* —— Hoth: native ice fauna driven from the deep drifts —— */
  scrabbler: {
    name: 'Ice Scrabbler', short: 'SCRAB', body: 'scrabbler',
    hp: 0.62, speed: 112, radius: 8.5, reward: 0.9, leak: 1, armor: 0, gap: 0.4,
    color: '#bfeeff', fx: '#cdefff',
  },
  tauntaun: {
    name: 'Tauntaun', short: 'TAUN', body: 'tauntaun',
    hp: 5.6, speed: 40, radius: 17, reward: 2.9, leak: 2, armor: 3, gap: 1.28,
    heavy: true, color: '#e2d6b8', fx: '#eaf6ff',
  },
  wampa: {
    name: 'Wampa', short: 'WAMPA', body: 'wampa', boss: true,
    hp: 24, speed: 29, radius: 31, reward: 32, leak: 11, armor: 5, gap: 1.8,
    color: '#d9ecff', fx: '#bfe9ff',
  },

  /* —— Mustafar: native predators and the refinery's heat-armoured guard —— */
  xandank: {
    name: 'Xandank', short: 'XAND', body: 'xandank',
    hp: 0.92, speed: 108, radius: 10.5, reward: 1.05, leak: 1, armor: 0, gap: 0.5,
    color: '#a3332c', fx: '#ff7a2a',
  },
  mustafarian: {
    name: 'Mustafarian', short: 'MUSTAF', body: 'mustafarian',
    hp: 5.4, speed: 44, radius: 14, reward: 3, leak: 2, armor: 4, gap: 1.18,
    heavy: true, color: '#a76645', fx: '#ff9a3c',
  },
  magmabeast: {
    name: 'Magma Beast', short: 'MAGMA', body: 'magmabeast', boss: true,
    hp: 38, speed: 24, radius: 31, reward: 36, leak: 12, armor: 6, gap: 1.9,
    color: '#d2542d', fx: '#ff8a2e',
  },

  /* —— Endor: forest creatures —— */
  ewok: {
    name: 'Ewok Warrior', short: 'EWOK', body: 'ewok',
    hp: 0.78, speed: 76, radius: 8, reward: 1.05, leak: 1, armor: 0, gap: 0.48,
    color: '#8b5938',
  },
  boarwolf: {
    name: 'Boar-Wolf', short: 'BOAR', body: 'boarwolf',
    hp: 5.4, speed: 39, radius: 16, reward: 2.8, leak: 2, armor: 3, gap: 1.18,
    heavy: true, color: '#42474a',
  },
  gorax: {
    name: 'Gorax', short: 'GORAX', body: 'gorax', boss: true,
    hp: 42, speed: 23, radius: 32, reward: 36, leak: 12, armor: 6, gap: 1.8,
    color: '#493326',
  },

  /* —— Kamino: the storm-lashed clone homeworld —— */
  aquadroid: {
    name: 'Aqua Droid', short: 'AQUA', body: 'aquadroid',
    hp: 0.72, speed: 101, radius: 8.5, reward: 0.95, leak: 1, armor: 0, gap: 0.44,
    color: '#9fd4ea', fx: '#c9f2ff',
  },
  aiwha: {
    name: 'Aiwhas', short: 'AIWHA', body: 'aiwha',
    hp: 5.9, speed: 52, radius: 16.5, reward: 3, leak: 2, armor: 3, gap: 1.2,
    heavy: true, color: '#8ea9bf', fx: '#d5ecfa',
  },
  seamonster: {
    name: 'Giant Sea Monster', short: 'LEVIATHAN', body: 'seamonster', boss: true,
    hp: 38, speed: 26, radius: 31, reward: 35, leak: 12, armor: 6, gap: 1.85,
    color: '#2f6f9b', fx: '#ffe066',
  },

  /* —— Geonosis: the Separatist foundry canyons —— */
  geonosian: {
    name: 'Geonosian Warrior', short: 'GEONOSIAN', body: 'geonosian',
    hp: 0.78, speed: 96, radius: 8, reward: 0.9, leak: 1, armor: 0, gap: 0.46,
    color: '#c9a26a', fx: '#dff6ff',
  },
  reek: {
    name: 'Reek', short: 'REEK', body: 'reek',
    hp: 4.8, speed: 57, radius: 17, reward: 2.8, leak: 2, armor: 2.6, gap: 1.05,
    heavy: true, color: '#8f3b2c', fx: '#ffb066',
  },
  acklay: {
    name: 'Acklay', short: 'ACKLAY', body: 'acklay', boss: true,
    hp: 36, speed: 31, radius: 35, reward: 34, leak: 12, armor: 5.5, gap: 1.8,
    color: '#5c7f3e', fx: '#d9f08a',
  },

};

const BASE_HP = 14;
const HP_GROWTH = 1.166;

/* ---------------- planets ---------------- */

/* Each battlefield defines its own route, set dressing, army roster and
   wave pacing, so every planet plays differently. */
export const MAPS = {
  tatooine: {
    id: 'tatooine',
    planet: 'TATOOINE',
    site: 'OUTPOST RELAY',
    region: 'TATOOINE',
    kicker: 'REBEL ALLIANCE · OUTER RIM',
    desc: 'A remote Rebel signal station under the twin suns. Womp rat packs swarm the dunes, bantha herds stampede the pass, and an ancient krayt dragon stirs beneath the sand.',
    tag: 'TATOOINE',
    difficulty: 'STANDARD',
    theme: 'desert',
    waves: 25,
    startCredits: 500,
    startLives: 20,
    hpBase: BASE_HP,
    hpGrowth: HP_GROWTH,
    base: { x: 0.952, y: 0.60 },
    path: PATH_POINTS,
    decor: DECOR,
    roster: { line: 'womprat', fast: 'womprat', heavy: 'bantha', boss: 'krayt' },
    mix: { lineRate: 0.88, fastRate: 0.52, heavyStart: 6, heavyRate: 0.4, fastStart: 2 },
    bossEvery: 0,
    finalBossCount: 1,
    finalBossMul: 1.55,
    flavor: { boss: 'A bantha herd is stampeding the pass', final: 'Final wave — the Krayt Dragon has risen!' },
    endWin: 'The Krayt Dragon is down and the dune sea is quiet. The relay is still broadcasting — and the Rebellion is still listening.',
    endLose: 'The desert horde overran the perimeter. The relay is silent beneath the twin suns.',
    chips: ['25 WAVES', 'TATOOINE', 'STANDARD'],
    accent: '#f4c14d',
  },
  hoth: {
    id: 'hoth',
    planet: 'HOTH',
    site: 'ECHO BASE',
    region: 'HOTH',
    kicker: 'REBEL ALLIANCE · HOTH SYSTEM',
    desc: 'A whiteout over the frozen trench line. Ice Scrabbler packs swarm the drifts, Tauntaun bulls charge the relay, and something huge is moving beneath the glacier.',
    tag: 'HOTH',
    difficulty: 'VETERAN',
    theme: 'ice',
    waves: 25,
    startCredits: 520,
    startLives: 18,
    hpBase: 15,
    hpGrowth: 1.174,
    base: { x: 0.952, y: 0.60 },
    path: HOTH_PATH,
    decor: HOTH_DECOR,
    roster: { line: 'scrabbler', fast: 'scrabbler', heavy: 'tauntaun', boss: 'wampa' },
    mix: { lineRate: 1.0, fastRate: 0.38, heavyStart: 7, heavyRate: 0.6, fastStart: 3 },
    bossEvery: 0,
    finalBossCount: 1,
    finalBossMul: 1.7,
    flavor: { boss: 'Something enormous is moving under the ice', final: 'Final wave — the Wampa has broken through the glacier!' },
    endWin: 'The Wampa is down and the ice is still. Echo Base holds, and the last transport clears the ridge.',
    endLose: 'The relay is buried in snow. The creatures of Hoth own the frozen trench line.',
    chips: ['25 WAVES', 'HOTH', 'VETERAN'],
    accent: '#9bd8ec',
  },
  mustafar: {
    id: 'mustafar',
    planet: 'MUSTAFAR',
    site: 'LAVA REFINERY',
    region: 'MUSTAFAR',
    kicker: 'BLACK SUN · MUSTAFAR',
    desc: 'A captured mining refinery above the lava flows. Xandank packs race the causeways, heat-armoured Mustafarians hold the line, and a Magma Beast waits beneath the caldera.',
    tag: 'MUSTAFAR',
    difficulty: 'ELITE',
    theme: 'lava',
    waves: 25,
    startCredits: 560,
    startLives: 16,
    hpBase: 16,
    hpGrowth: 1.18,
    base: { x: 0.952, y: 0.60 },
    path: MUSTAFAR_PATH,
    decor: MUSTAFAR_DECOR,
    roster: { line: 'mustafarian', fast: 'xandank', heavy: 'mustafarian', boss: 'magmabeast' },
    /* Early waves are Xandank hunting packs. From wave 7 the heat-armoured
       Mustafarians take the main line, with Xandanks still running the flanks. */
    phases: [
      { from: 1, line: 'xandank', fast: 'xandank', heavy: 'xandank', heavyStart: 99 },
      { from: 7, line: 'xandank', fast: 'xandank', heavy: 'mustafarian' },
      { from: 13, line: 'mustafarian', fast: 'xandank', heavy: 'mustafarian' },
    ],
    mix: { lineRate: 0.8, fastRate: 0.52, heavyStart: 7, heavyRate: 0.46, fastStart: 2 },
    bossEvery: 0,
    finalBossCount: 1,
    finalBossMul: 1.7,
    flavor: { boss: 'Heat signatures massing at the refinery gate', final: 'Final wave — the Magma Beast has risen from the caldera!' },
    endWin: 'The Magma Beast cools into black rock. The refinery is quiet, and the relay keeps broadcasting through the ash.',
    endLose: 'The Magma Beast tore through the refinery. The relay is slag in the lava channels.',
    chips: ['25 WAVES', 'MUSTAFAR', 'ELITE'],
    accent: '#ff8a45',
  },
  endor: {
    id: 'endor',
    planet: 'ENDOR',
    site: 'SHIELD BUNKER',
    region: 'ENDOR',
    kicker: 'REBEL ALLIANCE · ENDOR',
    desc: 'Deep in the moon’s ancient forest, Ewok warriors defend their home from boar-wolves and a towering Gorax. Hold the shield bunker through wave 25.',
    tag: 'ENDOR',
    difficulty: 'ELITE',
    theme: 'forest',
    waves: 25,
    startCredits: 540,
    startLives: 20,
    hpBase: 15,
    hpGrowth: 1.176,
    base: { x: 0.952, y: 0.60 },
    path: ENDOR_PATH,
    decor: ENDOR_DECOR,
    roster: { line: 'ewok', fast: 'ewok', heavy: 'boarwolf', boss: 'gorax' },
    mix: { lineRate: 1.05, fastRate: 0.6, heavyStart: 5, heavyRate: 0.42, fastStart: 3 },
    bossEvery: 0,
    finalBossCount: 1,
    finalBossMul: 1.35,
    flavor: { final: 'Final wave — the Gorax has come down from the mountains!' },
    endWin: 'The Gorax is defeated. Ewok drums echo through the forest as the shield bunker stands.',
    endLose: 'The forest defenders have fallen. The shield bunker is overrun.',
    chips: ['25 WAVES', 'ENDOR', 'ELITE'],
    accent: '#9fd86a',
  },
  kamino: {
    id: 'kamino',
    planet: 'KAMINO',
    site: 'TIPOCA CITY',
    region: 'KAMINO',
    kicker: 'GALACTIC REPUBLIC · KAMINO SYSTEM',
    desc: 'A storm front rolls over Tipoca City. Aqua Droids march the white bridge network, Aiwhas glide in from the deep, and something vast is circling beneath the landing pads.',
    tag: 'KAMINO',
    difficulty: 'ELITE',
    theme: 'ocean',
    waves: 25,
    startCredits: 560,
    startLives: 18,
    hpBase: 15.5,
    hpGrowth: 1.178,
    base: { x: 0.952, y: 0.60 },
    path: KAMINO_PATH,
    decor: KAMINO_DECOR,
    landingPads: KAMINO_PADS,
    buildPads: KAMINO_BUILD_PADS,
    placement: 'pads-only',
    roster: { line: 'aquadroid', fast: 'aquadroid', heavy: 'aiwha', boss: 'seamonster' },
    /* Aqua Droids hold the early waves. Aiwhas join as heavy fliers at wave 7
       and begin running as fast packs from wave 13. */
    phases: [
      { from: 1, line: 'aquadroid', fast: 'aquadroid', heavy: 'aquadroid', heavyStart: 99 },
      { from: 7, line: 'aquadroid', fast: 'aquadroid', heavy: 'aiwha' },
      { from: 13, line: 'aquadroid', fast: 'aiwha', heavy: 'aiwha' },
    ],
    mix: { lineRate: 0.92, fastRate: 0.5, heavyStart: 7, heavyRate: 0.5, fastStart: 3 },
    bossEvery: 0,
    finalBossCount: 1,
    finalBossMul: 1.95,
    flavor: { boss: 'The sea is churning around the landing pads', final: 'Final wave — the Giant Sea Monster has surfaced!' },
    endWin: 'The leviathan sinks back into the storm. Tipoca City’s bridges still stand, and the clone line holds.',
    endLose: 'The sea monster tore through the platform ring. Tipoca City is dark beneath the rain.',
    chips: ['25 WAVES', 'KAMINO', 'ELITE'],
    accent: '#7fd8f5',
  },
  geonosis: {
    id: 'geonosis',
    planet: 'GEONOSIS',
    site: 'RED CANYONS',
    region: 'GEONOSIS',
    kicker: 'SEPARATIST FOUNDRY · GEONOSIS',
    desc: 'The droid foundries never sleep beneath the red canyon walls. Geonosian warriors swarm the dirt trail on translucent wings, Reek tanks crush the front line, and an Acklay waits in the foundry pits.',
    tag: 'GEONOSIS',
    difficulty: 'ELITE',
    theme: 'canyon',
    waves: 25,
    startCredits: 550,
    startLives: 18,
    hpBase: 15.5,
    hpGrowth: 1.176,
    base: { x: 0.952, y: 0.60 },
    path: GEONOSIS_PATH,
    decor: GEONOSIS_DECOR,
    roster: { line: 'geonosian', fast: 'geonosian', heavy: 'reek', boss: 'acklay' },
    /* Geonosian warriors hold the early trail. Reek tanks join the
       mid and hard waves, with the Acklay as the wave-25 boss. */
    phases: [
      { from: 1, line: 'geonosian', fast: 'geonosian', heavy: 'geonosian', heavyStart: 99 },
      { from: 7, line: 'geonosian', fast: 'geonosian', heavy: 'reek' },
      { from: 13, line: 'geonosian', fast: 'geonosian', heavy: 'reek' },
    ],
    mix: { lineRate: 0.98, fastRate: 0.56, heavyStart: 7, heavyRate: 0.5, fastStart: 2 },
    bossEvery: 0,
    finalBossCount: 1,
    finalBossMul: 1.85,
    flavor: { boss: 'Something enormous is clawing out of the foundry pits', final: 'Final wave — the Acklay has broken loose!' },
    endWin: 'The Acklay collapses among the foundry pipes. The red canyon trail is clear, and the Separatist foundry goes dark.',
    endLose: 'The canyon defenses are overrun. The droid foundry is running at full capacity again.',
    chips: ['25 WAVES', 'GEONOSIS', 'ELITE'],
    accent: '#e8863f',
  },
};

export const MAP_ORDER = ['tatooine', 'hoth', 'mustafar', 'endor', 'kamino', 'geonosis'];

export function getMap(id) {
  return MAPS[id] || MAPS.tatooine;
}

/* Some battlefields change their army as the waves escalate. Phases override
   the base line/fast/heavy roster without changing the shared wave generator. */
export function waveRoster(wave, mapId = 'tatooine') {
  const map = getMap(mapId);
  let roster = map.roster;
  for (const phase of map.phases || []) {
    if (wave >= phase.from) roster = { ...map.roster, ...phase };
  }
  return roster;
}

/* ---------------- waves ---------------- */

export function makeWave(wave, mapId = 'tatooine') {
  const map = getMap(mapId);
  const growth = Math.pow(map.hpGrowth, wave - 1);
  const mix = map.mix;
  const specs = [];
  let delay = 0.6;
  const push = (type, count, hpMul = 1, gapOverride = 0) => {
    const def = ENEMY_TYPES[type];
    const gap = gapOverride || def.gap;
    for (let i = 0; i < count; i++) {
      delay += gap;
      specs.push({
        type,
        hp: Math.round(map.hpBase * growth * def.hp * hpMul),
        speed: def.speed,
        delay,
      });
    }
    delay += 0.35;
  };

  const bossEvery = map.bossEvery == null ? 10 : map.bossEvery;
  const bossWave = (bossEvery > 0 && wave % bossEvery === 0) || wave === map.waves;
  const isFinal = wave === map.waves;

  const roster = waveRoster(wave, mapId);
  const heavyStart = roster.heavyStart ?? mix.heavyStart;

  let lineCount = Math.round((6 + wave * 0.9) * mix.lineRate);
  let fastCount = wave >= mix.fastStart ? Math.max(1, Math.round((wave - 1) * mix.fastRate)) : 0;
  let heavyCount = wave >= heavyStart ? Math.max(1, Math.floor((wave - heavyStart + 1) * mix.heavyRate)) : 0;
  if (bossWave) {
    lineCount = Math.round(lineCount * 0.55);
    fastCount = Math.round(fastCount * 0.5);
    heavyCount = Math.max(1, Math.round(heavyCount * 0.5));
  }

  // Opening skirmishers.
  const openingFast = fastCount ? Math.min(fastCount, Math.ceil(fastCount * 0.45)) : 0;
  if (openingFast) push(roster.fast, openingFast, 1, Math.max(0.28, ENEMY_TYPES[roster.fast].gap * 0.82));

  // Main line squads with short pauses between them.
  const squads = Math.max(1, Math.ceil(lineCount / 9));
  const perSquad = Math.ceil(lineCount / squads);
  for (let s = 0; s < squads; s++) {
    const count = Math.min(perSquad, lineCount - s * perSquad);
    if (count > 0) push(roster.line, count, 1);
    if (s < squads - 1) delay += 0.55;
  }

  // Heavy armour.
  if (heavyCount) {
    delay += 0.2;
    push(roster.heavy, heavyCount, 1, Math.max(0.8, ENEMY_TYPES[roster.heavy].gap * 0.86));
  }

  // Remaining fast units harass the back line.
  const restFast = fastCount - openingFast;
  if (restFast > 0) push(roster.fast, restFast, 1, Math.max(0.28, ENEMY_TYPES[roster.fast].gap * 0.8));

  if (bossWave) {
    const bossMul = isFinal ? (map.finalBossMul ?? 1.45) : 1;
    push(roster.boss, isFinal ? (map.finalBossCount ?? 2) : 1, bossMul, 1.6);
    if (isFinal) push(roster.heavy, 3, 1.3, 1.0);
  }

  return specs;
}

export function waveTotal(wave, mapId = 'tatooine') {
  return makeWave(wave, mapId).length;
}

export function waveReward(wave) {
  return 70 + wave * 10;
}

export function enemyReward(type, wave) {
  const def = ENEMY_TYPES[type];
  return Math.max(1, Math.round((1.6 + wave * 0.28) * def.reward));
}

export const TOWER_UNLOCK = { scout: 0, ion: 0, rocket: 0, laser: 0, jedi: 0, bounty: 0 };

/* small helpers */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const dist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;

export { BASE_HP };
