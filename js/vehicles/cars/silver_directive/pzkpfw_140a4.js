// Auto-modularized vehicle builder: pzkpfw_140a4 (PzKpfw 140A4 "Schreckensfürst" — Gold-Standard Blueprint v2)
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
    // 0. BLUEPRINT CONSTANTS & SHARED GEOMETRY HELPERS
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

    const _tubeGeoCache = new Map();
    const getHollowTubeGeoZ = (rOuter, rInner, length, curveSegs = 12) => {
      const clampedIn = Math.max(0.004, Math.min(rInner, rOuter * 0.85));
      const key = `${rOuter.toFixed(4)}_${clampedIn.toFixed(4)}_${length.toFixed(4)}_${curveSegs}`;
      if (_tubeGeoCache.has(key)) return _tubeGeoCache.get(key);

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
      _tubeGeoCache.set(key, geo);
      return geo;
    };

    const makeHollowTubeZ = (rOuter, rInner, length, mat, curveSegs = 12, castShadow = false) => {
      const mesh = new THREE.Mesh(getHollowTubeGeoZ(rOuter, rInner, length, curveSegs), mat);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      return mesh;
    };

    const matBoreDark = new THREE.MeshStandardMaterial({
      color: 0x050608,
      roughness: 0.96,
      metalness: 0.08,
      side: THREE.DoubleSide
    });

    const makeBoreLinerZ = (rInner, length, zOffset) => {
      const rLiner = Math.max(0.003, rInner * 0.96);
      const geo = new THREE.CylinderGeometry(rLiner, rLiner, length, 10, 1, true);
      geo.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, matBoreDark);
      mesh.position.z = zOffset + length * 0.5;
      return mesh;
    };

    // =========================================================================
    // 1. WINTER-BASALT HEX-SPLINTER CAMO + DEDICATED HIGH-RES SIDE DECALS
    // =========================================================================
    const seededRand = (seedInit) => {
      let s = seedInit >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };

    const makeWinterBasaltTex = (mode = "turret") => {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 256;
      const g = cv.getContext("2d");
      const rand = seededRand(mode === "glacis" ? 0x101 : mode === "skirt" ? 0x202 : 0x303);

      // Base: Basalt Slate (#2b323b)
      g.fillStyle = "#2b323b";
      g.fillRect(0, 0, 512, 256);

      // High-contrast Swedish M90 / Saab Barracuda alpine-urban splinter polygons
      const polys = [
        { col: "#1b2026", pts: [[0, 0], [148, 0], [92, 128], [0, 96]] },
        { col: "#6e7985", pts: [[132, 0], [292, 0], [242, 122], [104, 96]] },
        { col: "#39424d", pts: [[278, 0], [438, 0], [392, 132], [252, 106]] },
        { col: "#8b96a3", pts: [[418, 0], [512, 0], [512, 142], [378, 116]] },
        { col: "#181d22", pts: [[28, 104], [204, 88], [164, 256], [0, 256]] },
        { col: "#5b6673", pts: [[184, 108], [356, 86], [386, 256], [164, 256]] },
        { col: "#232931", pts: [[344, 104], [512, 84], [512, 256], [368, 256]] },
        { col: "#c5cdd6", pts: [[84, 34], [178, 54], [144, 144], [64, 118]] },
        { col: "#adb6c2", pts: [[312, 38], [424, 24], [404, 134], [294, 118]] }
      ];
      for (const p of polys) {
        g.fillStyle = p.col;
        g.beginPath();
        g.moveTo(p.pts[0][0], p.pts[0][1]);
        for (let k = 1; k < p.pts.length; k++) g.lineTo(p.pts[k][0], p.pts[k][1]);
        g.closePath();
        g.fill();
      }

      // Subtle hexagonal Barracuda thermal-mesh imprint
      g.strokeStyle = "rgba(220, 230, 240, 0.08)";
      g.lineWidth = 1;
      const hexR = 14;
      const hexH = hexR * Math.sqrt(3);
      for (let gx = 0; gx < 540; gx += hexR * 1.5) {
        for (let gy = 0; gy < 280; gy += hexH) {
          const oy = (Math.round(gx / (hexR * 1.5)) % 2) * (hexH * 0.5);
          g.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i;
            const px = gx + Math.cos(a) * hexR;
            const py = gy + oy + Math.sin(a) * hexR;
            if (i === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          }
          g.closePath();
          g.stroke();
        }
      }

      // Crisp tactical identification stripes on glacis & skirt
      if (mode === "glacis") {
        g.fillStyle = "#e8edf2";
        g.beginPath();
        g.moveTo(160, 0); g.lineTo(198, 0); g.lineTo(168, 256); g.lineTo(130, 256);
        g.closePath();
        g.fill();

        g.fillStyle = "#e63946";
        g.beginPath();
        g.moveTo(212, 0); g.lineTo(234, 0); g.lineTo(204, 256); g.lineTo(182, 256);
        g.closePath();
        g.fill();
      } else if (mode === "skirt") {
        g.fillStyle = "#e8edf2";
        g.beginPath();
        g.moveTo(256, 0); g.lineTo(286, 0); g.lineTo(246, 256); g.lineTo(216, 256);
        g.closePath();
        g.fill();

        g.fillStyle = "#e63946";
        g.beginPath();
        g.moveTo(296, 0); g.lineTo(312, 0); g.lineTo(272, 256); g.lineTo(256, 256);
        g.closePath();
        g.fill();
      }

      // Edge-wear steel micro-scratches & lower road-slush grime wash
      for (let i = 0; i < 140; i++) {
        const x1 = rand() * 512;
        const y1 = rand() * 256;
        const ang = (rand() - 0.5) * 1.4;
        const len = 4 + rand() * 16;
        g.strokeStyle = rand() > 0.35 ? "rgba(215, 224, 234, 0.24)" : "rgba(15, 18, 22, 0.32)";
        g.lineWidth = 0.8 + rand() * 1.1;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
        g.stroke();
      }

      const grimeGrad = g.createLinearGradient(0, 152, 0, 256);
      grimeGrad.addColorStop(0, "rgba(42, 46, 52, 0)");
      grimeGrad.addColorStop(1, "rgba(28, 32, 38, 0.42)");
      g.fillStyle = grimeGrad;
      g.fillRect(0, 152, 512, 104);

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 4;
      return tex;
    };

    // Dedicated 1024x256 (4:1 aspect) high-DPI tactical decal sheet — zero UV stretching or mirroring
    const makeTacticalDecalTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 1024;
      cv.height = 256;
      const g = cv.getContext("2d");

      g.clearRect(0, 0, 1024, 256);

      // Dark translucent tactical backing plate for crisp legibility over bright/dark camo
      g.fillStyle = "rgba(16, 20, 26, 0.72)";
      g.fillRect(16, 28, 992, 200);
      g.strokeStyle = "rgba(232, 238, 245, 0.45)";
      g.lineWidth = 3;
      g.strokeRect(16, 28, 992, 200);

      // Crimson accent bar on left
      g.fillStyle = "#e63946";
      g.fillRect(16, 28, 16, 200);

      // Unit Number Box ("07")
      g.strokeStyle = "#f1f5f9";
      g.lineWidth = 5;
      g.strokeRect(52, 48, 154, 160);
      g.fillStyle = "#e63946";
      g.font = "900 112px monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("07", 129, 134);

      // Silver Directive Cross Emblem
      const cx = 286, cy = 128;
      g.fillStyle = "#f1f5f9";
      g.fillRect(cx - 46, cy - 16, 92, 32);
      g.fillRect(cx - 16, cy - 46, 32, 92);
      g.fillStyle = "#12161c";
      g.fillRect(cx - 38, cy - 9, 76, 18);
      g.fillRect(cx - 9, cy - 38, 18, 76);

      // Crisp Motto & Chassis Stencil (plenty of horizontal room on 1024px canvas)
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      g.fillStyle = "#0b0e12";
      g.font = "italic 900 50px Georgia, serif";
      g.fillText("FOR THE IMPERIUM!", 364, 114);
      g.fillStyle = "#ff4d5a";
      g.fillText("FOR THE IMPERIUM!", 361, 111);

      g.fillStyle = "#e2e8f0";
      g.font = "bold 28px monospace";
      g.fillText("SCHRECKENSFÜRST • PzKpfw 140A4", 362, 162);

      g.fillStyle = "#94a3b8";
      g.font = "bold 20px monospace";
      g.fillText("SILVER DIRECTIVE // 7TH HEAVY ARMOR", 362, 196);

      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 8;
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

      for (let i = 0; i < 2400; i++) {
        const x = Math.floor(rand() * 256);
        const y = Math.floor(rand() * 256);
        const v = 102 + Math.floor(rand() * 52);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 2, 2);
      }

      g.strokeStyle = "#b4b4b4";
      g.lineWidth = 2;
      g.strokeRect(10, 10, 236, 236);

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(5, 5);
      return tex;
    };

    const camoTex   = makeWinterBasaltTex("turret");
    const glacisTex = makeWinterBasaltTex("glacis");
    const skirtTex  = makeWinterBasaltTex("skirt");
    const decalTex  = makeTacticalDecalTex();
    const armorBump = makeArmorBumpTex();

    const matCamo    = new THREE.MeshStandardMaterial({ map: camoTex, bumpMap: armorBump, bumpScale: 0.012, roughness: 0.72, metalness: 0.32, flatShading: true });
    const matGlacis  = new THREE.MeshStandardMaterial({ map: glacisTex, bumpMap: armorBump, bumpScale: 0.012, roughness: 0.70, metalness: 0.32 });
    const matSkirt   = new THREE.MeshStandardMaterial({ map: skirtTex, bumpMap: armorBump, bumpScale: 0.012, roughness: 0.72, metalness: 0.30 });
    const matDecal   = new THREE.MeshStandardMaterial({
      map: decalTex,
      transparent: true,
      roughness: 0.62,
      metalness: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1b2026, bumpMap: armorBump, bumpScale: 0.014, roughness: 0.78, metalness: 0.45 });
    const matNERA    = new THREE.MeshStandardMaterial({ color: 0x363f4a, bumpMap: armorBump, bumpScale: 0.014, roughness: 0.70, metalness: 0.40, flatShading: true });
    const matSteel   = new THREE.MeshStandardMaterial({ color: 0x4c5663, bumpMap: armorBump, bumpScale: 0.010, roughness: 0.45, metalness: 0.84 });
    const matTrack   = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.90, metalness: 0.45 });
    const matGrouser = new THREE.MeshStandardMaterial({ color: 0x626c78, roughness: 0.50, metalness: 0.84 });
    const matOpticGl = new THREE.MeshStandardMaterial({ color: 0x0e1724, roughness: 0.08, metalness: 0.92 });
    const matRedAcc  = new THREE.MeshBasicMaterial({ color: 0xe63946 });
    const matAmberLw = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const matLedWht  = new THREE.MeshBasicMaterial({ color: 0xeaf8ff });

    // Single shared dynamic indicator materials (replaces 8 cloned materials)
    const matLwsDynamic = matAmberLw.clone();
    const matApsDynamic = matRedAcc.clone();

    const geoBoltX = new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6);
    geoBoltX.rotateZ(Math.PI / 2);

    if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
    chassis.userData.extraShellMats.push(matCamo, matGlacis, matSkirt, matDecal, matArmorDk, matNERA, matSteel, matRubber);

    // =========================================================================
    // 2. HULL, RECESSED V12 BAY, GRAB RAILS, WHEEL HUBS & RECESSED TAIL LIGHTS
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
    const hullMesh = this._extrudeSideProfile(hullShape, 2.54, matCamo, 0.03, 0.04);
    hullMesh.castShadow = true;
    chassis.add(hullMesh);

    const cheekShape = new THREE.Shape();
    cheekShape.moveTo(1.72, 0.84);
    cheekShape.lineTo(3.74, 0.84);
    cheekShape.lineTo(3.74, 1.25);
    cheekShape.lineTo(1.72, BP.hullDeckY);
    cheekShape.closePath();
    const cheekProto = this._extrudeSideProfile(cheekShape, 0.24, matCamo, 0.01, 0.01);
    for (const sx of [-1, 1]) {
      const cheek = cheekProto.clone();
      cheek.position.x = sx * 1.15;
      chassis.add(cheek);
    }

    const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.06, 1.84), matArmorDk);
    bayFloor.position.set(0, 0.85, 2.70);
    chassis.add(bayFloor);

    const bayFirewall = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.78, 0.08), matArmorDk);
    bayFirewall.position.set(0, 1.24, 1.78);
    chassis.add(bayFirewall);

    // Consolidated engine deck glacis hood (fixes duplicate hoodPivot offset & Z-fight)
    hoodPivot.position.set(0, BP.hullDeckY, 1.72);
    hoodPivot.rotation.x = 0.20;
    const glacisPlate = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 2.12), matGlacis);
    glacisPlate.position.set(0, 0.02, 1.04);
    glacisPlate.castShadow = true;
    hoodPivot.add(glacisPlate);

    const fDeckHatch = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.04, 1.26), matCamo);
    fDeckHatch.position.set(0, 0.065, 0.78);
    hoodPivot.add(fDeckHatch);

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

    const geoBank  = new THREE.BoxGeometry(0.46, 0.34, 1.56);
    const geoInj   = new THREE.CylinderGeometry(0.04, 0.04, 0.14, 6);
    const geoTurbo = new THREE.TorusGeometry(0.14, 0.055, 6, 10);
    geoTurbo.rotateY(Math.PI / 2);
    const geoPipe  = new THREE.CylinderGeometry(0.055, 0.055, 1.48, 8);
    geoPipe.rotateX(Math.PI / 2);

    const coolingFans = [];
    for (const sx of [-1, 1]) {
      const bank = new THREE.Mesh(geoBank, ppMatRed);
      bank.position.set(sx * 0.56, 0.36, 0);
      bank.rotation.z = sx * -0.42;
      ppGrp.add(bank);

      for (let ci = -2; ci <= 3; ci++) {
        const inj = new THREE.Mesh(geoInj, ppMatBrass);
        inj.position.set(sx * 0.62, 0.52, ci * 0.24 - 0.12);
        ppGrp.add(inj);
      }

      for (const tz of [-0.42, 0.42]) {
        const turbo = new THREE.Mesh(geoTurbo, ppMatAlum);
        turbo.position.set(sx * 0.84, 0.28, tz);
        ppGrp.add(turbo);
      }

      const pipe = new THREE.Mesh(geoPipe, ppMatAlum);
      pipe.position.set(sx * 0.28, 0.54, 0.06);
      ppGrp.add(pipe);

      const coolantCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.52, 0.22, 0.92),
        new THREE.Vector3(sx * 0.72, 0.46, 0.55),
        new THREE.Vector3(sx * 0.66, 0.44, -0.15)
      ]);
      ppGrp.add(new THREE.Mesh(new THREE.TubeGeometry(coolantCurve, 10, 0.032, 6, false), ppMatBrass));
    }

    const radCore = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 0.22), ppMatAlum);
    radCore.position.set(0, 0.14, 0.98);
    ppGrp.add(radCore);

    const geoFanRing  = new THREE.TorusGeometry(0.24, 0.03, 6, 12);
    const geoFanBlade = new THREE.BoxGeometry(0.05, 0.36, 0.02);
    for (const fx of [-0.45, 0.45]) {
      const fanRing = new THREE.Mesh(geoFanRing, ppMatBlk);
      fanRing.position.set(fx, 0.16, 1.12);
      ppGrp.add(fanRing);

      const fanRotor = new THREE.Group();
      fanRotor.position.set(fx, 0.16, 1.11);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(geoFanBlade, ppMatAlum);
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

    // Sponsons, Headlights, Skirts, Non-Mirrored 4:1 Side Decals, Grab Rails & Wheel Hubs
    const shackleGeo     = new THREE.TorusGeometry(0.09, 0.025, 6, 10, Math.PI * 1.25);
    const geoSponson     = new THREE.BoxGeometry(0.70, 0.34, 7.86);
    const geoHlPod       = new THREE.BoxGeometry(0.56, 0.24, 0.42);
    const geoHlLens      = new THREE.BoxGeometry(0.38, 0.11, 0.05);
    const geoVent        = new THREE.BoxGeometry(0.52, 0.06, 0.85);
    const geoSkirtMain   = new THREE.BoxGeometry(0.11, 0.42, 7.45);
    const geoSkirtTop    = new THREE.BoxGeometry(0.16, 0.14, 7.55);
    const geoSkirtDecal  = new THREE.PlaneGeometry(1.52, 0.38); // Exact 4:1 aspect matching 1024x256 decalTex
    const geoRail        = new THREE.CylinderGeometry(0.018, 0.018, 2.60, 6);
    geoRail.rotateX(Math.PI / 2);
    const geoFlap        = new THREE.BoxGeometry(0.68, 0.26, 0.36);
    const geoHubCap      = new THREE.CylinderGeometry(0.14, 0.16, 0.66, 10);
    geoHubCap.rotateZ(Math.PI / 2);
    const geoMarkerLight = new THREE.BoxGeometry(0.04, 0.06, 0.12);

    for (const sx of [-1, 1]) {
      const sponson = new THREE.Mesh(geoSponson, matArmorDk);
      sponson.position.set(sx * 1.59, 1.50, 0.02);
      chassis.add(sponson);

      const hlPod = new THREE.Mesh(geoHlPod, matArmorDk);
      hlPod.position.set(sx * 1.54, 1.26, 3.84);
      chassis.add(hlPod);

      const hlLens = new THREE.Mesh(geoHlLens, matLedWht);
      hlLens.position.set(sx * 1.54, 1.25, 4.05);
      chassis.add(hlLens);

      // Front amber & rear red convoy clearance markers
      const fMarker = new THREE.Mesh(geoMarkerLight, matAmberLw);
      fMarker.position.set(sx * 1.95, 1.50, 3.76);
      chassis.add(fMarker);

      const rMarker = new THREE.Mesh(geoMarkerLight, matRedAcc);
      rMarker.position.set(sx * 1.95, 1.50, -3.76);
      chassis.add(rMarker);

      const fShackle = new THREE.Mesh(shackleGeo, matSteel);
      fShackle.position.set(sx * 1.18, 0.94, 4.06);
      fShackle.rotation.z = -Math.PI * 0.62;
      chassis.add(fShackle);

      const vent = new THREE.Mesh(geoVent, matRubber);
      vent.position.set(sx * 1.54, 1.68, 2.85);
      chassis.add(vent);

      const skirtMain = new THREE.Mesh(geoSkirtMain, matSkirt);
      skirtMain.position.set(sx * 1.93, 1.38, -0.05);
      skirtMain.castShadow = true;
      chassis.add(skirtMain);

      // Dedicated non-mirrored 4:1 decal plaque on each side skirt
      const skirtDecal = new THREE.Mesh(geoSkirtDecal, matDecal);
      skirtDecal.position.set(sx * 1.988, 1.37, 1.15);
      skirtDecal.rotation.y = sx * (Math.PI * 0.5);
      chassis.add(skirtDecal);

      const skirtTop = new THREE.Mesh(geoSkirtTop, matArmorDk);
      skirtTop.position.set(sx * 1.90, 1.62, -0.05);
      skirtTop.rotation.z = -sx * 0.22;
      chassis.add(skirtTop);

      const rail = new THREE.Mesh(geoRail, matSteel);
      rail.position.set(sx * 2.01, 1.52, -0.45);
      chassis.add(rail);

      for (let bz = -3.2; bz <= 3.2; bz += 1.6) {
        const bolt = new THREE.Mesh(geoBoltX, matSteel);
        bolt.position.set(sx * 1.99, 1.48, bz);
        chassis.add(bolt);
      }

      const fFlap = new THREE.Mesh(geoFlap, matArmorDk);
      fFlap.position.set(sx * 1.60, 1.18, 3.88);
      fFlap.rotation.x = 0.36;
      chassis.add(fFlap);

      for (const wz of BP.roadWheelZ) {
        const hubCap = new THREE.Mesh(geoHubCap, matSteel);
        hubCap.position.set(sx * BP.trackX, BP.roadWheelY, wz);
        chassis.add(hubCap);
      }
    }

    // Rear Armored Hatch, High-Res Insignia, Shackles & Recessed Tail-Light Clusters
    const rearHatch = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.78, 0.14), matArmorDk);
    rearHatch.position.set(0, 1.26, -4.05);
    chassis.add(rearHatch);

    const rearTag = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.34), matDecal);
    rearTag.rotation.y = Math.PI;
    rearTag.position.set(0, 1.28, -4.125);
    chassis.add(rearTag);

    const geoTlHousing = new THREE.BoxGeometry(0.46, 0.22, 0.14);
    const geoTlRed     = new THREE.BoxGeometry(0.28, 0.13, 0.04);
    const geoTlRev     = new THREE.BoxGeometry(0.10, 0.11, 0.04);

    for (const sx of [-1.25, 1.25]) {
      const rShackle = new THREE.Mesh(shackleGeo, matSteel);
      rShackle.position.set(sx, 0.90, -4.08);
      rShackle.rotation.z = Math.PI * 0.38;
      chassis.add(rShackle);

      const tlHousing = new THREE.Mesh(geoTlHousing, matArmorDk);
      tlHousing.position.set(sx, 1.08, -4.04);
      chassis.add(tlHousing);

      const tlRed = new THREE.Mesh(geoTlRed, matRedAcc);
      tlRed.position.set(sx - 0.06, 1.08, -4.115);
      chassis.add(tlRed);

      const tlRev = new THREE.Mesh(geoTlRev, matLedWht);
      tlRev.position.set(sx + 0.15, 1.08, -4.115);
      chassis.add(tlRev);
    }

    // Optional STURM Front Wedge Plow (Toggleable in Garage)
    p140SturmGroup = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.86, 0.22), matArmorDk);
    blade.position.set(0, 0.92, 4.46);
    blade.rotation.x = 0.28;
    p140SturmGroup.add(blade);

    const bladeEdge = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.16, 0.26), matSteel);
    bladeEdge.position.set(0, 0.50, 4.58);
    p140SturmGroup.add(bladeEdge);

    const geoPlowArm = new THREE.BoxGeometry(0.22, 0.24, 0.85);
    for (const sx of [-1.25, 1.25]) {
      const arm = new THREE.Mesh(geoPlowArm, matSteel);
      arm.position.set(sx, 0.90, 4.06);
      p140SturmGroup.add(arm);
    }
    p140SturmGroup.visible = false;
    chassis.add(p140SturmGroup);

    // =========================================================================
    // 3. DRIVE SPROCKETS, IDLERS & INSTANCED/OPTIMIZED CLOSED-LOOP TRACKS
    // =========================================================================
    const sprGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.66, 12);
    sprGeo.rotateZ(Math.PI / 2);
    const idlGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.64, 12);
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

    // Shared geometries + castShadow=false on individual cleats cuts ~156 shadow draw calls
    const geoTrackSpan  = new THREE.BoxGeometry(0.72, 0.10, 0.78);
    const geoTrackCleat = new THREE.BoxGeometry(0.76, 0.072, 0.15);

    const makeTrackSide = (sx) => {
      const tx = sx * BP.trackX;
      const loopSpans = [];
      const cleats = [];
      for (let k = 0; k < 22; k++) {
        const seg = new THREE.Mesh(geoTrackSpan, matTrack);
        seg.castShadow = false;
        seg.receiveShadow = true;
        root.add(seg);
        loopSpans.push(seg);
      }
      for (let c = 0; c < 56; c++) {
        const cl = new THREE.Mesh(geoTrackCleat, matGrouser);
        cl.castShadow = false;
        cl.receiveShadow = false;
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
    // 4. FACETED STEALTH TURRET + SMOKE DISCHARGERS + BUSTLE BASKET + APS/LWS/FLIR
    // =========================================================================
    tankTurretPivot = new THREE.Group();
    tankTurretPivot.position.set(0, BP.turretPivotY, BP.turretPivotZ);
    chassis.add(tankTurretPivot);

    const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.42, 0.14, 18), matArmorDk);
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
    const turretBodyMesh = this._buildFacetedMesh(tVerts, tFaces, matCamo);
    turretBodyMesh.castShadow = true;
    tankTurretPivot.add(turretBodyMesh);

    const geoCheekSlab   = new THREE.BoxGeometry(0.10, 0.26, 0.92);
    const geoSideBox     = new THREE.BoxGeometry(0.20, 0.32, 1.18);
    const geoStrap       = new THREE.BoxGeometry(0.22, 0.04, 0.06);
    const geoTurDecal    = new THREE.PlaneGeometry(1.24, 0.31); // Exact 4:1 ratio
    const geoTurRail     = new THREE.CylinderGeometry(0.015, 0.015, 0.92, 6);
    geoTurRail.rotateX(Math.PI / 2);
    const geoNvdFrame    = new THREE.BoxGeometry(0.22, 0.09, 0.16);
    const geoNvdGlass    = new THREE.BoxGeometry(0.16, 0.045, 0.03);
    const geoSmokeTube   = new THREE.CylinderGeometry(0.034, 0.034, 0.24, 8);
    geoSmokeTube.rotateX(Math.PI / 2);

    for (const sx of [-1, 1]) {
      const cheekSlab = new THREE.Mesh(geoCheekSlab, matNERA);
      cheekSlab.position.set(sx * 0.96, 0.46, 1.38);
      cheekSlab.rotation.y = sx * 0.56;
      cheekSlab.rotation.z = -sx * 0.34;
      tankTurretPivot.add(cheekSlab);

      // 4-barrel forward cheek smoke grenade discharger cluster
      const smokeCluster = new THREE.Group();
      smokeCluster.position.set(sx * 1.18, 0.56, 1.16);
      smokeCluster.rotation.set(-0.34, sx * 0.48, 0);
      for (let ti = 0; ti < 4; ti++) {
        const sTube = new THREE.Mesh(geoSmokeTube, matArmorDk);
        sTube.position.set((ti % 2 - 0.5) * 0.08, Math.floor(ti / 2) * 0.08, 0);
        smokeCluster.add(sTube);
      }
      tankTurretPivot.add(smokeCluster);

      const sideBox = new THREE.Mesh(geoSideBox, matArmorDk);
      sideBox.position.set(sx * 1.42, 0.52, -1.78);
      sideBox.rotation.y = -sx * 0.20;
      tankTurretPivot.add(sideBox);

      for (const lz of [-2.10, -1.46]) {
        const strap = new THREE.Mesh(geoStrap, matSteel);
        strap.position.set(sx * 1.42, 0.64, lz);
        strap.rotation.y = -sx * 0.20;
        tankTurretPivot.add(strap);
      }

      // Non-mirrored 4:1 turret flank tactical stencil
      const sidePl = new THREE.Mesh(geoTurDecal, matDecal);
      sidePl.position.set(sx * 1.59, 0.52, -0.18);
      sidePl.rotation.y = sx * Math.PI * 0.5;
      sidePl.rotation.z = -sx * 0.04;
      tankTurretPivot.add(sidePl);

      const turRail = new THREE.Mesh(geoTurRail, matSteel);
      turRail.position.set(sx * 1.54, 0.62, -1.78);
      tankTurretPivot.add(turRail);

      const nvdFrame = new THREE.Mesh(geoNvdFrame, matArmorDk);
      nvdFrame.position.set(sx * 0.36, BP.turretRoofY + 0.03, 0.92);
      tankTurretPivot.add(nvdFrame);

      const nvdGlass = new THREE.Mesh(geoNvdGlass, matOpticGl);
      nvdGlass.position.set(sx * 0.36, BP.turretRoofY + 0.04, 0.995);
      tankTurretPivot.add(nvdGlass);
    }

    // Rear turret bustle stowage basket
    const bustleRailRear = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.04, 0.04), matSteel);
    bustleRailRear.position.set(0, 0.72, -2.74);
    tankTurretPivot.add(bustleRailRear);
    const bustleFloor = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.03, 0.24), matArmorDk);
    bustleFloor.position.set(0, 0.54, -2.64);
    tankTurretPivot.add(bustleFloor);
    for (const bx of [-0.94, 0, 0.94]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.20, 0.04), matSteel);
      post.position.set(bx, 0.63, -2.74);
      tankTurretPivot.add(post);
    }

    const geoHatchRim = new THREE.CylinderGeometry(0.34, 0.36, 0.06, 14);
    for (const [hx, hz] of [[-0.22, -0.52], [0.42, -0.58]]) {
      const hatchRim = new THREE.Mesh(geoHatchRim, matArmorDk);
      hatchRim.position.set(hx, BP.turretRoofY + 0.02, hz);
      tankTurretPivot.add(hatchRim);
    }

    const geoBlowOut = new THREE.BoxGeometry(0.76, 0.06, 1.05);
    for (const bx of [-0.46, 0.46]) {
      const blowOut = new THREE.Mesh(geoBlowOut, matArmorDk);
      blowOut.position.set(bx, 0.89, -1.78);
      tankTurretPivot.add(blowOut);
    }

    const apsLauncherGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.30, 8);
    apsLauncherGeo.rotateX(Math.PI / 2);
    const geoApsPod  = new THREE.BoxGeometry(0.26, 0.22, 0.28);
    const geoApsLed  = new THREE.BoxGeometry(0.13, 0.05, 0.04);
    const geoLwsPuck = new THREE.CylinderGeometry(0.07, 0.08, 0.055, 8);
    const geoLwsPip  = new THREE.SphereGeometry(0.024, 6, 6);

    for (const [ax, az] of [[-1.32, 0.86], [1.32, 0.86], [-1.22, -2.35], [1.22, -2.35]]) {
      const zSign = az > 0 ? 1 : -1;
      const xSign = ax > 0 ? 1 : -1;

      const pod = new THREE.Mesh(geoApsPod, matSteel);
      pod.position.set(ax, 0.78, az);
      tankTurretPivot.add(pod);

      const led = new THREE.Mesh(geoApsLed, matApsDynamic);
      led.position.set(ax, 0.82, az + zSign * 0.145);
      tankTurretPivot.add(led);

      for (const dy of [-0.045, 0.055]) {
        const tube = new THREE.Mesh(apsLauncherGeo, matArmorDk);
        tube.position.set(ax + xSign * 0.15, 0.76 + dy, az);
        tankTurretPivot.add(tube);
      }

      const lwsPuck = new THREE.Mesh(geoLwsPuck, matArmorDk);
      lwsPuck.position.set(ax, 0.92, az);
      tankTurretPivot.add(lwsPuck);

      const lwsPip = new THREE.Mesh(geoLwsPip, matLwsDynamic);
      lwsPip.position.set(ax + xSign * 0.055, 0.93, az + zSign * 0.055);
      tankTurretPivot.add(lwsPip);
    }

    p140ApsFlash = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 12, 10),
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

    const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 10), matArmorDk);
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

    const mastHood = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10, 1, true), matArmorDk);
    mastHood.rotation.x = Math.PI / 2;
    mastHood.position.set(0, 0.01, 0.23);
    mastHead.add(mastHood);

    const mastLens = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.04, 10), matOpticGl);
    mastLens.rotation.x = Math.PI / 2;
    mastLens.position.set(0, 0.01, 0.20);
    mastHead.add(mastLens);

    const mastLaserPip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.03), matRedAcc);
    mastLaserPip.position.set(0.15, 0, 0.205);
    mastHead.add(mastLaserPip);
    tankTurretPivot.add(mastHead);

    const whipAntennas = [];
    const geoAntBase = new THREE.CylinderGeometry(0.045, 0.06, 0.22, 6);
    const geoAntWhip = new THREE.CylinderGeometry(0.012, 0.022, 2.95, 5);
    for (const ax of [-0.92, 0.92]) {
      const antBase = new THREE.Mesh(geoAntBase, matArmorDk);
      antBase.position.set(ax, 0.96, -2.25);
      tankTurretPivot.add(antBase);

      const antPivot = new THREE.Group();
      antPivot.position.set(ax, 1.06, -2.25);
      const ant = new THREE.Mesh(geoAntWhip, matSteel);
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

    const rwsCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.14, 12), matArmorDk);
    rwsCollar.position.y = 0.07;
    p140RwsPivot.add(rwsCollar);

    const rwsPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.28, 12), matSteel);
    rwsPedestal.position.y = 0.26;
    p140RwsPivot.add(rwsPedestal);

    const geoYoke = new THREE.BoxGeometry(0.08, 0.28, 0.22);
    for (const yx of [-0.26, 0.26]) {
      const yoke = new THREE.Mesh(geoYoke, matArmorDk);
      yoke.position.set(yx, 0.44, 0.02);
      p140RwsPivot.add(yoke);
    }

    p140RwsGunPitch = new THREE.Group();
    p140RwsGunPitch.position.set(0, BP.rwsPitchY, BP.rwsPitchZ);
    p140RwsPivot.add(p140RwsGunPitch);

    const rwsCradle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.72), matNERA);
    rwsCradle.position.set(0, 0, 0.02);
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

    const rwsLens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 8), matOpticGl);
    rwsLens.rotation.x = Math.PI / 2;
    rwsLens.position.set(-0.32, 0.04, 0.28);
    p140RwsGunPitch.add(rwsLens);

    matAutoBarrelHot = matSteel.clone();
    matAutoBarrelHot.emissive = new THREE.Color(0xff3b00);
    matAutoBarrelHot.emissiveIntensity = 0;

    const akLen = 2.35;
    const akBarrel = makeHollowTubeZ(0.064, BP.bore40R, akLen, matAutoBarrelHot, 10, false);
    akBarrel.position.set(0, 0.02, 0.32);
    p140RwsGunPitch.add(akBarrel);
    p140RwsGunPitch.add(makeBoreLinerZ(BP.bore40R, akLen * 0.45, 0.32 + akLen * 0.55));

    const akBrake = makeHollowTubeZ(0.076, BP.bore40R * 1.15, 0.26, matArmorDk, 10, false);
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
    // 6. 140mm MAIN CANNON (TRUE HOLLOW + SLOTTED BRAKE + HEAT-GLOW BARREL)
    // =========================================================================
    tankGunPitch = new THREE.Group();
    tankGunPitch.position.set(0, BP.gunPitchY, BP.gunPitchZ);
    tankTurretPivot.add(tankGunPitch);

    const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 0.58), matArmorDk);
    mantlet.rotation.x = -0.14;
    tankGunPitch.add(mantlet);

    tankBarrelSlide = new THREE.Group();
    tankGunPitch.add(tankBarrelSlide);

    const bRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.185, 2.45, 14), matCamo);
    bRoot.rotation.x = Math.PI / 2;
    bRoot.position.z = 1.25;
    bRoot.castShadow = true;
    tankBarrelSlide.add(bRoot);

    const bCollar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.24, 14), matArmorDk);
    bCollar1.rotation.x = Math.PI / 2;
    bCollar1.position.z = 2.45;
    tankBarrelSlide.add(bCollar1);

    const bEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 1.05, 14), matCamo);
    bEvac.rotation.x = Math.PI / 2;
    bEvac.position.z = 3.08;
    bEvac.castShadow = true;
    tankBarrelSlide.add(bEvac);

    for (const ez of [2.56, 3.60]) {
      const eRing = makeHollowTubeZ(0.232, 0.165, 0.04, matSteel, 12, false);
      eRing.position.z = ez;
      tankBarrelSlide.add(eRing);
    }

    matMainBarrelHot = matSteel.clone();
    matMainBarrelHot.emissive = new THREE.Color(0xff3b00);
    matMainBarrelHot.emissiveIntensity = 0;

    const bTipLen = 2.24;
    const bTipStart = 3.60;
    const bTip = makeHollowTubeZ(0.142, BP.bore140R, bTipLen, matMainBarrelHot, 14, true);
    bTip.position.z = bTipStart;
    tankBarrelSlide.add(bTip);
    tankBarrelSlide.add(makeBoreLinerZ(BP.bore140R, bTipLen * 0.5, bTipStart + bTipLen * 0.5));

    const mbW = 0.34;
    const mbH = 0.28;
    const wallT = 0.04;
    const stepZ = BP.mbLen / BP.mbSlots;
    const ribT = 0.055;
    const slotW = Math.max(0.04, stepZ - ribT);

    const geoCheekY = new THREE.BoxGeometry(mbW, wallT, BP.mbLen);
    for (const sy of [-1, 1]) {
      const cheekY = new THREE.Mesh(geoCheekY, matArmorDk);
      cheekY.position.set(0, sy * (mbH * 0.5 - wallT * 0.5), BP.mbZStart + BP.mbLen * 0.5);
      tankBarrelSlide.add(cheekY);
    }

    const geoMbRib = new THREE.BoxGeometry(wallT, mbH - wallT * 2, ribT);
    for (let s = 0; s < BP.mbSlots; s++) {
      const ribZ = BP.mbZStart + s * stepZ + slotW + ribT * 0.5;
      for (const sx of [-1, 1]) {
        const rib = new THREE.Mesh(geoMbRib, matSteel);
        rib.position.set(sx * (mbW * 0.5 - wallT * 0.5), 0, ribZ);
        tankBarrelSlide.add(rib);
      }
      const baffle = makeHollowTubeZ(mbH * 0.44, BP.bore140R * 1.18, 0.032, matSteel, 12, false);
      baffle.position.z = BP.mbZStart + s * stepZ + slotW * 0.5;
      tankBarrelSlide.add(baffle);
    }

    const mbCrown = makeHollowTubeZ(mbH * 0.48, BP.bore140R * 1.12, 0.045, matArmorDk, 14, false);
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

      // V12 radiator fan rotation
      const fanSpin = (isIdle ? 4.5 : 14.0 + speed * 0.6) * dt;
      for (const fan of coolingFans) fan.rotation.z += fanSpin;

      // Stabilized hunter-killer CITV mast counter-slew + horizon scan
      const turretYaw = tankTurretPivot ? tankTurretPivot.rotation.y : 0;
      mastHead.rotation.y = isIdle
        ? Math.sin(t * 0.85) * 0.42
        : -turretYaw * 0.35 + Math.sin(t * 1.4) * 0.14;

      // Dynamic whip antenna sway tied to speed + acceleration
      const accel = animState.accel || 0;
      const swayBase = Math.sin(t * 3.2) * 0.025 + Math.min(0.18, speed * 0.0045 + accel * 0.015);
      whipAntennas.forEach((ant, idx) => {
        const sign = idx === 0 ? 1 : -1;
        ant.rotation.x = -swayBase;
        ant.rotation.z = sign * Math.cos(t * 2.4 + idx) * 0.022;
      });

      // Shared LWS & APS indicator pulse
      const pulse = Math.sin(t * 14.0) > 0;
      matLwsDynamic.color.setHex(animState.lwsAlert ? (pulse ? 0xff2a2a : 0xffb703) : 0xffb703);
      matApsDynamic.color.setHex(animState.apsActive ? (pulse ? 0x00f5ff : 0xffffff) : 0xe63946);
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("pzkpfw_140a4", { arch: "military", style: "military_apc",   rhd: false, beltY: 1.72, roofY: 2.22, seatZ: -1.60, yFloor: 1.05, cabW: 1.96, windZ: 1.95, windY: 1.92, windTilt: -0.22, special: "t72_periscope" });
