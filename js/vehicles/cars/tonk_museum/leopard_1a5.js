// ============================================================================
// Leopard 1A5 (1987) — The Tonk Museum (Bovington Exhibit)
// 100% Historically Accurate Late Cold War German Shoot-and-Scoot MBT!
// • NATO 3-Tone Camo, Sleek 60° Sloped Hull + Rubber Track Skirts
// • Low-Profile Spaced-Mantlet 1A5 Turret + EMES-18 Thermal Sight Box
// • Thermal-Sleeved 105mm L7A3 Rifled Cannon + 8x Smoke Dischargers
// ============================================================================
KK.VehicleBuilder.registerCar("tm_leopard_1a5", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim,
    matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "LEO 1A5";
  hlY = 1.38; hlZ = 3.24; hlSpread = 1.24; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("nato_3t", 198715);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matRubber, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;

  // 1. WATERTIGHT SLEEK 60° SLOPED LEOPARD 1 HULL (_extrudeSideProfile)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.96, 0.50);
  hullShape.lineTo( 2.66, 0.50);
  hullShape.lineTo( 3.44, 1.06); // Sleek Leopard 1 sharp nose
  hullShape.lineTo( 1.88, 1.62); // 60° upper glacis
  hullShape.lineTo(-3.26, 1.62);
  hullShape.lineTo(-3.36, 1.08);
  hullShape.closePath();
  chassis.add(this._extrudeSideProfile(hullShape, 2.20, matHull, 0.02, 0.02));

  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.68, 0.06, 6.50, matHull, sx * 1.36, 1.20, 0.00));
    chassis.add(TM.makeBox(0.06, 0.52, 6.30, matRubber, sx * 1.69, 0.94, 0.00));
  }
  chassis.add(TM.makeBox(2.08, 0.08, 2.35, matDark, 0, 1.65, -1.90));
  for (const [sx, hlM] of [[-1.24, matHeadlightL], [1.24, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.09, 0.09, 0.16, 10, matDark, sx, 1.38, 3.14, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.07, 0.07, 0.04, 10, hlM, sx, 1.38, 3.23, Math.PI * 0.5, 0, 0));
  }
  chassis.add(TM.makeBox(0.22, 0.10, 0.06, matTaillightL, -1.24, 1.36, -3.32));
  chassis.add(TM.makeBox(0.22, 0.10, 0.06, matTaillightR,  1.24, 1.36, -3.32));

  // 2. LIVE CLOSED-LOOP TRACKS & 7 HIGH-SPEED TORSION-BAR ROADWHEELS PER SIDE
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.36;
    const spr = TM.makeCyl(0.38, 0.38, 0.56, 14, matSteel, tx, 0.80, -2.92, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.36, 0.36, 0.54, 14, matSteelDk, tx, 0.80,  2.92, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 7; w++) {
      const wz = -2.46 + w * 0.82;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.45, wz);
      wg.userData.wheelR = 0.40;
      wg.add(TM.makeCyl(0.40, 0.40, 0.52, 14, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.31, 0.31, 0.55, 12, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.11, 0.11, 0.58, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. LOW-PROFILE LEOPARD 1A5 TURRET + EMES-18 THERMAL SIGHT + 105mm L7A3
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.62, 0.14);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.16, 1.22, 0.10, 20, matSteelDk, 0, 0.04, 0));
  const lVerts = [
    [-0.86, 0.06,  1.42], [ 0.86, 0.06,  1.42],
    [-1.34, 0.06,  0.22], [ 1.34, 0.06,  0.22],
    [-1.08, 0.06, -2.08], [ 1.08, 0.06, -2.08],
    [-0.68, 0.84,  1.18], [ 0.68, 0.84,  1.18],
    [-1.00, 0.84,  0.12], [ 1.00, 0.84,  0.12],
    [-0.82, 0.84, -1.88], [ 0.82, 0.84, -1.88]
  ];
  const lFaces = [
    [0, 1, 7, 6], [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
    [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(lVerts, lFaces, matTurret, 0.26));

  // Signature EMES-18 Thermal Sight Doghouse (Right Front Roof) + 8x Smoke Dischargers
  tankTurretPivot.add(TM.makeBox(0.42, 0.34, 0.56, matDark, 0.56, 0.96, 0.72));
  tankTurretPivot.add(TM.makeBox(0.30, 0.20, 0.05, matGlass, 0.56, 0.98, 1.01));
  for (const sx of [-1, 1]) {
    for (let sm = 0; sm < 4; sm++) {
      tankTurretPivot.add(TM.makeCyl(0.036, 0.036, 0.26, 8, matSteelDk, sx * (1.12 + sm * 0.03), 0.70, 0.56 - sm * 0.14, 0.52, sx * 0.42, 0));
    }
  }
  tankTurretPivot.add(TM.makeBox(1.52, 0.42, 0.44, matDark, 0, 0.52, -2.18)); // Rear bustle basket

  // Iconic Rectangular Spaced Leopard 1A5 Mantlet + 105mm L7A3 Thermal-Sleeved Gun
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.48, 1.38);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(1.24, 0.46, 0.46, matTurret, 0, 0, 0.12));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.135, 0.054, 1.45, matTurret, 14));
  const brl105 = TM.makeHollow(0.095, 0.054, 4.45, matMainBarrelHot, 14);
  brl105.position.z = 1.35;
  tankBarrelSlide.add(brl105);
  tankBarrelSlide.add(TM.makeBore(0.054, 5.25, 0.40));
  const evac105 = TM.makeHollow(0.165, 0.094, 0.74, matTurret, 14);
  evac105.position.set(0, 0.02, 2.85);
  tankBarrelSlide.add(evac105);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.95);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.66, 2.75, 10), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.25;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.72, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.28, 0, 1.05);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matRubber, matMainBarrelHot]);
  p140XrayAnim = TM.buildSimpleXray(tankTurretPivot, tankGunPitch, {
    engW: 1.42, engH: 0.64, engL: 2.05, engY: 1.06, engZ: -1.90,
    crewW: 1.46, crewH: 0.60, crewL: 1.32, crewY: 1.06, crewZ: 1.56,
    breechBaseZ: -0.56, shellsPerSide: 10, rackX: 0.42, rackY: 0.26, rackZ: -1.16, shellLen: 0.86
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.36, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 2.92, zFN: 3.24, zR: -2.92, zRT: -3.24, yTop: 1.16, yFrontBot: 0.44, yRearBot: 0.44 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.36, trackW: 0.58, matTrack, matGrouser: matSteelDk, zF: 2.92, zFN: 3.24, zR: -2.92, zRT: -3.24, yTop: 1.16, yFrontBot: 0.44, yRearBot: 0.44 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_leopard_1a5", { arch: "military", style: "military_apc", rhd: false, beltY: 1.62, roofY: 2.08, seatZ: -1.25, yFloor: 0.98, cabW: 1.98, windZ: 1.92, windY: 1.68, windTilt: -0.22, special: "t72_periscope" });
}
