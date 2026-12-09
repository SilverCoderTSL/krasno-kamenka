// ============================================================================
// js/vehicles/planes/an225.js — ANTONOV An-225 "MRIYA" (UR-82060) — MUSEUM-GRADE EDITION
// TRUE 1:1 IRL SCALE (84.0m Length | 88.4m Wingspan | 18.1m Tail Height):
//  • Exact IRL Hollow Drive-In Internal Hangar: 43.35m x 6.4m x 4.4m
//    - Textured titanium treadplate deck with vehicle guide lines & tie-down grid
//    - Dual 30-ton overhead traveling gantry crane rails + bridge hoist & hook
//    - Full structural ribs, longitudinal stringers, side lockers, fire bottles & wheel chocks
//    - Pressurized rear bulkhead with crew access hatch, upper-deck ladder & loadmaster console
//    - Industrial LED bay lighting + floor-level runway guide strip LEDs
//  • Upward-hinged open-rear Sculpted Nose Visor (with interior ribs & twin hydraulic rams)
//    + Textured Deploying Nose Cargo Ramp with hazard chevrons & side hydraulic struts
//  • Seamless upper flight deck hump with full cockpitCut (zero clipping!) + UR-82060 livery decals
//  • Upgraded 6-Engine Turquoise Flight Deck: Dual Yokes, Rudder Pedals, Overhead Switch Panel,
//    Center Pedestal, 3D Tilting Horizon Bar, Master Caution LEDs & Live Module Damage Blueprint
//  • 4-Section Modular Split Wings (Inboard + Outboard per side) anchored at x=0
//  • 6x Open-Intake Lotarev D-18T Turbofans with spinning 14-blade fans, acoustic liners,
//    bypass nozzles, centerbody exhaust plugs & detailed pylon fairings
//  • Iconic Twin-Boom H-Tail with mathematically flush swept elevators, rudders & UR-82060 fin livery
//  • 14-wheel twin-row main gear bogies + twin nose struts with torque links, drag braces & bay doors
//  • F-15E-Grade Internal X-Ray [X] Cutaway:
//    - 6x Multi-Stage Cutaway D-18T Turbofans (intake ducts, spinning xrayRotors, compressor rings,
//      glowing combustion chambers in xrayHotCores & turbine exhaust mixers) at 0.00m offset!
//    - Bottom-anchored draining center + swept wing fuel bladders (fuelVisuals) + translucent shells
//    - Full structural skeleton (twin keel beams, 12 tapered bulkhead rings, dual wing spars & ribs)
//    - Nose weather/mapping radar dish + avionics racks + Nose Visor Hydraulic manifold & rams
//    - Twin sponson TA-12 APUs + 6-crew flight deck X-Ray cores + H-Tail spars & hydraulic runs
//  • Full Exterior Battle Damage Visuals (scorch decals & jagged torn wing stubs)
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

  // --- PROCEDURAL TEXTURES (Livery Decals, Hangar Treadplate Deck & Ramp) ---
  const makeLiveryTex = (textMain, textSub, isTail = false) => {
    const cv = document.createElement("canvas");
    cv.width = isTail ? 256 : 512;
    cv.height = isTail ? 256 : 128;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (isTail) {
      // Ukrainian Flag + Antonov Tail Emblem + UR-82060
      ctx.fillStyle = "#0057b7"; ctx.fillRect(16, 26, 224, 56);
      ctx.fillStyle = "#ffd700"; ctx.fillRect(16, 82, 224, 56);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
      ctx.strokeRect(16, 26, 224, 112);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 30px monospace";
      ctx.textAlign = "center";
      ctx.fillText(textMain, 128, 184);
      ctx.fillStyle = "#0057b7";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(textSub, 128, 218);
    } else {
      // Forward Fuselage Livery: ANTONOV AIRLINES / An-225 MRIYA / UR-82060
      ctx.fillStyle = "#0057b7";
      ctx.font = "bold 44px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(textMain, 18, 52);
      ctx.fillStyle = "#d97706";
      ctx.font = "bold 26px monospace";
      ctx.fillText(textSub, 20, 92);
      // Small Ukrainian flag badge
      ctx.fillStyle = "#0057b7"; ctx.fillRect(422, 22, 72, 22);
      ctx.fillStyle = "#ffd700"; ctx.fillRect(422, 44, 72, 22);
      ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2; ctx.strokeRect(422, 22, 72, 44);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.LinearFilter;
    return tex;
  };

  const makeCargoDeckTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 1024;
    const ctx = cv.getContext("2d");
    // Titanium-alloy dark grey deck base
    ctx.fillStyle = "#323941";
    ctx.fillRect(0, 0, 512, 1024);
    // Longitudinal titanium deck planks & seam lines
    ctx.strokeStyle = "#262c33";
    ctx.lineWidth = 2;
    for (let x = 32; x < 512; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
    }
    for (let y = 0; y < 1024; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    // Tire / track wear lanes
    ctx.fillStyle = "rgba(18, 22, 26, 0.34)";
    ctx.fillRect(110, 0, 86, 1024);
    ctx.fillRect(316, 0, 86, 1024);
    // Side yellow/black hazard boundary stripes
    ctx.fillStyle = "#eab308";
    ctx.fillRect(18, 0, 14, 1024);
    ctx.fillRect(480, 0, 14, 1024);
    ctx.fillStyle = "#181d24";
    for (let y = 0; y < 1024; y += 48) {
      ctx.fillRect(18, y, 14, 24);
      ctx.fillRect(480, y, 14, 24);
    }
    // Centerline dashed vehicle alignment guide
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 6;
    ctx.setLineDash([32, 24]);
    ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 1024); ctx.stroke();
    ctx.setLineDash([]);
    // Tie-down anchor grid points
    ctx.fillStyle = "#94a3b8";
    for (let y = 32; y < 1024; y += 64) {
      for (const tx of [64, 152, 256, 360, 448]) {
        ctx.beginPath(); ctx.arc(tx, y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Cargo bay floor stencil markings
    ctx.fillStyle = "rgba(250, 204, 21, 0.72)";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText("AN-225 CARGO BAY // MAX 250T", 256, 120);
    ctx.fillText("CENTERLINE DRIVE-IN GUIDE", 256, 520);
    ctx.fillText("SECURE STRAPS BEFORE FLIGHT", 256, 920);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    return tex;
  };

  const makeRampTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 512;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#2f363e";
    ctx.fillRect(0, 0, 512, 512);
    // Anti-slip cross ribs
    ctx.fillStyle = "#3f4852";
    for (let y = 12; y < 440; y += 22) {
      ctx.fillRect(24, y, 464, 7);
    }
    // Leading-edge yellow/black hazard chevron strip
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 448, 512, 64);
    ctx.fillStyle = "#14181e";
    for (let x = -64; x < 576; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 448); ctx.lineTo(x + 32, 448);
      ctx.lineTo(x + 64, 512); ctx.lineTo(x + 32, 512);
      ctx.closePath(); ctx.fill();
    }
    // Side yellow guide lines
    ctx.fillStyle = "#facc15";
    ctx.fillRect(16, 0, 14, 448);
    ctx.fillRect(482, 0, 14, 448);
    const tex = new THREE.CanvasTexture(cv);
    return tex;
  };

  const matBody    = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.26, metalness: 0.26 });
  const matBodyAlt = new THREE.MeshStandardMaterial({ color: 0xd0dae6, roughness: 0.34, metalness: 0.34 });
  const matBelly   = new THREE.MeshStandardMaterial({ color: 0xa4b0be, roughness: 0.38, metalness: 0.38 });
  const matBlue    = new THREE.MeshStandardMaterial({ color: 0x0057b7, roughness: 0.28, metalness: 0.32 });
  const matYellow  = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.30, metalness: 0.28 });
  const matDark    = new THREE.MeshStandardMaterial({ color: 0x181d24, roughness: 0.54, metalness: 0.65 });
  const matChrome  = new THREE.MeshStandardMaterial({ color: 0xdce6f2, roughness: 0.16, metalness: 0.92 });
  const matTi      = new THREE.MeshStandardMaterial({ color: 0x56606c, roughness: 0.34, metalness: 0.82 });
  const matTire    = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
  const matDeck    = new THREE.MeshStandardMaterial({ map: makeCargoDeckTex(), roughness: 0.68, metalness: 0.42 });
  const matRamp    = new THREE.MeshStandardMaterial({ map: makeRampTex(), roughness: 0.72, metalness: 0.44 });
  const matRail    = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.40, metalness: 0.35 });
  const matHazard  = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.40 });
  const matFireRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.30 });
  const matGlass   = new THREE.MeshStandardMaterial({
    color: 0x2b7cb3, emissive: 0x061d34, emissiveIntensity: 0.38,
    roughness: 0.06, metalness: 0.84, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matAmbL    = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const matGlowWin = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
  const matCargoIn = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.72, metalness: 0.25, side: THREE.BackSide });
  const matCargoWall = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.65, metalness: 0.35 });
  const matIntakeIn = new THREE.MeshLambertMaterial({ color: 0x10141a, side: THREE.BackSide });
  const matFusDecal = new THREE.MeshStandardMaterial({
    map: makeLiveryTex("ANTONOV", "An-225 MRIYA • UR-82060", false),
    transparent: true, alphaTest: 0.05, roughness: 0.35, metalness: 0.15,
    polygonOffset: true, polygonOffsetFactor: -2
  });
  const matTailDecal = new THREE.MeshStandardMaterial({
    map: makeLiveryTex("UR-82060", "MRIYA", true),
    transparent: true, alphaTest: 0.05, roughness: 0.35, metalness: 0.15,
    polygonOffset: true, polygonOffsetFactor: -2
  });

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

  // ==========================================================================
  // 1. HOLLOW OPEN-FRONT 1:1 IRL WIDEBODY FUSELAGE (z = +26.5 front portal to -43.5 tailcone tip)
  // ==========================================================================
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

  // ==========================================================================
  // 1B. MUSEUM-GRADE INTERNAL HANGAR (EXACT IRL 43.35m x 6.4m x 4.4m DRIVE-IN CARGO HOLD!)
  //     Clear drive-in envelope preserved: |x| <= 3.18m, z in [-16.85, +26.35], floor at fY - 2.94
  // ==========================================================================
  const cargoInnerShell = new THREE.Mesh(
    new THREE.CylinderGeometry(3.42, 3.42, 43.35, 24, 1, true),
    matCargoIn
  );
  cargoInnerShell.rotation.x = Math.PI * 0.5;
  cargoInnerShell.position.set(0, fY + 0.22, 4.82);
  exteriorGroup.add(cargoInnerShell);

  // Pressurized Rear Bulkhead + Bolted Oval Crew Access Hatch + Upper-Deck Ladder + Loadmaster Console
  const cargoRearBulk = new THREE.Mesh(new THREE.CircleGeometry(3.42, 24), new THREE.MeshStandardMaterial({ color: 0x2c343d, roughness: 0.66, metalness: 0.38 }));
  cargoRearBulk.position.set(0, fY + 0.22, -16.85);
  exteriorGroup.add(cargoRearBulk);

  // Rear Bulkhead vertical & horizontal structural stiffener I-beams
  for (const bx of [-2.0, -0.85, 0.85, 2.0]) {
    const vStiff = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.4, 0.16), matTi);
    vStiff.position.set(bx, fY + 0.15, -16.76);
    exteriorGroup.add(vStiff);
  }
  for (const by of [fY - 1.4, fY + 0.3, fY + 2.0]) {
    const hStiff = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 0.16), matTi);
    hStiff.position.set(0, by, -16.76);
    exteriorGroup.add(hStiff);
  }
  // Bolted Rear Pressure Access Hatch (center)
  const hatchFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.15, 0.18), matHazard);
  hatchFrame.position.set(0, fY - 1.65, -16.74);
  exteriorGroup.add(hatchFrame);
  const hatchDoor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.92, 0.20), matCargoWall);
  hatchDoor.position.set(0, fY - 1.65, -16.72);
  exteriorGroup.add(hatchDoor);
  const hatchWheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 12), matChrome);
  hatchWheel.position.set(0.24, fY - 1.65, -16.60);
  exteriorGroup.add(hatchWheel);
  const hatchPort = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), matGlass);
  hatchPort.rotation.x = Math.PI * 0.5;
  hatchPort.position.set(0, fY - 1.15, -16.60);
  exteriorGroup.add(hatchPort);

  // Upper-Deck Crew Access Ladder (left side of rear bulkhead)
  for (const lx of [2.15, 2.65]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 5.2, 6), matHazard);
    rail.position.set(lx, fY - 0.25, -16.56);
    exteriorGroup.add(rail);
  }
  for (let ly = fY - 2.55; ly <= fY + 2.15; ly += 0.36) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.50, 6), matChrome);
    rung.rotation.z = Math.PI * 0.5;
    rung.position.set(2.40, ly, -16.56);
    exteriorGroup.add(rung);
  }

  // Loadmaster Cargo Control Console (right side of rear bulkhead, with glowing telemetry screen)
  const lmBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.42), matDark);
  lmBox.position.set(-2.15, fY - 1.95, -16.58);
  exteriorGroup.add(lmBox);
  const lmScr = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.54), new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }));
  lmScr.position.set(-2.15, fY - 1.65, -16.36);
  exteriorGroup.add(lmScr);
  for (let bi = 0; bi < 4; bi++) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.04), bi === 0 ? matGrnL : (bi === 3 ? matRedL : matAmbL));
    btn.position.set(-2.45 + bi * 0.20, fY - 2.12, -16.36);
    exteriorGroup.add(btn);
  }

  // Dual 30-Ton Overhead Traveling Gantry Crane Rails + Bridge Hoist & Hook (running full 43.35m length!)
  for (const gx of [-1.75, 1.75]) {
    const craneRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 42.6), matHazard);
    craneRail.position.set(gx, fY + 2.86, 4.82);
    exteriorGroup.add(craneRail);
  }
  // Parked Overhead Bridge Crane Assembly (near rear-mid hold at z = -10.5 so tall vehicles clear easily!)
  const craneBridge = new THREE.Group();
  craneBridge.position.set(0, fY + 2.64, -10.5);
  const bridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.28, 0.46), matHazard);
  craneBridge.add(bridgeBeam);
  const hoistTrolley = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.72), matDark);
  hoistTrolley.position.set(0, -0.22, 0);
  craneBridge.add(hoistTrolley);
  const cableDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.65, 10), matChrome);
  cableDrum.rotation.z = Math.PI * 0.5;
  cableDrum.position.set(0, -0.44, 0);
  craneBridge.add(cableDrum);
  const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.24), matHazard);
  hookBlock.position.set(0, -0.78, 0);
  craneBridge.add(hookBlock);
  const craneHook = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 6, 12, Math.PI * 1.45), matTi);
  craneHook.position.set(0, -1.06, 0);
  craneHook.rotation.z = Math.PI * 0.75;
  craneBridge.add(craneHook);
  exteriorGroup.add(craneBridge);

  // Structural Interior Ribs, Longitudinal Stringers, Industrial LED Fixtures & Side Hangar Equipment!
  const matBayLed = new THREE.MeshBasicMaterial({ color: 0xfff0c2 });
  const matFloorLed = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (const sx of [-1, 1]) {
    // Longitudinal fuselage wall stringers (high & mid wall, outside vehicle clearance)
    for (const sy of [fY - 1.35, fY + 0.25, fY + 1.75]) {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 42.6), matTi);
      str.position.set(sx * 3.30, sy, 4.82);
      exteriorGroup.add(str);
    }
    // Side protective wheel curb guard (strictly at |x| = 3.24m, outside 3.18m driveable lane!)
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 42.8), matCargoWall);
    curb.position.set(sx * 3.26, fY - 2.66, 4.82);
    exteriorGroup.add(curb);
    // Floor-level runway guide strip LEDs along both sides of hangar deck
    const guideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 42.4), matFloorLed);
    guideStrip.position.set(sx * 3.16, fY - 2.74, 4.82);
    exteriorGroup.add(guideStrip);
  }

  for (let rz = 24.0; rz >= -15.0; rz -= 3.9) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(3.34, 0.105, 6, 22, Math.PI * 1.24), matTi);
    rib.rotation.z = -Math.PI * 0.12;
    rib.position.set(0, fY + 0.22, rz);
    exteriorGroup.add(rib);

    // Recessed overhead LED light housing + glowing diffuser
    const ledHousing = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.56), matDark);
    ledHousing.position.set(0, fY + 3.30, rz);
    exteriorGroup.add(ledHousing);
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.06, 0.42), matBayLed);
    led.position.set(0, fY + 3.23, rz);
    exteriorGroup.add(led);

    // Side-wall amber safety sconces
    for (const sx of [-1, 1]) {
      const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.14), matAmbL);
      sconce.position.set(sx * 3.24, fY + 1.05, rz);
      exteriorGroup.add(sconce);
    }
  }

  // Hangar Wall Fire Extinguishers & Equipment Lockers (mounted neatly on upper-mid side walls)
  for (const ez of [18.0, 4.0, -10.0]) {
    for (const sx of [-1, 1]) {
      const ext = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.62, 10), matFireRed);
      ext.position.set(sx * 3.22, fY - 1.65, ez);
      exteriorGroup.add(ext);
      const locker = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 1.35), matCargoWall);
      locker.position.set(sx * 3.24, fY - 0.65, ez - 1.8);
      exteriorGroup.add(locker);
    }
  }

  // ==========================================================================
  // 1C. SEAMLESS UPPER FLIGHT DECK HUMP (WITH FULL COCKPIT CUTOUT) + LIVERY & ANTENNAS
  // ==========================================================================
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 31.40, fY + 2.35, 1.05, 0.55, 0.28, 0.18],
    [ 29.40, fY + 2.75, 1.85, 1.05, 0.42, 0.18],
    [ 25.50, fY + 3.15, 2.20, 1.32, 0.52, 0.16],
    [ 14.00, fY + 3.25, 2.25, 1.32, 0.52, 0.15],
    [  3.50, fY + 3.18, 1.98, 1.10, 0.46, 0.12],
    [ -6.50, fY + 2.88, 1.12, 0.58, 0.32, 0.08]
  ], 20, matBody, { zF: 31.10, zR: 26.20, yFloor: fY + 2.25, halfW: 1.95 }));

  // Sculpted 6-pane Antonov flight deck windshield + heavy metallic mullions
  exteriorGroup.add(pm._makeSculptedCanopy(31.35, 26.35, fY + 2.95, 1.78, 1.18, matGlass, matBody, 3));
  for (const mx of [-1.02, -0.34, 0.34, 1.02]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.040, 1.15, 6), matDark);
    post.position.set(mx, fY + 3.42, 30.45 - Math.abs(mx) * 0.28);
    post.rotation.x = -0.60;
    exteriorGroup.add(post);
  }
  // Upper-deck crew cabin porthole windows + Dorsal SATCOM & VHF Blade Antennas
  for (const sx of [-1, 1]) {
    for (let wi = 0; wi < 6; wi++) {
      const porthole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), matGlowWin);
      porthole.rotation.z = Math.PI * 0.5;
      porthole.position.set(sx * 2.16, fY + 3.45, 24.4 - wi * 1.95);
      exteriorGroup.add(porthole);
    }
    // Forward Fuselage Livery Decal ("ANTONOV / An-225 MRIYA • UR-82060")
    const fusDec = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 2.6), matFusDecal);
    fusDec.position.set(sx * (fW + 0.05), fY + 1.65, 19.2);
    fusDec.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    exteriorGroup.add(fusDec);
    // Side Crew Entry Door outline behind nose visor seam
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.85, 0.92), matTi);
    doorFrame.position.set(sx * (fW + 0.01), fY - 1.10, 22.8);
    exteriorGroup.add(doorFrame);
  }
  // Dorsal VHF/UHF Blade Antennas + SATCOM Radome
  for (const az of [22.0, 13.5, -14.0]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.52), matBodyAlt);
    blade.position.set(0, fY + (az > 0 ? 4.82 : 3.92), az);
    blade.rotation.x = -0.25;
    exteriorGroup.add(blade);
  }
  const satcom = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 8), matBodyAlt);
  satcom.scale.set(0.85, 0.42, 2.1);
  satcom.position.set(0, fY + 4.62, 17.5);
  exteriorGroup.add(satcom);

  // Signature Antonov Blue & Sunflower Yellow Cheatlines + 14-Wheel Main Gear Sponsons + APU Exhausts + Buran Hardpoints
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
    // TA-12 APU Exhaust Pipe at rear of each main gear sponson
    const apuPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 1.15, 10), matTi);
    apuPipe.rotation.x = Math.PI * 0.5;
    apuPipe.position.set(sx * 3.85, fY - 2.35, -19.8);
    apuPipe.userData.thermalHot = true;
    exteriorGroup.add(apuPipe);
  }
  // Buran Space Shuttle Dorsal Hardpoint Pylons + Aerodynamic Shrouds
  for (const bz of [9.5, -4.5]) {
    for (const bx of [-1.45, 1.45]) {
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 2.35), matTi);
      mount.position.set(bx, fY + 4.18, bz); exteriorGroup.add(mount);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.52, 10), matChrome);
      pin.position.set(bx, fY + 4.76, bz); exteriorGroup.add(pin);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 12), matHazard);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.set(bx, fY + 4.68, bz); exteriorGroup.add(collar);
    }
  }

  // ==========================================================================
  // 2. WORKING UPWARD-HINGED OPEN-REAR SCULPTED NOSE VISOR (z = +26.50 to +40.50 -> 84.0m total length!)
  //    + Interior Ribs, Seal Flange, Twin Hydraulic Lift Rams, Pitot Probes & Textured Deploying Ramp
  // ==========================================================================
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
  // Interior Visor Lining & Structural Ribs (visible when visor opens overhead!)
  const visorInner = pm._makeLoftedFuselage([
    [ 11.40, -3.35, 1.72, 1.48, 1.44, 0.0],
    [  7.60, -3.15, 2.90, 2.60, 2.58, 0.0],
    [  2.40, -2.95, 3.42, 3.08, 3.06, 0.0],
    [  0.00, -2.90, 3.48, 3.18, 3.14, 0.0]
  ], 20, matCargoIn, null, { openFront: false, openRear: true });
  noseVisorPivot.add(visorInner);
  const visorSeamFlange = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.12, 8, 24), matTi);
  visorSeamFlange.position.set(0, -2.90, 0.05);
  noseVisorPivot.add(visorSeamFlange);
  const visorRadome = new THREE.Mesh(new THREE.SphereGeometry(1.65, 16, 12), matDark);
  visorRadome.scale.set(1.0, 0.86, 1.38);
  visorRadome.position.set(0, -3.40, 12.95);
  noseVisorPivot.add(visorRadome);
  for (const sx of [-1, 1]) {
    const vb = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.65, 8.6), matBlue);
    vb.position.set(sx * 3.25, -2.92, 4.2); noseVisorPivot.add(vb);
    const vy = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.30, 8.2), matYellow);
    vy.position.set(sx * 3.26, -3.38, 4.2); noseVisorPivot.add(vy);
    // Pitot probes on lower nose sides
    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.95, 6), matChrome);
    pitot.rotation.x = Math.PI * 0.5;
    pitot.position.set(sx * 2.42, -3.55, 10.6);
    noseVisorPivot.add(pitot);
    // Visor internal hydraulic lift ram stub
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.8, 8), matChrome);
    ram.rotation.x = 0.62;
    ram.position.set(sx * 2.95, -1.65, 1.35);
    noseVisorPivot.add(ram);
  }
  exteriorGroup.add(noseVisorPivot);

  // 43.35m x 6.4m Textured Cargo Floor Deck + Deploying Nose Cargo Ramp with Side Hydraulic Struts!
  const cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(6.35, 0.28, 43.35), matDeck);
  cargoDeck.position.set(0, fY - 2.94, 4.82); exteriorGroup.add(cargoDeck);
  for (const rx of [-2.95, 2.95]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 42.8), matRail);
    rail.position.set(rx, fY - 2.76, 4.82); exteriorGroup.add(rail);
  }
  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, fY - 2.88, 26.35);
  const rampPlate = new THREE.Mesh(new THREE.BoxGeometry(6.15, 0.28, 10.2), matRamp);
  rampPlate.position.set(0, 0, 5.1); cargoRampPivot.add(rampPlate);
  // Tapered ramp entry toe-wedge for smooth drive-on transition
  const rampToe = new THREE.Mesh(new THREE.BoxGeometry(6.10, 0.12, 0.95), matHazard);
  rampToe.position.set(0, -0.06, 10.45);
  rampToe.rotation.x = 0.14;
  cargoRampPivot.add(rampToe);
  for (const rx of [-2.94, 2.94]) {
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 10.1), matRail);
    rRail.position.set(rx, 0.22, 5.1); cargoRampPivot.add(rRail);
    // Hydraulic ramp lowering arm
    const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 8), matChrome);
    rArm.rotation.x = Math.PI * 0.36;
    rArm.position.set(rx, 0.95, 2.1);
    cargoRampPivot.add(rArm);
  }
  exteriorGroup.add(cargoRampPivot);

  // ==========================================================================
  // 3. 1:1 IRL 88.4m WINGSPAN (±44.2m HALF-SPAN) 4-SECTION MODULAR WINGS
  //    + 6x OPEN-INTAKE LOTAREV D-18T TURBOFANS (14-Blade Fans, Bypass Nozzles & Exhaust Plugs!)
  // ==========================================================================
  const engineWorldPositions = []; // Track EXACT world coordinates for 0.00m X-Ray engine core alignment!
  const addD18TPod = (x, y, z, engineKey) => {
    const nGrp = new THREE.Group();
    nGrp.position.set(x, y, z);
    // Sculpted Wing-to-Nacelle Pylon + Front Aerodynamic Fairing
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.92, 4.95), matBodyAlt);
    pylon.position.set(0, 1.38, -0.65); nGrp.add(pylon);
    const pylonFair = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.65, 2.4), matTi);
    pylonFair.position.set(0, 2.15, -1.65); nGrp.add(pylonFair);

    // Main High-Bypass Fan Cowl
    const nac = pm._makeLoftedFuselage([
      [ 3.18, 0, 1.18, 1.18, 1.18, 0.0],
      [ 1.75, 0, 1.44, 1.44, 1.44, 0.0],
      [-1.10, 0, 1.40, 1.40, 1.40, 0.0],
      [-3.30, 0, 1.02, 1.02, 1.02, 0.0]
    ], 20, matBodyAlt, null, { openFront: true, openRear: true });
    nac.userData.thermalHot = true; nGrp.add(nac);

    // Thrust-Reverser Cowl Seam Ring
    const revRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, 6, 20), matDark);
    revRing.position.z = 0.25; nGrp.add(revRing);

    // Acoustic Intake Throat + Chrome Anti-Ice Lip
    const throat = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, 2.10, 18, 1, true), matIntakeIn);
    throat.rotation.x = Math.PI * 0.5; throat.position.z = 2.10; nGrp.add(throat);
    const backing = new THREE.Mesh(new THREE.CircleGeometry(1.12, 16), matDark);
    backing.position.z = 1.50; nGrp.add(backing);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.135, 8, 22), matChrome);
    lip.position.z = 3.15; nGrp.add(lip);

    // Spinning 14-Blade Titanium D-18T Fan + Spiral Spinner Cone
    const fanGrp = new THREE.Group();
    fanGrp.position.z = 2.52;
    fanGrp.userData.engineKey = engineKey;
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.80, 12), matChrome);
    spin.rotation.x = Math.PI * 0.5; spin.position.z = 0.30; fanGrp.add(spin);
    for (let b = 0; b < 14; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.17, 1.08, 0.048), matTi);
      const a = (b / 14) * Math.PI * 2;
      bl.position.set(Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0);
      bl.rotation.z = a; bl.rotation.y = 0.36; fanGrp.add(bl);
    }
    nGrp.add(fanGrp);
    props.push(fanGrp);

    // Hot Core Exhaust Nozzle + Conical Centerbody Exhaust Plug
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.66, 1.55, 16), matTi);
    exh.rotation.x = Math.PI * 0.5; exh.position.z = -3.82; exh.userData.thermalHot = true; nGrp.add(exh);
    const plug = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.45, 12), matDark);
    plug.rotation.x = -Math.PI * 0.5; plug.position.z = -4.65; plug.userData.thermalHot = true; nGrp.add(plug);

    // Exhaust Heat / Plume Glow Cone
    const glow = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 3.4, 10),
      new THREE.MeshBasicMaterial({ color: 0xffa03b, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.rotation.x = -Math.PI * 0.5; glow.position.z = -5.85; glow.userData.isAfterburner = true; glow.userData.engineKey = engineKey; nGrp.add(glow);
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
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.30, 4.2, 8), matBodyAlt);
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
    // Wingtip aerodynamic cap
    const tipCap = new THREE.Mesh(new THREE.SphereGeometry(1.65, 10, 8), matBodyAlt);
    tipCap.scale.set(0.32, 0.22, 1.05);
    tipCap.position.set(s * 44.2, 0.42, -15.65);
    wOutPivot.add(tipCap);
    for (const [fx, fz] of [[24.0, -10.8], [31.0, -13.4], [38.0, -15.8]]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.30, 4.2, 8), matBodyAlt);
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

    // Record EXACT anhedral-transformed world coordinates for 0.00m X-Ray engine core alignment!
    const a = -s * wAnhed;
    for (const [pod, ek, wTag] of [
      [podIn,  s > 0 ? "engine3" : "engine4", s > 0 ? "LIn"  : "RIn"],
      [podMid, s > 0 ? "engine2" : "engine5", s > 0 ? "LOut" : "ROut"],
      [podOut, s > 0 ? "engine1" : "engine6", s > 0 ? "LOut" : "ROut"]
    ]) {
      const wx = pod.position.x * Math.cos(a) - pod.position.y * Math.sin(a);
      const wy = wOriginY + pod.position.x * Math.sin(a) + pod.position.y * Math.cos(a);
      const wz = wOriginZ + pod.position.z;
      engineWorldPositions.push({ x: wx, y: wy, z: wz, key: ek, wTag });
    }
  }

  // ==========================================================================
  // 4. ICONIC TWIN-BOOM H-TAIL (1:1 IRL 32.65m Tailspan, 18.1m Tail Height!) + FLUSH Elevators & Rudders!
  // ==========================================================================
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

    // Flush UR-82060 & Flag Tail Fin Insignia Decals on both outer/inner faces
    const tDecOut = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), matTailDecal);
    tDecOut.position.set(s * (16.15 + 0.34), fY + 5.8, -42.2);
    tDecOut.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    tailGrp.add(tDecOut);
    const tDecIn = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), matTailDecal);
    tDecIn.position.set(s * (16.15 - 0.34), fY + 5.8, -42.2);
    tDecIn.rotation.y = s > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    tailGrp.add(tDecIn);

    const rudPiv = pm._makeFinTrailingRudder(tailGrp, s * 16.15, fY + 1.15, -40.2, 7.45, 3.65, 12.2, 4.85, 1.48, 0.34, matBodyAlt);
    rudders.push(rudPiv);
  }
  exteriorGroup.add(tailGrp);
  tailMeshes.push(tailGrp);

  // ==========================================================================
  // 5. 14-WHEEL TWIN-ROW MAIN GEAR BOGIES + TWIN NOSE GEAR STRUTS (Flush at -4.95m!)
  //    Upgraded with Scissor Torque Links, Diagonal Drag Braces & Open Wheel-Well Doors!
  // ==========================================================================
  const addMriyaGear = (x, yTop, z, h, wR, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, h * 0.56, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    // Diagonal retraction / drag brace
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h * 0.62, 6), matDark);
    brace.position.set(0, -h * 0.30, -0.48); brace.rotation.x = 0.44; g.add(brace);
    // Open gear bay door
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.09, h * 0.52, 1.25), matBelly);
    door.position.set(x >= 0 ? 0.55 : -0.55, -h * 0.24, 0); g.add(door);

    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, h * 0.50, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    // Scissor torque link
    const torque = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.34), matTi);
    torque.position.set(0, -h * 0.68, -0.24); lowerGrp.add(torque);
    // Axle beam
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.12, 8), matDark);
    axle.rotation.z = Math.PI * 0.5; axle.position.set(0, -h, 0); lowerGrp.add(axle);
    for (const ox of [-0.46, 0.46]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(wR, wR, 0.42, 16), matTire);
      wh.rotation.z = Math.PI * 0.5; wh.position.set(ox, -h, 0); lowerGrp.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(wR * 0.48, wR * 0.48, 0.46, 10), matChrome);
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

  // ==========================================================================
  // 6. AVIATION NAV LIGHTS + ANTI-COLLISION BEACONS + LANDING LIGHTS
  // ==========================================================================
  const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), matRedL);
  lRed.position.set(44.2, fY + 1.05, -8.5); navLightsGroup.add(lRed);
  const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), matGrnL);
  lGrn.position.set(-44.2, fY + 1.05, -8.5); navLightsGroup.add(lGrn);
  const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), matWhtL);
  lTail.position.set(0, fY + 3.4, -43.5); navLightsGroup.add(lTail);
  const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.40, 8, 8), matRedL);
  lBeacon.position.set(0, fY + 4.65, 14.0); navLightsGroup.add(lBeacon);
  const lNose = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), matWhtL);
  lNose.position.set(0, fY - 2.75, 26.8); navLightsGroup.add(lNose);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };
  wingOutMeshesL.push(lRed);
  wingOutMeshesR.push(lGrn);

  // ==========================================================================
  // 7. F-15E-GRADE INTERNAL X-RAY [X] CUTAWAY
  //    • Full structural skeleton (twin keel beams, 12 tapered bulkhead rings, gantry rails)
  //    • 6x Multi-stage cutaway D-18T Turbofans (intake ducts, spinning xrayRotors, compressor
  //      stages with casing rings, glowing combustion chambers in xrayHotCores & turbine cones)
  //    • Bottom-anchored draining center + swept wing fuel bladders (fuelVisuals) + outer shells
  //    • Dual swept inboard & outboard wing spars + wing ribs (linked to wing detachment arrays!)
  //    • Nose weather/mapping radar dish + avionics racks + Nose Visor Hydraulic manifold & rams
  //    • Twin sponson TA-12 APUs + 6-crew flight deck X-Ray cores + H-Tail spars & hydraulic lines
  // ==========================================================================
  const mXFrame    = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXIntake   = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.24, transparent: true, opacity: 0.32, roughness: 0.25, depthWrite: false });
  const mXFuelOut  = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.22, transparent: true, opacity: 0.18, roughness: 0.20, depthWrite: false });
  const mXSensor   = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.24 });
  const mXAvion    = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.48, metalness: 0.55, roughness: 0.35 });
  const mXFuel     = pm._makeXrayMat(moduleXrayMats, "fuelTank",     0x38bdf8, 0x0c4a6e, 0.86, false);

  const engCompMats = {}, engHotMats = {}, engExhMats = {};
  for (let ei = 1; ei <= 6; ei++) {
    const ek = `engine${ei}`;
    engCompMats[ek] = pm._makeXrayMat(moduleXrayMats, ek, 0xcbd5e1, 0x334155, 1.0, false);
    engHotMats[ek]  = pm._makeXrayMat(moduleXrayMats, ek, 0xf97316, 0xc2410c, 1.0, true);
    engExhMats[ek]  = pm._makeXrayMat(moduleXrayMats, ek, 0xd97706, 0x7c2d12, 1.0, false);
  }
  const mXWingL    = pm._makeXrayMat(moduleXrayMats, "wingL",        0x22c55e, 0x14532d, 1.0,  false);
  const mXWingLOut = pm._makeXrayMat(moduleXrayMats, "wingLOut",     0x34d399, 0x065f46, 1.0,  false);
  const mXWingR    = pm._makeXrayMat(moduleXrayMats, "wingR",        0x22c55e, 0x14532d, 1.0,  false);
  const mXWingROut = pm._makeXrayMat(moduleXrayMats, "wingROut",     0x34d399, 0x065f46, 1.0,  false);
  const mXTail     = pm._makeXrayMat(moduleXrayMats, "tail",         0x22d3ee, 0x155e75, 1.0,  false);
  const mXPilot    = pm._makeXrayMat(moduleXrayMats, "pilot",        0xfacc15, 0x713f12, 1.0,  false);
  const mXVisorH   = pm._makeXrayMat(moduleXrayMats, "noseVisorHyd", 0xa855f7, 0x581c87, 1.0,  false);

  // 7A. Structural Skeleton: Twin Cargo Floor Keel Beams + Upper Spine + 12 Tapered Bulkheads
  for (const kx of [-1.85, 1.85]) {
    const keelX = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.34, 64.0), mXFrame);
    keelX.position.set(kx, fY - 3.05, -2.5); internalGroup.add(keelX);
  }
  const spineX = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 66.0), mXFrame);
  spineX.position.set(0, fY + 3.55, -5.0); internalGroup.add(spineX);

  const bulkStations = [
    [ 25.0, fY + 0.22, 3.45, 3.25], [ 19.0, fY + 0.22, 3.52, 3.32], [ 13.0, fY + 0.22, 3.52, 3.32],
    [  7.0, fY + 0.22, 3.52, 3.32], [  1.0, fY + 0.22, 3.52, 3.32], [ -5.0, fY + 0.22, 3.52, 3.32],
    [-11.0, fY + 0.22, 3.52, 3.32], [-16.8, fY + 0.22, 3.48, 3.28], [-23.0, fY + 0.55, 3.12, 2.85],
    [-29.5, fY + 1.05, 2.48, 2.25], [-35.5, fY + 1.60, 1.75, 1.65], [-40.0, fY + 2.15, 1.05, 1.05]
  ];
  for (const [bz, by, bw, bh] of bulkStations) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.032, 6, 22), mXFrame);
    ring.scale.set(bw, bh, 1.0);
    ring.position.set(0, by, bz);
    internalGroup.add(ring);
  }

  // 7B. Center Wing-Box Fuel Tank + Bottom-Anchored Draining Wing Fuel Bladders (fuelVisuals!)
  const cFuelW = 6.2, cFuelH = 0.78, cFuelL = 7.6;
  const cFuelY = wOriginY + 0.04, cFuelZ = wOriginZ - 0.85;
  const centerFuelShell = new THREE.Mesh(new THREE.BoxGeometry(cFuelW, cFuelH, cFuelL), mXFuelOut);
  centerFuelShell.position.set(0, cFuelY, cFuelZ); internalGroup.add(centerFuelShell);
  const centerFuelFill = new THREE.Mesh(new THREE.BoxGeometry(cFuelW * 0.94, cFuelH * 0.90, cFuelL * 0.94), mXFuel);
  centerFuelFill.position.set(0, cFuelY, cFuelZ); internalGroup.add(centerFuelFill);
  fuelVisuals.push({ mesh: centerFuelFill, baseY: cFuelY, fullH: cFuelH * 0.90 });

  // 7C. 4-Section Swept Wing Dual Spars, Ribs & Draining Swept Wing Fuel Cells
  for (const [s, mWIn, mWOut, arrIn, arrOut] of [
    [ 1, mXWingL, mXWingLOut, wingMeshesL, wingOutMeshesL],
    [-1, mXWingR, mXWingROut, wingMeshesR, wingOutMeshesR]
  ]) {
    // Inboard Wing Fuel Cell (0..18.5m)
    const wfInPivot = new THREE.Group();
    wfInPivot.position.set(0, wOriginY + 0.06, wOriginZ - 0.25);
    wfInPivot.rotation.z = -s * wAnhed;
    const wFuelInShell = pm._makeExtrudedWing(5.8, 3.9, 18.2, 6.45, 0.58, mXFuelOut);
    wFuelInShell.scale.x = s; wfInPivot.add(wFuelInShell);
    const wFuelInFill = pm._makeExtrudedWing(5.4, 3.6, 17.8, 6.30, 0.50, mXFuel);
    wFuelInFill.scale.x = s; wfInPivot.add(wFuelInFill);
    internalGroup.add(wfInPivot);
    arrIn.push(wfInPivot);
    fuelVisuals.push({ mesh: wFuelInFill, baseY: 0, fullH: 0.50 });

    // Outboard Wing Fuel Cell (19.5..36.5m)
    const wfOutPivot = new THREE.Group();
    wfOutPivot.position.set(0, wOriginY + 0.06, wOriginZ - 0.25);
    wfOutPivot.rotation.z = -s * wAnhed;
    const wFuelOutShell = pm._makeExtrudedWing(3.8, 1.8, 17.2, 6.10, 0.42, mXFuelOut);
    wFuelOutShell.scale.x = s; wFuelOutShell.position.set(s * 19.5, 0.05, -6.90); wfOutPivot.add(wFuelOutShell);
    const wFuelOutFill = pm._makeExtrudedWing(3.5, 1.6, 16.8, 5.95, 0.36, mXFuel);
    wFuelOutFill.scale.x = s; wFuelOutFill.position.set(s * 19.5, 0.05, -6.90); wfOutPivot.add(wFuelOutFill);
    internalGroup.add(wfOutPivot);
    arrOut.push(wfOutPivot);
    fuelVisuals.push({ mesh: wFuelOutFill, baseY: 0.05, fullH: 0.36 });

    // Dual Front + Rear Inboard Wing Spars + Structural Wing Ribs
    const inSparGrp = new THREE.Group();
    inSparGrp.position.set(0, wOriginY + 0.10, wOriginZ);
    inSparGrp.rotation.z = -s * wAnhed;
    for (const [zOff, thick] of [[2.2, 0.52], [-2.8, 0.46]]) {
      const spIn = new THREE.Mesh(new THREE.BoxGeometry(19.4, 0.46, thick), mWIn);
      spIn.position.set(s * 9.7, 0, zOff - 3.45);
      spIn.rotation.y = s * 0.34;
      inSparGrp.add(spIn);
    }
    for (const rx of [4.8, 9.6, 14.4, 18.8]) {
      const ribW = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 6.2 - rx * 0.10), mWIn);
      ribW.position.set(s * rx, 0, -rx * 0.354);
      inSparGrp.add(ribW);
    }
    internalGroup.add(inSparGrp);
    arrIn.push(inSparGrp);

    // Dual Front + Rear Outboard Wing Spars + Structural Wing Ribs
    const outSparGrp = new THREE.Group();
    outSparGrp.position.set(0, wOriginY + 0.14, wOriginZ);
    outSparGrp.rotation.z = -s * wAnhed;
    for (const [zOff, thick] of [[1.3, 0.40], [-1.7, 0.34]]) {
      const spOut = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.36, thick), mWOut);
      spOut.position.set(s * 31.4, 0, zOff - 11.2);
      spOut.rotation.y = s * 0.34;
      outSparGrp.add(spOut);
    }
    for (const rx of [23.5, 28.5, 33.5, 38.5, 42.8]) {
      const ribW = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.38, Math.max(1.8, 5.8 - (rx - 19.5) * 0.14)), mWOut);
      ribW.position.set(s * rx, 0, -6.90 - (rx - 19.5) * 0.354);
      outSparGrp.add(ribW);
    }
    internalGroup.add(outSparGrp);
    arrOut.push(outSparGrp);

    // Twin Vertical End-Fin Dual Spars (linked to tailMeshes!)
    const finSparGrp = new THREE.Group();
    for (const fzOff of [-41.6, -43.6]) {
      const finSparX = new THREE.Mesh(new THREE.BoxGeometry(0.32, 11.4, 0.42), mXTail);
      finSparX.position.set(s * 16.15, fY + 6.85, fzOff);
      finSparX.rotation.x = -0.38;
      finSparGrp.add(finSparX);
    }
    internalGroup.add(finSparGrp);
    tailMeshes.push(finSparGrp);
  }

  // 7D. 6x MULTI-STAGE CUTAWAY LOTAREV D-18T TURBOFANS AT EXACT 0.00m WORLD COORDINATES!
  for (const ep of engineWorldPositions) {
    const eGrp = new THREE.Group();
    eGrp.position.set(ep.x, ep.y, ep.z);
    const mC = engCompMats[ep.key];
    const mH = engHotMats[ep.key];
    const mE = engExhMats[ep.key];

    // Translucent Intake Duct Sleeve
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.06, 1.85, 16, 1, true), mXIntake);
    duct.rotation.x = Math.PI * 0.5; duct.position.z = 2.25; eGrp.add(duct);

    // Spinning Front Fan Rotor (blisk + spinner in xrayRotors!)
    const fanX = new THREE.Group();
    fanX.position.z = 2.40;
    const spX = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.68, 10), mC);
    spX.rotation.x = Math.PI * 0.5; spX.position.z = 0.28; fanX.add(spX);
    for (let b = 0; b < 10; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.02, 0.05), mC);
      bl.rotation.z = (b / 10) * Math.PI;
      fanX.add(bl);
    }
    eGrp.add(fanX);
    xrayRotors.push(fanX);

    // LP/HP Axial Compressor Core + 3 Structural Casing Rings
    const compCore = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.78, 2.35, 14), mC);
    compCore.rotation.x = Math.PI * 0.5; compCore.position.z = 0.85; eGrp.add(compCore);
    for (let ri = 0; ri < 3; ri++) {
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(1.00 - ri * 0.06, 0.055, 6, 16), mXFrame);
      cRing.position.z = 1.65 - ri * 0.78;
      eGrp.add(cRing);
    }

    // Glowing Annular Combustion Chamber + HP Turbine (pulses with throttle in xrayHotCores!)
    const comb = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.82, 1.75, 14), mH);
    comb.rotation.x = Math.PI * 0.5; comb.position.z = -1.15; eGrp.add(comb);
    xrayHotCores.push({ mesh: comb, modKey: ep.key });

    // LP Turbine & Exhaust Mixer Tube + Centerbody Exhaust Cone
    const turb = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.64, 1.95, 14), mE);
    turb.rotation.x = Math.PI * 0.5; turb.position.z = -2.95; eGrp.add(turb);
    const eCone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.25, 10), mH);
    eCone.rotation.x = -Math.PI * 0.5; eCone.position.z = -4.20; eGrp.add(eCone);
    xrayHotCores.push({ mesh: eCone, modKey: ep.key });

    internalGroup.add(eGrp);
    if (ep.wTag === "LIn") wingMeshesL.push(eGrp);
    else if (ep.wTag === "RIn") wingMeshesR.push(eGrp);
    else if (ep.wTag === "LOut") wingOutMeshesL.push(eGrp);
    else if (ep.wTag === "ROut") wingOutMeshesR.push(eGrp);
  }

  // 7E. H-Tail Dual Horizontal Spars + Tail Hydraulic Control Lines
  const tailXGrp = new THREE.Group();
  for (const htz of [-37.6, -39.8]) {
    const hTailSparX = new THREE.Mesh(new THREE.BoxGeometry(32.5, 0.30, 0.42), mXTail);
    hTailSparX.position.set(0, fY + 3.25, htz); tailXGrp.add(hTailSparX);
  }
  for (const hx of [-0.55, 0.55]) {
    const hLine = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 52.0, 6), mXTail);
    hLine.rotation.x = Math.PI * 0.5;
    hLine.position.set(hx, fY + 3.32, -12.5);
    tailXGrp.add(hLine);
  }
  internalGroup.add(tailXGrp);
  tailMeshes.push(tailXGrp);

  // 7F. Nose Weather/Mapping Radar Dish + Avionics Bay + Nose Visor Hydraulic Actuators & Manifold (`noseVisorHyd`)
  const radarDish = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.42, 0.55, 18), mXSensor);
  radarDish.rotation.x = Math.PI * 0.5;
  radarDish.position.set(0, fY - 0.25, 37.8);
  internalGroup.add(radarDish);
  const radarFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.72, 8), mXFrame);
  radarFeed.rotation.x = Math.PI * 0.5;
  radarFeed.position.set(0, fY - 0.25, 38.25);
  internalGroup.add(radarFeed);
  const avionRack = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.15, 2.85), mXAvion);
  avionRack.position.set(0, fY + 1.85, 26.8);
  internalGroup.add(avionRack);

  // Nose Visor Hydraulic Hinge Torque Tube, Twin Lift Rams & Accumulator Manifold
  const hingeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 5.2, 10), mXVisorH);
  hingeTube.rotation.z = Math.PI * 0.5;
  hingeTube.position.set(0, fY + 3.12, 26.35);
  internalGroup.add(hingeTube);
  for (const hx of [-2.85, 2.85]) {
    const act = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 5.6, 10), mXVisorH);
    act.rotation.x = Math.PI * 0.32; act.position.set(hx, fY + 1.15, 26.8); internalGroup.add(act);
    const accum = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), mXVisorH);
    accum.position.set(hx * 0.85, fY + 2.35, 25.0); internalGroup.add(accum);
  }

  // Twin Sponson TA-12 APU Turbines in X-Ray
  for (const sx of [-1, 1]) {
    const apuX = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 3.2, 10), mXAvion);
    apuX.rotation.x = Math.PI * 0.5;
    apuX.position.set(sx * 3.85, fY - 2.38, -17.6);
    internalGroup.add(apuX);
  }

  // 6-Crew Upper Flight Deck X-Ray (Captain, First Officer, 2x Flight Engineers, Navigator, Loadmaster)
  const crewCoords = [
    [ 0.76, fY + 3.05, 28.10], [-0.76, fY + 3.05, 28.10],
    [ 1.15, fY + 3.05, 26.55], [-1.15, fY + 3.05, 26.55],
    [ 0.95, fY + 3.05, 25.10], [-0.95, fY + 3.05, 25.10]
  ];
  for (const [px, py, pz] of crewCoords) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.42), mXPilot);
    xp.position.set(px, py, pz); internalGroup.add(xp);
  }

  // ==========================================================================
  // 8. UPGRADED 6-ENGINE ANTONOV TURQUOISE-SLATE UPPER FLIGHT DECK!
  //    Dual Yokes, Articulated Rudder Pedals, Center Pedestal, Overhead Switch Panel,
  //    3D Tilting Artificial Horizon Bar, Warning Annunciators & Live Damage Blueprint!
  // ==========================================================================
  const ckGrp = new THREE.Group();
  const cY = fY + 2.80, cZ = 28.10;
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x2c6876 });
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x1c232a });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x1d3557 });
  const ckFloor = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.12, 3.85), matSeat);
  ckFloor.position.set(0, cY - 0.44, cZ + 0.25); ckGrp.add(ckFloor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.64, 0.60), matTurq);
  dash.position.set(0, cY + 0.14, cZ + 1.38); ckGrp.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.08, 0.72), matDark);
  glare.position.set(0, cY + 0.49, cZ + 1.34); ckGrp.add(glare);

  // Center Pedestal (6-Engine Throttle Quadrant + Trim Wheels + Visor/Gear Switches)
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 1.38), matTurq);
  pedestal.position.set(0, cY - 0.22, cZ + 0.68); ckGrp.add(pedestal);
  for (const sx of [-0.36, 0.36]) {
    const trimWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12), matDark);
    trimWheel.rotation.z = Math.PI * 0.5;
    trimWheel.position.set(sx, cY - 0.16, cZ + 0.48);
    ckGrp.add(trimWheel);
  }

  // Overhead Breaker & Switch Panel with Glowing Status LEDs
  const ovhPanel = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 1.05), matTurq);
  ovhPanel.position.set(0, cY + 0.96, cZ + 0.55);
  ovhPanel.rotation.x = 0.24;
  ckGrp.add(ovhPanel);
  for (let oi = -2; oi <= 2; oi++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.06), oi === 0 ? matAmbL : matGrnL);
    led.position.set(oi * 0.22, cY + 0.91, cZ + 0.65);
    ckGrp.add(led);
  }

  // Pilot & Co-Pilot Seats + Avatars
  for (const sx of [0.76, -0.76]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.50), matSeat);
    sb.position.set(sx, cY - 0.30, cZ); ckGrp.add(sb);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.74, 0.10), matSeat);
    bk.position.set(sx, cY + 0.10, cZ - 0.25); ckGrp.add(bk);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.20, 0.14), matDark);
    hd.position.set(sx, cY + 0.54, cZ - 0.26); ckGrp.add(hd);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.24), matPilot);
    torso.position.set(sx, cY + 0.04, cZ + 0.02); ckGrp.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), matDark);
    helm.position.set(sx, cY + 0.42, cZ + 0.03); ckGrp.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  // Dual Synchronized Control Yokes (Captain + First Officer)
  const buildYoke = (yx) => {
    const piv = new THREE.Group();
    piv.position.set(yx, cY - 0.36, cZ + 0.62);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.62, 8), matDark);
    col.position.y = 0.31; piv.add(col);
    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 6, 14, Math.PI * 1.25), matDark);
    yoke.position.set(0, 0.62, 0); yoke.rotation.z = -Math.PI * 0.125; piv.add(yoke);
    ckGrp.add(piv);
    return piv;
  };
  const stickPivot = buildYoke(0.76);
  const stickPivotR = buildYoke(-0.76);

  // Articulated Captain Rudder Pedals
  const buildPedal = (px) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, cY - 0.32, cZ + 1.02);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.028), matTi);
    pad.rotation.x = -0.35; pGrp.add(pad);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 6), matChrome);
    bar.position.set(0, 0.11, 0.04); bar.rotation.x = 0.28; pGrp.add(bar);
    ckGrp.add(pGrp);
    return pGrp;
  };
  const rudderL = buildPedal(0.94);
  const rudderR = buildPedal(0.58);

  // 6-Engine Synchronized Throttle Quadrant
  const throttleLever = new THREE.Group();
  throttleLever.position.set(0.0, cY - 0.02, cZ + 0.76);
  for (let e = 0; e < 6; e++) {
    const lx = -0.22 + e * 0.088;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.24, 0.028), matChrome);
    arm.position.set(lx, 0.12, 0); throttleLever.add(arm);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 8), matDark);
    knob.rotation.z = Math.PI * 0.5; knob.position.set(lx, 0.25, 0); throttleLever.add(knob);
  }
  ckGrp.add(throttleLever);

  // 3D Tilting Artificial Horizon Bar on Captain's Side + Master Caution / Visor Annunciator LEDs
  const horizonBarPivot = new THREE.Group();
  horizonBarPivot.position.set(0.76, cY + 0.20, cZ + 1.06);
  const hBarMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.010, 0.008), hBarMat);
  horizonBarPivot.add(hBar);
  ckGrp.add(horizonBarPivot);

  const warnMasterMat = new THREE.MeshBasicMaterial({ color: 0x332005 });
  const warnVisorMat  = new THREE.MeshBasicMaterial({ color: 0x22262a });
  const warnGearMat   = new THREE.MeshBasicMaterial({ color: 0x22ff88 });
  const mcBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.036, 0.024), warnMasterMat);
  mcBox.position.set(0.98, cY + 0.51, cZ + 1.05); ckGrp.add(mcBox);
  const vsBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.036, 0.024), warnVisorMat);
  vsBox.position.set(0.76, cY + 0.51, cZ + 1.05); ckGrp.add(vsBox);
  const grBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.036, 0.024), warnGearMat);
  grBox.position.set(0.54, cY + 0.51, cZ + 1.05); ckGrp.add(grBox);

  // High-Res 6-Engine Instrument Panel + Live An-225 Module Health Blueprint
  const dashCv = document.createElement("canvas");
  dashCv.width = 640; dashCv.height = 208;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(3.00, 0.54), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.16, cZ + 1.075); dashScr.rotation.y = Math.PI;
  ckGrp.add(dashScr);

  const drawAn225Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#225866"; ctx.fillRect(0, 0, 640, 208);
    const dial = (cx, cy, r, lbl, val, frac, col) => {
      ctx.fillStyle = "#0a1014"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8aa8b6"; ctx.lineWidth = 2.2; ctx.stroke();
      const a = -Math.PI * 1.2 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.4;
      ctx.strokeStyle = col; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); ctx.stroke();
      ctx.fillStyle = "#e2f1f5"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(lbl, cx, cy - r + 13); ctx.fillStyle = col; ctx.fillText(val, cx, cy + r - 6);
    };
    dial(52, 78, 36, "IAS", `${Math.round(p.speedKmh || 0)}`, (p.speedKmh || 0) / 850, "#38bdf8");
    ctx.save(); ctx.beginPath(); ctx.arc(138, 78, 42, 0, Math.PI * 2); ctx.clip();
    ctx.translate(138, 78); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-34, Math.min(34, -(p.pitch || 0) * 58));
    ctx.fillStyle = "#1d70a2"; ctx.fillRect(-52, -52 + py, 104, 52);
    ctx.fillStyle = "#6e4726"; ctx.fillRect(-52, py, 104, 52);
    ctx.strokeStyle = "#ffd700"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-48, py); ctx.lineTo(48, py); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#9fb8c2"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(138, 78, 42, 0, Math.PI * 2); ctx.stroke();
    dial(222, 78, 36, "ALT", `${Math.round(Math.max(0, p.agl || 0))}m`, Math.min(1, (p.agl || 0) / 1000), "#facc15");

    // 6-Engine N1 Bar Graph
    for (let e = 0; e < 6; e++) {
      const bx = 272 + e * 21;
      const eMod = p.modules && p.modules[`engine${e + 1}`];
      const eHp = eMod ? (eMod.hp / 100) : 1.0;
      const n1 = eHp <= 0 ? 0 : Math.round((26 + (p.throttle || 0) * 74) * (0.35 + 0.65 * eHp));
      ctx.fillStyle = "#081014"; ctx.fillRect(bx, 38, 16, 102);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : (eHp < 0.5 ? "#facc15" : (n1 > 92 ? "#fb923c" : "#2de08b"));
      const bh = Math.round((n1 / 100) * 102);
      ctx.fillRect(bx, 38 + (102 - bh), 16, bh);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : "#e2f0ea"; ctx.font = "bold 8.5px monospace"; ctx.textAlign = "center";
      ctx.fillText(eHp <= 0 ? "XX" : `E${e + 1}`, bx + 8, 154);
    }
    // Fuel Gauge Bar
    const fuelPct = p.fuelCapacity ? Math.max(0, Math.min(1, (p.fuel || 0) / p.fuelCapacity)) : 1.0;
    ctx.fillStyle = "#081014"; ctx.fillRect(272, 166, 122, 18);
    ctx.fillStyle = fuelPct < 0.2 ? "#ef4444" : "#38bdf8";
    ctx.fillRect(274, 168, Math.round(118 * fuelPct), 14);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
    ctx.fillText(`FUEL ${Math.round(fuelPct * 100)}%`, 333, 179);

    // Status Annunciator Stack
    ctx.fillStyle = "#080f12"; ctx.fillRect(404, 16, 98, 174);
    ctx.strokeStyle = "#4d7882"; ctx.lineWidth = 1.8; ctx.strokeRect(404, 16, 98, 174);
    ctx.fillStyle = "#ffd700"; ctx.font = "bold 9.5px monospace"; ctx.textAlign = "center";
    ctx.fillText("UR-82060", 453, 32);
    const pill = (y, txt, on, col) => {
      ctx.fillStyle = on ? col : "#1a2226"; ctx.fillRect(411, y, 84, 24);
      ctx.fillStyle = on ? "#080d10" : "#56686c"; ctx.font = "bold 9px monospace"; ctx.fillText(txt, 453, y + 16);
    };
    pill(42,  p.gearDown ? "14-WHL DN" : "GEAR UP", p.gearDown, "#2de08b");
    pill(74,  p.rampOpen ? "VISOR OPEN" : "VISOR SHUT", p.rampOpen, "#ffd700");
    pill(106, p.loadedLocalVehicle ? "VEH LOCKED" : "BAY EMPTY", !!p.loadedLocalVehicle, "#38bdf8");
    pill(138, p.onGround ? "RUNWAY" : "AIRBORNE", !p.onGround, "#a78bfa");

    // Live Top-Down An-225 Airframe Module Health Diagram (rightmost MFD!)
    ctx.fillStyle = "#071014"; ctx.fillRect(510, 16, 120, 174);
    ctx.strokeStyle = "#4d7882"; ctx.lineWidth = 1.8; ctx.strokeRect(510, 16, 120, 174);
    const hpCol = (k) => {
      const m = p.modules && p.modules[k];
      const h = m ? m.hp : 100;
      return h <= 0 ? "#ef4444" : (h < 50 ? "#facc15" : "#22c55e");
    };
    // Fuselage
    ctx.fillStyle = hpCol("fuelTank"); ctx.fillRect(564, 34, 12, 122);
    // Inboard Wings
    ctx.fillStyle = hpCol("wingL"); ctx.fillRect(538, 72, 26, 18);
    ctx.fillStyle = hpCol("wingR"); ctx.fillRect(576, 72, 26, 18);
    // Outboard Wings
    ctx.fillStyle = hpCol("wingLOut"); ctx.fillRect(516, 78, 22, 14);
    ctx.fillStyle = hpCol("wingROut"); ctx.fillRect(602, 78, 22, 14);
    // H-Tail
    ctx.fillStyle = hpCol("tail"); ctx.fillRect(542, 148, 56, 10);
    ctx.fillRect(540, 140, 5, 22); ctx.fillRect(595, 140, 5, 22);
    // 6 Engine Pods
    const exCoords = [[522, 92, "engine1"], [534, 88, "engine2"], [548, 86, "engine3"], [588, 86, "engine4"], [602, 88, "engine5"], [614, 92, "engine6"]];
    for (const [ex, ey, ek] of exCoords) {
      ctx.fillStyle = hpCol(ek); ctx.fillRect(ex - 2, ey, 5, 10);
    }
    ctx.fillStyle = "#94a3b8"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
    ctx.fillText("SYS HEALTH", 570, 182);
    dashTex.needsUpdate = true;
  };
  drawAn225Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, gearDown: true, rampOpen: false, onGround: true, fuel: 1, fuelCapacity: 1 });

  exteriorGroup.add(ckGrp);

  // ==========================================================================
  // 9. EXTERIOR BATTLE DAMAGE VISUALS (Scorch Marks & Jagged Torn Wing Stubs!)
  // ==========================================================================
  const dmgScorchMat = new THREE.MeshStandardMaterial({
    map: pm._getDamageScorchTex(), transparent: true, alphaTest: 0.04,
    roughness: 0.92, metalness: 0.25, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false
  });
  const matCharJagged = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.92, metalness: 0.45 });
  const matTornSpar   = new THREE.MeshStandardMaterial({ color: 0x7a8590, roughness: 0.55, metalness: 0.80 });

  const buildMriyaStub = (sideSign) => {
    const g = new THREE.Group();
    g.position.set(sideSign * 4.0, wOriginY - 0.20, wOriginZ - 1.2);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 7.6), matCharJagged);
    g.add(cap);
    for (const [sz, ang] of [[2.2, 0.22], [-2.2, -0.18]]) {
      const spM = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.26, 0.42), matTornSpar);
      spM.position.set(sideSign * 1.1, 0.05, sz);
      spM.rotation.set(ang, sideSign * 0.20, -sideSign * 0.24);
      g.add(spM);
    }
    const burn = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 7.2), dmgScorchMat);
    burn.rotation.x = -Math.PI * 0.5; burn.position.set(-sideSign * 0.4, 0.56, 0);
    g.add(burn);
    g.visible = false;
    exteriorGroup.add(g);
    return g;
  };
  const buildMriyaDecal = (x, y, z, w, h, rx = -Math.PI * 0.5, ry = 0, rz = 0) => {
    const g = new THREE.Group();
    const dec = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dmgScorchMat);
    dec.rotation.set(rx, ry, rz);
    g.add(dec);
    g.position.set(x, y, z);
    g.visible = false;
    exteriorGroup.add(g);
    return g;
  };
  const damageVisuals = {
    wingLStub: buildMriyaStub(1),
    wingRStub: buildMriyaStub(-1),
    wingLDmg:  buildMriyaDecal( 14.5, wOriginY - 0.15, wOriginZ - 4.8, 6.4, 5.2, -Math.PI * 0.5, 0,  0.34),
    wingRDmg:  buildMriyaDecal(-14.5, wOriginY - 0.15, wOriginZ - 4.8, 6.4, 5.2, -Math.PI * 0.5, 0, -0.34),
    engLDmg:   buildMriyaDecal( 12.6, wOriginY - 0.45, wOriginZ + 1.8, 3.2, 4.4),
    engRDmg:   buildMriyaDecal(-12.6, wOriginY - 0.45, wOriginZ + 1.8, 3.2, 4.4),
    fuseDmg:   buildMriyaDecal(  0.0, fY + 4.65,  5.0, 4.4, 6.2),
    tailDmg:   buildMriyaDecal(  0.0, fY + 3.65, -37.2, 5.8, 4.2)
  };

  const cockpitEye = { x: 0.76, y: cY + 0.62, z: cZ + 0.18 };
  const cockpitRig = {
    isMilitary: false,
    stickPivot, throttleLever, rudderL, rudderR,
    customUpdate: (p, ctrlRoll, ctrlPitch, ctrlYaw) => {
      const r = -(ctrlRoll || 0) * 0.42;
      const pt = (ctrlPitch || 0) * 0.24;
      stickPivot.rotation.z = r;
      stickPivot.rotation.x = pt;
      stickPivotR.rotation.z = r;
      stickPivotR.rotation.x = pt;
      throttleLever.rotation.x = -0.35 + (p.throttle || 0) * 0.85;
      const yv = (ctrlYaw || 0) * 0.08;
      rudderL.position.z = cZ + 1.02 + yv;
      rudderR.position.z = cZ + 1.02 - yv;
      horizonBarPivot.rotation.z = -(p.roll || 0);
      horizonBarPivot.position.y = cY + 0.20 + Math.max(-0.06, Math.min(0.06, -(p.pitch || 0) * 0.12));
      const lowFuel = p.fuelCapacity && ((p.fuel || 0) / p.fuelCapacity) < 0.2;
      const dmgWarn = (p.hp || 100) < (p.maxHp || 100) * 0.75;
      warnMasterMat.color.setHex((lowFuel || dmgWarn) ? 0xff3b30 : 0x332005);
      warnVisorMat.color.setHex(p.rampOpen ? 0xffd700 : 0x22262a);
      warnGearMat.color.setHex(p.gearDown ? 0x22ff88 : 0x22262a);
      drawAn225Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup, props, afterburners, vtolNozzles, vtolDoors,
    ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals,
    xrayRotors, xrayLiftFans, xrayHotCores, gearGroup, navLightsGroup,
    pilotBodyMeshes, cockpitRig, cockpitEye, cockpitTier: 2, moduleXrayMats,
    wingMeshesL, wingMeshesR, wingOutMeshesL, wingOutMeshesR, tailMeshes, damageVisuals,
    cargoRampPivot, noseVisorPivot,
    canopyGlassMat: matGlass,
    canopyBaseOpacity: matGlass.opacity
  };
  return root;
};
