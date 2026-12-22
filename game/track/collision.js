// Outer barrier containment and kart-to-kart bump resolution.

import { KART_RADIUS } from '../core/constants.js';
import { queryShortcut } from './shortcuts.js';

export function resolveWallCollision(kart, spline, shortcuts) {
  const scHit = queryShortcut(shortcuts, kart.x, kart.z);
  if (scHit) {
    // Soft bridge rails keep karts cleanly on the shortcut deck.
    const rail = scHit.shortcut.halfWidth - 0.65;
    if (Math.abs(scHit.v) > rail) {
      const sign = scHit.v > 0 ? 1 : -1;
      const push = Math.abs(scHit.v) - rail;
      kart.x -= scHit.shortcut.rx * sign * push;
      kart.z -= scHit.shortcut.rz * sign * push;
      const vDotN = kart.vx * scHit.shortcut.rx + kart.vz * scHit.shortcut.rz;
      if (vDotN * sign > 0) {
        kart.vx -= scHit.shortcut.rx * vDotN * 1.1;
        kart.vz -= scHit.shortcut.rz * vDotN * 1.1;
      }
      kart.speed *= 0.985;
    }
    return false;
  }

  const proj = spline.project(kart.x, kart.z, kart.trackS);
  const maxLat = spline.wallOffset - KART_RADIUS;
  if (proj.absLateral > maxLat) {
    const sign = proj.lateral >= 0 ? 1 : -1;
    const clampedLat = sign * maxLat;
    kart.x = proj.frame.x + proj.frame.rx * clampedLat;
    kart.z = proj.frame.z + proj.frame.rz * clampedLat;
    const vDotN = kart.vx * proj.frame.rx + kart.vz * proj.frame.rz;
    if (vDotN * sign > 0) {
      kart.vx -= proj.frame.rx * vDotN * 1.1;
      kart.vz -= proj.frame.rz * vDotN * 1.1;
    }
    kart.speed *= 0.982;
    return true;
  }
  return false;
}

export function resolveKartCollisions(karts, onBump = null) {
  const minDist = KART_RADIUS * 2.0;
  const minDistSq = minDist * minDist;
  for (let i = 0; i < karts.length; i++) {
    for (let j = i + 1; j < karts.length; j++) {
      const a = karts[i];
      const b = karts[j];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const distSq = dx * dx + dz * dz;
      if (distSq <= 0.0001 || distSq >= minDistSq) continue;
      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const nz = dz / dist;
      const overlap = (minDist - dist) * 0.5;
      a.x -= nx * overlap;
      a.z -= nz * overlap;
      b.x += nx * overlap;
      b.z += nz * overlap;

      const push = 4.2;
      a.vx -= nx * push;
      a.vz -= nz * push;
      b.vx += nx * push;
      b.vz += nz * push;

      if (onBump) onBump(a, b, (a.x + b.x) * 0.5, (a.z + b.z) * 0.5);
    }
  }
}
