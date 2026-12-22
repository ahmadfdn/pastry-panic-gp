// Compact spatial HUD with inline SVG item icons, Glaze Heat gauge and corner telemetry.

import { GLAZE_OVERHEAT_SEC, PHASE, RACE_SPEED_DISPLAY_SCALE } from '../core/constants.js';
import { formatRaceTime, ordinal } from '../core/clock.js';
import { GLAZE_COLORS, ITEM_LABELS } from '../core/palette.js';

const ITEM_SVGS = {
  chili: `<svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true"><path d="M22 6c2-2 5-2 6-1-1 3-2 4-4 5" fill="none" stroke="#15803D" stroke-width="3" stroke-linecap="round"/><path d="M23 11c5 5 2 16-9 19-4 1-7-1-6-4 5-1 9-5 10-12 1-3 3-4 5-3z" fill="#EF4444" stroke="#7F1D1D" stroke-width="2"/></svg>`,
  syrup: `<svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true"><rect x="11" y="6" width="14" height="5" rx="2" fill="#7C2D12"/><path d="M12 11h12l4 9v8a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4v-8z" fill="#F59E0B" stroke="#78350F" stroke-width="2"/><path d="M13 18h10" stroke="#FEF3C7" stroke-width="3" stroke-linecap="round"/></svg>`,
  croissant: `<svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true"><path d="M6 21c2-9 9-12 16-9 5 2 8 6 8 10-4-2-8-3-12-2s-8 2-12 1z" fill="#F59E0B" stroke="#78350F" stroke-width="2" stroke-linejoin="round"/><path d="M15 11v9M21 12v8" stroke="#92400E" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  whisk: `<svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true"><circle cx="18" cy="18" r="11" fill="none" stroke="#0D9488" stroke-width="3"/><path d="M11 18h14M18 7v22" stroke="#134E4A" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="18" r="3" fill="#FFF8EE" stroke="#0D9488" stroke-width="2"/></svg>`,
  empty: `<svg viewBox="0 0 36 36" width="26" height="26" aria-hidden="true"><rect x="7" y="7" width="22" height="22" rx="5" fill="none" stroke="#927A62" stroke-width="2" stroke-dasharray="4 3"/></svg>`,
};

