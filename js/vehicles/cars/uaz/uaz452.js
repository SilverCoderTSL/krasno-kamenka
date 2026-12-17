// Auto-modularized vehicle builder: uaz452 (1968 Argent 700 "Bukhanka")
KK.VehicleBuilder.registerCar("uaz452", function(ctx) {
  const {
    vehicleId,
    vState,
    isLocal,
    isStaticProp,
    spec,
    root,
    chassis,
    cockpitCfg,
    popupHeadlights,
    basePaintHex,
    basePaintColor,
    cleanTireColor,
    mudBrownColor,
    snowWhiteColor,
    _usePhysicalPaint,
    matPaint,
    matTrim,
    matRubber,
    matCarbon,
    matGlass,
    matMetal,
    matGalv,
    matChrome,
    matSpring,
    matTire,
    rimHex,
    matRim,
    matBrake,
    matBrakeRotor,
    matBarrelIn,
    matHeadlightL,
    matHeadlightR,
    matHeadlight,
    matTaillightL,
    matTaillightR,
    matTaillight,
    matBlinker,
    matReverse,
    matEngineBlk,
    matDirtOverlay,
    hoodPivot
  } = ctx;
  let {
    cockpit,
    btrTurretPivot,
    btrGunGroup,
    btrMuzzleFlash,
    btrMuzzleTip,
    tankTurretPivot,
    tankGunPitch,
    tankBarrelSlide,
    tankMainFlash,
    tankCoaxFlash,
    trackSys,
    tankDriverHoodMesh,
    tankUpgVisuals,
    tankXrayAnim,
    gradTurretPivot,
    gradPodPitch,
    gradFlashMesh,
    shilkaTurretPivot,
    shilkaGunPitch,
    shilkaBarrels,
    shilkaRadarDish,
    shilkaFlashes,
    shilkaXrayAnim,
    p140SturmGroup,
    p140ApsFlash,
    p140XrayAnim,
    p140RwsPivot,
    p140RwsGunPitch,
    p140RwsMuzzleTip,
    matMainBarrelHot,
    matAutoBarrelHot,
    plateText,
    hlY,
    hlZ,
    hlSpread,
    roundHL
  } = ctx;

  {
      // ======================================================================
      // 1968 ARGENT 700 "BUKHANKA" (1:1 UAZ-452 SOVIET BREAD-LOAF VAN!)
      // Length: 4,363 mm | Width: 1,940 mm | Height: 2,064 mm | WB: 2,300 mm
      // ======================================================================
      plateText = "ARG-700"; roundHL = true; hlY = 0.89; hlZ = 2.18; hlSpread = 0.62;

      // PROCEDURAL WEATHERED, OXIDIZED, RUST-STREAKED 1968 SOVIET ENAMEL OVERLAY!
      const wCv = document.createElement("canvas");
      wCv.width = 512; wCv.height = 512;
      const wCtx = wCv.getContext("2d");
      wCtx.fillStyle = "#e6e4dc";
      wCtx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 95; i++) {
        const rx = ((i * 73) % 512), ry = ((i * 137) % 512), rr = 18 + (i % 44);
        const g = wCtx.createRadialGradient(rx, ry, 2, rx, ry, rr);
        g.addColorStop(0, i % 2 === 0 ? "rgba(255,250,235,0.22)" : "rgba(72,62,48,0.18)");
        g.addColorStop(1, "rgba(180,180,170,0)");
        wCtx.fillStyle = g; wCtx.fillRect(rx - rr, ry - rr, rr * 2, rr * 2);
      }
      const sillGr = wCtx.createLinearGradient(0, 0, 0, 512);
      sillGr.addColorStop(0.00, "rgba(110,56,28,0.34)");
      sillGr.addColorStop(0.16, "rgba(92,50,26,0.16)");
      sillGr.addColorStop(0.35, "rgba(0,0,0,0)");
      sillGr.addColorStop(0.85, "rgba(255,252,240,0.16)");
      sillGr.addColorStop(1.00, "rgba(128,64,30,0.22)");
      wCtx.fillStyle = sillGr; wCtx.fillRect(0, 0, 512, 512);
      for (let s = 0; s < 42; s++) {
        const sx = (s * 47 + 19) % 500, sy = (s * 83) % 440, sh = 18 + (s % 52);
        wCtx.fillStyle = (s % 3 === 0) ? "rgba(135,58,24,0.36)" : "rgba(58,48,38,0.22)";
        wCtx.fillRect(sx, sy, 2 + (s % 3), sh);
      }
      const weatherTex = new THREE.CanvasTexture(wCv);
      weatherTex.wrapS = THREE.RepeatWrapping; weatherTex.wrapT = THREE.RepeatWrapping;
      matPaint.map = weatherTex;
      matPaint.roughness = 0.80;
      matPaint.metalness = 0.06;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      matPaint.needsUpdate = true;

      const matRust       = new THREE.MeshStandardMaterial({ color: 0x6b3a22, roughness: 0.94, metalness: 0.16 , side: THREE.DoubleSide});
      const matOldRubber  = new THREE.MeshStandardMaterial({ color: 0x1b1d1c, roughness: 0.94, metalness: 0.04 });
      const matOldSteel   = new THREE.MeshStandardMaterial({ color: 0x222526, roughness: 0.78, metalness: 0.34 });
      const matDullChrome = new THREE.MeshStandardMaterial({
        color: 0xc2c8cc, emissive: 0x24282c, emissiveIntensity: 0.20,
        roughness: 0.34, metalness: 0.56
      });
      const matOldWireMesh = new THREE.MeshStandardMaterial({ color: 0x2a2e2c, map: this._getHoneycombTex(), roughness: 0.88, metalness: 0.22 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x222620, roughness: 0.92, metalness: 0.05, side: THREE.DoubleSide });
      const matVinylSeat  = new THREE.MeshStandardMaterial({ color: 0x3a2e25, roughness: 0.85, metalness: 0.04 });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x161814 });
      const matAmberGlass = new THREE.MeshStandardMaterial({ color: 0xe6680a, emissive: 0x6a2600, roughness: 0.26, metalness: 0.12 });
      const matAmberBeacon= new THREE.MeshStandardMaterial({ color: 0xf08c10, emissive: 0x7c3e00, roughness: 0.20, transparent: true, opacity: 0.86 });
      const matFuelStain  = new THREE.MeshBasicMaterial({ color: 0x1c1a16, transparent: true, opacity: 0.62, depthWrite: false });
      const matOldGlass   = new THREE.MeshStandardMaterial({
        color: 0x355c6c, emissive: 0x06141a, emissiveIntensity: 0.18,
        roughness: 0.14, metalness: 0.50,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matRust, matOldRubber, matOldSteel, matDullChrome, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const uHW = (z) => {
        let hw = 0.968;
        if (z > 1.72) hw -= 0.145 * Math.pow(clamp01((z - 1.72) / 0.42), 2.1);
        if (z < -1.78) hw -= 0.115 * Math.pow(clamp01((-1.78 - z) / 0.36), 2.0);
        return hw;
      };
      const uBotY = (z) => {
        let y = 0.435;
        if (z > 1.84) y += 0.045 * sstep(1.84, 2.14, z);
        else if (z < -1.74) y += 0.040 * sstep(-1.74, -2.14, z);
        for (const az of [1.18, -1.12]) {
          const d = Math.abs(z - az);
          if (d < 0.455) y = Math.max(y, 0.340 + Math.sqrt(Math.max(0, 0.455 * 0.455 - d * d)));
        }
        return y;
      };
      const uBeltY = 1.245;
      const uSideX = (z, u) => {
        const hw = uHW(z), yb = uBotY(z), py = yb + (uBeltY - yb) * u;
        const inArch = (Math.abs(z - 1.18) < 0.455) || (Math.abs(z + 1.12) < 0.455);
        const tuckBot = inArch ? 0.014 : 0.068;
        let xMag = hw - tuckBot * Math.pow(1 - u, 1.9) + 0.022 * Math.sin(u * Math.PI) - 0.018 * Math.pow(u, 2.6);
        xMag += 0.010 * Math.exp(-Math.pow((py - 1.16) / 0.032, 2));
        return xMag;
      };
      const uFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const tipZ = 2.155 + 0.072 * Math.sin(u * Math.PI * 0.92) * cFade;
        return tipZ - (tipZ - 2.065) * (tx * tx);
      };
      const uRearZ = (tx, u) => {
        const tipZ = -2.172 - 0.020 * Math.sin(u * Math.PI) * Math.max(0, 1 - tx * tx);
        return tipZ - (tipZ - (-2.085)) * (tx * tx);
      };

      const zStations = [
        -2.14, -1.98, -1.80, -1.62,
        -1.575, -1.52, -1.42, -1.28, -1.12, -0.96, -0.82, -0.72, -0.665,
        -0.60, -0.25, 0.10, 0.45, 0.68,
        0.725, 0.78, 0.88, 1.02, 1.18, 1.34, 1.48, 1.58, 1.635,
        1.72, 1.88, 2.02, 2.14
      ];

      // 1. SINGLE 360° WATERTIGHT ROUNDED BREAD-LOAF LOWER HULL
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yB = 0.48, yT = uBeltY, ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const u = j / vSteps;
            ring.push([tx * uSideX(2.14, u), yB + (yT - yB) * u, uFrontZ(tx, u)]);
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yB = 0.475, yT = uBeltY, ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const u = j / vSteps;
            ring.push([tx * uSideX(-2.14, u), yB + (yT - yB) * u, uRearZ(tx, u)]);
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const yb = uBotY(z), spanY = Math.max(0.08, uBeltY - yb), ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const u = j / vSteps;
            ring.push([sx * uSideX(z, u), yb + spanY * u, z]);
          }
          hullRings.push(ring);
        };
        for (let i = 0; i <= nEnd; i++) pushFrontCol(1.0 - (2.0 * i) / nEnd);
        for (let zi = zStations.length - 2; zi >= 1; zi--) pushSideCol(-1, zStations[zi]);
        for (let i = 0; i <= nEnd; i++) pushRearCol(-1.0 + (2.0 * i) / nEnd);
        for (let zi = 1; zi <= zStations.length - 2; zi++) pushSideCol(1, zStations[zi]);
        hullRings.push(hullRings[0]);
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.6, true));
      }

      // 2. 1965 BUKHANKA FACE: SUNKEN SEALED-BEAM HEADLIGHTS, AMBER DOMES & C-BUMPER!
      {
        const grShape = new THREE.Shape();
        grShape.moveTo(-0.42, -0.14); grShape.lineTo(0.42, -0.14);
        grShape.lineTo(0.32, 0.13);   grShape.quadraticCurveTo(0.28, 0.16, 0.22, 0.16);
        grShape.lineTo(-0.22, 0.16);  grShape.quadraticCurveTo(-0.28, 0.16, -0.32, 0.13);
        grShape.closePath();
        const grRimGeo = new THREE.ExtrudeGeometry(grShape, { depth: 0.028, bevelEnabled: true, bevelThickness: 0.010, bevelSize: 0.012, bevelSegments: 2 });
        const grRim = new THREE.Mesh(grRimGeo, matOldRubber);
        grRim.position.set(0, 0.655, 2.185); chassis.add(grRim);
        const grIn = new THREE.Mesh(new THREE.ShapeGeometry(grShape), matOldWireMesh);
        grIn.scale.set(0.90, 0.88, 1); grIn.position.set(0, 0.655, 2.226); chassis.add(grIn);

        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.105, 0.026), matPaint);
        flap.position.set(0, 0.895, 2.212); chassis.add(flap);
        const flapSeam = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.122, 0.016), matShutline);
        flapSeam.position.set(0, 0.895, 2.206); chassis.add(flapSeam);

        const crestHub = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 12), matDullChrome);
        crestHub.rotation.x = Math.PI / 2; crestHub.position.set(0, 1.045, 2.215); chassis.add(crestHub);
        for (const sx of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.014), matDullChrome);
          wing.position.set(sx * 0.068, 1.055, 2.215); wing.rotation.z = sx * 0.16; chassis.add(wing);
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hx = sx * 0.595, hy = 0.895, hz = 2.185;
          const grom = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.020, 10, 20), matOldRubber);
          grom.position.set(hx, hy, hz + 0.008); grom.rotation.y = sx * 0.18; chassis.add(grom);
          const chRing = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.008, 8, 20), matDullChrome);
          chRing.position.set(hx, hy, hz + 0.012); chRing.rotation.y = sx * 0.18; chassis.add(chRing);
          const hlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 10), sideLensMat);
          hlBulb.scale.set(1, 1, 0.42); hlBulb.position.set(hx, hy, hz + 0.006); chassis.add(hlBulb);

          const tx = sx * 0.625, ty = 0.665, tz = 2.172;
          const tRim = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.026, 14), matOldRubber);
          tRim.rotation.x = Math.PI / 2; tRim.position.set(tx, ty, tz); chassis.add(tRim);
          const tDome = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8), matAmberGlass);
          tDome.scale.set(1, 1, 0.65); tDome.position.set(tx, ty, tz + 0.010); chassis.add(tDome);
        }

        const fbPts = [[-0.90, 2.08], [-0.82, 2.20], [-0.52, 2.255], [0.00, 2.262], [0.52, 2.255], [0.82, 2.20], [0.90, 2.08]];
        const fbRings = [];
        for (const [bx, bz] of fbPts) fbRings.push([[bx, 0.495, bz - 0.05], [bx, 0.495, bz], [bx, 0.595, bz], [bx, 0.595, bz - 0.05]]);
        chassis.add(this._buildSmoothLoft(fbRings, matOldSteel, false, 1.0, true));
        for (const sx of [-1, 1]) {
          const towH = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.012, 6, 10), matRust);
          towH.rotation.y = Math.PI / 2; towH.position.set(sx * 0.42, 0.445, 2.20); chassis.add(towH);
        }
      }

      // 3. 100% WATERTIGHT SEAMLESS BREAD-LOAF UPPER CABIN, CURVED ROOF CAP & SPLIT BARN DOORS!
      const uRoofY = 1.915;
      {
        const nRX = 14;
        const uNoseTopX = (tx) => tx * (uSideX(2.14, 1.0) - 0.015);
        const uNoseTopZ = (tx) => uFrontZ(tx, 1.0) - 0.012;
        const uWsTopX   = (tx) => tx * 0.785;
        const uWsTopZ   = (tx) => 1.895 + 0.055 * (1 - tx * tx);
        const uRearTopX = (tx) => tx * 0.790;
        const uRearTopZ = (tx) => -2.005 - 0.045 * (1 - tx * tx);

        // Flush Curved 2-Piece Windshield anchored directly onto curved lower hull nose!
        const wsRings = [];
        for (let row = 0; row <= 4; row++) {
          const v = row / 4, rW = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const px = uNoseTopX(tx) + (uWsTopX(tx) - uNoseTopX(tx)) * v;
            const py = 1.230 + (1.825 - 1.230) * v + 0.014 * (1 - tx * tx) * v;
            const pz = uNoseTopZ(tx) + (uWsTopZ(tx) - uNoseTopZ(tx)) * v;
            rW.push([px, py, pz]);
          }
          wsRings.push(rW);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matOldGlass, true, 1.0, false));
        const wsRubR = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          wsRubR.push([[uNoseTopX(tx), 1.230, uNoseTopZ(tx) + 0.008], [uNoseTopX(tx), 1.270, uNoseTopZ(tx) + 0.004]]);
        }
        chassis.add(this._buildSmoothLoft(wsRubR, matOldRubber, false, 1.0, false));
        const wsSplit = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.62, 0.032), matOldRubber);
        wsSplit.position.set(0, 1.535, 2.045); wsSplit.rotation.x = -0.32; chassis.add(wsSplit);

        // SOLID CURVED FRONT FOREHEAD BROW (fuses windshield top y=1.825 seamlessly into roof dome!)
        const fBrowR = [];
        for (let row = 0; row <= 4; row++) {
          const v = row / 4, rRow = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const xB = uWsTopX(tx) + (tx * 0.855 - uWsTopX(tx)) * v;
            const dome = 0.068 * Math.sqrt(Math.max(0, 1 - 0.82 * tx * tx));
            const y0 = 1.815 + 0.014 * (1 - tx * tx), y1 = uRoofY - 0.010 + dome;
            const yB = y0 + (y1 - y0) * Math.sin(v * Math.PI * 0.5);
            const z0 = uWsTopZ(tx), z1 = 1.720 + 0.055 * (1 - tx * tx);
            const zB = z0 + (z1 - z0) * Math.pow(v, 1.15);
            rRow.push([xB, yB, zB]);
          }
          fBrowR.push(rRow);
        }
        chassis.add(this._buildSmoothLoft(fBrowR, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(fBrowR, matInteriorDk, false, 1.0, false));

        // SOLID CURVED REAR ROOF BROW (fuses rear roof dome seamlessly into rear barn doors!)
        const rBrowR = [];
        for (let row = 0; row <= 4; row++) {
          const v = row / 4, rRow = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const dome = 0.068 * Math.sqrt(Math.max(0, 1 - 0.82 * tx * tx));
            const xB = (tx * 0.855) + (uRearTopX(tx) - tx * 0.855) * v;
            const y0 = uRoofY - 0.010 + dome, y1 = 1.815 + 0.012 * (1 - tx * tx);
            const yB = y0 + (y1 - y0) * (1 - Math.cos(v * Math.PI * 0.5));
            const z0 = -1.840 - 0.045 * (1 - tx * tx), z1 = uRearTopZ(tx);
            const zB = z0 + (z1 - z0) * Math.pow(v, 0.85);
            rRow.push([xB, yB, zB]);
          }
          rBrowR.push(rRow);
        }
        chassis.add(this._buildSmoothLoft(rBrowR, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(rBrowR, matInteriorDk, false, 1.0, false));

        // MAIN DOMED BREAD-LOAF ROOF SKIN (exact shared edge coords with front brow, rear brow & cantrails!)
        const rZ = [1.720, 1.20, 0.55, -0.10, -0.75, -1.35, -1.840];
        const roofRings = [], headRings = [];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1);
          const fB = 0.055 * Math.pow(1 - uR, 2.0), rB = -0.045 * Math.pow(uR, 2.0);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const dome = 0.068 * Math.sqrt(Math.max(0, 1 - 0.82 * tx * tx));
            rT.push([tx * 0.855, uRoofY - 0.010 + dome, zB + (fB + rB) * (1 - tx * tx)]);
            rH.push([tx * 0.835, uRoofY - 0.038 + dome, zB + (fB + rB) * (1 - tx * tx)]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.4, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        for (const rz of [0.95, 0.10, -0.75, -1.50]) {
          const rRib = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.016, 0.045), matRust);
          rRib.position.set(0, 1.976, rz); chassis.add(rRib);
        }
        const bPlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.24), matOldSteel);
        bPlate.position.set(0, 1.985, 1.25); chassis.add(bPlate);
        const bCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.042, 14), matOldSteel);
        bCollar.position.set(0, 2.015, 1.25); chassis.add(bCollar);
        const bGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.115, 14), matAmberBeacon);
        bGlass.position.set(0, 2.085, 1.25); chassis.add(bGlass);

        for (const sx of [-1, 1]) {
          for (const az of [1.18, -1.12]) {
            const aR = [];
            for (let ai = 0; ai <= 14; ai++) {
              const ang = Math.PI * (1 - ai / 14);
              const pz = az + Math.cos(ang) * 0.455, py = 0.340 + Math.sin(ang) * 0.455;
              const xO = uHW(pz) - 0.012;
              aR.push([[sx * xO, py, pz], [sx * (xO - 0.12), py - 0.012, pz]]);
            }
            chassis.add(this._buildSmoothLoft(aR, matRust, sx < 0, 1.0, false));
          }

          const gutter = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 3.82), matRust);
          gutter.position.set(sx * 0.878, 1.835, -0.06); chassis.add(gutter);

          // Full-length solid side roof cantrail sealing roof edge down into top of windows & brows!
          const cantR = [
            [[sx * 0.855, 1.934,  1.72], [sx * 0.882, 1.770,  1.88]],
            [[sx * 0.855, 1.934,  0.00], [sx * 0.886, 1.770,  0.00]],
            [[sx * 0.855, 1.934, -1.84], [sx * 0.875, 1.770, -2.01]]
          ];
          chassis.add(this._buildSmoothLoft(cantR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(cantR, matInteriorDk, sx < 0, 1.0, false));

          const aR = [
            [[sx * 0.805, 1.230, 2.065], [sx * 0.925, 1.230, 2.015], [sx * 0.945, 1.230, 1.86]],
            [[sx * 0.775, 1.830, 1.900], [sx * 0.862, 1.830, 1.855], [sx * 0.882, 1.830, 1.72]]
          ];
          chassis.add(this._buildSmoothLoft(aR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(aR, matInteriorDk, sx < 0, 1.0, false));

          const blindR = [
            [[sx * 0.946, 1.230, 1.06], [sx * 0.946, 1.230, 0.38]],
            [[sx * 0.884, 1.835, 1.06], [sx * 0.884, 1.835, 0.38]]
          ];
          chassis.add(this._buildSmoothLoft(blindR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(blindR, matInteriorDk, sx < 0, 1.0, false));

          const midPR = [
            [[sx * 0.946, 1.230, -0.44], [sx * 0.946, 1.230, -0.60]],
            [[sx * 0.884, 1.835, -0.44], [sx * 0.884, 1.835, -0.60]]
          ];
          chassis.add(this._buildSmoothLoft(midPR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(midPR, matInteriorDk, sx < 0, 1.0, false));

          const rearPR = [
            [[sx * 0.942, 1.230, -1.70], [sx * 0.870, 1.230, -2.07], [sx * 0.68, 1.230, -2.145]],
            [[sx * 0.878, 1.835, -1.68], [sx * 0.810, 1.835, -1.99], [sx * 0.65, 1.835, -2.035]]
          ];
          chassis.add(this._buildSmoothLoft(rearPR, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(rearPR, matInteriorDk, sx < 0, 1.0, false));

          const sillB = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.036, 3.82), matOldRubber);
          sillB.position.set(sx * 0.935, 1.246, 0.02); chassis.add(sillB);

          const fWinR = [
            [[sx * 0.938, 1.230, 1.88], [sx * 0.878, 1.790, 1.74]],
            [[sx * 0.938, 1.230, 1.04], [sx * 0.878, 1.790, 1.04]]
          ];
          chassis.add(this._buildSmoothLoft(fWinR, matOldGlass, sx < 0, 1.0, false));
          const ventBar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.56, 0.022), matOldRubber);
          ventBar.position.set(sx * 0.914, 1.51, 1.56); ventBar.rotation.z = sx * 0.11; chassis.add(ventBar);

          for (const [zF, zB] of [[0.40, -0.46], [-0.58, -1.72]]) {
            const wR = [
              [[sx * 0.938, 1.230, zF], [sx * 0.880, 1.790, zF]],
              [[sx * 0.938, 1.230, zB], [sx * 0.880, 1.790, zB]]
            ];
            chassis.add(this._buildSmoothLoft(wR, matOldGlass, sx < 0, 1.0, false));
            const slideMul = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.55, 0.028), matOldRubber);
            slideMul.position.set(sx * 0.912, 1.51, (zF + zB) * 0.5); slideMul.rotation.z = sx * 0.11; chassis.add(slideMul);
            const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.032, Math.abs(zF - zB) + 0.02), matOldRubber);
            gTop.position.set(sx * 0.882, 1.778, (zF + zB) * 0.5); chassis.add(gTop);
          }

          for (let li = 0; li < 6; li++) {
            const louv = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.135), matShutline);
            louv.position.set(sx * 0.962, 1.12 - li * 0.032, 0.74); chassis.add(louv);
          }
          const fuelBox = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.18, 0.14), matOldSteel);
          fuelBox.position.set(sx * 0.948, 0.72, 0.62); chassis.add(fuelBox);
          const fuelDrip = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.24), matFuelStain);
          fuelDrip.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          fuelDrip.position.set(sx * 0.968, 0.56, 0.62); chassis.add(fuelDrip);

          const sideAmb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), matAmberGlass);
          sideAmb.position.set(sx * 0.914, 1.72, 0.96); chassis.add(sideAmb);

          for (const hz of [1.22, -0.32]) {
            const hnd = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.135), matDullChrome);
            hnd.position.set(sx * 0.972, 1.135, hz); chassis.add(hnd);
          }
          for (const hz of [1.80, 0.36]) {
            for (const hy of [1.14, 0.72]) {
              const hng = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.068, 8), matRust);
              hng.position.set(sx * 0.962, hy, hz); chassis.add(hng);
            }
          }

          const mStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.24, 6), matOldSteel);
          mStalk.rotation.z = Math.PI / 2; mStalk.position.set(sx * 0.99, 1.54, 1.82); chassis.add(mStalk);
          const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.215, 0.048), matDullChrome);
          mHead.position.set(sx * 1.09, 1.56, 1.82); chassis.add(mHead);

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.80, 1.66), matInteriorDk);
          dc.position.set(sx * 0.88, 0.82, 0.04); chassis.add(dc);
          const cargoUp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 1.20), matInteriorDk);
          cargoUp.position.set(sx * 0.86, 1.05, -1.35); chassis.add(cargoUp);
        }

        // 100% WATERTIGHT 50/50 SPLIT REAR BARN DOORS w/ TRANSPARENT TWIN WINDOWS (ZERO GAPS!)
        const rLowerBand = [[[-0.72, 1.228, -2.148], [0.72, 1.228, -2.148]], [[-0.70, 1.355, -2.126], [0.70, 1.355, -2.126]]];
        chassis.add(this._buildSmoothLoft(rLowerBand, matPaint, false, 1.0, true));
        chassis.add(this._buildSmoothLoft(rLowerBand, matInteriorDk, true, 1.0, false));
        const rUpperBand = [[[-0.67, 1.740, -2.055], [0.67, 1.740, -2.055]], [[-0.66, 1.835, -2.035], [0.66, 1.835, -2.035]]];
        chassis.add(this._buildSmoothLoft(rUpperBand, matPaint, false, 1.0, true));
        chassis.add(this._buildSmoothLoft(rUpperBand, matInteriorDk, true, 1.0, false));
        const rMidBand = [[[-0.085, 1.345, -2.128], [0.085, 1.345, -2.128]], [[-0.085, 1.750, -2.052], [0.085, 1.750, -2.052]]];
        chassis.add(this._buildSmoothLoft(rMidBand, matPaint, false, 1.0, true));
        chassis.add(this._buildSmoothLoft(rMidBand, matInteriorDk, true, 1.0, false));

        const rDoorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1.36, 0.014), matShutline);
        rDoorSeam.position.set(0, 1.16, -2.165); chassis.add(rDoorSeam);

        for (const sx of [-1, 1]) {
          const xIn = sx * 0.080, xOut = sx * 0.675;
          const rwR = [
            [[Math.min(xIn, xOut), 1.348, -2.126], [Math.max(xIn, xOut), 1.348, -2.126]],
            [[Math.min(xIn, xOut), 1.748, -2.052], [Math.max(xIn, xOut), 1.748, -2.052]]
          ];
          chassis.add(this._buildSmoothLoft(rwR, matOldGlass, false, 1.0, false));
          const gBot = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.032, 0.026), matOldRubber); gBot.position.set(sx * 0.378, 1.355, -2.126); chassis.add(gBot);
          const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.032, 0.026), matOldRubber); gTop.position.set(sx * 0.378, 1.742, -2.054); chassis.add(gTop);
          for (const gx of [sx * 0.092, sx * 0.655]) {
            const gSide = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.41, 0.026), matOldRubber);
            gSide.position.set(gx, 1.548, -2.090); gSide.rotation.x = 0.18; chassis.add(gSide);
          }
          for (const hy of [1.66, 1.24, 0.78]) {
            const rh = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.065, 8), matRust);
            rh.position.set(sx * 0.74, hy, -2.135); chassis.add(rh);
          }
        }
        const rHandle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.036), matDullChrome);
        rHandle.position.set(0.08, 0.98, -2.185); chassis.add(rHandle);
      }

      const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 3.86), matOldSteel); floorDeck.position.set(0, 0.48, 0.0); chassis.add(floorDeck);
      const doghouse = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.88), matInteriorDk); doghouse.position.set(0, 0.76, 1.28); chassis.add(doghouse);
      const rearWallIn = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.74, 0.05), matInteriorDk); rearWallIn.position.set(0, 0.86, -2.08); chassis.add(rearWallIn);
      for (const rz of [-0.15, -1.25]) {
        const sb = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.14, 0.44), matVinylSeat); sb.position.set(0, 0.76, rz); chassis.add(sb);
        const bk = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.44, 0.11), matVinylSeat); bk.position.set(0, 1.02, rz - 0.18); chassis.add(bk);
      }
      const underSpare = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.22, 16), matOldRubber);
      underSpare.position.set(0, 0.34, -1.68); chassis.add(underSpare);

      // 4. VINTAGE VERTICAL SOVIET FP-130 TAILLIGHTS, SPLIT STEEL BUMPERETTES & PINTLE!
      {
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const bmt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.14), matOldSteel);
          bmt.position.set(sx * 0.56, 0.525, -2.205); bmt.castShadow = true; chassis.add(bmt);
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.785, 0.88, -2.145);
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.285, 0.068), matOldRubber));
          const ambT = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.078, 0.024), matAmberGlass); ambT.position.set(0, 0.088, -0.036); tlGrp.add(ambT);
          const redM = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.105, 0.024), tMat);          redM.position.set(0, -0.008, -0.036); tlGrp.add(redM);
          const clrB = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.052, 0.024), matReverse);    clrB.position.set(0, -0.098, -0.036); tlGrp.add(clrB);
          chassis.add(tlGrp);
        }
        const pintle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.015, 6, 12), matRust);
        pintle.rotation.y = Math.PI / 2; pintle.position.set(0, 0.52, -2.23); chassis.add(pintle);
      }

      hoodPivot.position.set(0, 1.18, 2.08);
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matRust, 0.34, 0.78);
  }

  Object.assign(ctx, {
    cockpit,
    btrTurretPivot,
    btrGunGroup,
    btrMuzzleFlash,
    btrMuzzleTip,
    tankTurretPivot,
    tankGunPitch,
    tankBarrelSlide,
    tankMainFlash,
    tankCoaxFlash,
    trackSys,
    tankDriverHoodMesh,
    tankUpgVisuals,
    tankXrayAnim,
    gradTurretPivot,
    gradPodPitch,
    gradFlashMesh,
    shilkaTurretPivot,
    shilkaGunPitch,
    shilkaBarrels,
    shilkaRadarDish,
    shilkaFlashes,
    shilkaXrayAnim,
    p140SturmGroup,
    p140ApsFlash,
    p140XrayAnim,
    p140RwsPivot,
    p140RwsGunPitch,
    p140RwsMuzzleTip,
    matMainBarrelHot,
    matAutoBarrelHot,
    plateText,
    hlY,
    hlZ,
    hlSpread,
    roundHL
  });
});
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("uaz452", { arch: "soviet",   style: "ancient_soviet", rhd: false, beltY: 1.16, roofY: 1.94, seatZ:  1.16, yFloor: 0.72, cabW: 1.62, windZ: 2.02, windY: 1.54, windTilt: -0.16, dashDrop: 0.055, dashBack: 0.04, splitWind: true });
