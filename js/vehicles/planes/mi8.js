// ============================================================================
// js/vehicles/planes/mi8.js — MIL Mi-8MT "HIP" UTILITY HELICOPTER — MUSEUM-GRADE EDITION
//  • Multi-station lofted oval fuselage + recessed cockpit bay + clean rescue livery
//  • Sculpted panoramic greenhouse canopy + chin observation glazing + wipers & pitots
//  • Lofted dorsal TV3-117 turbine doghouse, twin PZU dust-separator intakes & exhausts
//  • Lofted tapered tailboom with driveshaft spine, swept vertical fin & 3-blade tail rotor
//  • Detailed 5-blade main rotor head (mast, swashplate, pitch links, hinges & dampers)
//  • F-15E-Grade Internal X-Ray [X] Cutaway:
//    - Twin multi-stage cutaway TV3-117 turboshafts (intake ducts, spinning xrayRotors,
//      compressor rings, glowing combustion chambers in xrayHotCores & exhaust ducts)
//    - VR-14 planetary main gearbox + oil cooler fan + 45° intermediate & 90° tail gearboxes
//    - Bottom-anchored draining external teardrop sponsons + dorsal header tank (`fuelVisuals`)
//    - Full structural skeleton (keel, dorsal spine, 8 tapered bulkheads, cabin troop benches)
//  • Upgraded Soviet Turquoise Flight Deck (Dual Cyclics, Collective, Pedals, Center Console,
//    Overhead Switch Panel, 3D Tilting Horizon Bar, Warning LEDs & Live Module Health MFD)
//  • Full Exterior Battle Damage Visuals (scorch decals on fuselage, engines & tailboom)
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.mi8 = function buildMi8Mesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  const makeRescueTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 128;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = "#d9383a";
    ctx.font = "bold 40px monospace"; ctx.textAlign = "left";
    ctx.fillText("KK-08 RESCUE", 16, 54);
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 24px monospace";
    ctx.fillText("ARCTIC SAR • MI-8MT", 18, 92);
    // Red rescue cross badge
    ctx.fillStyle = "#ffffff"; ctx.fillRect(426, 22, 62, 62);
    ctx.fillStyle = "#d9383a";
    ctx.fillRect(449, 30, 16, 46);
    ctx.fillRect(434, 45, 46, 16);
    return new THREE.CanvasTexture(cv);
  };

  const matBody    = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.30, metalness: 0.28 });
  const matBodyAlt = new THREE.MeshStandardMaterial({ color: 0xb4c0cc, roughness: 0.38, metalness: 0.34 });
  const matBelly   = new THREE.MeshStandardMaterial({ color: 0x8a97a6, roughness: 0.40, metalness: 0.38 });
  const matRed     = new THREE.MeshStandardMaterial({ color: 0xd9383a, roughness: 0.34, metalness: 0.28 });
  const matDark    = new THREE.MeshStandardMaterial({ color: 0x1a2028, roughness: 0.54, metalness: 0.65 });
  const matTi      = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.34, metalness: 0.82 });
  const matChrome  = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.16, metalness: 0.92 });
  const matBlade   = new THREE.MeshStandardMaterial({ color: 0x262e36, roughness: 0.44, metalness: 0.46 });
  const matTipYel  = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const matTire    = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
  const matGlass   = new THREE.MeshStandardMaterial({
    color: 0x38bdf8, emissive: 0x07263d, emissiveIntensity: 0.38,
    roughness: 0.06, metalness: 0.82, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matLivery  = new THREE.MeshStandardMaterial({
    map: makeRescueTex(), transparent: true, alphaTest: 0.05,
    roughness: 0.35, metalness: 0.15, polygonOffset: true, polygonOffsetFactor: -2
  });
  const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matAmbL    = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  navLightsGroup.visible = false;
  exteriorGroup.add(gearGroup);
  root.add(navLightsGroup);

  const gearLegs = [], fuelVisuals = [], xrayRotors = [], xrayHotCores = [];
  const pilotBodyMeshes = [];
  const fY = 0.30;

  // 1. SCULPTED MULTI-STATION LOFTED MI-8MT FUSELAGE
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 5.95, fY - 0.36, 0.12, 0.16, 0.14, 0.05],
    [ 5.45, fY - 0.24, 0.78, 0.58, 0.58, 0.08],
    [ 4.65, fY - 0.04, 1.18, 0.88, 0.86, 0.10],
    [ 3.65, fY + 0.05, 1.32, 1.18, 1.04, 0.10],
    [ 2.10, fY + 0.06, 1.36, 1.24, 1.08, 0.10],
    [-1.20, fY + 0.06, 1.36, 1.24, 1.08, 0.10],
    [-3.15, fY + 0.08, 1.24, 1.16, 0.96, 0.08],
    [-4.55, fY + 0.24, 0.92, 0.88, 0.62, 0.04],
    [-5.55, fY + 0.44, 0.58, 0.56, 0.36, 0.00]
  ], 24, matBody, { zF: 5.25, zR: 2.35, yFloor: fY - 0.34, halfW: 1.22 }));

  // Sculpted Panoramic Mi-8 Greenhouse Canopy + Mullions + Chin Glazing + Wipers
  exteriorGroup.add(pm._makeSculptedCanopy(5.38, 2.35, fY + 0.20, 1.18, 0.94, matGlass, matDark, 3));
  for (const mx of [-0.62, 0.0, 0.62]) {
    const mull = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.15, 6), matDark);
    mull.position.set(mx, fY + 0.62, 4.78 - Math.abs(mx) * 0.28);
    mull.rotation.x = -0.58;
    exteriorGroup.add(mull);
  }
  for (const sx of [-0.52, 0.52]) {
    const chinWin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.62), matGlass);
    chinWin.position.set(sx, fY - 0.38, 4.95);
    chinWin.rotation.x = 0.42; chinWin.rotation.y = sx * 0.28;
    exteriorGroup.add(chinWin);
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 0.02), matDark);
    wiper.position.set(sx * 0.72, fY + 0.55, 4.88);
    wiper.rotation.set(-0.58, 0, sx * 0.20);
    exteriorGroup.add(wiper);
  }
  for (const sx of [-0.42, 0.42]) {
    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.78, 6), matChrome);
    pitot.rotation.x = Math.PI * 0.5;
    pitot.position.set(sx * 1.65, fY - 0.20, 5.85);
    exteriorGroup.add(pitot);
  }
  // External Rescue Hoist Winch above Port Sliding Door (+X)
  const winchArm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.10, 0.14), matTi);
  winchArm.position.set(1.52, fY + 0.92, 2.05); exteriorGroup.add(winchArm);
  const winchDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.32, 10), matRed);
  winchDrum.rotation.x = Math.PI * 0.5; winchDrum.position.set(1.66, fY + 0.92, 2.05); exteriorGroup.add(winchDrum);

  // Arctic Rescue Red Cheatline, Livery Decal, Porthole Windows & External Teardrop Sponsons
  for (const sx of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 6.9), matRed);
    stripe.position.set(sx * 1.35, fY - 0.16, 0.35); exteriorGroup.add(stripe);
    const pinStripe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.07, 6.6), matBodyAlt);
    pinStripe.position.set(sx * 1.355, fY + 0.04, 0.35); exteriorGroup.add(pinStripe);
    const livDec = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.85), matLivery);
    livDec.position.set(sx * 1.39, fY + 0.84, -0.55);
    livDec.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    exteriorGroup.add(livDec);
    if (sx > 0) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 2.35), matTi);
      rail.position.set(1.38, fY + 0.78, 1.35); exteriorGroup.add(rail);
    }
    for (let wi = 0; wi < 5; wi++) {
      const wz = 2.15 - wi * 1.18;
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 6, 14), matChrome);
      bezel.rotation.y = Math.PI * 0.5; bezel.position.set(sx * 1.35, fY + 0.34, wz); exteriorGroup.add(bezel);
      const win = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 14), matGlass);
      win.rotation.z = Math.PI * 0.5; win.position.set(sx * 1.34, fY + 0.34, wz); exteriorGroup.add(win);
    }
    const tank = pm._makeLoftedFuselage([
      [ 2.45, fY - 0.78, 0.05, 0.06, 0.06, 0.0],
      [ 1.95, fY - 0.78, 0.34, 0.36, 0.36, 0.0],
      [-1.35, fY - 0.78, 0.34, 0.36, 0.36, 0.0],
      [-1.95, fY - 0.78, 0.06, 0.07, 0.07, 0.0]
    ], 16, matBelly);
    tank.position.x = sx * 1.50; exteriorGroup.add(tank);
    for (const sz of [1.2, 0.25, -0.75]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.022, 6, 14), matDark);
      strap.position.set(sx * 1.50, fY - 0.78, sz); exteriorGroup.add(strap);
    }
    const tankNose = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), matRed);
    tankNose.scale.set(0.9, 0.9, 1.1); tankNose.position.set(sx * 1.50, fY - 0.78, 2.08); exteriorGroup.add(tankNose);
  }

  // 2. LOFTED DORSAL TWIN TV3-117 TURBINE DOGHOUSE + PZU DUST-SEPARATOR INTAKES + TITANIUM EXHAUSTS
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 3.45, fY + 1.32, 0.55, 0.28, 0.22, 0.15],
    [ 2.75, fY + 1.48, 0.84, 0.44, 0.32, 0.18],
    [ 0.85, fY + 1.56, 0.92, 0.50, 0.34, 0.18],
    [-1.45, fY + 1.50, 0.82, 0.44, 0.30, 0.15],
    [-3.15, fY + 1.24, 0.48, 0.28, 0.22, 0.10]
  ], 18, matBodyAlt));

  for (const sx of [-0.46, 0.46]) {
    const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.33, 0.78, 14), matDark);
    intake.rotation.x = Math.PI * 0.5; intake.position.set(sx, fY + 1.54, 3.22); exteriorGroup.add(intake);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), matRed);
    dome.scale.set(1.0, 1.0, 0.72); dome.position.set(sx, fY + 1.54, 3.60); exteriorGroup.add(dome);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.042, 8, 16), matChrome);
    lip.position.set(sx, fY + 1.54, 3.56); exteriorGroup.add(lip);
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.92, 12), matTi);
    exh.rotation.set(Math.PI * 0.5, 0, sx > 0 ? -0.58 : 0.58);
    exh.position.set(sx * 1.98, fY + 1.52, -0.15); exh.userData.thermalHot = true; exteriorGroup.add(exh);
    const exhInner = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.20, 10), matDark);
    exhInner.rotation.set(Math.PI * 0.5, 0, sx > 0 ? -0.58 : 0.58);
    exhInner.position.set(sx * 2.18, fY + 1.52, -0.45); exteriorGroup.add(exhInner);
  }
  const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.75), matDark);
  cooler.position.set(0, fY + 1.98, -1.35); exteriorGroup.add(cooler);

  // 3. LOFTED TAPERED TAILBOOM + DRIVESHAFT SPINE + EXTRUDED FIN & STABILIZER + 3-BLADE TAIL ROTOR
  const tailGrp = new THREE.Group();
  tailGrp.add(pm._makeLoftedFuselage([
    [ -4.30, fY + 0.52, 0.62, 0.60, 0.56, 0.0],
    [ -6.80, fY + 0.56, 0.50, 0.48, 0.46, 0.0],
    [-10.20, fY + 0.60, 0.36, 0.36, 0.34, 0.0],
    [-13.05, fY + 0.64, 0.24, 0.26, 0.24, 0.0]
  ], 18, matBody));
  const shaftTunnel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 8.6), matBodyAlt);
  shaftTunnel.position.set(0, fY + 1.06, -8.55); tailGrp.add(shaftTunnel);
  const boomBand = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.37, 0.72, 16), matRed);
  boomBand.rotation.x = Math.PI * 0.5; boomBand.position.set(0, fY + 0.61, -10.8); tailGrp.add(boomBand);

  const vFin = pm._makeExtrudedTailFin(1.42, 0.76, 2.38, 0.78, 0.22, matRed);
  vFin.position.set(0, fY + 0.64, -12.65); tailGrp.add(vFin);
  const tailSkid = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 6), matTi);
  tailSkid.position.set(0, fY - 0.06, -12.25); tailSkid.rotation.x = 0.42; tailGrp.add(tailSkid);
  const skidShoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.42), matDark);
  skidShoe.position.set(0, fY - 0.62, -12.52); tailGrp.add(skidShoe);

  for (const s of [-1, 1]) {
    const hStab = pm._makeExtrudedWing(0.72, 0.56, 1.55, 0.08, 0.09, matBodyAlt);
    hStab.scale.x = s; hStab.position.set(0, fY + 0.60, -10.65); tailGrp.add(hStab);
  }
  const antBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.55, 6), matChrome);
  antBar.rotation.x = Math.PI * 0.5; antBar.position.set(0, fY + 0.14, -7.8); tailGrp.add(antBar);

  const tailGearbox = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.42, 12), matTi);
  tailGearbox.rotation.z = Math.PI * 0.5; tailGearbox.position.set(0.24, fY + 2.55, -13.18); tailGrp.add(tailGearbox);
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.46, fY + 2.55, -13.18);
  const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 10), matChrome);
  tHub.rotation.z = Math.PI * 0.5; tailRotor.add(tHub);
  for (let b = 0; b < 3; b++) {
    const bw = new THREE.Group();
    bw.rotation.x = (b / 3) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.68, 0.19), matBlade);
    bl.position.y = 0.88; bl.rotation.y = 0.16; bw.add(bl);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.24, 0.20), matTipYel);
    tip.position.y = 1.62; tip.rotation.y = 0.16; bw.add(tip);
    tailRotor.add(bw);
  }
  tailGrp.add(tailRotor);
  exteriorGroup.add(tailGrp);
  const tailMeshes = [tailGrp];

  // 4. DETAILED 5-BLADE MAIN ROTOR HEAD
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, fY + 2.48, 0.85);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.92, 14), matTi);
  mast.position.y = -0.34; mainRotor.add(mast);
  const swash = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.10, 14), matChrome);
  swash.position.y = -0.22; mainRotor.add(swash);
  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.28, 16), matDark);
  mainRotor.add(hubCap);
  const hubDome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), matRed);
  hubDome.scale.set(1.0, 0.48, 1.0); hubDome.position.y = 0.16; mainRotor.add(hubDome);
  for (let b = 0; b < 5; b++) {
    const bw = new THREE.Group();
    bw.rotation.y = (b / 5) * Math.PI * 2;
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.65), matTi);
    hinge.position.set(0, 0.02, 0.62); bw.add(hinge);
    const link = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 6), matChrome);
    link.position.set(0.14, -0.10, 0.36); bw.add(link);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.052, 8.65), matBlade);
    blade.position.set(0, 0.02, 4.95); blade.rotation.z = 0.08; bw.add(blade);
    const tipBand = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.058, 0.52), matTipYel);
    tipBand.position.set(0, 0.02, 9.05); tipBand.rotation.z = 0.08; bw.add(tipBand);
    mainRotor.add(bw);
  }
  exteriorGroup.add(mainRotor);

  // 5. ARTICULATED OLEO TRICYCLE LANDING GEAR
  const addHeliGear = (x, yTop, z, h, wR, dual, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, h * 0.56, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    if (Math.abs(x) > 0.2) {
      const sgn = x > 0 ? 1 : -1;
      const braceIn = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 1.05, 8), matTi);
      braceIn.position.set(-sgn * 0.44, -0.22, 0); braceIn.rotation.z = sgn * 1.08; g.add(braceIn);
    }
    const dragBrace = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, h * 0.62, 8), matDark);
    dragBrace.position.set(0, -h * 0.28, -0.24); dragBrace.rotation.x = 0.42; g.add(dragBrace);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, h * 0.52, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const torque = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.18), matTi);
    torque.position.set(0, -h * 0.68, -0.12); lowerGrp.add(torque);
    const offs = dual ? [-0.22, 0.22] : [0];
    for (const ox of offs) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(wR, wR, 0.28, 16), matTire);
      wh.rotation.z = Math.PI * 0.5; wh.position.set(ox, -h, 0); lowerGrp.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(wR * 0.50, wR * 0.50, 0.31, 10), matChrome);
      hub.rotation.z = Math.PI * 0.5; hub.position.set(ox, -h, 0); lowerGrp.add(hub);
    }
    g.add(lowerGrp);
    gearGroup.add(g);
    gearLegs.push({ lowerGrp, role, travel: Math.min(0.32, h * 0.25) });
  };
  addHeliGear( 0.0,  fY - 0.92,  3.72, 1.12, 0.32, true,  "nose");
  addHeliGear( 1.92, fY - 0.78, -0.35, 1.16, 0.42, false, "left");
  addHeliGear(-1.92, fY - 0.78, -0.35, 1.16, 0.42, false, "right");

  // 5B. EXTERNAL BELLY CARGO HOIST HOOK & DYNAMIC 4-STRAP UNDERSLUNG SLING RIG (MAX 35T)
  const slingAttachPos = new THREE.Vector3(0, fY - 1.08, 0.65);
  const hookMount = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.56), matTi);
  hookMount.position.set(0, fY - 0.96, 0.65); exteriorGroup.add(hookMount);
  const hookShackle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 8, 14), matAmbL);
  hookShackle.position.copy(slingAttachPos); exteriorGroup.add(hookShackle);

  const slingGroup = new THREE.Group();
  slingGroup.visible = false;
  const matCable = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.78 });
  const matStrap = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55, metalness: 0.25 });
  const unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
  const mainCable = new THREE.Mesh(unitCylGeo, matCable);
  slingGroup.add(mainCable);
  const spreaderRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 16), matTi);
  spreaderRing.rotation.x = Math.PI * 0.5;
  slingGroup.add(spreaderRing);
  const straps = [];
  for (let si = 0; si < 4; si++) {
    const st = new THREE.Mesh(unitCylGeo, matStrap);
    slingGroup.add(st);
    straps.push(st);
  }
  root.add(slingGroup);
  const slingRig = { group: slingGroup, attachLocal: slingAttachPos, mainCable, spreaderRing, straps };

  // 6. AVIATION NAV LIGHTS
  const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), matRedL);
  lRed.position.set(1.62, fY - 0.52, 1.95); navLightsGroup.add(lRed);
  const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), matGrnL);
  lGrn.position.set(-1.62, fY - 0.52, 1.95); navLightsGroup.add(lGrn);
  const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), matWhtL);
  lTail.position.set(0, fY + 2.95, -13.45); navLightsGroup.add(lTail);
  const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), matRedL);
  lBeacon.position.set(0, fY + 1.25, -4.65); navLightsGroup.add(lBeacon);
  const lNose = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), matWhtL);
  lNose.position.set(0, fY - 0.88, 5.25); navLightsGroup.add(lNose);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };

  // 7. F-15E-GRADE INTERNAL X-RAY [X] CUTAWAY
  const moduleXrayMats = {};
  const mXFrame   = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXIntake  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.24, transparent: true, opacity: 0.32, roughness: 0.25, depthWrite: false });
  const mXFuelOut = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.22, transparent: true, opacity: 0.18, roughness: 0.20, depthWrite: false });
  const mXAvion   = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.48, metalness: 0.55, roughness: 0.35 });

  const mXCompL = pm._makeXrayMat(moduleXrayMats, "engineL",     0xcbd5e1, 0x334155, 1.0,  false);
  const mXHotL  = pm._makeXrayMat(moduleXrayMats, "engineL",     0xf97316, 0xc2410c, 1.0,  true);
  const mXCompR = pm._makeXrayMat(moduleXrayMats, "engineR",     0xcbd5e1, 0x334155, 1.0,  false);
  const mXHotR  = pm._makeXrayMat(moduleXrayMats, "engineR",     0xf97316, 0xc2410c, 1.0,  true);
  const mXGear  = pm._makeXrayMat(moduleXrayMats, "vr14Gearbox", 0xfacc15, 0x854d0e, 1.0,  false);
  const mXFuel  = pm._makeXrayMat(moduleXrayMats, "fuelTank",    0x38bdf8, 0x0c4a6e, 0.86, false);
  const mXTail  = pm._makeXrayMat(moduleXrayMats, "tail",        0x22d3ee, 0x155e75, 1.0,  false);
  const mXWingL = pm._makeXrayMat(moduleXrayMats, "wingL",       0x22c55e, 0x14532d, 1.0,  false);
  const mXWingR = pm._makeXrayMat(moduleXrayMats, "wingR",       0x22c55e, 0x14532d, 1.0,  false);
  const mXPilot = pm._makeXrayMat(moduleXrayMats, "pilot",       0xfacc15, 0x713f12, 1.0,  false);

  // Twin Multi-Stage Cutaway TV3-117 Turboshaft Engines
  for (const [sx, mC, mH, mk] of [[0.46, mXCompL, mXHotL, "engineL"], [-0.46, mXCompR, mXHotR, "engineR"]]) {
    const eGrp = new THREE.Group();
    eGrp.position.set(sx, fY + 1.52, 1.85);
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.78, 12, 1, true), mXIntake);
    duct.rotation.x = Math.PI * 0.5; duct.position.z = 1.25; eGrp.add(duct);
    const compRot = new THREE.Group();
    compRot.position.z = 1.05;
    for (let b = 0; b < 8; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.025), mC);
      bl.rotation.z = (b / 8) * Math.PI; compRot.add(bl);
    }
    eGrp.add(compRot); xrayRotors.push(compRot);
    const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 1.05, 12), mC);
    comp.rotation.x = Math.PI * 0.5; comp.position.z = 0.35; eGrp.add(comp);
    for (const rz of [0.75, 0.35, -0.05]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.020, 6, 12), mXFrame);
      ring.position.z = rz; eGrp.add(ring);
    }
    const comb = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.95, 12), mH);
    comb.rotation.x = Math.PI * 0.5; comb.position.z = -0.62; eGrp.add(comb);
    xrayHotCores.push({ mesh: comb, modKey: mk });
    internalGroup.add(eGrp);
  }

  // VR-14 Main Planetary Gearbox + Oil Cooler Fan + Rotor Mast
  const gbox = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.98, 14), mXGear);
  gbox.position.set(0, fY + 1.55, 0.85); internalGroup.add(gbox);
  const gRing = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.05, 6, 16), mXFrame);
  gRing.rotation.x = Math.PI * 0.5; gRing.position.set(0, fY + 1.55, 0.85); internalGroup.add(gRing);
  const xMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.15, 10), mXGear);
  xMast.position.set(0, fY + 2.25, 0.85); internalGroup.add(xMast);
  const coolFan = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 12), mXGear);
  coolFan.rotation.x = Math.PI * 0.5; coolFan.position.set(0, fY + 1.65, -0.75); internalGroup.add(coolFan);

  // Structural Transmission Deck Beams (`wingL` / `wingR`)
  const ribL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 0.26), mXWingL);
  ribL.position.set(0.62, fY + 1.15, 0.85); internalGroup.add(ribL);
  const ribR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 0.26), mXWingR);
  ribR.position.set(-0.62, fY + 1.15, 0.85); internalGroup.add(ribR);

  // Tail-Rotor Driveshaft + 45° Intermediate Gearbox + 90° Tail Gearbox + Vertical Fin Spar
  const tailXGrp = new THREE.Group();
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 13.4, 8), mXTail);
  tShaft.rotation.x = Math.PI * 0.5; tShaft.position.set(0, fY + 0.96, -6.1); tailXGrp.add(tShaft);
  const intBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.34), mXTail);
  intBox.position.set(0, fY + 0.88, -12.7); tailXGrp.add(intBox);
  const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.15, 0.18), mXTail);
  tSpar.position.set(0, fY + 1.78, -12.95); tSpar.rotation.x = -0.32; tailXGrp.add(tSpar);
  const tailGbx = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.36, 10), mXTail);
  tailGbx.rotation.z = Math.PI * 0.5; tailGbx.position.set(0.12, fY + 2.55, -13.18); tailXGrp.add(tailGbx);
  internalGroup.add(tailXGrp);
  tailMeshes.push(tailXGrp);

  // Bottom-Anchored Draining External Teardrop Fuel Sponsons + Dorsal Header Tank (`fuelVisuals`)
  for (const sx of [-1.48, 1.48]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 3.15), mXFuelOut);
    sh.position.set(sx, fY - 0.78, 0.25); internalGroup.add(sh);
    const flM = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.50, 3.00), mXFuel);
    flM.position.set(sx, fY - 0.78, 0.25); internalGroup.add(flM);
    fuelVisuals.push({ mesh: flM, baseY: fY - 0.78, fullH: 0.50 });
  }
  const topFuelSh = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.38, 1.90), mXFuelOut);
  topFuelSh.position.set(0, fY + 1.02, -0.95); internalGroup.add(topFuelSh);
  const topFuelFl = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.32, 1.80), mXFuel);
  topFuelFl.position.set(0, fY + 1.02, -0.95); internalGroup.add(topFuelFl);
  fuelVisuals.push({ mesh: topFuelFl, baseY: fY + 1.02, fullH: 0.32 });

  // Troop Cabin Interior Benches & Cargo Floor Grid + Nose Avionics + 3-Crew X-Ray (Captain, Co-Pilot, Flight Eng)
  for (const sx of [-0.92, 0.92]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.10, 4.4), mXFrame);
    bench.position.set(sx, fY - 0.42, -0.45); internalGroup.add(bench);
  }
  const avRack = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.42, 0.85), mXAvion);
  avRack.position.set(0, fY - 0.28, 4.85); internalGroup.add(avRack);
  for (const [px, py, pz] of [[0.46, fY + 0.25, 3.58], [-0.46, fY + 0.25, 3.58], [0.0, fY + 0.25, 2.75]]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.32), mXPilot);
    xp.position.set(px, py, pz); internalGroup.add(xp);
  }
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 9.2), mXFrame);
  keel.position.set(0, fY - 0.88, 0.2); internalGroup.add(keel);
  for (const [bz, bw, bh] of [[2.4, 1.24, 1.08], [0.4, 1.26, 1.10], [-1.6, 1.24, 1.08], [-3.4, 1.12, 0.96], [-5.2, 0.62, 0.56], [-8.0, 0.44, 0.44], [-10.8, 0.32, 0.32]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.036, 6, 18), mXFrame);
    ring.scale.set(bw, bh, 1.0); ring.position.set(0, fY + (bz < -4.5 ? 0.56 : 0.05), bz); internalGroup.add(ring);
  }

  // 8. UPGRADED SOVIET TURQUOISE-BLUE 3D HELICOPTER COCKPIT
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x2c6e78 });
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x1e252c });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x2b3e30 });
  const cY = fY + 0.08, cZ = 3.55;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.10, 2.2), matSeat);
  floor.position.set(0, cY - 0.34, cZ + 0.35); root.add(floor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.54, 0.44), matTurq);
  dash.position.set(0, cY + 0.16, cZ + 1.05); root.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.06, 0.54), matDark);
  glare.position.set(0, cY + 0.45, cZ + 1.02); root.add(glare);

  // Center console + Overhead electrical switch panel
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 1.02), matTurq);
  pedestal.position.set(0, cY - 0.18, cZ + 0.48); root.add(pedestal);
  const ovh = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.06, 0.72), matTurq);
  ovh.position.set(0, cY + 0.88, cZ + 0.48); ovh.rotation.x = 0.20; root.add(ovh);
  for (let oi = -2; oi <= 2; oi++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.015, 0.045), oi === 0 ? matAmbL : matGrnL);
    led.position.set(oi * 0.17, cY + 0.85, cZ + 0.54); root.add(led);
  }

  for (const sx of [0.46, -0.46]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.44), matSeat);
    sb.position.set(sx, cY - 0.22, cZ); root.add(sb);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.66, 0.10), matSeat);
    bk.position.set(sx, cY + 0.14, cZ - 0.22); root.add(bk);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.22), matPilot);
    torso.position.set(sx, cY + 0.08, cZ + 0.02); root.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matBody);
    helm.position.set(sx, cY + 0.44, cZ + 0.03); root.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  const buildCyclic = (sx) => {
    const piv = new THREE.Group();
    piv.position.set(sx, cY - 0.26, cZ + 0.42);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.56, 8), matDark);
    st.position.y = 0.28; piv.add(st);
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.12, 0.065), matDark);
    gr.position.set(0, 0.56, 0); piv.add(gr);
    root.add(piv);
    return piv;
  };
  const stickPivot = buildCyclic(0.46);
  const stickPivotR = buildCyclic(-0.46);

  const throttlePivot = new THREE.Group();
  throttlePivot.position.set(0.84, cY - 0.20, cZ + 0.15);
  const collBar = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.50, 8), matChrome);
  collBar.rotation.x = Math.PI * 0.40; collBar.position.set(0, 0.12, 0.22); throttlePivot.add(collBar);
  root.add(throttlePivot);

  const buildPedal = (px) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, cY - 0.26, cZ + 0.80);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.13, 0.024), matTi);
    pad.rotation.x = -0.35; pGrp.add(pad);
    root.add(pGrp);
    return pGrp;
  };
  const rudderL = buildPedal(0.60);
  const rudderR = buildPedal(0.32);

  const horizonBarPivot = new THREE.Group();
  horizonBarPivot.position.set(0.46, cY + 0.20, cZ + 0.81);
  horizonBarPivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.008, 0.006), new THREE.MeshBasicMaterial({ color: 0xffd700 })));
  root.add(horizonBarPivot);

  const warnMasterMat = new THREE.MeshBasicMaterial({ color: 0x332005 });
  const mcBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.020), warnMasterMat);
  mcBox.position.set(0.66, cY + 0.47, cZ + 0.82); root.add(mcBox);

  const dashCv = document.createElement("canvas");
  dashCv.width = 640; dashCv.height = 208;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.48), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.18, cZ + 0.82); dashScr.rotation.y = Math.PI; root.add(dashScr);

  const drawMi8Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#245c66"; ctx.fillRect(0, 0, 640, 208);
    const dial = (cx, cy, r, lbl, val, frac, col) => {
      ctx.fillStyle = "#0b1114"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8aa5b0"; ctx.lineWidth = 2.4; ctx.stroke();
      const a = -Math.PI * 1.2 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.4;
      ctx.strokeStyle = col; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); ctx.stroke();
      ctx.fillStyle = "#e2f1f5"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(lbl, cx, cy - r + 13); ctx.fillStyle = col; ctx.fillText(val, cx, cy + r - 6);
    };
    dial(56,  74, 38, "IAS",  `${Math.round(p.speedKmh || 0)}`, (p.speedKmh || 0) / 280, "#38bdf8");
    dial(144, 74, 40, "AGL",  `${Math.round(Math.max(0, p.agl || 0))}m`, Math.min(1, (p.agl || 0) / 500), "#facc15");
    ctx.save(); ctx.beginPath(); ctx.arc(236, 74, 42, 0, Math.PI * 2); ctx.clip();
    ctx.translate(236, 74); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-34, Math.min(34, -(p.pitch || 0) * 58));
    ctx.fillStyle = "#1d70a2"; ctx.fillRect(-52, -52 + py, 104, 52);
    ctx.fillStyle = "#6e4726"; ctx.fillRect(-52, py, 104, 52);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-48, py); ctx.lineTo(48, py); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#9fb8c2"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(236, 74, 42, 0, Math.PI * 2); ctx.stroke();
    dial(328, 74, 38, "RPM",  `${Math.round(62 + (p.throttle || 0) * 38)}%`, 0.5 + (p.throttle || 0) * 0.5, "#34d399");
    dial(416, 74, 38, "COLL", `${Math.round((p.throttle || 0) * 100)}%`, p.throttle || 0, "#fb923c");

    const fuelPct = p.fuelCapacity ? Math.max(0, Math.min(1, (p.fuel || 0) / p.fuelCapacity)) : 1.0;
    ctx.fillStyle = "#0a161a"; ctx.fillRect(14, 134, 482, 58);
    ctx.fillStyle = "#34d399"; ctx.font = "bold 12px monospace"; ctx.textAlign = "left";
    const slingTxt = p.loadedLocalVehicle
      ? `SLING: ${((p.slungMassKg || 0) / 1000).toFixed(1)}t/${((p.spec && p.spec.slingMaxKg ? p.spec.slingMaxKg : 35000) / 1000).toFixed(0)}t`
      : "SLING: READY (35t)";
    ctx.fillText(`MI-8MT  V/S:${(p.vy || 0) >= 0 ? "+" : ""}${(p.vy || 0).toFixed(1)}m/s  FUEL:${Math.round(fuelPct * 100)}%`, 22, 155);
    ctx.fillStyle = p.loadedLocalVehicle ? "#38bdf8" : "#94a3b8";
    ctx.textAlign = "right";
    ctx.fillText(slingTxt, 488, 155);
    ctx.textAlign = "left";
    ctx.fillStyle = "#14242a"; ctx.fillRect(24, 168, 456, 14);
    ctx.fillStyle = fuelPct < 0.2 ? "#ef4444" : "#38bdf8"; ctx.fillRect(25, 169, Math.round(454 * fuelPct), 12);

    // Live Top-Down Module Health Diagram
    ctx.fillStyle = "#071014"; ctx.fillRect(508, 16, 120, 176);
    ctx.strokeStyle = "#4d787a"; ctx.lineWidth = 1.8; ctx.strokeRect(508, 16, 120, 176);
    const hpCol = (k) => {
      const m = p.modules && p.modules[k];
      const h = m ? m.hp : 100;
      return h <= 0 ? "#ef4444" : (h < 50 ? "#facc15" : "#22c55e");
    };
    ctx.fillStyle = hpCol("fuelTank"); ctx.fillRect(558, 36, 20, 74);
    ctx.fillStyle = hpCol("vr14Gearbox"); ctx.beginPath(); ctx.arc(568, 66, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hpCol("engineL"); ctx.fillRect(554, 44, 9, 16);
    ctx.fillStyle = hpCol("engineR"); ctx.fillRect(573, 44, 9, 16);
    ctx.fillStyle = hpCol("tail"); ctx.fillRect(564, 110, 8, 52); ctx.fillRect(550, 148, 36, 7);
    ctx.fillStyle = "#94a3b8"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
    ctx.fillText("SYS HEALTH", 568, 182);
    dashTex.needsUpdate = true;
  };
  drawMi8Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, vy: 0, fuel: 1, fuelCapacity: 1 });

  // 9. EXTERIOR BATTLE DAMAGE VISUALS
  const dmgScorchMat = new THREE.MeshStandardMaterial({
    map: pm._getDamageScorchTex(), transparent: true, alphaTest: 0.04,
    roughness: 0.92, metalness: 0.25, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false
  });
  const buildDecal = (x, y, z, w, h, rx = -Math.PI * 0.5, ry = 0, rz = 0) => {
    const g = new THREE.Group();
    const d = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dmgScorchMat);
    d.rotation.set(rx, ry, rz); g.add(d); g.position.set(x, y, z); g.visible = false; exteriorGroup.add(g); return g;
  };
  const damageVisuals = {
    engLDmg: buildDecal( 0.46, fY + 2.02, 1.85, 0.85, 1.5),
    engRDmg: buildDecal(-0.46, fY + 2.02, 1.85, 0.85, 1.5),
    fuseDmg: buildDecal( 0.0,  fY + 1.32, -1.8, 1.4, 2.0),
    tailDmg: buildDecal( 0.0,  fY + 1.16, -9.2, 0.9, 1.6)
  };

  const cockpitRig = {
    tier: "standard",
    stickPivot, throttlePivot, rudderL, rudderR,
    customUpdate: (p, ctrlRoll, ctrlPitch, ctrlYaw) => {
      const r = (ctrlRoll || 0) * 0.28;
      const pt = (ctrlPitch || 0) * 0.28;
      stickPivot.rotation.z = r; stickPivot.rotation.x = pt;
      stickPivotR.rotation.z = r; stickPivotR.rotation.x = pt;
      throttlePivot.rotation.x = -(p.throttle || 0) * 0.48;
      const yv = (ctrlYaw || 0) * 0.06;
      rudderL.position.z = cZ + 0.80 + yv;
      rudderR.position.z = cZ + 0.80 - yv;
      horizonBarPivot.rotation.z = -(p.roll || 0);
      horizonBarPivot.position.y = cY + 0.20 + Math.max(-0.04, Math.min(0.04, -(p.pitch || 0) * 0.09));
      const lowFuel = p.fuelCapacity && ((p.fuel || 0) / p.fuelCapacity) < 0.2;
      const dmgWarn = (p.hp || 100) < (p.maxHp || 100) * 0.75;
      warnMasterMat.color.setHex((lowFuel || dmgWarn) ? 0xff2233 : 0x332005);
      drawMi8Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup,
    props: [], afterburners: [], vtolNozzles: [], vtolDoors: [],
    ailerons: [], elevators: [], rudders: [], airbrakes: [],
    gearLegs, fuelVisuals, xrayRotors, xrayLiftFans: [], xrayHotCores,
    gearGroup, navLightsGroup, pilotBodyMeshes,
    cockpitRig, cockpitEye: { x: 0.46, y: cY + 0.56, z: cZ + 0.10 },
    cockpitTier: "standard", moduleXrayMats,
    wingMeshesL: [], wingMeshesR: [], tailMeshes,
    damageVisuals, slingRig,
    canopyGlassMat: matGlass, canopyBaseOpacity: matGlass.opacity,
    mainRotor, tailRotor, isHelicopter: true
  };
  return root;
};
