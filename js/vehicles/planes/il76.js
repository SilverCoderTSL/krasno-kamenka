// ============================================================================
// js/vehicles/planes/il76.js — ILYUSHIN IL-76MD "CANDID" STRATEGIC AIRLIFTER
// Museum-Grade Sculpted Lofted Airframe:
//  • Multi-station lofted widebody fuselage + upswept beaver-tail + recessed deck
//  • Sculpted wraparound flight deck canopy + glazed navigator's chin greenhouse
//  • High-mounted swept anhedral extruded wings (-3° droop) with flap-track
//    canoes, animated ailerons & flaps, and 4x lofted Soloviev D-30KP turbofans
//    with chrome intake lips, spinning fan blades & hot exhaust nozzles
//  • Towering swept extruded T-Tail with dorsal bullet fairing, animated rudder
//    & elevators, and tail-gunner turret glass
//  • Lofted bulging main gear sponsons, multi-bogie articulated oleo gear,
//    working animated rear cargo ramp, X-Ray cutaway & Soviet turquoise cockpit!
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.il76 = function buildIl76Mesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  const matBody    = new THREE.MeshStandardMaterial({ color: 0xe4e9f0, roughness: 0.28, metalness: 0.28 });
  const matBodyAlt = new THREE.MeshStandardMaterial({ color: 0xc2ccd8, roughness: 0.36, metalness: 0.36 });
  const matBelly   = new THREE.MeshStandardMaterial({ color: 0x94a2b2, roughness: 0.38, metalness: 0.40 });
  const matBlue    = new THREE.MeshStandardMaterial({ color: 0x1a4ea8, roughness: 0.30, metalness: 0.34 });
  const matRed     = new THREE.MeshStandardMaterial({ color: 0xc81e2b, roughness: 0.32, metalness: 0.30 });
  const matDark    = new THREE.MeshStandardMaterial({ color: 0x1a2028, roughness: 0.54, metalness: 0.65 });
  const matChrome  = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.16, metalness: 0.92 });
  const matTi      = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.34, metalness: 0.82 });
  const matTire    = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
  const matDeck    = new THREE.MeshLambertMaterial({ color: 0x3b4248 });
  const matRail    = new THREE.MeshBasicMaterial({ color: 0xeab308 });
  const matGlass   = new THREE.MeshStandardMaterial({
    color: 0x38bdf8, emissive: 0x07263d, emissiveIntensity: 0.38,
    roughness: 0.06, metalness: 0.82, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matAmberL  = new THREE.MeshBasicMaterial({ color: 0xffb703 });

  const props = [], afterburners = [], vtolNozzles = [], vtolDoors = [];
  const ailerons = [], elevators = [], rudders = [], airbrakes = [];
  const gearLegs = [], fuelVisuals = [], xrayRotors = [], xrayLiftFans = [], xrayHotCores = [];
  const moduleXrayMats = {}, pilotBodyMeshes = [];
  const wingMeshesL = [], wingMeshesR = [], tailMeshes = [];

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  navLightsGroup.visible = false;
  exteriorGroup.add(gearGroup);
  root.add(navLightsGroup);

  const fY = 0.89;
  const fR = 2.15;

  // 1. SCULPTED MULTI-STATION LOFTED IL-76MD WIDEBODY FUSELAGE (Widened cockpitCut + hollow rear cargo bay!)
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 18.20, fY - 0.36, 0.12, 0.14, 0.14, 0.0],
    [ 17.10, fY - 0.28, 0.96, 0.72, 0.76, 0.0],
    [ 15.20, fY - 0.12, 1.62, 1.18, 1.24, 0.0],
    [ 13.10, fY + 0.08, 2.02, 1.88, 1.82, 0.0],
    [ 10.60, fY + 0.12, fR,   2.22, 2.04, 0.0],
    [  2.40, fY + 0.14, fR,   2.28, 2.05, 0.0],
    [ -6.80, fY + 0.14, fR,   2.24, 2.04, 0.0],
    [ -8.85, fY + 0.22, 2.04, 2.16, 1.86, 0.0]
  ], 24, matBody, { zF: 15.10, zR: 11.20, yFloor: fY + 0.44, halfW: 1.56 }, { openFront: false, openRear: true }));

  // Upswept rear tailcone (open front above rear cargo portal so tanks drive right into the hollow hold!)
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ -8.85, fY + 0.85, 1.85, 1.55, 0.82, 0.0],
    [-12.20, fY + 0.95, 1.62, 1.50, 0.86, 0.0],
    [-15.60, fY + 1.15, 1.18, 1.28, 0.76, 0.0],
    [-18.80, fY + 1.42, 0.56, 0.76, 0.44, 0.0],
    [-20.15, fY + 1.56, 0.22, 0.34, 0.22, 0.0]
  ], 20, matBody, null, { openFront: true, openRear: false }));

  // Hollow interior cargo hold liner + ribs + overhead LEDs
  const matCargoIn = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.72, metalness: 0.25, side: THREE.BackSide });
  const cargoShell = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.98, 17.5, 18, 1, true), matCargoIn);
  cargoShell.rotation.x = Math.PI * 0.5;
  cargoShell.position.set(0, fY + 0.12, -0.1);
  exteriorGroup.add(cargoShell);
  const matBayLed = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
  for (let rz = 6.5; rz >= -7.5; rz -= 3.5) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.32), matBayLed);
    led.position.set(0, fY + 1.92, rz);
    exteriorGroup.add(led);
  }

  // Black nose weather radome cap + chin radar pod + iconic glazed navigator's chin greenhouse!
  const radome = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 12), matDark);
  radome.scale.set(1.0, 0.82, 1.35);
  radome.position.set(0, fY - 0.30, 17.55);
  exteriorGroup.add(radome);
  const chinPod = pm._makeLoftedFuselage([
    [ 15.80, fY - 1.55, 0.10, 0.10, 0.10, 0.0],
    [ 14.40, fY - 1.58, 0.62, 0.34, 0.38, 0.0],
    [ 12.60, fY - 1.55, 0.12, 0.12, 0.12, 0.0]
  ], 14, matDark);
  exteriorGroup.add(chinPod);

  // Glazed navigator's nose greenhouse (lower chin windows with mullions!)
  const navGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 1.42, 1.85, 14, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    matGlass
  );
  navGlass.rotation.x = Math.PI * 0.5;
  navGlass.position.set(0, fY - 0.68, 16.05);
  exteriorGroup.add(navGlass);
  for (const gx of [-0.55, 0, 0.55]) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 1.75), matBody);
    mull.position.set(gx, fY - 0.82, 16.05);
    exteriorGroup.add(mull);
  }

  // Sculpted Wraparound Pilot Flight Deck Canopy (matches Sokol-700 / An-2 craftsmanship!)
  exteriorGroup.add(pm._makeSculptedCanopy(14.95, 11.15, fY + 1.24, 1.44, 0.96, matGlass, matBody, 3));
  for (const mx of [-0.72, 0, 0.72]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.95, 6), matDark);
    post.position.set(mx, fY + 1.62, 14.28 - Math.abs(mx) * 0.25);
    post.rotation.x = -0.58;
    exteriorGroup.add(post);
  }

  // Dorsal wing-box fairing hump & Aeroflot / VKS blue-red cheatlines + cabin portholes
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 8.20, fY + 2.15, 0.95, 0.28, 0.20, 0.25],
    [ 4.20, fY + 2.38, 1.88, 0.44, 0.28, 0.25],
    [-2.40, fY + 2.35, 1.78, 0.42, 0.26, 0.22],
    [-6.60, fY + 2.10, 0.88, 0.24, 0.18, 0.18]
  ], 18, matBodyAlt));

  for (const sx of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 21.8), matBlue);
    stripe.position.set(sx * (fR + 0.01), fY + 0.22, 1.6);
    exteriorGroup.add(stripe);
    const pinStripe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 21.2), matRed);
    pinStripe.position.set(sx * (fR + 0.015), fY + 0.45, 1.6);
    exteriorGroup.add(pinStripe);
    // Iconic bulging lofted main gear sponsons hugging lower fuselage flanks!
    const sponson = pm._makeLoftedFuselage([
      [ 4.40, fY - 1.38, 0.12, 0.18, 0.18, 0.20],
      [ 2.20, fY - 1.44, 0.88, 0.72, 0.66, 0.22],
      [-4.20, fY - 1.44, 0.88, 0.72, 0.66, 0.22],
      [-6.80, fY - 1.36, 0.14, 0.20, 0.18, 0.18]
    ], 16, matBelly);
    sponson.position.x = sx * 2.08;
    exteriorGroup.add(sponson);
    // Forward cabin portholes
    for (let wi = 0; wi < 4; wi++) {
      const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 10), matGlass);
      ph.rotation.z = Math.PI * 0.5;
      ph.position.set(sx * (fR + 0.01), fY + 0.78, 9.6 - wi * 1.15);
      exteriorGroup.add(ph);
    }
  }

  // 2. ANIMATED REAR CLAMSHELL CARGO RAMP & INTERIOR CARGO HOLD DECK (Loads cars & tanks!)
  const cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.18, 16.5), matDeck);
  cargoDeck.position.set(0, fY - 1.56, -0.5);
  exteriorGroup.add(cargoDeck);
  for (const rx of [-1.42, 1.42]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 16.0), matRail);
    rail.position.set(rx, fY - 1.44, -0.5);
    exteriorGroup.add(rail);
  }
  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, fY - 1.52, -8.85);
  cargoRampPivot.rotation.x = 0.36;
  const rampPlate = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.20, 5.4), matDeck);
  rampPlate.position.set(0, 0, -2.7);
  cargoRampPivot.add(rampPlate);
  const rampSkin = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.10, 5.4), matBelly);
  rampSkin.position.set(0, -0.14, -2.7);
  cargoRampPivot.add(rampSkin);
  for (const rx of [-1.52, 1.52]) {
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 5.2), matRail);
    rRail.position.set(rx, 0.14, -2.7);
    cargoRampPivot.add(rRail);
  }
  exteriorGroup.add(cargoRampPivot);

  // 3. HIGH-MOUNTED SWEPT ANHEDRAL EXTRUDED WINGS (Root at x=0 -> ZERO gap!) + 4x OPEN-INTAKE D-30KP TURBOFANS!
  const matIntakeIn = new THREE.MeshLambertMaterial({ color: 0x10141a, side: THREE.BackSide });
  const addTurbofanPod = (x, y, z, engineKey) => {
    const nGrp = new THREE.Group();
    nGrp.position.set(x, y, z);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.28, 3.25), matBodyAlt);
    pylon.position.set(0, 0.92, -0.45);
    nGrp.add(pylon);
    // OPEN-ENDED lofted Soloviev D-30KP nacelle (NO white cap blocking the fan!)
    const nac = pm._makeLoftedFuselage([
      [ 2.25, 0, 0.72, 0.72, 0.72, 0.0],
      [ 1.35, 0, 0.84, 0.84, 0.84, 0.0],
      [-0.85, 0, 0.82, 0.82, 0.82, 0.0],
      [-2.45, 0, 0.62, 0.62, 0.62, 0.0]
    ], 18, matBodyAlt, null, { openFront: true, openRear: true });
    nac.userData.thermalHot = true;
    nGrp.add(nac);
    const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.35, 16, 1, true), matIntakeIn);
    throat.rotation.x = Math.PI * 0.5; throat.position.z = 1.55; nGrp.add(throat);
    const backing = new THREE.Mesh(new THREE.CircleGeometry(0.66, 14), matDark);
    backing.position.z = 1.15; nGrp.add(backing);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.70, 0.09, 8, 20), matChrome);
    lip.position.z = 2.22; nGrp.add(lip);
    const fanGrp = new THREE.Group();
    fanGrp.position.z = 1.82;
    fanGrp.userData.engineKey = engineKey;
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 12), matChrome);
    spinner.rotation.x = Math.PI * 0.5; spinner.position.z = 0.20; fanGrp.add(spinner);
    for (let b = 0; b < 12; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.64, 0.035), matTi);
      const a = (b / 12) * Math.PI * 2;
      bl.position.set(Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0);
      bl.rotation.z = a; bl.rotation.y = 0.34;
      fanGrp.add(bl);
    }
    nGrp.add(fanGrp);
    props.push(fanGrp);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.44, 1.05, 14), matTi);
    exhaust.rotation.x = Math.PI * 0.5; exhaust.position.z = -2.82; exhaust.userData.thermalHot = true; nGrp.add(exhaust);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 12), matDark);
    core.rotation.x = -Math.PI * 0.5; core.position.z = -3.42; nGrp.add(core);
    const glow = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 2.2, 10),
      new THREE.MeshBasicMaterial({ color: 0xff9b38, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.rotation.x = -Math.PI * 0.5; glow.position.z = -4.25; glow.userData.isAfterburner = true; glow.userData.engineKey = engineKey; nGrp.add(glow);
    afterburners.push(glow);
    return nGrp;
  };

  for (const s of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wPivot = new THREE.Group();
    wPivot.position.set(0, fY + 2.12, 3.45);
    wPivot.rotation.z = -s * 0.055; // Signature Il-76 high-wing anhedral droop!
    const wing = pm._makeExtrudedWing(6.50, 2.15, 23.2, 8.15, 0.52, matBody);
    wing.scale.x = s;
    wPivot.add(wing);

    for (const [fx, fz] of [[6.2, -3.4], [10.6, -4.8], [15.0, -6.2], [19.0, -7.4]]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.65, 8), matBodyAlt);
      canoe.rotation.x = Math.PI * 0.5;
      canoe.position.set(s * fx, -0.26, fz);
      wPivot.add(canoe);
    }

    // 100% FLUSH swept ailerons & inboard flaps!
    const ailPiv = pm._makeWingTrailingSurface(wPivot, 0, 0.22, 0, s, 6.50, 2.15, 23.2, 8.15, 0.62, 0.94, 0.88, 0.16, matBodyAlt);
    ailerons.push({ mesh: ailPiv, side: s });

    const flapPiv = pm._makeWingTrailingSurface(wPivot, 0, 0.20, 0, s, 6.50, 2.15, 23.2, 8.15, 0.16, 0.58, 1.12, 0.18, matBelly);
    airbrakes.push({ mesh: flapPiv, axis: "x", openAngle: -0.68 });

    // Twin Soloviev D-30KP Turbofans per wing (4 individual engines: engine1..engine4!)
    wPivot.add(addTurbofanPod(s * 8.2,  -1.45,  0.95, s > 0 ? "engine2" : "engine3"));
    wPivot.add(addTurbofanPod(s * 14.6, -1.35, -1.45, s > 0 ? "engine1" : "engine4"));

    wGrp.add(wPivot);
    exteriorGroup.add(wGrp);
    if (s > 0) wingMeshesL.push(wGrp); else wingMeshesR.push(wGrp);
  }

  // 4. TOWERING SWEPT EXTRUDED T-TAIL + DORSAL BULLET FAIRING + FLUSH RUDDER & ELEVATORS!
  const tailGrp = new THREE.Group();
  const vFin = pm._makeExtrudedTailFin(6.45, 3.25, 8.65, 4.45, 0.46, matBody);
  vFin.position.set(0, fY + 1.55, -14.85);
  tailGrp.add(vFin);
  const tailFlag = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.35, 3.85), matBlue);
  tailFlag.position.set(0, fY + 6.85, -17.65); tailGrp.add(tailFlag);
  const tailFlagR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 3.65), matRed);
  tailFlagR.position.set(0, fY + 7.72, -17.85); tailGrp.add(tailFlagR);

  // 100% FLUSH Swept T-Tail Rudder!
  const rudPiv = pm._makeFinTrailingRudder(tailGrp, 0, fY + 1.55, -14.85, 6.45, 3.25, 8.65, 4.45, 1.18, 0.26, matBodyAlt);
  rudders.push(rudPiv);

  const bullet = pm._makeLoftedFuselage([
    [-14.60, fY + 10.15, 0.10, 0.10, 0.10, 0.0],
    [-16.40, fY + 10.15, 0.56, 0.52, 0.52, 0.0],
    [-20.60, fY + 10.15, 0.48, 0.44, 0.44, 0.0],
    [-22.40, fY + 10.15, 0.10, 0.10, 0.10, 0.0]
  ], 14, matBodyAlt);
  tailGrp.add(bullet);

  for (const s of [-1, 1]) {
    const hStab = pm._makeExtrudedWing(3.45, 1.55, 8.25, 2.95, 0.26, matBody);
    hStab.scale.x = s;
    hStab.position.set(0, fY + 9.95, -18.25);
    tailGrp.add(hStab);
    const elevPiv = pm._makeWingTrailingSurface(tailGrp, 0, fY + 10.08, -18.25, s, 3.45, 1.55, 8.25, 2.95, 0.10, 0.94, 0.78, 0.14, matBodyAlt);
    elevators.push({ mesh: elevPiv, isCanard: false });
  }
  const gunnerGlass = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), matGlass);
  gunnerGlass.scale.set(0.95, 0.85, 1.35);
  gunnerGlass.position.set(0, fY + 1.55, -20.15);
  tailGrp.add(gunnerGlass);
  exteriorGroup.add(tailGrp);
  tailMeshes.push(tailGrp);

  // 5. ARTICULATED MULTI-BOGIE OLEO LANDING GEAR (Quad Nose + Twin 4-Wheel Main Bogies!)
  const addMultiGear = (x, yTop, z, h, wR, wheelOffsets, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, h * 0.56, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h * 0.65, 8), matDark);
    brace.position.set(0, -h * 0.30, -0.45); brace.rotation.x = 0.42; g.add(brace);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, h * 0.50, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.65, 8), matTi);
    axle.rotation.z = Math.PI * 0.5; axle.position.y = -h; lowerGrp.add(axle);
    for (const [ox, oz] of wheelOffsets) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(wR, wR, 0.34, 16), matTire);
      wh.rotation.z = Math.PI * 0.5; wh.position.set(ox, -h, oz); lowerGrp.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(wR * 0.48, wR * 0.48, 0.38, 10), matChrome);
      hub.rotation.z = Math.PI * 0.5; hub.position.set(ox, -h, oz); lowerGrp.add(hub);
    }
    g.add(lowerGrp);
    gearGroup.add(g);
    gearLegs.push({ lowerGrp, role, travel: Math.min(0.45, h * 0.22) });
  };
  addMultiGear( 0.0,  fY - 1.68, 12.6, 1.90, 0.46, [[-0.58, 0], [-0.22, 0], [0.22, 0], [0.58, 0]], "nose");
  addMultiGear( 2.38, fY - 1.62,  0.6, 1.88, 0.54, [[-0.56, 0], [-0.18, 0], [0.18, 0], [0.56, 0]], "left");
  addMultiGear(-2.38, fY - 1.62,  0.6, 1.88, 0.54, [[-0.56, 0], [-0.18, 0], [0.18, 0], [0.56, 0]], "right");
  addMultiGear( 2.38, fY - 1.62, -2.4, 1.88, 0.54, [[-0.56, 0], [-0.18, 0], [0.18, 0], [0.56, 0]], "left");
  addMultiGear(-2.38, fY - 1.62, -2.4, 1.88, 0.54, [[-0.56, 0], [-0.18, 0], [0.18, 0], [0.56, 0]], "right");

  // 6. AVIATION NAV LIGHTS + BEACON + LANDING LIGHTS
  const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), matRedL);
  lRed.position.set(23.2, fY + 0.92, -4.6); navLightsGroup.add(lRed);
  const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), matGrnL);
  lGrn.position.set(-23.2, fY + 0.92, -4.6); navLightsGroup.add(lGrn);
  const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), matWhtL);
  lTail.position.set(0, fY + 10.2, -22.5); navLightsGroup.add(lTail);
  const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), matRedL);
  lBeacon.position.set(0, fY + 2.85, 1.5); navLightsGroup.add(lBeacon);
  const lNose = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), matWhtL);
  lNose.position.set(0, fY - 1.4, 15.8); navLightsGroup.add(lNose);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };

  // 7. INTERNAL X-RAY [X] CUTAWAY (4 Individual D-30KP Cores, Swept Wing Spars, SWEPT Wing Fuel Bladders, T-Tail Spar, Pilots & Ramp Hyd!)
  const mXFrame = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXFuel  = pm._makeXrayMat(moduleXrayMats, "fuelTank",        0x38bdf8, 0x0c4a6e, 0.82, false);
  const mXEng1  = pm._makeXrayMat(moduleXrayMats, "engine1",         0xf97316, 0xc2410c, 1.0,  true);
  const mXEng2  = pm._makeXrayMat(moduleXrayMats, "engine2",         0xf97316, 0xc2410c, 1.0,  true);
  const mXEng3  = pm._makeXrayMat(moduleXrayMats, "engine3",         0xf97316, 0xc2410c, 1.0,  true);
  const mXEng4  = pm._makeXrayMat(moduleXrayMats, "engine4",         0xf97316, 0xc2410c, 1.0,  true);
  const mXWingL = pm._makeXrayMat(moduleXrayMats, "wingL",           0x22c55e, 0x14532d, 1.0,  false);
  const mXWingR = pm._makeXrayMat(moduleXrayMats, "wingR",           0x22c55e, 0x14532d, 1.0,  false);
  const mXTail  = pm._makeXrayMat(moduleXrayMats, "tail",            0x22d3ee, 0x155e75, 1.0,  false);
  const mXPilot = pm._makeXrayMat(moduleXrayMats, "pilot",           0xfacc15, 0x713f12, 1.0,  false);
  const mXRampH = pm._makeXrayMat(moduleXrayMats, "cargoHydraulics", 0xa855f7, 0x581c87, 1.0,  false);

  const keelX = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 30.0), mXFrame);
  keelX.position.set(0, fY - 1.62, 0.5); internalGroup.add(keelX);
  for (const bz of [10.0, 4.0, -2.5, -8.5, -14.5]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.06, 6, 20), mXFrame);
    ring.position.set(0, fY + 0.12, bz); internalGroup.add(ring);
  }
  const centerFuelX = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.40, 3.8), mXFuel);
  centerFuelX.position.set(0, fY + 2.12, 2.8); internalGroup.add(centerFuelX);
  for (const [s, mW] of [[1, mXWingL], [-1, mXWingR]]) {
    const wfPivot = new THREE.Group();
    wfPivot.position.set(0, fY + 2.18, 3.35);
    wfPivot.rotation.z = -s * 0.055;
    const wingFuel = pm._makeExtrudedWing(3.2, 1.1, 18.0, 6.2, 0.32, mXFuel);
    wingFuel.scale.x = s;
    wfPivot.add(wingFuel);
    internalGroup.add(wfPivot);

    const spar = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.26, 0.36), mW);
    spar.position.set(s * 11.2, fY + 1.55, -0.4);
    spar.rotation.y = s * 0.33; spar.rotation.z = -s * 0.055;
    internalGroup.add(spar);
  }
  // 4 Individual Soloviev D-30KP Engine Cores placed at EXACT anhedral-transformed nacelle centers (0.00m offset!)
  const anhed = 0.055;
  const engDefsIl = [
    [ 1, 14.6, -1.35, -1.45, mXEng1, "engine1"],
    [ 1,  8.2, -1.45,  0.95, mXEng2, "engine2"],
    [-1,  8.2, -1.45,  0.95, mXEng3, "engine3"],
    [-1, 14.6, -1.35, -1.45, mXEng4, "engine4"]
  ];
  for (const [s, lx, ly, lz, mE, mk] of engDefsIl) {
    const a = -s * anhed;
    const wx = (s * lx) * Math.cos(a) - ly * Math.sin(a);
    const wy = (fY + 2.12) + (s * lx) * Math.sin(a) + ly * Math.cos(a);
    const wz = 3.45 + lz;
    const ec = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 3.9, 12), mE);
    ec.rotation.x = Math.PI * 0.5; ec.position.set(wx, wy, wz);
    internalGroup.add(ec);
    xrayHotCores.push({ mesh: ec, modKey: mk });
  }
  // T-Tail vertical spar + hydraulic runs + Rear Cargo Ramp Hydraulic Actuators + Pilots
  const tailSparX = new THREE.Mesh(new THREE.BoxGeometry(0.24, 8.2, 0.36), mXTail);
  tailSparX.position.set(0, fY + 5.65, -17.2); tailSparX.rotation.x = -0.45; internalGroup.add(tailSparX);
  const tailHydX = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 16.5, 8), mXTail);
  tailHydX.rotation.x = Math.PI * 0.5; tailHydX.position.set(0, fY + 1.65, -7.8); internalGroup.add(tailHydX);
  for (const hx of [-1.55, 1.55]) {
    const act = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.6, 8), mXRampH);
    act.rotation.x = Math.PI * 0.5; act.position.set(hx, fY - 1.20, -9.8); internalGroup.add(act);
  }
  for (const px of [0.58, -0.58]) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.78, 0.36), mXPilot);
    xp.position.set(px, fY + 1.25, 12.85); internalGroup.add(xp);
  }

  // 8. AUTHENTIC SOVIET TURQUOISE-BLUE 4-ENGINE IL-76MD FLIGHT DECK!
  const ckGrp = new THREE.Group();
  const cY = fY + 1.05, cZ = 12.85;
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x2c6e78 });
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x1e252c });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x253b52 });
  const ckFloor = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.10, 2.65), matSeat);
  ckFloor.position.set(0, cY - 0.45, cZ + 0.35); ckGrp.add(ckFloor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.58, 0.52), matTurq);
  dash.position.set(0, cY + 0.12, cZ + 1.18); ckGrp.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.07, 0.62), matDark);
  glare.position.set(0, cY + 0.44, cZ + 1.15); ckGrp.add(glare);

  for (const sx of [0.58, -0.58]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.48), matSeat);
    sb.position.set(sx, cY - 0.30, cZ); ckGrp.add(sb);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.72, 0.10), matSeat);
    bk.position.set(sx, cY + 0.08, cZ - 0.24); ckGrp.add(bk);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), matPilot);
    torso.position.set(sx, cY + 0.02, cZ + 0.02); ckGrp.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matDark);
    helm.position.set(sx, cY + 0.38, cZ + 0.03); ckGrp.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.58, cY - 0.36, cZ + 0.54);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.58, 8), matDark);
  col.position.y = 0.29; stickPivot.add(col);
  const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 14, Math.PI * 1.25), matDark);
  yoke.position.set(0, 0.58, 0); yoke.rotation.z = -Math.PI * 0.125; stickPivot.add(yoke);
  ckGrp.add(stickPivot);

  const throttleLever = new THREE.Group();
  throttleLever.position.set(0.0, cY - 0.08, cZ + 0.65);
  for (let e = 0; e < 4; e++) {
    const lx = -0.15 + e * 0.10;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.22, 0.028), matChrome);
    arm.position.set(lx, 0.11, 0); throttleLever.add(arm);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 8), matDark);
    knob.rotation.z = Math.PI * 0.5; knob.position.set(lx, 0.23, 0); throttleLever.add(knob);
  }
  ckGrp.add(throttleLever);

  const dashCv = document.createElement("canvas");
  dashCv.width = 512; dashCv.height = 192;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 0.48), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.14, cZ + 0.91); dashScr.rotation.y = Math.PI;
  ckGrp.add(dashScr);

  const drawIl76Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#245b64"; ctx.fillRect(0, 0, 512, 192);
    const dial = (cx, cy, r, lbl, val, frac, col) => {
      ctx.fillStyle = "#0b1114"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8aa5b0"; ctx.lineWidth = 2.2; ctx.stroke();
      const a = -Math.PI * 1.2 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.4;
      ctx.strokeStyle = col; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); ctx.stroke();
      ctx.fillStyle = "#e2f1f5"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(lbl, cx, cy - r + 13); ctx.fillStyle = col; ctx.fillText(val, cx, cy + r - 6);
    };
    dial(56, 72, 38, "IAS", `${Math.round(p.speedKmh || 0)}`, (p.speedKmh || 0) / 780, "#38bdf8");
    ctx.save(); ctx.beginPath(); ctx.arc(146, 72, 42, 0, Math.PI * 2); ctx.clip();
    ctx.translate(146, 72); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-34, Math.min(34, -(p.pitch || 0) * 58));
    ctx.fillStyle = "#1d70a2"; ctx.fillRect(-52, -52 + py, 104, 52);
    ctx.fillStyle = "#6e4726"; ctx.fillRect(-52, py, 104, 52);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-48, py); ctx.lineTo(48, py); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#9fb8c2"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(146, 72, 42, 0, Math.PI * 2); ctx.stroke();
    dial(236, 72, 38, "ALT", `${Math.round(Math.max(0, p.agl || 0))}m`, Math.min(1, (p.agl || 0) / 1000), "#facc15");

    // 4x Individual Soloviev D-30KP N1 bars (reflects live engine1..engine4 HP!)
    for (let e = 0; e < 4; e++) {
      const bx = 290 + e * 25;
      const eMod = p.modules && p.modules[`engine${e + 1}`];
      const eHp = eMod ? (eMod.hp / 100) : 1.0;
      const n1 = eHp <= 0 ? 0 : Math.round((28 + (p.throttle || 0) * 72) * (0.35 + 0.65 * eHp));
      ctx.fillStyle = "#0a1214"; ctx.fillRect(bx, 38, 18, 92);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : (eHp < 0.5 ? "#facc15" : (n1 > 92 ? "#fb923c" : "#2de08b"));
      const bh = Math.round((n1 / 100) * 92);
      ctx.fillRect(bx, 38 + (92 - bh), 18, bh);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : "#e2f0ea"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText(eHp <= 0 ? "XX" : `E${e + 1}`, bx + 9, 144);
    }
    ctx.fillStyle = "#0a1012"; ctx.fillRect(398, 18, 102, 156);
    ctx.strokeStyle = "#4d787a"; ctx.lineWidth = 2; ctx.strokeRect(398, 18, 102, 156);
    ctx.fillStyle = "#ffd166"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
    ctx.fillText("IL-76MD SYS", 449, 34);
    const pill = (y, txt, on, col) => {
      ctx.fillStyle = on ? col : "#1c2426"; ctx.fillRect(406, y, 86, 22);
      ctx.fillStyle = on ? "#0a0e10" : "#56686c"; ctx.font = "bold 9.5px monospace"; ctx.fillText(txt, 449, y + 15);
    };
    pill(44,  p.gearDown ? "GEAR DOWN" : "GEAR UP", p.gearDown, "#2de08b");
    pill(74,  p.rampOpen ? "RAMP OPEN" : "RAMP SHUT", p.rampOpen, "#ffbe0b");
    pill(104, p.loadedLocalVehicle ? "CARGO LOCKED" : "HOLD EMPTY", !!p.loadedLocalVehicle, "#38bdf8");
    pill(134, p.onGround ? "ON GROUND" : "AIRBORNE", !p.onGround, "#a78bfa");
    dashTex.needsUpdate = true;
  };
  drawIl76Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, gearDown: true, rampOpen: false, onGround: true });

  exteriorGroup.add(ckGrp);

  const cockpitEye = { x: 0.58, y: cY + 0.56, z: cZ + 0.14 };
  const cockpitRig = {
    isMilitary: false,
    stickPivot, throttleLever,
    customUpdate: (p, ctrlRoll, ctrlPitch) => {
      stickPivot.rotation.z = -(ctrlRoll || 0) * 0.42;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.24;
      throttleLever.rotation.x = -0.35 + (p.throttle || 0) * 0.85;
      drawIl76Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup, props, afterburners, vtolNozzles, vtolDoors,
    ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals,
    xrayRotors, xrayLiftFans, xrayHotCores, gearGroup, navLightsGroup,
    pilotBodyMeshes, cockpitRig, cockpitEye, cockpitTier: 2, moduleXrayMats,
    wingMeshesL, wingMeshesR, tailMeshes, damageVisuals: {},
    cargoRampPivot,
    canopyGlassMat: matGlass,
    canopyBaseOpacity: matGlass.opacity
  };
  return root;
};
