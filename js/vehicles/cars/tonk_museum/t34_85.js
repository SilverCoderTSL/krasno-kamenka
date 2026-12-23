// ============================================================================
// T-34/85 (Model 1944) — The Tonk Museum (Bovington Exhibit)
// 100% Historically Accurate WW2 Soviet Medium Tank — Zero Modern Gimmicks!
// • Iconic 60° Sloped Glacis + 40° Sloped Upper Hull Sides + Rear Fuel Drums
// • Cast Bulbous 3-Man 85mm Turret + 85mm ZiS-S-53 Cannon (No Muzzle Brake!)
// • Live Suspension-Following Christie Tracks + Big Spoked Roadwheels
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
  hlY = 1.38; hlZ = 2.66; hlSpread = 0.84; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("soviet_4bo", 194402);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matNum = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("24", "#3f4d34", "#f0ece0", null),
    roughness: 0.72, metalness: 0.16
  });

  // 1. WATERTIGHT 60° SLOPED T-34 HULL (_buildFacetedMesh — Classic Soviet Wedge!)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.32, 0.48);
  lowerShape.lineTo( 2.28, 0.48);
  lowerShape.lineTo( 2.86, 1.02); // Sharp T-34 nose beak
  lowerShape.lineTo(-2.82, 1.02);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 1.72, matDark, 0.02, 0.02));

  const hVerts = [
    [-1.44, 1.02,  2.86], [ 1.44, 1.02,  2.86], // 0,1 sharp nose
    [-1.48, 1.02,  1.45], [ 1.48, 1.02,  1.45], // 2,3 mid-front belt
    [-1.48, 1.02, -2.84], [ 1.48, 1.02, -2.84], // 4,5 rear belt
    [-1.02, 1.66,  1.48], [ 1.02, 1.66,  1.48], // 6,7 top of 60° glacis!
    [-1.02, 1.66, -2.28], [ 1.02, 1.66, -2.28]  // 8,9 sloped rear deck edge!
  ];
  const hFaces = [
    [0, 1, 7, 6], [6, 7, 9, 8], [4, 8, 9, 5],
    [0, 6, 2], [2, 6, 8, 4], [1, 3, 7], [3, 5, 9, 7],
    [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  chassis.add(this._buildFacetedMesh(hVerts, hFaces, matHull, 0.25));

  // Signature External Cylindrical Side Fuel Drums + Rear Louvres + Driver Hatch
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeCyl(0.20, 0.20, 0.96, 12, matHull, sx * 1.42, 1.38, -1.68, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.20, 0.20, 0.96, 12, matHull, sx * 1.42, 1.38, -0.58, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.58, 0.05, 5.45, matHull, sx * 1.20, 1.04, 0.00));
  }
  chassis.add(TM.makeBox(1.56, 0.06, 1.55, matDark, 0, 1.68, -1.35));
  chassis.add(TM.makeBox(0.46, 0.08, 0.42, matDark, -0.44, 1.44, 2.02, 0.44, 0, 0));
  // Single classic left-mounted headlight & rear taillights
  chassis.add(TM.makeCyl(0.10, 0.10, 0.18, 10, matDark, -0.84, 1.38, 2.38, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, matHeadlightL, -0.84, 1.38, 2.48, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeBox(0.18, 0.09, 0.06, matTaillightL, -0.92, 1.34, -2.62));
  chassis.add(TM.makeBox(0.18, 0.09, 0.06, matTaillightR,  0.92, 1.34, -2.62));

  // 2. LIVE CHRISTIE CLOSED-LOOP TRACKS & BIG SPOKED ROADWHEELS
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.20;
    const spr = TM.makeCyl(0.36, 0.36, 0.50, 14, matSteel, tx, 0.78, -2.52, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.34, 0.34, 0.48, 14, matSteelDk, tx, 0.78,  2.52, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 5; w++) {
      const wz = -2.02 + w * 1.01;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, wz);
      wg.userData.wheelR = 0.41;
      wg.add(TM.makeCyl(0.41, 0.41, 0.46, 16, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.34, 0.34, 0.49, 14, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.12, 0.12, 0.52, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. CAST BULBOUS 3-MAN T-34/85 TURRET + 85mm ZiS-S-53 CANNON
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.66, 0.28);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.00, 1.06, 0.10, 20, matSteelDk, 0, 0.04, 0));
  const tVerts = [
    [-0.64, 0.08,  1.15], [ 0.64, 0.08,  1.15],
    [-1.12, 0.08,  0.15], [ 1.12, 0.08,  0.15],
    [-0.92, 0.08, -1.42], [ 0.92, 0.08, -1.42],
    [-0.50, 0.88,  0.96], [ 0.50, 0.88,  0.96],
    [-0.84, 0.88,  0.08], [ 0.84, 0.88,  0.08],
    [-0.68, 0.88, -1.24], [ 0.68, 0.88, -1.24]
  ];
  const tFaces = [
    [0, 1, 7, 6], [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
    [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(tVerts, tFaces, matTurret, 0.28));
  tankTurretPivot.add(TM.makeCyl(0.32, 0.34, 0.20, 14, matTurret, -0.32, 0.96, -0.25));
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.04, 0.32, 0.68, matNum, sx * 0.96, 0.48, -0.45, 0, 0, sx * 0.30));
  }

  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.48, 1.12);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeCyl(0.28, 0.28, 0.94, 14, matTurret, 0, 0, 0.08, 0, 0, Math.PI * 0.5));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.125, 0.045, 1.05, matTurret, 12));
  const brl85 = TM.makeHollow(0.082, 0.045, 3.55, matMainBarrelHot, 12);
  brl85.position.z = 0.98;
  tankBarrelSlide.add(brl85);
  tankBarrelSlide.add(TM.makeBore(0.045, 4.35, 0.25));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 4.68);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.5, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.1;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.68, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.24, 0, 0.95);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matNum, matMainBarrelHot]);
  p140XrayAnim = TM.buildSimpleXray(tankTurretPivot, tankGunPitch, {
    engW: 1.24, engH: 0.62, engL: 1.72, engY: 1.02, engZ: -1.48,
    crewW: 1.32, crewH: 0.60, crewL: 1.18, crewY: 1.04, crewZ: 1.32,
    breechBaseZ: -0.48, shellsPerSide: 8, rackX: 0.38, rackY: 0.26, rackZ: -0.72, shellLen: 0.68
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.20, trackW: 0.52, matTrack, matGrouser: matSteelDk, zF: 2.52, zFN: 2.82, zR: -2.52, zRT: -2.82, yTop: 1.02, yFrontBot: 0.44, yRearBot: 0.44 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.20, trackW: 0.52, matTrack, matGrouser: matSteelDk, zF: 2.52, zFN: 2.82, zR: -2.52, zRT: -2.82, yTop: 1.02, yFrontBot: 0.44, yRearBot: 0.44 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_t34_85", { arch: "military", style: "military_apc", rhd: false, beltY: 1.66, roofY: 2.12, seatZ: -1.10, yFloor: 0.96, cabW: 1.85, windZ: 1.65, windY: 1.72, windTilt: -0.22, special: "t72_periscope" });
}
