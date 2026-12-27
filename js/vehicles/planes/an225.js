// ============================================================================
// js/vehicles/planes/an225.js — HEAVY AIRLIFTER K-225 "MRIYA" — MUSEUM-GRADE EDITION v2
// TRUE 1:1 IRL SCALE (84.0m Length | 88.4m Wingspan | 18.1m Tail Height):
//  • Zero-Poke Contained Hollow Drive-In Internal Hangar:
//    - Flush titanium treadplate deck sized to exact inner cylinder chord (ZERO side/bottom poke!)
//    - Dual 30-ton overhead traveling gantry crane rails + bridge hoist & hook
//    - Structural ribs, wall stringers, side lockers, fire bottles & blue floor guide LEDs
//    - Pressurized rear bulkhead with crew access hatch, upper-deck ladder & loadmaster console
//  • Upward-hinged open-rear Sculpted Nose Visor (interior ribs & twin hydraulic rams)
//    + Contained Deploying Nose Cargo Ramp with hazard chevrons & hydraulic struts
//  • Seamless upper flight deck hump with full cockpitCut (zero clipping!) + clean fictional livery
//  • Upgraded 6-Engine Turquoise Flight Deck: Dual Yokes, Rudder Pedals, Overhead Switch Panel,
//    Center Pedestal, 3D Tilting Horizon Bar, Master Caution LEDs & Live Module Damage Blueprint
//  • 4-Section Modular Split Wings (Inboard + Outboard per side) anchored at x=0
//  • 6x Open-Intake D-18T Turbofans with spinning 14-blade fans, acoustic liners & exhaust plugs
//  • Iconic Twin-Boom H-Tail with mathematically flush swept elevators, rudders & clean tail livery
//  • 14-wheel twin-row main gear bogies + twin nose struts with torque links, drag braces & bay doors
//  • F-15E-Grade Internal X-Ray [X] Cutaway (6x multi-stage cutaway turbofans, draining fuel cells,
//    structural skeleton, nose radar, visor hydraulics, sponson APUs & 6-crew flight deck)
//  • Full Exterior Battle Damage Visuals (scorch decals & jagged torn wing stubs)
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

// Shared anti-strobe D-18T turbofan assembly (22 satin radially-pitched blades + safety-spiral spinner + high-RPM motion-blur disc)
KK._getAn225FanAssets = function () {
  if (KK._an225FanAssets) return KK._an225FanAssets;

  // 1. Matte dark charcoal spinner cone texture with classic subtle white safety spiral
  const spCv = document.createElement("canvas");
  spCv.width = 256; spCv.height = 256;
  const spCtx = spCv.getContext("2d");
  spCtx.fillStyle = "#1d2229";
  spCtx.fillRect(0, 0, 256, 256);
  // Subtle metallic shading band near base
  const spGrad = spCtx.createLinearGradient(0, 0, 0, 256);
  spGrad.addColorStop(0.0, "#2b323d");
  spGrad.addColorStop(0.5, "#1d2229");
  spGrad.addColorStop(1.0, "#14181e");
  spCtx.fillStyle = spGrad;
  spCtx.fillRect(0, 0, 256, 256);
  // Diagonal wrap -> clean single spiral on ConeGeometry UV
  spCtx.strokeStyle = "#cbd5e1";
  spCtx.lineWidth = 14;
  spCtx.lineCap = "round";
  spCtx.beginPath();
  spCtx.moveTo(-20, 215);
  spCtx.lineTo(276, 48);
  spCtx.stroke();
  const spinnerTex = new THREE.CanvasTexture(spCv);
  spinnerTex.wrapS = THREE.RepeatWrapping;
  spinnerTex.minFilter = THREE.LinearFilter;

  // 2. Smooth radial motion-blur fan disc texture (eliminates 60Hz Nyquist black/white flicker at high RPM)
  const blCv = document.createElement("canvas");
  blCv.width = 256; blCv.height = 256;
  const blCtx = blCv.getContext("2d");
  const cx = 128, cy = 128;
  const radG = blCtx.createRadialGradient(cx, cy, 34, cx, cy, 124);
  radG.addColorStop(0.00, "rgba(26, 31, 38, 0.0)");
  radG.addColorStop(0.14, "rgba(38, 45, 54, 0.92)");
  radG.addColorStop(0.42, "rgba(62, 72, 84, 0.88)");
  radG.addColorStop(0.76, "rgba(48, 56, 66, 0.86)");
  radG.addColorStop(0.95, "rgba(30, 36, 44, 0.82)");
  radG.addColorStop(1.00, "rgba(20, 24, 30, 0.0)");
  blCtx.fillStyle = radG;
  blCtx.beginPath();
  blCtx.arc(cx, cy, 124, 0, Math.PI * 2);
  blCtx.fill();

  // Soft low-contrast radial brushed sheen bands (never harsh black/white)
  for (let i = 0; i < 36; i++) {
    const a0 = (i / 36) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / 72;
    blCtx.fillStyle = (i % 2 === 0) ? "rgba(148, 163, 184, 0.11)" : "rgba(15, 20, 28, 0.14)";
    blCtx.beginPath();
    blCtx.moveTo(cx, cy);
    blCtx.arc(cx, cy, 120, a0, a1);
    blCtx.closePath();
    blCtx.fill();
  }
  // Subtle concentric turbine shroud rings
  blCtx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  blCtx.lineWidth = 2;
  for (const r of [54, 78, 102]) {
    blCtx.beginPath();
    blCtx.arc(cx, cy, r, 0, Math.PI * 2);
    blCtx.stroke();
  }
  const blurTex = new THREE.CanvasTexture(blCv);
  blurTex.minFilter = THREE.LinearFilter;

  KK._an225FanAssets = {
    spinnerMat: new THREE.MeshStandardMaterial({ map: spinnerTex, roughness: 0.50, metalness: 0.30 }),
    hubMat:     new THREE.MeshStandardMaterial({ color: 0x1c222a, roughness: 0.62, metalness: 0.35 }),
    bladeGeo:   new THREE.BoxGeometry(0.155, 0.78, 0.032),
    spinGeo:    new THREE.ConeGeometry(0.35, 0.78, 18),
    hubGeo:     new THREE.CylinderGeometry(0.37, 0.39, 0.16, 18),
    blurGeo:    new THREE.CircleGeometry(1.11, 28),
    blurTex
  };
  return KK._an225FanAssets;
};

KK._buildAn225Turbofan = function (engineKey) {
  const a = KK._getAn225FanAssets();
  const fanGrp = new THREE.Group();
  fanGrp.position.z = 2.52;
  fanGrp.userData.engineKey = engineKey;
  fanGrp.userData.isTurbofan = true;

  // Satin matte titanium blades (cloned per-fan so blade opacity smoothly cross-fades with the motion-blur disc)
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x3b4450,
    roughness: 0.56,
    metalness: 0.44,
    transparent: true,
    opacity: 1.0
  });
  const blurMat = new THREE.MeshStandardMaterial({
    map: a.blurTex,
    roughness: 0.52,
    metalness: 0.38,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });

  // Rotating hub + safety-spiral nose cone
  const spin = new THREE.Mesh(a.spinGeo, a.spinnerMat);
  spin.rotation.x = Math.PI * 0.5;
  spin.position.z = 0.34;
  fanGrp.add(spin);

  const hub = new THREE.Mesh(a.hubGeo, a.hubMat);
  hub.rotation.x = Math.PI * 0.5;
  hub.position.z = -0.02;
  fanGrp.add(hub);

  // 22 wide-chord blades, each cleanly pitched around its OWN radial axis (no lopsided specular flash!)
  const bladesGrp = new THREE.Group();
  const BLADE_COUNT = 22;
  for (let b = 0; b < BLADE_COUNT; b++) {
    const holder = new THREE.Group();
    holder.rotation.z = (b / BLADE_COUNT) * Math.PI * 2;
    const bl = new THREE.Mesh(a.bladeGeo, bladeMat);
    bl.position.set(0, 0.70, 0);
    bl.rotation.y = 0.44;
    holder.add(bl);
    bladesGrp.add(holder);
  }
  if (KK.mergeStaticGroup) {
    KK.mergeStaticGroup(bladesGrp, null, { castShadow: false, receiveShadow: false, noVcCollapse: true });
  }
  fanGrp.add(bladesGrp);

  // Motion-blur fan disc (cross-fades in at medium/high RPM)
  const blurDisc = new THREE.Mesh(a.blurGeo, blurMat);
  blurDisc.position.z = 0.05;
  blurDisc.visible = false;
  fanGrp.add(blurDisc);

  fanGrp.userData.bladesGrp = bladesGrp;
  fanGrp.userData.bladeMat = bladeMat;
  fanGrp.userData.blurDisc = blurDisc;
  fanGrp.userData.blurMat = blurMat;
  return fanGrp;
};

