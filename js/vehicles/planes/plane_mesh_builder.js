// ============================================================================
// js/vehicles/planes/plane_mesh_builder.js — Built-In Aircraft Mesh Builder (An-2, Pelikan, Sokol-700, Su-25, F-15E, Su-34, Falke-140, F-205E)
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.PlaneManager.prototype, {
  _buildAircraftMesh(planeId) {
    const sp = (KK.PLANES && KK.PLANES[planeId]) || KK.PLANES.an2;
    if (KK.PLANE_BUILDERS && typeof KK.PLANE_BUILDERS[planeId] === "function") {
      return KK.PLANE_BUILDERS[planeId](this, sp);
    }
    const root = new THREE.Group();
    const exteriorGroup = new THREE.Group();
    const internalGroup = new THREE.Group();
    internalGroup.visible = false; // Lit up in full detail when X-Ray [X] is toggled!
    root.add(exteriorGroup);
    root.add(internalGroup);

    const matBody    = new THREE.MeshStandardMaterial({ color: sp.bodyColor, roughness: sp.military ? 0.42 : 0.26, metalness: sp.military ? 0.38 : 0.28 });
    const matBodyAlt = new THREE.MeshStandardMaterial({ color: new THREE.Color(sp.bodyColor).multiplyScalar(0.82), roughness: 0.46, metalness: 0.36 });
    const matAcc     = new THREE.MeshStandardMaterial({ color: sp.accentColor, roughness: 0.36, metalness: 0.42 });
    const matDark    = new THREE.MeshStandardMaterial({ color: 0x1a2028, roughness: 0.54, metalness: 0.65 });
    const matChrome  = new THREE.MeshStandardMaterial({ color: 0xdbe5f0, roughness: 0.16, metalness: 0.92 });
    const matTi      = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.34, metalness: 0.82 });
    const matGlass   = new THREE.MeshStandardMaterial({
      color: planeId === "f205e" ? 0xe85a14 : (planeId === "falke140" ? 0xf59e0b : 0x38bdf8),
      emissive: planeId === "f205e" ? 0x9a2c04 : (planeId === "falke140" ? 0x451a03 : 0x07263d),
      emissiveIntensity: planeId === "f205e" ? 0.72 : 0.38,
      roughness: 0.06, metalness: planeId === "f205e" ? 0.76 : 0.82,
      transparent: true, opacity: planeId === "f205e" ? 0.64 : 0.56, side: THREE.DoubleSide
    });
    const matHud     = new THREE.MeshBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.68, side: THREE.DoubleSide });
    const matMfd     = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const matMfdGrn  = new THREE.MeshBasicMaterial({ color: 0x2de08b });
    const matTire    = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.94 });
    const matRedL    = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    const matGrnL    = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
    const matWhtL    = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const matGlowWin = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
    const matMisWht  = new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.35, metalness: 0.30 });
    const matMisGrey = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.45 });
    const matRoundel = new THREE.MeshBasicMaterial({ color: (planeId === "su25" || planeId === "su34") ? 0xdc2626 : (planeId === "falke140" ? 0x00e5ff : 0xfacc15) });
    const matBeam    = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

    const props = [];
    const afterburners = [];
    const vtolNozzles = [];
    const vtolDoors = [];
    const ailerons = [];
    const elevators = [];
    const rudders = [];
    const airbrakes = [];   // { mesh, axis, openAngle }
    const gearLegs = [];    // { lowerGrp, role: 'nose'|'left'|'right', baseY, travel }
    const fuelVisuals = []; // { mesh, baseY, fullH } bottom-anchored fuel fill meshes
    const xrayRotors = [];  // spinning compressor / radial driveshaft meshes inside X-Ray
    const xrayLiftFans = [];// spinning VTOL dorsal lift-fan rotors inside X-Ray
    const xrayHotCores = [];// { mesh, modKey } throttle-glowing combustion/exhaust cores inside X-Ray
    const xrayWingL = [];   // internal left-wing spars/fuel cells (hidden if left wing detaches!)
    const xrayWingR = [];   // internal right-wing spars/fuel cells (hidden if right wing detaches!)
    const xrayTail = [];    // internal tail fin spars (hidden if tail detaches!)
    const moduleXrayMats = {}; // modKey -> [Material, ...] for live HP coloring in [X] X-Ray view!
    const pilotBodyMeshes = [];
    const cockpitTier = this._getPlaneCockpitTier(planeId);
    let cockpitRig = null;
    let cockpitEye = { x: 0, y: 1.52, z: 3.6 };
    const gearGroup = new THREE.Group();
    const navLightsGroup = new THREE.Group();
    navLightsGroup.visible = false;
    exteriorGroup.add(gearGroup);
    root.add(navLightsGroup);

    // Helper: Articulated Spring-Damper Oleo Gear Leg (Lower piston + tire physically compresses on landing!)
    const addOleoGear = (x, yTop, z, h, wheelR = 0.38, dualWheel = false, role = "nose") => {
      const gLeg = new THREE.Group();
      gLeg.position.set(x, yTop, z);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, h * 0.56, 8), matDark);
      upper.position.y = -h * 0.28; gLeg.add(upper);
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, h * 0.65, 6), matTi);
      brace.position.set(0, -h * 0.32, -0.28); brace.rotation.x = 0.42; gLeg.add(brace);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, h * 0.54, 0.64), matBodyAlt);
      door.position.set(x >= 0 ? 0.18 : -0.18, -h * 0.26, 0); gLeg.add(door);

      // Animated spring-damper lower oleo piston + scissor torque link + dual/single tires!
      const lowerGrp = new THREE.Group();
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, h * 0.52, 8), matChrome);
      piston.position.y = -h * 0.72; lowerGrp.add(piston);
      const torque = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.22), matTi);
      torque.position.set(0, -h * 0.68, -0.14); lowerGrp.add(torque);
      const offs = dualWheel ? [-0.24, 0.24] : [0];
      for (const ox of offs) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.26, 14), matTire);
        wh.rotation.z = Math.PI * 0.5; wh.position.set(ox, -h, 0); lowerGrp.add(wh);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.50, wheelR * 0.50, 0.29, 10), matChrome);
        hub.rotation.z = Math.PI * 0.5; hub.position.set(ox, -h, 0); lowerGrp.add(hub);
      }
      gLeg.add(lowerGrp);
      gearGroup.add(gLeg);
      gearLegs.push({ lowerGrp, role, travel: Math.min(0.45, h * 0.28) });
    };

    // Helper: Aviation-Standard Nav Lights + Anti-Collision Beacon + Volumetric Landing Beam Cones!
    const addNavLights = (wingHalf, wingY, wingZ, tailZ, tailY, noseZ, noseY = -0.35) => {
      const lRed = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), matRedL);
      lRed.position.set(wingHalf, wingY, wingZ); navLightsGroup.add(lRed);
      const lGrn = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), matGrnL);
      lGrn.position.set(-wingHalf, wingY, wingZ); navLightsGroup.add(lGrn);
      const lTail = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), matWhtL);
      lTail.position.set(0, tailY, tailZ); navLightsGroup.add(lTail);
      const lBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), matRedL);
      lBeacon.position.set(0, tailY * 0.45, 0); navLightsGroup.add(lBeacon);
      const lNose = new THREE.Mesh(new THREE.SphereGeometry(0.30, 8, 8), matWhtL);
      lNose.position.set(0, noseY, noseZ); navLightsGroup.add(lNose);
      navLightsGroup.userData.beacon = lBeacon;
      navLightsGroup.userData.wingLightL = lRed;
      navLightsGroup.userData.wingLightR = lGrn;
    };

    // Helper: v21.2 3-TIER AIRCRAFT COCKPIT INTERIOR ("primitive" | "standard" | "modern")
    //   • Primitive (An-2, Pelikan): Vintage olive-steel dash, analog round steam gauges, brass throttle, steel stick, damage blueprint!
    //   • Standard  (Sokol-700, Su-25, F-15E): Slate-grey aviation panel, classic LCD MFDs, collimated HUD (mil), damage diagram!
    //   • Modern    (Su-34, Falke-140, F-205E): Dark-carbon glass cockpit, neon switchbanks, AESA radar, framed holographic HUD, wireframe damage MFD!
    const addDetailedCockpit = (zSeat, ySeat, isMilitary = true, layout = "single") => {
      const tier = cockpitTier;
      const isPrimitive = (tier === "primitive");
      const isModern = (tier === "modern");
      const isStealth = (planeId === "f205e" || planeId === "falke140");
      const accentHex = isPrimitive ? 0xf59e0b : (planeId === "f205e" ? 0xff7b24 : (planeId === "falke140" ? 0x00f0ff : 0x22ff88));
      const matMfdC = new THREE.MeshBasicMaterial({ color: isPrimitive ? 0xf59e0b : (planeId === "f205e" ? 0xff7b24 : 0x00f0ff) });
      const matMfdG = new THREE.MeshBasicMaterial({ color: isPrimitive ? 0xd97706 : 0x22ff88 });
      const matSeat = new THREE.MeshLambertMaterial({ color: isPrimitive ? 0x3b352c : (isModern ? 0x131820 : 0x1e2530) });
      const matPanel = new THREE.MeshLambertMaterial({ color: isPrimitive ? 0x455046 : (isModern ? 0x181f29 : 0x2a3340) });
      const matCush = new THREE.MeshLambertMaterial({ color: isPrimitive ? 0x5c3e26 : 0x2b3440 });
      const matBrass = new THREE.MeshStandardMaterial({ color: 0xc99a3a, roughness: 0.35, metalness: 0.78 });
      const matYel  = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const matRedB = new THREE.MeshBasicMaterial({ color: 0xff2b44 });
      const matAmbB = new THREE.MeshBasicMaterial({ color: 0xffb703 });
      const matPilot = new THREE.MeshLambertMaterial({ color: isMilitary ? 0x263529 : (isPrimitive ? 0x4a3b2c : 0x2a4562) });
      const positions = layout === "side"
        ? [{ x: 0.44, z: zSeat }, { x: -0.44, z: zSeat }]
        : (layout === "tandem" ? [{ x: 0, z: zSeat }, { x: 0, z: zSeat - 1.52 }] : [{ x: 0, z: zSeat }]);

      // Exact unobstructed pilot eye inside the canopy bubble!
      cockpitEye = { x: positions[0].x, y: ySeat + 0.58, z: positions[0].z + 0.06 };

      const tubW = layout === "side" ? 1.68 : 1.04;
      const tubL = layout === "tandem" ? 3.25 : 1.85;
      const tubZ = layout === "tandem" ? zSeat - 0.50 : zSeat + 0.30;
      const tubFloor = new THREE.Mesh(new THREE.BoxGeometry(tubW, 0.08, tubL), matSeat);
      tubFloor.position.set(0, ySeat - 0.34, tubZ); root.add(tubFloor);
      // Dark cockpit inner sidewalls & rear bulkhead so exterior metal NEVER peeks through!
      for (const sx of [-1, 1]) {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, tubL), matSeat);
        sideWall.position.set(sx * (tubW * 0.50), ySeat - 0.02, tubZ); root.add(sideWall);
        const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.32, tubL * 0.88), matPanel);
        consoleBox.position.set(sx * (tubW * 0.43), ySeat - 0.14, tubZ + 0.04); root.add(consoleBox);
        // Side-console switchbanks tailored to cockpit tier!
        if (!isPrimitive) {
          const bankStrip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, tubL * 0.78), isModern ? (sx > 0 ? matMfdG : matMfdC) : matMfdG);
          bankStrip.position.set(sx * (tubW * 0.35), ySeat + 0.026, tubZ + 0.04); root.add(bankStrip);
        }
        for (let swi = 0; swi < 4; swi++) {
          const swZ = tubZ - tubL * 0.28 + swi * (tubL * 0.19);
          const swPlate = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.016, 0.23), matSeat);
          swPlate.position.set(sx * (tubW * 0.43), ySeat + 0.028, swZ); root.add(swPlate);
          if (!isPrimitive) {
            const swLed = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.026), swi === 1 ? matAmbB : (swi === 3 ? matMfdC : matMfdG));
            swLed.position.set(sx * (tubW * 0.43), ySeat + 0.036, swZ + 0.065); root.add(swLed);
          }
          for (let ti = -1; ti <= 1; ti++) {
            const tog = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.030, 5), isPrimitive ? matBrass : matChrome);
            tog.position.set(sx * (tubW * 0.43) + ti * 0.036, ySeat + 0.045, swZ - 0.015);
            tog.rotation.x = (swi + ti) % 2 === 0 ? 0.3 : -0.3;
            root.add(tog);
            if (isModern) {
              const btn = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.014, 0.022), (swi + ti) % 2 === 0 ? matMfdG : matMfdC);
              btn.position.set(sx * (tubW * 0.43) + ti * 0.036, ySeat + 0.037, swZ - 0.07);
              root.add(btn);
            }
          }
          const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.022, 7), isPrimitive ? matBrass : matTi);
          knob.position.set(sx * (tubW * 0.47), ySeat + 0.042, swZ + 0.02);
          root.add(knob);
        }
        // Canopy sill rail
        const sill = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, tubL * 0.96), isPrimitive ? matPanel : matDark);
        sill.position.set(sx * (tubW * 0.48), ySeat + 0.29, tubZ + 0.02); root.add(sill);
      }
      const rearBulk = new THREE.Mesh(new THREE.BoxGeometry(tubW, 0.72, 0.08), matSeat);
      rearBulk.position.set(0, ySeat + 0.02, tubZ - tubL * 0.49); root.add(rearBulk);

      // Build 3 crisp CanvasTextures for primary pilot's panels + Framed Holographic HUD Combiner (Standard Mil / Modern)!
      const makeMfdCanvas = (w, h) => {
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const ctx = cv.getContext("2d");
        const tex = new THREE.CanvasTexture(cv);
        tex.minFilter = THREE.LinearFilter;
        return { cv, ctx, tex };
      };
      const radMfd = makeMfdCanvas(192, 192); // Primitive: Analog Dials | Standard: Nav/Tac Radar | Modern: AESA Tactical Radar
      const attMfd = makeMfdCanvas(192, 176); // Primitive: Mechanical Gyro | Standard/Modern: PFD + 3D Horizon Bar
      const sysMfd = makeMfdCanvas(208, 192); // ALL Tiers: Live Top-Down Aircraft Module Damage Diagram + Engine/Fuel/Stores!

      // Crisp holographic HUD glass texture (Military Standard + All Modern aircraft)
      const hasHud = isModern || (tier === "standard" && isMilitary);
      const hudC = hasHud ? makeMfdCanvas(224, 176) : null;
      if (hudC) {
        const hCtx = hudC.ctx;
        const hudCol = planeId === "f205e" ? "#ff9238" : (planeId === "falke140" ? "#00f0ff" : "#39ff88");
        hCtx.clearRect(0, 0, 224, 176);
        hCtx.strokeStyle = hudCol; hCtx.fillStyle = hudCol; hCtx.lineWidth = 2.2;
        hCtx.beginPath();
        hCtx.moveTo(26, 88); hCtx.lineTo(86, 88); hCtx.moveTo(138, 88); hCtx.lineTo(198, 88);
        hCtx.moveTo(64, 56); hCtx.lineTo(94, 56); hCtx.moveTo(130, 56); hCtx.lineTo(160, 56);
        hCtx.moveTo(64, 120); hCtx.lineTo(94, 120); hCtx.moveTo(130, 120); hCtx.lineTo(160, 120);
        hCtx.stroke();
        hCtx.beginPath(); hCtx.arc(112, 88, 13, 0, Math.PI * 2); hCtx.stroke();
        hCtx.beginPath(); hCtx.moveTo(112, 66); hCtx.lineTo(112, 75); hCtx.moveTo(112, 101); hCtx.lineTo(112, 110); hCtx.stroke();
        hCtx.beginPath(); hCtx.moveTo(46, 26); hCtx.lineTo(178, 26); hCtx.stroke();
        for (let hx = 56; hx <= 168; hx += 28) { hCtx.beginPath(); hCtx.moveTo(hx, 20); hCtx.lineTo(hx, 26); hCtx.stroke(); }
        hCtx.font = "bold 12px monospace";
        hCtx.fillText("IAS", 10, 44); hCtx.fillText("ALT", 184, 44);
        hCtx.fillText(isMilitary ? "ARM" : "NAV", 98, 16);
        hudC.tex.needsUpdate = true;
      }

      let stickPivot = null, throttlePivot = null, rudderL = null, rudderR = null, horizonBarPivot = null;
      let throttleBaseZ = 0, abDetentMat = null;
      let warnMasterMat = null, warnStallMat = null, warnFuelMat = null, warnGearMat = null, warnRwrMat = null;

      for (let i = 0; i < positions.length; i++) {
        const ps = positions[i];
        const isPrimary = (i === 0);
        const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.11, 0.48), matCush);
        seatBase.position.set(ps.x, ySeat - 0.24, ps.z); root.add(seatBase);
        const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.70, 0.11), matCush);
        seatBack.position.set(ps.x, ySeat + 0.12, ps.z - 0.22); seatBack.rotation.x = -0.14; root.add(seatBack);
        const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.16), matSeat);
        headBox.position.set(ps.x, ySeat + 0.56, ps.z - 0.24); root.add(headBox);
        if (isMilitary) {
          for (const rx of [-0.18, 0.18]) {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.90, 0.045), matTi);
            rail.position.set(ps.x + rx, ySeat + 0.22, ps.z - 0.29); rail.rotation.x = -0.14; root.add(rail);
          }
          const pullLoop = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 6, 10), matYel);
          pullLoop.position.set(ps.x, ySeat - 0.16, ps.z + 0.24); root.add(pullLoop);
        }

        // Exterior Pilot Avatar (hidden in 1st-person cockpit view & when plane is unoccupied!)
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), matPilot);
        torso.position.set(ps.x, ySeat + 0.08, ps.z + 0.02); root.add(torso);
        const helm = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), planeId === "f205e" ? matDark : (isMilitary ? matMisWht : (isPrimitive ? matCush : matDark)));
        helm.position.set(ps.x, ySeat + 0.46, ps.z + 0.03); root.add(helm);
        const visor = new THREE.Mesh(new THREE.SphereGeometry(0.175, 10, 8, -Math.PI * 0.35, Math.PI * 0.70, Math.PI * 0.28, Math.PI * 0.36), planeId === "f205e" ? matMfdC : matDark);
        visor.position.set(ps.x, ySeat + 0.47, ps.z + 0.05); root.add(visor);
        pilotBodyMeshes.push(torso, helm, visor);

        // 1. ANIMATED CONTROL STICK (Primitive steel yoke/stick | Standard center HOTAS | Modern sidestick/HOTAS!)
        const stkX = isStealth ? (ps.x - 0.34) : ps.x;
        const stkY = isStealth ? (ySeat + 0.02) : (ySeat - 0.22);
        const stkZ = ps.z + 0.42;
        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.07, 8), isPrimitive ? matCush : matDark);
        boot.position.set(stkX, stkY + 0.02, stkZ); root.add(boot);
        const sPiv = new THREE.Group();
        sPiv.position.set(stkX, stkY + 0.03, stkZ);
        const sLen = isStealth ? 0.24 : 0.40;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, sLen, 6), isPrimitive ? matTi : matChrome);
        shaft.position.set(0, sLen * 0.5, 0); sPiv.add(shaft);
        if (isPrimitive) {
          // Classic twin-horn bush prop control yoke / ribbed rubber grip!
          const yokeBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.032), matDark);
          yokeBar.position.set(0, sLen + 0.01, 0); sPiv.add(yokeBar);
          for (const hs of [-0.11, 0.11]) {
            const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.12, 7), matCush);
            horn.position.set(hs, sLen + 0.05, -0.01); sPiv.add(horn);
          }
        } else {
          const grip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.13, 0.062), matDark);
          grip.position.set(0, sLen + 0.04, -0.01); grip.rotation.x = 0.16; sPiv.add(grip);
          const pickle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 6), matRedB);
          pickle.rotation.x = Math.PI * 0.5; pickle.position.set(0.012, sLen + 0.09, -0.04); sPiv.add(pickle);
          const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.018, 6), matTi);
          hat.position.set(-0.01, sLen + 0.11, -0.01); sPiv.add(hat);
        }
        root.add(sPiv);
        if (isPrimary) stickPivot = sPiv;

        // 2. ANIMATED LEFT-CONSOLE ENGINE THROTTLE LEVER (Brass knob on primitive | Sliding AB detent on jets!)
        const thrX = ps.x + 0.36;
        const thrY = ySeat + 0.03;
        const thrZ = ps.z + 0.38;
        const thrBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.36), isPrimitive ? matPanel : matDark);
        thrBase.position.set(thrX, thrY, thrZ); root.add(thrBase);
        const thrSlot = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.012, 0.30), matSeat);
        thrSlot.position.set(thrX, thrY + 0.038, thrZ); root.add(thrSlot);
        const abDetMat = isPrimary ? new THREE.MeshBasicMaterial({ color: isPrimitive ? 0x553311 : 0x551111 }) : matRedB;
        if (!isPrimitive) {
          const abStrip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.075), abDetMat);
          abStrip.position.set(thrX - 0.046, thrY + 0.039, thrZ + 0.11); root.add(abStrip);
          const detentGate = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.014), matChrome);
          detentGate.position.set(thrX - 0.02, thrY + 0.044, thrZ + 0.072); root.add(detentGate);
          const milStrip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.010, 0.17), matMfdG);
          milStrip.position.set(thrX - 0.046, thrY + 0.038, thrZ - 0.025); root.add(milStrip);
        }
        const tPiv = new THREE.Group();
        tPiv.position.set(thrX, thrY + 0.03, thrZ);
        const tArm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.024), isPrimitive ? matBrass : matChrome);
        tArm.position.set(0, 0.075, 0); tPiv.add(tArm);
        if (isPrimitive) {
          // Vintage round black throttle ball + red mixture knob beside it!
          const tBall = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), matDark);
          tBall.position.set(0, 0.16, 0); tPiv.add(tBall);
          const mixArm = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.12, 0.014), matTi);
          mixArm.position.set(-0.038, 0.06, -0.02); tPiv.add(mixArm);
          const mixKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), matRedB);
          mixKnob.position.set(-0.038, 0.13, -0.02); tPiv.add(mixKnob);
        } else {
          const tGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.12, 8), matDark);
          tGrip.rotation.z = Math.PI * 0.5; tGrip.position.set(0, 0.155, 0); tPiv.add(tGrip);
          const tCap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.022), matAmbB);
          tCap.position.set(-0.036, 0.175, -0.01); tPiv.add(tCap);
        }
        root.add(tPiv);
        if (isPrimary) { throttlePivot = tPiv; throttleBaseZ = thrZ; abDetentMat = abDetMat; }

        // 3. ARTICULATED RUDDER PEDALS IN FOOTWELL
        if (isPrimary) {
          const buildPedal = (px) => {
            const pGrp = new THREE.Group();
            pGrp.position.set(px, ySeat - 0.21, ps.z + 0.72);
            const pad = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.024), matTi);
            pad.rotation.x = -0.35; pGrp.add(pad);
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), matChrome);
            bar.position.set(0, 0.10, 0.04); bar.rotation.x = 0.28; pGrp.add(bar);
            const stirrup = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.045), matDark);
            stirrup.position.set(0, -0.06, -0.02); pGrp.add(stirrup);
            root.add(pGrp);
            return pGrp;
          };
          rudderL = buildPedal(ps.x + 0.16);
          rudderR = buildPedal(ps.x - 0.16);
        }

        // 4. MAIN INSTRUMENT DASHBOARD, GLARESHIELD, COMPASS & 3 LIVE PANELS
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.35, 0.34), matPanel);
        dash.position.set(ps.x, ySeat + 0.21, ps.z + 0.74); root.add(dash);
        const glare = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.055, 0.42), isPrimitive ? matCush : matDark);
        glare.position.set(ps.x, ySeat + 0.40, ps.z + 0.72); root.add(glare);

        const comp = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.05, 8), isPrimitive ? matBrass : matDark);
        comp.position.set(ps.x + 0.30, ySeat + 0.44, ps.z + 0.62); root.add(comp);

        const mfdSpecs = isPrimary
          ? [
              { mx:  0.26, w: 0.21, h: 0.19, mat: new THREE.MeshBasicMaterial({ map: radMfd.tex }) }, // Left (+X): Steam Gauges / Nav-Tac Radar / AESA Radar
              { mx:  0.00, w: 0.23, h: 0.21, mat: new THREE.MeshBasicMaterial({ map: attMfd.tex }) }, // Center (0): Gyro / PFD + 3D Horizon Bar!
              { mx: -0.26, w: 0.22, h: 0.20, mat: new THREE.MeshBasicMaterial({ map: sysMfd.tex }) }  // Right (-X): Live Aircraft Module Damage Diagram + Stores!
            ]
          : [
              { mx:  0.22, w: 0.18, h: 0.16, mat: matMfdG },
              { mx:  0.00, w: 0.20, h: 0.18, mat: matMfdC },
              { mx: -0.22, w: 0.18, h: 0.16, mat: matMfdC }
            ];
        for (const ms of mfdSpecs) {
          const bezel = new THREE.Mesh(new THREE.BoxGeometry(ms.w + 0.028, ms.h + 0.028, 0.024), isPrimitive ? matSeat : matDark);
          bezel.position.set(ps.x + ms.mx, ySeat + 0.23, ps.z + 0.568); root.add(bezel);
          const scr = new THREE.Mesh(new THREE.PlaneGeometry(ms.w, ms.h), ms.mat);
          scr.position.set(ps.x + ms.mx, ySeat + 0.23, ps.z + 0.554); scr.rotation.y = Math.PI; root.add(scr);
        }

        // LIVE 3D TILTING ARTIFICIAL HORIZON BAR mounted directly on the Center PFD / Gyro!
        if (isPrimary) {
          const hPiv = new THREE.Group();
          hPiv.position.set(ps.x, ySeat + 0.235, ps.z + 0.545);
          const hBarMat = new THREE.MeshBasicMaterial({ color: isPrimitive ? 0xffd166 : 0x38ff9c });
          const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.007, 0.006), hBarMat);
          hPiv.add(hBar);
          for (const sideH of [-1, 1]) {
            const tick = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.020, 0.006), hBarMat);
            tick.position.set(sideH * 0.072, -0.008, 0); hPiv.add(tick);
          }
          const hDot = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.008), isPrimitive ? matRedB : matYel);
          hPiv.add(hDot);
          root.add(hPiv);
          horizonBarPivot = hPiv;
        }

        // Flashing Master Caution / Stall Warning LED + Fuel / Gear / RWR Annunciators!
        if (isPrimary) {
          warnMasterMat = new THREE.MeshBasicMaterial({ color: 0x332005 });
          warnStallMat  = new THREE.MeshBasicMaterial({ color: 0x331111 });
          warnFuelMat   = new THREE.MeshBasicMaterial({ color: 0x332200 });
          warnGearMat   = new THREE.MeshBasicMaterial({ color: 0x22ff88 });
          warnRwrMat    = new THREE.MeshBasicMaterial({ color: 0x331111 });
          if (isPrimitive) {
            // Round incandescent warning bulbs on vintage brow!
            const mcBulb = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 6), warnMasterMat);
            mcBulb.position.set(ps.x + 0.16, ySeat + 0.43, ps.z + 0.56); root.add(mcBulb);
            const stBulb = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 6), warnStallMat);
            stBulb.position.set(ps.x - 0.16, ySeat + 0.43, ps.z + 0.56); root.add(stBulb);
            // Vintage center windshield mullion post!
            const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.55, 6), matPanel);
            mullion.position.set(ps.x, ySeat + 0.65, ps.z + 0.72); mullion.rotation.x = -0.35; root.add(mullion);
          } else {
            const mcBox = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.028, 0.020), warnMasterMat);
            mcBox.position.set(ps.x + 0.21, ySeat + 0.412, ps.z + 0.535); root.add(mcBox);
            const stBox = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.028, 0.020), warnStallMat);
            stBox.position.set(ps.x - 0.21, ySeat + 0.412, ps.z + 0.535); root.add(stBox);
            const leds = [
              { x:  0.14, m: warnStallMat },
              { x:  0.045, m: warnFuelMat },
              { x: -0.045, m: warnGearMat },
              { x: -0.14, m: warnRwrMat }
            ];
            for (const ld of leds) {
              const box = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.020, 0.015), ld.m);
              box.position.set(ps.x + ld.x, ySeat + 0.372, ps.z + 0.552);
              root.add(box);
            }
          }
        }

        // 5. FRAMED HOLOGRAPHIC HUD GLASS (Standard Military + All Modern Jets — omitted on Primitive Props!)
        if (isPrimary && hasHud && hudC) {
          const hudGrp = new THREE.Group();
          hudGrp.position.set(ps.x, ySeat + 0.555, ps.z + 0.675);
          hudGrp.rotation.x = -0.22;
          const hudGlassMat = new THREE.MeshBasicMaterial({
            map: hudC.tex, transparent: true, opacity: isModern ? 0.92 : 0.78,
            side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
          });
          const hud = new THREE.Mesh(new THREE.PlaneGeometry(isModern ? 0.38 : 0.32, isModern ? 0.27 : 0.23), hudGlassMat);
          hud.rotation.y = Math.PI;
          hudGrp.add(hud);
          const hudTint = new THREE.Mesh(new THREE.PlaneGeometry(isModern ? 0.38 : 0.32, isModern ? 0.27 : 0.23), new THREE.MeshBasicMaterial({
            color: planeId === "f205e" ? 0xff7b24 : (planeId === "falke140" ? 0x00f0ff : 0x22ff88),
            transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false
          }));
          hudGrp.add(hudTint);
          const hwHud = isModern ? 0.195 : 0.165;
          const hhHud = isModern ? 0.140 : 0.120;
          for (const hx of [-hwHud, hwHud]) {
            const hPost = new THREE.Mesh(new THREE.BoxGeometry(0.018, hhHud * 2 + 0.014, 0.018), matTi);
            hPost.position.set(hx, 0, 0); hudGrp.add(hPost);
          }
          const hTop = new THREE.Mesh(new THREE.BoxGeometry(hwHud * 2 + 0.018, 0.016, 0.018), matTi);
          hTop.position.set(0, hhHud, 0); hudGrp.add(hTop);
          const hBot = new THREE.Mesh(new THREE.BoxGeometry(hwHud * 2 + 0.018, 0.020, 0.026), matDark);
          hBot.position.set(0, -hhHud, 0); hudGrp.add(hBot);
          root.add(hudGrp);

          const projBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.14), matDark);
          projBase.position.set(ps.x, ySeat + 0.435, ps.z + 0.69); root.add(projBase);
          const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.012, 10), planeId === "f205e" ? matAmbB : matMfdG);
          projLens.position.set(ps.x, ySeat + 0.458, ps.z + 0.68); root.add(projLens);
        }

        if (isPrimary) {
          const grab = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.022), isPrimitive ? matPanel : matTi);
          grab.position.set(ps.x, ySeat + 0.78, ps.z + 0.52); root.add(grab);
        }
      }

      cockpitRig = {
        tier, stickPivot, throttlePivot, throttleBaseZ, abDetentMat,
        rudderL, rudderR, horizonBarPivot, horizonBaseY: ySeat + 0.235,
        radMfd, attMfd, sysMfd,
        warnMasterMat, warnStallMat, warnFuelMat, warnGearMat, warnRwrMat,
        accentHex, isMilitary, _mfdAccum: 0
      };
    };

    // Helper: v21.2 MUSEUM-GRADE INTERNAL X-RAY CUTAWAY [X] + LIVE PER-MODULE HEALTH COLORING!
    //   • Structural skeleton (keel spine, tapered bulkheads, swept wing spars, tail spars)
    //   • True-to-airframe propulsion (9-cyl radial + shaft, multi-stage cutaway turbofan/AB, VTOL lift-fan + clutch)
    //   • Swept, bottom-anchored trapezoidal wing & center fuel bladders (zero leading-edge clipping!)
    //   • Airframe-accurate nose sensors (AESA / Parabolic / Klen-PS Laser / Firewall Avionics)
    //   • Complete rotary/twin-barrel cannons + feed chutes + flare cassettes + hydraulic runs
    //   • Every module registered into moduleXrayMats for live HP coloring + unique bespoke special modules!
    const gunMuzzles = [];
    const addInternalXrayModules = (cfg) => {
      const regModMat = (key, hex, emHex = 0x111111, op = 1.0, metal = 0.65, rough = 0.35, isHot = false) => {
        const mat = new THREE.MeshStandardMaterial({
          color: hex, emissive: emHex, emissiveIntensity: 0.55,
          roughness: rough, metalness: metal,
          transparent: op < 1.0, opacity: op,
          depthWrite: op >= 0.99
        });
        mat.userData._baseColorHex = hex;
        mat.userData._baseEmissiveHex = emHex;
        if (isHot) mat.userData._isHotCore = true;
        if (!moduleXrayMats[key]) moduleXrayMats[key] = [];
        moduleXrayMats[key].push(mat);
        return mat;
      };

      const mFrame   = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x1e293b, emissiveIntensity: 0.40, roughness: 0.35, metalness: 0.78 });
      const mIntake  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.24, transparent: true, opacity: 0.32, roughness: 0.25, depthWrite: false });
      const mFuelOut = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.25, transparent: true, opacity: 0.20, roughness: 0.20, depthWrite: false });
      const mFlare   = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0x9a3412, emissiveIntensity: 0.52, roughness: 0.35 });

      const mCompL   = regModMat("engineL",  0xcbd5e1, 0x334155, 1.0, 0.88, 0.22, false);
      const mEngHotL = regModMat("engineL",  0xf97316, 0xc2410c, 1.0, 0.72, 0.32, true);
      const mAfterbL = regModMat("engineL",  0xd97706, 0x7c2d12, 1.0, 0.76, 0.38, false);

      const mCompR   = cfg.twinEng ? regModMat("engineR", 0xcbd5e1, 0x334155, 1.0, 0.88, 0.22, false) : mCompL;
      const mEngHotR = cfg.twinEng ? regModMat("engineR", 0xf97316, 0xc2410c, 1.0, 0.72, 0.32, true)  : mEngHotL;
      const mAfterbR = cfg.twinEng ? regModMat("engineR", 0xd97706, 0x7c2d12, 1.0, 0.76, 0.38, false) : mAfterbL;

      const mFuel    = regModMat("fuelTank", 0x38bdf8, 0x0c4a6e, 0.88, 0.25, 0.20, false);
      const mWingL   = regModMat("wingL",    0x22c55e, 0x14532d, 1.0, 0.72, 0.35, false);
      const mWingR   = regModMat("wingR",    0x22c55e, 0x14532d, 1.0, 0.72, 0.35, false);
      const mTail    = regModMat("tail",     0x22d3ee, 0x155e75, 1.0, 0.70, 0.35, false);
      const mPilot   = regModMat("pilot",    0xfacc15, 0x713f12, 1.0, 0.45, 0.42, false);
      const mGuns    = sp.military ? regModMat("guns", 0xef4444, 0x7f1d1d, 1.0, 0.68, 0.32, false) : null;
      const mGunBrl  = sp.military ? regModMat("guns", 0xf87171, 0x991b1b, 1.0, 0.82, 0.26, false) : null;
      const mSensor  = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.24 });
      const mAvion   = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.48, metalness: 0.55, roughness: 0.35 });

      // 1. STRUCTURAL SKELETON: Keel Spine, Tapered Bulkheads, Swept Wing Spars & Tail Fin Spars
      const keelLen = Math.max(2.5, (cfg.noseZ - cfg.tailZ) * 0.82);
      const keelMidZ = (cfg.noseZ + cfg.tailZ) * 0.5;
      const keel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, keelLen), mFrame);
      keel.position.set(0, cfg.keelY !== undefined ? cfg.keelY : (cfg.fuelY - 0.34), keelMidZ);
      internalGroup.add(keel);

      const bulkZs = cfg.bulkheads || [cfg.fuelZ + cfg.fuelL * 0.45, cfg.fuelZ, cfg.fuelZ - cfg.fuelL * 0.45, cfg.tailZ + 1.8];
      const bW = cfg.bulkW || (cfg.fuelW * 0.52);
      const bH = cfg.bulkH || 0.68;
      const bY = cfg.bulkY !== undefined ? cfg.bulkY : cfg.fuelY;
      for (let bi = 0; bi < bulkZs.length; bi++) {
        const taper = bi === bulkZs.length - 1 ? 0.58 : 1.0;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.045, 6, 18), mFrame);
        ring.scale.set(bW * taper, bH * taper, 1.0);
        ring.position.set(0, bY, bulkZs[bi]);
        internalGroup.add(ring);
      }

      // Swept Main & Rear Wing Spars (Left +X -> wingL, Right -X -> wingR, hidden cleanly if wing shears off!)
      if (cfg.wing) {
        const wg = cfg.wing;
        for (const [s, wm, arr] of [[1, mWingL, xrayWingL], [-1, mWingR, xrayWingR]]) {
          for (const chordFrac of [0.18, -0.22]) {
            const x0 = s * (wg.x0 || 0.4);
            const x1 = s * (wg.x0 + wg.span * 0.90);
            const z0 = wg.z + wg.rootChord * chordFrac;
            const z1 = wg.z - wg.sweep * 0.90 + wg.tipChord * chordFrac;
            const y0 = wg.y;
            const y1 = wg.y + Math.sin(wg.dihedral || 0) * (wg.span * 0.90) * s;
            const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
            const sLen = Math.hypot(dx, dy, dz);
            const spar = new THREE.Mesh(new THREE.BoxGeometry(sLen, 0.09, 0.14), wm);
            spar.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
            spar.rotation.y = -Math.atan2(dz, dx);
            internalGroup.add(spar);
            arr.push(spar);
          }
        }
      }

      // Vertical Tail Fin Spar(s) + Tail Hydraulic Control Runs (bound to `tail` module!)
      if (cfg.tailFin) {
        const tf = cfg.tailFin;
        const fXs = tf.twin ? [-tf.x, tf.x] : [0];
        for (const fx of fXs) {
          const sSign = fx >= 0 ? 1 : -1;
          const sparGrp = new THREE.Group();
          sparGrp.position.set(fx, tf.y, tf.z);
          if (tf.cant) sparGrp.rotation.z = -sSign * tf.cant;
          const tSpar = new THREE.Mesh(new THREE.BoxGeometry(0.09, tf.h * 0.88, 0.14), mTail);
          const tilt = Math.atan2(-(tf.sweep || 0.8) * 0.72, tf.h);
          tSpar.position.set(0, tf.h * 0.44, -(tf.sweep || 0.8) * 0.30);
          tSpar.rotation.x = tilt;
          sparGrp.add(tSpar);
          internalGroup.add(sparGrp);
          xrayTail.push(sparGrp);
        }
      }
      const hydLen = Math.max(2.0, (cfg.fuelZ - cfg.tailZ) * 0.85);
      for (const sx of [-0.20, 0.20]) {
        const line = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, hydLen, 6), mTail);
        line.rotation.x = Math.PI * 0.5;
        line.position.set(sx, cfg.fuelY + 0.26, cfg.tailZ + hydLen * 0.5 + 0.6);
        internalGroup.add(line);
      }

      // 2. TRUE-TO-AIRFRAME PROPULSION (9-Cyl Radial vs. Multi-Stage Cutaway Turbofan/Afterburner!)
      const engType = cfg.engType || (cfg.twinEng ? "afterburner" : "radial");
      if (engType === "radial") {
        const ex = 0, ey = cfg.engY, ez = cfg.engZ, er = cfg.engR;
        const crank = new THREE.Mesh(new THREE.CylinderGeometry(er * 0.44, er * 0.48, cfg.engLen * 0.55, 14), mCompL);
        crank.rotation.x = Math.PI * 0.5; crank.position.set(ex, ey, ez);
        internalGroup.add(crank);
        const exhaustRing = new THREE.Mesh(new THREE.TorusGeometry(er * 0.78, 0.085, 8, 18), mEngHotL);
        exhaustRing.position.set(ex, ey, ez - cfg.engLen * 0.28);
        internalGroup.add(exhaustRing);
        xrayHotCores.push({ mesh: exhaustRing, modKey: "engineL" });
        for (let c = 0; c < 9; c++) {
          const a = (c / 9) * Math.PI * 2;
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(er * 0.18, er * 0.15, er * 0.72, 8), mEngHotL);
          cyl.position.set(ex + Math.cos(a) * er * 0.62, ey + Math.sin(a) * er * 0.62, ez + 0.06);
          cyl.rotation.z = a - Math.PI * 0.5;
          internalGroup.add(cyl);
          const head = new THREE.Mesh(new THREE.CylinderGeometry(er * 0.21, er * 0.21, 0.10, 8), mCompL);
          head.position.set(ex + Math.cos(a) * er * 0.94, ey + Math.sin(a) * er * 0.94, ez + 0.06);
          head.rotation.z = a - Math.PI * 0.5;
          internalGroup.add(head);
        }
        // Spinning Propeller Reduction Gearbox & Driveshaft
        const shaftGrp = new THREE.Group();
        shaftGrp.position.set(ex, ey, ez + cfg.engLen * 0.45);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, cfg.engLen * 0.62, 10), mCompL);
        shaft.rotation.x = Math.PI * 0.5; shaftGrp.add(shaft);
        const gearRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 10), mSensor);
        gearRing.rotation.x = Math.PI * 0.5; gearRing.position.z = -0.18; shaftGrp.add(gearRing);
        internalGroup.add(shaftGrp);
        xrayRotors.push(shaftGrp);
      } else {
        const hasAB = (engType === "afterburner" || engType === "vtol");
        const engDefs = cfg.twinEng
          ? [[cfg.engX, mCompL, mEngHotL, mAfterbL, "engineL"], [-cfg.engX, mCompR, mEngHotR, mAfterbR, "engineR"]]
          : [[0, mCompL, mEngHotL, mAfterbL, "engineL"]];
        for (const [ex, mC, mH, mA, mKey] of engDefs) {
          const r = cfg.engR, L = cfg.engLen, ey = cfg.engY, ez = cfg.engZ;
          const zFront = ez + L * 0.5;
          // Intake duct sleeve
          const ductLen = L * 0.26;
          const duct = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.04, r * 0.96, ductLen, 14, 1, true), mIntake);
          duct.rotation.x = Math.PI * 0.5; duct.position.set(ex, ey, zFront + ductLen * 0.42);
          internalGroup.add(duct);
          // Spinning Front Fan Rotor (blisk + spinner!)
          const fanGrp = new THREE.Group();
          fanGrp.position.set(ex, ey, zFront - L * 0.06);
          const spinner = new THREE.Mesh(new THREE.ConeGeometry(r * 0.26, 0.36, 10), mC);
          spinner.rotation.x = Math.PI * 0.5; spinner.position.z = 0.18; fanGrp.add(spinner);
          for (let b = 0; b < 8; b++) {
            const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, r * 1.82, 0.04), mC);
            bl.rotation.z = (b / 8) * Math.PI;
            fanGrp.add(bl);
          }
          internalGroup.add(fanGrp);
          xrayRotors.push(fanGrp);
          // Axial Compressor Section
          const compLen = L * 0.32;
          const compCore = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.90, r * 0.74, compLen, 12), mC);
          compCore.rotation.x = Math.PI * 0.5; compCore.position.set(ex, ey, zFront - L * 0.24);
          internalGroup.add(compCore);
          for (let ri = 0; ri < 3; ri++) {
            const cRing = new THREE.Mesh(new THREE.TorusGeometry(r * (0.92 - ri * 0.06), 0.04, 6, 14), mFrame);
            cRing.position.set(ex, ey, zFront - L * (0.12 + ri * 0.11));
            internalGroup.add(cRing);
          }
          // Glowing Combustion Chamber + HP Turbine (intensifies with throttle!)
          const combLen = L * 0.24;
          const comb = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.84, r * 0.82, combLen, 12), mH);
          comb.rotation.x = Math.PI * 0.5; comb.position.set(ex, ey, zFront - L * 0.52);
          internalGroup.add(comb);
          xrayHotCores.push({ mesh: comb, modKey: mKey });
          // Afterburner Liner & Flameholder Ring (or Exhaust Mixer)
          const tailLen = L * (hasAB ? 0.36 : 0.26);
          const abTube = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.82, r * 0.76, tailLen, 12), hasAB ? mA : mC);
          abTube.rotation.x = Math.PI * 0.5; abTube.position.set(ex, ey, zFront - L * 0.82);
          internalGroup.add(abTube);
          if (hasAB) {
            const fHolder = new THREE.Mesh(new THREE.TorusGeometry(r * 0.56, 0.055, 6, 12), mH);
            fHolder.position.set(ex, ey, zFront - L * 0.68);
            internalGroup.add(fHolder);
            xrayHotCores.push({ mesh: fHolder, modKey: mKey });
          }
        }
      }

      // 3. CENTER & SWEPT TRAPEZOIDAL WING FUEL BLADDERS (Bottom-Anchored — Drain Top-Down!)
      const tankShell = new THREE.Mesh(new THREE.BoxGeometry(cfg.fuelW, cfg.fuelH, cfg.fuelL), mFuelOut);
      tankShell.position.set(0, cfg.fuelY, cfg.fuelZ);
      internalGroup.add(tankShell);
      const cFillH = cfg.fuelH * 0.90;
      const tankFill = new THREE.Mesh(new THREE.BoxGeometry(cfg.fuelW * 0.92, cFillH, cfg.fuelL * 0.94), mFuel);
      tankFill.position.set(0, cfg.fuelY, cfg.fuelZ);
      internalGroup.add(tankFill);
      fuelVisuals.push({ mesh: tankFill, baseY: cfg.fuelY, fullH: cFillH });

      if (cfg.wing && cfg.wingFuelSpan > 0.4) {
        const wg = cfg.wing;
        const fSpan = Math.min(cfg.wingFuelSpan, wg.span * 0.72);
        const fFrac0 = 0.08, fFrac1 = Math.min(0.80, fFrac0 + fSpan / wg.span);
        const xIn = wg.x0 + wg.span * fFrac0;
        const xOut = wg.x0 + wg.span * fFrac1;
        const cIn = (wg.rootChord * (1 - fFrac0) + wg.tipChord * fFrac0) * 0.42;
        const cOut = (wg.rootChord * (1 - fFrac1) + wg.tipChord * fFrac1) * 0.40;
        const zIn = wg.z - wg.sweep * fFrac0;
        const zOut = wg.z - wg.sweep * fFrac1;
        const cellH = 0.14;
        const sh = new THREE.Shape();
        sh.moveTo(xIn, zIn + cIn * 0.45);
        sh.lineTo(xOut, zOut + cOut * 0.45);
        sh.lineTo(xOut, zOut - cOut * 0.55);
        sh.lineTo(xIn, zIn - cIn * 0.55);
        sh.closePath();
        const wGeo = new THREE.ExtrudeGeometry(sh, { depth: cellH, bevelEnabled: false });
        wGeo.rotateX(Math.PI * 0.5);
        wGeo.translate(0, cellH * 0.5, 0);
        const wShellGeo = new THREE.ExtrudeGeometry(sh, { depth: cellH * 1.18, bevelEnabled: false });
        wShellGeo.rotateX(Math.PI * 0.5);
        wShellGeo.translate(0, cellH * 0.59, 0);
        for (const [s, arr] of [[1, xrayWingL], [-1, xrayWingR]]) {
          const wShell = new THREE.Mesh(wShellGeo, mFuelOut);
          wShell.scale.x = s;
          wShell.position.set(0, wg.y, 0);
          if (wg.dihedral) wShell.rotation.z = s * wg.dihedral;
          internalGroup.add(wShell);
          arr.push(wShell);
          const wCell = new THREE.Mesh(wGeo, mFuel);
          wCell.scale.x = s;
          wCell.position.set(0, wg.y, 0);
          if (wg.dihedral) wCell.rotation.z = s * wg.dihedral;
          internalGroup.add(wCell);
          arr.push(wCell);
          fuelVisuals.push({ mesh: wCell, baseY: wg.y, fullH: cellH });
        }
      }

      // 4. PILOT SEAT CORE (bound to `pilot` module!)
      const pCore = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.42), mPilot);
      pCore.position.set(cockpitEye.x, cockpitEye.y - 0.34, cockpitEye.z - 0.05);
      internalGroup.add(pCore);

      // 5. AIRFRAME-ACCURATE NOSE SENSORS & AVIONICS (No phantom radar on bush planes!)
      const sType = cfg.sensorType || "none";
      const sY = cfg.radarY !== undefined ? cfg.radarY : cfg.engY;
      if (sType === "aesa") {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 8), mSensor);
        plate.rotation.x = Math.PI * 0.5 - 0.34;
        plate.position.set(0, sY, cfg.radarZ);
        internalGroup.add(plate);
        const trBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.52), mAvion);
        trBox.position.set(0, sY - 0.04, cfg.radarZ - 0.48);
        internalGroup.add(trBox);
      } else if (sType === "weather") {
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.14, 0.24, 14), mSensor);
        dish.rotation.x = Math.PI * 0.5; dish.position.set(0, sY, cfg.radarZ);
        internalGroup.add(dish);
      } else if (sType === "laser") {
        // Su-25SM Klen-PS Nose Laser Rangefinder / Target Designator
        const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 12), mSensor);
        emitter.rotation.x = Math.PI * 0.5 + 0.16;
        emitter.position.set(0, sY, cfg.radarZ);
        internalGroup.add(emitter);
        const avBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.36, 1.05), mAvion);
        avBox.position.set(0, sY + 0.06, cfg.radarZ - 1.15);
        internalGroup.add(avBox);
      } else if (sType === "none") {
        // Bush Planes (An-2 / Pelikan): Firewall Battery & Radio Avionics Rack
        const radRack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.40, 0.74), mAvion);
        radRack.position.set(0, sY - 0.12, cfg.radarZ);
        internalGroup.add(radRack);
      }

      // 6. MILITARY WEAPONS: AMMO DRUM + FEED CHUTE + BREECH + BARREL CLUSTER + FLARE CASSETTES!
      if (sp.military && mGuns && cfg.cannon) {
        const cn = cfg.cannon;
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.15, 12), mGuns);
        drum.rotation.x = Math.PI * 0.5;
        drum.position.set(cn.x, cn.y, cn.z - 1.05);
        internalGroup.add(drum);
        const chute = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.72), mGuns);
        chute.position.set(cn.x, cn.y, cn.z - 0.25);
        internalGroup.add(chute);
        const breech = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.78), mGunBrl);
        breech.position.set(cn.x, cn.y, cn.z + 0.35);
        internalGroup.add(breech);
        if (cn.twin) {
          const bLen = cn.len || 1.7;
          for (const bx of [-0.07, 0.07]) {
            const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, bLen, 8), mGunBrl);
            brl.rotation.x = Math.PI * 0.5;
            brl.position.set(cn.x + bx, cn.y, cn.z + 0.74 + bLen * 0.5);
            internalGroup.add(brl);
            gunMuzzles.push({ x: cn.x + bx, y: cn.y, z: cn.z + 0.74 + bLen });
          }
        } else {
          const bLen = cn.len || 1.8;
          for (let bi = 0; bi < 6; bi++) {
            const ba = (bi / 6) * Math.PI * 2;
            const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, bLen, 6), mGunBrl);
            brl.rotation.x = Math.PI * 0.5;
            brl.position.set(cn.x + Math.cos(ba) * 0.065, cn.y + Math.sin(ba) * 0.065, cn.z + 0.74 + bLen * 0.5);
            internalGroup.add(brl);
          }
          gunMuzzles.push({ x: cn.x, y: cn.y, z: cn.z + 0.74 + bLen });
        }
        // Countermeasure Flare/Chaff Dispensers near tail
        for (const sx of [-1, 1]) {
          const flPod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.65), mFlare);
          flPod.position.set(sx * (cfg.engX ? cfg.engX * 0.65 : 0.45), cfg.fuelY + 0.24, cfg.tailZ + 2.2);
          internalGroup.add(flPod);
        }
      }

      // 7. UNIQUE BESPOKE 3D SPECIAL MODULE FOR EACH AIRCRAFT (All wired into moduleXrayMats!)
      if (planeId === "an2") {
        // Radial Oil Cooler & Underslung Crop-Duster Tank
        const mSpec = regModMat("oilCooler", 0xd97706, 0x78350f);
        const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.38, 1.15), mSpec);
        cooler.position.set(0, -0.36, 3.3); internalGroup.add(cooler);
      } else if (planeId === "pelikan") {
        // Twin Amphibious Float Buoyancy Bulkheads
        const mSpec = regModMat("pontoons", 0x06b6d4, 0x164e63);
        for (const fx of [-1.58, 1.58]) {
          const flCore = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 5.4), mSpec);
          flCore.position.set(fx, -1.24, 0.75); internalGroup.add(flCore);
        }
      } else if (planeId === "sokol700") {
        // Executive Fly-By-Wire Avionics & Cabin Pressurization Rack
        const mSpec = regModMat("avionics", 0xf59e0b, 0x78350f);
        const rack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 2.2), mSpec);
        rack.position.set(0, 0.45, 9.2); internalGroup.add(rack);
      } else if (planeId === "su25") {
        // Famous Armored Ti-6Al-4V Titanium Pilot Bathtub (Open-top cradle!)
        const mSpec = regModMat("titaniumTub", 0xa855f7, 0x581c87, 0.72, 0.82, 0.30);
        const tubFloor = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 2.05), mSpec);
        tubFloor.position.set(0, 0.38, 3.65); internalGroup.add(tubFloor);
        for (const sx of [-1, 1]) {
          const tubWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 2.05), mSpec);
          tubWall.position.set(sx * 0.51, 0.66, 3.65); internalGroup.add(tubWall);
        }
        const tubBack = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.64, 0.10), mSpec);
        tubBack.position.set(0, 0.70, 2.62); internalGroup.add(tubBack);
      } else if (planeId === "f15e") {
        // Twin Conformal Fuel Tanks (CFT) + Gimballed APG-70 Parabolic Radar Dish
        const mSpec = regModMat("cftRadar", 0xeab308, 0x713f12, 1.0, 0.85, 0.25);
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.20, 0.34, 16), mSpec);
        dish.rotation.x = Math.PI * 0.5; dish.position.set(0, sY, cfg.radarZ); internalGroup.add(dish);
        const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 8), mFrame);
        feed.rotation.x = Math.PI * 0.5; feed.position.set(0, sY, cfg.radarZ + 0.18); internalGroup.add(feed);
        for (const s of [-1, 1]) {
          const cft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 4.8), mSpec);
          cft.position.set(s * 1.48, 0.42, -0.5); internalGroup.add(cft);
        }
      } else if (planeId === "su34") {
        // Twin Wingtip Khibiny ECM Jamming Cores + Duckbill Radar Array + Side-by-Side Titanium Cockpit Cradle
        const mSpec = regModMat("ecmPod", 0xc084fc, 0x6b21a8, 1.0, 0.78, 0.28);
        const noseRdr = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 1.35), mSpec);
        noseRdr.position.set(0, sY + 0.06, cfg.radarZ); internalGroup.add(noseRdr);
        for (const [s, arr] of [[1, xrayWingL], [-1, xrayWingR]]) {
          const podCore = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.6, 8), mSpec);
          podCore.rotation.x = Math.PI * 0.5; podCore.position.set(s * 7.45, 0.52, -2.55);
          internalGroup.add(podCore);
          arr.push(podCore);
        }
        const mTub34 = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x475569, emissiveIntensity: 0.42, metalness: 0.82, roughness: 0.30, transparent: true, opacity: 0.55, depthWrite: false });
        const tFloor = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.10, 2.25), mTub34);
        tFloor.position.set(0, 0.44, 6.45); internalGroup.add(tFloor);
      } else if (planeId === "falke140") {
        // Spinning Dorsal VTOL Lift-Fan Turbine + Clutch + Drive Shaft (bound to `liftFan`!)
        const mSpec = regModMat("liftFan", 0x00f0ff, 0x0e7490, 1.0, 0.80, 0.26);
        const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.88, 0.58, 18, 1, true), mIntake);
        housing.position.set(0, 0.64, 1.05); internalGroup.add(housing);
        const rimTop = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.06, 8, 18), mSpec);
        rimTop.rotation.x = Math.PI * 0.5; rimTop.position.set(0, 0.90, 1.05); internalGroup.add(rimTop);
        const liftRotor = new THREE.Group();
        liftRotor.position.set(0, 0.64, 1.05);
        const lHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 12), mSpec);
        liftRotor.add(lHub);
        for (let b = 0; b < 6; b++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 1.66), mSpec);
          bl.rotation.y = (b / 6) * Math.PI;
          liftRotor.add(bl);
        }
        internalGroup.add(liftRotor);
        xrayLiftFans.push(liftRotor);
        const shaftDrive = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 10), mSpec);
        shaftDrive.rotation.x = Math.PI * 0.5; shaftDrive.position.set(0, 0.44, -0.65); internalGroup.add(shaftDrive);
        const clutch = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 12), mSensor);
        clutch.rotation.x = Math.PI * 0.5; clutch.position.set(0, 0.44, -2.05); internalGroup.add(clutch);
      } else if (planeId === "f205e") {
        // Spinning Dorsal VTOL Lift-Fan + Glowing Plasma-Stealth Reactor & TVC Spine (bound to `tvcCore`!)
        const mSpec = regModMat("tvcCore", 0xff5a14, 0x9a2c04, 1.0, 0.78, 0.28);
        const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.80, 0.54, 18, 1, true), mIntake);
        housing.position.set(0, 0.84, 1.55); internalGroup.add(housing);
        const liftRotor = new THREE.Group();
        liftRotor.position.set(0, 0.84, 1.55);
        const lHub = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.34, 12), mSpec);
        liftRotor.add(lHub);
        for (let b = 0; b < 6; b++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 1.52), mSpec);
          bl.rotation.y = (b / 6) * Math.PI;
          liftRotor.add(bl);
        }
        internalGroup.add(liftRotor);
        xrayLiftFans.push(liftRotor);
        const reactor = new THREE.Mesh(new THREE.OctahedronGeometry(0.76, 1), mSpec);
        reactor.position.set(0, 0.68, -0.35); internalGroup.add(reactor);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 7.6), mSpec);
        spine.position.set(0, 0.84, -2.8); internalGroup.add(spine);
      }
    };

    const addPropeller = (x, y, z, bladeR = 1.65, blades = 4) => {
      const pGrp = new THREE.Group();
      pGrp.position.set(x, y, z);
      const hub = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 12), matChrome);
      hub.rotation.x = Math.PI * 0.5; hub.position.z = 0.18; pGrp.add(hub);
      const matTip = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      for (let b = 0; b < blades; b++) {
        const ang = (b * Math.PI * 2) / blades;
        const bWrap = new THREE.Group();
        bWrap.rotation.z = ang;
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.20, bladeR, 0.045), matDark);
        bl.position.y = bladeR * 0.52; bl.rotation.y = 0.22; bWrap.add(bl);
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.22, 0.05), matTip);
        tip.position.y = bladeR * 0.96; tip.rotation.y = 0.22; bWrap.add(tip);
        pGrp.add(bWrap);
      }
      exteriorGroup.add(pGrp);
      props.push(pGrp);
    };

    const addJetNozzle = (x, y, z, r = 0.46, len = 3.4, burnColor = 0xff7b1a, innerColor = 0x93c5fd) => {
      const nGrp = new THREE.Group();
      nGrp.position.set(x, y, z);
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 0.88, 1.05, 14), matTi);
      outer.rotation.x = Math.PI * 0.5; outer.userData.thermalHot = true; nGrp.add(outer);
      const petals = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.78, 0.52, 12), matDark);
      petals.rotation.x = Math.PI * 0.5; petals.position.z = -0.68; petals.userData.thermalHot = true; nGrp.add(petals);
      const glowRing = new THREE.Mesh(new THREE.RingGeometry(r * 0.25, r * 0.72, 12), new THREE.MeshBasicMaterial({ color: burnColor, side: THREE.DoubleSide }));
      glowRing.position.z = -0.82; glowRing.userData.thermalHot = true; nGrp.add(glowRing);
      const coneOut = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.82, len, 12),
        new THREE.MeshBasicMaterial({ color: burnColor, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.z = -0.95 - len * 0.48; coneOut.userData.isAfterburner = true; nGrp.add(coneOut);
      const coneIn = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.42, len * 0.65, 10),
        new THREE.MeshBasicMaterial({ color: innerColor, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.z = -0.95 - len * 0.30; coneIn.userData.isAfterburner = true; nGrp.add(coneIn);
      exteriorGroup.add(nGrp);
      afterburners.push(coneOut, coneIn);
      return nGrp;
    };

    // Helper: FLUSH SWEPT TRAILING-EDGE HINGED CONTROL SURFACE (Ailerons, Flaps, Elevators — ZERO Wing Clipping!)
    // Computes exact hinge line along wing's swept trailing edge from span fraction f0 to f1, hinging smoothly outward!
    const addWingTrailingSurface = (wX, wY, wZ, s, rootChord, tipChord, span, sweepBack, f0, f1, chord, thick, mat, dihedralZ = 0) => {
      const ptAt = (f) => ({
        x: wX + s * span * f,
        y: wY + Math.sin(dihedralZ) * (s * span * f),
        z: wZ + (-rootChord * 0.5) * (1 - f) + (-tipChord * 0.5 - sweepBack) * f
      });
      let p0 = ptAt(f0), p1 = ptAt(f1);
      if (p0.x > p1.x) { const t = p0; p0 = p1; p1 = t; }
      const dx = p1.x - p0.x, dy = p1.y - p0.y, dz = p1.z - p0.z;
      const len = Math.hypot(dx, dz);
      const alignGrp = new THREE.Group();
      alignGrp.position.set((p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5, (p0.z + p1.z) * 0.5);
      alignGrp.rotation.y = -Math.atan2(dz, dx);
      if (dihedralZ !== 0) alignGrp.rotation.z = dihedralZ;
      const hinge = new THREE.Group();
      const surf = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.25, len - 0.06), thick, chord), mat);
      surf.position.set(0, 0, -chord * 0.52); // Extends cleanly BACKWARD behind the swept trailing edge!
      hinge.add(surf);
      alignGrp.add(hinge);
      exteriorGroup.add(alignGrp);
      return hinge;
    };

    // Helper: FLUSH SWEPT/CANTED VERTICAL FIN TRAILING-EDGE RUDDER (ZERO Fin Clipping!)
    const addFinTrailingRudder = (fX, fY, fZ, rootChord, tipChord, height, sweepBack, chord, thick, mat, cantZ = 0) => {
      // Fin trailing edge runs from (y=0, z = fZ - rootChord*0.5) to (y=height, z = fZ + rootChord*0.5 - sweepBack - tipChord)
      const zBot = -rootChord * 0.5;
      const zTop = rootChord * 0.5 - sweepBack - tipChord;
      const fBase = new THREE.Group();
      fBase.position.set(fX, fY, fZ);
      fBase.rotation.z = cantZ;
      const midY = height * 0.46;
      const zAtMid = zBot + (zTop - zBot) * 0.46;
      const dzEdge = zTop - zBot;
      const tiltX = Math.atan2(dzEdge, height); // Exact backward sweep angle of fin trailing edge!
      const align = new THREE.Group();
      align.position.set(0, midY, zAtMid);
      align.rotation.x = tiltX;
      const hinge = new THREE.Group();
      const rLen = Math.hypot(height, dzEdge) * 0.78;
      const rMesh = new THREE.Mesh(new THREE.BoxGeometry(thick, rLen, chord), mat);
      rMesh.position.set(0, 0, -chord * 0.52); // Extends cleanly BACKWARD behind vertical fin!
      hinge.add(rMesh);
      align.add(hinge);
      fBase.add(align);
      exteriorGroup.add(fBase);
      return hinge;
    };

    const addUnderwingMissile = (x, y, z, kind = "aam") => {
      const mGrp = new THREE.Group();
      mGrp.position.set(x, y, z);
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 1.35), matDark);
      pylon.position.y = 0.22; mGrp.add(pylon);
      const isAgm = (kind === "agm");
      const r = isAgm ? 0.145 : 0.095;
      const l = isAgm ? 2.55 : 2.95;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 8), isAgm ? matMisGrey : matMisWht);
      body.rotation.x = Math.PI * 0.5; mGrp.add(body);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(r, isAgm ? 0.42 : 0.52, 8), isAgm ? matDark : matMisWht);
      nose.rotation.x = Math.PI * 0.5; nose.position.z = l * 0.5 + (isAgm ? 0.21 : 0.26); mGrp.add(nose);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.18, 8), new THREE.MeshBasicMaterial({ color: isAgm ? 0xf59e0b : 0x38bdf8 }));
      band.rotation.x = Math.PI * 0.5; band.position.z = l * 0.26; mGrp.add(band);
      for (let f = 0; f < 2; f++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(r * 4.2, 0.03, 0.42), matDark);
        fin.rotation.z = f * Math.PI * 0.5; fin.position.z = -l * 0.38; mGrp.add(fin);
      }
      exteriorGroup.add(mGrp);
    };

    // Helper: Animated Dorsal Speedbrake Panel (opens when holding [SPACE] in air!)
    const addDorsalAirbrake = (x, y, z, w, len) => {
      const piv = new THREE.Group();
      piv.position.set(x, y, z + len * 0.5);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(w, 0.10, len), matAcc);
      panel.position.z = -len * 0.5;
      piv.add(panel);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, len * 0.45, 6), matChrome);
      strut.position.set(0, -0.22, -len * 0.55); strut.rotation.x = 0.65;
      piv.add(strut);
      exteriorGroup.add(piv);
      airbrakes.push({ mesh: piv, axis: "x", openAngle: 0.88 });
    };

    // ========================================================================
    // 1. ANTONOV AN-2 "KUKURUZNIK" BUSH BIPLANE
    // ========================================================================
    // 1. ANTONOV AN-2 "KUKURUZNIK" STOL BUSH BIPLANE (Sculpted Lofted Fuselage + Taildragger Gear!)
    if (planeId === "an2") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 5.45, 0.52, 0.78, 0.78, 0.78, 0.0 ],
        [ 4.20, 0.52, 0.96, 0.96, 0.96, 0.0 ],
        [ 3.10, 0.58, 0.94, 1.05, 0.92, 0.05],
        [ 1.50, 0.62, 0.92, 1.12, 0.92, 0.08],
        [-0.80, 0.60, 0.88, 1.04, 0.86, 0.05],
        [-3.40, 0.58, 0.64, 0.76, 0.62, 0.0 ],
        [-6.40, 0.62, 0.36, 0.48, 0.36, 0.0 ],
        [-7.55, 0.66, 0.14, 0.26, 0.16, 0.0 ]
      ], 20, matBody, { zF: 3.55, zR: 1.55, yFloor: 0.78, halfW: 0.78 }));
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.96, 1.35, 18), matAcc);
      cowl.rotation.x = Math.PI * 0.5; cowl.position.set(0, 0.52, 4.78); cowl.userData.thermalHot = true; exteriorGroup.add(cowl);
      const cowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.11, 8, 18), matChrome);
      cowlRim.position.set(0, 0.52, 5.46); cowlRim.userData.thermalHot = true; exteriorGroup.add(cowlRim);
      for (let c = 0; c < 9; c++) {
        const a = (c / 9) * Math.PI * 2;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.52, 6), matDark);
        cyl.position.set(Math.cos(a) * 0.46, 0.52 + Math.sin(a) * 0.46, 5.26); cyl.rotation.z = a - Math.PI * 0.5; cyl.userData.thermalHot = true; exteriorGroup.add(cyl);
      }
      exteriorGroup.add(this._makeSculptedCanopy(3.85, 1.35, 1.48, 0.84, 0.68, matGlass, matAcc, 3));
      addDetailedCockpit(2.45, 1.18, false, "single");
      for (const side of [-1, 1]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 5.6), matAcc);
        stripe.position.set(side * 0.92, 0.46, 0.8); exteriorGroup.add(stripe);
        for (let w = 0; w < 4; w++) {
          const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 12), matGlass);
          ph.rotation.z = Math.PI * 0.5; ph.position.set(side * 0.90, 0.86, 0.70 - w * 0.92); exteriorGroup.add(ph);
        }
      }
      for (const s of [-1, 1]) {
        const wUp = this._makeExtrudedWing(2.35, 1.95, 8.8, 0.35, 0.22, matBody);
        wUp.scale.x = s; wUp.position.set(0, 2.38, 1.75); exteriorGroup.add(wUp);
        const wTip = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), matAcc);
        wTip.scale.set(0.55, 0.13, 1.0); wTip.position.set(s * 8.75, 2.48, 1.40); exteriorGroup.add(wTip);
        const ail = addWingTrailingSurface(0, 2.48, 1.75, s, 2.35, 1.95, 8.8, 0.35, 0.52, 0.92, 0.48, 0.12, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const flap = addWingTrailingSurface(0, -0.09, 1.28, s, 1.90, 1.65, 6.9, 0.25, 0.16, 0.62, 0.48, 0.12, matBodyAlt);
        airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.72 });
        const wLo = this._makeExtrudedWing(1.90, 1.65, 6.9, 0.25, 0.18, matBodyAlt);
        wLo.scale.x = s; wLo.position.set(0, -0.18, 1.28); exteriorGroup.add(wLo);
        for (const sx of [2.4, 5.4]) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.58, 8), matDark);
          st.position.set(s * sx, 1.10, 1.52); exteriorGroup.add(st);
        }
        const wire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 3.85, 4), matChrome);
        wire1.position.set(s * 3.9, 1.10, 1.52); wire1.rotation.z = s * 0.84; exteriorGroup.add(wire1);
        const wire2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 3.85, 4), matChrome);
        wire2.position.set(s * 3.9, 1.10, 1.52); wire2.rotation.z = -s * 0.84; exteriorGroup.add(wire2);
      }
      const vFin = this._makeExtrudedTailFin(2.35, 1.15, 2.95, 0.72, 0.20, matAcc);
      vFin.position.set(0, 0.72, -6.35); exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(0, 0.72, -6.35, 2.35, 1.15, 2.95, 0.72, 0.66, 0.15, matBody);
      rudders.push(rud);
      for (const s of [-1, 1]) {
        const hSt = this._makeExtrudedWing(1.45, 0.95, 2.85, 0.22, 0.14, matBody);
        hSt.scale.x = s; hSt.position.set(0, 0.95, -6.5); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(0, 1.02, -6.5, s, 1.45, 0.95, 2.85, 0.22, 0.10, 0.95, 0.44, 0.10, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
      }
      addPropeller(0, 0.52, 5.60, 1.82, 4);
      addOleoGear( 1.78, -0.25,  2.15, 1.80, 0.48, false, "left");
      addOleoGear(-1.78, -0.25,  2.15, 1.80, 0.48, false, "right");
      addOleoGear( 0.0,   0.18, -6.70, 0.78, 0.24, false, "nose");
      addNavLights(8.85, 2.48, 1.45, -7.85, 3.65, 5.45, 0.1);
      addInternalXrayModules({ engType: "radial", twinEng: false, engX: 0, engR: 0.68, engLen: 1.45, engY: 0.52, engZ: 4.65, fuelW: 1.15, fuelH: 0.46, fuelL: 2.2, fuelY: 0.28, fuelZ: 0.8, wingFuelSpan: 3.4, wing: { x0: 0.4, y: 2.48, z: 1.75, rootChord: 2.35, tipChord: 1.95, span: 8.8, sweep: 0.35 }, tailFin: { twin: false, x: 0, y: 0.72, z: -6.35, h: 2.95, sweep: 0.72 }, sensorType: "none", radarZ: 3.35, radarY: 0.52, noseZ: 4.6, tailZ: -7.1, bulkW: 0.78, bulkH: 0.82, bulkY: 0.58 });

    // 2. DHC-2 "PELIKAN" AMPHIBIOUS FLOATPLANE
    } else if (planeId === "pelikan") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 4.78, 0.84, 0.66, 0.66, 0.66, 0.0 ],
        [ 3.55, 0.86, 0.80, 0.82, 0.78, 0.0 ],
        [ 2.40, 0.92, 0.82, 0.94, 0.84, 0.08],
        [ 0.60, 0.92, 0.82, 0.94, 0.84, 0.08],
        [-1.35, 0.92, 0.72, 0.84, 0.74, 0.04],
        [-3.65, 0.96, 0.46, 0.56, 0.46, 0.0 ],
        [-5.95, 1.04, 0.18, 0.34, 0.22, 0.0 ]
      ], 20, matBody, { zF: 2.65, zR: 0.45, yFloor: 0.72, halfW: 0.72 }));
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.80, 1.32, 18), matAcc);
      cowl.rotation.x = Math.PI * 0.5; cowl.position.set(0, 0.85, 4.15); cowl.userData.thermalHot = true; exteriorGroup.add(cowl);
      const cowlLip = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.085, 8, 16), matChrome);
      cowlLip.position.set(0, 0.85, 4.80); cowlLip.userData.thermalHot = true; exteriorGroup.add(cowlLip);
      exteriorGroup.add(this._makeSculptedCanopy(2.85, 0.15, 1.48, 0.76, 0.66, matGlass, matAcc, 2));
      addDetailedCockpit(1.65, 1.12, false, "single");
      for (const s of [-1, 1]) {
        const w = this._makeExtrudedWing(2.15, 1.72, 7.25, 0.18, 0.22, matBody);
        w.scale.x = s; w.position.set(0, 1.82, 1.25); exteriorGroup.add(w);
        const wTip = new THREE.Mesh(new THREE.SphereGeometry(0.86, 10, 8), matAcc);
        wTip.scale.set(0.45, 0.14, 1.0); wTip.position.set(s * 7.20, 1.92, 1.08); exteriorGroup.add(wTip);
        const ail = addWingTrailingSurface(0, 1.93, 1.25, s, 2.15, 1.72, 7.25, 0.18, 0.54, 0.92, 0.42, 0.11, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const flap = addWingTrailingSurface(0, 1.93, 1.25, s, 2.15, 1.72, 7.25, 0.18, 0.14, 0.52, 0.44, 0.11, matBodyAlt);
        airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.72 });
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.35, 8), matDark);
        strut.position.set(s * 2.15, 1.05, 1.20); strut.rotation.z = s * 0.95; exteriorGroup.add(strut);
      }
      const vFin = this._makeExtrudedTailFin(1.95, 0.85, 2.55, 0.62, 0.18, matAcc);
      vFin.position.set(0, 1.05, -5.2); exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(0, 1.05, -5.2, 1.95, 0.85, 2.55, 0.62, 0.58, 0.13, matBody);
      rudders.push(rud);
      for (const s of [-1, 1]) {
        const hSt = this._makeExtrudedWing(1.25, 0.82, 2.45, 0.18, 0.12, matBody);
        hSt.scale.x = s; hSt.position.set(0, 1.25, -5.3); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(0, 1.31, -5.3, s, 1.25, 0.82, 2.45, 0.18, 0.10, 0.95, 0.38, 0.09, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
      }
      for (const fx of [-1.58, 1.58]) {
        const flt = this._makeLoftedFuselage([
          [ 5.25, -1.18, 0.05, 0.08, 0.06, 0.4 ],
          [ 3.85, -1.24, 0.44, 0.32, 0.38, 0.35],
          [ 0.85, -1.26, 0.46, 0.34, 0.42, 0.35],
          [-2.35, -1.24, 0.38, 0.28, 0.32, 0.35],
          [-3.75, -1.20, 0.06, 0.10, 0.08, 0.35]
        ], 14, matBody);
        flt.position.x = fx; exteriorGroup.add(flt);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 6.2), matAcc);
        deck.position.set(fx, -0.92, 0.75); exteriorGroup.add(deck);
        const wRud = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.38), matDark);
        wRud.position.set(fx, -1.42, -3.72); exteriorGroup.add(wRud);
        for (const fz of [-0.85, 2.15]) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.95, 8), matDark);
          st.position.set(fx * 0.78, -0.28, fz); st.rotation.z = fx > 0 ? 0.26 : -0.26; exteriorGroup.add(st);
        }
        addOleoGear(fx, -1.48,  1.25, 0.60, 0.28, false, fx > 0 ? "left" : "right");
        addOleoGear(fx, -1.48, -1.55, 0.60, 0.22, false, "nose");
      }
      for (const fz of [-0.85, 2.15]) {
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.16, 6), matTi);
        cross.rotation.z = Math.PI * 0.5; cross.position.set(0, -0.95, fz); exteriorGroup.add(cross);
      }
      addPropeller(0, 0.85, 4.90, 1.56, 3);
      addNavLights(7.35, 1.92, 1.08, -6.38, 3.55, 4.78, 0.4);
      addInternalXrayModules({ engType: "radial", twinEng: false, engX: 0, engR: 0.56, engLen: 1.35, engY: 0.85, engZ: 4.02, fuelW: 1.02, fuelH: 0.38, fuelL: 2.0, fuelY: 0.46, fuelZ: 0.55, wingFuelSpan: 2.8, wing: { x0: 0.35, y: 1.92, z: 1.25, rootChord: 2.15, tipChord: 1.72, span: 7.25, sweep: 0.18 }, tailFin: { twin: false, x: 0, y: 1.05, z: -5.2, h: 2.55, sweep: 0.62 }, sensorType: "none", radarZ: 2.9, radarY: 0.85, noseZ: 4.1, tailZ: -5.6, bulkW: 0.68, bulkH: 0.72, bulkY: 0.90 });

    // 3. ZOLOTOY "SOKOL-700" EXECUTIVE BIZJET (FIXED NOSE BELOW FRONT WINDOWS!)
    } else if (planeId === "sokol700") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 12.10, 0.14, 0.05, 0.06, 0.06, 0.0],
        [ 10.75, 0.18, 0.56, 0.44, 0.46, 0.0],
        [  9.25, 0.26, 0.90, 0.60, 0.66, 0.0],
        [  7.90, 0.48, 1.12, 0.86, 0.90, 0.0],
        [  6.40, 0.52, 1.18, 1.14, 1.06, 0.0],
        [  0.50, 0.52, 1.18, 1.14, 1.06, 0.0],
        [ -5.80, 0.52, 1.14, 1.08, 1.00, 0.0],
        [ -8.60, 0.66, 0.72, 0.72, 0.60, 0.0],
        [-11.30, 0.82, 0.14, 0.22, 0.14, 0.0]
      ], 24, matBody, { zF: 9.05, zR: 6.35, yFloor: 0.36, halfW: 0.96 }));
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 3.60, -0.30, 0.35, 0.22, 0.25, 0.1],
        [ 0.40, -0.34, 1.25, 0.38, 0.36, 0.1],
        [-3.20, -0.28, 0.42, 0.22, 0.25, 0.1]
      ], 14, matBodyAlt));
      exteriorGroup.add(this._makeSculptedCanopy(9.30, 6.25, 1.05, 1.04, 0.72, matGlass, matAcc, 2));
      addDetailedCockpit(7.25, 0.82, false, "side");
      for (const s of [-1, 1]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 13.8), matAcc);
        stripe.position.set(s * 1.17, 0.44, -0.2); exteriorGroup.add(stripe);
        for (let wi = 0; wi < 6; wi++) {
          const win = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12), matGlowWin);
          win.rotation.z = Math.PI * 0.5; win.scale.set(1.0, 1.0, 1.45);
          win.position.set(s * 1.17, 0.76, 4.8 - wi * 1.45); exteriorGroup.add(win);
        }
        const w = this._makeExtrudedWing(3.4, 1.25, 9.4, 2.95, 0.24, matBody);
        w.scale.x = s; w.position.set(s * 0.75, 0.02, 0.85); exteriorGroup.add(w);
        const wl = this._makeExtrudedTailFin(1.22, 0.52, 1.85, 0.65, 0.12, matAcc);
        wl.position.set(s * 10.1, 0.08, -2.05); wl.rotation.z = -s * 0.24; exteriorGroup.add(wl);
        const ail = addWingTrailingSurface(s * 0.75, 0.14, 0.85, s, 3.4, 1.25, 9.4, 2.95, 0.62, 0.94, 0.42, 0.10, matBodyAlt);
        ailerons.push({ mesh: ail, side: s });
        const spoiler = addWingTrailingSurface(s * 0.75, 0.14, 0.85, s, 3.4, 1.25, 9.4, 2.95, 0.16, 0.58, 0.50, 0.10, matAcc);
        airbrakes.push({ mesh: spoiler, axis: "x", openAngle: -0.68 });
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 1.8), matBodyAlt);
        pylon.position.set(s * 1.25, 0.92, -5.2); exteriorGroup.add(pylon);
        const pod = this._makeLoftedFuselage([
          [-3.45, 0.96, 0.54, 0.54, 0.54, 0.0],
          [-5.20, 0.96, 0.62, 0.62, 0.62, 0.0],
          [-7.25, 0.96, 0.46, 0.46, 0.46, 0.0]
        ], 16, matBodyAlt);
        pod.position.x = s * 1.88; pod.userData.thermalHot = true; exteriorGroup.add(pod);
        const lip = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.07, 8, 18), matChrome);
        lip.position.set(s * 1.88, 0.96, -3.48); exteriorGroup.add(lip);
        addJetNozzle(s * 1.88, 0.96, -7.25, 0.42, 2.2, 0xffa94d, 0xffffff);
      }
      const vFin = this._makeExtrudedTailFin(3.15, 1.55, 3.95, 1.85, 0.24, matAcc);
      vFin.position.set(0, 0.95, -8.35); exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(0, 0.95, -8.35, 3.15, 1.55, 3.95, 1.85, 0.62, 0.16, matBody);
      rudders.push(rud);
      for (const s of [-1, 1]) {
        const hSt = this._makeExtrudedWing(1.55, 0.85, 3.45, 0.95, 0.16, matBody);
        hSt.scale.x = s; hSt.position.set(0, 4.78, -10.15); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(0, 4.86, -10.15, s, 1.55, 0.85, 3.45, 0.95, 0.10, 0.94, 0.40, 0.10, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
      }
      addOleoGear( 0.0, -0.52,  7.4, 1.48, 0.32, true, "nose");
      addOleoGear( 2.5, -0.42, -0.5, 1.58, 0.42, true, "left");
      addOleoGear(-2.5, -0.42, -0.5, 1.58, 0.42, true, "right");
      addNavLights(10.15, 0.95, -2.1, -11.2, 4.95, 12.15, 0.14);
      addInternalXrayModules({ engType: "turbofan", twinEng: true, engX: 1.88, engR: 0.44, engLen: 3.2, engY: 0.96, engZ: -5.35, fuelW: 1.48, fuelH: 0.48, fuelL: 4.6, fuelY: 0.08, fuelZ: 0.3, wingFuelSpan: 4.8, wing: { x0: 0.75, y: 0.14, z: 0.85, rootChord: 3.4, tipChord: 1.25, span: 9.4, sweep: 2.95 }, tailFin: { twin: false, x: 0, y: 0.95, z: -8.35, h: 3.95, sweep: 1.85 }, sensorType: "weather", radarZ: 10.6, radarY: 0.22, noseZ: 10.5, tailZ: -10.4, bulkW: 1.02, bulkH: 0.94, bulkY: 0.52 });

    // 4. IRL SU-25SM "GRACH" (FROGFOOT)
    } else if (planeId === "su25") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 8.65, 0.18, 0.06, 0.08, 0.06, 0.35],
        [ 6.90, 0.28, 0.54, 0.42, 0.46, 0.30],
        [ 5.05, 0.42, 0.84, 0.66, 0.68, 0.25],
        [ 2.50, 0.48, 0.92, 0.88, 0.74, 0.20],
        [-1.80, 0.48, 0.90, 0.86, 0.72, 0.18],
        [-5.40, 0.52, 0.72, 0.70, 0.56, 0.15],
        [-7.65, 0.58, 0.32, 0.42, 0.28, 0.15]
      ], 22, matBody, { zF: 5.05, zR: 2.25, yFloor: 0.42, halfW: 0.62 }));
      const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 1.15, 6), matChrome);
      pitot.rotation.x = Math.PI * 0.5; pitot.position.set(0, 0.18, 9.20); exteriorGroup.add(pitot);
      exteriorGroup.add(this._makeSculptedCanopy(5.25, 2.05, 0.96, 0.66, 0.62, matGlass, matAcc, 2));
      addDetailedCockpit(3.65, 0.82, true, "single");
      addDorsalAirbrake(0, 1.18, -3.4, 0.95, 1.85);
      for (const s of [-1, 1]) {
        const nac = this._makeLoftedFuselage([
          [ 2.15, 0.32, 0.44, 0.46, 0.44, 0.2],
          [-0.80, 0.34, 0.52, 0.54, 0.50, 0.15],
          [-4.95, 0.38, 0.44, 0.46, 0.44, 0.1]
        ], 16, matBodyAlt);
        nac.position.x = s * 1.12; nac.userData.thermalHot = true; exteriorGroup.add(nac);
        addJetNozzle(s * 1.12, 0.38, -5.05, 0.40, 2.8, 0xff8c1a, 0xfff3b0);
        const w = this._makeExtrudedWing(3.25, 1.15, 6.25, 1.75, 0.22, matBody);
        w.scale.x = s; w.position.set(s * 0.92, 0.86, 0.55); w.rotation.z = -s * 0.045; exteriorGroup.add(w);
        const podTip = this._makeLoftedFuselage([
          [ 0.1, 0, 0.16, 0.18, 0.18, 0.1],
          [-1.2, 0, 0.20, 0.22, 0.22, 0.1],
          [-2.3, 0, 0.08, 0.10, 0.10, 0.1]
        ], 10, matAcc);
        podTip.position.set(s * 7.18, 0.58, -1.15); exteriorGroup.add(podTip);
        const ail = addWingTrailingSurface(s * 0.92, 0.96, 0.55, s, 3.25, 1.15, 6.25, 1.75, 0.58, 0.92, 0.42, 0.10, matAcc, -s * 0.045);
        ailerons.push({ mesh: ail, side: s });
        addUnderwingMissile(s * 2.75, 0.30, 0.10, "agm");
        addUnderwingMissile(s * 4.45, 0.18, -0.55, "agm");
        addUnderwingMissile(s * 5.85, 0.10, -1.05, "aam");
        const hSt = this._makeExtrudedWing(1.65, 0.78, 2.65, 0.85, 0.14, matBody);
        hSt.scale.x = s; hSt.position.set(0, 0.65, -6.25); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(0, 0.72, -6.25, s, 1.65, 0.78, 2.65, 0.85, 0.10, 0.92, 0.36, 0.09, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
      }
      const vFin = this._makeExtrudedTailFin(2.85, 1.15, 3.35, 1.45, 0.20, matAcc);
      vFin.position.set(0, 0.88, -6.15); exteriorGroup.add(vFin);
      const rud = addFinTrailingRudder(0, 0.88, -6.15, 2.85, 1.15, 3.35, 1.45, 0.56, 0.14, matBody);
      rudders.push(rud);
      addOleoGear( 0.0, -0.22,  5.25, 1.65, 0.32, false, "nose");
      addOleoGear( 2.1, -0.20, -0.65, 1.68, 0.42, false, "left");
      addOleoGear(-2.1, -0.20, -0.65, 1.68, 0.42, false, "right");
      addNavLights(7.25, 0.62, -1.65, -7.85, 4.15, 8.65, 0.18);
      addInternalXrayModules({ engType: "turbofan", twinEng: true, engX: 1.12, engR: 0.38, engLen: 4.8, engY: 0.34, engZ: -1.55, fuelW: 1.32, fuelH: 0.52, fuelL: 3.9, fuelY: 0.46, fuelZ: 0.25, wingFuelSpan: 3.2, wing: { x0: 0.92, y: 0.94, z: 0.55, rootChord: 3.25, tipChord: 1.15, span: 6.25, sweep: 1.75, dihedral: -0.045 }, tailFin: { twin: false, x: 0, y: 0.88, z: -6.15, h: 3.35, sweep: 1.45 }, sensorType: "laser", radarZ: 7.35, radarY: 0.24, cannon: { x: 0.26, y: -0.04, z: 4.85, len: 1.65, twin: true }, noseZ: 7.4, tailZ: -7.1, bulkW: 0.78, bulkH: 0.70, bulkY: 0.48 });

    // 5. IRL F-15E "STRIKE EAGLE"
    } else if (planeId === "f15e") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 10.95, 0.30, 0.04, 0.05, 0.05, 0.25],
        [  8.40, 0.36, 0.68, 0.52, 0.50, 0.25],
        [  6.10, 0.46, 0.96, 0.68, 0.62, 0.35],
        [  3.20, 0.46, 1.68, 0.78, 0.66, 0.55],
        [ -1.60, 0.46, 1.72, 0.76, 0.64, 0.55],
        [ -6.80, 0.44, 1.48, 0.62, 0.54, 0.50],
        [ -7.70, 0.42, 1.24, 0.52, 0.46, 0.45]
      ], 24, matBody, { zF: 6.85, zR: 2.85, yFloor: 0.44, halfW: 0.66 }));
      const noseSpike = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.95, 6), matChrome);
      noseSpike.rotation.x = Math.PI * 0.5; noseSpike.position.set(0, 0.30, 11.42); exteriorGroup.add(noseSpike);
      exteriorGroup.add(this._makeSculptedCanopy(7.15, 2.55, 0.96, 0.68, 0.74, matGlass, matAcc, 2));
      addDetailedCockpit(5.35, 0.84, true, "tandem");
      addDorsalAirbrake(0, 1.22, -1.6, 1.12, 2.45);
      for (const s of [-1, 1]) {
        const intake = this._makeLoftedFuselage([
          [ 4.45, 0.34, 0.52, 0.46, 0.44, 0.85],
          [ 1.20, 0.38, 0.58, 0.50, 0.46, 0.70],
          [-6.80, 0.38, 0.52, 0.48, 0.46, 0.35]
        ], 16, matBodyAlt);
        intake.position.x = s * 1.18; exteriorGroup.add(intake);
        const w = this._makeExtrudedWing(4.65, 1.35, 5.25, 2.55, 0.18, matBody);
        w.scale.x = s; w.position.set(s * 1.55, 0.54, 0.25); exteriorGroup.add(w);
        const ail = addWingTrailingSurface(s * 1.55, 0.63, 0.25, s, 4.65, 1.35, 5.25, 2.55, 0.48, 0.92, 0.46, 0.09, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const vFin = this._makeExtrudedTailFin(2.55, 0.98, 3.25, 1.25, 0.16, matBody);
        vFin.position.set(s * 1.48, 0.88, -6.35); exteriorGroup.add(vFin);
        const rud = addFinTrailingRudder(s * 1.48, 0.88, -6.35, 2.55, 0.98, 3.25, 1.25, 0.54, 0.12, matAcc);
        rudders.push(rud);
        const hSt = this._makeExtrudedWing(2.15, 0.85, 2.75, 1.15, 0.13, matBodyAlt);
        hSt.scale.x = s; hSt.position.set(s * 1.48, 0.44, -6.45); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(s * 1.48, 0.50, -6.45, s, 2.15, 0.85, 2.75, 1.15, 0.12, 0.92, 0.42, 0.08, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
        addUnderwingMissile(s * 4.45, 0.18, -1.05, "aam");
        addUnderwingMissile(s * 3.15, 0.16, -0.45, "agm");
        addJetNozzle(s * 0.88, 0.40, -7.65, 0.48, 3.9, 0xff7b1a, 0x93c5fd);
      }
      addOleoGear( 0.0, -0.22,  6.45, 1.72, 0.34, false, "nose");
      addOleoGear( 2.2, -0.20, -1.10, 1.74, 0.42, false, "left");
      addOleoGear(-2.2, -0.20, -1.10, 1.74, 0.42, false, "right");
      addNavLights(6.85, 0.58, -2.35, -7.95, 4.15, 11.0, 0.25);
      addInternalXrayModules({ engType: "afterburner", twinEng: true, engX: 0.88, engR: 0.44, engLen: 6.1, engY: 0.40, engZ: -3.55, fuelW: 1.95, fuelH: 0.48, fuelL: 5.2, fuelY: 0.46, fuelZ: 0.25, wingFuelSpan: 3.4, wing: { x0: 1.55, y: 0.62, z: 0.25, rootChord: 4.65, tipChord: 1.35, span: 5.25, sweep: 2.55 }, tailFin: { twin: true, x: 1.48, y: 0.88, z: -6.35, h: 3.25, sweep: 1.25 }, sensorType: "cft_custom", radarZ: 9.2, radarY: 0.34, cannon: { x: -1.18, y: 0.46, z: 2.35, len: 1.85, twin: false }, noseZ: 9.4, tailZ: -7.3, bulkW: 1.42, bulkH: 0.62, bulkY: 0.46 });

    // 6. IRL SU-34 "FULLBACK"
    } else if (planeId === "su34") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 12.25, 0.38, 0.08, 0.05, 0.05, 0.95],
        [ 10.45, 0.40, 0.96, 0.34, 0.28, 0.92],
        [  8.40, 0.48, 1.28, 0.64, 0.52, 0.82],
        [  5.80, 0.56, 1.48, 0.98, 0.66, 0.65],
        [  2.40, 0.54, 1.88, 0.92, 0.72, 0.55],
        [ -2.20, 0.50, 1.92, 0.82, 0.70, 0.50],
        [ -6.80, 0.46, 1.56, 0.64, 0.56, 0.45],
        [ -8.20, 0.48, 0.54, 0.46, 0.42, 0.25],
        [-11.85, 0.52, 0.36, 0.34, 0.34, 0.15],
        [-12.60, 0.52, 0.10, 0.12, 0.12, 0.10]
      ], 26, matBody, { zF: 7.95, zR: 4.55, yFloor: 0.48, halfW: 0.96 }));
      exteriorGroup.add(this._makeSculptedCanopy(8.25, 4.15, 1.18, 1.02, 0.72, matGlass, matAcc, 2));
      addDetailedCockpit(6.45, 0.94, true, "side");
      addDorsalAirbrake(0, 1.38, 0.6, 1.28, 2.35);
      for (const s of [-1, 1]) {
        const nac = this._makeLoftedFuselage([
          [ 2.90, -0.04, 0.50, 0.42, 0.42, 0.70],
          [-1.50,  0.04, 0.58, 0.52, 0.48, 0.40],
          [-7.80,  0.22, 0.52, 0.50, 0.48, 0.15]
        ], 16, matBodyAlt);
        nac.position.x = s * 1.24; nac.userData.thermalHot = true; exteriorGroup.add(nac);
        const canard = this._makeExtrudedWing(1.45, 0.48, 2.15, 0.65, 0.12, matBodyAlt);
        canard.scale.x = s; canard.position.set(s * 1.48, 0.58, 4.85); exteriorGroup.add(canard);
        elevators.push({ mesh: canard, isCanard: true });
        const w = this._makeExtrudedWing(4.95, 1.32, 5.75, 2.95, 0.20, matBody);
        w.scale.x = s; w.position.set(s * 1.72, 0.52, 0.55); exteriorGroup.add(w);
        const ecmPod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.85, 8), matAcc);
        ecmPod.rotation.x = Math.PI * 0.5; ecmPod.position.set(s * 7.45, 0.52, -2.55); exteriorGroup.add(ecmPod);
        const ail = addWingTrailingSurface(s * 1.72, 0.62, 0.55, s, 4.95, 1.32, 5.75, 2.95, 0.48, 0.92, 0.46, 0.09, matAcc);
        ailerons.push({ mesh: ail, side: s });
        const vFin = this._makeExtrudedTailFin(2.85, 1.05, 3.45, 1.45, 0.18, matBody);
        vFin.position.set(s * 1.65, 0.85, -6.75); exteriorGroup.add(vFin);
        const rud = addFinTrailingRudder(s * 1.65, 0.85, -6.75, 2.85, 1.05, 3.45, 1.45, 0.54, 0.13, matAcc);
        rudders.push(rud);
        const hSt = this._makeExtrudedWing(2.25, 0.88, 2.95, 1.25, 0.14, matBodyAlt);
        hSt.scale.x = s; hSt.position.set(s * 1.65, 0.42, -6.95); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(s * 1.65, 0.48, -6.95, s, 2.25, 0.88, 2.95, 1.25, 0.10, 0.92, 0.42, 0.09, matAcc);
        elevators.push({ mesh: elev, isCanard: false });
        addUnderwingMissile(s * 5.25, 0.14, -1.45, "aam");
        addUnderwingMissile(s * 3.75, 0.12, -0.75, "agm");
        addUnderwingMissile(s * 2.55, 0.10, -0.15, "agm");
        addJetNozzle(s * 1.24, 0.22, -8.15, 0.52, 4.2, 0xff7b1a, 0x93c5fd);
      }
      addOleoGear( 0.0, -0.26,  7.45, 1.82, 0.36, true, "nose");
      addOleoGear( 2.4, -0.24, -1.25, 1.84, 0.44, true, "left");
      addOleoGear(-2.4, -0.24, -1.25, 1.84, 0.44, true, "right");
      addNavLights(7.45, 0.56, -2.55, -12.6, 0.65, 12.25, 0.38);
      addInternalXrayModules({ engType: "afterburner", twinEng: true, engX: 1.24, engR: 0.46, engLen: 6.6, engY: 0.16, engZ: -3.5, fuelW: 2.15, fuelH: 0.56, fuelL: 6.0, fuelY: 0.54, fuelZ: 0.2, wingFuelSpan: 3.8, wing: { x0: 1.72, y: 0.60, z: 0.55, rootChord: 4.95, tipChord: 1.32, span: 5.75, sweep: 2.95 }, tailFin: { twin: true, x: 1.65, y: 0.85, z: -6.75, h: 3.45, sweep: 1.45 }, sensorType: "su34_custom", radarZ: 10.6, radarY: 0.42, cannon: { x: -1.16, y: 0.46, z: 4.45, len: 1.75, twin: false }, noseZ: 10.8, tailZ: -11.4, bulkW: 1.58, bulkH: 0.68, bulkY: 0.52 });

    // 7. EINHEIT-SKY "FALKE-140" STEALTH VTOL STRIKE FIGHTER
    } else if (planeId === "falke140") {
      exteriorGroup.add(this._makeLoftedFuselage([
        [ 11.20, 0.38, 0.04, 0.04, 0.04, 0.95],
        [  8.60, 0.42, 0.78, 0.44, 0.36, 0.90],
        [  5.80, 0.48, 1.28, 0.64, 0.52, 0.85],
        [  2.40, 0.46, 1.72, 0.74, 0.58, 0.82],
        [ -2.20, 0.44, 1.76, 0.70, 0.56, 0.80],
        [ -6.65, 0.40, 1.46, 0.54, 0.46, 0.78]
      ], 24, matBody, { zF: 6.05, zR: 2.65, yFloor: 0.46, halfW: 0.62 }));
      const noseTip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.90, 6), matChrome);
      noseTip.rotation.x = Math.PI * 0.5; noseTip.position.set(0, 0.38, 11.65); exteriorGroup.add(noseTip);
      exteriorGroup.add(this._makeSculptedCanopy(6.35, 2.35, 0.98, 0.64, 0.64, matGlass, matAcc, 2));
      addDetailedCockpit(4.25, 0.88, true, "single");
      const fanBay = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.25, 16), matDark);
      fanBay.position.set(0, 1.06, 1.05); exteriorGroup.add(fanBay);
      const fanDoor = new THREE.Group();
      fanDoor.position.set(0, 1.16, 2.05);
      const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.10, 2.05), matBodyAlt);
      doorMesh.position.z = -1.02; fanDoor.add(doorMesh);
      exteriorGroup.add(fanDoor); vtolDoors.push(fanDoor);
      addDorsalAirbrake(0, 1.16, -2.6, 1.25, 2.4);
      const matCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      for (const s of [-1, 1]) {
        const gStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 10.6), matCyan);
        gStrip.position.set(s * 1.56, 0.62, -0.5); exteriorGroup.add(gStrip);
        const dsi = this._makeLoftedFuselage([
          [ 4.10, 0.36, 0.42, 0.44, 0.38, 0.90],
          [ 1.40, 0.38, 0.48, 0.48, 0.42, 0.85],
          [-2.20, 0.38, 0.38, 0.42, 0.36, 0.80]
        ], 14, matBodyAlt);
        dsi.position.x = s * 1.58; exteriorGroup.add(dsi);
        const w = this._makeExtrudedWing(5.2, 1.35, 5.45, 3.25, 0.20, matBody);
        w.scale.x = s; w.position.set(s * 1.45, 0.44, 0.35); exteriorGroup.add(w);
        const canard = this._makeExtrudedWing(1.35, 0.45, 2.05, 0.55, 0.12, matBodyAlt);
        canard.scale.x = s; canard.position.set(s * 1.25, 0.54, 4.95); exteriorGroup.add(canard);
        elevators.push({ mesh: canard, isCanard: true });
        const elv = addWingTrailingSurface(s * 1.45, 0.54, 0.35, s, 5.2, 1.35, 5.45, 3.25, 0.45, 0.94, 0.48, 0.09, matBodyAlt);
        ailerons.push({ mesh: elv, side: s });
        const vFin = this._makeExtrudedTailFin(2.65, 1.05, 3.15, 1.55, 0.16, matBody);
        vFin.position.set(s * 1.35, 0.85, -5.45); vFin.rotation.z = -s * 0.40; exteriorGroup.add(vFin);
        const rud = addFinTrailingRudder(s * 1.35, 0.85, -5.45, 2.65, 1.05, 3.15, 1.55, 0.52, 0.13, matAcc, -s * 0.40);
        rudders.push(rud);
        addUnderwingMissile(s * 3.85, 0.04, -1.15, "aam");
        addUnderwingMissile(s * 2.55, 0.02, -0.55, "agm");
        const nozPiv = new THREE.Group();
        nozPiv.position.set(s * 0.86, 0.34, -6.75);
        const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.44, 1.25, 12), matTi);
        noz.rotation.x = Math.PI * 0.5; noz.userData.thermalHot = true; nozPiv.add(noz);
        const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.48, 4.1, 10), new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.set(0, 0, -2.25); coneOut.userData.isAfterburner = true; nozPiv.add(coneOut);
        const coneIn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.6, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.set(0, 0, -1.55); coneIn.userData.isAfterburner = true; nozPiv.add(coneIn);
        exteriorGroup.add(nozPiv); vtolNozzles.push(nozPiv); afterburners.push(coneOut, coneIn);
      }
      addOleoGear( 0.0, -0.24,  5.8, 1.68, 0.34, false, "nose");
      addOleoGear( 2.2, -0.22, -1.2, 1.70, 0.42, false, "left");
      addOleoGear(-2.2, -0.22, -1.2, 1.70, 0.42, false, "right");
      addNavLights(6.95, 0.52, -2.85, -7.55, 3.35, 11.4, 0.1);
      addInternalXrayModules({ engType: "vtol", twinEng: true, engX: 0.86, engR: 0.44, engLen: 5.6, engY: 0.36, engZ: -3.15, fuelW: 1.92, fuelH: 0.48, fuelL: 4.4, fuelY: 0.38, fuelZ: -0.8, wingFuelSpan: 3.5, wing: { x0: 1.45, y: 0.52, z: 0.35, rootChord: 5.2, tipChord: 1.35, span: 5.45, sweep: 3.25 }, tailFin: { twin: true, x: 1.35, y: 0.85, z: -5.45, h: 3.15, sweep: 1.55, cant: 0.40 }, sensorType: "aesa", radarZ: 9.2, radarY: 0.40, cannon: { x: -0.82, y: 0.24, z: 3.35, len: 1.75, twin: false }, noseZ: 9.6, tailZ: -6.4, bulkW: 1.46, bulkH: 0.56, bulkY: 0.45 });

    // 8. DEV-EXCLUSIVE: MEHRZWECKBOMBER F-205 E "EDELKLINGE"
    } else if (planeId === "f205e") {
      const matStealth   = new THREE.MeshStandardMaterial({ color: 0x191d24, roughness: 0.56, metalness: 0.42 });
      const matStealthDk = new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.62, metalness: 0.52 });
      const matOrangeRim = new THREE.MeshBasicMaterial({ color: 0xff621a });
      const matTailTex   = new THREE.MeshStandardMaterial({
        map: this._getEdelklingeTailTex(), transparent: true, alphaTest: 0.05,
        roughness: 0.44, metalness: 0.35, polygonOffset: true, polygonOffsetFactor: -2
      });

      exteriorGroup.add(this._makeLoftedFuselage([
        [ 13.40, 0.24, 0.03, 0.03, 0.03, 1.00],
        [ 11.10, 0.30, 0.68, 0.34, 0.28, 0.96],
        [  8.60, 0.40, 1.24, 0.56, 0.44, 0.94],
        [  5.40, 0.48, 2.05, 0.74, 0.56, 0.90],
        [  1.20, 0.48, 2.48, 0.84, 0.60, 0.88],
        [ -3.80, 0.46, 2.38, 0.82, 0.56, 0.86],
        [ -8.20, 0.42, 1.98, 0.66, 0.46, 0.82],
        [ -9.40, 0.40, 1.56, 0.48, 0.38, 0.80]
      ], 26, matStealth, { zF: 8.15, zR: 4.25, yFloor: 0.46, halfW: 0.68 }));

      exteriorGroup.add(this._makeSculptedCanopy(8.45, 3.85, 0.92, 0.72, 0.78, matGlass, matOrangeRim, 2));
      addDetailedCockpit(6.25, 0.88, true, "single");

      exteriorGroup.add(this._makeLoftedFuselage([
        [ 4.10, 1.18, 0.34, 0.36, 0.16, 0.95],
        [-0.80, 1.30, 0.42, 0.48, 0.18, 0.98],
        [-6.60, 1.14, 0.32, 0.36, 0.16, 0.95],
        [-9.20, 0.82, 0.14, 0.16, 0.12, 0.90]
      ], 14, matStealthDk));
      addDorsalAirbrake(0, 1.58, -1.8, 1.15, 2.45);

      const fanDoor = new THREE.Group();
      fanDoor.position.set(0, 1.32, 2.55);
      const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 1.95), matStealthDk);
      doorMesh.position.z = -0.98; fanDoor.add(doorMesh);
      exteriorGroup.add(fanDoor); vtolDoors.push(fanDoor);

      for (const s of [-1, 1]) {
        const intake = this._makeLoftedFuselage([
          [ 5.65, 0.34, 0.56, 0.46, 0.44, 0.95],
          [ 2.60, 0.46, 0.64, 0.54, 0.46, 0.90],
          [-2.00, 0.52, 0.62, 0.56, 0.44, 0.85]
        ], 16, matStealthDk);
        intake.position.x = s * 1.56; exteriorGroup.add(intake);
        const intakeLip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 0.12), matDark);
        intakeLip.position.set(s * 1.56, 0.34, 5.66); intakeLip.rotation.y = s * 0.28; exteriorGroup.add(intakeLip);

        const hump = this._makeLoftedFuselage([
          [ 2.80, 0.98, 0.56, 0.44, 0.25, 0.55],
          [-1.80, 1.06, 0.74, 0.62, 0.30, 0.45],
          [-6.80, 0.96, 0.72, 0.58, 0.32, 0.40],
          [-9.35, 0.68, 0.58, 0.52, 0.42, 0.30]
        ], 18, matStealth);
        hump.position.x = s * 1.18; hump.userData.thermalHot = true; exteriorGroup.add(hump);

        const w = this._makeExtrudedWing(5.65, 1.38, 6.25, 3.35, 0.20, matStealth);
        w.scale.x = s; w.position.set(s * 1.95, 0.46, 0.85); exteriorGroup.add(w);
        const ail = addWingTrailingSurface(s * 1.95, 0.56, 0.85, s, 5.65, 1.38, 6.25, 3.35, 0.44, 0.92, 0.52, 0.09, matStealthDk);
        ailerons.push({ mesh: ail, side: s });

        const tipPod = this._makeLoftedFuselage([
          [-0.85, 0.48, 0.04, 0.05, 0.05, 0.95],
          [-2.35, 0.48, 0.22, 0.20, 0.16, 0.95],
          [-4.20, 0.48, 0.18, 0.16, 0.14, 0.95],
          [-5.15, 0.48, 0.04, 0.04, 0.04, 0.95]
        ], 12, matStealthDk);
        tipPod.position.x = s * 8.22; exteriorGroup.add(tipPod);
        const tipBlade = this._makeExtrudedTailFin(1.85, 0.45, 0.75, 0.85, 0.06, matStealthDk);
        tipBlade.position.set(s * 8.22, 0.56, -2.95); tipBlade.rotation.z = -s * 0.52; exteriorGroup.add(tipBlade);

        for (const [px, pz, scaleP] of [[3.35, 0.25, 1.05], [5.05, -0.55, 0.92]]) {
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 1.55), matStealthDk);
          pylon.position.set(s * px, 0.22, pz); exteriorGroup.add(pylon);
          const strikePod = this._makeLoftedFuselage([
            [pz + 2.45 * scaleP, -0.18, 0.03, 0.03, 0.03, 0.7],
            [pz + 0.95 * scaleP, -0.18, 0.34 * scaleP, 0.34 * scaleP, 0.34 * scaleP, 0.4],
            [pz - 1.55 * scaleP, -0.18, 0.32 * scaleP, 0.32 * scaleP, 0.32 * scaleP, 0.4],
            [pz - 2.65 * scaleP, -0.18, 0.06, 0.06, 0.06, 0.7]
          ], 14, matStealthDk);
          strikePod.position.x = s * px; exteriorGroup.add(strikePod);
        }

        const vFin = this._makeExtrudedTailFin(3.15, 1.15, 4.15, 1.95, 0.16, matStealth);
        vFin.position.set(s * 1.92, 0.92, -6.35); vFin.rotation.z = -s * 0.36; exteriorGroup.add(vFin);
        // v21.2 Parent Edelklinge sword insignia directly onto both faces of vFin so it sits 100% flush with the canted V-tail!
        const decOut = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 2.05), matTailTex);
        decOut.position.set(s * 0.132, 1.85, -0.46);
        decOut.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        vFin.add(decOut);
        const decIn = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 2.05), matTailTex);
        decIn.position.set(-s * 0.132, 1.85, -0.46);
        decIn.rotation.y = s > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        vFin.add(decIn);
        const rud = addFinTrailingRudder(s * 1.92, 0.92, -6.35, 3.15, 1.15, 4.15, 1.95, 0.55, 0.13, matStealthDk, -s * 0.36);
        rudders.push(rud);

        const hSt = this._makeExtrudedWing(2.45, 0.92, 3.35, 1.45, 0.14, matStealth);
        hSt.scale.x = s; hSt.position.set(s * 1.85, 0.44, -7.25); exteriorGroup.add(hSt);
        const elev = addWingTrailingSurface(s * 1.85, 0.50, -7.25, s, 2.45, 0.92, 3.35, 1.45, 0.12, 0.92, 0.44, 0.08, matStealthDk);
        elevators.push({ mesh: elev, isCanard: false });

        const nozPiv = new THREE.Group();
        nozPiv.position.set(s * 1.18, 0.68, -9.45);
        const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.52, 1.55, 14), matTi);
        noz.rotation.x = Math.PI * 0.5; noz.userData.thermalHot = true; nozPiv.add(noz);
        const petalRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.08, 8, 16), matOrangeRim);
        petalRing.position.z = -0.68; nozPiv.add(petalRing);
        const coneOut = new THREE.Mesh(new THREE.ConeGeometry(0.58, 5.4, 12), new THREE.MeshBasicMaterial({ color: 0xff5a14, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneOut.rotation.x = -Math.PI * 0.5; coneOut.position.set(0, 0, -2.95); coneOut.userData.isAfterburner = true; nozPiv.add(coneOut);
        const coneIn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.4, 10), new THREE.MeshBasicMaterial({ color: 0xffe082, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false }));
        coneIn.rotation.x = -Math.PI * 0.5; coneIn.position.set(0, 0, -2.05); coneIn.userData.isAfterburner = true; nozPiv.add(coneIn);
        exteriorGroup.add(nozPiv); vtolNozzles.push(nozPiv); afterburners.push(coneOut, coneIn);
      }

      addOleoGear( 0.0, -0.22,  7.45, 1.72, 0.36, true, "nose");
      addOleoGear( 2.6, -0.20, -1.55, 1.74, 0.44, true, "left");
      addOleoGear(-2.6, -0.20, -1.55, 1.74, 0.44, true, "right");
      addNavLights(8.25, 0.50, -3.15, -9.65, 4.95, 13.4, 0.24);
      addInternalXrayModules({ engType: "vtol", twinEng: true, engX: 1.18, engR: 0.54, engLen: 7.4, engY: 0.68, engZ: -4.2, fuelW: 2.45, fuelH: 0.54, fuelL: 5.8, fuelY: 0.44, fuelZ: -0.2, wingFuelSpan: 4.2, wing: { x0: 1.95, y: 0.54, z: 0.85, rootChord: 5.65, tipChord: 1.38, span: 6.25, sweep: 3.35 }, tailFin: { twin: true, x: 1.92, y: 0.92, z: -6.35, h: 4.15, sweep: 1.95, cant: 0.36 }, sensorType: "aesa", radarZ: 11.2, radarY: 0.30, cannon: { x: -0.96, y: 0.26, z: 4.55, len: 1.95, twin: false }, noseZ: 11.6, tailZ: -8.9, bulkW: 1.95, bulkH: 0.64, bulkY: 0.48 });
    }

    // v21.2 COLLECT ALL WING-MOUNTED PARTS (wings, ailerons, pylons, missiles, pods, fuel tanks, struts, floats, wingtip nav lights!)
    // AND TAIL FIN/RUDDER PARTS so losing a wing or tail leaves ZERO floating stores/tips/lights!
    const wingMeshesL = [...xrayWingL], wingMeshesR = [...xrayWingR], tailMeshes = [...xrayTail];
    const seenWing = new Set();
    let wingRootX = 1.65, wingAvgY = 0.4, wingAvgZ = 0.2;
    let wingCount = 0;
    exteriorGroup.updateMatrixWorld(true);
    const tmpBox = new THREE.Box3();
    const tmpCtr = new THREE.Vector3();
    const excludeSet = new Set([gearGroup, ...vtolNozzles, ...vtolDoors]);

    // Pass 1: Explicit main wings & ailerons
    exteriorGroup.traverse((o) => {
      if (o.isMesh && o.userData && o.userData.isExtrudedWing && o.position.z > -4.0 && o.position.z < 4.0) {
        if (o.scale.x > 0) { wingMeshesL.push(o); seenWing.add(o); }
        else if (o.scale.x < 0) { wingMeshesR.push(o); seenWing.add(o); }
        wingRootX = Math.min(wingRootX, Math.max(0.85, Math.abs(o.position.x)));
        wingAvgY = (wingAvgY * wingCount + o.position.y) / (wingCount + 1);
        wingAvgZ = (wingAvgZ * wingCount + o.position.z) / (wingCount + 1);
        wingCount++;
      }
      if (o.isMesh && o.userData && o.userData.isExtrudedTailFin && o.position.z < -3.5) {
        tailMeshes.push(o);
      }
    });
    for (let k = 0; k < ailerons.length; k++) {
      if (ailerons[k].side > 0) { wingMeshesL.push(ailerons[k].mesh); seenWing.add(ailerons[k].mesh); }
      else if (ailerons[k].side < 0) { wingMeshesR.push(ailerons[k].mesh); seenWing.add(ailerons[k].mesh); }
    }
    for (let k = 0; k < rudders.length; k++) tailMeshes.push(rudders[k]);
    if (navLightsGroup.userData.wingLightL) wingMeshesL.push(navLightsGroup.userData.wingLightL);
    if (navLightsGroup.userData.wingLightR) wingMeshesR.push(navLightsGroup.userData.wingLightR);

    // Pass 2: Catch EVERY pylon, missile, strike pod, wingtip pod/blade, drop fuel tank, roundel, biplane strut, & float mounted on either wing!
    const attachMinX = Math.max(1.88, wingRootX + 0.35);
    for (let ci = 0; ci < exteriorGroup.children.length; ci++) {
      const ch = exteriorGroup.children[ci];
      if (!ch || seenWing.has(ch) || excludeSet.has(ch) || tailMeshes.includes(ch)) continue;
      if (ch.userData && ch.userData.thermalHot) continue; // Keep fuselage engine nacelles/humps attached!
      tmpBox.setFromObject(ch);
      if (tmpBox.isEmpty()) continue;
      tmpBox.getCenter(tmpCtr);
      // Must be strictly out on the left or right wing (not fuselage, not rear tail/stabilizer!)
      if (tmpCtr.z > -5.4 && tmpCtr.z < 4.5 && Math.abs(tmpCtr.x) >= attachMinX) {
        if (tmpCtr.x > 0) { wingMeshesL.push(ch); seenWing.add(ch); }
        else { wingMeshesR.push(ch); seenWing.add(ch); }
      }
    }

    // v21.2 EXTERIOR VISIBLE DAMAGE DECALS (Scorch marks, bullet scars, dented metal plates & jagged torn wing/tail stubs!)
    const dmgScorchMat = new THREE.MeshStandardMaterial({
      map: this._getDamageScorchTex(), transparent: true, alphaTest: 0.04,
      roughness: 0.92, metalness: 0.25, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false
    });
    const matCharJagged = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.92, metalness: 0.45 });
    const matTornSpar   = new THREE.MeshStandardMaterial({ color: 0x7a8590, roughness: 0.55, metalness: 0.80 });
    const buildJaggedStub = (sideSign) => {
      const g = new THREE.Group();
      g.position.set(sideSign * (wingRootX + 0.25), wingAvgY, wingAvgZ);
      // Twisted blackened wing-root rib + snapped main spar + jagged torn skin shards
      const rootCap = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.26, 2.35), matCharJagged);
      g.add(rootCap);
      const spar1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.10, 0.16), matTornSpar);
      spar1.position.set(sideSign * 0.42, 0.02, 0.35); spar1.rotation.set(0.18, sideSign * 0.22, -sideSign * 0.28);
      g.add(spar1);
      const spar2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.14), matTornSpar);
      spar2.position.set(sideSign * 0.32, -0.05, -0.45); spar2.rotation.set(-0.24, -sideSign * 0.16, sideSign * 0.22);
      g.add(spar2);
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 4), matCharJagged);
      shard.rotation.z = -sideSign * Math.PI * 0.46; shard.position.set(sideSign * 0.38, 0.06, -0.05);
      g.add(shard);
      const burn = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.1), dmgScorchMat);
      burn.rotation.x = -Math.PI * 0.5; burn.position.set(-sideSign * 0.15, 0.22, 0);
      g.add(burn);
      g.visible = false;
      exteriorGroup.add(g);
      return g;
    };
    const buildFlushDecal = (x, y, z, w, h, rx, ry, rz) => {
      const g = new THREE.Group();
      const dec = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dmgScorchMat);
      dec.rotation.set(rx, ry, rz);
      g.add(dec);
      g.position.set(x, y, z);
      g.visible = false;
      exteriorGroup.add(g);
      return g;
    };

    // v21.2 GEOMETRY-FITTED WING DAMAGE DECALS: Sample actual wing mesh vertices at 32%-58% span so decals sit
    // dead-center INSIDE the swept/delta/straight wing skin — NEVER hanging off leading or trailing edges!
    const buildWingFittedDecal = (wingMesh, sideSign) => {
      const g = new THREE.Group();
      if (wingMesh && wingMesh.geometry && wingMesh.geometry.attributes && wingMesh.geometry.attributes.position) {
        wingMesh.updateMatrixWorld(true);
        const pa = wingMesh.geometry.attributes.position;
        const vTmp = new THREE.Vector3();
        let minAbsX = Infinity, maxAbsX = -Infinity;
        for (let vi = 0; vi < pa.count; vi++) {
          vTmp.fromBufferAttribute(pa, vi).applyMatrix4(wingMesh.matrix);
          const ax = Math.abs(vTmp.x);
          if (ax < minAbsX) minAbsX = ax;
          if (ax > maxAbsX) maxAbsX = ax;
        }
        const spanW = Math.max(1.0, maxAbsX - minAbsX);
        const bandLo = minAbsX + spanW * 0.24;
        const bandHi = minAbsX + spanW * 0.56;
        let zMin = Infinity, zMax = -Infinity, yMax = -Infinity, yMin = Infinity, xSum = 0, xCnt = 0;
        for (let vi = 0; vi < pa.count; vi++) {
          vTmp.fromBufferAttribute(pa, vi).applyMatrix4(wingMesh.matrix);
          const ax = Math.abs(vTmp.x);
          if (ax >= bandLo && ax <= bandHi) {
            if (vTmp.z < zMin) zMin = vTmp.z;
            if (vTmp.z > zMax) zMax = vTmp.z;
            if (vTmp.y > yMax) yMax = vTmp.y;
            if (vTmp.y < yMin) yMin = vTmp.y;
            xSum += vTmp.x; xCnt++;
          }
        }
        if (xCnt > 0 && isFinite(zMin) && isFinite(zMax)) {
          const cxW = xSum / xCnt;
          const czW = (zMin + zMax) * 0.5;
          const chord = Math.max(0.6, zMax - zMin);
          const dw = Math.min(spanW * 0.30, chord * 0.72);
          const dh = Math.min(chord * 0.56, 2.2);
          const topDec = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), dmgScorchMat);
          topDec.rotation.x = -Math.PI * 0.5;
          topDec.position.set(cxW, yMax + 0.025, czW);
          g.add(topDec);
          const botDec = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), dmgScorchMat);
          botDec.rotation.x = Math.PI * 0.5;
          botDec.position.set(cxW, yMin - 0.025, czW);
          g.add(botDec);
        }
      }
      g.visible = false;
      exteriorGroup.add(g);
      return g;
    };

    // Sample actual central fuselage surface height along Z so fuselage/engine/tail scorch marks sit 100% flush!
    const mainFuseMesh = exteriorGroup.children.find((ch) => ch && ch.isMesh && ch.geometry && ch.geometry.attributes && ch.geometry.attributes.position && !ch.userData.isExtrudedWing);
    const sampleFuseSurface = (zTarget, halfBand = 1.6) => {
      let yTop = wingAvgY + 0.55, xMax = 0.85;
      if (mainFuseMesh) {
        mainFuseMesh.updateMatrixWorld(true);
        const pa = mainFuseMesh.geometry.attributes.position;
        const vTmp = new THREE.Vector3();
        let bestY = -Infinity, bestX = 0;
        for (let vi = 0; vi < pa.count; vi++) {
          vTmp.fromBufferAttribute(pa, vi).applyMatrix4(mainFuseMesh.matrix);
          if (Math.abs(vTmp.z - zTarget) <= halfBand) {
            if (Math.abs(vTmp.x) < 0.75 && vTmp.y > bestY) bestY = vTmp.y;
            if (Math.abs(vTmp.x) > bestX) bestX = Math.abs(vTmp.x);
          }
        }
        if (isFinite(bestY)) yTop = bestY + 0.03;
        if (bestX > 0.25) xMax = bestX;
      }
      return { yTop, xMax };
    };

    const halfLn = Math.max(4.5, (sp.length || 14) * 0.5);
    const isSingleProp = (planeId === "an2" || planeId === "pelikan");
    const fMid  = sampleFuseSurface(0.0, 1.8);
    const fEng  = sampleFuseSurface(isSingleProp ? halfLn * 0.42 : -halfLn * 0.34, 1.8);
    const fTail = sampleFuseSurface(-halfLn * 0.62, 1.6);
    const engOffX = isSingleProp ? 0.0 : Math.min(0.85, fEng.xMax * 0.45);
    const damageVisuals = {
      wingLStub: buildJaggedStub(1),
      wingRStub: buildJaggedStub(-1),
      wingLDmg:  buildWingFittedDecal(wingMeshesL[0], 1),
      wingRDmg:  buildWingFittedDecal(wingMeshesR[0], -1),
      engLDmg:   buildFlushDecal( engOffX, fEng.yTop, isSingleProp ? halfLn * 0.42 : -halfLn * 0.34, Math.min(1.25, fEng.xMax * 0.85), 1.65, -Math.PI * 0.5, 0, 0),
      engRDmg:   buildFlushDecal(-engOffX, fEng.yTop, -halfLn * 0.34, Math.min(1.25, fEng.xMax * 0.85), 1.65, -Math.PI * 0.5, 0, 0),
      fuseDmg:   buildFlushDecal(0.0, fMid.yTop, 0.0, Math.min(1.35, fMid.xMax * 0.90), 1.85, -Math.PI * 0.5, 0, 0.10),
      tailDmg:   buildFlushDecal(0.0, fTail.yTop, -halfLn * 0.62, Math.min(1.05, fTail.xMax * 0.85), 1.55, -Math.PI * 0.5, 0, 0)
    };

    root.userData = {
      exteriorGroup, internalGroup, props, afterburners, vtolNozzles, vtolDoors,
      ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals,
      xrayRotors, xrayLiftFans, xrayHotCores, gearGroup, navLightsGroup,
      pilotBodyMeshes, cockpitRig, cockpitEye, cockpitTier, moduleXrayMats,
      wingMeshesL, wingMeshesR, tailMeshes, damageVisuals,
      canopyGlassMat: matGlass,
      canopyBaseOpacity: matGlass.opacity,
      gunMuzzles
    };
    return root;
  }
});
