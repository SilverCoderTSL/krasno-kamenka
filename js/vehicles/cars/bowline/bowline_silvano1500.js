// ============================================================================
// js/vehicles/cars/bowline/bowline_silvano1500.js
// 2015 Bowline Silvano 1500 LTZ 4x4 Crew Cab (K2XX Silverado 1500 1:1 Remodel!)
// Length: 5,842 mm | Width: 2,032 mm | Height: 1,880 mm | Wheelbase: 3,645 mm
// ============================================================================
(function() {
  KK.VehicleBuilder.registerCar("bowline_silvano1500", function(ctx) {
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
      // 2015 BOWLINE SILVANO 1500 LTZ 4x4 CREW CAB (1:1 K2XX SILVERADO 1500)
      // Length: 5,842 mm (z = -2.921 .. +2.921)
      // Width:  2,032 mm (hw_max = 1.016 m)
      // Height: 1,880 mm (standing roof crown = 1.880 m)
      // Wheelbase: 3,645 mm (Front axle +1.920 m, Rear axle -1.725 m)
      // ======================================================================
      plateText = "SILV-53";
      roundHL = false;
      hlY = 1.00;
      hlZ = 2.86;
      hlSpread = 0.78;

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.28;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;

      const matPaintDS      = matPaint.clone();
      matPaintDS.side       = THREE.DoubleSide;
      const matJetBlack     = new THREE.MeshStandardMaterial({ color: 0x0e1117, roughness: 0.22, metalness: 0.36 });
      const matMatteBlk     = new THREE.MeshStandardMaterial({ color: 0x161a21, roughness: 0.88, metalness: 0.08 });
      const matWheelLiner   = new THREE.MeshStandardMaterial({ color: 0x0c0e13, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide });
      const matBedliner     = new THREE.MeshStandardMaterial({ color: 0x12151b, roughness: 0.94, metalness: 0.05, side: THREE.DoubleSide });
      const matBedRib       = new THREE.MeshStandardMaterial({ color: 0x1b2029, roughness: 0.90, metalness: 0.08 });
      const matHoneycomb    = this._getHoneycombTex
        ? new THREE.MeshStandardMaterial({ color: 0x262c34, map: this._getHoneycombTex(), roughness: 0.76, metalness: 0.24 })
        : new THREE.MeshStandardMaterial({ color: 0x11141b, roughness: 0.65, metalness: 0.25 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xf2f7fc, emissive: 0x3a4452, emissiveIntensity: 0.34,
        roughness: 0.12, metalness: 0.74
      });
      const matClearChrome  = new THREE.MeshStandardMaterial({
        color: 0xd4e0ec, emissive: 0x202834, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.56
      });
      const matDarkChrome   = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.18, metalness: 0.66 });
      const matRedBadge     = new THREE.MeshStandardMaterial({
        color: 0xd91822, emissive: 0x4a060a, emissiveIntensity: 0.28,
        roughness: 0.20, metalness: 0.48
      });
      const matRubyLens     = new THREE.MeshStandardMaterial({
        color: 0xb00e18, emissive: 0x62060c, emissiveIntensity: 0.62,
        roughness: 0.10, metalness: 0.42
      });
      const matAmberLens    = new THREE.MeshStandardMaterial({
        color: 0xff8c08, emissive: 0xc85a00, emissiveIntensity: 0.75,
        roughness: 0.14, metalness: 0.28
      });
      const matFogLens      = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.32 });
      const matInteriorDk   = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matAlum         = new THREE.MeshStandardMaterial({ color: 0xbac4cf, roughness: 0.30, metalness: 0.82 });
      const matSteel        = new THREE.MeshStandardMaterial({ color: 0x3b4350, roughness: 0.50, metalness: 0.76 });
      const matRedV8        = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.28, metalness: 0.35 });
      const matHeadGlass    = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.05, metalness: 0.32,
        transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide
      });
      const matTruckGlass   = new THREE.MeshStandardMaterial({
        color: 0x245676, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.05, metalness: 0.64,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });
      const matPrivacyGlass = new THREE.MeshStandardMaterial({
        color: 0x122230, emissive: 0x030a10, emissiveIntensity: 0.16,
        roughness: 0.05, metalness: 0.68,
        transparent: true, opacity: 0.64, depthWrite: false, side: THREE.DoubleSide
      });

      // Procedural "SILVANO" door/tailgate badge & "4x4" bedside decal
      const mkTextMat = (txt, color, font, wCv = 256, hCv = 48) => {
        const cv = document.createElement("canvas");
        cv.width = wCv; cv.height = hCv;
        const c = cv.getContext("2d");
        c.clearRect(0, 0, wCv, hCv);
        c.fillStyle = color; c.font = font; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(txt, wCv * 0.5, hCv * 0.52);
        return new THREE.MeshStandardMaterial({
          map: new THREE.CanvasTexture(cv), transparent: true, alphaTest: 0.12,
          roughness: 0.22, metalness: 0.58, depthWrite: false,
          polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
        });
      };
      const matSilvanoBadge = mkTextMat("SILVANO", "#dce6f2", "900 28px sans-serif");
      const mat4x4Decal     = mkTextMat("4x4", "#e02424", "italic 900 34px sans-serif", 160, 56);

      // Helper: Copyright-safe Bowline Crimson Red Hex-Shield Emblem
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

        // Chrome diagonal slash bar across the red shield
        const slash = new THREE.Mesh(new THREE.BoxGeometry(0.024 * scale, 0.072 * scale, 0.020 * scale), matBrightChrome);
        slash.rotation.z = -0.34;
        slash.position.z = 0.003 * scale;
        grp.add(slash);
        return grp;
      };

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matPaintDS, matJetBlack, matMatteBlk, matWheelLiner, matHoneycomb, matBrightChrome,
        matClearChrome, matDarkChrome, matRedBadge, matInteriorDk
      ];

      // ----------------------------------------------------------------------
      // EXACT 1:1 2015 SILVERADO 1500 PARAMETRIC CURVES
      // Squared-off K2XX wheel arches + bold boxy fenders + high upright cab!
      // ----------------------------------------------------------------------
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const tHW = (z) => {
        let hw = 0.996;
        // Subtle squared fender swell over front (+1.92) & rear (-1.725) axles -> 2,032 mm max!
        hw += 0.020 * Math.exp(-Math.pow((z - 1.920) / 0.44, 2));
        hw += 0.020 * Math.exp(-Math.pow((z + 1.725) / 0.44, 2));
        if (z > 2.48) hw -= 0.082 * Math.pow(clamp01((z - 2.48) / 0.36), 1.9);
        if (z < -2.52) hw -= 0.048 * Math.pow(clamp01((-2.52 - z) / 0.36), 1.9);
        return hw;
      };

      const tBeltY = (z) => {
        if (z >= 1.24) {
          const u = clamp01((z - 1.24) / (2.84 - 1.24));
          // Proud, flat, muscular Silverado hood!
          return 1.245 - 0.065 * Math.pow(u, 1.35);
        }
        return 1.245; // Crisp horizontal truck beltline from hood all the way to tailgate!
      };

      // SIGNATURE K2XX SQUARED-OFF WHEEL ARCHES (superellipse p=4.5 -> flat-topped square opening!)
      const tBotY = (z) => {
        let y = 0.320;
        if (z > 2.52) y += 0.025 * sstep(2.52, 2.84, z);
        else if (z < -2.48) y += 0.085 * sstep(-2.48, -2.88, z);
        for (const az of [1.920, -1.725]) {
          const d = Math.abs(z - az);
          const halfSpan = 0.505;
          if (d < halfSpan) {
            const norm = d / halfSpan;
            const sqArch = Math.pow(Math.max(0, 1 - Math.pow(norm, 4.5)), 1 / 4.5);
            y = Math.max(y, 0.395 + 0.485 * sqArch);
          }
        }
        return y;
      };

      const tTopInX = (z) => (z > 1.24 ? (0.86 - 0.05 * clamp01((z - 1.24) / 1.60)) : 0.875);

      const tFrontCornerX = tHW(2.84);
      const tFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const nose = 0.036 * Math.sin(u * Math.PI * 0.7);
        const tipZ = 2.915 + nose * cFade;
        return tipZ - (tipZ - 2.840) * (tx * tx);
      };

      const tRearCornerX = tHW(-2.88);
      const tRearZ = (tx, u) => {
        // Flat, bold vertical Silverado tailgate!
        return -2.915 + 0.035 * (tx * tx);
      };

      const tSideX = (z, u) => {
        const hw = tHW(z);
        const inArch = (Math.abs(z - 1.920) < 0.505) || (Math.abs(z + 1.725) < 0.505);
        const tuckBot = inArch ? 0.010 : 0.028;
        const bulge   = 0.014;
        return hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.020 * Math.pow(u, 3.0);
      };

      const zStations = [
        -2.88, -2.68, -2.48, -2.26,
        -2.23, -2.18, -2.08, -1.94, -1.725, -1.51, -1.37, -1.27, -1.22,
        -1.14, -0.82, -0.50, -0.10, 0.35, 0.80, 1.24, 1.38,
        1.415, 1.46, 1.56, 1.70, 1.920, 2.14, 2.28, 2.38, 2.425,
        2.54, 2.68, 2.84
      ];

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT K2XX SILVERADO LOWER BODY HULL
      // ----------------------------------------------------------------------
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];

        const pushFrontCol = (tx) => {
          const yB = 0.345, yT = 1.180 - 0.006 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * tSideX(2.84, u), yB + (yT - yB) * u, tFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (tFrontCornerX - 0.020), z0 = tFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yT + 0.008 * Math.sin(u * Math.PI), z0 - 0.042 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushRearCol = (tx) => {
          const yB = 0.405, yT = 1.245;
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * tSideX(-2.88, u), yB + (yT - yB) * u, tRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (tRearCornerX - 0.020), z0 = tRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yT, z0 + 0.036 * u]);
            }
          }
          hullRings.push(ring);
        };

        const pushSideCol = (sx, z) => {
          const hw = tHW(z), yb = tBotY(z), yt = tBeltY(z), inX = tTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * tSideX(z, u), yb + spanY * u, z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.020;
              ring.push([sx * (edgeX + (inX - edgeX) * u), yt + 0.010 * Math.sin(u * Math.PI), z]);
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

      // ----------------------------------------------------------------------
      // 1B. SEALED SQUARED-OFF WHEEL WELL TUBS (NO SEE-THROUGH GAPS!)
      // ----------------------------------------------------------------------
      {
        for (const az of [1.920, -1.725]) {
          for (const sx of [-1, 1]) {
            const tub = new THREE.Group();
            // Inner vertical backing plate (blocks sightline across chassis)
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.58, 1.06), matWheelLiner);
            backWall.position.set(sx * 0.56, 0.64, az);
            tub.add(backWall);

            // Top flat-squared arch roof (sits right behind the body arch lip)
            const topRoof = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.92), matWheelLiner);
            topRoof.position.set(sx * 0.77, 0.91, az);
            tub.add(topRoof);

            // Front & Rear angled mud-walls sealing the arch ends
            for (const sz of [-1, 1]) {
              const endWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.54, 0.04), matWheelLiner);
              endWall.position.set(sx * 0.77, 0.64, az + sz * 0.49);
              endWall.rotation.x = sz * -0.14;
              tub.add(endWall);
            }
            chassis.add(tub);
          }
        }
      }

      const frontSurf = (tx, y, zPad = 0.016) => {
        const yB = 0.345, yT = 1.180 - 0.006 * (tx * tx);
        const u = clamp01((y - yB) / Math.max(0.05, yT - yB));
        return [tx * tSideX(2.84, u), y, tFrontZ(tx, u) + zPad];
      };

      // ----------------------------------------------------------------------
      // 2. 2015 SILVERADO LTZ FRONT FASCIA:
      //    - Heavy Chrome Wrap-Around Bumper w/ Recessed Fog Lamps & Tucked Air Dam
      //    - Massive Twin-Port Chrome Honeycomb Grille + Crimson Bowline Shield
      //    - Clean Wrap-Around Stacked Dual-Tier Headlights w/ Side-Wrap Blinkers!
      // ----------------------------------------------------------------------
      {
        // Heavy Chrome Wrap-Around Front Bumper (y = 0.42 .. 0.70, clears hull cleanly)
        const fbRings = [];
        const fbPts = [
          [-1.02, 2.46], [-1.01, 2.72], [-0.95, 2.90], [-0.76, 2.97],
          [ 0.00, 2.995], [ 0.76, 2.97], [ 0.95, 2.90], [ 1.01, 2.72], [ 1.02, 2.46]
        ];
        for (let fi = 0; fi < fbPts.length; fi++) {
          const [bx, bz] = fbPts[fi];
          const isSide = Math.abs(bx) > 0.96;
          fbRings.push([
            [bx * 0.995, 0.42, bz - (isSide ? 0 : 0.022)],
            [bx,         0.51, bz],
            [bx,         0.67, bz - (isSide ? 0 : 0.008)],
            [bx * 0.99,  0.70, bz - (isSide ? 0 : 0.035)]
          ]);
        }
        chassis.add(this._buildSmoothLoft(fbRings, matBrightChrome, false, 1.0, true));

        // Tucked Matte-Black Lower Front Air Dam Valance under Chrome Bumper
        const dam = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.095, 0.12), matMatteBlk);
        dam.position.set(0, 0.385, 2.87); chassis.add(dam);

        // Bumper Center Cooling Cutout + Flanking Rectangular Fog Lamps
        const bSlot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.03), matJetBlack);
        bSlot.position.set(0, 0.555, 2.988); chassis.add(bSlot);
        for (const sx of [-1, 1]) {
          const fogBox = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.095, 0.03), matJetBlack);
          fogBox.position.set(sx * 0.74, 0.56, 2.962); fogBox.rotation.y = sx * 0.18; chassis.add(fogBox);
          const fogL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.070, 0.034), matFogLens);
          fogL.position.set(sx * 0.74, 0.56, 2.966); fogL.rotation.y = sx * 0.18; chassis.add(fogL);
        }

        // Massive Twin-Port Chrome Honeycomb Grille (tx = -0.60 .. +0.60, y = 0.76 .. 1.15)
        const nG = 12;
        const uGrR = [], loGrR = [];
        for (let j = 0; j <= nG; j++) {
          const tx = -0.60 + (1.20 * j) / nG;
          uGrR.push([frontSurf(tx, 0.985, 0.018), frontSurf(tx, 1.135, 0.018)]);
          loGrR.push([frontSurf(tx, 0.785, 0.018), frontSurf(tx, 0.935, 0.018)]);
        }
        chassis.add(this._buildSmoothLoft(uGrR, matHoneycomb, false, 1.5, false));
        chassis.add(this._buildSmoothLoft(loGrR, matHoneycomb, false, 1.5, false));

        // Thick Chrome Horizontal Grille Frame & Center Split Bar
        for (const [gy, gh] of [[1.148, 0.034], [0.960, 0.056], [0.772, 0.034]]) {
          const bR = [];
          for (let j = 0; j <= nG; j++) {
            const tx = -0.62 + (1.24 * j) / nG;
            bR.push([frontSurf(tx, gy - gh * 0.5, 0.024), frontSurf(tx, gy + gh * 0.5, 0.024)]);
          }
          chassis.add(this._buildSmoothLoft(bR, matBrightChrome, false, 1.0, false));
        }
        for (const sx of [-1, 1]) {
          const chSide = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.41, 0.036), matBrightChrome);
          const pS = frontSurf(sx * 0.61, 0.96, 0.024);
          chSide.position.set(pS[0], pS[1], pS[2]); chassis.add(chSide);
        }

        // Copyright-Safe Bowline Crimson Red Hex-Shield Emblem
        const pBow = frontSurf(0, 0.960, 0.036);
        const frontEmblem = buildBowlineEmblem(1.05);
        frontEmblem.position.set(0, pBow[1], pBow[2]);
        chassis.add(frontEmblem);

        // SIGNATURE STACKED DUAL-TIER RECTANGULAR HEADLIGHTS (ZERO CLIPPING + SIDE BLINKERS!)
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          // 4-station wrap-around profile: inner grille -> outer front -> curved corner -> side fender
          const hlPt = (y, pad) => [
            frontSurf(sx * 0.635, y, 0.026 + pad),
            frontSurf(sx * 0.955, y, 0.028 + pad),
            [sx * (tSideX(2.81, 0.78) + 0.022 + pad), y, 2.815 + pad * 0.6],
            [sx * (tSideX(2.71, 0.78) + 0.018 + pad), y, 2.71]
          ];

          const hlBot = hlPt(0.778, 0), hlTop = hlPt(1.148, 0);
          const hlR = hlBot.map((p, i) => [p, hlTop[i]]);
          chassis.add(this._buildSmoothLoft(hlR, matDarkChrome, sx < 0, 1.0, false));

          // Clear Outer Polycarbonate Lens Cover
          const glBot = hlPt(0.778, 0.010), glTop = hlPt(1.148, 0.010);
          const hlGlass = glBot.map((p, i) => [p, glTop[i]]);
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          // Chrome Top, Center Divider, and Bottom Trim Strips wrapping cleanly around the corner
          for (const [cy, ch] of [[1.144, 0.018], [0.962, 0.028], [0.782, 0.018]]) {
            const dB = hlPt(cy - ch * 0.5, 0.012), dT = hlPt(cy + ch * 0.5, 0.012);
            const divR = dB.map((p, i) => [p, dT[i]]);
            chassis.add(this._buildSmoothLoft(divR, matBrightChrome, sx < 0, 1.0, false));
          }

          // Upper Projector + Lower High-Beam Reflector (cleanly proud of dark chrome backing)
          for (const [py, rad] of [[1.052, 0.052], [0.868, 0.048]]) {
            const pL = frontSurf(sx * 0.79, py, 0.032);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.008, 0.008, 8, 16), matBrightChrome);
            ring.position.set(pL[0], pL[1], pL[2]); ring.rotation.y = sx * 0.14; chassis.add(ring);
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(rad, 12, 8), sideLensMat);
            bulb.scale.set(1, 0.94, 0.42); bulb.position.set(pL[0], pL[1], pL[2] + 0.004); chassis.add(bulb);

            // Side-Wrap Outboard Amber Blinkers (positioned on the side corner wrap!)
            const ambSide = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.115, 0.105), matAmberLens);
            ambSide.position.set(sx * (tSideX(2.77, 0.78) + 0.020), py, 2.77);
            ambSide.rotation.y = sx * -0.14;
            chassis.add(ambSide);
          }
        }
      }

      // ----------------------------------------------------------------------
      // 3. OPENING SCULPTED SILVERADO POWER-DOME HOOD ON `hoodPivot`
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 1.245, 1.24);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.30, 0.64, 0.98, 1.32, 1.60];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi], uZ = lzB / 1.60;
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (tFrontZ(tx, 1.0) - 0.040 - 1.24) : (lzB - 0.055 * (tx * tx) * sstep(0.5, 1.0, uZ));
            const wz = 1.24 + lz;
            const hw = isF ? ((tFrontCornerX - 0.020) * 0.97) : (tTopInX(Math.min(2.84, wz)) + 0.046);
            const px = tx * hw;
            const dome = 0.028 * Math.sin(uZ * Math.PI * 0.92) * sstep(0.56, 0.34, Math.abs(tx));
            const yT = isF
              ? (1.180 - 0.006 * (tx * tx) - 1.245 + 0.004)
              : (tBeltY(Math.min(2.84, wz)) - 1.245 + 0.018 * (1 - tx * tx) + dome);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.024, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 3B. 5.3L ECOTEC3 V8 ENGINE BAY + FULL 4x4 LADDER FRAME CHASSIS (X-RAY!)
      // ----------------------------------------------------------------------
      {
        const engGrp = new THREE.Group();
        engGrp.position.set(0, 0.82, 1.92);
        const v8Blk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.68), matAlum);
        engGrp.add(v8Blk);
        for (const sx of [-1, 1]) {
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.64), matRedV8);
          head.position.set(sx * 0.26, 0.18, 0); head.rotation.z = sx * -0.45; engGrp.add(head);
        }
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.58), matMatteBlk);
        intake.position.set(0, 0.26, 0); engGrp.add(intake);
        const rad = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.48, 0.06), matAlum);
        rad.position.set(0, -0.02, 0.72); engGrp.add(rad);
        chassis.add(engGrp);

        // Heavy-Duty Boxed Ladder Frame Rails + 4x4 Transfer Case + Solid Rear Axle + Spare Tire!
        for (const sx of [-1, 1]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 5.20), matSteel);
          rail.position.set(sx * 0.48, 0.42, 0.0); chassis.add(rail);
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.15), matSteel);
          leaf.position.set(sx * 0.56, 0.42, -1.725); chassis.add(leaf);
        }
        const transCase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.46), matAlum);
        transCase.position.set(0, 0.44, 0.52); chassis.add(transCase);
        const rearShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 2.25, 10), matSteel);
        rearShaft.rotation.x = Math.PI / 2; rearShaft.position.set(0, 0.42, -0.60); chassis.add(rearShaft);
        const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.62, 12), matSteel);
        rearAxle.rotation.z = Math.PI / 2; rearAxle.position.set(0, 0.40, -1.725); chassis.add(rearAxle);
        const rearDiff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), matSteel);
        rearDiff.position.set(0, 0.40, -1.725); chassis.add(rearDiff);
        const underSpare = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.26, 18), matMatteBlk);
        underSpare.position.set(0, 0.38, -2.35); chassis.add(underSpare);
      }

      // ----------------------------------------------------------------------
      // 4. UPRIGHT 4-DOOR CREW CAB GREENHOUSE + DETAILED CORRUGATED PICKUP BED!
      //    Cab: z = +1.28 .. -0.96 | Open Bed: z = -1.00 .. -2.90
      // ----------------------------------------------------------------------
      const tRoofY = (z) => 1.855 + 0.020 * Math.sin(clamp01((0.72 - z) / 1.68) * Math.PI);
      const tRoofW = (z) => 0.775 - 0.015 * clamp01((0.72 - z) / 1.68);

      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 1.28 + (0.72 - 1.28) * v;
          const yW = 1.242 + (1.855 - 1.242) * Math.pow(v, 0.94);
          const hwW = 0.885 + (0.775 - 0.885) * v;
          const rW = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.020 * (1 - tx * tx), zW + 0.052 * (1 - 0.15 * v) * (1 - tx * tx)]);
          }
          wsRings.push(rW);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matTruckGlass, true, 1.0, false));

        const rZ = [0.72, 0.32, -0.10, -0.52, -0.96];
        for (let ri = 0; ri < rZ.length; ri++) {
          const zB = rZ[ri], uR = ri / (rZ.length - 1), hw = tRoofW(zB), yE = tRoofY(zB);
          const fB = 0.044 * Math.pow(1 - uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX, d = 0.022 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zB + fB * (1 - tx * tx)]);
            rH.push([tx * (hw - 0.018), yE + d - 0.024, zB + fB * (1 - tx * tx)]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        // Upright Rear Cab Window + Cab-Mounted High 3rd Brake / Cargo Lamp!
        const rearCabGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.54), matPrivacyGlass);
        rearCabGlass.rotation.y = Math.PI;
        rearCabGlass.position.set(0, 1.54, -0.975);
        chassis.add(rearCabGlass);

        const cargoLamp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.052, 0.036), matRubyLens);
        cargoLamp.position.set(0, 1.848, -0.985);
        chassis.add(cargoLamp);

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.042, 0.14), matMatteBlk);
        cowl.position.set(0, 1.246, 1.28); chassis.add(cowl);

        // DETAILED CORRUGATED STEEL PICKUP BED (z = -1.00 .. -2.86)
        const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.06, 1.86), matBedliner);
        bedFloor.position.set(0, 0.72, -1.93); chassis.add(bedFloor);

        // Longitudinal Corrugated Bed Floor Ribs
        for (let rx = -0.72; rx <= 0.721; rx += 0.144) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.022, 1.78), matBedRib);
          rib.position.set(rx, 0.758, -1.93);
          chassis.add(rib);
        }

        const bedBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, 0.06), matBedliner);
        bedBulkhead.position.set(0, 0.99, -1.01); chassis.add(bedBulkhead);
        const tailgateIn = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, 0.05), matBedliner);
        tailgateIn.position.set(0, 0.99, -2.84); chassis.add(tailgateIn);

        // Matte-Black Tailgate Top Protector Cap
        const tgCap = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.034, 0.11), matMatteBlk);
        tgCap.position.set(0, 1.258, -2.875); chassis.add(tgCap);

        for (const sx of [-1, 1]) {
          // Inner Bed Side Wall + Black Plastic Bed Rail Cap + Squared Inner Wheelhouse Hump!
          const bedSideIn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 1.84), matBedliner);
          bedSideIn.position.set(sx * 0.84, 0.99, -1.93); chassis.add(bedSideIn);
          const railCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 1.90), matMatteBlk);
          railCap.position.set(sx * 0.90, 1.258, -1.93); chassis.add(railCap);

          // Inner Bed Rear Wheelhouse Tub Hump
          const bedWheelHump = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.88), matBedRib);
          bedWheelHump.position.set(sx * 0.73, 0.86, -1.725);
          chassis.add(bedWheelHump);

          // Corner Tie-Down Hooks (Front & Rear of Bed)
          for (const tz of [-1.14, -2.72]) {
            const hook = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 10), matSteel);
            hook.rotation.y = Math.PI / 2;
            hook.position.set(sx * 0.805, 0.84, tz);
            chassis.add(hook);
          }

          // A-Pillar, Cantrail, Gloss-Black B-Pillar & Upright C-Pillar!
          const aPil = [];
          for (let k = 0; k <= 5; k++) {
            const v = k / 5;
            const z = 1.28 + (0.72 - 1.28) * v, y = 1.242 + (1.855 - 1.242) * Math.pow(v, 0.94), hw = 0.885 + (0.775 - 0.885) * v;
            aPil.push([
              [sx * (hw - 0.042), y + 0.008, z + 0.012],
              [sx * (hw + 0.008), y + 0.004, z],
              [sx * (hw + 0.004), y - 0.012, z - 0.056]
            ]);
          }
          chassis.add(this._buildSmoothLoft(aPil, matPaintDS, sx > 0, 1.0, true));

          const cantR = [];
          for (const z of [0.72, 0.32, -0.10, -0.52, -0.96]) {
            const hw = tRoofW(z), yE = tRoofY(z);
            cantR.push([[sx * (hw - 0.016), yE + 0.006, z], [sx * (hw + 0.014), yE - 0.004, z], [sx * (hw + 0.022), yE - 0.046, z]]);
          }
          chassis.add(this._buildSmoothLoft(cantR, matPaintDS, sx > 0, 1.0, true));

          const bPil = [
            [[sx * 0.892, 1.248, 0.14], [sx * 0.892, 1.248, 0.00]],
            [[sx * 0.774, 1.852, 0.12], [sx * 0.774, 1.852, -0.02]]
          ];
          chassis.add(this._buildSmoothLoft(bPil, matJetBlack, sx > 0, 1.0, false));

          const cPil = [
            [[sx * 0.888, 1.248, -0.78], [sx * 0.888, 1.248, -0.98], [sx * 0.74, 1.248, -0.98]],
            [[sx * 0.768, 1.852, -0.80], [sx * 0.768, 1.852, -0.98], [sx * 0.72, 1.852, -0.98]]
          ];
          chassis.add(this._buildSmoothLoft(cPil, matPaintDS, sx < 0, 1.0, true));

          // Crew Cab Side Glass
          const sGlassF = [
            [[sx * 0.885, 1.245, 1.22], [sx * 0.775, 1.842, 0.68]],
            [[sx * 0.892, 1.248, 0.07], [sx * 0.774, 1.848, 0.05]]
          ];
          const sGlassR = [
            [[sx * 0.892, 1.248, 0.05],  [sx * 0.774, 1.848, 0.03]],
            [[sx * 0.888, 1.248, -0.80], [sx * 0.768, 1.848, -0.80]]
          ];
          chassis.add(this._buildSmoothLoft(sGlassF, matTruckGlass, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(sGlassR, matPrivacyGlass, sx < 0, 1.0, false));

          // Chrome Tubular Side Running Board (Cab-Length!)
          const stepTube = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.02, 12), matBrightChrome);
          stepTube.rotation.x = Math.PI / 2;
          stepTube.position.set(sx * 1.035, 0.34, 0.14);
          stepTube.castShadow = true;
          chassis.add(stepTube);

          // Chrome-Capped Big Truck Mirrors
          const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.048, 0.078), matJetBlack);
          mArm.position.set(sx * 0.94, 1.28, 0.96); chassis.add(mArm);
          const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.095), matBrightChrome);
          mHead.position.set(sx * 1.06, 1.32, 0.94); chassis.add(mHead);

          // Chrome Door Handles + Chrome Lower Door Trim + "SILVANO" & "4x4" Side Badges!
          for (const hz of [0.22, -0.62]) {
            const hChr = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.032, 0.155), matBrightChrome);
            hChr.position.set(sx * (tSideX(hz, 0.82) + 0.014), 1.08, hz); chassis.add(hChr);
          }
          const doorChrome = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 2.10), matBrightChrome);
          doorChrome.position.set(sx * (tHW(0.1) + 0.004), 0.56, 0.14); chassis.add(doorChrome);

          const sDoorBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.06), matSilvanoBadge);
          sDoorBadge.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          sDoorBadge.position.set(sx * (tHW(0.85) + 0.010), 0.82, 0.85);
          chassis.add(sDoorBadge);

          const b4x4 = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.085), mat4x4Decal);
          b4x4.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          b4x4.position.set(sx * (tHW(-2.32) + 0.010), 1.12, -2.32);
          chassis.add(b4x4);
        }
      }

      // ----------------------------------------------------------------------
      // 5. 2015 SILVERADO REAR END:
      //    - Heavy Chrome Step Bumper w/ Iconic Black CornerStep Foot Cutouts!
      //    - Sculpted Multi-Tier Stacked Taillights w/ Clear Reverse Band & Side Reflectors
      //    - Tailgate Handle, Crimson Bowline Shield, "SILVANO" Badge & Tow Hitch
      // ----------------------------------------------------------------------
      {
        const rb = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 0.18), matBrightChrome);
        rb.position.set(0, 0.48, -2.92); rb.castShadow = true; chassis.add(rb);
        const rbPad = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.026, 0.14), matMatteBlk);
        rbPad.position.set(0, 0.595, -2.91); chassis.add(rbPad);

        // Iconic Recessed Black CornerStep Pockets on Both Ends of Rear Bumper!
        for (const sx of [-1, 1]) {
          const stepCut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.16), matJetBlack);
          stepCut.position.set(sx * 0.82, 0.49, -2.935); chassis.add(stepCut);
        }

        // License Plate Recess + Class-IV Tow Hitch Receiver
        const pAlc = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.17, 0.024), matJetBlack);
        pAlc.position.set(0, 0.48, -3.006); chassis.add(pAlc);
        const hitch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.18), matSteel);
        hitch.position.set(0, 0.34, -2.94); chassis.add(hitch);

        // Tailgate Handle + Copyright-Safe Crimson Bowline Shield + "SILVANO" Badge
        const tgHandle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.028), matJetBlack);
        tgHandle.position.set(0, 1.14, -2.922); chassis.add(tgHandle);

        const rearEmblem = buildBowlineEmblem(0.94);
        rearEmblem.rotation.y = Math.PI;
        rearEmblem.position.set(0, 0.94, -2.926);
        chassis.add(rearEmblem);

        const tgBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.056), matSilvanoBadge);
        tgBadge.rotation.y = Math.PI;
        tgBadge.position.set(0.56, 0.72, -2.926);
        chassis.add(tgBadge);

        // Sculpted Multi-Tier Stacked Silverado Taillights
        for (const sx of [-1, 1]) {
          const sideTailMat = (sx < 0) ? matTaillightL : matTaillightR;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.892, 0.94, -2.865);

          // Dark Chrome Outer Housing
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.43, 0.155), matDarkChrome));

          // Upper & Lower Stacked Ruby-Red Brake/Tail Blocks
          for (const ty of [0.115, -0.115]) {
            const redBlk = new THREE.Mesh(new THREE.BoxGeometry(0.146, 0.155, 0.032), sideTailMat);
            redBlk.position.set(sx * 0.004, ty, -0.070);
            tlGrp.add(redBlk);
          }

          // Center Recessed Clear Reverse Lens Band + Chrome Accent Divider
          const revStrip = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.068, 0.030), matReverse);
          revStrip.position.set(sx * 0.004, 0.0, -0.072);
          tlGrp.add(revStrip);

          // Side-Wrap Red Marker Reflector
          const sideRef = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.36, 0.11), matRubyLens);
          sideRef.position.set(sx * 0.080, 0.0, 0.005);
          tlGrp.add(sideRef);

          // Clear Outer Lens Shell for Depth
          const outerLens = new THREE.Mesh(new THREE.BoxGeometry(0.172, 0.415, 0.160), matHeadGlass);
          outerLens.position.set(sx * 0.006, 0, -0.006);
          tlGrp.add(outerLens);

          chassis.add(tlGrp);
        }

        // Single Side-Exit Chrome Exhaust Tip behind Right Rear Wheel
        const exTip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.22, 12), matBrightChrome);
        exTip.rotation.z = Math.PI / 2;
        exTip.position.set(-0.92, 0.36, -2.52);
        chassis.add(exTip);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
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
    KK.CockpitBuilder.registerConfig("bowline_silvano1500", {
      arch: "pickup", style: "overland_util", rhd: false,
      beltY: 1.24, roofY: 1.85, seatZ: 0.30, yFloor: 0.68, cabW: 1.66,
      windZ: 1.18, windY: 1.54, windTilt: -0.58, dashDrop: 0.06, dashBack: 0.05
    });
  }
})();
