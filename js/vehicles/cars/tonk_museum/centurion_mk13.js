// ============================================================================
// Centurion Mk 13 (1960s) — War-Thunder 1:1 Museum Blueprint v2
// Exact Real-World Dimensions: 7.55m Hull L × 3.39m W × 3.01m Total H (5.58m L7A1)
// • 57° Sloped Hull + Armored Bazooka Skirts + Rear Stowage Bin + Tow Cables
// • Cast Turret w/ Canvas Mantlet, Active IR Searchlight, .50 Ranging MG & 105mm L7A1
// • Full 4-Man War Thunder Interior X-Ray (Meteor V12 + Rear Trans — ZERO Autoloader!)
// ============================================================================
KK.VehicleBuilder.registerCar("tm_centurion_mk13", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "CENT MK13";
  hlY = 1.52; hlZ = 3.58; hlSpread = 1.24; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("brit_green", 196013);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matCanvas, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // 1. EXACT 1:1 7.55m × 3.39m CENTURION MK 13 HULL (Hull Roof y = 1.75m!)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.42, 0.48);
  hullShape.lineTo( 3.06, 0.48);
  hullShape.lineTo( 3.78, 1.08); // Exact 7.55m sharp Centurion nose!
  hullShape.lineTo( 2.28, 1.75); // 57° sloped upper glacis!
  hullShape.lineTo(-3.68, 1.75);
  hullShape.lineTo(-3.77, 1.14);
  hullShape.closePath();
  chassis.add(this._extrudeSideProfile(hullShape, 2.18, matHull, 0.02, 0.02));

  // Full-Length Centurion Armored Bazooka Skirts, Front Mudguards, Rear Exhausts & Tow Gear
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.72, 0.07, 7.35, matHull, sx * 1.36, 1.24, 0.00));
    chassis.add(TM.makeBox(0.08, 0.66, 7.15, matHull, sx * 1.70, 0.94, 0.00));
    chassis.add(TM.makeBox(0.68, 0.07, 0.52, matDark, sx * 1.36, 1.16, 3.80, 0.40, 0, 0));
    // Trackside armored stowage lockers
    chassis.add(TM.makeBox(0.46, 0.24, 2.25, matHull, sx * 1.38, 1.38, -0.45));
    // Rear exhaust mufflers
    chassis.add(TM.makeCyl(0.11, 0.12, 0.88, 10, matSteelDk, sx * 0.88, 1.56, -3.76, 0, 0, Math.PI * 0.5));
  }
  TM.addTowShackles(chassis, matSteel, 1.04, 1.08, 3.80, 1);
  TM.addTowShackles(chassis, matSteel, 1.04, 1.18, -3.80, -1);
  TM.addTowCable(chassis, matSteelDk, 0.0, 1.78, -3.55, -2.65);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.42, 1.52, 1.45);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.10, 2.65, 1.77, -2.08, 7);
  // Right-side Driver Armored Hood & Periscope
  chassis.add(TM.makeBox(0.48, 0.14, 0.42, matDark, 0.64, 1.80, 2.12));
  chassis.add(TM.makeBox(0.32, 0.06, 0.05, matGlass, 0.64, 1.82, 2.34));
  for (const [sx, hlM] of [[-1.24, matHeadlightL], [1.24, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.10, 0.10, 0.18, 10, matDark, sx, 1.48, 3.48, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, hlM, sx, 1.48, 3.58, Math.PI * 0.5, 0, 0));
  }
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightL, -1.28, 1.42, -3.78));
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightR,  1.28, 1.42, -3.78));

  // 2. LIVE CLOSED-LOOP TRACKS & 6 HORSTMANN ROADWHEELS PER SIDE
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.36;
    const spr = TM.makeCyl(0.38, 0.38, 0.58, 14, matSteel, tx, 0.80, -3.26, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.36, 0.36, 0.56, 14, matSteelDk, tx, 0.80,  3.26, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.62 + w * 1.048;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, wz);
      wg.userData.wheelR = 0.40;
      wg.add(TM.makeCyl(0.40, 0.40, 0.54, 14, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.31, 0.31, 0.57, 12, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.12, 0.12, 0.60, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. CAST CENTURION MK 13 TURRET (Total H 3.01m!) + ACTIVE IR SEARCHLIGHT + 5.58m 105mm L7A1
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.75, 0.22);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.20, 1.26, 0.12, 20, matSteelDk, 0, 0.05, 0));
  const cVerts = [
    [-0.94, 0.08,  1.48], [ 0.94, 0.08,  1.48],
    [-1.32, 0.08,  0.18], [ 1.32, 0.08,  0.18],
    [-1.10, 0.08, -2.06], [ 1.10, 0.08, -2.06],
    [-0.76, 1.04,  1.28], [ 0.76, 1.04,  1.28],
    [-1.04, 1.04,  0.12], [ 1.04, 1.04,  0.12],
    [-0.88, 1.04, -1.86], [ 0.88, 1.04, -1.86]
  ];
  const cFaces = [
    [0, 1, 7, 6], [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
    [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(cVerts, cFaces, matTurret, 0.26));

  // Side Turret Stowage Bins, Rear Radio Box, 12x Smoke Dischargers, Vision Cupola, Active IR Searchlight
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.24, 0.46, 1.56, matHull, sx * 1.24, 0.58, -0.82));
    TM.addSmokeCluster(tankTurretPivot, matSteelDk, sx, 1.02, 0.86, 1.06, 6);
  }
  tankTurretPivot.add(TM.makeBox(1.42, 0.46, 0.42, matHull, 0, 0.62, -2.18)); // Rear bustle stowage bin
  tankTurretPivot.add(TM.makeBox(0.42, 0.36, 0.38, matDark, -0.68, 1.24, 0.86)); // Active IR Searchlight!
  tankTurretPivot.add(TM.makeBox(0.32, 0.26, 0.05, matGlass, -0.68, 1.24, 1.06));
  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurret, matGlass, matDark, 0.44, 1.04, -0.35, 0.34, 0.22, 6);
  const ant1 = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.78, 1.06, -1.68, 2.55);
  const ant2 = TM.addWhipAntenna(tankTurretPivot, matSteelDk,  0.78, 1.06, -1.68, 2.55);

  // Canvas Mantlet Cover + .50 Cal Ranging MG + 5.58m 105mm L7A1
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.56, 1.44);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(1.16, 0.52, 0.44, matCanvas, 0, 0, 0.08));
  tankGunPitch.add(TM.makeCyl(0.028, 0.032, 1.15, 8, matSteelDk, 0.34, 0.04, 0.72, Math.PI * 0.5, 0, 0)); // .50 cal ranging MG!

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.132, 0.054, 1.40, matTurret, 14));
  const brl105 = TM.makeHollow(0.095, 0.054, 4.30, matMainBarrelHot, 14);
  brl105.position.z = 1.30;
  tankBarrelSlide.add(brl105);
  tankBarrelSlide.add(TM.makeBore(0.054, 5.20, 0.40));
  const evac105 = TM.makeHollow(0.165, 0.094, 0.74, matTurret, 14);
  evac105.position.set(0, 0.02, 2.82);
  tankBarrelSlide.add(evac105);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.75);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.66, 2.7, 10), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.2;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.34, 0.04, 1.35);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matCanvas, matWood, matMainBarrelHot]);
  // Full 4-Man War Thunder Interior X-Ray (Meteor V12 + Rear Trans + Front Hull Rack — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.34, engH: 0.68, engL: 2.15, engY: 1.12, engZ: -2.02,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.56, driverY: 0.92, driverZ: 2.08,
    gunnerSide: 1, breechBaseZ: -0.58, shellLen: 0.84,
    // Historical Centurion Mk 13: massive front-left hull main bin beside driver + hull floor stowage
    hullRacks: [
      { x: -0.86, y: 0.88, z: 2.02, count: 28, cols: 7, dx: 0.11, dy: 0.11, len: 0.88 },
      { x: -0.48, y: 0.68, z: 0.35, count: 12, cols: 4, dx: 0.12, dy: 0.10, len: 0.88 }
    ],
    turretRacks: [
      { x: -0.36, y: 0.28, z: -1.16, count: 6, cols: 3, dx: 0.13, dy: 0.12, len: 0.88 }
    ]
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.36, trackW: 0.62, matTrack, matGrouser: matSteelDk, zF: 3.26, zFN: 3.58, zR: -3.26, zRT: -3.58, yTop: 1.18, yFrontBot: 0.44, yRearBot: 0.44 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.36, trackW: 0.62, matTrack, matGrouser: matSteelDk, zF: 3.26, zFN: 3.58, zR: -3.26, zRT: -3.58, yTop: 1.18, yFrontBot: 0.44, yRearBot: 0.44 }),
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
  KK.CockpitBuilder.registerConfig("tm_centurion_mk13", { arch: "military", style: "military_apc", rhd: true, beltY: 1.75, roofY: 2.20, seatZ: -1.25, yFloor: 1.02, cabW: 1.98, windZ: 2.05, windY: 1.80, windTilt: -0.22, special: "t72_periscope" });
}
