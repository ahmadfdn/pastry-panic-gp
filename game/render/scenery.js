// Sunlit European patisserie horizon: gabled bakery storefronts, scalloped awnings, streetlamps and clouds.

import * as THREE from 'three';

function createAwningTex(colA = '#E63946') {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? colA : '#FFFDF8';
    ctx.fillRect(i * 16, 0, 16, 64);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(0, 54, 128, 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createShopWindowTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#FEF08A'); g.addColorStop(0.65, '#FDE68A'); g.addColorStop(1, '#FDBA74');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  // Warm interior display shelf silhouettes.
  ctx.fillStyle = 'rgba(146,64,14,0.34)'; ctx.fillRect(10, 76, 108, 8); ctx.fillRect(10, 104, 108, 8);
  ctx.fillStyle = '#FFFDF8'; ctx.fillRect(60, 0, 8, 128); ctx.fillRect(0, 56, 128, 8);
  ctx.strokeStyle = '#78350F'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, 118, 118);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createGableRoofGeo(w, h, d) {
  const shape = new THREE.Shape();
  shape.moveTo(-w * 0.5, 0); shape.lineTo(0, h); shape.lineTo(w * 0.5, 0); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d * 0.5);
  return geo;
}

export function buildBakeryScenery(theme) {
  const group = new THREE.Group();
  const radius = 166;
  const winMat = new THREE.MeshBasicMaterial({ map: createShopWindowTex() });
  const awningA = new THREE.MeshStandardMaterial({ map: createAwningTex(theme.curbA), roughness: 0.52 });
  const awningB = new THREE.MeshStandardMaterial({ map: createAwningTex('#0D9488'), roughness: 0.52 });
  const awningC = new THREE.MeshStandardMaterial({ map: createAwningTex('#D97706'), roughness: 0.52 });
  const awnings = [awningA, awningB, awningC];
  const walls = ['#FFF1E6', '#FEF3C7', '#FCE7F3', '#E0F2FE', '#ECFDF5'];
  const roofMat = new THREE.MeshStandardMaterial({ color: '#8C3B2B', roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.55 });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#7C2D12', roughness: 0.65 });
  const lampPostMat = new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.45, metalness: 0.35 });
  const globeMat = new THREE.MeshStandardMaterial({ color: '#FEF9C3', emissive: '#FBBF24', emissiveIntensity: 0.9, roughness: 0.2 });

  // Grounded European patisserie storefronts encircling the sunlit courtyard.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const b = new THREE.Group();
    b.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    b.lookAt(0, 0, 0);

    const h = 14 + (i % 3) * 4.5, w = 22 + (i % 2) * 5;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 14), new THREE.MeshStandardMaterial({ color: walls[i % 5], roughness: 0.72 }));
    body.position.y = h * 0.5;
    const roof = new THREE.Mesh(createGableRoofGeo(w + 2.8, 6.2 + (i % 2) * 2.2, 16.2), roofMat);
    roof.position.y = h;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 1.0, 14.8), trimMat);
    cornice.position.y = h - 0.3;
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.0, 2.6), roofMat);
    chimney.position.set(w * 0.28, h + 4.4, -2);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.52, 6.0), winMat);
    win.position.set(-w * 0.12, h * 0.56, 7.12);
    const door = new THREE.Mesh(new THREE.BoxGeometry(4.2, 7.2, 0.4), doorMat);
    door.position.set(w * 0.26, 3.6, 7.05);
    const awn = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 1.1, 6.4), awnings[i % 3]);
    awn.position.set(0, h * 0.34, 9.6); awn.rotation.x = 0.28;
    b.add(body, roof, cornice, chimney, win, door, awn);
    group.add(b);
  }

  // Grounded courtyard garden wall + glowing cafe streetlamps.
  const fence = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 10, radius - 10, 4.2, 40, 1, true),
    new THREE.MeshStandardMaterial({ color: '#FFF8EE', roughness: 0.7, side: THREE.DoubleSide }),
  );
  fence.position.y = 2.1;
  const fenceCap = new THREE.Mesh(new THREE.TorusGeometry(radius - 10, 0.45, 6, 40), new THREE.MeshStandardMaterial({ color: theme.curbA, roughness: 0.48 }));
  fenceCap.rotation.x = Math.PI / 2; fenceCap.position.y = 4.25;
  group.add(fence, fenceCap);

  const poleGeo = new THREE.CylinderGeometry(0.24, 0.34, 10.5, 8);
  const globeGeo = new THREE.SphereGeometry(0.9, 10, 8);
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * Math.PI * 2;
    const lx = Math.cos(a) * (radius - 12), lz = Math.sin(a) * (radius - 12);
    const pole = new THREE.Mesh(poleGeo, lampPostMat); pole.position.set(lx, 5.25, lz);
    const globe = new THREE.Mesh(globeGeo, globeMat); globe.position.set(lx, 10.9, lz);
    group.add(pole, globe);
  }

  // Fluffy layered sunlit clouds across the blue sky dome.
  const cloudMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.92, fog: false });
  const puffGeo = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.12;
    const dist = 192 + (i % 3) * 26;
    const cl = new THREE.Group();
    cl.position.set(Math.cos(a) * dist, 56 + (i % 3) * 14, Math.sin(a) * dist);
    for (const [px, py, pz, s] of [[-10, 0, 0, 9.5], [0, 4, 0, 13], [11, 0.5, 0, 9], [-4, -1, 5, 7.5]]) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      m.position.set(px, py, pz); m.scale.set(s, s * 0.62, s * 0.75);
      cl.add(m);
    }
    cl.lookAt(0, cl.position.y, 0);
    group.add(cl);
  }
  return group;
}
