// ============================================================================
// M48A3 PATTON (1964) — War-Thunder 1:1 Tonk Museum Blueprint
// Exact Real-World Dimensions: 6.88m Hull L × 3.63m W × 3.10m H (47.2t)
// • Cast Elliptical "Boat-Shaped" Hull + 6 Roadwheels & 5 Return Rollers
// • Rounded Cast Turret + Stereoscopic Rangefinder Blisters ("Ears") + M1 Cupola
// • 90mm M41 Gun w/ Bore Evacuator & Iconic T-Shaped Blast Deflector Muzzle Brake
// • AN/VSS-1 Xenon Searchlight + Rear Wire Bustle Basket
// • Historical 4-Man X-Ray: Center Driver Flanked by Twin Front Hull Racks + Turret Bustle
// ============================================================================
KK.VehicleBuilder.registerCar("tm_m48_patton", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "M48A3";
  hlY = 1.42; hlZ = 3.18; hlSpread = 1.06; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("olive_drab", 196448);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matNum = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("★ B-12", "#4a533b", "#f2efe6", null),
    roughness: 0.74, metalness: 0.14
  });

  // 1. CAST ELLIPTICAL "BOAT-SHAPED" M48A3 HULL (6.88m × 3.63m, Hull Roof y = 1.72m!)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.95, 0.48);
  lowerShape.lineTo( 2.95, 0.48);
  lowerShape.lineTo( 3.44, 1.08); // Rounded elliptical cast nose beak
  lowerShape.lineTo(-3.36, 1.08);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 2.24, matDark, 0.03, 0.03));

  const hVerts = [
    [-1.42, 1.08,  3.44], [ 1.42, 1.08,  3.44],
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

  // Wide Track Fenders, Air Cleaner Boxes & Armored Headlight Guards
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.68, 0.06, 6.62, matHull, sx * 1.44, 1.24, 0.00));
    chassis.add(TM.makeBox(0.46, 0.34, 1.22, matHull, sx * 1.44, 1.46, -2.05)); // Iconic rear fender air cleaner boxes!
    chassis.add(TM.makeBox(0.38, 0.24, 0.92, matHull, sx * 1.44, 1.40,  0.45));
    chassis.add(TM.makeCyl(0.095, 0.095, 0.18, 10, matDark, sx * 1.06, 1.42, 3.04, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.075, 0.075, 0.04, 10, sx < 0 ? matHeadlightL : matHeadlightR, sx * 1.06, 1.42, 3.14, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.18, 0.09, 0.06, sx < 0 ? matTaillightL : matTaillightR, sx * 1.24, 1.38, -3.32));
  }
  // Center Driver's Hatch & Periscope Hood
  chassis.add(TM.makeBox(0.56, 0.12, 0.52, matHull, 0, 1.74, 2.02));
  chassis.add(TM.makeBox(0.46, 0.08, 0.14, matDark, 0, 1.82, 2.22));
  TM.addTowShackles(chassis, matSteel, 0.98, 1.10, 3.46, 1);
  TM.addTowShackles(chassis, matSteel, 0.98, 1.12, -3.40, -1);
  TM.addTowCable(chassis, matSteelDk, 1.72, 1.32, -2.40, 2.00);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 2.06, 2.15, 1.74, -1.82, 8);

  // 2. LIVE TRACKS w/ 6 ROADWHEELS & 5 RETURN ROLLERS
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.44;
    const spr = TM.makeCyl(0.38, 0.38, 0.60, 14, matSteel,   tx, 0.84, -3.08, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.36, 0.36, 0.58, 14, matSteelDk, tx, 0.84,  3.08, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.45 + w * 0.98;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, wz);
      wg.userData.wheelR = 0.41;
      wg.add(TM.makeCyl(0.41, 0.41, 0.54, 16, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.33, 0.33, 0.57, 14, matHull,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.11, 0.11, 0.60, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
    for (let r = 0; r < 5; r++) {
      chassis.add(TM.makeCyl(0.14, 0.14, 0.48, 10, matSteelDk, tx, 1.06, -1.96 + r * 0.98, 0, 0, Math.PI * 0.5));
    }
  }

  // 3. LARGE CAST HEMISPHERICAL M48A3 TURRET + RANGEFINDER "EARS" + TALL M1 CUPOLA!
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.72, 0.24);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.18, 1.24, 0.10, 22, matSteelDk, 0, 0.05, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.44, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.54), matTurret);
  dome.scale.set(1.00, 0.72, 1.28);
  dome.position.set(0, 0.04, -0.18);
  dome.castShadow = true; dome.receiveShadow = true;
  tankTurretPivot.add(dome);
  // Rear overhanging bustle + iconic tubular stowage basket
  tankTurretPivot.add(TM.makeBox(1.52, 0.42, 0.85, matTurret, 0, 0.56, -1.55));
  tankTurretPivot.add(TM.makeBox(1.42, 0.34, 0.52, matSteelDk, 0, 0.52, -2.18));
  // Stereoscopic Rangefinder Blisters ("Ears") on turret flanks
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeCyl(0.14, 0.16, 0.34, 12, matTurret, sx * 1.38, 0.62, 0.28, 0, 0, Math.PI * 0.5));
    tankTurretPivot.add(TM.makeBox(0.04, 0.34, 0.62, matNum, sx * 1.40, 0.48, -0.45));
  }
  // Tall Iconic M1 Armored Commander's Cupola (right rear) w/ vision ring & .50-cal M2HB
  tankTurretPivot.add(TM.makeCyl(0.38, 0.42, 0.44, 16, matTurret, 0.46, 1.12, -0.26));
  tankTurretPivot.add(TM.makeCyl(0.36, 0.38, 0.09, 16, matGlass,  0.46, 1.24, -0.26));
  tankTurretPivot.add(TM.makeCyl(0.024, 0.028, 0.82, 8, matSteelDk, 0.46, 1.20, 0.38, Math.PI * 0.5, 0, 0));
  // Loader's Hatch (left)
  tankTurretPivot.add(TM.makeCyl(0.28, 0.30, 0.10, 14, matDark, -0.52, 0.96, -0.22));
  // AN/VSS-1 Box Xenon Searchlight over gun mantlet
  tankTurretPivot.add(TM.makeBox(0.46, 0.40, 0.36, matDark, 0, 1.06, 1.22));
  tankTurretPivot.add(TM.makeBox(0.40, 0.34, 0.05, matGlass, 0, 1.06, 1.41));
  const ant = TM.makeCyl(0.008, 0.014, 2.35, 6, matSteelDk, -0.82, 2.02, -1.42);
  tankTurretPivot.add(ant);

  // 4. 90mm M41 GUN w/ BORE EVACUATOR & SIGNATURE T-SHAPED BLAST DEFLECTOR MUZZLE BRAKE!
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.52, 1.44);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(0.76, 0.46, 0.44, matDark, 0, 0, 0.08));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  const brl90 = TM.makeCyl(0.068, 0.092, 4.75, 16, matMainBarrelHot, 0, 0, 2.42, Math.PI * 0.5, 0, 0);
  const boreEvac = TM.makeCyl(0.118, 0.118, 0.62, 16, matMainBarrelHot, 0, 0, 3.88, Math.PI * 0.5, 0, 0);
  // Iconic T-shaped M48 blast deflector muzzle brake!
  const tBrake = TM.makeBox(0.42, 0.15, 0.18, matSteelDk, 0, 0, 4.82);
  tankBarrelSlide.add(brl90, boreEvac, tBrake);
  tankBarrelSlide.add(TM.makeBore(0.048, 4.88, 0.26));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.05);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.6, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.15;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.68, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.30, 0, 1.05);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matNum, matMainBarrelHot]);

  // Historical M48A3 4-Man X-Ray: Center Driver Flanked by Twin Front Hull Racks + Turret Bustle Ready Rack
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.48, engH: 0.68, engL: 1.85, engY: 1.06, engZ: -1.88,
    frontTrans: false,
    hasBowGunner: false, driverX: 0.0, driverY: 0.88, driverZ: 2.02,
    gunnerSide: 1, breechBaseZ: -0.56, shellLen: 0.82,
    hullRacks: [
      // Historical M48A3: twin front hull racks flanking BOTH sides of the center driver!
      { x: -1.04, y: 0.84, z: 1.98, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.82 },
      { x:  0.66, y: 0.84, z: 1.98, count: 16, cols: 4, dx: 0.12, dy: 0.11, len: 0.82 },
      // Floor ready bin under turret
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
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_m48_patton", { arch: "military", style: "military_apc", rhd: false, beltY: 1.72, roofY: 2.18, seatZ: -1.15, yFloor: 0.98, cabW: 1.98, windZ: 2.00, windY: 1.78, windTilt: -0.22, special: "t72_periscope" });
}
