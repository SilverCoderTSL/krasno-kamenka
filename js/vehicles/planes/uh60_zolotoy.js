// ============================================================================
// js/vehicles/planes/uh60_zolotoy.js — UH-60Z "BLACKHAWK SOVEREIGN"
// Western Stealth Metropolitan Tactical Police Gunship (Zolotoy Task Force!)
// Museum-Grade Sculpted Lofted Airframe:
//  • Multi-station lofted stealth-chined UH-60 fuselage in obsidian/emerald/gold
//  • Sculpted low-profile wraparound Blackhawk canopy + wire-strike cutters
//  • Lofted twin GE T700 turbine nacelles + swept HIRSS IR exhaust diffusers
//  • 4-blade swept-tip main rotor with titanium elastomeric hub & bifilar weights
//  • Lofted tapered tailboom, extruded tall swept tail fin, wide stabilator &
//    SIGNATURE 20° CANTED 4-BLADE TAIL ROTOR!
//  • Extruded ESSS stub wings with 6-barrel M134 minigun pods + Hellfire racks
//  • Chin FLIR/searchlight gimbal, flashing red/blue Zolotoy Police strobes,
//    splayed Blackhawk trailing-arm oleo gear + aft tailwheel, X-Ray cutaway &
//    modern Western glass cockpit!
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
  const matStrobeB = new THREE.MeshBasicMaterial({ color: 0x1ea8ff });
  const matStrobeR = new THREE.MeshBasicMaterial({ color: 0xff1e38 });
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
  const fY = 0.21;

  // 1. SCULPTED LOFTED STEALTH-CHINED UH-60 BLACKHAWK FUSELAGE!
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

  // Sculpted Low-Profile Wraparound Blackhawk Canopy + 4-Pane Mullions + Wire-Strike Cutters!
  exteriorGroup.add(pm._makeSculptedCanopy(4.95, 2.25, fY + 0.16, 1.08, 0.80, matGlass, matObsid, 3));
  for (const mx of [-0.56, 0.0, 0.56]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.08, 6), matObsid);
    post.position.set(mx, fY + 0.52, 4.35 - Math.abs(mx) * 0.24);
    post.rotation.x = -0.68;
    exteriorGroup.add(post);
  }
  // Upper & lower wire-strike protection system (WSPS) cutters
  const wspsTop = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.34), matTi);
  wspsTop.position.set(0, fY + 1.12, 3.25); wspsTop.rotation.x = -0.35; exteriorGroup.add(wspsTop);
  const wspsBot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.28), matTi);
  wspsBot.position.set(0, fY - 0.92, 4.65); wspsBot.rotation.x = 0.35; exteriorGroup.add(wspsBot);

  // Zolotoy Metropolitan Task Force Emerald-Gold Livery Stripes + Sliding SWAT Doors!
  for (const sx of [-1, 1]) {
    const emStripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 6.2), matEmer);
    emStripe.position.set(sx * 1.19, fY - 0.28, 0.25);
    exteriorGroup.add(emStripe);
    const gdStripe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 5.9), matGold);
    gdStripe.position.set(sx * 1.195, fY - 0.10, 0.25);
    exteriorGroup.add(gdStripe);
    // Recessed sliding SWAT door frame + dark-tinted window + external grab rail
    const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 1.85), matGlass);
    doorWin.position.set(sx * 1.19, fY + 0.24, 0.35);
    exteriorGroup.add(doorWin);
    const doorRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 2.55), matTi);
    doorRail.position.set(sx * 1.22, fY + 0.68, -0.55);
    exteriorGroup.add(doorRail);
    // Boarding step under SWAT door
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 1.35), matTi);
    step.position.set(sx * 1.26, fY - 0.72, 0.35);
    exteriorGroup.add(step);
  }

  // Chin FLIR / Tactical Searchlight Gimbal + Flashing Zolotoy Police LED Strobes!
  const flirMount = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.22, 10), matTi);
  flirMount.position.set(0, fY - 0.80, 5.15); exteriorGroup.add(flirMount);
  const flirBall = new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 12), matDark);
  flirBall.position.set(0, fY - 1.00, 5.15); exteriorGroup.add(flirBall);
  const flirLens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.10, 12), matWhtL);
  flirLens.rotation.x = Math.PI * 0.5; flirLens.position.set(0, fY - 1.00, 5.42); exteriorGroup.add(flirLens);

  const policeStrobeL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.16), matStrobeB);
  policeStrobeL.position.set(0.72, fY - 0.44, 5.48); exteriorGroup.add(policeStrobeL);
  const policeStrobeR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.16), matStrobeR);
  policeStrobeR.position.set(-0.72, fY - 0.44, 5.48); exteriorGroup.add(policeStrobeR);

  // LOFTED TWIN GE T700 TURBOSHAFT NACELLES + HIRSS IR EXHAUST DIFFUSERS!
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
    // Swept HIRSS exhaust diffuser
    const hirss = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.98), matDark);
    hirss.position.set(sx * 1.48, fY + 1.14, -0.82);
    hirss.rotation.y = sx * 0.22;
    hirss.userData.thermalHot = true;
    exteriorGroup.add(hirss);
  }

  // 2. EXTRUDED ESSS STUB WINGS + 6-BARREL M134 ROTARY MINIGUN PODS + QUAD HELLFIRE RACKS!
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

    // Custom articulated yoke-and-cradle gimbaled 6-barrel M134 rotary minigun turret on inboard station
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
    miniPod.rotation.x = Math.PI * 0.5;
    tPitch.add(miniPod);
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

    // Quad AGM-114 Hellfire rack on outboard station
    const hPylon = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.38, 1.05), matDark);
    hPylon.position.set(sx * 2.88, fY + 0.08, 0.32); wGrp.add(hPylon);
    for (const [hx, hy] of [[-0.12, -0.14], [0.12, -0.14], [-0.12, -0.34], [0.12, -0.34]]) {
      const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 1.72, 10), matDark);
      hf.rotation.x = Math.PI * 0.5;
      hf.position.set(sx * 2.88 + hx, fY + hy, 0.36); wGrp.add(hf);
      const hfBand = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.12, 10), matGold);
      hfBand.rotation.x = Math.PI * 0.5;
      hfBand.position.set(sx * 2.88 + hx, fY + hy, 0.92); wGrp.add(hfBand);
      const hfNose = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 6), matGold);
      hfNose.position.set(sx * 2.88 + hx, fY + hy, 1.22); wGrp.add(hfNose);
    }
    exteriorGroup.add(wGrp);
    if (sx > 0) wingMeshesL.push(wGrp); else wingMeshesR.push(wGrp);
  }

  // 3. LOFTED BLACKHAWK TAILBOOM + EXTRUDED TALL SWEPT FIN + STABILATOR + SIGNATURE 20° CANTED 4-BLADE TAIL ROTOR!
  const tailGrp = new THREE.Group();
  tailGrp.add(pm._makeLoftedFuselage([
    [ -4.05, fY + 0.34, 0.54, 0.50, 0.44, 0.20],
    [ -7.15, fY + 0.38, 0.40, 0.38, 0.34, 0.18],
    [-10.25, fY + 0.44, 0.28, 0.30, 0.26, 0.15],
    [-12.45, fY + 0.48, 0.22, 0.24, 0.20, 0.12]
  ], 16, matObsid));
  const tailBand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.55, 14), matEmer);
  tailBand.rotation.x = Math.PI * 0.5; tailBand.position.set(0, fY + 0.43, -9.85); tailGrp.add(tailBand);

  // Tall Swept Extruded Blackhawk Tail Fin + Tail Police Strobe
  const vFin = pm._makeExtrudedTailFin(1.48, 0.72, 2.85, 1.18, 0.22, matObsid);
  vFin.position.set(0, fY + 0.44, -11.95);
  tailGrp.add(vFin);
  const finGold = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.26, 0.92), matGold);
  finGold.position.set(0, fY + 2.38, -12.68); tailGrp.add(finGold);

  // Wide Low-Mounted Extruded Stabilator
  for (const s of [-1, 1]) {
    const stab = pm._makeExtrudedWing(0.88, 0.68, 2.25, 0.18, 0.10, matSlate);
    stab.scale.x = s;
    stab.position.set(0, fY + 0.26, -11.85);
    tailGrp.add(stab);
  }

  // SIGNATURE BLACKHAWK 20° CANTED 4-BLADE TAIL ROTOR (Provides extra vertical lift & stealth acoustic profile!)
  const tailRotorTilt = new THREE.Group();
  tailRotorTilt.position.set(-0.38, fY + 2.52, -12.82);
  tailRotorTilt.rotation.z = -0.35; // 20° upward cant!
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

  // 4. 4-BLADE SWEPT-TIP MAIN ROTOR (Elastomeric Titanium Hub + Bifilar Vibration Absorbers + Swept Tips!)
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
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.052, 7.65), matBlade);
    blade.position.set(0, 0.02, 4.45); blade.rotation.z = 0.08; bw.add(blade);
    // Signature Blackhawk 20° swept-back acoustic blade tip!
    const sweptTip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.054, 0.72), matEmer);
    sweptTip.position.set(-0.08, 0.02, 8.48);
    sweptTip.rotation.y = -0.34;
    sweptTip.rotation.z = 0.08;
    bw.add(sweptTip);
    mainRotor.add(bw);
  }
  exteriorGroup.add(mainRotor);

  // 5. SIGNATURE BLACKHAWK TRAILING-ARM MAIN OLEO GEAR + LEVEL AFT TAILWHEEL!
  const addHawkGear = (x, yTop, z, h, wR, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, h * 0.56, 10), matTi);
    arm.position.set(0, -h * 0.28, 0);
    g.add(arm);
    if (Math.abs(x) > 0.2) {
      const sgn = x > 0 ? 1 : -1;
      const braceIn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.85, 8), matTi);
      braceIn.position.set(-sgn * 0.36, -0.22, 0);
      braceIn.rotation.z = sgn * 1.05;
      g.add(braceIn);
    }
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, h * 0.52, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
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

  // 7. INTERNAL X-RAY [X] CUTAWAY (Live HP-Colored Modules: Twin GE T700 Engines, Transmission, FLIR Suite, ESSS Spars, Minigun Drives & Fuel!)
  const moduleXrayMats = {};
  const xrayHotCores = [];
  const mXFrame = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXEngL  = pm._makeXrayMat(moduleXrayMats, "engineL",  0xf97316, 0xc2410c, 1.0, true);
  const mXEngR  = pm._makeXrayMat(moduleXrayMats, "engineR",  0xf97316, 0xc2410c, 1.0, true);
  const mXFlir  = pm._makeXrayMat(moduleXrayMats, "flirPod",  0x10b981, 0x065f46, 1.0, false);
  const mXFuel  = pm._makeXrayMat(moduleXrayMats, "fuelTank", 0x38bdf8, 0x0c4a6e, 0.86, false);
  const mXWingL = pm._makeXrayMat(moduleXrayMats, "wingL",    0x22c55e, 0x14532d, 1.0, false);
  const mXWingR = pm._makeXrayMat(moduleXrayMats, "wingR",    0x22c55e, 0x14532d, 1.0, false);
  const mXTail  = pm._makeXrayMat(moduleXrayMats, "tail",     0x22d3ee, 0x155e75, 1.0, false);
  const mXPilot = pm._makeXrayMat(moduleXrayMats, "pilot",    0xfacc15, 0x713f12, 1.0, false);
  const mXGuns  = pm._makeXrayMat(moduleXrayMats, "guns",     0xef4444, 0x7f1d1d, 1.0, false);

  for (const [sx, mE, mk] of [[0.74, mXEngL, "engineL"], [-0.74, mXEngR, "engineR"]]) {
    const t700 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 2.05, 12), mE);
    t700.rotation.x = Math.PI * 0.5; t700.position.set(sx, fY + 1.16, 0.55); internalGroup.add(t700);
    xrayHotCores.push({ mesh: t700, modKey: mk });
  }
  const xTrans = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.55, 0.72, 14), mXFlir);
  xTrans.position.set(0, fY + 1.18, 0.52); internalGroup.add(xTrans);
  const xFlirCore = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mXFlir);
  xFlirCore.position.set(0, fY - 0.98, 5.15); internalGroup.add(xFlirCore);
  const xAvion = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.44, 1.35), mXFlir);
  xAvion.position.set(0, fY - 0.35, 4.75); internalGroup.add(xAvion);
  const xFuel = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.46, 2.35), mXFuel);
  xFuel.position.set(0, fY - 0.32, -1.25); internalGroup.add(xFuel);
  for (let wi = 0; wi < 2; wi++) {
    const s = wi === 0 ? -1 : 1;
    const mW = s > 0 ? mXWingL : mXWingR;
    const esssSpar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 0.20), mW);
    esssSpar.position.set(s * 2.08, fY + 0.38, 0.45); internalGroup.add(esssSpar);
    const xYaw = new THREE.Group();
    xYaw.position.set(s * 1.85, fY - 0.22, 0.50);
    const xPitch = new THREE.Group();
    const gunDrive = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.35, 8), mXGuns);
    gunDrive.rotation.x = Math.PI * 0.5; xPitch.add(gunDrive);
    const xBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.05, 8), mXGuns);
    xBrl.rotation.x = Math.PI * 0.5; xBrl.position.set(0, 0, 1.12); xPitch.add(xBrl);
    xYaw.add(xPitch);
    internalGroup.add(xYaw);
    if (gunTurrets[wi]) {
      gunTurrets[wi].xrayYawPivot = xYaw;
      gunTurrets[wi].xrayPitchPivot = xPitch;
    }
  }
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 12.6, 8), mXTail);
  tShaft.rotation.x = Math.PI * 0.5; tShaft.position.set(0, fY + 0.68, -6.1); internalGroup.add(tShaft);
  const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.65, 0.18), mXTail);
  tSpar.position.set(0, fY + 1.82, -12.45); tSpar.rotation.x = -0.38; internalGroup.add(tSpar);
  for (const px of [0.44, -0.44]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.68, 0.30), mXPilot);
    xp.position.set(px, fY + 0.18, 3.22); internalGroup.add(xp);
  }
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 8.2), mXFrame);
  keel.position.set(0, fY - 0.68, 0.2); internalGroup.add(keel);

  // 8. MODERN WESTERN GLASS COCKPIT (4x Digital MFDs + Tactical Emerald/Cyan HUD!)
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x11161c });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x142620 });
  const cY = fY + 0.04, cZ = 3.22;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.08, 2.0), matSeat);
  floor.position.set(0, cY - 0.30, cZ + 0.30); root.add(floor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.48, 0.42), matSeat);
  dash.position.set(0, cY + 0.14, cZ + 0.96); root.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.05, 0.48), matDark);
  glare.position.set(0, cY + 0.40, cZ + 0.94); root.add(glare);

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

  const dashCv = document.createElement("canvas");
  dashCv.width = 512; dashCv.height = 192;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.42), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.15, cZ + 0.74);
  dashScr.rotation.y = Math.PI;
  root.add(dashScr);

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.44, cY - 0.22, cZ + 0.38);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.50, 8), matDark);
  stick.position.y = 0.25; stickPivot.add(stick);
  root.add(stickPivot);

  const drawUh60Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#080d12"; ctx.fillRect(0, 0, 512, 192);
    const drawMfd = (x, title, col) => {
      ctx.fillStyle = "#050a0f"; ctx.fillRect(x, 10, 116, 126);
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x, 10, 116, 126);
      ctx.fillStyle = col; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(title, x + 58, 25);
    };
    drawMfd(10, "PFD / ATT", "#10b981");
    ctx.save(); ctx.beginPath(); ctx.rect(14, 30, 108, 98); ctx.clip();
    ctx.translate(68, 79); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-34, Math.min(34, -(p.pitch || 0) * 58));
    ctx.fillStyle = "#0e4d73"; ctx.fillRect(-62, -62 + py, 124, 62);
    ctx.fillStyle = "#2b2118"; ctx.fillRect(-62, py, 124, 62);
    ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-54, py); ctx.lineTo(54, py); ctx.stroke();
    ctx.restore();

    drawMfd(134, "FLIGHT / VSI", "#38bdf8");
    ctx.fillStyle = "#e2f5ff"; ctx.font = "bold 14px monospace"; ctx.textAlign = "left";
    ctx.fillText(`IAS ${Math.round(p.speedKmh || 0)}`, 144, 54);
    ctx.fillText(`AGL ${Math.round(Math.max(0, p.agl || 0))}m`, 144, 80);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`V/S ${(p.vy || 0) >= 0 ? "+" : ""}${(p.vy || 0).toFixed(1)}`, 144, 106);
    ctx.fillText(`TRQ ${Math.round((p.throttle || 0) * 100)}%`, 144, 126);

    drawMfd(258, "T700 ENG", "#f59e0b");
    for (let e = 0; e < 2; e++) {
      const bx = 278 + e * 44;
      const h = Math.round(14 + (p.throttle || 0) * 68);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(bx, 38, 26, 82);
      ctx.fillStyle = "#10b981"; ctx.fillRect(bx, 120 - h, 26, h);
      ctx.fillStyle = "#fde68a"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(`E${e + 1}`, bx + 13, 132);
    }

    drawMfd(382, "ZOLOTOY TAC", "#10b981");
    ctx.fillStyle = "#34d399"; ctx.font = "bold 11px monospace"; ctx.textAlign = "left";
    ctx.fillText("FLIR: LOCK", 390, 50);
    ctx.fillText("M134: ARMED", 390, 72);
    ctx.fillText("AGM-114 x8", 390, 94);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("STROBE: ON", 390, 118);

    ctx.fillStyle = "#041612"; ctx.fillRect(10, 144, 492, 38);
    ctx.fillStyle = "#34d399"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
    ctx.fillText("UH-60Z BLACKHAWK SOVEREIGN  •  ZOLOTOY METROPOLITAN TASK FORCE", 18, 168);
    dashTex.needsUpdate = true;
  };
  drawUh60Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, vy: 0 });

  const cockpitRig = {
    tier: "modern",
    stickPivot,
    customUpdate: (p, ctrlRoll, ctrlPitch) => {
      stickPivot.rotation.z = (ctrlRoll || 0) * 0.28;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.28;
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
    gearLegs, fuelVisuals: [], xrayRotors: [], xrayLiftFans: [], xrayHotCores,
    gearGroup, navLightsGroup, pilotBodyMeshes,
    cockpitRig, cockpitEye: { x: 0.44, y: cY + 0.52, z: cZ + 0.08 },
    cockpitTier: "modern", moduleXrayMats,
    wingMeshesL, wingMeshesR, tailMeshes: [tailGrp],
    damageVisuals: {},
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
