// Sculpted 3D Item Boxes, glossy Syrup Jar puddles and layered Rolling Croissant projectiles.

import * as THREE from 'three';
import { createGiftBoxTexture } from './textures.js';

export function createItemMeshManager(scene) {
  const boxTex = createGiftBoxTexture();
  const boxGeo = new THREE.BoxGeometry(1.58, 1.58, 1.58);
  const boxMat = new THREE.MeshStandardMaterial({ map: boxTex, emissive: '#F59E0B', emissiveIntensity: 0.22, roughness: 0.24 });
  const frameGeo = new THREE.OctahedronGeometry(1.38, 0);
  const frameMat = new THREE.MeshBasicMaterial({ color: '#FFFBEB', wireframe: true, transparent: true, opacity: 0.45 });
  const ringGeo = new THREE.RingGeometry(0.92, 1.22, 20);
  const ringMat = new THREE.MeshBasicMaterial({ color: '#FDE047', side: THREE.DoubleSide, transparent: true, opacity: 0.72 });

  const boxMeshes = new Map(), hazardMeshes = new Map(), projMeshes = new Map();
  const syrupMat = new THREE.MeshStandardMaterial({ color: '#B45309', emissive: '#78350F', emissiveIntensity: 0.18, roughness: 0.1, metalness: 0.12 });
  const syrupRim = new THREE.MeshBasicMaterial({ color: '#FCD34D', transparent: true, opacity: 0.8 });
  const croisMat = new THREE.MeshStandardMaterial({ color: '#E59A24', emissive: '#92400E', emissiveIntensity: 0.2, roughness: 0.36 });
  const croisBand = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.5 });
  const warnMat = new THREE.MeshBasicMaterial({ color: '#EF4444', side: THREE.DoubleSide, transparent: true, opacity: 0.78 });

  function sync(state, timeSec) {
    for (const box of state.itemBoxes) {
      let entry = boxMeshes.get(box.id);
      if (!entry) {
        const g = new THREE.Group();
        const cube = new THREE.Mesh(boxGeo, boxMat); cube.castShadow = true;
        const cage = new THREE.Mesh(frameGeo, frameMat);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2; ring.position.y = -1.1;
        g.add(cube, cage, ring); scene.add(g);
        entry = { group: g, cube, cage }; boxMeshes.set(box.id, entry);
      }
      entry.group.visible = box.active;
      if (box.active) {
        entry.group.position.set(box.x, box.y + Math.sin(box.bobPhase) * 0.28, box.z);
        entry.cube.rotation.y = timeSec * 1.5 + box.id;
        entry.cage.rotation.y = -timeSec * 1.1;
        entry.cube.rotation.x = Math.sin(box.bobPhase * 0.7) * 0.16;
      }
    }

    const aliveH = new Set();
    for (const h of state.hazards) {
      aliveH.add(h.id);
      let g = hazardMeshes.get(h.id);
      if (!g) {
        g = new THREE.Group();
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(h.radius, h.radius * 1.08, 0.16, 18), syrupMat);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(h.radius * 0.96, 0.1, 6, 18), syrupRim);
        rim.rotation.x = Math.PI / 2; rim.position.y = 0.08;
        g.add(disc, rim); scene.add(g); hazardMeshes.set(h.id, g);
      }
      g.position.set(h.x, h.y + 0.06, h.z);
    }
    for (const [id, g] of hazardMeshes) if (!aliveH.has(id)) { scene.remove(g); hazardMeshes.delete(id); }

    const aliveP = new Set();
    for (const p of state.projectiles) {
      aliveP.add(p.id);
      let group = projMeshes.get(p.id);
      if (!group) {
        group = new THREE.Group();
        const spinner = new THREE.Group();
        const main = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.4, 10, 16, Math.PI * 1.4), croisMat);
        const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.43, 8, 12, Math.PI * 0.55), croisBand);
        ridge.rotation.z = 0.45;
        main.castShadow = true;
        spinner.add(main, ridge);
        const halo = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.58, 20), warnMat);
        halo.rotation.x = -Math.PI / 2; halo.position.y = -0.5;
        group.add(spinner, halo); group.userData.body = spinner;
        scene.add(group); projMeshes.set(p.id, group);
      }
      group.position.set(p.x, p.y, p.z);
      group.rotation.y = p.heading;
      group.userData.body.rotation.x = p.spin;
    }
    for (const [id, g] of projMeshes) if (!aliveP.has(id)) { scene.remove(g); projMeshes.delete(id); }
  }

  function clear() {
    for (const e of boxMeshes.values()) scene.remove(e.group);
    for (const m of hazardMeshes.values()) scene.remove(m);
    for (const g of projMeshes.values()) scene.remove(g);
    boxMeshes.clear(); hazardMeshes.clear(); projMeshes.clear();
  }
  return { sync, clear };
}
