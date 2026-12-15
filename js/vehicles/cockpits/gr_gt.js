// ============================================================================
// js/vehicles/cockpits/gr_gt.js
// GG-T / GR GT3 Full Motorsport MoTeC Gazoo Racing Telemetry Dash & Switch Bank
// ============================================================================
(function() {
  function createGrGtGaugeCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const draw = (st) => {
      ctx.fillStyle = "#07090d"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#2b323d"; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 380, 124);

      if (st.empGlitch > 0) {
        ctx.fillStyle = "#ff1e32"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
        ctx.fillText("MOTEC CAN-BUS FAULT", 192, 68);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 1100;
      const rpmFrac = Math.min(1, rpm / 9000);
      const spdKmh = Math.round(st.speedKmh || 0);
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      const tempC = Math.round(st.coolantTemp || 92);
      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));

      for (let i = 0; i < 12; i++) {
        const lit = rpmFrac >= 0.48 + i * 0.042;
        const col = i >= 8 ? (rpm >= 8200 ? "#00f0ff" : "#ff1f33") : (i >= 4 ? "#ffbe0b" : "#2de08b");
        ctx.fillStyle = lit ? col : "#181d26";
        ctx.fillRect(14 + i * 30, 6, 24, 9);
      }

      ctx.fillStyle = "#141922"; ctx.fillRect(12, 20, 360, 18);
      const bars = 36;
      for (let i = 0; i < bars; i++) {
        const bf = i / bars;
        if (rpmFrac >= bf) {
          ctx.fillStyle = bf > 0.82 ? "#ff1f33" : (bf > 0.64 ? "#ff9f1c" : "#00e5ff");
          ctx.fillRect(14 + i * 10, 22, 8, 14);
        }
      }

      ctx.fillStyle = rpm >= 8100 ? "#e6192e" : "#11161f";
      ctx.fillRect(156, 44, 72, 62);
      ctx.strokeStyle = "#e6192e"; ctx.lineWidth = 2.4; ctx.strokeRect(156, 44, 72, 62);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 46px monospace"; ctx.textAlign = "center";
      ctx.fillText(gTxt, 192, 90);

      ctx.fillStyle = "#7a899e"; ctx.font = "bold 8px monospace"; ctx.textAlign = "left";
      ctx.fillText("SPEED KM/H", 14, 54);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 28px monospace";
      ctx.fillText(String(spdKmh).padStart(3, " "), 14, 80);
      ctx.fillStyle = "#2de08b"; ctx.font = "bold 8.5px monospace";
      ctx.fillText(`FUEL ${Math.round(fuelF * 100)}%`, 14, 96);
      ctx.fillStyle = "#ffbe0b"; ctx.fillText("TC:2  ABS:1", 14, 108);

      ctx.fillStyle = "#7a899e"; ctx.font = "bold 8px monospace"; ctx.textAlign = "right";
      ctx.fillText("ENGINE RPM", 370, 54);
      ctx.fillStyle = "#00e5ff"; ctx.font = "bold 22px monospace";
      ctx.fillText(String(Math.round(rpm)), 370, 76);
      ctx.fillStyle = tempC > 108 ? "#ff2a4a" : "#ff9f43"; ctx.font = "bold 8.5px monospace";
      ctx.fillText(`H2O ${tempC}C  OIL ${tempC + 8}C`, 370, 96);
      ctx.fillStyle = "#ff2a38"; ctx.fillText("MAP: GT3 RACE", 370, 108);

      ctx.fillStyle = "#e6192e"; ctx.fillRect(12, 114, 86, 8);
      ctx.fillStyle = "#f2f4f7"; ctx.fillRect(98, 114, 34, 8);
      ctx.fillStyle = "#181c22"; ctx.fillRect(132, 114, 240, 8);
      ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 7.5px monospace"; ctx.textAlign = "right";
      ctx.fillText("GG-T // GAZOO RACING TELEMETRY", 368, 121);

      tex.needsUpdate = true;
    };
    draw({ rpm: 1100, speedKmh: 0, gear: 1, coolantTemp: 92, fuelFrac: 1 });
    return { tex, draw };
  }

  KK.CockpitBuilder.registerCustomCockpit("gr_gt", {
    createGauge: createGrGtGaugeCanvas,
    buildDashDetails(cCtx) {
      const { cockpitGrp, cfg, dashY, dashZ, matCarbDash, matCyanScr, matRedBtn, matAmbScr } = cCtx;
      const raceScr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.035), matCarbDash);
      raceScr.position.set(0, dashY + 0.15, dashZ - 0.11); raceScr.rotation.y = cfg.rhd ? 0.18 : -0.18; cockpitGrp.add(raceScr);
      const raceDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.12), matCyanScr);
      raceDisp.rotation.y = Math.PI; raceDisp.position.set(0, 0, -0.019); raceScr.add(raceDisp);
      const swPanel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.04), matCarbDash);
      swPanel.position.set(0, dashY - 0.03, dashZ - 0.16); swPanel.rotation.x = -0.38; cockpitGrp.add(swPanel);
      for (let si = 0; si < 4; si++) {
        const sw = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.036, 0.022), si === 0 ? matRedBtn : matAmbScr);
        sw.position.set(-0.075 + si * 0.05, dashY - 0.02, dashZ - 0.185); sw.rotation.x = -0.38; cockpitGrp.add(sw);
      }
    }
  });
})();
