// ============================================================================
// js/vehicles/cockpits/adder_vx.js
// 2015 Dagger Adder VX-1 GTS (8.4L V10) Central-Tach Cluster & LOCO Cockpit
// ============================================================================
(function() {
  function createAdderVxGaugeCanvas() {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const draw = (st) => {
      ctx.fillStyle = "#08090c"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#d61422"; ctx.lineWidth = 2.2; ctx.strokeRect(2, 2, 380, 124);

      if (st.empGlitch > 0) {
        ctx.fillStyle = "#ff1e32"; ctx.font = "bold 15px monospace"; ctx.textAlign = "center";
        ctx.fillText("VX-1 V10 ECU FAULT", 192, 68);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 850;
      const maxRpm = 7000;
      const rpmFrac = Math.min(1, rpm / maxRpm);
      const spdKmh = Math.round(st.speedKmh || 0);
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      const tempC = Math.round(st.coolantTemp || 90);
      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));
      const redlineHit = rpm >= 6200;

      const cx = 192, cy = 70, r = 50;
      const startA = Math.PI * 0.78, endA = Math.PI * 2.22, span = endA - startA;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = redlineHit ? "#2a080c" : "#0e1016"; ctx.fill();
      ctx.strokeStyle = redlineHit ? "#ff1f33" : "#4a5260"; ctx.lineWidth = 2.5; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, r - 5, startA + span * (6200 / maxRpm), endA);
      ctx.strokeStyle = "#ff1f33"; ctx.lineWidth = 6; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx, cy, r - 5, startA, startA + span * rpmFrac);
      ctx.strokeStyle = redlineHit ? "#ffbe0b" : "#d61422"; ctx.lineWidth = 5; ctx.stroke();

      ctx.font = "bold 9px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let i = 0; i <= 7; i++) {
        const a = startA + span * (i / 7);
        ctx.fillStyle = i >= 6 ? "#ff3b4a" : "#e2e8f0";
        ctx.fillText(String(i), cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14));
      }
      ctx.textBaseline = "alphabetic";

      ctx.fillStyle = redlineHit ? "#ff1f33" : "#ffffff";
      ctx.font = "bold 30px monospace";
      ctx.fillText(gTxt, cx, cy + 8);
      ctx.fillStyle = redlineHit ? "#ffbe0b" : "#94a3b8";
      ctx.font = "bold 8px monospace";
      ctx.fillText(redlineHit ? "SHIFT // FANG" : "8.4L V10", cx, cy + 23);

      ctx.textAlign = "left";
      ctx.fillStyle = "#7a869a"; ctx.font = "bold 8px monospace";
      ctx.fillText("SPEED KM/H", 16, 30);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 36px monospace";
      ctx.fillText(String(spdKmh), 16, 66);
      ctx.fillStyle = "#d61422"; ctx.font = "bold 9px monospace";
      ctx.fillText("ADDER VX-1 GTS", 16, 88);
      ctx.fillStyle = "#ffbe0b"; ctx.font = "bold 8px monospace";
      ctx.fillText("SPEC: LOCO", 16, 108);

      ctx.textAlign = "right";
      ctx.fillStyle = "#7a869a"; ctx.font = "bold 8px monospace";
      ctx.fillText("V10 TELEMETRY", 368, 30);
      ctx.fillStyle = "#ff9f43"; ctx.font = "bold 11px monospace";
      ctx.fillText(`H2O ${tempC}C`, 368, 50);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(`OIL ${tempC + 10}C`, 368, 68);
      ctx.fillStyle = "#1a202c"; ctx.fillRect(272, 82, 96, 10);
      ctx.fillStyle = fuelF < 0.2 ? "#ff2a4a" : "#2de08b";
      ctx.fillRect(272, 82, Math.round(96 * fuelF), 10);
      ctx.fillStyle = "#94a3b8"; ctx.font = "bold 8px monospace";
      ctx.fillText(`FUEL ${Math.round(fuelF * 100)}%`, 368, 108);

      tex.needsUpdate = true;
    };
    draw({ rpm: 850, speedKmh: 0, gear: 1, coolantTemp: 90, fuelFrac: 1 });
    return { tex, draw };
  }

  KK.CockpitBuilder.registerCustomCockpit("adder_vx", {
    createGauge: createAdderVxGaugeCanvas,
    buildDashDetails(cCtx) {
      const { cockpitGrp, dashY, dashZ, yF, tunnelH, zC, matCarbDash } = cCtx;
      const vxScr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.155, 0.036), matCarbDash);
      vxScr.position.set(0, dashY + 0.14, dashZ - 0.115); vxScr.rotation.y = -0.14; cockpitGrp.add(vxScr);
      const vxCv = document.createElement("canvas");
      vxCv.width = 256; vxCv.height = 144;
      const vctx = vxCv.getContext("2d");
      vctx.fillStyle = "#090b10"; vctx.fillRect(0, 0, 256, 144);
      vctx.strokeStyle = "#d61422"; vctx.lineWidth = 4; vctx.strokeRect(4, 4, 248, 136);
      vctx.fillStyle = "#d61422"; vctx.fillRect(10, 10, 236, 24);
      vctx.fillStyle = "#ffffff"; vctx.font = "900 14px monospace"; vctx.textAlign = "center";
      vctx.fillText("DAGGER // ADDER VX-1", 128, 27);
      vctx.fillStyle = "#e2e8f0"; vctx.font = "bold 12px monospace"; vctx.textAlign = "left";
      vctx.fillText("POWER : 645 HP / 814 NM", 16, 56);
      vctx.fillText("ENGINE: 8.4L NA V10", 16, 76);
      vctx.fillStyle = "#ffbe0b";
      vctx.fillText("MODE  : TRACK // ESC OFF", 16, 98);
      vctx.fillStyle = "#2de08b";
      vctx.fillText("DRIVER: LOCO // #001", 16, 122);
      const vxDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.245, 0.125), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(vxCv) }));
      vxDisp.position.set(0, 0, -0.020); vxDisp.rotation.y = Math.PI;
      vxScr.add(vxDisp);

      const lpCv = document.createElement("canvas");
      lpCv.width = 256; lpCv.height = 96;
      const lctx = lpCv.getContext("2d");
      lctx.fillStyle = "#cfd6de"; lctx.fillRect(0, 0, 256, 96);
      lctx.strokeStyle = "#181c22"; lctx.lineWidth = 6; lctx.strokeRect(4, 4, 248, 88);
      lctx.fillStyle = "#d61422"; lctx.fillRect(12, 12, 232, 26);
      lctx.fillStyle = "#ffffff"; lctx.font = "900 16px monospace"; lctx.textAlign = "center";
      lctx.fillText("ADDER VX-1 GTS", 128, 30);
      lctx.fillStyle = "#14171c"; lctx.font = "900 20px monospace";
      lctx.fillText("LOCO EDITION #001", 128, 72);
      const locoPlaque = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.06), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lpCv) }));
      locoPlaque.rotation.set(-Math.PI / 2, 0, Math.PI);
      locoPlaque.position.set(0, yF + tunnelH + 0.006, zC - 0.04);
      cockpitGrp.add(locoPlaque);
    }
  });
})();
