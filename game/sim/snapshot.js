// Authentic simulation runners for reproducible URL shot modes and invariant tests.

import { FIXED_DT, PHASE, TOTAL_LAPS } from '../core/constants.js';
import { stepRaceSimulation } from './raceDirector.js';

export function advanceRealRace(state, world, rng, ticks, inputFn = null) {
  for (let i = 0; i < ticks; i++) {
    const playerInput = inputFn ? inputFn(state, world, i) : null;
    stepRaceSimulation(state, world, rng, playerInput, FIXED_DT, null, { playerAutopilot: !inputFn });
  }
}

export function runUntilPlayerFinishes(state, world, rng, maxTicks = 60 * 180) {
  for (let i = 0; i < maxTicks; i++) {
    stepRaceSimulation(state, world, rng, null, FIXED_DT, null, { playerAutopilot: true });
    if (state.phase === PHASE.FINISHED) return i + 1;
  }
  return maxTicks;
}

export function prepareShotState(shotName, state, world, rng, onTick = null) {
  if (shotName === 'grid') {
    state.phase = PHASE.COUNTDOWN; state.countdownTimer = 2.4; state.countdownBeat = 3;
    return;
  }

  if (shotName === 'action') {
    state.phase = PHASE.RACING;
    for (let i = 0; i < 60 * 16; i++) {
      stepRaceSimulation(state, world, rng, null, FIXED_DT, null, { playerAutopilot: true });
      if (onTick) onTick(state, i);
      if (state.phase === PHASE.FINISHED) break;
      const p = state.karts.find((k) => k.isPlayer);
      if (!p) continue;
      const rivalsAhead = state.karts.filter((k) => !k.isPlayer && k.totalProgress > p.totalProgress && k.totalProgress - p.totalProgress < 0.085).length;
      if (i > 60 * 2.5 && p.drifting && p.driftTier >= 1 && rivalsAhead >= 2) {
        if (p.item && (rivalsAhead >= 2 || i > 60 * 5.2)) break;
        if (i > 60 * 7) break;
      }
    }
    return;
  }

  if (shotName === 'item') {
    state.phase = PHASE.RACING;
    for (let i = 0; i < 60 * 90; i++) {
      stepRaceSimulation(state, world, rng, null, FIXED_DT, null, { playerAutopilot: true });
      if (onTick) onTick(state, i);
      const p = state.karts.find((k) => k.isPlayer);
      const anySpin = state.karts.some((k) => !k.isPlayer && k.spinTimer > 0.15);
      if (p && (p.onShortcut || (anySpin && state.projectiles.length > 0) || (p.boostTimer > 0.2 && state.projectiles.length > 0))) break;
    }
    return;
  }

  if (shotName === 'finish') {
    state.phase = PHASE.RACING;
    runUntilPlayerFinishes(state, world, rng, 60 * 240);
    if (state.phase !== PHASE.FINISHED && state.results) state.phase = PHASE.FINISHED;
  }
}

export function summarizeRaceState(state) {
  const p = state.karts.find((k) => k.isPlayer);
  return {
    phase: state.phase, trackIndex: state.trackIndex, raceTime: Number(state.raceTime.toFixed(2)),
    playerPlace: p ? p.place : null, playerLap: p ? Math.min(TOTAL_LAPS, p.lap + 1) : null,
    playerSpeed: p ? Number(p.speed.toFixed(2)) : 0, driftTier: p ? p.driftTier : 0,
    item: p ? p.item : null, drafting: p ? Boolean(p.drafting) : false,
    surges: state.stats.surgesTriggered, shortcuts: state.stats.shortcutsTaken,
    hitsLanded: state.stats.hitsLanded, hitsTaken: state.stats.hitsTaken, burnouts: state.stats.burnouts,
  };
}
