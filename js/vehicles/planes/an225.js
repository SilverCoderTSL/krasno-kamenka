// ============================================================================
// js/vehicles/planes/an225.js — ANTONOV An-225 "MRIYA" (UR-82060)
// World's Largest Strategic Airlifter — Museum-Grade Sculpted Lofted Airframe:
//  • Multi-station lofted pear-section widebody fuselage + seamless lofted
//    upper flight-deck hump + Buran orbiter dorsal hardpoint mounts
//  • Working upward-hinged sculpted Nose Visor + deploying Nose Cargo Ramp
//  • Sculpted 6-pane flight deck canopy + Antonov white/cobalt-blue/yellow livery
//  • Colossal high-mounted swept anhedral extruded wings with flap-track canoes,
//    animated ailerons & flaps, and 6x lofted Lotarev D-18T high-bypass turbofans
//    with chrome intake lips & spinning fan blades!
//  • Iconic Twin-Boom H-Tail (wide extruded stabilizer + twin huge swept
//    extruded endplate vertical fins with animated twin rudders & elevators!)
//  • Lofted twin-row 14-wheel main gear sponsons, X-Ray cutaway & 6-engine deck!
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.an225 = function buildAn225Mesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  const matBody    = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.26, metalness: 0.26 });
  const matBodyAlt = new THREE.MeshStandardMaterial({ color: 0xd0dae6, roughness: 0.34, metalness: 0.34 });
  const matBelly   = new THREE.MeshStandardMaterial({ color: 0xa4b0be, roughness: 0.38, metalness: 0.38 });
  const matBlue    = new THREE.MeshStandardMaterial({ color: 0x0057b7, roughness: 0.28, metalness: 0.32 });
  const matYellow  = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.30, metalness: 0.28 });
  const matDark    = new THREE.MeshStandardMaterial({ color: 0x181d24, roughness: 0.54, metalness: 0.65 });
  const matChrome  = new THREE.MeshStandardMaterial({ color: 0xdce6f2, roughness: 0.16, metalness: 0.92 });
  const matTi      = new THREE.MeshStandardMaterial({ color: 0x56606c, roughness: 0.34, metalness: 0.82 });
  const matTire    = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
  const matDeck    = new THREE.MeshLambertMaterial({ color: 0x353c42 });
  const matRail    = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const matGlass   = new THREE.MeshStandardMaterial({
    color: 0x2b7cb3, emissive: 0x061d34, emissiveIntensity: 0.38,
    roughness: 0.06, metalness: 0.84, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const props = [], afterburners = [], vtolNozzles = [], vtolDoors = [];
  const ailerons = [], elevators = [], rudders = [], airbrakes = [];
  const gearLegs = [], fuelVisuals = [], xrayRotors = [], xrayLiftFans = [], xrayHotCores = [];
  const moduleXrayMats = {}, pilotBodyMeshes = [];
  const wingMeshesL = [], wingMeshesR = [], wingOutMeshesL = [], wingOutMeshesR = [], tailMeshes = [];

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  navLightsGroup.visible = false;
  exteriorGroup.add(gearGroup);
  root.add(navLightsGroup);

  const fY = 1.50;
  const fR = 2.95;

  // 1. SCULPTED MULTI-STATION LOFTED DOUBLE-BUBBLE AN-225 WIDEBODY FUSELAGE!
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 16.20, fY + 0.18, 2.78, 3.15, 2.70, 0.06],
    [ 12.20, fY + 0.20, fR,   3.28, 2.82, 0.06],
    [  4.50, fY + 0.16, fR,   3.18, 2.84, 0.06],
    [ -7.50, fY + 0.14, fR,   3.06, 2.82, 0.05],
    [-14.50, fY + 0.36, 2.65, 2.75, 2.25, 0.04],
    [-20.80, fY + 0.92, 1.85, 2.02, 1.38, 0.02],
    [-26.20, fY + 1.62, 0.92, 1.18, 0.68, 0.00],
    [-28.80, fY + 1.98, 0.24, 0.36, 0.24, 0.00]
  ], 24, matBody, { zF: 15.80, zR: 12.20, yFloor: fY + 1.68, halfW: 1.55 }));

  // Seamless Lofted Upper Flight Deck Hump + Sculpted 6-Pane Antonov Canopy!
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 20.15, fY + 1.68, 0.92, 0.48, 0.32, 0.18],
    [ 18.60, fY + 2.05, 1.58, 0.92, 0.52, 0.18],
    [ 15.60, fY + 2.38, 1.82, 1.12, 0.58, 0.16],
    [  9.20, fY + 2.48, 1.86, 1.12, 0.58, 0.15],
    [  2.40, fY + 2.42, 1.65, 0.92, 0.48, 0.12],
    [ -4.20, fY + 2.18, 0.95, 0.48, 0.32, 0.08]
  ], 18, matBody));

  exteriorGroup.add(pm._makeSculptedCanopy(20.15, 16.05, fY + 2.22, 1.52, 0.98, matGlass, matBody, 3));
  for (const mx of [-0.88, -0.28, 0.28, 0.88]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.96, 6), matDark);
    post.position.set(mx, fY + 2.60, 19.38 - Math.abs(mx) * 0.24);
    post.rotation.x = -0.60;
    exteriorGroup.add(post);
  }

  // Signature Antonov Airlines Blue & Sunflower Yellow Flowing Cheatlines + Buran Orbiter Dorsal Hardpoints!
  for (const sx of [-1, 1]) {
    const bLine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 32.0), matBlue);
    bLine.position.set(sx * (fR + 0.01), fY + 0.16, 0.2); exteriorGroup.add(bLine);
    const yLine = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 32.0), matYellow);
    yLine.position.set(sx * (fR + 0.015), fY - 0.22, 0.2); exteriorGroup.add(yLine);
    // Lofted colossal 14-wheel main landing gear sponsons!
    const sponson = pm._makeLoftedFuselage([
      [  6.80, fY - 1.95, 0.18, 0.24, 0.24, 0.22],
      [  3.60, fY - 2.02, 1.18, 0.92, 0.84, 0.24],
      [ -9.80, fY - 2.02, 1.18, 0.92, 0.84, 0.24],
      [-13.40, fY - 1.92, 0.18, 0.24, 0.24, 0.20]
    ], 16, matBelly);
    sponson.position.x = sx * 2.86;
    exteriorGroup.add(sponson);
  }
  // Iconic Dorsal Buran Space-Shuttle Mounting Hardpoints
  for (const bz of [5.8, -2.6]) {
    for (const bx of [-1.18, 1.18]) {
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 1.55), matTi);
      mount.position.set(bx, fY + 3.25, bz); exteriorGroup.add(mount);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.36, 10), matChrome);
      pin.position.set(bx, fY + 3.68, bz); exteriorGroup.add(pin);
    }
  }

  // 2. WORKING UPWARD-HINGED SCULPTED NOSE VISOR + DEPLOYING NOSE CARGO RAMP (Loads tanks & trucks!)
  const noseVisorPivot = new THREE.Group();
  noseVisorPivot.position.set(0, fY + 2.35, 16.05);
  const visorHull = pm._makeLoftedFuselage([
    [ 8.20, -2.62, 0.16, 0.18, 0.18, 0.0],
    [ 6.95, -2.55, 1.38, 1.18, 1.15, 0.0],
    [ 4.45, -2.38, 2.38, 2.08, 2.08, 0.0],
    [ 1.45, -2.22, 2.78, 2.52, 2.56, 0.0],
    [ 0.00, -2.18, 2.82, 2.60, 2.64, 0.0]
  ], 22, matBody);
  noseVisorPivot.add(visorHull);
  const visorRadome = new THREE.Mesh(new THREE.SphereGeometry(1.18, 14, 12), matDark);
  visorRadome.scale.set(1.0, 0.86, 1.35);
  visorRadome.position.set(0, -2.58, 7.65);
  noseVisorPivot.add(visorRadome);
  for (const sx of [-1, 1]) {
    const vb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.50, 5.2), matBlue);
    vb.position.set(sx * 2.58, -2.20, 2.4); noseVisorPivot.add(vb);
    const vy = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 5.0), matYellow);
    vy.position.set(sx * 2.59, -2.56, 2.4); noseVisorPivot.add(vy);
  }
  exteriorGroup.add(noseVisorPivot);

  const cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.22, 24.5), matDeck);
  cargoDeck.position.set(0, fY - 2.22, 2.0); exteriorGroup.add(cargoDeck);
  for (const rx of [-2.05, 2.05]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 24.0), matRail);
    rail.position.set(rx, fY - 2.08, 2.0); exteriorGroup.add(rail);
  }
  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, fY - 2.18, 15.95);
  const rampPlate = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.22, 6.2), matDeck);
  rampPlate.position.set(0, 0, 3.1); cargoRampPivot.add(rampPlate);
  for (const rx of [-2.15, 2.15]) {
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 6.0), matRail);
    rRail.position.set(rx, 0.16, 3.1); cargoRampPivot.add(rRail);
  }
  exteriorGroup.add(cargoRampPivot);

  // 3. COLOSSAL HIGH-MOUNTED ANHEDRAL EXTRUDED WINGS + 6x LOFTED LOTAREV D-18T TURBOFANS!
  const addD18TPod = (x, y, z, engineKey) => {
    const nGrp = new THREE.Group();
    nGrp.position.set(x, y, z);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.55, 3.85), matBodyAlt);
    pylon.position.set(0, 1.15, -0.55); nGrp.add(pylon);
    const nac = pm._makeLoftedFuselage([
      [ 2.55, 0, 0.96, 0.96, 0.96, 0.0],
      [ 1.45, 0, 1.16, 1.16, 1.16, 0.0],
      [-0.85, 0, 1.12, 1.12, 1.12, 0.0],
      [-2.65, 0, 0.82, 0.82, 0.82, 0.0]
    ], 18, matBodyAlt);
    nac.userData.thermalHot = true; nGrp.add(nac);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.11, 8, 20), matChrome);
    lip.position.z = 2.52; nGrp.add(lip);
    // Spinning high-bypass D-18T fan stage!
    const fanGrp = new THREE.Group();
    fanGrp.position.z = 2.10;
    fanGrp.userData.engineKey = engineKey;
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.65, 12), matChrome);
    spin.rotation.x = Math.PI * 0.5; spin.position.z = 0.22; fanGrp.add(spin);
    for (let b = 0; b < 14; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.88, 0.035), matTi);
      const a = (b / 14) * Math.PI * 2;
      bl.position.set(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0);
      bl.rotation.z = a; bl.rotation.y = 0.34; fanGrp.add(bl);
    }
    nGrp.add(fanGrp);
    props.push(fanGrp);
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.54, 1.15, 14), matTi);
    exh.rotation.x = Math.PI * 0.5; exh.position.z = -3.05; exh.userData.thermalHot = true; nGrp.add(exh);
    const glow = new THREE.Mesh(
      new THREE.ConeGeometry(0.56, 2.6, 10),
      new THREE.MeshBasicMaterial({ color: 0xffa03b, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.rotation.x = -Math.PI * 0.5; glow.position.z = -4.65; glow.userData.isAfterburner = true; glow.userData.engineKey = engineKey; nGrp.add(glow);
    afterburners.push(glow);
    return nGrp;
  };

  for (const s of [-1, 1]) {
    // 4-SECTION MODULAR WING: Inboard Wing (0..13.5m, carries Inner Engine #3/#4) + Outboard Wing (13.5..34.5m, carries Mid & Outer Engines #1/#2 & #5/#6)!
    const wInGrp = new THREE.Group();
    const wInPivot = new THREE.Group();
    wInPivot.position.set(s * 2.10, fY + 2.62, 4.10);
    wInPivot.rotation.z = -s * 0.060; // Signature Antonov anhedral wing droop!
    const wingIn = pm._makeExtrudedWing(8.85, 6.40, 13.5, 4.77, 0.72, matBody);
    wingIn.scale.x = s;
    wInPivot.add(wingIn);
    for (const [fx, fz] of [[6.2, -4.4], [11.8, -6.2]]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 3.2, 8), matBodyAlt);
      canoe.rotation.x = Math.PI * 0.5; canoe.position.set(s * fx, -0.36, fz); wInPivot.add(canoe);
    }
    const flapPiv = new THREE.Group();
    flapPiv.position.set(s * 7.8, 0.16, -4.8);
    flapPiv.rotation.y = s * 0.32;
    const flapMesh = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 1.45), matBelly);
    flapMesh.position.z = -0.72; flapPiv.add(flapMesh);
    wInPivot.add(flapPiv);
    airbrakes.push({ mesh: flapPiv, axis: "x", openAngle: -0.68 });
    wInPivot.add(addD18TPod(s * 8.4, -1.85, 1.85, s > 0 ? "engine3" : "engine4"));
    wInGrp.add(wInPivot);
    exteriorGroup.add(wInGrp);
    if (s > 0) wingMeshesL.push(wInGrp); else wingMeshesR.push(wInGrp);

    // Independent Outboard Wing Section (can shear off cleanly while Inboard Wing + Inner Engine keep flying!)
    const wOutGrp = new THREE.Group();
    const wOutPivot = new THREE.Group();
    wOutPivot.position.set(s * 2.10, fY + 2.62, 4.10);
    wOutPivot.rotation.z = -s * 0.060;
    const wingOut = pm._makeExtrudedWing(6.40, 2.85, 21.0, 7.43, 0.54, matBody);
    wingOut.scale.x = s;
    wingOut.position.set(s * 13.5, 0.08, -4.77);
    wOutPivot.add(wingOut);
    for (const [fx, fz] of [[17.4, -8.2], [23.0, -10.2], [28.4, -12.0]]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 3.2, 8), matBodyAlt);
      canoe.rotation.x = Math.PI * 0.5; canoe.position.set(s * fx, -0.36, fz); wOutPivot.add(canoe);
    }
    const ailPiv = new THREE.Group();
    ailPiv.position.set(s * 27.2, 0.20, -11.4);
    ailPiv.rotation.y = s * 0.34;
    const ailMesh = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.20, 1.15), matBodyAlt);
    ailMesh.position.z = -0.58; ailPiv.add(ailMesh);
    wOutPivot.add(ailPiv);
    ailerons.push({ mesh: ailPiv, side: s });
    wOutPivot.add(addD18TPod(s * 15.8, -1.78, -0.95, s > 0 ? "engine2" : "engine5"));
    wOutPivot.add(addD18TPod(s * 23.2, -1.70, -3.75, s > 0 ? "engine1" : "engine6"));
    wOutGrp.add(wOutPivot);
    exteriorGroup.add(wOutGrp);
    if (s > 0) wingOutMeshesL.push(wOutGrp); else wingOutMeshesR.push(wOutGrp);
  }

  // 4. ICONIC TWIN-BOOM H-TAIL (Wide Extruded Stabilizer + Twin Swept Extruded Endplate Fins!)
  const tailGrp = new THREE.Group();
  for (const s of [-1, 1]) {
    const hStab = pm._makeExtrudedWing(4.45, 2.85, 13.4, 3.85, 0.38, matBody);
    hStab.scale.x = s;
    hStab.position.set(0, fY + 2.35, -23.6);
    tailGrp.add(hStab);

    const elevPiv = new THREE.Group();
    elevPiv.position.set(s * 6.5, fY + 2.52, -26.8);
    elevPiv.rotation.y = s * 0.26;
    const elevMesh = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.18, 1.02), matBodyAlt);
    elevMesh.position.z = -0.52; elevPiv.add(elevMesh);
    tailGrp.add(elevPiv);
    elevators.push({ mesh: elevPiv, isCanard: false });

    // Twin Huge Swept Endplate Vertical Fins with Ukrainian Blue/Yellow Flashes!
    const endFin = pm._makeExtrudedTailFin(5.65, 2.75, 9.45, 3.85, 0.44, matBody);
    endFin.position.set(s * 13.25, fY + 0.85, -26.8);
    tailGrp.add(endFin);
    const finB = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.55, 3.6), matBlue);
    finB.position.set(s * 13.25, fY + 7.25, -29.2); tailGrp.add(finB);
    const finY = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.72, 3.5), matYellow);
    finY.position.set(s * 13.25, fY + 6.12, -28.9); tailGrp.add(finY);

    // Animated Twin Rudders
    const rudPiv = new THREE.Group();
    rudPiv.position.set(s * 13.25, fY + 5.25, -30.7);
    rudPiv.rotation.x = -0.38;
    const rudMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 7.6, 1.18), matBodyAlt);
    rudMesh.position.z = -0.58; rudPiv.add(rudMesh);
    tailGrp.add(rudPiv);
    rudders.push(rudPiv);
  }
  exteriorGroup.add(tailGrp);
  tailMeshes.push(tailGrp);

  // 5. 14-WHEEL TWIN-ROW MAIN GEAR BOGIES + TWIN NOSE GEAR STRUTS!
  const addMriyaGear = (x, yTop, z, h, wR, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, h * 0.56, 8), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, h * 0.50, 8), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    for (const ox of [-0.36, 0.36]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(wR, wR, 0.34, 14), matTire);
      wh.rotation.z = Math.PI * 0.5; wh.position.set(ox, -h, 0); lowerGrp.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(wR * 0.48, wR * 0.48, 0.38, 8), matChrome);
      hub.rotation.z = Math.PI * 0.5; hub.position.set(ox, -h, 0); lowerGrp.add(hub);
    }
    g.add(lowerGrp);
    gearGroup.add(g);
    gearLegs.push({ lowerGrp, role, travel: Math.min(0.45, h * 0.22) });
  };
  for (const nx of [-1.15, 1.15]) addMriyaGear(nx, fY - 2.35, 14.2, 2.33, 0.48, "nose");
  for (const sx of [-1, 1]) {
    for (let r = 0; r < 7; r++) {
      addMriyaGear(sx * 3.15, fY - 2.30, 3.2 - r * 1.95, 2.30, 0.56, sx > 0 ? "left" : "right");
    }
  }

  // 6. AVIATION NAV LIGHTS + BEACON + LANDING LIGHTS
  const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), matRedL);
  lRed.position.set(36.5, fY + 0.65, -8.2); navLightsGroup.add(lRed);
  const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), matGrnL);
  lGrn.position.set(-36.5, fY + 0.65, -8.2); navLightsGroup.add(lGrn);
  const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), matWhtL);
  lTail.position.set(0, fY + 2.8, -28.8); navLightsGroup.add(lTail);
  const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.30, 8, 8), matRedL);
  lBeacon.position.set(0, fY + 3.65, 9.2); navLightsGroup.add(lBeacon);
  const lNose = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 8), matWhtL);
  lNose.position.set(0, fY - 2.2, 16.5); navLightsGroup.add(lNose);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };

  // 7. INTERNAL X-RAY [X] CUTAWAY (Live HP-Colored Modules: 6 Individual D-18T Cores, 4-Section Modular Wing Spars, Fuel Cells, H-Tail Spars, Pilots & Nose Visor Hydraulics!)
  const mXFrame    = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXFuel     = pm._makeXrayMat(moduleXrayMats, "fuelTank",     0x38bdf8, 0x0c4a6e, 0.82, false);
  const mXEng1     = pm._makeXrayMat(moduleXrayMats, "engine1",      0xf97316, 0xc2410c, 1.0,  true);
  const mXEng2     = pm._makeXrayMat(moduleXrayMats, "engine2",      0xf97316, 0xc2410c, 1.0,  true);
  const mXEng3     = pm._makeXrayMat(moduleXrayMats, "engine3",      0xf97316, 0xc2410c, 1.0,  true);
  const mXEng4     = pm._makeXrayMat(moduleXrayMats, "engine4",      0xf97316, 0xc2410c, 1.0,  true);
  const mXEng5     = pm._makeXrayMat(moduleXrayMats, "engine5",      0xf97316, 0xc2410c, 1.0,  true);
  const mXEng6     = pm._makeXrayMat(moduleXrayMats, "engine6",      0xf97316, 0xc2410c, 1.0,  true);
  const mXWingL    = pm._makeXrayMat(moduleXrayMats, "wingL",        0x22c55e, 0x14532d, 1.0,  false);
  const mXWingLOut = pm._makeXrayMat(moduleXrayMats, "wingLOut",     0x34d399, 0x065f46, 1.0,  false);
  const mXWingR    = pm._makeXrayMat(moduleXrayMats, "wingR",        0x22c55e, 0x14532d, 1.0,  false);
  const mXWingROut = pm._makeXrayMat(moduleXrayMats, "wingROut",     0x34d399, 0x065f46, 1.0,  false);
  const mXTail     = pm._makeXrayMat(moduleXrayMats, "tail",         0x22d3ee, 0x155e75, 1.0,  false);
  const mXPilot    = pm._makeXrayMat(moduleXrayMats, "pilot",        0xfacc15, 0x713f12, 1.0,  false);
  const mXVisorH   = pm._makeXrayMat(moduleXrayMats, "noseVisorHyd", 0xa855f7, 0x581c87, 1.0,  false);

  const keelX = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.30, 42.0), mXFrame);
  keelX.position.set(0, fY - 2.30, -2.0); internalGroup.add(keelX);
  for (const bz of [12.0, 4.0, -4.0, -12.0, -20.0]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.08, 6, 22), mXFrame);
    ring.position.set(0, fY + 0.16, bz); internalGroup.add(ring);
  }
  const wingBoxX = new THREE.Mesh(new THREE.BoxGeometry(36.0, 0.58, 4.4), mXFuel);
  wingBoxX.position.set(0, fY + 2.60, 2.2); internalGroup.add(wingBoxX);
  // 4-Section Modular Wing Spars (Inboard + Outboard per side!) + 6 Individual D-18T Cores
  for (const [s, mWIn, mWOut] of [[1, mXWingL, mXWingLOut], [-1, mXWingR, mXWingROut]]) {
    const sparIn = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.38, 0.50), mWIn);
    sparIn.position.set(s * 8.6, fY + 2.20, 1.6);
    sparIn.rotation.y = s * 0.34; sparIn.rotation.z = -s * 0.060;
    internalGroup.add(sparIn);
    const sparOut = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.30, 0.42), mWOut);
    sparOut.position.set(s * 24.4, fY + 1.25, -4.3);
    sparOut.rotation.y = s * 0.34; sparOut.rotation.z = -s * 0.060;
    internalGroup.add(sparOut);
    // Twin-Boom H-Tail vertical fin spars
    const finSparX = new THREE.Mesh(new THREE.BoxGeometry(0.28, 8.8, 0.40), mXTail);
    finSparX.position.set(s * 13.25, fY + 5.25, -28.6); finSparX.rotation.x = -0.38; internalGroup.add(finSparX);
  }
  const engCoreDefs = [
    [ 25.3, 0.3, mXEng1, "engine1"], [ 17.9, 3.1, mXEng2, "engine2"], [ 10.5, 5.9, mXEng3, "engine3"],
    [-10.5, 5.9, mXEng4, "engine4"], [-17.9, 3.1, mXEng5, "engine5"], [-25.3, 0.3, mXEng6, "engine6"]
  ];
  for (const [ex, ez, mE, mk] of engCoreDefs) {
    const ec = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 4.4, 12), mE);
    ec.rotation.x = Math.PI * 0.5; ec.position.set(ex, fY + 0.75, ez);
    internalGroup.add(ec);
    xrayHotCores.push({ mesh: ec, modKey: mk });
  }
  const hTailSparX = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.24, 0.36), mXTail);
  hTailSparX.position.set(0, fY + 2.52, -25.4); internalGroup.add(hTailSparX);
  // Nose Visor Hydraulic Actuators + Pilots
  for (const hx of [-2.15, 2.15]) {
    const act = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.2, 8), mXVisorH);
    act.rotation.x = Math.PI * 0.32; act.position.set(hx, fY + 0.85, 16.5); internalGroup.add(act);
  }
  for (const px of [0.68, -0.68]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.80, 0.38), mXPilot);
    xp.position.set(px, fY + 2.30, 17.55); internalGroup.add(xp);
  }

  // 8. 6-ENGINE ANTONOV TURQUOISE-SLATE UPPER FLIGHT DECK!
  const ckGrp = new THREE.Group();
  const cY = fY + 2.08, cZ = 17.55;
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x2c6876 });
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x1c232a });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x1d3557 });
  const ckFloor = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.10, 2.85), matSeat);
  ckFloor.position.set(0, cY - 0.42, cZ + 0.35); ckGrp.add(ckFloor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.58, 0.54), matTurq);
  dash.position.set(0, cY + 0.14, cZ + 1.25); ckGrp.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(2.90, 0.07, 0.64), matDark);
  glare.position.set(0, cY + 0.46, cZ + 1.22); ckGrp.add(glare);

  for (const sx of [0.68, -0.68]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.48), matSeat);
    sb.position.set(sx, cY - 0.28, cZ); ckGrp.add(sb);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.10), matSeat);
    bk.position.set(sx, cY + 0.10, cZ - 0.24); ckGrp.add(bk);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), matPilot);
    torso.position.set(sx, cY + 0.04, cZ + 0.02); ckGrp.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matDark);
    helm.position.set(sx, cY + 0.40, cZ + 0.03); ckGrp.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.68, cY - 0.34, cZ + 0.58);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.034, 0.60, 8), matDark);
  col.position.y = 0.30; stickPivot.add(col);
  const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.024, 6, 14, Math.PI * 1.25), matDark);
  yoke.position.set(0, 0.60, 0); yoke.rotation.z = -Math.PI * 0.125; stickPivot.add(yoke);
  ckGrp.add(stickPivot);

  const throttleLever = new THREE.Group();
  throttleLever.position.set(0.0, cY - 0.06, cZ + 0.68);
  for (let e = 0; e < 6; e++) {
    const lx = -0.20 + e * 0.08;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.22, 0.026), matChrome);
    arm.position.set(lx, 0.11, 0); throttleLever.add(arm);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.055, 8), matDark);
    knob.rotation.z = Math.PI * 0.5; knob.position.set(lx, 0.23, 0); throttleLever.add(knob);
  }
  ckGrp.add(throttleLever);

  const dashCv = document.createElement("canvas");
  dashCv.width = 512; dashCv.height = 192;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.48), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.16, cZ + 0.96); dashScr.rotation.y = Math.PI;
  ckGrp.add(dashScr);

  const drawAn225Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#225866"; ctx.fillRect(0, 0, 512, 192);
    const dial = (cx, cy, r, lbl, val, frac, col) => {
      ctx.fillStyle = "#0a1014"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8aa8b6"; ctx.lineWidth = 2.2; ctx.stroke();
      const a = -Math.PI * 1.2 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.4;
      ctx.strokeStyle = col; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); ctx.stroke();
      ctx.fillStyle = "#e2f1f5"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(lbl, cx, cy - r + 13); ctx.fillStyle = col; ctx.fillText(val, cx, cy + r - 6);
    };
    dial(52, 72, 36, "IAS", `${Math.round(p.speedKmh || 0)}`, (p.speedKmh || 0) / 850, "#38bdf8");
    ctx.save(); ctx.beginPath(); ctx.arc(138, 72, 42, 0, Math.PI * 2); ctx.clip();
    ctx.translate(138, 72); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-34, Math.min(34, -(p.pitch || 0) * 58));
    ctx.fillStyle = "#1d70a2"; ctx.fillRect(-52, -52 + py, 104, 52);
    ctx.fillStyle = "#6e4726"; ctx.fillRect(-52, py, 104, 52);
    ctx.strokeStyle = "#ffd700"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-48, py); ctx.lineTo(48, py); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#9fb8c2"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(138, 72, 42, 0, Math.PI * 2); ctx.stroke();
    dial(222, 72, 36, "ALT", `${Math.round(Math.max(0, p.agl || 0))}m`, Math.min(1, (p.agl || 0) / 1000), "#facc15");

    // 6x Individual Lotarev D-18T N1 Engine Bars (reflects live engine1..engine6 HP!)
    for (let e = 0; e < 6; e++) {
      const bx = 272 + e * 21;
      const eMod = p.modules && p.modules[`engine${e + 1}`];
      const eHp = eMod ? (eMod.hp / 100) : 1.0;
      const n1 = eHp <= 0 ? 0 : Math.round((26 + (p.throttle || 0) * 74) * (0.35 + 0.65 * eHp));
      ctx.fillStyle = "#081014"; ctx.fillRect(bx, 38, 16, 94);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : (eHp < 0.5 ? "#facc15" : (n1 > 92 ? "#fb923c" : "#2de08b"));
      const bh = Math.round((n1 / 100) * 94);
      ctx.fillRect(bx, 38 + (94 - bh), 16, bh);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : "#e2f0ea"; ctx.font = "bold 8.5px monospace"; ctx.textAlign = "center";
      ctx.fillText(eHp <= 0 ? "XX" : `E${e + 1}`, bx + 8, 146);
    }
    ctx.fillStyle = "#080f12"; ctx.fillRect(404, 16, 98, 160);
    ctx.strokeStyle = "#4d7882"; ctx.lineWidth = 1.8; ctx.strokeRect(404, 16, 98, 160);
    ctx.fillStyle = "#ffd700"; ctx.font = "bold 9.5px monospace"; ctx.textAlign = "center";
    ctx.fillText("UR-82060", 453, 32);
    const pill = (y, txt, on, col) => {
      ctx.fillStyle = on ? col : "#1a2226"; ctx.fillRect(411, y, 84, 22);
      ctx.fillStyle = on ? "#080d10" : "#56686c"; ctx.font = "bold 9px monospace"; ctx.fillText(txt, 453, y + 15);
    };
    pill(42,  p.gearDown ? "14-WHL DN" : "GEAR UP", p.gearDown, "#2de08b");
    pill(72,  p.rampOpen ? "VISOR OPEN" : "VISOR SHUT", p.rampOpen, "#ffd700");
    pill(102, p.loadedLocalVehicle ? "VEH LOCKED" : "BAY EMPTY", !!p.loadedLocalVehicle, "#38bdf8");
    pill(132, p.onGround ? "RUNWAY" : "AIRBORNE", !p.onGround, "#a78bfa");
    dashTex.needsUpdate = true;
  };
  drawAn225Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, gearDown: true, rampOpen: false, onGround: true });

  exteriorGroup.add(ckGrp);

  const cockpitEye = { x: 0.68, y: cY + 0.56, z: cZ + 0.14 };
  const cockpitRig = {
    isMilitary: false,
    stickPivot, throttleLever,
    customUpdate: (p, ctrlRoll, ctrlPitch) => {
      stickPivot.rotation.z = -(ctrlRoll || 0) * 0.42;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.24;
      throttleLever.rotation.x = -0.35 + (p.throttle || 0) * 0.85;
      drawAn225Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup, props, afterburners, vtolNozzles, vtolDoors,
    ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals,
    xrayRotors, xrayLiftFans, xrayHotCores, gearGroup, navLightsGroup,
    pilotBodyMeshes, cockpitRig, cockpitEye, cockpitTier: 2, moduleXrayMats,
    wingMeshesL, wingMeshesR, wingOutMeshesL, wingOutMeshesR, tailMeshes, damageVisuals: {},
    cargoRampPivot, noseVisorPivot,
    canopyGlassMat: matGlass,
    canopyBaseOpacity: matGlass.opacity
  };
  return root;
};
