// ============================================================================
// KRASNO-KAMENKA — NAVAL MESH BUILDER & 3D CUTAWAY X-RAY
// Modular BoatManager prototype extension (split from legacy boats.js)
// ============================================================================
Object.assign(KK.BoatManager.prototype, {
  _buildBoatMesh(boatId) {
    if (boatId === "lun_ekranoplan" && this._buildLunEkranoplanMesh) {
      return this._buildLunEkranoplanMesh();
    }
    const grp = new THREE.Group();
    const fans = [];
    const radars = [];
    let helmWheel = null;
    let helmLever = null;
    let skirtMesh = null;
    let rampPivot = null;
    let rampRestRotX = 0.0;
    let rampOpenRotX = 1.25;
    const navLightsGroup = new THREE.Group();
    let spotCone = null;
    let spotMountLocal = { x: 0, y: 4.0, z: 6.0 };
    const bayChains = [];

    const matHullDark = new THREE.MeshStandardMaterial({ color: 0x2f3840, roughness: 0.72, metalness: 0.38 });
    const matNavalGry = new THREE.MeshStandardMaterial({ map: this._getNavalTex("naval_steel"), color: 0xdbe3ea, roughness: 0.68, metalness: 0.30 });
    const matNavalLt  = new THREE.MeshStandardMaterial({ color: 0x7a8a96, roughness: 0.58, metalness: 0.28 });
    const matDeck     = new THREE.MeshStandardMaterial({ map: this._getNavalTex("steel_deck"), roughness: 0.86, metalness: 0.24 });
    const matRampTx   = new THREE.MeshStandardMaterial({ map: this._getNavalTex("hazard_ramp"), roughness: 0.76, metalness: 0.32 });
    const matRedOxide = new THREE.MeshStandardMaterial({ color: 0x7c2520, roughness: 0.78, metalness: 0.20 });
    const matSkirt    = new THREE.MeshStandardMaterial({ color: 0x171a1e, roughness: 0.94 });
    const matRed      = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.42, metalness: 0.25 });
    const matWhite    = new THREE.MeshStandardMaterial({ color: 0xedf2f7, roughness: 0.34, metalness: 0.16 });
    const matChrome   = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, roughness: 0.22, metalness: 0.88 });
    const matOrange   = new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.48 });
    const matGlass    = new THREE.MeshStandardMaterial({ color: 0x10293a, emissive: 0x0b3850, emissiveIntensity: 0.65, roughness: 0.14, metalness: 0.72 });
    const matRail     = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, roughness: 0.48, metalness: 0.68 });
    const matStripeY  = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const matNavRed   = new THREE.MeshBasicMaterial({ color: 0xff2a38 });
    const matNavGrn   = new THREE.MeshBasicMaterial({ color: 0x1cff68 });
    const matNavWht   = new THREE.MeshBasicMaterial({ color: 0xf4fcff });
    const matChainY   = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0x6b4400, roughness: 0.4, metalness: 0.65 });

    const addNavLight = (x, y, z, mat, rad = 0.28) => {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), mat);
      orb.position.set(x, y, z);
      navLightsGroup.add(orb);
    };

    const addTieDownBayVisual = (bx, by, bz, bw, bl) => {
      const lineL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, bl), matStripeY);
      lineL.position.set(bx - bw * 0.46, by + 0.03, bz); grp.add(lineL);
      const lineR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, bl), matStripeY);
      lineR.position.set(bx + bw * 0.46, by + 0.03, bz); grp.add(lineR);

      const chGrp = new THREE.Group();
      chGrp.position.set(bx, by + 0.06, bz);
      for (const cx of [-bw * 0.36, bw * 0.36]) {
        for (const cz of [-bl * 0.32, bl * 0.32]) {
          const chock = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.38), matChainY);
          chock.position.set(cx, 0.12, cz); chGrp.add(chock);
        }
      }
      for (const cz of [-bl * 0.30, bl * 0.30]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.72, 0.09, 0.09), matChainY);
        bar.position.set(0, 0.22, cz); chGrp.add(bar);
      }
      chGrp.visible = false;
      grp.add(chGrp);
      bayChains.push(chGrp);
    };

    const attachSearchlightHousing = (sx, sy, sz) => {
      spotMountLocal = { x: sx, y: sy, z: sz };
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.52, 10), matWhite);
      lamp.rotation.x = Math.PI / 2; lamp.position.set(sx, sy, sz); grp.add(lamp);
      spotCone = new THREE.Mesh(
        new THREE.ConeGeometry(7.5, 44, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: 0.12, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      spotCone.rotation.x = -Math.PI / 2 + 0.08;
      spotCone.position.set(sx, sy - 1.5, sz + 22.5);
      spotCone.visible = false;
      grp.add(spotCone);
    };

    const matConsole = new THREE.MeshStandardMaterial({ color: 0x1a222a, roughness: 0.72, metalness: 0.35 });
    const matRadarSc = new THREE.MeshBasicMaterial({ color: 0x19ff6e });
    const matPlotSc  = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const matBrass   = new THREE.MeshStandardMaterial({ color: 0xd9a016, roughness: 0.35, metalness: 0.8 });
    const matBridgeGlass = new THREE.MeshStandardMaterial({ color: 0x1a445c, emissive: 0x0a2636, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.6, transparent: true, opacity: 0.32 });

    const buildBridgeInterior = (bx, by, bz, bw, bl, scale = 1.0) => {
      const bGrp = new THREE.Group();
      bGrp.position.set(bx, by, bz);
      // Sloped Helm Console Dashboard
      const cons = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.86, 0.95 * scale, 0.95 * scale), matConsole);
      cons.position.set(0, 0.48 * scale, bl * 0.30); bGrp.add(cons);
      const topPanel = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.84, 0.14 * scale, 0.72 * scale), matHullDark);
      topPanel.position.set(0, 1.00 * scale, bl * 0.28); topPanel.rotation.x = 0.28; bGrp.add(topPanel);
      // Glowing Green Radar PPI Scope & Cyan Sonar/GPS Chart Plotter!
      const radSc = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.24 * scale, 0.05 * scale, 12), matRadarSc);
      radSc.rotation.x = Math.PI / 2 + 0.28; radSc.position.set(-bw * 0.24, 1.06 * scale, bl * 0.25); bGrp.add(radSc);
      const gpsSc = new THREE.Mesh(new THREE.BoxGeometry(0.55 * scale, 0.34 * scale, 0.05 * scale), matPlotSc);
      gpsSc.rotation.x = -0.25; gpsSc.position.set(bw * 0.24, 1.12 * scale, bl * 0.27); bGrp.add(gpsSc);
      // Brass Compass Binnacle on Centerline
      const binn = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.20 * scale, 0.42 * scale, 10), matBrass);
      binn.position.set(0, 1.16 * scale, bl * 0.32); bGrp.add(binn);
      // Animated Ship's Helm Wheel!
      helmWheel = new THREE.Group();
      helmWheel.position.set(0, 1.06 * scale, bl * 0.10);
      const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.32 * scale, 0.04 * scale, 8, 16), matBrass);
      helmWheel.add(wRim);
      for (let sp = 0; sp < 4; sp++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.78 * scale, 6), matBrass);
        spoke.rotation.z = (sp / 4) * Math.PI; helmWheel.add(spoke);
      }
      bGrp.add(helmWheel);
      // Animated Engine Telegraph Throttle Lever!
      helmLever = new THREE.Group();
      helmLever.position.set(bw * 0.16, 1.02 * scale, bl * 0.16);
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.42 * scale, 6), matChrome);
      stalk.position.y = 0.20 * scale; helmLever.add(stalk);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 6), matRed);
      knob.position.y = 0.42 * scale; helmLever.add(knob);
      bGrp.add(helmLever);
      // Captain's Swivel Helm Chair
      const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, 0.65 * scale, 8), matHullDark);
      chairBase.position.set(0, 0.32 * scale, -bl * 0.16); bGrp.add(chairBase);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62 * scale, 0.14 * scale, 0.58 * scale), matSkirt);
      seat.position.set(0, 0.68 * scale, -bl * 0.16); bGrp.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.60 * scale, 0.72 * scale, 0.12 * scale), matSkirt);
      back.position.set(0, 1.05 * scale, -bl * 0.26); bGrp.add(back);
      // Overhead VHF Radio & Instrument Box
      const ovh = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.70, 0.28 * scale, 0.48 * scale), matConsole);
      ovh.position.set(0, 2.05 * scale, bl * 0.22); bGrp.add(ovh);
      // Corner Structural Window Mullions + Translucent Bridge Glass!
      for (const mx of [-bw * 0.46, -bw * 0.16, bw * 0.16, bw * 0.46]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.14 * scale, 1.45 * scale, 0.14 * scale), matNavalLt);
        pil.position.set(mx, 1.55 * scale, bl * 0.44); bGrp.add(pil);
      }
      const fwdGlass = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.90, 1.25 * scale, 0.06 * scale), matBridgeGlass);
      fwdGlass.position.set(0, 1.55 * scale, bl * 0.46); bGrp.add(fwdGlass);
      grp.add(bGrp);
    };

    if (boatId === "zubr") {
      // ======================================================================
      // PROJEKT 12322 "ZUBR" LCAC HOVERCRAFT — MUSEUM-GRADE 52.0m × 22.0m!
      // ======================================================================
      const matZubrSide = new THREE.MeshStandardMaterial({ map: this._getNavalTex("zubr_side"), roughness: 0.66, metalness: 0.30 });

      // 1. Segmented Pleated Rubber Air-Cushion Skirt Group (deflates smoothly on Anchor!)
      skirtMesh = new THREE.Group();
      const skirtCore = new THREE.Mesh(new THREE.BoxGeometry(20.6, 2.05, 49.4), matSkirt);
      skirtCore.position.set(0, 1.02, 0); skirtMesh.add(skirtCore);
      // Pleated rubber cushion fingers along both sides & bow!
      const fingerGeo = new THREE.CylinderGeometry(0.95, 1.05, 2.08, 7);
      for (let fz = -22.5; fz <= 22.5; fz += 2.5) {
        for (const sx of [-10.5, 10.5]) {
          const fg = new THREE.Mesh(fingerGeo, matSkirt);
          fg.position.set(sx, 1.04, fz); skirtMesh.add(fg);
        }
      }
      for (let fx = -9.0; fx <= 9.0; fx += 2.25) {
        const fg = new THREE.Mesh(fingerGeo, matSkirt);
        fg.position.set(fx, 1.04, 24.9); skirtMesh.add(fg);
      }
      grp.add(skirtMesh);

      // 2. Faceted Tapered Armored Hull Base + Ribbed Steel Well-Deck!
      const zHullV = [
        [-10.4, 2.02, -24.5], [ 10.4, 2.02, -24.5], [-10.4, 2.02, 16.5], [ 10.4, 2.02, 16.5],
        [-7.6,  2.02,  24.2], [  7.6, 2.02,  24.2],
        [-10.2, 3.10, -24.2], [ 10.2, 3.10, -24.2], [-10.2, 3.10, 16.5], [ 10.2, 3.10, 16.5],
        [-7.2,  3.10,  23.8], [  7.2, 3.10,  23.8]
      ];
      const zHullF = [
        [0,1,7,6], [0,6,8,2], [1,3,9,7], [2,8,10,4], [3,5,11,9], [4,10,11,5],
        [6,7,9,8], [8,9,11,10]
      ];
      grp.add(this._buildFacetedMesh(zHullV, zHullF, matNavalGry, 0.05));

      const deck = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.16, 36.2), matDeck);
      deck.position.set(0, 3.14, 2.0); deck.receiveShadow = true; grp.add(deck);
      for (const b of KK.BOATS.zubr.bays) addTieDownBayVisual(b.x, 3.20, b.z, 5.4, 9.2);

      // 3. Faceted Port & Starboard Armored Sponsons with "770" Hull Number, Intakes, Life-Rafts & Bollards!
      for (const sx of [-1, 1]) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.6, 41.5), matNavalGry);
        sp.position.set(sx * 8.4, 4.4, -1.2); grp.add(sp);
        const noseBevel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.5, 5.2), matNavalGry);
        noseBevel.position.set(sx * 7.8, 4.35, 20.6); noseBevel.rotation.y = -sx * 0.28; grp.add(noseBevel);
        // Hull number "770" plaque on forward flank
        const sidePl = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 2.2), matZubrSide);
        sidePl.position.set(sx * 10.24, 4.45, 8.5); sidePl.rotation.y = sx * Math.PI * 0.5; grp.add(sidePl);
        // Walkable catwalk handrails + safety stanchions
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 40.8), matRail);
        rail.position.set(sx * 10.1, 6.55, -1.2); grp.add(rail);
        for (let rz = -20; rz <= 18; rz += 6.3) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 5), matRail);
          st.position.set(sx * 10.1, 6.1, rz); grp.add(st);
        }
        // Turbine air-intake louvers + twin white inflatable life-raft canisters + mooring bollards
        for (let lv = 0; lv < 5; lv++) {
          const intake = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.15, 2.4), matHullDark);
          intake.position.set(sx * 10.25, 4.45, -15 + lv * 4.4); grp.add(intake);
        }
        for (const lz of [-8.0, -5.8]) {
          const raft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.45, 10), matWhite);
          raft.rotation.x = Math.PI / 2; raft.position.set(sx * 9.3, 6.05, lz); grp.add(raft);
        }
        for (const bz of [17.5, 2.0, -14.5]) {
          const boll = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.65, 8), matHullDark);
          boll.position.set(sx * 7.0, 5.95, bz); grp.add(boll);
        }
      }

      // 4. Multi-Tier Starboard Armored Bridge + Sloped Glass + Spinning Radar + Exhaust Stacks + Twin AK-630 CIWS!
      const bridgeLower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 10.8), matNavalGry);
      bridgeLower.position.set(7.8, 6.9, 7.6); grp.add(bridgeLower);
      const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 7.6), matNavalLt);
      bridgeRoof.position.set(7.8, 10.65, 8.4); grp.add(bridgeRoof);
      const bridgeBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.3, 1.6), matNavalLt);
      bridgeBack.position.set(7.8, 9.45, 5.4); grp.add(bridgeBack);
      buildBridgeInterior(7.8, 8.32, 9.2, 3.6, 5.6, 1.05);
      // Exterior bridge wing walkway + whip radio antennas!
      const wingDeck = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 4.6), matDeck);
      wingDeck.position.set(10.5, 8.32, 8.8); grp.add(wingDeck);
      for (const az of [6.4, 7.6]) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 5.2, 5), matChrome);
        ant.position.set(9.7, 13.2, az); grp.add(ant);
      }
      const bVisor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 1.2), matHullDark);
      bVisor.position.set(7.8, 9.9, 12.2); bVisor.rotation.x = 0.22; grp.add(bVisor);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 6.8, 8), matHullDark);
      mast.position.set(7.8, 13.2, 6.4); grp.add(mast);
      const radBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.34, 0.48), matWhite);
      radBar.position.set(7.8, 15.8, 6.4); grp.add(radBar);
      radars.push(radBar);

      // Twin angled gas-turbine exhaust stacks behind bridge
      for (const sx of [-7.6, 7.6]) {
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 2.8, 10), matHullDark);
        stack.position.set(sx, 6.9, -12.5); stack.rotation.x = -0.25; grp.add(stack);
        // Twin AK-630 30mm Rotary CIWS Turrets with barrels!
        const ciws = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.12, 1.65, 12), matNavalLt);
        ciws.position.set(sx, 6.45, 16.6); grp.add(ciws);
        const ciwsBar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.2, 8), matHullDark);
        ciwsBar.rotation.x = Math.PI / 2 - 0.12; ciwsBar.position.set(sx, 6.65, 18.2); grp.add(ciwsBar);
      }

      // 5. Ribbed Hazard-Striped Articulating Hydraulic Bow Ramp!
      rampPivot = new THREE.Group();
      rampPivot.position.set(0, 3.08, 20.2);
      const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.40, 7.0), matRampTx);
      rampSlab.position.set(0, 0, 3.5); rampPivot.add(rampSlab);
      rampRestRotX = -1.18; rampOpenRotX = 0.26;
      rampPivot.rotation.x = rampRestRotX;
      grp.add(rampPivot);

      // 6. Three 5.2m Shrouded Propulsor Ducts + Rudder Vanes + 4-Blade Turbines!
      for (const fx of [-6.0, 0, 6.0]) {
        const duct = new THREE.Mesh(new THREE.CylinderGeometry(2.68, 2.68, 2.4, 16, 1, true), matHullDark);
        duct.rotation.x = Math.PI / 2; duct.position.set(fx, 6.25, -21.5); grp.add(duct);
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.70, 2.7, 2.0), matNavalGry);
        pylon.position.set(fx, 3.9, -21.5); grp.add(pylon);
        for (const vx of [-0.9, 0.9]) {
          const vane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.4, 1.2), matNavalLt);
          vane.position.set(fx + vx, 6.25, -23.0); grp.add(vane);
        }
        const hub = new THREE.Group(); hub.position.set(fx, 6.25, -21.4);
        const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 8), matHullDark);
        noseCone.rotation.x = Math.PI / 2; hub.add(noseCone);
        for (let b = 0; b < 4; b++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.8, 0.12), matWhite);
          bl.rotation.z = (b / 4) * Math.PI; hub.add(bl);
        }
        grp.add(hub); fans.push(hub);
      }

      addNavLight(-10.2, 6.8,  16.5, matNavRed, 0.44);
      addNavLight( 10.2, 6.8,  16.5, matNavGrn, 0.44);
      addNavLight(  7.8, 16.6,  6.4, matNavWht, 0.46);
      addNavLight(  0.0, 6.9, -23.2, matNavWht, 0.40);
      attachSearchlightHousing(7.8, 10.2, 12.2);

    } else if (boatId === "serna") {
      // ======================================================================
      // PROJEKT 11770 "SERNA" TANK LANDING BARGE — MUSEUM-GRADE 28.0m × 9.2m!
      // ======================================================================
      const matSernaSide = new THREE.MeshStandardMaterial({ map: this._getNavalTex("serna_side"), roughness: 0.68, metalness: 0.30 });

      // Chined Faceted Steel Hull + Red-Oxide Anti-Fouling Waterline!
      const sVerts = [
        [-4.0, -0.30, -13.6], [ 4.0, -0.30, -13.6], [-4.1, -0.30, 10.8], [ 4.1, -0.30, 10.8], [-3.4, -0.10, 13.6], [ 3.4, -0.10, 13.6],
        [-4.6,  1.92, -13.8], [ 4.6,  1.92, -13.8], [-4.6,  1.92, 11.2], [ 4.6,  1.92, 11.2], [-3.6,  2.10, 14.0], [ 3.6,  2.10, 14.0]
      ];
      const sFaces = [
        [0,1,7,6], [0,6,8,2], [1,3,9,7], [2,8,10,4], [3,5,11,9], [4,10,11,5],
        [6,7,9,8], [8,9,11,10]
      ];
      grp.add(this._buildFacetedMesh(sVerts, sFaces, matNavalGry, 0.08));
      const waterline = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.55, 26.8), matRedOxide);
      waterline.position.set(0, 0.05, 0.0); grp.add(waterline);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 20.0), matDeck);
      deck.position.set(0, 1.96, 2.2); deck.receiveShadow = true; grp.add(deck);
      for (const b of KK.BOATS.serna.bays) addTieDownBayVisual(b.x, 2.02, b.z, 5.2, 8.2);

      // Thick Bulwarks, Rubber Dock Fenders, "D-144" Hull Numbers, Catwalks & Ramp Winch Drums!
      for (const sx of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.55, 22.8), matNavalGry);
        wall.position.set(sx * 3.95, 2.66, 0.8); grp.add(wall);
        const sidePl = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 1.45), matSernaSide);
        sidePl.position.set(sx * 4.58, 2.68, 3.0); sidePl.rotation.y = sx * Math.PI * 0.5; grp.add(sidePl);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 22.0), matRail);
        rail.position.set(sx * 4.5, 4.18, 0.8); grp.add(rail);
        for (let fz = -9; fz <= 9; fz += 4.5) {
          const fender = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.15, 8), matSkirt);
          fender.position.set(sx * 4.68, 1.25, fz); grp.add(fender);
        }
        // Bow ramp winch drum & lift cable stanchion
        const winch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.65, 8), matHullDark);
        winch.rotation.z = Math.PI / 2; winch.position.set(sx * 3.85, 3.65, 11.4); grp.add(winch);
      }

      // Detailed Aft Wheelhouse, Brow Visor, Life Buoys, Exhaust Pipes & Spinning Radar!
      const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.6, 5.4), matNavalLt);
      cabinBase.position.set(0, 2.75, -10.8); grp.add(cabinBase);
      const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.28, 5.8), matNavalLt);
      cabinRoof.position.set(0, 5.38, -10.8); grp.add(cabinRoof);
      const cabinBack = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.85, 1.4), matNavalLt);
      cabinBack.position.set(0, 4.42, -12.8); grp.add(cabinBack);
      buildBridgeInterior(0, 3.55, -10.2, 5.6, 4.2, 0.90);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 0.85), matHullDark);
      visor.position.set(0, 4.82, -7.85); visor.rotation.x = 0.22; grp.add(visor);
      for (const sx of [-3.95, 3.95]) {
        const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 8, 14), matOrange);
        buoy.rotation.y = Math.PI / 2; buoy.position.set(sx, 3.6, -10.6); grp.add(buoy);
        const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.4, 8), matHullDark);
        exh.position.set(sx * 0.65, 5.8, -12.6); grp.add(exh);
      }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 4.5, 8), matHullDark);
      mast.position.set(0, 7.2, -11.0); grp.add(mast);
      const radBar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.36), matWhite);
      radBar.position.set(0, 9.2, -11.0); grp.add(radBar);
      radars.push(radBar);

      rampPivot = new THREE.Group();
      rampPivot.position.set(0, 1.94, 12.2);
      const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 4.8), matRampTx);
      rampSlab.position.set(0, 0, 2.4); rampPivot.add(rampSlab);
      rampRestRotX = -1.20; rampOpenRotX = 0.24;
      rampPivot.rotation.x = rampRestRotX;
      grp.add(rampPivot);

      addNavLight(-4.5, 4.2,  10.5, matNavRed, 0.30);
      addNavLight( 4.5, 4.2,  10.5, matNavGrn, 0.30);
      addNavLight( 0.0, 9.6, -11.0, matNavWht, 0.34);
      addNavLight( 0.0, 4.8, -13.6, matNavWht, 0.28);
      attachSearchlightHousing(0, 5.4, -8.1);

    } else if (boatId === "patrol") {
      // ======================================================================
      // KRASNAYA UTILITY PATROL BOAT — DEEP-V FACETED 14.8m × 5.0m!
      // ======================================================================
      const matPatSide = new THREE.MeshStandardMaterial({ map: this._getNavalTex("patrol_side"), roughness: 0.44, metalness: 0.22 });
      const pVerts = [
        [-2.0, -0.10, -6.6], [ 2.0, -0.10, -6.6], [-2.1, -0.10, 3.6], [ 2.1, -0.10, 3.6], [0, 0.05, 8.2],
        [-2.5,  1.42, -6.7], [ 2.5,  1.42, -6.7], [-2.5,  1.52, 4.0], [ 2.5,  1.52, 4.0], [0, 1.85, 8.8]
      ];
      const pFaces = [
        [0,1,6,5], [0,5,7,2], [1,3,8,6], [2,7,9,4], [3,4,9,8],
        [5,6,8,7], [7,8,9]
      ];
      grp.add(this._buildFacetedMesh(pVerts, pFaces, matPatSide, 0.14));

      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 7.4), matDeck);
      deck.position.set(0, 1.44, -2.6); deck.receiveShadow = true; grp.add(deck);
      addTieDownBayVisual(0, 1.50, -2.6, 3.2, 5.6);

      // Black rubber rub-rail along gunwales + chrome bow rails
      for (const sx of [-1, 1]) {
        const rub = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 10.8), matSkirt);
        rub.position.set(sx * 2.52, 1.42, -1.4); grp.add(rub);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 7.0), matChrome);
        rail.position.set(sx * 2.35, 2.18, -2.6); grp.add(rail);
      }

      // Detailed Wheelhouse with Brow Visor, Radar Dome & Life Buoy
      const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.88, 4.0), matWhite);
      cabinBase.position.set(0, 1.86, 2.8); grp.add(cabinBase);
      const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.20, 4.2), matWhite);
      cabinRoof.position.set(0, 3.58, 2.8); grp.add(cabinRoof);
      buildBridgeInterior(0, 2.26, 2.9, 2.9, 3.4, 0.65);
      // Articulating Stern Car Loading Ramp!
      rampPivot = new THREE.Group();
      rampPivot.position.set(0, 1.44, -6.5);
      const pRamp = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 4.0), matRampTx);
      pRamp.position.set(0, 0, -2.0); rampPivot.add(pRamp);
      rampRestRotX =  1.25; // Folded up against transom in transit
      rampOpenRotX = -0.22; // Lowered back onto pier when UNLOCKED!
      rampPivot.rotation.x = rampRestRotX;
      grp.add(rampPivot);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.12, 0.72), matHullDark);
      visor.position.set(0, 3.44, 4.78); visor.rotation.x = 0.24; grp.add(visor);
      const radome = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.36, 12), matWhite);
      radome.position.set(0, 3.72, 2.6); grp.add(radome);

      // Twin High-Output Marine Outboards with Lower Units & Chrome Props!
      for (const ox of [-1.05, 1.05]) {
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.92), matSkirt);
        cowl.position.set(ox, 1.55, -7.1); grp.add(cowl);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.42), matHullDark);
        leg.position.set(ox, 0.65, -7.15); grp.add(leg);
        const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 6), matChrome);
        prop.rotation.x = Math.PI / 2; prop.position.set(ox, 0.25, -7.42); grp.add(prop);
      }
      addNavLight(-2.4, 2.7, 4.3, matNavRed, 0.22);
      addNavLight( 2.4, 2.7, 4.3, matNavGrn, 0.22);
      addNavLight( 0.0, 4.2, 2.6, matNavWht, 0.24);
      attachSearchlightHousing(0, 3.65, 4.7);

    } else if (boatId === "strela") {
      // ======================================================================
      // STRELA-X1 OFFSHORE SPEEDBOAT — RAZOR-SHARP 9.4m × 2.5m RACING HYDROPLANE!
      // ======================================================================
      const matStrela = new THREE.MeshStandardMaterial({ map: this._getNavalTex("strela_livery"), roughness: 0.28, metalness: 0.32 });
      const stVerts = [
        [-1.05, 0.02, -4.1], [ 1.05, 0.02, -4.1], [-1.10, 0.04, 1.6], [ 1.10, 0.04, 1.6], [0, 0.28, 5.3],
        [-1.25, 0.78, -4.1], [ 1.25, 0.78, -4.1], [-1.28, 0.86, 1.8], [ 1.28, 0.86, 1.8], [0, 0.88, 5.4]
      ];
      const stFaces = [
        [0,1,6,5], [0,5,7,2], [1,3,8,6], [2,7,9,4], [3,4,9,8],
        [5,6,8,7], [7,8,9]
      ];
      grp.add(this._buildFacetedMesh(stVerts, stFaces, matStrela, 0.16));

      // Tinted Wrap-Around Fighter Canopy + Visible Bucket Seat & Steering Wheel!
      const cockpitWell = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.26, 2.1), matSkirt);
      cockpitWell.position.set(0, 0.82, -0.35); grp.add(cockpitWell);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.20), matRed);
      seat.position.set(0, 1.06, -0.95); seat.rotation.x = -0.22; grp.add(seat);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12), matChrome);
      wheel.position.set(0, 1.08, 0.25); wheel.rotation.x = -0.35; grp.add(wheel);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.50, 2.45), matGlass);
      canopy.position.set(0, 1.08, -0.15); grp.add(canopy);
      const cowlScoop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 1.85), matRed);
      cowlScoop.position.set(0, 0.96, -2.45); grp.add(cowlScoop);

      // Aggressive Rear Racing Aero Wing + Twin Chrome Exhaust Tips + Twin Racing Outboards!
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.10, 0.56), matRed);
      wing.position.set(0, 1.48, -3.75); grp.add(wing);
      for (const sx of [-0.95, 0.95]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.34), matSkirt);
        strut.position.set(sx, 1.15, -3.75); grp.add(strut);
      }
      for (const ox of [-0.52, 0.52]) {
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 8), matChrome);
        tip.rotation.x = Math.PI / 2; tip.position.set(ox, 0.72, -4.25); grp.add(tip);
        const ob = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.58), matSkirt);
        ob.position.set(ox, 0.55, -4.35); grp.add(ob);
      }
      addNavLight(-1.24, 0.88, 2.2, matNavRed, 0.16);
      addNavLight( 1.24, 0.88, 2.2, matNavGrn, 0.16);
      addNavLight( 0.0,  1.60, -3.75, matNavWht, 0.16);
      attachSearchlightHousing(0, 0.95, 2.4);
    } else if (boatId === "liberty") {
      // ======================================================================
      // MUSEUM-GRADE WW2 EC2-S-C1 LIBERTY-CLASS CARGO SHIP ("SS KRASNAYA LIBERTY")
      // 112m LOA × 16.8m Beam • Extruded Raked Flared Bow • Cruiser Stern
      // 5 Cargo Holds • 3 Kingpost Masts • 3-Tier Bridge • Funnel • Rotating Guns
      // ======================================================================
      const matLibGrey  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("naval_steel"), color: 0x86929d, roughness: 0.72, metalness: 0.28 });
      const matLibDark  = new THREE.MeshStandardMaterial({ color: 0x434d57, roughness: 0.76, metalness: 0.34 });
      const matBootBlk  = new THREE.MeshStandardMaterial({ color: 0x161a1e, roughness: 0.85, metalness: 0.22 });
      const matTarp     = new THREE.MeshStandardMaterial({ color: 0x3a443b, roughness: 0.94, metalness: 0.05 });
      const matBuff     = new THREE.MeshStandardMaterial({ color: 0xd1a256, roughness: 0.64, metalness: 0.16 });
      const matGunSteel = new THREE.MeshStandardMaterial({ color: 0x353d46, roughness: 0.42, metalness: 0.74 });

      // Helper: mathematically exact 2D WW2 Liberty Ship hull planform (100% outward normals via ExtrudeGeometry!)
      // Shape coords (x = beam, y = -z so after rotateX(-PI/2) +z is Bow and -z is Stern!)
      const makeShipPlanform = (halfB, bowZ, sternZ, shoulderFwdZ, shoulderAftZ) => {
        const sh = new THREE.Shape();
        sh.moveTo(0, -bowZ);
        sh.quadraticCurveTo(halfB * 0.68, -(bowZ - 5.5), halfB, -shoulderFwdZ);
        sh.lineTo(halfB, -shoulderAftZ);
        sh.quadraticCurveTo(halfB * 0.94, -(sternZ + 3.2), halfB * 0.42, -sternZ);
        sh.quadraticCurveTo(0, -(sternZ - 1.2), -halfB * 0.42, -sternZ);
        sh.quadraticCurveTo(-halfB * 0.94, -(sternZ + 3.2), -halfB, -shoulderAftZ);
        sh.lineTo(-halfB, -shoulderFwdZ);
        sh.quadraticCurveTo(-halfB * 0.68, -(bowZ - 5.5), 0, -bowZ);
        return sh;
      };
      const addExtrudedTier = (shape, height, yBottom, mat) => {
        const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 14 });
        geo.rotateX(-Math.PI * 0.5);
        const m = new THREE.Mesh(geo, mat);
        m.position.y = yBottom;
        grp.add(m);
        return m;
      };

      // 1. Multi-tier raked hull: Red-oxide underwater hull -> Black boot-topping -> Haze-grey freeboard -> Steel weather deck
      addExtrudedTier(makeShipPlanform(7.85, 53.0, -53.2, 34.0, -37.0), 3.15, -2.80, matRedOxide);
      addExtrudedTier(makeShipPlanform(8.15, 54.4, -54.2, 35.0, -37.5), 0.90,  0.35, matBootBlk);
      addExtrudedTier(makeShipPlanform(8.40, 56.0, -55.0, 36.0, -38.0), 3.55,  1.25, matLibGrey);
      addExtrudedTier(makeShipPlanform(8.20, 55.6, -54.6, 35.8, -37.8), 0.14,  4.78, matDeck);

      // 2. Raised Forecastle Deck (bow z = +39..+56) with anchor windlass & twin hawsepipes
      const focsleShape = new THREE.Shape();
      focsleShape.moveTo(0, -56.0);
      focsleShape.quadraticCurveTo(8.4 * 0.68, -50.5, 8.2, -39.0);
      focsleShape.lineTo(-8.2, -39.0);
      focsleShape.quadraticCurveTo(-8.4 * 0.68, -50.5, 0, -56.0);
      addExtrudedTier(focsleShape, 1.45, 4.82, matLibGrey);
      const windlass = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 2.2), matLibDark);
      windlass.position.set(0, 6.82, 43.0); grp.add(windlass);
      for (const sx of [-5.2, 5.2]) {
        const hawse = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 6, 10), matBootBlk);
        hawse.position.set(sx, 4.6, 49.5); hawse.rotation.y = sx > 0 ? 0.55 : -0.55; grp.add(hawse);
      }

      // 3. Raised Aft Poop Deck (stern z = -43..-54.5, cleanly clear of the aft transom ramp!)
      const poopShape = new THREE.Shape();
      poopShape.moveTo(-8.1, 43.0);
      poopShape.lineTo(8.1, 43.0);
      poopShape.quadraticCurveTo(7.7, 50.8, 3.4, 54.4);
      poopShape.quadraticCurveTo(0, 55.2, -3.4, 54.4);
      poopShape.quadraticCurveTo(-7.7, 50.8, -8.1, 43.0);
      addExtrudedTier(poopShape, 1.40, 4.82, matLibGrey);

      // Side bulwarks along forward & aft well decks
      for (const sx of [-8.22, 8.22]) {
        const bwFwd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 31.5), matLibGrey);
        bwFwd.position.set(sx, 5.38, 23.2); grp.add(bwFwd);
        const bwAft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 31.0), matLibGrey);
        bwAft.position.set(sx, 5.38, -27.5); grp.add(bwAft);
      }

      // 4. 5 Cargo Holds (Coamings + Canvas Tarps; Holds 2 & 4 flush-plated for 4 vehicle tie-down bays!)
      const hatchZ = [34.5, 23.5, 13.0, -25.0, -36.5];
      for (let hi = 0; hi < hatchZ.length; hi++) {
        const hz = hatchZ[hi];
        const isVehHold = (hi === 1 || hi === 3);
        const coaming = new THREE.Mesh(new THREE.BoxGeometry(7.2, isVehHold ? 0.16 : 0.90, 7.4), matLibDark);
        coaming.position.set(0, 4.92 + (isVehHold ? 0.04 : 0.42), hz); grp.add(coaming);
        const tarp = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 7.0), matTarp);
        tarp.position.set(0, 4.96 + (isVehHold ? 0.10 : 0.88), hz); grp.add(tarp);
      }

      // 5. 3 Static Kingpost Mast Houses + Paired Rigged Cargo Derrick Booms
      const mastZ = [29.0, 18.2, -30.8];
      for (let mi = 0; mi < mastZ.length; mi++) {
        const mz = mastZ[mi];
        const mastHouse = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.1, 4.0), matLibGrey);
        mastHouse.position.set(0, 5.95, mz); grp.add(mastHouse);
        const mainMast = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.40, 21.0, 8), matLibDark);
        mainMast.position.set(0, 16.4, mz); grp.add(mainMast);
        const crossTree = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 0.42), matLibDark);
        crossTree.position.set(0, 20.6, mz); grp.add(crossTree);
        for (const sx of [-2.2, 2.2]) {
          for (const dz of [-1, 1]) {
            const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 12.8, 6), matBuff);
            boom.position.set(sx, 11.2, mz + dz * 4.2);
            boom.rotation.x = dz * 0.62;
            boom.rotation.z = sx > 0 ? -0.12 : 0.12;
            grp.add(boom);
          }
        }
      }

      // 6. Iconic 3-Tier Midship Bridge Superstructure (z = -12..+8) + Detailed Helm Interior
      const deckHouse1 = new THREE.Mesh(new THREE.BoxGeometry(13.8, 3.2, 19.0), matLibGrey);
      deckHouse1.position.set(0, 6.45, -2.0); grp.add(deckHouse1);
      const deckHouse2 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.8, 14.2), matWhite);
      deckHouse2.position.set(0, 9.45, -1.6); grp.add(deckHouse2);
      const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.25, 3.4), matWhite);
      bridgeWings.position.set(0, 11.45, 2.2); grp.add(bridgeWings);
      const wheelhouseBack = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.7, 3.4), matWhite);
      wheelhouseBack.position.set(0, 12.2, 0.4); grp.add(wheelhouseBack);
      const wheelhouseRoof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 5.4), matWhite);
      wheelhouseRoof.position.set(0, 13.65, 1.4); grp.add(wheelhouseRoof);
      buildBridgeInterior(0, 10.95, 2.1, 7.4, 3.2, 1.05);

      // Tall Raked Buff-and-Black Steam Funnel (aft of wheelhouse)
      const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.70, 2.05, 8.8, 14), matBuff);
      funnel.position.set(0, 15.0, -5.0); funnel.rotation.x = -0.10; grp.add(funnel);
      const funnelTop = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.78, 2.2, 14), matBootBlk);
      funnelTop.position.set(0, 18.4, -5.35); funnelTop.rotation.x = -0.10; grp.add(funnelTop);

      // 4 Davit-Mounted Orange/White Lifeboats on Boat Deck
      for (const sx of [-6.4, 6.4]) {
        for (const lz of [-5.6, -0.2]) {
          const lboat = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.90, 4.4), matOrange);
          lboat.position.set(sx, 10.6, lz); grp.add(lboat);
          const lcap = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.24, 4.1), matWhite);
          lcap.position.set(sx, 11.10, lz); grp.add(lcap);
        }
      }

      // Clean Static Bridge Signal Mast (no mystery floating spinning bars!)
      const sigMast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.20, 6.5, 6), matLibDark);
      sigMast.position.set(0, 17.0, 1.2); grp.add(sigMast);
      const yardArm = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 0.16), matLibDark);
      yardArm.position.set(0, 18.8, 1.2); grp.add(yardArm);

      // 7. Clean Stern Transom Vehicle Ramp (hinged cleanly at aft edge z = -54.8, folds UPWARD!)
      rampPivot = new THREE.Group();
      rampPivot.position.set(0, 4.82, -54.8);
      const libRamp = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.32, 12.5), matRampTx);
      libRamp.position.set(0, 0, -6.25);
      rampPivot.add(libRamp);
      rampRestRotX =  1.28; // Folded cleanly upward against stern transom in transit
      rampOpenRotX = -0.20; // Lowered smoothly onto harbor pier when UNLOCKED [U]!
      rampPivot.rotation.x = rampRestRotX;
      grp.add(rampPivot);

      // Standard yellow vehicle tie-down bay markings & lock chocks for the 4 heavy bays
      const libBays = KK.BOATS.liberty ? KK.BOATS.liberty.bays : [];
      for (let bi = 0; bi < libBays.length; bi++) {
        addTieDownBayVisual(libBays[bi].x, 4.94, libBays[bi].z, 4.8, 9.6);
      }

      // 8. ARTICULATED WW2 NAVAL TURRETS: Bow 3"/50 (76mm) + Stern 5"/38 (127mm) Main Gun!
      // Smoothly slew in yaw & elevate in pitch toward live aim every frame, with visible barrel recoil!
      const buildDeckGun = (gx, gy, gz, calScale, isMain) => {
        const tub = new THREE.Mesh(new THREE.CylinderGeometry(2.55 * calScale, 2.75 * calScale, 1.25, 14), matLibDark);
        tub.position.set(gx, gy, gz); grp.add(tub);
        const tubFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.35 * calScale, 2.35 * calScale, 0.16, 14), matDeck);
        tubFloor.position.set(gx, gy + 0.58, gz); grp.add(tubFloor);

        const yawPiv = new THREE.Group();
        yawPiv.position.set(gx, gy + 0.85, gz);
        // Pedestal + armored gun shield
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * calScale, 0.72 * calScale, 0.95 * calScale, 10), matGunSteel);
        ped.position.y = 0.45 * calScale; yawPiv.add(ped);
        const shieldFront = new THREE.Mesh(new THREE.BoxGeometry(2.1 * calScale, 1.55 * calScale, 0.24 * calScale), matGunSteel);
        shieldFront.position.set(0, 0.95 * calScale, 0.95 * calScale); shieldFront.rotation.x = -0.18; yawPiv.add(shieldFront);
        for (const sx of [-1, 1]) {
          const shieldSide = new THREE.Mesh(new THREE.BoxGeometry(0.20 * calScale, 1.45 * calScale, 1.9 * calScale), matGunSteel);
          shieldSide.position.set(sx * 1.05 * calScale, 0.92 * calScale, 0.05 * calScale); yawPiv.add(shieldSide);
        }
        const shieldRoof = new THREE.Mesh(new THREE.BoxGeometry(2.2 * calScale, 0.18 * calScale, 1.6 * calScale), matGunSteel);
        shieldRoof.position.set(0, 1.65 * calScale, 0.18 * calScale); yawPiv.add(shieldRoof);

        // Elevating trunnion + recoiling barrel group
        const pitchPiv = new THREE.Group();
        pitchPiv.position.set(0, 1.02 * calScale, 0.35 * calScale);
        const barrelGrp = new THREE.Group();
        const breech = new THREE.Mesh(new THREE.BoxGeometry(0.52 * calScale, 0.50 * calScale, 1.35 * calScale), matLibDark);
        breech.position.z = -0.25 * calScale; barrelGrp.add(breech);
        const brlLen = isMain ? 6.4 : 4.4;
        const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * calScale, 0.22 * calScale, brlLen, 10), matGunSteel);
        brl.rotation.x = Math.PI * 0.5;
        brl.position.z = brlLen * 0.5;
        barrelGrp.add(brl);
        pitchPiv.add(barrelGrp);
        yawPiv.add(pitchPiv);
        grp.add(yawPiv);
        return {
          yawPiv, pitchPiv, barrelGrp, recoil: 0,
          localPos: { x: gx, y: gy + 1.85, z: gz },
          group: isMain ? "main" : "secondary", isMain, cal: isMain ? 127 : 76,
          traverseRate: isMain ? 0.28 : 0.36, elevRate: 0.32, rpm: isMain ? 24 : 42,
          barrelLen: brlLen + 0.5
        };
      };
      grp.userData._deckGuns = [
        buildDeckGun(0, 6.90, 48.8, 0.92, false),  // Bow 3"/50 (76mm) DP Turret (Secondary)
        buildDeckGun(0, 6.85, -49.2, 1.25, true)   // Stern 5"/38 (127mm) Main Naval Turret (Main)
      ];
      // 4× 20mm Oerlikon AA Gun Tubs (bridge wings + aft corners — switchable via [N]!)
      for (const [ox, oy, oz] of [[-7.2, 12.5, 2.2], [7.2, 12.5, 2.2], [-5.4, 6.75, -44.2], [5.4, 6.75, -44.2]]) {
        const aaTub = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.92, 8), matLibDark);
        aaTub.position.set(ox, oy, oz); grp.add(aaTub);
        const aaBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.65, 6), matGunSteel);
        aaBrl.rotation.x = Math.PI * 0.35; aaBrl.position.set(ox, oy + 0.72, oz + 0.45); grp.add(aaBrl);
        grp.userData._deckGuns.push({
          yawPiv: null, pitchPiv: null, barrelGrp: null, recoil: 0,
          localPos: { x: ox, y: oy + 0.85, z: oz },
          group: "aa", isMain: false, cal: 20, barrels: 1, barrelLen: 1.8,
          traverseRate: 0.95, elevRate: 0.95, rpm: 420
        });
      }

      addNavLight(-8.3, 12.5, 2.6, matNavRed, 0.34);
      addNavLight( 8.3, 12.5, 2.6, matNavGrn, 0.34);
      addNavLight( 0.0, 20.4, 1.2, matNavWht, 0.36);
      attachSearchlightHousing(0, 14.0, 3.8);
    } else if (boatId === "marat" || boatId === "sovetsky_soyuz") {
      // ======================================================================
      // MUSEUM-GRADE SOVIET BATTLESHIPS (v32.10.2 HYPER-DETAILED REMODEL):
      // 1) "MARAT" (Gangut/Sevastopol-Class Dreadnought, 1931 Refit — 184m × 27m, 4×3 305mm)
      // 2) "SOVETSKY SOYUZ" (Project 23 Scrapped 1938 Super-Battleship — 269m × 38.9m, 3×3 406mm)
      // ======================================================================
      const isSoyuz = (boatId === "sovetsky_soyuz");
      const matHullGrey  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_steel"), color: isSoyuz ? 0xc0ccd6 : 0xd2dce4, roughness: 0.58, metalness: 0.44 });
      const matSuperGrey = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_steel"), color: isSoyuz ? 0xd4dfe8 : 0xe0e8ee, roughness: 0.62, metalness: 0.36 });
      const matBeltSteel = new THREE.MeshStandardMaterial({ color: 0x37414b, roughness: 0.46, metalness: 0.68 });
      const matBootBlk   = new THREE.MeshStandardMaterial({ color: 0x14181d, roughness: 0.85, metalness: 0.25 });
      const matTeakDeck  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_teak"), roughness: 0.84, metalness: 0.06 });
      const matGunSteel  = new THREE.MeshStandardMaterial({ color: 0x2b323a, roughness: 0.34, metalness: 0.84 });
      const matBlastBag  = new THREE.MeshStandardMaterial({ color: 0xddd9ce, roughness: 0.92, metalness: 0.04 });
      const matFunnelCap = new THREE.MeshStandardMaterial({ color: 0x161a1f, roughness: 0.78, metalness: 0.35 });
      const matBrass     = new THREE.MeshStandardMaterial({ color: 0xd4a446, roughness: 0.35, metalness: 0.85 });
      const matPorthole  = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffa62b, emissiveIntensity: 0.65, roughness: 0.3, metalness: 0.2 });
      const matWhiteTrim = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65, metalness: 0.10 });
      const matBoatWood  = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.76, metalness: 0.08 });
      const matRedStar   = new THREE.MeshStandardMaterial({ color: 0xc92a2a, emissive: 0x450a0a, emissiveIntensity: 0.35, roughness: 0.45, metalness: 0.2 });
      const matEnsignWht = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75, side: THREE.DoubleSide });
      const matEnsignBlu = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.75, side: THREE.DoubleSide });
      const matRailDark  = new THREE.MeshStandardMaterial({ color: 0x222830, roughness: 0.6, metalness: 0.6 });

      const makeWarshipPlanform = (halfB, bowZ, sternZ, shFwdZ, shAftZ) => {
        const sh = new THREE.Shape();
        sh.moveTo(0, -bowZ);
        sh.quadraticCurveTo(halfB * 0.56, -(bowZ - (bowZ - shFwdZ) * 0.45), halfB, -shFwdZ);
        sh.lineTo(halfB, -shAftZ);
        sh.quadraticCurveTo(halfB * 0.90, -(sternZ + (shAftZ - sternZ) * 0.35), halfB * 0.36, -sternZ);
        sh.quadraticCurveTo(0, -(sternZ - 2.2), -halfB * 0.36, -sternZ);
        sh.quadraticCurveTo(-halfB * 0.90, -(sternZ + (shAftZ - sternZ) * 0.35), -halfB, -shAftZ);
        sh.lineTo(-halfB, -shFwdZ);
        sh.quadraticCurveTo(-halfB * 0.56, -(bowZ - (bowZ - shFwdZ) * 0.45), 0, -bowZ);
        return sh;
      };
      const addTier = (shape, h, yBot, mat) => {
        const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 10 });
        geo.rotateX(-Math.PI * 0.5);
        const m = new THREE.Mesh(geo, mat);
        m.position.y = yBot;
        grp.add(m);
        return m;
      };

      const halfB  = isSoyuz ? 19.45 : 13.5;
      const bowZ   = isSoyuz ? 134.5 : 92.0;
      const sternZ = isSoyuz ? -134.5 : -92.0;
      const shFwd  = isSoyuz ? 62.0 : 44.0;
      const shAft  = isSoyuz ? -78.0 : -56.0;
      const deckY  = isSoyuz ? 7.4 : 5.8;

      // 1. Multi-tier Armored Warship Hull (Anti-Fouling -> Boot-Top -> Flared Freeboard -> Planked Teak Deck)
      addTier(makeWarshipPlanform(halfB * 0.90, bowZ - 5.5, sternZ + 4.5, shFwd - 2, shAft + 2), 4.2, -3.6, matRedOxide);
      addTier(makeWarshipPlanform(halfB * 0.945, bowZ - 3.2, sternZ + 2.5, shFwd - 1, shAft + 1), 1.25, 0.6, matBootBlk);
      addTier(makeWarshipPlanform(halfB * 0.985, bowZ - 1.2, sternZ + 1.0, shFwd, shAft), deckY - 1.85, 1.85, matHullGrey);
      addTier(makeWarshipPlanform(halfB * 0.962, bowZ - 1.5, sternZ + 1.4, shFwd, shAft), 0.22, deckY - 0.12, matTeakDeck);

      // Sloped Main Armored Citadel Belt Strake + Anti-Torpedo Bulges + Warm-Lit Brass Porthole Rows
      const beltLen = isSoyuz ? 156 : 112;
      for (const sx of [-1, 1]) {
        const belt = new THREE.Mesh(new THREE.BoxGeometry(1.15, isSoyuz ? 3.4 : 2.6, beltLen), matBeltSteel);
        belt.position.set(sx * (halfB * 0.985), 3.1, -3); grp.add(belt);
        // Anti-torpedo underwater bulge
        const bulge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, beltLen * 0.85), matBootBlk);
        bulge.position.set(sx * (halfB * 0.96), 0.7, -3); grp.add(bulge);
        // Illuminated brass cabin porthole row along upper freeboard
        const pStep = isSoyuz ? 9.5 : 7.8;
        for (let pz = shAft + 8; pz <= shFwd - 6; pz += pStep) {
          const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 8), matPorthole);
          ph.rotation.z = Math.PI * 0.5;
          ph.position.set(sx * (halfB * 0.992), deckY - 1.25, pz);
          grp.add(ph);
        }
        // Perimeter Deck Stanchion Railings (Port & Starboard)
        const railLen = shFwd - shAft;
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, railLen), matRailDark);
        topRail.position.set(sx * (halfB * 0.955), deckY + 1.15, (shFwd + shAft) * 0.5); grp.add(topRail);
        const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, railLen), matRailDark);
        midRail.position.set(sx * (halfB * 0.955), deckY + 0.60, (shFwd + shAft) * 0.5); grp.add(midRail);
        // Twin Mooring Bollards along deck edge
        for (let bz = shAft + 10; bz <= shFwd - 10; bz += 26) {
          const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.75, 8), matBootBlk);
          bol.position.set(sx * (halfB * 0.90), deckY + 0.42, bz); grp.add(bol);
        }
      }

      // Raised Forecastle Sheer at Bow + V-Shaped Armored Wave Breakwater + Twin Brass Capstans + Recessed Hall Anchors
      const focsleZ0 = isSoyuz ? 66.0 : 48.0;
      const focsleH  = isSoyuz ? 2.1 : 1.4;
      const focsleShape = new THREE.Shape();
      focsleShape.moveTo(0, -bowZ);
      focsleShape.quadraticCurveTo(halfB * 0.56, -(bowZ - (bowZ - shFwd) * 0.45), halfB * 0.97, -focsleZ0);
      focsleShape.lineTo(-halfB * 0.97, -focsleZ0);
      focsleShape.quadraticCurveTo(-halfB * 0.56, -(bowZ - (bowZ - shFwd) * 0.45), 0, -bowZ);
      addTier(focsleShape, focsleH, deckY, matHullGrey);
      addTier(focsleShape, 0.18, deckY + focsleH - 0.02, matTeakDeck);

      const fcTopY = deckY + focsleH + 0.16;
      // V-shaped steel bow wave breakwater
      for (const sx of [-1, 1]) {
        const bw = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 10.5 : 7.2, 1.15, 0.45), matBeltSteel);
        bw.position.set(sx * (isSoyuz ? 4.4 : 3.0), fcTopY + 0.55, bowZ - (isSoyuz ? 32 : 21));
        bw.rotation.y = sx * -0.42;
        grp.add(bw);
        // Heavy stud-link anchor chain + brass anchor capstan + recessed Hall anchor on hull side
        const chain = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.24, isSoyuz ? 26 : 17), matBootBlk);
        chain.position.set(sx * (isSoyuz ? 3.8 : 2.7), fcTopY + 0.12, bowZ - (isSoyuz ? 21 : 15));
        chain.rotation.y = sx * -0.18; grp.add(chain);
        const capstan = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 1.35, 12), matBrass);
        capstan.position.set(sx * (isSoyuz ? 4.8 : 3.4), fcTopY + 0.65, bowZ - (isSoyuz ? 36 : 24)); grp.add(capstan);
        const hawse = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.28, 6, 12), matBeltSteel);
        hawse.rotation.y = Math.PI * 0.5;
        hawse.position.set(sx * (halfB * 0.55), deckY + 0.2, bowZ - (isSoyuz ? 18 : 13)); grp.add(hawse);
        const anchorFluke = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.8, 1.8), matBootBlk);
        anchorFluke.position.set(sx * (halfB * 0.56), deckY - 1.2, bowZ - (isSoyuz ? 18 : 13)); grp.add(anchorFluke);
      }
      // Bow Soviet Crest & Jackstaff
      const bowStar = new THREE.Mesh(new THREE.CylinderGeometry(isSoyuz ? 1.75 : 1.2, isSoyuz ? 1.75 : 1.2, 0.38, 5), matRedStar);
      bowStar.rotation.x = Math.PI * 0.5;
      bowStar.position.set(0, deckY + (isSoyuz ? 0.9 : 0.45), bowZ - 1.3); grp.add(bowStar);
      const jackStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 7.5, 6), matSuperGrey);
      jackStaff.position.set(0, fcTopY + 3.7, bowZ - 3.2); grp.add(jackStaff);

      // Helper: Detailed Admiral's Motor Launch / Ship's Boat in Steel Davit Cradles
      const addShipsBoat = (bx, by, bz, scale = 1.0) => {
        const bg = new THREE.Group();
        bg.position.set(bx, by, bz);
        const bh = new THREE.Mesh(new THREE.BoxGeometry(2.1 * scale, 1.05 * scale, 7.6 * scale), matWhiteTrim);
        bg.add(bh);
        const bd = new THREE.Mesh(new THREE.BoxGeometry(1.85 * scale, 0.22 * scale, 6.8 * scale), matBoatWood);
        bd.position.y = 0.55 * scale; bg.add(bd);
        const bc = new THREE.Mesh(new THREE.BoxGeometry(1.5 * scale, 0.85 * scale, 2.4 * scale), matWhiteTrim);
        bc.position.set(0, 0.95 * scale, 0.4 * scale); bg.add(bc);
        const bgl = new THREE.Mesh(new THREE.BoxGeometry(1.54 * scale, 0.35 * scale, 1.6 * scale), matGlass);
        bgl.position.set(0, 1.05 * scale, 0.6 * scale); bg.add(bgl);
        for (const dz of [-2.4 * scale, 2.4 * scale]) {
          const cr = new THREE.Mesh(new THREE.BoxGeometry(2.4 * scale, 0.7 * scale, 0.32 * scale), matBeltSteel);
          cr.position.set(0, -0.55 * scale, dz); bg.add(cr);
        }
        grp.add(bg);
      };

      // Helper: Museum-Grade Quad 37mm 46-K / Twin 37mm 70-K Flak AA Gun Tub (Armored Parapet, Ready-Ammo Lockers, Gun Shield, Hoppers & Conical Flash Hiders — ZERO toothpicks!)
      const addAaGunTub = (ax, ay, az, isQuad = true) => {
        const tubG = new THREE.Group();
        tubG.position.set(ax, ay, az);
        // Thick armored splinter-shield parapet wall + deck floor
        const tubWall = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.45, 1.35, 16, 1, true), matSuperGrey);
        tubWall.position.y = 0.68; tubG.add(tubWall);
        const tubRim = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.12, 6, 16), matBeltSteel);
        tubRim.rotation.x = Math.PI * 0.5; tubRim.position.y = 1.35; tubG.add(tubRim);
        const tubFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.32, 2.32, 0.16, 14), matBeltSteel);
        tubFloor.position.y = 0.08; tubG.add(tubFloor);
        // Ready-use ammunition lockers around inner parapet
        for (const lx of [-1.45, 1.45]) {
          const lkr = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 1.15), matBeltSteel);
          lkr.position.set(lx, 0.45, -0.8); tubG.add(lkr);
        }
        // Rotating heavy pedestal, trunnion cradle & sloped armored gun shield
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.95, 1.15, 10), matBeltSteel);
        ped.position.y = 0.62; tubG.add(ped);
        const shield = new THREE.Mesh(new THREE.BoxGeometry(isQuad ? 2.15 : 1.55, 1.35, 0.24), matHullGrey);
        shield.position.set(0, 1.45, 0.42); shield.rotation.x = -0.22; tubG.add(shield);
        const breechBox = new THREE.Mesh(new THREE.BoxGeometry(isQuad ? 1.85 : 1.15, 0.68, 1.25), matGunSteel);
        breechBox.position.set(0, 1.42, -0.15); tubG.add(breechBox);
        // Chunky water-cooled/jacketed 37mm barrels with ammo feed hoppers & conical flash hiders!
        const bCnt = isQuad ? 4 : 2;
        for (let bi = 0; bi < bCnt; bi++) {
          const off = (bi - (bCnt - 1) * 0.5) * 0.42;
          const bGrp = new THREE.Group();
          bGrp.position.set(off, 1.55, 0.25);
          bGrp.rotation.x = -0.58; // Elevated ready for air attack!
          const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 1.35, 8), matGunSteel);
          jacket.rotation.x = Math.PI * 0.5; jacket.position.z = 0.65; bGrp.add(jacket);
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.125, 1.75, 8), matGunSteel);
          tube.rotation.x = Math.PI * 0.5; tube.position.z = 2.05; bGrp.add(tube);
          const flash = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 0.36, 8), matBrass);
          flash.rotation.x = Math.PI * 0.5; flash.position.z = 3.02; bGrp.add(flash);
          const hopper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.32), matBrass);
          hopper.position.set(0, 0.35, 0.15); bGrp.add(hopper);
          tubG.add(bGrp);
        }
        grp.add(tubG);
      };

      // Helper: Museum-Grade Sculpted Polygonal Triple-Barrel Battleship Main Turret (305mm or 406mm!)
      const bbDeckGuns = [];
      const addTripleTurret = (zPos, yBase, defaultYaw, calMm, barbetteH = 2.4, hasTopAa = false) => {
        const is406 = calMm >= 380;
        const barbR = is406 ? 7.0 : 5.0;
        const tW = is406 ? 13.4 : 9.6;
        const tH = is406 ? 4.8 : 3.6;
        const tL = is406 ? 17.6 : 12.4;
        const bLen = is406 ? 22.8 : 16.8;
        const bRad = is406 ? 0.54 : 0.38;
        const bSpread = is406 ? 3.35 : 2.42;

        // Heavy Riveted Cylindrical Armored Barbette + Stepped Glacis Collar + Turret Ring
        const barb = new THREE.Mesh(new THREE.CylinderGeometry(barbR, barbR * 1.07, barbetteH, 20), matBeltSteel);
        barb.position.set(0, yBase + barbetteH * 0.5, zPos); grp.add(barb);
        const barbCollar = new THREE.Mesh(new THREE.CylinderGeometry(barbR * 1.04, barbR * 1.10, 0.65, 20), matHullGrey);
        barbCollar.position.set(0, yBase + 0.32, zPos); grp.add(barbCollar);
        const barbRing = new THREE.Mesh(new THREE.TorusGeometry(barbR * 1.03, 0.30, 6, 20), matGunSteel);
        barbRing.rotation.x = Math.PI * 0.5;
        barbRing.position.set(0, yBase + barbetteH - 0.15, zPos); grp.add(barbRing);

        const yawPiv = new THREE.Group();
        yawPiv.position.set(0, yBase + barbetteH, zPos);
        yawPiv.rotation.y = defaultYaw;

        // Sculpted Polygonal Stalin-Era Armored Turret House (chamfered front cheeks + tapered rear counterweight!)
        const tShape = new THREE.Shape();
        tShape.moveTo(-tW * 0.38, -tL * 0.46);
        tShape.lineTo( tW * 0.38, -tL * 0.46);
        tShape.lineTo( tW * 0.50, -tL * 0.22);
        tShape.lineTo( tW * 0.50,  tL * 0.24);
        tShape.lineTo( tW * 0.40,  tL * 0.52);
        tShape.lineTo(-tW * 0.40,  tL * 0.52);
        tShape.lineTo(-tW * 0.50,  tL * 0.24);
        tShape.lineTo(-tW * 0.50, -tL * 0.22);
        tShape.closePath();
        const tGeo = new THREE.ExtrudeGeometry(tShape, { depth: tH, bevelEnabled: true, bevelThickness: 0.38, bevelSize: 0.35, bevelSegments: 2 });
        tGeo.rotateX(-Math.PI * 0.5);
        const house = new THREE.Mesh(tGeo, matSuperGrey);
        house.position.y = 0.1; yawPiv.add(house);

        // Heavily Sloped 495mm Armored Front Glacis Faceplate + Recessed Gun-Port Hoods
        const face = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.80, tH * 0.90, tL * 0.22), matHullGrey);
        face.position.set(0, tH * 0.48, tL * 0.40);
        face.rotation.x = 0.32; yawPiv.add(face);
        // Armored Roof Plate + Ventilation Grilles + White Air-Recognition Band + Twin Periscope Sight Hoods
        const roof = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.82, 0.46, tL * 0.68), matBeltSteel);
        roof.position.set(0, tH + 0.32, -tL * 0.04); yawPiv.add(roof);
        const airBand = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.78, 0.10, 1.55), matWhiteTrim);
        airBand.position.set(0, tH + 0.58, -tL * 0.18); yawPiv.add(airBand);
        for (const px of [-tW * 0.27, 0, tW * 0.27]) {
          const hood = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.95, 1.65), matGunSteel);
          hood.position.set(px, tH + 0.85, tL * 0.16); yawPiv.add(hood);
        }
        // Rear Bustle Ventilation Louvers & Armored Access Hatch
        const vent = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.52, tH * 0.42, 0.55), matBootBlk);
        vent.position.set(0, tH * 0.55, -tL * 0.54); yawPiv.add(vent);

        // Armored Side Optical Rangefinder Sponsons + Optical Glass Lenses
        const rfBar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, tW + 5.2, 12), matBeltSteel);
        rfBar.rotation.z = Math.PI * 0.5;
        rfBar.position.set(0, tH * 0.80, -tL * 0.24); yawPiv.add(rfBar);
        for (const sx of [-1, 1]) {
          const rfCap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.35), matHullGrey);
          rfCap.position.set(sx * (tW * 0.5 + 2.3), tH * 0.80, -tL * 0.24); yawPiv.add(rfCap);
          const lens = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.85), matGlass);
          lens.position.set(sx * (tW * 0.5 + 2.65), tH * 0.80, -tL * 0.24); yawPiv.add(lens);
        }

        if (hasTopAa) {
          const topTub = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 1.0, 12, 1, true), matSuperGrey);
          topTub.position.set(0, tH + 1.0, -tL * 0.26); yawPiv.add(topTub);
          const tSh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.2), matHullGrey);
          tSh.position.set(0, tH + 1.35, -tL * 0.26 + 0.4); yawPiv.add(tSh);
          for (const abx of [-0.42, 0, 0.42]) {
            const ab = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 3.2, 8), matGunSteel);
            ab.rotation.x = Math.PI * 0.34;
            ab.position.set(abx, tH + 1.65, -tL * 0.26 + 0.9); yawPiv.add(ab);
          }
        }

        // Pitch Pivot + Recoiling 3-Barrel Assembly: Blast Bags, Recoil Cradles, 4-Stage Tapered Rifles & Hollow Bore Muzzles!
        const pitchPiv = new THREE.Group();
        pitchPiv.position.set(0, tH * 0.56, tL * 0.44);
        const barrelGrp = new THREE.Group();
        for (const bx of [-bSpread, 0, bSpread]) {
          // Pleated Armored Blast-Bag Mantlet
          const bag = new THREE.Mesh(new THREE.SphereGeometry(bRad * 2.25, 10, 8), matBlastBag);
          bag.scale.set(1.05, 0.88, 1.65);
          bag.position.set(bx, 0, 0.85); barrelGrp.add(bag);
          // Hydraulic Recoil-Cylinder Cradle beneath breech
          const recCyl = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 0.45, bRad * 0.45, bLen * 0.28, 8), matBeltSteel);
          recCyl.rotation.x = Math.PI * 0.5;
          recCyl.position.set(bx, -bRad * 1.15, bLen * 0.16); barrelGrp.add(recCyl);
          // 4-Stage Stepped Naval Rifle Barrel
          const s1 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 1.38, bRad * 1.62, bLen * 0.28, 14), matGunSteel);
          s1.rotation.x = Math.PI * 0.5; s1.position.set(bx, 0, bLen * 0.15); barrelGrp.add(s1);
          const s2 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 1.15, bRad * 1.34, bLen * 0.26, 14), matGunSteel);
          s2.rotation.x = Math.PI * 0.5; s2.position.set(bx, 0, bLen * 0.41); barrelGrp.add(s2);
          const s3 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 0.94, bRad * 1.12, bLen * 0.26, 14), matGunSteel);
          s3.rotation.x = Math.PI * 0.5; s3.position.set(bx, 0, bLen * 0.66); barrelGrp.add(s3);
          const s4 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 0.78, bRad * 0.92, bLen * 0.22, 14), matGunSteel);
          s4.rotation.x = Math.PI * 0.5; s4.position.set(bx, 0, bLen * 0.89); barrelGrp.add(s4);
          // Machined Brass Muzzle Ring & Dark Hollow Bore Cavity
          const mRing = new THREE.Mesh(new THREE.TorusGeometry(bRad * 0.80, bRad * 0.20, 6, 14), matBrass);
          mRing.position.set(bx, 0, bLen * 0.995); barrelGrp.add(mRing);
          const bore = new THREE.Mesh(new THREE.CircleGeometry(bRad * 0.62, 10), matBootBlk);
          bore.position.set(bx, 0, bLen * 1.005); barrelGrp.add(bore);
        }
        pitchPiv.add(barrelGrp);
        yawPiv.add(pitchPiv);
        grp.add(yawPiv);

        bbDeckGuns.push({
          yawPiv, pitchPiv, barrelGrp,
          localPos: { x: 0, y: yBase + barbetteH + tH * 0.55, z: zPos },
          group: "main", isMain: true, cal: calMm, barrels: 3, barrelSpread: bSpread, barrelLen: bLen,
          traverseRate: is406 ? 0.08 : 0.105, elevRate: is406 ? 0.10 : 0.12, rpm: is406 ? 12 : 11, recoil: 0
        });
      };

      // Helper: Build Working First-Person Bridge Helm Console (Animated 8-Spoke Wheel, Brass Engine Telegraph & Glowing Binnacle Compass!)
      const addBridgeHelmConsole = (hx, hy, hz) => {
        const coam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.05, 0.35), matBeltSteel);
        coam.position.set(hx, hy - 0.65, hz + 1.45); grp.add(coam);
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.15, 0.55), matBeltSteel);
        stand.position.set(hx, hy - 0.85, hz + 0.95); grp.add(stand);
        // Animated 8-Spoke Wooden & Brass Ship's Wheel
        const wGrp = new THREE.Group();
        wGrp.position.set(hx, hy - 0.32, hz + 0.66);
        const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 16), matBoatWood);
        wGrp.add(wRim);
        const wHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 8), matBrass);
        wHub.rotation.x = Math.PI * 0.5; wGrp.add(wHub);
        for (let si = 0; si < 8; si++) {
          const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.02, 5), matBrass);
          sp.rotation.z = (si / 8) * Math.PI;
          wGrp.add(sp);
        }
        grp.add(wGrp);
        helmWheel = wGrp;
        // Glowing Binnacle Compass Dome ahead of wheel
        const binn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.95, 10), matBrass);
        binn.position.set(hx, hy - 0.72, hz + 1.15); grp.add(binn);
        const compGlow = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), matPorthole);
        compGlow.position.set(hx, hy - 0.22, hz + 1.15); grp.add(compGlow);
        // Animated Brass Engine-Order Telegraph Lever to starboard of wheel
        const telBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.92, 8), matBrass);
        telBase.position.set(hx + 0.75, hy - 0.72, hz + 0.95); grp.add(telBase);
        const telDial = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12), matWhiteTrim);
        telDial.rotation.z = Math.PI * 0.5; telDial.position.set(hx + 0.75, hy - 0.24, hz + 0.95); grp.add(telDial);
        const lGrp = new THREE.Group();
        lGrp.position.set(hx + 0.75, hy - 0.24, hz + 0.95);
        const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), matBrass);
        lArm.position.y = 0.20; lGrp.add(lArm);
        const lKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), matRedStar);
        lKnob.position.y = 0.42; lGrp.add(lKnob);
        grp.add(lGrp);
        helmLever = lGrp;
      };

      // Helper: Wire-rope Rigging Cable between two local points
      const addRigCable = (x1, y1, z1, x2, y2, z2) => {
        const len = Math.hypot(x2 - x1, y2 - y1, z2 - z1);
        const cMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 4), matRailDark);
        cMesh.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
        cMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1).normalize());
        grp.add(cMesh);
      };

      if (!isSoyuz) {
        // === SOVIET BATTLESHIP "MARAT" (GANGUT-CLASS DREADNOUGHT, 1931 REFIT) ===
        // 4× Triple 305mm Obukhovskii Main Turrets (12× 305mm guns!)
        addTripleTurret( 55.0, deckY + focsleH, 0,       305, 2.0, false);
        addTripleTurret( 11.0, deckY,           Math.PI, 305, 2.2, true);
        addTripleTurret(-26.0, deckY,           Math.PI, 305, 2.2, true);
        addTripleTurret(-64.0, deckY,           Math.PI, 305, 2.0, false);

        // Forward Armored Conning Tower & Multi-Tier Bridge Superstructure (z = +32)
        const fwdCit = new THREE.Mesh(new THREE.BoxGeometry(12.2, 7.2, 17.5), matSuperGrey);
        fwdCit.position.set(0, deckY + 3.6, 32.0); grp.add(fwdCit);
        const conTower = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 11.8, 14), matBeltSteel);
        conTower.position.set(0, deckY + 9.2, 34.2); grp.add(conTower);
        const conSlit = new THREE.Mesh(new THREE.CylinderGeometry(4.28, 4.28, 0.55, 14), matBootBlk);
        conSlit.position.set(0, deckY + 13.4, 34.2); grp.add(conSlit);
        const bridgeTier1 = new THREE.Mesh(new THREE.BoxGeometry(16.0, 2.8, 8.0), matSuperGrey);
        bridgeTier1.position.set(0, deckY + 11.8, 32.5); grp.add(bridgeTier1);
        const bridgeTier2 = new THREE.Mesh(new THREE.BoxGeometry(11.8, 2.6, 6.4), matSuperGrey);
        bridgeTier2.position.set(0, deckY + 14.5, 31.8); grp.add(bridgeTier2);
        const brGlass = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.15, 0.35), matGlass);
        brGlass.position.set(0, deckY + 14.8, 35.0); grp.add(brGlass);
        // Working First-Person Bridge Helm Platform right at eye position (y=20.9, z=35.6)!
        addBridgeHelmConsole(0, 20.9, 35.6);
        for (const sx of [-1, 1]) {
          const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.95, 10), matBrass);
          sl.rotation.x = Math.PI * 0.5;
          sl.position.set(sx * 7.4, deckY + 13.7, 34.0); grp.add(sl);
          const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.55, 10), matPorthole);
          slLens.position.set(sx * 7.4, deckY + 13.7, 34.5); grp.add(slLens);
        }

        // Iconic Marat Tripod Foremast + Armored Fighting Top + Rotating KDP-6 Director + Yardarms
        const mastC = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.4, 24.0, 10), matSuperGrey);
        mastC.position.set(0, deckY + 21.8, 29.0); grp.add(mastC);
        for (const sx of [-1, 1]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 21.5, 8), matSuperGrey);
          leg.position.set(sx * 3.2, deckY + 19.6, 27.0);
          leg.rotation.z = sx * 0.24; leg.rotation.x = -0.10; grp.add(leg);
        }
        const fTop = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.8, 5.8), matBeltSteel);
        fTop.position.set(0, deckY + 28.2, 29.0); grp.add(fTop);
        const dirBar = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.0, 1.4), matGunSteel);
        dirBar.position.set(0, deckY + 30.6, 29.0); grp.add(dirBar);
        radars.push(dirBar);
        const fwdYard = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.35, 0.35), matSuperGrey);
        fwdYard.position.set(0, deckY + 25.0, 29.0); grp.add(fwdYard);

        // ICONIC 1931 MARAT CURVED-BACKWARD FORWARD FUNNEL + AFT FUNNEL + STEAM PIPES + SEARCHLIGHT GALLERY
        const fwdFunBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.05, 9.5, 14), matHullGrey);
        fwdFunBase.position.set(0, deckY + 10.5, 23.5); grp.add(fwdFunBase);
        const fwdFunBend = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.65, 7.2, 14), matHullGrey);
        fwdFunBend.position.set(0, deckY + 16.5, 20.8);
        fwdFunBend.rotation.x = -0.78; grp.add(fwdFunBend);
        const fwdFunCap = new THREE.Mesh(new THREE.CylinderGeometry(2.58, 2.58, 1.5, 14), matFunnelCap);
        fwdFunCap.position.set(0, deckY + 18.8, 18.4);
        fwdFunCap.rotation.x = -0.78; grp.add(fwdFunCap);

        const aftSuper = new THREE.Mesh(new THREE.BoxGeometry(11.4, 6.2, 15.0), matSuperGrey);
        aftSuper.position.set(0, deckY + 3.1, -7.5); grp.add(aftSuper);
        const aftFun = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.95, 14.8, 14), matHullGrey);
        aftFun.position.set(0, deckY + 11.4, -7.5); grp.add(aftFun);
        const aftCap = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.62, 1.9, 14), matFunnelCap);
        aftCap.position.set(0, deckY + 18.8, -7.5); grp.add(aftCap);
        const sirenPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 12.5, 6), matBrass);
        sirenPipe.position.set(0, deckY + 11.5, -4.4); grp.add(sirenPipe);
        const funGal = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.1, 0.55, 14), matBeltSteel);
        funGal.position.set(0, deckY + 11.8, -7.5); grp.add(funGal);

        // Aft Mainmast, Yardarm, Lattice Boat Derrick Crane & Rigging Cables
        const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.78, 21.5, 8), matSuperGrey);
        aftMast.position.set(0, deckY + 15.5, -45.0); grp.add(aftMast);
        const aftYard = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.35, 0.35), matSuperGrey);
        aftYard.position.set(0, deckY + 21.5, -45.0); grp.add(aftYard);
        const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 15.5), matBeltSteel);
        craneBoom.position.set(3.8, deckY + 11.5, -14.0);
        craneBoom.rotation.x = -0.45; craneBoom.rotation.y = 0.25; grp.add(craneBoom);
        addRigCable(0, deckY + 28.0, 29.0, 0, deckY + 23.0, -45.0);
        addRigCable(-7.2, deckY + 25.0, 29.0, -halfB * 0.88, deckY + 1.2, 28.0);
        addRigCable( 7.2, deckY + 25.0, 29.0,  halfB * 0.88, deckY + 1.2, 28.0);

        // 4× Admiral's Launches in Davits + 4× Functional AA Gun Tubs (switchable via [N]!)
        for (const sx of [-1, 1]) {
          addShipsBoat(sx * 9.8, deckY + 2.2, 22.0, 0.92);
          addShipsBoat(sx * 9.4, deckY + 2.2, -14.0, 0.92);
          for (const az of [32.0, -6.5]) {
            addAaGunTub(sx * 8.0, deckY + 6.5, az, false);
            bbDeckGuns.push({
              yawPiv: null, pitchPiv: null, barrelGrp: null,
              localPos: { x: sx * 8.0, y: deckY + 8.0, z: az },
              group: "aa", isMain: false, cal: 76, barrels: 1, barrelSpread: 0, barrelLen: 3.2,
              traverseRate: 0.82, elevRate: 0.85, rpm: 140, recoil: 0
            });
          }
        }

        // 16× Casemate 120mm Secondary Guns in Armored Hull Embrasures (8 port, 8 starboard — switchable via [N]!)
        for (const sx of [-1, 1]) {
          for (const cz of [40, 32, 24, 16, -2, -10, -18, -38]) {
            const embr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 2.2), matBeltSteel);
            embr.position.set(sx * (halfB * 0.97), deckY - 1.35, cz); grp.add(embr);
            const cas = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 5.2, 8), matGunSteel);
            cas.rotation.z = Math.PI * 0.5;
            cas.position.set(sx * (halfB + 1.6), deckY - 1.35, cz); grp.add(cas);
          }
          bbDeckGuns.push({
            yawPiv: null, pitchPiv: null, barrelGrp: null,
            localPos: { x: sx * (halfB + 1.6), y: deckY - 1.2, z: 10.0 },
            group: "secondary", isMain: false, cal: 120, barrels: 2, barrelSpread: 4.5, barrelLen: 5.0,
            traverseRate: 0.30, elevRate: 0.32, rpm: 42, recoil: 0
          });
        }
      } else {
        // === PROJECT 23 "SOVETSKY SOYUZ" (SCRAPPED 1938 SOVIET SUPER-BATTLESHIP — MUSEUM MASTERWORK) ===
        // 3× Sculpted Polygonal Triple 406mm B-37 Superfiring Main Turrets (9× 406mm 16-inch guns!)
        addTripleTurret( 80.0, deckY + focsleH, 0,       406, 2.6, false); // Turret A (Bow)
        addTripleTurret( 55.0, deckY + focsleH, 0,       406, 6.6, true);  // Turret B (Superfiring!)
        addTripleTurret(-74.0, deckY,           Math.PI, 406, 3.4, true);  // Turret X (Aft)

        // Towering Stalin-Era Stepped Armored Citadel + Wrap-Around Catwalk Galleries + Armored Deck Hatches
        const citBase = new THREE.Mesh(new THREE.BoxGeometry(22.0, 9.6, 72.0), matSuperGrey);
        citBase.position.set(0, deckY + 4.8, -2.0); grp.add(citBase);
        const citTrim = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.65, 72.8), matBeltSteel);
        citTrim.position.set(0, deckY + 9.6, -2.0); grp.add(citTrim);
        // Illuminated Citadel Side Portholes & Armored Blast Doors
        for (const sx of [-1, 1]) {
          for (let cz = -32; cz <= 28; cz += 10) {
            const cph = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 8), matPorthole);
            cph.rotation.z = Math.PI * 0.5;
            cph.position.set(sx * 11.05, deckY + 7.2, cz); grp.add(cph);
          }
          // Upper citadel deck catwalk stanchion rail
          const cRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 72.0), matRailDark);
          cRail.position.set(sx * 11.2, deckY + 10.7, -2.0); grp.add(cRail);
        }

        // Iconic Conical-Tiered Armored Command Tower (425mm Conning Tower + Mushroom Roof Cap + Bridge Wings!)
        const fwdTower1 = new THREE.Mesh(new THREE.BoxGeometry(17.2, 10.6, 20.5), matSuperGrey);
        fwdTower1.position.set(0, deckY + 13.6, 25.0); grp.add(fwdTower1);
        const conCyl = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 14.8, 18), matBeltSteel);
        conCyl.position.set(0, deckY + 16.2, 30.2); grp.add(conCyl);
        const conCap = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.7, 1.8, 18), matBeltSteel);
        conCap.position.set(0, deckY + 24.4, 30.2); grp.add(conCap);
        const conSlit = new THREE.Mesh(new THREE.CylinderGeometry(5.62, 5.62, 0.72, 18), matBootBlk);
        conSlit.position.set(0, deckY + 21.0, 30.2); grp.add(conSlit);
        const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(29.0, 3.2, 8.6), matSuperGrey);
        bridgeWings.position.set(0, deckY + 19.6, 28.5); grp.add(bridgeWings);
        const brWingTrim = new THREE.Mesh(new THREE.BoxGeometry(29.6, 0.45, 9.2), matBeltSteel);
        brWingTrim.position.set(0, deckY + 21.3, 28.5); grp.add(brWingTrim);
        const fwdTower2 = new THREE.Mesh(new THREE.BoxGeometry(13.2, 7.8, 13.6), matSuperGrey);
        fwdTower2.position.set(0, deckY + 23.4, 25.5); grp.add(fwdTower2);
        const brGlass = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.55, 0.45), matGlass);
        brGlass.position.set(0, deckY + 22.0, 32.3); grp.add(brGlass);
        // Working First-Person Bridge Helm Platform right at eye position (y=29.8, z=33.4)!
        addBridgeHelmConsole(0, 29.8, 33.4);
        // Twin Glowing 1.5m Bridge Searchlights + Rangefinder Pelorus Sponsons
        for (const sx of [-1, 1]) {
          const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.3, 12), matBrass);
          sl.rotation.x = Math.PI * 0.5;
          sl.position.set(sx * 13.2, deckY + 22.1, 31.0); grp.add(sl);
          const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.74, 12), matPorthole);
          slLens.position.set(sx * 13.2, deckY + 22.1, 31.7); grp.add(slLens);
        }

        // Armored Fire-Control Mast + Rotating KDP-8 Optical Director + Redut-K Lattice Mattress Radar Array!
        const topMast = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.55, 17.5, 14), matBeltSteel);
        topMast.position.set(0, deckY + 33.0, 25.0); grp.add(topMast);
        const kdpDome = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 3.0, 14), matSuperGrey);
        kdpDome.position.set(0, deckY + 37.5, 25.0); grp.add(kdpDome);
        // Rotating KDP-8 Director + Redut-K Mattress Radar Lattice Frame
        const kdpFwd = new THREE.Group();
        kdpFwd.position.set(0, deckY + 39.2, 25.0);
        const kdpArms = new THREE.Mesh(new THREE.BoxGeometry(13.0, 1.6, 2.2), matGunSteel);
        kdpFwd.add(kdpArms);
        const radFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.6, 0.35), matBeltSteel);
        radFrame.position.set(0, 3.2, 0); kdpFwd.add(radFrame);
        for (let rx = -2.8; rx <= 2.8; rx += 0.95) {
          const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.4, 0.45), matBrass);
          rBar.position.set(rx, 3.2, 0); kdpFwd.add(rBar);
        }
        grp.add(kdpFwd);
        radars.push(kdpFwd);
        const yardArm1 = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.48, 0.48), matSuperGrey);
        yardArm1.position.set(0, deckY + 34.5, 25.0); grp.add(yardArm1);
        const yardArm2 = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.36, 0.36), matSuperGrey);
        yardArm2.position.set(0, deckY + 31.0, 25.0); grp.add(yardArm2);

        // Twin Massive Raked Armored Funnels + Black Hollow Flue Tops + Searchlight Galleries + Brass Steam Pipes
        for (const fz of [8.0, -22.0]) {
          const fun = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 5.2, 19.2, 18), matHullGrey);
          fun.scale.set(0.78, 1.0, 1.42);
          fun.position.set(0, deckY + 15.8, fz);
          fun.rotation.x = -0.14; grp.add(fun);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(4.48, 4.48, 2.7, 18), matFunnelCap);
          cap.scale.set(0.78, 1.0, 1.42);
          cap.position.set(0, deckY + 24.8, fz - 1.28);
          cap.rotation.x = -0.14; grp.add(cap);
          const flue = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 0.3, 14), matBootBlk);
          flue.scale.set(0.78, 1.0, 1.42);
          flue.position.set(0, deckY + 26.2, fz - 1.45);
          flue.rotation.x = -0.14; grp.add(flue);
          const fBand = new THREE.Mesh(new THREE.CylinderGeometry(4.78, 4.78, 0.80, 18), matBeltSteel);
          fBand.scale.set(0.78, 1.0, 1.42);
          fBand.position.set(0, deckY + 19.2, fz - 0.5);
          fBand.rotation.x = -0.14; grp.add(fBand);
          // Wrap-around Searchlight Sponson Gallery on each funnel
          const fGal = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.8, 0.65, 16), matBeltSteel);
          fGal.scale.set(0.84, 1.0, 1.32);
          fGal.position.set(0, deckY + 13.8, fz + 0.2); grp.add(fGal);
          const sPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 16.5, 8), matBrass);
          sPipe.position.set(0, deckY + 16.0, fz + 6.0);
          sPipe.rotation.x = -0.14; grp.add(sPipe);
        }

        // Aft Armored Command Superstructure + Aft KDP-8 Director, Mainmast, Lattice Cranes & Rigging
        const aftTower = new THREE.Mesh(new THREE.BoxGeometry(14.2, 9.0, 17.5), matSuperGrey);
        aftTower.position.set(0, deckY + 13.2, -42.0); grp.add(aftTower);
        const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.32, 24.5, 10), matSuperGrey);
        aftMast.position.set(0, deckY + 24.8, -45.0); grp.add(aftMast);
        const aftYard = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.42, 0.42), matSuperGrey);
        aftYard.position.set(0, deckY + 30.5, -45.0); grp.add(aftYard);
        const kdpAft = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.5, 2.2), matGunSteel);
        kdpAft.position.set(0, deckY + 19.2, -42.0); grp.add(kdpAft);
        radars.push(kdpAft);
        addRigCable(0, deckY + 37.5, 25.0, 0, deckY + 34.5, -45.0);
        addRigCable(-9.5, deckY + 34.5, 25.0, -halfB * 0.90, deckY + 1.5, 25.0);
        addRigCable( 9.5, deckY + 34.5, 25.0,  halfB * 0.90, deckY + 1.5, 25.0);

        // 6× Sculpted Armored Twin 152mm B-38 Secondary Turrets + 6× Sculpted Enclosed Twin 100mm B-54 Heavy AA Turrets!
        for (const sx of [-1, 1]) {
          for (const sz of [22.0, -4.0, -34.0]) {
            const sBarb = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 2.2, 14), matBeltSteel);
            sBarb.position.set(sx * 14.8, deckY + 4.1, sz); grp.add(sBarb);
            const st = new THREE.Group();
            st.position.set(sx * 14.8, deckY + 4.8, sz);
            st.rotation.y = sx * Math.PI * 0.5;
            const sh = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.7, 6.2), matSuperGrey);
            sh.position.y = 1.35; st.add(sh);
            const sFace = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.4, 1.4), matHullGrey);
            sFace.position.set(0, 1.25, 2.9); sFace.rotation.x = 0.25; st.add(sFace);
            const sRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.38, 5.6), matBeltSteel);
            sRoof.position.y = 2.75; st.add(sRoof);
            const sRf = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 6.2, 8), matBeltSteel);
            sRf.rotation.z = Math.PI * 0.5; sRf.position.set(0, 2.2, -1.2); st.add(sRf);
            const spPiv = new THREE.Group();
            spPiv.position.set(0, 1.4, 3.0);
            const sbGrp = new THREE.Group();
            for (const bx of [-0.88, 0.88]) {
              const sBag = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), matBlastBag);
              sBag.position.set(bx, 0, 0.2); sbGrp.add(sBag);
              const sb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.6, 10), matGunSteel);
              sb1.rotation.x = Math.PI * 0.5; sb1.position.set(bx, 0, 1.9); sbGrp.add(sb1);
              const sb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.27, 5.8, 10), matGunSteel);
              sb2.rotation.x = Math.PI * 0.5; sb2.position.set(bx, 0, 6.4); sbGrp.add(sb2);
              const sRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.05, 6, 10), matBrass);
              sRing.position.set(bx, 0, 9.25); sbGrp.add(sRing);
            }
            spPiv.add(sbGrp); st.add(spPiv);
            grp.add(st);
            bbDeckGuns.push({
              yawPiv: st, pitchPiv: spPiv, barrelGrp: sbGrp,
              localPos: { x: sx * 14.8, y: deckY + 6.3, z: sz },
              group: "secondary", isMain: false, cal: 152, barrels: 2, barrelSpread: 1.76, barrelLen: 9.4,
              traverseRate: 0.24, elevRate: 0.28, rpm: 36, recoil: 0
            });
          }
          // 6× Sculpted Enclosed Twin 100mm B-54 Heavy Dual-Purpose AA Turrets (chunky stepped barrels + recoil sleeves — ZERO toothpicks!)
          for (const az of [11.0, -16.0, -44.0]) {
            const aaBarb = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 1.1, 12), matBeltSteel);
            aaBarb.position.set(sx * 12.2, deckY + 9.4, az); grp.add(aaBarb);
            const aaT = new THREE.Group();
            aaT.position.set(sx * 12.2, deckY + 9.8, az);
            aaT.rotation.y = sx * Math.PI * 0.5;
            const ah = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.4, 4.6), matSuperGrey);
            ah.position.y = 1.2; aaT.add(ah);
            const aFace = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 1.1), matHullGrey);
            aFace.position.set(0, 1.15, 2.1); aFace.rotation.x = 0.28; aaT.add(aFace);
            const aRoof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.32, 4.2), matBeltSteel);
            aRoof.position.y = 2.45; aaT.add(aRoof);
            const apPiv = new THREE.Group();
            apPiv.position.set(0, 1.5, 2.1);
            const abGrp = new THREE.Group();
            for (const bx of [-0.68, 0.68]) {
              const aBag = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), matBlastBag);
              aBag.position.set(bx, 0, 0.15); abGrp.add(aBag);
              const ab1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.6, 10), matGunSteel);
              ab1.rotation.x = Math.PI * 0.5; ab1.position.set(bx, 0, 1.4); abGrp.add(ab1);
              const ab2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.21, 4.2, 10), matGunSteel);
              ab2.rotation.x = Math.PI * 0.5; ab2.position.set(bx, 0, 4.6); abGrp.add(ab2);
              const aFlash = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.14, 0.42, 8), matBrass);
              aFlash.rotation.x = Math.PI * 0.5; aFlash.position.set(bx, 0, 6.8); abGrp.add(aFlash);
            }
            apPiv.add(abGrp); aaT.add(apPiv);
            grp.add(aaT);
            bbDeckGuns.push({
              yawPiv: aaT, pitchPiv: apPiv, barrelGrp: abGrp,
              localPos: { x: sx * 12.2, y: deckY + 11.4, z: az },
              group: "aa", isMain: false, cal: 100, barrels: 2, barrelSpread: 1.36, barrelLen: 6.8,
              traverseRate: 0.78, elevRate: 0.85, rpm: 160, recoil: 0
            });
          }
          addAaGunTub(sx * 14.5, deckY + 0.2, 38.0, true);
          addAaGunTub(sx * 14.5, deckY + 0.2, -52.0, true);
          addAaGunTub(sx * 9.5,  deckY + 13.8, 16.0, true);
          addAaGunTub(sx * 9.5,  deckY + 13.8, -32.0, true);
          addShipsBoat(sx * 13.2, deckY + 10.6, -5.0, 1.15);
          addShipsBoat(sx * 13.2, deckY + 10.6, -24.0, 1.15);
          const cr = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 22.0), matBeltSteel);
          cr.position.set(sx * 11.8, deckY + 14.5, -56.0);
          cr.rotation.x = -0.38; cr.rotation.y = sx * 0.22; grp.add(cr);
        }

        // Quarterdeck Armored Seaplane Hangar Deckhouse + Stern Catapult + Hyper-Detailed Kor-2 Seaplane!
        const hangarBox = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 11.0), matSuperGrey);
        hangarBox.position.set(0, deckY + 2.1, -93.0); grp.add(hangarBox);
        const hangarDoor = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.35), matBeltSteel);
        hangarDoor.position.set(0, deckY + 1.8, -98.6); grp.add(hangarDoor);
        const catRail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 21.0), matBeltSteel);
        catRail.position.set(0, deckY + 1.2, -109.5); grp.add(catRail);
        const seaplane = new THREE.Group();
        seaplane.position.set(0, deckY + 3.6, -109.5);
        const spFus = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.82, 10.2, 10), matSuperGrey);
        spFus.rotation.x = Math.PI * 0.5; seaplane.add(spFus);
        const spCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 1.2, 10), matGunSteel);
        spCowl.rotation.x = Math.PI * 0.5; spCowl.position.set(0, 0, 5.2); seaplane.add(spCowl);
        const spProp = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 0.08), matBootBlk);
        spProp.position.set(0, 0, 5.9); seaplane.add(spProp);
        const spCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 2.8), matGlass);
        spCanopy.position.set(0, 0.72, 1.2); seaplane.add(spCanopy);
        const spWing = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.28, 2.5), matSuperGrey);
        spWing.position.set(0, 0.52, 0.6); seaplane.add(spWing);
        for (const wx of [-4.6, 4.6]) {
          const wStar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 5), matRedStar);
          wStar.position.set(wx, 0.68, 0.6); seaplane.add(wStar);
          const wFloat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.2, 8), matHullGrey);
          wFloat.rotation.x = Math.PI * 0.5; wFloat.position.set(wx, -0.75, 0.8); seaplane.add(wFloat);
        }
        const spTail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 1.4), matSuperGrey);
        spTail.position.set(0, 0.55, -4.4); seaplane.add(spTail);
        const spFin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.0, 1.8), matSuperGrey);
        spFin.position.set(0, 1.2, -4.4); seaplane.add(spFin);
        const spFloat = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 7.6, 8), matHullGrey);
        spFloat.rotation.x = Math.PI * 0.5; spFloat.position.set(0, -1.35, 0.8); seaplane.add(spFloat);
        grp.add(seaplane);
      }

      // Stern Flagstaff & Iconic Soviet Navy Ensign (White Field + Blue Bottom Stripe + Red Star)
      const staffZ = sternZ + 4.5;
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 12.5, 6), matSuperGrey);
      staff.position.set(0, deckY + 6.2, staffZ); grp.add(staff);
      const ensWht = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.6), matEnsignWht);
      ensWht.rotation.y = Math.PI * 0.5;
      ensWht.position.set(0, deckY + 10.0, staffZ - 3.8); grp.add(ensWht);
      const ensBlu = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.0), matEnsignBlu);
      ensBlu.rotation.y = Math.PI * 0.5;
      ensBlu.position.set(0.03, deckY + 8.7, staffZ - 3.8); grp.add(ensBlu);
      const ensStar = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), matRedStar);
      ensStar.rotation.y = Math.PI * 0.5;
      ensStar.position.set(0.05, deckY + 10.2, staffZ - 2.2); grp.add(ensStar);

      grp.userData._deckGuns = bbDeckGuns;
      addNavLight(-halfB * 0.92, deckY + 14.0, isSoyuz ? 29.0 : 32.5, matNavRed, 0.45);
      addNavLight( halfB * 0.92, deckY + 14.0, isSoyuz ? 29.0 : 32.5, matNavGrn, 0.45);
      addNavLight( 0.0, deckY + (isSoyuz ? 40.5 : 32.0), isSoyuz ? 25.0 : 29.0, matNavWht, 0.48);
      attachSearchlightHousing(0, deckY + (isSoyuz ? 25.0 : 16.8), isSoyuz ? 32.2 : 34.8);
    }

    // Separate exterior meshes into exteriorGroup so Naval X-Ray [X] cleanly turns the hull translucent cyan!
    const exteriorGroup = new THREE.Group();
    const moveList = grp.children.slice();
    for (let ci = 0; ci < moveList.length; ci++) {
      const ch = moveList[ci];
      if (ch === navLightsGroup || ch === spotCone) continue;
      grp.remove(ch);
      exteriorGroup.add(ch);
    }
    grp.add(exteriorGroup);

    // Build full animated Naval X-Ray internals (hidden when X-Ray is off -> 0 draw call overhead!)
    const internalGroup = new THREE.Group();
    internalGroup.visible = false;
    const xrayData = this._buildNavalXrayInternals(boatId, internalGroup);
    grp.add(internalGroup);
    grp.add(navLightsGroup);

    const deckGuns = grp.userData._deckGuns || (boatId === "zubr" ? [
      { yawPiv: null, localPos: { x: -5.4, y: 5.5, z: 16.5 }, isMain: false, barrelLen: 2.2 },
      { yawPiv: null, localPos: { x:  5.4, y: 5.5, z: 16.5 }, isMain: false, barrelLen: 2.2 }
    ] : []);

    // v32.11.2 HIGH-FPS DRAW-CALL BATCHING: Collapse 600+ battleship/Liberty static meshes into ~13 draw calls
    // and each moving turret's 30+ sub-meshes into ~4 draw calls — 100% identical visuals at locked 60+ FPS!
    if (boatId === "sovetsky_soyuz" || boatId === "marat" || boatId === "liberty") {
      const extSkip = new Set();
      for (const r of radars) if (r) extSkip.add(r);
      if (helmWheel) extSkip.add(helmWheel);
      if (helmLever) extSkip.add(helmLever);
      if (spotCone) extSkip.add(spotCone);
      for (const dg of deckGuns) {
        if (dg.yawPiv) extSkip.add(dg.yawPiv);
        if (dg.pitchPiv) extSkip.add(dg.pitchPiv);
        if (dg.barrelGrp) extSkip.add(dg.barrelGrp);
      }
      this._mergeStaticGroupByMaterial(exteriorGroup, extSkip);
      for (const dg of deckGuns) {
        if (dg.yawPiv) this._mergeStaticGroupByMaterial(dg.yawPiv, dg.pitchPiv ? new Set([dg.pitchPiv]) : null);
        if (dg.barrelGrp) this._mergeStaticGroupByMaterial(dg.barrelGrp, null);
      }
      if (xrayData) {
        const xSkip = new Set();
        for (const s of (xrayData.xrayShafts || [])) xSkip.add(s);
        for (const p of (xrayData.xrayPistons || [])) xSkip.add(p);
        for (const f of (xrayData.xrayFloodMeshes || [])) xSkip.add(f);
        if (xrayData.xrayRudder) xSkip.add(xrayData.xrayRudder);
        this._mergeStaticGroupByMaterial(internalGroup, xSkip);
      }
    }

    grp.userData.exteriorGroup = exteriorGroup;
    grp.userData.internalGroup = internalGroup;
    grp.userData.xrayData = xrayData;
    grp.userData.deckGuns = deckGuns;

    return {
      grp, exteriorGroup, internalGroup, xrayData, deckGuns,
      fans, radars, helmWheel, helmLever, skirtMesh,
      rampPivot, rampRestRotX, rampOpenRotX,
      navLightsGroup, spotCone, spotMountLocal, bayChains
    };
  },

  _buildNavalXrayInternals(boatId, internalGroup) {
    const sp = KK.BOATS[boatId] || { len: 15, width: 5, compartments: 3, deckY: 1.5 };
    const moduleXrayMats = {};
    const regMat = (key, hex, emHex = 0x0a1c14, op = 0.92) => {
      const m = new THREE.MeshStandardMaterial({
        color: hex, emissive: emHex, emissiveIntensity: 0.45,
        roughness: 0.4, metalness: 0.55, transparent: op < 0.99, opacity: op
      });
      if (!moduleXrayMats[key]) moduleXrayMats[key] = [];
      moduleXrayMats[key].push(m);
      return m;
    };

    const mEng    = regMat("engine", 0x22c55e, 0x0b4a24);
    const mBoiler = regMat("boiler", 0xf97316, 0x9a3412);
    const mShaft  = regMat("engine", 0x94a3b8, 0x1e293b);
    const mRudder = regMat("rudder", 0x38bdf8, 0x0c4a6e);
    const mFuel   = regMat("fuel",   0xf59e0b, 0x78350f, 0.84);
    const mBilge  = regMat("bilge",  0x06b6d4, 0x0e7490);
    const mBulk   = regMat("hull",   0x64748b, 0x1e293b, 0.52);
    const mAmmo   = regMat("ammo",   0xef4444, 0x7f1d1d);

    const xrayShafts = [];
    const xrayPistons = [];
    const xrayBoilerGlows = [];
    const xrayFloodMeshes = [];
    let xrayRudder = null;

    const L = sp.len || 15;
    const W = sp.width || 5;
    const nComp = sp.compartments || 3;
    const compLen = (L * 0.78) / nComp;
    const startZ = (L * 0.39);
    const isBB = (boatId === "marat" || boatId === "sovetsky_soyuz");
    const baseY = isBB ? -0.8 : (boatId === "liberty" ? 0.2 : (boatId === "zubr" ? 0.5 : -0.4));
    const compH = boatId === "sovetsky_soyuz" ? 7.2 : (boatId === "marat" ? 5.6 : (boatId === "liberty" ? 4.2 : (boatId === "zubr" ? 2.2 : 1.4)));

    // 1. Transverse Watertight Bulkheads & Dynamic Rising Compartment Floodwater Volumes!
    for (let ci = 0; ci < nComp; ci++) {
      const cz = startZ - (ci + 0.5) * compLen;
      if (ci > 0) {
        const bhd = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, compH, 0.22), mBulk);
        bhd.position.set(0, baseY + compH * 0.5, startZ - ci * compLen);
        internalGroup.add(bhd);
      }
      const fMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.48, depthWrite: false });
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, compH * 0.88, compLen * 0.90), fMat);
      fMesh.position.set(0, baseY + 0.05, cz);
      fMesh.scale.y = 0.01;
      fMesh.visible = false;
      fMesh.userData._baseY = baseY;
      fMesh.userData._maxH = compH * 0.88;
      internalGroup.add(fMesh);
      xrayFloodMeshes.push(fMesh);
    }

    if (boatId === "marat" || boatId === "sovetsky_soyuz") {
      // MUSEUM-GRADE SOVIET BATTLESHIP CUTAWAY X-RAY (v32.10.2):
      // Multi-Deck Barbettes, Brass 305mm/406mm AP Shell Racks, Propellant Magazines, Animated Hoists,
      // Boiler Rooms + Steam-Header Pipes + Funnel Uptakes, Geared Turbines, Reduction Gearboxes & Plotting Room!
      const isSoyuz = (boatId === "sovetsky_soyuz");
      const mBrassShell = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x92400e, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.8 });
      const mCopperPipe = new THREE.MeshStandardMaterial({ color: 0xe07a5f, emissive: 0x7c2d12, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.7 });
      const mPlotCyan   = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
      const turretZs = isSoyuz ? [80.0, 55.0, -74.0] : [55.0, 11.0, -26.0, -64.0];
      const magR = isSoyuz ? 6.2 : 4.4;

      // 1. Armored Turret Barbettes, Stacked Brass AP Shell Handling Rooms, Silk Powder Magazines & Animated Shell Hoists!
      for (let ti = 0; ti < turretZs.length; ti++) {
        const tz = turretZs[ti];
        const barbH = (isSoyuz && ti === 1) ? (compH + 6.0) : (compH + 2.4);
        // Translucent armored barbette trunk rising to turret ring
        const barb = new THREE.Mesh(new THREE.CylinderGeometry(magR * 0.96, magR * 0.96, barbH, 16, 1, true), mBulk);
        barb.position.set(0, baseY + barbH * 0.5, tz);
        internalGroup.add(barb);
        // Lower Propellant Powder Magazine (crimson glow)
        const powMag = new THREE.Mesh(new THREE.CylinderGeometry(magR * 0.84, magR * 0.84, compH * 0.34, 14), mAmmo);
        powMag.position.set(0, baseY + compH * 0.19, tz);
        internalGroup.add(powMag);
        // Upper Shell-Handling Room: Concentric ring of 10 gleaming brass 305mm/406mm AP shells!
        const shellRingR = magR * 0.62;
        const shRad = isSoyuz ? 0.34 : 0.25;
        const shH   = isSoyuz ? 1.85 : 1.45;
        for (let si = 0; si < 10; si++) {
          const ang = (si / 10) * Math.PI * 2;
          const shellMesh = new THREE.Mesh(new THREE.ConeGeometry(shRad, shH, 7), mBrassShell);
          shellMesh.position.set(Math.cos(ang) * shellRingR, baseY + compH * 0.54, tz + Math.sin(ang) * shellRingR);
          internalGroup.add(shellMesh);
        }
        // Central Animated Vertical Ammunition Hoist Column (oscillates smoothly like pistons!)
        const hoist = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, compH * 0.65, 8), mBrassShell);
        hoist.position.set(0, baseY + compH * 0.52, tz);
        hoist.userData._baseY = baseY + compH * 0.52;
        hoist.userData._phase = ti * 1.57;
        internalGroup.add(hoist);
        xrayPistons.push(hoist);
      }

      // 2. Forward Fire-Control Plotting Room & Vertical Armored Conning Communications Tube
      const conZ = isSoyuz ? 30.2 : 34.2;
      const plotRoom = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 9.0 : 6.4, 2.6, 6.2), mRudder);
      plotRoom.position.set(0, baseY + compH * 0.55, conZ);
      internalGroup.add(plotRoom);
      const plotTable = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 5.2 : 3.6, 0.45, 3.6), mPlotCyan);
      plotTable.position.set(0, baseY + compH * 0.55 + 0.6, conZ);
      internalGroup.add(plotTable);
      const conTubeH = isSoyuz ? 24.0 : 16.5;
      const conTube = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, conTubeH, 10), mRudder);
      conTube.position.set(0, baseY + compH * 0.6 + conTubeH * 0.5, conZ);
      internalGroup.add(conTube);

      // 3. High-Pressure Water-Tube Boilers, Glowing Fireboxes, Funnel Smoke Uptakes & Copper Steam Headers!
      const boilerZs = isSoyuz ? [12.0, -8.0, -28.0] : [20.0, -6.0];
      const funnelZs = isSoyuz ? [8.0, -22.0] : [22.5, -7.5];
      for (let bi = 0; bi < boilerZs.length; bi++) {
        const bz = boilerZs[bi];
        const targetFz = funnelZs[Math.min(funnelZs.length - 1, bi)];
        for (const sx of [-1, 1]) {
          const bx = sx * (isSoyuz ? 6.8 : 4.6);
          const bBox = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 7.2 : 5.0, compH * 0.60, 11.2), mBoiler);
          bBox.position.set(bx, baseY + compH * 0.36, bz);
          internalGroup.add(bBox);
          // Boiler steam drum cylinder on top
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 10.6, 10), mCopperPipe);
          drum.rotation.x = Math.PI * 0.5;
          drum.position.set(bx, baseY + compH * 0.72, bz);
          internalGroup.add(drum);
          // Glowing orange furnace firebox
          const gMat = new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.80 });
          const fBox = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 5.6 : 3.8, 1.8, 9.2), gMat);
          fBox.position.set(bx, baseY + 1.4, bz);
          internalGroup.add(fBox);
          xrayBoilerGlows.push(gMat);
          // Angled Smoke-Uptake Duct climbing from boiler into the ship's funnel!
          const upH = isSoyuz ? 19.5 : 14.5;
          const uptake = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.55, upH, 8), mBoiler);
          uptake.position.set(bx * 0.45, baseY + compH * 0.65 + upH * 0.45, (bz + targetFz) * 0.5);
          uptake.rotation.z = sx * 0.24;
          internalGroup.add(uptake);
        }
      }
      // Twin Longitudinal Copper High-Pressure Steam-Header Pipes connecting Boilers -> Turbine Engine Rooms!
      const headerLen = isSoyuz ? 62.0 : 58.0;
      const headerZ   = isSoyuz ? -18.0 : -10.0;
      for (const sx of [-1, 1]) {
        const hdr = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, headerLen, 8), mCopperPipe);
        hdr.rotation.x = Math.PI * 0.5;
        hdr.position.set(sx * (isSoyuz ? 3.4 : 2.4), baseY + compH * 0.76, headerZ);
        internalGroup.add(hdr);
      }

      // 4. Multi-Shaft Geared Steam Turbines, Reduction Gearboxes, Thrust Bearings, Spinning Shafts & Bronze Screws!
      const shaftXs = isSoyuz ? [-7.4, 0, 7.4] : [-6.0, -2.2, 2.2, 6.0];
      const turbZ = isSoyuz ? -44.0 : -36.0;
      const sternPropZ = isSoyuz ? -124.0 : -85.0;
      for (const sx of shaftXs) {
        // High-Pressure & Low-Pressure Steam Turbine Cylinders
        const turbHP = new THREE.Mesh(new THREE.CylinderGeometry(isSoyuz ? 1.8 : 1.3, isSoyuz ? 2.1 : 1.5, 8.5, 10), mEng);
        turbHP.rotation.x = Math.PI * 0.5;
        turbHP.position.set(sx, baseY + 2.3, turbZ + 5.0);
        internalGroup.add(turbHP);
        const turbLP = new THREE.Mesh(new THREE.CylinderGeometry(isSoyuz ? 2.4 : 1.7, isSoyuz ? 2.7 : 1.9, 9.5, 10), mEng);
        turbLP.rotation.x = Math.PI * 0.5;
        turbLP.position.set(sx, baseY + 2.3, turbZ - 4.5);
        internalGroup.add(turbLP);
        // Boxy Armored Reduction Gearbox casing
        const gbox = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 4.2 : 2.9, isSoyuz ? 3.8 : 2.8, 5.2), mShaft);
        gbox.position.set(sx, baseY + 2.0, turbZ - 11.2);
        internalGroup.add(gbox);
        // Full-Length Spinning Steel Propeller Shaft + Thrust Bearing Collars
        const shStart = turbZ - 13.5;
        const shLen = Math.abs(sternPropZ - shStart);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, shLen, 8), mShaft);
        shaft.rotation.x = Math.PI * 0.5;
        shaft.position.set(sx, baseY + 1.2, (sternPropZ + shStart) * 0.5);
        internalGroup.add(shaft);
        xrayShafts.push(shaft);
        for (let ci = 1; ci <= 3; ci++) {
          const collar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.2), mBulk);
          collar.position.set(sx, baseY + 1.2, shStart - shLen * (ci / 4));
          internalGroup.add(collar);
        }
        // 4-Blade Bronze Propeller Screw
        const screw = new THREE.Group();
        screw.position.set(sx, baseY + 1.2, sternPropZ);
        for (let bi = 0; bi < 4; bi++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.48, isSoyuz ? 4.0 : 2.9, 0.20), mBrassShell);
          bl.rotation.z = (bi / 4) * Math.PI * 2;
          bl.position.set(Math.sin(bl.rotation.z) * (isSoyuz ? 1.9 : 1.35), Math.cos(bl.rotation.z) * (isSoyuz ? 1.9 : 1.35), 0);
          screw.add(bl);
        }
        internalGroup.add(screw);
        xrayShafts.push(screw);
      }

      // 5. Armored Steering-Gear Engine Room, Quadrant & Live Rudder Blade
      const rudZ = sternPropZ - 5.5;
      const steerRoom = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 6.8 : 4.8, 3.0, 5.6), mRudder);
      steerRoom.position.set(0, baseY + 3.4, rudZ + 1.5);
      internalGroup.add(steerRoom);
      xrayRudder = new THREE.Group();
      xrayRudder.position.set(0, baseY + 1.8, rudZ);
      const rBlade = new THREE.Mesh(new THREE.BoxGeometry(0.68, isSoyuz ? 7.0 : 5.4, isSoyuz ? 4.6 : 3.5), mRudder);
      rBlade.position.set(0, -1.5, -1.6);
      xrayRudder.add(rBlade);
      internalGroup.add(xrayRudder);

      // 6. Side Torpedo-Defense Fuel Oil Bunkers & Central Bilge Pump Manifold
      for (const sx of [-1, 1]) {
        const fuelB = new THREE.Mesh(new THREE.BoxGeometry(3.0, compH * 0.56, isSoyuz ? 96.0 : 64.0), mFuel);
        fuelB.position.set(sx * (W * 0.39), baseY + compH * 0.30, -8.0);
        internalGroup.add(fuelB);
      }
      const bilgeBB = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 4.0, 10), mBilge);
      bilgeBB.position.set(0, baseY + 2.2, 0);
      internalGroup.add(bilgeBB);
    } else if (boatId === "liberty") {
      // MUSEUM-GRADE LIBERTY SHIP MACHINERY SPACE:
      // 3-Cylinder Vertical Triple-Expansion Steam Engine (HP / IP / LP cylinders + moving pistons & spinning crankshaft!)
      const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 7.6, 10), mShaft);
      crank.rotation.x = Math.PI * 0.5;
      crank.position.set(0, 0.85, -3.0);
      internalGroup.add(crank);
      xrayShafts.push(crank);

      const cylRadii = [0.72, 0.95, 1.22]; // Authentic HP, IP, LP expanding bore diameters!
      for (let pi = 0; pi < 3; pi++) {
        const pz = -0.6 - pi * 2.4;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(cylRadii[pi], cylRadii[pi], 2.4, 12), mEng);
        cyl.position.set(0, 3.0, pz);
        internalGroup.add(cyl);
        const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.2, 8), mShaft);
        piston.position.set(0, 1.85, pz);
        piston.userData._baseY = 1.85;
        piston.userData._phase = pi * 2.094; // 120° crank throw spacing!
        internalGroup.add(piston);
        xrayPistons.push(piston);
      }

      // Twin Babcock & Wilcox Oil-Fired Water-Tube Boilers + Glowing Fireboxes + Steam Uptake to Funnel
      for (const sx of [-3.6, 3.6]) {
        const boiler = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 5.2), mBoiler);
        boiler.position.set(sx, 2.1, -6.5);
        internalGroup.add(boiler);
        const glowMat = new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.72 });
        const firebox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 4.4), glowMat);
        firebox.position.set(sx, 1.1, -6.5);
        internalGroup.add(firebox);
        xrayBoilerGlows.push(glowMat);
        const uptake = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 11.0, 8), mBoiler);
        uptake.position.set(sx * 0.42, 8.2, -5.8);
        uptake.rotation.z = sx > 0 ? 0.24 : -0.24;
        internalGroup.add(uptake);
      }

      // Full-Length Propeller Shaft Tunnel + 4-Blade Bronze Screw!
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 46.0, 8), mShaft);
      shaft.rotation.x = Math.PI * 0.5;
      shaft.position.set(0, 0.4, -29.5);
      internalGroup.add(shaft);
      xrayShafts.push(shaft);
      const screw = new THREE.Group();
      screw.position.set(0, 0.4, -52.8);
      for (let bi = 0; bi < 4; bi++) {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 0.14), mFuel);
        bl.rotation.z = (bi / 4) * Math.PI * 2;
        bl.position.set(Math.sin(bl.rotation.z) * 1.1, Math.cos(bl.rotation.z) * 1.1, 0);
        screw.add(bl);
      }
      internalGroup.add(screw);
      xrayShafts.push(screw);

      // Steering Gear Quadrant & Live Pivoting Rudder Blade
      xrayRudder = new THREE.Group();
      xrayRudder.position.set(0, 1.2, -54.2);
      const rudBlade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.2, 2.4), mRudder);
      rudBlade.position.set(0, -1.1, -1.1);
      xrayRudder.add(rudBlade);
      const quad = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.25, 10, 1, false, 0, Math.PI), mRudder);
      quad.position.set(0, 1.8, 0);
      xrayRudder.add(quad);
      internalGroup.add(xrayRudder);

      // Bunker Fuel Oil Tanks, Bilge Manifold & Bow/Stern Gun Ammunition Magazines!
      for (const sx of [-5.8, 5.8]) {
        const fuelT = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 14.0), mFuel);
        fuelT.position.set(sx, 1.0, 4.0);
        internalGroup.add(fuelT);
      }
      const bilgePump = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.4, 10), mBilge);
      bilgePump.position.set(3.2, 1.2, 1.2);
      internalGroup.add(bilgePump);
      for (const [mz, mSz] of [[46.5, 3.2], [-47.8, 4.2]]) {
        const mag = new THREE.Mesh(new THREE.BoxGeometry(mSz, 2.1, mSz), mAmmo);
        mag.position.set(0, 3.2, mz);
        internalGroup.add(mag);
      }
    } else {
      // Standardized high-detail Naval X-Ray for Patrol, Strela, Serna & Zubr!
      const engScale = boatId === "zubr" ? 2.4 : (boatId === "serna" ? 1.5 : 0.85);
      const engOffX = boatId === "strela" ? 0.5 : (W * 0.24);
      const engZ = boatId === "zubr" ? -12.0 : (boatId === "serna" ? -7.0 : -L * 0.22);
      for (const sx of [-1, 1]) {
        const eng = new THREE.Mesh(new THREE.BoxGeometry(1.1 * engScale, 0.9 * engScale, 2.6 * engScale), mEng);
        eng.position.set(sx * engOffX, baseY + 0.65 * engScale, engZ);
        internalGroup.add(eng);
        const shLen = L * 0.24;
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * engScale, 0.11 * engScale, shLen, 8), mShaft);
        sh.rotation.x = Math.PI * 0.5;
        sh.position.set(sx * engOffX, baseY + 0.35 * engScale, engZ - shLen * 0.55);
        internalGroup.add(sh);
        xrayShafts.push(sh);
      }
      const fuel = new THREE.Mesh(new THREE.BoxGeometry(W * 0.42, compH * 0.45, L * 0.18), mFuel);
      fuel.position.set(0, baseY + compH * 0.32, 0);
      internalGroup.add(fuel);
      const bilge = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * engScale, 0.32 * engScale, 0.85 * engScale, 8), mBilge);
      bilge.position.set(0, baseY + 0.45 * engScale, engZ + 2.4 * engScale);
      internalGroup.add(bilge);
      xrayRudder = new THREE.Group();
      xrayRudder.position.set(0, baseY + 0.4, -L * 0.44);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(0.22 * engScale, 1.1 * engScale, 1.2 * engScale), mRudder);
      rb.position.set(0, -0.25, -0.5 * engScale);
      xrayRudder.add(rb);
      internalGroup.add(xrayRudder);
      if (boatId === "zubr") {
        for (const sx of [-5.4, 5.4]) {
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.4, 10), mAmmo);
          drum.position.set(sx, 3.6, 16.5);
          internalGroup.add(drum);
        }
      }
    }

    return { moduleXrayMats, xrayShafts, xrayPistons, xrayBoilerGlows, xrayFloodMeshes, xrayRudder };
  }

});
