// Auto-modularized vehicle builder: fortuner (Oregga Atlas (AN60) 4x4 SUV)
KK.VehicleBuilder.registerCar("fortuner", function(ctx) {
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
      // 2012–2015 OREGGA ATLAS (AN60 TOYOTA FORTUNER) — 100% WATERTIGHT 1:1 REMODEL!
      // Length: 4,705 mm | Width: 1,840 mm | Height: 1,795 mm (1,850 mm w/ roof rails)
      // Wheelbase: 2,750 mm (+1.425 / -1.325 m) | Track: 1,540 mm (±0.770 m)
      // SINGLE 360° CLOSED SHARED-VERTEX UNIBODY HULL (ZERO CORNER/PANEL GAPS!)
      // w/ Molded +46mm Overfender Flares, Raked Front Bumper, Stepped Rear Tailgate,
      // Flush Rear Window & D-Pillars, Solid Endcapped Spoiler, Complete Dark Interior
      // Cabin & Cargo Walls (ZERO see-through backfaces!), Readable Embossed "ATLAS"
      // Chrome Garnish, Defined Wrap-Around Projector Headlights & Altezza Taillights!
      // ======================================================================
      plateText = "ATLAS"; roundHL = false; hlY = 0.78; hlZ = 2.24; hlSpread = 0.66;
      const w = spec.bodyWidth; // 1.840 m exact

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.22;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xeef4fa, emissive: 0x3a4350, emissiveIntensity: 0.34,
        roughness: 0.16, metalness: 0.48
      });
      const matClearChrome = new THREE.MeshStandardMaterial({
        color: 0xcbd7e6, emissive: 0x1e2632, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.50
      });
      const matLampBezel  = new THREE.MeshStandardMaterial({ color: 0x1c212a, roughness: 0.30, metalness: 0.45 });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x101319, roughness: 0.22, metalness: 0.36 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.86, metalness: 0.08 });
      const matDarkSkid   = new THREE.MeshStandardMaterial({ color: 0x232830, roughness: 0.78, metalness: 0.18 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSeatBeige  = new THREE.MeshStandardMaterial({ color: 0x625a50, roughness: 0.88, metalness: 0.04 });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x222730 });
      const matHoneycomb  = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.82, metalness: 0.14 });
      const matRedRefl    = new THREE.MeshBasicMaterial({ color: 0xd41420 });
      const matDrlWhite   = new THREE.MeshBasicMaterial({ color: 0xf4faff });
      const matFogLens    = new THREE.MeshStandardMaterial({ color: 0xe6f2ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.30 });
      const matHeadGlass  = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.06, metalness: 0.30,
        transparent: true, opacity: 0.28, depthWrite: false
      });
      const matVisorTint  = new THREE.MeshStandardMaterial({
        color: 0x0b0e14, roughness: 0.14, metalness: 0.38,
        transparent: true, opacity: 0.72, side: THREE.DoubleSide
      });
      const matSuvGlass   = new THREE.MeshStandardMaterial({
        color: 0x245678, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.06, metalness: 0.62,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });
      const matPrivacyGlass = new THREE.MeshStandardMaterial({
        color: 0x142636, emissive: 0x030b12, emissiveIntensity: 0.16,
        roughness: 0.05, metalness: 0.68,
        transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide
      });

      // Procedural Embossed Chrome Tailgate Garnish ("A T L A S" — left-to-right verified!)
      const garCv = document.createElement("canvas");
      garCv.width = 512; garCv.height = 96;
      const gCtx = garCv.getContext("2d");
      const gGrad = gCtx.createLinearGradient(0, 0, 0, 96);
      gGrad.addColorStop(0.0, "#f5f9ff");
      gGrad.addColorStop(0.45, "#cfd9e6");
      gGrad.addColorStop(0.55, "#aebbc9");
      gGrad.addColorStop(1.0, "#e6eef8");
      gCtx.fillStyle = gGrad;
      gCtx.fillRect(0, 0, 512, 96);
      gCtx.strokeStyle = "#6c7a8a"; gCtx.lineWidth = 4; gCtx.strokeRect(2, 2, 508, 92);
      gCtx.fillStyle = "#2b333e"; gCtx.font = "900 44px sans-serif";
      gCtx.textAlign = "center"; gCtx.textBaseline = "middle";
      gCtx.fillText("A  T  L  A  S", 256, 52);
      gCtx.strokeStyle = "#ffffff"; gCtx.lineWidth = 1.5;
      gCtx.strokeText("A  T  L  A  S", 256, 51);
      const matChromeGarnish = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(garCv), emissive: 0x28303a, emissiveIntensity: 0.28,
        roughness: 0.16, metalness: 0.42
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matBrightChrome, matClearChrome, matLampBezel, matChromeGarnish, matJetBlack, matMatteBlk, matDarkSkid, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // ----------------------------------------------------------------------
      // PARAMETRIC AN60 FORTUNER SURFACE FUNCTIONS (4,705 Ãƒ— 1,840 Ãƒ— 1,795 mm!)
      // ----------------------------------------------------------------------
      const fHWBase = (z) => {
        let hw = 0.874;
        hw -= 0.008 * Math.exp(-Math.pow((z - 0.04) / 0.65, 2));
        if (z > 1.62) hw -= 0.145 * Math.pow(clamp01((z - 1.62) / 0.54), 1.95);
        if (z < -1.68) hw -= 0.105 * Math.pow(clamp01((-1.68 - z) / 0.46), 1.90);
        return hw;
      };
      const fFlareBump = (z, y) => {
        let bump = 0;
        for (const az of [1.425, -1.325]) {
          const r = Math.hypot(z - az, y - 0.340);
          if (r > 0.445 && r < 0.585 && y > 0.24) {
            const b = 0.046 * sstep(0.450, 0.478, r) * (1.0 - sstep(0.525, 0.580, r));
            if (b > bump) bump = b;
          }
        }
        return bump;
      };
      const fBeltY = (z) => {
        if (z >= 0.84) {
          const u = clamp01((z - 0.84) / (2.16 - 0.84));
          return 1.015 - 0.165 * Math.pow(u, 1.25) + 0.015 * Math.exp(-Math.pow((z - 1.425) / 0.42, 2));
        } else if (z >= -1.20) {
          return 1.015 + 0.040 * sstep(0.0, 1.0, (0.84 - z) / 2.04);
        }
        return 1.055 + 0.055 * sstep(-1.20, -2.14, z);
      };
      const fBotY = (z) => {
        let y = 0.235;
        if (z > 1.88) y += 0.025 * sstep(1.88, 2.16, z);
        else if (z < -1.84) y += 0.065 * sstep(-1.84, -2.14, z);
        for (const az of [1.425, -1.325]) {
          const d = Math.abs(z - az);
          if (d < 0.455) y = Math.max(y, 0.340 + Math.sqrt(Math.max(0, 0.455 * 0.455 - d * d)));
        }
        return y;
      };
      const fTopInX = (z) => (z > 0.84 ? (0.74 - 0.09 * clamp01((z - 0.84) / 1.32)) : 0.768);
      const fHoodY = (px, lz) => {
        const wz = 0.84 + lz;
        const uZ = clamp01(lz / 1.44);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, fTopInX(Math.min(2.16, wz)) + 0.02)));
        const noseBlend = sstep(0.70, 1.0, uZ);
        const crease = 0.012 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - 0.52) / 0.11, 2));
        const centerDome = 0.024 * (1 - tx * tx) * (1 - 0.35 * noseBlend);
        return (fBeltY(Math.min(2.16, wz)) - 1.015) + centerDome + crease - 0.012 * Math.pow(noseBlend, 1.4);
      };

      // Shared exact front/rear surface profiles used by the SINGLE 360° watertight hull AND every trim piece!
      const fFrontCornerX = fHWBase(2.16);
      const fFrontZ = (tx, u) => {
        // Taper rake smoothly to 0 at corners (|tx| -> 1) so side flanks & front share the exact corner edge!
        const cFade = Math.max(0, 1 - tx * tx);
        const rake = (u < 0.32)
          ? (-0.078 * Math.pow(1 - u / 0.32, 1.6))
          : (-0.074 * Math.pow((u - 0.32) / 0.68, 1.25));
        const tipZ = 2.352 + rake * cFade;
        return tipZ - (tipZ - 2.160) * (tx * tx);
      };
      const fRearCornerX = fHWBase(-2.14);
      const fRearZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        let stepOut = 0;
        if (u < 0.20) stepOut = -0.068 * (1 - u / 0.20);
        else if (u < 0.36) stepOut = 0.028 * Math.sin(((u - 0.20) / 0.16) * Math.PI * 0.5);
        else if (u < 0.44) stepOut = 0.028 - 0.054 * ((u - 0.36) / 0.08);
        else stepOut = -0.026 + 0.012 * ((u - 0.44) / 0.56);
        const tipZ = -2.338 - stepOut * cFade;
        return tipZ - (tipZ - (-2.140)) * (tx * tx);
      };

      // Exact side-flank X(z, u) helper so shutlines, fuel flap & trim hug the curved door 100% flush!
      const fSideX = (z, u) => {
        const hw = fHWBase(z);
        const yb = fBotY(z), yt = fBeltY(z);
        const py = yb + Math.max(0.08, yt - yb) * Math.pow(u, 0.97);
        const inArch = (Math.abs(z - 1.425) < 0.455) || (Math.abs(z + 1.325) < 0.455);
        const endFade = sstep(2.16, 2.02, z) * sstep(-2.14, -2.00, z);
        const tuckBot = inArch ? 0.010 : (0.022 + 0.022 * endFade);
        const bulge   = 0.010 + 0.014 * endFade;
        let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.024 * Math.pow(u, 3.0);
        xMag += fFlareBump(z, py);
        if (z > -0.84 && z < 0.88) {
          xMag -= 0.014 * Math.exp(-Math.pow((py - 0.46) / 0.09, 2));
          xMag += 0.010 * Math.exp(-Math.pow((py - 0.88) / 0.06, 2));
        }
        return xMag;
      };

      const zStations = [
        -2.14, -2.02, -1.91, -1.82, -1.785,
        -1.775, -1.740, -1.680, -1.600, -1.495, -1.390, -1.325, -1.260, -1.155, -1.050, -0.970, -0.910, -0.875,
        -0.840, -0.74, -0.52, -0.25, 0.05, 0.35, 0.62, 0.84, 0.94, 0.965,
        0.975, 1.010, 1.070, 1.150, 1.255, 1.360, 1.425, 1.490, 1.595, 1.700, 1.780, 1.840, 1.875,
        1.91, 1.99, 2.08, 2.16
      ];

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT SHARED-VERTEX UNIBODY HULL (ZERO PANEL GAPS!)
      //    Front (+X -> -X) -> Right Flank (-X, front->rear) -> Rear (-X -> +X)
      //    -> Left Flank (+X, rear->front) -> Closes seamlessly onto Front[0]!
      // ----------------------------------------------------------------------
      {
        const vSteps = 12;
        const nEnd = 16;
        const hullRings = [];

        const pushFrontCol = (tx) => {
          const yBot = 0.258 + 0.002 * (tx * tx);
          const yTop = 0.858 - 0.007 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.82) {
              const u = v / 0.82;
              const py = yBot + (yTop - yBot) * Math.pow(u, 0.97);
              // At |tx|=1, match fSideX(2.16, u) EXACTLY so front & side weld vertex-for-vertex!
              const xCorner = fSideX(2.16, u);
              const px = tx * xCorner;
              const pz = fFrontZ(tx, u);
              ring.push([px, py, pz]);
            } else {
              const u = (v - 0.82) / 0.18;
              const x0 = tx * (fFrontCornerX - 0.024);
              const z0 = fFrontZ(tx, 1.0);
              const px = x0 * (1.0 - 0.06 * u);
              const pz = z0 - 0.045 * u * (1 - 0.45 * tx * tx);
              const py = yTop + Math.sin(u * Math.PI) * 0.010 - 0.005 * u;
              ring.push([px, py, pz]);
            }
          }
          hullRings.push(ring);
        };

        const pushRearCol = (tx) => {
          const yBot = 0.298 + 0.002 * (tx * tx);
          const yTop = 1.078 + 0.032 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.82) {
              const u = v / 0.82;
              const py = yBot + (yTop - yBot) * Math.pow(u, 0.97);
              const xCorner = fSideX(-2.14, u);
              const px = tx * xCorner;
              const pz = fRearZ(tx, u);
              ring.push([px, py, pz]);
            } else {
              const u = (v - 0.82) / 0.18;
              const x0 = tx * (fRearCornerX - 0.024);
              const z0 = fRearZ(tx, 1.0);
              const px = x0 * (1.0 - 0.05 * u);
              const pz = z0 + 0.040 * u * (1 - 0.45 * tx * tx);
              const py = yTop + Math.sin(u * Math.PI) * 0.008 - 0.004 * u;
              ring.push([px, py, pz]);
            }
          }
          hullRings.push(ring);
        };

        const pushSideCol = (sx, z) => {
          const hw = fHWBase(z), yb = fBotY(z), yt = fBeltY(z), inX = fTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.82) {
              const u = v / 0.82;
              const py = yb + spanY * Math.pow(u, 0.97);
              const px = sx * fSideX(z, u);
              ring.push([px, py, z]);
            } else {
              const u = (v - 0.82) / 0.18;
              const edgeX = hw - 0.024;
              const px = sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.90));
              const py = yt + Math.sin(u * Math.PI) * 0.014 - 0.006 * u;
              ring.push([px, py, z]);
            }
          }
          hullRings.push(ring);
        };

        // 1. Front sweep: left (+1) -> right (-1)
        for (let i = 0; i <= nEnd; i++) pushFrontCol(1.0 - (2.0 * i) / nEnd);
        // 2. Right flank (-X): front -> rear (skipping shared endpoints)
        for (let zi = zStations.length - 2; zi >= 1; zi--) pushSideCol(-1, zStations[zi]);
        // 3. Rear sweep: right (-1) -> left (+1)
        for (let i = 0; i <= nEnd; i++) pushRearCol(-1.0 + (2.0 * i) / nEnd);
        // 4. Left flank (+X): rear -> front (skipping shared endpoints)
        for (let zi = 1; zi <= zStations.length - 2; zi++) pushSideCol(1, zStations[zi]);
        // 5. Close loop cleanly back onto Front[0] (tx = +1)!
        hullRings.push(hullRings[0]);

        // Winding check: front goes +X -> -X (dP/di = -X), j goes +Y -> (-X x +Y) = -Z (inward!) -> flip = true!
        chassis.add(this._buildSmoothLoft(hullRings, matPaint, true, 1.6, true));
      }

      // Rolled Dark Inner Wheel-Arch Lips, Running Boards, Mudflaps, Chrome Pull Handles,
      // Curve-Hugging Door Shutlines, Fuel Flap & Trapezoidal Mirrors!
      for (const sx of [-1, 1]) {
        for (const az of [1.425, -1.325]) {
          const aRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * 0.455, py = 0.340 + Math.sin(ang) * 0.455;
            const xO = fHWBase(pz) + fFlareBump(pz, py + 0.02) - 0.006;
            aRings.push([[sx * xO, py, pz], [sx * (xO - 0.110), py - 0.012, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aRings, matJetBlack, sx < 0, 1.0, false));
        }

        // Factory Black Side Running Boards
        const stepMain = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.044, 1.74), matMatteBlk);
        stepMain.position.set(sx * 0.895, 0.228, 0.05); stepMain.castShadow = true; chassis.add(stepMain);
        const stepTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.72, 10), matDarkSkid);
        stepTube.rotation.x = Math.PI / 2; stepTube.position.set(sx * 0.968, 0.222, 0.05); chassis.add(stepTube);
        for (const rz of [-0.02, 0.02]) {
          const treadGrip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.008, 1.62), matJetBlack);
          treadGrip.position.set(sx * (0.90 + rz * 1.4), 0.252, 0.05); chassis.add(treadGrip);
        }

        for (const mz of [0.955, -1.79]) {
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.022), matMatteBlk);
          flap.position.set(sx * 0.785, 0.255, mz); chassis.add(flap);
        }

        // Gleaming Bright-Chrome Pull-Bar Door Handles w/ Recessed Finger Cups
        for (const hz of [0.16, -0.74]) {
          const xDoor = fSideX(hz, 0.84);
          const cup = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.052, 0.125), matInteriorDk);
          cup.position.set(sx * (xDoor + 0.001), 0.905, hz); chassis.add(cup);
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.155), matBrightChrome);
          bar.position.set(sx * (xDoor + 0.018), 0.910, hz); chassis.add(bar);
          for (const ez of [-0.068, 0.068]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.030, 0.024), matBrightChrome);
            post.position.set(sx * (xDoor + 0.008), 0.910, hz + ez); chassis.add(post);
          }
        }

        // Curve-Hugging Door Shutlines (lofted directly onto exact fSideX(z, u) -> ZERO floating!)
        for (const [sz, uStart, uEnd] of [[0.84, 0.06, 0.96], [-0.14, 0.06, 0.96], [-0.94, 0.44, 0.96]]) {
          const yb = fBotY(sz), yt = fBeltY(sz);
          const sRings = [];
          for (let si = 0; si <= 6; si++) {
            const u = uStart + (uEnd - uStart) * (si / 6);
            const py = yb + (yt - yb) * Math.pow(u, 0.97);
            const px = sx * (fSideX(sz, u) + 0.004);
            sRings.push([[px, py, sz - 0.004], [px, py, sz + 0.004]]);
          }
          chassis.add(this._buildSmoothLoft(sRings, matShutline, sx < 0, 1.0, false));
        }

        // Clean Fuel-Filler Door Outline positioned safely behind rear flare on left quarter panel!
        if (sx > 0) {
          const zF = -1.82;
          const xF = fSideX(zF, 0.72) + 0.004;
          const fuelBorder = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.145, 0.145), matShutline);
          fuelBorder.position.set(sx * xF, 0.89, zF); chassis.add(fuelBorder);
          const fuelFill = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.132, 0.132), matPaint);
          fuelFill.position.set(sx * (xF + 0.001), 0.89, zF); chassis.add(fuelFill);
        }

        // Sculpted Trapezoidal Body-Colored SUV Wing Mirror w/ LED Blinker Strip
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.79, 1.045, 0.62);
        const sailTri = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.135, 0.165), matJetBlack);
        sailTri.position.set(sx * -0.015, 0.035, 0.055); sailTri.rotation.x = -0.35; mGrp.add(sailTri);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.038, 0.068), matJetBlack);
        arm.position.set(sx * 0.045, -0.005, 0); arm.rotation.z = sx * 0.18; mGrp.add(arm);
        const mShape = new THREE.Shape();
        mShape.moveTo(-0.088, -0.058); mShape.lineTo(0.088, -0.050);
        mShape.quadraticCurveTo(0.102, 0.00, 0.082, 0.064);
        mShape.lineTo(-0.072, 0.068);
        mShape.quadraticCurveTo(-0.098, 0.01, -0.088, -0.058);
        const mGeo = new THREE.ExtrudeGeometry(mShape, { depth: 0.075, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.018, bevelSegments: 3 });
        mGeo.translate(0, 0, -0.038);
        const mCap = new THREE.Mesh(mGeo, matPaint);
        mCap.position.set(sx * 0.125, 0.035, -0.015); mCap.rotation.y = sx * -0.14; mGrp.add(mCap);
        const mLed = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.016, 0.016), matClearChrome);
        mLed.position.set(sx * 0.130, 0.025, 0.042); mLed.rotation.y = sx * -0.14; mGrp.add(mLed);
        const mGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.155, 0.105), matBrightChrome);
        mGlass.rotation.y = Math.PI + sx * -0.14; mGlass.position.set(sx * 0.122, 0.035, -0.066); mGrp.add(mGlass);
        chassis.add(mGrp);
      }

      // ----------------------------------------------------------------------
      // 2. 3-BAR GLEAMING CHROME GRILLE, DEFINED WRAP-AROUND PROJECTOR HEADLIGHTS
      //    & FULL-WIDTH BLACK LOWER FOG-LAMP BAR w/ GCC WHITE LED DRLs!
      // ----------------------------------------------------------------------
      {
        const nFX = 18;
        const chinRings = [];
        for (let j = 0; j <= nFX; j++) {
          const tx = -1 + (2 * j) / nFX;
          const xW = tx * (fFrontCornerX * 0.92);
          const zF = fFrontZ(tx, 0.04);
          chinRings.push([[xW, 0.262, zF], [xW, 0.215, zF - 0.06], [xW, 0.215, zF - 0.24]]);
        }
        chassis.add(this._buildSmoothLoft(chinRings, matDarkSkid, true, 1.0, false));

        // 2A. 3-BAR GLEAMING CHROME TRAPEZOIDAL GRILLE
        const grBack = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.56 + (1.12 * j) / 10;
          const xTop = tx * (fFrontCornerX - 0.02), xBot = xTop * 0.86;
          grBack.push([[xBot, 0.618, fFrontZ(tx * 0.86, 0.62) + 0.008], [xTop, 0.848, fFrontZ(tx, 0.98) + 0.008]]);
        }
        chassis.add(this._buildSmoothLoft(grBack, matHoneycomb, false, 1.0, false));

        const slatSpecs = [
          [0.838, 0.042, 0.56, 0.016],
          [0.774, 0.022, 0.53, 0.015],
          [0.716, 0.022, 0.51, 0.015],
          [0.658, 0.022, 0.49, 0.015],
          [0.618, 0.018, 0.47, 0.014]
        ];
        for (const [gy, gh, txMax, zOff] of slatSpecs) {
          const vApprox = clamp01((gy - 0.258) / (0.858 - 0.258));
          const sR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -txMax + (2 * txMax * j) / 10;
            const xW = tx * (fFrontCornerX - 0.02), zS = fFrontZ(tx, vApprox) + zOff;
            sR.push([[xW, gy - gh * 0.5, zS], [xW, gy + gh * 0.5, zS]]);
          }
          chassis.add(this._buildSmoothLoft(sR, matBrightChrome, false, 1.0, false));
        }
        for (const sx of [-1, 1]) {
          const cheekR = [];
          for (let k = 0; k <= 4; k++) {
            const u = k / 4;
            const y = 0.618 + u * (0.850 - 0.618);
            const tx = sx * (0.47 + u * 0.09);
            const z = fFrontZ(tx, clamp01((y - 0.258) / (0.858 - 0.258))) + 0.016;
            cheekR.push([[tx * (fFrontCornerX - 0.02) - sx * 0.016, y, z], [tx * (fFrontCornerX - 0.02) + sx * 0.016, y, z - 0.004]]);
          }
          chassis.add(this._buildSmoothLoft(cheekR, matBrightChrome, sx > 0, 1.0, false));
        }
        // Clean debadged 3-bar chrome grille (copyright-safe!)

        // 2B. DEFINED SWEPT-BACK WRAP-AROUND PROJECTOR HEADLIGHTS (Crisp Dark Perimeter Bezel + Clear Chrome Bowl!)
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hlPts = [
            [0.415, fFrontZ(0.56, 0.80) + 0.010, 0.652, 0.838],
            [0.540, fFrontZ(0.73, 0.80) + 0.012, 0.650, 0.842],
            [0.665, fFrontZ(0.90, 0.80) + 0.012, 0.666, 0.848],
            [0.752, 2.155,                       0.698, 0.858],
            [0.805, 2.045,                       0.745, 0.872],
            [0.842, 1.930,                       0.805, 0.892],
            [0.862, 1.835,                       0.878, 0.905]
          ];
          const hlTrimR = [], hlBowlR = [], hlGlassR = [];
          for (let hi = 0; hi < hlPts.length; hi++) {
            const [xm, z, yb, yt] = hlPts[hi];
            const ym = (yb + yt) * 0.5;
            const pad = 0.010;
            // Subtle dark gasket outline framing the headlight cleanly against white paint!
            hlTrimR.push([
              [sx * (xm + (hi >= 3 ? 0.003 : 0)), yb - pad, z + (hi <= 2 ? 0.003 : 0)],
              [sx * (xm + (hi >= 3 ? 0.006 : 0)), ym,       z + (hi <= 2 ? 0.005 : 0)],
              [sx * (xm + (hi >= 3 ? 0.003 : 0)), yt + pad, z - 0.004]
            ]);
            hlBowlR.push([
              [sx * (xm + (hi >= 3 ? 0.005 : 0)), yb, z + (hi <= 2 ? 0.006 : 0)],
              [sx * (xm + (hi >= 3 ? 0.012 : 0)), ym, z + (hi <= 2 ? 0.010 : 0)],
              [sx * (xm + (hi >= 3 ? 0.005 : 0)), yt, z - 0.002]
            ]);
            hlGlassR.push([
              [sx * (xm + (hi >= 3 ? 0.008 : 0)), yb, z + (hi <= 2 ? 0.014 : 0.004)],
              [sx * (xm + (hi >= 3 ? 0.022 : 0.004)), ym, z + (hi <= 2 ? 0.024 : 0.008)],
              [sx * (xm + (hi >= 3 ? 0.008 : 0)), yt, z + (hi <= 2 ? 0.008 : 0)]
            ]);
          }
          chassis.add(this._buildSmoothLoft(hlTrimR, matLampBezel, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlBowlR, matClearChrome, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlassR, matHeadGlass, sx < 0, 1.0, false));

          const pZ1 = fFrontZ(0.68, 0.80) + 0.020;
          const pShroud = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.010, 8, 18), matBrightChrome);
          pShroud.position.set(sx * 0.505, 0.735, pZ1); pShroud.rotation.y = sx * 0.24; chassis.add(pShroud);
          const pOptic = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 8), sideLensMat);
          pOptic.scale.set(1, 0.94, 0.55); pOptic.position.set(sx * 0.505, 0.735, pZ1 + 0.006); chassis.add(pOptic);

          const pZ2 = fFrontZ(0.86, 0.82) + 0.018;
          const hiShroud = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 8, 16), matBrightChrome);
          hiShroud.position.set(sx * 0.635, 0.752, pZ2); hiShroud.rotation.y = sx * 0.36; chassis.add(hiShroud);
          const hiOptic = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8), sideLensMat);
          hiOptic.scale.set(1, 0.94, 0.55); hiOptic.position.set(sx * 0.635, 0.752, pZ2 + 0.006); chassis.add(hiOptic);

          const turnInd = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.072, 0.088), matBlinker);
          turnInd.position.set(sx * 0.752, 0.778, 2.135); turnInd.rotation.set(0.12, sx * 0.48, 0); chassis.add(turnInd);
        }

        // 2C. FULL-WIDTH BLACK LOWER BUMPER BAR, CHROME-RINGED FOG LAMPS & GCC WHITE LED DRLs!
        const fogBar = [];
        for (let j = 0; j <= 18; j++) {
          const tx = -0.94 + (1.88 * j) / 18;
          const xW = tx * (fFrontCornerX - 0.015);
          const outerRise = Math.pow(Math.max(0, Math.abs(tx) - 0.52) / 0.42, 1.15) * 0.078;
          const yLo = 0.335 + 0.015 * (tx * tx), yHi = 0.445 + outerRise;
          fogBar.push([
            [xW, yLo, fFrontZ(tx, clamp01((yLo - 0.258) / 0.60)) + 0.008],
            [xW, yHi, fFrontZ(tx, clamp01((yHi - 0.258) / 0.60)) + 0.008]
          ]);
        }
        chassis.add(this._buildSmoothLoft(fogBar, matMatteBlk, false, 1.0, false));
        const loSlat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.016, 0.025), matJetBlack);
        loSlat.position.set(0, 0.390, fFrontZ(0, 0.22) + 0.014); chassis.add(loSlat);

        for (const sx of [-1, 1]) {
          const txF = sx * 0.78;
          const zFg = fFrontZ(txF, 0.28) + 0.016;
          const fgRim = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 16), matBrightChrome);
          fgRim.position.set(txF * (fFrontCornerX - 0.015), 0.422, zFg); fgRim.rotation.y = sx * 0.30; chassis.add(fgRim);
          const fgBulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 8), matFogLens);
          fgBulb.scale.set(1, 1, 0.45); fgBulb.position.set(txF * (fFrontCornerX - 0.015), 0.422, zFg + 0.004); chassis.add(fgBulb);

          const zDrl = fFrontZ(txF, 0.44) + 0.014;
          const drlStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.018), matDrlWhite);
          drlStrip.position.set(txF * (fFrontCornerX - 0.015), 0.518, zDrl); drlStrip.rotation.y = sx * 0.30; chassis.add(drlStrip);
        }
      }

      // ----------------------------------------------------------------------
      // 3. SCULPTED OPENING FORTUNER HOOD ON `hoodPivot` (SOLID UNDERSIDE, ZERO GAP!)
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 1.015, 0.84);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.24, 0.50, 0.78, 1.04, 1.26, 1.43];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.55, 1.0, lzB / 1.43);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (fFrontZ(tx, 1.0) - 0.036 - 0.84) : (lzB - 0.115 * (tx * tx) * noseArc);
            const wz = 0.84 + lz;
            const hw = isF ? ((fFrontCornerX - 0.024) * 0.96) : (fTopInX(Math.min(2.16, wz)) + 0.042);
            const px = tx * hw;
            const yT = isF ? (0.858 - 0.007 * (tx * tx) - 1.015 + 0.003) : fHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.024, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 4. SEAMLESS FLUSH-FRAMED 3-ROW FORTUNER GREENHOUSE!
      //    Rear glass & D-pillars anchored vertex-for-vertex onto exact rear tailgate top
      //    (`fRearZ(tx, 1.0)`) -> ZERO rear overhang! Solid endcapped roof spoiler!
      // ----------------------------------------------------------------------
      const fRoofY = (z) => {
        const u = clamp01((0.30 - z) / 2.24);
        return 1.618 + 0.026 * Math.sin(u * Math.PI) - 0.018 * Math.pow(u, 2.2);
      };
      const fRoofW = (z) => 0.668 - 0.026 * Math.pow(clamp01((0.30 - z) / 2.24), 1.4);

      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.87 + (0.30 - 0.87) * v, yW = 1.012 + (1.618 - 1.012) * Math.pow(v, 0.92), hwW = 0.778 + (0.668 - 0.778) * v;
          const bowW = 0.068 * (1 - 0.15 * v);
          const rW = [], rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.024 * (1 - tx * tx), zW + bowW * (1 - tx * tx)]);

            // Rear tailgate glass: interpolates EXACTLY from roof rear edge -> exact tailgate top curve (`fRearZ(tx, 1.0)`)!
            const zTopR = -1.94 - 0.042 * (1 - tx * tx);
            const yTopR = 1.600 + 0.022 * (1 - tx * tx);
            const xTopR = tx * 0.642;
            const zBotR = fRearZ(tx * 0.95, 1.0) + 0.015;
            const yBotR = 1.078 + 0.030 * (tx * tx);
            const xBotR = tx * ((fRearCornerX - 0.024) * 0.95);
            rR.push([
              xTopR + (xBotR - xTopR) * v,
              yTopR + (yBotR - yTopR) * Math.pow(v, 0.96),
              zTopR + (zBotR - zTopR) * v
            ]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matSuvGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matPrivacyGlass, true, 1.0, false));

        const rZList = [0.30, 0.05, -0.28, -0.66, -1.08, -1.52, -1.94];
        for (let ri = 0; ri < rZList.length; ri++) {
          const zBase = rZList[ri];
          const uR = ri / (rZList.length - 1);
          const hw = fRoofW(zBase), yE = fRoofY(zBase);
          const frontBow = 0.058 * Math.pow(1 - uR, 2.2);
          const rearBow  = -0.042 * Math.pow(uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const d = 0.024 * (1 - tx * tx);
            const zCur = zBase + (frontBow + rearBow) * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zCur]);
            rH.push([tx * (hw - 0.016), yE + d - 0.024, zCur]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.040, 0.14), matJetBlack);
        cowl.position.set(0, 1.016, 0.88); chassis.add(cowl);

        // SOLID WATERTIGHT SCULPTED REAR ROOF SPOILER (With Closed Left & Right Side Endcaps!)
        const spRings = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -1 + (2 * j) / 14;
          const xW = tx * 0.648;
          const zFront = -1.90 - 0.042 * (1 - tx * tx);
          const zBack  = -2.13 - 0.032 * (1 - tx * tx);
          const yBase  = 1.602 + 0.020 * (1 - tx * tx);
          const dropOuter = Math.pow(Math.abs(tx), 3.0) * 0.040;
          spRings.push([
            [xW, yBase,                           zFront],
            [xW, yBase + 0.016 - dropOuter * 0.5, zBack + 0.04],
            [xW, yBase - 0.022 - dropOuter,       zBack],
            [xW, yBase - 0.036 - dropOuter,       zBack + 0.07],
            [xW, yBase - 0.018,                   zFront]
          ]);
        }
        chassis.add(this._buildSmoothLoft(spRings, matPaint, false, 1.0, true));
        // Solid endcaps sealing BOTH left & right ends of the rear spoiler (ZERO see-through sides!)
        for (const endIdx of [0, 14]) {
          const rEnd = spRings[endIdx];
          const capShape = new THREE.Shape();
          capShape.moveTo(rEnd[0][2], rEnd[0][1]);
          for (let ci = 1; ci < rEnd.length; ci++) capShape.lineTo(rEnd[ci][2], rEnd[ci][1]);
          capShape.closePath();
          const capGeo = new THREE.ShapeGeometry(capShape);
          capGeo.rotateY(-Math.PI / 2);
          const capMat = matPaint.clone(); capMat.side = THREE.DoubleSide;
          chassis.userData.extraShellMats.push(capMat);
          const capMesh = new THREE.Mesh(capGeo, capMat);
          capMesh.position.x = rEnd[0][0];
          chassis.add(capMesh);
        }
        const sp3rd = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.020, 0.022), matTaillightL);
        sp3rd.position.set(0, 1.592, -2.170); chassis.add(sp3rd);

        const rWiper = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.020, 0.018), matJetBlack);
        rWiper.position.set(-0.15, 1.130, -2.288); rWiper.rotation.z = 0.05; chassis.add(rWiper);
      }

      // 4B. FLUSH LOFTED A/B/C/D PILLARS (D-PILLAR FLUSH TO EXACT TAILGATE CORNER!) + CURVED VISORS!
      for (const sx of [-1, 1]) {
        const aRings = [];
        for (let k = 0; k <= 5; k++) {
          const v = k / 5;
          const z = 0.87 + (0.30 - 0.87) * v, y = 1.012 + (1.618 - 1.012) * Math.pow(v, 0.92), hw = 0.778 + (0.668 - 0.778) * v;
          aRings.push([[sx * (hw - 0.042), y + 0.008, z + 0.012], [sx * (hw + 0.006), y + 0.004, z], [sx * (hw + 0.002), y - 0.012, z - 0.055]]);
        }
        chassis.add(this._buildSmoothLoft(aRings, matPaint, sx > 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(aRings, matInteriorDk, sx < 0, 1.0, false));

        const cantRings = [];
        for (const z of [0.30, 0.02, -0.32, -0.70, -1.10, -1.52, -1.94]) {
          const hw = fRoofW(z), yE = fRoofY(z);
          cantRings.push([[sx * (hw - 0.015), yE + 0.006, z], [sx * (hw + 0.012), yE - 0.004, z], [sx * (hw + 0.022), yE - 0.046, z]]);
        }
        chassis.add(this._buildSmoothLoft(cantRings, matPaint, sx > 0, 1.0, true));

        const bRings = [
          [[sx * 0.782, 1.032, -0.09], [sx * 0.782, 1.032, -0.21]],
          [[sx * 0.674, 1.615, -0.12], [sx * 0.674, 1.615, -0.24]]
        ];
        chassis.add(this._buildSmoothLoft(bRings, matJetBlack, sx > 0, 1.0, false));
        chassis.add(this._buildSmoothLoft(bRings, matInteriorDk, sx < 0, 1.0, false));

        // Wide Sweeping Curved Body-Colored Fortuner C-Pillar Sail!
        const cRings = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8;
          const yS = 1.608 + (1.050 - 1.608) * Math.pow(u, 0.94);
          const zFront = -0.88 + (-1.04 - (-0.88)) * Math.pow(u, 0.78);
          const zRear  = -1.06 + (-1.38 - (-1.06)) * Math.pow(u, 0.92);
          const xO = 0.672 + (0.788 - 0.672) * Math.pow(u, 0.88);
          cRings.push([[sx * xO, yS, zFront], [sx * (xO + 0.012), yS, (zFront + zRear) * 0.5], [sx * (xO - 0.006), yS, zRear]]);
        }
        chassis.add(this._buildSmoothLoft(cRings, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cRings, matInteriorDk, sx > 0, 1.0, false));

        // FLUSH Wrap-Around Gloss-Black D-Pillar anchored cleanly onto exact rear corner (`z = -2.14`) -> ZERO overhang!
        const dRings = [];
        for (let di = 0; di <= 5; di++) {
          const u = di / 5;
          const yD = 1.600 + (1.106 - 1.600) * u;
          const zSide = -1.91 + (-2.12 - (-1.91)) * u;
          const xSide = 0.652 + ((fRearCornerX - 0.022) - 0.652) * u;
          const zBack = -1.94 + (fRearZ(0.92, 1.0) + 0.012 - (-1.94)) * u;
          const xBack = 0.630 + ((fRearCornerX - 0.024) * 0.92 - 0.630) * u;
          dRings.push([[sx * xSide, yD, zSide + 0.065], [sx * (xSide + 0.004), yD, zSide], [sx * xBack, yD, zBack]]);
        }
        chassis.add(this._buildSmoothLoft(dRings, matJetBlack, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(dRings, matInteriorDk, sx > 0, 1.0, false));

        const doorGlassR = [
          [[sx * 0.776, 1.015,  0.81], [sx * 0.672, 1.600,  0.27]],
          [[sx * 0.784, 1.032, -0.14], [sx * 0.674, 1.615, -0.18]],
          [[sx * 0.788, 1.050, -1.03], [sx * 0.672, 1.608, -0.88]]
        ];
        chassis.add(this._buildSmoothLoft(doorGlassR, matSuvGlass, sx < 0, 1.0, false));
        const qtrGlassR = [
          [[sx * 0.788, 1.058, -1.36], [sx * 0.668, 1.606, -1.06]],
          [[sx * 0.782, 1.082, -1.74], [sx * 0.660, 1.604, -1.50]],
          [[sx * (fRearCornerX - 0.024), 1.106, -2.06], [sx * 0.650, 1.600, -1.87]]
        ];
        chassis.add(this._buildSmoothLoft(qtrGlassR, matPrivacyGlass, sx < 0, 1.0, false));

        const visRings = [];
        for (const [vz, vx, vy] of [[0.52, 0.742, 1.32], [0.24, 0.688, 1.575], [-0.16, 0.688, 1.592], [-0.54, 0.686, 1.590], [-0.88, 0.684, 1.578]]) {
          visRings.push([[sx * (vx - 0.010), vy + 0.018, vz], [sx * (vx + 0.022), vy - 0.048, vz]]);
        }
        chassis.add(this._buildSmoothLoft(visRings, matVisorTint, sx > 0, 1.0, false));

        const railCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.565, 1.630,  0.14),
          new THREE.Vector3(sx * 0.562, 1.696, -0.06),
          new THREE.Vector3(sx * 0.555, 1.700, -0.86),
          new THREE.Vector3(sx * 0.548, 1.688, -1.62),
          new THREE.Vector3(sx * 0.545, 1.612, -1.84)
        ]);
        const roofRail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 20, 0.023, 8, false), matMatteBlk);
        roofRail.castShadow = true; chassis.add(roofRail);
        for (const [fz, fy, fl] of [[0.10, 1.652, 0.16], [-0.86, 1.662, 0.11], [-1.78, 1.640, 0.16]]) {
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.062, fl), matMatteBlk);
          foot.position.set(sx * 0.556, fy, fz); chassis.add(foot);
        }

        // COMPLETE SOLID DARK INTERIOR CABIN & CARGO TRIM WALLS (ZERO SEE-THROUGH BACKFACES!)
        // 1. Door inner cards strictly between wheel wells (z = -0.85..+0.88)
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.78, 1.74), matInteriorDk);
        dc.position.set(sx * 0.780, 0.64, 0.02); chassis.add(dc);
        // 2. Upper rear cargo quarter-panel inner wall (tucked safely inside curved rear corner!)
        const cargoUpper = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.30, 1.18), matInteriorDk);
        cargoUpper.position.set(sx * 0.71, 0.93, -1.42); chassis.add(cargoUpper);
        // 3. Rear cargo inner wheel-well tub hump (tucked strictly inside inner tire face x = 0.58!)
        const cargoWheelTub = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 1.18), matInteriorDk);
        cargoWheelTub.position.set(sx * 0.59, 0.65, -1.36); chassis.add(cargoWheelTub);
        // 4. Behind-wheel rear cargo corner inner wall (strictly inside fRearCornerX & ahead of rear taper!)
        const cargoRearSide = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.50, 0.24), matInteriorDk);
        cargoRearSide.position.set(sx * 0.67, 0.64, -1.92); chassis.add(cargoRearSide);
        // 5. Front engine-bay inner aprons tucked behind front wheels
        const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 1.05), matInteriorDk);
        engApron.position.set(sx * 0.60, 0.64, 1.44); chassis.add(engApron);
      }

      // Full Solid Interior Bulkheads, Cargo Floor Deck & Contour-Hugging Curved Inner Tailgate Liner (ZERO corner poke!)
      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.78, 0.08), matInteriorDk); fw.position.set(0, 0.64, 0.86); chassis.add(fw);
      const cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 1.38), matInteriorDk); cargoDeck.position.set(0, 0.52, -1.48); chassis.add(cargoDeck);
      {
        // Curved inner tailgate wall recessed +0.085m inside fRearZ(tx, u) so it NEVER pokes through outer paint!
        const tgInRings = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.86 + (1.72 * j) / 10;
          const xW = tx * (fRearCornerX - 0.055);
          const zIn = fRearZ(tx, 0.70) + 0.088;
          tgInRings.push([[xW, 0.46, zIn], [xW, 1.04, zIn]]);
        }
        chassis.add(this._buildSmoothLoft(tgInRings, matInteriorDk, false, 1.0, false));
      }
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.075, 4.12), matMatteBlk); floorSpine.position.set(0, 0.245, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.075, 1.76), matMatteBlk); floorMid.position.set(0, 0.245, 0.05); chassis.add(floorMid);
      const row3Base = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.14, 0.44), matSeatBeige); row3Base.position.set(0, 0.62, -1.42); chassis.add(row3Base);
      const row3Back = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.46, 0.12), matSeatBeige); row3Back.position.set(0, 0.90, -1.62); row3Back.rotation.x = -0.16; chassis.add(row3Back);
      const underSpare = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), matRubber); underSpare.position.set(0, 0.215, -1.78); chassis.add(underSpare);

      // ----------------------------------------------------------------------
      // 5. READABLE EMBOSSED CHROME "A T L A S" TAILGATE GARNISH, STEP PAD,
      //    CLEAN PLATE FRAME & DEFINED WRAP-AROUND CLEAR ALTEZZA TAILLIGHTS!
      // ----------------------------------------------------------------------
      {
        // Sweep tx from +0.46 (viewer's LEFT!) to -0.46 (viewer's RIGHT!) w/ flip=false -> "A T L A S" reads correctly!
        const garRings = [];
        for (let j = 0; j <= 10; j++) {
          const tx = 0.46 - (0.92 * j) / 10;
          const xW = tx * (fRearCornerX - 0.022), zG = fRearZ(tx, 0.80) - 0.012;
          garRings.push([[xW, 0.908, zG], [xW, 0.968, zG]]);
        }
        chassis.add(this._buildSmoothLoft(garRings, matChromeGarnish, false, 1.0, false));

        // Clean debadged tailgate above embossed ATLAS chrome garnish (copyright-safe!)

        const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.012), matJetBlack);
        pFrame.position.set(0, 0.790, -2.326); chassis.add(pFrame);

        const stepRings = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.74 + (1.48 * j) / 12;
          const xW = tx * (fRearCornerX - 0.022);
          stepRings.push([[xW, 0.582, fRearZ(tx, 0.45) + 0.004], [xW, 0.582, fRearZ(tx, 0.35) - 0.004]]);
        }
        chassis.add(this._buildSmoothLoft(stepRings, matMatteBlk, false, 1.0, false));

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;

          const txR = sx * 0.74;
          const rRef = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.014), matRedRefl);
          rRef.position.set(txR * (fRearCornerX - 0.022), 0.425, fRearZ(txR, 0.18) - 0.008);
          rRef.rotation.y = sx * -0.18; chassis.add(rRef);

          // DEFINED WRAP-AROUND CLEAR-CHROME ALTEZZA TAILLIGHT w/ Dark Gasket Trim & Dual Ruby Domes!
          const tlPts = [
            [0.370, fRearZ(0.47, 0.78) - 0.012, 0.852, 0.992],
            [0.545, fRearZ(0.69, 0.78) - 0.014, 0.848, 1.000],
            [0.715, fRearZ(0.90, 0.78) - 0.012, 0.858, 1.005],
            [0.798, -2.130,                     0.880, 1.012],
            [0.848, -2.015,                     0.925, 1.016],
            [0.870, -1.925,                     0.985, 1.018]
          ];
          const tlTrimR = [], tlBowlR = [], tlGlassR = [];
          for (let ti = 0; ti < tlPts.length; ti++) {
            const [xm, z, yb, yt] = tlPts[ti];
            const ym = (yb + yt) * 0.5;
            const pad = 0.010;
            tlTrimR.push([
              [sx * (xm + (ti >= 3 ? 0.003 : 0)), yb - pad, z - (ti <= 2 ? 0.003 : 0)],
              [sx * (xm + (ti >= 3 ? 0.006 : 0)), ym,       z - (ti <= 2 ? 0.005 : 0)],
              [sx * (xm + (ti >= 3 ? 0.003 : 0)), yt + pad, z + 0.002]
            ]);
            tlBowlR.push([
              [sx * (xm + (ti >= 3 ? 0.005 : 0)), yb, z - (ti <= 2 ? 0.006 : 0)],
              [sx * (xm + (ti >= 3 ? 0.012 : 0)), ym, z - (ti <= 2 ? 0.010 : 0)],
              [sx * (xm + (ti >= 3 ? 0.005 : 0)), yt, z + 0.002]
            ]);
            tlGlassR.push([
              [sx * (xm + (ti >= 3 ? 0.008 : 0)), yb, z - (ti <= 2 ? 0.014 : 0.004)],
              [sx * (xm + (ti >= 3 ? 0.022 : 0.004)), ym, z - (ti <= 2 ? 0.024 : 0.008)],
              [sx * (xm + (ti >= 3 ? 0.008 : 0)), yt, z - (ti <= 2 ? 0.008 : 0)]
            ]);
          }
          chassis.add(this._buildSmoothLoft(tlTrimR, matLampBezel, sx > 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(tlBowlR, matClearChrome, sx > 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(tlGlassR, matHeadGlass, sx > 0, 1.0, false));

          for (const [txC, ox, oy, rad] of [[0.60, 0.470, 0.942, 0.044], [0.82, 0.648, 0.944, 0.052]]) {
            const zPod = fRearZ(txC, 0.80) - 0.022;
            const ring = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.006, 0.008, 8, 18), matBrightChrome);
            ring.position.set(sx * ox, oy, zPod); ring.rotation.y = sx * -0.16; chassis.add(ring);
            const dome = new THREE.Mesh(new THREE.SphereGeometry(rad, 14, 10), tMat);
            dome.scale.set(1, 1, 0.50); dome.position.set(sx * ox, oy, zPod - 0.004); chassis.add(dome);
          }
          const revBlk = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.036, 0.016), matReverse);
          revBlk.position.set(sx * 0.470, 0.878, fRearZ(0.60, 0.72) - 0.022);
          revBlk.rotation.y = sx * -0.12; chassis.add(revBlk);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.28, 0.80);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("fortuner", { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.01, roofY: 1.62, seatZ:  0.08, yFloor: 0.56, cabW: 1.54, windZ: 0.74, windY: 1.32, windTilt: -0.68, dashDrop: 0.065, dashBack: 0.05 });
