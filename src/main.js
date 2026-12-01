/* ============================================================
   UI wiring, drag & drop, input, loop
   ============================================================ */

import { TOWERS, TOWER_ORDER, TOWER_GROUPS, TARGET_MODES, getMap, MAPS, MAP_ORDER, makeWave, waveRoster, ENEMY_TYPES, waveReward, towerLevel, sellValue } from './data.js';
import { Game } from './game.js';
import { towerThumbnail } from './art.js';
import { AudioEngine } from './audio.js';

const $ = (sel) => document.querySelector(sel);
const canvas = $('#game');
const stage = $('#stage');
const shop = $('#shop');
const towerList = $('#towerList');
const buildPanel = $('#buildPanel');
const inspectPanel = $('#inspectPanel');
const placeHint = $('#placeHint');
const dragGhost = $('#dragGhost');
const startScreen = $('#startScreen');
const homeScreen = $('#homeScreen');
const mapScreen = $('#mapScreen');
const hangarScreen = $('#hangarScreen');
const endScreen = $('#endScreen');
const pauseModal = $('#pauseModal');
const settingsModal = $('#settingsModal');

const menuScreens = { start: startScreen, home: homeScreen, map: mapScreen, hangar: hangarScreen };

const audio = new AudioEngine();
const AUTO_WAVE_DELAY = 2;
let autoWave = false;
let autoWaveTimer = AUTO_WAVE_DELAY;
let game;
let selectedType = null;
let ghostVisible = false;
let activeCard = null;
let bestWave = Number(localStorage.getItem('to-best') || 0);
let selectedMap = getMap(localStorage.getItem('to-map') || MAP_ORDER[0]);
let hangarGroup = 'all';
let hangarStats = [];

const callbacks = {
  toast: (message, type) => toast(message, type),
  onWaveStart: () => syncUI(true),
  onWaveClear: () => syncUI(true),
  onBoss: () => syncUI(true),
  onEnd: (win) => finishRun(win),
};

game = new Game(canvas, audio, callbacks);
window.__game = game;

/* ---------------- helpers ---------------- */

const COIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8.5 5v10L12 22l-8.5-5V7z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v10M9 9h6M9 15h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}

function showMenuScreen(name) {
  for (const [key, screen] of Object.entries(menuScreens)) {
    screen.classList.toggle('hidden', key !== name);
  }
  endScreen.classList.add('hidden');
  pauseModal.classList.add('hidden');
  settingsModal.classList.add('hidden');
  if (name === 'home') syncMenuLabels();
}

function hideMenuScreens() {
  for (const screen of Object.values(menuScreens)) screen.classList.add('hidden');
}

function syncMenuLabels() {
  const bestText = bestWave > 0 ? `WAVE ${bestWave}` : 'NO RUNS YET';
  const bestValue = bestWave > 0 ? String(bestWave) : '0';
  if ($('#hubBest')) $('#hubBest').textContent = bestValue;
  if ($('#hubMapLabel')) $('#hubMapLabel').textContent = `${selectedMap.planet} · ${selectedMap.site}`;
  document.querySelectorAll('.best-wave').forEach((el) => { el.textContent = bestValue; });
  const rank = Math.max(1, Math.min(12, 1 + Math.floor(bestWave / 3)));
  document.querySelectorAll('.rank-label').forEach((el) => { el.textContent = `LV ${rank} FIELD COMMANDER`; });
  document.querySelectorAll('.rank-fill').forEach((el) => { el.style.width = `${Math.min(100, 10 + bestWave * 3.4)}%`; });
  document.querySelectorAll('.best-run').forEach((el) => { el.textContent = bestText; });
}

function uiTheme() {
  return (game && game.started && game.map) ? game.map.theme : selectedMap.theme;
}

function towerThumb(type, size, cls = '') {
  const src = towerThumbnail(type, uiTheme(), size);
  return `<img class="tower-thumb${cls ? ` ${cls}` : ''}" data-tower-thumb="${type}" data-thumb-size="${size}" src="${src}" alt="" draggable="false">`;
}

function refreshTowerThumbs() {
  const theme = uiTheme();
  for (const img of document.querySelectorAll('img[data-tower-thumb]')) {
    const type = img.dataset.towerThumb;
    const size = Number(img.dataset.thumbSize || 96);
    img.src = towerThumbnail(type, theme, size);
  }
}

function hangarCardMarkup({ type, def, power, range, rate }, max) {
  const pct = (v, m) => Math.round(18 + (v / m) * 82);
  const bar = (label, v, m) => `<span><em>${label}</em><i><b style="width:${pct(v, m)}%"></b></i></span>`;
  return `<article class="hangar-card" style="--accent:${def.color}">
    <span class="hangar-card-glow" aria-hidden="true"></span>
    <span class="hangar-watermark" aria-hidden="true">${towerThumb(type, 160)}</span>
    <div class="hangar-card-top">
      <span class="hangar-card-icon">${towerThumb(type, 96)}</span>
      <div class="hangar-card-id">
        <span class="hangar-role">${def.role}</span>
        <b>${def.name}</b>
        <small>${def.cost} CR TO DEPLOY · KEY ${def.hotkey}</small>
      </div>
      <span class="hangar-tier">TIER 1–4</span>
    </div>
    <p>${def.desc}</p>
    <div class="hangar-meters">
      ${bar('DMG', power, max.power)}
      ${bar('RNG', range, max.range)}
      ${bar('RATE', rate, max.rate)}
    </div>
    <div class="hangar-pips">
      <i class="on"></i><i></i><i></i><i></i>
      <span>FIELD UPGRADES</span>
    </div>
  </article>`;
}

function syncHangarTabs() {
  for (const tab of $('#hangarTabs')?.children || []) {
    const active = tab.dataset.hangarGroup === hangarGroup;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }
}

function selectHangarGroup(groupId, focus = false) {
  if (hangarGroup === groupId || !TOWER_GROUPS.some(group => group.id === groupId)) return;
  hangarGroup = groupId;
  audio.ui();
  syncHangarTabs();
  renderHangarRoster();
  if (focus) $(`[data-hangar-group="${groupId}"]`)?.focus();
}

