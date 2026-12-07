// ============================================================================
// js/vehicles/planes/il76.js — ILYUSHIN IL-76MD "CANDID" STRATEGIC AIRLIFTER
// IRL Details: High anhedral swept wings, 4x Soloviev D-30KP turbofans,
// glazed navigator's chin greenhouse, T-tail with dorsal bullet fairing,
// bulging main gear sponsons, animated rear clamshell ramp & cargo hold,
// and authentic Soviet turquoise-blue 4-engine flight deck!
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

  // Authentic Soviet Aeroflot / VKS Il-76MD materials
  const matBody    = new THREE.MeshStandardMaterial({ color: 0xe2e7ee, roughness: 0.30, metalness: 0.28 });
  const matBelly   = new THREE.MeshStandardMaterial({ color: 0x9aa6b4, roughness: 0.38, metalness: 0.40 });
  const matBlue    = new THREE.MeshStandardMaterial({ color: 0x1a4ea8, roughness: 0.32, metalness: 0.34 });
  const matRed     = new THREE.MeshStandardMaterial({ color: 0xc81e2b, roughness: 0.34, metalness: 0.30 });
  const matDark    = new THREE.MeshStandardMaterial({ color: 0x1b2028, roughness: 0.56, metalness: 0.62 });
  const matChrome  = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.16, metalness: 0.90 });
  const matTi      = new THREE.MeshStandardMaterial({ color: 0x555f6b, roughness: 0.36, metalness: 0.78 });
  const matTire    = new THREE.MeshLambertMaterial({ color: 0x14161a });
  const matDeck    = new THREE.MeshLambertMaterial({ color: 0x3b4248 });
  const matRail    = new THREE.MeshBasicMaterial({ color: 0xeab308 });
  const matGlass   = new THREE.MeshStandardMaterial({
    color: 0x2b7cb3, emissive: 0x062038, emissiveIntensity: 0.35,
    roughness: 0.08, metalness: 0.78, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matAmberL  = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const matCabin   = new THREE.MeshLambertMaterial({ color: 0x454f56, side: THREE.BackSide });

  const props = [];
  const afterburners = [];
  const vtolNozzles = [];
  const vtolDoors = [];
  const ailerons = [];
  const elevators = [];
  const rudders = [];
  const airbrakes = [];
  const gearLegs = [];
  const fuelVisuals = [];
  const xrayRotors = [];
  const xrayLiftFans = [];
  const xrayHotCores = [];
  const moduleXrayMats = {};
  const pilotBodyMeshes = [];
  const wingMeshesL = [];
  const wingMeshesR = [];
  const tailMeshes = [];

  const gearGroup = new THREE.Group();
  const navLightsGroup = new THREE.Group();
  exteriorGroup.add(gearGroup);
  exteriorGroup.add(navLightsGroup);

  const fY = 2.65; // Fuselage centerline height (gives generous clearance for 3.15m gear)
  const fR = 2.15; // Wide circular fuselage radius (4.3m wide cargo hold!)

  // 1. MAIN WIDEBODY FUSELAGE (Hollowed-out rear cargo section + pressurized nose & cockpit!)
  // Forward & mid fuselage hull
  const fuseMain = new THREE.Mesh(new THREE.CylinderGeometry(fR, fR, 19.5, 18), matBody);
  fuseMain.rotation.x = Math.PI * 0.5;
  fuseMain.position.set(0, fY, 2.2);
  exteriorGroup.add(fuseMain);

  // Lower grey belly band
  const fuseBelly = new THREE.Mesh(new THREE.CylinderGeometry(fR + 0.03, fR + 0.03, 19.4, 16, 1, true, Math.PI * 0.65, Math.PI * 0.70), matBelly);
  fuseBelly.rotation.x = Math.PI * 0.5;
  fuseBelly.position.set(0, fY, 2.2);
  exteriorGroup.add(fuseBelly);

  // Iconic Aeroflot / Soviet blue cheatline stripe along both fuselage flanks
  for (const sx of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 21.8), matBlue);
    stripe.position.set(sx * (fR + 0.01), fY + 0.22, 1.4);
    exteriorGroup.add(stripe);
    const pinStripe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 21.2), matRed);
    pinStripe.position.set(sx * (fR + 0.015), fY + 0.45, 1.4);
    exteriorGroup.add(pinStripe);
  }

  // Sculpted forward nose taper + black weather radome + iconic glazed navigator's chin greenhouse!
  const noseTaper = new THREE.Mesh(new THREE.CylinderGeometry(1.18, fR, 4.8, 16), matBody);
  noseTaper.rotation.x = Math.PI * 0.5;
  noseTaper.position.set(0, fY - 0.08, 14.35);
  exteriorGroup.add(noseTaper);

  const radome = new THREE.Mesh(new THREE.SphereGeometry(1.18, 14, 12), matDark);
  radome.scale.set(1.0, 0.92, 1.45);
  radome.position.set(0, fY - 0.14, 16.55);
  exteriorGroup.add(radome);

  // Chin weather radar pod under nose
  const chinRadar = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), matDark);
  chinRadar.scale.set(1.0, 0.62, 1.85);
  chinRadar.position.set(0, fY - 1.55, 14.2);
  exteriorGroup.add(chinRadar);

  // Iconic Glazed Navigator's Nose Greenhouse (framed multi-pane glass below radome!)
  const navGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.24, 1.65, 10, 1, false, -Math.PI * 0.45, Math.PI * 0.90), matGlass);
  navGlass.rotation.x = Math.PI * 0.5;
  navGlass.position.set(0, fY - 0.72, 15.65);
  exteriorGroup.add(navGlass);
  for (const gx of [-0.52, 0, 0.52]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 1.55), matBody);
    mullion.position.set(gx, fY - 0.85, 15.65);
    exteriorGroup.add(mullion);
  }

  // Stepped Pilot Flight Deck Windshield Frame (distinctive Il-76 wraparound cockpit windows)
  const cockpitBrow = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.52, 2.2), matBody);
  cockpitBrow.position.set(0, fY + 1.58, 12.6);
  cockpitBrow.rotation.x = 0.24;
  exteriorGroup.add(cockpitBrow);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.72, 1.25), matGlass);
  windshield.position.set(0, fY + 1.08, 13.75);
  windshield.rotation.x = -0.46;
  exteriorGroup.add(windshield);
  for (const mx of [-0.82, 0, 0.82]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.14), matDark);
    post.position.set(mx, fY + 1.12, 14.25);
    post.rotation.x = -0.46;
    exteriorGroup.add(post);
  }

  // Dorsal wing-box hump & UHF/VHF blade antennas along spine
  const wingBox = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 8.2), matBody);
  wingBox.position.set(0, fY + 1.72, 1.2);
  exteriorGroup.add(wingBox);
  for (const az of [9.5, 5.2, -3.5]) {
    const ant = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.42), matDark);
    ant.position.set(0, fY + 2.38, az);
    ant.rotation.x = -0.25;
    exteriorGroup.add(ant);
  }

  // Upswept Rear Tailcone & Illuminated Internal Cargo Hold!
  const rearUpper = new THREE.Mesh(new THREE.CylinderGeometry(fR, 0.85, 11.2, 16, 1, false, -Math.PI * 0.55, Math.PI * 1.10), matBody);
  rearUpper.rotation.x = Math.PI * 0.5;
  rearUpper.position.set(0, fY + 0.65, -11.5);
  rearUpper.rotation.x = Math.PI * 0.5 - 0.12;
  exteriorGroup.add(rearUpper);

  // Cargo hold internal deck + yellow tie-down guide rails + interior bay walls
  const cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.20, 14.5), matDeck);
  cargoDeck.position.set(0, sp.cargoDeckY || 1.45, -1.6);
  exteriorGroup.add(cargoDeck);
  for (const rx of [-1.25, 1.25]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 13.8), matRail);
    rail.position.set(rx, (sp.cargoDeckY || 1.45) + 0.12, -1.6);
    exteriorGroup.add(rail);
  }
  const cargoBayShell = new THREE.Mesh(new THREE.CylinderGeometry(fR - 0.14, fR - 0.14, 14.2, 14, 1, true), matCabin);
  cargoBayShell.rotation.x = Math.PI * 0.5;
  cargoBayShell.position.set(0, fY, -1.6);
  exteriorGroup.add(cargoBayShell);

  // ANIMATED REAR CLAMSHELL CARGO RAMP & UPPER DOOR (Toggled with [U]!)
  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, sp.cargoDeckY || 1.45, -8.6);
  const rampFloor = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.22, 5.2), matBelly);
  rampFloor.position.set(0, 0.08, -2.6);
  rampFloor.rotation.x = 0.24; // closed angle matches upswept tailcone!
  cargoRampPivot.add(rampFloor);
  for (const sx of [-1.52, 1.52]) {
    const rampRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 4.9), matRail);
    rampRail.position.set(sx, 0.28, -2.55);
    rampRail.rotation.x = 0.24;
    cargoRampPivot.add(rampRail);
  }
  exteriorGroup.add(cargoRampPivot);

  // Bulging twin fuselage main landing gear sponsons (signature Il-76 lower blisters!)
  for (const sx of [-1, 1]) {
    const sponson = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 8.8), matBelly);
    sponson.position.set(sx * (fR + 0.25), fY - 1.18, 0.4);
    exteriorGroup.add(sponson);
    const sponNose = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 2.2, 10), matBelly);
    sponNose.rotation.x = Math.PI * 0.5;
    sponNose.position.set(sx * (fR + 0.25), fY - 1.18, 5.8);
    exteriorGroup.add(sponNose);
  }

  // 2. HIGH-MOUNTED ANHEDRAL SWEPT WINGS + 4x SOLOVIEV D-30KP TURBOFANS!
  for (const sx of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wArr = sx > 0 ? wingMeshesL : wingMeshesR;

    // Inner wing panel (anhedral droop = -0.055 rad, swept back 25°)
    const wIn = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.48, 4.8), matBody);
    wIn.position.set(sx * 5.8, fY + 1.65, 1.0);
    wIn.rotation.set(0, -sx * 0.34, -sx * 0.055);
    wGrp.add(wIn);

    // Outer tapered wing panel
    const wOut = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.32, 3.0), matBody);
    wOut.position.set(sx * 13.6, fY + 1.15, -2.2);
    wOut.rotation.set(0, -sx * 0.40, -sx * 0.065);
    wGrp.add(wOut);

    // Leading-edge anti-ice chrome slats
    const slat = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.16, 0.36), matChrome);
    slat.position.set(sx * 9.8, fY + 1.42, 0.95);
    slat.rotation.set(0, -sx * 0.37, -sx * 0.06);
    wGrp.add(slat);

    // Articulated aileron
    const ail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 0.75), matBelly);
    ail.position.set(sx * 14.5, fY + 1.08, -4.0);
    ail.rotation.y = -sx * 0.40;
    wGrp.add(ail);
    ailerons.push({ mesh: ail, side: sx });

    // Wingtip fairing + nav light
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 2.2), matRed);
    tip.position.set(sx * 17.8, fY + 0.88, -3.9);
    wGrp.add(tip);
    const nLight = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), sx > 0 ? matRedL : matGrnL);
    nLight.position.set(sx * 18.0, fY + 0.90, -3.2);
    navLightsGroup.add(nLight);

    // 2x Underwing Soloviev D-30KP Turbofan Engines per wing (4 TOTAL!)
    for (const eng of [
      { ex: 5.8,  ey: fY + 0.32, ez: 2.35 },
      { ex: 10.6, ey: fY + 0.02, ez: 0.45 }
    ]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.15, 2.5), matBelly);
      pylon.position.set(sx * eng.ex, eng.ey + 0.85, eng.ez - 0.25);
      wGrp.add(pylon);

      const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.68, 4.6, 14), matBody);
      nac.rotation.x = Math.PI * 0.5;
      nac.position.set(sx * eng.ex, eng.ey, eng.ez);
      wGrp.add(nac);

      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.11, 8, 16), matChrome);
      lip.position.set(sx * eng.ex, eng.ey, eng.ez + 2.28);
      wGrp.add(lip);

      // Spinning turbofan intake disc
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.14, 12), matTi);
      fan.rotation.x = Math.PI * 0.5;
      fan.position.set(sx * eng.ex, eng.ey, eng.ez + 1.95);
      wGrp.add(fan);
      props.push(fan);

      // Rear thrust-reverser clamshell exhaust nozzle
      const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.46, 1.05, 12), matDark);
      noz.rotation.x = Math.PI * 0.5;
      noz.position.set(sx * eng.ex, eng.ey, eng.ez - 2.65);
      wGrp.add(noz);
    }

    exteriorGroup.add(wGrp);
    wArr.push(wGrp);
  }

  // 3. ICONIC TALL SWEPT T-TAIL (High horizontal stabilizer + dorsal bullet fairing + Soviet star!)
  const tailGrp = new THREE.Group();
  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.52, 7.6, 4.8), matBody);
  vFin.position.set(0, fY + 5.2, -13.8);
  vFin.rotation.x = -0.44;
  tailGrp.add(vFin);

  const vStripe = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.95, 4.5), matBlue);
  vStripe.position.set(0, fY + 6.4, -14.3);
  vStripe.rotation.x = -0.44;
  tailGrp.add(vStripe);

  // Red tail identification square/flag badge
  const tailBadge = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.05, 1.65), matRed);
  tailBadge.position.set(0, fY + 5.0, -13.9);
  tailGrp.add(tailBadge);

  // Articulated rudder
  const rud = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.2, 1.35), matBelly);
  rud.position.set(0, fY + 5.1, -16.4);
  rud.rotation.x = -0.44;
  tailGrp.add(rud);
  rudders.push(rud);

  // T-tail top bullet fairing
  const bullet = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 4.6, 10), matBody);
  bullet.rotation.x = Math.PI * 0.5;
  bullet.position.set(0, fY + 8.75, -15.4);
  tailGrp.add(bullet);

  // High-mounted swept horizontal stabilizer + twin elevators
  for (const sx of [-1, 1]) {
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 2.5), matBody);
    hStab.position.set(sx * 3.5, fY + 8.65, -16.0);
    hStab.rotation.y = -sx * 0.34;
    tailGrp.add(hStab);
    const elev = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 0.72), matBelly);
    elev.position.set(sx * 3.4, fY + 8.62, -17.4);
    elev.rotation.y = -sx * 0.34;
    tailGrp.add(elev);
    elevators.push(elev);
  }
  const tailStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), matWhtL);
  tailStrobe.position.set(0, fY + 9.0, -17.6);
  navLightsGroup.add(tailStrobe);

  exteriorGroup.add(tailGrp);
  tailMeshes.push(tailGrp);

  // 4. HEAVY MULTI-BOGIE LANDING GEAR (Twin nose wheels + 2x 4-wheel main bogies!)
  const addBogie = (gx, gz, wheelRows, role) => {
    const legGrp = new THREE.Group();
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 2.0, 8), matChrome);
    strut.position.set(gx, 1.35, gz);
    legGrp.add(strut);
    for (let r = 0; r < wheelRows; r++) {
      const wz = gz + (r - (wheelRows - 1) * 0.5) * 1.15;
      for (const wx of [-0.42, 0.42]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.36, 12), matTire);
        wheel.rotation.z = Math.PI * 0.5;
        wheel.position.set(gx + wx, 0.56, wz);
        legGrp.add(wheel);
      }
    }
    gearGroup.add(legGrp);
    gearLegs.push({ lowerGrp: legGrp, role, baseY: 0, travel: 0.45 });
  };
  addBogie(0, 12.6, 1, "nose");
  addBogie(-2.55, 0.2, 2, "left");
  addBogie( 2.55, 0.2, 2, "right");

  // 5. REALISTIC SOVIET TURQUOISE-BLUE IL-76MD 4-ENGINE FLIGHT DECK!
  const cockpitEye = { x: 0.52, y: fY + 1.05, z: 12.55 };
  const ckGrp = new THREE.Group();
  const matTurq = new THREE.MeshLambertMaterial({ color: 0x3b8b8c }); // Authentic Soviet cockpit turquoise-blue!
  const matGlare = new THREE.MeshLambertMaterial({ color: 0x161a1f });

  const mainDash = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.62, 0.58), matTurq);
  mainDash.position.set(0, fY + 0.56, 13.55);
  ckGrp.add(mainDash);
  const glareShield = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.10, 0.68), matGlare);
  glareShield.position.set(0, fY + 0.90, 13.52);
  ckGrp.add(glareShield);
  const centerPed = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.95), matTurq);
  centerPed.position.set(0, fY + 0.22, 13.0);
  ckGrp.add(centerPed);

  // 4-Lever Soviet Throttle Quadrant (ENG 1–4!)
  const throttleLever = new THREE.Group();
  throttleLever.position.set(0, fY + 0.50, 13.12);
  for (let ei = 0; ei < 4; ei++) {
    const lx = -0.15 + ei * 0.10;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), matChrome);
    stem.position.set(lx, 0.11, 0);
    throttleLever.add(stem);
    const knob = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.036, 0.052), matDark);
    knob.position.set(lx, 0.22, 0);
    throttleLever.add(knob);
  }
  ckGrp.add(throttleLever);

  // Dual Pilot & Co-Pilot Control Yokes (animated pitch/roll!)
  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.52, fY + 0.42, 13.12);
  const yokeCol = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.34, 8), matDark);
  yokeCol.position.y = 0.16; stickPivot.add(yokeCol);
  const yokeBar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.020, 6, 12, Math.PI * 1.25), matDark);
  yokeBar.position.set(0, 0.30, -0.02); yokeBar.rotation.z = Math.PI * 0.875; stickPivot.add(yokeBar);
  ckGrp.add(stickPivot);

  // Overhead Soviet Circuit-Breaker Switch Panel
  const overhead = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 0.72), matTurq);
  overhead.position.set(0, fY + 1.62, 13.05);
  overhead.rotation.x = 0.35;
  ckGrp.add(overhead);

  // LIVE 512x192 SOVIET IL-76MD 4-ENGINE INSTRUMENT PANEL CANVAS!
  const dashCv = document.createElement("canvas");
  dashCv.width = 512; dashCv.height = 192;
  const dCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  dashTex.generateMipmaps = false; dashTex.minFilter = THREE.LinearFilter;
  const dashPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 0.54), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashPlane.position.set(0, fY + 0.62, 13.24);
  dashPlane.rotation.y = Math.PI;
  ckGrp.add(dashPlane);

  const drawIl76Dash = (p, ctrlPitch, ctrlRoll) => {
    const ctx = dCtx;
    ctx.fillStyle = "#2b6b6c"; ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = "#162022"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 508, 188);

    const drawDial = (cx, cy, r, frac, lbl, val, col = "#ffe49e") => {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#0a0e10"; ctx.fill();
      ctx.strokeStyle = "#5c7072"; ctx.lineWidth = 2.5; ctx.stroke();
      const a = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
      ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = "#e2f0ea"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(val, cx, cy + 16);
      ctx.fillStyle = "#9fd4d0"; ctx.font = "bold 8px monospace";
      ctx.fillText(lbl, cx, cy - r + 14);
    };

    const spdKmh = Math.round(p.speedKmh || 0);
    const altM = Math.round(Math.max(0, p.agl || 0));
    const thr = Math.max(0, Math.min(1, p.throttle || 0));
    const fuelPct = Math.round(((p.fuel || 0) / Math.max(1, p.fuelCapacity || 24000)) * 100);

    // PKP-72 Soviet Artificial Horizon (ADI)
    const ax = 135, ay = 84, ar = 44;
    ctx.save();
    ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.clip();
    ctx.translate(ax, ay);
    ctx.rotate(-(p.roll || 0));
    const pOff = Math.max(-32, Math.min(32, (p.pitch || 0) * 55));
    ctx.fillStyle = "#1d74a8"; ctx.fillRect(-60, -60 + pOff, 120, 60);
    ctx.fillStyle = "#7a4924"; ctx.fillRect(-60, pOff, 120, 60);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-48, pOff); ctx.lineTo(48, pOff); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.strokeStyle = "#121a1c"; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = "#ffbe0b"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ax - 18, ay); ctx.lineTo(ax - 5, ay); ctx.lineTo(ax, ay + 5); ctx.lineTo(ax + 5, ay); ctx.lineTo(ax + 18, ay); ctx.stroke();

    // IAS & Altimeter dials flanking ADI
    drawDial(54, 62, 34, spdKmh / 900, "IAS KM/H", String(spdKmh));
    drawDial(54, 140, 32, fuelPct / 100, "FUEL %", `${fuelPct}%`, fuelPct < 20 ? "#ff3b30" : "#2de08b");
    drawDial(216, 62, 34, (altM % 1000) / 1000, "ALT M", String(altM));
    drawDial(216, 140, 32, 0.5 + Math.max(-0.5, Math.min(0.5, (p.vy || 0) / 40)), "VSI", `${Math.round(p.vy || 0)}`);

    // Center 4-Engine Soloviev D-30KP N1% Vertical Bar Bank (ENG 1–4)
    ctx.fillStyle = "#0a1012"; ctx.fillRect(262, 18, 126, 156);
    ctx.strokeStyle = "#4d787a"; ctx.lineWidth = 2; ctx.strokeRect(262, 18, 126, 156);
    ctx.fillStyle = "#9ef0e8"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
    ctx.fillText("D-30KP N1% (1-4)", 325, 32);
    for (let e = 0; e < 4; e++) {
      const bx = 274 + e * 28;
      const n1 = Math.round(24 + thr * 76);
      ctx.fillStyle = "#192629"; ctx.fillRect(bx, 42, 18, 92);
      ctx.fillStyle = n1 > 92 ? "#ff4d4d" : "#2de08b";
      const bh = Math.round((n1 / 100) * 92);
      ctx.fillRect(bx, 42 + (92 - bh), 18, bh);
      ctx.fillStyle = "#e2f0ea"; ctx.font = "bold 9px monospace";
      ctx.fillText(`E${e + 1}`, bx + 9, 148);
      ctx.fillText(`${n1}`, bx + 9, 162);
    }

    // Right Annunciator Panel: Gear, Cargo Ramp & Airlift Vehicle Status!
    ctx.fillStyle = "#0a1012"; ctx.fillRect(398, 18, 102, 156);
    ctx.strokeStyle = "#4d787a"; ctx.lineWidth = 2; ctx.strokeRect(398, 18, 102, 156);
    ctx.fillStyle = "#ffd166"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
    ctx.fillText("IL-76MD SYS", 449, 34);
    const pill = (y, txt, on, col) => {
      ctx.fillStyle = on ? col : "#1c2426";
      ctx.fillRect(406, y, 86, 22);
      ctx.fillStyle = on ? "#0a0e10" : "#56686c";
      ctx.font = "bold 9.5px monospace";
      ctx.fillText(txt, 449, y + 15);
    };
    pill(44,  p.gearDown ? "GEAR DOWN" : "GEAR UP", p.gearDown, "#2de08b");
    pill(74,  p.rampOpen ? "RAMP OPEN" : "RAMP SHUT", p.rampOpen, "#ffbe0b");
    pill(104, p.loadedLocalVehicle ? "CARGO LOCKED" : "HOLD EMPTY", !!p.loadedLocalVehicle, "#38bdf8");
    pill(134, p.onGround ? "ON GROUND" : "AIRBORNE", !p.onGround, "#a78bfa");

    dashTex.needsUpdate = true;
  };

  exteriorGroup.add(ckGrp);

  const cockpitRig = {
    isMilitary: false,
    stickPivot,
    throttleLever,
    customUpdate: (p, ctrlRoll, ctrlPitch) => {
      stickPivot.rotation.z = -(ctrlRoll || 0) * 0.42;
      stickPivot.rotation.x = (ctrlPitch || 0) * 0.24;
      throttleLever.rotation.x = -0.35 + (p.throttle || 0) * 0.85;
      drawIl76Dash(p, ctrlPitch, ctrlRoll);
    }
  };

  // Minimal damage visual stubs so shared damage system stays 100% compatible
  const damageVisuals = {};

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
