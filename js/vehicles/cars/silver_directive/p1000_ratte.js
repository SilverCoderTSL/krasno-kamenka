// ============================================================================
// js/vehicles/cars/silver_directive/p1000_ratte.js — LANDKREUZER P.1000 "RATTE"
// True 1:1 IRL Krupp Blueprint Dimensions: 35.0m × 14.0m × 11.0m (1,000 Tons)
//   • Sculpted Watertight _extrudeSideProfile Dreadnought Hull in Winter-Basalt
//     Hex-Splinter Camo + Stenciled Silver Directive Decals
//   • Live Suspension-Following 3.6m-Wide Animated Closed-Loop Battleship Tracks
//     (SDK.buildClosedTrackSide) + 14 Giant Spinning Roadwheels (ZERO floating!)
//   • Faceted Scharnhorst-Class Twin 280mm SK C/34 Main Turret (15.6m hollow
//     barrels) w/ Rangefinder Ears, Catwalks & Donnerschild Hard-Kill APS [LMB]
//   • 2× Full 1:1 Scale Sculpted PzKpfw VIII Maus 128mm/75mm Stern Turrets [RMB/N]
//   • 4× Mid-Deck Twin-37mm Anti-Air Flak Turrets (Auto-Defense + Manual [N])
//   • Full Multi-Deck 3D Cutaway X-Ray [X] + Static Batching for 60 FPS
// ============================================================================
window.KK = window.KK || {};
KK.VehicleBuilder = KK.VehicleBuilder || {};

