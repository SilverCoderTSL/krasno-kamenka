// Auto-modularized vehicle builder: harimau (DT Trindad Harimau (105mm Medium Tank))
KK.VehicleBuilder.registerCar("harimau", function(ctx) {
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
      plateText = "HARIMAU"; roundHL = false; hlY = 1.24; hlZ = 3.44; hlSpread = 1.18;

      // 1. PROCEDURAL TNI-AD KAVALERI TROPICAL CAMO + HARIMAU INSIGNIA TEXTURES!
      const makeHarimauTex = (mode = "hull") => {
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#3f4f33"; ctx.fillRect(0, 0, 512, 256);
        const polys = [
          { col: "#222e1d", pts: [[0,0],[155,0],[115,120],[0,105]] },
          { col: "#57462f", pts: [[135,0],[305,0],[265,105],[125,95]] },
          { col: "#192018", pts: [[285,0],[445,0],[405,125],[270,110]] },
          { col: "#4c5f3d", pts: [[415,0],[512,0],[512,145],[385,115]] },
          { col: "#53422b", pts: [[20,115],[195,100],[180,256],[0,256]] },
          { col: "#253320", pts: [[175,105],[360,95],[350,256],[165,256]] },
          { col: "#1a2119", pts: [[340,105],[512,90],[512,256],[335,256]] },
          { col: "#64764e", pts: [[88,38],[192,54],[155,148],[68,128]] },
          { col: "#2d3c26", pts: [[305,40],[430,30],[410,140],[295,125]] }
        ];
        for (const p of polys) {
          ctx.fillStyle = p.col; ctx.beginPath();
          ctx.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let k = 1; k < p.pts.length; k++) ctx.lineTo(p.pts[k][0], p.pts[k][1]);
          ctx.closePath(); ctx.fill();
        }
        // Armor plate weld seams & hex bolt fasteners
        ctx.strokeStyle = "rgba(10, 14, 10, 0.45)"; ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, 504, 248);
        ctx.fillStyle = "rgba(15, 18, 15, 0.62)";
        for (let bx = 18; bx < 500; bx += 32) {
          ctx.fillRect(bx, 12, 5, 5); ctx.fillRect(bx, 238, 5, 5);
        }
        if (mode === "skirt") {
          // Tropikan Merah-Putih Tactical Flag + HARIMAU KAVALERI Stencil + Yellow Chevron!
          ctx.fillStyle = "#d62828"; ctx.fillRect(34, 78, 76, 26);
          ctx.fillStyle = "#f4f6f8"; ctx.fillRect(34, 104, 76, 26);
          ctx.strokeStyle = "#121512"; ctx.lineWidth = 3; ctx.strokeRect(34, 78, 76, 52);
          ctx.fillStyle = "#f0f4ee"; ctx.font = "900 34px monospace"; ctx.textAlign = "left";
          ctx.fillText("HARIMAU", 128, 112);
          ctx.fillStyle = "#ffd166"; ctx.font = "bold 18px monospace";
          ctx.fillText("TNI-AD ââ‚¬¢ KAPLAN MT 105", 128, 142);
          // Tactical Kavaleri Chevron
          ctx.strokeStyle = "#f2f5f2"; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(415, 145); ctx.lineTo(448, 82); ctx.lineTo(481, 145); ctx.stroke();
        }
        const tex = new THREE.CanvasTexture(cv);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
      };

      const matCamo    = new THREE.MeshStandardMaterial({ map: makeHarimauTex("hull"), color: basePaintColor.clone().lerp(new THREE.Color(0xffffff), 0.74), roughness: 0.76, metalness: 0.18 });
      const matSkirtTx = new THREE.MeshStandardMaterial({ map: makeHarimauTex("skirt"), color: basePaintColor.clone().lerp(new THREE.Color(0xffffff), 0.78), roughness: 0.74, metalness: 0.20 });
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1f251c, roughness: 0.80, metalness: 0.42 });
      const matArmorMd = new THREE.MeshStandardMaterial({ color: 0x333f2b, roughness: 0.74, metalness: 0.26 });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x424a52, roughness: 0.42, metalness: 0.78 });
      const matTrack   = new THREE.MeshStandardMaterial({ color: 0x191c1f, roughness: 0.90, metalness: 0.40 });
      const matGrouser = new THREE.MeshStandardMaterial({ color: 0x4a5158, roughness: 0.58, metalness: 0.76 });
      const matLens    = new THREE.MeshStandardMaterial({ color: 0x183c52, emissive: 0x0b4b69, emissiveIntensity: 0.68, roughness: 0.12, metalness: 0.82 });
      const matGoldOpt = new THREE.MeshStandardMaterial({ color: 0xd99b26, emissive: 0x623b04, emissiveIntensity: 0.48, roughness: 0.12, metalness: 0.85 });
      const matRedShk  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.48, metalness: 0.45 });
      const matNet     = new THREE.MeshStandardMaterial({ color: 0x364a2a, roughness: 0.96 });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matCamo, matSkirtTx, matArmorDk, matArmorMd, matSteel, matRubber);

      // 2. SLEEK MODERN 6.95m WEDGE COMPOSITE HULL (Faceted Polyhedral Lower V-Hull + Deeply Sloped Upper Glacis!)
      const hullVerts = [
        // Lower V-hull mine-resistant belly (y = 0.62)
        [-1.08, 0.62,  2.76], [ 1.08, 0.62,  2.76],
        [-1.08, 0.62, -3.26], [ 1.08, 0.62, -3.26],
        // Mid nose peak & hull chines (y = 1.12 front -> 1.18 rear)
        [-1.16, 1.12,  3.48], [ 1.16, 1.12,  3.48],
        [-1.22, 1.16, -3.47], [ 1.22, 1.16, -3.47],
        // Hull upper glacis deck & engine deck (y = 1.54)
        [-1.18, 1.54,  2.05], [ 1.18, 1.54,  2.05],
        [-1.20, 1.56, -3.12], [ 1.20, 1.56, -3.12]
      ];
      const hullFaces = [
        [0,1,5,4], [4,5,9,8],           // Lower glacis & deeply sloped 72-deg upper glacis
        [8,9,11,10],                    // Flat upper hull & Cat C13 rear deck
        [2,3,7,6], [6,7,11,10],         // Rear engine bulkhead
        [0,4,6,2], [4,8,10,6],          // Left hull cheek
        [1,3,7,5], [5,7,11,9],          // Right hull cheek
        [0,2,3,1]                       // Belly plate
      ];
      chassis.add(this._buildFacetedMesh(hullVerts, hullFaces, matCamo, 0.24));

      // Central Recessed Driver's Armored Station (3 Angled Periscope Vision Blocks + Hinged Hatch!)
      const drvPod = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.62), matArmorDk);
      drvPod.position.set(0, 1.55, 2.34); chassis.add(drvPod);
      for (const [px, ry] of [[-0.20, -0.34], [0, 0], [0.20, 0.34]]) {
        const peri = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.12), matArmorDk);
        peri.position.set(px, 1.64, 2.58 - Math.abs(px) * 0.22); peri.rotation.y = ry; chassis.add(peri);
        const pGl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.04), matLens);
        pGl.position.set(px, 1.64, 2.64 - Math.abs(px) * 0.22); pGl.rotation.y = ry; chassis.add(pGl);
      }
      // Bolted Spare Track Links on Upper Glacis + Front Crimson Tow Shackles + Armored Headlight Brush Guards!
      for (let st = 0; st < 4; st++) {
        const link = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.16), matTrack);
        link.position.set(-0.62 + st * 0.42, 1.24, 3.16); link.rotation.x = 0.28; chassis.add(link);
      }
      for (const sx of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 6, 10), matRedShk);
        sh.position.set(sx * 0.86, 1.06, 3.49); chassis.add(sh);
        // Armored LED Headlight Pod w/ protective cage on front sponsons
        const hlPod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.24), matArmorDk);
        hlPod.position.set(sx * 1.18, 1.32, 3.24); chassis.add(hlPod);
        // Wide Armored Track Sponsons & 7-Segment Modular Bolted STANAG Level 4/5 Side Composite Skirts (3.20-3.32m W!)
        const spons = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.20, 6.82), matCamo);
        spons.position.set(sx * 1.36, 1.46, 0.0); spons.castShadow = true; chassis.add(spons);
        // Continuous angled upper skirt bevel + 7 distinct bolted composite armor modules + lower rubber dust flaps!
        for (let p = 0; p < 7; p++) {
          const pz = 2.86 - p * 0.96;
          const mod = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.91), matCamo);
          mod.position.set(sx * 1.58, 1.18, pz); mod.castShadow = true; chassis.add(mod);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.91), matArmorMd);
          cap.position.set(sx * 1.54, 1.44, pz); cap.rotation.z = sx * 0.34; chassis.add(cap);
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.88), matRubber);
          flap.position.set(sx * 1.62, 0.84, pz); chassis.add(flap);
        }
        // Crisp TNI-AD HARIMAU Merah-Putih Insignia Plate mounted cleanly along mid side skirts!
        const skPl = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.44), matSkirtTx);
        skPl.position.set(sx * 1.68, 1.18, 0.0);
        skPl.rotation.y = sx * Math.PI * 0.5;
        chassis.add(skPl);
        // Front & Rear Armored Mudguards + Coiled Steel Tow Cable on rear fender
        const fMud = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.34, 0.12), matArmorDk);
        fMud.position.set(sx * 1.36, 1.24, 3.44); fMud.rotation.x = 0.32; chassis.add(fMud);
        const rBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 1.24), matArmorMd);
        rBox.position.set(sx * 1.36, 1.72, -2.52); chassis.add(rBox);
      }

      // 3. REAR CATERPILLAR C13 (711 HP) POWERPACK DECK (Dual Cooling Fan Grilles + Exhaust Louvers!)
      const deckBase = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 2.20), matArmorDk);
      deckBase.position.set(0, 1.59, -2.02); chassis.add(deckBase);
      for (const fx of [-0.56, 0.56]) {
        const fanRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.09, 16), matSteel);
        fanRing.position.set(fx, 1.63, -2.42); chassis.add(fanRing);
        const fanCore = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.10, 14), matArmorDk);
        fanCore.position.set(fx, 1.635, -2.42); chassis.add(fanCore);
      }
      for (let g = 0; g < 6; g++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.035, 0.10), matSteel);
        slat.position.set(0, 1.645, -1.06 - g * 0.18); chassis.add(slat);
      }
      const rExhGrille = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 0.18), matArmorDk);
      rExhGrille.position.set(0, 1.28, -3.48); chassis.add(rExhGrille);

      // 4. REAL FLEXING 12-ROADWHEEL TORSION-BAR CLOSED TRACK SYSTEM!
      const idlerGeo  = new THREE.CylinderGeometry(0.36, 0.36, 0.52, 14); idlerGeo.rotateZ(Math.PI / 2);
      const sprockGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.54, 14); sprockGeo.rotateZ(Math.PI / 2);
      const rollerGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.48, 10); rollerGeo.rotateZ(Math.PI / 2);
      const trackIdlers = [], trackSprockets = [];
      for (const sx of [-1, 1]) {
        const idl = new THREE.Mesh(idlerGeo, matSteel);
        idl.position.set(sx * 1.36, 0.92, 3.12); chassis.add(idl); trackIdlers.push(idl);
        const spr = new THREE.Mesh(sprockGeo, matSteel);
        spr.position.set(sx * 1.36, 0.94, -3.08); chassis.add(spr); trackSprockets.push(spr);
        for (const rz of [1.65, 0.0, -1.65]) {
          const rol = new THREE.Mesh(rollerGeo, matArmorDk);
          rol.position.set(sx * 1.36, 1.18, rz); chassis.add(rol);
        }
      }
      const makeTrackSide = (sx) => {
        const tx = sx * 1.36;
        const loopSpans = [];
        for (let k = 0; k < 16; k++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 1.0), matTrack);
          seg.castShadow = true; seg.receiveShadow = true;
          root.add(seg);
          loopSpans.push(seg);
        }
        const cleats = [];
        for (let c = 0; c < 36; c++) {
          const cl = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.055, 0.12), matGrouser);
          root.add(cl);
          cleats.push(cl);
        }
        return { sx, tx, loopSpans, cleats };
      };
      trackSys = {
        left: makeTrackSide(-1),
        right: makeTrackSide(1),
        idlers: trackIdlers,
        sprockets: trackSprockets
      };

      // 5. ICONIC 24-VERTEX FACETED POLYHEDRAL COCKERILL 3105 TURRET!
      // Hull deck = 1.56m + Turret roof = +0.90m => Exact 2.46m turret roof height!
      tankTurretPivot = new THREE.Group();
      tankTurretPivot.position.set(0, 1.56, 0.14);
      chassis.add(tankTurretPivot);

      const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.22, 0.12, 20), matArmorDk);
      turRing.position.set(0, 0.05, 0.02); tankTurretPivot.add(turRing);

      const c3105Verts = [
        // Bottom Perimeter (y = 0.10) — Sharp undercut arrowhead cheeks & cantilevered bustle!
        [-0.50, 0.10,  1.66], [ 0.50, 0.10,  1.66],
        [-1.18, 0.10,  0.62], [ 1.18, 0.10,  0.62],
        [-1.16, 0.10, -1.06], [ 1.16, 0.10, -1.06],
        [-0.96, 0.24, -2.42], [ 0.96, 0.24, -2.42],
        // Widest Stealth Belt Chine (y = 0.48)
        [-0.48, 0.48,  1.96], [ 0.48, 0.48,  1.96],
        [-1.34, 0.50,  0.70], [ 1.34, 0.50,  0.70],
        [-1.30, 0.52, -1.08], [ 1.30, 0.52, -1.08],
        [-1.08, 0.54, -2.54], [ 1.08, 0.54, -2.54],
        // Sloped-Inward Modern Turret Roof Perimeter (y = 0.88 -> 2.44m exact roof height!)
        [-0.44, 0.84,  1.42], [ 0.44, 0.84,  1.42],
        [-1.06, 0.88,  0.54], [ 1.06, 0.88,  0.54],
        [-1.04, 0.90, -1.04], [ 1.04, 0.90, -1.04],
        [-0.92, 0.90, -2.44], [ 0.92, 0.90, -2.44]
      ];
      const c3105Faces = [
        [0,1,9,8], [8,9,17,16],
        [0,8,10,2], [8,16,18,10], [1,3,11,9], [9,11,19,17],
        [2,10,12,4], [10,18,20,12], [3,5,13,11], [11,13,21,19],
        [4,12,14,6], [12,20,22,14], [5,7,15,13], [13,15,23,21],
        [6,14,15,7], [14,22,23,15],
        [16,17,19,18], [18,19,21,20], [20,21,23,22],
        [0,2,3,1], [2,4,5,3], [4,6,7,5]
      ];
      tankTurretPivot.add(this._buildFacetedMesh(c3105Verts, c3105Faces, matCamo, 0.30));

      // Modular Turret Cheek Appliqué Armor, Twin 4-Tube 76mm Smoke Launchers, LWR/PULAT Pods & Bustle Basket!
      for (const sx of [-1, 1]) {
        const chMod = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.40, 1.18), matArmorMd);
        chMod.position.set(sx * 0.98, 0.56, 1.26); chMod.rotation.y = sx * 0.58; chMod.rotation.z = -sx * 0.28; chMod.castShadow = true;
        tankTurretPivot.add(chMod);
        // 4 individual angled 76mm smoke grenade dispenser tubes per cheek!
        for (let tb = 0; tb < 4; tb++) {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.38, 8), matArmorDk);
          tube.rotation.x = Math.PI / 2 - 0.44; tube.rotation.z = sx * (0.20 + tb * 0.11);
          tube.position.set(sx * (1.28 + tb * 0.03), 0.56 + (tb % 2) * 0.09, 0.62 - tb * 0.09);
          tankTurretPivot.add(tube);
        }
        // ASELSAN PULAT-style APS launcher box + corner Laser Warning Receiver (LWR)
        const pulat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.34), matArmorDk);
        pulat.position.set(sx * 1.24, 0.52, -1.65); pulat.rotation.y = -sx * 0.18; tankTurretPivot.add(pulat);
        const lwr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.16), matSteel);
        lwr.position.set(sx * 0.88, 0.95, 0.44); tankTurretPivot.add(lwr);
      }

      // 12-Round Bustle Autoloader Roof Blow-Out Panels + Tubular Steel Rear Stowage Basket + Rolled Camo Tarp!
      for (const bx of [-0.42, 0.42]) {
        const bo = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.18), matArmorDk);
        bo.position.set(bx, 0.92, -1.72); tankTurretPivot.add(bo);
      }
      const bFloor = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.62), matArmorDk);
      bFloor.position.set(0, 0.42, -2.86); tankTurretPivot.add(bFloor);
      const bBack = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.42, 0.06), matSteel);
      bBack.position.set(0, 0.63, -3.16); tankTurretPivot.add(bBack);
      for (const bx of [-0.96, 0.96]) {
        const bSide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.62), matSteel);
        bSide.position.set(bx, 0.63, -2.86); tankTurretPivot.add(bSide);
      }
      const tarpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.56, 10), matNet);
      tarpRoll.rotation.z = Math.PI / 2; tarpRoll.position.set(0, 0.62, -2.86); tankTurretPivot.add(tarpRoll);

      // Commander's Hunter-Killer Panoramic Thermal Sight (Reaches exact 2.90m overall tank height!)
      const hkPed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.24, 12), matArmorDk);
      hkPed.position.set(-0.56, 1.00, 0.24); tankTurretPivot.add(hkPed);
      const hkGimbal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.34), matArmorDk);
      hkGimbal.position.set(-0.56, 1.22, 0.24); hkGimbal.castShadow = true; tankTurretPivot.add(hkGimbal);
      const hkOpt1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), matGoldOpt);
      hkOpt1.position.set(-0.62, 1.22, 0.42); tankTurretPivot.add(hkOpt1);
      const hkOpt2 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.08), matLens);
      hkOpt2.position.set(-0.49, 1.22, 0.42); tankTurretPivot.add(hkOpt2);

      // Gunner's Armored Primary Thermal Sight Hood + Crew Hatches + Crosswind Met Mast + Twin Whips!
      const gSight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.48), matArmorDk);
      gSight.position.set(0.56, 0.96, 0.74); tankTurretPivot.add(gSight);
      const gLens = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), matLens);
      gLens.position.set(0.56, 0.96, 0.99); tankTurretPivot.add(gLens);
      for (const hx of [-0.52, 0.52]) {
        const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.09, 12), matArmorMd);
        hatch.position.set(hx, 0.94, -0.46); tankTurretPivot.add(hatch);
      }
      const metMast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.56, 6), matSteel);
      metMast.position.set(-0.78, 1.18, -2.26); tankTurretPivot.add(metMast);
      for (const ax of [-0.92, 0.92]) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 2.35, 5), matArmorDk);
        ant.position.set(ax, 2.02, -2.35); tankTurretPivot.add(ant);
      }

      // Independent 2-Axis Roof 7.62mm MG on Commander Cupola
      matAutoBarrelHot = matSteel.clone();
      p140RwsPivot = new THREE.Group();
      p140RwsPivot.position.set(0.56, 0.94, -0.36);
      tankTurretPivot.add(p140RwsPivot);
      const mgRing = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.10, 12), matArmorDk);
      mgRing.position.y = 0.05; p140RwsPivot.add(mgRing);
      p140RwsGunPitch = new THREE.Group();
      p140RwsGunPitch.position.set(0, 0.24, 0.06);
      p140RwsPivot.add(p140RwsGunPitch);
      const mgRec = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.48), matArmorDk);
      p140RwsGunPitch.add(mgRec);
      const mgAmmo = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.24), matArmorMd);
      mgAmmo.position.set(0.15, -0.02, 0.02); p140RwsGunPitch.add(mgAmmo);
      const mgBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.030, 1.25, 8), matAutoBarrelHot);
      mgBar.rotation.x = Math.PI / 2; mgBar.position.set(0, 0.02, 0.85); p140RwsGunPitch.add(mgBar);
      p140RwsMuzzleTip = new THREE.Object3D(); p140RwsMuzzleTip.position.set(0, 0.02, 1.52); p140RwsGunPitch.add(p140RwsMuzzleTip);
      tankCoaxFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.75, 7),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
      );
      tankCoaxFlash.rotation.x = Math.PI / 2; tankCoaxFlash.position.set(0, 0.02, 1.92); tankCoaxFlash.visible = false;
      p140RwsGunPitch.add(tankCoaxFlash);

      // 6. COCKERILL 105mm HIGH-PRESSURE RIFLED CANNON (Exact 9.11m total vehicle length!)
      tankGunPitch = new THREE.Group();
      tankGunPitch.position.set(0, 0.46, 1.56);
      tankTurretPivot.add(tankGunPitch);

      const mant = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 0.68), matArmorDk);
      tankGunPitch.add(mant);
      // Coaxial 7.62mm barrel port right beside the main gun mantlet
      const coaxPort = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.55, 6), matSteel);
      coaxPort.rotation.x = Math.PI / 2; coaxPort.position.set(-0.30, 0.02, 0.45); tankGunPitch.add(coaxPort);

      tankBarrelSlide = new THREE.Group();
      tankGunPitch.add(tankBarrelSlide);
      // Thermal Shroud Sleeve + Clamping Bands
      const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.132, 2.15, 16), matCamo);
      bBase.rotation.x = Math.PI / 2; bBase.position.z = 1.08; bBase.castShadow = true; tankBarrelSlide.add(bBase);
      for (const cz of [0.65, 1.45, 3.05, 3.85]) {
        const clmp = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.07, 14), matArmorDk);
        clmp.rotation.x = Math.PI / 2; clmp.position.z = cz; tankBarrelSlide.add(clmp);
      }
      // Eccentric Cylindrical Bore Evacuator (Fume Extractor)
      const bEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.64, 16), matArmorMd);
      bEvac.rotation.x = Math.PI / 2; bEvac.position.set(0, 0.015, 2.42); bEvac.castShadow = true; tankBarrelSlide.add(bEvac);
      // Forward Thermal-Sleeved Rifled Tube (Glows cherry-red on repeated fire!)
      matMainBarrelHot = matSteel.clone();
      const bTip = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.098, 2.25, 16), matMainBarrelHot);
      bTip.rotation.x = Math.PI / 2; bTip.position.z = 3.82; bTip.castShadow = true; tankBarrelSlide.add(bTip);
      // Muzzle Reference Sensor (MRS) Collimator + Iconic Multi-Baffle Slotted Rectangular Muzzle Brake!
      const mrs = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.08), matArmorDk);
      mrs.position.set(0, 0.11, 4.78); tankBarrelSlide.add(mrs);
      const mBrakeCore = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.64), matArmorDk);
      mBrakeCore.position.set(0, 0, 5.22); mBrakeCore.castShadow = true; tankBarrelSlide.add(mBrakeCore);
      for (const bz of [5.04, 5.22, 5.40]) {
        const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.07), matSteel);
        baffle.position.set(0, 0, bz); tankBarrelSlide.add(baffle);
      }

      tankMainFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.80, 3.1, 9),
        new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.94 })
      );
      tankMainFlash.rotation.x = Math.PI / 2; tankMainFlash.position.z = 6.95; tankMainFlash.visible = false;
      tankBarrelSlide.add(tankMainFlash);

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
