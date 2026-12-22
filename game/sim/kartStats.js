// Kart entity factory and staggered 2x4 starting grid placement.

import { KART_COUNT, TOTAL_LAPS } from '../core/constants.js';
import { KART_ROSTER } from '../core/palette.js';

export function createGridKarts(spline, playerKartId = 'berry', rng = null) {
  const chosenIndex = Math.max(0, KART_ROSTER.findIndex((k) => k.id === playerKartId));
  const playerSpec = KART_ROSTER[chosenIndex];
  const rivals = KART_ROSTER.filter((k) => k.id !== playerSpec.id);
  // Put the player in mid-pack (P5 or P4) so starting grid frames showcase rivals ahead & behind!
  const playerSlot = 4;
  const ordered = [];
  let rIdx = 0;
  for (let i = 0; i < KART_COUNT; i++) {
    ordered.push(i === playerSlot ? playerSpec : rivals[rIdx++]);
  }

  return ordered.map((spec, slot) => {
    const row = Math.floor(slot / 2);
    const col = slot % 2 === 0 ? -1 : 1;
    const sBehind = (1 - (0.012 + row * 0.016)) % 1;
    const fr = spline.sampleAt(sBehind);
    const latOffset = col * 3.1;
    const x = fr.x + fr.rx * latOffset;
    const z = fr.z + fr.rz * latOffset;
    const heading = Math.atan2(fr.tx, fr.tz);
    const skillOffset = rng ? rng.range(-0.04, 0.05) : 0;

    return {
      index: slot,
      id: spec.id,
      name: spec.name,
      num: spec.num,
      body: spec.body,
      accent: spec.accent,
      trim: spec.trim,
      hat: spec.hat,
      isPlayer: spec.id === playerSpec.id,
      topSpeedMult: spec.topSpeed,
      accelMult: spec.accel,
      handlingMult: spec.handling,
      aiSkill: 0.90 + (1 - slot / KART_COUNT) * 0.09 + skillOffset,
      aiPreferredLane: (slot % 3 - 1) * 2.2,

      x,
      y: fr.y,
      z,
      vx: 0,
      vz: 0,
      heading,
      speed: 0,
      steerAngle: 0,
      wheelSpin: 0,
      hopY: 0,
      hopVel: 0,
      surface: 'road',

      // Glaze Heat drift state
      drifting: false,
      driftDir: 0,
      driftCharge: 0,
      driftTier: 0,
      burnoutCount: 0,

      // Active boost & shield timers
      boostTimer: 0,
      boostMult: 1,
      shieldTimer: 0,
      item: null,
      itemCooldown: 0,

      // Spin-out invariant (exact 1 full turn per hit/burnout)
      spinTimer: 0,
      spinAngleOffset: 0,
      invulnTimer: 0,

      // Lap & race telemetry
      trackS: sBehind,
      sectorMask: 0,
      lap: 0,
      totalLaps: TOTAL_LAPS,
      totalProgress: -0.05 + (KART_COUNT - slot) * 0.002,
      place: slot + 1,
      currentLapTime: 0,
      bestLap: null,
      finished: false,
      finishTime: 0,
      wrongWay: false,
      onShortcut: false,
      shortcutCooldown: 0,
      surges: 0,
      hitsLanded: 0,
      hitsTaken: 0,
      lastTrackS: sBehind,
    };
  });
}
