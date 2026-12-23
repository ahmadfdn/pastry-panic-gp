// Chunky 3D kart rigs with side pods, taillights, driver hats, glaze glow bar and whisk shield.

import * as THREE from 'three';
import { GLAZE_COLORS } from '../core/palette.js';

const std = (color, roughness = 0.4, metalness = 0.08) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function createHat(style, bodyColor, accentColor) {
  const g = new THREE.Group();
  const mat = std(accentColor, 0.46), trim = std(bodyColor, 0.38);
  if (style === 'toque') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.32, 10), mat);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.47, 10, 8), mat);
    puff.position.y = 0.35;
    g.add(band, puff);
  } else if (style === 'beret') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.43, 10, 8), trim);
    cap.scale.set(1.16, 0.45, 1.16); cap.position.y = 0.14;
    g.add(cap);
  } else if (style === 'leaf') {
    const stem = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.66, 6), trim);
    stem.position.y = 0.28; stem.rotation.z = 0.25;
    g.add(stem);
  } else {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), trim);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.72), mat);
    stripe.position.y = 0.12;
    g.add(dome, stripe);
  }
  return g;
}

export function createKartRig(kart) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const bodyMat = std(kart.body, 0.28, 0.18);
  const accentMat = std(kart.accent, 0.38, 0.08);
  const trimMat = std(kart.trim, 0.52);
  const tireMat = std('#1E1714', 0.86, 0.02);
  const hubMat = std('#FFF8EE', 0.32, 0.22);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.52, 16),
    new THREE.MeshBasicMaterial({ color: '#1E1610', transparent: true, opacity: 0.32, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.05;
  root.add(shadow);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.5, 2.38), bodyMat);
  chassis.position.y = 0.54; chassis.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.52, 2.4), accentMat);
  stripe.position.y = 0.55;
  const podL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 1.38), accentMat);
  const podR = podL.clone();
  podL.position.set(-0.88, 0.44, 0.02); podR.position.set(0.88, 0.44, 0.02);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.34, 0.85), accentMat);
  nose.position.set(0, 0.45, 1.32); nose.castShadow = true;
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 0.34), trimMat);
  bumper.position.set(0, 0.36, 1.56);

  // Rear wing + endplates.
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.16, 0.54), accentMat);
  wing.position.set(0, 1.3, -1.08); wing.castShadow = true;
  const plateGeo = new THREE.BoxGeometry(0.08, 0.42, 0.62);
  const plateL = new THREE.Mesh(plateGeo, bodyMat), plateR = plateL.clone();
  plateL.position.set(-0.92, 1.28, -1.08); plateR.position.set(0.92, 1.28, -1.08);
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.22), trimMat), strutR = strutL.clone();
  strutL.position.set(-0.54, 0.98, -1.08); strutR.position.set(0.54, 0.98, -1.08);

  const glazeMat = new THREE.MeshStandardMaterial({ color: '#94A3B8', emissive: '#38BDF8', emissiveIntensity: 0, roughness: 0.2 });
  const glazeBar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.2, 0.16), glazeMat);
  glazeBar.position.set(0, 0.72, -1.24);

  const pipeGeo = new THREE.CylinderGeometry(0.13, 0.15, 0.58, 8);
  const pipeL = new THREE.Mesh(pipeGeo, hubMat), pipeR = pipeL.clone();
  pipeL.rotation.x = pipeR.rotation.x = Math.PI / 2;
  pipeL.position.set(-0.46, 0.74, -1.34); pipeR.position.set(0.46, 0.74, -1.34);

  const flameMat = new THREE.MeshBasicMaterial({ color: '#FDE047', transparent: true, opacity: 0.92 });
  const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.05, 8), flameMat), flameR = flameL.clone();
  flameL.rotation.x = flameR.rotation.x = -Math.PI / 2;
  flameL.position.set(-0.46, 0.74, -1.96); flameR.position.set(0.46, 0.74, -1.96);
  flameL.visible = flameR.visible = false;

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.62, 10), accentMat);
  torso.position.set(0, 1.05, -0.15);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 6, 12), bodyMat);
  scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.33, -0.15);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), std('#FDE6C4', 0.55));
  head.position.set(0, 1.58, -0.15); head.castShadow = true;
  const hat = createHat(kart.hat, kart.body, kart.accent);
  hat.position.set(0, 1.84, -0.15);

  const shieldGroup = new THREE.Group();
  const shieldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.09, 8, 28),
    new THREE.MeshStandardMaterial({ color: '#14B8A6', emissive: '#0D9488', emissiveIntensity: 0.72, roughness: 0.24 }),
  );
  shieldRing.rotation.x = Math.PI / 2; shieldRing.position.y = 0.85;
  shieldGroup.add(shieldRing); shieldGroup.visible = false;
  root.add(shieldGroup);

  const wheelGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.36, 14);
  const hubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.4, 10);
  const wheels = [], frontPivots = [];
  for (const [wx, wy, wz, isFront] of [[-0.96, 0.39, 0.88, true], [0.96, 0.39, 0.88, true], [-1.0, 0.43, -0.82, false], [1.0, 0.43, -0.82, false]]) {
    const pivot = new THREE.Group(); pivot.position.set(wx, wy, wz);
    const wMesh = new THREE.Mesh(wheelGeo, tireMat), hMesh = new THREE.Mesh(hubGeo, hubMat);
    wMesh.rotation.z = hMesh.rotation.z = Math.PI / 2; wMesh.castShadow = true;
    pivot.add(wMesh, hMesh); bodyGroup.add(pivot);
    wheels.push(wMesh); if (isFront) frontPivots.push(pivot);
  }

  bodyGroup.add(chassis, stripe, podL, podR, nose, bumper, wing, plateL, plateR, strutL, strutR, glazeBar, pipeL, pipeR, flameL, flameR, torso, scarf, head, hat);
  return { root, bodyGroup, wheels, frontPivots, glazeMat, flameL, flameR, flameMat, shieldGroup };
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
    rig.glazeMat.emissiveIntensity = 1.0 + kart.driftTier * 0.5;
  } else if (kart.boostTimer > 0) {
    rig.glazeMat.color.set('#FDE047'); rig.glazeMat.emissive.set('#F97316');
    rig.glazeMat.emissiveIntensity = 1.5;
  } else {
    rig.glazeMat.color.set('#475569'); rig.glazeMat.emissiveIntensity = 0;
  }

  const boosting = kart.boostTimer > 0;
  rig.flameL.visible = rig.flameR.visible = boosting;
  if (boosting) {
    const pulse = 0.9 + Math.sin(timeSec * 36) * 0.24;
    rig.flameL.scale.set(1, pulse, 1); rig.flameR.scale.set(1, pulse, 1);
    rig.flameMat.color.set(kart.boostMult >= 1.45 ? '#EF4444' : '#FDE047');
  }
  rig.shieldGroup.visible = kart.shieldTimer > 0;
  if (kart.shieldTimer > 0) rig.shieldGroup.rotation.y = timeSec * 4.5;
}
