import * as THREE from 'three';

function addShadow(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function createStageScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#0a4a8f');
  grad.addColorStop(0.5, '#17a2e8');
  grad.addColorStop(1, '#1f4ed8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Decorative wave & burst circles
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.arc(390, 95, 70, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px "PingFang TC", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('布袋音樂節', 256, 120);

  ctx.fillStyle = '#d9f4ff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('2026 BUDAI MUSIC & FIREWORKS FESTIVAL', 256, 165);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMarketTent(whiteMat, steelMat, warmMat) {
  const tent = new THREE.Group();
  const legGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.3, 6);
  [
    [-1.4, -1.4],
    [1.4, -1.4],
    [-1.4, 1.4],
    [1.4, 1.4],
  ].forEach(([lx, lz]) => {
    const leg = addShadow(new THREE.Mesh(legGeo, steelMat));
    leg.position.set(lx, 1.15, lz);
    tent.add(leg);
  });

  const roof = addShadow(new THREE.Mesh(new THREE.ConeGeometry(2.25, 1.05, 4), whiteMat));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.8;
  tent.add(roof);

  // Warm glowing stall table / light underneath
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 0.7), warmMat);
  counter.position.set(0, 0.4, 0.8);
  tent.add(counter);

  return tent;
}

function createFoodTruck(colorHex, mats) {
  const truck = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: '#fff3d6',
    emissive: '#ffcf7a',
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });

  // Main cargo box
  const box = addShadow(new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 2.1), bodyMat));
  box.position.set(-0.6, 1.55, 0);
  truck.add(box);

  // Cab
  const cab = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.85, 2.0), bodyMat));
  cab.position.set(2.35, 1.25, 0);
  truck.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 1.8), mats.glass);
  windshield.position.set(3.2, 1.65, 0);
  truck.add(windshield);

  // Open serving window + glowing interior
  const windowGlow = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.05, 0.15), glowMat);
  windowGlow.position.set(-0.6, 1.75, 1.05);
  truck.add(windowGlow);

  const awning = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 1.0), bodyMat));
  awning.position.set(-0.6, 2.4, 1.45);
  awning.rotation.x = 0.25;
  truck.add(awning);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.28, 12);
  wheelGeo.rotateX(Math.PI / 2);
  [-1.6, 2.1].forEach((wx) => {
    [-1.02, 1.02].forEach((wz) => {
      const w = addShadow(new THREE.Mesh(wheelGeo, mats.charcoalSteel));
      w.position.set(wx, 0.4, wz);
      truck.add(w);
    });
  });

  return truck;
}

