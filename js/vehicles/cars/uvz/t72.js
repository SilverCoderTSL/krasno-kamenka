// Auto-modularized vehicle builder: t72 (T-72B Main Battle Tank — Kontakt-1 Gold-Standard Blueprint v3)
KK.VehicleBuilder.registerCar("t72", function(ctx) {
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
    plateText = "T-72B";
    roundHL = true;
    hlY = 1.28;
    hlZ = 3.24;
    hlSpread = 1.24;

    // =========================================================================
    // 0. REAL-WORLD T-72B DIMENSIONS (9.53m gun fwd / 6.86m hull / 3.59m wide / 2.23m roof)
    // =========================================================================
    const BP = {
      hullRearZ: -3.45,
      hullFrontZ: 3.41,     // 3.41 - (-3.45) = 6.86 m hull length
      hullDeckY: 1.46,
      fenderOuterX: 1.73,   // 3.46 m base width over fenders
      eraSkirtX: 1.795,     // 3.59 m total width with Kontakt-1 side-skirt panels
      trackCenterX: 1.38,
      trackWidth: 0.58,     // 580 mm RMSh track width
      roadWheelZ: [-2.22, -1.35, -0.48, 0.39, 1.26, 2.13],
      roadWheelY: 0.78,
      roadWheelR: 0.375,
      sprocketZ: -2.96,
      sprocketY: 0.90,
      idlerZ: 2.94,
      idlerY: 0.88,
      turretPivotY: 1.47,
      turretPivotZ: 0.14,
      turretRoofH: 0.76,    // 1.47 + 0.76 = 2.23 m exact height to turret roof
      gunPivotY: 0.36,
      gunPivotZ: 1.44,      // world Z = 1.58
      barrelLen: 4.50,      // 1.58 + 4.50 = 6.08 m muzzle -> 6.08 - (-3.45) = 9.53 m total length!
      bore125R: 0.074
    };

    // =========================================================================
    // 1. ROBUST LATHE HOLLOW BORE & SHARED GEOMETRY HELPERS
    // =========================================================================
    const _tubeGeoCache = new Map();
    const getHollowTubeGeoZ = (rOuter, rInner, length, radialSegs = 16) => {
      const clampedIn = Math.max(0.004, Math.min(rInner, rOuter * 0.86));
      const key = `${rOuter.toFixed(4)}_${clampedIn.toFixed(4)}_${length.toFixed(4)}_${radialSegs}`;
      if (_tubeGeoCache.has(key)) return _tubeGeoCache.get(key);

      const halfL = length * 0.5;
      const pts = [
        new THREE.Vector2(clampedIn, -halfL),
        new THREE.Vector2(rOuter, -halfL),
        new THREE.Vector2(rOuter,  halfL),
        new THREE.Vector2(clampedIn,  halfL),
        new THREE.Vector2(clampedIn, -halfL)
      ];
      const geo = new THREE.LatheGeometry(pts, radialSegs);
      geo.rotateX(Math.PI / 2);
      geo.translate(0, 0, halfL);
      geo.computeVertexNormals();
      _tubeGeoCache.set(key, geo);
      return geo;
    };

    const makeHollowTubeZ = (rOuter, rInner, length, mat, radialSegs = 16, castShadow = false) => {
      const mesh = new THREE.Mesh(getHollowTubeGeoZ(rOuter, rInner, length, radialSegs), mat);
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
      const geo = new THREE.CylinderGeometry(rLiner, rLiner, length, 12, 1, true);
      geo.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, matBoreDark);
      mesh.position.z = zOffset + length * 0.5;
      return mesh;
    };

    // =========================================================================
    // 2. SOVIET / RUSSIAN 3-TONE CAMO, CAST ARMOR BUMP & 4:1 TACTICAL DECALS
    // =========================================================================
    const seededRand = (seedInit) => {
      let s = seedInit >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };

    const makeSovietCamoTex = (seed = 0x72B) => {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 256;
      const g = cv.getContext("2d");
      const rand = seededRand(seed);

      g.fillStyle = "#344428";
      g.fillRect(0, 0, 512, 256);

      const blobs = [
        { col: "#574e32", pts: [[0, 14], [135, 0], [172, 74], [112, 134], [0, 114]] },
        { col: "#161b15", pts: [[146, 0], [278, 0], [244, 96], [154, 84]] },
        { col: "#293720", pts: [[254, 0], [430, 0], [410, 114], [248, 102]] },
        { col: "#554b30", pts: [[396, 12], [512, 0], [512, 136], [374, 122]] },
        { col: "#151914", pts: [[34, 114], [192, 102], [218, 256], [0, 256]] },
        { col: "#5a5033", pts: [[204, 94], [362, 108], [344, 256], [196, 256]] },
        { col: "#25311c", pts: [[342, 112], [512, 124], [512, 256], [330, 256]] }
      ];
      for (const b of blobs) {
        g.fillStyle = b.col;
        g.beginPath();
        g.moveTo(b.pts[0][0], b.pts[0][1]);
        for (let i = 1; i < b.pts.length; i++) g.lineTo(b.pts[i][0], b.pts[i][1]);
        g.closePath();
        g.fill();
      }

      for (let i = 0; i < 180; i++) {
        const x1 = rand() * 512;
        const y1 = rand() * 256;
        const len = 3 + rand() * 14;
        const ang = (rand() - 0.5) * 1.6;
        g.strokeStyle = rand() > 0.45 ? "rgba(165, 174, 158, 0.16)" : "rgba(12, 16, 11, 0.30)";
        g.lineWidth = 0.8 + rand() * 1.1;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
        g.stroke();
      }

      const grime = g.createLinearGradient(0, 148, 0, 256);
      grime.addColorStop(0, "rgba(32, 28, 20, 0)");
      grime.addColorStop(1, "rgba(24, 20, 14, 0.48)");
      g.fillStyle = grime;
      g.fillRect(0, 148, 512, 108);

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 4;
      return tex;
    };

    const makeCastArmorBumpTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 256;
      cv.height = 256;
      const g = cv.getContext("2d");
      const rand = seededRand(0x2A46);

      g.fillStyle = "#808080";
      g.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 3400; i++) {
        const x = Math.floor(rand() * 256);
        const y = Math.floor(rand() * 256);
        const v = 94 + Math.floor(rand() * 68);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 2, 2);
      }

      g.strokeStyle = "#b8b8b8";
      g.lineWidth = 2;
      g.strokeRect(8, 8, 240, 240);

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(5, 5);
      return tex;
    };

    const makeT72DecalTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 1024;
      cv.height = 256;
      const g = cv.getContext("2d");

      g.clearRect(0, 0, 1024, 256);

      g.fillStyle = "rgba(18, 24, 15, 0.72)";
      g.fillRect(20, 28, 984, 200);
      g.strokeStyle = "rgba(235, 240, 228, 0.36)";
      g.lineWidth = 3;
      g.strokeRect(20, 28, 984, 200);

      const drawStar = (cx, cy, spikes, outerR, innerR) => {
        let rot = (Math.PI / 2) * 3;
        const step = Math.PI / spikes;
        g.beginPath();
        g.moveTo(cx, cy - outerR);
        for (let i = 0; i < spikes; i++) {
          g.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
          rot += step;
          g.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
          rot += step;
        }
        g.closePath();
      };

      drawStar(145, 128, 5, 76, 30);
      g.fillStyle = "#d62828";
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = "#f4c430";
      g.stroke();

      g.textAlign = "left";
      g.textBaseline = "middle";
      g.fillStyle = "rgba(8, 12, 8, 0.9)";
      g.font = "900 132px monospace";
      g.fillText("438", 268, 136);
      g.fillStyle = "#f2f4ee";
      g.fillText("438", 263, 131);

      g.textBaseline = "alphabetic";
      g.fillStyle = "#e2e6dc";
      g.font = "bold 34px monospace";
      g.fillText("Т-72Б • КОНТАКТ-1", 565, 114);

      g.fillStyle = "#c9b37e";
      g.font = "bold 24px monospace";
      g.fillText("2А46М 125мм // ГВАРДИЯ", 565, 162);

      const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 8;
      return tex;
    };

    const camoTex   = makeSovietCamoTex(0x72B1);
    const eraTex    = makeSovietCamoTex(0x72B2);
    const castBump  = makeCastArmorBumpTex();
    const decalTex  = makeT72DecalTex();

    const paintTint  = basePaintColor.clone().lerp(new THREE.Color(0xd8e0d0), 0.58);
    const matCamo    = new THREE.MeshStandardMaterial({ map: camoTex, color: paintTint, bumpMap: castBump, bumpScale: 0.014, roughness: 0.76, metalness: 0.26 });
    const matERA     = new THREE.MeshStandardMaterial({ map: eraTex, color: paintTint, bumpMap: castBump, bumpScale: 0.010, roughness: 0.72, metalness: 0.30 });
    const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1e2618, bumpMap: castBump, bumpScale: 0.012, roughness: 0.82, metalness: 0.36 });
    const matERA5    = new THREE.MeshStandardMaterial({ color: 0x2c3b22, bumpMap: castBump, bumpScale: 0.012, roughness: 0.72, metalness: 0.38 });
    const matSteel   = new THREE.MeshStandardMaterial({ color: 0x454c54, roughness: 0.44, metalness: 0.80 });
    const matRubber  = new THREE.MeshStandardMaterial({ color: 0x17191b, roughness: 0.92, metalness: 0.12 });
    const matTrack   = new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.90, metalness: 0.45 });
    const matGrouser = new THREE.MeshStandardMaterial({ color: 0x565e66, roughness: 0.52, metalness: 0.82 });
    const matLogWood = new THREE.MeshStandardMaterial({ color: 0x624326, bumpMap: castBump, bumpScale: 0.018, roughness: 0.94 });
    const matOpticGl = new THREE.MeshStandardMaterial({ color: 0x0b241c, emissive: 0x093829, emissiveIntensity: 0.45, roughness: 0.10, metalness: 0.88 });
    const matIRLens  = new THREE.MeshStandardMaterial({ color: 0x2a0a0e, emissive: 0x450912, emissiveIntensity: 0.40, roughness: 0.12, metalness: 0.85 });
    const matShtora  = new THREE.MeshBasicMaterial({ color: 0xff1e2d });
    const matSpotGl  = new THREE.MeshStandardMaterial({ color: 0xeaf8ff, emissive: 0x93e5ff, emissiveIntensity: 1.35, roughness: 0.08, metalness: 0.65 });
    const matCopper  = new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.40, metalness: 0.82 });
    const matRedAcc  = new THREE.MeshBasicMaterial({ color: 0xe63946 });
    const matDecal   = new THREE.MeshStandardMaterial({
      map: decalTex,
      transparent: true,
      roughness: 0.65,
      metalness: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });

    if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
    chassis.userData.extraShellMats.push(matCamo, matERA, matArmorDk, matERA5, matSteel, matRubber, matDecal);
    ctx._t72Mats = {
      matCamo, matERA, matArmorDk, matERA5, matSteel, matRubber,
      matTrack, matGrouser, matOpticGl, matIRLens, matCopper, matBoreDark,
      castBump, camoTex, eraTex
    };

    // =========================================================================
    // 3. LOW-SLUNG 6.86m HULL + GLACIS KONTAKT-1 BRICKS + V-WAVEBREAKER
    // =========================================================================
    const hullShape = new THREE.Shape();
    hullShape.moveTo(BP.hullRearZ, 0.56);
    hullShape.lineTo(2.74, 0.54);
    hullShape.lineTo(BP.hullFrontZ, 1.02);
    hullShape.lineTo(1.74, BP.hullDeckY);
    hullShape.lineTo(-3.04, BP.hullDeckY);
    hullShape.lineTo(BP.hullRearZ, 1.16);
    hullShape.closePath();
    const hullMesh = this._extrudeSideProfile(hullShape, 2.16, matCamo, 0.03, 0.04);
    hullMesh.castShadow = true;
    chassis.add(hullMesh);

    const geoEraBrick = new THREE.BoxGeometry(0.25, 0.085, 0.36);
    const geoEraBolt  = new THREE.CylinderGeometry(0.014, 0.014, 0.025, 6);
    for (let row = 0; row < 3; row++) {
      const zRow = 3.06 - row * 0.38;
      const yRow = 1.11 + row * 0.102;
      for (let col = -3; col <= 3; col++) {
        if (row === 2 && Math.abs(col) <= 1) continue;
        const brick = new THREE.Mesh(geoEraBrick, matERA);
        brick.position.set(col * 0.275, yRow, zRow);
        brick.rotation.x = 0.26;
        brick.castShadow = true;
        chassis.add(brick);

        const bolt = new THREE.Mesh(geoEraBolt, matSteel);
        bolt.position.set(col * 0.275, yRow + 0.045, zRow);
        bolt.rotation.x = 0.26;
        chassis.add(bolt);
      }
    }

    for (const sx of [-1, 1]) {
      const splashWing = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 0.055), matArmorDk);
      splashWing.position.set(sx * 0.48, 1.40, 2.18);
      splashWing.rotation.y = -sx * 0.34;
      splashWing.rotation.x = 0.15;
      chassis.add(splashWing);
    }

    const geoShackle = new THREE.TorusGeometry(0.10, 0.032, 6, 10, Math.PI * 1.35);
    const geoPlowLug = new THREE.BoxGeometry(0.14, 0.18, 0.18);
    for (const sx of [-1, 1]) {
      const shackle = new THREE.Mesh(geoShackle, matSteel);
      shackle.position.set(sx * 0.88, 0.96, 3.43);
      shackle.rotation.z = -Math.PI * 0.65;
      chassis.add(shackle);

      const lug = new THREE.Mesh(geoPlowLug, matArmorDk);
      lug.position.set(sx * 0.64, 0.72, 3.16);
      chassis.add(lug);
    }

    const towCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.88, 1.00, 3.40),
      new THREE.Vector3(-0.55, 1.10, 3.32),
      new THREE.Vector3( 0.00, 1.04, 3.36),
      new THREE.Vector3( 0.55, 1.10, 3.32),
      new THREE.Vector3( 0.88, 1.00, 3.40)
    ]);
    chassis.add(new THREE.Mesh(new THREE.TubeGeometry(towCurve, 18, 0.024, 6, false), matSteel));

    tankDriverHoodMesh = new THREE.Group();
    const drvRing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.07, 14), matArmorDk);
    drvRing.position.set(0, 1.49, 1.72);
    tankDriverHoodMesh.add(drvRing);

    const drvPeriscope = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.26), matArmorDk);
    drvPeriscope.position.set(0, 1.56, 1.94);
    tankDriverHoodMesh.add(drvPeriscope);

    const drvVisor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.04), matOpticGl);
    drvVisor.position.set(0, 1.57, 2.075);
    tankDriverHoodMesh.add(drvVisor);
    chassis.add(tankDriverHoodMesh);

    // =========================================================================
    // 4. SPONSONS, EXTERNAL FENDER FUEL CELLS, SIDE SKIRTS + KONTAKT-1 PANELS
    // =========================================================================
    const geoSponson     = new THREE.BoxGeometry(0.66, 0.20, 6.72);
    const geoFrontMud    = new THREE.BoxGeometry(0.66, 0.10, 0.58);
    const geoSideMud     = new THREE.BoxGeometry(0.08, 0.24, 0.52);
    const geoRearMud     = new THREE.BoxGeometry(0.64, 0.20, 0.12);
    const geoFenderFuel  = new THREE.BoxGeometry(0.42, 0.20, 1.24);
    const geoFuelCap     = new THREE.CylinderGeometry(0.055, 0.055, 0.05, 10);
    const geoToolBox     = new THREE.BoxGeometry(0.40, 0.22, 1.48);
    const geoSkirtRub    = new THREE.BoxGeometry(0.05, 0.42, 1.04);
    const geoSideEraTile = new THREE.BoxGeometry(0.09, 0.22, 0.28);
    const geoHlGuard     = new THREE.BoxGeometry(0.26, 0.22, 0.24);
    const geoHlLens      = new THREE.CylinderGeometry(0.075, 0.075, 0.04, 12);
    geoHlLens.rotateX(Math.PI / 2);

    for (const sx of [-1, 1]) {
      const sponson = new THREE.Mesh(geoSponson, matCamo);
      sponson.position.set(sx * 1.40, 1.35, -0.02);
      sponson.castShadow = true;
      chassis.add(sponson);

      const fMud = new THREE.Mesh(geoFrontMud, matArmorDk);
      fMud.position.set(sx * 1.40, 1.23, 3.24);
      fMud.rotation.x = 0.34;
      chassis.add(fMud);

      const sMud = new THREE.Mesh(geoSideMud, matRubber);
      sMud.position.set(sx * 1.72, 1.13, 3.16);
      chassis.add(sMud);

      const rMud = new THREE.Mesh(geoRearMud, matRubber);
      rMud.position.set(sx * 1.40, 1.15, -3.44);
      rMud.rotation.x = -0.22;
      chassis.add(rMud);

      const hlCage = new THREE.Mesh(geoHlGuard, matArmorDk);
      hlCage.position.set(sx * 1.24, 1.31, 3.14);
      chassis.add(hlCage);

      const hlGlass = new THREE.Mesh(geoHlLens, matSpotGl);
      hlGlass.position.set(sx * 1.24, 1.31, 3.265);
      chassis.add(hlGlass);

      if (sx === 1) {
        for (let fi = 0; fi < 3; fi++) {
          const fz = 1.45 - fi * 1.36;
          const cell = new THREE.Mesh(geoFenderFuel, matCamo);
          cell.position.set(1.44, 1.54, fz);
          cell.castShadow = true;
          chassis.add(cell);

          const cap = new THREE.Mesh(geoFuelCap, matSteel);
          cap.position.set(1.44, 1.65, fz + 0.34);
          chassis.add(cap);
        }
      } else {
        const tBox1 = new THREE.Mesh(geoToolBox, matArmorDk);
        tBox1.position.set(-1.44, 1.55, 1.32);
        tBox1.castShadow = true;
        chassis.add(tBox1);

        const tBox2 = new THREE.Mesh(geoToolBox, matCamo);
        tBox2.position.set(-1.44, 1.55, -0.32);
        tBox2.castShadow = true;
        chassis.add(tBox2);

        const rCell = new THREE.Mesh(geoFenderFuel, matCamo);
        rCell.position.set(-1.44, 1.54, -1.78);
        chassis.add(rCell);
      }

      for (let sk = 0; sk < 6; sk++) {
        const skZ = 2.52 - sk * 1.06;
        const skirt = new THREE.Mesh(geoSkirtRub, matRubber);
        skirt.position.set(sx * 1.725, 1.11, skZ);
        chassis.add(skirt);
      }

      for (let panel = 0; panel < 4; panel++) {
        const pCenterZ = 2.52 - panel * 1.06;
        for (let row = 0; row < 2; row++) {
          for (let col = -1; col <= 1; col++) {
            const tile = new THREE.Mesh(geoSideEraTile, matERA);
            tile.position.set(
              sx * (BP.eraSkirtX - 0.045),
              1.19 - row * 0.23,
              pCenterZ + col * 0.30
            );
            tile.castShadow = true;
            chassis.add(tile);
          }
        }
      }
    }

    // =========================================================================
    // 5. V-84MS ENGINE DECK, LOUVERED GRILLES, REAR DRUMS & UNDITCHING LOG
    // =========================================================================
    hoodPivot.position.set(0, BP.hullDeckY, -1.18);
    const engDeckHatch = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 1.18), matCamo);
    engDeckHatch.position.set(0, 0.03, -0.62);
    hoodPivot.add(engDeckHatch);

    const geoLouver = new THREE.BoxGeometry(1.66, 0.035, 0.09);
    for (let lz = -0.14; lz >= -1.08; lz -= 0.15) {
      const slat = new THREE.Mesh(geoLouver, matArmorDk);
      slat.position.set(0, 0.065, lz);
      hoodPivot.add(slat);
    }

    const radiatorFans = [];
    const geoRadGrille = new THREE.BoxGeometry(0.84, 0.05, 0.72);
    const geoFanBlade  = new THREE.BoxGeometry(0.05, 0.56, 0.02);
    for (const fx of [-0.46, 0.46]) {
      const grille = new THREE.Mesh(geoRadGrille, matArmorDk);
      grille.position.set(fx, 1.48, -2.72);
      chassis.add(grille);

      const fanGroup = new THREE.Group();
      fanGroup.position.set(fx, 1.49, -2.72);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(geoFanBlade, matSteel);
        blade.rotation.y = (b * Math.PI * 2) / 5;
        fanGroup.add(blade);
      }
      chassis.add(fanGroup);
      radiatorFans.push(fanGroup);
    }

    const exhaustBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.68), matArmorDk);
    exhaustBox.position.set(-1.74, 1.36, -2.35);
    chassis.add(exhaustBox);

    const geoDrumBody = new THREE.CylinderGeometry(0.28, 0.28, 0.84, 14);
    geoDrumBody.rotateZ(Math.PI / 2);
    const geoDrumRib  = new THREE.TorusGeometry(0.284, 0.016, 6, 14);
    geoDrumRib.rotateY(Math.PI / 2);
    const geoCradle   = new THREE.BoxGeometry(0.08, 0.26, 0.48);

    for (const dx of [-0.62, 0.62]) {
      const drum = new THREE.Mesh(geoDrumBody, matCamo);
      drum.position.set(dx, 1.40, -3.66);
      drum.castShadow = true;
      chassis.add(drum);

      for (const rx of [-0.22, 0.22]) {
        const rib = new THREE.Mesh(geoDrumRib, matArmorDk);
        rib.position.set(dx + rx, 1.40, -3.66);
        chassis.add(rib);

        const cradle = new THREE.Mesh(geoCradle, matSteel);
        cradle.position.set(dx + rx, 1.28, -3.46);
        cradle.rotation.x = -0.35;
        chassis.add(cradle);
      }
    }

    const unditchLog = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.54, 12), matLogWood);
    unditchLog.rotation.z = Math.PI / 2;
    unditchLog.position.set(0, 1.00, -3.56);
    unditchLog.castShadow = true;
    chassis.add(unditchLog);

    for (const sx of [-0.95, 0.95]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.146, 0.018, 6, 12), matSteel);
      strap.rotation.y = Math.PI / 2;
      strap.position.set(sx, 1.00, -3.56);
      chassis.add(strap);

      const tlBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.20, 0.12), matArmorDk);
      tlBox.position.set(sx * 1.42, 1.30, -3.45);
      chassis.add(tlBox);

      const tlRed = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.03), matRedAcc);
      tlRed.position.set(sx * 1.42, 1.30, -3.515);
      chassis.add(tlRed);
    }

    // =========================================================================
    // 6. 6x DUAL STAMPED-STEEL ROAD WHEELS, SPROCKETS, IDLERS & RMSh TRACKS
    // =========================================================================
    const geoTireOuter = new THREE.CylinderGeometry(BP.roadWheelR, BP.roadWheelR, BP.trackWidth, 16);
    geoTireOuter.rotateZ(Math.PI / 2);
    const geoRimDish   = new THREE.CylinderGeometry(0.28, 0.28, BP.trackWidth + 0.02, 14);
    geoRimDish.rotateZ(Math.PI / 2);
    const geoWheelHub  = new THREE.CylinderGeometry(0.09, 0.10, BP.trackWidth + 0.07, 10);
    geoWheelHub.rotateZ(Math.PI / 2);
    const geoWheelRib  = new THREE.BoxGeometry(BP.trackWidth + 0.03, 0.035, 0.50);

    const idlerGeo  = new THREE.CylinderGeometry(0.32, 0.32, 0.54, 14);
    idlerGeo.rotateZ(Math.PI / 2);
    const sprockGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.56, 14);
    sprockGeo.rotateZ(Math.PI / 2);
    const rollerGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.48, 8);
    rollerGeo.rotateZ(Math.PI / 2);

    const trackIdlers = [];
    const trackSprockets = [];
    const roadWheelMeshes = [];
    const roadWheelsL = [], roadWheelsR = [];
    const rollersL = [], rollersR = [];
    const geoSprockSpoke = new THREE.BoxGeometry(0.58, 0.045, 0.62);

    for (const sx of [-1, 1]) {
      const tx = sx * BP.trackCenterX;

      const idl = new THREE.Group();
      idl.position.set(tx, BP.idlerY, BP.idlerZ);
      idl.add(new THREE.Mesh(idlerGeo, matSteel));
      const idlBar = new THREE.Mesh(geoSprockSpoke, matArmorDk);
      idlBar.scale.set(0.96, 0.9, 0.85);
      idl.add(idlBar);
      chassis.add(idl);
      trackIdlers.push(idl);

      const spr = new THREE.Group();
      spr.position.set(tx, BP.sprocketY, BP.sprocketZ);
      spr.add(new THREE.Mesh(sprockGeo, matSteel));
      for (let sp = 0; sp < 2; sp++) {
        const sBar = new THREE.Mesh(geoSprockSpoke, matArmorDk);
        sBar.rotation.x = sp * Math.PI * 0.5;
        spr.add(sBar);
      }
      chassis.add(spr);
      trackSprockets.push(spr);

      for (const rz of [1.65, 0.0, -1.65]) {
        const rol = new THREE.Mesh(rollerGeo, matArmorDk);
        rol.position.set(tx, 1.12, rz);
        chassis.add(rol);
        if (sx < 0) rollersL.push(rol); else rollersR.push(rol);
      }

      for (const wz of BP.roadWheelZ) {
        const rwGroup = new THREE.Group();
        rwGroup.position.set(tx, BP.roadWheelY, wz);
        rwGroup.userData.baseY = BP.roadWheelY;
        rwGroup.userData.wheelR = BP.roadWheelR;

        rwGroup.add(new THREE.Mesh(geoTireOuter, matRubber));
        rwGroup.add(new THREE.Mesh(geoRimDish, matCamo));
        rwGroup.add(new THREE.Mesh(geoWheelHub, matSteel));

        for (let sp = 0; sp < 3; sp++) {
          const rib = new THREE.Mesh(geoWheelRib, matArmorDk);
          rib.rotation.x = (sp * Math.PI) / 3;
          rwGroup.add(rib);
        }

        chassis.add(rwGroup);
        roadWheelMeshes.push(rwGroup);
        if (sx < 0) roadWheelsL.push(rwGroup); else roadWheelsR.push(rwGroup);
      }
    }

    const geoTrackSpan  = new THREE.BoxGeometry(BP.trackWidth, 0.075, 0.96);
    const geoTrackCleat = new THREE.BoxGeometry(BP.trackWidth + 0.04, 0.052, 0.12);

    const makeTrackSide = (sx) => {
      const tx = sx * BP.trackCenterX;
      const loopSpans = [];
      const cleats = [];
      for (let k = 0; k < 18; k++) {
        const seg = new THREE.Mesh(geoTrackSpan, matTrack);
        seg.castShadow = false;
        seg.receiveShadow = true;
        root.add(seg);
        loopSpans.push(seg);
      }
      for (let c = 0; c < 40; c++) {
        const cl = new THREE.Mesh(geoTrackCleat, matGrouser);
        cl.castShadow = false;
        cl.receiveShadow = false;
        root.add(cl);
        cleats.push(cl);
      }
      return { sx, tx, loopSpans, cleats };
    };

    trackSys = {
      left: makeTrackSide(-1),
      right: makeTrackSide(1),
      idlers: trackIdlers,
      sprockets: trackSprockets,
      roadWheelsL,
      roadWheelsR,
      rollersL,
      rollersR
    };

    // =========================================================================
    // 7. LEAN, PREDATORY SCULPTED CAST TURRET + SHARP KONTAKT-1 CHEVRON ARRAY
    // =========================================================================
    tankTurretPivot = new THREE.Group();
    tankTurretPivot.position.set(0, BP.turretPivotY, BP.turretPivotZ);
    chassis.add(tankTurretPivot);

    const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.08, 22), matArmorDk);
    turRing.position.set(0, 0.04, 0.0);
    tankTurretPivot.add(turRing);

    const domePts = [
      new THREE.Vector2(1.06, 0.04),
      new THREE.Vector2(1.26, 0.18),
      new THREE.Vector2(1.30, 0.36),
      new THREE.Vector2(1.16, 0.54),
      new THREE.Vector2(0.88, BP.turretRoofH),
      new THREE.Vector2(0.00, BP.turretRoofH)
    ];
    const domeGeo = new THREE.LatheGeometry(domePts, 28);
    domeGeo.scale(1.04, 1.0, 1.24);
    domeGeo.computeVertexNormals();
    const domeMesh = new THREE.Mesh(domeGeo, matCamo);
    domeMesh.castShadow = true;
    tankTurretPivot.add(domeMesh);

    const cheekVerts = [
      [-0.32, 0.10, 1.54], [-1.18, 0.12, 0.72], [-1.24, 0.12, -0.35],
      [-0.30, 0.42, 1.62], [-1.26, 0.44, 0.78], [-1.30, 0.44, -0.35],
      [-0.28, 0.66, 1.24], [-1.02, 0.68, 0.58], [-1.06, 0.68, -0.35]
    ];
    const cheekFaces = [
      [0, 1, 4, 3], [1, 2, 5, 4],
      [3, 4, 7, 6], [4, 5, 8, 7],
      [6, 7, 8, 6], [0, 3, 6, 0]
    ];
    tankTurretPivot.add(this._buildFacetedMesh(cheekVerts, cheekFaces, matCamo, 0.35));
    const rightCheekVerts = cheekVerts.map(v => [-v[0], v[1], v[2]]);
    const rightCheekFaces = cheekFaces.map(f => [...f].reverse());
    tankTurretPivot.add(this._buildFacetedMesh(rightCheekVerts, rightCheekFaces, matCamo, 0.35));

    const geoTurEraMain = new THREE.BoxGeometry(0.28, 0.16, 0.16);
    const geoEraMount   = new THREE.BoxGeometry(0.24, 0.12, 0.08);
    const cheekAngles = [-1.12, -0.88, -0.64, -0.40, 0.40, 0.64, 0.88, 1.12];
    for (const ang of cheekAngles) {
      const s = Math.sin(ang);
      const c = Math.cos(ang);

      const eraLow = new THREE.Mesh(geoTurEraMain, matERA);
      eraLow.position.set(s * 1.38, 0.25, c * 1.68);
      eraLow.rotation.y = ang * 0.92;
      eraLow.rotation.x = -0.24;
      eraLow.castShadow = true;
      tankTurretPivot.add(eraLow);

      const bracketLow = new THREE.Mesh(geoEraMount, matArmorDk);
      bracketLow.position.set(s * 1.30, 0.24, c * 1.58);
      bracketLow.rotation.y = ang * 0.92;
      tankTurretPivot.add(bracketLow);

      const eraHigh = new THREE.Mesh(geoTurEraMain, matERA);
      eraHigh.position.set(s * 1.28, 0.44, c * 1.56);
      eraHigh.rotation.y = ang * 0.92;
      eraHigh.rotation.x = -0.34;
      eraHigh.castShadow = true;
      tankTurretPivot.add(eraHigh);
    }

    const geoRoofEra = new THREE.BoxGeometry(0.25, 0.075, 0.32);
    for (const rx of [-0.72, -0.43, -0.14, 0.14, 0.43, 0.72]) {
      const rEra = new THREE.Mesh(geoRoofEra, matERA);
      rEra.position.set(rx, BP.turretRoofH + 0.025, 0.88 - Math.abs(rx) * 0.30);
      rEra.rotation.x = 0.07;
      rEra.castShadow = true;
      tankTurretPivot.add(rEra);
    }

    // 8x System 902A "Tucha" 81mm Smoke Grenade Dischargers (Left Turret Cheek)
    const smokeBank = new THREE.Group();
    smokeBank.position.set(-1.32, 0.42, 0.46);
    smokeBank.rotation.set(-0.36, -0.52, 0.18);
    const geoSmokeTube = new THREE.CylinderGeometry(0.036, 0.040, 0.36, 8);
    geoSmokeTube.rotateX(Math.PI / 2);
    for (let idx = 0; idx < 8; idx++) {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const tube = new THREE.Mesh(geoSmokeTube, matArmorDk);
      tube.position.set((col - 1.5) * 0.095, row * 0.10, (col - 1.5) * 0.02);
      tube.rotation.y = (col - 1.5) * 0.08;
      smokeBank.add(tube);
    }
    tankTurretPivot.add(smokeBank);

    // Luna OU-3GK2 IR Searchlight (Right of Mantlet)
    const lunaGroup = new THREE.Group();
    lunaGroup.position.set(0.56, 0.44, 1.56);

    const lunaDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.22, 14), matArmorDk);
    lunaDrum.rotation.x = Math.PI / 2;
    lunaGroup.add(lunaDrum);

    const lunaGlass = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), matIRLens);
    lunaGlass.position.z = 0.115;
    lunaGroup.add(lunaGlass);

    const geoLunaSlat = new THREE.BoxGeometry(0.32, 0.018, 0.03);
    for (let sy = -0.09; sy <= 0.09; sy += 0.06) {
      const slat = new THREE.Mesh(geoLunaSlat, matSteel);
      slat.position.set(0, sy, 0.13);
      lunaGroup.add(slat);
    }
    tankTurretPivot.add(lunaGroup);

    // TPD-K1 Gunner Day Sight & 1K13-49 ATGM/Night Sight Housings
    const tpdSight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.36), matArmorDk);
    tpdSight.position.set(-0.50, BP.turretRoofH + 0.08, 0.56);
    tankTurretPivot.add(tpdSight);
    const tpdLens = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.10, 0.04), matOpticGl);
    tpdLens.position.set(-0.50, BP.turretRoofH + 0.10, 0.745);
    tankTurretPivot.add(tpdLens);

    const nightSight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.30), matCamo);
    nightSight.position.set(-0.78, BP.turretRoofH + 0.05, 0.50);
    tankTurretPivot.add(nightSight);

    // Gunner's Hatch (Left Roof) & Commander's Rotating Cupola (Right Roof)
    const gunnerHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.33, 0.09, 14), matCamo);
    gunnerHatch.position.set(-0.48, BP.turretRoofH + 0.03, -0.22);
    tankTurretPivot.add(gunnerHatch);

    const cmdCupola = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.39, 0.18, 16), matCamo);
    cmdCupola.position.set(0.50, BP.turretRoofH + 0.07, -0.22);
    tankTurretPivot.add(cmdCupola);

    const tknSight = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.22), matArmorDk);
    tknSight.position.set(0.50, BP.turretRoofH + 0.22, 0.08);
    tankTurretPivot.add(tknSight);

    // Rear Turret Bustle Stowage Box + Crisp Non-Mirrored "438" Decal Plaques
    const bustleBox = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 0.46), matCamo);
    bustleBox.position.set(0, 0.42, -1.64);
    bustleBox.castShadow = true;
    tankTurretPivot.add(bustleBox);

    const bustleLid = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.05, 0.50), matArmorDk);
    bustleLid.position.set(0, 0.60, -1.64);
    tankTurretPivot.add(bustleLid);

    for (const sx of [-1, 1]) {
      const sideBin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.88), matCamo);
      sideBin.position.set(sx * 1.24, 0.40, -0.78);
      sideBin.rotation.y = sx * 0.16;
      sideBin.castShadow = true;
      tankTurretPivot.add(sideBin);
    }

    const geoFlankDecal = new THREE.PlaneGeometry(0.88, 0.22);
    for (const sx of [-1, 1]) {
      const flankDecal = new THREE.Mesh(geoFlankDecal, matDecal);
      flankDecal.position.set(sx * 1.335, 0.40, -0.78);
      flankDecal.rotation.y = sx * (Math.PI * 0.5 + 0.16);
      tankTurretPivot.add(flankDecal);
    }

    const rearBustleDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.28), matDecal);
    rearBustleDecal.rotation.y = Math.PI;
    rearBustleDecal.position.set(0, 0.42, -1.875);
    tankTurretPivot.add(rearBustleDecal);

    const stowedSnorkel = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.38, 12), matCamo);
    stowedSnorkel.rotation.z = Math.PI / 2;
    stowedSnorkel.position.set(0, 0.66, -1.38);
    tankTurretPivot.add(stowedSnorkel);

    const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.048, 0.16, 8), matArmorDk);
    antBase.position.set(-0.74, BP.turretRoofH + 0.06, -1.28);
    tankTurretPivot.add(antBase);

    const whipAntPivot = new THREE.Group();
    whipAntPivot.position.set(-0.74, BP.turretRoofH + 0.14, -1.28);
    const whipAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.018, 2.35, 6), matSteel);
    whipAnt.position.set(0, 1.175, 0);
    whipAntPivot.add(whipAnt);
    tankTurretPivot.add(whipAntPivot);

    // =========================================================================
    // 8. 12.7mm NSVT ("UTES") AA HEAVY MACHINE GUN ON COMMANDER CUPOLA
    // =========================================================================
    matAutoBarrelHot = matSteel.clone();
    matAutoBarrelHot.emissive = new THREE.Color(0xff3b00);
    matAutoBarrelHot.emissiveIntensity = 0;

    p140RwsPivot = new THREE.Group();
    p140RwsPivot.position.set(0.50, BP.turretRoofH + 0.16, -0.22);
    tankTurretPivot.add(p140RwsPivot);

    const mgRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.07, 12), matArmorDk);
    mgRing.position.y = 0.035;
    p140RwsPivot.add(mgRing);

    const mgPintle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.12), matSteel);
    mgPintle.position.set(0, 0.16, 0.10);
    p140RwsPivot.add(mgPintle);

    p140RwsGunPitch = new THREE.Group();
    p140RwsGunPitch.position.set(0, 0.27, 0.10);
    p140RwsPivot.add(p140RwsGunPitch);

    const mgReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.56), matArmorDk);
    mgReceiver.position.set(0, 0, 0.06);
    mgReceiver.castShadow = true;
    p140RwsGunPitch.add(mgReceiver);

    const mgAmmoBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 0.30), matCamo);
    mgAmmoBox.position.set(0.16, -0.02, 0.04);
    p140RwsGunPitch.add(mgAmmoBox);

    // Commander's Hatch Spotlight mounted directly on the MG cradle so it elevates & yaws with the MG
    const cmdSpotlight = new THREE.Group();
    cmdSpotlight.visible = true;
    cmdSpotlight.position.set(-0.14, 0.08, 0.06);

    const spotBracket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 0.08), matSteel);
    spotBracket.position.set(0, -0.04, 0);
    cmdSpotlight.add(spotBracket);

    const spotHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.15, 12), matArmorDk);
    spotHousing.rotation.x = Math.PI / 2;
    spotHousing.position.set(0, 0.03, 0.03);
    spotHousing.castShadow = true;
    cmdSpotlight.add(spotHousing);

    const spotLens = new THREE.Mesh(new THREE.CircleGeometry(0.072, 12), matSpotGl);
    spotLens.position.set(0, 0.03, 0.108);
    cmdSpotlight.add(spotLens);
    p140RwsGunPitch.add(cmdSpotlight);

    const mgBarrel = makeHollowTubeZ(0.028, 0.012, 1.18, matAutoBarrelHot, 10, true);
    mgBarrel.position.set(0, 0.02, 0.34);
    p140RwsGunPitch.add(mgBarrel);

    const mgFlashHider = makeHollowTubeZ(0.036, 0.016, 0.16, matArmorDk, 10, false);
    mgFlashHider.position.set(0, 0.02, 1.52);
    p140RwsGunPitch.add(mgFlashHider);

    p140RwsMuzzleTip = new THREE.Object3D();
    p140RwsMuzzleTip.position.set(0, 0.02, 1.70);
    p140RwsGunPitch.add(p140RwsMuzzleTip);

    tankCoaxFlash = new THREE.Mesh(
      new THREE.ConeGeometry(0.20, 0.78, 7),
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
    );
    tankCoaxFlash.rotation.x = Math.PI / 2;
    tankCoaxFlash.position.set(0, 0.02, 2.10);
    tankCoaxFlash.visible = false;
    p140RwsGunPitch.add(tankCoaxFlash);

    // =========================================================================
    // 9. 2A46M 125mm SMOOTHBORE CANNON (THERMAL SLEEVE + TRUE HOLLOW BORE = 9.53m)
    // =========================================================================
    tankGunPitch = new THREE.Group();
    tankGunPitch.position.set(0, BP.gunPivotY, BP.gunPivotZ);
    tankTurretPivot.add(tankGunPitch);

    const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.40, 0.44), matArmorDk);
    tankGunPitch.add(mantlet);

    const pktPort = makeHollowTubeZ(0.024, 0.010, 0.36, matSteel, 8, false);
    pktPort.position.set(0.26, 0.02, 0.22);
    tankGunPitch.add(pktPort);

    tankBarrelSlide = new THREE.Group();
    tankGunPitch.add(tankBarrelSlide);

    const bSec1 = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.138, 1.88, 16), matCamo);
    bSec1.rotation.x = Math.PI / 2;
    bSec1.position.z = 0.94;
    bSec1.castShadow = true;
    tankBarrelSlide.add(bSec1);

    const evac = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.74, 16), matCamo);
    evac.rotation.x = Math.PI / 2;
    evac.position.z = 2.18;
    evac.castShadow = true;
    tankBarrelSlide.add(evac);

    matMainBarrelHot = matSteel.clone();
    matMainBarrelHot.emissive = new THREE.Color(0xff3b00);
    matMainBarrelHot.emissiveIntensity = 0;

    const bFrontStart = 2.55;
    const bFrontLen = BP.barrelLen - bFrontStart;
    const barrelTip = makeHollowTubeZ(0.114, BP.bore125R, bFrontLen, matMainBarrelHot, 20, true);
    const muzzleCollar = makeHollowTubeZ(0.128, BP.bore125R, 0.14, matArmorDk, 20, true);
    muzzleCollar.position.z = BP.barrelLen - 0.14;
    tankBarrelSlide.add(muzzleCollar);
    barrelTip.position.z = bFrontStart;
    tankBarrelSlide.add(barrelTip);
    tankBarrelSlide.add(makeBoreLinerZ(BP.bore125R, bFrontLen * 0.85, bFrontStart + bFrontLen * 0.15));

    const geoBand = new THREE.CylinderGeometry(0.122, 0.122, 0.055, 14);
    geoBand.rotateX(Math.PI / 2);
    for (const bz of [0.68, 1.42, 2.96, 3.68, 4.40]) {
      const band = new THREE.Mesh(geoBand, matArmorDk);
      band.position.z = bz;
      tankBarrelSlide.add(band);
    }

    const mrsCollar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.07), matArmorDk);
    mrsCollar.position.set(0, 0.125, BP.barrelLen - 0.08);
    tankBarrelSlide.add(mrsCollar);

    tankMainFlash = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 3.2, 9),
      new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94 })
    );
    tankMainFlash.rotation.x = Math.PI / 2;
    tankMainFlash.position.z = BP.barrelLen + 1.60;
    tankMainFlash.visible = false;
    tankBarrelSlide.add(tankMainFlash);

    // =========================================================================
    // 10. ALL 5 CLASSIFIED T-72B GARAGE UPGRADE VISUALS (SHTORA PROUD OF UV/ERA!)
    // =========================================================================
    const upgSnorkel = new THREE.Group();
    upgSnorkel.visible = false;
    const snPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 12), matArmorDk);
    snPipe.position.set(-0.50, 2.75, -0.58);
    snPipe.castShadow = true;
    upgSnorkel.add(snPipe);
    const snCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.22, 12), matSteel);
    snCap.position.set(-0.50, 4.88, -0.58);
    upgSnorkel.add(snCap);
    tankTurretPivot.add(upgSnorkel);

    // Fixed Shtora-1 ("emp") emitters: raised to y=0.56 and pushed forward to z=1.82/1.985
    // so they clear both the turret dome UV and the 2-tier Kontakt-1 ERA bricks cleanly
    const upgEmp = new THREE.Group();
    upgEmp.visible = false;
    const geoShtoraCase = new THREE.BoxGeometry(0.30, 0.26, 0.24);
    const geoShtoraBezel = new THREE.CylinderGeometry(0.095, 0.102, 0.04, 16);
    geoShtoraBezel.rotateX(Math.PI / 2);
    const geoShtoraRoundLight = new THREE.CircleGeometry(0.082, 18);
    for (const sx of [-1, 1]) {
      const box = new THREE.Mesh(geoShtoraCase, matArmorDk);
      box.position.set(sx * 0.62, 0.52, 1.84);
      box.castShadow = true;
      upgEmp.add(box);

      const bezel = new THREE.Mesh(geoShtoraBezel, matSteel);
      bezel.position.set(sx * 0.62, 0.52, 1.965);
      upgEmp.add(bezel);

      const eye = new THREE.Mesh(geoShtoraRoundLight, matShtora);
      eye.position.set(sx * 0.62, 0.52, 1.988);
      upgEmp.add(eye);
    }
    const braid = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.032, 6, 20), matCopper);
    braid.rotation.x = Math.PI / 2;
    braid.position.y = 0.12;
    upgEmp.add(braid);
    tankTurretPivot.add(upgEmp);

    const upgJammer = new THREE.Group();
    upgJammer.visible = false;
    const jMast = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.58, 8), matSteel);
    jMast.position.set(-0.72, 1.02, -0.25);
    upgJammer.add(jMast);
    const jDish = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.13, 0.22, 12), matSteel);
    jDish.rotation.x = Math.PI / 2;
    jDish.position.set(-0.72, 1.36, -0.10);
    upgJammer.add(jDish);
    const jCore = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), new THREE.MeshBasicMaterial({ color: 0x00f5ff }));
    jCore.position.set(-0.72, 1.36, 0.03);
    upgJammer.add(jCore);
    tankTurretPivot.add(upgJammer);

    const upgK5 = new THREE.Group();
    upgK5.visible = false;
    for (const sx of [-1, 1]) {
      const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.36), matERA5);
      wedge.position.set(sx * 1.04, 0.36, 1.44);
      wedge.rotation.y = sx * 0.55;
      wedge.rotation.x = -0.18;
      wedge.castShadow = true;
      upgK5.add(wedge);
      const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 1.14), matERA5);
      sideW.position.set(sx * 1.44, 0.36, 0.42);
      sideW.castShadow = true;
      upgK5.add(sideW);
    }
    tankTurretPivot.add(upgK5);

    const upgK5Hull = new THREE.Group();
    upgK5Hull.visible = false;
    for (const sx of [-1, 1]) {
      for (let kz = 0.2; kz <= 2.5; kz += 0.76) {
        const skEra = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.40, 0.66), matERA5);
        skEra.position.set(sx * 1.78, 1.16, kz);
        skEra.castShadow = true;
        upgK5Hull.add(skEra);
      }
    }
    chassis.add(upgK5Hull);

    const upgFcs = new THREE.Group();
    upgFcs.visible = false;
    const metSensor = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.85, 6), matSteel);
    metSensor.position.set(0.26, 1.14, -1.16);
    upgFcs.add(metSensor);
    const metHead = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.13, 0.20), matArmorDk);
    metHead.position.set(0.26, 1.58, -1.16);
    upgFcs.add(metHead);
    const thermHood = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.30, 0.50), matERA5);
    thermHood.position.set(-0.50, 0.86, 0.60);
    upgFcs.add(thermHood);
    tankTurretPivot.add(upgFcs);

    tankUpgVisuals = {
      snorkel: upgSnorkel,
      emp: upgEmp,
      jammer: upgJammer,
      jammerDish: jDish,
      k5: upgK5,
      k5Hull: upgK5Hull,
      fcs: upgFcs,
      spotlight: cmdSpotlight
    };

    // =========================================================================
    // 11. LIVE ANIMATION HELPER (Roadwheel spin, radiator fans, whip antenna & Luna IR)
    // =========================================================================
    ctx.t72Anim = (dt = 0.016, animState = {}) => {
      const t = (ctx._t72Time = (ctx._t72Time || 0) + dt);
      const speed = animState.speed || 0;
      const absSpeed = Math.abs(speed);
      const isIdle = absSpeed < 0.25;

      if (!animState.skipWheels) {
        const wheelOmega = (speed / BP.roadWheelR) * dt;
        for (const rw of roadWheelMeshes) rw.rotation.x += wheelOmega;
      }

      const fanSpin = (isIdle ? 4.2 : 14.0 + absSpeed * 0.6) * dt;
      for (const fan of radiatorFans) fan.rotation.y += fanSpin;

      const accel = animState.accel || 0;
      const sway = Math.sin(t * 3.1) * 0.024 + Math.min(0.18, absSpeed * 0.0045 + accel * 0.015);
      whipAntPivot.rotation.x = -sway;
      whipAntPivot.rotation.z = Math.cos(t * 2.3) * 0.022;

      // Hide front IR searchlight when Shtora-1 is active so they never intersect
      lunaGroup.visible = !upgEmp.visible;
      matIRLens.emissiveIntensity = 0.38 + Math.sin(t * 3.0) * 0.12;
      if (cmdSpotlight.visible) {
        matSpotGl.emissiveIntensity = 1.25 + Math.sin(t * 5.0) * 0.15;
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
if (KK.CockpitBuilder && KK.CockpitBuilder.registerConfig) KK.CockpitBuilder.registerConfig("t72", { arch: "military", style: "military_apc",   rhd: false, beltY: 1.54, roofY: 1.98, seatZ:  1.95, yFloor: 0.96, cabW: 1.76, windZ: 2.48, windY: 1.70, windTilt: -0.25, special: "t72_periscope" });
