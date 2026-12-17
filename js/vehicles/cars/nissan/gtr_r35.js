// Auto-modularized vehicle builder: gtr_r35 (Travolt Garuda PT-R NISMO)
KK.VehicleBuilder.registerCar("gtr_r35", function(ctx) {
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
      // TRAVOLT GARUDA PT-R NISMO (NISSAN GT-R R35) — 1:1 CROWN JEWEL REBUILD!
      // Length: 4,700 mm | Width: 1,895 mm | Height: 1,370 mm | WB: 2,780 mm
      // Watertight 360° Seamless Unibody, Bold Wrap-Around Smoked Headlights
      // w/ Triple Projectors & Lightning-Bolt DRLs, Authentic NISMO V-Motion
      // Grille + Carbon Bumper Beam + Crimson Duct Accents + 6-LED Cheek Ducts,
      // Curved Fastback Arched Roof (Zero Horns!), Body-Colored C-Pillar Sail,
      // Tapered Fender Vent, Flush Rear Plate & Quad Afterburner Taillights!
      // ======================================================================
      plateText = "PT-R"; hlY = 0.62; hlZ = 2.24; hlSpread = 0.65;
      const w = spec.bodyWidth; // 1.895 m exact

      matPaint.roughness = 0.13;
      matPaint.metalness = 0.30;
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matGlossCarbon = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.22, metalness: 0.36
      });
      const matHoneycomb = new THREE.MeshStandardMaterial({
        color: 0x242930, map: this._getHoneycombTex(), roughness: 0.84, metalness: 0.16
      });
      const matGlossBlack  = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.14, metalness: 0.48 });
      const matMatteBlk    = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk  = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matBrightChrom = new THREE.MeshStandardMaterial({
        color: 0xf0f5fb, emissive: 0x38424f, emissiveIntensity: 0.34,
        roughness: 0.14, metalness: 0.62
      });
      const matFmicSilver  = new THREE.MeshStandardMaterial({ color: 0xbcc6d2, roughness: 0.32, metalness: 0.78 });
      const matRedNismo    = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.24, metalness: 0.28 });
      const matSmoked      = new THREE.MeshStandardMaterial({
        color: 0x0f131b, roughness: 0.14, metalness: 0.56, side: THREE.DoubleSide
      });
      const matDrl         = new THREE.MeshBasicMaterial({ color: 0xf8fcff });
      const matFogRed      = new THREE.MeshBasicMaterial({ color: 0xc8141c });
      const matHeadGlass   = new THREE.MeshStandardMaterial({
        color: 0xd8f0ff, roughness: 0.05, metalness: 0.35,
        transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      });
      const matR35Glass    = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x0a263d, emissiveIntensity: 0.24,
        roughness: 0.05, metalness: 0.68,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matGlossBlack, matMatteBlk, matInteriorDk, matRedNismo, matBrightChrom, matSmoked
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep   = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // ----------------------------------------------------------------------
      // 1:1 R35 BLUEPRINT PARAMETRIC ENVELOPE
      // Length: 4,700 mm | Width: 1,895 mm (±0.9475m) | Height: 1,370 mm | WB: 2,780 mm
      // ----------------------------------------------------------------------
      const gtrHW = (z) => {
        let hw = 0.892;
        hw += 0.042 * Math.exp(-Math.pow((z - 1.41) / 0.46, 2));  // Muscular front fender (~0.934m)
        hw += 0.0555 * Math.exp(-Math.pow((z + 1.37) / 0.54, 2)); // Wide rear haunch = 0.9475m (1,895 mm!)
        hw -= 0.022 * Math.exp(-Math.pow((z - 0.04) / 0.55, 2));  // Sculpted door waist
        if (z > 1.72) hw -= 0.140 * Math.pow(clamp01((z - 1.72) / 0.42), 2.15);
        if (z < -1.76) hw -= 0.120 * Math.pow(clamp01((-1.76 - z) / 0.38), 2.10);
        return hw;
      };

      const gtrBeltY = (z, isEnd, tx = 0) => {
        if (isEnd === "front") return 0.635 + 0.018 * (tx * tx);
        if (isEnd === "rear")  return 0.905 + 0.014 * (1 - tx * tx);
        if (z >= 0.86) {
          const u = clamp01((z - 0.86) / (2.14 - 0.86));
          const base = 0.868 - 0.215 * Math.pow(u, 1.36);
          const crest = 0.028 * Math.exp(-Math.pow((z - 1.41) / 0.40, 2));
          return base + crest;
        } else if (z >= -1.72) {
          const u = clamp01((0.86 - z) / (0.86 + 1.72));
          return 0.868 + 0.068 * sstep(0, 1, u);
        } else {
          const u = clamp01((-1.72 - z) / (2.14 - 1.72));
          return 0.936 - 0.028 * Math.pow(u, 1.25);
        }
      };

      const gtrBotY = (z, isEnd) => {
        if (isEnd === "front") return 0.155;
        if (isEnd === "rear")  return 0.225;
        let y = 0.155;
        if (z > 1.92) y += 0.008 * sstep(1.92, 2.14, z);
        else if (z < -1.88) y += 0.065 * sstep(-1.88, -2.14, z);
        const df = Math.abs(z - 1.41); if (df < 0.432) y = Math.max(y, 0.330 + Math.sqrt(Math.max(0, 0.432 * 0.432 - df * df)));
        const dr = Math.abs(z + 1.37); if (dr < 0.432) y = Math.max(y, 0.330 + Math.sqrt(Math.max(0, 0.432 * 0.432 - dr * dr)));
        return y;
      };

      const gtrTopInX = (z) => {
        if (z > 0.86) return 0.725 - 0.115 * Math.pow(clamp01((z - 0.86) / 1.28), 1.35);
        if (z > -1.72) return 0.755 + 0.025 * Math.sin(clamp01((0.86 - z) / 2.58) * Math.PI);
        return 0.745 - 0.070 * Math.pow(clamp01((-1.72 - z) / 0.42), 1.35);
      };

      const hoodSurfY = (px, lz) => {
        const wz = 0.86 + lz;
        const uZ = clamp01(lz / 1.48);
        const halfHoodW = gtrTopInX(Math.min(2.14, wz)) + 0.025;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfHoodW)));
        const baseY = gtrBeltY(Math.min(2.14, wz), false) - 0.868;
        const noseBlend = sstep(0.70, 1.0, uZ);
        const camber = (0.026 * (1 - noseBlend) + 0.012 * noseBlend) * (1 - tx * tx);
        const domeW  = 0.42 - 0.10 * uZ;
        const domeH  = 0.024 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow(tx / domeW, 2));
        const ridgePos = 0.56 - 0.12 * uZ;
        const ridge = 0.008 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - ridgePos) / 0.10, 2));
        const frontTuck = -0.014 * Math.pow(noseBlend, 1.5);
        return baseY + camber + domeH + ridge + 0.004 + frontTuck;
      };

      const sideZ = [
        -2.14, -2.02, -1.90, -1.815,
        -1.802, -1.775, -1.725, -1.65, -1.56, -1.465, -1.37, -1.275, -1.18, -1.09, -1.015, -0.965, -0.938,
        -0.915, -0.64, -0.32, 0.00, 0.32, 0.62, 0.86, 0.965,
        0.978, 1.005, 1.055, 1.13, 1.22, 1.315, 1.41, 1.505, 1.60, 1.69, 1.765, 1.815, 1.842,
        1.865, 1.96, 2.06, 2.14
      ];

      // ----------------------------------------------------------------------
      // 1. SINGLE 360° WATERTIGHT SEAMLESS R35 UNIBODY HULL
      // ----------------------------------------------------------------------
      const perim = this._sampleCarPerimeter({
        zFrontStart: 2.14, zFrontTip: 2.340,
        zRearStart: -2.14, zRearTip: -2.325,
        sideZList: sideZ, hwFn: gtrHW, beltFn: gtrBeltY, botFn: gtrBotY, topInXFn: gtrTopInX,
        topYFn: (xIn, zIn, kind, tx) => {
          if (kind === "front") return 0.635 + 0.016 * (tx * tx);
          if (kind === "rear")  return 0.905 + 0.014 * (1 - tx * tx);
          return (zIn > 0.86) ? (0.868 + hoodSurfY(xIn, zIn - 0.86)) : (gtrBeltY(zIn, false) - 0.005);
        },
        creaseFn: (z, isEnd) => (!isEnd && z > -1.20 && z < 0.86
          ? { y: 0.54 + 0.20 * sstep(0.86, -1.20, z), amt: 0.014 }
          : null),
        isArchFn: (z) => (Math.abs(z - 1.41) < 0.432) || (Math.abs(z + 1.37) < 0.432),
        bulgeSide: 0.024, bulgeEnd: 0.022, nEnd: 16
      });
      chassis.add(this._buildSeamlessPerimeterHull(perim.pts, matPaint, 1.2));

      // Rolled dark inner wheel-arch lips & sleek tapered R35 front-fender blade vents!
      for (const sx of [-1, 1]) {
        for (const az of [1.41, -1.37]) {
          const archRings = [];
          const rArch = 0.432;
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1.0 - ai / 18);
            const pz = az + Math.cos(ang) * rArch;
            const py = 0.330 + Math.sin(ang) * rArch;
            const xOut = gtrHW(pz) - 0.010;
            const xIn  = xOut - 0.092;
            archRings.push([[sx * xOut, py, pz], [sx * xIn, py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matGlossBlack, sx < 0, 1.0, false));
        }

        // Authentic Tapered Trapezoidal R35 Side Fender Vent (wide at top, tapers to sharp point at bottom!)
        const ventShape = new THREE.Shape();
        ventShape.moveTo(-0.085,  0.175); // top-rear
        ventShape.lineTo( 0.045,  0.175); // top-front
        ventShape.lineTo(-0.020, -0.175); // bottom-front
        ventShape.lineTo(-0.065, -0.175); // bottom-rear
        ventShape.closePath();
        const ventGeo = new THREE.ExtrudeGeometry(ventShape, { depth: 0.016, bevelEnabled: false });
        ventGeo.rotateY(sx > 0 ? Math.PI / 2 : -Math.PI / 2);
        const sideVent = new THREE.Mesh(ventGeo, matGlossBlack);
        sideVent.position.set(sx * (gtrHW(0.86) + 0.012), 0.56, 0.86);
        chassis.add(sideVent);
        const ventBadge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.052, 0.065), matBrightChrom);
        ventBadge.position.set(sx * (gtrHW(0.84) + 0.018), 0.675, 0.835);
        chassis.add(ventBadge);
      }

      // ----------------------------------------------------------------------
      // 2. AUTHENTIC 2017+ R35 NISMO FRONT FASCIA (1:1 REFERENCE MATCH!)
      //    Continuous Mitered Carbon Arch Beam, Deep Honeycomb V-Motion Grille,
      //    Tucked Crimson Lower Ducts & Low Flush 6-LED Carbon Cheek Brake Ducts!
      {
        const nG = 12;
        // Full-height dark honeycomb trapezoidal R35 mouth proud of hull surface
        const mouthRings = [];
        for (let j = 0; j <= nG; j++) {
          const tx = -0.58 + (1.16 * j) / nG;
          const xBot = tx * perim.fCornerHW;
          const xTop = tx * 0.78 * perim.fCornerHW;
          const zB = perim.fZ(tx) + 0.025;
          const zT = perim.fZ(tx * 0.78) + 0.025;
          mouthRings.push([[xBot, 0.175, zB], [xTop, 0.562, zT]]);
        }
        chassis.add(this._buildSmoothLoft(mouthRings, matHoneycomb, false, 1.0, false));

        // Subtle dark-tinted FMIC core behind lower honeycomb mesh
        const fmicRings = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.44 + (0.88 * j) / 8;
          const xW = tx * perim.fCornerHW;
          const zF = perim.fZ(tx) + 0.026;
          fmicRings.push([[xW, 0.195, zF], [xW, 0.345, zF]]);
        }
        chassis.add(this._buildSmoothLoft(fmicRings, matFmicSilver, false, 1.0, false));
        chassis.add(this._buildSmoothLoft(fmicRings.map(r => r.map(p => [p[0], p[1], p[2] + 0.005])), matHoneycomb, false, 1.0, false));

        // Continuous Mitered Woven-Carbon Π-Arch Bumper Beam (Horizontal Bar + Smooth Tapered Side Legs!)
        // Sweeps cleanly from left splitter -> up left leg -> across center beam -> down right leg -> right splitter!
        const archPts = [
          [-0.60, 0.165, -0.53, 0.165],
          [-0.57, 0.265, -0.50, 0.265],
          [-0.54, 0.365, -0.47, 0.355],
          [-0.50, 0.445, -0.44, 0.362],
          [-0.32, 0.448, -0.32, 0.364],
          [ 0.00, 0.448,  0.00, 0.364],
          [ 0.32, 0.448,  0.32, 0.364],
          [ 0.50, 0.445,  0.44, 0.362],
          [ 0.54, 0.365,  0.47, 0.355],
          [ 0.57, 0.265,  0.50, 0.265],
          [ 0.60, 0.165,  0.53, 0.165]
        ];
        const archRings = [];
        for (let ai = 0; ai < archPts.length; ai++) {
          const [txO, yO, txI, yI] = archPts[ai];
          const xO = txO * perim.fCornerHW, zO = perim.fZ(txO) + 0.036;
          const xI = txI * perim.fCornerHW, zI = perim.fZ(txI) + 0.036;
          archRings.push([
            [xO, yO, zO - 0.022],
            [xO, yO, zO],
            [xI, yI, zI],
            [xI, yI, zI - 0.022]
          ]);
        }
        chassis.add(this._buildSmoothLoft(archRings, matGlossCarbon, true, 1.0, true));

        // Tucked Crimson-Red NISMO Inner Lower Intake Scoops (flush inside the carbon arch legs!)
        for (const sx of [-1, 1]) {
          const redScoopR = [];
          for (let ri = 0; ri <= 4; ri++) {
            const u = ri / 4;
            const y = 0.175 + u * 0.175;
            const txOut = sx * (0.525 - u * 0.055);
            const txIn  = sx * (0.485 - u * 0.055);
            const zOut = perim.fZ(txOut) + 0.030;
            const zIn  = perim.fZ(txIn)  + 0.026;
            redScoopR.push([[txOut * perim.fCornerHW, y, zOut], [txIn * perim.fCornerHW, y, zIn]]);
          }
          chassis.add(this._buildSmoothLoft(redScoopR, matRedNismo, sx > 0, 1.0, false));
        }

        // Sleek Gleaming V-Motion Chrome Upper Grille Frame
        const vCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.315, 0.556, perim.fZ(-0.42) + 0.034),
          new THREE.Vector3(-0.230, 0.460, perim.fZ(-0.30) + 0.042),
          new THREE.Vector3(-0.135, 0.450, perim.fZ(-0.18) + 0.044),
          new THREE.Vector3( 0.000, 0.448, perim.fZ( 0.00) + 0.045),
          new THREE.Vector3( 0.135, 0.450, perim.fZ( 0.18) + 0.044),
          new THREE.Vector3( 0.230, 0.460, perim.fZ( 0.30) + 0.042),
          new THREE.Vector3( 0.315, 0.556, perim.fZ( 0.42) + 0.034)
        ]);
        chassis.add(new THREE.Mesh(new THREE.TubeGeometry(vCurve, 24, 0.010, 8, false), matBrightChrom));

        // Center GT-R / PT-R Silver & Crimson Grille Emblem + Subtle Red NISMO tag
        const zEmb = perim.fZ(0) + 0.036;
        const ptrSilver = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.056, 0.012), matBrightChrom);
        ptrSilver.position.set(0, 0.512, zEmb); chassis.add(ptrSilver);
        const ptrRed = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.024, 0.014), matRedNismo);
        ptrRed.position.set(0, 0.500, zEmb + 0.002); chassis.add(ptrRed);
        const nismoTag = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.014, 0.012), matRedNismo);
        nismoTag.position.set(-0.185, 0.516, perim.fZ(-0.24) + 0.035); chassis.add(nismoTag);

        // Low, Wide, Contour-Hugging Woven-Carbon Cheek Brake Ducts tucked flush into the curved cheek!
        for (const sx of [-1, 1]) {
          const txD = sx * 0.765;
          const ductGrp = new THREE.Group();
          ductGrp.position.set(txD * perim.fCornerHW, 0.258, perim.fZ(txD) + 0.011);
          ductGrp.rotation.y = sx * 0.36;
          ductGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.160, 0.030), matGlossCarbon));
          const ductRec = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.130, 0.016), matGlossBlack);
          ductRec.position.z = 0.011; ductGrp.add(ductRec);
          for (const sy of [-0.036, -0.002]) {
            const slat = new THREE.Mesh(new THREE.BoxGeometry(0.190, 0.013, 0.022), matGlossCarbon);
            slat.position.set(0, sy, 0.015); ductGrp.add(slat);
          }
          for (let di = 0; di < 6; di++) {
            const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 10), matDrl);
            dot.rotation.x = Math.PI / 2;
            dot.position.set(-0.068 + di * 0.027, 0.040 + sx * (di - 2.5) * 0.003, 0.018);
            ductGrp.add(dot);
          }
          chassis.add(ductGrp);
        }

        // Sleek Curved Carbon-Fiber Front Chin Splitter + Thin Crimson NISMO Pinstripe!
        const lipRings = [], redRings = [];
        const nL = 18;
        for (let i = 0; i <= nL; i++) {
          const tx = -1 + (2 * i) / nL;
          const xW = tx * (perim.fCornerHW + 0.055);
          const zTip = perim.fZ(tx) + 0.052;
          const tipCurl = Math.pow(Math.max(0, Math.abs(tx) - 0.86) / 0.14, 1.5) * 0.044;
          const yL = 0.136 + tipCurl;
          lipRings.push([[xW, yL + 0.028, zTip - 0.22], [xW, yL + 0.024, zTip], [xW, yL, zTip + 0.008], [xW, yL, zTip - 0.22]]);
          redRings.push([[xW, yL + 0.014, zTip + 0.011], [xW, yL + 0.002, zTip + 0.011]]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matGlossCarbon, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(redRings, matRedNismo, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 3. 100% FLUSH SCULPTED 2017+ R35 HEADLIGHTS (ZERO FLOATING, ZERO CLIPPING!)
      //    Every station is computed directly from the exact perimeter hull surface
      //    (+6..10mm proud) with full 4-sided sealed dark housing skirts plunging
      //    into the fender/bumper so there is ZERO gap from any camera angle!
      for (const sx of [-1, 1]) {
        const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

        // Exact front-face surface helper matching _buildSeamlessPerimeterHull
        const hlFrontPt = (txAbs, yVal, zPad) => {
          const x = txAbs * perim.fCornerHW;
          const z = perim.fZ(txAbs);
          const u = clamp01((yVal - 0.155) / (0.635 + 0.018 * txAbs * txAbs - 0.155));
          const outOff = -0.042 * Math.pow(1 - u, 2.0) + 0.022 * Math.sin(u * Math.PI) - 0.022 * Math.pow(u, 3.0);
          const dL = Math.hypot(x, z) || 1;
          return [x + (x / dL) * outOff, yVal, z + (z / dL) * outOff + zPad];
        };

        // 7-station flush headlight contour: front bumper face (hi=0..1) -> corner wrap (hi=2) -> fender slope (hi=3..6)
        const p0In  = hlFrontPt(0.66, 0.548, 0.008);
        const p0Out = hlFrontPt(0.84, 0.556, 0.008);
        const p1In  = hlFrontPt(0.67, 0.608, 0.010);
        const p1Out = hlFrontPt(0.90, 0.616, 0.010);

        const hlStations = [
          // [xIn, xOut, yIn, yOut, zIn, zOut]
          [p0In[0],  p0Out[0], p0In[1],                p0Out[1],               p0In[2],  p0Out[2]], // flush lower front edge
          [p1In[0],  p1Out[0], p1In[1],                p1Out[1],               p1In[2],  p1Out[2]], // flush mid front bumper
          [0.525,    0.725,    0.654,                  0.658,                  2.208,    2.148],    // tight corner wrap (+7mm proud of shoulder)
          [0.575,    0.785,    gtrBeltY(2.06) + 0.010, gtrBeltY(2.04) + 0.004, 2.060,    2.040],    // lower fender sweep
          [0.630,    0.832,    gtrBeltY(1.94) + 0.010, gtrBeltY(1.92) + 0.004, 1.940,    1.920],    // mid fender sweep
          [0.690,    0.848,    gtrBeltY(1.83) + 0.009, gtrBeltY(1.82) + 0.003, 1.830,    1.820],    // upper fender taper
          [0.745,    0.818,    gtrBeltY(1.74) + 0.008, gtrBeltY(1.73) + 0.002, 1.740,    1.730]     // flush swept teardrop tip!
        ];

        const backRings = [], glassRings = [];
        for (let hi = 0; hi < hlStations.length; hi++) {
          const [xi, xo, yi, yo, zi, zo] = hlStations[hi];
          const xm = (xi + xo) * 0.5;
          const ym = (yi + yo) * 0.5 + (hi >= 2 ? 0.006 : 0.004);
          const zm = (zi + zo) * 0.5 + (hi <= 2 ? 0.008 : 0.003);
          backRings.push([
            [sx * xi, yi, zi],
            [sx * xm, ym, zm],
            [sx * xo, yo, zo]
          ]);
          glassRings.push([
            [sx * xi, yi + 0.004, zi + 0.004],
            [sx * xm, ym + 0.012, zm + 0.008],
            [sx * xo, yo + 0.004, zo + 0.004]
          ]);
        }
        chassis.add(this._buildSmoothLoft(backRings, matSmoked, sx < 0, 1.0, false));
        chassis.add(this._buildSmoothLoft(glassRings, matHeadGlass, sx < 0, 1.0, false));

        // 4-sided solid dark housing skirts plunging cleanly into the hull (ZERO floating from ANY angle!)
        const inWall = [], outWall = [];
        for (let hi = 0; hi < hlStations.length; hi++) {
          const pI = backRings[hi][0], pO = backRings[hi][2];
          inWall.push([pI, [pI[0] - sx * 0.015, pI[1] - 0.022, pI[2] - 0.028]]);
          outWall.push([pO, [pO[0] - sx * 0.018, pO[1] - 0.022, pO[2] - 0.028]]);
        }
        chassis.add(this._buildSmoothLoft(inWall, matGlossBlack, sx > 0, 1.0, false));
        chassis.add(this._buildSmoothLoft(outWall, matGlossBlack, sx < 0, 1.0, false));
        // Seal bottom front lip directly back into the white bumper face!
        const frontLipSeal = [
          backRings[0],
          backRings[0].map(p => [p[0] * 0.96, p[1] - 0.010, p[2] - 0.032])
        ];
        chassis.add(this._buildSmoothLoft(frontLipSeal, matGlossBlack, sx > 0, 1.0, false));

        // Slim flush dark perimeter bezel tracing the exact headlight boundary
        const bezelPts = [
          new THREE.Vector3(sx * hlStations[0][0], hlStations[0][2], hlStations[0][4] + 0.003),
          new THREE.Vector3(sx * hlStations[0][1], hlStations[0][3], hlStations[0][5] + 0.003),
          new THREE.Vector3(sx * hlStations[2][1], hlStations[2][3], hlStations[2][5] + 0.003),
          new THREE.Vector3(sx * hlStations[4][1], hlStations[4][3], hlStations[4][5] + 0.003),
          new THREE.Vector3(sx * hlStations[6][0], hlStations[6][2], hlStations[6][4] + 0.003),
          new THREE.Vector3(sx * hlStations[4][0], hlStations[4][2], hlStations[4][4] + 0.003),
          new THREE.Vector3(sx * hlStations[2][0], hlStations[2][2], hlStations[2][4] + 0.003),
          new THREE.Vector3(sx * hlStations[0][0], hlStations[0][2], hlStations[0][4] + 0.003)
        ];
        chassis.add(new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bezelPts, false), 32, 0.006, 6, false),
          matGlossBlack
        ));

        // 3 Crisp Chrome-Shrouded LED Projectors seated flush inside the smoked bowl!
        for (const [px, py, pz, pr] of [
          [0.548, 0.588, 2.244, 0.026],
          [0.625, 0.598, 2.208, 0.028],
          [0.642, 0.664, 2.138, 0.025]
        ]) {
          const shroud = new THREE.Mesh(new THREE.TorusGeometry(pr + 0.0045, 0.005, 8, 16), matBrightChrom);
          shroud.position.set(sx * px, py, pz); shroud.rotation.y = sx * 0.28; chassis.add(shroud);
          const lens = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 8), sideLensMat);
          lens.scale.set(1.0, 0.90, 0.42); lens.position.set(sx * px, py, pz); chassis.add(lens);
        }

        // Sharp Iconic Bright White R35 Lightning-Bolt LED DRL hugging the flush smoked glass!
        const drlCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.755, gtrBeltY(1.85) + 0.012, 1.850),
          new THREE.Vector3(sx * 0.742, gtrBeltY(2.03) + 0.014, 2.030),
          new THREE.Vector3(sx * 0.562, 0.662, 2.185),
          new THREE.Vector3(sx * 0.678, 0.628, 2.200),
          new THREE.Vector3(sx * 0.630, 0.566, 2.240),
          new THREE.Vector3(sx * 0.510, 0.558, 2.268)
        ]);
        chassis.add(new THREE.Mesh(new THREE.TubeGeometry(drlCurve, 26, 0.0075, 8, false), matDrl));
      }

      // 4. OPENING CURVED POWER-DOME HOOD + FLUSH NACA HOOD DUCTS
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 0.868, 0.86);
      hoodPivot.rotation.x = 0;
      {
        const matHoodUnder = new THREE.MeshStandardMaterial({ color: 0x808892, map: this._getCarbonWeaveTex(), roughness: 0.58, metalness: 0.30 });
        const hoodTopRings = [], hoodBotRings = [];
        const hZ = [0.00, 0.22, 0.46, 0.72, 0.98, 1.22, 1.46];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzBase = hZ[hi];
          const noseArc = sstep(0.55, 1.0, lzBase / 1.46);
          const topRing = [], botRing = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (perim.fZ(tx) - 0.034 - 0.86) : (lzBase - 0.145 * (tx * tx) * noseArc);
            const wz = 0.86 + lz;
            const halfHoodW = isF ? (perim.fCornerHW * 0.92) : (gtrTopInX(Math.min(2.14, wz)) + 0.042);
            const px = tx * halfHoodW;
            const yTop = isF ? ((0.635 + 0.016 * (tx * tx)) - 0.868 + 0.002) : hoodSurfY(px, lz);
            topRing.push([px, yTop, lz]);
            botRing.push([px * 0.985, yTop - 0.022, lz]);
          }
          hoodTopRings.push(topRing);
          hoodBotRings.push(botRing);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTopRings, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBotRings, matHoodUnder, true, 1.0, false));

        // Subtle flush twin R35 NACA hood ducts
        for (const sx of [-1, 1]) {
          const nacaZ = [0.36, 0.46, 0.58, 0.70];
          const nacaBezel = [], nacaMouth = [];
          for (let ni = 0; ni < nacaZ.length; ni++) {
            const lz = nacaZ[ni];
            const u = ni / (nacaZ.length - 1);
            const halfW = 0.072 * (1.0 - 0.80 * Math.pow(u, 1.15));
            const cx = sx * (0.315 - 0.020 * u);
            const yL = hoodSurfY(cx - halfW, lz), yC = hoodSurfY(cx, lz), yR = hoodSurfY(cx + halfW, lz);
            const lipH = 0.008 * (1.0 - 0.70 * u);
            nacaBezel.push([[cx - halfW, yL + 0.003, lz], [cx, yC + 0.005 + lipH, lz], [cx + halfW, yR + 0.003, lz]]);
            const inW = halfW * 0.72;
            nacaMouth.push([[cx - inW, yL + 0.005 + lipH * 0.3, lz], [cx, yC + 0.007 + lipH * 0.4, lz], [cx + inW, yR + 0.005 + lipH * 0.3, lz]]);
          }
          hoodPivot.add(this._buildSmoothLoft(nacaBezel, matGlossCarbon, false, 1.0, false));
          hoodPivot.add(this._buildSmoothLoft(nacaMouth, matGlossBlack, false, 1.0, false));
        }
      }

      // ----------------------------------------------------------------------
      // 5. SMOOTH ARCHED FASTBACK GREENHOUSE (EXACT 1,370 mm HEIGHT, ZERO HORNS,
      //    SEAMLESS CURVED CANTRAILS & BODY-COLORED C-PILLAR SAIL PANELS!)
      // ----------------------------------------------------------------------
      const gtrRoofY = (z) => {
        const u = clamp01((0.24 - z) / 1.12); // 0 at windshield top (0.24) -> 1 at rear glass top (-0.88)
        return 1.268 + 0.034 * Math.sin(u * Math.PI) - 0.012 * u; // smooth arched fastback crown!
      };
      const gtrRoofW = (z) => {
        const u = clamp01((0.24 - z) / 1.12);
        return 0.622 - 0.030 * u;
      };

      {
        // Curved Raked Windshield meeting roof front cleanly at z = 0.24, y = 1.268!
        const wsRings = [];
        const nWX = 12;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zBase = 0.88 + (0.24 - 0.88) * v;
          const yBase = 0.864 + (1.268 - 0.864) * Math.pow(v, 0.90);
          const halfW = 0.768 + (0.622 - 0.768) * v;
          const bowZ  = 0.072 * (1 - 0.35 * v);
          const ring = [];
          for (let j = 0; j <= nWX; j++) {
            const tx = -1 + (2 * j) / nWX;
            ring.push([tx * halfW, yBase + 0.024 * (1 - tx * tx), zBase + bowZ * (1 - tx * tx)]);
          }
          wsRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matR35Glass, true, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.042, 0.14), matGlossBlack);
        cowl.position.set(0, 0.866, 0.89);
        chassis.add(cowl);

        // Exposed Gloss-Carbon Doubly-Curved Arched Roof (peak y_c = 1.329m -> 1,370 mm exact!)
        const roofRings = [], headlinerRings = [];
        const rZ = [0.24, 0.04, -0.18, -0.42, -0.66, -0.88];
        const nRX = 12;
        for (let ri = 0; ri < rZ.length; ri++) {
          const z = rZ[ri], u = ri / (rZ.length - 1);
          const halfW = gtrRoofW(z), yEdge = gtrRoofY(z);
          const bowF = 0.047 * Math.pow(1 - u, 2.2);
          const ring = [], hRing = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const dome = 0.026 * (1 - tx * tx);
            const zCur = z + bowF * (1 - tx * tx);
            ring.push([tx * halfW, yEdge + dome, zCur]);
            hRing.push([tx * (halfW - 0.012), yEdge + dome - 0.022, zCur]);
          }
          roofRings.push(ring);
          headlinerRings.push(hRing);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matGlossCarbon, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headlinerRings, matInteriorDk, false, 1.0, false));

        const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.088, 4), matGlossBlack);
        sharkFin.scale.set(0.55, 1.0, 1.85);
        sharkFin.rotation.x = -0.48;
        sharkFin.position.set(0, gtrRoofY(-0.72) + 0.036, -0.72);
        chassis.add(sharkFin);
      }

      const makeCurvedTubePillar = (p0, p1, r0, r1, mat) => {
        const dir = new THREE.Vector3().subVectors(p1, p0);
        const len = dir.length();
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), mat);
        mesh.position.copy(p0).addScaledVector(dir, 0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        mesh.castShadow = true;
        return mesh;
      };

      for (const sx of [-1, 1]) {
        // Signature Gloss-Black Floating R35 A-Pillar tucked cleanly into roof header (ZERO horns!)
        chassis.add(makeCurvedTubePillar(
          new THREE.Vector3(sx * 0.762, 0.868, 0.865),
          new THREE.Vector3(sx * 0.616, 1.250, 0.258),
          0.028, 0.022, matGlossBlack
        ));

        // Smooth Curved Body-Colored Roof Cantrail Loft sharing EXACT roof edge coordinates!
        const cantRings = [];
        for (const z of [0.24, 0.04, -0.18, -0.42, -0.66, -0.88]) {
          const hw = gtrRoofW(z), yE = gtrRoofY(z);
          cantRings.push([
            [sx * (hw - 0.012), yE + 0.006, z],
            [sx * (hw + 0.016), yE - 0.002, z],
            [sx * (hw + 0.024), yE - 0.034, z]
          ]);
        }
        chassis.add(this._buildSmoothLoft(cantRings, matPaint, sx > 0, 1.0, true));

        // Slim Gloss-Black B-Pillar
        chassis.add(makeCurvedTubePillar(
          new THREE.Vector3(sx * 0.768, 0.892, -0.40),
          new THREE.Vector3(sx * gtrRoofW(-0.44), gtrRoofY(-0.44) - 0.01, -0.44),
          0.022, 0.020, matGlossBlack
        ));

        // Muscular R35 Body-Colored C-Pillar Sail Panel (OUTWARD WHITE PAINT, INWARD DARK LINER!)
        const sailRings = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8;
          const yTop = gtrRoofY(-0.88) + (0.935 - gtrRoofY(-0.88)) * Math.pow(u, 0.90);
          const zFront = -0.80 + (-1.20 - (-0.80)) * Math.pow(u, 0.82);
          const zRear  = -0.88 + (-1.76 - (-0.88)) * u;
          const xOuter = gtrRoofW(-0.88) + (0.805 - gtrRoofW(-0.88)) * Math.pow(u, 0.86);
          const xInner = 0.535 + (0.652 - 0.535) * u;
          sailRings.push([
            [sx * xOuter, yTop - 0.008, zFront],
            [sx * (xOuter + 0.010), yTop - 0.002, (zFront + zRear) * 0.5],
            [sx * (xOuter - 0.010), yTop + 0.006, zRear],
            [sx * xInner, yTop + 0.002, zRear]
          ]);
        }
        chassis.add(this._buildSmoothLoft(sailRings, matPaint, sx > 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(sailRings, matInteriorDk, sx < 0, 1.0, false));

        // Curved Side Door & Kinked Triangular Quarter Glass
        const sideGlassRings = [
          [[sx * 0.768, 0.864,  0.84], [sx * gtrRoofW(0.24),  gtrRoofY(0.24)  - 0.01,  0.24]],
          [[sx * 0.778, 0.880,  0.14], [sx * gtrRoofW(-0.04), gtrRoofY(-0.04) - 0.01, -0.04]],
          [[sx * 0.780, 0.894, -0.40], [sx * gtrRoofW(-0.44), gtrRoofY(-0.44) - 0.01, -0.44]],
          [[sx * 0.785, 0.910, -0.88], [sx * gtrRoofW(-0.80), gtrRoofY(-0.80) - 0.01, -0.80]],
          [[sx * 0.798, 0.928, -1.21], [sx * 0.745, 1.028, -1.10]]
        ];
        chassis.add(this._buildSmoothLoft(sideGlassRings, matR35Glass, sx < 0, 1.0, false));

        // Solid Dark Interior Door Cards + Engine-Bay Apron
        const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 1.72), matInteriorDk);
        doorCard.position.set(sx * 0.790, 0.54, -0.02); chassis.add(doorCard);
        const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.075, 1.05), matGlossBlack);
        armRest.position.set(sx * 0.750, 0.66, 0.08); chassis.add(armRest);
        const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.36, 0.96), matInteriorDk);
        engApron.position.set(sx * 0.66, 0.41, 1.34); chassis.add(engApron);
      }

      // Fastback Rear Glass
      {
        const rwRings = [];
        const nRX = 10;
        const yTopR = gtrRoofY(-0.88);
        for (let row = 0; row <= 4; row++) {
          const v = row / 4;
          const z = -0.88 + (-1.76 - (-0.88)) * v;
          const y = yTopR + (0.935 - yTopR) * Math.pow(v, 0.95);
          const halfW = 0.538 + (0.656 - 0.538) * v;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            ring.push([tx * halfW, y + 0.020 * (1 - tx * tx), z - 0.020 * (1 - tx * tx)]);
          }
          rwRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rwRings, matR35Glass, true, 1.0, false));
      }

      const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.68, 0.08), matInteriorDk);
      firewall.position.set(0, 0.54, 0.85); chassis.add(firewall);
      const parcelShelf = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.88), matInteriorDk);
      parcelShelf.position.set(0, 0.892, -1.36); chassis.add(parcelShelf);
      const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.68, 0.08), matInteriorDk);
      rearBulkhead.position.set(0, 0.54, -1.12); chassis.add(rearBulkhead);

      // ----------------------------------------------------------------------
      // 6. SEAMLESS CURVED REAR DECKLID, QUAD AFTERBURNER HALO TAILLIGHTS,
      //    FLUSH LICENSE PLATE POCKET & SCULPTED CARBON NISMO DIFFUSER!
      // ----------------------------------------------------------------------
      {
        const nRX = 16;
        const deckRings = [];
        const dZ = [-1.72, -1.92, -2.10, -2.29];
        for (let di = 0; di < dZ.length; di++) {
          const isLip = (di === dZ.length - 1);
          const zBase = dZ[di];
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zCurve = isLip ? (perim.rZ(tx) + 0.030) : (zBase + 0.035 * (tx * tx));
            const halfW  = isLip ? (perim.rCornerHW * 0.94) : (gtrTopInX(zBase) + 0.048);
            const yBase  = isLip ? 0.905 : gtrBeltY(zBase, false);
            ring.push([tx * halfW, yBase + 0.015 * (1 - tx * tx), zCurve]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));
      }

      // Proud, Cleanly Visible Rear License Plate Pocket + Badges (ZERO sunken plate, ZERO taillight overlap!)
      const platePocket = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.180, 0.018), matGlossBlack);
      platePocket.position.set(0, 0.585, -2.350); chassis.add(platePocket);
      const rearBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 14), matBrightChrom);
      rearBadge.rotation.x = Math.PI / 2; rearBadge.position.set(0, 0.805, -2.354); chassis.add(rearBadge);
      const rearGtrTag = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.046, 0.014), matRedNismo);
      rearGtrTag.position.set(-0.215, 0.725, -2.352); chassis.add(rearGtrTag);

      // Quad Iconic Round Afterburner Halo LED Taillights (Outer 112mm, Inner 86mm — proud & unobstructed!)
      for (const [tx, radT] of [[-0.600, 0.112], [-0.360, 0.086], [0.360, 0.086], [0.600, 0.112]]) {
        const sx = tx < 0 ? -1 : 1;
        const tMat = tx < 0 ? matTaillightL : matTaillightR;
        const tNorm = tx / perim.rCornerHW;
        const zTail = perim.rZ(tNorm) - 0.024;
        const tlGrp = new THREE.Group();
        tlGrp.position.set(tx, 0.785, zTail);
        tlGrp.rotation.y = sx * -0.14;

        const bezel = new THREE.Mesh(new THREE.CylinderGeometry(radT + 0.016, radT + 0.018, 0.048, 20), matSmoked);
        bezel.rotation.x = Math.PI / 2; tlGrp.add(bezel);
        const outerRing = new THREE.Mesh(new THREE.TorusGeometry(radT * 0.90, 0.020, 10, 22), tMat);
        outerRing.position.z = -0.024; tlGrp.add(outerRing);
        const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radT * 0.46, 0.012, 8, 16), tMat);
        innerRing.position.z = -0.022; tlGrp.add(innerRing);
        if (Math.abs(tx) < 0.5) {
          const revDot = new THREE.Mesh(new THREE.CircleGeometry(radT * 0.28, 12), matReverse);
          revDot.rotation.y = Math.PI; revDot.position.z = -0.023; tlGrp.add(revDot);
        }
        chassis.add(tlGrp);
      }

      // Full-Width Sculpted Carbon-Fiber NISMO Rear Diffuser + Arched Red NISMO Outline!
      {
        const diffRings = [];
        const nDF = 16;
        for (let j = 0; j <= nDF; j++) {
          const tx = -1 + (2 * j) / nDF;
          const xW = tx * (perim.rCornerHW + 0.012);
          const zCurve = perim.rZ(tx) - 0.012;
          diffRings.push([
            [xW, 0.20, zCurve + 0.06],
            [xW, 0.29, zCurve - 0.024],
            [xW, 0.475, zCurve - 0.012]
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffRings, matGlossCarbon, true, 1.0, true));

        const redDiffRings = [];
        for (let j = 0; j <= 18; j++) {
          const tx = -1 + (2 * j) / 18;
          const xW = tx * (perim.rCornerHW + 0.002);
          const zCurve = perim.rZ(tx) - 0.036;
          const centerArch = sstep(0.58, 0.44, Math.abs(tx));
          const yR = 0.222 + 0.205 * centerArch;
          redDiffRings.push([[xW, yR + 0.018, zCurve], [xW, yR, zCurve]]);
        }
        chassis.add(this._buildSmoothLoft(redDiffRings, matRedNismo, false, 1.0, false));

        for (const fx of [-0.29, -0.095, 0.095, 0.29]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.160, 0.22), matGlossCarbon);
          fin.position.set(fx, 0.280, -2.275); chassis.add(fin);
        }
        const fogLamp = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.030, 0.03), matFogRed);
        fogLamp.position.set(0, 0.315, -2.356); chassis.add(fogLamp);

        for (const sx of [-1, 1]) {
          const rVent = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.20, 0.110), matGlossBlack);
          rVent.position.set(sx * (gtrHW(-1.97) + 0.002), 0.34, -1.97);
          rVent.rotation.y = sx * -0.16; chassis.add(rVent);
          const rRefl = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.135, 0.022), matRedNismo);
          rRefl.position.set(sx * (gtrHW(-1.91) + 0.008), 0.65, -1.91); chassis.add(rRefl);
        }
      }

      // ----------------------------------------------------------------------
      // 7. SCULPTED CAMBERED CARBON-FIBER NISMO REAR GT WING
      // ----------------------------------------------------------------------
      {
        const wingRings = [];
        const nWX = 14;
        for (let j = 0; j <= nWX; j++) {
          const tx = -1 + (2 * j) / nWX;
          const xW = tx * 0.82;
          const yArch = 1.180 + 0.022 * (1 - tx * tx);
          const zSweep = -2.10 - 0.042 * (tx * tx);
          wingRings.push([
            [xW, yArch - 0.004, zSweep + 0.145],
            [xW, yArch + 0.022, zSweep + 0.030],
            [xW, yArch + 0.032, zSweep - 0.155],
            [xW, yArch + 0.017, zSweep - 0.155],
            [xW, yArch - 0.009, zSweep + 0.020],
            [xW, yArch - 0.004, zSweep + 0.145]
          ]);
        }
        chassis.add(this._buildSmoothLoft(wingRings, matGlossCarbon, false, 1.0, true));

        for (const sx of [-1, 1]) {
          const strut = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.285, 0.155), matGlossCarbon);
          strut.position.set(sx * 0.39, 1.045, -2.05); strut.rotation.x = -0.22; strut.castShadow = true; chassis.add(strut);
          const strutRed = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.225, 0.022), matRedNismo);
          strutRed.position.set(sx * 0.39, 1.045, -2.122); strutRed.rotation.x = -0.22; chassis.add(strutRed);

          const endp = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.155, 0.345), matGlossCarbon);
          endp.position.set(sx * 0.825, 1.180, -2.145); endp.rotation.z = sx * -0.06; chassis.add(endp);
          const endpRed = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.020, 0.335), matRedNismo);
          endpRed.position.set(sx * 0.828, 1.112, -2.145); endpRed.rotation.z = sx * -0.06; chassis.add(endpRed);
        }
      }

      // ----------------------------------------------------------------------
      // 8. SCULPTED CARBON SIDE SKIRTS, FLUSH DOOR HANDLES & AERO MIRRORS!
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.100, 0.056, 1.88), matGlossCarbon);
        skirt.position.set(sx * 0.892, 0.175, 0.02); chassis.add(skirt);
        const redSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.018, 1.88), matRedNismo);
        redSkirt.position.set(sx * 0.898, 0.152, 0.02); chassis.add(redSkirt);
        const skirtFin = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.115, 0.145), matGlossCarbon);
        skirtFin.position.set(sx * 0.935, 0.218, -0.84); skirtFin.rotation.x = 0.25; chassis.add(skirtFin);

        const dHandle = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.028, 0.145), matBrightChrom);
        dHandle.position.set(sx * (gtrHW(-0.28) + 0.012), 0.785, -0.28); chassis.add(dHandle);

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.835, 0.922, 0.56);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.032, 0.060), matGlossBlack);
        stalk.position.set(sx * 0.03, -0.022, 0); stalk.rotation.z = sx * 0.32; mGrp.add(stalk);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.084, 12, 8), matGlossBlack);
        cap.scale.set(1.36, 0.66, 0.90); cap.position.set(sx * 0.102, 0.014, -0.01); mGrp.add(cap);
        const mRed = new THREE.Mesh(new THREE.BoxGeometry(0.198, 0.017, 0.042), matRedNismo);
        mRed.position.set(sx * 0.106, 0.011, 0.048); mRed.rotation.y = sx * -0.18; mGrp.add(mRed);
        chassis.add(mGrp);
      }

      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.075, 4.18), matGlossBlack);
      floorSpine.position.set(0, 0.185, 0.01); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.075, 1.80), matGlossBlack);
      floorMid.position.set(0, 0.185, 0.02); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.26, 0.78);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("gtr_r35", { arch: "jdm",      style: "jdm_sports",     rhd: true,  beltY: 0.87, roofY: 1.32, seatZ: -0.06, yFloor: 0.44, cabW: 1.54, windZ: 0.56, windY: 1.09, windTilt: -0.94, dashDrop: 0.085, dashBack: 0.06, special: "r35_mfd" });
