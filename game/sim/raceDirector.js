// Authoritative race simulation loop connecting track, physics, AI, items and outcomes.

import { COUNTDOWN_SEC, PHASE } from '../core/constants.js';
import { createRng } from '../core/rng.js';
import { computeStandings, createInitialRaceState, pushBanner, tickBanners } from '../core/state.js';
import { updateKartProgress } from '../track/checkpoints.js';
import { resolveKartCollisions, resolveWallCollision } from '../track/collision.js';
import { buildPropsLayout } from '../track/propsLayout.js';
import { buildShortcuts } from '../track/shortcuts.js';
import { buildTrackSpline } from '../track/spline.js';
import { buildSurfaceZones } from '../track/surfaces.js';
import { getTrackDef } from '../track/tracks.js';
import { computeAiInput } from './aiDriver.js';
import { triggerSingleSpin } from './glazeHeat.js';
import { updateHazardsAndProjectiles, useKartItem } from './itemEffects.js';
import { buildItemBoxes, updateItemBoxes } from './items.js';
import { stepKartPhysics } from './kartPhysics.js';
import { createGridKarts } from './kartStats.js';

export function buildRaceWorld(trackIndex, seed = 1) {
  const trackDef = getTrackDef(trackIndex);
  const spline = buildTrackSpline(trackDef);
  const shortcuts = buildShortcuts(spline);
  const zones = buildSurfaceZones(spline);
  const layout = buildPropsLayout(spline, shortcuts, seed);
  return { trackDef, spline, shortcuts, zones, layout };
}

export function resetRace(trackIndex = 0, seed = 1, playerKartId = 'berry', startPhase = PHASE.COUNTDOWN) {
  const rng = createRng(seed + trackIndex * 997);
  const world = buildRaceWorld(trackIndex, seed);
  const state = createInitialRaceState({ trackIndex, seed, playerKartId });
  state.phase = startPhase;
  state.karts = createGridKarts(world.spline, playerKartId, rng);
  state.itemBoxes = buildItemBoxes(world.spline);
  state.countdownTimer = COUNTDOWN_SEC;
  state.countdownBeat = 3;
  return { state, world, rng };
}

export function stepRaceSimulation(state, world, rng, playerInput, dt, sound = null, options = {}) {
  tickBanners(state, dt);

  if (state.phase === PHASE.TITLE || state.phase === PHASE.PAUSED) {
    return;
  }

  if (state.phase === PHASE.COUNTDOWN) {
    const prevBeat = Math.ceil(state.countdownTimer);
    state.countdownTimer = Math.max(0, state.countdownTimer - dt);
    const nextBeat = Math.ceil(state.countdownTimer);
    if (nextBeat !== prevBeat && nextBeat > 0) {
      state.countdownBeat = nextBeat;
      if (sound) sound.playCountdown(false);
    }
    if (state.countdownTimer <= 0) {
      state.countdownBeat = 0;
      state.phase = PHASE.RACING;
      pushBanner(state, 'GO!', 'go', 1.0);
      if (sound) sound.playCountdown(true);
    }
    return;
  }

  if (state.phase === PHASE.RACING) {
    state.raceTime += dt;
  }

  for (const kart of state.karts) {
    const useAutopilot = !kart.isPlayer || kart.finished || Boolean(options.playerAutopilot);
    const input = useAutopilot ? computeAiInput(kart, world, state) : playerInput;

    if (state.phase === PHASE.RACING && !kart.finished) {
      kart.currentLapTime += dt;
    }

    if (input.useItem && kart.item) {
      useKartItem(kart, state, sound);
    }

    const surf = stepKartPhysics(kart, input, dt, world, state, sound);
    resolveWallCollision(kart, world.spline, world.shortcuts);
    const progress = updateKartProgress(kart, world.spline, surf);

    if (kart.isPlayer) state.wrongWay = kart.wrongWay;

    if (progress.lapCompleted && kart.isPlayer && !progress.finishedNow) {
      const nextLap = Math.min(state.totalLaps, kart.lap + 1);
      pushBanner(state, nextLap === state.totalLaps ? 'FINAL LAP!' : `LAP ${nextLap}/${state.totalLaps}`, 'lap', 1.5);
      if (sound) sound.playLap(nextLap === state.totalLaps);
    }

    if (progress.finishedNow) {
      kart.finishTime = state.raceTime;
      state.finishedCount += 1;
      if (kart.isPlayer) {
        const standings = computeStandings(state.karts);
        const myRow = standings.find((r) => r.isPlayer);
        state.results = {
          place: myRow ? myRow.place : 1,
          totalTime: kart.finishTime,
          bestLap: kart.bestLap ?? kart.finishTime / state.totalLaps,
          standings,
          stats: { ...state.stats },
        };
        state.phase = PHASE.FINISHED;
        if (sound) sound.playFinish(state.results.place);
      }
    }
  }

  resolveKartCollisions(state.karts, (a, b) => {
    if (a.shieldTimer > 0 && b.shieldTimer <= 0 && triggerSingleSpin(b, state, 'whisk', sound)) {
      a.hitsLanded += 1;
      if (a.isPlayer) state.stats.hitsLanded += 1;
    } else if (b.shieldTimer > 0 && a.shieldTimer <= 0 && triggerSingleSpin(a, state, 'whisk', sound)) {
      b.hitsLanded += 1;
      if (b.isPlayer) state.stats.hitsLanded += 1;
    }
  });

  updateItemBoxes(state, dt, rng, sound);
  updateHazardsAndProjectiles(state, world.spline, dt, sound);

  const standings = computeStandings(state.karts);
  for (const row of standings) {
    const kart = state.karts.find((k) => k.id === row.id);
    if (kart) kart.place = row.place;
  }
  if (state.phase === PHASE.FINISHED && state.results) {
    state.results.standings = standings;
    const me = standings.find((r) => r.isPlayer);
    if (me) state.results.place = me.place;
  }
}
