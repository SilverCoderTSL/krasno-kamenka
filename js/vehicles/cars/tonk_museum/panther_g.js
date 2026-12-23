// ============================================================================
// PzKpfw V Panther Ausf. G (1944) — The Tonk Museum (Bovington REME Exhibit)
// 100% Historically Accurate WW2 German Medium Tank — Zero Modern Gimmicks!
// • Iconic 55° Sloped Glacis + 30° Sloped Sides + Outward-Overhanging Rear!
// • 25° Sloped Hexagonal Turret w/ Anti-Shot-Trap Chin Mantlet & 75mm L/70
// • Interleaved Schachtellaufwerk Roadwheels + Live Closed-Loop 660mm Tracks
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
  hlY = 1.48; hlZ = 3.12; hlSpread = 1.06; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("panther_3t", 194405);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matNum = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("421", "#b8a26d", "#22201c", "#f0ece0"),
    roughness: 0.72, metalness: 0.16
  });

  // 1. WATERTIGHT 55° GLACIS + 30° SLOPED-SIDE + OUTWARD-OVERHANGING REAR PANTHER HULL
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.62, 0.54);
  lowerShape.lineTo( 2.42, 0.54);
  lowerShape.lineTo( 3.24, 1.14); // Sharp Panther nose beak
  lowerShape.lineTo( 3.24, 1.20);
  lowerShape.lineTo(-2.88, 1.20);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 1.88, matDark, 0.02, 0.02));

  const hVerts = [
    [-1.56, 1.16,  3.24], [ 1.56, 1.16,  3.24], // 0,1 nose beak
    [-1.58, 1.16,  1.88], [ 1.58, 1.16,  1.88], // 2,3 front fender shoulder
    [-1.58, 1.16, -2.86], [ 1.58, 1.16, -2.86], // 4,5 tucked-in rear lower corner
    [-1.24, 1.84,  1.88], [ 1.24, 1.84,  1.88], // 6,7 top of 55° glacis
    [-1.24, 1.84, -3.22], [ 1.24, 1.84, -3.22]  // 8,9 outward-overhanging Panther rear deck!
  ];
  const hFaces = [
    [0, 1, 7, 6], [6, 7, 9, 8], [4, 8, 9, 5],
    [0, 6, 2], [2, 6, 8, 4], [1, 3, 7], [3, 5, 9, 7],
    [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  chassis.add(this._buildFacetedMesh(hVerts, hFaces, matHull, 0.25));

  // Side Schürzen Skirts + Rear Engine Deck Cooling Fans + Twin Armored Exhaust Pipes
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.70, 0.06, 6.05, matHull, sx * 1.32, 1.18, 0.00));
    for (let s = -2; s <= 2; s++) {
      chassis.add(TM.makeBox(0.05, 0.44, 1.05, matHull, sx * 1.67, 0.98, s * 1.10));
    }
    chassis.add(TM.makeCyl(0.11, 0.13, 0.88, 10, matSteelDk, sx * 0.48, 1.38, -3.08, -0.44, 0, 0));
  }
  chassis.add(TM.makeBox(2.20, 0.08, 2.25, matDark, 0, 1.86, -1.78));
  for (const fx of [-0.56, 0.56]) {
    chassis.add(TM.makeCyl(0.36, 0.36, 0.05, 14, matSteelDk, fx, 1.91, -1.32));
    chassis.add(TM.makeCyl(0.36, 0.36, 0.05, 14, matSteelDk, fx, 1.91, -2.26));
  }
  chassis.add(TM.makeCyl(0.10, 0.10, 0.18, 10, matDark, -1.06, 1.48, 2.98, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, matHeadlightL, -1.06, 1.48, 3.08, Math.PI * 0.5, 0, 0));
  chassis.add(TM.makeBox(0.20, 0.10, 0.06, matTaillightL, -1.02, 1.48, -3.14));
  chassis.add(TM.makeBox(0.20, 0.10, 0.06, matTaillightR,  1.02, 1.48, -3.14));

  // 2. LIVE CLOSED-LOOP 660mm TRACKS & INTERLEAVED SCHACHTELLAUFWERK ROADWHEELS
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.32;
    const spr = TM.makeCyl(0.40, 0.40, 0.62, 14, matSteel, tx, 0.82, 2.86, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.36, 0.36, 0.60, 14, matSteelDk, tx, 0.78, -2.84, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 8; w++) {
      const wz = -2.32 + w * 0.663;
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

  // 3. 25° SLOPED HEXAGONAL PANTHER AUSF. G TURRET + CHIN MANTLET + 75mm KwK 42 L/70
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.84, 0.12);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.16, 1.24, 0.12, 20, matSteelDk, 0, 0.05, 0));
  const pVerts = [
    [-0.78, 0.08,  1.34], [ 0.78, 0.08,  1.34],
    [-1.22, 0.08,  0.22], [ 1.22, 0.08,  0.22],
    [-1.04, 0.08, -1.78], [ 1.04, 0.08, -1.78],
    [-0.56, 0.96,  1.18], [ 0.56, 0.96,  1.18],
    [-0.86, 0.96,  0.14], [ 0.86, 0.96,  0.14],
    [-0.72, 0.96, -1.48], [ 0.72, 0.96, -1.48]
  ];
  const pFaces = [
    [0, 1, 7, 6], [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
    [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(pVerts, pFaces, matTurret, 0.26));
  tankTurretPivot.add(TM.makeCyl(0.32, 0.34, 0.22, 14, matTurret, -0.44, 1.06, -0.32));
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.04, 0.32, 0.86, matNum, sx * 0.98, 0.54, -0.58, 0, sx * 0.08, sx * 0.38));
  }

  // Iconic Panther Ausf. G Anti-Shot-Trap "Chin" Mantlet + Ultra-Long 75mm KwK 42 L/70!
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.52, 1.32);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeCyl(0.34, 0.34, 1.32, 16, matTurret, 0, 0.04, 0.08, 0, 0, Math.PI * 0.5));
  tankGunPitch.add(TM.makeBox(1.28, 0.24, 0.34, matTurret, 0, -0.22, 0.16, 0.28, 0, 0)); // Ausf. G Chin!

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.115, 0.040, 1.15, matTurret, 12));
  const brl75 = TM.makeHollow(0.074, 0.040, 4.35, matMainBarrelHot, 12);
  brl75.position.z = 1.05;
  tankBarrelSlide.add(brl75);
  tankBarrelSlide.add(TM.makeBore(0.040, 5.15, 0.30));
  const mb75 = TM.makeHollow(0.145, 0.048, 0.44, matSteelDk, 12);
  mb75.position.z = 5.32;
  tankBarrelSlide.add(mb75);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.88);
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

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matNum, matMainBarrelHot]);
  p140XrayAnim = TM.buildSimpleXray(tankTurretPivot, tankGunPitch, {
    engW: 1.38, engH: 0.68, engL: 1.85, engY: 1.18, engZ: -1.68,
    crewW: 1.44, crewH: 0.64, crewL: 1.32, crewY: 1.18, crewZ: 1.48,
    breechBaseZ: -0.52, shellsPerSide: 10, rackX: 0.38, rackY: 0.28, rackZ: -0.96, shellLen: 0.78
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.32, trackW: 0.66, matTrack, matGrouser: matSteelDk, zF: 2.86, zFN: 3.20, zR: -2.84, zRT: -3.16, yTop: 1.15, yFrontBot: 0.45, yRearBot: 0.45 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.32, trackW: 0.66, matTrack, matGrouser: matSteelDk, zF: 2.86, zFN: 3.20, zR: -2.84, zRT: -3.16, yTop: 1.15, yFrontBot: 0.45, yRearBot: 0.45 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_panther_g", { arch: "military", style: "military_apc", rhd: false, beltY: 1.82, roofY: 2.26, seatZ: -1.25, yFloor: 1.06, cabW: 1.95, windZ: 1.95, windY: 1.88, windTilt: -0.22, special: "t72_periscope" });
}
