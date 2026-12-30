// ============================================================================
// T-34/85 (Model 1944) — War-Thunder 1:1 Museum Blueprint v2
// Exact Real-World Dimensions: 6.10m Hull L × 3.00m W × 2.72m Total H (4.64m 85mm)
// • 60° Sloped Glacis + 40° Side Sponsons + External MDSh Fuel Drums + Tow Cables
// • Smooth Cast 3-Man 85mm Turret w/ Dual Ventilator Domes & Vision Cupola
// • Full 5-Man War Thunder Interior X-Ray (Rear V-2-34 + Rear Trans — ZERO Autoloader!)
// ============================================================================
KK.VehicleBuilder.registerCar("tm_t34_85", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "T-34-85";
  hlY = 1.40; hlZ = 2.66; hlSpread = 0.84; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("soviet_4bo", 194402);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matNum = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("24", "#3f4d34", "#f0ece0", null),
    roughness: 0.72, metalness: 0.16
  });

  // 1. EXACT 1:1 6.10m × 3.00m T-34/85 HULL (Hull Roof y = 1.66m!)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.52, 0.46);
  lowerShape.lineTo( 2.48, 0.46);
  lowerShape.lineTo( 3.05, 1.02); // Exact 6.10m nose beak!
  lowerShape.lineTo(-3.04, 1.02);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 1.76, matDark, 0.02, 0.02));

  const hVerts = [
    [-1.48, 1.02,  3.05], [ 1.48, 1.02,  3.05],
    [-1.50, 1.02,  1.56], [ 1.50, 1.02,  1.56],
    [-1.50, 1.02, -3.05], [ 1.50, 1.02, -3.05],
    [-1.04, 1.66,  1.58], [ 1.04, 1.66,  1.58],
    [-1.04, 1.66, -2.44], [ 1.04, 1.66, -2.44]
  ];
  const hFaces = [
    [0, 1, 7, 6], [6, 7, 9, 8], [4, 8, 9, 5],
    [0, 6, 2], [2, 6, 8, 4], [1, 3, 7], [3, 5, 9, 7],
    [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  chassis.add(this._buildFacetedMesh(hVerts, hFaces, matHull, 0.25));

  // External Cylindrical Side Fuel Drums, Spare Track Bars, Tow Hooks, Bow DT MG, Engine Grilles
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeCyl(0.19, 0.19, 0.98, 12, matHull, sx * 1.42, 1.38, -1.78, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.19, 0.19, 0.98, 12, matHull, sx * 1.42, 1.38, -0.66, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.58, 0.05, 5.85, matHull, sx * 1.22, 1.04, 0.00));
    chassis.add(TM.makeCyl(0.08, 0.09, 0.42, 8, matSteelDk, sx * 0.46, 1.42, -2.92, -0.58, 0, 0)); // Twin rear exhausts
  }
  TM.addTowShackles(chassis, matSteel, 0.92, 1.04, 3.08, 1);
  TM.addTowShackles(chassis, matSteel, 0.92, 1.08, -3.08, -1);
  TM.addTowCable(chassis, matSteelDk, 1.46, 1.12, -2.20, 1.85);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.46, 1.14, 0.45);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 1.72, 1.86, 1.68, -1.42, 6);
  // Driver Hatch + Bow DT-29 MG Ball Mount + Spare Track Bar across glacis
  chassis.add(TM.makeBox(0.48, 0.08, 0.46, matDark, -0.46, 1.42, 2.18, 0.42, 0, 0));
  chassis.add(TM.makeCyl(0.10, 0.12, 0.16, 10, matSteelDk, 0.48, 1.42, 2.22, Math.PI * 0.5 - 0.42, 0, 0));
  chassis.add(TM.makeCyl(0.02, 0.024, 0.46, 8, matSteelDk, 0.48, 1.44, 2.46, Math.PI * 0.5, 0, 0));
  for (let t = -2; t <= 2; t++) {
    chassis.add(TM.makeBox(0.32, 0.07, 0.24, matTrack, t * 0.36, 1.16, 2.74, 0.42, 0, 0));
  }
  chassis.add(TM.makeCyl(0.095, 0.095, 0.18, 10, matDark, -0.84, 1.40, 2.52, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeCyl(0.075, 0.075, 0.04, 10, matHeadlightL, -0.84, 1.40, 2.62, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeBox(0.18, 0.09, 0.06, matTaillightL, -0.94, 1.34, -2.84));
  chassis.add(TM.makeBox(0.18, 0.09, 0.06, matTaillightR,  0.94, 1.34, -2.84));

  // 2. LIVE CHRISTIE CLOSED-LOOP TRACKS & BIG SPOKED ROADWHEELS
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.22;
    const spr = TM.makeCyl(0.37, 0.37, 0.52, 14, matSteel, tx, 0.78, -2.68, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.35, 0.35, 0.50, 14, matSteelDk, tx, 0.78,  2.68, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 5; w++) {
      const wz = -2.12 + w * 1.06;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, wz);
      wg.userData.wheelR = 0.41;
      wg.add(TM.makeCyl(0.41, 0.41, 0.48, 16, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.34, 0.34, 0.51, 14, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.12, 0.12, 0.54, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. AUTHENTIC 1944 FACTORY-183 SLOPED CAST T-34/85 TURRET (Total Height 2.72m!) + 4.64m 85mm ZiS-S-53
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.66, 0.34);
  chassis.add(tankTurretPivot);

  // Turret ring race collar
  tankTurretPivot.add(TM.makeCyl(1.04, 1.12, 0.10, 20, matSteelDk, 0, 0.04, 0));

  // True 3D sloped cast T-34/85 hexagonal/teardrop turret: wide lower skirt (2.18m) tapering steeply inward (~24 deg) to compact flat roof (1.44m)
  const turVerts = [
    // Bottom ring (y = 0.08) — wide cast base with pinched nose & overhanging bustle
    [-0.50, 0.08,  1.24], [ 0.50, 0.08,  1.24], // 0, 1: narrow front nose base
    [-1.08, 0.08,  0.42], [ 1.08, 0.08,  0.42], // 2, 3: wide front cheek base
    [-1.04, 0.08, -0.58], [ 1.04, 0.08, -0.58], // 4, 5: mid-rear base
    [-0.78, 0.22, -1.58], [ 0.78, 0.22, -1.58], // 6, 7: overhanging rear bustle bottom
    // Roof ring (y = 0.86) — noticeably narrower sloped-in cast roof
    [-0.42, 0.84,  1.06], [ 0.42, 0.84,  1.06], // 8, 9: narrow front roof brow
    [-0.74, 0.86,  0.34], [ 0.74, 0.86,  0.34], // 10, 11: sloped-in cheek roof
    [-0.72, 0.86, -0.54], [ 0.72, 0.86, -0.54], // 12, 13: mid-rear roof
    [-0.56, 0.84, -1.48], [ 0.56, 0.84, -1.48]  // 14, 15: rear bustle roof
  ];
  const turFaces = [
    [0, 1, 9, 8],       // Front mantlet face
    [0, 8, 10, 2],      // Left front cheek (steeply sloped)
    [2, 10, 12, 4],     // Left mid flank
    [4, 12, 14, 6],     // Left bustle flank
    [1, 3, 11, 9],      // Right front cheek
    [3, 5, 13, 11],     // Right mid flank
    [5, 7, 15, 13],     // Right bustle flank
    [6, 14, 15, 7],     // Rear bustle plate
    [8, 9, 11, 10],     // Front roof
    [10, 11, 13, 12],   // Mid roof
    [12, 13, 15, 14],   // Rear roof
    [0, 2, 3, 1], [2, 4, 5, 3], [4, 6, 7, 5] // Underside
  ];
  tankTurretPivot.add(this._buildFacetedMesh(turVerts, turFaces, matTurret, 0.25));

  // Distinctive bulging cast Soviet side turret blisters + pistol ports + handrails + tactical number "24"
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.04, 0.28, 0.64, matNum, sx * 0.90, 0.48, -0.14, 0, 0, sx * 0.34));
    tankTurretPivot.add(TM.makeCyl(0.045, 0.045, 0.06, 8, matDark, sx * 0.88, 0.50, -0.78, 0, 0, Math.PI * 0.5)); // Pistol port
    tankTurretPivot.add(TM.makeCyl(0.016, 0.016, 1.05, 6, matSteelDk, sx * 0.86, 0.72, -0.28, Math.PI * 0.5, 0, 0)); // Desantniki handrail
  }

  // Tall Cast 1944 Soviet Commander Cupola (aft-left) + Loader Hatch (front-right) + Twin Rear Mushroom Ventilators + Whip Antenna
  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurret, matGlass, matDark, -0.30, 0.86, -0.44, 0.34, 0.24, 5);
  tankTurretPivot.add(TM.makeCyl(0.24, 0.26, 0.06, 12, matDark, 0.32, 0.88, -0.05)); // Loader circular hatch
  tankTurretPivot.add(TM.makeCyl(0.11, 0.13, 0.09, 10, matTurret,  0.28, 0.90, -0.96)); // Rear ventilator dome 1
  tankTurretPivot.add(TM.makeCyl(0.11, 0.13, 0.09, 10, matTurret, -0.24, 0.90, -1.14)); // Rear ventilator dome 2
  const ant = TM.addWhipAntenna(tankTurretPivot, matSteelDk, 0.54, 0.86, -0.68, 2.35);

  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.46, 1.24);
  tankTurretPivot.add(tankGunPitch);
  // Iconic T-34/85 cast S-53 rounded-box mantlet collar + armored recuperator shroud
  tankGunPitch.add(TM.makeBox(0.84, 0.44, 0.26, matTurret, 0, 0, 0.04));
  tankGunPitch.add(TM.makeCyl(0.22, 0.24, 0.82, 12, matTurret, 0, 0, 0.12, 0, 0, Math.PI * 0.5));
  tankGunPitch.add(TM.makeCyl(0.024, 0.024, 0.46, 6, matSteelDk, 0.26, 0, 0.34, Math.PI * 0.5, 0, 0)); // Coax DTM MG barrel

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.125, 0.045, 1.12, matTurret, 12));
  const brl85 = TM.makeHollow(0.082, 0.045, 3.68, matMainBarrelHot, 12);
  brl85.position.z = 1.02;
  tankBarrelSlide.add(brl85);
  tankBarrelSlide.add(TM.makeBore(0.045, 4.55, 0.25));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 4.82);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.5, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.1;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.68, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.26, 0, 0.95);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matNum, matMainBarrelHot]);
  // Full 5-Man War Thunder Interior X-Ray (Rear V-2-34 + Rear Trans + Floor/Bustle Racks — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.24, engH: 0.62, engL: 1.65, engY: 1.02, engZ: -1.42,
    frontTrans: false,
    hasBowGunner: true, driverX: -0.48, driverY: 0.86, driverZ: 1.62,
    gunnerSide: -1, breechBaseZ: -0.48, shellLen: 0.68, caliberMm: 85,
    // Historical T-34-85: floor ammo suitcases beneath turret + 16-round rear turret bustle ready rack
    hullRacks: [
      { x: -0.56, y: 0.68, z: 0.75, count: 16, cols: 8, dx: 0, dz: -0.18, rxStep: 0.14, rotY: Math.PI * 0.5, len: 0.68 },
      { x:  0.34, y: 0.68, z: 0.75, count: 16, cols: 8, dx: 0, dz: -0.18, rxStep: 0.14, rotY: Math.PI * 0.5, len: 0.68 }
    ],
    turretRacks: [
      { x: -0.44, y: 0.24, z: -0.96, count: 16, cols: 8, dx: 0.11, dy: 0.11, len: 0.68 }
    ]
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.22, trackW: 0.54, matTrack, matGrouser: matSteelDk, zF: 2.68, zFN: 2.98, zR: -2.68, zRT: -2.98, yTop: 1.04, yFrontBot: 0.44, yRearBot: 0.44 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.22, trackW: 0.54, matTrack, matGrouser: matSteelDk, zF: 2.68, zFN: 2.98, zR: -2.68, zRT: -2.98, yTop: 1.04, yFrontBot: 0.44, yRearBot: 0.44 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      ant.rotation.x = -(Math.sin(t * 2.8) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004));
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_t34_85", { arch: "military", style: "military_apc", rhd: false, beltY: 1.66, roofY: 2.12, seatZ: -1.10, yFloor: 0.96, cabW: 1.85, windZ: 1.65, windY: 1.72, windTilt: -0.22, special: "t72_periscope" });
}
