// Dynamic chase camera with grid framing, drift banking, boost FOV punch and finish orbit.

import { PHASE } from '../core/constants.js';

export function createChaseCamera(camera) {
  let camX = 0;
  let camY = 12;
  let camZ = 18;
  let lookX = 0;
  let lookY = 2;
  let lookZ = 0;
  let initialized = false;
  let camMode = 0; // 0 = chase, 1 = wide elevated

  function snapTo(state, world) {
    initialized = false;
    update(state, world, 0.016, 0, true);
  }

  function cycleMode() {
    camMode = (camMode + 1) % 2;
    return camMode;
  }

  function update(state, world, dt, timeSec, reducedMotion = false) {
    const player = state.karts.find((k) => k.isPlayer) || state.karts[0];
    if (!player) return;

    let tx = 0;
    let ty = 12;
    let tz = 18;
    let lx = player.x;
    let ly = player.y + 1.8;
    let lz = player.z;
    let targetFov = 58;

    if (state.phase === PHASE.TITLE) {
      const fr = world.spline.sampleAt(0.0);
      const orbit = timeSec * 0.16;
      tx = fr.x + Math.cos(orbit) * 34;
      ty = fr.y + 14.5;
      tz = fr.z + Math.sin(orbit) * 34;
      lx = fr.x;
      ly = fr.y + 2.5;
      lz = fr.z;
      targetFov = 54;
    } else if (state.phase === PHASE.COUNTDOWN) {
      const startFr = world.spline.sampleAt(0.91);
      tx = startFr.x - startFr.tx * 7 + startFr.rx * 3.8;
      ty = startFr.y + 8.6;
      tz = startFr.z - startFr.tz * 7 + startFr.rz * 3.8;
      lx = startFr.x + startFr.tx * 34;
      ly = startFr.y + 3.2;
      lz = startFr.z + startFr.tz * 34;
      targetFov = 58;
    } else if (state.phase === PHASE.FINISHED) {
      const angle = player.heading + Math.PI * 0.84 + (reducedMotion ? 0 : Math.sin(timeSec * 0.4) * 0.10);
      tx = player.x + Math.sin(angle) * 20.5;
      ty = player.y + 7.4;
      tz = player.z + Math.cos(angle) * 20.5;
      lx = player.x + 3.6;
      ly = player.y + 3.2;
      lz = player.z;
      targetFov = 58;
    } else {
      const distBack = camMode === 1 ? 15.5 : 10.6;
      const height = camMode === 1 ? 9.8 : 5.4;
      const bankOffset = player.drifting && !reducedMotion ? player.driftDir * 1.65 : 0;
      const fwdX = Math.sin(player.heading);
      const fwdZ = Math.cos(player.heading);
      const rightX = -fwdZ;
      const rightZ = fwdX;
      tx = player.x - fwdX * distBack + rightX * bankOffset;
      ty = player.y + height;
      tz = player.z - fwdZ * distBack + rightZ * bankOffset;
      lx = player.x + fwdX * 11.5;
      ly = player.y + 1.6;
      lz = player.z + fwdZ * 11.5;
      if (player.boostTimer > 0 && !reducedMotion) targetFov = 67;
      else if (player.speed > 34) targetFov = 61;
    }

    const lerpRate = initialized ? Math.min(1, dt * (reducedMotion ? 16 : 8.5)) : 1;
    camX += (tx - camX) * lerpRate;
    camY += (ty - camY) * lerpRate;
    camZ += (tz - camZ) * lerpRate;
    lookX += (lx - lookX) * lerpRate;
    lookY += (ly - lookY) * lerpRate;
    lookZ += (lz - lookZ) * lerpRate;
    initialized = true;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
    camera.updateProjectionMatrix();
  }

  return { update, snapTo, cycleMode };
}
