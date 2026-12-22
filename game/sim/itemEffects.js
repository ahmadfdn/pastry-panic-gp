// Active item execution: Chili Boost, Syrup Jar puddle, Rolling Croissant and Whisk Shield.

import {
  CHILI_BOOST_MULT,
  CHILI_BOOST_SEC,
  CROISSANT_LIFETIME_SEC,
  CROISSANT_RADIUS,
  CROISSANT_SPEED,
  KART_RADIUS,
  SYRUP_LIFETIME_SEC,
  SYRUP_RADIUS,
  WHISK_SHIELD_SEC,
} from '../core/constants.js';
import { pushBanner, pushEffect } from '../core/state.js';
import { applyBoost, triggerSingleSpin } from './glazeHeat.js';

export function useKartItem(kart, state, sound = null) {
  if (!kart.item || kart.spinTimer > 0) return false;
  const item = kart.item;
  kart.item = null;

  if (kart.isPlayer) {
    state.stats.itemsUsed += 1;
    if (sound) sound.playItemUse();
  }

  if (item === 'chili') {
    applyBoost(kart, CHILI_BOOST_MULT, CHILI_BOOST_SEC);
    pushEffect(state, 'boost', kart.x, kart.y + 0.5, kart.z, '#EF4444', 18);
    if (kart.isPlayer) pushBanner(state, 'CHILI BOOST!', 'boost', 1.2);
    return true;
  }

  if (item === 'whisk') {
    kart.shieldTimer = WHISK_SHIELD_SEC;
    pushEffect(state, 'spark', kart.x, kart.y + 0.8, kart.z, '#14B8A6', 14);
    if (kart.isPlayer) pushBanner(state, 'WHISK SHIELD!', 'item', 1.2);
    return true;
  }

  if (item === 'syrup') {
    const backX = kart.x - Math.sin(kart.heading) * 3.1;
    const backZ = kart.z - Math.cos(kart.heading) * 3.1;
    state.hazards.push({
      id: state.nextEntityId++,
      kind: 'syrup',
      ownerId: kart.id,
      x: backX,
      y: kart.y + 0.06,
      z: backZ,
      radius: SYRUP_RADIUS,
      ttl: SYRUP_LIFETIME_SEC,
      grace: 0.4,
    });
    if (kart.isPlayer) pushBanner(state, 'SYRUP DROPPED', 'item', 0.9);
    return true;
  }

  if (item === 'croissant') {
    const fwdX = Math.sin(kart.heading);
    const fwdZ = Math.cos(kart.heading);
    state.projectiles.push({
      id: state.nextEntityId++,
      kind: 'croissant',
      ownerId: kart.id,
      x: kart.x + fwdX * 2.8,
      y: kart.y + 0.65,
      z: kart.z + fwdZ * 2.8,
      vx: fwdX * CROISSANT_SPEED,
      vz: fwdZ * CROISSANT_SPEED,
      heading: kart.heading,
      trackS: kart.trackS,
      spin: 0,
      ttl: CROISSANT_LIFETIME_SEC,
    });
    if (kart.isPlayer) pushBanner(state, 'CROISSANT OUT!', 'item', 0.95);
    return true;
  }
  return false;
}

export function updateHazardsAndProjectiles(state, spline, dt, sound = null) {
  // Update dropped syrup puddles.
  for (let i = state.hazards.length - 1; i >= 0; i--) {
    const h = state.hazards[i];
    h.ttl -= dt;
    h.grace = Math.max(0, h.grace - dt);
    if (h.ttl <= 0) {
      state.hazards.splice(i, 1);
      continue;
    }
    let consumed = false;
    for (const kart of state.karts) {
      if (kart.id === h.ownerId && h.grace > 0) continue;
      const dx = kart.x - h.x;
      const dz = kart.z - h.z;
      const hitR = h.radius + KART_RADIUS * 0.65;
      if (dx * dx + dz * dz > hitR * hitR) continue;
      if (kart.shieldTimer > 0) {
        kart.shieldTimer = 0;
        pushEffect(state, 'spark', kart.x, kart.y + 0.7, kart.z, '#14B8A6', 14);
        consumed = true;
        break;
      }
      if (triggerSingleSpin(kart, state, 'syrup', sound)) {
        const owner = state.karts.find((k) => k.id === h.ownerId);
        if (owner && owner.id !== kart.id) {
          owner.hitsLanded += 1;
          if (owner.isPlayer) state.stats.hitsLanded += 1;
        }
        consumed = true;
        break;
      }
    }
    if (consumed) state.hazards.splice(i, 1);
  }

  // Update rolling croissant projectiles gently guided along the track tangent.
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    p.ttl -= dt;
    p.spin += dt * 14;
    if (p.ttl <= 0) {
      state.projectiles.splice(i, 1);
      continue;
    }

    const proj = spline.project(p.x, p.z, p.trackS);
    p.trackS = proj.s;
    p.y = proj.frame.y + 0.65;
    // Soft guidance keeps croissants rolling smoothly around curves.
    const guideX = proj.frame.tx;
    const guideZ = proj.frame.tz;
    p.vx += (guideX * CROISSANT_SPEED - p.vx) * Math.min(1, dt * 1.4);
    p.vz += (guideZ * CROISSANT_SPEED - p.vz) * Math.min(1, dt * 1.4);
    const vLen = Math.hypot(p.vx, p.vz) || 1;
    p.vx = (p.vx / vLen) * CROISSANT_SPEED;
    p.vz = (p.vz / vLen) * CROISSANT_SPEED;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.heading = Math.atan2(p.vx, p.vz);

    let hit = false;
    for (const kart of state.karts) {
      if (kart.id === p.ownerId && p.ttl > CROISSANT_LIFETIME_SEC - 0.35) continue;
      const dx = kart.x - p.x;
      const dz = kart.z - p.z;
      const hitR = CROISSANT_RADIUS + KART_RADIUS;
      if (dx * dx + dz * dz > hitR * hitR) continue;
      if (kart.shieldTimer > 0) {
        kart.shieldTimer = 0;
        pushEffect(state, 'spark', kart.x, kart.y + 0.7, kart.z, '#14B8A6', 16);
        hit = true;
        break;
      }
      if (triggerSingleSpin(kart, state, 'croissant', sound)) {
        const owner = state.karts.find((k) => k.id === p.ownerId);
        if (owner && owner.id !== kart.id) {
          owner.hitsLanded += 1;
          if (owner.isPlayer) {
            state.stats.hitsLanded += 1;
            pushBanner(state, `HIT ${kart.name.toUpperCase()}!`, 'boost', 1.15);
          }
        }
        hit = true;
        break;
      }
    }
    if (hit) state.projectiles.splice(i, 1);
  }
}
