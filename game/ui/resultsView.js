// Race finish podium card with full standings, reconciled stats and retry/next actions.

import { formatRaceTime, ordinal } from '../core/clock.js';
import { TRACKS } from '../track/tracks.js';

export function createResultsView(rootEl, handlers) {
  rootEl.innerHTML = `
    <div class="overlay-scrim results-scrim" id="resultsOverlay" hidden>
      <div class="results-card">
        <div class="results-header">
          <div>
            <div class="title-badge" id="resTrackBadge">COUNTERTOP CLASSIC</div>
            <h2 id="resPlaceTitle">1ST PLACE!</h2>
          </div>
          <div class="results-time-box">
            <span class="hud-kicker">FINISH TIME</span>
            <strong id="resTotalTime">00:00.0</strong>
          </div>
        </div>

        <div class="results-metrics">
          <div class="metric-tile"><span>BEST LAP</span><strong id="resBestLap">00:00.0</strong></div>
          <div class="metric-tile"><span>SURGES</span><strong id="resSurges">0</strong></div>
          <div class="metric-tile"><span>SHORTCUTS</span><strong id="resShortcuts">0</strong></div>
          <div class="metric-tile"><span>ITEM HITS</span><strong id="resHits">0</strong></div>
        </div>

        <table class="standings-table">
          <thead>
            <tr><th>#</th><th>Driver</th><th>Time</th><th>Surges</th></tr>
          </thead>
          <tbody id="resStandingsBody"></tbody>
        </table>

        <div class="modal-actions results-actions">
          <button type="button" class="btn-primary" id="btnNextTrack">Next Track</button>
          <button type="button" class="btn-secondary" id="btnRaceAgain">Race Again</button>
          <button type="button" class="btn-ghost" id="btnMenuResults">Circuits</button>
        </div>
      </div>
    </div>
  `;

  const overlay = rootEl.querySelector('#resultsOverlay');
  const trackBadge = rootEl.querySelector('#resTrackBadge');
  const placeTitle = rootEl.querySelector('#resPlaceTitle');
  const totalTimeEl = rootEl.querySelector('#resTotalTime');
  const bestLapEl = rootEl.querySelector('#resBestLap');
  const surgesEl = rootEl.querySelector('#resSurges');
  const shortcutsEl = rootEl.querySelector('#resShortcuts');
  const hitsEl = rootEl.querySelector('#resHits');
  const tbody = rootEl.querySelector('#resStandingsBody');

  overlay.querySelector('#btnNextTrack').addEventListener('click', () => handlers.onNextTrack());
  overlay.querySelector('#btnRaceAgain').addEventListener('click', () => handlers.onRetry());
  overlay.querySelector('#btnMenuResults').addEventListener('click', () => handlers.onMenu());

  return {
    show(state) {
      if (!state.results) return;
      const r = state.results;
      const track = TRACKS[state.trackIndex] || TRACKS[0];
      trackBadge.textContent = `${track.name.toUpperCase()} · ${state.totalLaps} LAPS`;
      placeTitle.textContent = r.place === 1 ? '1ST PLACE!' : `FINISHED ${ordinal(r.place)}`;
      totalTimeEl.textContent = formatRaceTime(r.totalTime);
      bestLapEl.textContent = formatRaceTime(r.bestLap);
      surgesEl.textContent = r.stats.surgesTriggered.toLocaleString('en-US');
      shortcutsEl.textContent = r.stats.shortcutsTaken.toLocaleString('en-US');
      hitsEl.textContent = r.stats.hitsLanded.toLocaleString('en-US');

      tbody.innerHTML = r.standings
        .map(
          (row) => `
            <tr class="${row.isPlayer ? 'row-player' : ''}">
              <td>${row.place}</td>
              <td><span class="dot" style="background:${row.body}"></span>${row.name}${row.isPlayer ? ' (You)' : ''}</td>
              <td class="num">${row.finished ? formatRaceTime(row.finishTime) : `LAP ${row.lap}`}</td>
              <td class="num">${row.surges}</td>
            </tr>
          `,
        )
        .join('');
      overlay.hidden = false;
    },
    hide() {
      overlay.hidden = true;
    },
  };
}
