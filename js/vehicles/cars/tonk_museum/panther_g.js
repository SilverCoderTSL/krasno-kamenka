// ============================================================================
// PzKpfw V Panther Ausf. G (1944) — War-Thunder 1:1 Museum Blueprint v2
// Exact Real-World Dimensions: 6.87m Hull L × 3.27m W × 2.99m Total H (5.25m L/70)
// • 55° Glacis + 30° Sloped Sides + Outward-Overhanging Rear w/ Stowage Boxes
// • 25° Sloped Hexagonal Turret w/ Anti-Shot-Trap Chin Mantlet & Vision Cupola
// • Full 5-Man War Thunder Interior X-Ray (Front Trans + Driveshaft + Sponson Racks)
// ============================================================================
KK.VehicleBuilder.registerCar("tm_panther_g", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "PANTHER G";
  hlY = 1.56; hlZ = 3.24; hlSpread = 1.08; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("panther_3t", 194405);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matNum = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("421", "#b8a26d", "#22201c", "#f0ece0"),
    roughness: 0.72, metalness: 0.16
  });

  // 1. EXACT 1:1 6.87m × 3.27m PANTHER AUSF. G HULL (Hull Roof y = 1.94m!)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.82, 0.54);
  lowerShape.lineTo( 2.62, 0.54);
  lowerShape.lineTo( 3.44, 1.18); // Exact 6.87m Panther nose beak!
  lowerShape.lineTo( 3.44, 1.24);
  lowerShape.lineTo(-3.08, 1.24);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 1.92, matDark, 0.02, 0.02));

  const hVerts = [
    [-1.62, 1.20,  3.44], [ 1.62, 1.20,  3.44],
    [-1.64, 1.20,  1.96], [ 1.64, 1.20,  1.96],
    [-1.64, 1.20, -3.02], [ 1.64, 1.20, -3.02],
    [-1.28, 1.94,  1.96], [ 1.28, 1.94,  1.96],
    [-1.28, 1.94, -3.43], [ 1.28, 1.94, -3.43] // Outward-overhanging Panther rear!
  ];
  const hFaces = [
    [0, 1, 7, 6], [6, 7, 9, 8], [4, 8, 9, 5],
    [0, 6, 2], [2, 6, 8, 4], [1, 3, 7], [3, 5, 9, 7],
    [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  chassis.add(this._buildFacetedMesh(hVerts, hFaces, matHull, 0.25));

  // Side Schürzen Skirts, Tow Cables, Pioneer Tools, Rear Stowage Boxes & Twin Exhausts
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.70, 0.06, 6.45, matHull, sx * 1.32, 1.22, 0.00));
    for (let s = -2; s <= 2; s++) {
      chassis.add(TM.makeBox(0.05, 0.46, 1.12, matHull, sx * 1.67, 1.00, s * 1.18));
    }
    chassis.add(TM.makeBox(0.46, 0.42, 0.34, matHull, sx * 0.94, 1.54, -3.38)); // Rear flanking stowage boxes!
    chassis.add(TM.makeCyl(0.11, 0.13, 0.92, 10, matSteelDk, sx * 0.38, 1.44, -3.28, -0.44, 0, 0));
  }
  TM.addTowShackles(chassis, matSteel, 1.08, 1.18, 3.46, 1);
  TM.addTowShackles(chassis, matSteel, 0.96, 1.22, -3.14, -1);
  TM.addTowCable(chassis, matSteelDk, 1.54, 1.54, -2.55, 1.35);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.54, 1.54, -0.85);
  // Bow MG34 Ball Mount + Driver Periscope + Engine Deck Cooling Fans
  chassis.add(TM.makeCyl(0.12, 0.14, 0.16, 12, matSteelDk, 0.64, 1.62, 2.66, Math.PI * 0.5 - 0.55, 0, 0));
  chassis.add(TM.makeBox(0.44, 0.12, 0.36, matDark, -0.58, 1.98, 1.72));
  chassis.add(TM.makeBox(0.28, 0.05, 0.05, matGlass, -0.58, 2.00, 1.90));
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.26, 2.38, 1.96, -1.92, 6);
  for (const fx of [-0.58, 0.58]) {
    chassis.add(TM.makeCyl(0.36, 0.36, 0.05, 14, matSteelDk, fx, 2.01, -1.36));
    chassis.add(TM.makeCyl(0.36, 0.36, 0.05, 14, matSteelDk, fx, 2.01, -2.38));
  }
  chassis.add(TM.makeCyl(0.10, 0.10, 0.18, 10, matDark, -1.08, 1.56, 3.12, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, matHeadlightL, -1.08, 1.56, 3.22, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeBox(0.18, 0.09, 0.06, matTaillightL, -1.08, 1.52, -3.38));
  chassis.add(TM.makeBox(0.18, 0.09, 0.06, matTaillightR,  1.08, 1.52, -3.38));

  // 2. LIVE CLOSED-LOOP 660mm TRACKS & INTERLEAVED SCHACHTELLAUFWERK ROADWHEELS
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.32;
    const spr = TM.makeCyl(0.40, 0.40, 0.62, 14, matSteel, tx, 0.82, 3.04, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.36, 0.36, 0.60, 14, matSteelDk, tx, 0.78, -2.96, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 8; w++) {
      const wz = -2.42 + w * 0.691;
      const xOff = (w % 2 === 0) ? sx * 0.11 : -sx * 0.08;
      const wg = new THREE.Group();
      wg.position.set(tx + xOff, 0.46, wz);
      wg.userData.wheelR = 0.41;
      wg.add(TM.makeCyl(0.41, 0.41, 0.22, 16, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.34, 0.34, 0.25, 14, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.12, 0.12, 0.28, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. 25° SLOPED HEXAGONAL PANTHER AUSF. G TURRET (Total H 2.99m!) + 5.25m 75mm L/70
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.94, 0.16);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.18, 1.26, 0.10, 20, matSteelDk, 0, 0.04, 0));
  const pVerts = [
    [-0.80, 0.08,  1.38], [ 0.80, 0.08,  1.38],
    [-1.24, 0.08,  0.22], [ 1.24, 0.08,  0.22],
    [-1.06, 0.08, -1.84], [ 1.06, 0.08, -1.84],
    [-0.58, 0.90,  1.22], [ 0.58, 0.90,  1.22],
    [-0.88, 0.90,  0.14], [ 0.88, 0.90,  0.14],
    [-0.74, 0.90, -1.54], [ 0.74, 0.90, -1.54]
  ];
  const pFaces = [
    [0, 1, 7, 6], [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
    [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(pVerts, pFaces, matTurret, 0.26));

  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurret, matGlass, matDark, -0.44, 0.90, -0.34, 0.34, 0.22, 7);
  const ant = TM.addWhipAntenna(tankTurretPivot, matSteelDk, 0.62, 0.92, -1.36, 2.45);
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.04, 0.32, 0.88, matNum, sx * 1.02, 0.50, -0.58, 0, sx * 0.08, sx * 0.38));
    // Spare track links hung on rear turret flanks
    for (let st = 0; st < 2; st++) {
      tankTurretPivot.add(TM.makeBox(0.06, 0.44, 0.32, matTrack, sx * (0.98 - st * 0.04), 0.48, -1.16 - st * 0.36, 0, sx * 0.08, sx * 0.38));
    }
  }

  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.48, 1.36);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeCyl(0.34, 0.34, 1.34, 16, matTurret, 0, 0.04, 0.08, 0, 0, Math.PI * 0.5));
  tankGunPitch.add(TM.makeBox(1.30, 0.24, 0.34, matTurret, 0, -0.22, 0.16, 0.28, 0, 0)); // Anti-shot-trap Chin!

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.115, 0.040, 1.18, matTurret, 12));
  const brl75 = TM.makeHollow(0.074, 0.040, 4.18, matMainBarrelHot, 12);
  brl75.position.z = 1.08;
  tankBarrelSlide.add(brl75);
  tankBarrelSlide.add(TM.makeBore(0.040, 5.10, 0.30));
  TM.addBaffledMuzzleBrake(tankBarrelSlide, matSteelDk, matTrack, 0.145, 0.048, 0.46, 5.20);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.82);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.58, 2.45, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.1;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.68, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.24, 0, 0.95);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matNum, matMainBarrelHot]);
  // Full 5-Man War Thunder Interior X-Ray (Front Trans + Driveshaft + Sponson Racks — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.32, engH: 0.72, engL: 1.88, engY: 1.24, engZ: -1.85,
    frontTrans: true, frontTransZ: 2.45,
    hasBowGunner: true, driverX: -0.56, driverY: 1.02, driverZ: 1.65,
    gunnerSide: -1, breechBaseZ: -0.54, shellLen: 0.78, caliberMm: 75,
    // Historical Panther Ausf. G: 79-82 rounds lining BOTH entire hull sponsons (no turret bustle rack!)
    hullRacks: [
      { x: -1.16, y: 1.20, z: 1.32, count: 28, cols: 14, dx: 0, dz: -0.18, dy: 0.12, rotY: Math.PI * 0.5, len: 0.78 },
      { x:  1.16, y: 1.20, z: 1.32, count: 28, cols: 14, dx: 0, dz: -0.18, dy: 0.12, rotY: Math.PI * 0.5, len: 0.78 },
      { x: -0.45, y: 0.72, z: 0.20, count: 6,  cols: 3,  dx: 0.12, dy: 0.10, len: 0.78 }
    ],
    turretRacks: []
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.32, trackW: 0.66, matTrack, matGrouser: matSteelDk, zF: 3.04, zFN: 3.38, zR: -2.96, zRT: -3.28, yTop: 1.18, yFrontBot: 0.45, yRearBot: 0.45 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.32, trackW: 0.66, matTrack, matGrouser: matSteelDk, zF: 3.04, zFN: 3.38, zR: -2.96, zRT: -3.28, yTop: 1.18, yFrontBot: 0.45, yRearBot: 0.45 }),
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
  KK.CockpitBuilder.registerConfig("tm_panther_g", { arch: "military", style: "military_apc", rhd: false, beltY: 1.92, roofY: 2.36, seatZ: -1.25, yFloor: 1.10, cabW: 1.98, windZ: 2.02, windY: 1.96, windTilt: -0.22, special: "t72_periscope" });
}
