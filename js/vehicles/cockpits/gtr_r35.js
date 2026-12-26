// ============================================================================
// js/vehicles/cockpits/gtr_r35.js
// GT-R R35 NISMO Full Custom Cockpit, Cluster & Live Polyphony Digital MFD
// ============================================================================
(function() {
  function createGtrGaugeCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const drawGtrDial = (cx, cy, r, frac, ticks, valText, unitText, isNismoTach) => {
      ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
      ctx.fillStyle = "#1b1e24"; ctx.fill();
      ctx.strokeStyle = isNismoTach ? "#d91e26" : "#6c7684"; ctx.lineWidth = 2.2; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.fillStyle = isNismoTach ? "#6e0f17" : "#0b0d12"; ctx.fill();

      const startA = Math.PI * 0.78, endA = Math.PI * 2.22, span = endA - startA;
      if (isNismoTach) {
        const redA = startA + span * (7000 / 9000);
        ctx.beginPath(); ctx.arc(cx, cy, r - 4, redA, endA);
        ctx.strokeStyle = "#ff2a38"; ctx.lineWidth = 5; ctx.stroke();
      }
      for (let i = 0; i <= ticks; i++) {
        const a = startA + span * (i / ticks);
        const major = (i % 2 === 0);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - (major ? 10 : 6)), cy + Math.sin(a) * (r - (major ? 10 : 6)));
        ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
        ctx.strokeStyle = (isNismoTach && i >= ticks - 2) ? "#ffbe0b" : "#f4f7fb";
        ctx.lineWidth = major ? 2.0 : 1.1;
        ctx.stroke();
      }
      const ang = startA + span * Math.max(0, Math.min(1, frac));
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 7, cy - Math.sin(ang) * 7);
      ctx.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6));
      ctx.strokeStyle = isNismoTach ? "#ffffff" : "#ff3b30"; ctx.lineWidth = 2.8; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#181a1f"; ctx.fill();
      ctx.strokeStyle = "#d91e26"; ctx.lineWidth = 1.4; ctx.stroke();

      ctx.fillStyle = "#ffffff"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
      ctx.fillText(valText, cx, cy + 22);
      ctx.fillStyle = isNismoTach ? "#ffd6d8" : "#9aa6b8"; ctx.font = "bold 7.5px monospace";
      ctx.fillText(unitText, cx, cy + 32);
    };

    const draw = (st) => {
      ctx.fillStyle = "#080a0e"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#c81d25"; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 380, 124);

      if (st.empGlitch > 0) {
        drawGtrDial(84, 72, 48, Math.random(), 10, "ERR", "KM/H", false);
        drawGtrDial(300, 72, 48, Math.random(), 9, "ERR", "NISMO RPM", true);
        ctx.fillStyle = "#ff2a4a"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
        ctx.fillText("ATTESA FAULT", 192, 68);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 900;
      const rpmFrac = Math.min(1, rpm / 9000);
      const spdKmh = Math.round(st.speedKmh || 0);
      const spdFrac = Math.min(1, spdKmh / 340);
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      const tempF = Math.max(0.1, Math.min(1, ((st.coolantTemp || 88) - 40) / 90));
      const boostBar = Math.max(0, (st.boostPsi !== undefined ? st.boostPsi / 14.5 : (rpmFrac - 0.25) * 2.1));

      for (let i = 0; i < 7; i++) {
        const lit = rpmFrac >= 0.56 + i * 0.055;
        ctx.fillStyle = lit ? (i >= 5 ? "#ff1f33" : (i >= 3 ? "#ffbe0b" : "#2de08b")) : "#1b2028";
        ctx.fillRect(138 + i * 16, 6, 12, 6);
      }

      drawGtrDial(78, 72, 49, spdFrac, 10, String(spdKmh), "KM/H", false);
      drawGtrDial(306, 72, 49, rpmFrac, 9, (rpm / 1000).toFixed(1), "NISMO x1000", true);

      ctx.fillStyle = "#0e1420"; ctx.fillRect(140, 17, 104, 102);
      ctx.strokeStyle = "#2b4263"; ctx.lineWidth = 1.4; ctx.strokeRect(140, 17, 104, 102);
      ctx.fillStyle = "#ff2e3b"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText("GT-R // R-MODE", 192, 28);

      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));
      ctx.fillStyle = rpm >= 7400 ? "#ff2a38" : "#ffbe0b";
      ctx.font = "bold 30px monospace";
      ctx.fillText(gTxt, 192, 58);

      ctx.fillStyle = "#8ecae6"; ctx.font = "bold 8px monospace"; ctx.textAlign = "left";
      ctx.fillText(`BST +${boostBar.toFixed(1)}B`, 146, 73);
      ctx.fillStyle = "#182436"; ctx.fillRect(146, 76, 92, 7);
      ctx.fillStyle = boostBar > 1.2 ? "#ff4d4d" : "#00e5ff";
      ctx.fillRect(146, 76, Math.round(92 * Math.min(1, boostBar / 1.6)), 7);

      ctx.fillStyle = "#a3b5cc"; ctx.font = "bold 7.5px monospace";
      ctx.fillText("FUEL", 146, 95); ctx.fillText("TEMP", 196, 95);
      ctx.fillStyle = "#1a222d"; ctx.fillRect(146, 98, 42, 6); ctx.fillRect(196, 98, 42, 6);
      ctx.fillStyle = fuelF < 0.2 ? "#ff2a4a" : "#2de08b"; ctx.fillRect(146, 98, Math.round(42 * fuelF), 6);
      ctx.fillStyle = tempF > 0.8 ? "#ff2a4a" : "#ff9f43"; ctx.fillRect(196, 98, Math.round(42 * tempF), 6);

      ctx.fillStyle = "#5a7290"; ctx.font = "bold 7px monospace"; ctx.textAlign = "center";
      ctx.fillText("ATTESA E-TS PRO", 192, 114);
      tex.needsUpdate = true;
    };
    draw({ rpm: 900, speedKmh: 0, gear: 1, coolantTemp: 88, fuelFrac: 1 });
    return { tex, draw };
  }

  function createPolyphonyMfdCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 144;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const drawMiniPod = (cx, cy, r, frac, label, valTxt, color) => {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#0e1522"; ctx.fill();
      ctx.strokeStyle = "#2b3b52"; ctx.lineWidth = 2; ctx.stroke();

      const sA = Math.PI * 0.78, eA = Math.PI * 2.22;
      ctx.beginPath(); ctx.arc(cx, cy, r - 4, sA, eA);
      ctx.strokeStyle = "#1c2838"; ctx.lineWidth = 4; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, r - 4, sA, sA + (eA - sA) * Math.max(0.02, Math.min(1, frac)));
      ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke();

      ctx.fillStyle = "#f1f5f9"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
      ctx.fillText(valTxt, cx, cy + 4);
      ctx.fillStyle = "#94a3b8"; ctx.font = "bold 8px monospace";
      ctx.fillText(label, cx, cy + 19);
    };

    const draw = (st) => {
      ctx.fillStyle = "#080d14"; ctx.fillRect(0, 0, 256, 144);
      ctx.strokeStyle = "#c81d25"; ctx.lineWidth = 3; ctx.strokeRect(3, 3, 250, 138);

      // Top header bar
      ctx.fillStyle = "#111b2a"; ctx.fillRect(6, 6, 244, 22);
      ctx.fillStyle = "#e11d2a"; ctx.fillRect(10, 10, 48, 14);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText("GT-R", 34, 20);
      ctx.fillStyle = "#38bdf8"; ctx.font = "bold 10px monospace"; ctx.textAlign = "left";
      ctx.fillText("VR38DETT TELEMETRY // R-MODE", 66, 20);

      const rpm = st.rpm || 900;
      const boostBar = Math.max(0, st.boostPsi !== undefined ? st.boostPsi / 14.5 : Math.max(0, (rpm / 9000 - 0.25) * 1.9));
      const tempC = Math.round(st.coolantTemp || 88);
      const torqueFront = Math.min(50, Math.round(Math.max(0, (st.speedKmh || 0) > 4 ? (rpm / 9000) * 42 : 0)));

      drawMiniPod(48, 70, 30, Math.min(1, boostBar / 1.8), "BOOST", `${boostBar.toFixed(1)}B`, boostBar > 1.25 ? "#ff3b5c" : "#00e5ff");
      drawMiniPod(128, 70, 30, Math.min(1, Math.max(0, (tempC - 40) / 90)), "OIL/H2O", `${tempC}°C`, tempC > 108 ? "#ff3b5c" : "#ffbe0b");
      drawMiniPod(208, 70, 30, torqueFront / 50, "AWD FRT", `${torqueFront}%`, "#2de08b");

      // Bottom ATTESA torque split bar
      ctx.fillStyle = "#94a3b8"; ctx.font = "bold 8.5px monospace"; ctx.textAlign = "left";
      ctx.fillText("ATTESA E-TS SPLIT", 14, 118);
      ctx.textAlign = "right";
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(`F:${torqueFront}% / R:${100 - torqueFront}%`, 242, 118);
      ctx.fillStyle = "#162030"; ctx.fillRect(14, 123, 228, 9);
      const splitW = Math.round(228 * (torqueFront / 100));
      ctx.fillStyle = "#00e5ff"; ctx.fillRect(14, 123, splitW, 9);
      ctx.fillStyle = "#e11d2a"; ctx.fillRect(14 + splitW, 123, 228 - splitW, 9);

      tex.needsUpdate = true;
    };
    draw({ rpm: 900, speedKmh: 0, coolantTemp: 88, boostPsi: 0 });
    return { tex, draw };
  }

  KK.CockpitBuilder.registerCustomCockpit("gtr_r35", {
    floorColor: 0x101318,
    driverSeatOffset: 0.10,
    gaugeInterval: 0.10,
    eyeY: (cfg) => cfg.roofY - 0.155,
    createGauge: createGtrGaugeCanvas,

    buildInterior(cCtx) {
      const { isLocal, cfg, zC, yF, w, drvX, pasX, dashZ, dashY, cockpitGrp } = cCtx;
      const matAlcan     = new THREE.MeshLambertMaterial({ color: 0x13161c });
      const matCarbon    = new THREE.MeshLambertMaterial({ color: 0x1e222b });
      const matBrushedAl = new THREE.MeshLambertMaterial({ color: 0x9aa4b2 });
      const matGunmetal  = new THREE.MeshLambertMaterial({ color: 0x454d59 });
      const matNismoRed  = new THREE.MeshLambertMaterial({ color: 0xc81822 });
      const matRedGlow   = new THREE.MeshBasicMaterial({ color: 0xff2233 });
      const gtrShiftLedMat = new THREE.MeshBasicMaterial({ color: 0x241418 });

      // 1. Sculpted R35 Alcantara Dashboard with Carbon Upper Cowl & Red Stitch
      const nDashY = dashY - 0.068;
      const nDashZ = dashZ - 0.04;
      const dashBase = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.135, 0.22), matAlcan);
      dashBase.position.set(0, nDashY, nDashZ + 0.08); cockpitGrp.add(dashBase);
      const dashCowl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, 0.026, 0.20), matCarbon);
      dashCowl.position.set(0, nDashY + 0.070, nDashZ + 0.07); cockpitGrp.add(dashCowl);
      const redStitch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, 0.011, 0.014), matNismoRed);
      redStitch.position.set(0, nDashY + 0.058, nDashZ - 0.032); cockpitGrp.add(redStitch);

      // Driver-Side Sculpted Gauge Binnacle + Shift LED Bar
      const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.145, 0.14), matAlcan);
      binnacle.position.set(drvX, nDashY + 0.120, nDashZ + 0.01); cockpitGrp.add(binnacle);
      const hoodLip = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.016, 0.065), matCarbon);
      hoodLip.position.set(drvX, nDashY + 0.194, nDashZ - 0.045); cockpitGrp.add(hoodLip);
      const shiftBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.013, 0.015), gtrShiftLedMat);
      shiftBar.position.set(drvX, nDashY + 0.205, nDashZ - 0.068); cockpitGrp.add(shiftBar);

      let gaugeSys = null;
      if (isLocal) {
        gaugeSys = createGtrGaugeCanvas();
        const gPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.455, 0.130), new THREE.MeshBasicMaterial({ map: gaugeSys.tex }));
        gPlane.position.set(drvX, nDashY + 0.122, nDashZ - 0.064);
        gPlane.rotation.y = Math.PI; gPlane.rotation.x = 0.07;
        cockpitGrp.add(gPlane);
      }

      // 2. Recessed Center Polyphony Digital MFD Pod + Flanking Round Turbine Vents
      const mfdBezel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.165, 0.045), matCarbon);
      mfdBezel.position.set(0, nDashY + 0.142, nDashZ + 0.038);
      mfdBezel.rotation.x = 0.08; cockpitGrp.add(mfdBezel);
      const mfdTrim = new THREE.Mesh(new THREE.BoxGeometry(0.292, 0.014, 0.052), matNismoRed);
      mfdTrim.position.set(0, 0.086, 0); mfdBezel.add(mfdTrim);

      let mfdSys = null;
      if (isLocal) {
        mfdSys = createPolyphonyMfdCanvas();
        const mfdScr = new THREE.Mesh(new THREE.PlaneGeometry(0.252, 0.140), new THREE.MeshBasicMaterial({ map: mfdSys.tex }));
        mfdScr.position.set(0, 0, -0.024); mfdScr.rotation.y = Math.PI;
        mfdBezel.add(mfdScr);
      }

      // Flush metallic turbine air vents (zero clipping!)
      for (const vx of [-0.195, 0.195]) {
        const ventRing = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.006, 8, 16), matBrushedAl);
        ventRing.position.set(vx, nDashY + 0.030, nDashZ - 0.036); cockpitGrp.add(ventRing);
        const ventCore = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 12), matAlcan);
        ventCore.rotation.x = Math.PI / 2;
        ventCore.position.set(vx, nDashY + 0.030, nDashZ - 0.032); cockpitGrp.add(ventCore);
      }

      // 3. Carbon Center Tunnel & Angled R35 R-Mode Waterfall Console
      const tunnel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 1.08), matAlcan);
      tunnel.position.set(0, yF + 0.105, zC + 0.08); cockpitGrp.add(tunnel);
      const consoleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.020, 0.78), matCarbon);
      consoleTrim.position.set(0, yF + 0.212, zC + 0.08); cockpitGrp.add(consoleTrim);

      const waterfall = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.29, 0.050), matGunmetal);
      waterfall.position.set(0, yF + 0.285, dashZ - 0.06);
      waterfall.rotation.x = 0.40; cockpitGrp.add(waterfall);

      const wfCv = document.createElement("canvas");
      wfCv.width = 256; wfCv.height = 256;
      const wctx = wfCv.getContext("2d");
      wctx.fillStyle = "#141820"; wctx.fillRect(0, 0, 256, 256);
      wctx.strokeStyle = "#3a4454"; wctx.lineWidth = 4; wctx.strokeRect(4, 4, 248, 248);
      // Iconic 3 GT-R Setup Switches (TRANS / SUSP / VDC-R)
      const swLbls = ["TRANS", "SUSP", "VDC-R"];
      for (let k = 0; k < 3; k++) {
        const sx = 22 + k * 74;
        wctx.fillStyle = "#0a0e15"; wctx.fillRect(sx, 16, 64, 62);
        wctx.strokeStyle = "#c81822"; wctx.lineWidth = 2; wctx.strokeRect(sx, 16, 64, 62);
        wctx.fillStyle = "#ff2e3b"; wctx.font = "bold 12px monospace"; wctx.textAlign = "center";
        wctx.fillText("R", sx + 32, 34);
        wctx.fillStyle = "#e2e8f0"; wctx.font = "bold 11px monospace";
        wctx.fillText(swLbls[k], sx + 32, 66);
      }
      // Dual-zone Climate & Bose Audio block
      wctx.fillStyle = "#0c1118"; wctx.fillRect(18, 96, 220, 46);
      wctx.fillStyle = "#ff9f43"; wctx.font = "bold 15px monospace"; wctx.textAlign = "center";
      wctx.fillText("20.5°C  AUTO  20.5°C", 128, 125);
      for (let k = 0; k < 3; k++) {
        wctx.beginPath(); wctx.arc(54 + k * 74, 186, 18, 0, Math.PI * 2);
        wctx.fillStyle = "#262c36"; wctx.fill();
        wctx.strokeStyle = "#aeb8c4"; wctx.lineWidth = 3; wctx.stroke();
      }
      wctx.fillStyle = "#94a3b8"; wctx.font = "bold 10px monospace";
      wctx.fillText("NISMO // TAKUMI BUILT", 128, 236);
      const wfFace = new THREE.Mesh(new THREE.PlaneGeometry(0.248, 0.268), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(wfCv) }));
      wfFace.position.set(0, 0, -0.027); wfFace.rotation.y = Math.PI;
      waterfall.add(wfFace);

      // Iconic Red Push-Button ENGINE START on the Carbon Center Console (cleanly visible!)
      const startBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.012, 16), matBrushedAl);
      startBezel.position.set(0, yF + 0.226, zC + 0.30); cockpitGrp.add(startBezel);
      const startBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.018, 16), matRedGlow);
      startBtn.position.set(0, yF + 0.230, zC + 0.30); cockpitGrp.add(startBtn);

      // Short GR6 Dual-Clutch Shifter + Carbon Gate
      const gatePlate = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.012, 0.155), matBrushedAl);
      gatePlate.position.set(0, yF + 0.224, zC + 0.14); cockpitGrp.add(gatePlate);
      const shiftBoot = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.068, 8), matAlcan);
      shiftBoot.position.set(0, yF + 0.252, zC + 0.14); cockpitGrp.add(shiftBoot);
      const shifterPivot = new THREE.Group();
      shifterPivot.position.set(0, yF + 0.220, zC + 0.14);
      const shifterStick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.125, 8), matGunmetal);
      shifterStick.position.set(0, 0.062, 0); shifterPivot.add(shifterStick);
      const dctKnob = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.064, 0.052), matAlcan);
      dctKnob.position.set(0, 0.138, 0); shifterPivot.add(dctKnob);
      const dctCap = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.014, 0.044), matNismoRed);
      dctCap.position.set(0, 0.172, 0); shifterPivot.add(dctCap);
      cockpitGrp.add(shifterPivot);

      // Takumi Builder Plaque behind shifter
      const plCv = document.createElement("canvas");
      plCv.width = 256; plCv.height = 96;
      const plCtx = plCv.getContext("2d");
      plCtx.fillStyle = "#181d25"; plCtx.fillRect(0, 0, 256, 96);
      plCtx.strokeStyle = "#9aa4b2"; plCtx.lineWidth = 5; plCtx.strokeRect(4, 4, 248, 88);
      plCtx.fillStyle = "#c81822"; plCtx.fillRect(12, 12, 232, 24);
      plCtx.fillStyle = "#ffffff"; plCtx.font = "900 16px monospace"; plCtx.textAlign = "center";
      plCtx.fillText("GT-R R35 NISMO", 128, 30);
      plCtx.fillStyle = "#e2e8f0"; plCtx.font = "bold 15px monospace";
      plCtx.fillText("VR38DETT // TAKUMI", 128, 68);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.054), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(plCv) }));
      plaque.rotation.set(-Math.PI / 2, 0, Math.PI);
      plaque.position.set(0, yF + 0.226, zC - 0.04); cockpitGrp.add(plaque);

      // 4. Drilled Brushed-Aluminum Racing Pedals
      for (let p = 0; p < 2; p++) {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.088, 0.014), matBrushedAl);
        ped.position.set(drvX - 0.06 + p * 0.115, yF + 0.10, dashZ + 0.08);
        ped.rotation.x = -0.34; cockpitGrp.add(ped);
      }

      // 5. Carbon Interior Door Cards with Red Alcantara Armrests & Silver Handles
      for (const sx of [-1, 1]) {
        const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.31, 1.16), matCarbon);
        doorCard.position.set(sx * (w * 0.45), yF + 0.20, zC + 0.02); cockpitGrp.add(doorCard);
        const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.054, 0.64), matNismoRed);
        armRest.position.set(sx * (w * 0.43), yF + 0.22, zC - 0.02); cockpitGrp.add(armRest);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.026, 0.10), matBrushedAl);
        handle.position.set(sx * (w * 0.415), yF + 0.28, zC + 0.22); cockpitGrp.add(handle);
      }

      // 6. Frameless Rearview Mirror & Passenger Knee Bolster
      const mirrorStalk = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.055, 0.016), matGunmetal);
      mirrorStalk.position.set(0, cfg.roofY - 0.058, 0.085); cockpitGrp.add(mirrorStalk);
      const rearMirror = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.044, 0.020), matAlcan);
      rearMirror.position.set(0, cfg.roofY - 0.092, 0.072); cockpitGrp.add(rearMirror);
      const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.180, 0.035), new THREE.MeshBasicMaterial({ color: 0x7ea6be }));
      mirrorGlass.rotation.y = Math.PI; mirrorGlass.position.set(0, cfg.roofY - 0.092, 0.060); cockpitGrp.add(mirrorGlass);

      const pasBolster = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.052, 0.095), matNismoRed);
      pasBolster.position.set(pasX, dashY - 0.07, dashZ - 0.02); cockpitGrp.add(pasBolster);

      let _mfdAccum = 0;
      return {
        gaugeSys,
        shifterPivot,
        onUpdate(dt, state) {
          const r = state.rpm || 0;
          if (r >= 7600) gtrShiftLedMat.color.setHex(0xff1728);
          else if (r >= 5800) gtrShiftLedMat.color.setHex(0xffbe0b);
          else if (r >= 4200) gtrShiftLedMat.color.setHex(0x2de08b);
          else gtrShiftLedMat.color.setHex(0x241418);
          if (mfdSys) {
            _mfdAccum += dt;
            if (_mfdAccum >= 0.16) {
              _mfdAccum = 0;
              mfdSys.draw(state);
            }
          }
        }
      };
    },

    buildWheel(cCtx) {
      const { drvX, dashY, dashZ, cockpitGrp, matWheelRim, matDash } = cCtx;
      const steerRadius = 0.144;
      const steerColumn = new THREE.Group();
      steerColumn.position.set(drvX, dashY - 0.09, dashZ - 0.21);
      steerColumn.rotation.x = 0.24;
      cockpitGrp.add(steerColumn);

      // Column-mounted magnesium DCT paddle shifters (behind wheel)
      const matPaddle = new THREE.MeshLambertMaterial({ color: 0xbac3cf });
      for (const sx of [-1, 1]) {
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.085, 0.008), matPaddle);
        pad.position.set(sx * 0.095, 0.015, 0.028);
        pad.rotation.z = sx * -0.14;
        steerColumn.add(pad);
      }

      const steerPivot = new THREE.Group();
      steerColumn.add(steerPivot);
      const rimTube = 0.020;
      steerPivot.add(new THREE.Mesh(new THREE.TorusGeometry(steerRadius, rimTube, 8, 24), matWheelRim));
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.050, 0.038, 14), matDash);
      hub.rotation.x = Math.PI / 2; steerPivot.add(hub);

      const matNismoRed = new THREE.MeshLambertMaterial({ color: 0xd91822 });
      const matSilverSpk = new THREE.MeshLambertMaterial({ color: 0x8e98a6 });
      // Red 12-o'clock Alcantara center stripe
      const topMarker = new THREE.Mesh(new THREE.TorusGeometry(steerRadius, rimTube + 0.002, 8, 8, 0.24), matNismoRed);
      topMarker.rotation.z = Math.PI * 0.5 - 0.12; steerPivot.add(topMarker);
      // Red GT-R center emblem
      const gtrBadge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.024, 0.044), matNismoRed);
      steerPivot.add(gtrBadge);
      // 3 brushed-silver sport spokes
      for (const a of [0, 1.52, -1.52]) {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.028, steerRadius * 0.86, 0.016), matSilverSpk);
        spk.position.set(Math.sin(a) * steerRadius * 0.44, -Math.cos(a) * steerRadius * 0.44, -0.004);
        spk.rotation.z = a; steerPivot.add(spk);
      }
      return steerPivot;
    },

    buildSeats(cCtx) {
      const { drvX, pasX, yF, zC, cockpitGrp } = cCtx;
      const matAlcanBlack = new THREE.MeshLambertMaterial({ color: 0x15181e });
      const matNismoRed   = new THREE.MeshLambertMaterial({ color: 0xc41922 });
      const matCarbonBack = new THREE.MeshLambertMaterial({ color: 0x22262f });
      for (const sx of [drvX, pasX]) {
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.48), matAlcanBlack);
        cushion.position.set(sx, yF + 0.11, zC + 0.02); cockpitGrp.add(cushion);
        for (const bx of [-0.21, 0.21]) {
          const tBol = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.15, 0.46), matNismoRed);
          tBol.position.set(sx + bx, yF + 0.15, zC + 0.02); cockpitGrp.add(tBol);
        }
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.48, 0.075), matAlcanBlack);
        back.position.set(sx, yF + 0.37, zC - 0.18); back.rotation.x = -0.20; cockpitGrp.add(back);
        const carbShell = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.50, 0.036), matCarbonBack);
        carbShell.position.set(sx, yF + 0.37, zC - 0.222); carbShell.rotation.x = -0.20; cockpitGrp.add(carbShell);
        for (const bx of [-0.20, 0.20]) {
          const bol = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.42, 0.155), matNismoRed);
          bol.position.set(sx + bx, yF + 0.35, zC - 0.13); bol.rotation.x = -0.20; cockpitGrp.add(bol);
        }
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.135, 0.085), matNismoRed);
        head.position.set(sx, yF + 0.63, zC - 0.24); head.rotation.x = -0.14; cockpitGrp.add(head);
        for (const hx of [-0.07, 0.07]) {
          const eyelet = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, 0.092), matCarbonBack);
          eyelet.position.set(sx + hx, yF + 0.55, zC - 0.21); eyelet.rotation.x = -0.20; cockpitGrp.add(eyelet);
        }
      }
    }
  });
})();