KK.PLANE_BUILDERS.an225 = function buildAn225Mesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  // --- PROCEDURAL TEXTURES (Clean Copyright-Safe Livery, Hangar Treadplate Deck & Ramp) ---
  const makeLiveryTex = (textMain, textSub, isTail = false) => {
    const cv = document.createElement("canvas");
    cv.width = isTail ? 256 : 512;
    cv.height = isTail ? 256 : 128;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (isTail) {
      ctx.fillStyle = "#0057b7"; ctx.fillRect(24, 34, 208, 46);
      ctx.fillStyle = "#ffd700"; ctx.fillRect(24, 80, 208, 46);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
      ctx.strokeRect(24, 34, 208, 92);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 30px monospace";
      ctx.textAlign = "center";
      ctx.fillText(textMain, 128, 174);
      ctx.fillStyle = "#0057b7";
      ctx.font = "bold 20px monospace";
      ctx.fillText(textSub, 128, 208);
    } else {
      ctx.fillStyle = "#0057b7";
      ctx.font = "bold 40px monospace";
      ctx.textAlign = "left";
      ctx.fillText(textMain, 18, 52);
      ctx.fillStyle = "#d97706";
      ctx.font = "bold 24px monospace";
      ctx.fillText(textSub, 20, 90);
      ctx.fillStyle = "#0057b7"; ctx.fillRect(426, 24, 68, 20);
      ctx.fillStyle = "#ffd700"; ctx.fillRect(426, 44, 68, 20);
      ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2; ctx.strokeRect(426, 24, 68, 40);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.LinearFilter;
    return tex;
  };

  const makeCargoDeckTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 1024;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#323941";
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
    ctx.fillRect(110, 0, 86, 1024);
    ctx.fillRect(316, 0, 86, 1024);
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
    ctx.setLineDash([32, 24]);
    ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 1024); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#94a3b8";
    for (let y = 32; y < 1024; y += 64) {
      for (const tx of [64, 152, 256, 360, 448]) {
        ctx.beginPath(); ctx.arc(tx, y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = "rgba(250, 204, 21, 0.72)";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText("HEAVY CARGO BAY // MAX 250T", 256, 120);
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
    ctx.fillStyle = "#3f4852";
    for (let y = 12; y < 440; y += 22) {
      ctx.fillRect(24, y, 464, 7);
    }
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 448, 512, 64);
    ctx.fillStyle = "#14181e";
    for (let x = -64; x < 576; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 448); ctx.lineTo(x + 32, 448);
      ctx.lineTo(x + 64, 512); ctx.lineTo(x + 32, 512);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#facc15";
    ctx.fillRect(16, 0, 14, 448);
    ctx.fillRect(482, 0, 14, 448);
    return new THREE.CanvasTexture(cv);
  };

  const matBody      = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.26, metalness: 0.26 });
  const matBodyAlt   = new THREE.MeshStandardMaterial({ color: 0xd0dae6, roughness: 0.34, metalness: 0.34 });
  const matBelly     = new THREE.MeshStandardMaterial({ color: 0xa4b0be, roughness: 0.38, metalness: 0.38 });
  const matBlue      = new THREE.MeshStandardMaterial({ color: 0x0057b7, roughness: 0.28, metalness: 0.32 });
  const matYellow    = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.30, metalness: 0.28 });
  const matDark      = new THREE.MeshStandardMaterial({ color: 0x181d24, roughness: 0.54, metalness: 0.65 });
  const matChrome    = new THREE.MeshStandardMaterial({ color: 0xdce6f2, roughness: 0.16, metalness: 0.92 });
  const matTi        = new THREE.MeshStandardMaterial({ color: 0x56606c, roughness: 0.34, metalness: 0.82 });
  const matTire      = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
  const matDeck      = new THREE.MeshStandardMaterial({ map: makeCargoDeckTex(), roughness: 0.68, metalness: 0.42 });
  const matDeckSub   = new THREE.MeshStandardMaterial({ color: 0x282f37, roughness: 0.78, metalness: 0.38 });
  const matRamp      = new THREE.MeshStandardMaterial({ map: makeRampTex(), roughness: 0.72, metalness: 0.44 });
  const matRail      = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.40, metalness: 0.35 });
  const matHazard    = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.40 });
  const matFireRed   = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.30 });
  const matGlass     = new THREE.MeshStandardMaterial({
    color: 0x2b7cb3, emissive: 0x061d34, emissiveIntensity: 0.38,
    roughness: 0.06, metalness: 0.84, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matRedL      = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL      = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL      = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matAmbL      = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const matGlowWin   = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
  const matCargoIn   = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.72, metalness: 0.25, side: THREE.BackSide });
  const matCargoWall = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.65, metalness: 0.35 });
  const matIntakeIn  = new THREE.MeshLambertMaterial({ color: 0x10141a, side: THREE.BackSide });
  const matFusDecal  = new THREE.MeshStandardMaterial({
    map: makeLiveryTex("KK-225 HEAVY", "HEAVY AIRLIFT • KK-82060", false),
    transparent: true, alphaTest: 0.05, roughness: 0.35, metalness: 0.15,
    polygonOffset: true, polygonOffsetFactor: -2
  });
  const matTailDecal = new THREE.MeshStandardMaterial({
    map: makeLiveryTex("KK-82060", "AIRLIFT", true),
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

  // TRUE 1:1 IRL SCALE GEOMETRY (84.0m total length, 88.4m wingspan)
  const fY = 1.65;
  const fW = 3.70;
  const deckY = fY - 2.22; // Sits strictly inside the circular hull chord (ZERO side or bottom poke-through!)

  // ==========================================================================
  // 1. HOLLOW OPEN-FRONT 1:1 IRL WIDEBODY FUSELAGE (z = +26.5 front portal to -43.5 tailcone tip)
  // ==========================================================================
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 26.50, fY + 0.20, 3.60, 3.40, 3.40, 0.16],
    [ 20.00, fY + 0.22, fW,   3.55, 3.45, 0.16],
    [  6.00, fY + 0.22, fW,   3.55, 3.45, 0.16],
    [-16.85, fY + 0.20, fW,   3.50, 3.40, 0.15],
    [-25.50, fY + 0.65, 3.10, 3.15, 2.55, 0.06],
    [-34.50, fY + 1.45, 2.05, 2.25, 1.55, 0.02],
    [-41.00, fY + 2.25, 0.96, 1.24, 0.72, 0.00],
    [-43.50, fY + 2.60, 0.26, 0.38, 0.26, 0.00]
  ], 24, matBody, null, { openFront: true, openRear: false }));

  // ==========================================================================
  // 1B. ZERO-POKE MUSEUM-GRADE INTERNAL HANGAR (43.35m HOLLOW DRIVE-IN CARGO HOLD!)
  //     Every deck, rail, curb, rib, locker & fire bottle sits 100% inside the round hull!
  // ==========================================================================
  const cargoInnerShell = new THREE.Mesh(
    new THREE.CylinderGeometry(3.38, 3.38, 43.35, 24, 1, true),
    matCargoIn
  );
  cargoInnerShell.rotation.x = Math.PI * 0.5;
  cargoInnerShell.position.set(0, fY + 0.22, 4.82);
  exteriorGroup.add(cargoInnerShell);

  // Pressurized Rear Bulkhead + Bolted Oval Crew Access Hatch + Upper-Deck Ladder + Loadmaster Console
  const cargoRearBulk = new THREE.Mesh(new THREE.CircleGeometry(3.38, 24), new THREE.MeshStandardMaterial({ color: 0x2c343d, roughness: 0.66, metalness: 0.38 }));
  cargoRearBulk.position.set(0, fY + 0.22, -16.85);
  exteriorGroup.add(cargoRearBulk);

  for (const bx of [-1.85, -0.82, 0.82, 1.85]) {
    const vStiff = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.8, 0.14), matTi);
    vStiff.position.set(bx, fY + 0.20, -16.76);
    exteriorGroup.add(vStiff);
  }
  for (const by of [fY - 1.15, fY + 0.45, fY + 1.95]) {
    const hStiff = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 0.14), matTi);
    hStiff.position.set(0, by, -16.76);
    exteriorGroup.add(hStiff);
  }
  // Bolted Rear Pressure Access Hatch (center, flush above cargo floor)
  const hatchFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.05, 0.16), matHazard);
  hatchFrame.position.set(0, deckY + 1.05, -16.74);
  exteriorGroup.add(hatchFrame);
  const hatchDoor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.84, 0.18), matCargoWall);
  hatchDoor.position.set(0, deckY + 1.05, -16.72);
  exteriorGroup.add(hatchDoor);
  const hatchWheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 12), matChrome);
  hatchWheel.position.set(0.24, deckY + 1.05, -16.60);
  exteriorGroup.add(hatchWheel);
  const hatchPort = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), matGlass);
  hatchPort.rotation.x = Math.PI * 0.5;
  hatchPort.position.set(0, deckY + 1.52, -16.60);
  exteriorGroup.add(hatchPort);

  // Upper-Deck Crew Access Ladder (left side of rear bulkhead, inside circular radius)
  for (const lx of [1.45, 1.92]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 4.6, 6), matHazard);
    rail.position.set(lx, deckY + 2.35, -16.56);
    exteriorGroup.add(rail);
  }
  for (let ly = deckY + 0.30; ly <= deckY + 4.45; ly += 0.36) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.47, 6), matChrome);
    rung.rotation.z = Math.PI * 0.5;
    rung.position.set(1.685, ly, -16.56);
    exteriorGroup.add(rung);
  }

  // Loadmaster Cargo Control Console (right side of rear bulkhead, strictly inside circle!)
  const lmBox = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.38, 0.38), matDark);
  lmBox.position.set(-1.58, deckY + 0.72, -16.58);
  exteriorGroup.add(lmBox);
  const lmScr = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.48), new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }));
  lmScr.position.set(-1.58, deckY + 0.98, -16.38);
  exteriorGroup.add(lmScr);
  for (let bi = 0; bi < 4; bi++) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.04), bi === 0 ? matGrnL : (bi === 3 ? matRedL : matAmbL));
    btn.position.set(-1.85 + bi * 0.18, deckY + 0.56, -16.38);
    exteriorGroup.add(btn);
  }

  // Dual 30-Ton Overhead Traveling Gantry Crane Rails + Parked Bridge Hoist & Hook
  for (const gx of [-1.68, 1.68]) {
    const craneRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 42.6), matHazard);
    craneRail.position.set(gx, fY + 2.86, 4.82);
    exteriorGroup.add(craneRail);
  }
  const craneBridge = new THREE.Group();
  craneBridge.position.set(0, fY + 2.64, -10.5);
  const bridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.26, 0.44), matHazard);
  craneBridge.add(bridgeBeam);
  const hoistTrolley = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.40, 0.68), matDark);
  hoistTrolley.position.set(0, -0.22, 0);
  craneBridge.add(hoistTrolley);
  const cableDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 10), matChrome);
  cableDrum.rotation.z = Math.PI * 0.5;
  cableDrum.position.set(0, -0.44, 0);
  craneBridge.add(cableDrum);
  const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.34, 0.22), matHazard);
  hookBlock.position.set(0, -0.76, 0);
  craneBridge.add(hookBlock);
  const craneHook = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.038, 6, 12, Math.PI * 1.45), matTi);
  craneHook.position.set(0, -1.02, 0);
  craneHook.rotation.z = Math.PI * 0.75;
  craneBridge.add(craneHook);
  exteriorGroup.add(craneBridge);

  // Structural Interior Ribs, Wall Stringers, LED Fixtures & Side Equipment (ALL contour-fitted to r=3.38!)
  const matBayLed = new THREE.MeshBasicMaterial({ color: 0xfff0c2 });
  const matFloorLed = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (const sx of [-1, 1]) {
    // Wall stringers placed exactly along the curved inner wall contour (sqrt(3.30^2 - dy^2))
    for (const [sy, wx] of [[fY - 1.15, 2.94], [fY + 0.25, 3.28], [fY + 1.65, 2.96]]) {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 42.6), matTi);
      str.position.set(sx * wx, sy, 4.82);
      exteriorGroup.add(str);
    }
    // Protective angled wheel curb & blue floor guide LED strictly inside the floor chord (x = ±2.22..2.26)
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 42.8), matCargoWall);
    curb.position.set(sx * 2.24, deckY + 0.12, 4.82);
    exteriorGroup.add(curb);
    const guideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 42.4), matFloorLed);
    guideStrip.position.set(sx * 2.14, deckY + 0.04, 4.82);
    exteriorGroup.add(guideStrip);
  }

  for (let rz = 24.0; rz >= -15.0; rz -= 3.9) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(3.30, 0.095, 6, 22, Math.PI * 1.38), matTi);
    rib.rotation.z = -Math.PI * 0.19;
    rib.position.set(0, fY + 0.22, rz);
    exteriorGroup.add(rib);

    const ledHousing = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.54), matDark);
    ledHousing.position.set(0, fY + 3.26, rz);
    exteriorGroup.add(ledHousing);
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.06, 0.40), matBayLed);
    led.position.set(0, fY + 3.19, rz);
    exteriorGroup.add(led);

    for (const sx of [-1, 1]) {
      const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.14), matAmbL);
      sconce.position.set(sx * 3.12, fY + 1.05, rz);
      exteriorGroup.add(sconce);
    }
  }

  // Hangar Wall Fire Extinguishers & Equipment Lockers (strictly inside circular inner shell!)
  for (const ez of [18.0, 4.0, -10.0]) {
    for (const sx of [-1, 1]) {
      const ext = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.58, 10), matFireRed);
      ext.position.set(sx * 2.66, fY - 1.45, ez);
      exteriorGroup.add(ext);
      const locker = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 1.32), matCargoWall);
      locker.position.set(sx * 3.04, fY - 0.58, ez - 1.8);
      exteriorGroup.add(locker);
    }
  }

  // ==========================================================================
  // 1C. RAISED UPPER FLIGHT DECK HUMP (Sits cleanly ABOVE closed nose visor & fuselage crown — ZERO clipping!)
  // ==========================================================================
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 31.80, fY + 3.38, 1.15, 0.48, 0.42, 0.18],
    [ 29.80, fY + 3.68, 1.90, 1.02, 0.58, 0.18],
    [ 25.50, fY + 3.82, 2.22, 1.34, 0.68, 0.16],
    [ 14.00, fY + 3.85, 2.25, 1.34, 0.68, 0.15],
    [  3.50, fY + 3.68, 1.98, 1.12, 0.60, 0.12],
    [ -6.50, fY + 3.18, 1.12, 0.62, 0.44, 0.08]
  ], 20, matBody, { zF: 31.30, zR: 26.20, yFloor: fY + 3.56, halfW: 1.92 }));

  exteriorGroup.add(pm._makeSculptedCanopy(31.45, 26.25, fY + 3.92, 1.78, 1.24, matGlass, matBody, 3));
  for (const mx of [-1.02, -0.34, 0.34, 1.02]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.040, 1.22, 6), matDark);
    post.position.set(mx, fY + 4.44, 30.52 - Math.abs(mx) * 0.28);
    post.rotation.x = -0.60;
    exteriorGroup.add(post);
  }
  for (const sx of [-1, 1]) {
    for (let wi = 0; wi < 6; wi++) {
      const porthole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), matGlowWin);
      porthole.rotation.z = Math.PI * 0.5;
      porthole.position.set(sx * 2.18, fY + 4.22, 24.4 - wi * 1.95);
      exteriorGroup.add(porthole);
    }
    const fusDec = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 2.6), matFusDecal);
    fusDec.position.set(sx * (fW + 0.05), fY + 1.65, 19.2);
    fusDec.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    exteriorGroup.add(fusDec);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.85, 0.92), matTi);
    doorFrame.position.set(sx * (fW + 0.01), fY - 1.10, 22.8);
    exteriorGroup.add(doorFrame);
  }
  for (const az of [22.0, 13.5, -14.0]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.52), matBodyAlt);
    blade.position.set(0, fY + (az > 0 ? 5.42 : 3.92), az);
    blade.rotation.x = -0.25;
    exteriorGroup.add(blade);
  }
  const satcom = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 8), matBodyAlt);
  satcom.scale.set(0.85, 0.42, 2.1);
  satcom.position.set(0, fY + 5.22, 17.5);
  exteriorGroup.add(satcom);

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
    const apuPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 1.15, 10), matTi);
    apuPipe.rotation.x = Math.PI * 0.5;
    apuPipe.position.set(sx * 3.85, fY - 2.35, -19.8);
    apuPipe.userData.thermalHot = true;
    exteriorGroup.add(apuPipe);
  }
  for (const bz of [9.5, -4.5]) {
    for (const bx of [-1.45, 1.45]) {
      const byOff = bz > 0 ? 0.55 : 0.15;
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 2.35), matTi);
      mount.position.set(bx, fY + 4.18 + byOff, bz); exteriorGroup.add(mount);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.52, 10), matChrome);
      pin.position.set(bx, fY + 4.76 + byOff, bz); exteriorGroup.add(pin);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 12), matHazard);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.set(bx, fY + 4.68 + byOff, bz); exteriorGroup.add(collar);
    }
  }

  // ==========================================================================
  // 2. WORKING UPWARD-HINGED OPEN-REAR SCULPTED NOSE VISOR + ZERO-POKE DECK & DEPLOYING RAMP
  // ==========================================================================
  const noseVisorPivot = new THREE.Group();
  noseVisorPivot.position.set(0, fY + 3.12, 26.35);
  const visorHull = pm._makeLoftedFuselage([
    [ 14.00, -3.45, 0.22, 0.24, 0.24, 0.0],
    [ 11.80, -3.35, 1.88, 1.62, 1.58, 0.0],
    [  7.60, -3.15, 3.05, 2.75, 2.72, 0.0],
    [  2.40, -2.95, 3.56, 3.22, 3.30, 0.14],
    [  0.00, -2.90, 3.62, 3.32, 3.38, 0.16]
  ], 22, matBody, null, { openFront: false, openRear: true });
  noseVisorPivot.add(visorHull);
  const visorInner = pm._makeLoftedFuselage([
    [ 11.40, -3.35, 1.72, 1.48, 1.44, 0.0],
    [  7.60, -3.15, 2.90, 2.60, 2.58, 0.0],
    [  2.40, -2.95, 3.42, 3.08, 3.12, 0.12],
    [  0.00, -2.90, 3.48, 3.18, 3.20, 0.14]
  ], 20, matCargoIn, null, { openFront: false, openRear: true });
  noseVisorPivot.add(visorInner);
  const visorSeamFlange = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.11, 8, 24), matTi);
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
    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.95, 6), matChrome);
    pitot.rotation.x = Math.PI * 0.5;
    pitot.position.set(sx * 2.42, -3.55, 10.6);
    noseVisorPivot.add(pitot);
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.8, 8), matChrome);
    ram.rotation.x = 0.62;
    ram.position.set(sx * 2.82, -1.65, 1.35);
    noseVisorPivot.add(ram);
  }
  exteriorGroup.add(noseVisorPivot);

  // ZERO-POKE Flush Cargo Deck (Flat top plane fitted to exact inner circular chord + narrower subfloor beam!)
  const cargoDeckTop = new THREE.Mesh(new THREE.PlaneGeometry(4.60, 43.35), matDeck);
  cargoDeckTop.rotation.x = -Math.PI * 0.5;
  cargoDeckTop.position.set(0, deckY, 4.82);
  exteriorGroup.add(cargoDeckTop);
  const cargoDeckSub = new THREE.Mesh(new THREE.BoxGeometry(4.30, 0.12, 43.25), matDeckSub);
  cargoDeckSub.position.set(0, deckY - 0.065, 4.82);
  exteriorGroup.add(cargoDeckSub);
  for (const rx of [-2.16, 2.16]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 42.8), matRail);
    rail.position.set(rx, deckY + 0.04, 4.82); exteriorGroup.add(rail);
  }

  // Contained Deploying Nose Cargo Ramp (fits cleanly inside the closed nose visor with ZERO poke-through!)
  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, deckY - 0.04, 26.35);
  const rampPlate = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.16, 10.0), matRamp);
  rampPlate.position.set(0, 0, 5.0); cargoRampPivot.add(rampPlate);
  const rampToe = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.10, 0.85), matHazard);
  rampToe.position.set(0, -0.04, 10.25);
  rampToe.rotation.x = 0.14;
  cargoRampPivot.add(rampToe);
  for (const rx of [-2.06, 2.06]) {
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 9.9), matRail);
    rRail.position.set(rx, 0.16, 5.0); cargoRampPivot.add(rRail);
    const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), matChrome);
    rArm.rotation.x = Math.PI * 0.36;
    rArm.position.set(rx, 0.85, 2.0);
    cargoRampPivot.add(rArm);
  }
  exteriorGroup.add(cargoRampPivot);

  // ==========================================================================
  // 3. 1:1 IRL 88.4m WINGSPAN (±44.2m HALF-SPAN) 4-SECTION MODULAR WINGS + 6x D-18T TURBOFANS
  // ==========================================================================
  const engineWorldPositions = [];
  const addD18TPod = (x, y, z, engineKey) => {
    const nGrp = new THREE.Group();
    nGrp.position.set(x, y, z);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.92, 4.95), matBodyAlt);
    pylon.position.set(0, 1.38, -0.65); nGrp.add(pylon);
    const pylonFair = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.65, 2.4), matTi);
    pylonFair.position.set(0, 2.15, -1.65); nGrp.add(pylonFair);
    const nac = pm._makeLoftedFuselage([
      [ 3.18, 0, 1.18, 1.18, 1.18, 0.0],
      [ 1.75, 0, 1.44, 1.44, 1.44, 0.0],
      [-1.10, 0, 1.40, 1.40, 1.40, 0.0],
      [-3.30, 0, 1.02, 1.02, 1.02, 0.0]
    ], 20, matBodyAlt, null, { openFront: true, openRear: true });
    nac.userData.thermalHot = true; nGrp.add(nac);
    const revRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, 6, 20), matDark);
    revRing.position.z = 0.25; nGrp.add(revRing);
    const throat = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, 2.10, 18, 1, true), matIntakeIn);
    throat.rotation.x = Math.PI * 0.5; throat.position.z = 2.10; nGrp.add(throat);
    const backing = new THREE.Mesh(new THREE.CircleGeometry(1.12, 16), matDark);
    backing.position.z = 1.50; nGrp.add(backing);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.135, 8, 22), matChrome);
    lip.position.z = 3.15; nGrp.add(lip);
    const fanGrp = KK._buildAn225Turbofan(engineKey);
    nGrp.add(fanGrp);
    props.push(fanGrp);
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.66, 1.55, 16), matTi);
    exh.rotation.x = Math.PI * 0.5; exh.position.z = -3.82; exh.userData.thermalHot = true; nGrp.add(exh);
    const plug = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.45, 12), matDark);
    plug.rotation.x = -Math.PI * 0.5; plug.position.z = -4.65; plug.userData.thermalHot = true; nGrp.add(plug);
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

    const wOutGrp = new THREE.Group();
    const wOutPivot = new THREE.Group();
    wOutPivot.position.set(0, wOriginY, wOriginZ);
    wOutPivot.rotation.z = -s * wAnhed;
    const wingOut = pm._makeExtrudedWing(8.20, 3.40, 24.7, 8.75, 0.68, matBody);
    wingOut.scale.x = s;
    wingOut.position.set(s * 19.5, 0.12, -6.90);
    wOutPivot.add(wingOut);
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
  // 4. ICONIC TWIN-BOOM H-TAIL + FLUSH Elevators & Rudders!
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
  // ==========================================================================
  const addMriyaGear = (x, yTop, z, h, wR, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, h * 0.56, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h * 0.62, 6), matDark);
    brace.position.set(0, -h * 0.30, -0.48); brace.rotation.x = 0.44; g.add(brace);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.09, h * 0.52, 1.25), matBelly);
    door.position.set(x >= 0 ? 0.55 : -0.55, -h * 0.24, 0); g.add(door);

    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, h * 0.50, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const torque = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.34), matTi);
    torque.position.set(0, -h * 0.68, -0.24); lowerGrp.add(torque);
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
  lBeacon.position.set(0, fY + 5.25, 14.0); navLightsGroup.add(lBeacon);
  const lNose = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), matWhtL);
  lNose.position.set(0, fY - 2.75, 26.8); navLightsGroup.add(lNose);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };
  wingOutMeshesL.push(lRed);
  wingOutMeshesR.push(lGrn);

  // ==========================================================================
  // 7. F-15E-GRADE INTERNAL X-RAY [X] CUTAWAY
  // ==========================================================================
  const mXFrame   = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXIntake  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.24, transparent: true, opacity: 0.32, roughness: 0.25, depthWrite: false });
  const mXFuelOut = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.22, transparent: true, opacity: 0.18, roughness: 0.20, depthWrite: false });
  const mXSensor  = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.24 });
  const mXAvion   = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.48, metalness: 0.55, roughness: 0.35 });
  const mXFuel    = pm._makeXrayMat(moduleXrayMats, "fuelTank",     0x38bdf8, 0x0c4a6e, 0.86, false);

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

  // Twin Cargo Sub-Floor Keel Beams (placed safely inside hull!) + Dorsal Spine + 12 Tapered Bulkheads
  for (const kx of [-1.45, 1.45]) {
    const keelX = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 62.0), mXFrame);
    keelX.position.set(kx, deckY - 0.32, -2.5); internalGroup.add(keelX);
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

  // Center Wing-Box Fuel Tank + Bottom-Anchored Draining Wing Fuel Bladders (fuelVisuals!)
  const cFuelW = 6.2, cFuelH = 0.78, cFuelL = 7.6;
  const cFuelY = wOriginY + 0.04, cFuelZ = wOriginZ - 0.85;
  const centerFuelShell = new THREE.Mesh(new THREE.BoxGeometry(cFuelW, cFuelH, cFuelL), mXFuelOut);
  centerFuelShell.position.set(0, cFuelY, cFuelZ); internalGroup.add(centerFuelShell);
  const centerFuelFill = new THREE.Mesh(new THREE.BoxGeometry(cFuelW * 0.94, cFuelH * 0.90, cFuelL * 0.94), mXFuel);
  centerFuelFill.position.set(0, cFuelY, cFuelZ); internalGroup.add(centerFuelFill);
  fuelVisuals.push({ mesh: centerFuelFill, baseY: cFuelY, fullH: cFuelH * 0.90 });

  for (const [s, mWIn, mWOut, arrIn, arrOut] of [
    [ 1, mXWingL, mXWingLOut, wingMeshesL, wingOutMeshesL],
    [-1, mXWingR, mXWingROut, wingMeshesR, wingOutMeshesR]
  ]) {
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

  // 6x MULTI-STAGE CUTAWAY D-18T TURBOFANS AT EXACT 0.00m WORLD COORDINATES!
  for (const ep of engineWorldPositions) {
    const eGrp = new THREE.Group();
    eGrp.position.set(ep.x, ep.y, ep.z);
    const mC = engCompMats[ep.key];
    const mH = engHotMats[ep.key];
    const mE = engExhMats[ep.key];

    const duct = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.06, 1.85, 16, 1, true), mXIntake);
    duct.rotation.x = Math.PI * 0.5; duct.position.z = 2.25; eGrp.add(duct);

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

    const compCore = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.78, 2.35, 14), mC);
    compCore.rotation.x = Math.PI * 0.5; compCore.position.z = 0.85; eGrp.add(compCore);
    for (let ri = 0; ri < 3; ri++) {
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(1.00 - ri * 0.06, 0.055, 6, 16), mXFrame);
      cRing.position.z = 1.65 - ri * 0.78;
      eGrp.add(cRing);
    }

    const comb = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.82, 1.75, 14), mH);
    comb.rotation.x = Math.PI * 0.5; comb.position.z = -1.15; eGrp.add(comb);
    xrayHotCores.push({ mesh: comb, modKey: ep.key });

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

  const radarDish = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.42, 0.55, 18), mXSensor);
  radarDish.rotation.x = Math.PI * 0.5;
  radarDish.position.set(0, -3.37, 11.45);
  noseVisorPivot.add(radarDish);
  const radarFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.72, 8), mXFrame);
  radarFeed.rotation.x = Math.PI * 0.5;
  radarFeed.position.set(0, -3.37, 11.90);
  noseVisorPivot.add(radarFeed);
  const avionRack = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.15, 2.85), mXAvion);
  avionRack.position.set(0, fY + 1.85, 26.8);
  internalGroup.add(avionRack);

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

  for (const sx of [-1, 1]) {
    const apuX = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 3.2, 10), mXAvion);
    apuX.rotation.x = Math.PI * 0.5;
    apuX.position.set(sx * 3.85, fY - 2.38, -17.6);
    internalGroup.add(apuX);
  }

  const crewCoords = [
    [ 0.76, fY + 4.22, 28.10], [-0.76, fY + 4.22, 28.10],
    [ 1.15, fY + 4.22, 26.55], [-1.15, fY + 4.22, 26.55],
    [ 0.95, fY + 4.22, 25.10], [-0.95, fY + 4.22, 25.10]
  ];
  for (const [px, py, pz] of crewCoords) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.42), mXPilot);
    xp.position.set(px, py, pz); internalGroup.add(xp);
  }

  // ==========================================================================
  // 8. UPGRADED 6-ENGINE TURQUOISE-SLATE UPPER FLIGHT DECK!
  // ==========================================================================
  const ckGrp = new THREE.Group();
  const cY = fY + 4.02, cZ = 28.10;
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x2c6876 });
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x1c232a });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x1d3557 });
  const ckFloor = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.10, 3.65), matSeat);
  ckFloor.position.set(0, cY - 0.40, cZ + 0.20); ckGrp.add(ckFloor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.64, 0.60), matTurq);
  dash.position.set(0, cY + 0.14, cZ + 1.38); ckGrp.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.08, 0.72), matDark);
  glare.position.set(0, cY + 0.49, cZ + 1.34); ckGrp.add(glare);

  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 1.38), matTurq);
  pedestal.position.set(0, cY - 0.22, cZ + 0.68); ckGrp.add(pedestal);
  for (const sx of [-0.36, 0.36]) {
    const trimWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12), matDark);
    trimWheel.rotation.z = Math.PI * 0.5;
    trimWheel.position.set(sx, cY - 0.16, cZ + 0.48);
    ckGrp.add(trimWheel);
  }

  const ovhPanel = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 1.05), matTurq);
  ovhPanel.position.set(0, cY + 0.96, cZ + 0.55);
  ovhPanel.rotation.x = 0.24;
  ckGrp.add(ovhPanel);
  for (let oi = -2; oi <= 2; oi++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.06), oi === 0 ? matAmbL : matGrnL);
    led.position.set(oi * 0.22, cY + 0.91, cZ + 0.65);
    ckGrp.add(led);
  }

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

  const dashCv = document.createElement("canvas");
  dashCv.width = 640; dashCv.height = 208;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(3.00, 0.54), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.16, cZ + 1.075); dashScr.rotation.y = Math.PI;
  ckGrp.add(dashScr);

  if (!KK._drawAn225AnalogDash) {
    KK._drawAn225AnalogDash = (ctx, p) => {
      ctx.fillStyle = "#1d4f5c"; ctx.fillRect(0, 0, 640, 208);
      const drawGauge = (cx, cy, r, frac, col, ticks, redStart) => {
        ctx.fillStyle = "#091015"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#8aa8b6"; ctx.lineWidth = 2.0; ctx.stroke();
        const a0 = -Math.PI * 1.25, span = Math.PI * 1.5;
        for (let i = 0; i <= ticks; i++) {
          const t = i / ticks, a = a0 + t * span;
          const rIn = (i % 2 === 0) ? r - 7 : r - 4;
          ctx.strokeStyle = (redStart && t >= redStart) ? "#ef4444" : "#cbd5e1";
          ctx.lineWidth = (i % 2 === 0) ? 1.5 : 1.0;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
          ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
          ctx.stroke();
        }
        const na = a0 + Math.max(0, Math.min(1, frac)) * span;
        ctx.strokeStyle = col; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(na) * (r - 6), cy + Math.sin(na) * (r - 6)); ctx.stroke();
        ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
      };
      // 1. IAS Dial (top-left)
      drawGauge(52, 56, 40, (p.speedKmh || 0) / 900, "#38bdf8", 12, 0.88);
      ctx.fillStyle = "#94a3b8"; ctx.font = "bold 8px monospace"; ctx.textAlign = "center"; ctx.fillText("IAS", 52, 42);
      // 2. Artificial Horizon / ADI (top-center-left)
      ctx.save(); ctx.beginPath(); ctx.arc(146, 56, 44, 0, Math.PI * 2); ctx.clip();
      ctx.translate(146, 56); ctx.rotate(-(p.roll || 0));
      const py = Math.max(-34, Math.min(34, -(p.pitch || 0) * 58));
      ctx.fillStyle = "#1d70a2"; ctx.fillRect(-52, -52 + py, 104, 52);
      ctx.fillStyle = "#6e4726"; ctx.fillRect(-52, py, 104, 52);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.4;
      for (const dp of [-16, -8, 8, 16]) {
        ctx.beginPath(); ctx.moveTo(-12, py + dp); ctx.lineTo(12, py + dp); ctx.stroke();
      }
      ctx.strokeStyle = "#ffd700"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-48, py); ctx.lineTo(48, py); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "#9fb8c2"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(146, 56, 44, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffd700"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(132, 56); ctx.lineTo(142, 56); ctx.moveTo(150, 56); ctx.lineTo(160, 56); ctx.stroke();
      // 3. Dual-Needle Altimeter (top-center-right)
      const altM = Math.max(0, p.gy || p.agl || 0);
      const ceilM = p.serviceCeilingM || 13500;
      const altCrit = altM > ceilM * 0.88;
      drawGauge(240, 56, 40, (altM % 1000) / 1000, altCrit ? "#ef4444" : "#facc15", 10, 0);
      const a10k = -Math.PI * 0.5 + ((altM / 10000) % 1) * Math.PI * 2;
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(240, 56); ctx.lineTo(240 + Math.cos(a10k) * 20, 56 + Math.sin(a10k) * 20); ctx.stroke();
      ctx.fillStyle = altCrit ? "#ef4444" : "#94a3b8"; ctx.font = "bold 8px monospace"; ctx.fillText("ALT", 240, 42);
      // 4. VSI Dial (bottom-left)
      const vsiFrac = 0.5 + Math.max(-0.5, Math.min(0.5, (p.vy || 0) / 60));
      drawGauge(52, 152, 38, vsiFrac, "#2de08b", 10, 0);
      ctx.fillStyle = "#94a3b8"; ctx.font = "bold 8px monospace"; ctx.fillText("VSI", 52, 140);
      // 5. HSI / Rotating Compass Rose (bottom-center-left)
      let hdgRad = p.yaw || 0;
      if (p.quat) {
        const q = p.quat;
        hdgRad = Math.atan2(2 * (q.x * q.z + q.w * q.y), -(1 - 2 * (q.x * q.x + q.y * q.y)));
      }
      ctx.save(); ctx.translate(146, 152);
      ctx.fillStyle = "#091015"; ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8aa8b6"; ctx.lineWidth = 2.0; ctx.stroke();
      ctx.rotate(-hdgRad);
      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText("N", 0, -26); ctx.fillText("S", 0, 33); ctx.fillText("E", 29, 3); ctx.fillText("W", -29, 3);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 32, Math.sin(a) * 32); ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.moveTo(146, 110); ctx.lineTo(141, 118); ctx.lineTo(151, 118); ctx.closePath(); ctx.fill();
      // 6. Fuel Quantity Dial (bottom-center-right)
      const fuelPct = p.fuelCapacity ? Math.max(0, Math.min(1, (p.fuel || 0) / p.fuelCapacity)) : 1.0;
      drawGauge(240, 152, 38, fuelPct, fuelPct < 0.2 ? "#ef4444" : "#38bdf8", 8, 0);
      ctx.fillStyle = "#94a3b8"; ctx.font = "bold 8px monospace"; ctx.fillText("FUEL", 240, 140);
      // 7. 6 Individual Circular Engine N1% Dials (3x2 grid)
      for (let e = 0; e < 6; e++) {
        const col = e % 3, row = Math.floor(e / 3);
        const ecx = 326 + col * 62, ecy = 58 + row * 88;
        const eMod = p.modules && p.modules[`engine${e + 1}`];
        const eHp = eMod ? (eMod.hp / 100) : 1.0;
        const n1 = eHp <= 0 ? 0 : (0.24 + (p.throttle || 0) * 0.76) * (0.35 + 0.65 * eHp);
        const eCol = eHp <= 0 ? "#ef4444" : (eHp < 0.5 ? "#facc15" : "#2de08b");
        drawGauge(ecx, ecy, 27, n1, eCol, 8, 0.88);
        ctx.fillStyle = eHp <= 0 ? "#ef4444" : "#cbd5e1"; ctx.font = "bold 8px monospace"; ctx.textAlign = "center";
        ctx.fillText(`E${e + 1}`, ecx, ecy + 16);
      }
      // 8. Annunciator LED Strip + Airframe Silhouette
      const led = (x, y, on, col, tag) => {
        ctx.fillStyle = on ? col : "#182329";
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#475569"; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 7.5px monospace"; ctx.textAlign = "left";
        ctx.fillText(tag, x + 11, y + 3);
      };
      led(502, 32, !!p.gearDown, "#22c55e", "GEAR");
      led(502, 58, !!p.rampOpen, "#facc15", "VISOR");
      led(502, 84, !!p.loadedLocalVehicle, "#38bdf8", "LOCK");
      led(502, 110, !!p.ceilingFlameout || altCrit, "#ef4444", "CEIL");
      const hpCol = (k) => { const m = p.modules && p.modules[k]; const h = m ? m.hp : 100; return h <= 0 ? "#ef4444" : (h < 50 ? "#facc15" : "#22c55e"); };
      ctx.fillStyle = hpCol("fuelTank"); ctx.fillRect(584, 34, 10, 126);
      ctx.fillStyle = hpCol("wingL"); ctx.fillRect(558, 76, 26, 14);
      ctx.fillStyle = hpCol("wingR"); ctx.fillRect(594, 76, 26, 14);
      ctx.fillStyle = hpCol("tail"); ctx.fillRect(566, 148, 46, 8);
    };
  }
  let _lastAnDashMs = 0;
  const drawAn225Dash = (p) => {
    const now = performance.now();
    if (_lastAnDashMs && now - _lastAnDashMs < 100) return;
    _lastAnDashMs = now;
    KK._drawAn225AnalogDash(dashCtx, p);
    dashTex.needsUpdate = true;
  };
  drawAn225Dash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, gearDown: true, rampOpen: false, onGround: true, fuel: 1, fuelCapacity: 1 });

  root.add(ckGrp);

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
    fuseDmg:   buildMriyaDecal(  0.0, fY + 5.22,  5.0, 4.4, 6.2),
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
  if (KK.mergeStaticGroup && exteriorGroup) {
    const _skip = new Set();
    const _addAll = (a) => { if (a) for (const x of a) if (x) _skip.add(x); };
    _addAll(props); _addAll(afterburners); _addAll(ailerons); _addAll(elevators); _addAll(rudders); _addAll(airbrakes);
    _addAll(wingMeshesL); _addAll(wingMeshesR); _addAll(wingOutMeshesL); _addAll(wingOutMeshesR); _addAll(tailMeshes);
    if (gearGroup) _skip.add(gearGroup);
    if (navLightsGroup) _skip.add(navLightsGroup);
    if (cargoRampPivot) _skip.add(cargoRampPivot);
    if (noseVisorPivot) _skip.add(noseVisorPivot);
    KK.mergeStaticGroup(exteriorGroup, _skip, { castShadow: true, receiveShadow: true });
    if (gearGroup) KK.mergeStaticGroup(gearGroup, null, { castShadow: false, receiveShadow: true });
    root.userData._exteriorMerged = true;
  }
  return root;
};


