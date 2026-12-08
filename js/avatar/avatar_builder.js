// ============================================================================
// KRASNO-KAMENKA — MODULAR 3D HUMAN AVATAR BUILDER, UNIFORMS & ANIMATION
// Extracted from builder_core.js for clean modular expansion!
// ============================================================================
window.KK = window.KK || {};

KK.AvatarBuilder = {
  buildHumanAvatar(callsign = "DRIVER", jacketColor = 0xd96b27, charProfile = null, opts = null) {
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

    const defTopPat = isFem ? "f_top_wave" : "m_top_racer";
    const defBotPat = isFem ? "f_bot_denim" : "m_bot_cargo";
    const matSkin  = new THREE.MeshStandardMaterial({ color: prof.skinColor || "#e3b38a", roughness: 0.76 });
    const matShirt = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: KK.VehicleBuilder.createClothingPatternTexture("shirt", prof.shirtPattern || defTopPat, prof.shirtColor || "#d96b27"),
      roughness: 0.82
    });
    const matPants = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: KK.VehicleBuilder.createClothingPatternTexture("pants", prof.pantsPattern || defBotPat, prof.pantsColor || "#26323e"),
      roughness: 0.90
    });
    const matHair  = new THREE.MeshStandardMaterial({ color: prof.hairColor || "#2b211a", roughness: 0.84 });
    const matBoot  = new THREE.MeshStandardMaterial({ color: 0x1b1815, roughness: 0.92 });
    // v19.6 LIT MeshStandardMaterial on face so faces react naturally to day/night lighting & NEVER glow at night!
    const matFace  = new THREE.MeshStandardMaterial({
      map: KK.VehicleBuilder.createCharacterFaceTexture(prof.faceId || (isFem ? "f_confident" : "m_smirk"), prof.skinColor || "#e3b38a"),
      roughness: 0.74,
      metalness: 0.02
    });
    const thermalMats = [matSkin, matShirt, matPants, matFace];

    // HIERARCHICAL PELVIS + TORSO SILHOUETTE (Male = Trapezoid Broad Shoulders; Female = Sculpted Hourglass!)
    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.78, 0);
    bodyGrp.add(pelvis);

    const torsoPiv = new THREE.Group();
    torsoPiv.position.set(0, 0.04, 0);
    pelvis.add(torsoPiv);

    if (isFem) {
      // Female Hourglass Silhouette: Flared Hips + Tapered Waist + Contoured Upper Chest!
      // Rotate CylinderGeometry by PI so texture center (u=0.5) faces +Z front instead of -Z back!
      const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.23, 0.22, 8), matPants);
      hips.scale.set(1.18, 1, 0.78); hips.position.y = 0.04; hips.rotation.y = Math.PI; hips.castShadow = true; pelvis.add(hips);
      const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.16, 0.24, 8), matShirt);
      waist.scale.set(1.12, 1, 0.74); waist.position.y = 0.22; waist.rotation.y = Math.PI; waist.castShadow = true; torsoPiv.add(waist);
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.145, 0.28, 8), matShirt);
      chest.scale.set(1.14, 1, 0.80); chest.position.y = 0.46; chest.rotation.y = Math.PI; chest.castShadow = true; torsoPiv.add(chest);
    } else {
      // Male Trapezoid Silhouette: Broad Athletic Shoulders Tapering Cleanly Down to Waist!
      const hips = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.24), matPants);
      hips.position.y = 0.02; hips.castShadow = true; pelvis.add(hips);
      const torsoMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.21, 0.62, 6), matShirt);
      torsoMesh.scale.set(1.06, 1, 0.68);
      torsoMesh.position.y = 0.34; torsoMesh.rotation.y = Math.PI; torsoMesh.castShadow = true; torsoPiv.add(torsoMesh);
    }

    // Neck + Head w/ 2D Art Facial Expression on +Z Front Face!
    const headPiv = new THREE.Group();
    headPiv.position.set(0, 0.68, 0);
    torsoPiv.add(headPiv);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.10, 8), matSkin);
    neck.position.y = 0.02; headPiv.add(neck);
    const headMats = [matSkin, matSkin, matSkin, matSkin, matFace, matSkin];
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.30, 0.29), headMats);
    head.position.y = 0.19; head.castShadow = true; headPiv.add(head);

    // Gender-Styled Hair!
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.32), matHair);
    hairTop.position.set(0, 0.33, -0.01); headPiv.add(hairTop);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.31, isFem ? 0.44 : 0.22, 0.10), matHair);
    hairBack.position.set(0, isFem ? 0.14 : 0.22, -0.14); headPiv.add(hairBack);
    if (isFem) {
      for (const sx of [-0.15, 0.15]) {
        const sideLock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.30, 0.12), matHair);
        sideLock.position.set(sx, 0.16, 0.02); headPiv.add(sideLock);
      }
    }
    // Optional headwear for randomized NPCs & character flair!
    if (prof.hatStyle && prof.hatStyle !== "none") {
      const matHat = new THREE.MeshStandardMaterial({ color: prof.hatColor || "#2a323b", roughness: 0.88 });
      thermalMats.push(matHat);
      if (prof.hatStyle === "ushanka") {
        const crown = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.17, 0.35), matHat);
        crown.position.set(0, 0.37, 0); headPiv.add(crown);
        for (const sx of [-0.18, 0.18]) {
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.19, 0.14), matHat);
          flap.position.set(sx, 0.23, -0.01); headPiv.add(flap);
        }
      } else if (prof.hatStyle === "cap") {
        const dome = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.32), matHat);
        dome.position.set(0, 0.35, -0.01); headPiv.add(dome);
        const brim = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.03, 0.16), matHat);
        brim.position.set(0, 0.31, 0.19); headPiv.add(brim);
      } else if (prof.hatStyle === "beanie") {
        const knit = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.17, 8), matHat);
        knit.position.set(0, 0.38, -0.01); headPiv.add(knit);
      } else if (prof.hatStyle === "police_cap") {
        const matCrown = new THREE.MeshStandardMaterial({ color: prof.hatColor || "#0b1a2e", roughness: 0.55 });
        const matVisor = new THREE.MeshStandardMaterial({ color: 0x090c12, roughness: 0.14, metalness: 0.72 });
        const matGold  = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.25, metalness: 0.85 });
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.165, 0.11, 10), matCrown);
        crown.position.set(0, 0.38, -0.005); crown.castShadow = true; headPiv.add(crown);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.032, 10), matGold);
        band.position.set(0, 0.335, -0.005); headPiv.add(band);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.16), matVisor);
        visor.position.set(0, 0.315, 0.17); visor.rotation.x = 0.12; headPiv.add(visor);
        const crest = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.02), matGold);
        crest.position.set(0, 0.385, 0.175); headPiv.add(crest);
        thermalMats.push(matCrown);
      }
    }

    // Dedicated Police Officer Uniform Details (gold shoulder epaulets, chest badge, tie, radio & holster!)
    if (prof.isPoliceUniform) {
      const matBadge = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.22, metalness: 0.88 });
      const matTrim  = new THREE.MeshStandardMaterial({ color: 0x090f1a, roughness: 0.72, metalness: 0.25 });
      const matEpaulet = new THREE.MeshStandardMaterial({ color: prof.policeRegion === "zolotoy" ? 0xf59e0b : 0x38bdf8, roughness: 0.38, metalness: 0.65 });
      const chestZ = isFem ? 0.125 : 0.142;
      // Metallic Police Shield Badge on left chest
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.082, 0.022), matBadge);
      badge.position.set(0.095, 0.44, chestZ); torsoPiv.add(badge);
      // Nameplate on right chest
      const nameTag = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.024, 0.018), matBadge);
      nameTag.position.set(-0.095, 0.44, chestZ); torsoPiv.add(nameTag);
      // Officer Necktie
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.02), matTrim);
      tie.position.set(0, 0.44, chestZ - 0.002); torsoPiv.add(tie);
      // Shoulder Epaulets
      for (const sx of [-0.18, 0.18]) {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.065), matEpaulet);
        ep.position.set(sx, 0.635, 0); torsoPiv.add(ep);
      }
      // Shoulder Radio + Hip Holster
      const radio = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.045), matTrim);
      radio.position.set(0.16, 0.50, chestZ - 0.01); torsoPiv.add(radio);
      const holster = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.18, 0.11), matTrim);
      holster.position.set(-0.22, -0.02, 0.02); torsoPiv.add(holster);
    }

    const makeLimb = (parent, w, h, d, mat, px, py) => {
      const piv = new THREE.Group(); piv.position.set(px, py, 0);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.y = -h * 0.5; m.castShadow = true; piv.add(m); parent.add(piv);
      return piv;
    };

    const shoulderX = isFem ? 0.27 : 0.33;
    const armW = isFem ? 0.12 : 0.15;
    // Rounded shoulder caps, jacket collar & tactical belt with buckle for richer silhouette
    const shGeo = new THREE.SphereGeometry(armW * 0.62, 8, 6);
    for (const sx of [-shoulderX + 0.01, shoulderX - 0.01]) {
      const shCap = new THREE.Mesh(shGeo, matShirt);
      shCap.position.set(sx, 0.56, 0); shCap.castShadow = true; shCap.receiveShadow = true;
      torsoPiv.add(shCap);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.065, 10), matShirt);
    collar.position.set(0, 0.64, 0); collar.castShadow = true; torsoPiv.add(collar);
    const matBelt = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.78, metalness: 0.15 });
    const matBuckle = new THREE.MeshStandardMaterial({ color: 0xc8a951, roughness: 0.32, metalness: 0.78 });
    const belt = new THREE.Mesh(new THREE.BoxGeometry(isFem ? 0.35 : 0.44, 0.065, isFem ? 0.23 : 0.27), matBelt);
    belt.position.set(0, 0.03, 0); belt.castShadow = true; torsoPiv.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.072, 0.03), matBuckle);
    buckle.position.set(0, 0.03, (isFem ? 0.12 : 0.14)); torsoPiv.add(buckle);

    // v29.6 6-Tier Dynamic Body Armor Overshirts / Tactical Rigs (lazy-built per tier!)
    const armorVest = new THREE.Group();
    armorVest.visible = false;
    torsoPiv.add(armorVest);
    const _armorTierCache = {};
    let _activeArmorTier = null;
    const vestW = isFem ? 0.37 : 0.47, vestD = isFem ? 0.255 : 0.295;
    const _getOrBuildArmorTier = (tierId) => {
      const tid = (tierId && ["kevlar_light", "militsiya_tac", "ratnik_6b45", "ceramic_iv", "eod_juggernaut", "silver_exo"].includes(tierId))
        ? tierId : "militsiya_tac";
      if (_armorTierCache[tid]) return _armorTierCache[tid];
      const grp = new THREE.Group();
      const addPart = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        if (rx || ry || rz) m.rotation.set(rx, ry, rz);
        m.castShadow = true; m.receiveShadow = true;
        grp.add(m);
        return m;
      };
      if (tid === "kevlar_light") {
        // TIER I: Concealed Sleek Slate Kevlar Aramid Overshirt / Under-Vest
        const mBase  = new THREE.MeshStandardMaterial({ color: 0x3b4450, roughness: 0.88, metalness: 0.08 });
        const mTrim  = new THREE.MeshStandardMaterial({ color: 0x242a32, roughness: 0.78, metalness: 0.14 });
        addPart(vestW * 0.94, 0.38, vestD * 0.94, mBase, 0, 0.34, 0);
        for (const pz of [vestD * 0.48, -vestD * 0.48]) {
          addPart(vestW * 0.66, 0.25, 0.022, mTrim, 0, 0.35, pz);
        }
        for (const sx of [-0.115, 0.115]) {
          addPart(0.062, 0.13, vestD * 0.84, mTrim, sx, 0.57, 0);
        }
        addPart(vestW * 0.98, 0.055, vestD * 0.96, mTrim, 0, 0.17, 0); // sleek cummerbund belt
      } else if (tid === "militsiya_tac") {
        // TIER II: Militsiya Deep-Navy Patrol Tactical Vest + Reflective Stripe & Badge
        const mNavy  = new THREE.MeshStandardMaterial({ color: 0x1a2c47, roughness: 0.80, metalness: 0.16 });
        const mDark  = new THREE.MeshStandardMaterial({ color: 0x111a28, roughness: 0.72, metalness: 0.24 });
        const mStrip = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.2 });
        const mGold  = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.30, metalness: 0.78 });
        addPart(vestW, 0.42, vestD, mNavy, 0, 0.35, 0);
        for (const pz of [vestD * 0.51, -vestD * 0.51]) {
          addPart(vestW * 0.76, 0.30, 0.026, mDark, 0, 0.36, pz);
          addPart(vestW * 0.78, 0.036, 0.032, mStrip, 0, 0.43, pz); // patrol reflective stripe
        }
        addPart(0.052, 0.062, 0.024, mGold, 0.095, 0.46, vestD * 0.53); // chest shield badge
        addPart(0.048, 0.088, 0.038, mDark, -0.14, 0.51, vestD * 0.50); // shoulder radio mic
        for (const sx of [-0.125, 0.125]) addPart(0.074, 0.14, vestD * 0.88, mDark, sx, 0.59, 0);
        for (let pi = -1; pi <= 1; pi++) addPart(0.082, 0.115, 0.050, mDark, pi * 0.105, 0.21, vestD * 0.5 + 0.032);
      } else if (tid === "ratnik_6b45") {
        // TIER III: 6B45 Ratnik EMR Olive Plate Carrier + Granit-5A Plates + Shoulder Pads + Radio Whip!
        const mOlive = new THREE.MeshStandardMaterial({ color: 0x384a32, roughness: 0.84, metalness: 0.14 });
        const mPlate = new THREE.MeshStandardMaterial({ color: 0x253221, roughness: 0.72, metalness: 0.25 });
        const mMolle = new THREE.MeshStandardMaterial({ color: 0x1e261c, roughness: 0.85, metalness: 0.15 });
        addPart(vestW * 1.03, 0.44, vestD * 1.02, mOlive, 0, 0.36, 0);
        for (const pz of [vestD * 0.52, -vestD * 0.52]) {
          addPart(vestW * 0.74, 0.32, 0.038, mPlate, 0, 0.38, pz); // Granit-5A plate bag
          for (let r = 0; r < 3; r++) addPart(vestW * 0.76, 0.016, 0.044, mMolle, 0, 0.29 + r * 0.075, pz);
        }
        for (const sx of [-1, 1]) {
          addPart(0.084, 0.14, vestD * 0.90, mPlate, sx * 0.13, 0.59, 0);
          // Olive tactical shoulder pads over upper sleeves
          addPart(0.115, 0.12, 0.165, mOlive, sx * (vestW * 0.54), 0.53, 0, 0, 0, -sx * 0.18);
        }
        for (let pi = -1; pi <= 1; pi++) addPart(0.086, 0.145, 0.062, mPlate, pi * 0.108, 0.22, vestD * 0.52 + 0.035);
        // Back radio pouch + tactical whip antenna!
        addPart(0.082, 0.15, 0.065, mMolle, 0.12, 0.42, -vestD * 0.54 - 0.03);
        const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.42, 6), mMolle);
        whip.position.set(0.14, 0.68, -vestD * 0.54 - 0.03);
        whip.rotation.x = -0.14;
        grp.add(whip);
      } else if (tid === "ceramic_iv") {
        // TIER IV: Coyote-Tan & Charcoal Level-IV Ceramic Assault Rig + Side Plates + Admin Pouch + Pauldrons
        const mTan   = new THREE.MeshStandardMaterial({ color: 0x8f7a56, roughness: 0.78, metalness: 0.14 });
        const mChar  = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.60, metalness: 0.38 });
        const mGold  = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.42, metalness: 0.50 });
        addPart(vestW * 1.05, 0.45, vestD * 1.05, mTan, 0, 0.36, 0);
        for (const pz of [vestD * 0.54, -vestD * 0.54]) {
          addPart(vestW * 0.78, 0.34, 0.048, mChar, 0, 0.38, pz); // heavy boron-carbide trauma plate
        }
        for (const sx of [-1, 1]) {
          addPart(0.045, 0.24, vestD * 0.72, mChar, sx * (vestW * 0.54), 0.30, 0); // side cummerbund plates
          addPart(0.088, 0.14, vestD * 0.92, mChar, sx * 0.135, 0.60, 0);
          addPart(0.13, 0.14, 0.18, mTan, sx * (vestW * 0.56), 0.53, 0, 0, 0, -sx * 0.20); // heavy shoulder pauldrons
        }
        addPart(0.16, 0.095, 0.052, mTan, 0, 0.47, vestD * 0.55 + 0.032); // chest admin pouch
        addPart(0.085, 0.032, 0.058, mGold, 0, 0.49, vestD * 0.55 + 0.035); // unit morale patch
        for (let pi = -1; pi <= 1; pi++) addPart(0.092, 0.155, 0.072, mTan, pi * 0.112, 0.22, vestD * 0.54 + 0.04);
      } else if (tid === "eod_juggernaut") {
        // TIER V: Heavy EOD Juggernaut Blast Suit — High Ballistic Neck Collar + Layered Plates + Pauldrons + Groin Flap!
        const mEod   = new THREE.MeshStandardMaterial({ color: 0x3b4238, roughness: 0.74, metalness: 0.28 });
        const mHeavy = new THREE.MeshStandardMaterial({ color: 0x1e231d, roughness: 0.58, metalness: 0.44 });
        const mAmb   = new THREE.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0x7c2d12, emissiveIntensity: 0.25, roughness: 0.45, metalness: 0.30 });
        addPart(vestW * 1.12, 0.48, vestD * 1.14, mEod, 0, 0.36, 0);
        for (const pz of [vestD * 0.59, -vestD * 0.59]) {
          addPart(vestW * 0.86, 0.36, 0.058, mHeavy, 0, 0.38, pz);
          addPart(vestW * 0.88, 0.036, 0.064, mAmb, 0, 0.48, pz); // amber EOD blast stripe
        }
        // Iconic high wrap-around EOD ballistic blast collar!
        addPart(vestW * 0.74, 0.13, 0.048, mHeavy, 0, 0.64,  vestD * 0.48, -0.18);
        addPart(vestW * 0.78, 0.15, 0.052, mHeavy, 0, 0.65, -vestD * 0.46,  0.14);
        for (const sx of [-1, 1]) {
          addPart(0.052, 0.14, vestD * 0.82, mHeavy, sx * (vestW * 0.38), 0.64, 0);
          // Massive armored blast pauldrons
          addPart(0.16, 0.18, 0.22, mEod,   sx * (vestW * 0.60), 0.53, 0, 0, 0, -sx * 0.22);
          addPart(0.17, 0.04, 0.23, mAmb,   sx * (vestW * 0.61), 0.56, 0, 0, 0, -sx * 0.22);
        }
        // Front abdomen/groin blast flap
        addPart(vestW * 0.64, 0.16, 0.052, mHeavy, 0, 0.08, vestD * 0.56, 0.10);
      } else {
        // TIER VI: Silver Directive Exo-Plate — Faceted Titanium-Obsidian Rig + Glowing Violet Core + Dorsal Exo-Struts!
        const mExo   = new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.32, metalness: 0.74 });
        const mTi    = new THREE.MeshStandardMaterial({ color: 0x566170, roughness: 0.28, metalness: 0.82 });
        const mGlow  = new THREE.MeshBasicMaterial({ color: 0xe879f9 });
        addPart(vestW * 1.10, 0.46, vestD * 1.10, mExo, 0, 0.36, 0);
        // Angular faceted titanium chest & back cuirass
        addPart(vestW * 0.84, 0.22, 0.065, mTi,  0, 0.45,  vestD * 0.57, -0.12);
        addPart(vestW * 0.74, 0.18, 0.056, mExo, 0, 0.25,  vestD * 0.56,  0.10);
        addPart(vestW * 0.82, 0.36, 0.062, mTi,  0, 0.38, -vestD * 0.57);
        // Glowing Silver Directive magenta-violet reactor core & dorsal power spine
        addPart(0.11, 0.075, 0.072, mGlow, 0, 0.45,  vestD * 0.58);
        addPart(0.042, 0.30, 0.072, mGlow, 0, 0.38, -vestD * 0.58);
        // Twin dorsal exo-frame hydraulic struts + armored shoulder guards
        for (const sx of [-1, 1]) {
          addPart(0.058, 0.52, 0.068, mTi,  sx * 0.14, 0.40, -vestD * 0.64);
          addPart(0.044, 0.16, 0.14,  mTi,  sx * 0.14, 0.64, -vestD * 0.46, 0.35);
          addPart(0.15, 0.15, 0.21,   mExo, sx * (vestW * 0.58), 0.55, 0, 0, 0, -sx * 0.22);
          addPart(0.155, 0.028, 0.18, mGlow, sx * (vestW * 0.59), 0.59, 0, 0, 0, -sx * 0.22);
        }
      }
      grp.visible = false;
      armorVest.add(grp);
      _armorTierCache[tid] = grp;
      return grp;
    };

    // Avatar faces +Z: +X is Character LEFT, -X is Character RIGHT!
    // Articulated Left Arm + Left Elbow
    const armL = new THREE.Group(); armL.position.set(shoulderX, 0.56, 0); torsoPiv.add(armL);
    const armLUpper = new THREE.Mesh(new THREE.BoxGeometry(armW, 0.28, armW + 0.01), matShirt);
    armLUpper.position.y = -0.14; armLUpper.castShadow = true; armLUpper.receiveShadow = true; armL.add(armLUpper);
    const elbowL = new THREE.Group(); elbowL.position.y = -0.28; armL.add(elbowL);
    const armLFore = new THREE.Mesh(new THREE.BoxGeometry(armW * 0.94, 0.28, armW), matShirt);
    armLFore.position.y = -0.14; armLFore.castShadow = true; armLFore.receiveShadow = true; elbowL.add(armLFore);

    // Articulated Right Arm + Right Elbow
    const armR = new THREE.Group(); armR.position.set(-shoulderX, 0.56, 0); torsoPiv.add(armR);
    const armRUpper = new THREE.Mesh(new THREE.BoxGeometry(armW, 0.28, armW + 0.01), matShirt);
    armRUpper.position.y = -0.14; armRUpper.castShadow = true; armRUpper.receiveShadow = true; armR.add(armRUpper);
    const elbowR = new THREE.Group(); elbowR.position.y = -0.28; armR.add(elbowR);
    const armRFore = new THREE.Mesh(new THREE.BoxGeometry(armW * 0.94, 0.28, armW), matShirt);
    armRFore.position.y = -0.14; armRFore.castShadow = true; armRFore.receiveShadow = true; elbowR.add(armRFore);
    armL.rotation.order = "YXZ";
    armR.rotation.order = "YXZ";
    // Hands (mounted on elbows so they follow forearm bend!)
    const handGeo = new THREE.BoxGeometry(armW * 0.9, 0.11, armW * 0.9);
    const handL = new THREE.Mesh(handGeo, matSkin); handL.position.y = -0.30; handL.castShadow = true; elbowL.add(handL);
    const handR = new THREE.Mesh(handGeo, matSkin); handR.position.y = -0.30; handR.castShadow = true; elbowR.add(handR);

    // Articulated Legs with Knee Joints + Boots
    const legX = isFem ? 0.13 : 0.14;
    const legW = isFem ? 0.15 : 0.18;
    const makeArticulatedLeg = (lx) => {
      const hip = new THREE.Group(); hip.position.set(lx, -0.02, 0); pelvis.add(hip);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(legW, 0.36, legW + 0.02), matPants);
      thigh.position.y = -0.18; thigh.castShadow = true; thigh.receiveShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.36; hip.add(knee);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(legW * 0.92, 0.36, legW), matPants);
      shin.position.y = -0.18; shin.castShadow = true; shin.receiveShadow = true; knee.add(shin);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(legW + 0.02, 0.14, 0.27), matBoot);
      boot.position.set(0, -0.34, 0.04); boot.castShadow = true; boot.receiveShadow = true; knee.add(boot);
      return { hip, knee };
    };
    const _legL = makeArticulatedLeg( legX);
    const _legR = makeArticulatedLeg(-legX);
    const legL = _legL.hip, kneeL = _legL.knee;
    const legR = _legR.hip, kneeR = _legR.knee;

    const heldCrate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.56), new THREE.MeshStandardMaterial({ color: 0xb07c40, roughness: 0.85 }));
    heldCrate.position.set(0, 0.32, 0.48); heldCrate.visible = false; heldCrate.castShadow = true; torsoPiv.add(heldCrate);
    // Attach wrench to elbowR so it stays locked to handR!
    const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.42), new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.8, roughness: 0.3 }));
    wrench.position.set(0, -0.26, 0.18); wrench.visible = false; wrench.castShadow = true; elbowR.add(wrench);

    // Handheld Tactical LED Flashlight attached to right hand (elbowR)
    const flashlight = new THREE.Group();
    const flMatBody = new THREE.MeshStandardMaterial({ color: 0x1b2028, metalness: 0.72, roughness: 0.32 });
    const flMatRing = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.25 });
    const flMatLens = new THREE.MeshBasicMaterial({ color: 0xfff6d6 });
    const flBody = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.021, 0.20, 8), flMatBody);
    flBody.rotation.x = Math.PI * 0.5;
    flashlight.add(flBody);
    const flHead = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.025, 0.065, 10), flMatRing);
    flHead.rotation.x = Math.PI * 0.5; flHead.position.z = 0.115;
    flashlight.add(flHead);
    const flLens = new THREE.Mesh(new THREE.CircleGeometry(0.031, 10), flMatLens);
    flLens.position.z = 0.149;
    flashlight.add(flLens);
    flashlight.position.set(0, -0.33, 0.02);
    flashlight.rotation.x = Math.PI * 0.5;
    flashlight.visible = false;
    elbowR.add(flashlight);

    // v19.6 3D PARACHUTE HARNESS PACK + INFLATABLE CANOPY & SHROUD LINES (Hidden until mid-air bailout!)
    const paraPack = new THREE.Group();
    if (!(opts && opts.isNpc)) {
      const matPack  = new THREE.MeshStandardMaterial({ color: 0x3b4834, roughness: 0.85 });
      const matStrap = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.90 });
      const packBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.16), matPack);
      packBox.position.set(0, 0.36, -0.22); packBox.castShadow = true; paraPack.add(packBox);
      for (const sx of [-0.13, 0.13]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.26), matStrap);
        strap.position.set(sx, 0.36, -0.02); paraPack.add(strap);
      }
    }
    paraPack.visible = false;
    torsoPiv.add(paraPack);

    const parachuteCanopy = new THREE.Group();
    parachuteCanopy.position.set(0, 1.48, -0.04);
    if (!(opts && opts.isNpc)) {
      const matCanopyA = new THREE.MeshStandardMaterial({ color: 0xe85d04, roughness: 0.72, side: THREE.DoubleSide });
      const matCanopyB = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.74, side: THREE.DoubleSide });
      const matCanopyC = new THREE.MeshStandardMaterial({ color: 0x3d5a3b, roughness: 0.76, side: THREE.DoubleSide });
      const matCord    = new THREE.MeshStandardMaterial({ color: 0xdbe3ea, roughness: 0.85 });
      const domeY = 2.95;
      const domeR = 2.45;
      // 8-gore striped Soviet rescue parachute dome!
      const gores = 8;
      for (let i = 0; i < gores; i++) {
        const a0 = (i / gores) * Math.PI * 2;
        const gMat = (i % 4 === 0) ? matCanopyA : ((i % 2 === 0) ? matCanopyB : matCanopyC);
        const gore = new THREE.Mesh(
          new THREE.SphereGeometry(domeR, 4, 6, a0, (Math.PI * 2) / gores, 0.12, Math.PI * 0.44),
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
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, cLen, 4), matCord);
        cord.position.set((rx + tgtX) * 0.5, (ry + tgtY) * 0.5, rz * 0.5);
        cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / cLen, dy / cLen, dz / cLen));
        parachuteCanopy.add(cord);
      }
      // Apex vent cap
      const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 8), matCanopyA);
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

    // Apply Character Height & Width Proportions cleanly (0.92x true 1:1 metric scale -> 100% = 1.74m / 5'8.5"!)
    const hScale = Math.max(0.80, Math.min(1.22, Number(prof.height) || 1.0));
    const wScale = Math.max(0.78, Math.min(1.25, Number(prof.width)  || 1.0));
    bodyGrp.scale.set(wScale * 0.94, hScale * 0.92, wScale * 0.94);

    let tag = null;
    if (!(opts && opts.hideTag)) {
      tag = KK.VehicleBuilder.createNameSprite(callsign, "#ffd166");
      tag.position.set(0, 2.08 * hScale, 0); root.add(tag);
    }

    const builderRef = this;
    root.userData = {
      bodyGrp, pelvis, torsoPiv, headPiv, armL, elbowL, armR, elbowR, legL, kneeL, legR, kneeR, armorVest,
      heldCrate, wrench, weaponMount, tag, paraPack, parachuteCanopy, thermalMats,
      recoilKick: 0, muzzleTimer: 0, ejectTimer: 0,
      setEquippedWeapon(wid) {
        if (wid === currentWeaponId) return;
        currentWeaponId = wid || null;
        if (currentWeaponMesh) { weaponMount.remove(currentWeaponMesh); currentWeaponMesh = null; }
        if (wid) {
          currentWeaponMesh = builderRef._buildHandheldWeaponMesh(wid);
          weaponMount.add(currentWeaponMesh);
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
        const parachuting = !!ex.parachuting;
        const chuteOpen   = !!ex.chuteOpen;
        const reloadFrac  = ex.reloadFrac || 0;
        const boltFrac    = ex.boltFrac || 0;
        const isAiming    = !!ex.isAiming;
        const isJumping   = !!ex.isJumping;
        const isDead      = !!ex.isDead;
        const aimPitch    = Math.max(-1.05, Math.min(1.15, Number(ex.aimPitch) || 0));

        if (isDead) {
          paraPack.visible = false; parachuteCanopy.visible = false;
          heldCrate.visible = false; wrench.visible = false;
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

        root.userData.setEquippedWeapon((carrying || repairing || parachuting) ? null : equippedWid);
        const showArm = !!ex.hasArmor;
        armorVest.visible = showArm;
        if (showArm) {
          const wantTier = ex.armorTier || "militsiya_tac";
          if (_activeArmorTier !== wantTier) {
            if (_activeArmorTier && _armorTierCache[_activeArmorTier]) _armorTierCache[_activeArmorTier].visible = false;
            _getOrBuildArmorTier(wantTier).visible = true;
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

        pelvis.rotation.x = 0;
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

        // Reset weapon mount cleanly inside handR (child of elbowR at y=-0.26!) before applying firearm / reload / bolt choreography!
        weaponMount.position.set(0, -0.26, 0.08);
        weaponMount.rotation.set(Math.PI * 0.5, 0, 0);
        if (currentWeaponMesh && currentWeaponMesh.userData) {
          const wd = currentWeaponMesh.userData;
          if (wd.gunBody) { wd.gunBody.position.set(0, 0, 0); wd.gunBody.rotation.set(0, 0, 0); }
          if (wd.boltGroup) { wd.boltGroup.position.set(0, wd.weaponId === "mosin" ? 0.068 : 0, wd.weaponId === "mosin" ? 0.11 : 0); wd.boltGroup.rotation.set(0, 0, 0); }
          if (wd.slideGroup) wd.slideGroup.position.set(0, 0, 0);
          if (wd.magGroup) { wd.magGroup.position.set(wd.weaponId === "pkm" ? 0.088 : 0, wd.weaponId === "pkm" ? -0.088 : (wd.weaponId === "makarov" || wd.weaponId === "zolotoy_mg3" || wd.weaponId === "ppsh41" || wd.weaponId === "rpg7" ? 0 : -0.01), wd.weaponId === "pkm" ? 0.22 : (wd.weaponId === "ak74" || wd.weaponId === "ss2_pindad" ? 0.22 : (wd.weaponId === "saiga12" ? 0.23 : (wd.weaponId === "asval" || wd.weaponId === "svd" ? 0.21 : (wd.weaponId === "ksvk" ? -0.10 : 0))))); wd.magGroup.rotation.set(0, 0, 0); wd.magGroup.visible = true; }
          if (wd.clipGroup) wd.clipGroup.visible = false;
          if (wd.barrelHinge) wd.barrelHinge.rotation.set(0, 0, 0);
          if (wd.shellsGroup) wd.shellsGroup.visible = false;
          if (wd.topCover) wd.topCover.rotation.set(0, 0, 0);
          if (wd.ammoBelt) wd.ammoBelt.visible = true;
          if (wd.ejectCasing) wd.ejectCasing.visible = false;
        }

        if (carrying) {
          armL.rotation.set(-0.82, -0.18, -0.10); armR.rotation.set(-0.82, 0.18, 0.10);
          elbowL.rotation.set(-0.68, 0, 0); elbowR.rotation.set(-0.68, 0, 0);
        } else if (repairing) {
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
                wd.boltGroup.position.z = 0.11 - boltBack;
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
              const baseY = (wid === "pkm") ? -0.088 : 0;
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
                wd.boltGroup.position.z = -Math.sin(p * Math.PI) * 0.12;
              }
              armL.rotation.set(-0.42 - Math.sin(t * Math.PI) * 0.38, -0.52, -0.14);
              elbowL.rotation.set(-0.88 - Math.sin(t * Math.PI) * 0.32, 0, -0.18);
              armR.rotation.set(-0.36, 0.18, 0.08);
              elbowR.rotation.set(-1.12, 0, 0);
            } else if (wid === "rpg7") {
              // RPG-7 FRONT WARHEAD LOAD!
              if (wd.gunBody) wd.gunBody.rotation.set(0.28 * Math.sin(t * Math.PI), 0.12 * Math.sin(t * Math.PI), 0);
              if (wd.magGroup) {
                if (t < 0.40) {
                  wd.magGroup.visible = false;
                } else {
                  const p = Math.min(1, (t - 0.40) / 0.45);
                  wd.magGroup.visible = true;
                  wd.magGroup.position.z = (1 - p) * 0.45;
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
              const baseMagY = (wid === "makarov" || wid === "ppsh41") ? 0 : -0.01;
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
                if (wd.boltGroup) wd.boltGroup.position.z = -rack * 0.11;
                if (wd.slideGroup) wd.slideGroup.position.z = -rack * 0.055;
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
              let rot = 0, back = 0;
              if (b < 0.22) { rot = -(b / 0.22) * 1.45; }
              else if (b < 0.52) { rot = -1.45; back = ((b - 0.22) / 0.30) * 0.135; }
              else if (b < 0.80) { rot = -1.45; back = (1 - (b - 0.52) / 0.28) * 0.135; }
              else { rot = -(1 - (b - 0.80) / 0.20) * 1.45; }
              wd.boltGroup.rotation.z = rot;
              wd.boltGroup.position.z = 0.11 - back;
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
              if (wd.slideGroup) wd.slideGroup.position.z = -kick * 0.052;
              if (wd.boltGroup) wd.boltGroup.position.z = -kick * 0.095;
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
        const showFlashlight = !!(ex.flashlightOn && !carrying && !repairing && !parachuting && !currentWeaponMesh);
        flashlight.visible = showFlashlight;
        if (showFlashlight) {
          armR.rotation.set(-0.62 - aimPitch * 0.72, 0.06, 0.05);
          elbowR.rotation.set(-0.88 - aimPitch * 0.28, 0, 0);
        }

        // Optional remote/local emote pose override
        if (ex.emote && (ex.emoteTimer === undefined || ex.emoteTimer > 0)) {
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
          }
        }

        heldCrate.visible = !!carrying; wrench.visible = !!repairing;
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
