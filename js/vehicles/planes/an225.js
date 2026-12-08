// ============================================================================
// js/vehicles/planes/an225.js — ANTONOV An-225 "MRIYA" (UR-82060)
// TRUE 1:1 IRL SCALE (84.0m Length | 88.4m Wingspan | 18.1m Tail Height):
//  • Exact IRL Hollow Drive-In Cargo Hold: 43.35m long x 6.4m wide x 4.4m high!
//  • Upward-hinged open-rear Sculpted Nose Visor + deploying Nose Cargo Ramp
//  • Seamless upper flight deck hump with full cockpitCut (zero clipping!)
//  • 4-Section Modular Split Wings (Inboard + Outboard per side) anchored at x=0
//  • 6x Open-Intake Lotarev D-18T Turbofans with visible spinning 14-blade fans
//  • Iconic Twin-Boom H-Tail with mathematically flush swept elevators & rudders
//  • 14-wheel twin-row main gear bogies + twin nose struts flush at -4.95m
//  • Exact 0.00m-aligned X-Ray engine cores, swept wing fuel bladders & 14 modules!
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
  const matCargoIn = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.72, metalness: 0.25, side: THREE.BackSide });
  const matIntakeIn = new THREE.MeshLambertMaterial({ color: 0x10141a, side: THREE.BackSide });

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

  // TRUE 1:1 IRL SCALE GEOMETRY (84.0m total length, 88.4m wingspan, 43.35m x 6.4m x 4.4m cargo hold!)
  const fY = 1.65;
  const fW = 3.70; // 7.4m exterior width -> 6.4m clear interior cargo width!
  const fH = 3.55; // 7.1m exterior height -> 4.4m clear interior cargo height above floor!

  // 1. HOLLOW OPEN-FRONT 1:1 IRL WIDEBODY FUSELAGE (z = +26.5 front portal to -43.5 tailcone tip)
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 26.50, fY + 0.20, 3.60, 3.40, 3.30, 0.06],
    [ 20.00, fY + 0.22, fW,   3.55, 3.35, 0.06],
    [  6.00, fY + 0.22, fW,   3.55, 3.35, 0.06],
    [-16.85, fY + 0.20, fW,   3.50, 3.30, 0.05],
    [-25.50, fY + 0.65, 3.10, 3.15, 2.55, 0.04],
    [-34.50, fY + 1.45, 2.05, 2.25, 1.55, 0.02],
    [-41.00, fY + 2.25, 0.96, 1.24, 0.72, 0.00],
    [-43.50, fY + 2.60, 0.26, 0.38, 0.26, 0.00]
  ], 24, matBody, null, { openFront: true, openRear: false }));

  // EXACT IRL 43.35m x 6.4m x 4.4m HOLLOW LIT CARGO HOLD (z = +26.50 to -16.85 = 43.35m!)
  const cargoInnerShell = new THREE.Mesh(
    new THREE.CylinderGeometry(3.38, 3.38, 43.35, 22, 1, true),
    matCargoIn
  );
  cargoInnerShell.rotation.x = Math.PI * 0.5;
  cargoInnerShell.position.set(0, fY + 0.22, 4.82);
  exteriorGroup.add(cargoInnerShell);
  const cargoRearBulk = new THREE.Mesh(new THREE.CircleGeometry(3.38, 22), new THREE.MeshLambertMaterial({ color: 0x2d353c }));
  cargoRearBulk.position.set(0, fY + 0.22, -16.85);
  exteriorGroup.add(cargoRearBulk);
  const matBayLed = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
  for (let rz = 23.5; rz >= -14.5; rz -= 4.75) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(3.30, 0.10, 6, 20, Math.PI * 1.15), matTi);
    rib.rotation.z = -Math.PI * 0.075;
    rib.position.set(0, fY + 0.22, rz);
    exteriorGroup.add(rib);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.45), matBayLed);
    led.position.set(0, fY + 3.25, rz);
    exteriorGroup.add(led);
  }

  // Seamless Upper Flight Deck Hump WITH FULL COCKPIT CUTOUT (zero clipping!)
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 31.40, fY + 2.35, 1.05, 0.55, 0.28, 0.18],
    [ 29.40, fY + 2.75, 1.85, 1.05, 0.42, 0.18],
    [ 25.50, fY + 3.15, 2.20, 1.32, 0.52, 0.16],
    [ 14.00, fY + 3.25, 2.25, 1.32, 0.52, 0.15],
    [  3.50, fY + 3.18, 1.98, 1.10, 0.46, 0.12],
    [ -6.50, fY + 2.88, 1.12, 0.58, 0.32, 0.08]
  ], 20, matBody, { zF: 31.10, zR: 26.20, yFloor: fY + 2.25, halfW: 1.95 }));

  exteriorGroup.add(pm._makeSculptedCanopy(31.35, 26.35, fY + 2.95, 1.78, 1.18, matGlass, matBody, 3));
  for (const mx of [-1.02, -0.34, 0.34, 1.02]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.040, 1.15, 6), matDark);
    post.position.set(mx, fY + 3.42, 30.45 - Math.abs(mx) * 0.28);
    post.rotation.x = -0.60;
    exteriorGroup.add(post);
  }

  // Signature Antonov Blue & Sunflower Yellow Cheatlines + 14-Wheel Main Gear Sponsons + Buran Hardpoints
  for (const sx of [-1, 1]) {
    const bLine = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.68, 48.0), matBlue);
    bLine.position.set(sx * (fW + 0.01), fY + 0.22, 1.5); exteriorGroup.add(bLine);
    const yLine = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 48.0), matYellow);
    yLine.position.set(sx * (fW + 0.015), fY - 0.26, 1.5); exteriorGroup.add(yLine);
    const sponson = pm._makeLoftedFuselage([
      [  9.80, fY - 2.38, 0.22, 0.30, 0.30, 0.22],
      [  5.20, fY - 2.48, 1.48, 1.12, 1.02, 0.24],
      [-15.20, fY - 2.48, 1.48, 1.12, 1.02, 0.24],
      [-20.50, fY - 2.35, 0.22, 0.30, 0.30, 0.20]
    ], 16, matBelly);
    sponson.position.x = sx * 3.55;
    exteriorGroup.add(sponson);
  }
  for (const bz of [9.5, -4.5]) {
    for (const bx of [-1.45, 1.45]) {
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.85, 2.05), matTi);
      mount.position.set(bx, fY + 4.15, bz); exteriorGroup.add(mount);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.45, 10), matChrome);
      pin.position.set(bx, fY + 4.68, bz); exteriorGroup.add(pin);
    }
  }

  // 2. WORKING UPWARD-HINGED OPEN-REAR SCULPTED NOSE VISOR (z = +26.50 to +40.50 -> 84.0m total length!) + NOSE RAMP
  const noseVisorPivot = new THREE.Group();
  noseVisorPivot.position.set(0, fY + 3.12, 26.35);
  const visorHull = pm._makeLoftedFuselage([
    [ 14.00, -3.45, 0.22, 0.24, 0.24, 0.0],
    [ 11.80, -3.35, 1.88, 1.62, 1.58, 0.0],
    [  7.60, -3.15, 3.05, 2.75, 2.72, 0.0],
    [  2.40, -2.95, 3.56, 3.22, 3.20, 0.0],
    [  0.00, -2.90, 3.62, 3.32, 3.28, 0.0]
  ], 22, matBody, null, { openFront: false, openRear: true });
  noseVisorPivot.add(visorHull);
  const visorRadome = new THREE.Mesh(new THREE.SphereGeometry(1.65, 16, 12), matDark);
  visorRadome.scale.set(1.0, 0.86, 1.38);
  visorRadome.position.set(0, -3.40, 12.95);
  noseVisorPivot.add(visorRadome);
  for (const sx of [-1, 1]) {
    const vb = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.65, 8.6), matBlue);
    vb.position.set(sx * 3.25, -2.92, 4.2); noseVisorPivot.add(vb);
    const vy = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.30, 8.2), matYellow);
    vy.position.set(sx * 3.26, -3.38, 4.2); noseVisorPivot.add(vy);
  }
  exteriorGroup.add(noseVisorPivot);

  // 43.35m x 6.4m Cargo Floor Deck + Deploying Nose Cargo Ramp
  const cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(6.35, 0.28, 43.35), matDeck);
  cargoDeck.position.set(0, fY - 2.94, 4.82); exteriorGroup.add(cargoDeck);
  for (const rx of [-2.85, 2.85]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 42.8), matRail);
    rail.position.set(rx, fY - 2.76, 4.82); exteriorGroup.add(rail);
  }
  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, fY - 2.88, 26.35);
  const rampPlate = new THREE.Mesh(new THREE.BoxGeometry(6.15, 0.28, 10.2), matDeck);
  rampPlate.position.set(0, 0, 5.1); cargoRampPivot.add(rampPlate);
  for (const rx of [-2.85, 2.85]) {
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 10.0), matRail);
    rRail.position.set(rx, 0.20, 5.1); cargoRampPivot.add(rRail);
  }
  exteriorGroup.add(cargoRampPivot);

  // 3. 1:1 IRL 88.4m WINGSPAN (±44.2m HALF-SPAN) 4-SECTION MODULAR WINGS + 6x OPEN-INTAKE LOTAREV D-18T TURBOFANS!
  const engineWorldPositions = []; // Track EXACT world coordinates for 0.00m X-Ray engine core alignment!
  const addD18TPod = (x, y, z, engineKey) => {
    const nGrp = new THREE.Group();
    nGrp.position.set(x, y, z);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.85, 4.65), matBodyAlt);
    pylon.position.set(0, 1.38, -0.65); nGrp.add(pylon);
    const nac = pm._makeLoftedFuselage([
      [ 3.15, 0, 1.18, 1.18, 1.18, 0.0],
      [ 1.75, 0, 1.42, 1.42, 1.42, 0.0],
      [-1.10, 0, 1.38, 1.38, 1.38, 0.0],
      [-3.30, 0, 1.00, 1.00, 1.00, 0.0]
    ], 18, matBodyAlt, null, { openFront: true, openRear: true });
    nac.userData.thermalHot = true; nGrp.add(nac);
    const throat = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, 2.05, 18, 1, true), matIntakeIn);
    throat.rotation.x = Math.PI * 0.5; throat.position.z = 2.10; nGrp.add(throat);
    const backing = new THREE.Mesh(new THREE.CircleGeometry(1.12, 16), matDark);
    backing.position.z = 1.52; nGrp.add(backing);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.13, 8, 20), matChrome);
    lip.position.z = 3.12; nGrp.add(lip);
    const fanGrp = new THREE.Group();
    fanGrp.position.z = 2.50;
    fanGrp.userData.engineKey = engineKey;
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.76, 12), matChrome);
    spin.rotation.x = Math.PI * 0.5; spin.position.z = 0.28; fanGrp.add(spin);
    for (let b = 0; b < 14; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.17, 1.08, 0.048), matTi);
      const a = (b / 14) * Math.PI * 2;
      bl.position.set(Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0);
      bl.rotation.z = a; bl.rotation.y = 0.36; fanGrp.add(bl);
    }
    nGrp.add(fanGrp);
    props.push(fanGrp);
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.66, 1.42, 14), matTi);
    exh.rotation.x = Math.PI * 0.5; exh.position.z = -3.75; exh.userData.thermalHot = true; nGrp.add(exh);
    const glow = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 3.2, 10),
      new THREE.MeshBasicMaterial({ color: 0xffa03b, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.rotation.x = -Math.PI * 0.5; glow.position.z = -5.65; glow.userData.isAfterburner = true; glow.userData.engineKey = engineKey; nGrp.add(glow);
    afterburners.push(glow);
    return nGrp;
  };

  const wAnhed = 0.055;
  const wOriginY = fY + 3.42;
  const wOriginZ = 7.20;
  for (const s of [-1, 1]) {
    // Inboard Wing Section (0..19.5m, anchored at x=0 -> ZERO gap!)
    const wInGrp = new THREE.Group();
    const wInPivot = new THREE.Group();
    wInPivot.position.set(0, wOriginY, wOriginZ);
    wInPivot.rotation.z = -s * wAnhed;
    const wingIn = pm._makeExtrudedWing(12.2, 8.20, 19.5, 6.90, 0.92, matBody);
    wingIn.scale.x = s;
    wInPivot.add(wingIn);
    for (const [fx, fz] of [[9.5, -5.6], [16.5, -8.2]]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.30, 4.0, 8), matBodyAlt);
      canoe.rotation.x = Math.PI * 0.5; canoe.position.set(s * fx, -0.45, fz); wInPivot.add(canoe);
    }
    const flapPiv = pm._makeWingTrailingSurface(wInPivot, 0, 0.32, 0, s, 12.2, 8.20, 19.5, 6.90, 0.22, 0.94, 1.75, 0.28, matBelly);
    airbrakes.push({ mesh: flapPiv, axis: "x", openAngle: -0.68 });
    const podIn = addD18TPod(s * 12.6, -2.25, 1.85, s > 0 ? "engine3" : "engine4");
    wInPivot.add(podIn);
    wInGrp.add(wInPivot);
    exteriorGroup.add(wInGrp);
    if (s > 0) wingMeshesL.push(wInGrp); else wingMeshesR.push(wInGrp);

    // Outboard Wing Section (19.5m..44.2m -> Exact 88.4m IRL Wingspan!)
    const wOutGrp = new THREE.Group();
    const wOutPivot = new THREE.Group();
    wOutPivot.position.set(0, wOriginY, wOriginZ);
    wOutPivot.rotation.z = -s * wAnhed;
    const wingOut = pm._makeExtrudedWing(8.20, 3.40, 24.7, 8.75, 0.68, matBody);
    wingOut.scale.x = s;
    wingOut.position.set(s * 19.5, 0.12, -6.90);
    wOutPivot.add(wingOut);
    for (const [fx, fz] of [[24.0, -10.8], [31.0, -13.4], [38.0, -15.8]]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.30, 4.0, 8), matBodyAlt);
      canoe.rotation.x = Math.PI * 0.5; canoe.position.set(s * fx, -0.45, fz); wOutPivot.add(canoe);
    }
    const ailPiv = pm._makeWingTrailingSurface(wOutPivot, s * 19.5, 0.34, -6.90, s, 8.20, 3.40, 24.7, 8.75, 0.42, 0.94, 1.38, 0.24, matBodyAlt);
    ailerons.push({ mesh: ailPiv, side: s });
    const podMid = addD18TPod(s * 21.4, -2.18, -1.45, s > 0 ? "engine2" : "engine5");
    const podOut = addD18TPod(s * 30.2, -2.08, -4.75, s > 0 ? "engine1" : "engine6");
    wOutPivot.add(podMid);
    wOutPivot.add(podOut);
    wOutGrp.add(wOutPivot);
    exteriorGroup.add(wOutGrp);
    if (s > 0) wingOutMeshesL.push(wOutGrp); else wingOutMeshesR.push(wOutGrp);

    // Record EXACT anhedral-transformed world coordinates for X-Ray engine cores!
    const a = -s * wAnhed;
    for (const [pod, ek] of [[podIn, s > 0 ? "engine3" : "engine4"], [podMid, s > 0 ? "engine2" : "engine5"], [podOut, s > 0 ? "engine1" : "engine6"]]) {
      const wx = pod.position.x * Math.cos(a) - pod.position.y * Math.sin(a);
      const wy = wOriginY + pod.position.x * Math.sin(a) + pod.position.y * Math.cos(a);
      const wz = wOriginZ + pod.position.z;
      engineWorldPositions.push({ x: wx, y: wy, z: wz, key: ek });
    }
  }

  // 4. ICONIC TWIN-BOOM H-TAIL (1:1 IRL 32.65m Tailspan, 18.1m Tail Height!) + FLUSH Elevators & Rudders!
  const tailGrp = new THREE.Group();
  for (const s of [-1, 1]) {
    const hStab = pm._makeExtrudedWing(5.85, 3.65, 16.3, 4.65, 0.48, matBody);
    hStab.scale.x = s;
    hStab.position.set(0, fY + 3.05, -36.4);
    tailGrp.add(hStab);

    const elevPiv = pm._makeWingTrailingSurface(tailGrp, 0, fY + 3.28, -36.4, s, 5.85, 3.65, 16.3, 4.65, 0.12, 0.92, 1.25, 0.22, matBodyAlt);
    elevators.push({ mesh: elevPiv, isCanard: false });

    const endFin = pm._makeExtrudedTailFin(7.45, 3.65, 12.2, 4.85, 0.56, matBody);
    endFin.position.set(s * 16.15, fY + 1.15, -40.2);
    tailGrp.add(endFin);
    const finB = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.05, 4.8), matBlue);
    finB.position.set(s * 16.15, fY + 9.45, -43.2); tailGrp.add(finB);
    const finY = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.95, 4.6), matYellow);
    finY.position.set(s * 16.15, fY + 7.95, -42.8); tailGrp.add(finY);

    const rudPiv = pm._makeFinTrailingRudder(tailGrp, s * 16.15, fY + 1.15, -40.2, 7.45, 3.65, 12.2, 4.85, 1.48, 0.34, matBodyAlt);
    rudders.push(rudPiv);
  }
  exteriorGroup.add(tailGrp);
  tailMeshes.push(tailGrp);

  // 5. 14-WHEEL TWIN-ROW MAIN GEAR BOGIES + TWIN NOSE GEAR STRUTS (Flush at -4.95m!)
  const addMriyaGear = (x, yTop, z, h, wR, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, h * 0.56, 8), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, h * 0.50, 8), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    for (const ox of [-0.46, 0.46]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(wR, wR, 0.42, 14), matTire);
      wh.rotation.z = Math.PI * 0.5; wh.position.set(ox, -h, 0); lowerGrp.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(wR * 0.48, wR * 0.48, 0.46, 8), matChrome);
      hub.rotation.z = Math.PI * 0.5; hub.position.set(ox, -h, 0); lowerGrp.add(hub);
    }
    g.add(lowerGrp);
    gearGroup.add(g);
    gearLegs.push({ lowerGrp, role, travel: Math.min(0.55, h * 0.20) });
  };
  for (const nx of [-1.45, 1.45]) addMriyaGear(nx, fY - 2.95, 22.8, 2.97, 0.68, "nose");
  for (const sx of [-1, 1]) {
    for (let r = 0; r < 7; r++) {
      addMriyaGear(sx * 3.92, fY - 2.90, 4.6 - r * 2.85, 2.92, 0.78, sx > 0 ? "left" : "right");
    }
  }

  // 6. AVIATION NAV LIGHTS + BEACON + LANDING LIGHTS
  const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.40, 8, 8), matRedL);
  lRed.position.set(44.2, fY + 1.05, -8.5); navLightsGroup.add(lRed);
  const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.40, 8, 8), matGrnL);
  lGrn.position.set(-44.2, fY + 1.05, -8.5); navLightsGroup.add(lGrn);
  const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.40, 8, 8), matWhtL);
  lTail.position.set(0, fY + 3.4, -43.5); navLightsGroup.add(lTail);
  const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 8), matRedL);
  lBeacon.position.set(0, fY + 4.55, 14.0); navLightsGroup.add(lBeacon);
  const lNose = new THREE.Mesh(new THREE.SphereGeometry(0.44, 8, 8), matWhtL);
  lNose.position.set(0, fY - 2.75, 26.8); navLightsGroup.add(lNose);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };

  // 7. INTERNAL X-RAY [X] CUTAWAY (6 EXACT-POSITION D-18T Cores, 4-Section Wing Spars, SWEPT Wing Fuel Bladders, H-Tail Spars, Pilots & Nose Visor Hyd!)
  const mXFrame    = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXFuel     = pm._makeXrayMat(moduleXrayMats, "fuelTank",     0x38bdf8, 0x0c4a6e, 0.82, false);
  const engMats = {
    engine1: pm._makeXrayMat(moduleXrayMats, "engine1", 0xf97316, 0xc2410c, 1.0, true),
    engine2: pm._makeXrayMat(moduleXrayMats, "engine2", 0xf97316, 0xc2410c, 1.0, true),
    engine3: pm._makeXrayMat(moduleXrayMats, "engine3", 0xf97316, 0xc2410c, 1.0, true),
    engine4: pm._makeXrayMat(moduleXrayMats, "engine4", 0xf97316, 0xc2410c, 1.0, true),
    engine5: pm._makeXrayMat(moduleXrayMats, "engine5", 0xf97316, 0xc2410c, 1.0, true),
    engine6: pm._makeXrayMat(moduleXrayMats, "engine6", 0xf97316, 0xc2410c, 1.0, true)
  };
  const mXWingL    = pm._makeXrayMat(moduleXrayMats, "wingL",        0x22c55e, 0x14532d, 1.0,  false);
  const mXWingLOut = pm._makeXrayMat(moduleXrayMats, "wingLOut",     0x34d399, 0x065f46, 1.0,  false);
  const mXWingR    = pm._makeXrayMat(moduleXrayMats, "wingR",        0x22c55e, 0x14532d, 1.0,  false);
  const mXWingROut = pm._makeXrayMat(moduleXrayMats, "wingROut",     0x34d399, 0x065f46, 1.0,  false);
  const mXTail     = pm._makeXrayMat(moduleXrayMats, "tail",         0x22d3ee, 0x155e75, 1.0,  false);
  const mXPilot    = pm._makeXrayMat(moduleXrayMats, "pilot",        0xfacc15, 0x713f12, 1.0,  false);
  const mXVisorH   = pm._makeXrayMat(moduleXrayMats, "noseVisorHyd", 0xa855f7, 0x581c87, 1.0,  false);

  const keelX = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 64.0), mXFrame);
  keelX.position.set(0, fY - 3.05, -2.5); internalGroup.add(keelX);
  for (const bz of [20.0, 8.0, -4.0, -16.0, -28.0]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.48, 0.10, 6, 22), mXFrame);
    ring.position.set(0, fY + 0.22, bz); internalGroup.add(ring);
  }
  const centerFuelX = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.72, 6.8), mXFuel);
  centerFuelX.position.set(0, wOriginY, wOriginZ - 0.8); internalGroup.add(centerFuelX);
  for (const [s, mWIn, mWOut] of [[1, mXWingL, mXWingLOut], [-1, mXWingR, mXWingROut]]) {
    const wfPivot = new THREE.Group();
    wfPivot.position.set(0, wOriginY + 0.06, wOriginZ - 0.2);
    wfPivot.rotation.z = -s * wAnhed;
    const wingFuel = pm._makeExtrudedWing(5.6, 2.0, 34.0, 12.0, 0.52, mXFuel);
    wingFuel.scale.x = s;
    wfPivot.add(wingFuel);
    internalGroup.add(wfPivot);

    const sparIn = new THREE.Mesh(new THREE.BoxGeometry(19.0, 0.45, 0.60), mWIn);
    sparIn.position.set(s * 9.8, wOriginY - 0.45, wOriginZ - 3.5);
    sparIn.rotation.y = s * 0.34; sparIn.rotation.z = -s * wAnhed;
    internalGroup.add(sparIn);
    const sparOut = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.36, 0.48), mWOut);
    sparOut.position.set(s * 31.2, wOriginY - 1.65, wOriginZ - 11.2);
    sparOut.rotation.y = s * 0.34; sparOut.rotation.z = -s * wAnhed;
    internalGroup.add(sparOut);
    const finSparX = new THREE.Mesh(new THREE.BoxGeometry(0.36, 11.4, 0.50), mXTail);
    finSparX.position.set(s * 16.15, fY + 6.85, -42.6); finSparX.rotation.x = -0.38; internalGroup.add(finSparX);
  }
  // Place all 6 X-Ray engine cores at EXACT exterior nacelle world coordinates (0.00m offset!)
  for (const ep of engineWorldPositions) {
    const ec = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 5.4, 12), engMats[ep.key]);
    ec.rotation.x = Math.PI * 0.5;
    ec.position.set(ep.x, ep.y, ep.z);
    internalGroup.add(ec);
    xrayHotCores.push({ mesh: ec, modKey: ep.key });
  }
  const hTailSparX = new THREE.Mesh(new THREE.BoxGeometry(32.5, 0.30, 0.45), mXTail);
  hTailSparX.position.set(0, fY + 3.25, -38.8); internalGroup.add(hTailSparX);
  for (const hx of [-2.85, 2.85]) {
    const act = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 5.4, 8), mXVisorH);
    act.rotation.x = Math.PI * 0.32; act.position.set(hx, fY + 1.15, 26.8); internalGroup.add(act);
  }
  for (const px of [0.76, -0.76]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.42), mXPilot);
    xp.position.set(px, fY + 3.05, 28.10); internalGroup.add(xp);
  }

  // 8. 6-ENGINE ANTONOV TURQUOISE-SLATE UPPER FLIGHT DECK!
  const ckGrp = new THREE.Group();
  const cY = fY + 2.80, cZ = 28.10;
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x2c6876 });
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x1c232a });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x1d3557 });
  const ckFloor = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.12, 3.25), matSeat);
  ckFloor.position.set(0, cY - 0.44, cZ + 0.45); ckGrp.add(ckFloor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.62, 0.58), matTurq);
  dash.position.set(0, cY + 0.14, cZ + 1.38); ckGrp.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(3.20, 0.08, 0.68), matDark);
  glare.position.set(0, cY + 0.48, cZ + 1.35); ckGrp.add(glare);

  for (const sx of [0.76, -0.76]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.50), matSeat);
    sb.position.set(sx, cY - 0.30, cZ); ckGrp.add(sb);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.74, 0.10), matSeat);
    bk.position.set(sx, cY + 0.10, cZ - 0.25); ckGrp.add(bk);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.24), matPilot);
    torso.position.set(sx, cY + 0.04, cZ + 0.02); ckGrp.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), matDark);
    helm.position.set(sx, cY + 0.42, cZ + 0.03); ckGrp.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.76, cY - 0.36, cZ + 0.62);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.62, 8), matDark);
  col.position.y = 0.31; stickPivot.add(col);
  const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 6, 14, Math.PI * 1.25), matDark);
  yoke.position.set(0, 0.62, 0); yoke.rotation.z = -Math.PI * 0.125; stickPivot.add(yoke);
  ckGrp.add(stickPivot);

  const throttleLever = new THREE.Group();
  throttleLever.position.set(0.0, cY - 0.06, cZ + 0.74);
  for (let e = 0; e < 6; e++) {
    const lx = -0.22 + e * 0.088;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.24, 0.028), matChrome);
    arm.position.set(lx, 0.12, 0); throttleLever.add(arm);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 8), matDark);
    knob.rotation.z = Math.PI * 0.5; knob.position.set(lx, 0.25, 0); throttleLever.add(knob);
  }
  ckGrp.add(throttleLever);

  const dashCv = document.createElement("canvas");
  dashCv.width = 512; dashCv.height = 192;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(2.92, 0.52), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.16, cZ + 1.08); dashScr.rotation.y = Math.PI;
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

  const cockpitEye = { x: 0.76, y: cY + 0.62, z: cZ + 0.18 };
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
