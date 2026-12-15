// ============================================================================
// js/vehicles/cockpits/toroferro_v12.js
// Toroferro V12 SVJ Italian Fighter-Jet Hexagonal TFT Cluster & Cockpit
// ============================================================================
(function() {
  function createToroferroV12GaugeCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    const maxRpm = 9500;
    const accent = "#ff2a38";

    const drawHex = (cx, cy, r, fill, stroke, lw = 2) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };

    const draw = (st) => {
      ctx.fillStyle = "#06070a"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = accent; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 3); ctx.lineTo(370, 3); ctx.lineTo(381, 14);
      ctx.lineTo(381, 114); ctx.lineTo(370, 125); ctx.lineTo(14, 125);
      ctx.lineTo(3, 114); ctx.lineTo(3, 14); ctx.closePath(); ctx.stroke();

      if (st.empGlitch > 0) {
        drawHex(192, 68, 46, "#14080a", "#ff2a4a", 2.5);
        ctx.fillStyle = "#ff2a4a"; ctx.font = "bold 14px monospace"; ctx.textAlign = "center";
        ctx.fillText("CORSA SYS ERR", 192, 72);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 1050;
      const rpmFrac = Math.min(1, rpm / maxRpm);
      const spdKmh = Math.round(st.speedKmh || 0);
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      const tempF = Math.max(0.1, Math.min(1, ((st.coolantTemp || 90) - 40) / 90));
      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));

      ctx.fillStyle = accent; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText("CORSA // TOROFERRO SVJ V12", 192, 14);

      const segs = 24;
      const startA = Math.PI * 0.80, endA = Math.PI * 2.20;
      for (let i = 0; i < segs; i++) {
        const sf = i / (segs - 1);
        const a0 = startA + (endA - startA) * (i / segs);
        const a1 = a0 + (endA - startA) * (0.76 / segs);
        const lit = rpmFrac >= sf;
        ctx.beginPath(); ctx.arc(192, 72, 50, a0, a1);
        ctx.strokeStyle = lit
          ? (sf > 0.84 ? "#ff1f33" : (sf > 0.65 ? "#ff7b00" : (sf > 0.40 ? "#ffbe0b" : "#2de08b")))
          : "#1b2029";
        ctx.lineWidth = 7.5; ctx.stroke();
      }

      drawHex(192, 72, 40, "#0d1016", rpmFrac > 0.86 ? "#ff1f33" : accent, 2.0);
      ctx.fillStyle = rpmFrac > 0.86 ? "#ff2a38" : accent;
      ctx.font = "bold 30px monospace"; ctx.textAlign = "center";
      ctx.fillText(gTxt, 192, 68);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 17px monospace";
      ctx.fillText(String(spdKmh), 192, 91);
      ctx.fillStyle = "#8a94a6"; ctx.font = "bold 7.5px monospace";
      ctx.fillText("KM/H", 192, 102);

      ctx.fillStyle = "#b8c2d0"; ctx.font = "bold 8px monospace"; ctx.textAlign = "left";
      ctx.fillText("FUEL", 18, 38);
      ctx.fillStyle = "#171c24"; ctx.fillRect(18, 42, 92, 9);
      ctx.fillStyle = fuelF < 0.2 ? "#ff2a4a" : "#2de08b"; ctx.fillRect(18, 42, Math.round(92 * fuelF), 9);

      ctx.fillStyle = "#b8c2d0"; ctx.fillText("H2O TEMP", 18, 70);
      ctx.fillStyle = "#171c24"; ctx.fillRect(18, 74, 92, 9);
      ctx.fillStyle = tempF > 0.8 ? "#ff2a4a" : "#ffbe0b"; ctx.fillRect(18, 74, Math.round(92 * tempF), 9);

      ctx.fillStyle = accent; ctx.font = "bold 8px monospace";
      ctx.fillText("LDVI: ACTIVE", 18, 108);

      ctx.fillStyle = "#b8c2d0"; ctx.font = "bold 8px monospace"; ctx.textAlign = "right";
      ctx.fillText("ENGINE RPM", 366, 38);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 16px monospace";
      ctx.fillText(String(Math.round(rpm)), 366, 56);

      ctx.fillStyle = "#b8c2d0"; ctx.font = "bold 8px monospace";
      ctx.fillText("AEROALA", 366, 76);
      ctx.fillStyle = "#171c24"; ctx.fillRect(274, 80, 92, 9);
      ctx.fillStyle = accent; ctx.fillRect(274, 80, Math.round(92 * Math.min(1, spdKmh / 320)), 9);

      ctx.fillStyle = "#8a94a6"; ctx.font = "bold 8px monospace";
      ctx.fillText("770 CV", 366, 108);

      tex.needsUpdate = true;
    };
    draw({ rpm: 1050, speedKmh: 0, gear: 1, coolantTemp: 90, fuelFrac: 1 });
    return { tex, draw };
  }

  KK.CockpitBuilder.registerCustomCockpit("toroferro_v12", {
    stitchColor: 0xffbe0b,
    createGauge: createToroferroV12GaugeCanvas,
    buildDashDetails(cCtx) {
      const { cockpitGrp, dashY, dashZ, matCarbDash, matStitch, matRedBtn, matSpoke } = cCtx;
      for (const vx of [-0.14, 0.14]) {
        const hexVent = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.04, 6), matCarbDash);
        hexVent.rotation.x = Math.PI / 2; hexVent.position.set(vx, dashY + 0.06, dashZ - 0.15); cockpitGrp.add(hexVent);
        const hexRim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.006, 6, 6), matStitch);
        hexRim.position.set(vx, dashY + 0.06, dashZ - 0.172); cockpitGrp.add(hexRim);
      }
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.62), matCarbDash);
      spine.position.set(0, dashY - 0.05, dashZ - 0.14); spine.rotation.x = -0.45; cockpitGrp.add(spine);
      const startCover = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.052, 0.022), matRedBtn);
      startCover.position.set(0, dashY + 0.01, dashZ - 0.245); startCover.rotation.x = -0.45; cockpitGrp.add(startCover);
      for (let ti = -1; ti <= 1; ti++) {
        const tog = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.036, 6), matSpoke);
        tog.rotation.x = Math.PI / 2 - 0.45; tog.position.set(ti * 0.048, dashY + 0.075, dashZ - 0.21); cockpitGrp.add(tog);
      }
    }
  });
})();
