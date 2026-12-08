// ============================================================================
// js/vehicles/planes/ka52_dev.js — KAMOV Ka-52M "ALLIGATOR" (DEV GUNSHIP)
// Silver Directive Dev-Exclusive Coaxial Attack & Recon Helicopter:
//  • TRUE CONTRA-ROTATING COAXIAL TWIN 3-BLADE MAIN ROTORS (CW Lower + CCW
//    Upper on stepped coaxial mast with dual swashplates — ZERO tail rotor!)
//  • Wide side-by-side armored double-seat cockpit with angular flat-pane
//    armored glasshouse & K-37-800 ejection rails
//  • Chin GOES-451 EO/FLIR ball + Arbalet-52 AESA radar nose cone +
//    Vitebsk L370 DIRCM jammer balls
//  • Starboard 30mm Shipunov 2A42 autocannon (fires from exact gunMuzzles!)
//  • 6-hardpoint stub wings with 12x 9K121 Vikhr-M ATGMs + 2x B-8V20 pods
//  • Classic Kamov swept vertical tail fin + horizontal stabilizer with
//    twin endplates, retractable tricycle gear (-1.95m), full X-Ray cutaway
//    & crimson/gold dev glass cockpit!
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.ka52_dev = function buildKa52DevMesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  const matStealth = new THREE.MeshStandardMaterial({ color: 0x151a22, roughness: 0.34, metalness: 0.46 });
  const matSlate   = new THREE.MeshStandardMaterial({ color: 0x262e3a, roughness: 0.40, metalness: 0.50 });
  const matCrim    = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.30, roughness: 0.30, metalness: 0.40 });
  const matGold    = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.80 });
  const matDark    = new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: 0.54, metalness: 0.66 });
  const matTi      = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.34, metalness: 0.84 });
  const matChrome  = new THREE.MeshStandardMaterial({ color: 0xdbe6f2, roughness: 0.16, metalness: 0.92 });
  const matBlade   = new THREE.MeshStandardMaterial({ color: 0x1c2128, roughness: 0.42, metalness: 0.48 });
  const matTire    = new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.94 });
  const matGlass   = new THREE.MeshStandardMaterial({
    color: 0xe85a14, emissive: 0x7c2204, emissiveIntensity: 0.55,
    roughness: 0.06, metalness: 0.82, transparent: true, opacity: 0.54, side: THREE.DoubleSide
  });
  const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  navLightsGroup.visible = false;
  exteriorGroup.add(gearGroup);
  root.add(navLightsGroup);

  const gearLegs = [];
  const pilotBodyMeshes = [];
  const fY = 0.18;

  // 1. SLEEK WIDE-CHEEKED CHINED KA-52M "ALLIGATOR" FUSELAGE (Side-by-side armored cockpit + Arbalet-52 nose!)
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 7.65, fY - 0.32, 0.12, 0.14, 0.12, 0.36],
    [ 6.55, fY - 0.26, 0.72, 0.46, 0.44, 0.38],
    [ 5.15, fY - 0.10, 1.12, 0.76, 0.68, 0.36],
    [ 3.55, fY + 0.06, 1.24, 1.04, 0.86, 0.32],
    [ 0.85, fY + 0.08, 1.18, 1.08, 0.88, 0.30],
    [-2.45, fY + 0.12, 0.96, 0.92, 0.72, 0.24],
    [-4.65, fY + 0.24, 0.62, 0.60, 0.44, 0.18]
  ], 22, matStealth, { zF: 5.55, zR: 2.05, yFloor: fY - 0.24, halfW: 1.08 }));

  // Sculpted Side-by-Side Angular Flat-Pane Armored Glasshouse + Crimson Dev Accent Stripes!
  exteriorGroup.add(pm._makeSculptedCanopy(5.65, 2.05, fY + 0.24, 1.12, 0.88, matGlass, matStealth, 3));
  for (const mx of [-0.54, 0, 0.54]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.04, 6), matStealth);
    post.position.set(mx, fY + 0.62, 4.98 - Math.abs(mx) * 0.24);
    post.rotation.x = -0.62;
    exteriorGroup.add(post);
  }
  for (const sx of [-1, 1]) {
    const cStr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 6.2), matCrim);
    cStr.position.set(sx * 1.19, fY - 0.20, 0.95); exteriorGroup.add(cStr);
    const gStr = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 5.8), matGold);
    gStr.position.set(sx * 1.195, fY - 0.06, 0.95); exteriorGroup.add(gStr);
  }

  // Chin GOES-451 EO/FLIR Targeting Ball + Arbalet-52 Radar Radome + Vitebsk L370 DIRCM Balls!
  const goesBall = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), matDark);
  goesBall.position.set(0, fY - 0.76, 5.95); exteriorGroup.add(goesBall);
  const goesLens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.10, 12), matGold);
  goesLens.rotation.x = Math.PI * 0.5; goesLens.position.set(0, fY - 0.76, 6.26); exteriorGroup.add(goesLens);
  const dircmBelly = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matChrome);
  dircmBelly.position.set(0, fY - 0.82, -1.85); exteriorGroup.add(dircmBelly);

  // DEDICATED STEALTH-FACETED UNDER-NOSE ARMORED CHIN TURRET (30mm Shipunov 2A42 Autocannon!)
  const gunX = 0, gunY = fY - 0.88, gunZ = 3.65;
  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.16, 12), matDark);
  turretBase.position.set(gunX, gunY + 0.28, gunZ); exteriorGroup.add(turretBase);
  const turretRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 6, 16), matCrim);
  turretRing.rotation.x = Math.PI * 0.5; turretRing.position.set(gunX, gunY + 0.20, gunZ); exteriorGroup.add(turretRing);

  const gunTurretYaw = new THREE.Group();
  gunTurretYaw.position.set(gunX, gunY, gunZ);
  const yokeCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.36, 0.22, 10), matSlate);
  yokeCrown.position.set(0, 0.12, 0); gunTurretYaw.add(yokeCrown);
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.58), matDark);
    cheek.position.set(sx * 0.28, -0.04, 0.04); gunTurretYaw.add(cheek);
    const trun = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 10), matCrim);
    trun.rotation.z = Math.PI * 0.5; trun.position.set(sx * 0.35, -0.10, 0.06); gunTurretYaw.add(trun);
  }
  const gunTurretPitch = new THREE.Group();
  gunTurretPitch.position.set(0, -0.10, 0.06);
  const gunMount = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.30, 0.96), matDark);
  gunMount.position.set(0, 0, 0.18); gunTurretPitch.add(gunMount);
  const gunJacket = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.102, 0.72, 10), matSlate);
  gunJacket.rotation.x = Math.PI * 0.5; gunJacket.position.set(0, 0, 0.96); gunTurretPitch.add(gunJacket);
  const gunBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.056, 1.95, 10), matTi);
  gunBrl.rotation.x = Math.PI * 0.5; gunBrl.position.set(0, 0, 1.98); gunTurretPitch.add(gunBrl);
  const gunBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.060, 0.28, 8), matCrim);
  gunBrake.rotation.x = Math.PI * 0.5; gunBrake.position.set(0, 0, 3.02); gunTurretPitch.add(gunBrake);
  const ka52MuzzleNode = new THREE.Object3D();
  ka52MuzzleNode.position.set(0, 0, 3.18);
  gunTurretPitch.add(ka52MuzzleNode);
  gunTurretYaw.add(gunTurretPitch);
  exteriorGroup.add(gunTurretYaw);
  const gunTurrets = [{
    yawPivot: gunTurretYaw, pitchPivot: gunTurretPitch,
    muzzles: [ka52MuzzleNode], maxAz: 1.05, minEl: -0.82, maxEl: 0.30
  }];

  // Twin Dorsal Klimov VK-2500 Turboshaft Nacelles + Side-Facing IR Exhaust Baffles
  for (const sx of [-0.88, 0.88]) {
    const nac = pm._makeLoftedFuselage([
      [ 2.35, fY + 0.92, 0.30, 0.30, 0.28, 0.18],
      [ 0.65, fY + 0.96, 0.40, 0.38, 0.34, 0.18],
      [-1.85, fY + 0.92, 0.34, 0.32, 0.28, 0.15]
    ], 14, matSlate);
    nac.position.x = sx; exteriorGroup.add(nac);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.036, 6, 14), matChrome);
    lip.position.set(sx, fY + 0.92, 2.34); exteriorGroup.add(lip);
    const exh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.95), matDark);
    exh.position.set(sx * 1.48, fY + 0.92, -0.85); exh.userData.thermalHot = true; exteriorGroup.add(exh);
  }

  // 2. 6-HARDPOINT EXTRUDED STUB WEAPON WINGS (Anchored at x=0 -> ZERO gap!) + 12x 9K121 VIKHR-M ATGMs + 2x B-8V20 PODS!
  const wingMeshesL = [], wingMeshesR = [];
  for (const sx of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wPivot = new THREE.Group();
    wPivot.position.set(0, fY + 0.32, 0.25);
    wPivot.rotation.z = -sx * 0.10;
    const wing = pm._makeExtrudedWing(1.75, 1.05, 3.65, 0.45, 0.18, matStealth);
    wing.scale.x = sx;
    wPivot.add(wing);
    wGrp.add(wPivot);

    // Inboard B-8V20 80mm Rocket Pod
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, 1.15), matDark);
    p1.position.set(sx * 1.85, fY + 0.02, 0.25); wGrp.add(p1);
    const rPod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.75, 14), matSlate);
    rPod.rotation.x = Math.PI * 0.5; rPod.position.set(sx * 1.85, fY - 0.26, 0.32); wGrp.add(rPod);
    const rCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 12), matCrim);
    rCone.rotation.x = Math.PI * 0.5; rCone.position.set(sx * 1.85, fY - 0.26, 1.38); wGrp.add(rCone);

    // Mid-Wing 6-Tube 9K121 Vikhr-M ATGM Rack (12 total!)
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, 1.25), matDark);
    p2.position.set(sx * 2.88, fY - 0.06, 0.12); wGrp.add(p2);
    for (let vi = 0; vi < 6; vi++) {
      const col = (vi % 3) - 1;
      const row = Math.floor(vi / 3);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 1.92, 8), matDark);
      tube.rotation.x = Math.PI * 0.5;
      tube.position.set(sx * 2.88 + col * 0.16, fY - 0.28 - row * 0.16, 0.18);
      wGrp.add(tube);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.22, 8), matGold);
      tip.rotation.x = Math.PI * 0.5;
      tip.position.set(sx * 2.88 + col * 0.16, fY - 0.28 - row * 0.16, 1.24);
      wGrp.add(tip);
    }

    // Wingtip Vitebsk L370 DIRCM / Flare Pod
    const tipPod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.35, 10), matCrim);
    tipPod.rotation.x = Math.PI * 0.5; tipPod.position.set(sx * 3.68, fY - 0.04, -0.05); wGrp.add(tipPod);

    exteriorGroup.add(wGrp);
    if (sx > 0) wingMeshesL.push(wGrp); else wingMeshesR.push(wGrp);
  }

  // 3. CLASSIC KAMOV COAXIAL TAIL (Lofted Tailboom + Tall Swept Fin + Horizontal Stabilizer with Endplates — ZERO TAIL ROTOR!)
  const tailGrp = new THREE.Group();
  tailGrp.add(pm._makeLoftedFuselage([
    [ -4.15, fY + 0.28, 0.58, 0.56, 0.44, 0.16],
    [ -7.25, fY + 0.34, 0.40, 0.40, 0.32, 0.14],
    [-10.15, fY + 0.40, 0.26, 0.28, 0.22, 0.10]
  ], 16, matStealth));
  const vFin = pm._makeExtrudedTailFin(1.85, 0.88, 2.75, 1.05, 0.22, matStealth);
  vFin.position.set(0, fY + 0.40, -9.65); tailGrp.add(vFin);
  const finAccent = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 1.05), matCrim);
  finAccent.position.set(0, fY + 2.38, -10.35); tailGrp.add(finAccent);
  for (const s of [-1, 1]) {
    const hStab = pm._makeExtrudedWing(0.95, 0.72, 1.95, 0.22, 0.10, matSlate);
    hStab.scale.x = s; hStab.position.set(0, fY + 0.42, -8.55); tailGrp.add(hStab);
    const endFin = pm._makeExtrudedTailFin(0.75, 0.45, 0.95, 0.25, 0.08, matCrim);
    endFin.position.set(s * 1.92, fY + 0.02, -8.72); tailGrp.add(endFin);
  }
  exteriorGroup.add(tailGrp);

  // 4. TRUE CONTRA-ROTATING COAXIAL TWIN 3-BLADE MAIN ROTORS (Lower CW + Upper CCW!)
  const buildCoaxRotor = (yPos, bladeLen) => {
    const rGrp = new THREE.Group();
    rGrp.position.set(0, yPos, 0.35);
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 14), matChrome);
    sw.position.y = -0.18; rGrp.add(sw);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.24, 14), matDark);
    rGrp.add(hub);
    for (let b = 0; b < 3; b++) {
      const bw = new THREE.Group();
      bw.rotation.y = (b / 3) * Math.PI * 2;
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.55), matTi);
      cuff.position.set(0, 0.02, 0.52); bw.add(cuff);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.052, bladeLen), matBlade);
      blade.position.set(0, 0.02, 0.55 + bladeLen * 0.5); blade.rotation.z = 0.08; bw.add(blade);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.056, 0.48), matCrim);
      tip.position.set(0, 0.02, 0.55 + bladeLen - 0.20); tip.rotation.z = 0.08; bw.add(tip);
      rGrp.add(bw);
    }
    exteriorGroup.add(rGrp);
    return rGrp;
  };
  const coaxMast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.35, 14), matTi);
  coaxMast.position.set(0, fY + 2.05, 0.35); exteriorGroup.add(coaxMast);
  const mainRotor      = buildCoaxRotor(fY + 1.98, 6.75); // Lower 3-blade rotor (CW)
  const mainRotorUpper = buildCoaxRotor(fY + 3.12, 6.75); // Upper 3-blade rotor (CCW!)

  // 5. RETRACTABLE ARTICULATED TRICYCLE OLEO GEAR (All 3 tires flush at -1.95m!)
  const addKaGear = (x, yTop, z, h, wR, dual, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, h * 0.56, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, h * 0.52, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const offs = dual ? [-0.18, 0.18] : [0];
    for (const ox of offs) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(wR, wR, 0.26, 14), matTire);
      wh.rotation.z = Math.PI * 0.5; wh.position.set(ox, -h, 0); lowerGrp.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(wR * 0.50, wR * 0.50, 0.29, 10), matGold);
      hub.rotation.z = Math.PI * 0.5; hub.position.set(ox, -h, 0); lowerGrp.add(hub);
    }
    g.add(lowerGrp);
    gearGroup.add(g);
    gearLegs.push({ lowerGrp, role, travel: Math.min(0.28, h * 0.24) });
  };
  addKaGear( 0.0,  fY - 0.78,  4.25, 1.09, 0.26, true,  "nose");
  addKaGear( 1.38, fY - 0.72, -0.45, 1.05, 0.36, false, "left");
  addKaGear(-1.38, fY - 0.72, -0.45, 1.05, 0.36, false, "right");

  // 6. NAV LIGHTS
  const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matRedL);
  lRed.position.set(3.72, fY - 0.04, -0.05); navLightsGroup.add(lRed);
  const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matGrnL);
  lGrn.position.set(-3.72, fY - 0.04, -0.05); navLightsGroup.add(lGrn);
  const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matWhtL);
  lTail.position.set(0, fY + 3.15, -10.8); navLightsGroup.add(lTail);
  const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matRedL);
  lBeacon.position.set(0, fY + 1.02, -4.6); navLightsGroup.add(lBeacon);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };

  // 7. INTERNAL X-RAY [X] CUTAWAY (Live HP-Colored Modules: Coaxial Counter-Rotor Gearbox, Twin VK-2500 Turbines, 30mm Ammo Box, Wing Spars, Pilots & Fuel!)
  const moduleXrayMats = {};
  const xrayHotCores = [];
  const mXFrame = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXEngL  = pm._makeXrayMat(moduleXrayMats, "engineL",     0xf97316, 0xc2410c, 1.0,  true);
  const mXEngR  = pm._makeXrayMat(moduleXrayMats, "engineR",     0xf97316, 0xc2410c, 1.0,  true);
  const mXCoax  = pm._makeXrayMat(moduleXrayMats, "coaxGearbox", 0xf59e0b, 0x92400e, 1.0,  false);
  const mXFuel  = pm._makeXrayMat(moduleXrayMats, "fuelTank",    0x38bdf8, 0x0c4a6e, 0.86, false);
  const mXWingL = pm._makeXrayMat(moduleXrayMats, "wingL",       0x22c55e, 0x14532d, 1.0,  false);
  const mXWingR = pm._makeXrayMat(moduleXrayMats, "wingR",       0x22c55e, 0x14532d, 1.0,  false);
  const mXTail  = pm._makeXrayMat(moduleXrayMats, "tail",        0x22d3ee, 0x155e75, 1.0,  false);
  const mXPilot = pm._makeXrayMat(moduleXrayMats, "pilot",       0xfacc15, 0x713f12, 1.0,  false);
  const mXGuns  = pm._makeXrayMat(moduleXrayMats, "guns",        0xef4444, 0x7f1d1d, 1.0,  false);

  for (const [sx, mE, mk] of [[0.88, mXEngL, "engineL"], [-0.88, mXEngR, "engineR"]]) {
    const vk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 2.25, 12), mE);
    vk.rotation.x = Math.PI * 0.5; vk.position.set(sx, fY + 0.94, 0.35); internalGroup.add(vk);
    xrayHotCores.push({ mesh: vk, modKey: mk });
  }
  const coaxBox = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.62, 1.05, 14), mXCoax);
  coaxBox.position.set(0, fY + 1.05, 0.35); internalGroup.add(coaxBox);
  const coaxShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.25, 10), mXCoax);
  coaxShaft.position.set(0, fY + 2.15, 0.35); internalGroup.add(coaxShaft);
  const xFuel = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 2.65), mXFuel);
  xFuel.position.set(0, fY - 0.22, -0.85); internalGroup.add(xFuel);
  const xAmmo = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 1.15), mXGuns);
  xAmmo.position.set(0, fY - 0.54, 2.35); internalGroup.add(xAmmo);
  const xGunYaw = new THREE.Group();
  xGunYaw.position.set(gunX, gunY, gunZ);
  const xRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.048, 6, 14), mXGuns);
  xRing.rotation.x = Math.PI * 0.5; xRing.position.set(0, 0.20, 0); xGunYaw.add(xRing);
  const xGunPitch = new THREE.Group();
  xGunPitch.position.set(0, -0.10, 0.06);
  const xBreech = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.88), mXGuns);
  xBreech.position.set(0, 0, 0.18); xGunPitch.add(xBreech);
  const xGun = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.25, 8), mXGuns);
  xGun.rotation.x = Math.PI * 0.5; xGun.position.set(0, 0, 1.85); xGunPitch.add(xGun);
  xGunYaw.add(xGunPitch);
  internalGroup.add(xGunYaw);
  gunTurrets[0].xrayYawPivot = xGunYaw;
  gunTurrets[0].xrayPitchPivot = xGunPitch;
  for (const [s, mW] of [[1, mXWingL], [-1, mXWingR]]) {
    const ws = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.12, 0.22), mW);
    ws.position.set(s * 1.82, fY + 0.16, 0.25); ws.rotation.z = -s * 0.10; internalGroup.add(ws);
  }
  const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.55, 0.20), mXTail);
  tSpar.position.set(0, fY + 1.75, -10.15); tSpar.rotation.x = -0.36; internalGroup.add(tSpar);
  for (const px of [0.46, -0.46]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.32), mXPilot);
    xp.position.set(px, fY + 0.28, 3.55); internalGroup.add(xp);
  }
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 8.8), mXFrame);
  keel.position.set(0, fY - 0.68, 0.8); internalGroup.add(keel);

  // 8. FUTURISTIC SILVER-DIRECTIVE DEV GLASS COCKPIT (Side-by-Side K-37-800 Seats + Crimson/Gold MFDs!)
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x10141a });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x1a1e26 });
  const cY = fY + 0.12, cZ = 3.55;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 2.1), matSeat);
  floor.position.set(0, cY - 0.30, cZ + 0.32); root.add(floor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.48, 0.42), matSeat);
  dash.position.set(0, cY + 0.14, cZ + 0.98); root.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.05, 0.48), matDark);
  glare.position.set(0, cY + 0.40, cZ + 0.96); root.add(glare);

  for (const sx of [0.46, -0.46]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.42), matSeat);
    sb.position.set(sx, cY - 0.20, cZ); root.add(sb);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.64, 0.10), matSeat);
    bk.position.set(sx, cY + 0.14, cZ - 0.20); root.add(bk);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.20), matPilot);
    torso.position.set(sx, cY + 0.06, cZ + 0.02); root.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), matDark);
    helm.position.set(sx, cY + 0.40, cZ + 0.03); root.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  const dashCv = document.createElement("canvas");
  dashCv.width = 512; dashCv.height = 192;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 0.42), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.15, cZ + 0.76); dashScr.rotation.y = Math.PI; root.add(dashScr);

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.46, cY - 0.22, cZ + 0.40);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.50, 8), matDark);
  stick.position.y = 0.25; stickPivot.add(stick); root.add(stickPivot);

  const drawKa52Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#08090d"; ctx.fillRect(0, 0, 512, 192);
    const drawMfd = (x, title, col) => {
      ctx.fillStyle = "#0b070a"; ctx.fillRect(x, 10, 116, 126);
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x, 10, 116, 126);
      ctx.fillStyle = col; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(title, x + 58, 25);
    };
    drawMfd(10, "ARBALET AESA", "#ef4444");
    ctx.save(); ctx.beginPath(); ctx.rect(14, 30, 108, 98); ctx.clip();
    ctx.translate(68, 79); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-34, Math.min(34, -(p.pitch || 0) * 58));
    ctx.fillStyle = "#2b1216"; ctx.fillRect(-62, -62 + py, 124, 62);
    ctx.fillStyle = "#181014"; ctx.fillRect(-62, py, 124, 62);
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-54, py); ctx.lineTo(54, py); ctx.stroke();
    ctx.restore();

    drawMfd(134, "COAX FLIGHT", "#f59e0b");
    ctx.fillStyle = "#fde68a"; ctx.font = "bold 14px monospace"; ctx.textAlign = "left";
    ctx.fillText(`IAS ${Math.round(p.speedKmh || 0)}`, 144, 54);
    ctx.fillText(`AGL ${Math.round(Math.max(0, p.agl || 0))}m`, 144, 80);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`V/S ${(p.vy || 0) >= 0 ? "+" : ""}${(p.vy || 0).toFixed(1)}`, 144, 106);
    ctx.fillText(`COL ${Math.round((p.throttle || 0) * 100)}%`, 144, 126);

    drawMfd(258, "VK-2500 x2", "#ef4444");
    for (let e = 0; e < 2; e++) {
      const bx = 278 + e * 44;
      const h = Math.round(14 + (p.throttle || 0) * 68);
      ctx.fillStyle = "#1e161a"; ctx.fillRect(bx, 38, 26, 82);
      ctx.fillStyle = "#f59e0b"; ctx.fillRect(bx, 120 - h, 26, h);
      ctx.fillStyle = "#fca5a5"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(`E${e + 1}`, bx + 13, 132);
    }

    drawMfd(382, "WEAPONS", "#f59e0b");
    ctx.fillStyle = "#f87171"; ctx.font = "bold 11px monospace"; ctx.textAlign = "left";
    ctx.fillText("2A42 30MM", 390, 50);
    ctx.fillText("VIKHR x24", 390, 72);
    ctx.fillText("R-73  x12", 390, 94);
    ctx.fillStyle = "#34d399";
    ctx.fillText("VITEBSK ON", 390, 118);

    ctx.fillStyle = "#1c090c"; ctx.fillRect(10, 144, 492, 38);
    ctx.fillStyle = "#f59e0b"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.fillText("KA-52M ALLIGATOR  •  SILVER DIRECTIVE DEV COAXIAL GUNSHIP", 18, 168);
    dashTex.needsUpdate = true;
  };
  drawKa52Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, vy: 0 });

  const cockpitRig = {
    tier: "modern",
    stickPivot,
    customUpdate: (p, ctrlRoll, ctrlPitch) => {
      stickPivot.rotation.z = (ctrlRoll || 0) * 0.28;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.28;
      drawKa52Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup,
    props: [], afterburners: [], vtolNozzles: [], vtolDoors: [],
    ailerons: [], elevators: [], rudders: [], airbrakes: [],
    gearLegs, fuelVisuals: [], xrayRotors: [], xrayLiftFans: [], xrayHotCores,
    gearGroup, navLightsGroup, pilotBodyMeshes,
    cockpitRig, cockpitEye: { x: 0.46, y: cY + 0.54, z: cZ + 0.10 },
    cockpitTier: "modern", moduleXrayMats,
    wingMeshesL, wingMeshesR, tailMeshes: [tailGrp],
    damageVisuals: {},
    canopyGlassMat: matGlass, canopyBaseOpacity: matGlass.opacity,
    gunMuzzles: [{ x: gunX, y: gunY, z: 5.12 }],
    gunTurrets,
    mainRotor, mainRotorUpper, tailRotor: null, isHelicopter: true
  };
  return root;
};
