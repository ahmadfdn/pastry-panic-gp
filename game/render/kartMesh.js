// Sculpted 3D karts: tapered nose cowl, number badge, steering arms, 2-layer flames and wire-whisk shield cage.

import * as THREE from 'three';
import { GLAZE_COLORS } from '../core/palette.js';
import { createNumberBadgeTexture } from './textures.js';

const std = (color, roughness = 0.38, metalness = 0.1) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

const NOSE_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.74, 0); s.lineTo(0.74, 0); s.lineTo(0.46, 0.92); s.lineTo(-0.46, 0.92); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 });
  g.rotateX(Math.PI / 2);
  return g;
})();

function createHat(style, bodyColor, accentColor) {
  const g = new THREE.Group();
  const mat = std(accentColor, 0.44), trim = std(bodyColor, 0.36);
  if (style === 'toque') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.32, 10), mat);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.47, 10, 8), mat);
    puff.position.y = 0.35; g.add(band, puff);
  } else if (style === 'beret') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.43, 10, 8), trim);
    cap.scale.set(1.16, 0.45, 1.16); cap.position.y = 0.14; g.add(cap);
  } else if (style === 'leaf') {
    const stem = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.66, 6), trim);
    stem.position.y = 0.28; stem.rotation.z = 0.25; g.add(stem);
  } else {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), trim);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.72), mat);
    stripe.position.y = 0.12; g.add(dome, stripe);
  }
  return g;
}

function createWhiskCage() {
  // Anti-spinning-circle 3D topology: 4 orthogonal wire-whisk arches + translucent faceted dome + ground rim.
  const g = new THREE.Group();
  const wireMat = new THREE.MeshStandardMaterial({ color: '#14B8A6', emissive: '#0D9488', emissiveIntensity: 0.85, roughness: 0.2, metalness: 0.6 });
  const ribGeo = new THREE.TorusGeometry(1.75, 0.065, 6, 18, Math.PI);
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(ribGeo, wireMat);
    rib.rotation.y = (i / 4) * Math.PI;
    rib.position.y = 0.38;
    g.add(rib);
  }
  const dome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.66, 1),
    new THREE.MeshBasicMaterial({ color: '#5EEAD4', transparent: true, opacity: 0.18, wireframe: false, depthWrite: false }),
  );
  dome.position.y = 1.05;
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(1.55, 1.88, 20),
    new THREE.MeshBasicMaterial({ color: '#2DD4BF', side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false }),
  );
  baseRing.rotation.x = -Math.PI / 2; baseRing.position.y = 0.12;
  g.add(dome, baseRing);
  g.visible = false;
  return g;
}

