// Auto-modularized vehicle builder: pzkpfw_140a4 (PzKpfw 140A4 "Schreckensfürst")
KK.VehicleBuilder.registerCar("pzkpfw_140a4", function(ctx) {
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
      plateText = "SD-140A4"; roundHL = false; hlY = 1.24; hlZ = 3.92; hlSpread = 1.48;

      // 1. MULTI-TONE GEOMETRIC SPLINTER CAMOUFLAGE TEXTURES (Matching Reference Designs!)
      const makeSplinterTex = (mode = "turret") => {
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#313b33"; ctx.fillRect(0, 0, 512, 256);

        // Crisp angular stealth splinter polygons (charcoal, forest pine, slate gunmetal, moss)
        const polys = [
          { col: "#1d2320", pts: [[0,0],[150,0],[95,125],[0,95]] },
          { col: "#445045", pts: [[135,0],[295,0],[245,118],[105,95]] },
          { col: "#252c2d", pts: [[280,0],[440,0],[395,130],[255,105]] },
          { col: "#3c473e", pts: [[420,0],[512,0],[512,140],[380,115]] },
          { col: "#1a201d", pts: [[30,105],[205,90],[165,256],[0,256]] },
          { col: "#4b574c", pts: [[185,110],[355,88],[385,256],[165,256]] },
          { col: "#222928", pts: [[345,105],[512,85],[512,256],[370,256]] },
          { col: "#5a665b", pts: [[85,35],[180,55],[145,145],[65,120]] },
          { col: "#2d3632", pts: [[310,40],[425,25],[405,135],[295,120]] }
        ];
        for (const p of polys) {
          ctx.fillStyle = p.col; ctx.beginPath();
          ctx.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let k = 1; k < p.pts.length; k++) ctx.lineTo(p.pts[k][0], p.pts[k][1]);
          ctx.closePath(); ctx.fill();
        }

        if (mode === "glacis") {
          // Twin crisp white-silver tactical stripes on the sloped front upper glacis!
          ctx.fillStyle = "#dce3ea";
          ctx.beginPath(); ctx.moveTo(165, 0); ctx.lineTo(205, 0); ctx.lineTo(175, 256); ctx.lineTo(135, 256); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(230, 0); ctx.lineTo(270, 0); ctx.lineTo(240, 256); ctx.lineTo(200, 256); ctx.closePath(); ctx.fill();
        } else if (mode === "skirt") {
          // Diagonal silver-white stripe + Imperium/Germanic Cross + "For The Imperium!" & Crimson "7"!
          ctx.fillStyle = "#d9e1e8";
          ctx.beginPath(); ctx.moveTo(278, 0); ctx.lineTo(312, 0); ctx.lineTo(268, 256); ctx.lineTo(234, 256); ctx.closePath(); ctx.fill();

          // Black & White Tactical Cross Emblem
          const cx = 182, cy = 112;
          ctx.fillStyle = "#f2f5f8";
          ctx.fillRect(cx - 28, cy - 10, 56, 20);
          ctx.fillRect(cx - 10, cy - 28, 20, 56);
          ctx.fillStyle = "#121518";
          ctx.fillRect(cx - 24, cy - 6, 48, 12);
          ctx.fillRect(cx - 6, cy - 24, 12, 48);

          // Crimson "7" + "For The Imperium!" Insignia
          ctx.strokeStyle = "#e6ecf2"; ctx.lineWidth = 3;
          ctx.strokeRect(24, 52, 62, 92);
          ctx.fillStyle = "#d62828"; ctx.font = "900 66px monospace"; ctx.textAlign = "center";
          ctx.fillText("7", 55, 120);
          ctx.fillStyle = "#e63946"; ctx.font = "italic bold 24px serif"; ctx.textAlign = "left";
          ctx.fillText("For The Imperium!", 324, 108);
          ctx.fillStyle = "#d8e0e8"; ctx.font = "bold 14px monospace";
          ctx.fillText("SCHRECKENSFÃƒÅ“RST ââ‚¬¢ 140A4", 324, 134);
        } else if (mode === "turret_insig") {
          ctx.strokeStyle = "#f2f4f8"; ctx.lineWidth = 4;
          ctx.strokeRect(22, 48, 86, 118);
          ctx.fillStyle = "#d62828"; ctx.font = "900 84px monospace"; ctx.textAlign = "center";
          ctx.fillText("7", 65, 134);
          ctx.fillStyle = "#e63946"; ctx.font = "italic bold 36px serif"; ctx.textAlign = "left";
          ctx.fillText("For The Imperium!", 132, 118);
          ctx.fillStyle = "#dce4ec"; ctx.font = "bold 17px monospace";
          ctx.fillText("SCHRECKENSFÃƒÅ“RST ââ‚¬¢ 140A4", 134, 152);
        }
        const tex = new THREE.CanvasTexture(cv);
        tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
        return tex;
      };

      const camoTex       = makeSplinterTex("turret");
      const glacisTex     = makeSplinterTex("glacis");
      const skirtTex      = makeSplinterTex("skirt");
      const turretInsig   = makeSplinterTex("turret_insig");

      const matCamo    = new THREE.MeshStandardMaterial({ map: camoTex, roughness: 0.72, metalness: 0.28, flatShading: true });
      const matGlacis  = new THREE.MeshStandardMaterial({ map: glacisTex, roughness: 0.70, metalness: 0.28 });
      const matSkirt   = new THREE.MeshStandardMaterial({ map: skirtTex, roughness: 0.72, metalness: 0.26 });
      const matInsig   = new THREE.MeshStandardMaterial({ map: turretInsig, roughness: 0.72, metalness: 0.26 });
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1d2226, roughness: 0.78, metalness: 0.38 });
      const matNERA    = new THREE.MeshStandardMaterial({ color: 0x343f38, roughness: 0.70, metalness: 0.34, flatShading: true });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x3b424b, roughness: 0.45, metalness: 0.78 });
      const matTrack   = new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.88, metalness: 0.42 });
      const matGrouser = new THREE.MeshStandardMaterial({ color: 0x525a64, roughness: 0.52, metalness: 0.82 });
      const matRedAcc  = new THREE.MeshBasicMaterial({ color: 0xe63946 });
      const matLedWht  = new THREE.MeshBasicMaterial({ color: 0xeaf8ff });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matCamo, matGlacis, matSkirt, matInsig, matArmorDk, matNERA, matSteel, matRubber);

      // 2. LOW-SLUNG SLEEK FRONT-ENGINE STEALTH HULL (8.10m Long x 3.90m Wide w/ REAL RECESSED ENGINE BAY!)
      const hullShape = new THREE.Shape();
      hullShape.moveTo(-4.02, 0.76);
      hullShape.lineTo(3.38, 0.74);
      hullShape.lineTo(4.08, 1.18);  // razor-sharp front beak
      hullShape.lineTo(3.74, 1.25);  // front lip ahead of engine bay
      hullShape.lineTo(3.60, 0.84);  // front engine-bay inner wall
      hullShape.lineTo(1.80, 0.84);  // recessed engine-bay floor
      hullShape.lineTo(1.72, 1.66);  // armored firewall behind engine bay
      hullShape.lineTo(-3.72, 1.66); // low sleek rear capsule deck
      hullShape.lineTo(-4.04, 1.24); // angled rear armored hull plate
      hullShape.closePath();
      chassis.add(this._extrudeSideProfile(hullShape, 2.54, matCamo, 0.03, 0.04));

      // Left & Right Armored Engine-Bay Side Cheek Walls (keep outer glacis silhouette seamless while center 2.06m is deeply recessed!)
      const cheekShape = new THREE.Shape();
      cheekShape.moveTo(1.72, 0.84);
      cheekShape.lineTo(3.74, 0.84);
      cheekShape.lineTo(3.74, 1.25);
      cheekShape.lineTo(1.72, 1.66);
      cheekShape.closePath();
      for (const sx of [-1, 1]) {
        const cheek = this._extrudeSideProfile(cheekShape, 0.24, matCamo, 0.01, 0.01);
        cheek.position.x = sx * 1.15;
        chassis.add(cheek);
      }
      // Dark gunmetal recessed engine-bay floor & inner firewall liner
      const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.06, 1.84), matArmorDk);
      bayFloor.position.set(0, 0.85, 2.70); chassis.add(bayFloor);
      const bayFirewall = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.78, 0.08), matArmorDk);
      bayFirewall.position.set(0, 1.24, 1.78); chassis.add(bayFirewall);

      // v17.0 140A4 ANGLED UFP GLACIS HOOD (Matches exact 0.20 rad UFP slope + reveals recessed V12 Powerpack!)
      hoodPivot.position.set(0, 1.66, 1.72);
      hoodPivot.rotation.x = 0.20;
      const glacisPlate = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 2.12), matGlacis);
      glacisPlate.position.set(0, 0.02, 1.04);
      glacisPlate.castShadow = true;
      hoodPivot.add(glacisPlate);

      const ppGrp = new THREE.Group();
      ppGrp.position.set(0, 0.96, 2.42);
      ppGrp.rotation.x = 0.18;
      ppGrp.scale.set(0.76, 0.76, 0.76);
      const ppMatBlk   = new THREE.MeshStandardMaterial({ color: 0x242a30, roughness: 0.55, metalness: 0.65 });
      const ppMatAlum  = new THREE.MeshStandardMaterial({ color: 0xaab4be, roughness: 0.28, metalness: 0.85 });
      const ppMatBrass = new THREE.MeshStandardMaterial({ color: 0xc8963e, roughness: 0.32, metalness: 0.78 });
      const ppMatRed   = new THREE.MeshStandardMaterial({ color: 0xcc2229, roughness: 0.35, metalness: 0.40 });
      const ppMatGlow  = new THREE.MeshBasicMaterial({ color: 0x00f5d4 });

      const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.64, 1.68), ppMatBlk);
      ppGrp.add(mainBlock);
      for (const sx of [-1, 1]) {
        const bank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 1.56), ppMatRed);
        bank.position.set(sx * 0.56, 0.36, 0); bank.rotation.z = sx * -0.42; ppGrp.add(bank);
        for (let ci = -2; ci <= 3; ci++) {
          const inj = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 6), ppMatBrass);
          inj.position.set(sx * 0.62, 0.52, ci * 0.24 - 0.12); ppGrp.add(inj);
        }
        for (const tz of [-0.42, 0.42]) {
          const turbo = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.055, 8, 12), ppMatAlum);
          turbo.rotation.y = Math.PI / 2; turbo.position.set(sx * 0.84, 0.28, tz); ppGrp.add(turbo);
        }
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.48, 8), ppMatAlum);
        pipe.rotation.x = Math.PI / 2; pipe.position.set(sx * 0.28, 0.54, 0.06); ppGrp.add(pipe);
      }
      const radCore = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 0.22), ppMatAlum);
      radCore.position.set(0, 0.14, 0.98); ppGrp.add(radCore);
      for (const fx of [-0.45, 0.45]) {
        const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 14), ppMatBlk);
        fanRing.position.set(fx, 0.16, 1.12); ppGrp.add(fanRing);
      }
      const ecuCore = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.32), ppMatBlk);
      ecuCore.position.set(0, 0.46, -0.58); ppGrp.add(ecuCore);
      const ecuLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.05), ppMatGlow);
      ecuLed.position.set(0, 0.53, -0.58); ppGrp.add(ecuLed);
      chassis.add(ppGrp);

      // Front Sponson Cheeks w/ Recessed Rectangular White LED Headlights & Engine Louvers!
      for (const sx of [-1, 1]) {
        const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.34, 7.86), matArmorDk);
        sponson.position.set(sx * 1.59, 1.50, 0.02); sponson.castShadow = true; chassis.add(sponson);

        // Recessed Rectangular LED Headlight Pod (Matches all 4 Reference Tank Images!)
        const hlPod = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.42), matArmorDk);
        hlPod.position.set(sx * 1.54, 1.26, 3.84); chassis.add(hlPod);
        const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.05), matLedWht);
        hlLens.position.set(sx * 1.54, 1.25, 4.05); chassis.add(hlLens);

        // Front MDV-16 V16 Cooling Louvers
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.85), matRubber);
        vent.position.set(sx * 1.54, 1.68, 2.85); chassis.add(vent);

        // Scalloped / Sawtooth Modular Side Skirts (Exposing the 7 Titanium/Crimson Roadwheels!)
        const skirtMain = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 7.45), matSkirt);
        skirtMain.position.set(sx * 1.93, 1.38, -0.05); skirtMain.castShadow = true; chassis.add(skirtMain);
        // Upper beveled armor shoulder along side skirt
        const skirtTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 7.55), matArmorDk);
        skirtTop.position.set(sx * 1.90, 1.62, -0.05); skirtTop.rotation.z = -sx * 0.22; chassis.add(skirtTop);
        // Front mudguard fender flap
        const fFlap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.36), matArmorDk);
        fFlap.position.set(sx * 1.60, 1.18, 3.88); fFlap.rotation.x = 0.36; chassis.add(fFlap);
      }

      // Rear Armored Crew Capsule Escape Hatch + Insignia
      const rearHatch = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.78, 0.14), matArmorDk);
      rearHatch.position.set(0, 1.26, -4.05); chassis.add(rearHatch);
      const rearTag = new THREE.Mesh(new THREE.PlaneGeometry(1.20, 0.54), matInsig);
      rearTag.rotation.y = Math.PI; rearTag.position.set(0, 1.28, -4.13); chassis.add(rearTag);

      // Optional STURM Front Wedge Plow (Toggleable in Garage Blueprint; stowed by default so sleek nose shines!)
      p140SturmGroup = new THREE.Group();
      const blade = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.86, 0.22), matArmorDk);
      blade.position.set(0, 0.92, 4.46); blade.rotation.x = 0.28; blade.castShadow = true; p140SturmGroup.add(blade);
      const bladeEdge = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.16, 0.26), matSteel);
      bladeEdge.position.set(0, 0.50, 4.58); p140SturmGroup.add(bladeEdge);
      for (const sx of [-1.25, 1.25]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.85), matSteel);
        arm.position.set(sx, 0.90, 4.06); p140SturmGroup.add(arm);
      }
      p140SturmGroup.visible = false;
      chassis.add(p140SturmGroup);

      // 3. FRONT DRIVE SPROCKETS, REAR IDLERS & 14-WHEEL CLOSED-LOOP TRACKS
      const sprGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.66, 14); sprGeo.rotateZ(Math.PI / 2);
      const idlGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.64, 16); idlGeo.rotateZ(Math.PI / 2);
      const trackIdlers = [], trackSprockets = [];
      for (const sx of [-1, 1]) {
        const spr = new THREE.Mesh(sprGeo, matSteel); spr.position.set(sx * 1.60, 1.06,  3.62); chassis.add(spr); trackSprockets.push(spr);
        const idl = new THREE.Mesh(idlGeo, matSteel); idl.position.set(sx * 1.60, 1.04, -3.58); chassis.add(idl); trackIdlers.push(idl);
      }
      const makeTrackSide = (sx) => {
        const tx = sx * 1.60;
        const loopSpans = [], cleats = [];
        for (let k = 0; k < 17; k++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.095, 1.0), matTrack);
          seg.castShadow = true; seg.receiveShadow = true; root.add(seg); loopSpans.push(seg);
        }
        for (let c = 0; c < 42; c++) {
          const cl = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.064, 0.14), matGrouser);
          root.add(cl); cleats.push(cl);
        }
        return { sx, tx, loopSpans, cleats, isP140: true };
      };
      trackSys = { left: makeTrackSide(-1), right: makeTrackSide(1), idlers: trackIdlers, sprockets: trackSprockets, isP140: true };

      // 4. FACETED STEALTH-POLYHEDRAL ARROWHEAD TURRET (Matches All 4 Reference Tank Images!)
      tankTurretPivot = new THREE.Group();
      tankTurretPivot.position.set(0, 1.68, -0.38);
      chassis.add(tankTurretPivot);

      // Turret Ring Collar
      const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.42, 0.14, 24), matArmorDk);
      turRing.position.set(0, 0.05, 0.05); tankTurretPivot.add(turRing);

      // Custom 16-Vertex Faceted Stealth-Polyhedral Turret Hull (Tapered Chin + Arrowhead Front Cheeks + Cantilevered Bustle!)
      const tVerts = [
        // Bottom Ring Perimeter (y = 0.12) — Undercut stealth bevels!
        [-0.58, 0.12,  1.88], // 0: front-left chin
        [ 0.58, 0.12,  1.88], // 1: front-right chin
        [-1.32, 0.12,  0.75], // 2: mid-front-left lower
        [ 1.32, 0.12,  0.75], // 3: mid-front-right lower
        [-1.28, 0.12, -1.15], // 4: mid-rear-left lower
        [ 1.28, 0.12, -1.15], // 5: mid-rear-right lower
        [-1.02, 0.24, -2.42], // 6: bustle-rear-left lower (undercut!)
        [ 1.02, 0.24, -2.42], // 7: bustle-rear-right lower (undercut!)

        // Mid-Belt Widest Facet Ridge (y = 0.48) — Sharp stealth chine!
        [-0.54, 0.48,  2.26], // 8: nose-left peak
        [ 0.54, 0.48,  2.26], // 9: nose-right peak
        [-1.62, 0.50,  0.82], // 10: widest-left cheek chine
        [ 1.62, 0.50,  0.82], // 11: widest-right cheek chine
        [-1.56, 0.52, -1.15], // 12: mid-rear-left chine
        [ 1.56, 0.52, -1.15], // 13: mid-rear-right chine
        [-1.24, 0.54, -2.56], // 14: bustle-rear-left chine
        [ 1.24, 0.54, -2.56], // 15: bustle-rear-right chine

        // Turret Roof Perimeter (y = 0.84) — Sloped inward stealth upper facets!
        [-0.48, 0.80,  1.68], // 16: roof-front-left
        [ 0.48, 0.80,  1.68], // 17: roof-front-right
        [-1.22, 0.84,  0.62], // 18: roof-mid-front-left
        [ 1.22, 0.84,  0.62], // 19: roof-mid-front-right
        [-1.18, 0.86, -1.12], // 20: roof-mid-rear-left
        [ 1.18, 0.86, -1.12], // 21: roof-mid-rear-right
        [-0.98, 0.86, -2.46], // 22: roof-bustle-left
        [ 0.98, 0.86, -2.46]  // 23: roof-bustle-right
      ];
      const tFaces = [
        // Front arrowhead nose & chin
        [0, 1, 9, 8],
        [8, 9, 17, 16],
        // Angled front-left & front-right stealth cheeks (upper & lower facets!)
        [0, 8, 10, 2],
        [8, 16, 18, 10],
        [1, 3, 11, 9],
        [9, 11, 19, 17],
        // Mid side facets (upper & lower)
        [2, 10, 12, 4],
        [10, 18, 20, 12],
        [3, 5, 13, 11],
        [11, 13, 21, 19],
        // Rear bustle side facets
        [4, 12, 14, 6],
        [12, 20, 22, 14],
        [5, 7, 15, 13],
        [13, 15, 23, 21],
        // Rear bustle plate
        [6, 14, 15, 7],
        [14, 22, 23, 15],
        // Sloped stealth roof deck
        [16, 17, 19, 18],
        [18, 19, 21, 20],
        [20, 21, 23, 22],
        // Bottom belly closure
        [0, 2, 3, 1],
        [2, 4, 5, 3],
        [4, 6, 7, 5]
      ];
      const polyTurret = this._buildFacetedMesh(tVerts, tFaces, matCamo);
      tankTurretPivot.add(polyTurret);

      // Additional Angled NERA Cheek Appliqué Wedges + Side Bustle Stowage Boxes + Insignia Plates!
      for (const sx of [-1, 1]) {
        const cheekSlab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 1.38), matNERA);
        cheekSlab.position.set(sx * 1.14, 0.56, 1.46);
        cheekSlab.rotation.y = sx * 0.62;
        cheekSlab.rotation.z = -sx * 0.28;
        cheekSlab.castShadow = true;
        tankTurretPivot.add(cheekSlab);

        const sideBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 1.24), matArmorDk);
        sideBox.position.set(sx * 1.46, 0.54, -1.78);
        sideBox.rotation.y = -sx * 0.22;
        tankTurretPivot.add(sideBox);

        // Turret Side Insignia Plate ("For The Imperium!" + Crimson "7")
        const sidePl = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.34), matInsig);
        sidePl.position.set(sx * 1.60, 0.52, -0.18);
        sidePl.rotation.y = sx * Math.PI * 0.5;
        tankTurretPivot.add(sidePl);
      }

      // Rear Bustle Blow-Out Panels & Roof Detail Hatches
      for (const bx of [-0.46, 0.46]) {
        const blowOut = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.05), matArmorDk);
        blowOut.position.set(bx, 0.89, -1.78); tankTurretPivot.add(blowOut);
      }

      // Donnerschild A7 APS 4-Corner Sensor Pods + Flash Ring
      for (const [ax, az] of [[-1.36, 0.88], [1.36, 0.88], [-1.24, -2.35], [1.24, -2.35]]) {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.28), matSteel);
        pod.position.set(ax, 0.78, az); tankTurretPivot.add(pod);
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.05), matRedAcc);
        led.position.set(ax, 0.80, az + (az > 0 ? 0.15 : -0.15)); tankTurretPivot.add(led);
      }
      p140ApsFlash = new THREE.Mesh(
        new THREE.SphereGeometry(4.2, 14, 12),
        new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, wireframe: true })
      );
      p140ApsFlash.position.y = 0.55; p140ApsFlash.visible = false; tankTurretPivot.add(p140ApsFlash);

      // Panoramic Zielfalken-IV Electro-Optical Sensor Mast (Left Roof — Reference Image 3!) + Twin Whip Antennas!
      const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 12), matArmorDk);
      mastBase.position.set(-0.68, 0.94, 0.15); tankTurretPivot.add(mastBase);
      const mastStem = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.24), matSteel);
      mastStem.position.set(-0.68, 1.18, 0.15); tankTurretPivot.add(mastStem);
      const mastHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.38), matNERA);
      mastHead.position.set(-0.68, 1.46, 0.15); mastHead.castShadow = true; tankTurretPivot.add(mastHead);
      const mastLens = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.20, 0.06), matRedAcc);
      mastLens.position.set(-0.68, 1.46, 0.35); tankTurretPivot.add(mastLens);

      for (const ax of [-0.92, 0.92]) {
        const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.22, 8), matArmorDk);
        antBase.position.set(ax, 0.96, -2.25); tankTurretPivot.add(antBase);
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 2.95, 5), matSteel);
        ant.position.set(ax, 2.45, -2.25); tankTurretPivot.add(ant);
      }

      // 5. ANCHORED, INDEPENDENTLY ROTATING REMOTE 40mm AUTOKANONE TURRET (`p140RwsPivot` — Rotates 3x Faster!)
      p140RwsPivot = new THREE.Group();
      p140RwsPivot.position.set(0.62, 0.84, 0.18); // Bolted directly into turret roof (y = 0.84) — ZERO floating gap!
      tankTurretPivot.add(p140RwsPivot);

      // Heavy flanged turret ring + armored cylindrical pedestal
      const rwsCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.14, 16), matArmorDk);
      rwsCollar.position.y = 0.07; p140RwsPivot.add(rwsCollar);
      const rwsPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.28, 14), matSteel);
      rwsPedestal.position.y = 0.26; p140RwsPivot.add(rwsPedestal);

      // Trunnion yoke arms holding the elevating 40mm weapon cradle
      for (const yx of [-0.26, 0.26]) {
        const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.22), matArmorDk);
        yoke.position.set(yx, 0.44, 0.02); p140RwsPivot.add(yoke);
      }

      // 2-AXIS ELEVATION / DEPRESSION PIVOT (-10° depression to +55° elevation!)
      p140RwsGunPitch = new THREE.Group();
      p140RwsGunPitch.position.set(0, 0.54, 0.02);
      p140RwsPivot.add(p140RwsGunPitch);

      const rwsCradle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.72), matNERA);
      rwsCradle.position.set(0, 0, 0.02); rwsCradle.castShadow = true; p140RwsGunPitch.add(rwsCradle);
      const rwsAmmoBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.48), matArmorDk);
      rwsAmmoBox.position.set(0.34, -0.02, -0.06); p140RwsGunPitch.add(rwsAmmoBox);
      const rwsOptic = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.34), matArmorDk);
      rwsOptic.position.set(-0.32, 0.04, 0.10); p140RwsGunPitch.add(rwsOptic);
      const rwsLens = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.04), matRedAcc);
      rwsLens.position.set(-0.32, 0.04, 0.28); p140RwsGunPitch.add(rwsLens);

      matAutoBarrelHot = matSteel.clone();
      const akBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.068, 2.35, 10), matAutoBarrelHot);
      akBarrel.rotation.x = Math.PI / 2; akBarrel.position.set(0, 0.02, 1.46); akBarrel.castShadow = true; p140RwsGunPitch.add(akBarrel);
      const akBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.26, 8), matArmorDk);
      akBrake.rotation.x = Math.PI / 2; akBrake.position.set(0, 0.02, 2.70); p140RwsGunPitch.add(akBrake);
      p140RwsMuzzleTip = new THREE.Object3D();
      p140RwsMuzzleTip.position.set(0, 0.02, 2.86);
      p140RwsGunPitch.add(p140RwsMuzzleTip);

      tankCoaxFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 1.35, 8),
        new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.94 })
      );
      tankCoaxFlash.rotation.x = Math.PI / 2; tankCoaxFlash.position.set(0, 0.02, 3.43); tankCoaxFlash.visible = false;
      p140RwsGunPitch.add(tankCoaxFlash);

      // 6. 140mm GLATTROHR-ETK KANONE Rh-140/56 ETC + 4-PORT SLOTTED GERMAN MUZZLE BRAKE!
      tankGunPitch = new THREE.Group();
      tankGunPitch.position.set(0, 0.48, 2.08);
      tankTurretPivot.add(tankGunPitch);

      // Sloped stealth gun mantlet
      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 0.58), matArmorDk);
      mantlet.rotation.x = -0.14; tankGunPitch.add(mantlet);

      tankBarrelSlide = new THREE.Group();
      tankGunPitch.add(tankBarrelSlide);

      // Multi-stepped thermal-sleeved smoothbore barrel with splinter camo rings
      const bRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.185, 2.45, 16), matCamo);
      bRoot.rotation.x = Math.PI / 2; bRoot.position.z = 1.25; bRoot.castShadow = true; tankBarrelSlide.add(bRoot);
      const bCollar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.24, 16), matArmorDk);
      bCollar1.rotation.x = Math.PI / 2; bCollar1.position.z = 2.45; tankBarrelSlide.add(bCollar1);
      const bEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 1.05, 16), matCamo);
      bEvac.rotation.x = Math.PI / 2; bEvac.position.z = 3.08; bEvac.castShadow = true; tankBarrelSlide.add(bEvac);
      matMainBarrelHot = matSteel.clone();
      const bTip = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.142, 2.35, 16), matMainBarrelHot);
      bTip.rotation.x = Math.PI / 2; bTip.position.z = 4.75; bTip.castShadow = true; tankBarrelSlide.add(bTip);

      // Sculpted 4-Port Slotted German Muzzle Brake (Matches Reference Images 2, 3, 4!)
      const mbCore = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.72), matArmorDk);
      mbCore.position.set(0, 0, 6.18); mbCore.castShadow = true; tankBarrelSlide.add(mbCore);
      for (let slot = 0; slot < 4; slot++) {
        const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.065), matSteel);
        baffle.position.set(0, 0, 5.90 + slot * 0.18); tankBarrelSlide.add(baffle);
      }

      tankMainFlash = new THREE.Mesh(
        new THREE.ConeGeometry(1.25, 3.85, 10),
        new THREE.MeshBasicMaterial({ color: 0x7df9ff, transparent: true, opacity: 0.94 })
      );
      tankMainFlash.rotation.x = Math.PI / 2; tankMainFlash.position.z = 8.20; tankMainFlash.visible = false;
      tankBarrelSlide.add(tankMainFlash);

      // Front Engine Maintenance Deck Hood Pivot
      hoodPivot.position.set(0, 1.66, 1.75);
      const fDeckHatch = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 1.48), matCamo);
      fDeckHatch.position.set(0, 0.04, 0.74); hoodPivot.add(fDeckHatch);

      tankDriverHoodMesh = new THREE.Group();
      const dVis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.30), matArmorDk);
      dVis.position.set(0, 1.72, 1.58); tankDriverHoodMesh.add(dVis);
      chassis.add(tankDriverHoodMesh);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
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
