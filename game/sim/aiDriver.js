// Competitive AI rival steering, drifting, shortcut routing and item usage.
import { GLAZE_TIER_2_SEC } from '../core/constants.js';
import { queryShortcut } from '../track/shortcuts.js';

export function computeAiInput(kart, world, state) {
  const { spline, shortcuts, zones } = world;
  const targetFr = spline.sampleAt((kart.trackS + 0.032 + Math.max(0, Math.min(1, kart.speed / 60)) * 0.014) % 1);
  let tx = targetFr.x + targetFr.rx * kart.aiPreferredLane;
  let tz = targetFr.z + targetFr.rz * kart.aiPreferredLane;

  const activeSc = queryShortcut(shortcuts, kart.x, kart.z);
  if (activeSc) {
    const exitFr = spline.sampleAt((activeSc.shortcut.endS + 0.025) % 1);
    tx = activeSc.t > 0.72 ? exitFr.x : activeSc.shortcut.end.x;
    tz = activeSc.t > 0.72 ? exitFr.z : activeSc.shortcut.end.z;
    return { throttle: 1, brake: 0, steer: steerToward(kart, tx, tz, 3), drift: false, useItem: kart.item === 'chili' || kart.item === 'whisk', rescue: false };
  }

  const nearWall = spline.project(kart.x, kart.z, kart.trackS).absLateral > spline.halfWidth * 0.78;
  if (nearWall) { tx = targetFr.x; tz = targetFr.z; }

  if ((kart.boostTimer > 0.3 || kart.item === 'chili') && !nearWall) {
    for (const sc of shortcuts) {
      const ds = (sc.startS - kart.trackS + 1) % 1;
      if (ds > 0.005 && ds < 0.065) {
        tx = sc.start.x + sc.tx * 4; tz = sc.start.z + sc.tz * 4;
        if (kart.item === 'chili') return { throttle: 1, brake: 0, steer: steerToward(kart, tx, tz, 2.8), drift: false, useItem: true, rescue: false };
      }
    }
  }

  if (!nearWall) {
    for (const pool of zones.honeyPools) {
      const dx = pool.x - tx, dz = pool.z - tz;
      if (dx * dx + dz * dz < (pool.radius + 2.2) ** 2) {
        const sgn = kart.aiPreferredLane >= 0 ? -1 : 1;
        tx += targetFr.rx * sgn * 4.2; tz += targetFr.rz * sgn * 4.2;
      }
    }
  }

  if (!kart.item && !nearWall) {
    let best = null, bestSq = 220;
    for (const box of state.itemBoxes) {
      if (!box.active) continue;
      const dx = box.x - kart.x, dz = box.z - kart.z;
      if (dx * Math.sin(kart.heading) + dz * Math.cos(kart.heading) < 4) continue;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestSq) { bestSq = dSq; best = box; }
    }
    if (best) { tx = best.x; tz = best.z; }
  }

  const steer = steerToward(kart, tx, tz, 2.6), absSteer = Math.abs(steer);
  const shouldDrift = !nearWall && (!kart.drifting || steer * kart.driftDir > -0.1) && kart.speed > 26
    && ((kart.drifting && kart.driftCharge < GLAZE_TIER_2_SEC + 0.12) || (!kart.drifting && absSteer > 0.45));

  const player = state.karts.find((k) => k.isPlayer);
  let throttle = kart.aiSkill;
  if (player && !player.finished && !kart.isPlayer) {
    const gap = kart.totalProgress - player.totalProgress;
    if (gap > 0.16) throttle *= 0.88;
    else if (gap < -0.14) throttle = Math.min(1.04, throttle * 1.12);
  }
  if (absSteer > 0.78) throttle *= 0.84;

  const useItem = Boolean(kart.item && kart.itemCooldown <= 0 && (
    kart.item === 'chili' || kart.item === 'whisk'
    || (kart.item === 'syrup' && kart.place <= 4)
    || (kart.item === 'croissant' && kart.place > 1)
  ));
  return { throttle: Math.min(1, Math.max(0.72, throttle)), brake: absSteer > 0.94 && kart.speed > 34 ? 0.25 : 0, steer, drift: shouldDrift, useItem, rescue: false };
}

function steerToward(kart, tx, tz, gain = 2.6) {
  let diff = Math.atan2(tx - kart.x, tz - kart.z) - kart.heading;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.max(-1, Math.min(1, diff * gain));
}
