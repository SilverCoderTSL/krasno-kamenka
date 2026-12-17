// ============================================================================
// js/vehicles/cars/valford/valford_tauron.js
// 2010 Valford Tauron SHO AWD (6th-Gen Ford Taurus 1:1 Remodel!)
// Length: 5,154 mm | Width: 1,935 mm | Height: 1,542 mm | Wheelbase: 2,868 mm
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("valford_tauron", function(ctx) {
    const {
      vehicleId, vState, isLocal, isStaticProp, spec, root, chassis, cockpitCfg,
      popupHeadlights, basePaintHex, basePaintColor, cleanTireColor, mudBrownColor,
      snowWhiteColor, _usePhysicalPaint, matPaint, matTrim, matRubber, matCarbon,
      matGlass, matMetal, matGalv, matChrome, matSpring, matTire, rimHex, matRim,
      matBrake, matBrakeRotor, matBarrelIn, matHeadlightL, matHeadlightR, matHeadlight,
      matTaillightL, matTaillightR, matTaillight, matBlinker, matReverse, matEngineBlk,
      matDirtOverlay, hoodPivot
    } = ctx;
    let {
      cockpit,
      btrTurretPivot, btrGunGroup, btrMuzzleFlash, btrMuzzleTip,
      tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
      trackSys, tankDriverHoodMesh, tankUpgVisuals, tankXrayAnim,
      gradTurretPivot, gradPodPitch, gradFlashMesh,
      shilkaTurretPivot, shilkaGunPitch, shilkaBarrels, shilkaRadarDish, shilkaFlashes, shilkaXrayAnim,
      p140SturmGroup, p140ApsFlash, p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
      matMainBarrelHot, matAutoBarrelHot,
      plateText, hlY, hlZ, hlSpread, roundHL
    } = ctx;

    {
      // ======================================================================
      // 2010 VALFORD TAURON SHO AWD (1:1 6TH-GEN FORD TAURUS FULL-SIZE SEDAN)
      // Length: 5,154 mm (z = -2.577 .. +2.577)
      // Width:  1,935 mm (hw_max = 0.9675 m)
      // Height: 1,542 mm (standing roof crown = 1.542 m)
      // Wheelbase: 2,868 mm (Front axle +1.514 m, Rear axle -1.354 m)
      // ======================================================================
      plateText = "SHO-AWD";
      roundHL = false;
      hlY = 0.72;
      hlZ = 2.48;
      hlSpread = 0.70;

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.28;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;

      const matPaintDS      = matPaint.clone();
      matPaintDS.side       = THREE.DoubleSide;
      const matJetBlack     = new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: 0.20, metalness: 0.38 });
      const matMatteBlk     = new THREE.MeshStandardMaterial({ color: 0x161a21, roughness: 0.86, metalness: 0.10 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xf2f7fc, emissive: 0x3a4452, emissiveIntensity: 0.34,
        roughness: 0.12, metalness: 0.74
      });
      const matClearChrome  = new THREE.MeshStandardMaterial({
        color: 0xd4e0ec, emissive: 0x202834, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.56
      });
      const matDarkChrome   = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.18, metalness: 0.66 });
      const matBlueOval     = new THREE.MeshStandardMaterial({
        color: 0x1546a0, emissive: 0x071a42, emissiveIntensity: 0.25,
        roughness: 0.18, metalness: 0.52
      });
      const matRubyLens     = new THREE.MeshStandardMaterial({
        color: 0xb20e18, emissive: 0x62060c, emissiveIntensity: 0.62,
        roughness: 0.10, metalness: 0.42
      });
      const matAmberTurn    = new THREE.MeshBasicMaterial({ color: 0xff8c08 });
      const matInteriorDk   = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSeatCloth    = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.92, metalness: 0.04 });
      const matShutline     = new THREE.MeshBasicMaterial({ color: 0x1a1f28 });
      const matAlum         = new THREE.MeshStandardMaterial({ color: 0xbac4cf, roughness: 0.30, metalness: 0.82 });
      const matSteel        = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.45, metalness: 0.78 });
      const matBlueV6       = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.28, metalness: 0.42 });
      const matHeadGlass    = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.05, metalness: 0.32,
        transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide
      });
      const matSedanGlass   = new THREE.MeshStandardMaterial({
        color: 0x255878, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.05, metalness: 0.66,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      // Procedural "TAURON" trunk badge
      const tbCv = document.createElement("canvas");
      tbCv.width = 256; tbCv.height = 48;
      const tbCtx = tbCv.getContext("2d");
      tbCtx.clearRect(0, 0, 256, 48);
      tbCtx.fillStyle = "#485260"; tbCtx.font = "900 28px sans-serif";
      tbCtx.textAlign = "center"; tbCtx.textBaseline = "middle";
      tbCtx.fillText("TAURON", 128, 25);
      const matTauronBadge = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(tbCv), transparent: true, alphaTest: 0.12,
        roughness: 0.22, metalness: 0.62, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matPaintDS, matJetBlack, matMatteBlk, matBrightChrome, matClearChrome,
        matDarkChrome, matBlueOval, matInteriorDk
      ];

      // ----------------------------------------------------------------------
      // EXACT 1:1 2010 FORD TAURUS PARAMETRIC CURVES
      // Long 5,154 mm full-size body, high muscular shoulder beltline,
      // rounded plan-view nose & tail, and sleek arched roof (1,542 mm)!
      // ----------------------------------------------------------------------
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const uHW = (z) => {
        let hw = 0.942;
        hw += 0.018 * Math.exp(-Math.pow((z - 1.514) / 0.48, 2));
        hw += 0.0255 * Math.exp(-Math.pow((z + 1.354) / 0.56, 2)); // 0.9675 m -> 1,935 mm exact!
        hw -= 0.014 * Math.exp(-Math.pow((z - 0.05) / 0.68, 2));
        if (z > 1.88) hw -= 0.185 * Math.pow(clamp01((z - 1.88) / 0.56), 2.0);
        if (z < -1.84) hw -= 0.165 * Math.pow(clamp01((-1.84 - z) / 0.60), 1.95);
        return hw;
      };

      const uBeltY = (z) => {
        if (z >= 0.98) {
          const u = clamp01((z - 0.98) / (2.44 - 0.98));
          return 0.995 - 0.225 * Math.pow(u, 1.32) + 0.016 * Math.exp(-Math.pow((z - 1.514) / 0.40, 2));
        } else if (z >= -1.88) {
          const u = clamp01((0.98 - z) / (0.98 + 1.88));
          // High muscular Taurus beltline rising into tall rear deck!
          return 0.995 + 0.088 * sstep(0.08, 0.94, u);
        } else {
          const u = clamp01((-1.88 - z) / (2.44 - 1.88));
          return 1.083 - 0.020 * Math.pow(u, 1.35);
        }
      };

      const uBotY = (z) => {
        let y = 0.162;
        if (z > 2.08) y += 0.018 * sstep(2.08, 2.44, z);
        else if (z < -2.00) y += 0.072 * sstep(-2.00, -2.44, z);
        for (const [az, rA] of [[1.514, 0.365], [-1.354, 0.368]]) {
          const d = Math.abs(z - az);
          if (d < rA) y = Math.max(y, 0.345 + Math.sqrt(Math.max(0, rA * rA - d * d)));
        }
        return y;
      };

      const uTopInX = (z) => {
        if (z > 0.98) return 0.785 - 0.125 * Math.pow(clamp01((z - 0.98) / 1.46), 1.30);
        if (z < -1.88) return 0.795 - 0.088 * Math.pow(clamp01((-1.88 - z) / 0.56), 1.30);
        return 0.795;
      };

      const uFrontCornerX = uHW(2.44);
      const uFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const rake = (u < 0.34)
          ? (0.020 * Math.sin((u / 0.34) * Math.PI * 0.5))
          : (0.020 - 0.082 * ((u - 0.34) / 0.66));
        const tipZ = 2.577 + rake * cFade;
        return tipZ - (tipZ - 2.440) * (tx * tx);
      };

      const uRearCornerX = uHW(-2.44);
      const uRearZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const step = (u < 0.36)
          ? (0.044 * Math.sin((u / 0.36) * Math.PI * 0.5))
          : (0.044 - 0.058 * ((u - 0.36) / 0.64));
        const tipZ = -2.577 - step * cFade;
        return tipZ - (tipZ - (-2.440)) * (tx * tx);
      };

      const uSideX = (z, u) => {
        const hw = uHW(z);
        const inArch = (Math.abs(z - 1.514) < 0.365) || (Math.abs(z + 1.354) < 0.368);
        const endFade = sstep(2.44, 2.20, z) * sstep(-2.44, -2.20, z);
        const tuckBot = inArch ? 0.010 : (0.036 + 0.024 * endFade);
        const bulge   = 0.018 + 0.016 * endFade;
        const tumblehome = 0.046 * Math.pow(u, 2.5);
        return hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - tumblehome;
      };

      const zStations = [
        -2.44, -2.28, -2.10, -1.92,
        -1.73, -1.68, -1.61, -1.53, -1.44, -1.354, -1.26, -1.17, -1.08, -1.01, -0.97,
        -0.88, -0.52, -0.14, 0.24, 0.62, 0.90, 0.98, 1.10,
        1.14, 1.19, 1.26, 1.34, 1.43, 1.514, 1.60, 1.69, 1.77, 1.84, 1.89,
        2.02, 2.16, 2.30, 2.44
      ];

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT FULL-SIZE TAURUS LOWER HULL
      // ----------------------------------------------------------------------
      {
        const vSteps = 12, nEnd = 18;
        const hullRings = [];

        const pushFrontCol = (tx) => {
          const yB = 0.180, yT = 0.770 - 0.012 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * uSideX(2.44, u), yB + (yT - yB) * u, uFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (uFrontCornerX - 0.046), z0 = uFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.05 * u), yT + 0.008 * Math.sin(u * Math.PI), z0 - 0.048 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushRearCol = (tx) => {
          const yB = 0.234, yT = 1.063 - 0.008 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * uSideX(-2.44, u), yB + (yT - yB) * u, uRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (uRearCornerX - 0.046), z0 = uRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yT, z0 + 0.042 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushSideCol = (sx, z) => {
          const hw = uHW(z), yb = uBotY(z), yt = uBeltY(z), inX = uTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * uSideX(z, u), yb + spanY * u, z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.046;
              ring.push([sx * (edgeX + (inX - edgeX) * u), yt + 0.012 * Math.sin(u * Math.PI), z]);
            }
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

      const frontSurf = (tx, y, zPad = 0.016) => {
        const yB = 0.180, yT = 0.770 - 0.012 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * uSideX(2.44, u), y, uFrontZ(tx, u) + zPad];
      };

      const rearSurf = (tx, y, zPad = 0.016) => {
        const yB = 0.234, yT = 1.063 - 0.008 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * uSideX(-2.44, u), y, uRearZ(tx, u) - zPad];
      };

      // ----------------------------------------------------------------------
      // 2. 2010 FORD TAURUS FRONT FASCIA:
      //    - Iconic 3-Bar Chrome Trapezoidal Grille + Center Blue Oval Emblem
      //    - Swept-Back Projector Headlights w/ Upper Amber Corner Signal
      //    - Wide Black Lower Trapezoidal Air Intake + Flanking Chrome Fog Slits
      // ----------------------------------------------------------------------
      {
        const nG = 14;
        // Trapezoidal Grille Backing (wider at top, tapering down)
        const grBackR = [];
        for (let j = 0; j <= nG; j++) {
          const tx = -0.54 + (1.08 * j) / nG;
          grBackR.push([
            frontSurf(tx * 0.80, 0.505, 0.016),
            frontSurf(tx * 1.00, 0.730, 0.016)
          ]);
        }
        chassis.add(this._buildSmoothLoft(grBackR, matJetBlack, false, 1.0, false));

        // Signature 3-Bar Chrome Ford Taurus Grille!
        for (const [gy, gh, sxS] of [[0.715, 0.030, 0.99], [0.618, 0.036, 0.91], [0.522, 0.028, 0.82]]) {
          const barR = [];
          for (let j = 0; j <= nG; j++) {
            const tx = (-0.54 + (1.08 * j) / nG) * sxS;
            barR.push([frontSurf(tx, gy - gh * 0.5, 0.022), frontSurf(tx, gy + gh * 0.5, 0.022)]);
          }
          chassis.add(this._buildSmoothLoft(barR, matBrightChrome, false, 1.0, false));
        }

        // Center Chrome-Ringed Blue Oval Emblem
        const pOval = frontSurf(0, 0.618, 0.030);
        const ovalRim = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.014, 18), matBrightChrome);
        ovalRim.rotation.x = Math.PI / 2; ovalRim.scale.set(1.55, 1.0, 0.72);
        ovalRim.position.set(0, pOval[1], pOval[2]); chassis.add(ovalRim);
        const ovalCore = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.018, 18), matBlueOval);
        ovalCore.rotation.x = Math.PI / 2; ovalCore.scale.set(1.55, 1.0, 0.72);
        ovalCore.position.set(0, pOval[1], pOval[2] + 0.002); chassis.add(ovalCore);

        // Wide Inverted-Trapezoid Lower Air Intake + Matte-Black Chin Lip
        const loDamR = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.56 + (1.12 * j) / 12;
          loDamR.push([frontSurf(tx * 1.04, 0.245, 0.015), frontSurf(tx * 0.88, 0.365, 0.015)]);
        }
        chassis.add(this._buildSmoothLoft(loDamR, matJetBlack, false, 1.0, false));

        const chinR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -1 + (2 * j) / 16;
          const pT = frontSurf(tx, 0.180, 0.010);
          chinR.push([
            [pT[0], 0.182, pT[2] - 0.18],
            [pT[0], 0.180, pT[2] + 0.006],
            [pT[0], 0.155, pT[2] + 0.008],
            [pT[0], 0.155, pT[2] - 0.18]
          ]);
        }
        chassis.add(this._buildSmoothLoft(chinR, matMatteBlk, true, 1.0, true));

        // Flanking Sleek Fog Slits + Corner-Locked Swept Taurus Headlights!
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          const fogR = [];
          for (let fi = 0; fi <= 4; fi++) {
            const tx = sx * (0.64 + (fi / 4) * 0.26);
            fogR.push([frontSurf(tx, 0.315, 0.015), frontSurf(tx, 0.382, 0.015)]);
          }
          chassis.add(this._buildSmoothLoft(fogR, matJetBlack, sx < 0, 1.0, false));
          const fogAccent = [
            [frontSurf(sx * 0.66, 0.344, 0.019), frontSurf(sx * 0.66, 0.356, 0.019)],
            [frontSurf(sx * 0.88, 0.344, 0.019), frontSurf(sx * 0.88, 0.356, 0.019)]
          ];
          chassis.add(this._buildSmoothLoft(fogAccent, matBrightChrome, sx < 0, 1.0, false));

          // Large Swept-Back Taurus Headlight Cluster (corner-locked!)
          const p0B = frontSurf(sx * 0.58, 0.612, 0.018), p0T = frontSurf(sx * 0.58, 0.728, 0.018);
          const p1B = frontSurf(sx * 0.78, 0.625, 0.020), p1T = frontSurf(sx * 0.78, 0.745, 0.020);
          const p2B = frontSurf(sx * 0.96, 0.650, 0.022), p2T = frontSurf(sx * 0.96, 0.768, 0.022);
          const xC  = uSideX(2.38, 0.80) + 0.020;
          const xS3 = uSideX(2.22, 0.80) + 0.018;
          const xS4 = uSideX(2.02, 0.80) + 0.014;
          const hlBowl = [
            [p0B, p0T],
            [p1B, p1T],
            [p2B, p2T],
            [[sx * xC,  0.672, 2.38], [sx * xC,  0.784, 2.38]],
            [[sx * xS3, 0.708, 2.22], [sx * xS3, 0.805, 2.22]],
            [[sx * xS4, 0.762, 2.02], [sx * xS4, 0.832, 2.02]]
          ];
          chassis.add(this._buildSmoothLoft(hlBowl, matDarkChrome, sx < 0, 1.0, false));
          const hlGlass = hlBowl.map(r => r.map(p => [p[0] + sx * 0.004, p[1], p[2] + 0.008]));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          // Projector + Inner Reflector + Swept Upper Amber Turn Strip
          const pProj = frontSurf(sx * 0.78, 0.680, 0.024);
          const proj = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), sideLensMat);
          proj.scale.set(1, 0.90, 0.45); proj.position.set(pProj[0], pProj[1], pProj[2]); chassis.add(proj);

          const pHi = frontSurf(sx * 0.64, 0.668, 0.022);
          const hiB = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), sideLensMat);
          hiB.scale.set(1.1, 0.86, 0.44); hiB.position.set(pHi[0], pHi[1], pHi[2]); chassis.add(hiB);

          const ambStrip = [
            [[sx * (xS3 + 0.004), 0.735, 2.24], [sx * (xS3 + 0.004), 0.790, 2.24]],
            [[sx * (xS4 + 0.004), 0.775, 2.04], [sx * (xS4 + 0.004), 0.822, 2.04]]
          ];
          chassis.add(this._buildSmoothLoft(ambStrip, matAmberTurn, sx < 0, 1.0, false));
        }
      }

      // ----------------------------------------------------------------------
      // 3. OPENING SCULPTED TAURUS HOOD ON `hoodPivot`
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 0.995, 0.98);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.28, 0.60, 0.92, 1.22, 1.46];
        const nHX = 16;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi], uZ = lzB / 1.46;
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (uFrontZ(tx, 1.0) - 0.044 - 0.98) : (lzB - 0.088 * (tx * tx) * sstep(0.5, 1.0, uZ));
            const wz = 0.98 + lz;
            const hw = isF ? ((uFrontCornerX - 0.046) * 0.97) : (uTopInX(Math.min(2.44, wz)) + 0.048);
            const px = tx * hw;
            const dome = 0.018 * Math.sin(uZ * Math.PI) * sstep(0.54, 0.30, Math.abs(tx));
            const yT = isF
              ? (0.770 - 0.012 * (tx * tx) - 0.995 + 0.004)
              : (uBeltY(Math.min(2.44, wz)) - 0.995 + 0.022 * (1 - tx * tx) + dome);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.022, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 3B. 3.5L ECOBOOST TWIN-TURBO V6 + AWD X-RAY DRIVETRAIN!
      // ----------------------------------------------------------------------
      {
        const engGrp = new THREE.Group();
        engGrp.position.set(0, 0.60, 1.56);
        const v6Blk = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.38, 0.42), matAlum);
        engGrp.add(v6Blk);
        const cover = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.32), matBlueV6);
        cover.position.set(0, 0.22, 0); engGrp.add(cover);
        const rad = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.05), matAlum);
        rad.position.set(0, -0.02, 0.58); engGrp.add(rad);
        chassis.add(engGrp);

        // AWD Driveshaft + Rear Diff + Dual Exhaust + Unibody Rails
        const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.30, 10), matSteel);
        driveShaft.rotation.x = Math.PI / 2; driveShaft.position.set(0, 0.30, -0.15); chassis.add(driveShaft);
        const rearDiff = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), matSteel);
        rearDiff.position.set(0, 0.30, -1.354); chassis.add(rearDiff);
        for (const sx of [-1, 1]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 4.18), matSteel);
          rail.position.set(sx * 0.46, 0.22, 0.05); chassis.add(rail);
          const muff = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.44), matAlum);
          muff.position.set(sx * 0.50, 0.26, -2.14); chassis.add(muff);
        }
        const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 3.50, 10), matAlum);
        exPipe.rotation.x = Math.PI / 2; exPipe.position.set(0, 0.22, -0.35); chassis.add(exPipe);
      }

      // ----------------------------------------------------------------------
      // 4. SLEEK FULL-SIZE TAURUS GREENHOUSE (EXACT 1,542 mm HEIGHT!)
      // ----------------------------------------------------------------------
      const uRoofY = (z) => {
        const u = clamp01((0.36 - z) / 1.74);
        return 1.482 + 0.036 * Math.sin(u * Math.PI) - 0.014 * u;
      };
      const uRoofW = (z) => {
        const u = clamp01((0.36 - z) / 1.74);
        return 0.655 - 0.038 * Math.pow(u, 1.25);
      };

      {
        const nRX = 14;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 1.00 + (0.36 - 1.00) * v;
          const yW = 0.992 + (1.482 - 0.992) * Math.pow(v, 0.90);
          const hwW = 0.795 + (0.655 - 0.795) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.024 * (1 - tx * tx), zW + 0.068 * (1 - 0.22 * v) * (1 - tx * tx)]);

            const zTopR = -1.38 - 0.042 * (1 - tx * tx);
            const yTopR = uRoofY(-1.38) + 0.022 * (1 - tx * tx);
            const xTopR = tx * uRoofW(-1.38);
            const zBotR = -2.02 - 0.024 * (1 - tx * tx);
            const yBotR = 1.083;
            const xBotR = tx * 0.720;
            rR.push([xTopR + (xBotR - xTopR) * v, yTopR + (yBotR - yTopR) * v, zTopR + (zBotR - zTopR) * v]);
          }
          wsRings.push(rW);
          rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matSedanGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matSedanGlass, true, 1.0, false));

        const rZ = [0.36, 0.04, -0.32, -0.68, -1.04, -1.38];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1), hw = uRoofW(zB), yE = uRoofY(zB);
          const fB = 0.052 * Math.pow(1 - uR, 2.2), rB = -0.042 * Math.pow(uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX, d = 0.024 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zB + (fB + rB) * (1 - tx * tx)]);
            rH.push([tx * (hw - 0.016), yE + d - 0.022, zB + (fB + rB) * (1 - tx * tx)]);
          }
          roofRings.push(rT);
          headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.038, 0.14), matMatteBlk);
        cowl.position.set(0, 0.996, 1.00); chassis.add(cowl);

        const finBase = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.078, 4), matPaint);
        finBase.scale.set(0.55, 1.0, 1.85); finBase.rotation.x = -0.46;
        finBase.position.set(0, uRoofY(-1.22) + 0.044, -1.22); chassis.add(finBase);

        for (const sx of [-1, 1]) {
          // Rolled Black Inner Wheel-Arch Return Liners
          for (const [az, rA] of [[1.514, 0.365], [-1.354, 0.368]]) {
            const aR = [];
            for (let ai = 0; ai <= 16; ai++) {
              const ang = Math.PI * (1 - ai / 16);
              const pz = az + Math.cos(ang) * rA, py = 0.345 + Math.sin(ang) * rA;
              const xO = uHW(pz) - 0.010;
              aR.push([[sx * xO, py, pz], [sx * (xO - 0.11), py - 0.012, pz]]);
            }
            chassis.add(this._buildSmoothLoft(aR, matMatteBlk, sx < 0, 1.0, false));
          }

          // Swept Body-Colored A-Pillar, Cantrail, Gloss-Black B-Pillar & Solid Painted C-Pillar!
          const aPil = [];
          for (let k = 0; k <= 5; k++) {
            const v = k / 5;
            const z = 1.00 + (0.36 - 1.00) * v, y = 0.992 + (1.482 - 0.992) * Math.pow(v, 0.90), hw = 0.795 + (0.655 - 0.795) * v;
            aPil.push([
              [sx * (hw - 0.036), y + 0.008, z + 0.012],
              [sx * (hw + 0.008), y + 0.004, z],
              [sx * (hw + 0.004), y - 0.010, z - 0.052]
            ]);
          }
          chassis.add(this._buildSmoothLoft(aPil, matPaintDS, sx > 0, 1.0, true));

          const cantR = [];
          for (const z of [0.36, 0.04, -0.32, -0.68, -1.04, -1.38]) {
            const hw = uRoofW(z), yE = uRoofY(z);
            cantR.push([[sx * (hw - 0.014), yE + 0.006, z], [sx * (hw + 0.014), yE - 0.004, z], [sx * (hw + 0.022), yE - 0.042, z]]);
          }
          chassis.add(this._buildSmoothLoft(cantR, matPaintDS, sx > 0, 1.0, true));

          const bOut = [
            [[sx * 0.805, 1.022, -0.02], [sx * 0.805, 1.022, -0.14]],
            [[sx * uRoofW(-0.06), uRoofY(-0.06) - 0.004, -0.04], [sx * uRoofW(-0.16), uRoofY(-0.16) - 0.004, -0.16]]
          ];
          chassis.add(this._buildSmoothLoft(bOut, matJetBlack, sx > 0, 1.0, false));

          const cOut = [];
          for (let ci = 0; ci <= 6; ci++) {
            const u = ci / 6;
            const yC = uRoofY(-1.38) + (1.083 - uRoofY(-1.38)) * u;
            const zF = -1.16 + (-1.66 - (-1.16)) * u;
            const zB = -1.38 + (-2.02 - (-1.38)) * u;
            const xO = uRoofW(-1.38) + (0.802 - uRoofW(-1.38)) * u;
            const xI = (uRoofW(-1.38) - 0.02) + (0.720 - (uRoofW(-1.38) - 0.02)) * u;
            cOut.push([
              [sx * xO, yC, zF],
              [sx * (xO + 0.008), yC, (zF + zB) * 0.5],
              [sx * (xO + 0.004), yC, zB],
              [sx * xI, yC, zB - 0.014]
            ]);
          }
          chassis.add(this._buildSmoothLoft(cOut, matPaintDS, sx < 0, 1.0, true));

          const sideG = [
            [[sx * 0.795, 0.995,  0.92], [sx * uRoofW(0.32),  uRoofY(0.32)  - 0.012,  0.32]],
            [[sx * 0.805, 1.022, -0.08], [sx * uRoofW(-0.08), uRoofY(-0.08) - 0.012, -0.08]],
            [[sx * 0.802, 1.072, -1.64], [sx * uRoofW(-1.16), uRoofY(-1.16) - 0.012, -1.16]]
          ];
          chassis.add(this._buildSmoothLoft(sideG, matSedanGlass, sx < 0, 1.0, false));

          // Chrome DLO Belt Trim + Signature Chrome Front-Fender Side Vent!
          const beltChromeR = [];
          for (const [zb, yb, xb] of [
            [0.94, 0.996, 0.798], [0.35, 1.012, 0.806], [-0.08, 1.025, 0.810], [-0.88, 1.050, 0.810], [-1.64, 1.074, 0.804]
          ]) {
            beltChromeR.push([[sx * (xb + 0.004), yb - 0.008, zb], [sx * (xb + 0.006), yb + 0.008, zb]]);
          }
          chassis.add(this._buildSmoothLoft(beltChromeR, matBrightChrome, sx > 0, 1.0, false));

          // Iconic Taurus Chrome Fender Vent Badge!
          const fVent = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.052, 0.165), matBrightChrome);
          fVent.position.set(sx * (uHW(0.98) + 0.006), 0.885, 0.98); chassis.add(fVent);
          const fVentIn = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.030, 0.135), matJetBlack);
          fVentIn.position.set(sx * (uHW(0.98) + 0.008), 0.885, 0.98); chassis.add(fVentIn);

          // Mirrors, Door Handles & Matte-Black Lower Rocker Sill
          const mStalk = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.030, 0.052), matJetBlack);
          mStalk.position.set(sx * 0.845, 1.045, 0.76); mStalk.rotation.z = sx * 0.16; chassis.add(mStalk);
          const mCap = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 10), matPaint);
          mCap.scale.set(1.36, 0.74, 0.90); mCap.position.set(sx * 0.925, 1.065, 0.74); chassis.add(mCap);

          for (const hz of [0.16, -0.78]) {
            const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.145), matPaint);
            hBody.position.set(sx * (uSideX(hz, 0.80) + 0.012), 0.915, hz); chassis.add(hBody);
          }

          const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 2.05), matMatteBlk);
          skirt.position.set(sx * 0.915, 0.185, 0.06); chassis.add(skirt);

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.74, 1.84), matInteriorDk);
          dc.position.set(sx * 0.79, 0.62, 0.02); chassis.add(dc);
        }
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.74, 0.08), matInteriorDk);
      fw.position.set(0, 0.62, 0.98); chassis.add(fw);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.07, 4.34), matMatteBlk);
      floorSpine.position.set(0, 0.185, 0.02); chassis.add(floorSpine);
      const row2Base = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.48), matSeatCloth);
      row2Base.position.set(0, 0.58, -0.80); chassis.add(row2Base);
      const row2Back = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.48, 0.12), matSeatCloth);
      row2Back.position.set(0, 0.88, -1.00); row2Back.rotation.x = -0.14; chassis.add(row2Back);

      // ----------------------------------------------------------------------
      // 5. 2010 FORD TAURUS REAR END:
      //    - Flush Contoured High Trunk Decklid + Subtle SHO Lip Spoiler
      //    - Signature Full-Width Chrome Trunk Garnish Bar + Center Blue Oval!
      //    - Wrap-Around Ruby-Red & Clear-Center Taillights
      //    - Recessed Black Lower Bumper License Pocket + Dual Chrome Exhausts
      // ----------------------------------------------------------------------
      {
        const nRX = 18;
        const deckRings = [];
        for (let di = 0; di <= 5; di++) {
          const v = di / 5;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zStart = -2.02 - 0.024 * (1 - tx * tx);
            const zEnd   = uRearZ(tx, 1.0) + 0.042;
            const zCur   = zStart + (zEnd - zStart) * v;
            const hwStart = uTopInX(-2.02) + 0.046;
            const hwEnd   = (uRearCornerX - 0.046) * 0.98;
            const hw      = hwStart + (hwEnd - hwStart) * v;
            const yStart  = 1.083 + 0.010 * (1 - tx * tx);
            const yEnd    = (1.063 - 0.008 * (tx * tx)) + 0.006 * (1 - tx * tx);
            const lipArch = 0.012 * Math.sin(v * Math.PI) * (1 - 0.45 * tx * tx);
            ring.push([tx * hw, yStart + (yEnd - yStart) * v + lipArch, zCur]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Signature Full-Width Horizontal Chrome Trunk Garnish Bar bridging the Taillights!
        const cBarR = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.68 + (1.36 * j) / 14;
          cBarR.push([rearSurf(tx, 0.922, 0.018), rearSurf(tx, 0.958, 0.018)]);
        }
        chassis.add(this._buildSmoothLoft(cBarR, matBrightChrome, true, 1.0, false));

        // Center Rear Blue Oval Emblem perched right on the Chrome Bar!
        const pROval = rearSurf(0, 0.940, 0.024);
        const rOvalRim = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.014, 18), matBrightChrome);
        rOvalRim.rotation.x = Math.PI / 2; rOvalRim.scale.set(1.55, 1.0, 0.72);
        rOvalRim.position.set(0, pROval[1], pROval[2]); chassis.add(rOvalRim);
        const rOvalCore = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.018, 18), matBlueOval);
        rOvalCore.rotation.x = Math.PI / 2; rOvalCore.scale.set(1.55, 1.0, 0.72);
        rOvalCore.position.set(0, pROval[1], pROval[2] - 0.002); chassis.add(rOvalCore);

        // Conformed "TAURON" Trunk Badge
        const badgeR = [];
        for (let bj = 0; bj <= 4; bj++) {
          const tx = 0.24 + (0.28 * bj) / 4;
          badgeR.push([rearSurf(tx, 0.805, 0.016), rearSurf(tx, 0.845, 0.016)]);
        }
        const tBadge = this._buildSmoothLoft(badgeR, matTauronBadge, false, 1.0, false);
        tBadge.renderOrder = 4;
        chassis.add(tBadge);

        // Matte-Black Lower Valance + Raised Center License Plate Housing (matches image_925323.jpg!)
        const valRings = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.94 + (1.88 * j) / 14;
          valRings.push([rearSurf(tx, 0.235, -0.016), rearSurf(tx, 0.360, 0.010)]);
        }
        chassis.add(this._buildSmoothLoft(valRings, matMatteBlk, true, 1.0, false));

        const pPlate = rearSurf(0, 0.420, 0.016);
        const pAlc = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.210, 0.024), matMatteBlk);
        pAlc.position.set(0, pPlate[1], pPlate[2]); chassis.add(pAlc);

        // Wrap-Around Ruby-Red & Clear-Center Taurus Taillights + Dual Chrome Exhausts
        for (const sx of [-1, 1]) {
          const xRC = uSideX(-2.40, 0.82) + 0.020;
          const xR1 = uSideX(-2.26, 0.82) + 0.016;
          const tlR = [
            [rearSurf(sx * 0.56, 0.855, 0.018), rearSurf(sx * 0.56, 1.005, 0.018)],
            [rearSurf(sx * 0.78, 0.855, 0.020), rearSurf(sx * 0.78, 1.012, 0.020)],
            [rearSurf(sx * 0.97, 0.865, 0.022), rearSurf(sx * 0.97, 1.018, 0.022)],
            [[sx * xRC, 0.878, -2.40], [sx * xRC, 1.022, -2.40]],
            [[sx * xR1, 0.918, -2.26], [sx * xR1, 1.026, -2.26]]
          ];
          chassis.add(this._buildSmoothLoft(tlR, matRubyLens, sx > 0, 1.0, false));

          // Clear-Chrome Center Reverse Core inside Taillight
          const revR = [
            [rearSurf(sx * 0.62, 0.905, 0.023), rearSurf(sx * 0.62, 0.972, 0.023)],
            [rearSurf(sx * 0.82, 0.905, 0.024), rearSurf(sx * 0.82, 0.972, 0.024)]
          ];
          chassis.add(this._buildSmoothLoft(revR, matReverse, sx > 0, 1.0, false));

          // Dual Chrome Exhaust Tips
          const pEx = rearSurf(sx * 0.62, 0.285, 0.010);
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.16, 14), matBrightChrome);
          tip.rotation.x = Math.PI * 0.5; tip.position.set(pEx[0], pEx[1], pEx[2] + 0.03); chassis.add(tip);
          const tipIn = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.165, 12), matJetBlack);
          tipIn.rotation.x = Math.PI * 0.5; tipIn.position.set(pEx[0], pEx[1], pEx[2] + 0.026); chassis.add(tipIn);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.25, 0.72);
    }

    Object.assign(ctx, {
      cockpit,
      btrTurretPivot, btrGunGroup, btrMuzzleFlash, btrMuzzleTip,
      tankTurretPivot, tankGunPitch, tankBarrelSlide, tankMainFlash, tankCoaxFlash,
      trackSys, tankDriverHoodMesh, tankUpgVisuals, tankXrayAnim,
      gradTurretPivot, gradPodPitch, gradFlashMesh,
      shilkaTurretPivot, shilkaGunPitch, shilkaBarrels, shilkaRadarDish, shilkaFlashes, shilkaXrayAnim,
      p140SturmGroup, p140ApsFlash, p140XrayAnim, p140RwsPivot, p140RwsGunPitch, p140RwsMuzzleTip,
      matMainBarrelHot, matAutoBarrelHot,
      plateText, hlY, hlZ, hlSpread, roundHL
    });
  });

  if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) {
    KK.CockpitBuilder.registerConfig("valford_tauron", {
      arch: "sedan", style: "modern_lux", rhd: false,
      beltY: 0.99, roofY: 1.52, seatZ: -0.02, yFloor: 0.40, cabW: 1.54,
      windZ: 0.86, windY: 1.22, windTilt: -0.74, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
