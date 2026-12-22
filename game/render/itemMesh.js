// Item crate, Syrup Jar puddle and Rolling Croissant 3D mesh synchronization.

import * as THREE from 'three';
import { createGiftBoxTexture } from './textures.js';

export function createItemMeshManager(scene) {
  const boxTex = createGiftBoxTexture();
  const boxGeo = new THREE.BoxGeometry(1.55, 1.55, 1.55);
  const boxMat = new THREE.MeshStandardMaterial({
    map: boxTex,
    emissive: '#F59E0B',
    emissiveIntensity: 0.16,
    roughness: 0.28,
  });
  const ringGeo = new THREE.RingGeometry(0.9, 1.15, 20);
  const ringMat = new THREE.MeshBasicMaterial({ color: '#FDE047', side: THREE.DoubleSide, transparent: true, opacity: 0.65 });

  const boxMeshes = new Map();
  const hazardMeshes = new Map();
  const projMeshes = new Map();

  const syrupMat = new THREE.MeshStandardMaterial({
    color: '#B45309',
    emissive: '#78350F',
    emissiveIntensity: 0.15,
    roughness: 0.12,
    metalness: 0.1,
  });
  const croissantMat = new THREE.MeshStandardMaterial({
    color: '#E59A24',
    emissive: '#92400E',
    emissiveIntensity: 0.18,
    roughness: 0.42,
  });
  const warnMat = new THREE.MeshBasicMaterial({ color: '#EF4444', side: THREE.DoubleSide, transparent: true, opacity: 0.72 });

  function sync(state, timeSec) {
    // Sync item boxes.
    for (const box of state.itemBoxes) {
      let entry = boxMeshes.get(box.id);
      if (!entry) {
        const g = new THREE.Group();
        const cube = new THREE.Mesh(boxGeo, boxMat);
        cube.castShadow = true;
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = -1.1;
        g.add(cube, ring);
        scene.add(g);
        entry = { group: g, cube };
        boxMeshes.set(box.id, entry);
      }
      entry.group.visible = box.active;
      if (box.active) {
        entry.group.position.set(box.x, box.y + Math.sin(box.bobPhase) * 0.28, box.z);
        entry.cube.rotation.y = timeSec * 1.4 + box.id;
        entry.cube.rotation.x = Math.sin(box.bobPhase * 0.7) * 0.16;
      }
    }

    // Sync syrup hazards.
    const aliveH = new Set();
    for (const h of state.hazards) {
      aliveH.add(h.id);
      let mesh = hazardMeshes.get(h.id);
      if (!mesh) {
        mesh = new THREE.Mesh(new THREE.CylinderGeometry(h.radius, h.radius * 1.05, 0.16, 18), syrupMat);
        scene.add(mesh);
        hazardMeshes.set(h.id, mesh);
      }
      mesh.position.set(h.x, h.y + 0.06, h.z);
    }
    for (const [id, mesh] of hazardMeshes) {
      if (!aliveH.has(id)) {
        scene.remove(mesh);
        hazardMeshes.delete(id);
      }
    }

    // Sync rolling croissant projectiles with red warning halo.
    const aliveP = new Set();
    for (const p of state.projectiles) {
      aliveP.add(p.id);
      let group = projMeshes.get(p.id);
      if (!group) {
        group = new THREE.Group();
        const body = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.34, 10, 14, Math.PI * 1.45), croissantMat);
        body.castShadow = true;
        const halo = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.45, 20), warnMat);
        halo.rotation.x = -Math.PI / 2;
        halo.position.y = -0.5;
        group.add(body, halo);
        group.userData.body = body;
        scene.add(group);
        projMeshes.set(p.id, group);
      }
      group.position.set(p.x, p.y, p.z);
      group.rotation.y = p.heading;
      group.userData.body.rotation.x = p.spin;
    }
    for (const [id, group] of projMeshes) {
      if (!aliveP.has(id)) {
        scene.remove(group);
        projMeshes.delete(id);
      }
    }
  }

  function clear() {
    for (const entry of boxMeshes.values()) scene.remove(entry.group);
    for (const mesh of hazardMeshes.values()) scene.remove(mesh);
    for (const group of projMeshes.values()) scene.remove(group);
    boxMeshes.clear();
    hazardMeshes.clear();
    projMeshes.clear();
  }

  return { sync, clear };
}