// ============================================================================
// js/vehicles/planes/an225.js — HEAVY AIRLIFTER K-225 "MRIYA" — MUSEUM-GRADE EDITION v2
// TRUE 1:1 IRL SCALE (84.0m Length | 88.4m Wingspan | 18.1m Tail Height):
//  • Zero-Poke Contained Hollow Drive-In Internal Hangar:
//    - Flush titanium treadplate deck sized to exact inner cylinder chord (ZERO side/bottom poke!)
//    - Dual 30-ton overhead traveling gantry crane rails + bridge hoist & hook
//    - Structural ribs, wall stringers, side lockers, fire bottles & blue floor guide LEDs
//    - Pressurized rear bulkhead with crew access hatch, upper-deck ladder & loadmaster console
//  • Upward-hinged open-rear Sculpted Nose Visor (interior ribs & twin hydraulic rams)
//    + Contained Deploying Nose Cargo Ramp with hazard chevrons & hydraulic struts
//  • Seamless upper flight deck hump with full cockpitCut (zero clipping!) + clean fictional livery
//  • Upgraded 6-Engine Turquoise Flight Deck: Dual Yokes, Rudder Pedals, Overhead Switch Panel,
//    Center Pedestal, 3D Tilting Horizon Bar, Master Caution LEDs & Live Module Damage Blueprint
//  • 4-Section Modular Split Wings (Inboard + Outboard per side) anchored at x=0
//  • 6x Open-Intake D-18T Turbofans with spinning 14-blade fans, acoustic liners & exhaust plugs
//  • Iconic Twin-Boom H-Tail with mathematically flush swept elevators, rudders & clean tail livery
//  • 14-wheel twin-row main gear bogies + twin nose struts with torque links, drag braces & bay doors
//  • F-15E-Grade Internal X-Ray [X] Cutaway (6x multi-stage cutaway turbofans, draining fuel cells,
//    structural skeleton, nose radar, visor hydraulics, sponson APUs & 6-crew flight deck)
//  • Full Exterior Battle Damage Visuals (scorch decals & jagged torn wing stubs)
// ============================================================================
window.KK = window.KK || {};
KK.PLANE_BUILDERS = KK.PLANE_BUILDERS || {};

