// ============================================================================
// js/vehicles/cars/valford/stallion_gt.js
// 2019 Valford Stallion GT (6th-Gen S550 Ford Mustang GT 5.0L V8 — 1:1 Remodel!)
// Length: 4,784 mm | Width: 1,916 mm | Height: 1,381 mm | Wheelbase: 2,720 mm
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("stallion_gt", function(ctx) {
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
      // 2019 VALFORD STALLION GT (1:1 S550 FORD MUSTANG GT 5.0L V8 FASTBACK)
      // Length: 4,784 mm (z = -2.392 .. +2.392)
      // Width:  1,916 mm (hw_max = 0.958 m at muscular rear haunches)
      // Height: 1,381 mm (standing roof crown = 1.381 m)
      // Wheelbase: 2,720 mm (Front axle +1.425 m, Rear axle -1.295 m)
      // ======================================================================
      plateText = "STAL-50";
      roundHL = false;
      hlY = 0.66;
      hlZ = 2.32;
      hlSpread = 0.66;

      matPaint.roughness = 0.12;
      matPaint.metalness = 0.28;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;

      const matPaintDS      = matPaint.clone();
      matPaintDS.side       = THREE.DoubleSide;
      const matJetBlack     = new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 0.12, metalness: 0.48 });
      const matMatteBlk     = new THREE.MeshStandardMaterial({ color: 0x15181f, roughness: 0.86, metalness: 0.10 });
      const matHoneycomb    = this._getHoneycombTex
        ? new THREE.MeshStandardMaterial({ color: 0x1e232c, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.22 })
        : new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.65, metalness: 0.25 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xf2f7fc, emissive: 0x38424e, emissiveIntensity: 0.32,
        roughness: 0.12, metalness: 0.76
      });
      const matDarkChrome   = new THREE.MeshStandardMaterial({ color: 0x171c24, roughness: 0.16, metalness: 0.68 });
      const matDrlWhite     = new THREE.MeshBasicMaterial({ color: 0xf6fbff });
      const matAmberCorner  = new THREE.MeshBasicMaterial({ color: 0xff8408 });
      const matRedRefl      = new THREE.MeshBasicMaterial({ color: 0xd81822 });
      const matRubyBar      = new THREE.MeshStandardMaterial({
        color: 0xc20e1a, emissive: 0x7c0810, emissiveIntensity: 0.75,
        roughness: 0.08, metalness: 0.44
      });
      const matFogLens      = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.30 });
      const matInteriorDk   = new THREE.MeshStandardMaterial({ color: 0x14171e, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matShutline     = new THREE.MeshBasicMaterial({ color: 0x11141a });
      const matAlum         = new THREE.MeshStandardMaterial({ color: 0xbac4cf, roughness: 0.28, metalness: 0.84 });
      const matSteel        = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.45, metalness: 0.78 });
      const matBlueCoyote   = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.28, metalness: 0.42 });
      const matHeadGlass    = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.05, metalness: 0.32,
        transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide
      });
      const matFastGlass    = new THREE.MeshStandardMaterial({
        color: 0x183c54, emissive: 0x04101a, emissiveIntensity: 0.18,
        roughness: 0.04, metalness: 0.72,
        transparent: true, opacity: 0.50, depthWrite: false, side: THREE.DoubleSide
      });

      // Procedural "5.0" Fender Badge & Rear Circular "GT" Decklid Medallion
      const mkBadgeMat = (txt, bg, fg, isCircle = false) => {
        const cv = document.createElement("canvas");
        cv.width = 128; cv.height = isCircle ? 128 : 64;
        const c = cv.getContext("2d");
        c.clearRect(0, 0, cv.width, cv.height);
        if (isCircle) {
          c.beginPath(); c.arc(64, 64, 58, 0, Math.PI * 2);
          c.fillStyle = bg; c.fill();
          c.strokeStyle = "#cbd5e1"; c.lineWidth = 6; c.stroke();
        }
        c.fillStyle = fg;
        c.font = isCircle ? "900 54px sans-serif" : "italic 900 42px sans-serif";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(txt, 64, isCircle ? 66 : 34);
        return new THREE.MeshStandardMaterial({
          map: new THREE.CanvasTexture(cv), transparent: true, alphaTest: 0.12,
          roughness: 0.20, metalness: 0.65, depthWrite: false,
          polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
        });
      };
      const mat50Badge = mkBadgeMat("5.0", "transparent", "#1e242d", false);
      const matGtMedallion = mkBadgeMat("GT", "#0b0e14", "#e2e8f0", true);

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matPaintDS, matJetBlack, matMatteBlk, matHoneycomb, matBrightChrome, matDarkChrome, matInteriorDk
      ];

      // ----------------------------------------------------------------------
      // EXACT 1:1 S550 MUSTANG GT PARAMETRIC CURVE FUNCTIONS
      // ----------------------------------------------------------------------
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const sHW = (z) => {
        let hw = 0.900;
        hw += 0.032 * Math.exp(-Math.pow((z - 1.425) / 0.48, 2)); // Muscular front fender swell
        hw += 0.062 * Math.exp(-Math.pow((z + 1.295) / 0.56, 2)); // Wide S550 rear haunch (0.962m)
        hw -= 0.030 * Math.exp(-Math.pow((z - 0.05) / 0.54, 2));  // Coke-bottle door waist
        if (z > 1.82) hw -= 0.105 * Math.pow(clamp01((z - 1.82) / 0.44), 2.1);
        if (z < -1.78) hw -= 0.135 * Math.pow(clamp01((-1.78 - z) / 0.48), 2.0);
        return hw;
      };

      const sBeltY = (z) => {
        if (z >= 0.74) {
          const u = clamp01((z - 0.74) / (2.26 - 0.74));
          return 0.900 - 0.145 * Math.pow(u, 1.45) + 0.018 * Math.exp(-Math.pow((z - 1.425) / 0.40, 2));
        } else if (z >= -1.76) {
          const u = clamp01((0.74 - z) / (0.74 + 1.76));
          return 0.900 + 0.068 * sstep(0.20, 0.92, u);
        } else {
          const u = clamp01((-1.76 - z) / (2.26 - 1.76));
          return 0.968 - 0.026 * Math.pow(u, 1.35);
        }
      };

      const sBotY = (z) => {
        let y = 0.142;
        if (z > 1.92) y += 0.016 * sstep(1.92, 2.26, z);
        else if (z < -1.80) y += 0.080 * sstep(-1.80, -2.26, z);
        for (const [az, rA] of [[1.425, 0.362], [-1.295, 0.372]]) {
          const d = Math.abs(z - az);
          if (d < rA) y = Math.max(y, 0.345 + Math.sqrt(Math.max(0, rA * rA - d * d)));
        }
        return y;
      };

      const sTopInX = (z) => {
        if (z > 0.74) return 0.772 - 0.085 * Math.pow(clamp01((z - 0.74) / 1.52), 1.45);
        if (z < -1.76) return 0.775 - 0.082 * Math.pow(clamp01((-1.76 - z) / 0.50), 1.35);
        return 0.775;
      };

      const sFrontCornerX = sHW(2.26);
      const sFrontZ = (tx, u) => {
        const ax = Math.abs(tx);
        const cFade = Math.max(0, 1 - Math.pow(ax, 2.8));
        const shark = 0.030 * Math.sin(u * Math.PI * 0.85) + 0.012 * sstep(0.60, 0.95, u);
        const tipZ = 2.388 + shark * cFade;
        return tipZ - (tipZ - 2.260) * Math.pow(ax, 2.8);
      };

      const sRearCornerX = sHW(-2.26);
      const sRearZ = (tx, u) => {
        const ax = Math.abs(tx);
        const cFade = Math.max(0, 1 - Math.pow(ax, 2.4));
        let step = 0;
        if (u < 0.24) {
          step = -0.020 + 0.068 * (u / 0.24);
        } else if (u < 0.44) {
          step = 0.048;
        } else {
          step = 0.048 - 0.078 * ((u - 0.44) / 0.56);
        }
        const tipZ = -2.382 - step * cFade;
        return tipZ - (tipZ - (-2.260)) * Math.pow(ax, 2.4);
      };

      const sSideX = (z, u) => {
        const hw = sHW(z);
        const inArch = (Math.abs(z - 1.425) < 0.362) || (Math.abs(z + 1.295) < 0.372);
        const endFade = sstep(2.26, 2.04, z) * sstep(-2.26, -2.04, z);
        const tuckBot = inArch ? 0.010 : (0.042 + 0.024 * endFade);
        const bulge   = 0.020 + 0.014 * endFade;
        const doorMask = sstep(0.95, 0.62, z) * sstep(-0.92, -0.55, z);
        const lowerScallop = -0.026 * Math.exp(-Math.pow((u - 0.32) / 0.11, 2)) * doorMask;
        const upperCrease  =  0.016 * Math.exp(-Math.pow((u - 0.78) / 0.065, 2)) * sstep(1.90, 1.45, z) * sstep(-1.95, -1.55, z);
        return hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.036 * Math.pow(u, 2.6) + lowerScallop + upperCrease;
      };

      const zStations = [
        -2.26, -2.10, -1.94, -1.78,
        -1.67, -1.62, -1.55, -1.46, -1.38, -1.295, -1.20, -1.11, -1.02, -0.95, -0.91,
        -0.82, -0.48, -0.12, 0.24, 0.58, 0.74, 0.98,
        1.06, 1.11, 1.18, 1.26, 1.34, 1.425, 1.51, 1.60, 1.69, 1.76, 1.80,
        1.90, 2.04, 2.16, 2.26
      ];

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT S550 MUSTANG FASTBACK HULL
      // ----------------------------------------------------------------------
      {
        const vSteps = 14, nEnd = 18;
        const hullRings = [];

        const pushFrontCol = (tx) => {
          const yB = 0.158, yT = 0.755 - 0.014 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * sSideX(2.26, u), yB + (yT - yB) * u, sFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (sFrontCornerX - 0.036), z0 = sFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yT + 0.008 * Math.sin(u * Math.PI), z0 - 0.048 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushRearCol = (tx) => {
          const yB = 0.222, yT = 0.942 - 0.010 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * sSideX(-2.26, u), yB + (yT - yB) * u, sRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (sRearCornerX - 0.036), z0 = sRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yT, z0 + 0.042 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushSideCol = (sx, z) => {
          const hw = sHW(z), yb = sBotY(z), yt = sBeltY(z), inX = sTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * sSideX(z, u), yb + spanY * u, z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.036;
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
        const yB = 0.158, yT = 0.755 - 0.014 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * sSideX(2.26, u), y, sFrontZ(tx, u) + zPad];
      };

      const rearSurf = (tx, y, zPad = 0.016) => {
        const yB = 0.222, yT = 0.942 - 0.010 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * sSideX(-2.26, u), y, sRearZ(tx, u) - zPad];
      };

      // ----------------------------------------------------------------------
      // 2. S550 MUSTANG GT FRONT FASCIA
      // ----------------------------------------------------------------------
      {
        const nG = 14;
        // Hexagonal Upper GT Grille Surround + Honeycomb Mesh
        const uGrFrame = [];
        for (let j = 0; j <= nG; j++) {
          const tx = -0.58 + (1.16 * j) / nG;
          uGrFrame.push([
            frontSurf(tx * 1.04, 0.448, 0.015),
            frontSurf(tx * 0.92, 0.648, 0.015)
          ]);
        }
        chassis.add(this._buildSmoothLoft(uGrFrame, matJetBlack, false, 1.0, false));

        const uGrR = [];
        for (let j = 0; j <= nG; j++) {
          const tx = -0.54 + (1.08 * j) / nG;
          uGrR.push([
            frontSurf(tx * 1.04, 0.460, 0.019),
            frontSurf(tx * 0.92, 0.636, 0.019)
          ]);
        }
        chassis.add(this._buildSmoothLoft(uGrR, matHoneycomb, false, 1.6, false));

        // Twin Vertical GT Grille Fangs + Center Chrome Stallion Emblem
        for (const sx of [-1, 1]) {
          const fang = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.172, 0.024), matJetBlack);
          const pF = frontSurf(sx * 0.36, 0.548, 0.026);
          fang.position.set(pF[0], pF[1], pF[2]); fang.rotation.z = sx * -0.15; chassis.add(fang);
        }
        const pPony = frontSurf(0, 0.550, 0.028);
        const pony = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.046, 0.014), matBrightChrome);
        pony.position.set(0, pPony[1], pPony[2]); chassis.add(pony);

        // Wide Lower Trapezoidal Air Dam + Matte-Black Chin Splitter
        const loGrR = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.52 + (1.04 * j) / 12;
          loGrR.push([frontSurf(tx * 0.96, 0.215, 0.017), frontSurf(tx * 1.04, 0.340, 0.017)]);
        }
        chassis.add(this._buildSmoothLoft(loGrR, matHoneycomb, false, 1.2, false));

        const chinR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -1 + (2 * j) / 16;
          const pT = frontSurf(tx, 0.160, 0.014);
          chinR.push([
            [pT[0], 0.162, pT[2] - 0.22],
            [pT[0], 0.160, pT[2] + 0.032],
            [pT[0], 0.130, pT[2] + 0.036],
            [pT[0], 0.130, pT[2] - 0.22]
          ]);
        }
        chassis.add(this._buildSmoothLoft(chinR, matMatteBlk, true, 1.0, true));

        // Authentic Compact, Taller, More Horizontal S550 Headlights + Fog Pockets
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          // Fog Lamp Intake Pocket + Horizontal Splitter Blade + Fog Bulb
          const fogR = [];
          for (let fi = 0; fi <= 4; fi++) {
            const tx = sx * (0.62 + (fi / 4) * 0.28);
            fogR.push([frontSurf(tx, 0.222, 0.017), frontSurf(tx, 0.348, 0.017)]);
          }
          chassis.add(this._buildSmoothLoft(fogR, matJetBlack, sx < 0, 1.0, false));

          const pBlade = frontSurf(sx * 0.76, 0.285, 0.024);
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.022), matMatteBlk);
          blade.position.set(pBlade[0], pBlade[1], pBlade[2]);
          blade.rotation.y = sx * 0.16;
          chassis.add(blade);

          const pFog = frontSurf(sx * 0.75, 0.278, 0.025);
          const fogB = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), matFogLens);
          fogB.scale.set(1, 1, 0.45); fogB.position.set(pFog[0], pFog[1], pFog[2]); chassis.add(fogB);

          // Taller, More Level S550 Headlight Housing (wraps outside the convex fender corner)
          const p0B = frontSurf(sx * 0.56, 0.568, 0.018), p0T = frontSurf(sx * 0.56, 0.668, 0.018);
          const p1B = frontSurf(sx * 0.76, 0.574, 0.020), p1T = frontSurf(sx * 0.76, 0.676, 0.020);
          const p2B = frontSurf(sx * 0.94, 0.586, 0.022), p2T = frontSurf(sx * 0.94, 0.688, 0.022);
          const p3B = frontSurf(sx * 1.00, 0.592, 0.018), p3T = frontSurf(sx * 1.00, 0.692, 0.018);
          const xC  = sSideX(2.18, 0.78) + 0.016;
          const hlBowl = [
            [p0B, p0T],
            [p1B, p1T],
            [p2B, p2T],
            [p3B, p3T],
            [[sx * xC, 0.602, 2.18], [sx * xC, 0.700, 2.18]]
          ];
          chassis.add(this._buildSmoothLoft(hlBowl, matDarkChrome, sx < 0, 1.0, false));
          const hlGlass = hlBowl.map(r => r.map(p => [p[0] + sx * 0.004, p[1], p[2] + 0.006]));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          // Iconic 3 Slanted White LED DRL Gills
          for (let g = 0; g < 3; g++) {
            const pG = frontSurf(sx * (0.60 + g * 0.046), 0.620 + g * 0.003, 0.026);
            const gill = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.068, 0.012), matDrlWhite);
            gill.position.set(pG[0], pG[1], pG[2]);
            gill.rotation.z = sx * -0.26;
            gill.rotation.y = sx * 0.14;
            chassis.add(gill);
          }
          // Outer HID Projector + Flush Amber Side Corner inside wrap-around
          const pProj = frontSurf(sx * 0.80, 0.630, 0.027);
          const proj = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 8), sideLensMat);
          proj.scale.set(1, 0.92, 0.45); proj.position.set(pProj[0], pProj[1], pProj[2]); chassis.add(proj);

          const amb = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.044, 0.056), matAmberCorner);
          amb.position.set(sx * (sSideX(2.21, 0.78) + 0.018), 0.648, 2.21);
          amb.rotation.y = sx * 0.24;
          chassis.add(amb);
        }
      }

      // ----------------------------------------------------------------------
      // 3. OPENING LONG SCULPTED S550 HOOD + POWER CREASES + FLUSH EXTRACTORS
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 0.900, 0.74);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.30, 0.62, 0.96, 1.28, 1.52];
        const nHX = 18;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi], uZ = lzB / 1.52;
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (sFrontZ(tx, 1.0) - 0.044 - 0.74) : (lzB - 0.055 * Math.pow(Math.abs(tx), 2.4) * sstep(0.5, 1.0, uZ));
            const wz = 0.74 + lz;
            const hw = isF ? ((sFrontCornerX - 0.036) * 0.97) : (sTopInX(Math.min(2.26, wz)) + 0.048);
            const px = tx * hw;
            const dome = 0.028 * Math.sin(uZ * Math.PI * 0.92) * sstep(0.52, 0.28, Math.abs(tx));
            const ridge = 0.010 * Math.exp(-Math.pow((Math.abs(tx) - 0.36) / 0.055, 2)) * Math.sin(uZ * Math.PI);
            const yT = isF
              ? (0.755 - 0.014 * (tx * tx) - 0.900 + 0.004)
              : (sBeltY(Math.min(2.26, wz)) - 0.900 + 0.018 * (1 - tx * tx) + dome + ridge);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.022, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));

        // Flush GT Hood Heat Extractors
        for (const sx of [-1, 1]) {
          const vent = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.010, 0.24), matJetBlack);
          vent.position.set(sx * 0.38, -0.018, 0.56);
          vent.rotation.x = 0.095;
          hoodPivot.add(vent);
          for (let lv = -1; lv <= 1; lv++) {
            const slat = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.006, 0.020), matMatteBlk);
            slat.position.set(sx * 0.38, -0.012 - lv * 0.006, 0.56 + lv * 0.060);
            slat.rotation.x = 0.095;
            hoodPivot.add(slat);
          }
        }
      }

      // ----------------------------------------------------------------------
      // 3B. 5.0L COYOTE DOHC V8 ENGINE BAY + FULL RWD X-RAY DRIVETRAIN
      // ----------------------------------------------------------------------
      {
        const engGrp = new THREE.Group();
        engGrp.position.set(0, 0.54, 1.40);
        const v8Blk = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.38, 0.62), matAlum);
        engGrp.add(v8Blk);
        for (const sx of [-1, 1]) {
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, 0.58), matBlueCoyote);
          head.position.set(sx * 0.25, 0.16, 0); head.rotation.z = sx * -0.45; engGrp.add(head);
        }
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.14, 0.54), matMatteBlk);
        intake.position.set(0, 0.22, 0); engGrp.add(intake);
        const rad = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.34, 0.05), matAlum);
        rad.position.set(0, -0.02, 0.62); engGrp.add(rad);
        const brace = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.024, 0.036), matBrightChrome);
        brace.position.set(0, 0.24, -0.04); engGrp.add(brace);
        chassis.add(engGrp);

        const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.15, 10), matSteel);
        driveShaft.rotation.x = Math.PI / 2; driveShaft.position.set(0, 0.33, -0.16); chassis.add(driveShaft);
        const rearDiff = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), matSteel);
        rearDiff.position.set(0, 0.33, -1.295); chassis.add(rearDiff);
        for (const sx of [-1, 1]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 3.88), matSteel);
          rail.position.set(sx * 0.44, 0.21, 0.04); chassis.add(rail);
          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 3.35, 8), matAlum);
          pipe.rotation.x = Math.PI / 2; pipe.position.set(sx * 0.18, 0.20, -0.34); chassis.add(pipe);
          const muff = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.42), matAlum);
          muff.position.set(sx * 0.54, 0.25, -2.00); chassis.add(muff);
        }
      }

      // ----------------------------------------------------------------------
      // 4. TRUE SWEEPING S550 FASTBACK COUPE GREENHOUSE (HEIGHT = 1,381 mm)
      // ----------------------------------------------------------------------
      const sRoofY = (z) => {
        if (z >= -0.22) {
          const u = clamp01((0.08 - z) / 0.30);
          return 1.325 + 0.032 * Math.sin(u * Math.PI * 0.5);
        }
        const u = clamp01((-0.22 - z) / 1.74);
        return 1.357 - 0.388 * Math.pow(u, 1.48);
      };

      const sRoofW = (z) => {
        const u = clamp01((0.08 - z) / 2.04);
        return 0.618 - 0.055 * Math.sin(u * Math.PI * 0.85) + 0.085 * Math.pow(u, 2.2);
      };

      {
        const nRX = 14;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];

        // Raked S550 Windshield
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.78 + (0.08 - 0.78) * v;
          const yW = 0.896 + (1.325 - 0.896) * Math.pow(v, 0.90);
          const hwW = 0.775 + (0.618 - 0.775) * v;
          const rW = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.022 * (1 - tx * tx), zW + 0.068 * (1 - 0.22 * v) * (1 - tx * tx)]);
          }
          wsRings.push(rW);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matFastGlass, true, 1.0, false));

        // Sweeping Roof Panel
        const rZ = [0.08, -0.10, -0.26, -0.46, -0.68, -0.92];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1), hw = sRoofW(zB), yE = sRoofY(zB);
          const fB = 0.052 * Math.pow(1 - uR, 2.2), rB = -0.036 * Math.pow(uR, 2.0);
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

        // Long Sweeping Fastback Rear Glass
        for (let row = 0; row <= 6; row++) {
          const v = row / 6;
          const zCur = -0.92 + (-1.96 - (-0.92)) * v;
          const yCur = sRoofY(zCur);
          const hwCur = sRoofW(zCur) - 0.015 + 0.055 * v;
          const rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const bow = -0.036 * (1 - 0.45 * v) * (1 - tx * tx);
            const dome = 0.020 * (1 - 0.65 * v) * (1 - tx * tx);
            rR.push([tx * hwCur, yCur + dome, zCur + bow]);
          }
          rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(rwRings, matFastGlass, true, 1.0, false));

        // SOLID INTERIOR REAR PARCEL SHELF + TRUNK BULKHEAD
        const parcelShelf = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.04, 1.38), matInteriorDk);
        parcelShelf.position.set(0, 0.895, -1.28);
        chassis.add(parcelShelf);

        const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.56, 0.06), matInteriorDk);
        rearBulkhead.position.set(0, 0.62, -0.64);
        chassis.add(rearBulkhead);

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.036, 0.14), matMatteBlk);
        cowl.position.set(0, 0.898, 0.78); chassis.add(cowl);

        for (const sx of [-1, 1]) {
          // Rolled Black Inner Wheel-Arch Return Liners
          for (const [az, rA] of [[1.425, 0.362], [-1.295, 0.372]]) {
            const aR = [];
            for (let ai = 0; ai <= 16; ai++) {
              const ang = Math.PI * (1 - ai / 16);
              const pz = az + Math.cos(ang) * rA, py = 0.345 + Math.sin(ang) * rA;
              const xO = sHW(pz) - 0.010;
              aR.push([[sx * xO, py, pz], [sx * (xO - 0.11), py - 0.012, pz]]);
            }
            chassis.add(this._buildSmoothLoft(aR, matMatteBlk, sx < 0, 1.0, false));
          }

          // Swept Body-Colored A-Pillar
          const aPil = [];
          for (let k = 0; k <= 5; k++) {
            const v = k / 5;
            const z = 0.78 + (0.08 - 0.78) * v, y = 0.896 + (1.325 - 0.896) * Math.pow(v, 0.90), hw = 0.775 + (0.618 - 0.775) * v;
            aPil.push([
              [sx * (hw - 0.034), y + 0.008, z + 0.012],
              [sx * (hw + 0.008), y + 0.004, z],
              [sx * (hw + 0.004), y - 0.010, z - 0.052]
            ]);
          }
          chassis.add(this._buildSmoothLoft(aPil, matPaintDS, sx > 0, 1.0, true));

          // Continuous Fastback Cantrail + Wider, Fully Sealed C-Pillar Sail
          const cantZ = [0.08, -0.16, -0.44, -0.72, -0.96, -1.18, -1.42, -1.68, -1.96];
          const cantR = [];
          for (let ci = 0; ci < cantZ.length; ci++) {
            const z = cantZ[ci];
            const hw = sRoofW(z), yE = sRoofY(z);
            const sailT = clamp01((-0.90 - z) / 0.80);
            const sailDrop = 0.038 + 0.22 * sailT;
            const xOut = hw + 0.014 + 0.145 * sailT;
            cantR.push([
              [sx * (hw - 0.016), yE + 0.006, z],
              [sx * xOut, yE - 0.006, z],
              [sx * (xOut + 0.028), Math.max(sBeltY(z) - 0.012, yE - sailDrop), z]
            ]);
          }
          chassis.add(this._buildSmoothLoft(cantR, matPaintDS, sx > 0, 1.0, true));

          // Curved Fastback Side Glass
          const sideG = [];
          const sgZ = [0.72, 0.34, 0.04, -0.30, -0.64, -0.96, -1.24, -1.48];
          for (let si = 0; si < sgZ.length; si++) {
            const z = sgZ[si];
            const yBot = sBeltY(z) - 0.004;
            const xBot = sTopInX(z) + 0.012;
            let yTop, xTop;
            if (z > 0.08) {
              const v = clamp01((0.78 - z) / 0.70);
              yTop = 0.896 + (1.325 - 0.896) * Math.pow(v, 0.90) - 0.016;
              xTop = 0.775 + (0.618 - 0.775) * v;
            } else {
              yTop = sRoofY(z) - 0.018;
              xTop = sRoofW(z) + 0.006;
            }
            sideG.push([[sx * xBot, yBot, z], [sx * xTop, Math.max(yBot + 0.02, yTop), z]]);
          }
          chassis.add(this._buildSmoothLoft(sideG, matFastGlass, sx < 0, 1.0, false));

          // Gloss-Black B-Pillar Divider (lofted flush along exact side-glass slope)
          const bPilR = [];
          for (const bz of [-0.59, -0.65]) {
            const yB = sBeltY(bz) - 0.002;
            const xB = sTopInX(bz) + 0.017;
            const yT = sRoofY(bz) - 0.016;
            const xT = sRoofW(bz) + 0.011;
            bPilR.push([[sx * xB, yB, bz], [sx * xT, yT, bz]]);
          }
          chassis.add(this._buildSmoothLoft(bPilR, matJetBlack, sx < 0, 1.0, false));

          // Black Beltline Window Weatherstrip (shortened & tucked cleanly inside A-pillar)
          const beltTrim = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.020, 1.72), matJetBlack);
          beltTrim.position.set(sx * 0.774, 0.916, -0.36);
          beltTrim.rotation.x = -0.026;
          chassis.add(beltTrim);

          // Door Shutlines (tucked flush)
          const doorF = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.58, 0.008), matShutline);
          doorF.position.set(sx * (sSideX(0.68, 0.52) + 0.001), 0.53, 0.68); chassis.add(doorF);
          const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.60, 0.008), matShutline);
          doorR.position.set(sx * (sSideX(-0.62, 0.52) + 0.001), 0.54, -0.62); chassis.add(doorR);

          // Left-Side Fuel Filler Door (tucked flush)
          if (sx < 0) {
            const fuel = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.060, 0.005, 16), matShutline);
            fuel.rotation.z = Math.PI / 2;
            fuel.position.set(sx * (sSideX(-1.38, 0.76) - 0.001), 0.80, -1.38);
            chassis.add(fuel);
          }

          // Matte-Black Side Rocker Skirts + Unclipped "5.0" Fender Badge + Aero Mirrors + Door Handle
          const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.058, 1.92), matMatteBlk);
          skirt.position.set(sx * 0.875, 0.162, 0.05); chassis.add(skirt);

          const b50 = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.075), mat50Badge);
          b50.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          b50.position.set(sx * (sSideX(0.84, 0.74) + 0.012), 0.76, 0.84);
          chassis.add(b50);

          const mStalk = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.026, 0.052), matJetBlack);
          mStalk.position.set(sx * 0.825, 0.938, 0.46); mStalk.rotation.z = sx * 0.16; chassis.add(mStalk);
          const mCap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), matPaint);
          mCap.scale.set(1.40, 0.68, 0.88); mCap.position.set(sx * 0.905, 0.958, 0.44); chassis.add(mCap);

          const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.145), matPaint);
          hBody.position.set(sx * (sSideX(-0.36, 0.80) + 0.010), 0.818, -0.36); chassis.add(hBody);

          // Flush Angled Rear Side Reflector
          const rSideRef = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.022, 0.105), matRedRefl);
          rSideRef.position.set(sx * (sSideX(-1.96, 0.46) - 0.008), 0.46, -1.96);
          rSideRef.rotation.y = sx * -0.18;
          chassis.add(rSideRef);

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.68, 1.66), matInteriorDk);
          dc.position.set(sx * 0.77, 0.55, -0.04); chassis.add(dc);
        }
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.68, 0.08), matInteriorDk);
      fw.position.set(0, 0.55, 0.74); chassis.add(fw);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.065, 4.04), matMatteBlk);
      floorSpine.position.set(0, 0.165, 0.02); chassis.add(floorSpine);

      // ----------------------------------------------------------------------
      // 5. ICONIC S550 MUSTANG GT REAR END
      // ----------------------------------------------------------------------
      {
        const nRX = 18;
        const deckRings = [];
        for (let di = 0; di <= 5; di++) {
          const v = di / 5;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zStart = -1.96 - 0.020 * (1 - tx * tx);
            const zEnd   = sRearZ(tx, 1.0) + 0.038;
            const zCur   = zStart + (zEnd - zStart) * v;
            const hwStart = sTopInX(-1.96) + 0.046;
            const hwEnd   = (sRearCornerX - 0.036) * 0.98;
            const hw      = hwStart + (hwEnd - hwStart) * v;
            const yStart  = 0.970 + 0.008 * (1 - tx * tx);
            const yEnd    = (0.942 - 0.010 * (tx * tx)) + 0.006 * (1 - tx * tx);
            const lipArch = 0.012 * Math.sin(v * Math.PI) * (1 - 0.45 * tx * tx);
            ring.push([tx * hw, yStart + (yEnd - yStart) * v + lipArch, zCur]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Subtle S550 GT Rear Decklid Lip Spoiler
        const lipR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -0.88 + (1.76 * j) / 16;
          const pEdge = rearSurf(tx, 0.942, -0.028);
          lipR.push([
            [pEdge[0], pEdge[1] + 0.006, pEdge[2] + 0.08],
            [pEdge[0], pEdge[1] + 0.032, pEdge[2] - 0.035],
            [pEdge[0], pEdge[1] + 0.014, pEdge[2] - 0.042],
            [pEdge[0], pEdge[1] - 0.004, pEdge[2] + 0.06]
          ]);
        }
        chassis.add(this._buildSmoothLoft(lipR, matPaint, false, 1.0, true));

        // FULL-WIDTH GLOSS-BLACK S550 REAR DECKLID PANEL
        const panelR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -0.94 + (1.88 * j) / 16;
          panelR.push([
            rearSurf(tx, 0.728, 0.015),
            rearSurf(tx, 0.912, 0.015)
          ]);
        }
        chassis.add(this._buildSmoothLoft(panelR, matJetBlack, true, 1.0, false));

        // Circular "GT" Rear Decklid Medallion
        const pGt = rearSurf(0, 0.822, 0.022);
        const gtDisk = new THREE.Mesh(new THREE.PlaneGeometry(0.140, 0.140), matGtMedallion);
        gtDisk.rotation.y = Math.PI;
        gtDisk.position.set(0, pGt[1], pGt[2]);
        chassis.add(gtDisk);

        // Recessed License Plate Pocket
        const pPlate = rearSurf(0, 0.550, 0.012);
        const pAlc = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.160, 0.016), matJetBlack);
        pAlc.position.set(0, pPlate[1], pPlate[2]); chassis.add(pAlc);

        // Clean Non-Clipping Matte-Black Rear Diffuser + 4 Vertical Aero Strakes
        const diffR = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.92 + (1.84 * j) / 14;
          diffR.push([
            rearSurf(tx, 0.222, 0.012),
            rearSurf(tx, 0.365, 0.016)
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffR, matMatteBlk, true, 1.0, false));

        for (const ftx of [-0.36, -0.14, 0.14, 0.36]) {
          const pFin = rearSurf(ftx, 0.292, 0.020);
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.095, 0.038), matJetBlack);
          fin.position.set(pFin[0], pFin[1], pFin[2]);
          chassis.add(fin);
        }

        // Center Lower Reverse Lamp in Rear Diffuser
        const pRev = rearSurf(0, 0.302, 0.020);
        const revLamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.042, 0.016), matReverse);
        revLamp.position.set(0, pRev[1], pRev[2]); chassis.add(revLamp);

        // SIGNATURE S550 3-BAR VERTICAL TAILLIGHTS w/ Gloss-Black Bezels
        for (const sx of [-1, 1]) {
          for (let b = 0; b < 3; b++) {
            const txB = sx * (0.48 + b * 0.185);
            const pBar = rearSurf(txB, 0.822, 0.025);
            const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.168, 0.024), matJetBlack);
            bezel.position.set(pBar[0], pBar[1], pBar[2] + 0.004);
            bezel.rotation.y = sx * (-0.08 - b * 0.10);
            bezel.rotation.z = sx * -0.10;
            chassis.add(bezel);

            const barMesh = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.148, 0.028), matRubyBar);
            barMesh.position.set(pBar[0], pBar[1], pBar[2]);
            barMesh.rotation.y = sx * (-0.08 - b * 0.10);
            barMesh.rotation.z = sx * -0.10;
            chassis.add(barMesh);
          }

          // Dual Large Chrome Exhaust Tips
          const pEx = rearSurf(sx * 0.64, 0.280, 0.014);
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 0.18, 14), matBrightChrome);
          tip.rotation.x = Math.PI * 0.5; tip.position.set(pEx[0], pEx[1], pEx[2] + 0.03); chassis.add(tip);
          const tipIn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.185, 12), matJetBlack);
          tipIn.rotation.x = Math.PI * 0.5; tipIn.position.set(pEx[0], pEx[1], pEx[2] + 0.026); chassis.add(tipIn);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.26, 0.76);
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
    KK.CockpitBuilder.registerConfig("stallion_gt", {
      arch: "sport", style: "jdm_sports", rhd: false,
      beltY: 0.90, roofY: 1.35, seatZ: -0.18, yFloor: 0.36, cabW: 1.48,
      windZ: 0.62, windY: 1.12, windTilt: -0.84, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
