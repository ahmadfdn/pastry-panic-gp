// Three.js WebGL renderer, sunlit lighting rig, cloud-painted sky dome and resize handling.

import * as THREE from 'three';

function createSkyTexture(theme) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, theme.skyTop);
  g.addColorStop(0.36, theme.skyHorizon);
  g.addColorStop(0.54, theme.fogColor);
  g.addColorStop(1, theme.fogColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  // Warm sun glow disk.
  const sg = ctx.createRadialGradient(380, 58, 6, 380, 58, 62);
  sg.addColorStop(0, 'rgba(255,252,225,0.95)');
  sg.addColorStop(0.4, 'rgba(255,238,180,0.4)');
  sg.addColorStop(1, 'rgba(255,238,180,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(310, 0, 140, 130);
  // Soft horizon cloud bands.
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  for (let i = 0; i < 11; i++) {
    const x = (i * 53) % 512;
    const y = 74 + (i % 3) * 14;
    ctx.beginPath();
    ctx.ellipse(x, y, 36 + (i % 3) * 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSceneSetup(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, (container.clientWidth || 1280) / (container.clientHeight || 720), 0.5, 560);

  const hemiLight = new THREE.HemisphereLight('#CBEAFF', '#C89B6C', 1.0);
  const sunLight = new THREE.DirectionalLight('#FFF6DC', 2.05);
  sunLight.position.set(78, 125, -45);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 20; sunLight.shadow.camera.far = 340;
  sunLight.shadow.camera.left = sunLight.shadow.camera.bottom = -132;
  sunLight.shadow.camera.right = sunLight.shadow.camera.top = 132;
  sunLight.shadow.bias = -0.0005;
  const fillLight = new THREE.DirectionalLight('#FFE4E6', 0.48);
  fillLight.position.set(-70, 50, 90);
  scene.add(hemiLight, sunLight, fillLight);

  let skyMesh = null;
  function applyTheme(theme) {
    scene.fog = new THREE.Fog(theme.fogColor, theme.fogNear, theme.fogFar);
    hemiLight.color.set(theme.hemiSky);
    hemiLight.groundColor.set(theme.hemiGround);
    sunLight.color.set(theme.sunColor);
    sunLight.intensity = theme.sunIntensity;
    if (skyMesh) {
      scene.remove(skyMesh);
      skyMesh.geometry.dispose();
      skyMesh.material.dispose();
    }
    skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(380, 24, 14),
      new THREE.MeshBasicMaterial({ map: createSkyTexture(theme), side: THREE.BackSide, fog: false }),
    );
    scene.add(skyMesh);
  }

  function resize() {
    const w = container.clientWidth || window.innerWidth || 1280;
    const h = container.clientHeight || window.innerHeight || 720;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  return { renderer, scene, camera, applyTheme, resize };
}
