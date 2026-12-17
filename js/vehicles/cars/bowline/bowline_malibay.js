// ============================================================================
// js/vehicles/cars/bowline/bowline_malibay.js
// 2013 Bowline Malibay 2.0T (8th-Gen 2013 Chevrolet Malibu 1:1 Remodel — v5)
// Length: 4,865 mm | Width: 1,854 mm | Height: 1,463 mm | Wheelbase: 2,738 mm
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("bowline_malibay", function(ctx) {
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
      // 2013 BOWLINE MALIBAY 2.0T (1:1 8TH-GEN CHEVROLET MALIBU)
      // Length: 4,865 mm (z = -2.4325 .. +2.4325)
      // Width:  1,854 mm (hw_max = 0.927 m)
      // Height: 1,463 mm (standing roof crown = 1.463 m)
      // Wheelbase: 2,738 mm (Front axle +1.429 m, Rear axle -1.309 m)
      // ======================================================================
      plateText = "MALI-13";
      roundHL = false;
      hlY = 0.69;
      hlZ = 2.34;
      hlSpread = 0.65;

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.28;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;

      const matJetBlack     = new THREE.MeshStandardMaterial({ color: 0x0e1117, roughness: 0.20, metalness: 0.38 });
      const matMatteBlk     = new THREE.MeshStandardMaterial({ color: 0x161a21, roughness: 0.86, metalness: 0.10 });
      const matHoneycomb    = this._getHoneycombTex
        ? new THREE.MeshStandardMaterial({ color: 0x262c34, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20 })
        : new THREE.MeshStandardMaterial({ color: 0x11141b, roughness: 0.65, metalness: 0.25 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xf0f6fc, emissive: 0x38424e, emissiveIntensity: 0.30,
        roughness: 0.14, metalness: 0.66
      });
      const matClearChrome  = new THREE.MeshStandardMaterial({
        color: 0xd4e0ec, emissive: 0x202834, emissiveIntensity: 0.22,
        roughness: 0.14, metalness: 0.56
      });
      const matDarkChrome   = new THREE.MeshStandardMaterial({ color: 0x222833, roughness: 0.18, metalness: 0.68 });
      const matRedBadge     = new THREE.MeshStandardMaterial({
        color: 0xd91822, emissive: 0x4a060a, emissiveIntensity: 0.28,
        roughness: 0.20, metalness: 0.48
      });

      const buildBowlineEmblem = (scale = 1.0) => {
        const grp = new THREE.Group();
        const hexShape = new THREE.Shape();
        const w = 0.115 * scale, h = 0.046 * scale, c = 0.028 * scale;
        hexShape.moveTo(-w + c, -h);
        hexShape.lineTo( w - c, -h);
        hexShape.lineTo( w,      0);
        hexShape.lineTo( w - c,  h);
        hexShape.lineTo(-w + c,  h);
        hexShape.lineTo(-w,      0);
        hexShape.closePath();

        const rimGeo = new THREE.ExtrudeGeometry(hexShape, { depth: 0.014 * scale, bevelEnabled: false });
        rimGeo.center();
        grp.add(new THREE.Mesh(rimGeo, matBrightChrome));

        const coreGeo = new THREE.ExtrudeGeometry(hexShape, { depth: 0.016 * scale, bevelEnabled: false });
        coreGeo.center();
        const core = new THREE.Mesh(coreGeo, matRedBadge);
        core.scale.set(0.86, 0.78, 1.0);
        core.position.z = 0.002 * scale;
        grp.add(core);

        const slash = new THREE.Mesh(new THREE.BoxGeometry(0.024 * scale, 0.072 * scale, 0.020 * scale), matBrightChrome);
        slash.rotation.z = -0.34;
        slash.position.z = 0.003 * scale;
        grp.add(slash);
        return grp;
      };
      const matRubyLens     = new THREE.MeshStandardMaterial({
        color: 0xa80d16, emissive: 0x5c050a, emissiveIntensity: 0.55,
        roughness: 0.10, metalness: 0.42
      });
      const matAmberRefl    = new THREE.MeshBasicMaterial({ color: 0xff8c08 });
      const matRedRefl      = new THREE.MeshBasicMaterial({ color: 0xc8141c });
      const matInteriorDk   = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSeatCloth    = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.92, metalness: 0.04 });
      const matShutline     = new THREE.MeshBasicMaterial({ color: 0x1a1f28 });
      const matAlum         = new THREE.MeshStandardMaterial({ color: 0xbac4cf, roughness: 0.30, metalness: 0.82 });
      const matSteel        = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.45, metalness: 0.78 });
      const matCoolant      = new THREE.MeshStandardMaterial({ color: 0xeaf0f2, roughness: 0.45, metalness: 0.05 });
      const matYellowCap    = new THREE.MeshStandardMaterial({ color: 0xf0c419, roughness: 0.40 });
      const matRedAccent    = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.28, metalness: 0.35 });
      const matHeadGlass    = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.05, metalness: 0.32,
        transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      });
      const matSedanGlass   = new THREE.MeshStandardMaterial({
        color: 0x265c7e, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.05, metalness: 0.66,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      // Procedural rear "MALIBAY" script badge (high-contrast silver chrome)
      const mbCv = document.createElement("canvas");
      mbCv.width = 256; mbCv.height = 48;
      const mbCtx = mbCv.getContext("2d");
      mbCtx.clearRect(0, 0, 256, 48);
      mbCtx.fillStyle = "#485260";
      mbCtx.font = "900 28px sans-serif";
      mbCtx.textAlign = "center";
      mbCtx.textBaseline = "middle";
      mbCtx.fillText("MALIBAY", 128, 25);
      const matMalibayBadge = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(mbCv), transparent: true, alphaTest: 0.12,
        roughness: 0.22, metalness: 0.62, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matJetBlack, matMatteBlk, matHoneycomb, matBrightChrome, matClearChrome,
        matDarkChrome, matRedBadge, matInteriorDk
      ];

      // ----------------------------------------------------------------------
      // EXACT 1:1 2013 CHEVROLET MALIBU PARAMETRIC CURVE FUNCTIONS
      // Clean ~12cm plan-view front/rear sweep (same precision as dacia_sandero.js)
      // ----------------------------------------------------------------------
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const mHW = (z) => {
        let hw = 0.896;
        hw += 0.018 * Math.exp(-Math.pow((z - 1.429) / 0.46, 2)); // Front fender swell
        hw += 0.031 * Math.exp(-Math.pow((z + 1.309) / 0.54, 2)); // Camaro-inspired rear haunch (0.927m -> 1,854mm!)
        hw -= 0.014 * Math.exp(-Math.pow((z - 0.06) / 0.65, 2));  // Crisp waist
        if (z > 1.76) hw -= 0.175 * Math.pow(clamp01((z - 1.76) / 0.55), 2.0);
        if (z < -1.72) hw -= 0.155 * Math.pow(clamp01((-1.72 - z) / 0.59), 1.95);
        return hw;
      };

      const mArchBump = (z, y) => {
        let b = 0;
        for (const [az, r0, r1] of [[1.429, 0.352, 0.455], [-1.309, 0.356, 0.462]]) {
          const r = Math.hypot(z - az, y - 0.335);
          if (r > r0 && r < r1 && y > 0.22) {
            const v = 0.018 * sstep(r0 + 0.004, r0 + 0.024, r) * (1.0 - sstep(r1 - 0.045, r1 - 0.005, r));
            if (v > b) b = v;
          }
        }
        return b;
      };

      const mBeltY = (z) => {
        if (z >= 0.94) {
          const u = clamp01((z - 0.94) / (2.31 - 0.94));
          return 0.935 - 0.215 * Math.pow(u, 1.32) + 0.015 * Math.exp(-Math.pow((z - 1.429) / 0.38, 2));
        } else if (z >= -1.82) {
          const u = clamp01((0.94 - z) / (0.94 + 1.82));
          return 0.935 + 0.075 * sstep(0.08, 0.94, u);
        } else {
          const u = clamp01((-1.82 - z) / (2.31 - 1.82));
          return 1.010 - 0.018 * Math.pow(u, 1.35);
        }
      };

      const mBotY = (z) => {
        let y = 0.155;
        if (z > 1.94) y += 0.016 * sstep(1.94, 2.31, z);
        else if (z < -1.88) y += 0.068 * sstep(-1.88, -2.31, z);
        for (const [az, rA] of [[1.429, 0.354], [-1.309, 0.358]]) {
          const d = Math.abs(z - az);
          if (d < rA) y = Math.max(y, 0.335 + Math.sqrt(Math.max(0, rA * rA - d * d)));
        }
        return y;
      };

      const mTopInX = (z) => {
        if (z > 0.94) return 0.748 - 0.115 * Math.pow(clamp01((z - 0.94) / 1.37), 1.30);
        if (z < -1.82) return 0.755 - 0.085 * Math.pow(clamp01((-1.82 - z) / 0.49), 1.30);
        return 0.755;
      };

      const mFrontCornerX = mHW(2.31); // ~0.721m
      const mFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const rake = (u < 0.34)
          ? (0.018 * Math.sin((u / 0.34) * Math.PI * 0.5))
          : (0.018 - 0.078 * ((u - 0.34) / 0.66));
        const tipZ = 2.4325 + rake * cFade;
        return tipZ - (tipZ - 2.310) * (tx * tx);
      };

      const mRearCornerX = mHW(-2.31); // ~0.741m
      const mRearZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const step = (u < 0.36)
          ? (0.042 * Math.sin((u / 0.36) * Math.PI * 0.5))
          : (0.042 - 0.056 * ((u - 0.36) / 0.64));
        const tipZ = -2.4325 - step * cFade;
        return tipZ - (tipZ - (-2.310)) * (tx * tx);
      };

      const mSideX = (z, u) => {
        const hw = mHW(z);
        const yb = mBotY(z);
        const yt = mBeltY(z);
        const py = yb + Math.max(0.08, yt - yb) * u;
        const inArch = (Math.abs(z - 1.429) < 0.354) || (Math.abs(z + 1.309) < 0.358);
        const endFade = sstep(2.31, 2.10, z) * sstep(-2.31, -2.10, z);
        const tuckBot = inArch ? 0.010 : (0.032 + 0.022 * endFade);
        const bulge   = 0.016 + 0.016 * endFade;
        const tumblehome = 0.044 * Math.pow(u, 2.5);
        const lowerCrease = 0.008 * Math.exp(-Math.pow((u - 0.30) / 0.08, 2)) * sstep(1.05, 0.72, z) * sstep(-0.98, -0.68, z);
        let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - tumblehome + lowerCrease;
        xMag += mArchBump(z, py);
        return xMag;
      };

      const zStations = [
        -2.31, -2.16, -2.00, -1.84,
        -1.675, -1.63, -1.56, -1.48, -1.395, -1.309, -1.22, -1.13, -1.04, -0.975, -0.943,
        -0.86, -0.52, -0.16, 0.20, 0.56, 0.88, 0.94, 1.04,
        1.068, 1.11, 1.18, 1.26, 1.345, 1.429, 1.515, 1.60, 1.68, 1.75, 1.790,
        1.90, 2.04, 2.18, 2.31
      ];

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT SHARED-VERTEX MALIBU LOWER HULL
      // ----------------------------------------------------------------------
      {
        const vSteps = 12, nEnd = 18;
        const hullRings = [];

        const pushFrontCol = (tx) => {
          const yB = 0.171;
          const yT = 0.720 - 0.012 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * mSideX(2.31, u), yB + (yT - yB) * u, mFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (mFrontCornerX - 0.044);
              const z0 = mFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.05 * u), yT + 0.008 * Math.sin(u * Math.PI), z0 - 0.048 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushRearCol = (tx) => {
          const yB = 0.223;
          const yT = 0.992 - 0.008 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * mSideX(-2.31, u), yB + (yT - yB) * u, mRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (mRearCornerX - 0.044);
              const z0 = mRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yT, z0 + 0.042 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushSideCol = (sx, z) => {
          const hw = mHW(z), yb = mBotY(z), yt = mBeltY(z), inX = mTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * mSideX(z, u), yb + spanY * u, z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.044;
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

      const frontSurf = (tx, y, zPad = 0.012) => {
        const yB = 0.171, yT = 0.720 - 0.012 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * mSideX(2.31, u), y, mFrontZ(tx, u) + zPad];
      };

      const rearSurf = (tx, y, zPad = 0.012) => {
        const yB = 0.223, yT = 0.992 - 0.008 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * mSideX(-2.31, u), y, mRearZ(tx, u) - zPad];
      };

      // ----------------------------------------------------------------------
      // 2. 2013 CHEVROLET MALIBU FRONT FASCIA:
      //    - Dual-Port Chrome-Framed Honeycomb Grille + Center Gold Bowtie
      //    - Real Sculpted Swept-Back Projector Headlights w/ Dark Chrome Bowl,
      //      Horizontal Chrome Divider, Projector Shroud, High-Beam & Amber Corner
      // ----------------------------------------------------------------------
      {
        const nG = 14;
        const uGrRings = [], loGrRings = [];
        for (let j = 0; j <= nG; j++) {
          const tx = -0.54 + (1.08 * j) / nG;
          uGrRings.push([
            frontSurf(tx * 0.96, 0.605, 0.012),
            frontSurf(tx * 1.00, 0.695, 0.012)
          ]);
          loGrRings.push([
            frontSurf(tx * 0.85, 0.435, 0.012),
            frontSurf(tx * 0.96, 0.555, 0.012)
          ]);
        }
        chassis.add(this._buildSmoothLoft(uGrRings, matHoneycomb, false, 1.2, false));
        chassis.add(this._buildSmoothLoft(loGrRings, matHoneycomb, false, 1.4, false));

        for (const [yBar, scaleX, thick] of [
          [0.698, 1.01, 0.014],
          [0.602, 0.97, 0.012],
          [0.558, 0.97, 0.012],
          [0.432, 0.86, 0.014]
        ]) {
          const cBarR = [];
          for (let j = 0; j <= nG; j++) {
            const tx = (-0.55 + (1.10 * j) / nG) * scaleX;
            cBarR.push([
              frontSurf(tx, yBar - thick * 0.5, 0.016),
              frontSurf(tx, yBar + thick * 0.5, 0.016)
            ]);
          }
          chassis.add(this._buildSmoothLoft(cBarR, matBrightChrome, false, 1.0, false));
        }

        for (const sx of [-1, 1]) {
          const cheekR = [
            [frontSurf(sx * 0.470, 0.432, 0.016), frontSurf(sx * 0.452, 0.432, 0.016)],
            [frontSurf(sx * 0.525, 0.580, 0.016), frontSurf(sx * 0.507, 0.580, 0.016)],
            [frontSurf(sx * 0.555, 0.698, 0.016), frontSurf(sx * 0.537, 0.698, 0.016)]
          ];
          chassis.add(this._buildSmoothLoft(cheekR, matBrightChrome, sx > 0, 1.0, false));
        }

        // Copyright-Safe Bowline Crimson Hex-Shield Front Emblem
        const pEmb = frontSurf(0, 0.580, 0.026);
        const frontEmblem = buildBowlineEmblem(0.80);
        frontEmblem.position.set(0, pEmb[1], pEmb[2]);
        chassis.add(frontEmblem);

        // Lower Center Air Dam + Chin Splitter
        const lowDamR = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.50 + (1.00 * j) / 12;
          lowDamR.push([
            frontSurf(tx, 0.232, 0.011),
            frontSurf(tx, 0.308, 0.011)
          ]);
        }
        chassis.add(this._buildSmoothLoft(lowDamR, matJetBlack, false, 1.0, false));

        const chinR = [];
        for (let j = 0; j <= 16; j++) {
          const tx = -1 + (2 * j) / 16;
          const pT = frontSurf(tx, 0.172, 0.007);
          chinR.push([
            [pT[0], 0.174, pT[2] - 0.18],
            [pT[0], 0.172, pT[2]],
            [pT[0], 0.148, pT[2] + 0.005],
            [pT[0], 0.148, pT[2] - 0.18]
          ]);
        }
        chassis.add(this._buildSmoothLoft(chinR, matMatteBlk, true, 1.0, true));

        // Flanking Fog Pockets + Realistic 2013 Malibu Swept-Back Projector Headlights
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          const fogR = [];
          for (let fi = 0; fi <= 4; fi++) {
            const tx = sx * (0.62 + (fi / 4) * 0.28);
            fogR.push([
              frontSurf(tx, 0.242, 0.012),
              frontSurf(tx, 0.328, 0.012)
            ]);
          }
          chassis.add(this._buildSmoothLoft(fogR, matJetBlack, sx < 0, 1.0, false));

          // Sculpted Tall 2013 Malibu Headlight Housing (corner-locked, ZERO hull clipping!)
          const p0B = frontSurf(sx * 0.59, 0.562, 0.018), p0T = frontSurf(sx * 0.59, 0.688, 0.018);
          const p1B = frontSurf(sx * 0.78, 0.576, 0.020), p1T = frontSurf(sx * 0.78, 0.706, 0.020);
          const p2B = frontSurf(sx * 0.96, 0.600, 0.022), p2T = frontSurf(sx * 0.96, 0.728, 0.022);
          const xC  = mSideX(2.26, 0.80) + 0.020;
          const xS3 = mSideX(2.14, 0.80) + 0.018;
          const xS4 = mSideX(1.96, 0.80) + 0.015;

          const hlBowl = [
            [p0B, [(p0B[0]+p0T[0])*0.5, (p0B[1]+p0T[1])*0.5, p0B[2] + 0.006], p0T],
            [p1B, [(p1B[0]+p1T[0])*0.5, (p1B[1]+p1T[1])*0.5, p1B[2] + 0.008], p1T],
            [p2B, [(p2B[0]+p2T[0])*0.5, (p2B[1]+p2T[1])*0.5, p2B[2] + 0.008], p2T],
            [[sx * xC,  0.622, 2.26], [sx * (xC + 0.006),  0.684, 2.26], [sx * xC,  0.744, 2.26]],
            [[sx * xS3, 0.652, 2.14], [sx * (xS3 + 0.006), 0.708, 2.14], [sx * xS3, 0.764, 2.14]],
            [[sx * xS4, 0.710, 1.96], [sx * (xS4 + 0.004), 0.752, 1.96], [sx * xS4, 0.794, 1.96]]
          ];
          const hlGlass = hlBowl.map((row, idx) =>
            row.map((pt) => [
              pt[0] + (idx >= 3 ? sx * 0.007 : 0),
              pt[1],
              pt[2] + (idx <= 2 ? 0.009 : 0.004)
            ])
          );
          chassis.add(this._buildSmoothLoft(hlBowl, matDarkChrome, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          // Bright Chrome Internal Accent Bar along bottom of headlight (classic 2013 Malibu detail!)
          const hlChromeBar = [
            [p0B, [p0B[0], p0B[1] + 0.014, p0B[2] + 0.004]],
            [p1B, [p1B[0], p1B[1] + 0.014, p1B[2] + 0.004]],
            [p2B, [p2B[0], p2B[1] + 0.014, p2B[2] + 0.004]]
          ];
          chassis.add(this._buildSmoothLoft(hlChromeBar, matBrightChrome, sx < 0, 1.0, false));

          // Bold Chrome-Shrouded Low-Beam Projector + Inner High-Beam Reflector + Amber Corner!
          const pProj = frontSurf(sx * 0.80, 0.642, 0.020);
          const projRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 8, 18), matBrightChrome);
          projRing.position.set(pProj[0], pProj[1], pProj[2]);
          projRing.rotation.y = sx * 0.28;
          chassis.add(projRing);

          const projBulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), sideLensMat);
          projBulb.scale.set(1, 0.92, 0.45);
          projBulb.position.set(pProj[0], pProj[1], pProj[2] + 0.003);
          chassis.add(projBulb);

          const pHi = frontSurf(sx * 0.66, 0.630, 0.018);
          const hiRing = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 8, 16), matClearChrome);
          hiRing.position.set(pHi[0], pHi[1], pHi[2]);
          hiRing.rotation.y = sx * 0.20;
          chassis.add(hiRing);
          const hiBulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), sideLensMat);
          hiBulb.scale.set(1.1, 0.88, 0.44);
          hiBulb.position.set(pHi[0], pHi[1], pHi[2] + 0.003);
          chassis.add(hiBulb);

          // Integrated Swept Amber Turn Signal Reflector at outer fender corner
          const ambStrip = [
            [[sx * (xS3 + 0.003), 0.662, 2.16], [sx * (xS3 + 0.003), 0.742, 2.16]],
            [[sx * (xS4 + 0.003), 0.720, 1.98], [sx * (xS4 + 0.003), 0.782, 1.98]]
          ];
          chassis.add(this._buildSmoothLoft(ambStrip, matAmberRefl, sx < 0, 1.0, false));
        }
      }

      // ----------------------------------------------------------------------
      // 3. OPENING SCULPTED MALIBU POWER-DOME HOOD ON `hoodPivot`
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 0.935, 0.94);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.26, 0.56, 0.86, 1.14, 1.37];
        const nHX = 16;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const uZ = lzB / 1.37;
          const noseArc = sstep(0.50, 1.0, uZ);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF
              ? (mFrontZ(tx, 1.0) - 0.044 - 0.94)
              : (lzB - 0.088 * (tx * tx) * noseArc);
            const wz = 0.94 + lz;
            const hw = isF
              ? ((mFrontCornerX - 0.044) * 0.97)
              : (mTopInX(Math.min(2.31, wz)) + 0.046);
            const px = tx * hw;
            const powerDome = 0.013 * Math.sin(uZ * Math.PI) * sstep(0.58, 0.32, Math.abs(tx));
            const yT = isF
              ? (0.720 - 0.012 * (tx * tx) - 0.935 + 0.003)
              : (mBeltY(Math.min(2.31, wz)) - 0.935 + 0.022 * (1 - tx * tx) + powerDome);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.022, lz]);
          }
          hoodTop.push(tR);
          hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 3B. FULL X-RAY MECHANICAL INTERNALS:
      //     Transverse 2.0T Ecotec Turbo Engine Bay + Subframe Rails +
      //     Exhaust System (Downpipe -> Cat -> Resonator -> Dual Mufflers) + Fuel Tank
      // ----------------------------------------------------------------------
      {
        const engGrp = new THREE.Group();
        engGrp.position.set(0, 0.56, 1.48);

        const blk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.38), matAlum);
        blk.position.set(-0.08, -0.06, 0); engGrp.add(blk);
        const trans = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.36), matSteel);
        trans.position.set(0.32, -0.08, 0.02); engGrp.add(trans);

        const ecCv = document.createElement("canvas");
        ecCv.width = 256; ecCv.height = 128;
        const ectx = ecCv.getContext("2d");
        ectx.fillStyle = "#14181f"; ectx.fillRect(0, 0, 256, 128);
        ectx.fillStyle = "#c8d2de"; ectx.fillRect(14, 16, 228, 96);
        ectx.fillStyle = "#d91822"; ectx.fillRect(14, 16, 228, 18);
        ectx.fillStyle = "#14181f"; ectx.font = "900 24px monospace"; ectx.textAlign = "center"; ectx.textBaseline = "middle";
        ectx.fillText("BOWLINE 2.0T", 128, 62);
        ectx.font = "700 16px monospace"; ectx.fillStyle = "#334155";
        ectx.fillText("DOHC TURBO", 128, 92);
        const matEngPlate = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(ecCv), roughness: 0.32, metalness: 0.55 });
        const valveCover = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.30), matEngPlate);
        valveCover.position.set(-0.08, 0.16, 0); engGrp.add(valveCover);

        // Turbo Snail + Charge Pipe + 4 Intake Runners + Intercooler + Radiator
        const turbo = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.028, 8, 14), matAlum);
        turbo.position.set(-0.18, 0.02, 0.25); engGrp.add(turbo);
        for (let r = 0; r < 4; r++) {
          const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 8), matMatteBlk);
          runner.rotation.x = Math.PI / 2;
          runner.position.set(-0.24 + r * 0.105, 0.10, -0.20);
          engGrp.add(runner);
        }
        const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.22), matMatteBlk);
        airbox.position.set(0.46, 0.08, 0.24); engGrp.add(airbox);
        const battery = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.16), matJetBlack);
        battery.position.set(0.46, 0.06, -0.18); engGrp.add(battery);
        const coolTank = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.16), matCoolant);
        coolTank.position.set(-0.48, 0.10, -0.12); engGrp.add(coolTank);
        const coolCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 10), matYellowCap);
        coolCap.position.set(-0.48, 0.18, -0.12); engGrp.add(coolCap);
        const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 0.05), matAlum);
        radiator.position.set(0, -0.02, 0.56); engGrp.add(radiator);
        const fmic = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.06), matBrightChrome);
        fmic.position.set(0, -0.26, 0.64); engGrp.add(fmic);
        const strutBrace = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.024, 0.036), matRedAccent);
        strutBrace.position.set(0, 0.20, -0.06); engGrp.add(strutBrace);
        chassis.add(engGrp);

        // Unibody Frame Rails + Exhaust Line + Catalytic Converter + Resonator + Fuel Tank + Dual Mufflers
        for (const sx of [-1, 1]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 3.88), matSteel);
          rail.position.set(sx * 0.44, 0.23, 0.05); chassis.add(rail);
          const muff = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.42), matAlum);
          muff.position.set(sx * 0.48, 0.26, -2.04); chassis.add(muff);
        }
        const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 3.30, 10), matAlum);
        exPipe.rotation.x = Math.PI / 2; exPipe.position.set(0, 0.22, -0.32); chassis.add(exPipe);
        const catConv = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.36, 12), matSteel);
        catConv.rotation.x = Math.PI / 2; catConv.position.set(0, 0.22, 0.68); chassis.add(catConv);
        const res = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.42, 12), matAlum);
        res.rotation.x = Math.PI / 2; res.position.set(0, 0.22, -0.38); chassis.add(res);
        const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.52), matMatteBlk);
        fuelTank.position.set(0, 0.29, -0.96); chassis.add(fuelTank);
      }

      // ----------------------------------------------------------------------
      // 4. SLEEK ARCHED MALIBU GREENHOUSE (EXACT 1,463 mm HEIGHT + SOLID C-PILLAR!)
      // ----------------------------------------------------------------------
      const mRoofY = (z) => {
        const u = clamp01((0.34 - z) / 1.62);
        return 1.404 + 0.036 * Math.sin(u * Math.PI) - 0.012 * u;
      };
      const mRoofW = (z) => {
        const u = clamp01((0.34 - z) / 1.62);
        return 0.630 - 0.036 * Math.pow(u, 1.25);
      };

      {
        const nRX = 14;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.96 + (0.34 - 0.96) * v;
          const yW = 0.933 + (1.404 - 0.933) * Math.pow(v, 0.90);
          const hwW = 0.758 + (0.630 - 0.758) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.024 * (1 - tx * tx), zW + 0.068 * (1 - 0.22 * v) * (1 - tx * tx)]);

            const zTopR = -1.28 - 0.042 * (1 - tx * tx);
            const yTopR = mRoofY(-1.28) + 0.022 * (1 - tx * tx);
            const xTopR = tx * mRoofW(-1.28);
            const zBotR = -1.94 - 0.024 * (1 - tx * tx);
            const yBotR = 1.010;
            const xBotR = tx * 0.695;
            rR.push([xTopR + (xBotR - xTopR) * v, yTopR + (yBotR - yTopR) * v, zTopR + (zBotR - zTopR) * v]);
          }
          wsRings.push(rW);
          rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matSedanGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matSedanGlass, true, 1.0, false));

        const rZ = [0.34, 0.04, -0.30, -0.66, -0.98, -1.28];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1), hw = mRoofW(zB), yE = mRoofY(zB);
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

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.038, 0.14), matMatteBlk);
        cowl.position.set(0, 0.936, 0.96); chassis.add(cowl);

        const finBase = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.080, 4), matPaint);
        finBase.scale.set(0.55, 1.0, 1.85);
        finBase.rotation.x = -0.46;
        finBase.position.set(0, mRoofY(-1.14) + 0.044, -1.14);
        chassis.add(finBase);

        for (const sx of [-1, 1]) {
          // Rolled Black Inner Wheel-Arch Return Liners
          for (const [az, rA] of [[1.429, 0.354], [-1.309, 0.358]]) {
            const aR = [];
            for (let ai = 0; ai <= 16; ai++) {
              const ang = Math.PI * (1 - ai / 16);
              const pz = az + Math.cos(ang) * rA, py = 0.335 + Math.sin(ang) * rA;
              const xO = mHW(pz) + mArchBump(pz, py + 0.015) - 0.010;
              aR.push([[sx * xO, py, pz], [sx * (xO - 0.11), py - 0.012, pz]]);
            }
            chassis.add(this._buildSmoothLoft(aR, matMatteBlk, sx < 0, 1.0, false));
          }

          // Swept Body-Colored A-Pillar (inner liner offset inward -12mm -> ZERO Z-fight!)
          const aPilOut = [], aPilIn = [];
          for (let k = 0; k <= 5; k++) {
            const v = k / 5;
            const z = 0.96 + (0.34 - 0.96) * v;
            const y = 0.933 + (1.404 - 0.933) * Math.pow(v, 0.90);
            const hw = 0.758 + (0.630 - 0.758) * v;
            aPilOut.push([
              [sx * (hw - 0.036), y + 0.008, z + 0.012],
              [sx * (hw + 0.008), y + 0.004, z],
              [sx * (hw + 0.004), y - 0.010, z - 0.052]
            ]);
            aPilIn.push([
              [sx * (hw - 0.048), y - 0.004, z + 0.008],
              [sx * (hw - 0.008), y - 0.008, z - 0.004],
              [sx * (hw - 0.012), y - 0.020, z - 0.048]
            ]);
          }
          chassis.add(this._buildSmoothLoft(aPilOut, matPaint, sx > 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(aPilIn, matInteriorDk, sx < 0, 1.0, false));

          // Smooth Arched Roof Side Cantrail
          const cantR = [];
          for (const z of [0.34, 0.04, -0.30, -0.66, -0.98, -1.28]) {
            const hw = mRoofW(z), yE = mRoofY(z);
            cantR.push([
              [sx * (hw - 0.014), yE + 0.006, z],
              [sx * (hw + 0.014), yE - 0.004, z],
              [sx * (hw + 0.022), yE - 0.042, z]
            ]);
          }
          chassis.add(this._buildSmoothLoft(cantR, matPaint, sx > 0, 1.0, true));

          // Gloss-Black B-Pillar Appliqué (inner liner offset inward -12mm!)
          const bOut = [
            [[sx * 0.770, 0.960, -0.04], [sx * 0.770, 0.960, -0.16]],
            [[sx * mRoofW(-0.08), mRoofY(-0.08) - 0.004, -0.06], [sx * mRoofW(-0.18), mRoofY(-0.18) - 0.004, -0.18]]
          ];
          const bIn = bOut.map(r => r.map(p => [p[0] - sx * 0.014, p[1], p[2]]));
          chassis.add(this._buildSmoothLoft(bOut, matJetBlack, sx > 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(bIn, matInteriorDk, sx < 0, 1.0, false));

          // SOLID BODY-COLORED SWEEPING C-PILLAR SAIL (inner liner offset -14mm -> 100% PAINTED OUTSIDE!)
          const cOut = [], cIn = [];
          for (let ci = 0; ci <= 6; ci++) {
            const u = ci / 6;
            const yC = mRoofY(-1.28) + (1.010 - mRoofY(-1.28)) * u;
            const zF = -1.08 + (-1.58 - (-1.08)) * u;
            const zB = -1.28 + (-1.94 - (-1.28)) * u;
            const xO = mRoofW(-1.28) + (0.768 - mRoofW(-1.28)) * u;
            const xI = (mRoofW(-1.28) - 0.02) + (0.692 - (mRoofW(-1.28) - 0.02)) * u;
            cOut.push([
              [sx * xO, yC, zF],
              [sx * (xO + 0.008), yC, (zF + zB) * 0.5],
              [sx * (xO + 0.004), yC, zB],
              [sx * xI, yC, zB - 0.014]
            ]);
            cIn.push([
              [sx * (xO - 0.016), yC - 0.008, zF - 0.004],
              [sx * (xO - 0.012), yC - 0.008, (zF + zB) * 0.5],
              [sx * (xO - 0.014), yC - 0.008, zB + 0.004],
              [sx * (xI - 0.012), yC - 0.008, zB - 0.008]
            ]);
          }
          // Outward-facing painted C-pillar (guaranteed solid on both left & right flanks!)
          const matPaintDS = matPaint.clone();
          matPaintDS.side = THREE.DoubleSide;
          chassis.userData.extraShellMats.push(matPaintDS);
          const cMesh = this._buildSmoothLoft(cOut, matPaintDS, sx < 0, 1.0, true);
          chassis.add(cMesh);
          chassis.add(this._buildSmoothLoft(cIn, matInteriorDk, sx > 0, 1.0, false));

          // Side Greenhouse Glass
          const sideG = [
            [[sx * 0.758, 0.935,  0.88], [sx * mRoofW(0.30),  mRoofY(0.30)  - 0.012,  0.30]],
            [[sx * 0.770, 0.960, -0.10], [sx * mRoofW(-0.10), mRoofY(-0.10) - 0.012, -0.10]],
            [[sx * 0.768, 1.000, -1.56], [sx * mRoofW(-1.08), mRoofY(-1.08) - 0.012, -1.08]]
          ];
          chassis.add(this._buildSmoothLoft(sideG, matSedanGlass, sx < 0, 1.0, false));

          // Full-Perimeter Chrome DLO Belt Trim
          const beltChromeR = [];
          for (const [zb, yb, xb] of [
            [0.90, 0.936, 0.760],
            [0.35, 0.950, 0.768],
            [-0.10, 0.962, 0.774],
            [-0.85, 0.984, 0.774],
            [-1.56, 1.004, 0.768]
          ]) {
            beltChromeR.push([
              [sx * (xb + 0.004), yb - 0.008, zb],
              [sx * (xb + 0.006), yb + 0.008, zb]
            ]);
          }
          chassis.add(this._buildSmoothLoft(beltChromeR, matBrightChrome, sx > 0, 1.0, false));

          // Door-Mounted Body-Color Wing Mirror
          const mSail = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.092, 0.120), matJetBlack);
          mSail.position.set(sx * 0.768, 0.985, 0.72); chassis.add(mSail);
          const mStalk = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.028, 0.050), matJetBlack);
          mStalk.position.set(sx * 0.808, 0.985, 0.70); mStalk.rotation.z = sx * 0.16; chassis.add(mStalk);
          const mCap = new THREE.Mesh(new THREE.SphereGeometry(0.074, 12, 10), matPaint);
          mCap.scale.set(1.36, 0.72, 0.90); mCap.position.set(sx * 0.888, 1.005, 0.68); chassis.add(mCap);

          // Body-Colored Door Handles w/ Chrome Accent + Side Molding
          for (const hz of [0.12, -0.78]) {
            const xD = mSideX(hz, 0.80);
            const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.140), matPaint);
            hBody.position.set(sx * (xD + 0.012), 0.855, hz); chassis.add(hBody);
            const hChr = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.008, 0.130), matBrightChrome);
            hChr.position.set(sx * (xD + 0.014), 0.862, hz); chassis.add(hChr);
          }
          const sideMolding = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.020, 1.60), matPaint);
          sideMolding.position.set(sx * (mHW(0.0) + 0.004), 0.555, 0.02); chassis.add(sideMolding);
          const sideChromeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.006, 1.58), matBrightChrome);
          sideChromeStrip.position.set(sx * (mHW(0.0) + 0.006), 0.562, 0.02); chassis.add(sideChromeStrip);

          // Crisp Door Shutlines
          for (const sz of [0.90, -0.06, -0.90]) {
            const yb = mBotY(sz), yt = mBeltY(sz);
            const sR = [];
            for (let si = 0; si <= 6; si++) {
              const u = 0.06 + 0.88 * (si / 6);
              sR.push([
                [sx * (mSideX(sz, u) + 0.003), yb + (yt - yb) * u, sz - 0.003],
                [sx * (mSideX(sz, u) + 0.003), yb + (yt - yb) * u, sz + 0.003]
              ]);
            }
            chassis.add(this._buildSmoothLoft(sR, matShutline, sx < 0, 1.0, false));
          }

          const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.70, 1.74), matInteriorDk);
          dc.position.set(sx * 0.75, 0.58, 0.02); chassis.add(dc);
        }
      }

      // Solid Floor Pan, Firewall, Rear Bench
      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.70, 0.08), matInteriorDk);
      fw.position.set(0, 0.58, 0.94); chassis.add(fw);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.065, 4.10), matMatteBlk);
      floorSpine.position.set(0, 0.18, 0.02); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.065, 1.76), matMatteBlk);
      floorMid.position.set(0, 0.18, 0.06); chassis.add(floorMid);
      const row2Base = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 0.46), matSeatCloth);
      row2Base.position.set(0, 0.56, -0.78); chassis.add(row2Base);
      const row2Back = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.46, 0.12), matSeatCloth);
      row2Back.position.set(0, 0.84, -0.98); row2Back.rotation.x = -0.14; chassis.add(row2Back);

      // ----------------------------------------------------------------------
      // 5. 2013 CHEVROLET MALIBU REAR END:
      //    - 100% FLUSH CONTOUR-LOCKED TRUNK DECKLID (ZERO RECTANGULAR OVERHANG!)
      //    - DEEP RUBY-RED WRAP-AROUND CAMARO-STYLE DUAL-POD TAILLIGHTS
      //    - NON-CLIPPING CURVED "MALIBAY" TRUNK SCRIPT + FLUSH 3RD BRAKE LIGHT
      // ----------------------------------------------------------------------
      {
        const nRX = 18;
        // Interpolate cleanly from rear glass base (-1.94) to EXACT hull top rear contour mRearZ(tx, 1.0)!
        const deckRings = [];
        for (let di = 0; di <= 5; di++) {
          const v = di / 5;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zStart = -1.94 - 0.024 * (1 - tx * tx);
            const zEnd   = mRearZ(tx, 1.0) + 0.040; // EXACT match to hull top inner lip!
            const zCur   = zStart + (zEnd - zStart) * v;
            const hwStart = mTopInX(-1.94) + 0.046;
            const hwEnd   = (mRearCornerX - 0.044) * 0.98;
            const hw      = hwStart + (hwEnd - hwStart) * v;
            const yStart  = 1.010 + 0.010 * (1 - tx * tx);
            const yEnd    = (0.992 - 0.008 * (tx * tx)) + 0.006 * (1 - tx * tx);
            // Subtle integrated Malibu ducktail lip arch near rear edge!
            const lipArch = 0.012 * Math.sin(v * Math.PI) * (1 - 0.45 * tx * tx);
            ring.push([tx * hw, yStart + (yEnd - yStart) * v + lipArch, zCur]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Flush High-Mount 3rd Brake Light sitting directly on the trunk lip
        const p3rd = rearSurf(0, 0.982, 0.014);
        const thirdBrake = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 0.016), matRubyLens);
        thirdBrake.position.set(0, p3rd[1], p3rd[2]);
        chassis.add(thirdBrake);

        // Copyright-Safe Bowline Crimson Hex-Shield Rear Emblem
        const pRBow = rearSurf(0, 0.865, 0.020);
        const rearEmblem = buildBowlineEmblem(0.72);
        rearEmblem.rotation.y = Math.PI;
        rearEmblem.position.set(0, pRBow[1], pRBow[2]);
        chassis.add(rearEmblem);

        // CONFORMED NON-CLIPPING "MALIBAY" TRUNK BADGE (4-segment loft hugging rearSurf +16mm proud!)
        const badgeR = [];
        for (let bj = 0; bj <= 4; bj++) {
          // From right-to-left in +X so looking from behind (-Z toward +Z) reads L-to-R "MALIBAY"!
          const tx = -0.36 - (0.30 * bj) / 4; // viewer's right side (passenger side, just like real Malibu!)
          badgeR.push([
            rearSurf(tx, 0.742, 0.016),
            rearSurf(tx, 0.782, 0.016)
          ]);
        }
        const mBadge = this._buildSmoothLoft(badgeR, matMalibayBadge, true, 1.0, false);
        mBadge.renderOrder = 4;
        chassis.add(mBadge);

        // Recessed License Plate Pocket
        const pPlate = rearSurf(0, 0.515, 0.010);
        const pAlc = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.168, 0.016), matJetBlack);
        pAlc.position.set(0, pPlate[1], pPlate[2]);
        chassis.add(pAlc);

        // Matte-Black Lower Rear Valance
        const valRings = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -0.94 + (1.88 * j) / 14;
          valRings.push([
            rearSurf(tx, 0.225, -0.016),
            rearSurf(tx, 0.340, 0.008)
          ]);
        }
        chassis.add(this._buildSmoothLoft(valRings, matMatteBlk, true, 1.0, false));

        for (const sx of [-1, 1]) {
          // Lower Bumper Red Reflectors (conformed to bumper curve!)
          const refR = [];
          for (let ri = 0; ri <= 3; ri++) {
            const tx = sx * (0.58 + (ri / 3) * 0.24);
            refR.push([
              rearSurf(tx, 0.532, 0.013),
              rearSurf(tx, 0.560, 0.013)
            ]);
          }
          chassis.add(this._buildSmoothLoft(refR, matRedRefl, sx > 0, 1.0, false));

          // Dual Chrome Exhaust Tips
          const pEx = rearSurf(sx * 0.60, 0.272, 0.010);
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.050, 0.16, 14), matBrightChrome);
          tip.rotation.x = Math.PI * 0.5;
          tip.position.set(pEx[0], pEx[1], pEx[2] + 0.03);
          chassis.add(tip);
          const tipIn = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.165, 12), matJetBlack);
          tipIn.rotation.x = Math.PI * 0.5;
          tipIn.position.set(pEx[0], pEx[1], pEx[2] + 0.026);
          chassis.add(tipIn);

          // REAL 2013 MALIBU WRAP-AROUND DEEP RUBY-RED CAMARO-STYLE TAILLIGHTS!
          // 1) Outer Quarter-Panel Lamp: corner-locked wrap (ZERO hull bleed-through!)
          const xRC = mSideX(-2.28, 0.82) + 0.020;
          const xR1 = mSideX(-2.20, 0.82) + 0.018;
          const xR2 = mSideX(-2.06, 0.82) + 0.015;
          const outLampR = [
            [rearSurf(sx * 0.68, 0.812, 0.018), rearSurf(sx * 0.68, 0.946, 0.018)],
            [rearSurf(sx * 0.84, 0.812, 0.020), rearSurf(sx * 0.84, 0.952, 0.020)],
            [rearSurf(sx * 0.98, 0.822, 0.022), rearSurf(sx * 0.98, 0.958, 0.022)],
            [[sx * xRC, 0.832, -2.28], [sx * xRC, 0.962, -2.28]],
            [[sx * xR1, 0.848, -2.20], [sx * xR1, 0.965, -2.20]],
            [[sx * xR2, 0.885, -2.06], [sx * xR2, 0.968, -2.06]]
          ];
          chassis.add(this._buildSmoothLoft(outLampR, matRubyLens, sx > 0, 1.0, false));

          // Subtle recessed clear-chrome lower strip inside outer lamp
          const outClearR = [
            [rearSurf(sx * 0.72, 0.830, 0.016), rearSurf(sx * 0.72, 0.862, 0.016)],
            [rearSurf(sx * 0.88, 0.830, 0.017), rearSurf(sx * 0.88, 0.862, 0.017)]
          ];
          chassis.add(this._buildSmoothLoft(outClearR, matClearChrome, sx > 0, 1.0, false));

          // 2) Inner Trunk-Lid Lamp: clean sculpted ruby-red pod + bottom white reverse strip!
          const inLampR = [
            [rearSurf(sx * 0.42, 0.820, 0.013), rearSurf(sx * 0.42, 0.940, 0.013)],
            [rearSurf(sx * 0.54, 0.818, 0.014), rearSurf(sx * 0.54, 0.944, 0.014)],
            [rearSurf(sx * 0.64, 0.816, 0.014), rearSurf(sx * 0.64, 0.946, 0.014)]
          ];
          chassis.add(this._buildSmoothLoft(inLampR, matRubyLens, sx > 0, 1.0, false));

          const inRevR = [
            [rearSurf(sx * 0.45, 0.832, 0.016), rearSurf(sx * 0.45, 0.866, 0.016)],
            [rearSurf(sx * 0.61, 0.830, 0.017), rearSurf(sx * 0.61, 0.864, 0.017)]
          ];
          chassis.add(this._buildSmoothLoft(inRevR, matReverse, sx > 0, 1.0, false));

          // Crisp dark trunk-split divider between outer and inner pods
          const splitR = [
            [rearSurf(sx * 0.65, 0.812, 0.015), rearSurf(sx * 0.65, 0.948, 0.015)],
            [rearSurf(sx * 0.67, 0.812, 0.015), rearSurf(sx * 0.67, 0.948, 0.015)]
          ];
          chassis.add(this._buildSmoothLoft(splitR, matJetBlack, sx > 0, 1.0, false));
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
    KK.CockpitBuilder.registerConfig("bowline_malibay", {
      arch: "sedan", style: "modern_lux", rhd: false,
      beltY: 0.93, roofY: 1.44, seatZ: -0.02, yFloor: 0.36, cabW: 1.48,
      windZ: 0.82, windY: 1.16, windTilt: -0.78, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
