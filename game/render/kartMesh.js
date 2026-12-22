// Chunky 3D kart meshes with distinct liveries, driver hats, glaze glow strip and whisk shield.

import * as THREE from 'three';
import { GLAZE_COLORS } from '../core/palette.js';

function createHat(style, bodyColor, accentColor) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.48 });
  const trim = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.4 });
  if (style === 'toque') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.32, 10), mat);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), mat);
    puff.position.y = 0.34;
    g.add(band, puff);
  } else if (style === 'beret') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), trim);
    cap.scale.set(1.15, 0.45, 1.15);
    cap.position.y = 0.14;
    g.add(cap);
  } else if (style === 'leaf') {
    const stem = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.65, 6), trim);
    stem.position.y = 0.28;
    stem.rotation.z = 0.25;
    g.add(stem);
  } else {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), trim);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.72), mat);
    stripe.position.y = 0.12;
    g.add(dome, stripe);
  }
  return g;
}

export function createKartRig(kart) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const bodyMat = new THREE.MeshStandardMaterial({ color: kart.body, roughness: 0.32, metalness: 0.15 });
  const accentMat = new THREE.MeshStandardMaterial({ color: kart.accent, roughness: 0.4 });
  const trimMat = new THREE.MeshStandardMaterial({ color: kart.trim, roughness: 0.55 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1F1A17', roughness: 0.85 });
  const hubMat = new THREE.MeshStandardMaterial({ color: '#FFF8EE', roughness: 0.35, metalness: 0.2 });

  // Soft contact shadow decal underneath kart.
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 16),
    new THREE.MeshBasicMaterial({ color: '#1E1610', transparent: true, opacity: 0.28, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  root.add(shadow);

  // Chassis + rounded nose + rear spoiler.
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 2.35), bodyMat);
  chassis.position.y = 0.54;
  chassis.castShadow = true;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 0.85), accentMat);
  nose.position.set(0, 0.45, 1.32);
  nose.castShadow = true;
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.22, 0.35), trimMat);
  bumper.position.set(0, 0.36, 1.56);

  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.52), accentMat);
  wing.position.set(0, 1.28, -1.08);
  wing.castShadow = true;
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.22), trimMat);
  const strutR = strutL.clone();
  strutL.position.set(-0.56, 0.98, -1.08);
  strutR.position.set(0.56, 0.98, -1.08);

  // Glowing rear Glaze Heat bar (diegetic charge gauge on the kart itself!).
  const glazeMat = new THREE.MeshStandardMaterial({
    color: '#94A3B8',
    emissive: '#38BDF8',
    emissiveIntensity: 0.0,
    roughness: 0.2,
  });
  const glazeBar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.16, 0.14), glazeMat);
  glazeBar.position.set(0, 0.72, -1.22);

  // Exhaust pipes + flame cones.
  const pipeGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.55, 8);
  const pipeL = new THREE.Mesh(pipeGeo, hubMat);
  const pipeR = pipeL.clone();
  pipeL.rotation.x = pipeR.rotation.x = Math.PI / 2;
  pipeL.position.set(-0.46, 0.72, -1.32);
  pipeR.position.set(0.46, 0.72, -1.32);

  const flameMat = new THREE.MeshBasicMaterial({ color: '#FDE047', transparent: true, opacity: 0.9 });
  const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.95, 8), flameMat);
  const flameR = flameL.clone();
  flameL.rotation.x = flameR.rotation.x = -Math.PI / 2;
  flameL.position.set(-0.46, 0.72, -1.9);
  flameR.position.set(0.46, 0.72, -1.9);
  flameL.visible = flameR.visible = false;

  // Driver torso + head + signature hat silhouette.
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.62, 10), accentMat);
  torso.position.set(0, 1.05, -0.15);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#FDE6C4', roughness: 0.55 }),
  );
  head.position.set(0, 1.56, -0.15);
  head.castShadow = true;
  const hat = createHat(kart.hat, kart.body, kart.accent);
  hat.position.set(0, 1.82, -0.15);

  // Orbiting Whisk Shield ring (hidden unless active).
  const shieldGroup = new THREE.Group();
  const shieldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.09, 8, 28),
    new THREE.MeshStandardMaterial({ color: '#14B8A6', emissive: '#0D9488', emissiveIntensity: 0.7, roughness: 0.25 }),
  );
  shieldRing.rotation.x = Math.PI / 2;
  shieldRing.position.y = 0.85;
  shieldGroup.add(shieldRing);
  shieldGroup.visible = false;
  root.add(shieldGroup);

  // 4 chunky wheels (front wheels pivot for steering visibility).
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.34, 14);
  const hubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.38, 10);
  const wheels = [];
  const frontPivots = [];
  const wheelCoords = [
    [-0.92, 0.38, 0.88, true],
    [0.92, 0.38, 0.88, true],
    [-0.96, 0.42, -0.82, false],
    [0.96, 0.42, -0.82, false],
  ];
  for (const [wx, wy, wz, isFront] of wheelCoords) {
    const pivot = new THREE.Group();
    pivot.position.set(wx, wy, wz);
    const wMesh = new THREE.Mesh(wheelGeo, tireMat);
    const hMesh = new THREE.Mesh(hubGeo, hubMat);
    wMesh.rotation.z = hMesh.rotation.z = Math.PI / 2;
    wMesh.castShadow = true;
    pivot.add(wMesh, hMesh);
    bodyGroup.add(pivot);
    wheels.push(wMesh);
    if (isFront) frontPivots.push(pivot);
  }

  bodyGroup.add(chassis, nose, bumper, wing, strutL, strutR, glazeBar, pipeL, pipeR, flameL, flameR, torso, head, hat);

  return {
    root,
    bodyGroup,
    wheels,
    frontPivots,
    glazeMat,
    flameL,
    flameR,
    flameMat,
    shieldGroup,
  };
}

