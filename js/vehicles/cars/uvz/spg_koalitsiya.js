// ============================================================================
// js/vehicles/cars/uvz/spg_koalitsiya.js — 2S35 "Koalitsiya-SV" 152mm Tracked SPG
//   • Built directly on the museum-grade T-72B hull (js/vehicles/cars/uvz/t72.js):
//     inherits exact 3-tone Soviet/Russian camo + cast armor bump materials,
//     Kontakt-1 ERA sloped glacis, 12 roadwheels, animated steel tracks & hull!
//   • Mounts a high-detail sculpted 2S35 unmanned 152mm L/52 artillery turret
//     with chamfered armor plates, side ERA bricks, blowout bustle magazine,
//     twin Doppler muzzle-velocity radars, 2x4 Tucha smoke launchers, independent
//     12.7mm Kord RWS, panoramic CITV optic, 152mm 2A88 L/52 thermal-shrouded
//     howitzer with double-baffle slotted muzzle brake & rear hydraulic spades!
// ============================================================================
KK.VehicleBuilder.registerCar("spg_koalitsiya", function (ctx) {
  // 1. Build full blueprint-grade T-72B tracked hull, tracks, camo materials & cockpit first!
  if (KK.VehicleBuilder && KK.VehicleBuilder._carBuilders && KK.VehicleBuilder._carBuilders.t72) {
    KK.VehicleBuilder._carBuilders.t72.call(this, ctx);
  }
  const { chassis, matPaint, matTrim, matMetal, matDark, matChrome } = ctx;
  const tm = ctx._t72Mats || {};
  const matCamo    = tm.matCamo    || matPaint;
  const matERA     = tm.matERA     || matCamo;
  const matArmorDk = tm.matArmorDk || matDark || new THREE.MeshStandardMaterial({ color: 0x1e2618, roughness: 0.80, metalness: 0.36 });
  const matSteel   = tm.matSteel   || matMetal || new THREE.MeshStandardMaterial({ color: 0x454c54, roughness: 0.44, metalness: 0.80 });
  const matRubber  = tm.matRubber  || new THREE.MeshStandardMaterial({ color: 0x17191b, roughness: 0.92, metalness: 0.12 });
  const matOpticGl = tm.matOpticGl || new THREE.MeshStandardMaterial({ color: 0x0b241c, emissive: 0x093829, emissiveIntensity: 0.45, roughness: 0.10, metalness: 0.88 });
  const matBore    = tm.matBoreDark || new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.96, metalness: 0.08, side: THREE.DoubleSide });
  const matRadar   = new THREE.MeshStandardMaterial({ color: 0x29332a, roughness: 0.52, metalness: 0.35 });
  const matPiston  = matChrome || new THREE.MeshStandardMaterial({ color: 0xd0d8e0, roughness: 0.18, metalness: 0.94 });

  if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
  for (const m of [matCamo, matERA, matArmorDk, matSteel, matRubber, matOpticGl, matRadar, matPiston]) {
    if (m && chassis.userData.extraShellMats.indexOf(m) === -1) chassis.userData.extraShellMats.push(m);
  }

  // Remove the T-72 MBT turret so we mount the 2S35 152mm SPG turret cleanly on the hull ring
  if (ctx.tankTurretPivot && ctx.tankTurretPivot.parent) {
    ctx.tankTurretPivot.parent.remove(ctx.tankTurretPivot);
  }
  ctx.plateText = "2S35-SV";

  const addBox = (parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  };
  const addCyl = (parent, rt, rb, h, seg, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  };

  // 2. Twin Rear Hydraulic Stabilizer Spades (camo-matched arms, chrome rams & toothed anchor blades!)
  const spgSpades = [];
  for (const sx of [-1.20, 1.20]) {
    const piv = new THREE.Group();
    piv.position.set(sx, 0.94, -3.44);
    // Heavy hull hinge clevis + mounting gussets
    addBox(piv, 0.44, 0.46, 0.44, matCamo, 0, 0, 0);
    addCyl(piv, 0.08, 0.08, 0.52, 8, matSteel, 0, 0, 0, 0, 0, Math.PI * 0.5);
    // Twin boxed steel stabilizer booms
    for (const bx of [-0.14, 0.14]) {
      addBox(piv, 0.12, 0.24, 1.24, matCamo, bx, -0.02, -0.60);
    }
    addBox(piv, 0.42, 0.14, 0.32, matArmorDk, 0, 0.02, -0.58);
    // Hydraulic deployment cylinder + chrome rod
    addCyl(piv, 0.075, 0.075, 0.62, 8, matArmorDk, 0, 0.34, -0.26, Math.PI * 0.34, 0, 0);
    addCyl(piv, 0.042, 0.042, 0.58, 8, matPiston,  0, 0.16, -0.60, Math.PI * 0.34, 0, 0);
    // Heavy reinforced spade blade with ground-biting teeth
    addBox(piv, 0.92, 0.70, 0.14, matCamo,    0, -0.22, -1.20);
    addBox(piv, 0.96, 0.12, 0.22, matArmorDk, 0, -0.56, -1.22);
    for (let t = -2; t <= 2; t++) {
      addBox(piv, 0.10, 0.16, 0.16, matSteel, t * 0.19, -0.64, -1.24, 0.25, 0, 0);
    }
    for (const rx of [-0.30, 0.0, 0.30]) {
      addBox(piv, 0.06, 0.58, 0.20, matArmorDk, rx, -0.22, -1.12);
    }
    piv.rotation.x = -0.65; // Stowed up while driving; drops to +0.55 when spades deployed!
    chassis.add(piv);
    spgSpades.push(piv);
  }

  // 3. Sculpted High-Detail Unmanned 2S35 "Koalitsiya-SV" 152mm L/52 Artillery Turret
  const tankTurretPivot = new THREE.Group();
  tankTurretPivot.position.set(0, 1.44, -0.42);
  chassis.add(tankTurretPivot);

  const turStatic = new THREE.Group();

  // Armored turret race ring + splash guard collar
  addCyl(turStatic, 1.44, 1.50, 0.18, 22, matArmorDk, 0, 0.09, 0.10);
  addCyl(turStatic, 1.38, 1.42, 0.12, 22, matCamo,    0, 0.20, 0.10);

  // Sculpted extruded 2S35 side-profile turret hull (authentic sloped front + tall bustle + angled rear)
  const turShape = new THREE.Shape();
  turShape.moveTo(-3.45, 0.36); // Rear bustle bottom
  turShape.lineTo( 1.95, 0.18); // Under-chin front
  turShape.lineTo( 2.48, 0.62); // Sloped lower glacis nose
  turShape.lineTo( 1.88, 1.38); // Sloped upper front glacis
  turShape.lineTo( 0.60, 1.54); // Forward roof crown
  turShape.lineTo(-2.78, 1.54); // Main autoloader roof
  turShape.lineTo(-3.62, 1.34); // Bustle rear bevel
  turShape.lineTo(-3.68, 0.68); // Bustle backplate
  turShape.closePath();

  const turExtrude = new THREE.ExtrudeGeometry(turShape, {
    depth: 2.66,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 2
  });
  // ExtrudeGeometry extrudes along +Z from XY plane; rotate so X=width, Y=height, Z=length
  turExtrude.rotateY(-Math.PI * 0.5);
  turExtrude.translate(1.33, 0, 0);
  turExtrude.computeVertexNormals();
  const turCoreMesh = new THREE.Mesh(turExtrude, matCamo);
  turStatic.add(turCoreMesh);

  // Sloped armored cheek sponsons & chamfered flank skirts (adds authentic faceted 2S35 silhouette)
  for (const sx of [-1, 1]) {
    // Angled frontal cheek armor plates flanking the mantlet slot
    addBox(turStatic, 0.62, 0.92, 1.18, matCamo, sx * 1.06, 0.86, 1.96, 0.22, sx * -0.26, 0);
    // Side armored sponsons + stowage bins
    addBox(turStatic, 0.28, 0.72, 3.65, matCamo, sx * 1.52, 0.88, -0.78, 0, 0, sx * -0.14);
    addBox(turStatic, 0.22, 0.52, 1.48, matArmorDk, sx * 1.62, 0.78, -2.35);
    // Latch straps on side stowage bins
    for (let l = 0; l < 3; l++) {
      addBox(turStatic, 0.04, 0.44, 0.08, matSteel, sx * 1.74, 0.78, -1.85 - l * 0.50);
    }
    // Kontakt-1 / Relikt ERA armor brick belt along forward turret flanks (5×2 array per side!)
    for (let e = 0; e < 5; e++) {
      const ez = 1.18 - e * 0.42;
      addBox(turStatic, 0.12, 0.26, 0.36, matERA, sx * 1.65, 1.04, ez, 0, 0, sx * -0.14);
      addBox(turStatic, 0.12, 0.26, 0.36, matERA, sx * 1.69, 0.74, ez, 0, 0, sx * -0.14);
    }
    // Heavy grab handles along turret roof edges
    for (const gz of [0.85, -0.55, -2.05]) {
      addBox(turStatic, 0.04, 0.10, 0.38, matSteel, sx * 1.32, 1.60, gz);
    }
    // 4× 81mm "Tucha" smoke grenade dischargers in armored cheek cluster
    const smkBase = addBox(turStatic, 0.24, 0.20, 0.62, matArmorDk, sx * 1.58, 1.16, 1.52, 0, sx * 0.18, 0);
    for (let s = 0; s < 4; s++) {
      addCyl(turStatic, 0.048, 0.052, 0.34, 8, matArmorDk,
        sx * (1.68 + (s % 2) * 0.05), 1.24 + Math.floor(s / 2) * 0.08, 1.66 - s * 0.14,
        Math.PI * 0.30, sx * 0.22, 0);
    }
    // Twin Doppler Muzzle-Velocity Ballistic Radar Pods (iconic 2S35 feature!)
    addBox(turStatic, 0.44, 0.52, 0.46, matCamo,    sx * 1.02, 1.48, 1.76, -0.10, sx * -0.08, 0);
    addBox(turStatic, 0.38, 0.44, 0.08, matArmorDk, sx * 1.02, 1.48, 1.98, -0.10, sx * -0.08, 0);
    addBox(turStatic, 0.32, 0.38, 0.05, matRadar,   sx * 1.02, 1.48, 2.02, -0.10, sx * -0.08, 0);
    // Protective horizontal ribs over radar dielectric face
    for (let r = -1; r <= 1; r++) {
      addBox(turStatic, 0.34, 0.025, 0.04, matSteel, sx * 1.02, 1.48 + r * 0.12, 2.05, -0.10, sx * -0.08, 0);
    }
  }

  // Roof details: blowout panels over bustle magazine, maintenance hatches, cooling louvers, ammo resupply hatch
  for (const bx of [-0.66, 0.66]) {
    addBox(turStatic, 1.12, 0.08, 1.65, matArmorDk, bx, 1.58, -2.18);
    addBox(turStatic, 1.00, 0.05, 1.52, matCamo,    bx, 1.62, -2.18);
    // Recessed bolt strip / panel seam
    addBox(turStatic, 0.06, 0.06, 1.52, matSteel,   bx, 1.63, -2.18);
  }
  // Rear automated ammo resupply conveyor hatch + armored doors
  addBox(turStatic, 1.56, 0.72, 0.14, matArmorDk, 0, 0.96, -3.72);
  addBox(turStatic, 1.38, 0.58, 0.08, matCamo,    0, 0.96, -3.76);
  addBox(turStatic, 0.06, 0.58, 0.10, matSteel,   0, 0.96, -3.78);
  // Roof HVAC / autoloader hydraulic cooling grille
  addBox(turStatic, 0.95, 0.12, 0.72, matArmorDk, 0, 1.58, -0.62);
  for (let l = -2; l <= 2; l++) {
    addBox(turStatic, 0.84, 0.04, 0.06, matSteel, 0, 1.65, -0.62 + l * 0.12);
  }
  // Left-side Commander Panoramic CITV Sight Mast + armored hood + green multi-coated optics
  addCyl(turStatic, 0.24, 0.28, 0.22, 12, matCamo,    -0.86, 1.64, 0.55);
  addBox(turStatic, 0.36, 0.32, 0.38, matCamo,        -0.86, 1.88, 0.55);
  addBox(turStatic, 0.26, 0.18, 0.08, matArmorDk,     -0.86, 1.90, 0.73);
  addBox(turStatic, 0.20, 0.13, 0.04, matOpticGl,     -0.86, 1.90, 0.77);
  addBox(turStatic, 0.42, 0.05, 0.44, matArmorDk,     -0.86, 2.06, 0.56);

  // Meteorological wind sensor mast + twin spring-mounted whip antennas
  addCyl(turStatic, 0.035, 0.045, 0.78, 8, matSteel, -1.16, 1.94, -1.25);
  addCyl(turStatic, 0.09, 0.09, 0.06, 8, matArmorDk, -1.16, 2.34, -1.25);
  for (const ax of [-1.28, 1.28]) {
    addCyl(turStatic, 0.055, 0.065, 0.16, 8, matRubber, ax, 1.62, -2.95);
    addCyl(turStatic, 0.014, 0.026, 2.45, 6, matArmorDk, ax, 2.86, -2.95);
  }

  // Independent 12.7mm Kord Remote Weapon Station (RWS) on right roof deck
  const p140RwsPivot = new THREE.Group();
  p140RwsPivot.position.set(0.84, 1.56, 0.42);
  tankTurretPivot.add(p140RwsPivot);
  addCyl(p140RwsPivot, 0.22, 0.26, 0.16, 10, matArmorDk, 0, 0.08, 0);
  addBox(p140RwsPivot, 0.36, 0.32, 0.42, matCamo, 0, 0.28, -0.02);
  const p140RwsGunPitch = new THREE.Group();
  p140RwsGunPitch.position.set(0, 0.36, 0.08);
  p140RwsPivot.add(p140RwsGunPitch);
  addBox(p140RwsGunPitch, 0.22, 0.24, 0.62, matArmorDk, 0, 0, 0.10);
  addBox(p140RwsGunPitch, 0.16, 0.22, 0.28, matCamo,    0.20, -0.02, 0.02); // 12.7mm ammo box
  addBox(p140RwsGunPitch, 0.16, 0.18, 0.24, matCamo,   -0.20,  0.04, 0.12); // Thermal optic pod
  addBox(p140RwsGunPitch, 0.10, 0.10, 0.04, matOpticGl,-0.20,  0.04, 0.25);
  addCyl(p140RwsGunPitch, 0.024, 0.032, 1.12, 8, matArmorDk, 0, 0.02, 0.88, Math.PI * 0.5, 0, 0);
  addCyl(p140RwsGunPitch, 0.038, 0.032, 0.14, 8, matSteel,   0, 0.02, 1.46, Math.PI * 0.5, 0, 0);
  const p140RwsMuzzleTip = new THREE.Object3D();
  p140RwsMuzzleTip.position.set(0, 0.02, 1.54);
  p140RwsGunPitch.add(p140RwsMuzzleTip);

  const roofMgFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.85, 7),
    new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  roofMgFlash.rotation.x = Math.PI * 0.5;
  roofMgFlash.position.set(0, 0.02, 1.88);
  roofMgFlash.visible = false;
  p140RwsGunPitch.add(roofMgFlash);

  // Merge static turret hull meshes for draw-call efficiency (keeps material groups intact!)
  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(turStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }
  tankTurretPivot.add(turStatic);

  // 4. Elevating 152mm 2A88 L/52 Howitzer Barrel + Recoil Cradle + Double-Baffle Muzzle Brake
  const tankGunPitch = new THREE.Group();
  tankGunPitch.position.set(0, 0.94, 2.08);
  tankTurretPivot.add(tankGunPitch);

  // Non-recoiling armored mantlet housing & rubber weather bellows
  const mantStatic = new THREE.Group();
  addBox(mantStatic, 1.12, 0.78, 0.96, matCamo,    0, 0.02, 0.05);
  addBox(mantStatic, 0.96, 0.64, 0.22, matRubber,  0, 0.02, 0.54);
  // Under-barrel armored recoil cradle shroud
  addBox(mantStatic, 0.56, 0.42, 2.05, matCamo,    0, -0.22, 1.25);
  for (const rx of [-0.20, 0.20]) {
    addCyl(mantStatic, 0.105, 0.105, 2.15, 10, matArmorDk, rx, -0.24, 1.32, Math.PI * 0.5, 0, 0);
    addCyl(mantStatic, 0.065, 0.065, 0.35, 8,  matPiston,  rx, -0.24, 2.48, Math.PI * 0.5, 0, 0);
  }
  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(mantStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }
  tankGunPitch.add(mantStatic);

  const tankBarrelSlide = new THREE.Group();
  tankGunPitch.add(tankBarrelSlide);

  const bblStatic = new THREE.Group();
  // Stepped 152mm L/52 barrel: heavy breech sleeve -> thermal shroud -> bore evacuator -> tapered chase
  addCyl(bblStatic, 0.185, 0.205, 1.85, 14, matCamo,    0, 0, 1.35, Math.PI * 0.5, 0, 0);
  addCyl(bblStatic, 0.148, 0.172, 2.65, 14, matCamo,    0, 0, 3.55, Math.PI * 0.5, 0, 0);
  // Clamping rings on thermal sleeve
  for (const cz of [2.35, 3.15, 4.75, 5.95, 7.15]) {
    addCyl(bblStatic, 0.165, 0.165, 0.08, 12, matArmorDk, 0, 0, cz, Math.PI * 0.5, 0, 0);
  }
  // Eccentric fluted 152mm bore evacuator (fume extractor)
  addCyl(bblStatic, 0.235, 0.235, 1.28, 14, matCamo,    0, 0.02, 3.88, Math.PI * 0.5, 0, 0);
  addCyl(bblStatic, 0.245, 0.245, 0.09, 14, matArmorDk, 0, 0.02, 3.26, Math.PI * 0.5, 0, 0);
  addCyl(bblStatic, 0.245, 0.245, 0.09, 14, matArmorDk, 0, 0.02, 4.50, Math.PI * 0.5, 0, 0);
  // Forward tapered barrel tube (dark gunmetal steel)
  addCyl(bblStatic, 0.118, 0.145, 3.25, 14, matArmorDk, 0, 0, 6.42, Math.PI * 0.5, 0, 0);
  // Muzzle Reference Sensor (MRS) collimator post at muzzle tip
  addBox(bblStatic, 0.05, 0.18, 0.08, matSteel, 0, 0.18, 7.82);
  // Authentic Double-Baffle Slotted 152mm Artillery Muzzle Brake + hollow dark bore
  addCyl(bblStatic, 0.155, 0.145, 0.24, 12, matSteel,   0, 0, 8.06, Math.PI * 0.5, 0, 0);
  addBox(bblStatic, 0.62, 0.34, 0.14, matArmorDk, 0, 0, 8.22); // Rear baffle plate
  addBox(bblStatic, 0.62, 0.34, 0.14, matArmorDk, 0, 0, 8.54); // Mid baffle plate
  addBox(bblStatic, 0.58, 0.32, 0.14, matArmorDk, 0, 0, 8.86); // Front baffle plate
  addBox(bblStatic, 0.24, 0.36, 0.78, matSteel,   0, 0, 8.54); // Top/bottom spine bridges
  addCyl(bblStatic, 0.088, 0.088, 0.20, 10, matBore,    0, 0, 8.92, Math.PI * 0.5, 0, 0);

  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(bblStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }
  tankBarrelSlide.add(bblStatic);

  const tankMainFlash = new THREE.Mesh(
    new THREE.ConeGeometry(1.05, 3.8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.9, depthWrite: false })
  );
  tankMainFlash.rotation.x = Math.PI * 0.5;
  tankMainFlash.position.z = 10.7;
  tankMainFlash.visible = false;
  tankBarrelSlide.add(tankMainFlash);

  Object.assign(ctx, {
    tankTurretPivot,
    tankGunPitch,
    tankBarrelSlide,
    tankMainFlash,
    p140RwsPivot,
    p140RwsGunPitch,
    p140RwsMuzzleTip,
    roofMgFlash,
    spgSpades
  });
});
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("spg_koalitsiya", { arch: "military", style: "military_apc", rhd: false, beltY: 1.54, roofY: 1.98, seatZ: 1.95, yFloor: 0.96, cabW: 1.76, windZ: 2.48, windY: 1.70, windTilt: -0.25, special: "t72_periscope" });
}
