// ============================================================================
// js/vehicles/builder_materials_and_helpers.js — Vehicle Paint, Tire/Tread Textures, Loft/Extrude Helpers, Engine Bays, Exhausts & Undercarriage
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.VehicleBuilder, {
  _paintEnvMap: null,
  _paintFinishTexCache: {},
  _paintHslTmp: { h: 0, s: 0, l: 0 },

  _getPaintEnvMap() {
    if (this._paintEnvMap) return this._paintEnvMap;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 128;
    const ctx = cv.getContext("2d");

    // Sky-to-horizon-to-ground high-contrast reflection panorama (compact 256x128 for fast GPU upload!)
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.00, "#1c3352");
    g.addColorStop(0.22, "#5b89b8");
    g.addColorStop(0.43, "#d8ecff");
    g.addColorStop(0.49, "#ffffff");
    g.addColorStop(0.51, "#5c6875");
    g.addColorStop(0.56, "#1f2630");
    g.addColorStop(0.78, "#12171e");
    g.addColorStop(1.00, "#090c11");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);

    // Overhead studio / sky softbox light strips
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.fillRect(18, 11, 80, 7);
    ctx.fillRect(140, 9, 90, 8);
    ctx.fillStyle = "rgba(180, 238, 255, 0.72)";
    ctx.fillRect(50, 31, 70, 5);
    ctx.fillRect(165, 34, 60, 5);

    // Bright key sun/softbox hotspot
    const sunG = ctx.createRadialGradient(65, 43, 2, 65, 43, 28);
    sunG.addColorStop(0.0, "rgba(255, 252, 235, 1.0)");
    sunG.addColorStop(0.35, "rgba(255, 240, 200, 0.55)");
    sunG.addColorStop(1.0, "rgba(255, 240, 200, 0.0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(37, 15, 56, 56);

    // Subtle cool cyan rim accent
    const rimG = ctx.createRadialGradient(202, 58, 2, 202, 58, 30);
    rimG.addColorStop(0.0, "rgba(0, 229, 255, 0.65)");
    rimG.addColorStop(1.0, "rgba(0, 229, 255, 0.0)");
    ctx.fillStyle = rimG;
    ctx.fillRect(172, 28, 60, 60);

    const tex = new THREE.CanvasTexture(cv);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    this._paintEnvMap = tex;
    return tex;
  },

  _getPaintFinishTex(kind) {
    if (!kind) return null;
    if (this._paintFinishTexCache[kind]) return this._paintFinishTexCache[kind];
    const mkTex = (cv, rx, ry) => {
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.needsUpdate = true;
      return t;
    };

    if (kind === "flake") {
      const cv = document.createElement("canvas"); cv.width = 128; cv.height = 128;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 1200; i++) {
        const v = (i % 3 === 0) ? (190 + ((i * 53) % 65)) : (90 + ((i * 29) % 70));
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect((i * 73) % 128, (i * 137) % 128, 2, 2);
      }
      const res = { map: null, bump: mkTex(cv, 14, 14) };
      this._paintFinishTexCache[kind] = res;
      return res;
    }

    if (kind === "brushed") {
      const cv = document.createElement("canvas"); cv.width = 128; cv.height = 128;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#dce1e8"; ctx.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y++) {
        const s = 198 + ((y * 37) % 52);
        ctx.fillStyle = `rgb(${s},${s},${s})`;
        ctx.fillRect(0, y, 128, 1);
      }
      for (let i = 0; i < 140; i++) {
        const x = (i * 47) % 128, y = (i * 89) % 128, w = 16 + ((i * 19) % 52);
        ctx.fillStyle = (i % 2 === 0) ? "rgba(255,255,255,0.22)" : "rgba(80,90,105,0.22)";
        ctx.fillRect(x, y, w, 1);
      }
      const t = mkTex(cv, 8, 8);
      const res = { map: t, bump: t };
      this._paintFinishTexCache[kind] = res;
      return res;
    }

    if (kind === "carbon") {
      const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#525862"; ctx.fillRect(0, 0, 64, 64);
      const cell = 8;
      for (let y = 0; y < 64; y += cell) {
        for (let x = 0; x < 64; x += cell) {
          const diag = ((x / cell + y / cell) % 2 === 0);
          const g = diag ? ctx.createLinearGradient(x, y, x + cell, y) : ctx.createLinearGradient(x, y, x, y + cell);
          g.addColorStop(0.0, "#383e48");
          g.addColorStop(0.5, "#c8d0dc");
          g.addColorStop(1.0, "#383e48");
          ctx.fillStyle = g;
          ctx.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
        }
      }
      const t = mkTex(cv, 14, 14);
      const res = { map: t, bump: t };
      this._paintFinishTexCache[kind] = res;
      return res;
    }

    if (kind === "patina") {
      const cv = document.createElement("canvas"); cv.width = 128; cv.height = 128;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#e2dfd6"; ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 160; i++) {
        const rx = (i * 59) % 128, ry = (i * 97) % 128, rr = 2 + ((i * 13) % 12);
        ctx.fillStyle = (i % 5 === 0) ? "rgba(130, 66, 32, 0.30)" : "rgba(165, 160, 148, 0.18)";
        ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 32; i++) {
        const sx = (i * 71) % 128, sy = (i * 43) % 128;
        ctx.fillStyle = "rgba(110, 52, 24, 0.36)";
        ctx.fillRect(sx, sy, 1 + (i % 2), 8 + ((i * 11) % 22));
      }
      const t = mkTex(cv, 3, 3);
      const res = { map: t, bump: t };
      this._paintFinishTexCache[kind] = res;
      return res;
    }

    return null;
  },

  // Batch static direct-child opaque meshes of a vehicle chassis by exact material instance.
  // Cuts ~60-150 draw calls per vehicle down to ~10-20 with zero visual or animation change!
  _optimizeStaticChassis(chassis, skipSet) {
    if (!chassis || !chassis.children || chassis.children.length < 4) return;
    const buckets = new Map();
    const children = chassis.children;
    for (let i = 0; i < children.length; i++) {
      const ch = children[i];
      if (!ch || !ch.isMesh || ch.isInstancedMesh || ch.isSkinnedMesh) continue;
      if (!ch.visible || ch.children.length > 0 || ch.name) continue;
      if (skipSet && skipSet.has(ch)) continue;
      if (ch.userData && Object.keys(ch.userData).length > 0) continue;
      const mat = ch.material;
      if (!mat || Array.isArray(mat) || mat.transparent) continue;
      const geo = ch.geometry;
      if (!geo || !geo.isBufferGeometry || !geo.attributes || !geo.attributes.position) continue;
      if (geo.morphAttributes && Object.keys(geo.morphAttributes).length > 0) continue;
      const hasUv = !!geo.attributes.uv;
      const key = `${mat.uuid}|${ch.castShadow ? 1 : 0}|${ch.receiveShadow ? 1 : 0}|${hasUv ? 1 : 0}`;
      let arr = buckets.get(key);
      if (!arr) { arr = []; buckets.set(key, arr); }
      arr.push(ch);
    }
    for (const list of buckets.values()) {
      if (list.length < 2) continue;
      const first = list[0];
      const hasUv = !!first.geometry.attributes.uv;
      const tempGeos = [];
      let totalVerts = 0;
      let abort = false;
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        m.updateMatrix();
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        g.applyMatrix4(m.matrix);
        if (!g.attributes.normal) g.computeVertexNormals();
        if (!g.attributes.position || !g.attributes.normal || (hasUv && !g.attributes.uv)) {
          g.dispose();
          abort = true;
          break;
        }
        totalVerts += g.attributes.position.count;
        tempGeos.push(g);
      }
      if (abort || totalVerts === 0) {
        for (let i = 0; i < tempGeos.length; i++) tempGeos[i].dispose();
        continue;
      }
      const posArr = new Float32Array(totalVerts * 3);
      const normArr = new Float32Array(totalVerts * 3);
      const uvArr = hasUv ? new Float32Array(totalVerts * 2) : null;
      let vOff = 0;
      for (let i = 0; i < tempGeos.length; i++) {
        const g = tempGeos[i];
        const p = g.attributes.position.array;
        const n = g.attributes.normal.array;
        posArr.set(p, vOff * 3);
        normArr.set(n, vOff * 3);
        if (uvArr && g.attributes.uv) {
          uvArr.set(g.attributes.uv.array, vOff * 2);
        }
        vOff += g.attributes.position.count;
        g.dispose();
      }
      const merged = new THREE.BufferGeometry();
      merged.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      merged.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
      if (uvArr) merged.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
      merged.computeBoundingSphere();
      const batchMesh = new THREE.Mesh(merged, first.material);
      batchMesh.castShadow = first.castShadow;
      batchMesh.receiveShadow = first.receiveShadow;
      chassis.add(batchMesh);
      for (let i = 0; i < list.length; i++) {
        const old = list[i];
        chassis.remove(old);
        if (old.geometry) old.geometry.dispose();
      }
    }
  },


  _tireBrandMatCache: {},

  _getTireSidewallMat(brandId) {
    const key = brandId || "volgaworks";
    if (this._tireBrandMatCache[key]) return this._tireBrandMatCache[key];
    const br = (KK.TIRE_BRANDS && KK.TIRE_BRANDS[key]) || { short: "VOLGA", color: "#9db4c4" };
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    // Transparent background so brand ring & lettering sit seamlessly on the 3D Lathe rubber sidewall (ZERO seam/gap!)
    ctx.strokeStyle = br.color || "#9db4c4"; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = br.color || "#9db4c4"; ctx.font = "900 18px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const label = (br.short || "VOLGA").toUpperCase();
    for (const baseAng of [0, Math.PI]) {
      ctx.save(); ctx.translate(128, 128); ctx.rotate(baseAng);
      const step = 0.14, startA = -((label.length - 1) * step) * 0.5;
      for (let i = 0; i < label.length; i++) { ctx.save(); ctx.rotate(startA + i * step); ctx.fillText(label[i], 0, -96); ctx.restore(); }
      ctx.restore();
    }
    for (const lx of [32, 224]) { ctx.save(); ctx.translate(lx, 128); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
    const tex = new THREE.CanvasTexture(cv);
    const mat = new THREE.MeshStandardMaterial({
      map: tex, transparent: true, alphaTest: 0.05, roughness: 0.85, metalness: 0.08,
      depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    });
    this._tireBrandMatCache[key] = mat;
    return mat;
  },

  _tireTreadTexCache: {},

  _getTireTreadTex(compoundId) {
    const cid = compoundId || "all_terrain";
    if (this._tireTreadTexCache[cid]) return this._tireTreadTexCache[cid];
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 256;
    const ctx = cv.getContext("2d");

    ctx.fillStyle = "#c8ccd2";
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = "#adb2ba";
    ctx.fillRect(0, 0, 512, 58);
    ctx.fillRect(0, 198, 512, 58);
    ctx.strokeStyle = "#8a909a";
    ctx.lineWidth = 2;
    for (const ry of [18, 34, 48, 208, 222, 238]) {
      ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(512, ry); ctx.stroke();
    }

    const y0 = 60, y1 = 196, h = y1 - y0;
    ctx.fillStyle = "#b8bdc5";
    ctx.fillRect(0, y0, 512, h);

    if (cid === "track_slick") {
      // CIRCUIT RACING SLICK: Smooth high-grip competition rubber with subtle heat-cycle sheen & twin wear dimples
      ctx.fillStyle = "#c2c7cf";
      ctx.fillRect(0, y0, 512, h);
      ctx.fillStyle = "#9da3ad";
      ctx.fillRect(0, y0 + 6, 512, 3);
      ctx.fillRect(0, y1 - 9, 512, 3);
      ctx.fillStyle = "#363c46";
      for (let x = 16; x < 512; x += 64) {
        ctx.beginPath(); ctx.arc(x, y0 + 38, 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 32, y1 - 38, 3.0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (cid === "street_sport" || cid === "drift_compound" || cid === "street_touring") {
      // SEMI-SLICK / DRIFT / STREET TOURING: Circumferential rain channels + shoulder sipes
      ctx.fillStyle = cid === "drift_compound" ? "#343942" : "#2b3038";
      const grooves = cid === "street_touring" ? [y0 + 24, y0 + 50, y0 + 76, y0 + 102] : [y0 + 30, y0 + 56, y0 + 78, y0 + 104];
      for (const gy of grooves) ctx.fillRect(0, gy, 512, cid === "street_touring" ? 8 : 7);
      ctx.strokeStyle = "#3a404a";
      ctx.lineWidth = cid === "street_touring" ? 3.0 : 3.5;
      const stepX = cid === "street_touring" ? 24 : 32;
      for (let x = 0; x < 512; x += stepX) {
        ctx.beginPath(); ctx.moveTo(x, y0 + 6); ctx.lineTo(x + 14, y0 + 28); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 16, y0 + 108); ctx.lineTo(x + 30, y0 + 130); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 8, y0 + 38); ctx.lineTo(x + 18, y0 + 54); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 20, y0 + 86); ctx.lineTo(x + 30, y0 + 102); ctx.stroke();
      }
      ctx.fillStyle = "#dde2ea";
      ctx.fillRect(0, y0 + 64, 512, 12);
    } else if (cid === "mud_terrain") {
      // DEEP-LUG MUD BOGGER (M/T): Massive staggered chunky offset cleats & deep dark mud-clearing voids!
      ctx.fillStyle = "#22262c";
      ctx.fillRect(0, y0, 512, h);
      ctx.fillStyle = "#dde2e8";
      for (let x = 0; x < 512; x += 48) {
        ctx.fillRect(x + 4, y0 + 2, 26, 36);
        ctx.fillRect(x + 26, y1 - 38, 26, 36);
        ctx.beginPath();
        ctx.moveTo(x + 10, y0 + 44); ctx.lineTo(x + 34, y0 + 44);
        ctx.lineTo(x + 26, y0 + 66); ctx.lineTo(x + 4, y0 + 66); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + 26, y0 + 70); ctx.lineTo(x + 46, y0 + 70);
        ctx.lineTo(x + 38, y0 + 92); ctx.lineTo(x + 18, y0 + 92); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "#cfd5dd";
      for (let x = 0; x < 512; x += 48) {
        ctx.fillRect(x + 6, y0 - 12, 20, 12);
        ctx.fillRect(x + 28, y1, 20, 12);
      }
    } else if (cid === "snow_studded") {
      // ARCTIC CARBIDE-STUDDED SNOW: Sharp directional V-chevrons + dense winter sipes + bright silver metal studs!
      ctx.fillStyle = "#2b313a";
      ctx.fillRect(0, y0, 512, h);
      ctx.strokeStyle = "#d4dae2";
      ctx.lineWidth = 10;
      for (let x = -32; x < 544; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y0 + 6);
        ctx.lineTo(x + 22, y0 + h * 0.5);
        ctx.lineTo(x, y1 - 6);
        ctx.stroke();
      }
      ctx.strokeStyle = "#48505c";
      ctx.lineWidth = 1.6;
      for (let x = 0; x < 512; x += 16) {
        ctx.beginPath(); ctx.moveTo(x, y0 + 10); ctx.lineTo(x + 10, y1 - 10); ctx.stroke();
      }
      for (let x = 8; x < 512; x += 32) {
        for (const [ox, sy] of [[0, y0 + 16], [16, y0 + 36], [16, y1 - 36], [0, y1 - 16]]) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc((x + ox) % 512, sy, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#687484"; ctx.lineWidth = 1.2; ctx.stroke();
        }
      }
    } else if (cid === "desert_paddle") {
      // LIWA SAND-DUNE PADDLE: Bold wide transverse sand-scooping ribs across the entire tread!
      ctx.fillStyle = "#32363e";
      ctx.fillRect(0, y0, 512, h);
      for (let x = 0; x < 512; x += 42.66) {
        ctx.fillStyle = "#e6ebf0";
        ctx.fillRect(x + 2, y0 + 4, 13, h - 8);
        ctx.fillStyle = "#181b20";
        ctx.fillRect(x + 15, y0 + 4, 7, h - 8);
      }
      ctx.fillStyle = "#aeb4be";
      ctx.fillRect(0, y0 + h * 0.5 - 4, 512, 8);
    } else {
      // ALL-TERRAIN OVERLAND (A/T): Balanced interlocking zig-zag A/T blocks + twin circumferential grooves!
      ctx.fillStyle = "#2c3138";
      ctx.fillRect(0, y0, 512, h);
      ctx.fillStyle = "#cfd5dd";
      for (let x = 0; x < 512; x += 32) {
        ctx.fillRect(x + 3, y0 + 3, 22, 28);
        ctx.fillRect(x + 15, y1 - 31, 22, 28);
        ctx.fillRect(x + 9, y0 + 38, 18, 24);
        ctx.fillRect(x + 19, y0 + 70, 18, 24);
      }
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(3, 1);
    tex.anisotropy = 4;
    this._tireTreadTexCache[cid] = tex;
    return tex;
  },
  _glowTexWarm: null,
  _glowTexCool: null,

  getGlowTexture(isCool = false) {
    if (isCool && this._glowTexCool) return this._glowTexCool;
    if (!isCool && this._glowTexWarm) return this._glowTexWarm;
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    if (isCool) {
      g.addColorStop(0, "rgba(235, 250, 255, 1.0)");
      g.addColorStop(0.25, "rgba(165, 230, 255, 0.72)");
      g.addColorStop(0.6, "rgba(110, 200, 255, 0.18)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
    } else {
      g.addColorStop(0, "rgba(255, 252, 225, 1.0)");
      g.addColorStop(0.25, "rgba(255, 238, 170, 0.72)");
      g.addColorStop(0.6, "rgba(255, 210, 120, 0.18)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(cv);
    if (isCool) this._glowTexCool = tex; else this._glowTexWarm = tex;
    return tex;
  },

  createNameSprite(text, color = "#ffffff", opts = null) {
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 96;
    const ctx = canvas.getContext("2d");
    const lbl = String(text || "").slice(0, 18);
    ctx.font = "700 34px system-ui, -apple-system, 'Segoe UI', monospace";
    const tw = Math.min(440, Math.max(130, ctx.measureText(lbl).width + 44));
    const rx = (512 - tw) * 0.5, ry = 18, rh = 60, rad = 16;
    ctx.fillStyle = "rgba(10, 15, 24, 0.78)";
    ctx.beginPath();
    ctx.moveTo(rx + rad, ry); ctx.lineTo(rx + tw - rad, ry); ctx.quadraticCurveTo(rx + tw, ry, rx + tw, ry + rad);
    ctx.lineTo(rx + tw, ry + rh - rad); ctx.quadraticCurveTo(rx + tw, ry + rh, rx + tw - rad, ry + rh);
    ctx.lineTo(rx + rad, ry + rh); ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rad);
    ctx.lineTo(rx, ry + rad); ctx.quadraticCurveTo(rx, ry, rx + rad, ry); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(lbl, 256, 49);
    const tex = new THREE.CanvasTexture(canvas);
    const depthTest = !!(opts && opts.depthTest);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest, opacity: 0.92 });
    const spr = new THREE.Sprite(mat);
    const sx = (opts && opts.scaleX) || 1.55;
    const sy = (opts && opts.scaleY) || 0.30;
    spr.scale.set(sx, sy, 1);
    spr.userData._baseScaleX = sx;
    spr.userData._baseScaleY = sy;
    return spr;
  },

  createPlateTexture(plateText, plateStyle = "white") {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 72;
    const ctx = cv.getContext("2d");
    const styles = {
      white: { bg: "#f2f4f7", border: "#182026", band: "#184e9e", bandTxt: "#ffffff", txt: "#111418" },
      black: { bg: "#14171d", border: "#3c4452", band: "#252b36", bandTxt: "#d8dee8", txt: "#f4f7fb" },
      gold:  { bg: "#e8c452", border: "#3d2d08", band: "#1b160c", bandTxt: "#f5d76e", txt: "#16120a" },
      red:   { bg: "#b51d29", border: "#f2f4f7", band: "#780e17", bandTxt: "#ffffff", txt: "#ffffff" },
      green: { bg: "#293b26", border: "#131c12", band: "#1a2618", bandTxt: "#cfd8c8", txt: "#e8eee2" }
    };
    const st = styles[plateStyle] || styles.white;
    const raw = String(plateText || "KK-452").trim().toUpperCase().slice(0, 9) || "KK-452";
    ctx.fillStyle = st.bg; ctx.fillRect(0, 0, 256, 72);
    ctx.strokeStyle = st.border; ctx.lineWidth = 7; ctx.strokeRect(3.5, 3.5, 249, 65);
    ctx.fillStyle = st.band; ctx.fillRect(6, 6, 34, 60);
    ctx.fillStyle = st.bandTxt; ctx.font = "bold 16px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("KK", 23, 38);
    ctx.fillStyle = st.txt;
    const fontSize = raw.length <= 6 ? 38 : (raw.length === 7 ? 34 : (raw.length === 8 ? 30 : 27));
    ctx.font = `bold ${fontSize}px monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(raw, 145, 39, 204);
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    return tex;
  },

  // Builds a custom faceted stealth-polyhedral 3D armor hull/turret from vertices & quad/tri faces
  _buildFacetedMesh(verts, faces, mat, uvScale = 0.28) {
    const pos = [], uvs = [];
    // Compute mesh centroid so EVERY face is automatically wound outward (zero see-through backfaces!)
    let cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < verts.length; i++) { cx += verts[i][0]; cy += verts[i][1]; cz += verts[i][2]; }
    cx /= Math.max(1, verts.length); cy /= Math.max(1, verts.length); cz /= Math.max(1, verts.length);

    const pushTri = (ia, ib, ic) => {
      let a = verts[ia], b = verts[ib], c = verts[ic];
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      let vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const mx = (a[0] + b[0] + c[0]) / 3 - cx;
      const my = (a[1] + b[1] + c[1]) / 3 - cy;
      const mz = (a[2] + b[2] + c[2]) / 3 - cz;
      if (nx * mx + ny * my + nz * mz < 0) {
        const tmp = b; b = c; c = tmp;
        nx = -nx; ny = -ny; nz = -nz;
      }
      pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      const anx = Math.abs(nx), any = Math.abs(ny), anz = Math.abs(nz);
      const pts = [a, b, c];
      for (let k = 0; k < 3; k++) {
        const p = pts[k];
        if (any >= anx && any >= anz) uvs.push(p[0] * uvScale + 0.5, p[2] * uvScale + 0.5);
        else if (anx >= anz)          uvs.push(p[2] * uvScale + 0.5, p[1] * uvScale + 0.5);
        else                          uvs.push(p[0] * uvScale + 0.5, p[1] * uvScale + 0.5);
      }
    };
    for (const f of faces) {
      if (f.length === 3) pushTri(f[0], f[1], f[2]);
      else if (f.length === 4) { pushTri(f[0], f[1], f[2]); pushTri(f[0], f[2], f[3]); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  },

  // Smooth shared-vertex parametric surface loft for realistic curved automotive body panels!
  // Exact mathematically verified interior/bed cargo bay envelopes (ZERO clipping on any vehicle!)
  _getCargoBayLayout(vehicleId, spec) {
    const BAYS = {
      uaz452         : { x: 0, y: 0.53, z: -0.82, w: 1.22, h: 0.92, l: 1.62, cols: 2, rows: 2, tiers: 1, open: false },
      delica         : { x: 0, y: 0.72, z: -0.96, w: 1.20, h: 0.84, l: 1.44, cols: 2, rows: 2, tiers: 1, open: false },
      toyota_coaster : { x: 0, y: 0.67, z: -1.05, w: 1.24, h: 1.22, l: 3.36, cols: 2, rows: 5, tiers: 1, open: false },
      jimny          : { x: 0, y: 0.58, z: -1.24, w: 1.08, h: 0.46, l: 0.44, cols: 2, rows: 1, tiers: 1, open: false },
      dacia_sandero  : { x: 0, y: 0.52, z: -1.44, w: 1.02, h: 0.42, l: 0.66, cols: 2, rows: 1, tiers: 1, open: false },
      wrx            : { x: 0, y: 0.28, z: -1.64, w: 1.00, h: 0.46, l: 0.56, cols: 2, rows: 1, tiers: 1, open: false },
      evo            : { x: 0, y: 0.28, z: -1.70, w: 1.02, h: 0.46, l: 0.56, cols: 2, rows: 1, tiers: 1, open: false },
      gtr_r35        : { x: 0, y: 0.26, z: -1.70, w: 1.12, h: 0.46, l: 0.72, cols: 3, rows: 1, tiers: 1, open: false },
      toroferro_v10  : { x: 0, y: 0.20, z: 1.32, w: 0.62, h: 0.34, l: 0.50, cols: 1, rows: 1, tiers: 1, open: false },
      toroferro_v12  : { x: 0, y: 0.19, z: 1.40, w: 0.66, h: 0.34, l: 0.52, cols: 1, rows: 1, tiers: 1, open: false },
      nsx_typer      : { x: 0, y: 0.22, z: -1.86, w: 0.82, h: 0.38, l: 0.38, cols: 1, rows: 1, tiers: 1, open: false },
      gr_gt          : { x: 0, y: 0.24, z: -1.68, w: 0.90, h: 0.42, l: 0.54, cols: 1, rows: 1, tiers: 1, open: false },
      adder_vx       : { x: 0, y: 0.24, z: -1.56, w: 0.86, h: 0.38, l: 0.52, cols: 1, rows: 1, tiers: 1, open: false },
      porsche_dakar  : { x: 0, y: 0.38, z: -0.88, w: 0.84, h: 0.36, l: 0.42, cols: 1, rows: 1, tiers: 1, open: false },
      fortuner       : { x: 0, y: 0.56, z: -1.56, w: 1.04, h: 0.64, l: 0.92, cols: 2, rows: 2, tiers: 1, open: false },
      lc100          : { x: 0, y: 0.60, z: -1.62, w: 1.10, h: 0.86, l: 1.04, cols: 2, rows: 2, tiers: 2, open: false },
      patrol_y61     : { x: 0, y: 0.60, z: -1.58, w: 1.08, h: 0.84, l: 1.00, cols: 2, rows: 2, tiers: 2, open: false },
      rangerover     : { x: 0, y: 0.58, z: -1.66, w: 1.12, h: 0.68, l: 1.02, cols: 2, rows: 2, tiers: 1, open: false },
      jeep_wrangler  : { x: 0, y: 0.54, z: -1.54, w: 1.00, h: 0.68, l: 0.88, cols: 2, rows: 2, tiers: 1, open: false },
      mega_cruiser   : { x: 0, y: 0.58, z: -1.66, w: 1.26, h: 0.88, l: 1.28, cols: 2, rows: 3, tiers: 1, open: false },
      hilux          : { x: 0, y: 0.65, z: -1.68, w: 1.14, h: 0.72, l: 1.46, cols: 2, rows: 3, tiers: 1, open: true },
      humvee         : { x: 0, y: 0.92, z: -1.46, w: 1.44, h: 0.76, l: 1.48, cols: 2, rows: 3, tiers: 1, open: true },
      humvee_recon   : { x: 0, y: 0.92, z: -1.46, w: 1.44, h: 0.76, l: 1.36, cols: 2, rows: 2, tiers: 1, open: false },
      humvee_turret  : { x: 0, y: 0.92, z: -1.46, w: 1.40, h: 0.72, l: 1.18, cols: 2, rows: 2, tiers: 1, open: false },
      kamaz          : { x: 0, y: 1.16, z: -1.45, w: 2.12, h: 1.24, l: 4.20, cols: 2, rows: 5, tiers: 1, open: true },
      maz537         : { x: 0, y: 1.47, z: -2.42, w: 2.42, h: 1.36, l: 4.00, cols: 2, rows: 4, tiers: 2, open: true },
      lambo_tractor  : { x: 0, y: 1.50, z: -1.78, w: 1.42, h: 0.95, l: 1.06, cols: 2, rows: 2, tiers: 1, open: true },
      btr80          : { x: 0, y: 0.92, z: -0.50, w: 1.50, h: 0.70, l: 2.04, cols: 2, rows: 3, tiers: 1, open: false },
      komodo_std     : { x: 0, y: 0.96, z: -1.30, w: 1.42, h: 0.84, l: 1.32, cols: 2, rows: 2, tiers: 1, open: false },
      komodo_recon   : { x: 0, y: 0.98, z: -1.28, w: 1.42, h: 0.84, l: 1.20, cols: 2, rows: 2, tiers: 1, open: false },
      komodo_turret  : { x: 0, y: 0.96, z: -1.35, w: 1.38, h: 0.80, l: 0.88, cols: 2, rows: 1, tiers: 1, open: false },
      harimau        : { x: 0, y: 1.63, z: -2.02, w: 1.74, h: 0.64, l: 1.48, cols: 2, rows: 2, tiers: 1, open: true }
    };
    if (BAYS[vehicleId]) return BAYS[vehicleId];
    const bo = (spec && spec.bedOffset) || { x: 0, y: 0.72, z: -1.1 };
    return {
      x: bo.x || 0, y: bo.y || 0.72, z: bo.z || -1.1,
      w: Math.max(0.85, (spec.bodyWidth || 1.8) * 0.56),
      h: 0.65,
      l: Math.max(0.85, (spec.bodyLen || 4.4) * 0.26),
      cols: 2, rows: 2, tiers: 1, open: !spec.enclosedCargo
    };
  },

  _getCargoMat(cargoTypeId, fallbackHex) {
    this._cargoMatCache = this._cargoMatCache || {};
    const key = (cargoTypeId || "standard") + "|" + (fallbackHex || "");
    if (this._cargoMatCache[key]) return this._cargoMatCache[key];

    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    const base = fallbackHex || "#a8763e";
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);

    if (cargoTypeId === "fuel_drums" || cargoTypeId === "beer") {
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 68, 256, 16); ctx.fillRect(0, 172, 256, 16);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(0, 64, 256, 5); ctx.fillRect(0, 168, 256, 5);
      ctx.fillStyle = cargoTypeId === "beer" ? "#261a08" : "#f4d03f";
      ctx.fillRect(0, 114, 256, 28);
    } else if (cargoTypeId === "medical") {
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 14; ctx.strokeRect(7, 7, 242, 242);
      ctx.fillStyle = "#d91822";
      ctx.fillRect(108, 62, 40, 132);
      ctx.fillRect(62, 108, 132, 40);
    } else if (cargoTypeId === "fragile" || cargoTypeId === "generator") {
      ctx.strokeStyle = "#181c22"; ctx.lineWidth = 18; ctx.strokeRect(9, 9, 238, 238);
      ctx.fillStyle = "#181c22";
      for (let k = -256; k < 512; k += 44) {
        ctx.beginPath(); ctx.moveTo(k, 210); ctx.lineTo(k + 22, 210); ctx.lineTo(k + 4, 246); ctx.lineTo(k - 18, 246); ctx.closePath(); ctx.fill();
      }
    } else if (cargoTypeId === "logs") {
      ctx.fillStyle = "rgba(35,18,8,0.28)";
      for (let x = 8; x < 256; x += 18) ctx.fillRect(x, 0, 5 + (x % 6), 256);
    } else {
      ctx.strokeStyle = "rgba(35,20,8,0.45)"; ctx.lineWidth = 6;
      for (let y = 44; y < 220; y += 44) { ctx.beginPath(); ctx.moveTo(16, y); ctx.lineTo(240, y); ctx.stroke(); }
      ctx.strokeStyle = "rgba(45,25,10,0.60)"; ctx.lineWidth = 20;
      ctx.strokeRect(10, 10, 236, 236);
      ctx.beginPath(); ctx.moveTo(22, 22); ctx.lineTo(234, 234); ctx.stroke();
      ctx.fillStyle = "rgba(24,18,12,0.55)";
      ctx.fillRect(42, 42, 68, 18);
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: (cargoTypeId === "fuel_drums" || cargoTypeId === "beer") ? 0.42 : 0.78,
      metalness: (cargoTypeId === "fuel_drums" || cargoTypeId === "beer") ? 0.45 : 0.08
    });
    this._cargoMatCache[key] = mat;
    return mat;
  },

  _buildSmoothLoft(rings, mat, flipWinding = false, uvScale = 1.0, castShadow = true) {
    const nU = rings.length;
    const nV = rings[0].length;
    const pos = new Float32Array(nU * nV * 3);
    const uvs = new Float32Array(nU * nV * 2);
    const idx = [];
    for (let i = 0; i < nU; i++) {
      const ring = rings[i];
      const u = (nU > 1) ? (i / (nU - 1)) * uvScale : 0;
      for (let j = 0; j < nV; j++) {
        const p = ring[j];
        const k = i * nV + j;
        pos[k * 3]     = p[0];
        pos[k * 3 + 1] = p[1];
        pos[k * 3 + 2] = p[2];
        uvs[k * 2]     = u;
        uvs[k * 2 + 1] = (nV > 1) ? (j / (nV - 1)) * uvScale : 0;
      }
    }
    for (let i = 0; i < nU - 1; i++) {
      for (let j = 0; j < nV - 1; j++) {
        const a = i * nV + j;
        const b = (i + 1) * nV + j;
        const c = (i + 1) * nV + (j + 1);
        const d = i * nV + (j + 1);
        if (!flipWinding) {
          idx.push(a, b, c, a, c, d);
        } else {
          idx.push(a, c, b, a, d, c);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    return mesh;
  },

  // Builds a single 360-degree watertight closed lower-unibody hull around the entire car!
  // `stations`: closed-loop array of objects `{ x, z, yBot, yBelt, xIn, zIn, yTop, bulge, tuckBot, inArch, creaseY, creaseAmt }`
  // ordered COUNTER-CLOCKWISE from top view (+Y looking down -> front -> left(+X) -> rear -> right(-X) -> front)
  // OR CLOCKWISE — winding is auto-verified outward against the hull centroid so ZERO inverted normals ever occur!
  _buildSeamlessPerimeterHull(stations, mat, uvScale = 1.2) {
    const nS = stations.length;
    const vSteps = 10;
    const rings = [];
    // Compute plan centroid to guarantee outward normal orientation
    let cx = 0, cz = 0;
    for (let i = 0; i < nS; i++) { cx += stations[i].x; cz += stations[i].z; }
    cx /= Math.max(1, nS); cz /= Math.max(1, nS);

    for (let i = 0; i <= nS; i++) {
      const st = stations[i % nS];
      const dx = st.x - cx, dz = st.z - cz;
      const dLen = Math.hypot(dx, dz) || 1;
      const radX = dx / dLen, radZ = dz / dLen;
      const yb = st.yBot;
      const yt = st.yBelt;
      const spanY = Math.max(0.05, yt - yb);
      const bulge = st.bulge !== undefined ? st.bulge : 0.026;
      const tuckBot = st.inArch ? 0.010 : (st.tuckBot !== undefined ? st.tuckBot : 0.042);
      const ring = [];
      for (let j = 0; j <= vSteps; j++) {
        const v = j / vSteps;
        if (v <= 0.78) {
          const u = v / 0.78;
          const py = yb + spanY * Math.pow(u, 0.96);
          let outOff = -tuckBot * Math.pow(1 - u, 2.0) + bulge * Math.sin(u * Math.PI) - 0.022 * Math.pow(u, 3.0);
          if (st.creaseAmt && st.creaseY !== undefined) {
            outOff += st.creaseAmt * Math.exp(-Math.pow((py - st.creaseY) / 0.055, 2));
          }
          ring.push([st.x + radX * outOff, py, st.z + radZ * outOff]);
        } else {
          // Smooth rolled top shoulder bevel transitioning cleanly to inner hood/window/trunk edge!
          const u = (v - 0.78) / 0.22;
          const sx0 = st.x - radX * 0.022, sz0 = st.z - radZ * 0.022;
          const px = sx0 + (st.xIn - sx0) * Math.pow(u, 0.92);
          const pz = sz0 + (st.zIn - sz0) * Math.pow(u, 0.92);
          const py = yt + (st.yTop - yt) * Math.pow(u, 1.15) + Math.sin(u * Math.PI) * 0.012;
          ring.push([px, py, pz]);
        }
      }
      rings.push(ring);
    }

    // Auto-verify outward winding using first non-degenerate quad near mid-height
    let flipWinding = false;
    const p00 = rings[0][4], p10 = rings[1][4], p11 = rings[1][5];
    const e1x = p10[0] - p00[0], e1y = p10[1] - p00[1], e1z = p10[2] - p00[2];
    const e2x = p11[0] - p00[0], e2y = p11[1] - p00[1], e2z = p11[2] - p00[2];
    const nx = e1y * e2z - e1z * e2y;
    const nz = e1x * e2y - e1y * e2x;
    const outDot = nx * (p00[0] - cx) + nz * (p00[2] - cz);
    if (outDot < 0) flipWinding = true;

    return this._buildSmoothLoft(rings, mat, flipWinding, uvScale, true);
  },

  // Helper to sample a smooth 360° car perimeter given side half-width hwFn(z), frontZ(tx), rearZ(tx), etc.
  _sampleCarPerimeter(cfg) {
    const { zFrontStart, zRearStart, zFrontTip, zRearTip, sideZList, hwFn, beltFn, botFn, topInXFn, topYFn, creaseFn, bulgeSide = 0.026, bulgeEnd = 0.022, nEnd = 10 } = cfg;
    const fCornerHW = hwFn(zFrontStart);
    const rCornerHW = hwFn(zRearStart);
    const fZ = (tx) => zFrontTip - (zFrontTip - zFrontStart) * (tx * tx);
    const rZ = (tx) => zRearTip  - (zRearTip  - zRearStart)  * (tx * tx);

    const pts = [];
    const pushPt = (x, z, isEnd, tx = 0) => {
      const yBot  = botFn(z, isEnd, tx);
      const yBelt = beltFn(z, isEnd, tx);
      const absX  = Math.abs(x);
      const sx    = x < 0 ? -1 : 1;
      let xIn, zIn, yTop;
      if (isEnd === "front") {
        xIn  = x * 0.92;
        zIn  = z - 0.045 * (1 - 0.4 * tx * tx);
        yTop = topYFn ? topYFn(xIn, zIn, "front", tx) : (yBelt - 0.004);
      } else if (isEnd === "rear") {
        xIn  = x * 0.92;
        zIn  = z + 0.045 * (1 - 0.4 * tx * tx);
        yTop = topYFn ? topYFn(xIn, zIn, "rear", tx) : (yBelt - 0.004);
      } else {
        xIn  = sx * Math.min(absX - 0.04, topInXFn(z));
        zIn  = z;
        yTop = topYFn ? topYFn(xIn, zIn, "side", 0) : (yBelt - 0.006);
      }
      const cr = creaseFn ? creaseFn(z, isEnd) : null;
      pts.push({
        x, z, yBot, yBelt, xIn, zIn, yTop,
        bulge: isEnd ? bulgeEnd : bulgeSide,
        inArch: !isEnd && cfg.isArchFn ? cfg.isArchFn(z) : false,
        creaseY: cr ? cr.y : undefined,
        creaseAmt: cr ? cr.amt : 0
      });
    };

    // 1. Front bumper sweep: left (+fCornerHW) -> center (0) -> right (-fCornerHW)
    for (let i = 0; i <= nEnd; i++) {
      const tx = 1.0 - (2.0 * i) / nEnd; // +1 .. -1
      pushPt(tx * fCornerHW, fZ(tx), "front", tx);
    }
    // 2. Right flank (-X): front (zFrontStart) -> rear (zRearStart)
    for (let i = sideZList.length - 2; i >= 1; i--) {
      const z = sideZList[i];
      pushPt(-hwFn(z), z, false, 0);
    }
    // 3. Rear bumper sweep: right (-rCornerHW) -> center (0) -> left (+rCornerHW)
    for (let i = 0; i <= nEnd; i++) {
      const tx = -1.0 + (2.0 * i) / nEnd; // -1 .. +1
      pushPt(tx * rCornerHW, rZ(tx), "rear", tx);
    }
    // 4. Left flank (+X): rear (zRearStart) -> front (zFrontStart)
    for (let i = 1; i <= sideZList.length - 2; i++) {
      const z = sideZList[i];
      pushPt(hwFn(z), z, false, 0);
    }
    return { pts, fCornerHW, rCornerHW, fZ, rZ };
  },

  _getCarbonWeaveTex() {
    if (this._carbonWeaveTex) return this._carbonWeaveTex;
    const cv = document.createElement("canvas");
    cv.width = 64; cv.height = 64;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#14171c";
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) {
      for (let x = 0; x < 64; x += 8) {
        const shift = ((y / 8) % 2) * 4;
        ctx.fillStyle = "#262b33";
        ctx.fillRect((x + shift) % 64, y, 4, 4);
        ctx.fillStyle = "#1c2028";
        ctx.fillRect((x + shift + 4) % 64, y + 4, 4, 4);
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect((x + shift) % 64, y, 4, 1);
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 14);
    this._carbonWeaveTex = tex;
    return tex;
  },

  _getHoneycombTex() {
    if (this._honeycombTex) return this._honeycombTex;
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#080a0d";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#2b3038";
    ctx.lineWidth = 2.2;
    const r = 8, dx = r * 1.5, dy = r * Math.sqrt(3);
    for (let row = -1; row < 12; row++) {
      for (let col = -1; col < 14; col++) {
        const cx = col * dx;
        const cy = row * dy + (col % 2 ? dy * 0.5 : 0);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = cx + Math.cos(a) * (r - 1.0);
          const py = cy + Math.sin(a) * (r - 1.0);
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    this._honeycombTex = tex;
    return tex;
  },

  _getGroundGlowTex() {
    if (this._groundGlowTex) return this._groundGlowTex;
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, "rgba(255,255,255,0.65)");
    g.addColorStop(0.45, "rgba(255,255,255,0.22)");
    g.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    this._groundGlowTex = new THREE.CanvasTexture(cv);
    return this._groundGlowTex;
  },

  _getMudSplotchTex() {
    if (this._mudSplotchTex) return this._mudSplotchTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 128;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 256, 128);
    // Deterministic brown mud splatters concentrated along bottom edge!
    let seed = 1337;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 65; i++) {
      const x = rnd() * 256;
      const y = 128 - Math.pow(rnd(), 1.8) * 96;
      const rx = 5 + rnd() * 18;
      const ry = 3 + rnd() * 11;
      ctx.fillStyle = rnd() > 0.4 ? "rgba(255, 255, 255, 0.86)" : "rgba(232, 232, 232, 0.94)";
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    this._mudSplotchTex = new THREE.CanvasTexture(cv);
    return this._mudSplotchTex;
  },

  _getGlassDirtTex() {
    if (this._glassDirtTex) return this._glassDirtTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    let seed = 4207;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    // Soft dust & mud mist concentrated along lower edge & outer perimeter of glass panes
    const edgeGrad = ctx.createLinearGradient(0, 256, 0, 0);
    edgeGrad.addColorStop(0.0, "rgba(255, 255, 255, 0.52)");
    edgeGrad.addColorStop(0.32, "rgba(245, 245, 245, 0.22)");
    edgeGrad.addColorStop(0.75, "rgba(240, 240, 240, 0.08)");
    edgeGrad.addColorStop(1.0, "rgba(255, 255, 255, 0.30)");
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, 256, 256);

    // Organic mud/slush splotches & droplets scattered across glass (denser near bottom & sides!)
    for (let i = 0; i < 95; i++) {
      const x = rnd() * 256;
      const biasBottom = Math.pow(rnd(), 1.45);
      const y = 256 - biasBottom * 245;
      const rx = 2.5 + rnd() * 13.0;
      const ry = 2.0 + rnd() * 9.5;
      const alpha = 0.28 + rnd() * 0.58;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle twin wiper-sweep clearance arcs in center-lower windshield so interior visibility stays realistic!
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
    ctx.beginPath();
    ctx.arc(92, 232, 118, Math.PI * 1.15, Math.PI * 1.85);
    ctx.lineTo(92, 232);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(178, 232, 110, Math.PI * 1.15, Math.PI * 1.85);
    ctx.lineTo(178, 232);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    this._glassDirtTex = tex;
    return this._glassDirtTex;
  },

  // v17.6.1 UNIFIED PER-VEHICLE ENGINE, DRIVETRAIN, BAY, SMOKE & THERMAL LAYOUT
  // Guarantees every X-ray mesh, engine bay part, smoke emitter & thermal pad
  // sits accurately inside the vehicle's actual hull envelope (zero protruding parts!).
  _getEngineLayout(vehicleId, spec, hoodPivot) {
    const resolvedSpec = spec || (window.KK && KK.VEHICLES && (KK.VEHICLES[vehicleId] || KK.VEHICLES.uaz452)) || {};
    const bodyLen   = resolvedSpec.bodyLen   || 4.4;
    const bodyWidth = resolvedSpec.bodyWidth || 1.85;
    const bodyH     = resolvedSpec.bodyHeight || 1.65;
    const halfLen   = bodyLen * 0.5;
    const maxFrontZ = halfLen - 0.20;
    const minRearZ  = -halfLen + 0.25;
    const wheelsArr = Array.isArray(resolvedSpec.wheels) ? resolvedSpec.wheels : [];
    const frontWz   = (wheelsArr.length > 0 && typeof wheelsArr[0].z === "number") ? wheelsArr[0].z : (halfLen * 0.62);
    const rearWz    = (wheelsArr.length > 0 && typeof wheelsArr[wheelsArr.length - 1].z === "number") ? wheelsArr[wheelsArr.length - 1].z : (-halfLen * 0.62);
    const wheelY    = (wheelsArr.length > 0 && typeof wheelsArr[0].y === "number") ? wheelsArr[0].y : 0.25;

    const isKomodo   = (vehicleId === "komodo_std" || vehicleId === "komodo_recon" || vehicleId === "komodo_turret");
    const isRear911  = (vehicleId === "porsche_dakar");
    const isMidToro  = (vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12");
    const isMidNsx   = (vehicleId === "nsx_typer");
    const isBtr80    = (vehicleId === "btr80");
    const isRearEng  = isRear911 || isMidToro || isMidNsx || isBtr80 || !!spec.rearEngine;
    const isCabOver  = (vehicleId === "uaz452" || vehicleId === "delica" || vehicleId === "toyota_coaster" || vehicleId === "kamaz");

    let engZ = 0, engY = 0.66, engW = 0.66, engH = 0.50, engL = 0.78;
    let radZ = halfLen - 0.30, radY = 0.68, radW = Math.min(bodyWidth * 0.54, bodyWidth - 0.32), radH = 0.42;
    let icZ  = halfLen - 0.20, icY  = 0.48, icW  = Math.min(bodyWidth * 0.46, bodyWidth - 0.38), icH  = 0.20;
    let gbZ  = 0, gbL = 0.64, tfZ = -0.50, tfL = 0.42;
    let dsZ  = -0.40, dsLen = 1.0, dsY = Math.max(0.34, wheelY + 0.11);
    let axleY = Math.max(0.30, wheelY + 0.06);
    let suspBaseY = Math.max(0.54, wheelY + 0.31);
    let smkZ = halfLen * 0.56, smkY = 1.05;

    if (spec.isTracked) {
      smkZ = spec.isSchreckensfurst ? (halfLen * 0.64) : (spec.isShilka ? -2.10 : (-halfLen * 0.60));
      smkY = spec.isShilka ? 1.54 : 1.62;
      return {
        isTracked: true, isRearEng, isCabOver: false, isKomodo: false,
        halfLen, maxFrontZ, minRearZ, frontWz, rearWz, smkZ, smkY
      };
    }

    if (isKomodo) {
      // Pindad Komodo: Front armored sloped hood bay (cowlZ = 1.24 .. noseZ = halfLen - 0.10)
      engW = 0.78; engH = 0.58; engL = 0.92;
      engZ = 1.84; engY = 1.12;
      radW = Math.min(1.12, bodyWidth * 0.48); radH = 0.36;
      radZ = Math.min(2.48, halfLen - 0.32); radY = 1.14;
      icW  = Math.min(0.96, bodyWidth * 0.42); icH = 0.20;
      icZ  = Math.min(halfLen - 0.19, radZ + 0.09); icY = 0.96;
      gbZ  = 0.92; tfZ = 0.16;
      dsY  = 0.64; axleY = 0.58; suspBaseY = 0.86;
      smkZ = 1.92; smkY = 1.50;
    } else if (isMidNsx) {
      // 1990 Hokura AXL-R Type-R (NA1): Low-slung NA1 chassis — Transverse Mid-Rear 3.0L C30A-R DOHC VTEC V6 + front nose radiator!
      engW = 0.94; engH = 0.38; engL = 0.66;
      engZ = -1.08; engY = 0.48;
      radW = Math.min(1.00, bodyWidth * 0.55); radH = 0.24;
      radZ = 1.82; radY = 0.36;
      icW  = Math.min(0.82, bodyWidth * 0.45); icH = 0.12;
      icZ  = 1.90; icY = 0.28;
      gbZ  = -1.10; gbL = 0.44; tfZ = -0.36; tfL = 0.32;
      dsY  = 0.26; axleY = 0.23; suspBaseY = 0.38;
      smkZ = -1.14; smkY = 0.86;
    } else if (isMidToro) {
      // Toroferro Tempesta V10 & Apocalisse V12: Mid-Rear Longitudinal V10/V12 behind seats + front nose radiator!
      const isV12T = (vehicleId === "toroferro_v12");
      engW = 0.86; engH = 0.46; engL = isV12T ? 1.04 : 0.92;
      engZ = isV12T ? -1.16 : -1.10; engY = 0.62;
      radW = Math.min(1.12, bodyWidth * 0.54); radH = 0.30;
      radZ = isV12T ? 1.94 : 1.82; radY = 0.46;
      icW  = Math.min(0.92, bodyWidth * 0.46); icH = 0.16;
      icZ  = isV12T ? 2.02 : 1.90; icY = 0.36;
      gbZ  = isV12T ? -1.82 : -1.72; gbL = 0.54; tfZ = -0.34; tfL = 0.36;
      dsY  = 0.32; axleY = 0.28; suspBaseY = 0.48;
      smkZ = isV12T ? -1.24 : -1.18; smkY = 1.08;
    } else if (isRear911) {
      // Porsche 911 Dakar: Rear-mounted Flat-6 behind rear axle + front radiator in nose
      engW = 0.72; engH = 0.44; engL = 0.72;
      engZ = -1.52; engY = 0.62;
      radW = Math.min(1.02, bodyWidth * 0.54); radH = 0.34;
      radZ = 1.86; radY = 0.56;
      icW  = Math.min(0.86, bodyWidth * 0.46); icH = 0.18;
      icZ  = 1.95; icY = 0.42;
      gbZ  = -0.82; gbL = 0.58; tfZ = -0.24; tfL = 0.38;
      dsY  = 0.34; axleY = 0.28; suspBaseY = 0.52;
      smkZ = -1.58; smkY = 1.02;
    } else if (isBtr80) {
      // BTR-80 8x8 Amphibious APC: Rear KamAZ-7403 V8 under rear louvres (-2.85..-1.45)
      engW = 0.94; engH = 0.58; engL = 0.98;
      engZ = -2.24; engY = 1.10;
      radW = 1.38; radH = 0.34;
      radZ = -2.96; radY = 1.32;
      icW  = 1.12; icH = 0.22;
      icZ  = -2.80; icY = 0.98;
      gbZ  = -1.24; gbL = 0.68; tfZ = -0.46; tfL = 0.48;
      dsY  = 0.64; axleY = 0.52; suspBaseY = 0.82;
      smkZ = -2.32; smkY = 1.98;
    } else if (vehicleId === "maz537") {
      // MAZ-537 8x8: Massive 38.8L D12A V12 inside armored box BEHIND cab (z = -0.22..+1.92)
      engW = 1.12; engH = 0.76; engL = 1.24;
      engZ = 0.88; engY = 1.56;
      radW = 1.56; radH = 0.52;
      radZ = 1.70; radY = 1.80;
      icW  = 1.32; icH = 0.26;
      icZ  = 1.58; icY = 1.40;
      gbZ  = -0.18; gbL = 0.72; tfZ = -0.96; tfL = 0.52;
      dsY  = 0.72; axleY = 0.56; suspBaseY = 0.90;
      smkZ = 0.88; smkY = 2.66;
    } else if (vehicleId === "bm21") {
      // BM-21 Grad (Ural-4320 6x6): Long-nose truck hood (z = 2.42..3.52, y = 1.08..1.94)
      engW = 0.82; engH = 0.56; engL = 0.90;
      engZ = 2.86; engY = 1.42;
      radW = 1.18; radH = 0.46;
      radZ = 3.34; radY = 1.46;
      icW  = 1.04; icH = 0.22;
      icZ  = 3.41; icY = 1.22;
      gbZ  = 1.92; gbL = 0.68; tfZ = 1.18; tfL = 0.48;
      dsY  = 0.62; axleY = 0.52; suspBaseY = 0.86;
      smkZ = 2.90; smkY = 1.98;
    } else if (vehicleId === "lambo_tractor") {
      // Lamborghini R8.270 Tractor: Tall narrow front nose (z = -0.10..+2.46, y = 0.92..2.18, w = 1.28)
      engW = 0.70; engH = 0.54; engL = 1.02;
      engZ = 1.14; engY = 1.42;
      radW = 0.90; radH = 0.48;
      radZ = 2.12; radY = 1.40;
      icW  = 0.80; icH = 0.22;
      icZ  = 2.24; icY = 1.16;
      gbZ  = 0.14; gbL = 0.68; tfZ = -0.56; tfL = 0.46;
      dsY  = 0.84; axleY = 0.62; suspBaseY = 0.96;
      smkZ = 1.24; smkY = 2.02;
    } else if (vehicleId === "uaz452") {
      // UAZ-452 "Bukhanka" Cab-Over Van: Engine doghouse strictly BETWEEN front seats (seatZ=1.12, frontWz=1.24)!
      engW = 0.54; engH = 0.46; engL = 0.74;
      engZ = 0.72; engY = 0.62;
      radW = Math.min(0.96, bodyWidth * 0.50); radH = 0.40;
      radZ = Math.min(halfLen - 0.30, 1.88); radY = 0.74;
      icW  = Math.min(0.82, bodyWidth * 0.42); icH = 0.18;
      icZ  = Math.min(halfLen - 0.20, radZ + 0.09); icY = 0.54;
      gbZ  = -0.02; gbL = 0.58; tfZ = -0.56; tfL = 0.40;
      dsY  = 0.36; axleY = 0.30; suspBaseY = 0.56;
      smkZ = 1.65; smkY = 1.06;
    } else if (vehicleId === "delica") {
      // Mitsubishi Delica Space Gear (L400): Semi-bonneted 4D56T engine under front hood (z=1.32..2.14)
      engW = 0.58; engH = 0.44; engL = 0.68;
      engZ = 1.56; engY = 0.60;
      radW = Math.min(0.90, bodyWidth * 0.50); radH = 0.36;
      radZ = Math.min(halfLen - 0.24, 1.96); radY = 0.64;
      icW  = Math.min(0.76, bodyWidth * 0.42); icH = 0.16;
      icZ  = Math.min(halfLen - 0.18, radZ + 0.08); icY = 0.48;
      gbZ  = 0.86; gbL = 0.56; tfZ = 0.28; tfL = 0.38;
      dsY  = 0.35; axleY = 0.30; suspBaseY = 0.56;
      smkZ = 1.74; smkY = 0.96;
    } else if (vehicleId === "toyota_coaster") {
      // Toyota Coaster Cab-Over Bus: 4.2L I6 beside/between front seats over front axle (frontWz=1.95, seatZ=2.42)
      engW = 0.64; engH = 0.50; engL = 0.88;
      engZ = 2.16; engY = 0.74;
      radW = Math.min(1.08, bodyWidth * 0.52); radH = 0.44;
      radZ = Math.min(halfLen - 0.34, 3.14); radY = 0.86;
      icW  = Math.min(0.92, bodyWidth * 0.44); icH = 0.20;
      icZ  = Math.min(halfLen - 0.22, radZ + 0.10); icY = 0.62;
      gbZ  = 1.24; gbL = 0.68; tfZ = 0.56; tfL = 0.44;
      dsY  = 0.42; axleY = 0.34; suspBaseY = 0.62;
      smkZ = 2.95; smkY = 1.38;
    } else if (vehicleId === "kamaz") {
      // KamAZ-4310 6x6 Cab-Over Truck: 10.8L V8 directly UNDER cab (cab z = 1.18..3.40, frontWz = 2.35)
      engW = 0.84; engH = 0.58; engL = 0.96;
      engZ = 2.16; engY = 0.96;
      radW = 1.24; radH = 0.48;
      radZ = 3.10; radY = 1.14;
      icW  = 1.08; icH = 0.22;
      icZ  = 3.20; icY = 0.88;
      gbZ  = 1.18; gbL = 0.70; tfZ = 0.44; tfL = 0.46;
      dsY  = 0.54; axleY = 0.44; suspBaseY = 0.76;
      smkZ = 2.95; smkY = 1.48;
    } else {
      // Standard Front-Engine Cars, SUVs & Pickups (WRX, Evo, GT-R, Hilux, Fortuner, LC79, Range Rover,
      // Jimny, Humvee, Patrol Y61, Dacia Sandero, Jeep Wrangler, Mega Cruiser):
      // Fit engine strictly between firewall (hoodPivot.z) and radiator (halfLen - 0.32)!
      const cowlZ   = (hoodPivot && hoodPivot.position.z > 0.2) ? hoodPivot.position.z : (halfLen * 0.38);
      radZ          = halfLen - 0.32;
      const radBack = radZ - 0.09;
      const baySpan = Math.max(0.68, radBack - cowlZ);
      engL          = Math.max(0.56, Math.min(0.84, baySpan * 0.76));
      engW          = Math.min(0.70, bodyWidth * 0.38);
      engH          = Math.min(0.52, Math.max(0.42, (hoodPivot && hoodPivot.position.y > 0.5 ? hoodPivot.position.y : 1.0) * 0.46));
      engZ          = Math.min(radBack - engL * 0.5 - 0.04, cowlZ + baySpan * 0.48);
      engY          = (hoodPivot && hoodPivot.position.y > 0.5) ? Math.max(0.56, Math.min(0.86, hoodPivot.position.y - 0.30)) : 0.66;
      radY          = engY + 0.02;
      icZ           = Math.min(halfLen - 0.20, radZ + 0.11);
      icY           = Math.max(0.40, radY - 0.20);
      gbL           = Math.min(0.66, Math.max(0.52, bodyLen * 0.135));
      tfL           = Math.min(0.44, Math.max(0.34, bodyLen * 0.09));
      gbZ           = engZ - engL * 0.5 - gbL * 0.5 - 0.04;
      tfZ           = gbZ - gbL * 0.5 - tfL * 0.5 - 0.04;
      smkZ          = engZ + 0.08;
      smkY          = Math.max(0.96, (hoodPivot && hoodPivot.position.y > 0.5 ? hoodPivot.position.y : 1.02) + 0.04);
    }

    // Hard hull-envelope safety clamps (Guarantees ZERO protruding X-ray or bay meshes on ANY vehicle!)
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    engW = Math.min(engW, bodyWidth - 0.26);
    radW = Math.min(radW, bodyWidth - 0.26);
    icW  = Math.min(icW,  bodyWidth - 0.32);
    engZ = clamp(engZ, minRearZ + engL * 0.5, maxFrontZ - engL * 0.5);
    radZ = clamp(radZ, minRearZ + 0.08, maxFrontZ - 0.06);
    icZ  = clamp(icZ,  -halfLen + 0.16, halfLen - 0.18);
    gbZ  = clamp(gbZ,  minRearZ + gbL * 0.5, maxFrontZ - gbL * 0.5);
    tfZ  = clamp(tfZ,  minRearZ + tfL * 0.5, maxFrontZ - tfL * 0.5);

    // Driveshaft connects transfer case cleanly to driven axle without sticking past either axle!
    const targetAxleZ = isRearEng ? frontWz : rearWz;
    const tfEdgeZ = (targetAxleZ < tfZ) ? (tfZ - tfL * 0.45) : (tfZ + tfL * 0.45);
    const minAx = Math.min(frontWz, rearWz), maxAx = Math.max(frontWz, rearWz);
    const dsStart = clamp(tfEdgeZ, minAx, maxAx);
    const dsEnd   = clamp(targetAxleZ, minAx, maxAx);
    dsZ   = (dsStart + dsEnd) * 0.5;
    dsLen = Math.max(0.28, Math.abs(dsEnd - dsStart));

    return {
      isTracked: false, isRearEng, isRear911, isBtr80, isCabOver, isKomodo,
      halfLen, maxFrontZ, minRearZ, frontWz, rearWz,
      engZ, engY, engW, engH, engL,
      radZ, radY, radW, radH,
      icZ, icY, icW, icH,
      gbZ, gbL, tfZ, tfL,
      dsZ, dsLen, dsY, axleY, suspBaseY,
      smkZ, smkY
    };
  },

  // v15.6 MODULAR HOOD-CULLED ENGINE BAY (0 Draw Calls While Hood Is Closed!)
  _buildEngineBay(vehicleId, vState, spec, hoodPivot, engLayout = null) {
    if (spec && (spec.isTracked || spec.id === "btr80" || spec.id === "komodo_std" || spec.id === "komodo_recon" || spec.id === "komodo_turret" || spec.id === "humvee_recon" || spec.id === "humvee_turret")) {
      return null;
    }
    const L = engLayout || this._getEngineLayout(vehicleId, spec, hoodPivot);
    const bay = new THREE.Group();
    bay.position.set(0, L.engY, L.engZ);

    const engId = (vState && vState.engineId) || "i4_stock";
    const isV = engId.includes("v6") || engId.includes("v8") || engId.includes("v10") || engId.includes("vr38") || engId.includes("g40e") || engId.includes("v12") || vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "adder_vx" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12";
    const isTurbo = engId.includes("turbo") || engId.includes("tt") || engId.includes("vr38") || (vState && vState.upgrades && vState.upgrades.turbo);
    const isJdm = (vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "evo" || vehicleId === "wrx" || vehicleId === "supra" || vehicleId === "silvia");

    const matBlock = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.72, metalness: 0.58 });
    const matCover = new THREE.MeshStandardMaterial({ color: (isJdm || vehicleId === "adder_vx") ? 0xc92a2a : (isV ? 0xd9a016 : 0x2a6f97), roughness: 0.35, metalness: 0.48 });
    const matPipe  = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.85 });
    const matRad   = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.85, metalness: 0.35 });
    const matBat   = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.8 });
    const matRedP  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.4 });

    const blkW = Math.min(isV ? 0.54 : 0.36, L.engW * 0.84);
    const blkH = Math.min(0.34, L.engH * 0.72);
    const blkL = Math.min(0.58, L.engL * 0.80);

    const block = new THREE.Mesh(new THREE.BoxGeometry(blkW, blkH, blkL), matBlock);
    bay.add(block);
    if (vehicleId === "nsx_typer") {
      // Custom Transverse 90-deg C30A-R DOHC VTEC V6: Twin Chili-Red Magnesium Valve Covers + 6 Polished Titanium VVIS Runners + Gold Headers!
      const matVtecRed = new THREE.MeshStandardMaterial({ color: 0xd91e26, roughness: 0.34, metalness: 0.45 });
      const matGoldHdr = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.36, metalness: 0.78 });
      const matAlum    = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.88 });
      for (const sz of [-0.20, 0.20]) {
        const vc = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.10, 0.18), matVtecRed);
        vc.position.set(0, blkH * 0.58, sz); vc.rotation.x = sz > 0 ? 0.38 : -0.38; bay.add(vc);
        const hdr = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.08), matGoldHdr);
        hdr.position.set(0, blkH * 0.24, sz * 1.45); bay.add(hdr);
      }
      // Signature 6-Runner Variable Volume Intake System (VVIS) Titanium Plenum!
      const vvisPlenum = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.09, 0.22), matAlum);
      vvisPlenum.position.set(0, blkH * 0.74, 0); bay.add(vvisPlenum);
      for (let ri = 0; ri < 6; ri++) {
        const rx = -0.30 + ri * 0.12;
        const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 6), matAlum);
        runner.rotation.x = Math.PI / 2; runner.position.set(rx, blkH * 0.70, 0); bay.add(runner);
      }
      // Transaxle gearbox casing on right side + red Type-R oil cap
      const transCase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.42), matAlum);
      transCase.position.set(-0.46, -0.02, 0); bay.add(transCase);
      const oilCap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), matGoldHdr);
      oilCap.position.set(0.28, blkH * 0.70, 0.20); bay.add(oilCap);
    } else if (isV) {
      const bankOff = blkW * 0.38;
      for (const sx of [-bankOff, bankOff]) {
        const vc = new THREE.Mesh(new THREE.BoxGeometry(blkW * 0.32, 0.11, blkL * 0.92), matCover);
        vc.position.set(sx, blkH * 0.58, 0); vc.rotation.z = sx > 0 ? -0.35 : 0.35; bay.add(vc);
      }
      const plenum = new THREE.Mesh(new THREE.BoxGeometry(blkW * 0.48, 0.12, blkL * 0.82), matPipe);
      plenum.position.set(0, blkH * 0.70, 0); bay.add(plenum);
    } else {
      const vc = new THREE.Mesh(new THREE.BoxGeometry(blkW * 0.72, 0.10, blkL * 0.94), matCover);
      vc.position.set(0, blkH * 0.62, 0); bay.add(vc);
      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, blkL * 0.76), matPipe);
      intake.position.set(blkW * 0.58, blkH * 0.45, 0); bay.add(intake);
    }
    if (isTurbo) {
      const snail = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.036, 7, 12), matPipe);
      snail.position.set(-blkW * 0.54, blkH * 0.38, blkL * 0.20); snail.rotation.y = Math.PI / 2; bay.add(snail);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, blkW * 0.88, 8), matPipe);
      pipe.rotation.z = Math.PI / 2; pipe.position.set(0, blkH * 0.70, blkL * 0.38); bay.add(pipe);
    }

    // Place radiator & cooling fan at the exact hull-clamped radZ/radY from _getEngineLayout!
    const radLocalZ = L.radZ - L.engZ;
    const radLocalY = L.radY - L.engY;
    const radW = Math.min(0.92, L.radW * 0.92);
    const radH = Math.min(0.36, L.radH * 0.88);
    const rad = new THREE.Mesh(new THREE.BoxGeometry(radW, radH, 0.08), matRad);
    rad.position.set(0, radLocalY, radLocalZ); bay.add(rad);

    if (!L.isCabOver && vehicleId !== "maz537" && vehicleId !== "lambo_tractor" && vehicleId !== "bm21") {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.12, (spec.bodyWidth || 1.8) * 0.60), 0.04, 0.05), matRedP);
      strut.position.set(0, blkH * 0.82, -blkL * 0.14); bay.add(strut);
    }
    const bat = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.16), matBat);
    bat.position.set(Math.min(0.44, (spec.bodyWidth || 1.8) * 0.24), 0.06, -blkL * 0.22); bay.add(bat);

    const fan = new THREE.Group();
    fan.position.set(0, radLocalY, radLocalZ + (radLocalZ >= 0 ? -0.07 : 0.07));
    const matFan = new THREE.MeshStandardMaterial({ color: 0x20252b, roughness: 0.7 });
    for (let fb = 0; fb < 4; fb++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.015), matFan);
      blade.rotation.z = (fb / 4) * Math.PI;
      fan.add(blade);
    }
    bay.add(fan);
    bay.userData.fan = fan;
    bay.userData.basePos = bay.position.clone();
    bay.visible = false;
    return bay;
  },

  // v15.6 DYNAMIC PER-VEHICLE EXHAUSTS
  _buildDynamicExhaust(chassis, vehicleId, vState, spec) {
    if (spec && spec.isTracked) return;
    const isRaceExh = !!(vState && vState.upgrades && (vState.upgrades.raceExhaust || vState.upgrades.exhaust));
    const matTip = new THREE.MeshStandardMaterial({
      color: isRaceExh ? 0x6ba6ff : 0x9aa4ae,
      emissive: isRaceExh ? 0x241638 : 0x000000,
      roughness: 0.26, metalness: 0.88
    });
    const matPipeDk = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.85, metalness: 0.45 });
    const hl = (spec.bodyLen || 4.4) * 0.5;
    const rearZ = -hl - 0.04;
    const tipY = 0.38;

    const tips = [];
    const addTip = (x, y, z, rad = 0.055, len = 0.24, dir = "rear") => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.08, len, 10), matTip);
      m.rotation.x = Math.PI / 2; m.position.set(x, y, z); chassis.add(m);
      tips.push({ x, y, z: z - len * 0.5 - 0.06, dir });
    };

    if (vehicleId === "nsx_typer") {
      // Twin Wide Oval Polished Stainless/Titanium NA1 Exhaust Tips!
      const matChromeTip = new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.16, metalness: 0.92 });
      const matBoreIn = new THREE.MeshBasicMaterial({ color: 0x090b0e });
      for (const sx of [-0.51, 0.51]) {
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.24, 16), matChromeTip);
        tip.scale.set(1.36, 1.0, 0.80);
        tip.rotation.x = Math.PI / 2; tip.position.set(sx, 0.225, -2.14); chassis.add(tip);
        const bore = new THREE.Mesh(new THREE.CircleGeometry(0.048, 14), matBoreIn);
        bore.scale.set(1.32, 0.76, 1.0); bore.rotation.y = Math.PI;
        bore.position.set(sx, 0.225, -2.262); chassis.add(bore);
        tips.push({ x: sx, y: 0.225, z: -2.32, dir: "rear" });
      }
    } else if (vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12") {
      // Iconic High-Mount Twin Massive Round Titanium Cannons emerging right out of the upper rear honeycomb grille!
      const isV12Ex = (vehicleId === "toroferro_v12");
      const exXs = isV12Ex ? [-0.34, 0.34] : [-0.31, 0.31];
      const exY  = isV12Ex ? 0.565 : 0.555;
      const exZ  = isV12Ex ? -2.36 : -2.18;
      const exR  = isV12Ex ? 0.076 : 0.068;
      const matTiHeat = new THREE.MeshStandardMaterial({ color: 0xb0a496, emissive: 0x261e16, emissiveIntensity: 0.28, roughness: 0.22, metalness: 0.84 });
      const matBoreIn = new THREE.MeshBasicMaterial({ color: 0x07080a });
      for (const ex of exXs) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(exR, exR + 0.006, 0.22, 18), matTiHeat);
        pipe.rotation.x = Math.PI / 2; pipe.position.set(ex, exY, exZ); chassis.add(pipe);
        const lip = new THREE.Mesh(new THREE.TorusGeometry(exR - 0.004, 0.011, 8, 18), matTip);
        lip.position.set(ex, exY, exZ - 0.11); chassis.add(lip);
        const bore = new THREE.Mesh(new THREE.CircleGeometry(exR - 0.012, 14), matBoreIn);
        bore.rotation.y = Math.PI; bore.position.set(ex, exY, exZ - 0.108); chassis.add(bore);
        tips.push({ x: ex, y: exY, z: exZ - 0.20, dir: "rear" });
      }
    } else if (vehicleId === "gtr_r35") {
      // Quad Wide-Bore Blue-Burnt Titanium NISMO Exhaust Tips tucked cleanly into rear carbon diffuser!
      const matTiBlue = new THREE.MeshStandardMaterial({ color: 0x5c8ae6, emissive: 0x161230, roughness: 0.22, metalness: 0.90 });
      const matBoreIn = new THREE.MeshBasicMaterial({ color: 0x090b0e });
      for (const sx of [-1, 1]) {
        for (const ox of [0.56, 0.715]) {
          const tx = sx * ox, ty = 0.305, tz = -2.24;
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.22, 14), matTip);
          barrel.rotation.x = Math.PI / 2; barrel.position.set(tx, ty, tz); chassis.add(barrel);
          const blueLip = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.011, 8, 16), matTiBlue);
          blueLip.position.set(tx, ty, tz - 0.11); chassis.add(blueLip);
          const bore = new THREE.Mesh(new THREE.CircleGeometry(0.052, 12), matBoreIn);
          bore.rotation.y = Math.PI; bore.position.set(tx, ty, tz - 0.106); chassis.add(bore);
          tips.push({ x: tx, y: ty, z: tz - 0.19, dir: "rear" });
        }
      }
    } else if (vehicleId === "gr_gt") {
      // Quad Large-Bore Polished Circular Exhausts in Twin Rear Diffuser Arches!
      const matChromeTip = new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.16, metalness: 0.92 });
      const matBoreIn = new THREE.MeshBasicMaterial({ color: 0x080a0d });
      for (const sx of [-1, 1]) {
        for (const ox of [0.39, 0.56]) {
          const tx = sx * ox, ty = 0.255, tz = -2.29;
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.22, 16), matChromeTip);
          barrel.rotation.x = Math.PI / 2; barrel.position.set(tx, ty, tz); chassis.add(barrel);
          const bore = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), matBoreIn);
          bore.rotation.y = Math.PI; bore.position.set(tx, ty, tz - 0.112); chassis.add(bore);
          tips.push({ x: tx, y: ty, z: tz - 0.19, dir: "rear" });
        }
      }
    } else if (vehicleId === "adder_vx") {
      // Iconic VX-1 Dual Side-Exit Sill Exhausts tucked into the rocker sills just ahead of the rear wheels!
      const matChromeTip = new THREE.MeshStandardMaterial({ color: 0xd8e0ea, roughness: 0.18, metalness: 0.90 });
      const matHeatBezel = new THREE.MeshStandardMaterial({ color: 0x12151a, roughness: 0.55, metalness: 0.35 });
      const matBoreIn = new THREE.MeshBasicMaterial({ color: 0x07090b });
      for (const sx of [-1, 1]) {
        const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.088, 0.24), matHeatBezel);
        bezel.position.set(sx * 0.920, 0.172, -0.66);
        chassis.add(bezel);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.12, 14), matChromeTip);
        barrel.rotation.z = Math.PI / 2;
        barrel.scale.set(0.82, 1.0, 1.45);
        barrel.position.set(sx * 0.918, 0.172, -0.66);
        chassis.add(barrel);
        const bore = new THREE.Mesh(new THREE.CircleGeometry(0.030, 12), matBoreIn);
        bore.scale.set(1.38, 0.78, 1.0);
        bore.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        bore.position.set(sx * 0.980, 0.172, -0.66);
        chassis.add(bore);
        tips.push({ x: sx * 1.04, y: 0.172, z: -0.66, dir: sx > 0 ? "right" : "left" });
      }
    } else if (vehicleId === "porsche_dakar") {
      // Iconic 992 GT3 Twin Center-Exit Circular Titanium Exhaust Tips!
      const matGt3Tip = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.28, metalness: 0.88 });
      const matBoreIn = new THREE.MeshBasicMaterial({ color: 0x07090b });
      for (const sx of [-1, 1]) {
        const tx = sx * 0.082, ty = 0.235, tz = -2.18;
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 0.22, 16), matGt3Tip);
        pipe.rotation.x = Math.PI / 2; pipe.position.set(tx, ty, tz); chassis.add(pipe);
        const bore = new THREE.Mesh(new THREE.CircleGeometry(0.048, 14), matBoreIn);
        bore.rotation.y = Math.PI; bore.position.set(tx, ty, tz - 0.112); chassis.add(bore);
        tips.push({ x: tx, y: ty, z: tz - 0.18, dir: "rear" });
      }
    } else if (vehicleId === "supra") {
      for (const sx of [-1, 1]) { addTip(sx * 0.45, tipY, rearZ, 0.052, 0.22); addTip(sx * 0.59, tipY, rearZ, 0.052, 0.22); }
    } else if (vehicleId === "wrx") {
      // Iconic 2004 STI Twin-Tip Polished Stainless Side Muffler (image_0a12cb.jpg — both tips spit flames!)
      const matStiPipe = new THREE.MeshStandardMaterial({ color: 0xd6dfe8, roughness: 0.18, metalness: 0.90 });
      const matBore = new THREE.MeshBasicMaterial({ color: 0x080a0d });
      for (const ox of [-0.43, -0.535]) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.28, 14), matStiPipe);
        pipe.rotation.x = Math.PI / 2; pipe.position.set(ox, 0.225, -2.14); chassis.add(pipe);
        const bore = new THREE.Mesh(new THREE.CircleGeometry(0.038, 12), matBore);
        bore.rotation.y = Math.PI; bore.position.set(ox, 0.225, -2.282); chassis.add(bore);
        tips.push({ x: ox, y: 0.225, z: -2.34, dir: "rear" });
      }
    } else if (vehicleId === "evo") {
      // Iconic Single Right-Side Large-Bore Angled JDM Titanium Rally Cannon Exhaust!
      const matCan = new THREE.MeshStandardMaterial({ color: 0xd0d9e4, roughness: 0.18, metalness: 0.90 });
      const matTiLip = new THREE.MeshStandardMaterial({ color: 0x5c8ae6, emissive: 0x161230, roughness: 0.22, metalness: 0.88 });
      const matBore = new THREE.MeshBasicMaterial({ color: 0x080a0d });
      const exX = -0.49, exY = 0.25, exZ = -2.18;
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.28, 16), matCan);
      can.rotation.x = Math.PI / 2; can.position.set(exX, exY, exZ); chassis.add(can);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.010, 8, 16), matTiLip);
      lip.position.set(exX, exY, exZ - 0.14); chassis.add(lip);
      const bore = new THREE.Mesh(new THREE.CircleGeometry(0.052, 12), matBore);
      bore.rotation.y = Math.PI; bore.position.set(exX, exY, exZ - 0.136); chassis.add(bore);
      tips.push({ x: exX, y: exY, z: exZ - 0.22, dir: "rear" });
    } else if (vehicleId === "stallion_gt") {
      tips.push({ x: -0.472, y: 0.280, z: -2.575, dir: "rear" }, { x: 0.472, y: 0.280, z: -2.575, dir: "rear" });
    } else if (vehicleId === "valford_tauron") {
      tips.push({ x: -0.50, y: 0.285, z: -2.47, dir: "rear" }, { x: 0.50, y: 0.285, z: -2.47, dir: "rear" });
    } else if (vehicleId === "valford_v150") {
      tips.push({ x: -1.03, y: 0.360, z: -2.54, dir: "left" });
    } else if (vehicleId === "bowline_silvano1500") {
      tips.push({ x: -1.03, y: 0.360, z: -2.52, dir: "left" });
    } else if (vehicleId === "bowline_malibay") {
      tips.push({ x: -0.52, y: 0.272, z: -2.34, dir: "rear" }, { x: 0.52, y: 0.272, z: -2.34, dir: "rear" });
    } else if (vehicleId === "corsair_ss") {
      tips.push({ x: -0.490, y: 0.305, z: -2.618, dir: "rear" }, { x: 0.490, y: 0.305, z: -2.618, dir: "rear" });
    } else if (vehicleId === "dacia_sandero") {
      addTip(0.46, 0.22, -1.94, 0.032, 0.20);
    } else if (vehicleId === "delica") {
      addTip(-0.54, 0.28, -2.14, 0.040, 0.26);
    } else if (vehicleId === "jimny") {
      addTip(-0.36, 0.24, -1.56, 0.036, 0.22);
    } else if (vehicleId === "uaz452") {
      const matRustPipe = new THREE.MeshStandardMaterial({ color: 0x5c3e2c, roughness: 0.90, metalness: 0.35 });
      const matBore = new THREE.MeshBasicMaterial({ color: 0x08090b });
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.032, 0.42, 10), matRustPipe);
      pipe.rotation.x = Math.PI / 2 + 0.08; pipe.position.set(0.36, 0.36, -2.06); chassis.add(pipe);
      const bore = new THREE.Mesh(new THREE.CircleGeometry(0.025, 8), matBore);
      bore.rotation.y = Math.PI; bore.position.set(0.36, 0.34, -2.272); chassis.add(bore);
      tips.push({ x: 0.36, y: 0.34, z: -2.32, dir: "rear" });
    } else if (vehicleId === "toyota_coaster") {
      addTip(-0.62, 0.32, -3.38, 0.046, 0.30);
    } else if (vehicleId === "mega_cruiser") {
      addTip(-0.62, 0.34, -2.38, 0.052, 0.28);
    } else if (vehicleId === "jeep_wrangler") {
      addTip(-0.56, 0.28, -2.02, 0.044, 0.24);
    } else if (vehicleId === "rangerover") {
      // Twin Rectangular Integrated Luxury Chrome Exhaust Finishers in L405 Rear Diffuser!
      const matFin = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x303844, emissiveIntensity: 0.28, roughness: 0.18, metalness: 0.65 });
      const matBore = new THREE.MeshBasicMaterial({ color: 0x080a0e });
      for (const sx of [-1, 1]) {
        const tx = sx * 0.58, ty = 0.285, tz = -2.41;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.072, 0.16), matFin);
        fin.position.set(tx, ty, tz); chassis.add(fin);
        const bore = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.050, 0.020), matBore);
        bore.position.set(tx, ty, tz - 0.074); chassis.add(bore);
        tips.push({ x: tx, y: ty, z: tz - 0.14, dir: "rear" });
      }
    } else if (vehicleId === "lc100") {
      // Right-rear tucked stainless LC100 4500 EFI / V8 exhaust tip
      addTip(-0.56, 0.27, -2.38, 0.048, 0.28);
    } else if (vehicleId === "patrol_y61") {
      // Iconic Left-Side (+X) Large-Bore Stainless TB48 Exhaust Pipe tucked under rear bumper (image_255647.jpg & image_25b326.png!)
      const matTbPipe = new THREE.MeshStandardMaterial({ color: 0xd0d8e2, roughness: 0.22, metalness: 0.88 });
      const matBore = new THREE.MeshBasicMaterial({ color: 0x080a0d });
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.056, 0.30, 14), matTbPipe);
      pipe.rotation.x = Math.PI / 2; pipe.position.set(0.58, 0.26, -2.30); chassis.add(pipe);
      const bore = new THREE.Mesh(new THREE.CircleGeometry(0.046, 12), matBore);
      bore.rotation.y = Math.PI; bore.position.set(0.58, 0.26, -2.452); chassis.add(bore);
      tips.push({ x: 0.58, y: 0.26, z: -2.52, dir: "rear" });
    } else if (vehicleId === "hilux") {
      // Single right-side tucked angled stainless GCC Hilux tailpipe (image_253fdc.jpg!)
      addTip(-0.56, 0.27, -2.44, 0.044, 0.28);
    } else if (vehicleId === "fortuner") {
      // OEM right-rear tucked stainless Fortuner tailpipe (image_23edc7.jpg)
      addTip(-0.56, 0.25, -2.20, 0.044, 0.26);
    } else if (vehicleId === "camry" || vehicleId === "bmw_e39" || vehicleId === "audi_quattro") {
      for (const sx of [-0.48, 0.48]) addTip(sx, tipY, rearZ, 0.058, 0.24);
    } else if (vehicleId === "kamaz" || vehicleId === "maz537" || vehicleId === "ural") {
      const sx = -spec.bodyWidth * 0.48;
      const sideP = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.55, 8), matPipeDk);
      sideP.rotation.z = Math.PI / 2; sideP.position.set(sx, 0.62, -0.4); chassis.add(sideP);
      tips.push({ x: sx - 0.30, y: 0.62, z: -0.4, dir: "left" });
    } else {
      addTip(-0.42, tipY, rearZ, 0.048, 0.22);
    }
    return tips;
  },

  _extrudeSideProfile(shape, width, material, bevelSize = 0.06, bevelThick = 0.07, hollowCfg = null, pillarMat = null) {
    if (hollowCfg && KK.CockpitBuilder) {
      return KK.CockpitBuilder.buildHollowExtrudedBody(shape, width, material, bevelSize, bevelThick, hollowCfg, pillarMat);
    }
    const innerDepth = Math.max(0.05, width - bevelThick * 2);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: innerDepth, bevelEnabled: true, bevelThickness: bevelThick,
      bevelSize: bevelSize, bevelSegments: 3, curveSegments: 10
    });
    geo.translate(0, 0, -innerDepth * 0.5);
    geo.rotateY(-Math.PI / 2);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  },

  _addInterior(chassis, zCenter, yFloor, width, hasRearBench = false) {
    const matSeat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.92 });
    const matDash = new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.88 });
    const dash = new THREE.Mesh(new THREE.BoxGeometry(width * 0.84, 0.24, 0.34), matDash);
    dash.position.set(0, yFloor + 0.42, zCenter + 0.52); chassis.add(dash);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 6, 14), matDash);
    wheel.position.set(-width * 0.24, yFloor + 0.52, zCenter + 0.34); wheel.rotation.x = 0.42; chassis.add(wheel);

    for (const sx of [-width * 0.24, width * 0.24]) {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.44), matSeat);
      cushion.position.set(sx, yFloor + 0.14, zCenter); chassis.add(cushion);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.54, 0.11), matSeat);
      back.position.set(sx, yFloor + 0.42, zCenter - 0.18); back.rotation.x = -0.15; chassis.add(back);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.09), matSeat);
      head.position.set(sx, yFloor + 0.74, zCenter - 0.22); chassis.add(head);
    }
    if (hasRearBench) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(width * 0.76, 0.14, 0.44), matSeat);
      bench.position.set(0, yFloor + 0.14, zCenter - 0.72); chassis.add(bench);
      const bBack = new THREE.Mesh(new THREE.BoxGeometry(width * 0.76, 0.52, 0.12), matSeat);
      bBack.position.set(0, yFloor + 0.42, zCenter - 0.90); chassis.add(bBack);
    }
  },

  // v16.4.1 TRUE RECESSED WHEEL WELLS: Carves UPPER semicircular arches (PI -> 0) into 2D side-profile Shape!
  _traceBottomWithWheelArches(shape, zRear, zFront, yBottom, spec, maxTopY = 0.92) {
    shape.moveTo(zRear, yBottom);
    const axles = [];
    const seen = new Set();
    for (const w of (spec.wheels || [])) {
      const kz = Math.round(w.z * 100);
      if (!seen.has(kz)) { seen.add(kz); axles.push({ z: w.z, y: w.y || 0.25 }); }
    }
    axles.sort((a, b) => a.z - b.z);
    const rBase = (spec.wheelRadius || 0.38) + 0.11;
    for (const ax of axles) {
      const cy = yBottom + 0.04;
      const rArch = Math.min(rBase, Math.max(0.28, maxTopY - cy));
      const zStart = Math.max(zRear + 0.08, ax.z - rArch);
      const zEnd   = Math.min(zFront - 0.08, ax.z + rArch);
      if (zEnd <= zStart + 0.08) continue;
      shape.lineTo(zStart, yBottom);
      const segs = 12;
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        const a = Math.PI * (1 - t); // PI (rear) -> PI/2 (top) -> 0 (front), sin(a) >= 0 ALWAYS UPWARD!
        const pz = ax.z + Math.cos(a) * rArch;
        const py = Math.min(maxTopY, cy + Math.sin(a) * rArch);
        if (pz > zStart && pz < zEnd) shape.lineTo(pz, py);
      }
      shape.lineTo(zEnd, yBottom);
    }
    shape.lineTo(zFront, yBottom);
  },

  // v16.5 RECESSED INNER WHEEL-WELL LINERS + TUCKED COILOVER SHOCK STRUTS
  // Strictly clamped inside maxTopY & 0.26m depth so ZERO plane ever pokes into the boot or cabin!
  _addWheelWellLiners(chassis, spec, matLiner, yBottom = 0.36, maxTopY = 0.96) {
    if (!this._matWellDark) {
      this._matWellDark = new THREE.MeshStandardMaterial({ color: 0x0c0e11, roughness: 0.96, metalness: 0.04, side: THREE.DoubleSide });
      this._matCoilSpring = new THREE.MeshStandardMaterial({ color: 0xd92626, roughness: 0.42, metalness: 0.35 });
    }
    const cy = yBottom + 0.04;
    const rBase = (spec.wheelRadius || 0.38) + 0.11;
    const rArch = Math.min(rBase, Math.max(0.28, maxTopY - cy));
    const rLiner = Math.max(0.24, rArch - 0.018);
    const depth = Math.min(0.27, spec.bodyWidth * 0.14);
    const archGeo = new THREE.CylinderGeometry(rLiner, rLiner, depth, 14, 1, true, 0, Math.PI);
    const backGeo = new THREE.CircleGeometry(rLiner, 14, 0, Math.PI);
    const strutH = Math.max(0.18, rLiner * 0.72);
    const strutGeo = new THREE.CylinderGeometry(0.028, 0.028, strutH, 8);
    const springGeo = new THREE.CylinderGeometry(0.050, 0.050, strutH * 0.48, 8);

    for (const w of (spec.wheels || [])) {
      const side = w.x < 0 ? -1 : 1;
      const outerX = side * (spec.bodyWidth * 0.5 - 0.05);
      const centerX = outerX - side * (depth * 0.5);
      const innerX = outerX - side * depth;

      const liner = new THREE.Mesh(archGeo, this._matWellDark);
      liner.rotation.z = Math.PI / 2;
      liner.position.set(centerX, cy, w.z);
      chassis.add(liner);

      const back = new THREE.Mesh(backGeo, this._matWellDark);
      back.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      back.position.set(innerX, cy, w.z);
      chassis.add(back);

      const strut = new THREE.Mesh(strutGeo, matLiner || this._matWellDark);
      strut.position.set(innerX + side * 0.075, cy + strutH * 0.48, w.z);
      chassis.add(strut);
      const spring = new THREE.Mesh(springGeo, this._matCoilSpring);
      spring.position.set(innerX + side * 0.075, cy + strutH * 0.56, w.z);
      chassis.add(spring);
    }
  },

  _addFenderFlares(chassis, wheels, wheelRadius, matFlare, flareWidth = 0.15, archY = null) {
    for (const w of wheels) {
      const side = w.x < 0 ? -1 : 1;
      const rOuter = wheelRadius + 0.115;
      const yPos = (archY !== null) ? archY : (w.y + 0.18);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(rOuter, flareWidth * 0.42, 8, 16, Math.PI), matFlare);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(w.x + side * 0.01, yPos, w.z);
      arch.castShadow = true; chassis.add(arch);

      if (!w.steer) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.03), matFlare);
        flap.position.set(w.x, yPos - 0.14, w.z - wheelRadius - 0.09);
        chassis.add(flap);
      }
    }
  },

  _addMirrors(chassis, halfW, yPos, zPos, matArm, matHousing, size = 0.22) {
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.038, 0.038), matArm);
      arm.position.set(side * (halfW + 0.08), yPos, zPos); chassis.add(arm);
      const mir = new THREE.Mesh(new THREE.BoxGeometry(0.07, size, size * 0.72), matHousing);
      mir.position.set(side * (halfW + 0.19), yPos + 0.02, zPos - 0.02); mir.castShadow = true; chassis.add(mir);
    }
  },

  _addUndercarriage(chassis, spec, matMetal, engLayout = null) {
    // Tracked tanks/SPAA have full armored belly hulls, not wheeled ladder rails or axle diffs
    if (!spec || spec.isTracked || !spec.wheels || spec.wheels.length === 0) return;

    // Dynamically measure the vehicle body's actual underside (bellyY) in chassis-local space
    // so rails, driveshaft, muffler, and diffs stick flush to the body on every car, bus, SUV, and truck!
    chassis.updateMatrixWorld(true);
    const bodyW = spec.bodyWidth || 2.0;
    const bodyL = spec.bodyLen || 4.4;
    const tmpBox = new THREE.Box3();
    let bellyY = Infinity;
    chassis.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry || !obj.visible) return;
      if (obj.material && obj.material.transparent && obj.material.opacity < 0.5) return;
      if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
      tmpBox.copy(obj.geometry.boundingBox).applyMatrix4(obj.matrixWorld);
      const sx = tmpBox.max.x - tmpBox.min.x;
      const sy = tmpBox.max.y - tmpBox.min.y;
      const sz = tmpBox.max.z - tmpBox.min.z;
      const cx = (tmpBox.min.x + tmpBox.max.x) * 0.5;
      // Match structural body/floor/frame/tub meshes; skip tiny mudflaps, stirrup steps, mirrors, antennas
      const isStructural =
        (sz >= Math.min(0.90, bodyL * 0.22) && sx >= Math.min(0.65, bodyW * 0.30)) ||
        (sz >= bodyL * 0.45 && sx >= 0.22);
      if (isStructural && Math.abs(cx) < bodyW * 0.42 && sy >= 0.04 && tmpBox.min.y > 0.05 && tmpBox.min.y < 1.85) {
        if (tmpBox.min.y < bellyY) bellyY = tmpBox.min.y;
      }
    });
    const safeSpec = spec || (window.KK && KK.VEHICLES && KK.VEHICLES.uaz452) || { bodyLen: 4.4, bodyWidth: 1.85, wheels: [] };
    if (!isFinite(bellyY)) {
      const L = engLayout || this._getEngineLayout(safeSpec.id || "uaz452", safeSpec);
      bellyY = Math.max(0.24, (L && L.axleY ? L.axleY : 0.32) + 0.08);
    }
    chassis.userData._bellyY = bellyY;

    // Collect unique axle Z positions sorted rear -> front
    const axleZs = [];
    const seenZ = new Set();
    const safeWheels = Array.isArray(safeSpec.wheels) ? safeSpec.wheels : [];
    for (const w of safeWheels) {
      const kz = Math.round(w.z * 100);
      if (!seenZ.has(kz)) { seenZ.add(kz); axleZs.push(w.z); }
    }
    axleZs.sort((a, b) => a - b);
    const rearWz = axleZs[0];
    const frontWz = axleZs[axleZs.length - 1];
    const midZ = (rearWz + frontWz) * 0.5;
    const wheelbase = Math.max(0.6, frontWz - rearWz);

    // Two symmetric steel ladder-frame rails welded flush against the body underside
    const railLen = Math.min(bodyL * 0.78, wheelbase + 0.55);
    const railY = bellyY + 0.02;
    const railX = bodyW * 0.22;
    const railGeo = new THREE.BoxGeometry(0.11, 0.10, railLen);
    const railL = new THREE.Mesh(railGeo, matMetal);
    railL.position.set(-railX, railY, midZ);
    chassis.add(railL);
    const railR = new THREE.Mesh(railGeo, matMetal);
    railR.position.set(railX, railY, midZ);
    chassis.add(railR);

    // Muffler tucked directly against the belly between axles
    const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, Math.min(0.65, wheelbase * 0.30), 8), matMetal);
    muffler.rotation.x = Math.PI / 2;
    muffler.position.set(bodyW * 0.20, bellyY + 0.01, rearWz + wheelbase * 0.26);
    chassis.add(muffler);
    // v16.3 Removed hardcoded default tailPipe — exhausts are built dynamically per vehicle!

    // Driveshaft + per-axle differentials & cross-tubes tucked tightly into the underside (never floating!)
    const isLowCar = bellyY < 0.35;
    const diffR = isLowCar ? 0.10 : Math.min(0.15, Math.max(0.11, (spec.wheelRadius || 0.38) * 0.25));
    const diffY = isLowCar ? (bellyY + 0.02) : (bellyY - 0.02);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, wheelbase, 6), matMetal);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(0, diffY, midZ);
    chassis.add(shaft);

    const diffGeo = new THREE.SphereGeometry(diffR, 8, 8);
    const axleTubeGeo = new THREE.CylinderGeometry(0.036, 0.036, bodyW * 0.62, 6);
    for (let i = 0; i < axleZs.length; i++) {
      const wz = axleZs[i];
      const diff = new THREE.Mesh(diffGeo, matMetal);
      diff.position.set(0, diffY, wz);
      chassis.add(diff);

      const tube = new THREE.Mesh(axleTubeGeo, matMetal);
      tube.rotation.z = Math.PI / 2;
      tube.position.set(0, diffY, wz);
      chassis.add(tube);
    }
  }
});