export function syncKartRig(rig, kart, timeSec) {
  rig.root.position.set(kart.x, kart.y, kart.z);
  rig.root.rotation.y = kart.heading + kart.spinAngleOffset;

  const driftYaw = kart.drifting ? kart.driftDir * 0.28 : 0;
  const roll = kart.drifting ? -kart.driftDir * 0.08 : -kart.steerAngle * 0.05;
  rig.bodyGroup.position.y = kart.hopY;
  rig.bodyGroup.rotation.y = driftYaw;
  rig.bodyGroup.rotation.z = roll;

  for (const pivot of rig.frontPivots) {
    pivot.rotation.y = kart.steerAngle * 0.42;
  }
  for (const w of rig.wheels) {
    w.rotation.x = kart.wheelSpin;
  }

  // Diegetic Glaze Heat tail glow & boost flame cones.
  if (kart.driftTier > 0) {
    const col = GLAZE_COLORS[kart.driftTier];
    rig.glazeMat.color.set(col);
    rig.glazeMat.emissive.set(col);
    rig.glazeMat.emissiveIntensity = 0.8 + kart.driftTier * 0.45;
  } else if (kart.boostTimer > 0) {
    rig.glazeMat.color.set('#FDE047');
    rig.glazeMat.emissive.set('#F97316');
    rig.glazeMat.emissiveIntensity = 1.4;
  } else {
    rig.glazeMat.color.set('#475569');
    rig.glazeMat.emissiveIntensity = 0;
  }

  const boosting = kart.boostTimer > 0;
  rig.flameL.visible = rig.flameR.visible = boosting;
  if (boosting) {
    const pulse = 0.85 + Math.sin(timeSec * 36) * 0.22;
    rig.flameL.scale.set(1, pulse, 1);
    rig.flameR.scale.set(1, pulse, 1);
    rig.flameMat.color.set(kart.boostMult >= 1.45 ? '#EF4444' : '#FDE047');
  }

  rig.shieldGroup.visible = kart.shieldTimer > 0;
  if (kart.shieldTimer > 0) {
    rig.shieldGroup.rotation.y = timeSec * 4.5;
  }
}