KK.PLANE_BUILDERS.an225_mil = function buildAn225MilMesh(pm, sp) {
  const root = new THREE.Group();
  const exteriorGroup = new THREE.Group();
  const internalGroup = new THREE.Group();
  internalGroup.visible = false;
  root.add(exteriorGroup);
  root.add(internalGroup);

  // --- PROCEDURAL TEXTURES (Clean Copyright-Safe Livery, Hangar Treadplate Deck & Ramp) ---
  const drawStarShape = (ctx, cx, cy, outerR, innerR, fillCol, strokeCol) => {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 === 0) ? outerR : innerR;
      const ang = -Math.PI * 0.5 + (i * Math.PI) / 5;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();
    if (strokeCol) {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  };

  const makeLiveryTex = (textMain, textSub, isTail = false) => {
    const cv = document.createElement("canvas");
    cv.width = isTail ? 256 : 512;
    cv.height = isTail ? 256 : 128;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (isTail) {
      ctx.fillStyle = "rgba(22, 26, 23, 0.75)";
      ctx.fillRect(18, 22, 220, 212);
      ctx.strokeStyle = "#991b1b";
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 22, 220, 212);
      drawStarShape(ctx, 128, 86, 48, 19, "#b91c1c", "#eab308");
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 28px monospace";
      ctx.textAlign = "center";
      ctx.fillText(textMain, 128, 174);
      ctx.fillStyle = "#ef4444";
      ctx.font = "bold 19px monospace";
      ctx.fillText(textSub, 128, 208);
    } else {
      ctx.fillStyle = "#dc2626";
      ctx.font = "bold 38px monospace";
      ctx.textAlign = "left";
      ctx.fillText(textMain, 18, 52);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 22px monospace";
      ctx.fillText(textSub, 20, 88);
      drawStarShape(ctx, 456, 48, 30, 12, "#b91c1c", "#d97706");
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.LinearFilter;
    return tex;
  };

  const makeCargoDeckTex = () => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 1024;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#323941";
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
    ctx.fillRect(110, 0, 86, 1024);
    ctx.fillRect(316, 0, 86, 1024);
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
    ctx.setLineDash([32, 24]);
    ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 1024); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#94a3b8";
    for (let y = 32; y < 1024; y += 64) {
      for (const tx of [64, 152, 256, 360, 448]) {
        ctx.beginPath(); ctx.arc(tx, y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = "rgba(250, 204, 21, 0.72)";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText("HEAVY CARGO BAY // MAX 250T", 256, 120);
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
    ctx.fillStyle = "#3f4852";
    for (let y = 12; y < 440; y += 22) {
      ctx.fillRect(24, y, 464, 7);
    }
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 448, 512, 64);
    ctx.fillStyle = "#14181e";
    for (let x = -64; x < 576; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 448); ctx.lineTo(x + 32, 448);
      ctx.lineTo(x + 64, 512); ctx.lineTo(x + 32, 512);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#facc15";
    ctx.fillRect(16, 0, 14, 448);
    ctx.fillRect(482, 0, 14, 448);
    return new THREE.CanvasTexture(cv);
  };

  const matBody      = new THREE.MeshStandardMaterial({ color: 0x394238, roughness: 0.56, metalness: 0.34 });
  const matBodyAlt   = new THREE.MeshStandardMaterial({ color: 0x2c332d, roughness: 0.62, metalness: 0.42 });
  const matBelly     = new THREE.MeshStandardMaterial({ color: 0x232826, roughness: 0.68, metalness: 0.46 });
  const matBlue      = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.46, metalness: 0.36 });
  const matYellow    = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.44, metalness: 0.42 });
  const matApplique  = new THREE.MeshStandardMaterial({ color: 0x4b5349, roughness: 0.52, metalness: 0.64 });
  const matDark      = new THREE.MeshStandardMaterial({ color: 0x181d24, roughness: 0.54, metalness: 0.65 });
  const matChrome    = new THREE.MeshStandardMaterial({ color: 0xdce6f2, roughness: 0.16, metalness: 0.92 });
  const matTi        = new THREE.MeshStandardMaterial({ color: 0x56606c, roughness: 0.34, metalness: 0.82 });
  const matTire      = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
  const matDeck      = new THREE.MeshStandardMaterial({ map: makeCargoDeckTex(), roughness: 0.68, metalness: 0.42 });
  const matDeckSub   = new THREE.MeshStandardMaterial({ color: 0x282f37, roughness: 0.78, metalness: 0.38 });
  const matRamp      = new THREE.MeshStandardMaterial({ map: makeRampTex(), roughness: 0.72, metalness: 0.44 });
  const matRail      = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.40, metalness: 0.35 });
  const matHazard    = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.40 });
  const matFireRed   = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.30 });
  const matGlass     = new THREE.MeshStandardMaterial({
    color: 0x2b7cb3, emissive: 0x061d34, emissiveIntensity: 0.38,
    roughness: 0.06, metalness: 0.84, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matRedL      = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL      = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL      = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matAmbL      = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const matGlowWin   = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
  const matCargoIn   = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.72, metalness: 0.25, side: THREE.BackSide });
  const matCargoWall = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.65, metalness: 0.35 });
  const matIntakeIn  = new THREE.MeshLambertMaterial({ color: 0x10141a, side: THREE.BackSide });
  const matFusDecal  = new THREE.MeshStandardMaterial({
    map: makeLiveryTex("KK-225V RED STAR", "FORTRESS GUNSHIP • 225", false),
    transparent: true, alphaTest: 0.05, roughness: 0.48, metalness: 0.22,
    polygonOffset: true, polygonOffsetFactor: -2
  });
  const matTailDecal = new THREE.MeshStandardMaterial({
    map: makeLiveryTex("KK-225V", "GUARD", true),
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

  // TRUE 1:1 IRL SCALE GEOMETRY (84.0m total length, 88.4m wingspan)
  const fY = 1.65;
  const fW = 3.70;
  const deckY = fY - 2.22; // Sits strictly inside the circular hull chord (ZERO side or bottom poke-through!)

  // ==========================================================================
  // 1. HOLLOW OPEN-FRONT 1:1 IRL WIDEBODY FUSELAGE (z = +26.5 front portal to -43.5 tailcone tip)
  // ==========================================================================
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 26.50, fY + 0.20, 3.60, 3.40, 3.40, 0.16],
    [ 20.00, fY + 0.22, fW,   3.55, 3.45, 0.16],
    [  6.00, fY + 0.22, fW,   3.55, 3.45, 0.16],
    [-16.85, fY + 0.20, fW,   3.50, 3.40, 0.15],
    [-25.50, fY + 0.65, 3.10, 3.15, 2.55, 0.06],
    [-34.50, fY + 1.45, 2.05, 2.25, 1.55, 0.02],
    [-41.00, fY + 2.25, 0.96, 1.24, 0.72, 0.00],
    [-43.50, fY + 2.60, 0.26, 0.38, 0.26, 0.00]
  ], 24, matBody, null, { openFront: true, openRear: false }));

  // ==========================================================================
  // 1B. ZERO-POKE MUSEUM-GRADE INTERNAL HANGAR (43.35m HOLLOW DRIVE-IN CARGO HOLD!)
  //     Every deck, rail, curb, rib, locker & fire bottle sits 100% inside the round hull!
  // ==========================================================================
  const cargoInnerShell = new THREE.Mesh(
    new THREE.CylinderGeometry(3.38, 3.38, 43.35, 24, 1, true),
    matCargoIn
  );
  cargoInnerShell.rotation.x = Math.PI * 0.5;
  cargoInnerShell.position.set(0, fY + 0.22, 4.82);
  exteriorGroup.add(cargoInnerShell);

  // Pressurized Rear Bulkhead + Bolted Oval Crew Access Hatch + Upper-Deck Ladder + Loadmaster Console
  const cargoRearBulk = new THREE.Mesh(new THREE.CircleGeometry(3.38, 24), new THREE.MeshStandardMaterial({ color: 0x2c343d, roughness: 0.66, metalness: 0.38 }));
  cargoRearBulk.position.set(0, fY + 0.22, -16.85);
  exteriorGroup.add(cargoRearBulk);

  for (const bx of [-1.85, -0.82, 0.82, 1.85]) {
    const vStiff = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.8, 0.14), matTi);
    vStiff.position.set(bx, fY + 0.20, -16.76);
    exteriorGroup.add(vStiff);
  }
  for (const by of [fY - 1.15, fY + 0.45, fY + 1.95]) {
    const hStiff = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 0.14), matTi);
    hStiff.position.set(0, by, -16.76);
    exteriorGroup.add(hStiff);
  }
  // Bolted Rear Pressure Access Hatch (center, flush above cargo floor)
  const hatchFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.05, 0.16), matHazard);
  hatchFrame.position.set(0, deckY + 1.05, -16.74);
  exteriorGroup.add(hatchFrame);
  const hatchDoor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.84, 0.18), matCargoWall);
  hatchDoor.position.set(0, deckY + 1.05, -16.72);
  exteriorGroup.add(hatchDoor);
  const hatchWheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 12), matChrome);
  hatchWheel.position.set(0.24, deckY + 1.05, -16.60);
  exteriorGroup.add(hatchWheel);
  const hatchPort = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), matGlass);
  hatchPort.rotation.x = Math.PI * 0.5;
  hatchPort.position.set(0, deckY + 1.52, -16.60);
  exteriorGroup.add(hatchPort);

  // Upper-Deck Crew Access Ladder (left side of rear bulkhead, inside circular radius)
  for (const lx of [1.45, 1.92]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 4.6, 6), matHazard);
    rail.position.set(lx, deckY + 2.35, -16.56);
    exteriorGroup.add(rail);
  }
  for (let ly = deckY + 0.30; ly <= deckY + 4.45; ly += 0.36) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.47, 6), matChrome);
    rung.rotation.z = Math.PI * 0.5;
    rung.position.set(1.685, ly, -16.56);
    exteriorGroup.add(rung);
  }

  // Loadmaster Cargo Control Console (right side of rear bulkhead, strictly inside circle!)
  const lmBox = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.38, 0.38), matDark);
  lmBox.position.set(-1.58, deckY + 0.72, -16.58);
  exteriorGroup.add(lmBox);
  const lmScr = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.48), new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }));
  lmScr.position.set(-1.58, deckY + 0.98, -16.38);
  exteriorGroup.add(lmScr);
  for (let bi = 0; bi < 4; bi++) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.04), bi === 0 ? matGrnL : (bi === 3 ? matRedL : matAmbL));
    btn.position.set(-1.85 + bi * 0.18, deckY + 0.56, -16.38);
    exteriorGroup.add(btn);
  }

  // Dual 30-Ton Overhead Traveling Gantry Crane Rails + Parked Bridge Hoist & Hook
  for (const gx of [-1.68, 1.68]) {
    const craneRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 42.6), matHazard);
    craneRail.position.set(gx, fY + 2.86, 4.82);
    exteriorGroup.add(craneRail);
  }
  const craneBridge = new THREE.Group();
  craneBridge.position.set(0, fY + 2.64, -10.5);
  const bridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.26, 0.44), matHazard);
  craneBridge.add(bridgeBeam);
  const hoistTrolley = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.40, 0.68), matDark);
  hoistTrolley.position.set(0, -0.22, 0);
  craneBridge.add(hoistTrolley);
  const cableDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 10), matChrome);
  cableDrum.rotation.z = Math.PI * 0.5;
  cableDrum.position.set(0, -0.44, 0);
  craneBridge.add(cableDrum);
  const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.34, 0.22), matHazard);
  hookBlock.position.set(0, -0.76, 0);
  craneBridge.add(hookBlock);
  const craneHook = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.038, 6, 12, Math.PI * 1.45), matTi);
  craneHook.position.set(0, -1.02, 0);
  craneHook.rotation.z = Math.PI * 0.75;
  craneBridge.add(craneHook);
  exteriorGroup.add(craneBridge);

  // Structural Interior Ribs, Wall Stringers, LED Fixtures & Side Equipment (ALL contour-fitted to r=3.38!)
  const matBayLed = new THREE.MeshBasicMaterial({ color: 0xfff0c2 });
  const matFloorLed = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (const sx of [-1, 1]) {
    // Wall stringers placed exactly along the curved inner wall contour (sqrt(3.30^2 - dy^2))
    for (const [sy, wx] of [[fY - 1.15, 2.94], [fY + 0.25, 3.28], [fY + 1.65, 2.96]]) {
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 42.6), matTi);
      str.position.set(sx * wx, sy, 4.82);
      exteriorGroup.add(str);
    }
    // Protective angled wheel curb & blue floor guide LED strictly inside the floor chord (x = ±2.22..2.26)
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 42.8), matCargoWall);
    curb.position.set(sx * 2.24, deckY + 0.12, 4.82);
    exteriorGroup.add(curb);
    const guideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 42.4), matFloorLed);
    guideStrip.position.set(sx * 2.14, deckY + 0.04, 4.82);
    exteriorGroup.add(guideStrip);
  }

  for (let rz = 24.0; rz >= -15.0; rz -= 3.9) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(3.30, 0.095, 6, 22, Math.PI * 1.38), matTi);
    rib.rotation.z = -Math.PI * 0.19;
    rib.position.set(0, fY + 0.22, rz);
    exteriorGroup.add(rib);

    const ledHousing = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.54), matDark);
    ledHousing.position.set(0, fY + 3.26, rz);
    exteriorGroup.add(ledHousing);
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.06, 0.40), matBayLed);
    led.position.set(0, fY + 3.19, rz);
    exteriorGroup.add(led);

    for (const sx of [-1, 1]) {
      const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.14), matAmbL);
      sconce.position.set(sx * 3.12, fY + 1.05, rz);
      exteriorGroup.add(sconce);
    }
  }

  // Hangar Wall Fire Extinguishers & Equipment Lockers (strictly inside circular inner shell!)
  for (const ez of [18.0, 4.0, -10.0]) {
    for (const sx of [-1, 1]) {
      const ext = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.58, 10), matFireRed);
      ext.position.set(sx * 2.66, fY - 1.45, ez);
      exteriorGroup.add(ext);
      const locker = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 1.32), matCargoWall);
      locker.position.set(sx * 3.04, fY - 0.58, ez - 1.8);
      exteriorGroup.add(locker);
    }
  }

  // ==========================================================================
  // 1C. RAISED UPPER FLIGHT DECK HUMP (Sits cleanly ABOVE closed nose visor & fuselage crown — ZERO clipping!)
  // ==========================================================================
  exteriorGroup.add(pm._makeLoftedFuselage([
    [ 31.80, fY + 3.38, 1.15, 0.48, 0.42, 0.18],
    [ 29.80, fY + 3.68, 1.90, 1.02, 0.58, 0.18],
    [ 25.50, fY + 3.82, 2.22, 1.34, 0.68, 0.16],
    [ 14.00, fY + 3.85, 2.25, 1.34, 0.68, 0.15],
    [  3.50, fY + 3.68, 1.98, 1.12, 0.60, 0.12],
    [ -6.50, fY + 3.18, 1.12, 0.62, 0.44, 0.08]
  ], 20, matBody, { zF: 31.30, zR: 26.20, yFloor: fY + 3.56, halfW: 1.92 }));

  exteriorGroup.add(pm._makeSculptedCanopy(31.45, 26.25, fY + 3.92, 1.78, 1.24, matGlass, matBody, 3));
  for (const mx of [-1.02, -0.34, 0.34, 1.02]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.040, 1.22, 6), matDark);
    post.position.set(mx, fY + 4.44, 30.52 - Math.abs(mx) * 0.28);
    post.rotation.x = -0.60;
    exteriorGroup.add(post);
  }
  for (const sx of [-1, 1]) {
    for (let wi = 0; wi < 6; wi++) {
      const porthole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), matGlowWin);
      porthole.rotation.z = Math.PI * 0.5;
      porthole.position.set(sx * 2.18, fY + 4.22, 24.4 - wi * 1.95);
      exteriorGroup.add(porthole);
    }
    const fusDec = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 2.6), matFusDecal);
    fusDec.position.set(sx * (fW + 0.05), fY + 1.65, 19.2);
    fusDec.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    exteriorGroup.add(fusDec);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.85, 0.92), matTi);
    doorFrame.position.set(sx * (fW + 0.01), fY - 1.10, 22.8);
    exteriorGroup.add(doorFrame);
  }
  for (const az of [22.0, 13.5, -14.0]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.52), matBodyAlt);
    blade.position.set(0, fY + (az > 0 ? 5.42 : 3.92), az);
    blade.rotation.x = -0.25;
    exteriorGroup.add(blade);
  }
  const satcom = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 8), matBodyAlt);
  satcom.scale.set(0.85, 0.42, 2.1);
  satcom.position.set(0, fY + 5.22, 17.5);
  exteriorGroup.add(satcom);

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
    const apuPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 1.15, 10), matTi);
    apuPipe.rotation.x = Math.PI * 0.5;
    apuPipe.position.set(sx * 3.85, fY - 2.35, -19.8);
    apuPipe.userData.thermalHot = true;
    exteriorGroup.add(apuPipe);

    for (const [pz, pLen, pH, pY, xOff] of [
      [18.5, 6.8, 1.25, fY + 0.85, 0.14],
      [ 7.5, 9.2, 1.35, fY + 0.90, 0.14],
      [-5.5, 8.8, 1.25, fY + 0.82, 0.14]
    ]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, pH, pLen), matApplique);
      plate.position.set(sx * (fW + xOff), pY, pz);
      exteriorGroup.add(plate);
    }
    const ckArmor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 7.6), matApplique);
    ckArmor.position.set(sx * 2.36, fY + 4.18, 25.2);
    exteriorGroup.add(ckArmor);
  }
  for (const bz of [9.5, -4.5]) {
    for (const bx of [-1.45, 1.45]) {
      const byOff = bz > 0 ? 0.55 : 0.15;
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 2.35), matTi);
      mount.position.set(bx, fY + 4.18 + byOff, bz); exteriorGroup.add(mount);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.52, 10), matChrome);
      pin.position.set(bx, fY + 4.76 + byOff, bz); exteriorGroup.add(pin);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 12), matHazard);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.set(bx, fY + 4.68 + byOff, bz); exteriorGroup.add(collar);
    }
  }

  // ==========================================================================
  // 2. WORKING UPWARD-HINGED OPEN-REAR SCULPTED NOSE VISOR + ZERO-POKE DECK & DEPLOYING RAMP
  // ==========================================================================
  const noseVisorPivot = new THREE.Group();
  noseVisorPivot.position.set(0, fY + 3.12, 26.35);
  const visorHull = pm._makeLoftedFuselage([
    [ 14.00, -3.45, 0.22, 0.24, 0.24, 0.0],
    [ 11.80, -3.35, 1.88, 1.62, 1.58, 0.0],
    [  7.60, -3.15, 3.05, 2.75, 2.72, 0.0],
    [  2.40, -2.95, 3.56, 3.22, 3.30, 0.14],
    [  0.00, -2.90, 3.62, 3.32, 3.38, 0.16]
  ], 22, matBody, null, { openFront: false, openRear: true });
  noseVisorPivot.add(visorHull);
  const visorInner = pm._makeLoftedFuselage([
    [ 11.40, -3.35, 1.72, 1.48, 1.44, 0.0],
    [  7.60, -3.15, 2.90, 2.60, 2.58, 0.0],
    [  2.40, -2.95, 3.42, 3.08, 3.12, 0.12],
    [  0.00, -2.90, 3.48, 3.18, 3.20, 0.14]
  ], 20, matCargoIn, null, { openFront: false, openRear: true });
  noseVisorPivot.add(visorInner);
  const visorSeamFlange = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.11, 8, 24), matTi);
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
    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.95, 6), matChrome);
    pitot.rotation.x = Math.PI * 0.5;
    pitot.position.set(sx * 2.42, -3.55, 10.6);
    noseVisorPivot.add(pitot);
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.8, 8), matChrome);
    ram.rotation.x = 0.62;
    ram.position.set(sx * 2.82, -1.65, 1.35);
    noseVisorPivot.add(ram);
  }
  exteriorGroup.add(noseVisorPivot);

  // ZERO-POKE Flush Cargo Deck (Flat top plane fitted to exact inner circular chord + narrower subfloor beam!)
  const cargoDeckTop = new THREE.Mesh(new THREE.PlaneGeometry(4.60, 43.35), matDeck);
  cargoDeckTop.rotation.x = -Math.PI * 0.5;
  cargoDeckTop.position.set(0, deckY, 4.82);
  exteriorGroup.add(cargoDeckTop);
  const cargoDeckSub = new THREE.Mesh(new THREE.BoxGeometry(4.30, 0.12, 43.25), matDeckSub);
  cargoDeckSub.position.set(0, deckY - 0.065, 4.82);
  exteriorGroup.add(cargoDeckSub);
  for (const rx of [-2.16, 2.16]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 42.8), matRail);
    rail.position.set(rx, deckY + 0.04, 4.82); exteriorGroup.add(rail);
  }

  // Contained Deploying Nose Cargo Ramp (fits cleanly inside the closed nose visor with ZERO poke-through!)
  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, deckY - 0.04, 26.35);
  const rampPlate = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.16, 10.0), matRamp);
  rampPlate.position.set(0, 0, 5.0); cargoRampPivot.add(rampPlate);
  const rampToe = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.10, 0.85), matHazard);
  rampToe.position.set(0, -0.04, 10.25);
  rampToe.rotation.x = 0.14;
  cargoRampPivot.add(rampToe);
  for (const rx of [-2.06, 2.06]) {
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 9.9), matRail);
    rRail.position.set(rx, 0.16, 5.0); cargoRampPivot.add(rRail);
    const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), matChrome);
    rArm.rotation.x = Math.PI * 0.36;
    rArm.position.set(rx, 0.85, 2.0);
    cargoRampPivot.add(rArm);
  }
  exteriorGroup.add(cargoRampPivot);

  // ==========================================================================
  // 3. 1:1 IRL 88.4m WINGSPAN (±44.2m HALF-SPAN) 4-SECTION MODULAR WINGS + 6x D-18T TURBOFANS
  // ==========================================================================
  const engineWorldPositions = [];
  const addD18TPod = (x, y, z, engineKey) => {
    const nGrp = new THREE.Group();
    nGrp.position.set(x, y, z);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.92, 4.95), matBodyAlt);
    pylon.position.set(0, 1.38, -0.65); nGrp.add(pylon);
    const pylonFair = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.65, 2.4), matTi);
    pylonFair.position.set(0, 2.15, -1.65); nGrp.add(pylonFair);
    const nac = pm._makeLoftedFuselage([
      [ 3.18, 0, 1.18, 1.18, 1.18, 0.0],
      [ 1.75, 0, 1.44, 1.44, 1.44, 0.0],
      [-1.10, 0, 1.40, 1.40, 1.40, 0.0],
      [-3.30, 0, 1.02, 1.02, 1.02, 0.0]
    ], 20, matBodyAlt, null, { openFront: true, openRear: true });
    nac.userData.thermalHot = true; nGrp.add(nac);
    const revRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, 6, 20), matDark);
    revRing.position.z = 0.25; nGrp.add(revRing);
    const throat = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, 2.10, 18, 1, true), matIntakeIn);
    throat.rotation.x = Math.PI * 0.5; throat.position.z = 2.10; nGrp.add(throat);
    const backing = new THREE.Mesh(new THREE.CircleGeometry(1.12, 16), matDark);
    backing.position.z = 1.50; nGrp.add(backing);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.135, 8, 22), matChrome);
    lip.position.z = 3.15; nGrp.add(lip);
    const fanGrp = KK._buildAn225Turbofan(engineKey);
    nGrp.add(fanGrp);
    props.push(fanGrp);
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.66, 1.55, 16), matTi);
    exh.rotation.x = Math.PI * 0.5; exh.position.z = -3.82; exh.userData.thermalHot = true; nGrp.add(exh);
    const plug = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.45, 12), matDark);
    plug.rotation.x = -Math.PI * 0.5; plug.position.z = -4.65; plug.userData.thermalHot = true; nGrp.add(plug);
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

    const wOutGrp = new THREE.Group();
    const wOutPivot = new THREE.Group();
    wOutPivot.position.set(0, wOriginY, wOriginZ);
    wOutPivot.rotation.z = -s * wAnhed;
    const wingOut = pm._makeExtrudedWing(8.20, 3.40, 24.7, 8.75, 0.68, matBody);
    wingOut.scale.x = s;
    wingOut.position.set(s * 19.5, 0.12, -6.90);
    wOutPivot.add(wingOut);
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

    // Dynamic heavy wing & rotary bay ordnance mounted via KK.PlaneHardpoints
    wOutGrp.add(wOutPivot);
    exteriorGroup.add(wOutGrp);
    if (s > 0) wingOutMeshesL.push(wOutGrp); else wingOutMeshesR.push(wOutGrp);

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
  // 4. ICONIC TWIN-BOOM H-TAIL + FLUSH Elevators & Rudders!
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
  // ==========================================================================
  const addMriyaGear = (x, yTop, z, h, wR, role) => {
    const g = new THREE.Group();
    g.position.set(x, yTop, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, h * 0.56, 10), matTi);
    upper.position.y = -h * 0.28; g.add(upper);
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, h * 0.62, 6), matDark);
    brace.position.set(0, -h * 0.30, -0.48); brace.rotation.x = 0.44; g.add(brace);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.09, h * 0.52, 1.25), matBelly);
    door.position.set(x >= 0 ? 0.55 : -0.55, -h * 0.24, 0); g.add(door);

    const lowerGrp = new THREE.Group();
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, h * 0.50, 10), matChrome);
    piston.position.y = -h * 0.72; lowerGrp.add(piston);
    const torque = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.34), matTi);
    torque.position.set(0, -h * 0.68, -0.24); lowerGrp.add(torque);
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
  lBeacon.position.set(0, fY + 5.25, 14.0); navLightsGroup.add(lBeacon);
  const lNose = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), matWhtL);
  lNose.position.set(0, fY - 2.75, 26.8); navLightsGroup.add(lNose);
  navLightsGroup.userData = { beacon: lBeacon, wingLightL: lRed, wingLightR: lGrn };
  wingOutMeshesL.push(lRed);
  wingOutMeshesR.push(lGrn);

  // ==========================================================================
  // 7. F-15E-GRADE INTERNAL X-RAY [X] CUTAWAY
  // ==========================================================================
  const mXFrame   = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.42, metalness: 0.78, roughness: 0.35 });
  const mXIntake  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.24, transparent: true, opacity: 0.32, roughness: 0.25, depthWrite: false });
  const mXFuelOut = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.22, transparent: true, opacity: 0.18, roughness: 0.20, depthWrite: false });
  const mXSensor  = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.24 });
  const mXAvion   = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.48, metalness: 0.55, roughness: 0.35 });
  const mXFuel    = pm._makeXrayMat(moduleXrayMats, "fuelTank",     0x38bdf8, 0x0c4a6e, 0.86, false);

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

  // Twin Cargo Sub-Floor Keel Beams (placed safely inside hull!) + Dorsal Spine + 12 Tapered Bulkheads
  for (const kx of [-1.45, 1.45]) {
    const keelX = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 62.0), mXFrame);
    keelX.position.set(kx, deckY - 0.32, -2.5); internalGroup.add(keelX);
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

  // Center Wing-Box Fuel Tank + Bottom-Anchored Draining Wing Fuel Bladders (fuelVisuals!)
  const cFuelW = 6.2, cFuelH = 0.78, cFuelL = 7.6;
  const cFuelY = wOriginY + 0.04, cFuelZ = wOriginZ - 0.85;
  const centerFuelShell = new THREE.Mesh(new THREE.BoxGeometry(cFuelW, cFuelH, cFuelL), mXFuelOut);
  centerFuelShell.position.set(0, cFuelY, cFuelZ); internalGroup.add(centerFuelShell);
  const centerFuelFill = new THREE.Mesh(new THREE.BoxGeometry(cFuelW * 0.94, cFuelH * 0.90, cFuelL * 0.94), mXFuel);
  centerFuelFill.position.set(0, cFuelY, cFuelZ); internalGroup.add(centerFuelFill);
  fuelVisuals.push({ mesh: centerFuelFill, baseY: cFuelY, fullH: cFuelH * 0.90 });

  for (const [s, mWIn, mWOut, arrIn, arrOut] of [
    [ 1, mXWingL, mXWingLOut, wingMeshesL, wingOutMeshesL],
    [-1, mXWingR, mXWingROut, wingMeshesR, wingOutMeshesR]
  ]) {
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

  // 6x MULTI-STAGE CUTAWAY D-18T TURBOFANS AT EXACT 0.00m WORLD COORDINATES!
  for (const ep of engineWorldPositions) {
    const eGrp = new THREE.Group();
    eGrp.position.set(ep.x, ep.y, ep.z);
    const mC = engCompMats[ep.key];
    const mH = engHotMats[ep.key];
    const mE = engExhMats[ep.key];

    const duct = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.06, 1.85, 16, 1, true), mXIntake);
    duct.rotation.x = Math.PI * 0.5; duct.position.z = 2.25; eGrp.add(duct);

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

    const compCore = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.78, 2.35, 14), mC);
    compCore.rotation.x = Math.PI * 0.5; compCore.position.z = 0.85; eGrp.add(compCore);
    for (let ri = 0; ri < 3; ri++) {
      const cRing = new THREE.Mesh(new THREE.TorusGeometry(1.00 - ri * 0.06, 0.055, 6, 16), mXFrame);
      cRing.position.z = 1.65 - ri * 0.78;
      eGrp.add(cRing);
    }

    const comb = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.82, 1.75, 14), mH);
    comb.rotation.x = Math.PI * 0.5; comb.position.z = -1.15; eGrp.add(comb);
    xrayHotCores.push({ mesh: comb, modKey: ep.key });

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

  const radarDish = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.42, 0.55, 18), mXSensor);
  radarDish.rotation.x = Math.PI * 0.5;
  radarDish.position.set(0, -3.37, 11.45);
  noseVisorPivot.add(radarDish);
  const radarFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.72, 8), mXFrame);
  radarFeed.rotation.x = Math.PI * 0.5;
  radarFeed.position.set(0, -3.37, 11.90);
  noseVisorPivot.add(radarFeed);
  const avionRack = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.15, 2.85), mXAvion);
  avionRack.position.set(0, fY + 1.85, 26.8);
  internalGroup.add(avionRack);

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

  for (const sx of [-1, 1]) {
    const apuX = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 3.2, 10), mXAvion);
    apuX.rotation.x = Math.PI * 0.5;
    apuX.position.set(sx * 3.85, fY - 2.38, -17.6);
    internalGroup.add(apuX);
  }

  const crewCoords = [
    [ 0.76, fY + 4.22, 28.10], [-0.76, fY + 4.22, 28.10],
    [ 1.15, fY + 4.22, 26.55], [-1.15, fY + 4.22, 26.55],
    [ 0.95, fY + 4.22, 25.10], [-0.95, fY + 4.22, 25.10]
  ];
  for (const [px, py, pz] of crewCoords) {
    const xp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.42), mXPilot);
    xp.position.set(px, py, pz); internalGroup.add(xp);
  }

  // ==========================================================================
  // 8. UPGRADED 6-ENGINE TURQUOISE-SLATE UPPER FLIGHT DECK!
  // ==========================================================================
  const ckGrp = new THREE.Group();
  const cY = fY + 4.02, cZ = 28.10;
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x2c6876 });
  const matSeat = new THREE.MeshLambertMaterial({ color: 0x1c232a });
  const matPilot = new THREE.MeshLambertMaterial({ color: 0x1d3557 });
  const ckFloor = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.10, 3.65), matSeat);
  ckFloor.position.set(0, cY - 0.40, cZ + 0.20); ckGrp.add(ckFloor);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.64, 0.60), matTurq);
  dash.position.set(0, cY + 0.14, cZ + 1.38); ckGrp.add(dash);
  const glare = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.08, 0.72), matDark);
  glare.position.set(0, cY + 0.49, cZ + 1.34); ckGrp.add(glare);

  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 1.38), matTurq);
  pedestal.position.set(0, cY - 0.22, cZ + 0.68); ckGrp.add(pedestal);
  for (const sx of [-0.36, 0.36]) {
    const trimWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12), matDark);
    trimWheel.rotation.z = Math.PI * 0.5;
    trimWheel.position.set(sx, cY - 0.16, cZ + 0.48);
    ckGrp.add(trimWheel);
  }

  const ovhPanel = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 1.05), matTurq);
  ovhPanel.position.set(0, cY + 0.96, cZ + 0.55);
  ovhPanel.rotation.x = 0.24;
  ckGrp.add(ovhPanel);
  for (let oi = -2; oi <= 2; oi++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.06), oi === 0 ? matAmbL : matGrnL);
    led.position.set(oi * 0.22, cY + 0.91, cZ + 0.65);
    ckGrp.add(led);
  }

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

  const dashCv = document.createElement("canvas");
  dashCv.width = 640; dashCv.height = 208;
  const dashCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  const dashScr = new THREE.Mesh(new THREE.PlaneGeometry(3.00, 0.54), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashScr.position.set(0, cY + 0.16, cZ + 1.075); dashScr.rotation.y = Math.PI;
  ckGrp.add(dashScr);

  const drawAn225Dash = (p) => {
    if (KK._drawAn225AnalogDash) KK._drawAn225AnalogDash(dashCtx, p);
    dashTex.needsUpdate = true;
  };
  const gunTurrets = [];
  const gunMuzzles = [];
  const turretDefs = [
    { id: "turret_dorsal_fwd", label: "TOP-FWD TURRET", x: 0, y: fY + 3.62, z:  1.20, yawBase: 0,       minEl: -0.25, maxEl: 1.15, hp: 320, isVentral: false },
    { id: "turret_dorsal_aft", label: "TOP-AFT TURRET", x: 0, y: fY + 3.55, z: -12.50, yawBase: Math.PI, minEl: -0.25, maxEl: 1.15, hp: 320, isVentral: false },
    { id: "turret_ventral",    label: "BELLY TURRET",   x: 0, y: fY - 3.38, z: 12.20, yawBase: 0,       minEl: -1.15, maxEl: 0.20, hp: 380, isVentral: true  }
  ];
  const matTurDead = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.92, metalness: 0.45 });

  for (const td of turretDefs) {
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.96, 0.36, 12), matApplique);
    tBase.position.set(td.x, td.y + (td.isVentral ? 0.18 : -0.10), td.z);
    exteriorGroup.add(tBase);

    const yawPiv = new THREE.Group();
    yawPiv.position.set(td.x, td.y + (td.isVentral ? -0.18 : 0.22), td.z);
    yawPiv.rotation.y = td.yawBase;

    const dome = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.78, 1.56), matBodyAlt);
    dome.position.set(0, td.isVentral ? -0.22 : 0.22, 0);
    yawPiv.add(dome);

    const pitchPiv = new THREE.Group();
    pitchPiv.position.set(0, td.isVentral ? -0.32 : 0.30, 0.22);

    const muzzList = [];
    for (const bx of [-0.34, 0.34]) {
      const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 2.35, 8), matDark);
      brl.rotation.x = Math.PI * 0.5;
      brl.position.set(bx, 0, 1.15);
      pitchPiv.add(brl);

      const brake = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.34, 8), matTi);
      brake.rotation.x = Math.PI * 0.5;
      brake.position.set(bx, 0, 2.38);
      pitchPiv.add(brake);

      const mNode = new THREE.Object3D();
      mNode.position.set(bx, 0, 2.58);
      pitchPiv.add(mNode);
      muzzList.push(mNode);
      gunMuzzles.push(mNode);
    }

    yawPiv.add(pitchPiv);
    exteriorGroup.add(yawPiv);

    const mXTur = pm._makeXrayMat(moduleXrayMats, td.id, 0xf97316, 0x9a3412, 1.0, false);
    const xTurMesh = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.72, 1.45), mXTur);
    xTurMesh.position.set(td.x, td.y + (td.isVentral ? -0.22 : 0.26), td.z);
    internalGroup.add(xTurMesh);

    gunTurrets.push({
      id: td.id,
      label: td.label,
      hp: td.hp,
      maxHp: td.hp,
      dead: false,
      _failedApplied: false,
      yawPivot: yawPiv,
      pitchPivot: pitchPiv,
      muzzles: muzzList,
      maxAz: Math.PI,
      minEl: td.minEl,
      maxEl: td.maxEl,
      baseYaw: td.yawBase
    });
  }

  const syncTurretHealthVisuals = (p) => {
    const tArr = (p && p.turrets) ? p.turrets : gunTurrets;
    for (let idx = 0; idx < tArr.length; idx++) {
      const tr = tArr[idx];
      const isDead = !!(tr.dead || tr.hp <= 0);
      if (isDead && !tr._failedApplied) {
        tr._failedApplied = true;
        if (tr.pitchPivot) tr.pitchPivot.rotation.x = 0.42;
        if (tr.yawPivot) {
          tr.yawPivot.traverse((o) => {
            if (o.isMesh) {
              if (!o.userData._origTurMat) o.userData._origTurMat = o.material;
              o.material = matTurDead;
            }
          });
        }
      } else if (!isDead && tr._failedApplied) {
        tr._failedApplied = false;
        if (tr.yawPivot) {
          tr.yawPivot.traverse((o) => {
            if (o.isMesh && o.userData._origTurMat) o.material = o.userData._origTurMat;
          });
        }
      }
      const xMats = moduleXrayMats[tr.id];
      if (xMats) {
        const frac = tr.maxHp > 0 ? Math.max(0, Math.min(1, tr.hp / tr.maxHp)) : 0;
        for (let xm = 0; xm < xMats.length; xm++) {
          if (isDead) {
            xMats[xm].color.setHex(0xef4444);
            xMats[xm].emissive.setHex(0x7f1d1d);
          } else if (frac < 0.5) {
            xMats[xm].color.setHex(0xfacc15);
            xMats[xm].emissive.setHex(0x854d0e);
          } else {
            xMats[xm].color.setHex(0xf97316);
            xMats[xm].emissive.setHex(0x9a3412);
          }
        }
      }
    }
  };

  const drawMilFortressDash = (p) => {
    const ctx = dashCtx;
    ctx.fillStyle = "#141916"; ctx.fillRect(0, 0, 640, 208);
    ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 632, 200);
    const hullPct = (p.maxHp && p.hp !== undefined) ? Math.max(0, Math.min(100, Math.round((p.hp / p.maxHp) * 100))) : 100;
    ctx.fillStyle = "#1e1212"; ctx.fillRect(8, 8, 624, 20);
    ctx.fillStyle = "#ef4444"; ctx.font = "bold 10px monospace"; ctx.textAlign = "left";
    ctx.fillText(`★ KK-225V FORTRESS // HULL ${hullPct}% (${Math.round(p.hp || 1250)}/${Math.round(p.maxHp || 1250)})`, 14, 21);
    ctx.fillStyle = "#facc15"; ctx.textAlign = "right";
    ctx.fillText(`AGM:${p.ammoAGM !== undefined ? p.ammoAGM : 24}  GUN:${p.ammoCannon !== undefined ? p.ammoCannon : 800}  FLR:${p.flares !== undefined ? p.flares : 20}`, 626, 21);
    for (let e = 0; e < 6; e++) {
      const bx = 24 + e * 28;
      const eMod = p.modules && p.modules[`engine${e + 1}`];
      const eHp = eMod ? (eMod.hp / (eMod.max || 100)) : 1.0;
      const n1 = eHp <= 0 ? 0 : Math.round((26 + (p.throttle || 0) * 74) * (0.35 + 0.65 * eHp));
      ctx.fillStyle = "#081014"; ctx.fillRect(bx, 38, 20, 110);
      ctx.fillStyle = eHp <= 0 ? "#ef4444" : (eHp < 0.5 ? "#facc15" : "#22c55e");
      const bh = Math.round((n1 / 100) * 110);
      ctx.fillRect(bx, 38 + (110 - bh), 20, bh);
      ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText(`E${e + 1}`, bx + 10, 160);
    }
    const tList = (p && p.turrets) ? p.turrets : gunTurrets;
    for (let ti = 0; ti < tList.length; ti++) {
      const tr = tList[ti];
      const pct = tr.maxHp > 0 ? Math.max(0, Math.min(1, tr.hp / tr.maxHp)) : 0;
      ctx.fillStyle = tr.dead ? "#ef4444" : (pct < 0.5 ? "#facc15" : "#22c55e");
      ctx.font = "bold 10px monospace"; ctx.textAlign = "left";
      ctx.fillText(`${tr.label}: ${tr.dead ? "FAILED" : Math.round(pct * 100) + "%"}`, 210, 56 + ti * 22);
    }
    ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 10px monospace";
    ctx.fillText(`IAS ${Math.round(p.speedKmh || 0)} KM/H  ALT ${Math.round(Math.max(0, p.agl || 0))}M`, 210, 134);
    ctx.fillText(`THR ${Math.round((p.throttle || 0) * 100)}%  G ${(p.gLoad || 1).toFixed(1)}G`, 210, 154);
    dashTex.needsUpdate = true;
  };
  drawMilFortressDash({ speedKmh: 0, agl: 0, throttle: 0, pitch: 0, roll: 0, gearDown: true, rampOpen: false, onGround: true, fuel: 1, fuelCapacity: 1, turrets: gunTurrets });

  root.add(ckGrp);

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
    fuseDmg:   buildMriyaDecal(  0.0, fY + 5.22,  5.0, 4.4, 6.2),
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
      syncTurretHealthVisuals(p); drawMilFortressDash(p);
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
    gunTurrets, gunMuzzles,
    fortressSpec: {
      maxHp: 12500,
      ammoAGM: 48,
      ammoAAM: 24,
      ammoCannon: 3000,
      flaresMax: 48,
      fuelBurnPerSec: 1.15,
      turretHp: { turret_dorsal_fwd: 3200, turret_dorsal_aft: 3200, turret_ventral: 3800 }
    },
    canopyGlassMat: matGlass,
    canopyBaseOpacity: matGlass.opacity
  };
  if (KK.mergeStaticGroup && exteriorGroup) {
    const _skip = new Set();
    const _addAll = (a) => { if (a) for (const x of a) if (x) _skip.add(x); };
    _addAll(props); _addAll(afterburners); _addAll(ailerons); _addAll(elevators); _addAll(rudders); _addAll(airbrakes);
    _addAll(wingMeshesL); _addAll(wingMeshesR); _addAll(wingOutMeshesL); _addAll(wingOutMeshesR); _addAll(tailMeshes);
    if (gearGroup) _skip.add(gearGroup);
    if (navLightsGroup) _skip.add(navLightsGroup);
    if (cargoRampPivot) _skip.add(cargoRampPivot);
    if (noseVisorPivot) _skip.add(noseVisorPivot);
    if (gunTurrets) for (const t of gunTurrets) { if (t.yawPivot) _skip.add(t.yawPivot); if (t.pitchPivot) _skip.add(t.pitchPivot); }
    KK.mergeStaticGroup(exteriorGroup, _skip, { castShadow: true, receiveShadow: true });
    if (gearGroup) KK.mergeStaticGroup(gearGroup, null, { castShadow: false, receiveShadow: true });
    root.userData._exteriorMerged = true;
  }
  return root;
};


if (typeof window !== "undefined") {
  window.KK = window.KK || {};
  if (window.KK.PLANES && window.KK.PLANES.an225 && !window.KK.PLANES.an225_mil) {
    window.KK.PLANES.an225_mil = Object.assign({}, window.KK.PLANES.an225, {
      id: "an225_mil",
      name: "KK-225V Red-Star Fortress",
      military: true,
      maxHp: 12500,
      accel: 13.5,
      takeoffKmh: 165,
      maxKmh: 580,
      cannonCal: 30,
      cannonRpm: 650,
      cannonName: "30mm Fortress Twin-Turrets",
      ammoCannon: 3000,
      ammoAAM: 24,
      aamName: "R-73 AAM",
      ammoAGM: 48,
      agmName: "Kh-29T Heavy AGM",
      flaresMax: 48,
      fuelBurnPerSec: 1.15
    });
  }
}
