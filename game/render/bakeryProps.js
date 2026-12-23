// Sculpted LatheGeometry & multi-part bakery props: lemon trees, swirled cupcakes, donuts, macarons, cake.

import * as THREE from 'three';

const FROST = ['#F472B6', '#38BDF8', '#FBBF24', '#34D399', '#A78BFA', '#FB923C'];
const m = (color, roughness = 0.45, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

const SWIRL_GEO = new THREE.LatheGeometry([
  new THREE.Vector2(0.01, 2.7), new THREE.Vector2(0.7, 2.2), new THREE.Vector2(1.4, 1.8),
  new THREE.Vector2(2.3, 1.3), new THREE.Vector2(2.75, 0.6), new THREE.Vector2(2.6, 0),
], 14);
const POT_GEO = new THREE.LatheGeometry([
  new THREE.Vector2(1.15, 0), new THREE.Vector2(1.65, 2.1), new THREE.Vector2(1.85, 2.2),
  new THREE.Vector2(1.85, 2.55), new THREE.Vector2(1.5, 2.55),
], 12);

function buildLemonTree() {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(POT_GEO, m('#C2410C', 0.68));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 3.6, 8), m('#78350F', 0.85));
  trunk.position.y = 3.8;
  const leafMat = m('#16A34A', 0.62), lemonMat = m('#FACC15', 0.3);
  pot.castShadow = trunk.castShadow = true;
  g.add(pot, trunk);
  for (const [x, y, z, r] of [[0, 6.2, 0, 2.3], [-1.3, 5.4, 0.8, 1.6], [1.4, 5.5, -0.7, 1.65], [0.2, 7.6, 0.3, 1.5]]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), leafMat);
    f.position.set(x, y, z); f.castShadow = true; g.add(f);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lem = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), lemonMat);
    lem.scale.set(1.25, 0.9, 0.9); lem.position.set(Math.cos(a) * 2.1, 5.6 + (i % 2) * 1.1, Math.sin(a) * 2.1);
    g.add(lem);
  }
  return g;
}

function buildCupcake(color) {
  const g = new THREE.Group();
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 1.9, 3.1, 14), m('#FDE68A', 0.78));
  wrap.position.y = 1.55;
  const swirl = new THREE.Mesh(SWIRL_GEO, m(color, 0.38));
  swirl.position.y = 3.0;
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 10), m('#DC2626', 0.2));
  cherry.position.y = 5.95;
  wrap.castShadow = swirl.castShadow = true;
  g.add(wrap, swirl, cherry);
  return g;
}

function buildDonut(color) {
  const g = new THREE.Group();
  const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.78, 1.8, 10), m('#FFF8EE', 0.4));
  peg.position.y = 0.9;
  const dough = new THREE.Mesh(new THREE.TorusGeometry(2.45, 1.02, 10, 20), m('#D99B52', 0.7));
  const glaze = new THREE.Mesh(new THREE.TorusGeometry(2.48, 0.86, 8, 20), m(color, 0.28));
  dough.position.y = 3.2; glaze.position.set(0, 3.2, 0.26);
  dough.castShadow = glaze.castShadow = peg.castShadow = true;
  g.add(peg, dough, glaze);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.56), m(FROST[(i + 2) % 6], 0.32));
    sp.position.set(Math.cos(a) * 2.48, 3.2 + Math.sin(a) * 2.48, 1.02); sp.rotation.z = a;
    g.add(sp);
  }
  return g;
}

function buildMacaronStack(idx) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 1.38, 16), m(FROST[(idx + i) % 6], 0.42));
    const cr = new THREE.Mesh(new THREE.CylinderGeometry(2.26, 2.26, 0.38, 16), m('#FFFDF8', 0.48));
    sh.position.y = cr.position.y = i * 1.95 + 0.7; sh.castShadow = true;
    g.add(sh, cr);
  }
  return g;
}

function buildUmbrella(color) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 7.6, 8), m('#92400E', 0.65));
  pole.position.y = 3.8;
  const top = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.4, 8), m(color, 0.48));
  top.position.y = 8.0;
  const trim = new THREE.Mesh(new THREE.CylinderGeometry(4.65, 4.65, 0.4, 8, 1, true), m('#FFFDF8', 0.5));
  trim.position.y = 6.75;
  pole.castShadow = top.castShadow = true;
  g.add(pole, top, trim);
  return g;
}

function buildHeroCake() {
  const g = new THREE.Group();
  for (const [rt, rb, h, y, c] of [[9.8, 4.4, 3.0, 1.5, '#FFFDF8'], [8.6, 8.6, 6.2, 6.0, '#FDE8E8'], [6.1, 6.1, 5.2, 11.7, '#FFF8EE'], [3.5, 3.5, 4.0, 16.2, '#FBBF24']]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 22), m(c, 0.4));
    t.position.y = y; t.castShadow = true; g.add(t);
  }
  const beadMat = m('#EC4899', 0.34);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), beadMat);
    b.position.set(Math.cos(a) * 8.4, 9.1, Math.sin(a) * 8.4); g.add(b);
  }
  const berry = new THREE.Mesh(new THREE.SphereGeometry(1.7, 14, 14), m('#E63946', 0.22));
  berry.position.y = 19.4; g.add(berry);
  return g;
}

function buildCookieStack() {
  const g = new THREE.Group(), cm = m('#C68642', 0.76);
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.78, 14), cm);
    c.position.set(i % 2 === 0 ? 0.2 : -0.2, 0.4 + i * 0.82, 0); c.castShadow = true; g.add(c);
  }
  return g;
}

export function buildBakeryProps(layout) {
  const group = new THREE.Group();
  const cinMat = m('#7C4A2D', 0.8), poleMat = m('#FFF8EE', 0.45);
  for (const b of layout.bollards) {
    if (b.kind === 'flag') {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.8, 8), poleMat);
      pole.position.set(b.x, b.y + 1.9, b.z);
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.4, 3), m(FROST[b.colorIndex % 6], 0.48));
      flag.rotation.z = b.side > 0 ? Math.PI / 2 : -Math.PI / 2;
      flag.position.set(b.x - b.side * 0.65, b.y + 3.4, b.z);
      pole.castShadow = true; group.add(pole, flag);
    } else {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.6, 8), cinMat);
      stick.position.set(b.x, b.y + 0.8, b.z); stick.castShadow = true; group.add(stick);
    }
  }
  for (const p of layout.props) {
    const col = FROST[p.colorIndex % 6];
    const map = {
      cake: buildHeroCake, stand: buildHeroCake, teapot: buildHeroCake,
      lemonTree: buildLemonTree, cupcake: () => buildCupcake(col), donut: () => buildDonut(col),
      macaron: () => buildMacaronStack(p.colorIndex), umbrella: () => buildUmbrella(col),
      cookieStack: buildCookieStack,
    };
    const mesh = (map[p.kind] || buildLemonTree)();
    mesh.position.set(p.x, p.y, p.z); mesh.rotation.y = p.rotY; mesh.scale.setScalar(p.scale);
    group.add(mesh);
  }
  return group;
}
