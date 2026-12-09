// ============================================================================
// js/vehicles/planes/ka52_dev.js — KAMOV Ka-52M "ALLIGATOR" — MUSEUM-GRADE EDITION
// Silver Directive Dev-Exclusive Coaxial Attack & Recon Helicopter:
//  • TRUE CONTRA-ROTATING COAXIAL TWIN 3-BLADE MAIN ROTORS (CW Lower + CCW Upper)
//    with dual swashplates, pitch-link rods, elastomeric blade cuffs & dampers
//  • Wide side-by-side armored double-seat cockpit with angular flat-pane glasshouse,
//    K-37-800 ejection rails, dual cyclic sticks, collective lever, rudder pedals,
//    overhead breaker panel, 3D tilting horizon bar, warning LEDs & live Health MFD
//  • Chin GOES-451 EO/FLIR ball + Arbalet-52 AESA radar nose + Vitebsk L370 DIRCM
//  • Articulated under-nose 30mm Shipunov 2A42 autocannon turret (exact gunMuzzles!)
//  • 6-hardpoint stub wings with 12x 9K121 Vikhr-M ATGMs + 2x B-8V20 rocket pods
//  • F-15E-Grade Internal X-Ray [X] Cutaway:
//    - Twin multi-stage cutaway VK-2500 turboshafts (intake ducts, spinning xrayRotors,
//      compressor rings, glowing combustion chambers in xrayHotCores & IR exhaust ducts)
//    - Detailed coaxial counter-rotating planetary gearbox + concentric inner/outer shafts
//    - Bottom-anchored draining main + auxiliary fuel bladders (fuelVisuals) + outer shells
//    - Arbalet-52 AESA radar dish, GOES-451 EO turret core, avionics bay, Vitebsk ECM core,
//      30mm ammo box + feed chute + articulated X-Ray turret, twin keel/bulkheads & wing spars
//  • Full Exterior Battle Damage Visuals (scorch decals & jagged torn stub-wing roots)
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

  const makeTailMarkTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 6;
    ctx.strokeRect(26, 40, 204, 108);
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 46px monospace"; ctx.textAlign = "center";
    ctx.fillText("52", 128, 102);
    ctx.fillStyle = "#dc2626";
    ctx.font = "bold 20px monospace";
    ctx.fillText("SILVER DIR", 128, 134);
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 22px monospace";
    ctx.fillText("KA-52M", 128, 192);
    return new THREE.CanvasTexture(cv);
  };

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
  const matTailMark = new THREE.MeshStandardMaterial({
    map: makeTailMarkTex(), transparent: true, alphaTest: 0.05,
    roughness: 0.38, metalness: 0.30, polygonOffset: true, polygonOffsetFactor: -2
  });
  const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matAmbL    = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  navLightsGroup.visible = false;
  exteriorGroup.add(gearGroup);
  root.add(navLightsGroup);

  const gearLegs = [], fuelVisuals = [], xrayRotors = [], xrayHotCores = [];
  const pilotBodyMeshes = [];
  const fY = 0.18;

  // 1. SLEEK WIDE-CHEEKED CHINED KA-52M "ALLIGATOR" FUSELAGE
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 7.65, fY - 0.32, 0.12, 0.14, 0.12, 0.36],
    [ 6.55, fY - 0.26, 0.72, 0.46, 0.44, 0.38],
    [ 5.15, fY - 0.10, 1.12, 0.76, 0.68, 0.36],
    [ 3.55, fY + 0.06, 1.24, 1.04, 0.86, 0.32],
    [ 0.85, fY + 0.08, 1.18, 1.08, 0.88, 0.30],
    [-2.45, fY + 0.12, 0.96, 0.92, 0.72, 0.24],
    [-4.65, fY + 0.24, 0.62, 0.60, 0.44, 0.18]
  ], 22, matStealth, { zF: 5.55, zR: 2.05, yFloor: fY - 0.24, halfW: 1.08 }));

  // Sculpted Side-by-Side Angular Flat-Pane Armored Glasshouse + Wipers + Pitot Booms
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
    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.92, 6), matChrome);
    pitot.rotation.x = Math.PI * 0.5;
    pitot.position.set(sx * 0.72, fY - 0.18, 6.95);
    exteriorGroup.add(pitot);
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 0.02), matDark);
    wiper.position.set(sx * 0.36, fY + 0.54, 5.12);
    wiper.rotation.set(-0.62, 0, sx * 0.22);
    exteriorGroup.add(wiper);
  }

  // Chin GOES-451 EO/FLIR Targeting Ball + Vitebsk L370 DIRCM Balls + Dorsal Antennas
  const goesBall = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), matDark);
  goesBall.position.set(0, fY - 0.76, 5.95); exteriorGroup.add(goesBall);
  const goesLens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.10, 12), matGold);
  goesLens.rotation.x = Math.PI * 0.5; goesLens.position.set(0, fY - 0.76, 6.26); exteriorGroup.add(goesLens);
  const goesFlir = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.10, 10), matGlass);
  goesFlir.rotation.x = Math.PI * 0.5; goesFlir.position.set(0.15, fY - 0.74, 6.22); exteriorGroup.add(goesFlir);
  for (const dz of [-1.85, -3.65]) {
    const dircm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matChrome);
    dircm.position.set(0, fY - (dz > -2.5 ? 0.82 : 0.62), dz); exteriorGroup.add(dircm);
  }
  const bladeAnt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.48, 0.28), matSlate);
  bladeAnt.position.set(0, fY + 1.24, -3.2); bladeAnt.rotation.x = -0.25; exteriorGroup.add(bladeAnt);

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
    const intakePlug = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), matDark);
    intakePlug.position.set(sx, fY + 0.92, 2.36); exteriorGroup.add(intakePlug);
    const exh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.95), matDark);
    exh.position.set(sx * 1.48, fY + 0.92, -0.85); exh.userData.thermalHot = true; exteriorGroup.add(exh);
    const exhLouv = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.30, 0.72), matTi);
    exhLouv.position.set(sx * 1.70, fY + 0.92, -0.85); exteriorGroup.add(exhLouv);
  }

  // 2. 6-HARDPOINT EXTRUDED STUB WEAPON WINGS + 12x VIKHR-M ATGMs + 2x B-8V20 PODS!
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

    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, 1.15), matDark);
    p1.position.set(sx * 1.85, fY + 0.02, 0.25); wGrp.add(p1);
    const rPod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.75, 14), matSlate);
    rPod.rotation.x = Math.PI * 0.5; rPod.position.set(sx * 1.85, fY - 0.26, 0.32); wGrp.add(rPod);
    const rCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 12), matCrim);
    rCone.rotation.x = Math.PI * 0.5; rCone.position.set(sx * 1.85, fY - 0.26, 1.38); wGrp.add(rCone);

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

    const tipPod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.35, 10), matCrim);
    tipPod.rotation.x = Math.PI * 0.5; tipPod.position.set(sx * 3.68, fY - 0.04, -0.05); wGrp.add(tipPod);

    exteriorGroup.add(wGrp);
    if (sx > 0) wingMeshesL.push(wGrp); else wingMeshesR.push(wGrp);
  }

  // 3. CLASSIC KAMOV COAXIAL TAIL (ZERO TAIL ROTOR!) + TACTICAL FIN MARKINGS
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
  for (const sx of [-1, 1]) {
    const tDec = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), matTailMark);
    tDec.position.set(sx * 0.15, fY + 1.55, -10.05);
    tDec.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    tailGrp.add(tDec);
  }
  for (const s of [-1, 1]) {
    const hStab = pm._makeExtrudedWing(0.95, 0.72, 1.95, 0.22, 0.10, matSlate);
    hStab.scale.x = s; hStab.position.set(0, fY + 0.42, -8.55); tailGrp.add(hStab);
    const endFin = pm._makeExtrudedTailFin(0.75, 0.45, 0.95, 0.25, 0.08, matCrim);
    endFin.position.set(s * 1.92, fY + 0.02, -8.72); tailGrp.add(endFin);
  }
  exteriorGroup.add(tailGrp);
  const tailMeshes = [tailGrp];

  // 4. TRUE CONTRA-ROTATING COAXIAL TWIN 3-BLADE MAIN ROTORS (Swashplates, Pitch Links & Elastomeric Hubs!)
  const buildCoaxRotor = (yPos, bladeLen) => {
    const rGrp = new THREE.Group();
    rGrp.position.set(0, yPos, 0.35);
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 16), matChrome);
    sw.position.y = -0.20; rGrp.add(sw);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.26, 16), matDark);
    rGrp.add(hub);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), matCrim);
    cap.scale.set(1.0, 0.45, 1.0); cap.position.y = 0.14; rGrp.add(cap);
    for (let b = 0; b < 3; b++) {
      const bw = new THREE.Group();
      bw.rotation.y = (b / 3) * Math.PI * 2;
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.62), matTi);
      cuff.position.set(0, 0.02, 0.54); bw.add(cuff);
      const link = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.30, 6), matChrome);
      link.position.set(0.14, -0.09, 0.34); bw.add(link);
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
  const mainRotor      = buildCoaxRotor(fY + 1.98, 6.75);
  const mainRotorUpper = buildCoaxRotor(fY + 3.12, 6.75);

  // 5. RETRACTABLE ARTICULATED TRICYCLE OLEO GEAR (Torque Links, Drag Braces & Bay Doors!)
  const addKaGear = (x, yTop, z, h, wR, dual, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, h * 0.56, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, h * 0.62, 6), matDark);
    brace.position.set(0, -h * 0.28, -0.22); brace.rotation.x = 0.42; g.add(brace);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.05, h * 0.46, 0.44), matSlate);
    door.position.set(x >= 0 ? 0.16 : -0.16, -h * 0.22, 0); g.add(door);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, h * 0.52, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const torque = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.16), matTi);
    torque.position.set(0, -h * 0.66, -0.11); lowerGrp.add(torque);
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
  wingMeshesL.push(lRed);
  wingMeshesR.push(lGrn);

  // 7. F-15E-GRADE INTERNAL X-RAY [X] CUTAWAY
  const moduleXrayMats = {};
  const mXFrame   = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXIntake  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.24, transparent: true, opacity: 0.32, roughness: 0.25, depthWrite: false });
  const mXFuelOut = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.22, transparent: true, opacity: 0.18, roughness: 0.20, depthWrite: false });
  const mXSensor  = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.24 });
  const mXAvion   = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.48, metalness: 0.55, roughness: 0.35 });

  const mXCompL = pm._makeXrayMat(moduleXrayMats, "engineL",     0xcbd5e1, 0x334155, 1.0,  false);
  const mXHotL  = pm._makeXrayMat(moduleXrayMats, "engineL",     0xf97316, 0xc2410c, 1.0,  true);
  const mXCompR = pm._makeXrayMat(moduleXrayMats, "engineR",     0xcbd5e1, 0x334155, 1.0,  false);
  const mXHotR  = pm._makeXrayMat(moduleXrayMats, "engineR",     0xf97316, 0xc2410c, 1.0,  true);
  const mXCoax  = pm._makeXrayMat(moduleXrayMats, "coaxGearbox", 0xf59e0b, 0x92400e, 1.0,  false);
  const mXFuel  = pm._makeXrayMat(moduleXrayMats, "fuelTank",    0x38bdf8, 0x0c4a6e, 0.86, false);
  const mXWingL = pm._makeXrayMat(moduleXrayMats, "wingL",       0x22c55e, 0x14532d, 1.0,  false);
  const mXWingR = pm._makeXrayMat(moduleXrayMats, "wingR",       0x22c55e, 0x14532d, 1.0,  false);
  const mXTail  = pm._makeXrayMat(moduleXrayMats, "tail",        0x22d3ee, 0x155e75, 1.0,  false);
  const mXPilot = pm._makeXrayMat(moduleXrayMats, "pilot",       0xfacc15, 0x713f12, 1.0,  false);
  const mXGuns  = pm._makeXrayMat(moduleXrayMats, "guns",        0xef4444, 0x7f1d1d, 1.0,  false);

  // Twin Multi-Stage Cutaway VK-2500 Turboshaft Engines (intake ducts, spinning xrayRotors, casing rings, glowing combustion cores!)
  for (const [sx, mC, mH, mk] of [[0.88, mXCompL, mXHotL, "engineL"], [-0.88, mXCompR, mXHotR, "engineR"]]) {
    const eGrp = new THREE.Group();
    eGrp.position.set(sx, fY + 0.94, 0.35);
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.85, 12, 1, true), mXIntake);
    duct.rotation.x = Math.PI * 0.5; duct.position.z = 1.48; eGrp.add(duct);
    const compRot = new THREE.Group();
    compRot.position.z = 1.25;
    for (let b = 0; b < 8; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.025), mC);
      bl.rotation.z = (b / 8) * Math.PI; compRot.add(bl);
    }
    eGrp.add(compRot); xrayRotors.push(compRot);
    const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 1.10, 12), mC);
    comp.rotation.x = Math.PI * 0.5; comp.position.z = 0.55; eGrp.add(comp);
    for (const rz of [0.95, 0.55, 0.15]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 6, 12), mXFrame);
      ring.position.z = rz; eGrp.add(ring);
    }
    const comb = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.95, 12), mH);
    comb.rotation.x = Math.PI * 0.5; comb.position.z = -0.45; eGrp.add(comb);
    xrayHotCores.push({ mesh: comb, modKey: mk });
    const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.85, 10), mH);
    exhPipe.rotation.z = sx > 0 ? -Math.PI * 0.38 : Math.PI * 0.38;
    exhPipe.position.set(sx > 0 ? 0.38 : -0.38, 0, -1.05); eGrp.add(exhPipe);
    internalGroup.add(eGrp);
  }

  // Coaxial Counter-Rotating Planetary Gearbox + Concentric Dual Rotor Shafts + Swashplates
  const coaxBox = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.62, 1.05, 14), mXCoax);
  coaxBox.position.set(0, fY + 1.05, 0.35); internalGroup.add(coaxBox);
  const coaxRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.055, 6, 16), mXFrame);
  coaxRing.rotation.x = Math.PI * 0.5; coaxRing.position.set(0, fY + 1.12, 0.35); internalGroup.add(coaxRing);
  const outerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.35, 12), mXCoax);
  outerShaft.position.set(0, fY + 1.65, 0.35); internalGroup.add(outerShaft);
  const innerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 2.65, 10), mXCoax);
  innerShaft.position.set(0, fY + 2.30, 0.35); internalGroup.add(innerShaft);

  // Draining Bottom-Anchored Main + Auxiliary Self-Sealing Fuel Tanks (`fuelVisuals`)
  for (const [fy, fz, fw, fh, fl] of [[fY - 0.22, -0.55, 1.48, 0.48, 2.25], [fY - 0.18, -2.55, 1.08, 0.42, 1.45]]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, fl), mXFuelOut);
    sh.position.set(0, fy, fz); internalGroup.add(sh);
    const flM = new THREE.Mesh(new THREE.BoxGeometry(fw * 0.92, fh * 0.88, fl * 0.92), mXFuel);
    flM.position.set(0, fy, fz); internalGroup.add(flM);
    fuelVisuals.push({ mesh: flM, baseY: fy, fullH: fh * 0.88 });
  }

  // Arbalet-52 AESA Radar Plate + GOES-451 EO Core + Vitebsk ECM Avionics Rack
  const aesa = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 8), mXSensor);
  aesa.rotation.x = Math.PI * 0.5 - 0.28; aesa.position.set(0, fY - 0.24, 6.72); internalGroup.add(aesa);
  const goesX = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mXSensor);
  goesX.position.set(0, fY - 0.76, 5.95); internalGroup.add(goesX);
  const avBay = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 1.25), mXAvion);
  avBay.position.set(0, fY - 0.18, 5.45); internalGroup.add(avBay);

  // 30mm Ammo Box, Feed Chute & Articulated X-Ray Turret
  const xAmmo = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 1.15), mXGuns);
  xAmmo.position.set(0, fY - 0.54, 2.35); internalGroup.add(xAmmo);
  const xChute = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.82), mXGuns);
  xChute.position.set(0, fY - 0.62, 3.15); internalGroup.add(xChute);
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

  // Dual Stub-Wing Spars + Ribs + Tailboom Frames & Tail Fin Spar
  for (const [s, mW, arr] of [[1, mXWingL, wingMeshesL], [-1, mXWingR, wingMeshesR]]) {
    const wXGrp = new THREE.Group();
    for (const wz of [0.55, -0.15]) {
      const ws = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.11, 0.18), mW);
      ws.position.set(s * 1.82, fY + 0.16, wz); ws.rotation.z = -s * 0.10; wXGrp.add(ws);
    }
    internalGroup.add(wXGrp);
    arr.push(wXGrp);
  }
  const tailXGrp = new THREE.Group();
  const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.55, 0.20), mXTail);
  tSpar.position.set(0, fY + 1.75, -10.15); tSpar.rotation.x = -0.36; tailXGrp.add(tSpar);
  const hTailSpar = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.08, 0.18), mXTail);
  hTailSpar.position.set(0, fY + 0.46, -8.72); tailXGrp.add(hTailSpar);
  internalGroup.add(tailXGrp);
  tailMeshes.push(tailXGrp);

  for (const px of [0.46, -0.46]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.32), mXPilot);
    xp.position.set(px, fY + 0.28, 3.55); internalGroup.add(xp);
  }
  // Structural Keel & 7 Tapered Bulkhead Rings
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 12.6), mXFrame);
  keel.position.set(0, fY - 0.68, -1.2); internalGroup.add(keel);
  for (const [bz, bw, bh] of [[4.6, 1.05, 0.72], [2.2, 1.15, 0.88], [0.2, 1.12, 0.88], [-2.2, 0.92, 0.76], [-4.5, 0.58, 0.50], [-7.2, 0.38, 0.36], [-9.6, 0.26, 0.26]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.032, 6, 16), mXFrame);
    ring.scale.set(bw, bh, 1.0); ring.position.set(0, fY + 0.15, bz); internalGroup.add(ring);
  }

  // 8. UPGRADED SILVER-DIRECTIVE DEV GLASS COCKPIT (K-37-800 Seats, Dual Cyclics, Collective, Pedals, Overhead Panel, 3D Horizon & Health MFD!)
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x10141a });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x1a1e26 });
  const cY = fY + 0.12, cZ = 3.55;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 2.1), matSeat);
  floor.position.set(0, cY - 0.30, cZ + 0.32); root.add(floor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.48, 0.42), matSeat);
  dash.position.set(0, cY + 0.14, cZ + 0.98); root.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.05, 0.48), matDark);
  glare.position.set(0, cY + 0.40, cZ + 0.96); root.add(glare);

  // Center tactical console + overhead switch panel
  const cConsole = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 1.05), matDark);
  cConsole.position.set(0, cY - 0.18, cZ + 0.42); root.add(cConsole);
  const ovh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.65), matDark);
  ovh.position.set(0, cY + 0.84, cZ + 0.42); ovh.rotation.x = 0.20; root.add(ovh);
  for (let oi = -2; oi <= 2; oi++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.04), oi === 0 ? matRedL : matAmbL);
    led.position.set(oi * 0.16, cY + 0.81, cZ + 0.48); root.add(led);
  }

  // K-37-800 Ejection Seats + Twin Pilot Avatars
  for (const sx of [0.46, -0.46]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.42), matSeat);
    sb.position.set(sx, cY - 0.20, cZ); root.add(sb);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.64, 0.10), matSeat);
    bk.position.set(sx, cY + 0.14, cZ - 0.20); root.add(bk);
    for (const rx of [-0.18, 0.18]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.84, 0.036), matTi);
      rail.position.set(sx + rx, cY + 0.20, cZ - 0.26); root.add(rail);
    }
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.20), matPilot);
    torso.position.set(sx, cY + 0.06, cZ + 0.02); root.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), matDark);
    helm.position.set(sx, cY + 0.40, cZ + 0.03); root.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  // Dual Cyclic Sticks + Collective Lever + Rudder Pedals + Framed HUD + 3D Horizon Bar
  const buildStick = (sx) => {
    const piv = new THREE.Group();
    piv.position.set(sx, cY - 0.22, cZ + 0.40);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.48, 8), matDark);
    st.position.y = 0.24; piv.add(st);
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.055), matDark);
    gr.position.set(0, 0.49, 0); piv.add(gr);
    root.add(piv);
    return piv;
  };
  const stickPivot = buildStick(0.46);
  const stickPivotR = buildStick(-0.46);

  const throttlePivot = new THREE.Group();
  throttlePivot.position.set(0.82, cY - 0.18, cZ + 0.12);
  const collBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 8), matChrome);
  collBar.rotation.x = Math.PI * 0.40; collBar.position.set(0, 0.10, 0.20); throttlePivot.add(collBar);
  root.add(throttlePivot);

  const buildPedal = (px) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, cY - 0.24, cZ + 0.74);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.022), matTi);
    pad.rotation.x = -0.35; pGrp.add(pad);
    root.add(pGrp);
    return pGrp;
  };
  const rudderL = buildPedal(0.60);
  const rudderR = buildPedal(0.32);

  const hudGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.22),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
  );
  hudGlass.position.set(0.46, cY + 0.52, cZ + 0.88); hudGlass.rotation.x = -0.22; root.add(hudGlass);

  const horizonBarPivot = new THREE.Group();
  horizonBarPivot.position.set(0.46, cY + 0.16, cZ + 0.75);
  horizonBarPivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.006), new THREE.MeshBasicMaterial({ color: 0xf59e0b })));
  root.add(horizonBarPivot);

  const warnMasterMat = new THREE.MeshBasicMaterial({ color: 0x331010 });
  const warnGearMat   = new THREE.MeshBasicMaterial({ color: 0x22ff88 });
  const mcBox = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.024, 0.018), warnMasterMat);
  mcBox.position.set(0.66, cY + 0.42, cZ + 0.76); root.add(mcBox);
  const grBox = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.024, 0.018), warnGearMat);
  grBox.position.set(0.26, cY + 0.42, cZ + 0.76); root.add(grBox);

  const dashCv = document.createElement("canvas");
  dashCv.width = 640; dashCv.height = 208;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.42), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.15, cZ + 0.76); dashScr.rotation.y = Math.PI; root.add(dashScr);

  const drawKa52Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#08090d"; ctx.fillRect(0, 0, 640, 208);
    const drawMfd = (x, w, title, col) => {
      ctx.fillStyle = "#0b070a"; ctx.fillRect(x, 10, w, 140);
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x, 10, w, 140);
      ctx.fillStyle = col; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(title, x + w * 0.5, 25);
    };
    drawMfd(10, 118, "ARBALET AESA", "#ef4444");
    ctx.save(); ctx.beginPath(); ctx.rect(14, 30, 110, 112); ctx.clip();
    ctx.translate(69, 86); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-36, Math.min(36, -(p.pitch || 0) * 58));
    ctx.fillStyle = "#2b1216"; ctx.fillRect(-62, -62 + py, 124, 62);
    ctx.fillStyle = "#181014"; ctx.fillRect(-62, py, 124, 62);
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-54, py); ctx.lineTo(54, py); ctx.stroke();
    ctx.restore();

    drawMfd(136, 120, "COAX FLIGHT", "#f59e0b");
    ctx.fillStyle = "#fde68a"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.fillText(`IAS ${Math.round(p.speedKmh || 0)}`, 146, 52);
    ctx.fillText(`AGL ${Math.round(Math.max(0, p.agl || 0))}m`, 146, 76);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`V/S ${(p.vy || 0) >= 0 ? "+" : ""}${(p.vy || 0).toFixed(1)}`, 146, 100);
    ctx.fillText(`COL ${Math.round((p.throttle || 0) * 100)}%`, 146, 122);
    const fuelPct = p.fuelCapacity ? Math.max(0, Math.min(1, (p.fuel || 0) / p.fuelCapacity)) : 1.0;
    ctx.fillStyle = "#1a1418"; ctx.fillRect(144, 132, 104, 12);
    ctx.fillStyle = fuelPct < 0.2 ? "#ef4444" : "#38bdf8"; ctx.fillRect(145, 133, Math.round(102 * fuelPct), 10);

    drawMfd(264, 118, "VK-2500 x2", "#ef4444");
    for (let e = 0; e < 2; e++) {
      const bx = 282 + e * 46;
      const eMod = p.modules && p.modules[e === 0 ? "engineL" : "engineR"];
      const eHp = eMod ? (eMod.hp / 100) : 1.0;
      const h = eHp <= 0 ? 0 : Math.round((16 + (p.throttle || 0) * 76) * (0.35 + 0.65 * eHp));
      ctx.fillStyle = "#1e161a"; ctx.fillRect(bx, 38, 28, 92);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : (eHp < 0.5 ? "#facc15" : "#f59e0b");
      ctx.fillRect(bx, 130 - h, 28, h);
      ctx.fillStyle = "#fca5a5"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(eHp <= 0 ? "XX" : `E${e + 1}`, bx + 14, 144);
    }

    drawMfd(390, 114, "WEAPONS", "#f59e0b");
    ctx.fillStyle = "#f87171"; ctx.font = "bold 11px monospace"; ctx.textAlign = "left";
    ctx.fillText("2A42 30MM", 398, 52);
    ctx.fillText("VIKHR x12", 398, 76);
    ctx.fillText("B-8V20 x2", 398, 100);
    ctx.fillStyle = "#34d399";
    ctx.fillText("VITEBSK ON", 398, 126);

    // Live Top-Down Module Health Diagram
    drawMfd(512, 118, "SYS HEALTH", "#dc2626");
    const hpCol = (k) => {
      const m = p.modules && p.modules[k];
      const h = m ? m.hp : 100;
      return h <= 0 ? "#ef4444" : (h < 50 ? "#facc15" : "#22c55e");
    };
    ctx.fillStyle = hpCol("fuelTank"); ctx.fillRect(565, 36, 12, 92);
    ctx.fillStyle = hpCol("coaxGearbox"); ctx.beginPath(); ctx.arc(571, 66, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hpCol("wingL"); ctx.fillRect(536, 62, 28, 12);
    ctx.fillStyle = hpCol("wingR"); ctx.fillRect(578, 62, 28, 12);
    ctx.fillStyle = hpCol("tail"); ctx.fillRect(552, 122, 38, 8);
    ctx.fillStyle = hpCol("guns"); ctx.fillRect(568, 32, 6, 14);

    ctx.fillStyle = "#1c090c"; ctx.fillRect(10, 158, 620, 40);
    ctx.fillStyle = "#f59e0b"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.fillText("KA-52M ALLIGATOR  •  SILVER DIRECTIVE COAXIAL GUNSHIP  •  [X] X-RAY", 18, 183);
    dashTex.needsUpdate = true;
  };
  drawKa52Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, vy: 0, fuel: 1, fuelCapacity: 1 });

  // 9. EXTERIOR BATTLE DAMAGE VISUALS
  const dmgScorchMat = new THREE.MeshStandardMaterial({
    map: pm._getDamageScorchTex(), transparent: true, alphaTest: 0.04,
    roughness: 0.92, metalness: 0.25, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false
  });
  const matCharJagged = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.92, metalness: 0.45 });
  const matTornSpar   = new THREE.MeshStandardMaterial({ color: 0x7a8590, roughness: 0.55, metalness: 0.80 });
  const buildStub = (sideSign) => {
    const g = new THREE.Group();
    g.position.set(sideSign * 1.18, fY + 0.24, 0.25);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 1.45), matCharJagged));
    const spM = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.14), matTornSpar);
    spM.position.set(sideSign * 0.35, 0.02, 0.15); spM.rotation.z = -sideSign * 0.24; g.add(spM);
    g.visible = false; exteriorGroup.add(g); return g;
  };
  const buildDecal = (x, y, z, w, h, rx = -Math.PI * 0.5, ry = 0, rz = 0) => {
    const g = new THREE.Group();
    const d = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dmgScorchMat);
    d.rotation.set(rx, ry, rz); g.add(d); g.position.set(x, y, z); g.visible = false; exteriorGroup.add(g); return g;
  };
  const damageVisuals = {
    wingLStub: buildStub(1),
    wingRStub: buildStub(-1),
    wingLDmg:  buildDecal( 2.2, fY + 0.34, 0.20, 1.6, 1.2),
    wingRDmg:  buildDecal(-2.2, fY + 0.34, 0.20, 1.6, 1.2),
    engLDmg:   buildDecal( 0.88, fY + 1.36, 0.35, 0.85, 1.6),
    engRDmg:   buildDecal(-0.88, fY + 1.36, 0.35, 0.85, 1.6),
    fuseDmg:   buildDecal( 0.0, fY + 1.18, -1.6, 1.2, 1.8),
    tailDmg:   buildDecal( 0.0, fY + 0.72, -8.5, 1.2, 1.4)
  };

  const cockpitRig = {
    tier: "modern",
    stickPivot, throttlePivot, rudderL, rudderR,
    customUpdate: (p, ctrlRoll, ctrlPitch, ctrlYaw) => {
      const r = (ctrlRoll || 0) * 0.28;
      const pt = (ctrlPitch || 0) * 0.28;
      stickPivot.rotation.z = r; stickPivot.rotation.x = pt;
      stickPivotR.rotation.z = r; stickPivotR.rotation.x = pt;
      throttlePivot.rotation.x = -(p.throttle || 0) * 0.45;
      const yv = (ctrlYaw || 0) * 0.06;
      rudderL.position.z = cZ + 0.74 + yv;
      rudderR.position.z = cZ + 0.74 - yv;
      horizonBarPivot.rotation.z = -(p.roll || 0);
      horizonBarPivot.position.y = cY + 0.16 + Math.max(-0.04, Math.min(0.04, -(p.pitch || 0) * 0.09));
      const lowFuel = p.fuelCapacity && ((p.fuel || 0) / p.fuelCapacity) < 0.2;
      const dmgWarn = (p.hp || 100) < (p.maxHp || 100) * 0.75;
      warnMasterMat.color.setHex((lowFuel || dmgWarn) ? 0xff2233 : 0x331010);
      warnGearMat.color.setHex(p.gearDown ? 0x22ff88 : 0x22262a);
      drawKa52Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup,
    props: [], afterburners: [], vtolNozzles: [], vtolDoors: [],
    ailerons: [], elevators: [], rudders: [], airbrakes: [],
    gearLegs, fuelVisuals, xrayRotors, xrayLiftFans: [], xrayHotCores,
    gearGroup, navLightsGroup, pilotBodyMeshes,
    cockpitRig, cockpitEye: { x: 0.46, y: cY + 0.54, z: cZ + 0.10 },
    cockpitTier: "modern", moduleXrayMats,
    wingMeshesL, wingMeshesR, tailMeshes,
    damageVisuals,
    canopyGlassMat: matGlass, canopyBaseOpacity: matGlass.opacity,
    gunMuzzles: [{ x: gunX, y: gunY, z: 5.12 }],
    gunTurrets,
    mainRotor, mainRotorUpper, tailRotor: null, isHelicopter: true
  };
  return root;
};
