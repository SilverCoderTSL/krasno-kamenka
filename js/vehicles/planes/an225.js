// ============================================================================
// js/vehicles/planes/an225.js — ANTONOV An-225 "MRIYA" (UR-82060)
// World's Largest Strategic Airlifter — IRL Details:
// 6x Lotarev D-18T high-bypass turbofans (3 per wing), iconic Twin-Boom H-Tail,
// upward-hinged Nose Visor + deploying Nose Cargo Ramp, Buran orbiter dorsal
// hardpoint mounts, 14-wheel twin-row main gear bogies, Antonov white/blue/yellow
// livery, and realistic 6-engine turquoise-slate flight deck!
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

  // Authentic Antonov Airlines UR-82060 White / Cobalt Blue / Sunflower Yellow Livery
  const matBody    = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.26, metalness: 0.24 });
  const matBelly   = new THREE.MeshStandardMaterial({ color: 0xadb7c4, roughness: 0.36, metalness: 0.38 });
  const matBlue    = new THREE.MeshStandardMaterial({ color: 0x0057b7, roughness: 0.30, metalness: 0.32 });
  const matYellow  = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.32, metalness: 0.28 });
  const matDark    = new THREE.MeshStandardMaterial({ color: 0x181d24, roughness: 0.54, metalness: 0.64 });
  const matChrome  = new THREE.MeshStandardMaterial({ color: 0xdce6f2, roughness: 0.16, metalness: 0.92 });
  const matTi      = new THREE.MeshStandardMaterial({ color: 0x56606c, roughness: 0.34, metalness: 0.80 });
  const matTire    = new THREE.MeshLambertMaterial({ color: 0x131519 });
  const matDeck    = new THREE.MeshLambertMaterial({ color: 0x353c42 });
  const matRail    = new THREE.MeshBasicMaterial({ color: 0xffd700 });
  const matCabin   = new THREE.MeshLambertMaterial({ color: 0x424c54, side: THREE.BackSide });
  const matGlass   = new THREE.MeshStandardMaterial({
    color: 0x256fa8, emissive: 0x061d34, emissiveIntensity: 0.36,
    roughness: 0.08, metalness: 0.80, transparent: true, opacity: 0.52, side: THREE.DoubleSide
  });
  const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
  const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
  const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });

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

  const fY = 3.35; // High widebody fuselage centerline
  const fR = 2.95; // Colossal 5.9m wide fuselage (swallows even a PzKpfw-140A4 / T-72B / MAZ-537!)

  // 1. COLOSSAL WIDEBODY FUSELAGE + BURAN ORBITER DORSAL HARDPOINTS!
  const fuseMain = new THREE.Mesh(new THREE.CylinderGeometry(fR, fR, 30.0, 20), matBody);
  fuseMain.rotation.x = Math.PI * 0.5;
  fuseMain.position.set(0, fY, 0.5);
  exteriorGroup.add(fuseMain);

  // Lower metallic belly fairing
  const fuseBelly = new THREE.Mesh(new THREE.CylinderGeometry(fR + 0.03, fR + 0.03, 29.8, 18, 1, true, Math.PI * 0.65, Math.PI * 0.70), matBelly);
  fuseBelly.rotation.x = Math.PI * 0.5;
  fuseBelly.position.set(0, fY, 0.5);
  exteriorGroup.add(fuseBelly);

  // Signature Antonov Blue & Yellow Cheatline Stripes along both flanks!
  for (const sx of [-1, 1]) {
    const bLine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 32.0), matBlue);
    bLine.position.set(sx * (fR + 0.01), fY + 0.12, 0.2);
    exteriorGroup.add(bLine);
    const yLine = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 32.0), matYellow);
    yLine.position.set(sx * (fR + 0.015), fY - 0.24, 0.2);
    exteriorGroup.add(yLine);
  }

  // Upper flight deck hump (real An-225 cockpit sits HIGH above the nose cargo bay!)
  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.75, 11.0), matBody);
  upperDeck.position.set(0, fY + 2.15, 11.2);
  exteriorGroup.add(upperDeck);
  const deckFore = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.35, 3.6), matBody);
  deckFore.position.set(0, fY + 1.85, 17.6);
  deckFore.rotation.x = 0.26;
  exteriorGroup.add(deckFore);

  // High wrap-around 6-pane Antonov flight deck windshield
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.86, 1.35), matGlass);
  windshield.position.set(0, fY + 2.02, 18.6);
  windshield.rotation.x = -0.44;
  exteriorGroup.add(windshield);
  for (const mx of [-1.02, -0.34, 0.34, 1.02]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.90, 0.14), matDark);
    post.position.set(mx, fY + 2.04, 19.12);
    post.rotation.x = -0.44;
    exteriorGroup.add(post);
  }

  // Iconic Dorsal Buran Space-Shuttle Mounting Hardpoints on upper fuselage spine!
  for (const bz of [5.5, -2.5]) {
    for (const bx of [-1.05, 1.05]) {
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 1.35), matBelly);
      mount.position.set(bx, fY + fR + 0.18, bz);
      exteriorGroup.add(mount);
    }
  }

  // Tapered aft tailcone
  const aftCone = new THREE.Mesh(new THREE.CylinderGeometry(fR, 1.05, 14.0, 18), matBody);
  aftCone.rotation.x = Math.PI * 0.5 - 0.08;
  aftCone.position.set(0, fY + 0.72, -21.2);
  exteriorGroup.add(aftCone);

  // Cavernous Illuminated Internal Cargo Hold Deck (sized for ANY truck or MBT!)
  const cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.24, 24.0), matDeck);
  cargoDeck.position.set(0, sp.cargoDeckY || 1.75, 2.5);
  exteriorGroup.add(cargoDeck);
  for (const rx of [-1.85, 1.85]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 23.0), matRail);
    rail.position.set(rx, (sp.cargoDeckY || 1.75) + 0.14, 2.5);
    exteriorGroup.add(rail);
  }
  const cargoBayShell = new THREE.Mesh(new THREE.CylinderGeometry(fR - 0.18, fR - 0.18, 22.0, 16, 1, true), matCabin);
  cargoBayShell.rotation.x = Math.PI * 0.5;
  cargoBayShell.position.set(0, fY, 3.0);
  exteriorGroup.add(cargoBayShell);

  // ANIMATED HINGED UPWARD-OPENING NOSE VISOR + DEPLOYING NOSE CARGO RAMP (Iconic IRL An-225!)
  const noseVisorPivot = new THREE.Group();
  noseVisorPivot.position.set(0, fY + 1.45, 15.6); // hinges upward right below the flight deck!
  const visorCone = new THREE.Mesh(new THREE.CylinderGeometry(1.45, fR, 6.2, 18), matBody);
  visorCone.rotation.x = Math.PI * 0.5;
  visorCone.position.set(0, -1.55, 3.1);
  noseVisorPivot.add(visorCone);
  const visorRadome = new THREE.Mesh(new THREE.SphereGeometry(1.45, 14, 12), matBody);
  visorRadome.scale.set(1.0, 0.94, 1.55);
  visorRadome.position.set(0, -1.62, 6.0);
  noseVisorPivot.add(visorRadome);
  const visorStripeB = new THREE.Mesh(new THREE.CylinderGeometry(1.65, fR + 0.04, 1.4, 16, 1, true), matBlue);
  visorStripeB.rotation.x = Math.PI * 0.5;
  visorStripeB.position.set(0, -1.55, 1.4);
  noseVisorPivot.add(visorStripeB);
  exteriorGroup.add(noseVisorPivot);

  const cargoRampPivot = new THREE.Group();
  cargoRampPivot.position.set(0, sp.cargoDeckY || 1.75, 14.5);
  const noseRamp = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 6.4), matBelly);
  noseRamp.position.set(0, 0.10, 3.2);
  noseRamp.rotation.x = 0.0;
  cargoRampPivot.add(noseRamp);
  for (const sx of [-2.05, 2.05]) {
    const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 6.0), matRail);
    rRail.position.set(sx, 0.30, 3.15);
    cargoRampPivot.add(rRail);
  }
  cargoRampPivot.visible = false; // stowed cleanly inside closed visor, deploys smoothly when visor opens!
  exteriorGroup.add(cargoRampPivot);

  // Massive Twin Main Landing Gear Sponson Fairings
  for (const sx of [-1, 1]) {
    const spon = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.65, 14.8), matBelly);
    spon.position.set(sx * (fR + 0.35), fY - 1.55, -0.8);
    exteriorGroup.add(spon);
  }

  // 2. MASSIVE ANHEDRAL SWEPT HIGH WINGS + 6x LOTAREV D-18T HIGH-BYPASS TURBOFANS!
  for (const sx of [-1, 1]) {
    const wGrp = new THREE.Group();
    const wArr = sx > 0 ? wingMeshesL : wingMeshesR;

    const wIn = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.68, 6.8), matBody);
    wIn.position.set(sx * 8.4, fY + 2.05, 2.2);
    wIn.rotation.set(0, -sx * 0.34, -sx * 0.055);
    wGrp.add(wIn);

    const wOut = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.42, 4.0), matBody);
    wOut.position.set(sx * 20.2, fY + 1.25, -2.6);
    wOut.rotation.set(0, -sx * 0.38, -sx * 0.065);
    wGrp.add(wOut);

    const slat = new THREE.Mesh(new THREE.BoxGeometry(24.5, 0.22, 0.45), matChrome);
    slat.position.set(sx * 14.5, fY + 1.68, 2.4);
    slat.rotation.set(0, -sx * 0.36, -sx * 0.06);
    wGrp.add(slat);

    // Articulated aileron
    const ail = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.18, 0.95), matBelly);
    ail.position.set(sx * 21.5, fY + 1.15, -5.0);
    ail.rotation.y = -sx * 0.38;
    wGrp.add(ail);
    ailerons.push({ mesh: ail, side: sx });

    const nLight = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), sx > 0 ? matRedL : matGrnL);
    nLight.position.set(sx * 26.8, fY + 0.85, -4.6);
    navLightsGroup.add(nLight);

    // 3x HUGE LOTAREV D-18T TURBOFANS PER WING (6 TOTAL — SIGNATURE AN-225!)
    for (const eng of [
      { ex: 6.8,  ey: fY + 0.40, ez: 4.5 },
      { ex: 11.8, ey: fY + 0.05, ez: 2.5 },
      { ex: 16.8, ey: fY - 0.32, ez: 0.5 }
    ]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.45, 3.0), matBelly);
      pylon.position.set(sx * eng.ex, eng.ey + 1.05, eng.ez - 0.35);
      wGrp.add(pylon);

      const nac = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.92, 5.2, 14), matBody);
      nac.rotation.x = Math.PI * 0.5;
      nac.position.set(sx * eng.ex, eng.ey, eng.ez);
      wGrp.add(nac);

      const nacStripe = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.01, 0.85, 14), matBlue);
      nacStripe.rotation.x = Math.PI * 0.5;
      nacStripe.position.set(sx * eng.ex, eng.ey, eng.ez + 0.6);
      wGrp.add(nacStripe);

      const lip = new THREE.Mesh(new THREE.TorusGeometry(1.01, 0.14, 8, 16), matChrome);
      lip.position.set(sx * eng.ex, eng.ey, eng.ez + 2.58);
      wGrp.add(lip);

      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.16, 12), matTi);
      fan.rotation.x = Math.PI * 0.5;
      fan.position.set(sx * eng.ex, eng.ey, eng.ez + 2.2);
      wGrp.add(fan);
      props.push(fan);

      const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.56, 1.2, 12), matDark);
      noz.rotation.x = Math.PI * 0.5;
      noz.position.set(sx * eng.ex, eng.ey, eng.ez - 2.95);
      wGrp.add(noz);
    }

    exteriorGroup.add(wGrp);
    wArr.push(wGrp);
  }

  // 3. ICONIC TWIN-BOOM H-TAIL (Wide horizontal stabilizer + HUGE twin vertical fins at tips!)
  const tailGrp = new THREE.Group();
  for (const sx of [-1, 1]) {
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.42, 3.6), matBody);
    hStab.position.set(sx * 5.1, fY + 2.35, -24.2);
    hStab.rotation.y = -sx * 0.22;
    tailGrp.add(hStab);

    const elev = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.18, 0.92), matBelly);
    elev.position.set(sx * 4.8, fY + 2.32, -26.2);
    elev.rotation.y = -sx * 0.22;
    tailGrp.add(elev);
    elevators.push(elev);

    // Massive Twin Vertical Stabilizers at Stabilizer Tips (the unmistakable An-225 silhouette!)
    const finX = sx * 9.8;
    const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 8.2, 5.0), matBody);
    vFin.position.set(finX, fY + 5.3, -25.4);
    vFin.rotation.x = -0.38;
    tailGrp.add(vFin);

    // Ukrainian Blue & Yellow Stripes on both twin tails!
    const tBlue = new THREE.Mesh(new THREE.BoxGeometry(0.60, 1.15, 4.6), matBlue);
    tBlue.position.set(finX, fY + 6.9, -26.0);
    tBlue.rotation.x = -0.38;
    tailGrp.add(tBlue);
    const tYel = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.85, 4.6), matYellow);
    tYel.position.set(finX, fY + 5.9, -25.6);
    tYel.rotation.x = -0.38;
    tailGrp.add(tYel);

    const rud = new THREE.Mesh(new THREE.BoxGeometry(0.34, 6.8, 1.45), matBelly);
    rud.position.set(finX, fY + 5.2, -28.1);
    rud.rotation.x = -0.38;
    tailGrp.add(rud);
    rudders.push(rud);
  }
  const tailStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), matWhtL);
  tailStrobe.position.set(0, fY + 2.8, -26.8);
  navLightsGroup.add(tailStrobe);

  exteriorGroup.add(tailGrp);
  tailMeshes.push(tailGrp);

  // 4. ICONIC 14-WHEEL TWIN-ROW MAIN GEAR BOGIES + TWIN-STRUT NOSE GEAR!
  const addMultiBogie = (gx, gz, rows, role) => {
    const legGrp = new THREE.Group();
    for (let r = 0; r < rows; r++) {
      const wz = gz + (r - (rows - 1) * 0.5) * 1.65;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 2.2, 8), matChrome);
      strut.position.set(gx, 1.45, wz);
      legGrp.add(strut);
      for (const wx of [-0.46, 0.46]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.40, 12), matTire);
        wheel.rotation.z = Math.PI * 0.5;
        wheel.position.set(gx + wx, 0.62, wz);
        legGrp.add(wheel);
      }
    }
    gearGroup.add(legGrp);
    gearLegs.push({ lowerGrp: legGrp, role, baseY: 0, travel: 0.55 });
  };
  addMultiBogie(-1.05, 13.8, 1, "nose");
  addMultiBogie( 1.05, 13.8, 1, "nose");
  addMultiBogie(-3.45, -1.0, 5, "left");
  addMultiBogie( 3.45, -1.0, 5, "right");

  // 5. REALISTIC 6-ENGINE ANTONOV An-225 MRIYA UPPER-DECK FLIGHT DECK!
  const cockpitEye = { x: 0.68, y: fY + 2.02, z: 17.15 };
  const ckGrp = new THREE.Group();
  const matAntPanel = new THREE.MeshLambertMaterial({ color: 0x356b73 });
  const matGlare = new THREE.MeshLambertMaterial({ color: 0x14181d });

  const mainDash = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.68, 0.65), matAntPanel);
  mainDash.position.set(0, fY + 1.48, 18.25);
  ckGrp.add(mainDash);
  const glareShield = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.12, 0.74), matGlare);
  glareShield.position.set(0, fY + 1.85, 18.22);
  ckGrp.add(glareShield);
  const centerPed = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 1.15), matAntPanel);
  centerPed.position.set(0, fY + 1.12, 17.65);
  ckGrp.add(centerPed);

  // Iconic 6-Lever An-225 Throttle Quadrant (ENG 1–6!)
  const throttleLever = new THREE.Group();
  throttleLever.position.set(0, fY + 1.42, 17.80);
  for (let ei = 0; ei < 6; ei++) {
    const lx = -0.25 + ei * 0.10;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 6), matChrome);
    stem.position.set(lx, 0.12, 0);
    throttleLever.add(stem);
    const knob = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.036, 0.050), matDark);
    knob.position.set(lx, 0.24, 0);
    throttleLever.add(knob);
  }
  ckGrp.add(throttleLever);

  // Pilot Control Yoke
  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.68, fY + 1.32, 17.72);
  const yokeCol = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.030, 0.38, 8), matDark);
  yokeCol.position.y = 0.18; stickPivot.add(yokeCol);
  const yokeBar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 12, Math.PI * 1.25), matDark);
  yokeBar.position.set(0, 0.34, -0.02); yokeBar.rotation.z = Math.PI * 0.875; stickPivot.add(yokeBar);
  ckGrp.add(stickPivot);

  const overhead = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.82), matAntPanel);
  overhead.position.set(0, fY + 2.65, 17.75);
  overhead.rotation.x = 0.32;
  ckGrp.add(overhead);

  // LIVE 512x192 ANTONOV An-225 6-ENGINE FLIGHT INSTRUMENT CANVAS!
  const dashCv = document.createElement("canvas");
  dashCv.width = 512; dashCv.height = 192;
  const dCtx = dashCv.getContext("2d");
  const dashTex = new THREE.CanvasTexture(dashCv);
  dashTex.generateMipmaps = false; dashTex.minFilter = THREE.LinearFilter;
  const dashPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.82, 0.58), new THREE.MeshBasicMaterial({ map: dashTex }));
  dashPlane.position.set(0, fY + 1.54, 17.90);
  dashPlane.rotation.y = Math.PI;
  ckGrp.add(dashPlane);

  const drawAn225Dash = (p) => {
    const ctx = dCtx;
    ctx.fillStyle = "#24545c"; ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = "#0e1a1e"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 508, 188);

    const drawDial = (cx, cy, r, frac, lbl, val, col = "#ffd700") => {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#090d10"; ctx.fill();
      ctx.strokeStyle = "#54767d"; ctx.lineWidth = 2.4; ctx.stroke();
      const a = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
      ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = "#f2f7fa"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(val, cx, cy + 16);
      ctx.fillStyle = "#9ad8e0"; ctx.font = "bold 8px monospace";
      ctx.fillText(lbl, cx, cy - r + 14);
    };

    const spdKmh = Math.round(p.speedKmh || 0);
    const altM = Math.round(Math.max(0, p.agl || 0));
    const thr = Math.max(0, Math.min(1, p.throttle || 0));
    const fuelPct = Math.round(((p.fuel || 0) / Math.max(1, p.fuelCapacity || 48000)) * 100);

    // Artificial Horizon (ADI)
    const ax = 122, ay = 86, ar = 42;
    ctx.save();
    ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.clip();
    ctx.translate(ax, ay);
    ctx.rotate(-(p.roll || 0));
    const pOff = Math.max(-30, Math.min(30, (p.pitch || 0) * 55));
    ctx.fillStyle = "#0057b7"; ctx.fillRect(-58, -58 + pOff, 116, 58);
    ctx.fillStyle = "#704220"; ctx.fillRect(-58, pOff, 116, 58);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-46, pOff); ctx.lineTo(46, pOff); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2);
    ctx.strokeStyle = "#10181b"; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = "#ffd700"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ax - 18, ay); ctx.lineTo(ax - 5, ay); ctx.lineTo(ax, ay + 5); ctx.lineTo(ax + 5, ay); ctx.lineTo(ax + 18, ay); ctx.stroke();

    drawDial(48, 60, 32, spdKmh / 900, "IAS KM/H", String(spdKmh));
    drawDial(48, 138, 30, fuelPct / 100, "FUEL %", `${fuelPct}%`, fuelPct < 20 ? "#ff3b30" : "#2de08b");
    drawDial(196, 60, 32, (altM % 1000) / 1000, "ALT M", String(altM));
    drawDial(196, 138, 30, 0.5 + Math.max(-0.5, Math.min(0.5, (p.vy || 0) / 40)), "VSI", `${Math.round(p.vy || 0)}`);

    // Center 6-ENGINE LOTAREV D-18T N1% BANK (ENG 1–6!)
    ctx.fillStyle = "#080f12"; ctx.fillRect(238, 16, 158, 160);
    ctx.strokeStyle = "#ffd700"; ctx.lineWidth = 1.8; ctx.strokeRect(238, 16, 158, 160);
    ctx.fillStyle = "#ffd700"; ctx.font = "bold 9.5px monospace"; ctx.textAlign = "center";
    ctx.fillText("AN-225 D-18T N1% (1-6)", 317, 30);
    for (let e = 0; e < 6; e++) {
      const bx = 247 + e * 24;
      const n1 = Math.round(22 + thr * 78);
      ctx.fillStyle = "#172429"; ctx.fillRect(bx, 40, 16, 94);
      ctx.fillStyle = n1 > 92 ? "#ff4d4d" : "#00e5ff";
      const bh = Math.round((n1 / 100) * 94);
      ctx.fillRect(bx, 40 + (94 - bh), 16, bh);
      ctx.fillStyle = "#e8f4f8"; ctx.font = "bold 8.5px monospace";
      ctx.fillText(`${e + 1}`, bx + 8, 148);
      ctx.fillText(`${n1}`, bx + 8, 162);
    }

    // Right Annunciator Panel: UR-82060 Nose Visor, Gear & Airlift Status
    ctx.fillStyle = "#080f12"; ctx.fillRect(404, 16, 98, 160);
    ctx.strokeStyle = "#4d7882"; ctx.lineWidth = 1.8; ctx.strokeRect(404, 16, 98, 160);
    ctx.fillStyle = "#ffd700"; ctx.font = "bold 9.5px monospace"; ctx.textAlign = "center";
    ctx.fillText("UR-82060", 453, 32);
    const pill = (y, txt, on, col) => {
      ctx.fillStyle = on ? col : "#1a2226";
      ctx.fillRect(411, y, 84, 22);
      ctx.fillStyle = on ? "#080d10" : "#56686c";
      ctx.font = "bold 9px monospace";
      ctx.fillText(txt, 453, y + 15);
    };
    pill(42,  p.gearDown ? "14-WHL DN" : "GEAR UP", p.gearDown, "#2de08b");
    pill(72,  p.rampOpen ? "VISOR OPEN" : "VISOR SHUT", p.rampOpen, "#ffd700");
    pill(102, p.loadedLocalVehicle ? "VEH LOCKED" : "BAY EMPTY", !!p.loadedLocalVehicle, "#38bdf8");
    pill(132, p.onGround ? "RUNWAY" : "AIRBORNE", !p.onGround, "#a78bfa");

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
      drawAn225Dash(p);
    }
  };

  const damageVisuals = {};

  root.userData = {
    exteriorGroup, internalGroup, props, afterburners, vtolNozzles, vtolDoors,
    ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals,
    xrayRotors, xrayLiftFans, xrayHotCores, gearGroup, navLightsGroup,
    pilotBodyMeshes, cockpitRig, cockpitEye, cockpitTier: 2, moduleXrayMats,
    wingMeshesL, wingMeshesR, tailMeshes, damageVisuals,
    cargoRampPivot, noseVisorPivot,
    canopyGlassMat: matGlass,
    canopyBaseOpacity: matGlass.opacity
  };
  return root;
};
