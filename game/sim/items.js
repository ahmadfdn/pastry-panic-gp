// Item box spawning, respawn timers and position-weighted comeback item rolls.

import { ITEM_BOX_RESPAWN_SEC } from '../core/constants.js';
import { pushBanner, pushEffect } from '../core/state.js';
import { ITEM_LABELS } from '../core/palette.js';

export function buildItemBoxes(spline) {
  const boxes = [];
  let id = 1;
  for (const row of spline.def.itemRows || []) {
    const fr = spline.sampleAt(row.s);
    const count = row.count || 4;
    const span = spline.halfWidth * 1.28;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      const lat = t * (span * 0.5);
      boxes.push({
        id: id++,
        s: row.s,
        x: fr.x + fr.rx * lat,
        y: fr.y + 1.25,
        z: fr.z + fr.rz * lat,
        active: true,
        respawnTimer: 0,
        bobPhase: (id * 1.37) % (Math.PI * 2),
      });
    }
  }
  return boxes;
}

export function rollComebackItem(place, rng) {
  const r = rng.next();
  if (place <= 1) {
    if (r < 0.45) return 'syrup';
    if (r < 0.80) return 'whisk';
    return 'croissant';
  }
  if (place <= 3) {
    if (r < 0.30) return 'syrup';
    if (r < 0.62) return 'croissant';
    if (r < 0.82) return 'whisk';
    return 'chili';
  }
  if (place <= 5) {
    if (r < 0.38) return 'croissant';
    if (r < 0.72) return 'chili';
    if (r < 0.90) return 'whisk';
    return 'syrup';
  }
  // Comeback weighting for P6-P8.
  if (r < 0.58) return 'chili';
  if (r < 0.88) return 'croissant';
  return 'whisk';
}

export function updateItemBoxes(state, dt, rng, sound = null) {
  for (const box of state.itemBoxes) {
    box.bobPhase += dt * 2.4;
    if (!box.active) {
      box.respawnTimer -= dt;
      if (box.respawnTimer <= 0) {
        box.active = true;
        box.respawnTimer = 0;
      }
      continue;
    }

    for (const kart of state.karts) {
      const dx = kart.x - box.x;
      const dz = kart.z - box.z;
      if (dx * dx + dz * dz > 2.4 * 2.4) continue;
      box.active = false;
      box.respawnTimer = ITEM_BOX_RESPAWN_SEC;
      pushEffect(state, 'pickup', box.x, box.y, box.z, '#FDE047', 12);
      if (!kart.item) {
        kart.item = rollComebackItem(kart.place, rng);
        kart.itemCooldown = 1.05;
        if (kart.isPlayer) {
          state.stats.itemsCollected += 1;
          pushBanner(state, `GOT ${ITEM_LABELS[kart.item].toUpperCase()}`, 'item', 1.15);
          if (sound) sound.playPickup();
        }
      }
      break;
    }
  }
}
