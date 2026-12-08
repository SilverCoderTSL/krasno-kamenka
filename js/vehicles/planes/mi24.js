// ============================================================================
// js/vehicles/planes/mi24.js — MIL Mi-24P "HIND-F" SOVIET ASSAULT GUNSHIP
// Museum-Grade Sculpted Lofted Airframe:
//  • Multi-station lofted chined armored "Flying Tank" fuselage + pale-blue belly
//  • Iconic stepped tandem double-bubble sculpted armored canopies (Gunner + Pilot)
//  • Lofted twin TV3-117 turbine cowling, PZU dust domes & EVU IR exhaust suppressors
//  • Extruded anhedral stub weapon wings (-12° droop) with 4x UB-32 rocket pods +
//    4x 9M114 Shturm ATGM racks + starboard twin-barrel 30mm GSh-30-2K autocannon
//  • Chin Raduga-Sh FLIR/guidance domes, DUAS air-data probe, lofted tailboom,
//    extruded swept tail pylon & stabilizer, detailed 5-blade main & 3-blade tail
//    rotors, articulated oleo gear, X-Ray cutaway & armored gunship 3D cockpit!
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.mi24 = function buildMi24Mesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  const matCamoA  = new THREE.MeshStandardMaterial({ color: 0x4a5942, roughness: 0.52, metalness: 0.26 });
  const matCamoB  = new THREE.MeshStandardMaterial({ color: 0x2f3b2a, roughness: 0.56, metalness: 0.28 });
  const matBelly  = new THREE.MeshStandardMaterial({ color: 0x6f94ab, roughness: 0.44, metalness: 0.26 }); // Soviet pale-blue underside!
  const matDark   = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.54, metalness: 0.66 });
  const matTi     = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.34, metalness: 0.82 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.16, metalness: 0.92 });
  const matBlade  = new THREE.MeshStandardMaterial({ color: 0x242b31, roughness: 0.44, metalness: 0.46 });
  const matStar   = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const matTipYel = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const matTire   = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
  const matGlass  = new THREE.MeshStandardMaterial({
    color: 0x2b7cb3, emissive: 0x061f33, emissiveIntensity: 0.40,
    roughness: 0.06, metalness: 0.84, transparent: true, opacity: 0.54, side: THREE.DoubleSide
  });
  const matRedL   = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL   = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL   = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  navLightsGroup.visible = false;
  exteriorGroup.add(gearGroup);
  root.add(navLightsGroup);

  const gearLegs = [];
  const pilotBodyMeshes = [];
  const fY = 2.05;

  // 1. SCULPTED LOFTED CHINED "FLYING TANK" FUSELAGE (Narrow armored nose -> wide troop bay -> tapered rear!)
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 8.25, fY - 0.38, 0.08, 0.12, 0.10, 0.25],
    [ 7.15, fY - 0.32, 0.58, 0.42, 0.40, 0.28],
    [ 5.65, fY - 0.16, 0.78, 0.62, 0.58, 0.28],
    [ 4.15, fY + 0.02, 0.92, 0.88, 0.76, 0.24],
    [ 2.25, fY + 0.08, 1.08, 1.12, 0.94, 0.20],
    [-1.45, fY + 0.08, 1.06, 1.10, 0.92, 0.18],
    [-3.65, fY + 0.18, 0.84, 0.86, 0.64, 0.12],
    [-5.10, fY + 0.36, 0.56, 0.54, 0.38, 0.05]
  ], 22, matCamoA, { zF: 6.45, zR: 2.35, yFloor: fY - 0.05, halfW: 0.66 }));

  // Classic Soviet Pale-Blue Belly Fairing
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 6.80, fY - 0.56, 0.48, 0.08, 0.22, 0.20],
    [ 3.80, fY - 0.74, 0.86, 0.12, 0.28, 0.18],
    [-1.80, fY - 0.78, 0.94, 0.12, 0.28, 0.18],
    [-4.20, fY - 0.42, 0.52, 0.10, 0.18, 0.10]
  ], 16, matBelly));

  // ICONIC STEPPED TANDEM DOUBLE-BUBBLE ARMORED CANOPIES (Gunner Front + Elevated Pilot Behind!)
  exteriorGroup.add(pm._makeSculptedCanopy(7.15, 4.35, fY + 0.14, 0.70, 0.72, matGlass, matCamoB, 2));
  exteriorGroup.add(pm._makeSculptedCanopy(4.78, 2.05, fY + 0.58, 0.78, 0.82, matGlass, matCamoB, 2));

  // Chin Raduga-Sh Electro-Optical Targeting & Shturm Guidance Domes + DUAS Nose Air-Data Boom!
  const eoPodL = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), matDark);
  eoPodL.scale.set(1.0, 0.95, 1.25);
  eoPodL.position.set(0.36, fY - 0.80, 6.45);
  exteriorGroup.add(eoPodL);
  const eoLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), matGlass);
  eoLens.rotation.x = Math.PI * 0.5;
  eoLens.position.set(0.36, fY - 0.80, 6.76);
  exteriorGroup.add(eoLens);
  const flirPodR = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.65, 10), matCamoB);
  flirPodR.rotation.x = Math.PI * 0.5;
  flirPodR.position.set(-0.34, fY - 0.78, 6.38);
  exteriorGroup.add(flirPodR);
  const duasBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 1.35, 6), matChrome);
  duasBoom.rotation.x = Math.PI * 0.5;
  duasBoom.position.set(0.32, fY - 0.22, 8.65);
  exteriorGroup.add(duasBoom);

  // SIGNATURE Mi-24P STARBOARD FIXED TWIN-BARREL 30mm GSh-30-2K AUTOCANNON!
  const gunHousing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 1.75), matDark);
  gunHousing.position.set(-0.92, fY - 0.28, 4.95);
  exteriorGroup.add(gunHousing);
  const gunFair = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 1.45), matCamoB);
  gunFair.position.set(-0.82, fY - 0.28, 3.65);
  exteriorGroup.add(gunFair);
  for (const gy of [-0.085, 0.085]) {
    const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 2.55, 10), matTi);
    brl.rotation.x = Math.PI * 0.5;
    brl.position.set(-0.92, fY - 0.28 + gy, 6.72);
    exteriorGroup.add(brl);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.055, 0.24, 8), matDark);
    muzzle.rotation.x = Math.PI * 0.5;
    muzzle.position.set(-0.92, fY - 0.28 + gy, 8.02);
    exteriorGroup.add(muzzle);
  }

  // LOFTED DORSAL TWIN TV3-117 ENGINE COWLING + PZU DUST DOMES + EVU IR EXHAUST SUPPRESSORS!
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 2.95, fY + 1.32, 0.52, 0.26, 0.20, 0.20],
    [ 2.15, fY + 1.48, 0.84, 0.44, 0.30, 0.22],
    [ 0.15, fY + 1.54, 0.88, 0.48, 0.32, 0.22],
    [-2.05, fY + 1.42, 0.74, 0.38, 0.26, 0.18],
    [-3.65, fY + 1.12, 0.44, 0.24, 0.18, 0.12]
  ], 18, matCamoB));
  for (const sx of [-0.46, 0.46]) {
    const intk = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.30, 0.72, 14), matDark);
    intk.rotation.x = Math.PI * 0.5;
    intk.position.set(sx, fY + 1.52, 2.55);
    exteriorGroup.add(intk);
    const pzu = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), matCamoA);
    pzu.scale.set(1.0, 1.0, 0.75);
    pzu.position.set(sx, fY + 1.52, 2.90);
    exteriorGroup.add(pzu);
    // Boxy EVU IR Exhaust Suppressors flanking the doghouse
    const evu = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 1.15), matDark);
    evu.position.set(sx * 2.15, fY + 1.38, -0.45);
    evu.userData.thermalHot = true;
    exteriorGroup.add(evu);
    const evuLouv = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.18), matTi);
    evuLouv.position.set(sx * 2.15, fY + 1.38, -1.04);
    exteriorGroup.add(evuLouv);
  }
  // Troop bay porthole windows
  for (const sx of [-1, 1]) {
    for (const wz of [1.15, 0.25]) {
      const tw = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.42), matGlass);
      tw.position.set(sx * 1.07, fY + 0.18, wz);
      exteriorGroup.add(tw);
    }
  }

  // 2. EXTRUDED ANHEDRAL STUB WEAPON WINGS (-12° DROOP!) + 4x UB-32 ROCKET PODS + 9M114 SHTURM ATGMs!
  const wingMeshesL = [], wingMeshesR = [];
  for (const sx of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wPivot = new THREE.Group();
    wPivot.position.set(sx * 0.92, fY + 0.52, 0.45);
    wPivot.rotation.z = -sx * 0.22; // Signature sharp Hind anhedral droop!
    const wing = pm._makeExtrudedWing(1.75, 1.12, 2.75, 0.35, 0.18, matCamoA);
    wing.scale.x = sx;
    wPivot.add(wing);
    wGrp.add(wPivot);

    // 2x UB-32 57mm Rocket Pods under each wing with pylons & recessed rocket tubes
    for (const [px, py] of [[1.85, -0.14], [2.88, -0.36]]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, 1.15), matCamoB);
      pylon.position.set(sx * px, fY + py + 0.28, 0.45);
      wGrp.add(pylon);
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.78, 14), matCamoB);
      pod.rotation.x = Math.PI * 0.5;
      pod.position.set(sx * px, fY + py, 0.52);
      wGrp.add(pod);
      const podCone = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.42, 12), matTi);
      podCone.rotation.x = Math.PI * 0.5;
      podCone.position.set(sx * px, fY + py, 1.62);
      wGrp.add(podCone);
      const podFace = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 12), matDark);
      podFace.rotation.x = Math.PI * 0.5;
      podFace.position.set(sx * px, fY + py, 1.42);
      wGrp.add(podFace);
    }

    // Wingtip Dual 9M114 Shturm ATGM Launch Tubes
    const tipRack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 1.25), matDark);
    tipRack.position.set(sx * 3.68, fY - 0.12, 0.18);
    wGrp.add(tipRack);
    for (const mx of [-0.14, 0.14]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 1.98, 10), matCamoB);
      tube.rotation.x = Math.PI * 0.5;
      tube.position.set(sx * 3.68 + mx, fY - 0.28, 0.22);
      wGrp.add(tube);
      const mTip = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.26, 8), matTipYel);
      mTip.rotation.x = Math.PI * 0.5;
      mTip.position.set(sx * 3.68 + mx, fY - 0.28, 1.32);
      wGrp.add(mTip);
    }
    exteriorGroup.add(wGrp);
    if (sx > 0) wingMeshesL.push(wGrp); else wingMeshesR.push(wGrp);
  }

  // 3. LOFTED TAILBOOM + EXTRUDED SWEPT TAIL PYLON + STABILIZER + 3-BLADE TAIL ROTOR!
  const tailGrp = new THREE.Group();
  tailGrp.add(pm._makeLoftedFuselage([
    [ -4.20, fY + 0.44, 0.56, 0.54, 0.50, 0.05],
    [ -7.20, fY + 0.48, 0.42, 0.42, 0.38, 0.04],
    [-10.40, fY + 0.52, 0.30, 0.32, 0.28, 0.02],
    [-12.95, fY + 0.56, 0.22, 0.24, 0.20, 0.00]
  ], 18, matCamoA));
  const shaftRun = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 8.2), matCamoB);
  shaftRun.position.set(0, fY + 0.94, -8.35);
  tailGrp.add(shaftRun);

  const vFin = pm._makeExtrudedTailFin(1.48, 0.78, 2.65, 0.96, 0.22, matCamoA);
  vFin.position.set(0, fY + 0.56, -12.60);
  tailGrp.add(vFin);
  // Soviet Red Star Insignia on Tail Fin
  for (const sx of [-0.15, 0.15]) {
    const star = new THREE.Mesh(new THREE.CircleGeometry(0.32, 5), matStar);
    star.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    star.position.set(sx, fY + 1.85, -12.95);
    tailGrp.add(star);
  }
  for (const s of [-1, 1]) {
    const hStab = pm._makeExtrudedWing(0.76, 0.56, 1.75, 0.14, 0.09, matCamoB);
    hStab.scale.x = s;
    hStab.position.set(0, fY + 0.52, -10.85);
    tailGrp.add(hStab);
  }
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.42, fY + 2.72, -13.25);
  const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 10), matTi);
  tHub.rotation.z = Math.PI * 0.5;
  tailRotor.add(tHub);
  for (let b = 0; b < 3; b++) {
    const bw = new THREE.Group();
    bw.rotation.x = (b / 3) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.65, 0.19), matBlade);
    bl.position.y = 0.86; bl.rotation.y = 0.16; bw.add(bl);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.24, 0.20), matTipYel);
    tip.position.y = 1.60; tip.rotation.y = 0.16; bw.add(tip);
    tailRotor.add(bw);
  }
  tailGrp.add(tailRotor);
  exteriorGroup.add(tailGrp);

  // 4. DETAILED 5-BLADE MAIN ROTOR HEAD (Mast, Swashplate, Pitch Links, Hinges & Airfoil Blades!)
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, fY + 2.48, 0.35);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.90, 14), matTi);
  mast.position.y = -0.34;
  mainRotor.add(mast);
  const swash = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.10, 14), matChrome);
  swash.position.y = -0.22;
  mainRotor.add(swash);
  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.28, 16), matDark);
  mainRotor.add(hubCap);
  for (let b = 0; b < 5; b++) {
    const bw = new THREE.Group();
    bw.rotation.y = (b / 5) * Math.PI * 2;
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.62), matTi);
    hinge.position.set(0, 0.02, 0.58); bw.add(hinge);
    const link = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 6), matChrome);
    link.position.set(0.14, -0.10, 0.34); bw.add(link);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.052, 8.25), matBlade);
    blade.position.set(0, 0.02, 4.72); blade.rotation.z = 0.08; bw.add(blade);
    const tipBand = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.058, 0.50), matTipYel);
    tipBand.position.set(0, 0.02, 8.64); tipBand.rotation.z = 0.08; bw.add(tipBand);
    mainRotor.add(bw);
  }
  exteriorGroup.add(mainRotor);

  // 5. RETRACTABLE ARTICULATED OLEO TRICYCLE GEAR
  const addHindGear = (x, yTop, z, h, wR, dual, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, h * 0.55, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, h * 0.65, 6), matDark);
    brace.position.set(0, -h * 0.30, -0.24); brace.rotation.x = 0.42; g.add(brace);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, h * 0.52, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const offs = dual ? [-0.18, 0.18] : [0];
    for (const ox of offs) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(wR, wR, 0.24, 14), matTire);
      wh.rotation.z = Math.PI * 0.5; wh.position.set(ox, -h, 0); lowerGrp.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(wR * 0.48, wR * 0.48, 0.27, 10), matChrome);
      hub.rotation.z = Math.PI * 0.5; hub.position.set(ox, -h, 0); lowerGrp.add(hub);
    }
    g.add(lowerGrp);
    gearGroup.add(g);
    gearLegs.push({ lowerGrp, role, travel: Math.min(0.30, h * 0.24) });
  };
  addHindGear( 0.0,  fY - 0.85,  4.45, 1.12, 0.28, true,  "nose");
  addHindGear( 1.48, fY - 0.80, -0.35, 1.15, 0.38, false, "left");
  addHindGear(-1.48, fY - 0.80, -0.35, 1.15, 0.38, false, "right");

  // 6. NAV LIGHTS
  const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matRedL);
  lRed.position.set(3.75, fY - 0.06, 0.22); navLightsGroup.add(lRed);
  const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matGrnL);
  lGrn.position.set(-3.75, fY - 0.06, 0.22); navLightsGroup.add(lGrn);
  const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matWhtL);
  lTail.position.set(0, fY + 3.15, -13.55); navLightsGroup.add(lTail);
  const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matRedL);
  lBeacon.position.set(0, fY + 1.12, -4.4); navLightsGroup.add(lBeacon);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };

  // 7. INTERNAL X-RAY [X] CUTAWAY (Live HP-Colored Modules: Twin TV3-117 Turbines, Armored Cockpit Tub, 30mm Ammo Drum, Wing Spars & Tail Shaft!)
  const moduleXrayMats = {};
  const xrayHotCores = [];
  const mXFrame = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXEngL  = pm._makeXrayMat(moduleXrayMats, "engineL",     0xf97316, 0xc2410c, 1.0, true);
  const mXEngR  = pm._makeXrayMat(moduleXrayMats, "engineR",     0xf97316, 0xc2410c, 1.0, true);
  const mXArm   = pm._makeXrayMat(moduleXrayMats, "titaniumTub", 0xfacc15, 0x854d0e, 0.85, false);
  const mXAmmo  = pm._makeXrayMat(moduleXrayMats, "guns",        0xef4444, 0x7f1d1d, 1.0, false);
  const mXFuel  = pm._makeXrayMat(moduleXrayMats, "fuelTank",    0x38bdf8, 0x0c4a6e, 0.86, false);
  const mXWingL = pm._makeXrayMat(moduleXrayMats, "wingL",       0x22c55e, 0x14532d, 1.0, false);
  const mXWingR = pm._makeXrayMat(moduleXrayMats, "wingR",       0x22c55e, 0x14532d, 1.0, false);
  const mXTail  = pm._makeXrayMat(moduleXrayMats, "tail",        0x22d3ee, 0x155e75, 1.0, false);
  const mXPilot = pm._makeXrayMat(moduleXrayMats, "pilot",       0xfacc15, 0x713f12, 1.0, false);

  for (const [sx, mE, mk] of [[0.46, mXEngL, "engineL"], [-0.46, mXEngR, "engineR"]]) {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 2.25, 12), mE);
    eng.rotation.x = Math.PI * 0.5; eng.position.set(sx, fY + 1.48, 1.25); internalGroup.add(eng);
    xrayHotCores.push({ mesh: eng, modKey: mk });
  }
  const tiTub = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.82, 3.6), mXArm);
  tiTub.position.set(0, fY + 0.15, 4.35); internalGroup.add(tiTub);
  for (const [py, pz] of [[fY + 0.72, 3.25], [fY + 0.34, 5.45]]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.32), mXPilot);
    xp.position.set(0, py, pz); internalGroup.add(xp);
  }
  const ammoDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 12), mXAmmo);
  ammoDrum.rotation.x = Math.PI * 0.5; ammoDrum.position.set(-0.55, fY - 0.18, 3.25); internalGroup.add(ammoDrum);
  const xGunBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.85, 8), mXAmmo);
  xGunBrl.rotation.x = Math.PI * 0.5; xGunBrl.position.set(-0.90, fY - 0.28, 6.2); internalGroup.add(xGunBrl);
  const fTank = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.52, 2.85), mXFuel);
  fTank.position.set(0, fY - 0.38, -0.65); internalGroup.add(fTank);
  // Stub-wing spars
  for (const [s, mW] of [[1, mXWingL], [-1, mXWingR]]) {
    const spMesh = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 0.22), mW);
    spMesh.position.set(s * 2.25, fY + 0.22, 0.45); spMesh.rotation.z = -s * 0.22; internalGroup.add(spMesh);
  }
  // Tail driveshaft + tail fin spar + keel
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 13.0, 8), mXTail);
  tShaft.rotation.x = Math.PI * 0.5; tShaft.position.set(0, fY + 0.86, -6.4); internalGroup.add(tShaft);
  const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.45, 0.18), mXTail);
  tSpar.position.set(0, fY + 1.85, -13.0); tSpar.rotation.x = -0.35; internalGroup.add(tSpar);
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 9.2), mXFrame);
  keel.position.set(0, fY - 0.78, 0.4); internalGroup.add(keel);

  // 8. ARMORED GUNSHIP 3D COCKPIT (Elevated Pilot Seat + HUD Sight + Live Gunship Dash!)
  const matDash = new THREE.MeshLambertMaterial({ color: 0x1e282d });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x263529 });
  const cY = fY + 0.58, cZ = 3.25;
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.44, 0.38), matDash);
  dash.position.set(0, cY + 0.12, cZ + 0.85); root.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.05, 0.45), matDark);
  glare.position.set(0, cY + 0.36, cZ + 0.83); root.add(glare);

  // Pilot & Gunner avatars (hidden in 1st-person cockpit view!)
  for (const [py, pz] of [[cY + 0.06, cZ], [fY + 0.18, 5.45]]) {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.40, 0.22), matPilot);
    torso.position.set(0, py, pz); root.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matDark);
    helm.position.set(0, py + 0.36, pz + 0.02); root.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  const dashCv = document.createElement("canvas");
  dashCv.width = 384; dashCv.height = 192;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.38), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.14, cZ + 0.65);
  dashScr.rotation.y = Math.PI;
  root.add(dashScr);

  const hudGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.26),
    new THREE.MeshBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  hudGlass.position.set(0, cY + 0.50, cZ + 0.78);
  hudGlass.rotation.x = -0.24;
  root.add(hudGlass);

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0, cY - 0.24, cZ + 0.40);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.50, 8), matDark);
  stick.position.y = 0.25; stickPivot.add(stick);
  root.add(stickPivot);

  const drawMi24Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#162024"; ctx.fillRect(0, 0, 384, 192);
    ctx.fillStyle = "#08120e"; ctx.fillRect(10, 12, 120, 118);
    ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 2; ctx.strokeRect(10, 12, 120, 118);
    ctx.fillStyle = "#34d399"; ctx.font = "bold 12px monospace"; ctx.textAlign = "left";
    ctx.fillText("GSh-30-2K", 18, 32);
    ctx.fillText("UB-32 x4", 18, 52);
    ctx.fillText("SHTURM x4", 18, 72);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(`IAS ${Math.round(p.speedKmh || 0)}`, 18, 98);
    ctx.fillText(`AGL ${Math.round(Math.max(0, p.agl || 0))}m`, 18, 118);

    ctx.save(); ctx.beginPath(); ctx.arc(198, 72, 46, 0, Math.PI * 2); ctx.clip();
    ctx.translate(198, 72); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-36, Math.min(36, -(p.pitch || 0) * 60));
    ctx.fillStyle = "#1d70a2"; ctx.fillRect(-52, -52 + py, 104, 52);
    ctx.fillStyle = "#6e4726"; ctx.fillRect(-52, py, 104, 52);
    ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-48, py); ctx.lineTo(48, py); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(198, 72, 46, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = "#08120e"; ctx.fillRect(256, 12, 118, 118);
    ctx.strokeStyle = "#ef4444"; ctx.strokeRect(256, 12, 118, 118);
    ctx.fillStyle = "#f87171"; ctx.font = "bold 12px monospace";
    ctx.fillText("ARMED", 268, 34);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`COLL ${Math.round((p.throttle || 0) * 100)}%`, 268, 62);
    ctx.fillText(`V/S ${(p.vy || 0) >= 0 ? "+" : ""}${(p.vy || 0).toFixed(1)}`, 268, 86);
    ctx.fillText("SPO-15 OK", 268, 112);

    ctx.fillStyle = "#0a1014"; ctx.fillRect(10, 140, 364, 40);
    ctx.fillStyle = "#ef4444"; ctx.font = "bold 14px monospace";
    ctx.fillText("MI-24P HIND-F  •  [LMB] 30MM  •  [RMB] ROCKETS", 18, 165);
    dashTex.needsUpdate = true;
  };
  drawMi24Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, vy: 0 });

  const cockpitRig = {
    tier: "standard",
    stickPivot,
    customUpdate: (p, ctrlRoll, ctrlPitch) => {
      stickPivot.rotation.z = (ctrlRoll || 0) * 0.28;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.28;
      drawMi24Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup,
    props: [], afterburners: [], vtolNozzles: [], vtolDoors: [],
    ailerons: [], elevators: [], rudders: [], airbrakes: [],
    gearLegs, fuelVisuals: [], xrayRotors: [], xrayLiftFans: [], xrayHotCores,
    gearGroup, navLightsGroup, pilotBodyMeshes,
    cockpitRig, cockpitEye: { x: 0, y: cY + 0.56, z: cZ + 0.08 },
    cockpitTier: "standard", moduleXrayMats,
    wingMeshesL, wingMeshesR, tailMeshes: [tailGrp],
    damageVisuals: {},
    canopyGlassMat: matGlass, canopyBaseOpacity: matGlass.opacity,
    mainRotor, tailRotor, isHelicopter: true
  };
  return root;
};
