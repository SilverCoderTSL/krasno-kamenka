// ============================================================================
// js/vehicles/planes/mi24.js — MIL Mi-24P "HIND-F" SOVIET ASSAULT GUNSHIP
// Accurate High-Detail Remodel:
//  • Iconic faceted tandem armored glasshouse (flat laminated anti-glint front
//    windscreens + curved armored side blister doors on Gunner & Pilot stations)
//  • Narrow chined "Crocodile" armored nose, chin Raduga-Sh EO targeting dome,
//    9S475 Shturm RF command pod, DUAS air-data mast & pitot boom
//  • Starboard fixed twin-barrel 30mm GSh-30-2K autocannon with cooling shroud,
//    recoil buffers & exact gunMuzzles fire origin!
//  • Twin PZU dust-separator mushroom intake domes, EVU IR exhaust suppressors,
//    dorsal oil cooler & ASO-2V flare dispenser cassettes along tailboom
//  • 12° anhedral extruded stub wings with 4x B-8V20/UB-32 rocket pods +
//    4x wingtip 9M114 Shturm ATGMs + 2.5° forward-tilted 5-blade main rotor!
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
  const matCamoC  = new THREE.MeshStandardMaterial({ color: 0x625a40, roughness: 0.54, metalness: 0.24 }); // Soviet Afghan-era tan-olive accent
  const matBelly  = new THREE.MeshStandardMaterial({ color: 0x7298b0, roughness: 0.44, metalness: 0.26 }); // Classic Soviet pale-blue underside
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

  const gearLegs = [];
  const pilotBodyMeshes = [];
  const fY = 0.27;

  // 1. ACCURATE CHINED "CROCODILE" ARMORED FUSELAGE (Narrow tapered nose -> armored troop bay -> upswept tail junction)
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

  // Classic Soviet Pale-Blue Belly Fairing + Disruptive Camo Dorsal Bands
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 7.10, fY - 0.54, 0.46, 0.08, 0.20, 0.22],
    [ 3.80, fY - 0.72, 0.86, 0.12, 0.26, 0.18],
    [-1.80, fY - 0.76, 0.94, 0.12, 0.26, 0.18],
    [-4.20, fY - 0.40, 0.50, 0.10, 0.18, 0.10]
  ], 16, matBelly));

  // ICONIC MI-24P FACETED TANDEM ARMORED GLASSHOUSE (Flat laminated bulletproof front windscreens + curved side blisters!)
  const addFacetedCanopy = (zFront, zRear, yBase, halfW, height) => {
    const grp = new THREE.Group();
    // Curved armored side blister glazing
    grp.add(pm._makeSculptedCanopy(zFront - 0.45, zRear, yBase, halfW, height, matGlass, matCamoB, 2));
    // Flat laminated anti-glint front armored glass windscreen pane!
    const fPane = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.18, height * 0.96, 0.05), matGlass);
    fPane.position.set(0, yBase + height * 0.44, zFront - 0.38);
    fPane.rotation.x = -0.52;
    grp.add(fPane);
    // Heavy armored windscreen frame posts + brow + wiper
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.065, height * 1.02, 0.08), matCamoB);
      post.position.set(sx * halfW * 0.58, yBase + height * 0.44, zFront - 0.38);
      post.rotation.x = -0.52;
      grp.add(post);
    }
    const brow = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.24, 0.08, 0.12), matCamoB);
    brow.position.set(0, yBase + height * 0.86, zFront - 0.62);
    grp.add(brow);
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.02, height * 0.55, 0.02), matDark);
    wiper.position.set(0.08, yBase + height * 0.36, zFront - 0.30);
    wiper.rotation.set(-0.52, 0, -0.25);
    grp.add(wiper);
    exteriorGroup.add(grp);
  };
  addFacetedCanopy(7.42, 4.45, fY + 0.10, 0.68, 0.70); // Forward WSO / Gunner Armored Glasshouse
  addFacetedCanopy(4.85, 2.02, fY + 0.56, 0.78, 0.80); // Elevated Pilot Armored Glasshouse

  // Under-nose Raduga-Sh Optical Targeting Dome + 9S475 Shturm RF Guidance Radome + DUAS Air-Data Mast!
  const eoPod = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), matCamoB);
  eoPod.scale.set(1.0, 0.95, 1.32); eoPod.position.set(0.38, fY - 0.78, 6.55); exteriorGroup.add(eoPod);
  const eoWin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), matGlass);
  eoWin.rotation.x = Math.PI * 0.5; eoWin.position.set(0.38, fY - 0.78, 6.90); exteriorGroup.add(eoWin);
  const rfPod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.78, 12), matDark);
  rfPod.rotation.x = Math.PI * 0.5; rfPod.position.set(-0.34, fY - 0.76, 6.45); exteriorGroup.add(rfPod);
  const rfCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 12), matCamoC);
  rfCone.rotation.x = Math.PI * 0.5; rfCone.position.set(-0.34, fY - 0.76, 7.02); exteriorGroup.add(rfCone);
  // Signature Mi-24 DUAS air-data sensor mast & nose pitot boom
  const duasBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 1.45, 6), matChrome);
  duasBoom.rotation.x = Math.PI * 0.5; duasBoom.position.set(0.34, fY - 0.20, 8.95); exteriorGroup.add(duasBoom);
  const duasHead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), matDark);
  duasHead.position.set(0.34, fY - 0.20, 9.65); exteriorGroup.add(duasHead);

  // ICONIC MI-24V USPU-24 CHIN BALL TURRET (Dedicated armored chin turret ring + slotted ball + spinning 4-barrel rotary gun!)
  const gunX = 0, gunY = fY - 0.64, gunZ = 6.72;
  const chinRing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.16, 16), matBelly);
  chinRing.position.set(gunX, gunY + 0.34, gunZ); exteriorGroup.add(chinRing);
  const chinCollar = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 18), matDark);
  chinCollar.rotation.x = Math.PI * 0.5; chinCollar.position.set(gunX, gunY + 0.26, gunZ); exteriorGroup.add(chinCollar);

  const gunTurretYaw = new THREE.Group();
  gunTurretYaw.position.set(gunX, gunY, gunZ);
  // Spherical USPU-24 armored chin ball housing + vertical elevation slot + side trunnion caps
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

  // LOFTED DORSAL TWIN TV3-117 ENGINE COWLING + PZU DUST-SEPARATOR MUSHROOMS + EVU IR EXHAUST SUPPRESSORS!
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
    // Boxy EVU IR Exhaust Suppressors flanking the engine bay
    const evu = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.50, 1.25), matDark);
    evu.position.set(sx * 2.15, fY + 1.38, -0.45); evu.userData.thermalHot = true; exteriorGroup.add(evu);
    const evuLouv = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.38, 0.18), matTi);
    evuLouv.position.set(sx * 2.15, fY + 1.38, -1.10); exteriorGroup.add(evuLouv);
  }
  // Dorsal oil-cooler intake + side armored troop doors + portholes + ASO-2V flare dispenser cassettes!
  const oilScoop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 0.78), matDark);
  oilScoop.position.set(0, fY + 1.98, -1.45); exteriorGroup.add(oilScoop);
  for (const sx of [-1, 1]) {
    for (const wz of [1.22, 0.32]) {
      const tw = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.44), matGlass);
      tw.position.set(sx * 1.07, fY + 0.18, wz); exteriorGroup.add(tw);
    }
    // ASO-2V Countermeasure Flare Dispenser Cassettes along rear fuselage flanks!
    const flareBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 1.15), matTi);
    flareBox.position.set(sx * 0.88, fY + 0.08, -3.55); exteriorGroup.add(flareBox);
  }

  // 2. ICONIC 12° ANHEDRAL EXTRUDED STUB WEAPON WINGS (Anchored at x=0 -> ZERO gap!) + 4x B-8V20 ROCKET PODS + 4x 9M114 SHTURM ATGMs!
  const wingMeshesL = [], wingMeshesR = [];
  for (const sx of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wPivot = new THREE.Group();
    wPivot.position.set(0, fY + 0.68, 0.45);
    wPivot.rotation.z = -sx * 0.22; // Iconic 12° Hind anhedral droop!
    const wing = pm._makeExtrudedWing(1.88, 1.12, 3.68, 0.42, 0.18, matCamoA);
    wing.scale.x = sx;
    wPivot.add(wing);
    wGrp.add(wPivot);

    // 2x B-8V20 / UB-32 Rocket Pods under each wing with sway braces & dark rocket tubes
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

    // Wingtip Dual 9M114 Shturm ATGM Launch Tubes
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

  // 3. LOFTED TAILBOOM + EXTRUDED SWEPT TAIL PYLON + STABILIZER WITH ENDPLATES + 3-BLADE PORT TAIL ROTOR!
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

  // 4. 2.5° FORWARD-TILTED 5-BLADE MAIN ROTOR HEAD (Mast, Swashplate, 5 Pitch Links, Flapping Hinges & Airfoil Blades!)
  const rotorMount = new THREE.Group();
  rotorMount.position.set(0, fY + 2.48, 0.35);
  rotorMount.rotation.x = 0.044; // Authentic 2.5° forward mast tilt!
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

  // 5. RETRACTABLE ARTICULATED OLEO TRICYCLE GEAR (All 3 tires flush at -2.05m!)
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
    eng.rotation.x = Math.PI * 0.5; eng.position.set(sx, fY + 1.52, 1.25); internalGroup.add(eng);
    xrayHotCores.push({ mesh: eng, modKey: mk });
  }
  const tiTub = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.82, 3.8), mXArm);
  tiTub.position.set(0, fY + 0.15, 4.45); internalGroup.add(tiTub);
  for (const [py, pz] of [[fY + 0.72, 3.25], [fY + 0.34, 5.45]]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.32), mXPilot);
    xp.position.set(0, py, pz); internalGroup.add(xp);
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
  const fTank = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.52, 2.85), mXFuel);
  fTank.position.set(0, fY - 0.38, -0.65); internalGroup.add(fTank);
  for (const [s, mW] of [[1, mXWingL], [-1, mXWingR]]) {
    const spMesh = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.12, 0.22), mW);
    spMesh.position.set(s * 1.85, fY + 0.28, 0.45); spMesh.rotation.z = -s * 0.22; internalGroup.add(spMesh);
  }
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 13.0, 8), mXTail);
  tShaft.rotation.x = Math.PI * 0.5; tShaft.position.set(0, fY + 0.86, -6.4); internalGroup.add(tShaft);
  const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.45, 0.18), mXTail);
  tSpar.position.set(0, fY + 1.85, -13.0); tSpar.rotation.x = -0.35; internalGroup.add(tSpar);
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 9.2), mXFrame);
  keel.position.set(0, fY - 0.78, 0.4); internalGroup.add(keel);

  // 8. ARMORED GUNSHIP 3D COCKPIT (Elevated Pilot Seat + ASP-17V HUD Sight + Live Gunship Dash!)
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

  const dashCv = document.createElement("canvas");
  dashCv.width = 384; dashCv.height = 192;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.38), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.14, cZ + 0.65); dashScr.rotation.y = Math.PI; root.add(dashScr);

  const hudGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.26),
    new THREE.MeshBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  hudGlass.position.set(0, cY + 0.50, cZ + 0.78); hudGlass.rotation.x = -0.24; root.add(hudGlass);

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0, cY - 0.24, cZ + 0.40);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.50, 8), matDark);
  stick.position.y = 0.25; stickPivot.add(stick); root.add(stickPivot);

  const drawMi24Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#162024"; ctx.fillRect(0, 0, 384, 192);
    ctx.fillStyle = "#08120e"; ctx.fillRect(10, 12, 120, 118);
    ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 2; ctx.strokeRect(10, 12, 120, 118);
    ctx.fillStyle = "#34d399"; ctx.font = "bold 12px monospace"; ctx.textAlign = "left";
    ctx.fillText("GSh-30-2K", 18, 32);
    ctx.fillText("B-8V20 x4", 18, 52);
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
    ctx.fillText("MI-24P HIND-F  •  [LMB] 30MM  •  [RMB] ATGMs", 18, 165);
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
    gunMuzzles: [
      { x: gunX, y: gunY + 0.08, z: 8.42 },
      { x: gunX, y: gunY - 0.08, z: 8.42 }
    ],
    gunTurrets,
    mainRotor, tailRotor, isHelicopter: true
  };
  return root;
};
