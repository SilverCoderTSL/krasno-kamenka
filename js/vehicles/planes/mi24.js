// ============================================================================
// js/vehicles/planes/mi24.js — MIL Mi-24P "HIND-F" GUNSHIP — MUSEUM-GRADE EDITION
//  • Iconic faceted tandem armored glasshouse (flat anti-glint front windscreens + side blisters)
//  • Narrow chined "Crocodile" armored nose, Raduga-Sh EO dome, 9S475 pod & DUAS mast
//  • USPU-24 armored chin ball turret with spinning 4-barrel rotary gun (exact gunMuzzles!)
//  • Twin PZU dust-separator mushroom domes, EVU IR exhaust suppressors & ASO-2V flare racks
//  • 12° anhedral extruded stub wings with 4x B-8V20 rocket pods + 4x 9M114 Shturm ATGMs
//  • 2.5° forward-tilted 5-blade main rotor + 3-blade port tail rotor + retractable gear
//  • F-15E-Grade Internal X-Ray [X] Cutaway:
//    - Twin multi-stage cutaway TV3-117 turboshafts (intake ducts, spinning xrayRotors,
//      compressor rings, glowing combustion chambers in xrayHotCores & EVU exhaust ducts)
//    - VR-24 main gearbox + oil cooler + 45° intermediate & 90° tail gearboxes
//    - Open-top armored Ti-6Al-4V titanium tandem cockpit tub cradle (`titaniumTub`)
//    - Bottom-anchored draining belly + wing-root fuel cells (`fuelVisuals`) + outer shells
//    - USPU-24 ammo drum + feed chute + articulated X-Ray chin turret + Raduga-Sh EO core
//    - Structural keel, 8 tapered bulkheads, troop-bay benches & dual stub-wing spars
//  • Upgraded Armored Gunship Cockpit (Cyclic, Collective, Rudder Pedals, ASP-17V Framed HUD,
//    3D Tilting Horizon Bar, Master Caution/Gear LEDs & Live Module Health MFD)
//  • Full Exterior Battle Damage Visuals (scorch decals & jagged torn stub-wing roots)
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

  const matCamoA  = new THREE.MeshStandardMaterial({ color: 0x4b5c42, roughness: 0.50, metalness: 0.26 });
  const matCamoB  = new THREE.MeshStandardMaterial({ color: 0x2e3b28, roughness: 0.56, metalness: 0.28 });
  const matCamoC  = new THREE.MeshStandardMaterial({ color: 0x625a40, roughness: 0.54, metalness: 0.24 });
  const matBelly  = new THREE.MeshStandardMaterial({ color: 0x7298b0, roughness: 0.44, metalness: 0.26 });
  const matDark   = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.54, metalness: 0.66 });
  const matTi     = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.34, metalness: 0.82 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.16, metalness: 0.92 });
  const matBlade  = new THREE.MeshStandardMaterial({ color: 0x242b31, roughness: 0.44, metalness: 0.46 });
  const matStar   = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const matTipYel = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const matTire   = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
  const matGlass  = new THREE.MeshStandardMaterial({
    color: 0x2b7cb3, emissive: 0x061f33, emissiveIntensity: 0.40,
    roughness: 0.06, metalness: 0.84, transparent: true, opacity: 0.50, side: THREE.DoubleSide
  });
  const matRedL   = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL   = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL   = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  navLightsGroup.visible = false;
  exteriorGroup.add(gearGroup);
  root.add(navLightsGroup);

  const gearLegs = [], fuelVisuals = [], xrayRotors = [], xrayHotCores = [];
  const pilotBodyMeshes = [];
  const fY = 0.27;

  // 1. ACCURATE CHINED "CROCODILE" ARMORED FUSELAGE
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 8.45, fY - 0.36, 0.10, 0.14, 0.12, 0.32],
    [ 7.45, fY - 0.30, 0.56, 0.38, 0.36, 0.34],
    [ 5.85, fY - 0.16, 0.76, 0.58, 0.54, 0.32],
    [ 4.25, fY + 0.02, 0.90, 0.86, 0.74, 0.26],
    [ 2.35, fY + 0.08, 1.08, 1.12, 0.92, 0.22],
    [-1.45, fY + 0.08, 1.06, 1.10, 0.90, 0.20],
    [-3.65, fY + 0.18, 0.82, 0.84, 0.62, 0.14],
    [-5.10, fY + 0.36, 0.54, 0.52, 0.36, 0.06]
  ], 22, matCamoA, { zF: 7.20, zR: 2.00, yFloor: fY - 0.18, halfW: 0.80 }));

  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 7.10, fY - 0.54, 0.46, 0.08, 0.20, 0.22],
    [ 3.80, fY - 0.72, 0.86, 0.12, 0.26, 0.18],
    [-1.80, fY - 0.76, 0.94, 0.12, 0.26, 0.18],
    [-4.20, fY - 0.40, 0.50, 0.10, 0.18, 0.10]
  ], 16, matBelly));

  // FACETED TANDEM ARMORED GLASSHOUSE
  const addFacetedCanopy = (zFront, zRear, yBase, halfW, height) => {
    const grp = new THREE.Group();
    grp.add(pm._makeSculptedCanopy(zFront - 0.45, zRear, yBase, halfW, height, matGlass, matCamoB, 2));
    const fPane = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.18, height * 0.96, 0.05), matGlass);
    fPane.position.set(0, yBase + height * 0.44, zFront - 0.38); fPane.rotation.x = -0.52; grp.add(fPane);
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.065, height * 1.02, 0.08), matCamoB);
      post.position.set(sx * halfW * 0.58, yBase + height * 0.44, zFront - 0.38); post.rotation.x = -0.52; grp.add(post);
    }
    const brow = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.24, 0.08, 0.12), matCamoB);
    brow.position.set(0, yBase + height * 0.86, zFront - 0.62); grp.add(brow);
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.02, height * 0.55, 0.02), matDark);
    wiper.position.set(0.08, yBase + height * 0.36, zFront - 0.30); wiper.rotation.set(-0.52, 0, -0.25); grp.add(wiper);
    exteriorGroup.add(grp);
  };
  addFacetedCanopy(7.42, 4.45, fY + 0.10, 0.68, 0.70);
  addFacetedCanopy(4.85, 2.02, fY + 0.56, 0.78, 0.80);

  // Under-nose Raduga-Sh Optical Targeting Dome + 9S475 Shturm RF Guidance Radome + DUAS Air-Data Mast
  const eoPod = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), matCamoB);
  eoPod.scale.set(1.0, 0.95, 1.32); eoPod.position.set(0.38, fY - 0.78, 6.55); exteriorGroup.add(eoPod);
  const eoWin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), matGlass);
  eoWin.rotation.x = Math.PI * 0.5; eoWin.position.set(0.38, fY - 0.78, 6.90); exteriorGroup.add(eoWin);
  const rfPod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.78, 12), matDark);
  rfPod.rotation.x = Math.PI * 0.5; rfPod.position.set(-0.34, fY - 0.76, 6.45); exteriorGroup.add(rfPod);
  const rfCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 12), matCamoC);
  rfCone.rotation.x = Math.PI * 0.5; rfCone.position.set(-0.34, fY - 0.76, 7.02); exteriorGroup.add(rfCone);
  const duasBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 1.45, 6), matChrome);
  duasBoom.rotation.x = Math.PI * 0.5; duasBoom.position.set(0.34, fY - 0.20, 8.95); exteriorGroup.add(duasBoom);
  const duasHead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), matDark);
  duasHead.position.set(0.34, fY - 0.20, 9.65); exteriorGroup.add(duasHead);

  // USPU-24 CHIN BALL TURRET (Spinning 4-barrel rotary gun!)
  const gunX = 0, gunY = fY - 0.64, gunZ = 6.72;
  const chinRing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.16, 16), matBelly);
  chinRing.position.set(gunX, gunY + 0.34, gunZ); exteriorGroup.add(chinRing);
  const chinCollar = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 18), matDark);
  chinCollar.rotation.x = Math.PI * 0.5; chinCollar.position.set(gunX, gunY + 0.26, gunZ); exteriorGroup.add(chinCollar);

  const gunTurretYaw = new THREE.Group();
  gunTurretYaw.position.set(gunX, gunY, gunZ);
  const chinBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), matBelly);
  chinBall.scale.set(1.02, 0.92, 1.08); gunTurretYaw.add(chinBall);
  const chinSlot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.36), matDark);
  chinSlot.position.set(0, -0.04, 0.32); gunTurretYaw.add(chinSlot);
  for (const sx of [-1, 1]) {
    const trun = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10), matDark);
    trun.rotation.z = Math.PI * 0.5; trun.position.set(sx * 0.42, 0, 0.05); gunTurretYaw.add(trun);
  }
  const gunTurretPitch = new THREE.Group();
  gunTurretPitch.position.set(0, -0.04, 0.12);
  const gunMantlet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.55), matDark);
  gunMantlet.position.set(0, 0, 0.28); gunTurretPitch.add(gunMantlet);
  const mi24SpinGroup = new THREE.Group();
  for (let bi = 0; bi < 4; bi++) {
    const ba = (bi / 4) * Math.PI * 2 + Math.PI * 0.25;
    const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.55, 8), matTi);
    brl.rotation.x = Math.PI * 0.5;
    brl.position.set(Math.cos(ba) * 0.044, Math.sin(ba) * 0.044, 1.18);
    mi24SpinGroup.add(brl);
  }
  for (const cz of [1.15, 1.72]) {
    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.014, 6, 12), matDark);
    clamp.position.set(0, 0, cz); mi24SpinGroup.add(clamp);
  }
  gunTurretPitch.add(mi24SpinGroup);
  const mi24MuzzleNode = new THREE.Object3D();
  mi24MuzzleNode.position.set(0, 0, 1.98);
  gunTurretPitch.add(mi24MuzzleNode);
  gunTurretYaw.add(gunTurretPitch);
  exteriorGroup.add(gunTurretYaw);
  const gunTurrets = [{
    yawPivot: gunTurretYaw, pitchPivot: gunTurretPitch, spinGroup: mi24SpinGroup,
    muzzles: [mi24MuzzleNode], maxAz: 1.05, minEl: -0.72, maxEl: 0.35
  }];

  // LOFTED DORSAL TWIN TV3-117 ENGINE COWLING + PZU MUSHROOMS + EVU IR SUPPRESSORS + ASO-2V FLARES
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 2.95, fY + 1.32, 0.52, 0.26, 0.20, 0.20],
    [ 2.15, fY + 1.48, 0.84, 0.44, 0.30, 0.22],
    [ 0.15, fY + 1.54, 0.88, 0.48, 0.32, 0.22],
    [-2.05, fY + 1.42, 0.74, 0.38, 0.26, 0.18],
    [-3.65, fY + 1.12, 0.44, 0.24, 0.18, 0.12]
  ], 18, matCamoB));
  for (const sx of [-0.46, 0.46]) {
    const intk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.74, 14), matDark);
    intk.rotation.x = Math.PI * 0.5; intk.position.set(sx, fY + 1.52, 2.55); exteriorGroup.add(intk);
    const pzu = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), matCamoC);
    pzu.scale.set(1.0, 1.0, 0.72); pzu.position.set(sx, fY + 1.52, 2.92); exteriorGroup.add(pzu);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 6, 14), matChrome);
    rim.position.set(sx, fY + 1.52, 2.88); exteriorGroup.add(rim);
    const evu = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.50, 1.25), matDark);
    evu.position.set(sx * 2.15, fY + 1.38, -0.45); evu.userData.thermalHot = true; exteriorGroup.add(evu);
    const evuLouv = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.38, 0.18), matTi);
    evuLouv.position.set(sx * 2.15, fY + 1.38, -1.10); exteriorGroup.add(evuLouv);
  }
  const oilScoop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 0.78), matDark);
  oilScoop.position.set(0, fY + 1.98, -1.45); exteriorGroup.add(oilScoop);
  // L166V-11E Lipa IR Jammer Disco Ball behind oil cooler!
  const lipa = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.32, 12), matChrome);
  lipa.position.set(0, fY + 1.88, -2.55); exteriorGroup.add(lipa);
  for (const sx of [-1, 1]) {
    for (const wz of [1.22, 0.32]) {
      const tw = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.44), matGlass);
      tw.position.set(sx * 1.07, fY + 0.18, wz); exteriorGroup.add(tw);
    }
    const flareBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 1.15), matTi);
    flareBox.position.set(sx * 0.88, fY + 0.08, -3.55); exteriorGroup.add(flareBox);
  }

  // 2. ICONIC 12° ANHEDRAL EXTRUDED STUB WEAPON WINGS + 4x B-8V20 PODS + 4x 9M114 SHTURM ATGMs
  const wingMeshesL = [], wingMeshesR = [];
  for (const sx of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wPivot = new THREE.Group();
    wPivot.position.set(0, fY + 0.68, 0.45);
    wPivot.rotation.z = -sx * 0.22;
    const wing = pm._makeExtrudedWing(1.88, 1.12, 3.68, 0.42, 0.18, matCamoA);
    wing.scale.x = sx;
    wPivot.add(wing);
    wGrp.add(wPivot);

    for (const [px, py] of [[1.85, -0.14], [2.88, -0.36]]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, 1.20), matCamoB);
      pylon.position.set(sx * px, fY + py + 0.28, 0.45); wGrp.add(pylon);
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.82, 14), matCamoB);
      pod.rotation.x = Math.PI * 0.5; pod.position.set(sx * px, fY + py, 0.52); wGrp.add(pod);
      const podCone = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.42, 12), matTi);
      podCone.rotation.x = Math.PI * 0.5; podCone.position.set(sx * px, fY + py, 1.64); wGrp.add(podCone);
      const podFace = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 12), matDark);
      podFace.rotation.x = Math.PI * 0.5; podFace.position.set(sx * px, fY + py, 1.44); wGrp.add(podFace);
    }

    const tipRack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 1.28), matDark);
    tipRack.position.set(sx * 3.68, fY - 0.14, 0.14); wGrp.add(tipRack);
    for (const mx of [-0.14, 0.14]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 2.02, 10), matCamoC);
      tube.rotation.x = Math.PI * 0.5; tube.position.set(sx * 3.68 + mx, fY - 0.30, 0.18); wGrp.add(tube);
      const mTip = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.26, 8), matTipYel);
      mTip.rotation.x = Math.PI * 0.5; mTip.position.set(sx * 3.68 + mx, fY - 0.30, 1.30); wGrp.add(mTip);
    }
    exteriorGroup.add(wGrp);
    if (sx > 0) wingMeshesL.push(wGrp); else wingMeshesR.push(wGrp);
  }

  // 3. LOFTED TAILBOOM + SWEPT TAIL PYLON + STABILIZER WITH ENDPLATES + 3-BLADE PORT TAIL ROTOR
  const tailGrp = new THREE.Group();
  tailGrp.add(pm._makeLoftedFuselage([
    [ -4.20, fY + 0.44, 0.56, 0.54, 0.50, 0.05],
    [ -7.20, fY + 0.48, 0.42, 0.42, 0.38, 0.04],
    [-10.40, fY + 0.52, 0.30, 0.32, 0.28, 0.02],
    [-12.95, fY + 0.56, 0.22, 0.24, 0.20, 0.00]
  ], 18, matCamoA));
  const shaftRun = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 8.2), matCamoB);
  shaftRun.position.set(0, fY + 0.94, -8.35); tailGrp.add(shaftRun);

  const vFin = pm._makeExtrudedTailFin(1.48, 0.78, 2.65, 0.96, 0.22, matCamoA);
  vFin.position.set(0, fY + 0.56, -12.60); tailGrp.add(vFin);
  for (const sx of [-0.15, 0.15]) {
    const star = new THREE.Mesh(new THREE.CircleGeometry(0.32, 5), matStar);
    star.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    star.position.set(sx, fY + 1.85, -12.95); tailGrp.add(star);
  }
  for (const s of [-1, 1]) {
    const hStab = pm._makeExtrudedWing(0.76, 0.56, 1.75, 0.14, 0.09, matCamoB);
    hStab.scale.x = s; hStab.position.set(0, fY + 0.52, -10.85); tailGrp.add(hStab);
    const endPl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.58), matCamoB);
    endPl.position.set(s * 1.75, fY + 0.56, -10.98); tailGrp.add(endPl);
  }
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.42, fY + 2.72, -13.25);
  const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 10), matTi);
  tHub.rotation.z = Math.PI * 0.5; tailRotor.add(tHub);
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
  const tailMeshes = [tailGrp];

  // 4. 2.5° FORWARD-TILTED 5-BLADE MAIN ROTOR HEAD
  const rotorMount = new THREE.Group();
  rotorMount.position.set(0, fY + 2.48, 0.35);
  rotorMount.rotation.x = 0.044;
  const mainRotor = new THREE.Group();
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.90, 14), matTi);
  mast.position.y = -0.34; mainRotor.add(mast);
  const swash = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.10, 14), matChrome);
  swash.position.y = -0.22; mainRotor.add(swash);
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
  rotorMount.add(mainRotor);
  exteriorGroup.add(rotorMount);

  // 5. RETRACTABLE ARTICULATED OLEO TRICYCLE GEAR (Torque Links, Drag Braces & Bay Doors!)
  const addHindGear = (x, yTop, z, h, wR, dual, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, h * 0.55, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, h * 0.65, 6), matDark);
    brace.position.set(0, -h * 0.30, -0.24); brace.rotation.x = 0.42; g.add(brace);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.05, h * 0.48, 0.48), matBelly);
    door.position.set(x >= 0 ? 0.16 : -0.16, -h * 0.24, 0); g.add(door);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, h * 0.52, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const torque = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.16), matTi);
    torque.position.set(0, -h * 0.66, -0.11); lowerGrp.add(torque);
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
  addHindGear( 0.0,  fY - 0.85,  4.45, 1.20, 0.28, true,  "nose");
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
  const mXArm   = pm._makeXrayMat(moduleXrayMats, "titaniumTub", 0xa855f7, 0x581c87, 0.72, false);
  const mXAmmo  = pm._makeXrayMat(moduleXrayMats, "guns",        0xef4444, 0x7f1d1d, 1.0,  false);
  const mXFuel  = pm._makeXrayMat(moduleXrayMats, "fuelTank",    0x38bdf8, 0x0c4a6e, 0.86, false);
  const mXWingL = pm._makeXrayMat(moduleXrayMats, "wingL",       0x22c55e, 0x14532d, 1.0,  false);
  const mXWingR = pm._makeXrayMat(moduleXrayMats, "wingR",       0x22c55e, 0x14532d, 1.0,  false);
  const mXTail  = pm._makeXrayMat(moduleXrayMats, "tail",        0x22d3ee, 0x155e75, 1.0,  false);
  const mXPilot = pm._makeXrayMat(moduleXrayMats, "pilot",       0xfacc15, 0x713f12, 1.0,  false);

  // Twin Multi-Stage Cutaway TV3-117 Turboshaft Engines
  for (const [sx, mC, mH, mk] of [[0.46, mXCompL, mXHotL, "engineL"], [-0.46, mXCompR, mXHotR, "engineR"]]) {
    const eGrp = new THREE.Group();
    eGrp.position.set(sx, fY + 1.52, 1.25);
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.75, 12, 1, true), mXIntake);
    duct.rotation.x = Math.PI * 0.5; duct.position.z = 1.15; eGrp.add(duct);
    const compRot = new THREE.Group();
    compRot.position.z = 0.95;
    for (let b = 0; b < 8; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.40, 0.024), mC);
      bl.rotation.z = (b / 8) * Math.PI; compRot.add(bl);
    }
    eGrp.add(compRot); xrayRotors.push(compRot);
    const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 1.02, 12), mC);
    comp.rotation.x = Math.PI * 0.5; comp.position.z = 0.30; eGrp.add(comp);
    for (const rz of [0.68, 0.30, -0.08]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 12), mXFrame);
      ring.position.z = rz; eGrp.add(ring);
    }
    const comb = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.92, 12), mH);
    comb.rotation.x = Math.PI * 0.5; comb.position.z = -0.62; eGrp.add(comb);
    xrayHotCores.push({ mesh: comb, modKey: mk });
    internalGroup.add(eGrp);
  }
  // VR-24 Main Gearbox + Mast
  const gbox24 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.88, 14), mXFrame);
  gbox24.position.set(0, fY + 1.50, 0.35); internalGroup.add(gbox24);
  const mast24 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.05, 10), mXFrame);
  mast24.position.set(0, fY + 2.15, 0.35); internalGroup.add(mast24);

  // Open-Top Armored Ti-6Al-4V Titanium Tandem Cockpit Tub Cradle (`titaniumTub`)
  const tubFloor = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 3.85), mXArm);
  tubFloor.position.set(0, fY - 0.14, 4.45); internalGroup.add(tubFloor);
  for (const sx of [-0.56, 0.56]) {
    const tubWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 3.85), mXArm);
    tubWall.position.set(sx, fY + 0.20, 4.45); internalGroup.add(tubWall);
  }
  const tubBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 0.10), mXArm);
  tubBack.position.set(0, fY + 0.24, 2.52); internalGroup.add(tubBack);

  for (const [py, pz] of [[fY + 0.72, 3.25], [fY + 0.34, 5.45]]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.32), mXPilot);
    xp.position.set(0, py, pz); internalGroup.add(xp);
  }

  // Raduga-Sh EO Sensor + 9S475 Guidance Core + Troop-Bay Benches + USPU-24 Ammo Drum & Turret
  const eoX = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), mXSensor);
  eoX.position.set(0.38, fY - 0.78, 6.55); internalGroup.add(eoX);
  const rfX = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.68, 10), mXAvion);
  rfX.rotation.x = Math.PI * 0.5; rfX.position.set(-0.34, fY - 0.76, 6.45); internalGroup.add(rfX);
  for (const sx of [-0.68, 0.68]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.45), mXFrame);
    bench.position.set(sx, fY - 0.18, 0.65); internalGroup.add(bench);
  }

  const ammoDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 12), mXAmmo);
  ammoDrum.rotation.x = Math.PI * 0.5; ammoDrum.position.set(0, fY - 0.52, 5.45); internalGroup.add(ammoDrum);
  const xFeedChute = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.85), mXAmmo);
  xFeedChute.position.set(0, fY - 0.58, 6.18); internalGroup.add(xFeedChute);
  const xGunYaw = new THREE.Group();
  xGunYaw.position.set(gunX, gunY, gunZ);
  const xRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 6, 14), mXAmmo);
  xRing.rotation.x = Math.PI * 0.5; xRing.position.set(0, 0.24, 0); xGunYaw.add(xRing);
  const xGunPitch = new THREE.Group();
  xGunPitch.position.set(0, -0.04, 0.12);
  const xBreech = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.62), mXAmmo);
  xBreech.position.set(0, 0, 0.18); xGunPitch.add(xBreech);
  const xGunBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 1.65, 8), mXAmmo);
  xGunBrl.rotation.x = Math.PI * 0.5; xGunBrl.position.set(0, 0, 1.18); xGunPitch.add(xGunBrl);
  xGunYaw.add(xGunPitch);
  internalGroup.add(xGunYaw);
  gunTurrets[0].xrayYawPivot = xGunYaw;
  gunTurrets[0].xrayPitchPivot = xGunPitch;

  // Bottom-Anchored Draining Main Belly & Rear Fuel Tanks (`fuelVisuals`)
  for (const [fy, fz, fw, fh, fl] of [[fY - 0.42, -0.45, 1.44, 0.50, 2.55], [fY + 0.15, -2.55, 1.05, 0.48, 1.45]]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, fl), mXFuelOut);
    sh.position.set(0, fy, fz); internalGroup.add(sh);
    const flM = new THREE.Mesh(new THREE.BoxGeometry(fw * 0.92, fh * 0.88, fl * 0.92), mXFuel);
    flM.position.set(0, fy, fz); internalGroup.add(flM);
    fuelVisuals.push({ mesh: flM, baseY: fy, fullH: fh * 0.88 });
  }

  for (const [s, mW, arr] of [[1, mXWingL, wingMeshesL], [-1, mXWingR, wingMeshesR]]) {
    const wXGrp = new THREE.Group();
    for (const wz of [0.75, 0.05]) {
      const spMesh = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.11, 0.18), mW);
      spMesh.position.set(s * 1.85, fY + 0.28, wz); spMesh.rotation.z = -s * 0.22; wXGrp.add(spMesh);
    }
    internalGroup.add(wXGrp);
    arr.push(wXGrp);
  }
  const tailXGrp = new THREE.Group();
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 13.0, 8), mXTail);
  tShaft.rotation.x = Math.PI * 0.5; tShaft.position.set(0, fY + 0.86, -6.4); tailXGrp.add(tShaft);
  const intGbx = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.30), mXTail);
  intGbx.position.set(0, fY + 0.80, -12.7); tailXGrp.add(intGbx);
  const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.45, 0.18), mXTail);
  tSpar.position.set(0, fY + 1.85, -13.0); tSpar.rotation.x = -0.35; tailXGrp.add(tSpar);
  internalGroup.add(tailXGrp);
  tailMeshes.push(tailXGrp);

  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 10.6), mXFrame);
  keel.position.set(0, fY - 0.78, 0.2); internalGroup.add(keel);
  for (const [bz, bw, bh] of [[2.2, 0.98, 0.96], [0.0, 0.98, 0.96], [-2.2, 0.88, 0.86], [-4.2, 0.56, 0.50], [-7.2, 0.40, 0.38], [-10.4, 0.28, 0.28]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.032, 6, 16), mXFrame);
    ring.scale.set(bw, bh, 1.0); ring.position.set(0, fY + (bz < -3.5 ? 0.48 : 0.08), bz); internalGroup.add(ring);
  }

  // 8. UPGRADED ARMORED GUNSHIP 3D COCKPIT (ASP-17V Framed HUD, Cyclic, Collective, Pedals, 3D Horizon & Live Health MFD!)
  const matDash = new THREE.MeshLambertMaterial({ color: 0x1e282d });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x263529 });
  const cY = fY + 0.58, cZ = 3.25;
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.44, 0.38), matDash);
  dash.position.set(0, cY + 0.12, cZ + 0.85); root.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.45), matDark);
  glare.position.set(0, cY + 0.36, cZ + 0.83); root.add(glare);

  for (const [py, pz] of [[cY + 0.06, cZ], [fY + 0.18, 5.45]]) {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.40, 0.22), matPilot);
    torso.position.set(0, py, pz); root.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matDark);
    helm.position.set(0, py + 0.36, pz + 0.02); root.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  // Framed ASP-17V Collimated HUD Sight
  const hudGrp = new THREE.Group();
  hudGrp.position.set(0, cY + 0.50, cZ + 0.78); hudGrp.rotation.x = -0.24;
  hudGrp.add(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.22, side: THREE.DoubleSide })));
  for (const hx of [-0.175, 0.175]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.27, 0.016), matTi);
    post.position.set(hx, 0, 0); hudGrp.add(post);
  }
  root.add(hudGrp);

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0, cY - 0.24, cZ + 0.40);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.50, 8), matDark);
  stick.position.y = 0.25; stickPivot.add(stick);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.11, 0.058), matDark);
  grip.position.set(0, 0.50, 0); stickPivot.add(grip);
  root.add(stickPivot);

  const throttlePivot = new THREE.Group();
  throttlePivot.position.set(0.38, cY - 0.20, cZ + 0.12);
  const collBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), matChrome);
  collBar.rotation.x = Math.PI * 0.40; collBar.position.set(0, 0.10, 0.18); throttlePivot.add(collBar);
  root.add(throttlePivot);

  const buildPedal = (px) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, cY - 0.26, cZ + 0.70);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.022), matTi);
    pad.rotation.x = -0.35; pGrp.add(pad);
    root.add(pGrp);
    return pGrp;
  };
  const rudderL = buildPedal(0.16);
  const rudderR = buildPedal(-0.16);

  const horizonBarPivot = new THREE.Group();
  horizonBarPivot.position.set(0, cY + 0.15, cZ + 0.64);
  horizonBarPivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.006), new THREE.MeshBasicMaterial({ color: 0x34d399 })));
  root.add(horizonBarPivot);

  const warnMasterMat = new THREE.MeshBasicMaterial({ color: 0x331010 });
  const warnGearMat   = new THREE.MeshBasicMaterial({ color: 0x22ff88 });
  const mcBox = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.024, 0.018), warnMasterMat);
  mcBox.position.set(0.28, cY + 0.38, cZ + 0.64); root.add(mcBox);
  const grBox = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.024, 0.018), warnGearMat);
  grBox.position.set(-0.28, cY + 0.38, cZ + 0.64); root.add(grBox);

  const dashCv = document.createElement("canvas");
  dashCv.width = 512; dashCv.height = 208;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.39), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.14, cZ + 0.65); dashScr.rotation.y = Math.PI; root.add(dashScr);

  const drawMi24Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#162024"; ctx.fillRect(0, 0, 512, 208);
    ctx.fillStyle = "#08120e"; ctx.fillRect(10, 12, 120, 134);
    ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 2; ctx.strokeRect(10, 12, 120, 134);
    ctx.fillStyle = "#34d399"; ctx.font = "bold 11px monospace"; ctx.textAlign = "left";
    ctx.fillText("USPU-24 GUN", 18, 30);
    ctx.fillText("B-8V20 x4", 18, 48);
    ctx.fillText("SHTURM x4", 18, 66);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(`IAS ${Math.round(p.speedKmh || 0)}`, 18, 92);
    ctx.fillText(`AGL ${Math.round(Math.max(0, p.agl || 0))}m`, 18, 110);
    const fuelPct = p.fuelCapacity ? Math.max(0, Math.min(1, (p.fuel || 0) / p.fuelCapacity)) : 1.0;
    ctx.fillStyle = "#14221c"; ctx.fillRect(18, 122, 102, 14);
    ctx.fillStyle = fuelPct < 0.2 ? "#ef4444" : "#38bdf8"; ctx.fillRect(19, 123, Math.round(100 * fuelPct), 12);

    ctx.save(); ctx.beginPath(); ctx.arc(194, 78, 46, 0, Math.PI * 2); ctx.clip();
    ctx.translate(194, 78); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-36, Math.min(36, -(p.pitch || 0) * 60));
    ctx.fillStyle = "#1d70a2"; ctx.fillRect(-52, -52 + py, 104, 52);
    ctx.fillStyle = "#6e4726"; ctx.fillRect(-52, py, 104, 52);
    ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-48, py); ctx.lineTo(48, py); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(194, 78, 46, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = "#08120e"; ctx.fillRect(252, 12, 122, 134);
    ctx.strokeStyle = "#ef4444"; ctx.strokeRect(252, 12, 122, 134);
    ctx.fillStyle = "#f87171"; ctx.font = "bold 12px monospace"; ctx.textAlign = "left";
    ctx.fillText("ARMED", 264, 34);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`COLL ${Math.round((p.throttle || 0) * 100)}%`, 264, 62);
    ctx.fillText(`V/S ${(p.vy || 0) >= 0 ? "+" : ""}${(p.vy || 0).toFixed(1)}`, 264, 88);
    ctx.fillText("SPO-15 OK", 264, 114);
    ctx.fillText(p.gearDown ? "GEAR DN" : "GEAR UP", 264, 136);

    // Live Top-Down Module Health Diagram
    ctx.fillStyle = "#071014"; ctx.fillRect(384, 12, 118, 134);
    ctx.strokeStyle = "#4d787a"; ctx.lineWidth = 1.8; ctx.strokeRect(384, 12, 118, 134);
    const hpCol = (k) => {
      const m = p.modules && p.modules[k];
      const h = m ? m.hp : 100;
      return h <= 0 ? "#ef4444" : (h < 50 ? "#facc15" : "#22c55e");
    };
    ctx.fillStyle = hpCol("titaniumTub"); ctx.fillRect(437, 26, 12, 28);
    ctx.fillStyle = hpCol("fuelTank"); ctx.fillRect(437, 54, 12, 34);
    ctx.fillStyle = hpCol("wingL"); ctx.fillRect(408, 56, 28, 11);
    ctx.fillStyle = hpCol("wingR"); ctx.fillRect(450, 56, 28, 11);
    ctx.fillStyle = hpCol("tail"); ctx.fillRect(440, 88, 6, 40); ctx.fillRect(426, 118, 34, 6);
    ctx.fillStyle = hpCol("guns"); ctx.fillRect(441, 18, 4, 10);
    ctx.fillStyle = "#94a3b8"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
    ctx.fillText("SYS HEALTH", 443, 140);

    ctx.fillStyle = "#0a1014"; ctx.fillRect(10, 156, 492, 40);
    ctx.fillStyle = "#ef4444"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.fillText("MI-24P HIND-F  •  [LMB] TURRET  •  [RMB] ATGMs  •  [X] X-RAY", 18, 181);
    dashTex.needsUpdate = true;
  };
  drawMi24Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, vy: 0, gearDown: true, fuel: 1, fuelCapacity: 1 });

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
    g.position.set(sideSign * 1.06, fY + 0.48, 0.45);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.20, 1.50), matCharJagged));
    const spM = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.14), matTornSpar);
    spM.position.set(sideSign * 0.35, 0.02, 0.15); spM.rotation.z = -sideSign * 0.28; g.add(spM);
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
    wingLDmg:  buildDecal( 2.2, fY + 0.36, 0.45, 1.6, 1.2, -Math.PI * 0.5, 0, -0.20),
    wingRDmg:  buildDecal(-2.2, fY + 0.36, 0.45, 1.6, 1.2, -Math.PI * 0.5, 0,  0.20),
    engLDmg:   buildDecal( 0.46, fY + 1.98, 1.25, 0.80, 1.5),
    engRDmg:   buildDecal(-0.46, fY + 1.98, 1.25, 0.80, 1.5),
    fuseDmg:   buildDecal( 0.0,  fY + 1.25, -1.8, 1.2, 1.8),
    tailDmg:   buildDecal( 0.0,  fY + 1.06, -9.0, 0.9, 1.5)
  };

  const cockpitRig = {
    tier: "standard",
    stickPivot, throttlePivot, rudderL, rudderR,
    customUpdate: (p, ctrlRoll, ctrlPitch, ctrlYaw) => {
      stickPivot.rotation.z = (ctrlRoll || 0) * 0.28;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.28;
      throttlePivot.rotation.x = -(p.throttle || 0) * 0.45;
      const yv = (ctrlYaw || 0) * 0.06;
      rudderL.position.z = cZ + 0.70 + yv;
      rudderR.position.z = cZ + 0.70 - yv;
      horizonBarPivot.rotation.z = -(p.roll || 0);
      horizonBarPivot.position.y = cY + 0.15 + Math.max(-0.04, Math.min(0.04, -(p.pitch || 0) * 0.09));
      const lowFuel = p.fuelCapacity && ((p.fuel || 0) / p.fuelCapacity) < 0.2;
      const dmgWarn = (p.hp || 100) < (p.maxHp || 100) * 0.75;
      warnMasterMat.color.setHex((lowFuel || dmgWarn) ? 0xff2233 : 0x331010);
      warnGearMat.color.setHex(p.gearDown ? 0x22ff88 : 0x22262a);
      drawMi24Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup,
    props: [], afterburners: [], vtolNozzles: [], vtolDoors: [],
    ailerons: [], elevators: [], rudders: [], airbrakes: [],
    gearLegs, fuelVisuals, xrayRotors, xrayLiftFans: [], xrayHotCores,
    gearGroup, navLightsGroup, pilotBodyMeshes,
    cockpitRig, cockpitEye: { x: 0, y: cY + 0.56, z: cZ + 0.08 },
    cockpitTier: "standard", moduleXrayMats,
    wingMeshesL, wingMeshesR, tailMeshes,
    damageVisuals,
    canopyGlassMat: matGlass, canopyBaseOpacity: matGlass.opacity,
    gunMuzzles: [
      { x: gunX, y: gunY + 0.08, z: 8.42 },
      { x: gunX, y: gunY - 0.08, z: 8.42 }
    ],
    gunTurrets,
    mainRotor, tailRotor, isHelicopter: true
  };
  return root;
};
