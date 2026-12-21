// ============================================================================
// js/vehicles/cockpits/american_trucks_muscle.js
// Custom Analog Old-School Cockpits for Silvano 1500 (Silverado) & V-150 (F-150)
// + Modern Track Racing Cockpits for Corsair SS (Camaro) & Stallion GT (Mustang)
// ============================================================================
(function() {
  // --------------------------------------------------------------------------
  // 1. CLASSIC ANALOG AMERICAN TRUCK CLUSTER (Silvano 1500 / V-150)
  // --------------------------------------------------------------------------
  function createClassicTruckGaugeCanvas(brandTag, glowCol, needleCol) {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const drawDial = (cx, cy, r, frac, label, ticks, redStart, valStr) => {
      ctx.fillStyle = "#111310";
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#4d5248"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

      const startA = Math.PI * 0.78, sweep = Math.PI * 1.44;
      for (let i = 0; i <= ticks; i++) {
        const tf = i / ticks;
        const a = startA + tf * sweep;
        const isMaj = (i % 2 === 0);
        ctx.strokeStyle = (redStart !== null && tf >= redStart) ? "#e63946" : glowCol;
        ctx.lineWidth = isMaj ? 1.8 : 1.0;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - (isMaj ? 8 : 5)), cy + Math.sin(a) * (r - (isMaj ? 8 : 5)));
        ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
        ctx.stroke();
      }
      ctx.fillStyle = glowCol; ctx.font = "bold 7.5px monospace"; ctx.textAlign = "center";
      ctx.fillText(label, cx, cy - r * 0.30);
      if (valStr) {
        ctx.fillStyle = "#d8dcc8"; ctx.font = "bold 8px monospace";
        ctx.fillText(valStr, cx, cy + r * 0.56);
      }
      const na = startA + Math.max(0, Math.min(1, frac)) * sweep;
      ctx.strokeStyle = needleCol; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(na) * 5, cy - Math.sin(na) * 5);
      ctx.lineTo(cx + Math.cos(na) * (r - 6), cy + Math.sin(na) * (r - 6));
      ctx.stroke();
      ctx.fillStyle = "#2b2f2a";
      ctx.beginPath(); ctx.arc(cx, cy, 4.2, 0, Math.PI * 2); ctx.fill();
    };

    const draw = (st) => {
      // Matte dark charcoal recessed analog truck bezel
      ctx.fillStyle = "#181a17"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#3a3f38"; ctx.lineWidth = 3; ctx.strokeRect(3, 3, 378, 122);

      if (st.empGlitch > 0) {
        ctx.fillStyle = "#ff5533"; ctx.font = "bold 14px monospace"; ctx.textAlign = "center";
        ctx.fillText("IGNITION / ALT FAULT", 192, 68);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 750;
      const spdKmh = Math.max(0, Math.round(st.speedKmh || 0));
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 0.85));
      const tempC = Math.round(st.coolantTemp || 88);
      const oilFrac = Math.min(1, 0.35 + (rpm / 6000) * 0.55);
      const voltFrac = (rpm > 300) ? 0.68 : 0.42;

      // Left Aux Dials: OIL PSI & WATER TEMP
      drawDial(42, 38, 25, oilFrac, "OIL", 6, null, null);
      drawDial(42, 92, 25, Math.max(0, Math.min(1, (tempC - 40) / 85)), "TEMP", 6, 0.80, `${tempC}°`);

      // Main Twin Recessed Analog Dials: TACHOMETER (x1000) & SPEEDOMETER (KM/H)
      drawDial(132, 64, 48, Math.min(1, rpm / 6000), "RPM x1000", 12, 0.84, String(Math.round(rpm)));
      drawDial(252, 64, 48, Math.min(1, spdKmh / 180), "KM/H", 12, null, String(spdKmh));

      // Rolling Mechanical Odometer Box under Speedometer
      ctx.fillStyle = "#0a0b09"; ctx.fillRect(228, 96, 48, 14);
      ctx.strokeStyle = "#52584d"; ctx.lineWidth = 1; ctx.strokeRect(228, 96, 48, 14);
      ctx.fillStyle = "#e8ece0"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText("148204", 252, 106);

      // Right Aux Dials: VOLTS & FUEL
      drawDial(342, 38, 25, voltFrac, "VOLTS", 6, null, "14V");
      drawDial(342, 92, 25, fuelF, "FUEL", 6, null, `${Math.round(fuelF * 100)}%`);

      // Center Classic Column Shifter Indicator (P R N D 2 1)
      const g = st.gear || 0;
      const gIdx = g === -1 ? 1 : (g === 0 ? 2 : (g === 1 ? 5 : (g === 2 ? 4 : 3)));
      const gLabels = ["P", "R", "N", "D", "2", "1"];
      ctx.fillStyle = "#0c0e0b"; ctx.fillRect(184, 18, 16, 92);
      ctx.strokeStyle = "#41473e"; ctx.lineWidth = 1.2; ctx.strokeRect(184, 18, 16, 92);
      ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      for (let i = 0; i < gLabels.length; i++) {
        ctx.fillStyle = (i === gIdx) ? glowCol : "#424a3f";
        ctx.fillText(gLabels[i], 192, 31 + i * 14);
      }

      // Subtle Vintage Brand Plate
      ctx.fillStyle = "#8a9282"; ctx.font = "bold 7px monospace"; ctx.textAlign = "center";
      ctx.fillText(brandTag, 192, 122);
      tex.needsUpdate = true;
    };
    draw({ rpm: 750, speedKmh: 0, gear: 0, coolantTemp: 88, fuelFrac: 0.9 });
    return { tex, draw };
  }

  function buildClassicTruckDashDetails(cCtx, trimHex) {
    const { cockpitGrp, cfg, w, dashY, dashZ } = cCtx;
    const drvSign = cfg.rhd ? -1 : 1;
    const matWood   = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.42, metalness: 0.15 });
    const matVinyl  = new THREE.MeshStandardMaterial({ color: 0x222426, roughness: 0.85, metalness: 0.05 });
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xc8cfd6, roughness: 0.25, metalness: 0.82 });
    const matRadio  = new THREE.MeshBasicMaterial({ color: 0x35d47a });

    // Classic horizontal woodgrain / brushed-trim bezel across passenger & center dash
    const trimBar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.065, 0.03), matWood);
    trimBar.position.set(0, dashY + 0.04, dashZ - 0.145);
    cockpitGrp.add(trimBar);

    // Old-school AM/FM Cassette Stereo Head Unit + green LCD frequency bar
    const stereoBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.04), matVinyl);
    stereoBox.position.set(0, dashY - 0.02, dashZ - 0.155);
    cockpitGrp.add(stereoBox);
    const radioLcd = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.028), matRadio);
    radioLcd.rotation.y = Math.PI;
    radioLcd.position.set(-0.02, 0.015, -0.021);
    stereoBox.add(radioLcd);
    const cassSlot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.008), matChrome);
    cassSlot.position.set(-0.02, -0.022, -0.021);
    stereoBox.add(cassSlot);

    // 3 Chunky Analog Rotary HVAC Climate Control Knobs below stereo
    for (let ki = -1; ki <= 1; ki++) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.025, 10), matVinyl);
      knob.rotation.x = Math.PI * 0.5;
      knob.position.set(ki * 0.065, dashY - 0.11, dashZ - 0.165);
      cockpitGrp.add(knob);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.028, 8), matChrome);
      cap.rotation.x = Math.PI * 0.5;
      cap.position.set(ki * 0.065, dashY - 0.11, dashZ - 0.166);
      cockpitGrp.add(cap);
    }

    // Classic Steering-Column Automatic Gear Shifter Stalk
    const drvX = drvSign * w * 0.25;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.22, 6), matChrome);
    stalk.rotation.z = drvSign * 1.18;
    stalk.position.set(drvX - drvSign * 0.13, dashY - 0.01, dashZ - 0.22);
    cockpitGrp.add(stalk);
    const stalkKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.055, 8), matVinyl);
    stalkKnob.rotation.z = drvSign * 1.18;
    stalkKnob.position.set(drvX - drvSign * 0.22, dashY + 0.03, dashZ - 0.22);
    cockpitGrp.add(stalkKnob);

    // Heavy-duty Passenger Oh-Shit Grab Handle on passenger dash
    const grabX = -drvSign * w * 0.27;
    const grabBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 8), matVinyl);
    grabBar.rotation.z = Math.PI * 0.5;
    grabBar.position.set(grabX, dashY + 0.04, dashZ - 0.20);
    cockpitGrp.add(grabBar);
  }

  KK.CockpitBuilder.registerCustomCockpit("bowline_silvano1500", {
    createGauge: () => createClassicTruckGaugeCanvas("BOWLINE SILVANO 1500 • V8", "#5ef29d", "#ff6b35"),
    buildDashDetails: (cCtx) => buildClassicTruckDashDetails(cCtx, 0x5c361d)
  });

  KK.CockpitBuilder.registerCustomCockpit("valford_v150", {
    createGauge: () => createClassicTruckGaugeCanvas("VALFORD V-150 • HEAVY DUTY", "#ffb84d", "#ff4d2e"),
    buildDashDetails: (cCtx) => buildClassicTruckDashDetails(cCtx, 0x6b4423)
  });

  // --------------------------------------------------------------------------
  // 2. MODERN TRACK RACING COCKPITS (Corsair SS / Camaro & Stallion GT / Mustang)
  // --------------------------------------------------------------------------
  function createModernMuscleGaugeCanvas(titleTag, accentCol, subCol) {
    const cv = document.createElement("canvas");
    cv.width = 384; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const draw = (st) => {
      ctx.fillStyle = "#06080d"; ctx.fillRect(0, 0, 384, 128);
      ctx.strokeStyle = "#222b38"; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 380, 124);

      if (st.empGlitch > 0) {
        ctx.fillStyle = "#ff1e38"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
        ctx.fillText("TRACK ECU TELEMETRY FAULT", 192, 68);
        tex.needsUpdate = true; return;
      }

      const rpm = st.rpm || 950;
      const rpmFrac = Math.min(1, rpm / 7800);
      const spdKmh = Math.max(0, Math.round(st.speedKmh || 0));
      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      const tempC = Math.round(st.coolantTemp || 90);
      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));

      // Top 14-LED Sequential Shift-Light Strip
      for (let i = 0; i < 14; i++) {
        const lit = rpmFrac >= 0.42 + i * 0.04;
        const col = i >= 10 ? (rpm >= 7100 ? "#00f5ff" : "#ff1f3d") : (i >= 6 ? "#ffbe0b" : "#2de08b");
        ctx.fillStyle = lit ? col : "#141a24";
        ctx.fillRect(10 + i * 26.2, 6, 21, 8);
      }

      // Sweeping Digital Bar Tachometer
      ctx.fillStyle = "#101620"; ctx.fillRect(10, 19, 364, 16);
      const segs = 36;
      for (let i = 0; i < segs; i++) {
        const sf = i / segs;
        if (rpmFrac >= sf) {
          ctx.fillStyle = sf > 0.84 ? "#ff1f3d" : (sf > 0.65 ? "#ff9f1c" : accentCol);
          ctx.fillRect(12 + i * 10, 21, 8, 12);
        }
      }

      // Center Oversized Digital Gear Box
      ctx.fillStyle = rpm >= 7000 ? "#d9142c" : "#0e141e";
      ctx.fillRect(156, 42, 72, 64);
      ctx.strokeStyle = accentCol; ctx.lineWidth = 2.4; ctx.strokeRect(156, 42, 72, 64);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 48px monospace"; ctx.textAlign = "center";
      ctx.fillText(gTxt, 192, 91);

      // Left Performance Readout (Speed + Fuel + Mode)
      ctx.fillStyle = "#7a8da6"; ctx.font = "bold 8px monospace"; ctx.textAlign = "left";
      ctx.fillText("SPEED KM/H", 14, 52);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 30px monospace";
      ctx.fillText(String(spdKmh).padStart(3, " "), 14, 80);
      ctx.fillStyle = "#2de08b"; ctx.font = "bold 8.5px monospace";
      ctx.fillText(`FUEL ${Math.round(fuelF * 100)}%`, 14, 96);
      ctx.fillStyle = subCol;
      ctx.fillText("LAUNCH: RDY", 14, 108);

      // Right Performance Readout (RPM + Temps + Track Mode)
      ctx.fillStyle = "#7a8da6"; ctx.font = "bold 8px monospace"; ctx.textAlign = "right";
      ctx.fillText("V8 ENGINE RPM", 370, 52);
      ctx.fillStyle = accentCol; ctx.font = "bold 22px monospace";
      ctx.fillText(String(Math.round(rpm)), 370, 75);
      ctx.fillStyle = tempC > 108 ? "#ff2a4a" : "#ff9f43"; ctx.font = "bold 8.5px monospace";
      ctx.fillText(`H2O ${tempC}C  OIL ${tempC + 9}C`, 370, 96);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText("MODE: TRACK PRO", 370, 108);

      // Bottom Accent Motorsport Stripe
      ctx.fillStyle = accentCol; ctx.fillRect(10, 114, 96, 8);
      ctx.fillStyle = subCol; ctx.fillRect(106, 114, 34, 8);
      ctx.fillStyle = "#141a24"; ctx.fillRect(140, 114, 234, 8);
      ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 7.5px monospace"; ctx.textAlign = "right";
      ctx.fillText(titleTag, 370, 121);

      tex.needsUpdate = true;
    };
    draw({ rpm: 950, speedKmh: 0, gear: 1, coolantTemp: 90, fuelFrac: 1 });
    return { tex, draw };
  }

  function buildModernRacingDashDetails(cCtx, accentHex) {
    const { cockpitGrp, cfg, dashY, dashZ, matCarbDash, matRedBtn, matAmbScr } = cCtx;
    const matAccentScr = new THREE.MeshBasicMaterial({ color: accentHex });
    const matBezel = new THREE.MeshStandardMaterial({ color: 0x1b2028, roughness: 0.35, metalness: 0.65 });

    // Angled Carbon-Fiber Center Track Telemetry Touchscreen
    const scrHost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.032), matCarbDash);
    scrHost.position.set(0, dashY + 0.14, dashZ - 0.11);
    scrHost.rotation.y = cfg.rhd ? 0.16 : -0.16;
    cockpitGrp.add(scrHost);
    const scrDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.125), matAccentScr);
    scrDisp.rotation.y = Math.PI;
    scrDisp.position.set(0, 0, -0.017);
    scrHost.add(scrDisp);

    // Dual Center-Dash Auxiliary Track Gauge Pods (Boost / Oil Pressure)
    for (const gx of [-0.055, 0.055]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.045, 12), matBezel);
      pod.rotation.x = Math.PI * 0.5;
      pod.position.set(gx, dashY + 0.245, dashZ - 0.08);
      cockpitGrp.add(pod);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.026, 12), matAccentScr);
      face.rotation.y = Math.PI;
      face.position.set(gx, dashY + 0.245, dashZ - 0.104);
      cockpitGrp.add(face);
    }

    // Motorsport Toggle Switch Bank + Illuminated Red Push-Start Button
    const swBank = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.035), matCarbDash);
    swBank.position.set(0, dashY - 0.04, dashZ - 0.165);
    swBank.rotation.x = -0.35;
    cockpitGrp.add(swBank);
    const startBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.016, 12), matRedBtn);
    startBtn.rotation.x = Math.PI * 0.5 - 0.35;
    startBtn.position.set(-0.075, dashY - 0.035, dashZ - 0.184);
    cockpitGrp.add(startBtn);
    for (let ti = 0; ti < 3; ti++) {
      const tog = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.032, 0.018), matAmbScr);
      tog.position.set(-0.01 + ti * 0.044, dashY - 0.035, dashZ - 0.184);
      tog.rotation.x = -0.35;
      cockpitGrp.add(tog);
    }
  }

  KK.CockpitBuilder.registerCustomCockpit("corsair_ss", {
    createGauge: () => createModernMuscleGaugeCanvas("CORSAIR SS // TRACK TELEMETRY", "#00e5ff", "#ff2a44"),
    buildDashDetails: (cCtx) => buildModernRacingDashDetails(cCtx, 0x00d8ff)
  });

  KK.CockpitBuilder.registerCustomCockpit("stallion_gt", {
    createGauge: () => createModernMuscleGaugeCanvas("STALLION GT // PERFORMANCE PACK", "#ff6b1a", "#38bdf8"),
    buildDashDetails: (cCtx) => buildModernRacingDashDetails(cCtx, 0xff6b1a)
  });
})();
