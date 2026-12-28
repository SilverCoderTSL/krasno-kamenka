// ============================================================================
// js/vehicles/planes/models/su34.js — Su-34 Fullback Strike Bomber
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("su34", function build_su34(ctx) {
    const {
      sp, root, exteriorGroup, internalGroup, matBody, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matHud, matMfd, matMfdGrn, matTire, matRedL, matGrnL, matWhtL, matGlowWin, matMisWht, matMisGrey, matRoundel, matBeam, props, afterburners, vtolNozzles, vtolDoors, ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals, xrayRotors, xrayLiftFans, xrayHotCores, xrayWingL, xrayWingR, xrayTail, moduleXrayMats, pilotBodyMeshes, cockpitTier, gearGroup, navLightsGroup, addOleoGear, addNavLights, addDetailedCockpit, gunMuzzles, cannonRecoilMeshes, cannonMuzzleFlashes, addInternalXrayModules, addPropeller, addJetNozzle, addWingTrailingSurface, addFinTrailingRudder, addUnderwingMissile, addDorsalAirbrake
    } = ctx;

    // Procedural 1024x1024 Russian VVS Sea-Blue / Turquoise Camo + Panel Lines & Rivets
    const makeSu34CamoTex = (mode = "top", repX = 2, repY = 2) => {
      const cv = document.createElement("canvas");
      cv.width = 1024; cv.height = 1024;
      const ctx = cv.getContext("2d");

      if (mode === "belly") {
        ctx.fillStyle = "#6cc8e8";
        ctx.fillRect(0, 0, 1024, 1024);
      } else {
        ctx.fillStyle = "#2b7a8c";
        ctx.fillRect(0, 0, 1024, 1024);
        const blotches = [
          ["#1d5566", 140, 180, 260, 190], ["#3b9cb0", 520, 120, 290, 210],
          ["#1d5566", 780, 340, 240, 230], ["#46b1c4", 260, 520, 310, 220],
          ["#1a4b5c", 640, 680, 280, 240], ["#3b9cb0", 120, 820, 260, 210],
          ["#1d5566", 880, 840, 240, 200]
        ];
        for (const [col, bx, by, rx, ry] of blotches) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.ellipse(bx, by, rx, ry, (bx + by) * 0.01, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.strokeStyle = "rgba(10, 22, 30, 0.44)";
      ctx.lineWidth = 2.0;
      for (let p = 0; p <= 1024; p += 128) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 1024); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(1024, p); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(10, 22, 30, 0.24)";
      ctx.lineWidth = 1.2;
      for (let p = 64; p < 1024; p += 128) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 1024); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(1024, p); ctx.stroke();
      }
      ctx.fillStyle = "rgba(8, 18, 26, 0.32)";
      for (let y = 8; y < 1024; y += 128) {
        for (let x = 10; x < 1024; x += 18) ctx.fillRect(x, y, 2, 2);
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX, repY);
      tex.anisotropy = 4;
      return tex;
    };

    const makeRedStarTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 128; cv.height = 128;
      const ctx = cv.getContext("2d");
      const drawStar = (rOut, rIn, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i * Math.PI) / 5 - Math.PI * 0.5;
          const r = i % 2 === 0 ? rOut : rIn;
          if (i === 0) ctx.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
          else ctx.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
      };
      drawStar(58, 24, "#dc2626");
      drawStar(50, 21, "#f8fafc");
      drawStar(43, 18, "#dc2626");
      const t = new THREE.CanvasTexture(cv);
      t.minFilter = THREE.LinearFilter;
      return t;
    };

    const suFuseMat   = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeSu34CamoTex("top", 4, 8), roughness: 0.44, metalness: 0.28 });
    const suTopMat    = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeSu34CamoTex("top", 0.22, 0.22), roughness: 0.44, metalness: 0.28 });
    const suBellyMat  = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeSu34CamoTex("belly", 2, 2), roughness: 0.46, metalness: 0.24 });
    const suRadomeMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf2, roughness: 0.40, metalness: 0.16 });
    const suAntiGlare = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.72, metalness: 0.18 });
    const suThroat    = new THREE.MeshStandardMaterial({ color: 0x06090e, roughness: 0.96, metalness: 0.10 });
    const suTiHeat    = new THREE.MeshStandardMaterial({ color: 0x525d6b, roughness: 0.30, metalness: 0.88 });
    const suBurnt     = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.42, metalness: 0.82 });
    const suStarMat   = new THREE.MeshBasicMaterial({ map: makeRedStarTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

    // 1. TRUE-SCALE SU-34 FUSELAGE (~23.8m long vs F-15E's 19.4m!)
    // White Dielectric "Platypus" Duckbill Radome (z = 12.85 -> 9.85)
    exteriorGroup.add(this._makeLoftedFuselage([
      [ 12.85, 0.36, 0.05, 0.04, 0.04, 0.96],
      [ 11.55, 0.38, 0.86, 0.26, 0.22, 0.94],
      [  9.85, 0.44, 1.26, 0.48, 0.36, 0.90]
    ], 24, suRadomeMat));

    const nosePitot = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.036, 1.15, 6), matChrome);
    nosePitot.rotation.x = Math.PI * 0.5; nosePitot.position.set(0, 0.36, 13.40); exteriorGroup.add(nosePitot);

    // Sculpted Lifting-Body Fuselage + Massive Dorsal Crew Hump + Tail Stinger Boom
    exteriorGroup.add(this._makeLoftedFuselage([
      [  9.90, 0.44, 1.26, 0.48, 0.36, 0.88],
      [  8.25, 0.56, 1.50, 0.78, 0.52, 0.78],
      [  5.85, 0.68, 1.68, 1.14, 0.64, 0.62],
      [  2.40, 0.62, 2.02, 1.00, 0.64, 0.54],
      [ -2.40, 0.56, 2.04, 0.84, 0.60, 0.48],
      [ -7.25, 0.52, 1.66, 0.66, 0.52, 0.42],
      [ -8.55, 0.56, 0.56, 0.46, 0.42, 0.22],
      [-10.95, 0.58, 0.38, 0.36, 0.34, 0.14],
      [-11.50, 0.58, 0.14, 0.16, 0.16, 0.10]
    ], 28, suFuseMat, { zF: 8.45, zR: 4.95, yFloor: 0.52, halfW: 1.02 }));

    const stingerCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), suRadomeMat);
    stingerCap.scale.set(0.9, 0.9, 1.8); stingerCap.position.set(0, 0.58, -11.58); exteriorGroup.add(stingerCap);
    const antiGlare = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 1.48), suAntiGlare);
    antiGlare.position.set(0, 0.96, 9.10); antiGlare.rotation.x = 0.24; exteriorGroup.add(antiGlare);

    // 2. SIDE-BY-SIDE ARMORED COCKPIT + SLEEK FLUSH WINDSCREEN DIVIDER
    exteriorGroup.add(this._makeSculptedCanopy(8.75, 4.55, 1.24, 1.08, 0.76, matGlass, suAntiGlare, 2));
    const centerMullion = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.036, 1.18), suAntiGlare);
    centerMullion.position.set(0, 1.50, 7.82); centerMullion.rotation.x = 0.44; exteriorGroup.add(centerMullion);

    const probeFair = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.45, 8), suAntiGlare);
    probeFair.rotation.x = Math.PI * 0.5; probeFair.position.set(0.88, 1.06, 8.65); exteriorGroup.add(probeFair);
    const gunBlast = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 1.65), suBurnt);
    gunBlast.position.set(-1.38, 0.76, 5.20); exteriorGroup.add(gunBlast);

    addDetailedCockpit(6.85, 0.98, true, "side");
    addDorsalAirbrake(0, 1.48, 0.55, 1.34, 2.55);

    // 3. UNDERSLUNG ENGINE NACELLES, WEDGE INTAKES, CANARDS, WINGS, KHIBINY PODS, TWIN FINS & AL-31F NOZZLES
    for (const s of [-1, 1]) {
      // Prominent Underslung Sky-Blue Engine Nacelle (tucked cleanly behind the intake throat!)
      const nac = this._makeLoftedFuselage([
        [ 2.75, -0.22, 0.56, 0.44, 0.42, 0.82],
        [-1.60, -0.08, 0.66, 0.54, 0.50, 0.48],
        [-8.35,  0.22, 0.58, 0.54, 0.52, 0.16]
      ], 18, suBellyMat);
      nac.position.x = s * 1.34; nac.userData.thermalHot = true; exteriorGroup.add(nac);

      // Clean Solid Underslung Wedge Intake Box + Recessed Dark Throat + Angled Splitter Ramp
      const inGrp = new THREE.Group();
      inGrp.position.set(s * 1.34, -0.22, 3.18);
      const topLip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 1.05), suBellyMat);
      topLip.position.set(0, 0.42, 0.08); inGrp.add(topLip);
      const botLip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.78), suBellyMat);
      botLip.position.set(0, -0.42, -0.06); inGrp.add(botLip);
      const outWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.90, 0.92), suBellyMat);
      outWall.position.set(s * 0.55, 0, 0.0); inGrp.add(outWall);
      const inWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.90, 0.92), suBellyMat);
      inWall.position.set(-s * 0.55, 0, 0.0); inGrp.add(inWall);
      const throat = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.78, 0.14), suThroat);
      throat.position.set(0, 0, -0.34); inGrp.add(throat);
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.05, 0.62), suBurnt);
      ramp.position.set(0, 0.18, 0.02); ramp.rotation.x = -0.26; inGrp.add(ramp);
      exteriorGroup.add(inGrp);

      // Forward Canards on LERX shoulders
      const canard = this._makeExtrudedWing(1.58, 0.52, 2.38, 0.78, 0.12, suTopMat);
      canard.scale.x = s; canard.position.set(s * 1.58, 0.62, 5.30); exteriorGroup.add(canard);
      elevators.push({ mesh: canard, isCanard: true });

      // Swept Main Wings (~15.2m total span with Khibiny pods — wider than F-15E!)
      const w = this._makeExtrudedWing(5.35, 1.42, 5.82, 3.15, 0.21, suTopMat);
      w.scale.x = s; w.position.set(s * 1.78, 0.54, 0.55); exteriorGroup.add(w);
      const ail = addWingTrailingSurface(s * 1.78, 0.64, 0.55, s, 5.35, 1.42, 5.82, 3.15, 0.48, 0.92, 0.48, 0.09, suTopMat);
      ailerons.push({ mesh: ail, side: s });
      const flap = addWingTrailingSurface(s * 1.78, 0.64, 0.55, s, 5.35, 1.42, 5.82, 3.15, 0.10, 0.46, 0.52, 0.09, suTopMat);
      airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.60 });

      const wStar = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), suStarMat);
      wStar.rotation.x = -Math.PI * 0.5;
      wStar.position.set(s * 5.45, 0.76, -1.65);
      exteriorGroup.add(wStar);

      // Sculpted Khibiny (L175V) Wingtip ECM Pods
      const ecmPod = this._makeLoftedFuselage([
        [-1.05, 0.54, 0.04, 0.04, 0.04, 0.1],
        [-1.85, 0.54, 0.15, 0.15, 0.15, 0.1],
        [-3.85, 0.54, 0.15, 0.15, 0.15, 0.1],
        [-4.55, 0.54, 0.04, 0.04, 0.04, 0.1]
      ], 12, suBellyMat);
      ecmPod.position.x = s * 7.62; exteriorGroup.add(ecmPod);

      // Tall Twin Vertical Fins + White Dielectric Fin Tips + Red Star Insignia + Flush Rudders
      const vFin = this._makeExtrudedTailFin(3.10, 1.12, 3.92, 1.62, 0.18, suTopMat);
      vFin.position.set(s * 1.76, 0.88, -7.25); exteriorGroup.add(vFin);
      const finTip = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.34, 1.15), suRadomeMat);
      finTip.position.set(s * 1.76, 4.72, -8.42); exteriorGroup.add(finTip);
      const fStarOut = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), suStarMat);
      fStarOut.position.set(s * 0.105, 2.35, -0.55);
      fStarOut.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      vFin.add(fStarOut);
      const rud = addFinTrailingRudder(s * 1.76, 0.88, -7.25, 3.10, 1.12, 3.92, 1.62, 0.36, 0.11, suTopMat);
      rudders.push(rud);

      // All-Moving Horizontal Stabilators
      const hSt = this._makeExtrudedWing(2.42, 0.92, 3.15, 1.38, 0.14, suTopMat);
      hSt.scale.x = s; hSt.position.set(s * 1.76, 0.44, -7.45); exteriorGroup.add(hSt);
      const elev = addWingTrailingSurface(s * 1.76, 0.50, -7.45, s, 2.42, 0.92, 3.15, 1.38, 0.10, 0.92, 0.42, 0.09, suTopMat);
      elevators.push({ mesh: elev, isCanard: false });

      // Underwing stores are mounted dynamically via PlaneHardpoints.rebuildOrdnanceVisuals

      // Bare-Metal Heat-Blued AL-31F-M1 Nozzles (14 Petals + Actuator Rods)
      const nozGrp = new THREE.Group();
      nozGrp.position.set(s * 1.34, 0.22, -8.65);
      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.54, 1.05, 18), suTiHeat);
      shroud.rotation.x = Math.PI * 0.5; shroud.userData.thermalHot = true; nozGrp.add(shroud);
      for (let pi = 0; pi < 14; pi++) {
        const ang = (pi / 14) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.038, 0.62), suBurnt);
        petal.position.set(Math.cos(ang) * 0.46, Math.sin(ang) * 0.46, -0.76);
        petal.rotation.z = ang + Math.PI * 0.5;
        petal.rotation.x = 0.14;
        petal.userData.thermalHot = true;
        nozGrp.add(petal);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.54, 5), matChrome);
        rod.rotation.x = Math.PI * 0.5;
        rod.position.set(Math.cos(ang) * 0.51, Math.sin(ang) * 0.51, -0.60);
        nozGrp.add(rod);
      }
      const flameRing = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.34, 14), new THREE.MeshBasicMaterial({ color: 0xff7b1a, side: THREE.DoubleSide }));
      flameRing.position.z = -0.88; flameRing.userData.thermalHot = true; nozGrp.add(flameRing);
      const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.46, 4.4, 14), new THREE.MeshBasicMaterial({ color: 0xff7b1a, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
      coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.z = -3.15; coneOut.userData.isAfterburner = true; nozGrp.add(coneOut);
      const coneIn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.8, 12), new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
      coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.z = -2.35; coneIn.userData.isAfterburner = true; nozGrp.add(coneIn);
      exteriorGroup.add(nozGrp);
      afterburners.push(coneOut, coneIn);
    }

    addOleoGear( 0.0, -0.26,  7.95, 1.88, 0.36, true, "nose", false);
    addOleoGear( 2.5, -0.24, -1.35, 1.90, 0.46, true, "left", false);
    addOleoGear(-2.5, -0.24, -1.35, 1.90, 0.46, true, "right", false);
    addNavLights(7.62, 0.56, -2.85, -11.58, 0.65, 12.85, 0.36);
    addInternalXrayModules({
      engType: "afterburner", twinEng: true, engX: 1.34, engR: 0.48, engLen: 11.0,
      engY: 0.02, engZ: -3.05, fuelW: 1.68, fuelH: 0.50, fuelL: 5.6, fuelY: 0.74, fuelZ: 0.35,
      wingFuelSpan: 4.1, wing: { x0: 1.78, y: 0.62, z: 0.55, rootChord: 5.35, tipChord: 1.42, span: 5.82, sweep: 3.15 },
      tailFin: { twin: true, x: 1.76, y: 0.88, z: -7.25, h: 3.92, sweep: 1.62 },
      sensorType: "su34_custom", radarZ: 10.85, radarY: 0.40,
      cannon: { x: -1.32, y: 0.72, z: 3.45, len: 1.75, twin: false },
      noseZ: 11.4, tailZ: -10.9, bulkW: 1.56, bulkH: 0.68, bulkY: 0.54
    });

  // 7. EINHEIT-SKY "FALKE-140" STEALTH VTOL STRIKE FIGHTER — ULTRA-DETAIL UPGRADE
  });
})();
