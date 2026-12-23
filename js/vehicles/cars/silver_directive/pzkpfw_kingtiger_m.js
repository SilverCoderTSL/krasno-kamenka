// ============================================================================
// PzKpfw VI Ausf. B "Königstiger-M" (Modernized 78T Silver Directive King Tiger)
// Dev-Only Modernized Evolution of the Iconic Tiger II (Henschel):
// • Steeply Sloped 50° Panther-Style Glacis + Overlapping Steel Roadwheels
// • Iconic Angular Sloped Henschel King Tiger Turret w/ Spare Track Flanks
// • Ultra-Long Hollow 88mm KwK 43/M ETC L/71 w/ Double-Baffle Muzzle Brake
// • Modern Silver Directive Tech: Winter-Basalt Hex-Splinter Camo, NERA Cheeks,
//   Roof 30mm RWS, Zielfalken CITV, Donnerschild A9 Hard-Kill APS & Full X-Ray!
// ============================================================================
KK.VehicleBuilder.registerCar("pzkpfw_kingtiger_m", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, chassis,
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
  hlY = 1.62; hlZ = 3.72; hlSpread = 1.28; roundHL = true;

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
  // 1. OVERLAPPING KING TIGER ROADWHEELS & 800mm WIDE TRACKS + SIDE SKIRTS
  // ==========================================================================
  const podWheels = [];
  const podCleats = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 1.46;
    const tGrp = new THREE.Group();
    tGrp.position.set(tx, 0, 0);

    // Wide 0.80m Tiger II tracks
    tGrp.add(makeBox(0.80, 0.14, 6.25, matTrack, 0, 0.10, 0));
    tGrp.add(makeBox(0.80, 0.14, 6.75, matTrack, 0, 1.08, 0));
    tGrp.add(makeBox(0.80, 0.14, 1.25, matTrack, 0, 0.58, 3.42, -0.76, 0, 0));
    tGrp.add(makeBox(0.80, 0.14, 1.25, matTrack, 0, 0.58, -3.42, 0.76, 0, 0));

    // Overlapping Steel-Rimmed Roadwheels (9 stations per side!)
    for (let w = 0; w < 9; w++) {
      const wz = 2.68 - w * 0.67;
      const xOff = (w % 2 === 0) ? sx * 0.14 : -sx * 0.08;
      const wg = new THREE.Group();
      wg.position.set(xOff, 0.52, wz);
      wg.add(makeCyl(0.42, 0.42, 0.24, 16, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.34, 0.34, 0.27, 14, matArmorDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.14, 0.14, 0.30, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      tGrp.add(wg);
      podWheels.push(wg);
    }
    const sprocket = makeCyl(0.43, 0.43, 0.72, 14, matSteel, 0, 0.82, 3.35, 0, 0, Math.PI * 0.5);
    const idler = makeCyl(0.39, 0.39, 0.70, 14, matSteelDk, 0, 0.80, -3.35, 0, 0, Math.PI * 0.5);
    tGrp.add(sprocket, idler);
    podWheels.push(sprocket, idler);

    for (let c = 0; c < 13; c++) {
      const cz = -3.10 + c * 0.50;
      const cl = makeBox(0.82, 0.04, 0.12, matSteelDk, 0, 1.16, cz);
      tGrp.add(cl);
      podCleats.push({ mesh: cl, baseZ: cz });
    }

    // Iconic Sloped Tiger II Armored Mudguards & Segmented NERA Side Skirts
    tGrp.add(makeBox(0.90, 0.08, 7.15, matSkirt, 0, 1.28, 0));
    tGrp.add(makeBox(0.88, 0.08, 0.62, matArmorDk, 0, 1.22, 3.78, 0.42, 0, 0));
    for (let s = -3; s <= 3; s++) {
      tGrp.add(makeBox(0.09, 0.56, 0.96, matNERA, sx * 0.45, 1.06, s * 1.00));
    }
    tGrp.add(makeBox(0.05, 0.24, 1.45, matCrimson, sx * 0.51, 1.18, 2.35));
    tGrp.add(makeBox(0.05, 0.36, 1.56, matDecal, sx * 0.51, 1.18, 0.25));
    chassis.add(tGrp);
  }

  // ==========================================================================
  // 2. STEEPLY SLOPED 50° KING TIGER HULL + SLOPED SIDES & REAR ENGINE DECK
  // ==========================================================================
  chassis.add(makeBox(3.48, 0.82, 6.75, matGlacis, 0, 1.48, -0.08));
  // Iconic Steep 50° Upper Glacis & Sharp Lower Beak (Unmistakable Tiger II Nose!)
  chassis.add(makeBox(3.46, 0.56, 2.45, matGlacis, 0, 1.56, 3.22, 0.64, 0, 0));
  chassis.add(makeBox(3.38, 0.50, 1.58, matArmorDk, 0, 0.94, 3.68, -0.62, 0, 0));
  // Sloped Upper Side Hull Plates (25° inward slope!)
  chassis.add(makeBox(0.28, 0.78, 6.75, matGlacis, -1.72, 1.54, -0.08, 0, 0, 0.36));
  chassis.add(makeBox(0.28, 0.78, 6.75, matGlacis,  1.72, 1.54, -0.08, 0, 0, -0.36));
  // Modernized Composite Glacis NERA Applique + Bow Optical Ball-Mount
  chassis.add(makeBox(2.65, 0.14, 1.45, matNERA, 0, 1.76, 3.12, 0.64, 0, 0));
  chassis.add(makeCyl(0.16, 0.18, 0.22, 12, matSteelDk, 0.76, 1.72, 3.26, Math.PI * 0.5, 0, 0));
  chassis.add(makeBox(0.14, 0.10, 0.08, matOptic, 0.76, 1.72, 3.38));

  // Rear Engine Deck w/ Circular Cooling Fan Louvres + Sloped Rear Plate & Twin Exhaust Pipes
  chassis.add(makeBox(2.96, 0.16, 2.65, matArmorDk, 0, 1.92, -2.05));
  for (const fx of [-0.72, 0.72]) {
    chassis.add(makeCyl(0.46, 0.46, 0.08, 16, matSteelDk, fx, 2.02, -1.55));
    chassis.add(makeCyl(0.46, 0.46, 0.08, 16, matSteelDk, fx, 2.02, -2.55));
  }
  chassis.add(makeBox(3.36, 0.88, 0.34, matGlacis, 0, 1.42, -3.52, -0.45, 0, 0));
  for (const sx of [-0.55, 0.55]) {
    chassis.add(makeCyl(0.13, 0.15, 0.96, 10, matSteelDk, sx, 1.46, -3.72, 0.42, 0, 0));
  }

  // Headlights & Taillights
  chassis.add(makeCyl(0.13, 0.13, 0.22, 10, matArmorDk, -1.28, 1.62, 3.72, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.10, 0.10, 0.06, 10, matHeadlightL, -1.28, 1.62, 3.84, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.13, 0.13, 0.22, 10, matArmorDk,  1.28, 1.62, 3.72, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.10, 0.10, 0.06, 10, matHeadlightR,  1.28, 1.62, 3.84, Math.PI * 0.5, 0, 0));
  chassis.add(makeBox(0.28, 0.14, 0.10, matTaillightL, -1.32, 1.48, -3.62));
  chassis.add(makeBox(0.28, 0.14, 0.10, matTaillightR,  1.32, 1.48, -3.62));

  // Optional Königstiger-M Modernized NERA Upgrade Visuals
  p140SturmGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    p140SturmGroup.add(makeBox(0.20, 0.58, 3.20, matNERA, sx * 1.98, 1.56, 0.35, 0, 0, -sx * 0.18));
    p140SturmGroup.add(makeBox(0.05, 0.14, 3.00, matCrimson, sx * 2.09, 1.56, 0.35, 0, 0, -sx * 0.18));
  }
  p140SturmGroup.visible = !!(vState && vState.upgrades && vState.upgrades.kingTigerModernArmor && !(vState.stowedUpgrades && vState.stowedUpgrades.kingTigerModernArmor));
  chassis.add(p140SturmGroup);

  // ==========================================================================
  // 3. ICONIC ANGULAR HENSCHEL KING TIGER TURRET + ULTRA-LONG 88mm KwK 43/M L/71
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.92, 0.08);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(makeCyl(1.42, 1.50, 0.18, 22, matSteelDk, 0, 0.08, 0));

  // Extruded Iconic Henschel Tiger II Turret (Narrow Flat Front, Long Tapered Sloped Bustle!)
  const ktTurShape = new THREE.Shape();
  ktTurShape.moveTo(-0.88,  1.65); // Narrow Henschel front face!
  ktTurShape.lineTo( 0.88,  1.65);
  ktTurShape.lineTo( 1.42,  0.35); // Widest mid-shoulder
  ktTurShape.lineTo( 1.22, -2.55); // Long overhanging rear bustle!
  ktTurShape.lineTo(-1.22, -2.55);
  ktTurShape.lineTo(-1.42,  0.35);
  ktTurShape.closePath();
  const ktTurGeo = new THREE.ExtrudeGeometry(ktTurShape, { depth: 1.04, bevelEnabled: true, bevelThickness: 0.10, bevelSize: 0.08, bevelSegments: 2 });
  ktTurGeo.rotateX(Math.PI * 0.5);
  const ktTurCore = new THREE.Mesh(ktTurGeo, matTurret);
  ktTurCore.position.set(0, 1.16, 0);
  ktTurCore.castShadow = true; ktTurCore.receiveShadow = true;
  tankTurretPivot.add(ktTurCore);

  // Signature Spare Track Links Hung Along Both King Tiger Turret Flanks + Decals + Smoke Banks
  for (const sx of [-1, 1]) {
    for (let st = 0; st < 4; st++) {
      tankTurretPivot.add(makeBox(0.10, 0.62, 0.42, matTrack, sx * (1.44 - st * 0.04), 0.68, -0.15 - st * 0.52, 0, sx * 0.08, -sx * 0.18));
    }
    tankTurretPivot.add(makeBox(0.05, 0.24, 1.15, matCrimson, sx * 1.38, 1.04, 0.65, 0, -sx * 0.34, 0));
    for (let sm = 0; sm < 4; sm++) {
      tankTurretPivot.add(makeCyl(0.045, 0.045, 0.32, 8, matSteelDk, sx * (1.22 + sm * 0.04), 1.02 + sm * 0.04, 1.18 - sm * 0.12, 0.55, sx * 0.38, 0));
    }
  }

  // Commander's Armored Cupola + Zielfalken CITV Thermal Mast
  tankTurretPivot.add(makeCyl(0.40, 0.44, 0.28, 16, matTurret, -0.58, 1.30, -0.25));
  tankTurretPivot.add(makeBox(0.46, 0.34, 0.48, matNERA, -0.58, 1.60, -0.25));
  tankTurretPivot.add(makeBox(0.32, 0.16, 0.08, matOptic, -0.58, 1.60, 0.02));

  // 4-Corner Donnerschild A9 AESA Radar Panels + Hard-Kill APS Burst Rig
  const apsCorners = [[-1.28, 1.16, 1.08], [1.28, 1.16, 1.08], [-1.22, 1.18, -2.35], [1.22, 1.18, -2.35]];
  for (const [ax, ay, az] of apsCorners) {
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(Math.sign(ax), Math.sign(az));
    pod.add(makeBox(0.32, 0.24, 0.18, matArmorDk, 0, 0, 0));
    pod.add(makeBox(0.24, 0.16, 0.05, matSteel, 0, 0, 0.10));
    pod.add(makeBox(0.16, 0.04, 0.04, matApsLed, 0, 0.06, 0.12));
    pod.add(makeCyl(0.055, 0.055, 0.40, 8, matSteelDk, -0.08, 0.20, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.055, 0.055, 0.40, 8, matSteelDk,  0.08, 0.20, 0.04, 0.55, 0, 0));
    pod.add(makeCyl(0.048, 0.048, 0.07, 8, matLws, 0, 0.18, -0.08));
    tankTurretPivot.add(pod);
  }
  p140ApsFlash = SDK ? SDK.buildHardKillApsRig(apsCorners) : new THREE.Group();
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  const whipAntennas = [];
  for (const ax of [-0.96, 0.96]) {
    const ant = new THREE.Group();
    ant.position.set(ax, 1.24, -2.42);
    ant.add(makeCyl(0.014, 0.026, 2.95, 6, matSteelDk, 0, 1.48, 0));
    tankTurretPivot.add(ant);
    whipAntennas.push(ant);
  }

  // --------------------------------------------------------------------------
  // ICONIC CONICAL SAUKOPF MANTLET + ULTRA-LONG HOLLOW 88mm KwK 43/M ETC L/71
  // --------------------------------------------------------------------------
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.62, 1.72);
  tankTurretPivot.add(tankGunPitch);

  // Signature Conical King Tiger Mantlet Collar
  tankGunPitch.add(makeCyl(0.28, 0.46, 0.72, 16, matArmorDk, 0, 0, 0.28, Math.PI * 0.5, 0, 0));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  // Tapered ultra-long 88mm KwK 43/M ETC L/71 hollow barrel (6.35m!)
  tankBarrelSlide.add(makeHollow(0.16, 0.052, 1.65, matNERA, 14));
  const brlL71 = makeHollow(0.102, 0.052, 5.25, matMainBarrelHot, 14);
  brlL71.position.z = 1.55;
  tankBarrelSlide.add(brlL71);
  tankBarrelSlide.add(makeBore(0.052, 6.20, 0.55));
  // Modernized Bore Evacuator + Double-Baffle Muzzle Brake + MRS Sensor
  const evacL71 = makeHollow(0.168, 0.100, 0.80, matTurret, 14);
  evacL71.position.z = 3.15;
  tankBarrelSlide.add(evacL71);
  const mbL71 = makeHollow(0.185, 0.062, 0.62, matSteelDk, 14);
  mbL71.position.z = 6.65;
  tankBarrelSlide.add(mbL71);
  tankBarrelSlide.add(makeBox(0.39, 0.11, 0.12, matTrack, 0, 0, 6.84));
  tankBarrelSlide.add(makeBox(0.39, 0.11, 0.12, matTrack, 0, 0, 7.06));
  tankBarrelSlide.add(makeBox(0.035, 0.15, 0.07, matSteel, 0, 0.20, 7.20));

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
  // MODERNIZED ROOF 30mm REMOTE WEAPON STATION (RWS)
  // --------------------------------------------------------------------------
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.62, 1.24, -0.45);
  tankTurretPivot.add(p140RwsPivot);

  p140RwsPivot.add(makeCyl(0.34, 0.40, 0.22, 12, matSteelDk, 0, 0.10, 0));
  p140RwsPivot.add(makeBox(0.66, 0.30, 0.62, matNERA, 0, 0.30, -0.02));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.42, 0.10);
  p140RwsPivot.add(p140RwsGunPitch);

  p140RwsGunPitch.add(makeBox(0.36, 0.30, 0.74, matArmorDk, 0, 0, 0.06));
  const rwsBrl = makeHollow(0.048, 0.020, 2.12, matAutoBarrelHot, 12);
  rwsBrl.position.set(0, 0.02, 0.38);
  p140RwsGunPitch.add(rwsBrl);
  p140RwsGunPitch.add(makeBore(0.020, 2.05, 0.42));

  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 2.54);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  tankCoaxFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0.02, 2.92);
  tankCoaxFlash.visible = false;
  p140RwsGunPitch.add(tankCoaxFlash);

  // ==========================================================================
  // 4. FULL ANIMATED 3D CUTAWAY X-RAY INTERNALS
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
  xrayRoot.userData.isXrayInternal = true;
  xrayRoot.visible = false;
  xrayRoot.add(makeBox(1.58, 0.80, 2.25, matXEng, 0, 1.28, -2.05));
  xrayRoot.add(makeBox(1.88, 0.82, 1.65, matXCrew, 0, 1.30, 1.95));
  chassis.add(xrayRoot);

  const turX = new THREE.Group();
  turX.userData.isXrayInternal = true;
  turX.visible = false;
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 0.62, 1.72);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -0.68);
  breechX.add(makeBox(0.48, 0.42, 1.24, matXBreech, 0, 0, 0));
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  const rackShells = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let r = 0; r < 14; r++) {
      const shM = makeCyl(0.052, 0.052, 1.08, 8, matXAmmo, side * (0.48 + (r % 2) * 0.22), 0.54 + Math.floor(r / 7) * 0.22, -1.65 - (r % 3) * 0.20, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  const ramShell = makeCyl(0.056, 0.056, 1.14, 8, matXRam, 0, 0.62, -1.25, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.038, 0.038, 1.32, 8, matXBreech, 0, 0.62, -2.05, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);
  chassis.add(turX);

  p140XrayAnim = { turX, breechX, gunPivotX, rackShells, ramShell, ramRod };

  let _cleatOffset = 0;
  trackSys = {
    update(dt, speed, steer, st) {
      const sp = (st && st.wheelSpins && typeof st.wheelSpins[0] === "number") ? st.wheelSpins[0] : null;
      if (sp !== null) {
        for (let i = 0; i < podWheels.length; i++) podWheels[i].rotation.x = sp;
      } else {
        const dSpin = (speed || 0) * dt * 0.65;
        for (let i = 0; i < podWheels.length; i++) podWheels[i].rotation.x += dSpin;
      }
      _cleatOffset = (_cleatOffset + (speed || 0) * dt * 0.28) % 0.50;
      for (let i = 0; i < podCleats.length; i++) podCleats[i].mesh.position.z = podCleats[i].baseZ + _cleatOffset;
      const t = performance.now() * 0.001;
      const sway = Math.sin(t * 2.8) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004);
      for (let i = 0; i < whipAntennas.length; i++) {
        whipAntennas[i].rotation.x = -sway;
        whipAntennas[i].rotation.z = (i === 0 ? 1 : -1) * Math.cos(t * 2.1 + i) * 0.02;
      }
      const xOn = !!(st && st.xrayActive);
      xrayRoot.visible = xOn;
      turX.visible = xOn;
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
    beltY: 1.90, roofY: 2.38, seatZ: -1.45, yFloor: 1.10,
    cabW: 2.08, windZ: 2.25, windY: 1.98, windTilt: -0.22,
    special: "t72_periscope"
  });
}
