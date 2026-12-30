// ============================================================================
// PzKpfw VI Ausf. B "Königstiger-M" — Reworked Gold-Standard Blueprint v2
// • Watertight 50° Sloped Glacis & 25° Inward-Sloped Upper Hull (_buildFacetedMesh)
// • Authentic 21°-22° Sloped Henschel Turret w/ Conical Saukopf Mantlet
// • Live Suspension-Following Closed-Loop 800mm Tracks & Overlapping Roadwheels
// • Ultra-Long Hollow 88mm KwK 43/M ETC L/71 + Roof 30mm RWS + Donnerschild A9 APS
// • Single Clean Turret-Synced War Thunder 3D Cutaway X-Ray (Zero Duplicates!)
// ============================================================================
KK.VehicleBuilder.registerCar("pzkpfw_kingtiger_m", function(ctx) {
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

  plateText = "SD-KTIGER-M";
  hlY = 1.56; hlZ = 3.55; hlSpread = 1.24; roundHL = true;

  const SDK = KK.SilverDirectiveKit;
  const M = SDK ? SDK.createMaterials(0x6202) : {};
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
    map: SDK ? SDK.makeSideDecalTex("KÖNIGSTIGER-M", "PzKpfw VI-B • SILVER DIRECTIVE") : null,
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
  // 1. WATERTIGHT 50° GLACIS + 25° SLOPED-SIDE TIGER II HULL (ZERO POKING BOXES!)
  // ==========================================================================
  // Lower hull armored tub tucked cleanly between the 0.80m tracks (x = ±1.02m)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.96, 0.56); // Authentic Tiger II tucked-in rear belly (outward overhang above!)
  lowerShape.lineTo( 2.66, 0.56);
  lowerShape.lineTo( 3.58, 1.18); // Sharp Tiger II nose beak
  lowerShape.lineTo( 3.58, 1.24);
  lowerShape.lineTo(-3.24, 1.24);
  lowerShape.closePath();
  const lowerTub = this._extrudeSideProfile(lowerShape, 2.02, matArmorDk, 0.02, 0.02);
  chassis.add(lowerTub);

  // Upper sloped hull superstructure: 50° front glacis, 25° inward-sloped sides, authentic 30° OUTWARD-overhanging rear!
  const hVerts = [
    // Bottom belt ring (y = 1.20)
    [-1.70, 1.20,  3.58], [ 1.70, 1.20,  3.58], // 0,1 nose beak
    [-1.72, 1.20,  2.10], [ 1.72, 1.20,  2.10], // 2,3 front fender shoulder
    [-1.72, 1.20, -3.14], [ 1.72, 1.20, -3.14], // 4,5 tucked-in rear lower corner
    // Roof deck ring (y = 1.88, tapered inward ~25° on sides, overhanging OUTWARD at rear!)
    [-1.40, 1.88,  2.12], [ 1.40, 1.88,  2.12], // 6,7 top of 50° upper glacis
    [-1.40, 1.88, -3.52], [ 1.40, 1.88, -3.52]  // 8,9 outward-overhanging Tiger II rear deck edge!
  ];
  const hFaces = [
    [0, 1, 7, 6],   // 50° upper glacis
    [6, 7, 9, 8],   // flat roof deck
    [4, 8, 9, 5],   // authentic 30° outward-overhanging rear plate
    [0, 6, 2],      // left front glacis cheek
    [2, 6, 8, 4],   // left 25° sloped upper hull side
    [1, 3, 7],      // right front glacis cheek
    [3, 5, 9, 7],   // right 25° sloped upper hull side
    [0, 2, 3, 1],   // underside front
    [2, 4, 5, 3]    // underside mid/rear
  ];
  const upperHull = this._buildFacetedMesh(hVerts, hFaces, matGlacis, 0.24);
  chassis.add(upperHull);

  // Clean flush composite NERA appliqué plate on the 50° upper glacis + bow optical pod
  const glacisNera = makeBox(2.35, 0.08, 1.38, matNERA, 0, 1.57, 2.86, 0.43, 0, 0);
  chassis.add(glacisNera);
  chassis.add(makeCyl(0.14, 0.16, 0.16, 12, matSteelDk, 0.72, 1.62, 2.82, Math.PI * 0.5 - 0.43, 0, 0));
  chassis.add(makeBox(0.12, 0.08, 0.06, matOptic, 0.72, 1.66, 2.90, 0.43, 0, 0));
  // Driver's armored periscope hood
  chassis.add(makeBox(0.52, 0.14, 0.36, matArmorDk, -0.66, 1.94, 1.86));
  chassis.add(makeBox(0.34, 0.06, 0.05, matOptic, -0.66, 1.95, 2.05));

  // Rear Engine Deck w/ Iconic 4 Circular Tiger II Cooling Fan Grilles + Twin Armored Exhausts under overhang
  chassis.add(makeBox(2.58, 0.10, 2.62, matArmorDk, 0, 1.91, -1.92));
  for (const fx of [-0.66, 0.66]) {
    chassis.add(makeCyl(0.42, 0.42, 0.06, 16, matSteelDk, fx, 1.97, -1.42));
    chassis.add(makeCyl(0.42, 0.42, 0.06, 16, matSteelDk, fx, 1.97, -2.44));
  }
  for (const sx of [-0.52, 0.52]) {
    chassis.add(makeCyl(0.12, 0.14, 0.84, 10, matSteelDk, sx, 1.36, -3.38, -0.46, 0, 0));
  }

  // Side Fenders, Sloped Mudguards & Segmented NERA Side Skirts
  for (const sx of [-1, 1]) {
    chassis.add(makeBox(0.84, 0.07, 6.90, matSkirt, sx * 1.48, 1.24, 0.02));
    chassis.add(makeBox(0.84, 0.07, 0.56, matArmorDk, sx * 1.48, 1.15, 3.66, 0.40, 0, 0));
    for (let s = -3; s <= 3; s++) {
      chassis.add(makeBox(0.08, 0.46, 0.94, matNERA, sx * 1.91, 1.06, s * 0.98));
    }
    chassis.add(makeBox(0.04, 0.22, 1.40, matCrimson, sx * 1.96, 1.14, 2.15));
    chassis.add(makeBox(0.04, 0.34, 1.52, matDecal, sx * 1.96, 1.12, 0.15));
  }

  // Headlights & Taillights
  chassis.add(makeCyl(0.12, 0.12, 0.20, 10, matArmorDk, -1.24, 1.44, 3.44, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.09, 0.09, 0.05, 10, matHeadlightL, -1.24, 1.44, 3.55, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.12, 0.12, 0.20, 10, matArmorDk,  1.24, 1.44, 3.44, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.09, 0.09, 0.05, 10, matHeadlightR,  1.24, 1.44, 3.55, Math.PI * 0.5, 0, 0));
  chassis.add(makeBox(0.26, 0.12, 0.08, matTaillightL, -1.22, 1.44, -3.38));
  chassis.add(makeBox(0.26, 0.12, 0.08, matTaillightR,  1.22, 1.44, -3.38));

  // Optional Königstiger-M Modernized NERA Upgrade Visuals
  p140SturmGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    p140SturmGroup.add(makeBox(0.14, 0.50, 3.10, matNERA, sx * 2.00, 1.12, 0.30));
    p140SturmGroup.add(makeBox(0.04, 0.14, 2.90, matCrimson, sx * 2.08, 1.12, 0.30));
  }
  p140SturmGroup.visible = !!(vState && vState.upgrades && vState.upgrades.kingTigerModernArmor && !(vState.stowedUpgrades && vState.stowedUpgrades.kingTigerModernArmor));
  chassis.add(p140SturmGroup);

  // ==========================================================================
  // 2. LIVE CLOSED-LOOP 800mm TRACKS & OVERLAPPING STEEL-RIMMED ROADWHEELS
  // ==========================================================================
  const trackSprockets = [];
  const trackIdlers = [];
  const roadWheelsL = [];
  const roadWheelsR = [];

  for (const sx of [-1, 1]) {
    const tx = sx * 1.46;
    const spr = makeCyl(0.41, 0.41, 0.72, 14, matSteel, tx, 0.84, 3.18, 0, 0, Math.PI * 0.5);
    const idl = makeCyl(0.38, 0.38, 0.70, 14, matSteelDk, tx, 0.82, -3.16, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr);
    trackIdlers.push(idl);

    // 9 Authentic Overlapping Tiger II Steel-Rimmed Roadwheels (front-to-rear)
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 9; w++) {
      const wz = -2.62 + w * 0.655; // rear-to-front so index 0 = rear matching builder convention
      const xOff = (w % 2 === 0) ? sx * 0.14 : -sx * 0.10;
      const wg = new THREE.Group();
      wg.position.set(tx + xOff, 0.47, wz);
      wg.userData.wheelR = 0.42;
      wg.add(makeCyl(0.42, 0.42, 0.24, 16, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.34, 0.34, 0.27, 14, matArmorDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.13, 0.13, 0.31, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // ==========================================================================
  // 3. AUTHENTIC 21°-22° SLOPED HENSCHEL KING TIGER TURRET (_buildFacetedMesh!)
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.88, 0.08);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(makeCyl(1.36, 1.44, 0.14, 22, matSteelDk, 0, 0.06, 0));

  // True 3D Multi-Ring Henschel Turret: 21°-22° inward side slope, 10° front cheek, 21° rear bustle!
  const ktVerts = [
    // Base ring (y = 0.10)
    [-0.86, 0.10,  1.62], [ 0.86, 0.10,  1.62], // 0,1 narrow Henschel front bottom
    [-1.44, 0.10,  0.34], [ 1.44, 0.10,  0.34], // 2,3 widest mid-shoulder bottom
    [-1.22, 0.10, -2.42], [ 1.22, 0.10, -2.42], // 4,5 overhanging rear bustle bottom
    // Roof ring (y = 1.06 -> height 0.96m, tapered inward ~0.38m per side = 21.6°!)
    [-0.62, 1.06,  1.45], [ 0.62, 1.06,  1.45], // 6,7 front roof (10° front slope!)
    [-1.06, 1.06,  0.24], [ 1.06, 1.06,  0.24], // 8,9 mid roof (21.6° side slope!)
    [-0.84, 1.06, -2.06], [ 0.84, 1.06, -2.06]  // 10,11 rear bustle roof (20.6° rear slope!)
  ];
  const ktFaces = [
    [0, 1, 7, 6],     // 10° sloped narrow front face
    [0, 6, 8, 2],     // left front-angled sloped cheek
    [2, 8, 10, 4],    // left 21.6° sloped flank
    [1, 3, 9, 7],     // right front-angled sloped cheek
    [3, 5, 11, 9],    // right 21.6° sloped flank
    [4, 10, 11, 5],   // 21° sloped rear bustle plate
    [6, 7, 9, 8],     // front roof
    [8, 9, 11, 10],   // rear roof
    [0, 2, 3, 1],     // underside front
    [2, 4, 5, 3]      // underside rear
  ];
  const ktTurCore = this._buildFacetedMesh(ktVerts, ktFaces, matTurret, 0.28);
  tankTurretPivot.add(ktTurCore);

  // Flush Angled Spare Track Links Hung Along the 21.6° Sloped King Tiger Flanks!
  for (const sx of [-1, 1]) {
    for (let st = 0; st < 4; st++) {
      const zPos = -0.18 - st * 0.50;
      const xBase = 1.24 - st * 0.04;
      tankTurretPivot.add(makeBox(0.08, 0.56, 0.38, matTrack, sx * xBase, 0.58, zPos, 0, sx * 0.08, sx * 0.37));
    }
    tankTurretPivot.add(makeBox(0.04, 0.18, 1.05, matCrimson, sx * 1.06, 0.88, 0.68, 0, -sx * 0.42, sx * 0.36));
    for (let sm = 0; sm < 4; sm++) {
      tankTurretPivot.add(makeCyl(0.042, 0.042, 0.30, 8, matSteelDk, sx * (0.94 + sm * 0.05), 0.90 + sm * 0.03, 1.08 - sm * 0.14, 0.52, sx * 0.42, 0));
    }
  }

  // Low-Profile Commander's Cupola + Compact Zielfalken CITV Thermal Head
  tankTurretPivot.add(makeCyl(0.34, 0.38, 0.22, 16, matTurret, -0.46, 1.16, -0.22));
  tankTurretPivot.add(makeBox(0.38, 0.26, 0.40, matNERA, -0.46, 1.40, -0.22));
  tankTurretPivot.add(makeBox(0.26, 0.12, 0.06, matOptic, -0.46, 1.40, 0.00));

  // 4-Corner Donnerschild A9 AESA Radar Panels + Hard-Kill APS Burst Rig
  const apsCorners = [[-0.98, 1.08, 0.86], [0.98, 1.08, 0.86], [-0.82, 1.08, -1.96], [0.82, 1.08, -1.96]];
  for (const [ax, ay, az] of apsCorners) {
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(Math.sign(ax), Math.sign(az));
    pod.add(makeBox(0.28, 0.22, 0.16, matArmorDk, 0, 0, 0));
    pod.add(makeBox(0.20, 0.14, 0.04, matSteel, 0, 0, 0.09));
    pod.add(makeBox(0.14, 0.04, 0.04, matApsLed, 0, 0.05, 0.10));
    pod.add(makeCyl(0.048, 0.048, 0.34, 8, matSteelDk, -0.07, 0.16, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.048, 0.048, 0.34, 8, matSteelDk,  0.07, 0.16, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.042, 0.042, 0.06, 8, matLws, 0, 0.16, -0.07));
    tankTurretPivot.add(pod);
  }
  p140ApsFlash = SDK ? SDK.buildHardKillApsRig(apsCorners) : new THREE.Group();
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  const whipAntennas = [];
  for (const ax of [-0.74, 0.74]) {
    const ant = new THREE.Group();
    ant.position.set(ax, 1.08, -2.02);
    ant.add(makeCyl(0.014, 0.025, 2.85, 6, matSteelDk, 0, 1.42, 0));
    tankTurretPivot.add(ant);
    whipAntennas.push(ant);
  }

  // --------------------------------------------------------------------------
  // ICONIC CONICAL SAUKOPF MANTLET + ULTRA-LONG HOLLOW 88mm KwK 43/M ETC L/71
  // --------------------------------------------------------------------------
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.56, 1.54);
  tankTurretPivot.add(tankGunPitch);

  tankGunPitch.add(makeCyl(0.26, 0.44, 0.72, 16, matArmorDk, 0, 0, 0.28, Math.PI * 0.5, 0, 0));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  tankBarrelSlide.add(makeHollow(0.155, 0.052, 1.65, matNERA, 14));
  const brlL71 = makeHollow(0.100, 0.052, 5.25, matMainBarrelHot, 14);
  brlL71.position.z = 1.55;
  tankBarrelSlide.add(brlL71);
  tankBarrelSlide.add(makeBore(0.052, 6.20, 0.55));
  const evacL71 = makeHollow(0.165, 0.098, 0.80, matTurret, 14);
  evacL71.position.z = 3.15;
  tankBarrelSlide.add(evacL71);
  const mbL71 = makeHollow(0.180, 0.062, 0.62, matSteelDk, 14);
  mbL71.position.z = 6.65;
  tankBarrelSlide.add(mbL71);
  tankBarrelSlide.add(makeBox(0.38, 0.11, 0.12, matTrack, 0, 0, 6.84));
  tankBarrelSlide.add(makeBox(0.38, 0.11, 0.12, matTrack, 0, 0, 7.06));
  tankBarrelSlide.add(makeBox(0.035, 0.14, 0.07, matSteel, 0, 0.19, 7.20));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 7.42);
  const fCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.74, 3.05, 10),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.38;
  const fCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankMainFlash.add(fCone, fCore);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  // --------------------------------------------------------------------------
  // LOW-PROFILE ROOF 30mm REMOTE WEAPON STATION (RWS)
  // --------------------------------------------------------------------------
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.48, 1.08, -0.52);
  tankTurretPivot.add(p140RwsPivot);

  p140RwsPivot.add(makeCyl(0.30, 0.34, 0.18, 12, matSteelDk, 0, 0.08, 0));
  p140RwsPivot.add(makeBox(0.58, 0.24, 0.56, matNERA, 0, 0.24, -0.02));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.34, 0.10);
  p140RwsPivot.add(p140RwsGunPitch);

  p140RwsGunPitch.add(makeBox(0.32, 0.24, 0.68, matArmorDk, 0, 0, 0.06));
  const rwsBrl = makeHollow(0.045, 0.020, 2.08, matAutoBarrelHot, 12);
  rwsBrl.position.set(0, 0.02, 0.36);
  p140RwsGunPitch.add(rwsBrl);
  p140RwsGunPitch.add(makeBore(0.020, 2.00, 0.40));

  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 2.48);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  tankCoaxFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 1.05, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0.02, 2.86);
  tankCoaxFlash.visible = false;
  p140RwsGunPitch.add(tankCoaxFlash);

  // ==========================================================================
  // 4. SINGLE CLEAN 3D CUTAWAY X-RAY (Reparented to xrayGroup — ZERO Duplicates!)
  // ==========================================================================
  if (SDK && SDK.registerShellMats) {
    SDK.registerShellMats(chassis, [matGlacis, matTurret, matSkirt, matArmorDk, matNERA, matSteel, matSteelDk, matTrack, matCrimson, matDecal, matMainBarrelHot, matAutoBarrelHot]);
  }
  const matXEng = new THREE.MeshStandardMaterial({ color: 0xee7722, emissive: 0x7a3408, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.65 });
  const matXCrew = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.45, roughness: 0.45, metalness: 0.35 });
  const matXBreech = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x334155, emissiveIntensity: 0.4, roughness: 0.38, metalness: 0.72 });
  const matXAmmo = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.5, roughness: 0.32, metalness: 0.75 });
  const matXRam = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0x991b1b, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.6 });

  const xrayRoot = new THREE.Group();
  xrayRoot.add(makeBox(1.48, 0.74, 2.10, matXEng, 0, 1.24, -1.85));
  xrayRoot.add(makeBox(1.56, 0.66, 1.40, matXCrew, 0, 1.22, 1.65));

  const turX = new THREE.Group();
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 0.56, 1.54);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -0.62);
  breechX.add(makeBox(0.44, 0.38, 1.12, matXBreech, 0, 0, 0));
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  // Fitted 88mm KwK 43 Bustle Ammo Racks (strictly inside the sloped Henschel bustle!)
  const rackShells = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let r = 0; r < 12; r++) {
      const col = r % 3, row = Math.floor(r / 3);
      const shM = makeCyl(0.046, 0.046, 0.94, 8, matXAmmo, side * (0.34 + col * 0.14), 0.34 + row * 0.14, -1.28, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  const ramShell = makeCyl(0.050, 0.050, 0.98, 8, matXRam, 0, 0.56, -1.05, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.034, 0.034, 1.05, 8, matXBreech, 0, 0.56, -1.62, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);

  p140XrayAnim = {
    xrayRoot, turX, breechX, gunPivotX, rackShells, ramShell, ramRod,
    partMats: { engine: matXEng },
    breechBaseZ: -0.62, ramShellBaseZ: -1.05, ramRodBaseZ: -1.62, ramStroke: 1.28
  };

  // Dynamic closed-loop tracks wrapped tightly around live suspension roadwheels
  trackSys = {
    left: SDK.buildClosedTrackSide(root, { sx: -1, tx: -1.46, trackW: 0.80, matTrack, matGrouser: matSteelDk, zF: 3.18, zFN: 3.54, zR: -3.16, zRT: -3.52, yTop: 1.20, yFrontBot: 0.48, yRearBot: 0.48 }),
    right: SDK.buildClosedTrackSide(root, { sx:  1, tx:  1.46, trackW: 0.80, matTrack, matGrouser: matSteelDk, zF: 3.18, zFN: 3.54, zR: -3.16, zRT: -3.52, yTop: 1.20, yFrontBot: 0.48, yRearBot: 0.48 }),
    sprockets: trackSprockets,
    idlers: trackIdlers,
    roadWheelsL,
    roadWheelsR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      const sway = Math.sin(t * 2.8) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004);
      for (let i = 0; i < whipAntennas.length; i++) {
        whipAntennas[i].rotation.x = -sway;
        whipAntennas[i].rotation.z = (i === 0 ? 1 : -1) * Math.cos(t * 2.1 + i) * 0.02;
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
  KK.CockpitBuilder.registerConfig("pzkpfw_kingtiger_m", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 1.88, roofY: 2.34, seatZ: -1.45, yFloor: 1.08,
    cabW: 2.08, windZ: 2.15, windY: 1.94, windTilt: -0.22,
    special: "t72_periscope"
  });
}
