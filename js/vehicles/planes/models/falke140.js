// ============================================================================
// js/vehicles/planes/models/falke140.js — Falke-140 Stealth VTOL Fighter
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("falke140", function build_falke140(ctx) {
    const {
      sp, root, exteriorGroup, internalGroup, matBody, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matHud, matMfd, matMfdGrn, matTire, matRedL, matGrnL, matWhtL, matGlowWin, matMisWht, matMisGrey, matRoundel, matBeam, props, afterburners, vtolNozzles, vtolDoors, ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals, xrayRotors, xrayLiftFans, xrayHotCores, xrayWingL, xrayWingR, xrayTail, moduleXrayMats, pilotBodyMeshes, cockpitTier, gearGroup, navLightsGroup, addOleoGear, addNavLights, addDetailedCockpit, gunMuzzles, cannonRecoilMeshes, cannonMuzzleFlashes, addInternalXrayModules, addPropeller, addJetNozzle, addWingTrailingSurface, addFinTrailingRudder, addUnderwingMissile, addDorsalAirbrake
    } = ctx;

    const makeFalkeTex = (baseHex, isPrimary = true) => {
      const cv = document.createElement("canvas");
      cv.width = 1024; cv.height = 1024;
      const ctx = cv.getContext("2d");
      const c = new THREE.Color(baseHex);
      ctx.fillStyle = `rgb(${Math.round(c.r*255)},${Math.round(c.g*255)},${Math.round(c.b*255)})`;
      ctx.fillRect(0, 0, 1024, 1024);

      // Subtle stealth-slate tonal panels
      for (let y = 0; y < 1024; y += 64) {
        for (let x = 0; x < 1024; x += 64) {
          const h = ((x * 31 + y * 59) % 19) - 9;
          ctx.fillStyle = h > 0 ? `rgba(226,232,240,${h * 0.0045})` : `rgba(0,0,0,${-h * 0.007})`;
          ctx.fillRect(x + 2, y + 2, 60, 60);
        }
      }

      // Sawtooth stealth panel seams
      ctx.strokeStyle = "rgba(8, 13, 20, 0.58)";
      ctx.lineWidth = 2.0;
      for (let y = 128; y < 1024; y += 128) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= 1024; x += 64) {
          ctx.lineTo(x + 32, y + (x % 128 === 0 ? -14 : 14));
          ctx.lineTo(x + 64, y);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(8, 13, 20, 0.36)";
      ctx.lineWidth = 1.4;
      for (let x = 128; x < 1024; x += 128) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
      }

      if (isPrimary) {
        const hatches = [[160, 170, 92, 58], [520, 300, 104, 66], [740, 670, 88, 60], [230, 710, 98, 56]];
        for (const [hx, hy, hw, hh] of hatches) {
          ctx.fillStyle = "rgba(0,0,0,0.12)";
          ctx.fillRect(hx, hy, hw, hh);
          ctx.strokeStyle = "rgba(8,13,20,0.68)";
          ctx.strokeRect(hx, hy, hw, hh);
        }
        // Low-vis cyan tech stencils
        ctx.fillStyle = "rgba(0, 240, 255, 0.45)";
        ctx.fillRect(300, 430, 52, 8);
        ctx.fillRect(710, 200, 38, 8);
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      tex.anisotropy = 4;
      return tex;
    };

    const falkeSkin   = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeFalkeTex(sp.bodyColor || 0x334155, true), roughness: 0.44, metalness: 0.42 });
    const falkeSub    = new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeFalkeTex(new THREE.Color(sp.bodyColor || 0x334155).multiplyScalar(0.76).getHex(), false), roughness: 0.50, metalness: 0.48 });
    const falkeThroat = new THREE.MeshStandardMaterial({ color: 0x05080d, roughness: 0.95, metalness: 0.10 });
    const falkeMetal  = new THREE.MeshStandardMaterial({ color: 0x38424e, roughness: 0.30, metalness: 0.85 });
    const matCyan     = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

    // 1. CONICAL-CHINED STEALTH FUSELAGE (Narrow waist so DSI cheek intakes stand out!)
    exteriorGroup.add(this._makeLoftedFuselage([
      [ 11.45, 0.34, 0.02, 0.03, 0.03, 0.28],
      [  9.10, 0.40, 0.52, 0.36, 0.32, 0.36],
      [  6.20, 0.46, 0.86, 0.56, 0.46, 0.44],
      [  2.40, 0.46, 1.06, 0.66, 0.52, 0.50],
      [ -2.20, 0.44, 1.12, 0.64, 0.50, 0.48],
      [ -6.75, 0.40, 0.96, 0.50, 0.42, 0.42]
    ], 26, falkeSkin, { zF: 6.05, zR: 2.65, yFloor: 0.46, halfW: 0.62 }));

    const noseTip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.036, 0.92, 6), matChrome);
    noseTip.rotation.x = Math.PI * 0.5; noseTip.position.set(0, 0.34, 11.90); exteriorGroup.add(noseTip);
    const eots = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), matGlass);
    eots.scale.set(1.0, 0.6, 1.5); eots.position.set(0, 0.14, 8.85); exteriorGroup.add(eots);

    // 2. GOLD-TINTED STEALTH CANOPY + FACETED FRAME BOWS + DORSAL LIFT-FAN BAY
    exteriorGroup.add(this._makeSculptedCanopy(6.35, 2.35, 0.98, 0.64, 0.66, matGlass, falkeSub, 2));
    const archF = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.024, 6, 16, Math.PI), falkeSub);
    archF.position.set(0, 1.08, 5.25); archF.rotation.x = -0.32; exteriorGroup.add(archF);
    const archM = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.022, 6, 16, Math.PI), falkeSub);
    archM.position.set(0, 1.16, 3.85); exteriorGroup.add(archM);
    addDetailedCockpit(4.25, 0.88, true, "single");

    // Recessed dorsal VTOL lift-fan shroud + stator rim + hinged door
    const fanBay = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.24, 18), falkeThroat);
    fanBay.position.set(0, 1.04, 1.05); exteriorGroup.add(fanBay);
    const fanRim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.045, 6, 18), falkeMetal);
    fanRim.rotation.x = Math.PI * 0.5; fanRim.position.set(0, 1.14, 1.05); exteriorGroup.add(fanRim);
    const fanDoor = new THREE.Group();
    fanDoor.position.set(0, 1.16, 2.05);
    const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.09, 2.02), falkeSub);
    doorMesh.position.z = -1.01; fanDoor.add(doorMesh);
    exteriorGroup.add(fanDoor); vtolDoors.push(fanDoor);
    addDorsalAirbrake(0, 1.16, -2.6, 1.18, 2.35);

    // 3. SYMMETRIC DSI INTAKES, CANARDS, SWEPT WINGS, V-TAILS & SERRATED CYAN TVC NOZZLES
    for (const s of [-1, 1]) {
      const gStrip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 9.8), matCyan);
      gStrip.position.set(s * 1.38, 0.62, -0.65); exteriorGroup.add(gStrip);

      // Diverterless Supersonic Inlet (DSI) trunk + angled stealth lip + dark throat
      const dsi = this._makeLoftedFuselage([
        [ 4.20, 0.36, 0.44, 0.44, 0.38, 0.85],
        [ 1.40, 0.38, 0.52, 0.48, 0.42, 0.78],
        [-2.60, 0.38, 0.48, 0.46, 0.40, 0.68],
        [-6.65, 0.36, 0.44, 0.42, 0.38, 0.50]
      ], 16, falkeSub);
      dsi.position.x = s * 1.34; dsi.userData.thermalHot = true; exteriorGroup.add(dsi);

      const inGrp = new THREE.Group();
      inGrp.position.set(s * 1.34, 0.36, 4.24);
      inGrp.rotation.y = s * 0.18;
      const lipTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.56), falkeSkin);
      lipTop.position.set(0, 0.40, 0.14); lipTop.rotation.x = 0.08; inGrp.add(lipTop);
      const lipBot = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.44), falkeSub);
      lipBot.position.set(0, -0.40, -0.06); inGrp.add(lipBot);
      const lipOut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.52), falkeSkin);
      lipOut.position.set(s * 0.44, 0, 0.04); lipOut.rotation.z = s * 0.16; inGrp.add(lipOut);
      const dsiBump = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), falkeSub);
      dsiBump.scale.set(0.55, 1.1, 1.4); dsiBump.position.set(-s * 0.36, 0, 0.06); inGrp.add(dsiBump);
      const throat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.18), falkeThroat);
      throat.position.set(0, 0, -0.22); inGrp.add(throat);
      exteriorGroup.add(inGrp);

      // Swept stealth canards + main delta-swept wings + wingtip ECM blades
      const canard = this._makeExtrudedWing(1.38, 0.44, 2.15, 0.62, 0.11, falkeSub);
      canard.scale.x = s; canard.position.set(s * 1.08, 0.54, 4.95); exteriorGroup.add(canard);
      elevators.push({ mesh: canard, isCanard: true });

      const w = this._makeExtrudedWing(5.25, 1.35, 5.55, 3.25, 0.18, falkeSkin);
      w.scale.x = s; w.position.set(s * 1.38, 0.46, 0.35); exteriorGroup.add(w);
      const tipPod = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 1.95, 8), falkeSub);
      tipPod.rotation.x = Math.PI * 0.5; tipPod.position.set(s * 6.95, 0.46, -2.92); exteriorGroup.add(tipPod);
      const elv = addWingTrailingSurface(s * 1.38, 0.55, 0.35, s, 5.25, 1.35, 5.55, 3.25, 0.45, 0.94, 0.46, 0.085, falkeSub);
      ailerons.push({ mesh: elv, side: s });

      // Strongly canted twin V-tails + flush rudders
      const vFin = this._makeExtrudedTailFin(2.68, 1.04, 3.25, 1.58, 0.15, falkeSkin);
      vFin.position.set(s * 1.32, 0.84, -5.45); vFin.rotation.z = -s * 0.40; exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(s * 1.32, 0.84, -5.45, 2.68, 1.04, 3.25, 1.58, 0.38, 0.11, falkeSub, -s * 0.40);
      rudders.push(rud);

      // Underwing stores are mounted dynamically via PlaneHardpoints.rebuildOrdnanceVisuals

      // Serrated stealth TVC nozzles with glowing cyan inner core ring
      const nozPiv = new THREE.Group();
      nozPiv.position.set(s * 0.84, 0.36, -6.75);
      const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.46, 1.25, 16), falkeMetal);
      noz.rotation.x = Math.PI * 0.5; noz.userData.thermalHot = true; nozPiv.add(noz);
      for (let pi = 0; pi < 12; pi++) {
        const ang = (pi / 12) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.036, 0.56), falkeSub);
        petal.position.set(Math.cos(ang) * 0.42, Math.sin(ang) * 0.42, -0.68);
        petal.rotation.z = ang + Math.PI * 0.5;
        petal.rotation.x = 0.14;
        petal.userData.thermalHot = true;
        nozPiv.add(petal);
      }
      const cyanRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.042, 6, 16), matCyan);
      cyanRing.position.z = -0.74; nozPiv.add(cyanRing);
      const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.46, 4.1, 12), new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
      coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.set(0, 0, -2.35); coneOut.userData.isAfterburner = true; nozPiv.add(coneOut);
      const coneIn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.6, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
      coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.set(0, 0, -1.65); coneIn.userData.isAfterburner = true; nozPiv.add(coneIn);
      exteriorGroup.add(nozPiv); vtolNozzles.push(nozPiv); afterburners.push(coneOut, coneIn);
    }

    addOleoGear( 0.0, -0.24,  5.8, 1.68, 0.34, false, "nose", false);
    addOleoGear( 2.1, -0.22, -1.2, 1.70, 0.42, false, "left", false);
    addOleoGear(-2.1, -0.22, -1.2, 1.70, 0.42, false, "right", false);
    addNavLights(6.95, 0.52, -2.85, -7.55, 3.35, 11.45, 0.1);
    addInternalXrayModules({
      engType: "vtol", twinEng: true, engX: 0.84, engR: 0.44, engLen: 11.4,
      engY: 0.36, engZ: -1.15, fuelW: 1.48, fuelH: 0.44, fuelL: 4.4, fuelY: 0.44, fuelZ: -0.8,
      wingFuelSpan: 3.5, wing: { x0: 1.38, y: 0.52, z: 0.35, rootChord: 5.25, tipChord: 1.35, span: 5.55, sweep: 3.25 },
      tailFin: { twin: true, x: 1.32, y: 0.84, z: -5.45, h: 3.25, sweep: 1.58, cant: 0.40 },
      sensorType: "aesa", radarZ: 8.85, radarY: 0.40,
      cannon: { x: -0.82, y: 0.24, z: 3.35, len: 1.75, twin: false },
      noseZ: 9.2, tailZ: -6.4, bulkW: 1.08, bulkH: 0.54, bulkY: 0.45
    });

  // 8. DEV-EXCLUSIVE: MEHRZWECKBOMBER F-205 E "EDELKLINGE" — STEALTH DOMINANCE UPGRADE
  });
})();
