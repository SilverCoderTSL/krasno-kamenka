// ============================================================================
// M4A2(76)W HVSS Sherman "Fury" (1944) — War-Thunder 1:1 Museum Blueprint v2
// Exact Real-World Dimensions: 6.27m Hull L × 2.99m W × 2.97m Total H (3.96m 76mm)
// • 47° Welded Hull + Cast Final-Drive Nose + Side Log Armor + Spare Tracks
// • Cast Rounded T23 Turret + Vision Cupola + .50 Cal Pintle MG + Baffled Brake
// • Full 5-Man War Thunder Interior X-Ray (Front Trans + Driveshaft + Wet Racks)
// ============================================================================
KK.VehicleBuilder.registerCar("tm_sherman_fury", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "FURY 1944";
  hlY = 1.62; hlZ = 2.96; hlSpread = 1.04; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("olive_drab", 1944);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matFuryTex = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("★ FURY", "#495339", "#f2efe4", null),
    roughness: 0.72, metalness: 0.18
  });

  // 1. EXACT 1:1 6.27m × 2.99m SHERMAN HULL (Hull Roof y = 2.02m!)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.98, 0.44);
  lowerShape.lineTo( 2.52, 0.44);
  lowerShape.lineTo( 3.12, 0.96); // Cast 3-piece bolted final-drive differential nose!
  lowerShape.lineTo( 3.04, 1.24);
  lowerShape.lineTo(-3.12, 1.24);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 1.72, matDark, 0.02, 0.02));

  const upperShape = new THREE.Shape();
  upperShape.moveTo(-3.14, 1.20);
  upperShape.lineTo( 3.02, 1.20);
  upperShape.lineTo( 2.08, 2.02); // Authentic 47° sloped Sherman glacis!
  upperShape.lineTo(-3.04, 2.02);
  upperShape.closePath();
  chassis.add(this._extrudeSideProfile(upperShape, 2.84, matHull, 0.03, 0.03));

  // Driver & Bow-Gunner Raised Armored Hatches + Bow .30 Cal Ball Mount + Brush-Guarded Lamps
  for (const hx of [-0.68, 0.68]) {
    chassis.add(TM.makeBox(0.56, 0.14, 0.56, matHull, hx, 2.04, 1.82));
    chassis.add(TM.makeBox(0.24, 0.06, 0.08, matGlass, hx, 2.12, 2.06));
  }
  chassis.add(TM.makeCyl(0.11, 0.13, 0.18, 12, matSteelDk, 0.64, 1.56, 2.66, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeCyl(0.022, 0.026, 0.52, 8, matSteelDk, 0.64, 1.56, 2.86, Math.PI * 0.5, 0, 0));

  // Signature "Fury" Timber Logs, Spare Tracks, Sand-Shield Fenders, Tow Shackles & Pioneer Tools
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeCyl(0.11, 0.11, 3.65, 10, matWood, sx * 1.48, 1.50, -0.25, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.10, 0.10, 3.45, 10, matWood, sx * 1.48, 1.70, -0.30, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.66, 0.06, 5.75, matHull, sx * 1.18, 1.22, -0.02));
    chassis.add(TM.makeBox(0.64, 0.06, 0.44, matDark, sx * 1.18, 1.14, 2.98, 0.36, 0, 0));
  }
  TM.addTowShackles(chassis, matSteel, 0.92, 1.06, 3.14, 1);
  TM.addTowShackles(chassis, matSteel, 0.96, 1.14, -3.16, -1);
  TM.addTowCable(chassis, matSteelDk, 0.0, 2.06, -2.85, -1.65);
  TM.addPioneerTools(chassis, matWood, matSteelDk, -1.46, 1.88, -1.55);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.15, 2.10, 2.04, -1.85, 6);
  // Rear twin exhaust deflectors + spare track links on front lower glacis
  for (const sx of [-0.52, 0.52]) {
    chassis.add(TM.makeCyl(0.09, 0.10, 0.52, 10, matSteelDk, sx, 1.38, -3.18, -0.35, 0, 0));
  }
  for (let t = -2; t <= 2; t++) {
    chassis.add(TM.makeBox(0.32, 0.18, 0.08, matTrack, t * 0.38, 1.36, 2.86, 0.68, 0, 0));
  }

  for (const [sx, hlM] of [[-1.04, matHeadlightL], [1.04, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.095, 0.095, 0.16, 10, matDark, sx, 1.62, 2.74, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.075, 0.075, 0.04, 10, hlM, sx, 1.62, 2.83, Math.PI * 0.5, 0, 0));
  }
  chassis.add(TM.makeBox(0.18, 0.09, 0.06, matTaillightL, -1.06, 1.56, -3.15));
  chassis.add(TM.makeBox(0.18, 0.09, 0.06, matTaillightR,  1.06, 1.56, -3.15));

  // 2. LIVE CLOSED-LOOP HVSS TRACKS & 6 HVSS DUAL ROADWHEELS PER SIDE
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.18;
    const spr = TM.makeCyl(0.36, 0.36, 0.56, 14, matSteel, tx, 0.80, 2.68, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.34, 0.34, 0.54, 14, matSteelDk, tx, 0.78, -2.66, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.18 + w * 0.872;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.42, wz);
      wg.userData.wheelR = 0.36;
      wg.add(TM.makeCyl(0.36, 0.36, 0.54, 14, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.27, 0.27, 0.57, 12, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.11, 0.11, 0.60, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. CAST ROUNDED T23 76mm TURRET (Total Height 2.97m!) + .50 CAL PINTLE MG
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 2.02, 0.18);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.04, 1.10, 0.10, 20, matSteelDk, 0, 0.04, 0));
  const tShape = new THREE.Shape();
  tShape.moveTo(-0.80,  1.10);
  tShape.lineTo( 0.80,  1.10);
  tShape.quadraticCurveTo( 1.16,  0.38,  1.08, -0.46);
  tShape.quadraticCurveTo( 0.98, -1.48,  0.00, -1.56);
  tShape.quadraticCurveTo(-0.98, -1.48, -1.08, -0.46);
  tShape.quadraticCurveTo(-1.16,  0.38, -0.80,  1.10);
  tShape.closePath();
  const tGeo = new THREE.ExtrudeGeometry(tShape, { depth: 0.72, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 3 });
  tGeo.rotateX(Math.PI * 0.5);
  const tCore = new THREE.Mesh(tGeo, matTurret);
  tCore.position.set(0, 0.86, 0);
  tCore.castShadow = true; tCore.receiveShadow = true;
  tankTurretPivot.add(tCore);

  // Vision-Block Commander Cupola + Loader Oval Hatch + M2 .50 Cal Pintle MG + Whip Antenna
  TM.addCupolaWithVisionBlocks(tankTurretPivot, matTurret, matGlass, matDark, -0.34, 0.92, -0.32, 0.32, 0.22, 6);
  tankTurretPivot.add(TM.makeCyl(0.24, 0.25, 0.07, 12, matDark, 0.42, 0.96, -0.18));
  tankTurretPivot.add(TM.makeCyl(0.03, 0.03, 0.34, 6, matSteelDk, 0.18, 1.08, -0.92));
  tankTurretPivot.add(TM.makeBox(0.14, 0.15, 0.56, matSteelDk, 0.18, 1.26, -0.84));
  tankTurretPivot.add(TM.makeBox(0.14, 0.20, 0.26, matDark, 0.32, 1.24, -0.86)); // .50 cal ammo box
  tankTurretPivot.add(TM.makeCyl(0.022, 0.026, 1.02, 8, matSteelDk, 0.18, 1.28, -0.08, Math.PI * 0.5, 0, 0));
  const ant = TM.addWhipAntenna(tankTurretPivot, matSteelDk, -0.78, 0.94, -1.16, 2.35);
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.04, 0.32, 0.92, matFuryTex, sx * 1.14, 0.52, -0.18));
  }

  // Exact 3.96m 76mm M1A2 Gun w/ Double-Baffle Muzzle Brake
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.48, 1.16);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(1.22, 0.48, 0.38, matTurret, 0, 0, 0.06));
  tankGunPitch.add(TM.makeCyl(0.032, 0.032, 0.44, 6, matSteelDk, 0.32, 0.02, 0.32, Math.PI * 0.5, 0, 0)); // Coax .30 cal barrel

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.118, 0.042, 0.96, matTurret, 12));
  const brl76 = TM.makeHollow(0.078, 0.042, 3.05, matMainBarrelHot, 12);
  brl76.position.z = 0.88;
  tankBarrelSlide.add(brl76);
  tankBarrelSlide.add(TM.makeBore(0.042, 3.85, 0.30));
  TM.addBaffledMuzzleBrake(tankBarrelSlide, matSteelDk, matTrack, 0.132, 0.050, 0.38, 3.88);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 4.38);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.56, 2.2, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.0;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.32, 0.02, 0.95);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matFuryTex, matMainBarrelHot]);
  // Full 5-Man War Thunder Interior X-Ray (Front Trans + Driveshaft + Wet-Stowage Floor Racks — ZERO Autoloader!)
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.24, engH: 0.70, engL: 1.72, engY: 1.24, engZ: -1.88,
    frontTrans: true, frontTransZ: 2.38,
    hasBowGunner: true, driverX: -0.54, driverY: 1.06, driverZ: 1.62,
    gunnerSide: -1, breechBaseZ: -0.48, shellLen: 0.64, caliberMm: 76,
    // Historical M4A3(76)W Easy Eight: armored wet-stowage racks low on the hull floor beneath the turret basket!
    hullRacks: [
      { x: -0.62, y: 0.68, z:  0.72, count: 18, cols: 6, dx: 0, dz: -0.22, rxStep: 0.11, vertical: true, len: 0.62 },
      { x:  0.38, y: 0.68, z:  0.72, count: 18, cols: 6, dx: 0, dz: -0.22, rxStep: 0.11, vertical: true, len: 0.62 }
    ],
    turretRacks: []
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.18, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 2.68, zFN: 2.98, zR: -2.66, zRT: -2.96, yTop: 1.16, yFrontBot: 0.42, yRearBot: 0.42 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.18, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 2.68, zFN: 2.98, zR: -2.66, zRT: -2.96, yTop: 1.16, yFrontBot: 0.42, yRearBot: 0.42 }),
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
  KK.CockpitBuilder.registerConfig("tm_sherman_fury", { arch: "military", style: "military_apc", rhd: false, beltY: 1.98, roofY: 2.42, seatZ: -1.15, yFloor: 1.15, cabW: 1.88, windZ: 1.85, windY: 2.04, windTilt: -0.20, special: "t72_periscope" });
}
