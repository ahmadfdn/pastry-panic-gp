// Authentic simulation runners for reproducible URL shot modes and invariant tests.

import { FIXED_DT, PHASE, TOTAL_LAPS } from '../core/constants.js';
import { stepRaceSimulation } from './raceDirector.js';

export function advanceRealRace(state, world, rng, ticks, inputFn = null) {
  for (let i = 0; i < ticks; i++) {
    const playerInput = inputFn ? inputFn(state, world, i) : null;
    stepRaceSimulation(state, world, rng, playerInput, FIXED_DT, null, {
      playerAutopilot: !inputFn,
    });
  }
}

export function runUntilPlayerFinishes(state, world, rng, maxTicks = 60 * 180) {
  for (let i = 0; i < maxTicks; i++) {
    stepRaceSimulation(state, world, rng, null, FIXED_DT, null, {
      playerAutopilot: true,
    });
    if (state.phase === PHASE.FINISHED) return i + 1;
  }
  return maxTicks;
}

export function prepareShotState(shotName, state, world, rng) {
  if (shotName === 'grid') {
    state.phase = PHASE.COUNTDOWN;
    state.countdownTimer = 2.4;
    state.countdownBeat = 3;
    return;
  }

  if (shotName === 'action') {
    // Advance real physics into a lively mid-race drifting pack with rivals and active items visible.
    state.phase = PHASE.RACING;
    for (let i = 0; i < 60 * 14; i++) {
      stepRaceSimulation(state, world, rng, null, FIXED_DT, null, {
        playerAutopilot: true,
      });
      if (state.phase === PHASE.FINISHED) break;
      const player = state.karts.find((k) => k.isPlayer);
      if (!player) continue;
      const rivalsAhead = state.karts.filter(
        (k) => !k.isPlayer && k.totalProgress > player.totalProgress && k.totalProgress - player.totalProgress < 0.075,
      ).length;
      if (i > 60 * 2.5 && player.drifting && player.driftTier >= 1 && rivalsAhead >= 2) {
        if (player.item || i > 60 * 7) break;
      }
    }
    return;
  }

  if (shotName === 'item') {
    // Advance real physics until a kart is mid-boost or mid-spin / projectile active.
    state.phase = PHASE.RACING;
    for (let i = 0; i < 60 * 90; i++) {
      stepRaceSimulation(state, world, rng, null, FIXED_DT, null, {
        playerAutopilot: true,
      });
      const player = state.karts.find((k) => k.isPlayer);
      const anySpin = state.karts.some((k) => !k.isPlayer && k.spinTimer > 0.15);
      const hasProj = state.projectiles.length > 0;
      if (player && (player.onShortcut || (anySpin && hasProj) || (player.boostTimer > 0.2 && hasProj))) {
        break;
      }
    }
    return;
  }

  if (shotName === 'finish') {
    // Run the full 3-lap race with real physics until the player crosses the finish line.
    state.phase = PHASE.RACING;
    runUntilPlayerFinishes(state, world, rng, 60 * 240);
    // Keep total laps accurate if somehow capped.
    if (state.phase !== PHASE.FINISHED && state.results) {
      state.phase = PHASE.FINISHED;
    }
    return;
  }
}

export function summarizeRaceState(state) {
  const player = state.karts.find((k) => k.isPlayer);
  return {
    phase: state.phase,
    trackIndex: state.trackIndex,
    raceTime: Number(state.raceTime.toFixed(2)),
    playerPlace: player ? player.place : null,
    playerLap: player ? Math.min(TOTAL_LAPS, player.lap + 1) : null,
    playerSpeed: player ? Number(player.speed.toFixed(2)) : 0,
    driftTier: player ? player.driftTier : 0,
    item: player ? player.item : null,
    surges: state.stats.surgesTriggered,
    shortcuts: state.stats.shortcutsTaken,
    hitsLanded: state.stats.hitsLanded,
    hitsTaken: state.stats.hitsTaken,
    burnouts: state.stats.burnouts,
  };
}
