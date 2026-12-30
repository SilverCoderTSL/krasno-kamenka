// ============================================================================
// PzKpfw VIII "Maus-M" — Reworked Gold-Standard Blueprint v2
// • Authentic Broad, Low-Slung 188T Monolithic Maus Bunker Proportions
//   (Watertight _extrudeSideProfile Hull + Integrated Full-Height Side Armor!)
// • Broad, Crouched Rear-Mounted Maus Turret w/ True 26°-30° Sloped Sides
//   & Seamless Curved Cast-Steel Front Shield (ZERO exposed cylinder caps!)
// • Live Suspension-Following 1.04m Ultra-Wide Closed-Loop Tracks
// • Coaxial Hollow 128mm KwK 44/M ETC + 75mm + Low-Profile 30mm RWS + APS
// • Single Clean Porsche Hybrid-Electric 3D Cutaway X-Ray (Zero Duplicates!)
// ============================================================================
KK.VehicleBuilder.registerCar("pzkpfw_maus_m", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, root, chassis,
    matChrome, matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
  } = ctx;

  let {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys,
    p140SturmGroup, p140ApsFlash, p140XrayAnim,
    p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
    matMainBarrelHot, matAutoBarrelHot,
    plateText, hlY, hlZ, hlSpread, roundHL
  } = ctx;

  plateText = "SD-MAUS-M";
  hlY = 1.66; hlZ = 4.46; hlSpread = 1.42; roundHL = false;

  const SDK = KK.SilverDirectiveKit;
  const M = SDK ? SDK.createMaterials(0x8888) : {};
  const matGlacis = M.matGlacis || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.56, metalness: 0.34 });
  const matTurret = M.matTurret || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.54, metalness: 0.36 });
  const matSkirt = M.matSkirt || new THREE.MeshStandardMaterial({ color: 0x2b323b, roughness: 0.62, metalness: 0.30 });
  const matArmorDk = M.matArmorDk || new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.68, metalness: 0.44 });
  const matNERA = M.matNERA || new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.58, metalness: 0.40 });
  const matSteel = M.matSteel || new THREE.MeshStandardMaterial({ color: 0x454d56, roughness: 0.42, metalness: 0.76 });
  const matSteelDk = M.matSteelDk || new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.54, metalness: 0.68 });
  const matTrack = M.matRubberTrack || new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.90, metalness: 0.24 });
  const matCrimson = M.matCrimson || new THREE.MeshStandardMaterial({ color: 0xe63946, emissive: 0x7a0d16, emissiveIntensity: 0.42, roughness: 0.36, metalness: 0.35 });
  const matOptic = M.matOpticRed || new THREE.MeshStandardMaterial({ color: 0x1a0408, emissive: 0xff2244, emissiveIntensity: 1.05, roughness: 0.14, metalness: 0.85 });
  const matLws = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const matApsLed = new THREE.MeshBasicMaterial({ color: 0xe63946 });
  const matDecal = new THREE.MeshStandardMaterial({
    map: SDK ? SDK.makeSideDecalTex("MAUS-M", "PzKpfw VIII • SILVER DIRECTIVE") : null,
    roughness: 0.48, metalness: 0.30
  });

  matMainBarrelHot = new THREE.MeshStandardMaterial({ color: 0x252b31, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.42, metalness: 0.76 });
  matAutoBarrelHot = new THREE.MeshStandardMaterial({ color: 0x1f2429, emissive: 0xff5500, emissiveIntensity: 0.0, roughness: 0.40, metalness: 0.78 });

  const makeBox = (w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const makeCyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const makeHollow = (rOut, rIn, len, mat, seg = 14) =>
    SDK ? SDK.makeHollowTubeZ(rOut, rIn, len, mat, seg, true) : makeCyl(rOut, rOut, len, seg, mat, 0, 0, len * 0.5, Math.PI * 0.5, 0, 0);
  const makeBore = (rIn, len, zOff) =>
    SDK ? SDK.makeBoreLinerZ(rIn, len, zOff) : new THREE.Object3D();

  // ==========================================================================
  // 1. BROAD, LOW-SLUNG MONOLITHIC MAUS HULL (Continuous _extrudeSideProfile!)
  // ==========================================================================
  // Center hull core between the enclosed 1.04m tracks (width 1.62m -> x = ±0.81m)
  const coreShape = new THREE.Shape();
  coreShape.moveTo(-4.05, 0.52);
  coreShape.lineTo( 3.72, 0.52);
  coreShape.lineTo( 4.62, 1.12); // Lower glacis (35°) to nose beak
  coreShape.lineTo( 3.12, 2.02); // Steep 55° Maus upper glacis to low deck
  coreShape.lineTo(-4.22, 2.02); // Flat monolithic Maus roof deck (y = 2.02m!)
  coreShape.lineTo(-4.58, 1.38); // Sloped rear plate
  coreShape.closePath();
  chassis.add(this._extrudeSideProfile(coreShape, 1.62, matGlacis, 0.02, 0.02));

  // Full-width upper monolithic Maus deck & nose glacis bridging cleanly over the tracks (width 3.72m!)
  const deckShape = new THREE.Shape();
  deckShape.moveTo(-4.58, 1.38);
  deckShape.lineTo( 4.62, 1.38);
  deckShape.lineTo( 4.62, 1.12);
  deckShape.lineTo( 3.12, 2.02);
  deckShape.lineTo(-4.22, 2.02);
  deckShape.closePath();
  chassis.add(this._extrudeSideProfile(deckShape, 3.72, matGlacis, 0.02, 0.02));

  // Flush Full-Height Monolithic Maus Outer Armored Side Walls (matching front/rear profile!)
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-4.35, 0.68);
  wallShape.lineTo( 4.35, 0.68);
  wallShape.lineTo( 4.62, 1.12);
  wallShape.lineTo( 3.12, 2.02);
  wallShape.lineTo(-4.22, 2.02);
  wallShape.lineTo(-4.58, 1.38);
  wallShape.closePath();
  const wallProto = this._extrudeSideProfile(wallShape, 0.14, matSkirt, 0.01, 0.01);
  for (const sx of [-1, 1]) {
    const wall = wallProto.clone();
    wall.position.x = sx * 1.90;
    chassis.add(wall);

    // Signature Maus Mud-Ejection Cutouts along lower skirt edge
    for (let m = -3; m <= 3; m++) {
      chassis.add(makeBox(0.16, 0.24, 0.48, matArmorDk, sx * 1.91, 0.78, m * 1.18));
    }
    // Modernized Flush Silver Directive NERA Applique + Crimson Tactical Stripe + Stenciled Decal
    for (let n = -3; n <= 3; n++) {
      chassis.add(makeBox(0.08, 0.52, 1.06, matNERA, sx * 1.99, 1.46, n * 1.18));
    }
    chassis.add(makeBox(0.04, 0.22, 1.65, matCrimson, sx * 2.04, 1.54, 2.85));
    chassis.add(makeBox(0.04, 0.36, 1.62, matDecal, sx * 2.04, 1.48, 0.35));
  }

  // Forward Engine Deck Louvres (Real Maus had engine mid-front, turret rear!) + Driver Periscopes
  chassis.add(makeBox(2.85, 0.08, 2.55, matArmorDk, 0, 2.05, 1.75));
  for (let g = 0; g < 7; g++) {
    chassis.add(makeBox(1.18, 0.05, 0.20, matSteelDk, -0.70, 2.10, 2.75 - g * 0.34));
    chassis.add(makeBox(1.18, 0.05, 0.20, matSteelDk,  0.70, 2.10, 2.75 - g * 0.34));
  }
  for (const dx of [-0.96, 0.96]) {
    chassis.add(makeCyl(0.28, 0.30, 0.10, 12, matArmorDk, dx, 2.07, 3.05));
    chassis.add(makeBox(0.22, 0.10, 0.08, matOptic, dx, 2.11, 3.24));
  }
  // Heavy Front Tow Clevises
  for (const sx of [-1.20, 1.20]) {
    chassis.add(makeBox(0.18, 0.22, 0.34, matSteel, sx, 1.18, 4.62));
  }

  // Iconic Maus Cylindrical 1,000L Rear External Fuel Drum mounted cleanly on brackets
  const fuelDrum = new THREE.Group();
  fuelDrum.position.set(0, 1.46, -4.86);
  fuelDrum.add(makeCyl(0.48, 0.48, 2.48, 18, matNERA, 0, 0, 0, 0, 0, Math.PI * 0.5));
  for (const fx of [-0.88, 0, 0.88]) {
    fuelDrum.add(makeCyl(0.51, 0.51, 0.10, 18, matSteelDk, fx, 0, 0, 0, 0, Math.PI * 0.5));
    fuelDrum.add(makeBox(0.12, 0.32, 0.45, matArmorDk, fx, 0, 0.36));
  }
  fuelDrum.add(makeCyl(0.495, 0.495, 0.22, 18, matCrimson, 0, 0, 0, 0, 0, Math.PI * 0.5));
  chassis.add(fuelDrum);

  // Armored LED Headlights & Taillights
  for (const [sx, hlMat] of [[-1.42, matHeadlightL], [1.42, matHeadlightR]]) {
    chassis.add(makeBox(0.44, 0.20, 0.18, matArmorDk, sx, 1.56, 4.18));
    chassis.add(makeBox(0.34, 0.12, 0.08, hlMat, sx, 1.56, 4.26));
  }
  chassis.add(makeBox(0.36, 0.16, 0.10, matTaillightL, -1.48, 1.52, -4.52));
  chassis.add(makeBox(0.36, 0.16, 0.10, matTaillightR,  1.48, 1.52, -4.52));

  // Optional Modernized Maus Overdrive / NERA Package
  p140SturmGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    p140SturmGroup.add(makeBox(0.16, 0.62, 3.60, matNERA, sx * 2.08, 1.50, 0.55));
    p140SturmGroup.add(makeBox(0.04, 0.16, 3.40, matCrimson, sx * 2.17, 1.50, 0.55));
  }
  p140SturmGroup.visible = !!(vState && vState.upgrades && vState.upgrades.mausModernArmor && !(vState.stowedUpgrades && vState.stowedUpgrades.mausModernArmor));
  chassis.add(p140SturmGroup);

  // ==========================================================================
  // 2. LIVE SUSPENSION-FOLLOWING 1.04m ULTRA-WIDE ENCLOSED MAUS TRACKS
  // ==========================================================================
  const trackSprockets = [];
  const trackIdlers = [];
  const roadWheelsL = [];
  const roadWheelsR = [];

  for (const sx of [-1, 1]) {
    const tx = sx * 1.36;
    const spr = makeCyl(0.42, 0.42, 0.96, 14, matSteel, tx, 0.96, -3.86, 0, 0, Math.PI * 0.5);
    const idl = makeCyl(0.40, 0.40, 0.94, 14, matSteelDk, tx, 0.94,  3.86, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr);
    trackIdlers.push(idl);

    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 7; w++) {
      const wz = -3.45 + w * 1.15;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.50, wz);
      wg.userData.wheelR = 0.45;
      wg.add(makeCyl(0.45, 0.45, 0.92, 14, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.24, 0.24, 0.96, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // ==========================================================================
  // 3. BROAD, CROUCHED REAR-MOUNTED MAUS TURRET (26°-30° SLOPED SIDES!)
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 2.02, -1.10);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(makeCyl(1.52, 1.62, 0.14, 22, matSteelDk, 0, 0.06, 0));

  // Authentic Broad & Crouched Maus Turret Body:
  // Base width 3.24m tapering inward at ~26°-28° to roof width 2.16m (height 1.24m -> total tank H ~3.32m!)
  const mVerts = [
    // Base ring (y = 0.08)
    [-1.48, 0.08,  1.88], [ 1.48, 0.08,  1.88], // 0,1 front cheek bottom
    [-1.62, 0.08, -0.15], [ 1.62, 0.08, -0.15], // 2,3 mid cheek bottom (3.24m wide!)
    [-1.48, 0.08, -2.75], [ 1.48, 0.08, -2.75], // 4,5 rear bustle bottom
    // Roof ring (y = 1.28 -> height 1.20m, inward taper 0.54m per side = 24.2°-26.5° slope!)
    [-1.02, 1.28,  1.72], [ 1.02, 1.28,  1.72], // 6,7 front roof
    [-1.08, 1.28, -0.15], [ 1.08, 1.28, -0.15], // 8,9 mid roof (2.16m wide!)
    [-1.00, 1.28, -2.45], [ 1.00, 1.28, -2.45]  // 10,11 rear roof
  ];
  const mFaces = [
    [0, 6, 8, 2],     // left front sloped side
    [2, 8, 10, 4],    // left rear sloped side
    [1, 3, 9, 7],     // right front sloped side
    [3, 5, 11, 9],    // right rear sloped side
    [4, 10, 11, 5],   // sloped rear plate
    [6, 7, 9, 8],     // front roof
    [8, 9, 11, 10],   // rear roof
    [0, 2, 3, 1],     // underside front
    [2, 4, 5, 3]      // underside rear
  ];
  tankTurretPivot.add(this._buildFacetedMesh(mVerts, mFaces, matTurret, 0.26));

  // SEAMLESS CURVED CAST-STEEL MAUS FRONT SHIELD (Tapered to match the 26° side slope — ZERO exposed caps!)
  const cfVerts = [];
  const cfFaces = [];
  const nArc = 7;
  for (let i = 0; i <= nArc; i++) {
    const u = i / nArc; // 0 = bottom (y=0.08), 1 = top (y=1.28)
    const ang = -Math.PI * 0.42 + u * Math.PI * 0.84;
    const y = 0.08 + u * 1.20;
    const hw = 1.48 * (1 - u) + 1.02 * u; // Exact match to turret side taper!
    const zBase = 1.88 * (1 - u) + 1.72 * u;
    const zCurve = zBase + Math.cos(ang) * 0.48;
    cfVerts.push([-hw, y, zCurve], [hw, y, zCurve], [-hw, y, zBase - 0.10], [hw, y, zBase - 0.10]);
  }
  for (let i = 0; i < nArc; i++) {
    const a = i * 4, b = (i + 1) * 4;
    cfFaces.push([a, a + 1, b + 1, b]);       // Curved front face
    cfFaces.push([a, b, b + 2, a + 2]);       // Flush left side blend
    cfFaces.push([a + 1, a + 3, b + 3, b + 1]); // Flush right side blend
  }
  cfFaces.push([0, 2, 3, 1]);
  const topI = nArc * 4;
  cfFaces.push([topI, topI + 1, topI + 3, topI + 2]);
  tankTurretPivot.add(this._buildFacetedMesh(cfVerts, cfFaces, matTurret, 0.26));

  // Flush Angled Side Decals, Crimson Chevrons & Smoke Dischargers
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(makeBox(0.05, 0.36, 1.62, matDecal, sx * 1.35, 0.68, -0.55, 0, 0, sx * 0.42));
    tankTurretPivot.add(makeBox(0.05, 0.18, 1.18, matCrimson, sx * 1.24, 0.96, 0.55, 0, 0, sx * 0.42));
    for (let sm = 0; sm < 4; sm++) {
      tankTurretPivot.add(makeCyl(0.044, 0.044, 0.34, 8, matSteelDk, sx * (1.12 + sm * 0.04), 1.06 + sm * 0.03, 1.28 - sm * 0.14, 0.52, sx * 0.36, 0));
    }
  }

  // Low-Profile Modernized Roof NERA Pad & Compact Zielfalken-V CITV (Keeps Silhouette Broad & Low!)
  tankTurretPivot.add(makeBox(1.88, 0.08, 3.45, matNERA, 0, 1.32, -0.45));
  tankTurretPivot.add(makeCyl(0.20, 0.24, 0.16, 14, matArmorDk, -0.56, 1.40, 0.72));
  tankTurretPivot.add(makeBox(0.42, 0.26, 0.44, matNERA, -0.56, 1.62, 0.72));
  tankTurretPivot.add(makeBox(0.28, 0.12, 0.06, matOptic, -0.56, 1.62, 0.95));

  // 4-Corner Donnerschild A9 AESA Radar Panels + Hard-Kill APS Burst Rig
  const apsCorners = [[-1.00, 1.30, 1.42], [1.00, 1.30, 1.42], [-0.96, 1.30, -2.32], [0.96, 1.30, -2.32]];
  for (const [ax, ay, az] of apsCorners) {
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(Math.sign(ax), Math.sign(az));
    pod.add(makeBox(0.32, 0.22, 0.18, matArmorDk, 0, 0, 0));
    pod.add(makeBox(0.24, 0.14, 0.04, matSteel, 0, 0, 0.10));
    pod.add(makeBox(0.16, 0.04, 0.04, matApsLed, 0, 0.06, 0.11));
    pod.add(makeCyl(0.052, 0.052, 0.36, 8, matSteelDk, -0.08, 0.18, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.052, 0.052, 0.36, 8, matSteelDk,  0.08, 0.18, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.046, 0.046, 0.06, 8, matLws, 0, 0.18, -0.08));
    tankTurretPivot.add(pod);
  }
  p140ApsFlash = SDK ? SDK.buildHardKillApsRig(apsCorners) : new THREE.Group();
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  const whipAntennas = [];
  for (const ax of [-0.82, 0.82]) {
    const ant = new THREE.Group();
    ant.position.set(ax, 1.34, -2.38);
    ant.add(makeCyl(0.014, 0.026, 2.90, 6, matSteelDk, 0, 1.45, 0));
    tankTurretPivot.add(ant);
    whipAntennas.push(ant);
  }

  // --------------------------------------------------------------------------
  // ICONIC COAXIAL 128mm KwK 44/M ETC L/60 + 75mm KwK 44/M BARRELS
  // --------------------------------------------------------------------------
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.68, 2.18);
  tankTurretPivot.add(tankGunPitch);

  tankGunPitch.add(makeCyl(0.46, 0.46, 1.42, 16, matArmorDk, 0, 0, 0.12, 0, 0, Math.PI * 0.5));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  const main128 = new THREE.Group();
  main128.position.set(-0.18, 0, 0);
  main128.add(makeHollow(0.175, 0.068, 1.85, matNERA, 14));
  const tube128 = makeHollow(0.128, 0.068, 5.85, matMainBarrelHot, 14);
  tube128.position.z = 1.75;
  main128.add(tube128);
  main128.add(makeBore(0.068, 6.80, 0.75));
  const evac128 = makeHollow(0.195, 0.126, 0.86, matTurret, 14);
  evac128.position.z = 3.45;
  main128.add(evac128);
  main128.add(makeBox(0.04, 0.15, 0.08, matSteel, 0, 0.17, 7.45));
  tankBarrelSlide.add(main128);

  const coax75 = new THREE.Group();
  coax75.position.set(0.30, -0.02, 0);
  coax75.add(makeHollow(0.105, 0.042, 3.10, matSteelDk, 12));
  coax75.add(makeBore(0.042, 3.00, 0.10));
  tankBarrelSlide.add(coax75);

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(-0.18, 0, 7.68);
  const fCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.82, 3.35, 10),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.50;
  const fCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankMainFlash.add(fCone, fCore);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  // --------------------------------------------------------------------------
  // LOW-PROFILE ROOF 30mm REMOTE WEAPON STATION (RWS)
  // --------------------------------------------------------------------------
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.56, 1.34, -0.45);
  tankTurretPivot.add(p140RwsPivot);

  p140RwsPivot.add(makeCyl(0.32, 0.36, 0.18, 14, matSteelDk, 0, 0.09, 0));
  p140RwsPivot.add(makeBox(0.60, 0.24, 0.58, matNERA, 0, 0.25, -0.02));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.34, 0.10);
  p140RwsPivot.add(p140RwsGunPitch);

  p140RwsGunPitch.add(makeBox(0.34, 0.24, 0.72, matArmorDk, 0, 0, 0.06));
  const rwsBrl = makeHollow(0.048, 0.022, 2.20, matAutoBarrelHot, 12);
  rwsBrl.position.set(0, 0.02, 0.40);
  p140RwsGunPitch.add(rwsBrl);
  p140RwsGunPitch.add(makeBore(0.022, 2.12, 0.44));

  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 2.66);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  tankCoaxFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0.02, 3.04);
  tankCoaxFlash.visible = false;
  p140RwsGunPitch.add(tankCoaxFlash);

  // ==========================================================================
  // 4. SINGLE CLEAN PORSCHE HYBRID-ELECTRIC 3D CUTAWAY X-RAY (Zero Duplicates!)
  // ==========================================================================
  if (SDK && SDK.registerShellMats) {
    SDK.registerShellMats(chassis, [matGlacis, matTurret, matSkirt, matArmorDk, matNERA, matSteel, matSteelDk, matTrack, matCrimson, matDecal, matMainBarrelHot, matAutoBarrelHot]);
  }
  const matXEng = new THREE.MeshStandardMaterial({ color: 0xee7722, emissive: 0x7a3408, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.65 });
  const matXElec = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.72 });
  const matXCrew = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x166534, emissiveIntensity: 0.42, roughness: 0.45, metalness: 0.35 });
  const matXBreech = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x334155, emissiveIntensity: 0.4, roughness: 0.38, metalness: 0.72 });
  const matXAmmo = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.5, roughness: 0.32, metalness: 0.75 });
  const matXRam = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0x991b1b, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.6 });

  const xrayRoot = new THREE.Group();
  xrayRoot.add(makeBox(1.50, 0.84, 2.30, matXEng, 0, 1.32, 1.55));
  xrayRoot.add(makeCyl(0.40, 0.40, 1.05, 14, matXElec, -0.78, 1.12, -3.30, 0, 0, Math.PI * 0.5));
  xrayRoot.add(makeCyl(0.40, 0.40, 1.05, 14, matXElec,  0.78, 1.12, -3.30, 0, 0, Math.PI * 0.5));
  xrayRoot.add(makeBox(1.50, 0.74, 1.35, matXCrew, 0, 1.26, 3.35));

  const turX = new THREE.Group();
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 0.68, 2.18);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -0.72);
  breechX.add(makeBox(0.54, 0.44, 1.32, matXBreech, -0.18, 0, 0));
  breechX.add(makeBox(0.30, 0.28, 0.88, matXBreech, 0.30, -0.02, 0.12));
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  const rackShells = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let r = 0; r < 14; r++) {
      const col = r % 2, row = Math.floor(r / 2) % 4;
      const shM = makeCyl(0.056, 0.056, 1.08, 8, matXAmmo, side * (0.56 + col * 0.20), 0.34 + row * 0.18, -1.52 - Math.floor(r / 8) * 0.22, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  const ramShell = makeCyl(0.062, 0.062, 1.16, 8, matXRam, -0.18, 0.68, -1.18, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.042, 0.042, 1.28, 8, matXBreech, -0.18, 0.68, -1.88, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);

  p140XrayAnim = {
    xrayRoot, turX, breechX, gunPivotX, rackShells, ramShell, ramRod,
    partMats: { engine: matXEng, gearbox: matXElec },
    breechBaseZ: -0.72, ramShellBaseZ: -1.18, ramRodBaseZ: -1.88, ramStroke: 1.45
  };

  trackSys = {
    left: SDK.buildClosedTrackSide(root, { sx: -1, tx: -1.36, trackW: 1.04, matTrack, matGrouser: matSteelDk, zF: 3.86, zFN: 4.24, zR: -3.86, zRT: -4.24, yTop: 1.32, yFrontBot: 0.52, yRearBot: 0.52 }),
    right: SDK.buildClosedTrackSide(root, { sx:  1, tx:  1.36, trackW: 1.04, matTrack, matGrouser: matSteelDk, zF: 3.86, zFN: 4.24, zR: -3.86, zRT: -4.24, yTop: 1.32, yFrontBot: 0.52, yRearBot: 0.52 }),
    sprockets: trackSprockets,
    idlers: trackIdlers,
    roadWheelsL,
    roadWheelsR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      const sway = Math.sin(t * 2.5) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004);
      for (let i = 0; i < whipAntennas.length; i++) {
        whipAntennas[i].rotation.x = -sway;
        whipAntennas[i].rotation.z = (i === 0 ? 1 : -1) * Math.cos(t * 2.0 + i) * 0.02;
      }
    }
  };

  cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;

  Object.assign(ctx, {
    cockpit, tankTurretPivot, tankGunPitch, tankBarrelSlide,
    tankMainFlash, tankCoaxFlash, trackSys,
    p140SturmGroup, p140ApsFlash, p140XrayAnim,
    p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
    matMainBarrelHot, matAutoBarrelHot,
    plateText, hlY, hlZ, hlSpread, roundHL
  });
});

if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("pzkpfw_maus_m", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 2.02, roofY: 2.50, seatZ: -1.45, yFloor: 1.25,
    cabW: 2.20, windZ: 2.45, windY: 2.10, windTilt: -0.22,
    special: "t72_periscope"
  });
}
