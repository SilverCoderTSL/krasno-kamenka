// ============================================================================
// js/vehicles/cockpits/cockpit_tank.js
// Armored Tank Periscope Driver Bay & Telemetry Binnacle
// (T-72B, Pindad Harimau, PzKpfw 140A4, ZSU-23-4 Shilka)
// ============================================================================
(function() {
  function createTankGaugeCanvas(vehicleId = "t72") {
    const cv = document.createElement("canvas");
    cv.width = 320; cv.height = 128;
    const ctx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;

    const drawDial = (cx, cy, r, frac, valTxt, subTxt, col = "#63ff85") => {
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
      ctx.strokeStyle = "#1c2b22"; ctx.lineWidth = 5; ctx.stroke();
      const ang = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.75, ang);
      ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6));
      ctx.strokeStyle = "#ffbe0b"; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = "#e8f8ec"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
      ctx.fillText(valTxt, cx, cy + 5);
      ctx.fillStyle = "#7da88b"; ctx.font = "8.5px monospace";
      ctx.fillText(subTxt, cx, cy + 16);
    };

    const draw = (st) => {
      ctx.fillStyle = "#09110d"; ctx.fillRect(0, 0, 320, 128);
      ctx.strokeStyle = "#355240"; ctx.lineWidth = 2.5; ctx.strokeRect(2, 2, 316, 124);

      if (st.empGlitch > 0) {
        const isRad = (st.empKind === "radiation");
        drawDial(54, 48, 34, Math.random(), "ERR", "RPM", isRad ? "#00e5ff" : "#ff3b5c");
        drawDial(266, 48, 34, Math.random(), "???", "KM/H", isRad ? "#00e5ff" : "#ff3b5c");
        ctx.fillStyle = isRad ? "#00e5ff" : "#ff3b5c";
        ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
        ctx.fillText(isRad ? "RAD-EMP SCRAMBLE" : "SONIC INTERFERENCE", 160, 56);
        tex.needsUpdate = true;
        return;
      }

      const rpmNorm = Math.max(0, Math.min(1, (st.rpm || 600) / (st.redlineRpm || 2250)));
      const spdKmh = Math.round(st.speedKmh || 0);
      const is140 = !!st.isSchreckensfurst || vehicleId === "pzkpfw_140a4";
      const isHarimau = vehicleId === "harimau";
      const engLbl = is140 ? "MDV-16 RPM" : (isHarimau ? "CAT C13 RPM" : "V-84 RPM");
      drawDial(54, 48, 34, rpmNorm, String(Math.round(st.rpm || 600)), engLbl, "#63ff85");
      drawDial(266, 48, 34, Math.min(1, spdKmh / 85), String(spdKmh), "KM/H", "#ffd166");

      const gTxt = st.gear === -1 ? "R" : (st.gear === 0 ? "N" : String(st.gear || 1));
      ctx.fillStyle = "#ffd166"; ctx.font = "bold 20px monospace"; ctx.textAlign = "center";
      ctx.fillText(`GEAR ${gTxt}`, 160, 26);

      let gunTxt = "125mm: 3OF26 HE-FRAG";
      let gunCol = "#ffd166";
      if (is140) {
        const psh = st.p140ShellType || "ap140";
        gunTxt = psh === "ap140" ? "140mm: PzFz-140 AP" : (psh === "hesh140" ? "140mm: HESH-140" : (psh === "therm140" ? "140mm: THERMO-140" : "140mm: RLG-140K"));
        gunCol = psh === "ap140" ? "#00f5ff" : (psh === "therm140" ? "#ff7b1c" : "#ffd166");
      } else if (isHarimau) {
        gunTxt = st.t72ShellType === "ap" ? "105mm: M1060 APFSDS" : "105mm: M393 HE-FRAG";
        gunCol = st.t72ShellType === "ap" ? "#00f5ff" : "#ffd166";
      } else {
        const shLbl = st.t72ShellType === "therm" ? "3BK-THERM" : (st.t72ShellType === "ap" ? "3BM42 APFSDS" : "3OF26 HE-FRAG");
        gunTxt = `125mm: ${shLbl}`;
        gunCol = st.t72ShellType === "therm" ? "#ff7b1c" : (st.t72ShellType === "ap" ? "#00f5ff" : "#ffd166");
      }
      ctx.fillStyle = gunCol;
      ctx.font = "bold 11px monospace";
      ctx.fillText(gunTxt, 160, 44);

      const rRem = st.t72ReloadTimer || 0;
      const rTot = st.t72ReloadTotal || 6.5;
      const rFrac = rRem > 0 ? Math.max(0, Math.min(1, 1.0 - rRem / rTot)) : 1.0;
      ctx.fillStyle = "#16241b"; ctx.fillRect(102, 51, 116, 12);
      ctx.fillStyle = rRem > 0 ? "#ffb703" : "#2de08b";
      ctx.fillRect(102, 51, Math.round(116 * rFrac), 12);
      ctx.fillStyle = "#08100b"; ctx.font = "bold 9px monospace";
      ctx.fillText(rRem > 0 ? `AUTOLOADER ${rRem.toFixed(1)}s` : "BREECH READY", 160, 60);

      ctx.fillStyle = "#9ec4a8"; ctx.font = "bold 9.5px monospace";
      const secTxt = is140 ? `40mm: ${st.p140AutoAmmo || 0}` : (isHarimau ? `7.62mm: ${st.t72CoaxAmmo || 0}` : `14.5mm: ${st.t72CoaxAmmo || 0}`);
      ctx.fillText(`${secTxt}  |  ${Math.round(st.coolantTemp || 84)}°C`, 160, 78);

      const fuelF = Math.max(0, Math.min(1, st.fuelFrac !== undefined ? st.fuelFrac : 1));
      ctx.fillStyle = "#16241b"; ctx.fillRect(24, 94, 120, 8);
      ctx.fillStyle = fuelF < 0.2 ? "#ff3b5c" : "#4cc9f0"; ctx.fillRect(24, 94, Math.round(120 * fuelF), 8);
      ctx.fillStyle = "#9ec4a8"; ctx.font = "bold 8.5px monospace"; ctx.textAlign = "left";
      ctx.fillText(`DIESEL ${Math.round(fuelF * 100)}%`, 24, 114);

      ctx.textAlign = "right";
      const depth = st.waterDepth || 0;
      if (depth > 0.35) {
        ctx.fillStyle = st.hasT72Snorkel ? "#00e5ff" : "#ff3b5c";
        ctx.fillText(st.hasT72Snorkel ? `OPVT WADING ${depth.toFixed(1)}m` : `FLOOD RISK ${depth.toFixed(1)}m!`, 296, 114);
      } else {
        const thTxt = is140 ? ["DAY OPTIC", "TRI-BAND FLIR", "CRIMSON RED NVD"][st.thermalMode || 0] : ["DAY OPTIC", "FLIR THERMAL", "1PN51 NVG"][st.thermalMode || 0];
        ctx.fillStyle = st.thermalMode > 0 ? "#63ff85" : "#8fb399";
        ctx.fillText(thTxt, 296, 114);
      }

      tex.needsUpdate = true;
    };
    draw({ rpm: 600, speedKmh: 0, gear: 1, coolantTemp: 82, fuelFrac: 1, t72ShellType: "he", t72ReloadTimer: 0, t72CoaxAmmo: 300 });
    return { tex, draw };
  }

  function buildTankDriverCockpit(chassis, spec, isLocal, vehicleId = "t72") {
    const cfg = this.getConfig(vehicleId || "t72");
    const bay = new THREE.Group();
    bay.visible = false;
    chassis.add(bay);

    // Lightweight MeshLambertMaterial + MeshBasicMaterial prism glass: keeps 1st-person tank POV locked at 60 FPS!
    const matSeaGreen = new THREE.MeshLambertMaterial({ color: 0x263930 });
    const matDarkSteel = new THREE.MeshLambertMaterial({ color: 0x171d1a });
    const matPad = new THREE.MeshLambertMaterial({ color: 0x1d1a18 });
    const matBrass = new THREE.MeshLambertMaterial({ color: 0x8f7540 });
    const matPrismGlass = new THREE.MeshBasicMaterial({ color: 0x9ad8b8, transparent: true, opacity: 0.10, depthWrite: false, side: THREE.BackSide });
    const matGlowGrn = new THREE.MeshBasicMaterial({ color: 0x45ff7a });
    const matGlowAmb = new THREE.MeshBasicMaterial({ color: 0xffb703 });

    const cx = 0, cy = 1.66, cz = 1.96;

    // 1. Armored Sea-Green Driver Compartment
    const roofPlate = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.10, 1.38), matSeaGreen);
    roofPlate.position.set(cx, cy + 0.36, cz - 0.12); bay.add(roofPlate);
    const hatchRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 16), matDarkSteel);
    hatchRing.rotation.x = Math.PI / 2; hatchRing.position.set(cx, cy + 0.30, cz - 0.18); bay.add(hatchRing);

    for (const sx of [-1, 1]) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.88, 1.44), matSeaGreen);
      sideWall.position.set(sx * 0.74, cy - 0.06, cz - 0.12); bay.add(sideWall);
      for (const rz of [-0.35, 0.05, 0.35]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.76, 0.06), matDarkSteel);
        rib.position.set(sx * 0.68, cy - 0.06, cz + rz); bay.add(rib);
      }
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.15, 6), matBrass);
      pipe.rotation.x = Math.PI / 2; pipe.position.set(sx * 0.66, cy + 0.18, cz - 0.05); bay.add(pipe);
    }

    const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.90, 0.10), matSeaGreen);
    rearBulkhead.position.set(cx, cy - 0.06, cz - 0.82); bay.add(rearBulkhead);
    const lowerConsole = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.42, 0.56), matDarkSteel);
    lowerConsole.position.set(cx, cy - 0.34, cz + 0.38); bay.add(lowerConsole);

    // 2. THREE BEVELED TNPO-168 ARMORED PERISCOPE VISION SLITS
    const browPad = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.14, 0.18), matPad);
    browPad.position.set(cx, cy + 0.27, cz + 0.48); bay.add(browPad);
    const sillBar = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.10, 0.20), matDarkSteel);
    sillBar.position.set(cx, cy - 0.06, cz + 0.50); bay.add(sillBar);

    for (const sx of [-1, 1]) {
      const div = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.30, 0.14), matDarkSteel);
      div.position.set(sx * 0.34, cy + 0.10, cz + 0.50); bay.add(div);
      const outerDiv = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.16), matDarkSteel);
      outerDiv.position.set(sx * 0.68, cy + 0.10, cz + 0.42); bay.add(outerDiv);
      const sGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), matPrismGlass);
      sGlass.position.set(sx * 0.51, cy + 0.10, cz + 0.48);
      sGlass.rotation.y = sx * -0.22; bay.add(sGlass);
    }
    const cGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.24), matPrismGlass);
    cGlass.position.set(cx, cy + 0.10, cz + 0.52); bay.add(cGlass);

    // 3. LIVE ARMORED TANK TELEMETRY BINNACLE
    let gaugeSys = null;
    if (isLocal) {
      gaugeSys = createTankGaugeCanvas(vehicleId);
      const binnacleBox = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.23, 0.12), matDarkSteel);
      binnacleBox.position.set(cx, cy - 0.20, cz + 0.36); binnacleBox.rotation.x = -0.32; bay.add(binnacleBox);
      const gPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.19), new THREE.MeshBasicMaterial({ map: gaugeSys.tex }));
      gPlane.position.set(cx, cy - 0.195, cz + 0.292);
      gPlane.rotation.y = Math.PI; gPlane.rotation.x = 0.32;
      bay.add(gPlane);
    }

    for (let i = 0; i < 4; i++) {
      const lLed = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.02), i % 2 === 0 ? matGlowGrn : matGlowAmb);
      lLed.position.set(-0.42, cy - 0.15 - i * 0.045, cz + 0.34); bay.add(lLed);
      const rLed = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.02), i < 2 ? matGlowGrn : matGlowAmb);
      rLed.position.set( 0.42, cy - 0.15 - i * 0.045, cz + 0.34); bay.add(rLed);
    }

    // 4. DUAL MECHANICAL STEERING TILLER LEVERS
    const makeTiller = (tx) => {
      const piv = new THREE.Group();
      piv.position.set(tx, cy - 0.48, cz + 0.22);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.42, 8), matDarkSteel);
      rod.position.y = 0.21; piv.add(rod);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.13, 8), matPad);
      grip.position.y = 0.43; piv.add(grip);
      bay.add(piv);
      return piv;
    };
    const leverL = makeTiller(-0.28);
    const leverR = makeTiller( 0.28);

    bay.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    const eyeLocal = new THREE.Vector3(cx, cy + 0.10, cz - 0.04);

    return {
      cfg, cockpitGrp: bay, eyeLocal, gaugeSys, gaugeAccum: 0, _lastTankSig: "",
      update(dt, state) {
        const show = !!state.inCockpitCam;
        bay.visible = show;
        if (show) {
          const st = state.steerAngle || 0;
          leverL.rotation.x = -0.18 - Math.max(0,  st) * 0.85;
          leverR.rotation.x = -0.18 - Math.max(0, -st) * 0.85;
          if (gaugeSys) {
            this.gaugeAccum += dt;
            if (this.gaugeAccum >= 0.45) {
              this.gaugeAccum = 0;
              const tSig = `${Math.round(state.speedKmh || 0)}_${Math.round((state.rpm || 0) / 50)}_${state.gear || 0}_${state.t72ShellType || ""}_${state.p140ShellType || ""}_${Math.ceil((state.t72ReloadTimer || 0) * 5)}_${state.thermalMode || 0}_${state.empGlitch > 0 ? 1 : 0}`;
              if (tSig !== this._lastTankSig || state.empGlitch > 0) {
                this._lastTankSig = tSig;
                gaugeSys.draw(state);
              }
            }
          }
        }
      }
    };
  }

  KK.CockpitBuilder._createTankGaugeCanvas = createTankGaugeCanvas;
  KK.CockpitBuilder._buildTankDriverCockpit = buildTankDriverCockpit;
  KK.CockpitBuilder.registerCustomCockpit("t72_periscope", {
    buildFull: buildTankDriverCockpit
  });
})();
