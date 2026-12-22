// Competitive AI rival steering, drifting, shortcut routing and item usage.

import { GLAZE_TIER_2_SEC } from '../core/constants.js';
import { queryShortcut } from '../track/shortcuts.js';

export function computeAiInput(kart, world, state) {
  const { spline, shortcuts, zones } = world;
  const speedFactor = Math.max(0, Math.min(1, kart.speed / 60));
  const lookAhead = 0.032 + speedFactor * 0.014;
  const targetS = (kart.trackS + lookAhead) % 1;
  const targetFrame = spline.sampleAt(targetS);

  let tx = targetFrame.x + targetFrame.rx * kart.aiPreferredLane;
  let tz = targetFrame.z + targetFrame.rz * kart.aiPreferredLane;

  // If actually driving across a shortcut bridge, aim cleanly down the deck to its exit!
  const activeSc = queryShortcut(shortcuts, kart.x, kart.z);
  if (activeSc) {
    const exitS = (activeSc.shortcut.endS + 0.025) % 1;
    const exitFr = spline.sampleAt(exitS);
    const useExit = activeSc.t > 0.72;
    tx = useExit ? exitFr.x : activeSc.shortcut.end.x;
    tz = useExit ? exitFr.z : activeSc.shortcut.end.z;
    return {
      throttle: 1.0,
      brake: 0,
      steer: steerToward(kart, tx, tz, 3.0),
      drift: false,
      useItem: kart.item === 'chili' || kart.item === 'whisk',
      rescue: false,
    };
  }

  // Steer back toward centerline if near walls or offroad.
  const proj = spline.project(kart.x, kart.z, kart.trackS);
  const nearWall = proj.absLateral > spline.halfWidth * 0.78;
  if (nearWall) {
    tx = targetFrame.x;
    tz = targetFrame.z;
  }

  // Seek nearby shortcut entry when boosted or holding Chili.
  const canCut = kart.boostTimer > 0.3 || kart.item === 'chili';
  if (canCut && !nearWall) {
    for (const sc of shortcuts) {
      const ds = (sc.startS - kart.trackS + 1) % 1;
      if (ds > 0.005 && ds < 0.065) {
        tx = sc.start.x + sc.tx * 4.0;
        tz = sc.start.z + sc.tz * 4.0;
        if (kart.item === 'chili') {
          return {
            throttle: 1,
            brake: 0,
            steer: steerToward(kart, tx, tz, 2.8),
            drift: false,
            useItem: true,
            rescue: false,
          };
        }
      }
    }
  }

  // Dodge sticky honey pools along the road.
  if (!nearWall) {
    for (const pool of zones.honeyPools) {
      const dx = pool.x - tx;
      const dz = pool.z - tz;
      if (dx * dx + dz * dz < (pool.radius + 2.2) ** 2) {
        const dodgeSign = kart.aiPreferredLane >= 0 ? -1 : 1;
        tx += targetFrame.rx * dodgeSign * 4.2;
        tz += targetFrame.rz * dodgeSign * 4.2;
      }
    }
  }

  // Chase active item box if empty-handed and directly ahead.
  if (!kart.item && !nearWall) {
    let bestBox = null;
    let bestDistSq = 220;
    for (const box of state.itemBoxes) {
      if (!box.active) continue;
      const dx = box.x - kart.x;
      const dz = box.z - kart.z;
      const forward = dx * Math.sin(kart.heading) + dz * Math.cos(kart.heading);
      if (forward < 4) continue;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestBox = box;
      }
    }
    if (bestBox) {
      tx = bestBox.x;
      tz = bestBox.z;
    }
  }

  const steer = steerToward(kart, tx, tz, 2.6);
  const absSteer = Math.abs(steer);
  const sameDriftTurn = !kart.drifting || steer * kart.driftDir > -0.1;
  const shouldDrift =
    !nearWall &&
    sameDriftTurn &&
    kart.speed > 26 &&
    ((kart.drifting && kart.driftCharge < GLAZE_TIER_2_SEC + 0.12) || (!kart.drifting && absSteer > 0.45));

  const player = state.karts.find((k) => k.isPlayer);
  let throttle = kart.aiSkill;
  if (player && !player.finished && !kart.isPlayer) {
    const gap = kart.totalProgress - player.totalProgress;
    if (gap > 0.16) throttle *= 0.88;
    else if (gap < -0.14) throttle = Math.min(1.04, throttle * 1.12);
  }
  if (absSteer > 0.78) throttle *= 0.84;

  let useItem = false;
  if (kart.item && kart.itemCooldown <= 0) {
    if (kart.item === 'chili' || kart.item === 'whisk') useItem = true;
    else if (kart.item === 'syrup' && kart.place <= 4) useItem = true;
    else if (kart.item === 'croissant' && kart.place > 1) useItem = true;
  }

  return {
    throttle: Math.min(1.0, Math.max(0.72, throttle)),
    brake: absSteer > 0.94 && kart.speed > 34 ? 0.25 : 0,
    steer,
    drift: shouldDrift,
    useItem,
    rescue: false,
  };
}

function steerToward(kart, tx, tz, gain = 2.6) {
  const desired = Math.atan2(tx - kart.x, tz - kart.z);
  let diff = desired - kart.heading;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.max(-1, Math.min(1, diff * gain));
}
