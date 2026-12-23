// Dynamic chase camera with grid framing, drift banking, boost FOV punch, trauma shake and finish orbit.
import { PHASE } from '../core/constants.js';

export function createChaseCamera(camera) {
  let camX = 0, camY = 12, camZ = 18, lookX = 0, lookY = 2, lookZ = 0, initialized = false, camMode = 0;

  function snapTo(state, world) { initialized = false; update(state, world, 0.016, 0, true); }
  function cycleMode() { camMode = (camMode + 1) % 2; return camMode; }

  function update(state, world, dt, timeSec, reducedMotion = false) {
    const player = state.karts.find((k) => k.isPlayer) || state.karts[0];
    if (!player) return;
    let tx = 0, ty = 12, tz = 18, lx = player.x, ly = player.y + 1.8, lz = player.z, targetFov = 58;

    if (state.phase === PHASE.TITLE) {
      const fr = world.spline.sampleAt(0), orbit = timeSec * 0.16;
      tx = fr.x + Math.cos(orbit) * 34; ty = fr.y + 14.5; tz = fr.z + Math.sin(orbit) * 34;
      lx = fr.x; ly = fr.y + 2.5; lz = fr.z; targetFov = 54;
    } else if (state.phase === PHASE.COUNTDOWN) {
      const fr = world.spline.sampleAt(0.91);
      tx = fr.x - fr.tx * 7 + fr.rx * 3.8; ty = fr.y + 8.6; tz = fr.z - fr.tz * 7 + fr.rz * 3.8;
      lx = fr.x + fr.tx * 34; ly = fr.y + 3.2; lz = fr.z + fr.tz * 34;
    } else if (state.phase === PHASE.FINISHED) {
      const angle = player.heading + Math.PI * 0.84 + (reducedMotion ? 0 : Math.sin(timeSec * 0.4) * 0.1);
      tx = player.x + Math.sin(angle) * 20.5; ty = player.y + 7.4; tz = player.z + Math.cos(angle) * 20.5;
      lx = player.x + 3.6; ly = player.y + 3.2; lz = player.z;
    } else {
      const distBack = camMode === 1 ? 15.5 : 10.6, height = camMode === 1 ? 9.8 : 5.4;
      const bank = player.drifting && !reducedMotion ? player.driftDir * 1.65 : 0;
      const fwdX = Math.sin(player.heading), fwdZ = Math.cos(player.heading);
      tx = player.x - fwdX * distBack - fwdZ * bank; ty = player.y + height; tz = player.z - fwdZ * distBack + fwdX * bank;
      lx = player.x + fwdX * 11.5; ly = player.y + 1.6; lz = player.z + fwdZ * 11.5;
      if (player.boostTimer > 0 && !reducedMotion) targetFov = 67;
      else if (player.speed > 34) targetFov = 61;
    }

    const r = initialized ? Math.min(1, dt * (reducedMotion ? 16 : 8.5)) : 1;
    camX += (tx - camX) * r; camY += (ty - camY) * r; camZ += (tz - camZ) * r;
    lookX += (lx - lookX) * r; lookY += (ly - lookY) * r; lookZ += (lz - lookZ) * r;
    initialized = true;

    camera.position.set(camX, camY, camZ);
    if (!reducedMotion && (player.spinTimer > 0 || player.boostTimer > 0.45)) {
      const amp = player.spinTimer > 0 ? 0.28 : 0.08;
      camera.position.x += Math.sin(timeSec * 47) * amp;
      camera.position.y += Math.cos(timeSec * 53) * amp * 0.7;
    }
    camera.lookAt(lookX, lookY, lookZ);
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
    camera.updateProjectionMatrix();
  }
  return { update, snapTo, cycleMode };
}
