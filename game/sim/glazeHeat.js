// Signature mechanic: Glaze Heat 3-tier drift charge, Sugar Surge boost and burnout spin.

import {
  GLAZE_BOOST_MULTS,
  GLAZE_BOOST_SECS,
  GLAZE_OVERHEAT_SEC,
  GLAZE_TIER_1_SEC,
  GLAZE_TIER_2_SEC,
  GLAZE_TIER_3_SEC,
  SPIN_DURATION_SEC,
  SPIN_INVULN_SEC,
} from '../core/constants.js';
import { pushBanner, pushEffect } from '../core/state.js';
import { GLAZE_COLORS } from '../core/palette.js';

export function computeGlazeTier(chargeSec) {
  if (chargeSec >= GLAZE_TIER_3_SEC) return 3;
  if (chargeSec >= GLAZE_TIER_2_SEC) return 2;
  if (chargeSec >= GLAZE_TIER_1_SEC) return 1;
  return 0;
}

export function triggerSingleSpin(kart, state, reason = 'hit', sound = null) {
  if (kart.spinTimer > 0) return false;
  if (reason !== 'burnout' && kart.invulnTimer > 0) return false;

  kart.spinTimer = SPIN_DURATION_SEC;
  kart.spinAngleOffset = 0;
  kart.invulnTimer = SPIN_INVULN_SEC;
  kart.drifting = false;
  kart.driftDir = 0;
  kart.driftCharge = 0;
  kart.driftTier = 0;
  kart.boostTimer = 0;
  kart.boostMult = 1;
  kart.speed *= 0.38;

  pushEffect(state, 'spin', kart.x, kart.y + 0.8, kart.z, reason === 'burnout' ? '#7F1D1D' : '#F59E0B', 14);
  if (kart.isPlayer) {
    if (reason === 'burnout') {
      state.stats.burnouts += 1;
      kart.burnoutCount += 1;
      pushBanner(state, 'OVERHEAT! 1× SPIN', 'warn', 1.25);
    } else {
      state.stats.hitsTaken += 1;
      pushBanner(state, 'HIT! 1× SPIN', 'danger', 1.15);
    }
    if (sound) sound.playSpin();
  }
  return true;
}

export function applyBoost(kart, mult, duration) {
  if (mult >= kart.boostMult || kart.boostTimer < duration * 0.65) {
    kart.boostMult = Math.max(kart.boostMult, mult);
  }
  kart.boostTimer = Math.max(kart.boostTimer, duration);
}

export function updateGlazeHeat(kart, input, dt, state, sound = null) {
  const canDrift = kart.speed > 13 && kart.spinTimer <= 0 && input.throttle > 0.1;

  if (input.drift && canDrift) {
    if (!kart.drifting && Math.abs(input.steer) > 0.12) {
      kart.drifting = true;
      kart.driftDir = input.steer > 0 ? 1 : -1;
      if (kart.hopY <= 0.01) kart.hopVel = 4.6;
    }
    if (kart.drifting) {
      // Honey slows charge slightly; steering deeper into the apex charges faster.
      const intoTurn = input.steer * kart.driftDir > 0.15 ? 1.28 : 0.88;
      kart.driftCharge += dt * intoTurn;
      const newTier = computeGlazeTier(kart.driftCharge);
      if (newTier > kart.driftTier) {
        kart.driftTier = newTier;
        pushEffect(state, 'spark', kart.x, kart.y + 0.35, kart.z, GLAZE_COLORS[newTier], 8);
        if (kart.isPlayer && sound) sound.playTier(newTier);
      }
      if (kart.driftCharge >= GLAZE_OVERHEAT_SEC) {
        triggerSingleSpin(kart, state, 'burnout', sound);
        return 'burnout';
      }
    }
    return 'charging';
  }

  if (kart.drifting) {
    const releasedTier = kart.driftTier;
    kart.drifting = false;
    kart.driftDir = 0;
    kart.driftCharge = 0;
    kart.driftTier = 0;
    if (releasedTier > 0) {
      applyBoost(kart, GLAZE_BOOST_MULTS[releasedTier], GLAZE_BOOST_SECS[releasedTier]);
      kart.surges += 1;
      pushEffect(state, 'boost', kart.x, kart.y + 0.4, kart.z, GLAZE_COLORS[releasedTier], 14);
      if (kart.isPlayer) {
        state.stats.surgesTriggered += 1;
        const label = releasedTier === 3 ? 'MEGA GLAZE!' : releasedTier === 2 ? 'SUGAR SURGE!' : 'FROST BOOST';
        pushBanner(state, label, 'boost', 1.1);
        if (sound) sound.playBoost(releasedTier);
      }
      return `surge-${releasedTier}`;
    }
  }
  return 'idle';
}
