// ============================================================================
// PzKpfw 140-II "Eisenkoloss" — Reworked Gold-Standard Blueprint v3
// 118T Dev-Exclusive Quad-Track Twin-140mm Silver Directive Land Dreadnought
// • Watertight 140A4-DNA Arrowhead Nose Hull (_extrudeSideProfile — Zero Poking!)
// • True 3D Multi-Ring Faceted 140A4 Stealth Arrowhead Turret (_buildFacetedMesh!)
// • Live Suspension-Following Outer Closed-Loop Tracks + Synced Inner Quad Pods
// • Twin Hollow 140mm Rh-140/56 ETC + 6-Tube Siege Rockets + 6-Barrel 30mm CIWS
// • Single Clean Turret-Synced 3D Cutaway X-Ray (Zero Duplicates!)
// ============================================================================
KK.VehicleBuilder.registerCar("pzkpfw_140_2", function(ctx) {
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

  plateText = "SD-140-II";
  hlY = 1.48; hlZ = 4.24; hlSpread = 1.54; roundHL = false;

  const SDK = KK.SilverDirectiveKit;
  const M = SDK ? SDK.createMaterials(0x1402) : {};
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
    map: SDK ? SDK.makeSideDecalTex("SD-140-II", "EISENKOLOSS • SILVER DIRECTIVE") : null,
    roughness: 0.48, metalness: 0.30
  });

  matMainBarrelHot = new THREE.MeshStandardMaterial({ color: 0x262c32, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.42, metalness: 0.76 });
  matAutoBarrelHot = new THREE.MeshStandardMaterial({ color: 0x20252a, emissive: 0xff5500, emissiveIntensity: 0.0, roughness: 0.40, metalness: 0.78 });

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
  // 1. WATERTIGHT 140A4-DNA ARROWHEAD HULL (Continuous _extrudeSideProfile!)
  // ==========================================================================
  // Main continuous armored hull core between outer tracks (width 2.94m -> x = ±1.47m)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.98, 0.78);
  hullShape.lineTo( 3.50, 0.78);
  hullShape.lineTo( 4.38, 1.24); // Sharp 140A4-style composite nose beak!
  hullShape.lineTo( 2.38, 1.80); // Sleek steeply-sloped upper glacis
  hullShape.lineTo(-3.82, 1.80); // Flat hull deck (y = 1.80m)
  hullShape.lineTo(-4.14, 1.26); // Sloped rear plate
  hullShape.closePath();
  chassis.add(this._extrudeSideProfile(hullShape, 2.94, matGlacis, 0.03, 0.03));

  // Wide Sloped Side Sponsons & Heavy Barracuda NERA Side Skirts over Outer Tracks
  for (const sx of [-1, 1]) {
    chassis.add(makeBox(0.84, 0.28, 7.90, matArmorDk, sx * 1.92, 1.50, 0.02));
    chassis.add(makeBox(0.12, 0.74, 7.80, matSkirt, sx * 2.34, 1.24, 0.00, 0, 0, -sx * 0.06));
    for (let t = -3; t <= 3; t++) {
      chassis.add(makeBox(0.10, 0.54, 0.96, matNERA, sx * 2.42, 1.26, t * 1.04));
      chassis.add(makeBox(0.03, 0.05, 0.92, matSteel, sx * 2.48, 1.54, t * 1.04));
    }
    chassis.add(makeBox(0.86, 0.09, 0.66, matArmorDk, sx * 1.92, 1.38, 4.10, 0.38, 0, 0));
    chassis.add(makeBox(0.04, 0.24, 1.50, matCrimson, sx * 2.48, 1.32, 2.65));
    chassis.add(makeBox(0.04, 0.34, 1.48, matDecal, sx * 2.48, 1.30, 0.35));
  }

  // Recessed Driver Periscope Hood (3 armored vision blocks)
  chassis.add(makeBox(0.88, 0.18, 0.64, matArmorDk, 0, 1.86, 2.55));
  for (const dx of [-0.24, 0, 0.24]) {
    chassis.add(makeBox(0.16, 0.08, 0.06, matOptic, dx, 1.88, 2.88));
  }

  // Rear Twin-V12 Marine Diesel Engine Deck (140A4-style slatted armored radiator grilles)
  chassis.add(makeBox(3.56, 0.12, 2.95, matArmorDk, 0, 1.84, -2.35));
  for (let g = 0; g < 8; g++) {
    chassis.add(makeBox(1.42, 0.05, 0.18, matSteelDk, -0.90, 1.92, -1.24 - g * 0.32));
    chassis.add(makeBox(1.42, 0.05, 0.18, matSteelDk,  0.90, 1.92, -1.24 - g * 0.32));
  }
  for (const sx of [-1.24, 1.24]) {
    chassis.add(makeBox(0.50, 0.30, 0.84, matSteelDk, sx, 1.62, -4.08));
    chassis.add(makeCyl(0.15, 0.17, 0.42, 10, matSteel, sx, 1.62, -4.48, Math.PI * 0.5, 0, 0));
    chassis.add(makeBox(0.20, 0.24, 0.28, matSteel, sx * 1.10, 1.20, -4.16));
  }

  // Built-In Heavy Serrated Hydraulic Siege Dozer Blade
  const dozerGrp = new THREE.Group();
  dozerGrp.position.set(0, 0.86, 4.78);
  dozerGrp.add(makeBox(4.56, 0.96, 0.20, matArmorDk, 0, 0.06, 0.08, -0.24, 0, 0));
  dozerGrp.add(makeBox(4.62, 0.22, 0.28, matSteel, 0, -0.38, 0.22, -0.08, 0, 0));
  dozerGrp.add(makeBox(4.50, 0.12, 0.16, matCrimson, 0, 0.44, 0.02, -0.24, 0, 0));
  for (let d = -5; d <= 5; d++) {
    dozerGrp.add(makeBox(0.20, 0.14, 0.32, matChrome, d * 0.39, -0.44, 0.36, 0.18, 0, 0));
  }
  for (const sx of [-1.42, 1.42]) {
    dozerGrp.add(makeBox(0.24, 0.26, 1.12, matArmorDk, sx, -0.08, -0.42));
    dozerGrp.add(makeCyl(0.11, 0.11, 1.02, 10, matSteel, sx, 0.26, -0.36, 1.25, 0, 0));
    dozerGrp.add(makeCyl(0.06, 0.06, 0.64, 8, matChrome, sx, 0.16, -0.06, 1.25, 0, 0));
  }
  chassis.add(dozerGrp);

  // Armored Recessed LED Headlights & Taillights
  for (const [sx, hlMat] of [[-1.54, matHeadlightL], [1.54, matHeadlightR]]) {
    chassis.add(makeBox(0.52, 0.22, 0.22, matArmorDk, sx, 1.48, 4.16));
    chassis.add(makeBox(0.40, 0.13, 0.10, hlMat, sx, 1.48, 4.25));
  }
  chassis.add(makeBox(0.40, 0.16, 0.12, matTaillightL, -1.58, 1.50, -4.12));
  chassis.add(makeBox(0.40, 0.16, 0.12, matTaillightR,  1.58, 1.50, -4.12));

  // Optional Eisenkoloss Siege Overpressure Package
  p140SturmGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    p140SturmGroup.add(makeBox(0.20, 0.56, 3.05, matNERA, sx * 2.54, 1.32, 0.95));
    p140SturmGroup.add(makeBox(0.05, 0.16, 2.85, matCrimson, sx * 2.65, 1.34, 0.95));
  }
  p140SturmGroup.visible = !!(vState && vState.upgrades && vState.upgrades.eisenOverdrive && !(vState.stowedUpgrades && vState.stowedUpgrades.eisenOverdrive));
  chassis.add(p140SturmGroup);

  // ==========================================================================
  // 2. QUAD-TRACK 4-POD SUSPENSION (Live Outer Closed-Loop + Synced Inner Pods!)
  // ==========================================================================
  const trackSprockets = [];
  const trackIdlers = [];
  const roadWheelsL = [];
  const roadWheelsR = [];
  const innerPodWheels = [];

  for (const sx of [-1, 1]) {
    const tx = sx * 1.92;
    const idl = makeCyl(0.41, 0.41, 0.68, 14, matSteel, tx, 0.96,  3.74, 0, 0, Math.PI * 0.5);
    const spr = makeCyl(0.44, 0.44, 0.70, 14, matSteel, tx, 0.96, -3.72, 0, 0, Math.PI * 0.5);
    chassis.add(idl, spr);
    trackIdlers.push(idl);
    trackSprockets.push(spr);

    // 7 Outer Ribbed Silver Directive Roadwheels (rear-to-front, synced to live wheelAssemblies!)
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 7; w++) {
      const wz = -3.45 + w * 1.15;
      const wg = new THREE.Group();
      wg.position.set(tx, 0.50, wz);
      wg.userData.wheelR = 0.45;
      wg.add(makeCyl(0.45, 0.45, 0.64, 16, matTrack, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.34, 0.34, 0.68, 14, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.15, 0.15, 0.72, 10, matCrimson, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }

    // Inner Auxiliary Quad-Track Pod tucked cleanly under the center hull (x = ±0.84m)
    const inGrp = new THREE.Group();
    inGrp.position.set(sx * 0.84, 0, 0);
    inGrp.add(makeBox(0.50, 0.12, 5.90, matTrack, 0, 0.80, 0));
    inGrp.add(makeBox(0.50, 0.12, 5.30, matTrack, 0, 0.14, 0));
    inGrp.add(makeBox(0.50, 0.12, 0.86, matTrack, 0, 0.46,  2.85, -0.72, 0, 0));
    inGrp.add(makeBox(0.50, 0.12, 0.86, matTrack, 0, 0.46, -2.85,  0.72, 0, 0));
    for (let iw = 0; iw < 6; iw++) {
      const iwz = -2.40 + iw * 0.96;
      const iwg = makeCyl(0.34, 0.34, 0.44, 12, matSteelDk, 0, 0.46, iwz, 0, 0, Math.PI * 0.5);
      inGrp.add(iwg);
      innerPodWheels.push(iwg);
    }
    chassis.add(inGrp);
  }

  // ==========================================================================
  // 3. TRUE 3D FACETED 140A4-DNA ARROWHEAD STEALTH TURRET (_buildFacetedMesh!)
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.80, 0.08);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(makeCyl(1.76, 1.88, 0.18, 24, matSteelDk, 0, 0.08, 0));

  // 3-Ring Faceted Silver Directive Arrowhead Composite Turret (Widened 140A4 Sibling!)
  const eVerts = [
    // Ring 0: Lower bevel base (y = 0.14)
    [-0.96, 0.14,  2.15], [ 0.96, 0.14,  2.15], // 0,1 front lower
    [-1.78, 0.14,  0.88], [ 1.78, 0.14,  0.88], // 2,3 arrowhead cheek lower
    [-1.68, 0.14, -1.45], [ 1.68, 0.14, -1.45], // 4,5 mid-bustle lower
    [-1.44, 0.24, -3.28], [ 1.44, 0.24, -3.28], // 6,7 rear bustle lower
    // Ring 1: Sharp stealth chine belt (y = 0.58)
    [-0.92, 0.58,  2.54], [ 0.92, 0.58,  2.54], // 8,9 sharp front arrowhead nose
    [-2.06, 0.60,  0.96], [ 2.06, 0.60,  0.96], // 10,11 widest chine shoulder
    [-1.94, 0.62, -1.45], [ 1.94, 0.62, -1.45], // 12,13 mid chine
    [-1.66, 0.62, -3.44], [ 1.66, 0.62, -3.44], // 14,15 rear bustle chine
    // Ring 2: Tapered stealth roof (y = 1.06)
    [-0.84, 1.02,  1.88], [ 0.84, 1.02,  1.88], // 16,17 front roof
    [-1.56, 1.06,  0.76], [ 1.56, 1.06,  0.76], // 18,19 mid-front roof
    [-1.48, 1.06, -1.42], [ 1.48, 1.06, -1.42], // 20,21 mid-rear roof
    [-1.28, 1.06, -3.22], [ 1.28, 1.06, -3.22]  // 22,23 rear bustle roof
  ];
  const eFaces = [
    [0, 1, 9, 8], [8, 9, 17, 16],
    [0, 8, 10, 2], [8, 16, 18, 10],
    [1, 3, 11, 9], [9, 11, 19, 17],
    [2, 10, 12, 4], [10, 18, 20, 12],
    [3, 5, 13, 11], [11, 13, 21, 19],
    [4, 12, 14, 6], [12, 20, 22, 14],
    [5, 7, 15, 13], [13, 15, 23, 21],
    [6, 14, 15, 7], [14, 22, 23, 15],
    [16, 17, 19, 18], [18, 19, 21, 20], [20, 21, 23, 22],
    [0, 2, 3, 1], [2, 4, 5, 3], [4, 6, 7, 5]
  ];
  tankTurretPivot.add(this._buildFacetedMesh(eVerts, eFaces, matTurret, 0.28));

  // Blow-Off Bustle Panels, Side Stowage Baskets, Decals & 81mm Smoke Dischargers
  tankTurretPivot.add(makeBox(2.25, 0.08, 1.95, matNERA, 0, 1.09, -2.15));
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(makeBox(0.18, 0.36, 1.55, matArmorDk, sx * 1.88, 0.62, -2.25));
    tankTurretPivot.add(makeBox(0.04, 0.30, 1.44, matDecal, sx * 1.98, 0.62, -0.35));
    tankTurretPivot.add(makeBox(0.04, 0.16, 1.12, matCrimson, sx * 1.84, 0.84, 0.45, 0, 0, sx * 0.48));
    for (let sm = 0; sm < 4; sm++) {
      tankTurretPivot.add(makeCyl(0.044, 0.044, 0.32, 8, matSteelDk, sx * (1.42 + sm * 0.05), 0.90 + sm * 0.03, 1.42 - sm * 0.12, 0.52, sx * 0.44, 0));
    }
  }

  // Low-Profile Commander Zielfalken CITV Panoramic Thermal Mast
  tankTurretPivot.add(makeCyl(0.22, 0.26, 0.18, 14, matArmorDk, -0.78, 1.14, 0.56));
  tankTurretPivot.add(makeBox(0.46, 0.30, 0.48, matNERA, -0.78, 1.38, 0.56));
  tankTurretPivot.add(makeBox(0.32, 0.14, 0.06, matOptic, -0.78, 1.38, 0.81));

  // 4-Corner Donnerschild A8 AESA Radar Panels + Hard-Kill Launcher Pods + LWS Pucks
  const apsCorners = [[-1.44, 1.08, 1.12], [1.44, 1.08, 1.12], [-1.24, 1.08, -3.02], [1.24, 1.08, -3.02]];
  for (const [ax, ay, az] of apsCorners) {
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(Math.sign(ax), Math.sign(az));
    pod.add(makeBox(0.32, 0.24, 0.18, matArmorDk, 0, 0, 0));
    pod.add(makeBox(0.24, 0.16, 0.04, matSteel, 0, 0, 0.10));
    pod.add(makeBox(0.16, 0.04, 0.04, matApsLed, 0, 0.06, 0.11));
    pod.add(makeCyl(0.056, 0.056, 0.38, 8, matSteelDk, -0.08, 0.18, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.056, 0.056, 0.38, 8, matSteelDk,  0.08, 0.18, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.048, 0.048, 0.07, 8, matLws, 0, 0.18, -0.08));
    tankTurretPivot.add(pod);
  }
  p140ApsFlash = SDK ? SDK.buildHardKillApsRig(apsCorners) : new THREE.Group();
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  const whipAntennas = [];
  for (const ax of [-1.06, 1.06]) {
    const ant = new THREE.Group();
    ant.position.set(ax, 1.10, -3.14);
    ant.add(makeCyl(0.014, 0.026, 2.95, 6, matSteelDk, 0, 1.48, 0));
    tankTurretPivot.add(ant);
    whipAntennas.push(ant);
  }

  // --------------------------------------------------------------------------
  // TWIN-BARREL HOLLOW 140mm Rh-140/56 ETC MAIN CANNONS
  // --------------------------------------------------------------------------
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.58, 2.26);
  tankTurretPivot.add(tankGunPitch);

  tankGunPitch.add(makeBox(1.74, 0.62, 0.88, matNERA, 0, 0, 0.04));
  tankGunPitch.add(makeBox(1.48, 0.46, 0.50, matArmorDk, 0, 0, 0.50));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  const barrelOffsets = [-0.36, 0.36];
  for (const bx of barrelOffsets) {
    const bGrp = new THREE.Group();
    bGrp.position.set(bx, 0, 0);
    bGrp.add(makeHollow(0.180, 0.074, 1.52, matNERA, 14));
    const mainTube = makeHollow(0.132, 0.074, 5.20, matMainBarrelHot, 14);
    mainTube.position.z = 1.42;
    bGrp.add(mainTube);
    bGrp.add(makeBore(0.074, 5.80, 0.82));
    const evac = makeHollow(0.210, 0.130, 0.90, matTurret, 14);
    evac.position.z = 2.82;
    bGrp.add(evac);
    const mb = makeBox(0.35, 0.30, 0.74, matSteelDk, 0, 0, 6.42);
    bGrp.add(mb);
    for (let sl = 0; sl < 3; sl++) {
      bGrp.add(makeBox(0.38, 0.13, 0.10, matTrack, 0, 0, 6.18 + sl * 0.22));
    }
    bGrp.add(makeBox(0.04, 0.15, 0.08, matSteel, 0, 0.19, 6.68));
    tankBarrelSlide.add(bGrp);
  }
  tankBarrelSlide.add(makeBox(0.96, 0.22, 0.42, matSteel, 0, 0, 2.02));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 6.92);
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
  const flashCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const bx of barrelOffsets) {
    const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.72, 3.0, 10), flashMat);
    fCone.rotation.x = Math.PI * 0.5; fCone.position.set(bx, 0, 1.35);
    const fCore = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), flashCoreMat);
    fCore.position.set(bx, 0, 0.15);
    tankMainFlash.add(fCone, fCore);
  }
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  // --------------------------------------------------------------------------
  // 6-TUBE 122mm BUSTLE SIEGE ROCKET POD (Left Turret Bustle)
  // --------------------------------------------------------------------------
  const siegePod = new THREE.Group();
  siegePod.position.set(-1.98, 0.86, -1.55);
  siegePod.rotation.x = -0.12;
  siegePod.add(makeBox(0.86, 0.62, 1.98, matNERA, 0, 0, 0));
  siegePod.add(makeBox(0.90, 0.08, 1.80, matCrimson, 0, 0.32, 0));
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const rx = (col - 1) * 0.24, ry = (row - 0.5) * 0.25;
      const tube = makeHollow(0.090, 0.068, 2.04, matSteelDk, 10);
      tube.position.set(rx, ry, -1.00);
      siegePod.add(tube);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.064, 0.24, 8), matCrimson);
      nose.rotation.x = Math.PI * 0.5; nose.position.set(rx, ry, 1.08);
      siegePod.add(nose);
    }
  }
  tankTurretPivot.add(siegePod);

  // --------------------------------------------------------------------------
  // ROOF-MOUNTED 6-BARREL 30mm ROTARY CIWS POD
  // --------------------------------------------------------------------------
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.76, 1.10, -0.35);
  tankTurretPivot.add(p140RwsPivot);

  p140RwsPivot.add(makeCyl(0.38, 0.44, 0.22, 14, matSteelDk, 0, 0.10, 0));
  p140RwsPivot.add(makeBox(0.74, 0.30, 0.72, matNERA, 0, 0.30, -0.04));
  p140RwsPivot.add(makeCyl(0.20, 0.22, 0.28, 14, matArmorDk, -0.32, 0.58, -0.14));
  p140RwsPivot.add(makeBox(0.20, 0.12, 0.06, matOptic, -0.32, 0.60, 0.02));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.40, 0.12);
  p140RwsPivot.add(p140RwsGunPitch);

  p140RwsGunPitch.add(makeBox(0.40, 0.32, 0.80, matArmorDk, 0, 0, 0.08));
  p140RwsGunPitch.add(makeCyl(0.22, 0.22, 0.48, 14, matSteelDk, 0.32, -0.02, -0.04, Math.PI * 0.5, 0, 0));

  const ciwsCluster = new THREE.Group();
  ciwsCluster.position.set(0, 0.02, 0.44);
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    const brl = makeHollow(0.026, 0.013, 1.92, matAutoBarrelHot, 8);
    brl.position.set(Math.cos(a) * 0.080, Math.sin(a) * 0.080, 0);
    ciwsCluster.add(brl);
  }
  ciwsCluster.add(makeCyl(0.125, 0.125, 0.09, 12, matSteel, 0, 0, 0.92, Math.PI * 0.5, 0, 0));
  ciwsCluster.add(makeCyl(0.125, 0.125, 0.11, 12, matSteel, 0, 0, 1.74, Math.PI * 0.5, 0, 0));
  p140RwsGunPitch.add(ciwsCluster);

  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 2.42);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  tankCoaxFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 1.20, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0.02, 2.82);
  tankCoaxFlash.visible = false;
  p140RwsGunPitch.add(tankCoaxFlash);

  // ==========================================================================
  // 4. SINGLE CLEAN 3D CUTAWAY X-RAY (Reparented to xrayGroup — Zero Duplicates!)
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
  xrayRoot.add(makeBox(0.92, 0.72, 2.25, matXEng, -0.78, 1.28, -2.30));
  xrayRoot.add(makeBox(0.92, 0.72, 2.25, matXEng,  0.78, 1.28, -2.30));
  xrayRoot.add(makeCyl(0.16, 0.16, 2.55, 12, matXBreech, 0, 1.02, -2.30, Math.PI * 0.5, 0, 0));
  xrayRoot.add(makeBox(1.88, 0.76, 1.75, matXCrew, 0, 1.28, 1.88));

  const turX = new THREE.Group();
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 0.58, 2.26);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -0.68);
  breechX.add(makeBox(0.50, 0.40, 1.20, matXBreech, -0.36, 0, 0));
  breechX.add(makeBox(0.50, 0.40, 1.20, matXBreech,  0.36, 0, 0));
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  const rackShells = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let r = 0; r < 14; r++) {
      const col = r % 3, row = Math.floor(r / 3) % 3;
      const shM = makeCyl(0.058, 0.058, 1.08, 8, matXAmmo, side * (0.48 + col * 0.22), 0.36 + row * 0.18, -2.18, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  const ramShell = makeCyl(0.068, 0.068, 1.20, 8, matXRam, 0, 0.58, -1.25, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.044, 0.044, 1.36, 8, matXBreech, 0, 0.58, -2.05, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);

  p140XrayAnim = {
    xrayRoot, turX, breechX, gunPivotX, rackShells, ramShell, ramRod,
    partMats: { engine: matXEng },
    breechBaseZ: -0.68, ramShellBaseZ: -1.25, ramRodBaseZ: -2.05, ramStroke: 1.55
  };

  trackSys = {
    left: SDK.buildClosedTrackSide(root, { sx: -1, tx: -1.92, trackW: 0.74, matTrack, matGrouser: matSteelDk, zF: 3.74, zFN: 4.12, zR: -3.72, zRT: -4.10, yTop: 1.38, yFrontBot: 0.54, yRearBot: 0.54 }),
    right: SDK.buildClosedTrackSide(root, { sx:  1, tx:  1.92, trackW: 0.74, matTrack, matGrouser: matSteelDk, zF: 3.74, zFN: 4.12, zR: -3.72, zRT: -4.10, yTop: 1.38, yFrontBot: 0.54, yRearBot: 0.54 }),
    sprockets: trackSprockets,
    idlers: trackIdlers,
    roadWheelsL,
    roadWheelsR,
    updateExtra(dt, speed, steer, st) {
      const sp = (st && st.wheelSpins && typeof st.wheelSpins[0] === "number") ? st.wheelSpins[0] : null;
      if (sp !== null) {
        for (let i = 0; i < innerPodWheels.length; i++) innerPodWheels[i].rotation.x = sp;
      } else {
        const dSpin = (speed || 0) * dt * 0.65;
        for (let i = 0; i < innerPodWheels.length; i++) innerPodWheels[i].rotation.x += dSpin;
      }
      if (st && st.coaxSpin) ciwsCluster.rotation.z += dt * 34;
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
  KK.CockpitBuilder.registerConfig("pzkpfw_140_2", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 1.80, roofY: 2.30, seatZ: -1.65, yFloor: 1.10,
    cabW: 2.16, windZ: 2.10, windY: 1.94, windTilt: -0.22,
    special: "t72_periscope"
  });
}