function renderHangarTabs() {
  const tabs = $('#hangarTabs');
  if (!tabs) return;
  tabs.innerHTML = TOWER_GROUPS.map((group) => `
    <button class="hangar-tab${group.id === hangarGroup ? ' is-active' : ''}" type="button" role="tab"
      data-hangar-group="${group.id}" aria-selected="${group.id === hangarGroup}" aria-controls="hangarRoster"
      tabindex="${group.id === hangarGroup ? '0' : '-1'}">
      <span>${group.label}</span><b>${group.types.length}</b>
    </button>`).join('');

  const tabButtons = [...tabs.children];
  for (const tab of tabButtons) {
    tab.addEventListener('click', () => selectHangarGroup(tab.dataset.hangarGroup));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const index = tabButtons.indexOf(tab);
      const step = e.key === 'ArrowRight' ? 1 : -1;
      const next = tabButtons[(index + step + tabButtons.length) % tabButtons.length];
      selectHangarGroup(next.dataset.hangarGroup, true);
    });
  }
}

function renderHangarRoster() {
  const roster = $('#hangarRoster');
  if (!roster) return;
  const group = TOWER_GROUPS.find(g => g.id === hangarGroup) || TOWER_GROUPS[0];
  const max = {
    power: Math.max(...hangarStats.map(s => s.power)),
    range: Math.max(...hangarStats.map(s => s.range)),
    rate: Math.max(...hangarStats.map(s => s.rate)),
  };
  const visible = new Set(group.types);
  roster.innerHTML = hangarStats
    .filter(stat => visible.has(stat.type))
    .map(stat => hangarCardMarkup(stat, max))
    .join('');
  roster.scrollTop = 0;
  const note = $('#hangarFootNote');
  if (note) {
    note.textContent = group.id === 'all'
      ? `SHOWING ALL ${hangarStats.length} UNIT CLASSES · SCROLL TO BROWSE`
      : `${group.types.length} ${group.label} CLASSES · ALL ${hangarStats.length} AVAILABLE IN EVERY MISSION`;
  }
}

function renderMenuRoster() {
  const preview = TOWER_ORDER.map(type => `<span class="hub-mini-icon">${towerThumb(type, 64)}</span>`).join('');
  if ($('#hubTowerPreview')) $('#hubTowerPreview').innerHTML = preview;

  hangarStats = TOWER_ORDER.map((type) => {
    const def = TOWERS[type];
    return {
      type, def,
      power: def.damage[3],
      range: def.range[3],
      rate: 1 / def.cooldown[3],
    };
  });
  renderHangarTabs();
  renderHangarRoster();
}

function setSelectedMap(map) {
  selectedMap = getMap(map && map.id ? map.id : map);
  localStorage.setItem('to-map', selectedMap.id);
  const label = `${selectedMap.planet} · ${selectedMap.site}`;
  const nameEl = $('.map-name');
  if (nameEl) nameEl.innerHTML = `<span class="dot"></span>${label}`;
  for (const tile of document.querySelectorAll('.map-tile[data-map]')) {
    const active = tile.dataset.map === selectedMap.id;
    tile.classList.toggle('selected', active);
    tile.setAttribute('aria-pressed', active ? 'true' : 'false');
    const ready = tile.querySelector('.map-ready');
    if (ready) ready.textContent = active ? 'SELECTED' : 'READY';
    const action = tile.querySelector('.map-status b');
    if (action) action.textContent = active ? 'DEPLOY' : 'SELECT';
  }
  const dockSub = $('#mapDockPlayBtn small');
  if (dockSub) dockSub.textContent = selectedMap.site;
  const scenery = $('#mapScenery');
  if (scenery) {
    const nextScene = `assets/maps/${selectedMap.id}.svg`;
    if (scenery.getAttribute('src') !== nextScene) scenery.src = nextScene;
  }
  syncMenuLabels();
  renderMenuRoster();
  refreshTowerThumbs();
}

function pointToMap(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const px = clientX - r.left;
  const py = clientY - r.top;
  return {
    px, py,
    nx: px / Math.max(1, r.width),
    ny: py / Math.max(1, r.height),
    inside: px >= 0 && py >= 0 && px <= r.width && py <= r.height,
  };
}

let toastTimer = 0;
function toast(message, type = '') {
  const wrap = $('#toasts');
  const key = message + type;
  const now = performance.now();
  const existing = [...wrap.children].find(el => el.dataset.key === key);
  if (existing && now - toastTimer < 500) return;
  toastTimer = now;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.dataset.key = key;
  el.textContent = message;
  wrap.appendChild(el);
  while (wrap.children.length > 3) wrap.removeChild(wrap.firstChild);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, 2600);
}

function buildCards() {
  for (const type of TOWER_ORDER) {
    const def = TOWERS[type];
    const card = document.createElement('button');
    card.className = 'tower-card';
    card.dataset.type = type;
    card.setAttribute('role', 'listitem');
    card.setAttribute('aria-label', `${def.name}, ${def.cost} credits`);
    card.title = `${def.name} — ${def.cost} credits\n${def.desc}\nDrag onto the map or tap, then tap a build spot.`;
    card.innerHTML = `
      <span class="hotkey">${def.hotkey}</span>
      <span class="tower-icon">${towerThumb(type, 96)}</span>
      <span class="tower-name">${def.short}</span>
      <span class="cost">${COIN}${def.cost}</span>
    `;
    card.addEventListener('pointerdown', (e) => onCardDown(e, type, card));
    towerList.appendChild(card);
  }
}

function setArmed(type) {
  for (const el of towerList.children) el.classList.toggle('armed', el.dataset.type === type);
  activeCard = type ? [...towerList.children].find(el => el.dataset.type === type) : null;
  placeHint.classList.toggle('hidden', !type);
}

function cancelPlacement(silent = false) {
  if (!game.pendingType && !selectedType) return;
  game.setPending(null);
  game.setPreview(null);
  selectedType = null;
  setArmed(null);
  dragGhost.classList.add('hidden');
  ghostVisible = false;
  if (!silent) audio.ui();
}

/* ---------------- drag & drop ---------------- */

let drag = null;