export function createKartRig(kart) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const bodyMat = std(kart.body, 0.24, 0.22);
  const accentMat = std(kart.accent, 0.36, 0.08);
  const trimMat = std(kart.trim, 0.52);
  const tireMat = std('#1E1714', 0.86, 0.02);
  const hubMat = std('#FFF8EE', 0.28, 0.28);
  const badgeMat = new THREE.MeshBasicMaterial({ map: createNumberBadgeTexture(kart.num, kart.accent, kart.trim) });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.58, 16),
    new THREE.MeshBasicMaterial({ color: '#1E1610', transparent: true, opacity: 0.34, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.05;
  root.add(shadow);

  // Sculpted chassis, tapered extruded nose, side pods, headlights & number badge.
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.48, 2.15), bodyMat);
  chassis.position.set(0, 0.54, -0.08); chassis.castShadow = true;
  const nose = new THREE.Mesh(NOSE_GEO, bodyMat);
  nose.position.set(0, 0.68, 0.94); nose.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.5, 2.2), accentMat);
  stripe.position.set(0, 0.56, -0.06);
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64), badgeMat);
  badge.rotation.x = -Math.PI / 2; badge.position.set(0, 0.74, 1.32);

  const podL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 1.32), accentMat), podR = podL.clone();
  podL.position.set(-0.9, 0.44, 0.02); podR.position.set(0.9, 0.44, 0.02);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 0.28), trimMat);
  bumper.position.set(0, 0.35, 1.88);
  const lampMat = new THREE.MeshStandardMaterial({ color: '#FEF9C3', emissive: '#FEF08A', emissiveIntensity: 1.1, roughness: 0.2 });
  const hlL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lampMat), hlR = hlL.clone();
  hlL.position.set(-0.46, 0.52, 1.84); hlR.position.set(0.46, 0.52, 1.84);

  // Sculpted rear wing + endplates + roll hoop.
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.15, 0.54), accentMat);
  wing.position.set(0, 1.34, -1.08); wing.castShadow = true;
  const plateGeo = new THREE.BoxGeometry(0.08, 0.46, 0.66);
  const plateL = new THREE.Mesh(plateGeo, bodyMat), plateR = plateL.clone();
  plateL.position.set(-0.95, 1.3, -1.08); plateR.position.set(0.95, 1.3, -1.08);
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.22), trimMat), strutR = strutL.clone();
  strutL.position.set(-0.54, 1.0, -1.08); strutR.position.set(0.54, 1.0, -1.08);
  const rollHoop = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.06, 6, 12, Math.PI), hubMat);
  rollHoop.position.set(0, 0.88, -0.58);

  // Diegetic Glaze Heat rear LED bar + dual nozzles + 2-layer boost flames (white-hot core + outer glow).
  const glazeMat = new THREE.MeshStandardMaterial({ color: '#94A3B8', emissive: '#38BDF8', emissiveIntensity: 0, roughness: 0.2 });
  const glazeBar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 0.16), glazeMat);
  glazeBar.position.set(0, 0.72, -1.2);

  const pipeGeo = new THREE.CylinderGeometry(0.14, 0.17, 0.58, 10);
  const pipeL = new THREE.Mesh(pipeGeo, hubMat), pipeR = pipeL.clone();
  pipeL.rotation.x = pipeR.rotation.x = Math.PI / 2;
  pipeL.position.set(-0.46, 0.74, -1.32); pipeR.position.set(0.46, 0.74, -1.32);

  const flameMat = new THREE.MeshBasicMaterial({ color: '#F97316', transparent: true, opacity: 0.92 });
  const coreMat = new THREE.MeshBasicMaterial({ color: '#FFFBEB', transparent: true, opacity: 0.96 });
  const flameL = new THREE.Group(), flameR = new THREE.Group();
  const outerGeo = new THREE.ConeGeometry(0.28, 1.32, 8), innerGeo = new THREE.ConeGeometry(0.14, 0.86, 8);
  for (const fg of [flameL, flameR]) {
    const o = new THREE.Mesh(outerGeo, flameMat), inn = new THREE.Mesh(innerGeo, coreMat);
    o.rotation.x = inn.rotation.x = -Math.PI / 2; inn.position.z = 0.16;
    fg.add(o, inn); fg.visible = false;
  }
  flameL.position.set(-0.46, 0.74, -2.05); flameR.position.set(0.46, 0.74, -2.05);

  // Driver torso, arms reaching steering wheel, scarf, head & hat.
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.62, 10), accentMat);
  torso.position.set(0, 1.05, -0.16);
  const armGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.56, 6);
  const armL = new THREE.Mesh(armGeo, bodyMat), armR = armL.clone();
  armL.rotation.x = armR.rotation.x = Math.PI / 2.6;
  armL.position.set(-0.34, 1.08, 0.14); armR.position.set(0.34, 1.08, 0.14);
  const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), trimMat);
  wheelRing.position.set(0, 1.02, 0.42); wheelRing.rotation.x = -0.35;
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 6, 12), bodyMat);
  scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.34, -0.16);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), std('#FDE6C4', 0.55));
  head.position.set(0, 1.58, -0.16); head.castShadow = true;
  const hat = createHat(kart.hat, kart.body, kart.accent);
  hat.position.set(0, 1.84, -0.16);

  const shieldGroup = createWhiskCage();
  root.add(shieldGroup);

  // Slipstream draft wind ribbons around the kart.
  const draftGroup = new THREE.Group();
  const draftMat = new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.7, side: THREE.DoubleSide });
  for (const side of [-1.25, 1.25]) {
    const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 2.8), draftMat);
    streak.rotation.x = -Math.PI / 2; streak.position.set(side, 0.72, -0.3);
    draftGroup.add(streak);
  }
  draftGroup.visible = false;
  root.add(draftGroup);

  const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.38, 14), hubGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.42, 10);
  const wheels = [], frontPivots = [];
  for (const [wx, wy, wz, isFront] of [[-0.98, 0.4, 0.92, true], [0.98, 0.4, 0.92, true], [-1.02, 0.43, -0.82, false], [1.02, 0.43, -0.82, false]]) {
    const pivot = new THREE.Group(); pivot.position.set(wx, wy, wz);
    const wMesh = new THREE.Mesh(wheelGeo, tireMat), hMesh = new THREE.Mesh(hubGeo, hubMat);
    wMesh.rotation.z = hMesh.rotation.z = Math.PI / 2; wMesh.castShadow = true;
    pivot.add(wMesh, hMesh); bodyGroup.add(pivot);
    wheels.push(wMesh); if (isFront) frontPivots.push(pivot);
  }

  bodyGroup.add(chassis, nose, stripe, badge, podL, podR, bumper, hlL, hlR, wing, plateL, plateR, strutL, strutR, rollHoop, glazeBar, pipeL, pipeR, flameL, flameR, torso, armL, armR, wheelRing, scarf, head, hat);
  return { root, bodyGroup, wheels, frontPivots, glazeMat, flameL, flameR, flameMat, shieldGroup, draftGroup };
}

