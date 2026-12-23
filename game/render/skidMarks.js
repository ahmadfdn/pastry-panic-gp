// Zero-alloc continuous 3D ribbon trails for Glaze Heat drifts and Sugar Surge boosts.

import * as THREE from 'three';
import { GLAZE_COLORS } from '../core/palette.js';

const MAX_SEGS = 280;

export function createSkidMarks(scene) {
  const outerGeo = new THREE.PlaneGeometry(0.56, 2.4);
  outerGeo.rotateX(-Math.PI / 2);
  const coreGeo = new THREE.PlaneGeometry(0.24, 2.4);
  coreGeo.rotateX(-Math.PI / 2);
  const pool = [];
  for (let i = 0; i < MAX_SEGS; i++) {
    const g = new THREE.Group();
    const oMat = new THREE.MeshBasicMaterial({ color: '#1C1410', transparent: true, opacity: 0.55, depthWrite: false });
    const cMat = new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.85, depthWrite: false });
    const outer = new THREE.Mesh(outerGeo, oMat);
    const core = new THREE.Mesh(coreGeo, cMat);
    core.position.y = 0.015;
    g.add(outer, core);
    g.visible = false;
    scene.add(g);
    pool.push({ group: g, oMat, cMat, life: 0 });
  }
  let cursor = 0;

  function stamp(x, y, z, heading, coreCol, outerCol, op) {
    const m = pool[cursor];
    cursor = (cursor + 1) % MAX_SEGS;
    m.group.position.set(x, y + 0.09, z);
    m.group.rotation.y = heading;
    m.oMat.color.set(outerCol); m.oMat.opacity = op * 0.55;
    m.cMat.color.set(coreCol); m.cMat.opacity = op;
    m.group.visible = true;
    m.life = 2.4;
  }

  function recordKart(kart) {
    if (!kart.drifting && kart.boostTimer <= 0.1) return;
    const fx = Math.sin(kart.heading), fz = Math.cos(kart.heading);
    const rx = -fz, rz = fx;
    const isBoost = kart.boostTimer > 0.1;
    const coreCol = kart.driftTier > 0 ? GLAZE_COLORS[kart.driftTier] : (isBoost ? '#FDE047' : '#38BDF8');
    const outerCol = isBoost ? '#EA580C' : '#1E1610';
    const op = kart.driftTier > 0 || isBoost ? 0.86 : 0.55;
    for (const side of [-0.96, 0.96]) {
      stamp(kart.x - fx * 0.9 + rx * side, kart.y, kart.z - fz * 0.9 + rz * side, kart.heading, coreCol, outerCol, op);
    }
  }

  function update(dt) {
    for (const m of pool) {
      if (m.life <= 0) continue;
      m.life -= dt;
      if (m.life <= 0) m.group.visible = false;
      else if (m.life < 0.7) {
        const f = Math.max(0, m.life / 0.7);
        m.cMat.opacity = f * 0.8; m.oMat.opacity = f * 0.45;
      }
    }
  }

  function clear() {
    for (const m of pool) { m.life = 0; m.group.visible = false; }
  }

  return { recordKart, update, clear };
}
