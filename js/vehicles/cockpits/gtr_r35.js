// ============================================================================
// js/vehicles/cockpits/gtr_r35.js
// GT-R R35 NISMO Cluster & Polyphony Digital Center Telemetry MFD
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
      const boostBar = Math.max(0, (rpmFrac - 0.25) * 2.1);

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

  KK.CockpitBuilder.registerCustomCockpit("gtr_r35", {
    createGauge: createGtrGaugeCanvas,
    buildDashDetails(cCtx) {
      const { cockpitGrp, dashY, dashZ, yF, tunnelH, zC, matCarbDash, matAmbScr, matCyanScr, matSpoke, matRedBtn } = cCtx;
      const mfd = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.17, 0.055), matCarbDash);
      mfd.position.set(0, dashY + 0.135, dashZ - 0.115); cockpitGrp.add(mfd);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.135), new THREE.MeshBasicMaterial({ color: 0x0d3b66 }));
      scr.rotation.y = Math.PI; scr.position.set(0, dashY + 0.135, dashZ - 0.145); cockpitGrp.add(scr);
      for (let bi = -1; bi <= 1; bi++) {
        const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.058, 0.09), bi === 0 ? matAmbScr : matCyanScr);
        bar.rotation.y = Math.PI; bar.position.set(bi * 0.075, dashY + 0.135, dashZ - 0.147); cockpitGrp.add(bar);
      }
      for (const vx of [-0.21, 0.21]) {
        const vent = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 12), matSpoke);
        vent.position.set(vx, dashY + 0.08, dashZ - 0.155); cockpitGrp.add(vent);
      }
      const r35Start = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 10), matRedBtn);
      r35Start.position.set(0, yF + tunnelH + 0.012, zC + 0.36); cockpitGrp.add(r35Start);
    }
  });
})();