export function syncKartRig(rig, kart, timeSec) {
  rig.root.position.set(kart.x, kart.y, kart.z);
  rig.root.rotation.y = kart.heading + kart.spinAngleOffset;
  rig.bodyGroup.position.y = kart.hopY;
  rig.bodyGroup.rotation.y = kart.drifting ? kart.driftDir * 0.28 : 0;
  rig.bodyGroup.rotation.z = kart.drifting ? -kart.driftDir * 0.09 : -kart.steerAngle * 0.05;
  for (const p of rig.frontPivots) p.rotation.y = kart.steerAngle * 0.42;
  for (const w of rig.wheels) w.rotation.x = kart.wheelSpin;

  if (kart.driftTier > 0) {
    const col = GLAZE_COLORS[kart.driftTier];
    rig.glazeMat.color.set(col); rig.glazeMat.emissive.set(col);
    rig.glazeMat.emissiveIntensity = 1.1 + kart.driftTier * 0.5;
  } else if (kart.boostTimer > 0) {
    rig.glazeMat.color.set('#FDE047'); rig.glazeMat.emissive.set('#F97316');
    rig.glazeMat.emissiveIntensity = 1.6;
  } else {
    rig.glazeMat.color.set('#475569'); rig.glazeMat.emissiveIntensity = 0;
  }

  const boosting = kart.boostTimer > 0;
  rig.flameL.visible = rig.flameR.visible = boosting;
  if (boosting) {
    const pulse = 0.92 + Math.sin(timeSec * 36) * 0.24;
    rig.flameL.scale.set(1, 1, pulse); rig.flameR.scale.set(1, 1, pulse);
    rig.flameMat.color.set(kart.boostMult >= 1.45 ? '#EF4444' : '#F97316');
  }
  rig.shieldGroup.visible = kart.shieldTimer > 0;
  if (kart.shieldTimer > 0) rig.shieldGroup.rotation.y = timeSec * 3.8;
  rig.draftGroup.visible = Boolean(kart.drafting);
}
