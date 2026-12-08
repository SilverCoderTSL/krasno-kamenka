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

  // 1. HOLLOW OPEN-FRONT WIDEBODY FUSELAGE (Scaled to IRL An-225 43.35m x 6.4m x 4.4m cargo hold -> ~26m x 5.2m x 4.0m!)
  const matCargoIn = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.72, metalness: 0.25, side: THREE.BackSide });
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 16.20, fY + 0.14, 2.90, 2.75, 2.75, 0.06],
    [ 12.20, fY + 0.16, fR,   2.85, 2.82, 0.06],
    [  4.50, fY + 0.16, fR,   2.85, 2.84, 0.06],
    [ -7.50, fY + 0.14, fR,   2.82, 2.82, 0.05],
    [-14.50, fY + 0.36, 2.65, 2.65, 2.25, 0.04],
    [-20.80, fY + 0.92, 1.85, 2.02, 1.38, 0.02],
    [-26.20, fY + 1.62, 0.92, 1.18, 0.68, 0.00],
    [-28.80, fY + 1.98, 0.24, 0.36, 0.24, 0.00]
  ], 24, matBody, null, { openFront: true, openRear: false }));

  // Hollow interior cargo bay liner (BackSide so looking in through open nose visor shows a real lit ribbed hold!)
  const cargoInnerShell = new THREE.Mesh(
    new THREE.CylinderGeometry(2.74, 2.74, 26.5, 20, 1, true),
    matCargoIn
  );
  cargoInnerShell.rotation.x = Math.PI * 0.5;
  cargoInnerShell.position.set(0, fY + 0.15, 2.9);
  exteriorGroup.add(cargoInnerShell);
  const cargoRearBulk = new THREE.Mesh(new THREE.CircleGeometry(2.74, 20), new THREE.MeshLambertMaterial({ color: 0x2d353c }));
  cargoRearBulk.position.set(0, fY + 0.15, -10.35);
  exteriorGroup.add(cargoRearBulk);
  // Structural interior ribs + warm overhead cargo bay LED strips
  const matBayLed = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
  for (let rz = 14.0; rz >= -8.0; rz -= 3.6) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(2.68, 0.08, 6, 18, Math.PI * 1.15), matTi);
    rib.rotation.z = -Math.PI * 0.075;
    rib.position.set(0, fY + 0.16, rz);
    exteriorGroup.add(rib);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.35), matBayLed);
    led.position.set(0, fY + 2.58, rz);
    exteriorGroup.add(led);
  }

  // Seamless Lofted Upper Flight Deck Hump WITH COCKPIT CUTOUT (zero white hull clipping through cockpit!)
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 20.15, fY + 1.72, 0.92, 0.48, 0.26, 0.18],
    [ 18.80, fY + 2.02, 1.58, 0.92, 0.38, 0.18],
    [ 15.60, fY + 2.38, 1.82, 1.12, 0.44, 0.16],
    [  9.20, fY + 2.48, 1.86, 1.12, 0.44, 0.15],
    [  2.40, fY + 2.42, 1.65, 0.92, 0.40, 0.12],
    [ -4.20, fY + 2.18, 0.95, 0.48, 0.28, 0.08]
  ], 18, matBody, { zF: 19.85, zR: 16.05, yFloor: fY + 1.58, halfW: 1.65 }));

  exteriorGroup.add(pm._makeSculptedCanopy(20.15, 16.05, fY + 2.22, 1.54, 1.02, matGlass, matBody, 3));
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

  // 2. WORKING UPWARD-HINGED SCULPTED NOSE VISOR (Open Rear!) + DEPLOYING NOSE CARGO RAMP (Loads tanks & trucks!)
  const noseVisorPivot = new THREE.Group();
  noseVisorPivot.position.set(0, fY + 2.35, 16.05);
  const visorHull = pm._makeLoftedFuselage([
    [ 8.20, -2.62, 0.16, 0.18, 0.18, 0.0],
    [ 6.95, -2.55, 1.38, 1.18, 1.15, 0.0],
    [ 4.45, -2.38, 2.38, 2.08, 2.08, 0.0],
    [ 1.45, -2.22, 2.82, 2.52, 2.56, 0.0],
    [ 0.00, -2.18, 2.90, 2.60, 2.64, 0.0]
  ], 22, matBody, null, { openFront: false, openRear: true });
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

  const cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(4.95, 0.22, 26.2), matDeck);
  cargoDeck.position.set(0, fY - 2.22, 2.9); exteriorGroup.add(cargoDeck);
  for (const rx of [-2.15, 2.15]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 25.8), matRail);
    rail.position.set(rx, fY - 2.08, 2.9); exteriorGroup.add(rail);
  }
  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, fY - 2.18, 15.95);
  const rampPlate = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.22, 6.2), matDeck);
  rampPlate.position.set(0, 0, 3.1); cargoRampPivot.add(rampPlate);
  for (const rx of [-2.20, 2.20]) {
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 6.0), matRail);
    rRail.position.set(rx, 0.16, 3.1); cargoRampPivot.add(rRail);
  }
  exteriorGroup.add(cargoRampPivot);

  // 3. COLOSSAL HIGH-MOUNTED ANHEDRAL EXTRUDED WINGS (Root at x=0 -> ZERO gap!) + 6x OPEN-INTAKE LOTAREV D-18T TURBOFANS!
  const matIntakeIn = new THREE.MeshLambertMaterial({ color: 0x10141a, side: THREE.BackSide });
  const addD18TPod = (x, y, z, engineKey) => {
    const nGrp = new THREE.Group();
    nGrp.position.set(x, y, z);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.55, 3.85), matBodyAlt);
    pylon.position.set(0, 1.15, -0.55); nGrp.add(pylon);
    // OPEN-ENDED lofted D-18T nacelle (NO white cap blocking the fan!)
    const nac = pm._makeLoftedFuselage([
      [ 2.55, 0, 0.96, 0.96, 0.96, 0.0],
      [ 1.45, 0, 1.16, 1.16, 1.16, 0.0],
      [-0.85, 0, 1.12, 1.12, 1.12, 0.0],
      [-2.65, 0, 0.82, 0.82, 0.82, 0.0]
    ], 18, matBodyAlt, null, { openFront: true, openRear: true });
    nac.userData.thermalHot = true; nGrp.add(nac);
    // Dark recessed inner intake throat + chrome lip so you see straight into the spinning fan!
    const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 1.65, 18, 1, true), matIntakeIn);
    throat.rotation.x = Math.PI * 0.5; throat.position.z = 1.72; nGrp.add(throat);
    const backing = new THREE.Mesh(new THREE.CircleGeometry(0.90, 16), matDark);
    backing.position.z = 1.25; nGrp.add(backing);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.11, 8, 20), matChrome);
    lip.position.z = 2.52; nGrp.add(lip);
    // Spinning high-bypass 14-blade D-18T fan stage (clearly visible in the open intake!)
    const fanGrp = new THREE.Group();
    fanGrp.position.z = 2.02;
    fanGrp.userData.engineKey = engineKey;
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 12), matChrome);
    spin.rotation.x = Math.PI * 0.5; spin.position.z = 0.24; fanGrp.add(spin);
    for (let b = 0; b < 14; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.86, 0.04), matTi);
      const a = (b / 14) * Math.PI * 2;
      bl.position.set(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0);
      bl.rotation.z = a; bl.rotation.y = 0.36; fanGrp.add(bl);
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
    // 4-SECTION MODULAR WING starting at x=0 (embedded cleanly inside fuselage -> ZERO gap!)
    const wInGrp = new THREE.Group();
    const wInPivot = new THREE.Group();
    wInPivot.position.set(0, fY + 2.68, 4.45);
    wInPivot.rotation.z = -s * 0.060;
    const wingIn = pm._makeExtrudedWing(9.10, 6.40, 15.6, 5.52, 0.72, matBody);
    wingIn.scale.x = s;
    wInPivot.add(wingIn);
    for (const [fx, fz] of [[8.2, -4.6], [13.8, -6.5]]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 3.2, 8), matBodyAlt);
      canoe.rotation.x = Math.PI * 0.5; canoe.position.set(s * fx, -0.36, fz); wInPivot.add(canoe);
    }
    // 100% FLUSH swept inboard flap along wingIn trailing edge!
    const flapPiv = pm._makeWingTrailingSurface(wInPivot, 0, 0.24, 0, s, 9.10, 6.40, 15.6, 5.52, 0.22, 0.94, 1.35, 0.22, matBelly);
    airbrakes.push({ mesh: flapPiv, axis: "x", openAngle: -0.68 });
    wInPivot.add(addD18TPod(s * 10.4, -1.85, 1.45, s > 0 ? "engine3" : "engine4"));
    wInGrp.add(wInPivot);
    exteriorGroup.add(wInGrp);
    if (s > 0) wingMeshesL.push(wInGrp); else wingMeshesR.push(wInGrp);

    // Independent Outboard Wing Section (15.6m..36.6m) with FLUSH swept aileron!
    const wOutGrp = new THREE.Group();
    const wOutPivot = new THREE.Group();
    wOutPivot.position.set(0, fY + 2.68, 4.45);
    wOutPivot.rotation.z = -s * 0.060;
    const wingOut = pm._makeExtrudedWing(6.40, 2.85, 21.0, 7.43, 0.54, matBody);
    wingOut.scale.x = s;
    wingOut.position.set(s * 15.6, 0.08, -5.52);
    wOutPivot.add(wingOut);
    for (const [fx, fz] of [[19.5, -8.5], [25.0, -10.5], [30.4, -12.3]]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 3.2, 8), matBodyAlt);
      canoe.rotation.x = Math.PI * 0.5; canoe.position.set(s * fx, -0.36, fz); wOutPivot.add(canoe);
    }
    const ailPiv = pm._makeWingTrailingSurface(wOutPivot, s * 15.6, 0.26, -5.52, s, 6.40, 2.85, 21.0, 7.43, 0.42, 0.94, 1.10, 0.20, matBodyAlt);
    ailerons.push({ mesh: ailPiv, side: s });
    wOutPivot.add(addD18TPod(s * 17.8, -1.78, -1.25, s > 0 ? "engine2" : "engine5"));
    wOutPivot.add(addD18TPod(s * 25.2, -1.70, -4.05, s > 0 ? "engine1" : "engine6"));
    wOutGrp.add(wOutPivot);
    exteriorGroup.add(wOutGrp);
    if (s > 0) wingOutMeshesL.push(wOutGrp); else wingOutMeshesR.push(wOutGrp);
  }

  // 4. ICONIC TWIN-BOOM H-TAIL (Wide Extruded Stabilizer + Twin Swept Endplate Fins + FLUSH Elevators & Rudders!)
  const tailGrp = new THREE.Group();
  for (const s of [-1, 1]) {
    const hStab = pm._makeExtrudedWing(4.45, 2.85, 13.4, 3.85, 0.38, matBody);
    hStab.scale.x = s;
    hStab.position.set(0, fY + 2.35, -23.6);
    tailGrp.add(hStab);

    const elevPiv = pm._makeWingTrailingSurface(tailGrp, 0, fY + 2.54, -23.6, s, 4.45, 2.85, 13.4, 3.85, 0.12, 0.92, 0.95, 0.18, matBodyAlt);
    elevators.push({ mesh: elevPiv, isCanard: false });

    // Twin Huge Swept Endplate Vertical Fins with Ukrainian Blue/Yellow Flashes!
    const endFin = pm._makeExtrudedTailFin(5.65, 2.75, 9.45, 3.85, 0.44, matBody);
    endFin.position.set(s * 13.25, fY + 0.85, -26.8);
    tailGrp.add(endFin);
    const finB = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.55, 3.6), matBlue);
    finB.position.set(s * 13.25, fY + 7.25, -29.2); tailGrp.add(finB);
    const finY = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.72, 3.5), matYellow);
    finY.position.set(s * 13.25, fY + 6.12, -28.9); tailGrp.add(finY);

    // 100% FLUSH Swept Twin Rudders!
    const rudPiv = pm._makeFinTrailingRudder(tailGrp, s * 13.25, fY + 0.85, -26.8, 5.65, 2.75, 9.45, 3.85, 1.15, 0.28, matBodyAlt);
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

  // 7. INTERNAL X-RAY [X] CUTAWAY (Live HP-Colored Modules: 6 Individual D-18T Cores, 4-Section Wing Spars, SWEPT Wing Fuel Bladders, H-Tail Spars, Pilots & Nose Visor Hyd!)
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
  // Center wing-box collector tank + SWEPT wing fuel bladders (100% flush inside the swept wings!)
  const centerFuelX = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.56, 5.2), mXFuel);
  centerFuelX.position.set(0, fY + 2.68, 3.8); internalGroup.add(centerFuelX);
  for (const [s, mWIn, mWOut] of [[1, mXWingL, mXWingLOut], [-1, mXWingR, mXWingROut]]) {
    const wfPivot = new THREE.Group();
    wfPivot.position.set(0, fY + 2.74, 4.35);
    wfPivot.rotation.z = -s * 0.060;
    const wingFuel = pm._makeExtrudedWing(4.4, 1.6, 26.5, 9.3, 0.42, mXFuel);
    wingFuel.scale.x = s;
    wfPivot.add(wingFuel);
    internalGroup.add(wfPivot);

    const sparIn = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.38, 0.48), mWIn);
    sparIn.position.set(s * 7.6, fY + 2.25, 1.8);
    sparIn.rotation.y = s * 0.34; sparIn.rotation.z = -s * 0.060;
    internalGroup.add(sparIn);
    const sparOut = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.30, 0.40), mWOut);
    sparOut.position.set(s * 24.4, fY + 1.25, -4.3);
    sparOut.rotation.y = s * 0.34; sparOut.rotation.z = -s * 0.060;
    internalGroup.add(sparOut);
    // Twin-Boom H-Tail vertical fin spars
    const finSparX = new THREE.Mesh(new THREE.BoxGeometry(0.28, 8.8, 0.40), mXTail);
    finSparX.position.set(s * 13.25, fY + 5.25, -28.6); finSparX.rotation.x = -0.38; internalGroup.add(finSparX);
  }
  const engCoreDefs = [
    [ 25.2, 0.4, mXEng1, "engine1"], [ 17.8, 3.2, mXEng2, "engine2"], [ 10.4, 5.9, mXEng3, "engine3"],
    [-10.4, 5.9, mXEng4, "engine4"], [-17.8, 3.2, mXEng5, "engine5"], [-25.2, 0.4, mXEng6, "engine6"]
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
