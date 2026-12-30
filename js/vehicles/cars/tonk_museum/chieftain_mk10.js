// ============================================================================
// FV4201 Chieftain Mk 10 "Stillbrew" (1980s) — War-Thunder 1:1 Blueprint v2
// Exact Real-World Dimensions: 7.52m Hull L × 3.50m W × 2.90m Total H (6.60m L11A5)
// • Razor-Steep 72° Glacis Hull + Full Bazooka Skirts + Rear Stowage & Tow Gear
// • Cast Turtle-Shell Turret w/ Bolted Stillbrew Composite Cheeks & Left IR Box
// • Full 4-Man War Thunder Interior X-Ray (Leyland L60 + Rear Trans — ZERO Autoloader!)
// ============================================================================
KK.VehicleBuilder.registerCar("tm_chieftain_mk10", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "CHIEF MK10";
  hlY = 1.46; hlZ = 3.56; hlSpread = 1.30; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("brit_green", 198010);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // 1. EXACT 1:1 7.52m × 3.50m CHIEFTAIN MK 10 HULL (Hull Roof y = 1.68m!)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.40, 0.48);
  hullShape.lineTo( 2.96, 0.48);
  hullShape.lineTo( 3.76, 1.04); // Exact 7.52m razor-low Chieftain nose!
  hullShape.lineTo( 1.82, 1.68); // Extreme 72° sloped upper glacis!
  hullShape.lineTo(-3.68, 1.68);
  hullShape.lineTo(-3.76, 1.12);
  hullShape.closePath();
  chassis.add(this._extrudeSideProfile(hullShape, 2.24, matHull, 0.02, 0.02));

  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.76, 0.07, 7.35, matHull, sx * 1.40, 1.24, 0.00));
    chassis.add(TM.makeBox(0.09, 0.66, 7.15, matHull, sx * 1.76, 0.94, 0.00));
    chassis.add(TM.makeBox(0.46, 0.24, 2.40, matHull, sx * 1.42, 1.38, -0.55));
    chassis.add(TM.makeBox(0.32, 0.22, 0.36, matSteelDk, sx * 0.88, 1.42, -3.76)); // Rear exhaust boxes
  }
  TM.addTowShackles(chassis, matSteel, 1.08, 1.04, 3.78, 1);
  TM.addTowShackles(chassis, matSteel, 1.08, 1.16, -3.78, -1);
  TM.addTowCable(chassis, matSteelDk, 0.0, 1.72, -3.52, -2.55);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.44, 1.52, 1.45);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.16, 2.65, 1.71, -2.08, 7);
  chassis.add(TM.makeBox(0.50, 0.12, 0.42, matDark, 0.0, 1.72, 2.02)); // Reclined center driver hatch!
  chassis.add(TM.makeBox(0.30, 0.05, 0.05, matGlass, 0.0, 1.74, 2.24));
  for (const [sx, hlM] of [[-1.30, matHeadlightL], [1.30, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.10, 0.10, 0.18, 10, matDark, sx, 1.46, 3.44, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, hlM, sx, 1.46, 3.54, Math.PI * 0.5, 0, 0));
  }
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightL, -1.32, 1.38, -3.76));
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightR,  1.32, 1.38, -3.76));

  // 2. LIVE CLOSED-LOOP TRACKS & 6 HORSTMANN ROADWHEELS PER SIDE
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.40;
    const spr = TM.makeCyl(0.39, 0.39, 0.60, 14, matSteel, tx, 0.80, -3.28, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.37, 0.37, 0.58, 14, matSteelDk, tx, 0.80,  3.28, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.65 + w * 1.06;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.46, wz);
      wg.userData.wheelR = 0.41;
      wg.add(TM.makeCyl(0.41, 0.41, 0.56, 14, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.32, 0.32, 0.59, 12, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.12, 0.12, 0.62, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. SLOPED CHIEFTAIN TURRET (Total H 2.90m!) + STILLBREW CHEEKS + 6.60m 120mm L11A5
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.68, 0.16);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.24, 1.30, 0.12, 20, matSteelDk, 0, 0.05, 0));
  const chVerts = [
    [-0.80, 0.08,  1.92], [ 0.80, 0.08,  1.92],
    [-1.46, 0.08,  0.44], [ 1.46, 0.08,  0.44],
    [-1.24, 0.08, -2.26], [ 1.24, 0.08, -2.26],
    [-0.66, 0.98,  1.38], [ 0.66, 0.98,  1.38],
    [-1.12, 0.98,  0.28], [ 1.12, 0.98,  0.28],
    [-0.98, 0.98, -2.02], [ 0.98, 0.98, -2.02]
  ];
  const chFaces = [
    [0, 1, 7, 6], [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
    [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(chVerts, chFaces, matTurret, 0.26));

  // Thick Bolted Mk 10 "Stillbrew" Composite Cheek Blocks + Rear Bustle Basket + Left IR Searchlight
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.32, 0.60, 1.32, matDark, sx * 1.04, 0.52, 1.16, 0.18, sx * 0.44, sx * 0.24));
    TM.addSmokeCluster(tankTurretPivot, matSteelDk, sx, 1.10, 0.80, 0.88, 6);
  }
  tankTurretPivot.add(TM.makeBox(1.86, 0.42, 0.52, matDark, 0, 0.64, -2.40)); // Rear bustle stowage basket
  tankTurretPivot.add(TM.makeBox(0.48, 0.44, 0.58, matDark, -1.30, 0.64, -0.35)); // Iconic Chieftain IR Searchlight!
  tankTurretPivot.add(TM.makeBox(0.36, 0.34, 0.05, matGlass, -1.30, 0.64, -0.04));
  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurret, matGlass, matDark, 0.46, 0.98, -0.38, 0.34, 0.22, 8);
  const ant1 = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.82, 1.00, -1.86, 2.55);
  const ant2 = TM.addWhipAntenna(tankTurretPivot, matSteelDk,  0.82, 1.00, -1.86, 2.55);

  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.52, 1.66);
  tankTurretPivot.add(tankGunPitch);

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.148, 0.062, 1.62, matTurret, 14));
  const brl120 = TM.makeHollow(0.106, 0.062, 5.10, matMainBarrelHot, 14);
  brl120.position.z = 1.52;
  tankBarrelSlide.add(brl120);
  tankBarrelSlide.add(TM.makeBore(0.062, 6.05, 0.45));
  const evac120 = TM.makeHollow(0.178, 0.104, 0.80, matTurret, 14);
  evac120.position.set(0, 0.02, 3.18);
  tankBarrelSlide.add(evac120);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 6.75);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.74, 3.0, 10), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.35;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.72, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.28, 0, 1.05);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matMainBarrelHot]);
  // Full 4-Man War Thunder Interior X-Ray (Leyland L60 + Rear Trans + Two-Piece 120mm Bins — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.44, engH: 0.68, engL: 2.18, engY: 1.10, engZ: -2.06,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.0, driverY: 0.86, driverZ: 2.02,
    gunnerSide: 1, breechBaseZ: -0.62, shellLen: 0.90, caliberMm: 120,
    // Historical Chieftain Mk 10: two-piece 120mm — pressurized wet propellant bins LOW in hull floor + projectile stowage
    hullRacks: [
      { x: -0.88, y: 0.72, z: 1.55, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.62 }, // Wet charge bin L
      { x:  0.46, y: 0.72, z: 1.55, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.62 }, // Wet charge bin R
      { x: -0.96, y: 0.94, z: 0.45, count: 12, cols: 6, dx: 0, dz: -0.18, dy: 0.12, rotY: Math.PI * 0.5, len: 0.68 }
    ],
    turretRacks: [
      { x: -0.48, y: 0.24, z: -1.24, count: 8, cols: 4, dx: 0.12, dy: 0.11, len: 0.64 } // Inert projectiles only
    ]
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.40, trackW: 0.64, matTrack, matGrouser: matSteelDk, zF: 3.28, zFN: 3.60, zR: -3.28, zRT: -3.60, yTop: 1.18, yFrontBot: 0.45, yRearBot: 0.45 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.40, trackW: 0.64, matTrack, matGrouser: matSteelDk, zF: 3.28, zFN: 3.60, zR: -3.28, zRT: -3.60, yTop: 1.18, yFrontBot: 0.45, yRearBot: 0.45 }),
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
  KK.CockpitBuilder.registerConfig("tm_chieftain_mk10", { arch: "military", style: "military_apc", rhd: true, beltY: 1.68, roofY: 2.14, seatZ: -1.30, yFloor: 1.00, cabW: 2.00, windZ: 2.05, windY: 1.74, windTilt: -0.22, special: "t72_periscope" });
}
