// ============================================================================
// PzKpfw VI Tiger I Ausf. H1 "Tiger 131" (1943) — War-Thunder 1:1 Blueprint v2
// Exact Real-World Dimensions: 6.31m Hull L × 3.56m W × 2.93m Total H (4.93m 88mm)
// • Pure 1943 Tunisia RAL 8000 Dunkelgelb, Feifel Filters, Bosch Lamps, Tow Cables
// • Horseshoe Turret w/ Stenciled "131", Early Drum Cupola, Rommelkiste, 88mm L/56
// • Full 5-Man War Thunder Interior X-Ray (Front Trans + Driveshaft + Sponson Racks)
// ============================================================================
KK.VehicleBuilder.registerCar("tm_tiger_131", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "TIGER 131";
  hlY = 1.92; hlZ = 2.86; hlSpread = 1.48; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("dunkelgelb", 1943131);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const mat131 = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("131", "#b5a06d", "#1e1d19", "#f4efe0"),
    roughness: 0.72, metalness: 0.16
  });

  // 1. EXACT 1:1 6.31m × 3.56m 1943 TIGER I HULL (Hull Roof y = 1.86m!)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-3.04, 0.52);
  lowerShape.lineTo( 2.66, 0.52);
  lowerShape.lineTo( 3.16, 1.06); // Exact 6.31m stepped Tiger I nose!
  lowerShape.lineTo( 2.84, 1.24);
  lowerShape.lineTo(-3.14, 1.24);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 2.04, matDark, 0.02, 0.02));

  const upperShape = new THREE.Shape();
  upperShape.moveTo(-3.15, 1.22);
  upperShape.lineTo( 2.88, 1.22);
  upperShape.lineTo( 2.78, 1.86); // Iconic 100mm vertical driver plate!
  upperShape.lineTo(-3.06, 1.86);
  upperShape.closePath();
  chassis.add(this._extrudeSideProfile(upperShape, 3.56, matHull, 0.02, 0.02));

  // Driver Armored Visor + Bow MG34 Ball Mount + Tow Shackles + Tow Cables + Pioneer Tools
  chassis.add(TM.makeBox(0.54, 0.16, 0.12, matDark, -0.78, 1.62, 2.88));
  chassis.add(TM.makeBox(0.34, 0.05, 0.04, matGlass, -0.78, 1.62, 2.94));
  chassis.add(TM.makeCyl(0.14, 0.16, 0.16, 12, matSteelDk, 0.78, 1.58, 2.88, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeCyl(0.022, 0.026, 0.44, 8, matSteelDk, 0.78, 1.58, 3.08, Math.PI * 0.5, 0, 0));
  // Spare track bar across lower bow plate + S-mine dischargers on hull corners
  for (let t = -2; t <= 2; t++) {
    chassis.add(TM.makeBox(0.38, 0.16, 0.08, matTrack, t * 0.44, 1.18, 3.02, 0.48, 0, 0));
  }
  TM.addTowShackles(chassis, matSteel, 1.14, 1.08, 3.18, 1);
  TM.addTowShackles(chassis, matSteel, 1.16, 1.26, -3.18, -1);
  TM.addTowCable(chassis, matSteelDk,  1.80, 1.66, -2.55, 2.15);
  TM.addTowCable(chassis, matSteelDk, -1.80, 1.66, -2.55, 2.15);
  TM.addPioneerTools(chassis, matWood, matSteelDk, 0.0, 1.88, 2.48);

  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.80, 0.06, 6.20, matHull, sx * 1.44, 1.20, 0.00));
    chassis.add(TM.makeBox(0.80, 0.06, 0.48, matHull, sx * 1.44, 1.12, 3.24, 0.40, 0, 0));
    // Early-1943 Tiger 131 Roof-Corner Bosch Headlamps!
    const hlM = sx < 0 ? matHeadlightL : matHeadlightR;
    chassis.add(TM.makeCyl(0.10, 0.10, 0.18, 10, matDark, sx * 1.48, 1.94, 2.68, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, hlM, sx * 1.48, 1.94, 2.78, Math.PI * 0.5, 0, 0));
  }
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.96, 2.25, 1.88, -1.86, 6);
  for (const sx of [-0.58, 0.58]) {
    chassis.add(TM.makeCyl(0.14, 0.15, 1.04, 10, matSteelDk, sx, 1.52, -3.22));
    chassis.add(TM.makeBox(0.36, 0.90, 0.24, matHull, sx, 1.50, -3.28));
    chassis.add(TM.makeCyl(0.22, 0.22, 0.74, 12, matHull, sx * 2.12, 1.58, -3.18)); // Feifel canisters!
  }
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightL, -1.36, 1.46, -3.16));
  chassis.add(TM.makeBox(0.20, 0.09, 0.06, matTaillightR,  1.36, 1.46, -3.16));

  // 2. LIVE CLOSED-LOOP 740mm TRACKS & INTERLEAVED SCHACHTELLAUFWERK ROADWHEELS
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.44;
    const spr = TM.makeCyl(0.40, 0.40, 0.66, 14, matSteel, tx, 0.80, 2.86, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.37, 0.37, 0.64, 14, matSteelDk, tx, 0.78, -2.84, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 8; w++) {
      const wz = -2.32 + w * 0.663;
      const xOff = (w % 2 === 0) ? sx * 0.13 : -sx * 0.09;
      const wg = new THREE.Group();
      wg.position.set(tx + xOff, 0.46, wz);
      wg.userData.wheelR = 0.41;
      wg.add(TM.makeCyl(0.41, 0.41, 0.22, 16, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.34, 0.34, 0.25, 14, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.13, 0.13, 0.29, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. PURE 1943 HORSESHOE TIGER 131 TURRET (Total H 2.93m!) + 4.93m 88mm KwK 36 L/56
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.86, 0.18);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.34, 1.42, 0.12, 20, matSteelDk, 0, 0.05, 0));
  const tigerTurShape = new THREE.Shape();
  tigerTurShape.moveTo(-1.14,  1.28);
  tigerTurShape.lineTo( 1.14,  1.28);
  tigerTurShape.lineTo( 1.36,  0.42);
  tigerTurShape.absarc(0, -0.14, 1.36, 0, Math.PI, true);
  tigerTurShape.lineTo(-1.14,  1.28);
  tigerTurShape.closePath();
  const tigerTurGeo = new THREE.ExtrudeGeometry(tigerTurShape, { depth: 0.84, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
  tigerTurGeo.rotateX(Math.PI * 0.5);
  const tigerTurCore = new THREE.Mesh(tigerTurGeo, matTurret);
  tigerTurCore.position.set(0, 0.94, 0);
  tigerTurCore.castShadow = true; tigerTurCore.receiveShadow = true;
  tankTurretPivot.add(tigerTurCore);

  // Sloped Forward Roof Cap + Early Drum Cupola w/ Vision Slits + Loader Hatch + Rommelkiste + "131"
  tankTurretPivot.add(TM.makeBox(2.22, 0.10, 0.84, matTurret, 0, 0.95, 0.86, 0.12, 0, 0));
  tankTurretPivot.add(TM.makeBox(1.48, 0.52, 0.56, matHull, 0, 0.60, -1.72));
  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurret, matGlass, matDark, -0.54, 0.96, -0.34, 0.36, 0.32, 5);
  tankTurretPivot.add(TM.makeCyl(0.24, 0.25, 0.06, 12, matDark, 0.44, 0.98, -0.22));
  const ant = TM.addWhipAntenna(tankTurretPivot, matSteelDk, 0.84, 0.98, -1.16, 2.45);
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.04, 0.42, 0.96, mat131, sx * 1.40, 0.56, 0.15));
    // Early-1943 3-tube Nebelkerzen smoke candle rack on turret cheeks
    TM.addSmokeCluster(tankTurretPivot, matSteelDk, sx, 1.24, 0.72, 0.92, 3);
  }

  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.50, 1.34);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(2.02, 0.56, 0.40, matTurret, 0, 0, 0.05));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.155, 0.052, 1.24, matTurret, 14));
  const brl88 = TM.makeHollow(0.100, 0.052, 3.85, matMainBarrelHot, 14);
  brl88.position.z = 1.14;
  tankBarrelSlide.add(brl88);
  tankBarrelSlide.add(TM.makeBore(0.052, 4.75, 0.40));
  TM.addBaffledMuzzleBrake(tankBarrelSlide, matSteelDk, matTrack, 0.175, 0.062, 0.52, 4.92);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.60);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.75, 10), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.25;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.68, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.28, 0, 0.95);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, mat131, matMainBarrelHot]);
  // Full 5-Man War Thunder Interior X-Ray (Front Trans + Driveshaft + Sponson 88mm Racks — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.42, engH: 0.72, engL: 1.92, engY: 1.22, engZ: -1.86,
    frontTrans: true, frontTransZ: 2.32,
    hasBowGunner: true, driverX: -0.68, driverY: 1.04, driverZ: 1.72,
    gunnerSide: -1, breechBaseZ: -0.58, shellLen: 0.80, caliberMm: 88,
    // Historical Tiger I: 92 rounds stowed horizontally along BOTH hull sponsons & floor (zero turret rack!)
    hullRacks: [
      { x: -1.34, y: 1.24, z: 1.28, count: 24, cols: 12, dx: 0, dz: -0.20, dy: 0.13, rotY: Math.PI * 0.5, len: 0.82 },
      { x:  1.34, y: 1.24, z: 1.28, count: 24, cols: 12, dx: 0, dz: -0.20, dy: 0.13, rotY: Math.PI * 0.5, len: 0.82 },
      { x: -0.52, y: 0.74, z: 0.10, count: 8,  cols: 4,  dx: 0.12, dy: 0.11, len: 0.82 }
    ],
    turretRacks: []
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.44, trackW: 0.74, matTrack, matGrouser: matSteelDk, zF: 2.86, zFN: 3.18, zR: -2.84, zRT: -3.16, yTop: 1.15, yFrontBot: 0.45, yRearBot: 0.45 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.44, trackW: 0.74, matTrack, matGrouser: matSteelDk, zF: 2.86, zFN: 3.18, zR: -2.84, zRT: -3.16, yTop: 1.15, yFrontBot: 0.45, yRearBot: 0.45 }),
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
  KK.CockpitBuilder.registerConfig("tm_tiger_131", { arch: "military", style: "military_apc", rhd: false, beltY: 1.84, roofY: 2.30, seatZ: -1.35, yFloor: 1.08, cabW: 2.05, windZ: 2.05, windY: 1.90, windTilt: -0.20, special: "t72_periscope" });
}
