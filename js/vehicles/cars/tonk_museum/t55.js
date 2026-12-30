// ============================================================================
// T-55A (Model 1962) — Museum-Grade War-Thunder 1:1 Blueprint
// Exact Real-World Dimensions: 6.04m Hull L × 3.27m W × 2.40m H (36.0t)
// • Battle-Weathered 4BO Cast-Steel Turret w/ Painted Tactical Marking (zero floating slabs!)
// • 5 Sculpted Starfish Roadwheels w/ Iconic Gap Between Wheel 1 & Wheel 2
// • 100mm D-10T2S Gun w/ Pleated Canvas Mantlet, Muzzle Bore Evacuator & Coaxial 7.62mm SGMT
// • Working Articulated Roof 12.7mm DShK Heavy AA MG on Loader's Cupola (tracks +55° AA!)
// • Turret Grab Rails, Snorkel Tube, Luna L-2G IR Searchlight, Ribbed 200L Drums & Unditching Log
// ============================================================================
KK.VehicleBuilder.registerCar("tm_t55", function(ctx) {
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

  plateText = "T-55A";
  hlY = 1.24; hlZ = 2.86; hlSpread = 0.92; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("soviet_4bo", 196255, { castTurret: true, turretMarking: "55", markingColor: "#ede8d8" });
  const { matHull, matTurret, matTurretPlain, matDark, matSteel, matSteelDk, matTrack, matWood, matCanvas, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matIrLens = new THREE.MeshStandardMaterial({ color: 0x1a080c, emissive: 0x4a0a14, emissiveIntensity: 0.45, roughness: 0.14, metalness: 0.85 });

  // 1. LOW-SLUNG 1:1 6.04m × 3.27m T-55A WELDED HULL (Hull Roof y = 1.44m)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.62, 0.44);
  lowerShape.lineTo( 2.66, 0.44);
  lowerShape.lineTo( 3.02, 0.96);
  lowerShape.lineTo(-3.00, 0.96);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 2.02, matDark, 0.02, 0.02));

  const hVerts = [
    [-1.56, 0.96,  3.02], [ 1.56, 0.96,  3.02],
    [-1.58, 0.96,  1.66], [ 1.58, 0.96,  1.66],
    [-1.58, 0.96, -3.02], [ 1.58, 0.96, -3.02],
    [-1.12, 1.44,  1.68], [ 1.12, 1.44,  1.68],
    [-1.12, 1.44, -2.76], [ 1.12, 1.44, -2.76]
  ];
  const hFaces = [
    [0, 1, 7, 6], [6, 7, 9, 8], [4, 8, 9, 5],
    [0, 6, 2], [2, 6, 8, 4], [1, 3, 7], [3, 5, 9, 7],
    [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  chassis.add(this._buildFacetedMesh(hVerts, hFaces, matHull, 0.18));

  // Wide Track Fenders w/ Ribbed Mudguards, Side Skirt Lip & Support Brackets
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.62, 0.05, 5.94, matHull, sx * 1.32, 1.04, 0.00));
    chassis.add(TM.makeBox(0.04, 0.09, 5.90, matSteelDk, sx * 1.62, 1.00, 0.00));
    chassis.add(TM.makeBox(0.56, 0.26, 0.07, matHull, sx * 1.32, 0.92,  2.96, 0.30, 0, 0));
    chassis.add(TM.makeBox(0.56, 0.26, 0.07, matHull, sx * 1.32, 0.92, -2.96, -0.30, 0, 0));
  }
  // Iconic right-fender armored external fuel cells w/ filler caps & braided fuel line
  for (const fz of [0.95, -0.18, -1.28]) {
    chassis.add(TM.makeBox(0.42, 0.25, 0.90, matHull, 1.34, 1.19, fz));
    chassis.add(TM.makeCyl(0.055, 0.055, 0.04, 10, matSteelDk, 1.34, 1.33, fz + 0.22));
    chassis.add(TM.makeBox(0.44, 0.025, 0.06, matSteelDk, 1.34, 1.32, fz - 0.28));
    chassis.add(TM.makeBox(0.44, 0.025, 0.06, matSteelDk, 1.34, 1.32, fz + 0.28));
  }
  chassis.add(TM.makeCyl(0.018, 0.018, 2.45, 6, matSteelDk, 1.14, 1.24, -0.16, Math.PI * 0.5, 0, 0));
  // Left-fender stowage bin w/ latch clasps & spare track links on glacis
  chassis.add(TM.makeBox(0.38, 0.24, 1.48, matHull, -1.34, 1.19, -0.42));
  for (const lz of [-0.92, -0.42, 0.08]) {
    chassis.add(TM.makeBox(0.03, 0.14, 0.05, matSteel, -1.54, 1.20, lz));
  }
  for (let st = 0; st < 4; st++) {
    chassis.add(TM.makeBox(0.34, 0.055, 0.14, matTrack, -0.60 + st * 0.40, 1.09, 2.72, 0.34, 0, 0));
  }
  // Twin external rear 200L ribbed steel fuel drums + mounting cradles + strapped unditching log!
  for (const sx of [-0.62, 0.62]) {
    chassis.add(TM.makeCyl(0.24, 0.24, 0.88, 16, matHull, sx, 1.32, -3.14, 0, 0, Math.PI * 0.5));
    for (const dx of [-0.26, 0.0, 0.26]) {
      chassis.add(TM.makeCyl(0.252, 0.252, 0.04, 16, matSteelDk, sx + dx, 1.32, -3.14, 0, 0, Math.PI * 0.5));
    }
    chassis.add(TM.makeBox(0.06, 0.26, 0.26, matSteelDk, sx - 0.30, 1.14, -3.02));
    chassis.add(TM.makeBox(0.06, 0.26, 0.26, matSteelDk, sx + 0.30, 1.14, -3.02));
  }
  chassis.add(TM.makeCyl(0.11, 0.115, 2.62, 12, matWood, 0, 0.98, -3.14, 0, 0, Math.PI * 0.5));
  for (const lx of [-0.88, 0.88]) {
    chassis.add(TM.makeCyl(0.125, 0.125, 0.06, 10, matSteelDk, lx, 0.98, -3.14, 0, 0, Math.PI * 0.5));
  }
  // Left-side flat armored exhaust louver w/ soot surround
  chassis.add(TM.makeBox(0.20, 0.17, 0.64, matSteelDk, -1.19, 1.24, -1.62));
  chassis.add(TM.makeBox(0.05, 0.11, 0.54, matDark, -1.29, 1.24, -1.62));

  TM.addTowShackles(chassis, matSteel, 0.92, 0.98, 3.05, 1);
  TM.addTowShackles(chassis, matSteel, 0.92, 1.00, -3.05, -1);
  TM.addTowCable(chassis, matSteelDk, -1.56, 1.12, -2.10, 1.80);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.42, 1.28, 0.98);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 1.88, 1.80, 1.46, -1.68, 7);

  // Driver Hatch + Glacis Splash Guard + Dual Headlights w/ Armored Brush Guards
  chassis.add(TM.makeBox(0.46, 0.065, 0.44, matHull, -0.58, 1.45, 1.86));
  chassis.add(TM.makeBox(0.14, 0.06, 0.08, matGlass, -0.58, 1.49, 2.04));
  chassis.add(TM.makeBox(1.92, 0.08, 0.045, matSteelDk, 0, 1.15, 2.56, 0.36, 0, 0));
  for (const [hx, isIr] of [[-0.92, false], [-0.72, true]]) {
    chassis.add(TM.makeCyl(isIr ? 0.082 : 0.092, isIr ? 0.082 : 0.092, 0.17, 12, matDark, hx, 1.24, 2.74, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(isIr ? 0.065 : 0.074, isIr ? 0.065 : 0.074, 0.035, 12, isIr ? matIrLens : matHeadlightL, hx, 1.24, 2.83, Math.PI * 0.5, 0, 0));
    // Protective brush cage arch
    chassis.add(TM.makeBox(0.022, 0.22, 0.022, matSteelDk, hx - 0.10, 1.24, 2.80));
    chassis.add(TM.makeBox(0.022, 0.22, 0.022, matSteelDk, hx + 0.10, 1.24, 2.80));
    chassis.add(TM.makeBox(0.22, 0.022, 0.022, matSteelDk, hx, 1.35, 2.80));
  }
  chassis.add(TM.makeBox(0.16, 0.08, 0.06, matTaillightL, -1.16, 1.16, -2.96));
  chassis.add(TM.makeBox(0.16, 0.08, 0.06, matTaillightR,  1.16, 1.16, -2.96));

  // 2. LIVE TORSION-BAR TRACKS & 5 SCULPTED STARFISH ROADWHEELS (ICONIC 1-2 GAP!)
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  // Back-to-front order so syncRoadWheels maps 1:1 to spec.wheels[L5..L1]
  const wheelZs = [-1.98, -1.02, -0.06, 0.90, 2.16];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.32;
    const spr = new THREE.Group();
    spr.position.set(tx, 0.76, -2.74);
    spr.add(TM.makeCyl(0.35, 0.35, 0.54, 14, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
    spr.add(TM.makeCyl(0.16, 0.16, 0.60, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
    for (let t = 0; t < 10; t++) {
      const a = (t / 10) * Math.PI * 2;
      spr.add(TM.makeBox(0.58, 0.06, 0.08, matSteelDk, 0, Math.sin(a) * 0.36, Math.cos(a) * 0.36, a, 0, 0));
    }
    const idl = new THREE.Group();
    idl.position.set(tx, 0.76, 2.76);
    idl.add(TM.makeCyl(0.33, 0.33, 0.52, 14, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
    for (let spk = 0; spk < 4; spk++) {
      const a = (spk / 4) * Math.PI * 2;
      idl.add(TM.makeBox(0.56, 0.06, 0.24, matSteel, 0, Math.sin(a) * 0.15, Math.cos(a) * 0.15, a, 0, 0));
    }
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < wheelZs.length; w++) {
      const wg = new THREE.Group();
      wg.position.set(tx, 0.44, wheelZs[w]);
      wg.userData.wheelR = 0.405;
      // Rubber tire band + recessed dark dish + 5 bold Soviet starfish spokes + bolted steel hubcap
      wg.add(TM.makeCyl(0.405, 0.405, 0.50, 18, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.335, 0.335, 0.46, 16, matDark,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.310, 0.310, 0.50, 16, matHull,  0, 0, 0, 0, 0, Math.PI * 0.5));
      for (let spk = 0; spk < 5; spk++) {
        const a = (spk / 5) * Math.PI * 2;
        wg.add(TM.makeBox(0.56, 0.085, 0.26, matSteel, 0, Math.sin(a) * 0.16, Math.cos(a) * 0.16, a, 0, 0));
      }
      wg.add(TM.makeCyl(0.11, 0.12, 0.58, 10, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. SCULPTED CAST HEMISPHERICAL "FRYING-PAN" T-55A TURRET (PAINTED WRAP — ZERO FLOATING SLABS!)
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.44, 0.16);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.14, 1.20, 0.09, 24, matSteelDk, 0, 0.04, 0));
  // Smooth cast hemispherical dome w/ weathered "55" painted directly into turret wrap!
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.38, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), matTurret);
  dome.scale.set(1.03, 0.62, 1.14);
  dome.position.set(0, 0.04, -0.06);
  dome.castShadow = true; dome.receiveShadow = true;
  tankTurretPivot.add(dome);
  // Cast roof crown plate + ventilator dome + turret rear stowage bin & deep-fording snorkel tube!
  tankTurretPivot.add(TM.makeCyl(0.86, 0.95, 0.09, 20, matTurretPlain, 0, 0.82, -0.08));
  tankTurretPivot.add(TM.makeCyl(0.14, 0.17, 0.08, 12, matTurretPlain, 0.10, 0.89, 0.42));
  tankTurretPivot.add(TM.makeBox(0.76, 0.26, 0.34, matTurretPlain, -0.04, 0.48, -1.58));
  tankTurretPivot.add(TM.makeCyl(0.065, 0.065, 1.48, 10, matTurretPlain, 0, 0.24, -1.56, 0, 0, Math.PI * 0.5));
  // Iconic welded turret grab handrails on both flanks
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeCyl(0.016, 0.016, 1.12, 8, matSteelDk, sx * 1.42, 0.38, -0.18, Math.PI * 0.5, 0, 0));
    for (const gz of [-0.68, -0.18, 0.32]) {
      tankTurretPivot.add(TM.makeCyl(0.014, 0.014, 0.16, 6, matSteelDk, sx * 1.35, 0.38, gz, 0, 0, Math.PI * 0.5));
    }
  }

  // Commander's Cupola (left) w/ vision blocks & IR periscope + Loader's Cupola Ring (right)
  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurretPlain, matGlass, matDark, -0.44, 0.84, -0.18, 0.33, 0.17, 5);
  tankTurretPivot.add(TM.makeCyl(0.30, 0.33, 0.12, 16, matTurretPlain, 0.46, 0.90, -0.16));
  tankTurretPivot.add(TM.makeCyl(0.25, 0.26, 0.05, 14, matDark, 0.46, 0.97, -0.16));

  // WORKING ARTICULATED ROOF 12.7mm DShK HEAVY AA MG ON LOADER'S CUPOLA (tracks independently +55° AA!)
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.46, 1.00, -0.16);
  tankTurretPivot.add(p140RwsPivot);
  // Pintle ring collar & elevation yoke
  p140RwsPivot.add(TM.makeCyl(0.29, 0.29, 0.04, 16, matSteelDk, 0, 0.02, 0));
  p140RwsPivot.add(TM.makeBox(0.08, 0.22, 0.08, matSteelDk, 0, 0.13, 0.12));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.24, 0.12);
  p140RwsPivot.add(p140RwsGunPitch);
  // Ribbed DShK receiver, 50-rd side ammo box, finned barrel, flat-baffle muzzle brake & spade grips
  p140RwsGunPitch.add(TM.makeBox(0.11, 0.13, 0.62, matSteelDk, 0, 0, 0.08));
  p140RwsGunPitch.add(TM.makeBox(0.16, 0.20, 0.24, matHull, -0.14, -0.02, 0.08)); // 12.7mm ammo box
  p140RwsGunPitch.add(TM.makeCyl(0.036, 0.042, 0.32, 10, matSteel, 0, 0.01, 0.52, Math.PI * 0.5, 0, 0)); // Finned radiator collar
  p140RwsGunPitch.add(TM.makeCyl(0.022, 0.028, 0.92, 10, matSteelDk, 0, 0.01, 0.88, Math.PI * 0.5, 0, 0)); // 12.7mm heavy barrel
  p140RwsGunPitch.add(TM.makeBox(0.085, 0.065, 0.12, matSteel, 0, 0.01, 1.36)); // Iconic DShK flat baffle muzzle brake
  p140RwsGunPitch.add(TM.makeBox(0.16, 0.08, 0.04, matSteelDk, 0, 0, -0.26)); // Twin spade grips
  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.01, 1.44);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  roofMgFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.85, 7),
    new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  roofMgFlash.rotation.x = Math.PI * 0.5;
  roofMgFlash.position.set(0, 0.01, 1.78);
  roofMgFlash.visible = false;
  p140RwsGunPitch.add(roofMgFlash);

  // Luna L-2G IR Searchlight beside mantlet w/ steel bracket & dark IR ruby lens
  tankTurretPivot.add(TM.makeBox(0.06, 0.24, 0.08, matSteelDk, 0.62, 0.40, 1.18));
  tankTurretPivot.add(TM.makeCyl(0.18, 0.18, 0.22, 16, matDark, 0.62, 0.54, 1.26, Math.PI * 0.5, 0, 0));
  tankTurretPivot.add(TM.makeCyl(0.155, 0.155, 0.04, 16, matIrLens, 0.62, 0.54, 1.38, Math.PI * 0.5, 0, 0));
  const ant = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.78, 0.72, -0.92, 2.25);

  // 4. 100mm D-10T2S RIFLED GUN w/ CANVAS MANTLET COVER, BORE EVACUATOR & WORKING 7.62mm COAX SGMT!
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.44, 1.28);
  tankTurretPivot.add(tankGunPitch);
  // Cast armored mantlet + pleated canvas dust cover collar
  tankGunPitch.add(TM.makeBox(0.68, 0.42, 0.42, matTurretPlain, 0, 0, 0.06));
  tankGunPitch.add(TM.makeBox(0.74, 0.46, 0.20, matCanvas, 0, 0, 0.18));
  // Protruding 7.62mm SGMT Coaxial MG barrel beside the 100mm tube!
  tankGunPitch.add(TM.makeCyl(0.016, 0.020, 0.62, 8, matSteelDk, 0.26, 0.02, 0.54, Math.PI * 0.5, 0, 0));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  const brl100 = TM.makeCyl(0.072, 0.102, 5.15, 18, matMainBarrelHot, 0, 0, 2.62, Math.PI * 0.5, 0, 0);
  const boreEvac = TM.makeCyl(0.128, 0.128, 0.68, 18, matMainBarrelHot, 0, 0, 4.52, Math.PI * 0.5, 0, 0);
  const muzzleCollar = TM.makeCyl(0.084, 0.084, 0.14, 16, matSteelDk, 0, 0, 5.18, Math.PI * 0.5, 0, 0);
  tankBarrelSlide.add(brl100, boreEvac, muzzleCollar);
  tankBarrelSlide.add(TM.makeBore(0.052, 5.22, 0.28));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.36);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.7, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.2;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 7), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.26, 0.02, 1.08);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matTurretPlain, matDark, matSteel, matSteelDk, matTrack, matWood, matCanvas, matMainBarrelHot]);

  // Historical T-55A 4-Man X-Ray: Front-Right Diesel/Ammo Rack (18 vertical rounds!) + Right Hull Wall + Turret Ready Rack
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.32, engH: 0.58, engL: 1.55, engY: 0.92, engZ: -1.58,
    frontTrans: false,
    hasBowGunner: false, driverX: -0.58, driverY: 0.78, driverZ: 1.72,
    gunnerSide: -1, breechBaseZ: -0.52, shellLen: 0.84, caliberMm: 100,
    hullRacks: [
      { x: 0.28, y: 0.66, z: 2.02, count: 18, cols: 6, dx: 0.12, dz: 0, rzStep: -0.14, vertical: true, len: 0.78 },
      { x: 1.02, y: 0.88, z: 0.65, count: 14, cols: 7, dx: 0, dz: -0.16, dy: 0.12, rotY: Math.PI * 0.5, len: 0.84 }
    ],
    turretRacks: [
      { x: -0.34, y: 0.22, z: -0.92, count: 8, cols: 4, dx: 0.13, dy: 0.12, len: 0.84 }
    ]
  });

  trackSys = {
    left:  TM.buildClosedTrackSide(root, { sx: -1, tx: -1.32, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 2.76, zFN: 3.00, zR: -2.74, zRT: -2.98, yTop: 0.94, yFrontBot: 0.44, yRearBot: 0.44 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.32, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 2.76, zFN: 3.00, zR: -2.74, zRT: -2.98, yTop: 0.94, yFrontBot: 0.44, yRearBot: 0.44 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      ant.rotation.x = -(Math.sin(t * 2.6) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004));
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip, roofMgFlash, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_t55", { arch: "military", style: "military_apc", rhd: false, beltY: 1.44, roofY: 1.92, seatZ: -1.10, yFloor: 0.84, cabW: 1.88, windZ: 1.75, windY: 1.50, windTilt: -0.22, special: "t72_periscope" });
}
