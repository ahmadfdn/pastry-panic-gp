// Three.js WebGL renderer, sunlit lighting rig, sky dome and resize handling.

import * as THREE from 'three';

export function createSceneSetup(container) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    58,
    (container.clientWidth || 1280) / (container.clientHeight || 720),
    0.5,
    560,
  );

  const hemiLight = new THREE.HemisphereLight('#DDF2FF', '#D6B089', 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#FFF7E0', 1.85);
  sunLight.position.set(78, 125, -45);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 340;
  const d = 128;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight('#FFE4E6', 0.45);
  fillLight.position.set(-70, 50, 90);
  scene.add(fillLight);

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
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, theme.skyTop);
    g.addColorStop(0.45, theme.skyHorizon);
    g.addColorStop(0.55, theme.fogColor);
    g.addColorStop(1, theme.fogColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 256);
    const skyTex = new THREE.CanvasTexture(c);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(380, 20, 14),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }),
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
