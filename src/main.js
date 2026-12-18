import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createMaterials } from './materials.js';
import { buildTerminal } from './building.js';
import { buildEnvironment } from './environment.js';
import { buildFestival } from './festival.js';
import { FireworksSystem } from './fireworks.js';

const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0c1524');
scene.fog = new THREE.FogExp2('#0c1524', 0.0018);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 900);
camera.position.set(74, 34, 118);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minDistance = 15;
controls.maxDistance = 320;
controls.target.set(-14, 4, 24);

// Festival Night Lighting
const hemiLight = new THREE.HemisphereLight('#5c7fb8', '#222831', 0.48);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#6d8fc7', 0.65);
sunLight.position.set(-70, 42, 55);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 340;
const d = 150;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const canopyLight = new THREE.PointLight('#ffd28a', 4.0, 38);
canopyLight.position.set(41, 4.5, 0);
scene.add(canopyLight);

// Build Materials, Terminal, Environment, Festival & Fireworks
const mats = createMaterials();
mats.downlight.emissiveIntensity = 2.4;

const festival = buildFestival(mats);
scene.add(buildTerminal(mats));
scene.add(buildEnvironment(mats));
scene.add(festival);

const fireworks = new FireworksSystem(scene);

// Stage tap interaction: show poster on LED screen & play sound clip
const { stageGroup, ledScreen, defaultScreenTex } = festival.userData;
const texLoader = new THREE.TextureLoader();
const posterTex = texLoader.load('/stage-poster.jpg');
posterTex.colorSpace = THREE.SRGBColorSpace;

const stageAudio = new Audio('/stage-audio.mp3');
stageAudio.preload = 'auto';
let stageActive = false;

function setStageScreen(showPoster) {
  stageActive = showPoster;
  const mat = ledScreen.material;
  if (showPoster) {
    mat.map = posterTex;
    mat.emissiveMap = posterTex;
    mat.emissive.set('#ffffff');
    mat.emissiveIntensity = 0.85;
  } else {
    mat.map = defaultScreenTex;
    mat.emissiveMap = defaultScreenTex;
    mat.emissive.set('#2da8ff');
    mat.emissiveIntensity = 1.25;
  }
  mat.needsUpdate = true;
}

stageAudio.addEventListener('ended', () => {
  setStageScreen(false);
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downX = 0;
let downY = 0;

function hitStage(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObject(stageGroup, true).length > 0;
}

canvas.addEventListener('pointerdown', (e) => {
  downX = e.clientX;
  downY = e.clientY;
});

canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') {
    canvas.style.cursor = hitStage(e.clientX, e.clientY) ? 'pointer' : 'grab';
  }
});

canvas.addEventListener('pointerup', (e) => {
  const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
  if (moved > 8) return; // ignore orbit drags

  if (hitStage(e.clientX, e.clientY)) {
    if (!stageActive) {
      setStageScreen(true);
      stageAudio.currentTime = 0;
      stageAudio.play().catch(() => {});
    } else {
      stageAudio.pause();
      stageAudio.currentTime = 0;
      setStageScreen(false);
    }
  }
});

// Remarks toggle button
const infoPanel = document.querySelector('.info-panel');
const toggleBtn = document.getElementById('toggle-info');
toggleBtn.addEventListener('click', () => {
  const collapsed = infoPanel.classList.toggle('collapsed');
  toggleBtn.setAttribute('aria-expanded', String(!collapsed));
});

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  fireworks.update(dt);
  controls.update();
  renderer.render(scene, camera);
}

animate();
