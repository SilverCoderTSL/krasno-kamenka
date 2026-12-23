// ============================================================================
// KRASNO-KAMENKA — THE TONK MUSEUM SHARED HISTORICAL KIT (KK.TonkMuseumKit)
// Authentic matte historical steel paints (US Olive Drab, Soviet 4BO Green,
// 1943 Tunisia Dunkelgelb, 1944 3-Tone Ambush, British Bronze/NATO Green,
// Desert Dorchester Sand), stenciled museum markings, hollow gun bores,
// live closed-loop tracks, and clean War Thunder 3D cutaway X-Ray helpers.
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

  function makeHistoricalPaintTex(scheme = "olive_drab", seed = 101) {
    const key = `tm_paint_${scheme}_${seed}`;
    if (_texCache.has(key)) return _texCache.get(key);
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 256;
    const g = cv.getContext("2d");
    const rand = seededRand(seed);

    const palettes = {
      olive_drab:  ["#495339", "#3f4831", "#525d42"],
      soviet_4bo:  ["#3f4d34", "#35412b", "#4a5a3d"],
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
      for (let i = 0; i < 24; i++) {
        g.fillStyle = rand() > 0.5 ? pal[1] : pal[2];
        g.globalAlpha = 0.22;
        g.fillRect(rand() * 512, rand() * 256, 36 + rand() * 80, 18 + rand() * 44);
      }
      g.globalAlpha = 1.0;
    }

    // Subtle rolled/cast steel grain & weld seams
    g.strokeStyle = "rgba(18, 20, 16, 0.35)";
    g.lineWidth = 2;
    g.strokeRect(4, 4, 504, 248);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = rand() > 0.5 ? "rgba(235,230,210,0.09)" : "rgba(15,15,12,0.18)";
      g.lineWidth = 1;
      const sx = rand() * 512, sy = rand() * 256;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rand() - 0.5) * 26, sy + (rand() - 0.5) * 12); g.stroke();
    }
    const grime = g.createLinearGradient(0, 180, 0, 256);
    grime.addColorStop(0, "rgba(38, 30, 20, 0)");
    grime.addColorStop(1, "rgba(38, 30, 20, 0.36)");
    g.fillStyle = grime;
    g.fillRect(0, 180, 512, 76);

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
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

  function createMaterials(scheme = "olive_drab", seed = 101) {
    const tex = makeHistoricalPaintTex(scheme, seed);
    return {
      matHull: new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.24 }),
      matTurret: new THREE.MeshStandardMaterial({ map: tex, roughness: 0.70, metalness: 0.26 }),
      matDark: new THREE.MeshStandardMaterial({ color: 0x1e211d, roughness: 0.78, metalness: 0.38 }),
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

  function buildSimpleXray(tankTurretPivot, tankGunPitch, opts) {
    const matXEng = new THREE.MeshStandardMaterial({ color: 0xee7722, emissive: 0x7a3408, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.65 });
    const matXCrew = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.45, roughness: 0.45, metalness: 0.35 });
    const matXBreech = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x334155, emissiveIntensity: 0.4, roughness: 0.38, metalness: 0.72 });
    const matXAmmo = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.5, roughness: 0.32, metalness: 0.75 });
    const matXRam = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0x991b1b, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.6 });

    const xrayRoot = new THREE.Group();
    xrayRoot.add(makeBox(opts.engW || 1.35, opts.engH || 0.68, opts.engL || 1.75, matXEng, 0, opts.engY || 1.15, opts.engZ || -1.65));
    xrayRoot.add(makeBox(opts.crewW || 1.48, opts.crewH || 0.66, opts.crewL || 1.25, matXCrew, 0, opts.crewY || 1.18, opts.crewZ || 1.45));

    const turX = new THREE.Group();
    turX.position.copy(tankTurretPivot.position);

    const gunPivotX = new THREE.Group();
    gunPivotX.position.copy(tankGunPitch.position);
    const breechX = new THREE.Group();
    const bZ = opts.breechBaseZ !== undefined ? opts.breechBaseZ : -0.52;
    breechX.position.set(0, 0, bZ);
    breechX.add(makeBox(0.38, 0.34, opts.breechL || 0.92, matXBreech, 0, 0, 0));
    gunPivotX.add(breechX);
    turX.add(gunPivotX);

    const rackShells = [];
    const nPerSide = opts.shellsPerSide || 8;
    const rX = opts.rackX || 0.48;
    const rY = opts.rackY || 0.30;
    const rZ = opts.rackZ || -0.78;
    const sLen = opts.shellLen || 0.72;
    for (let side = -1; side <= 1; side += 2) {
      for (let r = 0; r < nPerSide; r++) {
        const col = r % 2, row = Math.floor(r / 2);
        const shM = makeCyl(0.040, 0.040, sLen, 7, matXAmmo, side * (rX + col * 0.14), rY + row * 0.12, rZ, Math.PI * 0.5, 0, 0);
        turX.add(shM);
        rackShells.push(shM);
      }
    }
    const ramShell = makeCyl(0.044, 0.044, sLen, 7, matXRam, 0, tankGunPitch.position.y, rZ, Math.PI * 0.5, 0, 0);
    ramShell.visible = false;
    const ramRod = makeCyl(0.028, 0.028, sLen, 6, matXBreech, 0, tankGunPitch.position.y, rZ - 0.32, Math.PI * 0.5, 0, 0);
    turX.add(ramShell, ramRod);

    return {
      xrayRoot, turX, breechX, gunPivotX, rackShells, ramShell, ramRod,
      breechBaseZ: bZ, ramShellBaseZ: rZ, ramRodBaseZ: rZ - 0.32, ramStroke: 0.90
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
    buildSimpleXray
  };
})();
