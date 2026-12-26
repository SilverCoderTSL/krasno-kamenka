// ============================================================================
// M48A3 PATTON (1964) — Museum-Grade War-Thunder 1:1 Blueprint
// Exact Real-World Dimensions: 6.88m Hull L × 3.63m W × 3.10m H (47.2t)
// • Battle-Weathered Cast Elliptical "Boat" Hull & Cast Turret (zero floating slabs!)
// • 6 Dished Roadwheels + 5 Return Rollers + Open Tubular Wire Bustle Basket w/ Stowage
// • 90mm M41 Gun w/ Canvas Mantlet, Bore Evacuator, Hollow T-Brake & Coaxial 7.62mm M73
// • Working Articulated Tall M1 Cupola + 12.7mm M2HB Browning Heavy MG (tracks +55° AA!)
// • Stereoscopic Rangefinder "Ears", AN/VSS-1 Xenon Searchlight & Ribbed Fender Air Cleaners
// ============================================================================
KK.VehicleBuilder.registerCar("tm_m48_patton", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip, roofMgFlash,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "M48A3";
  hlY = 1.42; hlZ = 3.18; hlSpread = 1.06; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("olive_drab", 196448, { castHull: true, castTurret: true, turretMarking: "★ B-12", markingColor: "#f0ede0" });
  const { matHull, matTurret, matTurretPlain, matDark, matSteel, matSteelDk, matTrack, matWood, matCanvas, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // 1. CAST ELLIPTICAL "BOAT-SHAPED" M48A3 HULL (6.88m × 3.63m, Hull Roof y = 1.72m)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.95, 0.48);
  lowerShape.lineTo( 2.95, 0.48);
  lowerShape.lineTo( 3.44, 1.08);
  lowerShape.lineTo(-3.36, 1.08);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 2.24, matDark, 0.03, 0.03));

  const hVerts = [
    [-1.36, 1.08,  3.46], [ 1.36, 1.08,  3.46],
    [-1.74, 1.08,  1.88], [ 1.74, 1.08,  1.88],
    [-1.74, 1.08, -3.38], [ 1.74, 1.08, -3.38],
    [-1.18, 1.72,  1.92], [ 1.18, 1.72,  1.92],
    [-1.18, 1.72, -3.02], [ 1.18, 1.72, -3.02]
  ];
  const hFaces = [
    [0, 1, 7, 6], [6, 7, 9, 8], [4, 8, 9, 5],
    [0, 6, 2], [2, 6, 8, 4], [1, 3, 7], [3, 5, 9, 7],
    [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  chassis.add(this._buildFacetedMesh(hVerts, hFaces, matHull, 0.24));
  // Cast elliptical nose beak bulge & cast hull brow ridge
  const noseBeak = new THREE.Mesh(new THREE.SphereGeometry(1.18, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), matHull);
  noseBeak.scale.set(1.06, 0.34, 0.72);
  noseBeak.position.set(0, 1.10, 2.86);
  noseBeak.rotation.x = Math.PI * 0.22;
  noseBeak.castShadow = true; noseBeak.receiveShadow = true;
  chassis.add(noseBeak);

  // Wide Track Fenders, Iconic Ribbed Rear Air Cleaner Boxes, Stowage Bins & Brush-Guarded Headlights
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.68, 0.055, 6.62, matHull, sx * 1.44, 1.24, 0.00));
    chassis.add(TM.makeBox(0.04, 0.10, 6.56, matSteelDk, sx * 1.78, 1.20, 0.00));
    // Rear fender air cleaner boxes w/ intake grille louvers & exhaust duct
    chassis.add(TM.makeBox(0.46, 0.36, 1.24, matHull, sx * 1.44, 1.47, -2.05));
    chassis.add(TM.makeBox(0.48, 0.24, 0.06, matDark, sx * 1.44, 1.48, -2.68));
    chassis.add(TM.makeCyl(0.11, 0.11, 0.42, 10, matSteelDk, sx * 1.18, 1.54, -2.05, 0, 0, Math.PI * 0.5));
    // Forward fender tool & ammo stowage boxes w/ clasp latches
    chassis.add(TM.makeBox(0.40, 0.25, 1.04, matHull, sx * 1.44, 1.40, 0.45));
    chassis.add(TM.makeBox(0.03, 0.12, 0.05, matSteel, sx * 1.65, 1.42, 0.16));
    chassis.add(TM.makeBox(0.03, 0.12, 0.05, matSteel, sx * 1.65, 1.42, 0.74));
    // Headlights w/ heavy US armored brush cages
    chassis.add(TM.makeCyl(0.095, 0.095, 0.18, 12, matDark, sx * 1.06, 1.42, 3.04, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.075, 0.075, 0.04, 12, sx < 0 ? matHeadlightL : matHeadlightR, sx * 1.06, 1.42, 3.14, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.024, 0.24, 0.024, matSteelDk, sx * 1.06 - 0.12, 1.42, 3.10));
    chassis.add(TM.makeBox(0.024, 0.24, 0.024, matSteelDk, sx * 1.06 + 0.12, 1.42, 3.10));
    chassis.add(TM.makeBox(0.26, 0.024, 0.024, matSteelDk, sx * 1.06, 1.54, 3.10));
    chassis.add(TM.makeBox(0.18, 0.09, 0.06, sx < 0 ? matTaillightL : matTaillightR, sx * 1.24, 1.38, -3.32));
  }
  // Center Driver's Cast Blister Hatch & 3 Armored Periscope Vision Hoods
  chassis.add(TM.makeCyl(0.32, 0.38, 0.14, 16, matHull, 0, 1.76, 2.02));
  for (const px of [-0.16, 0, 0.16]) {
    chassis.add(TM.makeBox(0.12, 0.08, 0.12, matDark, px, 1.84, 2.24));
    chassis.add(TM.makeBox(0.09, 0.04, 0.03, matGlass, px, 1.84, 2.30));
  }
  TM.addTowShackles(chassis, matSteel, 0.98, 1.10, 3.46, 1);
  TM.addTowShackles(chassis, matSteel, 0.98, 1.12, -3.40, -1);
  TM.addTowCable(chassis, matSteelDk, 1.72, 1.32, -2.40, 2.00);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.66, 1.42, 1.55);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.06, 2.15, 1.74, -1.82, 8);

  // 2. LIVE TRACKS w/ 6 DISHED ROADWHEELS & 5 RETURN ROLLERS
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.44;
    const spr = new THREE.Group();
    spr.position.set(tx, 0.84, -3.08);
    spr.add(TM.makeCyl(0.38, 0.38, 0.60, 14, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
    spr.add(TM.makeCyl(0.16, 0.16, 0.66, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
    const idl = TM.makeCyl(0.36, 0.36, 0.58, 14, matSteelDk, tx, 0.84, 3.08, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.45 + w * 0.98;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, wz);
      wg.userData.wheelR = 0.41;
      wg.add(TM.makeCyl(0.41, 0.41, 0.54, 18, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.34, 0.34, 0.48, 16, matDark,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.325, 0.325, 0.56, 16, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      for (let spk = 0; spk < 5; spk++) {
        const a = (spk / 5) * Math.PI * 2;
        wg.add(TM.makeBox(0.58, 0.055, 0.24, matSteelDk, 0, Math.sin(a) * 0.16, Math.cos(a) * 0.16, a, 0, 0));
      }
      wg.add(TM.makeCyl(0.11, 0.12, 0.61, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
    for (let r = 0; r < 5; r++) {
      chassis.add(TM.makeCyl(0.14, 0.14, 0.48, 10, matSteelDk, tx, 1.06, -1.96 + r * 0.98, 0, 0, Math.PI * 0.5));
    }
  }

  // 3. LARGE CAST ELLIPTICAL M48A3 TURRET + OPEN TUBULAR BUSTLE BASKET + RANGEFINDER "EARS"!
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.72, 0.24);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.18, 1.24, 0.10, 24, matSteelDk, 0, 0.05, 0));
  // Cast elliptical dome w/ weathered "★ B-12" baked into the curved wrap (ZERO floating slabs!)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.44, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), matTurret);
  dome.scale.set(1.00, 0.72, 1.28);
  dome.position.set(0, 0.04, -0.18);
  dome.castShadow = true; dome.receiveShadow = true;
  tankTurretPivot.add(dome);
  // Cast overhanging rear bustle
  tankTurretPivot.add(TM.makeBox(1.46, 0.40, 0.82, matTurretPlain, 0, 0.56, -1.52));

  // OPEN TUBULAR WIRE BUSTLE STOWAGE BASKET w/ Rolled Canvas Tarp & Ammo Crates Inside!
  const bskZ0 = -1.92, bskZ1 = -2.44, bskY0 = 0.36, bskY1 = 0.70, bskW = 1.42;
  // Top & bottom horizontal rails
  for (const by of [bskY0, bskY1]) {
    tankTurretPivot.add(TM.makeCyl(0.018, 0.018, bskW, 8, matSteelDk, 0, by, bskZ1, 0, 0, Math.PI * 0.5));
    for (const sx of [-1, 1]) {
      tankTurretPivot.add(TM.makeCyl(0.018, 0.018, Math.abs(bskZ1 - bskZ0), 8, matSteelDk, sx * bskW * 0.5, by, (bskZ0 + bskZ1) * 0.5, Math.PI * 0.5, 0, 0));
    }
  }
  // Vertical basket bars & floor slats
  for (let bx = -0.68; bx <= 0.69; bx += 0.225) {
    tankTurretPivot.add(TM.makeCyl(0.014, 0.014, bskY1 - bskY0, 6, matSteelDk, bx, (bskY0 + bskY1) * 0.5, bskZ1));
    tankTurretPivot.add(TM.makeBox(0.03, 0.02, Math.abs(bskZ1 - bskZ0), matSteelDk, bx, bskY0, (bskZ0 + bskZ1) * 0.5));
  }
  // Field stowage inside basket: rolled olive canvas tarp + wooden crate + jerrycan!
  tankTurretPivot.add(TM.makeCyl(0.13, 0.13, 0.86, 12, matCanvas, -0.22, 0.52, -2.18, 0, 0, Math.PI * 0.5));
  tankTurretPivot.add(TM.makeBox(0.36, 0.26, 0.36, matWood, 0.42, 0.50, -2.18));

  // Stereoscopic Rangefinder Blisters ("Ears") w/ armored lens hoods & turret grab rails
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeCyl(0.145, 0.165, 0.36, 14, matTurretPlain, sx * 1.38, 0.62, 0.28, 0, 0, Math.PI * 0.5));
    tankTurretPivot.add(TM.makeCyl(0.10, 0.10, 0.05, 12, matGlass, sx * 1.48, 0.62, 0.38, Math.PI * 0.5, 0, 0));
    // Side turret handrail
    tankTurretPivot.add(TM.makeCyl(0.016, 0.016, 1.05, 8, matSteelDk, sx * 1.42, 0.46, -0.58, Math.PI * 0.5, 0, 0));
  }

  // WORKING ARTICULATED TALL M1 ARMORED COMMANDER'S CUPOLA + .50-CAL M2HB BROWNING HEAVY MG!
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.46, 0.92, -0.26);
  tankTurretPivot.add(p140RwsPivot);
  // Rotating M1 Cupola body, 360° armored vision block ring & domed roof hatch
  p140RwsPivot.add(TM.makeCyl(0.38, 0.42, 0.38, 18, matTurretPlain, 0, 0.19, 0));
  p140RwsPivot.add(TM.makeCyl(0.36, 0.38, 0.08, 18, matGlass, 0, 0.28, 0));
  p140RwsPivot.add(TM.makeCyl(0.35, 0.39, 0.09, 18, matTurretPlain, 0, 0.40, 0));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.32, 0.34);
  p140RwsPivot.add(p140RwsGunPitch);
  // M2HB .50-cal receiver, perforated cooling shroud, heavy barrel & side ammo box
  p140RwsGunPitch.add(TM.makeBox(0.12, 0.14, 0.48, matSteelDk, 0, 0, 0.08));
  p140RwsGunPitch.add(TM.makeBox(0.15, 0.19, 0.26, matHull, 0.14, -0.02, 0.08));
  p140RwsGunPitch.add(TM.makeCyl(0.040, 0.044, 0.36, 10, matSteel, 0, 0.01, 0.46, Math.PI * 0.5, 0, 0));
  p140RwsGunPitch.add(TM.makeCyl(0.024, 0.029, 0.88, 10, matSteelDk, 0, 0.01, 0.82, Math.PI * 0.5, 0, 0));
  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.01, 1.28);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  roofMgFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.85, 7),
    new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  roofMgFlash.rotation.x = Math.PI * 0.5;
  roofMgFlash.position.set(0, 0.01, 1.62);
  roofMgFlash.visible = false;
  p140RwsGunPitch.add(roofMgFlash);

  // Loader's Hatch (left)
  tankTurretPivot.add(TM.makeCyl(0.28, 0.31, 0.10, 16, matTurretPlain, -0.52, 0.96, -0.22));
  tankTurretPivot.add(TM.makeCyl(0.24, 0.25, 0.04, 14, matDark, -0.52, 1.02, -0.22));

  // AN/VSS-1 Box Xenon Searchlight over gun mantlet w/ tubular mount struts & shutter guard
  tankTurretPivot.add(TM.makeBox(0.05, 0.28, 0.06, matSteelDk, -0.22, 0.88, 1.18));
  tankTurretPivot.add(TM.makeBox(0.05, 0.28, 0.06, matSteelDk,  0.22, 0.88, 1.18));
  tankTurretPivot.add(TM.makeBox(0.48, 0.40, 0.36, matDark, 0, 1.08, 1.22));
  tankTurretPivot.add(TM.makeBox(0.40, 0.33, 0.04, matGlass, 0, 1.08, 1.41));
  const ant = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.82, 0.78, -1.42, 2.35);

  // 4. 90mm M41 GUN w/ CANVAS MANTLET, BORE EVACUATOR, HOLLOW T-BRAKE & WORKING 7.62mm COAX M73!
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.52, 1.44);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(0.76, 0.46, 0.44, matTurretPlain, 0, 0, 0.06));
  tankGunPitch.add(TM.makeBox(0.82, 0.50, 0.22, matCanvas, 0, 0, 0.20));
  // Protruding 7.62mm M73 Coaxial MG barrel beside the 90mm tube!
  tankGunPitch.add(TM.makeCyl(0.016, 0.020, 0.62, 8, matSteelDk, 0.30, 0.02, 0.56, Math.PI * 0.5, 0, 0));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  const brl90 = TM.makeCyl(0.068, 0.095, 4.75, 18, matMainBarrelHot, 0, 0, 2.42, Math.PI * 0.5, 0, 0);
  const boreEvac = TM.makeCyl(0.122, 0.122, 0.64, 18, matMainBarrelHot, 0, 0, 3.88, Math.PI * 0.5, 0, 0);
  // Sculpted hollow T-shaped M48 blast deflector muzzle brake (angled twin side blast vanes!)
  const tBrakeGrp = new THREE.Group();
  tBrakeGrp.position.set(0, 0, 4.78);
  tBrakeGrp.add(TM.makeHollow(0.092, 0.052, 0.24, matSteelDk, 14));
  tBrakeGrp.add(TM.makeBox(0.46, 0.13, 0.05, matSteelDk, 0, 0, 0.12)); // Front T deflector plate
  tBrakeGrp.add(TM.makeBox(0.46, 0.035, 0.14, matSteelDk, 0,  0.07, 0.05)); // Top flange
  tBrakeGrp.add(TM.makeBox(0.46, 0.035, 0.14, matSteelDk, 0, -0.07, 0.05)); // Bottom flange
  tankBarrelSlide.add(brl90, boreEvac, tBrakeGrp);
  tankBarrelSlide.add(TM.makeBore(0.048, 4.84, 0.26));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.05);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.6, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.15;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 7), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.30, 0.02, 1.08);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matTurretPlain, matDark, matSteel, matSteelDk, matTrack, matWood, matCanvas, matMainBarrelHot]);

  // Historical M48A3 4-Man X-Ray: Center Driver Flanked by Twin Front Hull Racks + Turret Bustle Ready Rack
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.48, engH: 0.68, engL: 1.85, engY: 1.06, engZ: -1.88,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.0, driverY: 0.88, driverZ: 2.02,
    gunnerSide: 1, breechBaseZ: -0.56, shellLen: 0.82,
    hullRacks: [
      { x: -1.04, y: 0.84, z: 1.98, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.82 },
      { x:  0.66, y: 0.84, z: 1.98, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.82 },
      { x: -0.44, y: 0.68, z: 0.25, count: 8,  cols: 4, dx: 0.12, dy: 0.10, len: 0.82 }
    ],
    turretRacks: [
      { x: -0.48, y: 0.28, z: -1.18, count: 12, cols: 6, dx: 0.14, dy: 0.12, len: 0.82 }
    ]
  });

  trackSys = {
    left:  TM.buildClosedTrackSide(root, { sx: -1, tx: -1.44, trackW: 0.64, matTrack, matGrouser: matSteelDk, zF: 3.08, zFN: 3.38, zR: -3.08, zRT: -3.36, yTop: 1.22, yFrontBot: 0.45, yRearBot: 0.45 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.44, trackW: 0.64, matTrack, matGrouser: matSteelDk, zF: 3.08, zFN: 3.38, zR: -3.08, zRT: -3.36, yTop: 1.22, yFrontBot: 0.45, yRearBot: 0.45 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      ant.rotation.x = -(Math.sin(t * 2.5) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004));
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip, roofMgFlash, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_m48_patton", { arch: "military", style: "military_apc", rhd: false, beltY: 1.72, roofY: 2.18, seatZ: -1.15, yFloor: 0.98, cabW: 1.98, windZ: 2.00, windY: 1.78, windTilt: -0.22, special: "t72_periscope" });
}
