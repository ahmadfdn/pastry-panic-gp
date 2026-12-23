// Toybox bakery diorama props: donuts, cupcakes, macarons, umbrellas, jars, cookies and hero cake.

import * as THREE from 'three';

const FROSTING = ['#F472B6', '#38BDF8', '#FBBF24', '#34D399', '#A78BFA', '#FB923C'];
const mat = (color, roughness = 0.45, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

function buildCupcake(color) {
  const g = new THREE.Group();
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 1.9, 3.2, 14), mat('#FDE68A', 0.78));
  wrap.position.y = 1.6;
  const icing = new THREE.Mesh(new THREE.SphereGeometry(2.85, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(color, 0.4));
  icing.position.y = 2.95;
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 10), mat('#DC2626', 0.22));
  cherry.position.y = 5.6;
  wrap.castShadow = icing.castShadow = true;
  g.add(wrap, icing, cherry);
  return g;
}

function buildDonut(color) {
  const g = new THREE.Group();
  const dough = new THREE.Mesh(new THREE.TorusGeometry(2.5, 1.05, 10, 20), mat('#D99B52', 0.72));
  const glaze = new THREE.Mesh(new THREE.TorusGeometry(2.52, 0.88, 8, 20), mat(color, 0.34));
  glaze.position.y = 0.32;
  dough.rotation.x = glaze.rotation.x = Math.PI / 2;
  dough.position.y = 2.8; glaze.position.y = 3.1;
  // Stand upright on a biscuit peg so the donut reads vividly from trackside.
  const stand = new THREE.Group();
  dough.rotation.x = glaze.rotation.x = 0;
  dough.position.y = 3.2; glaze.position.set(0, 3.2, 0.28);
  const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 2.0, 10), mat('#FFF8EE', 0.4));
  peg.position.y = 1.0;
  dough.castShadow = glaze.castShadow = peg.castShadow = true;
  stand.add(peg, dough, glaze);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.6), mat(FROSTING[(i + 2) % 6], 0.35));
    sp.position.set(Math.cos(a) * 2.5, 3.2 + Math.sin(a) * 2.5, 1.05);
    sp.rotation.z = a;
    stand.add(sp);
  }
  g.add(stand);
  return g;
}

function buildMacaronStack(idx) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 1.4, 16), mat(FROSTING[(idx + i) % 6], 0.44));
    const cream = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.38, 16), mat('#FFFDF8', 0.5));
    shell.position.y = cream.position.y = i * 1.95 + 0.7;
    shell.castShadow = true;
    g.add(shell, cream);
  }
  return g;
}

function buildUmbrella(color) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 7.6, 8), mat('#92400E', 0.65));
  pole.position.y = 3.8;
  const top = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.4, 8), mat(color, 0.5));
  top.position.y = 8.0;
  const trim = new THREE.Mesh(new THREE.CylinderGeometry(4.65, 4.65, 0.38, 8, 1, true), mat('#FFFDF8', 0.55));
  trim.position.y = 6.75;
  pole.castShadow = top.castShadow = true;
  g.add(pole, top, trim);
  return g;
}

function buildJar(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.35, 5.2, 14), mat('#FFFBEB', 0.35));
  const label = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.38, 1.8, 14), mat(color, 0.55));
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.9, 14), mat('#D97706', 0.35, 0.2));
  body.position.y = label.position.y = 2.6; lid.position.y = 5.6;
  body.castShadow = lid.castShadow = true;
  g.add(body, label, lid);
  return g;
}

function buildHeroCake() {
  const g = new THREE.Group();
  const parts = [
    [9.6, 4.6, 3.0, 1.5, '#FFFDF8'],
    [8.6, 8.6, 6.2, 6.0, '#FDE8E8'],
    [6.1, 6.1, 5.2, 11.7, '#FFF8EE'],
    [3.5, 3.5, 4.0, 16.2, '#FBBF24'],
  ];
  for (const [rt, rb, h, y, c] of parts) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 20), mat(c, 0.42));
    m.position.y = y; m.castShadow = true;
    g.add(m);
  }
  const berry = new THREE.Mesh(new THREE.SphereGeometry(1.65, 14, 14), mat('#E63946', 0.24));
  berry.position.y = 19.3;
  g.add(berry);
  return g;
}

function buildCookieStack() {
  const g = new THREE.Group();
  const m = mat('#C68642', 0.78);
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.78, 14), m);
    c.position.set(i % 2 === 0 ? 0.2 : -0.2, 0.4 + i * 0.82, 0);
    c.castShadow = true;
    g.add(c);
  }
  return g;
}

function buildMeringue(color) {
  const g = new THREE.Group();
  const m = mat(color, 0.44);
  const r1 = new THREE.Mesh(new THREE.SphereGeometry(2.15, 12, 8), m);
  r1.scale.set(1, 0.65, 1); r1.position.y = 1.1;
  const r2 = new THREE.Mesh(new THREE.SphereGeometry(1.48, 12, 8), m);
  r2.scale.set(1, 0.72, 1); r2.position.y = 2.4;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.86, 1.5, 10), m);
  tip.position.y = 3.6;
  r1.castShadow = r2.castShadow = tip.castShadow = true;
  g.add(r1, r2, tip);
  return g;
}

export function buildBakeryProps(layout) {
  const group = new THREE.Group();
  const cinMat = mat('#7C4A2D', 0.8);
  const poleMat = mat('#FFF8EE', 0.45);

  for (const b of layout.bollards) {
    if (b.kind === 'flag') {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.8, 8), poleMat);
      pole.position.set(b.x, b.y + 1.9, b.z);
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.4, 3), mat(FROSTING[b.colorIndex], 0.5));
      flag.rotation.z = b.side > 0 ? Math.PI / 2 : -Math.PI / 2;
      flag.position.set(b.x - b.side * 0.65, b.y + 3.4, b.z);
      pole.castShadow = true;
      group.add(pole, flag);
    } else {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.6, 8), cinMat);
      stick.position.set(b.x, b.y + 0.8, b.z);
      stick.castShadow = true;
      group.add(stick);
    }
  }

  for (const p of layout.props) {
    const color = FROSTING[p.colorIndex % FROSTING.length];
    const builders = {
      cake: buildHeroCake, stand: buildHeroCake, teapot: buildHeroCake,
      cupcake: () => buildCupcake(color), donut: () => buildDonut(color),
      macaron: () => buildMacaronStack(p.colorIndex), umbrella: () => buildUmbrella(color),
      jar: () => buildJar(color), cookieStack: buildCookieStack,
    };
    const mesh = (builders[p.kind] || (() => buildMeringue(color)))();
    mesh.position.set(p.x, p.y, p.z);
    mesh.rotation.y = p.rotY;
    mesh.scale.setScalar(p.scale);
    group.add(mesh);
  }
  return group;
}