KK.VehicleBuilder.registerCar("p1000_ratte", function (ctx) {
  const {
    chassis, root, vehicleId, spec, isLocal,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  const SDK = KK.SilverDirectiveKit || null;
  const M = SDK ? SDK.createMaterials(0x1000) : {};
  const matGlacis  = M.matGlacis  || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.56, metalness: 0.34 });
  const matTurret  = M.matTurret  || new THREE.MeshStandardMaterial({ color: 0x333c46, roughness: 0.54, metalness: 0.36 });
  const matSkirt   = M.matSkirt   || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.62, metalness: 0.30 });
  const matArmorDk = M.matArmorDk || new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.68, metalness: 0.44 });
  const matNERA    = M.matNERA    || new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.58, metalness: 0.40 });
  const matSteel   = M.matSteel   || new THREE.MeshStandardMaterial({ color: 0x454d56, roughness: 0.42, metalness: 0.76 });
  const matSteelDk = M.matSteelDk || new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.54, metalness: 0.68 });
  const matTrack   = M.matRubberTrack || new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.90, metalness: 0.24 });
  const matCrimson = M.matCrimson || new THREE.MeshStandardMaterial({ color: 0xe63946, emissive: 0x7a0d16, emissiveIntensity: 0.42, roughness: 0.36, metalness: 0.35 });
  const matOptic   = M.matOpticRed || new THREE.MeshStandardMaterial({ color: 0x1a0408, emissive: 0xff2244, emissiveIntensity: 1.05, roughness: 0.14, metalness: 0.85 });
  const matLws     = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const matApsLed  = new THREE.MeshBasicMaterial({ color: 0xe63946 });
  const matDecal   = new THREE.MeshStandardMaterial({
    map: SDK ? SDK.makeSideDecalTex("P.1000 RATTE", "LANDKREUZER • 1,000T") : null,
    roughness: 0.48, metalness: 0.30
  });
  const matMausDecal = new THREE.MeshStandardMaterial({
    map: SDK ? SDK.makeSideDecalTex("MAUS-128", "STERN BATTERY • P.1000") : null,
    roughness: 0.48, metalness: 0.30
  });
  const matMainBarrelHot = new THREE.MeshStandardMaterial({ color: 0x252b31, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.42, metalness: 0.76 });
  const matAutoBarrelHot = new THREE.MeshStandardMaterial({ color: 0x1f2429, emissive: 0xff5500, emissiveIntensity: 0.0, roughness: 0.40, metalness: 0.78 });

  const makeBox = (w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    return m;
  };
  const makeCyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    return m;
  };
  const makeHollow = (rOut, rIn, len, mat, seg = 14) =>
    SDK ? SDK.makeHollowTubeZ(rOut, rIn, len, mat, seg, true) : makeCyl(rOut, rOut, len, seg, mat, 0, 0, len * 0.5, Math.PI * 0.5, 0, 0);
  const makeBore = (rIn, len, zOff) =>
    SDK ? SDK.makeBoreLinerZ(rIn, len, zOff) : new THREE.Object3D();

  // =========================================================================
  // 1. TRUE 1:1 IRL DREADNOUGHT HULL (35.0m × 14.0m, Ground at y = -1.00m!)
  // =========================================================================
  // Central watertight armored hull core (width 5.40m between 3.60m-wide track bays)
  const coreShape = new THREE.Shape();
  coreShape.moveTo(-15.20,  0.20);
  coreShape.lineTo( 13.80,  0.20);
  coreShape.lineTo( 17.45,  2.10); // Lower prow beak
  coreShape.lineTo( 12.60,  4.85); // Steep 52° battleship upper glacis
  coreShape.lineTo(-15.80,  4.85); // Flat main armored deck (5.85m above ground)
  coreShape.lineTo(-17.10,  2.65); // Sloped stern plate
  coreShape.closePath();
  chassis.add(this._extrudeSideProfile(coreShape, 5.40, matGlacis, 0.05, 0.05));

  // Full-width upper armored citadel bridging cleanly over the 3.6m tracks (width 13.60m)
  const deckShape = new THREE.Shape();
  deckShape.moveTo(-17.10,  2.10);
  deckShape.lineTo( 17.45,  2.10);
  deckShape.lineTo( 12.60,  4.85);
  deckShape.lineTo(-15.80,  4.85);
  deckShape.closePath();
  chassis.add(this._extrudeSideProfile(deckShape, 13.60, matGlacis, 0.05, 0.05));

  // Stepped forward barbette casemate supporting the 1:1 Scharnhorst 280mm turret
  const barbShape = new THREE.Shape();
  barbShape.moveTo(-3.20, 4.80);
  barbShape.lineTo(12.20, 4.80);
  barbShape.lineTo(10.80, 5.85);
  barbShape.lineTo(-2.40, 5.85);
  barbShape.closePath();
  chassis.add(this._extrudeSideProfile(barbShape, 11.40, matTurret, 0.04, 0.04));

  // Flush full-height outer armored side skirts dropping to y = -0.25m (0.75m ground clearance!)
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-16.10, -0.25);
  wallShape.lineTo( 16.00, -0.25);
  wallShape.lineTo( 17.45,  2.10);
  wallShape.lineTo( 12.60,  4.85);
  wallShape.lineTo(-15.80,  4.85);
  wallShape.lineTo(-17.10,  2.65);
  wallShape.closePath();
  const wallProto = this._extrudeSideProfile(wallShape, 0.34, matSkirt, 0.03, 0.03);

  for (const sx of [-1, 1]) {
    const wall = wallProto.clone();
    wall.position.x = sx * 6.82;
    chassis.add(wall);

    // Signature Maus/Ratte mud-ejection cutouts along lower side skirt
    for (let m = -4; m <= 4; m++) {
      chassis.add(makeBox(0.38, 0.56, 1.35, matArmorDk, sx * 6.84, 0.12, m * 3.30));
    }
    // Flush Silver Directive NERA blocks along full 32m flanks
    for (let n = -4; n <= 4; n++) {
      chassis.add(makeBox(0.18, 1.35, 2.95, matNERA, sx * 7.02, 2.85, n * 3.30));
    }
    // Crimson tactical belt stripe + Stenciled P.1000 RATTE hull decals
    chassis.add(makeBox(0.10, 0.44, 27.60, matCrimson, sx * 7.12, 4.25, -0.80));
    chassis.add(makeBox(0.08, 1.25, 5.80, matDecal, sx * 7.14, 2.85, 3.60));
    chassis.add(makeBox(0.08, 1.25, 5.80, matDecal, sx * 7.14, 2.85, -8.40));

    // Side boarding ladders (2 per flank — iconic 1:1 blueprint scale reference!)
    for (const lz of [8.5, -2.8]) {
      chassis.add(makeBox(0.18, 4.60, 0.10, matSteel, sx * 7.18, 2.40, lz - 0.32));
      chassis.add(makeBox(0.18, 4.60, 0.10, matSteel, sx * 7.18, 2.40, lz + 0.32));
      for (let ry = 0.45; ry <= 4.55; ry += 0.46) {
        chassis.add(makeBox(0.20, 0.07, 0.64, matSteel, sx * 7.18, ry, lz));
      }
    }

    // Track bay roof armor liner above the 3.60m-wide live closed-loop tracks
    chassis.add(makeBox(3.85, 0.28, 31.20, matArmorDk, sx * 4.75, 2.02, -0.10));

    // Heavy front tow shackles, armored headlights & stern taillights
    chassis.add(makeBox(0.42, 0.48, 0.72, matSteel, sx * 4.20, 2.15, 17.40));
    chassis.add(makeBox(0.72, 0.34, 0.28, matArmorDk, sx * 4.95, 3.85, 15.25));
    chassis.add(makeBox(0.58, 0.22, 0.14, sx < 0 ? matHeadlightL : matHeadlightR, sx * 4.95, 3.85, 15.40));
    chassis.add(makeBox(0.68, 0.30, 0.14, sx < 0 ? matTaillightL : matTaillightR, sx * 4.95, 3.75, -16.65));
  }

  // Forward armored bridge vision slits & periscope brow
  chassis.add(makeBox(7.40, 0.54, 0.32, matArmorDk, 0, 5.35, 11.65));
  chassis.add(makeBox(6.40, 0.22, 0.12, matOptic, 0, 5.35, 11.82));
  for (const dx of [-2.80, 0, 2.80]) {
    chassis.add(makeCyl(0.45, 0.50, 0.18, 12, matArmorDk, dx, 5.92, 10.65));
  }

  // Mid-deck twin MAN U-Boat Marine Diesel louvered cooling bays & stern exhaust stacks
  chassis.add(makeBox(6.40, 0.22, 11.60, matArmorDk, 0, 4.92, -5.80));
  for (const sx of [-1.55, 1.55]) {
    for (let gz = -1.6; gz >= -9.8; gz -= 1.35) {
      chassis.add(makeBox(2.35, 0.16, 0.96, matSteelDk, sx, 5.02, gz));
      chassis.add(makeBox(2.20, 0.08, 0.14, matSteel, sx, 5.10, gz));
    }
  }
  for (let ex = -3.2; ex <= 3.25; ex += 1.6) {
    chassis.add(makeCyl(0.36, 0.42, 3.20, 10, matSteelDk, ex, 3.45, -17.05));
  }

  // 14 Giant Spinning Roadwheel Assemblies (7 per side) + Front Idlers & Rear Sprockets
  // Note: builder_vehicle_assembly.js syncs roadWheelsL/R Y directly to live physics wheelAssemblies!
  const roadWheelsL = [], roadWheelsR = [], trackSprockets = [], trackIdlers = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 4.75;
    const spr = makeCyl(0.98, 0.98, 3.52, 16, matSteel,   tx, 0.95, -14.55, 0, 0, Math.PI * 0.5);
    const idl = makeCyl(0.95, 0.95, 3.50, 16, matSteelDk, tx, 0.95,  14.55, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr);
    trackIdlers.push(idl);

    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 7; w++) {
      const wz = -12.30 + w * 4.10;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.05, wz);
      wg.userData.wheelR = 1.05;
      wg.add(makeCyl(1.02, 1.02, 3.44, 16, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.78, 0.78, 3.50, 14, matGlacis,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.34, 0.36, 3.62, 10, matSteel,   0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // =========================================================================
  // 2. 1:1 SCHARNHORST-CLASS TWIN 280mm SK C/34 BATTLESHIP TURRET [LMB]
  //    (Roof reaches y = 9.85m -> 10.85m-11.0m above ground = exact 1:1!)
  // =========================================================================
  const tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 5.85, 4.65);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(makeCyl(5.15, 5.48, 0.48, 24, matArmorDk, 0, 0.24, 0));

  // Steeply sloped faceted battleship turret house
  const tVerts = [
    [-4.10, 0.35,  5.65], [ 4.10, 0.35,  5.65],
    [-5.05, 0.35,  1.55], [ 5.05, 0.35,  1.55],
    [-4.90, 0.35, -6.10], [ 4.90, 0.35, -6.10],
    [-3.50, 2.65,  4.60], [ 3.50, 2.65,  4.60],
    [-4.20, 2.65,  1.45], [ 4.20, 2.65,  1.45],
    [-4.05, 2.65, -5.50], [ 4.05, 2.65, -5.50],
    [-2.75, 3.85,  3.05], [ 2.75, 3.85,  3.05],
    [-3.20, 3.85, -4.90], [ 3.20, 3.85, -4.90]
  ];
  const tFaces = [
    [0, 1, 7, 6], [6, 7, 13, 12],
    [0, 6, 8, 2], [2, 8, 10, 4],
    [1, 3, 9, 7], [3, 5, 11, 9],
    [6, 12, 14, 10], [8, 6, 10, 8], [7, 11, 15, 13],
    [4, 10, 11, 5], [10, 14, 15, 11],
    [12, 13, 15, 14], [0, 2, 3, 1], [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(tVerts, tFaces, matTurret, 0.25));

  for (const sx of [-1, 1]) {
    tankTurretPivot.add(makeBox(0.14, 0.36, 7.10, matCrimson, sx * 4.65, 1.92, -2.00, 0, 0, sx * 0.34));
    tankTurretPivot.add(makeBox(0.10, 0.94, 4.20, matDecal, sx * 4.58, 1.48, -2.00, 0, 0, sx * 0.34));
    tankTurretPivot.add(makeCyl(0.55, 0.60, 2.30, 12, matSteel, sx * 4.50, 2.95, 1.35, 0, 0, Math.PI * 0.5));
    tankTurretPivot.add(makeBox(0.36, 0.46, 0.36, matOptic, sx * 5.55, 2.95, 1.72));
    tankTurretPivot.add(makeBox(0.10, 0.76, 7.60, matSteel, sx * 5.15, 1.02, -2.00));
  }
  tankTurretPivot.add(makeBox(4.95, 0.18, 7.10, matNERA, 0, 3.92, -0.95));
  tankTurretPivot.add(makeCyl(0.88, 1.02, 0.62, 16, matTurret, 1.62, 4.26, -1.10));
  tankTurretPivot.add(makeBox(0.86, 0.62, 0.88, matArmorDk, -1.50, 4.30, -0.45));
  tankTurretPivot.add(makeBox(0.62, 0.26, 0.10, matOptic, -1.50, 4.32, 0.02));

  // 4-Corner Donnerschild A9 AESA Radar Panels + Hard-Kill APS Burst Rig
  const apsCorners = [[-3.05, 3.90, 2.80], [3.05, 3.90, 2.80], [-3.35, 3.90, -4.65], [3.35, 3.90, -4.65]];
  for (const [ax, ay, az] of apsCorners) {
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(Math.sign(ax), Math.sign(az));
    pod.add(makeBox(0.62, 0.44, 0.34, matArmorDk, 0, 0, 0));
    pod.add(makeBox(0.46, 0.28, 0.08, matSteel, 0, 0, 0.18));
    pod.add(makeBox(0.28, 0.08, 0.08, matApsLed, 0, 0.12, 0.19));
    pod.add(makeCyl(0.095, 0.095, 0.62, 8, matSteelDk, -0.16, 0.34, 0.08, 0.55, 0, 0));
    pod.add(makeCyl(0.095, 0.095, 0.62, 8, matSteelDk,  0.16, 0.34, 0.08, 0.55, 0, 0));
    pod.add(makeCyl(0.085, 0.085, 0.10, 8, matLws, 0, 0.34, -0.14));
    tankTurretPivot.add(pod);
  }
  const p140ApsFlash = SDK ? SDK.buildHardKillApsRig(apsCorners) : new THREE.Group();
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  // Elevating 1:1 Twin 280mm SK C/34 Naval Guns (15.6m L/54.5 Hollow Barrels, spaced ±1.58m!)
  const tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 1.92, 5.05);
  tankTurretPivot.add(tankGunPitch);

  tankGunPitch.add(makeBox(5.80, 1.85, 1.48, matArmorDk, 0, 0, 0.20));
  const tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  for (const sx of [-1.58, 1.58]) {
    const brl = new THREE.Group();
    brl.position.set(sx, 0, 0);
    brl.add(makeHollow(0.62, 0.28, 2.95, matNERA, 14));
    const mainTube = makeHollow(0.42, 0.21, 13.40, matMainBarrelHot, 16);
    mainTube.position.z = 2.80;
    brl.add(mainTube);
    brl.add(makeBore(0.21, 14.90, 1.20));
    const jacket = makeHollow(0.54, 0.41, 3.15, matTurret, 14);
    jacket.position.z = 5.45;
    brl.add(jacket);
    const collar = makeHollow(0.49, 0.22, 0.68, matSteel, 14);
    collar.position.z = 15.55;
    brl.add(collar);
    tankBarrelSlide.add(brl);
  }

  // Colossal dual-barrel 280mm muzzle flash (exact tip at z = 16.45m!)
  const tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 16.45);
  const matMFlash = new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });
  const matFCore  = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const sx of [-1.58, 1.58]) {
    const fc = new THREE.Mesh(new THREE.ConeGeometry(2.15, 8.2, 10), matMFlash);
    fc.rotation.x = Math.PI * 0.5; fc.position.set(sx, 0, 3.6);
    const fSp = new THREE.Mesh(new THREE.SphereGeometry(1.30, 8, 8), matFCore);
    fSp.position.set(sx, 0, 0.7);
    tankMainFlash.add(fc, fSp);
  }
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  const tankCoaxFlash = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.8, 7), matMFlash);
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0, 6.8);
  tankCoaxFlash.visible = false;
  tankGunPitch.add(tankCoaxFlash);

  // =========================================================================
  // 3. 2× FULL 1:1 SCALE SCULPTED PzKpfw VIII MAUS 128mm STERN TURRETS!
  //    (Exact 1:1 Maus-M geometry from pzkpfw_maus_m.js — sits cleanly on 14m stern!)
  // =========================================================================
  const self = this;
  function buildMausSternTurret(posX, posY, posZ) {
    const yawPiv = new THREE.Group();
    yawPiv.position.set(posX, posY, posZ);
    yawPiv.rotation.y = Math.PI;
    chassis.add(yawPiv);

    yawPiv.add(makeCyl(1.52, 1.62, 0.22, 20, matSteelDk, 0, 0.11, 0));

    const mVerts = [
      [-1.48, 0.08,  1.88], [ 1.48, 0.08,  1.88],
      [-1.62, 0.08, -0.15], [ 1.62, 0.08, -0.15],
      [-1.48, 0.08, -2.75], [ 1.48, 0.08, -2.75],
      [-1.02, 1.28,  1.72], [ 1.02, 1.28,  1.72],
      [-1.08, 1.28, -0.15], [ 1.08, 1.28, -0.15],
      [-1.00, 1.28, -2.45], [ 1.00, 1.28, -2.45]
    ];
    const mFaces = [
      [0, 6, 8, 2], [2, 8, 10, 4], [1, 3, 9, 7], [3, 5, 11, 9],
      [4, 10, 11, 5], [6, 7, 9, 8], [8, 9, 11, 10], [0, 2, 3, 1], [2, 4, 5, 3]
    ];
    yawPiv.add(self._buildFacetedMesh(mVerts, mFaces, matTurret, 0.26));

    const cfVerts = [], cfFaces = [], nArc = 7;
    for (let i = 0; i <= nArc; i++) {
      const u = i / nArc;
      const ang = -Math.PI * 0.42 + u * Math.PI * 0.84;
      const y = 0.08 + u * 1.20;
      const hw = 1.48 * (1 - u) + 1.02 * u;
      const zBase = 1.88 * (1 - u) + 1.72 * u;
      const zCurve = zBase + Math.cos(ang) * 0.48;
      cfVerts.push([-hw, y, zCurve], [hw, y, zCurve], [-hw, y, zBase - 0.10], [hw, y, zBase - 0.10]);
    }
    for (let i = 0; i < nArc; i++) {
      const a = i * 4, b = (i + 1) * 4;
      cfFaces.push([a, a + 1, b + 1, b], [a, b, b + 2, a + 2], [a + 1, a + 3, b + 3, b + 1]);
    }
    cfFaces.push([0, 2, 3, 1]);
    const topI = nArc * 4;
    cfFaces.push([topI, topI + 1, topI + 3, topI + 2]);
    yawPiv.add(self._buildFacetedMesh(cfVerts, cfFaces, matTurret, 0.26));

    for (const sx of [-1, 1]) {
      yawPiv.add(makeBox(0.05, 0.36, 1.62, matMausDecal, sx * 1.35, 0.68, -0.55, 0, 0, sx * 0.42));
      yawPiv.add(makeBox(0.05, 0.18, 1.18, matCrimson, sx * 1.24, 0.96, 0.55, 0, 0, sx * 0.42));
      for (let sm = 0; sm < 3; sm++) {
        yawPiv.add(makeCyl(0.044, 0.044, 0.34, 8, matSteelDk, sx * (1.12 + sm * 0.04), 1.06 + sm * 0.03, 1.28 - sm * 0.16, 0.52, sx * 0.36, 0));
      }
    }
    yawPiv.add(makeBox(1.88, 0.08, 3.45, matNERA, 0, 1.32, -0.45));

    const pitchPiv = new THREE.Group();
    pitchPiv.position.set(0, 0.68, 2.18);
    yawPiv.add(pitchPiv);

    pitchPiv.add(makeCyl(0.46, 0.46, 1.42, 16, matArmorDk, 0, 0, 0.12, 0, 0, Math.PI * 0.5));

    const barrelSlide = new THREE.Group();
    pitchPiv.add(barrelSlide);

    const main128 = new THREE.Group();
    main128.position.set(-0.18, 0, 0);
    main128.add(makeHollow(0.175, 0.068, 1.85, matNERA, 14));
    const tube128 = makeHollow(0.128, 0.068, 5.85, matAutoBarrelHot, 14);
    tube128.position.z = 1.75;
    main128.add(tube128);
    main128.add(makeBore(0.068, 6.80, 0.75));
    const evac128 = makeHollow(0.195, 0.126, 0.86, matTurret, 14);
    evac128.position.z = 3.45;
    main128.add(evac128);
    barrelSlide.add(main128);

    const coax75 = new THREE.Group();
    coax75.position.set(0.30, -0.02, 0);
    coax75.add(makeHollow(0.105, 0.042, 3.10, matSteelDk, 12));
    coax75.add(makeBore(0.042, 3.00, 0.10));
    barrelSlide.add(coax75);

    const muzzleTip = new THREE.Object3D();
    muzzleTip.position.set(-0.18, 0, 7.70);
    pitchPiv.add(muzzleTip);

    const flashMesh = new THREE.Group();
    flashMesh.position.set(-0.18, 0, 7.75);
    const mfCone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.8, 9), matMFlash);
    mfCone.rotation.x = Math.PI * 0.5; mfCone.position.z = 1.75;
    const mfCore = new THREE.Mesh(new THREE.SphereGeometry(0.56, 8, 8), matFCore);
    flashMesh.add(mfCone, mfCore);
    flashMesh.visible = false;
    pitchPiv.add(flashMesh);

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(barrelSlide, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
      KK.mergeStaticGroup(pitchPiv, new Set([barrelSlide, muzzleTip, flashMesh]), { castShadow: false, receiveShadow: true, noVcCollapse: true });
      KK.mergeStaticGroup(yawPiv, new Set([pitchPiv]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    return { yawPiv, pitchPiv, barrelSlide, muzzleTip, flashMesh, recoil: 0, flashTimer: 0 };
  }

  const ratteRearTurrets = [
    buildMausSternTurret(-3.85, 4.85, -12.35),
    buildMausSternTurret( 3.85, 4.85, -12.35)
  ];

  // =========================================================================
  // 4. 4× MID-DECK TWIN-37mm ANTI-AIR FLAK TURRETS
  // =========================================================================
  const ratteAaTurrets = [];
  for (const sx of [-4.55, 4.55]) {
    for (const az of [-3.20, -7.45]) {
      const yawPiv = new THREE.Group();
      yawPiv.position.set(sx, 4.85, az);
      chassis.add(yawPiv);

      yawPiv.add(makeCyl(1.25, 1.40, 0.46, 12, matArmorDk, 0, 0.23, 0));
      yawPiv.add(makeBox(1.88, 0.92, 2.08, matTurret, 0, 0.88, -0.05));
      yawPiv.add(makeBox(1.94, 0.12, 1.75, matCrimson, 0, 1.22, -0.05));

      const pitchPiv = new THREE.Group();
      pitchPiv.position.set(0, 1.02, 0.78);
      yawPiv.add(pitchPiv);
      for (const bx of [-0.34, 0.34]) {
        pitchPiv.add(makeCyl(0.065, 0.092, 3.05, 8, matAutoBarrelHot, bx, 0, 1.50, Math.PI * 0.5, 0, 0));
      }
      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(pitchPiv, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
        KK.mergeStaticGroup(yawPiv, new Set([pitchPiv]), { castShadow: false, receiveShadow: true, noVcCollapse: true });
      }
      ratteAaTurrets.push({ yawPiv, pitchPiv });
    }
  }

  // =========================================================================
  // 5. FULL 1:1 MULTI-DECK BATTLESHIP 3D CUTAWAY X-RAY [X] (p140XrayAnim!)
  // =========================================================================
  if (SDK && SDK.registerShellMats) {
    SDK.registerShellMats(chassis, [
      matGlacis, matTurret, matSkirt, matArmorDk, matNERA, matSteel, matSteelDk,
      matTrack, matCrimson, matOptic, matDecal, matMausDecal, matMainBarrelHot, matAutoBarrelHot
    ]);
  }
  const matXEng    = new THREE.MeshStandardMaterial({ color: 0xee7722, emissive: 0x7a3408, emissiveIntensity: 0.48, roughness: 0.40, metalness: 0.65 });
  const matXElec   = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.72 });
  const matXCrew   = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x166534, emissiveIntensity: 0.45, roughness: 0.45, metalness: 0.35 });
  const matXBreech = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x334155, emissiveIntensity: 0.42, roughness: 0.38, metalness: 0.72 });
  const matXAmmo   = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.52, roughness: 0.32, metalness: 0.75 });
  const matXRam    = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0x991b1b, emissiveIntensity: 0.62, roughness: 0.30, metalness: 0.60 });

  const xrayRoot = new THREE.Group();
  for (const sx of [-1.95, 1.95]) {
    xrayRoot.add(makeBox(2.40, 2.45, 8.10, matXEng, sx, 2.15, -4.80));
    for (let cy = 0; cy < 6; cy++) {
      xrayRoot.add(makeCyl(0.40, 0.42, 0.85, 8, matXEng, sx - 0.68, 3.60, -1.60 - cy * 1.25, 0, 0,  0.32));
      xrayRoot.add(makeCyl(0.40, 0.42, 0.85, 8, matXEng, sx + 0.68, 3.60, -1.60 - cy * 1.25, 0, 0, -0.32));
    }
    xrayRoot.add(makeCyl(1.02, 1.02, 2.90, 14, matXElec, sx * 1.45, 1.65, -13.10, 0, 0, Math.PI * 0.5));
    xrayRoot.add(makeCyl(1.45, 1.45, 2.85, 12, matXBreech, sx * 1.98, 3.10, -12.35));
    xrayRoot.add(makeBox(1.65, 1.25, 2.15, matXAmmo, sx * 1.98, 1.65, -10.35));
  }
  xrayRoot.add(makeBox(5.50, 1.75, 3.10, matXCrew, 0, 3.15, 10.80));
  for (const cx of [-1.95, -0.65, 0.65, 1.95]) {
    xrayRoot.add(makeCyl(0.36, 0.42, 1.45, 8, matXCrew, cx, 3.45, 11.00));
  }
  xrayRoot.add(makeCyl(3.75, 3.85, 4.45, 16, matXBreech, 0, 3.05, 4.65));
  for (const sx of [-4.55, 4.55]) {
    for (const az of [-3.20, -7.45]) {
      xrayRoot.add(makeBox(1.25, 1.25, 1.25, matXAmmo, sx, 3.65, az));
    }
  }
  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(xrayRoot, null, { castShadow: false, receiveShadow: false, noVcCollapse: true });
  }

  const turX = new THREE.Group();
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 1.92, 5.05);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -2.15);
  for (const sx of [-1.58, 1.58]) {
    breechX.add(makeBox(1.25, 1.18, 3.45, matXBreech, sx, 0, 0));
    breechX.add(makeCyl(0.32, 0.32, 3.10, 10, matXElec, sx, -0.80, 0.20, Math.PI * 0.5, 0, 0));
  }
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  const rackShells = [];
  for (const side of [-1, 1]) {
    for (let r = 0; r < 14; r++) {
      const col = r % 2, row = Math.floor(r / 2) % 4, depth = Math.floor(r / 8);
      const shM = makeCyl(0.185, 0.185, 2.55, 8, matXAmmo, side * (2.40 + col * 0.46), 0.92 + row * 0.46, -2.40 - depth * 1.50, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  const ramShell = makeCyl(0.20, 0.20, 2.65, 8, matXRam, 0, 1.92, -2.00, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.125, 0.125, 3.20, 8, matXBreech, 0, 1.92, -4.10, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);

  const p140XrayAnim = {
    xrayRoot, turX, breechX, gunPivotX, rackShells, ramShell, ramRod,
    partMats: { engine: matXEng, gearbox: matXElec },
    breechBaseZ: -2.15, ramShellBaseZ: -2.00, ramRodBaseZ: -4.10, ramStroke: 3.05
  };

  // Batch static hull, main turret, barrels & roadwheels for locked 60 FPS!
  if (KK.mergeStaticGroup) {
    for (let i = 0; i < roadWheelsL.length; i++) KK.mergeStaticGroup(roadWheelsL[i], null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
    for (let i = 0; i < roadWheelsR.length; i++) KK.mergeStaticGroup(roadWheelsR[i], null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
    KK.mergeStaticGroup(tankBarrelSlide, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
    KK.mergeStaticGroup(tankGunPitch, new Set([tankBarrelSlide, tankMainFlash, tankCoaxFlash]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    KK.mergeStaticGroup(tankTurretPivot, new Set([tankGunPitch, p140ApsFlash]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    const hullSkip = new Set([
      tankTurretPivot,
      ...trackSprockets, ...trackIdlers,
      ...roadWheelsL, ...roadWheelsR,
      ...ratteRearTurrets.map((t) => t.yawPiv),
      ...ratteAaTurrets.map((t) => t.yawPiv)
    ]);
    KK.mergeStaticGroup(chassis, hullSkip, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }

  // LIVE SUSPENSION-FOLLOWING 3.60m-WIDE BATTLESHIP CLOSED-LOOP TRACKS (Hugs ground!)
  const trkOpts = {
    trackW: 3.60, matTrack, matGrouser: matSteelDk,
    zF: 14.55, zFN: 15.65, zR: -14.55, zRT: -15.65,
    yTop: 1.75, yFrontBot: 0.05, yRearBot: 0.05,
    nSpans: 32, nCleats: 72, spanH: 0.24, spanL: 1.45, cleatH: 0.14, cleatL: 0.28
  };
  const trackSys = {
    left:  SDK && SDK.buildClosedTrackSide ? SDK.buildClosedTrackSide(root, Object.assign({ sx: -1, tx: -4.75 }, trkOpts)) : null,
    right: SDK && SDK.buildClosedTrackSide ? SDK.buildClosedTrackSide(root, Object.assign({ sx:  1, tx:  4.75 }, trkOpts)) : null,
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR, rollersL: [], rollersR: []
  };

  const cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
    p140ApsFlash, p140XrayAnim, trackSys, matMainBarrelHot, matAutoBarrelHot,
    ratteRearTurrets, ratteAaTurrets,
    plateText: "P1000-RT", hlY: 3.85, hlZ: 15.45, hlSpread: 4.95, roundHL: false
  });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("p1000_ratte", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 5.15, roofY: 6.25, seatZ: 8.60, yFloor: 3.95, cabW: 4.80, windZ: 11.60, windY: 5.35, windTilt: -0.15, special: "t72_periscope"
  });
}
