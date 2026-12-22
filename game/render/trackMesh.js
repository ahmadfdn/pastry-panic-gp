// 3D track geometry builder: road ribbon, frosting curbs, vertical wafer walls, start arch, boost pads, honey pools and shortcut bridges.

import * as THREE from 'three';
import { CURB_WIDTH } from '../core/constants.js';
import {
  createBannerTexture,
  createBoostPadTexture,
  createCheckerTexture,
  createCurbTexture,
  createRoadTexture,
  createTableTexture,
  createWoodTexture,
} from './textures.js';

function buildRibbon(spline, innerLat, outerLat, yOffset = 0.02, vScale = 1) {
  const n = spline.samples;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= n; i++) {
    const fr = spline.frames[i % n];
    const ax = fr.x + fr.rx * innerLat;
    const az = fr.z + fr.rz * innerLat;
    const bx = fr.x + fr.rx * outerLat;
    const bz = fr.z + fr.rz * outerLat;
    const y = fr.y + yOffset;
    positions.push(ax, y, az, bx, y, bz);
    const v = (i / n) * vScale;
    uvs.push(0, v, 1, v);
  }

  // Upward-facing winding (+Y normal in right-handed Three.js space).
  for (let i = 0; i < n; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildVerticalWall(spline, lat, height = 1.15) {
  const n = spline.samples;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= n; i++) {
    const fr = spline.frames[i % n];
    const x = fr.x + fr.rx * lat;
    const z = fr.z + fr.rz * lat;
    positions.push(x, fr.y - 0.1, z, x, fr.y + height, z);
    const v = (i / n) * 18;
    uvs.push(v, 0, v, 1);
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildTrackMeshes(world, theme) {
  const { spline, shortcuts, zones } = world;
  const group = new THREE.Group();
  const hw = spline.halfWidth;

  // Vast sunlit checkerboard kitchen floor beneath the butcher-block track.
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(720, 720),
    new THREE.MeshStandardMaterial({
      map: createTableTexture(theme),
      roughness: 0.86,
      metalness: 0.02,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.35;
  floor.receiveShadow = true;
  group.add(floor);

  // Warm wooden butcher-block shoulder apron around the track.
  const apronMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture(),
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const apron = new THREE.Mesh(buildRibbon(spline, -(spline.wallOffset + 0.4), spline.wallOffset + 0.4, -0.04, 1), apronMat);
  apron.receiveShadow = true;
  group.add(apron);

  // Main cocoa-slate roadway with high-contrast cream shoulder & lane dashes.
  const roadMat = new THREE.MeshStandardMaterial({
    map: createRoadTexture(theme),
    roughness: 0.66,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const road = new THREE.Mesh(buildRibbon(spline, -hw, hw, 0.06, 1), roadMat);
  road.receiveShadow = true;
  group.add(road);

  // Distinct red/cream frosting curbs on both edges.
  const curbMat = new THREE.MeshStandardMaterial({
    map: createCurbTexture(theme),
    roughness: 0.5,
    side: THREE.DoubleSide,
  });
  const leftCurb = new THREE.Mesh(buildRibbon(spline, -(hw + CURB_WIDTH), -hw, 0.11, 1), curbMat);
  const rightCurb = new THREE.Mesh(buildRibbon(spline, hw, hw + CURB_WIDTH, 0.11, 1), curbMat);
  leftCurb.receiveShadow = rightCurb.receiveShadow = true;
  group.add(leftCurb, rightCurb);

  // Vertical outer wafer barriers with frosting cap strips.
  const wallMat = new THREE.MeshStandardMaterial({
    color: theme.wallColor,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const capMat = new THREE.MeshStandardMaterial({
    map: createCurbTexture(theme),
    roughness: 0.48,
    side: THREE.DoubleSide,
  });
  const wallL = new THREE.Mesh(buildVerticalWall(spline, -spline.wallOffset, 1.15), wallMat);
  const wallR = new THREE.Mesh(buildVerticalWall(spline, spline.wallOffset, 1.15), wallMat);
  const capL = new THREE.Mesh(buildRibbon(spline, -(spline.wallOffset + 0.55), -(spline.wallOffset - 0.15), 1.16, 1), capMat);
  const capR = new THREE.Mesh(buildRibbon(spline, spline.wallOffset - 0.15, spline.wallOffset + 0.55, 1.16, 1), capMat);
  wallL.castShadow = wallR.castShadow = true;
  wallL.receiveShadow = wallR.receiveShadow = true;
  group.add(wallL, wallR, capL, capR);

  // Painted Start/Finish checkered line properly spanning across the road width!
  const startFr = spline.sampleAt(0);
  const startAngle = Math.atan2(startFr.tx, startFr.tz);
  const finishPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(hw * 2, 3.6),
    new THREE.MeshStandardMaterial({ map: createCheckerTexture(12, 2), roughness: 0.5 }),
  );
  const finishPivot = new THREE.Group();
  finishPivot.position.set(startFr.x, startFr.y + 0.12, startFr.z);
  finishPivot.rotation.y = startAngle;
  finishPlane.rotation.x = -Math.PI / 2;
  finishPlane.receiveShadow = true;
  finishPivot.add(finishPlane);
  group.add(finishPivot);

  // Staggered 2x4 painted grid boxes behind the start line.
  const slotMat = new THREE.MeshBasicMaterial({ color: '#FFFDF8', side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  for (let slot = 0; slot < 8; slot++) {
    const row = Math.floor(slot / 2);
    const col = slot % 2 === 0 ? -1 : 1;
    const fr = spline.sampleAt((1 - (0.012 + row * 0.016)) % 1);
    const p = new THREE.Group();
    p.position.set(fr.x + fr.rx * col * 3.1, fr.y + 0.11, fr.z + fr.rz * col * 3.1);
    p.rotation.y = Math.atan2(fr.tx, fr.tz);
    const box = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.58, 4), slotMat);
    box.rotation.x = -Math.PI / 2;
    box.rotation.z = Math.PI / 4;
    p.add(box);
    group.add(p);
  }

  // Towering Start/Finish gantry arch with mounted countdown light bar.
  const gantry = new THREE.Group();
  gantry.position.set(startFr.x, startFr.y, startFr.z);
  gantry.rotation.y = startAngle;
  const pillarGeo = new THREE.CylinderGeometry(0.65, 0.78, 11.4, 12);
  const pillarMat = new THREE.MeshStandardMaterial({ color: theme.curbA, roughness: 0.42 });
  const pL = new THREE.Mesh(pillarGeo, pillarMat);
  const pR = new THREE.Mesh(pillarGeo, pillarMat);
  pL.position.set(-(hw + 1.4), 5.7, 0);
  pR.position.set(hw + 1.4, 5.7, 0);
  pL.castShadow = pR.castShadow = true;

  const beam = new THREE.Mesh(
    new THREE.BoxGeometry((hw + 1.4) * 2 + 1.2, 2.7, 1.1),
    new THREE.MeshStandardMaterial({ map: createBannerTexture('START / FINISH'), roughness: 0.38 }),
  );
  beam.position.set(0, 9.7, 0);
  beam.castShadow = true;

  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.8, 0.9),
    new THREE.MeshStandardMaterial({ color: '#1E1610', roughness: 0.45 }),
  );
  housing.position.set(0, 7.6, -0.15);
  const lightMeshes = [];
  for (let i = 0; i < 3; i++) {
    const bulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.35, 16),
      new THREE.MeshStandardMaterial({
        color: '#3F352E',
        emissive: '#000000',
        emissiveIntensity: 0.15,
        roughness: 0.25,
      }),
    );
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set((i - 1) * 2.1, 7.6, -0.52);
    lightMeshes.push(bulb);
    gantry.add(bulb);
  }
  gantry.add(pL, pR, beam, housing);
  group.add(gantry);

  // Rolling-pin secondary arches along the course.
  const pinMat = new THREE.MeshStandardMaterial({ color: '#E0B584', roughness: 0.58 });
  const handleMat = new THREE.MeshStandardMaterial({ color: theme.curbA, roughness: 0.4 });
  for (const sVal of (spline.def.arches || []).slice(1)) {
    const fr = spline.sampleAt(sVal);
    const arch = new THREE.Group();
    arch.position.set(fr.x, fr.y, fr.z);
    arch.rotation.y = Math.atan2(fr.tx, fr.tz);
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 9.6, 10), handleMat);
    const rPost = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 9.6, 10), handleMat);
    lPost.position.set(-(hw + 1.6), 4.8, 0);
    rPost.position.set(hw + 1.6, 4.8, 0);
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, (hw + 1.8) * 2, 16), pinMat);
    roller.rotation.z = Math.PI / 2;
    roller.position.set(0, 9.3, 0);
    lPost.castShadow = rPost.castShadow = roller.castShadow = true;
    arch.add(lPost, rPost, roller);
    group.add(arch);
  }

  // Animated butter-pat boost pads aligned with road tangent.
  const boostTex = createBoostPadTexture();
  const boostMat = new THREE.MeshStandardMaterial({
    map: boostTex,
    emissive: '#F59E0B',
    emissiveIntensity: 0.42,
    roughness: 0.28,
  });
  for (const pad of zones.boostPads) {
    const pGroup = new THREE.Group();
    pGroup.position.set(pad.x, pad.y + 0.1, pad.z);
    pGroup.rotation.y = Math.atan2(pad.tx, pad.tz);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pad.halfWid * 2, pad.halfLen * 2), boostMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = Math.PI;
    pGroup.add(mesh);
    group.add(pGroup);
  }

  // Sticky golden honey pools with raised glossy rim.
  const honeyMat = new THREE.MeshStandardMaterial({
    color: '#E5940D',
    emissive: '#92400E',
    emissiveIntensity: 0.14,
    roughness: 0.12,
    metalness: 0.08,
    transparent: true,
    opacity: 0.92,
  });
  const honeyRimMat = new THREE.MeshBasicMaterial({ color: '#FDE68A', transparent: true, opacity: 0.72 });
  for (const pool of zones.honeyPools) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(pool.radius, pool.radius * 1.05, 0.12, 22), honeyMat);
    disc.position.set(pool.x, pool.y + 0.08, pool.z);
    disc.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(pool.radius * 0.94, 0.12, 6, 22), honeyRimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(pool.x, pool.y + 0.14, pool.z);
    group.add(disc, rim);
  }

  // Arched wooden Spatula / Biscuit shortcut bridges with bold golden entry sign.
  const deckMat = new THREE.MeshStandardMaterial({ color: '#E5B472', roughness: 0.52 });
  const railMat = new THREE.MeshStandardMaterial({
    color: '#F59E0B',
    emissive: '#B45309',
    emissiveIntensity: 0.25,
    roughness: 0.36,
  });
  for (const sc of shortcuts) {
    const segs = 16;
    const scGroup = new THREE.Group();
    const scAngle = Math.atan2(sc.tx, sc.tz);
    for (let i = 0; i < segs; i++) {
      const tm = (i + 0.5) / segs;
      const px = sc.start.x + sc.tx * sc.length * tm;
      const pz = sc.start.z + sc.tz * sc.length * tm;
      const py = sc.start.y + (sc.end.y - sc.start.y) * tm + Math.sin(tm * Math.PI) * 1.35;
      const segLen = (sc.length / segs) + 0.28;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(sc.halfWidth * 2, 0.36, segLen), deckMat);
      plank.position.set(px, py - 0.12, pz);
      plank.rotation.y = scAngle;
      plank.receiveShadow = plank.castShadow = true;
      scGroup.add(plank);

      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, segLen), railMat);
        rail.position.set(px + sc.rx * side * (sc.halfWidth - 0.15), py + 0.24, pz + sc.rz * side * (sc.halfWidth - 0.15));
        rail.rotation.y = scAngle;
        scGroup.add(rail);
      }
    }
    const entrySign = new THREE.Mesh(
      new THREE.BoxGeometry(sc.halfWidth * 2 + 1.0, 1.45, 0.38),
      new THREE.MeshStandardMaterial({ map: createBannerTexture('SHORTCUT ▶'), roughness: 0.38 }),
    );
    entrySign.position.set(sc.start.x, sc.start.y + 5.2, sc.start.z);
    entrySign.rotation.y = scAngle;
    const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 5.2, 8), railMat);
    const poleR = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 5.2, 8), railMat);
    poleL.position.set(sc.start.x - sc.rx * sc.halfWidth, sc.start.y + 2.6, sc.start.z - sc.rz * sc.halfWidth);
    poleR.position.set(sc.start.x + sc.rx * sc.halfWidth, sc.start.y + 2.6, sc.start.z + sc.rz * sc.halfWidth);
    scGroup.add(entrySign, poleL, poleR);
    group.add(scGroup);
  }

  return { group, lightMeshes, boostTex };
}
