// Festive overhead pennant bunting ropes spanning across the track for visual depth.

import * as THREE from 'three';

const FLAG_COLORS = ['#E63946', '#FBBF24', '#38BDF8', '#10B981', '#EC4899', '#FFF8EE'];

export function buildBuntingRopes(spline, sPositions) {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.65 });
  const ropeMat = new THREE.LineBasicMaterial({ color: '#451A03' });
  const flagGeo = new THREE.ConeGeometry(0.62, 1.35, 3);
  const flagMats = FLAG_COLORS.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 }));
  const hw = spline.halfWidth + 2.4;

  for (const s of sPositions) {
    const fr = spline.sampleAt(s);
    const anchor = new THREE.Group();
    anchor.position.set(fr.x, fr.y, fr.z);
    anchor.rotation.y = Math.atan2(fr.tx, fr.tz);

    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 8.8, 8), poleMat);
    const pR = pL.clone();
    pL.position.set(-hw, 4.4, 0);
    pR.position.set(hw, 4.4, 0);
    pL.castShadow = pR.castShadow = true;
    anchor.add(pL, pR);

    const pts = [];
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = -hw + hw * 2 * t;
      const y = 8.4 - Math.sin(t * Math.PI) * 1.45;
      pts.push(new THREE.Vector3(x, y, 0));
      if (i > 0 && i < segs) {
        const flag = new THREE.Mesh(flagGeo, flagMats[(i + Math.round(s * 20)) % flagMats.length]);
        flag.position.set(x, y - 0.68, 0);
        flag.rotation.z = Math.PI;
        anchor.add(flag);
      }
    }
    const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ropeMat);
    anchor.add(rope);
    group.add(anchor);
  }
  return group;
}
