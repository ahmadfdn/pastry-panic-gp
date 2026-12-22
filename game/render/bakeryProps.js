// Handcrafted toybox bakery diorama props (cake, cupcakes, macarons, jars, bollards, flags).

import * as THREE from 'three';

const FROSTING_COLORS = ['#F472B6', '#38BDF8', '#FBBF24', '#34D399', '#A78BFA', '#FB923C'];

function buildCupcake(color) {
  const g = new THREE.Group();
  const wrapper = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 1.9, 3.1, 14),
    new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.78 }),
  );
  wrapper.position.y = 1.55;
  const icing = new THREE.Mesh(
    new THREE.SphereGeometry(2.75, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    new THREE.MeshStandardMaterial({ color, roughness: 0.42 }),
  );
  icing.position.y = 2.85;
  const cherry = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.25 }),
  );
  cherry.position.y = 5.45;
  wrapper.castShadow = icing.castShadow = true;
  g.add(wrapper, icing, cherry);
  return g;
}

function buildMacaronStack(colorIdx) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const col = FROSTING_COLORS[(colorIdx + i) % FROSTING_COLORS.length];
    const yBase = i * 1.95;
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.4, 1.4, 16),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }),
    );
    shell.position.y = yBase + 0.7;
    const cream = new THREE.Mesh(
      new THREE.CylinderGeometry(2.25, 2.25, 0.35, 16),
      new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.5 }),
    );
    cream.position.y = yBase + 0.7;
    shell.castShadow = true;
    g.add(shell, cream);
  }
  return g;
}

function buildJar(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.35, 5.2, 14),
    new THREE.MeshStandardMaterial({ color: '#FFFBEB', roughness: 0.35 }),
  );
  body.position.y = 2.6;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(2.38, 2.38, 1.8, 14),
    new THREE.MeshStandardMaterial({ color, roughness: 0.55 }),
  );
  label.position.y = 2.6;
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 2.0, 0.9, 14),
    new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.35, metalness: 0.2 }),
  );
  lid.position.y = 5.6;
  body.castShadow = lid.castShadow = true;
  g.add(body, label, lid);
  return g;
}

function buildHeroCake() {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(
    new THREE.CylinderGeometry(9.5, 4.5, 3.0, 20),
    new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.3 }),
  );
  stand.position.y = 1.5;
  const tier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 8.5, 6.2, 22),
    new THREE.MeshStandardMaterial({ color: '#FDE8E8', roughness: 0.45 }),
  );
  tier1.position.y = 6.0;
  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(6.0, 6.0, 5.2, 20),
    new THREE.MeshStandardMaterial({ color: '#FFF8EE', roughness: 0.42 }),
  );
  tier2.position.y = 11.7;
  const topper = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.4, 4.0, 18),
    new THREE.MeshStandardMaterial({ color: '#FBBF24', roughness: 0.38 }),
  );
  topper.position.y = 16.2;
  const berry = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 14, 14),
    new THREE.MeshStandardMaterial({ color: '#E63946', roughness: 0.25 }),
  );
  berry.position.y = 19.2;
  stand.castShadow = tier1.castShadow = tier2.castShadow = topper.castShadow = true;
  g.add(stand, tier1, tier2, topper, berry);
  return g;
}

function buildCookieStack() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#C68642', roughness: 0.78 });
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.75, 16), mat);
    c.position.set(i % 2 === 0 ? 0.2 : -0.2, 0.38 + i * 0.8, 0);
    c.castShadow = true;
    g.add(c);
  }
  return g;
}

function buildMeringue(color) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45 });
  const r1 = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10), mat);
  r1.scale.set(1, 0.65, 1);
  r1.position.y = 1.1;
  const r2 = new THREE.Mesh(new THREE.SphereGeometry(1.45, 12, 10), mat);
  r2.scale.set(1, 0.72, 1);
  r2.position.y = 2.4;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.5, 12), mat);
  tip.position.y = 3.6;
  r1.castShadow = r2.castShadow = tip.castShadow = true;
  g.add(r1, r2, tip);
  return g;
}

export function buildBakeryProps(layout) {
  const group = new THREE.Group();

  const cinnamonMat = new THREE.MeshStandardMaterial({ color: '#7C4A2D', roughness: 0.8 });
  const poleMat = new THREE.MeshStandardMaterial({ color: '#FFF8EE', roughness: 0.45 });

  for (const b of layout.bollards) {
    if (b.kind === 'flag') {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.8, 8), poleMat);
      pole.position.set(b.x, b.y + 1.9, b.z);
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 1.4, 3),
        new THREE.MeshStandardMaterial({ color: FROSTING_COLORS[b.colorIndex], roughness: 0.5 }),
      );
      flag.rotation.z = b.side > 0 ? Math.PI / 2 : -Math.PI / 2;
      flag.position.set(b.x - b.side * 0.65, b.y + 3.4, b.z);
      pole.castShadow = true;
      group.add(pole, flag);
    } else {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.6, 8), cinnamonMat);
      stick.position.set(b.x, b.y + 0.8, b.z);
      stick.castShadow = true;
      group.add(stick);
    }
  }

  for (const p of layout.props) {
    const color = FROSTING_COLORS[p.colorIndex % FROSTING_COLORS.length];
    let mesh;
    if (p.kind === 'cake' || p.kind === 'stand' || p.kind === 'teapot') mesh = buildHeroCake();
    else if (p.kind === 'cupcake') mesh = buildCupcake(color);
    else if (p.kind === 'macaron') mesh = buildMacaronStack(p.colorIndex);
    else if (p.kind === 'jar') mesh = buildJar(color);
    else if (p.kind === 'cookieStack') mesh = buildCookieStack();
    else mesh = buildMeringue(color);

    mesh.position.set(p.x, p.y, p.z);
    mesh.rotation.y = p.rotY;
    mesh.scale.setScalar(p.scale);
    group.add(mesh);
  }

  return group;
}
