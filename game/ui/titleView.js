// Crisp title screen overlay with track selector, driver picker and Play CTA.

import { KART_ROSTER } from '../core/palette.js';
import { TRACKS } from '../track/tracks.js';

export function createTitleView(rootEl, handlers) {
  let selectedTrack = 0;
  let selectedKart = 'berry';

  const trackButtons = TRACKS.map(
    (t, i) => `
      <button type="button" class="pill-choice" data-track="${i}" aria-pressed="${i === 0}">
        <strong>${t.name}</strong>
        <span>${t.subtitle}</span>
      </button>
    `,
  ).join('');

  const kartChips = KART_ROSTER.slice(0, 4).map(
    (k, i) => `
      <button type="button" class="kart-chip" data-kart="${k.id}" aria-pressed="${i === 0}">
        <span class="kart-swatch" style="background:${k.body}"></span>
        <span>${k.name}</span>
      </button>
    `,
  ).join('');

  rootEl.innerHTML = `
    <div class="overlay-scrim" id="titleOverlay" hidden>
      <div class="title-card">
        <div class="title-badge">3-LAP BAKERY GRAND PRIX</div>
        <h1>Pastry Panic <span>GP</span></h1>
        <p class="title-hook">Drift to charge <strong>Glaze Heat</strong>, ignite Sugar Surges across shortcut bridges, and watch the overheat limit.</p>

        <div class="picker-label">CIRCUIT</div>
        <div class="track-grid">${trackButtons}</div>

        <div class="picker-label">KART</div>
        <div class="kart-grid">${kartChips}</div>

        <div class="title-actions">
          <button type="button" class="btn-primary" id="btnStartRace">Start Race</button>
        </div>
      </div>
    </div>
  `;

  const overlay = rootEl.querySelector('#titleOverlay');
  overlay.querySelectorAll('[data-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTrack = Number(btn.dataset.track);
      overlay.querySelectorAll('[data-track]').forEach((b) => {
        b.setAttribute('aria-pressed', String(Number(b.dataset.track) === selectedTrack));
      });
      handlers.onSelectTrack(selectedTrack);
    });
  });

  overlay.querySelectorAll('[data-kart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedKart = btn.dataset.kart;
      overlay.querySelectorAll('[data-kart]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.kart === selectedKart));
      });
      handlers.onSelectKart(selectedKart);
    });
  });

  overlay.querySelector('#btnStartRace').addEventListener('click', () => {
    handlers.onStart(selectedTrack, selectedKart);
  });

  return {
    setVisible(show) {
      overlay.hidden = !show;
    },
    setSelection(trackIdx, kartId) {
      selectedTrack = trackIdx;
      selectedKart = kartId;
      overlay.querySelectorAll('[data-track]').forEach((b) => {
        b.setAttribute('aria-pressed', String(Number(b.dataset.track) === selectedTrack));
      });
      overlay.querySelectorAll('[data-kart]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.kart === selectedKart));
      });
    },
  };
}
