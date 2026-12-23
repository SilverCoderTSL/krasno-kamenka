// ============================================================================
// PzKpfw VIII "Maus-M" (Modernized 188T Silver Directive Super-Heavy Maus)
// Dev-Only Modernized Evolution of the Iconic 188-Ton Maus:
// • Iconic Monolithic Slab-Sided Maus Hull w/ Enclosed 1.1m-Wide Tracks
// • Iconic Rear-Mounted Curved-Mantlet Maus Turret + Cylindrical Rear Fuel Drum
// • Coaxial Hollow 128mm KwK 44/M ETC L/60 + 75mm Coaxial Cannon
// • Modern Silver Directive Tech: Winter-Basalt Hex-Splinter Camo, Modular NERA
//   Side Skirts, 30mm Remote RWS, Zielfalken CITV Thermal Mast, 81mm Smoke Banks,
//   Donnerschild A9 Hard-Kill APS & Hybrid-Electric Twin-Turbine X-Ray Internals!
// ============================================================================
KK.VehicleBuilder.registerCar("pzkpfw_maus_m", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, chassis,
    matChrome, matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys,
    p140SturmGroup, p140ApsFlash, p140XrayAnim,
    p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
    matMainBarrelHot, matAutoBarrelHot,
    plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "SD-MAUS-M";
  hlY = 1.82; hlZ = 4.78; hlSpread = 1.44; roundHL = false;

  const SDK = KK.SilverDirectiveKit;
  const M = SDK ? SDK.createMaterials(0x8888) : {};
  const matGlacis = M.matGlacis || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.56, metalness: 0.34 });
  const matTurret = M.matTurret || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.54, metalness: 0.36 });
  const matSkirt = M.matSkirt || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.62, metalness: 0.30 });
  const matArmorDk = M.matArmorDk || new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.68, metalness: 0.44 });
  const matNERA = M.matNERA || new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.58, metalness: 0.40 });
  const matSteel = M.matSteel || new THREE.MeshStandardMaterial({ color: 0x454d56, roughness: 0.42, metalness: 0.76 });
  const matSteelDk = M.matSteelDk || new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.54, metalness: 0.68 });
  const matTrack = M.matRubberTrack || new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.90, metalness: 0.24 });
  const matCrimson = M.matCrimson || new THREE.MeshStandardMaterial({ color: 0xe63946, emissive: 0x7a0d16, emissiveIntensity: 0.42, roughness: 0.36, metalness: 0.35 });
  const matOptic = M.matOpticRed || new THREE.MeshStandardMaterial({ color: 0x1a0408, emissive: 0xff2244, emissiveIntensity: 1.05, roughness: 0.14, metalness: 0.85 });
  const matBrass = M.matBrass || new THREE.MeshStandardMaterial({ color: 0xd4a246, roughness: 0.34, metalness: 0.82 });
  const matCopper = M.matCopper || new THREE.MeshStandardMaterial({ color: 0xb85c38, roughness: 0.40, metalness: 0.78 });
  const matElectric = new THREE.MeshStandardMaterial({ color: 0x2980b9, emissive: 0x0e3b5c, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.78 });
  const matLws = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const matApsLed = new THREE.MeshBasicMaterial({ color: 0xe63946 });
  const matDecal = new THREE.MeshStandardMaterial({
    map: SDK ? SDK.makeSideDecalTex("MAUS-M", "PzKpfw VIII • SILVER DIRECTIVE") : null,
    roughness: 0.48, metalness: 0.30
  });

  matMainBarrelHot = new THREE.MeshStandardMaterial({ color: 0x252b31, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.42, metalness: 0.76 });
  matAutoBarrelHot = new THREE.MeshStandardMaterial({ color: 0x1f2429, emissive: 0xff5500, emissiveIntensity: 0.0, roughness: 0.40, metalness: 0.78 });

  const makeBox = (w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const makeCyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const makeHollow = (rOut, rIn, len, mat, seg = 14) =>
    SDK ? SDK.makeHollowTubeZ(rOut, rIn, len, mat, seg, true) : makeCyl(rOut, rOut, len, seg, mat, 0, 0, len * 0.5, Math.PI * 0.5, 0, 0);
  const makeBore = (rIn, len, zOff) =>
    SDK ? SDK.makeBoreLinerZ(rIn, len, zOff) : new THREE.Object3D();

  // ==========================================================================
  // 1. ICONIC MAUS ENCLOSED 1.10m-WIDE TRACKS & ARMORED SIDE SKIRTS
  // ==========================================================================
  const podWheels = [];
  const podCleats = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.42;
    const tGrp = new THREE.Group();
    tGrp.position.set(tx, 0, 0);
    // Ultra-wide 1.08m Maus tracks (lower visible run + front/rear climbs)
    tGrp.add(makeBox(1.06, 0.16, 7.60, matTrack, 0, 0.12, 0));
    tGrp.add(makeBox(1.06, 0.16, 8.20, matTrack, 0, 1.38, 0));
    tGrp.add(makeBox(1.06, 0.16, 1.55, matTrack, 0, 0.72, 4.35, -0.78, 0, 0));
    tGrp.add(makeBox(1.06, 0.16, 1.55, matTrack, 0, 0.72, -4.35, 0.78, 0, 0));
    // Recessed heavy bogie roadwheels (visible below the armored Maus skirts)
    for (let w = 0; w < 8; w++) {
      const wz = 3.55 - w * 1.01;
      const rw = makeCyl(0.42, 0.42, 0.96, 14, matSteelDk, 0, 0.54, wz, 0, 0, Math.PI * 0.5);
      tGrp.add(rw);
      podWheels.push(rw);
    }
    // Scrolling wide steel track cleats on exposed front/rear climbs & lower run
    for (let c = 0; c < 14; c++) {
      const cz = -3.4 + c * 0.52;
      const cl = makeBox(1.08, 0.05, 0.14, matSteelDk, 0, 0.06, cz);
      tGrp.add(cl);
      podCleats.push({ mesh: cl, baseZ: cz });
    }
    // Iconic Maus Full-Height Armored Side Skirts (105mm+ solid slab skirts + modern NERA tiles!)
    tGrp.add(makeBox(0.18, 1.52, 9.65, matSkirt, sx * 0.58, 1.36, 0.02));
    // Mud-ejection cutouts along lower skirt edge (signature Maus visual detail!)
    for (let m = -3; m <= 3; m++) {
      tGrp.add(makeBox(0.20, 0.28, 0.52, matArmorDk, sx * 0.59, 0.72, m * 1.24));
    }
    // Modernized Silver Directive NERA Applique Blocks + Crimson Tactical Stripe + Stenciled Decal
    for (let n = -3; n <= 3; n++) {
      tGrp.add(makeBox(0.10, 0.64, 1.12, matNERA, sx * 0.69, 1.54, n * 1.24));
    }
    tGrp.add(makeBox(0.05, 0.26, 1.75, matCrimson, sx * 0.75, 1.62, 3.15));
    tGrp.add(makeBox(0.05, 0.40, 1.68, matDecal, sx * 0.75, 1.58, 0.55));
    chassis.add(tGrp);
  }

  // ==========================================================================
  // 2. MONOLITHIC MAUS HULL + ICONIC REAR CYLINDRICAL EXTERNAL FUEL DRUM
  // ==========================================================================
  // Tall, imposing monolithic hull box (classic Maus proportions!)
  chassis.add(makeBox(3.72, 1.28, 8.85, matGlacis, 0, 1.56, 0.02));
  // Steeply sloped 220mm Maus Upper & Lower Front Glacis + Modern Composite Applique
  chassis.add(makeBox(3.68, 0.72, 2.35, matGlacis, 0, 1.74, 4.38, 0.56, 0, 0));
  chassis.add(makeBox(3.62, 0.68, 1.65, matArmorDk, 0, 0.96, 4.72, -0.58, 0, 0));
  // Forward composite NERA glacis blocks + heavy tow clevises
  chassis.add(makeBox(2.90, 0.16, 1.45, matNERA, 0, 1.98, 4.22, 0.56, 0, 0));
  for (const sx of [-1.25, 1.25]) {
    chassis.add(makeBox(0.20, 0.26, 0.42, matSteel, sx, 1.32, 5.15));
  }
  // Forward Engine Ventilation Intake Louvres (Real Maus had engine mid-front, turret rear!)
  chassis.add(makeBox(2.80, 0.16, 2.65, matArmorDk, 0, 2.24, 1.85));
  for (let g = 0; g < 7; g++) {
    chassis.add(makeBox(1.16, 0.08, 0.22, matSteelDk, -0.68, 2.34, 2.90 - g * 0.34));
    chassis.add(makeBox(1.16, 0.08, 0.22, matSteelDk,  0.68, 2.34, 2.90 - g * 0.34));
  }
  // Armored Recessed Driver Periscope Cluster (Front-Left & Right Hatches)
  for (const dx of [-0.95, 0.95]) {
    chassis.add(makeCyl(0.32, 0.34, 0.14, 12, matArmorDk, dx, 2.26, 3.65));
    chassis.add(makeBox(0.24, 0.12, 0.10, matOptic, dx, 2.32, 3.92));
  }

  // ICONIC MAUS CYLINDRICAL REAR EXTERNAL FUEL DRUM (1,000L Armored Tank!)
  const fuelDrum = new THREE.Group();
  fuelDrum.position.set(0, 1.66, -4.92);
  fuelDrum.add(makeCyl(0.56, 0.56, 2.55, 18, matNERA, 0, 0, 0, 0, 0, Math.PI * 0.5));
  // Armored mounting straps & crimson fuel stencil band
  for (const fx of [-0.92, 0, 0.92]) {
    fuelDrum.add(makeCyl(0.59, 0.59, 0.12, 18, matSteelDk, fx, 0, 0, 0, 0, Math.PI * 0.5));
  }
  fuelDrum.add(makeCyl(0.575, 0.575, 0.24, 18, matCrimson, 0, 0, 0, 0, 0, Math.PI * 0.5));
  // Rear twin armored turbine-electric exhaust ducts flanking fuel drum
  for (const sx of [-1.52, 1.52]) {
    chassis.add(makeBox(0.46, 0.38, 0.65, matSteelDk, sx, 1.88, -4.65));
  }
  chassis.add(fuelDrum);

  // Armored LED Headlights & Taillights
  for (const [sx, hlMat] of [[-1.44, matHeadlightL], [1.44, matHeadlightR]]) {
    chassis.add(makeBox(0.48, 0.24, 0.22, matArmorDk, sx, 1.82, 4.74));
    chassis.add(makeBox(0.36, 0.14, 0.10, hlMat, sx, 1.82, 4.84));
  }
  chassis.add(makeBox(0.38, 0.18, 0.12, matTaillightL, -1.52, 1.54, -4.55));
  chassis.add(makeBox(0.38, 0.18, 0.12, matTaillightR,  1.52, 1.54, -4.55));

  // Optional Modernized Maus Overdrive / NERA Package
  p140SturmGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    p140SturmGroup.add(makeBox(0.22, 0.72, 3.60, matNERA, sx * 2.18, 1.66, 0.65));
    p140SturmGroup.add(makeBox(0.06, 0.18, 3.40, matCrimson, sx * 2.30, 1.66, 0.65));
  }
  p140SturmGroup.visible = !!(vState && vState.upgrades && vState.upgrades.mausModernArmor && !(vState.stowedUpgrades && vState.stowedUpgrades.mausModernArmor));
  chassis.add(p140SturmGroup);

  // ==========================================================================
  // 3. ICONIC REAR-MOUNTED CURVED-MANTLET MAUS TURRET (MODERNIZED!)
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 2.22, -1.18); // Classic rear-mounted Maus turret!
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(makeCyl(1.62, 1.72, 0.20, 22, matSteelDk, 0, 0.08, 0));

  // Extruded Iconic Maus Turret Trapezoid Body (Long, Tall, Sloped Sides, Rear Overhang!)
  const mausTurShape = new THREE.Shape();
  mausTurShape.moveTo(-1.42,  2.10); // Left front cheek
  mausTurShape.lineTo( 1.42,  2.10); // Right front cheek
  mausTurShape.lineTo( 1.68, -0.35); // Right mid cheek
  mausTurShape.lineTo( 1.52, -2.95); // Right rear bustle
  mausTurShape.lineTo(-1.52, -2.95); // Left rear bustle
  mausTurShape.lineTo(-1.68, -0.35); // Left mid cheek
  mausTurShape.closePath();
  const mausTurGeo = new THREE.ExtrudeGeometry(mausTurShape, { depth: 1.24, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 2 });
  mausTurGeo.rotateX(Math.PI * 0.5);
  const mausTurCore = new THREE.Mesh(mausTurGeo, matTurret);
  mausTurCore.position.set(0, 1.38, 0);
  mausTurCore.castShadow = true; mausTurCore.receiveShadow = true;
  tankTurretPivot.add(mausTurCore);

  // ICONIC CURVED CAST MAUS FRONT CHEEK FACE (240mm Rounded Steel Shield!)
  const curvedFront = makeCyl(0.68, 0.68, 2.86, 18, matTurret, 0, 0.76, 2.08, 0, 0, Math.PI * 0.5);
  tankTurretPivot.add(curvedFront);

  // Modernized Turret Roof NERA Slab, Stenciled Decals, Smoke Dischargers & CITV Mast
  tankTurretPivot.add(makeBox(2.45, 0.14, 3.85, matNERA, 0, 1.48, -0.55));
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(makeBox(0.06, 0.42, 1.68, matDecal, sx * 1.72, 0.82, -0.65));
    tankTurretPivot.add(makeBox(0.06, 0.22, 1.25, matCrimson, sx * 1.72, 1.16, 0.55));
    // 4-Tube 81mm Smoke Dischargers per cheek
    for (let sm = 0; sm < 4; sm++) {
      tankTurretPivot.add(makeCyl(0.048, 0.048, 0.36, 8, matSteelDk, sx * (1.58 + sm * 0.04), 1.18 + sm * 0.04, 1.38 - sm * 0.12, 0.55, sx * 0.36, 0));
    }
  }

  // Commander Zielfalken-V Panoramic Thermal Mast (Left Roof)
  tankTurretPivot.add(makeCyl(0.24, 0.28, 0.24, 14, matArmorDk, -0.82, 1.60, 0.78));
  tankTurretPivot.add(makeBox(0.54, 0.40, 0.56, matNERA, -0.82, 1.92, 0.78));
  tankTurretPivot.add(makeBox(0.36, 0.18, 0.08, matOptic, -0.82, 1.92, 1.08));

  // 4-Corner Donnerschild A9 AESA Radar Panels + Hard-Kill Launcher Pods
  const apsCorners = [[-1.52, 1.42, 1.62], [1.52, 1.42, 1.62], [-1.46, 1.42, -2.72], [1.46, 1.42, -2.72]];
  for (const [ax, ay, az] of apsCorners) {
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(Math.sign(ax), Math.sign(az));
    pod.add(makeBox(0.36, 0.28, 0.22, matArmorDk, 0, 0, 0));
    pod.add(makeBox(0.28, 0.20, 0.05, matSteel, 0, 0, 0.12));
    pod.add(makeBox(0.18, 0.05, 0.04, matApsLed, 0, 0.08, 0.14));
    pod.add(makeCyl(0.065, 0.065, 0.44, 8, matSteelDk, -0.09, 0.22, 0.05, 0.55, 0, 0));
    pod.add(makeCyl(0.065, 0.065, 0.44, 8, matSteelDk,  0.09, 0.22, 0.05, 0.55, 0, 0));
    pod.add(makeCyl(0.055, 0.055, 0.08, 8, matLws, 0, 0.20, -0.10));
    tankTurretPivot.add(pod);
  }

  // Revamped Trophy / Arena-M Hard-Kill APS Burst Rig (ZERO blue wireframe bubble!)
  p140ApsFlash = SDK ? SDK.buildHardKillApsRig(apsCorners) : new THREE.Group();
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  // Dual Flexible Whip Antennas
  const whipAntennas = [];
  for (const ax of [-1.08, 1.08]) {
    const ant = new THREE.Group();
    ant.position.set(ax, 1.54, -2.80);
    ant.add(makeCyl(0.014, 0.028, 3.10, 6, matSteelDk, 0, 1.55, 0));
    tankTurretPivot.add(ant);
    whipAntennas.push(ant);
  }

  // --------------------------------------------------------------------------
  // ICONIC COAXIAL 128mm KwK 44/M ETC L/60 + 75mm KwK 44/M BARRELS
  // --------------------------------------------------------------------------
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.78, 2.25);
  tankTurretPivot.add(tankGunPitch);

  // Iconic Cylindrical Maus Gun Mantlet Sleeve
  tankGunPitch.add(makeCyl(0.52, 0.52, 1.56, 16, matArmorDk, 0, 0, 0.18, 0, 0, Math.PI * 0.5));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  // Main 128mm KwK 44/M ETC Smoothbore (Left-Center, x = -0.18)
  const main128 = new THREE.Group();
  main128.position.set(-0.18, 0, 0);
  main128.add(makeHollow(0.18, 0.068, 1.85, matNERA, 14));
  const tube128 = makeHollow(0.13, 0.068, 5.85, matMainBarrelHot, 14);
  tube128.position.z = 1.75;
  main128.add(tube128);
  main128.add(makeBore(0.068, 6.80, 0.75));
  // Modernized Bore Evacuator + MRS Laser Fin
  const evac128 = makeHollow(0.20, 0.128, 0.88, matTurret, 14);
  evac128.position.z = 3.45;
  main128.add(evac128);
  main128.add(makeBox(0.04, 0.16, 0.08, matSteel, 0, 0.18, 7.45));
  tankBarrelSlide.add(main128);

  // Signature Coaxial 75mm KwK 44/M Gun (Right-Center, x = +0.32 — Iconic Maus Twin-Caliber Setup!)
  const coax75 = new THREE.Group();
  coax75.position.set(0.32, -0.02, 0);
  coax75.add(makeHollow(0.11, 0.042, 3.15, matSteelDk, 12));
  coax75.add(makeBore(0.042, 3.05, 0.10));
  tankBarrelSlide.add(coax75);

  // Massive 128mm Volumetric Muzzle Flash
  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(-0.18, 0, 7.68);
  const fCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.82, 3.35, 10),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.50;
  const fCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankMainFlash.add(fCone, fCore);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  // --------------------------------------------------------------------------
  // MODERNIZED ROOF 30mm REMOTE WEAPON STATION (RWS)
  // --------------------------------------------------------------------------
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.76, 1.56, -0.35);
  tankTurretPivot.add(p140RwsPivot);

  p140RwsPivot.add(makeCyl(0.38, 0.44, 0.24, 14, matSteelDk, 0, 0.12, 0));
  p140RwsPivot.add(makeBox(0.72, 0.32, 0.68, matNERA, 0, 0.34, -0.04));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.44, 0.12);
  p140RwsPivot.add(p140RwsGunPitch);

  p140RwsGunPitch.add(makeBox(0.38, 0.32, 0.78, matArmorDk, 0, 0, 0.08));
  p140RwsGunPitch.add(makeBox(0.24, 0.28, 0.46, matSteelDk, 0.30, -0.02, -0.04));
  const rwsBrl = makeHollow(0.052, 0.022, 2.25, matAutoBarrelHot, 12);
  rwsBrl.position.set(0, 0.02, 0.42);
  p140RwsGunPitch.add(rwsBrl);
  p140RwsGunPitch.add(makeBore(0.022, 2.18, 0.45));

  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 2.72);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  tankCoaxFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 1.15, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0.02, 3.12);
  tankCoaxFlash.visible = false;
  p140RwsGunPitch.add(tankCoaxFlash);

  // ==========================================================================
  // 4. MODERNIZED HYBRID-ELECTRIC 3D CUTAWAY X-RAY (Porsche Maus Layout!)
  // ==========================================================================
  if (SDK && SDK.registerShellMats) {
    SDK.registerShellMats(chassis, [matGlacis, matTurret, matSkirt, matArmorDk, matNERA, matSteel, matSteelDk, matTrack, matCrimson, matDecal, matMainBarrelHot, matAutoBarrelHot]);
  }
  const matXEng = new THREE.MeshStandardMaterial({ color: 0xee7722, emissive: 0x7a3408, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.65 });
  const matXElec = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.72 });
  const matXCrew = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x166534, emissiveIntensity: 0.42, roughness: 0.45, metalness: 0.35 });
  const matXBreech = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x334155, emissiveIntensity: 0.4, roughness: 0.38, metalness: 0.72 });
  const matXAmmo = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.5, roughness: 0.32, metalness: 0.75 });
  const matXRam = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0x991b1b, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.6 });

  const xrayRoot = new THREE.Group();
  xrayRoot.userData.isXrayInternal = true;
  xrayRoot.visible = false;
  xrayRoot.add(makeBox(1.85, 0.92, 2.45, matXEng, 0, 1.48, 1.55));
  xrayRoot.add(makeCyl(0.46, 0.46, 1.15, 14, matXElec, -0.95, 1.15, -3.45, 0, 0, Math.PI * 0.5));
  xrayRoot.add(makeCyl(0.46, 0.46, 1.15, 14, matXElec,  0.95, 1.15, -3.45, 0, 0, Math.PI * 0.5));
  xrayRoot.add(makeBox(1.85, 0.85, 1.45, matXCrew, 0, 1.42, 3.65));
  chassis.add(xrayRoot);

  const turX = new THREE.Group();
  turX.userData.isXrayInternal = true;
  turX.visible = false;
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 0.78, 2.25);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -0.68);
  breechX.add(makeBox(0.56, 0.48, 1.38, matXBreech, -0.18, 0, 0));
  breechX.add(makeBox(0.32, 0.30, 0.92, matXBreech, 0.32, -0.02, 0.12));
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  const rackShells = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let r = 0; r < 14; r++) {
      const shM = makeCyl(0.064, 0.064, 1.18, 8, matXAmmo, side * (0.65 + (r % 2) * 0.26), 0.66 + Math.floor(r / 7) * 0.26, -1.65 - (r % 4) * 0.24, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  const ramShell = makeCyl(0.068, 0.068, 1.24, 8, matXRam, -0.18, 0.78, -1.25, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.045, 0.045, 1.40, 8, matXBreech, -0.18, 0.78, -2.05, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);
  chassis.add(turX);

  p140XrayAnim = { turX, breechX, gunPivotX, rackShells, ramShell, ramRod };

  let _cleatOffset = 0;
  trackSys = {
    update(dt, speed, steer, st) {
      const sp = (st && st.wheelSpins && typeof st.wheelSpins[0] === "number") ? st.wheelSpins[0] : null;
      if (sp !== null) {
        for (let i = 0; i < podWheels.length; i++) podWheels[i].rotation.x = sp;
      } else {
        const dSpin = (speed || 0) * dt * 0.65;
        for (let i = 0; i < podWheels.length; i++) podWheels[i].rotation.x += dSpin;
      }
      _cleatOffset = (_cleatOffset + (speed || 0) * dt * 0.28) % 0.52;
      for (let i = 0; i < podCleats.length; i++) {
        podCleats[i].mesh.position.z = podCleats[i].baseZ + _cleatOffset;
      }
      const t = performance.now() * 0.001;
      const sway = Math.sin(t * 2.5) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004);
      for (let i = 0; i < whipAntennas.length; i++) {
        whipAntennas[i].rotation.x = -sway;
        whipAntennas[i].rotation.z = (i === 0 ? 1 : -1) * Math.cos(t * 2.0 + i) * 0.02;
      }
      const xOn = !!(st && st.xrayActive);
      xrayRoot.visible = xOn;
      turX.visible = xOn;
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;

  Object.assign(ctx, {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys,
    p140SturmGroup, p140ApsFlash, p140XrayAnim,
    p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
    matMainBarrelHot, matAutoBarrelHot,
    plateText, hlY, hlZ, hlSpread, roundHL
  });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("pzkpfw_maus_m", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 2.18, roofY: 2.68, seatZ: -1.45, yFloor: 1.35,
    cabW: 2.20, windZ: 2.45, windY: 2.28, windTilt: -0.22,
    special: "t72_periscope"
  });
}
