// ============================================================================
// KRASNO-KAMENKA — MODULAR 3D HUMAN AVATAR BUILDER, UNIFORMS & ANIMATION
// Extracted from builder_core.js for clean modular expansion!
// ============================================================================
window.KK = window.KK || {};

KK.AvatarBuilder = {
  _shared: null,

  _getShared() {
    if (this._shared) return this._shared;
    const G = THREE;
    this._shared = {
      geo: {
        neck:      new G.CylinderGeometry(0.065, 0.075, 0.10, 8),
        head:      new G.BoxGeometry(0.29, 0.30, 0.29),
        headCyl:   new G.CylinderGeometry(0.156, 0.156, 0.24, 14),
        headTopCap:new G.SphereGeometry(0.156, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
        headBotCap:new G.SphereGeometry(0.156, 14, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
        faceArc:   new G.CylinderGeometry(0.160, 0.160, 0.22, 12, 1, true, -0.82, 1.64),
        hairTuft:  new G.SphereGeometry(0.10, 10, 8),
        hairCap:   new G.SphereGeometry(0.174, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
        hairTop:   new G.BoxGeometry(0.32, 0.11, 0.32),
        hairBackM: new G.BoxGeometry(0.31, 0.22, 0.10),
        hairBackF: new G.BoxGeometry(0.31, 0.44, 0.10),
        sideLock:  new G.BoxGeometry(0.06, 0.30, 0.12),
        hipsM:     new G.BoxGeometry(0.38, 0.18, 0.24),
        torsoM:    new G.CylinderGeometry(0.29, 0.21, 0.62, 6),
        hipsF:     new G.CylinderGeometry(0.155, 0.195, 0.19, 14),
        waistF:    new G.CylinderGeometry(0.150, 0.160, 0.25, 14),
        chestF:    new G.CylinderGeometry(0.195, 0.150, 0.31, 14),
        collar:    new G.CylinderGeometry(0.115, 0.135, 0.065, 10),
        shCapM:    new G.SphereGeometry(0.15 * 0.62, 8, 6),
        shCapF:    new G.SphereGeometry(0.085, 10, 8),
        beltM:     new G.BoxGeometry(0.44, 0.065, 0.27),
        beltF:     new G.CylinderGeometry(0.168, 0.176, 0.065, 14),
        buckle:    new G.BoxGeometry(0.08, 0.072, 0.03),
        armUpperM: new G.BoxGeometry(0.15, 0.28, 0.16),
        armForeM:  new G.BoxGeometry(0.15 * 0.94, 0.28, 0.15),
        handM:     new G.BoxGeometry(0.15 * 0.9, 0.11, 0.15 * 0.9),
        armUpperF: new G.BoxGeometry(0.12, 0.28, 0.13),
        armForeF:  new G.BoxGeometry(0.12 * 0.94, 0.28, 0.12),
        handF:     new G.BoxGeometry(0.12 * 0.9, 0.11, 0.12 * 0.9),
        thighM:    new G.BoxGeometry(0.18, 0.36, 0.20),
        shinM:     new G.BoxGeometry(0.18 * 0.92, 0.36, 0.18),
        bootM:     new G.BoxGeometry(0.20, 0.12, 0.27),
        soleM:     new G.BoxGeometry(0.215, 0.042, 0.295),
        thighF:    new G.BoxGeometry(0.15, 0.36, 0.17),
        shinF:     new G.BoxGeometry(0.15 * 0.92, 0.36, 0.15),
        bootF:     new G.BoxGeometry(0.175, 0.12, 0.27),
        soleF:     new G.BoxGeometry(0.19, 0.042, 0.29),
        crate:     new G.BoxGeometry(0.56, 0.44, 0.56),
        wrench:    new G.BoxGeometry(0.06, 0.06, 0.42),
        flBody:    new G.CylinderGeometry(0.024, 0.021, 0.20, 8),
        flHead:    new G.CylinderGeometry(0.036, 0.025, 0.065, 10),
        flLens:    new G.CircleGeometry(0.031, 10),
        whip:      new G.CylinderGeometry(0.006, 0.008, 0.42, 6),
        unitBox:   new G.BoxGeometry(1, 1, 1),
        // Cached accessory geometries (shared across all avatars for zero-hitch Wardrobe Studio!)
        tieTorus:     new G.TorusGeometry(0.052, 0.020, 8, 12),
        pigTieTorus:  new G.TorusGeometry(0.042, 0.016, 6, 10),
        polCrown:     new G.CylinderGeometry(0.20, 0.165, 0.11, 10),
        polBand:      new G.CylinderGeometry(0.172, 0.172, 0.032, 10),
        hatCapDome:   new G.SphereGeometry(0.174, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
        hatBeanieDome:new G.SphereGeometry(0.176, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
        hatPom:       new G.SphereGeometry(0.052, 8, 6),
        hatBucketTop: new G.CylinderGeometry(0.155, 0.172, 0.12, 12),
        hatBucketRim: new G.CylinderGeometry(0.175, 0.255, 0.06, 12, 1, true),
        hatCrownBand: new G.CylinderGeometry(0.165, 0.155, 0.09, 10),
        hatCrownPt:   new G.ConeGeometry(0.036, 0.09, 4),
        hatCowboyBrim:new G.CylinderGeometry(0.28, 0.30, 0.028, 12),
        hatCowboyCr:  new G.CylinderGeometry(0.13, 0.16, 0.15, 10),
        hatCowboyBand:new G.CylinderGeometry(0.162, 0.162, 0.026, 10),
        hatHeadArch:  new G.TorusGeometry(0.185, 0.022, 6, 14, Math.PI),
        hatHeadCup:   new G.CylinderGeometry(0.068, 0.068, 0.055, 10),
        hatHeadRing:  new G.CylinderGeometry(0.046, 0.046, 0.062, 10),
        hatCatBand:   new G.TorusGeometry(0.17, 0.016, 6, 14, Math.PI),
        hatCatEar:    new G.ConeGeometry(0.065, 0.14, 4),
        hatCatInn:    new G.ConeGeometry(0.036, 0.09, 4),
        hatHalo:      new G.TorusGeometry(0.17, 0.022, 8, 18),
        eyeVisor:     new G.CylinderGeometry(0.172, 0.172, 0.072, 12, 1, true, -0.95, 1.9),
        eyeRoundRim:  new G.TorusGeometry(0.044, 0.008, 6, 12),
        eyeRoundLens: new G.CircleGeometry(0.041, 12),
        eyeMask:      new G.CylinderGeometry(0.166, 0.166, 0.105, 12, 1, true, -1.05, 2.1),
        jetTank:      new G.CylinderGeometry(0.068, 0.072, 0.44, 10),
        jetNoz:       new G.ConeGeometry(0.065, 0.12, 8),
        jetFlameOut:  new G.ConeGeometry(0.052, 0.22, 8),
        jetFlameIn:   new G.ConeGeometry(0.028, 0.15, 6),
        finBase:      new G.ConeGeometry(0.14, 0.34, 4),
        finTip:       new G.ConeGeometry(0.085, 0.26, 4),
        chainTorus:   new G.TorusGeometry(0.165, 0.017, 6, 16),
        scarfTorus:   new G.TorusGeometry(0.155, 0.048, 8, 14),
        bowtieWing:   new G.ConeGeometry(0.046, 0.085, 4),
        shibaEar:     new G.ConeGeometry(0.024, 0.055, 4),
        shibaEye:     new G.SphereGeometry(0.012, 6, 6),
        guitarBoutL:  new G.CylinderGeometry(0.165, 0.165, 0.055, 14),
        guitarBoutU:  new G.CylinderGeometry(0.125, 0.125, 0.055, 12),
        bottleCyl:    new G.CylinderGeometry(0.036, 0.036, 0.14, 8),
        cuffM:        new G.CylinderGeometry(0.084, 0.078, 0.065, 8),
        cuffF:        new G.CylinderGeometry(0.068, 0.062, 0.065, 8),
        pufArmM:      new G.CylinderGeometry(0.095, 0.095, 0.105, 8),
        pufArmF:      new G.CylinderGeometry(0.078, 0.078, 0.105, 8),
        // Phase 2 cached geometries (Hats, Buddies, Waist, Auras, Dev Trifecta)
        nvgDome:      new G.SphereGeometry(0.184, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.58),
        nvgTube:      new G.CylinderGeometry(0.022, 0.026, 0.11, 8),
        nvgLens:      new G.CircleGeometry(0.020, 8),
        strawBrim:    new G.CylinderGeometry(0.32, 0.36, 0.022, 16),
        strawCrown:   new G.CylinderGeometry(0.145, 0.175, 0.13, 14),
        strawRibbon:  new G.CylinderGeometry(0.173, 0.177, 0.032, 14),
        goggleStrap:  new G.CylinderGeometry(0.168, 0.168, 0.042, 14, 1, true),
        goggleRim:    new G.TorusGeometry(0.046, 0.012, 6, 12),
        goggleLens:   new G.CircleGeometry(0.042, 12),
        devCrownHalo: new G.TorusGeometry(0.24, 0.014, 8, 22),
        devGem:       new G.OctahedronGeometry(0.055, 0),
        droneBody:    new G.OctahedronGeometry(0.062, 1),
        parrotBody:   new G.SphereGeometry(0.058, 10, 8),
        parrotHead:   new G.SphereGeometry(0.046, 10, 8),
        parrotBeak:   new G.ConeGeometry(0.020, 0.052, 6),
        ghostDome:    new G.SphereGeometry(0.068, 10, 8),
        ghostSkirt:   new G.CylinderGeometry(0.066, 0.082, 0.10, 10, 1, true),
        walletArc:    new G.TorusGeometry(0.11, 0.011, 6, 12, Math.PI),
        canteenCyl:   new G.CylinderGeometry(0.045, 0.045, 0.12, 8),
        plushHead:    new G.SphereGeometry(0.048, 8, 8),
        auraRingBig:  new G.TorusGeometry(0.64, 0.018, 8, 28),
        auraRingMid:  new G.TorusGeometry(0.46, 0.015, 8, 24),
        auraRingSm:   new G.TorusGeometry(0.36, 0.014, 6, 20),
        auraMote:     new G.OctahedronGeometry(0.036, 0),
        auraPetal:    new G.CircleGeometry(0.036, 5)
      },
      mat: {
        boot:     new G.MeshStandardMaterial({ color: 0x1b1815, roughness: 0.92 }),
        whiteSole:new G.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 }),
        belt:     new G.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.78, metalness: 0.15 }),
        buckle:   new G.MeshStandardMaterial({ color: 0xc8a951, roughness: 0.32, metalness: 0.78 }),
        crate:    new G.MeshStandardMaterial({ color: 0xb07c40, roughness: 0.85 }),
        wrench:   new G.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.8, roughness: 0.3 }),
        flBody:   new G.MeshStandardMaterial({ color: 0x1b2028, metalness: 0.72, roughness: 0.32 }),
        flRing:   new G.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.25 }),
        flLens:   new G.MeshBasicMaterial({ color: 0xfff6d6 }),
        polBadge: new G.MeshStandardMaterial({ color: 0xffd166, roughness: 0.22, metalness: 0.88 }),
        polTrim:  new G.MeshStandardMaterial({ color: 0x090f1a, roughness: 0.72, metalness: 0.25 }),
        polEpZol: new G.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.38, metalness: 0.65 }),
        polEpDef: new G.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.38, metalness: 0.65 }),
        polVisor: new G.MeshStandardMaterial({ color: 0x090c12, roughness: 0.14, metalness: 0.72 }),
        polGold:  new G.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.25, metalness: 0.85 }),
        lensTint: new G.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.65, transparent: true, opacity: 0.58, side: G.DoubleSide }),
        varsitySleeve: new G.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.74 }),
        flameOut: new G.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.84 }),
        flameIn:  new G.MeshBasicMaterial({ color: 0xfef08a }),
        redCollar:new G.MeshStandardMaterial({ color: 0xef4444, roughness: 0.65 }),
        haloGold: new G.MeshBasicMaterial({ color: 0xfde047 }),
        // Phase 2 shared materials
        nvgHelmet:new G.MeshStandardMaterial({ color: 0x2c362b, roughness: 0.78, metalness: 0.18 }),
        nvgGlow:  new G.MeshBasicMaterial({ color: 0x22c55e }),
        straw:    new G.MeshStandardMaterial({ color: 0xe6c27a, roughness: 0.90 }),
        leather:  new G.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.82 }),
        brass:    new G.MeshStandardMaterial({ color: 0xd4a037, roughness: 0.28, metalness: 0.82 }),
        skyLens:  new G.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.55, transparent: true, opacity: 0.72, side: G.DoubleSide }),
        dragonBone: new G.MeshStandardMaterial({ color: 0x18181b, roughness: 0.42, metalness: 0.48 }),
        parrotRed:  new G.MeshStandardMaterial({ color: 0xef4444, roughness: 0.72 }),
        parrotBlue: new G.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.72 }),
        parrotGold: new G.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 }),
        ghostMat:   new G.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.76, side: G.DoubleSide }),
        sakuraMat:  new G.MeshBasicMaterial({ color: 0xf9a8d4, transparent: true, opacity: 0.88, side: G.DoubleSide }),
        frostMat:   new G.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 }),
        devCyan:    new G.MeshBasicMaterial({ color: 0x22d3ee }),
        devViolet:  new G.MeshBasicMaterial({ color: 0xc084fc }),
        armor: {
          kevBase:  new G.MeshStandardMaterial({ color: 0x3b4450, roughness: 0.88, metalness: 0.08 }),
          kevTrim:  new G.MeshStandardMaterial({ color: 0x242a32, roughness: 0.78, metalness: 0.14 }),
          milNavy:  new G.MeshStandardMaterial({ color: 0x1a2c47, roughness: 0.80, metalness: 0.16 }),
          milDark:  new G.MeshStandardMaterial({ color: 0x111a28, roughness: 0.72, metalness: 0.24 }),
          milStrip: new G.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.2 }),
          milGold:  new G.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.30, metalness: 0.78 }),
          ratOlive: new G.MeshStandardMaterial({ color: 0x384a32, roughness: 0.84, metalness: 0.14 }),
          ratPlate: new G.MeshStandardMaterial({ color: 0x253221, roughness: 0.72, metalness: 0.25 }),
          ratMolle: new G.MeshStandardMaterial({ color: 0x1e261c, roughness: 0.85, metalness: 0.15 }),
          cerTan:   new G.MeshStandardMaterial({ color: 0x8f7a56, roughness: 0.78, metalness: 0.14 }),
          cerChar:  new G.MeshStandardMaterial({ color: 0x22262c, roughness: 0.60, metalness: 0.38 }),
          cerGold:  new G.MeshStandardMaterial({ color: 0xffd166, roughness: 0.42, metalness: 0.50 }),
          eodBase:  new G.MeshStandardMaterial({ color: 0x3b4238, roughness: 0.74, metalness: 0.28 }),
          eodHeavy: new G.MeshStandardMaterial({ color: 0x1e231d, roughness: 0.58, metalness: 0.44 }),
          eodAmb:   new G.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0x7c2d12, emissiveIntensity: 0.25, roughness: 0.45, metalness: 0.30 }),
          exoBase:  new G.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.32, metalness: 0.74 }),
          exoTi:    new G.MeshStandardMaterial({ color: 0x566170, roughness: 0.28, metalness: 0.82 }),
          exoGlow:  new G.MeshBasicMaterial({ color: 0xe879f9 })
        }
      }
    };
    return this._shared;
  },

  buildHumanAvatar(callsign = "DRIVER", jacketColor = 0xd96b27, charProfile = null, opts = null) {
    const shared = KK.AvatarBuilder._getShared();
    const SGeo = shared.geo;
    const SMat = shared.mat;
    const ownedDisposables = [];
    const trackOwned = (res) => { if (res) ownedDisposables.push(res); return res; };

    const prof = Object.assign({}, KK.DEFAULT_CHARACTER || {
      gender: "male", faceId: "m_smirk", shirtColor: "#d96b27", pantsColor: "#26323e",
      shirtPattern: "m_top_racer", pantsPattern: "m_bot_cargo",
      hairColor: "#2b211a", skinColor: "#e3b38a", height: 1.0, width: 1.0
    }, charProfile || {});
    if (!charProfile && jacketColor !== undefined && jacketColor !== null) {
      prof.shirtColor = (typeof jacketColor === "number") ? ("#" + jacketColor.toString(16).padStart(6, "0")) : jacketColor;
    }

    const isFem = (prof.gender === "female");
    const root = new THREE.Group();
    const bodyGrp = new THREE.Group();
    root.add(bodyGrp);

    // ── v32.58 PERF: Ultra-Lightweight 10-Mesh Lambert Fast-Path for Background Town NPCs (~78% fewer draw calls!) ──
    if (opts && opts.isNpc && !opts.police) {
      const npcCache = KK._npcLamMatCache || (KK._npcLamMatCache = Object.create(null));
      const getLam = (hex) => {
        const k = String(hex || "#888888");
        if (!npcCache[k]) npcCache[k] = new THREE.MeshLambertMaterial({ color: k });
        return npcCache[k];
      };
      const mSkin  = getLam(prof.skinColor || "#e3b38a");
      const mShirt = getLam(prof.shirtColor || "#d96b27");
      const mPants = getLam(prof.pantsColor || "#26323e");
      const mHair  = getLam(prof.hairColor || "#2b211a");
      const mBoot  = getLam("#1b1815");
      const faceKey = "face_" + (prof.faceId || (isFem ? "f_confident" : "m_smirk")) + "_" + (prof.skinColor || "#e3b38a");
      if (!npcCache[faceKey]) {
        npcCache[faceKey] = new THREE.MeshLambertMaterial({
          map: KK.VehicleBuilder.createCharacterFaceTexture(prof.faceId || (isFem ? "f_confident" : "m_smirk"), prof.skinColor || "#e3b38a", true),
          transparent: true, alphaTest: 0.08, depthWrite: false
        });
      }
      const mFace = npcCache[faceKey];

      const pelvis = new THREE.Group(); pelvis.position.set(0, 0.78, 0); bodyGrp.add(pelvis);
      const torsoPiv = new THREE.Group(); torsoPiv.position.set(0, 0.04, 0); pelvis.add(torsoPiv);
      const torso = new THREE.Mesh(SGeo.unitBox, mShirt);
      torso.scale.set(isFem ? 0.36 : 0.44, 0.62, isFem ? 0.22 : 0.26);
      torso.position.y = 0.33; torsoPiv.add(torso);

      const headPiv = new THREE.Group(); headPiv.position.set(0, 0.68, 0); torsoPiv.add(headPiv);
      const head = new THREE.Mesh(SGeo.headCyl, mSkin); head.position.y = 0.16; headPiv.add(head);
      const face = new THREE.Mesh(SGeo.faceArc, mFace); face.position.set(0, 0.16, 0.004); headPiv.add(face);
      const hSty = prof.hatStyle || "none";
      if (hSty !== "none") {
        const mHat = getLam(prof.hatColor || "#2a323b");
        const hat = new THREE.Mesh(hSty === "beanie" ? SGeo.hatBeanieDome : SGeo.hatCapDome, mHat);
        hat.position.set(0, 0.25, 0); headPiv.add(hat);
      } else {
        const hair = new THREE.Mesh(SGeo.hairCap, mHair);
        hair.position.set(0, 0.255, -0.004); headPiv.add(hair);
      }

      const armL = new THREE.Group(); armL.position.set(isFem ? -0.24 : -0.28, 0.56, 0); torsoPiv.add(armL);
      const armR = new THREE.Group(); armR.position.set(isFem ?  0.24 :  0.28, 0.56, 0); torsoPiv.add(armR);
      const elbowL = new THREE.Group(); elbowL.position.set(0, -0.28, 0); armL.add(elbowL);
      const elbowR = new THREE.Group(); elbowR.position.set(0, -0.28, 0); armR.add(elbowR);
      const aMeshL = new THREE.Mesh(SGeo.unitBox, mShirt); aMeshL.scale.set(0.13, 0.54, 0.13); aMeshL.position.y = -0.25; armL.add(aMeshL);
      const aMeshR = new THREE.Mesh(SGeo.unitBox, mShirt); aMeshR.scale.set(0.13, 0.54, 0.13); aMeshR.position.y = -0.25; armR.add(aMeshR);

      const legL = new THREE.Group(); legL.position.set(-0.11, 0.0, 0); pelvis.add(legL);
      const legR = new THREE.Group(); legR.position.set( 0.11, 0.0, 0); pelvis.add(legR);
      const kneeL = new THREE.Group(); kneeL.position.set(0, -0.36, 0); legL.add(kneeL);
      const kneeR = new THREE.Group(); kneeR.position.set(0, -0.36, 0); legR.add(kneeR);
      const lMeshL = new THREE.Mesh(SGeo.unitBox, mPants); lMeshL.scale.set(0.15, 0.66, 0.16); lMeshL.position.y = -0.34; legL.add(lMeshL);
      const lMeshR = new THREE.Mesh(SGeo.unitBox, mPants); lMeshR.scale.set(0.15, 0.66, 0.16); lMeshR.position.y = -0.34; legR.add(lMeshR);
      const sMeshL = new THREE.Mesh(SGeo.unitBox, mBoot); sMeshL.scale.set(0.16, 0.12, 0.24); sMeshL.position.set(0, -0.71, 0.04); legL.add(sMeshL);
      const sMeshR = new THREE.Mesh(SGeo.unitBox, mBoot); sMeshR.scale.set(0.16, 0.12, 0.24); sMeshR.position.set(0, -0.71, 0.04); legR.add(sMeshR);

      const hSc = Math.max(0.84, Math.min(1.16, prof.height || 1.0));
      const wSc = Math.max(0.84, Math.min(1.16, prof.width || 1.0));
      bodyGrp.scale.set(wSc, hSc, wSc);
      root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

      root.userData = {
        bodyGrp, pelvis, torsoPiv, headPiv, armL, armR, elbowL, elbowR, legL, legR, kneeL, kneeR,
        thermalMats: [mSkin, mShirt, mPants],
        animate(phase, moving, carrying, repairing, sprinting) {
          if (moving) {
            const amp = sprinting ? 0.85 : 0.48;
            const sw = Math.sin(phase) * amp;
            legL.rotation.x = sw; legR.rotation.x = -sw;
            armL.rotation.set(-sw * 0.75, 0, 0);
            armR.rotation.set( sw * 0.75, 0, 0);
            pelvis.position.y = 0.78 + Math.abs(Math.sin(phase)) * (sprinting ? 0.05 : 0.025);
          } else {
            legL.rotation.x = 0; legR.rotation.x = 0;
            const br = Math.sin(phase * 0.5) * 0.06;
            armL.rotation.set(br, 0, 0); armR.rotation.set(-br, 0, 0);
            pelvis.position.y = 0.78;
          }
        }
      };
      return root;
    }

    const defTopPat = isFem ? "f_top_wave" : "m_top_racer";
    const defBotPat = isFem ? "f_bot_denim" : "m_bot_cargo";
    const matSkin  = trackOwned(new THREE.MeshStandardMaterial({ color: prof.skinColor || "#e3b38a", roughness: 0.76 }));
    const matShirt = trackOwned(new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: KK.VehicleBuilder.createClothingPatternTexture("shirt", prof.shirtPattern || defTopPat, prof.shirtColor || "#d96b27"),
      roughness: 0.82
    }));
    const matPants = trackOwned(new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: KK.VehicleBuilder.createClothingPatternTexture("pants", prof.pantsPattern || defBotPat, prof.pantsColor || "#26323e"),
      roughness: 0.90
    }));
    const matHair  = trackOwned(new THREE.MeshStandardMaterial({ color: prof.hairColor || "#2b211a", roughness: 0.84 }));
    const matBoot  = SMat.boot;
    // v32.48 Seamless transparent face decal on rounded head (ZERO brown square seams!)
    const matFace  = trackOwned(new THREE.MeshStandardMaterial({
      map: KK.VehicleBuilder.createCharacterFaceTexture(prof.faceId || (isFem ? "f_confident" : "m_smirk"), prof.skinColor || "#e3b38a", true),
      transparent: true,
      alphaTest: 0.05,
      depthWrite: false,
      roughness: 0.65,
      metalness: 0.02
    }));
    const thermalMats = [matSkin, matShirt, matPants, matFace, matHair, matBoot, SMat.belt];
    const addThermalMat = (m) => {
      if (m && m.isMeshStandardMaterial && !thermalMats.includes(m)) thermalMats.push(m);
    };

    // HIERARCHICAL PELVIS + TORSO SILHOUETTE (Male = Trapezoid Broad Shoulders; Female = Sculpted Hourglass!)
    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.78, 0);
    bodyGrp.add(pelvis);

    const torsoPiv = new THREE.Group();
    torsoPiv.position.set(0, 0.04, 0);
    pelvis.add(torsoPiv);

    if (isFem) {
      // Natural Contoured Female Silhouette (14-seg smooth hips/waist/chest reaching collar height y=0.64 with zero gap or flare!)
      // Rotate CylinderGeometry by PI so texture center (u=0.5) faces +Z front instead of -Z back!
      const hips = new THREE.Mesh(SGeo.hipsF, matPants);
      hips.scale.set(1.12, 1, 0.78); hips.position.y = 0.035; hips.rotation.y = Math.PI; hips.castShadow = true; pelvis.add(hips);
      const waist = new THREE.Mesh(SGeo.waistF, matShirt);
      waist.scale.set(1.10, 1, 0.76); waist.position.y = 0.21; waist.rotation.y = Math.PI; waist.castShadow = true; torsoPiv.add(waist);
      const chest = new THREE.Mesh(SGeo.chestF, matShirt);
      chest.scale.set(1.12, 1, 0.80); chest.position.y = 0.485; chest.rotation.y = Math.PI; chest.castShadow = true; torsoPiv.add(chest);
    } else {
      // Male Trapezoid Silhouette: Broad Athletic Shoulders Tapering Cleanly Down to Waist!
      const hips = new THREE.Mesh(SGeo.hipsM, matPants);
      hips.position.y = 0.02; hips.castShadow = true; pelvis.add(hips);
      const torsoMesh = new THREE.Mesh(SGeo.torsoM, matShirt);
      torsoMesh.scale.set(1.06, 1, 0.68);
      torsoMesh.position.y = 0.34; torsoMesh.rotation.y = Math.PI; torsoMesh.castShadow = true; torsoPiv.add(torsoMesh);
    }

    // ── KRASNO-BLOX ROUNDED ROBLOX-R15 HEAD + CURVED FACE + BLINKING EYELIDS! ──
    const headPiv = new THREE.Group();
    headPiv.position.set(0, 0.68, 0);
    torsoPiv.add(headPiv);
    const neck = new THREE.Mesh(SGeo.neck, matSkin);
    neck.position.y = 0.02; headPiv.add(neck);

    const headCyl = new THREE.Mesh(SGeo.headCyl, matSkin);
    headCyl.position.y = 0.20; headCyl.castShadow = true; headPiv.add(headCyl);
    const headTop = new THREE.Mesh(SGeo.headTopCap, matSkin);
    headTop.scale.set(1, 0.42, 1); headTop.position.y = 0.318; headTop.castShadow = true; headPiv.add(headTop);
    const headBot = new THREE.Mesh(SGeo.headBotCap, matSkin);
    headBot.scale.set(1, 0.30, 1); headBot.position.y = 0.082; headPiv.add(headBot);
    const faceArc = new THREE.Mesh(SGeo.faceArc, matFace);
    faceArc.position.y = 0.20; headPiv.add(faceArc);

    // Subtle animated blinking eyelids (flashes 0.11s every ~3.8s!)
    const blinkLids = new THREE.Group();
    for (const bx of [-0.048, 0.048]) {
      const lid = new THREE.Mesh(SGeo.unitBox, matSkin);
      lid.scale.set(0.052, 0.028, 0.012);
      lid.position.set(bx, 0.21, 0.161);
      blinkLids.add(lid);
    }
    blinkLids.visible = false;
    headPiv.add(blinkLids);

    // Helper for clean scaled boxes on any pivot (no shadow-casting on micro-decorations -> 60 FPS!)
    const addPartBox = (parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(SGeo.unitBox, mat);
      m.scale.set(w, h, d);
      m.position.set(x, y, z);
      if (rx || ry || rz) m.rotation.set(rx, ry, rz);
      parent.add(m);
      return m;
    };

    const isNpc = !!(opts && opts.isNpc);
    const matAccent = trackOwned(new THREE.MeshStandardMaterial({ color: prof.accentColor || "#38bdf8", roughness: 0.35, metalness: 0.25 }));
    const matAccentGlow = trackOwned(new THREE.MeshBasicMaterial({ color: prof.accentColor || "#38bdf8" }));
    addThermalMat(matAccent);

    // ── 10 SCULPTED LAYERED 3D HAIRSTYLES (Two-Tone Depth, Swept Bangs, Auto-Tuck Under Hats!) ──
    const hairStyle = prof.hairStyle || (isNpc ? "classic" : "spiky");
    const hatCoversCrown = !!(prof.hatStyle && (
      prof.hatStyle === "police_cap" || prof.hatStyle === "ushanka" ||
      prof.hatStyle === "cap" || prof.hatStyle === "cap_back" ||
      prof.hatStyle === "beanie" || prof.hatStyle === "bucket" ||
      prof.hatStyle === "cowboy" || prof.hatStyle === "nvg_helmet" || prof.hatStyle === "straw_hat"
    ));
    if (hairStyle !== "bald") {
      const darkCol = new THREE.Color(prof.hairColor || "#2b211a").multiplyScalar(0.76);
      const matHairDark = trackOwned(new THREE.MeshStandardMaterial({ color: darkCol, roughness: 0.88 }));
      addThermalMat(matHairDark);

      const addTuft = (x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, dark = false) => {
        const m = new THREE.Mesh(SGeo.hairTuft, dark ? matHairDark : matHair);
        m.position.set(x, y, z);
        m.scale.set(sx, sy, sz);
        if (rx || ry || rz) m.rotation.set(rx, ry, rz);
        headPiv.add(m);
        return m;
      };
      const addBaseCap = (scaleY = 0.92, backDepth = 1.0) => {
        const cap = new THREE.Mesh(SGeo.hairCap, matHair);
        // Keep hair cap radially clear of 0.156m headCyl and vertically clear of 0.3835m headTop (both with & without hats!)
        cap.position.set(0, hatCoversCrown ? 0.278 : 0.285, -0.004);
        cap.scale.set(
          hatCoversCrown ? 0.985 : 1.03,
          hatCoversCrown ? Math.max(0.70, scaleY * 0.76) : Math.max(0.88, scaleY * 0.94),
          hatCoversCrown ? 0.985 : 1.03
        );
        headPiv.add(cap);
        // Wide rounded back-of-head volume (half-width 0.172m > 0.156m skull -> zero rear/side skin poke-through!)
        addTuft(0, 0.215, -0.125, 1.72, 1.30 * backDepth, 0.90, 0, 0, 0, true);
        // Clean tapered sideburns outside 0.156m cylinder
        for (const s of [-1, 1]) {
          addTuft(s * 0.158, 0.23, -0.02, 0.36, 0.84, 0.66, 0, 0, s * 0.08, true);
        }
      };

      if (hairStyle === "spiky") {
        // Layered Swept Messy Hair (tucks crown spikes cleanly when wearing a hat!)
        addBaseCap(0.95, 1.0);
        // Layered side-swept bangs framing the forehead (clear of 0.156m forehead)
        addTuft(-0.075, 0.318, 0.144, 0.74, 0.40, 0.50, 0.22, -0.25, 0.42, false);
        addTuft( 0.015, 0.314, 0.154, 0.64, 0.44, 0.46, 0.28,  0.10, -0.22, false);
        addTuft( 0.095, 0.310, 0.136, 0.70, 0.40, 0.48, 0.20,  0.28, -0.45, true);
        if (!hatCoversCrown) {
          addTuft(-0.085, 0.392,  0.03, 0.85, 0.58, 1.10, -0.25, -0.30,  0.42, false);
          addTuft( 0.005, 0.406,  0.01, 0.82, 0.62, 1.22, -0.18,  0.05, -0.12, false);
          addTuft( 0.095, 0.388,  0.02, 0.85, 0.56, 1.08, -0.24,  0.32, -0.44, false);
          addTuft(-0.125, 0.340, -0.06, 0.74, 0.55, 0.95,  0.22, -0.45,  0.52, true);
          addTuft( 0.125, 0.340, -0.06, 0.74, 0.55, 0.95,  0.22,  0.45, -0.52, true);
          addTuft( 0.000, 0.350, -0.125, 0.98, 0.62, 0.92,  0.35,  0.00,  0.00, true);
        }
      } else if (hairStyle === "curtains") {
        // Fluffy Middle-Parted Curtain Hair!
        addBaseCap(1.02, 1.05);
        if (!hatCoversCrown) {
          addTuft(-0.085, 0.372, 0.03, 0.96, 0.68, 1.28,  0.08, -0.18,  0.32, false);
          addTuft( 0.085, 0.372, 0.03, 0.96, 0.68, 1.28,  0.08,  0.18, -0.32, false);
        }
        // Soft curved curtain bangs sweeping away from center part
        addTuft(-0.102, 0.298, 0.140, 0.70, 0.76, 0.58, 0.16, -0.22,  0.36, false);
        addTuft( 0.102, 0.298, 0.140, 0.70, 0.76, 0.58, 0.16,  0.22, -0.36, false);
        // Fluffy layered side waves
        for (const s of [-1, 1]) {
          addTuft(s * 0.168, 0.225,  0.02, 0.54, 1.05, 0.88, 0.05, 0, s * 0.14, false);
          addTuft(s * 0.156, 0.175, -0.06, 0.56, 0.85, 0.78, 0, 0, s * 0.12, true);
        }
      } else if (hairStyle === "ponytail") {
        // Sleek High Ponytail w/ Swept Side Bangs & Multi-Layered Flowing Tail!
        addBaseCap(0.94, 0.95);
        addTuft(-0.06, 0.320, 0.146, 0.92, 0.40, 0.48, 0.18, -0.18,  0.24, false);
        addTuft( 0.08, 0.318, 0.138, 0.74, 0.38, 0.46, 0.16,  0.22, -0.28, true);
        const tie = new THREE.Mesh(SGeo.tieTorus, matAccent);
        tie.position.set(0, hatCoversCrown ? 0.26 : 0.30, -0.185); headPiv.add(tie);
        const pOff = hatCoversCrown ? -0.04 : 0;
        addTuft(0, 0.275 + pOff, -0.242, 0.80, 0.95, 0.85,  0.42, 0, 0, false);
        addTuft(0, 0.165 + pOff, -0.272, 0.72, 1.15, 0.72,  0.14, 0, 0, false);
        addTuft(0, 0.045 + pOff, -0.262, 0.48, 0.95, 0.52, -0.12, 0, 0, true);
      } else if (hairStyle === "pigtails") {
        // Cute Twin Tails w/ Soft Fringe & Sculpted Flowing Twin Puffs!
        addBaseCap(0.94, 0.92);
        addTuft(-0.07, 0.318, 0.146, 0.78, 0.42, 0.46, 0.18, -0.15,  0.22, false);
        addTuft( 0.07, 0.318, 0.146, 0.78, 0.42, 0.46, 0.18,  0.15, -0.22, false);
        const pOff = hatCoversCrown ? -0.04 : 0;
        for (const s of [-1, 1]) {
          const tie = new THREE.Mesh(SGeo.pigTieTorus, matAccent);
          tie.position.set(s * 0.182, 0.295 + pOff, -0.04); tie.rotation.y = Math.PI * 0.5; headPiv.add(tie);
          addTuft(s * 0.232, 0.255 + pOff, -0.05, 0.65, 0.88, 0.65, 0, 0,  s * 0.32, false);
          addTuft(s * 0.256, 0.145 + pOff, -0.06, 0.58, 1.05, 0.58, 0, 0,  s * 0.10, false);
          addTuft(s * 0.246, 0.040 + pOff, -0.05, 0.40, 0.82, 0.42, 0, 0, -s * 0.10, true);
        }
      } else if (hairStyle === "bob") {
        // Stylish Rounded Chin-Length Bob w/ Soft Curved Fringe!
        addBaseCap(0.98, 1.15);
        addTuft(0, 0.320, 0.148, 1.36, 0.40, 0.48, 0.16, 0, 0, false);
        for (const s of [-1, 1]) {
          addTuft(s * 0.172, 0.205,  0.01, 0.60, 1.32, 1.18, 0, 0, -s * 0.10, false);
          addTuft(s * 0.154, 0.105, -0.02, 0.58, 0.78, 1.08, 0, 0, -s * 0.20, true);
        }
        addTuft(0, 0.125, -0.142, 1.62, 0.94, 0.82, 0.12, 0, 0, true);
      } else if (hairStyle === "long_wavy") {
        // Cascading Multi-Tier Flowing Long Waves!
        addBaseCap(1.0, 1.10);
        addTuft(-0.07, 0.320, 0.148, 0.90, 0.42, 0.48, 0.18, -0.22,  0.28, false);
        addTuft( 0.08, 0.318, 0.144, 0.80, 0.42, 0.48, 0.18,  0.22, -0.28, false);
        for (const s of [-1, 1]) {
          addTuft(s * 0.172, 0.19,  0.03, 0.56, 1.25, 0.78, 0, 0, s * 0.08, false);
          addTuft(s * 0.175, 0.03,  0.04, 0.50, 1.18, 0.66, 0.12, 0, -s * 0.08, true);
        }
        for (const bx of [-0.105, 0, 0.105]) {
          const isMid = (bx === 0);
          addTuft(bx,  0.14, -0.154, isMid ? 0.94 : 0.78, 1.20, 0.74, 0.06, 0, 0, !isMid);
          addTuft(bx, -0.02, -0.168, isMid ? 0.88 : 0.74, 1.25, 0.68, 0.08, 0, 0, false);
          addTuft(bx, -0.16, -0.160, isMid ? 0.70 : 0.58, 0.95, 0.54, -0.05, 0, 0, true);
        }
      } else if (hairStyle === "mohawk") {
        // Sculpted Swept-Back Punk Rocker Crest (tucks top spikes under hats, keeps nape crest!)
        const mohawkPts = [
          [0, 0.382,  0.10, 0.42, 0.78, 0.68, -0.32],
          [0, 0.415,  0.03, 0.46, 0.92, 0.78, -0.28],
          [0, 0.410, -0.04, 0.46, 0.90, 0.78, -0.22],
          [0, 0.370, -0.115, 0.44, 0.80, 0.74, -0.10],
          [0, 0.285, -0.160, 0.40, 0.76, 0.62,  0.20],
          [0, 0.195, -0.168, 0.34, 0.68, 0.54,  0.28]
        ];
        const startIdx = hatCoversCrown ? 4 : 0;
        for (let mi = startIdx; mi < mohawkPts.length; mi++) {
          const [mx, my, mz, sx, sy, sz, rx] = mohawkPts[mi];
          addTuft(mx, my, mz, sx, sy, sz, rx, 0, 0, mi % 2 === 1);
        }
      } else if (hairStyle === "afro") {
        // Textured Fluffy Cloud Afro (tucks top puffs cleanly under hats while keeping lower cloud volume!)
        if (hatCoversCrown) {
          addBaseCap(0.86, 1.05);
          const lowPuffs = [
            [-0.175, 0.24, -0.02], [0.175, 0.24, -0.02],
            [-0.135, 0.22, -0.135], [0.135, 0.22, -0.135], [0.0, 0.20, -0.168]
          ];
          for (let pi = 0; pi < lowPuffs.length; pi++) {
            const [px, py, pz] = lowPuffs[pi];
            addTuft(px, py, pz, 0.95, 0.85, 0.95, 0, 0, 0, pi % 2 === 0);
          }
        } else {
          addTuft(0, 0.305, -0.025, 2.08, 1.98, 2.04, 0, 0, 0, true);
          const puffs = [
            [-0.12, 0.385,  0.06], [0.12, 0.385,  0.06], [0.0, 0.435,  0.00],
            [-0.175, 0.28, -0.02], [0.175, 0.28, -0.02], [-0.11, 0.36, -0.135],
            [ 0.11, 0.36, -0.135], [0.0,  0.24, -0.168]
          ];
          for (let pi = 0; pi < puffs.length; pi++) {
            const [px, py, pz] = puffs[pi];
            addTuft(px, py, pz, 1.12, 1.05, 1.12, 0, 0, 0, pi % 3 === 0);
          }
        }
      } else {
        // Classic Clean Taper Cut (Smooth Rounded Dome + Soft Swept Quiff!)
        addBaseCap(0.92, 0.95);
        if (!hatCoversCrown) {
          addTuft(-0.03, 0.344, 0.112, 1.15, 0.48, 0.68, -0.15, -0.12, 0.16, false);
          addTuft( 0.06, 0.336, 0.102, 0.85, 0.42, 0.60, -0.10,  0.15, -0.18, true);
        }
        if (isFem) {
          for (const s of [-1, 1]) {
            addTuft(s * 0.166, 0.18, 0.01, 0.50, 1.15, 0.76, 0, 0, s * 0.08, false);
          }
          addTuft(0, 0.10, -0.146, 1.56, 1.15, 0.76, 0, 0, 0, true);
        }
      }
    }

    // ── 15 3D HATS & HEADWEAR (Shared Cached Geometries + Animated Halo & Dev Astral Crown!) ──
    let haloMesh = null, devCrownGrp = null, devCrownHalo = null, devCrownGem = null;
    if (prof.hatStyle && prof.hatStyle !== "none") {
      if (prof.hatStyle === "police_cap") {
        const matCrown = trackOwned(new THREE.MeshStandardMaterial({ color: prof.hatColor || "#0b1a2e", roughness: 0.55 }));
        const crown = new THREE.Mesh(SGeo.polCrown, matCrown);
        crown.position.set(0, 0.39, -0.005); crown.castShadow = true; headPiv.add(crown);
        const band = new THREE.Mesh(SGeo.polBand, SMat.polGold);
        band.position.set(0, 0.345, -0.005); headPiv.add(band);
        addPartBox(headPiv, 0.28, 0.022, 0.16, SMat.polVisor, 0, 0.325, 0.17, 0.12);
        addPartBox(headPiv, 0.055, 0.055, 0.02, SMat.polGold, 0, 0.395, 0.175);
        addThermalMat(matCrown);
      } else {
        const matHat = trackOwned(new THREE.MeshStandardMaterial({ color: prof.hatColor || "#ef4444", roughness: 0.72 }));
        addThermalMat(matHat);
        if (prof.hatStyle === "ushanka") {
          addPartBox(headPiv, 0.35, 0.17, 0.35, matHat, 0, 0.38, 0);
          for (const sx of [-0.18, 0.18]) addPartBox(headPiv, 0.05, 0.19, 0.14, matHat, sx, 0.24, -0.01);
        } else if (prof.hatStyle === "cap" || prof.hatStyle === "cap_back") {
          const dome = new THREE.Mesh(SGeo.hatCapDome, matHat);
          dome.position.set(0, 0.32, 0); headPiv.add(dome);
          const brimZ = (prof.hatStyle === "cap_back") ? -0.18 : 0.18;
          addPartBox(headPiv, 0.28, 0.026, 0.16, matHat, 0, 0.325, brimZ, prof.hatStyle === "cap_back" ? -0.08 : 0.08);
        } else if (prof.hatStyle === "beanie") {
          const knit = new THREE.Mesh(SGeo.hatBeanieDome, matHat);
          knit.position.set(0, 0.31, -0.01); headPiv.add(knit);
          const pom = new THREE.Mesh(SGeo.hatPom, matAccent);
          pom.position.set(0, 0.49, -0.02); headPiv.add(pom);
        } else if (prof.hatStyle === "bucket") {
          const top = new THREE.Mesh(SGeo.hatBucketTop, matHat);
          top.position.set(0, 0.38, 0); headPiv.add(top);
          const matHatDS = trackOwned(new THREE.MeshStandardMaterial({ color: prof.hatColor || "#ef4444", roughness: 0.72, side: THREE.DoubleSide }));
          const rim = new THREE.Mesh(SGeo.hatBucketRim, matHatDS);
          rim.position.set(0, 0.32, 0); headPiv.add(rim);
        } else if (prof.hatStyle === "crown") {
          const band = new THREE.Mesh(SGeo.hatCrownBand, SMat.polGold);
          band.position.set(0, 0.39, 0); headPiv.add(band);
          for (let ci = 0; ci < 5; ci++) {
            const ang = (ci / 5) * Math.PI * 2;
            const pt = new THREE.Mesh(SGeo.hatCrownPt, SMat.polGold);
            pt.position.set(Math.sin(ang) * 0.145, 0.47, Math.cos(ang) * 0.145);
            headPiv.add(pt);
          }
          addPartBox(headPiv, 0.045, 0.045, 0.025, matAccentGlow, 0, 0.39, 0.165);
        } else if (prof.hatStyle === "cowboy") {
          const brim = new THREE.Mesh(SGeo.hatCowboyBrim, matHat);
          brim.position.set(0, 0.34, 0); headPiv.add(brim);
          const cr = new THREE.Mesh(SGeo.hatCowboyCr, matHat);
          cr.position.set(0, 0.42, 0); headPiv.add(cr);
          const band = new THREE.Mesh(SGeo.hatCowboyBand, SMat.polGold);
          band.position.set(0, 0.36, 0); headPiv.add(band);
        } else if (prof.hatStyle === "headphones") {
          const arch = new THREE.Mesh(SGeo.hatHeadArch, matHat);
          arch.position.set(0, 0.24, 0); headPiv.add(arch);
          for (const s of [-1, 1]) {
            const cup = new THREE.Mesh(SGeo.hatHeadCup, matHat);
            cup.rotation.z = Math.PI * 0.5; cup.position.set(s * 0.18, 0.21, 0); headPiv.add(cup);
            const ring = new THREE.Mesh(SGeo.hatHeadRing, matAccentGlow);
            ring.rotation.z = Math.PI * 0.5; ring.position.set(s * 0.182, 0.21, 0); headPiv.add(ring);
          }
        } else if (prof.hatStyle === "cat_ears") {
          const band = new THREE.Mesh(SGeo.hatCatBand, matHat);
          band.position.set(0, 0.24, 0); headPiv.add(band);
          for (const s of [-1, 1]) {
            const ear = new THREE.Mesh(SGeo.hatCatEar, matHat);
            ear.position.set(s * 0.11, 0.42, 0.02); ear.rotation.z = -s * 0.25; headPiv.add(ear);
            const inn = new THREE.Mesh(SGeo.hatCatInn, matAccentGlow);
            inn.position.set(s * 0.11, 0.41, 0.045); inn.rotation.z = -s * 0.25; headPiv.add(inn);
          }
        } else if (prof.hatStyle === "halo") {
          haloMesh = new THREE.Mesh(SGeo.hatHalo, SMat.haloGold);
          haloMesh.rotation.x = Math.PI * 0.5;
          haloMesh.position.set(0, 0.52, 0);
          headPiv.add(haloMesh);
        } else if (prof.hatStyle === "straw_hat") {
          // Wide Lagoon Sun Hat w/ Accent Beach Ribbon!
          const brim = new THREE.Mesh(SGeo.strawBrim, SMat.straw);
          brim.position.set(0, 0.335, 0); brim.castShadow = true; headPiv.add(brim);
          const cr = new THREE.Mesh(SGeo.strawCrown, SMat.straw);
          cr.position.set(0, 0.405, 0); cr.castShadow = true; headPiv.add(cr);
          const rib = new THREE.Mesh(SGeo.strawRibbon, matAccent);
          rib.position.set(0, 0.362, 0); headPiv.add(rib);
          addPartBox(headPiv, 0.08, 0.032, 0.025, matAccent, 0, 0.36, -0.18);
        } else if (prof.hatStyle === "nvg_helmet") {
          // Matte Ballistic Combat Helmet w/ Flip-Down Dual Glowing Green NVG Optics!
          const dome = new THREE.Mesh(SGeo.nvgDome, SMat.nvgHelmet);
          dome.position.set(0, 0.305, -0.005); dome.castShadow = true; headPiv.add(dome);
          // Tactical side rails & front titanium NVG mount shroud
          for (const s of [-1, 1]) {
            addPartBox(headPiv, 0.024, 0.045, 0.16, SMat.polTrim, s * 0.175, 0.30, -0.01);
          }
          addPartBox(headPiv, 0.085, 0.068, 0.035, SMat.polTrim, 0, 0.345, 0.175);
          addPartBox(headPiv, 0.12, 0.022, 0.055, SMat.wrench, 0, 0.335, 0.205);
          // Dual glowing emerald night-vision binocular tubes!
          for (const s of [-1, 1]) {
            const tube = new THREE.Mesh(SGeo.nvgTube, SMat.polTrim);
            tube.rotation.x = Math.PI * 0.5;
            tube.position.set(s * 0.048, 0.315, 0.235); headPiv.add(tube);
            const lens = new THREE.Mesh(SGeo.nvgLens, SMat.nvgGlow);
            lens.position.set(s * 0.048, 0.315, 0.292); headPiv.add(lens);
          }
        } else if (prof.hatStyle === "aviator_goggles") {
          // Leather Forehead Strap + Twin Brass-Rimmed Sky-Tinted Aviator Goggles!
          const strap = new THREE.Mesh(SGeo.goggleStrap, SMat.leather);
          strap.position.set(0, 0.315, 0); headPiv.add(strap);
          for (const s of [-1, 1]) {
            const rim = new THREE.Mesh(SGeo.goggleRim, SMat.brass);
            rim.position.set(s * 0.062, 0.315, 0.165); headPiv.add(rim);
            const lens = new THREE.Mesh(SGeo.goggleLens, SMat.skyLens);
            lens.position.set(s * 0.062, 0.315, 0.166); headPiv.add(lens);
          }
          addPartBox(headPiv, 0.035, 0.018, 0.016, SMat.leather, 0, 0.315, 0.166);
        } else if (prof.hatStyle === "dev_crown") {
          // 👑 DEV-EXCLUSIVE PRESENT #2A: "ASTRAL SOVEREIGN CROWN" — Floating Gilded Crown + Tilted Cyan Halo + Spinning Celestial Diamond!
          devCrownGrp = new THREE.Group();
          devCrownGrp.position.set(0, 0.45, 0);
          const band = new THREE.Mesh(SGeo.hatCrownBand, SMat.polGold);
          devCrownGrp.add(band);
          for (let ci = 0; ci < 5; ci++) {
            const ang = (ci / 5) * Math.PI * 2;
            const pt = new THREE.Mesh(SGeo.hatCrownPt, ci % 2 === 0 ? SMat.polGold : SMat.haloGold);
            pt.scale.set(1.1, 1.35, 1.1);
            pt.position.set(Math.sin(ang) * 0.15, 0.095, Math.cos(ang) * 0.15);
            devCrownGrp.add(pt);
          }
          devCrownHalo = new THREE.Mesh(SGeo.devCrownHalo, SMat.devCyan);
          devCrownHalo.rotation.x = Math.PI * 0.42;
          devCrownHalo.position.y = 0.06;
          devCrownGrp.add(devCrownHalo);
          devCrownGem = new THREE.Mesh(SGeo.devGem, SMat.devCyan);
          devCrownGem.scale.set(0.75, 1.45, 0.75);
          devCrownGem.position.set(0, 0.18, 0);
          devCrownGrp.add(devCrownGem);
          headPiv.add(devCrownGrp);
        }
      }
    }

    // ── 6 3D EYEWEAR & FACE GEAR (With Temple Arms + Glossy Tinted Lenses!) ──
    if (prof.eyewear && prof.eyewear !== "none") {
      const addTempleArms = (mat, y = 0.228) => {
        for (const s of [-1, 1]) {
          addPartBox(headPiv, 0.010, 0.010, 0.165, mat, s * 0.158, y, 0.088);
          addPartBox(headPiv, 0.010, 0.028, 0.012, mat, s * 0.158, y - 0.014, 0.008, 0.35);
          // Front hinge connecting frame corner to temple arm
          addPartBox(headPiv, 0.056, 0.010, 0.012, mat, s * 0.132, y, 0.168);
        }
      };
      if (prof.eyewear === "aviators") {
        for (const s of [-1, 1]) {
          addPartBox(headPiv, 0.088, 0.056, 0.014, SMat.polVisor, s * 0.058, 0.214, 0.168);
          addPartBox(headPiv, 0.094, 0.008, 0.018, SMat.polGold, s * 0.058, 0.244, 0.169);
          addPartBox(headPiv, 0.092, 0.006, 0.016, SMat.polGold, s * 0.058, 0.186, 0.169);
        }
        addPartBox(headPiv, 0.044, 0.008, 0.018, SMat.polGold, 0, 0.236, 0.169);
        addPartBox(headPiv, 0.032, 0.006, 0.016, SMat.polGold, 0, 0.220, 0.169);
        addTempleArms(SMat.polGold, 0.232);
      } else if (prof.eyewear === "pixel") {
        addPartBox(headPiv, 0.26, 0.018, 0.020, SMat.polTrim, 0, 0.235, 0.170);
        for (const s of [-1, 1]) {
          addPartBox(headPiv, 0.095, 0.046, 0.020, SMat.polTrim, s * 0.062, 0.212, 0.170);
          addPartBox(headPiv, 0.022, 0.016, 0.024, SMat.whiteSole, s * 0.078, 0.220, 0.172);
        }
        addTempleArms(SMat.polTrim, 0.235);
      } else if (prof.eyewear === "cyber_visor") {
        const matVis = trackOwned(new THREE.MeshBasicMaterial({ color: prof.accentColor || "#38bdf8", side: THREE.DoubleSide }));
        const visor = new THREE.Mesh(SGeo.eyeVisor, matVis);
        visor.position.set(0, 0.218, 0); headPiv.add(visor);
      } else if (prof.eyewear === "round") {
        for (const s of [-1, 1]) {
          const rim = new THREE.Mesh(SGeo.eyeRoundRim, SMat.polGold);
          rim.position.set(s * 0.058, 0.215, 0.168); headPiv.add(rim);
          const lens = new THREE.Mesh(SGeo.eyeRoundLens, SMat.lensTint);
          lens.position.set(s * 0.058, 0.215, 0.167); headPiv.add(lens);
        }
        addPartBox(headPiv, 0.032, 0.008, 0.012, SMat.polGold, 0, 0.218, 0.168);
        addTempleArms(SMat.polGold, 0.218);
      } else if (prof.eyewear === "mask") {
        const maskMat = trackOwned(new THREE.MeshStandardMaterial({ color: prof.outerwearColor || "#111827", roughness: 0.85, side: THREE.DoubleSide }));
        const mask = new THREE.Mesh(SGeo.eyeMask, maskMat);
        mask.position.set(0, 0.132, 0); headPiv.add(mask);
      }
    }

    // Dedicated Police Officer Uniform Details (gold shoulder epaulets, chest badge, tie, radio & holster!)
    if (prof.isPoliceUniform) {
      const matBadge = SMat.polBadge;
      const matTrim  = SMat.polTrim;
      const matEpaulet = (prof.policeRegion === "zolotoy") ? SMat.polEpZol : SMat.polEpDef;
      addThermalMat(matTrim);
      addThermalMat(matBadge);
      addThermalMat(matEpaulet);
      const chestZ = isFem ? 0.148 : 0.142;
      // Metallic Police Shield Badge on left chest
      const badge = new THREE.Mesh(SGeo.unitBox, matBadge);
      badge.scale.set(0.068, 0.082, 0.022);
      badge.position.set(0.095, 0.46, chestZ); torsoPiv.add(badge);
      // Nameplate on right chest
      const nameTag = new THREE.Mesh(SGeo.unitBox, matBadge);
      nameTag.scale.set(0.075, 0.024, 0.018);
      nameTag.position.set(-0.095, 0.46, chestZ); torsoPiv.add(nameTag);
      // Officer Necktie
      const tie = new THREE.Mesh(SGeo.unitBox, matTrim);
      tie.scale.set(0.045, 0.28, 0.02);
      tie.position.set(0, 0.46, chestZ - 0.002); torsoPiv.add(tie);
      // Shoulder Epaulets
      for (const sx of (isFem ? [-0.155, 0.155] : [-0.18, 0.18])) {
        const ep = new THREE.Mesh(SGeo.unitBox, matEpaulet);
        ep.scale.set(0.10, 0.026, 0.065);
        ep.position.set(sx, 0.642, 0); torsoPiv.add(ep);
      }
      // Shoulder Radio + Hip Holster
      const radio = new THREE.Mesh(SGeo.unitBox, matTrim);
      radio.scale.set(0.055, 0.11, 0.045);
      radio.position.set(isFem ? 0.145 : 0.16, 0.51, chestZ - 0.006); torsoPiv.add(radio);
      const holster = new THREE.Mesh(SGeo.unitBox, matTrim);
      holster.scale.set(0.075, 0.18, 0.11);
      holster.position.set(-0.22, -0.02, 0.02); torsoPiv.add(holster);
    }

    const shoulderX = isFem ? 0.245 : 0.33;
    // ── 6 ZERO-CLIP LAYERED 3D OUTERWEAR STYLES (Matching Sleeves, 3D Cuffs & Tapered Torsos!) ──
    const outerStyle = prof.outerwear || (isNpc ? "none" : "hoodie");
    const matOuter = trackOwned(new THREE.MeshStandardMaterial({ color: prof.outerwearColor || "#1e293b", roughness: 0.78 }));
    addThermalMat(matOuter);
    const hasOuterSleeves = (outerStyle === "hoodie" || outerStyle === "varsity" || outerStyle === "puffer" || outerStyle === "trench");
    const matSleeve = (outerStyle === "varsity") ? SMat.varsitySleeve : (hasOuterSleeves ? matOuter : matShirt);
    const matCuff   = (outerStyle === "varsity") ? matAccent : (outerStyle === "puffer" ? SMat.polTrim : matOuter);

    // Rounded shoulder caps (matched to outerwear sleeves!), jacket collar & tactical belt with buckle
    const shGeo = isFem ? SGeo.shCapF : SGeo.shCapM;
    for (const sx of [-shoulderX + 0.01, shoulderX - 0.01]) {
      const shCap = new THREE.Mesh(shGeo, matSleeve);
      shCap.position.set(sx, 0.56, 0); shCap.castShadow = true; shCap.receiveShadow = true;
      torsoPiv.add(shCap);
    }
    const collar = new THREE.Mesh(SGeo.collar, (outerStyle === "hoodie" || outerStyle === "puffer") ? matOuter : matShirt);
    collar.position.set(0, 0.64, 0); collar.castShadow = true; torsoPiv.add(collar);
    const belt = new THREE.Mesh(isFem ? SGeo.beltF : SGeo.beltM, SMat.belt);
    if (isFem) {
      belt.scale.set(1.13, 1, 0.80);
      belt.position.set(0, 0.06, 0);
    } else {
      belt.position.set(0, 0.03, 0);
    }
    belt.castShadow = true; torsoPiv.add(belt);
    const buckle = new THREE.Mesh(SGeo.buckle, SMat.buckle);
    buckle.position.set(0, isFem ? 0.06 : 0.03, (isFem ? 0.142 : 0.14)); torsoPiv.add(buckle);

    // Exact outer clearance envelopes beyond torsoM (0.615w x 0.394d) & chestF (0.437w x 0.312d) — ZERO poke-through!
    const oW = isFem ? 0.48 : 0.62;
    const oD = isFem ? 0.33 : 0.40;
    const frontZ = oD * 0.50 + 0.015;
    if (outerStyle === "hoodie") {
      // Tapered 3D Hoodie shell hugging torso silhouette with +0.025m clean clearance!
      const hShell = new THREE.Mesh(
        trackOwned(new THREE.CylinderGeometry(isFem ? 0.218 : 0.312, isFem ? 0.205 : 0.236, 0.60, 12)),
        matOuter
      );
      hShell.scale.set(isFem ? 1.14 : 1.08, 1, isFem ? 0.84 : 0.72);
      hShell.position.set(0, 0.35, 0); hShell.castShadow = true; torsoPiv.add(hShell);
      const hemRib = new THREE.Mesh(trackOwned(new THREE.CylinderGeometry(isFem ? 0.212 : 0.242, isFem ? 0.216 : 0.242, 0.065, 12)), matOuter);
      hemRib.scale.set(isFem ? 1.14 : 1.08, 1, isFem ? 0.84 : 0.72);
      hemRib.position.set(0, 0.065, 0); torsoPiv.add(hemRib);
      addPartBox(torsoPiv, oW * 0.56, 0.17, 0.045, matOuter, 0, 0.19, frontZ - 0.006);
      addPartBox(torsoPiv, 0.30, 0.16, 0.17, matOuter, 0, 0.62, -oD * 0.42 - 0.04, -0.22); // folded hood behind neck
      addPartBox(torsoPiv, 0.018, 0.18, 0.018, SMat.whiteSole, -0.055, 0.49, frontZ + 0.01);
      addPartBox(torsoPiv, 0.018, 0.18, 0.018, SMat.whiteSole,  0.055, 0.49, frontZ + 0.01);
    } else if (outerStyle === "varsity") {
      // Open Varsity / Bomber Jacket cleanly wrapping torso sides & back while showing shirt in front center!
      for (const s of [-1, 1]) {
        addPartBox(torsoPiv, oW * 0.34, 0.59, oD * 0.96, matOuter, s * (oW * 0.34), 0.35, 0);
        addPartBox(torsoPiv, 0.032, 0.57, 0.025, SMat.whiteSole, s * (oW * 0.17), 0.35, frontZ);
      }
      addPartBox(torsoPiv, oW * 0.96, 0.59, 0.07, matOuter, 0, 0.35, -oD * 0.48);
      addPartBox(torsoPiv, oW * 1.02, 0.065, oD * 1.00, matAccent, 0, 0.075, 0);
    } else if (outerStyle === "puffer") {
      // 4 Stacked Quilted Rounded Puffer Baffles hugging torso with zero poke-through!
      for (let b = 0; b < 4; b++) {
        const rB = (isFem ? 0.212 : 0.268) + b * 0.012;
        const baf = new THREE.Mesh(trackOwned(new THREE.CylinderGeometry(rB, rB * 0.97, 0.125, 12)), matOuter);
        baf.scale.set(isFem ? 1.15 : 1.08, 1, isFem ? 0.85 : 0.74);
        baf.position.set(0, 0.15 + b * 0.132, 0); baf.castShadow = true; torsoPiv.add(baf);
      }
      const pCol = new THREE.Mesh(trackOwned(new THREE.CylinderGeometry(0.155, 0.175, 0.09, 10)), matOuter);
      pCol.position.set(0, 0.66, -0.01); torsoPiv.add(pCol);
    } else if (outerStyle === "trench") {
      // Open Long Trench Coat panels cleanly outside torso + flared lower coat tails!
      for (const s of [-1, 1]) {
        addPartBox(torsoPiv, oW * 0.35, 0.90, oD * 0.96, matOuter, s * (oW * 0.35), 0.19, 0);
      }
      addPartBox(torsoPiv, oW * 0.98, 0.90, 0.07, matOuter, 0, 0.19, -oD * 0.48);
      addPartBox(torsoPiv, 0.34, 0.10, 0.25, matOuter, 0, 0.65, -0.02);
    } else if (outerStyle === "swim") {
      const band = new THREE.Mesh(trackOwned(new THREE.CylinderGeometry(isFem ? 0.205 : 0.275, isFem ? 0.195 : 0.26, 0.09, 12)), matAccent);
      band.scale.set(isFem ? 1.14 : 1.08, 1, isFem ? 0.83 : 0.72);
      band.position.set(0, 0.44, 0); torsoPiv.add(band);
    }

    // ── 9 3D BACK ACCESSORIES (Detailed Angel Wings, Holographic Cyber Wings, Dev Sovereign Aura, Strapped Backpack & Guitar, Animated Jetpack!) ──
    let wingL = null, wingR = null;
    let devRingOuter = null, devRingInner = null, devOrbitGrp = null;
    const jetFlames = [];
    const backItem = prof.backItem || "none";
    const backZ = -(isFem ? 0.205 : 0.238);
    if (backItem === "backpack") {
      // Main pack + contoured top flap + accent front pocket + zipper + side water bottle + dual front shoulder straps!
      addPartBox(torsoPiv, 0.36, 0.43, 0.17, matOuter, 0, 0.35, backZ - 0.07);
      addPartBox(torsoPiv, 0.34, 0.06, 0.18, matOuter, 0, 0.56, backZ - 0.07);
      addPartBox(torsoPiv, 0.28, 0.19, 0.075, matAccent, 0, 0.24, backZ - 0.17);
      addPartBox(torsoPiv, 0.26, 0.016, 0.018, SMat.polGold, 0, 0.31, backZ - 0.21); // zipper line
      addPartBox(torsoPiv, 0.12, 0.032, 0.04, SMat.polTrim, 0, 0.60, backZ - 0.07); // top grab loop
      // Side mesh pocket + water bottle
      const bottle = new THREE.Mesh(SGeo.bottleCyl, matAccent);
      bottle.position.set(0.21, 0.25, backZ - 0.08); torsoPiv.add(bottle);
      addPartBox(torsoPiv, 0.03, 0.025, 0.03, SMat.whiteSole, 0.21, 0.33, backZ - 0.08);
      // Dual physical shoulder straps wrapping over collarbones & down front chest!
      for (const s of [-1, 1]) {
        const sx = s * (isFem ? 0.145 : 0.175);
        addPartBox(torsoPiv, 0.052, 0.036, oD + 0.04, SMat.polTrim, sx, 0.625, 0.00);
        addPartBox(torsoPiv, 0.052, 0.44,  0.028,     SMat.polTrim, sx, 0.415, frontZ + 0.005);
        addPartBox(torsoPiv, 0.056, 0.030, 0.034,     SMat.polGold, sx, 0.34,  frontZ + 0.008); // strap buckle
      }
    } else if (backItem === "katana") {
      for (const s of [-1, 1]) {
        addPartBox(torsoPiv, 0.040, 0.94, 0.040, SMat.polTrim, s * 0.04, 0.38, backZ - 0.04, 0, 0, s * 0.48);
        addPartBox(torsoPiv, 0.046, 0.22, 0.046, matAccent, s * 0.26, 0.79, backZ - 0.04, 0, 0, s * 0.48);
        addPartBox(torsoPiv, 0.105, 0.024, 0.105, SMat.polGold, s * 0.18, 0.66, backZ - 0.04, 0, 0, s * 0.48);
      }
    } else if (backItem === "guitar") {
      // Sculpted Double-Cutaway Electric Guitar + White Pickguard + Pickups + Fretboard + Diagonal Crossbody Strap!
      const gGrp = new THREE.Group();
      gGrp.position.set(0, 0.36, backZ - 0.075);
      gGrp.rotation.z = 0.52;
      // Rounded lower & upper guitar bouts
      const lowBout = new THREE.Mesh(SGeo.guitarBoutL, matAccent);
      lowBout.rotation.x = Math.PI * 0.5; lowBout.position.set(0, -0.22, 0); lowBout.castShadow = true; gGrp.add(lowBout);
      const upBout = new THREE.Mesh(SGeo.guitarBoutU, matAccent);
      upBout.rotation.x = Math.PI * 0.5; upBout.position.set(0, -0.02, 0); upBout.castShadow = true; gGrp.add(upBout);
      // Cutaway horns + sleek white pickguard + 3 chrome pickups + bridge
      addPartBox(gGrp, 0.06, 0.12, 0.052, matAccent, -0.105, 0.04, 0, 0, 0,  0.22);
      addPartBox(gGrp, 0.05, 0.09, 0.052, matAccent,  0.105, 0.02, 0, 0, 0, -0.25);
      addPartBox(gGrp, 0.16, 0.24, 0.012, SMat.whiteSole, -0.02, -0.14, -0.032);
      for (let pk = 0; pk < 3; pk++) {
        addPartBox(gGrp, 0.09, 0.022, 0.018, SMat.polTrim, 0, -0.08 - pk * 0.065, -0.038);
      }
      addPartBox(gGrp, 0.11, 0.032, 0.022, SMat.wrench, 0, -0.27, -0.038); // chrome bridge
      // Maple neck + dark fretboard + angled headstock with tuning pegs!
      addPartBox(gGrp, 0.062, 0.54, 0.036, SMat.crate, 0, 0.30, 0.004);
      addPartBox(gGrp, 0.054, 0.52, 0.014, SMat.polTrim, 0, 0.30, -0.018);
      addPartBox(gGrp, 0.095, 0.13, 0.036, matAccent, 0.015, 0.61, 0.004, 0, 0, -0.14);
      for (let tp = 0; tp < 3; tp++) {
        addPartBox(gGrp, 0.028, 0.014, 0.014, SMat.wrench, -0.042, 0.57 + tp * 0.034, 0.004);
      }
      torsoPiv.add(gGrp);
      // Diagonal crossbody guitar strap across front chest!
      addPartBox(torsoPiv, 0.056, 0.68, 0.024, SMat.polTrim, 0, 0.36, frontZ + 0.006, 0, 0, 0.56);
      addPartBox(torsoPiv, 0.060, 0.036, oD + 0.03, SMat.polTrim, -0.16, 0.625, 0);
    } else if (backItem === "angel_wings") {
      // SCULPTED MULTI-FEATHERED ANGEL WINGS (7 Primary Flight Feathers + 5 Ivory-Gold Inner Coverts per Wing!)
      const matFeather = trackOwned(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x222630, roughness: 0.42 }));
      const matCovert  = trackOwned(new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0x241d0a, roughness: 0.48 }));
      const makeAngelWing = (s) => {
        const wPiv = new THREE.Group();
        wPiv.position.set(s * 0.09, 0.50, backZ - 0.02);
        addPartBox(wPiv, 0.08, 0.08, 0.06, SMat.polGold, s * 0.04, 0.02, 0);
        addPartBox(wPiv, 0.36, 0.075, 0.042, matFeather, s * 0.20, 0.15, -0.04, 0, -s * 0.28, s * 0.42);
        addPartBox(wPiv, 0.34, 0.065, 0.036, matFeather, s * 0.44, 0.22, -0.11, 0, -s * 0.38, s * 0.06);
        for (let f = 0; f < 7; f++) {
          const u = f / 6;
          const fLen = 0.54 - u * 0.22;
          const fx = s * (0.56 - u * 0.32);
          const fy = 0.16 - u * 0.44;
          const fz = -0.13 + u * 0.07;
          const rz = s * (0.28 - u * 0.92);
          const feather = new THREE.Mesh(SGeo.hairTuft, matFeather);
          feather.scale.set(fLen * 3.2, 0.48, 0.22);
          feather.position.set(fx, fy, fz);
          feather.rotation.set(0, -s * (0.34 - u * 0.14), rz);
          feather.castShadow = true;
          wPiv.add(feather);
        }
        for (let c = 0; c < 5; c++) {
          const u = c / 4;
          const cov = new THREE.Mesh(SGeo.hairTuft, matCovert);
          cov.scale.set((0.32 - u * 0.10) * 3.0, 0.42, 0.24);
          cov.position.set(s * (0.36 - u * 0.22), 0.10 - u * 0.28, -0.07 + u * 0.04);
          cov.rotation.set(0, -s * 0.26, s * (0.22 - u * 0.72));
          wPiv.add(cov);
        }
        torsoPiv.add(wPiv);
        return wPiv;
      };
      wingL = makeAngelWing(1);
      wingR = makeAngelWing(-1);
    } else if (backItem === "cyber_wings") {
      // UPGRADED HOLOGRAPHIC CYBER-MECHA WINGS (Titanium Articulated Spine + Thruster Nodes + 5 Translucent Neon Energy Blades!)
      const matHolo = trackOwned(new THREE.MeshBasicMaterial({
        color: prof.accentColor || "#38bdf8", transparent: true, opacity: 0.72, side: THREE.DoubleSide
      }));
      const makeCyberWing = (s) => {
        const wPiv = new THREE.Group();
        wPiv.position.set(s * 0.09, 0.50, backZ - 0.02);
        addPartBox(wPiv, 0.10, 0.14, 0.07, SMat.polTrim, s * 0.05, 0.02, 0);
        addPartBox(wPiv, 0.05, 0.05, 0.08, matAccentGlow, s * 0.05, 0.02, -0.01);
        addPartBox(wPiv, 0.42, 0.048, 0.042, SMat.polTrim, s * 0.24, 0.16, -0.05, 0, -s * 0.30, s * 0.44);
        addPartBox(wPiv, 0.36, 0.038, 0.036, SMat.wrench,  s * 0.50, 0.24, -0.13, 0, -s * 0.42, s * 0.04);
        for (let b = 0; b < 5; b++) {
          const u = b / 4;
          const bLen = 0.58 - u * 0.20;
          const bx = s * (0.56 - u * 0.28);
          const by = 0.18 - u * 0.42;
          const bz = -0.14 + u * 0.07;
          const rz = s * (0.26 - u * 0.78);
          addPartBox(wPiv, bLen, 0.085, 0.014, matHolo, bx, by, bz, 0, -s * (0.36 - u * 0.12), rz);
          addPartBox(wPiv, bLen * 0.92, 0.018, 0.022, matAccentGlow, bx, by + 0.036, bz, 0, -s * (0.36 - u * 0.12), rz);
        }
        torsoPiv.add(wPiv);
        return wPiv;
      };
      wingL = makeCyberWing(1);
      wingR = makeCyberWing(-1);
    } else if (backItem === "dev_seraph") {
      // 👑 DEV-EXCLUSIVE: "SILVER SOVEREIGN AURA" — Counter-Rotating Celestial Gold/Cyan Rings + 6 Radiant Blades + 3 Orbiting Crystals!
      const matDevGold = trackOwned(new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      const matDevCyan = trackOwned(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
      const auraAnchor = new THREE.Group();
      auraAnchor.position.set(0, 0.46, backZ - 0.10);
      torsoPiv.add(auraAnchor);

      devRingOuter = new THREE.Mesh(trackOwned(new THREE.TorusGeometry(0.56, 0.022, 8, 28)), matDevGold);
      devRingInner = new THREE.Mesh(trackOwned(new THREE.TorusGeometry(0.42, 0.018, 8, 24)), matDevCyan);
      for (let d = 0; d < 4; d++) {
        const a = (d / 4) * Math.PI * 2;
        const pip = new THREE.Mesh(trackOwned(new THREE.OctahedronGeometry(0.055, 0)), matDevCyan);
        pip.position.set(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0);
        devRingOuter.add(pip);
      }
      auraAnchor.add(devRingOuter, devRingInner);

      const makeDevWing = (s) => {
        const wPiv = new THREE.Group();
        wPiv.position.set(s * 0.12, 0.04, 0.02);
        for (let b = 0; b < 3; b++) {
          const blade = new THREE.Mesh(SGeo.hairTuft, b % 2 === 0 ? matDevGold : matDevCyan);
          blade.scale.set((0.52 - b * 0.08) * 3.0, 0.36, 0.18);
          blade.position.set(s * (0.34 - b * 0.05), 0.14 - b * 0.18, -0.04);
          blade.rotation.set(0, -s * 0.25, s * (0.36 - b * 0.34));
          wPiv.add(blade);
        }
        auraAnchor.add(wPiv);
        return wPiv;
      };
      wingL = makeDevWing(1);
      wingR = makeDevWing(-1);

      devOrbitGrp = new THREE.Group();
      devOrbitGrp.position.set(0, 0.52, 0);
      for (let oi = 0; oi < 3; oi++) {
        const a = (oi / 3) * Math.PI * 2;
        const crys = new THREE.Mesh(trackOwned(new THREE.OctahedronGeometry(0.058, 0)), oi === 0 ? matDevGold : matDevCyan);
        crys.scale.set(0.7, 1.45, 0.7);
        crys.position.set(Math.cos(a) * 0.56, 0.12 * Math.sin(a * 2), Math.sin(a) * 0.56);
        devOrbitGrp.add(crys);
      }
      torsoPiv.add(devOrbitGrp);
    } else if (backItem === "jetpack") {
      // Twin-Tank Jetpack + Harness Straps + Animated Dual Thruster Flames!
      addPartBox(torsoPiv, 0.32, 0.34, 0.13, SMat.polTrim, 0, 0.38, backZ - 0.05);
      addPartBox(torsoPiv, 0.14, 0.08, 0.04, matAccentGlow, 0, 0.44, backZ - 0.12);
      for (const s of [-1, 1]) {
        const tank = new THREE.Mesh(SGeo.jetTank, SMat.wrench);
        tank.position.set(s * 0.12, 0.38, backZ - 0.12); torsoPiv.add(tank);
        const noz = new THREE.Mesh(SGeo.jetNoz, SMat.polTrim);
        noz.position.set(s * 0.12, 0.12, backZ - 0.12); torsoPiv.add(noz);
        // Animated thruster flame group (pulses at idle, flares brightly on sprint/jump!)
        const fGrp = new THREE.Group();
        fGrp.position.set(s * 0.12, 0.06, backZ - 0.12);
        const fOut = new THREE.Mesh(SGeo.jetFlameOut, SMat.flameOut);
        fOut.rotation.x = Math.PI; fOut.position.y = -0.11;
        const fIn = new THREE.Mesh(SGeo.jetFlameIn, SMat.flameIn);
        fIn.rotation.x = Math.PI; fIn.position.y = -0.075;
        fGrp.add(fOut, fIn);
        torsoPiv.add(fGrp);
        jetFlames.push(fGrp);
      }
    } else if (backItem === "shark_fin") {
      // Sculpted Curved Dorsal Shark Fin (sweeps UP and BACK naturally!)
      const finMat = trackOwned(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45 }));
      const finGrp = new THREE.Group();
      finGrp.position.set(0, 0.34, backZ - 0.04);
      const baseFin = new THREE.Mesh(SGeo.finBase, finMat);
      baseFin.scale.set(0.28, 1.0, 1.35);
      baseFin.position.set(0, 0.12, -0.06);
      baseFin.rotation.x = -0.35;
      const tipFin = new THREE.Mesh(SGeo.finTip, finMat);
      tipFin.scale.set(0.24, 1.0, 1.20);
      tipFin.position.set(0, 0.28, -0.17);
      tipFin.rotation.x = -0.82;
      finGrp.add(baseFin, tipFin);
      torsoPiv.add(finGrp);
    } else if (backItem === "dragon_wings") {
      // SCULPTED DRAGON / DEMON WINGS (Obsidian Articulated Wing-Arms + Horned Wingtips + Translucent Bat-Membranes!)
      const matMembrane = trackOwned(new THREE.MeshStandardMaterial({
        color: prof.accentColor || "#ef4444", emissive: prof.accentColor || "#ef4444", emissiveIntensity: 0.25,
        roughness: 0.55, transparent: true, opacity: 0.86, side: THREE.DoubleSide
      }));
      const makeDragonWing = (s) => {
        const wPiv = new THREE.Group();
        wPiv.position.set(s * 0.09, 0.49, backZ - 0.02);
        // Sculpted obsidian upper wing arm + horned elbow spur + forearm ridge
        addPartBox(wPiv, 0.08, 0.09, 0.07, SMat.dragonBone, s * 0.04, 0.02, 0);
        addPartBox(wPiv, 0.42, 0.045, 0.045, SMat.dragonBone, s * 0.22, 0.18, -0.06, 0, -s * 0.32, s * 0.55);
        addPartBox(wPiv, 0.46, 0.036, 0.036, SMat.dragonBone, s * 0.54, 0.28, -0.16, 0, -s * 0.44, -s * 0.12);
        // Sharp wing-crest claw horn at apex!
        const claw = new THREE.Mesh(SGeo.hatCrownPt, SMat.dragonBone);
        claw.position.set(s * 0.38, 0.36, -0.11); claw.rotation.z = -s * 0.32; wPiv.add(claw);
        // 4 radiating skeletal wing ribs + scalloped translucent membranes between them!
        const ribs = [
          { x: 0.64, y: 0.10, z: -0.19, len: 0.54, rz: -0.35 },
          { x: 0.52, y: -0.02, z: -0.15, len: 0.50, rz: -0.72 },
          { x: 0.36, y: -0.12, z: -0.11, len: 0.44, rz: -1.08 },
          { x: 0.20, y: -0.18, z: -0.07, len: 0.36, rz: -1.35 }
        ];
        for (let r = 0; r < ribs.length; r++) {
          const rb = ribs[r];
          addPartBox(wPiv, rb.len, 0.024, 0.024, SMat.dragonBone, s * rb.x, rb.y, rb.z, 0, -s * 0.36, s * rb.rz);
          addPartBox(wPiv, rb.len * 0.92, 0.22, 0.010, matMembrane, s * (rb.x - 0.05), rb.y - 0.08, rb.z + 0.01, 0, -s * 0.36, s * (rb.rz - 0.10));
        }
        torsoPiv.add(wPiv);
        return wPiv;
      };
      wingL = makeDragonWing(1);
      wingR = makeDragonWing(-1);
    }

    // ── FLOWING 3-SEGMENT HERO CAPE (Billows Dynamically When Walking/Sprinting!) ──
    const capeSegs = [];
    if (backItem === "hero_cape") {
      const matCape = trackOwned(new THREE.MeshStandardMaterial({ color: prof.accentColor || "#ef4444", roughness: 0.65, side: THREE.DoubleSide }));
      addThermalMat(matCape);
      // Golden shoulder clasps + collar chain
      for (const s of [-1, 1]) {
        addPartBox(torsoPiv, 0.075, 0.055, 0.055, SMat.polGold, s * (shoulderX - 0.05), 0.62, 0.06);
      }
      addPartBox(torsoPiv, (shoulderX - 0.05) * 2, 0.020, 0.020, SMat.polGold, 0, 0.60, frontZ + 0.008);
      // 3 hierarchically parented articulated cape panels!
      const c1 = new THREE.Group();
      c1.position.set(0, 0.61, backZ - 0.02);
      addPartBox(c1, oW * 0.88, 0.36, 0.024, matCape, 0, -0.18, 0);
      addPartBox(c1, oW * 0.88, 0.025, 0.028, SMat.polGold, 0, -0.02, -0.004);
      torsoPiv.add(c1);

      const c2 = new THREE.Group();
      c2.position.set(0, -0.35, 0);
      addPartBox(c2, oW * 1.00, 0.36, 0.022, matCape, 0, -0.18, 0);
      c1.add(c2);

      const c3 = new THREE.Group();
      c3.position.set(0, -0.35, 0);
      addPartBox(c3, oW * 1.12, 0.34, 0.020, matCape, 0, -0.17, 0);
      addPartBox(c3, oW * 1.13, 0.032, 0.024, SMat.polGold, 0, -0.32, 0); // gilded hem trim
      c2.add(c3);
      capeSegs.push(c1, c2, c3);
    }

    // ── 8 NECK & SHOULDER BUDDY FLAIR (Cleanly Seated Outside Outerwear!) ──
    let shibaTail = null, shibaHead = null;
    let droneGrp = null, parrotHead = null, ghostGrp = null;
    const droneRotors = [];
    const neckItem = prof.neckItem || "none";
    if (neckItem === "chain") {
      // Properly draped Gold Chain: wraps UP behind collar & hangs DOWN across the front chest!
      const ch = new THREE.Mesh(SGeo.chainTorus, SMat.polGold);
      ch.rotation.x = Math.PI * 0.68;
      ch.position.set(0, 0.56, 0.035);
      torsoPiv.add(ch);
      addPartBox(torsoPiv, 0.072, 0.072, 0.024, SMat.polGold, 0, 0.44, frontZ + 0.02, 0, 0, Math.PI * 0.25);
    } else if (neckItem === "scarf") {
      const sc = new THREE.Mesh(SGeo.scarfTorus, matAccent);
      sc.rotation.x = Math.PI * 0.5; sc.position.set(0, 0.66, 0); torsoPiv.add(sc);
      addPartBox(torsoPiv, 0.095, 0.28, 0.036, matAccent, 0.08, 0.48, frontZ + 0.02, 0, 0, 0.08);
    } else if (neckItem === "bowtie") {
      // Sculpted Two-Wing Tailored Bowtie + Gleaming Gold Knot!
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(SGeo.bowtieWing, matAccent);
        wing.scale.set(1.0, 1.0, 0.45);
        wing.position.set(s * 0.048, 0.618, frontZ + 0.012);
        wing.rotation.z = s * Math.PI * 0.5;
        torsoPiv.add(wing);
      }
      addPartBox(torsoPiv, 0.036, 0.036, 0.034, SMat.polGold, 0, 0.618, frontZ + 0.022);
    } else if (neckItem === "shiba_buddy") {
      // Upgraded Shiba Shoulder Buddy w/ Glossy Eyes, Cute Brows, Red Collar + Gold Tag & Head-Bob!
      const sGrp = new THREE.Group();
      sGrp.position.set(shoulderX + 0.02, 0.67, 0.01);
      const sFur = trackOwned(new THREE.MeshStandardMaterial({ color: 0xd98a3c, roughness: 0.85 }));
      addPartBox(sGrp, 0.11, 0.10, 0.16, sFur, 0, 0.05, -0.02);
      addPartBox(sGrp, 0.118, 0.026, 0.04, SMat.redCollar, 0, 0.085, 0.04);
      addPartBox(sGrp, 0.022, 0.022, 0.02, SMat.polGold,   0, 0.070, 0.062);
      shibaHead = new THREE.Group();
      shibaHead.position.set(0, 0.14, 0.05);
      addPartBox(shibaHead, 0.11, 0.11, 0.11, sFur, 0, 0, 0);
      addPartBox(shibaHead, 0.072, 0.052, 0.06, SMat.whiteSole, 0, -0.02, 0.052);
      addPartBox(shibaHead, 0.024, 0.020, 0.02, SMat.polTrim, 0, -0.005, 0.082);
      for (const ex of [-0.032, 0.032]) {
        const ear = new THREE.Mesh(SGeo.shibaEar, sFur);
        ear.position.set(ex, 0.072, -0.008); shibaHead.add(ear);
        const eye = new THREE.Mesh(SGeo.shibaEye, SMat.polTrim);
        eye.position.set(ex, 0.014, 0.056); shibaHead.add(eye);
        addPartBox(shibaHead, 0.016, 0.010, 0.008, SMat.whiteSole, ex, 0.030, 0.055);
      }
      sGrp.add(shibaHead);
      shibaTail = addPartBox(sGrp, 0.028, 0.08, 0.028, sFur, 0, 0.10, -0.10, -0.45);
      torsoPiv.add(sGrp);
    } else if (neckItem === "mini_drone") {
      // HOVERING MINI TACTICAL DRONE (Spinning Twin Micro-Rotors + Glowing Scanner Eye!)
      droneGrp = new THREE.Group();
      droneGrp.position.set(shoulderX + 0.10, 0.88, -0.02);
      const hull = new THREE.Mesh(SGeo.droneBody, SMat.polTrim);
      hull.scale.set(1.25, 0.78, 1.15); droneGrp.add(hull);
      addPartBox(droneGrp, 0.052, 0.028, 0.026, matAccentGlow, 0, 0, 0.068); // cyan scanner visor
      for (const s of [-1, 1]) {
        addPartBox(droneGrp, 0.095, 0.016, 0.018, SMat.wrench, s * 0.095, 0.02, 0);
        const rot = addPartBox(droneGrp, 0.11, 0.006, 0.016, matAccentGlow, s * 0.135, 0.036, 0);
        droneRotors.push(rot);
      }
      torsoPiv.add(droneGrp);
    } else if (neckItem === "parrot") {
      // TROPICAL LAGOON PARROT (Scarlet Body, Cobalt-Blue & Gold Wings, Curved Beak & Tail!)
      const pGrp = new THREE.Group();
      pGrp.position.set(shoulderX + 0.02, 0.67, 0.01);
      const pBod = new THREE.Mesh(SGeo.parrotBody, SMat.parrotRed);
      pBod.scale.set(0.92, 1.35, 1.05); pBod.position.set(0, 0.08, 0); pGrp.add(pBod);
      // Colorful cobalt & gold folded wings + long tail
      for (const s of [-1, 1]) {
        addPartBox(pGrp, 0.026, 0.12, 0.085, SMat.parrotBlue, s * 0.054, 0.085, -0.01, 0.18);
        addPartBox(pGrp, 0.028, 0.042, 0.075, SMat.parrotGold, s * 0.056, 0.115, 0.00, 0.18);
      }
      addPartBox(pGrp, 0.042, 0.16, 0.024, SMat.parrotBlue, 0, -0.02, -0.075, 0.55);
      parrotHead = new THREE.Group();
      parrotHead.position.set(0, 0.175, 0.025);
      const pHd = new THREE.Mesh(SGeo.parrotHead, SMat.parrotRed);
      parrotHead.add(pHd);
      const beak = new THREE.Mesh(SGeo.parrotBeak, SMat.parrotGold);
      beak.rotation.x = Math.PI * 0.58; beak.position.set(0, -0.006, 0.055); parrotHead.add(beak);
      for (const s of [-1, 1]) {
        const eye = new THREE.Mesh(SGeo.shibaEye, SMat.polTrim);
        eye.position.set(s * 0.032, 0.012, 0.032); parrotHead.add(eye);
      }
      pGrp.add(parrotHead);
      torsoPiv.add(pGrp);
    } else if (neckItem === "mini_ghost") {
      // FLOATING MINI GHOST BUDDY (Translucent Glowing Spirit + Expressive Eyes!)
      ghostGrp = new THREE.Group();
      ghostGrp.position.set(shoulderX + 0.11, 0.85, 0.02);
      const gd = new THREE.Mesh(SGeo.ghostDome, SMat.ghostMat);
      gd.position.y = 0.04; ghostGrp.add(gd);
      const gs = new THREE.Mesh(SGeo.ghostSkirt, SMat.ghostMat);
      gs.position.y = -0.02; ghostGrp.add(gs);
      for (const s of [-1, 1]) {
        const eye = new THREE.Mesh(SGeo.shibaEye, SMat.polTrim);
        eye.position.set(s * 0.026, 0.045, 0.062); ghostGrp.add(eye);
        addPartBox(ghostGrp, 0.038, 0.020, 0.020, SMat.ghostMat, s * 0.076, 0.01, 0.01, 0, 0, s * 0.45);
      }
      torsoPiv.add(ghostGrp);
    }

    // ── 5 WAIST / HIP GEAR ACCESSORIES (Attached to Pelvis!) ──
    let plushCharm = null;
    const waistItem = prof.waistItem || "none";
    const hipW = isFem ? 0.225 : 0.23;
    const hipD = isFem ? 0.158 : 0.15;
    if (waistItem === "utility_belt") {
      for (const s of [-1, 1]) {
        addPartBox(pelvis, 0.075, 0.105, 0.065, SMat.nvgHelmet, s * (hipW * 0.72), 0.02, hipD + 0.02);
      }
      addPartBox(pelvis, 0.065, 0.11, 0.085, SMat.polTrim, hipW + 0.025, 0.01, 0);
      const cant = new THREE.Mesh(SGeo.canteenCyl, SMat.nvgHelmet);
      cant.position.set(-hipW - 0.032, 0.00, -0.02); pelvis.add(cant);
      addPartBox(pelvis, 0.028, 0.028, 0.028, SMat.polTrim, -hipW - 0.032, 0.075, -0.02);
    } else if (waistItem === "hip_katana") {
      const hk = new THREE.Group();
      hk.position.set(hipW + 0.025, 0.02, 0.0);
      hk.rotation.set(0.55, 0.08, -0.14);
      addPartBox(hk, 0.038, 0.042, 0.86, SMat.polTrim, 0, 0, -0.14); // dark lacquered scabbard
      addPartBox(hk, 0.095, 0.095, 0.022, SMat.polGold, 0, 0, 0.30); // gold tsuba guard
      addPartBox(hk, 0.042, 0.046, 0.24, matAccent, 0, 0, 0.43); // wrapped hilt
      addPartBox(hk, 0.046, 0.050, 0.03, SMat.polGold, 0, 0, 0.55); // pommel
      pelvis.add(hk);
    } else if (waistItem === "wallet_chain") {
      const wc = new THREE.Mesh(SGeo.walletArc, SMat.wrench);
      wc.rotation.y = Math.PI * 0.5;
      wc.rotation.z = Math.PI;
      wc.position.set(-hipW - 0.012, 0.03, 0.0);
      pelvis.add(wc);
      addPartBox(pelvis, 0.028, 0.028, 0.028, SMat.polGold, -hipW - 0.015, 0.04, 0.095);
    } else if (waistItem === "plush_charm") {
      plushCharm = new THREE.Group();
      plushCharm.position.set(hipW + 0.02, 0.04, 0.05);
      addPartBox(plushCharm, 0.014, 0.065, 0.014, SMat.polGold, 0, -0.03, 0);
      const ph = new THREE.Mesh(SGeo.plushHead, matAccent);
      ph.position.y = -0.09; plushCharm.add(ph);
      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(SGeo.shibaEar, matAccent);
        ear.scale.set(0.8, 0.8, 0.8); ear.position.set(s * 0.032, -0.045, 0); plushCharm.add(ear);
        const eye = new THREE.Mesh(SGeo.shibaEye, SMat.polTrim);
        eye.scale.set(0.75, 0.75, 0.75); eye.position.set(s * 0.018, -0.088, 0.042); plushCharm.add(eye);
      }
      pelvis.add(plushCharm);
    } else if (waistItem === "hover_deck") {
      const hd = new THREE.Group();
      hd.position.set(0, 0.02, -hipD - 0.055);
      hd.rotation.z = 0.24;
      addPartBox(hd, 0.68, 0.18, 0.035, SMat.polTrim, 0, 0, 0);
      addPartBox(hd, 0.54, 0.055, 0.040, matAccentGlow, 0, 0, -0.006);
      for (const s of [-1, 1]) {
        const pad = new THREE.Mesh(SGeo.hatHeadRing, matAccentGlow);
        pad.rotation.x = Math.PI * 0.5;
        pad.position.set(s * 0.22, 0, -0.026);
        hd.add(pad);
      }
      pelvis.add(hd);
    }

    // ── 5 AURA / TRAIL EFFECTS (Zero-GC Pre-Built Animated Meshes!) ──
    const auraItem = prof.auraItem || "none";
    const auraRings = [];
    const auraMotes = [];
    let eclipseOuter = null, eclipseInner = null;
    if (auraItem && auraItem !== "none") {
      const auraRoot = new THREE.Group();
      bodyGrp.add(auraRoot);
      if (auraItem === "neon_rings") {
        const r1 = new THREE.Mesh(SGeo.auraRingMid, matAccentGlow);
        r1.rotation.x = Math.PI * 0.5; r1.position.y = 0.06;
        const r2 = new THREE.Mesh(SGeo.auraRingSm, matAccentGlow);
        r2.rotation.x = Math.PI * 0.5; r2.position.y = 0.14;
        auraRoot.add(r1, r2);
        auraRings.push(r1, r2);
        for (let i = 0; i < 6; i++) {
          const m = new THREE.Mesh(SGeo.auraMote, matAccentGlow);
          m.userData = { idx: i, mode: "rise", r: 0.44 };
          auraRoot.add(m); auraMotes.push(m);
        }
      } else if (auraItem === "sakura") {
        for (let i = 0; i < 10; i++) {
          const p = new THREE.Mesh(SGeo.auraPetal, SMat.sakuraMat);
          p.userData = { idx: i, mode: "sakura", r: 0.42 + (i % 3) * 0.12 };
          auraRoot.add(p); auraMotes.push(p);
        }
      } else if (auraItem === "frost_mist") {
        const fr = new THREE.Mesh(SGeo.auraRingMid, SMat.frostMat);
        fr.rotation.x = Math.PI * 0.5; fr.position.y = 0.05;
        auraRoot.add(fr); auraRings.push(fr);
        for (let i = 0; i < 8; i++) {
          const c = new THREE.Mesh(SGeo.auraMote, SMat.frostMat);
          c.userData = { idx: i, mode: "orbit", r: 0.48 + (i % 2) * 0.10 };
          auraRoot.add(c); auraMotes.push(c);
        }
      } else if (auraItem === "stardust") {
        for (let i = 0; i < 10; i++) {
          const st = new THREE.Mesh(SGeo.auraMote, i % 2 === 0 ? SMat.haloGold : SMat.polGold);
          st.userData = { idx: i, mode: "rise", r: 0.40 + (i % 3) * 0.11 };
          auraRoot.add(st); auraMotes.push(st);
        }
      } else if (auraItem === "dev_eclipse") {
        // 👑 DEV-EXCLUSIVE PRESENT #2B: "SOLAR ECLIPSE DOMAIN" — Counter-Rotating Runic Ground Circle + 6 Star Vertices + Twin Helical Prismatic Ribbons!
        eclipseOuter = new THREE.Group();
        eclipseOuter.position.y = 0.04;
        const eRing1 = new THREE.Mesh(SGeo.auraRingBig, SMat.haloGold);
        eRing1.rotation.x = Math.PI * 0.5;
        eclipseOuter.add(eRing1);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          const vtx = new THREE.Mesh(SGeo.auraMote, k % 2 === 0 ? SMat.devCyan : SMat.haloGold);
          vtx.scale.set(1.25, 1.25, 1.25);
          vtx.position.set(Math.cos(ang) * 0.64, 0.02, Math.sin(ang) * 0.64);
          eclipseOuter.add(vtx);
        }
        eclipseInner = new THREE.Mesh(SGeo.auraRingMid, SMat.devCyan);
        eclipseInner.rotation.x = Math.PI * 0.5;
        eclipseInner.position.y = 0.055;
        auraRoot.add(eclipseOuter, eclipseInner);
        for (let i = 0; i < 10; i++) {
          const m = new THREE.Mesh(SGeo.auraMote, i % 3 === 0 ? SMat.haloGold : (i % 3 === 1 ? SMat.devCyan : SMat.devViolet));
          m.scale.set(0.9, 1.45, 0.9);
          m.userData = { idx: i, mode: "helix", r: 0.54 };
          auraRoot.add(m); auraMotes.push(m);
        }
      }
    }

    // v29.6 6-Tier Dynamic Body Armor Overshirts / Tactical Rigs (lazy-built per tier!)
    const armorVest = new THREE.Group();
    armorVest.visible = false;
    torsoPiv.add(armorVest);
    const VALID_ARMOR_TIERS = ["kevlar_light", "militsiya_tac", "ratnik_6b45", "ceramic_iv", "eod_juggernaut", "silver_exo"];
    const _resolveArmorTier = (tierId) => (tierId && VALID_ARMOR_TIERS.includes(tierId)) ? tierId : "militsiya_tac";
    const _armorTierCache = {};
    let _activeArmorTier = null;
    let _activeArmorMesh = null;
    const vestW = isFem ? 0.37 : 0.47, vestD = isFem ? 0.255 : 0.295;
    const _getOrBuildArmorTier = (tierId) => {
      const tid = _resolveArmorTier(tierId);
      if (_armorTierCache[tid]) return _armorTierCache[tid];
      const grp = new THREE.Group();
      const AM = SMat.armor;
      const addPart = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
        const m = new THREE.Mesh(SGeo.unitBox, mat);
        m.scale.set(w, h, d);
        m.position.set(x, y, z);
        if (rx || ry || rz) m.rotation.set(rx, ry, rz);
        m.castShadow = true; m.receiveShadow = true;
        grp.add(m);
        addThermalMat(mat);
        return m;
      };
      if (tid === "kevlar_light") {
        // TIER I: Concealed Sleek Slate Kevlar Aramid Overshirt / Under-Vest
        addPart(vestW * 0.94, 0.38, vestD * 0.94, AM.kevBase, 0, 0.34, 0);
        for (const pz of [vestD * 0.48, -vestD * 0.48]) {
          addPart(vestW * 0.66, 0.25, 0.022, AM.kevTrim, 0, 0.35, pz);
        }
        for (const sx of [-0.115, 0.115]) {
          addPart(0.062, 0.13, vestD * 0.84, AM.kevTrim, sx, 0.57, 0);
        }
        addPart(vestW * 0.98, 0.055, vestD * 0.96, AM.kevTrim, 0, 0.17, 0); // sleek cummerbund belt
      } else if (tid === "militsiya_tac") {
        // TIER II: Militsiya Deep-Navy Patrol Tactical Vest + Reflective Stripe & Badge
        addPart(vestW, 0.42, vestD, AM.milNavy, 0, 0.35, 0);
        for (const pz of [vestD * 0.51, -vestD * 0.51]) {
          addPart(vestW * 0.76, 0.30, 0.026, AM.milDark, 0, 0.36, pz);
          addPart(vestW * 0.78, 0.036, 0.032, AM.milStrip, 0, 0.43, pz); // patrol reflective stripe
        }
        addPart(0.052, 0.062, 0.024, AM.milGold, 0.095, 0.46, vestD * 0.53); // chest shield badge
        addPart(0.048, 0.088, 0.038, AM.milDark, -0.14, 0.51, vestD * 0.50); // shoulder radio mic
        for (const sx of [-0.125, 0.125]) addPart(0.074, 0.14, vestD * 0.88, AM.milDark, sx, 0.59, 0);
        for (let pi = -1; pi <= 1; pi++) addPart(0.082, 0.115, 0.050, AM.milDark, pi * 0.105, 0.21, vestD * 0.5 + 0.032);
      } else if (tid === "ratnik_6b45") {
        // TIER III: 6B45 Ratnik EMR Olive Plate Carrier + Granit-5A Plates + Shoulder Pads + Radio Whip!
        addPart(vestW * 1.03, 0.44, vestD * 1.02, AM.ratOlive, 0, 0.36, 0);
        for (const pz of [vestD * 0.52, -vestD * 0.52]) {
          addPart(vestW * 0.74, 0.32, 0.038, AM.ratPlate, 0, 0.38, pz); // Granit-5A plate bag
          for (let r = 0; r < 3; r++) addPart(vestW * 0.76, 0.016, 0.044, AM.ratMolle, 0, 0.29 + r * 0.075, pz);
        }
        for (const sx of [-1, 1]) {
          addPart(0.084, 0.14, vestD * 0.90, AM.ratPlate, sx * 0.13, 0.59, 0);
          // Olive tactical shoulder pads over upper sleeves
          addPart(0.115, 0.12, 0.165, AM.ratOlive, sx * (vestW * 0.54), 0.53, 0, 0, 0, -sx * 0.18);
        }
        for (let pi = -1; pi <= 1; pi++) addPart(0.086, 0.145, 0.062, AM.ratPlate, pi * 0.108, 0.22, vestD * 0.52 + 0.035);
        // Back radio pouch + tactical whip antenna!
        addPart(0.082, 0.15, 0.065, AM.ratMolle, 0.12, 0.42, -vestD * 0.54 - 0.03);
        const whip = new THREE.Mesh(SGeo.whip, AM.ratMolle);
        whip.position.set(0.14, 0.68, -vestD * 0.54 - 0.03);
        whip.rotation.x = -0.14;
        grp.add(whip);
      } else if (tid === "ceramic_iv") {
        // TIER IV: Coyote-Tan & Charcoal Level-IV Ceramic Assault Rig + Side Plates + Admin Pouch + Pauldrons
        addPart(vestW * 1.05, 0.45, vestD * 1.05, AM.cerTan, 0, 0.36, 0);
        for (const pz of [vestD * 0.54, -vestD * 0.54]) {
          addPart(vestW * 0.78, 0.34, 0.048, AM.cerChar, 0, 0.38, pz); // heavy boron-carbide trauma plate
        }
        for (const sx of [-1, 1]) {
          addPart(0.045, 0.24, vestD * 0.72, AM.cerChar, sx * (vestW * 0.54), 0.30, 0); // side cummerbund plates
          addPart(0.088, 0.14, vestD * 0.92, AM.cerChar, sx * 0.135, 0.60, 0);
          addPart(0.13, 0.14, 0.18, AM.cerTan, sx * (vestW * 0.56), 0.53, 0, 0, 0, -sx * 0.20); // heavy shoulder pauldrons
        }
        addPart(0.16, 0.095, 0.052, AM.cerTan, 0, 0.47, vestD * 0.55 + 0.032); // chest admin pouch
        addPart(0.085, 0.032, 0.058, AM.cerGold, 0, 0.49, vestD * 0.55 + 0.035); // unit morale patch
        for (let pi = -1; pi <= 1; pi++) addPart(0.092, 0.155, 0.072, AM.cerTan, pi * 0.112, 0.22, vestD * 0.54 + 0.04);
      } else if (tid === "eod_juggernaut") {
        // TIER V: Heavy EOD Juggernaut Blast Suit — High Ballistic Neck Collar + Layered Plates + Pauldrons + Groin Flap!
        addPart(vestW * 1.12, 0.48, vestD * 1.14, AM.eodBase, 0, 0.36, 0);
        for (const pz of [vestD * 0.59, -vestD * 0.59]) {
          addPart(vestW * 0.86, 0.36, 0.058, AM.eodHeavy, 0, 0.38, pz);
          addPart(vestW * 0.88, 0.036, 0.064, AM.eodAmb, 0, 0.48, pz); // amber EOD blast stripe
        }
        // Iconic high wrap-around EOD ballistic blast collar!
        addPart(vestW * 0.74, 0.13, 0.048, AM.eodHeavy, 0, 0.64,  vestD * 0.48, -0.18);
        addPart(vestW * 0.78, 0.15, 0.052, AM.eodHeavy, 0, 0.65, -vestD * 0.46,  0.14);
        for (const sx of [-1, 1]) {
          addPart(0.052, 0.14, vestD * 0.82, AM.eodHeavy, sx * (vestW * 0.38), 0.64, 0);
          // Massive armored blast pauldrons
          addPart(0.16, 0.18, 0.22, AM.eodBase, sx * (vestW * 0.60), 0.53, 0, 0, 0, -sx * 0.22);
          addPart(0.17, 0.04, 0.23, AM.eodAmb,  sx * (vestW * 0.61), 0.56, 0, 0, 0, -sx * 0.22);
        }
        // Front abdomen/groin blast flap
        addPart(vestW * 0.64, 0.16, 0.052, AM.eodHeavy, 0, 0.08, vestD * 0.56, 0.10);
      } else {
        // TIER VI: Silver Directive Exo-Plate — Faceted Titanium-Obsidian Rig + Glowing Violet Core + Dorsal Exo-Struts!
        addPart(vestW * 1.10, 0.46, vestD * 1.10, AM.exoBase, 0, 0.36, 0);
        // Angular faceted titanium chest & back cuirass
        addPart(vestW * 0.84, 0.22, 0.065, AM.exoTi,   0, 0.45,  vestD * 0.57, -0.12);
        addPart(vestW * 0.74, 0.18, 0.056, AM.exoBase, 0, 0.25,  vestD * 0.56,  0.10);
        addPart(vestW * 0.82, 0.36, 0.062, AM.exoTi,   0, 0.38, -vestD * 0.57);
        // Glowing Silver Directive magenta-violet reactor core & dorsal power spine
        addPart(0.11,  0.075, 0.072, AM.exoGlow, 0, 0.45,  vestD * 0.58);
        addPart(0.042, 0.30,  0.072, AM.exoGlow, 0, 0.38, -vestD * 0.58);
        // Twin dorsal exo-frame hydraulic struts + armored shoulder guards
        for (const sx of [-1, 1]) {
          addPart(0.058, 0.52,  0.068, AM.exoTi,   sx * 0.14, 0.40, -vestD * 0.64);
          addPart(0.044, 0.16,  0.14,  AM.exoTi,   sx * 0.14, 0.64, -vestD * 0.46, 0.35);
          addPart(0.15,  0.15,  0.21,  AM.exoBase, sx * (vestW * 0.58), 0.55, 0, 0, 0, -sx * 0.22);
          addPart(0.155, 0.028, 0.18,  AM.exoGlow, sx * (vestW * 0.59), 0.59, 0, 0, 0, -sx * 0.22);
        }
      }
      grp.visible = false;
      armorVest.add(grp);
      _armorTierCache[tid] = grp;
      return grp;
    };

    // Avatar faces +Z: +X is Character LEFT, -X is Character RIGHT!
    const armUpperGeo = isFem ? SGeo.armUpperF : SGeo.armUpperM;
    const armForeGeo  = isFem ? SGeo.armForeF  : SGeo.armForeM;
    const handGeo     = isFem ? SGeo.handF     : SGeo.handM;
    const cuffGeo     = isFem ? SGeo.cuffF     : SGeo.cuffM;
    const pufArmGeo   = isFem ? SGeo.pufArmF   : SGeo.pufArmM;

    const buildArm = (sx) => {
      const arm = new THREE.Group(); arm.position.set(sx, 0.56, 0); torsoPiv.add(arm);
      const upper = new THREE.Mesh(armUpperGeo, matSleeve);
      upper.position.y = -0.14; upper.castShadow = true; upper.receiveShadow = true; arm.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -0.28; arm.add(elbow);
      const fore = new THREE.Mesh(armForeGeo, matSleeve);
      fore.position.y = -0.14; fore.castShadow = true; fore.receiveShadow = true; elbow.add(fore);
      if (hasOuterSleeves) {
        const cuff = new THREE.Mesh(cuffGeo, matCuff);
        cuff.position.y = -0.245; cuff.castShadow = true; elbow.add(cuff);
      }
      if (outerStyle === "puffer") {
        for (const py of [-0.08, -0.20]) {
          const b1 = new THREE.Mesh(pufArmGeo, matOuter); b1.position.y = py; arm.add(b1);
          const b2 = new THREE.Mesh(pufArmGeo, matOuter); b2.position.y = py; elbow.add(b2);
        }
      }
      arm.rotation.order = "YXZ";
      const hand = new THREE.Mesh(handGeo, matSkin); hand.position.y = -0.30; hand.castShadow = true; elbow.add(hand);
      return { arm, elbow, hand };
    };
    const _armL = buildArm( shoulderX);
    const _armR = buildArm(-shoulderX);
    const armL = _armL.arm, elbowL = _armL.elbow, handL = _armL.hand;
    const armR = _armR.arm, elbowR = _armR.elbow, handR = _armR.hand;

    // Articulated Legs with Knee Joints + Detailed Streetwear Sneakers (custom color, toe-cap, tongue & laces!)
    const legX = isFem ? 0.115 : 0.14;
    const thighGeo = isFem ? SGeo.thighF : SGeo.thighM;
    const shinGeo  = isFem ? SGeo.shinF  : SGeo.shinM;
    const bootGeo  = isFem ? SGeo.bootF  : SGeo.bootM;
    const soleGeo  = isFem ? SGeo.soleF  : SGeo.soleM;
    const matShoe  = (!isNpc && prof.shoeColor)
      ? trackOwned(new THREE.MeshStandardMaterial({ color: prof.shoeColor, roughness: 0.72 }))
      : matBoot;
    addThermalMat(matShoe);
    const makeArticulatedLeg = (lx) => {
      const hip = new THREE.Group(); hip.position.set(lx, -0.02, 0); pelvis.add(hip);
      const thigh = new THREE.Mesh(thighGeo, matPants);
      thigh.position.y = -0.18; thigh.castShadow = true; thigh.receiveShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.36; hip.add(knee);
      const shin = new THREE.Mesh(shinGeo, matPants);
      shin.position.y = -0.18; shin.castShadow = true; shin.receiveShadow = true; knee.add(shin);
      const boot = new THREE.Mesh(bootGeo, matShoe);
      boot.position.set(0, -0.33, 0.04); boot.castShadow = true; boot.receiveShadow = true; knee.add(boot);
      const sole = new THREE.Mesh(soleGeo, SMat.whiteSole);
      sole.position.set(0, -0.40, 0.045); sole.castShadow = true; knee.add(sole);
      // Detailed sneaker toe-cap bumper, tongue tab & 3 crisp white lace bars!
      const sw = isFem ? 0.155 : 0.18;
      addPartBox(knee, sw * 0.96, 0.055, 0.055, SMat.whiteSole, 0, -0.365, 0.165); // toe bumper
      addPartBox(knee, sw * 0.56, 0.052, 0.032, matShoe,        0, -0.258, 0.105, -0.24); // sneaker tongue
      for (let lc = 0; lc < 3; lc++) {
        addPartBox(knee, sw * 0.52, 0.012, 0.018, SMat.whiteSole, 0, -0.285 - lc * 0.022, 0.125 + lc * 0.022);
      }
      return { hip, knee };
    };
    const _legL = makeArticulatedLeg( legX);
    const _legR = makeArticulatedLeg(-legX);
    const legL = _legL.hip, kneeL = _legL.knee;
    const legR = _legR.hip, kneeR = _legR.knee;

    const heldCrate = new THREE.Mesh(SGeo.crate, SMat.crate);
    heldCrate.position.set(0, 0.32, 0.48); heldCrate.visible = false; heldCrate.castShadow = true; torsoPiv.add(heldCrate);
    // Attach wrench to elbowR so it stays locked to handR!
    const wrench = new THREE.Mesh(SGeo.wrench, SMat.wrench);
    wrench.position.set(0, -0.26, 0.18); wrench.visible = false; wrench.castShadow = true; elbowR.add(wrench);

    // Handheld Tactical LED Flashlight attached to right hand (elbowR)
    const flashlight = new THREE.Group();
    const flBody = new THREE.Mesh(SGeo.flBody, SMat.flBody);
    flBody.rotation.x = Math.PI * 0.5;
    flashlight.add(flBody);
    const flHead = new THREE.Mesh(SGeo.flHead, SMat.flRing);
    flHead.rotation.x = Math.PI * 0.5; flHead.position.z = 0.115;
    flashlight.add(flHead);
    const flLens = new THREE.Mesh(SGeo.flLens, SMat.flLens);
    flLens.position.z = 0.149;
    flashlight.add(flLens);
    flashlight.position.set(0, -0.33, 0.02);
    flashlight.rotation.x = Math.PI * 0.5;
    flashlight.visible = false;
    elbowR.add(flashlight);

    // v19.6 3D PARACHUTE HARNESS PACK + INFLATABLE CANOPY & SHROUD LINES (Hidden until mid-air bailout!)
    const paraPack = new THREE.Group();
    if (!(opts && opts.isNpc)) {
      const matPack  = trackOwned(new THREE.MeshStandardMaterial({ color: 0x3b4834, roughness: 0.85 }));
      const matStrap = trackOwned(new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.90 }));
      const packBox = new THREE.Mesh(SGeo.unitBox, matPack);
      packBox.scale.set(0.32, 0.44, 0.16);
      packBox.position.set(0, 0.36, -0.22); packBox.castShadow = true; paraPack.add(packBox);
      for (const sx of [-0.13, 0.13]) {
        const strap = new THREE.Mesh(SGeo.unitBox, matStrap);
        strap.scale.set(0.05, 0.52, 0.26);
        strap.position.set(sx, 0.36, -0.02); paraPack.add(strap);
      }
    }
    paraPack.visible = false;
    torsoPiv.add(paraPack);

    const parachuteCanopy = new THREE.Group();
    parachuteCanopy.position.set(0, 1.48, -0.04);
    if (!(opts && opts.isNpc)) {
      const matCanopyA = trackOwned(new THREE.MeshStandardMaterial({ color: 0xe85d04, roughness: 0.72, side: THREE.DoubleSide }));
      const matCanopyB = trackOwned(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.74, side: THREE.DoubleSide }));
      const matCanopyC = trackOwned(new THREE.MeshStandardMaterial({ color: 0x3d5a3b, roughness: 0.76, side: THREE.DoubleSide }));
      const matCord    = trackOwned(new THREE.MeshStandardMaterial({ color: 0xdbe3ea, roughness: 0.85 }));
      const domeY = 2.95;
      const domeR = 2.45;
      // 8-gore striped Soviet rescue parachute dome!
      const gores = 8;
      for (let i = 0; i < gores; i++) {
        const a0 = (i / gores) * Math.PI * 2;
        const gMat = (i % 4 === 0) ? matCanopyA : ((i % 2 === 0) ? matCanopyB : matCanopyC);
        const gore = new THREE.Mesh(
          trackOwned(new THREE.SphereGeometry(domeR, 4, 6, a0, (Math.PI * 2) / gores, 0.12, Math.PI * 0.44)),
          gMat
        );
        gore.scale.set(1.0, 0.62, 1.0);
        gore.position.set(0, domeY, 0);
        parachuteCanopy.add(gore);
        // Shroud cord from canopy rim down to left/right shoulder riser!
        const aMid = a0 + Math.PI / gores;
        const rx = Math.sin(aMid) * domeR * 0.96;
        const rz = Math.cos(aMid) * domeR * 0.96;
        const ry = domeY + Math.cos(Math.PI * 0.56) * domeR * 0.62;
        const tgtX = rx >= 0 ? 0.22 : -0.22;
        const tgtY = 0.08;
        const dx = rx - tgtX, dy = ry - tgtY, dz = rz;
        const cLen = Math.hypot(dx, dy, dz);
        const cord = new THREE.Mesh(trackOwned(new THREE.CylinderGeometry(0.008, 0.008, cLen, 4)), matCord);
        cord.position.set((rx + tgtX) * 0.5, (ry + tgtY) * 0.5, rz * 0.5);
        cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / cLen, dy / cLen, dz / cLen));
        parachuteCanopy.add(cord);
      }
      // Apex vent cap
      const vent = new THREE.Mesh(trackOwned(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 8)), matCanopyA);
      vent.position.set(0, domeY + domeR * 0.60, 0);
      parachuteCanopy.add(vent);
    }
    parachuteCanopy.visible = false;
    bodyGrp.add(parachuteCanopy);

    // Handheld Firearm Mount attached to elbowR so weapon always stays locked to handR!
    const weaponMount = new THREE.Group();
    weaponMount.position.set(0, -0.24, 0.12);
    weaponMount.rotation.x = Math.PI * 0.5;
    elbowR.add(weaponMount);
    let currentWeaponMesh = null;
    let currentWeaponId = null;

    // Apply Character Height, Width & Stylized Body Presets cleanly!
    const bt = prof.bodyType || "standard";
    const isCompact = (bt === "compact" || bt === "chibi");
    const btH = isCompact ? 0.86 : (bt === "tall" ? 1.10 : 1.0);
    const btW = bt === "athletic" ? 1.08 : (bt === "tall" ? 0.91 : (isCompact ? 1.04 : 1.0));
    if (isCompact) headPiv.scale.set(1.18, 1.18, 1.18);
    const hScale = Math.max(0.76, Math.min(1.25, (Number(prof.height) || 1.0) * btH));
    const wScale = Math.max(0.76, Math.min(1.28, (Number(prof.width)  || 1.0) * btW));
    bodyGrp.scale.set(wScale * 0.94, hScale * 0.92, wScale * 0.94);

    let tag = null;
    if (!(opts && opts.hideTag)) {
      tag = KK.VehicleBuilder.createNameSprite(callsign, "#ffd166", { scaleX: 1.15, scaleY: 0.22 });
      tag.position.set(0, 1.98 * hScale, 0); root.add(tag);
    }

    const builderRef = this;
    const resolveWeaponBuilder = () => {
      if (builderRef && typeof builderRef._buildHandheldWeaponMesh === "function") {
        return builderRef._buildHandheldWeaponMesh.bind(builderRef);
      }
      if (KK.VehicleBuilder && typeof KK.VehicleBuilder._buildHandheldWeaponMesh === "function") {
        return KK.VehicleBuilder._buildHandheldWeaponMesh.bind(KK.VehicleBuilder);
      }
      return null;
    };

    root.userData = {
      bodyGrp, pelvis, torsoPiv, headPiv, armL, elbowL, armR, elbowR, legL, kneeL, legR, kneeR, armorVest, tag, hScale,
      heldCrate, wrench, weaponMount, tag, paraPack, parachuteCanopy, thermalMats,
      recoilKick: 0, muzzleTimer: 0, ejectTimer: 0,
      dispose() {
        for (const res of ownedDisposables) {
          if (res && typeof res.dispose === "function") res.dispose();
        }
        ownedDisposables.length = 0;
        if (tag && tag.material) {
          if (tag.material.map && typeof tag.material.map.dispose === "function") tag.material.map.dispose();
          if (typeof tag.material.dispose === "function") tag.material.dispose();
        }
      },
      setEquippedWeapon(wid) {
        if (wid === currentWeaponId) return;
        currentWeaponId = wid || null;
        if (currentWeaponMesh) { weaponMount.remove(currentWeaponMesh); currentWeaponMesh = null; }
        if (wid) {
          const buildFn = resolveWeaponBuilder();
          if (!buildFn) return;
          currentWeaponMesh = buildFn(wid);
          if (currentWeaponMesh) {
            const wd = currentWeaponMesh.userData;
            if (wd) {
              if (wd.magGroup && !wd.magRestPos) wd.magRestPos = wd.magGroup.position.clone();
              if (wd.boltGroup && !wd.boltRestPos) wd.boltRestPos = wd.boltGroup.position.clone();
              if (wd.slideGroup && !wd.slideRestPos) wd.slideRestPos = wd.slideGroup.position.clone();
            }
            weaponMount.add(currentWeaponMesh);
          }
        }
      },
      triggerWeaponFlash() {
        root.userData.recoilKick = 0.30;
        root.userData.muzzleTimer = 0.065;
        root.userData.ejectTimer = 0.42;
        if (currentWeaponMesh && currentWeaponMesh.userData.muzzle) {
          currentWeaponMesh.userData.muzzle.visible = true;
          currentWeaponMesh.userData.muzzle.rotation.z = Math.random() * Math.PI * 2;
        }
      },
      // v19.8 PHYSICALLY HONEST BARREL-LINE RAY (Exact 3D Muzzle Tip + Exact Barrel Forward Axis — Zero Magic Bullets!)
      getMuzzleWorldRay(outPos, outDir) {
        if (!currentWeaponMesh || !currentWeaponMesh.userData || !currentWeaponMesh.userData.muzzle) return false;
        root.updateMatrixWorld(true);
        const wd = currentWeaponMesh.userData;
        wd.muzzle.getWorldPosition(outPos);
        const refObj = wd.gunBody || currentWeaponMesh;
        outDir.set(0, 0, 1).transformDirection(refObj.matrixWorld).normalize();
        return true;
      },
      animate(walkPhase, isMoving, carrying, repairing, isSprinting = false, equippedWid = null, extra = null) {
        const now = performance.now() * 0.001;
        const ex = extra || {};
        // Lively micro-animations (blinking, wing flutter, halo hover, jetpack flames, Shiba buddy!)
        if (blinkLids) blinkLids.visible = ((now % 3.8) < 0.11);
        if (haloMesh) haloMesh.position.y = 0.52 + Math.sin(now * 3.0) * 0.025;
        if (wingL && wingR) {
          const fl = Math.sin(now * (isSprinting ? 9.0 : 3.2)) * (isSprinting ? 0.24 : 0.10);
          wingL.rotation.y = fl;
          wingR.rotation.y = -fl;
        }
        if (shibaTail) shibaTail.rotation.z = Math.sin(now * 9.5) * 0.42;
        if (shibaHead) {
          shibaHead.rotation.y = Math.sin(now * 1.8) * 0.18;
          shibaHead.rotation.z = Math.sin(now * 2.7) * 0.09;
        }
        if (jetFlames.length) {
          const boost = (ex.isJumping || isSprinting) ? 1.55 : (isMoving ? 0.85 : 0.48);
          for (let ji = 0; ji < jetFlames.length; ji++) {
            const flick = 0.82 + 0.36 * Math.sin(now * 34 + ji * 1.9) * Math.cos(now * 21 + ji);
            const sy = boost * flick;
            const sx = 0.85 + (boost - 0.48) * 0.25;
            jetFlames[ji].scale.set(sx, sy, sx);
          }
        }
        if (devCrownGrp) {
          devCrownGrp.position.y = 0.45 + Math.sin(now * 2.6) * 0.022;
          if (devCrownHalo) devCrownHalo.rotation.z = now * 1.4;
          if (devCrownGem) {
            devCrownGem.rotation.y = now * 2.2;
            devCrownGem.position.y = 0.18 + Math.sin(now * 3.8) * 0.018;
          }
        }
        if (capeSegs.length === 3) {
          const billow = (ex.isJumping ? 0.52 : (isSprinting ? 0.48 : (isMoving ? 0.26 : 0.06)));
          const wave = Math.sin(now * (isSprinting ? 11.0 : 3.2));
          capeSegs[0].rotation.x = billow + wave * 0.05;
          capeSegs[1].rotation.x = billow * 0.55 + Math.sin(now * (isSprinting ? 11.0 : 3.2) - 0.8) * 0.09;
          capeSegs[2].rotation.x = billow * 0.35 + Math.sin(now * (isSprinting ? 11.0 : 3.2) - 1.6) * 0.12;
        }
        if (droneGrp) {
          droneGrp.position.y = 0.88 + Math.sin(now * 4.2) * 0.035;
          droneGrp.rotation.z = Math.sin(now * 2.1) * 0.08;
          for (let ri = 0; ri < droneRotors.length; ri++) droneRotors[ri].rotation.y = now * 28 * (ri === 0 ? 1 : -1);
        }
        if (parrotHead) {
          parrotHead.rotation.y = Math.sin(now * 2.4) * 0.28;
          parrotHead.rotation.z = Math.sin(now * 1.6) * 0.12;
        }
        if (ghostGrp) {
          ghostGrp.position.y = 0.85 + Math.sin(now * 3.1) * 0.045;
          ghostGrp.rotation.y = Math.sin(now * 1.4) * 0.22;
        }
        if (plushCharm) {
          plushCharm.rotation.z = (isMoving ? Math.sin(walkPhase) * (isSprinting ? 0.45 : 0.25) : Math.sin(now * 2.2) * 0.06);
        }
        if (auraRings.length) {
          for (let ai = 0; ai < auraRings.length; ai++) {
            const pulse = 0.92 + Math.sin(now * 3.4 + ai * 1.8) * 0.12;
            auraRings[ai].scale.set(pulse, pulse, 1);
            auraRings[ai].rotation.z = now * (ai % 2 === 0 ? 1.1 : -1.4);
          }
        }
        if (eclipseOuter) eclipseOuter.rotation.y = now * 0.65;
        if (eclipseInner) eclipseInner.rotation.z = -now * 1.35;
        if (auraMotes.length) {
          const cnt = auraMotes.length;
          for (let mi = 0; mi < cnt; mi++) {
            const m = auraMotes[mi];
            const md = m.userData;
            const phase = (mi / cnt) * Math.PI * 2;
            if (md.mode === "rise") {
              const frac = ((now * 0.55 + mi / cnt) % 1);
              const ang = phase + now * 1.4;
              m.position.set(Math.cos(ang) * md.r, 0.10 + frac * 1.55, Math.sin(ang) * md.r);
              m.rotation.y = now * 2.5 + mi;
              const sc = Math.sin(frac * Math.PI) * 1.15;
              m.scale.set(sc, sc, sc);
            } else if (md.mode === "sakura") {
              const frac = 1.0 - ((now * 0.35 + mi / cnt) % 1);
              const ang = phase + now * 0.9 + Math.sin(now * 1.5 + mi) * 0.4;
              m.position.set(Math.cos(ang) * md.r, 0.12 + frac * 1.75, Math.sin(ang) * md.r);
              m.rotation.set(now * 2.2 + mi, now * 1.6, now * 1.9);
            } else if (md.mode === "orbit") {
              const ang = phase + now * 1.35;
              m.position.set(Math.cos(ang) * md.r, 0.45 + (mi % 3) * 0.42 + Math.sin(now * 2.6 + mi) * 0.12, Math.sin(ang) * md.r);
              m.rotation.set(now * 1.8, now * 2.4, 0);
            } else if (md.mode === "helix") {
              const frac = ((now * 0.48 + mi / cnt) % 1);
              const strand = (mi % 2) * Math.PI;
              const ang = strand + frac * Math.PI * 4 + now * 1.8;
              const rad = md.r * (1.0 - frac * 0.22);
              m.position.set(Math.cos(ang) * rad, 0.08 + frac * 1.78, Math.sin(ang) * rad);
              m.rotation.y = now * 3.0 + mi;
              const sc = Math.sin(frac * Math.PI);
              m.scale.set(0.85 * sc, 1.35 * sc, 0.85 * sc);
            }
          }
        }
        if (devRingOuter) devRingOuter.rotation.z = now * 0.75;
        if (devRingInner) devRingInner.rotation.z = -now * 1.15;
        if (devOrbitGrp) {
          devOrbitGrp.rotation.y = now * 1.35;
          devOrbitGrp.position.y = 0.52 + Math.sin(now * 2.4) * 0.04;
        }
        const parachuting = !!ex.parachuting;
        const chuteOpen   = !!ex.chuteOpen;
        const reloadFrac  = ex.reloadFrac || 0;
        const boltFrac    = ex.boltFrac || 0;
        const isAiming    = !!ex.isAiming;
        const isJumping   = !!ex.isJumping;
        const isDead      = !!ex.isDead;
        const emoteActive = !!(ex.emote && (ex.emoteTimer === undefined || ex.emoteTimer > 0));
        const aimPitch    = Math.max(-1.05, Math.min(1.15, Number(ex.aimPitch) || 0));

        if (isDead) {
          paraPack.visible = false; parachuteCanopy.visible = false;
          heldCrate.visible = false; wrench.visible = false; flashlight.visible = false;
          root.userData.setEquippedWeapon(null);
          const rSpd = Math.min(22, Number(ex.ragdollSpd) || 0);
          const flail = rSpd > 0.8 ? Math.sin(now * (7.5 + rSpd * 0.55)) * Math.min(1.0, rSpd / 5.5) : 0;
          const flail2 = rSpd > 0.8 ? Math.cos(now * (6.2 + rSpd * 0.45)) * Math.min(1.0, rSpd / 5.5) : 0;
          pelvis.position.y = rSpd > 0.8 ? 0.68 : 0.24;
          pelvis.rotation.set(rSpd > 0.8 ? (0.3 + flail * 0.35) : (Math.PI * 0.48), 0, 0.22 + flail2 * 0.35);
          torsoPiv.rotation.set(0.18 + flail2 * 0.45, 0.12 + flail * 0.35, -0.15 + flail2 * 0.32);
          headPiv.rotation.set(-0.28 + flail * 0.65, 0.35 + flail2 * 0.55, 0.30 + flail * 0.48);
          armL.rotation.set(-0.95 + flail * 1.35, 0.25, -1.15 - flail2 * 0.85);
          elbowL.rotation.set(-0.45 - Math.abs(flail) * 0.95, 0, 0.35);
          armR.rotation.set(-1.05 - flail2 * 1.35, -0.35, 1.25 + flail * 0.85);
          elbowR.rotation.set(-0.45 - Math.abs(flail2) * 0.95, 0, -0.35);
          legL.rotation.set(0.18 + flail2 * 1.15, 0, -0.24 - flail * 0.45);
          kneeL.rotation.set(0.45 + Math.abs(flail) * 1.10, 0, 0);
          legR.rotation.set(-0.28 - flail * 1.15, 0, 0.32 + flail2 * 0.45);
          kneeR.rotation.set(0.45 + Math.abs(flail2) * 1.10, 0, 0);
          return;
        }

        root.userData.setEquippedWeapon((carrying || repairing || parachuting || emoteActive) ? null : equippedWid);
        const showArm = !!ex.hasArmor;
        armorVest.visible = showArm;
        if (showArm) {
          const wantTier = _resolveArmorTier(ex.armorTier);
          if (_activeArmorTier !== wantTier) {
            if (_activeArmorMesh) _activeArmorMesh.visible = false;
            _activeArmorMesh = _getOrBuildArmorTier(wantTier);
            _activeArmorMesh.visible = true;
            _activeArmorTier = wantTier;
          }
        }
        const stepDt = Math.min(0.05, Math.max(0.001, Number(ex.dt) || 0.016));
        if (root.userData.muzzleTimer > 0) {
          root.userData.muzzleTimer -= stepDt;
          if (root.userData.muzzleTimer <= 0 && currentWeaponMesh && currentWeaponMesh.userData.muzzle) {
            currentWeaponMesh.userData.muzzle.visible = false;
          }
        }
        if (root.userData.recoilKick > 0) root.userData.recoilKick = Math.max(0, root.userData.recoilKick - stepDt * 2.0);
        if (root.userData.ejectTimer > 0) root.userData.ejectTimer = Math.max(0, root.userData.ejectTimer - stepDt);
        // Smooth locomotion & sprint blending so start/stop/sprint transitions feel fluid and natural
        const moveTarget = (isMoving && !parachuting && !isJumping) ? 1 : 0;
        const sprintTarget = (isMoving && isSprinting && !parachuting && !isJumping) ? 1 : 0;
        root.userData._moveBlend = (root.userData._moveBlend || 0) + (moveTarget - (root.userData._moveBlend || 0)) * Math.min(1, stepDt * 12);
        root.userData._sprintBlend = (root.userData._sprintBlend || 0) + (sprintTarget - (root.userData._sprintBlend || 0)) * Math.min(1, stepDt * 9);
        const mb = root.userData._moveBlend;
        const sb = root.userData._sprintBlend;

        elbowL.rotation.set(0, 0, 0);
        elbowR.rotation.set(0, 0, 0);

        // Parachute canopy & harness visibility + inflation + skydiving pose!
        paraPack.visible = parachuting;
        parachuteCanopy.visible = parachuting && chuteOpen;
        if (parachuting) {
          const sway = ex.paraSway || Math.sin(now * 2.1) * 0.12;
          if (chuteOpen) {
            const inf = Math.min(1, ex.chuteInflate !== undefined ? ex.chuteInflate : 1);
            parachuteCanopy.scale.set(0.25 + inf * 0.75, 0.35 + inf * 0.65, 0.25 + inf * 0.75);
            parachuteCanopy.rotation.set(0.06 + (ex.glideFwd || 0) * 0.14, 0, sway * 0.85);
            pelvis.position.set(0, 0.78, 0);
            pelvis.rotation.set(0.12 + (ex.glideFwd || 0) * 0.12, 0, -sway * 0.55);
            torsoPiv.rotation.set(0.08, 0, 0);
            headPiv.rotation.set(-0.22, 0, 0);
            // Both hands gripping overhead parachute steering toggles!
            armL.rotation.set(-2.78, -0.18, -0.24 - (ex.glideSide || 0) * 0.18);
            armR.rotation.set(-2.78,  0.18,  0.24 - (ex.glideSide || 0) * 0.18);
            // Dangling bent legs swaying gently in the wind
            legL.rotation.set(0.24 + Math.sin(now * 2.6) * 0.12, 0, -0.08);
            legR.rotation.set(0.16 - Math.sin(now * 2.6) * 0.12, 0,  0.08);
            kneeL.rotation.x = 0.26; kneeR.rotation.x = 0.26;
          } else {
            // Dramatic belly-down freefall ejection arc before canopy pops!
            pelvis.position.set(0, 0.82, 0);
            pelvis.rotation.set(0.85, 0, Math.sin(now * 6) * 0.12);
            torsoPiv.rotation.set(-0.22, 0, 0);
            headPiv.rotation.set(-0.45, 0, 0);
            armL.rotation.set(-1.35, 0, -1.05 - Math.sin(now * 14) * 0.16);
            armR.rotation.set(-1.35, 0,  1.05 + Math.sin(now * 14) * 0.16);
            legL.rotation.set(0.45 + Math.sin(now * 13) * 0.18, 0, -0.28);
            legR.rotation.set(0.45 - Math.sin(now * 13) * 0.18, 0,  0.28);
            kneeL.rotation.x = 0.45; kneeR.rotation.x = 0.45;
          }
          heldCrate.visible = false; wrench.visible = false; flashlight.visible = false;
          return;
        }

        pelvis.rotation.set(0, 0, 0);
        if (isJumping) {
          pelvis.position.set(0, 0.80, 0);
          pelvis.rotation.set(0.06, 0, 0);
          torsoPiv.rotation.set(0.12, 0, 0);
          headPiv.rotation.set(-0.08, 0, 0);
          legL.rotation.set(-0.58, 0, 0);
          kneeL.rotation.x = 0.62;
          legR.rotation.set(0.32, 0, 0);
          kneeR.rotation.x = 0.28;
        } else if (mb > 0.015) {
          // Athletic biomechanical walk/run gait cycle:
          // - Phase-shifted knee lift during swing-through + soft stance heel-strike cushion
          // - Double-frequency vertical stride arc + lateral hip weight shift + hip/torso counter-rotation
          const legAmp = (0.58 + sb * 0.44) * mb;
          const sinP = Math.sin(walkPhase);
          const cosP = Math.cos(walkPhase);
          const hipL = sinP * legAmp;
          const hipR = -sinP * legAmp;

          // Knee bends most when leg swings forward/under body (phase shifted by -0.65 rad) + slight stance cushion
          const swingBendL = Math.max(0, Math.sin(walkPhase - 0.65));
          const swingBendR = Math.max(0, Math.sin(walkPhase + Math.PI - 0.65));
          const cushionL = Math.max(0, Math.sin(walkPhase + 0.55)) * 0.14;
          const cushionR = Math.max(0, Math.sin(walkPhase + Math.PI + 0.55)) * 0.14;
          const kScale = (0.62 + sb * 0.58) * mb;
          kneeL.rotation.x = Math.min(1.25, swingBendL * kScale + cushionL * mb);
          kneeR.rotation.x = Math.min(1.25, swingBendR * kScale + cushionR * mb);

          // Natural stride bob (peaks at mid-stance, dips at contact) + subtle hip sway & counter-twist
          const strideBob = (Math.abs(cosP) - 0.35) * (0.048 + sb * 0.052) * mb;
          const hipSwayX = sinP * (0.022 + sb * 0.012) * mb;
          pelvis.position.set(hipSwayX, 0.78 + strideBob, 0);
          pelvis.rotation.set(0, sinP * (0.075 + sb * 0.045) * mb, sinP * (0.036 + sb * 0.028) * mb);

          // Forward athletic lean + counter-rotating shoulders + stabilized head
          torsoPiv.rotation.set(
            (0.065 + sb * 0.175) * mb + Math.abs(cosP) * 0.02 * mb,
            -sinP * (0.12 + sb * 0.09) * mb,
            -sinP * (0.028 + sb * 0.022) * mb
          );
          headPiv.rotation.set(
            -(0.04 + sb * 0.12) * mb,
            sinP * (0.045 + sb * 0.035) * mb,
            0
          );
          legL.rotation.set(hipL, 0, -0.02 * mb);
          legR.rotation.set(hipR, 0,  0.02 * mb);
        } else if (ex && ex.isCrouching) {
          const stride = isMoving ? Math.sin(walkPhase * 1.15) : 0;
          const bob = isMoving ? Math.abs(Math.cos(walkPhase * 1.15)) * 0.035 : Math.sin(now * 2.2) * 0.008;
          pelvis.position.set(0, 0.50 + bob, 0);
          pelvis.rotation.set(0, stride * 0.08, 0);
          torsoPiv.rotation.set(0.22, -stride * 0.08, 0);
          headPiv.rotation.set(-0.14, 0, 0);
          legL.rotation.set(-0.68 + stride * 0.36, 0, -0.05);
          legR.rotation.set(-0.68 - stride * 0.36, 0,  0.05);
          kneeL.rotation.x = 1.24 - Math.max(0, stride) * 0.25;
          kneeR.rotation.x = 1.24 - Math.max(0, -stride) * 0.25;
        } else {
          const breath = Math.sin(now * 2.3);
          pelvis.position.set(0, 0.78 + breath * 0.010, 0);
          pelvis.rotation.set(0, 0, 0);
          torsoPiv.rotation.set(0.015 + breath * 0.014, Math.sin(now * 0.85) * 0.028, 0);
          headPiv.rotation.set(breath * 0.008, Math.sin(now * 0.55) * 0.035, 0);
          legL.rotation.set(legL.rotation.x * 0.80, 0, -0.02);
          legR.rotation.set(legR.rotation.x * 0.80, 0,  0.02);
          kneeL.rotation.x *= 0.80;
          kneeR.rotation.x *= 0.80;
        }
        if (tag) tag.position.y = ((ex && ex.isCrouching) ? 1.54 : 1.98) * hScale;

        // Reset weapon mount cleanly inside handR (child of elbowR at y=-0.26!) before applying firearm / reload / bolt choreography!
        weaponMount.position.set(0, -0.26, 0.08);
        weaponMount.rotation.set(Math.PI * 0.5, 0, 0);
        if (currentWeaponMesh && currentWeaponMesh.userData) {
          const wd = currentWeaponMesh.userData;
          if (wd.gunBody) { wd.gunBody.position.set(0, 0, 0); wd.gunBody.rotation.set(0, 0, 0); }
          if (wd.boltGroup) {
            if (wd.boltRestPos) wd.boltGroup.position.copy(wd.boltRestPos);
            else wd.boltGroup.position.set(0, wd.weaponId === "mosin" ? 0.068 : 0, wd.weaponId === "mosin" ? 0.11 : 0);
            wd.boltGroup.rotation.set(0, 0, 0);
          }
          if (wd.slideGroup) {
            if (wd.slideRestPos) wd.slideGroup.position.copy(wd.slideRestPos);
            else wd.slideGroup.position.set(0, 0, 0);
          }
          if (wd.magGroup) {
            if (wd.magRestPos) wd.magGroup.position.copy(wd.magRestPos);
            wd.magGroup.rotation.set(0, 0, 0);
            wd.magGroup.visible = true;
          }
          if (wd.clipGroup) wd.clipGroup.visible = false;
          if (wd.barrelHinge) wd.barrelHinge.rotation.set(0, 0, 0);
          if (wd.shellsGroup) wd.shellsGroup.visible = false;
          if (wd.topCover) wd.topCover.rotation.set(0, 0, 0);
          if (wd.ammoBelt) wd.ammoBelt.visible = true;
          if (wd.ejectCasing) wd.ejectCasing.visible = false;
        }

        if (carrying && !emoteActive) {
          armL.rotation.set(-0.82, -0.18, -0.10); armR.rotation.set(-0.82, 0.18, 0.10);
          elbowL.rotation.set(-0.68, 0, 0); elbowR.rotation.set(-0.68, 0, 0);
        } else if (repairing && !emoteActive) {
          armL.rotation.set(-0.55, -0.22, -0.08); elbowL.rotation.set(-0.55, 0, 0);
          armR.rotation.set(-0.72 + Math.sin(now * 16) * 0.28, 0.18, 0.08); elbowR.rotation.set(-0.65 - Math.sin(now * 16) * 0.22, 0, 0);
        } else if (equippedWid && currentWeaponMesh && currentWeaponMesh.userData) {
          const wd = currentWeaponMesh.userData;
          const widNow = wd.weaponId || equippedWid;
          const isPistol   = (widNow === "makarov");
          const isHeavy    = (widNow === "pkm" || widNow === "zolotoy_mg3");
          const isLauncher = (widNow === "rpg7" || widNow === "igla");
          const rk = root.userData.recoilKick;
          const swWalk = isMoving ? Math.sin(walkPhase) * (isSprinting ? 0.55 : 0.34) : Math.sin(now * 2.2) * 0.025;
          const bobWalk = isMoving ? Math.abs(Math.sin(walkPhase)) * (isSprinting ? 0.08 : 0.035) : Math.sin(now * 2.2) * 0.012;

          // v29.6 ARTICULATED BENT-ELBOW GUN STANCES (armR.x + elbowR.x = -PI/2 - aimPitch keeps barrel 100% crosshair-locked!)
          if (reloadFrac <= 0) {
            if (isPistol) {
              if (isAiming) {
                // Crisp two-handed Weaver/Isosceles pistol stance with slightly bent elbows
                torsoPiv.rotation.set(0.04, -0.22, 0);
                armR.rotation.set(-1.22 - aimPitch * 0.65 - rk * 0.55, 0.22, 0.04);
                elbowR.rotation.set(-0.35 - aimPitch * 0.35 - rk * 0.25, 0, 0);
                armL.rotation.set(-1.12 - aimPitch * 0.65 - rk * 0.45, -0.46, -0.10);
                elbowL.rotation.set(-0.46 - aimPitch * 0.35, 0, -0.14);
                headPiv.rotation.set(0.06 - aimPitch * 0.72, 0.22, 0.14);
              } else if (isSprinting) {
                // Tactical high-ready pistol sprint
                torsoPiv.rotation.set(0.14, -0.10, 0);
                armR.rotation.set(-0.55 - bobWalk, 0.16, 0.10);
                elbowR.rotation.set(-1.15 + swWalk * 0.22, 0, 0);
                armL.rotation.set(-swWalk * 0.75 - 0.15, 0, -0.08);
                elbowL.rotation.set(-0.72 - Math.max(0, -swWalk) * 0.35, 0, 0);
                headPiv.rotation.set(-aimPitch * 0.50, 0.08, 0);
              } else {
                // Relaxed one-handed tactical ready pistol carry
                torsoPiv.rotation.set(0.02, -0.08, 0);
                armR.rotation.set(-0.88 - aimPitch * 0.55 - rk * 0.55 + bobWalk, 0.08, 0.05);
                elbowR.rotation.set(-0.69 - aimPitch * 0.45 - rk * 0.25, 0, 0);
                armL.rotation.set(-swWalk * 0.68, 0, -0.08);
                elbowL.rotation.set(-0.22 - Math.max(0, -swWalk) * 0.30, 0, 0);
                headPiv.rotation.set(-aimPitch * 0.60, 0.08, 0);
              }
            } else if (isLauncher) {
              // RPG-7 / IGLA: Authentic Over-The-Shoulder Tube Stance!
              weaponMount.position.set(-0.02, -0.22, 0.02);
              torsoPiv.rotation.set(-0.04, -0.30, 0);
              armR.rotation.set(-1.12 - aimPitch * 0.55 - rk * 0.45, 0.30, 0.06);
              elbowR.rotation.set(-0.45 - aimPitch * 0.45 - rk * 0.20, 0, 0);
              armL.rotation.set(-1.05 - aimPitch * 0.55, -0.52, -0.12);
              elbowL.rotation.set(-0.52 - aimPitch * 0.45, 0, -0.10);
              headPiv.rotation.set(0.04 - aimPitch * 0.70, 0.28, 0.18);
            } else if (isHeavy) {
              // PKM & ZOLOTOY MG-3: Heavy Braced Two-Handed Hip/Chest LMG Carry & Aim!
              weaponMount.position.set(0, -0.24, 0.10);
              if (isAiming) {
                torsoPiv.rotation.set(0.06, -0.24, 0);
                armR.rotation.set(-0.48 - aimPitch * 0.45 - rk * 0.40, 0.24, 0.06);
                elbowR.rotation.set(-1.09 - aimPitch * 0.55 - rk * 0.22, 0, 0);
                armL.rotation.set(-0.62 - aimPitch * 0.45 - rk * 0.30, -0.54, -0.14);
                elbowL.rotation.set(-0.92 - aimPitch * 0.50, 0, -0.12);
                headPiv.rotation.set(0.08 - aimPitch * 0.72, 0.24, 0.20);
              } else {
                torsoPiv.rotation.set(0.08 + bobWalk * 0.4, -0.16, 0);
                armR.rotation.set(-0.28 - aimPitch * 0.45 - rk * 0.45 + bobWalk, 0.16, 0.08);
                elbowR.rotation.set(-1.29 - aimPitch * 0.55 - rk * 0.25, 0, 0);
                armL.rotation.set(-0.48 - aimPitch * 0.45 + bobWalk, -0.58, -0.16);
                elbowL.rotation.set(-1.02 - aimPitch * 0.48, 0, -0.14);
                headPiv.rotation.set(-aimPitch * 0.60, 0.14, 0);
              }
            } else {
              // RIFLES / SMGs / SHOTGUNS / SNIPERS: Articulated Bent-Elbow Tactical Stances!
              if (isAiming) {
                // Crisp shouldered cheek-weld ADS stance with bent support elbow gripping handguard
                torsoPiv.rotation.set(0.04, -0.26, 0);
                armR.rotation.set(-0.56 - aimPitch * 0.45 - rk * 0.45, 0.26, 0.06);
                elbowR.rotation.set(-1.01 - aimPitch * 0.55 - rk * 0.24, 0, 0);
                armL.rotation.set(-0.74 - aimPitch * 0.50 - rk * 0.35, -0.52, -0.10);
                elbowL.rotation.set(-0.78 - aimPitch * 0.45, 0, -0.14);
                headPiv.rotation.set(0.11 - aimPitch * 0.75, 0.26, 0.26);
              } else if (isSprinting && rk < 0.05) {
                // Tactical sprint carry — rifle tucked diagonally across chest!
                torsoPiv.rotation.set(0.16, -0.22 + swWalk * 0.10, 0);
                armR.rotation.set(-0.34 + bobWalk * 1.4, 0.52, 0.14);
                elbowR.rotation.set(-1.12 - bobWalk, 0, 0.18);
                armL.rotation.set(-0.52 - bobWalk * 1.2, -0.62, -0.18);
                elbowL.rotation.set(-0.98, 0, -0.22);
                headPiv.rotation.set(0.04 - aimPitch * 0.45, 0.18, 0);
              } else {
                // Natural tactical ready carry — bent elbows + subtle walk sway, crosshair-aligned!
                torsoPiv.rotation.set(0.04, -0.16, 0);
                armR.rotation.set(-0.44 - aimPitch * 0.45 - rk * 0.48 + bobWalk, 0.16, 0.08);
                elbowR.rotation.set(-1.13 - aimPitch * 0.55 - rk * 0.26, 0, 0);
                armL.rotation.set(-0.62 - aimPitch * 0.45 - rk * 0.32 + bobWalk, -0.56, -0.14);
                elbowL.rotation.set(-0.88 - aimPitch * 0.48, 0, -0.16);
                headPiv.rotation.set(-aimPitch * 0.62, 0.16, 0.05);
              }
            }
          } else {
            torsoPiv.rotation.set(0.06, -0.18, 0);
            headPiv.rotation.set(0.24, 0.14, 0.08); // glance down at magwell during reload!
            armR.rotation.set(-0.46 - rk * 0.5, 0.18, 0.08);
            elbowR.rotation.set(-1.04, 0, 0);
            armL.rotation.set(-0.58, -0.48, -0.14);
            elbowL.rotation.set(-0.84, 0, -0.12);
          }

          // 1. MULTI-STAGE RELOAD CHOREOGRAPHY (Articulated elbows + unique mechanics per weapon!)
          if (reloadFrac > 0) {
            const t = Math.max(0, Math.min(1, reloadFrac));
            const wid = wd.weaponId || equippedWid;
            if (wid === "mosin") {
              // MOSIN-NAGANT 5-ROUND STRIPPER CLIP RELOAD!
              const baseBoltZ = wd.boltRestPos ? wd.boltRestPos.z : 0.11;
              const tiltAmt = Math.sin(Math.min(1, t / 0.14) * Math.PI * 0.5) * (t > 0.86 ? (1 - (t - 0.86) / 0.14) : 1);
              if (wd.gunBody) {
                wd.gunBody.rotation.set(0.18 * tiltAmt, -0.14 * tiltAmt, 0.42 * tiltAmt);
                wd.gunBody.position.set(0.04 * tiltAmt, 0.03 * tiltAmt, -0.04 * tiltAmt);
              }
              let boltRot = 0, boltBack = 0;
              if (t < 0.18) {
                const p = t / 0.18;
                boltRot = -Math.min(1, p * 2.0) * 1.45;
                boltBack = Math.max(0, (p - 0.42) / 0.58) * 0.135;
                armR.rotation.set(-0.42 + p * 0.22, 0.24, 0.16 * p);
                elbowR.rotation.set(-1.08 - p * 0.24, 0, 0);
                armL.rotation.set(-0.62, -0.50, -0.14);
                elbowL.rotation.set(-0.82, 0, -0.14);
              } else if (t < 0.82) {
                boltRot = -1.45; boltBack = 0.135;
                if (wd.clipGroup) {
                  wd.clipGroup.visible = true;
                  if (t < 0.36) {
                    const p = (t - 0.18) / 0.18;
                    wd.clipGroup.position.set(0.06 * (1 - p), 0.118 + 0.14 * (1 - p), 0.135);
                    wd.clipGroup.rotation.set(0, 0, 0.35 * (1 - p));
                    for (const rd of wd.clipRounds) { rd.position.y = 0.016; rd.visible = true; }
                    armL.rotation.set(-0.82 - 0.25 * (1 - p), -0.56, -0.22);
                    elbowL.rotation.set(-0.92 + 0.20 * p, 0, -0.22);
                  } else if (t < 0.68) {
                    const p = (t - 0.36) / 0.32;
                    wd.clipGroup.position.set(0, 0.118, 0.135);
                    wd.clipGroup.rotation.set(0, 0, 0);
                    for (let i = 0; i < wd.clipRounds.length; i++) {
                      const rd = wd.clipRounds[i];
                      const drop = Math.max(0, Math.min(1, p * 1.35 - i * 0.06));
                      rd.position.y = 0.016 - drop * 0.072;
                      rd.visible = drop < 0.94;
                    }
                    armL.rotation.set(-0.76 + p * 0.16, -0.58, -0.18);
                    elbowL.rotation.set(-0.78 - p * 0.18, 0, -0.20);
                  } else {
                    const p = (t - 0.68) / 0.14;
                    wd.clipGroup.position.set(-0.08 * p, 0.118 + 0.22 * p, 0.135 - 0.06 * p);
                    wd.clipGroup.rotation.set(p * 2.2, 0, -p * 3.4);
                    for (const rd of wd.clipRounds) rd.visible = false;
                    armL.rotation.set(-0.60, -0.46, -0.14);
                    elbowL.rotation.set(-0.82, 0, -0.14);
                  }
                }
              } else {
                const p = (t - 0.82) / 0.18;
                boltBack = Math.max(0, 1 - p * 1.9) * 0.135;
                boltRot = -(p > 0.52 ? Math.max(0, 1 - (p - 0.52) / 0.48) : 1) * 1.45;
                armR.rotation.set(-0.44 + (1 - p) * 0.18, 0.22, 0.14 * (1 - p));
                elbowR.rotation.set(-1.08 - (1 - p) * 0.20, 0, 0);
                armL.rotation.set(-0.58, -0.46, -0.12);
                elbowL.rotation.set(-0.84, 0, -0.12);
              }
              if (wd.boltGroup) {
                wd.boltGroup.rotation.z = boltRot;
                wd.boltGroup.position.z = baseBoltZ - boltBack;
              }
            } else if (wid === "toz34") {
              // TOZ-34 OVER-UNDER BREAK-ACTION SHELL RELOAD!
              let hingeAng = 0;
              if (t < 0.22) hingeAng = (t / 0.22) * 0.86;
              else if (t < 0.82) hingeAng = 0.86;
              else hingeAng = (1 - (t - 0.82) / 0.18) * 0.86;
              if (wd.barrelHinge) wd.barrelHinge.rotation.x = hingeAng;
              if (wd.gunBody) wd.gunBody.rotation.set(0.14 * hingeAng, -0.12 * hingeAng, 0.22 * hingeAng);
              if (wd.shellsGroup) {
                wd.shellsGroup.visible = (t > 0.16 && t < 0.86);
                if (t < 0.40) {
                  const p = Math.max(0, (t - 0.16) / 0.24);
                  wd.shellsGroup.position.set(0, 0.04 * p, -0.22 * p);
                } else if (t < 0.76) {
                  const p = (t - 0.40) / 0.36;
                  wd.shellsGroup.position.set(0, 0.02 * (1 - p), -0.18 * (1 - p));
                } else {
                  wd.shellsGroup.position.set(0, 0, 0);
                }
              }
              armL.rotation.set(-0.48 - Math.sin(t * Math.PI) * 0.36, -0.52, -0.16);
              elbowL.rotation.set(-0.78 - Math.sin(t * Math.PI) * 0.34, 0, -0.18);
              armR.rotation.set(-0.46, 0.16, 0.06);
              elbowR.rotation.set(-1.02, 0, 0);
            } else if (wid === "pkm" || wid === "zolotoy_mg3") {
              // PKM & ZOLOTOY MG-3: TOP FEED COVER + AMMO BOX / SADDLE DRUM + BRASS BELT RELOAD!
              let lidAng = 0;
              if (t < 0.18) lidAng = (t / 0.18) * 1.25;
              else if (t < 0.78) lidAng = 1.25;
              else lidAng = (1 - (t - 0.78) / 0.22) * 1.25;
              if (wd.topCover) wd.topCover.rotation.x = -lidAng;
              if (wd.ammoBelt) wd.ammoBelt.visible = (t > 0.56 || t < 0.22);
              const baseY = wd.magRestPos ? wd.magRestPos.y : ((wid === "pkm") ? -0.088 : 0);
              if (wd.magGroup) {
                if (t >= 0.20 && t < 0.45) {
                  const p = (t - 0.20) / 0.25;
                  wd.magGroup.position.y = baseY - p * 0.28;
                } else if (t >= 0.45 && t < 0.68) {
                  const p = (t - 0.45) / 0.23;
                  wd.magGroup.position.y = baseY - 0.28 + p * 0.28;
                }
              }
              if (wd.boltGroup && t > 0.80) {
                const p = (t - 0.80) / 0.20;
                const baseBoltZ = wd.boltRestPos ? wd.boltRestPos.z : 0;
                wd.boltGroup.position.z = baseBoltZ - Math.sin(p * Math.PI) * 0.12;
              }
              armL.rotation.set(-0.42 - Math.sin(t * Math.PI) * 0.38, -0.52, -0.14);
              elbowL.rotation.set(-0.88 - Math.sin(t * Math.PI) * 0.32, 0, -0.18);
              armR.rotation.set(-0.36, 0.18, 0.08);
              elbowR.rotation.set(-1.12, 0, 0);
            } else if (wid === "rpg7") {
              // RPG-7 FRONT WARHEAD LOAD!
              if (wd.gunBody) wd.gunBody.rotation.set(0.28 * Math.sin(t * Math.PI), 0.12 * Math.sin(t * Math.PI), 0);
              if (wd.magGroup) {
                const baseZ = wd.magRestPos ? wd.magRestPos.z : 0;
                if (t < 0.40) {
                  wd.magGroup.visible = false;
                } else {
                  const p = Math.min(1, (t - 0.40) / 0.45);
                  wd.magGroup.visible = true;
                  wd.magGroup.position.z = baseZ + (1 - p) * 0.45;
                }
              }
              armL.rotation.set(-0.82 - Math.sin(t * Math.PI) * 0.35, -0.45, -0.14);
              elbowL.rotation.set(-0.55 - Math.sin(t * Math.PI) * 0.38, 0, -0.12);
              armR.rotation.set(-0.72, 0.22, 0.08);
              elbowR.rotation.set(-0.78, 0, 0);
            } else {
              // AK-74M / SS2-V4 / SAIGA-12 / AS VAL / PPSH-41 / SVD / KSVK / MAKAROV TACTICAL MAG SWAP + RACK!
              const tilt = Math.sin(t * Math.PI);
              const lockBump = (t >= 0.72 && t <= 0.80) ? Math.sin(((t - 0.72) / 0.08) * Math.PI) * 0.055 : 0;
              if (wd.gunBody) {
                wd.gunBody.rotation.set(0.14 * tilt - lockBump, -0.12 * tilt, 0.38 * tilt);
                wd.gunBody.position.y = lockBump * 0.45;
              }
              const baseMagY = wd.magRestPos ? wd.magRestPos.y : ((wid === "makarov" || wid === "ppsh41") ? 0 : -0.01);
              if (wd.magGroup) {
                if (t < 0.34) {
                  const p = t / 0.34;
                  wd.magGroup.position.y = baseMagY - p * 0.32;
                  wd.magGroup.rotation.x = p * 0.34;
                } else if (t < 0.50) {
                  wd.magGroup.visible = false;
                } else if (t < 0.76) {
                  const p = (t - 0.50) / 0.26;
                  wd.magGroup.visible = true;
                  wd.magGroup.position.y = baseMagY - (1 - p) * 0.32;
                  wd.magGroup.rotation.x = (1 - p) * 0.26;
                }
              }
              if (t >= 0.78) {
                const p = (t - 0.78) / 0.22;
                const rack = Math.sin(p * Math.PI);
                if (wd.boltGroup) wd.boltGroup.position.z = (wd.boltRestPos ? wd.boltRestPos.z : 0) - rack * 0.11;
                if (wd.slideGroup) wd.slideGroup.position.z = (wd.slideRestPos ? wd.slideRestPos.z : 0) - rack * 0.055;
              }
              // Smooth 3-phase support-arm choreography: strip mag -> grab from belt pouch -> slam in & rack charging handle!
              if (t < 0.34) {
                const p = t / 0.34;
                armL.rotation.set(-0.62 + p * 0.48, -0.48 + p * 0.18, -0.14);
                elbowL.rotation.set(-0.88 + p * 0.42, 0, -0.16);
              } else if (t < 0.54) {
                const p = (t - 0.34) / 0.20;
                armL.rotation.set(-0.14 - p * 0.28, -0.30 - p * 0.16, -0.18);
                elbowL.rotation.set(-0.46 - p * 0.28, 0, -0.18);
              } else if (t < 0.78) {
                const p = (t - 0.54) / 0.24;
                armL.rotation.set(-0.42 - p * 0.30, -0.46 - p * 0.08, -0.14);
                elbowL.rotation.set(-0.74 - p * 0.26, 0, -0.16);
              } else {
                const p = (t - 0.78) / 0.22;
                const rack = Math.sin(p * Math.PI);
                armL.rotation.set(-0.72 + rack * 0.18, -0.54, -0.12);
                elbowL.rotation.set(-0.96 - rack * 0.22, 0, -0.16);
              }
              armR.rotation.set(-0.46 - lockBump * 0.8, 0.20, 0.10 * tilt);
              elbowR.rotation.set(-1.02, 0, 0);
            }
          } else if (boltFrac > 0) {
            // 2. POST-SHOT BOLT-ACTION CYCLE / SLIDE BLOWBACK + SPINNING BRASS EJECTION!
            const b = Math.max(0, Math.min(1, boltFrac));
            const wid = wd.weaponId || equippedWid;
            if (wid === "mosin" && wd.boltGroup) {
              const baseBoltZ = wd.boltRestPos ? wd.boltRestPos.z : 0.11;
              let rot = 0, back = 0;
              if (b < 0.22) { rot = -(b / 0.22) * 1.45; }
              else if (b < 0.52) { rot = -1.45; back = ((b - 0.22) / 0.30) * 0.135; }
              else if (b < 0.80) { rot = -1.45; back = (1 - (b - 0.52) / 0.28) * 0.135; }
              else { rot = -(1 - (b - 0.80) / 0.20) * 1.45; }
              wd.boltGroup.rotation.z = rot;
              wd.boltGroup.position.z = baseBoltZ - back;
              if (wd.gunBody) wd.gunBody.rotation.z = Math.sin(b * Math.PI) * 0.18;
              armR.rotation.x += Math.sin(b * Math.PI) * 0.16;
              if (wd.ejectCasing && b > 0.34 && b < 0.96) {
                const ep = (b - 0.34) / 0.62;
                const eo = wd.ejectOrigin || [-0.03, 0.07, 0.10];
                wd.ejectCasing.visible = true;
                wd.ejectCasing.position.set(eo[0] - ep * 0.42, eo[1] + ep * 0.26 - ep * ep * 0.52, eo[2] - ep * 0.16);
                wd.ejectCasing.rotation.set(ep * 11, ep * 7, ep * 14);
              }
            } else {
              const kick = Math.sin(Math.min(1, b * 2.5) * Math.PI);
              if (wd.slideGroup) wd.slideGroup.position.z = (wd.slideRestPos ? wd.slideRestPos.z : 0) - kick * 0.052;
              if (wd.boltGroup) wd.boltGroup.position.z = (wd.boltRestPos ? wd.boltRestPos.z : 0) - kick * 0.095;
            }
          }

          // Brass casing ejection arc for semi/auto guns (out right port = -X, PKM left = +X)!
          if (wd.ejectCasing && wd.weaponId !== "mosin" && wd.weaponId !== "toz34" && root.userData.ejectTimer > 0) {
            const ep = 1.0 - (root.userData.ejectTimer / 0.42);
            const eo = wd.ejectOrigin || [-0.03, 0.07, 0.14];
            const dirX = wd.weaponId === "pkm" ? 1 : -1;
            wd.ejectCasing.visible = true;
            wd.ejectCasing.position.set(eo[0] + dirX * ep * 0.46, eo[1] + ep * 0.24 - ep * ep * 0.54, eo[2] - ep * 0.14);
            wd.ejectCasing.rotation.set(ep * 13, ep * 9, ep * 16);
          }
        } else if (mb > 0.015) {
          const armAmp = (0.56 + sb * 0.46) * mb;
          const sw = Math.sin(walkPhase) * armAmp;
          // Natural counter-swinging shoulders + bent elbows (more bent when sprinting or swinging forward!)
          armL.rotation.set(-sw * (0.85 + sb * 0.25) - sb * 0.12, 0, -0.06 - sb * 0.05);
          armR.rotation.set( sw * (0.85 + sb * 0.25) - sb * 0.12, 0,  0.06 + sb * 0.05);
          const ebBase = (0.24 + sb * 0.78) * mb;
          elbowL.rotation.set(-(ebBase + Math.max(0, -Math.sin(walkPhase - 0.35)) * (0.28 + sb * 0.22) * mb), 0, 0);
          elbowR.rotation.set(-(ebBase + Math.max(0,  Math.sin(walkPhase - 0.35)) * (0.28 + sb * 0.22) * mb), 0, 0);
        } else {
          const breath = Math.sin(now * 2.3);
          armL.rotation.set(breath * 0.035, 0, -0.07);
          armR.rotation.set(-breath * 0.035, 0,  0.07);
          elbowL.rotation.set(-0.10 - breath * 0.02, 0, 0);
          elbowR.rotation.set(-0.10 - breath * 0.02, 0, 0);
        }

        // Handheld Flashlight Pose (when flashlight is ON and hands are free)
        const showFlashlight = !!(ex.flashlightOn && !carrying && !repairing && !parachuting && !emoteActive && !currentWeaponMesh);
        flashlight.visible = showFlashlight;
        if (showFlashlight) {
          armR.rotation.set(-0.62 - aimPitch * 0.72, 0.06, 0.05);
          elbowR.rotation.set(-0.88 - aimPitch * 0.28, 0, 0);
        }

        // Optional remote/local emote pose override
        if (emoteActive) {
          elbowL.rotation.set(0, 0, 0);
          elbowR.rotation.set(0, 0, 0);
          const tE = now * 12.0;
          if (ex.emote === "wave") {
            armR.rotation.set(-2.68, 0, 0.35 + Math.sin(tE * 1.6) * 0.42);
            torsoPiv.rotation.z = -0.08 + Math.sin(tE * 0.8) * 0.05;
            headPiv.rotation.z = 0.10;
          } else if (ex.emote === "salute") {
            // Crisp bent-elbow military forehead salute (elbow out to right, hand snaps right to right brow!)
            armR.rotation.set(-0.32, 0.0, -1.65);
            elbowR.rotation.set(0.0, 0.0, -2.35);
            armL.rotation.set(0.04, 0.0, -0.04);
            torsoPiv.rotation.x = -0.03;
          } else if (ex.emote === "squat") {
            pelvis.position.y = 0.42;
            legL.rotation.x = -1.08; legR.rotation.x = -1.08;
            kneeL.rotation.x = 1.65; kneeR.rotation.x = 1.65;
            armL.rotation.set(-0.55, -0.22, -0.10); elbowL.rotation.set(-0.45, 0, 0);
            armR.rotation.set(-0.55,  0.22,  0.10); elbowR.rotation.set(-0.45, 0, 0);
          } else if (ex.emote === "dance") {
            // ICONIC KAZACHOK COSSACK SQUAT-KICK DANCE! Proper inward-folded arms across chest + crisp alternating kicks!
            const beat = tE * 0.56;
            const kick = Math.sin(beat);
            const hop  = Math.abs(Math.sin(beat));
            pelvis.position.y = 0.46 + hop * 0.13;
            // Alternating straight kick out front + deep crouch bend on supporting knee!
            const lOut = Math.max(0, kick);
            const rOut = Math.max(0, -kick);
            legL.rotation.x  = -0.95 - lOut * 0.62;
            kneeL.rotation.x = 1.55 * (1 - lOut) + 0.08 * lOut;
            legR.rotation.x  = -0.95 - rOut * 0.62;
            kneeR.rotation.x = 1.55 * (1 - rOut) + 0.08 * rOut;
            // Arms folded INWARD across chest (negative Z/Y for +X left arm, positive Z/Y for -X right arm!)
            armL.rotation.set(-1.12 + hop * 0.08, -0.34, -0.18);
            elbowL.rotation.set(-0.18, 0, -1.38);
            armR.rotation.set(-1.22 + hop * 0.08,  0.34,  0.18);
            elbowR.rotation.set(-0.18, 0,  1.38);
            torsoPiv.rotation.x = 0.06 - hop * 0.04;
            torsoPiv.rotation.y = kick * 0.20;
            torsoPiv.rotation.z = -kick * 0.07;
          } else if (ex.emote === "kick") {
            const kArc = Math.sin(Math.min(1, (0.78 - (ex.emoteTimer || 0.35)) / 0.36) * Math.PI);
            legR.rotation.x = -kArc * 1.55;
            kneeR.rotation.x = (1 - kArc) * 0.25;
            torsoPiv.rotation.x = -kArc * 0.24;
            armL.rotation.x = kArc * 0.55; armR.rotation.x = -kArc * 0.45;
          } else if (ex.emote === "67") {
            // Iconic "6-7" alternating palms-up balancing gesture (#67)!
            const bob = Math.sin(tE * 0.68);
            armL.rotation.set(-0.78 + bob * 0.36, -0.18, 0.24);
            elbowL.rotation.set(-0.85 - bob * 0.22, 0, 0);
            armR.rotation.set(-0.78 - bob * 0.36,  0.18, -0.24);
            elbowR.rotation.set(-0.85 + bob * 0.22, 0, 0);
            torsoPiv.rotation.z = -bob * 0.08;
            headPiv.rotation.z = bob * 0.10;
          } else if (ex.emote === "clap") {
            const c = Math.abs(Math.sin(tE * 0.95));
            armL.rotation.set(-1.05, -0.45 + c * 0.32, -0.15);
            elbowL.rotation.set(-0.75, 0, -0.35 + c * 0.25);
            armR.rotation.set(-1.05,  0.45 - c * 0.32,  0.15);
            elbowR.rotation.set(-0.75, 0,  0.35 - c * 0.25);
            headPiv.rotation.x = Math.sin(tE * 0.95) * 0.08;
          } else if (ex.emote === "thumbs_up") {
            armR.rotation.set(-1.35, 0.18, 0.12);
            elbowR.rotation.set(-0.45, 0, 0);
            armL.rotation.set(0.08, 0, -0.15);
            torsoPiv.rotation.y = -0.14;
            headPiv.rotation.y = 0.14;
          } else if (ex.emote === "bow") {
            torsoPiv.rotation.x = 0.72;
            headPiv.rotation.x = 0.22;
            armR.rotation.set(-0.85, 0.55, 0.25);
            elbowR.rotation.set(-0.65, 0, 0);
            armL.rotation.set(0.32, 0, -0.35);
          } else if (ex.emote === "shrug") {
            armL.rotation.set(-0.55, -0.25, -0.68);
            elbowL.rotation.set(-0.95, 0, 0.28);
            armR.rotation.set(-0.55,  0.25,  0.68);
            elbowR.rotation.set(-0.95, 0, -0.28);
            headPiv.rotation.z = 0.22;
          } else if (ex.emote === "dj_pump") {
            const p = Math.sin(tE * 0.95);
            pelvis.position.y = 0.72 + Math.abs(p) * 0.07;
            legL.rotation.x = -0.18 + Math.abs(p) * 0.14; kneeL.rotation.x = 0.36 - Math.abs(p) * 0.28;
            legR.rotation.x = -0.18 + Math.abs(p) * 0.14; kneeR.rotation.x = 0.36 - Math.abs(p) * 0.28;
            armR.rotation.set(-2.45 + p * 0.45, 0.12, 0.18);
            elbowR.rotation.set(-0.35 + p * 0.25, 0, 0);
            armL.rotation.set(-1.25, -0.25, -0.45);
            elbowL.rotation.set(-1.35, 0, 0); // hand on headphones!
            headPiv.rotation.x = p * 0.18;
          } else if (ex.emote === "disco") {
            const d = Math.sin(tE * 0.58);
            const up = d >= 0;
            pelvis.position.y = 0.75 + Math.abs(d) * 0.05;
            torsoPiv.rotation.z = d * 0.18;
            armR.rotation.set(up ? -2.65 : -0.35, 0.25, up ? 0.48 : -0.42);
            elbowR.rotation.set(up ? -0.12 : -0.30, 0, 0);
            armL.rotation.set(-0.25, -0.20, -0.55);
            elbowL.rotation.set(-0.95, 0, 0.35);
            legL.rotation.x = d * 0.22; legR.rotation.x = -d * 0.22;
          } else if (ex.emote === "robot") {
            const step = Math.floor(now * 4.5) % 4;
            torsoPiv.rotation.y = (step === 1 ? 0.28 : (step === 3 ? -0.28 : 0));
            headPiv.rotation.y  = (step === 0 ? 0.35 : (step === 2 ? -0.35 : 0));
            armL.rotation.set(step % 2 === 0 ? -1.45 : -0.45, 0, -0.25);
            elbowL.rotation.set(step % 2 === 0 ? -1.25 : -0.15, 0, 0);
            armR.rotation.set(step % 2 === 1 ? -1.45 : -0.45, 0,  0.25);
            elbowR.rotation.set(step % 2 === 1 ? -1.25 : -0.15, 0, 0);
          } else if (ex.emote === "floss") {
            const fl = Math.sin(tE * 1.15);
            pelvis.position.x = fl * 0.12;
            torsoPiv.rotation.z = -fl * 0.16;
            armL.rotation.set(fl > 0 ? -0.45 : 0.45, 0, -0.35 - fl * 0.55);
            armR.rotation.set(fl > 0 ? 0.45 : -0.45, 0,  0.35 - fl * 0.55);
          } else if (ex.emote === "moonwalk") {
            const mw = Math.sin(tE * 0.65);
            torsoPiv.rotation.x = 0.16;
            legL.rotation.x = mw * 0.55; kneeL.rotation.x = Math.max(0, -mw) * 0.72;
            legR.rotation.x = -mw * 0.55; kneeR.rotation.x = Math.max(0, mw) * 0.72;
            armL.rotation.set(-0.45 - mw * 0.35, 0, -0.18); elbowL.rotation.set(-0.65, 0, 0);
            armR.rotation.set(-0.45 + mw * 0.35, 0,  0.18); elbowR.rotation.set(-0.65, 0, 0);
            headPiv.rotation.x = -0.12;
          } else if (ex.emote === "sit_ground") {
            pelvis.position.set(0, 0.20, 0);
            torsoPiv.rotation.set(-0.08, 0, 0);
            legL.rotation.set(-1.38, -0.45, -0.35); kneeL.rotation.x = 1.48;
            legR.rotation.set(-1.38,  0.45,  0.35); kneeR.rotation.x = 1.48;
            armL.rotation.set(-0.42, 0, -0.24); elbowL.rotation.set(-0.55, 0, 0);
            armR.rotation.set(-0.42, 0,  0.24); elbowR.rotation.set(-0.55, 0, 0);
          } else if (ex.emote === "sunbathe") {
            pelvis.position.set(0, 0.18, 0);
            pelvis.rotation.set(-1.25, 0, 0);
            torsoPiv.rotation.set(0.18, 0, 0);
            legL.rotation.set(-0.22, 0, -0.12); kneeL.rotation.x = 0.55;
            legR.rotation.set(-0.08, 0,  0.12); kneeR.rotation.x = 0.15;
            armL.rotation.set(-2.35, 0, -0.65); elbowL.rotation.set(-1.45, 0, 0);
            armR.rotation.set(-2.35, 0,  0.65); elbowR.rotation.set(-1.45, 0, 0);
          } else if (ex.emote === "air_guitar") {
            const strum = Math.sin(tE * 1.45);
            pelvis.position.y = 0.72 + Math.abs(Math.sin(tE * 0.5)) * 0.04;
            torsoPiv.rotation.set(0.14, 0.25, -0.12);
            headPiv.rotation.x = Math.sin(tE * 0.72) * 0.26;
            armL.rotation.set(-1.05, -0.35, -0.25); elbowL.rotation.set(-0.55, 0, 0);
            armR.rotation.set(-0.78 + strum * 0.28, 0.42, 0.18); elbowR.rotation.set(-0.95 + strum * 0.25, 0, 0);
            legL.rotation.x = -0.22; kneeL.rotation.x = 0.44;
            legR.rotation.x = -0.14; kneeR.rotation.x = 0.28;
          } else if (ex.emote === "selfie") {
            torsoPiv.rotation.set(0, -0.25, 0.08);
            headPiv.rotation.set(-0.08, 0.28, -0.16);
            armL.rotation.set(-1.68, -0.18, -0.25); elbowL.rotation.set(-0.22, 0, 0);
            armR.rotation.set(-1.15, 0.22, 0.42); elbowR.rotation.set(-1.15, 0, 0);
          } else if (ex.emote === "meditate") {
            pelvis.position.set(0, 0.58 + Math.sin(now * 2.6) * 0.11, 0);
            torsoPiv.rotation.set(0, 0, 0);
            headPiv.rotation.set(0.08, 0, 0);
            legL.rotation.set(-1.35, -0.55, -0.45); kneeL.rotation.x = 1.65;
            legR.rotation.set(-1.35,  0.55,  0.45); kneeR.rotation.x = 1.65;
            armL.rotation.set(-0.55, -0.25, -0.45); elbowL.rotation.set(-0.95, 0, 0.35);
            armR.rotation.set(-0.55,  0.25,  0.45); elbowR.rotation.set(-0.95, 0, -0.35);
          } else if (ex.emote === "cheers") {
            const clink = Math.sin(tE * 0.55);
            armR.rotation.set(-1.85 + clink * 0.18, 0.20, 0.15);
            elbowR.rotation.set(-0.55, 0, 0);
            armL.rotation.set(-0.18, 0, -0.18);
            headPiv.rotation.x = clink * 0.12;
          } else if (ex.emote === "victory") {
            const hop = Math.abs(Math.sin(tE * 0.72));
            pelvis.position.y = 0.78 + hop * 0.34;
            armL.rotation.set(-2.85, 0, -0.35 - hop * 0.25);
            armR.rotation.set(-2.85, 0,  0.35 + hop * 0.25);
            legL.rotation.x = -hop * 0.45; kneeL.rotation.x = hop * 0.75;
            legR.rotation.x = -hop * 0.45; kneeR.rotation.x = hop * 0.75;
          } else if (ex.emote === "flex") {
            const p = Math.sin(tE * 0.6) * 0.08;
            torsoPiv.rotation.x = -0.10;
            armL.rotation.set(-0.25, 0, -1.52 + p); elbowL.rotation.set(0, 0, 1.95);
            armR.rotation.set(-0.25, 0,  1.52 - p); elbowR.rotation.set(0, 0, -1.95);
          } else if (ex.emote === "facepalm") {
            torsoPiv.rotation.x = 0.10;
            headPiv.rotation.set(0.24, Math.sin(tE * 0.55) * 0.24, 0);
            armR.rotation.set(-1.85, 0.35, -0.15);
            elbowR.rotation.set(-1.35, 0, 0);
          }
        }

        // RP Life Poses: Sitting, Sleeping & Cooking Animations!
        if (ex && ex.isSleeping) {
          const slp = Math.sin(now * 1.6);
          pelvis.position.set(0, 0.22, 0);
          pelvis.rotation.set(-Math.PI * 0.5, 0, 0);
          torsoPiv.rotation.set(slp * 0.025, 0, 0);
          headPiv.rotation.set(0.12, 0.18, 0.14);
          legL.rotation.set(0.06, 0, -0.05);
          legR.rotation.set(0.10, 0,  0.06);
          kneeL.rotation.x = 0.12;
          kneeR.rotation.x = 0.18;
          armL.rotation.set(-0.22, 0, -0.18);
          elbowL.rotation.set(-0.55, 0, 0);
          armR.rotation.set(-0.28, 0,  0.18);
          elbowR.rotation.set(-0.65, 0, 0);
          if (tag) tag.position.y = 0.95 * hScale;
        } else if (ex && ex.isSitting) {
          const brS = Math.sin(now * 1.9);
          // Butt rests flush on seat cushion (playerFoot.y = cushion top), shifted forward so legs hang naturally over the front edge!
          pelvis.position.set(0, 0.08, 0.24);
          pelvis.rotation.set(0, 0, 0);
          torsoPiv.rotation.set(-0.08 + brS * 0.02, 0, 0);
          headPiv.rotation.set(0.04, Math.sin(now * 0.7) * 0.12, 0);
          legL.rotation.set(-1.52, 0, -0.06);
          legR.rotation.set(-1.52, 0,  0.06);
          kneeL.rotation.x = 1.52;
          kneeR.rotation.x = 1.52;
          if (!currentWeaponMesh) {
            armL.rotation.set(-0.46, -0.14, -0.10);
            elbowL.rotation.set(-0.74, 0, 0);
            armR.rotation.set(-0.46,  0.14,  0.10);
            elbowR.rotation.set(-0.74, 0, 0);
          }
          if (tag) tag.position.y = 1.24 * hScale;
        } else if (ex && ex.isCooking && !currentWeaponMesh) {
          const stir = now * 9.5;
          torsoPiv.rotation.set(0.12, Math.sin(stir * 0.5) * 0.10, 0);
          headPiv.rotation.set(0.26, Math.sin(stir * 0.5) * 0.08, 0);
          armR.rotation.set(-0.88 + Math.sin(stir) * 0.14, 0.15 + Math.cos(stir) * 0.16, 0.08);
          elbowR.rotation.set(-0.78 + Math.cos(stir) * 0.14, 0, 0);
          armL.rotation.set(-0.72 + Math.sin(stir * 0.5) * 0.10, -0.22, -0.10);
          elbowL.rotation.set(-0.84, 0, 0);
        }

        heldCrate.visible = !!carrying && !emoteActive;
        wrench.visible = !!repairing && !emoteActive;
      }
    };
    return root;
  },
};

// Keep backward-compatible alias on KK.VehicleBuilder so all existing callers work seamlessly
if (KK.VehicleBuilder) {
  KK.VehicleBuilder.buildHumanAvatar = function(callsign, jacketColor, charProfile, opts) {
    return KK.AvatarBuilder.buildHumanAvatar.call(KK.VehicleBuilder, callsign, jacketColor, charProfile, opts);
  };
}
