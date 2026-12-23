// ============================================================================
// KRASNO-KAMENKA — PROJECT 903 "LUN" EKRANOPLAN ("CASPIAN SEA MONSTER")
// Museum-grade 1:1 73.8m × 44.0m Soviet Naval Aviation WIG Missile Vessel:
//  • 8× Nose-Mounted NK-87 Turbofans on forward canard pylon (spinning fans + exhaust glow)
//  • 6× Dorsal P-270 "Moskit" (SS-N-22 Sunburn) Supersonic Anti-Ship Missile Launch Tubes
//  • 44m Wide-Chord Ground-Effect Wing with downturned wingtip hydro-ski endplates
//  • 19.2m Swept T-Tail with Polosa surface-search radome & 2× Twin 23mm GSh-23L Turrets
//  • Glazed Soviet Flight Deck Cockpit (yoke, 8-lever throttle quadrant, glowing gauges)
//  • Full Animated 3D Cutaway X-Ray (8 turbine cores, 6 internal Moskits, 5 hull bays)
// ============================================================================
Object.assign(KK.BoatManager.prototype, {
  _buildLunEkranoplanMesh() {
    const grp = new THREE.Group();
    const exteriorGroup = new THREE.Group();
    const internalGroup = new THREE.Group();
    internalGroup.visible = false;
    const navLightsGroup = new THREE.Group();

    const fans = [];
    const radars = [];
    const lunAfterburners = [];
    const deckGuns = [];
    let helmWheel = null;
    let helmLever = null;

    // Materials — Authentic Soviet Naval Aviation Caspian Flotilla palette
    const matHullBlue  = new THREE.MeshStandardMaterial({ color: 0x5c6e7e, roughness: 0.56, metalness: 0.34 });
    const matHullLight = new THREE.MeshStandardMaterial({ color: 0x8697a6, roughness: 0.50, metalness: 0.32 });
    const matHullDark  = new THREE.MeshStandardMaterial({ color: 0x2a333c, roughness: 0.68, metalness: 0.42 });
    const matBootRed   = new THREE.MeshStandardMaterial({ color: 0x7a2320, roughness: 0.72, metalness: 0.22 });
    const matTubeSteel = new THREE.MeshStandardMaterial({ color: 0x455360, roughness: 0.48, metalness: 0.52 });
    const matTiHot     = new THREE.MeshStandardMaterial({ color: 0x6b6f75, roughness: 0.36, metalness: 0.78 });
    const matChrome    = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, roughness: 0.20, metalness: 0.88 });
    const matRadome    = new THREE.MeshStandardMaterial({ color: 0xd9dee3, roughness: 0.42, metalness: 0.14 });
    const matGlass     = new THREE.MeshStandardMaterial({ color: 0x0d2b36, emissive: 0x0a3d4d, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.76, transparent: true, opacity: 0.78 });
    const matCockpitTeal = new THREE.MeshStandardMaterial({ color: 0x2e6f68, roughness: 0.62, metalness: 0.20 });
    const matRedStar   = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    const matBrass     = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.32, metalness: 0.78 });
    const matNavRed    = new THREE.MeshBasicMaterial({ color: 0xff2a38 });
    const matNavGrn    = new THREE.MeshBasicMaterial({ color: 0x1cff68 });
    const matNavWht    = new THREE.MeshBasicMaterial({ color: 0xf4fcff });
    const matGlowPanel = new THREE.MeshBasicMaterial({ color: 0x22e5a0 });

    const addNavLight = (x, y, z, mat, rad = 0.34) => {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), mat);
      orb.position.set(x, y, z);
      navLightsGroup.add(orb);
    };

    // Procedural Cyrillic Hull Number & Soviet Red Star Decal Texture ("МД-160")
    const makeHullDecalTex = () => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 96;
      const c = cv.getContext("2d");
      c.clearRect(0, 0, 256, 96);
      c.fillStyle = "#e2e8f0";
      c.font = "bold 44px monospace";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("МД-160", 148, 50);
      // Red Star with white outline
      c.save();
      c.translate(42, 48);
      c.fillStyle = "#ffffff";
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 28 : 11;
        const a = -Math.PI * 0.5 + (i * Math.PI) / 5;
        if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath(); c.fill();
      c.fillStyle = "#dc2626";
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 23 : 9;
        const a = -Math.PI * 0.5 + (i * Math.PI) / 5;
        if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath(); c.fill();
      c.restore();
      const tex = new THREE.CanvasTexture(cv);
      tex.needsUpdate = true;
      return new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
    };
    const matDecal = makeHullDecalTex();

    // ========================================================================
    // 1. 73.8m FLYING-BOAT HYDROPLANE HULL (Stepped V-Bottom + Red Boot)
    // ========================================================================
    // Main fuselage barrel (z = -28..+24)
    const fuseMain = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 3.65, 52.0, 16), matHullBlue);
    fuseMain.rotation.x = Math.PI * 0.5;
    fuseMain.scale.set(1.06, 1.0, 1.0);
    fuseMain.position.set(0, 3.8, -2.0);
    exteriorGroup.add(fuseMain);

    // Continuous Stepped V-Bottom Flying-Boat Hydroplane Hull (seamless red antifouling bottom, zero gaps!)
    const hullShape = new THREE.Shape();
    hullShape.moveTo(0, -0.35);          // Sharp V-keel bottom
    hullShape.lineTo(3.45, 1.35);        // Starboard chine
    hullShape.lineTo(3.55, 2.85);        // Starboard lower hull side
    hullShape.lineTo(-3.55, 2.85);       // Port lower hull side
    hullShape.lineTo(-3.45, 1.35);       // Port chine
    hullShape.closePath();

    // Forward main planing hull (z = -2..+26)
    const hullFwdGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 28.0, bevelEnabled: false });
    const hullFwd = new THREE.Mesh(hullFwdGeo, matBootRed);
    hullFwd.position.set(0, 0.25, -2.0);
    exteriorGroup.add(hullFwd);

    // Aft hull behind the hydrodynamic planing step (z = -28..-2, raised 0.45m for real step breakaway!)
    const hullAftGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 26.0, bevelEnabled: false });
    const hullAft = new THREE.Mesh(hullAftGeo, matBootRed);
    hullAft.scale.set(0.92, 0.88, 1.0);
    hullAft.position.set(0, 0.72, -28.0);
    exteriorGroup.add(hullAft);

    // Tapered bow lower stem fairing connecting keel into nose radome (z = +26..+35)
    const bowStem = new THREE.Mesh(new THREE.ConeGeometry(2.85, 9.2, 6), matBootRed);
    bowStem.rotation.x = Math.PI * 0.5;
    bowStem.scale.set(1.12, 0.62, 1.0);
    bowStem.position.set(0, 1.85, 30.2);
    exteriorGroup.add(bowStem);

    // Spray-suppressor bow chines
    for (const s of [-1, 1]) {
      const chine = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 32.0), matHullDark);
      chine.position.set(s * 3.52, 1.72, 11.5);
      chine.rotation.z = s * 0.22;
      exteriorGroup.add(chine);
    }

    // Tapered Aerodynamic Nose Cone & Weather Radome (z = +24..+37)
    const noseMid = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 3.35, 9.5, 16), matHullBlue);
    noseMid.rotation.x = Math.PI * 0.5;
    noseMid.position.set(0, 3.55, 28.5);
    exteriorGroup.add(noseMid);

    const noseCone = new THREE.Mesh(new THREE.ConeGeometry(2.15, 5.8, 16), matRadome);
    noseCone.rotation.x = Math.PI * 0.5;
    noseCone.position.set(0, 3.35, 36.1);
    exteriorGroup.add(noseCone);

    // Tapered Rear Tail Cone (z = -28..-37)
    const tailCone = new THREE.Mesh(new THREE.CylinderGeometry(3.65, 1.75, 10.5, 16), matHullBlue);
    tailCone.rotation.x = Math.PI * 0.5;
    tailCone.position.set(0, 4.15, -32.8);
    exteriorGroup.add(tailCone);

    // Upper Dorsal Spine Fairing (supports flight deck + 6 Moskit launch tubes)
    const spine = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.3, 46.0), matHullLight);
    spine.position.set(0, 6.85, 1.5);
    exteriorGroup.add(spine);

    // Tactical Decals ("МД-160" + Red Star) on port/starboard nose
    for (const s of [-1, 1]) {
      const dec = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.7), matDecal);
      dec.position.set(s * 3.68, 4.2, 19.5);
      dec.rotation.y = s * Math.PI * 0.5;
      exteriorGroup.add(dec);
    }

    // ========================================================================
    // 2. ELEVATED SOVIET FLIGHT DECK COCKPIT & FIRST-PERSON HELM (z = +22.8)
    // ========================================================================
    const cockBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.9, 9.0), matHullLight);
    cockBase.position.set(0, 7.6, 22.0);
    exteriorGroup.add(cockBase);

    const cockNose = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.45, 4.2), matGlass);
    cockNose.position.set(0, 8.75, 24.4);
    cockNose.rotation.x = 0.28;
    exteriorGroup.add(cockNose);

    const cockRoof = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.35, 7.2), matHullBlue);
    cockRoof.position.set(0, 9.55, 20.6);
    exteriorGroup.add(cockRoof);

    // Multi-pane greenhouse canopy mullions
    for (const mx of [-1.85, -0.65, 0.65, 1.85]) {
      const mull = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.45, 0.12), matHullDark);
      mull.position.set(mx, 8.75, 26.2);
      mull.rotation.x = 0.28;
      exteriorGroup.add(mull);
    }

    // Working First-Person Cockpit Interior (visible at helmLocal = {0, 8.65, 22.8})
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 0.85), matCockpitTeal);
    dash.position.set(0, 7.85, 24.15);
    exteriorGroup.add(dash);
    const gaugeStrip = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.36), matGlowPanel);
    gaugeStrip.position.set(0, 7.98, 23.70);
    gaugeStrip.rotation.y = Math.PI;
    exteriorGroup.add(gaugeStrip);

    // Animated Pilot Control Yoke (helmWheel)
    const yokeGrp = new THREE.Group();
    yokeGrp.position.set(0, 8.15, 23.62);
    const yCol = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8), matHullDark);
    yCol.rotation.x = Math.PI * 0.5; yCol.position.z = 0.22; yokeGrp.add(yCol);
    const yBar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.06), matHullDark);
    yokeGrp.add(yBar);
    for (const sx of [-0.24, 0.24]) {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.26, 8), matHullDark);
      grip.position.set(sx, 0.08, 0); yokeGrp.add(grip);
    }
    exteriorGroup.add(yokeGrp);
    helmWheel = yokeGrp;

    // Animated 8-Engine Throttle Quadrant Lever (helmLever)
    const thrGrp = new THREE.Group();
    thrGrp.position.set(0.55, 7.92, 23.55);
    for (let li = 0; li < 4; li++) {
      const lev = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6), matChrome);
      lev.position.set(li * 0.055, 0.16, 0); thrGrp.add(lev);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), matRedStar);
      knob.position.set(li * 0.055, 0.33, 0); thrGrp.add(knob);
    }
    exteriorGroup.add(thrGrp);
    helmLever = thrGrp;

    // ========================================================================
    // 3. FORWARD CANARD PYLON + 8× NK-87 TURBOFAN ENGINES (4 Port + 4 Stbd)
    // ========================================================================
    for (const s of [-1, 1]) {
      // Swept high-mounted forward engine pylon wing
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.72, 4.4), matHullLight);
      pylon.position.set(s * 8.6, 7.15, 22.0);
      pylon.rotation.y = s * 0.16;
      pylon.rotation.z = -s * 0.04;
      exteriorGroup.add(pylon);

      // 4× NK-87 Turbofan Nacelles per side (angled 6° nose-up / exhaust-down to blow under main wing!)
      const xSlots = [5.1, 8.2, 11.3, 14.4];
      for (let ei = 0; ei < xSlots.length; ei++) {
        const ex = s * xSlots[ei];
        const ez = 22.8 - ei * 0.52;
        const ey = 7.25 - ei * 0.14;
        const nGrp = new THREE.Group();
        nGrp.position.set(ex, ey, ez);
        nGrp.rotation.x = 0.095; // Thrust-vectored slightly downward under the main wing!

        // Outer nacelle shroud
        const cowl = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 6.2, 14), matHullLight);
        cowl.rotation.x = Math.PI * 0.5;
        nGrp.add(cowl);

        // Chrome intake lip + dark intake throat
        const lip = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.14, 8, 16), matChrome);
        lip.position.z = 3.08;
        nGrp.add(lip);
        const throat = new THREE.Mesh(new THREE.CircleGeometry(1.06, 14), matHullDark);
        throat.position.z = 2.65;
        nGrp.add(throat);

        // Spinning 10-blade NK-87 fan rotor
        const fanGrp = new THREE.Group();
        fanGrp.position.z = 2.86;
        const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 10), matChrome);
        spinner.rotation.x = Math.PI * 0.5; spinner.position.z = 0.25; fanGrp.add(spinner);
        for (let b = 0; b < 10; b++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 0.04), matTiHot);
          const a = (b / 10) * Math.PI * 2;
          bl.position.set(Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0);
          bl.rotation.z = a;
          fanGrp.add(bl);
        }
        nGrp.add(fanGrp);
        fans.push(fanGrp);

        // Titanium thrust-deflector exhaust nozzle
        const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.74, 2.1, 14), matTiHot);
        noz.rotation.x = Math.PI * 0.5; noz.position.z = -4.05;
        nGrp.add(noz);

        // Dynamic jet exhaust glow cone (scales with throttle in boat_core.js!)
        const abMat = new THREE.MeshBasicMaterial({ color: 0xff8c2b, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
        const ab = new THREE.Mesh(new THREE.ConeGeometry(0.68, 4.6, 10), abMat);
        ab.rotation.x = -Math.PI * 0.5; ab.position.z = -7.2;
        nGrp.add(ab);
        lunAfterburners.push(ab);

        exteriorGroup.add(nGrp);
      }
    }

    // ========================================================================
    // 4. 44.0m WIDE-CHORD GROUND-EFFECT MAIN WINGS + WINGTIP HYDRO-SKIS
    // ========================================================================
    for (const s of [-1, 1]) {
      // Inner massive thick airfoil root box
      const wIn = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.55, 17.5), matHullBlue);
      wIn.position.set(s * 7.8, 4.05, 0.5);
      wIn.rotation.z = -s * 0.03;
      exteriorGroup.add(wIn);

      // Outer tapered ground-effect wing panel
      const wOut = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.12, 13.8), matHullBlue);
      wOut.position.set(s * 16.8, 3.72, -1.2);
      wOut.rotation.y = s * 0.14;
      wOut.rotation.z = -s * 0.05;
      exteriorGroup.add(wOut);

      // Trailing-edge ground-effect flaps
      const flap = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.35, 2.4), matHullLight);
      flap.position.set(s * 12.2, 3.45, -8.8);
      flap.rotation.x = 0.18;
      exteriorGroup.add(flap);

      // Signature Downturned Wingtip Hydro-Ski Endplate Float (traps air cushion!)
      const tipSki = new THREE.Mesh(new THREE.BoxGeometry(1.15, 3.6, 12.6), matHullLight);
      tipSki.position.set(s * 21.8, 2.15, -2.0);
      tipSki.rotation.z = s * 0.10;
      exteriorGroup.add(tipSki);
      const skiShoe = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.55, 13.2), matBootRed);
      skiShoe.position.set(s * 22.0, 0.35, -2.0);
      exteriorGroup.add(skiShoe);

      // Upper wing Soviet Red Star insignia
      const wStar = new THREE.Mesh(new THREE.CircleGeometry(1.9, 5), matRedStar);
      wStar.rotation.x = -Math.PI * 0.5;
      wStar.position.set(s * 16.2, 4.35, -1.2);
      exteriorGroup.add(wStar);

      // Wingtip navigation lights
      addNavLight(s * 22.4, 3.2, 4.4, s > 0 ? matNavGrn : matNavRed, 0.42);
    }

    // ========================================================================
    // 5. 6× DORSAL P-270 "MOSKIT" (SS-N-22 SUNBURN) MISSILE LAUNCH TUBES
    // ========================================================================
    const tubeZPairs = [8.5, -1.0, -10.5];
    let tubeIdx = 0;
    for (let pi = 0; pi < tubeZPairs.length; pi++) {
      const tz = tubeZPairs[pi];
      for (const s of [-1, 1]) {
        const tx = s * 1.92;
        const ty = 9.05;
        const tGrp = new THREE.Group();
        tGrp.position.set(tx, ty, tz);
        tGrp.rotation.x = -0.26; // Pitched +15° upward for ballistic tube launch!

        // Ribbed 9.8m launch canister
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.92, 9.8, 14), matTubeSteel);
        tube.rotation.x = Math.PI * 0.5;
        tGrp.add(tube);

        // Reinforcing collar ribs
        for (const rz of [-3.6, -1.2, 1.2, 3.6]) {
          const rib = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.09, 6, 14), matHullDark);
          rib.position.z = rz;
          tGrp.add(rib);
        }

        // Front blast cap & red warhead nose cone peeking inside
        const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.11, 6, 14), matChrome);
        capRing.position.z = 4.9;
        tGrp.add(capRing);
        const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 10), matBootRed);
        noseTip.rotation.x = Math.PI * 0.5;
        noseTip.position.z = 4.7;
        tGrp.add(noseTip);

        // Rear exhaust blast deflector hood
        const deflector = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.15, 1.4), matTiHot);
        deflector.position.set(0, 0.15, -5.2);
        deflector.rotation.x = 0.45;
        tGrp.add(deflector);

        // Support cradle saddle
        const cradle = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 4.8), matHullDark);
        cradle.position.set(0, -1.05, 0);
        tGrp.add(cradle);

        exteriorGroup.add(tGrp);

        // Register each dorsal launch tube as a "main" weapon hardpoint (fires P-270 Moskit ASM!)
        deckGuns.push({
          yawPiv: null, pitchPiv: null, barrelGrp: null,
          localPos: { x: tx, y: ty + 1.15, z: tz + 4.4 },
          group: "main", isMain: true, isMissileTube: true, tubeIndex: tubeIdx++,
          cal: 380, barrels: 1, barrelSpread: 0, barrelLen: 2.0,
          traverseRate: 0, elevRate: 0, rpm: 24, recoil: 0
        });
      }
    }

    // ========================================================================
    // 6. 19.2m SWEPT T-TAIL + POLOSA RADOME + 2× TWIN 23mm GSh-23L TURRETS
    // ========================================================================
    // Towering swept vertical tail fin
    const vFin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 14.5, 11.2), matHullBlue);
    vFin.position.set(0, 12.6, -30.0);
    vFin.rotation.x = -0.34;
    exteriorGroup.add(vFin);

    // High-mounted T-Tail Horizontal Stabilizer (span 26m!)
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(26.0, 0.85, 6.2), matHullLight);
    hStab.position.set(0, 19.2, -33.2);
    exteriorGroup.add(hStab);

    // Signature Polosa / Kivach Surface-Search Radar Pod at T-tail apex
    const radPod = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 8.6, 12), matRadome);
    radPod.rotation.x = Math.PI * 0.5;
    radPod.position.set(0, 19.4, -31.8);
    exteriorGroup.add(radPod);
    const radNose = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 8), matRadome);
    radNose.position.set(0, 19.4, -27.5);
    exteriorGroup.add(radNose);

    // Spinning Naval Surface-Search Radar Bar atop vertical tail
    const radPiv = new THREE.Group();
    radPiv.position.set(0, 20.6, -31.8);
    const radBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.34, 0.42), matChrome);
    radPiv.add(radBar);
    exteriorGroup.add(radPiv);
    radars.push(radPiv);

    addNavLight(0, 20.9, -35.8, matNavWht, 0.42);
    addNavLight(0, 9.9, 21.0, matNavWht, 0.36);

    // 2× Working Twin 23mm GSh-23L Defensive Turrets (group: "aa" — press [N] to engage drones/jets!)
    const addGsh23Turret = (tx, ty, tz, defYaw) => {
      const yawPiv = new THREE.Group();
      yawPiv.position.set(tx, ty, tz);
      yawPiv.rotation.y = defYaw;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 8), matGlass);
      dome.scale.set(1.0, 0.82, 1.15);
      yawPiv.add(dome);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.45, 12), matHullDark);
      collar.position.y = -0.45;
      yawPiv.add(collar);
      const pitchPiv = new THREE.Group();
      pitchPiv.position.set(0, 0.25, 0.45);
      const barrelGrp = new THREE.Group();
      for (const bx of [-0.26, 0.26]) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.8, 8), matTiHot);
        b.rotation.x = Math.PI * 0.5; b.position.set(bx, 0, 1.35);
        barrelGrp.add(b);
      }
      pitchPiv.add(barrelGrp);
      yawPiv.add(pitchPiv);
      exteriorGroup.add(yawPiv);
      deckGuns.push({
        yawPiv, pitchPiv, barrelGrp,
        localPos: { x: tx, y: ty + 0.35, z: tz },
        group: "aa", isMain: false, cal: 23, barrels: 2, barrelSpread: 0.52, barrelLen: 2.8,
        traverseRate: 1.45, elevRate: 1.35, rpm: 420, recoil: 0
      });
    };
    addGsh23Turret(0, 8.65, 16.5, 0);          // Forward dorsal turret behind flight deck
    addGsh23Turret(0, 5.25, -37.2, Math.PI);  // Tail-cone defensive turret

    // Bow Searchlight Cone
    const spotCone = new THREE.Mesh(
      new THREE.ConeGeometry(5.5, 58, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.14, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    spotCone.rotation.x = -Math.PI * 0.5;
    spotCone.position.set(0, 5.2, 65.0);
    spotCone.visible = false;
    exteriorGroup.add(spotCone);

    // ========================================================================
    // 7. FULL ANIMATED 3D X-RAY INTERNALS (5 Hull Bays, 8 NK-87 Cores, 6 Moskits)
    // ========================================================================
    const mComp = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, depthWrite: false });
    const mCore = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.72, roughness: 0.35, metalness: 0.6 });
    const mFuel = new THREE.MeshStandardMaterial({ color: 0xfacc15, transparent: true, opacity: 0.55 });
    const mMsl  = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.5 });
    const mSpar = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.75 });

    const xrayFloodMeshes = [];
    for (let ci = 0; ci < 5; ci++) {
      const cz = 22.0 - ci * 11.2;
      const bay = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 10.2), mComp);
      bay.position.set(0, 2.6, cz);
      internalGroup.add(bay);
      const flMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.52, depthWrite: false });
      const fl = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.6, 9.8), flMat);
      fl.position.set(0, 1.4, cz);
      fl.userData._baseY = 1.2;
      fl.userData._maxH = 2.6;
      fl.scale.y = 0.01; fl.visible = false;
      internalGroup.add(fl);
      xrayFloodMeshes.push(fl);
    }
    // 8 glowing NK-87 turbine cores in X-Ray
    for (const s of [-1, 1]) {
      for (let ei = 0; ei < 4; ei++) {
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 4.8, 10), mCore);
        core.rotation.x = Math.PI * 0.5;
        core.position.set(s * (5.1 + ei * 3.1), 7.25 - ei * 0.14, 22.8 - ei * 0.52);
        internalGroup.add(core);
      }
      // Wing integral fuel tanks + main spar
      const fTank = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.9, 6.2), mFuel);
      fTank.position.set(s * 11.5, 3.9, 0.2);
      internalGroup.add(fTank);
      const spar = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.55, 0.85), mSpar);
      spar.position.set(s * 11.0, 4.0, 2.5);
      internalGroup.add(spar);
    }
    // 6 internal P-270 Moskit missile silhouettes inside dorsal launch tubes
    for (const tz of tubeZPairs) {
      for (const s of [-1, 1]) {
        const mb = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 8.4, 10), mMsl);
        mb.rotation.x = Math.PI * 0.5 - 0.26;
        mb.position.set(s * 1.92, 9.05, tz);
        internalGroup.add(mb);
      }
    }
    const xrayRudder = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.0, 3.2), mSpar);
    xrayRudder.position.set(0, 12.2, -35.8);
    internalGroup.add(xrayRudder);

    const xrayData = {
      xrayShafts: [], xrayPistons: [], xrayFloodMeshes, xrayRudder,
      xrayBoilerGlows: [], moduleXrayMats: { engine: [mCore], rudder: [mSpar] },
      isLun: true
    };

    // High-FPS Draw-Call Batching (keep moving fans, radars, turrets, helm & afterburners unmerged!)
    const extSkip = new Set();
    for (const f of fans) extSkip.add(f);
    for (const r of radars) extSkip.add(r);
    for (const ab of lunAfterburners) extSkip.add(ab);
    if (helmWheel) extSkip.add(helmWheel);
    if (helmLever) extSkip.add(helmLever);
    if (spotCone) extSkip.add(spotCone);
    for (const dg of deckGuns) {
      if (dg.yawPiv) extSkip.add(dg.yawPiv);
      if (dg.pitchPiv) extSkip.add(dg.pitchPiv);
      if (dg.barrelGrp) extSkip.add(dg.barrelGrp);
    }
    if (this._mergeStaticGroupByMaterial) {
      this._mergeStaticGroupByMaterial(exteriorGroup, extSkip);
      const xSkip = new Set(xrayFloodMeshes);
      xSkip.add(xrayRudder);
      this._mergeStaticGroupByMaterial(internalGroup, xSkip);
    }

    grp.add(exteriorGroup);
    grp.add(internalGroup);
    grp.add(navLightsGroup);
    grp.userData.exteriorGroup = exteriorGroup;
    grp.userData.internalGroup = internalGroup;
    grp.userData.xrayData = xrayData;
    grp.userData.deckGuns = deckGuns;
    grp.userData.lunAfterburners = lunAfterburners;

    return {
      grp, exteriorGroup, internalGroup, xrayData, deckGuns,
      fans, radars, helmWheel, helmLever, skirtMesh: null,
      rampPivot: null, rampRestRotX: 0, rampOpenRotX: 0,
      navLightsGroup, spotCone, spotMountLocal: { x: 0, y: 5.2, z: 36.2 }, bayChains: []
    };
  }
});