function onCardDown(e, type, card) {
  if (e.button !== undefined && e.button !== 0) return;
  if (!game.started) return;
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  const touch = e.pointerType === 'touch' || e.pointerType === 'pen';
  // On touch, leave the default gesture alone so a vertical swipe can scroll
  // the hangar drawer. Mouse drags can suppress selection immediately.
  if (!touch) e.preventDefault();
  audio.ensure();
  drag = {
    type,
    card,
    startX: e.clientX,
    startY: e.clientY,
    moved: false,
    touch,
    pointerId: e.pointerId,
    captured: false,
  };
  // Pointer capture is only needed for mouse drags; capturing a touch pointer
  // can fight the browser's native scroll gesture.
  if (!touch) {
    try {
      card.setPointerCapture(e.pointerId);
      drag.captured = true;
    } catch {}
  }
}

function affordCard(type) {
  const def = TOWERS[type];
  if (game.credits >= def.cost) return true;
  audio.error();
  toast(`Need ${def.cost - game.credits} more credits for ${def.short}`, 'bad');
  return false;
}

window.addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.moved) {
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (drag.touch && Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx) * 1.15) {
      // Clearly a vertical swipe: cancel the drag and let the drawer scroll.
      drag = null;
      return;
    }
    if (Math.hypot(dx, dy) < 8) return;
    if (!affordCard(drag.type)) {
      const d = drag;
      drag = null;
      try { if (d.captured && d.card.hasPointerCapture(d.pointerId)) d.card.releasePointerCapture(d.pointerId); } catch {}
      d.card.classList.remove('dragging');
      return;
    }
    drag.moved = true;
    audio.ensure();
    // close inspector + arm the tower
    closeInspector(true);
    if (selectedType) cancelPlacement(true);
    selectedType = drag.type;
    game.setPending(drag.type);
    setArmed(drag.type);
    drag.card.classList.add('dragging');
    dragGhost.innerHTML = `
      <span class="tower-icon">${towerThumb(drag.type, 64)}</span>
      <span class="ghost-name">${TOWERS[drag.type].short}</span>
      <span class="ghost-cost">${COIN}${TOWERS[drag.type].cost}</span>`;
    dragGhost.classList.remove('hidden');
    dragGhost.classList.remove('bad');
    ghostVisible = true;
    audio.ui();
  }
  if (!drag.moved) return;
  dragGhost.style.left = `${e.clientX}px`;
  dragGhost.style.top = `${e.clientY}px`;
  const pos = pointToMap(e.clientX, e.clientY);
  if (pos.inside) {
    game.setPreview(pos.nx, pos.ny);
    const valid = game.preview?.valid ?? false;
    dragGhost.classList.toggle('bad', !valid);
    placeHint.classList.add('hidden');
  } else {
    game.setPreview(null);
    dragGhost.classList.remove('bad');
  }
});

window.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const d = drag;
  drag = null;
  try { if (d.captured && d.card.hasPointerCapture(d.pointerId)) d.card.releasePointerCapture(d.pointerId); } catch {}
  d.card.classList.remove('dragging');
  dragGhost.classList.add('hidden');
  ghostVisible = false;

  if (!d.moved) {
    if (!affordCard(d.type)) return;
    // tap on the card → arm placement for the next map tap
    if (selectedType === d.type) {
      cancelPlacement();
    } else {
      closeInspector(true);
      game.setPending(d.type);
      selectedType = d.type;
      setArmed(d.type);
      audio.ui();
      toast(`Tap a build spot to deploy ${TOWERS[d.type].short}`);
    }
    return;
  }

  const pos = pointToMap(e.clientX, e.clientY);
  let placed = false;
  let reason = '';
  if (pos.inside) {
    const res = game.placeTower(d.type, pos.nx, pos.ny);
    placed = res.ok;
    reason = res.reason;
  }
  game.setPending(null);
  game.setPreview(null);
  selectedType = null;
  setArmed(null);
  if (placed) {
    toast(`${TOWERS[d.type].name} deployed`, 'good');
  } else if (pos.inside && reason) {
    audio.error();
    toast(reason, 'bad');
  }
  syncUI(true);
});

window.addEventListener('pointercancel', () => {
  if (!drag) return;
  const card = drag.card;
  drag = null;
  card.classList.remove('dragging');
  dragGhost.classList.add('hidden');
  game.setPending(null);
  game.setPreview(null);
  selectedType = null;
  setArmed(null);
});

/* ---------------- map input ---------------- */

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('pointerdown', (e) => {
  if (!game.started) return;
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  if (e.button !== undefined && e.button !== 0) return;
  audio.ensure();
  const pos = pointToMap(e.clientX, e.clientY);
  if (!pos.inside) return;

  if (game.pendingType) {
    e.preventDefault();
    const type = game.pendingType;
    const res = game.placeTower(type, pos.nx, pos.ny);
    if (res.ok) {
      game.setPending(null);
      game.setPreview(null);
      selectedType = null;
      setArmed(null);
      toast(`${TOWERS[type].name} deployed`, 'good');
    } else {
      audio.error();
      toast(res.reason || 'Cannot build there', 'bad');
    }
    syncUI(true);
    return;
  }

  const tower = game.towerAt(pos.px, pos.py);
  if (tower) {
    selectTower(tower);
    audio.ui();
  } else {
    closeInspector();
    game.selectTower(null);
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!game.pendingType) return;
  const pos = pointToMap(e.clientX, e.clientY);
  if (pos.inside) game.setPreview(pos.nx, pos.ny);
  else game.setPreview(null);
});

canvas.addEventListener('pointerleave', () => {
  if (game.pendingType) game.setPreview(null);
});

/* ---------------- inspector ---------------- */

const INSPECT_TABS = ['stats', 'upgrade', 'orders'];

function setInspectTab(tab, focus = false) {
  if (!INSPECT_TABS.includes(tab)) tab = 'upgrade';
  for (const btn of document.querySelectorAll('[data-inspect-tab]')) {
    const active = btn.dataset.inspectTab === tab;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
    btn.tabIndex = active ? 0 : -1;
  }
  for (const panel of document.querySelectorAll('[data-inspect-panel]')) {
    panel.classList.toggle('hidden', panel.dataset.inspectPanel !== tab);
  }
  if (focus) $(`[data-inspect-tab="${tab}"]`)?.focus();
}

