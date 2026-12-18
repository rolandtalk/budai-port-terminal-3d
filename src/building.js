import * as THREE from 'three';

function addShadow(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

export function buildTerminal(mats) {
  const group = new THREE.Group();
  group.name = 'BudaiPortTerminal';

  // 1. MAIN TERMINAL FLOOR & INTERIOR HALL (visible through glass)
  // Footprint: X from -36 to +36, Z from -27 to +27, with western prow at X = -42, Z = 0
  const floorShape = new THREE.Shape();
  floorShape.moveTo(36, -27);
  floorShape.lineTo(-36, -27);
  floorShape.lineTo(-42, 0);
  floorShape.lineTo(-36, 27);
  floorShape.lineTo(36, 27);
  floorShape.closePath();

  const floorGeo = new THREE.ExtrudeGeometry(floorShape, { depth: 0.35, bevelEnabled: false });
  floorGeo.rotateX(Math.PI / 2);
  const floorMesh = addShadow(new THREE.Mesh(floorGeo, mats.interiorFloor), false, true);
  floorMesh.position.y = 0.35;
  group.add(floorMesh);

  // Interior white cylindrical columns
  const colGeo = new THREE.CylinderGeometry(0.32, 0.32, 5.4, 16);
  for (let x = -24; x <= 24; x += 16) {
    for (let z = -16; z <= 16; z += 16) {
      const col = addShadow(new THREE.Mesh(colGeo, mats.whiteColumn));
      col.position.set(x, 3.0, z);
      group.add(col);
    }
  }

  // Interior ticket counter island & glowing LED display wall
  const counterBase = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 18), mats.matteGray));
  counterBase.position.set(12, 0.9, 0);
  group.add(counterBase);

  const counterTop = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 18.4), mats.terracottaFlat));
  counterTop.position.set(12, 1.5, 0);
  group.add(counterTop);

  const ledWallMat = new THREE.MeshStandardMaterial({
    color: '#1b385c',
    emissive: '#3a7bc8',
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const ledWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 10), ledWallMat);
  ledWall.position.set(10.5, 3.2, 0);
  group.add(ledWall);

  // 2. MAIN ROOF & 5-BANK SOLAR PV ARRAY
  const roofShape = new THREE.Shape();
  roofShape.moveTo(36.2, -27.2);
  roofShape.lineTo(-36.2, -27.2);
  roofShape.lineTo(-42.4, 0);
  roofShape.lineTo(-36.2, 27.2);
  roofShape.lineTo(36.2, 27.2);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 0.45, bevelEnabled: false });
  roofGeo.rotateX(Math.PI / 2);
  const roofBase = addShadow(new THREE.Mesh(roofGeo, mats.roofBase), true, true);
  roofBase.position.y = 5.95;
  group.add(roofBase);

  // 5 North-South banks of solar PV panels separated by maintenance walkways
  const bankXs = [-29, -15, -1, 13, 27];
  bankXs.forEach((bx, idx) => {
    const bankWidth = 11.2;
    const bankLen = idx === 0 ? 44 : 50;
    const panelBank = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(bankWidth, 0.18, bankLen), mats.solar),
      true,
      true
    );
    panelBank.position.set(bx, 6.18, 0);
    panelBank.rotation.z = -0.04; // slight east/south tilt
    group.add(panelBank);
  });

  // 3. EAST FACADE — CENTRAL RECESSED GLASS LOBBY & CANOPY
  // 10-bay glass curtain wall at X = 36, Z = -10.5 to +10.5
  const lobbyGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 21), mats.glass);
  lobbyGlass.position.set(36, 2.55, 0);
  group.add(lobbyGlass);

  // Dark charcoal vertical mullions (11 posts for 10 bays)
  for (let i = 0; i <= 10; i++) {
    const mz = -10.5 + i * 2.1;
    const mullion = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.6, 0.14), mats.charcoalSteel));
    mullion.position.set(36, 2.65, mz);
    group.add(mullion);
  }

  // Horizontal transom & ribbed spandrel band above lobby glass
  const transom = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, 21.2), mats.ribbedGray));
  transom.position.set(36, 5.3, 0);
  group.add(transom);

  // Automatic sliding double glass doors (center bays)
  const doorFrame = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.34, 2.7, 4.2), mats.charcoalSteel));
  doorFrame.position.set(36.05, 1.7, 0);
  group.add(doorFrame);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.5, 3.8), mats.glass);
  doorGlass.position.set(36.05, 1.65, 0);
  group.add(doorGlass);

  // Central Projecting East Canopy (X = 36 to 46, Z = -10.8 to +10.8)
  const canopyGroup = new THREE.Group();
  const canopySoffit = addShadow(new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.35, 21.6), mats.soffit));
  canopySoffit.position.set(41.1, 5.35, 0);
  canopyGroup.add(canopySoffit);

  // Tapered / flared rust-orange corrugated fascia around canopy
  const canopyFasciaFront = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.25, 22.2), mats.terracotta));
  canopyFasciaFront.position.set(46.2, 5.85, 0);
  canopyFasciaFront.rotation.z = -0.14;
  canopyGroup.add(canopyFasciaFront);

  const canopyRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.35, 22.0), mats.terracottaFlat));
  canopyRoof.position.set(41.1, 6.25, 0);
  canopyGroup.add(canopyRoof);

  // Side fascias of canopy
  [-10.8, 10.8].forEach((cz) => {
    const sideFascia = addShadow(new THREE.Mesh(new THREE.BoxGeometry(10.4, 1.05, 0.35), mats.terracotta));
    sideFascia.position.set(41.1, 5.8, cz);
    canopyGroup.add(sideFascia);
  });

  // Recessed circular LED downlights under canopy soffit (3 x 7 grid)
  const dlGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.05, 12);
  const downlightMat = mats.downlight;
  for (let ix = 0; ix < 3; ix++) {
    for (let iz = 0; iz < 7; iz++) {
      const dl = new THREE.Mesh(dlGeo, downlightMat);
      dl.position.set(38.0 + ix * 3.1, 5.16, -9.0 + iz * 3.0);
      canopyGroup.add(dl);
    }
  }

  // 2 large dark charcoal cylindrical steel columns supporting outer canopy edge
  const canopyColGeo = new THREE.CylinderGeometry(0.42, 0.42, 5.2, 20);
  const collarGeo = new THREE.CylinderGeometry(0.5, 0.52, 0.35, 20);
  [-7.4, 7.4].forEach((cz) => {
    const col = addShadow(new THREE.Mesh(canopyColGeo, mats.charcoalSteel));
    col.position.set(44.6, 2.7, cz);
    canopyGroup.add(col);

    const collar = addShadow(new THREE.Mesh(collarGeo, mats.silverFascia));
    collar.position.set(44.6, 0.25, cz);
    canopyGroup.add(collar);
  });
  group.add(canopyGroup);

  // 3-step dark charcoal granite entrance landing + accessible curved concrete ramp
  for (let s = 0; s < 3; s++) {
    const step = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(4.2 - s * 0.7, 0.14, 22 - s * 0.4), mats.graniteStep),
      true,
      true
    );
    step.position.set(37.6 - s * 0.35, 0.07 + s * 0.14, 0);
    group.add(step);
  }

  // South accessible concrete ramp with metal handrails
  const rampGeo = new THREE.BoxGeometry(2.4, 0.32, 9.0);
  const ramp = addShadow(new THREE.Mesh(rampGeo, mats.concrete), true, true);
  ramp.position.set(38.8, 0.18, 14.5);
  ramp.rotation.x = 0.045;
  group.add(ramp);

  const railGeo = new THREE.BoxGeometry(0.06, 0.9, 8.8);
  const rail = addShadow(new THREE.Mesh(railGeo, mats.silverFascia));
  rail.position.set(39.9, 0.65, 14.5);
  group.add(rail);

  // 4. EAST SOUTH WING (Z = +10.5 to +27): Outward-canting terracotta wall + recessed windows
  const southWingBack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.8, 16.5), mats.ribbedGray));
  southWingBack.position.set(35.8, 3.1, 18.75);
  group.add(southWingBack);

  // Outward-canting (~16 deg) rust-orange corrugated fascia/cladding
  const cantedWall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.2, 17.0), mats.terracotta));
  cantedWall.position.set(37.2, 3.25, 19.0);
  cantedWall.rotation.z = -0.26; // canted outward at top
  group.add(cantedWall);

  // Deeply recessed dark-framed window cutouts on South Wing
  const swWin1 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 3.6), mats.charcoalSteel));
  swWin1.position.set(37.1, 2.6, 14.6);
  group.add(swWin1);
  const swGlass1 = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.9, 3.2), mats.glass);
  swGlass1.position.set(37.1, 2.6, 14.6);
  group.add(swGlass1);

  const swWin2 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.4, 4.2), mats.charcoalSteel));
  swWin2.position.set(37.2, 2.7, 22.0);
  group.add(swWin2);
  const swGlass2 = new THREE.Mesh(new THREE.BoxGeometry(0.74, 2.1, 3.8), mats.glass);
  swGlass2.position.set(37.2, 2.7, 22.0);
  group.add(swGlass2);

  // Dark-gray utility/meter cabinet near south corner of main lobby
  const meterCab = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.8, 1.3), mats.charcoalSteel));
  meterCab.position.set(36.3, 1.1, 11.4);
  group.add(meterCab);

  // 5. EAST NORTH WING (Z = -10.5 to -27): Sloped terracotta roof + ribbed gray wall + living wall
  const northWingWall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.6, 16.5), mats.ribbedGray));
  northWingWall.position.set(36.0, 2.5, -18.75);
  group.add(northWingWall);

  // Storefront glazing toward lobby
  const nwGlass = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 6.2), mats.glass);
  nwGlass.position.set(36.05, 2.0, -14.0);
  group.add(nwGlass);

  // Sweeping sloped terracotta roof/fascia descending toward north end
  const slopedFascia = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 17.4), mats.terracotta));
  slopedFascia.position.set(36.9, 5.2, -19.0);
  slopedFascia.rotation.x = 0.13; // slopes down toward -Z (north)
  group.add(slopedFascia);

  // Diagonal gray steel structural struts
  const strutGeo = new THREE.CylinderGeometry(0.12, 0.12, 5.0, 10);
  [-12.5, -17.5, -22.5].forEach((sz) => {
    const strut = addShadow(new THREE.Mesh(strutGeo, mats.silverFascia));
    strut.position.set(37.1, 2.6, sz);
    strut.rotation.z = 0.28;
    group.add(strut);
  });

  // Dark charcoal modular grid living-wall trellis with patchy greenery
  const trellisFrame = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 4.8), mats.charcoalSteel));
  trellisFrame.position.set(36.6, 2.0, -23.6);
  group.add(trellisFrame);

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      if ((r + c) % 2 === 0 || c === 1) {
        const patch = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.75, 0.9), mats.foliage));
        patch.position.set(36.65, 1.0 + r * 0.95, -25.2 + c * 1.1);
        group.add(patch);
      }
    }
  }

  // 6. SOUTH & NORTH SIDE WALLS
  // South wall (Z = +27)
  const southWall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(72, 5.6, 0.45), mats.matteGray));
  southWall.position.set(0, 3.0, 27);
  group.add(southWall);

  // Terracotta fascia wrapping back along south wall near SE corner
  const southWrapFascia = addShadow(new THREE.Mesh(new THREE.BoxGeometry(18, 1.2, 0.65), mats.terracotta));
  southWrapFascia.position.set(28, 5.6, 27.15);
  group.add(southWrapFascia);

  // Southwest terracotta accent bay with glazed doors
  const swAccent = addShadow(new THREE.Mesh(new THREE.BoxGeometry(11, 4.4, 0.55), mats.terracottaFlat));
  swAccent.position.set(-28, 2.5, 27.1);
  group.add(swAccent);
  const swDoor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.6, 0.6), mats.glass);
  swDoor.position.set(-28, 1.6, 27.12);
  group.add(swDoor);

  // North wall (Z = -27)
  const northWall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(72, 4.8, 0.45), mats.ribbedGray));
  northWall.position.set(0, 2.6, -27);
  group.add(northWall);

  // 7. WEST HARBOR-FACING FACADE (Prow at X = -42, Z = 0; corners at X = -36, Z = ±27)
  const westHalfLen = Math.hypot(6, 27);
  const westAngle = Math.atan2(6, 27);

  // North-West angled wall
  const nwWall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.4, westHalfLen), mats.matteGray));
  nwWall.position.set(-39, 2.9, -13.5);
  nwWall.rotation.y = westAngle;
  group.add(nwWall);

  // South-West angled wall
  const swWall = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.6, westHalfLen), mats.matteGray));
  swWall.position.set(-39, 3.0, 13.5);
  swWall.rotation.y = -westAngle;
  group.add(swWall);

  // Continuous deep flat overhanging light-gray/silver metal fascia on West side
  const westFasciaNW = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.65, westHalfLen + 1.5), mats.silverFascia));
  westFasciaNW.position.set(-40.4, 5.5, -13.5);
  westFasciaNW.rotation.y = westAngle;
  group.add(westFasciaNW);

  const westFasciaSW = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.85, westHalfLen + 1.5), mats.silverFascia));
  westFasciaSW.position.set(-40.4, 5.75, 13.5);
  westFasciaSW.rotation.y = -westAngle;
  group.add(westFasciaSW);

  // West windows & cylindrical walkway columns
  const wColGeo = new THREE.CylinderGeometry(0.24, 0.24, 5.3, 14);
  for (let i = -3; i <= 3; i++) {
    const cz = i * 7.5;
    const cx = -43.2 + Math.abs(cz) * (6 / 27);
    const wCol = addShadow(new THREE.Mesh(wColGeo, mats.whiteColumn));
    wCol.position.set(cx, 2.65, cz);
    group.add(wCol);
  }

  // West glass doors & windows
  const westWin1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.6, 8.0), mats.glass);
  westWin1.position.set(-39.6, 2.0, 10.5);
  westWin1.rotation.y = -westAngle;
  group.add(westWin1);

  const westWin2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.6, 8.0), mats.glass);
  westWin2.position.set(-39.6, 2.0, -10.5);
  westWin2.rotation.y = westAngle;
  group.add(westWin2);

  // Northwest outdoor terrace with colorful patio umbrellas
  const umbrellaColors = ['#d95d32', '#2b7bbb', '#f0f2f5', '#d95d32'];
  umbrellaColors.forEach((col, i) => {
    const uz = -22 + i * 4.2;
    const ux = -42.5;
    const pole = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), mats.charcoalSteel));
    pole.position.set(ux, 1.2, uz);
    group.add(pole);

    const canopy = addShadow(
      new THREE.Mesh(
        new THREE.ConeGeometry(1.45, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })
      )
    );
    canopy.position.set(ux, 2.45, uz);
    group.add(canopy);

    const table = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 12), mats.whiteColumn));
    table.position.set(ux, 0.75, uz);
    group.add(table);
  });

  // 8. WEST COVERED BREEZEWAY & 87m WATERFRONT BOARDING ARCADE
  // Linking breezeway (X = -42 to -51, Z = -7 to +7)
  const breezewayRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(10, 0.45, 14), mats.silverFascia));
  breezewayRoof.position.set(-46.5, 4.7, 0);
  group.add(breezewayRoof);

  [-6.2, 6.2].forEach((bz) => {
    const bCol = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.6, 12), mats.whiteColumn));
    bCol.position.set(-46.5, 2.3, bz);
    group.add(bCol);
  });

  // Long N-S Waterfront Boarding Arcade (87m long: Z = -42 to +45, X = -51 to -58)
  const arcadeRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 87), mats.silverFascia));
  arcadeRoof.position.set(-54.5, 4.6, 1.5);
  group.add(arcadeRoof);

  const arcadeWalkway = addShadow(new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.2, 87), mats.concrete), false, true);
  arcadeWalkway.position.set(-54.5, 0.1, 1.5);
  group.add(arcadeWalkway);

  // Arcade support columns & glass windscreen panels
  const arcColGeo = new THREE.CylinderGeometry(0.22, 0.22, 4.5, 12);
  for (let z = -40; z <= 44; z += 7) {
    [-51.4, -57.6].forEach((ax) => {
      const col = addShadow(new THREE.Mesh(arcColGeo, mats.charcoalSteel));
      col.position.set(ax, 2.25, z);
      group.add(col);
    });
  }

  // 9. TWO COVERED PASSENGER GANGWAYS & CONCRETE FERRY PIERS
  // Pier 1 at Z = -14, Pier 2 at Z = +32 (matching satellite screenshot)
  const pierZs = [-14, 32];
  pierZs.forEach((pz) => {
    // Covered gangway spanning waterfront road (X = -58 to -76)
    const gangwayDeck = addShadow(new THREE.Mesh(new THREE.BoxGeometry(19, 0.35, 5.4), mats.concrete), true, true);
    gangwayDeck.position.set(-67, 0.65, pz);
    group.add(gangwayDeck);

    const gangwayRoof = addShadow(new THREE.Mesh(new THREE.BoxGeometry(19, 0.4, 5.8), mats.silverFascia));
    gangwayRoof.position.set(-67, 4.2, pz);
    group.add(gangwayRoof);

    const gangwayGlass = new THREE.Mesh(new THREE.BoxGeometry(18.5, 2.6, 5.0), mats.glass);
    gangwayGlass.position.set(-67, 2.2, pz);
    group.add(gangwayGlass);

    // Concrete ferry pier jutting into the harbor (X = -75 to -128)
    const pier = addShadow(new THREE.Mesh(new THREE.BoxGeometry(54, 1.6, 13.5), mats.concrete), true, true);
    pier.position.set(-102, 0.1, pz);
    group.add(pier);

    // Pier bollards
    for (let bx = -80; bx >= -124; bx -= 11) {
      [-5.8, 5.8].forEach((bz) => {
        const bollard = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.65, 10), mats.charcoalSteel));
        bollard.position.set(bx, 1.2, pz + bz);
        group.add(bollard);
      });
    }
  });

  return group;
}
