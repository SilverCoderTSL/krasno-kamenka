// Auto-modularized vehicle builder: patrol_y61 (Travolt Kraton Y61 Super Safari)
KK.VehicleBuilder.registerCar("patrol_y61", function(ctx) {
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
      // TRAVOLT KRATON Y61 SUPER SAFARI (GCC 4800 VTC) — 100% WATERTIGHT 1:1 REMODEL!
      // Length: 5,080 mm | Width: 1,940 mm | Height: 1,855 mm | Wheelbase: 2,970 mm
      // Track: 1,610 / 1,624 mm | Tires: 275/70R17 on Silver 5-Spoke Patrol Alloys
      // Single 360° Watertight Lower Unibody + Chunky Two-Tone Gunmetal Widebody Flares,
      // Debadged 3-Bay Chrome Honeycomb Grille, Large Clear Square-Wrap Headlights,
      // Two-Tone Front Bumper w/ Chrome-Ringed Fog Lamps & Perforated Steel Bash Plate,
      // Iconic "SUPER SAFARI" Red/Gold Shoulder Stripes + "4800 VTC" Door Badges,
      // Boxy Upright 5-Door Greenhouse w/ Chrome Mirrors & Smoked Rain Visors,
      // Asymmetric 60/40 Split Barn Doors w/ Full-Size Door-Mounted "KRATON" Hard-Cover
      // Spare Wheel, Left-Offset Chrome Garnish & Plate, Stacked Corner Pillar Taillights,
      // Two-Tone Rear Bumper w/ Twin Recessed Red Bumper Lamps & Center Recovery Hook!
      // ======================================================================
      plateText = "KRATON"; roundHL = false; hlY = 0.84; hlZ = 2.40; hlSpread = 0.70;
      const w = spec.bodyWidth; // 1.940 m exact across widebody flares

      matPaint.roughness = 0.15;
      matPaint.metalness = 0.20;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matGunmetal   = new THREE.MeshStandardMaterial({ color: 0x6c737c, roughness: 0.30, metalness: 0.42 });
      const matBrightChrome = new THREE.MeshStandardMaterial({
        color: 0xeef4fa, emissive: 0x3a4350, emissiveIntensity: 0.34,
        roughness: 0.15, metalness: 0.50
      });
      const matClearChrome = new THREE.MeshStandardMaterial({
        color: 0xcbd7e6, emissive: 0x1e2632, emissiveIntensity: 0.24,
        roughness: 0.14, metalness: 0.50
      });
      const matLampBezel  = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.28, metalness: 0.45 });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x101319, roughness: 0.22, metalness: 0.36 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.88, metalness: 0.08 });
      const matBashPlate  = new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.65, metalness: 0.42 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x191d24, roughness: 0.90, metalness: 0.06, side: THREE.DoubleSide });
      const matSeatTan    = new THREE.MeshStandardMaterial({ color: 0x7a6c58, roughness: 0.88, metalness: 0.04 });
      const matShutline   = new THREE.MeshBasicMaterial({ color: 0x1e222b });
      const matHoneycomb  = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.80, metalness: 0.18 });
      const matFogLens    = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x45566a, roughness: 0.16, metalness: 0.32 });
      const matHeadGlass  = new THREE.MeshStandardMaterial({
        color: 0xdcf0ff, roughness: 0.06, metalness: 0.30,
        transparent: true, opacity: 0.26, depthWrite: false
      });
      const matVisorTint  = new THREE.MeshStandardMaterial({
        color: 0x0b0e14, roughness: 0.14, metalness: 0.38,
        transparent: true, opacity: 0.72, side: THREE.DoubleSide
      });
      const matSuvGlass   = new THREE.MeshStandardMaterial({
        color: 0x265c7e, emissive: 0x051420, emissiveIntensity: 0.20,
        roughness: 0.06, metalness: 0.62,
        transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
      });
      const matPrivacyGlass = new THREE.MeshStandardMaterial({
        color: 0x15293a, emissive: 0x030b12, emissiveIntensity: 0.16,
        roughness: 0.05, metalness: 0.68,
        transparent: true, opacity: 0.60, depthWrite: false, side: THREE.DoubleSide
      });

      // Procedural Iconic GCC "SUPER SAFARI" Shoulder Stripe + "4800 VTC" Lower Door Decal (Readable L-to-R on BOTH sides!)
      const makeSafariDecalMat = (isRightSide) => {
        const cv = document.createElement("canvas");
        cv.width = 1024; cv.height = 256;
        const ctx = cv.getContext("2d");
        ctx.clearRect(0, 0, 1024, 256);
        // On left (+X): u=0 is FRONT (left on screen), u=1 is REAR (right on screen).
        // On right (-X): u=0 is REAR (left on screen), u=1 is FRONT (right on screen).
        ctx.save();
        if (isRightSide) { ctx.translate(1024, 0); ctx.scale(-1, 1); }
        // Bold crimson-red upper Super Safari stripe tapering sharply at front fender & widening at rear quarter!
        const rG = ctx.createLinearGradient(80, 0, 990, 0);
        rG.addColorStop(0.0, "#b8121c");
        rG.addColorStop(0.65, "#d81b26");
        rG.addColorStop(1.0, "#a81019");
        ctx.fillStyle = rG;
        ctx.beginPath();
        ctx.moveTo(90, 56);
        ctx.lineTo(990, 38);
        ctx.lineTo(990, 68);
        ctx.lineTo(740, 64);
        ctx.lineTo(90, 64);
        ctx.closePath();
        ctx.fill();
        // Thin champagne-gold pinstripe directly beneath the crimson stripe
        ctx.fillStyle = "#d8bc78";
        ctx.fillRect(110, 68, 880, 7);
        ctx.restore();

        // Crisp readable "SUPER SAFARI" text on rear quarter & "4800 VTC" on lower front door!
        const safariX = isRightSide ? 185 : 835;
        const vtcX    = isRightSide ? 660 : 365;
        ctx.fillStyle = "#f4f6fa";
        ctx.strokeStyle = "#8a0e16";
        ctx.lineWidth = 5;
        ctx.font = "italic 900 32px sans-serif";
        ctx.textAlign = "center";
        ctx.strokeText("SUPER SAFARI", safariX, 60);
        ctx.fillText("SUPER SAFARI", safariX, 60);

        ctx.fillStyle = "#181c22";
        ctx.font = "900 30px sans-serif";
        ctx.fillText("4800 VTC", vtcX, 212);

        const tex = new THREE.CanvasTexture(cv);
        tex.anisotropy = 4;
        return new THREE.MeshStandardMaterial({
          map: tex, transparent: true, alphaTest: 0.12, roughness: 0.26, metalness: 0.14,
          depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
        });
      };

      // Procedural Embossed Chrome "K R A T O N" Rear Left Barn-Door Garnish (Debadged Copyright-Safe!)
      const garCv = document.createElement("canvas");
      garCv.width = 512; garCv.height = 96;
      const gCtx = garCv.getContext("2d");
      const gGr = gCtx.createLinearGradient(0, 0, 0, 96);
      gGr.addColorStop(0.0, "#f5f9ff"); gGr.addColorStop(0.5, "#bfc9d6"); gGr.addColorStop(1.0, "#e6eef8");
      gCtx.fillStyle = gGr; gCtx.fillRect(0, 0, 512, 96);
      gCtx.strokeStyle = "#6c7a8a"; gCtx.lineWidth = 4; gCtx.strokeRect(2, 2, 508, 92);
      gCtx.fillStyle = "#222832"; gCtx.font = "900 48px sans-serif"; gCtx.textAlign = "center"; gCtx.textBaseline = "middle";
      gCtx.fillText("K R A T O N", 256, 52);
      const matKratonGarnish = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(garCv), emissive: 0x262e38, emissiveIntensity: 0.26,
        roughness: 0.16, metalness: 0.44
      });

      // Procedural Hard Gunmetal Spare-Tire Cover Face ("K R A T O N" + Center Medallion + 3 Lower Louvers — image_25b326.png!)
      const spCv = document.createElement("canvas");
      spCv.width = 512; spCv.height = 512;
      const sCtx = spCv.getContext("2d");
      const spGr = sCtx.createRadialGradient(256, 200, 40, 256, 256, 260);
      spGr.addColorStop(0.0, "#8c939c"); spGr.addColorStop(0.65, "#646b74"); spGr.addColorStop(1.0, "#464c54");
      sCtx.fillStyle = spGr; sCtx.fillRect(0, 0, 512, 512);
      // Bold subtle embossed "K R A T O N" arc across upper half
      sCtx.fillStyle = "#a2aab4"; sCtx.font = "900 54px sans-serif"; sCtx.textAlign = "center"; sCtx.textBaseline = "middle";
      sCtx.fillText("KRATON", 256, 138);
      // Center raised circular medallion
      sCtx.strokeStyle = "#3a4048"; sCtx.lineWidth = 7;
      sCtx.beginPath(); sCtx.arc(256, 256, 78, 0, Math.PI * 2); sCtx.stroke();
      // 3 iconic horizontal lower grooves (image_25b326.png!)
      sCtx.fillStyle = "#343a42";
      for (const [ly, lw] of [[364, 240], [392, 200], [420, 145]]) {
        sCtx.fillRect(256 - lw * 0.5, ly, lw, 12);
      }
      const matSpareFace = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(spCv), roughness: 0.34, metalness: 0.38
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGunmetal, matBrightChrome, matClearChrome, matLampBezel, matKratonGarnish, matSpareFace,
        matJetBlack, matMatteBlk, matBashPlate, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // ----------------------------------------------------------------------
      // PARAMETRIC 1:1 Y61 SUPER SAFARI CURVES (5,080 Ãƒ— 1,940 Ãƒ— 1,855 mm)
      // ----------------------------------------------------------------------
      const yHWBase = (z) => {
        let hw = 0.896; // 1,792 mm core body + 74mm chunky flares = 1,940 mm exact!
        if (z > 2.02) hw -= 0.088 * Math.pow(clamp01((z - 2.02) / 0.36), 1.9);
        if (z < -2.04) hw -= 0.062 * Math.pow(clamp01((-2.04 - z) / 0.28), 1.9);
        return hw;
      };
      const yBeltY = (z) => {
        if (z >= 0.96) {
          const u = clamp01((z - 0.96) / (2.38 - 0.96));
          return 1.045 - 0.085 * Math.pow(u, 1.30); // Proud, flat, muscular Y61 hood!
        }
        return 1.045 + 0.015 * clamp01((0.96 - z) / 3.25); // Crisp horizontal wagon shoulder!
      };
      const yBotY = (z) => {
        let y = 0.275;
        if (z > 2.12) y += 0.035 * sstep(2.12, 2.38, z);
        else if (z < -2.02) y += 0.065 * sstep(-2.02, -2.32, z);
        for (const az of [1.515, -1.455]) {
          const d = Math.abs(z - az);
          if (d < 0.490) y = Math.max(y, 0.365 + Math.sqrt(Math.max(0, 0.490 * 0.490 - d * d)));
        }
        return y;
      };
      const yTopInX = (z) => (z > 0.96 ? (0.76 - 0.05 * clamp01((z - 0.96) / 1.42)) : 0.785);
      const yHoodY = (px, lz) => {
        const wz = 0.96 + lz;
        const uZ = clamp01(lz / 1.48);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, yTopInX(Math.min(2.38, wz)) + 0.02)));
        const noseBlend = sstep(0.75, 1.0, uZ);
        // Classic Y61 stepped central hood power plateau!
        const plateau = 0.020 * Math.sin(uZ * Math.PI) * sstep(0.66, 0.46, Math.abs(tx));
        return (yBeltY(Math.min(2.38, wz)) - 1.045) + 0.016 * (1 - tx * tx) * (1 - 0.35 * noseBlend) + plateau - 0.010 * Math.pow(noseBlend, 1.5);
      };

      const yFrontCornerX = yHWBase(2.38);
      const yFrontZ = (tx, u) => {
        const cFade = Math.max(0, 1 - tx * tx);
        const noseCurve = (u < 0.40) ? 0.025 * Math.sin((u / 0.40) * Math.PI * 0.5) : (0.025 - 0.048 * ((u - 0.40) / 0.60));
        const tipZ = 2.465 + noseCurve * cFade;
        return tipZ - (tipZ - 2.380) * (tx * tx);
      };
      const yRearCornerX = yHWBase(-2.32);
      const yRearZ = (tx, u) => {
        // Upright flat boxy Y61 barn doors!
        const tipZ = -2.370;
        return tipZ - (tipZ - (-2.320)) * (tx * tx);
      };
      const ySideX = (z, u) => {
        const hw = yHWBase(z);
        const inArch = (Math.abs(z - 1.515) < 0.490) || (Math.abs(z + 1.455) < 0.490);
        const endFade = sstep(2.38, 2.24, z) * sstep(-2.32, -2.18, z);
        const tuckBot = inArch ? 0.010 : (0.018 + 0.018 * endFade);
        const bulge   = 0.008 + 0.012 * endFade;
        return hw - tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.018 * Math.pow(u, 3.0);
      };

      const zStations = [
        -2.32, -2.18, -2.04, -1.965,
        -1.945, -1.905, -1.835, -1.735, -1.610, -1.455, -1.300, -1.175, -1.075, -1.005, -0.965,
        -0.935, -0.60, -0.22, 0.16, 0.56, 0.96, 1.005,
        1.025, 1.065, 1.135, 1.235, 1.360, 1.515, 1.670, 1.795, 1.895, 1.965, 2.005,
        2.035, 2.16, 2.28, 2.38
      ];

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT SHARED-VERTEX Y61 UNIBODY HULL (ZERO PANEL GAPS!)
      // ----------------------------------------------------------------------
      {
        const vSteps = 12, nEnd = 16;
        const hullRings = [];
        const pushFrontCol = (tx) => {
          const yBot = 0.310, yTop = 0.960 - 0.004 * (tx * tx);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * ySideX(2.38, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), yFrontZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (yFrontCornerX - 0.018), z0 = yFrontZ(tx, 1.0);
              ring.push([x0 * (1 - 0.05 * u), yTop + Math.sin(u * Math.PI) * 0.008 - 0.004 * u, z0 - 0.04 * u * (1 - 0.45 * tx * tx)]);
            }
          }
          hullRings.push(ring);
        };
        const pushRearCol = (tx) => {
          const yBot = 0.340, yTop = 1.060;
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([tx * ySideX(-2.32, u), yBot + (yTop - yBot) * Math.pow(u, 0.97), yRearZ(tx, u)]);
            } else {
              const u = (v - 0.84) / 0.16;
              const x0 = tx * (yRearCornerX - 0.018), z0 = yRearZ(tx, 1.0);
              ring.push([x0 * (1 - 0.04 * u), yTop - 0.004 * u, z0 + 0.03 * u]);
            }
          }
          hullRings.push(ring);
        };
        const pushSideCol = (sx, z) => {
          const hw = yHWBase(z), yb = yBotY(z), yt = yBeltY(z), inX = yTopInX(z);
          const spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            if (v <= 0.84) {
              const u = v / 0.84;
              ring.push([sx * ySideX(z, u), yb + spanY * Math.pow(u, 0.97), z]);
            } else {
              const u = (v - 0.84) / 0.16;
              const edgeX = hw - 0.018;
              ring.push([sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.90)), yt + Math.sin(u * Math.PI) * 0.012 - 0.005 * u, z]);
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
      // 2. CHUNKY TWO-TONE GUNMETAL WIDEBODY OVERFENDER ARCHES, FRONT & REAR
      //    BUMPERS, BASH PLATE, RUNNING BOARDS, CHROME MIRRORS & SAFARI GRAPHICS!
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        // Chunky Molded Flush Two-Tone Gunmetal Y61 Overfender Flares (1,940 mm exact width — ZERO gap!)
        for (const az of [1.515, -1.455]) {
          const flareRings = [];
          const innerArchRings = [];
          const nAng = 22;
          for (let ai = 0; ai <= nAng; ai++) {
            const ang = Math.PI * (1.0 - ai / nAng); // rear -> top -> front
            const c = Math.cos(ang), s = Math.sin(ang);
            const rIn = 0.486, rOut = 0.610;
            const zIn  = az + c * rIn,  yIn  = Math.max(0.28, 0.365 + s * rIn);
            const zMid = az + c * 0.535, yMid = Math.max(0.28, 0.365 + s * 0.535);
            const zOut = az + c * rOut, yOut = Math.max(0.28, 0.365 + s * rOut);
            const xBody = yHWBase(Math.max(-2.30, Math.min(2.36, zOut))) - 0.010;
            const xPeak = 0.970; // exact 1,940 mm widebody stance!
            // 4-point cross-section wrapping seamlessly from body skin -> chunky flare peak -> inner arch lip!
            flareRings.push([
              [sx * (xBody - 0.015), yOut, zOut],
              [sx * (xPeak - 0.008), yMid + 0.010, zMid],
              [sx * xPeak,           yIn + 0.018,  zIn],
              [sx * (xPeak - 0.065), yIn - 0.008,  zIn]
            ]);
            innerArchRings.push([[sx * (xPeak - 0.062), yIn - 0.008, zIn], [sx * (xBody - 0.12), yIn - 0.012, zIn]]);
          }
          // i goes rear->front (+Z), j goes outer->inner -> for sx=+1, flip=false; for sx=-1, flip=true!
          chassis.add(this._buildSmoothLoft(flareRings, matGunmetal, sx < 0, 1.0, true));
          chassis.add(this._buildSmoothLoft(innerArchRings, matJetBlack, sx < 0, 1.0, false));
        }

        // Two-Tone Gunmetal Lower Rocker Cladding + Factory Side Running Board strictly between flares!
        const rockClad = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.085, 1.76), matGunmetal);
        rockClad.position.set(sx * 0.880, 0.295, 0.03); chassis.add(rockClad);
        const sideStep = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.044, 1.72), matMatteBlk);
        sideStep.position.set(sx * 0.935, 0.265, 0.03); sideStep.castShadow = true; chassis.add(sideStep);
        const stepTrim = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.046, 1.68), matBrightChrome);
        stepTrim.position.set(sx * 1.002, 0.265, 0.03); chassis.add(stepTrim);

        // Front & Rear Molded Black Mudflaps
        for (const mz of [0.99, -1.96]) {
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.022), matMatteBlk);
          flap.position.set(sx * 0.82, 0.275, mz); chassis.add(flap);
        }

        // Iconic GCC "SUPER SAFARI" Shoulder Stripe & "4800 VTC" Lower Door Graphics (Readable L-to-R on BOTH sides!)
        const safMat = makeSafariDecalMat(sx < 0);
        // 7-Row Multi-Station Contour-Locked Safari Decal (uniform +11mm proud of curved door at EVERY vertex -> NEVER vanishes!)
        const dRings = [];
        const dzBase = [-2.28, -2.02, -1.75, -1.45, -1.10, -0.75, -0.40, -0.05, 0.30, 0.65, 1.00, 1.38, 1.75, 2.02, 2.24];
        const dzList = sx > 0 ? dzBase.slice().reverse() : dzBase;
        const vDec = 6;
        for (let di = 0; di < dzList.length; di++) {
          const z = dzList[di];
          const yb = yBotY(z), yt = yBeltY(z), spanY = Math.max(0.08, yt - yb);
          const ring = [];
          for (let j = 0; j <= vDec; j++) {
            const py = 0.44 + (1.02 - 0.44) * (j / vDec);
            const uEst = clamp01((py - yb) / spanY);
            const xSurf = ySideX(z, uEst) + 0.011;
            ring.push([sx * xSurf, py, z]);
          }
          dRings.push(ring);
        }
        const safMesh = this._buildSmoothLoft(dRings, safMat, false, 1.0, false);
        safMesh.renderOrder = 4;
        chassis.add(safMesh);

        // Gleaming Chrome Door Handles + Crisp Door Shutlines + Fuel Door!
        for (const hz of [0.16, -0.78]) {
          const xD = ySideX(hz, 0.84);
          const cup = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.050, 0.12), matInteriorDk);
          cup.position.set(sx * (xD + 0.001), 0.935, hz); chassis.add(cup);
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.15), matBrightChrome);
          bar.position.set(sx * (xD + 0.016), 0.940, hz); chassis.add(bar);
        }
        for (const sz of [0.92, -0.06, -0.92]) {
          const yb = yBotY(sz), yt = yBeltY(sz);
          const sR = [];
          for (let si = 0; si <= 6; si++) {
            const u = 0.06 + 0.90 * (si / 6);
            sR.push([[sx * (ySideX(sz, u) + 0.004), yb + (yt - yb) * u, sz - 0.004], [sx * (ySideX(sz, u) + 0.004), yb + (yt - yb) * u, sz + 0.004]]);
          }
          chassis.add(this._buildSmoothLoft(sR, matShutline, sx < 0, 1.0, false));
        }
        if (sx < 0) {
          const zF = -1.94, xF = ySideX(zF, 0.78) + 0.004;
          const fb = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.165, 0.165), matShutline); fb.position.set(sx * xF, 0.92, zF); chassis.add(fb);
          const fc = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.152, 0.152), matPaint); fc.position.set(sx * (xF + 0.001), 0.92, zF); chassis.add(fc);
        }

        // Large Classic Gleaming Chrome Y61 Wing Mirrors!
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.83, 1.09, 0.68);
        const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.042, 0.072), matJetBlack);
        mArm.position.set(sx * 0.045, -0.005, 0); mGrp.add(mArm);
        const mShape = new THREE.Shape();
        mShape.moveTo(-0.092, -0.072); mShape.lineTo(0.092, -0.068);
        mShape.quadraticCurveTo(0.105, 0.00, 0.090, 0.078);
        mShape.lineTo(-0.084, 0.080);
        mShape.quadraticCurveTo(-0.102, 0.01, -0.092, -0.072);
        const mGeo = new THREE.ExtrudeGeometry(mShape, { depth: 0.072, bevelEnabled: true, bevelThickness: 0.020, bevelSize: 0.016, bevelSegments: 3 });
        mGeo.translate(0, 0, -0.036);
        const mCap = new THREE.Mesh(mGeo, matBrightChrome);
        mCap.position.set(sx * 0.130, 0.038, -0.015); mCap.rotation.y = sx * -0.10; mGrp.add(mCap);
        chassis.add(mGrp);
      }

      // ----------------------------------------------------------------------
      // 3. TWO-TONE GUNMETAL FRONT BUMPER, PERFORATED STEEL BASH PLATE,
      //    3-BAY CHROME HONEYCOMB GRILLE (DEBADGED) & LARGE CRYSTAL HEADLIGHTS!
      // ----------------------------------------------------------------------
      {
        // Chunky Sculpted Two-Tone Gunmetal Wrap-Around Front Off-Road Bumper (z = 2.04 .. 2.50!)
        const fbRings = [];
        const fbXList = [
          [-0.965, 2.04], [-0.945, 2.24], [-0.880, 2.38], [-0.740, 2.46],
          [-0.450, 2.49], [ 0.000, 2.50], [ 0.450, 2.49],
          [ 0.740, 2.46], [ 0.880, 2.38], [ 0.945, 2.24], [ 0.965, 2.04]
        ];
        for (let fi = 0; fi < fbXList.length; fi++) {
          const [bx, bz] = fbXList[fi];
          const isSide = Math.abs(bx) > 0.90;
          fbRings.push([
            [bx * 0.97, 0.34, bz - (isSide ? 0 : 0.07)],
            [bx,        0.44, bz],
            [bx,        0.64, bz - (isSide ? 0 : 0.01)],
            [bx * 0.96, 0.68, bz - (isSide ? 0 : 0.09)]
          ]);
        }
        chassis.add(this._buildSmoothLoft(fbRings, matGunmetal, false, 1.0, true));

        // Perforated Matte-Black Desert Steel Front Bash / Skid Plate (image_25b01e.jpg!)
        const bash = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.06), matBashPlate);
        bash.position.set(0, 0.38, 2.44); bash.rotation.x = 0.42; chassis.add(bash);
        for (const hx of [-0.26, 0, 0.26]) {
          for (const hy of [-0.05, 0.05]) {
            const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.068, 10), matJetBlack);
            hole.rotation.x = Math.PI / 2 + 0.42; hole.position.set(hx, 0.38 + hy, 2.445); chassis.add(hole);
          }
        }
        // Lower Center Bumper Cooling Slots flanking front plate!
        for (const sx of [-1, 1]) {
          const slot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.095, 0.03), matJetBlack);
          slot.position.set(sx * 0.42, 0.535, 2.488); chassis.add(slot);
          // Deep Circular Chrome-Ringed Y61 Front Fog Lamp!
          const fgRing = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.012, 8, 18), matBrightChrome);
          fgRing.position.set(sx * 0.72, 0.525, 2.465); fgRing.rotation.y = sx * 0.26; chassis.add(fgRing);
          const fgIn = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.03, 16), matJetBlack);
          fgIn.rotation.x = Math.PI / 2; fgIn.position.set(sx * 0.72, 0.525, 2.456); chassis.add(fgIn);
          const fgBulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 8), matFogLens);
          fgBulb.scale.set(1, 1, 0.45); fgBulb.position.set(sx * 0.72, 0.525, 2.464); chassis.add(fgBulb);
        }

        // ICONIC 3-BAY Y61 CHROME HONEYCOMB GRILLE (Debadged — image_25560b.jpg & image_25b01e.jpg!)
        const grBack = [];
        for (let j = 0; j <= 10; j++) {
          const tx = -0.56 + (1.12 * j) / 10;
          const xW = tx * yFrontCornerX, zG = yFrontZ(tx, 0.80) + 0.010;
          grBack.push([[xW * 0.94, 0.70, zG], [xW, 0.945, zG - 0.008]]);
        }
        chassis.add(this._buildSmoothLoft(grBack, matHoneycomb, false, 1.2, false));
        // Thick Chrome Top & Bottom Horizontal Grille Frame Bars!
        for (const [gy, gh, zOff] of [[0.935, 0.036, 0.016], [0.706, 0.032, 0.018]]) {
          const barR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -0.56 + (1.12 * j) / 10;
            const zB = yFrontZ(tx, clamp01((gy - 0.31) / 0.65)) + zOff;
            barR.push([[tx * yFrontCornerX, gy - gh * 0.5, zB], [tx * yFrontCornerX, gy + gh * 0.5, zB]]);
          }
          chassis.add(this._buildSmoothLoft(barR, matBrightChrome, false, 1.0, false));
        }
        // Signature Twin Angled Thick Chrome Vertical V-Pillars + Outer Chrome Grille Cheeks (3-bay look!)
        for (const sx of [-1, 1]) {
          const vPillar = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.255, 0.036), matBrightChrome);
          vPillar.position.set(sx * 0.225, 0.822, yFrontZ(sx * 0.26, 0.80) + 0.018);
          vPillar.rotation.z = sx * -0.18; chassis.add(vPillar);
          const outCheek = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.255, 0.034), matBrightChrome);
          outCheek.position.set(sx * 0.485, 0.822, yFrontZ(sx * 0.55, 0.80) + 0.016);
          outCheek.rotation.z = sx * -0.10; chassis.add(outCheek);
        }

        // LARGE SQUARE-RECTANGULAR WRAP-AROUND CRYSTAL Y61 HEADLIGHTS!
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const hlPts = [
            [0.505, yFrontZ(0.57, 0.82) + 0.012, 0.700, 0.942],
            [0.650, yFrontZ(0.75, 0.82) + 0.014, 0.700, 0.946],
            [0.785, yFrontZ(0.92, 0.82) + 0.014, 0.706, 0.950],
            [0.865, 2.345,                       0.718, 0.954],
            [0.892, 2.215,                       0.735, 0.956]
          ];
          const hlTrim = [], hlBowl = [], hlGlass = [];
          for (let hi = 0; hi < hlPts.length; hi++) {
            const [xm, z, yb, yt] = hlPts[hi];
            const ym = (yb + yt) * 0.5;
            hlTrim.push([[sx * (xm + (hi >= 3 ? 0.003 : 0)), yb - 0.010, z + (hi <= 2 ? 0.004 : 0)], [sx * (xm + (hi >= 3 ? 0.006 : 0)), ym, z + (hi <= 2 ? 0.006 : 0)], [sx * (xm + (hi >= 3 ? 0.003 : 0)), yt + 0.010, z - 0.002]]);
            hlBowl.push([[sx * (xm + (hi >= 3 ? 0.005 : 0)), yb, z + (hi <= 2 ? 0.008 : 0)], [sx * (xm + (hi >= 3 ? 0.012 : 0)), ym, z + (hi <= 2 ? 0.012 : 0)], [sx * (xm + (hi >= 3 ? 0.005 : 0)), yt, z]]);
            hlGlass.push([[sx * (xm + (hi >= 3 ? 0.008 : 0)), yb, z + (hi <= 2 ? 0.016 : 0.004)], [sx * (xm + (hi >= 3 ? 0.020 : 0.004)), ym, z + (hi <= 2 ? 0.024 : 0.008)], [sx * (xm + (hi >= 3 ? 0.008 : 0)), yt, z + (hi <= 2 ? 0.008 : 0)]]);
          }
          chassis.add(this._buildSmoothLoft(hlTrim, matLampBezel, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlBowl, matClearChrome, sx < 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(hlGlass, matHeadGlass, sx < 0, 1.0, false));

          const pZ = yFrontZ(0.75, 0.82) + 0.020;
          const mShroud = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.011, 8, 18), matBrightChrome);
          mShroud.position.set(sx * 0.645, 0.822, pZ); mShroud.rotation.y = sx * 0.16; chassis.add(mShroud);
          const mBulb = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 8), sideLensMat);
          mBulb.scale.set(1, 0.96, 0.52); mBulb.position.set(sx * 0.645, 0.822, pZ + 0.006); chassis.add(mBulb);

          // Vertical Amber Outer Turn Signal Strip (image_25560b.jpg!)
          const ambBar = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.185, 0.075), matBlinker);
          ambBar.position.set(sx * 0.825, 0.828, 2.385); ambBar.rotation.y = sx * 0.42; chassis.add(ambBar);
        }
      }

      // ----------------------------------------------------------------------
      // 4. OPENING FLAT MUSCULAR Y61 HOOD ON `hoodPivot` (SOLID UNDERSIDE!)
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 1.045, 0.96);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.25, 0.52, 0.80, 1.06, 1.28, 1.46];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.55, 1.0, lzB / 1.46);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (yFrontZ(tx, 1.0) - 0.036 - 0.96) : (lzB - 0.065 * (tx * tx) * noseArc);
            const wz = 0.96 + lz;
            const hw = isF ? ((yFrontCornerX - 0.018) * 0.96) : (yTopInX(Math.min(2.38, wz)) + 0.040);
            const px = tx * hw;
            const yT = isF ? (0.960 - 0.004 * (tx * tx) - 1.045 + 0.003) : yHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.024, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 5. BOXY UPRIGHT 5-DOOR Y61 WAGON GREENHOUSE (EXACT 1,855 mm HEIGHT -> y_c = 1.648 m!)
      //    + ASYMMETRIC SPLIT BARN-DOOR REAR GLASS + SOLID 3-ROW INTERIOR!
      // ----------------------------------------------------------------------
      const yRoofY = (z) => 1.630 + 0.018 * Math.sin(clamp01((0.52 - z) / 2.66) * Math.PI);
      const yRoofW = (z) => 0.715 - 0.015 * Math.pow(clamp01((0.52 - z) / 2.66), 1.4);

      {
        const nRX = 12;
        const wsRings = [], roofRings = [], headRings = [], rwRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 1.00 + (0.52 - 1.00) * v, yW = 1.042 + (1.630 - 1.042) * Math.pow(v, 0.94), hwW = 0.805 + (0.715 - 0.805) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            rW.push([tx * hwW, yW + 0.020 * (1 - tx * tx), zW + 0.048 * (1 - 0.15 * v) * (1 - tx * tx)]);
            // Upright slightly-raked Y61 split barn-door rear glass anchored flush onto rear top!
            const zTopR = -2.14 - 0.025 * (1 - tx * tx);
            const yTopR = 1.630 + 0.018 * (1 - tx * tx);
            const xTopR = tx * 0.695;
            const zBotR = yRearZ(tx * 0.94, 1.0) + 0.012;
            const yBotR = 1.060;
            const xBotR = tx * ((yRearCornerX - 0.018) * 0.94);
            rR.push([xTopR + (xBotR - xTopR) * v, yTopR + (yBotR - yTopR) * v, zTopR + (zBotR - zTopR) * v]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matSuvGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matPrivacyGlass, true, 1.0, false));

        const rZList = [0.52, 0.16, -0.28, -0.76, -1.24, -1.72, -2.14];
        for (let ri = 0; ri < rZList.length; ri++) {
          const zBase = rZList[ri], uR = ri / (rZList.length - 1);
          const hw = yRoofW(zBase), yE = yRoofY(zBase);
          const fBow = 0.040 * Math.pow(1 - uR, 2.2), rBow = -0.025 * Math.pow(uR, 2.2);
          const rT = [], rH = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const d = 0.020 * (1 - tx * tx);
            const zCur = zBase + (fBow + rBow) * (1 - tx * tx);
            rT.push([tx * hw, yE + d, zCur]);
            rH.push([tx * (hw - 0.016), yE + d - 0.024, zCur]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.040, 0.14), matJetBlack); cowl.position.set(0, 1.045, 1.00); chassis.add(cowl);

        // Sleek Two-Tone Gunmetal Rear Roof Spoiler Lip w/ Solid Endcaps (image_255647.jpg!)
        const spBlade = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.068, 0.16), matGunmetal);
        spBlade.position.set(0, 1.635, -2.21); spBlade.castShadow = true; chassis.add(spBlade);
        const hiBrake = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.024, 0.022), matTaillightL);
        hiBrake.position.set(-0.08, 1.565, -2.19); chassis.add(hiBrake);

        // Asymmetric Vertical 60/40 Barn-Door Split Center Mullion (x = +0.16, wider right door -X!)
        const barnMullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.57, 0.042), matJetBlack);
        barnMullion.position.set(0.16, 1.345, -2.275); barnMullion.rotation.x = 0.36; chassis.add(barnMullion);
        const barnDoorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.56, 0.012), matShutline);
        barnDoorSeam.position.set(0.16, 0.80, -2.374); chassis.add(barnDoorSeam);
      }

      // Flush Lofted A/B/C/D Pillars + Curved Rain Visors + Solid 100% Opaque Interior Cabin & Cargo Liner!
      for (const sx of [-1, 1]) {
        const aRings = [];
        for (let k = 0; k <= 5; k++) {
          const v = k / 5;
          const z = 1.00 + (0.52 - 1.00) * v, y = 1.042 + (1.630 - 1.042) * Math.pow(v, 0.94), hw = 0.805 + (0.715 - 0.805) * v;
          aRings.push([[sx * (hw - 0.042), y + 0.008, z + 0.012], [sx * (hw + 0.006), y + 0.004, z], [sx * (hw + 0.002), y - 0.012, z - 0.055]]);
        }
        chassis.add(this._buildSmoothLoft(aRings, matPaint, sx > 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(aRings, matInteriorDk, sx < 0, 1.0, false));

        const cantRings = [];
        for (const z of [0.52, 0.12, -0.34, -0.82, -1.32, -1.76, -2.14]) {
          const hw = yRoofW(z), yE = yRoofY(z);
          cantRings.push([[sx * (hw - 0.015), yE + 0.006, z], [sx * (hw + 0.012), yE - 0.004, z], [sx * (hw + 0.022), yE - 0.044, z]]);
        }
        chassis.add(this._buildSmoothLoft(cantRings, matPaint, sx > 0, 1.0, true));

        // Flush Gloss-Black Upright B-Pillar & C-Pillar (classic 3-window Y61 wagon profile — image_25b05b.jpg!)
        for (const [zb, zt, wP] of [[-0.06, -0.09, 0.055], [-0.94, -0.96, 0.065]]) {
          const pR = [
            [[sx * 0.812, 1.052, zb + wP], [sx * 0.812, 1.052, zb - wP]],
            [[sx * 0.720, 1.622, zt + wP], [sx * 0.720, 1.622, zt - wP]]
          ];
          chassis.add(this._buildSmoothLoft(pR, matJetBlack, sx > 0, 1.0, false));
          chassis.add(this._buildSmoothLoft(pR, matInteriorDk, sx < 0, 1.0, false));
        }

        // Wide Two-Tone Gunmetal Upright D-Pillar Corner Band (image_255647.jpg!)
        const dRings = [];
        for (let di = 0; di <= 5; di++) {
          const u = di / 5;
          const yD = 1.630 + (1.060 - 1.630) * u;
          const zSide = -2.12 + (-2.30 - (-2.12)) * u, xSide = 0.706 + ((yRearCornerX - 0.018) - 0.706) * u;
          const zBack = -2.15 + (yRearZ(0.92, 1.0) + 0.010 - (-2.15)) * u, xBack = 0.680 + ((yRearCornerX - 0.018) * 0.92 - 0.680) * u;
          dRings.push([[sx * xSide, yD, zSide + 0.14], [sx * (xSide + 0.004), yD, zSide], [sx * xBack, yD, zBack]]);
        }
        chassis.add(this._buildSmoothLoft(dRings, matGunmetal, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(dRings, matInteriorDk, sx > 0, 1.0, false));

        const sideGlass = [
          [[sx * 0.805, 1.045,  0.94], [sx * 0.715, 1.615,  0.48]],
          [[sx * 0.812, 1.052, -0.06], [sx * 0.720, 1.622, -0.09]],
          [[sx * 0.814, 1.056, -0.94], [sx * 0.718, 1.622, -0.96]]
        ];
        chassis.add(this._buildSmoothLoft(sideGlass, matSuvGlass, sx < 0, 1.0, false));
        const cargoGlass = [
          [[sx * 0.814, 1.056, -0.96], [sx * 0.718, 1.622, -0.98]],
          [[sx * (yRearCornerX - 0.020), 1.060, -2.14], [sx * 0.704, 1.624, -1.98]]
        ];
        chassis.add(this._buildSmoothLoft(cargoGlass, matPrivacyGlass, sx < 0, 1.0, false));

        // Curved Smoked Door Rain Visors
        const visR = [];
        for (const [vz, vx, vy] of [[0.66, 0.768, 1.38], [0.46, 0.735, 1.595], [-0.08, 0.736, 1.608], [-0.52, 0.734, 1.606], [-0.94, 0.732, 1.596]]) {
          visR.push([[sx * (vx - 0.010), vy + 0.018, vz], [sx * (vx + 0.022), vy - 0.048, vz]]);
        }
        chassis.add(this._buildSmoothLoft(visR, matVisorTint, sx > 0, 1.0, false));

        // 100% Solid Dark Interior Walls strictly tucked inside hull & wheels (ZERO corner bleed or arch clip!)
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.78, 1.88), matInteriorDk);
        dc.position.set(sx * 0.805, 0.66, 0.04); chassis.add(dc);
        const cargoUp = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 1.24), matInteriorDk);
        cargoUp.position.set(sx * 0.74, 0.94, -1.56); chassis.add(cargoUp);
        const cargoTub = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 1.24), matInteriorDk);
        cargoTub.position.set(sx * 0.62, 0.68, -1.48); chassis.add(cargoTub);
        const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 1.08), matInteriorDk);
        engApron.position.set(sx * 0.64, 0.66, 1.54); chassis.add(engApron);
      }

      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.78, 0.08), matInteriorDk); fw.position.set(0, 0.66, 0.96); chassis.add(fw);
      const cargoFloor = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 1.38), matInteriorDk); cargoFloor.position.set(0, 0.56, -1.56); chassis.add(cargoFloor);
      // Curved inner barn-door wall recessed safely inside yRearZ -> ZERO corner poke!
      const rearInWall = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.66, 0.06), matInteriorDk);
      rearInWall.position.set(0, 0.72, -2.26); chassis.add(rearInWall);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.075, 4.38), matMatteBlk); floorSpine.position.set(0, 0.28, 0.02); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.075, 1.88), matMatteBlk); floorMid.position.set(0, 0.28, 0.04); chassis.add(floorMid);
      const row3Base = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 0.46), matSeatTan); row3Base.position.set(0, 0.64, -1.50); chassis.add(row3Base);
      const row3Back = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.48, 0.12), matSeatTan); row3Back.position.set(0, 0.94, -1.72); row3Back.rotation.x = -0.14; chassis.add(row3Back);

      // ----------------------------------------------------------------------
      // 6. ICONIC Y61 SUPER SAFARI REAR: DOOR-MOUNTED "KRATON" HARD SPARE TIRE,
      //    LEFT-OFFSET CHROME GARNISH, STACKED PILLAR TAILLIGHTS & GUNMETAL BUMPER!
      // ----------------------------------------------------------------------
      {
        // Chunky Two-Tone Gunmetal Wrap-Around Rear Step Bumper (image_25b326.png & image_255647.jpg!)
        const rbRings = [];
        const rbPts = [
          [-0.955, -2.02], [-0.935, -2.24], [-0.865, -2.38], [-0.720, -2.42],
          [ 0.000, -2.44], [ 0.720, -2.42], [ 0.865, -2.38], [ 0.935, -2.24], [ 0.955, -2.02]
        ];
        for (let ri = 0; ri < rbPts.length; ri++) {
          const [bx, bz] = rbPts[ri];
          const isSide = Math.abs(bx) > 0.90;
          rbRings.push([
            [bx * 0.97, 0.34, bz + (isSide ? 0 : 0.06)],
            [bx,        0.44, bz],
            [bx,        0.56, bz + (isSide ? 0 : 0.01)],
            [bx * 0.96, 0.59, bz + (isSide ? 0 : 0.08)]
          ]);
        }
        chassis.add(this._buildSmoothLoft(rbRings, matGunmetal, true, 1.0, true));

        // Center Rear Black Heavy-Duty Recovery Pintle Hitch + Twin Recessed Rectangular Red Bumper Tail Lamps!
        const towMount = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), matJetBlack);
        towMount.position.set(0, 0.45, -2.445); chassis.add(towMount);
        const towHook = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.012, 6, 12), matJetBlack);
        towHook.rotation.y = Math.PI / 2; towHook.position.set(0, 0.44, -2.495); chassis.add(towHook);

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          // Iconic Rectangular Recessed Red Rear Bumper Lamps (image_25b326.png!)
          const bmpFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.088, 0.025), matJetBlack);
          bmpFrame.position.set(sx * 0.70, 0.455, -2.425); bmpFrame.rotation.y = sx * -0.14; chassis.add(bmpFrame);
          const bmpRed = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.068, 0.028), tMat);
          bmpRed.position.set(sx * 0.70, 0.455, -2.428); bmpRed.rotation.y = sx * -0.14; chassis.add(bmpRed);

          // TALL VERTICAL STACKED WRAP-AROUND Y61 PILLAR TAILLIGHTS (image_25b326.png!)
          const tlGrp = new THREE.Group();
          tlGrp.position.set(sx * 0.825, 0.825, -2.315);
          tlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.445, 0.165), matLampBezel));
          const topR = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.165, 0.158), tMat);
          topR.position.set(sx * 0.008, 0.130, -0.008); tlGrp.add(topR);
          const midC = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.115, 0.158), matClearChrome);
          midC.position.set(sx * 0.008, -0.008, -0.008); tlGrp.add(midC);
          const revB = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.048, 0.020), matReverse);
          revB.position.set(sx * -0.005, -0.028, -0.082); tlGrp.add(revB);
          const ambB = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.045, 0.020), matBlinker);
          ambB.position.set(sx * -0.005, 0.018, -0.082); tlGrp.add(ambB);
          const botR = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.135, 0.158), tMat);
          botR.position.set(sx * 0.008, -0.145, -0.008); tlGrp.add(botR);
          chassis.add(tlGrp);
        }

        // Left Barn-Door Embossed Chrome "K R A T O N" Garnish Bar (readable L-to-R from behind!) + Plate Frame!
        const garRings = [];
        for (let j = 0; j <= 8; j++) {
          const xW = 0.66 - (0.56 * j) / 8; // +0.66 (left) -> +0.10 (right) -> flip=false -> readable L-to-R!
          garRings.push([[xW, 0.925, -2.376], [xW, 0.985, -2.376]]);
        }
        chassis.add(this._buildSmoothLoft(garRings, matKratonGarnish, false, 1.0, false));
        const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.014), matJetBlack);
        pFrame.position.set(0.375, 0.805, -2.368); chassis.add(pFrame);

        // ICONIC RIGHT BARN-DOOR MOUNTED FULL-SIZE SPARE WHEEL + SCULPTED GUNMETAL "KRATON" HARD COVER!
        // Mounted at x = -0.32 (viewer's RIGHT when looking from behind — exact match to image_25b326.png!)
        const spGrp = new THREE.Group();
        spGrp.position.set(-0.32, 0.98, -2.505);
        // Chunky rubber spare tire backing peeking cleanly around the hard cover edge!
        const spRubber = new THREE.Mesh(new THREE.CylinderGeometry(0.415, 0.415, 0.25, 24), matMatteBlk);
        spRubber.rotation.x = Math.PI / 2; spRubber.castShadow = true; spGrp.add(spRubber);
        // Molded Two-Tone Gunmetal Hard Spare Cover Drum + Embossed "KRATON" Rear Cap!
        const spDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.405, 0.418, 0.18, 24), matGunmetal);
        spDrum.rotation.x = Math.PI / 2; spDrum.position.z = -0.045; spGrp.add(spDrum);
        const spCap = new THREE.Mesh(new THREE.CircleGeometry(0.398, 24), matSpareFace);
        spCap.rotation.y = Math.PI; spCap.position.z = -0.138; spGrp.add(spCap);
        chassis.add(spGrp);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.30, 0.84);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("patrol_y61", { arch: "overland", style: "overland_util",  rhd: true,  beltY: 1.03, roofY: 1.62, seatZ:  0.14, yFloor: 0.56, cabW: 1.56, windZ: 0.84, windY: 1.33, windTilt: -0.58, dashDrop: 0.065, dashBack: 0.05 });
