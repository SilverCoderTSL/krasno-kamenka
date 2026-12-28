// ============================================================================
// js/vehicles/planes/models/su25.js — Su-25 Frogfoot Close Air Support Attacker
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("su25", function build_su25(ctx) {
    const {
      sp, root, exteriorGroup, internalGroup, matBody, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matHud, matMfd, matMfdGrn, matTire, matRedL, matGrnL, matWhtL, matGlowWin, matMisWht, matMisGrey, matRoundel, matBeam, props, afterburners, vtolNozzles, vtolDoors, ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals, xrayRotors, xrayLiftFans, xrayHotCores, xrayWingL, xrayWingR, xrayTail, moduleXrayMats, pilotBodyMeshes, cockpitTier, gearGroup, navLightsGroup, addOleoGear, addNavLights, addDetailedCockpit, gunMuzzles, cannonRecoilMeshes, cannonMuzzleFlashes, addInternalXrayModules, addPropeller, addJetNozzle, addWingTrailingSurface, addFinTrailingRudder, addUnderwingMissile, addDorsalAirbrake
    } = ctx;

    const makeSu25CamoTex = (mode = "top", repX = 2, repY = 2) => {
      const cv = document.createElement("canvas");
      cv.width = 1024; cv.height = 1024;
      const ctx = cv.getContext("2d");

      if (mode === "belly") {
        ctx.fillStyle = "#9aaab6";
        ctx.fillRect(0, 0, 1024, 1024);
      } else {
        ctx.fillStyle = "#7a8288";
        ctx.fillRect(0, 0, 1024, 1024);
        // Russian VVS Frogfoot grey + earthy olive-brown camo blotches
        const blotches = [
          ["#575148", 160, 180, 270, 190], ["#636b70", 560, 140, 260, 190],
          ["#4e4941", 810, 380, 250, 220], ["#575148", 250, 560, 300, 210],
          ["#4a453e", 660, 740, 280, 220], ["#636b70", 130, 840, 240, 190]
        ];
        for (const [col, bx, by, rx, ry] of blotches) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.ellipse(bx, by, rx, ry, (bx - by) * 0.008, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.strokeStyle = "rgba(15, 18, 22, 0.45)";
      ctx.lineWidth = 2.0;
      for (let p = 0; p <= 1024; p += 128) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 1024); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(1024, p); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(15, 18, 22, 0.24)";
      ctx.lineWidth = 1.2;
      for (let p = 64; p < 1024; p += 128) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 1024); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(1024, p); ctx.stroke();
      }
      ctx.fillStyle = "rgba(12, 14, 18, 0.34)";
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

    const makeBortTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 128; cv.height = 128;
      const ctx = cv.getContext("2d");
      ctx.font = "bold 84px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#facc15";
      ctx.strokeText("16", 64, 68);
      ctx.fillStyle = "#dc2626";
      ctx.fillText("16", 64, 68);
      const t = new THREE.CanvasTexture(cv);
      t.minFilter = THREE.LinearFilter;
      return t;
    };

    const su25FuseMat  = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeSu25CamoTex("top", 3, 6), roughness: 0.48, metalness: 0.28 });
    const su25WingMat  = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeSu25CamoTex("top", 0.24, 0.24), roughness: 0.48, metalness: 0.28 });
    const su25BellyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeSu25CamoTex("belly", 2, 2), roughness: 0.50, metalness: 0.24 });
    const su25DarkMat  = new THREE.MeshStandardMaterial({ color: 0x20252c, roughness: 0.56, metalness: 0.60 });
    const su25Throat   = new THREE.MeshStandardMaterial({ color: 0x06080b, roughness: 0.96, metalness: 0.10 });
    const su25Metal    = new THREE.MeshStandardMaterial({ color: 0x5c646e, roughness: 0.34, metalness: 0.84 });
    const su25StarMat  = new THREE.MeshBasicMaterial({ map: makeRedStarTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const su25BortMat  = new THREE.MeshBasicMaterial({ map: makeBortTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

    // 1. ARMORED CHISEL-NOSE FUSELAGE + KLEN-PS LASER WINDOW + DUAL PITOTS + GSh-30-2 CANNON
    exteriorGroup.add(this._makeLoftedFuselage([
      [ 8.65, 0.14, 0.08, 0.08, 0.08, 0.45],
      [ 7.15, 0.24, 0.48, 0.36, 0.40, 0.36],
      [ 5.15, 0.40, 0.76, 0.62, 0.62, 0.28],
      [ 2.40, 0.48, 0.86, 0.84, 0.68, 0.22],
      [-1.80, 0.48, 0.84, 0.82, 0.66, 0.20],
      [-5.45, 0.52, 0.66, 0.66, 0.52, 0.16],
      [-7.75, 0.58, 0.28, 0.38, 0.26, 0.14]
    ], 24, su25FuseMat, { zF: 5.05, zR: 2.25, yFloor: 0.42, halfW: 0.62 }));

    // Klen-PS chisel nose laser rangefinder glass window
    const klenWin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.22), matGlass);
    klenWin.position.set(0, 0.10, 8.58); klenWin.rotation.x = 0.48; exteriorGroup.add(klenWin);

    // Dual nose pitots + nose bort "16" decals
    for (const s of [-1, 1]) {
      const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.030, 1.05, 6), matChrome);
      pitot.rotation.x = Math.PI * 0.5; pitot.position.set(s * 0.34, 0.20, 8.65); exteriorGroup.add(pitot);
      const bort = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), su25BortMat);
      bort.position.set(s * 0.77, 0.34, 5.25);
      bort.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      exteriorGroup.add(bort);
    }

    // Port under-nose GSh-30-2 twin-barrel 30mm cannon fairing
    const gunPod = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 1.35), su25DarkMat);
    gunPod.position.set(0.28, -0.06, 5.95); exteriorGroup.add(gunPod);
    for (const bx of [-0.045, 0.045]) {
      const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.72, 6), su25Metal);
      brl.rotation.x = Math.PI * 0.5; brl.position.set(0.28 + bx, -0.06, 6.82); exteriorGroup.add(brl);
    }

    // 2. HIGH-SET ARMORED CANOPY + FLAT WINDSCREEN FRAME + DORSAL ANTENNA + TAIL CHUTE CONE
    exteriorGroup.add(this._makeSculptedCanopy(5.25, 2.05, 0.96, 0.66, 0.64, matGlass, su25DarkMat, 2));
    const windBow = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.026, 6, 16, Math.PI), su25DarkMat);
    windBow.position.set(0, 0.98, 4.45); windBow.rotation.x = -0.35; exteriorGroup.add(windBow);
    const dorsalAnt = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.32, 0.36), su25DarkMat);
    dorsalAnt.position.set(0, 1.44, 0.45); exteriorGroup.add(dorsalAnt);
    const chuteCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 10), su25DarkMat);
    chuteCone.rotation.x = -Math.PI * 0.5; chuteCone.position.set(0, 0.60, -8.12); exteriorGroup.add(chuteCone);

    addDetailedCockpit(3.65, 0.82, true, "single");
    addDorsalAirbrake(0, 1.18, -3.4, 0.92, 1.85);

    // 3. TWIN WING-ROOT R-195 NACELLES, ANHEDRAL WINGS, WINGTIP AIRBRAKE PODS & CAS LOADOUT
    for (const s of [-1, 1]) {
      // Wing-root R-195 turbojet nacelle (starts cleanly behind recessed intake throat!)
      const nac = this._makeLoftedFuselage([
        [ 1.85, 0.32, 0.44, 0.46, 0.44, 0.25],
        [-0.95, 0.34, 0.52, 0.54, 0.50, 0.20],
        [-4.95, 0.38, 0.44, 0.46, 0.44, 0.14]
      ], 16, su25BellyMat);
      nac.position.x = s * 1.12; nac.userData.thermalHot = true; exteriorGroup.add(nac);

      // Clean Oval/D-Shaped Intake Lip Ring + Dark Recessed Throat + Fan Spinner
      const inLip = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.065, 8, 18), su25Metal);
      inLip.scale.set(0.95, 1.05, 1.0);
      inLip.position.set(s * 1.12, 0.32, 2.18); exteriorGroup.add(inLip);
      const inCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.46, 0.42, 16), su25BellyMat);
      inCollar.rotation.x = Math.PI * 0.5; inCollar.position.set(s * 1.12, 0.32, 1.98); exteriorGroup.add(inCollar);
      const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 16), su25Throat);
      throat.rotation.x = Math.PI * 0.5; throat.position.set(s * 1.12, 0.32, 2.08); exteriorGroup.add(throat);
      const fanHub = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 8), su25Metal);
      fanHub.rotation.x = Math.PI * 0.5; fanHub.position.set(s * 1.12, 0.32, 2.12); exteriorGroup.add(fanHub);

      addJetNozzle(s * 1.12, 0.38, -5.05, 0.40, 2.4, 0xff8c1a, 0xfff3b0);

      // High-mounted anhedral swept wing
      const w = this._makeExtrudedWing(3.25, 1.15, 6.25, 1.75, 0.21, su25WingMat);
      w.scale.x = s; w.position.set(s * 0.92, 0.86, 0.55); w.rotation.z = -s * 0.045; exteriorGroup.add(w);

      // VVS Red Star on upper wing
      const wStar = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), su25StarMat);
      wStar.rotation.x = -Math.PI * 0.5; wStar.rotation.z = -s * 0.045;
      wStar.position.set(s * 5.25, 0.82, -0.78); exteriorGroup.add(wStar);

      // Signature Su-25 wingtip split-airbrake pods
      const podTip = this._makeLoftedFuselage([
        [ 0.15, 0, 0.14, 0.16, 0.16, 0.1],
        [-1.15, 0, 0.19, 0.21, 0.21, 0.1],
        [-2.35, 0, 0.07, 0.09, 0.09, 0.1]
      ], 12, su25DarkMat);
      podTip.position.set(s * 7.18, 0.58, -1.15); exteriorGroup.add(podTip);

      const ail = addWingTrailingSurface(s * 0.92, 0.96, 0.55, s, 3.25, 1.15, 6.25, 1.75, 0.58, 0.92, 0.42, 0.09, su25WingMat, -s * 0.045);
      ailerons.push({ mesh: ail, side: s });
      const flap = addWingTrailingSurface(s * 0.92, 0.96, 0.55, s, 3.25, 1.15, 6.25, 1.75, 0.16, 0.54, 0.46, 0.09, su25WingMat, -s * 0.045);
      airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.62 });

      // Dynamic underwing ordnance mounted via KK.PlaneHardpoints (clean wings!)

      // Swept horizontal stabilizers
      const hSt = this._makeExtrudedWing(1.65, 0.78, 2.65, 0.85, 0.14, su25WingMat);
      hSt.scale.x = s; hSt.position.set(0, 0.65, -6.25); exteriorGroup.add(hSt);
      const elev = addWingTrailingSurface(0, 0.72, -6.25, s, 1.65, 0.78, 2.65, 0.85, 0.10, 0.92, 0.36, 0.09, su25WingMat);
      elevators.push({ mesh: elev, isCanard: false });
    }

    // 4. TALL SWEPT VERTICAL FIN + DORSAL SCOOP + VVS RED STARS + FLUSH RUDDER
    const vFin = this._makeExtrudedTailFin(2.85, 1.15, 3.45, 1.48, 0.19, su25WingMat);
    vFin.position.set(0, 0.88, -6.15); exteriorGroup.add(vFin);
    const finScoop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.75), su25DarkMat);
    finScoop.position.set(0, 1.22, -4.65); exteriorGroup.add(finScoop);
    for (const s of [-1, 1]) {
      const tStar = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), su25StarMat);
      tStar.position.set(s * 0.11, 2.15, -0.52);
      tStar.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      vFin.add(tStar);
    }
    const rud = addFinTrailingRudder(0, 0.88, -6.15, 2.85, 1.15, 3.45, 1.48, 0.38, 0.12, su25WingMat);
    rudders.push(rud);

    addOleoGear( 0.0, -0.22,  5.25, 1.65, 0.32, false, "nose", false);
    addOleoGear( 2.1, -0.20, -0.65, 1.68, 0.42, false, "left", false);
    addOleoGear(-2.1, -0.20, -0.65, 1.68, 0.42, false, "right", false);
    addNavLights(7.25, 0.62, -1.65, -8.15, 4.25, 8.65, 0.14);
    addInternalXrayModules({
      engType: "turbofan", twinEng: true, engX: 1.12, engR: 0.40, engLen: 6.8,
      engY: 0.34, engZ: -1.55, fuelW: 1.26, fuelH: 0.50, fuelL: 4.1, fuelY: 0.52, fuelZ: 0.25,
      wingFuelSpan: 3.4, wing: { x0: 0.92, y: 0.94, z: 0.55, rootChord: 3.25, tipChord: 1.15, span: 6.25, sweep: 1.75, dihedral: -0.045 },
      tailFin: { twin: false, x: 0, y: 0.88, z: -6.15, h: 3.45, sweep: 1.48 },
      sensorType: "laser", radarZ: 7.45, radarY: 0.20,
      cannon: { x: 0.28, y: -0.06, z: 4.85, len: 1.65, twin: true },
      noseZ: 7.6, tailZ: -7.2, bulkW: 0.78, bulkH: 0.70, bulkY: 0.48
    });

  // 5. IRL F-15E "STRIKE EAGLE"
  });
})();
