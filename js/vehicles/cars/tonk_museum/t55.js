// ============================================================================
// T-55A (Model 1962) — War-Thunder 1:1 Tonk Museum Blueprint
// Exact Real-World Dimensions: 6.04m Hull L × 3.27m W × 2.40m H (36.0t)
// • 5 Starfish Roadwheels w/ Iconic Gap Between Wheel 1 & Wheel 2
// • Cast Hemispherical "Frying-Pan" Turret + Luna L-2G IR Searchlight + DShK
// • 100mm D-10T2S Gun w/ Signature Muzzle-End Bore Evacuator
// • Rear Twin External Fuel Drums + Unditching Log
// • Historical 4-Man X-Ray: Front-Right Wet Fuel/Ammo Rack + Hull Wall + Turret Ready Rack
// ============================================================================
KK.VehicleBuilder.registerCar("tm_t55", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "T-55A";
  hlY = 1.24; hlZ = 2.86; hlSpread = 0.92; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("soviet_4bo", 196255);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matNum = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("55", "#3f4d34", "#f0ece0", null),
    roughness: 0.72, metalness: 0.16
  });

  // 1. LOW-SLUNG 1:1 6.04m × 3.27m T-55A HULL (Hull Roof y = 1.44m!)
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
  chassis.add(this._buildFacetedMesh(hVerts, hFaces, matHull, 0.20));

  // Wide Track Fenders, Right-Fender Armored Fuel Cells, Rear Twin 200L Drums & Unditching Log!
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.62, 0.055, 5.96, matHull, sx * 1.32, 1.04, 0.00));
    chassis.add(TM.makeBox(0.54, 0.24, 0.10, matHull, sx * 1.32, 0.92,  2.98, 0.28, 0, 0));
    chassis.add(TM.makeBox(0.54, 0.24, 0.10, matHull, sx * 1.32, 0.92, -2.98, -0.28, 0, 0));
  }
  // Iconic right-fender external fuel tanks & left-fender stowage boxes
  for (const fz of [0.95, -0.18, -1.28]) {
    chassis.add(TM.makeBox(0.42, 0.26, 0.92, matHull,  1.34, 1.20, fz));
  }
  chassis.add(TM.makeBox(0.38, 0.24, 1.45, matHull, -1.34, 1.19, -0.45));
  // Twin external rear 200L cylindrical fuel drums + unditching log across stern!
  for (const sx of [-0.62, 0.62]) {
    chassis.add(TM.makeCyl(0.24, 0.24, 0.88, 14, matHull, sx, 1.32, -3.14, 0, 0, Math.PI * 0.5));
  }
  chassis.add(TM.makeCyl(0.11, 0.11, 2.55, 10, matWood, 0, 0.98, -3.12, 0, 0, Math.PI * 0.5));
  // Left-side flat exhaust louver
  chassis.add(TM.makeBox(0.18, 0.16, 0.56, matSteelDk, -1.18, 1.24, -1.62));

  TM.addTowShackles(chassis, matSteel, 0.92, 0.98, 3.05, 1);
  TM.addTowShackles(chassis, matSteel, 0.92, 1.00, -3.05, -1);
  TM.addTowCable(chassis, matSteelDk, -1.56, 1.12, -2.10, 1.80);
  TM.addSlattedEngineDeck(chassis, matDark, matSteelDk, 1.88, 1.80, 1.46, -1.68, 7);

  // Driver Hatch (front-left) + Glacis Splash Guard + Dual Headlights (White + IR Blackout)
  chassis.add(TM.makeBox(0.44, 0.06, 0.42, matDark, -0.58, 1.44, 1.86));
  chassis.add(TM.makeBox(1.88, 0.07, 0.05, matSteelDk, 0, 1.14, 2.58, 0.35, 0, 0));
  chassis.add(TM.makeCyl(0.095, 0.095, 0.18, 10, matDark, -0.92, 1.24, 2.74, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeCyl(0.075, 0.075, 0.04, 10, matHeadlightL, -0.92, 1.24, 2.84, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeCyl(0.085, 0.085, 0.16, 10, matDark, -0.72, 1.24, 2.74, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeBox(0.16, 0.08, 0.06, matTaillightL, -1.16, 1.16, -2.96));
  chassis.add(TM.makeBox(0.16, 0.08, 0.06, matTaillightR,  1.16, 1.16, -2.96));

  // 2. LIVE TORSION-BAR TRACKS & 5 STARFISH ROADWHEELS (ICONIC GAP BETWEEN WHEEL 1 & 2!)
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  const wheelZs = [2.16, 0.90, -0.06, -1.02, -1.98]; // Authentic T-54/T-55 1-2 gap!
  for (const sx of [-1, 1]) {
    const tx = sx * 1.32;
    const spr = TM.makeCyl(0.36, 0.36, 0.54, 14, matSteel,   tx, 0.76, -2.74, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.34, 0.34, 0.52, 14, matSteelDk, tx, 0.76,  2.76, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < wheelZs.length; w++) {
      const wg = new THREE.Group();
      wg.position.set(tx, 0.44, wheelZs[w]);
      wg.userData.wheelR = 0.405;
      wg.add(TM.makeCyl(0.405, 0.405, 0.50, 16, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.33,  0.33,  0.53, 14, matHull,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.11,  0.11,  0.56, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. ICONIC CAST HEMISPHERICAL "FRYING-PAN" T-55A TURRET + 100mm D-10T2S GUN!
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.44, 0.16);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.12, 1.18, 0.09, 22, matSteelDk, 0, 0.04, 0));
  // Smooth hemispherical cast dome turret (scaled sphere cap!)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.38, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), matTurret);
  dome.scale.set(1.02, 0.62, 1.12);
  dome.position.set(0, 0.04, -0.06);
  dome.castShadow = true; dome.receiveShadow = true;
  tankTurretPivot.add(dome);
  // Subtle flat roof crown + commander & loader hatches
  tankTurretPivot.add(TM.makeCyl(0.86, 0.94, 0.10, 18, matTurret, 0, 0.82, -0.08));
  // Commander's cupola (left) + Loader's cupola (right) w/ DShK 12.7mm AA MG
  tankTurretPivot.add(TM.makeCyl(0.32, 0.36, 0.16, 16, matTurret, -0.44, 0.92, -0.18));
  tankTurretPivot.add(TM.makeCyl(0.28, 0.30, 0.10, 14, matDark,   -0.44, 1.00, -0.18));
  tankTurretPivot.add(TM.makeCyl(0.28, 0.31, 0.12, 14, matTurret,  0.46, 0.90, -0.16));
  // DShK 12.7mm AA MG on loader's pintle
  tankTurretPivot.add(TM.makeBox(0.11, 0.13, 0.56, matSteelDk, 0.46, 1.18, -0.05));
  tankTurretPivot.add(TM.makeCyl(0.022, 0.026, 0.95, 8, matSteelDk, 0.46, 1.20, 0.62, Math.PI * 0.5, 0, 0));
  // Luna L-2G IR Searchlight beside mantlet (right side)
  tankTurretPivot.add(TM.makeCyl(0.18, 0.18, 0.22, 14, matDark, 0.58, 0.52, 1.28, Math.PI * 0.5, 0, 0));
  tankTurretPivot.add(TM.makeCyl(0.15, 0.15, 0.04, 14, matGlass, 0.58, 0.52, 1.40, Math.PI * 0.5, 0, 0));
  // Turret Stencil Numbers ("55") & Whip Antenna
  tankTurretPivot.add(TM.makeBox(0.04, 0.32, 0.52, matNum, -1.36, 0.42, 0.12, 0, 0.18, 0));
  tankTurretPivot.add(TM.makeBox(0.04, 0.32, 0.52, matNum,  1.36, 0.42, 0.12, 0, -0.18, 0));
  const ant = TM.makeCyl(0.008, 0.014, 2.25, 6, matSteelDk, -0.78, 1.92, -0.92);
  tankTurretPivot.add(ant);

  // 4. 100mm D-10T2S RIFLED GUN w/ SIGNATURE MUZZLE-END BORE EVACUATOR!
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.44, 1.28);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(0.68, 0.40, 0.42, matDark, 0, 0, 0.08));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  const brl100 = TM.makeCyl(0.072, 0.098, 5.15, 16, matMainBarrelHot, 0, 0, 2.62, Math.PI * 0.5, 0, 0);
  // Signature T-55 bore evacuator right near the muzzle tip!
  const boreEvac = TM.makeCyl(0.125, 0.125, 0.68, 16, matMainBarrelHot, 0, 0, 4.52, Math.PI * 0.5, 0, 0);
  tankBarrelSlide.add(brl100, boreEvac);
  tankBarrelSlide.add(TM.makeBore(0.052, 5.18, 0.28));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.36);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.7, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.2;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.68, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.28, 0, 1.05);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matNum, matMainBarrelHot]);

  // Historical T-55A 4-Man X-Ray: Front-Right Diesel/Ammo Rack (18 vertical rounds!) + Right Hull Wall + Turret Ready Rack
  p140XrayAnim = TM.buildWarThunderXray(tankTurretPivot, tankGunPitch, {
    engW: 1.32, engH: 0.58, engL: 1.55, engY: 0.92, engZ: -1.58,
    frontTrans: false,
    hasBowGunner: false, driverX: -0.58, driverY: 0.78, driverZ: 1.72,
    gunnerSide: -1, breechBaseZ: -0.52, shellLen: 0.84,
    hullRacks: [
      // Iconic T-54/55 front-right wet fuel-tank ammo rack beside the driver!
      { x: 0.28, y: 0.66, z: 2.02, count: 18, cols: 6, dx: 0.12, dz: 0, rzStep: -0.14, vertical: true, len: 0.78 },
      // Right hull wall ready stowage
      { x: 1.02, y: 0.88, z: 0.65, count: 14, cols: 7, dx: 0, dz: -0.16, dy: 0.12, rotY: Math.PI * 0.5, len: 0.84 }
    ],
    turretRacks: [
      { x: -0.34, y: 0.22, z: -0.92, count: 8, cols: 4, dx: 0.13, dy: 0.12, len: 0.84 }
    ]
  });

  trackSys = {
    left:  TM.buildClosedTrackSide(root, { sx: -1, tx: -1.32, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 2.76, zFN: 3.00, zR: -2.74, zRT: -2.98, yTop: 1.02, yFrontBot: 0.44, yRearBot: 0.44 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.32, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 2.76, zFN: 3.00, zR: -2.74, zRT: -2.98, yTop: 1.02, yFrontBot: 0.44, yRearBot: 0.44 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      ant.rotation.x = -(Math.sin(t * 2.6) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004));
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_t55", { arch: "military", style: "military_apc", rhd: false, beltY: 1.44, roofY: 1.92, seatZ: -1.10, yFloor: 0.84, cabW: 1.88, windZ: 1.75, windY: 1.50, windTilt: -0.22, special: "t72_periscope" });
}
