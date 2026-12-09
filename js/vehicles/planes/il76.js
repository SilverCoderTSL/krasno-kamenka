// ============================================================================
// js/vehicles/planes/il76.js — IL-76MD "CANDID" STRATEGIC AIRLIFTER — MUSEUM-GRADE EDITION
//  • Zero-Poke Contained Hollow Drive-In Internal Hangar:
//    - Flush titanium treadplate deck sized to exact inner cylinder chord (ZERO side/bottom poke!)
//    - Overhead twin cargo telpher winch rails + parked hoist trolley & hook
//    - Structural ribs, wall stringers, side lockers, fire bottles & blue floor guide LEDs
//    - Forward pressurized bulkhead with crew access hatch, flight-deck ladder & loadmaster console
//  • Working Animated Rear Clamshell Cargo Ramp with hazard chevrons, toe-wedge & hydraulic struts
//  • Sculpted wraparound flight deck canopy + glazed navigator's chin greenhouse + clean livery
//  • High-mounted swept anhedral wings (-3° droop) + 4x Open-Intake D-30KP Turbofans
//  • Towering swept T-Tail with dorsal bullet fairing, flush rudder & elevators, tail-gunner glass
//  • Multi-bogie articulated oleo gear with scissor torque links, drag braces & open bay doors
//  • F-15E-Grade Internal X-Ray [X] Cutaway:
//    - 4x Multi-stage cutaway D-30KP turbofans (intake ducts, spinning xrayRotors, compressor rings,
//      glowing combustion chambers in xrayHotCores & turbine cones) at 0.00m offset!
//    - Bottom-anchored draining center + swept wing fuel bladders (fuelVisuals) + outer shells
//    - Full structural skeleton (twin keel beams, dorsal spine, 10 tapered bulkheads, dual wing spars)
//    - Nose weather radar + chin mapping radar + avionics + Rear Ramp Hydraulic manifold & rams
//    - 5-Crew flight deck & lower navigator X-Ray cores + Tail-gunner station + T-Tail spars
//  • Upgraded 4-Engine Turquoise Flight Deck (Dual Yokes, Rudder Pedals, Pedestal, Overhead Panel,
//    3D Tilting Horizon Bar, Warning LEDs & Live Top-Down Module Health Blueprint)
//  • Full Exterior Battle Damage Visuals (scorch decals & jagged torn wing stubs)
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

  // --- PROCEDURAL TEXTURES (Clean Copyright-Safe Livery, Cargo Deck & Rear Ramp) ---
  const makeLiveryTex = (textMain, textSub, isTail = false) => {
    const cv = document.createElement("canvas");
    cv.width = isTail ? 256 : 512;
    cv.height = isTail ? 256 : 128;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (isTail) {
      ctx.fillStyle = "#1a4ea8"; ctx.fillRect(24, 34, 208, 52);
      ctx.fillStyle = "#c81e2b"; ctx.fillRect(24, 86, 208, 22);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
      ctx.strokeRect(24, 34, 208, 74);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 28px monospace";
      ctx.textAlign = "center";
      ctx.fillText(textMain, 128, 162);
      ctx.fillStyle = "#1a4ea8";
      ctx.font = "bold 20px monospace";
      ctx.fillText(textSub, 128, 196);
    } else {
      ctx.fillStyle = "#1a4ea8";
      ctx.font = "bold 40px monospace";
      ctx.textAlign = "left";
      ctx.fillText(textMain, 18, 52);
      ctx.fillStyle = "#c81e2b";
      ctx.font = "bold 24px monospace";
      ctx.fillText(textSub, 20, 90);
      ctx.fillStyle = "#1a4ea8"; ctx.fillRect(426, 26, 68, 22);
      ctx.fillStyle = "#c81e2b"; ctx.fillRect(426, 48, 68, 12);
      ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2; ctx.strokeRect(426, 26, 68, 34);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.LinearFilter;
    return tex;
  };

  const makeCargoDeckTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 1024;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#343b43";
    ctx.fillRect(0, 0, 512, 1024);
    ctx.strokeStyle = "#262c33";
    ctx.lineWidth = 2;
    for (let x = 32; x < 512; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
    }
    for (let y = 0; y < 1024; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    ctx.fillStyle = "rgba(18, 22, 26, 0.34)";
    ctx.fillRect(108, 0, 82, 1024);
    ctx.fillRect(322, 0, 82, 1024);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(18, 0, 14, 1024);
    ctx.fillRect(480, 0, 14, 1024);
    ctx.fillStyle = "#181d24";
    for (let y = 0; y < 1024; y += 48) {
      ctx.fillRect(18, y, 14, 24);
      ctx.fillRect(480, y, 14, 24);
    }
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 6;
    ctx.setLineDash([30, 22]);
    ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 1024); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#94a3b8";
    for (let y = 32; y < 1024; y += 64) {
      for (const tx of [68, 160, 256, 352, 444]) {
        ctx.beginPath(); ctx.arc(tx, y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = "rgba(250, 204, 21, 0.72)";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText("IL-76MD HOLD // MAX 50T", 256, 140);
    ctx.fillText("CENTERLINE DRIVE-IN GUIDE", 256, 520);
    ctx.fillText("LOCK STRAPS BEFORE FLIGHT", 256, 900);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1.5);
    return tex;
  };

  const makeRampTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 512;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#2f363e";
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "#3f4852";
    for (let y = 14; y < 440; y += 22) {
      ctx.fillRect(24, y, 464, 7);
    }
    // Rear trailing-edge hazard chevrons (oriented toward outer ramp tip)
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 0, 512, 64);
    ctx.fillStyle = "#14181e";
    for (let x = -64; x < 576; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 32, 0);
      ctx.lineTo(x + 64, 64); ctx.lineTo(x + 32, 64);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#facc15";
    ctx.fillRect(16, 64, 14, 448);
    ctx.fillRect(482, 64, 14, 448);
    return new THREE.CanvasTexture(cv);
  };

  const matBody      = new THREE.MeshStandardMaterial({ color: 0xe4e9f0, roughness: 0.28, metalness: 0.28 });
  const matBodyAlt   = new THREE.MeshStandardMaterial({ color: 0xc2ccd8, roughness: 0.36, metalness: 0.36 });
  const matBelly     = new THREE.MeshStandardMaterial({ color: 0x94a2b2, roughness: 0.38, metalness: 0.40 });
  const matBlue      = new THREE.MeshStandardMaterial({ color: 0x1a4ea8, roughness: 0.30, metalness: 0.34 });
  const matRed       = new THREE.MeshStandardMaterial({ color: 0xc81e2b, roughness: 0.32, metalness: 0.30 });
  const matDark      = new THREE.MeshStandardMaterial({ color: 0x1a2028, roughness: 0.54, metalness: 0.65 });
  const matChrome    = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.16, metalness: 0.92 });
  const matTi        = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.34, metalness: 0.82 });
  const matTire      = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
  const matDeck      = new THREE.MeshStandardMaterial({ map: makeCargoDeckTex(), roughness: 0.68, metalness: 0.42 });
  const matDeckSub   = new THREE.MeshStandardMaterial({ color: 0x282f37, roughness: 0.78, metalness: 0.38 });
  const matRamp      = new THREE.MeshStandardMaterial({ map: makeRampTex(), roughness: 0.72, metalness: 0.44 });
  const matRail      = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.40, metalness: 0.35 });
  const matHazard    = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.40 });
  const matFireRed   = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.30 });
  const matCargoIn   = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.72, metalness: 0.25, side: THREE.BackSide });
  const matCargoWall = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.65, metalness: 0.35 });
  const matIntakeIn  = new THREE.MeshLambertMaterial({ color: 0x10141a, side: THREE.BackSide });
  const matGlass     = new THREE.MeshStandardMaterial({
    color: 0x38bdf8, emissive: 0x07263d, emissiveIntensity: 0.38,
    roughness: 0.06, metalness: 0.82, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matRedL      = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL      = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL      = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matAmberL    = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const matFusDecal  = new THREE.MeshStandardMaterial({
    map: makeLiveryTex("IL-76MD", "AIRLIFT • KK-76402", false),
    transparent: true, alphaTest: 0.05, roughness: 0.35, metalness: 0.15,
    polygonOffset: true, polygonOffsetFactor: -2
  });
  const matTailDecal = new THREE.MeshStandardMaterial({
    map: makeLiveryTex("KK-76402", "CANDID", true),
    transparent: true, alphaTest: 0.05, roughness: 0.35, metalness: 0.15,
    polygonOffset: true, polygonOffsetFactor: -2
  });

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
  const deckY = fY - 1.18; // Sits strictly inside the circular hull chord (ZERO side or bottom poke-through!)

  // ==========================================================================
  // 1. SCULPTED MULTI-STATION LOFTED IL-76MD WIDEBODY FUSELAGE (Hollow rear cargo bay!)
  // ==========================================================================
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 18.20, fY - 0.36, 0.12, 0.14, 0.14, 0.0],
    [ 17.10, fY - 0.28, 0.96, 0.72, 0.76, 0.0],
    [ 15.20, fY - 0.12, 1.62, 1.18, 1.24, 0.0],
    [ 13.10, fY + 0.08, 2.02, 1.88, 1.84, 0.08],
    [ 10.60, fY + 0.12, fR,   2.22, 2.06, 0.12],
    [  2.40, fY + 0.14, fR,   2.28, 2.08, 0.12],
    [ -6.80, fY + 0.14, fR,   2.24, 2.06, 0.12],
    [ -8.85, fY + 0.18, 2.08, 2.16, 1.98, 0.12]
  ], 24, matBody, { zF: 15.10, zR: 11.20, yFloor: fY + 0.44, halfW: 1.56 }, { openFront: false, openRear: true }));

  // Upswept rear tailcone (open front above rear cargo portal so vehicles drive straight in!)
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ -8.85, fY + 0.85, 1.85, 1.55, 0.82, 0.0],
    [-12.20, fY + 0.95, 1.62, 1.50, 0.86, 0.0],
    [-15.60, fY + 1.15, 1.18, 1.28, 0.76, 0.0],
    [-18.80, fY + 1.42, 0.56, 0.76, 0.44, 0.0],
    [-20.15, fY + 1.56, 0.22, 0.34, 0.22, 0.0]
  ], 20, matBody, null, { openFront: true, openRear: false }));

  // ==========================================================================
  // 1B. ZERO-POKE MUSEUM-GRADE INTERNAL HANGAR (16.8m HOLLOW DRIVE-IN CARGO HOLD!)
  //     Every deck, rail, curb, rib, locker & fire bottle sits 100% inside the round hull!
  // ==========================================================================
  const cargoShell = new THREE.Mesh(new THREE.CylinderGeometry(1.96, 1.96, 17.5, 22, 1, true), matCargoIn);
  cargoShell.rotation.x = Math.PI * 0.5;
  cargoShell.position.set(0, fY + 0.14, -0.1);
  exteriorGroup.add(cargoShell);

  // Forward Pressurized Bulkhead (z = +8.65) + Crew Hatch + Flight-Deck Ladder + Loadmaster Console
  const cargoFwdBulk = new THREE.Mesh(new THREE.CircleGeometry(1.96, 22), new THREE.MeshStandardMaterial({ color: 0x2c343d, roughness: 0.66, metalness: 0.38 }));
  cargoFwdBulk.rotation.y = Math.PI;
  cargoFwdBulk.position.set(0, fY + 0.14, 8.65);
  exteriorGroup.add(cargoFwdBulk);

  for (const bx of [-0.95, 0.95]) {
    const vStiff = new THREE.Mesh(new THREE.BoxGeometry(0.10, 3.0, 0.10), matTi);
    vStiff.position.set(bx, fY + 0.14, 8.58);
    exteriorGroup.add(vStiff);
  }
  const hatchFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.65, 0.12), matHazard);
  hatchFrame.position.set(0, deckY + 0.85, 8.56);
  exteriorGroup.add(hatchFrame);
  const hatchDoor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.48, 0.14), matCargoWall);
  hatchDoor.position.set(0, deckY + 0.85, 8.54);
  exteriorGroup.add(hatchDoor);
  const hatchPort = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 10), matGlass);
  hatchPort.rotation.x = Math.PI * 0.5;
  hatchPort.position.set(0, deckY + 1.24, 8.46);
  exteriorGroup.add(hatchPort);

  // Flight-Deck Access Ladder (left side of forward bulkhead, inside r=1.96)
  for (const lx of [0.88, 1.22]) {
    const lRail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.75, 6), matHazard);
    lRail.position.set(lx, deckY + 1.42, 8.44);
    exteriorGroup.add(lRail);
  }
  for (let ly = deckY + 0.24; ly <= deckY + 2.65; ly += 0.32) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6), matChrome);
    rung.rotation.z = Math.PI * 0.5;
    rung.position.set(1.05, ly, 8.44);
    exteriorGroup.add(rung);
  }

  // Loadmaster Control Console (right side of forward bulkhead, inside r=1.96)
  const lmBox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.05, 0.28), matDark);
  lmBox.position.set(-0.98, deckY + 0.55, 8.46);
  exteriorGroup.add(lmBox);
  const lmScr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }));
  lmScr.rotation.y = Math.PI;
  lmScr.position.set(-0.98, deckY + 0.74, 8.31);
  exteriorGroup.add(lmScr);

  // Twin Overhead Cargo Telpher Winch Rails + Parked Hoist Trolley & Hook (at z = +5.2, clear of tall cargo!)
  for (const gx of [-0.96, 0.96]) {
    const tRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 17.0), matHazard);
    tRail.position.set(gx, fY + 1.66, -0.1);
    exteriorGroup.add(tRail);
  }
  const telpher = new THREE.Group();
  telpher.position.set(0, fY + 1.52, 5.2);
  const tBeam = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.16, 0.30), matHazard);
  telpher.add(tBeam);
  const tHoist = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.26, 0.44), matDark);
  tHoist.position.set(0, -0.14, 0);
  telpher.add(tHoist);
  const tHook = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 6, 10, Math.PI * 1.45), matTi);
  tHook.position.set(0, -0.38, 0);
  tHook.rotation.z = Math.PI * 0.75;
  telpher.add(tHook);
  exteriorGroup.add(telpher);

  // Structural Ribs, Contour-Fitted Wall Stringers, Recessed LEDs, Side Curbs & Floor Guide Strips!
  const matBayLed = new THREE.MeshBasicMaterial({ color: 0xfff0c2 });
  const matFloorLed = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (const sx of [-1, 1]) {
    for (const [sy, wx] of [[fY - 0.55, 1.76], [fY + 0.20, 1.88], [fY + 0.95, 1.72]]) {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.10, 17.0), matTi);
      str.position.set(sx * wx, sy, -0.1);
      exteriorGroup.add(str);
    }
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, 17.2), matCargoWall);
    curb.position.set(sx * 1.36, deckY + 0.09, -0.1);
    exteriorGroup.add(curb);
    const guideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 16.9), matFloorLed);
    guideStrip.position.set(sx * 1.28, deckY + 0.03, -0.1);
    exteriorGroup.add(guideStrip);
  }

  for (let rz = 7.2; rz >= -7.8; rz -= 2.5) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.90, 0.065, 6, 20, Math.PI * 1.36), matTi);
    rib.rotation.z = -Math.PI * 0.18;
    rib.position.set(0, fY + 0.14, rz);
    exteriorGroup.add(rib);

    const ledHousing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.38), matDark);
    ledHousing.position.set(0, fY + 1.94, rz);
    exteriorGroup.add(ledHousing);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.28), matBayLed);
    led.position.set(0, fY + 1.89, rz);
    exteriorGroup.add(led);

    for (const sx of [-1, 1]) {
      const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.10), matAmberL);
      sconce.position.set(sx * 1.78, fY + 0.62, rz);
      exteriorGroup.add(sconce);
    }
  }

  // Hangar Wall Fire Extinguishers & Equipment Lockers (strictly inside r=1.96!)
  for (const ez of [4.8, -1.5, -6.2]) {
    for (const sx of [-1, 1]) {
      const ext = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 8), matFireRed);
      ext.position.set(sx * 1.56, fY - 0.74, ez);
      exteriorGroup.add(ext);
      const locker = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.92), matCargoWall);
      locker.position.set(sx * 1.78, fY - 0.15, ez - 1.0);
      exteriorGroup.add(locker);
    }
  }

  // ==========================================================================
  // 1C. NOSE RADOME, NAVIGATOR CHIN GREENHOUSE, FLIGHT DECK CANOPY & EXTERIOR DETAILS
  // ==========================================================================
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

  exteriorGroup.add(pm._makeSculptedCanopy(14.95, 11.15, fY + 1.24, 1.44, 0.96, matGlass, matBody, 3));
  for (const mx of [-0.72, 0, 0.72]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.95, 6), matDark);
    post.position.set(mx, fY + 1.62, 14.28 - Math.abs(mx) * 0.25);
    post.rotation.x = -0.58;
    exteriorGroup.add(post);
  }

  // Dorsal wing-box fairing hump + SATCOM & VHF Blade Antennas
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 8.20, fY + 2.15, 0.95, 0.28, 0.20, 0.25],
    [ 4.20, fY + 2.38, 1.88, 0.44, 0.28, 0.25],
    [-2.40, fY + 2.35, 1.78, 0.42, 0.26, 0.22],
    [-6.60, fY + 2.10, 0.88, 0.24, 0.18, 0.18]
  ], 18, matBodyAlt));
  for (const az of [9.8, -8.5]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.38), matBodyAlt);
    blade.position.set(0, fY + 2.45, az);
    blade.rotation.x = -0.24;
    exteriorGroup.add(blade);
  }
  const satcom = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), matBodyAlt);
  satcom.scale.set(0.85, 0.42, 2.0);
  satcom.position.set(0, fY + 2.35, 7.6);
  exteriorGroup.add(satcom);

  for (const sx of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 21.8), matBlue);
    stripe.position.set(sx * (fR + 0.01), fY + 0.22, 1.6);
    exteriorGroup.add(stripe);
    const pinStripe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 21.2), matRed);
    pinStripe.position.set(sx * (fR + 0.015), fY + 0.45, 1.6);
    exteriorGroup.add(pinStripe);
    // Clean forward fuselage livery decal
    const fusDec = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.5), matFusDecal);
    fusDec.position.set(sx * (fR + 0.04), fY + 1.15, 7.6);
    fusDec.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    exteriorGroup.add(fusDec);
    // Pitot probe on nose side
    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.72, 6), matChrome);
    pitot.rotation.x = Math.PI * 0.5;
    pitot.position.set(sx * 1.48, fY - 0.22, 15.6);
    exteriorGroup.add(pitot);
    // Bulging lofted main gear sponsons
    const sponson = pm._makeLoftedFuselage([
      [ 4.40, fY - 1.38, 0.12, 0.18, 0.18, 0.20],
      [ 2.20, fY - 1.44, 0.88, 0.72, 0.66, 0.22],
      [-4.20, fY - 1.44, 0.88, 0.72, 0.66, 0.22],
      [-6.80, fY - 1.36, 0.14, 0.20, 0.18, 0.18]
    ], 16, matBelly);
    sponson.position.x = sx * 2.08;
    exteriorGroup.add(sponson);
    for (let wi = 0; wi < 4; wi++) {
      const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 10), matGlass);
      ph.rotation.z = Math.PI * 0.5;
      ph.position.set(sx * (fR + 0.01), fY + 0.78, 9.6 - wi * 1.15);
      exteriorGroup.add(ph);
    }
  }
  // TA-6A APU Exhaust Pipe on left main gear sponson (IRL Il-76 detail!)
  const apuPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.85, 10), matTi);
  apuPipe.rotation.x = Math.PI * 0.5;
  apuPipe.position.set(2.35, fY - 1.38, -6.5);
  apuPipe.userData.thermalHot = true;
  exteriorGroup.add(apuPipe);

  // ==========================================================================
  // 2. ZERO-POKE FLUSH CARGO DECK & ANIMATED REAR CLAMSHELL CARGO RAMP
  // ==========================================================================
  const cargoDeckTop = new THREE.Mesh(new THREE.PlaneGeometry(2.82, 17.5), matDeck);
  cargoDeckTop.rotation.x = -Math.PI * 0.5;
  cargoDeckTop.position.set(0, deckY, -0.1);
  exteriorGroup.add(cargoDeckTop);
  const cargoDeckSub = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.10, 17.4), matDeckSub);
  cargoDeckSub.position.set(0, deckY - 0.055, -0.1);
  exteriorGroup.add(cargoDeckSub);
  for (const rx of [-1.30, 1.30]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 17.0), matRail);
    rail.position.set(rx, deckY + 0.03, -0.1);
    exteriorGroup.add(rail);
  }

  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, deckY - 0.04, -8.85);
  cargoRampPivot.rotation.x = 0.36;
  const rampPlate = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.14, 5.4), matRamp);
  rampPlate.position.set(0, 0, -2.7);
  cargoRampPivot.add(rampPlate);
  const rampSkin = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.08, 5.4), matBelly);
  rampSkin.position.set(0, -0.10, -2.7);
  cargoRampPivot.add(rampSkin);
  const rampToe = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.08, 0.55), matHazard);
  rampToe.position.set(0, -0.02, -5.55);
  rampToe.rotation.x = -0.14;
  cargoRampPivot.add(rampToe);
  for (const rx of [-1.20, 1.20]) {
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 5.2), matRail);
    rRail.position.set(rx, 0.12, -2.7);
    cargoRampPivot.add(rRail);
    const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), matChrome);
    rArm.rotation.x = -Math.PI * 0.36;
    rArm.position.set(rx, 0.58, -1.2);
    cargoRampPivot.add(rArm);
  }
  exteriorGroup.add(cargoRampPivot);

  // ==========================================================================
  // 3. HIGH-MOUNTED SWEPT ANHEDRAL EXTRUDED WINGS + 4x OPEN-INTAKE D-30KP TURBOFANS!
  // ==========================================================================
  const engineWorldPositions = [];
  const addTurbofanPod = (x, y, z, engineKey) => {
    const nGrp = new THREE.Group();
    nGrp.position.set(x, y, z);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.32, 3.40), matBodyAlt);
    pylon.position.set(0, 0.92, -0.45);
    nGrp.add(pylon);
    const pylonFair = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 1.65), matTi);
    pylonFair.position.set(0, 1.48, -1.15);
    nGrp.add(pylonFair);
    const nac = pm._makeLoftedFuselage([
      [ 2.25, 0, 0.72, 0.72, 0.72, 0.0],
      [ 1.35, 0, 0.84, 0.84, 0.84, 0.0],
      [-0.85, 0, 0.82, 0.82, 0.82, 0.0],
      [-2.45, 0, 0.62, 0.62, 0.62, 0.0]
    ], 18, matBodyAlt, null, { openFront: true, openRear: true });
    nac.userData.thermalHot = true;
    nGrp.add(nac);
    const revRing = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.035, 6, 18), matDark);
    revRing.position.z = 0.15; nGrp.add(revRing);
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
    core.rotation.x = -Math.PI * 0.5; core.position.z = -3.42; core.userData.thermalHot = true; nGrp.add(core);
    const glow = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 2.2, 10),
      new THREE.MeshBasicMaterial({ color: 0xff9b38, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.rotation.x = -Math.PI * 0.5; glow.position.z = -4.25; glow.userData.isAfterburner = true; glow.userData.engineKey = engineKey; nGrp.add(glow);
    afterburners.push(glow);
    return nGrp;
  };

  const wAnhed = 0.055;
  const wOriginY = fY + 2.12;
  const wOriginZ = 3.45;
  for (const s of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wPivot = new THREE.Group();
    wPivot.position.set(0, wOriginY, wOriginZ);
    wPivot.rotation.z = -s * wAnhed;
    const wing = pm._makeExtrudedWing(6.50, 2.15, 23.2, 8.15, 0.52, matBody);
    wing.scale.x = s;
    wPivot.add(wing);

    const tipCap = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), matBodyAlt);
    tipCap.scale.set(0.32, 0.22, 1.02);
    tipCap.position.set(s * 23.2, 0.26, -8.15);
    wPivot.add(tipCap);

    for (const [fx, fz] of [[6.2, -3.4], [10.6, -4.8], [15.0, -6.2], [19.0, -7.4]]) {
      const canoe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.65, 8), matBodyAlt);
      canoe.rotation.x = Math.PI * 0.5;
      canoe.position.set(s * fx, -0.26, fz);
      wPivot.add(canoe);
    }

    const ailPiv = pm._makeWingTrailingSurface(wPivot, 0, 0.22, 0, s, 6.50, 2.15, 23.2, 8.15, 0.62, 0.94, 0.88, 0.16, matBodyAlt);
    ailerons.push({ mesh: ailPiv, side: s });

    const flapPiv = pm._makeWingTrailingSurface(wPivot, 0, 0.20, 0, s, 6.50, 2.15, 23.2, 8.15, 0.16, 0.58, 1.12, 0.18, matBelly);
    airbrakes.push({ mesh: flapPiv, axis: "x", openAngle: -0.68 });

    const podIn  = addTurbofanPod(s * 8.2,  -1.45,  0.95, s > 0 ? "engine2" : "engine3");
    const podOut = addTurbofanPod(s * 14.6, -1.35, -1.45, s > 0 ? "engine1" : "engine4");
    wPivot.add(podIn);
    wPivot.add(podOut);

    wGrp.add(wPivot);
    exteriorGroup.add(wGrp);
    if (s > 0) wingMeshesL.push(wGrp); else wingMeshesR.push(wGrp);

    const a = -s * wAnhed;
    for (const [pod, ek] of [[podIn, s > 0 ? "engine2" : "engine3"], [podOut, s > 0 ? "engine1" : "engine4"]]) {
      const wx = pod.position.x * Math.cos(a) - pod.position.y * Math.sin(a);
      const wy = wOriginY + pod.position.x * Math.sin(a) + pod.position.y * Math.cos(a);
      const wz = wOriginZ + pod.position.z;
      engineWorldPositions.push({ x: wx, y: wy, z: wz, key: ek, side: s });
    }
  }

  // ==========================================================================
  // 4. TOWERING SWEPT EXTRUDED T-TAIL + DORSAL BULLET FAIRING + FLUSH RUDDER & ELEVATORS!
  // ==========================================================================
  const tailGrp = new THREE.Group();
  const vFin = pm._makeExtrudedTailFin(6.45, 3.25, 8.65, 4.45, 0.46, matBody);
  vFin.position.set(0, fY + 1.55, -14.85);
  tailGrp.add(vFin);
  const tailFlag = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.35, 3.85), matBlue);
  tailFlag.position.set(0, fY + 6.85, -17.65); tailGrp.add(tailFlag);
  const tailFlagR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 3.65), matRed);
  tailFlagR.position.set(0, fY + 7.72, -17.85); tailGrp.add(tailFlagR);

  for (const sx of [-1, 1]) {
    const tDec = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), matTailDecal);
    tDec.position.set(sx * 0.28, fY + 4.8, -16.6);
    tDec.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    tailGrp.add(tDec);
  }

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

  // ==========================================================================
  // 5. ARTICULATED MULTI-BOGIE OLEO LANDING GEAR (Quad Nose + Twin 4-Wheel Main Bogies!)
  // ==========================================================================
  const addMultiGear = (x, yTop, z, h, wR, wheelOffsets, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, h * 0.56, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h * 0.65, 8), matDark);
    brace.position.set(0, -h * 0.30, -0.45); brace.rotation.x = 0.42; g.add(brace);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.48, 1.05), matBelly);
    door.position.set(x >= 0 ? 0.48 : -0.48, -h * 0.22, 0); g.add(door);
    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, h * 0.50, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const torque = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.38, 0.28), matTi);
    torque.position.set(0, -h * 0.66, -0.20); lowerGrp.add(torque);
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

  // ==========================================================================
  // 6. AVIATION NAV LIGHTS + BEACON + LANDING LIGHTS
  // ==========================================================================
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
  wingMeshesL.push(lRed);
  wingMeshesR.push(lGrn);

  // ==========================================================================
  // 7. F-15E-GRADE INTERNAL X-RAY [X] CUTAWAY
  // ==========================================================================
  const mXFrame   = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXIntake  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.24, transparent: true, opacity: 0.32, roughness: 0.25, depthWrite: false });
  const mXFuelOut = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.22, transparent: true, opacity: 0.18, roughness: 0.20, depthWrite: false });
  const mXSensor  = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.24 });
  const mXAvion   = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.48, metalness: 0.55, roughness: 0.35 });
  const mXFuel    = pm._makeXrayMat(moduleXrayMats, "fuelTank",        0x38bdf8, 0x0c4a6e, 0.86, false);

  const engCompMats = {}, engHotMats = {}, engExhMats = {};
  for (let ei = 1; ei <= 4; ei++) {
    const ek = `engine${ei}`;
    engCompMats[ek] = pm._makeXrayMat(moduleXrayMats, ek, 0xcbd5e1, 0x334155, 1.0, false);
    engHotMats[ek]  = pm._makeXrayMat(moduleXrayMats, ek, 0xf97316, 0xc2410c, 1.0, true);
    engExhMats[ek]  = pm._makeXrayMat(moduleXrayMats, ek, 0xd97706, 0x7c2d12, 1.0, false);
  }
  const mXWingL = pm._makeXrayMat(moduleXrayMats, "wingL",           0x22c55e, 0x14532d, 1.0,  false);
  const mXWingR = pm._makeXrayMat(moduleXrayMats, "wingR",           0x22c55e, 0x14532d, 1.0,  false);
  const mXTail  = pm._makeXrayMat(moduleXrayMats, "tail",            0x22d3ee, 0x155e75, 1.0,  false);
  const mXPilot = pm._makeXrayMat(moduleXrayMats, "pilot",           0xfacc15, 0x713f12, 1.0,  false);
  const mXRampH = pm._makeXrayMat(moduleXrayMats, "cargoHydraulics", 0xa855f7, 0x581c87, 1.0,  false);

  // Structural Skeleton: Twin Sub-Floor Keel Beams + Dorsal Spine + 10 Tapered Bulkhead Rings
  for (const kx of [-0.88, 0.88]) {
    const keelX = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 29.0), mXFrame);
    keelX.position.set(kx, deckY - 0.24, 0.2); internalGroup.add(keelX);
  }
  const spineX = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 31.0), mXFrame);
  spineX.position.set(0, fY + 2.22, -2.0); internalGroup.add(spineX);

  const bulkStations = [
    [ 13.5, fY + 0.08, 1.92, 1.80], [ 10.0, fY + 0.12, 2.04, 2.04], [  6.0, fY + 0.14, 2.04, 2.06],
    [  2.0, fY + 0.14, 2.04, 2.06], [ -2.0, fY + 0.14, 2.04, 2.06], [ -6.0, fY + 0.14, 2.04, 2.04],
    [ -9.0, fY + 0.28, 1.94, 1.88], [-12.5, fY + 0.95, 1.56, 1.38], [-16.0, fY + 1.18, 1.10, 1.14],
    [-18.8, fY + 1.42, 0.54, 0.68]
  ];
  for (const [bz, by, bw, bh] of bulkStations) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.028, 6, 20), mXFrame);
    ring.scale.set(bw, bh, 1.0);
    ring.position.set(0, by, bz);
    internalGroup.add(ring);
  }

  // Center Wing-Box Fuel Tank + Bottom-Anchored Draining Wing Fuel Bladders (fuelVisuals!)
  const cFuelW = 3.6, cFuelH = 0.44, cFuelL = 4.2;
  const cFuelY = wOriginY + 0.02, cFuelZ = wOriginZ - 0.55;
  const centerFuelShell = new THREE.Mesh(new THREE.BoxGeometry(cFuelW, cFuelH, cFuelL), mXFuelOut);
  centerFuelShell.position.set(0, cFuelY, cFuelZ); internalGroup.add(centerFuelShell);
  const centerFuelFill = new THREE.Mesh(new THREE.BoxGeometry(cFuelW * 0.94, cFuelH * 0.90, cFuelL * 0.94), mXFuel);
  centerFuelFill.position.set(0, cFuelY, cFuelZ); internalGroup.add(centerFuelFill);
  fuelVisuals.push({ mesh: centerFuelFill, baseY: cFuelY, fullH: cFuelH * 0.90 });

  for (const [s, mW, arr] of [[1, mXWingL, wingMeshesL], [-1, mXWingR, wingMeshesR]]) {
    const wfPivot = new THREE.Group();
    wfPivot.position.set(0, wOriginY + 0.05, wOriginZ - 0.15);
    wfPivot.rotation.z = -s * wAnhed;
    const wFuelShell = pm._makeExtrudedWing(3.4, 1.2, 18.2, 6.35, 0.36, mXFuelOut);
    wFuelShell.scale.x = s; wfPivot.add(wFuelShell);
    const wFuelFill = pm._makeExtrudedWing(3.1, 1.05, 17.8, 6.20, 0.30, mXFuel);
    wFuelFill.scale.x = s; wfPivot.add(wFuelFill);
    internalGroup.add(wfPivot);
    arr.push(wfPivot);
    fuelVisuals.push({ mesh: wFuelFill, baseY: 0, fullH: 0.30 });

    // Dual Front + Rear Swept Wing Spars + Wing Ribs
    const sparGrp = new THREE.Group();
    sparGrp.position.set(0, wOriginY + 0.08, wOriginZ);
    sparGrp.rotation.z = -s * wAnhed;
    for (const [zOff, thick] of [[1.15, 0.30], [-1.45, 0.26]]) {
      const spM = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.26, thick), mW);
      spM.position.set(s * 11.0, 0, zOff - 3.85);
      spM.rotation.y = s * 0.335;
      sparGrp.add(spM);
    }
    for (const rx of [4.2, 8.4, 12.6, 16.8, 21.0]) {
      const ribW = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, Math.max(1.4, 4.2 - rx * 0.12)), mW);
      ribW.position.set(s * rx, 0, -rx * 0.351);
      sparGrp.add(ribW);
    }
    internalGroup.add(sparGrp);
    arr.push(sparGrp);
  }

  // 4x MULTI-STAGE CUTAWAY D-30KP TURBOFANS AT EXACT 0.00m WORLD COORDINATES!
  for (const ep of engineWorldPositions) {
    const eGrp = new THREE.Group();
    eGrp.position.set(ep.x, ep.y, ep.z);
    const mC = engCompMats[ep.key];
    const mH = engHotMats[ep.key];
    const mE = engExhMats[ep.key];

    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.64, 1.35, 14, 1, true), mXIntake);
    duct.rotation.x = Math.PI * 0.5; duct.position.z = 1.65; eGrp.add(duct);

    const fanX = new THREE.Group();
    fanX.position.z = 1.75;
    const spX = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.44, 10), mC);
    spX.rotation.x = Math.PI * 0.5; spX.position.z = 0.18; fanX.add(spX);
    for (let b = 0; b < 10; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.24, 0.035), mC);
      bl.rotation.z = (b / 10) * Math.PI;
      fanX.add(bl);
    }
    eGrp.add(fanX);
    xrayRotors.push(fanX);

    const compCore = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.48, 1.65, 14), mC);
    compCore.rotation.x = Math.PI * 0.5; compCore.position.z = 0.55; eGrp.add(compCore);
    for (let ri = 0; ri < 3; ri++) {
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.60 - ri * 0.04, 0.038, 6, 14), mXFrame);
      cRing.position.z = 1.10 - ri * 0.52;
      eGrp.add(cRing);
    }

    const comb = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.50, 1.25, 14), mH);
    comb.rotation.x = Math.PI * 0.5; comb.position.z = -0.82; eGrp.add(comb);
    xrayHotCores.push({ mesh: comb, modKey: ep.key });

    const turb = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.40, 1.38, 14), mE);
    turb.rotation.x = Math.PI * 0.5; turb.position.z = -2.10; eGrp.add(turb);
    const eCone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.82, 10), mH);
    eCone.rotation.x = -Math.PI * 0.5; eCone.position.z = -3.05; eGrp.add(eCone);
    xrayHotCores.push({ mesh: eCone, modKey: ep.key });

    internalGroup.add(eGrp);
    if (ep.side > 0) wingMeshesL.push(eGrp); else wingMeshesR.push(eGrp);
  }

  // T-Tail Dual Vertical & Horizontal Spars + Tail Hydraulic Control Runs
  const tailXGrp = new THREE.Group();
  for (const tzOff of [-16.4, -18.0]) {
    const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 8.2, 0.30), mXTail);
    tSpar.position.set(0, fY + 5.65, tzOff); tSpar.rotation.x = -0.45; tailXGrp.add(tSpar);
  }
  const hTailSparX = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.20, 0.32), mXTail);
  hTailSparX.position.set(0, fY + 10.05, -19.8); tailXGrp.add(hTailSparX);
  for (const hx of [-0.32, 0.32]) {
    const tailHyd = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 22.0, 6), mXTail);
    tailHyd.rotation.x = Math.PI * 0.5; tailHyd.position.set(hx, fY + 1.85, -6.5); tailXGrp.add(tailHyd);
  }
  internalGroup.add(tailXGrp);
  tailMeshes.push(tailXGrp);

  // Nose Weather Radar + Chin Mapping Radar + Avionics Rack + Rear Ramp Hydraulics (`cargoHydraulics`)
  const noseDish = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.24, 0.34, 16), mXSensor);
  noseDish.rotation.x = Math.PI * 0.5; noseDish.position.set(0, fY - 0.28, 17.1); internalGroup.add(noseDish);
  const chinDish = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.18, 0.26, 14), mXSensor);
  chinDish.position.set(0, fY - 1.52, 14.4); internalGroup.add(chinDish);
  const avionRack = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, 1.85), mXAvion);
  avionRack.position.set(0, fY + 0.15, 11.4); internalGroup.add(avionRack);
  const apuX = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 2.2, 10), mXAvion);
  apuX.rotation.x = Math.PI * 0.5; apuX.position.set(2.25, fY - 1.40, -5.2); internalGroup.add(apuX);

  const rampTorque = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.0, 8), mXRampH);
  rampTorque.rotation.z = Math.PI * 0.5; rampTorque.position.set(0, deckY - 0.04, -8.85); internalGroup.add(rampTorque);
  for (const hx of [-1.42, 1.42]) {
    const act = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.8, 8), mXRampH);
    act.rotation.x = Math.PI * 0.5; act.position.set(hx, fY - 0.88, -9.8); internalGroup.add(act);
    const accum = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mXRampH);
    accum.position.set(hx * 0.92, fY - 0.35, -7.8); internalGroup.add(accum);
  }

  // 5-Crew Flight Deck + Lower Navigator + Tail-Gunner X-Ray Cores
  const crewCoords = [
    [ 0.58, fY + 1.25, 12.85], [-0.58, fY + 1.25, 12.85], // Captain & Co-Pilot
    [ 0.72, fY + 1.25, 11.65], [-0.72, fY + 1.25, 11.65], // Flight Engineer & Radio Op
    [ 0.00, fY - 0.58, 15.65],                            // Lower Chin Navigator
    [ 0.00, fY + 1.50, -19.25]                            // Rear Tail Gunner Station
  ];
  for (const [px, py, pz] of crewCoords) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.74, 0.34), mXPilot);
    xp.position.set(px, py, pz); internalGroup.add(xp);
  }

  // ==========================================================================
  // 8. UPGRADED 4-ENGINE TURQUOISE-BLUE IL-76MD FLIGHT DECK!
  // ==========================================================================
  const ckGrp = new THREE.Group();
  const cY = fY + 1.05, cZ = 12.85;
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x2c6e78 });
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x1e252c });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x253b52 });
  const ckFloor = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.10, 2.95), matSeat);
  ckFloor.position.set(0, cY - 0.45, cZ + 0.25); ckGrp.add(ckFloor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.60, 0.60, 0.54), matTurq);
  dash.position.set(0, cY + 0.12, cZ + 1.18); ckGrp.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.07, 0.64), matDark);
  glare.position.set(0, cY + 0.45, cZ + 1.15); ckGrp.add(glare);

  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 1.18), matTurq);
  pedestal.position.set(0, cY - 0.24, cZ + 0.58); ckGrp.add(pedestal);
  for (const sx of [-0.30, 0.30]) {
    const trimWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.035, 12), matDark);
    trimWheel.rotation.z = Math.PI * 0.5;
    trimWheel.position.set(sx, cY - 0.18, cZ + 0.42);
    ckGrp.add(trimWheel);
  }

  const ovhPanel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.88), matTurq);
  ovhPanel.position.set(0, cY + 0.84, cZ + 0.46);
  ovhPanel.rotation.x = 0.22;
  ckGrp.add(ovhPanel);
  for (let oi = -2; oi <= 2; oi++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.018, 0.05), oi === 0 ? matAmberL : matGrnL);
    led.position.set(oi * 0.18, cY + 0.80, cZ + 0.54);
    ckGrp.add(led);
  }

  for (const sx of [0.58, -0.58]) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.48), matSeat);
    sb.position.set(sx, cY - 0.30, cZ); ckGrp.add(sb);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.72, 0.10), matSeat);
    bk.position.set(sx, cY + 0.08, cZ - 0.24); ckGrp.add(bk);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.18, 0.12), matDark);
    hd.position.set(sx, cY + 0.50, cZ - 0.25); ckGrp.add(hd);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), matPilot);
    torso.position.set(sx, cY + 0.02, cZ + 0.02); ckGrp.add(torso);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matDark);
    helm.position.set(sx, cY + 0.38, cZ + 0.03); ckGrp.add(helm);
    pilotBodyMeshes.push(torso, helm);
  }

  const buildYoke = (yx) => {
    const piv = new THREE.Group();
    piv.position.set(yx, cY - 0.36, cZ + 0.54);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.58, 8), matDark);
    col.position.y = 0.29; piv.add(col);
    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 14, Math.PI * 1.25), matDark);
    yoke.position.set(0, 0.58, 0); yoke.rotation.z = -Math.PI * 0.125; piv.add(yoke);
    ckGrp.add(piv);
    return piv;
  };
  const stickPivot = buildYoke(0.58);
  const stickPivotR = buildYoke(-0.58);

  const buildPedal = (px) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, cY - 0.32, cZ + 0.88);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.024), matTi);
    pad.rotation.x = -0.35; pGrp.add(pad);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), matChrome);
    bar.position.set(0, 0.10, 0.04); bar.rotation.x = 0.28; pGrp.add(bar);
    ckGrp.add(pGrp);
    return pGrp;
  };
  const rudderL = buildPedal(0.74);
  const rudderR = buildPedal(0.42);

  const throttleLever = new THREE.Group();
  throttleLever.position.set(0.0, cY - 0.04, cZ + 0.65);
  for (let e = 0; e < 4; e++) {
    const lx = -0.15 + e * 0.10;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.22, 0.028), matChrome);
    arm.position.set(lx, 0.11, 0); throttleLever.add(arm);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 8), matDark);
    knob.rotation.z = Math.PI * 0.5; knob.position.set(lx, 0.23, 0); throttleLever.add(knob);
  }
  ckGrp.add(throttleLever);

  const horizonBarPivot = new THREE.Group();
  horizonBarPivot.position.set(0.58, cY + 0.17, cZ + 0.895);
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.008, 0.008), new THREE.MeshBasicMaterial({ color: 0xffd700 }));
  horizonBarPivot.add(hBar);
  ckGrp.add(horizonBarPivot);

  const warnMasterMat = new THREE.MeshBasicMaterial({ color: 0x332005 });
  const warnRampMat   = new THREE.MeshBasicMaterial({ color: 0x22262a });
  const warnGearMat   = new THREE.MeshBasicMaterial({ color: 0x22ff88 });
  const mcBox = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.020), warnMasterMat);
  mcBox.position.set(0.76, cY + 0.47, cZ + 0.90); ckGrp.add(mcBox);
  const rmBox = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.020), warnRampMat);
  rmBox.position.set(0.58, cY + 0.47, cZ + 0.90); ckGrp.add(rmBox);
  const grBox = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.020), warnGearMat);
  grBox.position.set(0.40, cY + 0.47, cZ + 0.90); ckGrp.add(grBox);

  const dashCv = document.createElement("canvas");
  dashCv.width = 640; dashCv.height = 208;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(2.44, 0.50), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.14, cZ + 0.905); dashScr.rotation.y = Math.PI;
  ckGrp.add(dashScr);

  const drawIl76Dash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#245b64"; ctx.fillRect(0, 0, 640, 208);
    const dial = (cx, cy, r, lbl, val, frac, col) => {
      ctx.fillStyle = "#0b1114"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8aa5b0"; ctx.lineWidth = 2.2; ctx.stroke();
      const a = -Math.PI * 1.2 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.4;
      ctx.strokeStyle = col; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); ctx.stroke();
      ctx.fillStyle = "#e2f1f5"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(lbl, cx, cy - r + 13); ctx.fillStyle = col; ctx.fillText(val, cx, cy + r - 6);
    };
    dial(54, 78, 36, "IAS", `${Math.round(p.speedKmh || 0)}`, (p.speedKmh || 0) / 780, "#38bdf8");
    ctx.save(); ctx.beginPath(); ctx.arc(140, 78, 42, 0, Math.PI * 2); ctx.clip();
    ctx.translate(140, 78); ctx.rotate(-(p.roll || 0));
    const py = Math.max(-34, Math.min(34, -(p.pitch || 0) * 58));
    ctx.fillStyle = "#1d70a2"; ctx.fillRect(-52, -52 + py, 104, 52);
    ctx.fillStyle = "#6e4726"; ctx.fillRect(-52, py, 104, 52);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-48, py); ctx.lineTo(48, py); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#9fb8c2"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(140, 78, 42, 0, Math.PI * 2); ctx.stroke();
    dial(226, 78, 36, "ALT", `${Math.round(Math.max(0, p.agl || 0))}m`, Math.min(1, (p.agl || 0) / 1000), "#facc15");

    for (let e = 0; e < 4; e++) {
      const bx = 282 + e * 27;
      const eMod = p.modules && p.modules[`engine${e + 1}`];
      const eHp = eMod ? (eMod.hp / 100) : 1.0;
      const n1 = eHp <= 0 ? 0 : Math.round((28 + (p.throttle || 0) * 72) * (0.35 + 0.65 * eHp));
      ctx.fillStyle = "#0a1214"; ctx.fillRect(bx, 38, 20, 100);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : (eHp < 0.5 ? "#facc15" : (n1 > 92 ? "#fb923c" : "#2de08b"));
      const bh = Math.round((n1 / 100) * 100);
      ctx.fillRect(bx, 38 + (100 - bh), 20, bh);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : "#e2f0ea"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText(eHp <= 0 ? "XX" : `E${e + 1}`, bx + 10, 152);
    }
    const fuelPct = p.fuelCapacity ? Math.max(0, Math.min(1, (p.fuel || 0) / p.fuelCapacity)) : 1.0;
    ctx.fillStyle = "#081014"; ctx.fillRect(282, 166, 104, 18);
    ctx.fillStyle = fuelPct < 0.2 ? "#ef4444" : "#38bdf8";
    ctx.fillRect(284, 168, Math.round(100 * fuelPct), 14);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
    ctx.fillText(`FUEL ${Math.round(fuelPct * 100)}%`, 334, 179);

    ctx.fillStyle = "#0a1012"; ctx.fillRect(400, 16, 102, 174);
    ctx.strokeStyle = "#4d787a"; ctx.lineWidth = 1.8; ctx.strokeRect(400, 16, 102, 174);
    ctx.fillStyle = "#ffd166"; ctx.font = "bold 9.5px monospace"; ctx.textAlign = "center";
    ctx.fillText("IL-76MD SYS", 451, 32);
    const pill = (y, txt, on, col) => {
      ctx.fillStyle = on ? col : "#1c2426"; ctx.fillRect(408, y, 86, 24);
      ctx.fillStyle = on ? "#0a0e10" : "#56686c"; ctx.font = "bold 9px monospace"; ctx.fillText(txt, 451, y + 16);
    };
    pill(42,  p.gearDown ? "GEAR DOWN" : "GEAR UP", p.gearDown, "#2de08b");
    pill(74,  p.rampOpen ? "RAMP OPEN" : "RAMP SHUT", p.rampOpen, "#ffbe0b");
    pill(106, p.loadedLocalVehicle ? "CARGO LOCKED" : "HOLD EMPTY", !!p.loadedLocalVehicle, "#38bdf8");
    pill(138, p.onGround ? "ON GROUND" : "AIRBORNE", !p.onGround, "#a78bfa");

    // Live Top-Down Il-76MD Airframe Module Health Diagram
    ctx.fillStyle = "#071014"; ctx.fillRect(510, 16, 120, 174);
    ctx.strokeStyle = "#4d787a"; ctx.lineWidth = 1.8; ctx.strokeRect(510, 16, 120, 174);
    const hpCol = (k) => {
      const m = p.modules && p.modules[k];
      const h = m ? m.hp : 100;
      return h <= 0 ? "#ef4444" : (h < 50 ? "#facc15" : "#22c55e");
    };
    ctx.fillStyle = hpCol("fuelTank"); ctx.fillRect(564, 34, 12, 120);
    ctx.fillStyle = hpCol("wingL"); ctx.fillRect(520, 74, 44, 16);
    ctx.fillStyle = hpCol("wingR"); ctx.fillRect(576, 74, 44, 16);
    ctx.fillStyle = hpCol("tail"); ctx.fillRect(546, 148, 48, 10);
    ctx.fillRect(567, 138, 6, 20);
    const exCoords = [[528, 90, "engine1"], [546, 88, "engine2"], [590, 88, "engine3"], [608, 90, "engine4"]];
    for (const [ex, ey, ek] of exCoords) {
      ctx.fillStyle = hpCol(ek); ctx.fillRect(ex - 2, ey, 5, 10);
    }
    ctx.fillStyle = "#94a3b8"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
    ctx.fillText("SYS HEALTH", 570, 182);
    dashTex.needsUpdate = true;
  };
  drawIl76Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, gearDown: true, rampOpen: false, onGround: true, fuel: 1, fuelCapacity: 1 });

  exteriorGroup.add(ckGrp);

  // ==========================================================================
  // 9. EXTERIOR BATTLE DAMAGE VISUALS
  // ==========================================================================
  const dmgScorchMat = new THREE.MeshStandardMaterial({
    map: pm._getDamageScorchTex(), transparent: true, alphaTest: 0.04,
    roughness: 0.92, metalness: 0.25, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false
  });
  const matCharJagged = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.92, metalness: 0.45 });
  const matTornSpar   = new THREE.MeshStandardMaterial({ color: 0x7a8590, roughness: 0.55, metalness: 0.80 });

  const buildIlStub = (sideSign) => {
    const g = new THREE.Group();
    g.position.set(sideSign * 2.4, wOriginY - 0.12, wOriginZ - 0.6);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.58, 4.6), matCharJagged);
    g.add(cap);
    for (const [sz, ang] of [[1.3, 0.22], [-1.3, -0.18]]) {
      const spM = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.28), matTornSpar);
      spM.position.set(sideSign * 0.8, 0.04, sz);
      spM.rotation.set(ang, sideSign * 0.20, -sideSign * 0.24);
      g.add(spM);
    }
    const burn = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.8), dmgScorchMat);
    burn.rotation.x = -Math.PI * 0.5; burn.position.set(-sideSign * 0.25, 0.36, 0);
    g.add(burn);
    g.visible = false;
    exteriorGroup.add(g);
    return g;
  };
  const buildIlDecal = (x, y, z, w, h, rx = -Math.PI * 0.5, ry = 0, rz = 0) => {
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
    wingLStub: buildIlStub(1),
    wingRStub: buildIlStub(-1),
    wingLDmg:  buildIlDecal( 10.5, wOriginY - 0.22, wOriginZ - 3.2, 4.2, 3.6, -Math.PI * 0.5, 0,  0.34),
    wingRDmg:  buildIlDecal(-10.5, wOriginY - 0.22, wOriginZ - 3.2, 4.2, 3.6, -Math.PI * 0.5, 0, -0.34),
    engLDmg:   buildIlDecal(  8.2, wOriginY - 0.35, wOriginZ + 0.9, 2.2, 3.0),
    engRDmg:   buildIlDecal( -8.2, wOriginY - 0.35, wOriginZ + 0.9, 2.2, 3.0),
    fuseDmg:   buildIlDecal(  0.0, fY + 2.86,  1.0, 2.8, 4.2),
    tailDmg:   buildIlDecal(  0.0, fY + 10.35, -18.5, 3.6, 2.8)
  };

  const cockpitEye = { x: 0.58, y: cY + 0.56, z: cZ + 0.14 };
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
      const yv = (ctrlYaw || 0) * 0.07;
      rudderL.position.z = cZ + 0.88 + yv;
      rudderR.position.z = cZ + 0.88 - yv;
      horizonBarPivot.rotation.z = -(p.roll || 0);
      horizonBarPivot.position.y = cY + 0.17 + Math.max(-0.05, Math.min(0.05, -(p.pitch || 0) * 0.10));
      const lowFuel = p.fuelCapacity && ((p.fuel || 0) / p.fuelCapacity) < 0.2;
      const dmgWarn = (p.hp || 100) < (p.maxHp || 100) * 0.75;
      warnMasterMat.color.setHex((lowFuel || dmgWarn) ? 0xff3b30 : 0x332005);
      warnRampMat.color.setHex(p.rampOpen ? 0xffbe0b : 0x22262a);
      warnGearMat.color.setHex(p.gearDown ? 0x22ff88 : 0x22262a);
      drawIl76Dash(p);
    },
    _mfdAccum: 0
  };

  root.userData = {
    exteriorGroup, internalGroup, props, afterburners, vtolNozzles, vtolDoors,
    ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals,
    xrayRotors, xrayLiftFans, xrayHotCores, gearGroup, navLightsGroup,
    pilotBodyMeshes, cockpitRig, cockpitEye, cockpitTier: 2, moduleXrayMats,
    wingMeshesL, wingMeshesR, tailMeshes, damageVisuals,
    cargoRampPivot,
    canopyGlassMat: matGlass,
    canopyBaseOpacity: matGlass.opacity
  };
  return root;
};