const inspectTabButtons = [...document.querySelectorAll('[data-inspect-tab]')];
for (const btn of inspectTabButtons) {
  btn.addEventListener('click', () => {
    setInspectTab(btn.dataset.inspectTab);
    audio.ui();
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const index = inspectTabButtons.indexOf(btn);
    const step = e.key === 'ArrowRight' ? 1 : -1;
    const next = inspectTabButtons[(index + step + inspectTabButtons.length) % inspectTabButtons.length];
    setInspectTab(next.dataset.inspectTab, true);
  });
}
setInspectTab('upgrade');

function formatStat(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function signedStat(value, decimals = 0) {
  const shown = decimals ? value.toFixed(decimals) : String(Math.round(value));
  return `${value >= 0 ? '+' : ''}${shown}`;
}

function selectTower(tower, quiet = false) {
  if (!tower) return;
  game.selectTower(tower);
  selectedType = null;
  setArmed(null);
  game.setPreview(null);
  buildPanel.classList.add('hidden');
  inspectPanel.classList.remove('hidden');
  refreshInspector();
  if (!quiet) audio.ui();
}

function closeInspector(quiet = false) {
  if (inspectPanel.classList.contains('hidden') && !game.selected) return;
  inspectPanel.classList.add('hidden');
  buildPanel.classList.remove('hidden');
  game.selectTower(null);
  if (!quiet) audio.ui();
}

function refreshInspector() {
  const t = game.selected;
  if (!t) { closeInspector(true); return; }
  const def = TOWERS[t.type];
  const lv = towerLevel(t.type, t.level);
  $('#inspectIcon').innerHTML = towerThumb(t.type, 96);
  $('#inspectName').textContent = def.name;
  $('#inspectLevel').textContent = `LEVEL ${t.level} / 4  ·  ${def.role}`;
  $('#inspectStatus').textContent = `LEVEL ${t.level} OF 4 · ${def.role}`;
  $('#inspectDesc').textContent = def.desc;
  $('#statDamage').textContent = formatStat(lv.damage);
  $('#statRange').textContent = Math.round(lv.range);
  $('#statRate').textContent = `${(1 / lv.cooldown).toFixed(1)}/s`;
  $('#tierTrack').innerHTML = [1, 2, 3, 4].map(step => `<i class="${step <= t.level ? 'on' : ''}"></i>`).join('');
  const mode = TARGET_MODES.find(m => m.id === t.mode) || TARGET_MODES[0];
  $('#targetMode').textContent = mode.label;
  $('#targetBtn').title = `Priority: ${mode.desc}. Tap to change.`;
  const up = $('#upgradeBtn');
  const preview = $('#upgradePreview');
  if (lv.nextLevel) {
    up.classList.remove('maxed');
    up.classList.toggle('disabled', game.credits < lv.upgrade);
    up.querySelector('.up-label').textContent = `UPGRADE TO LEVEL ${lv.nextLevel}`;
    up.querySelector('.up-cost').innerHTML = `${COIN}<b id="upgradeCost">${fmt(lv.upgrade)}</b>`;
    $('#upgradeDelta').textContent = lv.note;
    up.title = `Upgrade for ${lv.upgrade} credits: ${lv.note}`;
    const next = towerLevel(t.type, lv.nextLevel);
    const rateDelta = (1 / next.cooldown) - (1 / lv.cooldown);
    const damageDelta = next.damage - lv.damage;
    preview.innerHTML = `
      <div class="up-preview-head"><span>NEXT TIER</span><b>LEVEL ${lv.nextLevel}</b></div>
      <div class="up-preview-grid">
        <div><span>DMG</span><b>${formatStat(next.damage)}</b><em>${signedStat(damageDelta, Number.isInteger(damageDelta) ? 0 : 1)}</em></div>
        <div><span>RNG</span><b>${Math.round(next.range)}</b><em>${signedStat(next.range - lv.range)}</em></div>
        <div><span>RATE</span><b>${(1 / next.cooldown).toFixed(1)}/s</b><em>${signedStat(rateDelta, 1)}</em></div>
      </div>`;
  } else {
    up.classList.add('maxed');
    up.classList.remove('disabled');
    up.querySelector('.up-label').textContent = 'ELITE TIER REACHED';
    up.querySelector('.up-cost').innerHTML = '<b>MAX</b>';
    $('#upgradeDelta').textContent = 'This tower is fully upgraded';
    up.title = 'Fully upgraded';
    preview.innerHTML = '<div class="up-preview-head"><span>TIER STATUS</span><b>MAX</b></div><div class="up-preview-max">Fully upgraded — no further field upgrades.</div>';
  }
  $('#sellValue').textContent = fmt(sellValue(t));
}

function syncInspectorAffordability() {
  const t = game.selected;
  if (!t) return;
  const lv = towerLevel(t.type, t.level);
  if (lv.nextLevel) {
    $('#upgradeBtn').classList.toggle('disabled', game.credits < lv.upgrade);
  }
}

$('#inspectClose').addEventListener('click', () => closeInspector());
$('#targetBtn').addEventListener('click', () => {
  game.cycleTarget();
  refreshInspector();
});
$('#upgradeBtn').addEventListener('click', () => {
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  const res = game.upgradeSelected();
  if (res.ok) {
    toast(`Upgraded to level ${game.selected.level}`, 'good');
    refreshInspector();
    syncUI(true);
  } else {
    audio.error();
    toast(res.reason || 'Cannot upgrade', 'bad');
  }
});
$('#sellBtn').addEventListener('click', () => {
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  const t = game.selected;
  if (!t) return;
  const name = TOWERS[t.type].name;
  const res = game.sellSelected();
  if (res.ok) {
    toast(`${name} sold for ${res.value} credits`, 'good');
    closeInspector(true);
    syncUI(true);
  }
});

/* ---------------- HUD / wave ---------------- */

let lastHud = { credits: -1, lives: -1, wave: -1, started: false, map: '' };
let lastIntelKey = '';

function syncIntel(h) {
  const activeMap = game.started ? game.map : selectedMap;
  const key = `${activeMap.id}:${game.started}:${h.wave}:${h.phase}`;
  if (key === lastIntelKey) return;
  lastIntelKey = key;
  const body = $('#intelBody');
  const threat = $('#intelThreat');
  const title = $('#intelTitle');
  if (!body) return;
  if (!game.started) {
    body.innerHTML = '<span class="intel-tip">Deploy the outpost to see enemy movements.</span>';
    threat.textContent = 'STANDBY';
    threat.className = 'threat';
    return;
  }
  if (h.phase === 'victory' || h.phase === 'defeat') {
    body.innerHTML = '<span class="intel-tip">Mission concluded. Redeploy for another run.</span>';
    threat.textContent = h.phase === 'victory' ? 'SECURED' : 'OFFLINE';
    threat.className = 'threat';
    return;
  }
  title.textContent = h.phase === 'wave' ? 'WAVE INTEL' : 'NEXT WAVE INTEL';
  const specs = makeWave(h.wave, activeMap.id);
  const counts = {};
  for (const s of specs) counts[s.type] = (counts[s.type] || 0) + 1;
  const roster = waveRoster(h.wave, activeMap.id);
  const order = [...new Set([roster.line, roster.fast, roster.heavy, roster.boss])];
  body.innerHTML = order
    .filter(t => counts[t])
    .map((t) => {
      const def = ENEMY_TYPES[t];
      return `<span class="intel-chip"><i class="enemy-dot ${def.boss ? 'boss' : ''}" style="--dotc:${def.color}"></i><b>${counts[t]}</b>${def.short}</span>`;
    })
    .join('');
  let level = 'LOW';
  const bossEvery = activeMap.bossEvery ?? 10;
  const bossWave = (bossEvery > 0 && h.wave % bossEvery === 0) || h.wave === activeMap.waves;
  if (h.wave > 18 || bossWave) level = 'EXTREME';
  else if (h.wave > 11) level = 'HIGH';
  else if (h.wave > 4) level = 'MODERATE';
  threat.textContent = `${level} THREAT`;
  threat.className = `threat ${level === 'MODERATE' ? 'moderate' : level === 'HIGH' ? 'high' : level === 'EXTREME' ? 'extreme' : ''}`;
}

function syncUI(force = false) {
  if (!game) return;
  const h = game.hud();
  const activeMap = game.started ? game.map : selectedMap;

  if (force || activeMap.id !== lastHud.map) {
    const mapName = $('.map-name');
    if (mapName) mapName.innerHTML = `<span class="dot"></span>${activeMap.planet} · ${activeMap.site}`;
    lastHud.map = activeMap.id;
  }

  const creditsEl = $('#credits');
  const livesEl = $('#lives');
  if (force || h.credits !== lastHud.credits) {
    creditsEl.textContent = fmt(h.credits);
    lastHud.credits = h.credits;
  }
  if (force || h.lives !== lastHud.lives) {
    livesEl.textContent = h.lives;
    livesEl.parentElement.classList.toggle('low', h.lives <= 5);
    if (h.lives < lastHud.lives && game.started) {
      livesEl.parentElement.classList.remove('bump');
      void livesEl.parentElement.offsetWidth;
      livesEl.parentElement.classList.add('bump');
    }
    lastHud.lives = h.lives;
  }

  const waveEl = $('#waveTag');
  const cap = h.endless ? '&infin;' : activeMap.waves;
  waveEl.innerHTML = `WAVE ${h.wave} <i>/ ${cap}</i>`;
  $('#waveSub').textContent = h.phase === 'wave' ? `${h.alive + h.queue} hostile${h.alive + h.queue === 1 ? '' : 's'}` : h.phase === 'build' ? (h.wave > 1 ? 'Build phase' : 'Prepare defenses') : h.phase === 'victory' ? 'Relay held' : 'Relay lost';
  $('#waveProgress').style.width = `${(h.phase === 'wave' ? h.progress : 0) * 100}%`;

  const statusEl = $('#waveStatus');
  const remaining = h.alive + h.queue;
  statusEl.classList.toggle('active', h.phase === 'wave');
  statusEl.classList.toggle('danger', h.phase === 'defeat' || (h.lives <= 5 && h.phase === 'wave'));
  if (!game.started) {
    statusEl.innerHTML = '<span class="status-dot"></span>Deploy to begin';
  } else if (h.phase === 'wave') {
    statusEl.innerHTML = `<span class="status-dot"></span>Wave ${h.wave} — ${remaining} hostile${remaining === 1 ? '' : 's'} left`;
  } else if (h.phase === 'victory') {
    statusEl.innerHTML = '<span class="status-dot"></span>Outpost secured';
  } else if (h.phase === 'defeat') {
    statusEl.innerHTML = '<span class="status-dot"></span>Relay destroyed';
  } else if (h.lives <= 5) {
    statusEl.innerHTML = `<span class="status-dot"></span>Relay critical — ${h.lives} integrity`;
  } else {
    statusEl.innerHTML = `<span class="status-dot"></span>Wave ${h.wave} ready — ${game.towers.length ? 'send when ready' : 'place your towers'}`;
  }

  const send = $('#nextWaveBtn');
  const autoBtn = $('#autoWaveBtn');
  const canSend = game.started && h.phase === 'build';
  const canStopAuto = game.started && autoWave && (h.phase === 'build' || h.phase === 'wave');
  send.disabled = !(canSend || canStopAuto);
  send.classList.toggle('in-wave', game.started && (h.phase === 'wave' || h.phase === 'victory' || h.phase === 'defeat'));
  send.classList.toggle('auto', autoWave);
  send.setAttribute('aria-pressed', String(autoWave));
  send.title = autoWave ? 'Auto-start active — tap to stop' : 'Send the next wave';
  autoBtn.disabled = !game.started || autoWave || h.phase === 'victory' || h.phase === 'defeat';
  autoBtn.setAttribute('aria-pressed', String(autoWave));
  $('#sendRow').classList.toggle('auto-on', autoWave);
  if (!game.started) {
    $('#sendLabel').textContent = 'Deploy Outpost';
    $('#sendSub').textContent = 'Place towers, hold the relay';
  } else if (h.phase === 'build') {
    $('#sendLabel').textContent = autoWave ? `Auto Wave ${h.wave}` : `Send Wave ${h.wave}`;
    $('#sendSub').textContent = autoWave
      ? `Launching in ${Math.max(0, Math.ceil(autoWaveTimer))}s · tap to stop`
      : `Clear bonus +${waveReward(h.wave)} credits`;
  } else if (h.phase === 'wave') {
    $('#sendLabel').textContent = `Wave ${h.wave} in progress`;
    $('#sendSub').textContent = autoWave
      ? 'Auto-start on · tap to stop'
      : `${remaining} hostile${remaining === 1 ? '' : 's'} remaining`;
  } else if (h.phase === 'victory') {
    $('#sendLabel').textContent = 'Outpost secured';
    $('#sendSub').textContent = 'The relay is safe';
  } else {
    $('#sendLabel').textContent = 'Relay destroyed';
    $('#sendSub').textContent = 'Redeploy to try again';
  }

  // affordability
  for (const el of towerList.children) {
    const def = TOWERS[el.dataset.type];
    el.classList.toggle('poor', game.started && (h.phase === 'build' || h.phase === 'wave') && h.credits < def.cost);
    el.disabled = !game.started || h.phase === 'victory' || h.phase === 'defeat';
  }
  syncInspectorAffordability();

  syncIntel(h);

  // boss bar
  const bossBar = $('#bossBar');
  if (h.boss) {
    bossBar.classList.remove('hidden');
    $('#bossName').textContent = h.boss.name;
    $('#bossHp').textContent = `${Math.round(h.boss.pct * 100)}%`;
    $('#bossFill').style.width = `${h.boss.pct * 100}%`;
  } else {
    bossBar.classList.add('hidden');
  }

  // toggles
  $('#btnSpeed').textContent = `${game.speed}×`;
  $('#btnSpeed').classList.toggle('on', game.speed > 1);
  $('#btnPause').classList.toggle('paused', game.paused);
  document.body.classList.toggle('muted', audio.muted);
  document.querySelectorAll('.sound-toggle').forEach((el) => {
    const label = el.querySelector('.sound-state');
    if (label) label.textContent = audio.muted ? 'OFF' : 'ON';
    else el.textContent = `SOUND: ${audio.muted ? 'OFF' : 'ON'}`;
  });
  document.querySelectorAll('.settings-row.sound-toggle').forEach((el) => {
    el.setAttribute('aria-pressed', String(!audio.muted));
  });
  $('#btnMute').setAttribute('aria-label', audio.muted ? 'Unmute sound' : 'Mute sound');

  placeHint.classList.toggle('hidden', !game.pendingType || game.paused || !game.started);

  if (game.selected) {
    if (!inspectPanel.classList.contains('hidden')) {
      // avoid stomping the upgrade button while the user might be tapping it
      $('#sellValue').textContent = fmt(sellValue(game.selected));
    }
  } else if (!inspectPanel.classList.contains('hidden')) {
    closeInspector(true);
  }
  lastHud.started = game.started;
}

$('#btnSpeed').addEventListener('click', () => {
  if (!game.started) return;
  const speeds = [1, 2, 3];
  const i = speeds.indexOf(game.speed);
  game.setSpeed(speeds[(i + 1) % speeds.length]);
  audio.ui();
  syncUI(true);
});

$('#btnMute').addEventListener('click', () => {
  audio.ensure();
  audio.setMuted(!audio.muted);
  if (!audio.muted) audio.ui();
  syncUI(true);
});

function toggleSound() {
  audio.ensure();
  audio.setMuted(!audio.muted);
  if (!audio.muted) audio.ui();
  syncUI(true);
}
document.querySelectorAll('.sound-toggle').forEach((btn) => btn.addEventListener('click', toggleSound));

function bindVolumeSlider(id, outputId, category, initialVolume) {
  const slider = $(`#${id}`);
  const output = $(`#${outputId}`);
  const initialPercent = Math.round(initialVolume * 100);
  slider.value = String(initialPercent);
  output.value = `${initialPercent}%`;
  output.textContent = `${initialPercent}%`;
  slider.addEventListener('input', () => {
    const percent = Number(slider.value);
    output.value = `${percent}%`;
    output.textContent = `${percent}%`;
    audio.ensure();
    audio.setVolume(category, percent / 100);
  });
}

bindVolumeSlider('musicVolume', 'musicVolumeValue', 'music', audio.musicVolume);
bindVolumeSlider('effectsVolume', 'effectsVolumeValue', 'effects', audio.effectsVolume);

$('#btnPause').addEventListener('click', () => setPaused(!game.paused));
$('#resumeBtn').addEventListener('click', () => setPaused(false));
$('#restartBtn').addEventListener('click', () => restartRun());
function setPaused(paused) {
  if (!game.started) return;
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  game.paused = paused;
  pauseModal.classList.toggle('hidden', !paused);
  if (paused) {
    cancelPlacement(true);
    closeInspector(true);
    audio.ui();
  } else {
    audio.ui();
  }
  syncUI(true);
}

function restartRun() {
  runFinished = false;
  resetAutoWave();
  pauseModal.classList.add('hidden');
  endScreen.classList.add('hidden');
  hideMenuScreens();
  game.reset();
  game.started = true;
  game.paused = false;
  game.speed = 1;
  selectedType = null;
  drag = null;
  closeInspector(true);
  setArmed(null);
  dragGhost.classList.add('hidden');
  placeHint.classList.add('hidden');
  syncUI(true);
  audio.ensure();
  toast('Wave 1 ready — drag a tower from the hangar', 'good');
}

function quitToMap() {
  runFinished = false;
  resetAutoWave();
  pauseModal.classList.add('hidden');
  endScreen.classList.add('hidden');
  cancelPlacement(true);
  closeInspector(true);
  game.reset();
  game.started = false;
  game.paused = false;
  selectedType = null;
  drag = null;
  setArmed(null);
  dragGhost.classList.add('hidden');
  placeHint.classList.add('hidden');
  showMenuScreen('map');
  syncUI(true);
}

/* ---------------- wave launch & auto-start ---------------- */

const nextWaveBtn = $('#nextWaveBtn');
const autoWaveBtn = $('#autoWaveBtn');

function launchWave(fromAuto = false, quiet = false) {
  if (!game.started || game.paused) return false;
  if (game.phase !== 'build' || game.waveActive) return false;
  if (!fromAuto) cancelPlacement(true);
  const started = game.startWave();
  if (started) {
    audio.ui();
    if (!quiet) toast(`Wave ${game.waveNumber} incoming${fromAuto ? ' — auto-start' : ''}`, 'bad');
    syncUI(true);
  }
  return started;
}

function setAutoWave(next, announce = true) {
  if (!game.started || game.phase === 'victory' || game.phase === 'defeat') return;
  if (!!next === autoWave) return;
  autoWave = !!next;
  autoWaveTimer = AUTO_WAVE_DELAY;
  syncUI(true);
  if (announce) {
    audio.ui();
    toast(autoWave ? 'Auto waves engaged — tap the big button to stop' : 'Auto waves stopped', 'good');
  }
}

function engageAutoWave() {
  if (!game.started || autoWave) return;
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  const launchNow = game.phase === 'build' && !game.waveActive;
  setAutoWave(true, false);
  audio.ui();
  if (launchNow) {
    autoWaveTimer = AUTO_WAVE_DELAY;
    launchWave(true, true);
    toast(`Auto waves engaged — wave ${game.waveNumber} incoming`, 'good');
  } else {
    toast('Auto waves armed — the next wave launches automatically', 'good');
  }
  syncUI(true);
}

function toggleAutoWave() {
  if (!game.started) return;
  if (autoWave) setAutoWave(false);
  else engageAutoWave();
}

function resetAutoWave() {
  autoWave = false;
  autoWaveTimer = AUTO_WAVE_DELAY;
  if (autoWaveBtn) autoWaveBtn.setAttribute('aria-pressed', 'false');
  if (nextWaveBtn) {
    nextWaveBtn.classList.remove('auto');
    nextWaveBtn.setAttribute('aria-pressed', 'false');
  }
  $('#sendRow')?.classList.remove('auto-on');
}

function updateAutoWave(dt) {
  if (!game.started || game.paused || !autoWave) return;
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  if (game.phase !== 'build') {
    autoWaveTimer = AUTO_WAVE_DELAY;
    return;
  }
  autoWaveTimer -= Math.min(dt, 0.15);
  if (autoWaveTimer <= 0) {
    autoWaveTimer = AUTO_WAVE_DELAY;
    launchWave(true);
  }
}

nextWaveBtn.addEventListener('click', () => {
  if (!game.started) return;
  if (autoWave) { setAutoWave(false); return; }
  launchWave(false);
});

autoWaveBtn.addEventListener('click', () => {
  engageAutoWave();
});

$('#cancelPlace').addEventListener('click', () => cancelPlacement());

/* ---------------- start / end screens ---------------- */

let runFinished = false;

function startGame(auto = false) {
  audio.ensure();
  hideMenuScreens();
  endScreen.classList.add('hidden');
  pauseModal.classList.add('hidden');
  settingsModal.classList.add('hidden');
  runFinished = false;
  resetAutoWave();
  lastIntelKey = '';
  game.setMap(selectedMap.id);
  game.reset();
  game.started = false;
  game.begin();
  game.paused = false;
  selectedType = null;
  drag = null;
  closeInspector(true);
  setArmed(null);
  dragGhost.classList.add('hidden');
  placeHint.classList.add('hidden');
  setSelectedMap(selectedMap);
  syncUI(true);
  if (!auto) {
    audio.ui();
    toast(`Wave 1 ready — defend ${selectedMap.site.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())}`, 'good');
  }
  towerList.classList.add('intro-pulse');
  setTimeout(() => towerList.classList.remove('intro-pulse'), 2400);
}

function launchSelectedMap(map) {
  if (map) setSelectedMap(map);
  startGame(false);
}

$('#playBtn').addEventListener('click', () => {
  audio.ensure();
  audio.ui();
  showMenuScreen('home');
});
$('#hubBackBtn').addEventListener('click', () => { audio.ui(); showMenuScreen('start'); });
$('#settingsBtn')?.addEventListener('click', () => {
  audio.ensure();
  audio.ui();
  settingsModal.classList.remove('hidden');
});
$('#settingsCloseBtn')?.addEventListener('click', () => {
  audio.ui();
  settingsModal.classList.add('hidden');
});
settingsModal?.addEventListener('click', (e) => {
  if (e.target === settingsModal) settingsModal.classList.add('hidden');
});
$('#chooseMapBtn').addEventListener('click', () => { audio.ui(); showMenuScreen('map'); });
$('#mapBackBtn').addEventListener('click', () => { audio.ui(); showMenuScreen('home'); });
$('#upgradesBtn').addEventListener('click', () => { audio.ui(); showMenuScreen('hangar'); });
$('#hangarBackBtn').addEventListener('click', () => { audio.ui(); showMenuScreen('home'); });

/* extra command-deck navigation */
$('#startHangarBtn')?.addEventListener('click', () => { audio.ensure(); audio.ui(); showMenuScreen('hangar'); });
$('#mapDockPlayBtn')?.addEventListener('click', () => { audio.ensure(); audio.ui(); launchSelectedMap(selectedMap); });
$('#mapDockHomeBtn')?.addEventListener('click', () => { audio.ui(); showMenuScreen('home'); });
$('#hangarDockHomeBtn')?.addEventListener('click', () => { audio.ui(); showMenuScreen('home'); });
document.querySelectorAll('.settings-open').forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.ensure();
    audio.ui();
    settingsModal.classList.remove('hidden');
  });
});

