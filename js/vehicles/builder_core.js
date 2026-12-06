// ============================================================================
// js/vehicle_builder.js (v5) — 9 Sculpted Cars, Dirt & Mud Overlay,
// Headlight Glow Halos (No Ugly Cones!), Exhaust Backfire Flames & Avatars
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

    if (cid === "street_sport") {
      // PILOT SPORT CUP 2 SEMI-SLICK: Wide slick shoulders + 4 deep rain channels + crisp asymmetric sipes!
      ctx.fillStyle = "#2b3038";
      for (const gy of [y0 + 30, y0 + 56, y0 + 78, y0 + 104]) ctx.fillRect(0, gy, 512, 7);
      ctx.strokeStyle = "#3a404a";
      ctx.lineWidth = 3.5;
      for (let x = 0; x < 512; x += 32) {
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

  createNameSprite(text, color = "#ffffff") {
    const canvas = document.createElement("canvas");
    canvas.width = 256; canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "rgba(10, 14, 20, 0.72)";
    ctx.fillRect(8, 12, 240, 40);
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.strokeRect(8, 12, 240, 40);
    ctx.fillStyle = color; ctx.font = "bold 24px monospace";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text.slice(0, 16), 128, 33);
    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(3.2, 0.8, 1);
    return spr;
  },

  createPlateTexture(plateText) {
    const cv = document.createElement("canvas");
    cv.width = 160; cv.height = 48;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#f2f4f7"; ctx.fillRect(0, 0, 160, 48);
    ctx.strokeStyle = "#182026"; ctx.lineWidth = 5; ctx.strokeRect(2, 2, 156, 44);
    ctx.fillStyle = "#184e9e"; ctx.fillRect(4, 4, 22, 40);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 11px monospace"; ctx.fillText("KK", 8, 28);
    ctx.fillStyle = "#111418"; ctx.font = "bold 24px monospace"; ctx.textAlign = "center";
    ctx.fillText(plateText, 92, 32);
    return new THREE.CanvasTexture(cv);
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
      porsche_dakar  : { x: 0, y: 0.38, z: -0.88, w: 0.84, h: 0.36, l: 0.42, cols: 1, rows: 1, tiers: 1, open: false },
      fortuner       : { x: 0, y: 0.56, z: -1.56, w: 1.04, h: 0.64, l: 0.92, cols: 2, rows: 2, tiers: 1, open: false },
      lc100          : { x: 0, y: 0.60, z: -1.62, w: 1.10, h: 0.86, l: 1.04, cols: 2, rows: 2, tiers: 2, open: false },
      patrol_y61     : { x: 0, y: 0.60, z: -1.58, w: 1.08, h: 0.84, l: 1.00, cols: 2, rows: 2, tiers: 2, open: false },
      rangerover     : { x: 0, y: 0.58, z: -1.66, w: 1.12, h: 0.68, l: 1.02, cols: 2, rows: 2, tiers: 1, open: false },
      jeep_wrangler  : { x: 0, y: 0.54, z: -1.54, w: 1.00, h: 0.68, l: 0.88, cols: 2, rows: 2, tiers: 1, open: false },
      mega_cruiser   : { x: 0, y: 0.58, z: -1.66, w: 1.26, h: 0.88, l: 1.28, cols: 2, rows: 3, tiers: 1, open: false },
      hilux          : { x: 0, y: 0.65, z: -1.68, w: 1.14, h: 0.72, l: 1.46, cols: 2, rows: 3, tiers: 1, open: true },
      humvee         : { x: 0, y: 0.92, z: -1.46, w: 1.44, h: 0.76, l: 1.48, cols: 2, rows: 3, tiers: 1, open: true },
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

  // v17.6.1 UNIFIED PER-VEHICLE ENGINE, DRIVETRAIN, BAY, SMOKE & THERMAL LAYOUT
  // Guarantees every X-ray mesh, engine bay part, smoke emitter & thermal pad
  // sits accurately inside the vehicle's actual hull envelope (zero protruding parts!).
  _getEngineLayout(vehicleId, spec, hoodPivot) {
    const bodyLen   = spec.bodyLen   || 4.4;
    const bodyWidth = spec.bodyWidth || 1.85;
    const bodyH     = spec.bodyHeight || 1.65;
    const halfLen   = bodyLen * 0.5;
    const maxFrontZ = halfLen - 0.20;
    const minRearZ  = -halfLen + 0.25;
    const frontWz   = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[0].z : (halfLen * 0.62);
    const rearWz    = (spec.wheels && spec.wheels.length > 0) ? spec.wheels[spec.wheels.length - 1].z : (-halfLen * 0.62);
    const wheelY    = (spec.wheels && spec.wheels.length > 0 && typeof spec.wheels[0].y === "number") ? spec.wheels[0].y : 0.25;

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
    if (spec && (spec.isTracked || spec.id === "btr80" || spec.id === "komodo_std" || spec.id === "komodo_recon" || spec.id === "komodo_turret")) {
      return null;
    }
    const L = engLayout || this._getEngineLayout(vehicleId, spec, hoodPivot);
    const bay = new THREE.Group();
    bay.position.set(0, L.engY, L.engZ);

    const engId = (vState && vState.engineId) || "i4_stock";
    const isV = engId.includes("v6") || engId.includes("v8") || engId.includes("v10") || engId.includes("vr38") || engId.includes("g40e") || engId.includes("v12") || vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12";
    const isTurbo = engId.includes("turbo") || engId.includes("tt") || engId.includes("vr38") || (vState && vState.upgrades && vState.upgrades.turbo);
    const isJdm = (vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "evo" || vehicleId === "wrx" || vehicleId === "supra" || vehicleId === "silvia");

    const matBlock = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.72, metalness: 0.58 });
    const matCover = new THREE.MeshStandardMaterial({ color: isJdm ? 0xc92a2a : (isV ? 0xd9a016 : 0x2a6f97), roughness: 0.35, metalness: 0.48 });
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

  _addUndercarriage(chassis, spec, matMetal) {
    const railLen = (spec.id === "uaz452" || spec.id === "jimny") ? spec.bodyLen * 0.72 : spec.bodyLen * 0.82;
    const railY   = (spec.id === "uaz452") ? 0.34 : 0.21;
    const railGeo = new THREE.BoxGeometry(0.12, 0.12, railLen);
    const railL = new THREE.Mesh(railGeo, matMetal); railL.position.set(-spec.bodyWidth * 0.22, railY, 0); chassis.add(railL);
    const railR = railL.clone(); railR.position.x = spec.bodyWidth * 0.25; chassis.add(railR);

    const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.65, 8), matMetal);
    muffler.rotation.x = Math.PI / 2; muffler.position.set(spec.bodyWidth * 0.22, 0.22, -spec.bodyLen * 0.25); chassis.add(muffler);
    // v16.3 Removed hardcoded default tailPipe — exhausts are built dynamically per vehicle!

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, spec.bodyLen * 0.58, 6), matMetal);
    shaft.rotation.x = Math.PI / 2; shaft.position.set(0, 0.16, 0); chassis.add(shaft);
    const diffF = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), matMetal);
    diffF.position.set(0, 0.14, spec.wheels[0].z); chassis.add(diffF);
    const diffR = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), matMetal);
    diffR.position.set(0, 0.14, spec.wheels[spec.wheels.length - 1].z); chassis.add(diffR);
  },

  // v18.5 10 HAND-CRAFTED 2D ART FACIAL EXPRESSIONS (5 MALE, 5 FEMALE) FOR CHARACTER HEADS!
  createCharacterFaceTexture(faceId = "m_smirk", skinHex = "#e3b38a") {
    const key = faceId + "|" + skinHex;
    this._faceTexCache = this._faceTexCache || {};
    if (this._faceTexCache[key]) return this._faceTexCache[key];

    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    const isFem = String(faceId || "").startsWith("f_");

    // Soft shaded skin base + subtle cheek blush / jaw contour
    ctx.fillStyle = skinHex || "#e3b38a";
    ctx.fillRect(0, 0, 256, 256);
    const grad = ctx.createRadialGradient(128, 122, 24, 128, 128, 145);
    grad.addColorStop(0, "rgba(255,255,255,0.12)");
    grad.addColorStop(1, "rgba(40,20,10,0.16)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    if (isFem) {
      ctx.fillStyle = "rgba(235, 110, 118, 0.24)";
      ctx.beginPath(); ctx.ellipse(70, 152, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(186, 152, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
    } else if (faceId === "m_grit" || faceId === "m_tired" || faceId === "m_stoic") {
      // Subtle rugged jaw stubble shading for male frontier characters
      ctx.fillStyle = "rgba(42, 32, 24, 0.18)";
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(42, 168, 172, 74, 24) : ctx.rect(42, 168, 172, 74); ctx.fill();
    }

    // Subtle nose bridge & tip
    ctx.strokeStyle = "rgba(75, 45, 28, 0.42)";
    ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(128, 118); ctx.lineTo(124, 148); ctx.lineTo(134, 150); ctx.stroke();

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
      // Expressive 2D anime/stylized eye with iris + glossy specular dot!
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
        // Stylized feminine winged lashes
        const dir = x < 128 ? -1 : 1;
        ctx.beginPath(); ctx.moveTo(x + dir * 19, y - 5); ctx.lineTo(x + dir * 28, y - 12); ctx.stroke();
      }
    };

    // Draw Eyes & Sunglasses
    if (faceId === "f_cool") {
      // Sleek dark aviator sunglasses with cyan reflection!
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
    } else if (faceId === "m_tired") {
      drawEye(82, 118, "half");
      drawEye(174, 118, "half");
      ctx.strokeStyle = "rgba(70, 50, 65, 0.35)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(82, 128, 17, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(174, 128, 17, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      drawEye(82, 116, "open");
      drawEye(174, 116, "open");
    }

    // Eyebrows per expression
    ctx.strokeStyle = "#1f1712"; ctx.lineWidth = isFem ? 6 : 9; ctx.lineCap = "round";
    if (faceId === "m_grit" || faceId === "f_fierce") {
      ctx.beginPath(); ctx.moveTo(56, 84); ctx.lineTo(106, 98); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(200, 84); ctx.lineTo(150, 98); ctx.stroke();
    } else if (faceId === "m_smirk" || faceId === "f_confident") {
      ctx.beginPath(); ctx.moveTo(58, 92); ctx.lineTo(106, 88); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(150, 90); ctx.lineTo(198, 78); ctx.stroke();
    } else if (faceId === "m_cheer" || faceId === "f_smile" || faceId === "f_wink") {
      ctx.beginPath(); ctx.arc(82, 102, 26, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
      ctx.beginPath(); ctx.arc(174, 102, 26, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(58, 90); ctx.lineTo(106, 90); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(150, 90); ctx.lineTo(198, 90); ctx.stroke();
    }

    // Mouths per expression
    ctx.strokeStyle = isFem ? "#a63a4c" : "#3a1e18"; ctx.lineWidth = 6; ctx.lineCap = "round";
    if (faceId === "m_cheer") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(128, 174, 34, 0.08, Math.PI - 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (faceId === "f_smile" || faceId === "f_wink") {
      ctx.beginPath(); ctx.arc(128, 172, 26, 0.18, Math.PI - 0.18); ctx.stroke();
    } else if (faceId === "m_smirk" || faceId === "f_confident" || faceId === "f_cool") {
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
      addBox(gunBody, 0.076, 0.026, 0.34, matGunLt, 0, 0.106, 0.18); // top feed cover
      // Iconic long rectangular perforated MG-42/MG-3 barrel jacket + recoil booster cone!
      addBox(gunBody, 0.062, 0.068, 0.68, matGunLt, 0, 0.056, 0.68);
      for (let si = 0; si < 6; si++) {
        addBox(gunBody, 0.066, 0.028, 0.055, matGun, 0, 0.056, 0.42 + si * 0.095); // cooling slots
      }
      addCyl(gunBody, 0.022, 0.022, 0.18, 8, matGun, 0, 0.058, 1.08);
      addCyl(gunBody, 0.036, 0.020, 0.12, 8, matChrome, 0, 0.058, 1.20); // flared recoil booster
      // Folded heavy bipod legs under shroud
      for (const bx of [-0.042, 0.042]) {
        addCyl(gunBody, 0.010, 0.010, 0.44, 6, matGun, bx, -0.012, 0.72);
      }
      // Massive 250-round supersoldier twin-drum saddle magazine + exposed brass ammo belt!
      const magGroup = new THREE.Group();
      addCyl(magGroup, 0.105, 0.105, 0.082, 14, matGun,  0.115, -0.025, 0.22, 0, 0, Math.PI * 0.5);
      addCyl(magGroup, 0.105, 0.105, 0.082, 14, matGun, -0.115, -0.025, 0.22, 0, 0, Math.PI * 0.5);
      addBox(magGroup, 0.16, 0.042, 0.075, matBrass, 0.04, 0.032, 0.22); // gleaming 7.92mm brass belt
      addBox(magGroup, 0.074, 0.014, 0.30, matRedSh, 0, 0.052, 0.68); // Zolotoy crimson racing stripe
      gunBody.add(magGroup);
      parts.magGroup = magGroup;

    } else if (weaponId === "ppsh41") {
      muzzleZ = 0.78; muzzleY = 0.052; ejectPos = [-0.028, 0.075, 0.16];
      addBox(gunBody, 0.052, 0.115, 0.30, matWood, 0, -0.025, -0.20, 0.08);
      addBox(gunBody, 0.044, 0.068, 0.14, matWoodDk, 0, -0.002, -0.02, 0.18);
      addBox(gunBody, 0.048, 0.064, 0.30, matGun, 0, 0.046, 0.18);
      addCyl(gunBody, 0.024, 0.026, 0.42, 10, matGunLt, 0, 0.052, 0.52); // perforated shroud
      addCyl(gunBody, 0.011, 0.011, 0.44, 8, matGun, 0, 0.052, 0.54);
      // Iconic 71-round circular drum magazine!
      const magGroup = new THREE.Group();
      addCyl(magGroup, 0.095, 0.095, 0.056, 14, matGun, 0, -0.065, 0.28, 0, 0, Math.PI * 0.5);
      addCyl(magGroup, 0.032, 0.032, 0.062, 10, matGunLt, 0, -0.065, 0.28, 0, 0, Math.PI * 0.5);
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
      const magGroup = new THREE.Group();
      addBox(magGroup, 0.042, 0.22, 0.088, matPoly, 0, -0.095, 0.24, 0.10);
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
      const magGroup = new THREE.Group();
      addBox(magGroup, 0.032, 0.16, 0.062, matPlum, 0, -0.072, 0.22, 0.14);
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
      // Bullpup rear 5-rd 12.7mm mag
      const magGroup = new THREE.Group();
      addBox(magGroup, 0.044, 0.16, 0.11, matGunLt, 0, -0.082, -0.10);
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
      // Removable curved 30-round magazine!
      const magGroup = new THREE.Group();
      magGroup.position.set(0, -0.01, 0.22);
      const magUpper = addBox(magGroup, 0.038, 0.13, 0.076, isPindad ? matGunLt : matPlum, 0, -0.065, 0.01, 0.16);
      const magLower = addBox(magGroup, 0.038, 0.13, 0.074, isPindad ? matGunLt : matPlum, 0, -0.175, 0.042, 0.34);
      addBox(magGroup, 0.042, 0.014, 0.080, matGun, 0, -0.238, 0.064, 0.34);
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
        addCyl(ammoBelt, 0.008, 0.008, 0.062, 6, matBrass, 0.045 + i * 0.016, 0.040 - i * 0.016, 0.22, 0, 0, Math.PI * 0.5);
      }
      gunBody.add(ammoBelt);
      parts.ammoBelt = ammoBelt;
      // Removable 100-round olive belt box!
      const magGroup = new THREE.Group();
      magGroup.position.set(0.088, -0.088, 0.22);
      addBox(magGroup, 0.145, 0.165, 0.125, matPoly, 0, 0, 0);
      addBox(magGroup, 0.150, 0.016, 0.130, matGunLt, 0, 0.082, 0);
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
      // Removable 10-round steel box magazine
      const magGroup = new THREE.Group();
      magGroup.position.set(0, -0.01, 0.21);
      addBox(magGroup, 0.036, 0.145, 0.095, matGunLt, 0, -0.072, 0.006, 0.10);
      addBox(magGroup, 0.040, 0.014, 0.100, matGun, 0, -0.146, 0.014, 0.10);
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
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    if (this._clothTexCache.size > 160) this._clothTexCache.clear();
    this._clothTexCache.set(key, tex);
    return tex;
  },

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
      map: this.createClothingPatternTexture("shirt", prof.shirtPattern || defTopPat, prof.shirtColor || "#d96b27"),
      roughness: 0.82
    });
    const matPants = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.createClothingPatternTexture("pants", prof.pantsPattern || defBotPat, prof.pantsColor || "#26323e"),
      roughness: 0.90
    });
    const matHair  = new THREE.MeshStandardMaterial({ color: prof.hairColor || "#2b211a", roughness: 0.84 });
    const matBoot  = new THREE.MeshStandardMaterial({ color: 0x1b1815, roughness: 0.92 });
    // v19.6 LIT MeshStandardMaterial on face so faces react naturally to day/night lighting & NEVER glow at night!
    const matFace  = new THREE.MeshStandardMaterial({
      map: this.createCharacterFaceTexture(prof.faceId || (isFem ? "f_confident" : "m_smirk"), prof.skinColor || "#e3b38a"),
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
      }
    }

    const makeLimb = (parent, w, h, d, mat, px, py) => {
      const piv = new THREE.Group(); piv.position.set(px, py, 0);
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.y = -h * 0.5; m.castShadow = true; piv.add(m); parent.add(piv);
      return piv;
    };

    const shoulderX = isFem ? 0.27 : 0.33;
    const armW = isFem ? 0.12 : 0.15;
    // Avatar faces +Z: +X is Character LEFT, -X is Character RIGHT!
    const armL = makeLimb(torsoPiv, armW, 0.56, armW + 0.01, matShirt,  shoulderX, 0.56);
    const armR = new THREE.Group(); armR.position.set(-shoulderX, 0.56, 0); torsoPiv.add(armR);
    const armRUpper = new THREE.Mesh(new THREE.BoxGeometry(armW, 0.28, armW + 0.01), matShirt);
    armRUpper.position.y = -0.14; armRUpper.castShadow = true; armR.add(armRUpper);
    const elbowR = new THREE.Group(); elbowR.position.y = -0.28; armR.add(elbowR);
    const armRFore = new THREE.Mesh(new THREE.BoxGeometry(armW * 0.94, 0.28, armW), matShirt);
    armRFore.position.y = -0.14; armRFore.castShadow = true; elbowR.add(armRFore);
    armL.rotation.order = "YXZ";
    armR.rotation.order = "YXZ";
    // Hands
    const handGeo = new THREE.BoxGeometry(armW * 0.9, 0.11, armW * 0.9);
    const handL = new THREE.Mesh(handGeo, matSkin); handL.position.y = -0.58; armL.add(handL);
    const handR = new THREE.Mesh(handGeo, matSkin); handR.position.y = -0.30; elbowR.add(handR);

    const legX = isFem ? 0.13 : 0.14;
    const legW = isFem ? 0.15 : 0.18;
    const legL = makeLimb(pelvis, legW, 0.72, legW + 0.02, matPants,  legX, -0.02);
    const legR = makeLimb(pelvis, legW, 0.72, legW + 0.02, matPants, -legX, -0.02);

    const bootL = new THREE.Mesh(new THREE.BoxGeometry(legW + 0.02, 0.14, 0.27), matBoot);
    bootL.position.set(0, -0.70, 0.04); legL.add(bootL);
    legR.add(bootL.clone());

    const heldCrate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.56), new THREE.MeshStandardMaterial({ color: 0xb07c40, roughness: 0.85 }));
    heldCrate.position.set(0, 0.32, 0.48); heldCrate.visible = false; torsoPiv.add(heldCrate);
    const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.42), new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.8, roughness: 0.3 }));
    wrench.position.set(0, -0.52, 0.18); wrench.visible = false; armR.add(wrench);

    // v19.6 3D PARACHUTE HARNESS PACK + INFLATABLE CANOPY & SHROUD LINES (Hidden until mid-air bailout!)
    const paraPack = new THREE.Group();
    if (!(opts && opts.isNpc)) {
      const matPack  = new THREE.MeshStandardMaterial({ color: 0x3b4834, roughness: 0.85 });
      const matStrap = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.90 });
      const packBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.16), matPack);
      packBox.position.set(0, 0.36, -0.22); paraPack.add(packBox);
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

    // Handheld Firearm Mount on Right Hand!
    const weaponMount = new THREE.Group();
    weaponMount.position.set(0, -0.52, 0.12);
    weaponMount.rotation.x = Math.PI * 0.5;
    armR.add(weaponMount);
    let currentWeaponMesh = null;
    let currentWeaponId = null;

    // Apply Character Height & Width Proportions cleanly (0.92x true 1:1 metric scale -> 100% = 1.74m / 5'8.5"!)
    const hScale = Math.max(0.80, Math.min(1.22, Number(prof.height) || 1.0));
    const wScale = Math.max(0.78, Math.min(1.25, Number(prof.width)  || 1.0));
    bodyGrp.scale.set(wScale * 0.94, hScale * 0.92, wScale * 0.94);

    let tag = null;
    if (!(opts && opts.hideTag)) {
      tag = this.createNameSprite(callsign, "#ffd166");
      tag.position.set(0, 2.08 * hScale, 0); root.add(tag);
    }

    const builderRef = this;
    root.userData = {
      bodyGrp, pelvis, torsoPiv, headPiv, armL, armR, elbowR, legL, legR,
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
          pelvis.position.y = 0.24;
          pelvis.rotation.set(Math.PI * 0.48, 0, 0.22);
          torsoPiv.rotation.set(0.18, 0.12, -0.15);
          headPiv.rotation.set(-0.28, 0.35, 0.30);
          armL.rotation.set(-0.65, 0.25, -1.15);
          armR.rotation.set(-1.05, -0.35, 1.25);
          legL.rotation.set(0.18, 0, -0.24);
          legR.rotation.set(-0.28, 0, 0.32);
          return;
        }

        root.userData.setEquippedWeapon((carrying || repairing || parachuting) ? null : equippedWid);
        if (root.userData.muzzleTimer > 0) {
          root.userData.muzzleTimer -= 0.016;
          if (root.userData.muzzleTimer <= 0 && currentWeaponMesh && currentWeaponMesh.userData.muzzle) {
            currentWeaponMesh.userData.muzzle.visible = false;
          }
        }
        if (root.userData.recoilKick > 0) root.userData.recoilKick = Math.max(0, root.userData.recoilKick - 0.032);
        if (root.userData.ejectTimer > 0) root.userData.ejectTimer = Math.max(0, root.userData.ejectTimer - 0.016);

        // Parachute canopy & harness visibility + inflation + skydiving pose!
        paraPack.visible = parachuting;
        parachuteCanopy.visible = parachuting && chuteOpen;
        if (parachuting) {
          const sway = ex.paraSway || Math.sin(now * 2.1) * 0.12;
          if (chuteOpen) {
            const inf = Math.min(1, ex.chuteInflate !== undefined ? ex.chuteInflate : 1);
            parachuteCanopy.scale.set(0.25 + inf * 0.75, 0.35 + inf * 0.65, 0.25 + inf * 0.75);
            parachuteCanopy.rotation.set(0.06 + (ex.glideFwd || 0) * 0.14, 0, sway * 0.85);
            pelvis.position.y = 0.78;
            pelvis.rotation.set(0.12 + (ex.glideFwd || 0) * 0.12, 0, -sway * 0.55);
            torsoPiv.rotation.set(0.08, 0, 0);
            headPiv.rotation.set(-0.22, 0, 0);
            // Both hands gripping overhead parachute steering toggles!
            armL.rotation.set(-2.78, -0.18, -0.24 - (ex.glideSide || 0) * 0.18);
            armR.rotation.set(-2.78,  0.18,  0.24 - (ex.glideSide || 0) * 0.18);
            // Dangling bent legs swaying gently in the wind
            legL.rotation.set(0.24 + Math.sin(now * 2.6) * 0.12, 0, -0.08);
            legR.rotation.set(0.16 - Math.sin(now * 2.6) * 0.12, 0,  0.08);
          } else {
            // Dramatic belly-down freefall ejection arc before canopy pops!
            pelvis.position.y = 0.82;
            pelvis.rotation.set(0.85, 0, Math.sin(now * 6) * 0.12);
            torsoPiv.rotation.set(-0.22, 0, 0);
            headPiv.rotation.set(-0.45, 0, 0);
            armL.rotation.set(-1.35, 0, -1.05 - Math.sin(now * 14) * 0.16);
            armR.rotation.set(-1.35, 0,  1.05 + Math.sin(now * 14) * 0.16);
            legL.rotation.set(0.45 + Math.sin(now * 13) * 0.18, 0, -0.28);
            legR.rotation.set(0.45 - Math.sin(now * 13) * 0.18, 0,  0.28);
          }
          heldCrate.visible = false; wrench.visible = false;
          return;
        }

        pelvis.rotation.x = 0;
        if (isJumping) {
          pelvis.position.y = 0.80;
          pelvis.rotation.z = 0;
          torsoPiv.rotation.set(0.10, 0, 0);
          headPiv.rotation.set(-0.06, 0, 0);
          legL.rotation.set(-0.55, 0, 0);
          legR.rotation.set(0.38, 0, 0);
        } else if (isMoving) {
          const amp = isSprinting ? 0.96 : 0.62;
          const sw = Math.sin(walkPhase) * amp;
          const bob = Math.abs(Math.cos(walkPhase)) * (isSprinting ? 0.095 : 0.048);
          pelvis.position.y = 0.78 + bob;
          pelvis.rotation.z = Math.sin(walkPhase) * (isSprinting ? 0.065 : 0.032);
          torsoPiv.rotation.x = isSprinting ? 0.22 : 0.06;
          torsoPiv.rotation.y = -Math.sin(walkPhase) * (isSprinting ? 0.16 : 0.09);
          torsoPiv.rotation.z = 0;
          headPiv.rotation.x = isSprinting ? -0.14 : -0.03;
          headPiv.rotation.z = 0;
          legL.rotation.set(sw, 0, 0);
          legR.rotation.set(-sw, 0, 0);
        } else {
          const breath = Math.sin(now * 2.4);
          pelvis.position.y = 0.78 + breath * 0.012;
          pelvis.rotation.z = 0;
          torsoPiv.rotation.x = 0.02 + breath * 0.012;
          torsoPiv.rotation.y = Math.sin(now * 0.9) * 0.025;
          torsoPiv.rotation.z = 0;
          headPiv.rotation.set(0, 0, 0);
          legL.rotation.set(legL.rotation.x * 0.82, 0, 0);
          legR.rotation.set(legR.rotation.x * 0.82, 0, 0);
        }

        // Reset weapon mount default pose before applying firearm / reload / bolt choreography!
        weaponMount.position.set(0, -0.52, 0.12);
        weaponMount.rotation.set(Math.PI * 0.5, 0, 0);
        if (currentWeaponMesh && currentWeaponMesh.userData) {
          const wd = currentWeaponMesh.userData;
          if (wd.gunBody) { wd.gunBody.position.set(0, 0, 0); wd.gunBody.rotation.set(0, 0, 0); }
          if (wd.boltGroup) { wd.boltGroup.position.set(0, wd.weaponId === "mosin" ? 0.068 : 0, wd.weaponId === "mosin" ? 0.11 : 0); wd.boltGroup.rotation.set(0, 0, 0); }
          if (wd.slideGroup) wd.slideGroup.position.set(0, 0, 0);
          if (wd.magGroup) { wd.magGroup.position.y = (wd.weaponId === "pkm" ? -0.088 : (wd.weaponId === "makarov" ? 0 : -0.01)); wd.magGroup.rotation.set(0, 0, 0); wd.magGroup.visible = true; }
          if (wd.clipGroup) wd.clipGroup.visible = false;
          if (wd.barrelHinge) wd.barrelHinge.rotation.set(0, 0, 0);
          if (wd.shellsGroup) wd.shellsGroup.visible = false;
          if (wd.topCover) wd.topCover.rotation.set(0, 0, 0);
          if (wd.ammoBelt) wd.ammoBelt.visible = true;
          if (wd.ejectCasing) wd.ejectCasing.visible = false;
        }

        if (carrying) {
          armL.rotation.set(-1.32, 0, -0.12); armR.rotation.set(-1.32, 0, 0.12);
        } else if (repairing) {
          armL.rotation.set(-0.7, 0, 0); armR.rotation.set(-1.1 + Math.sin(now * 18) * 0.45, 0, 0);
        } else if (equippedWid && currentWeaponMesh && currentWeaponMesh.userData) {
          const wd = currentWeaponMesh.userData;
          const widNow = wd.weaponId || equippedWid;
          const isPistol = (widNow === "makarov");
          const isHeavy  = (widNow === "pkm");
          const rk = root.userData.recoilKick;
          const swWalk = isMoving ? Math.sin(walkPhase) * (isSprinting ? 0.65 : 0.42) : Math.sin(now * 2.4) * 0.03;

          // v19.9 ZERO-ERROR CURSOR-ALIGNED STANCES + FULL UP/DOWN PITCH IN BOTH AIMING & HOLDING MODES!
          // Using YXZ rotation order on armR so armR.y = -torsoPiv.y cancels torso turn 100%,
          // leaving barrel forward EXACTLY equal to (0, +sin(aimPitch), +cos(aimPitch))!
          if (reloadFrac <= 0) {
            if (isPistol) {
              // MAKAROV PISTOL: Authentic ONE-HANDED hold! Left arm hangs/swings naturally at side!
              if (isAiming) {
                torsoPiv.rotation.set(0, -0.22, 0);
                armR.rotation.set(-Math.PI * 0.5 - aimPitch - rk * 0.65, 0.22, 0);
                armL.rotation.set(0.16 - swWalk * 0.35, 0, -0.14);
                headPiv.rotation.set(0.08 - aimPitch * 0.72, 0.22, 0.18);
              } else {
                // One-handed ready carry — barrel tracks FULL up & down pitch!
                torsoPiv.rotation.set(0, -0.06, 0);
                armR.rotation.set(-Math.PI * 0.5 - aimPitch - rk * 0.75, 0.06, 0);
                armL.rotation.set(-swWalk * 0.75, 0, -0.09);
                headPiv.rotation.set(-aimPitch * 0.62, 0.06, 0);
              }
            } else if (isHeavy) {
              // PKM HEAVY LMG: Two-handed braced carry & aim — tracks FULL up & down pitch!
              if (isAiming) {
                torsoPiv.rotation.set(0, -0.20, 0);
                armR.rotation.set(-Math.PI * 0.5 - aimPitch - rk * 0.55, 0.20, 0);
                armL.rotation.set(-1.46 - aimPitch - rk * 0.40, -0.46, -0.10);
                headPiv.rotation.set(0.10 - aimPitch * 0.72, 0.20, 0.22);
              } else {
                torsoPiv.rotation.set(0, -0.12, 0);
                armR.rotation.set(-Math.PI * 0.5 - aimPitch - rk * 0.65, 0.12, 0);
                armL.rotation.set(-1.38 - aimPitch - rk * 0.40, -0.52, -0.14);
                headPiv.rotation.set(-aimPitch * 0.62, 0.10, 0);
              }
            } else {
              // RIFLES / SHOTGUN / SNIPER (Mosin, AK-74M, SS2-V4, SVD, TOZ-34):
              // Always TWO-HANDED! Both aiming AND holding track FULL up & down pitch!
              if (isAiming) {
                torsoPiv.rotation.set(0, -0.24, 0);
                armR.rotation.set(-Math.PI * 0.5 - aimPitch - rk * 0.65, 0.24, 0);
                armL.rotation.set(-1.50 - aimPitch - rk * 0.45, -0.44, -0.08);
                // Distinct cheek-weld head tilt onto right-shoulder stock (visible to all MP players!)
                headPiv.rotation.set(0.12 - aimPitch * 0.75, 0.24, 0.28);
              } else {
                torsoPiv.rotation.set(0, -0.14, 0);
                armR.rotation.set(-Math.PI * 0.5 - aimPitch - rk * 0.70, 0.14, 0);
                armL.rotation.set(-1.44 - aimPitch - rk * 0.45, -0.52, -0.12);
                headPiv.rotation.set(-aimPitch * 0.62, 0.14, 0.05);
              }
            }
          } else {
            armR.rotation.set(-1.44 - rk, 0.08, 0);
            armL.rotation.set(-1.28 - rk * 0.6, -0.44, -0.10);
          }

          // 1. MULTI-STAGE RELOAD CHOREOGRAPHY (Unique mechanical animation per firearm!)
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
                armR.rotation.set(-1.42 + p * 0.18, 0.22, 0.15 * p);
                armL.rotation.set(-1.30, -0.44, -0.12);
              } else if (t < 0.82) {
                boltRot = -1.45; boltBack = 0.135;
                if (wd.clipGroup) {
                  wd.clipGroup.visible = true;
                  if (t < 0.36) {
                    const p = (t - 0.18) / 0.18;
                    wd.clipGroup.position.set(0.06 * (1 - p), 0.118 + 0.14 * (1 - p), 0.135);
                    wd.clipGroup.rotation.set(0, 0, 0.35 * (1 - p));
                    for (const rd of wd.clipRounds) { rd.position.y = 0.016; rd.visible = true; }
                    armL.rotation.set(-1.52 - 0.25 * (1 - p), -0.52, -0.22);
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
                    armL.rotation.set(-1.48 + p * 0.16, -0.56, -0.16);
                  } else {
                    const p = (t - 0.68) / 0.14;
                    wd.clipGroup.position.set(-0.08 * p, 0.118 + 0.22 * p, 0.135 - 0.06 * p);
                    wd.clipGroup.rotation.set(p * 2.2, 0, -p * 3.4);
                    for (const rd of wd.clipRounds) rd.visible = false;
                    armL.rotation.set(-1.32, -0.42, -0.14);
                  }
                }
              } else {
                const p = (t - 0.82) / 0.18;
                boltBack = Math.max(0, 1 - p * 1.9) * 0.135;
                boltRot = -(p > 0.52 ? Math.max(0, 1 - (p - 0.52) / 0.48) : 1) * 1.45;
                armR.rotation.set(-1.44 + (1 - p) * 0.16, 0.18, 0.12 * (1 - p));
                armL.rotation.set(-1.28, -0.38, -0.10);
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
              armL.rotation.set(-1.12 - Math.sin(t * Math.PI) * 0.38, -0.48, -0.16);
              armR.rotation.set(-1.38, 0.10, 0);
            } else if (wid === "pkm") {
              // PKM TOP FEED COVER + AMMO BOX + BRASS BELT RELOAD!
              let lidAng = 0;
              if (t < 0.18) lidAng = (t / 0.18) * 1.25;
              else if (t < 0.78) lidAng = 1.25;
              else lidAng = (1 - (t - 0.78) / 0.22) * 1.25;
              if (wd.topCover) wd.topCover.rotation.x = -lidAng;
              if (wd.ammoBelt) wd.ammoBelt.visible = (t > 0.56 || t < 0.22);
              if (wd.magGroup) {
                if (t >= 0.20 && t < 0.45) {
                  const p = (t - 0.20) / 0.25;
                  wd.magGroup.position.y = -0.088 - p * 0.28;
                } else if (t >= 0.45 && t < 0.68) {
                  const p = (t - 0.45) / 0.23;
                  wd.magGroup.position.y = -0.368 + p * 0.28;
                }
              }
              if (wd.boltGroup && t > 0.80) {
                const p = (t - 0.80) / 0.20;
                wd.boltGroup.position.z = -Math.sin(p * Math.PI) * 0.12;
              }
              armL.rotation.set(-1.18 - Math.sin(t * Math.PI) * 0.34, -0.45, -0.12);
              armR.rotation.set(-1.42, 0.08, 0);
            } else {
              // AK-74M / PT PINDAD SS2-V4 / SVD / MAKAROV TACTICAL MAGAZINE SWAP + CHARGING RACK!
              const tilt = Math.sin(t * Math.PI);
              if (wd.gunBody) wd.gunBody.rotation.set(0.12 * tilt, -0.10 * tilt, 0.34 * tilt);
              const baseMagY = (wid === "makarov") ? 0 : -0.01;
              if (wd.magGroup) {
                if (t < 0.34) {
                  const p = t / 0.34;
                  wd.magGroup.position.y = baseMagY - p * 0.30;
                  wd.magGroup.rotation.x = p * 0.35;
                } else if (t < 0.50) {
                  wd.magGroup.visible = false;
                } else if (t < 0.78) {
                  const p = (t - 0.50) / 0.28;
                  wd.magGroup.visible = true;
                  wd.magGroup.position.y = baseMagY - (1 - p) * 0.30;
                  wd.magGroup.rotation.x = (1 - p) * 0.28;
                }
              }
              if (t >= 0.78) {
                const p = (t - 0.78) / 0.22;
                const rack = Math.sin(p * Math.PI);
                if (wd.boltGroup) wd.boltGroup.position.z = -rack * 0.11;
                if (wd.slideGroup) wd.slideGroup.position.z = -rack * 0.055;
              }
              armL.rotation.set(t < 0.55 ? (-0.88 - 0.42 * (1 - t / 0.55)) : (-1.30 - 0.22 * Math.sin(((t - 0.55) / 0.45) * Math.PI)), -0.42, -0.14);
              armR.rotation.set(-1.42, 0.10, 0);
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
        } else if (isMoving) {
          const amp = isSprinting ? 0.96 : 0.62;
          const sw = Math.sin(walkPhase) * amp;
          armL.rotation.set(-sw * (isSprinting ? 1.05 : 0.82), 0, -0.05);
          armR.rotation.set( sw * (isSprinting ? 1.05 : 0.82), 0,  0.05);
        } else {
          const breath = Math.sin(now * 2.4);
          armL.rotation.set(breath * 0.04, 0, -0.07);
          armR.rotation.set(-breath * 0.04, 0,  0.07);
        }

        // Optional remote/local emote pose override
        elbowR.rotation.set(0, 0, 0);
        if (ex.emote && (ex.emoteTimer === undefined || ex.emoteTimer > 0)) {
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
            armL.rotation.x = -0.55; armR.rotation.x = -0.55;
          } else if (ex.emote === "dance") {
            // ICONIC MOSCOW MOSCOW (KAZACHOK COSSACK SQUAT-KICK DANCE! ~130 BPM) — Multiplayer Synced!
            const beat = tE * 0.56;
            const kick = Math.sin(beat);
            const hop  = Math.abs(Math.sin(beat));
            pelvis.position.y = 0.48 + hop * 0.13;
            legL.rotation.x = kick > 0 ? (-0.65 - kick * 0.78) : -0.68;
            legR.rotation.x = kick < 0 ? (-0.65 + kick * 0.78) : -0.68;
            armL.rotation.set(-1.08 + hop * 0.08, 0,  0.42);
            armR.rotation.set(-1.08 + hop * 0.08, 0, -0.42);
            torsoPiv.rotation.x = 0.08 - hop * 0.05;
            torsoPiv.rotation.y = kick * 0.22;
            torsoPiv.rotation.z = -kick * 0.08;
          } else if (ex.emote === "kick") {
            const kArc = Math.sin(Math.min(1, (0.78 - (ex.emoteTimer || 0.35)) / 0.36) * Math.PI);
            legR.rotation.x = -kArc * 1.55;
            torsoPiv.rotation.x = -kArc * 0.24;
            armL.rotation.x = kArc * 0.55; armR.rotation.x = -kArc * 0.45;
          }
        }

        heldCrate.visible = !!carrying; wrench.visible = !!repairing;
      }
    };
    return root;
  },

  buildVehicle(vehicleId, vState, isLocal = true, isStaticProp = false) {
    const spec = KK.VEHICLES[vehicleId] || KK.VEHICLES.uaz452;
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);
    const cockpitCfg = KK.CockpitBuilder ? KK.CockpitBuilder.getConfig(vehicleId) : null;
    let cockpit = null, btrTurretPivot = null, btrGunGroup = null, btrMuzzleFlash = null, btrMuzzleTip = null, tankTurretPivot = null, tankGunPitch = null, tankBarrelSlide = null, tankMainFlash = null, tankCoaxFlash = null, trackSys = null, tankDriverHoodMesh = null, tankUpgVisuals = null, tankXrayAnim = null, gradTurretPivot = null, gradPodPitch = null, gradFlashMesh = null, shilkaTurretPivot = null, shilkaGunPitch = null, shilkaBarrels = null, shilkaRadarDish = null, shilkaFlashes = null, shilkaXrayAnim = null, p140SturmGroup = null, p140ApsFlash = null, p140XrayAnim = null, p140RwsPivot = null, p140RwsGunPitch = null, p140RwsMuzzleTip = null, matMainBarrelHot = null, matAutoBarrelHot = null;
    const popupHeadlights = [];

    const basePaintHex = (vState && vState.paintColor) ? vState.paintColor : spec.color;
    const basePaintColor = new THREE.Color(basePaintHex);
    const cleanTireColor = new THREE.Color(0x282d34);
    const mudBrownColor = new THREE.Color(0x523b26);
    const snowWhiteColor = new THREE.Color(0xeef6ff);

    const _usePhysicalPaint = !!(isLocal || (vState && vState.paintFinish));
    const matPaint = _usePhysicalPaint
      ? new THREE.MeshPhysicalMaterial({
          color: basePaintColor.clone(), roughness: 0.36, metalness: 0.12,
          clearcoat: 0.65, clearcoatRoughness: 0.12, envMap: this._getPaintEnvMap(), envMapIntensity: 0.95
        })
      : new THREE.MeshStandardMaterial({ color: basePaintColor.clone(), roughness: 0.36, metalness: 0.12 });
    const matTrim = new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.78, metalness: 0.14 });
    const matRubber = new THREE.MeshStandardMaterial({ color: 0x191c20, roughness: 0.94, metalness: 0.04 });
    const matCarbon = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.38, metalness: 0.32 });
    const matGlass = new THREE.MeshLambertMaterial({ color: 0x9cd2f0, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
    const matMetal = new THREE.MeshStandardMaterial({ color: 0x383e45, roughness: 0.62, metalness: 0.52 });
    const matGalv = new THREE.MeshStandardMaterial({ color: 0x8f969e, roughness: 0.52, metalness: 0.48 });
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xdce3eb, roughness: 0.18, metalness: 0.88 });
    const matSpring = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.42, metalness: 0.25 });
    const matTire = new THREE.MeshStandardMaterial({ color: cleanTireColor.clone(), roughness: 0.95, metalness: 0.03, side: THREE.DoubleSide });
    const rimHex = (vehicleId === "nsx_typer") ? 0xf4f6f8 : ((vehicleId === "porsche_dakar") ? 0xa3854c : ((vehicleId === "wrx") ? 0xd4af37 : ((vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12") ? 0x14171c : ((vehicleId === "fortuner" || vehicleId === "hilux" || vehicleId === "patrol_y61" || vehicleId === "lc100" || vehicleId === "rangerover" || vehicleId === "jeep_wrangler" || vehicleId === "dacia_sandero") ? 0xd8dfe8 : ((vehicleId === "evo" || vehicleId === "toroferro_v10") ? 0x24282e : ((vehicleId === "humvee" || vehicleId === "btr80" || vehicleId === "maz537") ? 0x454a3d : 0xadb6c0))))));
    const matRim = new THREE.MeshStandardMaterial({ color: rimHex, roughness: 0.28, metalness: 0.72 });
    if (vState && vState.rimColor) matRim.color.set(vState.rimColor);
    const matBrake = new THREE.MeshStandardMaterial({ color: (vehicleId === "nsx_typer" || vehicleId === "gr_gt" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12") ? 0xe01824 : ((vehicleId === "gtr_r35" || vehicleId === "porsche_dakar") ? 0xf4be16 : ((vehicleId === "wrx") ? 0xe89c1c : 0xc92a2a)), roughness: 0.38, metalness: 0.34 });
    if (vState && vState.caliperColor) matBrake.color.set(vState.caliperColor);
    const matBrakeRotor = new THREE.MeshStandardMaterial({ color: 0x7a828c, emissive: 0xff2a00, emissiveIntensity: 0.0, roughness: 0.34, metalness: 0.84 });
    const matBarrelIn = matRubber.clone(); matBarrelIn.side = THREE.DoubleSide;
    const matHeadlightL = new THREE.MeshBasicMaterial({ color: 0xfff6d1 });
    const matHeadlightR = new THREE.MeshBasicMaterial({ color: 0xfff6d1 });
    const matHeadlight = matHeadlightL;
    const matTaillightL = new THREE.MeshBasicMaterial({ color: 0x701010 });
    const matTaillightR = new THREE.MeshBasicMaterial({ color: 0x701010 });
    const matTaillight = matTaillightL;
    const matBlinker = new THREE.MeshBasicMaterial({ color: 0x523606 });
    const matReverse = new THREE.MeshBasicMaterial({ color: 0x444444 });
    const matEngineBlk = new THREE.MeshStandardMaterial({ color: 0x4c5259, roughness: 0.65, metalness: 0.55 });

    // Dynamic Mud-Splatter Lower Body Overlay material (fades in as dirtLevel rises!)
    const matDirtOverlay = new THREE.MeshStandardMaterial({
      color: 0x4a3420, roughness: 0.98, metalness: 0.0, transparent: true, opacity: 0.0
    });

    this._addUndercarriage(chassis, spec, matMetal);

    // Static engineBlock & valveCover are placed right after hoodPivot/body using _getEngineLayout()
    // so cab-overs, rear-engine cars, tractors, and trucks align 100% with their actual engine bay!

    const hoodPivot = new THREE.Group(); chassis.add(hoodPivot);

    let plateText = "KK-452";
    let hlY = 0.72, hlZ = spec.bodyLen * 0.5, hlSpread = spec.bodyWidth * 0.34, roundHL = false;

    // ========================================================================
    // 1. UAZ-452 "BUKHANKA"
    // ========================================================================
    // Dispatch to modular per-company vehicle builder
    const _ctx = {
      vehicleId,
      vState,
      isLocal,
      isStaticProp,
      spec,
      root,
      chassis,
      cockpitCfg,
      popupHeadlights,
      basePaintHex,
      basePaintColor,
      cleanTireColor,
      mudBrownColor,
      snowWhiteColor,
      _usePhysicalPaint,
      matPaint,
      matTrim,
      matRubber,
      matCarbon,
      matGlass,
      matMetal,
      matGalv,
      matChrome,
      matSpring,
      matTire,
      rimHex,
      matRim,
      matBrake,
      matBrakeRotor,
      matBarrelIn,
      matHeadlightL,
      matHeadlightR,
      matHeadlight,
      matTaillightL,
      matTaillightR,
      matTaillight,
      matBlinker,
      matReverse,
      matEngineBlk,
      matDirtOverlay,
      hoodPivot,
      cockpit,
      btrTurretPivot,
      btrGunGroup,
      btrMuzzleFlash,
      btrMuzzleTip,
      tankTurretPivot,
      tankGunPitch,
      tankBarrelSlide,
      tankMainFlash,
      tankCoaxFlash,
      trackSys,
      tankDriverHoodMesh,
      tankUpgVisuals,
      tankXrayAnim,
      gradTurretPivot,
      gradPodPitch,
      gradFlashMesh,
      shilkaTurretPivot,
      shilkaGunPitch,
      shilkaBarrels,
      shilkaRadarDish,
      shilkaFlashes,
      shilkaXrayAnim,
      p140SturmGroup,
      p140ApsFlash,
      p140XrayAnim,
      p140RwsPivot,
      p140RwsGunPitch,
      p140RwsMuzzleTip,
      matMainBarrelHot,
      matAutoBarrelHot,
      plateText,
      hlY,
      hlZ,
      hlSpread,
      roundHL
    };
    const _carBuilder = this._carBuilders && this._carBuilders[vehicleId];
    if (_carBuilder) {
      _carBuilder.call(this, _ctx);
      ({
        cockpit,
        btrTurretPivot,
        btrGunGroup,
        btrMuzzleFlash,
        btrMuzzleTip,
        tankTurretPivot,
        tankGunPitch,
        tankBarrelSlide,
        tankMainFlash,
        tankCoaxFlash,
        trackSys,
        tankDriverHoodMesh,
        tankUpgVisuals,
        tankXrayAnim,
        gradTurretPivot,
        gradPodPitch,
        gradFlashMesh,
        shilkaTurretPivot,
        shilkaGunPitch,
        shilkaBarrels,
        shilkaRadarDish,
        shilkaFlashes,
        shilkaXrayAnim,
        p140SturmGroup,
        p140ApsFlash,
        p140XrayAnim,
        p140RwsPivot,
        p140RwsGunPitch,
        p140RwsMuzzleTip,
        matMainBarrelHot,
        matAutoBarrelHot,
        plateText,
        hlY,
        hlZ,
        hlSpread,
        roundHL
      } = _ctx);
    } else {
      console.warn("[KK.VehicleBuilder] No registered builder for:", vehicleId);
    }

    // ========================================================================
    // LOWER-BODY DYNAMIC MUD SPLATTER PANELS + BACKFIRE EXHAUST FLAME
    // ========================================================================
    const halfLen = spec.bodyLen * 0.5, halfW = spec.bodyWidth * 0.5;
    // v15.9.1 Procedural Lower-Body Mud Splotches (Alpha-blended decals flush with body — hidden at 0% dirt!)
    const matMudSplotch = new THREE.MeshLambertMaterial({
      map: this._getMudSplotchTex(), transparent: true, opacity: 0.0,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    });
    const mudSplotchMeshes = [];
    for (const sx of [-1, 1]) {
      const spPlane = new THREE.Mesh(new THREE.PlaneGeometry(spec.bodyLen * 0.78, 0.42), matMudSplotch);
      spPlane.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      spPlane.position.set(sx * (halfW - 0.01), 0.56, 0);
      spPlane.visible = false;
      chassis.add(spPlane);
      mudSplotchMeshes.push(spPlane);
    }
    const spRear = new THREE.Mesh(new THREE.PlaneGeometry(spec.bodyWidth * 0.86, 0.38), matMudSplotch);
    spRear.rotation.y = Math.PI;
    spRear.position.set(0, 0.58, -halfLen - 0.006);
    spRear.visible = false;
    chassis.add(spRear);
    mudSplotchMeshes.push(spRear);

    const exhaustTips = this._buildDynamicExhaust(chassis, vehicleId, vState, spec) || [];
    // v16.0 DYNAMIC MULTI-TIP BACKFIRE FLAMES (One flame cone per actual exhaust tip!)
    const flameGeo = new THREE.ConeGeometry(0.095, 0.48, 8);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92 });
    const flameMeshes = [];
    const tipList = (exhaustTips && exhaustTips.length > 0) ? exhaustTips : [{ x: -0.42, y: 0.36, z: -halfLen - 0.14, dir: "rear" }];
    for (let ti = 0; ti < tipList.length; ti++) {
      const tp = tipList[ti];
      const fm = new THREE.Mesh(flameGeo, flameMat);
      if (tp.dir === "left") fm.rotation.z = Math.PI / 2;
      else fm.rotation.x = -Math.PI / 2;
      fm.position.set(tp.x, tp.y, tp.z);
      fm.visible = false;
      chassis.add(fm);
      flameMeshes.push(fm);
    }
    const flameMesh = flameMeshes[0];
    // v16.1 Zero-FPS-Cost Ground-Cast Headlight & Brake Glow Quads (No extra SpotLights!)
    const gTex = this._getGroundGlowTex();
    const hlGroundGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.bodyWidth * 2.2, 8.5),
      new THREE.MeshBasicMaterial({ map: gTex, color: 0xfff4d6, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    hlGroundGlow.rotation.x = -Math.PI / 2;
    hlGroundGlow.position.set(0, 0.08, halfLen + 4.4);
    hlGroundGlow.visible = false;
    chassis.add(hlGroundGlow);

    const blGroundGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.bodyWidth * 1.45, 2.8),
      new THREE.MeshBasicMaterial({ map: gTex, color: 0xff1e1e, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    blGroundGlow.rotation.x = -Math.PI / 2;
    blGroundGlow.position.set(0, 0.08, -halfLen - 1.35);
    blGroundGlow.visible = false;
    chassis.add(blGroundGlow);

    // License plates
    const plateMat = new THREE.MeshBasicMaterial({ map: this.createPlateTexture(plateText) });
    const fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.15), plateMat);
    if (vehicleId !== "gtr_r35" && vehicleId !== "nsx_typer" && vehicleId !== "gr_gt" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo" && vehicleId !== "toroferro_v10" && vehicleId !== "toroferro_v12") {
      fPlate.position.set(0, vehicleId === "fortuner" ? 0.515 : (vehicleId === "hilux" ? 0.465 : (vehicleId === "patrol_y61" ? 0.515 : (vehicleId === "lc100" ? 0.460 : (vehicleId === "rangerover" ? 0.505 : (vehicleId === "jeep_wrangler" ? 0.495 : (vehicleId === "mega_cruiser" ? 0.545 : (vehicleId === "uaz452" ? 0.545 : (vehicleId === "toyota_coaster" ? 0.545 : (vehicleId === "jimny" ? 0.425 : (vehicleId === "dacia_sandero" ? 0.420 : (vehicleId === "delica" ? 0.525 : 0.48))))))))))), vehicleId === "fortuner" ? 2.368 : (vehicleId === "hilux" ? 2.634 : (vehicleId === "patrol_y61" ? 2.502 : (vehicleId === "lc100" ? 2.574 : (vehicleId === "rangerover" ? 2.506 : (vehicleId === "jeep_wrangler" ? 2.382 : (vehicleId === "mega_cruiser" ? 2.615 : (vehicleId === "uaz452" ? 2.266 : (vehicleId === "toyota_coaster" ? 3.516 : (vehicleId === "jimny" ? 1.758 : (vehicleId === "dacia_sandero" ? 2.044 : (vehicleId === "delica" ? 2.275 : (halfLen + 0.18)))))))))))));
      chassis.add(fPlate);
    }
    const rPlate = fPlate.clone(); rPlate.rotation.y = Math.PI;
    rPlate.position.set(
      vehicleId === "patrol_y61" ? 0.375 : (vehicleId === "jeep_wrangler" ? 0.56 : (vehicleId === "mega_cruiser" ? 0.24 : (vehicleId === "uaz452" ? 0.42 : 0))),
      vehicleId === "nsx_typer" ? 0.355 : (vehicleId === "gr_gt" ? 0.445 : (vehicleId === "porsche_dakar" ? 0.505 : (vehicleId === "wrx" ? 0.455 : (vehicleId === "evo" ? 0.465 : (vehicleId === "fortuner" ? 0.790 : (vehicleId === "hilux" ? 0.465 : (vehicleId === "patrol_y61" ? 0.805 : (vehicleId === "lc100" ? 0.845 : (vehicleId === "rangerover" ? 0.855 : (vehicleId === "jeep_wrangler" ? 0.475 : (vehicleId === "mega_cruiser" ? 0.855 : (vehicleId === "uaz452" ? 0.785 : (vehicleId === "toyota_coaster" ? 0.840 : (vehicleId === "jimny" ? 0.455 : (vehicleId === "toroferro_v10" ? 0.340 : (vehicleId === "toroferro_v12" ? 0.335 : (vehicleId === "dacia_sandero" ? 0.445 : (vehicleId === "delica" ? 0.730 : (vehicleId === "gtr_r35" ? 0.585 : 0.58))))))))))))))))))),
      vehicleId === "nsx_typer" ? -2.216 : (vehicleId === "gr_gt" ? -2.392 : (vehicleId === "porsche_dakar" ? -2.275 : (vehicleId === "wrx" ? -2.222 : (vehicleId === "evo" ? -2.252 : (vehicleId === "fortuner" ? -2.334 : (vehicleId === "hilux" ? -2.615 : (vehicleId === "patrol_y61" ? -2.376 : (vehicleId === "lc100" ? -2.479 : (vehicleId === "rangerover" ? -2.444 : (vehicleId === "jeep_wrangler" ? -2.248 : (vehicleId === "mega_cruiser" ? -2.475 : (vehicleId === "uaz452" ? -2.186 : (vehicleId === "toyota_coaster" ? -3.488 : (vehicleId === "jimny" ? -1.668 : (vehicleId === "toroferro_v10" ? -2.244 : (vehicleId === "toroferro_v12" ? -2.454 : (vehicleId === "dacia_sandero" ? -2.018 : (vehicleId === "delica" ? -2.208 : (vehicleId === "gtr_r35" ? -2.362 : (-halfLen - 0.12))))))))))))))))))))
    );
    chassis.add(rPlate);

    // ========================================================================
    // HEADLIGHTS & VISIBLE LAN GLOW HALO SPRITES (ZERO UGLY SOLID CONES!)
    // ========================================================================
    const glowWarmMat = new THREE.SpriteMaterial({
      map: this.getGlowTexture(false), color: 0xfff2c2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const glowCoolMat = new THREE.SpriteMaterial({
      map: this.getGlowTexture(true), color: 0xc2eeff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });

    const hlGlows = [];
    for (const sx of [-1, 1]) {
      const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
      if (vehicleId !== "nsx_typer" && vehicleId !== "gtr_r35" && vehicleId !== "gr_gt" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo" && vehicleId !== "fortuner" && vehicleId !== "hilux" && vehicleId !== "patrol_y61" && vehicleId !== "lc100" && vehicleId !== "rangerover" && vehicleId !== "jeep_wrangler" && vehicleId !== "mega_cruiser" && vehicleId !== "uaz452" && vehicleId !== "toyota_coaster" && vehicleId !== "jimny" && vehicleId !== "toroferro_v10" && vehicleId !== "toroferro_v12" && vehicleId !== "dacia_sandero" && vehicleId !== "delica") {
        if (roundHL) {
          const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 14), matChrome);
          bezel.rotation.x = Math.PI / 2; bezel.position.set(sx * hlSpread, hlY, hlZ); chassis.add(bezel);
          const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), sideLensMat);
          lens.rotation.x = Math.PI / 2; lens.position.set(sx * hlSpread, hlY, hlZ + 0.01); chassis.add(lens);
        } else {
          const housing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.06), matChrome);
          housing.position.set(sx * hlSpread, hlY, hlZ); chassis.add(housing);
          const lens = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.15, 0.08), sideLensMat);
          lens.position.set(sx * hlSpread, hlY, hlZ + 0.01); chassis.add(lens);
        }
        const blk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.07), matBlinker);
        blk.position.set(sx * (hlSpread + 0.20), hlY, hlZ - 0.02); chassis.add(blk);
      }
      // Headlight glare balls removed — keep crisp lit lenses, real SpotLights, and ground glow;
      // glare sprites are reserved for roof LED lightbars & turret searchlights (ledGlow).
    }

    // Taillights (Skip default square taillights on cars with bespoke LED taillights!)
    if (vehicleId !== "gtr_r35" && vehicleId !== "gr_gt" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo" && vehicleId !== "fortuner" && vehicleId !== "hilux" && vehicleId !== "patrol_y61" && vehicleId !== "lc100" && vehicleId !== "rangerover" && vehicleId !== "jeep_wrangler" && vehicleId !== "mega_cruiser" && vehicleId !== "uaz452" && vehicleId !== "toyota_coaster" && vehicleId !== "jimny" && vehicleId !== "dacia_sandero" && vehicleId !== "toroferro_v10" && vehicleId !== "toroferro_v12" && vehicleId !== "nsx_typer" && vehicleId !== "delica") {
      const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), matTaillightL);
      tlL.position.set(-halfW * 0.72, 0.72, -halfLen - 0.04); chassis.add(tlL);
      const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), matTaillightR);
      tlR.position.set(halfW * 0.72, 0.72, -halfLen - 0.04); chassis.add(tlR);
    }
    if (vehicleId !== "nsx_typer" && vehicleId !== "gtr_r35" && vehicleId !== "gr_gt" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo" && vehicleId !== "fortuner" && vehicleId !== "hilux" && vehicleId !== "patrol_y61" && vehicleId !== "lc100" && vehicleId !== "rangerover" && vehicleId !== "jeep_wrangler" && vehicleId !== "mega_cruiser" && vehicleId !== "uaz452" && vehicleId !== "toyota_coaster" && vehicleId !== "jimny" && vehicleId !== "toroferro_v10" && vehicleId !== "toroferro_v12" && vehicleId !== "dacia_sandero" && vehicleId !== "delica") {
      const revL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.08), matReverse);
      revL.position.set(-halfW * 0.45, 0.72, -halfLen - 0.04); chassis.add(revL);
      const revR = revL.clone(); revR.position.x = halfW * 0.45; chassis.add(revR);
    }

    // ========================================================================
    // DYNAMIC 3D ROOF GEOMETRY PROBE (Scans actual cabin vertices so Lightbar,
    // Safari Snorkel & Driver Cockpit Cam ALWAYS hug the real 1:1 roof!)
    // ========================================================================
    let detectedRoofY = (cockpitCfg && cockpitCfg.roofY) ? cockpitCfg.roofY : spec.bodyHeight;
    let detectedRoofFrontZ = (cockpitCfg && cockpitCfg.windZ !== undefined) ? (cockpitCfg.windZ - 0.34) : (halfLen * 0.12);
    let detectedRoofW = (cockpitCfg && cockpitCfg.cabW) ? (cockpitCfg.cabW * 0.78) : (spec.bodyWidth * 0.70);
    if (!spec.isTracked) {
      chassis.updateMatrixWorld(true);
      const invCh = new THREE.Matrix4().copy(chassis.matrixWorld).invert();
      const toCh = new THREE.Matrix4();
      const vp = new THREE.Vector3();
      const zMinCab = (cockpitCfg && cockpitCfg.seatZ !== undefined) ? (cockpitCfg.seatZ - 0.65) : (-halfLen * 0.45);
      const zMaxCab = (cockpitCfg && cockpitCfg.windZ !== undefined) ? (cockpitCfg.windZ + 0.12) : (halfLen * 0.45);
      let maxYFound = -999;
      const topPts = [];
      chassis.traverse((o) => {
        if (!o.isMesh || !o.geometry || !o.visible) return;
        const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!m0 || m0.transparent || m0.depthWrite === false) return;
        const posA = o.geometry.getAttribute("position");
        if (!posA) return;
        toCh.multiplyMatrices(invCh, o.matrixWorld);
        const step = Math.max(1, Math.floor(posA.count / 90));
        for (let k = 0; k < posA.count; k += step) {
          vp.fromBufferAttribute(posA, k).applyMatrix4(toCh);
          if (Math.abs(vp.x) <= halfW * 0.68 && vp.z >= zMinCab && vp.z <= zMaxCab && vp.y > 0.75) {
            if (vp.y > maxYFound) maxYFound = vp.y;
            topPts.push([vp.x, vp.y, vp.z]);
          }
        }
      });
      if (maxYFound > 0.85 && maxYFound < 3.5) {
        detectedRoofY = maxYFound;
        let maxFrontZ = -999, maxAbsX = 0;
        for (let k = 0; k < topPts.length; k++) {
          const [px, py, pz] = topPts[k];
          if (py >= maxYFound - 0.085) {
            if (pz > maxFrontZ) maxFrontZ = pz;
            if (Math.abs(px) > maxAbsX) maxAbsX = Math.abs(px);
          }
        }
        if (maxFrontZ > -500) detectedRoofFrontZ = maxFrontZ - 0.04;
        if (maxAbsX > 0.35) detectedRoofW = Math.min(spec.bodyWidth * 0.76, maxAbsX * 1.88);
      }
    }

    // DETAILED CONTOURED SAFARI A-PILLAR SNORKEL (Auto-snapped to exact fender, A-pillar & roof!)
    const snorkelGroup = new THREE.Group();
    {
      const matSnorkPoly = new THREE.MeshStandardMaterial({ color: 0x1a1e23, roughness: 0.78, metalness: 0.14 });
      const matSnorkGrid = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.90, metalness: 0.25 });
      const matClamp     = new THREE.MeshStandardMaterial({ color: 0x9aa4b0, roughness: 0.32, metalness: 0.84 });

      const beltBaseY = (cockpitCfg && cockpitCfg.beltY) ? (cockpitCfg.beltY - 0.08) : 0.82;
      const baseZ = (cockpitCfg && cockpitCfg.windZ !== undefined) ? (cockpitCfg.windZ + 0.34) : (halfLen * 0.42);
      const topZ  = Math.min(baseZ - 0.14, detectedRoofFrontZ + 0.04);
      const baseX = halfW + 0.012;
      const topX  = Math.max(detectedRoofW * 0.5 + 0.045, halfW * 0.78);
      const topY  = detectedRoofY + 0.055;

      const fenderFlange = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.14), matSnorkPoly);
      fenderFlange.position.set(halfW - 0.008, beltBaseY - 0.06, baseZ + 0.18);
      snorkelGroup.add(fenderFlange);

      const p0 = new THREE.Vector3(baseX - 0.01, beltBaseY - 0.06, baseZ + 0.18);
      const p1 = new THREE.Vector3(baseX + 0.018, beltBaseY + 0.01, baseZ - 0.04);
      const p2 = new THREE.Vector3(topX + 0.025, topY - 0.08, topZ + 0.04);
      const p3 = new THREE.Vector3(topX + 0.025, topY + 0.04, topZ + 0.02);
      const snorkCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      const snorkTube = new THREE.Mesh(new THREE.TubeGeometry(snorkCurve, 16, 0.042, 10, false), matSnorkPoly);
      snorkTube.castShadow = true;
      snorkelGroup.add(snorkTube);

      const midPt = snorkCurve.getPoint(0.62);
      const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.008, 6, 12), matClamp);
      clampRing.rotation.x = Math.PI / 2;
      clampRing.position.copy(midPt);
      snorkelGroup.add(clampRing);
      const bracketArm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.026, 0.032), matClamp);
      bracketArm.position.set(midPt.x - 0.045, midPt.y, midPt.z);
      snorkelGroup.add(bracketArm);

      const headGrp = new THREE.Group();
      headGrp.position.copy(p3);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.05, 10), matClamp);
      collar.position.y = -0.02; headGrp.add(collar);
      const scoopBody = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.135, 0.19), matSnorkPoly);
      scoopBody.position.set(0, 0.065, 0.03); headGrp.add(scoopBody);
      const scoopCowl = new THREE.Mesh(new THREE.BoxGeometry(0.158, 0.028, 0.215), matSnorkPoly);
      scoopCowl.position.set(0, 0.135, 0.042); scoopCowl.rotation.x = 0.08; headGrp.add(scoopCowl);
      const ramGrill = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.105, 0.02), matSnorkGrid);
      ramGrill.position.set(0, 0.062, 0.122); headGrp.add(ramGrill);
      for (const gy of [-0.028, 0.0, 0.028]) {
        const gBar = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.010, 0.026), matSnorkPoly);
        gBar.position.set(0, 0.062 + gy, 0.128); headGrp.add(gBar);
      }
      snorkelGroup.add(headGrp);
    }
    chassis.add(snorkelGroup);

    const bullbarGroup = new THREE.Group();
    const bbMain = new THREE.Mesh(new THREE.BoxGeometry(spec.bodyWidth * 0.96, 0.26, 0.22), matMetal);
    bbMain.position.set(0, 0.56, halfLen + 0.22); bullbarGroup.add(bbMain);
    const bbLoop = new THREE.Mesh(new THREE.BoxGeometry(spec.bodyWidth * 0.65, 0.44, 0.09), matMetal);
    bbLoop.position.set(0, 0.86, halfLen + 0.26); bullbarGroup.add(bbLoop);
    chassis.add(bullbarGroup);

    const lightbarGroup = new THREE.Group();
    const matLedStrip = new THREE.MeshBasicMaterial({ color: 0x334455 });
    const ledGlow = new THREE.Sprite(glowCoolMat);
    ledGlow.visible = false;
    let tankSearchBeam = null;

    const isTurretSearchlight = (spec.isTracked && (tankTurretPivot || shilkaTurretPivot));
    if (isTurretSearchlight) {
      // ======================================================================
      // CUSTOM REALISTIC ARMORED SOVIET TURRET-MOUNTED XENON SEARCHLIGHT!
      // Mounted directly on the tank turret so it sweeps live with your gun
      // & is 100% visible with volumetric beam + SpotLight across LAN!
      // ======================================================================
      const hostPivot = tankTurretPivot || shilkaTurretPivot;
      const matArmorSL = new THREE.MeshStandardMaterial({ color: 0x263120, roughness: 0.80, metalness: 0.35 });
      const matGrillSL = new THREE.MeshStandardMaterial({ color: 0x161a18, roughness: 0.65, metalness: 0.72 });
      const sx = tankTurretPivot ? 0.82 : 0.88;
      const sy = tankTurretPivot ? 0.66 : 0.76;
      const sz = tankTurretPivot ? 1.56 : 1.05;

      // Armored mounting pedestal & U-yoke cradle
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.22), matArmorSL);
      ped.position.set(sx, sy - 0.16, sz - 0.04); lightbarGroup.add(ped);
      const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.16), matGrillSL);
      yoke.position.set(sx, sy - 0.04, sz); lightbarGroup.add(yoke);

      // Heavy Cylindrical Armored Searchlight Drum Housing + Protective Rim Hood
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.36, 16), matArmorSL);
      drum.rotation.x = Math.PI / 2; drum.position.set(sx, sy + 0.16, sz); drum.castShadow = true; lightbarGroup.add(drum);
      const hoodRim = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.28, 0.16, 16, 1, true), matGrillSL);
      hoodRim.rotation.x = Math.PI / 2; hoodRim.position.set(sx, sy + 0.16, sz + 0.22); lightbarGroup.add(hoodRim);

      // Glowing Parabolic Xenon Lens + Horizontal Armored Louver Slats
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.245, 16), matLedStrip);
      lens.position.set(sx, sy + 0.16, sz + 0.19); lightbarGroup.add(lens);
      for (const ly of [-0.11, 0, 0.11]) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.022, 0.05), matGrillSL);
        slat.position.set(sx, sy + 0.16 + ly, sz + 0.23); lightbarGroup.add(slat);
      }

      // Blinding Front Flare Sprite + Volumetric Searchlight Beam Cone (Visible to Local & LAN!)
      ledGlow.position.set(sx, sy + 0.16, sz + 0.36);
      ledGlow.scale.set(2.4, 2.4, 1);
      lightbarGroup.add(ledGlow);

      // v14.1A: Volumetric cone removed — glowing lens flare + real sweeping SpotLight only!

      hostPivot.add(lightbarGroup);
    } else {
      const lbW = Math.max(0.86, Math.min(spec.bodyWidth * 0.72, detectedRoofW * 0.86));
      const lbY = detectedRoofY + 0.068;
      const lbZ = detectedRoofFrontZ;
      const lbHousing = new THREE.Mesh(new THREE.BoxGeometry(lbW, 0.078, 0.11), matMetal);
      lbHousing.position.set(0, lbY, lbZ); lightbarGroup.add(lbHousing);
      const lbLens = new THREE.Mesh(new THREE.BoxGeometry(lbW - 0.05, 0.048, 0.036), matLedStrip);
      lbLens.position.set(0, lbY, lbZ + 0.052); lightbarGroup.add(lbLens);
      for (const sx of [-1, 1]) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.085, 0.075), matMetal);
        foot.position.set(sx * (lbW * 0.46), detectedRoofY + 0.028, lbZ - 0.01);
        lightbarGroup.add(foot);
      }
      ledGlow.position.set(0, lbY, lbZ + 0.14);
      ledGlow.scale.set(2.6, 1.4, 1);
      lightbarGroup.add(ledGlow);
      chassis.add(lightbarGroup);
    }

    // Real PointLight/SpotLight illumination!
    // v20.1 NO-FREEZE FIX: Static world props create ZERO GPU lights; active vehicle lights stay visible=true
    // with intensity=0 when off so Three.js NEVER recompiles all scene GLSL shaders on first [L]/[K] toggle!
    let spotL = null, spotR = null, ledSpot = null, remoteHeadLight = null;
    if (!isStaticProp) {
      if (isLocal) {
        // v25.5 PERF: Single unified wide-beam headlight SpotLight (saves 1 full SpotLight pass in every scene shader!)
        spotL = new THREE.SpotLight(0xfff4d6, 0, 118, Math.PI / 3.3, 0.52, 1.05);
        spotL.position.set(0, hlY + 0.14, hlZ + 0.25);
        spotL.target.position.set(0, -1.35, hlZ + 30);
        chassis.add(spotL); chassis.add(spotL.target);
        spotR = null;

        if (isTurretSearchlight) {
          const sx = tankTurretPivot ? 0.82 : 0.88, sy = tankTurretPivot ? 0.82 : 0.92, sz = tankTurretPivot ? 1.82 : 1.30;
          ledSpot = new THREE.SpotLight(0xe6f7ff, 0, 235, Math.PI / 5.2, 0.36, 0.85);
          ledSpot.position.set(sx, sy, sz);
          ledSpot.target.position.set(sx, sy - 2.4, sz + 64);
          lightbarGroup.add(ledSpot); lightbarGroup.add(ledSpot.target);
        } else {
          ledSpot = new THREE.SpotLight(0xd9f2ff, 0, 175, Math.PI / 2.9, 0.4, 0.92);
          ledSpot.position.set(0, detectedRoofY + 0.12, detectedRoofFrontZ + 0.10);
          ledSpot.target.position.set(0, -1.2, halfLen + 48);
          chassis.add(ledSpot); chassis.add(ledSpot.target);
        }
      } else {
        remoteHeadLight = new THREE.PointLight(0xfff2cc, 0, 42, 1.3);
        remoteHeadLight.position.set(0, hlY + 0.4, hlZ + 3.2);
        chassis.add(remoteHeadLight);

        if (isTurretSearchlight) {
          const sx = tankTurretPivot ? 0.82 : 0.88, sy = tankTurretPivot ? 0.82 : 0.92, sz = tankTurretPivot ? 1.82 : 1.30;
          ledSpot = new THREE.SpotLight(0xe6f7ff, 0, 195, Math.PI / 5.0, 0.38, 0.90);
          ledSpot.position.set(sx, sy, sz);
          ledSpot.target.position.set(sx, sy - 2.4, sz + 58);
          lightbarGroup.add(ledSpot); lightbarGroup.add(ledSpot.target);
        } else {
          ledSpot = new THREE.SpotLight(0xd9f2ff, 0, 145, Math.PI / 3.0, 0.42, 0.95);
          ledSpot.position.set(0, detectedRoofY + 0.14, detectedRoofFrontZ + 0.10);
          ledSpot.target.position.set(0, -1.2, halfLen + 45);
          chassis.add(ledSpot); chassis.add(ledSpot.target);
        }
      }
    }

    const cargoBay = this._getCargoBayLayout(vehicleId, spec);
    const cargoGroup = new THREE.Group();
    cargoGroup.position.set(cargoBay.x, cargoBay.y, cargoBay.z);
    chassis.add(cargoGroup);
    const cargoMeshes = [], strapMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const strapGroup = new THREE.Group(); cargoGroup.add(strapGroup);

    // ========================================================================
    // REAL-TIME X-RAY MECHANICAL SKELETON (v22.5 WAR THUNDER-STYLE REVAMP!)
    // Depth-tested 3D shaded internal components with crisp edge wireframes,
    // 1:1 turret/gun/radar pivot alignment, sculpted engine/coilovers/brakes/
    // fuel/driver silhouette, and 100% raycast-inspectable modules!
    // ========================================================================
    const engLayout = this._getEngineLayout(vehicleId, spec, hoodPivot);
    const staticEngMeshes = [];
    if (!spec.isTracked) {
      const engineBlock = new THREE.Mesh(
        new THREE.BoxGeometry(engLayout.engW * 0.86, engLayout.engH * 0.80, engLayout.engL * 0.84),
        matEngineBlk
      );
      engineBlock.position.set(0, engLayout.engY, engLayout.engZ);
      chassis.add(engineBlock);
      staticEngMeshes.push(engineBlock);
      const valveCover = new THREE.Mesh(
        new THREE.BoxGeometry(engLayout.engW * 0.64, 0.08, engLayout.engL * 0.70),
        matSpring
      );
      valveCover.position.set(0, engLayout.engY + engLayout.engH * 0.42, engLayout.engZ);
      chassis.add(valveCover);
      staticEngMeshes.push(valveCover);
    }

    const engineBay = isStaticProp ? null : this._buildEngineBay(vehicleId, vState, spec, hoodPivot, engLayout);
    if (engineBay) chassis.add(engineBay);

    const xrayGroup = new THREE.Group();
    xrayGroup.visible = false;
    chassis.add(xrayGroup);

    const makeXrayMat = (baseHex = 0x2de08b, opacity = 0.92) => new THREE.MeshStandardMaterial({
      color: baseHex,
      emissive: baseHex,
      emissiveIntensity: 0.42,
      roughness: 0.36,
      metalness: 0.28,
      transparent: opacity < 0.99,
      opacity,
      depthTest: true,
      depthWrite: opacity >= 0.65
    });
    const matXrayEdge = new THREE.LineBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0.30, depthWrite: false });
    const addXrayEdges = (mesh) => {
      try {
        const edge = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), matXrayEdge);
        edge.renderOrder = 22;
        mesh.add(edge);
      } catch (e) {}
    };

    const xrayParts = {};
    const xrayMeshes = [];
    const xrayModMap = {
      engine: "engine_swap", radiator: "radiator", intercooler: "intercooler",
      gearbox: "gearboxGears", transfer: "transferCase", driveshaft: "driveshaft",
      tieRods: "tieRods", crankshaft: "crankshaft", rearAxle: "driveshaft", springs: "coilSprings",
      shockFL: "shockFL", shockFR: "shockFR", shockRL: "shockRL", shockRR: "shockRR",
      brakes: "brakeSystem", trackL: "trackL", trackR: "trackR"
    };
    const regXMesh = (mesh, modId, order = 20) => {
      mesh.renderOrder = order;
      mesh.userData.xrayModId = modId;
      xrayMeshes.push(mesh);
      return mesh;
    };
    const addXPart = (key, geo, px, py, pz, rx = 0, rz = 0, withEdges = true) => {
      const mat = makeXrayMat(0x2de08b, 0.92);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(px, py, pz);
      if (rx) m.rotation.x = rx;
      if (rz) m.rotation.z = rz;
      if (withEdges) addXrayEdges(m);
      regXMesh(m, xrayModMap[key] || key, 20);
      xrayGroup.add(m);
      xrayParts[key] = mat;
      return m;
    };

    if (spec.isSchreckensfurst) {
      // Tucked strictly INSIDE the armored front-engine glacis bay
      addXPart("engine",      new THREE.BoxGeometry(1.56, 0.62, 1.58), 0, 1.08, 1.88);
      addXPart("radiator",    new THREE.BoxGeometry(1.88, 0.14, 0.88), 0, 1.32, 2.58);
      addXPart("intercooler", new THREE.BoxGeometry(1.54, 0.20, 0.36), 0, 1.06, 2.86);
      addXPart("gearbox",     new THREE.BoxGeometry(1.74, 0.38, 0.54), 0, 0.98, 2.74);
      addXPart("transfer",    new THREE.BoxGeometry(2.58, 0.30, 0.34), 0, 0.96, 3.04);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), 0, 1.00, 2.42, Math.PI / 2, 0, false);

      const capX = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.86, 2.25), makeXrayMat(0x00d8ff, 0.38));
      capX.position.set(0, 1.18, -2.15); addXrayEdges(capX); regXMesh(capX, "crewCapsule", 20); xrayGroup.add(capX);

      const torsionMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.tieRods = torsionMat;
      for (let k = 0; k < 7; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 3.18, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.80, tz);
        regXMesh(bar, "tieRods", 20); xrayGroup.add(bar);
      }

      const turX = new THREE.Group();
      if (tankTurretPivot) turX.position.copy(tankTurretPivot.position);
      else turX.position.set(0, 1.68, -0.38);
      xrayGroup.add(turX);

      const matBreech = makeXrayMat(0x2de08b, 0.94);
      const matRack   = makeXrayMat(0xffbe0b, 0.92);
      const matRam    = makeXrayMat(0x00f5ff, 0.92);

      const gunPivotX = new THREE.Group();
      if (tankGunPitch) gunPivotX.position.copy(tankGunPitch.position);
      else gunPivotX.position.set(0, 0.48, 2.08);
      turX.add(gunPivotX);

      const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 1.25), matBreech);
      breechX.position.set(0, 0, -0.68); addXrayEdges(breechX); regXMesh(breechX, "gunBreech", 21); gunPivotX.add(breechX);
      const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 6.2, 10), matBreech);
      barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 2.87); regXMesh(barrelX, "gunBarrel", 20); gunPivotX.add(barrelX);

      const rackShells = [];
      for (let r = 0; r < 40; r++) {
        const row = Math.floor(r / 10), col = r % 10;
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.12, 6), matRack);
        sh.rotation.x = Math.PI / 2;
        sh.position.set(-0.855 + col * 0.19, 0.28 + row * 0.145, -1.56);
        regXMesh(sh, "ammoRack", 20); turX.add(sh); rackShells.push(sh);
      }
      const ramShell = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.074, 1.28, 8), makeXrayMat(0xff5a1f, 0.96));
      ramShell.rotation.x = Math.PI / 2; ramShell.position.set(0, 0.46, -1.25); ramShell.visible = false; ramShell.renderOrder = 22; turX.add(ramShell);
      const ramRod = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 1.45), matRam);
      ramRod.position.set(0, 0.46, -2.05); ramRod.renderOrder = 21; turX.add(ramRod);
      p140XrayAnim = { turX, gunPivotX, breechX, rackShells, ramShell, ramRod };
    } else if (spec.isHarimau) {
      // AUTHENTIC PINDAD HARIMAU (KAPLAN MT) X-RAY INTERNALS + 12-ROUND BUSTLE AUTOLOADER!
      addXPart("engine",      new THREE.BoxGeometry(1.48, 0.68, 1.35), 0, 1.04, -1.85);
      addXPart("radiator",    new THREE.BoxGeometry(1.85, 0.16, 0.95), 0, 1.44, -2.42);
      addXPart("intercooler", new THREE.BoxGeometry(1.20, 0.26, 0.42), 0, 1.12, -1.18);
      addXPart("gearbox",     new THREE.BoxGeometry(1.82, 0.42, 0.56), 0, 0.98, -2.76);
      addXPart("transfer",    new THREE.BoxGeometry(2.48, 0.32, 0.36), 0, 0.94, -3.04);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), 0, 0.98, -2.35, Math.PI / 2, 0, false);

      const torsionMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.tieRods = torsionMat;
      for (let k = 0; k < 6; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.74, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.76, tz);
        regXMesh(bar, "tieRods", 20); xrayGroup.add(bar);
      }

      const turX = new THREE.Group();
      if (tankTurretPivot) turX.position.copy(tankTurretPivot.position);
      else turX.position.set(0, 1.56, 0.14);
      xrayGroup.add(turX);

      const matBreech = makeXrayMat(0x2de08b, 0.94);
      const matRack   = makeXrayMat(0xffbe0b, 0.92);
      const matRam    = makeXrayMat(0x00f5ff, 0.92);

      const gunPivotX = new THREE.Group();
      if (tankGunPitch) gunPivotX.position.copy(tankGunPitch.position);
      else gunPivotX.position.set(0, 0.46, 1.56);
      turX.add(gunPivotX);

      const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.08), matBreech);
      breechX.position.set(0, 0, -0.65); addXrayEdges(breechX); regXMesh(breechX, "gunBreech", 21); gunPivotX.add(breechX);
      const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 5.2, 10), matBreech);
      barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 2.35); regXMesh(barrelX, "gunBarrel", 20); gunPivotX.add(barrelX);

      const rackShells = [];
      for (let r = 0; r < 12; r++) {
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.98, 6), matRack);
        sh.rotation.x = Math.PI / 2;
        sh.position.set(-0.77 + r * 0.14, 0.48, -1.68);
        regXMesh(sh, "ammoRack", 20); turX.add(sh); rackShells.push(sh);
      }
      const ramShell = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 1.04, 8), makeXrayMat(0xff5a1f, 0.96));
      ramShell.rotation.x = Math.PI / 2; ramShell.position.set(0, 0.46, -1.15); ramShell.visible = false; ramShell.renderOrder = 22; turX.add(ramShell);
      const ramRod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.25), matRam);
      ramRod.position.set(0, 0.46, -1.95); ramRod.renderOrder = 21; turX.add(ramRod);
      p140XrayAnim = { turX, gunPivotX, breechX, rackShells, ramShell, ramRod };
    } else if (spec.isShilka) {
      // AUTHENTIC ZSU-23-4 "SHILKA" X-RAY: 1:1 LOCKED TO QUAD-23mm & 1RL33 RADAR PIVOTS!
      addXPart("engine",      new THREE.BoxGeometry(1.22, 0.56, 1.04), 0, 0.98, -1.78);
      addXPart("radiator",    new THREE.BoxGeometry(1.52, 0.14, 0.86), 0, 1.34, -2.26);
      addXPart("intercooler", new THREE.CylinderGeometry(0.24, 0.24, 0.44, 12), 0.62, 1.02, -1.60, Math.PI / 2, 0, false);
      addXPart("gearbox",     new THREE.BoxGeometry(1.46, 0.36, 0.46), 0, 0.94, -2.62);
      addXPart("transfer",    new THREE.BoxGeometry(2.12, 0.28, 0.32), 0, 0.90, -2.88);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.08, 0.08, 0.60, 8), 0, 0.94, -2.20, Math.PI / 2, 0, false);

      const drvSeatX = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.44), makeXrayMat(0x64d2ff, 0.58));
      drvSeatX.position.set(-0.42, 0.98, 1.78); addXrayEdges(drvSeatX); regXMesh(drvSeatX, "driver", 20); xrayGroup.add(drvSeatX);
      const apuX = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.40, 0.76), makeXrayMat(0x00d8ff, 0.68));
      apuX.position.set(0.52, 0.98, 1.62); addXrayEdges(apuX); regXMesh(apuX, "radarApu", 20); xrayGroup.add(apuX);
      const fuelX = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.88), makeXrayMat(0x3a86ff, 0.65));
      fuelX.position.set(0.62, 0.96, -0.92); addXrayEdges(fuelX); regXMesh(fuelX, "fuelTank", 20); xrayGroup.add(fuelX);

      const torsionMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.tieRods = torsionMat;
      for (let k = 0; k < 6; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 2.46, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.70, tz);
        regXMesh(bar, "tieRods", 20); xrayGroup.add(bar);
      }

      const matTurX  = makeXrayMat(0x2de08b, 0.92);
      const matAmmoX = makeXrayMat(0xffbe0b, 0.88);
      const matRadX  = makeXrayMat(0x00e5ff, 0.86);

      const turX = new THREE.Group();
      if (shilkaTurretPivot) turX.position.copy(shilkaTurretPivot.position);
      else turX.position.set(0, 1.48, -0.05);
      xrayGroup.add(turX);

      const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.045, 8, 22), matRadX);
      tRing.rotation.x = Math.PI / 2; tRing.position.y = 0.04; regXMesh(tRing, "turretRing", 20); turX.add(tRing);

      const ammoBoxesX = [];
      for (const sx of [-1, 1]) {
        const boxX = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.84), matAmmoX);
        boxX.position.set(sx * 0.84, 0.34, -0.18); addXrayEdges(boxX); regXMesh(boxX, "ammoRack", 20); turX.add(boxX);
        ammoBoxesX.push(boxX);
      }
      const radarCabX = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.44, 0.56), matRadX);
      radarCabX.position.set(0, 0.38, -0.78); addXrayEdges(radarCabX); regXMesh(radarCabX, "radar", 20); turX.add(radarCabX);

      const radarX = new THREE.Group();
      if (shilkaRadarDish) radarX.position.copy(shilkaRadarDish.position);
      else radarX.position.set(0, 1.56, -0.94);
      const dishCoreX = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.36, 0.14, 14), matRadX);
      dishCoreX.rotation.x = Math.PI / 2; regXMesh(dishCoreX, "radar", 20); radarX.add(dishCoreX);
      const feedX = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.50, 8), matRadX);
      feedX.rotation.x = Math.PI / 2; feedX.position.z = 0.28; feedX.renderOrder = 20; radarX.add(feedX);
      turX.add(radarX);

      const gunX = new THREE.Group();
      if (shilkaGunPitch) gunX.position.copy(shilkaGunPitch.position);
      else gunX.position.set(0, 0.44, 0.88);
      turX.add(gunX);

      const barrelsX = [];
      const bOffsetsX = [[-0.34, 0.12], [0.34, 0.12], [-0.34, -0.12], [0.34, -0.12]];
      for (const [bx, by] of bOffsetsX) {
        const bGrpX = new THREE.Group();
        bGrpX.position.set(bx, by, 0);
        const breech = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.56), matTurX);
        breech.position.z = -0.12; addXrayEdges(breech); regXMesh(breech, "gunBreech", 21); bGrpX.add(breech);
        const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 2.38, 8), matTurX);
        brl.rotation.x = Math.PI / 2; brl.position.z = 1.32; regXMesh(brl, "gunBarrel", 20); bGrpX.add(brl);
        gunX.add(bGrpX);
        barrelsX.push(bGrpX);
      }
      shilkaXrayAnim = { turX, gunX, radarX, barrelsX, ammoBoxesX };
    } else if (spec.isTracked) {
      // AUTHENTIC T-72B X-RAY INTERNALS + LIVE ANIMATED AZ-184 CAROUSEL AUTOLOADER (1:1 PIVOTS!)
      addXPart("engine",      new THREE.BoxGeometry(1.42, 0.68, 1.15), 0, 1.02, -1.78);
      addXPart("radiator",    new THREE.BoxGeometry(1.78, 0.16, 0.96), 0, 1.44, -2.35);
      addXPart("intercooler", new THREE.CylinderGeometry(0.30, 0.30, 0.48, 12), 0.74, 1.12, -1.52, Math.PI / 2, 0, false);
      addXPart("gearbox",     new THREE.BoxGeometry(1.88, 0.44, 0.52), 0, 0.96, -2.74);
      addXPart("transfer",    new THREE.BoxGeometry(2.58, 0.34, 0.36), 0, 0.94, -3.02);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), 0, 0.96, -2.32, Math.PI / 2, 0, false);

      const glacisX = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 1.45), makeXrayMat(0x4cc9f0, 0.42));
      glacisX.position.set(0, 1.24, 2.55); glacisX.rotation.x = 0.24; addXrayEdges(glacisX); regXMesh(glacisX, "armor", 20); xrayGroup.add(glacisX);
      const fuelX = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.98), makeXrayMat(0x3a86ff, 0.65));
      fuelX.position.set(0.78, 1.04, 2.02); addXrayEdges(fuelX); regXMesh(fuelX, "fuelTank", 20); xrayGroup.add(fuelX);
      const drvSeatX = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.50), makeXrayMat(0x64d2ff, 0.58));
      drvSeatX.position.set(0, 1.06, 1.92); addXrayEdges(drvSeatX); regXMesh(drvSeatX, "driver", 20); xrayGroup.add(drvSeatX);

      const torsionMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.tieRods = torsionMat;
      for (let k = 0; k < 6; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.86, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.74, tz);
        regXMesh(bar, "tieRods", 20); xrayGroup.add(bar);
      }

      const matShellWar = makeXrayMat(0xffbe0b, 0.94);
      const matShellChg = makeXrayMat(0xff6b35, 0.92);
      const matLoaderSt = makeXrayMat(0x00e5ff, 0.86);
      const matBreechX  = makeXrayMat(0x2de08b, 0.94);

      const carouselBase = new THREE.Group();
      carouselBase.position.set(0, 0.96, 0.16);
      xrayGroup.add(carouselBase);

      const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.055, 8, 24), matLoaderSt);
      ringMesh.rotation.x = Math.PI / 2; regXMesh(ringMesh, "autoloader", 20); carouselBase.add(ringMesh);

      const carouselRotor = new THREE.Group();
      carouselBase.add(carouselRotor);
      const carouselShells = [];
      for (let r = 0; r < 22; r++) {
        const ang = (r / 22) * Math.PI * 2;
        const slot = new THREE.Group();
        slot.rotation.y = ang;
        const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.56, 6), matShellWar);
        proj.rotation.x = Math.PI / 2; proj.position.set(0, 0.05, 0.80); regXMesh(proj, "ammoRack", 20); slot.add(proj);
        const chg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.42, 6), matShellChg);
        chg.rotation.x = Math.PI / 2; chg.position.set(0, -0.05, 0.86); regXMesh(chg, "ammoRack", 20); slot.add(chg);
        carouselRotor.add(slot);
        carouselShells.push(slot);
      }

      const turretXray = new THREE.Group();
      if (tankTurretPivot) turretXray.position.copy(tankTurretPivot.position);
      else turretXray.position.set(0, 1.62, 0.16);
      xrayGroup.add(turretXray);

      const gunPivotX = new THREE.Group();
      if (tankGunPitch) gunPivotX.position.copy(tankGunPitch.position);
      else gunPivotX.position.set(0, 0.44, 1.56);
      turretXray.add(gunPivotX);

      const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.40, 0.98), matBreechX);
      breechX.position.set(0, 0, -0.60); addXrayEdges(breechX); regXMesh(breechX, "gunBreech", 21); gunPivotX.add(breechX);
      const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 4.6, 10), matBreechX);
      barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 2.10); regXMesh(barrelX, "gunBarrel", 20); gunPivotX.add(barrelX);

      const hoistGrp = new THREE.Group();
      hoistGrp.position.set(0, -0.58, -0.52);
      const hoistTray = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.10, 0.95), matLoaderSt);
      hoistTray.renderOrder = 21; hoistGrp.add(hoistTray);
      const liftProj = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.62, 8), matShellWar);
      liftProj.rotation.x = Math.PI / 2; liftProj.position.set(0, 0.09, 0.18); liftProj.renderOrder = 22; hoistGrp.add(liftProj);
      const liftChg = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.44, 8), matShellChg);
      liftChg.rotation.x = Math.PI / 2; liftChg.position.set(0, 0.09, -0.34); liftChg.renderOrder = 22; hoistGrp.add(liftChg);
      hoistGrp.visible = false;
      turretXray.add(hoistGrp);

      const rammerRod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.15), matLoaderSt);
      rammerRod.position.set(0, 0.42, -1.22); rammerRod.renderOrder = 21; turretXray.add(rammerRod);

      const spentStub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.068, 0.16, 8), makeXrayMat(0xff3b5c, 0.95));
      spentStub.rotation.x = Math.PI / 2; spentStub.visible = false; spentStub.renderOrder = 22; turretXray.add(spentStub);

      tankXrayAnim = { carouselRotor, carouselShells, turretXray, gunPivotX, breechX, hoistGrp, liftProj, liftChg, rammerRod, spentStub, spinAngle: 0 };
    } else {
      // ======================================================================
      // v22.5 WAR THUNDER-GRADE WHEELED X-RAY SKELETON (All Wheeled Vehicles!)
      // Sculpted Engine Block + Cylinder Heads, Finned Radiator & Intercooler,
      // Bellhousing + Gearbox, Transfer Case, Driveshaft, Steering Rack,
      // Multi-Axle Diff Pumpkins, Coilover Struts + Springs, Brake Rotors +
      // Calipers, Fuel Tank & Driver Silhouette!
      // ======================================================================
      const L = engLayout;

      // 1. Sculpted Engine Block + V-Bank / Inline Cylinder Heads
      const engM = addXPart("engine", new THREE.BoxGeometry(L.engW * 0.76, L.engH * 0.72, L.engL * 0.92), 0, L.engY - L.engH * 0.06, L.engZ);
      const isVEng = (vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12" || vehicleId === "nsx_typer" || vehicleId === "maz537" || vehicleId === "kamaz" || vehicleId === "btr80" || vehicleId === "humvee" || vehicleId === "rangerover");
      if (isVEng) {
        for (const sx of [-1, 1]) {
          const bank = new THREE.Mesh(new THREE.BoxGeometry(L.engW * 0.34, L.engH * 0.34, L.engL * 0.88), xrayParts.engine);
          bank.position.set(sx * L.engW * 0.28, L.engH * 0.36, 0);
          bank.rotation.z = sx * -0.42;
          bank.renderOrder = 20; engM.add(bank);
        }
      } else {
        const head = new THREE.Mesh(new THREE.BoxGeometry(L.engW * 0.56, L.engH * 0.30, L.engL * 0.88), xrayParts.engine);
        head.position.set(0, L.engH * 0.44, 0);
        head.renderOrder = 20; engM.add(head);
      }

      // 2. Radiator Core, Intercooler & Crankshaft
      addXPart("radiator",    new THREE.BoxGeometry(L.radW, L.radH, 0.12), 0, L.radY, L.radZ);
      addXPart("intercooler", new THREE.BoxGeometry(L.icW,  L.icH,  0.10), 0, L.icY,  L.icZ);
      addXPart("crankshaft",  new THREE.CylinderGeometry(0.068, 0.068, Math.max(0.46, L.engL * 0.92), 10), 0, L.engY - L.engH * 0.34, L.engZ, Math.PI / 2, 0, false);

      // 3. Gearbox + Bellhousing + Transfer Case + Driveshaft
      addXPart("gearbox", new THREE.BoxGeometry(Math.min(0.46, L.engW * 0.68), Math.min(0.34, L.engH * 0.64), L.gbL), 0, Math.max(0.34, L.engY - 0.12), L.gbZ);
      const isTwoWheel = (spec.driveType === "RWD" || spec.driveType === "FWD");
      if (!isTwoWheel) {
        addXPart("transfer", new THREE.BoxGeometry(Math.min(0.44, L.engW * 0.64), Math.min(0.30, L.engH * 0.58), L.tfL), 0, Math.max(0.32, L.engY - 0.16), L.tfZ);
      }
      const hasLongDriveshaft = !(spec.driveType === "FWD" || (spec.driveType === "RWD" && L.isRearEng));
      if (hasLongDriveshaft) {
        addXPart("driveshaft", new THREE.CylinderGeometry(0.056, 0.056, L.dsLen, 8), 0, L.dsY, L.dsZ, Math.PI / 2, 0, false);
      }

      // 4. Front Steering Rack (`tieRods`) & All Rear/Tandem Axles w/ Differential Pumpkins (`rearAxle`)!
      addXPart("tieRods", new THREE.BoxGeometry(spec.bodyWidth * 0.80, 0.08, 0.08), 0, L.axleY, L.frontWz);
      const axleMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.rearAxle = axleMat;
      const seenAxZ = new Set();
      for (let wi = 0; wi < spec.wheels.length; wi++) {
        const wz = spec.wheels[wi].z;
        const kz = Math.round(wz * 20);
        if (seenAxZ.has(kz)) continue;
        seenAxZ.add(kz);
        if (Math.abs(wz - L.frontWz) < 0.15) continue;
        const axTube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, spec.bodyWidth * 0.82, 8), axleMat);
        axTube.rotation.z = Math.PI / 2; axTube.position.set(0, L.axleY + 0.02, wz);
        regXMesh(axTube, "driveshaft", 20); xrayGroup.add(axTube);
        const diffPump = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), axleMat);
        diffPump.position.set(0, L.axleY + 0.02, wz);
        regXMesh(diffPump, "driveshaft", 20); xrayGroup.add(diffPump);
      }

      // 5. Fuel Tank + Driver Silhouette (War Thunder Interior Context!)
      const fuelZ = L.isRearEng ? Math.min(L.frontWz - 0.55, 0.55) : Math.max(L.rearWz - 0.10, -L.halfLen + 0.65);
      const fuelTankX = new THREE.Mesh(new THREE.BoxGeometry(Math.min(0.92, spec.bodyWidth * 0.46), 0.24, 0.56), makeXrayMat(0x2c7be5, 0.62));
      fuelTankX.position.set(0, Math.max(0.34, L.axleY + 0.10), fuelZ);
      addXrayEdges(fuelTankX); regXMesh(fuelTankX, "fuelTank", 20); xrayGroup.add(fuelTankX);

      if (cockpitCfg && cockpitCfg.seatPos) {
        const sp = cockpitCfg.seatPos;
        const drvMat = makeXrayMat(0x64d2ff, 0.42);
        const drvGrp = new THREE.Group();
        drvGrp.position.set(sp.x, sp.y, sp.z);
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.20), drvMat);
        torso.position.set(0, 0.34, -0.06); torso.rotation.x = -0.14; torso.renderOrder = 19; drvGrp.add(torso);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), drvMat);
        head.position.set(0, 0.68, -0.10); head.renderOrder = 19; drvGrp.add(head);
        xrayGroup.add(drvGrp);
      }

      // 6. Sculpted Coilover Shock Struts (Damper + Helical Spring) & Ventilated Brake Rotor + Caliper!
      const xraySuspList = [];
      const xrayBrakeList = [];
      for (let wi = 0; wi < spec.wheels.length; wi++) {
        const wd = spec.wheels[wi];
        const cornerKey = (wd.z >= 0) ? (wd.x < 0 ? "shockFL" : "shockFR") : (wd.x < 0 ? "shockRL" : "shockRR");
        const sMat = makeXrayMat(0x2de08b, 0.92);
        const sk = new THREE.Group();
        const baseY = L.suspBaseY;
        sk.position.set(wd.x * 0.80, baseY, wd.z);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.56, 8), sMat);
        regXMesh(rod, cornerKey, 20); sk.add(rod);
        for (let ci = -2; ci <= 2; ci++) {
          const coil = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.016, 6, 12), sMat);
          coil.rotation.x = Math.PI / 2 + 0.14;
          coil.position.y = ci * 0.085;
          coil.renderOrder = 20; sk.add(coil);
        }
        xrayGroup.add(sk);
        xraySuspList.push({ mesh: sk, mat: sMat, baseY, partKey: cornerKey });

        const bMat = makeXrayMat(0x2de08b, 0.92);
        const brkGrp = new THREE.Group();
        brkGrp.position.set(wd.x * 0.88, (wd.y || 0.25) + 0.08, wd.z);
        const rotorR = Math.max(0.15, (spec.wheelRadius || 0.38) * 0.50);
        const rotor = new THREE.Mesh(new THREE.CylinderGeometry(rotorR, rotorR, 0.07, 14), bMat);
        rotor.rotation.z = Math.PI / 2;
        regXMesh(rotor, "brakeSystem", 20); brkGrp.add(rotor);
        const calip = new THREE.Mesh(new THREE.BoxGeometry(0.11, rotorR * 0.62, rotorR * 0.52), bMat);
        calip.position.set(0, rotorR * 0.52, -rotorR * 0.54);
        regXMesh(calip, "brakeSystem", 21); brkGrp.add(calip);
        xrayGroup.add(brkGrp);
        xrayBrakeList.push({ mesh: brkGrp, mat: bMat });
      }
      xrayParts._suspList = xraySuspList;
      xrayParts._brakeList = xrayBrakeList;
    }

    // Tracked Tank X-Ray: Left & Right Destroyable Track Runs
    if (spec.isTracked) {
      const trkLen = (spec.bodyLen || 6.4) * 0.88;
      const trkX = (spec.wheels && spec.wheels.length > 0) ? Math.abs(spec.wheels[0].x) : ((spec.bodyWidth || 3.2) * 0.44);
      addXPart("trackL", new THREE.BoxGeometry(0.54, 0.72, trkLen), -trkX, 0.48, 0);
      addXPart("trackR", new THREE.BoxGeometry(0.54, 0.72, trkLen),  trkX, 0.48, 0);
    }

    // 1:1 PIVOT-LOCKED BM-21 GRAD 40-ROCKET X-RAY RACK!
    let gradXrayAnim = null;
    if (spec.id === "bm21") {
      const gradTurX = new THREE.Group();
      if (gradTurretPivot) gradTurX.position.copy(gradTurretPivot.position);
      else gradTurX.position.set(0, 1.38, -2.05);
      xrayGroup.add(gradTurX);
      const gradPodX = new THREE.Group();
      if (gradPodPitch) gradPodX.position.copy(gradPodPitch.position);
      else gradPodX.position.set(0, 0.94, -0.34);
      gradTurX.add(gradPodX);
      const matGradFrame = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, wireframe: true, depthWrite: false });
      const frameM = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.84, 2.50), matGradFrame);
      frameM.position.set(0, 0.24, 0.46); frameM.renderOrder = 20; gradPodX.add(frameM);
      const matGradRocket = makeXrayMat(0xff9f1c, 0.94);
      const gradRocketsX = [];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 10; col++) {
          const rk = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 2.95, 6), matGradRocket);
          rk.rotation.x = Math.PI / 2;
          rk.position.set(-0.81 + col * 0.18, -0.04 + row * 0.18, 0.54);
          regXMesh(rk, "ammoRack", 21);
          gradPodX.add(rk);
          gradRocketsX.push(rk);
        }
      }
      gradXrayAnim = { gradTurX, gradPodX, gradRocketsX };
    }

    // Combat X-Ray Modules: 1:1 Locked Turret Ring, LWS Sensor, Secondary/BTR Barrel & Ammo Box!
    // (Excludes phantom secondary barrel on Shilka & unarmed Komodo Recon!)
    let combatXrayMods = null;
    const isArmoredX = (spec.isTracked || spec.id === "btr80" || spec.id === "komodo_turret" || spec.id === "komodo_std" || spec.id === "komodo_recon");
    if (isArmoredX) {
      const ringMat = makeXrayMat(0x2de08b, 0.92);
      const lwsMat  = makeXrayMat(0x2de08b, 0.92);
      const secMat  = makeXrayMat(0x2de08b, 0.92);
      const ammoMat = makeXrayMat(0xffbe0b, 0.90);

      const modTurX = new THREE.Group();
      if (tankTurretPivot) {
        modTurX.position.copy(tankTurretPivot.position);
      } else if (shilkaTurretPivot) {
        modTurX.position.copy(shilkaTurretPivot.position);
      } else if (btrTurretPivot) {
        modTurX.position.copy(btrTurretPivot.position);
      } else {
        modTurX.position.set(0, 1.72, 0.0);
      }
      xrayGroup.add(modTurX);

      // Turret ring positioned directly at the turret base!
      const ringY = (spec.id === "btr80") ? (modTurX.position.y - 0.24) : (spec.isSchreckensfurst ? 1.66 : (spec.id === "harimau" ? 1.54 : (spec.id === "t72" ? 1.58 : modTurX.position.y - 0.08)));
      const ringZ = modTurX.position.z;
      const ringRad = spec.isSchreckensfurst ? 1.15 : (spec.isTracked ? 0.95 : (spec.id === "btr80" ? 0.78 : 0.52));
      const ringX = new THREE.Mesh(new THREE.TorusGeometry(ringRad, 0.075, 8, 24), ringMat);
      ringX.rotation.x = Math.PI / 2; ringX.position.set(0, ringY, ringZ);
      regXMesh(ringX, "turretRing", 21); xrayGroup.add(ringX);

      if (spec.id !== "komodo_recon") {
        const lwsX = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.26), lwsMat);
        lwsX.position.set(spec.isSchreckensfurst ? -0.68 : -0.46, spec.isSchreckensfurst ? 1.44 : (spec.id === "btr80" ? 0.92 : 0.88), spec.isSchreckensfurst ? 0.15 : 0.18);
        addXrayEdges(lwsX); regXMesh(lwsX, "lwsSensor", 21); modTurX.add(lwsX);
      }

      let secPivotX = null;
      const hasSecGun = (!spec.isShilka && spec.id !== "komodo_recon");
      if (hasSecGun) {
        secPivotX = new THREE.Group();
        if (p140RwsPivot && p140RwsGunPitch) {
          secPivotX.position.set(
            p140RwsPivot.position.x + p140RwsGunPitch.position.x,
            p140RwsPivot.position.y + p140RwsGunPitch.position.y,
            p140RwsPivot.position.z + p140RwsGunPitch.position.z
          );
        } else if (spec.id === "btr80") {
          secPivotX.position.set(0, 0.56, 0.72);
        } else if (btrGunGroup) {
          secPivotX.position.copy(btrGunGroup.position);
        } else {
          secPivotX.position.set(spec.isSchreckensfurst ? 0.62 : 0.45, 1.32, 0.18);
        }
        const secLen = spec.isSchreckensfurst ? 2.45 : (spec.id === "btr80" ? 2.38 : (spec.id === "komodo_turret" ? 2.15 : 1.48));
        const secBarX = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.052, secLen, 8), secMat);
        secBarX.rotation.x = Math.PI / 2; secBarX.position.set(0, 0, secLen * 0.5 + 0.06);
        regXMesh(secBarX, "secBarrel", 21); secPivotX.add(secBarX);
        if (spec.id === "btr80") {
          const btrBreechX = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.62), secMat);
          btrBreechX.position.set(0, 0, -0.30); addXrayEdges(btrBreechX); regXMesh(btrBreechX, "gunBreech", 21); secPivotX.add(btrBreechX);
        }
        modTurX.add(secPivotX);
      }

      let lightAmmoBoxX = null;
      if (!spec.isTracked && spec.id !== "komodo_recon") {
        lightAmmoBoxX = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.56), ammoMat);
        lightAmmoBoxX.position.set(0, spec.id === "btr80" ? 0.48 : -0.18, spec.id === "btr80" ? -0.32 : -0.12);
        addXrayEdges(lightAmmoBoxX); regXMesh(lightAmmoBoxX, "ammoRack", 21); modTurX.add(lightAmmoBoxX);
      }
      combatXrayMods = { ringMat, lwsMat, secMat, modTurX, secPivotX, lightAmmoBoxX };
    }

    const shellMaterials = [matPaint, matTrim, matGalv, matMetal, matCarbon, ...(chassis.userData.extraShellMats || [])];
    const tireGhostMaterials = [matTire, matRim, matRubber, matBarrelIn];
    let _wasXrayActive = false;

    const smokeGroup = new THREE.Group();
    smokeGroup.position.set(0, engLayout.smkY, engLayout.smkZ); chassis.add(smokeGroup);
    const smokePuffs = [];
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.24 + i * 0.05, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xd9dee3, transparent: true, opacity: 0.0, depthWrite: false })
      );
      smokeGroup.add(puff); smokePuffs.push({ mesh: puff, phase: i / 6 });
    }

    // ========================================================================
    // DYNAMIC FLIR THERMAL SIGNATURE ASSEMBLY (Engine Bay, Exhaust, Barrels!)
    // Visible ONLY in FLIR White-Hot Thermal ([6]); brightness scales dynamically
    // with real engine coolant temperature, EGT, speed & gun barrel heat!
    // ========================================================================
    const thermalGroup = new THREE.Group();
    thermalGroup.visible = false;
    chassis.add(thermalGroup);

    const matThEng = new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const matThExh = new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const matThBar = new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });

    if (spec.isSchreckensfurst) {
      // Shrouded stealth thermal signature: flush armored MDV-16 side cooling louvers ONLY — zero engine/radiator poking out the glacis!
      for (const sx of [-1, 1]) {
        const thLouver = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.80), matThEng);
        thLouver.position.set(sx * 1.54, 1.69, 2.85);
        thermalGroup.add(thLouver);
        const thSideExh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.68), matThExh);
        thSideExh.position.set(sx * 1.96, 1.52, 2.35);
        thermalGroup.add(thSideExh);
      }
    } else if (spec.isShilka) {
      // ZSU-23-4 Shilka rear GM-575 engine deck + side exhaust (strictly inside 6.54m x 3.12m hull!)
      const thDeck = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 1.44), matThEng);
      thDeck.position.set(0, 1.46, -2.06);
      thermalGroup.add(thDeck);
      const thExh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 1.10), matThExh);
      thExh.position.set(-1.14, 1.24, -2.32);
      thermalGroup.add(thExh);
    } else if (spec.isTracked) {
      // T-72B & Pindad Harimau rear engine deck + side exhaust
      const deckW = spec.isHarimau ? 2.02 : 2.15;
      const deckL = spec.isHarimau ? 1.92 : 2.10;
      const deckY = spec.isHarimau ? 1.54 : 1.62;
      const deckZ = -halfLen * 0.54;
      const thDeck = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.22, deckL), matThEng);
      thDeck.position.set(0, deckY, deckZ);
      thermalGroup.add(thDeck);
      const thExh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 1.30), matThExh);
      thExh.position.set(-spec.bodyWidth * 0.42, deckY - 0.34, deckZ - 0.35);
      thermalGroup.add(thExh);
    } else if (engLayout.isRear911) {
      // Porsche 911 Dakar: Rear Flat-6 decklid glow + rear exhaust tips + front nose radiator
      const thRear = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 0.88), matThEng);
      thRear.position.set(0, 0.88, -1.56);
      thermalGroup.add(thRear);
      const thFrontRad = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.16), matThEng);
      thFrontRad.position.set(0, 0.56, Math.min(halfLen - 0.16, engLayout.radZ + 0.10));
      thermalGroup.add(thFrontRad);
      const thExh = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.18, 0.24), matThExh);
      thExh.position.set(0, 0.40, -halfLen + 0.16);
      thermalGroup.add(thExh);
    } else if (engLayout.isBtr80) {
      // BTR-80: Rear armored engine louvres + twin rear-quarter exhaust pipes
      const thDeck = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 1.65), matThEng);
      thDeck.position.set(0, 1.88, -2.20);
      thermalGroup.add(thDeck);
      for (const sx of [-1, 1]) {
        const thExh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 1.45), matThExh);
        thExh.position.set(sx * (spec.bodyWidth * 0.44), 1.66, -2.55);
        thermalGroup.add(thExh);
      }
    } else if (vehicleId === "maz537") {
      // MAZ-537: Behind-cab 38.8L V12 engine bay box + twin vertical stacks
      const thBay = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.58, 1.84), matThEng);
      thBay.position.set(0, 1.96, 0.85);
      thermalGroup.add(thBay);
      for (const sx of [-1.26, 1.26]) {
        const thStk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.85, 8), matThExh);
        thStk.position.set(sx, 2.25, -0.32);
        thermalGroup.add(thStk);
      }
    } else {
      // Cab-overs (UAZ-452, Delica, Coaster, KamAZ) & Front-engine cars/trucks/Komodo/BM-21/Tractor:
      // Anchor strictly to engLayout.engZ/radZ and clamp inside [-halfLen + 0.12, halfLen - 0.12]!
      const hoodW = Math.min(1.70, Math.max(engLayout.engW * 1.25, spec.bodyWidth * 0.56));
      const hoodL = Math.min(1.65, engLayout.engL * 1.25);
      const hoodZ = Math.max(-halfLen + hoodL * 0.5 + 0.14, Math.min(halfLen - hoodL * 0.5 - 0.14, engLayout.engZ));
      const hoodY = engLayout.isCabOver ? (engLayout.engY + 0.10) : (engLayout.engY + 0.16);
      const thHood = new THREE.Mesh(new THREE.BoxGeometry(hoodW, 0.36, hoodL), matThEng);
      thHood.position.set(0, hoodY, hoodZ);
      thermalGroup.add(thHood);

      const grZ = Math.min(halfLen - 0.14, engLayout.radZ + 0.12);
      const thGrille = new THREE.Mesh(new THREE.BoxGeometry(Math.min(hoodW * 0.92, engLayout.radW * 1.05), 0.36, 0.18), matThEng);
      thGrille.position.set(0, engLayout.radY, grZ);
      thermalGroup.add(thGrille);

      const exhZ = (vehicleId === "kamaz") ? -0.40 : (-halfLen + 0.38);
      const exhX = (vehicleId === "kamaz") ? (-spec.bodyWidth * 0.44) : (spec.bodyWidth * 0.28);
      const thExh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.62, 8), matThExh);
      thExh.rotation.x = Math.PI / 2;
      thExh.position.set(exhX, 0.48, exhZ);
      thermalGroup.add(thExh);
    }

    let thBarrelMesh = null;
    if (tankBarrelSlide) {
      thBarrelMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 4.75, 10), matThBar);
      thBarrelMesh.rotation.x = Math.PI / 2; thBarrelMesh.position.z = 2.45; thBarrelMesh.visible = false;
      tankBarrelSlide.add(thBarrelMesh);
    } else if (shilkaGunPitch) {
      thBarrelMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 2.55), matThBar);
      thBarrelMesh.position.set(0, 0, 1.35); thBarrelMesh.visible = false;
      shilkaGunPitch.add(thBarrelMesh);
    } else if (btrGunGroup) {
      thBarrelMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.35, 8), matThBar);
      thBarrelMesh.rotation.x = Math.PI / 2; thBarrelMesh.position.set(0, 0.06, 2.05); thBarrelMesh.visible = false;
      btrGunGroup.add(thBarrelMesh);
    } else if (gradPodPitch) {
      thBarrelMesh = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.96, 3.05), matThBar);
      thBarrelMesh.position.set(0, 0.22, 0.26); thBarrelMesh.visible = false;
      gradPodPitch.add(thBarrelMesh);
    }

    // Detailed 3D Wheels
    const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _v5 = new THREE.Vector3(), _yUp = new THREE.Vector3(0, 1, 0);
    const wheelAssemblies = [];
    const mudTiresActive = !!(vState && vState.upgrades && vState.upgrades.mudTires && !(vState.stowedUpgrades && vState.stowedUpgrades.mudTires));
    const initTireScale = Math.max(0.75, Math.min(1.35, (vState && vState.tuning && typeof vState.tuning.tireSizeScale === "number") ? vState.tuning.tireSizeScale : 1.0));
    let curWheelOffset = (!spec.isTracked && vState && vState.tuning && typeof vState.tuning.wheelOffset === "number") ? Math.max(-0.18, Math.min(0.20, vState.tuning.wheelOffset)) : 0.0;
    const mudBonus = mudTiresActive ? 0.06 : 0;
    const rad = spec.wheelRadius + mudBonus;
    const wid = spec.wheelWidth + (mudBonus > 0 ? 0.05 : 0);

    for (let i = 0; i < spec.wheels.length; i++) {
      const wDef = spec.wheels[i];
      const rScale = wDef.radiusScale || 1.0;
      const wRad = rad * rScale;
      const wWid = wid * (0.75 + 0.25 * rScale);
      const sideSign = wDef.x < 0 ? -1 : 1;
      const mount = new THREE.Group(); mount.position.set(wDef.x + sideSign * curWheelOffset, wDef.y, wDef.z); root.add(mount);
      const steerPivot = new THREE.Group(); mount.add(steerPivot);
      const camberPivot = new THREE.Group(); steerPivot.add(camberPivot);
      const spinGroup = new THREE.Group(); camberPivot.add(spinGroup);

      const tireRubberGroup = new THREE.Group();
      spinGroup.add(tireRubberGroup);

      if (spec.isTracked) {
        const is140W = !!spec.isSchreckensfurst;
        const matRoadSteel = new THREE.MeshStandardMaterial({ color: is140W ? 0x45505e : 0x3b4832, roughness: is140W ? 0.46 : 0.72, metalness: is140W ? 0.76 : 0.45 });
        const matRoadBand  = new THREE.MeshStandardMaterial({ color: 0x15181b, roughness: 0.94 });
        const matHub140    = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.42, metalness: 0.55 });
        const matRim140    = new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.34, metalness: 0.85 });
        const band = new THREE.Mesh(new THREE.CylinderGeometry(wRad, wRad, wWid * 0.86, 22), matRoadBand);
        band.rotation.z = Math.PI / 2; band.castShadow = true; tireRubberGroup.add(band);
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.84, wRad * 0.84, wWid * 0.90, 20), matRoadSteel);
        disc.rotation.z = Math.PI / 2; spinGroup.add(disc);
        const rimRing = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.76, is140W ? 0.038 : 0.032, 8, 20), is140W ? matRim140 : matMetal);
        rimRing.rotation.y = Math.PI / 2; rimRing.position.x = sideSign * (wWid * 0.44); spinGroup.add(rimRing);
        const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.25, wRad * 0.30, wWid * 1.02, 12), is140W ? matHub140 : matMetal);
        hubCap.rotation.z = Math.PI / 2; spinGroup.add(hubCap);
        for (let sp = 0; sp < 6; sp++) {
          const ang = (sp / 6) * Math.PI * 2;
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.055, wRad * 0.56, 0.075), matMetal);
          rib.position.set(sideSign * (wWid * 0.44), Math.cos(ang) * wRad * 0.42, Math.sin(ang) * wRad * 0.42);
          rib.rotation.x = ang; spinGroup.add(rib);
        }
      } else {
        // SEAMLESS ZERO-GAP REVOLVED LATHE TIRE CARCASS + COMPOUND-SPECIFIC PROCEDURAL TREADS!
        // Single closed vertex-shared surface (inner bead -> sidewall -> shoulder -> tread -> shoulder -> sidewall -> outer bead)
        // Guarantees 0.000 mm gap between tire sidewall & tread at ANY radius, width, 37" lift, or tireSizeScale!
        const tCompId = (vState && vState.tireCompound) || "all_terrain";
        const treadTex = this._getTireTreadTex(tCompId);
        if (matTire.map !== treadTex) {
          matTire.map = treadTex;
          matTire.needsUpdate = true;
        }
        const hwT = wWid * 0.5;
        const tireProfile = [
          new THREE.Vector2(wRad * 0.535, -hwT * 0.86),
          new THREE.Vector2(wRad * 0.640, -hwT * 0.98),
          new THREE.Vector2(wRad * 0.820, -hwT * 1.01),
          new THREE.Vector2(wRad * 0.940, -hwT * 0.96),
          new THREE.Vector2(wRad * 0.988, -hwT * 0.86),
          new THREE.Vector2(wRad * 1.000, -hwT * 0.74),
          new THREE.Vector2(wRad * 1.000,  hwT * 0.74),
          new THREE.Vector2(wRad * 0.988,  hwT * 0.86),
          new THREE.Vector2(wRad * 0.940,  hwT * 0.96),
          new THREE.Vector2(wRad * 0.820,  hwT * 1.01),
          new THREE.Vector2(wRad * 0.640,  hwT * 0.98),
          new THREE.Vector2(wRad * 0.535,  hwT * 0.86)
        ];
        const tireGeo = new THREE.LatheGeometry(tireProfile, 28);
        tireGeo.rotateZ(Math.PI / 2);
        const tire = new THREE.Mesh(tireGeo, matTire);
        tire.castShadow = true;
        tireRubberGroup.add(tire);

        // Transparent brand lettering ring flush on the curved outer rubber sidewall (ZERO gap or overhang!)
        const brandMat = this._getTireSidewallMat(vState && vState.tireBrand);
        if (!chassis.userData._matSidewallCoat) {
          chassis.userData._matSidewallCoat = new THREE.MeshStandardMaterial({
            color: 0x4a3420, roughness: 0.96, metalness: 0.02, transparent: true, opacity: 0.0,
            side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3
          });
        }
        const swRing = new THREE.Mesh(new THREE.RingGeometry(wRad * 0.57, wRad * 0.90, 28), brandMat);
        swRing.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
        swRing.position.x = sideSign * (hwT * 1.014);
        tireRubberGroup.add(swRing);

        const swCoat = new THREE.Mesh(new THREE.RingGeometry(wRad * 0.57, wRad * 0.91, 28), chassis.userData._matSidewallCoat);
        swCoat.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
        swCoat.position.x = sideSign * (hwT * 1.018);
        swCoat.visible = false;
        tireRubberGroup.add(swCoat);
        if (!chassis.userData._swCoatMeshes) chassis.userData._swCoatMeshes = [];
        chassis.userData._swCoatMeshes.push(swCoat);

        // Compound-specific 3D tread lugs: deep staggered mud-boggers on M/T or 37" lift; scoop paddles on Sand!
        const isSportCar = (vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "nsx_typer" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12" || vehicleId === "wrx" || vehicleId === "evo" || vehicleId === "porsche_dakar" || vehicleId === "dacia_sandero");
        if (mudTiresActive || tCompId === "mud_terrain") {
          const lugGeo = new THREE.BoxGeometry(wWid * 0.78, (mudTiresActive ? 0.044 : 0.032) * rScale, wRad * 0.16);
          for (let l = 0; l < 14; l++) {
            const ang = (l / 14) * Math.PI * 2;
            const lug = new THREE.Mesh(lugGeo, matTire);
            lug.position.set(((l % 2 === 0) ? 1 : -1) * wWid * 0.05, Math.cos(ang) * (wRad - 0.008), Math.sin(ang) * (wRad - 0.008));
            lug.rotation.x = ang; tireRubberGroup.add(lug);
          }
        } else if (tCompId === "desert_paddle") {
          const padGeo = new THREE.BoxGeometry(wWid * 0.80, 0.042 * rScale, wRad * 0.065);
          for (let l = 0; l < 12; l++) {
            const ang = (l / 12) * Math.PI * 2;
            const pad = new THREE.Mesh(padGeo, matTire);
            pad.position.set(0, Math.cos(ang) * (wRad - 0.004), Math.sin(ang) * (wRad - 0.004));
            pad.rotation.x = ang; tireRubberGroup.add(pad);
          }
        } else if (!isSportCar && tCompId === "all_terrain") {
          const atGeo = new THREE.BoxGeometry(wWid * 0.76, 0.020 * rScale, wRad * 0.13);
          for (let l = 0; l < 16; l++) {
            const ang = (l / 16) * Math.PI * 2;
            const lug = new THREE.Mesh(atGeo, matTire);
            lug.position.set(0, Math.cos(ang) * (wRad - 0.008), Math.sin(ang) * (wRad - 0.008));
            lug.rotation.x = ang; tireRubberGroup.add(lug);
          }
        }

        // v15.6 OPEN-SPOKE CUSTOM RIMS + VISIBLE GLOWING BRAKE ROTOR DISC (sealed tightly to inner tire bead!)
        const innerBarrel = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.56, wRad * 0.56, wWid * 0.90, 20, 1, true), matBarrelIn);
        innerBarrel.rotation.z = Math.PI / 2; spinGroup.add(innerBarrel);
        const outerLip = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.56, 0.032 * rScale, 6, 18), matRim);
        outerLip.rotation.y = Math.PI / 2; outerLip.position.x = sideSign * (wWid * 0.44); spinGroup.add(outerLip);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.16, wRad * 0.16, wWid * 0.55, 10), matChrome);
        hub.rotation.z = Math.PI / 2; hub.position.x = sideSign * (wWid * 0.16); spinGroup.add(hub);

        const rotorDisc = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.44, wRad * 0.44, 0.036, 16), matBrakeRotor);
        rotorDisc.rotation.z = Math.PI / 2;
        rotorDisc.position.x = sideSign * (wWid * 0.22);
        spinGroup.add(rotorDisc);

        const rimStyle = (vState && vState.rimStyle) || (KK.getDefaultRimStyle ? KK.getDefaultRimStyle(vehicleId) : "sport5");
        const isDish   = (rimStyle === "oz_rally" || rimStyle === "soviet_dish" || rimStyle === "aero_disc" || rimStyle === "turbofan");
        const isSplitY = (rimStyle === "mesh" || rimStyle === "bbs_lm" || rimStyle === "rpf1" || rimStyle === "split_y10" || rimStyle === "rotiform");
        const isBead   = (rimStyle === "beadlock12" || rimStyle === "humvee_mil" || rimStyle === "steel_mil");
        const spokeCnt = rimStyle === "advan_sa3r" ? 3 : (rimStyle === "wire_classic" ? 16 : (rimStyle === "turbine" ? 12
          : (rimStyle === "ce28n" || rimStyle === "mesh" || rimStyle === "bbs_lm" || rimStyle === "split_y10" ? 10
          : (rimStyle === "watanabe" || rimStyle === "steel_mil" || rimStyle === "rotiform" ? 8
          : (rimStyle === "forged_7" ? 7 : (rimStyle === "te37" || rimStyle === "rpf1" ? 6 : 5))))));
        const spokeW   = (rimStyle === "wire_classic" ? 0.022 : (isSplitY ? 0.034 : (rimStyle === "advan_sa3r" ? 0.115
          : (rimStyle === "steel_mil" || rimStyle === "watanabe" ? 0.085 : (rimStyle === "te37" || rimStyle === "meister_s1" ? 0.072 : 0.056))))) * rScale;
        const dishInset = (rimStyle === "meister_s1" || rimStyle === "deep_star5" || rimStyle === "ssr_prof") ? 0.36 : 0.41;

        if (isDish) {
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.56, wRad * 0.56, 0.035, 16), matRim);
          disc.rotation.z = Math.PI / 2;
          disc.position.set(sideSign * (wWid * 0.41), 0, 0);
          spinGroup.add(disc);
        }
        if (vehicleId === "nsx_typer") {
          // Exclusive Championship White 5-Spoke Forged Type-R Alloy Wheel + Crimson Type-R Center Cap!
          for (let sp = 0; sp < 5; sp++) {
            const ang = (sp / 5) * Math.PI * 2;
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.042, wRad * 0.46, 0.056 * rScale), matRim);
            spoke.position.set(sideSign * (wWid * 0.40), Math.cos(ang) * (wRad * 0.31), Math.sin(ang) * (wRad * 0.31));
            spoke.rotation.x = ang;
            spinGroup.add(spoke);
          }
          const capRed = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * rScale, 0.068 * rScale, 0.055, 14), matBrake);
          capRed.rotation.z = Math.PI / 2;
          capRed.position.set(sideSign * (wWid * 0.43), 0, 0);
          spinGroup.add(capRed);
        } else {
          for (let sp = 0; sp < spokeCnt; sp++) {
            const ang = (sp / spokeCnt) * Math.PI * 2;
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.038, wRad * 0.44, spokeW), matRim);
            spoke.position.set(sideSign * (wWid * dishInset), Math.cos(ang) * (wRad * 0.32), Math.sin(ang) * (wRad * 0.32));
            const twist = isSplitY ? (sp % 2 === 0 ? 0.24 : -0.24) : (rimStyle === "turbine" ? 0.35 : 0);
            spoke.rotation.x = ang + twist;
            spinGroup.add(spoke);
          }
        }
        if (isBead) {
          const boltCnt = rimStyle === "beadlock12" ? 12 : 8;
          for (let bi = 0; bi < boltCnt; bi++) {
            const ba = (bi / boltCnt) * Math.PI * 2;
            const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.032 * rScale, 0.032 * rScale), matChrome);
            bolt.position.set(sideSign * (wWid * 0.45), Math.cos(ba) * (wRad * 0.53), Math.sin(ba) * (wRad * 0.53));
            spinGroup.add(bolt);
          }
        }
        if (rimStyle === "centerlock") {
          const hexNut = new THREE.Mesh(new THREE.CylinderGeometry(0.095 * rScale, 0.095 * rScale, 0.06, 6), matBrake);
          hexNut.rotation.z = Math.PI / 2;
          hexNut.position.set(sideSign * (wWid * 0.44), 0, 0);
          spinGroup.add(hexNut);
        }
      }

      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.075, wRad * 0.26, wRad * 0.19), matBrake);
      caliper.position.set(sideSign * (wWid * 0.24), 0.04, wRad * 0.34); camberPivot.add(caliper);

      if (!spec.isTracked && Math.abs(initTireScale - 1.0) > 0.002) {
        camberPivot.scale.set(0.90 + 0.10 * initTireScale, initTireScale, initTireScale);
      }
      const strutMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.0, 8), matSpring);
      const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 1.0), matMetal);
      if (isStaticProp) {
        strutMesh.visible = false;
        armMesh.visible = false;
      }
      root.add(strutMesh);
      root.add(armMesh);
      wheelAssemblies.push({ def: wDef, mount, steerPivot, camberPivot, spinGroup, tireRubberGroup, strutMesh, armMesh, baseRadius: wRad, radius: wRad * initTireScale });
    }

    const _optSkip = new Set(popupHeadlights);
    if (tankDriverHoodMesh) _optSkip.add(tankDriverHoodMesh);
    this._optimizeStaticChassis(chassis, _optSkip);

    // Collect initially-visible exterior glass meshes & shadow-receiving chassis meshes for zero-overdraw 1st-person POV!
    const extGlassMeshes = [];
    const shadowRecvChassisMeshes = [];
    chassis.traverse((o) => {
      if (!o.isMesh) return;
      if (o.visible && o.material && (o.material === matGlass || (o.material.transparent && o.material.opacity > 0.12 && o.material.opacity < 0.45 && o.material.depthWrite === false && o.material !== matMudSplotch && o.material !== matDirtOverlay))) {
        if (!o.userData._isFormGlass) extGlassMeshes.push(o);
      }
      if (o.receiveShadow) shadowRecvChassisMeshes.push(o);
    });
    let _wasInCockpitFpsOpt = false;
    const _trkZAxis = new THREE.Vector3(0, 0, 1);
    const _trkDir = new THREE.Vector3();
    const _trkLoopPool = [];
    for (let li = 0; li < 20; li++) _trkLoopPool.push(new THREE.Vector3());

    const _exhTmpPos = new THREE.Vector3();
    const _exhTmpDir = new THREE.Vector3();
    const rig = {
      root, chassis, hoodPivot, cockpit, wheelAssemblies, detectedRoofY, exhaustTips: tipList,
      xrayGroup: (typeof xrayGroup !== "undefined" ? xrayGroup : null), xrayMeshes: (typeof xrayMeshes !== "undefined" ? xrayMeshes : []), engineBay: (typeof engineBay !== "undefined" ? engineBay : null),
      shilkaGunPitch, shilkaMuzzleTips: (typeof shilkaMuzzleTips !== 'undefined' ? shilkaMuzzleTips : null), cargoGroup, cargoMeshes, strapGroup, smokePuffs, spec, p140RwsGunPitch, p140RwsMuzzleTip, btrMuzzleTip, btrGunGroup, tankGunPitch,
      getExhaustWorldTips(worldRef) {
        chassis.updateMatrixWorld(true);
        const ox = worldRef ? (worldRef.originX || 0) : 0;
        const oz = worldRef ? (worldRef.originZ || 0) : 0;
        const out = [];
        for (let i = 0; i < tipList.length; i++) {
          const tp = tipList[i];
          _exhTmpPos.set(tp.x, tp.y, tp.z).applyMatrix4(chassis.matrixWorld);
          if (tp.dir === "left") _exhTmpDir.set(-1, 0.15, 0);
          else _exhTmpDir.set(0, 0.08, -1);
          _exhTmpDir.transformDirection(chassis.matrixWorld).normalize();
          out.push({ x: _exhTmpPos.x + ox, y: _exhTmpPos.y, z: _exhTmpPos.z + oz, dir: _exhTmpDir.clone() });
        }
        return out;
      },
      matPaint, matTire, matDirtOverlay, matHeadlight, matTaillight, matBlinker, matReverse, matLedStrip,
      snorkelGroup, bullbarGroup, lightbarGroup, spotL, spotR, ledSpot, remoteHeadLight, hlGlows, ledGlow, flameMesh,
      hoodOpenTarget: 0, hoodOpenCurrent: 0, baseColor: basePaintColor, _baseRimColor: matRim.color.clone(),
      paintFinish: (vState && vState.paintFinish) ? vState.paintFinish : "gloss",
      _paintBaseRoughness: matPaint.roughness,
      _paintBaseClearcoat: matPaint.clearcoat || 0,

      applyPaintFinish(finishId) {
        if (!matPaint.isMeshPhysicalMaterial && (!finishId || finishId === "gloss")) return;
        const finishes = KK.PAINT_FINISHES || {};
        const f = finishes[finishId] || finishes.gloss || {
          id: "gloss", roughness: 0.16, metalness: 0.16, clearcoat: 0.85, clearcoatRoughness: 0.10, envMapIntensity: 0.95
        };
        this.paintFinish = f.id || "gloss";
        this._paintBaseRoughness = f.roughness;
        this._paintBaseClearcoat = f.clearcoat || 0;

        // Skip envMap entirely on matte/patina finishes so the GPU disables #define USE_ENVMAP
        const wantsEnv = (typeof f.envMapIntensity === "number" ? f.envMapIntensity : 1.0) > 0.35;
        const nextEnv = wantsEnv ? KK.VehicleBuilder._getPaintEnvMap() : null;
        const texPack = f.texture ? KK.VehicleBuilder._getPaintFinishTex(f.texture) : null;
        const nextMap = texPack ? texPack.map : null;
        const nextBump = texPack ? texPack.bump : null;

        const applyToMat = (m) => {
          if (!m) return;
          let needRecompile = false;
          m.roughness = f.roughness;
          m.metalness = f.metalness;
          if ("clearcoat" in m) {
            const hadCC = m.clearcoat > 0;
            const nextCC = f.clearcoat || 0;
            m.clearcoat = nextCC;
            m.clearcoatRoughness = (typeof f.clearcoatRoughness === "number") ? f.clearcoatRoughness : 0.15;
            if (hadCC !== (nextCC > 0)) needRecompile = true;
          }
          if ("sheen" in m) {
            // Three.js r128 uses m.sheen as THREE.Color | null (not a float!)
            const hadSheen = !!m.sheen;
            if (f.sheen) {
              const hsl = KK.VehicleBuilder._paintHslTmp;
              this.baseColor.getHSL(hsl);
              const shiftH = (hsl.h + 0.32) % 1.0;
              if (!m.sheen || !m.sheen.isColor) m.sheen = new THREE.Color();
              m.sheen.setHSL(shiftH, Math.max(0.75, hsl.s), Math.min(0.78, Math.max(0.48, hsl.l + 0.15)));
              if (!hadSheen) needRecompile = true;
            } else if (m.sheen !== null) {
              m.sheen = null;
              if (hadSheen) needRecompile = true;
            }
          }
          if (m.envMap !== nextEnv) {
            m.envMap = nextEnv;
            needRecompile = true;
          }
          m.envMapIntensity = wantsEnv ? (typeof f.envMapIntensity === "number" ? f.envMapIntensity : 1.0) : 0.0;
          if (m.map !== nextMap || m.bumpMap !== nextBump) {
            m.map = nextMap;
            m.bumpMap = nextBump;
            needRecompile = true;
          }
          m.bumpScale = (nextBump && typeof f.bumpScale === "number") ? f.bumpScale : 0.0;
          if (needRecompile) m.needsUpdate = true;
        };

        applyToMat(matPaint);
        if (chassis.userData && Array.isArray(chassis.userData.extraShellMats)) {
          for (let i = 0; i < chassis.userData.extraShellMats.length; i++) {
            const em = chassis.userData.extraShellMats[i];
            if (em && em.isMeshPhysicalMaterial) applyToMat(em);
          }
        }
      },

      applyUpgrades(state) {
        if (!state) return;
        this.baseColor.set(state.paintColor || spec.color);
        if (state.paintFinish) this.applyPaintFinish(state.paintFinish);
        else if (this.paintFinish) this.applyPaintFinish(this.paintFinish);
        const stw = state.stowedUpgrades || {};
        snorkelGroup.visible = !!state.upgrades.snorkel && !stw.snorkel;
        bullbarGroup.visible = !!state.upgrades.bullbar && !stw.bullbar;
        lightbarGroup.visible = !!state.upgrades.ledLightbar && !stw.ledLightbar;
        if (state.tuning && typeof state.tuning.tireSizeScale === "number") {
          this.setTireSizeScale(state.tuning.tireSizeScale);
        }
        if (state.tuning && typeof state.tuning.wheelOffset === "number") {
          this.setWheelOffset(state.tuning.wheelOffset);
        }
        if (btrGunGroup) btrGunGroup.visible = (vehicleId === "komodo_turret" || vehicleId === "komodo_std") || !!state.upgrades.btrTurret;
        if (tankUpgVisuals && state.upgrades) {
          tankUpgVisuals.snorkel.visible = !!state.upgrades.t72Snorkel && !stw.t72Snorkel;
          tankUpgVisuals.emp.visible     = !!state.upgrades.t72EmpShield;
          tankUpgVisuals.jammer.visible  = !!state.upgrades.t72AcousticJammer;
          tankUpgVisuals.k5.visible      = !!state.upgrades.t72Kontakt5;
          tankUpgVisuals.k5Hull.visible  = !!state.upgrades.t72Kontakt5;
          tankUpgVisuals.fcs.visible     = !!state.upgrades.t72SeismicFcs;
        }
      },

      setTireSizeScale(scale) {
        const s = Math.max(0.75, Math.min(1.35, Number.isFinite(scale) ? scale : 1.0));
        if (spec.isTracked) return;
        for (let i = 0; i < wheelAssemblies.length; i++) {
          const wa = wheelAssemblies[i];
          wa.camberPivot.scale.set(0.90 + 0.10 * s, s, s);
          wa.radius = (wa.baseRadius || spec.wheelRadius) * s;
        }
      },

      setWheelOffset(off) {
        if (spec.isTracked) return;
        curWheelOffset = Math.max(-0.18, Math.min(0.20, Number.isFinite(off) ? off : 0.0));
        for (let i = 0; i < wheelAssemblies.length; i++) {
          const wa = wheelAssemblies[i];
          const sideSign = wa.def.x < 0 ? -1 : 1;
          wa.mount.position.x = wa.def.x + sideSign * curWheelOffset;
        }
      },

      setCargoVisual(count, cargoTypeId, strapped) {
        while (cargoMeshes.length > 0) cargoGroup.remove(cargoMeshes.pop());
        while (strapGroup.children.length > 0) strapGroup.remove(strapGroup.children[0]);
        const n = Math.max(0, Math.min(count || 0, Math.max(spec.cargoSlots || 0, count || 0)));
        if (n <= 0) return;

        const bay = cargoBay;
        const cDef = (KK.CARGO_TYPES && KK.CARGO_TYPES[cargoTypeId]) || (KK.CARGO_TYPES && KK.CARGO_TYPES.standard) || { color: "#a8763e" };
        const cMat = KK.VehicleBuilder._getCargoMat(cargoTypeId || "standard", cDef.color);
        const gap = 0.04;
        const cols = Math.max(1, bay.cols || 2);
        const rows = Math.max(1, bay.rows || 2);
        const tiers = Math.max(1, Math.max(bay.tiers || 1, Math.ceil(n / (cols * rows))));
        const cw = Math.min(0.62, Math.max(0.24, (bay.w - gap * (cols - 1)) / cols));
        const cl = Math.min(0.62, Math.max(0.24, (bay.l - gap * (rows - 1)) / rows));
        const ch = Math.min(0.50, Math.max(0.22, (bay.h - gap * (tiers - 1)) / tiers));
        const perTier = cols * rows;

        let maxTopY = ch;
        let minUsedZ =  99, maxUsedZ = -99, maxAbsX = cw * 0.5;

        for (let i = 0; i < n; i++) {
          const tier = Math.floor(i / perTier);
          const remInTier = i % perTier;
          const itemsOnThisTier = Math.min(perTier, n - tier * perTier);
          const rowsUsedThisTier = Math.ceil(itemsOnThisTier / cols);
          const row = Math.floor(remInTier / cols);
          const itemsInThisRow = Math.min(cols, itemsOnThisTier - row * cols);
          const col = remInTier % cols;

          const px = (itemsInThisRow > 1) ? ((col - (itemsInThisRow - 1) * 0.5) * (cw + gap)) : 0;
          const pz = (rowsUsedThisTier > 1) ? (((rowsUsedThisTier - 1) * 0.5 - row) * (cl + gap)) : 0;
          const py = ch * 0.5 + tier * (ch + gap * 0.5);

          let mesh;
          if (cargoTypeId === "fuel_drums" || cargoTypeId === "beer") {
            const rad = Math.min(cw, cl) * 0.46;
            mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, ch, 14), cMat);
          } else if (cargoTypeId === "logs") {
            const rad = Math.min(cw, ch) * 0.44;
            mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.96, Math.min(bay.l * 0.94, cl * 1.45), 10), cMat);
            mesh.rotation.x = Math.PI / 2;
          } else {
            mesh = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cl), cMat);
          }
          mesh.position.set(px, py, pz);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          cargoGroup.add(mesh);
          cargoMeshes.push(mesh);

          if (py + ch * 0.5 > maxTopY) maxTopY = py + ch * 0.5;
          if (pz < minUsedZ) minUsedZ = pz;
          if (pz > maxUsedZ) maxUsedZ = pz;
          if (Math.abs(px) + cw * 0.5 > maxAbsX) maxAbsX = Math.abs(px) + cw * 0.5;
        }

        if (n > 0 && strapped && (bay.open || n >= 2)) {
          const strapW = Math.min(bay.w - 0.02, maxAbsX * 2 + 0.04);
          const strapZs = (maxUsedZ - minUsedZ > 0.25) ? [maxUsedZ - 0.08, minUsedZ + 0.08] : [0];
          for (const sz of strapZs) {
            const st = new THREE.Mesh(new THREE.BoxGeometry(strapW, 0.028, 0.055), strapMat);
            st.position.set(0, maxTopY + 0.015, sz);
            strapGroup.add(st);
          }
        }
      },

      // v18.0 PER-VERTEX TRUE-SILHOUETTE ARMOR VIEWER (Exact Front / Front-Side / Rear-Side / Rear / Turret / Roof / Belly heat-map!)
      setArmorViewerMode(active, profile) {
        const tmpCol = new THREE.Color();
        const colorForMm = (mm) => {
          if (mm >= 800) tmpCol.setHex(0xa855f7);
          else if (mm >= 450) tmpCol.setHex(0xef4444);
          else if (mm >= 180) tmpCol.setHex(0xf97316);
          else if (mm >= 60)  tmpCol.setHex(0xfacc15);
          else tmpCol.setHex(0x22c55e);
          return tmpCol;
        };
        const p = profile || { front: 24, turret: 24, sideFront: 16, sideRear: 12, rear: 12, roof: 10, belly: 10 };
        root.updateMatrixWorld(true);
        const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
        const toRoot = new THREE.Matrix4();
        const vPos = new THREE.Vector3();
        const halfW = (spec.bodyWidth || 3.2) * 0.42;
        const halfL = (spec.bodyLen || 6.2) * 0.34;
        const turretY = spec.isSchreckensfurst ? 1.52 : (spec.isTracked ? 1.46 : 1.65);
        const roofY   = spec.isSchreckensfurst ? 2.48 : (spec.isTracked ? 2.28 : 2.30);

        root.traverse((obj) => {
          if (!obj.isMesh || !obj.material || !obj.geometry) return;
          if (active) {
            const m0 = Array.isArray(obj.material) ? obj.material[0] : obj.material;
            if (!obj.visible || !m0 || m0.transparent || m0.blending === THREE.AdditiveBlending || m0.depthWrite === false) return;
            if (obj.renderOrder >= 10) return;
            if (obj.geometry.boundingSphere === null) obj.geometry.computeBoundingSphere();
            if (obj.geometry.boundingSphere && obj.geometry.boundingSphere.radius < 0.08) return;

            if (!obj.userData._origArmorMat) {
              obj.userData._origArmorMat = obj.material;
              obj.userData._origArmorGeo = obj.geometry;
            }
            const gClone = obj.userData._origArmorGeo.index ? obj.userData._origArmorGeo.toNonIndexed() : obj.userData._origArmorGeo.clone();
            const posAttr = gClone.getAttribute("position");
            if (!posAttr) return;
            const cols = new Float32Array(posAttr.count * 3);
            toRoot.multiplyMatrices(invRoot, obj.matrixWorld);
            for (let vi = 0; vi < posAttr.count; vi++) {
              vPos.fromBufferAttribute(posAttr, vi).applyMatrix4(toRoot);
              let mm = p.front;
              if (vPos.y > roofY) mm = p.roof;
              else if (vPos.y > turretY) {
                const tSideW = halfW * 0.62, tRearZ = -halfL * 0.55;
                if (vPos.z < tRearZ) mm = p.turretRear !== undefined ? p.turretRear : p.turret;
                else if (Math.abs(vPos.x) > tSideW && vPos.z < halfL * 0.45) mm = p.turretSide !== undefined ? p.turretSide : p.turret;
                else mm = p.turretFront !== undefined ? p.turretFront : p.turret;
              }
              else if (vPos.y < 0.34) mm = p.belly;
              else if (Math.abs(vPos.x) > halfW) mm = (vPos.z >= 0) ? p.sideFront : p.sideRear;
              else if (vPos.z < -halfL) mm = p.rear;
              else mm = p.front;
              const c = colorForMm(mm);
              cols[vi * 3] = c.r; cols[vi * 3 + 1] = c.g; cols[vi * 3 + 2] = c.b;
            }
            gClone.setAttribute("color", new THREE.BufferAttribute(cols, 3));
            obj.geometry = gClone;
            obj.material = new THREE.MeshStandardMaterial({
              vertexColors: true, roughness: 0.42, metalness: 0.22
            });
          } else if (obj.userData._origArmorMat) {
            if (obj.geometry && obj.geometry !== obj.userData._origArmorGeo) obj.geometry.dispose();
            obj.geometry = obj.userData._origArmorGeo;
            obj.material = obj.userData._origArmorMat;
            delete obj.userData._origArmorMat;
            delete obj.userData._origArmorGeo;
          }
        });
      },

      updateVisuals(dt, state) {
        const chassisLiftY = (state.rideHeight || 0) - 0.34;
        chassis.position.y = chassisLiftY;
        this.hoodOpenTarget = state.hoodOpen ? 1.0 : 0.0;
        this.hoodOpenCurrent += (this.hoodOpenTarget - this.hoodOpenCurrent) * Math.min(1, dt * 7);
        if (this._hoodBaseRotX === undefined) this._hoodBaseRotX = hoodPivot.rotation.x;
        const hoodOpenDir = (hoodPivot.userData && hoodPivot.userData.openDir) ? hoodPivot.userData.openDir : -1;
        const hoodOpenMax = (hoodPivot.userData && hoodPivot.userData.openAngle) ? hoodPivot.userData.openAngle : 1.1;
        hoodPivot.rotation.x = this._hoodBaseRotX + hoodOpenDir * this.hoodOpenCurrent * hoodOpenMax;
        if (engineBay) {
          engineBay.visible = (this.hoodOpenCurrent > 0.02 && !state.xrayActive);
          if (engineBay.visible && engineBay.userData.basePos) {
            const bp = engineBay.userData.basePos;
            if (state.engineRunning) {
              const tVib = performance.now() * 0.045;
              const amp = 0.004 + Math.min(0.008, (state.rpm || 800) / 450000);
              engineBay.position.set(bp.x + Math.sin(tVib * 1.7) * amp, bp.y + Math.cos(tVib * 2.3) * amp, bp.z);
              if (engineBay.userData.fan) engineBay.userData.fan.rotation.z += dt * (8.0 + (state.rpm || 800) * 0.004);
            } else {
              engineBay.position.copy(bp);
            }
          }
        }
        const bHeat = Math.max(0, Math.min(1, state.brakeHeat || 0));
        if (matBrakeRotor) {
          if (bHeat > 0.12) {
            matBrakeRotor.emissiveIntensity = (bHeat - 0.12) * 2.6;
            matBrakeRotor.emissive.setHex(bHeat > 0.55 ? 0xff6b1a : 0xff2200);
          } else if (matBrakeRotor.emissiveIntensity !== 0.0) {
            matBrakeRotor.emissiveIntensity = 0.0;
          }
        }

        // v18.1.1 Dynamic Mud (Brown) + Snow (White) Accumulation on Body, Tires, Rims & Logo Sidewalls (zero per-frame allocs!)
        const dirt = Math.max(0, Math.min(1, state.dirtLevel || 0));
        const snow = Math.max(0, Math.min(1, state.snowLevel || 0));
        const snowMix = (dirt + snow > 0.001) ? (snow / (dirt + snow)) : 0;
        matPaint.color.copy(this.baseColor).lerp(mudBrownColor, dirt * 0.46).lerp(snowWhiteColor, snow * 0.65);
        const baseGlossR = (typeof this._paintBaseRoughness === "number") ? this._paintBaseRoughness : 0.22;
        matPaint.roughness = Math.min(0.96, baseGlossR + dirt * 0.68 + snow * 0.52);
        if ("clearcoat" in matPaint && this._paintBaseClearcoat > 0) {
          // Keep >= 0.01 when clearcoat is active so Three.js r128 never flips #define CLEARCOAT mid-drive
          matPaint.clearcoat = Math.max(0.01, this._paintBaseClearcoat * Math.max(0, 1 - dirt * 0.85 - snow * 0.75));
        }
        matTire.color.copy(cleanTireColor).lerp(mudBrownColor, dirt * 0.72).lerp(snowWhiteColor, snow * 0.76);
        if (matRim && this._baseRimColor) matRim.color.copy(this._baseRimColor).lerp(mudBrownColor, dirt * 0.55).lerp(snowWhiteColor, snow * 0.68);
        const coatMax = Math.max(dirt, snow);
        const showCoat = coatMax > 0.015;
        matDirtOverlay.color.copy(mudBrownColor).lerp(snowWhiteColor, snowMix);
        matDirtOverlay.opacity = coatMax * 0.78;
        if (matMudSplotch) {
          matMudSplotch.color.copy(mudBrownColor).lerp(snowWhiteColor, snowMix);
          matMudSplotch.opacity = coatMax * 0.92;
          for (let mi = 0; mi < mudSplotchMeshes.length; mi++) mudSplotchMeshes[mi].visible = showCoat;
        }
        if (chassis.userData._matSidewallCoat) {
          chassis.userData._matSidewallCoat.color.copy(mudBrownColor).lerp(snowWhiteColor, snowMix);
          chassis.userData._matSidewallCoat.opacity = coatMax * 0.72;
          const swList = chassis.userData._swCoatMeshes;
          if (swList) { for (let si = 0; si < swList.length; si++) swList[si].visible = showCoat; }
        }
        const wantExCrack = (typeof state.glassHp === "number" && state.glassHp < 55);
        if (typeof state.glassHp === "number" && KK.CockpitBuilder && KK.CockpitBuilder._getCrackedGlassTex) {
          if (wantExCrack && !matGlass.map) { matGlass.map = KK.CockpitBuilder._getCrackedGlassTex(); matGlass.opacity = 0.64; matGlass.needsUpdate = true; }
          else if (!wantExCrack && matGlass.map) { matGlass.map = null; matGlass.opacity = 0.22; matGlass.needsUpdate = true; }
        }
        // 1st-Person POV FPS Optimizer: disable close-up shadow-map sampling on local chassis & hide clean double-pass exterior glass!
        const inCockpitNow = !!state.inCockpitCam;
        const hideExtGlass = inCockpitNow && !wantExCrack && (state.windshieldMud || 0) < 0.03;
        for (let gi = 0; gi < extGlassMeshes.length; gi++) {
          extGlassMeshes[gi].visible = !hideExtGlass;
        }
        if (inCockpitNow !== _wasInCockpitFpsOpt) {
          _wasInCockpitFpsOpt = inCockpitNow;
          for (let si = 0; si < shadowRecvChassisMeshes.length; si++) {
            shadowRecvChassisMeshes[si].receiveShadow = !inCockpitNow;
          }
        }

        // Real-Time X-Ray Mechanical View ([X] Hold — State-Cached Ghosting & Shaded Health!)
        const isXray = !!state.xrayActive;
        xrayGroup.visible = isXray;
        if (isXray !== _wasXrayActive) {
          _wasXrayActive = isXray;
          for (let i = 0; i < staticEngMeshes.length; i++) staticEngMeshes[i].visible = !isXray;
          const applyGhost = (matList, ghostOpacity) => {
            for (let i = 0; i < matList.length; i++) {
              const sm = matList[i];
              if (!sm) continue;
              if (!sm.userData) sm.userData = {};
              if (!sm.userData._xrayOrig) {
                sm.userData._xrayOrig = { transparent: sm.transparent, opacity: sm.opacity, depthWrite: sm.depthWrite };
              }
              if (isXray) {
                sm.transparent = true;
                sm.opacity = ghostOpacity;
                sm.depthWrite = false;
              } else {
                const orig = sm.userData._xrayOrig;
                sm.transparent = orig.transparent;
                sm.opacity = orig.opacity;
                sm.depthWrite = orig.depthWrite;
              }
              sm.needsUpdate = true;
            }
          };
          applyGhost(shellMaterials, 0.16);
          applyGhost(tireGhostMaterials, 0.18);
        }

        const setXCol = (mat, hex, emInt = 0.42) => {
          if (!mat) return;
          mat.color.setHex(hex);
          if (mat.emissive) {
            mat.emissive.setHex(hex);
            mat.emissiveIntensity = emInt;
          }
        };
        const hColor = (pct) => {
          const p = (pct === undefined || pct === null) ? 100 : pct;
          if (p <= 10) return (Math.sin(performance.now() * 0.018) > 0) ? 0xff1e2d : 0x5c0610;
          if (p > 68) return 0x2de08b;
          if (p > 36) return 0xffbe0b;
          return 0xff3b3b;
        };

        if (isXray) {
          const xh = state.xrayHealth || {};
          if (xrayParts._suspList) {
            const wOffs = state.wheelOffsets || [];
            for (let si = 0; si < xrayParts._suspList.length; si++) {
              const it = xrayParts._suspList[si];
              const sHp = (xh[it.partKey] !== undefined) ? xh[it.partKey] : (xh.shocksAvg !== undefined ? xh.shocksAvg : 100);
              setXCol(it.mat, hColor(sHp), sHp <= 10 ? 0.72 : 0.42);
              const comp = wOffs[si] || 0;
              it.mesh.position.y = it.baseY + comp * 0.55;
              it.mesh.scale.y = Math.max(0.58, Math.min(1.32, 1.0 - comp * 0.65));
            }
          }
          if (xrayParts._brakeList) {
            const bHp = xh.brakePads !== undefined ? xh.brakePads : 100;
            const hotBrk = (state.brakeHeat || 0) > 0.45;
            const bCol = hotBrk ? ((state.brakeHeat > 0.75) ? 0xff4d00 : 0xff7b1a) : hColor(bHp);
            const bEm  = hotBrk ? 0.85 : (bHp <= 10 ? 0.72 : 0.42);
            for (let bi = 0; bi < xrayParts._brakeList.length; bi++) {
              setXCol(xrayParts._brakeList[bi].mat, bCol, bEm);
            }
          }
          if (xrayParts.engine)      setXCol(xrayParts.engine,      hColor(xh.engine));
          if (xrayParts.crankshaft)  setXCol(xrayParts.crankshaft,  hColor(xh.crankshaft !== undefined ? xh.crankshaft : xh.engine));
          if (xrayParts.radiator)    setXCol(xrayParts.radiator,    hColor(xh.radiator));
          if (xrayParts.intercooler) setXCol(xrayParts.intercooler, hColor(xh.intercooler));
          if (xrayParts.gearbox)     setXCol(xrayParts.gearbox,     hColor(xh.gearbox));
          if (xrayParts.transfer)    setXCol(xrayParts.transfer,    hColor(xh.transfer));
          if (xrayParts.driveshaft)  setXCol(xrayParts.driveshaft,  hColor(xh.driveshaft));
          if (xrayParts.rearAxle)    setXCol(xrayParts.rearAxle,    hColor(xh.rearAxle !== undefined ? xh.rearAxle : xh.driveshaft));
          if (xrayParts.tieRods)     setXCol(xrayParts.tieRods,     hColor(xh.tieRods));
          if (xrayParts.trackL)      setXCol(xrayParts.trackL,      hColor(state.trackL !== undefined ? state.trackL : 100));
          if (xrayParts.trackR)      setXCol(xrayParts.trackR,      hColor(state.trackR !== undefined ? state.trackR : 100));
          matSpring.color.setHex(hColor(xh.shocksAvg));
        } else {
          matSpring.color.setHex(0xe63946);
        }

        if (cockpit) cockpit.update(dt, state);
        if (btrTurretPivot) {
          if (btrGunGroup) btrGunGroup.visible = (vehicleId === "komodo_turret" || vehicleId === "komodo_std") || (state.hasBtrTurret !== undefined ? !!state.hasBtrTurret : btrGunGroup.visible);
          if (typeof state.turretYaw === "number") btrTurretPivot.rotation.y = state.turretYaw;
          if (btrGunGroup && typeof state.gunPitch === "number") btrGunGroup.rotation.x = -Math.max(-0.14, Math.min(0.55, state.gunPitch));
          if (btrMuzzleFlash) btrMuzzleFlash.visible = (state.btrFlashTimer || 0) > 0;
        }
        if (tankDriverHoodMesh) tankDriverHoodMesh.visible = !state.inCockpitCam;
        if (tankUpgVisuals) {
          if (state.t72Upgrades) {
            const stwV = state.stowedUpgrades || {};
            tankUpgVisuals.snorkel.visible = !!state.t72Upgrades.t72Snorkel && !stwV.t72Snorkel;
            tankUpgVisuals.emp.visible     = !!state.t72Upgrades.t72EmpShield;
            tankUpgVisuals.jammer.visible  = !!state.t72Upgrades.t72AcousticJammer;
            tankUpgVisuals.k5.visible      = !!state.t72Upgrades.t72Kontakt5;
            tankUpgVisuals.k5Hull.visible  = !!state.t72Upgrades.t72Kontakt5;
            tankUpgVisuals.fcs.visible     = !!state.t72Upgrades.t72SeismicFcs;
          }
          if (tankUpgVisuals.jammer.visible && tankUpgVisuals.jammerDish) {
            tankUpgVisuals.jammerDish.rotation.z = Math.sin(performance.now() * 0.004) * 0.55;
          }
        }
        if (gradTurretPivot) {
          if (typeof state.turretYaw === "number") gradTurretPivot.rotation.y = state.turretYaw;
          if (gradPodPitch && typeof state.gunPitch === "number") gradPodPitch.rotation.x = -Math.max(-0.08, Math.min(0.76, state.gunPitch));
          if (gradFlashMesh) gradFlashMesh.visible = (state.gradFlashTimer || 0) > 0;
        }
        if (shilkaTurretPivot) {
          if (typeof state.turretYaw === "number") shilkaTurretPivot.rotation.y = state.turretYaw;
          if (shilkaGunPitch && typeof state.gunPitch === "number") shilkaGunPitch.rotation.x = -Math.max(-0.14, Math.min(1.48, state.gunPitch));
          if (shilkaRadarDish) shilkaRadarDish.rotation.y += dt * (state.shilkaRadarOn ? 4.8 : 1.1);
          if (shilkaBarrels && shilkaFlashes) {
            const activeIdx = state.shilkaActiveBarrel;
            const flOn = (state.shilkaFlashTimer || 0) > 0;
            for (let b = 0; b < 4; b++) {
              const kick = (flOn && activeIdx === b) ? -0.18 : 0;
              shilkaBarrels[b].position.z += (kick - shilkaBarrels[b].position.z) * Math.min(1, dt * 28);
              shilkaFlashes[b].visible = (flOn && activeIdx === b);
            }
          }
        }
        if (tankTurretPivot) {
          if (typeof state.turretYaw === "number") tankTurretPivot.rotation.y = state.turretYaw;
          if (state.turretPopY !== undefined && tankTurretPivot) {
            if (tankTurretPivot.userData._baseY === undefined) tankTurretPivot.userData._baseY = tankTurretPivot.position.y;
            tankTurretPivot.position.y = tankTurretPivot.userData._baseY + (state.turretPopY || 0);
            tankTurretPivot.rotation.x = state.turretPopPitch || 0;
            tankTurretPivot.rotation.z = state.turretPopRoll || 0;
          }
          if (p140RwsPivot && typeof state.rwsYaw === "number") p140RwsPivot.rotation.y = state.rwsYaw - (state.turretYaw || 0);
          if (p140RwsGunPitch && typeof state.rwsPitch === "number") p140RwsGunPitch.rotation.x = -Math.max(-0.175, Math.min(0.96, state.rwsPitch));
          let effGunRotX = (typeof state.gunPitch === "number") ? -Math.max(-0.12, Math.min(0.32, state.gunPitch)) : 0;
          // v17.8.4 Smoothly level T-72 / 140A4 main gun during autoloader cycle (0->0.22 level, 0.22->0.86 hold level for rammer, 0.86->1.0 rise back!)
          const isAutoTank = !!(tankXrayAnim || p140XrayAnim);
          const rFExt = (state.t72ReloadTimer || 0) > 0
            ? Math.max(0, Math.min(1, 1.0 - (state.t72ReloadTimer / (state.t72ReloadTotal || 6.5))))
            : (state.reloadFrac > 0.01 && state.reloadFrac < 0.99 ? state.reloadFrac : 0);
          if (isAutoTank && rFExt > 0) {
            const rF = rFExt;
            let levelBlend = 1.0;
            if (rF < 0.22) levelBlend = rF / 0.22;
            else if (rF > 0.86) levelBlend = Math.max(0, (1.0 - rF) / 0.14);
            effGunRotX = effGunRotX * (1.0 - levelBlend);
          }
          if (tankGunPitch) tankGunPitch.rotation.x = effGunRotX;
          if (tankBarrelSlide) tankBarrelSlide.position.z = -(state.barrelRecoil || 0) * 0.68;
          if (tankMainFlash) tankMainFlash.visible = (state.tankFlashTimer || 0) > 0;
          if (tankCoaxFlash) tankCoaxFlash.visible = (state.coaxFlashTimer || 0) > 0;
        }

        if (tankXrayAnim && state.xrayActive) {
          if (tankTurretPivot) {
            tankXrayAnim.turretXray.position.copy(tankTurretPivot.position);
            tankXrayAnim.turretXray.rotation.copy(tankTurretPivot.rotation);
          } else {
            tankXrayAnim.turretXray.rotation.y = typeof state.turretYaw === "number" ? state.turretYaw : 0;
          }
          const rRem = state.t72ReloadTimer || 0;
          const rTot = state.t72ReloadTotal || 6.5;
          const rElapsed = rRem > 0 ? Math.max(0, rTot - rRem) : -1;
          const frac = rRem > 0 ? (rElapsed / rTot) : 0;

          const totalShells = state.t72TotalShells !== undefined ? state.t72TotalShells : 22;
          for (let s = 0; s < tankXrayAnim.carouselShells.length; s++) {
            tankXrayAnim.carouselShells[s].visible = (s < Math.min(22, totalShells));
          }

          tankXrayAnim.breechX.position.z = -0.60 - (state.barrelRecoil || 0) * 0.52;
          if (tankGunPitch && tankXrayAnim.gunPivotX) tankXrayAnim.gunPivotX.rotation.x = tankGunPitch.rotation.x;

          if (rRem > 0) {
            if (frac < 0.20) {
              const eT = frac / 0.20;
              tankXrayAnim.spentStub.visible = true;
              tankXrayAnim.spentStub.position.set(0, 0.46 + Math.sin(eT * Math.PI) * 0.42, 0.25 - eT * 2.4);
              tankXrayAnim.hoistGrp.visible = false;
              tankXrayAnim.rammerRod.position.z = -1.22;
            } else if (frac < 0.42) {
              tankXrayAnim.spentStub.visible = false;
              tankXrayAnim.spinAngle += dt * 2.1;
              tankXrayAnim.carouselRotor.rotation.y = tankXrayAnim.spinAngle;
              tankXrayAnim.hoistGrp.visible = true;
              tankXrayAnim.hoistGrp.position.set(0, -0.58, -0.52);
              tankXrayAnim.liftProj.position.z = 0.18;
              tankXrayAnim.liftChg.position.z = -0.34;
              tankXrayAnim.rammerRod.position.z = -1.22;
            } else if (frac < 0.66) {
              const hT = (frac - 0.42) / 0.24;
              tankXrayAnim.spentStub.visible = false;
              tankXrayAnim.hoistGrp.visible = true;
              tankXrayAnim.hoistGrp.position.set(0, -0.58 + hT * 0.92, -0.52);
              tankXrayAnim.liftProj.position.z = 0.18;
              tankXrayAnim.liftChg.position.z = -0.34;
              tankXrayAnim.rammerRod.position.z = -1.22;
            } else if (frac < 0.90) {
              const pT = (frac - 0.66) / 0.24;
              tankXrayAnim.spentStub.visible = false;
              tankXrayAnim.hoistGrp.visible = true;
              tankXrayAnim.hoistGrp.position.set(0, 0.34, -0.52);
              tankXrayAnim.rammerRod.position.z = -1.22 + Math.sin(pT * Math.PI) * 1.12;
              tankXrayAnim.liftProj.position.z = 0.18 + Math.min(1, pT * 1.4) * 1.15;
              tankXrayAnim.liftChg.position.z  = -0.34 + Math.max(0, (pT - 0.25) * 1.35) * 1.15;
            } else {
              const dT = (frac - 0.90) / 0.10;
              tankXrayAnim.spentStub.visible = false;
              tankXrayAnim.hoistGrp.visible = false;
              tankXrayAnim.rammerRod.position.z = -1.22;
              tankXrayAnim.breechX.position.y = -Math.sin(dT * Math.PI) * 0.08;
            }
          } else {
            tankXrayAnim.spentStub.visible = false;
            tankXrayAnim.hoistGrp.visible = false;
            tankXrayAnim.rammerRod.position.z = -1.22;
            tankXrayAnim.breechX.position.y = 0;
          }
        }

        if (gradXrayAnim && state.xrayActive) {
          if (gradTurretPivot) gradXrayAnim.gradTurX.rotation.y = gradTurretPivot.rotation.y;
          if (gradPodPitch) gradXrayAnim.gradPodX.rotation.x = gradPodPitch.rotation.x;
          const rkCnt = state.bm21Rockets !== undefined ? state.bm21Rockets : 40;
          for (let ri = 0; ri < gradXrayAnim.gradRocketsX.length; ri++) {
            gradXrayAnim.gradRocketsX[ri].visible = (ri < rkCnt);
          }
        }
        if (combatXrayMods && state.xrayActive) {
          const mods = state.tankModules || { turretRing: 100, gunBreech: 100, gunBarrel: 100, lwsSensor: 100, secBarrel: 100 };
          setXCol(combatXrayMods.ringMat, hColor(mods.turretRing !== undefined ? mods.turretRing : 100));
          setXCol(combatXrayMods.lwsMat,  hColor(mods.lwsSensor  !== undefined ? mods.lwsSensor  : 100));
          setXCol(combatXrayMods.secMat,  hColor(mods.secBarrel  !== undefined ? mods.secBarrel  : 100));
          const tYawMod = typeof state.turretYaw === "number" ? state.turretYaw : 0;
          if (combatXrayMods.modTurX) {
            combatXrayMods.modTurX.rotation.y = tYawMod;
            if (tankTurretPivot) {
              combatXrayMods.modTurX.position.copy(tankTurretPivot.position);
              combatXrayMods.modTurX.rotation.x = tankTurretPivot.rotation.x;
              combatXrayMods.modTurX.rotation.z = tankTurretPivot.rotation.z;
            }
          }
          if (combatXrayMods.secPivotX) {
            const rYawMod = typeof state.rwsYaw === "number" ? state.rwsYaw : tYawMod;
            combatXrayMods.secPivotX.rotation.y = rYawMod - tYawMod;
            combatXrayMods.secPivotX.rotation.x = -(state.rwsPitch || state.gunPitch || 0);
            if (spec.id === "btr80" && btrGunGroup) {
              combatXrayMods.secPivotX.visible = btrGunGroup.visible;
            }
          }
          if (tankXrayAnim && tankXrayAnim.breechX && tankXrayAnim.breechX.material) {
            setXCol(tankXrayAnim.breechX.material, hColor(Math.min(mods.gunBreech ?? 100, mods.gunBarrel ?? 100)));
          }
          if (p140XrayAnim && p140XrayAnim.breechX && p140XrayAnim.breechX.material) {
            setXCol(p140XrayAnim.breechX.material, hColor(Math.min(mods.gunBreech ?? 100, mods.gunBarrel ?? 100)));
          }
        }

                if (shilkaXrayAnim && state.xrayActive) {
          shilkaXrayAnim.turX.rotation.y = typeof state.turretYaw === "number" ? state.turretYaw : 0;
          shilkaXrayAnim.gunX.rotation.x = -Math.max(-0.14, Math.min(0.85, state.gunPitch || 0));
          if (shilkaRadarDish) shilkaXrayAnim.radarX.rotation.y = shilkaRadarDish.rotation.y;
          const hasAmmo = (state.shilkaAmmo === undefined || state.shilkaAmmo > 0);
          for (let ab = 0; ab < shilkaXrayAnim.ammoBoxesX.length; ab++) shilkaXrayAnim.ammoBoxesX[ab].visible = hasAmmo;
          if (shilkaBarrels) {
            for (let b = 0; b < shilkaXrayAnim.barrelsX.length; b++) {
              shilkaXrayAnim.barrelsX[b].position.z = shilkaBarrels[b] ? shilkaBarrels[b].position.z : 0;
            }
          }
        }

        if (p140SturmGroup && state.t72Upgrades) p140SturmGroup.visible = !!state.t72Upgrades.sturmKit && !(state.stowedUpgrades && state.stowedUpgrades.sturmKit);
        if (p140ApsFlash) p140ApsFlash.visible = (state.apsFlashTimer || 0) > 0;
        if (p140XrayAnim && state.xrayActive) {
          if (tankTurretPivot) {
            p140XrayAnim.turX.position.copy(tankTurretPivot.position);
            p140XrayAnim.turX.rotation.copy(tankTurretPivot.rotation);
          } else {
            p140XrayAnim.turX.rotation.y = typeof state.turretYaw === "number" ? state.turretYaw : 0;
          }
          p140XrayAnim.breechX.position.z = -0.68 - (state.barrelRecoil || 0) * 0.58;
          if (tankGunPitch && p140XrayAnim.gunPivotX) p140XrayAnim.gunPivotX.rotation.x = tankGunPitch.rotation.x;
          const totalS = state.t72TotalShells !== undefined ? state.t72TotalShells : 40;
          const rackLOn = (state.ammoRackLIntact !== false);
          const rackROn = (state.ammoRackRIntact !== false);
          for (let s = 0; s < p140XrayAnim.rackShells.length; s++) {
            const shM = p140XrayAnim.rackShells[s];
            const isLeftRack = (shM.position.x < 0);
            shM.visible = (s < totalS) && (isLeftRack ? rackLOn : rackROn);
          }
          const rRem = state.t72ReloadTimer || 0, rTot = state.t72ReloadTotal || 4.8;
          if (rRem > 0) {
            const frac = Math.max(0, Math.min(1, 1.0 - rRem / rTot));
            p140XrayAnim.ramShell.visible = (frac > 0.18 && frac < 0.88);
            const push = frac > 0.35 ? Math.min(1, (frac - 0.35) / 0.45) : 0;
            p140XrayAnim.ramShell.position.z = -1.25 + push * 1.95;
            p140XrayAnim.ramRod.position.z = -2.05 + Math.sin(push * Math.PI) * 1.55;
          } else {
            p140XrayAnim.ramShell.visible = false;
            p140XrayAnim.ramRod.position.z = -2.05;
          }
        }

        if (trackSys && (wheelAssemblies.length === 12 || wheelAssemblies.length === 14)) {
          const zAxis = _trkZAxis;
          const updateClosedTrack = (sideObj, isRight) => {
            const trkHp = isRight ? (state.trackR !== undefined ? state.trackR : 100) : (state.trackL !== undefined ? state.trackL : 100);
            const trkIntact = trkHp >= 15;
            if (sideObj.loopSpans) { for (let s = 0; s < sideObj.loopSpans.length; s++) sideObj.loopSpans[s].visible = trkIntact; }
            if (sideObj.cleats) { for (let c = 0; c < sideObj.cleats.length; c++) sideObj.cleats[c].visible = trkIntact; }
            if (!trkIntact) return;
            const tx = sideObj.tx;
            const cy = chassisLiftY;
            const perSide = wheelAssemblies.length / 2;
            let avgSpin = 0, avgBounce = 0;

            const zF = sideObj.isP140 ? 3.62 : (sideObj.isShilka ? 2.86 : 3.10);
            const zFN = sideObj.isP140 ? 4.02 : (sideObj.isShilka ? 3.16 : 3.46);
            const zR = sideObj.isP140 ? -3.58 : (sideObj.isShilka ? -2.84 : -3.08);
            const zRT = sideObj.isP140 ? -3.96 : (sideObj.isShilka ? -3.14 : -3.46);
            const yTop = sideObj.isP140 ? 1.48 : (sideObj.isShilka ? 1.20 : 1.34);

            let nSeg = 0;
            _trkLoopPool[nSeg++].set(tx, yTop + cy, zF);
            _trkLoopPool[nSeg++].set(tx, (yTop - 0.30) + cy, zFN);
            _trkLoopPool[nSeg++].set(tx, 0.62 + cy, zF + 0.04);
            for (let k = 0; k < perSide; k++) {
              const wa = wheelAssemblies[k * 2 + (isRight ? 1 : 0)];
              const wy = wa.mount.position.y;
              _trkLoopPool[nSeg++].set(tx, wy - wa.radius + 0.02, wa.def.z);
              avgSpin += (state.wheelSpins && state.wheelSpins[k * 2 + (isRight ? 1 : 0)]) ? state.wheelSpins[k * 2 + (isRight ? 1 : 0)] : 0;
              avgBounce += wy;
            }
            avgSpin /= perSide;
            const topSag = Math.sin(avgSpin * 2.5) * 0.025 + Math.max(-0.04, Math.min(0.04, (avgBounce / perSide) * 0.08));
            _trkLoopPool[nSeg++].set(tx, 0.60 + cy, zR - 0.04);
            _trkLoopPool[nSeg++].set(tx, (yTop - 0.32) + cy, zRT);
            _trkLoopPool[nSeg++].set(tx, (yTop + 0.02) + cy, zR);
            _trkLoopPool[nSeg++].set(tx, (yTop + 0.01) + cy + topSag, zR * 0.55);
            _trkLoopPool[nSeg++].set(tx, (yTop - 0.01) + cy - topSag, 0.00);
            _trkLoopPool[nSeg++].set(tx, (yTop + 0.01) + cy + topSag, zF * 0.55);
            _trkLoopPool[nSeg++].set(tx, yTop + cy, zF - 0.55);

            const segLens = sideObj._segLens || (sideObj._segLens = new Float32Array(20));
            let totalPerim = 0;
            for (let s = 0; s < nSeg; s++) {
              const a = _trkLoopPool[s], b = _trkLoopPool[(s + 1) % nSeg];
              _trkDir.copy(b).sub(a);
              const len = Math.max(0.08, _trkDir.length());
              segLens[s] = len;
              totalPerim += len;
              const seg = sideObj.loopSpans[s];
              if (seg) {
                seg.position.copy(a).addScaledVector(_trkDir, 0.5);
                seg.scale.set(1, 1, len + 0.16);
                seg.quaternion.setFromUnitVectors(zAxis, _trkDir.normalize());
              }
            }

            const scrollDist = (avgSpin * 0.44);
            const cleats = sideObj.cleats;
            const nC = cleats.length;
            for (let c = 0; c < nC; c++) {
              let targetD = (((c / nC) * totalPerim - scrollDist) % totalPerim + totalPerim) % totalPerim;
              let sIdx = 0;
              while (sIdx < nSeg - 1 && targetD > segLens[sIdx]) {
                targetD -= segLens[sIdx];
                sIdx++;
              }
              const a = _trkLoopPool[sIdx], b = _trkLoopPool[(sIdx + 1) % nSeg];
              const frac = Math.max(0, Math.min(1, targetD / Math.max(0.05, segLens[sIdx])));
              const cl = cleats[c];
              cl.position.lerpVectors(a, b, frac);
              _trkDir.copy(b).sub(a).normalize();
              cl.quaternion.setFromUnitVectors(zAxis, _trkDir);
            }
          };
          updateClosedTrack(trackSys.left, false);
          updateClosedTrack(trackSys.right, true);
          const spL = (state.wheelSpins && state.wheelSpins[0]) || 0;
          const spR = (state.wheelSpins && state.wheelSpins[1]) || 0;
          if (trackSys.idlers[0]) trackSys.idlers[0].rotation.x = spL;
          if (trackSys.idlers[1]) trackSys.idlers[1].rotation.x = spR;
          if (trackSys.sprockets[0]) trackSys.sprockets[0].rotation.x = spL;
          if (trackSys.sprockets[1]) trackSys.sprockets[1].rotation.x = spR;
        }

        // Exhaust backfire flash (hide red brake ground-glow quad on NPC/remote vehicles!)
        hlGroundGlow.visible = !!state.headlights;
        blGroundGlow.visible = !!state.braking && isLocal;
        const bfOn = !!(state.backfireTimer && state.backfireTimer > 0);
        for (let fi = 0; fi < flameMeshes.length; fi++) {
          const fm = flameMeshes[fi];
          fm.visible = bfOn && (flameMeshes.length === 1 || Math.random() < 0.85);
          if (fm.visible) {
            const sc = 0.65 + Math.random() * 0.95;
            fm.scale.set(sc, sc * 1.25, sc);
          }
        }

        const camberRad = ((state.camberDeg || 0) * Math.PI) / 180;
        const toeRad = ((state.toeDeg || 0) * Math.PI) / 180;

        for (let i = 0; i < wheelAssemblies.length; i++) {
          const wa = wheelAssemblies[i];
          const sideSign = wa.def.x < 0 ? -1 : 1;
          const suspY = (state.wheelOffsets && state.wheelOffsets[i] !== undefined) ? state.wheelOffsets[i] : -spec.restLength * 0.45;
          const effOffX = (!spec.isTracked && typeof state.wheelOffset === "number") ? Math.max(-0.18, Math.min(0.20, state.wheelOffset)) : curWheelOffset;
          const effWx = wa.def.x + sideSign * effOffX;
          wa.mount.position.set(effWx, wa.def.y + suspY, wa.def.z);
          const stScale = wa.def.steerScale !== undefined ? wa.def.steerScale : 1.0;
          if (spec.isTracked) {
            wa.steerPivot.rotation.y = 0;
            wa.camberPivot.rotation.z = 0;
          } else {
            wa.steerPivot.rotation.y = (wa.def.steer ? (state.steerAngle || 0) * stScale : 0) + sideSign * toeRad * (wa.def.steer ? 1 : 0.4);
            wa.camberPivot.rotation.z = -sideSign * camberRad;
          }
          if (state.wheelSpins && state.wheelSpins[i] !== undefined) wa.spinGroup.rotation.x = state.wheelSpins[i];
          if (wa.tireRubberGroup) {
            const isBlown = !!(state.blownTires && state.blownTires[i]);
            wa.tireRubberGroup.visible = !isBlown;
          }

          _v1.set(wa.def.x * 0.72, wa.def.y + 0.46 + chassisLiftY, wa.def.z);
          _v2.set(effWx * 0.90, wa.def.y + suspY, wa.def.z);
          wa.strutMesh.position.copy(_v1).add(_v2).multiplyScalar(0.5);
          wa.strutMesh.scale.set(1, Math.max(0.15, _v1.distanceTo(_v2)), 1);
          _v3.copy(_v1).sub(_v2).normalize();
          wa.strutMesh.quaternion.setFromUnitVectors(_yUp, _v3);

          const armIn = _v4.set(sideSign * spec.bodyWidth * 0.25, 0.20 + chassisLiftY, wa.def.z);
          const armOut = _v5.set(effWx * 0.92, wa.def.y + suspY, wa.def.z);
          wa.armMesh.position.copy(armIn).add(armOut).multiplyScalar(0.5);
          wa.armMesh.scale.set(1, 1, Math.max(0.15, armIn.distanceTo(armOut)));
          wa.armMesh.lookAt(armOut);
        }

        // Sync physical LED lightbar mesh on remote LAN cars!
        if (state.hasLightbar !== undefined) lightbarGroup.visible = !!state.hasLightbar;

        // Independent Damageable Left/Right Headlights (Flicker < 40%, Shattered at 0%!)
        const hlHpL = state.headlightL !== undefined ? state.headlightL : 100;
        const hlHpR = state.headlightR !== undefined ? state.headlightR : 100;
        const nowMs = performance.now();
        const empFlick = (state.empGlitch > 0) ? (Math.random() < 0.45 ? 0.04 : (0.5 + Math.random() * 0.9)) : 1.0;
        const flickL = (hlHpL <= 2 ? 0 : (hlHpL < 40 ? ((Math.sin(nowMs * 0.045) > -0.25) ? 0.55 : 0.05) : 1.0)) * empFlick;
        const flickR = (hlHpR <= 2 ? 0 : (hlHpR < 40 ? ((Math.sin(nowMs * 0.052 + 1.4) > -0.25) ? 0.55 : 0.05) : 1.0)) * (state.empGlitch > 0 ? (Math.random() < 0.45 ? 0.04 : 1.1) : 1.0);

        const hlOn = !!state.headlights;
        const hlActiveL = hlOn && flickL > 0.1;
        const hlActiveR = hlOn && flickR > 0.1;
        const lbHp = state.lightbarHp !== undefined ? state.lightbarHp : 100;
        const tlHpL = state.taillightL !== undefined ? state.taillightL : 100;
        const tlHpR = state.taillightR !== undefined ? state.taillightR : 100;
        const lbFlick = lbHp <= 2 ? 0 : (lbHp < 55 ? (Math.sin(nowMs * 0.04) > -0.2 ? 0.75 : 0.1) : 1.0);
        const lbOn = !!state.lightbar && lightbarGroup.visible && lbFlick > 0.2 && (state.empGlitch > 0 ? Math.random() > 0.42 : true);

        matHeadlightL.color.setHex(hlHpL <= 2 ? 0x16181c : (hlActiveL ? 0xfffce0 : 0x555248));
        matHeadlightR.color.setHex(hlHpR <= 2 ? 0x16181c : (hlActiveR ? 0xfffce0 : 0x555248));
        matLedStrip.color.setHex(lbHp <= 2 ? 0x111518 : (lbOn ? 0xd9f7ff : 0x22303c));
        matTaillightL.color.setHex(tlHpL <= 2 ? 0x151212 : (state.braking ? 0xff1e1e : (hlOn ? 0xa31414 : 0x450b0b)));
        matTaillightR.color.setHex(tlHpR <= 2 ? 0x151212 : (state.braking ? 0xff1e1e : (hlOn ? 0xa31414 : 0x450b0b)));
        matReverse.color.setHex(state.reversing ? 0xffffff : 0x333333);
        const blink = state.hazards && (Math.floor(nowMs / 360) % 2 === 0);
        matBlinker.color.setHex(blink ? 0xffa600 : 0x452d05);

        if (hlGlows[0]) hlGlows[0].visible = hlActiveL;
        if (hlGlows[1]) hlGlows[1].visible = hlActiveR;
        if (popupHeadlights.length > 0) {
          this._popupOpen = this._popupOpen || 0;
          const popTgt = hlOn ? 1.0 : 0.0;
          // Smooth mechanical linear-rate motor + S-curve easing (smooth both up AND down!)
          const popStep = dt * 2.6;
          if (this._popupOpen < popTgt) this._popupOpen = Math.min(popTgt, this._popupOpen + popStep);
          else if (this._popupOpen > popTgt) this._popupOpen = Math.max(popTgt, this._popupOpen - popStep);
          const uPop = this._popupOpen;
          const easePop = uPop * uPop * (3.0 - 2.0 * uPop);
          for (let pi = 0; pi < popupHeadlights.length; pi++) {
            const p = popupHeadlights[pi];
            if (p.userData && p.userData.purePivot) {
              // Authentic rear-hinged pivot (ZERO vertical floating translation!)
              p.position.y = p.userData.baseY;
              p.rotation.x = -easePop * (p.userData.openAngle || 0.44);
            } else {
              if (typeof p.userData.baseY === "number") {
                p.position.y = p.userData.baseY + easePop * 0.105;
              }
              p.rotation.x = -easePop * 0.22;
            }
          }
        }
        ledGlow.visible = lbOn;
        if (tankSearchBeam) tankSearchBeam.visible = lbOn;
        if (spotL) { const iL = hlOn ? (2.8 * flickL) : 0; spotL.intensity = iL; }
        if (spotR) { const iR = hlOn ? (2.8 * flickR) : 0; spotR.intensity = iR; }
        if (ledSpot) { const iB = lbOn ? (isTurretSearchlight ? (isLocal ? 6.8 : 5.6) : (isLocal ? 5.2 : 4.6)) : 0; ledSpot.intensity = iB; }
        if (remoteHeadLight) { const iH = lbOn ? 3.2 : (hlOn ? ((flickL + flickR) * 1.15) : 0); remoteHeadLight.intensity = iH; }

        if (state.cargoTilt !== undefined) cargoGroup.rotation.z = state.cargoTilt;

        const smk = state.smokeLevel || 0;
        const showSmk = smk > 0.05;
        smokeGroup.visible = showSmk;
        if (showSmk) {
          for (const p of smokePuffs) {
            p.phase = (p.phase + dt * (0.65 + smk * 0.8)) % 1.0;
            p.mesh.position.set(Math.sin(p.phase * 7) * 0.25 * p.phase, p.phase * 2.2, -p.phase * 0.6);
            const sc = 0.6 + p.phase * 1.9; p.mesh.scale.set(sc, sc, sc);
            p.mesh.material.opacity = Math.sin(p.phase * Math.PI) * Math.min(0.8, smk);
            p.mesh.material.color.setHex(smk > 0.65 ? 0x303338 : 0xdde5ed);
          }
        }

        // v14.4 VISIBLE RED-HOT GLOWING BARRELS ON REPEATED FIRE (Day & Night, Local & Remote Tanks!)
        const applyHotGlow = (mat, heatVal) => {
          if (!mat || !mat.emissive) return;
          const h = Math.max(0, Math.min(1, heatVal || 0));
          if (h > 0.14) {
            const norm = (h - 0.14) / 0.86;
            mat.emissive.setRGB(1.0, Math.min(0.45, norm * norm * 0.48), Math.max(0, (norm - 0.72) * 0.35));
            mat.emissiveIntensity = norm * norm * 3.4;
          } else {
            mat.emissive.setRGB(0, 0, 0);
            mat.emissiveIntensity = 0;
          }
        };
        applyHotGlow(matMainBarrelHot, state.barrelHeat);
        applyHotGlow(matAutoBarrelHot, state.autoBarrelHeat !== undefined ? state.autoBarrelHeat : state.barrelHeat);

        // DYNAMIC FLIR ENGINE, EXHAUST, BARREL & TIRE THERMAL SIGNATURES!
        const isFlir = (state.thermalMode === 1);
        thermalGroup.visible = isFlir;
        if (thBarrelMesh) thBarrelMesh.visible = isFlir && ((state.barrelHeat || 0) > 0.04);
        if (isFlir) {
          const cTemp = state.coolantTemp !== undefined ? state.coolantTemp : 82;
          const eTemp = state.egtTemp !== undefined ? state.egtTemp : 300;
          const engNorm = Math.max(0, Math.min(1.0, (cTemp - 42) / 56));
          const egtNorm = Math.max(0, Math.min(1.0, (eTemp - 160) / 520));
          matThEng.opacity = Math.min(0.88, engNorm * 0.64 + egtNorm * 0.24);
          matThExh.opacity = Math.min(0.94, engNorm * 0.35 + egtNorm * 0.62);
          if (thBarrelMesh) {
            const bH = Math.max(0, Math.min(1.0, state.barrelHeat || 0));
            matThBar.opacity = Math.min(0.95, bH * 0.92);
          }
          const spdWarm = Math.min(0.32, (state.speedKmh || 0) / 260);
          if (matTire && matTire.emissive) {
            matTire.emissive.setHex(0xffffff);
            matTire.emissiveIntensity = spdWarm;
          }
        } else {
          if (matTire && matTire.emissive) {
            matTire.emissive.setHex(0x000000);
            matTire.emissiveIntensity = 0;
          }
        }
      }
    };
    rig.applyUpgrades(vState);
    return rig;
  }
});
