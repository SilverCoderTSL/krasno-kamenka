// Auto-modularized vehicle builder: komodo_std, komodo_recon, komodo_turret (DT Trindad Komodo 4x4 (Standard APC))
KK.VehicleBuilder.registerCar(["komodo_std","komodo_recon","komodo_turret"], function(ctx) {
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
      plateText = vehicleId === "komodo_recon" ? "KMD-RCN" : (vehicleId === "komodo_turret" ? "KMD-30" : "KOMODO");
      roundHL = false; hlY = 1.14; hlZ = spec.bodyLen * 0.485; hlSpread = 0.72;

      // 1. PROCEDURAL TNI-AD TROPIKAN JUNGLE CAMO + MERAH-PUTIH INSIGNIA TEXTURES!
      const makeTniCamoTex = (mode = "hull") => {
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
        const ctx = cv.getContext("2d");
        // Base TNI-AD tropical olive drab
        ctx.fillStyle = "#3f4e34"; ctx.fillRect(0, 0, 512, 256);
        const blobs = [
          { col: "#253121", pts: [[0,0],[165,0],[125,115],[15,135],[0,80]] },
          { col: "#584832", pts: [[140,0],[310,0],[275,95],[175,115],[120,65]] },
          { col: "#1c221b", pts: [[295,0],[440,0],[410,120],[280,105]] },
          { col: "#4a5d3d", pts: [[400,0],[512,0],[512,135],[390,115]] },
          { col: "#54442e", pts: [[25,120],[185,105],[195,256],[0,256]] },
          { col: "#243020", pts: [[180,100],[365,92],[345,256],[165,256]] },
          { col: "#1a2019", pts: [[340,105],[512,95],[512,256],[330,256]] },
          { col: "#61734d", pts: [[95,45],[195,58],[160,155],[75,135]] },
          { col: "#2c3a25", pts: [[290,45],[425,35],[405,145],[290,130]] }
        ];
        for (const p of blobs) {
          ctx.fillStyle = p.col; ctx.beginPath();
          ctx.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let k = 1; k < p.pts.length; k++) ctx.lineTo(p.pts[k][0], p.pts[k][1]);
          ctx.closePath(); ctx.fill();
        }
        // Subtle welded armor plate seams & bolt rivet rows
        ctx.strokeStyle = "rgba(12, 16, 12, 0.42)"; ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, 504, 248);
        ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 256); ctx.moveTo(0, 128); ctx.lineTo(512, 128); ctx.stroke();
        ctx.fillStyle = "rgba(18, 22, 18, 0.55)";
        for (let rx = 18; rx < 500; rx += 26) {
          ctx.fillRect(rx, 10, 4, 4); ctx.fillRect(rx, 242, 4, 4);
        }
        if (mode === "insignia") {
          // Tropikan Merah-Putih Tactical Flag + TNI-AD KOMODO Stencil!
          ctx.fillStyle = "#d62828"; ctx.fillRect(28, 84, 72, 24);
          ctx.fillStyle = "#f4f6f8"; ctx.fillRect(28, 108, 72, 24);
          ctx.strokeStyle = "#121512"; ctx.lineWidth = 3; ctx.strokeRect(28, 84, 72, 48);
          ctx.fillStyle = "#e8ece6"; ctx.font = "900 32px monospace"; ctx.textAlign = "left";
          ctx.fillText("TNI-AD", 118, 114);
          ctx.fillStyle = "#ffd166"; ctx.font = "bold 20px monospace";
          ctx.fillText("PT PINDAD ââ‚¬¢ KOMODO 4x4", 118, 144);
          ctx.fillStyle = "#d8e2d8"; ctx.font = "bold 16px monospace";
          ctx.fillText(vehicleId === "komodo_recon" ? "RECON-04" : (vehicleId === "komodo_turret" ? "CPWS-30" : "APC-01"), 385, 112);
        }
        const tex = new THREE.CanvasTexture(cv);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
      };

      const matCamo    = new THREE.MeshStandardMaterial({ map: makeTniCamoTex("hull"), color: basePaintColor.clone().lerp(new THREE.Color(0xffffff), 0.72), roughness: 0.76, metalness: 0.16, side: THREE.DoubleSide });
      const matInsig   = new THREE.MeshStandardMaterial({ map: makeTniCamoTex("insignia"), roughness: 0.74, metalness: 0.14, side: THREE.DoubleSide });
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1e221d, roughness: 0.80, metalness: 0.42, side: THREE.DoubleSide });
      const matArmorMd = new THREE.MeshStandardMaterial({ color: 0x2e3729, roughness: 0.74, metalness: 0.24, side: THREE.DoubleSide });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x3b4248, roughness: 0.42, metalness: 0.76 });
      const matBrass   = new THREE.MeshStandardMaterial({ color: 0xd4a437, roughness: 0.36, metalness: 0.80 });
      const matLens    = new THREE.MeshStandardMaterial({ color: 0x183c52, emissive: 0x0b4b69, emissiveIntensity: 0.65, roughness: 0.12, metalness: 0.82 });
      const matGoldOpt = new THREE.MeshStandardMaterial({ color: 0xd99b26, emissive: 0x5c3804, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.85 });
      const matGlass   = new THREE.MeshLambertMaterial({ color: 0x7aa4be, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
      const matRedShk  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.48, metalness: 0.45 });
      const matNet     = new THREE.MeshStandardMaterial({ color: 0x384d2c, roughness: 0.96 });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matCamo, matInsig, matArmorDk, matArmorMd, matSteel, matRubber);

      const hl = spec.bodyLen * 0.5;   // 2.825m (std/turret) or 2.75m (recon)
      const hw = spec.bodyWidth * 0.5; // 1.125m (std/turret) or 1.15m (recon)
      const roofY = spec.bodyHeight;   // Exact 2.15m (std/turret) or 2.20m (recon)

      // 2. TRUE V-SHAPED MINE-RESISTANT UNDERBELLY HULL (0.44m exact ground clearance!)
      const bellyVerts = [
        [-0.48, 0.44,  1.65], [ 0.48, 0.44,  1.65],
        [-0.48, 0.44, -2.05], [ 0.48, 0.44, -2.05],
        [-0.92, 0.88,  1.65], [ 0.92, 0.88,  1.65],
        [-0.96, 0.88, -2.25], [ 0.96, 0.88, -2.25]
      ];
      const bellyFaces = [[0,1,3,2],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]];
      chassis.add(this._buildFacetedMesh(bellyVerts, bellyFaces, matArmorDk, 0.35));

      // 3. ICONIC SCULPTED TAPERED ARMORED NOSE / HOOD (Narrows forward like real Komodo / Sherpa!)
      const noseZ = hl - 0.10;
      const cowlZ = 1.24;
      const hoodVerts = [
        // Lower apron (y = 0.86)
        [-0.72, 0.86, noseZ], [ 0.72, 0.86, noseZ],
        [-0.96, 0.88, cowlZ], [ 0.96, 0.88, cowlZ],
        // Upper shoulder chine (y = 1.32 front -> 1.48 cowl)
        [-0.66, 1.30, noseZ - 0.08], [ 0.66, 1.30, noseZ - 0.08],
        [-0.92, 1.48, cowlZ],        [ 0.92, 1.48, cowlZ],
        // Raised central armored power-bulge ridge on hood
        [-0.42, 1.36, noseZ - 0.14], [ 0.42, 1.36, noseZ - 0.14],
        [-0.56, 1.54, cowlZ],        [ 0.56, 1.54, cowlZ]
      ];
      const hoodFaces = [
        [0,1,5,4], [4,5,9,8],
        [0,4,6,2], [1,3,7,5],
        [4,8,10,6], [5,7,11,9],
        [8,9,11,10]
      ];
      chassis.add(this._buildFacetedMesh(hoodVerts, hoodFaces, matCamo, 0.32));

      // Slatted armored radiator grille + recessed dual LED headlights inside protective brush guards!
      const grBox = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.34, 0.10), matArmorDk);
      grBox.position.set(0, 1.12, noseZ - 0.02); chassis.add(grBox);
      for (let sl = 0; sl < 5; sl++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.026, 0.13), matSteel);
        slat.position.set(0, 1.00 + sl * 0.062, noseZ + 0.01); chassis.add(slat);
      }
      // Hood armored cooling louver pods + twin black hood latches
      for (const sx of [-0.50, 0.50]) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.68), matArmorDk);
        vent.position.set(sx, 1.46, cowlZ + 0.62); vent.rotation.x = 0.10; vent.rotation.z = -sx * 0.20; chassis.add(vent);
        const hlCage = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.14), matArmorDk);
        hlCage.position.set(sx * 1.44, 1.14, noseZ - 0.02); chassis.add(hlCage);
      }

      // 4. FACETED TUMBLEHOME ARMORED CABIN (Wide angular waist -> sloped inward ballistic upper walls!)
      const rearZ = -hl + 0.12;
      const cabVerts = [
        // Lower waist skirt (y = 0.88)
        [-0.98, 0.88, cowlZ],        [ 0.98, 0.88, cowlZ],
        [-1.04, 0.88, rearZ + 0.06], [ 1.04, 0.88, rearZ + 0.06],
        // Widest angled armor chine / beltline (y = 1.48)
        [-1.06, 1.48, cowlZ],        [ 1.06, 1.48, cowlZ],
        [-1.08, 1.48, rearZ],        [ 1.08, 1.48, rearZ],
        // Tumblehome inward-canted roof edge (y = roofY = 2.15m / 2.20m)
        [-0.86, roofY, 0.72],        [ 0.86, roofY, 0.72],
        [-0.90, roofY, rearZ + 0.24],[ 0.90, roofY, rearZ + 0.24]
      ];
      const cabFaces = [
        // Lower outward-flared armor sides
        [0,4,6,2], [1,3,7,5],
        // Upper inward-sloped tumblehome ballistic sides
        [4,8,10,6], [5,7,11,9],
        // Rear sloped armored bulkhead
        [2,6,7,3], [6,10,11,7],
        // Armored roof deck
        [8,9,11,10],
        // Front cowl closure (below windshield)
        [0,1,5,4]
      ];
      chassis.add(this._buildFacetedMesh(cabVerts, cabFaces, matCamo, 0.28));

      // Split Sloped Armored Windshield Frame + Thick Ballistic Glass + Twin Wipers!
      const wCenterY = (1.48 + roofY) * 0.5;
      const wCenterZ = (cowlZ + 0.72) * 0.5;
      const wSlope = Math.atan2(cowlZ - 0.72, roofY - 1.48);
      // v15.4.2 HOLLOW SEE-THROUGH ARMORED WINDSHIELD FRAME (Clear 1st-Person Cockpit POV!)
      const wGrp = new THREE.Group();
      wGrp.position.set(0, wCenterY, wCenterZ);
      wGrp.rotation.x = -wSlope;
      const fTopBar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.09, 0.10), matArmorDk); fTopBar.position.y =  0.34; wGrp.add(fTopBar);
      const fBotBar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.09, 0.10), matArmorDk); fBotBar.position.y = -0.34; wGrp.add(fBotBar);
      const fMidBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.10), matArmorDk); wGrp.add(fMidBar);
      for (const sx of [-0.84, 0.84]) {
        const fSide = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.72, 0.10), matArmorDk); fSide.position.x = sx; wGrp.add(fSide);
      }
      for (const wx of [-0.42, 0.42]) {
        const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.58, 0.04), matGlass);
        wPane.position.set(wx, 0, 0.01); wGrp.add(wPane);
        const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.03), matArmorDk);
        wiper.position.set(wx - 0.08, -0.06, 0.06); wiper.rotation.z = 0.28; wGrp.add(wiper);
      }
      chassis.add(wGrp);

      // 5. BOLD TRAPEZOIDAL ARMORED FENDERS / WHEEL WELLS (Exact 2.25m / 2.30m width!)
      for (const sx of [-1, 1]) {
        for (const wz of [1.80, -1.80]) {
          // Flat-top armored fender wing over each wheel
          const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 1.02), matArmorDk);
          fTop.position.set(sx * (hw - 0.22), 1.30, wz); fTop.castShadow = true; chassis.add(fTop);
          // Front & rear angled trapezoidal fender flares
          const fFr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.46), matArmorDk);
          fFr.position.set(sx * (hw - 0.22), 1.15, wz + 0.64); fFr.rotation.x = 0.72; chassis.add(fFr);
          const fRr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.46), matArmorDk);
          fRr.position.set(sx * (hw - 0.22), 1.15, wz - 0.64); fRr.rotation.x = -0.72; chassis.add(fRr);
          // Heavy rubber mudflap behind each wheel
          const mFlap = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.36, 0.05), matRubber);
          mFlap.position.set(sx * (hw - 0.22), 0.78, wz - 0.78); chassis.add(mFlap);
        }

        // Armored side-step running boards + tubular rock sliders between axles
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.24), matArmorDk);
        step.position.set(sx * (hw - 0.14), 0.68, 0.0); chassis.add(step);
        const slider = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 2.20, 8), matSteel);
        slider.rotation.x = Math.PI / 2; slider.position.set(sx * (hw - 0.02), 0.64, 0.0); chassis.add(slider);

        // Side Armored Doors: 3 Ballistic Glass Windows, External Hinges, Handles & Gun Firing Ports!
        const sideTilt = Math.atan2(1.06 - 0.88, roofY - 1.48);
        const winZs = [0.28, -0.68, -1.66];
        for (let wi = 0; wi < winZs.length; wi++) {
          const wz = winZs[wi];
          const wFrm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.68), matArmorDk);
          wFrm.position.set(sx * 0.99, 1.78, wz); wFrm.rotation.z = sx * sideTilt; chassis.add(wFrm);
          const wGl = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.30, 0.56), matGlass);
          wGl.position.set(sx * 0.995, 1.78, wz); wGl.rotation.z = sx * sideTilt; chassis.add(wGl);
          // Circular gun firing port directly below each ballistic window!
          const port = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.08, 10), matSteel);
          port.rotation.z = Math.PI / 2; port.position.set(sx * 1.07, 1.38, wz); chassis.add(port);
        }
        // External armored door hinges & grab handles
        for (const hz of [0.76, -0.20]) {
          for (const hy of [1.06, 1.42]) {
            const hng = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.12), matArmorDk);
            hng.position.set(sx * 1.06, hy, hz); chassis.add(hng);
          }
          const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.18), matSteel);
          hdl.position.set(sx * 1.07, 1.26, hz - 0.56); chassis.add(hdl);
        }
        // TNI-AD Merah-Putih Flag & PT Pindad Insignia Side Plate on Doors!
        const insigPl = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.46), matInsig);
        insigPl.position.set(sx * 1.065, 1.18, -0.18);
        insigPl.rotation.y = sx * Math.PI * 0.5;
        chassis.add(insigPl);

        // Roof tactical rail + LED side marker lights
        const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 2.95), matArmorDk);
        rRail.position.set(sx * 0.80, roofY + 0.06, -0.88); chassis.add(rRail);
      }

      // 6. HEAVY ANGLED WINCH BUMPER, FAIRLEAD, SKID PLATE, SNORKEL, EXHAUST STACK & REAR SPARE!
      const fBump = new THREE.Mesh(new THREE.BoxGeometry(spec.bodyWidth * 0.92, 0.30, 0.38), matArmorDk);
      fBump.position.set(0, 0.86, hl - 0.04); fBump.castShadow = true; chassis.add(fBump);
      const winchBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.28), matSteel);
      winchBox.position.set(0, 0.88, hl + 0.14); chassis.add(winchBox);
      const skid = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.10, 0.86), matSteel);
      skid.position.set(0, 0.62, hl - 0.44); skid.rotation.x = -0.46; chassis.add(skid);
      // Angular front brush guard bullbar + crimson recovery shackles
      const bBarTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.065, 0.065), matArmorDk);
      bBarTop.position.set(0, 1.36, hl + 0.08); chassis.add(bBarTop);
      for (const bx of [-0.56, 0.56]) {
        const bPost = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.52, 0.085), matArmorDk);
        bPost.position.set(bx, 1.12, hl + 0.08); chassis.add(bPost);
        const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.026, 6, 10), matRedShk);
        shackle.position.set(bx * 0.86, 0.84, hl + 0.18); chassis.add(shackle);
      }
      const rBump = new THREE.Mesh(new THREE.BoxGeometry(spec.bodyWidth * 0.94, 0.28, 0.28), matArmorDk);
      rBump.position.set(0, 0.86, -hl + 0.04); chassis.add(rBump);

      // Right A-pillar tactical snorkel with cyclonic pre-cleaner mushroom cap
      const snorkPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 1.12, 10), matArmorDk);
      snorkPipe.position.set(0.96, 1.76, 1.08); snorkPipe.rotation.x = -0.32; chassis.add(snorkPipe);
      const snorkCap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.14, 10), matArmorDk);
      snorkCap.position.set(0.96, 2.28, 0.90); chassis.add(snorkCap);

      // Left vertical armored exhaust stack with perforated heat shield!
      const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.060, 1.25, 8), matSteel);
      exhPipe.position.set(-1.08, 1.68, -2.18); chassis.add(exhPipe);
      const exhGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.92, 8, 1, true), matArmorDk);
      exhGuard.position.set(-1.08, 1.60, -2.18); chassis.add(exhGuard);

      // Rear swing-arm full-size spare tire + jerrycan + rear dual armor door seam
      const rDoorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.18, 0.06), matArmorDk);
      rDoorSeam.position.set(0, 1.50, rearZ - 0.02); chassis.add(rDoorSeam);
      const spT = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 16), matRubber);
      spT.rotation.x = Math.PI / 2; spT.position.set(0.44, 1.38, -hl - 0.06); spT.castShadow = true; chassis.add(spT);
      const spR = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.36, 10), matArmorDk);
      spR.rotation.x = Math.PI / 2; spR.position.set(0.44, 1.38, -hl - 0.06); chassis.add(spR);
      const jcan = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.50, 0.20), matArmorMd);
      jcan.position.set(-0.56, 1.36, -hl + 0.02); chassis.add(jcan);

      // 7. VARIANT-SPECIFIC HERO ROOF SYSTEMS
      if (vehicleId === "komodo_std") {
        // STANDARD APC: WORKING 360° ROTATING & ELEVATING 12.7mm SMB-2 HMG CUPOLA!
        btrTurretPivot = new THREE.Group();
        btrTurretPivot.position.set(0, roofY, -0.22);
        chassis.add(btrTurretPivot);

        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 0.20, 8), matArmorDk);
        ring.position.set(0, 0.10, 0); btrTurretPivot.add(ring);
        // 3-panel angled gunner shield rotating with cupola (side wings swept BACKWARD to wrap around the gunner!)
        const shCenter = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.58, 0.07), matCamo);
        shCenter.position.set(0, 0.44, 0.48); shCenter.rotation.x = -0.16; btrTurretPivot.add(shCenter);
        const shGlass = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.09), matGlass);
        shGlass.position.set(0, 0.54, 0.47); shGlass.rotation.x = -0.16; btrTurretPivot.add(shGlass);
        for (const sx of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.065), matCamo);
          wing.position.set(sx * 0.48, 0.43, 0.31); wing.rotation.y = sx * 0.76; btrTurretPivot.add(wing);
        }
        const hatchLid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 8), matArmorDk);
        hatchLid.position.set(0, 0.52, -0.52); hatchLid.rotation.x = 1.35; btrTurretPivot.add(hatchLid);

        // Elevating Pindad SMB-2 / M2HB 12.7mm Heavy Machine Gun (Glows cherry-red on sustained fire!)
        btrGunGroup = new THREE.Group();
        btrGunGroup.visible = true;
        btrGunGroup.position.set(0, 0.54, 0.54);
        btrTurretPivot.add(btrGunGroup);

        const hmgRec = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.72), matArmorDk);
        hmgRec.position.set(0, 0, 0.06); btrGunGroup.add(hmgRec);
        const hmgJkt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.48, 10), matArmorDk);
        hmgJkt.rotation.x = Math.PI / 2; hmgJkt.position.set(0, 0.02, 0.62); btrGunGroup.add(hmgJkt);
        matAutoBarrelHot = matSteel.clone();
        const hmgBar = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.040, 1.38, 10), matAutoBarrelHot);
        hmgBar.rotation.x = Math.PI / 2; hmgBar.position.set(0, 0.02, 1.24); hmgBar.castShadow = true; btrGunGroup.add(hmgBar);
        const hmgFlashHider = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.18, 8), matArmorDk);
        hmgFlashHider.rotation.x = Math.PI / 2; hmgFlashHider.position.set(0, 0.02, 1.98); btrGunGroup.add(hmgFlashHider);
        const ammoCan = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.30), matArmorMd);
        ammoCan.position.set(-0.20, -0.04, 0.02); btrGunGroup.add(ammoCan);
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.14), matBrass);
        belt.position.set(-0.11, 0.02, 0.02); btrGunGroup.add(belt);

        btrMuzzleTip = new THREE.Object3D();
        btrMuzzleTip.position.set(0, 0.02, 2.08);
        btrGunGroup.add(btrMuzzleTip);

        btrMuzzleFlash = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, 0.98, 7),
          new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.94 })
        );
        btrMuzzleFlash.rotation.x = Math.PI / 2; btrMuzzleFlash.position.set(0, 0.02, 2.52); btrMuzzleFlash.visible = false;
        btrGunGroup.add(btrMuzzleFlash);

        const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.020, 2.2, 5), matArmorDk);
        whip.position.set(-0.80, roofY + 1.10, -2.18); chassis.add(whip);
      } else if (vehicleId === "komodo_recon") {
        // RECONNAISSANCE: 3-Stage Telescoping Thermal/EO Surveillance Mast + SATCOM Radome + Roof Rack + Camo Roll!
        const mastHousing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.62), matArmorDk);
        mastHousing.position.set(0, roofY + 0.18, -1.32); chassis.add(mastHousing);
        const stg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.78, 12), matArmorMd);
        stg1.position.set(0, roofY + 0.72, -1.32); chassis.add(stg1);
        const stg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.85, 12), matSteel);
        stg2.position.set(0, roofY + 1.45, -1.32); chassis.add(stg2);
        // Articulated Twin-Sensor Pan/Tilt EO/FLIR/LRF Gimbal Head
        const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.32), matArmorDk);
        yoke.position.set(0, roofY + 1.92, -1.32); chassis.add(yoke);
        const eoPod = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.38, 0.48), matArmorDk);
        eoPod.position.set(0, roofY + 2.15, -1.32); eoPod.castShadow = true; chassis.add(eoPod);
        const flirLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), matGoldOpt);
        flirLens.rotation.x = Math.PI / 2; flirLens.position.set(-0.16, roofY + 2.16, -1.07); chassis.add(flirLens);
        const dayLens = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 12), matLens);
        dayLens.rotation.x = Math.PI / 2; dayLens.position.set(0.16, roofY + 2.16, -1.07); chassis.add(dayLens);
        // Armored SATCOM Dome + Rolled Jungle Camo Net + Twin 2.6m Spring-Base Whip Antennas
        const satDome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), matArmorMd);
        satDome.scale.set(1.0, 0.48, 1.0); satDome.position.set(0, roofY + 0.12, -0.10); chassis.add(satDome);
        const netRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.45, 10), matNet);
        netRoll.rotation.z = Math.PI / 2; netRoll.position.set(0, roofY + 0.18, 0.42); chassis.add(netRoll);
        for (const ax of [-0.82, 0.82]) {
          const springB = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.18, 8), matSteel);
          springB.position.set(ax, roofY + 0.09, -2.18); chassis.add(springB);
          const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 2.6, 5), matArmorDk);
          whip.position.set(ax, roofY + 1.42, -2.18); chassis.add(whip);
        }
      } else if (vehicleId === "komodo_turret") {
        // TURRETED VARIANT: Faceted Polyhedral John Cockerill CPWS Gen 2 (30mm Autocannon Stealth Turret!)
        btrTurretPivot = new THREE.Group();
        btrTurretPivot.position.set(0, roofY, -0.32);
        chassis.add(btrTurretPivot);

        const tRing = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.12, 16), matArmorDk);
        tRing.position.y = 0.06; btrTurretPivot.add(tRing);

        // 16-vertex faceted low-profile CPWS armored turret shroud
        const cpVerts = [
          [-0.44, 0.10,  0.88], [ 0.44, 0.10,  0.88],
          [-0.76, 0.10,  0.22], [ 0.76, 0.10,  0.22],
          [-0.74, 0.10, -0.82], [ 0.74, 0.10, -0.82],
          [-0.56, 0.10, -1.04], [ 0.56, 0.10, -1.04],
          [-0.36, 0.58,  0.66], [ 0.36, 0.58,  0.66],
          [-0.58, 0.62,  0.14], [ 0.58, 0.62,  0.14],
          [-0.56, 0.62, -0.74], [ 0.56, 0.62, -0.74],
          [-0.42, 0.58, -0.94], [ 0.42, 0.58, -0.94]
        ];
        const cpFaces = [
          [0,1,9,8], [0,8,10,2], [1,3,11,9],
          [2,10,12,4], [3,5,13,11], [4,12,14,6], [5,7,15,13], [6,14,15,7],
          [8,9,11,10], [10,11,13,12], [12,13,15,14]
        ];
        btrTurretPivot.add(this._buildFacetedMesh(cpVerts, cpFaces, matCamo, 0.40));

        // 360° Panoramic Optronic Thermal Sight + Twin 4-Tube 76mm Smoke Dischargers
        const sPod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.36), matArmorDk);
        sPod.position.set(0.42, 0.76, 0.16); btrTurretPivot.add(sPod);
        const sLens = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.06), matLens);
        sLens.position.set(0.42, 0.76, 0.35); btrTurretPivot.add(sLens);
        for (const sx of [-1, 1]) {
          for (let tb = 0; tb < 3; tb++) {
            const smk = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.34, 6), matArmorDk);
            smk.rotation.x = Math.PI / 2 - 0.42; smk.rotation.z = sx * (0.18 + tb * 0.12);
            smk.position.set(sx * (0.64 + tb * 0.04), 0.42 + tb * 0.05, 0.34 - tb * 0.08);
            btrTurretPivot.add(smk);
          }
        }

        btrGunGroup = new THREE.Group();
        btrGunGroup.visible = true;
        btrGunGroup.position.set(0, 0.38, 0.80);
        btrTurretPivot.add(btrGunGroup);

        const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.56), matArmorDk);
        btrGunGroup.add(mantlet);
        const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.88), matArmorMd);
        cradle.position.set(0, 0.02, 0.58); btrGunGroup.add(cradle);
        // Boldly protruding 30mm M230LF / Bushmaster Autocannon Barrel (Glows cherry-red -> orange-red on fire!)
        matAutoBarrelHot = matSteel.clone();
        const barrel30 = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.078, 2.90, 14), matAutoBarrelHot);
        barrel30.rotation.x = Math.PI / 2; barrel30.position.set(0, 0.02, 1.70); barrel30.castShadow = true; btrGunGroup.add(barrel30);
        for (let r = 0; r < 5; r++) {
          const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, 0.06, 12), matArmorDk);
          rib.rotation.x = Math.PI / 2; rib.position.set(0, 0.02, 1.04 + r * 0.22); btrGunGroup.add(rib);
        }
        const mBrake = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.40), matAutoBarrelHot);
        mBrake.position.set(0, 0.02, 3.24); mBrake.castShadow = true; btrGunGroup.add(mBrake);
        // Coaxial 7.62mm barrel poking beside the 30mm cannon
        const coaxBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.92, 6), matSteel);
        coaxBar.rotation.x = Math.PI / 2; coaxBar.position.set(-0.20, 0.02, 0.72); btrGunGroup.add(coaxBar);

        btrMuzzleTip = new THREE.Object3D();
        btrMuzzleTip.position.set(0, 0.02, 3.46);
        btrGunGroup.add(btrMuzzleTip);

        btrMuzzleFlash = new THREE.Mesh(
          new THREE.ConeGeometry(0.32, 1.35, 7),
          new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95 })
        );
        btrMuzzleFlash.rotation.x = Math.PI / 2; btrMuzzleFlash.position.set(0, 0.02, 4.05); btrMuzzleFlash.visible = false;
        btrGunGroup.add(btrMuzzleFlash);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addMirrors(chassis, hw + 0.04, 1.72, 1.12, matArmorDk, matRubber, 0.26);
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