export function createHudController(rootEl, handlers) {
  rootEl.innerHTML = `
    <div class="hud-layer" id="hudLayer" hidden>
      <div class="hud-top-left hud-card">
        <div class="hud-pos-block">
          <span class="hud-kicker">POS</span>
          <strong class="hud-pos-val" id="hudPos">1ST</strong>
          <span class="hud-pos-of">/8</span>
        </div>
        <div class="hud-divider"></div>
        <div class="hud-meta-col">
          <div class="hud-stat-row"><span class="hud-kicker">LAP</span><strong id="hudLap">1/3</strong></div>
          <div class="hud-stat-row"><span class="hud-kicker">TIME</span><strong id="hudTime">00:00.0</strong></div>
        </div>
      </div>

      <button type="button" class="hud-item-card hud-card" id="hudItemBtn" aria-label="Use item">
        <span class="hud-item-icon" id="hudItemIcon">${ITEM_SVGS.empty}</span>
        <span class="hud-item-meta">
          <span class="hud-kicker" id="hudItemName">NO ITEM</span>
          <span class="hud-keycap">E / CLICK</span>
        </span>
      </button>

      <div class="hud-top-right">
        <div class="hud-card hud-map-card">
          <canvas id="minimapCanvas" width="136" height="104" aria-label="Track minimap"></canvas>
          <span class="hud-map-label" id="hudTrackName">Countertop Classic</span>
        </div>
        <div class="hud-tool-row">
          <button type="button" class="hud-icon-btn" id="btnCam" title="Camera (C)" aria-label="Toggle camera">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/></svg>
          </button>
          <button type="button" class="hud-icon-btn" id="btnMute" title="Sound (M)" aria-label="Toggle sound">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>
          </button>
          <button type="button" class="hud-icon-btn" id="btnPause" title="Pause (P)" aria-label="Pause race">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
          </button>
        </div>
      </div>

      <div class="hud-countdown" id="hudCountdown" hidden>3</div>
      <div class="hud-banner-wrap" id="hudBanners" aria-live="polite"></div>

      <div class="hud-bottom-left hud-hints">
        <span><kbd>WASD</kbd> Drive</span>
        <span><kbd>SHIFT</kbd> Drift Glaze</span>
        <span><kbd>E</kbd> Item</span>
        <span><kbd>R</kbd> Rescue</span>
      </div>

      <div class="hud-bottom-right hud-card hud-gauge-card">
        <div class="hud-speed-row">
          <strong class="hud-speed-val" id="hudSpeed">0</strong>
          <span class="hud-kicker">KM/H</span>
        </div>
        <div class="glaze-head">
          <span class="hud-kicker">GLAZE HEAT</span>
          <span class="glaze-state" id="hudGlazeState">READY</span>
        </div>
        <div class="glaze-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" id="hudGlazeBarWrap">
          <div class="glaze-fill" id="hudGlazeFill"></div>
          <span class="glaze-tick t1"></span>
          <span class="glaze-tick t2"></span>
          <span class="glaze-tick t3"></span>
        </div>
        <div class="glaze-ticks-label"><span>T1</span><span>T2</span><span>T3</span><span>BURN</span></div>
      </div>
    </div>
  `;

  const layer = rootEl.querySelector('#hudLayer');
  const posEl = rootEl.querySelector('#hudPos');
  const lapEl = rootEl.querySelector('#hudLap');
  const timeEl = rootEl.querySelector('#hudTime');
  const itemBtn = rootEl.querySelector('#hudItemBtn');
  const itemIcon = rootEl.querySelector('#hudItemIcon');
  const itemName = rootEl.querySelector('#hudItemName');
  const trackNameEl = rootEl.querySelector('#hudTrackName');
  const countdownEl = rootEl.querySelector('#hudCountdown');
  const bannersEl = rootEl.querySelector('#hudBanners');
  const speedEl = rootEl.querySelector('#hudSpeed');
  const glazeState = rootEl.querySelector('#hudGlazeState');
  const glazeFill = rootEl.querySelector('#hudGlazeFill');
  const minimapCanvas = rootEl.querySelector('#minimapCanvas');
  const muteBtn = rootEl.querySelector('#btnMute');

  itemBtn.addEventListener('click', () => handlers.onUseItem());
  rootEl.querySelector('#btnCam').addEventListener('click', () => handlers.onCamera());
  muteBtn.addEventListener('click', () => handlers.onMute());
  rootEl.querySelector('#btnPause').addEventListener('click', () => handlers.onPause());

  let lastItemKey = '';
  let lastBannerSig = '';

  function update(state, trackName, muted) {
    const show = state.phase === PHASE.COUNTDOWN || state.phase === PHASE.RACING || state.phase === PHASE.PAUSED;
    layer.hidden = !show;
    if (!show) return;

    const player = state.karts.find((k) => k.isPlayer) || state.karts[0];
    if (!player) return;

    posEl.textContent = ordinal(player.place);
    lapEl.textContent = `${Math.min(state.totalLaps, player.lap + 1)}/${state.totalLaps}`;
    timeEl.textContent = formatRaceTime(state.raceTime);
    trackNameEl.textContent = trackName;
    speedEl.textContent = String(Math.max(0, Math.round(Math.abs(player.speed) * RACE_SPEED_DISPLAY_SCALE)));
    muteBtn.dataset.muted = muted ? 'true' : 'false';

    const itemKey = player.item || 'empty';
    if (itemKey !== lastItemKey) {
      lastItemKey = itemKey;
      itemIcon.innerHTML = ITEM_SVGS[itemKey] || ITEM_SVGS.empty;
      itemName.textContent = player.item ? ITEM_LABELS[player.item].toUpperCase() : 'NO ITEM';
      itemBtn.dataset.hasItem = player.item ? 'true' : 'false';
    }

    const ratio = player.boostTimer > 0
      ? Math.min(1, player.boostTimer / 1.4)
      : Math.min(1, player.driftCharge / GLAZE_OVERHEAT_SEC);
    glazeFill.style.transform = `scaleX(${ratio.toFixed(3)})`;
    let stateLabel = 'READY';
    let barColor = GLAZE_COLORS[0];
    if (player.spinTimer > 0) {
      stateLabel = 'SPIN 1×';
      barColor = GLAZE_COLORS.burn;
    } else if (player.boostTimer > 0) {
      stateLabel = 'SURGE!';
      barColor = '#F97316';
    } else if (player.driftTier > 0) {
      stateLabel = `TIER ${player.driftTier}`;
      barColor = GLAZE_COLORS[player.driftTier];
    } else if (player.drifting) {
      stateLabel = 'HEATING';
      barColor = '#38BDF8';
    }
    glazeState.textContent = stateLabel;
    glazeFill.style.backgroundColor = barColor;

    if (state.phase === PHASE.COUNTDOWN) {
      countdownEl.hidden = false;
      countdownEl.textContent = String(Math.max(1, Math.ceil(state.countdownTimer)));
    } else {
      countdownEl.hidden = true;
    }

    const sig = state.wrongWay ? 'WRONG' : state.banners.map((b) => `${b.id}:${b.text}`).join('|');
    if (sig !== lastBannerSig) {
      lastBannerSig = sig;
      if (state.wrongWay) {
        bannersEl.innerHTML = `<div class="hud-banner tone-danger">WRONG WAY</div>`;
      } else {
        bannersEl.innerHTML = state.banners
          .slice(-1)
          .map((b) => `<div class="hud-banner tone-${b.tone}">${b.text}</div>`)
          .join('');
      }
    }
  }

  return { update, minimapCanvas };
}
