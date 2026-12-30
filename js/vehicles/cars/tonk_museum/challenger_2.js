// ============================================================================
// FV4034 Challenger 2 (1998) — War-Thunder 1:1 Flagship Blueprint v2
// Exact Real-World Dimensions: 8.33m Hull L × 3.52m W × 2.49m Roof H (6.60m L30A1)
// • Low-Slung Dorchester Hull + Segmented Chobham Skirts + Rear External Drums
// • Sleek Faceted Dorchester Wedge Turret + TOGS II Barbette + Commander CITV + GPMG
// • Full 4-Man War Thunder Interior X-Ray (Perkins CV12 + Rear Trans — ZERO Autoloader!)
// ============================================================================
KK.VehicleBuilder.registerCar("tm_challenger_2", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "CHALLY 2";
  hlY = 1.40; hlZ = 3.98; hlSpread = 1.34; roundHL = false;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("desert_sand", 199802);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matRubber, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // 1. EXACT 1:1 8.33m × 3.52m DORCHESTER CHALLENGER 2 HULL (Hull Roof y = 1.56m!)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.84, 0.48);
  hullShape.lineTo( 3.30, 0.48);
  hullShape.lineTo( 4.17, 1.02); // Exact 8.33m low-slung Dorchester nose beak!
  hullShape.lineTo( 2.18, 1.56); // Steeply sloped Dorchester upper glacis!
  hullShape.lineTo(-4.06, 1.56);
  hullShape.lineTo(-4.16, 1.06);
  hullShape.closePath();
  chassis.add(this._extrudeSideProfile(hullShape, 2.34, matHull, 0.02, 0.02));

  // Segmented Composite Dorchester Side Skirts, Dual Rear External Fuel Drums & Louvres
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.76, 0.07, 8.05, matHull, sx * 1.44, 1.22, 0.00));
    for (let s = -3; s <= 3; s++) {
      chassis.add(TM.makeBox(0.11, 0.66, 1.08, matHull, sx * 1.80, 0.94, s * 1.12));
    }
    chassis.add(TM.makeBox(0.72, 0.06, 0.50, matRubber, sx * 1.44, 1.12, 4.16, 0.36, 0, 0));
    // Signature Twin Rear External Jettisonable Fuel Drums!
    chassis.add(TM.makeCyl(0.24, 0.24, 0.78, 12, matHull, sx * 0.94, 1.32, -4.40, 0, 0, Math.PI * 0.5));
    chassis.add(TM.makeBox(0.12, 0.34, 0.38, matSteelDk, sx * 0.94, 1.32, -4.16));
  }
  TM.addTowShackles(chassis, matSteel, 1.10, 1.02, 4.20, 1);
  TM.addTowShackles(chassis, matSteel, 1.10, 1.10, -4.18, -1);
  TM.addTowCable(chassis, matSteelDk, 0.0, 1.60, -3.92, -2.85);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.26, 2.85, 1.59, -2.42, 8);
  // Center Driver Armored Hood + Periscope
  chassis.add(TM.makeBox(0.56, 0.12, 0.46, matDark, 0.0, 1.60, 2.38));
  chassis.add(TM.makeBox(0.36, 0.05, 0.05, matGlass, 0.0, 1.62, 2.62));
  for (const [sx, hlM] of [[-1.34, matHeadlightL], [1.34, matHeadlightR]]) {
    chassis.add(TM.makeBox(0.36, 0.16, 0.16, matDark, sx, 1.40, 3.92));
    chassis.add(TM.makeBox(0.28, 0.10, 0.06, hlM, sx, 1.40, 4.00));
  }
  chassis.add(TM.makeBox(0.22, 0.09, 0.06, matTaillightL, -1.38, 1.34, -4.16));
  chassis.add(TM.makeBox(0.22, 0.09, 0.06, matTaillightR,  1.38, 1.34, -4.16));

  // 2. LIVE CLOSED-LOOP TRACKS & 6 HYDROGAS ROADWHEELS PER SIDE
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.42;
    const spr = TM.makeCyl(0.40, 0.40, 0.62, 14, matSteel, tx, 0.80, -3.62, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.38, 0.38, 0.60, 14, matSteelDk, tx, 0.80,  3.62, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.92 + w * 1.168;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.47, wz);
      wg.userData.wheelR = 0.42;
      wg.add(TM.makeCyl(0.42, 0.42, 0.58, 14, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.33, 0.33, 0.61, 12, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.12, 0.12, 0.64, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. SLEEK FACETED DORCHESTER CHALLENGER 2 TURRET (Exact 2.49m Roof H!) + TOGS II + 6.60m L30A1
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.56, 0.18);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.34, 1.40, 0.10, 22, matSteelDk, 0, 0.04, 0));
  const c2Verts = [
    [-0.70, 0.06,  2.22], [ 0.70, 0.06,  2.22],
    [-1.60, 0.06,  0.64], [ 1.60, 0.06,  0.64],
    [-1.50, 0.06, -1.72], [ 1.50, 0.06, -1.72],
    [-1.26, 0.16, -2.66], [ 1.26, 0.16, -2.66],

    [-0.66, 0.48,  2.44], [ 0.66, 0.48,  2.44],
    [-1.70, 0.50,  0.70], [ 1.70, 0.50,  0.70],
    [-1.58, 0.50, -1.72], [ 1.58, 0.50, -1.72],
    [-1.32, 0.50, -2.74], [ 1.32, 0.50, -2.74],

    [-0.60, 0.90,  1.68], [ 0.60, 0.90,  1.68],
    [-1.36, 0.92,  0.56], [ 1.36, 0.92,  0.56],
    [-1.30, 0.92, -1.68], [ 1.30, 0.92, -1.68],
    [-1.10, 0.92, -2.58], [ 1.10, 0.92, -2.58]
  ];
  const c2Faces = [
    [0, 1, 9, 8], [8, 9, 17, 16],
    [0, 8, 10, 2], [8, 16, 18, 10],
    [1, 3, 11, 9], [9, 11, 19, 17],
    [2, 10, 12, 4], [10, 18, 20, 12],
    [3, 5, 13, 11], [11, 13, 21, 19],
    [4, 12, 14, 6], [12, 20, 22, 14],
    [5, 7, 15, 13], [13, 15, 23, 21],
    [6, 14, 15, 7], [14, 22, 23, 15],
    [16, 17, 19, 18], [18, 19, 21, 20], [20, 21, 23, 22],
    [0, 2, 3, 1], [2, 4, 5, 3], [4, 6, 7, 5]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(c2Verts, c2Faces, matTurret, 0.26));

  // Commander Panoramic Sight (Right Roof), Loader's 7.62mm L37A2 GPMG (Left Roof), Bustle Bins, 10x Smoke
  tankTurretPivot.add(TM.makeCyl(0.20, 0.24, 0.26, 12, matHull, 0.62, 1.05, 0.24));
  tankTurretPivot.add(TM.makeBox(0.32, 0.22, 0.30, matDark, 0.62, 1.24, 0.24));
  tankTurretPivot.add(TM.makeBox(0.22, 0.12, 0.05, matGlass, 0.62, 1.24, 0.40));
  // Loader's Pintle 7.62mm GPMG
  tankTurretPivot.add(TM.makeCyl(0.24, 0.26, 0.08, 12, matHull, -0.58, 0.96, -0.34));
  tankTurretPivot.add(TM.makeBox(0.10, 0.10, 0.48, matSteelDk, -0.58, 1.18, -0.18));
  tankTurretPivot.add(TM.makeCyl(0.016, 0.018, 0.62, 6, matSteelDk, -0.58, 1.19, 0.32, Math.PI * 0.5, 0, 0));
  // Rear Bustle Stowage Basket & Side Bins
  tankTurretPivot.add(TM.makeBox(2.15, 0.38, 0.46, matDark, 0, 0.58, -2.86));
  const ant1 = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.96, 0.94, -2.38, 2.65);
  const ant2 = TM.addWhipAntenna(tankTurretPivot, matSteelDk,  0.96, 0.94, -2.38, 2.65);
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.22, 0.36, 1.56, matHull, sx * 1.58, 0.54, -0.82));
    TM.addSmokeCluster(tankTurretPivot, matSteelDk, sx, 1.18, 0.78, 1.20, 5);
  }

  // Iconic Armored TOGS II Thermal Sight Barbette Above Mantlet + 6.60m 120mm L30A1
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.50, 2.08);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(0.56, 0.30, 0.64, matHull, 0, 0.32, 0.22));
  tankGunPitch.add(TM.makeBox(0.40, 0.16, 0.05, matGlass, 0, 0.32, 0.55));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.150, 0.062, 1.68, matTurret, 14));
  const brl120 = TM.makeHollow(0.106, 0.062, 5.05, matMainBarrelHot, 14);
  brl120.position.z = 1.58;
  tankBarrelSlide.add(brl120);
  tankBarrelSlide.add(TM.makeBore(0.062, 6.05, 0.45));
  const evac120 = TM.makeHollow(0.178, 0.104, 0.80, matTurret, 14);
  evac120.position.set(0, 0.02, 3.24);
  tankBarrelSlide.add(evac120);
  tankBarrelSlide.add(TM.makeBox(0.035, 0.14, 0.07, matSteel, 0, 0.16, 6.50)); // MRS Fin

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 6.76);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.76, 3.1, 10), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.40;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.72, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.28, 0, 1.05);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matRubber, matWood, matMainBarrelHot]);
  // Full 4-Man War Thunder Interior X-Ray (Perkins CV12 + Rear Trans + Two-Piece Wet Bins — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.54, engH: 0.66, engL: 2.35, engY: 1.06, engZ: -2.42,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.0, driverY: 0.84, driverZ: 2.38,
    gunnerSide: 1, breechBaseZ: -0.64, shellLen: 0.92, caliberMm: 120,
    // Historical Challenger 2: two-piece 120mm — armored wet charge bins LOW below turret ring + inert bustle projectiles
    hullRacks: [
      { x: -0.96, y: 0.72, z: 1.72, count: 16, cols: 4, dx: 0.12, dy: 0.10, len: 0.64 },
      { x:  0.54, y: 0.72, z: 1.72, count: 16, cols: 4, dx: 0.12, dy: 0.10, len: 0.64 },
      { x: -0.58, y: 0.68, z: 0.25, count: 12, cols: 6, dx: 0.12, dy: 0.10, len: 0.64 }
    ],
    turretRacks: [
      { x: -0.52, y: 0.28, z: -1.48, count: 12, cols: 6, dx: 0.14, dy: 0.12, len: 0.68 }
    ]
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.42, trackW: 0.65, matTrack, matGrouser: matSteelDk, zF: 3.62, zFN: 3.96, zR: -3.62, zRT: -3.96, yTop: 1.18, yFrontBot: 0.46, yRearBot: 0.46 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.42, trackW: 0.65, matTrack, matGrouser: matSteelDk, zF: 3.62, zFN: 3.96, zR: -3.62, zRT: -3.96, yTop: 1.18, yFrontBot: 0.46, yRearBot: 0.46 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      const sw = -(Math.sin(t * 2.8) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004));
      ant1.rotation.x = sw; ant2.rotation.x = sw;
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_challenger_2", { arch: "military", style: "military_apc", rhd: true, beltY: 1.56, roofY: 2.02, seatZ: -1.40, yFloor: 0.96, cabW: 2.08, windZ: 2.35, windY: 1.62, windTilt: -0.22, special: "t72_periscope" });
}
