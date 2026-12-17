// Auto-modularized vehicle builder: wrx (2004 Sabeeru Boxer STI (GDB))
KK.VehicleBuilder.registerCar("wrx", function(ctx) {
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
      // PHASE 2: 2004 SABEERU BOXER STI (GDB BLOBEYE WRX STI) — BLUEPRINT 1:1!
      // Length: 4,415 mm | Width: 1,740 mm | Height: 1,440 mm
      // Wheelbase: 2,540 mm (+1.305 / -1.235 m) | Track: 1,490 / 1,495 mm
      // 360° Watertight Seamless Unibody (ZERO corner/panel gaps!), Rounded Bubbly
      // Blistered GDB Fenders, Domed Arched 4-Door Roofline, Dual-Lobe "Blobeye"
      // Headlights w/ Sweeping Amber Brow, Massive Rolled-Lip STI Hood Scoop w/ Guide
      // Vanes, Body-Colored Fog Covers w/ Vertical Slits & Pink STi Decals, Tall
      // All-Painted STI Park-Bench Wing (3rd Brake Light in Lower Base!) & Iconic
      // Rounded Ruby/Clear-Crescent Blobeye Taillights!
      // ======================================================================
      plateText = "WRX-555"; roundHL = false; hlY = 0.65; hlZ = 2.12; hlSpread = 0.62;
      const w = spec.bodyWidth; // 1.740 m exact

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.36; // Deep WR Blue Pearl metallic pop!
      matPaint.side = THREE.DoubleSide;
      matPaint.needsUpdate = true;
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.18, metalness: 0.42 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x171b21, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matHoneycomb  = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20 });
      const matStiPink    = new THREE.MeshStandardMaterial({ color: 0xeb1b6c, roughness: 0.26, metalness: 0.24 });
      const matSubBlue    = new THREE.MeshStandardMaterial({ color: 0x0c2461, roughness: 0.22, metalness: 0.55 });
      const matAmber      = new THREE.MeshBasicMaterial({ color: 0xff940a });
      const matClearCres  = new THREE.MeshStandardMaterial({ color: 0xe8f1fa, roughness: 0.10, metalness: 0.45 });
      const matHeadGlass  = new THREE.MeshStandardMaterial({ color: 0xe6f5ff, roughness: 0.06, metalness: 0.28, transparent: true, opacity: 0.26, depthWrite: false });
      const matWrxGlass   = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.66, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matJetBlack, matMatteBlk, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // Blueprint GDB Plan Width (1,740 mm max): rounder, curvier blistered arches & rounder tapered nose/tail!
      const wHW = (z) => {
        let hw = 0.822;
        hw += 0.044 * Math.exp(-Math.pow((z - 1.305) / 0.40, 2)); // Pronounced rounded front GDB blister (~0.866m)
        hw += 0.048 * Math.exp(-Math.pow((z + 1.235) / 0.44, 2)); // Pronounced rounded rear GDB blister = 0.870m (1,740mm!)
        hw -= 0.016 * Math.exp(-Math.pow((z - 0.04) / 0.50, 2));  // Curvier tucked waist between wheel blisters
        if (z > 1.56) hw -= 0.145 * Math.pow(clamp01((z - 1.56) / 0.52), 2.15); // Rounder Blobeye nose corners!
        if (z < -1.58) hw -= 0.130 * Math.pow(clamp01((-1.58 - z) / 0.52), 2.10); // Rounder stubbier rear bumper!
        return hw;
      };
      // Blueprint GDB Beltline: softer curved hood dropping to rounder front nose, gentle curved hip to stubby trunk!
      const wBeltY = (z, isEnd, tx = 0) => {
        if (isEnd === "front") return 0.688 + 0.022 * (tx * tx);
        if (isEnd === "rear")  return 0.905 + 0.014 * (1 - tx * tx);
        if (z >= 0.74) {
          const u = clamp01((z - 0.74) / (2.06 - 0.74));
          return 0.865 - 0.155 * Math.pow(u, 1.48) + 0.024 * Math.exp(-Math.pow((z - 1.305) / 0.38, 2));
        } else if (z >= -1.56) {
          return 0.865 + 0.048 * sstep(0.0, 1.0, (0.74 - z) / 2.30);
        }
        return 0.913 - 0.008 * clamp01((-1.56 - z) / 0.50);
      };
      const wBotY = (z, isEnd) => {
        if (isEnd === "front") return 0.160;
        if (isEnd === "rear")  return 0.220;
        let y = 0.155;
        if (z > 1.84) y += 0.006 * sstep(1.84, 2.06, z);
        else if (z < -1.82) y += 0.065 * sstep(-1.82, -2.06, z);
        const df = Math.abs(z - 1.305); if (df < 0.376) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.376 * 0.376 - df * df)));
        const dr = Math.abs(z + 1.235); if (dr < 0.376) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.376 * 0.376 - dr * dr)));
        return y;
      };
      const wTopInX = (z) => (z > 0.74 ? (0.67 - 0.09 * Math.pow(clamp01((z - 0.74) / 1.32), 1.3)) : 0.695);
      const wHoodY = (px, lz) => {
        const wz = 0.74 + lz;
        const uZ = clamp01(lz / 1.44);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, wTopInX(Math.min(2.06, wz)) + 0.02)));
        const noseBlend = sstep(0.72, 1.0, uZ);
        // Twin smooth Blobeye hood creases flowing back from inner headlight edges (image_0a1024.jpg!)
        const crease = 0.008 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - 0.62) / 0.12, 2));
        return (wBeltY(Math.min(2.06, wz), false) - 0.865) + (0.026 * (1 - noseBlend) + 0.014 * noseBlend) * (1 - tx * tx) + crease - 0.012 * Math.pow(noseBlend, 1.5);
      };

      const sideZ = [
        -2.06, -1.92, -1.76, -1.62,
        -1.611, -1.575, -1.515, -1.440, -1.345, -1.235, -1.125, -1.030, -0.955, -0.895, -0.859,
        -0.835, -0.48, -0.10, 0.28, 0.60, 0.74, 0.90,
        0.929, 0.965, 1.022, 1.100, 1.195, 1.305, 1.415, 1.510, 1.588, 1.645, 1.681,
        1.71, 1.84, 1.96, 2.06
      ];

      // 1. SINGLE 360° WATERTIGHT SEAMLESS GDB BLOBEYE UNIBODY HULL (ZERO PANEL GAPS!)
      //    Full rounded barrel-sided flanks (`bulgeSide = 0.036`) — distinctly curvier than the crisp Evo IX!
      const perim = this._sampleCarPerimeter({
        zFrontStart: 2.06, zFrontTip: 2.208,
        zRearStart: -2.06, zRearTip: -2.208,
        sideZList: sideZ, hwFn: wHW, beltFn: wBeltY, botFn: wBotY, topInXFn: wTopInX,
        topYFn: (xIn, zIn, kind, tx) => {
          if (kind === "front") return 0.688 + 0.020 * (tx * tx);
          if (kind === "rear")  return 0.905 + 0.014 * (1 - tx * tx);
          return (zIn > 0.74) ? (0.865 + wHoodY(xIn, zIn - 0.74)) : (wBeltY(zIn, false) - 0.006);
        },
        // Subtle lower door rub-strip character line (NOT the Evo's high razor beltline!)
        creaseFn: (z, isEnd) => (!isEnd && z > -0.85 && z < 0.85 ? { y: 0.44, amt: 0.009 } : null),
        isArchFn: (z) => (Math.abs(z - 1.305) < 0.376) || (Math.abs(z + 1.235) < 0.376),
        bulgeSide: 0.036, bulgeEnd: 0.028, nEnd: 14
      });
      chassis.add(this._buildSeamlessPerimeterHull(perim.pts, matPaint, 1.2));

      // Rolled dark inner arches, sculpted flared STI side skirts, rounded handles, side markers & rounded mirrors!
      for (const sx of [-1, 1]) {
        for (const az of [1.305, -1.235]) {
          const aRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * 0.376, py = 0.295 + Math.sin(ang) * 0.376;
            const xO = wHW(pz) - 0.010;
            aRings.push([[sx * xO, py, pz], [sx * (xO - 0.086), py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aRings, matJetBlack, sx < 0, 1.0, false));
        }
        // Sculpted STI aero side skirt w/ rear flare kick ahead of rear wheel (image_0a1004.png!)
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.082, 1.72), matPaint);
        skirt.position.set(sx * 0.830, 0.188, 0.035); chassis.add(skirt);
        // Front lower bumper corner aero winglet/spat (image_0a1024.jpg!)
        const fSpat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.048, 0.32), matPaint);
        fSpat.position.set(sx * (wHW(1.88) + 0.015), 0.175, 1.88);
        fSpat.rotation.y = sx * 0.14; chassis.add(fSpat);

        for (const hz of [0.06, -0.66]) {
          const dh = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.032, 0.125), matPaint);
          dh.position.set(sx * (wHW(hz) + 0.016), 0.780, hz); chassis.add(dh);
        }
        const sMark = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.024, 0.052), matClearCres);
        sMark.position.set(sx * (wHW(0.84) + 0.012), 0.67, 0.84); chassis.add(sMark);

        // Rounded oval Subaru wing mirror (image_0a1024.jpg!)
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.76, 0.915, 0.45);
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.030, 0.055), matJetBlack);
        st.position.set(sx * 0.022, -0.020, 0); st.rotation.z = sx * 0.32; mGrp.add(st);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 8), matPaint);
        cap.scale.set(1.36, 0.76, 0.94); cap.position.set(sx * 0.095, 0.015, -0.01); mGrp.add(cap);
        chassis.add(mGrp);
      }

      // 2. UNMISTAKABLE 2004 BLOBEYE FRONT FASCIA (image_0a1024.jpg!):
      //    Rounded-Trapezoid Black Mesh Grille w/ Blue Subaru Oval & Pink STi Tag,
      //    Wide Rectangular Lower Bumper Intake, Recessed WR Blue Fog Covers w/ Vertical Air Slits & Pink STi Decals,
      //    & Iconic Dual-Lobe "Blobeye" Headlights w/ Sweeping Amber Turn Brow!
      {
        // Upper Rounded-Trapezoid Black Mesh WRX Grille
        const hiG = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.44 + (0.88 * j) / 8;
          const xW = tx * perim.fCornerHW, zG = perim.fZ(tx) + 0.028;
          const topDrop = Math.pow(Math.abs(tx) / 0.44, 2.0) * 0.016;
          hiG.push([[xW, 0.505, zG + 0.002], [xW, 0.630 - topDrop, zG]]);
        }
        chassis.add(this._buildSmoothLoft(hiG, matHoneycomb, false, 1.0, false));
        // Blue-backed Pleiades Oval Emblem w/ Chrome Rim + Cherry-Blossom Pink STi Grille Tag!
        const subRim = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.014, 16), matChrome);
        subRim.scale.set(1.38, 1.0, 0.78); subRim.rotation.x = Math.PI / 2;
        subRim.position.set(0, 0.568, 2.238); chassis.add(subRim);
        const subFace = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.016, 16), matSubBlue);
        subFace.scale.set(1.36, 1.0, 0.76); subFace.rotation.x = Math.PI / 2;
        subFace.position.set(0, 0.568, 2.240); chassis.add(subFace);
        const stiTag = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.028, 0.016), matStiPink);
        stiTag.position.set(-0.21, 0.565, 2.230); chassis.add(stiTag);

        // Wide Lower Rectangular Bumper Radiator Grille + Horizontal Crossbar + Upper Plate Tab
        const loG = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.48 + (0.96 * j) / 8;
          const xW = tx * perim.fCornerHW, zG = perim.fZ(tx) + 0.028;
          loG.push([[xW, 0.215, zG], [xW, 0.395, zG]]);
        }
        chassis.add(this._buildSmoothLoft(loG, matHoneycomb, false, 1.0, false));
        const loSlat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.016, 0.025), matJetBlack);
        loSlat.position.set(0, 0.305, 2.242); chassis.add(loSlat);

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          // Iconic Recessed WR Blue Square Fog-Light Cover w/ Vertical Inner Black Air Slit + Pink STi Decal!
          const txF = sx * 0.74;
          const fGrp = new THREE.Group();
          fGrp.position.set(txF * perim.fCornerHW, 0.315, perim.fZ(txF) + 0.022);
          fGrp.rotation.y = sx * 0.22;
          fGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.175, 0.022), matJetBlack));
          const fCov = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.158, 0.026), matPaint);
          fCov.position.z = 0.004; fGrp.add(fCov);
          const fSlit = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.135, 0.030), matJetBlack);
          fSlit.position.set(sx * -0.078, 0, 0.006); fGrp.add(fSlit);
          const fDecal = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.028, 0.030), matStiPink);
          fDecal.position.set(sx * 0.022, 0.015, 0.007); fGrp.add(fDecal);
          chassis.add(fGrp);

          // UNMISTAKABLE 2004 DUAL-LOBE "BLOBEYE" HEADLIGHT CLUSTER (image_0a1024.jpg!):
          // Distinct circular inner high-beam bulge + larger outer projector + sweeping amber brow!
          const txH = sx * 0.74;
          const hlGrp = new THREE.Group();
          hlGrp.position.set(txH * perim.fCornerHW, 0.590, perim.fZ(txH) + 0.026);
          hlGrp.rotation.set(0.06, sx * 0.26, 0);

          // Sculpted Peanut / Blobeye Dual-Lobe Outer Silhouette Housing!
          const blobShape = new THREE.Shape();
          blobShape.absarc(sx * -0.088, -0.022, 0.068, 0, Math.PI * 2, false); // iconic inner round Blobeye bulge!
          const innerLobe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.042, 18), matJetBlack);
          innerLobe.rotation.x = Math.PI / 2; innerLobe.position.set(sx * -0.085, -0.018, 0); hlGrp.add(innerLobe);
          const outerLobe = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.044, 20), matJetBlack);
          outerLobe.scale.set(1.18, 1.0, 1.0); outerLobe.rotation.x = Math.PI / 2; outerLobe.position.set(sx * 0.045, 0.004, 0); hlGrp.add(outerLobe);

          // Chrome inner reflector dishes + dual glowing projectors!
          const inRef = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.022, 16), matChrome);
          inRef.rotation.x = Math.PI / 2; inRef.position.set(sx * -0.085, -0.018, 0.016); hlGrp.add(inRef);
          const inBulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 8), sideLensMat);
          inBulb.scale.set(1, 1, 0.55); inBulb.position.set(sx * -0.085, -0.018, 0.024); hlGrp.add(inBulb);

          const outRef = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.024, 16), matChrome);
          outRef.rotation.x = Math.PI / 2; outRef.position.set(sx * 0.032, -0.008, 0.016); hlGrp.add(outRef);
          const outBulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 8), sideLensMat);
          outBulb.scale.set(1, 1, 0.55); outBulb.position.set(sx * 0.032, -0.008, 0.026); hlGrp.add(outBulb);

          // Signature Sweeping Amber Blobeye Top-Outer Turn-Signal Brow!
          const ambBrow = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.038, 0.028), matAmber);
          ambBrow.position.set(sx * 0.068, 0.052, 0.020); ambBrow.rotation.z = sx * -0.26; hlGrp.add(ambBrow);
          const ambSide = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.092, 0.028), matBlinker);
          ambSide.position.set(sx * 0.125, 0.002, 0.018); hlGrp.add(ambSide);

          // Clear curved protective polycarbonate lens
          const lensCov = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.024, 20), matHeadGlass);
          lensCov.scale.set(1.65, 1.0, 0.96); lensCov.rotation.x = Math.PI / 2;
          lensCov.position.set(sx * 0.005, 0.0, 0.026); hlGrp.add(lensCov);
          chassis.add(hlGrp);
        }
      }

      // 3. OPENING CURVED BLOBEYE HOOD (SEALED TO SEAMLESS HULL) + MASSIVE ROLLED-LIP STI HOOD SCOOP!
      hoodPivot.position.set(0, 0.865, 0.74);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.22, 0.46, 0.70, 0.94, 1.18, 1.43];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.52, 1.0, lzB / 1.43);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (perim.fZ(tx) - 0.032 - 0.74) : (lzB - 0.138 * (tx * tx) * noseArc);
            const wz = 0.74 + lz;
            const hw = isF ? (perim.fCornerHW * 0.94) : (wTopInX(Math.min(2.06, wz)) + 0.045);
            const px = tx * hw;
            const yT = isF ? (0.688 + 0.020 * (tx * tx) - 0.865 + 0.002) : wHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.022, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));

        // ICONIC MASSIVE 2004 STI TOP-MOUNT INTERCOOLER HOOD SCOOP (Tall, Rolled-Lip, Wide w/ Vertical Vanes — image_0a1024.jpg!)
        const scRings = [];
        const scZ = [0.16, 0.30, 0.48, 0.66, 0.82, 0.90];
        for (let si = 0; si < scZ.length; si++) {
          const lz = scZ[si];
          const u = si / (scZ.length - 1);
          const rise = (si === scZ.length - 1) ? 0.118 : (0.132 * Math.pow(u, 0.78)); // tall rounded STI mailbox scoop!
          const hwS = 0.245 + 0.082 * Math.pow(u, 0.85);
          const ring = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const px = tx * hwS;
            // Broad flat-arched rounded crown matching image_0a1024.jpg!
            const arch = Math.pow(Math.max(0.04, 1 - Math.pow(Math.abs(tx), 2.8)), 0.55);
            ring.push([px, wHoodY(px, lz) + rise * arch, lz]);
          }
          scRings.push(ring);
        }
        hoodPivot.add(this._buildSmoothLoft(scRings, matPaint, false, 1.0, true));

        // Open dark honeycomb scoop mouth + 4 vertical internal airflow splitter vanes (image_0a101f.png!)
        const scMouthY = wHoodY(0, 0.88) + 0.056;
        const scMouth = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.095, 0.055), matHoneycomb);
        scMouth.position.set(0, scMouthY, 0.875); hoodPivot.add(scMouth);
        for (const vx of [-0.18, -0.06, 0.06, 0.18]) {
          const vane = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.090, 0.065), matJetBlack);
          vane.position.set(vx, scMouthY, 0.882); hoodPivot.add(vane);
        }
      }

      // 4. ARCHED, DOMED 4-DOOR GDB FRAMELESS-STYLE GREENHOUSE (EXACT 1,440 mm HEIGHT -> roof_yc = 1.407 m!)
      //    Noticeably rounder, more curved roof arc & rounder C-pillar than the angular Evo IX!
      const wRoofY = (z) => {
        const u = clamp01((0.26 - z) / 1.14);
        return 1.355 + 0.052 * Math.sin(u * Math.PI); // Pronounced arched Subaru dome peak 1.407m!
      };
      const wRoofW = (z) => 0.595 - 0.032 * Math.abs(clamp01((0.26 - z) / 1.14) - 0.48);
      {
        const wsRings = [], rwRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.77 + (0.26 - 0.77) * v, yW = 0.860 + (1.355 - 0.860) * Math.pow(v, 0.88), hwW = 0.715 + (0.588 - 0.715) * v;
          const zR = -0.88 + (-1.58 - (-0.88)) * v, yR = 1.355 + (0.913 - 1.355) * Math.pow(v, 0.90), hwR = 0.585 + (0.710 - 0.585) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            rW.push([tx * hwW, yW + 0.022 * (1 - tx * tx), zW + 0.072 * (1 - tx * tx)]);
            rR.push([tx * hwR, yR + 0.022 * (1 - tx * tx), zR - 0.042 * (1 - tx * tx)]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matWrxGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matWrxGlass, true, 1.0, false));
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.036, 0.13), matJetBlack); cowl.position.set(0, 0.865, 0.77); chassis.add(cowl);

        for (const z of [0.26, 0.06, -0.14, -0.34, -0.54, -0.72, -0.88]) {
          const hw = wRoofW(z), yE = wRoofY(z), rT = [], rH = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const d = 0.024 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, z]); rH.push([tx * (hw - 0.012), yE + d - 0.022, z]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));
      }

      const makeWrxP = (p0, p1, r, mat) => {
        const d = new THREE.Vector3().subVectors(p1, p0);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
        m.position.copy(p0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        m.castShadow = true; return m;
      };
      for (const sx of [-1, 1]) {
        chassis.add(makeWrxP(new THREE.Vector3(sx * 0.715, 0.865, 0.755), new THREE.Vector3(sx * 0.588, 1.355, 0.260), 0.031, matPaint));
        // Smooth multi-segment curved GDB roof side arch!
        const rPts = [0.26, 0.00, -0.28, -0.58, -0.88];
        for (let ri = 0; ri < rPts.length - 1; ri++) {
          const z0 = rPts[ri], z1 = rPts[ri + 1];
          chassis.add(makeWrxP(new THREE.Vector3(sx * wRoofW(z0), wRoofY(z0), z0), new THREE.Vector3(sx * wRoofW(z1), wRoofY(z1), z1), 0.031, matPaint));
        }
        chassis.add(makeWrxP(new THREE.Vector3(sx * 0.728, 0.882, -0.22), new THREE.Vector3(sx * 0.595, 1.404, -0.26), 0.025, matJetBlack));
        // Rounded swooping GDB C-pillar sail framing the rounded rear door window (image_0a1004.png!)
        const cS = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8;
          const yS = 1.355 + (0.913 - 1.355) * Math.pow(u, 0.92);
          const zF = -0.74 + (-1.18 - (-0.74)) * Math.pow(u, 0.76); // curves roundly back around rear door window!
          const zR = -0.88 + (-1.58 - (-0.88)) * u;
          const xO = 0.585 + (0.735 - 0.585) * Math.pow(u, 0.88);
          cS.push([[sx * xO, yS, zF], [sx * (xO + 0.010), yS, (zF + zR) * 0.5], [sx * (xO - 0.010), yS, zR]]);
        }
        chassis.add(this._buildSmoothLoft(cS, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cS, matInteriorDk, sx > 0, 1.0, false));
        const sg = [
          [[sx * 0.718, 0.865,  0.74], [sx * 0.588, 1.355,  0.26]],
          [[sx * 0.725, 0.878,  0.02], [sx * 0.595, 1.398, -0.02]],
          [[sx * 0.728, 0.886, -0.24], [sx * 0.595, 1.404, -0.28]],
          [[sx * 0.735, 0.902, -1.14], [sx * 0.588, 1.355, -0.74]]
        ];
        chassis.add(this._buildSmoothLoft(sg, matWrxGlass, sx < 0, 1.0, false));
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 1.62), matInteriorDk);
        dc.position.set(sx * 0.73, 0.54, 0.03); chassis.add(dc);
      }
      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.66, 0.08), matInteriorDk); fw.position.set(0, 0.54, 0.74); chassis.add(fw);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.66, 0.08), matInteriorDk); rb.position.set(0, 0.54, -1.04); chassis.add(rb);
      const ps = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.05, 0.64), matInteriorDk); ps.position.set(0, 0.89, -1.28); chassis.add(ps);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.065, 3.92), matMatteBlk); floorSpine.position.set(0, 0.17, 0.0); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.065, 1.64), matMatteBlk); floorMid.position.set(0, 0.17, 0.04); chassis.add(floorMid);

      // 5. SEAMLESS STUBBY GDB TRUNK, ALL-BLUE STI "PARK-BENCH" BOX WING (3RD BRAKE IN LOWER BASE!)
      //    & UNMISTAKABLE ROUNDED BLOBEYE RUBY/CLEAR-CRESCENT TAILLIGHTS (image_0a12cb.jpg!)
      {
        const nRX = 16;
        const deckRings = [];
        for (let di = 0; di < 4; di++) {
          const zB = [-1.56, -1.76, -1.94, -2.16][di];
          const isLip = (di === 3);
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zC = isLip ? (perim.rZ(tx) + 0.032) : (zB + 0.042 * (tx * tx));
            const hw = isLip ? (perim.rCornerHW * 0.94) : (wTopInX(zB) + 0.045);
            const yB = isLip ? 0.905 : wBeltY(zB, false);
            ring.push([tx * hw, yB + 0.015 * (1 - tx * tx), zC]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Recessed Rear License Plate Pocket + Subtle Chrome "SUBARU" Trunk Bar + WRX & Pink STi Badges!
        const pBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.03), matJetBlack);
        pBox.position.set(0, 0.455, -2.216); chassis.add(pBox);
        const subBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.012), matChrome);
        subBar.position.set(0, 0.790, -2.228); chassis.add(subBar);
        const wrxBadge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.026, 0.012), matChrome);
        wrxBadge.position.set(0.28, 0.720, -2.222); chassis.add(wrxBadge);
        const stiRearBadge = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.026, 0.012), matStiPink);
        stiRearBadge.position.set(-0.28, 0.720, -2.222); chassis.add(stiRearBadge);

        // UNMISTAKABLE 2004 BLOBEYE ROUNDED RUBY TAILLIGHTS w/ LOWER INNER CIRCLE BUMP & UPPER CLEAR CRESCENT!
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const txT = sx * 0.72;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(txT * perim.rCornerHW, 0.775, perim.rZ(txT) - 0.022);
          tlGrp.rotation.y = sx * -0.18;

          // Rounded ruby main lens body
          const mainShape = new THREE.Shape();
          mainShape.moveTo(-0.18, -0.068);
          mainShape.lineTo( 0.18, -0.068);
          mainShape.quadraticCurveTo(0.20, 0.04, 0.14, 0.082);
          mainShape.quadraticCurveTo(0.00, 0.095, -0.14, 0.082);
          mainShape.quadraticCurveTo(-0.20, 0.04, -0.18, -0.068);
          const tlGeo = new THREE.ExtrudeGeometry(mainShape, { depth: 0.032, bevelEnabled: false });
          tlGeo.translate(0, 0, -0.016);
          tlGrp.add(new THREE.Mesh(tlGeo, tMat));

          // Signature Blobeye Circular Lower-Inner Ruby Bulge dipping down into the bumper (image_0a12cb.jpg!)
          const bump = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.034, 16), tMat);
          bump.rotation.x = Math.PI / 2; bump.position.set(sx * -0.115, -0.045, -0.002); tlGrp.add(bump);

          // Upper Clear/White Reverse & Turn-Signal Crescent Strip along top of lens!
          const revC = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.044, 0.016), matReverse);
          revC.position.set(sx * 0.015, 0.042, -0.014); revC.rotation.z = sx * -0.08; tlGrp.add(revC);
          chassis.add(tlGrp);
        }

        // ICONIC ALL-BODY-COLORED 2004 STI "PARK-BENCH" BOX WING (image_0a12cb.jpg & image_0a1004.png!):
        // Full-width sculpted lower deck base (w/ embedded slim LED 3rd brake light!) + thick upright box pillars + thick top blade!
        const wingBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.052, 0.23), matPaint);
        wingBase.position.set(0, 0.918, -2.01); wingBase.castShadow = true; chassis.add(wingBase);
        // Slim glowing red 3rd brake light embedded in the LOWER wing base (exact STI signature!)
        const sti3rd = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.020, 0.022), matTaillightL);
        sti3rd.position.set(0, 0.922, -2.130); chassis.add(sti3rd);

        // Thick sculpted WR Blue top wing airfoil blade (all body-colored, NOT black carbon!)
        const stiTopBlade = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.058, 0.25), matPaint);
        stiTopBlade.position.set(0, 1.272, -1.97); stiTopBlade.rotation.x = 0.04; stiTopBlade.castShadow = true; chassis.add(stiTopBlade);

        for (const sx of [-1, 1]) {
          // Thick slightly forward-slanted trapezoidal WR Blue side pillars planted solidly into wingBase!
          const pShape = new THREE.Shape();
          pShape.moveTo(-0.14, 0.00);
          pShape.lineTo( 0.14, 0.00);
          pShape.lineTo( 0.18, 0.37);
          pShape.lineTo(-0.08, 0.37);
          pShape.closePath();
          const pGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.068, bevelEnabled: true, bevelThickness: 0.010, bevelSize: 0.010, bevelSegments: 2 });
          pGeo.translate(0, 0, -0.034);
          pGeo.rotateY(Math.PI / 2);
          const pil = new THREE.Mesh(pGeo, matPaint);
          pil.position.set(sx * 0.650, 0.915, -2.00);
          pil.castShadow = true;
          chassis.add(pil);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.23, 0.72);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("wrx", { arch: "jdm",      style: "jdm_sports",     rhd: true,  beltY: 0.86, roofY: 1.38, seatZ: -0.04, yFloor: 0.44, cabW: 1.44, windZ: 0.58, windY: 1.12, windTilt: -0.82, dashDrop: 0.075, dashBack: 0.06 });
