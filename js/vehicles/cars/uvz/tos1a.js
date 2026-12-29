// ============================================================================
// js/vehicles/cars/uvz/tos1a.js — TOS-1A "Solntsepyok" Heavy Thermobaric MLRS
//   • Built directly on the museum-grade T-72B hull (js/vehicles/cars/uvz/t72.js):
//     inherits exact 3-tone Soviet/Russian camo + cast armor bump materials,
//     Kontakt-1 ERA sloped glacis, 12 roadwheels, animated steel tracks & hull!
//   • Mounts a high-detail sculpted armored 24-tube 220mm thermobaric rocket
//     launcher pod (gradTurretPivot / gradPodPitch / gradFlashMesh) with
//     Kontakt-1 ERA side armor skirts, individual flanged launch tubes &
//     thermobaric warheads, rear blast louvers, twin hydraulic lift rams,
//     1D14 laser rangefinder optic cupola & hydraulic entrenching dozer blade!
// ============================================================================
KK.VehicleBuilder.registerCar("tos1a", function (ctx) {
  // 1. Build full blueprint-grade T-72B tracked hull, tracks, camo materials & cockpit first!
  if (KK.VehicleBuilder && KK.VehicleBuilder._carBuilders && KK.VehicleBuilder._carBuilders.t72) {
    KK.VehicleBuilder._carBuilders.t72.call(this, ctx);
  }
  const { chassis, matPaint, matMetal, matDark, matChrome } = ctx;
  const tm = ctx._t72Mats || {};
  const matCamo    = tm.matCamo    || matPaint;
  const matERA     = tm.matERA     || matCamo;
  const matArmorDk = tm.matArmorDk || matDark || new THREE.MeshStandardMaterial({ color: 0x1e2618, roughness: 0.80, metalness: 0.36 });
  const matSteel   = tm.matSteel   || matMetal || new THREE.MeshStandardMaterial({ color: 0x454c54, roughness: 0.44, metalness: 0.80 });
  const matRubber  = tm.matRubber  || new THREE.MeshStandardMaterial({ color: 0x17191b, roughness: 0.92, metalness: 0.12 });
  const matOpticGl = tm.matOpticGl || new THREE.MeshStandardMaterial({ color: 0x0b241c, emissive: 0x093829, emissiveIntensity: 0.45, roughness: 0.10, metalness: 0.88 });
  const matBore    = tm.matBoreDark || new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.96, metalness: 0.08, side: THREE.DoubleSide });
  const matWarhead = tm.matCopper  || new THREE.MeshStandardMaterial({ color: 0x8f6b32, roughness: 0.42, metalness: 0.72 });
  const matPiston  = matChrome     || new THREE.MeshStandardMaterial({ color: 0xd0d8e0, roughness: 0.18, metalness: 0.94 });

  if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
  for (const m of [matCamo, matERA, matArmorDk, matSteel, matRubber, matOpticGl, matWarhead, matPiston]) {
    if (m && chassis.userData.extraShellMats.indexOf(m) === -1) chassis.userData.extraShellMats.push(m);
  }

  // Remove the T-72 MBT turret so we mount the TOS-1A 220mm launcher cleanly on the hull ring
  if (ctx.tankTurretPivot && ctx.tankTurretPivot.parent) {
    ctx.tankTurretPivot.parent.remove(ctx.tankTurretPivot);
  }
  ctx.tankTurretPivot = null;
  ctx.plateText = "TOS-1A";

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

  // 2. Heavy Front Entrenching Dozer Blade + Hydraulic Push-Arms (camo-matched to T-72 glacis!)
  const dozerGrp = new THREE.Group();
  addBox(dozerGrp, 3.42, 0.56, 0.16, matCamo,    0, 0.58, 3.56, -0.32, 0, 0);
  addBox(dozerGrp, 3.46, 0.11, 0.20, matSteel,   0, 0.34, 3.64, -0.32, 0, 0); // Hardened cutting edge
  for (const rx of [-1.35, -0.68, 0, 0.68, 1.35]) {
    addBox(dozerGrp, 0.08, 0.52, 0.22, matArmorDk, rx, 0.58, 3.46, -0.32, 0, 0);
  }
  for (const sx of [-1.05, 1.05]) {
    addBox(dozerGrp, 0.16, 0.18, 0.72, matArmorDk, sx, 0.56, 3.16, 0.08, 0, 0);
    addCyl(dozerGrp, 0.055, 0.055, 0.55, 8, matArmorDk, sx, 0.80, 3.24, Math.PI * 0.36, 0, 0);
    addCyl(dozerGrp, 0.032, 0.032, 0.38, 8, matPiston,  sx, 0.68, 3.42, Math.PI * 0.36, 0, 0);
  }
  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(dozerGrp, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }
  chassis.add(dozerGrp);

  // 3. Rotating Armored Traverse Pedestal & Trunnion Yoke (hooks into Grad/MLRS pivot rig!)
  const gradTurretPivot = new THREE.Group();
  gradTurretPivot.position.set(0, 1.44, 0.06);
  chassis.add(gradTurretPivot);

  const pedStatic = new THREE.Group();
  // Toothed azimuth ring + armored circular base collar
  addCyl(pedStatic, 1.38, 1.46, 0.20, 22, matArmorDk, 0, 0.10, 0);
  addCyl(pedStatic, 1.28, 1.36, 0.22, 22, matCamo,    0, 0.28, 0);
  // Sloped armored pedestal housing (trapezoidal turret base)
  addBox(pedStatic, 2.24, 0.56, 2.48, matCamo,    0, 0.62, -0.05);
  addBox(pedStatic, 2.04, 0.44, 0.52, matCamo,    0, 0.56,  1.28, 0.32, 0, 0); // Front slope
  addBox(pedStatic, 2.04, 0.44, 0.52, matCamo,    0, 0.56, -1.36, -0.28, 0, 0); // Rear slope
  // Left & Right Armored Trunnion Cheeks + Heavy Elevation Pin Hubs
  for (const sx of [-1.24, 1.24]) {
    addBox(pedStatic, 0.26, 0.88, 1.18, matCamo,    sx, 0.88, -0.32);
    addBox(pedStatic, 0.30, 0.22, 1.24, matArmorDk, sx, 0.50, -0.32);
    addCyl(pedStatic, 0.16, 0.16, 0.34, 12, matSteel, sx, 1.16, -0.32, 0, 0, Math.PI * 0.5);
    // Twin heavy hydraulic elevation cylinders mounted to pedestal flanks
    addCyl(pedStatic, 0.095, 0.105, 0.92, 10, matArmorDk, sx * 0.82, 0.86, 0.58, -0.28, 0, 0);
    addCyl(pedStatic, 0.058, 0.058, 0.64, 10, matPiston,  sx * 0.82, 1.32, 0.72, -0.28, 0, 0);
  }
  // 1D14 Laser Rangefinder / TKN-3A Ballistic Sight Cupola on front-left pedestal cheek
  addBox(pedStatic, 0.46, 0.42, 0.56, matCamo,    -0.92, 1.02, 0.96);
  addBox(pedStatic, 0.34, 0.24, 0.10, matArmorDk, -0.92, 1.04, 1.24);
  addBox(pedStatic, 0.14, 0.14, 0.05, matOpticGl, -0.98, 1.04, 1.28);
  addBox(pedStatic, 0.10, 0.10, 0.05, matOpticGl, -0.82, 1.04, 1.28);
  // Electrical fire-control junction box + rear antenna mount
  addBox(pedStatic, 0.42, 0.32, 0.44, matArmorDk, 0.90, 0.94, 0.92);
  addCyl(pedStatic, 0.045, 0.055, 0.14, 8, matRubber,  1.06, 0.96, -1.26);
  addCyl(pedStatic, 0.014, 0.024, 2.25, 6, matArmorDk, 1.06, 2.12, -1.26);

  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(pedStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }
  gradTurretPivot.add(pedStatic);

  // 4. Elevating Armored 24-Tube 220mm Thermobaric Rocket Pod (3 rows × 8 columns!)
  const gradPodPitch = new THREE.Group();
  gradPodPitch.position.set(0, 1.16, -0.32);
  gradTurretPivot.add(gradPodPitch);

  const podStatic = new THREE.Group();

  // Sculpted armored trapezoidal launcher box with chamfered upper roof plates & heavy frame ribs
  addBox(podStatic, 2.66, 1.36, 4.18, matCamo,    0, 0.66, 0.38);
  addBox(podStatic, 2.36, 0.24, 4.12, matCamo,    0, 1.44, 0.38); // Raised roof crown
  // Sloped upper side chamfers
  for (const sx of [-1, 1]) {
    addBox(podStatic, 0.26, 0.30, 4.16, matCamo, sx * 1.26, 1.36, 0.38, 0, 0, sx * 0.62);
    // Heavy armored side blast-shields + Kontakt-1 ERA brick belt (7×2 array per side!)
    addBox(podStatic, 0.12, 1.38, 4.30, matArmorDk, sx * 1.40, 0.66, 0.38);
    for (let e = 0; e < 7; e++) {
      const ez = 2.02 - e * 0.56;
      addBox(podStatic, 0.10, 0.30, 0.48, matERA, sx * 1.49, 0.90, ez);
      addBox(podStatic, 0.10, 0.30, 0.48, matERA, sx * 1.49, 0.46, ez);
    }
    // Lifting lugs + side stiffening ribs
    for (const lz of [-1.25, 0.38, 1.98]) {
      addBox(podStatic, 0.14, 0.16, 0.16, matSteel, sx * 1.22, 1.54, lz);
    }
  }
  // Transverse reinforced steel roof ribs across the armored launcher box
  for (const rz of [-1.42, -0.52, 0.38, 1.28, 2.18]) {
    addBox(podStatic, 2.52, 0.09, 0.14, matArmorDk, 0, 1.58, rz);
  }
  // Front armored muzzle frame bezel & rear exhaust blast-deflector shroud
  addBox(podStatic, 2.78, 0.12, 0.26, matArmorDk, 0,  1.36, 2.48); // Front top lip
  addBox(podStatic, 2.78, 0.12, 0.26, matArmorDk, 0, -0.04, 2.48); // Front bottom lip
  addBox(podStatic, 2.76, 0.14, 0.36, matArmorDk, 0,  1.38, -1.76, 0.22, 0, 0); // Rear blast hood
  addBox(podStatic, 2.76, 0.14, 0.36, matArmorDk, 0, -0.06, -1.76, -0.22, 0, 0);

  // 24× Individual Flanged 220mm Launch Tubes (3 rows × 8 cols) — Front Muzzles, Warheads & Rear Nozzles!
  const frontTubeGeo = new THREE.CylinderGeometry(0.122, 0.126, 0.46, 10);
  frontTubeGeo.rotateX(Math.PI * 0.5);
  const collarGeo = new THREE.CylinderGeometry(0.136, 0.136, 0.08, 10);
  collarGeo.rotateX(Math.PI * 0.5);
  const boreGeo = new THREE.CylinderGeometry(0.104, 0.104, 0.14, 8);
  boreGeo.rotateX(Math.PI * 0.5);
  const warheadGeo = new THREE.ConeGeometry(0.094, 0.28, 8);
  warheadGeo.rotateX(Math.PI * 0.5);
  const rearTubeGeo = new THREE.CylinderGeometry(0.116, 0.122, 0.32, 8);
  rearTubeGeo.rotateX(Math.PI * 0.5);

  for (let row = 0; row < 3; row++) {
    const ty = 0.22 + row * 0.42;
    for (let col = 0; col < 8; col++) {
      const tx = -1.085 + col * 0.31;
      // Front launch tube + flanged steel muzzle collar + dark recessed bore + copper thermobaric warhead nose
      const mzl = new THREE.Mesh(frontTubeGeo, matArmorDk);
      mzl.position.set(tx, ty, 2.52);
      podStatic.add(mzl);

      const colr = new THREE.Mesh(collarGeo, matSteel);
      colr.position.set(tx, ty, 2.70);
      podStatic.add(colr);

      const br = new THREE.Mesh(boreGeo, matBore);
      br.position.set(tx, ty, 2.69);
      podStatic.add(br);

      const wh = new THREE.Mesh(warheadGeo, matWarhead);
      wh.position.set(tx, ty, 2.58);
      podStatic.add(wh);

      // Rear breech exhaust nozzle tube
      const rTube = new THREE.Mesh(rearTubeGeo, matArmorDk);
      rTube.position.set(tx, ty, -1.76);
      podStatic.add(rTube);
    }
  }

  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(podStatic, null, { castShadow: true, receiveShadow: true, noVcCollapse: true });
  }
  gradPodPitch.add(podStatic);

  const gradFlashMesh = new THREE.Mesh(
    new THREE.ConeGeometry(1.42, 4.0, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.90, depthWrite: false })
  );
  gradFlashMesh.rotation.x = Math.PI * 0.5;
  gradFlashMesh.position.set(0, 0.66, 4.55);
  gradFlashMesh.visible = false;
  gradPodPitch.add(gradFlashMesh);

  Object.assign(ctx, {
    gradTurretPivot,
    gradPodPitch,
    gradFlashMesh
  });
});
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
  KK.CockpitBuilder.registerConfig("tos1a", { arch: "military", style: "military_apc", rhd: false, beltY: 1.54, roofY: 1.98, seatZ: 1.95, yFloor: 0.96, cabW: 1.76, windZ: 2.48, windY: 1.70, windTilt: -0.25, special: "t72_periscope" });
}
