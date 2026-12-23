// ============================================================================
// PzKpfw VI Tiger I Ausf. H1 "Tiger 131" (1943) — The Tonk Museum (Bovington!)
// 100% Historically Accurate 1943 Tunisia Tiger 131 — Zero Modern Gimmicks!
// • Authentic RAL 8000 Dunkelgelb Matte Steel, Stepped Boxy Hull, Feifel Filters
// • Horseshoe Turret w/ Stenciled "131", Rommelkiste & 88mm KwK 36 L/56
// • Interleaved Schachtellaufwerk Roadwheels + Live Closed-Loop 740mm Tracks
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
  hlY = 1.62; hlZ = 2.86; hlSpread = 1.24; roundHL = true;

  const TM = KK.TonkMuseumKit;
  const M = TM.createMaterials("dunkelgelb", 1943131);
  const { matHull, matTurret, matDark, matSteel, matSteelDk, matTrack } = M;
  matMainBarrelHot = M.matBarrelHot;
  const mat131 = new THREE.MeshStandardMaterial({
    map: TM.makeTurretStencilTex("131", "#b5a06d", "#1e1d19", "#f4efe0"),
    roughness: 0.72, metalness: 0.16
  });

  // 1. WATERTIGHT STEPPED 1943 TIGER I HULL (_extrudeSideProfile)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.90, 0.54);
  lowerShape.lineTo( 2.48, 0.54);
  lowerShape.lineTo( 3.04, 1.06);
  lowerShape.lineTo( 2.68, 1.24);
  lowerShape.lineTo(-3.00, 1.24);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 2.02, matDark, 0.02, 0.02));

  const upperShape = new THREE.Shape();
  upperShape.moveTo(-3.02, 1.22);
  upperShape.lineTo( 2.74, 1.22);
  upperShape.lineTo( 2.64, 1.86);
  upperShape.lineTo(-2.92, 1.86);
  upperShape.closePath();
  chassis.add(this._extrudeSideProfile(upperShape, 3.54, matHull, 0.02, 0.02));

  // Driver Vision Slit + MG34 Bow Ball Mount + Side Fenders + Twin Exhausts + Feifel Filters
  chassis.add(TM.makeBox(0.52, 0.16, 0.10, matDark, -0.78, 1.62, 2.74));
  chassis.add(TM.makeCyl(0.14, 0.16, 0.16, 12, matSteelDk, 0.78, 1.58, 2.74, Math.PI * 0.5, 0, 0));
  for (const sx of [-1, 1]) {
    chassis.add(TM.makeBox(0.80, 0.06, 5.95, matHull, sx * 1.44, 1.20, 0.00));
    chassis.add(TM.makeBox(0.80, 0.06, 0.48, matHull, sx * 1.44, 1.12, 3.12, 0.40, 0, 0));
  }
  chassis.add(TM.makeBox(2.90, 0.08, 2.10, matDark, 0, 1.89, -1.78));
  for (const sx of [-0.56, 0.56]) {
    chassis.add(TM.makeCyl(0.14, 0.15, 1.02, 10, matSteelDk, sx, 1.52, -3.08));
    chassis.add(TM.makeBox(0.36, 0.88, 0.24, matHull, sx, 1.50, -3.14));
    chassis.add(TM.makeCyl(0.22, 0.22, 0.72, 12, matHull, sx * 2.10, 1.58, -3.05));
  }
  // Classic Twin Bosch Headlights & Taillights
  for (const [sx, hlM] of [[-1.24, matHeadlightL], [1.24, matHeadlightR]]) {
    chassis.add(TM.makeCyl(0.11, 0.11, 0.18, 10, matDark, sx, 1.62, 2.76, Math.PI * 0.5, 0, 0));
    chassis.add(TM.makeCyl(0.09, 0.09, 0.04, 10, hlM, sx, 1.62, 2.86, Math.PI * 0.5, 0, 0));
  }
  chassis.add(TM.makeBox(0.24, 0.10, 0.06, matTaillightL, -1.32, 1.46, -3.02));
  chassis.add(TM.makeBox(0.24, 0.10, 0.06, matTaillightR,  1.32, 1.46, -3.02));

  // 2. LIVE CLOSED-LOOP 740mm TRACKS & INTERLEAVED SCHACHTELLAUFWERK ROADWHEELS
  const trackSprockets = [], trackIdlers = [], roadWheelsL = [], roadWheelsR = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.44;
    const spr = TM.makeCyl(0.40, 0.40, 0.66, 14, matSteel, tx, 0.80, 2.74, 0, 0, Math.PI * 0.5);
    const idl = TM.makeCyl(0.37, 0.37, 0.64, 14, matSteelDk, tx, 0.78, -2.72, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr); trackIdlers.push(idl);
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 8; w++) {
      const wz = -2.22 + w * 0.635;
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

  // 3. PURE 1943 HORSESHOE TIGER 131 TURRET + 88mm KwK 36 L/56 (NO MODERN GIZMOS!)
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.86, 0.16);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(TM.makeCyl(1.32, 1.40, 0.14, 20, matSteelDk, 0, 0.06, 0));
  const tigerTurShape = new THREE.Shape();
  tigerTurShape.moveTo(-1.14,  1.28);
  tigerTurShape.lineTo( 1.14,  1.28);
  tigerTurShape.lineTo( 1.36,  0.42);
  tigerTurShape.absarc(0, -0.14, 1.36, 0, Math.PI, true);
  tigerTurShape.lineTo(-1.14,  1.28);
  tigerTurShape.closePath();
  const tigerTurGeo = new THREE.ExtrudeGeometry(tigerTurShape, { depth: 0.88, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
  tigerTurGeo.rotateX(Math.PI * 0.5);
  const tigerTurCore = new THREE.Mesh(tigerTurGeo, matTurret);
  tigerTurCore.position.set(0, 0.98, 0);
  tigerTurCore.castShadow = true; tigerTurCore.receiveShadow = true;
  tankTurretPivot.add(tigerTurCore);

  // Sloped Forward Roof Cap + Rear Rommelkiste + High Early-Production Cupola + "131" Stencil!
  tankTurretPivot.add(TM.makeBox(2.22, 0.10, 0.84, matTurret, 0, 0.99, 0.86, 0.12, 0, 0));
  tankTurretPivot.add(TM.makeBox(1.48, 0.52, 0.56, matHull, 0, 0.62, -1.72));
  tankTurretPivot.add(TM.makeCyl(0.38, 0.40, 0.34, 16, matTurret, -0.54, 1.16, -0.32));
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(TM.makeBox(0.04, 0.42, 0.96, mat131, sx * 1.40, 0.58, 0.15));
  }

  // Iconic Full-Width Stepped Tiger I Mantlet + 88mm KwK 36 L/56 w/ Double-Baffle Brake
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.52, 1.34);
  tankTurretPivot.add(tankGunPitch);
  tankGunPitch.add(TM.makeBox(2.02, 0.58, 0.40, matTurret, 0, 0, 0.05));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  tankBarrelSlide.add(TM.makeHollow(0.155, 0.052, 1.25, matTurret, 14));
  const brl88 = TM.makeHollow(0.100, 0.052, 4.15, matMainBarrelHot, 14);
  brl88.position.z = 1.15;
  tankBarrelSlide.add(brl88);
  tankBarrelSlide.add(TM.makeBore(0.052, 4.95, 0.40));
  const mb88 = TM.makeHollow(0.175, 0.062, 0.52, matSteelDk, 14);
  mb88.position.z = 5.22;
  tankBarrelSlide.add(mb88);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 5.88);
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

  TM.registerShellMats(chassis, [matHull, matTurret, matDark, matSteel, matSteelDk, matTrack, mat131, matMainBarrelHot]);
  p140XrayAnim = TM.buildSimpleXray(tankTurretPivot, tankGunPitch, {
    engW: 1.42, engH: 0.72, engL: 1.92, engY: 1.20, engZ: -1.78,
    crewW: 1.65, crewH: 0.70, crewL: 1.32, crewY: 1.24, crewZ: 1.65,
    breechBaseZ: -0.58, shellsPerSide: 10, rackX: 0.56, rackY: 0.28, rackZ: -0.56, shellLen: 0.78
  });

  trackSys = {
    left: TM.buildClosedTrackSide(root, { sx: -1, tx: -1.44, trackW: 0.74, matTrack, matGrouser: matSteelDk, zF: 2.74, zFN: 3.08, zR: -2.72, zRT: -3.06, yTop: 1.15, yFrontBot: 0.45, yRearBot: 0.45 }),
    right: TM.buildClosedTrackSide(root, { sx:  1, tx:  1.44, trackW: 0.74, matTrack, matGrouser: matSteelDk, zF: 2.74, zFN: 3.08, zR: -2.72, zRT: -3.06, yTop: 1.15, yFrontBot: 0.45, yRearBot: 0.45 }),
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, { cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash, trackSys, p140XrayAnim, matMainBarrelHot, plateText, hlY, hlZ, hlSpread, roundHL });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tm_tiger_131", { arch: "military", style: "military_apc", rhd: false, beltY: 1.84, roofY: 2.30, seatZ: -1.35, yFloor: 1.08, cabW: 2.05, windZ: 2.05, windY: 1.90, windTilt: -0.20, special: "t72_periscope" });
}
