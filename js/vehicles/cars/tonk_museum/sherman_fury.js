// ============================================================================
// M4A2(76)W HVSS Sherman "Fury" (1944) — The Tonk Museum (Bovington Exhibit)
// 100% Historically Accurate WW2 US Medium Tank — Zero Modern Gimmicks!
// • Watertight 47° Sloped Welded Hull + Side Log Armor + HVSS Bogie Suspension
// • Rounded Cast T23 76mm Turret + 76mm M1A2 Gun w/ Muzzle Brake + .50 Cal MG
// • Live Suspension-Following Closed-Loop Tracks + Clean Single 3D X-Ray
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
  hlY = 1.48; hlZ = 2.66; hlSpread = 0.98; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("olive_drab", 1944);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matGlass } = M;
  matMainBarrelHot = M.matBarrelHot;
  const matFuryTex = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("★ FURY", "#495339", "#f2efe4", null),
    roughness: 0.72, metalness: 0.18
  });

  // 1. WATERTIGHT 47° SLOPED SHERMAN HULL (_extrudeSideProfile)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.58, 0.46);
  lowerShape.lineTo( 2.26, 0.46);
  lowerShape.lineTo( 2.68, 0.98); // Rounded differential transmission nose
  lowerShape.lineTo( 2.62, 1.18);
  lowerShape.lineTo(-2.70, 1.18);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 1.66, matDark, 0.02, 0.02));

  const upperShape = new THREE.Shape();
  upperShape.moveTo(-2.72, 1.14);
  upperShape.lineTo( 2.62, 1.14);
  upperShape.lineTo( 1.72, 1.88); // 47° sloped Sherman glacis!
  upperShape.lineTo(-2.62, 1.88);
  upperShape.closePath();
  chassis.add(this._extrudeSideProfile(upperShape, 2.72, matHull, 0.03, 0.03));

  // Signature "Fury" Timber Logs strapped to hull flanks + Rear Engine Grilles + Bow MG
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeCyl(0.11, 0.11, 3.35, 10, matWood, sx * 1.44, 1.42, -0.20, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.10, 0.10, 3.15, 10, matWood, sx * 1.44, 1.62, -0.25, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeBox(0.64, 0.06, 5.15, matHull, sx * 1.16, 1.18, 0.00));
  }
  chassis.add(TM.makeBox(1.85, 0.08, 1.75, matDark, 0, 1.90, -1.58));
  chassis.add(TM.makeCyl(0.10, 0.12, 0.48, 8, matSteelDk, 0.62, 1.46, 2.38, Math.PI * 0.5, 0, 0));
  // Headlights & Taillights
  for (const [sx, hlM] of [[-0.98, matHeadlightL], [0.98, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.10, 0.10, 0.16, 10, matDark, sx, 1.48, 2.52, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.08, 0.08, 0.04, 10, hlM, sx, 1.48, 2.61, Math.PI * 0.5, 0, 0));
  }
  chassis.add(TM.makeBox(0.20, 0.10, 0.06, matTaillightL, -1.02, 1.42, -2.72));
  chassis.add(TM.makeBox(0.20, 0.10, 0.06, matTaillightR,  1.02, 1.42, -2.72));

  // 2. LIVE CLOSED-LOOP HVSS TRACKS & 6 HVSS DUAL ROADWHEELS PER SIDE
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.16;
    const spr = TM.makeCyl(0.36, 0.36, 0.54, 14, matSteel, tx, 0.78, 2.48, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.34, 0.34, 0.52, 14, matSteelDk, tx, 0.76, -2.44, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 6; w++) {
      const wz = -2.05 + w * 0.82;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.42, wz);
      wg.userData.wheelR = 0.36;
      wg.add(TM.makeCyl(0.36, 0.36, 0.52, 14, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.27, 0.27, 0.55, 12, matHull, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(TM.makeCyl(0.11, 0.11, 0.58, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // 3. CAST ROUNDED T23 76mm TURRET + .50 CAL PINTLE MG + 76mm M1A2 CANNON
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.88, 0.16);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.02, 1.08, 0.12, 20, matSteelDk, 0, 0.05, 0));
  const tShape = new THREE.Shape();
  tShape.moveTo(-0.78,  1.05);
  tShape.lineTo( 0.78,  1.05);
  tShape.quadraticCurveTo( 1.12,  0.35,  1.06, -0.45);
  tShape.quadraticCurveTo( 0.96, -1.42,  0.00, -1.48);
  tShape.quadraticCurveTo(-0.96, -1.42, -1.06, -0.45);
  tShape.quadraticCurveTo(-1.12,  0.35, -0.78,  1.05);
  tShape.closePath();
  const tGeo = new THREE.ExtrudeGeometry(tShape, { depth: 0.78, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 3 });
  tGeo.rotateX(Math.PI * 0.5);
  const tCore = new THREE.Mesh(tGeo, matTurret);
  tCore.position.set(0, 0.92, 0);
  tCore.castShadow = true; tCore.receiveShadow = true;
  tankTurretPivot.add(tCore);

  // Commander Vision Cupola + Pintle M2 .50 Cal MG + "FURY" Flank Stencils
  tankTurretPivot.add(TM.makeCyl(0.32, 0.34, 0.22, 14, matTurret, -0.34, 1.06, -0.30));
  tankTurretPivot.add(TM.makeCyl(0.03, 0.03, 0.36, 6, matSteelDk, 0.18, 1.14, -0.85));
  tankTurretPivot.add(TM.makeBox(0.14, 0.14, 0.56, matSteelDk, 0.18, 1.34, -0.78));
  tankTurretPivot.add(TM.makeCyl(0.024, 0.028, 0.98, 8, matSteelDk, 0.18, 1.35, -0.05, Math.PI * 0.5, 0, 0));
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.04, 0.32, 0.88, matFuryTex, sx * 1.10, 0.56, -0.15));
  }

  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.50, 1.12);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(1.18, 0.50, 0.38, matTurret, 0, 0, 0.06));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.12, 0.042, 0.95, matTurret, 12));
  const brl76 = TM.makeHollow(0.082, 0.042, 3.15, matMainBarrelHot, 12);
  brl76.position.z = 0.88;
  tankBarrelSlide.add(brl76);
  tankBarrelSlide.add(TM.makeBore(0.042, 3.85, 0.30));
  const mb76 = TM.makeHollow(0.135, 0.052, 0.36, matSteelDk, 12);
  mb76.position.z = 3.96;
  tankBarrelSlide.add(mb76);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 4.42);
  const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.56, 2.2, 9), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }));
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.0;
  tankMainFlash.add(fCone);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 7), new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }));
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0.28, 0.0, 1.05);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, matWood, matFuryTex, matMainBarrelHot]);
  p140XrayAnim = TM.buildSimpleXray(tankTurretPivot, tankGunPitch, {
    engW: 1.25, engH: 0.65, engL: 1.65, engY: 1.12, engZ: -1.62,
    crewW: 1.38, crewH: 0.65, crewL: 1.15, crewY: 1.15, crewZ: 1.35,
    breechBaseZ: -0.48, shellsPerSide: 8, rackX: 0.42, rackY: 0.28, rackZ: -0.78, shellLen: 0.64
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.16, trackW: 0.56, matTrack, matGrouser: matSteelDk, zF: 2.48, zFN: 2.76, zR: -2.44, zRT: -2.72, yTop: 1.12, yFrontBot: 0.40, yRearBot: 0.40 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.16, trackW: 0.56, matTrack, matGrouser: matSteelDk, zF: 2.48, zFN: 2.76, zR: -2.44, zRT: -2.72, yTop: 1.12, yFrontBot: 0.40, yRearBot: 0.40 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_sherman_fury", { arch: "military", style: "military_apc", rhd: false, beltY: 1.84, roofY: 2.28, seatZ: -1.15, yFloor: 1.05, cabW: 1.85, windZ: 1.75, windY: 1.90, windTilt: -0.20, special: "t72_periscope" });
}
