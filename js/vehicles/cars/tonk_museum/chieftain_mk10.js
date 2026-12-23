// ============================================================================
// FV4201 Chieftain Mk 10 "Stillbrew" (1980s) — The Tonk Museum (Bovington!)
// 100% Historically Accurate Cold War British Heavy MBT!
// • Razor-Steep 72° Glacis Hull + Full Bazooka Side Skirts
// • Heavily Sloped Cast Turret w/ Stillbrew Composite Cheek Armor & IR Box
// • Long Thermal-Sleeved 120mm L11A5 Rifled Cannon w/ Eccentric Fume Extractor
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
  hlY = 1.44; hlZ = 3.36; hlSpread = 1.28; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("brit_green", 198010);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // 1. WATERTIGHT 72° RAZOR-SLOPED CHIEFTAIN HULL (_extrudeSideProfile)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.04, 0.50);
  hullShape.lineTo( 2.64, 0.50);
  hullShape.lineTo( 3.56, 1.02); // Razor-low Chieftain nose beak
  hullShape.lineTo( 1.62, 1.68); // Extreme 72° sloped upper glacis!
  hullShape.lineTo(-3.32, 1.68);
  hullShape.lineTo(-3.38, 1.10);
  hullShape.closePath();
  chassis.add(this._extrudeSideProfile(hullShape, 2.22, matHull, 0.02, 0.02));

  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.74, 0.07, 6.80, matHull, sx * 1.40, 1.24, 0.02));
    chassis.add(TM.makeBox(0.09, 0.64, 6.60, matHull, sx * 1.75, 0.94, 0.02));
  }
  chassis.add(TM.makeBox(2.12, 0.08, 2.40, matDark, 0, 1.71, -1.96));
  for (const [sx, hlM] of [[-1.28, matHeadlightL], [1.28, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.10, 0.10, 0.18, 10, matDark, sx, 1.44, 3.24, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, hlM, sx, 1.44, 3.34, Math.PI * 0.5, 0, 0));
  }
  chassis.add(TM.makeBox(0.22, 0.10, 0.06, matTaillightL, -1.30, 1.38, -3.38));
  chassis.add(TM.makeBox(0.22, 0.10, 0.06, matTaillightR,  1.30, 1.38, -3.38));

  // 2. LIVE CLOSED-LOOP TRACKS & 6 HORSTMANN ROADWHEELS PER SIDE
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.40;
    const spr = TM.makeCyl(0.39, 0.39, 0.60, 14, matSteel, tx, 0.80, -3.02, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.37, 0.37, 0.58, 14, matSteelDk, tx, 0.80,  3.02, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.45 + w * 0.98;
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

  // 3. SLOPED CHIEFTAIN TURRET + STILLBREW COMPOSITE CHEEKS + 120mm L11A5 RIFLED GUN
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.68, 0.12);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.22, 1.28, 0.12, 20, matSteelDk, 0, 0.05, 0));
  const chVerts = [
    [-0.78, 0.08,  1.86], [ 0.78, 0.08,  1.86],
    [-1.42, 0.08,  0.42], [ 1.42, 0.08,  0.42],
    [-1.22, 0.08, -2.18], [ 1.22, 0.08, -2.18],
    [-0.64, 0.92,  1.34], [ 0.64, 0.92,  1.34],
    [-1.08, 0.92,  0.26], [ 1.08, 0.92,  0.26],
    [-0.96, 0.92, -1.96], [ 0.96, 0.92, -1.96]
  ];
  const chFaces = [
    [0, 1, 7, 6], [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
    [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(chVerts, chFaces, matTurret, 0.26));

  // Signature Mk 10 "Stillbrew" Composite Cheek Armor Blocks + Large Left IR Searchlight Box
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.28, 0.56, 1.25, matDark, sx * 1.02, 0.50, 1.12, 0.18, sx * 0.44, sx * 0.24));
    for (let sm = 0; sm < 3; sm++) {
      tankTurretPivot.add(TM.makeCyl(0.038, 0.038, 0.26, 8, matSteelDk, sx * (1.06 + sm * 0.04), 0.78, 0.88 - sm * 0.12, 0.52, sx * 0.38, 0));
    }
  }
  tankTurretPivot.add(TM.makeBox(0.46, 0.42, 0.56, matDark, -1.26, 0.62, -0.35)); // Iconic Chieftain IR Searchlight!
  tankTurretPivot.add(TM.makeBox(0.36, 0.32, 0.05, matGlass, -1.26, 0.62, -0.05));
  tankTurretPivot.add(TM.makeCyl(0.30, 0.32, 0.18, 14, matTurret, 0.44, 1.00, -0.38));

  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.50, 1.62);
  tankTurretPivot.add(tankGunPitch);

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.145, 0.062, 1.55, matTurret, 14));
  const brl120 = TM.makeHollow(0.105, 0.062, 4.85, matMainBarrelHot, 14);
  brl120.position.z = 1.45;
  tankBarrelSlide.add(brl120);
  tankBarrelSlide.add(TM.makeBore(0.062, 5.75, 0.45));
  const evac120 = TM.makeHollow(0.175, 0.102, 0.78, matTurret, 14);
  evac120.position.set(0, 0.02, 3.05);
  tankBarrelSlide.add(evac120);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 6.45);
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

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matMainBarrelHot]);
  p140XrayAnim = TM.buildSimpleXray(tankTurretPivot, tankGunPitch, {
    engW: 1.46, engH: 0.68, engL: 2.10, engY: 1.10, engZ: -1.96,
    crewW: 1.50, crewH: 0.62, crewL: 1.38, crewY: 1.08, crewZ: 1.62,
    breechBaseZ: -0.60, shellsPerSide: 10, rackX: 0.46, rackY: 0.28, rackZ: -1.24, shellLen: 0.92
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.40, trackW: 0.62, matTrack, matGrouser: matSteelDk, zF: 3.02, zFN: 3.36, zR: -3.02, zRT: -3.36, yTop: 1.18, yFrontBot: 0.45, yRearBot: 0.45 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.40, trackW: 0.62, matTrack, matGrouser: matSteelDk, zF: 3.02, zFN: 3.36, zR: -3.02, zRT: -3.36, yTop: 1.18, yFrontBot: 0.45, yRearBot: 0.45 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_chieftain_mk10", { arch: "military", style: "military_apc", rhd: true, beltY: 1.68, roofY: 2.14, seatZ: -1.30, yFloor: 1.00, cabW: 2.00, windZ: 1.95, windY: 1.74, windTilt: -0.22, special: "t72_periscope" });
}