for (const tile of document.querySelectorAll('.map-tile-available[data-map]')) {
  tile.setAttribute('aria-pressed', 'false');
  tile.addEventListener('click', () => {
    const map = MAPS[tile.dataset.map];
    if (!map) return;
    audio.ensure();
    audio.ui();
    if (selectedMap.id === map.id) {
      launchSelectedMap(map);
    } else {
      setSelectedMap(map);
      toast(`${map.planet} selected — press Deploy`, 'good');
    }
  });
}

$('#quitMapBtn').addEventListener('click', () => {
  audio.ui();
  quitToMap();
});
$('#endMapBtn').addEventListener('click', () => {
  audio.ui();
  quitToMap();
});

function updateBest(held) {
  if (held > bestWave) {
    bestWave = held;
    localStorage.setItem('to-best', String(held));
  }
  const label = bestWave > 0 ? `BEST RUN · WAVE ${bestWave}` : 'NO RUNS YET';
  $('#bestRun').textContent = label;
  $('#endBest').textContent = bestWave > 0 ? `PERSONAL BEST · WAVE ${bestWave}` : '';
  syncMenuLabels();
}

function finishRun(win) {
  if (runFinished) return;
  runFinished = true;
  resetAutoWave();
  const playedMap = game.map || selectedMap;
  const held = win ? (game.endless ? game.waveNumber - 1 : playedMap.waves) : Math.max(0, game.waveNumber - 1);
  updateBest(held);
  game.paused = false;
  pauseModal.classList.add('hidden');
  cancelPlacement(true);
  closeInspector(true);

  const title = win ? `${playedMap.site} HELD` : `${playedMap.site} LOST`;
  const wrap = endScreen.querySelector('.end-wrap');
  wrap.classList.toggle('defeat', !win);
  $('#endTitle').textContent = title;
  $('#endEyebrow').innerHTML = `<span></span>${win ? 'MISSION COMPLETE' : 'MISSION REPORT'}<span></span>`;
  $('#endText').textContent = win ? playedMap.endWin : playedMap.endLose;
  $('#endWaves').textContent = fmt(held);
  $('#endKills').textContent = fmt(game.kills);
  $('#endCredits').textContent = fmt(game.creditsEarned);
  $('#endlessBtn').classList.toggle('hidden', !win);
  $('#againBtn').querySelector('span').textContent = win ? 'PLAY AGAIN' : 'REDEPLOY';
  setTimeout(() => {
    if (game.phase === 'victory' || game.phase === 'defeat') {
      endScreen.classList.remove('hidden');
      if (win) audio.victory();
    }
  }, 550);
}

