// ============================================================================
// KRASNO-KAMENKA — SILVER DIRECTIVE SHARED DESIGN KIT (KK.SilverDirectiveKit)
// Guarantees PzKpfw 140A4, PzKpfw 140-II "Eisenkoloss", and PzKpfw VIII "Maus-M"
// share the exact same museum-grade Winter-Basalt Hex-Splinter camo, Barracuda
// thermal-mesh textures, stenciled Silver Directive markings, hollow gun bores,
// and realistic Trophy/Arena-M Hard-Kill Donnerschild APS visual rig.
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};

  const _tubeGeoCache = new Map();
  const _texCache = new Map();
  let _matBoreDark = null;

  function seededRand(seedInit) {
    let s = seedInit >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function getHollowTubeGeoZ(rOuter, rInner, length, curveSegs = 14) {
    const clampedIn = Math.max(0.004, Math.min(rInner, rOuter * 0.85));
    const key = `${rOuter.toFixed(4)}_${clampedIn.toFixed(4)}_${length.toFixed(4)}_${curveSegs}`;
    if (_tubeGeoCache.has(key)) return _tubeGeoCache.get(key);
    const shape = new THREE.Shape();
    shape.absarc(0, 0, rOuter, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, clampedIn, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, curveSegments: curveSegs });
    _tubeGeoCache.set(key, geo);
    return geo;
  }

  function makeHollowTubeZ(rOuter, rInner, length, mat, curveSegs = 14, castShadow = true) {
    const mesh = new THREE.Mesh(getHollowTubeGeoZ(rOuter, rInner, length, curveSegs), mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    return mesh;
  }

  function makeBoreLinerZ(rInner, length, zOffset = 0) {
    if (!_matBoreDark) {
      _matBoreDark = new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.96, metalness: 0.08, side: THREE.DoubleSide });
    }
    const rLiner = Math.max(0.003, rInner * 0.96);
    const geo = new THREE.CylinderGeometry(rLiner, rLiner, length, 10, 1, true);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, _matBoreDark);
    mesh.position.z = zOffset + length * 0.5;
    return mesh;
  }

  function makeWinterBasaltTex(mode = "turret", seedOffset = 0) {
    const cacheKey = `${mode}_${seedOffset}`;
    if (_texCache.has(cacheKey)) return _texCache.get(cacheKey);

    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 256;
    const g = cv.getContext("2d");
    const rand = seededRand((mode === "glacis" ? 0x101 : mode === "skirt" ? 0x202 : 0x303) + seedOffset);

    g.fillStyle = "#2b323b";
    g.fillRect(0, 0, 512, 256);

    const polys = [
      { col: "#1b2026", pts: [[0, 0], [148, 0], [92, 128], [0, 96]] },
      { col: "#6e7985", pts: [[132, 0], [292, 0], [242, 122], [104, 96]] },
      { col: "#39424d", pts: [[278, 0], [438, 0], [392, 132], [252, 106]] },
      { col: "#8b96a3", pts: [[418, 0], [512, 0], [512, 142], [378, 116]] },
      { col: "#181d22", pts: [[28, 104], [204, 88], [164, 256], [0, 256]] },
      { col: "#5b6673", pts: [[184, 108], [356, 86], [386, 256], [164, 256]] },
      { col: "#232931", pts: [[344, 104], [512, 84], [512, 256], [368, 256]] },
      { col: "#c5cdd6", pts: [[84, 34], [178, 54], [144, 144], [64, 118]] },
      { col: "#adb6c2", pts: [[312, 38], [424, 24], [404, 134], [294, 118]] }
    ];
    for (const p of polys) {
      g.fillStyle = p.col;
      g.beginPath();
      g.moveTo(p.pts[0][0], p.pts[0][1]);
      for (let k = 1; k < p.pts.length; k++) g.lineTo(p.pts[k][0], p.pts[k][1]);
      g.closePath();
      g.fill();
    }

    // Barracuda hexagonal thermal-mesh imprint
    g.strokeStyle = "rgba(220, 230, 240, 0.09)";
    g.lineWidth = 1;
    const hexR = 14, hexH = hexR * Math.sqrt(3);
    for (let gx = 0; gx < 540; gx += hexR * 1.5) {
      for (let gy = 0; gy < 280; gy += hexH) {
        const oy = (Math.round(gx / (hexR * 1.5)) % 2) * (hexH * 0.5);
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const px = gx + Math.cos(a) * hexR, py = gy + oy + Math.sin(a) * hexR;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath();
        g.stroke();
      }
    }

    // Signature Silver Directive white + crimson tactical stripes
    if (mode === "glacis") {
      g.fillStyle = "#e8edf2";
      g.beginPath(); g.moveTo(160, 0); g.lineTo(198, 0); g.lineTo(168, 256); g.lineTo(130, 256); g.closePath(); g.fill();
      g.fillStyle = "#e63946";
      g.beginPath(); g.moveTo(212, 0); g.lineTo(234, 0); g.lineTo(204, 256); g.lineTo(182, 256); g.closePath(); g.fill();
    } else if (mode === "skirt") {
      g.fillStyle = "#e8edf2";
      g.beginPath(); g.moveTo(256, 0); g.lineTo(286, 0); g.lineTo(246, 256); g.lineTo(216, 256); g.closePath(); g.fill();
      g.fillStyle = "#e63946";
      g.beginPath(); g.moveTo(296, 0); g.lineTo(312, 0); g.lineTo(272, 256); g.lineTo(256, 256); g.closePath(); g.fill();
    }

    // Welded plate seams, rivets & micro-scratches
    g.strokeStyle = "rgba(12, 16, 20, 0.45)";
    g.lineWidth = 2;
    g.strokeRect(4, 4, 504, 248);
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = rand() > 0.5 ? "rgba(215,225,235,0.14)" : "rgba(10,12,16,0.28)";
      g.lineWidth = 1;
      const sx = rand() * 512, sy = rand() * 256;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rand() - 0.5) * 32, sy + (rand() - 0.5) * 14); g.stroke();
    }
    const grime = g.createLinearGradient(0, 170, 0, 256);
    grime.addColorStop(0, "rgba(26, 22, 18, 0)");
    grime.addColorStop(1, "rgba(24, 20, 16, 0.48)");
    g.fillStyle = grime;
    g.fillRect(0, 170, 512, 86);

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    _texCache.set(cacheKey, tex);
    return tex;
  }

  function makeSideDecalTex(codeText = "SD-140", subText = "SILVER DIRECTIVE") {
    const key = `decal_${codeText}_${subText}`;
    if (_texCache.has(key)) return _texCache.get(key);
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 128;
    const g = cv.getContext("2d");
    g.fillStyle = "#1b2128";
    g.fillRect(0, 0, 512, 128);
    // Crimson Directive chevron emblem on left
    g.fillStyle = "#e63946";
    g.beginPath();
    g.moveTo(22, 24); g.lineTo(64, 24); g.lineTo(92, 64); g.lineTo(64, 104); g.lineTo(22, 104); g.lineTo(50, 64);
    g.closePath();
    g.fill();
    g.fillStyle = "#e8edf2";
    g.fillRect(102, 24, 6, 80);
    g.font = "900 44px monospace";
    g.fillStyle = "#eef2f6";
    g.fillText(codeText, 124, 68);
    g.font = "700 20px monospace";
    g.fillStyle = "#e63946";
    g.fillText(subText, 126, 100);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    _texCache.set(key, tex);
    return tex;
  }

  function createMaterials(seedOffset = 0) {
    const texGlacis = makeWinterBasaltTex("glacis", seedOffset);
    const texTurret = makeWinterBasaltTex("turret", seedOffset);
    const texSkirt = makeWinterBasaltTex("skirt", seedOffset);
    return {
      matGlacis: new THREE.MeshStandardMaterial({ map: texGlacis, roughness: 0.56, metalness: 0.34 }),
      matTurret: new THREE.MeshStandardMaterial({ map: texTurret, roughness: 0.54, metalness: 0.36 }),
      matSkirt: new THREE.MeshStandardMaterial({ map: texSkirt, roughness: 0.62, metalness: 0.30 }),
      matArmorDk: new THREE.MeshStandardMaterial({ color: 0x1b2026, roughness: 0.68, metalness: 0.44 }),
      matNERA: new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.58, metalness: 0.40 }),
      matSteel: new THREE.MeshStandardMaterial({ color: 0x454d56, roughness: 0.42, metalness: 0.76 }),
      matSteelDk: new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.54, metalness: 0.68 }),
      matRubberTrack: new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.90, metalness: 0.24 }),
      matCrimson: new THREE.MeshStandardMaterial({ color: 0xe63946, emissive: 0x7a0d16, emissiveIntensity: 0.42, roughness: 0.36, metalness: 0.35 }),
      matOpticRed: new THREE.MeshStandardMaterial({ color: 0x1a0408, emissive: 0xff2244, emissiveIntensity: 1.05, roughness: 0.14, metalness: 0.85 }),
      matBrass: new THREE.MeshStandardMaterial({ color: 0xd4a246, roughness: 0.34, metalness: 0.82 }),
      matCopper: new THREE.MeshStandardMaterial({ color: 0xb85c38, roughness: 0.40, metalness: 0.78 })
    };
  }

  /**
   * Builds a realistic Trophy / Arena-M / Donnerschild Hard-Kill APS Visual Rig:
   * 4 directional EFP blast cones + tungsten shrapnel fan rays + expanding concussion
   * rings anchored to the 4 corner AESA radar launchers (NO cartoon blue wireframe sphere!).
   */
  function buildHardKillApsRig(corners) {
    const grp = new THREE.Group();
    grp.visible = false;

    const pts = (Array.isArray(corners) && corners.length)
      ? corners
      : [[-1.45, 0.95, 1.35], [1.45, 0.95, 1.35], [-1.45, 0.95, -1.75], [1.45, 0.95, -1.75]];

    const matCore = new THREE.MeshBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false });
    const matBlast = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.84, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const matRingOuter = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const matRingInner = new THREE.MeshBasicMaterial({ color: 0x80f0ff, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const matRay = new THREE.MeshBasicMaterial({ color: 0xfff8e7, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });

    const emitters = [];
    for (let i = 0; i < pts.length; i++) {
      const [cx, cy, cz] = pts[i];
      const em = new THREE.Group();
      em.position.set(cx, cy, cz);
      const outDir = new THREE.Vector3(cx, 0.22, cz).normalize();
      em.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), outDir);
      em.visible = false;

      // Focused directional EFP plasma blast cone
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.88, 4.4, 14, 1, true), matBlast);
      cone.rotation.x = -Math.PI * 0.5;
      cone.position.z = 2.2;
      em.add(cone);

      // High-intensity blue-white radar-cued ignition flash core
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 10), matCore);
      core.position.z = 0.65;
      em.add(core);

      // Dual counter-propagating concussion shockwave rings (outer blast + inner pressure wave)
      const ringOuter = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.98, 22), matRingOuter);
      ringOuter.position.z = 2.4;
      em.add(ringOuter);

      const ringInner = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.56, 18), matRingInner);
      ringInner.position.z = 1.6;
      em.add(ringInner);

      // 8 crisp tungsten fragmentation streaks fanning in a tight 28-deg directional kill cone
      const rayGrp = new THREE.Group();
      for (let r = 0; r < 8; r++) {
        const ang = (r / 8) * Math.PI * 2 + i * 0.35;
        const spread = 0.24;
        const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.032, 4.2, 5), matRay);
        ray.rotation.x = Math.PI * 0.5;
        ray.rotation.z = Math.cos(ang) * spread;
        ray.rotation.y = Math.sin(ang) * spread;
        ray.position.set(Math.cos(ang) * 0.48, Math.sin(ang) * 0.48, 2.5);
        rayGrp.add(ray);
      }
      em.add(rayGrp);

      grp.add(em);
      emitters.push({ em, cone, core, ringOuter, ringInner, rayGrp, pos: [cx, cy, cz], outDir });
    }

    grp.userData.apsEmitters = emitters;
    grp.userData.updateApsFx = (fracRemaining, activeIdx) => {
      const f = Math.max(0, Math.min(1, fracRemaining || 0));
      const prog = 1.0 - f; // 0 = ignition, 1 = dissipated
      const selIdx = (typeof activeIdx === "number" && activeIdx >= 0 && activeIdx < emitters.length) ? activeIdx : 0;

      matCore.opacity = Math.max(0, Math.min(1, f * 1.35));
      matBlast.opacity = Math.max(0, f * 0.90);
      matRingOuter.opacity = Math.max(0, f * 0.80);
      matRingInner.opacity = Math.max(0, f * 0.85);
      matRay.opacity = Math.max(0, f * 0.95);

      const coneScaleZ = 0.40 + prog * 1.75;
      const coneScaleXY = 0.35 + prog * 1.35;
      const outerScale = 0.50 + prog * 2.85;
      const innerScale = 0.40 + prog * 1.95;

      for (let i = 0; i < emitters.length; i++) {
        const e = emitters[i];
        const isHit = (i === selIdx);
        e.em.visible = isHit;
        if (!isHit) continue;
        e.cone.scale.set(coneScaleXY, coneScaleZ, coneScaleXY);
        e.core.scale.setScalar(0.45 + f * 1.05);
        e.ringOuter.scale.setScalar(outerScale);
        e.ringOuter.position.z = 1.4 + prog * 4.8;
        e.ringInner.scale.setScalar(innerScale);
        e.ringInner.position.z = 0.9 + prog * 3.2;
        e.rayGrp.scale.set(0.65 + prog * 0.95, 0.65 + prog * 0.95, 0.55 + prog * 1.45);
      }
    };

    return grp;
  }

  function registerShellMats(chassis, matObj) {
    if (!chassis || !matObj) return;
    if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
    const list = Array.isArray(matObj) ? matObj : Object.values(matObj);
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (m && chassis.userData.extraShellMats.indexOf(m) === -1) {
        chassis.userData.extraShellMats.push(m);
      }
    }
  }

  /**
   * Builds a dynamic closed-loop track side compatible with builder_vehicle_assembly.js's
   * updateClosedTrack() so tracks wrap tightly around sprockets, idlers & live suspension wheels.
   */
  function buildClosedTrackSide(root, opts) {
    const sx = opts.sx || 1;
    const tx = opts.tx !== undefined ? opts.tx : sx * 1.44;
    const trackW = opts.trackW || 0.74;
    const matTrack = opts.matTrack || new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.92, metalness: 0.20 });
    const matGrouser = opts.matGrouser || new THREE.MeshStandardMaterial({ color: 0x262b30, roughness: 0.65, metalness: 0.58 });
    const nSpans = opts.nSpans || 22;
    const nCleats = opts.nCleats || 54;

    const geoSpan = new THREE.BoxGeometry(trackW, opts.spanH || 0.10, opts.spanL || 0.72);
    const geoCleat = new THREE.BoxGeometry(trackW + 0.04, opts.cleatH || 0.065, opts.cleatL || 0.14);

    const spanInst = new THREE.InstancedMesh(geoSpan, matTrack, nSpans);
    spanInst.castShadow = false;
    spanInst.receiveShadow = true;
    spanInst.frustumCulled = false;
    root.add(spanInst);

    const cleatInst = new THREE.InstancedMesh(geoCleat, matGrouser, nCleats);
    cleatInst.castShadow = false;
    cleatInst.receiveShadow = false;
    cleatInst.frustumCulled = false;
    root.add(cleatInst);

    return {
      sx, tx, spanInst, cleatInst, nSpans, nCleats,
      zF: opts.zF, zFN: opts.zFN, zR: opts.zR, zRT: opts.zRT,
      yTop: opts.yTop, yFrontBot: opts.yFrontBot, yRearBot: opts.yRearBot
    };
  }

  KK.SilverDirectiveKit = {
    seededRand,
    getHollowTubeGeoZ,
    makeHollowTubeZ,
    makeBoreLinerZ,
    makeWinterBasaltTex,
    makeSideDecalTex,
    createMaterials,
    buildHardKillApsRig,
    registerShellMats,
    buildClosedTrackSide
  };
})();
