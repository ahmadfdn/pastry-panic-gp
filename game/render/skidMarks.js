// Pooled 3D asphalt drift skid marks and glowing Glaze Heat tire trails.

import * as THREE from 'three';
import { GLAZE_COLORS } from '../core/palette.js';

const MAX_MARKS = 220;

export function createSkidMarks(scene) {
  const geo = new THREE.PlaneGeometry(0.46, 2.25);
  geo.rotateX(-Math.PI / 2);
  const pool = [];
  for (let i = 0; i < MAX_MARKS; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: '#1C1410',
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    scene.add(mesh);
    pool.push({ mesh, mat, life: 0 });
  }
  let cursor = 0;

  function stamp(x, y, z, heading, color = '#1C1410', opacity = 0.68) {
    const m = pool[cursor];
    cursor = (cursor + 1) % MAX_MARKS;
    m.mesh.position.set(x, y + 0.08, z);
    m.mesh.rotation.y = heading;
    m.mat.color.set(color);
    m.mat.opacity = opacity;
    m.mesh.visible = true;
    m.life = 2.8;
  }

  function recordKart(kart) {
    if (!kart.drifting && kart.boostTimer <= 0.1) return;
    const fx = Math.sin(kart.heading);
    const fz = Math.cos(kart.heading);
    const rx = -fz;
    const rz = fx;
    const col = kart.driftTier > 0 ? GLAZE_COLORS[kart.driftTier] : (kart.boostTimer > 0.1 ? '#F59E0B' : '#1E1610');
    const op = kart.driftTier > 0 ? 0.85 : 0.56;
    for (const side of [-0.94, 0.94]) {
      const wx = kart.x - fx * 0.9 + rx * side;
      const wz = kart.z - fz * 0.9 + rz * side;
      stamp(wx, kart.y, wz, kart.heading, col, op);
    }
  }

  function update(dt) {
    for (const m of pool) {
      if (m.life <= 0) continue;
      m.life -= dt;
      if (m.life <= 0) {
        m.mesh.visible = false;
      } else if (m.life < 0.7) {
        m.mat.opacity = Math.max(0, m.life / 0.7) * 0.65;
      }
    }
  }

  function clear() {
    for (const m of pool) {
      m.life = 0;
      m.mesh.visible = false;
    }
  }

  return { recordKart, update, clear };
}
