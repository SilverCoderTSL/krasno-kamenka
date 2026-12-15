// ============================================================================
// js/vehicles/cockpits/nsx_typer.js
// 1990 Hokura AXL-R Type-R (NA1) Bespoke Fighter-Jet Cockpit & 9,000 RPM Cluster
// ============================================================================
(function() {
  function createNsxGaugeCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const drawBigDial = (cx, cy, r, frac, maxLabel, valText, unitText, isTach) => {
      ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
      ctx.fillStyle = "#16181c"; ctx.fill();
      ctx.strokeStyle = "#b51f29"; ctx.lineWidth = 2.0; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.fillStyle = "#060709"; ctx.fill();

      const startA = Math.PI * 0.78;
      const endA = Math.PI * 2.22;
      const span = endA - startA;

      if (isTach) {
        const vtecA = startA + span * (5800 / 9000);
        const redA  = startA + span * (8000 / 9000);
        ctx.beginPath(); ctx.arc(cx, cy, r - 5, vtecA, redA);
        ctx.strokeStyle = "rgba(255, 130, 30, 0.72)"; ctx.lineWidth = 4.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, r - 5, redA, endA);
        ctx.strokeStyle = "#ff1f33"; ctx.lineWidth = 5.5; ctx.stroke();
      }

      const ticks = isTach ? 9 : 10;
      for (let i = 0; i <= ticks; i++) {
        const tf = i / ticks;
        const a = startA + span * tf;
        const isRed = isTach && i >= 8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9));
        ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
        ctx.strokeStyle = isRed ? "#ff2438" : "#ffcf9e";
        ctx.lineWidth = i % 2 === 0 ? 2.0 : 1.2;
        ctx.stroke();
      }

      const cFrac = Math.max(0, Math.min(1, frac));
      const ang = startA + span * cFrac;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * 8, cy - Math.sin(ang) * 8);
      ctx.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6));
      ctx.strokeStyle = "#ff2b2b";
      ctx.lineWidth = 2.8;
      ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#c81d25"; ctx.fill();
      ctx.strokeStyle = "#222"; ctx.lineWidth = 1; ctx.stroke();

      ctx.fillStyle = "#fff2e2"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
      ctx.fillText(valText, cx, cy + 20);
      ctx.fillStyle = isTach ? "#ff5a4f" : "#ffb770"; ctx.font = "bold 8px monospace";
      ctx.fillText(unitText, cx, cy + 31);
    };

    const drawMiniDial = (cx, cy, r, frac, label, col) => {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#07080b"; ctx.fill();
      ctx.strokeStyle = "#484d56"; ctx.lineWidth = 1.5; ctx.stroke();
      const startA = Math.PI * 0.85, endA = Math.PI * 2.15;
      const a = startA + (endA - startA) * Math.max(0, Math.min(1, frac));
      ctx.beginPath(); ctx.arc(cx, cy, r - 3, startA, a);
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
      ctx.strokeStyle = "#ff3b30"; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = "#d9c8b4"; ctx.font = "bold 7.5px monospace"; ctx.textAlign = "center";
      ctx.fillText(label, cx, cy + 12);
    };

    const draw = (st) => {
      ctx.fillStyle = "#0b0c0f"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#9b1720"; ctx.lineWidth = 2.5; ctx.strokeRect(2, 2, 380, 124);

      if (st.empGlitch > 0) {
        const isRad = (st.empKind === "radiation");
        drawBigDial(132, 68, 46, Math.random(), 9, "ERR", "x1000 RPM", true);
        drawBigDial(252, 68, 46, Math.random(), 300, "???", "KM/H", false);
        ctx.fillStyle = isRad ? "#00e5ff" : "#ff2a4a";
        ctx.font = "bold 14px monospace"; ctx.textAlign = "center";
        ctx.fillText("AXL-R ECU FAULT", 192, 20);
        tex.needsUpdate = true;
        return;
      }

      const rpm = st.rpm || 950;
      const rpmFrac = Math.min(1, rpm / 9000);
      const spdKmh = Math.round(st.speedKmh || 0);
      const spdFrac = Math.min(1, spdKmh / 300);
      const vtecOn = rpm >= 5800;
      const redlineFlash = rpm >= 8050;

      ctx.fillStyle = vtecOn ? (redlineFlash ? "#ff1728" : "#d91e26") : "#1b1416";
      ctx.fillRect(146, 7, 92, 17);
      ctx.strokeStyle = vtecOn ? "#ffbe0b" : "#442226";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(146, 7, 92, 17);
      ctx.fillStyle = vtecOn ? "#ffffff" : "#5c3438";
      ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillText(redlineFlash ? "SHIFT NOW!" : (vtecOn ? "HIGH-CAM!" : "HOKURA AXL-R"), 192, 19);

      const tempFrac = Math.max(0.1, Math.min(1, ((st.coolantTemp || 86) - 40) / 90));
      const oilFrac = Math.max(0.2, Math.min(0.95, 0.25 + rpmFrac * 0.65));
      drawMiniDial(40, 42, 22, tempFrac, "TEMP", tempFrac > 0.8 ? "#ff2a4a" : "#ff9f43");
      drawMiniDial(40, 92, 22, oilFrac,  "OIL",  "#ffd166");

      drawBigDial(132, 74, 46, rpmFrac, 9, (rpm / 1000).toFixed(1), "x1000 RPM", true);
      drawBigDial(252, 74, 46, spdFrac, 300, String(spdKmh), "KM/H", false);

      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));
      ctx.fillStyle = "#161214"; ctx.fillRect(181, 56, 22, 26);
      ctx.strokeStyle = "#d91e26"; ctx.lineWidth = 1.2; ctx.strokeRect(181, 56, 22, 26);
      ctx.fillStyle = "#ffbe0b"; ctx.font = "bold 18px monospace"; ctx.textAlign = "center";
      ctx.fillText(gTxt, 192, 75);

      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      drawMiniDial(344, 42, 22, fuelF, "FUEL", fuelF < 0.2 ? "#ff2a4a" : "#2de08b");
      drawMiniDial(344, 92, 22, 0.72,  "VOLT", "#4cc9f0");

      if (typeof st.timeOfDay === "number") {
        const hrs = Math.floor(((st.timeOfDay % 24) + 24) % 24);
        const mins = Math.floor((((st.timeOfDay % 1) + 1) % 1) * 60);
        ctx.fillStyle = "#ff9f43"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
        ctx.fillText(`${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}`, 192, 118);
      }

      tex.needsUpdate = true;
    };
    draw({ rpm: 950, speedKmh: 0, gear: 1, coolantTemp: 86, fuelFrac: 1 });
    return { tex, draw };
  }

  KK.CockpitBuilder.registerCustomCockpit("nsx_typer", {
    floorColor: 0x8e141b,
    driverSeatOffset: 0.11,
    gaugeInterval: 0.10,
    eyeY: (cfg) => cfg.roofY - 0.155,
    createGauge: createNsxGaugeCanvas,

    buildInterior(cCtx) {
      const { isLocal, cfg, zC, yF, w, drvX, pasX, dashZ, dashY, cockpitGrp } = cCtx;
      const matSuede     = new THREE.MeshLambertMaterial({ color: 0x131519 });
      const matCarbonIn  = new THREE.MeshLambertMaterial({ color: 0x1e2128 });
      const matTitanium  = new THREE.MeshLambertMaterial({ color: 0xaab2bc });
      const matDarkTi    = new THREE.MeshLambertMaterial({ color: 0x5c636d });
      const matRedAlcan  = new THREE.MeshLambertMaterial({ color: 0xb81822 });
      const matRedGlow   = new THREE.MeshBasicMaterial({ color: 0xff2233 });
      const nsxShiftLedMat = new THREE.MeshBasicMaterial({ color: 0x2a1416 });

      // 1. Sleek NA1 Suede Dashboard with Raised Driver Gauge Binnacle
      const nDashY = dashY - 0.068;
      const nDashZ = dashZ - 0.04;
      const dashBase = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.13, 0.22), matSuede);
      dashBase.position.set(0, nDashY, nDashZ + 0.08); cockpitGrp.add(dashBase);
      const dashCowl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, 0.026, 0.20), matCarbonIn);
      dashCowl.position.set(0, nDashY + 0.068, nDashZ + 0.07); cockpitGrp.add(dashCowl);
      const redStitch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, 0.012, 0.016), matRedAlcan);
      redStitch.position.set(0, nDashY + 0.056, nDashZ - 0.032); cockpitGrp.add(redStitch);

      const nsxBinnacle = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.140, 0.14), matSuede);
      nsxBinnacle.position.set(drvX, nDashY + 0.118, nDashZ + 0.01); cockpitGrp.add(nsxBinnacle);
      const nsxHoodLip = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.016, 0.06), matCarbonIn);
      nsxHoodLip.position.set(drvX, nDashY + 0.190, nDashZ - 0.045); cockpitGrp.add(nsxHoodLip);
      const shiftBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.016), nsxShiftLedMat);
      shiftBar.position.set(drvX, nDashY + 0.202, nDashZ - 0.068); cockpitGrp.add(shiftBar);

      let gaugeSys = null;
      if (isLocal) {
        gaugeSys = createNsxGaugeCanvas();
        const gPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.455, 0.128), new THREE.MeshBasicMaterial({ map: gaugeSys.tex }));
        gPlane.position.set(drvX, nDashY + 0.120, nDashZ - 0.064);
        gPlane.rotation.y = Math.PI; gPlane.rotation.x = 0.08;
        cockpitGrp.add(gPlane);
      }

      // 2. Wrap-Around Fighter-Jet Sweeping Center Console & Tunnel
      const tunnel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 1.06), matSuede);
      tunnel.position.set(0, yF + 0.10, zC + 0.08); cockpitGrp.add(tunnel);
      const consoleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.74), matCarbonIn);
      consoleTrim.position.set(0, yF + 0.205, zC + 0.06); cockpitGrp.add(consoleTrim);

      // Top-Mounted Retro-Tech Telemetry Pod
      const podBezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.145, 0.042), matTitanium);
      podBezel.position.set(0, nDashY + 0.142, nDashZ + 0.055);
      podBezel.rotation.x = 0.10; cockpitGrp.add(podBezel);
      const podCv = document.createElement("canvas");
      podCv.width = 256; podCv.height = 144;
      const pctx = podCv.getContext("2d");
      pctx.fillStyle = "#0b1016"; pctx.fillRect(0, 0, 256, 144);
      pctx.strokeStyle = "#d91822"; pctx.lineWidth = 4; pctx.strokeRect(4, 4, 248, 136);
      pctx.fillStyle = "#d91822"; pctx.fillRect(10, 10, 236, 24);
      pctx.fillStyle = "#ffffff"; pctx.font = "bold 14px monospace"; pctx.textAlign = "center";
      pctx.fillText("HOKURA // AXL-R DEV", 128, 27);
      pctx.fillStyle = "#4cc9f0"; pctx.font = "bold 12px monospace"; pctx.textAlign = "left";
      pctx.fillText("CHASSIS: NA-DEV-001", 16, 56);
      pctx.fillText("ENGINE : 3.0L V6 HI-CAM", 16, 76);
      pctx.fillStyle = "#ffbe0b";
      pctx.fillText("AERO   : STREET-R SPEC", 16, 96);
      pctx.fillStyle = "#2de08b";
      pctx.fillText("TELEMETRY: ONLINE", 16, 122);
      const podScr = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.118), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(podCv) }));
      podScr.position.set(0, 0, -0.023); podScr.rotation.y = Math.PI;
      podBezel.add(podScr);

      // Sweeping Center Waterfall
      const waterfall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.055), matDarkTi);
      waterfall.position.set(0, yF + 0.28, dashZ - 0.05);
      waterfall.rotation.x = 0.42; cockpitGrp.add(waterfall);

      const wfCv = document.createElement("canvas");
      wfCv.width = 256; wfCv.height = 256;
      const wctx = wfCv.getContext("2d");
      wctx.fillStyle = "#171a20"; wctx.fillRect(0, 0, 256, 256);
      wctx.strokeStyle = "#404854"; wctx.lineWidth = 4; wctx.strokeRect(4, 4, 248, 248);
      for (let vy = 16; vy <= 56; vy += 10) {
        wctx.fillStyle = "#0a0c10"; wctx.fillRect(18, vy, 220, 6);
      }
      wctx.fillStyle = "#0d1015"; wctx.fillRect(18, 76, 220, 36);
      wctx.fillStyle = "#ff8c24"; wctx.font = "bold 16px monospace"; wctx.textAlign = "center";
      wctx.fillText("AUTO  21.5C  A/C", 128, 99);
      wctx.fillStyle = "#090b0f"; wctx.fillRect(18, 124, 220, 68);
      wctx.strokeStyle = "#6a7482"; wctx.lineWidth = 2; wctx.strokeRect(18, 124, 220, 68);
      wctx.fillStyle = "#d91822"; wctx.fillRect(28, 134, 44, 14);
      wctx.fillStyle = "#ffffff"; wctx.font = "bold 10px monospace"; wctx.fillText("AXL-R", 50, 145);
      wctx.fillStyle = "#ffbe0b"; wctx.font = "bold 13px monospace"; wctx.fillText("TRACK // FM 90.1", 148, 146);
      for (let k = 0; k < 3; k++) {
        wctx.beginPath(); wctx.arc(54 + k * 74, 222, 16, 0, Math.PI * 2);
        wctx.fillStyle = "#2b303a"; wctx.fill();
        wctx.strokeStyle = "#aeb8c4"; wctx.lineWidth = 3; wctx.stroke();
      }
      const wfFace = new THREE.Mesh(new THREE.PlaneGeometry(0.255, 0.275), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(wfCv) }));
      wfFace.position.set(0, 0, -0.030); wfFace.rotation.y = Math.PI;
      waterfall.add(wfFace);

      // Driver-Side Mechanical Handbrake Lever
      const hbHandle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.042, 0.24), matSuede);
      hbHandle.position.set(drvX * 0.28, yF + 0.235, zC + 0.02);
      hbHandle.rotation.x = -0.22; cockpitGrp.add(hbHandle);
      const hbBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.024, 8), matTitanium);
      hbBtn.rotation.x = Math.PI / 2 - 0.22; hbBtn.position.set(drvX * 0.28, yF + 0.262, zC + 0.135); cockpitGrp.add(hbBtn);

      // Serialized Brushed-Titanium Chassis Plaque
      const plCv = document.createElement("canvas");
      plCv.width = 256; plCv.height = 96;
      const plCtx = plCv.getContext("2d");
      plCtx.fillStyle = "#c4ccd4"; plCtx.fillRect(0, 0, 256, 96);
      plCtx.strokeStyle = "#181c22"; plCtx.lineWidth = 6; plCtx.strokeRect(4, 4, 248, 88);
      plCtx.fillStyle = "#c81822"; plCtx.fillRect(12, 12, 232, 26);
      plCtx.fillStyle = "#ffffff"; plCtx.font = "900 18px monospace"; plCtx.textAlign = "center";
      plCtx.fillText("HOKURA // AXL-R", 128, 31);
      plCtx.fillStyle = "#16191e"; plCtx.font = "900 20px monospace";
      plCtx.fillText("DEV EDITION #001", 128, 72);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.06), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(plCv) }));
      plaque.rotation.set(-Math.PI / 2, 0, Math.PI);
      plaque.position.set(0, yF + 0.222, zC - 0.08); cockpitGrp.add(plaque);

      // 3. Machined Titanium Tear-Drop Shift Knob + Suede Boot + Gate
      const gatePlate = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.014, 0.16), matTitanium);
      gatePlate.position.set(0, yF + 0.218, zC + 0.18); cockpitGrp.add(gatePlate);
      const shiftBoot = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.08, 8), matSuede);
      shiftBoot.position.set(0, yF + 0.252, zC + 0.18); cockpitGrp.add(shiftBoot);
      const shifterPivot = new THREE.Group();
      shifterPivot.position.set(0, yF + 0.21, zC + 0.18);
      const shifterStick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.19, 8), matTitanium);
      shifterStick.position.set(0, 0.095, 0); shifterPivot.add(shifterStick);
      const tiTeardrop = new THREE.Mesh(new THREE.SphereGeometry(0.030, 12, 10), matTitanium);
      tiTeardrop.scale.set(0.92, 1.25, 0.92);
      tiTeardrop.position.set(0, 0.205, 0); shifterPivot.add(tiTeardrop);
      const knobRing = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.004, 6, 12), matRedAlcan);
      knobRing.rotation.x = Math.PI / 2; knobRing.position.set(0, 0.232, 0); shifterPivot.add(knobRing);
      cockpitGrp.add(shifterPivot);

      // 4. Drilled Brushed-Aluminum Racing Pedals
      for (let p = 0; p < 3; p++) {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.08, 0.014), matTitanium);
        ped.position.set(drvX - 0.10 + p * 0.095, yF + 0.10, dashZ + 0.08);
        ped.rotation.x = -0.35; cockpitGrp.add(ped);
      }

      // 5. Carbon-Fiber Interior Door Cards with Red Alcantara Armrests
      for (const sx of [-1, 1]) {
        const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.30, 1.15), matCarbonIn);
        doorCard.position.set(sx * (w * 0.45), yF + 0.20, zC + 0.02); cockpitGrp.add(doorCard);
        const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.055, 0.62), matRedAlcan);
        armRest.position.set(sx * (w * 0.43), yF + 0.22, zC - 0.02); cockpitGrp.add(armRest);
        const pullStrap = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.030, 0.12), matRedGlow);
        pullStrap.position.set(sx * (w * 0.415), yF + 0.26, zC + 0.22); cockpitGrp.add(pullStrap);
      }

      // 6. Mid-Engine Rear Firewall Bulkhead & Frameless Rearview Mirror
      const rearWallL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.40, 0.07), matSuede);
      rearWallL.position.set(-0.54, yF + 0.33, zC - 0.46); cockpitGrp.add(rearWallL);
      const rearWallR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.40, 0.07), matSuede);
      rearWallR.position.set( 0.54, yF + 0.33, zC - 0.46); cockpitGrp.add(rearWallR);
      const rearWallBot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.07), matCarbonIn);
      rearWallBot.position.set(0, yF + 0.21, zC - 0.46); cockpitGrp.add(rearWallBot);
      const mirrorStalk = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.055, 0.016), matDarkTi);
      mirrorStalk.position.set(0, cfg.roofY - 0.058, 0.075); cockpitGrp.add(mirrorStalk);
      const rearMirror = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.044, 0.020), matSuede);
      rearMirror.position.set(0, cfg.roofY - 0.092, 0.062); cockpitGrp.add(rearMirror);
      const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.176, 0.035), new THREE.MeshBasicMaterial({ color: 0x7ea6be }));
      mirrorGlass.rotation.y = Math.PI; mirrorGlass.position.set(0, cfg.roofY - 0.092, 0.050); cockpitGrp.add(mirrorGlass);

      // 7. Passenger-side knee bolster
      const pasBolster = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.10), matRedAlcan);
      pasBolster.position.set(pasX, dashY - 0.07, dashZ - 0.02); cockpitGrp.add(pasBolster);

      return {
        gaugeSys,
        shifterPivot,
        onUpdate(dt, state) {
          const r = state.rpm || 0;
          if (r >= 8050) nsxShiftLedMat.color.setHex(0xff1728);
          else if (r >= 5800) nsxShiftLedMat.color.setHex(0xff9f1c);
          else nsxShiftLedMat.color.setHex(0x2a1416);
        }
      };
    },

    buildWheel(cCtx) {
      const { drvX, dashY, dashZ, cockpitGrp, matWheelRim, matDash } = cCtx;
      const steerRadius = 0.142;
      const steerColumn = new THREE.Group();
      steerColumn.position.set(drvX, dashY - 0.09, dashZ - 0.21);
      steerColumn.rotation.x = 0.24;
      cockpitGrp.add(steerColumn);
      const steerPivot = new THREE.Group();
      steerColumn.add(steerPivot);
      const rimTube = 0.020;
      steerPivot.add(new THREE.Mesh(new THREE.TorusGeometry(steerRadius, rimTube, 8, 22), matWheelRim));
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.038, 12), matDash);
      hub.rotation.x = Math.PI / 2; steerPivot.add(hub);

      const matHornRed = new THREE.MeshLambertMaterial({ color: 0xc81d25 });
      const matTiSpk   = new THREE.MeshLambertMaterial({ color: 0x525a66 });
      const topArc = new THREE.Mesh(new THREE.TorusGeometry(steerRadius, rimTube + 0.002, 8, 12, Math.PI * 0.55), matHornRed);
      topArc.rotation.z = Math.PI * 0.225; steerPivot.add(topArc);
      const botArc = new THREE.Mesh(new THREE.TorusGeometry(steerRadius, rimTube + 0.002, 8, 12, Math.PI * 0.55), matHornRed);
      botArc.rotation.z = Math.PI * 1.225; steerPivot.add(botArc);
      const hornBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.046, 12), matHornRed);
      hornBtn.rotation.x = Math.PI / 2; steerPivot.add(hornBtn);
      for (const a of [0, 1.57, -1.57]) {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.026, steerRadius * 0.88, 0.016), matTiSpk);
        spk.position.set(Math.sin(a) * steerRadius * 0.44, -Math.cos(a) * steerRadius * 0.44, -0.004);
        spk.rotation.z = a; steerPivot.add(spk);
      }
      return steerPivot;
    },

    buildSeats(cCtx) {
      const { drvX, pasX, yF, zC, cockpitGrp } = cCtx;
      const matRecaroRed  = new THREE.MeshLambertMaterial({ color: 0xc41922 });
      const matRecaroDark = new THREE.MeshLambertMaterial({ color: 0x16181c });
      const matKevlarBack = new THREE.MeshLambertMaterial({ color: 0x8f742b });
      for (const sx of [drvX, pasX]) {
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.48), matRecaroRed);
        cushion.position.set(sx, yF + 0.11, zC + 0.02); cockpitGrp.add(cushion);
        for (const bx of [-0.21, 0.21]) {
          const tBol = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.15, 0.46), matRecaroRed);
          tBol.position.set(sx + bx, yF + 0.15, zC + 0.02); cockpitGrp.add(tBol);
        }
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.48, 0.075), matRecaroRed);
        back.position.set(sx, yF + 0.37, zC - 0.18); back.rotation.x = -0.22; cockpitGrp.add(back);
        const kevShell = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.50, 0.036), matKevlarBack);
        kevShell.position.set(sx, yF + 0.37, zC - 0.225); kevShell.rotation.x = -0.22; cockpitGrp.add(kevShell);
        for (const bx of [-0.20, 0.20]) {
          const bol = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.40, 0.16), matRecaroRed);
          bol.position.set(sx + bx, yF + 0.35, zC - 0.13); bol.rotation.x = -0.22; cockpitGrp.add(bol);
        }
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.13, 0.085), matRecaroRed);
        head.position.set(sx, yF + 0.63, zC - 0.25); head.rotation.x = -0.14; cockpitGrp.add(head);
        for (const hx of [-0.07, 0.07]) {
          const eyelet = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, 0.092), matRecaroDark);
          eyelet.position.set(sx + hx, yF + 0.55, zC - 0.22); eyelet.rotation.x = -0.22; cockpitGrp.add(eyelet);
        }
      }
    }
  });
})();
