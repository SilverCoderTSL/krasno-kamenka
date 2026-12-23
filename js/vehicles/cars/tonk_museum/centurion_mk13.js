// ============================================================================
// Centurion Mk 13 (1960s) — The Tonk Museum (Bovington Exhibit)
// 100% Historically Accurate Early Cold War Universal MBT!
// • 57° Sloped Hull + Armored Side Bazooka Skirts + Horstmann Suspension
// • Cast Turret w/ Bustle Bins, Canvas Mantlet, Active IR Searchlight & 105mm L7A1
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
  hlY = 1.48; hlZ = 3.24; hlSpread = 1.24; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("brit_green", 196013);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matCanvas, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // 1. WATERTIGHT 57° SLOPED CENTURION HULL (_extrudeSideProfile)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.98, 0.50);
  lowerShape.lineTo( 2.66, 0.50);
  lowerShape.lineTo( 3.36, 1.06); // Centurion sharp lower/upper nose beak
  lowerShape.lineTo( 1.98, 1.72); // 57° upper glacis
  lowerShape.lineTo(-3.26, 1.72);
  lowerShape.lineTo(-3.34, 1.12);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 2.12, matHull, 0.02, 0.02));

  // Full-length Centurion Armored Side Bazooka Skirts & Trackguards
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.72, 0.07, 6.65, matHull, sx * 1.36, 1.24, 0.00));
    chassis.add(TM.makeBox(0.08, 0.64, 6.45, matHull, sx * 1.70, 0.94, 0.00));
    chassis.add(TM.makeBox(0.68, 0.07, 0.48, matDark, sx * 1.36, 1.16, 3.44, 0.42, 0, 0));
  }
  chassis.add(TM.makeBox(2.05, 0.08, 2.35, matDark, 0, 1.75, -1.92));
  for (const [sx, hlM] of [[-1.24, matHeadlightL], [1.24, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.10, 0.10, 0.18, 10, matDark, sx, 1.48, 3.12, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, hlM, sx, 1.48, 3.22, Math.PI * 0.5, 0, 0));
  }
  chassis.add(TM.makeBox(0.22, 0.10, 0.06, matTaillightL, -1.26, 1.42, -3.32));
  chassis.add(TM.makeBox(0.22, 0.10, 0.06, matTaillightR,  1.26, 1.42, -3.32));

  // 2. LIVE CLOSED-LOOP TRACKS & 6 HORSTMANN ROADWHEELS PER SIDE
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.36;
    const spr = TM.makeCyl(0.38, 0.38, 0.58, 14, matSteel, tx, 0.80, -2.98, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.36, 0.36, 0.56, 14, matSteelDk, tx, 0.80,  2.98, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.42 + w * 0.968;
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

  // 3. CAST CENTURION MK 13 TURRET + IR SEARCHLIGHT + 105mm L7A1 RIFLED GUN
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.72, 0.16);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.18, 1.24, 0.12, 20, matSteelDk, 0, 0.05, 0));
  const cVerts = [
    [-0.92, 0.08,  1.42], [ 0.92, 0.08,  1.42],
    [-1.28, 0.08,  0.18], [ 1.28, 0.08,  0.18],
    [-1.08, 0.08, -1.96], [ 1.08, 0.08, -1.96],
    [-0.74, 0.98,  1.24], [ 0.74, 0.98,  1.24],
    [-1.02, 0.98,  0.12], [ 1.02, 0.98,  0.12],
    [-0.86, 0.98, -1.78], [ 0.86, 0.98, -1.78]
  ];
  const cFaces = [
    [0, 1, 7, 6], [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
    [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(cVerts, cFaces, matTurret, 0.26));

  // Side Turret Stowage Bins + Iconic Mk 13 Active IR Searchlight + 6-Tube Smoke Dischargers
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.24, 0.44, 1.48, matHull, sx * 1.22, 0.56, -0.78));
    for (let sm = 0; sm < 3; sm++) {
      tankTurretPivot.add(TM.makeCyl(0.038, 0.038, 0.26, 8, matSteelDk, sx * (0.98 + sm * 0.04), 0.84, 1.04 - sm * 0.12, 0.52, sx * 0.40, 0));
    }
  }
  tankTurretPivot.add(TM.makeBox(0.42, 0.36, 0.38, matDark, -0.68, 1.18, 0.82)); // Active IR Searchlight!
  tankTurretPivot.add(TM.makeBox(0.32, 0.26, 0.05, matGlass, -0.68, 1.18, 1.02));
  tankTurretPivot.add(TM.makeCyl(0.32, 0.34, 0.20, 14, matTurret, 0.42, 1.08, -0.35));

  // Canvas Mantlet Cover + Legendary 105mm Royal Ordnance L7A1 w/ Eccentric Bore Evacuator
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.54, 1.38);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(1.12, 0.50, 0.42, matCanvas, 0, 0, 0.08));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.13, 0.054, 1.35, matTurret, 14));
  const brl105 = TM.makeHollow(0.095, 0.054, 4.35, matMainBarrelHot, 14);
  brl105.position.z = 1.25;
  tankBarrelSlide.add(brl105);
  tankBarrelSlide.add(TM.makeBore(0.054, 5.15, 0.40));
  const evac105 = TM.makeHollow(0.165, 0.094, 0.72, matTurret, 14);
  evac105.position.set(0, 0.02, 2.75);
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
  tankCoaxFlash.position.set(0.28, 0, 1.05);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matCanvas, matMainBarrelHot]);
  p140XrayAnim = TM.buildSimpleXray(tankTurretPivot, tankGunPitch, {
    engW: 1.40, engH: 0.68, engL: 2.05, engY: 1.12, engZ: -1.92,
    crewW: 1.48, crewH: 0.64, crewL: 1.32, crewY: 1.12, crewZ: 1.55,
    breechBaseZ: -0.56, shellsPerSide: 10, rackX: 0.44, rackY: 0.28, rackZ: -1.12, shellLen: 0.84
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.36, trackW: 0.60, matTrack, matGrouser: matSteelDk, zF: 2.98, zFN: 3.30, zR: -2.98, zRT: -3.30, yTop: 1.18, yFrontBot: 0.44, yRearBot: 0.44 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.36, trackW: 0.60, matTrack, matGrouser: matSteelDk, zF: 2.98, zFN: 3.30, zR: -2.98, zRT: -3.30, yTop: 1.18, yFrontBot: 0.44, yRearBot: 0.44 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_centurion_mk13", { arch: "military", style: "military_apc", rhd: true, beltY: 1.72, roofY: 2.18, seatZ: -1.25, yFloor: 1.02, cabW: 1.96, windZ: 1.85, windY: 1.78, windTilt: -0.22, special: "t72_periscope" });
}
