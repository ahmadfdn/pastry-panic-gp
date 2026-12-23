// Active item execution: Chili Boost, Syrup Jar puddle, Rolling Croissant and Whisk Shield.

import {
  CHILI_BOOST_MULT, CHILI_BOOST_SEC, CROISSANT_LIFETIME_SEC, CROISSANT_RADIUS,
  CROISSANT_SPEED, KART_RADIUS, SYRUP_LIFETIME_SEC, SYRUP_RADIUS, WHISK_SHIELD_SEC,
} from '../core/constants.js';
import { pushBanner, pushEffect } from '../core/state.js';
import { applyBoost, triggerSingleSpin } from './glazeHeat.js';

export function useKartItem(kart, state, sound = null) {
  if (!kart.item || kart.spinTimer > 0) return false;
  const item = kart.item;
  kart.item = null;
  if (kart.isPlayer) { state.stats.itemsUsed += 1; if (sound) sound.playItemUse(); }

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
    state.hazards.push({
      id: state.nextEntityId++, kind: 'syrup', ownerId: kart.id,
      x: kart.x - Math.sin(kart.heading) * 3.1, y: kart.y + 0.06, z: kart.z - Math.cos(kart.heading) * 3.1,
      radius: SYRUP_RADIUS, ttl: SYRUP_LIFETIME_SEC, grace: 0.4,
    });
    if (kart.isPlayer) pushBanner(state, 'SYRUP DROPPED', 'item', 0.9);
    return true;
  }
  if (item === 'croissant') {
    const fx = Math.sin(kart.heading), fz = Math.cos(kart.heading);
    state.projectiles.push({
      id: state.nextEntityId++, kind: 'croissant', ownerId: kart.id,
      x: kart.x + fx * 2.8, y: kart.y + 0.65, z: kart.z + fz * 2.8,
      vx: fx * CROISSANT_SPEED, vz: fz * CROISSANT_SPEED,
      heading: kart.heading, trackS: kart.trackS, spin: 0, ttl: CROISSANT_LIFETIME_SEC,
    });
    if (kart.isPlayer) pushBanner(state, 'CROISSANT OUT!', 'item', 0.95);
    return true;
  }
  return false;
}

function resolveHit(kart, ownerId, kind, state, sound) {
  if (kart.shieldTimer > 0) {
    kart.shieldTimer = 0;
    pushEffect(state, 'spark', kart.x, kart.y + 0.7, kart.z, '#14B8A6', 16);
    return true;
  }
  if (!triggerSingleSpin(kart, state, kind, sound)) return false;
  const owner = state.karts.find((k) => k.id === ownerId);
  if (owner && owner.id !== kart.id) {
    owner.hitsLanded += 1;
    if (owner.isPlayer) {
      state.stats.hitsLanded += 1;
      if (kind === 'croissant') pushBanner(state, `HIT ${kart.name.toUpperCase()}!`, 'boost', 1.15);
    }
  }
  return true;
}

export function updateHazardsAndProjectiles(state, spline, dt, sound = null) {
  for (let i = state.hazards.length - 1; i >= 0; i--) {
    const h = state.hazards[i];
    h.ttl -= dt; h.grace = Math.max(0, h.grace - dt);
    if (h.ttl <= 0) { state.hazards.splice(i, 1); continue; }
    const hitR = h.radius + KART_RADIUS * 0.65;
    for (const kart of state.karts) {
      if (kart.id === h.ownerId && h.grace > 0) continue;
      if ((kart.x - h.x) ** 2 + (kart.z - h.z) ** 2 > hitR * hitR) continue;
      if (resolveHit(kart, h.ownerId, 'syrup', state, sound)) { state.hazards.splice(i, 1); break; }
    }
  }

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    p.ttl -= dt; p.spin += dt * 14;
    if (p.ttl <= 0) { state.projectiles.splice(i, 1); continue; }
    const proj = spline.project(p.x, p.z, p.trackS);
    p.trackS = proj.s; p.y = proj.frame.y + 0.65;
    p.vx += (proj.frame.tx * CROISSANT_SPEED - p.vx) * Math.min(1, dt * 1.4);
    p.vz += (proj.frame.tz * CROISSANT_SPEED - p.vz) * Math.min(1, dt * 1.4);
    const vLen = Math.hypot(p.vx, p.vz) || 1;
    p.vx = (p.vx / vLen) * CROISSANT_SPEED; p.vz = (p.vz / vLen) * CROISSANT_SPEED;
    p.x += p.vx * dt; p.z += p.vz * dt; p.heading = Math.atan2(p.vx, p.vz);

    const hitR = CROISSANT_RADIUS + KART_RADIUS;
    for (const kart of state.karts) {
      if (kart.id === p.ownerId && p.ttl > CROISSANT_LIFETIME_SEC - 0.35) continue;
      if ((kart.x - p.x) ** 2 + (kart.z - p.z) ** 2 > hitR * hitR) continue;
      if (resolveHit(kart, p.ownerId, 'croissant', state, sound)) { state.projectiles.splice(i, 1); break; }
    }
  }
}
