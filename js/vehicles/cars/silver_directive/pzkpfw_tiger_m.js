// ============================================================================
// PzKpfw VI "Tiger I-M" — Reworked Gold-Standard Blueprint v2
// • Watertight Stepped Tiger I Hull (_extrudeSideProfile — Zero Poking Glacis!)
// • Live Suspension-Following 740mm Closed-Loop Tracks & Interleaved Roadwheels
// • Iconic Horseshoe Turret w/ Forward-Sloped Roof, Rommelkiste & Stepped Mantlet
// • Hollow 88mm KwK 36/M ETC L/56 + Twin Exhausts + Feifel Filters + 30mm RWS
// • Single Clean Turret-Synced 3D Cutaway X-Ray (Zero Duplicates!)
// ============================================================================
KK.VehicleBuilder.registerCar("pzkpfw_tiger_m", function(ctx) {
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

  plateText = "SD-TIGER-M";
  hlY = 1.62; hlZ = 2.86; hlSpread = 1.24; roundHL = true;

  const SDK = KK.SilverDirectiveKit;
  const M = SDK ? SDK.createMaterials(0x6101) : {};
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
    map: SDK ? SDK.makeSideDecalTex("TIGER I-M", "PzKpfw VI • SILVER DIRECTIVE") : null,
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
  // 1. WATERTIGHT STEPPED TIGER I HULL (Continuous _extrudeSideProfile!)
  // ==========================================================================
  // Lower hull armored tub tucked cleanly between the 0.74m tracks (width 2.02m -> x = ±1.01m)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.90, 0.54);
  lowerShape.lineTo( 2.48, 0.54);
  lowerShape.lineTo( 3.04, 1.06); // Authentic Tiger I angled lower glacis
  lowerShape.lineTo( 2.68, 1.24); // Stepped bow plate leading up to vertical driver plate
  lowerShape.lineTo(-3.00, 1.24);
  lowerShape.closePath();
  chassis.add(this._extrudeSideProfile(lowerShape, 2.02, matArmorDk, 0.02, 0.02));

  // Wide Overhanging Boxy Tiger I Upper Superstructure (3.54m wide, iconic stepped nose!)
  const upperShape = new THREE.Shape();
  upperShape.moveTo(-3.02, 1.22);
  upperShape.lineTo( 2.74, 1.22);
  upperShape.lineTo( 2.64, 1.86); // Iconic 9° nearly-vertical 100mm driver front face!
  upperShape.lineTo(-2.92, 1.86); // Flat roof deck
  upperShape.closePath();
  chassis.add(this._extrudeSideProfile(upperShape, 3.54, matGlacis, 0.02, 0.02));

  // Driver's Armored Vision Slit (Left) + Modernized Bow Optical Ball-Mount (Right)
  chassis.add(makeBox(0.54, 0.18, 0.12, matArmorDk, -0.78, 1.62, 2.74));
  chassis.add(makeBox(0.36, 0.07, 0.06, matOptic, -0.78, 1.62, 2.80));
  chassis.add(makeCyl(0.14, 0.16, 0.16, 12, matSteelDk, 0.78, 1.58, 2.74, Math.PI * 0.5, 0, 0));
  chassis.add(makeBox(0.12, 0.08, 0.06, matOptic, 0.78, 1.58, 2.83));
  // Flush Spare Track Bar on stepped lower bow plate
  for (let b = -2; b <= 2; b++) {
    chassis.add(makeBox(0.38, 0.18, 0.10, matNERA, b * 0.42, 1.18, 2.90, 0.42, 0, 0));
  }

  // Side Hull Stenciled Silver Directive Decals, Crimson Stripes, Fenders & NERA Skirts
  for (const sx of [-1, 1]) {
    chassis.add(makeBox(0.04, 0.34, 1.50, matDecal, sx * 1.79, 1.56, 0.35));
    chassis.add(makeBox(0.04, 0.20, 1.18, matCrimson, sx * 1.79, 1.60, 1.88));
    chassis.add(makeBox(0.80, 0.07, 5.95, matSkirt, sx * 1.44, 1.20, 0.00));
    chassis.add(makeBox(0.80, 0.07, 0.50, matArmorDk, sx * 1.44, 1.12, 3.12, 0.40, 0, 0));
    for (let s = -2; s <= 2; s++) {
      chassis.add(makeBox(0.07, 0.40, 1.04, matNERA, sx * 1.84, 1.02, s * 1.10));
    }
  }

  // Rear Engine Deck Grilles + ICONIC TWIN VERTICAL EXHAUST STACKS + FEIFEL CANISTERS!
  chassis.add(makeBox(2.96, 0.10, 2.15, matArmorDk, 0, 1.89, -1.78));
  for (let g = 0; g < 5; g++) {
    chassis.add(makeBox(1.14, 0.05, 0.20, matSteelDk, -0.76, 1.95, -1.06 - g * 0.32));
    chassis.add(makeBox(1.14, 0.05, 0.20, matSteelDk,  0.76, 1.95, -1.06 - g * 0.32));
  }
  for (const sx of [-0.56, 0.56]) {
    chassis.add(makeCyl(0.14, 0.15, 1.02, 10, matSteelDk, sx, 1.52, -3.08));
    chassis.add(makeBox(0.36, 0.88, 0.24, matArmorDk, sx, 1.50, -3.14));
    chassis.add(makeCyl(0.22, 0.22, 0.72, 12, matNERA, sx * 2.10, 1.58, -3.05));
  }

  // Classic Bosch-Style Armored LED Headlights & Taillights
  chassis.add(makeCyl(0.12, 0.12, 0.20, 10, matArmorDk, -1.24, 1.62, 2.76, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.09, 0.09, 0.05, 10, matHeadlightL, -1.24, 1.62, 2.86, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.12, 0.12, 0.20, 10, matArmorDk,  1.24, 1.62, 2.76, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.09, 0.09, 0.05, 10, matHeadlightR,  1.24, 1.62, 2.86, Math.PI * 0.5, 0, 0));
  chassis.add(makeBox(0.26, 0.12, 0.08, matTaillightL, -1.32, 1.46, -3.02));
  chassis.add(makeBox(0.26, 0.12, 0.08, matTaillightR,  1.32, 1.46, -3.02));

  // Optional Tiger I-M Modernized NERA Upgrade Visuals
  p140SturmGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    p140SturmGroup.add(makeBox(0.14, 0.48, 2.75, matNERA, sx * 1.92, 1.54, 0.22));
    p140SturmGroup.add(makeBox(0.04, 0.14, 2.55, matCrimson, sx * 2.00, 1.54, 0.22));
  }
  p140SturmGroup.visible = !!(vState && vState.upgrades && vState.upgrades.tigerModernArmor && !(vState.stowedUpgrades && vState.stowedUpgrades.tigerModernArmor));
  chassis.add(p140SturmGroup);

  // ==========================================================================
  // 2. LIVE CLOSED-LOOP 740mm TRACKS & INTERLEAVED SCHACHTELLAUFWERK WHEELS
  // ==========================================================================
  const trackSprockets = [];
  const trackIdlers = [];
  const roadWheelsL = [];
  const roadWheelsR = [];

  for (const sx of [-1, 1]) {
    const tx = sx * 1.44;
    const spr = makeCyl(0.40, 0.40, 0.66, 14, matSteel, tx, 0.80, 2.74, 0, 0, Math.PI * 0.5);
    const idl = makeCyl(0.37, 0.37, 0.64, 14, matSteelDk, tx, 0.78, -2.72, 0, 0, Math.PI * 0.5);
    chassis.add(spr, idl);
    trackSprockets.push(spr);
    trackIdlers.push(idl);

    // 8 Authentic Interleaved / Staggered Tiger I Roadwheels (rear-to-front)
    const rwList = sx < 0 ? roadWheelsL : roadWheelsR;
    for (let w = 0; w < 8; w++) {
      const wz = -2.22 + w * 0.635;
      const xOff = (w % 2 === 0) ? sx * 0.13 : -sx * 0.09;
      const wg = new THREE.Group();
      wg.position.set(tx + xOff, 0.46, wz);
      wg.userData.wheelR = 0.41;
      wg.add(makeCyl(0.41, 0.41, 0.22, 16, matSteelDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.34, 0.34, 0.25, 14, matArmorDk, 0, 0, 0, 0, 0, Math.PI * 0.5));
      wg.add(makeCyl(0.13, 0.13, 0.29, 10, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5));
      chassis.add(wg);
      rwList.push(wg);
    }
  }

  // ==========================================================================
  // 3. ICONIC HORSESHOE TIGER I TURRET + FORWARD-SLOPED ROOF + 88mm KwK 36/M
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.86, 0.16);
  chassis.add(tankTurretPivot);

  tankTurretPivot.add(makeCyl(1.32, 1.40, 0.14, 20, matSteelDk, 0, 0.06, 0));

  // Extruded Iconic Horseshoe Tiger I Turret (Vertical Curved Side Wall — Historically Accurate!)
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

  // Authentic Tiger I Slightly Sloped Forward Roof Cap + Rear "Rommelkiste" Stowage Bin
  tankTurretPivot.add(makeBox(2.22, 0.10, 0.84, matTurret, 0, 0.99, 0.86, 0.12, 0, 0));
  tankTurretPivot.add(makeBox(1.48, 0.52, 0.56, matArmorDk, 0, 0.62, -1.72));
  for (const sx of [-1, 1]) {
    tankTurretPivot.add(makeBox(0.07, 0.48, 0.88, matTrack, sx * 1.39, 0.58, 0.22));
    for (let sm = 0; sm < 3; sm++) {
      tankTurretPivot.add(makeCyl(0.042, 0.042, 0.28, 8, matSteelDk, sx * (1.24 + sm * 0.04), 0.90 + sm * 0.03, 1.02 - sm * 0.12, 0.55, sx * 0.35, 0));
    }
  }

  // Low-Profile Tiger I Commander's Cupola + Compact Zielfalken CITV
  tankTurretPivot.add(makeCyl(0.36, 0.38, 0.24, 16, matTurret, -0.54, 1.12, -0.32));
  tankTurretPivot.add(makeBox(0.38, 0.26, 0.40, matNERA, -0.54, 1.36, -0.32));
  tankTurretPivot.add(makeBox(0.26, 0.12, 0.06, matOptic, -0.54, 1.36, -0.10));

  // 4-Corner Donnerschild A9 AESA Radar Panels + Hard-Kill APS Burst Rig
  const apsCorners = [[-1.18, 1.02, 1.04], [1.18, 1.02, 1.04], [-1.08, 1.02, -1.24], [1.08, 1.02, -1.24]];
  for (const [ax, ay, az] of apsCorners) {
    const pod = new THREE.Group();
    pod.position.set(ax, ay, az);
    pod.rotation.y = Math.atan2(Math.sign(ax), Math.sign(az));
    pod.add(makeBox(0.28, 0.20, 0.16, matArmorDk, 0, 0, 0));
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
  for (const ax of [-0.90, 0.90]) {
    const ant = new THREE.Group();
    ant.position.set(ax, 1.06, -1.36);
    ant.add(makeCyl(0.014, 0.024, 2.65, 6, matSteelDk, 0, 1.32, 0));
    tankTurretPivot.add(ant);
    whipAntennas.push(ant);
  }

  // --------------------------------------------------------------------------
  // ICONIC WIDE STEPPED TIGER I MANTLET + HOLLOW 88mm KwK 36/M ETC L/56
  // --------------------------------------------------------------------------
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.52, 1.34);
  tankTurretPivot.add(tankGunPitch);

  tankGunPitch.add(makeBox(2.02, 0.58, 0.40, matTurret, 0, 0, 0.05));
  tankGunPitch.add(makeBox(1.82, 0.38, 0.22, matNERA, 0, 0, 0.28));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  tankBarrelSlide.add(makeHollow(0.160, 0.052, 1.32, matArmorDk, 14));
  const brl88 = makeHollow(0.102, 0.052, 4.35, matMainBarrelHot, 14);
  brl88.position.z = 1.22;
  tankBarrelSlide.add(brl88);
  tankBarrelSlide.add(makeBore(0.052, 5.05, 0.48));
  const evac88 = makeHollow(0.162, 0.100, 0.70, matTurret, 14);
  evac88.position.z = 2.62;
  tankBarrelSlide.add(evac88);
  const mb88 = makeHollow(0.180, 0.062, 0.56, matSteelDk, 14);
  mb88.position.z = 5.42;
  tankBarrelSlide.add(mb88);
  tankBarrelSlide.add(makeBox(0.38, 0.10, 0.12, matTrack, 0, 0, 5.58));
  tankBarrelSlide.add(makeBox(0.38, 0.10, 0.12, matTrack, 0, 0, 5.80));
  tankBarrelSlide.add(makeBox(0.035, 0.13, 0.07, matSteel, 0, 0.19, 5.92));

  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 6.14);
  const fCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.68, 2.75, 10),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  fCone.rotation.x = Math.PI * 0.5; fCone.position.z = 1.25;
  const fCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankMainFlash.add(fCone, fCore);
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  // --------------------------------------------------------------------------
  // LOW-PROFILE ROOF 30mm REMOTE WEAPON STATION (RWS)
  // --------------------------------------------------------------------------
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.56, 1.06, -0.24);
  tankTurretPivot.add(p140RwsPivot);

  p140RwsPivot.add(makeCyl(0.30, 0.34, 0.18, 12, matSteelDk, 0, 0.08, 0));
  p140RwsPivot.add(makeBox(0.56, 0.24, 0.54, matNERA, 0, 0.24, -0.02));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.34, 0.10);
  p140RwsPivot.add(p140RwsGunPitch);

  p140RwsGunPitch.add(makeBox(0.30, 0.24, 0.66, matArmorDk, 0, 0, 0.06));
  const rwsBrl = makeHollow(0.044, 0.020, 2.00, matAutoBarrelHot, 12);
  rwsBrl.position.set(0, 0.02, 0.36);
  p140RwsGunPitch.add(rwsBrl);
  p140RwsGunPitch.add(makeBore(0.020, 1.92, 0.40));

  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 2.42);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  tankCoaxFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 1.00, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0.02, 2.80);
  tankCoaxFlash.visible = false;
  p140RwsGunPitch.add(tankCoaxFlash);

  // ==========================================================================
  // 4. SINGLE CLEAN 3D CUTAWAY X-RAY (Fitted Inside Horseshoe Turret!)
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
  xrayRoot.add(makeBox(1.42, 0.72, 1.92, matXEng, 0, 1.20, -1.78));
  xrayRoot.add(makeBox(1.65, 0.70, 1.32, matXCrew, 0, 1.24, 1.65));

  const turX = new THREE.Group();
  turX.position.copy(tankTurretPivot.position);

  const gunPivotX = new THREE.Group();
  gunPivotX.position.set(0, 0.52, 1.34);
  const breechX = new THREE.Group();
  breechX.position.set(0, 0, -0.58);
  breechX.add(makeBox(0.42, 0.36, 1.05, matXBreech, 0, 0, 0));
  gunPivotX.add(breechX);
  turX.add(gunPivotX);

  // Compact 88mm KwK 36 Turret Racks (strictly inside the horseshoe turret — ZERO poking!)
  const rackShells = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let r = 0; r < 10; r++) {
      const col = r % 2, row = Math.floor(r / 2);
      const shM = makeCyl(0.044, 0.044, 0.78, 8, matXAmmo, side * (0.56 + col * 0.16), 0.28 + row * 0.13, -0.56, Math.PI * 0.5, 0, 0);
      turX.add(shM);
      rackShells.push(shM);
    }
  }
  const ramShell = makeCyl(0.048, 0.048, 0.84, 8, matXRam, 0, 0.52, -0.78, Math.PI * 0.5, 0, 0);
  ramShell.visible = false;
  const ramRod = makeCyl(0.032, 0.032, 0.88, 8, matXBreech, 0, 0.52, -1.16, Math.PI * 0.5, 0, 0);
  turX.add(ramShell, ramRod);

  p140XrayAnim = {
    xrayRoot, turX, breechX, gunPivotX, rackShells, ramShell, ramRod,
    partMats: { engine: matXEng },
    breechBaseZ: -0.58, ramShellBaseZ: -0.78, ramRodBaseZ: -1.16, ramStroke: 1.02
  };

  trackSys = {
    left: SDK.buildClosedTrackSide(root, { sx: -1, tx: -1.44, trackW: 0.74, matTrack, matGrouser: matSteelDk, zF: 2.74, zFN: 3.08, zR: -2.72, zRT: -3.06, yTop: 1.15, yFrontBot: 0.45, yRearBot: 0.45 }),
    right: SDK.buildClosedTrackSide(root, { sx:  1, tx:  1.44, trackW: 0.74, matTrack, matGrouser: matSteelDk, zF: 2.74, zFN: 3.08, zR: -2.72, zRT: -3.06, yTop: 1.15, yFrontBot: 0.45, yRearBot: 0.45 }),
    sprockets: trackSprockets,
    idlers: trackIdlers,
    roadWheelsL,
    roadWheelsR,
    updateExtra(dt, speed) {
      const t = performance.now() * 0.001;
      const sway = Math.sin(t * 2.8) * 0.025 + Math.min(0.14, Math.abs(speed || 0) * 0.004);
      for (let i = 0; i < whipAntennas.length; i++) {
        whipAntennas[i].rotation.x = -sway;
        whipAntennas[i].rotation.z = (i === 0 ? 1 : -1) * Math.cos(t * 2.2 + i) * 0.02;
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
  KK.CockpitBuilder.registerConfig("pzkpfw_tiger_m", {
    arch: "military", style: "military_apc", rhd: false,
    beltY: 1.84, roofY: 2.30, seatZ: -1.35, yFloor: 1.08,
    cabW: 2.05, windZ: 2.05, windY: 1.90, windTilt: -0.20,
    special: "t72_periscope"
  });
}
