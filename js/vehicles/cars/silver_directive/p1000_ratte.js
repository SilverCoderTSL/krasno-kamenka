// ============================================================================
// js/vehicles/cars/silver_directive/p1000_ratte.js — LANDKREUZER P.1000 "RATTE"
// Museum-Grade Silver Directive Amphibious Land-Battleship:
//   • Sculpted Watertight _extrudeSideProfile Dreadnought Hull (26.8m × 10.6m)
//     in Winter-Basalt Hex-Splinter Camo + Stenciled Silver Directive Decals
//   • Faceted Scharnhorst-Class Twin 280mm SK C/34 Main Turret w/ Hollow Bores,
//     Rangefinder Ears, Catwalks & 4-Corner Donnerschild Hard-Kill APS [LMB]
//   • 2× Authentic Sculpted PzKpfw VIII Maus 128mm/75mm Stern Turrets (reusing
//     the exact sloped-cheek + curved-shield Maus geometry!) [RMB to Fire!]
//   • 4× Mid-Deck Autonomous Twin-37mm Anti-Air Flak Turrets
//   • Full Multi-Deck 3D Cutaway X-Ray [X]: Twin MAN V12 U-Boat Diesels,
//     Electric Traction Motors, Bridge Crew, 28× Depleting 280mm Shells & Rammer
//   • Full KK.mergeStaticGroup(..., { noVcCollapse: true }) batching for 60 FPS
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
    map: SDK ? SDK.makeSideDecalTex("P.1000 RATTE", "LANDKREUZER • SILVER DIRECTIVE") : null,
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
  // 1. SCULPTED MONOLITHIC DREADNOUGHT HULL (26.8m × 10.6m)
  // =========================================================================
  // Central watertight armored hull core (between triple-track sponsons)
  const coreShape = new THREE.Shape();
  coreShape.moveTo(-11.40, 1.05);
  coreShape.lineTo( 10.20, 1.05);
  coreShape.lineTo( 13.10, 2.55); // Lower prow beak
  coreShape.lineTo(  9.40, 4.68); // Steep 52° battleship upper glacis
  coreShape.lineTo(-11.80, 4.68); // Flat main armored deck (y = 4.68m)
  coreShape.lineTo(-12.70, 3.10); // Sloped stern plate
  coreShape.closePath();
  chassis.add(this._extrudeSideProfile(coreShape, 4.20, matGlacis, 0.04, 0.04));

  // Full-width upper armored citadel bridging cleanly over triple-track sponsons (width 10.20m)
  const deckShape = new THREE.Shape();
  deckShape.moveTo(-12.70, 2.55);
  deckShape.lineTo( 13.10, 2.55);
  deckShape.lineTo(  9.40, 4.68);
  deckShape.lineTo(-11.80, 4.68);
  deckShape.closePath();
  chassis.add(this._extrudeSideProfile(deckShape, 10.20, matGlacis, 0.04, 0.04));

  // Stepped forward barbette casemate supporting the Scharnhorst 280mm turret
  const barbShape = new THREE.Shape();
  barbShape.moveTo(-2.40, 4.65);
  barbShape.lineTo( 9.20, 4.65);
  barbShape.lineTo( 8.20, 5.42);
  barbShape.lineTo(-1.80, 5.42);
  barbShape.closePath();
  chassis.add(this._extrudeSideProfile(barbShape, 8.60, matTurret, 0.03, 0.03));

  // Flush full-height outer armored side skirts + NERA applique + mud cutouts + decals + boarding ladders
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-12.20, 1.48);
  wallShape.lineTo( 12.10, 1.48);
  wallShape.lineTo( 13.10, 2.55);
  wallShape.lineTo(  9.40, 4.68);
  wallShape.lineTo(-11.80, 4.68);
  wallShape.lineTo(-12.70, 3.10);
  wallShape.closePath();
  const wallProto = this._extrudeSideProfile(wallShape, 0.24, matSkirt, 0.02, 0.02);

  for (const sx of [-1, 1]) {
    const wall = wallProto.clone();
    wall.position.x = sx * 5.14;
    chassis.add(wall);

    // Signature Maus/Ratte mud-ejection cutouts along lower side armor
    for (let m = -4; m <= 4; m++) {
      chassis.add(makeBox(0.28, 0.42, 0.96, matArmorDk, sx * 5.15, 1.72, m * 2.45));
    }
    // Flush Silver Directive NERA blocks along full flanks
    for (let n = -4; n <= 4; n++) {
      chassis.add(makeBox(0.14, 1.05, 2.15, matNERA, sx * 5.30, 3.25, n * 2.45));
    }
    // Crimson tactical belt stripe + Stenciled P.1000 RATTE hull decal
    chassis.add(makeBox(0.08, 0.34, 20.60, matCrimson, sx * 5.38, 4.25, -0.50));
    chassis.add(makeBox(0.06, 0.96, 4.40, matDecal, sx * 5.40, 3.25, 2.60));
    chassis.add(makeBox(0.06, 0.96, 4.40, matDecal, sx * 5.40, 3.25, -6.20));

    // Side boarding ladders (2 per flank)
    for (const lz of [6.4, -2.0]) {
      chassis.add(makeBox(0.16, 3.20, 0.08, matSteel, sx * 5.42, 3.05, lz - 0.28));
      chassis.add(makeBox(0.16, 3.20, 0.08, matSteel, sx * 5.42, 3.05, lz + 0.28));
      for (let ry = 1.75; ry <= 4.45; ry += 0.45) {
        chassis.add(makeBox(0.18, 0.06, 0.56, matSteel, sx * 5.42, ry, lz));
      }
    }

    // 3 Parallel Continuous Heavy Track Bands per side (6 tracks total!)
    chassis.add(makeBox(3.02, 0.22, 23.60, matArmorDk, sx * 3.65, 2.38, -0.10));
    for (const tOff of [-0.92, 0.0, 0.92]) {
      const tx = sx * 3.65 + tOff;
      chassis.add(makeBox(0.76, 0.18, 20.80, matTrack, tx, 0.16, -0.10));
      chassis.add(makeBox(0.76, 0.16, 22.80, matTrack, tx, 2.02, -0.10));
      chassis.add(makeBox(0.76, 0.18, 2.65, matTrack, tx, 1.04,  11.15, -0.68, 0, 0));
      chassis.add(makeBox(0.76, 0.18, 2.65, matTrack, tx, 1.04, -11.35,  0.68, 0, 0));
    }

    // Heavy front tow shackles, armored headlights & stern taillights
    chassis.add(makeBox(0.32, 0.36, 0.54, matSteel, sx * 3.20, 2.62, 13.05));
    chassis.add(makeBox(0.56, 0.28, 0.22, matArmorDk, sx * 3.75, 3.92, 11.45));
    chassis.add(makeBox(0.44, 0.18, 0.12, sx < 0 ? matHeadlightL : matHeadlightR, sx * 3.75, 3.92, 11.56));
    chassis.add(makeBox(0.52, 0.24, 0.12, sx < 0 ? matTaillightL : matTaillightR, sx * 3.75, 3.85, -12.35));
  }

  // Forward armored bridge vision slits & periscope brow
  chassis.add(makeBox(5.60, 0.42, 0.26, matArmorDk, 0, 5.05, 8.75));
  chassis.add(makeBox(4.80, 0.16, 0.10, matOptic, 0, 5.05, 8.88));
  for (const dx of [-2.10, 0, 2.10]) {
    chassis.add(makeCyl(0.36, 0.40, 0.14, 12, matArmorDk, dx, 5.48, 8.05));
  }

  // Mid-deck twin U-Boat Marine Diesel louvered cooling bays & stern exhaust stacks
  chassis.add(makeBox(4.80, 0.16, 8.80, matArmorDk, 0, 4.72, -4.40));
  for (const sx of [-1.15, 1.15]) {
    for (let gz = -1.4; gz >= -7.4; gz -= 1.0) {
      chassis.add(makeBox(1.75, 0.12, 0.72, matSteelDk, sx, 4.80, gz));
      chassis.add(makeBox(1.65, 0.06, 0.10, matSteel, sx, 4.86, gz));
    }
  }
  for (let ex = -2.4; ex <= 2.45; ex += 1.2) {
    chassis.add(makeCyl(0.28, 0.34, 2.45, 10, matSteelDk, ex, 3.45, -12.65));
  }

  // 14 Giant Spinning Roadwheel Assemblies (7 per side) + Front Idlers & Rear Sprockets
  const roadWheelsL = [], roadWheelsR = [], trackSprockets = [], trackIdlers = [];
  for (const sx of [-1, 1]) {
    const spr = makeCyl(0.82, 0.82, 2.74, 14, matSteel, sx * 3.65, 1.55, -10.85, 0, 0, Math.PI * 0.5);
    const idl = makeCyl(0.80, 0.80, 2.72, 14, matSteelDk, sx * 3.65, 1.55,  10.85, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr);
    trackIdlers.push(idl);

    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 7; w++) {
      const wz = -9.20 + w * 3.06;
      const wg = new THREE.Group();
      wg.position.set(sx * 3.65, 0.96, wz);
      wg.userData.wheelR = 0.92;
      wg.add(makeCyl(0.90, 0.90, 2.68, 16, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.70, 0.70, 2.74, 14, matGlacis,  0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.28, 0.30, 2.84, 10, matSteel,   0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // =========================================================================
  // 2. FACETED SCHARNHORST-CLASS TWIN 280mm SK C/34 BATTLESHIP TURRET [LMB]
  // =========================================================================
  const tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 5.42, 3.45);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(makeCyl(3.95, 4.22, 0.38, 24, matArmorDk, 0, 0.19, 0));

  // Steeply sloped faceted battleship turret house (true Scharnhorst C/34 geometry!)
  const tVerts = [
    // Base ring (y = 0.28)
    [-3.15, 0.28,  4.35], [ 3.15, 0.28,  4.35], // 0,1 front base
    [-3.85, 0.28,  1.20], [ 3.85, 0.28,  1.20], // 2,3 mid-front base
    [-3.75, 0.28, -4.65], [ 3.75, 0.28, -4.65], // 4,5 rear bustle base
    // Mid-shoulder ring (y = 2.05)
    [-2.70, 2.05,  3.55], [ 2.70, 2.05,  3.55], // 6,7 front shoulder
    [-3.20, 2.05,  1.10], [ 3.20, 2.05,  1.10], // 8,9 mid shoulder
    [-3.10, 2.05, -4.20], [ 3.10, 2.05, -4.20], // 10,11 rear shoulder
    // Sloped top deck ring (y = 2.95)
    [-2.10, 2.95,  2.35], [ 2.10, 2.95,  2.35], // 12,13 front roof
    [-2.45, 2.95, -3.75], [ 2.45, 2.95, -3.75]  // 14,15 rear roof
  ];
  const tFaces = [
    [0, 1, 7, 6],     // sloped frontal battleship face
    [6, 7, 13, 12],   // upper frontal roof glacis
    [0, 6, 8, 2],     // left front cheek
    [2, 8, 10, 4],    // left flank
    [1, 3, 9, 7],     // right front cheek
    [3, 5, 11, 9],    // right flank
    [6, 12, 14, 10],  // left upper bevel
    [8, 6, 10, 8],
    [7, 11, 15, 13],  // right upper bevel
    [4, 10, 11, 5],   // lower stern face
    [10, 14, 15, 11], // upper stern bevel
    [12, 13, 15, 14], // flat roof deck
    [0, 2, 3, 1],     // underside
    [2, 4, 5, 3]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(tVerts, tFaces, matTurret, 0.25));

  for (const sx of [-1, 1]) {
    // Crimson tactical chevron + Stenciled turret flank decal
    tankTurretPivot.add(makeBox(0.10, 0.28, 5.40, matCrimson, sx * 3.55, 1.48, -1.55, 0, 0, sx * 0.34));
    tankTurretPivot.add(makeBox(0.08, 0.72, 3.20, matDecal, sx * 3.50, 1.15, -1.55, 0, 0, sx * 0.34));
    // Stereoscopic battleship optical rangefinder "ears"
    tankTurretPivot.add(makeCyl(0.42, 0.46, 1.75, 12, matSteel, sx * 3.45, 2.25, 1.05, 0, 0, Math.PI * 0.5));
    tankTurretPivot.add(makeBox(0.28, 0.36, 0.28, matOptic, sx * 4.25, 2.25, 1.32));
    // Turret catwalk handrails
    tankTurretPivot.add(makeBox(0.08, 0.58, 5.80, matSteel, sx * 3.92, 0.78, -1.55));
  }
  // Roof NERA pad, Commander Cupola & Zielfalken CITV
  tankTurretPivot.add(makeBox(3.80, 0.14, 5.40, matNERA, 0, 3.00, -0.75));
  tankTurretPivot.add(makeCyl(0.68, 0.78, 0.48, 16, matTurret, 1.25, 3.26, -0.85));
  tankTurretPivot.add(makeBox(0.66, 0.48, 0.68, matArmorDk, -1.15, 3.30, -0.35));
  tankTurretPivot.add(makeBox(0.48, 0.20, 0.08, matOptic, -1.15, 3.32, 0.02));

  // 4-Corner Donnerschild A9 AESA Radar Panels + Hard-Kill APS Burst Rig
  const apsCorners = [[-2.35, 2.98, 2.15], [2.35, 2.98, 2.15], [-2.55, 2.98, -3.55], [2.55, 2.98, -3.55]];
  for (const [ax, ay, az] of apsCorners) {
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(Math.sign(ax), Math.sign(az));
    pod.add(makeBox(0.48, 0.34, 0.26, matArmorDk, 0, 0, 0));
    pod.add(makeBox(0.36, 0.22, 0.06, matSteel, 0, 0, 0.14));
    pod.add(makeBox(0.22, 0.06, 0.06, matApsLed, 0, 0.09, 0.15));
    pod.add(makeCyl(0.075, 0.075, 0.48, 8, matSteelDk, -0.12, 0.26, 0.06, 0.55, 0, 0));
    pod.add(makeCyl(0.075, 0.075, 0.48, 8, matSteelDk,  0.12, 0.26, 0.06, 0.55, 0, 0));
    pod.add(makeCyl(0.065, 0.065, 0.08, 8, matLws, 0, 0.26, -0.10));
    tankTurretPivot.add(pod);
  }
  const p140ApsFlash = SDK ? SDK.buildHardKillApsRig(apsCorners) : new THREE.Group();
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  // Elevating Twin 280mm SK C/34 Naval Guns (Hollow Extruded Bores!)
  const tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 1.48, 3.85);
  tankTurretPivot.add(tankGunPitch);

  tankGunPitch.add(makeBox(4.45, 1.42, 1.15, matArmorDk, 0, 0, 0.15));
  const tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);
  for (const sx of [-1.22, 1.22]) {
    const brl = new THREE.Group();
    brl.position.set(sx, 0, 0);
    // Heavy naval blast sleeve
    brl.add(makeHollow(0.48, 0.22, 2.25, matNERA, 14));
    // Tapered hollow 280mm battleship barrel
    const mainTube = makeHollow(0.34, 0.17, 10.20, matMainBarrelHot, 16);
    mainTube.position.z = 2.15;
    brl.add(mainTube);
    brl.add(makeBore(0.17, 11.40, 0.90));
    // Mid-barrel reinforcing jacket & flanged muzzle collar
    const jacket = makeHollow(0.42, 0.33, 2.40, matTurret, 14);
    jacket.position.z = 4.20;
    brl.add(jacket);
    const collar = makeHollow(0.39, 0.18, 0.52, matSteel, 14);
    collar.position.z = 11.88;
    brl.add(collar);
    tankBarrelSlide.add(brl);
  }

  // Colossal dual-barrel 280mm muzzle flash
  const tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 12.65);
  const matMFlash = new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });
  const matFCore  = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const sx of [-1.22, 1.22]) {
    const fc = new THREE.Mesh(new THREE.ConeGeometry(1.75, 6.8, 10), matMFlash);
    fc.rotation.x = Math.PI * 0.5; fc.position.set(sx, 0, 3.0);
    const fSp = new THREE.Mesh(new THREE.SphereGeometry(1.05, 8, 8), matFCore);
    fSp.position.set(sx, 0, 0.6);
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
  // 3. 2× AUTHENTIC SCULPTED PzKpfw VIII MAUS 128mm STERN TURRETS! [RMB]
  //    (Exact sloped-cheek + seamless curved-shield geometry from pzkpfw_maus_m!)
  // =========================================================================
  const self = this;
  function buildMausSternTurret(posX, posY, posZ) {
    const yawPiv = new THREE.Group();
    yawPiv.position.set(posX, posY, posZ);
    yawPiv.rotation.y = Math.PI; // Default stern-facing watch!
    chassis.add(yawPiv);

    const turScale = new THREE.Group();
    turScale.scale.set(0.86, 0.86, 0.86);
    yawPiv.add(turScale);

    turScale.add(makeCyl(1.52, 1.62, 0.18, 20, matSteelDk, 0, 0.08, 0));

    // Exact Maus-M sloped faceted turret body (26°-28° inward side taper!)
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
    turScale.add(self._buildFacetedMesh(mVerts, mFaces, matTurret, 0.26));

    // Exact seamless curved cast-steel Maus front shield (zero exposed caps!)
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
    turScale.add(self._buildFacetedMesh(cfVerts, cfFaces, matTurret, 0.26));

    // Side decals, crimson chevrons, roof NERA pad & smoke dischargers
    for (const sx of [-1, 1]) {
      turScale.add(makeBox(0.05, 0.36, 1.62, matMausDecal, sx * 1.35, 0.68, -0.55, 0, 0, sx * 0.42));
      turScale.add(makeBox(0.05, 0.18, 1.18, matCrimson, sx * 1.24, 0.96, 0.55, 0, 0, sx * 0.42));
      for (let sm = 0; sm < 3; sm++) {
        turScale.add(makeCyl(0.044, 0.044, 0.34, 8, matSteelDk, sx * (1.12 + sm * 0.04), 1.06 + sm * 0.03, 1.28 - sm * 0.16, 0.52, sx * 0.36, 0));
      }
    }
    turScale.add(makeBox(1.88, 0.08, 3.45, matNERA, 0, 1.32, -0.45));

    // Elevating 128mm KwK 44 + Coaxial 75mm Barrel Assembly (Hollow Bores + Recoil + Flash!)
    const pitchPiv = new THREE.Group();
    pitchPiv.position.set(0, 0.68, 2.18);
    turScale.add(pitchPiv);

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
    const mfCone = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.4, 9), matMFlash);
    mfCone.rotation.x = Math.PI * 0.5; mfCone.position.z = 1.55;
    const mfCore = new THREE.Mesh(new THREE.SphereGeometry(0.50, 8, 8), matFCore);
    flashMesh.add(mfCone, mfCore);
    flashMesh.visible = false;
    pitchPiv.add(flashMesh);

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(barrelSlide, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
      KK.mergeStaticGroup(pitchPiv, new Set([barrelSlide, muzzleTip, flashMesh]), { castShadow: false, receiveShadow: true, noVcCollapse: true });
      KK.mergeStaticGroup(turScale, new Set([pitchPiv]), { castShadow: true, receiveShadow: true, noVcCollapse: true });
    }
    return { yawPiv, pitchPiv, barrelSlide, muzzleTip, flashMesh, recoil: 0, flashTimer: 0 };
  }

  const ratteRearTurrets = [
    buildMausSternTurret(-2.85, 4.68, -9.25),
    buildMausSternTurret( 2.85, 4.68, -9.25)
  ];

  // =========================================================================
  // 4. 4× MID-DECK AUTONOMOUS TWIN-37mm AUTO-FLAK AA TURRETS
  // =========================================================================
  const ratteAaTurrets = [];
  for (const sx of [-3.45, 3.45]) {
    for (const az of [-2.45, -5.65]) {
      const yawPiv = new THREE.Group();
      yawPiv.position.set(sx, 4.68, az);
      chassis.add(yawPiv);

      yawPiv.add(makeCyl(1.05, 1.18, 0.38, 12, matArmorDk, 0, 0.19, 0));
      yawPiv.add(makeBox(1.58, 0.78, 1.76, matTurret, 0, 0.74, -0.05));
      yawPiv.add(makeBox(1.62, 0.10, 1.45, matCrimson, 0, 1.02, -0.05));

      const pitchPiv = new THREE.Group();
      pitchPiv.position.set(0, 0.86, 0.65);
      yawPiv.add(pitchPiv);
      for (const bx of [-0.28, 0.28]) {
        pitchPiv.add(makeCyl(0.055, 0.078, 2.55, 8, matAutoBarrelHot, bx, 0, 1.25, Math.PI * 0.5, 0, 0));
      }
      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(pitchPiv, null, { castShadow: false, receiveShadow: true, noVcCollapse: true });
        KK.mergeStaticGroup(yawPiv, new Set([pitchPiv]), { castShadow: false, receiveShadow: true, noVcCollapse: true });
      }
      ratteAaTurrets.push({ yawPiv, pitchPiv });
    }
  }

  // =========================================================================
  // 5. FULL MULTI-DECK BATTLESHIP 3D CUTAWAY X-RAY [X] (p140XrayAnim!)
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
  // Twin colossal MAN V12Z32/44 U-Boat Marine Diesel Engines (side-by-side in mid-rear engine room)
  for (const sx of [-1.45, 1.45]) {
    xrayRoot.add(makeBox(1.85, 1.95, 6.20, matXEng, sx, 2.55, -3.60));
    for (let cy = 0; cy < 6; cy++) {
      xrayRoot.add(makeCyl(0.32, 0.34, 0.65, 8, matXEng, sx - 0.52, 3.68, -1.20 - cy * 0.96, 0, 0,  0.32));
      xrayRoot.add(makeCyl(0.32, 0.34, 0.65, 8, matXEng, sx + 0.52, 3.68, -1.20 - cy * 0.96, 0, 0, -0.32));
    }
    // Electric traction generators + stern final drive motors
    xrayRoot.add(makeCyl(0.78, 0.78, 2.25, 14, matXElec, sx * 1.45, 2.15, -9.85, 0, 0, Math.PI * 0.5));
    // Rear Maus turret barbette baskets + 128mm ammo drums
    xrayRoot.add(makeCyl(1.15, 1.15, 2.20, 12, matXBreech, sx * 1.96, 3.35, -9.25));
    xrayRoot.add(makeBox(1.25, 0.95, 1.65, matXAmmo, sx * 1.96, 2.10, -7.85));
  }
  // Forward armored bridge & helm crew compartment (4 crew stations)
  xrayRoot.add(makeBox(4.20, 1.35, 2.40, matXCrew, 0, 3.35, 8.20));
  for (const cx of [-1.50, -0.50, 0.50, 1.50]) {
    xrayRoot.add(makeCyl(0.28, 0.32, 1.15, 8, matXCrew, cx, 3.55, 8.35));
  }
  // Main 280mm deep barbette armored hoist cylinder beneath forward Scharnhorst turret
  xrayRoot.add(makeCyl(2.85, 2.95, 3.45, 16, matXBreech, 0, 3.25, 3.45));
  // 4× Mid-deck Flak 37mm ready-ammo bins
  for (const sx of [-3.45, 3.45]) {
    for (const az of [-2.45, -5.65]) {
      xrayRoot.add(makeBox(0.95, 0.95, 0.95, matXAmmo, sx, 3.85, az));
    }
  }
  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(xrayRoot, null, { castShadow: false, receiveShadow: false, noVcCollapse: true });
  }

  // Main Turret Live X-Ray Group (tracks turret yaw, gun pitch, recoil, 28 depleting 280mm shells & rammer!)
  const turX = new THREE.Group();
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 1.48, 3.85);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -1.65);
  for (const sx of [-1.22, 1.22]) {
    breechX.add(makeBox(0.96, 0.92, 2.65, matXBreech, sx, 0, 0));
    breechX.add(makeCyl(0.24, 0.24, 2.40, 10, matXElec, sx, -0.62, 0.15, Math.PI * 0.5, 0, 0)); // Hydraulic recoil cylinders
  }
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  // 28× Colossal 280mm Brass Naval Shells in Twin Ready Magazines (visibly deplete as you fire!)
  const rackShells = [];
  for (const side of [-1, 1]) {
    for (let r = 0; r < 14; r++) {
      const col = r % 2, row = Math.floor(r / 2) % 4, depth = Math.floor(r / 8);
      const shM = makeCyl(0.145, 0.145, 1.95, 8, matXAmmo, side * (1.85 + col * 0.36), 0.72 + row * 0.36, -1.85 - depth * 1.15, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  // Animated 280mm Hydraulic Autoloader Rammer
  const ramShell = makeCyl(0.155, 0.155, 2.05, 8, matXRam, 0, 1.48, -1.55, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.095, 0.095, 2.45, 8, matXBreech, 0, 1.48, -3.15, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);

  const p140XrayAnim = {
    xrayRoot, turX, breechX, gunPivotX, rackShells, ramShell, ramRod,
    breechBaseZ: -1.65, ramShellBaseZ: -1.55, ramRodBaseZ: -3.15, ramStroke: 2.35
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

  const trackSys = {
    sprockets: trackSprockets, idlers: trackIdlers, roadWheelsL, roadWheelsR, rollersL: [], rollersR: []
  };

  const cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
  Object.assign(ctx, {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
    p140ApsFlash, p140XrayAnim, trackSys, matMainBarrelHot, matAutoBarrelHot,
    ratteRearTurrets, ratteAaTurrets,
    plateText: "P1000-RT", hlY: 3.92, hlZ: 11.60, hlSpread: 3.75, roundHL: false
  });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("p1000_ratte", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 4.85, roofY: 5.85, seatZ: 6.50, yFloor: 3.85, cabW: 3.80, windZ: 8.70, windY: 5.05, windTilt: -0.15, special: "t72_periscope"
  });
}
