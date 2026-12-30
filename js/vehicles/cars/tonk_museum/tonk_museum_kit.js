// ============================================================================
// KRASNO-KAMENKA — THE TONK MUSEUM SHARED WAR-THUNDER KIT (KK.TonkMuseumKit)
// Authentic historical matte steel paints, stencils, hollow bores, live tracks,
// museum-grade exterior fitting builders (tow cables, shackles, pioneer tools,
// slatted engine grilles, vision-block cupolas, baffled muzzle brakes), and
// full War Thunder Human-Crew Interior X-Ray builder (ZERO autoloaders!).
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  const _texCache = new Map();

  function seededRand(seedInit) {
    let s = seedInit >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeArmorBumpTex(kind = "cast", seed = 101) {
    const key = `tm_bump_${kind}_${seed}`;
    if (_texCache.has(key)) return _texCache.get(key);
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 256;
    const g = cv.getContext("2d");
    const rand = seededRand(seed ^ 0x51a7);
    g.fillStyle = "#808080";
    g.fillRect(0, 0, 512, 256);

    if (kind === "cast") {
      // Foundry sand-cast steel pitting & pebbled grain
      for (let i = 0; i < 2400; i++) {
        const v = 104 + Math.floor(rand() * 48);
        g.fillStyle = `rgb(${v},${v},${v})`;
        const r = 0.8 + rand() * 2.2;
        g.fillRect(rand() * 512, rand() * 256, r, r);
      }
      // Subtle cast mold seam + shell-graze dings
      g.strokeStyle = "rgba(185,185,185,0.45)";
      g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(0, 128); g.lineTo(512, 128); g.stroke();
      for (let i = 0; i < 22; i++) {
        const dx = rand() * 512, dy = rand() * 256;
        g.fillStyle = "rgba(45,45,45,0.55)";
        g.beginPath(); g.arc(dx, dy, 1.5 + rand() * 3.5, 0, Math.PI * 2); g.fill();
      }
    } else {
      // Rolled homogeneous armor plate seams, weld beads & fine scratches
      for (let i = 0; i < 900; i++) {
        const v = 114 + Math.floor(rand() * 28);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(rand() * 512, rand() * 256, 2 + rand() * 6, 1 + rand() * 2);
      }
      g.strokeStyle = "rgba(60,60,60,0.65)";
      g.lineWidth = 2;
      g.strokeRect(4, 4, 504, 248);
      g.beginPath(); g.moveTo(256, 4); g.lineTo(256, 252); g.stroke();
      // Weld bead ripples along plate borders
      for (let x = 8; x < 504; x += 7) {
        g.fillStyle = "rgba(210,210,210,0.42)";
        g.fillRect(x, 3, 4, 3);
        g.fillRect(x, 250, 4, 3);
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    _texCache.set(key, tex);
    return tex;
  }

  function makeHistoricalPaintTex(scheme = "olive_drab", seed = 101) {
    const key = `tm_paint_${scheme}_${seed}`;
    if (_texCache.has(key)) return _texCache.get(key);
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 256;
    const g = cv.getContext("2d");
    const rand = seededRand(seed);

    const palettes = {
      olive_drab:   ["#495339", "#3c452e", "#586346"],
      us_patton_od: ["#56563b", "#464730", "#686949"],
      soviet_4bo:   ["#3a4e30", "#2f4026", "#49603d"],
      dunkelgelb:  ["#b5a06d", "#a5905e", "#c2ae7a"],
      panther_3t:  ["#b8a26d", "#5b6944", "#704231"],
      brit_green:  ["#3a4332", "#31392a", "#444e3b"],
      nato_3t:     ["#434e38", "#59412e", "#252822"],
      desert_sand: ["#c4ad7e", "#b59d6e", "#d1bc8e"]
    };
    const pal = palettes[scheme] || palettes.olive_drab;
    g.fillStyle = pal[0];
    g.fillRect(0, 0, 512, 256);

    if (scheme === "panther_3t" || scheme === "nato_3t") {
      for (let i = 0; i < 18; i++) {
        g.fillStyle = i % 2 === 0 ? pal[1] : pal[2];
        g.beginPath();
        const cx = rand() * 512, cy = rand() * 256;
        g.ellipse(cx, cy, 45 + rand() * 75, 22 + rand() * 45, rand() * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      // Sun-faded blotches & field repaint modulation
      for (let i = 0; i < 34; i++) {
        g.fillStyle = rand() > 0.5 ? pal[1] : pal[2];
        g.globalAlpha = 0.24;
        g.beginPath();
        g.ellipse(rand() * 512, rand() * 256, 26 + rand() * 74, 14 + rand() * 38, rand() * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1.0;
    }

    // Panel edge wear & dark primer/steel chipping
    g.strokeStyle = "rgba(18, 20, 16, 0.42)";
    g.lineWidth = 2.5;
    g.strokeRect(4, 4, 504, 248);
    for (let i = 0; i < 140; i++) {
      const r = rand();
      g.strokeStyle = r > 0.65 ? "rgba(225,220,200,0.14)" : (r > 0.28 ? "rgba(18,19,17,0.34)" : "rgba(115,62,28,0.28)");
      g.lineWidth = 0.8 + rand() * 1.4;
      const sx = rand() * 512, sy = rand() * 256;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rand() - 0.5) * 32, sy + (rand() - 0.5) * 14); g.stroke();
    }
    // Vertical rainwater rust & oil streaks
    for (let i = 0; i < 36; i++) {
      const rx = rand() * 512, ry = 14 + rand() * 140, rh = 24 + rand() * 68;
      const st = g.createLinearGradient(0, ry, 0, ry + rh);
      st.addColorStop(0, rand() > 0.45 ? "rgba(92,48,22,0.26)" : "rgba(16,18,15,0.28)");
      st.addColorStop(1, "rgba(20,18,15,0)");
      g.fillStyle = st;
      g.fillRect(rx, ry, 2 + rand() * 4, rh);
    }
    // Fine metallic paint chips along worn ridges
    for (let i = 0; i < 85; i++) {
      g.fillStyle = rand() > 0.35 ? "rgba(38,42,45,0.42)" : "rgba(112,68,34,0.32)";
      g.fillRect(rand() * 512, rand() * 256, 1.5 + rand() * 4.5, 1 + rand() * 2.5);
    }
    // Lower-hull dried mud & dust gradient
    const grime = g.createLinearGradient(0, 168, 0, 256);
    grime.addColorStop(0, "rgba(58, 46, 30, 0)");
    grime.addColorStop(0.55, "rgba(58, 46, 30, 0.24)");
    grime.addColorStop(1, "rgba(44, 34, 22, 0.52)");
    g.fillStyle = grime;
    g.fillRect(0, 168, 512, 88);

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    _texCache.set(key, tex);
    return tex;
  }

  // Painted-on weathered turret wrap (marks curved cast turrets directly — zero floating slabs!)
  function makeTurretWrapTex(scheme = "soviet_4bo", seed = 101, markingText = "55", fgHex = "#ece7d8") {
    const key = `tm_twrap_${scheme}_${seed}_${markingText}`;
    if (_texCache.has(key)) return _texCache.get(key);
    const baseTex = makeHistoricalPaintTex(scheme, seed);
    const cv = document.createElement("canvas");
    cv.width = 1024; cv.height = 512;
    const g = cv.getContext("2d");
    const rand = seededRand(seed ^ 0x9931);
    // Tile base weathered paint across the spherical UV wrap
    g.drawImage(baseTex.image, 0, 0, 512, 256, 0, 0, 512, 256);
    g.drawImage(baseTex.image, 0, 0, 512, 256, 512, 0, 512, 256);
    g.drawImage(baseTex.image, 0, 0, 512, 256, 0, 256, 512, 256);
    g.drawImage(baseTex.image, 0, 0, 512, 256, 512, 256, 512, 256);

    // Subtle soot darkening near roof hatch & lower turret ring dust
    const ringDust = g.createLinearGradient(0, 380, 0, 512);
    ringDust.addColorStop(0, "rgba(42,34,24,0)");
    ringDust.addColorStop(1, "rgba(38,30,20,0.44)");
    g.fillStyle = ringDust;
    g.fillRect(0, 380, 1024, 132);

    if (markingText) {
      g.save();
      g.font = "900 54px monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = fgHex;
      g.globalAlpha = 0.84;
      // On Three.js SphereGeometry, u=0.0/0.5 are ±X turret flanks, v~0.62 is mid-cheek
      for (const ux of [248, 776]) {
        g.fillText(markingText, ux, 315);
        // Distress / chip the stenciled paint so it looks field-worn!
        g.globalAlpha = 0.55;
        for (let c = 0; c < 42; c++) {
          g.fillStyle = c % 3 === 0 ? "rgba(28,32,24,0.65)" : "rgba(65,76,52,0.60)";
          g.fillRect(ux - 75 + rand() * 150, 286 + rand() * 58, 2 + rand() * 7, 1.5 + rand() * 4);
        }
        g.fillStyle = fgHex;
        g.globalAlpha = 0.84;
      }
      g.restore();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    _texCache.set(key, tex);
    return tex;
  }

  function makeTurretStencilTex(text = "131", bgHex = "#a8986b", fgHex = "#181816", outlineHex = "#f5f2e8") {
    const key = `tm_st_${text}_${bgHex}_${fgHex}`;
    if (_texCache.has(key)) return _texCache.get(key);
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 128;
    const g = cv.getContext("2d");
    g.fillStyle = bgHex;
    g.fillRect(0, 0, 256, 128);
    g.font = "900 72px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (outlineHex) {
      g.strokeStyle = outlineHex;
      g.lineWidth = 8;
      g.strokeText(text, 128, 66);
    }
    g.fillStyle = fgHex;
    g.fillText(text, 128, 66);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    _texCache.set(key, tex);
    return tex;
  }

  function createMaterials(scheme = "olive_drab", seed = 101, opts = null) {
    const tex = makeHistoricalPaintTex(scheme, seed);
    const bumpHull = makeArmorBumpTex(opts && opts.castHull ? "cast" : "rolled", seed);
    const bumpTur = makeArmorBumpTex(opts && opts.castTurret ? "cast" : "rolled", seed + 7);
    const turTex = (opts && opts.turretMarking)
      ? makeTurretWrapTex(scheme, seed, opts.turretMarking, opts.markingColor || "#ece7d8")
      : tex;
    return {
      matHull: new THREE.MeshStandardMaterial({ map: tex, bumpMap: bumpHull, bumpScale: (opts && opts.castHull) ? 0.045 : 0.025, roughness: 0.78, metalness: 0.24 }),
      matTurret: new THREE.MeshStandardMaterial({ map: turTex, bumpMap: bumpTur, bumpScale: (opts && opts.castTurret) ? 0.052 : 0.028, roughness: 0.76, metalness: 0.26 }),
      matTurretPlain: new THREE.MeshStandardMaterial({ map: tex, bumpMap: bumpTur, bumpScale: (opts && opts.castTurret) ? 0.045 : 0.025, roughness: 0.76, metalness: 0.26 }),
      matDark: new THREE.MeshStandardMaterial({ color: 0x1e211d, roughness: 0.80, metalness: 0.36 }),
      matSteel: new THREE.MeshStandardMaterial({ color: 0x454a4f, roughness: 0.48, metalness: 0.72 }),
      matSteelDk: new THREE.MeshStandardMaterial({ color: 0x25282b, roughness: 0.58, metalness: 0.64 }),
      matTrack: new THREE.MeshStandardMaterial({ color: 0x1a1b19, roughness: 0.92, metalness: 0.26 }),
      matRubber: new THREE.MeshStandardMaterial({ color: 0x141515, roughness: 0.95, metalness: 0.12 }),
      matCanvas: new THREE.MeshStandardMaterial({ color: 0x565446, roughness: 0.94, metalness: 0.04 }),
      matWood: new THREE.MeshStandardMaterial({ color: 0x5c4228, roughness: 0.88, metalness: 0.05 }),
      matGlass: new THREE.MeshStandardMaterial({ color: 0x102018, emissive: 0x16422c, emissiveIntensity: 0.45, roughness: 0.18, metalness: 0.80 }),
      matBarrelHot: new THREE.MeshStandardMaterial({ color: 0x2c302c, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.52, metalness: 0.66 })
    };
  }

  function makeBox(w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  function makeCyl(rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  function makeHollow(rOut, rIn, len, mat, seg = 14) {
    if (KK.SilverDirectiveKit && KK.SilverDirectiveKit.makeHollowTubeZ) {
      return KK.SilverDirectiveKit.makeHollowTubeZ(rOut, rIn, len, mat, seg, true);
    }
    return makeCyl(rOut, rOut, len, seg, mat, 0, 0, len * 0.5, Math.PI * 0.5, 0, 0);
  }

  function makeBore(rIn, len, zOff) {
    if (KK.SilverDirectiveKit && KK.SilverDirectiveKit.makeBoreLinerZ) {
      return KK.SilverDirectiveKit.makeBoreLinerZ(rIn, len, zOff);
    }
    return new THREE.Object3D();
  }

  function buildClosedTrackSide(root, opts) {
    if (KK.SilverDirectiveKit && KK.SilverDirectiveKit.buildClosedTrackSide) {
      return KK.SilverDirectiveKit.buildClosedTrackSide(root, opts);
    }
    return { sx: opts.sx || 1, tx: opts.tx || 1.3, loopSpans: [], cleats: [] };
  }

  function registerShellMats(chassis, mats) {
    if (KK.SilverDirectiveKit && KK.SilverDirectiveKit.registerShellMats) {
      KK.SilverDirectiveKit.registerShellMats(chassis, mats);
    }
  }

  // ==========================================================================
  // MUSEUM-GRADE EXTERIOR DETAIL HELPERS
  // ==========================================================================
  function addTowShackles(parent, matSteel, xSpread, y, z, flip = 1) {
    const shGeo = new THREE.TorusGeometry(0.085, 0.024, 6, 10, Math.PI * 1.25);
    for (const sx of [-1, 1]) {
      const m = new THREE.Mesh(shGeo, matSteel);
      m.position.set(sx * xSpread, y, z);
      m.rotation.z = flip > 0 ? -Math.PI * 0.62 : Math.PI * 0.38;
      m.castShadow = true;
      parent.add(m);
    }
  }

  function addTowCable(parent, matSteelDk, x, y, zStart, zEnd) {
    const len = Math.abs(zEnd - zStart);
    const cz = (zStart + zEnd) * 0.5;
    parent.add(makeCyl(0.024, 0.024, len, 6, matSteelDk, x, y, cz, Math.PI * 0.5, 0, 0));
    const eyeGeo = new THREE.TorusGeometry(0.065, 0.020, 6, 10);
    for (const ez of [zStart, zEnd]) {
      const e = new THREE.Mesh(eyeGeo, matSteelDk);
      e.position.set(x, y, ez);
      e.rotation.x = Math.PI * 0.5;
      parent.add(e);
    }
  }

  function addPioneerTools(parent, matWood, matSteelDk, x, y, z) {
    // Entrenching shovel + axe + prybar clamped to hull flank/fender
    parent.add(makeCyl(0.018, 0.018, 0.88, 6, matWood, x, y, z, Math.PI * 0.5, 0, 0));
    parent.add(makeBox(0.03, 0.16, 0.22, matSteelDk, x, y, z + 0.50));
    parent.add(makeCyl(0.016, 0.016, 0.72, 6, matWood, x, y + 0.08, z - 0.15, Math.PI * 0.5, 0, 0));
    parent.add(makeBox(0.03, 0.12, 0.16, matSteelDk, x, y + 0.12, z + 0.22));
  }

  function addSlattedEngineDeck(parent, matDark, matSteelDk, w, l, y, z, nSlats = 6) {
    parent.add(makeBox(w, 0.06, l, matDark, 0, y, z));
    const slatW = w * 0.44;
    const step = (l * 0.86) / Math.max(1, nSlats);
    for (let i = 0; i < nSlats; i++) {
      const sz = (z + l * 0.40) - i * step;
      parent.add(makeBox(slatW, 0.04, step * 0.52, matSteelDk, -w * 0.24, y + 0.04, sz));
      parent.add(makeBox(slatW, 0.04, step * 0.52, matSteelDk,  w * 0.24, y + 0.04, sz));
    }
  }

  function addCupolaWithVisionBlocks(parent, matTurret, matGlass, matDark, x, y, z, rad = 0.34, h = 0.24, nBlocks = 6) {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    grp.add(makeCyl(rad, rad * 1.05, h, 16, matTurret, 0, h * 0.5, 0));
    grp.add(makeCyl(rad * 0.92, rad * 0.92, 0.05, 16, matDark, 0, h + 0.02, 0)); // Hinged hatch lid
    for (let i = 0; i < nBlocks; i++) {
      const a = (i / nBlocks) * Math.PI * 2;
      const vb = makeBox(0.11, 0.055, 0.04, matGlass, Math.sin(a) * rad, h * 0.65, Math.cos(a) * rad, 0, a, 0);
      grp.add(vb);
    }
    parent.add(grp);
    return grp;
  }

  function addBaffledMuzzleBrake(parent, matSteelDk, matTrack, rOut, rIn, len, zStart) {
    const mb = makeHollow(rOut, rIn, len, matSteelDk, 14);
    mb.position.z = zStart;
    parent.add(mb);
    parent.add(makeBox(rOut * 2.15, rOut * 0.58, len * 0.22, matTrack, 0, 0, zStart + len * 0.32));
    parent.add(makeBox(rOut * 2.15, rOut * 0.58, len * 0.22, matTrack, 0, 0, zStart + len * 0.72));
  }

  function addWhipAntenna(parent, matSteelDk, x, y, z, len = 2.45) {
    const ant = new THREE.Group();
    ant.position.set(x, y, z);
    ant.add(makeCyl(0.032, 0.042, 0.14, 8, matSteelDk, 0, 0.07, 0));
    ant.add(makeCyl(0.008, 0.018, len, 6, matSteelDk, 0, 0.14 + len * 0.5, 0));
    parent.add(ant);
    return ant;
  }

  function addSmokeCluster(parent, matSteelDk, sx, x, y, z, count = 4) {
    for (let sm = 0; sm < count; sm++) {
      parent.add(makeCyl(0.036, 0.036, 0.28, 8, matSteelDk, sx * (x + sm * 0.045), y + sm * 0.025, z - sm * 0.11, 0.52, sx * 0.42, 0));
    }
  }

  // ==========================================================================
  // FULL WAR-THUNDER-GRADE HUMAN-CREW 3D CUTAWAY X-RAY (ZERO AUTOLOADERS!)
  // ==========================================================================
  function _makeCrewMember(matCrew, matHelmet, x, y, z, seated = true) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    // Pelvis / legs
    if (seated) {
      g.add(makeBox(0.32, 0.14, 0.34, matCrew, 0, 0.07, 0.06));
      g.add(makeBox(0.11, 0.32, 0.12, matCrew, -0.10, -0.06, 0.24, 0.25, 0, 0));
      g.add(makeBox(0.11, 0.32, 0.12, matCrew,  0.10, -0.06, 0.24, 0.25, 0, 0));
    } else {
      g.add(makeBox(0.30, 0.46, 0.20, matCrew, 0, -0.14, 0));
    }
    // Torso & shoulders
    g.add(makeBox(0.36, 0.44, 0.22, matCrew, 0, 0.34, -0.02));
    // Arms
    g.add(makeBox(0.10, 0.34, 0.10, matCrew, -0.22, 0.30, 0.10, -0.65, 0, 0));
    g.add(makeBox(0.10, 0.34, 0.10, matCrew,  0.22, 0.30, 0.10, -0.65, 0, 0));
    // Head + Tanker Helmet
    g.add(makeCyl(0.10, 0.09, 0.18, 10, matCrew, 0, 0.64, 0.0));
    g.add(makeCyl(0.12, 0.115, 0.11, 10, matHelmet, 0, 0.70, 0.0));
    return g;
  }

  let _xrayShared = null;
  function _getXraySharedMats() {
    if (_xrayShared) return _xrayShared;
    const tag = (m) => { m.userData.shared = true; return m; };
    _xrayShared = {
      matXEng:   tag(new THREE.MeshStandardMaterial({ color: 0xee7722, emissive: 0x7a3408, emissiveIntensity: 0.48, roughness: 0.40, metalness: 0.65 })),
      matXTrans: tag(new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.44, roughness: 0.42, metalness: 0.68 })),
      matXRad:   tag(new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0e7490, emissiveIntensity: 0.42, roughness: 0.44, metalness: 0.55 })),
      matXFuel:  tag(new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.42, roughness: 0.42, metalness: 0.35 })),
      matXCrew:  tag(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.48, roughness: 0.48, metalness: 0.25 })),
      matXHelm:  tag(new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.52, roughness: 0.38, metalness: 0.40 })),
      matXAmmo:  tag(new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.55, roughness: 0.30, metalness: 0.78 }))
    };
    return _xrayShared;
  }

  function buildWarThunderXray(tankTurretPivot, tankGunPitch, opts) {
    const _sh = _getXraySharedMats();
    const { matXCrew, matXHelm, matXAmmo } = _sh;
    // Per-tank dynamic X-Ray module materials (recolored live by engine/gearbox/radiator/fuel/breech/ring damage!)
    const matXEng    = _sh.matXEng.clone();
    const matXTrans  = _sh.matXTrans.clone();
    const matXRad    = _sh.matXRad.clone();
    const matXFuel   = _sh.matXFuel.clone();
    const matXBreech = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x334155, emissiveIntensity: 0.45, roughness: 0.38, metalness: 0.72 });
    const matXDrive  = new THREE.MeshStandardMaterial({ color: 0x2de08b, emissive: 0x047857, emissiveIntensity: 0.45, roughness: 0.38, metalness: 0.65 });

    const xrayRoot = new THREE.Group();

    // 1. Rear Engine Block + Twin Radiators / Cooling Fans + Internal Fuel Tanks
    const eY = opts.engY || 1.12, eZ = opts.engZ || -1.85;
    xrayRoot.add(makeBox(opts.engW || 1.18, opts.engH || 0.68, opts.engL || 1.65, matXEng, 0, eY, eZ));
    for (const sx of [-1, 1]) {
      // Twin radiators / fan housings flanking engine
      xrayRoot.add(makeBox(0.32, 0.48, (opts.engL || 1.65) * 0.72, matXRad, sx * ((opts.engW || 1.18) * 0.5 + 0.22), eY + 0.04, eZ));
      // Internal hull fuel tanks
      xrayRoot.add(makeBox(0.36, 0.44, 1.15, matXFuel, sx * ((opts.engW || 1.18) * 0.5 + 0.24), eY - 0.04, eZ + 1.05));
    }

    // 2. Historically Accurate Transmission (Front on Sherman/Panther/Tiger, Rear on T-34/Centurion/Chieftain/Leopard/Challenger!)
    if (opts.frontTrans) {
      const fz = opts.frontTransZ || 2.15;
      xrayRoot.add(makeBox(1.62, 0.44, 0.62, matXTrans, 0, 0.88, fz));
      // Central driveshaft running under fighting compartment floor from rear engine to front transmission!
      const dsLen = Math.abs(fz - eZ);
      xrayRoot.add(makeCyl(0.065, 0.065, dsLen, 8, matXTrans, 0, 0.82, (fz + eZ) * 0.5, Math.PI * 0.5, 0, 0));
    } else {
      const rz = eZ - (opts.engL || 1.65) * 0.5 - 0.34;
      xrayRoot.add(makeBox(1.74, 0.42, 0.54, matXTrans, 0, 0.92, rz));
    }

    // 3. Hull Crew (Driver + Optional Bow MG/Radio Operator on 5-man WW2 tanks) — per-role materials for live X-Ray damage coloring!
    const mkRoleMat = () => matXCrew.clone();
    const drvX = opts.driverX !== undefined ? opts.driverX : -0.52;
    const drvZ = opts.driverZ !== undefined ? opts.driverZ : 1.55;
    const drvY = opts.driverY !== undefined ? opts.driverY : 0.92;
    const mDrv = mkRoleMat();
    const drvGrp = _makeCrewMember(mDrv, matXHelm, drvX, drvY, drvZ, true);
    xrayRoot.add(drvGrp);
    let bowGrp = null;
    if (opts.hasBowGunner) {
      bowGrp = _makeCrewMember(mkRoleMat(), matXHelm, -drvX, drvY, drvZ, true);
      xrayRoot.add(bowGrp);
    }

    // 4. Historical Hull Sponson / Wet-Stowage Floor / Front-Hull Ammo Racks
    // Caliber-scaled 2-piece shells (brass casing + dark warhead tip), strictly clamped so they NEVER poke out!
    const rackShells = [];
    const sLen = opts.shellLen || 0.72;
    const calMm = opts.caliberMm || Math.round(Math.max(75, Math.min(125, (sLen - 0.56) * 140 + 72)));
    const rawRad = (calMm / 1000) * 0.50; // Realistic caliber-proportional casing radius (75mm -> 37.5mm, 105mm -> 52.5mm, 120mm -> 60mm)
    const matXWarhead = new THREE.MeshStandardMaterial({
      color: 0xd97706, emissive: 0x7c2d12, emissiveIntensity: 0.42, roughness: 0.34, metalness: 0.78
    });
    const buildRackShells = (parent, rackList, isTurretRack = false) => {
      for (const hr of rackList) {
        const cnt = hr.count || 8;
        const cols = hr.cols || 4;
        const isTransverse = !hr.vertical && Math.abs(hr.rotY || 0) > 0.1;
        const rx = hr.vertical ? 0 : (isTransverse ? 0 : Math.PI * 0.5);
        const ry = 0;
        const rz = isTransverse ? Math.PI * 0.5 : 0;
        const rawLen = hr.len || sLen;
        // Clamp shell length strictly inside hull/turret envelope so rounds never poke through armor!
        const maxLen = isTransverse ? 0.52 : (isTurretRack ? 0.76 : 0.86);
        const useLen = Math.min(rawLen, maxLen);
        // Clamp shell radius to rack spacing so adjacent shells never clip or bulge out of the rack!
        const stepCand = [Math.abs(hr.dx || 0), Math.abs(hr.dy || 0), Math.abs(hr.dz || 0)].filter((v) => v > 0.01);
        const minStep = stepCand.length > 0 ? Math.min(...stepCand) : 0.11;
        const rCasing = Math.max(0.022, Math.min(rawRad, minStep * 0.44));
        const rNose = rCasing * 0.32;
        const caseLen = useLen * 0.62;
        const tipLen = useLen * 0.38;
        const caseGeo = new THREE.CylinderGeometry(rCasing * 0.94, rCasing, caseLen, 7);
        const tipGeo  = new THREE.CylinderGeometry(rNose, rCasing * 0.86, tipLen, 7);
        for (let i = 0; i < cnt; i++) {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const sx = hr.x + col * (hr.dx || 0) + row * (hr.rxStep || 0);
          const sy = hr.y + row * (hr.dy || 0);
          const sz = hr.z + col * (hr.dz || 0) + row * (hr.rzStep || 0);
          const shGrp = new THREE.Group();
          shGrp.position.set(sx, sy, sz);
          shGrp.rotation.set(rx, ry, rz);
          const mCase = new THREE.Mesh(caseGeo, matXAmmo);
          mCase.position.y = -tipLen * 0.5;
          const mTip = new THREE.Mesh(tipGeo, matXWarhead);
          mTip.position.y = caseLen * 0.5;
          shGrp.add(mCase, mTip);
          parent.add(shGrp);
          rackShells.push(shGrp);
        }
      }
    };
    buildRackShells(xrayRoot, opts.hullRacks || [], false);

    // 5. Turret Cutaway Group (Synced to tankTurretPivot!)
    const turX = new THREE.Group();
    turX.position.copy(tankTurretPivot.position);

    // Turret Traverse Drive Motor & Horizontal Gear Ring
    turX.add(makeCyl(0.16, 0.18, 0.32, 10, matXDrive, 0.58, 0.16, 0.52));

    // Gun Pivot, Breech, Recoil Cradle & Coaxial Machine Gun
    const gunPivotX = new THREE.Group();
    gunPivotX.position.copy(tankGunPitch.position);
    const breechX = new THREE.Group();
    const bZ = opts.breechBaseZ !== undefined ? opts.breechBaseZ : -0.56;
    breechX.position.set(0, 0, bZ);
    breechX.add(makeBox(0.38, 0.34, opts.breechL || 0.96, matXBreech, 0, 0, 0));
    breechX.add(makeCyl(0.055, 0.055, 0.62, 8, matXDrive, -0.22, -0.14, 0.18, Math.PI * 0.5, 0, 0)); // Vertical elevation cylinder
    breechX.add(makeBox(0.08, 0.10, 0.78, matXBreech, 0.28, 0.02, 0.22)); // Coaxial MG receiver
    gunPivotX.add(breechX);
    turX.add(gunPivotX);

    // Turret Crew: Single Gunner, Commander, and HUMAN LOADER (wired directly to xrayCrew — zero duplicates!)
    const gSide = opts.gunnerSide !== undefined ? opts.gunnerSide : -1;
    const mGun = mkRoleMat(), mCmd = mkRoleMat(), mLdr = mkRoleMat();
    const gunGrp = _makeCrewMember(mGun, matXHelm, gSide * 0.50, 0.02,  0.34, true);
    const cmdGrp = _makeCrewMember(mCmd, matXHelm, gSide * 0.48, 0.16, -0.44, true);
    const ldrGrp = _makeCrewMember(mLdr, matXHelm, -gSide * 0.52, 0.04, -0.12, false);
    turX.add(gunGrp, cmdGrp, ldrGrp);

    // Turret Ready-Rack / Bustle Ammo (Depletes shell-by-shell as you fire!)
    const turRacks = opts.turretRacks !== undefined ? opts.turretRacks : [
      { x: -0.48, y: 0.28, z: -0.92, count: 6, cols: 3, dx: 0.13, dy: 0.12 },
      { x:  0.22, y: 0.28, z: -0.92, count: 6, cols: 3, dx: 0.13, dy: 0.12 }
    ];
    buildRackShells(turX, turRacks, true);

    // Internal X-Ray meshes never need shadow map passes
    const disableShadows = (o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } };
    xrayRoot.traverse(disableShadows);
    turX.traverse(disableShadows);

    return {
      hasAutoloader: false,
      xrayRoot, turX, breechX, gunPivotX, rackShells,
      ramShell: null, ramRod: null,
      breechBaseZ: bZ,
      partMats: {
        engine: matXEng,
        gearbox: matXTrans,
        radiator: matXRad,
        fuel: matXFuel,
        turretRing: matXDrive
      },
      crewRefs: {
        driver:    { grp: drvGrp, mat: mDrv, roleKey: "crewDriver" },
        gunner:    { grp: gunGrp, mat: mGun, roleKey: "crewGunner" },
        commander: { grp: cmdGrp, mat: mCmd, roleKey: "crewCommander" },
        loader:    { grp: ldrGrp, mat: mLdr, roleKey: "crewLoader" },
        bowGunner: bowGrp ? { grp: bowGrp } : null
      }
    };
  }

  KK.TonkMuseumKit = {
    makeHistoricalPaintTex,
    makeTurretStencilTex,
    createMaterials,
    makeBox,
    makeCyl,
    makeHollow,
    makeBore,
    buildClosedTrackSide,
    registerShellMats,
    addTowShackles,
    addTowCable,
    addPioneerTools,
    addSlattedEngineDeck,
    addCupolaWithVisionBlocks,
    addBaffledMuzzleBrake,
    addWhipAntenna,
    addSmokeCluster,
    buildWarThunderXray,
    buildSimpleXray: buildWarThunderXray
  };
})();
