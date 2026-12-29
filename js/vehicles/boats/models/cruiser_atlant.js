// ============================================================================
// js/vehicles/boats/models/cruiser_atlant.js — Project 1164 "Atlant-140" Guided-Missile Cruiser
//   • Museum-Grade 1:1 IRL 186.4m × 20.8m Slava-Class Guided-Missile Cruiser
//     (built directly at true 1:1 dimensions with curved multi-tier ExtrudeGeometry
//     warship hull matching Marat & Sovetsky Soyuz — zero scaleRoot distortion!):
//       - Flared Russian Navy hull: red-oxide anti-fouling, bulbous sonar bow,
//         black boot-top waterline, bb_steel freeboard, illuminated brass portholes,
//         recessed Hall anchors, bow V-breakwater, anchor chains & capstans
//       - Iconic Russian Navy red-brown anti-skid weather deck, perimeter stanchion
//         railings, mooring bollards, Ka-27 stern helipad & helicopter hangar
//       - 16× Ribbed P-1000 Vulkan heavy cruise missile canisters w/ cradles, blast
//         shields, muzzle caps & catwalks (8 port + 8 starboard!)
//       - WORKING rotating & elevating Twin AK-130 130mm L/70 bow turret + 2× RBU-6000
//       - Multi-tier armored bridge w/ glazed windows, wings, optical directors,
//         lifeboats on davits, twin gas-turbine exhaust funnels & deck crane
//       - 4-legged pyramid lattice radar masts: rotating Top Pair & Top Steer 3D
//         arrays, 3R41 Top Dome SAM fire-control radome & Kite Screech gun director
//       - 4× AK-630M rotary 30mm CIWS domes + 8× stern S-300F Fort-M VLS revolver cells
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.BoatModels = KK.BoatModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_cruiser_atlant(ctx) {
    const {
      grp, radars, matRedOxide, matWhite, matChrome, matGlass,
      matNavRed, matNavGrn, matNavWht, addNavLight, buildBridgeInterior
    } = ctx;

    const bbDeckGuns = [];

    // Authentic Russian Navy Project 1164 Materials (matching Marat/Soyuz PBR quality!)
    const matHullGrey  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_steel"), color: 0xbecad6, roughness: 0.56, metalness: 0.44 });
    const matSuperGrey = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_steel"), color: 0xd0dbe4, roughness: 0.60, metalness: 0.36 });
    const matBeltSteel = new THREE.MeshStandardMaterial({ color: 0x36404a, roughness: 0.46, metalness: 0.68 });
    const matBootBlk   = new THREE.MeshStandardMaterial({ color: 0x14181d, roughness: 0.85, metalness: 0.25 });
    const matRusDeck   = new THREE.MeshStandardMaterial({ color: 0x6b3025, roughness: 0.86, metalness: 0.08 });
    const matHeliPad   = new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.88, metalness: 0.14 });
    const matGunSteel  = new THREE.MeshStandardMaterial({ color: 0x262d35, roughness: 0.34, metalness: 0.84 });
    const matBlastBag  = new THREE.MeshStandardMaterial({ color: 0xd8d4c8, roughness: 0.92, metalness: 0.04 });
    const matFunnelCap = new THREE.MeshStandardMaterial({ color: 0x15191e, roughness: 0.80, metalness: 0.34 });
    const matBrass     = new THREE.MeshStandardMaterial({ color: 0xd4a446, roughness: 0.35, metalness: 0.85 });
    const matPorthole  = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffa62b, emissiveIntensity: 0.62, roughness: 0.3, metalness: 0.2 });
    const matWhiteTrim = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62, metalness: 0.12 });
    const matYellowMk  = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.65, metalness: 0.10 });
    const matRedCap    = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, metalness: 0.22 });
    const matRailDark  = new THREE.MeshStandardMaterial({ color: 0x222830, roughness: 0.60, metalness: 0.60 });
    const matEnsignWht = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75, side: THREE.DoubleSide });
    const matEnsignBlu = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.75, side: THREE.DoubleSide });
    const matRadome    = new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.42, metalness: 0.18 });
    const matBore      = new THREE.MeshStandardMaterial({ color: 0x06080a, roughness: 0.96, metalness: 0.08 });

    const addBox = (parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      if (rz) m.rotation.z = rz;
      parent.add(m);
      return m;
    };
    const addCyl = (parent, rt, rb, h, seg, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z);
      if (rx) m.rotation.x = rx;
      if (ry) m.rotation.y = ry;
      if (rz) m.rotation.z = rz;
      parent.add(m);
      return m;
    };

    const makeWarshipPlanform = (halfB, bowZ, sternZ, shFwdZ, shAftZ) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, -bowZ);
      sh.quadraticCurveTo(halfB * 0.48, -(bowZ - (bowZ - shFwdZ) * 0.48), halfB, -shFwdZ);
      sh.lineTo(halfB, -shAftZ);
      sh.quadraticCurveTo(halfB * 0.92, -(sternZ + (shAftZ - sternZ) * 0.34), halfB * 0.48, -sternZ);
      sh.lineTo(-halfB * 0.48, -sternZ);
      sh.quadraticCurveTo(-halfB * 0.92, -(sternZ + (shAftZ - sternZ) * 0.34), -halfB, -shAftZ);
      sh.lineTo(-halfB, -shFwdZ);
      sh.quadraticCurveTo(-halfB * 0.48, -(bowZ - (bowZ - shFwdZ) * 0.48), 0, -bowZ);
      return sh;
    };
    const addTier = (shape, h, yBot, mat) => {
      const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 12 });
      geo.rotateX(-Math.PI * 0.5);
      const m = new THREE.Mesh(geo, mat);
      m.position.y = yBot;
      grp.add(m);
      return m;
    };

    // Exact 1:1 IRL Project 1164 Slava/Atlant Dimensions: 186.4m L × 20.8m B
    const halfB  = 10.4;
    const bowZ   = 93.2;
    const sternZ = -93.2;
    const shFwd  = 46.0;
    const shAft  = -58.0;
    const deckY  = 6.0;

    // 1. MULTI-TIER CURVED CRUISER HULL (Anti-Fouling -> Boot-Top -> Flared Freeboard -> Red-Oxide Weather Deck)
    addTier(makeWarshipPlanform(halfB * 0.88, bowZ - 6.0, sternZ + 4.0, shFwd - 3, shAft + 3), 4.0, -3.4, matRedOxide);
    addTier(makeWarshipPlanform(halfB * 0.935, bowZ - 3.0, sternZ + 2.0, shFwd - 1, shAft + 1), 1.25, 0.6, matBootBlk);
    addTier(makeWarshipPlanform(halfB * 0.99, bowZ - 0.6, sternZ + 0.6, shFwd, shAft), deckY - 1.85, 1.85, matHullGrey);
    addTier(makeWarshipPlanform(halfB * 0.96, bowZ - 1.2, sternZ + 1.2, shFwd, shAft), 0.22, deckY - 0.12, matRusDeck);

    // Bulbous MGK-335 Bow Sonar Dome underwater
    const sonarBulb = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 10), matRedOxide);
    sonarBulb.scale.set(0.85, 0.95, 2.2);
    sonarBulb.position.set(0, -1.6, bowZ - 4.5);
    grp.add(sonarBulb);

    // Hull Side Details: Armored Rub-Rails, Illuminated Brass Portholes, Perimeter Stanchion Railings & Mooring Bollards
    for (const sx of [-1, 1]) {
      addBox(grp, 0.32, 0.36, 108, matBeltSteel, sx * (halfB * 0.99), 3.4, -4);
      // Warm-lit portholes along upper freeboard
      for (let pz = shAft + 6; pz <= shFwd - 4; pz += 7.4) {
        addCyl(grp, 0.24, 0.24, 0.16, 8, matPorthole, sx * (halfB * 0.992), deckY - 1.2, pz, 0, 0, Math.PI * 0.5);
      }
      // Perimeter safety railings (top + mid rail + periodic stanchions)
      const railLen = shFwd - shAft;
      addBox(grp, 0.10, 0.10, railLen, matRailDark, sx * (halfB * 0.95), deckY + 1.12, (shFwd + shAft) * 0.5);
      addBox(grp, 0.07, 0.07, railLen, matRailDark, sx * (halfB * 0.95), deckY + 0.58, (shFwd + shAft) * 0.5);
      for (let sz = shAft + 4; sz <= shFwd - 4; sz += 10.0) {
        addBox(grp, 0.08, 1.15, 0.08, matRailDark, sx * (halfB * 0.95), deckY + 0.58, sz);
      }
      // Twin mooring bollards
      for (let bz = shAft + 8; bz <= shFwd - 8; bz += 24) {
        addCyl(grp, 0.26, 0.30, 0.65, 8, matBootBlk, sx * (halfB * 0.89), deckY + 0.36, bz);
      }
      // White painted bow pennant number plate ("140")
      addBox(grp, 0.10, 1.65, 4.8, matWhiteTrim, sx * (halfB * 0.72), deckY - 1.5, 68.5, 0, sx * -0.22, 0);
    }

    // Raised Forecastle Sheer at Bow + V-Wave Breakwater + Anchor Chains + Brass Capstans + Recessed Hall Anchors
    const focsleZ0 = 48.0;
    const focsleH  = 1.35;
    const focsleShape = new THREE.Shape();
    focsleShape.moveTo(0, -bowZ);
    focsleShape.quadraticCurveTo(halfB * 0.48, -(bowZ - (bowZ - shFwd) * 0.48), halfB * 0.97, -focsleZ0);
    focsleShape.lineTo(-halfB * 0.97, -focsleZ0);
    focsleShape.quadraticCurveTo(-halfB * 0.48, -(bowZ - (bowZ - shFwd) * 0.48), 0, -bowZ);
    addTier(focsleShape, focsleH, deckY, matHullGrey);
    addTier(focsleShape, 0.18, deckY + focsleH - 0.02, matRusDeck);

    const fcTopY = deckY + focsleH + 0.16;
    for (const sx of [-1, 1]) {
      // V-shaped steel bow wave breakwater
      addBox(grp, 5.8, 1.15, 0.40, matBeltSteel, sx * 2.45, fcTopY + 0.55, 72.5, 0, sx * -0.44, 0);
      // Heavy stud-link anchor chain + brass capstan + recessed Hall anchor
      addBox(grp, 0.42, 0.20, 16.5, matBootBlk, sx * 2.15, fcTopY + 0.10, 77.5, 0, sx * -0.15, 0);
      addCyl(grp, 0.68, 0.82, 1.15, 12, matBrass, sx * 2.75, fcTopY + 0.56, 68.2);
      const hawse = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.22, 6, 12), matBeltSteel);
      hawse.rotation.y = Math.PI * 0.5;
      hawse.position.set(sx * (halfB * 0.62), deckY - 1.1, 74.0);
      grp.add(hawse);
      addBox(grp, 0.42, 2.2, 1.45, matBootBlk, sx * (halfB * 0.63), deckY - 1.5, 74.0);
      // Bow RBU-6000 12-Tube ASW Rocket Launchers (port & starboard on forecastle!)
      addCyl(grp, 0.95, 1.10, 0.72, 10, matSuperGrey, sx * 4.2, fcTopY + 0.36, 51.5);
      addBox(grp, 1.55, 1.15, 1.85, matGunSteel, sx * 4.2, fcTopY + 1.15, 51.5, -0.35, 0, 0);
    }

    // 2. STERN KA-27 HELICOPTER FLIGHT DECK, MARKINGS, SAFETY NETS & HANGAR
    addBox(grp, 14.8, 0.28, 28.0, matHeliPad, 0, deckY + 0.14, -74.5);
    const heliRing = new THREE.Mesh(new THREE.RingGeometry(5.0, 5.65, 28), matYellowMk);
    heliRing.rotation.x = -Math.PI * 0.5; heliRing.position.set(0, deckY + 0.31, -74.5); grp.add(heliRing);
    // Crisp "H" helipad center marking
    addBox(grp, 0.55, 0.04, 4.8, matWhiteTrim, -1.6, deckY + 0.31, -74.5);
    addBox(grp, 0.55, 0.04, 4.8, matWhiteTrim,  1.6, deckY + 0.31, -74.5);
    addBox(grp, 3.2,  0.04, 0.55, matWhiteTrim, 0.0, deckY + 0.31, -74.5);
    // Centerline approach stripe + stern safety net frames
    addBox(grp, 0.36, 0.04, 7.5, matYellowMk, 0, deckY + 0.31, -84.0);
    for (const sx of [-1, 1]) {
      addBox(grp, 0.95, 0.10, 26.0, matRailDark, sx * 7.8, deckY + 0.15, -74.5, 0, 0, sx * 0.18);
    }
    // Recessed Ka-27 Helicopter Hangar + Armored Rolling Steel Door + Deck Floodlights
    addBox(grp, 10.6, 5.2, 14.5, matSuperGrey, 0, deckY + 2.6, -53.5);
    addBox(grp, 6.2,  4.2, 0.35, matBeltSteel, 0, deckY + 2.2, -60.8);
    for (let s = 0; s < 5; s++) {
      addBox(grp, 5.8, 0.12, 0.42, matBootBlk, 0, deckY + 0.6 + s * 0.80, -60.9);
    }
    // Stern Flagstaff + Russian Navy St. Andrew Ensign
    addCyl(grp, 0.08, 0.12, 7.5, 6, matWhiteTrim, 0, deckY + 3.8, -91.5, -0.12, 0, 0);
    addBox(grp, 0.06, 2.0, 3.4, matEnsignWht, 0, deckY + 6.4, -93.4);
    addBox(grp, 0.08, 0.34, 3.5, matEnsignBlu, 0, deckY + 6.4, -93.4,  0.52, 0, 0);
    addBox(grp, 0.08, 0.34, 3.5, matEnsignBlu, 0, deckY + 6.4, -93.4, -0.52, 0, 0);

    // 3. ICONIC 16× RIBBED P-1000 VULKAN HEAVY CRUISE MISSILE CANISTERS (8 Port + 8 Starboard!)
    for (const sx of [-1, 1]) {
      // Raised launcher sponson catwalk with safety handrail
      addBox(grp, 3.2, 0.32, 46.0, matBeltSteel, sx * 7.4, deckY + 0.45, 22.0);
      addBox(grp, 0.08, 0.95, 46.0, matRailDark, sx * 9.0, deckY + 0.95, 22.0);
      for (let pair = 0; pair < 4; pair++) {
        const zBase = 37.5 - pair * 11.4;
        // Heavy steel cradle frame + rear exhaust blast deflector shield
        addBox(grp, 2.8, 2.4, 1.1, matBeltSteel, sx * 7.2, deckY + 1.4, zBase - 1.5);
        addBox(grp, 3.1, 3.6, 0.42, matFunnelCap, sx * 7.2, deckY + 2.2, zBase - 5.6, -0.22, 0, 0);
        for (let t = 0; t < 2; t++) {
          const tx = sx * (6.2 + t * 1.95);
          const ty = deckY + 2.85 + t * 0.55;
          // 11.8m Heavy P-1000 Launch Canister angled 18 deg upward
          addCyl(grp, 0.84, 0.92, 11.8, 12, matSuperGrey, tx, ty, zBase, Math.PI * 0.5 - 0.30, 0, 0);
          // 3 Reinforcing Structural Hoops along canister
          for (const rz of [-2.8, 0.0, 2.8]) {
            addCyl(grp, 0.96, 0.96, 0.38, 12, matBeltSteel, tx, ty + rz * 0.30, zBase + rz * 0.95, Math.PI * 0.5 - 0.30, 0, 0);
          }
          // Iconic Red-Painted Forward Blast-Cap Collar + White Rim
          addCyl(grp, 0.86, 0.86, 0.34, 12, matRedCap,    tx, ty + 1.72, zBase + 5.62, Math.PI * 0.5 - 0.30, 0, 0);
          addCyl(grp, 0.88, 0.88, 0.14, 12, matWhiteTrim, tx, ty + 1.56, zBase + 5.18, Math.PI * 0.5 - 0.30, 0, 0);
        }
      }
    }

    // 4. MULTI-TIER ARMORED SUPERSTRUCTURE, GLAZED BRIDGE, LIFEBOATS, DECK CRANE & TWIN FUNNELS
    // Main Deckhouse Citadel
    addBox(grp, 11.6, 5.6, 58.0, matHullGrey,  0, deckY + 2.8,  2.0);
    // Superstructure portholes & watertight doors
    for (const sx of [-1, 1]) {
      for (let pz = -20; pz <= 26; pz += 6.5) {
        addCyl(grp, 0.22, 0.22, 0.14, 8, matPorthole, sx * 5.84, deckY + 3.6, pz, 0, 0, Math.PI * 0.5);
      }
      addBox(grp, 0.16, 2.1, 1.1, matBeltSteel, sx * 5.84, deckY + 1.4, -14.0);
      addBox(grp, 0.16, 2.1, 1.1, matBeltSteel, sx * 5.84, deckY + 1.4,  10.0);
    }

    // Tier 2: Armored Operations Deckhouse + Forward Bridge Tower
    addBox(grp, 10.0, 4.6, 24.0, matSuperGrey, 0, deckY + 7.9, 17.0);
    // Tier 3: Navigation Bridge + Angled Bridge Wings + Signal Searchlights
    addBox(grp, 9.2,  3.6, 13.5, matSuperGrey, 0, deckY + 12.0, 21.0);
    addBox(grp, 8.6,  1.25, 0.35, matGlass,    0, deckY + 12.8, 27.85);
    addBox(grp, 0.35, 1.25, 5.2,  matGlass,   -4.62, deckY + 12.8, 24.8);
    addBox(grp, 0.35, 1.25, 5.2,  matGlass,    4.62, deckY + 12.8, 24.8);
    // Bridge Wings + Railings + Twin Signal Searchlights
    addBox(grp, 17.6, 1.35, 4.2, matSuperGrey, 0, deckY + 11.6, 23.2);
    for (const sx of [-1, 1]) {
      addBox(grp, 4.2, 0.95, 0.12, matRailDark, sx * 6.7, deckY + 12.7, 25.2);
      addCyl(grp, 0.38, 0.42, 0.72, 10, matBrass, sx * 8.2, deckY + 12.8, 24.2, Math.PI * 0.5, 0, 0);
    }
    buildBridgeInterior(0, deckY + 13.6, 22.0, 8.2, 7.2, 1.35);

    // MR-184 "Kite Screech" AK-130 Fire-Control Director Dome atop Bridge Roof
    addCyl(grp, 1.25, 1.45, 2.2, 12, matSuperGrey, 0, deckY + 15.0, 24.0);
    const kiteDome = new THREE.Mesh(new THREE.SphereGeometry(1.42, 12, 10), matRadome);
    kiteDome.position.set(0, deckY + 16.6, 24.0); grp.add(kiteDome);

    // Midships Lifeboats on Steel Davits + White Inflatable Liferaft Canisters + Deck Crane
    for (const sx of [-1, 1]) {
      // Ship's launch boat on davits
      addCyl(grp, 0.85, 0.85, 6.4, 10, matWhiteTrim, sx * 6.8, deckY + 5.6, -15.5, Math.PI * 0.5, 0, 0);
      addBox(grp, 0.25, 2.2, 0.25, matBeltSteel, sx * 6.4, deckY + 5.6, -13.0);
      addBox(grp, 0.25, 2.2, 0.25, matBeltSteel, sx * 6.4, deckY + 5.6, -18.0);
      // 4× White cylindrical liferaft canisters per side
      for (let lr = 0; lr < 4; lr++) {
        addCyl(grp, 0.34, 0.34, 1.15, 8, matWhiteTrim, sx * 6.1, deckY + 5.8, -22.5 - lr * 1.6, 0, 0, Math.PI * 0.5);
      }
    }
    // Starboard Replenishment / Boat Crane
    addCyl(grp, 0.45, 0.55, 4.2, 8, matSuperGrey, 6.4, deckY + 6.5, -24.5);
    addBox(grp, 0.42, 0.52, 8.5, matSuperGrey, 6.4, deckY + 9.2, -28.2, -0.32, 0, 0);

    // Twin Slanted Gas-Turbine Exhaust Funnels w/ Intake Louvers & Black Soot Caps
    for (const [fz, fh] of [[-7.5, 8.2], [-18.5, 7.8]]) {
      addBox(grp, 5.4, fh, 7.2, matHullGrey, 0, deckY + 5.6 + fh * 0.5, fz, -0.14, 0, 0);
      addBox(grp, 5.6, 1.25, 7.4, matFunnelCap, 0, deckY + 5.6 + fh + 0.4, fz - 0.62);
      for (const sx of [-1, 1]) {
        addBox(grp, 0.22, fh * 0.55, 4.8, matBootBlk, sx * 2.75, deckY + 5.6 + fh * 0.45, fz);
      }
      // Twin recessed exhaust stacks on funnel top
      for (const ex of [-1.45, 1.45]) {
        addCyl(grp, 0.78, 0.86, 1.2, 10, matBootBlk, ex, deckY + 5.6 + fh + 1.1, fz - 0.62);
      }
    }

    // 5. TWIN 4-LEGGED PYRAMID LATTICE RADAR MASTS (Rotating Top Pair & Top Steer 3D Arrays!)
    const buildLatticeMast = (mz, baseY, topY, baseW, topW, dishW, dishH, isTopPair) => {
      const mh = topY - baseY;
      // 4 angled lattice corner legs
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const dx = (topW - baseW) * 0.5 * sx;
          const dz = (topW - baseW) * 0.5 * sz;
          const legLen = Math.hypot(dx, mh, dz);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, legLen, 6), matSuperGrey);
          leg.position.set((baseW + topW) * 0.25 * sx, baseY + mh * 0.5, mz + (baseW + topW) * 0.25 * sz);
          leg.rotation.z = Math.atan2(-dx, mh);
          leg.rotation.x = Math.atan2(dz, mh);
          grp.add(leg);
        }
      }
      // 3 horizontal lattice ring platforms + cross-yardarms
      for (let t = 0.28; t <= 0.96; t += 0.32) {
        const w = baseW + (topW - baseW) * t;
        addBox(grp, w + 0.4, 0.26, w + 0.4, matBeltSteel, 0, baseY + mh * t, mz);
      }
      addBox(grp, 11.8, 0.26, 0.26, matChrome, 0, topY - 3.8, mz);
      addBox(grp, 7.6,  0.22, 0.22, matChrome, 0, topY - 1.4, mz);

      // Rotating 3D Air-Search Radar Dish (direct child of grp, registered in `radars`)
      const dish = new THREE.Group();
      dish.position.set(0, topY + 1.4, mz);
      addCyl(dish, 0.42, 0.52, 1.4, 8, matBeltSteel, 0, -0.7, 0);
      addBox(dish, dishW, dishH, 0.45, matRadome, 0, 0.2, 0.25);
      addBox(dish, dishW * 0.88, dishH * 0.72, 0.55, matBeltSteel, 0, 0.2, -0.22);
      if (isTopPair) {
        // Back-to-back secondary Big Net parabolic lattice array
        addBox(dish, dishW * 1.15, dishH * 0.85, 0.30, matSuperGrey, 0, 0.2, -0.68);
      }
      grp.add(dish);
      radars.push(dish);
    };
    buildLatticeMast(14.5, deckY + 13.4, deckY + 27.5, 4.4, 1.6, 8.2, 2.7, true);
    buildLatticeMast(-25.5, deckY + 5.6, deckY + 23.0, 4.8, 1.5, 6.4, 2.3, false);

    // 6. WORKING ROTATING & ELEVATING TWIN AK-130 130mm L/70 BOW TURRET (wired to deckGuns!)
    const yawPiv = new THREE.Group();
    yawPiv.position.set(0, fcTopY, 60.5);
    addCyl(yawPiv, 2.65, 2.85, 1.35, 16, matHullGrey, 0, 0.68, 0);
    // Faceted trapezoidal AK-130 armored turret shell
    addBox(yawPiv, 4.8, 3.1, 6.4, matSuperGrey, 0, 2.85, -0.35);
    addBox(yawPiv, 4.4, 1.4, 1.8, matSuperGrey, 0, 2.45,  3.15, 0.34, 0, 0); // Sloped front face
    addBox(yawPiv, 4.2, 0.65, 5.2, matHullGrey, 0, 4.65, -0.55);            // Sloped turret roof
    // Side access hatch + rangefinder optic blisters
    for (const sx of [-1, 1]) {
      addBox(yawPiv, 0.35, 1.1, 1.4, matBeltSteel, sx * 2.45, 3.1, 1.6);
      addBox(yawPiv, 0.14, 1.4, 1.1, matBeltSteel, sx * 2.42, 2.4, -1.6);
    }

    const pitchPiv = new THREE.Group();
    pitchPiv.position.set(0, 2.85, 2.95);
    const barrelGrp = new THREE.Group();
    for (const bx of [-0.72, 0.72]) {
      // Canvas blast bag + heavy cooling jacket + tapered 130mm L/70 barrel + dark hollow bore
      addBox(barrelGrp, 0.68, 0.72, 0.95, matBlastBag, bx, 0, 0.45);
      addCyl(barrelGrp, 0.24, 0.28, 3.4, 12, matSuperGrey, bx, 0, 2.55, Math.PI * 0.5, 0, 0);
      addCyl(barrelGrp, 0.16, 0.22, 6.2, 12, matGunSteel,  bx, 0, 7.25, Math.PI * 0.5, 0, 0);
      addCyl(barrelGrp, 0.11, 0.11, 0.25, 8, matBore,      bx, 0, 10.30, Math.PI * 0.5, 0, 0);
    }
    pitchPiv.add(barrelGrp);
    yawPiv.add(pitchPiv);
    grp.add(yawPiv);

    bbDeckGuns.push({
      yawPiv, pitchPiv, barrelGrp,
      localPos: { x: 0, y: fcTopY + 2.85, z: 60.5 },
      group: "main", isMain: true, cal: 130, barrels: 2, barrelSpread: 0.72, barrelLen: 10.3,
      traverseRate: 0.52, elevRate: 0.48, rpm: 35, recoil: 0
    });
    grp.userData._deckGuns = bbDeckGuns;

    // 7. 4× AK-630M ROTARY 30mm CIWS DOMES (2 Forward Port/Stbd + 2 Aft Port/Stbd)
    const ciwsCoords = [[-6.8, deckY + 5.6, 26.0], [6.8, deckY + 5.6, 26.0], [-6.8, deckY + 5.6, -12.5], [6.8, deckY + 5.6, -12.5]];
    for (const [cx, cy, cz] of ciwsCoords) {
      addCyl(grp, 1.15, 1.38, 1.85, 12, matSuperGrey, cx, cy + 0.92, cz);
      const cDome = new THREE.Mesh(new THREE.SphereGeometry(1.12, 12, 10), matRadome);
      cDome.position.set(cx, cy + 2.15, cz); grp.add(cDome);
      addCyl(grp, 0.16, 0.22, 2.55, 8, matGunSteel, cx, cy + 1.55, cz + (cz > 0 ? 1.45 : -1.45), Math.PI * 0.5, 0, 0);
    }

    // 8. 8× STERN S-300F FORT-M NAVAL SAM REVOLVER VLS SILOS + 3R41 "TOP DOME" FIRE-CONTROL RADAR
    addBox(grp, 10.8, 0.92, 15.2, matBeltSteel, 0, deckY + 0.46, -37.0);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const vx = -2.65 + r * 5.3;
        const vz = -42.2 + c * 3.45;
        addCyl(grp, 1.05, 1.12, 0.34, 14, matSuperGrey, vx, deckY + 1.06, vz);
        addCyl(grp, 0.84, 0.84, 0.38, 14, matBootBlk,   vx, deckY + 1.08, vz);
        addBox(grp, 0.14, 0.42, 1.5, matYellowMk, vx, deckY + 1.10, vz);
      }
    }
    // Iconic Massive White 3R41 Volna ("Top Dome") Phased-Array SAM Fire-Control Radome
    addBox(grp, 6.4, 4.8, 6.8, matSuperGrey, 0, deckY + 7.4, -46.5);
    const topDome = new THREE.Mesh(new THREE.SphereGeometry(2.55, 16, 12), matRadome);
    topDome.position.set(0, deckY + 11.4, -46.5); grp.add(topDome);

    // Navigation & Masthead Lights
    addNavLight(-9.2, deckY + 12.2, 23.2, matNavRed, 0.42);
    addNavLight( 9.2, deckY + 12.2, 23.2, matNavGrn, 0.42);
    addNavLight( 0.0, deckY + 29.8, 14.5, matNavWht, 0.48);

    return {
      helmWheel: ctx.helmWheel,
      helmLever: ctx.helmLever,
      skirtMesh: ctx.skirtMesh,
      rampPivot: ctx.rampPivot,
      rampRestRotX: ctx.rampRestRotX,
      rampOpenRotX: ctx.rampOpenRotX
    };
  }

  KK.BoatModels.register("cruiser_atlant", build_cruiser_atlant);
})();
