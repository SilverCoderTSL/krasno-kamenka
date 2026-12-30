// ============================================================================
// Leopard 1A5 (1987) — War-Thunder 1:1 Museum Blueprint v2
// Exact Real-World Dimensions: 7.09m Hull L × 3.37m W × 2.62m Total H (5.58m L7A3)
// • NATO 3-Tone Camo, 60° Glacis, Side Exhaust Grilles, Rubber Skirts & Tow Gear
// • Bolted 1A5 Lexan Add-On Turret Cheeks + EMES-18 Thermal Sight + Bustle Rack
// • Full 4-Man War Thunder Interior X-Ray (MTU V10 + Rear Trans — ZERO Autoloader!)
// ============================================================================
KK.VehicleBuilder.registerCar("tm_leopard_1a5", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "LEO 1A5";
  hlY = 1.40; hlZ = 3.38; hlSpread = 1.24; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("nato_3t", 198715);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matRubber, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // 1. EXACT 1:1 7.09m × 3.37m LEOPARD 1A5 HULL (Hull Roof y = 1.58m!)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.16, 0.48);
  hullShape.lineTo( 2.82, 0.48);
  hullShape.lineTo( 3.55, 1.04); // Exact 7.09m sleek Leopard 1 nose!
  hullShape.lineTo( 1.98, 1.58); // 60° upper glacis!
  hullShape.lineTo(-3.46, 1.58);
  hullShape.lineTo(-3.54, 1.06);
  hullShape.closePath();
  chassis.add(this._extrudeSideProfile(hullShape, 2.22, matHull, 0.02, 0.02));

  // Side Rubber Track Skirts, Iconic Side-Hull Exhaust Louvres, Tow Cables & Pioneer Tools
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.68, 0.06, 6.85, matHull, sx * 1.36, 1.18, 0.00));
    chassis.add(TM.makeBox(0.06, 0.52, 6.65, matRubber, sx * 1.69, 0.92, 0.00));
    chassis.add(TM.makeBox(0.66, 0.06, 0.44, matRubber, sx * 1.36, 1.10, 3.54, 0.36, 0, 0));
    // Signature Leopard 1 Side-Hull Exhaust Grilles!
    chassis.add(TM.makeBox(0.08, 0.24, 1.28, matSteelDk, sx * 1.14, 1.36, -2.05));
  }
  TM.addTowShackles(chassis, matSteel, 1.04, 1.04, 3.58, 1);
  TM.addTowShackles(chassis, matSteel, 1.04, 1.12, -3.56, -1);
  TM.addTowCable(chassis, matSteelDk,  1.42, 1.24, -2.65, 2.15);
  TM.addTowCable(chassis, matSteelDk, -1.42, 1.24, -2.65, 2.15);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.36, 1.26, -0.45);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.12, 2.52, 1.60, -1.98, 7);
  // Spare track grousers mounted across front glacis + Driver Periscopes
  for (let t = -2; t <= 2; t++) {
    chassis.add(TM.makeBox(0.32, 0.07, 0.22, matTrack, t * 0.38, 1.20, 3.10, 0.42, 0, 0));
  }
  chassis.add(TM.makeBox(0.46, 0.10, 0.36, matDark, 0.58, 1.62, 1.78));
  chassis.add(TM.makeBox(0.30, 0.05, 0.05, matGlass, 0.58, 1.64, 1.97));
  for (const [sx, hlM] of [[-1.24, matHeadlightL], [1.24, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.09, 0.09, 0.16, 10, matDark, sx, 1.38, 3.28, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.07, 0.07, 0.04, 10, hlM, sx, 1.38, 3.37, Math.PI * 0.5, 0, 0));
  }
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightL, -1.26, 1.34, -3.54));
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightR,  1.26, 1.34, -3.54));

  // 2. LIVE CLOSED-LOOP TRACKS & 7 HIGH-SPEED TORSION-BAR ROADWHEELS PER SIDE
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.36;
    const spr = TM.makeCyl(0.38, 0.38, 0.56, 14, matSteel, tx, 0.80, -3.08, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.36, 0.36, 0.54, 14, matSteelDk, tx, 0.80,  3.08, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 7; w++) {
      const wz = -2.56 + w * 0.853;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, wz);
      wg.userData.wheelR = 0.40;
      wg.add(TM.makeCyl(0.40, 0.40, 0.52, 14, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.31, 0.31, 0.55, 12, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.11, 0.11, 0.58, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. LOW-PROFILE LEOPARD 1A5 TURRET (Total H 2.62m!) + BOLTED CHEEKS + EMES-18 + 5.58m L7A3
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.58, 0.16);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.18, 1.24, 0.10, 20, matSteelDk, 0, 0.04, 0));
  const lVerts = [
    [-0.88, 0.06,  1.46], [ 0.88, 0.06,  1.46],
    [-1.36, 0.06,  0.22], [ 1.36, 0.06,  0.22],
    [-1.10, 0.06, -2.14], [ 1.10, 0.06, -2.14],
    [-0.70, 0.86,  1.22], [ 0.70, 0.86,  1.22],
    [-1.02, 0.86,  0.12], [ 1.02, 0.86,  0.12],
    [-0.84, 0.86, -1.94], [ 0.84, 0.86, -1.94]
  ];
  const lFaces = [
    [0, 1, 7, 6], [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
    [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(lVerts, lFaces, matTurret, 0.26));

  // Signature Rubber-Edged Bolted 1A5 Add-On Composite Turret Cheek Panels + 8x Smoke + EMES-18!
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.14, 0.56, 1.35, matRubber, sx * 1.18, 0.48, 0.62, 0, sx * 0.34, sx * 0.32));
    TM.addSmokeCluster(tankTurretPivot, matSteelDk, sx, 1.14, 0.72, 0.56, 4);
  }
  tankTurretPivot.add(TM.makeBox(0.44, 0.34, 0.58, matDark, 0.56, 0.98, 0.74)); // EMES-18 Thermal Sight!
  tankTurretPivot.add(TM.makeBox(0.32, 0.20, 0.05, matGlass, 0.56, 1.00, 1.04));
  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurret, matGlass, matDark, 0.44, 0.86, -0.45, 0.30, 0.16, 6);
  tankTurretPivot.add(TM.makeBox(1.56, 0.42, 0.46, matDark, 0, 0.52, -2.26)); // Rear bustle basket
  const ant1 = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.78, 0.88, -1.78, 2.55);
  const ant2 = TM.addWhipAntenna(tankTurretPivot, matSteelDk,  0.78, 0.88, -1.78, 2.55);

  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.48, 1.42);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(1.26, 0.46, 0.46, matTurret, 0, 0, 0.12));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.136, 0.054, 1.45, matTurret, 14));
  const brl105 = TM.makeHollow(0.095, 0.054, 4.30, matMainBarrelHot, 14);
  brl105.position.z = 1.35;
  tankBarrelSlide.add(brl105);
  tankBarrelSlide.add(TM.makeBore(0.054, 5.20, 0.40));
  const evac105 = TM.makeHollow(0.166, 0.094, 0.74, matTurret, 14);
  evac105.position.set(0, 0.02, 2.86);
  tankBarrelSlide.add(evac105);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.82);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.66, 2.75, 10), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.25;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.72, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.28, 0, 1.05);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matRubber, matWood, matMainBarrelHot]);
  // Full 4-Man War Thunder Interior X-Ray (MTU V10 + Rear Trans + Front-Left 105mm Rack — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.40, engH: 0.64, engL: 2.10, engY: 1.04, engZ: -1.96,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.54, driverY: 0.86, driverZ: 1.92,
    gunnerSide: 1, breechBaseZ: -0.56, shellLen: 0.86, caliberMm: 105,
    // Historical Leopard 1A5: iconic 42-round front-left hull rack beside driver + 13-round turret bustle ready rack!
    hullRacks: [
      { x: -0.96, y: 0.84, z: 1.92, count: 36, cols: 6, dx: 0.11, dy: 0.10, len: 0.92 }
    ],
    turretRacks: [
      { x: -0.52, y: 0.26, z: -1.24, count: 13, cols: 7, dx: 0.13, dy: 0.12, len: 0.92 }
    ]
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.36, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 3.08, zFN: 3.40, zR: -3.08, zRT: -3.40, yTop: 1.15, yFrontBot: 0.44, yRearBot: 0.44 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.36, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 3.08, zFN: 3.40, zR: -3.08, zRT: -3.40, yTop: 1.15, yFrontBot: 0.44, yRearBot: 0.44 }),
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
  KK.CockpitBuilder.registerConfig("tm_leopard_1a5", { arch: "military", style: "military_apc", rhd: true, beltY: 1.58, roofY: 2.04, seatZ: -1.25, yFloor: 0.96, cabW: 1.98, windZ: 1.95, windY: 1.64, windTilt: -0.22, special: "t72_periscope" });
}
