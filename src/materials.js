import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function createCorrugatedTexture(baseHex, ridgeHex, repeatX = 8, repeatY = 2) {
  const canvas = makeCanvas(256, 64);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 64);

  const stripes = 16;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    const grad = ctx.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
    grad.addColorStop(0, baseHex);
    grad.addColorStop(0.5, ridgeHex);
    grad.addColorStop(1, baseHex);
    ctx.fillStyle = grad;
    ctx.fillRect(i * sw, 0, sw, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSolarPanelTexture() {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#151e2b';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle photovoltaic cell grid
  ctx.strokeStyle = '#2d3b4e';
  ctx.lineWidth = 2;
  const cols = 4;
  const rows = 8;
  for (let c = 0; c <= cols; c++) {
    ctx.beginPath();
    ctx.moveTo((c * 256) / cols, 0);
    ctx.lineTo((c * 256) / cols, 256);
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, (r * 256) / rows);
    ctx.lineTo(256, (r * 256) / rows);
    ctx.stroke();
  }

  // Outer silver aluminum frame
  ctx.strokeStyle = '#8b95a3';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 250);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPaverTexture(baseHex, lineHex, repeatX = 12, repeatY = 12) {
  const canvas = makeCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 2;
  for (let y = 0; y < 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
    const offset = (y / 32) % 2 === 0 ? 0 : 16;
    for (let x = offset; x < 128; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMonumentSignTexture() {
  const canvas = makeCanvas(512, 160);
  const ctx = canvas.getContext('2d');

  // Navy blue background with orange accent stripe
  ctx.fillStyle = '#182b49';
  ctx.fillRect(0, 0, 512, 160);
  ctx.fillStyle = '#c8552d';
  ctx.fillRect(0, 124, 512, 36);

  // Stylized wave/fish crest on left
  ctx.fillStyle = '#f28b50';
  ctx.beginPath();
  ctx.arc(54, 64, 24, Math.PI * 0.2, Math.PI * 1.6);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // Chinese & English text
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "PingFang TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('布袋港旅客服務中心', 100, 66);

  ctx.fillStyle = '#dce6f2';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('BUDAI PORT PASSENGER TERMINAL', 102, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMaterials() {
  const terracottaTex = createCorrugatedTexture('#b84a27', '#d1623b', 10, 1);
  const ribbedGrayTex = createCorrugatedTexture('#c2c7cd', '#d5d9de', 16, 1);
  const solarTex = createSolarPanelTexture();
  const darkPaverTex = createPaverTexture('#3b3e42', '#2b2d30', 16, 20);
  const lightPaverTex = createPaverTexture('#b4b8bc', '#989da3', 18, 36);

  return {
    terracotta: new THREE.MeshStandardMaterial({
      map: terracottaTex,
      roughness: 0.58,
      metalness: 0.22,
    }),
    terracottaFlat: new THREE.MeshStandardMaterial({
      color: '#b84a27',
      roughness: 0.58,
      metalness: 0.2,
    }),
    ribbedGray: new THREE.MeshStandardMaterial({
      map: ribbedGrayTex,
      roughness: 0.48,
      metalness: 0.3,
    }),
    matteGray: new THREE.MeshStandardMaterial({
      color: '#cfd3d7',
      roughness: 0.65,
      metalness: 0.1,
    }),
    silverFascia: new THREE.MeshStandardMaterial({
      color: '#9aa0a6',
      roughness: 0.42,
      metalness: 0.45,
    }),
    charcoalSteel: new THREE.MeshStandardMaterial({
      color: '#2b3036',
      roughness: 0.45,
      metalness: 0.55,
    }),
    soffit: new THREE.MeshStandardMaterial({
      color: '#ddd8ce',
      roughness: 0.7,
      metalness: 0.05,
    }),
    downlight: new THREE.MeshStandardMaterial({
      color: '#fff6e0',
      emissive: '#ffcf75',
      emissiveIntensity: 0.35,
      roughness: 0.2,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#88b4cc',
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.1,
      reflectivity: 0.85,
      side: THREE.DoubleSide,
    }),
    solar: new THREE.MeshStandardMaterial({
      map: solarTex,
      roughness: 0.25,
      metalness: 0.5,
    }),
    roofBase: new THREE.MeshStandardMaterial({
      color: '#9298a0',
      roughness: 0.8,
      metalness: 0.1,
    }),
    interiorFloor: new THREE.MeshStandardMaterial({
      color: '#e5dfd3',
      roughness: 0.5,
    }),
    whiteColumn: new THREE.MeshStandardMaterial({
      color: '#eef0f2',
      roughness: 0.4,
      metalness: 0.1,
    }),
    graniteStep: new THREE.MeshStandardMaterial({
      color: '#34383d',
      roughness: 0.6,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: '#b8bcc0',
      roughness: 0.85,
    }),
    darkPaver: new THREE.MeshStandardMaterial({
      map: darkPaverTex,
      roughness: 0.85,
    }),
    lightPaver: new THREE.MeshStandardMaterial({
      map: lightPaverTex,
      roughness: 0.82,
    }),
    asphalt: new THREE.MeshStandardMaterial({
      color: '#2d3136',
      roughness: 0.9,
    }),
    foliage: new THREE.MeshStandardMaterial({
      color: '#3f7a47',
      roughness: 0.82,
    }),
    foliageDark: new THREE.MeshStandardMaterial({
      color: '#2e5d35',
      roughness: 0.85,
    }),
    trunk: new THREE.MeshStandardMaterial({
      color: '#6b5344',
      roughness: 0.9,
    }),
    signFace: new THREE.MeshStandardMaterial({
      map: createMonumentSignTexture(),
      roughness: 0.35,
    }),
  };
}
