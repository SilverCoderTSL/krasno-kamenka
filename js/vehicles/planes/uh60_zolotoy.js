// ============================================================================
// js/vehicles/planes/uh60_zolotoy.js — UH-60Z "BLACKHAWK SOVEREIGN" — MUSEUM-GRADE EDITION
// Western Stealth Metropolitan Tactical Police Gunship (Zolotoy Task Force!):
//  • Multi-station lofted stealth-chined UH-60 fuselage in obsidian/emerald/gold
//    with clean Zolotoy Task Force (ZTF-60) livery decals, wipers, pitots & SATCOM
//  • Sculpted low-profile wraparound Blackhawk canopy + wire-strike cutters (WSPS)
//  • Lofted twin GE T700 turbine nacelles + swept HIRSS IR exhaust diffusers
//  • 4-blade swept-tip main rotor with titanium elastomeric hub, pitch links & bifilars
//  • Lofted tapered tailboom, extruded tall swept tail fin, wide stabilator &
//    SIGNATURE 20° CANTED 4-BLADE TAIL ROTOR!
//  • Extruded ESSS stub wings with gimbaled 6-barrel M134 minigun turrets + Hellfire racks
//  • Chin FLIR/searchlight gimbal, flashing red/blue Zolotoy Police strobes,
//    splayed Blackhawk trailing-arm oleo gear with torque links + aft tailwheel
//  • F-15E-Grade Internal X-Ray [X] Cutaway:
//    - Twin multi-stage cutaway GE T700 turboshafts (intake ducts, spinning xrayRotors,
//      compressor rings, glowing combustion chambers in xrayHotCores & HIRSS exhausts)
//    - Main transmission gearbox + mast + 45° intermediate & 90° canted tail gearboxes
//    - Bottom-anchored draining crashworthy twin main fuel cells (`fuelVisuals`) + outer shells
//    - Chin FLIR core + nose avionics (`flirPod`), SWAT troop-bay benches, ESSS wing spars,
//      articulated X-Ray M134 minigun drives & ammo boxes, keel & 7 tapered bulkheads
//  • Upgraded Modern Western Glass Cockpit (Dual Cyclics, Collective, Rudder Pedals,
//    Center Console, Overhead Switch Panel, Framed HUD, 3D Tilting Horizon Bar,
//    Master Caution LEDs & 640x208 5-MFD Dashboard with Live Module Health Diagram)
//  • Full Exterior Battle Damage Visuals (scorch decals & jagged torn ESSS stubs)
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.uh60_zolotoy = function buildUh60ZolotoyMesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  const makeZtfTex = (isTail = false) => {
    const cv = document.createElement("canvas");
    cv.width = isTail ? 256 : 512;
    cv.height = isTail ? 256 : 128;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (isTail) {
      ctx.strokeStyle = "#10b981"; ctx.lineWidth = 6;
      ctx.strokeRect(26, 40, 204, 108);
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 44px monospace"; ctx.textAlign = "center";
      ctx.fillText("60Z", 128, 102);
      ctx.fillStyle = "#10b981";
      ctx.font = "bold 20px monospace";
      ctx.fillText("ZOLOTOY PD", 128, 134);
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 22px monospace";
      ctx.fillText("ZTF-60", 128, 192);
    } else {
      ctx.fillStyle = "#10b981";
      ctx.font = "bold 38px monospace"; ctx.textAlign = "left";
      ctx.fillText("ZOLOTOY TASK FORCE", 14, 52);
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 24px monospace";
      ctx.fillText("METROPOLITAN AIR • ZTF-60", 16, 90);
    }
    return new THREE.CanvasTexture(cv);
  };

  const matObsid  = new THREE.MeshStandardMaterial({ color: 0x161e27, roughness: 0.32, metalness: 0.46 });
  const matSlate  = new THREE.MeshStandardMaterial({ color: 0x283442, roughness: 0.38, metalness: 0.50 });
  const matEmer   = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x064e3b, emissiveIntensity: 0.28, roughness: 0.28, metalness: 0.36 });
  const matGold   = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.78 });
  const matDark   = new THREE.MeshStandardMaterial({ color: 0x0e1218, roughness: 0.52, metalness: 0.66 });
  const matTi     = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.34, metalness: 0.82 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xdbe6f2, roughness: 0.16, metalness: 0.92 });
  const matBlade  = new THREE.MeshStandardMaterial({ color: 0x1b2128, roughness: 0.42, metalness: 0.48 });
  const matTire   = new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.94 });
  const matGlass  = new THREE.MeshStandardMaterial({
    color: 0x2272a0, emissive: 0x051c2e, emissiveIntensity: 0.44,
    roughness: 0.06, metalness: 0.86, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matFusMark = new THREE.MeshStandardMaterial({
    map: makeZtfTex(false), transparent: true, alphaTest: 0.05,
    roughness: 0.36, metalness: 0.25, polygonOffset: true, polygonOffsetFactor: -2
  });
  const matTailMark = new THREE.MeshStandardMaterial({
    map: makeZtfTex(true), transparent: true, alphaTest: 0.05,
    roughness: 0.36, metalness: 0.25, polygonOffset: true, polygonOffsetFactor: -2
  });
  const matStrobeB = new THREE.MeshBasicMaterial({ color: 0x1ea8ff });
  const matStrobeR = new THREE.MeshBasicMaterial({ color: 0xff1e38 });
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
  const fY = 0.21;

  // 1. SCULPTED LOFTED STEALTH-CHINED UH-60 BLACKHAWK FUSELAGE
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 6.55, fY - 0.54, 0.10, 0.14, 0.12, 0.35],
    [ 5.65, fY - 0.42, 0.78, 0.44, 0.44, 0.38],
    [ 4.45, fY - 0.18, 1.08, 0.68, 0.66, 0.36],
    [ 3.15, fY + 0.02, 1.18, 0.96, 0.84, 0.32],
    [ 0.40, fY + 0.04, 1.20, 0.98, 0.86, 0.30],
    [-2.55, fY + 0.04, 1.14, 0.92, 0.78, 0.28],
    [-4.15, fY + 0.14, 0.78, 0.68, 0.52, 0.22],
    [-5.35, fY + 0.26, 0.48, 0.46, 0.34, 0.15]
  ], 22, matObsid, { zF: 4.90, zR: 2.15, yFloor: fY - 0.34, halfW: 1.08 }));

  // Sculpted Low-Profile Wraparound Blackhawk Canopy + 4-Pane Mullions + Wipers + WSPS Cutters
  exteriorGroup.add(pm._makeSculptedCanopy(4.95, 2.25, fY + 0.16, 1.08, 0.80, matGlass, matObsid, 3));
  for (const mx of [-0.56, 0.0, 0.56]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.08, 6), matObsid);
    post.position.set(mx, fY + 0.52, 4.35 - Math.abs(mx) * 0.24);
    post.rotation.x = -0.68;
    exteriorGroup.add(post);
  }
  const wspsTop = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.34), matTi);
  wspsTop.position.set(0, fY + 1.12, 3.25); wspsTop.rotation.x = -0.35; exteriorGroup.add(wspsTop);
  const wspsBot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.28), matTi);
  wspsBot.position.set(0, fY - 0.92, 4.65); wspsBot.rotation.x = 0.35; exteriorGroup.add(wspsBot);

  // Zolotoy Metropolitan Task Force Livery, Sliding SWAT Doors, Wipers, Pitots & Fast-Rope Bar
  for (const sx of [-1, 1]) {
    const emStripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 6.2), matEmer);
    emStripe.position.set(sx * 1.19, fY - 0.28, 0.25); exteriorGroup.add(emStripe);
    const gdStripe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 5.9), matGold);
    gdStripe.position.set(sx * 1.195, fY - 0.10, 0.25); exteriorGroup.add(gdStripe);
    const livDec = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.72), matFusMark);
    livDec.position.set(sx * 1.22, fY - 0.02, -1.65);
    livDec.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    exteriorGroup.add(livDec);
    const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 1.85), matGlass);
    doorWin.position.set(sx * 1.19, fY + 0.24, 0.35); exteriorGroup.add(doorWin);
    const doorRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 2.55), matTi);
    doorRail.position.set(sx * 1.22, fY + 0.68, -0.55); exteriorGroup.add(doorRail);
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 1.35), matTi);
    step.position.set(sx * 1.26, fY - 0.72, 0.35); exteriorGroup.add(step);
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.40, 0.02), matDark);
    wiper.position.set(sx * 0.36, fY + 0.46, 4.46); wiper.rotation.set(-0.68, 0, sx * 0.22); exteriorGroup.add(wiper);
    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.84, 6), matChrome);
    pitot.rotation.x = Math.PI * 0.5; pitot.position.set(sx * 0.78, fY - 0.34, 5.95); exteriorGroup.add(pitot);
  }
  // External Fast-Rope / Rescue Hoist Arm above Port SWAT Door (+X)
  const hoistArm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.14), matTi);
  hoistArm.position.set(1.36, fY + 0.80, 0.85); exteriorGroup.add(hoistArm);
  const hoistDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.28, 10), matGold);
  hoistDrum.rotation.x = Math.PI * 0.5; hoistDrum.position.set(1.50, fY + 0.80, 0.85); exteriorGroup.add(hoistDrum);

  // Dorsal SATCOM Dome + VHF Blade Antenna
  const satcom = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), matSlate);
  satcom.scale.set(0.85, 0.42, 1.85); satcom.position.set(0, fY + 1.02, -3.15); exteriorGroup.add(satcom);
  const bladeAnt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.26), matSlate);
  bladeAnt.position.set(0, fY + 0.96, -4.45); bladeAnt.rotation.x = -0.24; exteriorGroup.add(bladeAnt);

  // Chin FLIR / Tactical Searchlight Gimbal + Flashing Zolotoy Police LED Strobes!
  const flirMount = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.22, 10), matTi);
  flirMount.position.set(0, fY - 0.80, 5.15); exteriorGroup.add(flirMount);
  const flirBall = new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 12), matDark);
  flirBall.position.set(0, fY - 1.00, 5.15); exteriorGroup.add(flirBall);
  const flirLens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.10, 12), matWhtL);
  flirLens.rotation.x = Math.PI * 0.5; flirLens.position.set(0, fY - 1.00, 5.42); exteriorGroup.add(flirLens);
  const flirIr = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.10, 10), matEmer);
  flirIr.rotation.x = Math.PI * 0.5; flirIr.position.set(0.14, fY - 0.98, 5.38); exteriorGroup.add(flirIr);

  const policeStrobeL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.16), matStrobeB);
  policeStrobeL.position.set(0.72, fY - 0.44, 5.48); exteriorGroup.add(policeStrobeL);
  const policeStrobeR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.16), matStrobeR);
  policeStrobeR.position.set(-0.72, fY - 0.44, 5.48); exteriorGroup.add(policeStrobeR);

  // LOFTED TWIN GE T700 TURBOSHAFT NACELLES + HIRSS IR EXHAUST DIFFUSERS
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 2.65, fY + 1.04, 0.62, 0.24, 0.18, 0.25],
    [ 1.65, fY + 1.18, 0.96, 0.36, 0.24, 0.25],
    [-0.95, fY + 1.16, 0.92, 0.34, 0.24, 0.22],
    [-2.55, fY + 0.96, 0.52, 0.22, 0.18, 0.18]
  ], 18, matSlate));
  for (const sx of [-0.74, 0.74]) {
    const nac = pm._makeLoftedFuselage([
      [ 2.35, fY + 1.16, 0.28, 0.28, 0.28, 0.15],
      [ 0.85, fY + 1.18, 0.36, 0.34, 0.32, 0.15],
      [-1.15, fY + 1.14, 0.32, 0.30, 0.28, 0.15]
    ], 14, matObsid);
    nac.position.x = sx; exteriorGroup.add(nac);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 6, 14), matChrome);
    lip.position.set(sx, fY + 1.16, 2.34); exteriorGroup.add(lip);
    const hirss = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.98), matDark);
    hirss.position.set(sx * 1.48, fY + 1.14, -0.82); hirss.rotation.y = sx * 0.22; hirss.userData.thermalHot = true; exteriorGroup.add(hirss);
    const hLouv = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.28, 0.76), matTi);
    hLouv.position.set(sx * 1.70, fY + 1.14, -0.82); hLouv.rotation.y = sx * 0.22; exteriorGroup.add(hLouv);
  }

  // 2. EXTRUDED ESSS STUB WINGS + 6-BARREL M134 ROTARY MINIGUN TURRETS + QUAD HELLFIRE RACKS
  const wingMeshesL = [], wingMeshesR = [];
  const gunTurrets = [];
  for (const sx of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wing = pm._makeExtrudedWing(1.22, 0.86, 2.25, 0.22, 0.16, matObsid);
    wing.scale.x = sx;
    wing.position.set(sx * 1.02, fY + 0.32, 0.45);
    wGrp.add(wing);
    const wStripe = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.04, 0.16), matEmer);
    wStripe.position.set(sx * 2.10, fY + 0.42, 0.36); wGrp.add(wStripe);

    const mPylon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.95), matDark);
    mPylon.position.set(sx * 1.85, fY + 0.10, 0.45); wGrp.add(mPylon);
    const tYaw = new THREE.Group();
    tYaw.position.set(sx * 1.85, fY - 0.22, 0.50);
    const tCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12), matObsid);
    tCollar.position.set(0, 0.20, 0); tYaw.add(tCollar);
    for (const ux of [-1, 1]) {
      const yokeArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.24), matDark);
      yokeArm.position.set(ux * 0.24, 0.06, 0); tYaw.add(yokeArm);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 8), matGold);
      bolt.rotation.z = Math.PI * 0.5; bolt.position.set(ux * 0.27, -0.02, 0); tYaw.add(bolt);
    }
    const tPitch = new THREE.Group();
    const miniPod = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 1.55, 12), matSlate);
    miniPod.rotation.x = Math.PI * 0.5; tPitch.add(miniPod);
    const spinGroup = new THREE.Group();
    for (let bi = 0; bi < 6; bi++) {
      const ba = (bi / 6) * Math.PI * 2;
      const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.05, 6), matChrome);
      brl.rotation.x = Math.PI * 0.5;
      brl.position.set(Math.cos(ba) * 0.068, Math.sin(ba) * 0.068, 1.12);
      spinGroup.add(brl);
    }
    const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.016, 6, 12), matDark);
    clampRing.position.set(0, 0, 1.48); spinGroup.add(clampRing);
    tPitch.add(spinGroup);
    const mzNode = new THREE.Object3D();
    mzNode.position.set(0, 0, 1.68);
    tPitch.add(mzNode);
    tYaw.add(tPitch);
    wGrp.add(tYaw);
    gunTurrets.push({ yawPivot: tYaw, pitchPivot: tPitch, spinGroup, muzzles: [mzNode], maxAz: 0.45, minEl: -0.62, maxEl: 0.24 });

    const hPylon = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.38, 1.05), matDark);
    hPylon.position.set(sx * 2.88, fY + 0.08, 0.32); wGrp.add(hPylon);
    for (const [hx, hy] of [[-0.12, -0.14], [0.12, -0.14], [-0.12, -0.34], [0.12, -0.34]]) {
      const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 1.72, 10), matDark);
      hf.rotation.x = Math.PI * 0.5; hf.position.set(sx * 2.88 + hx, fY + hy, 0.36); wGrp.add(hf);
      const hfBand = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.12, 10), matGold);
      hfBand.rotation.x = Math.PI * 0.5; hfBand.position.set(sx * 2.88 + hx, fY + hy, 0.92); wGrp.add(hfBand);
      const hfNose = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 6), matGold);
      hfNose.position.set(sx * 2.88 + hx, fY + hy, 1.22); wGrp.add(hfNose);
    }
    exteriorGroup.add(wGrp);
    if (sx > 0) wingMeshesL.push(wGrp); else wingMeshesR.push(wGrp);
  }

  // 3. LOFTED BLACKHAWK TAILBOOM + TALL SWEPT FIN + STABILATOR + 20° CANTED 4-BLADE TAIL ROTOR
  const tailGrp = new THREE.Group();
  tailGrp.add(pm._makeLoftedFuselage([
    [ -4.05, fY + 0.34, 0.54, 0.50, 0.44, 0.20],
    [ -7.15, fY + 0.38, 0.40, 0.38, 0.34, 0.18],
    [-10.25, fY + 0.44, 0.28, 0.30, 0.26, 0.15],
    [-12.45, fY + 0.48, 0.22, 0.24, 0.20, 0.12]
  ], 16, matObsid));
  const tailBand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.55, 14), matEmer);
  tailBand.rotation.x = Math.PI * 0.5; tailBand.position.set(0, fY + 0.43, -9.85); tailGrp.add(tailBand);

  const vFin = pm._makeExtrudedTailFin(1.48, 0.72, 2.85, 1.18, 0.22, matObsid);
  vFin.position.set(0, fY + 0.44, -11.95); tailGrp.add(vFin);
  const finGold = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.26, 0.92), matGold);
  finGold.position.set(0, fY + 2.38, -12.68); tailGrp.add(finGold);
  for (const sx of [-1, 1]) {
    const tDec = new THREE.Mesh(new THREE.PlaneGeometry(1.10, 1.10), matTailMark);
    tDec.position.set(sx * 0.15, fY + 1.55, -12.35);
    tDec.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    tailGrp.add(tDec);
  }

  for (const s of [-1, 1]) {
    const stab = pm._makeExtrudedWing(0.88, 0.68, 2.25, 0.18, 0.10, matSlate);
    stab.scale.x = s; stab.position.set(0, fY + 0.26, -11.85); tailGrp.add(stab);
  }

  const tailRotorTilt = new THREE.Group();
  tailRotorTilt.position.set(-0.38, fY + 2.52, -12.82);
  tailRotorTilt.rotation.z = -0.35;
  const tailRotor = new THREE.Group();
  const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.20, 12), matTi);
  tHub.rotation.z = Math.PI * 0.5; tailRotor.add(tHub);
  for (let b = 0; b < 4; b++) {
    const bw = new THREE.Group();
    bw.rotation.x = (b / 4) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.62, 0.20), matBlade);
    bl.position.y = 0.86; bl.rotation.y = 0.16; bw.add(bl);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.22, 0.21), matEmer);
    tip.position.y = 1.56; tip.rotation.y = 0.16; bw.add(tip);
    tailRotor.add(bw);
  }
  tailRotorTilt.add(tailRotor);
  tailGrp.add(tailRotorTilt);
  exteriorGroup.add(tailGrp);
  const tailMeshes = [tailGrp];

  // 4. 4-BLADE SWEPT-TIP MAIN ROTOR (Elastomeric Hub, Pitch Links, Bifilars & Swept Tips!)
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, fY + 1.98, 0.52);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 14), matTi);
  mast.position.y = -0.28; mainRotor.add(mast);
  const swash = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.09, 14), matChrome);
  swash.position.y = -0.18; mainRotor.add(swash);
  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.24, 16), matDark);
  mainRotor.add(hubCap);
  const bifilar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.22), matTi);
  bifilar.position.y = 0.14; mainRotor.add(bifilar);
  const bifilar2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.95), matTi);
  bifilar2.position.y = 0.14; mainRotor.add(bifilar2);
  for (let b = 0; b < 4; b++) {
    const bw = new THREE.Group();
    bw.rotation.y = (b / 4) * Math.PI * 2;
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.12, 0.65), matTi);
    cuff.position.set(0, 0.02, 0.58); bw.add(cuff);
    const link = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.28, 6), matChrome);
    link.position.set(0.14, -0.09, 0.34); bw.add(link);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.052, 7.65), matBlade);
    blade.position.set(0, 0.02, 4.45); blade.rotation.z = 0.08; bw.add(blade);
    const sweptTip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.054, 0.72), matEmer);
    sweptTip.position.set(-0.08, 0.02, 8.48); sweptTip.rotation.y = -0.34; sweptTip.rotation.z = 0.08; bw.add(sweptTip);
    mainRotor.add(bw);
  }
  exteriorGroup.add(mainRotor);

  // 5. BLACKHAWK TRAILING-ARM MAIN OLEO GEAR + LEVEL AFT TAILWHEEL (With Torque Links & Braces!)
  const addHawkGear = (x, yTop, z, h, wR, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, h * 0.56, 10), matTi);
    arm.position.set(0, -h * 0.28, 0); g.add(arm);
    if (Math.abs(x) > 0.2) {
      const sgn = x > 0 ? 1 : -1;
      const braceIn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.85, 8), matTi);
      braceIn.position.set(-sgn * 0.36, -0.22, 0); braceIn.rotation.z = sgn * 1.05; g.add(braceIn);
    }
    const drag = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, h * 0.58, 6), matDark);
    drag.position.set(0, -h * 0.28, -0.22); drag.rotation.x = 0.40; g.add(drag);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, h * 0.52, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const torque = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.16), matTi);
    torque.position.set(0, -h * 0.66, -0.11); lowerGrp.add(torque);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(wR, wR, 0.28, 16), matTire);
    wh.rotation.z = Math.PI * 0.5; wh.position.set(0, -h, 0); lowerGrp.add(wh);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(wR * 0.50, wR * 0.50, 0.31, 10), matGold);
    hub.rotation.z = Math.PI * 0.5; hub.position.set(0, -h, 0); lowerGrp.add(hub);
    g.add(lowerGrp);
    gearGroup.add(g);
    gearLegs.push({ lowerGrp, role, travel: Math.min(0.28, h * 0.24) });
  };
  addHawkGear( 1.52, fY - 0.62,   2.15, 1.18, 0.36, "left");
  addHawkGear(-1.52, fY - 0.62,   2.15, 1.18, 0.36, "right");
  addHawkGear( 0.0,  fY - 0.20, -11.45, 1.72, 0.24, "nose");

  // 6. NAV LIGHTS
  const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matRedL);
  lRed.position.set(3.25, fY + 0.36, 0.32); navLightsGroup.add(lRed);
  const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matGrnL);
  lGrn.position.set(-3.25, fY + 0.36, 0.32); navLightsGroup.add(lGrn);
  const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matWhtL);
  lTail.position.set(0, fY + 3.25, -13.15); navLightsGroup.add(lTail);
  const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), matRedL);
  lBeacon.position.set(0, fY + 0.92, -4.6); navLightsGroup.add(lBeacon);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };
  wingMeshesL.push(lRed);
  wingMeshesR.push(lGrn);

  // 7. F-15E-GRADE INTERNAL X-RAY [X] CUTAWAY
  const moduleXrayMats = {};
  const mXFrame   = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXIntake  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.24, transparent: true, opacity: 0.32, roughness: 0.25, depthWrite: false });
  const mXFuelOut = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.22, transparent: true, opacity: 0.18, roughness: 0.20, depthWrite: false });

  const mXCompL = pm._makeXrayMat(moduleXrayMats, "engineL",  0xcbd5e1, 0x334155, 1.0,  false);
  const mXHotL  = pm._makeXrayMat(moduleXrayMats, "engineL",  0xf97316, 0xc2410c, 1.0,  true);
  const mXCompR = pm._makeXrayMat(moduleXrayMats, "engineR",  0xcbd5e1, 0x334155, 1.0,  false);
  const mXHotR  = pm._makeXrayMat(moduleXrayMats, "engineR",  0xf97316, 0xc2410c, 1.0,  true);
  const mXFlir  = pm._makeXrayMat(moduleXrayMats, "flirPod",  0x10b981, 0x065f46, 1.0,  false);
  const mXFuel  = pm._makeXrayMat(moduleXrayMats, "fuelTank", 0x38bdf8, 0x0c4a6e, 0.86, false);
  const mXWingL = pm._makeXrayMat(moduleXrayMats, "wingL",    0x22c55e, 0x14532d, 1.0,  false);
  const mXWingR = pm._makeXrayMat(moduleXrayMats, "wingR",    0x22c55e, 0x14532d, 1.0,  false);
  const mXTail  = pm._makeXrayMat(moduleXrayMats, "tail",     0x22d3ee, 0x155e75, 1.0,  false);
  const mXPilot = pm._makeXrayMat(moduleXrayMats, "pilot",    0xfacc15, 0x713f12, 1.0,  false);
  const mXGuns  = pm._makeXrayMat(moduleXrayMats, "guns",     0xef4444, 0x7f1d1d, 1.0,  false);

  // Twin Multi-Stage Cutaway GE T700 Turboshafts
  for (const [sx, mC, mH, mk] of [[0.74, mXCompL, mXHotL, "engineL"], [-0.74, mXCompR, mXHotR, "engineR"]]) {
    const eGrp = new THREE.Group();
    eGrp.position.set(sx, fY + 1.16, 0.55);
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.72, 12, 1, true), mXIntake);
    duct.rotation.x = Math.PI * 0.5; duct.position.z = 1.38; eGrp.add(duct);
    const compRot = new THREE.Group();
    compRot.position.z = 1.15;
    for (let b = 0; b < 8; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.40, 0.022), mC);
      bl.rotation.z = (b / 8) * Math.PI; compRot.add(bl);
    }
    eGrp.add(compRot); xrayRotors.push(compRot);
    const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.98, 12), mC);
    comp.rotation.x = Math.PI * 0.5; comp.position.z = 0.48; eGrp.add(comp);
    for (const rz of [0.85, 0.48, 0.12]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.020, 6, 12), mXFrame);
      ring.position.z = rz; eGrp.add(ring);
    }
    const comb = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.88, 12), mH);
    comb.rotation.x = Math.PI * 0.5; comb.position.z = -0.45; eGrp.add(comb);
    xrayHotCores.push({ mesh: comb, modKey: mk });
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.78, 10), mH);
    exh.rotation.z = sx > 0 ? -Math.PI * 0.36 : Math.PI * 0.36;
    exh.position.set(sx > 0 ? 0.36 : -0.36, 0, -1.05); eGrp.add(exh);
    internalGroup.add(eGrp);
  }

  // Main Transmission Gearbox + Rotor Mast + Tactical FLIR / Avionics Suite (`flirPod`)
  const xTrans = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.55, 0.72, 14), mXFlir);
  xTrans.position.set(0, fY + 1.18, 0.52); internalGroup.add(xTrans);
  const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 6, 14), mXFrame);
  tRing.rotation.x = Math.PI * 0.5; tRing.position.set(0, fY + 1.18, 0.52); internalGroup.add(tRing);
  const xMast = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.92, 10), mXFlir);
  xMast.position.set(0, fY + 1.68, 0.52); internalGroup.add(xMast);
  const xFlirCore = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mXFlir);
  xFlirCore.position.set(0, fY - 0.98, 5.15); internalGroup.add(xFlirCore);
  const xAvion = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.44, 1.35), mXFlir);
  xAvion.position.set(0, fY - 0.35, 4.75); internalGroup.add(xAvion);

  // Bottom-Anchored Draining Crashworthy Twin Main Fuel Cells (`fuelVisuals`)
  for (const sx of [-0.46, 0.46]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.50, 2.35), mXFuelOut);
    sh.position.set(sx, fY - 0.32, -1.35); internalGroup.add(sh);
    const flM = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.44, 2.22), mXFuel);
    flM.position.set(sx, fY - 0.32, -1.35); internalGroup.add(flM);
    fuelVisuals.push({ mesh: flM, baseY: fY - 0.32, fullH: 0.44 });
  }

  // ESSS Dual Wing Spars + Articulated X-Ray M134 Minigun Drives & Ammo Boxes
  for (let wi = 0; wi < 2; wi++) {
    const s = wi === 0 ? -1 : 1;
    const mW = s > 0 ? mXWingL : mXWingR;
    const arr = s > 0 ? wingMeshesL : wingMeshesR;
    const wXGrp = new THREE.Group();
    for (const wz of [0.68, 0.18]) {
      const esssSpar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.11, 0.16), mW);
      esssSpar.position.set(s * 2.08, fY + 0.38, wz); wXGrp.add(esssSpar);
    }
    const ammoBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.55), mXGuns);
    ammoBox.position.set(s * 1.15, fY - 0.20, 0.45); internalGroup.add(ammoBox);
    const xYaw = new THREE.Group();
    xYaw.position.set(s * 1.85, fY - 0.22, 0.50);
    const xPitch = new THREE.Group();
    const gunDrive = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.35, 8), mXGuns);
    gunDrive.rotation.x = Math.PI * 0.5; xPitch.add(gunDrive);
    const xBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.05, 8), mXGuns);
    xBrl.rotation.x = Math.PI * 0.5; xBrl.position.set(0, 0, 1.12); xPitch.add(xBrl);
    xYaw.add(xPitch);
    wXGrp.add(xYaw);
    internalGroup.add(wXGrp);
    arr.push(wXGrp);
    if (gunTurrets[wi]) {
      gunTurrets[wi].xrayYawPivot = xYaw;
      gunTurrets[wi].xrayPitchPivot = xPitch;
    }
  }

  // Tail-Rotor Driveshaft + 45° Intermediate Gearbox + 90° Canted Tail Gearbox + Fin & Stabilator Spars
  const tailXGrp = new THREE.Group();
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 12.4, 8), mXTail);
  tShaft.rotation.x = Math.PI * 0.5; tShaft.position.set(0, fY + 0.68, -5.9); tailXGrp.add(tShaft);
  const intGbx = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.30), mXTail);
  intGbx.position.set(0, fY + 0.62, -12.1); tailXGrp.add(intGbx);
  const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.65, 0.18), mXTail);
  tSpar.position.set(0, fY + 1.82, -12.45); tSpar.rotation.x = -0.38; tailXGrp.add(tSpar);
  const tailGbx = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 10), mXTail);
  tailGbx.rotation.z = Math.PI * 0.5 - 0.35; tailGbx.position.set(-0.18, fY + 2.52, -12.82); tailXGrp.add(tailGbx);
  const stabSpar = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.08, 0.18), mXTail);
  stabSpar.position.set(0, fY + 0.31, -11.95); tailXGrp.add(stabSpar);
  internalGroup.add(tailXGrp);
  tailMeshes.push(tailXGrp);

  // SWAT Troop-Bay Benches + 2 Pilots + 2 Tactical Crew + Keel & 7 Tapered Bulkhead Rings
  for (const sx of [-0.72, 0.72]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.05), mXFrame);
    bench.position.set(sx, fY - 0.36, 0.45); internalGroup.add(bench);
  }
  for (const [px, py, pz] of [[0.44, fY + 0.18, 3.22], [-0.44, fY + 0.18, 3.22], [0.58, fY + 0.05, 0.65], [-0.58, fY + 0.05, 0.65]]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.68, 0.30), mXPilot);
    xp.position.set(px, py, pz); internalGroup.add(xp);
  }
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 12.2), mXFrame);
  keel.position.set(0, fY - 0.68, -1.6); internalGroup.add(keel);
  for (const [bz, bw, bh] of [[2.2, 1.12, 0.84], [0.2, 1.14, 0.86], [-2.0, 1.08, 0.80], [-4.1, 0.72, 0.56], [-7.0, 0.38, 0.36], [-10.0, 0.28, 0.28], [-12.0, 0.22, 0.22]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.030, 6, 16), mXFrame);
    ring.scale.set(bw, bh, 1.0); ring.position.set(0, fY + (bz < -3.5 ? 0.38 : 0.04), bz); internalGroup.add(ring);
  }

  // 8. UPGRADED MODERN WESTERN GLASS COCKPIT (Dual Cyclics, Collective, Pedals, Overhead Panel, Framed HUD, 3D Horizon & 5-MFD Dash!)
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x11161c });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x142620 });
  const cY = fY + 0.04, cZ = 3.22;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.08, 2.0), matSeat);
  floor.position.set(0, cY - 0.30, cZ + 0.30); root.add(floor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.48, 0.42), matSeat);
  dash.position.set(0, cY + 0.14, cZ + 0.96); root.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.05, 0.48), matDark);
  glare.position.set(0, cY + 0.40, cZ + 0.94); root.add(glare);

  const cConsole = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.98), matDark);
  cConsole.position.set(0, cY - 0.18, cZ + 0.40); root.add(cConsole);
  const ovh = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.62), matDark);
  ovh.position.set(0, cY + 0.80, cZ + 0.40); ovh.rotation.x = 0.20; root.add(ovh);
  for (let oi = -2; oi <= 2; oi++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.04), oi === 0 ? matAmbL : matGrnL);
    led.position.set(oi * 0.16, cY + 0.77, cZ + 0.46); root.add(led);
  }

  for (const sx of [0.44, -0.44]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.10, 0.42), matSeat);
    sb.position.set(sx, cY - 0.20, cZ); root.add(sb);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.10), matSeat);
    bk.position.set(sx, cY + 0.14, cZ - 0.20); root.add(bk);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.20), matPilot);
    torso.position.set(sx, cY + 0.06, cZ + 0.02); root.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), matDark);
    helm.position.set(sx, cY + 0.40, cZ + 0.03); root.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  const buildStick = (sx) => {
    const piv = new THREE.Group();
    piv.position.set(sx, cY - 0.22, cZ + 0.38);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.48, 8), matDark);
    st.position.y = 0.24; piv.add(st);
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.055), matDark);
    gr.position.set(0, 0.49, 0); piv.add(gr);
    root.add(piv);
    return piv;
  };
  const stickPivot = buildStick(0.44);
  const stickPivotR = buildStick(-0.44);

  const throttlePivot = new THREE.Group();
  throttlePivot.position.set(0.78, cY - 0.18, cZ + 0.10);
  const collBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), matChrome);
  collBar.rotation.x = Math.PI * 0.40; collBar.position.set(0, 0.10, 0.18); throttlePivot.add(collBar);
  root.add(throttlePivot);

  const buildPedal = (px) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, cY - 0.24, cZ + 0.72);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.022), matTi);
    pad.rotation.x = -0.35; pGrp.add(pad);
    root.add(pGrp);
    return pGrp;
  };
  const rudderL = buildPedal(0.58);
  const rudderR = buildPedal(0.30);

  const hudGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.22),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
  );
  hudGlass.position.set(0.44, cY + 0.50, cZ + 0.86); hudGlass.rotation.x = -0.22; root.add(hudGlass);

  const horizonBarPivot = new THREE.Group();
  horizonBarPivot.position.set(0.44, cY + 0.16, cZ + 0.73);
  horizonBarPivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.006), new THREE.MeshBasicMaterial({ color: 0x34d399 })));
  root.add(horizonBarPivot);

  const warnMasterMat = new THREE.MeshBasicMaterial({ color: 0x331010 });
  const mcBox = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.024, 0.018), warnMasterMat);
  mcBox.position.set(0.64, cY + 0.42, cZ + 0.74); root.add(mcBox);

  const dashCv = document.createElement("canvas");
  dashCv.width = 640; dashCv.height = 208;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(1.80, 0.42), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.15, cZ + 0.74); dashScr.rotation.y = Math.PI; root.add(dashScr);

  const drawUh60Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#080d12"; ctx.fillRect(0, 0, 640, 208);
    const drawMfd = (x, w, title, col) => {
      ctx.fillStyle = "#050a0f"; ctx.fillRect(x, 10, w, 140);
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x, 10, w, 140);
      ctx.fillStyle = col; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(title, x + w * 0.5, 25);
    };
    drawMfd(10, 118, "PFD / ATT", "#10b981");
    ctx.save(); ctx.beginPath(); ctx.rect(14, 30, 110, 112); ctx.clip();
    ctx.translate(69, 86); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-36, Math.min(36, -(p.pitch || 0) * 58));
    ctx.fillStyle = "#0e4d73"; ctx.fillRect(-62, -62 + py, 124, 62);
    ctx.fillStyle = "#2b2118"; ctx.fillRect(-62, py, 124, 62);
    ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-54, py); ctx.lineTo(54, py); ctx.stroke();
    ctx.restore();

    drawMfd(136, 120, "FLIGHT / VSI", "#38bdf8");
    ctx.fillStyle = "#e2f5ff"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.fillText(`IAS ${Math.round(p.speedKmh || 0)}`, 146, 52);
    ctx.fillText(`AGL ${Math.round(Math.max(0, p.agl || 0))}m`, 146, 76);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`V/S ${(p.vy || 0) >= 0 ? "+" : ""}${(p.vy || 0).toFixed(1)}`, 146, 100);
    ctx.fillText(`TRQ ${Math.round((p.throttle || 0) * 100)}%`, 146, 122);
    const fuelPct = p.fuelCapacity ? Math.max(0, Math.min(1, (p.fuel || 0) / p.fuelCapacity)) : 1.0;
    ctx.fillStyle = "#14202b"; ctx.fillRect(144, 132, 104, 12);
    ctx.fillStyle = fuelPct < 0.2 ? "#ef4444" : "#38bdf8"; ctx.fillRect(145, 133, Math.round(102 * fuelPct), 10);

    drawMfd(264, 118, "T700 ENG", "#f59e0b");
    for (let e = 0; e < 2; e++) {
      const bx = 282 + e * 46;
      const eMod = p.modules && p.modules[e === 0 ? "engineL" : "engineR"];
      const eHp = eMod ? (eMod.hp / 100) : 1.0;
      const h = eHp <= 0 ? 0 : Math.round((16 + (p.throttle || 0) * 76) * (0.35 + 0.65 * eHp));
      ctx.fillStyle = "#1e293b"; ctx.fillRect(bx, 38, 28, 92);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : (eHp < 0.5 ? "#facc15" : "#10b981");
      ctx.fillRect(bx, 130 - h, 28, h);
      ctx.fillStyle = "#fde68a"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(eHp <= 0 ? "XX" : `E${e + 1}`, bx + 14, 144);
    }

    drawMfd(390, 114, "ZOLOTOY TAC", "#10b981");
    ctx.fillStyle = "#34d399"; ctx.font = "bold 11px monospace"; ctx.textAlign = "left";
    ctx.fillText("FLIR: LOCK", 398, 52);
    ctx.fillText("M134: ARMED", 398, 76);
    ctx.fillText("AGM-114 x8", 398, 100);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("STROBE: ON", 398, 126);

    // Live Top-Down Module Health Diagram
    drawMfd(512, 118, "SYS HEALTH", "#10b981");
    const hpCol = (k) => {
      const m = p.modules && p.modules[k];
      const h = m ? m.hp : 100;
      return h <= 0 ? "#ef4444" : (h < 50 ? "#facc15" : "#22c55e");
    };
    ctx.fillStyle = hpCol("fuelTank"); ctx.fillRect(565, 38, 12, 56);
    ctx.fillStyle = hpCol("flirPod"); ctx.beginPath(); ctx.arc(571, 64, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hpCol("wingL"); ctx.fillRect(540, 58, 24, 11);
    ctx.fillStyle = hpCol("wingR"); ctx.fillRect(578, 58, 24, 11);
    ctx.fillStyle = hpCol("tail"); ctx.fillRect(568, 94, 6, 44); ctx.fillRect(552, 128, 38, 6);
    ctx.fillStyle = hpCol("guns"); ctx.fillRect(548, 54, 5, 16); ctx.fillRect(589, 54, 5, 16);

    ctx.fillStyle = "#041612"; ctx.fillRect(10, 158, 620, 40);
    ctx.fillStyle = "#34d399"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.fillText("UH-60Z BLACKHAWK SOVEREIGN  •  ZOLOTOY TASK FORCE  •  [X] X-RAY", 18, 183);
    dashTex.needsUpdate = true;
  };
  drawUh60Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, vy: 0, fuel: 1, fuelCapacity: 1 });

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
    g.position.set(sideSign * 1.18, fY + 0.36, 0.45);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 1.15), matCharJagged));
    const spM = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.14), matTornSpar);
    spM.position.set(sideSign * 0.30, 0.02, 0.10); g.add(spM);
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
    wingLDmg:  buildDecal( 2.1, fY + 0.44, 0.40, 1.4, 1.0),
    wingRDmg:  buildDecal(-2.1, fY + 0.44, 0.40, 1.4, 1.0),
    engLDmg:   buildDecal( 0.74, fY + 1.54, 0.55, 0.80, 1.5),
    engRDmg:   buildDecal(-0.74, fY + 1.54, 0.55, 0.80, 1.5),
    fuseDmg:   buildDecal( 0.0,  fY + 1.08, -1.6, 1.2, 1.8),
    tailDmg:   buildDecal( 0.0,  fY + 0.82, -8.5, 1.0, 1.5)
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
      rudderL.position.z = cZ + 0.72 + yv;
      rudderR.position.z = cZ + 0.72 - yv;
      horizonBarPivot.rotation.z = -(p.roll || 0);
      horizonBarPivot.position.y = cY + 0.16 + Math.max(-0.04, Math.min(0.04, -(p.pitch || 0) * 0.09));
      const lowFuel = p.fuelCapacity && ((p.fuel || 0) / p.fuelCapacity) < 0.2;
      const dmgWarn = (p.hp || 100) < (p.maxHp || 100) * 0.75;
      warnMasterMat.color.setHex((lowFuel || dmgWarn) ? 0xff2233 : 0x331010);
      const fl = (Math.floor(performance.now() * 0.008) % 2) === 0;
      matStrobeB.color.setHex(fl ? 0x1ea8ff : 0x082238);
      matStrobeR.color.setHex(!fl ? 0xff1e38 : 0x380810);
      drawUh60Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup,
    props: [], afterburners: [], vtolNozzles: [], vtolDoors: [],
    ailerons: [], elevators: [], rudders: [], airbrakes: [],
    gearLegs, fuelVisuals, xrayRotors, xrayLiftFans: [], xrayHotCores,
    gearGroup, navLightsGroup, pilotBodyMeshes,
    cockpitRig, cockpitEye: { x: 0.44, y: cY + 0.52, z: cZ + 0.08 },
    cockpitTier: "modern", moduleXrayMats,
    wingMeshesL, wingMeshesR, tailMeshes,
    damageVisuals,
    canopyGlassMat: matGlass, canopyBaseOpacity: matGlass.opacity,
    gunMuzzles: [
      { x:  1.85, y: fY - 0.18, z: 2.18 },
      { x: -1.85, y: fY - 0.18, z: 2.18 }
    ],
    gunTurrets,
    mainRotor, tailRotor, isHelicopter: true
  };
  return root;
};
