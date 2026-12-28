// ============================================================================
// js/vehicles/planes/models/f205e.js — F-205E Next-Gen Stealth Fighter
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("f205e", function build_f205e(ctx) {
    const {
      sp, root, exteriorGroup, internalGroup, matBody, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matHud, matMfd, matMfdGrn, matTire, matRedL, matGrnL, matWhtL, matGlowWin, matMisWht, matMisGrey, matRoundel, matBeam, props, afterburners, vtolNozzles, vtolDoors, ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals, xrayRotors, xrayLiftFans, xrayHotCores, xrayWingL, xrayWingR, xrayTail, moduleXrayMats, pilotBodyMeshes, cockpitTier, gearGroup, navLightsGroup, addOleoGear, addNavLights, addDetailedCockpit, gunMuzzles, cannonRecoilMeshes, cannonMuzzleFlashes, addInternalXrayModules, addPropeller, addJetNozzle, addWingTrailingSurface, addFinTrailingRudder, addUnderwingMissile, addDorsalAirbrake
    } = ctx;

    const makeStealthTex = (baseHex, isPrimary = true) => {
      const cv = document.createElement("canvas");
      cv.width = 1024; cv.height = 1024;
      const ctx = cv.getContext("2d");
      const c = new THREE.Color(baseHex);
      ctx.fillStyle = `rgb(${Math.round(c.r*255)},${Math.round(c.g*255)},${Math.round(c.b*255)})`;
      ctx.fillRect(0, 0, 1024, 1024);

      // Subtle RAM-coating tonal facets
      for (let y = 0; y < 1024; y += 64) {
        for (let x = 0; x < 1024; x += 64) {
          const h = ((x * 29 + y * 53) % 19) - 9;
          ctx.fillStyle = h > 0 ? `rgba(148,163,184,${h * 0.004})` : `rgba(0,0,0,${-h * 0.008})`;
          ctx.fillRect(x + 2, y + 2, 60, 60);
        }
      }

      // Sawtooth stealth panel seams
      ctx.strokeStyle = "rgba(5, 7, 10, 0.72)";
      ctx.lineWidth = 2.2;
      for (let y = 128; y < 1024; y += 128) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= 1024; x += 64) {
          ctx.lineTo(x + 32, y + (x % 128 === 0 ? -16 : 16));
          ctx.lineTo(x + 64, y);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(8, 11, 16, 0.55)";
      ctx.lineWidth = 1.6;
      for (let x = 128; x < 1024; x += 128) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
      }

      // Highlighted chamfer edges & low-vis orange/crimson stencils
      if (isPrimary) {
        ctx.strokeStyle = "rgba(100, 116, 139, 0.16)";
        ctx.lineWidth = 1.2;
        for (let y = 130; y < 1024; y += 256) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
        }
        const hatches = [[180, 180, 96, 62], [540, 310, 110, 70], [740, 680, 92, 64], [240, 720, 104, 58]];
        for (const [hx, hy, hw, hh] of hatches) {
          ctx.fillStyle = "rgba(0,0,0,0.18)";
          ctx.fillRect(hx, hy, hw, hh);
          ctx.strokeStyle = "rgba(5,7,10,0.8)";
          ctx.strokeRect(hx, hy, hw, hh);
        }
        ctx.fillStyle = "rgba(255, 98, 26, 0.48)";
        ctx.fillRect(320, 440, 48, 8);
        ctx.fillRect(720, 210, 36, 8);
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      tex.anisotropy = 4;
      return tex;
    };

    const matStealth   = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeStealthTex(0x1b2028, true), roughness: 0.48, metalness: 0.46 });
    const matStealthDk = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeStealthTex(0x11151b, false), roughness: 0.56, metalness: 0.54 });
    const matThroat205 = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.96, metalness: 0.10 });
    const matMetal205  = new THREE.MeshStandardMaterial({ color: 0x2a303a, roughness: 0.34, metalness: 0.84 });
    const matOrangeRim = new THREE.MeshBasicMaterial({ color: 0xff621a });
    const matCopperGlow = new THREE.MeshStandardMaterial({ color: 0x8a3a12, emissive: 0xff5a14, emissiveIntensity: 0.55, roughness: 0.32, metalness: 0.85 });
    const matTailTex   = new THREE.MeshStandardMaterial({
      map: this._getEdelklingeTailTex(), transparent: true, alphaTest: 0.05,
      roughness: 0.44, metalness: 0.35, polygonOffset: true, polygonOffsetFactor: -2
    });

    // 1. CONICAL MENACING STEALTH FUSELAGE (Narrow waist so cheek intakes & twin nacelles stand out!)
    exteriorGroup.add(this._makeLoftedFuselage([
      [ 13.75, 0.22, 0.02, 0.03, 0.03, 0.24],
      [ 11.60, 0.28, 0.42, 0.34, 0.30, 0.28],
      [  9.20, 0.38, 0.72, 0.54, 0.46, 0.34],
      [  5.80, 0.46, 0.90, 0.66, 0.54, 0.40],
      [  1.20, 0.48, 1.04, 0.70, 0.56, 0.44],
      [ -3.80, 0.46, 1.06, 0.66, 0.52, 0.42],
      [ -8.25, 0.42, 0.96, 0.54, 0.44, 0.38],
      [ -9.45, 0.40, 0.78, 0.44, 0.36, 0.34]
    ], 28, matStealth, { zF: 8.15, zR: 4.25, yFloor: 0.46, halfW: 0.66 }));

    // Recessed nose EOTS electro-optical prism + flush AOA sensors
    const eots = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), matGlass);
    eots.scale.set(1.1, 0.6, 1.6); eots.position.set(0, 0.04, 10.65); exteriorGroup.add(eots);

    // 2. GLOWING AMBER-ORANGE STEALTH CANOPY + FACETED FRAME BOWS + RAZOR DORSAL SPINE
    exteriorGroup.add(this._makeSculptedCanopy(8.45, 3.85, 0.92, 0.72, 0.78, matGlass, matOrangeRim, 2));
    const archF = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.028, 6, 16, Math.PI), matStealthDk);
    archF.position.set(0, 1.06, 7.25); archF.rotation.x = -0.34; exteriorGroup.add(archF);
    const archM = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.024, 6, 16, Math.PI), matStealthDk);
    archM.position.set(0, 1.16, 5.75); exteriorGroup.add(archM);
    addDetailedCockpit(6.25, 0.88, true, "single");

    // Sharp central dorsal spine ridge
    exteriorGroup.add(this._makeLoftedFuselage([
      [ 4.25, 1.18, 0.30, 0.36, 0.14, 0.98],
      [-0.80, 1.34, 0.36, 0.52, 0.16, 1.00],
      [-6.65, 1.18, 0.28, 0.38, 0.14, 0.98],
      [-9.30, 0.82, 0.10, 0.14, 0.10, 0.92]
    ], 14, matStealthDk));
    addDorsalAirbrake(0, 1.62, -1.8, 1.10, 2.45);

    const fanDoor = new THREE.Group();
    fanDoor.position.set(0, 1.36, 2.55);
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 1.92), matStealthDk);
    doorMesh.position.z = -0.96; fanDoor.add(doorMesh);
    exteriorGroup.add(fanDoor); vtolDoors.push(fanDoor);

    // 3. SYMMETRIC TRAPEZOIDAL STEALTH INTAKES, RIBBED ENGINE HUMPS, WINGS, STRIKE PODS, V-TAILS & TVC NOZZLES
    for (const s of [-1, 1]) {
      // Faceted trapezoidal stealth intake cowling with deep recessed dark throat
      const intake = this._makeLoftedFuselage([
        [ 5.35, 0.34, 0.56, 0.46, 0.42, 0.98],
        [ 2.65, 0.46, 0.66, 0.56, 0.46, 0.92],
        [-2.05, 0.52, 0.64, 0.58, 0.44, 0.86]
      ], 16, matStealthDk);
      intake.position.x = s * 1.42; exteriorGroup.add(intake);

      const inGrp = new THREE.Group();
      inGrp.position.set(s * 1.42, 0.34, 5.78);
      inGrp.rotation.y = s * 0.22;
      const lipTop = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.09, 0.68), matStealth);
      lipTop.position.set(0, 0.44, 0.16); lipTop.rotation.x = 0.08; inGrp.add(lipTop);
      const lipBot = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.09, 0.54), matStealthDk);
      lipBot.position.set(0, -0.44, -0.06); inGrp.add(lipBot);
      const lipOut = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.94, 0.62), matStealth);
      lipOut.position.set(s * 0.56, 0, 0.05); lipOut.rotation.z = s * 0.18; inGrp.add(lipOut);
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.90, 0.74), matStealthDk);
      splitter.position.set(-s * 0.52, 0, 0.02); inGrp.add(splitter);
      const throat = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.80, 0.22), matThroat205);
      throat.position.set(0, 0, -0.26); inGrp.add(throat);
      const fanCone = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.24, 8), matMetal205);
      fanCone.rotation.x = Math.PI * 0.5; fanCone.position.set(0, 0, -0.16); inGrp.add(fanCone);
      exteriorGroup.add(inGrp);

      // Twin dorsal engine humps + glowing copper/orange thermal vent rings ahead of nozzles
      const hump = this._makeLoftedFuselage([
        [ 2.95, 0.98, 0.56, 0.44, 0.24, 0.65],
        [-1.80, 1.08, 0.76, 0.64, 0.30, 0.55],
        [-6.85, 0.98, 0.74, 0.60, 0.32, 0.45],
        [-9.35, 0.68, 0.58, 0.52, 0.42, 0.35]
      ], 18, matStealth);
      hump.position.x = s * 1.18; hump.userData.thermalHot = true; exteriorGroup.add(hump);

      for (const vz of [-7.55, -8.15]) {
        const ventRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.032, 6, 18, Math.PI * 1.1), matCopperGlow);
        ventRing.position.set(s * 1.18, 0.90, vz);
        ventRing.rotation.z = -Math.PI * 0.05;
        exteriorGroup.add(ventRing);
      }

      // Swept stealth wing + aggressive twin-blade wingtip pods
      const w = this._makeExtrudedWing(5.65, 1.38, 6.52, 3.35, 0.19, matStealth);
      w.scale.x = s; w.position.set(s * 1.68, 0.48, 0.85); exteriorGroup.add(w);
      const ail = addWingTrailingSurface(s * 1.68, 0.58, 0.85, s, 5.65, 1.38, 6.52, 3.35, 0.44, 0.92, 0.52, 0.085, matStealthDk);
      ailerons.push({ mesh: ail, side: s });

      const tipPod = this._makeLoftedFuselage([
        [-0.65, 0.48, 0.03, 0.04, 0.04, 0.98],
        [-2.35, 0.48, 0.22, 0.20, 0.16, 0.98],
        [-4.25, 0.48, 0.18, 0.16, 0.14, 0.98],
        [-5.35, 0.48, 0.03, 0.03, 0.03, 0.98]
      ], 12, matStealthDk);
      tipPod.position.x = s * 8.22; exteriorGroup.add(tipPod);
      const tipBladeUp = this._makeExtrudedTailFin(2.05, 0.42, 0.88, 0.98, 0.055, matStealthDk);
      tipBladeUp.position.set(s * 8.22, 0.56, -2.95); tipBladeUp.rotation.z = -s * 0.58; exteriorGroup.add(tipBladeUp);
      const tipBladeDn = this._makeExtrudedTailFin(1.45, 0.32, 0.52, 0.65, 0.045, matStealthDk);
      tipBladeDn.position.set(s * 8.22, 0.40, -3.05); tipBladeDn.rotation.z = s * (Math.PI - 0.62); exteriorGroup.add(tipBladeDn);

      // Underwing stores are mounted dynamically via PlaneHardpoints.rebuildOrdnanceVisuals

      // Strongly canted V-tails + flush Edelklinge sword insignia + flush rudders
      const vFin = this._makeExtrudedTailFin(3.15, 1.15, 4.25, 2.02, 0.16, matStealth);
      vFin.position.set(s * 1.92, 0.92, -6.35); vFin.rotation.z = -s * 0.38; exteriorGroup.add(vFin);
      const decOut = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 2.08), matTailTex);
      decOut.position.set(s * 0.132, 1.92, -0.48);
      decOut.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      vFin.add(decOut);
      const decIn = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 2.08), matTailTex);
      decIn.position.set(-s * 0.132, 1.92, -0.48);
      decIn.rotation.y = s > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      vFin.add(decIn);
      const rud = addFinTrailingRudder(s * 1.92, 0.92, -6.35, 3.15, 1.15, 4.25, 2.02, 0.42, 0.11, matStealthDk, -s * 0.38);
      rudders.push(rud);

      // Swept stealth stabilators
      const hSt = this._makeExtrudedWing(2.45, 0.92, 3.35, 1.45, 0.13, matStealth);
      hSt.scale.x = s; hSt.position.set(s * 1.85, 0.44, -7.25); exteriorGroup.add(hSt);
      const elev = addWingTrailingSurface(s * 1.85, 0.50, -7.25, s, 2.45, 0.92, 3.35, 1.45, 0.12, 0.92, 0.40, 0.08, matStealthDk);
      elevators.push({ mesh: elev, isCanard: false });

      // Serrated stealth TVC nozzles + actuator rods + glowing orange core ring
      const nozPiv = new THREE.Group();
      nozPiv.position.set(s * 1.18, 0.68, -9.45);
      const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.54, 1.45, 18), matMetal205);
      noz.rotation.x = Math.PI * 0.5; noz.userData.thermalHot = true; nozPiv.add(noz);
      for (let pi = 0; pi < 14; pi++) {
        const ang = (pi / 14) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.68), matStealthDk);
        petal.position.set(Math.cos(ang) * 0.49, Math.sin(ang) * 0.49, -0.78);
        petal.rotation.z = ang + Math.PI * 0.5;
        petal.rotation.x = 0.15;
        petal.userData.thermalHot = true;
        nozPiv.add(petal);
      }
      const petalRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 8, 16), matOrangeRim);
      petalRing.position.z = -0.82; nozPiv.add(petalRing);
      const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.56, 5.4, 14), new THREE.MeshBasicMaterial({ color: 0xff5a14, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
      coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.set(0, 0, -3.05); coneOut.userData.isAfterburner = true; nozPiv.add(coneOut);
      const coneIn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.4, 12), new THREE.MeshBasicMaterial({ color: 0xffe082, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
      coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.set(0, 0, -2.15); coneIn.userData.isAfterburner = true; nozPiv.add(coneIn);
      exteriorGroup.add(nozPiv); vtolNozzles.push(nozPiv); afterburners.push(coneOut, coneIn);
    }

    // SYMMETRIC TWIN 35mm STEALTH RAIL-AUTOCANNONS (Flush-integrated into intake shoulders at |x|=1.12, safely inside attachMinX=2.03!)
    const matMuzzleFlash = new THREE.MeshBasicMaterial({ color: 0xff8c24, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (const s of [1, -1]) {
      const gx = s * 1.12, gy = 0.78;
      // Faceted stealth cheek gun fairing / shroud
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 2.35), matStealthDk);
      pod.position.set(gx, gy, 5.15);
      exteriorGroup.add(pod);
      const noseCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 6), matStealthDk);
      noseCap.rotation.x = Math.PI * 0.5;
      noseCap.position.set(gx, gy, 6.55);
      exteriorGroup.add(noseCap);
      // Cooling louver vents along fairing
      for (let vi = 0; vi < 4; vi++) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.16), matOrangeRim);
        vent.position.set(gx, gy + 0.08, 4.45 + vi * 0.42);
        exteriorGroup.add(vent);
      }
      // Recoiling 35mm electromagnetic rail-barrel sub-group
      const brlGrp = new THREE.Group();
      brlGrp.position.set(gx, gy, 6.40);
      brlGrp.userData._baseZ = 6.40;
      brlGrp.userData._recoil = 0;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 1.38, 10), matDark);
      barrel.rotation.x = Math.PI * 0.5;
      barrel.position.set(0, 0, 0.42);
      brlGrp.add(barrel);
      // Twin glowing burnt-orange electromagnetic accelerator rails flanking the barrel
      for (const ro of [-0.068, 0.068]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.038, 1.24), matOrangeRim);
        rail.position.set(ro, 0, 0.38);
        brlGrp.add(rail);
      }
      // Perforated titanium muzzle brake
      const brake = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.26, 8), matStealthDk);
      brake.rotation.x = Math.PI * 0.5;
      brake.position.set(0, 0, 1.12);
      brlGrp.add(brake);
      exteriorGroup.add(brlGrp);
      cannonRecoilMeshes.push(brlGrp);

      // Additive 3D muzzle flash cone at exact muzzle tip (z = 7.48)
      const flash = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.15, 8), matMuzzleFlash);
      flash.rotation.x = Math.PI * 0.5;
      flash.position.set(gx, gy, 8.05);
      flash.visible = false;
      flash.userData._flashT = 0;
      exteriorGroup.add(flash);
      cannonMuzzleFlashes.push(flash);
    }

    addOleoGear( 0.0, -0.22,  7.45, 1.72, 0.36, true, "nose", false);
    addOleoGear( 2.4, -0.20, -1.55, 1.74, 0.44, true, "left", false);
    addOleoGear(-2.4, -0.20, -1.55, 1.74, 0.44, true, "right", false);
    addNavLights(8.25, 0.50, -3.15, -9.65, 4.95, 13.75, 0.22);
    addInternalXrayModules({
      engType: "vtol", twinEng: true, engX: 1.18, engR: 0.52, engLen: 14.2,
      engY: 0.66, engZ: -2.05, fuelW: 1.75, fuelH: 0.48, fuelL: 5.4, fuelY: 0.46, fuelZ: -0.2,
      wingFuelSpan: 4.2, wing: { x0: 1.95, y: 0.54, z: 0.85, rootChord: 5.65, tipChord: 1.38, span: 6.25, sweep: 3.35 },
      tailFin: { twin: true, x: 1.92, y: 0.92, z: -6.35, h: 4.25, sweep: 2.02, cant: 0.38 },
      sensorType: "aesa", radarZ: 10.65, radarY: 0.30,
      cannon: { x: 1.12, y: 0.78, z: 4.55, len: 2.15, symmetric: true, rail: true },
      noseZ: 11.2, tailZ: -8.9, bulkW: 1.85, bulkH: 0.62, bulkY: 0.48
    });
  });
})();
