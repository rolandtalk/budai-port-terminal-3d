import * as THREE from 'three';

function addShadow(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function createPalmTree(mats) {
  const tree = new THREE.Group();
  const trunk = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 6.2, 10), mats.trunk));
  trunk.position.y = 3.1;
  tree.add(trunk);

  for (let i = 0; i < 6; i++) {
    const frond = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.8, 5), mats.foliage));
    const angle = (i / 6) * Math.PI * 2;
    frond.position.set(Math.cos(angle) * 1.1, 6.1, Math.sin(angle) * 1.1);
    frond.rotation.z = -Math.cos(angle) * 1.15;
    frond.rotation.x = Math.sin(angle) * 1.15;
    tree.add(frond);
  }
  return tree;
}

function createShrub(mats, radius = 0.7) {
  const shrub = addShadow(new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), mats.foliageDark));
  shrub.scale.y = 0.78;
  shrub.position.y = radius * 0.65;
  return shrub;
}

function createFerryBoat() {
  const boat = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.35 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#1b4f8c', roughness: 0.4 });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#d95d32', roughness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#1e2b3a', roughness: 0.15, metalness: 0.5 });

  // Main hull
  const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(36, 3.2, 9.2), hullMat));
  hull.position.y = 1.1;
  boat.add(hull);

  // Bow taper
  const bow = addShadow(new THREE.Mesh(new THREE.ConeGeometry(4.6, 8, 4), hullMat));
  bow.rotation.y = Math.PI / 4;
  bow.rotation.z = Math.PI / 2;
  bow.scale.set(0.35, 1, 1.4);
  bow.position.set(-22, 1.2, 0);
  boat.add(bow);

  // Blue & orange hull stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(36.2, 0.55, 9.3), stripeMat);
  stripe.position.y = 2.0;
  boat.add(stripe);

  // Passenger cabin
  const cabin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(24, 2.8, 7.6), hullMat));
  cabin.position.set(1, 4.0, 0);
  boat.add(cabin);

  const cabinWin = new THREE.Mesh(new THREE.BoxGeometry(20, 1.0, 7.7), glassMat);
  cabinWin.position.set(1, 4.1, 0);
  boat.add(cabinWin);

  // Bridge
  const bridge = addShadow(new THREE.Mesh(new THREE.BoxGeometry(7, 2.0, 6.4), hullMat));
  bridge.position.set(-8, 6.3, 0);
  boat.add(bridge);

  const funnel = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.2), accentMat));
  funnel.position.set(8, 6.4, 0);
  boat.add(funnel);

  return boat;
}

export function buildEnvironment(mats) {
  const env = new THREE.Group();
  env.name = 'Environment';

  // 1. LAND GROUND PLANE (East of seawall X = -72)
  const land = new THREE.Mesh(new THREE.PlaneGeometry(240, 260), mats.concrete);
  land.rotation.x = -Math.PI / 2;
  land.position.set(48, -0.02, 0);
  land.receiveShadow = true;
  env.add(land);

  // Seawall edge at X = -72
  const seawall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 260), mats.concrete), false, true);
  seawall.position.set(-72, -0.9, 0);
  env.add(seawall);

  // 2. HARBOR WATER (West of seawall X < -72)
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#1b586e',
    roughness: 0.16,
    metalness: 0.35,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(220, 280), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(-182, -0.85, 0);
  water.receiveShadow = true;
  env.add(water);

  // Docked Penghu Ferry beside Pier 1
  const ferry = createFerryBoat();
  ferry.position.set(-104, -0.6, -26.5);
  env.add(ferry);

  // 3. EAST FORECOURT & MONUMENT SIGN
  const eastForecourt = new THREE.Mesh(new THREE.PlaneGeometry(18, 62), mats.darkPaver);
  eastForecourt.rotation.x = -Math.PI / 2;
  eastForecourt.position.set(45, 0.01, 0);
  eastForecourt.receiveShadow = true;
  env.add(eastForecourt);

  // Landscaped beds & spherical trimmed shrubs on East plaza
  [-20, -15, 16, 21].forEach((sz) => {
    const shrub = createShrub(mats, 0.85);
    shrub.position.set(48.5, 0, sz);
    env.add(shrub);
  });

  // Monument Sign at Southeast edge of entrance plaza (X = 49.5, Z = 22)
  const signBase = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 5.2), mats.graniteStep));
  signBase.position.set(49.5, 0.18, 22);
  env.add(signBase);

  const signBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.55, 4.6), mats.signFace));
  signBody.position.set(49.5, 1.12, 22);
  signBody.rotation.y = -0.35;
  env.add(signBody);

  // 4. ZHONGSHAN RD (East: X = 54 to 86) WITH PALM-TREE MEDIAN & BUS SHELTER
  const road = new THREE.Mesh(new THREE.PlaneGeometry(32, 240), mats.asphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(70, 0.01, 0);
  road.receiveShadow = true;
  env.add(road);

  // Grassy central median
  const median = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.18, 220),
    new THREE.MeshStandardMaterial({ color: '#4c7c44', roughness: 0.9 })
  );
  median.position.set(70, 0.09, 0);
  median.receiveShadow = true;
  env.add(median);

  // Palm trees along median
  for (let z = -80; z <= 80; z += 18) {
    const palm = createPalmTree(mats);
    palm.position.set(70, 0.15, z);
    env.add(palm);
  }

  // Yellow hatched no-parking box & crosswalk stripes in front of entrance
  const yellowMat = new THREE.MeshStandardMaterial({ color: '#e5b82e', roughness: 0.7 });
  const whiteStripeMat = new THREE.MeshStandardMaterial({ color: '#eaecef', roughness: 0.7 });
  for (let i = -3; i <= 3; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.55), whiteStripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(57, 0.025, 29 + i * 1.2);
    env.add(stripe);
  }
  const hatchBorder = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 14), yellowMat);
  hatchBorder.rotation.x = -Math.PI / 2;
  hatchBorder.position.set(57, 0.02, 0);
  env.add(hatchBorder);

  // Glass Bus Shelter just north of terminal entrance
  const shelterRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 5.0), mats.charcoalSteel));
  shelterRoof.position.set(52.5, 2.7, -30);
  env.add(shelterRoof);
  const shelterGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 4.6), mats.glass);
  shelterGlass.position.set(51.6, 1.3, -30);
  env.add(shelterGlass);

  // 5. WEST PROMENADE & WATERFRONT ROAD
  const westPromenade = new THREE.Mesh(new THREE.PlaneGeometry(24, 108), mats.lightPaver);
  westPromenade.rotation.x = -Math.PI / 2;
  westPromenade.position.set(-56, 0.01, 2);
  westPromenade.receiveShadow = true;
  env.add(westPromenade);

  // 6. SOUTH PARKING LOTS (Motorcycle & Car bays)
  const southLot = new THREE.Mesh(new THREE.PlaneGeometry(78, 48), mats.asphalt);
  southLot.rotation.x = -Math.PI / 2;
  southLot.position.set(6, 0.01, 64);
  southLot.receiveShadow = true;
  env.add(southLot);

  // Parking bay lines
  for (let px = -24; px <= 36; px += 3.2) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 5.2), whiteStripeMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(px, 0.02, 54);
    env.add(line);
  }

  // 7. NORTH SERVICE BUILDINGS (across ~7m service gap)
  [-18, 16].forEach((bx) => {
    const svcBldg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(28, 4.2, 11), mats.soffit), true, true);
    svcBldg.position.set(bx, 2.1, -41);
    env.add(svcBldg);
  });

  return env;
}