$('#againBtn').addEventListener('click', () => restartRun());
$('#endlessBtn').addEventListener('click', () => {
  runFinished = false;
  audio.ensure();
  endScreen.classList.add('hidden');
  game.continueEndless();
  game.paused = false;
  pauseModal.classList.add('hidden');
  syncUI(true);
  toast('Endless mode — good luck', 'good');
});

/* ---------------- keyboard ---------------- */

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (!settingsModal.classList.contains('hidden')) {
    if (e.key === 'Escape') {
      settingsModal.classList.add('hidden');
      audio.ui();
    }
    return;
  }
  if (!game.started && e.key === 'Escape') {
    if (!mapScreen.classList.contains('hidden') || !hangarScreen.classList.contains('hidden')) { showMenuScreen('home'); return; }
    if (!homeScreen.classList.contains('hidden')) { showMenuScreen('start'); return; }
    return;
  }
  if (e.key === 'Escape') {
    if (game.paused) { setPaused(false); return; }
    if (game.pendingType) { cancelPlacement(); return; }
    if (game.selected) { closeInspector(); return; }
    return;
  }
  if (!game.started) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!startScreen.classList.contains('hidden')) {
        audio.ensure(); audio.ui(); showMenuScreen('home');
      } else if (!homeScreen.classList.contains('hidden')) {
        audio.ui(); showMenuScreen('map');
      } else if (!mapScreen.classList.contains('hidden')) {
        audio.ensure(); audio.ui(); launchSelectedMap(selectedMap);
      } else if (!hangarScreen.classList.contains('hidden')) {
        audio.ui(); showMenuScreen('home');
      }
    }
    return;
  }
  if (e.key === 'p' || e.key === 'P') { setPaused(!game.paused); return; }
  if (e.key === 'm' || e.key === 'M') {
    audio.ensure(); audio.setMuted(!audio.muted); syncUI(true); return;
  }
  if (e.key === 'a' || e.key === 'A') {
    toggleAutoWave(); return;
  }
  const key = e.key.toLowerCase();
  const type = TOWER_ORDER.find(t => TOWERS[t].hotkey.toLowerCase() === key);
  if (type) {
    if (game.credits < TOWERS[type].cost) {
      audio.error();
      toast(`Need ${TOWERS[type].cost - game.credits} more credits for ${TOWERS[type].short}`, 'bad');
      return;
    }
    cancelPlacement(true);
    closeInspector(true);
    game.setPending(type);
    selectedType = type;
    setArmed(type);
    audio.ui();
    toast(`Tap a build spot to deploy ${TOWERS[type].short}`);
    return;
  }
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (game.phase === 'build') {
      cancelPlacement(true);
      game.startWave();
      syncUI(true);
    }
  }
});

