// Sunlit bakery diorama horizon: grounded pastel bakery booths, awnings, picket fence and puffy clouds.

import * as THREE from 'three';

function createAwningTexture(colorA = '#E63946') {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : '#FFFDF8';
    ctx.fillRect(i * 16, 0, 16, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createWindowTexture() {
  const c = document.createElement('canvas');
  c.width = 96; c.height = 96;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 96);
  g.addColorStop(0, '#FEF08A'); g.addColorStop(1, '#FDE68A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 96, 96);
  ctx.strokeStyle = '#92400E'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 88, 88);
  ctx.fillStyle = '#FFFDF8'; ctx.fillRect(44, 0, 8, 96); ctx.fillRect(0, 44, 96, 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildBakeryScenery(theme) {
  const group = new THREE.Group();
  const radius = 168;
  const winMat = new THREE.MeshBasicMaterial({ map: createWindowTexture() });
  const awningA = new THREE.MeshStandardMaterial({ map: createAwningTexture(theme.curbA), roughness: 0.55 });
  const awningB = new THREE.MeshStandardMaterial({ map: createAwningTexture('#0D9488'), roughness: 0.55 });
  const boothColors = ['#FFF1E6', '#FEF3C7', '#FCE7F3', '#E0F2FE', '#ECFDF5'];
  const roofMat = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.72 });

  // Grounded sunlit pastel bakery booths encircling the circuit under open blue sky.
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const bx = Math.cos(a) * radius;
    const bz = Math.sin(a) * radius;
    const b = new THREE.Group();
    b.position.set(bx, 0, bz);
    b.lookAt(0, 0, 0);

    const h = 15 + (i % 3) * 5;
    const w = 22 + (i % 2) * 5;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 14),
      new THREE.MeshStandardMaterial({ color: boothColors[i % boothColors.length], roughness: 0.72 }),
    );
    body.position.y = h * 0.5;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 2.2, 1.8, 16), roofMat);
    roof.position.y = h + 0.9;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.62, 6.4), winMat);
    win.position.set(0, h * 0.58, 7.12);
    // Attached striped awning directly projecting from front wall.
    const awn = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, 1.1, 6.2), i % 2 === 0 ? awningA : awningB);
    awn.position.set(0, h * 0.34, 9.6);
    awn.rotation.x = 0.28;
    b.add(body, roof, win, awn);
    group.add(b);
  }

  // Grounded low cream bakery garden wall connecting the arena perimeter.
  const fence = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 10, radius - 10, 4.4, 36, 1, true),
    new THREE.MeshStandardMaterial({ color: '#FFF8EE', roughness: 0.72, side: THREE.DoubleSide }),
  );
  fence.position.y = 2.2;
  const fenceCap = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 10, 0.45, 6, 36),
    new THREE.MeshStandardMaterial({ color: theme.curbA, roughness: 0.5 }),
  );
  fenceCap.rotation.x = Math.PI / 2;
  fenceCap.position.y = 4.4;
  group.add(fence, fenceCap);

  // Bright puffy sunlit clouds in open sky.
  const cloudMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.92, fog: false });
  const puffGeo = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.15;
    const dist = 195 + (i % 3) * 28;
    const cl = new THREE.Group();
    cl.position.set(Math.cos(a) * dist, 58 + (i % 3) * 14, Math.sin(a) * dist);
    for (const [px, py, pz, s] of [[-10, 0, 0, 9.5], [0, 4, 0, 13], [11, 0.5, 0, 9], [-4, -1, 5, 7.5]]) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      m.position.set(px, py, pz);
      m.scale.set(s, s * 0.62, s * 0.75);
      cl.add(m);
    }
    cl.lookAt(0, cl.position.y, 0);
    group.add(cl);
  }

  return group;
}