export function buildFestival(mats) {
  const fest = new THREE.Group();
  fest.name = 'BudaiFireworksFestival';

  const whiteTentMat = new THREE.MeshStandardMaterial({
    color: '#f2f4f7',
    emissive: '#ffdfaa',
    emissiveIntensity: 0.18,
    roughness: 0.65,
  });
  const warmStallMat = new THREE.MeshStandardMaterial({
    color: '#ffe5b4',
    emissive: '#ffb84d',
    emissiveIntensity: 0.75,
    roughness: 0.5,
  });

  // 1. MAIN CONCERT STAGE (SW lot: X = -44, Z = 54, facing East-Southeast)
  const stageGroup = new THREE.Group();
  stageGroup.position.set(-44, 0, 54);
  stageGroup.rotation.y = -0.22;

  const stageDeck = addShadow(new THREE.Mesh(new THREE.BoxGeometry(12, 1.3, 22), mats.charcoalSteel));
  stageDeck.position.y = 0.65;
  stageGroup.add(stageDeck);

  // Truss towers & black speaker wings
  const wingGeo = new THREE.BoxGeometry(2.5, 10.5, 4.2);
  [-11.5, 11.5].forEach((wz) => {
    const wing = addShadow(new THREE.Mesh(wingGeo, mats.charcoalSteel));
    wing.position.set(2.5, 5.25, wz);
    stageGroup.add(wing);
  });

  // Gabled stage roof
  const stageRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.6, 20), mats.whiteColumn));
  stageRoof.position.set(0.5, 11.2, 0);
  stageGroup.add(stageRoof);

  // Glowing LED backdrop screen
  const defaultScreenTex = createStageScreenTexture();
  const screenMat = new THREE.MeshStandardMaterial({
    map: defaultScreenTex,
    emissive: '#2da8ff',
    emissiveMap: defaultScreenTex,
    emissiveIntensity: 1.25,
    roughness: 0.25,
  });
  const ledScreen = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 15.5), screenMat);
  ledScreen.position.set(-2.5, 5.8, 0);
  stageGroup.add(ledScreen);

  // Stage spotlight onto crowd
  const stageLight = new THREE.PointLight('#4cc3ff', 3.5, 60, 1.5);
  stageLight.position.set(6, 7.5, 0);
  stageGroup.add(stageLight);

  // Backstage white tent
  const backstageTent = createMarketTent(whiteTentMat, mats.charcoalSteel, warmStallMat);
  backstageTent.scale.set(2.0, 1.3, 2.0);
  backstageTent.position.set(-2, 0, 16);
  stageGroup.add(backstageTent);

  fest.add(stageGroup);

  // FOH sound/lighting tower in crowd
  const foh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.5, 4.2), mats.charcoalSteel));
  foh.position.set(-14, 2.75, 48);
  fest.add(foh);

  // Festival crowd (InstancedMesh for 360 people + glowing phone lights)
  const crowdCount = 360;
  const personGeo = new THREE.CylinderGeometry(0.22, 0.28, 1.65, 6);
  const personMat = new THREE.MeshStandardMaterial({ color: '#1f2630', roughness: 0.85 });
  const crowd = new THREE.InstancedMesh(personGeo, personMat, crowdCount);
  const dummy = new THREE.Object3D();

  const phoneGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const phoneMat = new THREE.MeshBasicMaterial({ color: '#fff5d6' });
  const phones = new THREE.InstancedMesh(phoneGeo, phoneMat, 90);

  for (let i = 0; i < crowdCount; i++) {
    const cx = -34 + Math.random() * 34;
    const cz = 38 + Math.random() * 24;
    dummy.position.set(cx, 0.82, cz);
    dummy.rotation.y = Math.random() * Math.PI;
    dummy.scale.setScalar(0.88 + Math.random() * 0.22);
    dummy.updateMatrix();
    crowd.setMatrixAt(i, dummy.matrix);

    if (i < 90) {
      dummy.position.set(cx, 1.85 + Math.random() * 0.2, cz);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      phones.setMatrixAt(i, dummy.matrix);
    }
  }
  fest.add(crowd);
  fest.add(phones);

  // 2. ROWS OF WHITE CANOPY MARKET STALLS (South plaza & terminal edge)
  // Row 1 along south edge of terminal (Z = 30.5)
  for (let x = -6; x <= 32; x += 3.8) {
    const tent = createMarketTent(whiteTentMat, mats.charcoalSteel, warmStallMat);
    tent.position.set(x, 0, 30.5);
    fest.add(tent);
  }
  // Rows 2 & 3 in main market plaza (Z = 40 & 48)
  [40, 48.5].forEach((rz) => {
    for (let x = -4; x <= 26; x += 3.6) {
      const tent = createMarketTent(whiteTentMat, mats.charcoalSteel, warmStallMat);
      tent.position.set(x, 0, rz);
      fest.add(tent);
    }
  });

  // Warm plaza point lights over market stalls
  [0, 18].forEach((lx) => {
    const marketLight = new THREE.PointLight('#ffbf69', 2.4, 38, 1.5);
    marketLight.position.set(lx, 5.5, 44);
    fest.add(marketLight);
  });

  // 3. COLORFUL FOOD TRUCKS (胖卡) ROW (Z = 65, X = -28 to +20)
  const truckSpecs = [
    { x: -26, color: '#a88463' },
    { x: -18, color: '#f0f2f5' },
    { x: -10, color: '#e84a7f' },
    { x: -2, color: '#24272c' },
    { x: 6, color: '#4ea8de' },
    { x: 14, color: '#f26a8d' },
    { x: 22, color: '#f5f7fa' },
  ];
  truckSpecs.forEach((spec) => {
    const truck = createFoodTruck(spec.color, mats);
    truck.position.set(spec.x, 0, 64);
    truck.rotation.y = -0.38;
    fest.add(truck);
  });

  // Feather flags beside food trucks
  const flagColors = ['#e63946', '#ffbe0b', '#3a86ff', '#fb5607'];
  flagColors.forEach((fc, idx) => {
    const fx = -22 + idx * 12;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 6), mats.charcoalSteel);
    pole.position.set(fx, 1.8, 60.5);
    fest.add(pole);

    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 2.2, 0.65),
      new THREE.MeshStandardMaterial({ color: fc, emissive: fc, emissiveIntensity: 0.25 })
    );
    banner.position.set(fx, 2.4, 60.8);
    fest.add(banner);
  });

  // 4. GIANT COLORFUL INFLATABLE KIDS' PLAY ZONE (SE Parking Lot: X = 18, Z = 86)
  const infGroup = new THREE.Group();
  infGroup.position.set(18, 0, 86);
  const infMat = addShadow(
    new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.8, 15),
      new THREE.MeshStandardMaterial({ color: '#ff85a1', roughness: 0.5 })
    )
  );
  infMat.position.y = 0.4;
  infGroup.add(infMat);

  const infColors = ['#ffbe0b', '#00bbf9', '#9b5de5', '#f15bb5', '#fb5607', '#00f5d4'];
  for (let i = 0; i < 6; i++) {
    const dome = addShadow(
      new THREE.Mesh(
        new THREE.SphereGeometry(2.3, 14, 10),
        new THREE.MeshStandardMaterial({ color: infColors[i], roughness: 0.45 })
      )
    );
    dome.position.set(-7 + (i % 3) * 7, 2.1, i < 3 ? -3.5 : 3.5);
    infGroup.add(dome);
  }
  const infTent = createMarketTent(whiteTentMat, mats.charcoalSteel, warmStallMat);
  infTent.scale.set(1.5, 1.1, 1.5);
  infTent.position.set(-14, 0, -4);
  infGroup.add(infTent);
  fest.add(infGroup);

  // 5. TWO TALL CONCRETE SILOS (North skyline landmark) & OUTER BREAKWATER ISLAND
  const siloGeo = new THREE.CylinderGeometry(5.8, 5.8, 25, 24);
  [-36, -21].forEach((sx) => {
    const silo = addShadow(new THREE.Mesh(siloGeo, mats.concrete));
    silo.position.set(sx, 12.5, -72);
    fest.add(silo);
  });

  // Outer harbor breakwater island (where fireworks launch at X = -210)
  const breakwater = addShadow(
    new THREE.Mesh(
      new THREE.BoxGeometry(28, 2.2, 165),
      new THREE.MeshStandardMaterial({ color: '#3b4248', roughness: 0.9 })
    )
  );
  breakwater.position.set(-210, 0.2, 0);
  fest.add(breakwater);

  fest.userData.stageGroup = stageGroup;
  fest.userData.ledScreen = ledScreen;
  fest.userData.defaultScreenTex = defaultScreenTex;

  return fest;
}
