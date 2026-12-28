// ============================================================================
// js/vehicles/planes/models/f15e.js — F-15E Strike Eagle Heavy Fighter
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("f15e", function build_f15e(ctx) {
    const {
      sp, root, exteriorGroup, internalGroup, matBody, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matHud, matMfd, matMfdGrn, matTire, matRedL, matGrnL, matWhtL, matGlowWin, matMisWht, matMisGrey, matRoundel, matBeam, props, afterburners, vtolNozzles, vtolDoors, ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals, xrayRotors, xrayLiftFans, xrayHotCores, xrayWingL, xrayWingR, xrayTail, moduleXrayMats, pilotBodyMeshes, cockpitTier, gearGroup, navLightsGroup, addOleoGear, addNavLights, addDetailedCockpit, gunMuzzles, cannonRecoilMeshes, cannonMuzzleFlashes, addInternalXrayModules, addPropeller, addJetNozzle, addWingTrailingSurface, addFinTrailingRudder, addUnderwingMissile, addDorsalAirbrake
    } = ctx;

    const makeF15SkinTex = (baseHex, isPrimary = true) => {
      const cv = document.createElement("canvas");
      cv.width = 1024; cv.height = 1024;
      const ctx = cv.getContext("2d");
      const c = new THREE.Color(baseHex);
      const r0 = Math.round(c.r * 255), g0 = Math.round(c.g * 255), b0 = Math.round(c.b * 255);
      ctx.fillStyle = `rgb(${r0},${g0},${b0})`;
      ctx.fillRect(0, 0, 1024, 1024);

      for (let y = 0; y < 1024; y += 64) {
        for (let x = 0; x < 1024; x += 64) {
          const h = ((x * 37 + y * 73) % 23) - 11;
          ctx.fillStyle = h > 0 ? `rgba(255,255,255,${h * 0.0045})` : `rgba(0,0,0,${-h * 0.006})`;
          ctx.fillRect(x + 2, y + 2, 60, 60);
        }
      }

      ctx.strokeStyle = "rgba(10, 14, 20, 0.48)";
      ctx.lineWidth = 2;
      for (let p = 0; p <= 1024; p += 128) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 1024); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(1024, p); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(10, 14, 20, 0.28)";
      ctx.lineWidth = 1.2;
      for (let p = 64; p < 1024; p += 128) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 1024); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(1024, p); ctx.stroke();
      }

      ctx.fillStyle = "rgba(8, 12, 18, 0.36)";
      for (let y = 8; y < 1024; y += 128) {
        for (let x = 10; x < 1024; x += 16) {
          ctx.fillRect(x, y, 2, 2);
          ctx.fillRect(x, y + 112, 2, 2);
        }
      }

      if (isPrimary) {
        const hatches = [[150, 150, 88, 56], [410, 290, 96, 68], [680, 160, 74, 92], [280, 670, 110, 62], [790, 790, 84, 54]];
        for (const [hx, hy, hw, hh] of hatches) {
          ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
          ctx.fillRect(hx, hy, hw, hh);
          ctx.strokeStyle = "rgba(15, 20, 28, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.strokeRect(hx, hy, hw, hh);
          ctx.fillStyle = "rgba(210, 220, 232, 0.35)";
          ctx.fillRect(hx + 4, hy + 4, 3, 3); ctx.fillRect(hx + hw - 7, hy + 4, 3, 3);
          ctx.fillRect(hx + 4, hy + hh - 7, 3, 3); ctx.fillRect(hx + hw - 7, hy + hh - 7, 3, 3);
        }
        ctx.strokeStyle = "rgba(203, 213, 225, 0.24)";
        ctx.setLineDash([12, 8]);
        ctx.lineWidth = 2;
        ctx.strokeRect(96, 400, 220, 180);
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(220, 38, 38, 0.52)";
        ctx.fillRect(660, 410, 54, 14);
        ctx.fillStyle = "rgba(250, 204, 21, 0.45)";
        ctx.fillRect(660, 428, 38, 8);
        const grad = ctx.createLinearGradient(0, 0, 0, 1024);
        grad.addColorStop(0, "rgba(0,0,0,0.0)");
        grad.addColorStop(0.5, "rgba(0,0,0,0.06)");
        grad.addColorStop(1, "rgba(0,0,0,0.0)");
        ctx.fillStyle = grad;
        for (let sx = 72; sx < 1024; sx += 192) ctx.fillRect(sx, 0, 18, 1024);
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      tex.anisotropy = 4;
      return tex;
    };

    const gunshipHex = 0x4b535c;
    const gunshipDk  = 0x3b424a;
    const f15Skin   = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeF15SkinTex(gunshipHex, true), roughness: 0.46, metalness: 0.34 });
    const f15Sub    = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeF15SkinTex(gunshipDk, false), roughness: 0.50, metalness: 0.36 });
    const f15Throat = new THREE.MeshStandardMaterial({ color: 0x06080b, roughness: 0.95, metalness: 0.10 });
    const f15Metal  = new THREE.MeshStandardMaterial({ color: 0x6b747e, roughness: 0.28, metalness: 0.86 });
    const f15Burnt  = new THREE.MeshStandardMaterial({ color: 0x2c2f34, roughness: 0.40, metalness: 0.82 });
    const f15Olive  = new THREE.MeshStandardMaterial({ color: 0x3f4a3c, roughness: 0.62, metalness: 0.20 });
    const f15YelBnd = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const f15RedBnd = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

    // 1. CENTRAL FUSELAGE
    exteriorGroup.add(this._makeLoftedFuselage([
      [ 11.45, 0.24, 0.02, 0.03, 0.03, 0.15],
      [ 10.20, 0.28, 0.34, 0.28, 0.26, 0.18],
      [  8.85, 0.36, 0.60, 0.46, 0.42, 0.22],
      [  7.20, 0.44, 0.78, 0.58, 0.50, 0.28],
      [  4.85, 0.48, 0.86, 0.64, 0.54, 0.34],
      [  1.20, 0.50, 0.96, 0.68, 0.56, 0.38],
      [ -3.40, 0.48, 1.04, 0.64, 0.54, 0.36],
      [ -6.85, 0.44, 1.02, 0.54, 0.48, 0.32],
      [ -7.75, 0.42, 0.86, 0.44, 0.40, 0.28]
    ], 28, f15Skin, { zF: 7.10, zR: 2.85, yFloor: 0.44, halfW: 0.64 }));

    const radRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.018, 6, 22), f15Burnt);
    radRing.position.set(0, 0.36, 8.85); exteriorGroup.add(radRing);
    for (let li = 0; li < 4; li++) {
      const ang = (li * Math.PI * 0.5) + Math.PI * 0.25;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 2.35), matChrome);
      strip.position.set(Math.cos(ang) * 0.28, 0.31 + Math.sin(ang) * 0.24, 10.15);
      strip.rotation.y = Math.cos(ang) * 0.19;
      strip.rotation.x = -Math.sin(ang) * 0.16;
      exteriorGroup.add(strip);
    }
    const nosePitot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.032, 0.95, 6), matChrome);
    nosePitot.rotation.x = Math.PI * 0.5; nosePitot.position.set(0, 0.24, 11.90); exteriorGroup.add(nosePitot);
    for (const s of [-1, 1]) {
      const aoa = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.26, 5), matChrome);
      aoa.rotation.z = Math.PI * 0.5; aoa.position.set(s * 0.66, 0.34, 8.35); exteriorGroup.add(aoa);
    }

    // 2. TANDEM BUBBLE CANOPY + FRAME BOWS + DORSAL SPINE + SPEEDBRAKE
    exteriorGroup.add(this._makeSculptedCanopy(7.25, 2.55, 0.98, 0.68, 0.78, matGlass, f15Sub, 2));
    const windArch = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.028, 6, 18, Math.PI), f15Burnt);
    windArch.position.set(0, 1.06, 6.22); windArch.rotation.x = -0.32; exteriorGroup.add(windArch);
    const midBow = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.026, 6, 18, Math.PI), f15Burnt);
    midBow.position.set(0, 1.15, 4.95); exteriorGroup.add(midBow);
    const rearFairing = this._makeLoftedFuselage([
      [ 2.75, 1.18, 0.52, 0.42, 0.14, 0.3],
      [ 1.25, 1.24, 0.36, 0.28, 0.12, 0.3],
      [-0.85, 1.22, 0.24, 0.16, 0.10, 0.3]
    ], 14, f15Skin);
    exteriorGroup.add(rearFairing);

    for (const [az, ay, ah] of [[7.85, 0.92, 0.18], [2.15, 1.46, 0.26], [-3.85, 1.18, 0.24]]) {
      const ant = new THREE.Mesh(new THREE.BoxGeometry(0.026, ah, 0.30), f15Burnt);
      ant.position.set(0, ay, az); exteriorGroup.add(ant);
    }
    const ventAnt = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.28, 0.32), f15Burnt);
    ventAnt.position.set(0, -0.22, 4.15); exteriorGroup.add(ventAnt);

    addDetailedCockpit(5.35, 0.84, true, "tandem");
    addDorsalAirbrake(0, 1.22, -1.55, 1.06, 2.55);

    // 3. M61A1 VULCAN GUN PORT & UARRSI REFUELING DOOR
    const gunFairing = this._makeLoftedFuselage([
      [ 3.95, 0.68, 0.14, 0.12, 0.10, 0.3],
      [ 2.60, 0.68, 0.22, 0.18, 0.14, 0.3],
      [ 0.80, 0.64, 0.16, 0.14, 0.10, 0.3]
    ], 10, f15Sub);
    gunFairing.position.x = -1.78; exteriorGroup.add(gunFairing);
    const gunMuzzleSlot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.35, 8), f15Throat);
    gunMuzzleSlot.rotation.x = Math.PI * 0.5; gunMuzzleSlot.position.set(-1.78, 0.68, 3.98); exteriorGroup.add(gunMuzzleSlot);

    const refuelDoor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.78), f15Burnt);
    refuelDoor.position.set(1.52, 0.96, 2.85); exteriorGroup.add(refuelDoor);

    // 4. CENTRAL AFT STINGER + ARRESTOR TAILHOOK
    const stinger = this._makeLoftedFuselage([
      [-6.65, 0.42, 0.28, 0.26, 0.24, 0.2],
      [-8.35, 0.42, 0.16, 0.16, 0.14, 0.2],
      [-9.25, 0.44, 0.04, 0.05, 0.04, 0.2]
    ], 10, f15Sub);
    exteriorGroup.add(stinger);
    const hookArm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 1.65, 6), f15Burnt);
    hookArm.rotation.x = Math.PI * 0.5 - 0.14; hookArm.position.set(0, 0.06, -7.25); exteriorGroup.add(hookArm);
    const hookTip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.20), f15Metal);
    hookTip.position.set(0, -0.05, -8.08); exteriorGroup.add(hookTip);

    // 5. CHEEK INTAKES, CFTs, LANTIRN, WINGS, STABS, TWIN TAILS & NOZZLES
    for (const s of [-1, 1]) {
      const trunk = this._makeLoftedFuselage([
        [ 4.85, 0.34, 0.54, 0.48, 0.46, 0.88],
        [ 2.20, 0.38, 0.62, 0.54, 0.48, 0.78],
        [-2.60, 0.42, 0.60, 0.54, 0.46, 0.56],
        [-6.95, 0.42, 0.54, 0.50, 0.46, 0.34]
      ], 18, f15Skin);
      trunk.position.x = s * 1.24; trunk.userData.thermalHot = true; exteriorGroup.add(trunk);

      const inGrp = new THREE.Group();
      inGrp.position.set(s * 1.24, 0.34, 4.92);
      const topLip = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.08, 0.78), f15Skin);
      topLip.position.set(0, 0.46, 0.22); topLip.rotation.x = 0.08; inGrp.add(topLip);
      const botLip = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.08, 0.56), f15Sub);
      botLip.position.set(0, -0.46, -0.10); inGrp.add(botLip);
      const outWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.66), f15Skin);
      outWall.position.set(s * 0.53, 0, 0.06); outWall.rotation.x = 0.34; inGrp.add(outWall);
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.94, 0.84), f15Sub);
      splitter.position.set(-s * 0.52, 0, 0.02); splitter.rotation.x = 0.26; inGrp.add(splitter);
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.72), f15Burnt);
      ramp.position.set(0, 0.22, 0.06); ramp.rotation.x = -0.24; inGrp.add(ramp);
      const throat = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.84, 0.16), f15Throat);
      throat.position.set(0, 0, -0.32); inGrp.add(throat);
      const fanHub = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 8), f15Metal);
      fanHub.rotation.x = Math.PI * 0.5; fanHub.position.set(0, -0.02, -0.22); inGrp.add(fanHub);
      const dangerTri = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.26), f15RedBnd);
      dangerTri.position.set(s * 0.57, 0.10, 0.05); inGrp.add(dangerTri);
      exteriorGroup.add(inGrp);

      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.64), f15Burnt);
      louver.position.set(s * 1.24, 0.90, 2.85); exteriorGroup.add(louver);

      // CFTs + 3x Mk-82 per side
      const cft = this._makeLoftedFuselage([
        [ 2.95, 0.28, 0.05, 0.08, 0.06, 0.45],
        [ 1.65, 0.30, 0.34, 0.38, 0.30, 0.45],
        [-1.45, 0.32, 0.40, 0.42, 0.32, 0.45],
        [-4.35, 0.30, 0.30, 0.34, 0.26, 0.45],
        [-5.55, 0.28, 0.05, 0.08, 0.06, 0.45]
      ], 14, f15Sub);
      cft.position.x = s * 1.72; exteriorGroup.add(cft);

      // CFT stores are now mounted dynamically via PlaneHardpoints.rebuildOrdnanceVisuals

      // LANTIRN pods
      const podGrp = new THREE.Group();
      podGrp.position.set(s * 1.18, -0.24, 2.35);
      const podPylon = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.22, 0.85), f15Burnt);
      podPylon.position.y = 0.18; podGrp.add(podPylon);
      const podCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 2.15, 12), f15Sub);
      podCyl.rotation.x = Math.PI * 0.5; podGrp.add(podCyl);
      const podNose = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), s < 0 ? matGlass : f15Burnt);
      podNose.position.z = 1.08; podGrp.add(podNose);
      exteriorGroup.add(podGrp);

      // Swept wing + clipped tip + flap & aileron
      const w = this._makeExtrudedWing(4.78, 1.32, 5.25, 2.68, 0.16, f15Skin);
      w.scale.x = s; w.position.set(s * 1.68, 0.62, 0.22); exteriorGroup.add(w);
      const tipFair = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 1.24), f15Sub);
      tipFair.position.set(s * 6.94, 0.62, -2.44); tipFair.rotation.y = -s * 0.34; exteriorGroup.add(tipFair);

      const ail = addWingTrailingSurface(s * 1.68, 0.70, 0.22, s, 4.78, 1.32, 5.25, 2.68, 0.54, 0.92, 0.42, 0.075, f15Sub);
      ailerons.push({ mesh: ail, side: s });
      const flap = addWingTrailingSurface(s * 1.68, 0.70, 0.22, s, 4.78, 1.32, 5.25, 2.68, 0.12, 0.50, 0.48, 0.075, f15Sub);
      airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.58 });

      // Underwing drop tanks & AAMs are mounted dynamically via PlaneHardpoints.rebuildOrdnanceVisuals

      // Twin tail booms + asymmetric vertical fins + flush rudders
      const boom = this._makeLoftedFuselage([
        [-4.80, 0.54, 0.28, 0.26, 0.22, 0.3],
        [-7.65, 0.54, 0.22, 0.22, 0.18, 0.3],
        [-8.75, 0.54, 0.06, 0.08, 0.06, 0.3]
      ], 10, f15Sub);
      boom.position.x = s * 1.56; exteriorGroup.add(boom);

      const vFin = this._makeExtrudedTailFin(2.68, 1.02, 3.45, 1.34, 0.14, f15Skin);
      vFin.position.set(s * 1.56, 0.78, -6.35); exteriorGroup.add(vFin);
      const finTipR = s > 0 ? 0.095 : 0.048;
      const finTipL = s > 0 ? 1.48 : 1.12;
      const finPod = new THREE.Mesh(new THREE.CylinderGeometry(finTipR, finTipR * 0.85, finTipL, 10), f15Burnt);
      finPod.rotation.x = Math.PI * 0.5; finPod.position.set(s * 1.56, 4.24, -7.42); exteriorGroup.add(finPod);
      const rud = addFinTrailingRudder(s * 1.56, 0.78, -6.35, 2.68, 1.02, 3.45, 1.34, 0.32, 0.09, f15Sub);
      rudders.push(rud);

      // Dogtooth stabilators
      const hSt = this._makeExtrudedWing(2.24, 0.86, 2.86, 1.24, 0.11, f15Sub);
      hSt.scale.x = s; hSt.position.set(s * 1.56, 0.48, -6.58); exteriorGroup.add(hSt);
      const elev = addWingTrailingSurface(s * 1.56, 0.54, -6.58, s, 2.24, 0.86, 2.86, 1.24, 0.12, 0.92, 0.36, 0.07, f15Sub);
      elevators.push({ mesh: elev, isCanard: false });

      // Bare-metal F100-PW-229 nozzles
      const nozGrp = new THREE.Group();
      nozGrp.position.set(s * 0.86, 0.42, -7.65);
      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.95, 18), f15Metal);
      shroud.rotation.x = Math.PI * 0.5; shroud.userData.thermalHot = true; nozGrp.add(shroud);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.035, 6, 18), f15Burnt);
      collar.position.z = -0.44; nozGrp.add(collar);
      for (let pi = 0; pi < 14; pi++) {
        const ang = (pi / 14) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.036, 0.58), f15Burnt);
        petal.position.set(Math.cos(ang) * 0.42, Math.sin(ang) * 0.42, -0.72);
        petal.rotation.z = ang + Math.PI * 0.5;
        petal.rotation.x = 0.14;
        petal.userData.thermalHot = true;
        nozGrp.add(petal);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.52, 5), matChrome);
        rod.rotation.x = Math.PI * 0.5;
        rod.position.set(Math.cos(ang) * 0.47, Math.sin(ang) * 0.47, -0.58);
        nozGrp.add(rod);
      }
      const innerCan = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.45, 14), f15Throat);
      innerCan.rotation.x = Math.PI * 0.5; innerCan.position.z = -0.64; nozGrp.add(innerCan);
      const flameRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.30, 14), new THREE.MeshBasicMaterial({ color: 0xff7b1a, side: THREE.DoubleSide }));
      flameRing.position.z = -0.84; flameRing.userData.thermalHot = true; nozGrp.add(flameRing);
      const coneOut = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 4.1, 14),
        new THREE.MeshBasicMaterial({ color: 0xff7b1a, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.z = -2.95; coneOut.userData.isAfterburner = true; nozGrp.add(coneOut);
      const coneIn = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 2.6, 12),
        new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.z = -2.20; coneIn.userData.isAfterburner = true; nozGrp.add(coneIn);
      exteriorGroup.add(nozGrp);
      afterburners.push(coneOut, coneIn);
    }

    addOleoGear( 0.0, -0.22,  6.55, 1.72, 0.34, false, "nose", true);
    addOleoGear( 2.1, -0.20, -1.10, 1.74, 0.42, false, "left", true);
    addOleoGear(-2.1, -0.20, -1.10, 1.74, 0.42, false, "right", true);
    addNavLights(7.00, 0.62, -2.44, -9.25, 4.25, 11.45, 0.24);
    addInternalXrayModules({
      engType: "afterburner", twinEng: true, engX: 0.88, engR: 0.48, engLen: 12.2,
      engY: 0.42, engZ: -1.45, fuelW: 1.08, fuelH: 0.42, fuelL: 4.4, fuelY: 0.76, fuelZ: 0.75,
      wingFuelSpan: 3.4, wing: { x0: 1.68, y: 0.70, z: 0.22, rootChord: 4.78, tipChord: 1.32, span: 5.25, sweep: 2.68 },
      tailFin: { twin: true, x: 1.56, y: 0.78, z: -6.35, h: 3.45, sweep: 1.34 },
      sensorType: "cft_custom", radarZ: 8.65, radarY: 0.36,
      cannon: { x: -1.68, y: 0.66, z: 1.65, len: 1.55, twin: false },
      noseZ: 8.85, tailZ: -7.1, bulkW: 0.96, bulkH: 0.54, bulkY: 0.46
    });

  });
})();
