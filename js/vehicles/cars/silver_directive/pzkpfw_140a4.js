// Auto-modularized vehicle builder: pzkpfw_140a4 (PzKpfw 140A4 "Schreckensfürst" — Gold-Standard Blueprint)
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
    plateText = "SD-140A4";
    roundHL = false;
    hlY = 1.24;
    hlZ = 3.92;
    hlSpread = 1.48;

    // =========================================================================
    // 0. BLUEPRINT CONSTANTS & HOLLOW / PRECISION GEOMETRY HELPERS
    // =========================================================================
    const BP = {
      hullDeckY: 1.66,
      trackX: 1.60,
      turretPivotY: 1.68,
      turretPivotZ: -0.38,
      turretRoofY: 0.84,
      rwsX: 0.62,
      rwsZ: 0.18,
      rwsPitchY: 0.54,
      rwsPitchZ: 0.02,
      gunPitchY: 0.48,
      gunPitchZ: 2.08,
      bore140R: 0.072,
      bore40R: 0.025,
      mbZStart: 5.84,
      mbLen: 0.72,
      mbSlots: 4,
      roadWheelZ: [-2.70, -1.80, -0.90, 0.00, 0.90, 1.80, 2.70],
      roadWheelY: 1.04
    };

    const makeHollowTubeZ = (rOuter, rInner, length, mat, curveSegs = 20) => {
      const clampedIn = Math.max(0.004, Math.min(rInner, rOuter * 0.85));
      const shape = new THREE.Shape();
      shape.absarc(0, 0, rOuter, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      hole.absarc(0, 0, clampedIn, 0, Math.PI * 2, true);
      shape.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: length,
        bevelEnabled: false,
        curveSegments: curveSegs
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    const makeBoreLinerZ = (rInner, length, zOffset) => {
      const rLiner = Math.max(0.003, rInner * 0.96);
      const geo = new THREE.CylinderGeometry(rLiner, rLiner, length, 14, 1, true);
      geo.rotateX(Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x060709,
        roughness: 0.96,
        metalness: 0.08,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = zOffset + length * 0.5;
      return mesh;
    };

    // =========================================================================
    // 1. UNSTRETCHED CAMO, DEDICATED BADGES & FIELD-WORN WEATHERING TEXTURES
    // =========================================================================
    const seededRand = (seedInit) => {
      let s = seedInit >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };

    // Pure geometric splinter camouflage (no text stretched across wide skirts)
    const makeCamoPatternTex = (seedInit = 0x140A4, repeatX = 2, repeatY = 1, stripes = false) => {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 256;
      const g = cv.getContext("2d");
      const rand = seededRand(seedInit);

      g.fillStyle = "#313b33";
      g.fillRect(0, 0, 512, 256);

      const polys = [
        { col: "#1d2320", pts: [[0, 0], [150, 0], [95, 125], [0, 95]] },
        { col: "#445045", pts: [[135, 0], [295, 0], [245, 118], [105, 95]] },
        { col: "#252c2d", pts: [[280, 0], [440, 0], [395, 130], [255, 105]] },
        { col: "#3c473e", pts: [[420, 0], [512, 0], [512, 140], [380, 115]] },
        { col: "#1a201d", pts: [[30, 105], [205, 90], [165, 256], [0, 256]] },
        { col: "#4b574c", pts: [[185, 110], [355, 88], [385, 256], [165, 256]] },
        { col: "#222928", pts: [[345, 105], [512, 85], [512, 256], [370, 256]] },
        { col: "#5a665b", pts: [[85, 35], [180, 55], [145, 145], [65, 120]] },
        { col: "#2d3632", pts: [[310, 40], [425, 25], [405, 135], [295, 120]] }
      ];
      for (const p of polys) {
        g.fillStyle = p.col;
        g.beginPath();
        g.moveTo(p.pts[0][0], p.pts[0][1]);
        for (let k = 1; k < p.pts.length; k++) g.lineTo(p.pts[k][0], p.pts[k][1]);
        g.closePath();
        g.fill();
      }

      if (stripes) {
        g.fillStyle = "#cfd7df";
        g.beginPath();
        g.moveTo(165, 0); g.lineTo(205, 0); g.lineTo(175, 256); g.lineTo(135, 256);
        g.closePath();
        g.fill();

        g.beginPath();
        g.moveTo(230, 0); g.lineTo(270, 0); g.lineTo(240, 256); g.lineTo(200, 256);
        g.closePath();
        g.fill();
      }

      // Field wear scratches & dust grime
      for (let i = 0; i < 160; i++) {
        const x1 = rand() * 512;
        const y1 = rand() * 256;
        const ang = (rand() - 0.5) * 1.4;
        const len = 4 + rand() * 18;
        g.strokeStyle = rand() > 0.35 ? "rgba(145, 156, 168, 0.28)" : "rgba(16, 18, 16, 0.35)";
        g.lineWidth = 0.8 + rand() * 1.2;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
        g.stroke();
      }

      const grimeGrad = g.createLinearGradient(0, 140, 0, 256);
      grimeGrad.addColorStop(0, "rgba(74, 65, 50, 0)");
      grimeGrad.addColorStop(1, "rgba(68, 59, 44, 0.38)");
      g.fillStyle = grimeGrad;
      g.fillRect(0, 140, 512, 116);

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
      tex.anisotropy = 4;
      return tex;
    };

    // Dedicated proportional badge texture so text never stretches across wide armor plates
    const makeBadgeTex = (variant = "side") => {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 128;
      const g = cv.getContext("2d");
      const rand = seededRand(variant === "side" ? 0x51DE : 0x70E7);
      g.clearRect(0, 0, 512, 128);

      // Crimson "7" tactical box
      g.strokeStyle = "#e6ecf2";
      g.lineWidth = 3;
      g.strokeRect(18, 18, 66, 92);
      g.fillStyle = "#d62828";
      g.font = "900 68px monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("7", 51, 66);

      if (variant === "side") {
        // Tactical cross emblem
        const cx = 128, cy = 64;
        g.fillStyle = "#eef3f7";
        g.fillRect(cx - 24, cy - 8, 48, 16);
        g.fillRect(cx - 8, cy - 24, 16, 48);
        g.fillStyle = "#121518";
        g.fillRect(cx - 20, cy - 5, 40, 10);
        g.fillRect(cx - 5, cy - 20, 10, 40);

        g.fillStyle = "#e63946";
        g.font = "italic bold 26px serif";
        g.textAlign = "left";
        g.fillText("For The Imperium!", 172, 48);

        g.fillStyle = "#dce4ec";
        g.font = "bold 16px monospace";
        g.fillText("SCHRECKENSFÜRST • 140A4", 174, 84);
      } else {
        g.fillStyle = "#e63946";
        g.font = "italic bold 30px serif";
        g.textAlign = "left";
        g.fillText("For The Imperium!", 104, 48);

        g.fillStyle = "#dce4ec";
        g.font = "bold 17px monospace";
        g.fillText("SCHRECKENSFÜRST • 140A4", 106, 84);
      }

      // Light battle-scuff / dust specks over badge
      for (let i = 0; i < 45; i++) {
        g.fillStyle = rand() > 0.5 ? "rgba(210, 218, 226, 0.16)" : "rgba(20, 22, 24, 0.22)";
        g.fillRect(rand() * 512, rand() * 128, 2 + rand() * 3, 1.5);
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 4;
      return tex;
    };

    const makeArmorBumpTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 256;
      cv.height = 256;
      const g = cv.getContext("2d");
      const rand = seededRand(0x140A4);

      g.fillStyle = "#808080";
      g.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 3600; i++) {
        const x = Math.floor(rand() * 256);
        const y = Math.floor(rand() * 256);
        const v = 96 + Math.floor(rand() * 64);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 2, 2);
      }

      g.strokeStyle = "#b8b8b8";
      g.lineWidth = 2;
      g.strokeRect(8, 8, 240, 240);

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 6);
      return tex;
    };

    const camoTex      = makeCamoPatternTex(0x303, 1.5, 1, false);
    const glacisTex    = makeCamoPatternTex(0x101, 1, 1, true);
    const skirtTex     = makeCamoPatternTex(0x202, 3, 1, false);
    const sideBadgeTex = makeBadgeTex("side");
    const rearBadgeTex = makeBadgeTex("rear");
    const armorBump    = makeArmorBumpTex();

    const matCamo      = new THREE.MeshStandardMaterial({ map: camoTex, bumpMap: armorBump, bumpScale: 0.015, roughness: 0.80, metalness: 0.30, flatShading: true });
    const matGlacis    = new THREE.MeshStandardMaterial({ map: glacisTex, bumpMap: armorBump, bumpScale: 0.015, roughness: 0.78, metalness: 0.30 });
    const matSkirt     = new THREE.MeshStandardMaterial({ map: skirtTex, bumpMap: armorBump, bumpScale: 0.015, roughness: 0.80, metalness: 0.28 });
    const matSideBadge = new THREE.MeshStandardMaterial({
      map: sideBadgeTex, bumpMap: armorBump, bumpScale: 0.006,
      transparent: true, alphaTest: 0.08, depthWrite: false,
      roughness: 0.76, metalness: 0.25,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
    });
    const matRearBadge = new THREE.MeshStandardMaterial({
      map: rearBadgeTex, bumpMap: armorBump, bumpScale: 0.006,
      transparent: true, alphaTest: 0.08, depthWrite: false,
      roughness: 0.76, metalness: 0.25,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
    });
    const matArmorDk   = new THREE.MeshStandardMaterial({ color: 0x1c2125, bumpMap: armorBump, bumpScale: 0.016, roughness: 0.82, metalness: 0.44 });
    const matNERA      = new THREE.MeshStandardMaterial({ color: 0x323d36, bumpMap: armorBump, bumpScale: 0.016, roughness: 0.76, metalness: 0.38, flatShading: true });
    const matSteel     = new THREE.MeshStandardMaterial({ color: 0x454e59, bumpMap: armorBump, bumpScale: 0.012, roughness: 0.48, metalness: 0.82 });
    const matTrack     = new THREE.MeshStandardMaterial({ color: 0x16181b, bumpMap: armorBump, bumpScale: 0.016, roughness: 0.90, metalness: 0.45 });
    const matGrouser   = new THREE.MeshStandardMaterial({ color: 0x58626e, bumpMap: armorBump, bumpScale: 0.011, roughness: 0.50, metalness: 0.84 });
    const matOpticGl   = new THREE.MeshStandardMaterial({ color: 0x0e1724, roughness: 0.08, metalness: 0.92 });
    const matShutline  = new THREE.MeshBasicMaterial({ color: 0x0d1014 });
    const matRedAcc    = new THREE.MeshBasicMaterial({ color: 0xe63946 });
    const matAmberLw   = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const matLedWht    = new THREE.MeshBasicMaterial({ color: 0xeaf8ff });

    const geoBoltX = new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6);
    geoBoltX.rotateZ(Math.PI / 2);

    if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
    chassis.userData.extraShellMats.push(matCamo, matGlacis, matSkirt, matSideBadge, matRearBadge, matArmorDk, matNERA, matSteel, matRubber);

    // =========================================================================
    // 2. HULL, RECESSED V12 BAY, WHEEL WELLS, GRAB RAILS & REAR TAIL LIGHTS
    // =========================================================================
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-4.02, 0.76);
    hullShape.lineTo(3.38, 0.74);
    hullShape.lineTo(4.08, 1.18);
    hullShape.lineTo(3.74, 1.25);
    hullShape.lineTo(3.60, 0.84);
    hullShape.lineTo(1.80, 0.84);
    hullShape.lineTo(1.72, BP.hullDeckY);
    hullShape.lineTo(-3.72, BP.hullDeckY);
    hullShape.lineTo(-4.04, 1.24);
    hullShape.closePath();
    chassis.add(this._extrudeSideProfile(hullShape, 2.54, matCamo, 0.03, 0.04));

    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(1.72, 0.84);
    cheekShape.lineTo(3.74, 0.84);
    cheekShape.lineTo(3.74, 1.25);
    cheekShape.lineTo(1.72, BP.hullDeckY);
    cheekShape.closePath();
    for (const sx of [-1, 1]) {
      const cheek = this._extrudeSideProfile(cheekShape, 0.24, matCamo, 0.01, 0.01);
      cheek.position.x = sx * 1.15;
      chassis.add(cheek);
    }

    const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.06, 1.84), matArmorDk);
    bayFloor.position.set(0, 0.85, 2.70);
    chassis.add(bayFloor);

    const bayFirewall = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.78, 0.08), matArmorDk);
    bayFirewall.position.set(0, 1.24, 1.78);
    chassis.add(bayFirewall);

    hoodPivot.position.set(0, BP.hullDeckY, 1.72);
    hoodPivot.rotation.x = 0.20;
    const glacisPlate = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 2.12), matGlacis);
    glacisPlate.position.set(0, 0.02, 1.04);
    glacisPlate.castShadow = true;
    hoodPivot.add(glacisPlate);

    // Recessed V12 Powerpack + Curved Coolant Lines + Animated Cooling Fans
    const ppGrp = new THREE.Group();
    ppGrp.position.set(0, 0.96, 2.42);
    ppGrp.rotation.x = 0.18;
    ppGrp.scale.set(0.76, 0.76, 0.76);

    const ppMatBlk   = new THREE.MeshStandardMaterial({ color: 0x242a30, roughness: 0.58, metalness: 0.65 });
    const ppMatAlum  = new THREE.MeshStandardMaterial({ color: 0xaab4be, roughness: 0.30, metalness: 0.85 });
    const ppMatBrass = new THREE.MeshStandardMaterial({ color: 0xc8963e, roughness: 0.34, metalness: 0.78 });
    const ppMatRed   = new THREE.MeshStandardMaterial({ color: 0xcc2229, roughness: 0.38, metalness: 0.42 });
    const ppMatGlow  = new THREE.MeshBasicMaterial({ color: 0x00f5d4 });

    ppGrp.add(new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.64, 1.68), ppMatBlk));

    const coolingFans = [];
    for (const sx of [-1, 1]) {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 1.56), ppMatRed);
      bank.position.set(sx * 0.56, 0.36, 0);
      bank.rotation.z = sx * -0.42;
      ppGrp.add(bank);

      for (let ci = -2; ci <= 3; ci++) {
        const inj = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 6), ppMatBrass);
        inj.position.set(sx * 0.62, 0.52, ci * 0.24 - 0.12);
        ppGrp.add(inj);
      }

      for (const tz of [-0.42, 0.42]) {
        const turbo = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.055, 8, 12), ppMatAlum);
        turbo.rotation.y = Math.PI / 2;
        turbo.position.set(sx * 0.84, 0.28, tz);
        ppGrp.add(turbo);
      }

      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.48, 8), ppMatAlum);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(sx * 0.28, 0.54, 0.06);
      ppGrp.add(pipe);

      const coolantCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.52, 0.22, 0.92),
        new THREE.Vector3(sx * 0.72, 0.46, 0.55),
        new THREE.Vector3(sx * 0.66, 0.44, -0.15)
      ]);
      ppGrp.add(new THREE.Mesh(new THREE.TubeGeometry(coolantCurve, 14, 0.032, 8, false), ppMatBrass));
    }

    const radCore = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 0.22), ppMatAlum);
    radCore.position.set(0, 0.14, 0.98);
    ppGrp.add(radCore);

    for (const fx of [-0.45, 0.45]) {
      const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 14), ppMatBlk);
      fanRing.position.set(fx, 0.16, 1.12);
      ppGrp.add(fanRing);

      const fanRotor = new THREE.Group();
      fanRotor.position.set(fx, 0.16, 1.11);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.02), ppMatAlum);
        blade.rotation.z = (b * Math.PI * 2) / 5;
        fanRotor.add(blade);
      }
      ppGrp.add(fanRotor);
      coolingFans.push(fanRotor);
    }

    const ecuCore = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.32), ppMatBlk);
    ecuCore.position.set(0, 0.46, -0.58);
    ppGrp.add(ecuCore);

    const ecuLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.05), ppMatGlow);
    ecuLed.position.set(0, 0.53, -0.58);
    ppGrp.add(ecuLed);

    chassis.add(ppGrp);

    // Sponsons, Headlights, Skirts, Side Badge, Grab Rails & Detailed Roadwheel Stations
    const shackleGeo = new THREE.TorusGeometry(0.09, 0.025, 8, 12, Math.PI * 1.25);
    const hubBoltGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.70, 6);
    hubBoltGeo.rotateZ(Math.PI / 2);

    for (const sx of [-1, 1]) {
      const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.34, 7.86), matArmorDk);
      sponson.position.set(sx * 1.59, 1.50, 0.02);
      sponson.castShadow = true;
      chassis.add(sponson);

      // Recessed rectangular LED headlight bezel + shutline + lens
      const hlPod = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.42), matArmorDk);
      hlPod.position.set(sx * 1.54, 1.26, 3.84);
      chassis.add(hlPod);

      const hlBezel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.03), matShutline);
      hlBezel.position.set(sx * 1.54, 1.25, 4.045);
      chassis.add(hlBezel);

      const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.105, 0.04), matLedWht);
      hlLens.position.set(sx * 1.54, 1.25, 4.055);
      chassis.add(hlLens);

      const fShackle = new THREE.Mesh(shackleGeo, matSteel);
      fShackle.position.set(sx * 1.18, 0.94, 4.06);
      fShackle.rotation.z = -Math.PI * 0.62;
      chassis.add(fShackle);

      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.85), matRubber);
      vent.position.set(sx * 1.54, 1.68, 2.85);
      chassis.add(vent);

      // Clean geometric splinter side skirt (no stretched text!)
      const skirtMain = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 7.45), matSkirt);
      skirtMain.position.set(sx * 1.93, 1.38, -0.05);
      skirtMain.castShadow = true;
      chassis.add(skirtMain);

      // Crisp, proportional side emblem placed cleanly on the rear quarter skirt
      const skirtBadge = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.28), matSideBadge);
      skirtBadge.position.set(sx * 1.988, 1.40, -2.35);
      skirtBadge.rotation.y = sx * Math.PI * 0.5;
      skirtBadge.renderOrder = 3;
      chassis.add(skirtBadge);

      const skirtTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 7.55), matArmorDk);
      skirtTop.position.set(sx * 1.90, 1.62, -0.05);
      skirtTop.rotation.z = -sx * 0.22;
      chassis.add(skirtTop);

      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.60, 8), matSteel);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(sx * 2.01, 1.52, -0.45);
      chassis.add(rail);

      for (let bz = -3.2; bz <= 3.2; bz += 1.6) {
        const bolt = new THREE.Mesh(geoBoltX, matSteel);
        bolt.position.set(sx * 1.99, 1.48, bz);
        chassis.add(bolt);
      }

      const fFlap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.36), matArmorDk);
      fFlap.position.set(sx * 1.60, 1.18, 3.88);
      fFlap.rotation.x = 0.36;
      chassis.add(fFlap);

      // Roadwheel hubs + 6-bolt ring detail (no cross-wheel links)
      for (const wz of BP.roadWheelZ) {
        const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 0.68, 12), matSteel);
        hubCap.rotation.z = Math.PI / 2;
        hubCap.position.set(sx * BP.trackX, BP.roadWheelY, wz);
        chassis.add(hubCap);

        for (let b = 0; b < 6; b++) {
          const ang = (b * Math.PI * 2) / 6;
          const lug = new THREE.Mesh(hubBoltGeo, matArmorDk);
          lug.position.set(sx * BP.trackX, BP.roadWheelY + Math.cos(ang) * 0.09, wz + Math.sin(ang) * 0.09);
          chassis.add(lug);
        }
      }
    }

    // Rear Armored Hatch, Clean Proportional Badge, Shackles & Multi-Element Tail-Lights
    const rearHatch = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.78, 0.14), matArmorDk);
    rearHatch.position.set(0, 1.26, -4.05);
    chassis.add(rearHatch);

    const rearTag = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.29), matRearBadge);
    rearTag.rotation.y = Math.PI;
    rearTag.position.set(0, 1.42, -4.125);
    rearTag.renderOrder = 3;
    chassis.add(rearTag);

    for (const sx of [-1.25, 1.25]) {
      const rShackle = new THREE.Mesh(shackleGeo, matSteel);
      rShackle.position.set(sx, 0.90, -4.08);
      rShackle.rotation.z = Math.PI * 0.38;
      chassis.add(rShackle);

      const tlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.14), matArmorDk);
      tlHousing.position.set(sx, 1.08, -4.04);
      chassis.add(tlHousing);

      const tlBezel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 0.025), matShutline);
      tlBezel.position.set(sx, 1.08, -4.11);
      chassis.add(tlBezel);

      const tlRed = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.125, 0.035), matRedAcc);
      tlRed.position.set(sx - 0.06, 1.08, -4.118);
      chassis.add(tlRed);

      const tlRev = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.105, 0.035), matLedWht);
      tlRev.position.set(sx + 0.15, 1.08, -4.118);
      chassis.add(tlRev);
    }

    // Optional STURM Front Wedge Plow (Toggleable in Garage)
    p140SturmGroup = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.86, 0.22), matArmorDk);
    blade.position.set(0, 0.92, 4.46);
    blade.rotation.x = 0.28;
    blade.castShadow = true;
    p140SturmGroup.add(blade);

    const bladeEdge = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.16, 0.26), matSteel);
    bladeEdge.position.set(0, 0.50, 4.58);
    p140SturmGroup.add(bladeEdge);

    for (const sx of [-1.25, 1.25]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.85), matSteel);
      arm.position.set(sx, 0.90, 4.06);
      p140SturmGroup.add(arm);
    }
    p140SturmGroup.visible = false;
    chassis.add(p140SturmGroup);

    // =========================================================================
    // 3. DRIVE SPROCKETS, IDLERS & HIGH-DETAIL CLOSED-LOOP TRACKS
    // =========================================================================
    const sprGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.66, 16);
    sprGeo.rotateZ(Math.PI / 2);
    const idlGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.64, 18);
    idlGeo.rotateZ(Math.PI / 2);
    const trackIdlers = [];
    const trackSprockets = [];

    for (const sx of [-1, 1]) {
      const spr = new THREE.Mesh(sprGeo, matSteel);
      spr.position.set(sx * BP.trackX, 1.06, 3.62);
      chassis.add(spr);
      trackSprockets.push(spr);

      const idl = new THREE.Mesh(idlGeo, matSteel);
      idl.position.set(sx * BP.trackX, 1.04, -3.58);
      chassis.add(idl);
      trackIdlers.push(idl);
    }

    const makeTrackSide = (sx) => {
      const tx = sx * BP.trackX;
      const loopSpans = [];
      const cleats = [];
      // 22 track link spans + 64 heavy grouser/end-connector links for fine articulation
      for (let k = 0; k < 22; k++) {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.095, 0.78), matTrack);
        seg.castShadow = true;
        seg.receiveShadow = true;
        root.add(seg);
        loopSpans.push(seg);
      }
      for (let c = 0; c < 64; c++) {
        const cl = new THREE.Mesh(new THREE.BoxGeometry(0.77, 0.075, 0.14), matGrouser);
        cl.castShadow = true;
        root.add(cl);
        cleats.push(cl);
      }
      return { sx, tx, loopSpans, cleats, isP140: true };
    };

    trackSys = {
      left: makeTrackSide(-1),
      right: makeTrackSide(1),
      idlers: trackIdlers,
      sprockets: trackSprockets,
      isP140: true
    };

    // =========================================================================
    // 4. FACETED STEALTH TURRET + NON-CLIPPING BADGES + HATCHES + APS/LWS/FLIR
    // =========================================================================
    tankTurretPivot = new THREE.Group();
    tankTurretPivot.position.set(0, BP.turretPivotY, BP.turretPivotZ);
    chassis.add(tankTurretPivot);

    const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.42, 0.14, 24), matArmorDk);
    turRing.position.set(0, 0.05, 0.05);
    tankTurretPivot.add(turRing);

    const tVerts = [
      [-0.58, 0.12,  1.88], [ 0.58, 0.12,  1.88],
      [-1.32, 0.12,  0.75], [ 1.32, 0.12,  0.75],
      [-1.28, 0.12, -1.15], [ 1.28, 0.12, -1.15],
      [-1.02, 0.24, -2.42], [ 1.02, 0.24, -2.42],

      [-0.54, 0.48,  2.26], [ 0.54, 0.48,  2.26],
      [-1.62, 0.50,  0.82], [ 1.62, 0.50,  0.82],
      [-1.56, 0.52, -1.15], [ 1.56, 0.52, -1.15],
      [-1.24, 0.54, -2.56], [ 1.24, 0.54, -2.56],

      [-0.48, 0.80,  1.68], [ 0.48, 0.80,  1.68],
      [-1.22, BP.turretRoofY,  0.62], [ 1.22, BP.turretRoofY,  0.62],
      [-1.18, 0.86, -1.12], [ 1.18, 0.86, -1.12],
      [-0.98, 0.86, -2.46], [ 0.98, 0.86, -2.46]
    ];
    const tFaces = [
      [0, 1, 9, 8], [8, 9, 17, 16],
      [0, 8, 10, 2], [8, 16, 18, 10],
      [1, 3, 11, 9], [9, 11, 19, 17],
      [2, 10, 12, 4], [10, 18, 20, 12],
      [3, 5, 13, 11], [11, 13, 21, 19],
      [4, 12, 14, 6], [12, 20, 22, 14],
      [5, 7, 15, 13], [13, 15, 23, 21],
      [6, 14, 15, 7], [14, 22, 23, 15],
      [16, 17, 19, 18], [18, 19, 21, 20], [20, 21, 23, 22],
      [0, 2, 3, 1], [2, 4, 5, 3], [4, 6, 7, 5]
    ];
    tankTurretPivot.add(this._buildFacetedMesh(tVerts, tFaces, matCamo));

    const lwsMaterials = [];
    const apsLedMaterials = [];

    for (const sx of [-1, 1]) {
      const cheekSlab = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.26, 0.92), matNERA);
      cheekSlab.position.set(sx * 0.96, 0.46, 1.38);
      cheekSlab.rotation.y = sx * 0.56;
      cheekSlab.rotation.z = -sx * 0.34;
      cheekSlab.castShadow = true;
      tankTurretPivot.add(cheekSlab);

      const sideBox = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.32, 1.18), matArmorDk);
      sideBox.position.set(sx * 1.42, 0.52, -1.78);
      sideBox.rotation.y = -sx * 0.20;
      tankTurretPivot.add(sideBox);

      for (const lz of [-2.10, -1.46]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.06), matSteel);
        strap.position.set(sx * 1.42, 0.64, lz);
        strap.rotation.y = -sx * 0.20;
        tankTurretPivot.add(strap);
      }

      // Flush non-clipping turret side badge set cleanly outside the mid-belt ridge (x = ±1.635)
      const sidePl = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.28), matSideBadge);
      sidePl.position.set(sx * 1.635, 0.54, -0.16);
      sidePl.rotation.y = sx * Math.PI * 0.5;
      sidePl.renderOrder = 3;
      tankTurretPivot.add(sidePl);

      const turRail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.92, 8), matSteel);
      turRail.rotation.x = Math.PI / 2;
      turRail.position.set(sx * 1.54, 0.62, -1.78);
      tankTurretPivot.add(turRail);

      const nvdFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.16), matArmorDk);
      nvdFrame.position.set(sx * 0.36, BP.turretRoofY + 0.03, 0.92);
      tankTurretPivot.add(nvdFrame);

      const nvdGlass = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.03), matOpticGl);
      nvdGlass.position.set(sx * 0.36, BP.turretRoofY + 0.04, 0.995);
      tankTurretPivot.add(nvdGlass);
    }

    // Commander & Loader hatches + rear bustle blow-out panels
    for (const [hx, hz] of [[-0.22, -0.52], [0.42, -0.58]]) {
      const hatchRim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.06, 16), matArmorDk);
      hatchRim.position.set(hx, BP.turretRoofY + 0.02, hz);
      tankTurretPivot.add(hatchRim);

      const hatchLid = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.31, 0.03, 16), matCamo);
      hatchLid.position.set(hx, BP.turretRoofY + 0.05, hz);
      tankTurretPivot.add(hatchLid);
    }

    for (const bx of [-0.46, 0.46]) {
      const blowOut = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.05), matArmorDk);
      blowOut.position.set(bx, 0.89, -1.78);
      tankTurretPivot.add(blowOut);
    }

    // Donnerschild A7 APS Corner Pods + Countermeasure Tubes + LWS Sensors
    const apsLauncherGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.30, 10);
    apsLauncherGeo.rotateX(Math.PI / 2);

    for (const [ax, az] of [[-1.32, 0.86], [1.32, 0.86], [-1.22, -2.35], [1.22, -2.35]]) {
      const zSign = az > 0 ? 1 : -1;
      const xSign = ax > 0 ? 1 : -1;

      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.28), matSteel);
      pod.position.set(ax, 0.78, az);
      tankTurretPivot.add(pod);

      const apsMat = matRedAcc.clone();
      apsLedMaterials.push(apsMat);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.04), apsMat);
      led.position.set(ax, 0.82, az + zSign * 0.145);
      tankTurretPivot.add(led);

      for (const dy of [-0.045, 0.055]) {
        const tube = new THREE.Mesh(apsLauncherGeo, matArmorDk);
        tube.position.set(ax + xSign * 0.15, 0.76 + dy, az);
        tankTurretPivot.add(tube);
      }

      const lwsPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.055, 10), matArmorDk);
      lwsPuck.position.set(ax, 0.92, az);
      tankTurretPivot.add(lwsPuck);

      const lwsMat = matAmberLw.clone();
      lwsMaterials.push(lwsMat);
      const lwsPip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), lwsMat);
      lwsPip.position.set(ax + xSign * 0.055, 0.93, az + zSign * 0.055);
      tankTurretPivot.add(lwsPip);
    }

    p140ApsFlash = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 14, 12),
      new THREE.MeshBasicMaterial({
        color: 0x00f5ff,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        wireframe: true
      })
    );
    p140ApsFlash.position.y = 0.55;
    p140ApsFlash.visible = false;
    tankTurretPivot.add(p140ApsFlash);

    // Panoramic Zielfalken-IV FLIR Mast (Swiveling Head) + Whip Antennas (Swaying)
    const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 12), matArmorDk);
    mastBase.position.set(-0.68, 0.94, 0.15);
    tankTurretPivot.add(mastBase);

    const mastStem = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.24), matSteel);
    mastStem.position.set(-0.68, 1.18, 0.15);
    tankTurretPivot.add(mastStem);

    const mastHead = new THREE.Group();
    mastHead.position.set(-0.68, 1.46, 0.15);
    const mastBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.40), matNERA);
    mastBody.castShadow = true;
    mastHead.add(mastBody);

    const mastHood = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12, 1, true), matArmorDk);
    mastHood.rotation.x = Math.PI / 2;
    mastHood.position.set(0, 0.01, 0.23);
    mastHead.add(mastHood);

    const mastLens = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.04, 12), matOpticGl);
    mastLens.rotation.x = Math.PI / 2;
    mastLens.position.set(0, 0.01, 0.20);
    mastHead.add(mastLens);

    const mastLaserPip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.03), matRedAcc);
    mastLaserPip.position.set(0.15, 0, 0.205);
    mastHead.add(mastLaserPip);
    tankTurretPivot.add(mastHead);

    const whipAntennas = [];
    for (const ax of [-0.92, 0.92]) {
      const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.22, 8), matArmorDk);
      antBase.position.set(ax, 0.96, -2.25);
      tankTurretPivot.add(antBase);

      const antPivot = new THREE.Group();
      antPivot.position.set(ax, 1.06, -2.25);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 2.95, 5), matSteel);
      ant.position.set(0, 1.475, 0);
      antPivot.add(ant);
      tankTurretPivot.add(antPivot);
      whipAntennas.push(antPivot);
    }

    // =========================================================================
    // 5. INDEPENDENTLY ROTATING REMOTE 40mm AUTOKANONE TURRET (HOLLOW BORE)
    // =========================================================================
    p140RwsPivot = new THREE.Group();
    p140RwsPivot.position.set(BP.rwsX, BP.turretRoofY, BP.rwsZ);
    tankTurretPivot.add(p140RwsPivot);

    const rwsCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.14, 16), matArmorDk);
    rwsCollar.position.y = 0.07;
    p140RwsPivot.add(rwsCollar);

    const rwsPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.28, 14), matSteel);
    rwsPedestal.position.y = 0.26;
    p140RwsPivot.add(rwsPedestal);

    for (const yx of [-0.26, 0.26]) {
      const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.22), matArmorDk);
      yoke.position.set(yx, 0.44, 0.02);
      p140RwsPivot.add(yoke);
    }

    p140RwsGunPitch = new THREE.Group();
    p140RwsGunPitch.position.set(0, BP.rwsPitchY, BP.rwsPitchZ);
    p140RwsPivot.add(p140RwsGunPitch);

    const rwsCradle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.72), matNERA);
    rwsCradle.position.set(0, 0, 0.02);
    rwsCradle.castShadow = true;
    p140RwsGunPitch.add(rwsCradle);

    const rwsAmmoBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.48), matArmorDk);
    rwsAmmoBox.position.set(0.34, -0.02, -0.06);
    p140RwsGunPitch.add(rwsAmmoBox);

    const rwsFeedChute = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.18), matSteel);
    rwsFeedChute.position.set(0.23, 0.02, 0.02);
    p140RwsGunPitch.add(rwsFeedChute);

    const rwsOptic = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.34), matArmorDk);
    rwsOptic.position.set(-0.32, 0.04, 0.10);
    p140RwsGunPitch.add(rwsOptic);

    const rwsLens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10), matOpticGl);
    rwsLens.rotation.x = Math.PI / 2;
    rwsLens.position.set(-0.32, 0.04, 0.28);
    p140RwsGunPitch.add(rwsLens);

    matAutoBarrelHot = matSteel.clone();
    const akLen = 2.35;
    const akBarrel = makeHollowTubeZ(0.064, BP.bore40R, akLen, matAutoBarrelHot, 12);
    akBarrel.position.set(0, 0.02, 0.32);
    p140RwsGunPitch.add(akBarrel);
    p140RwsGunPitch.add(makeBoreLinerZ(BP.bore40R, akLen * 0.45, 0.32 + akLen * 0.55));

    const akBrake = makeHollowTubeZ(0.076, BP.bore40R * 1.15, 0.26, matArmorDk, 12);
    akBrake.position.set(0, 0.02, 2.67);
    p140RwsGunPitch.add(akBrake);

    p140RwsMuzzleTip = new THREE.Object3D();
    p140RwsMuzzleTip.position.set(0, 0.02, 2.95);
    p140RwsGunPitch.add(p140RwsMuzzleTip);

    tankCoaxFlash = new THREE.Mesh(
      new THREE.ConeGeometry(0.38, 1.35, 8),
      new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.94 })
    );
    tankCoaxFlash.rotation.x = Math.PI / 2;
    tankCoaxFlash.position.set(0, 0.02, 3.60);
    tankCoaxFlash.visible = false;
    p140RwsGunPitch.add(tankCoaxFlash);

    // =========================================================================
    // 6. 140mm MAIN CANNON (TRUE HOLLOW + SLOTTED BRAKE + ALIGNED MUZZLE FLASH)
    // =========================================================================
    tankGunPitch = new THREE.Group();
    tankGunPitch.position.set(0, BP.gunPitchY, BP.gunPitchZ);
    tankTurretPivot.add(tankGunPitch);

    const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 0.58), matArmorDk);
    mantlet.rotation.x = -0.14;
    tankGunPitch.add(mantlet);

    tankBarrelSlide = new THREE.Group();
    tankGunPitch.add(tankBarrelSlide);

    const bRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.185, 2.45, 16), matCamo);
    bRoot.rotation.x = Math.PI / 2;
    bRoot.position.z = 1.25;
    bRoot.castShadow = true;
    tankBarrelSlide.add(bRoot);

    const bCollar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.24, 16), matArmorDk);
    bCollar1.rotation.x = Math.PI / 2;
    bCollar1.position.z = 2.45;
    tankBarrelSlide.add(bCollar1);

    const bEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 1.05, 16), matCamo);
    bEvac.rotation.x = Math.PI / 2;
    bEvac.position.z = 3.08;
    bEvac.castShadow = true;
    tankBarrelSlide.add(bEvac);

    for (const ez of [2.56, 3.60]) {
      const eRing = makeHollowTubeZ(0.232, 0.165, 0.04, matSteel, 16);
      eRing.position.z = ez;
      tankBarrelSlide.add(eRing);
    }

    matMainBarrelHot = matSteel.clone();
    const bTipLen = 2.24;
    const bTipStart = 3.60;
    const bTip = makeHollowTubeZ(0.142, BP.bore140R, bTipLen, matMainBarrelHot, 20);
    bTip.position.z = bTipStart;
    tankBarrelSlide.add(bTip);
    tankBarrelSlide.add(makeBoreLinerZ(BP.bore140R, bTipLen * 0.5, bTipStart + bTipLen * 0.5));

    const mbW = 0.34;
    const mbH = 0.28;
    const wallT = 0.04;
    const stepZ = BP.mbLen / BP.mbSlots;
    const ribT = 0.055;
    const slotW = Math.max(0.04, stepZ - ribT);

    for (const sy of [-1, 1]) {
      const cheekY = new THREE.Mesh(new THREE.BoxGeometry(mbW, wallT, BP.mbLen), matArmorDk);
      cheekY.position.set(0, sy * (mbH * 0.5 - wallT * 0.5), BP.mbZStart + BP.mbLen * 0.5);
      cheekY.castShadow = true;
      tankBarrelSlide.add(cheekY);
    }

    for (let s = 0; s < BP.mbSlots; s++) {
      const ribZ = BP.mbZStart + s * stepZ + slotW + ribT * 0.5;
      for (const sx of [-1, 1]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(wallT, mbH - wallT * 2, ribT), matSteel);
        rib.position.set(sx * (mbW * 0.5 - wallT * 0.5), 0, ribZ);
        rib.castShadow = true;
        tankBarrelSlide.add(rib);
      }
      const baffle = makeHollowTubeZ(mbH * 0.44, BP.bore140R * 1.18, 0.032, matSteel, 14);
      baffle.position.z = BP.mbZStart + s * stepZ + slotW * 0.5;
      tankBarrelSlide.add(baffle);
    }

    const mbCrown = makeHollowTubeZ(mbH * 0.48, BP.bore140R * 1.12, 0.045, matArmorDk, 18);
    mbCrown.position.z = BP.mbZStart + BP.mbLen - 0.045;
    tankBarrelSlide.add(mbCrown);

    tankMainFlash = new THREE.Mesh(
      new THREE.ConeGeometry(1.25, 3.85, 10),
      new THREE.MeshBasicMaterial({ color: 0x7df9ff, transparent: true, opacity: 0.94 })
    );
    tankMainFlash.rotation.x = Math.PI / 2;
    tankMainFlash.position.z = BP.mbZStart + BP.mbLen + 1.925;
    tankMainFlash.visible = false;
    tankBarrelSlide.add(tankMainFlash);

    hoodPivot.position.set(0, BP.hullDeckY, 1.75);
    const fDeckHatch = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 1.48), matCamo);
    fDeckHatch.position.set(0, 0.04, 0.74);
    hoodPivot.add(fDeckHatch);

    tankDriverHoodMesh = new THREE.Group();
    const dVis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.30), matArmorDk);
    dVis.position.set(0, 1.72, 1.58);
    tankDriverHoodMesh.add(dVis);
    const dGlass = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.04), matOpticGl);
    dGlass.position.set(0, 1.73, 1.735);
    tankDriverHoodMesh.add(dGlass);
    chassis.add(tankDriverHoodMesh);

    // =========================================================================
    // 7. LIVE ANIMATION HELPER (Called automatically from builder_vehicle_assembly.js)
    // =========================================================================
    ctx.p140Anim = (dt = 0.016, animState = {}) => {
      const t = (ctx._p140Time = (ctx._p140Time || 0) + dt);
      const speed = Math.abs(animState.speed || 0);
      const isIdle = speed < 0.25;

      const fanSpin = (isIdle ? 4.5 : 14.0 + speed * 0.6) * dt;
      for (const fan of coolingFans) fan.rotation.z += fanSpin;

      mastHead.rotation.y = isIdle
        ? Math.sin(t * 0.85) * 0.38
        : Math.sin(t * 1.4) * 0.12;

      const swayBase = Math.sin(t * 3.2) * 0.025 + Math.min(0.14, speed * 0.004);
      whipAntennas.forEach((ant, idx) => {
        const sign = idx === 0 ? 1 : -1;
        ant.rotation.x = -swayBase;
        ant.rotation.z = sign * Math.cos(t * 2.4 + idx) * 0.02;
      });

      const pulse = Math.sin(t * 14.0) > 0;
      for (const m of lwsMaterials) {
        m.color.setHex(animState.lwsAlert ? (pulse ? 0xff2a2a : 0xffb703) : 0xffb703);
      }
      for (const m of apsLedMaterials) {
        m.color.setHex(animState.apsActive ? (pulse ? 0x00f5ff : 0xffffff) : 0xe63946);
      }
    };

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
