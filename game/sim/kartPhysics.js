// Arcade kart movement, slipstream draft, drift slip angle, surfaces and single-spin physics.

import {
  BOOST_PAD_DURATION, BOOST_PAD_MULT, FULL_SPIN_RAD, HONEY_SPEED_MULT,
  KART_ACCEL, KART_BRAKE, KART_COAST_DRAG, KART_DRIFT_TURN_RATE,
  KART_MAX_SPEED, KART_REVERSE_MAX, KART_TURN_RATE, OFFROAD_SPEED_MULT,
  SPIN_DURATION_SEC, SURFACE,
} from '../core/constants.js';
import { pushBanner, pushEffect } from '../core/state.js';
import { classifySurface } from '../track/surfaces.js';
import { applyBoost, updateGlazeHeat } from './glazeHeat.js';

export function rescueKartToTrack(kart, spline) {
  const fr = spline.sampleAt(kart.trackS);
  kart.x = fr.x; kart.y = fr.y + 0.6; kart.z = fr.z;
  kart.vx = 0; kart.vz = 0; kart.speed = Math.max(0, kart.speed * 0.25);
  kart.heading = Math.atan2(fr.tx, fr.tz);
  kart.drifting = false; kart.driftDir = 0; kart.driftCharge = 0; kart.driftTier = 0;
  kart.spinTimer = 0; kart.spinAngleOffset = 0; kart.invulnTimer = 1.0;
}

export function stepKartPhysics(kart, input, dt, world, state, sound = null) {
  if (kart.invulnTimer > 0) kart.invulnTimer = Math.max(0, kart.invulnTimer - dt);
  if (kart.shieldTimer > 0) kart.shieldTimer = Math.max(0, kart.shieldTimer - dt);
  if (kart.itemCooldown > 0) kart.itemCooldown = Math.max(0, kart.itemCooldown - dt);
  if (kart.shortcutCooldown > 0) kart.shortcutCooldown = Math.max(0, kart.shortcutCooldown - dt);
  if (kart.boostTimer > 0) {
    kart.boostTimer = Math.max(0, kart.boostTimer - dt);
    if (kart.boostTimer === 0) kart.boostMult = 1;
  }
  if (kart.spinTimer > 0) {
    kart.spinTimer = Math.max(0, kart.spinTimer - dt);
    kart.spinAngleOffset = kart.spinTimer === 0 ? 0 : (1 - kart.spinTimer / SPIN_DURATION_SEC) * FULL_SPIN_RAD;
  }
  if (kart.hopY > 0 || kart.hopVel !== 0) {
    kart.hopY += kart.hopVel * dt; kart.hopVel -= 24 * dt;
    if (kart.hopY <= 0) { kart.hopY = 0; kart.hopVel = 0; }
  }
  if (input.rescue) { rescueKartToTrack(kart, world.spline); if (kart.isPlayer) pushBanner(state, 'RESCUED', 'info', 0.9); }

  const surf = classifySurface(world.spline, world.shortcuts, world.zones, kart.x, kart.z, kart.trackS);
  kart.surface = surf.surface;

  if (surf.surface === SURFACE.BOOST) {
    applyBoost(kart, BOOST_PAD_MULT, BOOST_PAD_DURATION);
    pushEffect(state, 'boost', kart.x, kart.y + 0.3, kart.z, '#FBBF24', 10);
    if (kart.isPlayer && sound) sound.playBoost(2);
  }
  if (surf.surface === SURFACE.SHORTCUT) {
    if (!kart.onShortcut && kart.shortcutCooldown <= 0) {
      kart.onShortcut = true; kart.shortcutCooldown = 4.0;
      if (kart.isPlayer) { state.stats.shortcutsTaken += 1; pushBanner(state, `${surf.shortcut.label.toUpperCase()}!`, 'boost', 1.25); }
    }
  } else kart.onShortcut = false;

  // Slipstream draft behind nearby rivals (+12% speed & 1.35x Glaze Heat charge).
  let drafting = false;
  if (kart.speed > 20 && kart.spinTimer <= 0) {
    const fx = Math.sin(kart.heading), fz = Math.cos(kart.heading);
    for (const o of state.karts) {
      if (o.id === kart.id) continue;
      const dx = o.x - kart.x, dz = o.z - kart.z, ahead = dx * fx + dz * fz;
      if (ahead > 3.2 && ahead < 19.5 && Math.abs(dx * -fz + dz * fx) < 2.8) { drafting = true; break; }
    }
  }
  kart.drafting = drafting;

  if (kart.spinTimer <= 0) updateGlazeHeat(kart, input, dt * (drafting ? 1.35 : 1.0), state, sound);

  const isBoosting = kart.boostTimer > 0;
  let surfMult = 1.0;
  if (surf.surface === SURFACE.OFFROAD && !isBoosting) surfMult = OFFROAD_SPEED_MULT;
  else if (surf.surface === SURFACE.HONEY && !isBoosting) surfMult = HONEY_SPEED_MULT;
  else if (surf.surface === SURFACE.SHORTCUT) surfMult = isBoosting ? 1.12 : 0.96;

  const maxSpeed = KART_MAX_SPEED * kart.topSpeedMult * surfMult * (drafting ? 1.12 : 1.0) * (isBoosting ? kart.boostMult : 1.0);
  const speedRatio = Math.min(1, Math.abs(kart.speed) / KART_MAX_SPEED);
  kart.steerAngle += (input.steer - kart.steerAngle) * Math.min(1, dt * 12);

  if (kart.spinTimer <= 0) {
    if (kart.drifting) {
      kart.heading += (kart.driftDir * 0.55 + input.steer * 0.65) * KART_DRIFT_TURN_RATE * kart.handlingMult * Math.max(0.45, speedRatio) * dt;
    } else {
      kart.heading += input.steer * KART_TURN_RATE * kart.handlingMult * Math.max(0.32, speedRatio) * (kart.speed >= -0.5 ? 1 : -1) * dt;
    }
  }

  if (kart.spinTimer > 0) kart.speed *= Math.pow(0.28, dt);
  else if (input.throttle > 0.05) kart.speed += KART_ACCEL * kart.accelMult * (isBoosting ? 1.55 : 1.0) * input.throttle * dt;
  else if (input.brake > 0.05) kart.speed -= (kart.speed > 1.2 ? KART_BRAKE : KART_ACCEL * 0.6) * input.brake * dt;
  else { kart.speed *= Math.pow(KART_COAST_DRAG * 0.48, dt); if (Math.abs(kart.speed) < 0.25) kart.speed = 0; }

  if (isBoosting && kart.speed < maxSpeed * 0.9) kart.speed += KART_ACCEL * 1.45 * dt;
  if (kart.speed > maxSpeed) kart.speed += (maxSpeed - kart.speed) * Math.min(1, dt * 4.5);
  if (kart.speed < -KART_REVERSE_MAX) kart.speed = -KART_REVERSE_MAX;

  const grip = kart.drifting ? 4.4 : 9.8;
  kart.vx += (Math.sin(kart.heading) * kart.speed - kart.vx) * Math.min(1, dt * grip);
  kart.vz += (Math.cos(kart.heading) * kart.speed - kart.vz) * Math.min(1, dt * grip);
  kart.x += kart.vx * dt; kart.z += kart.vz * dt;
  kart.y += (surf.groundY - kart.y) * Math.min(1, dt * 14);
  kart.wheelSpin += kart.speed * dt * 1.4;
  return surf;
}