/* ---------------- lifecycle ---------------- */

const ro = new ResizeObserver(() => {
  const r = stage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (r.width > 0 && r.height > 0) {
    game.resize(Math.round(r.width), Math.round(r.height), dpr);
  }
});
ro.observe(stage);

window.addEventListener('resize', () => {
  const r = stage.getBoundingClientRect();
  game.resize(Math.round(r.width), Math.round(r.height), Math.min(window.devicePixelRatio || 1, 2));
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.started && !game.paused && game.phase !== 'victory' && game.phase !== 'defeat') {
    setPaused(true);
  }
});

let last = performance.now();
function loop(now) {
  const dt = (now - last) / 1000;
  last = now;
  game.update(dt);
  updateAutoWave(dt);
  game.render();
  requestAnimationFrame(loop);
}

buildCards();
renderMenuRoster();
updateBest(0);
setSelectedMap(selectedMap);
applyMuteClass();
syncUI(true);

function applyMuteClass() {
  document.body.classList.toggle('muted', audio.muted);
}

setInterval(() => syncUI(), 120);

if (new URLSearchParams(location.search).get('play') === '1') {
  setTimeout(() => startGame(true), 200);
}

requestAnimationFrame(loop);


// Prevent pinch zoom / double-tap zoom on iOS Safari.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());
