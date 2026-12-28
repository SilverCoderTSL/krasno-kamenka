// ============================================================================
// js/vehicles/builder_weapons_and_avatar.js — Character Face & Clothing Textures, Handheld Firearm Meshes & Avatar Entrypoint
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.VehicleBuilder, {
  // v32.48 SEAMLESS TRANSPARENT-READY 2D ART FACIAL EXPRESSIONS (ZERO BROWN SQUARE EDGES!)
  createCharacterFaceTexture(faceId = "m_smirk", skinHex = "#e3b38a", transparentBg = false) {
    const key = faceId + "|" + skinHex + "|" + (transparentBg ? "tr" : "bg");
    this._faceTexCache = this._faceTexCache || {};
    if (this._faceTexCache[key]) return this._faceTexCache[key];

    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    const isFem = String(faceId || "").startsWith("f_");

    // Clean flat skin base ONLY for 2D UI thumbnails; 100% transparent decal for 3D rounded heads (ZERO brown seams!)
    if (!transparentBg) {
      ctx.fillStyle = skinHex || "#e3b38a";
      ctx.fillRect(0, 0, 256, 256);
    } else {
      ctx.clearRect(0, 0, 256, 256);
    }

    if (isFem) {
      ctx.fillStyle = "rgba(235, 110, 118, 0.24)";
      ctx.beginPath(); ctx.ellipse(70, 152, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(186, 152, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Subtle clean nose accent
    ctx.strokeStyle = "rgba(75, 45, 28, 0.38)";
    ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(128, 120); ctx.lineTo(124, 146); ctx.lineTo(134, 148); ctx.stroke();

    const drawEye = (x, y, style) => {
      if (style === "wink") {
        ctx.strokeStyle = "#1a1412"; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(x, y + 4, 18, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
        return;
      }
      if (style === "half") {
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath(); ctx.ellipse(x, y + 4, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1c1816";
        ctx.beginPath(); ctx.arc(x, y + 4, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#1a1412"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(x - 22, y - 3); ctx.lineTo(x + 22, y - 3); ctx.stroke();
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(x, y, isFem ? 21 : 19, isFem ? 16 : 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isFem ? "#2b4d6e" : "#2b241e";
      ctx.beginPath(); ctx.arc(x, y + 1, isFem ? 11.5 : 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0a0c10";
      ctx.beginPath(); ctx.arc(x, y + 1, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(x - 4, y - 4, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#14100e"; ctx.lineWidth = isFem ? 6 : 5;
      ctx.beginPath(); ctx.ellipse(x, y, isFem ? 21 : 19, isFem ? 16 : 13, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      if (isFem) {
        const dir = x < 128 ? -1 : 1;
        ctx.beginPath(); ctx.moveTo(x + dir * 19, y - 5); ctx.lineTo(x + dir * 28, y - 12); ctx.stroke();
      }
    };

    // Draw Eyes & Sunglasses
    if (faceId === "f_cool" || faceId === "k_shades") {
      ctx.fillStyle = "#11161d";
      ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 5;
      for (const sx of [52, 140]) {
        ctx.beginPath(); ctx.rect(sx, 96, 64, 42); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(0, 240, 255, 0.25)";
        ctx.beginPath(); ctx.moveTo(sx + 6, 102); ctx.lineTo(sx + 28, 102); ctx.lineTo(sx + 12, 132); ctx.lineTo(sx + 6, 132); ctx.fill();
        ctx.fillStyle = "#11161d";
      }
      ctx.beginPath(); ctx.moveTo(116, 110); ctx.lineTo(140, 110); ctx.stroke();
    } else if (faceId === "f_wink") {
      drawEye(82, 116, "open");
      drawEye(174, 116, "wink");
    } else if (faceId === "m_tired" || faceId === "k_sleepy") {
      drawEye(82, 118, "half");
      drawEye(174, 118, "half");
    } else if (faceId === "k_sparkle" || faceId === "k_hype") {
      for (const ex of [82, 174]) {
        ctx.fillStyle = "#111827";
        ctx.beginPath(); ctx.ellipse(ex, 116, 19, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = faceId === "k_hype" ? "#38bdf8" : "#ec4899";
        ctx.beginPath(); ctx.arc(ex, 122, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(ex - 6, 108, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 6, 124, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(255, 115, 145, 0.34)";
      ctx.beginPath(); ctx.ellipse(60, 150, 22, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(196, 150, 22, 11, 0, 0, Math.PI * 2); ctx.fill();
    } else if (faceId === "k_starry") {
      // Bright Golden 4-Point Starry Eyes!
      for (const ex of [82, 174]) {
        ctx.fillStyle = "#111827";
        ctx.beginPath(); ctx.arc(ex, 116, 21, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 18 : 6;
          const a = (i * Math.PI) / 4;
          if (i === 0) ctx.moveTo(ex + Math.cos(a) * r, 116 + Math.sin(a) * r);
          else ctx.lineTo(ex + Math.cos(a) * r, 116 + Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
      }
    } else if (faceId === "k_blush") {
      // Wide Shy Cute Eyes + Heavy Rosy Blush Stripes!
      for (const ex of [82, 174]) {
        ctx.fillStyle = "#111827";
        ctx.beginPath(); ctx.ellipse(ex, 118, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(ex - 5, 110, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 5, 125, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(244, 63, 94, 0.36)";
      ctx.beginPath(); ctx.ellipse(58, 150, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(198, 150, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(244, 63, 94, 0.7)"; ctx.lineWidth = 3;
      for (const bx of [48, 58, 68, 188, 198, 208]) {
        ctx.beginPath(); ctx.moveTo(bx - 3, 156); ctx.lineTo(bx + 3, 144); ctx.stroke();
      }
    } else if (faceId === "k_smug_cat") {
      // Sly Half-Lidded Mischief Eyes!
      drawEye(82, 118, "half");
      drawEye(174, 118, "half");
    } else if (faceId === "k_rage") {
      // Intense Glowing Anime Rage Eyes!
      for (const ex of [82, 174]) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.ellipse(ex, 118, 22, 15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath(); ctx.arc(ex, 118, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#111827";
        ctx.beginPath(); ctx.arc(ex, 118, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (faceId === "k_pixel_cool") {
      // Crisp Retro Blocky Gamer Eyes!
      for (const ex of [64, 156]) {
        ctx.fillStyle = "#111827";
        ctx.fillRect(ex, 100, 34, 34);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(ex + 6, 106, 12, 12);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(ex + 6, 106, 6, 6);
      }
    } else if (faceId === "k_cat") {
      for (const ex of [82, 174]) {
        ctx.fillStyle = "#111827";
        ctx.beginPath(); ctx.ellipse(ex, 118, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(ex - 4, 110, 5.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(255, 120, 150, 0.36)";
      ctx.beginPath(); ctx.ellipse(58, 152, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(198, 152, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
    } else if (faceId === "k_cyborg") {
      drawEye(82, 116, "open");
      ctx.fillStyle = "#1e293b";
      ctx.beginPath(); ctx.arc(174, 116, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(174, 116, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#22d3ee";
      ctx.beginPath(); ctx.arc(174, 116, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(170, 112, 3.5, 0, Math.PI * 2); ctx.fill();
    } else {
      drawEye(82, 116, "open");
      drawEye(174, 116, "open");
    }

    // Eyebrows per expression
    ctx.strokeStyle = "#1f1712"; ctx.lineWidth = isFem ? 6 : 9; ctx.lineCap = "round";
    if (faceId === "m_grit" || faceId === "f_fierce" || faceId === "k_cyborg" || faceId === "k_rage") {
      ctx.beginPath(); ctx.moveTo(54, 80); ctx.lineTo(108, 100); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(202, 80); ctx.lineTo(148, 100); ctx.stroke();
    } else if (faceId === "m_smirk" || faceId === "f_confident" || faceId === "k_shades" || faceId === "k_smug_cat") {
      ctx.beginPath(); ctx.moveTo(58, 92); ctx.lineTo(106, 88); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(150, 90); ctx.lineTo(198, 78); ctx.stroke();
    } else if (faceId === "k_blush") {
      ctx.beginPath(); ctx.moveTo(58, 92); ctx.lineTo(104, 82); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(198, 92); ctx.lineTo(152, 82); ctx.stroke();
    } else if (faceId === "m_cheer" || faceId === "f_smile" || faceId === "f_wink" || faceId === "k_sparkle" || faceId === "k_hype" || faceId === "k_cat" || faceId === "k_starry") {
      ctx.beginPath(); ctx.arc(82, 98, 24, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
      ctx.beginPath(); ctx.arc(174, 98, 24, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(58, 90); ctx.lineTo(106, 90); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(150, 90); ctx.lineTo(198, 90); ctx.stroke();
    }

    // Mouths per expression
    ctx.strokeStyle = isFem ? "#a63a4c" : "#3a1e18"; ctx.lineWidth = 6; ctx.lineCap = "round";
    if (faceId === "m_cheer" || faceId === "k_hype" || faceId === "k_starry") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(128, 174, 34, 0.08, Math.PI - 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (faceId === "k_rage") {
      ctx.fillStyle = "#991b1b";
      ctx.beginPath(); ctx.ellipse(128, 186, 30, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(104, 170, 48, 8);
    } else if (faceId === "k_cat" || faceId === "k_smug_cat") {
      ctx.strokeStyle = "#2b1614"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(112, 176, 16, 0.15, Math.PI - 0.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(144, 176, 16, 0.1, Math.PI - 0.15); ctx.stroke();
    } else if (faceId === "k_blush") {
      ctx.beginPath(); ctx.moveTo(114, 184); ctx.quadraticCurveTo(121, 178, 128, 184); ctx.quadraticCurveTo(135, 190, 142, 184); ctx.stroke();
    } else if (faceId === "k_sparkle") {
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath(); ctx.arc(128, 174, 20, 0.05, Math.PI - 0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (faceId === "k_sleepy") {
      ctx.beginPath(); ctx.ellipse(128, 184, 10, 12, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (faceId === "f_smile" || faceId === "f_wink" || faceId === "k_pixel_cool") {
      ctx.beginPath(); ctx.arc(128, 172, 26, 0.18, Math.PI - 0.18); ctx.stroke();
    } else if (faceId === "m_smirk" || faceId === "f_confident" || faceId === "f_cool" || faceId === "k_shades" || faceId === "k_cyborg") {
      ctx.beginPath(); ctx.moveTo(102, 186); ctx.quadraticCurveTo(132, 192, 158, 176); ctx.stroke();
    } else if (faceId === "m_grit") {
      ctx.fillStyle = "#f1f5f9";
      ctx.beginPath(); ctx.rect(96, 178, 64, 18); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#3a1e18"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(96, 187); ctx.lineTo(160, 187); ctx.stroke();
    } else if (faceId === "f_fierce") {
      ctx.beginPath(); ctx.moveTo(104, 188); ctx.quadraticCurveTo(128, 178, 154, 188); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(104, 186); ctx.lineTo(152, 186); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    this._faceTexCache[key] = tex;
    return tex;
  },

  // v19.6 MUSEUM-GRADE 3D Handheld Firearm Mesh Builder (7 Detailed Articulated Weapons!)
  _buildHandheldWeaponMesh(weaponId) {
    const g = new THREE.Group();
    const gunBody = new THREE.Group();
    g.add(gunBody);

    const matWood   = new THREE.MeshStandardMaterial({ color: 0x6b3e1f, roughness: 0.72, metalness: 0.06 });
    const matWoodDk = new THREE.MeshStandardMaterial({ color: 0x4b2a14, roughness: 0.78, metalness: 0.05 });
    const matGun    = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.36, metalness: 0.78 });
    const matGunLt  = new THREE.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.32, metalness: 0.82 });
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.20, metalness: 0.92 });
    const matBrass  = new THREE.MeshStandardMaterial({ color: 0xd4a437, roughness: 0.28, metalness: 0.88 });
    const matCopper = new THREE.MeshStandardMaterial({ color: 0xb86b35, roughness: 0.30, metalness: 0.85 });
    const matPoly   = new THREE.MeshStandardMaterial({ color: 0x2a332a, roughness: 0.62, metalness: 0.14 });
    const matPlum   = new THREE.MeshStandardMaterial({ color: 0x362428, roughness: 0.56, metalness: 0.12 });
    const matBake   = new THREE.MeshStandardMaterial({ color: 0x7a3a1e, roughness: 0.48, metalness: 0.08 });
    const matRedSh  = new THREE.MeshStandardMaterial({ color: 0xb52424, roughness: 0.52, metalness: 0.10 });
    const matLens   = new THREE.MeshStandardMaterial({ color: 0x185c48, roughness: 0.12, metalness: 0.4, emissive: 0x06281e, emissiveIntensity: 0.4 });
    const matFlash  = new THREE.MeshBasicMaterial({ color: 0xffd86b });

    const parts = {
      gunBody,
      boltGroup: null,
      slideGroup: null,
      magGroup: null,
      clipGroup: null,
      clipRounds: [],
      barrelHinge: null,
      shellsGroup: null,
      topCover: null,
      ammoBelt: null
    };

    const addBox = (parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (rx || ry || rz) m.rotation.set(rx, ry, rz);
      parent.add(m);
      return m;
    };
    const addCyl = (parent, rt, rb, len, segs, mat, x, y, z, rx = Math.PI * 0.5, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, len, segs), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      parent.add(m);
      return m;
    };

    let muzzleZ = 0.98;
    let muzzleY = 0.05;
    let ejectPos = [-0.032, 0.068, 0.12];

    if (weaponId === "zolotoy_mg3") {
      muzzleZ = 1.24; muzzleY = 0.058; ejectPos = [-0.042, 0.068, 0.14];
      // Heavy stamped-steel MG-42/MG-3 receiver + Bakelite/silver-trimmed buttstock!
      addBox(gunBody, 0.058, 0.125, 0.30, matGun, 0, -0.015, -0.22, 0.06);
      addBox(gunBody, 0.062, 0.130, 0.028, matChrome, 0, -0.022, -0.37, 0.06); // steel buttplate
      addBox(gunBody, 0.044, 0.125, 0.056, matBake, 0, -0.058, 0.02, 0.20); // pistol grip
      addBox(gunBody, 0.072, 0.095, 0.38, matGun, 0, 0.050, 0.16); // chunky receiver
      // Articulated hinged top feed cover!
      const topCover = new THREE.Group();
      topCover.position.set(0, 0.098, 0.34);
      addBox(topCover, 0.076, 0.026, 0.34, matGunLt, 0, 0.008, -0.16);
      gunBody.add(topCover);
      parts.topCover = topCover;
      // Iconic long rectangular perforated MG-42/MG-3 barrel jacket + crimson racing stripe + recoil booster cone!
      addBox(gunBody, 0.062, 0.068, 0.68, matGunLt, 0, 0.056, 0.68);
      addBox(gunBody, 0.068, 0.014, 0.30, matRedSh, 0, 0.056, 0.68); // Zolotoy crimson racing stripe (fixed on shroud!)
      for (let si = 0; si < 6; si++) {
        addBox(gunBody, 0.066, 0.028, 0.055, matGun, 0, 0.056, 0.42 + si * 0.095); // cooling slots
      }
      addCyl(gunBody, 0.022, 0.022, 0.18, 8, matGun, 0, 0.058, 1.08);
      addCyl(gunBody, 0.036, 0.020, 0.12, 8, matChrome, 0, 0.058, 1.20); // flared recoil booster
      // Folded heavy bipod legs under shroud
      for (const bx of [-0.042, 0.042]) {
        addCyl(gunBody, 0.010, 0.010, 0.44, 6, matGun, bx, -0.012, 0.72);
      }
      // Charging handle
      const boltGroup = new THREE.Group();
      addBox(boltGroup, 0.038, 0.018, 0.026, matChrome, -0.052, 0.056, 0.22);
      gunBody.add(boltGroup);
      parts.boltGroup = boltGroup;
      // Visible brass 7.92mm ammo belt feeding into tray
      const ammoBelt = new THREE.Group();
      for (let i = 0; i < 5; i++) {
        addCyl(ammoBelt, 0.008, 0.008, 0.058, 6, matBrass, 0.042 + i * 0.015, 0.044 - i * 0.014, 0.22, Math.PI * 0.5, 0, 0);
      }
      gunBody.add(ammoBelt);
      parts.ammoBelt = ammoBelt;
      // Massive 250-round supersoldier twin-drum saddle magazine (drums properly oriented with flat faces forward/back along Z!)
      const magGroup = new THREE.Group();
      for (const sx of [-0.112, 0.112]) {
        addCyl(magGroup, 0.102, 0.102, 0.080, 16, matGun,   sx, -0.022, 0.22, Math.PI * 0.5, 0, 0);
        addCyl(magGroup, 0.106, 0.106, 0.014, 16, matGunLt, sx, -0.022, 0.258, Math.PI * 0.5, 0, 0); // front rim flange
        addCyl(magGroup, 0.032, 0.032, 0.090, 10, matChrome, sx, -0.022, 0.22, Math.PI * 0.5, 0, 0); // center winding hub
      }
      addBox(magGroup, 0.16, 0.036, 0.072, matGunLt, 0, 0.012, 0.22); // saddle bridge linking twin drums
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else if (weaponId === "ppsh41") {
      muzzleZ = 0.78; muzzleY = 0.052; ejectPos = [-0.028, 0.075, 0.16];
      addBox(gunBody, 0.052, 0.115, 0.30, matWood, 0, -0.025, -0.20, 0.08);
      addBox(gunBody, 0.044, 0.068, 0.14, matWoodDk, 0, -0.002, -0.02, 0.18);
      addBox(gunBody, 0.048, 0.064, 0.30, matGun, 0, 0.046, 0.18);
      addCyl(gunBody, 0.024, 0.026, 0.42, 10, matGunLt, 0, 0.052, 0.52); // perforated shroud
      for (let si = 0; si < 5; si++) {
        addBox(gunBody, 0.052, 0.016, 0.036, matGun, 0, 0.052, 0.37 + si * 0.068); // cooling slots
      }
      addCyl(gunBody, 0.011, 0.011, 0.44, 8, matGun, 0, 0.052, 0.54);
      // Articulated side bolt handle
      const boltGroup = new THREE.Group();
      addBox(boltGroup, 0.034, 0.014, 0.018, matChrome, -0.038, 0.052, 0.14);
      gunBody.add(boltGroup);
      parts.boltGroup = boltGroup;
      // Iconic 71-round circular PPSh-41 drum magazine (flat circular face properly facing forward/back along Z!)
      const magGroup = new THREE.Group();
      addBox(magGroup, 0.042, 0.048, 0.054, matGunLt, 0, 0.006, 0.28); // feed tower neck
      addCyl(magGroup, 0.098, 0.098, 0.054, 18, matGun,   0, -0.072, 0.28, Math.PI * 0.5, 0, 0);
      addCyl(magGroup, 0.102, 0.102, 0.012, 18, matGunLt, 0, -0.072, 0.304, Math.PI * 0.5, 0, 0); // stamped front lip
      addCyl(magGroup, 0.034, 0.034, 0.064, 10, matGunLt, 0, -0.072, 0.28, Math.PI * 0.5, 0, 0); // center winding hub
      addBox(magGroup, 0.018, 0.052, 0.066, matChrome, 0, -0.072, 0.28); // winding key bar
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else if (weaponId === "saiga12") {
      muzzleZ = 0.88; muzzleY = 0.056; ejectPos = [-0.030, 0.072, 0.16];
      addBox(gunBody, 0.046, 0.11, 0.28, matGun, 0, -0.018, -0.18, 0.06);
      addBox(gunBody, 0.040, 0.11, 0.055, matPoly, 0, -0.052, 0.02, 0.24);
      addBox(gunBody, 0.052, 0.076, 0.30, matGun, 0, 0.044, 0.16);
      addBox(gunBody, 0.054, 0.066, 0.28, matPoly, 0, 0.044, 0.44); // tactical handguard
      addCyl(gunBody, 0.018, 0.019, 0.50, 8, matGunLt, 0, 0.056, 0.62); // wide 12G barrel
      addBox(gunBody, 0.036, 0.042, 0.09, matGun, 0, 0.102, 0.16); // red-dot optic
      const boltGroup = new THREE.Group();
      addBox(boltGroup, 0.036, 0.014, 0.018, matChrome, -0.042, 0.052, 0.18);
      gunBody.add(boltGroup);
      parts.boltGroup = boltGroup;
      // Chunky ribbed 12-gauge rock-and-lock polymer box magazine
      const magGroup = new THREE.Group();
      magGroup.position.set(0, -0.01, 0.23);
      addBox(magGroup, 0.046, 0.032, 0.092, matGunLt, 0, -0.008, 0.002, 0.08); // reinforced magwell collar
      addBox(magGroup, 0.040, 0.195, 0.086, matPoly,  0, -0.102, 0.014, 0.11); // main 12G mag body
      for (let ri = 0; ri < 3; ri++) {
        addBox(magGroup, 0.045, 0.014, 0.089, matGun, 0, -0.055 - ri * 0.048, 0.009 + ri * 0.005, 0.11); // polymer ribs
      }
      addBox(magGroup, 0.046, 0.018, 0.094, matGunLt, 0, -0.202, 0.025, 0.11); // flared floorplate
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else if (weaponId === "asval") {
      muzzleZ = 0.90; muzzleY = 0.056; ejectPos = [-0.028, 0.070, 0.15];
      // Skeletonized folding stock
      addBox(gunBody, 0.036, 0.016, 0.28, matGunLt, 0, 0.018, -0.19);
      addBox(gunBody, 0.036, 0.016, 0.28, matGunLt, 0, -0.055, -0.19, 0.18);
      addBox(gunBody, 0.040, 0.105, 0.026, matGun, 0, -0.020, -0.33);
      addBox(gunBody, 0.038, 0.105, 0.052, matPlum, 0, -0.052, 0.02, 0.22);
      addBox(gunBody, 0.048, 0.072, 0.28, matGun, 0, 0.044, 0.15);
      addBox(gunBody, 0.048, 0.060, 0.18, matPlum, 0, 0.042, 0.36);
      // Thick matte-black integral suppressor barrel!
      addCyl(gunBody, 0.026, 0.026, 0.56, 10, matGun, 0, 0.056, 0.62);
      addCyl(gunBody, 0.020, 0.020, 0.22, 8, matGunLt, 0, 0.118, 0.16); // compact optic
      const boltGroup = new THREE.Group();
      addBox(boltGroup, 0.034, 0.014, 0.018, matChrome, -0.038, 0.052, 0.16);
      gunBody.add(boltGroup);
      parts.boltGroup = boltGroup;
      // Curved 20-rd 9x39mm waffle-ribbed plum polymer magazine
      const magGroup = new THREE.Group();
      magGroup.position.set(0, -0.01, 0.21);
      addBox(magGroup, 0.034, 0.095, 0.062, matPlum, 0, -0.048, 0.006, 0.10);
      addBox(magGroup, 0.034, 0.090, 0.060, matPlum, 0, -0.130, 0.024, 0.24);
      addBox(magGroup, 0.038, 0.012, 0.064, matGun,  0, -0.068, 0.008, 0.10); // waffle band
      addBox(magGroup, 0.038, 0.012, 0.062, matGun,  0, -0.122, 0.022, 0.24); // waffle band
      addBox(magGroup, 0.038, 0.015, 0.066, matGunLt, 0, -0.176, 0.036, 0.24); // floorplate
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else if (weaponId === "ksvk") {
      muzzleZ = 1.28; muzzleY = 0.062; ejectPos = [-0.034, 0.074, -0.05];
      // Heavy bullpup 12.7mm anti-materiel rifle!
      addBox(gunBody, 0.062, 0.125, 0.56, matPoly, 0, 0.032, 0.04);
      addBox(gunBody, 0.056, 0.092, 0.36, matGun, 0, 0.046, 0.44);
      addBox(gunBody, 0.042, 0.115, 0.055, matGun, 0, -0.055, 0.22, 0.20);
      addCyl(gunBody, 0.020, 0.024, 0.78, 8, matGunLt, 0, 0.062, 0.82); // massive .50 barrel
      addBox(gunBody, 0.056, 0.044, 0.14, matGun, 0, 0.062, 1.22); // huge baffled muzzle brake
      // Long sniper scope
      addCyl(gunBody, 0.024, 0.020, 0.36, 8, matGun, 0, 0.135, 0.24);
      addCyl(gunBody, 0.028, 0.024, 0.08, 8, matLens, 0, 0.135, 0.42);
      const boltGroup = new THREE.Group();
      addBox(boltGroup, 0.042, 0.016, 0.022, matChrome, -0.048, 0.060, -0.02);
      gunBody.add(boltGroup);
      parts.boltGroup = boltGroup;
      // Bullpup rear 5-rd 12.7mm heavy ribbed steel magazine
      const magGroup = new THREE.Group();
      magGroup.position.set(0, -0.01, -0.10);
      addBox(magGroup, 0.050, 0.028, 0.122, matGun,   0, -0.020, 0); // magwell collar
      addBox(magGroup, 0.042, 0.145, 0.112, matGunLt, 0, -0.096, 0.004, 0.05); // steel box body
      addBox(magGroup, 0.047, 0.125, 0.018, matGun,   0, -0.096, 0.032, 0.05); // vertical stamping rib
      addBox(magGroup, 0.047, 0.125, 0.018, matGun,   0, -0.096, -0.024, 0.05); // vertical stamping rib
      addBox(magGroup, 0.048, 0.018, 0.120, matGun,   0, -0.172, 0.008, 0.05); // heavy floorplate
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else if (weaponId === "rpg7") {
      muzzleZ = 0.96; muzzleY = 0.075; ejectPos = [0, 0.075, -0.62];
      // Shoulder-fired steel RPG-7V launch tube + wood heatshield + flared venturi cone + PG-7V warhead!
      addCyl(gunBody, 0.036, 0.036, 1.22, 10, matGun, 0, 0.075, 0.02);
      addCyl(gunBody, 0.044, 0.044, 0.44, 10, matWood, 0, 0.075, 0.05); // wood heatshield
      addCyl(gunBody, 0.062, 0.038, 0.24, 10, matGunLt, 0, 0.075, -0.64); // rear blast funnel
      addBox(gunBody, 0.038, 0.125, 0.052, matWoodDk, 0, -0.022, 0.24, 0.18); // front pistol grip
      addBox(gunBody, 0.034, 0.105, 0.048, matGun, 0, -0.018, 0.02, -0.12); // rear grip
      addBox(gunBody, 0.012, 0.085, 0.014, matGunLt, 0, 0.135, 0.56); // front sight post
      // Protruding 85mm PG-7V olive-drab warhead
      const magGroup = new THREE.Group();
      addCyl(magGroup, 0.068, 0.032, 0.20, 10, matPoly, 0, 0.075, 0.72);
      addCyl(magGroup, 0.014, 0.068, 0.22, 10, matPoly, 0, 0.075, 0.92);
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else if (weaponId === "igla") {
      muzzleZ = 1.06; muzzleY = 0.078; ejectPos = [0, 0.078, -0.68];
      // 9K38 Igla-S MANPADS olive-green fiberglass tube + BCU coolant sphere + gripstock + seeker ring!
      addCyl(gunBody, 0.052, 0.052, 1.56, 12, matPoly, 0, 0.078, 0.12);
      addCyl(gunBody, 0.068, 0.068, 0.14, 12, matGun, 0, 0.078, 0.94); // nose shock-absorber ring
      addCyl(gunBody, 0.064, 0.064, 0.12, 12, matGun, 0, 0.078, -0.66); // rear exhaust cap
      // Iconic under-nose Battery Coolant Unit (BCU) sphere
      const bcu = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), matGunLt);
      bcu.position.set(0, -0.005, 0.72); gunBody.add(bcu);
      // Launch gripstock & IFF optical sight
      addBox(gunBody, 0.046, 0.135, 0.085, matGun, 0, -0.028, 0.34, 0.12);
      addBox(gunBody, 0.075, 0.065, 0.16, matGunLt, 0.062, 0.105, 0.44);
      addBox(gunBody, 0.022, 0.022, 0.04, matLens, 0.062, 0.105, 0.53);

    } else if (weaponId === "makarov") {
      muzzleZ = 0.31; muzzleY = 0.052; ejectPos = [-0.024, 0.068, 0.12];
      // Lower steel frame + dust cover + rounded trigger guard + trigger + hammer
      addBox(gunBody, 0.036, 0.036, 0.24, matGun, 0, 0.020, 0.12);
      addBox(gunBody, 0.022, 0.008, 0.075, matGun, 0, -0.022, 0.125); // guard bottom
      addBox(gunBody, 0.022, 0.038, 0.009, matGun, 0, -0.004, 0.162); // guard front
      addBox(gunBody, 0.009, 0.024, 0.009, matGunLt, 0, -0.006, 0.122, 0.35); // trigger
      addBox(gunBody, 0.014, 0.024, 0.018, matGunLt, 0, 0.048, -0.005, -0.45); // hammer
      // Fixed barrel
      addCyl(gunBody, 0.011, 0.011, 0.22, 8, matChrome, 0, 0.052, 0.14);
      // Bakelite checkered wraparound grip
      addBox(gunBody, 0.044, 0.135, 0.068, matBake, 0, -0.048, 0.036, 0.22);
      addCyl(gunBody, 0.012, 0.012, 0.046, 6, matWoodDk, 0, -0.052, 0.036, 0, 0, Math.PI * 0.5);
      // Articulated reciprocating slide!
      const slideGroup = new THREE.Group();
      addBox(slideGroup, 0.044, 0.046, 0.26, matGun, 0, 0.054, 0.13);
      addBox(slideGroup, 0.012, 0.012, 0.014, matGunLt, 0, 0.080, 0.245); // front sight
      addBox(slideGroup, 0.026, 0.010, 0.012, matGunLt, 0, 0.080, 0.020); // rear sight
      for (let i = 0; i < 4; i++) addBox(slideGroup, 0.046, 0.030, 0.005, matGunLt, 0, 0.054, 0.022 + i * 0.012);
      gunBody.add(slideGroup);
      parts.slideGroup = slideGroup;
      // Removable box magazine
      const magGroup = new THREE.Group();
      addBox(magGroup, 0.028, 0.125, 0.046, matGunLt, 0, -0.055, 0.034, 0.22);
      addBox(magGroup, 0.036, 0.014, 0.058, matGun, 0, -0.118, 0.020, 0.22);
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else if (weaponId === "toz34") {
      muzzleZ = 0.94; muzzleY = 0.058; ejectPos = [0.02, 0.08, 0.14];
      // Carved walnut buttstock + pistol grip + recoil pad
      addBox(gunBody, 0.050, 0.125, 0.34, matWood, 0, -0.022, -0.22, 0.09);
      addBox(gunBody, 0.052, 0.128, 0.024, matGun, 0, -0.038, -0.39, 0.09); // buttpad
      addBox(gunBody, 0.044, 0.072, 0.16, matWoodDk, 0, 0.004, -0.02, 0.22); // wrist
      // Engraved silver steel receiver + twin triggers + tang latch
      addBox(gunBody, 0.056, 0.090, 0.17, matChrome, 0, 0.032, 0.09);
      addBox(gunBody, 0.024, 0.008, 0.095, matGun, 0, -0.028, 0.06);
      addBox(gunBody, 0.008, 0.026, 0.008, matGun, 0, -0.012, 0.072, 0.25);
      addBox(gunBody, 0.008, 0.026, 0.008, matGun, 0, -0.012, 0.048, 0.25);
      addBox(gunBody, 0.014, 0.012, 0.046, matGunLt, 0, 0.080, 0.035); // break lever
      // Articulated Break-Action Over-Under Barrels Hinge!
      const barrelHinge = new THREE.Group();
      barrelHinge.position.set(0, 0.016, 0.165);
      // Top & bottom stacked barrels + ventilated sighting rib + brass bead
      addCyl(barrelHinge, 0.019, 0.021, 0.76, 10, matGun, 0, 0.042, 0.37);
      addCyl(barrelHinge, 0.019, 0.021, 0.76, 10, matGun, 0, 0.004, 0.37);
      addBox(barrelHinge, 0.012, 0.010, 0.74, matGunLt, 0, 0.064, 0.37); // ventilated rib
      addCyl(barrelHinge, 0.005, 0.005, 0.012, 6, matBrass, 0, 0.074, 0.73, 0); // brass front bead
      // Checkered walnut forend
      addBox(barrelHinge, 0.054, 0.052, 0.28, matWood, 0, -0.008, 0.16);
      // Twin 12-Gauge Red Shells inside chambers (visible when broken open!)
      const shellsGroup = new THREE.Group();
      for (const sy of [0.042, 0.004]) {
        addCyl(shellsGroup, 0.014, 0.014, 0.068, 8, matRedSh, 0, sy, 0.015);
        addCyl(shellsGroup, 0.015, 0.015, 0.018, 8, matBrass, 0, sy, -0.018);
      }
      shellsGroup.visible = false;
      barrelHinge.add(shellsGroup);
      gunBody.add(barrelHinge);
      parts.barrelHinge = barrelHinge;
      parts.shellsGroup = shellsGroup;

    } else if (weaponId === "ak74" || weaponId === "ss2_pindad") {
      const isPindad = weaponId === "ss2_pindad";
      muzzleZ = isPindad ? 0.92 : 0.90; muzzleY = 0.052; ejectPos = [-0.036, 0.066, 0.16];
      const matRec   = isPindad ? matPoly : matGun;
      const matFurn  = isPindad ? matPoly : matPlum;
      const matGrip  = isPindad ? matGun  : matBake;
      // Stamped receiver + ribbed dust cover
      addBox(gunBody, 0.054, 0.088, 0.36, matRec, 0, 0.034, 0.10);
      addBox(gunBody, 0.048, 0.026, 0.30, matGunLt, 0, 0.082, 0.09); // dust cover
      // Stock (folding tactical for Pindad, classic solid stock for AK-74M)
      if (isPindad) {
        addBox(gunBody, 0.036, 0.024, 0.28, matGun, 0, 0.054, -0.22);
        addBox(gunBody, 0.028, 0.020, 0.27, matGun, 0, -0.012, -0.22, -0.18);
        addBox(gunBody, 0.046, 0.125, 0.032, matPoly, 0, 0.008, -0.36);
        // Picatinny rail + tactical red-dot optic!
        addBox(gunBody, 0.032, 0.016, 0.28, matGun, 0, 0.098, 0.10);
        addCyl(gunBody, 0.024, 0.024, 0.12, 10, matGun, 0, 0.128, 0.10);
        addCyl(gunBody, 0.019, 0.019, 0.012, 10, matLens, 0, 0.128, 0.162);
      } else {
        addBox(gunBody, 0.046, 0.108, 0.30, matFurn, 0, 0.002, -0.22, 0.08);
        addBox(gunBody, 0.048, 0.112, 0.020, matGun, 0, -0.010, -0.37, 0.08);
        addBox(gunBody, 0.024, 0.016, 0.042, matGunLt, 0, 0.098, 0.22); // rear tangent sight
      }
      // Pistol grip + trigger guard
      addBox(gunBody, 0.038, 0.135, 0.058, matGrip, 0, -0.058, -0.01, 0.28);
      addBox(gunBody, 0.020, 0.008, 0.075, matGun, 0, -0.028, 0.08);
      // Handguard + gas tube + barrel + sight tower + muzzle brake
      addBox(gunBody, 0.054, 0.068, 0.25, matFurn, 0, 0.044, 0.40);
      addCyl(gunBody, 0.014, 0.014, 0.26, 8, matGunLt, 0, 0.082, 0.44); // gas tube
      addCyl(gunBody, 0.016, 0.019, 0.50, 10, matGun, 0, 0.052, 0.60); // barrel
      addBox(gunBody, 0.018, 0.062, 0.032, matGun, 0, 0.078, 0.78); // front sight post
      addCyl(gunBody, 0.021, 0.020, 0.085, 8, matGunLt, 0, 0.052, 0.86); // muzzle brake / flash hider
      // Articulated reciprocating bolt carrier + charging handle (true right side = -X)!
      const boltGroup = new THREE.Group();
      addBox(boltGroup, 0.018, 0.024, 0.12, matChrome, -0.026, 0.056, 0.16);
      addBox(boltGroup, 0.042, 0.014, 0.018, matChrome, -0.048, 0.056, 0.19);
      gunBody.add(boltGroup);
      parts.boltGroup = boltGroup;
      // Removable smoothly curved 30-round banana magazine!
      const magGroup = new THREE.Group();
      magGroup.position.set(0, -0.01, 0.22);
      const magMat = isPindad ? matGunLt : matPlum;
      addBox(magGroup, 0.042, 0.026, 0.080, matGun, 0, -0.006, 0.002, 0.08); // magwell locking collar
      addBox(magGroup, 0.036, 0.088, 0.074, magMat, 0, -0.052, 0.008, 0.12); // upper curve
      addBox(magGroup, 0.036, 0.088, 0.072, magMat, 0, -0.130, 0.026, 0.26); // mid curve
      addBox(magGroup, 0.036, 0.082, 0.070, magMat, 0, -0.200, 0.054, 0.40); // lower curve
      addBox(magGroup, 0.040, 0.012, 0.074, matGun, 0, -0.092, 0.016, 0.19); // reinforcing rib
      addBox(magGroup, 0.040, 0.012, 0.072, matGun, 0, -0.165, 0.040, 0.33); // reinforcing rib
      addBox(magGroup, 0.042, 0.016, 0.078, matGun, 0, -0.242, 0.072, 0.40); // steel floorplate
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else if (weaponId === "pkm") {
      muzzleZ = 1.06; muzzleY = 0.056; ejectPos = [-0.055, 0.074, 0.18];
      // Heavy stamped receiver + skeletonized birch buttstock + pistol grip
      addBox(gunBody, 0.088, 0.115, 0.48, matGun, 0, 0.032, 0.16);
      addBox(gunBody, 0.050, 0.115, 0.30, matWood, 0, 0.004, -0.22, 0.06);
      addBox(gunBody, 0.042, 0.135, 0.060, matBake, 0, -0.065, -0.02, 0.26);
      // Heavy fluted quick-change barrel + wooden carry handle + gas tube + folded bipod + cone flash hider
      addCyl(gunBody, 0.022, 0.027, 0.64, 10, matGun, 0, 0.056, 0.70);
      addCyl(gunBody, 0.016, 0.016, 0.36, 8, matGunLt, 0, 0.010, 0.56); // gas cylinder
      addCyl(gunBody, 0.028, 0.018, 0.09, 8, matGunLt, 0, 0.056, 1.04); // cone flash hider
      addBox(gunBody, 0.020, 0.068, 0.028, matGun, 0, 0.088, 0.94); // front sight
      // Carrying handle sticking up-left
      addBox(gunBody, 0.014, 0.065, 0.014, matGunLt, -0.036, 0.110, 0.44, 0, 0, 0.35);
      addCyl(gunBody, 0.016, 0.016, 0.11, 8, matWoodDk, -0.052, 0.142, 0.48);
      // Folded twin bipod legs
      for (const sx of [-0.034, 0.034]) {
        addCyl(gunBody, 0.009, 0.009, 0.34, 6, matGunLt, sx, -0.012, 0.58);
      }
      // Articulated hinged top feed tray cover!
      const topCover = new THREE.Group();
      topCover.position.set(0, 0.092, 0.38);
      addBox(topCover, 0.084, 0.026, 0.42, matGunLt, 0, 0.008, -0.21);
      addBox(topCover, 0.028, 0.022, 0.044, matGun, 0, 0.026, -0.36); // rear sight block
      gunBody.add(topCover);
      parts.topCover = topCover;
      // Visible brass linked 7.62mm ammo belt feeding into tray!
      const ammoBelt = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        addCyl(ammoBelt, 0.008, 0.008, 0.062, 6, matBrass, 0.045 + i * 0.016, 0.040 - i * 0.016, 0.22, Math.PI * 0.5, 0, 0);
      }
      gunBody.add(ammoBelt);
      parts.ammoBelt = ammoBelt;
      // Removable 100-round olive stamped steel belt box!
      const magGroup = new THREE.Group();
      magGroup.position.set(0.088, -0.088, 0.22);
      addBox(magGroup, 0.145, 0.165, 0.125, matPoly, 0, 0, 0);
      addBox(magGroup, 0.150, 0.018, 0.130, matGunLt, 0, 0.082, 0); // steel lid
      addBox(magGroup, 0.150, 0.016, 0.130, matGun,   0, -0.078, 0); // bottom rim
      addBox(magGroup, 0.152, 0.014, 0.098, matGun,   0, 0.018, 0); // stamped side rib
      addBox(magGroup, 0.152, 0.014, 0.098, matGun,   0, -0.030, 0); // stamped side rib
      addBox(magGroup, 0.032, 0.034, 0.016, matBrass, 0.074, 0.062, 0); // feed latch
      gunBody.add(magGroup);
      parts.magGroup = magGroup;
      // Charging handle
      const boltGroup = new THREE.Group();
      addBox(boltGroup, 0.042, 0.016, 0.022, matChrome, 0.062, 0.054, 0.20);
      gunBody.add(boltGroup);
      parts.boltGroup = boltGroup;

    } else if (weaponId === "svd") {
      muzzleZ = 1.08; muzzleY = 0.052; ejectPos = [-0.034, 0.066, 0.15];
      // Iconic Dragunov skeletonized laminated thumbhole stock + leather cheek pad!
      addBox(gunBody, 0.042, 0.026, 0.34, matWood, 0, 0.048, -0.22);
      addBox(gunBody, 0.042, 0.028, 0.32, matWood, 0, -0.045, -0.21, -0.14);
      addBox(gunBody, 0.046, 0.120, 0.046, matWoodDk, 0, 0.002, -0.37); // butt end
      addBox(gunBody, 0.050, 0.044, 0.14, matGun, 0, 0.072, -0.22); // leather cheek pad
      addBox(gunBody, 0.040, 0.118, 0.052, matWood, 0, -0.042, -0.04, 0.24); // integrated grip
      // Long milled receiver + dust cover
      addBox(gunBody, 0.050, 0.084, 0.38, matGun, 0, 0.036, 0.12);
      addBox(gunBody, 0.044, 0.022, 0.30, matGunLt, 0, 0.080, 0.10);
      // Fluted ventilated wooden handguard + long barrel + slotted SVD flash hider
      addBox(gunBody, 0.052, 0.066, 0.32, matWood, 0, 0.046, 0.46);
      for (let i = 0; i < 4; i++) addBox(gunBody, 0.056, 0.012, 0.028, matGun, 0, 0.056, 0.34 + i * 0.07);
      addCyl(gunBody, 0.015, 0.019, 0.62, 10, matGun, 0, 0.052, 0.72);
      addCyl(gunBody, 0.020, 0.018, 0.095, 8, matGunLt, 0, 0.052, 1.04); // slotted flash hider
      addBox(gunBody, 0.016, 0.056, 0.028, matGun, 0, 0.076, 0.96); // front sight
      // Detailed PSO-1 Sniper Scope (offset side rail + turrets + eyecup + green objective lens!)
      addBox(gunBody, 0.014, 0.068, 0.11, matGunLt, -0.024, 0.088, 0.10);
      addCyl(gunBody, 0.022, 0.022, 0.28, 10, matGunLt, -0.008, 0.130, 0.11);
      addCyl(gunBody, 0.028, 0.022, 0.055, 10, matGun, -0.008, 0.130, 0.255); // objective bell
      addCyl(gunBody, 0.022, 0.022, 0.010, 10, matLens, -0.008, 0.130, 0.282);
      addCyl(gunBody, 0.020, 0.025, 0.070, 10, matGun, -0.008, 0.130, -0.045); // rubber eyecup
      addCyl(gunBody, 0.012, 0.012, 0.024, 8, matChrome, -0.008, 0.156, 0.11, 0); // elevation turret
      // Articulated bolt carrier (true right side = -X)
      const boltGroup = new THREE.Group();
      addBox(boltGroup, 0.016, 0.022, 0.11, matChrome, -0.026, 0.056, 0.16);
      addBox(boltGroup, 0.038, 0.012, 0.016, matChrome, -0.046, 0.056, 0.19);
      gunBody.add(boltGroup);
      parts.boltGroup = boltGroup;
      // Removable 10-round stamped steel Dragunov magazine with waffle ribs
      const magGroup = new THREE.Group();
      magGroup.position.set(0, -0.01, 0.21);
      addBox(magGroup, 0.040, 0.022, 0.098, matGun,   0, -0.006, 0.002, 0.08);
      addBox(magGroup, 0.035, 0.138, 0.094, matGunLt, 0, -0.074, 0.008, 0.12);
      addBox(magGroup, 0.040, 0.012, 0.096, matGun,   0, -0.055, 0.006, 0.12); // stamped rib
      addBox(magGroup, 0.040, 0.012, 0.096, matGun,   0, -0.098, 0.011, 0.12); // stamped rib
      addBox(magGroup, 0.042, 0.015, 0.102, matGun,   0, -0.146, 0.018, 0.12); // flared steel baseplate
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else {
      // CLASSIC MUSEUM-GRADE MOSIN-NAGANT M91/30 BOLT-ACTION SERVICE RIFLE!
      muzzleZ = 1.08; muzzleY = 0.056; ejectPos = [-0.030, 0.074, 0.10];
      // Sculpted full-length walnut stock: buttstock, steel buttplate, tapered wrist, forend, upper handguard
      addBox(gunBody, 0.048, 0.122, 0.34, matWood, 0, -0.016, -0.25, 0.07); // buttstock
      addBox(gunBody, 0.050, 0.124, 0.018, matGunLt, 0, -0.028, -0.425, 0.07); // steel buttplate
      addBox(gunBody, 0.040, 0.058, 0.16, matWoodDk, 0, 0.008, -0.03, 0.18); // straight wrist grip
      addBox(gunBody, 0.050, 0.068, 0.72, matWood, 0, 0.022, 0.38); // long forend stock
      addBox(gunBody, 0.042, 0.032, 0.50, matWoodDk, 0, 0.064, 0.47); // wooden upper handguard
      // Iconic twin steel barrel bands & brass sling escutcheons
      addBox(gunBody, 0.054, 0.074, 0.024, matGunLt, 0, 0.042, 0.38);
      addBox(gunBody, 0.050, 0.066, 0.024, matGunLt, 0, 0.044, 0.68);
      addBox(gunBody, 0.052, 0.018, 0.032, matBrass, 0, -0.012, -0.28); // rear sling slot
      // Blued steel receiver + open top stripper-clip bridge + internal 5-rd magazine box + trigger guard
      addBox(gunBody, 0.048, 0.052, 0.24, matGun, 0, 0.054, 0.11);
      addBox(gunBody, 0.034, 0.054, 0.11, matGun, 0, -0.028, 0.14); // protruding 5-rd internal mag box
      addBox(gunBody, 0.022, 0.008, 0.088, matGun, 0, -0.036, 0.045); // trigger guard
      addBox(gunBody, 0.008, 0.026, 0.008, matGunLt, 0, -0.020, 0.048, 0.25); // trigger
      // Long tapered blued barrel + tangent Konovalov rear leaf sight + hooded globe front sight + cleaning rod
      addCyl(gunBody, 0.014, 0.021, 0.84, 10, matGun, 0, 0.056, 0.64);
      addBox(gunBody, 0.026, 0.022, 0.078, matGunLt, 0, 0.084, 0.27); // tangent rear sight
      addCyl(gunBody, 0.016, 0.016, 0.024, 10, matGunLt, 0, 0.082, 0.99); // hooded globe front sight
      addBox(gunBody, 0.006, 0.022, 0.010, matChrome, 0, 0.082, 0.99); // front sight post
      addCyl(gunBody, 0.006, 0.006, 0.58, 6, matChrome, 0, 0.016, 0.72); // steel cleaning rod underneath
      // ARTICULATED CHROME BOLT ASSEMBLY (true right side = -X; rotates 90° up & slides back cleanly!)
      const boltGroup = new THREE.Group();
      boltGroup.position.set(0, 0.068, 0.11);
      addCyl(boltGroup, 0.014, 0.014, 0.18, 10, matChrome, 0, 0, 0); // polished steel bolt cylinder
      addBox(boltGroup, 0.052, 0.012, 0.014, matChrome, -0.030, 0, -0.018); // straight/angled bolt stem
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), matChrome);
      knob.position.set(-0.060, -0.004, -0.018);
      boltGroup.add(knob);
      gunBody.add(boltGroup);
      parts.boltGroup = boltGroup;
      // ARTICULATED BRASS STRIPPER CLIP + 5 VISIBLE 7.62Ãƒ—54mmR CARTRIDGES (appears during reload!)
      const clipGroup = new THREE.Group();
      clipGroup.position.set(0, 0.118, 0.135);
      addBox(clipGroup, 0.026, 0.018, 0.082, matBrass, 0, 0.042, 0); // brass clip spine
      for (let i = 0; i < 5; i++) {
        const rd = new THREE.Group();
        rd.position.set(0, 0.016, -0.030 + i * 0.015);
        addCyl(rd, 0.0055, 0.0062, 0.052, 6, matBrass, 0, 0, 0, Math.PI * 0.5);
        addCyl(rd, 0.0018, 0.0052, 0.022, 6, matCopper, 0, 0, 0.035, Math.PI * 0.5);
        clipGroup.add(rd);
        parts.clipRounds.push(rd);
      }
      clipGroup.visible = false;
      gunBody.add(clipGroup);
      parts.clipGroup = clipGroup;
    }

    // Articulated Ejecting Brass Shell Casing (spins out of breech on shot / bolt pull!)
    const ejectCasing = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.0065, 0.042, 6), matBrass);
    ejectCasing.position.set(ejectPos[0], ejectPos[1], ejectPos[2]);
    ejectCasing.visible = false;
    gunBody.add(ejectCasing);
    parts.ejectCasing = ejectCasing;
    parts.ejectOrigin = ejectPos;

    // Crisp Star-Burst Muzzle Flash!
    const muzzle = new THREE.Group();
    const mCore = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 7), matFlash);
    const mSpike1 = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 5), matFlash);
    mSpike1.rotation.x = Math.PI * 0.5; mSpike1.position.z = 0.10;
    muzzle.add(mCore, mSpike1);
    muzzle.position.set(0, muzzleY, muzzleZ);
    muzzle.visible = false;
    gunBody.add(muzzle);

    g.userData = Object.assign({ weaponId, muzzle }, parts);
    return g;
  },

  createClothingPatternTexture(part, patternId, baseHex = "#d96b27") {
    const key = `${part}|${patternId || "solid"}|${baseHex}`;
    if (!this._clothTexCache) this._clothTexCache = new Map();
    if (this._clothTexCache.has(key)) return this._clothTexCache.get(key);

    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");

    const hex = String(baseHex || "#556677").replace("#", "");
    const r0 = parseInt(hex.slice(0, 2) || "55", 16) || 85;
    const g0 = parseInt(hex.slice(2, 4) || "66", 16) || 102;
    const b0 = parseInt(hex.slice(4, 6) || "77", 16) || 119;
    const shade = (f, a = 1) => `rgba(${Math.max(0, Math.min(255, Math.round(r0 * f)))},${Math.max(0, Math.min(255, Math.round(g0 * f)))},${Math.max(0, Math.min(255, Math.round(b0 * f)))},${a})`;
    const tint  = (amt, a = 1) => `rgba(${Math.min(255, Math.round(r0 + (255 - r0) * amt))},${Math.min(255, Math.round(g0 + (255 - g0) * amt))},${Math.min(255, Math.round(b0 + (255 - b0) * amt))},${a})`;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = shade(0.88, 0.14);
    for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 256, 1);

    const pid = String(patternId || "");
    const drawCamo = (digital = false) => {
      let s = (pid.length * 131 + (part === "shirt" ? 17 : 91)) >>> 0;
      const rnd = () => { s = (Math.imul(s ^ (s >>> 13), 1597334677) + 1013904223) >>> 0; return (s & 0xffff) / 0x10000; };
      const cols = [shade(0.45, 0.92), shade(0.68, 0.88), tint(0.32, 0.82), "#1f241f"];
      for (let k = 0; k < (digital ? 95 : 42); k++) {
        ctx.fillStyle = cols[k % cols.length];
        const x = rnd() * 256, y = rnd() * 256;
        if (digital) {
          ctx.fillRect(Math.floor(x / 12) * 12, Math.floor(y / 12) * 12, 12 * (1 + Math.floor(rnd() * 3)), 12 * (1 + Math.floor(rnd() * 2)));
        } else {
          ctx.beginPath();
          ctx.ellipse(x, y, 16 + rnd() * 28, 10 + rnd() * 18, rnd() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (pid === "m_top_camo" || pid === "m_bot_camo") {
      drawCamo(false);
    } else if (pid === "f_top_digicam" || pid === "f_bot_digicam") {
      drawCamo(true);
    } else if (pid === "m_top_tac") {
      ctx.fillStyle = shade(0.48, 0.92);
      ctx.fillRect(40, 26, 28, 200); ctx.fillRect(188, 26, 28, 200);
      ctx.fillRect(28, 92, 200, 128);
      ctx.strokeStyle = tint(0.35, 0.75); ctx.lineWidth = 4;
      for (let y = 112; y <= 200; y += 22) { ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(220, y); ctx.stroke(); }
      ctx.fillStyle = shade(0.32, 0.95);
      for (let x = 48; x <= 176; x += 42) ctx.fillRect(x, 126, 32, 58);
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(108, 66); ctx.lineTo(128, 48); ctx.lineTo(148, 66); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(108, 80); ctx.lineTo(128, 62); ctx.lineTo(148, 80); ctx.stroke();
    } else if (pid === "m_top_racer") {
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(102, 0, 16, 256); ctx.fillRect(138, 0, 16, 256);
      ctx.fillStyle = shade(0.35, 0.95); ctx.fillRect(118, 0, 20, 256);
      ctx.fillStyle = "#ffbe0b"; ctx.fillRect(0, 108, 256, 12);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#111827" : "#ffffff";
        ctx.fillRect(92 + c * 12, 74 + r * 12, 12, 12);
      }
    } else if (pid === "m_top_star") {
      ctx.fillStyle = shade(0.52, 0.9); ctx.fillRect(0, 178, 256, 24);
      ctx.fillStyle = tint(0.65, 0.95); ctx.fillRect(0, 172, 256, 6);
      ctx.save(); ctx.translate(128, 104); ctx.fillStyle = "#ffd166"; ctx.strokeStyle = shade(0.25, 1); ctx.lineWidth = 5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 48 : 20;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (pid === "m_top_plaid") {
      ctx.fillStyle = shade(0.45, 0.55);
      for (let x = 0; x < 256; x += 48) ctx.fillRect(x, 0, 22, 256);
      for (let y = 0; y < 256; y += 48) ctx.fillRect(0, y, 256, 22);
      ctx.fillStyle = tint(0.55, 0.5);
      for (let x = 28; x < 256; x += 48) ctx.fillRect(x, 0, 5, 256);
      for (let y = 28; y < 256; y += 48) ctx.fillRect(0, y, 256, 5);
      ctx.fillStyle = shade(0.30, 0.95); ctx.fillRect(122, 0, 12, 256);
    } else if (pid === "f_top_pilot") {
      ctx.fillStyle = "#e2d4be"; ctx.fillRect(0, 0, 256, 36);
      ctx.fillStyle = shade(0.32, 0.95); ctx.fillRect(123, 36, 10, 220);
      ctx.fillStyle = "#cbd5e1"; for (let y = 44; y < 250; y += 14) ctx.fillRect(126, y, 4, 7);
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(46, 92); ctx.lineTo(106, 92); ctx.moveTo(56, 102); ctx.lineTo(98, 102); ctx.stroke();
      ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(76, 92, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ef4444"; ctx.fillRect(156, 82, 42, 26);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(160, 92, 34, 6);
    } else if (pid === "f_top_floral") {
      const drawFlower = (cx, cy, rad) => {
        ctx.fillStyle = tint(0.75, 0.92);
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * rad * 0.6, cy + Math.sin(a) * rad * 0.6, rad * 0.55, rad * 0.35, a, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(cx, cy, rad * 0.25, 0, Math.PI * 2); ctx.fill();
      };
      ctx.fillStyle = shade(0.55, 0.65);
      for (const [lx, ly] of [[42, 54], [202, 68], [76, 186], [190, 200]]) {
        ctx.beginPath(); ctx.ellipse(lx, ly, 34, 12, 0.6, 0, Math.PI * 2); ctx.fill();
      }
      drawFlower(64, 76, 22); drawFlower(186, 92, 26); drawFlower(118, 168, 24); drawFlower(214, 210, 18); drawFlower(34, 208, 19);
    } else if (pid === "f_top_wave") {
      ctx.fillStyle = shade(0.35, 0.9);
      ctx.beginPath(); ctx.moveTo(0, 150);
      for (let x = 0; x <= 256; x += 16) ctx.lineTo(x, 128 + Math.sin(x * 0.05) * 24);
      ctx.lineTo(256, 256); ctx.lineTo(0, 256); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = tint(0.78, 0.95); ctx.lineWidth = 7;
      ctx.beginPath();
      for (let x = 0; x <= 256; x += 12) { const y = 114 + Math.sin(x * 0.05) * 24; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
      ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(178, 66, 24, 0, Math.PI * 2); ctx.fill();
    } else if (pid === "f_top_stripe") {
      ctx.fillStyle = tint(0.80, 0.92);
      for (let y = 18; y < 256; y += 34) ctx.fillRect(0, y, 256, 14);
      ctx.strokeStyle = shade(0.25, 0.95); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(128, 72); ctx.lineTo(128, 134); ctx.moveTo(108, 90); ctx.lineTo(148, 90); ctx.stroke();
      ctx.beginPath(); ctx.arc(128, 122, 22, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else if (pid === "m_bot_cargo" || pid === "f_bot_tactical") {
      ctx.fillStyle = "#1a1e24"; ctx.fillRect(0, 0, 256, 24);
      ctx.fillStyle = "#eab308"; ctx.fillRect(114, 4, 28, 16);
      ctx.fillStyle = shade(0.55, 0.92);
      ctx.fillRect(16, 76, 68, 56); ctx.fillRect(172, 76, 68, 56);
      ctx.strokeStyle = tint(0.32, 0.75); ctx.lineWidth = 4;
      ctx.strokeRect(16, 76, 68, 56); ctx.strokeRect(172, 76, 68, 56);
      ctx.fillStyle = "#22262c";
      ctx.fillRect(88, 144, 80, 48);
      ctx.strokeStyle = shade(0.35, 1); ctx.strokeRect(88, 144, 80, 48);
    } else if (pid === "m_bot_denim" || pid === "f_bot_denim") {
      ctx.strokeStyle = tint(0.28, 0.25); ctx.lineWidth = 2;
      for (let d = -256; d < 512; d += 12) { ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + 256, 256); ctx.stroke(); }
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 4; ctx.setLineDash([8, 6]);
      ctx.strokeRect(20, 26, 76, 62); ctx.strokeRect(160, 26, 76, 62);
      ctx.beginPath(); ctx.moveTo(128, 0); ctx.lineTo(128, 256); ctx.stroke();
      ctx.setLineDash([]);
    } else if (pid === "m_bot_track" || pid === "f_bot_athl") {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(104, 0, 12, 256); ctx.fillRect(122, 0, 12, 256); ctx.fillRect(140, 0, 12, 256);
      ctx.fillStyle = shade(0.45, 0.85); ctx.fillRect(0, 0, 256, 20);
    } else if (pid === "m_bot_work" || pid === "f_bot_safari") {
      ctx.fillStyle = "#5c3a21"; ctx.fillRect(0, 0, 256, 26);
      ctx.fillStyle = "#fbbf24"; ctx.fillRect(114, 5, 28, 16);
      ctx.fillStyle = shade(0.62, 0.92); ctx.fillRect(0, 186, 256, 36);
      ctx.fillStyle = tint(0.75, 0.95); ctx.fillRect(0, 182, 256, 8);
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 5;
      ctx.strokeRect(28, 56, 62, 54); ctx.strokeRect(166, 56, 62, 54);
    } else if (pid === "top_cyber_grid") {
      ctx.fillStyle = "#0b1120"; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 3;
      for (let g = 0; g <= 256; g += 24) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(256, g); ctx.stroke();
      }
      ctx.fillStyle = "#ec4899"; ctx.fillRect(0, 118, 256, 10);
      ctx.fillStyle = "#38bdf8"; ctx.fillRect(0, 134, 256, 6);
    } else if (pid === "top_hawaii") {
      // Tropical Resort Aloha shirt!
      ctx.fillStyle = "#14b8a6";
      for (const [fx, fy] of [[40, 48], [184, 60], [110, 148], [210, 196], [52, 206]]) {
        ctx.beginPath(); ctx.ellipse(fx, fy, 32, 11, 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx, fy, 32, 11, -0.5, 0, Math.PI * 2); ctx.fill();
      }
      for (const [bx, by, col] of [[62, 74, "#fb7185"], [186, 102, "#facc15"], [126, 184, "#f472b6"], [214, 46, "#fb923c"]]) {
        ctx.fillStyle = col;
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(bx + Math.cos(a) * 12, by + Math.sin(a) * 12, 9, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (pid === "top_tuxedo") {
      // Crisp VIP Tuxedo with white V-shirt, lapels, gold buttons & pocket square!
      ctx.fillStyle = "#111827"; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.moveTo(82, 0); ctx.lineTo(174, 0); ctx.lineTo(128, 150); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ef4444"; ctx.fillRect(108, 18, 40, 18); // bowtie
      ctx.fillStyle = "#facc15";
      for (let by = 166; by <= 222; by += 26) { ctx.beginPath(); ctx.arc(128, by, 6, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#ef4444"; ctx.fillRect(172, 74, 34, 12); // red pocket square
    } else if (pid === "top_jersey") {
      // Athletic Oblast #88 Jersey!
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 18, 256, 14); ctx.fillRect(0, 224, 256, 14);
      ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = shade(0.25, 1); ctx.lineWidth = 6;
      ctx.font = "900 92px monospace"; ctx.textAlign = "center";
      ctx.strokeText("88", 128, 158); ctx.fillText("88", 128, 158);
    } else if (pid === "top_flame") {
      // Hot-rod Drift Flames rising from hem!
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.moveTo(0, 256);
      for (let x = 0; x <= 256; x += 32) { ctx.lineTo(x + 16, 118 + (x % 64 === 0 ? 0 : 28)); ctx.lineTo(x + 32, 200); }
      ctx.lineTo(256, 256); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.moveTo(0, 256);
      for (let x = 0; x <= 256; x += 32) { ctx.lineTo(x + 16, 165 + (x % 64 === 0 ? 0 : 22)); ctx.lineTo(x + 32, 226); }
      ctx.lineTo(256, 256); ctx.closePath(); ctx.fill();
    } else if (pid === "bot_cyber") {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#22d3ee"; ctx.fillRect(118, 0, 8, 256); ctx.fillRect(130, 0, 8, 256);
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 5;
      ctx.strokeRect(22, 110, 74, 54); ctx.strokeRect(160, 110, 74, 54);
    } else if (pid === "bot_shorts") {
      // Beach Boardshorts with bright resort stripes!
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 14, 256, 16);
      ctx.fillStyle = "#facc15"; ctx.fillRect(0, 126, 256, 14);
      ctx.fillStyle = "#38bdf8"; ctx.fillRect(0, 144, 256, 18);
      ctx.fillStyle = shade(0.55, 0.9); ctx.fillRect(0, 166, 256, 90);
    } else if (pid === "bot_checker") {
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#111827" : "#f8fafc";
        ctx.fillRect(c * 32, r * 32, 32, 32);
      }
    } else if (pid === "bot_gold_trim") {
      ctx.fillStyle = "#facc15"; ctx.fillRect(116, 0, 24, 256);
      ctx.fillStyle = "#d97706"; ctx.fillRect(0, 0, 256, 20);
      ctx.fillRect(0, 232, 256, 24);
    } else if (pid === "bot_flame") {
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.moveTo(0, 256);
      for (let x = 0; x <= 256; x += 32) { ctx.lineTo(x + 16, 148); ctx.lineTo(x + 32, 212); }
      ctx.lineTo(256, 256); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.moveTo(0, 256);
      for (let x = 0; x <= 256; x += 32) { ctx.lineTo(x + 16, 188); ctx.lineTo(x + 32, 234); }
      ctx.lineTo(256, 256); ctx.closePath(); ctx.fill();
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    if (this._clothTexCache.size > 160) this._clothTexCache.clear();
    this._clothTexCache.set(key, tex);
    return tex;
  },

  buildHumanAvatar(callsign = "DRIVER", jacketColor = 0xd96b27, charProfile = null, opts = null) {
    if (KK.AvatarBuilder && KK.AvatarBuilder.buildHumanAvatar) {
      return KK.AvatarBuilder.buildHumanAvatar.call(this, callsign, jacketColor, charProfile, opts);
    }
    return new THREE.Group();
  }
});
