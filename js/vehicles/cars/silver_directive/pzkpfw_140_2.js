// ============================================================================
// PzKpfw 140-II "Eisenkoloss" — 118T Quad-Track Twin-140mm Land Dreadnought
// Silver Directive Dev-Only Super-Heavy Evolution of PzKpfw 140A4
// • Quad-Track 4-Pod Chassis (Outer + Inner Armored Track Units)
// • Cast/Welded Extreme-Angle Elliptical Blast Glacis + Built-In Siege Dozer
// • Twin-Barrel 140mm Rh-140/56 ETC Coaxial Salvo Cannon w/ Dual Muzzle Brakes
// • Roof-Mounted 6-Barrel 30mm Rotary CIWS Pod (Spinning Gatling Cluster)
// • 6-Tube 122mm Bustle Siege Rocket Pod + Donnerschild A8 Heavy APS
// • Full 3D Cutaway X-Ray Internals (Twin-V12 Marine Diesel, Dual Autoloader)
// ============================================================================
KK.VehicleBuilder.registerCar("pzkpfw_140_2", function(ctx) {
  const {
    vehicleId, vState, isLocal, spec, chassis,
    matPaint, matTrim, matRubber, matMetal, matChrome,
    matHeadlightL, matHeadlightR, matTaillightL, matTaillightR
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
  hlY = 1.62; hlZ = 4.35; hlSpread = 1.48; roundHL = false;

  const matArmor = matPaint || new THREE.MeshStandardMaterial({ color: 0x2b352a, roughness: 0.62, metalness: 0.36 });
  const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1b211c, roughness: 0.72, metalness: 0.42 });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0x3b4248, roughness: 0.46, metalness: 0.72 });
  const matSteelDk = new THREE.MeshStandardMaterial({ color: 0x23272c, roughness: 0.56, metalness: 0.65 });
  const matTrack = new THREE.MeshStandardMaterial({ color: 0x1c1e20, roughness: 0.88, metalness: 0.35 });
  const matCrimson = new THREE.MeshStandardMaterial({ color: 0xd61a2c, emissive: 0x7a0a16, emissiveIntensity: 0.55, roughness: 0.38, metalness: 0.35 });
  const matOptic = new THREE.MeshStandardMaterial({ color: 0x110508, emissive: 0xff2244, emissiveIntensity: 0.95, roughness: 0.15, metalness: 0.8 });
  const matLws = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const matApsGlow = new THREE.MeshBasicMaterial({ color: 0xe63946 });
  const matBrass = new THREE.MeshStandardMaterial({ color: 0xd4a246, roughness: 0.34, metalness: 0.82 });
  const matCopper = new THREE.MeshStandardMaterial({ color: 0xb85c38, roughness: 0.40, metalness: 0.78 });

  matMainBarrelHot = new THREE.MeshStandardMaterial({ color: 0x2a2f33, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.42, metalness: 0.76 });
  matAutoBarrelHot = new THREE.MeshStandardMaterial({ color: 0x252a2e, emissive: 0xff5500, emissiveIntensity: 0.0, roughness: 0.40, metalness: 0.78 });

  const makeBox = (w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  const makeCyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };

  // ==========================================================================
  // 1. QUAD-TRACK 4-POD CHASSIS (Outer ±1.92m + Inner ±0.88m Armored Track Pods)
  // ==========================================================================
  const trackPods = [-1.92, -0.88, 0.88, 1.92];
  const podWheels = [];
  const podBelts = [];

  for (let p = 0; p < trackPods.length; p++) {
    const tx = trackPods[p];
    const isOuter = Math.abs(tx) > 1.3;
    const podW = isOuter ? 0.74 : 0.56;
    const podLen = isOuter ? 7.60 : 6.70;
    const podGrp = new THREE.Group();
    podGrp.position.set(tx, 0, 0);

    // Armored top/bottom track belt runs + sloped front/rear climbs
    const topBelt = makeBox(podW, 0.14, podLen - 0.6, matTrack, 0, 1.06, 0);
    const botBelt = makeBox(podW, 0.14, podLen - 1.2, matTrack, 0, 0.10, 0);
    const frontClimb = makeBox(podW, 0.14, 1.08, matTrack, 0, 0.58, podLen * 0.5 - 0.28, -0.68, 0, 0);
    const rearClimb = makeBox(podW, 0.14, 1.08, matTrack, 0, 0.58, -podLen * 0.5 + 0.28, 0.68, 0, 0);
    podGrp.add(topBelt, botBelt, frontClimb, rearClimb);
    podBelts.push(topBelt, botBelt);

    // Structural track beam + suspension bogie housing
    podGrp.add(makeBox(podW * 0.62, 0.52, podLen - 1.1, matArmorDk, 0, 0.62, 0));

    // Heavy Roadwheels (7 per outer pod, 6 per inner pod) + Drive Sprocket & Idler
    const nWheels = isOuter ? 7 : 6;
    for (let w = 0; w < nWheels; w++) {
      const wz = (podLen * 0.40) - (w / (nWheels - 1)) * (podLen * 0.80);
      const rw = makeCyl(0.42, 0.42, podW * 0.86, 14, matSteelDk, 0, 0.52, wz, 0, 0, Math.PI * 0.5);
      const hub = makeCyl(0.18, 0.18, podW * 0.94, 10, matSteel, 0, 0.52, wz, 0, 0, Math.PI * 0.5);
      podGrp.add(rw, hub);
      podWheels.push(rw);
    }
    // Front Idler & Rear Toothed Drive Sprocket
    const idler = makeCyl(0.40, 0.40, podW * 0.90, 12, matSteel, 0, 0.82, podLen * 0.5 - 0.12, 0, 0, Math.PI * 0.5);
    const sprocket = makeCyl(0.44, 0.44, podW * 0.92, 12, matSteel, 0, 0.82, -podLen * 0.5 + 0.12, 0, 0, Math.PI * 0.5);
    podGrp.add(idler, sprocket);
    podWheels.push(idler, sprocket);

    // Heavy Outer Composite Side Skirts (angled NERA slabs)
    if (isOuter) {
      const sideSign = Math.sign(tx);
      podGrp.add(makeBox(0.14, 0.78, podLen + 0.15, matArmor, sideSign * (podW * 0.5 + 0.08), 1.02, 0, 0, 0, -sideSign * 0.08));
      // Modular ERA skirt tiles along outer flank
      for (let t = -3; t <= 3; t++) {
        podGrp.add(makeBox(0.10, 0.54, 0.94, matArmorDk, sideSign * (podW * 0.5 + 0.17), 1.04, t * 1.04));
      }
      // Crimson Silver Directive stripe on front skirt
      podGrp.add(makeBox(0.06, 0.24, 1.45, matCrimson, sideSign * (podW * 0.5 + 0.22), 1.12, 2.75));
    }
    chassis.add(podGrp);
  }

  // Expose lightweight quad-track animator for builder_vehicle_assembly
  trackSys = {
    update(dt, speed, steer, st) {
      const sp = (st && st.wheelSpins && typeof st.wheelSpins[0] === "number") ? st.wheelSpins[0] : null;
      if (sp !== null) {
        for (let i = 0; i < podWheels.length; i++) podWheels[i].rotation.x = sp;
      } else {
        const spin = (speed || 0) * dt * 0.65;
        for (let i = 0; i < podWheels.length; i++) podWheels[i].rotation.x += spin;
      }
    }
  };

  // ==========================================================================
  // 2. ELLIPTICAL CAST/WELDED BLAST HULL & BUILT-IN HYDRAULIC SIEGE DOZER
  // ==========================================================================
  // Wide armored belly & main hull core spanning all 4 track pods
  chassis.add(makeBox(4.36, 0.82, 7.80, matArmor, 0, 1.38, -0.10));
  // Extreme-angle elliptical upper glacis & lower beak (forces ricochets!)
  chassis.add(makeBox(4.10, 0.62, 2.45, matArmor, 0, 1.56, 3.68, 0.36, 0, 0));
  chassis.add(makeBox(3.86, 0.54, 1.75, matArmorDk, 0, 1.08, 4.18, -0.48, 0, 0));
  // Sloped cast side-hull cheeks (Object 279-style elliptical cross-section)
  chassis.add(makeBox(0.62, 0.78, 7.60, matArmor, -2.18, 1.48, -0.10, 0, 0, 0.42));
  chassis.add(makeBox(0.62, 0.78, 7.60, matArmor,  2.18, 1.48, -0.10, 0, 0, -0.42));
  // Rear Engine Deck & Twin-V12 Armored Louvres + Exhaust Grilles
  chassis.add(makeBox(3.60, 0.24, 2.95, matArmorDk, 0, 1.84, -2.45));
  for (let g = 0; g < 6; g++) {
    chassis.add(makeBox(1.42, 0.08, 0.24, matSteelDk, -0.92, 1.97, -1.45 - g * 0.40));
    chassis.add(makeBox(1.42, 0.08, 0.24, matSteelDk,  0.92, 1.97, -1.45 - g * 0.40));
  }
  // Twin Heavy Rear Exhaust Mufflers & Armored Tail Plates
  chassis.add(makeCyl(0.22, 0.24, 1.35, 10, matSteelDk, -1.25, 1.72, -4.12, Math.PI * 0.5, 0, 0));
  chassis.add(makeCyl(0.22, 0.24, 1.35, 10, matSteelDk,  1.25, 1.72, -4.12, Math.PI * 0.5, 0, 0));

  // Built-In Heavy Hydraulic Siege Dozer Blade (Permanently Mounted!)
  const dozerGrp = new THREE.Group();
  dozerGrp.position.set(0, 0.88, 4.82);
  dozerGrp.add(makeBox(4.62, 0.96, 0.22, matSteelDk, 0, 0.06, 0.10, -0.24, 0, 0));
  dozerGrp.add(makeBox(4.70, 0.22, 0.30, matSteel, 0, -0.38, 0.24, -0.08, 0, 0));
  // Serrated breaching teeth along lower dozer edge
  for (let d = -5; d <= 5; d++) {
    dozerGrp.add(makeBox(0.22, 0.16, 0.34, matChrome, d * 0.40, -0.44, 0.38, 0.18, 0, 0));
  }
  // Dual Hydraulic Rams & Push Arms
  for (const sx of [-1.45, 1.45]) {
    dozerGrp.add(makeBox(0.24, 0.28, 1.15, matArmorDk, sx, -0.10, -0.42));
    dozerGrp.add(makeCyl(0.11, 0.11, 1.05, 10, matSteel, sx, 0.28, -0.36, 1.25, 0, 0));
    dozerGrp.add(makeCyl(0.06, 0.06, 0.65, 8, matChrome, sx, 0.18, -0.05, 1.25, 0, 0));
  }
  chassis.add(dozerGrp);

  // Armored LED Headlights & Taillights
  chassis.add(makeBox(0.46, 0.20, 0.16, matHeadlightL, -1.48, 1.62, 4.38));
  chassis.add(makeBox(0.46, 0.20, 0.16, matHeadlightR,  1.48, 1.62, 4.38));
  chassis.add(makeBox(0.42, 0.18, 0.14, matTaillightL, -1.55, 1.54, -4.08));
  chassis.add(makeBox(0.42, 0.18, 0.14, matTaillightR,  1.55, 1.54, -4.08));

  // Optional Overdrive / Extra NERA Siege Package (toggled via eisenOverdrive upgrade)
  p140SturmGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    p140SturmGroup.add(makeBox(0.28, 0.62, 2.85, matCrimson, sx * 2.38, 1.56, 1.10, 0, 0, -sx * 0.24));
    p140SturmGroup.add(makeBox(0.95, 0.26, 1.65, matArmorDk, sx * 1.15, 1.98, 2.75, 0.34, 0, 0));
  }
  p140SturmGroup.visible = !!(vState && vState.upgrades && vState.upgrades.eisenOverdrive && !(vState.stowedUpgrades && vState.stowedUpgrades.eisenOverdrive));
  chassis.add(p140SturmGroup);

  // ==========================================================================
  // 3. COLOSSAL WIDE BUSTLE TURRET — TWIN 140mm ETC + 30mm CIWS + 122mm POD
  // ==========================================================================
  tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.82, 0.12);
  chassis.add(tankTurretPivot);

  // Turret Ring Collar + Wide Sloped Main Turret Block + Extended Rear Autoloader Bustle
  tankTurretPivot.add(makeCyl(1.75, 1.88, 0.26, 20, matSteelDk, 0, 0.10, 0));
  tankTurretPivot.add(makeBox(3.45, 0.96, 3.60, matArmor, 0, 0.66, -0.15));
  // Heavy Angled Composite Wedge Cheeks (Twin-Barrel Mantlet Shroud)
  tankTurretPivot.add(makeBox(1.55, 0.92, 1.65, matArmor, -1.25, 0.66, 1.55, 0, 0.48, 0));
  tankTurretPivot.add(makeBox(1.55, 0.92, 1.65, matArmor,  1.25, 0.66, 1.55, 0, -0.48, 0));
  // Extended Rear Ammo Bustle w/ Blow-Off Panels & Crimson Directive Emblem
  tankTurretPivot.add(makeBox(3.12, 0.88, 2.25, matArmorDk, 0, 0.72, -2.55));
  tankTurretPivot.add(makeBox(2.50, 0.10, 1.80, matSteelDk, 0, 1.18, -2.55));
  tankTurretPivot.add(makeBox(0.10, 0.32, 1.65, matCrimson, -1.76, 0.74, -0.35));
  tankTurretPivot.add(makeBox(0.10, 0.32, 1.65, matCrimson,  1.76, 0.74, -0.35));

  // Zielfalken-V Gunner Panoramic Thermal Sight & Crimson NVD Lens
  const sightBox = makeBox(0.62, 0.44, 0.66, matArmorDk, -0.96, 1.34, 0.82);
  tankTurretPivot.add(sightBox);
  tankTurretPivot.add(makeBox(0.42, 0.24, 0.08, matOptic, -0.96, 1.34, 1.16));

  // Donnerschild A8 Heavy APS 4-Corner Hard-Kill Radar & Interceptor Tubes
  const apsCorners = [[-1.58, 1.12, 1.48], [1.58, 1.12, 1.48], [-1.52, 1.16, -2.95], [1.52, 1.16, -2.95]];
  for (const [ax, ay, az] of apsCorners) {
    tankTurretPivot.add(makeBox(0.34, 0.26, 0.34, matSteelDk, ax, ay, az));
    tankTurretPivot.add(makeBox(0.22, 0.10, 0.10, matApsGlow, ax, ay + 0.08, az + Math.sign(az) * 0.16));
    tankTurretPivot.add(makeCyl(0.08, 0.08, 0.42, 8, matSteel, ax, ay + 0.24, az, Math.sign(az) * 0.45, 0, 0));
  }
  // APS Interception Flash Dome
  p140ApsFlash = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.28, wireframe: true })
  );
  p140ApsFlash.position.set(0, 0.9, 0);
  p140ApsFlash.visible = false;
  tankTurretPivot.add(p140ApsFlash);

  // Dual Whip Antennas
  const whipAntennas = [];
  for (const ax of [-1.25, 1.25]) {
    const ant = new THREE.Group();
    ant.position.set(ax, 1.18, -3.35);
    ant.add(makeCyl(0.014, 0.028, 2.95, 6, matSteelDk, 0, 1.48, 0));
    tankTurretPivot.add(ant);
    whipAntennas.push(ant);
  }

  // --------------------------------------------------------------------------
  // TWIN-BARREL COAXIAL 140mm Rh-140/56 ETC MAIN CANNONS
  // --------------------------------------------------------------------------
  tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.68, 1.65);
  tankTurretPivot.add(tankGunPitch);

  // Massive Twin-Barrel Armored Mantlet Block
  tankGunPitch.add(makeBox(1.62, 0.68, 0.92, matArmorDk, 0, 0, 0.10));

  tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  const barrelOffsets = [-0.34, 0.34];
  for (const bx of barrelOffsets) {
    // Heavy breech collar + thermal sleeve + main 140mm smoothbore tube
    tankBarrelSlide.add(makeCyl(0.18, 0.21, 1.35, 14, matArmorDk, bx, 0, 0.95, Math.PI * 0.5, 0, 0));
    tankBarrelSlide.add(makeCyl(0.135, 0.155, 5.15, 14, matMainBarrelHot, bx, 0, 3.65, Math.PI * 0.5, 0, 0));
    // Bore Evacuator (Fume Extractor)
    tankBarrelSlide.add(makeCyl(0.21, 0.21, 0.88, 14, matArmor, bx, 0, 2.95, Math.PI * 0.5, 0, 0));
    // Heavy Perforated Double-Baffle Muzzle Brake
    tankBarrelSlide.add(makeBox(0.36, 0.32, 0.72, matSteelDk, bx, 0, 6.28));
    tankBarrelSlide.add(makeCyl(0.11, 0.11, 0.22, 10, matTrim, bx, 0, 6.66, Math.PI * 0.5, 0, 0));
  }
  // Cross-brace yoke tying the twin 140mm barrels together for zero harmonic whip
  tankBarrelSlide.add(makeBox(0.92, 0.24, 0.42, matSteel, 0, 0, 1.95));

  // Dual Volumetric Muzzle Flash Cones (Twin-140mm Simultaneous Salvo Flash!)
  tankMainFlash = new THREE.Group();
  tankMainFlash.position.set(0, 0, 6.85);
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.92 });
  const flashCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
  for (const bx of barrelOffsets) {
    const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.85, 10), flashMat);
    fCone.rotation.x = Math.PI * 0.5; fCone.position.set(bx, 0, 1.25);
    const fCore = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), flashCoreMat);
    fCore.position.set(bx, 0, 0.15);
    tankMainFlash.add(fCone, fCore);
  }
  tankMainFlash.visible = false;
  tankGunPitch.add(tankMainFlash);

  // --------------------------------------------------------------------------
  // 6-TUBE 122mm BUSTLE SIEGE ROCKET POD (Left Turret Cheek/Bustle)
  // --------------------------------------------------------------------------
  const siegePod = new THREE.Group();
  siegePod.position.set(-1.98, 0.96, -1.35);
  siegePod.rotation.x = -0.14;
  siegePod.add(makeBox(0.86, 0.62, 1.95, matArmorDk, 0, 0, 0));
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const rx = (col - 1) * 0.24;
      const ry = (row - 0.5) * 0.26;
      siegePod.add(makeCyl(0.088, 0.088, 2.04, 10, matSteel, rx, ry, 0.04, Math.PI * 0.5, 0, 0));
      // Visible crimson rocket warhead nose peeking out of each launch tube
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.24, 8), matCrimson);
      nose.rotation.x = Math.PI * 0.5;
      nose.position.set(rx, ry, 1.12);
      siegePod.add(nose);
    }
  }
  tankTurretPivot.add(siegePod);

  // --------------------------------------------------------------------------
  // ROOF-MOUNTED 6-BARREL 30mm ROTARY CIWS POD (p140RwsPivot / p140RwsGunPitch)
  // --------------------------------------------------------------------------
  p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.82, 1.24, -0.45);
  tankTurretPivot.add(p140RwsPivot);

  p140RwsPivot.add(makeCyl(0.42, 0.48, 0.28, 12, matSteelDk, 0, 0.12, 0));
  p140RwsPivot.add(makeBox(0.76, 0.34, 0.72, matArmorDk, 0, 0.36, -0.04));
  // Armored CIWS Tracking Radar Dome on top of turret mount
  p140RwsPivot.add(makeCyl(0.24, 0.26, 0.32, 12, matSteel, -0.34, 0.68, -0.16));
  p140RwsPivot.add(makeBox(0.22, 0.14, 0.08, matLws, -0.34, 0.70, 0.02));

  p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.46, 0.12);
  p140RwsPivot.add(p140RwsGunPitch);

  // Receiver + Side Drum Magazine
  p140RwsGunPitch.add(makeBox(0.42, 0.36, 0.82, matArmorDk, 0, 0, 0.08));
  p140RwsGunPitch.add(makeCyl(0.24, 0.24, 0.46, 12, matSteelDk, 0.34, -0.02, -0.04, Math.PI * 0.5, 0, 0));

  // Spinning 6-Barrel 30mm Gatling Cluster!
  const ciwsCluster = new THREE.Group();
  ciwsCluster.position.set(0, 0.02, 0.48);
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    const brl = makeCyl(0.026, 0.030, 1.95, 8, matAutoBarrelHot, Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0.96, Math.PI * 0.5, 0, 0);
    ciwsCluster.add(brl);
  }
  // Barrel Clamps (mid + muzzle)
  ciwsCluster.add(makeCyl(0.13, 0.13, 0.10, 12, matSteel, 0, 0, 0.95, Math.PI * 0.5, 0, 0));
  ciwsCluster.add(makeCyl(0.13, 0.13, 0.12, 12, matSteel, 0, 0, 1.78, Math.PI * 0.5, 0, 0));
  p140RwsGunPitch.add(ciwsCluster);

  p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 2.48);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  tankCoaxFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 1.15, 8),
    new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.92 })
  );
  tankCoaxFlash.rotation.x = Math.PI * 0.5;
  tankCoaxFlash.position.set(0, 0.02, 2.85);
  tankCoaxFlash.visible = false;
  p140RwsGunPitch.add(tankCoaxFlash);

  // ==========================================================================
  // 4. 3D CUTAWAY X-RAY INTERNALS (Twin-V12 Marine Diesel + Dual Autoloader)
  // ==========================================================================
  const xrayGrp = new THREE.Group();
  xrayGrp.userData.isXrayInternal = true;
  xrayGrp.visible = false;
  // Twin-V12 Marine Diesel Engine Blocks (Side-by-side rear powerpack)
  const engBlockL = makeBox(0.95, 0.72, 2.25, matCopper, -0.78, 1.32, -2.35);
  const engBlockR = makeBox(0.95, 0.72, 2.25, matCopper,  0.78, 1.32, -2.35);
  const crankShaft = makeCyl(0.14, 0.14, 2.55, 10, matChrome, 0, 1.05, -2.35, Math.PI * 0.5, 0, 0);
  // Armored 3-Man Hull Crew Citadel
  const crewPod = makeBox(1.95, 0.85, 1.75, matSteel, 0, 1.38, 1.85);
  // Dual-140mm Linear Ram Autoloader Drum & Brass Shell Rack
  const ammoDrum = makeCyl(0.95, 0.95, 0.65, 16, matBrass, 0, 1.65, -0.25);
  xrayGrp.add(engBlockL, engBlockR, crankShaft, crewPod, ammoDrum);
  chassis.add(xrayGrp);

  let _ciwsSpinRate = 0;
  p140XrayAnim = (dt, animState = {}) => {
    const t = animState.time || 0;
    const speed = Math.abs(animState.speedKmh || 0);
    // Spin 6-barrel 30mm CIWS cluster when firing!
    if (tankCoaxFlash && tankCoaxFlash.visible) _ciwsSpinRate = 38.0;
    else _ciwsSpinRate = Math.max(0, _ciwsSpinRate - dt * 24.0);
    if (_ciwsSpinRate > 0.05) ciwsCluster.rotation.z += _ciwsSpinRate * dt;

    // Spin X-ray crankshaft & autoloader drum
    if (xrayGrp.visible) {
      crankShaft.rotation.z += dt * (4.0 + speed * 0.25);
      ammoDrum.rotation.y += dt * 0.45;
    }

    // Sway whip antennas
    const sway = Math.sin(t * 2.8) * 0.025 + Math.min(0.16, speed * 0.004);
    for (let i = 0; i < whipAntennas.length; i++) {
      whipAntennas[i].rotation.x = -sway;
      whipAntennas[i].rotation.z = (i === 0 ? 1 : -1) * Math.cos(t * 2.1 + i) * 0.02;
    }

    // Pulse APS/LWS indicator LEDs
    const pulse = Math.sin(t * 14.0) > 0;
    matApsGlow.color.setHex(animState.apsActive ? (pulse ? 0x00f5ff : 0xffffff) : 0xe63946);
    matLws.color.setHex(animState.lwsAlert ? (pulse ? 0xff2a2a : 0xffb703) : 0xffb703);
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
    beltY: 1.88, roofY: 2.42, seatZ: -1.75, yFloor: 1.15,
    cabW: 2.25, windZ: 2.25, windY: 2.05, windTilt: -0.22,
    special: "t72_periscope"
  });
}
