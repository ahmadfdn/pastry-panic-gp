// Pause dialog overlay with Resume, Restart Race and Return to Menu controls.

export function createPauseOverlay(rootEl, handlers) {
  rootEl.innerHTML = `
    <div class="overlay-scrim" id="pauseOverlay" hidden>
      <div class="modal-card">
        <div class="title-badge">RACE PAUSED</div>
        <h2>Pit Stop</h2>
        <div class="modal-actions">
          <button type="button" class="btn-primary" id="btnResume">Resume Race</button>
          <button type="button" class="btn-secondary" id="btnRestartPause">Restart Track</button>
          <button type="button" class="btn-ghost" id="btnMenuPause">Back to Menu</button>
        </div>
      </div>
    </div>
  `;

  const overlay = rootEl.querySelector('#pauseOverlay');
  overlay.querySelector('#btnResume').addEventListener('click', () => handlers.onResume());
  overlay.querySelector('#btnRestartPause').addEventListener('click', () => handlers.onRestart());
  overlay.querySelector('#btnMenuPause').addEventListener('click', () => handlers.onMenu());

  return {
    setVisible(show) {
      overlay.hidden = !show;
    },
  };
}
