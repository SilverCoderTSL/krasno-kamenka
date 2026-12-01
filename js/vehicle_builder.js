// ============================================================================
// js/vehicle_builder.js (v5) — 9 Sculpted Cars, Dirt & Mud Overlay,
// Headlight Glow Halos (No Ugly Cones!), Exhaust Backfire Flames & Avatars
// ============================================================================
window.KK = window.KK || {};

KK.VehicleBuilder = {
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
      // Mitsubishi Delica L300 Cab-Over Van: 4D56T engine tucked UNDER/BETWEEN front seats (seatZ=1.08, frontWz=1.26)
      engW = 0.52; engH = 0.44; engL = 0.72;
      engZ = 0.76; engY = 0.58;
      radW = Math.min(0.88, bodyWidth * 0.50); radH = 0.38;
      radZ = Math.min(halfLen - 0.30, 1.84); radY = 0.68;
      icW  = Math.min(0.76, bodyWidth * 0.42); icH = 0.18;
      icZ  = Math.min(halfLen - 0.20, radZ + 0.09); icY = 0.49;
      gbZ  = 0.04; gbL = 0.56; tfZ = -0.48; tfL = 0.38;
      dsY  = 0.35; axleY = 0.30; suspBaseY = 0.56;
      smkZ = 1.62; smkY = 1.02;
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
      // High-mount central hexagonal titanium exhausts (Dual on Tempesta V10, Quad on Apocalisse V12 — ALL tips shoot flames!)
      const isV12Ex = (vehicleId === "toroferro_v12");
      const exXs = isV12Ex ? [-0.26, -0.09, 0.09, 0.26] : [-0.22, 0.22];
      const exZ = (isV12Ex ? -2.38 : -2.24) - 0.07;
      for (const ex of exXs) {
        const hexTip = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.22, 6), matTip);
        hexTip.rotation.x = Math.PI / 2;
        hexTip.position.set(ex, 0.62, exZ);
        chassis.add(hexTip);
        tips.push({ x: ex, y: 0.62, z: exZ - 0.16, dir: "rear" });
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
    const railGeo = new THREE.BoxGeometry(0.14, 0.14, spec.bodyLen * 0.86);
    const railL = new THREE.Mesh(railGeo, matMetal); railL.position.set(-spec.bodyWidth * 0.22, 0.21, 0); chassis.add(railL);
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

    if (weaponId === "makarov") {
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
      // ARTICULATED BRASS STRIPPER CLIP + 5 VISIBLE 7.62×54mmR CARTRIDGES (appears during reload!)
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
    const armR = makeLimb(torsoPiv, armW, 0.56, armW + 0.01, matShirt, -shoulderX, 0.56);
    armL.rotation.order = "YXZ";
    armR.rotation.order = "YXZ";
    // Hands
    const handGeo = new THREE.BoxGeometry(armW * 0.9, 0.11, armW * 0.9);
    const handL = new THREE.Mesh(handGeo, matSkin); handL.position.y = -0.58; armL.add(handL);
    const handR = new THREE.Mesh(handGeo, matSkin); handR.position.y = -0.58; armR.add(handR);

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
    const matPack  = new THREE.MeshStandardMaterial({ color: 0x3b4834, roughness: 0.85 });
    const matStrap = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.90 });
    const packBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.16), matPack);
    packBox.position.set(0, 0.36, -0.22); paraPack.add(packBox);
    for (const sx of [-0.13, 0.13]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.26), matStrap);
      strap.position.set(sx, 0.36, -0.02); paraPack.add(strap);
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
      bodyGrp, pelvis, torsoPiv, headPiv, armL, armR, legL, legR,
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
        if (ex.emote && (ex.emoteTimer === undefined || ex.emoteTimer > 0)) {
          const tE = now * 12.0;
          if (ex.emote === "wave") {
            armR.rotation.set(-2.68, 0, 0.35 + Math.sin(tE * 1.6) * 0.42);
            torsoPiv.rotation.z = -0.08 + Math.sin(tE * 0.8) * 0.05;
            headPiv.rotation.z = 0.10;
          } else if (ex.emote === "salute") {
            armR.rotation.set(-2.45, -0.42, -0.28);
            torsoPiv.rotation.x = -0.04;
          } else if (ex.emote === "squat") {
            pelvis.position.y = 0.42;
            legL.rotation.x = -1.08; legR.rotation.x = -1.08;
            armL.rotation.x = -0.55; armR.rotation.x = -0.55;
          } else if (ex.emote === "dance") {
            pelvis.position.y = 0.78 + Math.abs(Math.sin(tE * 1.05)) * 0.20;
            armL.rotation.set(-1.55 + Math.sin(tE * 1.1) * 0.85, 0, -0.35 - Math.cos(tE * 1.1) * 0.30);
            armR.rotation.set(-1.55 - Math.sin(tE * 1.1) * 0.85, 0,  0.35 + Math.cos(tE * 1.1) * 0.30);
            torsoPiv.rotation.y = Math.sin(tE * 1.1) * 0.28;
            torsoPiv.rotation.z = Math.cos(tE * 1.1) * 0.14;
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

    const matPaint = new THREE.MeshStandardMaterial({ color: basePaintColor.clone(), roughness: 0.36, metalness: 0.12 });
    const matTrim = new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.78, metalness: 0.14 });
    const matRubber = new THREE.MeshStandardMaterial({ color: 0x191c20, roughness: 0.94, metalness: 0.04 });
    const matCarbon = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.38, metalness: 0.32 });
    const matGlass = new THREE.MeshLambertMaterial({ color: 0x9cd2f0, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
    const matMetal = new THREE.MeshStandardMaterial({ color: 0x383e45, roughness: 0.62, metalness: 0.52 });
    const matGalv = new THREE.MeshStandardMaterial({ color: 0x8f969e, roughness: 0.52, metalness: 0.48 });
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xdce3eb, roughness: 0.18, metalness: 0.88 });
    const matSpring = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.42, metalness: 0.25 });
    const matTire = new THREE.MeshStandardMaterial({ color: cleanTireColor.clone(), roughness: 0.95, metalness: 0.03, side: THREE.DoubleSide });
    const rimHex = (vehicleId === "nsx_typer") ? 0xf4f6f8 : ((vehicleId === "porsche_dakar") ? 0xa3854c : ((vehicleId === "wrx" || vehicleId === "toroferro_v12") ? 0xd4af37 : ((vehicleId === "gtr_r35" || vehicleId === "gr_gt") ? 0x181c22 : ((vehicleId === "evo" || vehicleId === "fortuner" || vehicleId === "toroferro_v10") ? 0x24282e : ((vehicleId === "humvee" || vehicleId === "btr80" || vehicleId === "maz537") ? 0x454a3d : 0xadb6c0)))));
    const matRim = new THREE.MeshStandardMaterial({ color: rimHex, roughness: 0.28, metalness: 0.72 });
    if (vState && vState.rimColor) matRim.color.set(vState.rimColor);
    const matBrake = new THREE.MeshStandardMaterial({ color: (vehicleId === "nsx_typer" || vehicleId === "gr_gt") ? 0xe01824 : ((vehicleId === "gtr_r35" || vehicleId === "porsche_dakar") ? 0xf4be16 : ((vehicleId === "wrx" || vehicleId === "toroferro_v10") ? 0xe89c1c : (vehicleId === "toroferro_v12" ? 0xa3e635 : 0xc92a2a))), roughness: 0.38, metalness: 0.34 });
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
    if (vehicleId === "uaz452") {
      // v16.2 EPIC REMODEL: Authentic Rounded Soviet UAZ-452 "Bukhanka" Loaf Van!
      plateText = "ARG-700"; roundHL = true; hlY = 0.86; hlZ = 2.21; hlSpread = 0.64;
      const matAmber   = new THREE.MeshStandardMaterial({ color: 0xe88b14, emissive: 0x4a2500, roughness: 0.35 });
      const matCabGlass = new THREE.MeshLambertMaterial({ color: 0x6c9ab8, transparent: true, opacity: 0.30, depthWrite: false, side: THREE.DoubleSide });

      // 1. Rounded Classic Loaf Body Extrusion (Hollow Cabin + Split Windshield!)
      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, -2.14, 2.08, 0.42, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.12));
      s.quadraticCurveTo(2.24, 0.72, 2.18, 1.18);
      s.quadraticCurveTo(2.10, 1.72, 1.82, 1.94);
      s.quadraticCurveTo(0.0, 2.06, -1.96, 1.94);
      s.quadraticCurveTo(-2.18, 1.74, -2.16, 1.18); s.closePath();
      chassis.add(this._extrudeSideProfile(s, 1.90, matPaint, 0.03, 0.035, cockpitCfg));

      // 2. Sculpted Rounded Loaf Nose Valence (Faceted taper!)
      const noseV = [
        [-0.92, 0.44, 2.10], [ 0.92, 0.44, 2.10],
        [-0.84, 0.48, 2.24], [ 0.84, 0.48, 2.24],
        [-0.86, 1.16, 2.21], [ 0.86, 1.16, 2.21],
        [-0.94, 1.16, 2.06], [ 0.94, 1.16, 2.06]
      ];
      const noseF = [[2,3,5,4], [0,2,4,6], [1,7,5,3], [4,5,7,6]];
      chassis.add(this._buildFacetedMesh(noseV, noseF, matPaint, 0.30));

      // Stamped Soviet body-side horizontal beltline & triple corrugated lower ribs!
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.20, 1.38), matRubber);
      skirt.position.set(0, 0.45, 0.03); chassis.add(skirt);
      for (const sx of [-1, 1]) {
        for (const ry of [1.02, 1.14]) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.038, 4.16), ry === 1.14 ? matTrim : matPaint);
          rib.position.set(sx * 0.96, ry, -0.02); chassis.add(rib);
        }
        const sideGutter = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 3.88), matTrim);
        sideGutter.position.set(sx * 0.92, 1.92, -0.06); chassis.add(sideGutter);
      }
      const frontMold = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.05, 0.04), matTrim);
      frontMold.position.set(0, 1.16, 2.22); chassis.add(frontMold);

      // 3. Recessed Rear Cargo Side Windows w/ Rubber Weatherstrip Frames
      for (const wz of [0.22, -0.68, -1.52]) {
        for (const sx of [-1, 1]) {
          const wx = sx * 0.955;
          const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.68), matRubber);
          topBar.position.set(wx, 1.70, wz); chassis.add(topBar);
          const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.68), matRubber);
          botBar.position.set(wx, 1.32, wz); chassis.add(botBar);
          for (const dz of [-0.32, 0.32]) {
            const pBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.04), matRubber);
            pBar.position.set(wx, 1.51, wz + dz); chassis.add(pBar);
          }
          const wg = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.60), matCabGlass);
          wg.position.set(sx * 0.945, 1.51, wz); chassis.add(wg);
        }
      }

      // 4. Iconic Front Fascia: Recessed Round Headlight Buckets, Chrome Bezels, Twin Pill Slots & Emblem!
      for (const sx of [-1, 1]) {
        const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.175, 0.08, 16), matRubber);
        bucket.rotation.x = Math.PI / 2; bucket.position.set(sx * 0.64, 0.86, 2.19); chassis.add(bucket);
        const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.024, 8, 16), matChrome);
        bezel.position.set(sx * 0.64, 0.86, 2.23); chassis.add(bezel);
        const turnSig = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 0.05), matAmber);
        turnSig.position.set(sx * 0.64, 0.64, 2.23); chassis.add(turnSig);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.16), matChrome);
        handle.position.set(sx * 0.965, 1.06, 0.92); chassis.add(handle);
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.03), matRubber);
        flap.position.set(sx * 0.84, 0.26, -1.78); chassis.add(flap);
      }
      for (const gy of [0.94, 0.78]) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.085, 0.06), matRubber);
        slot.position.set(0, gy, 2.22); chassis.add(slot);
        const trimBar = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.02, 0.07), matChrome);
        trimBar.position.set(0, gy, 2.23); chassis.add(trimBar);
      }
      const uazBadge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.065, 0.04), matChrome);
      uazBadge.position.set(0, 1.07, 2.22); chassis.add(uazBadge);

      // 5. Split Heavy-Gauge Steel Front Bumper w/ Tow Shackles + Rear Bumper
      for (const sx of [-1, 1]) {
        const fB = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.16, 0.20), matMetal);
        fB.position.set(sx * 0.56, 0.45, 2.30); fB.castShadow = true; chassis.add(fB);
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 10), matMetal);
        hook.position.set(sx * 0.52, 0.45, 2.42); chassis.add(hook);
      }
      const fCenter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.16), matRubber);
      fCenter.position.set(0, 0.45, 2.28); chassis.add(fCenter);
      const rBump = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.16, 0.18), matMetal);
      rBump.position.set(0, 0.46, -2.25); chassis.add(rBump);

      // 6. Rear Twin Barn-Door Seam, Left Roof Access Ladder & Full-Size Rear Spare Tire!
      const rSeam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.32, 0.04), matRubber);
      rSeam.position.set(0, 1.18, -2.16); chassis.add(rSeam);
      for (const lx of [-0.68, -0.36]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.34, 6), matMetal);
        rail.position.set(lx, 1.30, -2.23); chassis.add(rail);
      }
      for (let ry = 0.78; ry <= 1.82; ry += 0.26) {
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6), matMetal);
        rung.rotation.z = Math.PI / 2; rung.position.set(-0.52, ry, -2.23); chassis.add(rung);
      }
      const spTire = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.24, 16), matTire);
      spTire.rotation.x = Math.PI / 2; spTire.position.set(0.44, 1.06, -2.30); spTire.castShadow = true; chassis.add(spTire);
      const spRim = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.26, 10), matRim);
      spRim.rotation.x = Math.PI / 2; spRim.position.set(0.44, 1.06, -2.30); chassis.add(spRim);

      // 7. Soviet Tubular Expedition Roof Rack
      const rackFloor = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.04, 2.48), matMetal);
      rackFloor.position.set(0, 2.06, -0.35); chassis.add(rackFloor);
      for (const sx of [-0.73, 0.73]) {
        const rSide = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 2.48), matMetal);
        rSide.position.set(sx, 2.12, -0.35); chassis.add(rSide);
      }
      for (const rz of [0.88, -1.58]) {
        const rEnd = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.04), matMetal);
        rEnd.position.set(0, 2.12, rz); chassis.add(rEnd);
      }

      hoodPivot.position.set(0, 1.16, 2.20);
      const nose = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.34, 0.07), matPaint);
      nose.position.set(0, -0.17, 0.03); hoodPivot.add(nose);
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.42, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.12));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matRubber, 0.12, 0.46);
      this._addMirrors(chassis, 0.97, 1.48, 1.72, matMetal, matRubber, 0.24);
    }

    // ========================================================================
    // 2. TOYOTA HILUX N70 (2.8L)
    // ========================================================================
    else if (vehicleId === "hilux") {
      // v16.2 EPIC REMODEL: Sculpted Toyota Hilux N70 Pickup w/ Aggressive Fascia & Sports Rollbar!
      plateText = "TAURUS"; hlY = 0.80; hlZ = 2.60; hlSpread = 0.66;
      const w = spec.bodyWidth;
      const matGunmetal = new THREE.MeshStandardMaterial({ color: 0x2c323b, roughness: 0.45, metalness: 0.55 });
      const matDrl = new THREE.MeshBasicMaterial({ color: 0xeef8ff });

      const cabShape = new THREE.Shape();
      this._traceBottomWithWheelArches(cabShape, -0.92, 2.50, 0.42, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 0.94));
      cabShape.quadraticCurveTo(2.62, 0.68, 2.50, 0.94);
      cabShape.lineTo(1.10, 1.01); cabShape.lineTo(0.62, 1.58);
      cabShape.quadraticCurveTo(-0.14, 1.66, -0.82, 1.58);
      cabShape.lineTo(-0.92, 1.00); cabShape.closePath();
      chassis.add(this._extrudeSideProfile(cabShape, w - 0.08, matPaint, 0.06, 0.07, cockpitCfg));

      const fBumper = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.28, 0.34), matGunmetal);
      fBumper.position.set(0, 0.49, 2.53); fBumper.castShadow = true; chassis.add(fBumper);
      const bashPlate = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.06, 0.52), matGalv);
      bashPlate.position.set(0, 0.36, 2.40); bashPlate.rotation.x = 0.34; chassis.add(bashPlate);

      const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.34, 0.09), matChrome);
      grilleFrame.position.set(0, 0.80, 2.58); chassis.add(grilleFrame);
      const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.28, 0.10), matRubber);
      grilleBg.position.set(0, 0.80, 2.59); chassis.add(grilleBg);
      for (const gy of [0.72, 0.80, 0.88]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.032, 0.12), matChrome);
        bar.position.set(0, gy, 2.60); chassis.add(bar);
      }
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12), matChrome);
      badge.rotation.x = Math.PI / 2; badge.position.set(0, 0.80, 2.66); chassis.add(badge);

      for (const sx of [-1, 1]) {
        const fogRim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), matRubber);
        fogRim.position.set(sx * 0.68, 0.50, 2.68); chassis.add(fogRim);
        const fogLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.06, 10), matDrl);
        fogLamp.rotation.x = Math.PI / 2; fogLamp.position.set(sx * 0.68, 0.50, 2.71); chassis.add(fogLamp);
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 1.92), matGunmetal);
        step.position.set(sx * (w * 0.52), 0.36, 0.06); chassis.add(step);
        const stepTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.065, 1.88), matChrome);
        stepTrim.position.set(sx * (w * 0.59), 0.36, 0.06); chassis.add(stepTrim);
      }

      hoodPivot.position.set(0, 1.02, 1.10); hoodPivot.rotation.x = 0.055;
      const hoodPanel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.07, 1.38), matPaint);
      hoodPanel.position.set(0, 0.02, 0.68); hoodPivot.add(hoodPanel);
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.11, 0.52), matPaint);
      scoop.position.set(0, 0.09, 0.72); scoop.castShadow = true; hoodPivot.add(scoop);
      const scoopVent = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.07, 0.05), matRubber);
      scoopVent.position.set(0, 0.09, 0.98); hoodPivot.add(scoopVent);

      const bedZ = -1.78, bedLen = 1.66;
      const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.14, bedLen), matRubber);
      bedFloor.position.set(0, 0.56, bedZ); chassis.add(bedFloor);
      // v16.6 Carved pickup bed side walls (upper panel above rear wheel arch + rear quarter behind arch!)
      for (const sx of [-1, 1]) {
        const wallTop = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, bedLen), matPaint);
        wallTop.position.set(sx * (w * 0.44), 1.01, bedZ); wallTop.castShadow = true; chassis.add(wallTop);
        const wallRear = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.56), matPaint);
        wallRear.position.set(sx * (w * 0.44), 0.74, -2.32); chassis.add(wallRear);
        const railCap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, bedLen + 0.02), matRubber);
        railCap.position.set(sx * (w * 0.44), 1.13, bedZ); chassis.add(railCap);
      }
      const tailGate = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.54, 0.12), matPaint);
      tailGate.position.set(0, 0.85, bedZ - bedLen * 0.5 + 0.06); chassis.add(tailGate);
      const tgHandle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.05), matChrome);
      tgHandle.position.set(0, 1.00, bedZ - bedLen * 0.5 - 0.01); chassis.add(tgHandle);
      const rBumper = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.18, 0.20), matChrome);
      rBumper.position.set(0, 0.48, -2.66); chassis.add(rBumper);

      const sbTop = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, w * 0.82, 8), matGunmetal);
      sbTop.rotation.z = Math.PI / 2; sbTop.position.set(0, 1.60, -1.04); chassis.add(sbTop);
      for (const sx of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.58, 8), matGunmetal);
        leg.position.set(sx * (w * 0.39), 1.32, -1.04); chassis.add(leg);
        const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.78, 8), matGunmetal);
        brace.position.set(sx * (w * 0.39), 1.34, -1.36); brace.rotation.x = 0.72; chassis.add(brace);
      }
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.42, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 0.94));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matGunmetal, 0.17, 0.46);
      this._addMirrors(chassis, w * 0.49, 1.24, 0.72, matRubber, matChrome, 0.22);
    }

    // ========================================================================
    // 3. SUBARU IMPREZA WRX STI (GD "Blobeye") — Low Rally Sedan, Big Scoop & STI Wing!
    // ========================================================================
    else if (vehicleId === "wrx") {
      // ======================================================================
      // PHASE 2: 2004 SABEERU BOXER STI (GDB BLOBEYE WRX STI) — BLUEPRINT 1:1!
      // Length: 4,415 mm | Width: 1,740 mm | Height: 1,440 mm
      // Wheelbase: 2,540 mm (+1.305 / -1.235 m) | Track: 1,490 / 1,495 mm
      // 360° Watertight Seamless Unibody (ZERO corner/panel gaps!), Rounded Bubbly
      // Blistered GDB Fenders, Domed Arched 4-Door Roofline, Dual-Lobe "Blobeye"
      // Headlights w/ Sweeping Amber Brow, Massive Rolled-Lip STI Hood Scoop w/ Guide
      // Vanes, Body-Colored Fog Covers w/ Vertical Slits & Pink STi Decals, Tall
      // All-Painted STI Park-Bench Wing (3rd Brake Light in Lower Base!) & Iconic
      // Rounded Ruby/Clear-Crescent Blobeye Taillights!
      // ======================================================================
      plateText = "WRX-555"; roundHL = false; hlY = 0.65; hlZ = 2.12; hlSpread = 0.62;
      const w = spec.bodyWidth; // 1.740 m exact

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.36; // Deep WR Blue Pearl metallic pop!
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.18, metalness: 0.42 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x171b21, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matHoneycomb  = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20 });
      const matStiPink    = new THREE.MeshStandardMaterial({ color: 0xeb1b6c, roughness: 0.26, metalness: 0.24 });
      const matSubBlue    = new THREE.MeshStandardMaterial({ color: 0x0c2461, roughness: 0.22, metalness: 0.55 });
      const matAmber      = new THREE.MeshBasicMaterial({ color: 0xff940a });
      const matClearCres  = new THREE.MeshStandardMaterial({ color: 0xe8f1fa, roughness: 0.10, metalness: 0.45 });
      const matHeadGlass  = new THREE.MeshStandardMaterial({ color: 0xe6f5ff, roughness: 0.06, metalness: 0.28, transparent: true, opacity: 0.26, depthWrite: false });
      const matWrxGlass   = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.66, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matJetBlack, matMatteBlk, matInteriorDk
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // Blueprint GDB Plan Width (1,740 mm max): rounder, curvier blistered arches & rounder tapered nose/tail!
      const wHW = (z) => {
        let hw = 0.822;
        hw += 0.044 * Math.exp(-Math.pow((z - 1.305) / 0.40, 2)); // Pronounced rounded front GDB blister (~0.866m)
        hw += 0.048 * Math.exp(-Math.pow((z + 1.235) / 0.44, 2)); // Pronounced rounded rear GDB blister = 0.870m (1,740mm!)
        hw -= 0.016 * Math.exp(-Math.pow((z - 0.04) / 0.50, 2));  // Curvier tucked waist between wheel blisters
        if (z > 1.56) hw -= 0.145 * Math.pow(clamp01((z - 1.56) / 0.52), 2.15); // Rounder Blobeye nose corners!
        if (z < -1.58) hw -= 0.130 * Math.pow(clamp01((-1.58 - z) / 0.52), 2.10); // Rounder stubbier rear bumper!
        return hw;
      };
      // Blueprint GDB Beltline: softer curved hood dropping to rounder front nose, gentle curved hip to stubby trunk!
      const wBeltY = (z, isEnd, tx = 0) => {
        if (isEnd === "front") return 0.688 + 0.022 * (tx * tx);
        if (isEnd === "rear")  return 0.905 + 0.014 * (1 - tx * tx);
        if (z >= 0.74) {
          const u = clamp01((z - 0.74) / (2.06 - 0.74));
          return 0.865 - 0.155 * Math.pow(u, 1.48) + 0.024 * Math.exp(-Math.pow((z - 1.305) / 0.38, 2));
        } else if (z >= -1.56) {
          return 0.865 + 0.048 * sstep(0.0, 1.0, (0.74 - z) / 2.30);
        }
        return 0.913 - 0.008 * clamp01((-1.56 - z) / 0.50);
      };
      const wBotY = (z, isEnd) => {
        if (isEnd === "front") return 0.160;
        if (isEnd === "rear")  return 0.220;
        let y = 0.155;
        if (z > 1.84) y += 0.006 * sstep(1.84, 2.06, z);
        else if (z < -1.82) y += 0.065 * sstep(-1.82, -2.06, z);
        const df = Math.abs(z - 1.305); if (df < 0.376) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.376 * 0.376 - df * df)));
        const dr = Math.abs(z + 1.235); if (dr < 0.376) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.376 * 0.376 - dr * dr)));
        return y;
      };
      const wTopInX = (z) => (z > 0.74 ? (0.67 - 0.09 * Math.pow(clamp01((z - 0.74) / 1.32), 1.3)) : 0.695);
      const wHoodY = (px, lz) => {
        const wz = 0.74 + lz;
        const uZ = clamp01(lz / 1.44);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, wTopInX(Math.min(2.06, wz)) + 0.02)));
        const noseBlend = sstep(0.72, 1.0, uZ);
        // Twin smooth Blobeye hood creases flowing back from inner headlight edges (image_0a1024.jpg!)
        const crease = 0.008 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - 0.62) / 0.12, 2));
        return (wBeltY(Math.min(2.06, wz), false) - 0.865) + (0.026 * (1 - noseBlend) + 0.014 * noseBlend) * (1 - tx * tx) + crease - 0.012 * Math.pow(noseBlend, 1.5);
      };

      const sideZ = [
        -2.06, -1.92, -1.76, -1.62,
        -1.611, -1.575, -1.515, -1.440, -1.345, -1.235, -1.125, -1.030, -0.955, -0.895, -0.859,
        -0.835, -0.48, -0.10, 0.28, 0.60, 0.74, 0.90,
        0.929, 0.965, 1.022, 1.100, 1.195, 1.305, 1.415, 1.510, 1.588, 1.645, 1.681,
        1.71, 1.84, 1.96, 2.06
      ];

      // 1. SINGLE 360° WATERTIGHT SEAMLESS GDB BLOBEYE UNIBODY HULL (ZERO PANEL GAPS!)
      //    Full rounded barrel-sided flanks (`bulgeSide = 0.036`) — distinctly curvier than the crisp Evo IX!
      const perim = this._sampleCarPerimeter({
        zFrontStart: 2.06, zFrontTip: 2.208,
        zRearStart: -2.06, zRearTip: -2.208,
        sideZList: sideZ, hwFn: wHW, beltFn: wBeltY, botFn: wBotY, topInXFn: wTopInX,
        topYFn: (xIn, zIn, kind, tx) => {
          if (kind === "front") return 0.688 + 0.020 * (tx * tx);
          if (kind === "rear")  return 0.905 + 0.014 * (1 - tx * tx);
          return (zIn > 0.74) ? (0.865 + wHoodY(xIn, zIn - 0.74)) : (wBeltY(zIn, false) - 0.006);
        },
        // Subtle lower door rub-strip character line (NOT the Evo's high razor beltline!)
        creaseFn: (z, isEnd) => (!isEnd && z > -0.85 && z < 0.85 ? { y: 0.44, amt: 0.009 } : null),
        isArchFn: (z) => (Math.abs(z - 1.305) < 0.376) || (Math.abs(z + 1.235) < 0.376),
        bulgeSide: 0.036, bulgeEnd: 0.028, nEnd: 14
      });
      chassis.add(this._buildSeamlessPerimeterHull(perim.pts, matPaint, 1.2));

      // Rolled dark inner arches, sculpted flared STI side skirts, rounded handles, side markers & rounded mirrors!
      for (const sx of [-1, 1]) {
        for (const az of [1.305, -1.235]) {
          const aRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * 0.376, py = 0.295 + Math.sin(ang) * 0.376;
            const xO = wHW(pz) - 0.010;
            aRings.push([[sx * xO, py, pz], [sx * (xO - 0.086), py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aRings, matJetBlack, sx < 0, 1.0, false));
        }
        // Sculpted STI aero side skirt w/ rear flare kick ahead of rear wheel (image_0a1004.png!)
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.082, 1.72), matPaint);
        skirt.position.set(sx * 0.830, 0.188, 0.035); chassis.add(skirt);
        // Front lower bumper corner aero winglet/spat (image_0a1024.jpg!)
        const fSpat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.048, 0.32), matPaint);
        fSpat.position.set(sx * (wHW(1.88) + 0.015), 0.175, 1.88);
        fSpat.rotation.y = sx * 0.14; chassis.add(fSpat);

        for (const hz of [0.06, -0.66]) {
          const dh = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.032, 0.125), matPaint);
          dh.position.set(sx * (wHW(hz) + 0.016), 0.780, hz); chassis.add(dh);
        }
        const sMark = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.024, 0.052), matClearCres);
        sMark.position.set(sx * (wHW(0.84) + 0.012), 0.67, 0.84); chassis.add(sMark);

        // Rounded oval Subaru wing mirror (image_0a1024.jpg!)
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.76, 0.915, 0.45);
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.030, 0.055), matJetBlack);
        st.position.set(sx * 0.022, -0.020, 0); st.rotation.z = sx * 0.32; mGrp.add(st);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 8), matPaint);
        cap.scale.set(1.36, 0.76, 0.94); cap.position.set(sx * 0.095, 0.015, -0.01); mGrp.add(cap);
        chassis.add(mGrp);
      }

      // 2. UNMISTAKABLE 2004 BLOBEYE FRONT FASCIA (image_0a1024.jpg!):
      //    Rounded-Trapezoid Black Mesh Grille w/ Blue Subaru Oval & Pink STi Tag,
      //    Wide Rectangular Lower Bumper Intake, Recessed WR Blue Fog Covers w/ Vertical Air Slits & Pink STi Decals,
      //    & Iconic Dual-Lobe "Blobeye" Headlights w/ Sweeping Amber Turn Brow!
      {
        // Upper Rounded-Trapezoid Black Mesh WRX Grille
        const hiG = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.44 + (0.88 * j) / 8;
          const xW = tx * perim.fCornerHW, zG = perim.fZ(tx) + 0.028;
          const topDrop = Math.pow(Math.abs(tx) / 0.44, 2.0) * 0.016;
          hiG.push([[xW, 0.505, zG + 0.002], [xW, 0.630 - topDrop, zG]]);
        }
        chassis.add(this._buildSmoothLoft(hiG, matHoneycomb, false, 1.0, false));
        // Blue-backed Pleiades Oval Emblem w/ Chrome Rim + Cherry-Blossom Pink STi Grille Tag!
        const subRim = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.014, 16), matChrome);
        subRim.scale.set(1.38, 1.0, 0.78); subRim.rotation.x = Math.PI / 2;
        subRim.position.set(0, 0.568, 2.238); chassis.add(subRim);
        const subFace = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.016, 16), matSubBlue);
        subFace.scale.set(1.36, 1.0, 0.76); subFace.rotation.x = Math.PI / 2;
        subFace.position.set(0, 0.568, 2.240); chassis.add(subFace);
        const stiTag = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.028, 0.016), matStiPink);
        stiTag.position.set(-0.21, 0.565, 2.230); chassis.add(stiTag);

        // Wide Lower Rectangular Bumper Radiator Grille + Horizontal Crossbar + Upper Plate Tab
        const loG = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.48 + (0.96 * j) / 8;
          const xW = tx * perim.fCornerHW, zG = perim.fZ(tx) + 0.028;
          loG.push([[xW, 0.215, zG], [xW, 0.395, zG]]);
        }
        chassis.add(this._buildSmoothLoft(loG, matHoneycomb, false, 1.0, false));
        const loSlat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.016, 0.025), matJetBlack);
        loSlat.position.set(0, 0.305, 2.242); chassis.add(loSlat);

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          // Iconic Recessed WR Blue Square Fog-Light Cover w/ Vertical Inner Black Air Slit + Pink STi Decal!
          const txF = sx * 0.74;
          const fGrp = new THREE.Group();
          fGrp.position.set(txF * perim.fCornerHW, 0.315, perim.fZ(txF) + 0.022);
          fGrp.rotation.y = sx * 0.22;
          fGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.175, 0.022), matJetBlack));
          const fCov = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.158, 0.026), matPaint);
          fCov.position.z = 0.004; fGrp.add(fCov);
          const fSlit = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.135, 0.030), matJetBlack);
          fSlit.position.set(sx * -0.078, 0, 0.006); fGrp.add(fSlit);
          const fDecal = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.028, 0.030), matStiPink);
          fDecal.position.set(sx * 0.022, 0.015, 0.007); fGrp.add(fDecal);
          chassis.add(fGrp);

          // UNMISTAKABLE 2004 DUAL-LOBE "BLOBEYE" HEADLIGHT CLUSTER (image_0a1024.jpg!):
          // Distinct circular inner high-beam bulge + larger outer projector + sweeping amber brow!
          const txH = sx * 0.74;
          const hlGrp = new THREE.Group();
          hlGrp.position.set(txH * perim.fCornerHW, 0.590, perim.fZ(txH) + 0.026);
          hlGrp.rotation.set(0.06, sx * 0.26, 0);

          // Sculpted Peanut / Blobeye Dual-Lobe Outer Silhouette Housing!
          const blobShape = new THREE.Shape();
          blobShape.absarc(sx * -0.088, -0.022, 0.068, 0, Math.PI * 2, false); // iconic inner round Blobeye bulge!
          const innerLobe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.042, 18), matJetBlack);
          innerLobe.rotation.x = Math.PI / 2; innerLobe.position.set(sx * -0.085, -0.018, 0); hlGrp.add(innerLobe);
          const outerLobe = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.044, 20), matJetBlack);
          outerLobe.scale.set(1.18, 1.0, 1.0); outerLobe.rotation.x = Math.PI / 2; outerLobe.position.set(sx * 0.045, 0.004, 0); hlGrp.add(outerLobe);

          // Chrome inner reflector dishes + dual glowing projectors!
          const inRef = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.022, 16), matChrome);
          inRef.rotation.x = Math.PI / 2; inRef.position.set(sx * -0.085, -0.018, 0.016); hlGrp.add(inRef);
          const inBulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 8), sideLensMat);
          inBulb.scale.set(1, 1, 0.55); inBulb.position.set(sx * -0.085, -0.018, 0.024); hlGrp.add(inBulb);

          const outRef = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.024, 16), matChrome);
          outRef.rotation.x = Math.PI / 2; outRef.position.set(sx * 0.032, -0.008, 0.016); hlGrp.add(outRef);
          const outBulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 8), sideLensMat);
          outBulb.scale.set(1, 1, 0.55); outBulb.position.set(sx * 0.032, -0.008, 0.026); hlGrp.add(outBulb);

          // Signature Sweeping Amber Blobeye Top-Outer Turn-Signal Brow!
          const ambBrow = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.038, 0.028), matAmber);
          ambBrow.position.set(sx * 0.068, 0.052, 0.020); ambBrow.rotation.z = sx * -0.26; hlGrp.add(ambBrow);
          const ambSide = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.092, 0.028), matBlinker);
          ambSide.position.set(sx * 0.125, 0.002, 0.018); hlGrp.add(ambSide);

          // Clear curved protective polycarbonate lens
          const lensCov = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.024, 20), matHeadGlass);
          lensCov.scale.set(1.65, 1.0, 0.96); lensCov.rotation.x = Math.PI / 2;
          lensCov.position.set(sx * 0.005, 0.0, 0.026); hlGrp.add(lensCov);
          chassis.add(hlGrp);
        }
      }

      // 3. OPENING CURVED BLOBEYE HOOD (SEALED TO SEAMLESS HULL) + MASSIVE ROLLED-LIP STI HOOD SCOOP!
      hoodPivot.position.set(0, 0.865, 0.74);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.22, 0.46, 0.70, 0.94, 1.18, 1.43];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.52, 1.0, lzB / 1.43);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (perim.fZ(tx) - 0.032 - 0.74) : (lzB - 0.138 * (tx * tx) * noseArc);
            const wz = 0.74 + lz;
            const hw = isF ? (perim.fCornerHW * 0.94) : (wTopInX(Math.min(2.06, wz)) + 0.045);
            const px = tx * hw;
            const yT = isF ? (0.688 + 0.020 * (tx * tx) - 0.865 + 0.002) : wHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.022, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));

        // ICONIC MASSIVE 2004 STI TOP-MOUNT INTERCOOLER HOOD SCOOP (Tall, Rolled-Lip, Wide w/ Vertical Vanes — image_0a1024.jpg!)
        const scRings = [];
        const scZ = [0.16, 0.30, 0.48, 0.66, 0.82, 0.90];
        for (let si = 0; si < scZ.length; si++) {
          const lz = scZ[si];
          const u = si / (scZ.length - 1);
          const rise = (si === scZ.length - 1) ? 0.118 : (0.132 * Math.pow(u, 0.78)); // tall rounded STI mailbox scoop!
          const hwS = 0.245 + 0.082 * Math.pow(u, 0.85);
          const ring = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const px = tx * hwS;
            // Broad flat-arched rounded crown matching image_0a1024.jpg!
            const arch = Math.pow(Math.max(0.04, 1 - Math.pow(Math.abs(tx), 2.8)), 0.55);
            ring.push([px, wHoodY(px, lz) + rise * arch, lz]);
          }
          scRings.push(ring);
        }
        hoodPivot.add(this._buildSmoothLoft(scRings, matPaint, false, 1.0, true));

        // Open dark honeycomb scoop mouth + 4 vertical internal airflow splitter vanes (image_0a101f.png!)
        const scMouthY = wHoodY(0, 0.88) + 0.056;
        const scMouth = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.095, 0.055), matHoneycomb);
        scMouth.position.set(0, scMouthY, 0.875); hoodPivot.add(scMouth);
        for (const vx of [-0.18, -0.06, 0.06, 0.18]) {
          const vane = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.090, 0.065), matJetBlack);
          vane.position.set(vx, scMouthY, 0.882); hoodPivot.add(vane);
        }
      }

      // 4. ARCHED, DOMED 4-DOOR GDB FRAMELESS-STYLE GREENHOUSE (EXACT 1,440 mm HEIGHT -> roof_yc = 1.407 m!)
      //    Noticeably rounder, more curved roof arc & rounder C-pillar than the angular Evo IX!
      const wRoofY = (z) => {
        const u = clamp01((0.26 - z) / 1.14);
        return 1.355 + 0.052 * Math.sin(u * Math.PI); // Pronounced arched Subaru dome peak 1.407m!
      };
      const wRoofW = (z) => 0.595 - 0.032 * Math.abs(clamp01((0.26 - z) / 1.14) - 0.48);
      {
        const wsRings = [], rwRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.77 + (0.26 - 0.77) * v, yW = 0.860 + (1.355 - 0.860) * Math.pow(v, 0.88), hwW = 0.715 + (0.588 - 0.715) * v;
          const zR = -0.88 + (-1.58 - (-0.88)) * v, yR = 1.355 + (0.913 - 1.355) * Math.pow(v, 0.90), hwR = 0.585 + (0.710 - 0.585) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            rW.push([tx * hwW, yW + 0.022 * (1 - tx * tx), zW + 0.072 * (1 - tx * tx)]);
            rR.push([tx * hwR, yR + 0.022 * (1 - tx * tx), zR - 0.042 * (1 - tx * tx)]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matWrxGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matWrxGlass, true, 1.0, false));
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.036, 0.13), matJetBlack); cowl.position.set(0, 0.865, 0.77); chassis.add(cowl);

        for (const z of [0.26, 0.06, -0.14, -0.34, -0.54, -0.72, -0.88]) {
          const hw = wRoofW(z), yE = wRoofY(z), rT = [], rH = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const d = 0.024 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, z]); rH.push([tx * (hw - 0.012), yE + d - 0.022, z]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));
      }

      const makeWrxP = (p0, p1, r, mat) => {
        const d = new THREE.Vector3().subVectors(p1, p0);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
        m.position.copy(p0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        m.castShadow = true; return m;
      };
      for (const sx of [-1, 1]) {
        chassis.add(makeWrxP(new THREE.Vector3(sx * 0.715, 0.865, 0.755), new THREE.Vector3(sx * 0.588, 1.355, 0.260), 0.031, matPaint));
        // Smooth multi-segment curved GDB roof side arch!
        const rPts = [0.26, 0.00, -0.28, -0.58, -0.88];
        for (let ri = 0; ri < rPts.length - 1; ri++) {
          const z0 = rPts[ri], z1 = rPts[ri + 1];
          chassis.add(makeWrxP(new THREE.Vector3(sx * wRoofW(z0), wRoofY(z0), z0), new THREE.Vector3(sx * wRoofW(z1), wRoofY(z1), z1), 0.031, matPaint));
        }
        chassis.add(makeWrxP(new THREE.Vector3(sx * 0.728, 0.882, -0.22), new THREE.Vector3(sx * 0.595, 1.404, -0.26), 0.025, matJetBlack));
        // Rounded swooping GDB C-pillar sail framing the rounded rear door window (image_0a1004.png!)
        const cS = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8;
          const yS = 1.355 + (0.913 - 1.355) * Math.pow(u, 0.92);
          const zF = -0.74 + (-1.18 - (-0.74)) * Math.pow(u, 0.76); // curves roundly back around rear door window!
          const zR = -0.88 + (-1.58 - (-0.88)) * u;
          const xO = 0.585 + (0.735 - 0.585) * Math.pow(u, 0.88);
          cS.push([[sx * xO, yS, zF], [sx * (xO + 0.010), yS, (zF + zR) * 0.5], [sx * (xO - 0.010), yS, zR]]);
        }
        chassis.add(this._buildSmoothLoft(cS, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cS, matInteriorDk, sx > 0, 1.0, false));
        const sg = [
          [[sx * 0.718, 0.865,  0.74], [sx * 0.588, 1.355,  0.26]],
          [[sx * 0.725, 0.878,  0.02], [sx * 0.595, 1.398, -0.02]],
          [[sx * 0.728, 0.886, -0.24], [sx * 0.595, 1.404, -0.28]],
          [[sx * 0.735, 0.902, -1.14], [sx * 0.588, 1.355, -0.74]]
        ];
        chassis.add(this._buildSmoothLoft(sg, matWrxGlass, sx < 0, 1.0, false));
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 1.62), matInteriorDk);
        dc.position.set(sx * 0.73, 0.54, 0.03); chassis.add(dc);
      }
      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.66, 0.08), matInteriorDk); fw.position.set(0, 0.54, 0.74); chassis.add(fw);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.66, 0.08), matInteriorDk); rb.position.set(0, 0.54, -1.04); chassis.add(rb);
      const ps = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.05, 0.64), matInteriorDk); ps.position.set(0, 0.89, -1.28); chassis.add(ps);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.065, 3.92), matMatteBlk); floorSpine.position.set(0, 0.17, 0.0); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.065, 1.64), matMatteBlk); floorMid.position.set(0, 0.17, 0.04); chassis.add(floorMid);

      // 5. SEAMLESS STUBBY GDB TRUNK, ALL-BLUE STI "PARK-BENCH" BOX WING (3RD BRAKE IN LOWER BASE!)
      //    & UNMISTAKABLE ROUNDED BLOBEYE RUBY/CLEAR-CRESCENT TAILLIGHTS (image_0a12cb.jpg!)
      {
        const nRX = 16;
        const deckRings = [];
        for (let di = 0; di < 4; di++) {
          const zB = [-1.56, -1.76, -1.94, -2.16][di];
          const isLip = (di === 3);
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zC = isLip ? (perim.rZ(tx) + 0.032) : (zB + 0.042 * (tx * tx));
            const hw = isLip ? (perim.rCornerHW * 0.94) : (wTopInX(zB) + 0.045);
            const yB = isLip ? 0.905 : wBeltY(zB, false);
            ring.push([tx * hw, yB + 0.015 * (1 - tx * tx), zC]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Recessed Rear License Plate Pocket + Subtle Chrome "SUBARU" Trunk Bar + WRX & Pink STi Badges!
        const pBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.03), matJetBlack);
        pBox.position.set(0, 0.455, -2.216); chassis.add(pBox);
        const subBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.012), matChrome);
        subBar.position.set(0, 0.790, -2.228); chassis.add(subBar);
        const wrxBadge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.026, 0.012), matChrome);
        wrxBadge.position.set(0.28, 0.720, -2.222); chassis.add(wrxBadge);
        const stiRearBadge = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.026, 0.012), matStiPink);
        stiRearBadge.position.set(-0.28, 0.720, -2.222); chassis.add(stiRearBadge);

        // UNMISTAKABLE 2004 BLOBEYE ROUNDED RUBY TAILLIGHTS w/ LOWER INNER CIRCLE BUMP & UPPER CLEAR CRESCENT!
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const txT = sx * 0.72;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(txT * perim.rCornerHW, 0.775, perim.rZ(txT) - 0.022);
          tlGrp.rotation.y = sx * -0.18;

          // Rounded ruby main lens body
          const mainShape = new THREE.Shape();
          mainShape.moveTo(-0.18, -0.068);
          mainShape.lineTo( 0.18, -0.068);
          mainShape.quadraticCurveTo(0.20, 0.04, 0.14, 0.082);
          mainShape.quadraticCurveTo(0.00, 0.095, -0.14, 0.082);
          mainShape.quadraticCurveTo(-0.20, 0.04, -0.18, -0.068);
          const tlGeo = new THREE.ExtrudeGeometry(mainShape, { depth: 0.032, bevelEnabled: false });
          tlGeo.translate(0, 0, -0.016);
          tlGrp.add(new THREE.Mesh(tlGeo, tMat));

          // Signature Blobeye Circular Lower-Inner Ruby Bulge dipping down into the bumper (image_0a12cb.jpg!)
          const bump = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.034, 16), tMat);
          bump.rotation.x = Math.PI / 2; bump.position.set(sx * -0.115, -0.045, -0.002); tlGrp.add(bump);

          // Upper Clear/White Reverse & Turn-Signal Crescent Strip along top of lens!
          const revC = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.044, 0.016), matReverse);
          revC.position.set(sx * 0.015, 0.042, -0.014); revC.rotation.z = sx * -0.08; tlGrp.add(revC);
          chassis.add(tlGrp);
        }

        // ICONIC ALL-BODY-COLORED 2004 STI "PARK-BENCH" BOX WING (image_0a12cb.jpg & image_0a1004.png!):
        // Full-width sculpted lower deck base (w/ embedded slim LED 3rd brake light!) + thick upright box pillars + thick top blade!
        const wingBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.052, 0.23), matPaint);
        wingBase.position.set(0, 0.918, -2.01); wingBase.castShadow = true; chassis.add(wingBase);
        // Slim glowing red 3rd brake light embedded in the LOWER wing base (exact STI signature!)
        const sti3rd = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.020, 0.022), matTaillightL);
        sti3rd.position.set(0, 0.922, -2.130); chassis.add(sti3rd);

        // Thick sculpted WR Blue top wing airfoil blade (all body-colored, NOT black carbon!)
        const stiTopBlade = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.058, 0.25), matPaint);
        stiTopBlade.position.set(0, 1.272, -1.97); stiTopBlade.rotation.x = 0.04; stiTopBlade.castShadow = true; chassis.add(stiTopBlade);

        for (const sx of [-1, 1]) {
          // Thick slightly forward-slanted trapezoidal WR Blue side pillars planted solidly into wingBase!
          const pShape = new THREE.Shape();
          pShape.moveTo(-0.14, 0.00);
          pShape.lineTo( 0.14, 0.00);
          pShape.lineTo( 0.18, 0.37);
          pShape.lineTo(-0.08, 0.37);
          pShape.closePath();
          const pGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.068, bevelEnabled: true, bevelThickness: 0.010, bevelSize: 0.010, bevelSegments: 2 });
          pGeo.translate(0, 0, -0.034);
          pGeo.rotateY(Math.PI / 2);
          const pil = new THREE.Mesh(pGeo, matPaint);
          pil.position.set(sx * 0.650, 0.915, -2.00);
          pil.castShadow = true;
          chassis.add(pil);
        }
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.23, 0.72);
    }

    else if (vehicleId === "evo") {
      // ======================================================================
      // PHASE 1: 2005 MOLIBITION REVOLUTION IX (CT9A LANCER EVO IX) — BLUEPRINT 1:1!
      // Length: 4,490 mm | Width: 1,770 mm | Height: 1,450 mm | Wheelbase: 2,625 mm | Track: 1,515 mm
      // 360° Watertight Seamless Unibody (ZERO front/rear corner gaps!), Crisp Full-Length
      // Beltline Crease, Evo IX Bumper w/ Twin Oval Intercooler Ducts + Huge FMIC + Carbon Lip,
      // Inverted-Trapezoid Upper Grille, Sharp Smoked Multi-Projector Headlights, Recessed Mesh
      // Hood Extractor, Roof Vortex Generators, Rear Wiper, Tall Tapered-Endplate Carbon Wing &
      // Iconic Triangular Altezza Clear/Smoked Dual-Ruby-Circle Taillights!
      // ======================================================================
      plateText = "EVO-IX"; roundHL = false; hlY = 0.62; hlZ = 2.18; hlSpread = 0.65;
      const w = spec.bodyWidth; // 1.770 m exact

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.26;
      const matGlossCarbon = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.22, metalness: 0.34 });
      const matHoneycomb   = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20 });
      const matJetBlack    = new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.15, metalness: 0.44 });
      const matMatteBlk    = new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk  = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matFmicSilver  = new THREE.MeshStandardMaterial({ color: 0xc2cbd6, roughness: 0.34, metalness: 0.78 });
      const matSmokedLens  = new THREE.MeshStandardMaterial({ color: 0x1b2028, roughness: 0.16, metalness: 0.62 });
      const matClearAltez  = new THREE.MeshStandardMaterial({ color: 0xd8e2ee, roughness: 0.12, metalness: 0.68 });
      const matRedBadge    = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.24, metalness: 0.35 });
      const matAmber       = new THREE.MeshBasicMaterial({ color: 0xff8c08 });
      const matRedRefl     = new THREE.MeshBasicMaterial({ color: 0xc8121c });
      const matHeadGlass   = new THREE.MeshStandardMaterial({ color: 0xe2f3ff, roughness: 0.06, metalness: 0.30, transparent: true, opacity: 0.26, depthWrite: false });
      const matEvoGlass    = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.66, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matJetBlack, matMatteBlk, matInteriorDk, matSmokedLens
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      // Blueprint CT9A Plan Width (1,770mm max across blistered rear fenders; crisp boxy rally-sedan corners!)
      const eHW = (z) => {
        let hw = 0.852;
        hw += 0.028 * Math.exp(-Math.pow((z - 1.345) / 0.44, 2)); // Blistered aluminum front fender (~0.880m)
        hw += 0.033 * Math.exp(-Math.pow((z + 1.280) / 0.48, 2)); // Wide boxy CT9A rear quarter = 0.885m (1,770mm!)
        hw -= 0.012 * Math.exp(-Math.pow((z - 0.02) / 0.58, 2));
        if (z > 1.72) hw -= 0.095 * Math.pow(clamp01((z - 1.72) / 0.44), 1.9);
        if (z < -1.72) hw -= 0.088 * Math.pow(clamp01((-1.72 - z) / 0.44), 1.9);
        return hw;
      };
      // Blueprint CT9A Beltline: sharp straight horizontal wedge sloping firmly down to low aggressive nose (y=0.65)!
      const eBeltY = (z, isEnd, tx = 0) => {
        if (isEnd === "front") return 0.648 + 0.022 * (tx * tx);
        if (isEnd === "rear")  return 0.915 + 0.014 * (1 - tx * tx);
        if (z >= 0.84) {
          const u = clamp01((z - 0.84) / (2.14 - 0.84));
          return 0.875 - 0.205 * Math.pow(u, 1.18); // crisp straight Evo wedge nose!
        } else if (z >= -1.64) {
          return 0.875 + 0.048 * sstep(0.0, 1.0, (0.84 - z) / 2.48); // clean rising shoulder to upright trunk (0.923m)
        }
        return 0.923 - 0.008 * clamp01((-1.64 - z) / 0.50);
      };
      const eBotY = (z, isEnd) => {
        if (isEnd === "front") return 0.145;
        if (isEnd === "rear")  return 0.215;
        let y = 0.155;
        if (z > 1.88) y -= 0.010 * sstep(1.88, 2.14, z); // Evo IX lower front chin skirt drops crisp & low!
        else if (z < -1.86) y += 0.060 * sstep(-1.86, -2.14, z);
        const df = Math.abs(z - 1.345); if (df < 0.382) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.382 * 0.382 - df * df)));
        const dr = Math.abs(z + 1.280); if (dr < 0.382) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.382 * 0.382 - dr * dr)));
        return y;
      };
      const eTopInX = (z) => (z > 0.84 ? (0.71 - 0.06 * clamp01((z - 0.84) / 1.30)) : 0.72);
      const eHoodY = (px, lz) => {
        const wz = 0.84 + lz;
        const uZ = clamp01(lz / 1.40);
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, eTopInX(Math.min(2.14, wz)) + 0.02)));
        const noseBlend = sstep(0.75, 1.0, uZ);
        // Subtle twin V-creases flanking the recessed Evo hood mesh vent (image_09fc85.jpg!)
        const vRidge = 0.007 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - 0.56) / 0.10, 2));
        return (eBeltY(Math.min(2.14, wz), false) - 0.875) + (0.018 * (1 - noseBlend) + 0.010 * noseBlend) * (1 - tx * tx) + vRidge - 0.014 * Math.pow(noseBlend, 1.5);
      };

      const sideZ = [
        -2.14, -2.00, -1.84, -1.68,
        -1.662, -1.625, -1.565, -1.490, -1.395, -1.280, -1.165, -1.070, -0.995, -0.935, -0.898,
        -0.870, -0.50, -0.10, 0.30, 0.66, 0.84, 0.94,
        0.963, 1.000, 1.055, 1.135, 1.230, 1.345, 1.460, 1.555, 1.635, 1.690, 1.727,
        1.76, 1.90, 2.02, 2.14
      ];

      // 1. SINGLE 360° WATERTIGHT SEAMLESS CT9A EVO IX UNIBODY HULL (ZERO PANEL GAPS!)
      const perim = this._sampleCarPerimeter({
        zFrontStart: 2.14, zFrontTip: 2.245,
        zRearStart: -2.14, zRearTip: -2.245,
        sideZList: sideZ, hwFn: eHW, beltFn: eBeltY, botFn: eBotY, topInXFn: eTopInX,
        topYFn: (xIn, zIn, kind, tx) => {
          if (kind === "front") return 0.648 + 0.020 * (tx * tx);
          if (kind === "rear")  return 0.915 + 0.014 * (1 - tx * tx);
          return (zIn > 0.84) ? (0.875 + eHoodY(xIn, zIn - 0.84)) : (eBeltY(zIn, false) - 0.006);
        },
        // Crisp full-length horizontal CT9A character crease running headlight -> taillight (image_09fc63.jpg!)
        creaseFn: (z, isEnd) => (!isEnd ? { y: 0.72 + 0.04 * clamp01((0.8 - z) / 2.4), amt: 0.014 } : null),
        isArchFn: (z) => (Math.abs(z - 1.345) < 0.382) || (Math.abs(z + 1.280) < 0.382),
        bulgeSide: 0.020, bulgeEnd: 0.022, nEnd: 14
      });
      chassis.add(this._buildSeamlessPerimeterHull(perim.pts, matPaint, 1.2));

      // Rolled inner wheel arches, crisp flat CT9A side skirts, handles, side markers & square-ish Evo mirrors!
      for (const sx of [-1, 1]) {
        for (const az of [1.345, -1.280]) {
          const aRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * 0.382, py = 0.295 + Math.sin(ang) * 0.382;
            const xO = eHW(pz) - 0.010;
            aRings.push([[sx * xO, py, pz], [sx * (xO - 0.088), py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(aRings, matJetBlack, sx < 0, 1.0, false));
        }
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.090, 1.80), matPaint);
        skirt.position.set(sx * 0.845, 0.195, 0.03); chassis.add(skirt);
        for (const hz of [0.10, -0.70]) {
          const dh = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.030, 0.135), matPaint);
          dh.position.set(sx * (eHW(hz) + 0.008), 0.775, hz); chassis.add(dh);
        }
        // Clear oval front fender repeater & red rear bumper side marker (image_09fc63.jpg!)
        const fRep = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 0.052), matClearAltez);
        fRep.position.set(sx * (eHW(0.84) + 0.006), 0.675, 0.84); chassis.add(fRep);
        const rSide = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.032, 0.115), matRedRefl);
        rSide.position.set(sx * (eHW(-1.90) + 0.006), 0.525, -1.90); chassis.add(rSide);

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.79, 0.915, 0.52);
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.055), matJetBlack);
        st.position.set(sx * 0.025, -0.020, 0); st.rotation.z = sx * 0.30; mGrp.add(st);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.105, 0.115), matPaint);
        cap.position.set(sx * 0.098, 0.015, -0.01); mGrp.add(cap);
        chassis.add(mGrp);
      }

      // 2. UNMISTAKABLE EVO IX FRONT FASCIA (image_09fc85.jpg!):
      //    Huge Rectangular FMIC Mouth + Twin Signature Oval Bumper Ducts + Twin Horizontal Slots +
      //    Inverted-Trapezoid Black Mesh Grille w/ 3-Diamond Emblem + Razor-Sharp Smoked Headlights!
      {
        const nFX = 16;
        // Gloss-Carbon Front Chin Lip
        const lipRings = [];
        for (let j = 0; j <= nFX; j++) {
          const tx = -1 + (2 * j) / nFX;
          const xW = tx * (perim.fCornerHW + 0.028), zTip = perim.fZ(tx) + 0.038;
          lipRings.push([[xW, 0.155, zTip - 0.22], [xW, 0.152, zTip], [xW, 0.122, zTip + 0.008], [xW, 0.122, zTip - 0.22]]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matGlossCarbon, true, 1.0, true));

        // Center Lower FMIC Radiator Mouth (Gleaming Silver Intercooler behind dark mesh!)
        const fmicRings = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.38 + (0.76 * j) / 8;
          const xW = tx * perim.fCornerHW, zG = perim.fZ(tx) + 0.025;
          fmicRings.push([[xW, 0.185, zG], [xW, 0.385, zG]]);
        }
        chassis.add(this._buildSmoothLoft(fmicRings, matFmicSilver, false, 1.0, false));
        chassis.add(this._buildSmoothLoft(fmicRings.map(r => r.map(p => [p[0], p[1], p[2] + 0.004])), matHoneycomb, false, 1.0, false));

        // Twin Slim Horizontal Bumper Cooling Slots right above the FMIC (exact Evo IX bumper cue in image_09fc85.jpg!)
        for (const sx of [-1, 1]) {
          const slot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.025), matJetBlack);
          slot.position.set(sx * 0.15, 0.422, 2.264); chassis.add(slot);
        }

        // Inverted-Trapezoid Upper Black-Mesh Mitsubishi Grille + Chrome 3-Diamond Emblem!
        const upG = [];
        for (let j = 0; j <= 8; j++) {
          const tx = -0.44 + (0.88 * j) / 8;
          const xW = tx * perim.fCornerHW, zG = perim.fZ(tx) + 0.026;
          const botLift = Math.pow(Math.abs(tx) / 0.44, 1.6) * 0.028;
          upG.push([[xW, 0.495 + botLift, zG], [xW, 0.618, zG - 0.004]]);
        }
        chassis.add(this._buildSmoothLoft(upG, matHoneycomb, false, 1.0, false));
        // Chrome 3-diamond emblem centered in upper grille
        for (const [dx, dy, rz] of [[0, 0.024, 0], [-0.026, -0.014, 0.55], [0.026, -0.014, -0.55]]) {
          const dm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.036, 0.014), matChrome);
          dm.position.set(dx, 0.545 + dy, 2.275); dm.rotation.z = rz; chassis.add(dm);
        }

        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

          // SIGNATURE EVO IX OVAL LOWER INTERCOOLER-PIPE DUCT (`O` hole flanking FMIC — image_09fc85.jpg!)
          const txO = sx * 0.48;
          const ovalRim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.011, 8, 16), matPaint);
          ovalRim.scale.set(1.30, 0.72, 1.0);
          ovalRim.position.set(txO * perim.fCornerHW, 0.232, perim.fZ(txO) + 0.026);
          ovalRim.rotation.y = sx * 0.14; chassis.add(ovalRim);
          const ovalHole = new THREE.Mesh(new THREE.CircleGeometry(0.042, 14), matJetBlack);
          ovalHole.scale.set(1.26, 0.68, 1.0);
          ovalHole.position.set(txO * perim.fCornerHW, 0.232, perim.fZ(txO) + 0.027);
          ovalHole.rotation.y = sx * 0.14; chassis.add(ovalHole);

          // Wide Outer Rectangular Side Oil-Cooler Duct
          const txD = sx * 0.76;
          const oDuct = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.105, 0.036), matJetBlack);
          oDuct.position.set(txD * perim.fCornerHW, 0.340, perim.fZ(txD) + 0.020);
          oDuct.rotation.y = sx * 0.24; chassis.add(oDuct);

          // RAZOR-SHARP HORIZONTAL EVO IX SMOKED MULTI-PROJECTOR HEADLIGHT + AMBER LOWER-OUTER STRIP!
          const txH = sx * 0.74;
          const hlGrp = new THREE.Group();
          hlGrp.position.set(txH * perim.fCornerHW, 0.568, perim.fZ(txH) + 0.022);
          hlGrp.rotation.set(0.06, sx * 0.22, sx * -0.02);
          hlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.118, 0.045), matSmokedLens));
          for (const [lx, pr] of [[-0.088 * sx, 0.038], [0.008 * sx, 0.040], [0.102 * sx, 0.032]]) {
            const ref = new THREE.Mesh(new THREE.CylinderGeometry(pr + 0.006, pr + 0.006, 0.022, 14), matChrome);
            ref.rotation.x = Math.PI / 2; ref.position.set(lx, 0.010, 0.016); hlGrp.add(ref);
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(pr, 10, 8), sideLensMat);
            bulb.scale.set(1, 0.88, 0.55); bulb.position.set(lx, 0.010, 0.024); hlGrp.add(bulb);
          }
          const ambBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.026), matBlinker);
          ambBar.position.set(sx * 0.045, -0.040, 0.018); hlGrp.add(ambBar);
          const hlGlass = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.124, 0.024), matHeadGlass);
          hlGlass.position.z = 0.026; hlGrp.add(hlGlass);
          chassis.add(hlGrp);
        }
      }

      // 3. OPENING ALUMINUM EVO IX HOOD (SEALED TO SEAMLESS HULL) + WIDE RECESSED MESH EXTRACTOR VENT!
      hoodPivot.position.set(0, 0.875, 0.84);
      hoodPivot.rotation.x = 0;
      {
        const hoodTop = [], hoodBot = [];
        const hZ = [0.00, 0.24, 0.50, 0.76, 1.02, 1.24, 1.38];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const lzB = hZ[hi];
          const noseArc = sstep(0.55, 1.0, lzB / 1.38);
          const tR = [], bR = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const lz = isF ? (perim.fZ(tx) - 0.032 - 0.84) : (lzB - 0.095 * (tx * tx) * noseArc);
            const wz = 0.84 + lz;
            const hw = isF ? (perim.fCornerHW * 0.94) : (eTopInX(Math.min(2.14, wz)) + 0.045);
            const px = tx * hw;
            const yT = isF ? (0.648 + 0.020 * (tx * tx) - 0.875 + 0.002) : eHoodY(px, lz);
            tR.push([px, yT, lz]);
            bR.push([px * 0.985, yT - 0.022, lz]);
          }
          hoodTop.push(tR); hoodBot.push(bR);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTop, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBot, matInteriorDk, true, 1.0, false));

        // Signature Wide Recessed Evo IX Hood Mesh Extractor Vent (flush, NOT a raised Subaru scoop!)
        const vRings = [];
        for (const [lz, vw] of [[0.46, 0.36], [0.64, 0.34], [0.80, 0.28]]) {
          const r = [];
          for (let j = 0; j <= 8; j++) {
            const tx = -1 + (2 * j) / 8;
            const px = tx * vw;
            r.push([px, eHoodY(px, lz) + 0.005, lz]);
          }
          vRings.push(r);
        }
        hoodPivot.add(this._buildSmoothLoft(vRings, matHoneycomb, false, 1.0, false));
        const vFrame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.014, 0.032), matJetBlack);
        vFrame.position.set(0, eHoodY(0, 0.46) + 0.006, 0.46); hoodPivot.add(vFrame);
      }

      // 4. CRISP CT9A 4-DOOR SEDAN GREENHOUSE (EXACT 1,450 mm HEIGHT -> roof_yc = 1.403m!)
      //    + ROOF VORTEX GENERATORS + TALL CENTER-REAR MAST ANTENNA + REAR GLASS WIPER (image_09fc69.jpg!)
      const eRoofY = (z) => 1.380 + 0.023 * Math.sin(clamp01((0.30 - z) / 1.28) * Math.PI);
      const eRoofW = (z) => 0.620 - 0.022 * Math.abs(clamp01((0.30 - z) / 1.28) - 0.5);
      {
        const wsRings = [], rwRings = [], roofRings = [], headRings = [];
        for (let row = 0; row <= 4; row++) {
          const v = row / 4;
          const zW = 0.85 + (0.30 - 0.85) * v, yW = 0.870 + (1.380 - 0.870) * Math.pow(v, 0.92), hwW = 0.735 + (0.618 - 0.735) * v;
          const zR = -0.98 + (-1.62 - (-0.98)) * v, yR = 1.380 + (0.923 - 1.380) * Math.pow(v, 0.94), hwR = 0.610 + (0.730 - 0.610) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            rW.push([tx * hwW, yW + 0.018 * (1 - tx * tx), zW + 0.068 * (1 - tx * tx)]);
            rR.push([tx * hwR, yR + 0.018 * (1 - tx * tx), zR - 0.032 * (1 - tx * tx)]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matEvoGlass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, matEvoGlass, true, 1.0, false));
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.036, 0.13), matJetBlack); cowl.position.set(0, 0.872, 0.85); chassis.add(cowl);

        for (const z of [0.30, 0.04, -0.22, -0.48, -0.74, -0.98]) {
          const hw = eRoofW(z), yE = eRoofY(z), rT = [], rH = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const d = 0.022 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, z]); rH.push([tx * (hw - 0.012), yE + d - 0.022, z]);
          }
          roofRings.push(rT); headRings.push(rH);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        // Signature Evo IX Roof Vortex Generators (9 shark-teeth fins across rear roof edge!) + Tall Center Mast Antenna!
        for (let vi = -4; vi <= 4; vi++) {
          const fin = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.032, 3), matJetBlack);
          fin.scale.set(0.55, 1.0, 2.2); fin.rotation.x = -0.35;
          fin.position.set(vi * 0.115, 1.402 - Math.abs(vi) * 0.002, -0.92);
          chassis.add(fin);
        }
        const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.026, 8), matJetBlack);
        antBase.position.set(0, 1.404, -0.96); chassis.add(antBase);
        const antWhip = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.34, 6), matJetBlack);
        antWhip.position.set(0, 1.555, -1.04); antWhip.rotation.x = -0.48; chassis.add(antWhip);

        // Iconic JDM Evo Rear Windshield Wiper parked on right side (-X) of rear glass (image_09fc69.jpg!)
        const rWiper = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.018), matJetBlack);
        rWiper.position.set(-0.22, 0.99, -1.56); rWiper.rotation.set(0.55, 0, 0.08); chassis.add(rWiper);
      }

      const makeEvoP = (p0, p1, r, mat) => {
        const d = new THREE.Vector3().subVectors(p1, p0);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
        m.position.copy(p0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        m.castShadow = true; return m;
      };
      for (const sx of [-1, 1]) {
        chassis.add(makeEvoP(new THREE.Vector3(sx * 0.735, 0.875, 0.83), new THREE.Vector3(sx * 0.618, 1.380, 0.30), 0.032, matPaint));
        chassis.add(makeEvoP(new THREE.Vector3(sx * 0.618, 1.382, 0.30), new THREE.Vector3(sx * 0.610, 1.380, -0.98), 0.032, matPaint));
        // Strong forward-slanted glossy black B-pillar (exact image_09fc63.jpg!)
        chassis.add(makeEvoP(new THREE.Vector3(sx * 0.745, 0.892, -0.18), new THREE.Vector3(sx * 0.620, 1.396, -0.24), 0.028, matJetBlack));
        // Crisp angular CT9A C-pillar sail (straighter, sharper than Subaru's rounded bubble!)
        const cS = [];
        for (let ci = 0; ci <= 6; ci++) {
          const u = ci / 6;
          const yS = 1.380 + (0.923 - 1.380) * u;
          const zF = -0.84 + (-1.18 - (-0.84)) * u, zR = -0.98 + (-1.62 - (-0.98)) * u;
          const xO = 0.610 + (0.750 - 0.610) * u;
          cS.push([[sx * xO, yS, zF], [sx * (xO + 0.008), yS, (zF + zR) * 0.5], [sx * (xO - 0.010), yS, zR]]);
        }
        chassis.add(this._buildSmoothLoft(cS, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cS, matInteriorDk, sx > 0, 1.0, false));
        const sg = [
          [[sx * 0.738, 0.875,  0.81], [sx * 0.618, 1.378,  0.30]],
          [[sx * 0.745, 0.892, -0.18], [sx * 0.620, 1.396, -0.24]],
          [[sx * 0.752, 0.912, -1.16], [sx * 0.612, 1.376, -0.84]]
        ];
        chassis.add(this._buildSmoothLoft(sg, matEvoGlass, sx < 0, 1.0, false));
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 1.72), matInteriorDk);
        dc.position.set(sx * 0.75, 0.54, 0.04); chassis.add(dc);
      }
      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.66, 0.08), matInteriorDk); fw.position.set(0, 0.54, 0.82); chassis.add(fw);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.66, 0.08), matInteriorDk); rb.position.set(0, 0.54, -1.08); chassis.add(rb);
      const ps = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.05, 0.68), matInteriorDk); ps.position.set(0, 0.898, -1.34); chassis.add(ps);
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.065, 4.02), matMatteBlk); floorSpine.position.set(0, 0.165, 0.0); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.065, 1.74), matMatteBlk); floorMid.position.set(0, 0.165, 0.04); chassis.add(floorMid);

      // 5. SEAMLESS UPRIGHT CT9A TRUNK, TALL TAPERED EVO IX CARBON WING & TRIANGULAR ALTEZZA TAILLIGHTS!
      {
        const nRX = 16;
        const deckRings = [];
        for (let di = 0; di < 4; di++) {
          const zB = [-1.62, -1.82, -2.02, -2.21][di];
          const isLip = (di === 3);
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zC = isLip ? (perim.rZ(tx) + 0.032) : (zB + 0.035 * (tx * tx));
            const hw = isLip ? (perim.rCornerHW * 0.94) : (eTopInX(zB) + 0.045);
            const yB = isLip ? 0.915 : eBeltY(zB, false);
            ring.push([tx * hw, yB + 0.014 * (1 - tx * tx), zC]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Center Rear 3-Diamond Emblem + Red MR/IX Trunk Tag + Recessed Plate Pocket (image_09fc69.jpg!)
        const pBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.03), matJetBlack);
        pBox.position.set(0, 0.465, -2.252); chassis.add(pBox);
        for (const [dx, dy, rz] of [[0, 0.022, 0], [-0.024, -0.012, 0.55], [0.024, -0.012, -0.55]]) {
          const dm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.034, 0.012), matChrome);
          dm.position.set(dx, 0.845 + dy, -2.262); dm.rotation.z = rz; chassis.add(dm);
        }
        const mrBadge = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.026, 0.012), matRedBadge);
        mrBadge.position.set(-0.32, 0.72, -2.256); chassis.add(mrBadge);

        // ICONIC EVO IX TRIANGULAR-SLOPED CLEAR/SMOKED ALTEZZA TAILLIGHTS w/ DUAL RUBY CIRCLES (image_09fc69.jpg!)
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const txT = sx * 0.70;
          const tlGrp = new THREE.Group();
          tlGrp.position.set(txT * perim.rCornerHW, 0.785, perim.rZ(txT) - 0.022);
          tlGrp.rotation.y = sx * -0.14;
          // Distinct triangular-trapezoid smoked Altezza housing (taller outside, tapers smoothly inward!)
          const tlShape = new THREE.Shape();
          tlShape.moveTo(-0.20, -0.068);
          tlShape.lineTo( 0.20, -0.068);
          tlShape.lineTo( sx > 0 ? 0.14 : 0.20, sx > 0 ? 0.078 : 0.030);
          tlShape.lineTo( sx > 0 ? -0.20 : -0.14, sx > 0 ? 0.030 : 0.078);
          tlShape.closePath();
          const tlGeo = new THREE.ExtrudeGeometry(tlShape, { depth: 0.032, bevelEnabled: false });
          tlGeo.translate(0, 0, -0.016);
          tlGrp.add(new THREE.Mesh(tlGeo, matClearAltez));
          // Dark smoked inner backing + 2 signature bold ruby-red circles + inner reverse circle!
          for (const [ox, oy, rPod, pMat] of [[sx * 0.085, 0.008, 0.044, tMat], [sx * -0.025, 0.006, 0.038, tMat], [sx * -0.125, -0.015, 0.026, matReverse]]) {
            const bezel = new THREE.Mesh(new THREE.CylinderGeometry(rPod + 0.006, rPod + 0.006, 0.016, 14), matJetBlack);
            bezel.rotation.x = Math.PI / 2; bezel.position.set(ox, oy, -0.015); tlGrp.add(bezel);
            const pod = new THREE.Mesh(new THREE.CylinderGeometry(rPod, rPod, 0.018, 14), pMat);
            pod.rotation.x = Math.PI / 2; pod.position.set(ox, oy, -0.018); tlGrp.add(pod);
          }
          chassis.add(tlGrp);
        }

        // ICONIC TALL EVO IX WING: Swept-Back Tapered Painted Endplates (angled slightly inward at top!) + Carbon Blade!
        const evoBlade = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.036, 0.22), matGlossCarbon);
        evoBlade.position.set(0, 1.295, -2.06); evoBlade.rotation.x = 0.06; evoBlade.castShadow = true; chassis.add(evoBlade);
        for (const sx of [-1, 1]) {
          // True tapered sculpted Evo wing endplate shape (wide at trunk base, swept backward & narrower at top — image_09fc63.jpg!)
          const epShape = new THREE.Shape();
          epShape.moveTo(-0.18, 0.00);
          epShape.lineTo( 0.16, 0.00);
          epShape.lineTo( 0.08, 0.42);
          epShape.lineTo(-0.14, 0.42);
          epShape.closePath();
          const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
          epGeo.translate(0, 0, -0.0225);
          epGeo.rotateY(Math.PI / 2);
          const epMesh = new THREE.Mesh(epGeo, matPaint);
          epMesh.position.set(sx * 0.675, 0.895, -2.02);
          epMesh.rotation.z = sx * 0.14; // classic inward lean at top matching image_09fc69.jpg!
          epMesh.castShadow = true;
          chassis.add(epMesh);
        }
        const evo3rd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.016, 0.020), matTaillightL);
        evo3rd.position.set(0, 1.295, -2.175); chassis.add(evo3rd);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.23, 0.72);
    }

    else if (vehicleId === "rangerover") {
      plateText = "MONARCH"; hlY = 0.84; hlZ = 2.48; hlSpread = 0.72;
      const w = spec.bodyWidth;

      // Iconic tall, poised L322 Range Rover silhouette with clamshell hood & floating greenhouse!
      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, -2.40, 2.38, 0.42, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.06));
      s.quadraticCurveTo(2.50, 0.72, 2.42, 1.06);   // authoritative Range Rover nose
      s.lineTo(0.98, 1.12);                         // flat clamshell hood
      s.lineTo(0.62, 1.78);                         // tall commanding windshield
      s.lineTo(-2.12, 1.78);                        // long regal SUV roofline
      s.lineTo(-2.42, 1.08);                        // slight rear hatch rake
      s.closePath();
      chassis.add(this._extrudeSideProfile(s, w - 0.10, matPaint, 0.07, 0.08, cockpitCfg));

      // Signature Range Rover Silver Mesh Grille & Front Side Door Gill Vents!
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.34, 0.08), matChrome);
      grille.position.set(0, 0.84, 2.47); chassis.add(grille);
      for (let gy = 0.74; gy <= 0.94; gy += 0.10) {
        const sl = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.035, 0.10), matMetal);
        sl.position.set(0, gy, 2.48); chassis.add(sl);
      }

      // Iconic Range Rover side fender gill vents & silver lower trim strip
      for (const sx of [-1, 1]) {
        const gill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.30, 0.24), matChrome);
        gill.position.set(sx * (w * 0.49), 0.90, 0.88); chassis.add(gill);
        const sideStep = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 2.42), matChrome);
        sideStep.position.set(sx * (w * 0.52), 0.40, 0.04); chassis.add(sideStep);
      }

      // Signature Blacked-Out "Floating Roof" Pillar Glass Greenhouse!
      const wind = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.64, 0.06), matGlass); wind.visible = false;
      wind.position.set(0, 1.46, 0.82); wind.rotation.x = -0.48; chassis.add(wind);
      const rGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.58, 0.06), matGlass); rGlass.visible = false;
      rGlass.position.set(0, 1.44, -2.28); rGlass.rotation.x = 0.38; chassis.add(rGlass);
      for (const sx of [-1, 1]) {
        const fullGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 2.75), matGlass); fullGlass.visible = false;
        fullGlass.position.set(sx * (w * 0.48), 1.44, -0.78); chassis.add(fullGlass);
        // Gloss black pillars (floating roof signature!)
        for (const pz of [0.10, -0.95]) {
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.56, 0.12), matRubber);
          pil.position.set(sx * (w * 0.485), 1.44, pz); chassis.add(pil);
        }
      }

      // Clamshell hinged hood
      hoodPivot.position.set(0, 1.13, 0.98);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.09, 1.42), matPaint);
      hood.position.set(0, 0.02, 0.70); hoodPivot.add(hood);

      // Split Range Rover tailgate crease + roof rails
      const splitLine = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.04, 0.06), matChrome);
      splitLine.position.set(0, 0.96, -2.42); chassis.add(splitLine);
      for (const sx of [-0.74, 0.74]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.45), matChrome);
        rail.position.set(sx, 1.84, -0.75); chassis.add(rail);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.42, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.06));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matPaint, 0.14, 0.46);
      this._addMirrors(chassis, w * 0.50, 1.32, 0.68, matRubber, matChrome, 0.24);
    }

    // ========================================================================
    // 6. LAND CRUISER 79 PICKUP
    // ========================================================================
    else if (vehicleId === "lc79") {
      plateText = "FRNT-79"; hlY = 0.82; hlZ = 2.66; hlSpread = 0.68;
      const w = spec.bodyWidth;
      const cabShape = new THREE.Shape();
      this._traceBottomWithWheelArches(cabShape, -0.32, 2.58, 0.46, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.02)); cabShape.lineTo(2.62, 1.02);
      cabShape.lineTo(1.06, 1.08); cabShape.lineTo(0.88, 1.74); cabShape.lineTo(-0.28, 1.74); cabShape.closePath();
      chassis.add(this._extrudeSideProfile(cabShape, w - 0.14, matPaint, 0.06, 0.07, cockpitCfg));

      for (const sx of [-1, 1]) {
        const fend = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 1.56), matPaint);
        fend.position.set(sx * (w * 0.44), 0.76, 1.82); fend.castShadow = true; chassis.add(fend);
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.16), new THREE.MeshBasicMaterial({ color: 0xffaa00 }));
        pod.position.set(sx * (w * 0.44), 1.02, 2.38); chassis.add(pod);
      }
      const fBump = new THREE.Mesh(new THREE.BoxGeometry(w * 1.04, 0.26, 0.30), matMetal);
      fBump.position.set(0, 0.52, 2.68); chassis.add(fBump);
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.40, 0.08), matRubber);
      grille.position.set(0, 0.82, 2.65); chassis.add(grille);
      for (let gx = -0.44; gx <= 0.44; gx += 0.17) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.10), matChrome);
        slat.position.set(gx, 0.82, 2.66); chassis.add(slat);
      }
      hoodPivot.position.set(0, 1.09, 1.06);
      const hoodPanel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.08, 1.52), matPaint);
      hoodPanel.position.set(0, 0.02, 0.76); hoodPivot.add(hoodPanel);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.56, 0.06), matGlass); wind.visible = false;
      wind.position.set(0, 1.42, 0.99); wind.rotation.x = -0.25; chassis.add(wind);
      for (const sx of [-1, 1]) {
        const sw = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.86), matGlass); sw.visible = false;
        sw.position.set(sx * (w * 0.46), 1.42, 0.34); chassis.add(sw);
      }
      const trayZ = -1.56, trayLen = 2.34, trayW = w * 1.05;
      const trayDeck = new THREE.Mesh(new THREE.BoxGeometry(trayW, 0.16, trayLen), matGalv);
      trayDeck.position.set(0, 0.76, trayZ); trayDeck.castShadow = true; chassis.add(trayDeck);
      for (const sx of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.40, trayLen), matGalv);
        side.position.set(sx * (trayW * 0.48), 1.03, trayZ); side.castShadow = true; chassis.add(side);
      }
      const rearDrop = new THREE.Mesh(new THREE.BoxGeometry(trayW, 0.40, 0.09), matGalv);
      rearDrop.position.set(0, 1.03, trayZ - trayLen * 0.5 + 0.05); chassis.add(rearDrop);
      const hrTop = new THREE.Mesh(new THREE.BoxGeometry(trayW * 0.94, 0.09, 0.09), matMetal);
      hrTop.position.set(0, 1.84, -0.40); chassis.add(hrTop);
      for (const sx of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.04, 0.09), matMetal);
        post.position.set(sx * (trayW * 0.44), 1.32, -0.40); chassis.add(post);
      }
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.46, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.02));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matRubber, 0.18, 0.5);
      this._addMirrors(chassis, w * 0.48, 1.42, 0.78, matChrome, matChrome, 0.28);
    }

    // ========================================================================
    // 7. MITSUBISHI DELICA L300 4x4
    // ========================================================================
    else if (vehicleId === "delica") {
      plateText = "PO-TETO"; hlY = 0.84; hlZ = 2.16; hlSpread = 0.56;
      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, -2.08, 2.06, 0.42, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.06)); s.lineTo(2.14, 0.96);
      s.lineTo(1.76, 1.66); s.quadraticCurveTo(1.56, 1.94, 1.20, 1.94);
      s.lineTo(-1.88, 1.94); s.quadraticCurveTo(-2.10, 1.88, -2.10, 1.56); s.closePath();
      chassis.add(this._extrudeSideProfile(s, 1.72, matPaint, 0.06, 0.07, cockpitCfg));
      // v16.6 Shortened two-tone lower rocker band strictly between wheel arches!
      const lowerBand = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.42, 1.32), matTrim);
      lowerBand.position.set(0, 0.64, 0.08); chassis.add(lowerBand);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.62, 0.07), matGlass); wind.visible = false;
      wind.position.set(0, 1.38, 1.97); wind.rotation.x = -0.50; chassis.add(wind);
      for (const sx of [-1, 1]) {
        const sg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 3.25), matGlass); sg.visible = false;
        sg.position.set(sx * 0.87, 1.44, -0.15); chassis.add(sg);
        const sky = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 2.35), matGlass);
        sky.position.set(sx * 0.44, 1.98, -0.25); chassis.add(sky);
      }
      const bashBar = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.44, 0.14), matChrome);
      bashBar.position.set(0, 0.66, 2.24); chassis.add(bashBar);
      for (const lx of [0.32, 0.56]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.42, 0.04), matChrome);
        rail.position.set(lx, 1.24, -2.14); chassis.add(rail);
      }
      hoodPivot.position.set(0, 1.02, 2.12);
      const hatch = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.30, 0.08), matTrim);
      hatch.position.set(0, -0.15, 0.04); hoodPivot.add(hatch);
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.42, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.06));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matTrim, 0.15, 0.46);
      this._addMirrors(chassis, 0.88, 1.34, 1.66, matChrome, matRubber, 0.22);
    }

    // ========================================================================
    // 8. SUZUKI JIMNY JB74
    // ========================================================================
    else if (vehicleId === "jimny") {
      plateText = "KIMO-4X4"; roundHL = true; hlY = 0.78; hlZ = 1.78; hlSpread = 0.52;
      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, -1.68, 1.70, 0.44, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 0.96)); s.lineTo(1.74, 0.96);
      s.lineTo(0.68, 1.02); s.lineTo(0.52, 1.62); s.lineTo(-1.58, 1.62); s.lineTo(-1.70, 1.02); s.closePath();
      chassis.add(this._extrudeSideProfile(s, 1.58, matPaint, 0.06, 0.06, cockpitCfg));
      const blackRoof = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.12, 2.18), matRubber);
      blackRoof.position.set(0, 1.68, -0.52); chassis.add(blackRoof);
      const fB = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.28, 0.28), matRubber);
      fB.position.set(0, 0.46, 1.78); chassis.add(fB);
      const rB = fB.clone(); rB.position.z = -1.76; chassis.add(rB);
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.34, 0.08), matRubber);
      grille.position.set(0, 0.78, 1.76); chassis.add(grille);
      for (let gx = -0.28; gx <= 0.28; gx += 0.14) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.10), matMetal);
        slot.position.set(gx, 0.78, 1.77); chassis.add(slot);
      }
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.50, 0.06), matGlass); wind.visible = false;
      wind.position.set(0, 1.32, 0.62); wind.rotation.x = -0.26; chassis.add(wind);
      for (const sx of [-1, 1]) {
        const winS = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 1.82), matGlass); winS.visible = false;
        winS.position.set(sx * 0.79, 1.32, -0.46); chassis.add(winS);
      }
      const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.22, 16), matTire);
      spareTire.rotation.x = Math.PI / 2; spareTire.position.set(0, 0.94, -1.86); chassis.add(spareTire);
      hoodPivot.position.set(0, 1.02, 0.68);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.08, 1.04), matPaint);
      hood.position.set(0, 0.02, 0.52); hoodPivot.add(hood);
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.44, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 0.96));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matRubber, 0.18, 0.48);
      this._addMirrors(chassis, 0.80, 1.24, 0.52, matRubber, matRubber, 0.22);
    }

    // ========================================================================
    // 9. TRAVOLT GARUDA PT-R NISMO (R35 GT-R) — EXACT 1:1 REAL-WORLD DIMENSIONS!
    //    Length: 4,700 mm | Width: 1,895 mm (2,095 mm w/ mirrors) | Height: 1,370 mm
    //    Wheelbase: 2,780 mm (Front +1.41, Rear -1.37) | Flush 20" Wheels
    //    Zero-Z-Fight Sculpted 3D R35 Headlights, Visible Carbon NACA Hood Ducts,
    //    Reflective Blue-Smoked Windows & 100% Solid Dark Interior Cabin Liner!
    // ========================================================================
    else if (vehicleId === "gtr_r35") {
      plateText = "PT-R"; hlY = 0.67; hlZ = 2.15; hlSpread = 0.67;
      const w = spec.bodyWidth; // 1.895 m exact

      matPaint.roughness = 0.14;
      matPaint.metalness = 0.28;
      const matGlossCarbon = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.24, metalness: 0.34
      });
      const matHoneycomb = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.82, metalness: 0.16
      });
      const matGlossBlack = new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.14, metalness: 0.45 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matDarkChrome = new THREE.MeshStandardMaterial({ color: 0x454d58, roughness: 0.20, metalness: 0.86 });
      const matRedNismo   = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.26, metalness: 0.28 });
      const matSmoked     = new THREE.MeshStandardMaterial({ color: 0x141921, roughness: 0.18, metalness: 0.62 });
      const matDrl        = new THREE.MeshBasicMaterial({ color: 0xf6fbff });
      const matFogRed     = new THREE.MeshBasicMaterial({ color: 0xc8141c });
      const matHeadGlass  = new THREE.MeshStandardMaterial({
        color: 0xd8f0ff, roughness: 0.06, metalness: 0.35,
        transparent: true, opacity: 0.28, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      });
      // Glossy Reflective Blue-Smoked Automotive Window Tint (opacity 0.42 < 0.45 -> auto-hides in 1st-person POV!)
      const matR35Glass = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x0a263d, emissiveIntensity: 0.24,
        roughness: 0.06, metalness: 0.68,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matGlossBlack, matInteriorDk, matRedNismo, matDarkChrome, matSmoked
      ];

      // ----------------------------------------------------------------------
      // EXACT 1:1 R35 PARAMETRIC CURVES
      // Ground offset at stock rideHeight = +0.041m -> roof peak y_c = 1.329m => 1,370 mm exact!
      // Max body half-width = 0.9475m => 1,895 mm exact! Overall length z = -2.35..+2.35 => 4,700 mm!
      // ----------------------------------------------------------------------
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const bodyHW = (z) => {
        let hw = 0.895;
        hw += 0.036 * Math.exp(-Math.pow((z - 1.40) / 0.48, 2)); // Front fender swell (~0.931m)
        hw += 0.0525 * Math.exp(-Math.pow((z + 1.34) / 0.56, 2)); // Rear hip max = 0.9475m (1,895 mm!)
        hw -= 0.022 * Math.exp(-Math.pow((z - 0.04) / 0.55, 2)); // Sculpted concave door waist
        if (z > 1.66) {
          const u = clamp01((z - 1.66) / 0.68);
          hw -= 0.225 * Math.pow(u, 2.15); // Tapered curved nose
        }
        if (z < -1.72) {
          const u = clamp01((-1.72 - z) / 0.61);
          hw -= 0.175 * Math.pow(u, 2.05); // Tapered curved tail
        }
        return hw;
      };

      const beltY = (z) => {
        if (z >= 0.86) {
          const u = clamp01((z - 0.86) / (2.33 - 0.86));
          const base = 0.875 - 0.255 * Math.pow(u, 1.40);
          const fenderCrest = 0.032 * Math.exp(-Math.pow((z - 1.41) / 0.42, 2));
          return base + fenderCrest;
        } else if (z >= -1.72) {
          const u = clamp01((0.86 - z) / (0.86 + 1.72));
          return 0.875 + 0.065 * sstep(0, 1, u); // Rises smoothly to muscular rear hips (0.940m)
        } else {
          const u = clamp01((-1.72 - z) / (2.31 - 1.72));
          return 0.940 - 0.042 * Math.pow(u, 1.3); // Rear deck edge = 0.898m
        }
      };

      // Sill bottom = 0.165m (~20.5cm ground clearance stock, ~12.5cm lowered)
      // Circular wheel arch cutouts centered on exact axles (+1.41, -1.37), cy=0.33, r=0.43 -> apex 0.76m!
      const bottomY = (z) => {
        let y = 0.165;
        if (z > 2.04) y += 0.020 * sstep(2.04, 2.33, z);
        else if (z < -1.94) y += 0.040 * sstep(-1.94, -2.31, z);
        const df = Math.abs(z - 1.41), rf = 0.432;
        if (df < rf) y = Math.max(y, 0.33 + Math.sqrt(Math.max(0, rf * rf - df * df)));
        const dr = Math.abs(z + 1.37), rr = 0.432;
        if (dr < rr) y = Math.max(y, 0.33 + Math.sqrt(Math.max(0, rr * rr - dr * dr)));
        return y;
      };

      const topInnerX = (z) => {
        if (z > 0.86) {
          const u = clamp01((z - 0.86) / (2.33 - 0.86));
          return 0.69 - 0.145 * Math.pow(u, 1.35);
        } else if (z > -1.72) {
          const u = clamp01((0.86 - z) / (0.86 + 1.72));
          return 0.76 + 0.025 * Math.sin(u * Math.PI);
        } else {
          const u = clamp01((-1.72 - z) / (2.31 - 1.72));
          return 0.72 - 0.095 * Math.pow(u, 1.4);
        }
      };

      // Exact hood surface height helper (shared by hood loft AND NACA hood ducts -> 100% flush!)
      const hoodSurfY = (px, lz) => {
        const wz = 0.86 + lz;
        const uZ = clamp01(lz / 1.47);
        const halfHoodW = topInnerX(wz) + 0.016;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfHoodW)));
        const baseY = beltY(wz) - 0.875;
        // Taper transverse camber smoothly into nose bridge curve (0.016) at very front lip (uZ -> 1)!
        const noseBlend = sstep(0.76, 1.0, uZ);
        const camber = (0.026 * (1 - noseBlend) + 0.015 * noseBlend) * (1 - tx * tx);
        const domeW = 0.42 - 0.12 * uZ;
        const domeH = 0.030 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow(tx / domeW, 2));
        const ridgePos = 0.56 - 0.16 * uZ;
        const ridge = 0.008 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow((Math.abs(tx) - ridgePos) / 0.10, 2));
        // Smooth front-edge nose tuck downward so hood meets nose bridge with ZERO gap!
        const frontTuck = -0.014 * Math.pow(noseBlend, 1.6);
        return baseY + camber + domeH + ridge + 0.006 + frontTuck;
      };

      const zStations = [
        -2.31, -2.21, -2.07, -1.92, -1.815,
        -1.802, -1.775, -1.725, -1.65, -1.56, -1.465, -1.37, -1.275, -1.18, -1.09, -1.015, -0.965, -0.938,
        -0.925, -0.66, -0.34, 0.00, 0.34, 0.64, 0.86, 0.965,
        0.978, 1.005, 1.055, 1.13, 1.22, 1.315, 1.41, 1.505, 1.60, 1.69, 1.765, 1.815, 1.842,
        1.855, 1.98, 2.10, 2.22, 2.32
      ];

      // ----------------------------------------------------------------------
      // 1. SCULPTED CURVED LEFT & RIGHT BODY FLANKS + INNER ARCH RETURN LIPS
      // ----------------------------------------------------------------------
      const vSteps = 10;
      for (const sx of [-1, 1]) {
        const rings = [];
        for (let zi = 0; zi < zStations.length; zi++) {
          const z = zStations[zi];
          const hw = bodyHW(z);
          const yb = bottomY(z);
          const yt = beltY(z);
          const inX = topInnerX(z);
          const spanY = Math.max(0.055, yt - yb);
          const inArch = (Math.abs(z - 1.41) < 0.432) || (Math.abs(z + 1.37) < 0.432);
          const creaseY = 0.48 + 0.24 * sstep(0.85, -1.25, z);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            let px, py;
            if (v <= 0.78) {
              const u = v / 0.78;
              py = yb + spanY * Math.pow(u, 0.96);
              const tuckBot = inArch ? 0.014 : 0.048;
              const prof = Math.sin(u * Math.PI);
              let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + 0.024 * prof - 0.028 * Math.pow(u, 3.0);
              if (z > -1.02 && z < 0.85) {
                xMag += 0.014 * Math.exp(-Math.pow(Math.abs(py - creaseY) / 0.062, 2));
                xMag -= 0.015 * Math.exp(-Math.pow(Math.abs(py - 0.32) / 0.080, 2));
              }
              px = sx * xMag;
            } else {
              const u = (v - 0.78) / 0.22;
              const edgeX = hw - 0.028;
              px = sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.92));
              // Smoothly recess the front fender corner slightly under the headlight pod (z = 1.76..2.26) -> ZERO z-fighting!
              const hlDip = (z > 1.72 && z < 2.28)
                ? 0.016 * Math.sin(clamp01((z - 1.72) / 0.56) * Math.PI) * Math.sin(u * Math.PI)
                : 0;
              py = yt + Math.sin(u * Math.PI) * 0.016 - 0.008 * u - hlDip;
            }
            ring.push([px, py, z]);
          }
          rings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rings, matPaint, sx > 0, 1.2, true));

        // Rolled dark inner wheel-arch return lips (sheet-metal depth around wheel openings!)
        for (const az of [1.41, -1.37]) {
          const archRings = [];
          const rArch = 0.432;
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1.0 - ai / 18);
            const pz = az + Math.cos(ang) * rArch;
            const py = 0.33 + Math.sin(ang) * rArch;
            const xOut = bodyHW(pz) - 0.014;
            const xIn  = xOut - 0.090;
            archRings.push([[sx * xOut, py, pz], [sx * xIn, py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matGlossBlack, sx < 0, 1.0, false));
        }
      }

      // ----------------------------------------------------------------------
      // 2. UNIFIED CURVED FRONT BUMPER, CLEAN V-MOTION HONEYCOMB GRILLE & CARBON SPLITTER
      // ----------------------------------------------------------------------
      {
        const noseRings = [];
        const nX = 14;
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * 0.55;
          const zCurve = 2.345 - 0.062 * (tx * tx);
          const yHoodF = 0.625 + 0.016 * (1 - tx * tx);
          noseRings.push([
            [xW, yHoodF + 0.006, zCurve - 0.09],
            [xW, yHoodF,         zCurve - 0.015],
            [xW, yHoodF - 0.032, zCurve + 0.014],
            [xW, yHoodF - 0.064, zCurve + 0.004]
          ]);
        }
        chassis.add(this._buildSmoothLoft(noseRings, matPaint, true, 1.0, true));
      }

      for (const sx of [-1, 1]) {
        const bumperRings = [];
        const profPts = [
          [bodyHW(1.98) - 0.014, 1.98],
          [bodyHW(2.10) - 0.012, 2.10],
          [bodyHW(2.22) - 0.010, 2.22],
          [0.710,                2.295],
          [0.620,                2.322],
          [0.525,                2.338],
          [0.440,                2.342]
        ];
        for (let pi = 0; pi < profPts.length; pi++) {
          const [bx, bz] = profPts[pi];
          const isGrilleEdge = (pi === profPts.length - 1);
          const yTopB = beltY(Math.min(2.32, bz)) - (pi >= 4 ? 0.010 : 0.0);
          const ring = [];
          for (let jy = 0; jy <= 6; jy++) {
            const v = jy / 6;
            const y = 0.185 + v * (yTopB - 0.185);
            const pxMag = isGrilleEdge ? (0.495 - v * 0.095) : (bx - 0.025 * Math.pow(1 - v, 2) + 0.012 * Math.sin(v * Math.PI));
            const pz = bz + 0.016 * Math.sin(v * Math.PI);
            ring.push([sx * pxMag, y, pz]);
          }
          bumperRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(bumperRings, matPaint, sx > 0, 1.0, true));

        // Recessed Outer Front Brake-Cooling Duct + Horizontal Slats + Crisp 6-LED White DRL Bar!
        const ductGrp = new THREE.Group();
        ductGrp.position.set(sx * 0.625, 0.320, 2.312);
        ductGrp.rotation.y = sx * 0.24;
        ductGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.185, 0.060), matGlossBlack));
        const ductBezel = new THREE.Mesh(new THREE.BoxGeometry(0.230, 0.198, 0.022), matGlossCarbon);
        ductBezel.position.z = 0.018; ductGrp.add(ductBezel);
        for (const sy of [-0.044, 0.004]) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.015, 0.034), matDarkChrome);
          slat.position.set(0, sy, 0.028); ductGrp.add(slat);
        }
        for (let di = 0; di < 6; di++) {
          const dot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.020), matDrl);
          dot.position.set(-0.070 + di * 0.028, 0.062, 0.034); ductGrp.add(dot);
        }
        chassis.add(ductGrp);

        // Signature Crimson-Red Vertical Inner Intake Blades framing the lower V-Motion mouth!
        const redBlade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.215, 0.082), matRedNismo);
        redBlade.position.set(sx * 0.478, 0.305, 2.322);
        redBlade.rotation.z = sx * 0.15;
        chassis.add(redBlade);

        // Front Bumper Corner Carbon Aero Canard Winglet
        const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.11, 0.165), matGlossCarbon);
        winglet.position.set(sx * 0.835, 0.225, 2.19);
        winglet.rotation.y = sx * 0.24;
        winglet.rotation.z = sx * -0.15;
        chassis.add(winglet);
      }

      // Clean Plateless Deep V-Motion Honeycomb Grille + Twin Intercooler Core + Bold Chrome V-Motion Frame!
      const grilleMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.37), matHoneycomb);
      grilleMesh.position.set(0, 0.380, 2.295);
      chassis.add(grilleMesh);
      const icCore = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.175, 0.045), matDarkChrome);
      icCore.position.set(0, 0.290, 2.275);
      chassis.add(icCore);
      // Clean Gloss-Black Center Bumper Divider Bar (NO front license plate — pure track spec!)
      const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.062, 0.065), matGlossBlack);
      grilleBar.position.set(0, 0.405, 2.345);
      chassis.add(grilleBar);
      const vBot = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.024, 0.046), matChrome);
      vBot.position.set(0, 0.445, 2.368);
      chassis.add(vBot);
      for (const sx of [-1, 1]) {
        const vArm = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.155, 0.046), matChrome);
        vArm.position.set(sx * 0.320, 0.510, 2.360);
        vArm.rotation.z = sx * -0.46;
        chassis.add(vArm);
      }
      const gtrEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.072, 0.022), matChrome);
      gtrEmblem.position.set(0, 0.505, 2.328);
      chassis.add(gtrEmblem);
      const nismoGrilleTag = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.024, 0.022), matRedNismo);
      nismoGrilleTag.position.set(-0.20, 0.505, 2.328);
      chassis.add(nismoGrilleTag);

      // Curved Carbon-Fiber Front Chin Splitter + Continuous Crimson-Red NISMO Pinstripe (tip at z = +2.350m!)
      {
        const lipRings = [];
        const redRings = [];
        const nL = 16;
        for (let i = 0; i <= nL; i++) {
          const tx = -1 + (2 * i) / nL;
          const xW = tx * 0.85;
          const zTip = 2.350 - 0.18 * (tx * tx);
          const archLift = 0.020 * Math.exp(-Math.pow(tx / 0.42, 2));
          const yL = 0.155 + archLift;
          lipRings.push([
            [xW, yL + 0.034, zTip - 0.22],
            [xW, yL + 0.030, zTip],
            [xW, yL,         zTip + 0.008],
            [xW, yL,         zTip - 0.22]
          ]);
          redRings.push([
            [xW, yL + 0.017, zTip + 0.011],
            [xW, yL + 0.002, zTip + 0.011]
          ]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matGlossCarbon, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(redRings, matRedNismo, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 3. CRISP ZERO-Z-FIGHT SCULPTED 3D R35 HEADLIGHT ASSEMBLIES!
      //    Beveled smoked teardrop housings sitting cleanly above the recessed fender pocket,
      //    with chrome perimeter trim, 3 forward-aimed LED projector pods, iconic R35 white
      //    lightning-bolt DRL & glossy curved glass cover!
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

        // 3A. Closed 3D Sculpted Teardrop Headlight Housing (guaranteed clear of white paint!)
        const hlZ = [1.74, 1.85, 1.98, 2.11, 2.22, 2.29];
        const rimRings = [];
        const glassRings = [];
        for (let hi = 0; hi < hlZ.length; hi++) {
          const z = hlZ[hi];
          const u = hi / (hlZ.length - 1);
          const wFrac = Math.max(0.06, Math.sin(Math.pow(u, 0.72) * Math.PI * 0.90));
          const xEdge = bodyHW(z) - 0.032;
          const xIn   = xEdge - 0.235 * wFrac;
          const xMid  = (xEdge + xIn) * 0.5;
          const ySurf = beltY(z);
          // Raised proud above the recessed fender pocket (+0.012..+0.030m) so ZERO white paint ever bleeds through!
          const yBaseIn  = ySurf + 0.016;
          const yBaseMid = ySurf + 0.022;
          const yBaseOut = ySurf - 0.010;
          rimRings.push([
            [sx * xIn,   yBaseIn,  z],
            [sx * xMid,  yBaseMid, z],
            [sx * xEdge, yBaseOut, z]
          ]);
          glassRings.push([
            [sx * xIn,   yBaseIn  + 0.014, z + 0.004],
            [sx * xMid,  yBaseMid + 0.030 * (0.45 + 0.55 * wFrac), z + 0.012],
            [sx * xEdge, yBaseOut + 0.012, z + 0.008]
          ]);
        }
        // Dark metallic reflector bowl + raised curved clear lens cover
        chassis.add(this._buildSmoothLoft(rimRings, matSmoked, sx < 0, 1.0, false));
        chassis.add(this._buildSmoothLoft(glassRings, matHeadGlass, sx < 0, 1.0, false));

        // Perimeter glossy black & dark-chrome headlight housing surround walls sealing cleanly to the fender!
        const inWallRings = [], outWallRings = [];
        for (let hi = 0; hi < hlZ.length; hi++) {
          const pInTop = rimRings[hi][0], pOutTop = rimRings[hi][2];
          inWallRings.push([pInTop, [pInTop[0], pInTop[1] - 0.034, pInTop[2]]]);
          outWallRings.push([pOutTop, [pOutTop[0], pOutTop[1] - 0.034, pOutTop[2]]]);
        }
        chassis.add(this._buildSmoothLoft(inWallRings, matGlossBlack, sx > 0, 1.0, false));
        chassis.add(this._buildSmoothLoft(outWallRings, matGlossBlack, sx < 0, 1.0, false));

        // 3B. Forward-Facing Triple-Projector LED Optics (clearly visible straight-on from the front!)
        const projSpecs = [
          [2.19, 0.595, 0.036, 0.018], // Large main low-beam LED projector (inner front)
          [2.09, 0.655, 0.031, 0.022], // Mid high-beam LED projector
          [1.97, 0.710, 0.025, 0.024]  // Upper outer projector
        ];
        for (const [pz, xOff, pr, yLift] of projSpecs) {
          const py = beltY(pz) + yLift;
          const px = sx * xOff;
          // Chrome shroud cylinder facing straight forward (+Z)
          const shroud = new THREE.Mesh(new THREE.CylinderGeometry(pr + 0.008, pr + 0.010, 0.045, 14), matChrome);
          shroud.rotation.x = Math.PI / 2;
          shroud.position.set(px, py, pz);
          chassis.add(shroud);
          // Bright forward-aimed projector dome wired to matHeadlightL / matHeadlightR
          const lens = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 8), sideLensMat);
          lens.scale.set(1.0, 0.90, 0.55);
          lens.position.set(px, py, pz + 0.022);
          chassis.add(lens);
        }

        // 3C. Iconic Crisp R35 White "Lightning-Bolt" LED DRL Signature nested cleanly inside the headlight!
        const drlPts = [
          [sx * 0.755, beltY(1.86) + 0.024, 1.86],
          [sx * 0.720, beltY(2.06) + 0.026, 2.06],
          [sx * 0.680, beltY(2.24) + 0.020, 2.24],
          [sx * 0.545, beltY(2.25) + 0.022, 2.25]
        ];
        for (let di = 0; di < drlPts.length - 1; di++) {
          const p0 = new THREE.Vector3(...drlPts[di]);
          const p1 = new THREE.Vector3(...drlPts[di + 1]);
          const d = new THREE.Vector3().subVectors(p1, p0);
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, d.length(), 6), matDrl);
          seg.position.copy(p0).addScaledVector(d, 0.5);
          seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
          chassis.add(seg);
        }

        // Amber Turn-Signal Accent Strip at rear outer corner of headlight wired to matBlinker!
        const amb = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.022, 0.115), matBlinker);
        amb.position.set(sx * (bodyHW(1.83) - 0.055), beltY(1.83) + 0.020, 1.83);
        amb.rotation.set(0.24, sx * 0.16, 0);
        chassis.add(amb);
      }

      // ----------------------------------------------------------------------
      // 4. CURVED POWER-DOME HOOD (SOLID TOP + CARBON UNDERSIDE) + VISIBLE R35 NACA DUCTS!
      // ----------------------------------------------------------------------
      hoodPivot.position.set(0, 0.875, 0.86);
      hoodPivot.rotation.x = 0;
      {
        const matHoodUnder = new THREE.MeshStandardMaterial({ color: 0x808892, map: this._getCarbonWeaveTex(), roughness: 0.58, metalness: 0.30 });
        const hoodTopRings = [];
        const hoodBotRings = [];
        const hZ = [0.00, 0.20, 0.44, 0.70, 0.96, 1.18, 1.36, 1.485];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const lzBase = hZ[hi];
          const uZ = clamp01(lzBase / 1.485);
          const noseArc = sstep(0.65, 1.0, uZ);
          const topRing = [];
          const botRing = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            // Curve the front hood shutline in Z to match noseRings (z = 2.345 - 0.062 * tx^2) seamlessly!
            const lz = lzBase - 0.062 * (tx * tx) * noseArc;
            const wz = 0.86 + lz;
            const halfHoodW = topInnerX(wz) + 0.016;
            const px = tx * halfHoodW;
            // Lock front hood lip cleanly down onto the curved nose bridge surface -> ZERO front gap!
            const yTop = (hi === hZ.length - 1)
              ? ((0.625 + 0.016 * (1 - tx * tx)) - 0.875 + 0.003)
              : hoodSurfY(px, lz);
            topRing.push([px, yTop, lz]);
            botRing.push([px * 0.985, yTop - 0.022, lz]);
          }
          hoodTopRings.push(topRing);
          hoodBotRings.push(botRing);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTopRings, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBotRings, matHoodUnder, true, 1.0, false));

        // 4-sided sealed hood perimeter hem
        const leftEdgeRings = [], rightEdgeRings = [];
        for (let hi = 0; hi < hZ.length; hi++) {
          leftEdgeRings.push([hoodTopRings[hi][0], hoodBotRings[hi][0]]);
          rightEdgeRings.push([hoodTopRings[hi][nHX], hoodBotRings[hi][nHX]]);
        }
        hoodPivot.add(this._buildSmoothLoft(leftEdgeRings, matHoodUnder, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft(rightEdgeRings, matHoodUnder, true, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft([hoodTopRings[hZ.length - 1], hoodBotRings[hZ.length - 1]], matHoodUnder, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft([hoodTopRings[0], hoodBotRings[0]], matHoodUnder, true, 1.0, false));

        // Clean solid contour-hugging carbon underside loft (zero flat boxes poking through top hood!)

        // ICONIC TWIN R35 NACA HOOD DUCTS — Flush ON TOP of exact hoodSurfY(x, lz)!
        for (const sx of [-1, 1]) {
          const nacaZ = [0.34, 0.44, 0.56, 0.68]; // local Z relative to hood hinge z=0.86 (wz = 1.20..1.54)
          const nacaBezelRings = [];
          const nacaMouthRings = [];
          for (let ni = 0; ni < nacaZ.length; ni++) {
            const lz = nacaZ[ni];
            const u = ni / (nacaZ.length - 1); // 0 = wide deep rear scoop opening, 1 = tapered sharp front point!
            const halfW = 0.088 * (1.0 - 0.78 * Math.pow(u, 1.15));
            const cx = sx * (0.335 - 0.025 * u);
            const yL = hoodSurfY(cx - halfW, lz);
            const yC = hoodSurfY(cx, lz);
            const yR = hoodSurfY(cx + halfW, lz);
            const lipH = 0.014 * (1.0 - 0.65 * u); // Raised lip at rear mouth tapering flush into hood nose
            nacaBezelRings.push([
              [cx - halfW, yL + 0.005, lz],
              [cx,         yC + 0.008 + lipH, lz],
              [cx + halfW, yR + 0.005, lz]
            ]);
            const inW = halfW * 0.74;
            nacaMouthRings.push([
              [cx - inW, yL + 0.008 + lipH * 0.35, lz],
              [cx,       yC + 0.010 + lipH * 0.50, lz],
              [cx + inW, yR + 0.008 + lipH * 0.35, lz]
            ]);
          }
          hoodPivot.add(this._buildSmoothLoft(nacaBezelRings, matGlossCarbon, false, 1.0, false));
          hoodPivot.add(this._buildSmoothLoft(nacaMouthRings, matGlossBlack, false, 1.0, false));

          // Crisp rear intake hood-vent cowl cap (exact visual cue from R35 NISMO reference photo 1!)
          const capY = hoodSurfY(sx * 0.335, 0.36);
          const rearCap = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.022, 0.075), matGlossCarbon);
          rearCap.position.set(sx * 0.335, capY + 0.012, 0.365);
          rearCap.rotation.set(0.12, sx * -0.06, sx * -0.05);
          hoodPivot.add(rearCap);
          const mouthSlot = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.016, 0.045), matGlossBlack);
          mouthSlot.position.set(sx * 0.335, capY + 0.011, 0.415);
          mouthSlot.rotation.set(0.14, sx * -0.06, sx * -0.05);
          hoodPivot.add(mouthSlot);
        }
      }

      // GT3-Spec 4-Slat Carbon Fender Top Louver Vents + R35 Side Fender Blade Vents!
      for (const sx of [-1, 1]) {
        const louverGrp = new THREE.Group();
        louverGrp.position.set(sx * 0.805, beltY(1.56) + 0.006, 1.56);
        louverGrp.rotation.set(0.22, sx * 0.10, sx * -0.32);
        louverGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.022, 0.38), matGlossBlack));
        const lFrame = new THREE.Mesh(new THREE.BoxGeometry(0.160, 0.015, 0.40), matGlossCarbon);
        lFrame.position.y = -0.004; louverGrp.add(lFrame);
        for (let lv = 0; lv < 4; lv++) {
          const vane = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.012, 0.044), matGlossCarbon);
          vane.position.set(0, 0.015, -0.115 + lv * 0.078);
          vane.rotation.x = 0.35; louverGrp.add(vane);
        }
        chassis.add(louverGrp);

        // Signature R35 Angled Side-Fender Blade Vent behind front wheel + Silver GT-R Badge!
        const sideVent = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.36, 0.115), matGlossBlack);
        sideVent.position.set(sx * (bodyHW(0.84) - 0.006), 0.635, 0.84);
        sideVent.rotation.x = -0.26;
        chassis.add(sideVent);
        const ventTrim = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.080, 0.060), matChrome);
        ventTrim.position.set(sx * (bodyHW(0.82) - 0.001), 0.720, 0.80);
        ventTrim.rotation.x = -0.26;
        chassis.add(ventTrim);
      }

      // ----------------------------------------------------------------------
      // 5. HOLLOW FASTBACK GREENHOUSE (EXACT 1,370 mm HEIGHT, REFLECTIVE BLUE-TINT GLASS,
      //    FLOATING BLACK A-PILLARS, EXPOSED CARBON ROOF + SOLID DARK HEADLINER!)
      // ----------------------------------------------------------------------
      {
        const wsRings = [];
        const nWX = 10;
        for (let row = 0; row <= 4; row++) {
          const v = row / 4;
          const zBase = 0.88 + (0.22 - 0.88) * v;
          const yBase = 0.870 + (1.298 - 0.870) * Math.pow(v, 0.92);
          const halfW = 0.775 + (0.635 - 0.775) * v;
          const bowZ  = 0.080 * (1 - 0.25 * v);
          const ring = [];
          for (let j = 0; j <= nWX; j++) {
            const tx = -1 + (2 * j) / nWX;
            ring.push([tx * halfW, yBase + 0.020 * (1 - tx * tx), zBase + bowZ * (1 - tx * tx)]);
          }
          wsRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matR35Glass, true, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.045, 0.14), matGlossBlack);
        cowl.position.set(0, 0.872, 0.89);
        chassis.add(cowl);
        // Animated wipers handled cleanly by CockpitBuilder.wiperGroup
      }

      // Exposed Gloss-Carbon Doubly-Curved Arched Roof (peak y_c = 1.329m -> 1,370 mm exact!) + Solid Dark Headliner!
      {
        const roofRings = [];
        const headlinerRings = [];
        const rZ = [0.24, 0.05, -0.16, -0.40, -0.64, -0.84];
        const nRX = 10;
        for (let ri = 0; ri < rZ.length; ri++) {
          const z = rZ[ri];
          const u = ri / (rZ.length - 1);
          const halfW = 0.635 - 0.030 * u;
          const yEdge = 1.294 + 0.018 * Math.sin(u * Math.PI) - 0.024 * u;
          const ring = [];
          const hRing = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const dome = 0.029 * (1 - tx * tx);
            ring.push([tx * halfW, yEdge + dome, z]);
            hRing.push([tx * (halfW - 0.012), yEdge + dome - 0.022, z]);
          }
          roofRings.push(ring);
          headlinerRings.push(hRing);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matGlossCarbon, true, 1.0, true));
        // Solid Dark Alcantara Roof Headliner (downward normals -> NEVER transparent looking up from cabin or through windows!)
        chassis.add(this._buildSmoothLoft(headlinerRings, matInteriorDk, false, 1.0, false));

        // Sleek Roof Shark-Fin Antenna
        const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.105, 4), matGlossBlack);
        sharkFin.scale.set(0.55, 1.0, 1.80);
        sharkFin.rotation.x = -0.48;
        sharkFin.position.set(0, 1.330, -0.68);
        chassis.add(sharkFin);
      }

      const makeCurvedTubePillar = (p0, p1, r0, r1, mat) => {
        const dir = new THREE.Vector3().subVectors(p1, p0);
        const len = dir.length();
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), mat);
        mesh.position.copy(p0).addScaledVector(dir, 0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        mesh.castShadow = true;
        return mesh;
      };

      for (const sx of [-1, 1]) {
        // Signature Gloss-Black R35 Floating A-Pillar
        chassis.add(makeCurvedTubePillar(
          new THREE.Vector3(sx * 0.768, 0.875, 0.855),
          new THREE.Vector3(sx * 0.635, 1.292, 0.235),
          0.034, 0.032, matGlossBlack
        ));
        // Body-colored outer roof cantrail framing carbon roof
        chassis.add(makeCurvedTubePillar(
          new THREE.Vector3(sx * 0.635, 1.294, 0.235),
          new THREE.Vector3(sx * 0.608, 1.280, -0.82),
          0.034, 0.036, matPaint
        ));
        // Slim Gloss-Black B-Pillar
        chassis.add(makeCurvedTubePillar(
          new THREE.Vector3(sx * 0.768, 0.895, -0.42),
          new THREE.Vector3(sx * 0.622, 1.288, -0.48),
          0.025, 0.023, matGlossBlack
        ));

        // Iconic Solid Muscular R35 Body-Colored C-Pillar Sail Panel + Solid Dark Cabin Inner Face!
        const sailRings = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8;
          const yTop = 1.282 + (0.938 - 1.282) * Math.pow(u, 0.92);
          const zFront = -0.78 + (-1.18 - (-0.78)) * Math.pow(u, 0.82);
          const zRear  = -0.84 + (-1.75 - (-0.84)) * u;
          const xOuter = 0.610 + (0.812 - 0.610) * Math.pow(u, 0.86);
          const xInner = 0.542 + (0.655 - 0.542) * u;
          sailRings.push([
            [sx * xOuter, yTop - 0.010, zFront],
            [sx * (xOuter + 0.010), yTop - 0.004, (zFront + zRear) * 0.5],
            [sx * (xOuter - 0.012), yTop + 0.006, zRear],
            [sx * xInner, yTop + 0.002, zRear]
          ]);
        }
        chassis.add(this._buildSmoothLoft(sailRings, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(sailRings, matInteriorDk, sx > 0, 1.0, false));

        // Reflective Blue-Smoked Curved Side Door & Triangular Quarter Window Glass (zero pillar gaps!)
        const sideGlassRings = [
          [[sx * 0.772, 0.868,  0.84], [sx * 0.635, 1.290,  0.23]],
          [[sx * 0.780, 0.882,  0.18], [sx * 0.630, 1.295,  0.04]],
          [[sx * 0.782, 0.896, -0.42], [sx * 0.622, 1.290, -0.46]],
          [[sx * 0.785, 0.912, -0.86], [sx * 0.612, 1.275, -0.78]],
          [[sx * 0.802, 0.928, -1.19], [sx * 0.752, 1.028, -1.08]]
        ];
        chassis.add(this._buildSmoothLoft(sideGlassRings, matR35Glass, sx < 0, 1.0, false));
      }

      // Reflective Blue-Smoked Curved Fastback Rear Glass
      {
        const rwRings = [];
        const nRX = 10;
        for (let row = 0; row <= 4; row++) {
          const v = row / 4;
          const z = -0.82 + (-1.75 - (-0.82)) * v;
          const y = 1.275 + (0.938 - 1.275) * Math.pow(v, 0.95);
          const halfW = 0.545 + (0.658 - 0.545) * v;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            ring.push([tx * halfW, y + 0.018 * (1 - tx * tx), z - 0.022 * (1 - tx * tx)]);
          }
          rwRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rwRings, matR35Glass, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 5B. 100% SOLID DARK INTERIOR CABIN & UNIBODY LINER SHELL!
      //     Eliminates EVERY transparent backface when looking through the windows,
      //     under the wheel arches, or into the open engine bay!
      // ----------------------------------------------------------------------
      {
        // Solid Dark Interior Door Cards + Inner Rear Quarter Trim (both sides, DoubleSide)
        for (const sx of [-1, 1]) {
          // Door card strictly between front & rear wheel wells (ZERO arch intersection!)
          const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 1.72), matInteriorDk);
          doorCard.position.set(sx * 0.795, 0.54, -0.02);
          chassis.add(doorCard);
          // Interior Door Armrest / Bolster Trim (visible cleanly through side glass!)
          const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.075, 1.05), matGlossBlack);
          armRest.position.set(sx * 0.755, 0.66, 0.08);
          chassis.add(armRest);
          // Inner Front Fender Engine-Bay Apron Wall (tucked cleanly below hood & behind headlights!)
          const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.36, 0.96), matInteriorDk);
          engApron.position.set(sx * 0.66, 0.41, 1.34);
          chassis.add(engApron);
        }
        // Solid Front Firewall Bulkhead separating cabin & engine bay
        const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.68, 0.08), matInteriorDk);
        firewall.position.set(0, 0.54, 0.85);
        chassis.add(firewall);
        // Solid Rear Parcel Shelf & Trunk Divider behind rear seats (blocks seeing through trunk/bumper!)
        const parcelShelf = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.88), matInteriorDk);
        parcelShelf.position.set(0, 0.895, -1.36);
        chassis.add(parcelShelf);
        const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.68, 0.08), matInteriorDk);
        rearBulkhead.position.set(0, 0.54, -1.12);
        chassis.add(rearBulkhead);
        const innerTailWall = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.64, 0.06), matInteriorDk);
        innerTailWall.position.set(0, 0.56, -2.26);
        chassis.add(innerTailWall);
        const innerTrunkRoof = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.56), matInteriorDk);
        innerTrunkRoof.position.set(0, 0.84, -2.00);
        chassis.add(innerTrunkRoof);
      }

      // ----------------------------------------------------------------------
      // 6. SEAMLESS CURVED REAR DECKLID + WRAP-AROUND REAR BUMPER (ZERO TRUNK GAP!)
      // ----------------------------------------------------------------------
      {
        const nRX = 16;
        const deckRings = [];
        // 5 longitudinal stations ending on the EXACT curved rear trunk lip edge of rearRings!
        const dZ = [-1.72, -1.92, -2.12, -2.26, -2.330];
        for (let di = 0; di < dZ.length; di++) {
          const isLip = (di === dZ.length - 1);
          const isPreLip = (di === dZ.length - 2);
          const zBase = dZ[di];
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const halfW = isLip ? 0.765 : (isPreLip ? 0.762 : (topInnerX(zBase) + 0.048));
            const zCurve = isLip
              ? (-2.330 + 0.062 * (tx * tx))
              : (isPreLip ? (-2.265 + 0.052 * (tx * tx)) : (zBase + 0.024 * (tx * tx)));
            const yBase = isLip ? 0.900 : beltY(zBase);
            const yCrown = (isLip ? 0.015 : 0.018) * (1 - tx * tx);
            ring.push([tx * halfW, yBase + yCrown, zCurve]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Vertical Curved Rear Bumper Fascia sharing the EXACT top trunk-lip vertices!
        const rearRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.765;
          const zCurve = -2.330 + 0.062 * (tx * tx);
          const yTop = 0.900 + 0.015 * (1 - tx * tx);
          const ring = [];
          for (let iy = 0; iy <= 5; iy++) {
            const v = iy / 5;
            const y = 0.50 + v * (yTop - 0.50);
            const zPush = -0.026 * Math.sin(v * Math.PI);
            ring.push([xW, y, zCurve + zPush]);
          }
          rearRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rearRings, matPaint, true, 1.0, true));
      }

      const platePocket = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.185, 0.03), matGlossBlack);
      platePocket.position.set(0, 0.610, -2.345);
      chassis.add(platePocket);
      const rearBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.015, 14), matChrome);
      rearBadge.rotation.x = Math.PI / 2;
      rearBadge.position.set(0, 0.795, -2.350);
      chassis.add(rearBadge);
      const rearGtrTag = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.052, 0.015), matRedNismo);
      rearGtrTag.position.set(-0.33, 0.720, -2.340);
      chassis.add(rearGtrTag);

      // Quad Iconic Round Afterburner Halo LED Taillights
      for (const [tx, radT] of [[-0.62, 0.114], [-0.365, 0.088], [0.365, 0.088], [0.62, 0.114]]) {
        const sx = tx < 0 ? -1 : 1;
        const tMat = tx < 0 ? matTaillightL : matTaillightR;
        const zTail = -2.338 + 0.058 * Math.pow(tx / 0.76, 2);
        const tlGrp = new THREE.Group();
        tlGrp.position.set(tx, 0.785, zTail);
        tlGrp.rotation.y = sx * -0.14;

        const bezel = new THREE.Mesh(new THREE.CylinderGeometry(radT + 0.018, radT + 0.020, 0.052, 20), matSmoked);
        bezel.rotation.x = Math.PI / 2; tlGrp.add(bezel);
        const outerRing = new THREE.Mesh(new THREE.TorusGeometry(radT * 0.92, 0.021, 10, 22), tMat);
        outerRing.position.z = -0.026; tlGrp.add(outerRing);
        const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radT * 0.48, 0.013, 8, 16), tMat);
        innerRing.position.z = -0.023; tlGrp.add(innerRing);
        if (Math.abs(tx) < 0.5) {
          const revDot = new THREE.Mesh(new THREE.CircleGeometry(radT * 0.29, 12), matReverse);
          revDot.rotation.y = Math.PI;
          revDot.position.z = -0.024;
          tlGrp.add(revDot);
        }
        chassis.add(tlGrp);
      }

      // Full-Width Sculpted Carbon-Fiber NISMO Rear Diffuser + Arched Red NISMO Outline + Side Air Vents!
      {
        const diffRings = [];
        const nDF = 16;
        for (let j = 0; j <= nDF; j++) {
          const tx = -1 + (2 * j) / nDF;
          const xW = tx * 0.815;
          const zCurve = -2.330 + 0.115 * (tx * tx);
          diffRings.push([
            [xW, 0.21, zCurve + 0.06],
            [xW, 0.30, zCurve - 0.022],
            [xW, 0.505, zCurve - 0.010]
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffRings, matGlossCarbon, true, 1.0, true));

        const redDiffRings = [];
        for (let j = 0; j <= 18; j++) {
          const tx = -1 + (2 * j) / 18;
          const xW = tx * 0.805;
          const zCurve = -2.354 + 0.115 * (tx * tx);
          const centerArch = sstep(0.58, 0.44, Math.abs(tx));
          const yR = 0.228 + 0.220 * centerArch;
          redDiffRings.push([
            [xW, yR + 0.019, zCurve],
            [xW, yR,         zCurve]
          ]);
        }
        chassis.add(this._buildSmoothLoft(redDiffRings, matRedNismo, false, 1.0, false));

        for (const fx of [-0.29, -0.095, 0.095, 0.29]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.165, 0.22), matGlossCarbon);
          fin.position.set(fx, 0.285, -2.275);
          chassis.add(fin);
        }
        const fogLamp = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.030, 0.03), matFogRed);
        fogLamp.position.set(0, 0.320, -2.352);
        chassis.add(fogLamp);

        for (const sx of [-1, 1]) {
          const rVent = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.22, 0.125), matGlossBlack);
          rVent.position.set(sx * (bodyHW(-1.97) - 0.004), 0.34, -1.97);
          rVent.rotation.y = sx * -0.16;
          chassis.add(rVent);
          const rRefl = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.155, 0.025), matRedNismo);
          rRefl.position.set(sx * (bodyHW(-1.91) + 0.004), 0.66, -1.91);
          chassis.add(rRefl);
        }
      }

      // ----------------------------------------------------------------------
      // 7. SCULPTED CAMBERED CARBON-FIBER NISMO REAR GT WING
      // ----------------------------------------------------------------------
      {
        const wingRings = [];
        const nWX = 14;
        for (let j = 0; j <= nWX; j++) {
          const tx = -1 + (2 * j) / nWX;
          const xW = tx * 0.81;
          const yArch = 1.180 + 0.022 * (1 - tx * tx);
          const zSweep = -2.12 - 0.042 * (tx * tx);
          wingRings.push([
            [xW, yArch - 0.004, zSweep + 0.145],
            [xW, yArch + 0.022, zSweep + 0.030],
            [xW, yArch + 0.032, zSweep - 0.155],
            [xW, yArch + 0.017, zSweep - 0.155],
            [xW, yArch - 0.009, zSweep + 0.020],
            [xW, yArch - 0.004, zSweep + 0.145]
          ]);
        }
        chassis.add(this._buildSmoothLoft(wingRings, matGlossCarbon, false, 1.0, true));

        for (const sx of [-1, 1]) {
          const strut = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.285, 0.155), matGlossCarbon);
          strut.position.set(sx * 0.39, 1.045, -2.07);
          strut.rotation.x = -0.22;
          strut.castShadow = true;
          chassis.add(strut);
          const strutRed = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.225, 0.022), matRedNismo);
          strutRed.position.set(sx * 0.39, 1.045, -2.142);
          strutRed.rotation.x = -0.22;
          chassis.add(strutRed);

          const endp = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.155, 0.345), matGlossCarbon);
          endp.position.set(sx * 0.815, 1.180, -2.165);
          endp.rotation.z = sx * -0.06;
          chassis.add(endp);
          const endpRed = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.020, 0.335), matRedNismo);
          endpRed.position.set(sx * 0.818, 1.112, -2.165);
          endpRed.rotation.z = sx * -0.06;
          chassis.add(endpRed);
        }
      }

      // ----------------------------------------------------------------------
      // 8. SCULPTED CARBON SIDE SKIRTS + FLUSH DOOR HANDLES + AERO MIRRORS (2,095 mm span!)
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.060, 1.88), matGlossCarbon);
        skirt.position.set(sx * 0.895, 0.180, 0.02);
        chassis.add(skirt);
        const redSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.019, 1.88), matRedNismo);
        redSkirt.position.set(sx * 0.900, 0.155, 0.02);
        chassis.add(redSkirt);
        const skirtFin = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.125, 0.155), matGlossCarbon);
        skirtFin.position.set(sx * 0.940, 0.225, -0.84);
        skirtFin.rotation.x = 0.25;
        chassis.add(skirtFin);

        const dHandle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.030, 0.150), matChrome);
        dHandle.position.set(sx * (bodyHW(-0.28) + 0.008), 0.785, -0.28);
        chassis.add(dHandle);

        // Sleek Aero Mirror (outer tip at x = ±1.048m -> exact 2,095 mm width with mirrors!)
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.835, 0.925, 0.56);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.032, 0.060), matGlossBlack);
        stalk.position.set(sx * 0.03, -0.022, 0);
        stalk.rotation.z = sx * 0.32;
        mGrp.add(stalk);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.084, 12, 8), matGlossBlack);
        cap.scale.set(1.36, 0.66, 0.90);
        cap.position.set(sx * 0.102, 0.014, -0.01);
        mGrp.add(cap);
        const mRed = new THREE.Mesh(new THREE.BoxGeometry(0.198, 0.017, 0.042), matRedNismo);
        mRed.position.set(sx * 0.106, 0.011, 0.048);
        mRed.rotation.y = sx * -0.18;
        mGrp.add(mRed);
        chassis.add(mGrp);
      }

      // Wheel-well-free Floor Tub: narrow center spine (1.06m) + cabin pan strictly between wheel wells!
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.075, 4.18), matGlossBlack);
      floorSpine.position.set(0, 0.185, 0.01); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.075, 1.80), matGlossBlack);
      floorMid.position.set(0, 0.185, 0.02); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.26, 0.78);
    }

    // ========================================================================
    // 10. AM GENERAL M998 HUMVEE — Ultra-Wide Flat-Panel Military Tactical 4x4!
    // ========================================================================
    else if (vehicleId === "humvee") {
      plateText = "IF-M998"; roundHL = true; hlY = 0.94; hlZ = 2.34; hlSpread = 0.68;
      const w = spec.bodyWidth;
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x2a2d24, roughness: 0.86, metalness: 0.34 });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x25282c, roughness: 0.62, metalness: 0.65 });
      const matJerry   = new THREE.MeshStandardMaterial({ color: 0x4d563c, roughness: 0.82 });

      const lowerDeck = new THREE.Shape();
      this._traceBottomWithWheelArches(lowerDeck, -2.34, 2.26, 0.58, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.08));
      lowerDeck.lineTo(2.34, 1.06);
      lowerDeck.lineTo(0.84, 1.15);
      lowerDeck.lineTo(-2.34, 1.15);
      lowerDeck.closePath();
      chassis.add(this._extrudeSideProfile(lowerDeck, w - 0.08, matPaint, 0.025, 0.03, cockpitCfg));

      const cabShape = new THREE.Shape();
      cabShape.moveTo(-2.22, 1.14);
      cabShape.lineTo(0.84, 1.14);
      cabShape.lineTo(0.66, 1.75);
      cabShape.lineTo(-0.74, 1.75);
      cabShape.lineTo(-2.22, 1.18);
      cabShape.closePath();
      chassis.add(this._extrudeSideProfile(cabShape, w - 0.30, matPaint, 0.02, 0.025, cockpitCfg));

      hoodPivot.position.set(0, 1.15, 0.84);
      const hoodTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 1.46), matPaint);
      hoodTop.position.set(0, 0.02, 0.72); hoodPivot.add(hoodTop);
      const hoodVentBox = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.52), matArmorDk);
      hoodVentBox.position.set(0, 0.06, 0.70); hoodPivot.add(hoodVentBox);
      for (let vz = 0.50; vz <= 0.90; vz += 0.08) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.03, 0.035), matSteel);
        slat.position.set(0, 0.095, vz); hoodPivot.add(slat);
      }
      for (const sx of [-0.88, 0.88]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 10), matSteel);
        ring.position.set(sx, 0.06, 1.24); hoodPivot.add(ring);
      }

      const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.38, 0.08), matRubber);
      grilleBg.position.set(0, 0.92, 2.34); chassis.add(grilleBg);
      for (let gx = -0.39; gx <= 0.39; gx += 0.13) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.30, 0.11), matPaint);
        slot.position.set(gx, 0.92, 2.35); chassis.add(slot);
      }
      const milBumper = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.24, 0.30), matSteel);
      milBumper.position.set(0, 0.64, 2.40); milBumper.castShadow = true; chassis.add(milBumper);
      const bTop = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.065, 0.065), matSteel);
      bTop.position.set(0, 1.14, 2.50); chassis.add(bTop);
      const bMid = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.05, 0.05), matSteel);
      bMid.position.set(0, 0.92, 2.50); chassis.add(bMid);
      for (const bx of [-0.90, -0.46, 0.46, 0.90]) {
        const bPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.06), matSteel);
        bPost.position.set(bx, 0.88, 2.50); chassis.add(bPost);
      }
      for (const sx of [-0.56, 0.56]) {
        const sh = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.026, 6, 10), matSteel);
        sh.position.set(sx, 0.64, 2.60); chassis.add(sh);
      }

      for (const sx of [-1, 1]) {
        const rockRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 2.24), matSteel);
        rockRail.position.set(sx * (w * 0.49), 0.56, 0.0); chassis.add(rockRail);
        for (const wz of [1.65, -1.65]) {
          const brow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 1.16), matRubber);
          brow.position.set(sx * (w * 0.48), 1.12, wz); chassis.add(brow);
        }
        const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 1.48), matArmorDk);
        doorTrim.position.set(sx * (w * 0.47), 0.86, 0.0); chassis.add(doorTrim);
      }

      const turretRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 8, 18), matSteel);
      turretRing.rotation.x = Math.PI / 2; turretRing.position.set(0, 1.79, -0.08); chassis.add(turretRing);
      const hatchLid = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.06, 14), matArmorDk);
      hatchLid.position.set(0, 1.79, -0.08); chassis.add(hatchLid);

      for (const sx of [-0.46, 0, 0.46]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.56), matArmorDk);
        rib.position.set(sx, 1.48, -1.48); rib.rotation.x = -0.36; chassis.add(rib);
      }
      const rBump = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.24, 0.24), matSteel);
      rBump.position.set(0, 0.64, -2.38); chassis.add(rBump);

      const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.31, 16), matTire);
      spareTire.rotation.x = Math.PI / 2; spareTire.position.set(0.38, 1.08, -2.52); spareTire.castShadow = true; chassis.add(spareTire);
      const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.33, 10), matArmorDk);
      spareRim.rotation.x = Math.PI / 2; spareRim.position.set(0.38, 1.08, -2.52); chassis.add(spareRim);
      for (let j = 0; j < 2; j++) {
        const jc = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.19), matJerry);
        jc.position.set(-0.46 - j * 0.38, 1.04, -2.48); chassis.add(jc);
      }
      const milPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.18, 8), matSteel);
      milPipe.position.set(w * 0.47, 1.44, 0.72); chassis.add(milPipe);
      const whipAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 2.35, 5), matSteel);
      whipAnt.position.set(-w * 0.44, 2.25, -2.18); chassis.add(whipAnt);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.58, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.08));
      this._addMirrors(chassis, w * 0.48, 1.44, 0.62, matSteel, matRubber, 0.26);
    }

    // ========================================================================
    // 11. TOYOTA FORTUNER 2.8L OVERLAND — Agile Modern SUV + Rooftop Tent!
    // ========================================================================
    else if (vehicleId === "fortuner") {
      // v16.2 EPIC REMODEL: Sleek Modern Toyota Fortuner 2.8L Overland SUV!
      plateText = "ATLAS"; hlY = 0.84; hlZ = 2.40; hlSpread = 0.68;
      const w = spec.bodyWidth;
      const matTent     = new THREE.MeshStandardMaterial({ color: 0xb8a074, roughness: 0.90 });
      const matGlossBlk = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.22, metalness: 0.55 });
      const matDrl      = new THREE.MeshBasicMaterial({ color: 0xf0f8ff });

      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, -2.36, 2.32, 0.42, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 0.98));
      s.quadraticCurveTo(2.44, 0.70, 2.34, 0.98);
      s.lineTo(0.96, 1.05);
      s.lineTo(0.46, 1.66);
      s.lineTo(-2.04, 1.66);
      s.lineTo(-2.36, 1.08);
      s.closePath();
      chassis.add(this._extrudeSideProfile(s, w - 0.10, matPaint, 0.06, 0.07, cockpitCfg, matGlossBlk));

      const skid = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.07, 0.54), matGalv);
      skid.position.set(0, 0.37, 2.26); skid.rotation.x = 0.34; chassis.add(skid);
      const lowerGrille = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.22, 0.09), matGlossBlk);
      lowerGrille.position.set(0, 0.56, 2.40); chassis.add(lowerGrille);
      const upperGrille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 0.09), matGlossBlk);
      upperGrille.position.set(0, 0.84, 2.40); chassis.add(upperGrille);
      for (const gy of [0.78, 0.88]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.028, 0.11), matChrome);
        bar.position.set(0, gy, 2.41); chassis.add(bar);
      }
      for (const sx of [-1, 1]) {
        const vCheek = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.46, 0.10), matChrome);
        vCheek.position.set(sx * 0.56, 0.70, 2.40); vCheek.rotation.z = sx * -0.14; chassis.add(vCheek);
        const fogBezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.08), matGlossBlk);
        fogBezel.position.set(sx * 0.72, 0.56, 2.38); chassis.add(fogBezel);
        const drl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 0.05), matDrl);
        drl.position.set(sx * 0.68, 0.93, 2.40); chassis.add(drl);
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 2.18), matRubber);
        step.position.set(sx * (w * 0.50), 0.38, 0.02); chassis.add(step);
        const stepEdge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.065, 2.12), matGalv);
        stepEdge.position.set(sx * (w * 0.57), 0.38, 0.02); chassis.add(stepEdge);
      }

      hoodPivot.position.set(0, 1.06, 0.96); hoodPivot.rotation.x = 0.055;
      const hood = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.075, 1.34), matPaint);
      hood.position.set(0, 0.02, 0.67); hoodPivot.add(hood);
      const hCreaseL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.18), matPaint);
      hCreaseL.position.set(-0.34, 0.06, 0.64); hoodPivot.add(hCreaseL);
      const hCreaseR = hCreaseL.clone(); hCreaseR.position.x = 0.34; hoodPivot.add(hCreaseR);

      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 2.24), matMetal);
      rack.position.set(0, 1.71, -0.82); chassis.add(rack);
      const tent = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.24, 1.56), matTent);
      tent.position.set(0, 1.85, -0.96); tent.castShadow = true; chassis.add(tent);
      const awning = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.18, 8), matRubber);
      awning.rotation.x = Math.PI / 2; awning.position.set(-0.77, 1.76, -0.82); chassis.add(awning);

      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.08, 0.28), matPaint);
      spoiler.position.set(0, 1.68, -2.14); chassis.add(spoiler);
      const rearGarnish = new THREE.Mesh(new THREE.BoxGeometry(w * 0.66, 0.07, 0.06), matChrome);
      rearGarnish.position.set(0, 0.94, -2.37); chassis.add(rearGarnish);
      const rearSkid = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.14, 0.12), matGalv);
      rearSkid.position.set(0, 0.44, -2.38); chassis.add(rearSkid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.42, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 0.98));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matGlossBlk, 0.14, 0.46);
      this._addMirrors(chassis, w * 0.48, 1.26, 0.60, matGlossBlk, matPaint, 0.22);
    }

    // ========================================================================
    // 11.5. NISSAN PATROL Y61 SUPER SAFARI — Iconic Two-Tone Desert Dune King!
    // ========================================================================
    else if (vehicleId === "patrol_y61") {
      plateText = "KRATON"; hlY = 0.86; hlZ = 2.50; hlSpread = 0.68;
      const w = spec.bodyWidth;
      const matGoldClad = new THREE.MeshStandardMaterial({ color: 0xb89f6d, roughness: 0.42, metalness: 0.30 });
      const matSandBoard = new THREE.MeshStandardMaterial({ color: 0xff6b1a, roughness: 0.72 });

      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, -2.42, 2.40, 0.44, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.08));
      s.quadraticCurveTo(2.54, 0.74, 2.44, 1.08);
      s.lineTo(1.00, 1.14);
      s.lineTo(0.62, 1.82);
      s.lineTo(-2.24, 1.82);
      s.lineTo(-2.46, 1.12);
      s.closePath();
      chassis.add(this._extrudeSideProfile(s, w - 0.10, matPaint, 0.06, 0.07, cockpitCfg));

      // v16.6 Shortened two-tone lower rocker cladding strictly between wheel arches!
      const lowerClad = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.36, 1.82), matGoldClad);
      lowerClad.position.set(0, 0.62, 0.04); chassis.add(lowerClad);

      const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.36, 0.08), matRubber);
      grilleBg.position.set(0, 0.86, 2.49); chassis.add(grilleBg);
      for (const gx of [-0.30, 0.30]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.11), matChrome);
        strut.position.set(gx, 0.86, 2.50); chassis.add(strut);
      }
      for (let gy = 0.76; gy <= 0.96; gy += 0.10) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.038, 0.10), matChrome);
        bar.position.set(0, gy, 2.50); chassis.add(bar);
      }
      const fBumper = new THREE.Mesh(new THREE.BoxGeometry(w * 1.00, 0.24, 0.32), matGoldClad);
      fBumper.position.set(0, 0.50, 2.52); chassis.add(fBumper);
      const skid = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.06, 0.56), matGalv);
      skid.position.set(0, 0.36, 2.32); skid.rotation.x = 0.32; chassis.add(skid);

      hoodPivot.position.set(0, 1.15, 1.00);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.09, 1.40), matPaint);
      hood.position.set(0, 0.02, 0.70); hoodPivot.add(hood);

      const wind = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.66, 0.06), matGlass); wind.visible = false;
      wind.position.set(0, 1.49, 0.83); wind.rotation.x = -0.46; chassis.add(wind);
      for (const sx of [-1, 1]) {
        const sg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 2.86), matGlass); sg.visible = false;
        sg.position.set(sx * (w * 0.47), 1.48, -0.82); chassis.add(sg);
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 2.38), matChrome);
        step.position.set(sx * (w * 0.52), 0.38, 0.02); chassis.add(step);
      }

      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 2.55), matMetal);
      rack.position.set(0, 1.88, -0.80); chassis.add(rack);
      for (const sx of [-0.52, 0.52]) {
        const sb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 1.25), matSandBoard);
        sb.position.set(sx, 1.94, -0.95); chassis.add(sb);
      }

      const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 16), matTire);
      spareTire.rotation.x = Math.PI / 2; spareTire.position.set(0.32, 1.10, -2.56); spareTire.castShadow = true; chassis.add(spareTire);
      const spareCover = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.30, 14), matGoldClad);
      spareCover.rotation.x = Math.PI / 2; spareCover.position.set(0.32, 1.10, -2.57); chassis.add(spareCover);

      for (const lx of [-0.58, -0.34]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.32, 0.04), matChrome);
        rail.position.set(lx, 1.26, -2.48); chassis.add(rail);
      }
      for (let ly = 0.78; ly <= 1.78; ly += 0.25) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.04), matChrome);
        rung.position.set(-0.46, ly, -2.49); chassis.add(rung);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.44, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.08));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matGoldClad, 0.17, 0.48);
      this._addMirrors(chassis, w * 0.49, 1.36, 0.68, matRubber, matChrome, 0.24);
    }

    // ========================================================================
    // 12. ACCURATE DEMILITARIZED BTR-80 8x8 AMPHIBIOUS RESCUE APC REMODEL!
    // ========================================================================
    else if (vehicleId === "btr80") {
      plateText = "VTR-80"; roundHL = true; hlY = 1.38; hlZ = 3.55; hlSpread = 0.88;
      const w = spec.bodyWidth;
      const matRescue = new THREE.MeshStandardMaterial({ color: 0xe87a1a, roughness: 0.48 });
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x2f382d, roughness: 0.82, metalness: 0.25 });
      const matStrobe = new THREE.MeshBasicMaterial({ color: 0xffaa00 });

      // 1. Accurate Faceted Boat-Hull Lower Tub + Sloped Upper Armored Glacis!
      const lowerHull = new THREE.Shape();
      this._traceBottomWithWheelArches(lowerHull, -3.68, 2.75, 0.72, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.42));
      lowerHull.lineTo(3.74, 1.34);     // sharp amphibious prow!
      lowerHull.lineTo(3.55, 1.48);
      lowerHull.lineTo(-3.72, 1.48);
      lowerHull.closePath();
      chassis.add(this._extrudeSideProfile(lowerHull, w - 0.16, matPaint, 0.04, 0.05));

      // Tumblehome Inward-Sloped Upper Armored Superstructure (classic BTR-80 octagonal cross-section!)
      const upperHull = new THREE.Shape();
      upperHull.moveTo(-3.66, 1.44);
      upperHull.lineTo(3.48, 1.44);
      upperHull.lineTo(2.15, 2.02);     // long sloped nose glacis
      upperHull.lineTo(-2.55, 2.02);    // flat armored crew roof
      upperHull.lineTo(-3.62, 1.66);    // sloped rear engine bay deck
      upperHull.closePath();
      chassis.add(this._extrudeSideProfile(upperHull, w - 0.56, matPaint, 0.05, 0.06, cockpitCfg));

      // Angled Side Armor Cheeks linking wider mid-belt to narrower roof!
      for (const sx of [-1, 1]) {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 5.45), matPaint);
        cheek.position.set(sx * (w * 0.43), 1.72, -0.35);
        cheek.rotation.z = sx * 0.40;
        cheek.castShadow = true; chassis.add(cheek);

        // Signature High-Vis Rescue Stripe along armored mid-chine
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 5.6), matRescue);
        stripe.position.set(sx * (w * 0.48), 1.42, -0.25); chassis.add(stripe);

        // Iconic BTR-80 Split Clamshell Side Troop Door (Upper + Lower Half between Axles 2 & 3!)
        const doorUpper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.96), matArmorDk);
        doorUpper.position.set(sx * (w * 0.45), 1.70, 0.04); doorUpper.rotation.z = sx * 0.38; chassis.add(doorUpper);
        const doorLower = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.96), matArmorDk);
        doorLower.position.set(sx * (w * 0.485), 1.12, 0.04); chassis.add(doorLower);

        // 3 Angled Side Vision/Firing Port Blisters per flank
        for (const pz of [1.45, -0.78, -1.55]) {
          const port = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.20, 0.34), matMetal);
          port.position.set(sx * (w * 0.45), 1.78, pz); chassis.add(port);
        }

        // Armored Side Mudguard Fenders over wheel bays + heavy rear-quarter exhaust pipe!
        const mudguard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 6.25), matArmorDk);
        mudguard.position.set(sx * (w * 0.47), 1.40, 0.0); chassis.add(mudguard);
        const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.2, 8), matMetal);
        exhPipe.rotation.x = Math.PI / 2; exhPipe.position.set(sx * (w * 0.45), 1.66, -2.55); chassis.add(exhPipe);
      }

      // 2. Front Bow Details: Hinged Wave-Breaker Trim Vane + Twin Armored Windshield Visors + Tow Hooks!
      const trimVane = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.58, 0.08), matArmorDk);
      trimVane.position.set(0, 1.48, 3.48); trimVane.rotation.x = -0.62; chassis.add(trimVane);
      for (const sx of [-0.56, 0.56]) {
        const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.08), matArmorDk);
        visorFrame.position.set(sx, 1.84, 2.58); visorFrame.rotation.x = -0.45; chassis.add(visorFrame);
        const visorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.10), matGlass);
        visorGlass.position.set(sx, 1.84, 2.59); visorGlass.rotation.x = -0.45; chassis.add(visorGlass);
        // Raised armored eyebrow shutter above driver/commander glass!
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.06, 0.34), matPaint);
        brow.position.set(sx, 2.04, 2.52); brow.rotation.x = 0.25; chassis.add(brow);
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.035, 6, 10), matMetal);
        hook.position.set(sx * 1.15, 1.15, 3.74); chassis.add(hook);
      }

      // 3. Accurate Rotatable Conical BPU-1 Turret + Optional Buttons Contraband KPVT 14.5mm Cannon!
      btrTurretPivot = new THREE.Group();
      btrTurretPivot.position.set(0, 2.28, 0.92);
      chassis.add(btrTurretPivot);

      const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.98, 0.58, 12), matPaint);
      turretBase.castShadow = true; btrTurretPivot.add(turretBase);
      const turretCap = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.66, 0.14, 12), matArmorDk);
      turretCap.position.set(0, 0.34, 0); btrTurretPivot.add(turretCap);
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.85), matMetal);
      pod.position.set(0, 0.04, 0.60); btrTurretPivot.add(pod);
      const searchRim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.26, 12), matMetal);
      searchRim.rotation.x = Math.PI / 2; searchRim.position.set(0.48, 0.18, 0.54); btrTurretPivot.add(searchRim);
      const searchLens = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.28, 12), matHeadlightR);
      searchLens.rotation.x = Math.PI / 2; searchLens.position.set(0.48, 0.18, 0.55); btrTurretPivot.add(searchLens);
      const strobe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 8), matStrobe);
      strobe.position.set(0, 0.52, 0); btrTurretPivot.add(strobe);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 2.6, 5), matMetal);
      ant.position.set(-0.75, 1.02, -0.27); btrTurretPivot.add(ant);

      btrGunGroup = new THREE.Group();
      btrGunGroup.visible = false;
      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.36, 0.42), matArmorDk);
      mantlet.position.set(0, 0.06, 0.92); btrGunGroup.add(mantlet);
      matAutoBarrelHot = matMetal.clone();
      const kpvtBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.058, 2.15, 10), matAutoBarrelHot);
      kpvtBarrel.rotation.x = Math.PI / 2; kpvtBarrel.position.set(0, 0.06, 2.05); kpvtBarrel.castShadow = true; btrGunGroup.add(kpvtBarrel);
      const muzzleBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.24, 8), matRubber);
      muzzleBrake.rotation.x = Math.PI / 2; muzzleBrake.position.set(0, 0.06, 3.16); btrGunGroup.add(muzzleBrake);
      const coaxBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.05, 6), matMetal);
      coaxBarrel.rotation.x = Math.PI / 2; coaxBarrel.position.set(-0.16, 0.06, 1.48); btrGunGroup.add(coaxBarrel);
      btrMuzzleFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 1.15, 7),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
      );
      btrMuzzleFlash.rotation.x = Math.PI / 2; btrMuzzleFlash.position.set(0, 0.06, 3.72); btrMuzzleFlash.visible = false;
      btrGunGroup.add(btrMuzzleFlash);
      btrTurretPivot.add(btrGunGroup);

      // 4. Sloped Rear Engine Bay Louvres + Armored Rear Water-Jet Hydro-Nozzle Shroud!
      for (let gz = -2.85; gz <= -1.45; gz += 0.35) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.18), matRubber);
        louver.position.set(0, 1.94, gz); chassis.add(louver);
      }
      const jetShroud = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.68, 0.58), matArmorDk);
      jetShroud.position.set(0, 1.02, -3.76); chassis.add(jetShroud);
      const jetNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.42, 12), matMetal);
      jetNozzle.rotation.x = Math.PI / 2; jetNozzle.position.set(0, 0.98, -3.96); chassis.add(jetNozzle);

      hoodPivot.position.set(0, 2.02, -1.25);
      const engHatch = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.10, 1.35), matPaint);
      engHatch.position.set(0, 0.04, -0.70); hoodPivot.add(engHatch);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.72, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.42));
      this._addMirrors(chassis, w * 0.46, 1.88, 2.38, matMetal, matRubber, 0.26);
    }

    // ========================================================================
    // 13. MAZ-537 8x8 SOVIET HEAVY ARTILLERY/CARGO TRACTOR (38.8L V12!)
    // ========================================================================
    else if (vehicleId === "maz537") {
      plateText = "BMZ-537"; roundHL = true; hlY = 1.18; hlZ = 4.46; hlSpread = 1.05;
      const w = spec.bodyWidth;

      // Colossal forward twin-side Soviet cab (split nose!)
      const cabLower = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.84, 2.45), matPaint);
      cabLower.position.set(0, 1.48, 3.18); cabLower.castShadow = true; chassis.add(cabLower);
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.12, 2.45), matPaint);
      cabRoof.position.set(0, 2.74, 3.18); cabRoof.castShadow = true; chassis.add(cabRoof);
      const cabRear = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.88, 0.14), matPaint);
      cabRear.position.set(0, 2.32, 2.02); chassis.add(cabRear);
      for (const px of [-1.30, 0, 1.30]) {
        const fp = new THREE.Mesh(new THREE.BoxGeometry(px === 0 ? 0.16 : 0.14, 0.88, 0.14), matPaint);
        fp.position.set(px, 2.32, 4.35); chassis.add(fp);
      }
      for (const sx of [-1.35, 1.35]) {
        const sWin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.66, 2.05), matGlass);
        sWin.position.set(sx, 2.30, 3.18); chassis.add(sWin);
      }

      // Iconic Split Armored Front Windshields + Center Engine Tunnel Grille
      for (const sx of [-0.74, 0.74]) {
        const wp = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.62, 0.08), matGlass);
        wp.position.set(sx, 2.26, 4.42); chassis.add(wp);
      }
      const centerGrille = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.68, 0.12), matRubber);
      centerGrille.position.set(0, 1.48, 4.42); chassis.add(centerGrille);
      const megaBump = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.44, 0.42), matMetal);
      megaBump.position.set(0, 0.96, 4.54); chassis.add(megaBump);

      // Signature MASSIVE 38.8L V12 Armored Engine Bay Box right behind the cab!
      const engBox = new THREE.Mesh(new THREE.BoxGeometry(2.62, 1.82, 2.15), matPaint);
      engBox.position.set(0, 1.94, 0.85); engBox.castShadow = true; chassis.add(engBox);
      for (const sx of [-1.32, 1.32]) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 1.75), matRubber);
        louver.position.set(sx, 2.02, 0.85); chassis.add(louver);
      }
      // Twin massive vertical exhaust stacks
      for (const sx of [-1.26, 1.26]) {
        const stk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.4, 8), matMetal);
        stk.position.set(sx, 2.45, -0.32); chassis.add(stk);
      }

      // Colossal heavy cargo & logging rear flatbed (4.6m long!)
      const bedDeck = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.24, 4.45), matMetal);
      bedDeck.position.set(0, 1.34, -2.42); bedDeck.castShadow = true; chassis.add(bedDeck);
      for (const sx of [-1.32, 1.32]) {
        const bSide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 4.45), matPaint);
        bSide.position.set(sx, 1.86, -2.42); bSide.castShadow = true; chassis.add(bSide);
        // Giant cylindrical fuel tanks tucked between axles
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.45, 10), matTrim);
        tank.rotation.x = Math.PI / 2; tank.position.set(sx * 0.92, 0.92, -0.15); chassis.add(tank);
      }
      const tailW = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.92, 0.14), matPaint);
      tailW.position.set(0, 1.86, -4.60); chassis.add(tailW);

      hoodPivot.position.set(0, 2.86, 1.92);
      const topHatch = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.10, 1.8), matPaint);
      topHatch.position.set(0, 0.04, -0.9); hoodPivot.add(topHatch);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addMirrors(chassis, 1.40, 2.32, 4.18, matMetal, matRubber, 0.36);
    }

    // ========================================================================
    // 13.5A. DACIA SANDERO — Captain Slow's Sensible Compact Hatchback!
    // ========================================================================
    else if (vehicleId === "dacia_sandero") {
      plateText = "GD-NIWS"; hlY = 0.68; hlZ = 2.02; hlSpread = 0.58;
      const w = spec.bodyWidth;
      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, -1.98, 1.94, 0.36, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 0.88)); s.quadraticCurveTo(2.06, 0.56, 1.96, 0.84);
      s.lineTo(0.86, 0.94); s.lineTo(0.32, 1.48); s.quadraticCurveTo(-0.45, 1.54, -1.42, 1.48);
      s.lineTo(-1.96, 1.00); s.lineTo(-2.00, 0.46); s.closePath();
      chassis.add(this._extrudeSideProfile(s, w - 0.10, matPaint, 0.06, 0.07, cockpitCfg));
      const fBump = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.24, 0.24), matRubber);
      fBump.position.set(0, 0.46, 1.98); chassis.add(fBump);
      const rBump = fBump.clone(); rBump.position.z = -1.96; chassis.add(rBump);
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.08), matRubber);
      grille.position.set(0, 0.70, 2.01); chassis.add(grille);
      const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.04, 0.10), matChrome);
      gTop.position.set(0, 0.78, 2.02); chassis.add(gTop);
      hoodPivot.position.set(0, 0.95, 0.86); hoodPivot.rotation.x = 0.082;
      const hood = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.07, 1.06), matPaint);
      hood.position.set(0, 0.02, 0.53); hoodPivot.add(hood);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.62, 0.06), matGlass); wind.visible = false;
      wind.position.set(0, 1.22, 0.60); wind.rotation.x = -0.76; chassis.add(wind);
      const rWin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.74, 0.50, 0.06), matGlass); rWin.visible = false;
      rWin.position.set(0, 1.24, -1.69); rWin.rotation.x = 0.74; chassis.add(rWin);
      for (const sx of [-1, 1]) {
        const sg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.40, 1.72), matGlass); sg.visible = false;
        sg.position.set(sx * (w * 0.45), 1.22, -0.54); chassis.add(sg);
      }
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.36, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 0.88));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matRubber, 0.11, 0.4);
      this._addMirrors(chassis, w * 0.46, 1.12, 0.46, matRubber, matRubber, 0.18);
    }

    // ========================================================================
    // 13.5B. JEEP WRANGLER RUBICON — 7-Slot Grille, Flat Fenders & Rollbar!
    // ========================================================================
    else if (vehicleId === "jeep_wrangler") {
      plateText = "BEEP-4X4"; roundHL = true; hlY = 0.86; hlZ = 2.12; hlSpread = 0.56;
      const w = spec.bodyWidth;
      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, -2.06, 2.04, 0.48, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.04)); s.lineTo(2.10, 1.04);
      s.lineTo(0.76, 1.10); s.lineTo(0.56, 1.78); s.lineTo(-1.98, 1.78); s.lineTo(-2.08, 1.06); s.closePath();
      chassis.add(this._extrudeSideProfile(s, w - 0.16, matPaint, 0.05, 0.06, cockpitCfg, matRubber));
      const gBg = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 0.08), matPaint);
      gBg.position.set(0, 0.86, 2.10); chassis.add(gBg);
      for (let gx = -0.33; gx <= 0.33; gx += 0.11) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.11), matRubber);
        slot.position.set(gx, 0.86, 2.11); chassis.add(slot);
      }
      const stubBump = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.22, 0.28), matMetal);
      stubBump.position.set(0, 0.54, 2.18); chassis.add(stubBump);
      const rBump = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.22, 0.24), matMetal);
      rBump.position.set(0, 0.54, -2.14); chassis.add(rBump);
      for (const sx of [-1, 1]) {
        const fFl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 1.18), matRubber);
        fFl.position.set(sx * (w * 0.46), 1.02, 1.42); chassis.add(fFl);
        const rFl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 1.12), matRubber);
        rFl.position.set(sx * (w * 0.46), 1.02, -1.32); chassis.add(rFl);
        const slider = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 1.75), matMetal);
        slider.position.set(sx * (w * 0.48), 0.46, 0.05); chassis.add(slider);
      }
      hoodPivot.position.set(0, 1.11, 0.76);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 0.09, 1.28), matPaint);
      hood.position.set(0, 0.02, 0.64); hoodPivot.add(hood);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.58, 0.06), matGlass); wind.visible = false;
      wind.position.set(0, 1.44, 0.68); wind.rotation.x = -0.28; chassis.add(wind);
      for (const sx of [-1, 1]) {
        const sg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 2.15), matGlass); sg.visible = false;
        sg.position.set(sx * (w * 0.44), 1.44, -0.68); chassis.add(sg);
      }
      const spT = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.28, 16), matTire);
      spT.rotation.x = Math.PI / 2; spT.position.set(0, 1.06, -2.24); spT.castShadow = true; chassis.add(spT);
      const spR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.30, 10), matRim);
      spR.rotation.x = Math.PI / 2; spR.position.set(0, 1.06, -2.24); chassis.add(spR);
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.48, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.04));
      this._addMirrors(chassis, w * 0.46, 1.32, 0.56, matRubber, matRubber, 0.22);
    }

    // ========================================================================
    // 13.5C. TOYOTA MEGA CRUISER (BXD20 4WS) — Ultra-Wide Japanese Portal Titan!
    // ========================================================================
    else if (vehicleId === "mega_cruiser") {
      plateText = "MAMMOTH"; roundHL = true; hlY = 0.96; hlZ = 2.53; hlSpread = 0.76;
      const w = spec.bodyWidth;
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x262e23, roughness: 0.84, metalness: 0.30 });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.58, metalness: 0.66 });
      const matJerry   = new THREE.MeshStandardMaterial({ color: 0x3f4c36, roughness: 0.85 });

      const lowerDeck = new THREE.Shape();
      this._traceBottomWithWheelArches(lowerDeck, -2.52, 2.46, 0.60, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.16));
      lowerDeck.lineTo(2.54, 1.12);
      lowerDeck.lineTo(0.96, 1.22);
      lowerDeck.lineTo(-2.52, 1.22);
      lowerDeck.closePath();
      chassis.add(this._extrudeSideProfile(lowerDeck, w - 0.08, matPaint, 0.03, 0.035, cockpitCfg));

      const upperCab = new THREE.Shape();
      upperCab.moveTo(-2.44, 1.21);
      upperCab.lineTo(0.96, 1.21);
      upperCab.lineTo(0.70, 1.93);
      upperCab.lineTo(-2.28, 1.93);
      upperCab.lineTo(-2.46, 1.24);
      upperCab.closePath();
      chassis.add(this._extrudeSideProfile(upperCab, w - 0.30, matPaint, 0.03, 0.03, cockpitCfg));

      const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.38, 0.09), matRubber);
      grilleBg.position.set(0, 0.96, 2.52); chassis.add(grilleBg);
      for (let gy = 0.84; gy <= 1.08; gy += 0.08) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.035, 0.11), matArmorDk);
        bar.position.set(0, gy, 2.53); chassis.add(bar);
      }
      const fBump = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.25, 0.30), matSteel);
      fBump.position.set(0, 0.66, 2.58); fBump.castShadow = true; chassis.add(fBump);
      const skid = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.56), matSteel);
      skid.position.set(0, 0.52, 2.38); skid.rotation.x = 0.35; chassis.add(skid);
      const bullLoop = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.06, 0.06), matSteel);
      bullLoop.position.set(0, 1.16, 2.62); chassis.add(bullLoop);
      for (const bx of [-0.70, 0.70]) {
        const bp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.06), matSteel);
        bp.position.set(bx, 0.90, 2.62); chassis.add(bp);
        const sh = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.025, 6, 10), matSteel);
        sh.position.set(bx * 0.76, 0.66, 2.76); chassis.add(sh);
      }
      const rBump = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.24, 0.26), matSteel);
      rBump.position.set(0, 0.66, -2.56); chassis.add(rBump);

      hoodPivot.position.set(0, 1.22, 0.96);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.07, 1.52), matPaint);
      hood.position.set(0, 0.02, 0.76); hoodPivot.add(hood);
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.48), matArmorDk);
      scoop.position.set(0, 0.065, 0.82); hoodPivot.add(scoop);

      for (const sx of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 2.36), matSteel);
        rail.position.set(sx * (w * 0.50), 0.56, 0.0); chassis.add(rail);
        for (const wz of [1.70, -1.695]) {
          const flareTop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 1.18), matRubber);
          flareTop.position.set(sx * (w * 0.49), 1.18, wz); chassis.add(flareTop);
        }
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 4.72), matArmorDk);
        strip.position.set(sx * (w * 0.48), 0.94, 0.0); chassis.add(strip);
      }
      const sideCan = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.46, 0.34), matJerry);
      sideCan.position.set(-w * 0.49, 1.44, -1.96); chassis.add(sideCan);

      const rackBase = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.06, 2.68), matSteel);
      rackBase.position.set(0, 1.98, -0.78); chassis.add(rackBase);
      for (const sx of [-0.82, 0.82]) {
        const rSide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 2.68), matSteel);
        rSide.position.set(sx, 2.03, -0.78); chassis.add(rSide);
      }
      for (const rz of [0.54, -2.10]) {
        const rEnd = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 0.05), matSteel);
        rEnd.position.set(0, 2.03, rz); chassis.add(rEnd);
      }
      const spT = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.30, 16), matTire);
      spT.rotation.x = Math.PI / 2; spT.position.set(0.46, 1.16, -2.68); spT.castShadow = true; chassis.add(spT);
      const spR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.32, 10), matArmorDk);
      spR.rotation.x = Math.PI / 2; spR.position.set(0.46, 1.16, -2.68); chassis.add(spR);
      const rLadder = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.15, 0.08), matSteel);
      rLadder.position.set(-0.56, 1.42, -2.54); chassis.add(rLadder);
      const whipAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 2.45, 5), matSteel);
      whipAnt.position.set(w * 0.45, 2.38, -2.35); chassis.add(whipAnt);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.60, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.16));
      this._addMirrors(chassis, w * 0.48, 1.54, 0.74, matSteel, matRubber, 0.28);
    }

    // ========================================================================
    // 13.5D. LAMBORGHINI R8.270 DCR — Fat Ape's Comically Giant Tractor!
    // ========================================================================
    else if (vehicleId === "lambo_tractor") {
      plateText = "TORO-R8"; hlY = 1.62; hlZ = 2.48; hlSpread = 0.58;
      const matBlackCab = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.55, metalness: 0.3 });
      const matAmberBcn = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
      const weights = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.65, 0.62), matMetal);
      weights.position.set(0, 1.05, 2.58); weights.castShadow = true; chassis.add(weights);
      const noseShape = new THREE.Shape();
      noseShape.moveTo(-0.15, 0.92); noseShape.lineTo(2.38, 0.92); noseShape.lineTo(2.50, 1.62);
      noseShape.lineTo(2.22, 1.88); noseShape.lineTo(-0.10, 2.18); noseShape.closePath();
      chassis.add(this._extrudeSideProfile(noseShape, 1.28, matPaint, 0.06, 0.07));
      const fGrille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.62, 0.10), matBlackCab);
      fGrille.position.set(0, 1.42, 2.46); fGrille.rotation.x = -0.15; chassis.add(fGrille);
      for (const sx of [-0.66, 0.66]) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 1.55), matBlackCab);
        vent.position.set(sx, 1.52, 1.15); chassis.add(vent);
      }
      const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.18, 1.90), matBlackCab);
      cabFloor.position.set(0, 1.52, -0.95); chassis.add(cabFloor);
      for (const [cx, cz] of [[-0.92, -0.04], [0.92, -0.04], [-0.92, -1.86], [0.92, -1.86]]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.62, 0.11), matBlackCab);
        post.position.set(cx, 2.36, cz); post.castShadow = true; chassis.add(post);
      }
      const fGlass = new THREE.Mesh(new THREE.BoxGeometry(1.80, 1.48, 0.05), matGlass);
      fGlass.position.set(0, 2.36, -0.02); chassis.add(fGlass);
      const rGlass = fGlass.clone(); rGlass.position.z = -1.88; chassis.add(rGlass);
      for (const sx of [-0.94, 0.94]) {
        const sGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.48, 1.78), matGlass);
        sGlass.position.set(sx, 2.36, -0.95); chassis.add(sGlass);
      }
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.24, 2.18), matPaint);
      cabRoof.position.set(0, 3.22, -0.95); cabRoof.castShadow = true; chassis.add(cabRoof);
      for (const sx of [-0.88, 0.88]) {
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 8), matAmberBcn);
        bcn.position.set(sx, 3.45, -0.35); chassis.add(bcn);
        const rFend = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 1.95), matBlackCab);
        rFend.position.set(sx * 1.38, 2.08, -1.35); chassis.add(rFend);
      }
      const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.45, 8), matMetal);
      exh.position.set(0.92, 2.45, 0.18); chassis.add(exh);
      const rearHitch = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.55, 0.65), matMetal);
      rearHitch.position.set(0, 0.95, -2.18); chassis.add(rearHitch);
      hoodPivot.position.set(0, 2.18, -0.10);
      const hPanel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 2.10), matPaint);
      hPanel.position.set(0, 0.02, 1.05); hoodPivot.add(hPanel);
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addMirrors(chassis, 1.02, 2.55, -0.15, matMetal, matBlackCab, 0.30);
    }

    // ========================================================================
    // 13.98. TRUE-SCALE T-72B MAIN BATTLE TANK (9.53m Gun-Forward x 3.59m x 2.23m)
    //        43.5 Tonnes, 12 Stamped-Steel Roadwheels, Gap-Free Bouncing Tracks,
    //        OPVT Snorkel, Shtora-1 EMP Eyes, LRAD Jammer & Kontakt-5 Heavy ERA!
    // ========================================================================
    else if (vehicleId === "t72") {
      plateText = "T-72B"; roundHL = true; hlY = 1.38; hlZ = 3.30; hlSpread = 1.32;
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x242e1e, roughness: 0.85, metalness: 0.30 });
      const matERA     = new THREE.MeshStandardMaterial({ color: 0x4a5b3e, roughness: 0.78, metalness: 0.24 });
      const matERA5    = new THREE.MeshStandardMaterial({ color: 0x35442b, roughness: 0.74, metalness: 0.34 });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x3e444a, roughness: 0.52, metalness: 0.72 });
      const matTrack   = new THREE.MeshStandardMaterial({ color: 0x1b1e20, roughness: 0.90, metalness: 0.38 });
      const matGrouser = new THREE.MeshStandardMaterial({ color: 0x4a5056, roughness: 0.60, metalness: 0.75 });
      const matLogWood = new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.95 });
      const matIRLens  = new THREE.MeshBasicMaterial({ color: 0x331114 });
      const matShtora  = new THREE.MeshBasicMaterial({ color: 0xff1e2d });
      const matCopper  = new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.42, metalness: 0.78 });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matArmorDk, matERA, matERA5, matSteel, matRubber);

      const hullShape = new THREE.Shape();
      hullShape.moveTo(-3.44, 0.70);
      hullShape.lineTo(2.76, 0.66);
      hullShape.lineTo(3.47, 1.18);
      hullShape.lineTo(1.78, 1.60);
      hullShape.lineTo(-2.96, 1.60);
      hullShape.lineTo(-3.48, 1.32);
      hullShape.closePath();
      chassis.add(this._extrudeSideProfile(hullShape, 2.34, matPaint, 0.04, 0.05));

      for (const sx of [-1, 1]) {
        const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 6.72), matArmorDk);
        sponson.position.set(sx * 1.455, 1.44, -0.02); sponson.castShadow = true; chassis.add(sponson);
        for (let kz = -2.45; kz <= 2.45; kz += 1.22) {
          const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 1.16), matRubber);
          skirt.position.set(sx * 1.755, 1.24, kz); chassis.add(skirt);
        }
        const fGuard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.64), matArmorDk);
        fGuard.position.set(sx * 1.455, 1.36, 3.34); fGuard.rotation.x = 0.28; chassis.add(fGuard);
        const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.042, 6, 10), matSteel);
        shackle.position.set(sx * 0.96, 1.12, 3.50); chassis.add(shackle);
        const bin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 2.2), matArmorDk);
        bin.position.set(sx * 1.46, 1.68, -0.85); bin.castShadow = true; chassis.add(bin);
      }

      for (let row = 0; row < 2; row++) {
        for (let col = -3; col <= 3; col++) {
          const brick = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.12, 0.44), matERA);
          brick.position.set(col * 0.32, 1.32 + row * 0.13, 2.98 - row * 0.48);
          brick.rotation.x = 0.23; brick.castShadow = true; chassis.add(brick);
        }
      }
      const splashV1 = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.13, 0.07), matArmorDk);
      splashV1.position.set(-0.50, 1.54, 2.22); splashV1.rotation.y = 0.36; chassis.add(splashV1);
      const splashV2 = splashV1.clone(); splashV2.position.x = 0.50; splashV2.rotation.y = -0.36; chassis.add(splashV2);

      tankDriverHoodMesh = new THREE.Group();
      const drvPeriscope = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.36), matArmorDk);
      drvPeriscope.position.set(0, 1.69, 1.98); tankDriverHoodMesh.add(drvPeriscope);
      const drvVisor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.06), matIRLens);
      drvVisor.position.set(0, 1.71, 2.16); tankDriverHoodMesh.add(drvVisor);
      chassis.add(tankDriverHoodMesh);

      for (let gz = -2.85; gz <= -1.35; gz += 0.32) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.07, 0.19), matRubber);
        louver.position.set(0, 1.63, gz); chassis.add(louver);
      }
      for (const dx of [-0.74, 0.74]) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 12), matArmorDk);
        drum.rotation.z = Math.PI / 2; drum.position.set(dx, 1.50, -3.56); drum.castShadow = true; chassis.add(drum);
      }
      const unditchLog = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.75, 10), matLogWood);
      unditchLog.rotation.z = Math.PI / 2; unditchLog.position.set(0, 1.10, -3.62); unditchLog.castShadow = true; chassis.add(unditchLog);

      const idlerGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.56, 16); idlerGeo.rotateZ(Math.PI / 2);
      const sprockGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.58, 14); sprockGeo.rotateZ(Math.PI / 2);
      const rollerGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.50, 10); rollerGeo.rotateZ(Math.PI / 2);
      const trackIdlers = [], trackSprockets = [];
      for (const sx of [-1, 1]) {
        const idl = new THREE.Mesh(idlerGeo, matSteel);
        idl.position.set(sx * 1.46, 0.96, 3.12); chassis.add(idl); trackIdlers.push(idl);
        const spr = new THREE.Mesh(sprockGeo, matSteel);
        spr.position.set(sx * 1.46, 0.98, -3.08); chassis.add(spr); trackSprockets.push(spr);
        for (const rz of [1.72, 0.0, -1.72]) {
          const rol = new THREE.Mesh(rollerGeo, matArmorDk);
          rol.position.set(sx * 1.46, 1.24, rz); chassis.add(rol);
        }
      }

      const makeTrackSide = (sx) => {
        const tx = sx * 1.46;
        const loopSpans = [];
        for (let k = 0; k < 16; k++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.085, 1.0), matTrack);
          seg.castShadow = true; seg.receiveShadow = true;
          root.add(seg);
          loopSpans.push(seg);
        }
        const cleats = [];
        for (let c = 0; c < 36; c++) {
          const cl = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.058, 0.13), matGrouser);
          root.add(cl);
          cleats.push(cl);
        }
        return { sx, tx, loopSpans, cleats };
      };
      trackSys = {
        left: makeTrackSide(-1),
        right: makeTrackSide(1),
        idlers: trackIdlers,
        sprockets: trackSprockets
      };

      tankTurretPivot = new THREE.Group();
      tankTurretPivot.position.set(0, 1.62, 0.16);
      chassis.add(tankTurretPivot);

      const dome = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.66, 0.78, 18), matPaint);
      dome.scale.set(1.06, 1.0, 1.15); dome.position.y = 0.36; dome.castShadow = true; tankTurretPivot.add(dome);
      const domeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.26, 0.18, 18), matPaint);
      domeCap.scale.set(1.04, 1.0, 1.10); domeCap.position.y = 0.80; tankTurretPivot.add(domeCap);

      for (const ang of [-0.95, -0.68, -0.42, 0.42, 0.68, 0.95]) {
        const era = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.19), matERA);
        era.position.set(Math.sin(ang) * 1.66, 0.40, Math.cos(ang) * 1.78);
        era.rotation.y = ang; era.rotation.x = -0.22; era.castShadow = true;
        tankTurretPivot.add(era);
      }

      for (const sx of [-1, 1]) {
        for (let t = 0; t < 4; t++) {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.42, 7), matArmorDk);
          tube.position.set(sx * (1.44 + t * 0.06), 0.52 + (t % 2) * 0.07, 0.78 - t * 0.14);
          tube.rotation.x = Math.PI * 0.32; tube.rotation.z = -sx * 0.25;
          tankTurretPivot.add(tube);
        }
      }

      const lunaBox = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.25, 12), matArmorDk);
      // v17.9 Removed T-72 Luna IR spotlight
      const lunaFace = new THREE.Mesh(new THREE.CircleGeometry(0.19, 12), matIRLens);
      // v17.9 Removed T-72 Luna IR lens
      const sightDog = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.30, 0.46), matArmorDk);
      sightDog.position.set(-0.58, 0.94, 0.66); tankTurretPivot.add(sightDog);

      const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.24, 12), matArmorDk);
      cupola.position.set(0.58, 0.94, -0.18); tankTurretPivot.add(cupola);
      // v14.4 INDEPENDENT 2-AXIS ROTATING & ELEVATING T-72B 14.5mm ROOF MG TURRET!
      matAutoBarrelHot = matSteel.clone();
      p140RwsPivot = new THREE.Group();
      p140RwsPivot.position.set(0.58, 1.06, -0.18);
      tankTurretPivot.add(p140RwsPivot);

      const mgRing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.10, 12), matArmorDk);
      mgRing.position.y = 0.05; p140RwsPivot.add(mgRing);
      const mgPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), matSteel);
      mgPost.position.set(0, 0.18, 0.08); p140RwsPivot.add(mgPost);

      p140RwsGunPitch = new THREE.Group();
      p140RwsGunPitch.position.set(0, 0.28, 0.08);
      p140RwsPivot.add(p140RwsGunPitch);

      const mgReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 0.56), matArmorDk);
      mgReceiver.position.set(0, 0, 0.10); mgReceiver.castShadow = true; p140RwsGunPitch.add(mgReceiver);
      const mgAmmoBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 0.30), matPaint);
      mgAmmoBox.position.set(0.18, -0.02, 0.04); p140RwsGunPitch.add(mgAmmoBox);
      const mgBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.046, 1.65, 8), matAutoBarrelHot);
      mgBarrel.rotation.x = Math.PI / 2; mgBarrel.position.set(0, 0.02, 1.15); mgBarrel.castShadow = true; p140RwsGunPitch.add(mgBarrel);
      p140RwsMuzzleTip = new THREE.Object3D();
      p140RwsMuzzleTip.position.set(0, 0.02, 2.02);
      p140RwsGunPitch.add(p140RwsMuzzleTip);

      tankCoaxFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.90, 7),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
      );
      tankCoaxFlash.rotation.x = Math.PI / 2; tankCoaxFlash.position.set(0, 0.02, 2.48); tankCoaxFlash.visible = false;
      p140RwsGunPitch.add(tankCoaxFlash);

      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 3.0, 5), matSteel);
      ant.position.set(-0.92, 2.18, -0.82); tankTurretPivot.add(ant);
      const bustle = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.38, 0.56), matArmorDk);
      bustle.position.set(0, 0.44, -1.76); tankTurretPivot.add(bustle);

      tankGunPitch = new THREE.Group();
      tankGunPitch.position.set(0, 0.44, 1.56);
      tankTurretPivot.add(tankGunPitch);

      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.46, 0.44), matArmorDk);
      tankGunPitch.add(mantlet);

      tankBarrelSlide = new THREE.Group();
      tankGunPitch.add(tankBarrelSlide);

      const barrelBase = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.142, 2.15, 12), matPaint);
      barrelBase.rotation.x = Math.PI / 2; barrelBase.position.z = 1.08; barrelBase.castShadow = true; tankBarrelSlide.add(barrelBase);
      const evac = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.182, 0.88, 12), matERA);
      evac.rotation.x = Math.PI / 2; evac.position.z = 2.42; evac.castShadow = true; tankBarrelSlide.add(evac);
      matMainBarrelHot = matSteel.clone();
      const barrelTip = new THREE.Mesh(new THREE.CylinderGeometry(0.090, 0.108, 1.98, 12), matMainBarrelHot);
      barrelTip.rotation.x = Math.PI / 2; barrelTip.position.z = 3.44; barrelTip.castShadow = true; tankBarrelSlide.add(barrelTip);

      tankMainFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.95, 3.1, 9),
        new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.94 })
      );
      tankMainFlash.rotation.x = Math.PI / 2; tankMainFlash.position.z = 5.75; tankMainFlash.visible = false;
      tankBarrelSlide.add(tankMainFlash);

      // 3D VISUALS FOR ALL 5 CLASSIFIED T-72B UPGRADES!
      const upgSnorkel = new THREE.Group(); upgSnorkel.visible = false;
      const snPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 4.5, 10), matArmorDk);
      snPipe.position.set(-0.62, 3.05, -0.68); snPipe.castShadow = true; upgSnorkel.add(snPipe);
      const snCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.24, 10), matSteel);
      snCap.position.set(-0.62, 5.32, -0.68); upgSnorkel.add(snCap);
      tankTurretPivot.add(upgSnorkel);

      const upgEmp = new THREE.Group(); upgEmp.visible = false;
      for (const sx of [-1, 1]) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.30), matArmorDk);
        box.position.set(sx * 0.72, 0.44, 1.78); upgEmp.add(box);
        const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.22), matShtora);
        eye.position.set(sx * 0.72, 0.44, 1.94); upgEmp.add(eye);
      }
      const braid = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.035, 6, 20), matCopper);
      braid.rotation.x = Math.PI / 2; braid.position.y = 0.14; upgEmp.add(braid);
      tankTurretPivot.add(upgEmp);

      const upgJammer = new THREE.Group(); upgJammer.visible = false;
      const jMast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.65, 8), matSteel);
      jMast.position.set(-0.78, 1.15, -0.25); upgJammer.add(jMast);
      const jDish = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.14, 0.24, 12), matSteel);
      jDish.rotation.x = Math.PI / 2; jDish.position.set(-0.78, 1.52, -0.10); upgJammer.add(jDish);
      const jCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0x00f5ff }));
      jCore.position.set(-0.78, 1.52, 0.04); upgJammer.add(jCore);
      tankTurretPivot.add(upgJammer);

      const upgK5 = new THREE.Group(); upgK5.visible = false;
      for (const sx of [-1, 1]) {
        const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.48, 0.42), matERA5);
        wedge.position.set(sx * 1.18, 0.42, 1.62);
        wedge.rotation.y = sx * 0.55; wedge.rotation.x = -0.18; wedge.castShadow = true; upgK5.add(wedge);
        const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 1.25), matERA5);
        sideW.position.set(sx * 1.66, 0.42, 0.45); sideW.castShadow = true; upgK5.add(sideW);
      }
      tankTurretPivot.add(upgK5);
      const upgK5Hull = new THREE.Group(); upgK5Hull.visible = false;
      for (const sx of [-1, 1]) {
        for (let kz = 0.2; kz <= 2.6; kz += 0.78) {
          const skEra = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.68), matERA5);
          skEra.position.set(sx * 1.82, 1.28, kz); skEra.castShadow = true; upgK5Hull.add(skEra);
        }
      }
      chassis.add(upgK5Hull);

      const upgFcs = new THREE.Group(); upgFcs.visible = false;
      const metSensor = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.95, 6), matSteel);
      metSensor.position.set(0.28, 1.32, -1.22); upgFcs.add(metSensor);
      const metHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), matArmorDk);
      metHead.position.set(0.28, 1.80, -1.22); upgFcs.add(metHead);
      const thermHood = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.56), matERA5);
      thermHood.position.set(-0.58, 0.98, 0.72); upgFcs.add(thermHood);
      tankTurretPivot.add(upgFcs);

      tankUpgVisuals = { snorkel: upgSnorkel, emp: upgEmp, jammer: upgJammer, jammerDish: jDish, k5: upgK5, k5Hull: upgK5Hull, fcs: upgFcs };

      hoodPivot.position.set(0, 1.62, -1.25);
      const engDeckHatch = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 1.28), matPaint);
      engDeckHatch.position.set(0, 0.04, -0.68); hoodPivot.add(engDeckHatch);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
    }

    // ========================================================================
    // 13.99A. BM-21 "GRAD" (KATYUSHA) 6x6 40-TUBE 122mm ROCKET ARTILLERY!
    // ========================================================================
    else if (vehicleId === "bm21") {
      plateText = "BM-21"; roundHL = true; hlY = 1.18; hlZ = 3.55; hlSpread = 0.86;
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x263021, roughness: 0.86, metalness: 0.28 });
      const matTube    = new THREE.MeshStandardMaterial({ color: 0x2f3b28, roughness: 0.72, metalness: 0.55 });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.54, metalness: 0.68 });
      const matCapRed  = new THREE.MeshStandardMaterial({ color: 0x9e2a2b, roughness: 0.60 });

      // 1. Heavy Ural-4320 Steel Ladder Frame & Armored Front Bumper
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 7.15), matRubber);
      frame.position.set(0, 0.96, 0); frame.castShadow = true; chassis.add(frame);
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.36, 0.34), matArmorDk);
      bumper.position.set(0, 1.05, 3.62); bumper.castShadow = true; chassis.add(bumper);

      // 2. Classic Long-Nose Soviet Ural-375D/4320 Cab (See-through hollow greenhouse!)
      const cabShape = new THREE.Shape();
      cabShape.moveTo(0.82, 1.08);
      cabShape.lineTo(3.52, 1.08);
      cabShape.lineTo(3.52, 1.92); // vertical armored radiator grille
      cabShape.lineTo(2.42, 1.96); // long Ural hood
      cabShape.lineTo(2.20, 2.54); // slanted windshield
      cabShape.lineTo(0.92, 2.54); // cab roof
      cabShape.lineTo(0.82, 1.92);
      cabShape.closePath();
      const cpCfg = KK.CockpitBuilder ? KK.CockpitBuilder.getConfig("bm21") : null;
      if (cpCfg) chassis.add(KK.CockpitBuilder.buildHollowExtrudedBody(cabShape, 2.16, matPaint, 0.04, 0.05, cpCfg));
      else chassis.add(this._extrudeSideProfile(cabShape, 2.16, matPaint, 0.04, 0.05));

      // Iconic Ural Grille Slats & Front Fenders
      for (let gx = -0.64; gx <= 0.64; gx += 0.16) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.08), matRubber);
        slat.position.set(gx, 1.54, 3.55); chassis.add(slat);
      }
      for (const sx of [-1, 1]) {
        const fnd = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 1.25), matArmorDk);
        fnd.position.set(sx * 1.06, 1.62, 2.38); chassis.add(fnd);
        // Side diesel fuel tanks
        const ft = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.46, 1.35), matArmorDk);
        ft.position.set(sx * 0.94, 0.96, 0.42); chassis.add(ft);
      }
      // Behind-Cab Spare Tire Rack & Stabilization Outrigger Jacks
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.34, 14), matTire);
      spare.position.set(-0.62, 1.82, 0.45); spare.castShadow = true; chassis.add(spare);
      const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.20, 4.10), matArmorDk);
      rearDeck.position.set(0, 1.24, -1.55); rearDeck.castShadow = true; chassis.add(rearDeck);

      // 3. ROTATING & ELEVATING 40-TUBE 122mm BM-21 "GRAD" ROCKET LAUNCHER POD!
      gradTurretPivot = new THREE.Group();
      gradTurretPivot.position.set(0, 1.44, -2.05);
      chassis.add(gradTurretPivot);

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.44, 14), matArmorDk);
      pedestal.position.y = 0.22; gradTurretPivot.add(pedestal);
      const cradleL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.65), matSteel);
      cradleL.position.set(-0.98, 0.68, 0); gradTurretPivot.add(cradleL);
      const cradleR = cradleL.clone(); cradleR.position.x = 0.98; gradTurretPivot.add(cradleR);

      gradPodPitch = new THREE.Group();
      gradPodPitch.position.set(0, 0.92, 0);
      gradTurretPivot.add(gradPodPitch);

      // Steel Rocket Rack Cage Frame
      const rackBox = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.88, 2.95), matArmorDk);
      rackBox.position.set(0, 0.22, 0.25); rackBox.castShadow = true; gradPodPitch.add(rackBox);

      // 4 Rows x 10 Columns = 40 Authentic 122mm Katyusha Launch Tubes with Red Warhead Tips!
      const tubeGeo = new THREE.CylinderGeometry(0.068, 0.068, 3.15, 7);
      tubeGeo.rotateX(Math.PI / 2);
      const tipGeo = new THREE.ConeGeometry(0.054, 0.18, 6);
      tipGeo.rotateX(Math.PI / 2);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 10; col++) {
          const tx = -0.81 + col * 0.18;
          const ty = -0.05 + row * 0.18;
          const tube = new THREE.Mesh(tubeGeo, matTube);
          tube.position.set(tx, ty, 0.28);
          gradPodPitch.add(tube);
          if ((row + col) % 2 === 0) {
            const tip = new THREE.Mesh(tipGeo, matCapRed);
            tip.position.set(tx, ty, 1.88);
            gradPodPitch.add(tip);
          }
        }
      }

      // Rear Backblast Flame Cone!
      gradFlashMesh = new THREE.Mesh(
        new THREE.ConeGeometry(1.05, 3.4, 9),
        new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.90 })
      );
      gradFlashMesh.rotation.x = -Math.PI / 2;
      gradFlashMesh.position.set(0, 0.22, -2.85);
      gradFlashMesh.visible = false;
      gradPodPitch.add(gradFlashMesh);

      hoodPivot.position.set(0, 1.94, 2.42);
      const hPanel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.05), matPaint);
      hPanel.position.set(0, 0.04, 0.52); hoodPivot.add(hPanel);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
    }

    // ========================================================================
    // 13.99B. ZSU-23-4 "SHILKA" QUAD-23mm TRACKED RADAR SPAAG!
    // ========================================================================
    else if (vehicleId === "shilka") {
      plateText = "ZSU-23"; roundHL = true; hlY = 1.24; hlZ = 3.12; hlSpread = 1.08;
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x2a3525, roughness: 0.85, metalness: 0.28 });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x3c4349, roughness: 0.52, metalness: 0.70 });
      const matTrack   = new THREE.MeshStandardMaterial({ color: 0x1b1e20, roughness: 0.90, metalness: 0.36 });
      const matGrouser = new THREE.MeshStandardMaterial({ color: 0x4c5258, roughness: 0.62, metalness: 0.72 });
      const matDish    = new THREE.MeshStandardMaterial({ color: 0x607058, roughness: 0.65, metalness: 0.45 });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matArmorDk, matSteel, matDish, matRubber);

      // 1. Wide Flat-Sloped GM-575 Tracked Armored Hull (6.54m x 3.12m!)
      const hullShape = new THREE.Shape();
      hullShape.moveTo(-3.24, 0.64);
      hullShape.lineTo(2.62, 0.62);
      hullShape.lineTo(3.26, 1.12);
      hullShape.lineTo(2.05, 1.48);
      hullShape.lineTo(-2.92, 1.48);
      hullShape.lineTo(-3.26, 1.18);
      hullShape.closePath();
      chassis.add(this._extrudeSideProfile(hullShape, 2.24, matPaint, 0.04, 0.05));

      for (const sx of [-1, 1]) {
        const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 6.24), matArmorDk);
        sponson.position.set(sx * 1.28, 1.32, 0); sponson.castShadow = true; chassis.add(sponson);
      }
      tankDriverHoodMesh = new THREE.Group();
      const dHood = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.34), matArmorDk);
      dHood.position.set(0, 1.56, 1.92); tankDriverHoodMesh.add(dHood);
      chassis.add(tankDriverHoodMesh);

      // Rear Engine Deck Cooling Louvres
      for (let gz = -2.75; gz <= -1.45; gz += 0.30) {
        const luv = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.06, 0.18), matRubber);
        luv.position.set(0, 1.51, gz); chassis.add(luv);
      }

      // Front Idlers, Rear Sprockets & Gap-Free Closed-Loop Bouncing Tracks!
      const idlGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.48, 14); idlGeo.rotateZ(Math.PI / 2);
      const sprGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.50, 12); sprGeo.rotateZ(Math.PI / 2);
      const trackIdlers = [], trackSprockets = [];
      for (const sx of [-1, 1]) {
        const idl = new THREE.Mesh(idlGeo, matSteel); idl.position.set(sx * 1.28, 0.88, 2.86); chassis.add(idl); trackIdlers.push(idl);
        const spr = new THREE.Mesh(sprGeo, matSteel); spr.position.set(sx * 1.28, 0.90, -2.84); chassis.add(spr); trackSprockets.push(spr);
      }
      const makeTrackSide = (sx) => {
        const tx = sx * 1.28;
        const loopSpans = [], cleats = [];
        for (let k = 0; k < 16; k++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.075, 1.0), matTrack);
          seg.castShadow = true; root.add(seg); loopSpans.push(seg);
        }
        for (let c = 0; c < 34; c++) {
          const cl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.12), matGrouser);
          root.add(cl); cleats.push(cl);
        }
        return { sx, tx, loopSpans, cleats, isShilka: true };
      };
      trackSys = { left: makeTrackSide(-1), right: makeTrackSide(1), idlers: trackIdlers, sprockets: trackSprockets, isShilka: true };

      // v17.0 DESPERATE SHILKA REMODEL: Sloped Faceted ZSU-23-4 Turret + Parabolic 1RL33 "Gun Dish" Radar!
      shilkaTurretPivot = new THREE.Group();
      shilkaTurretPivot.position.set(0, 1.48, -0.05);
      chassis.add(shilkaTurretPivot);

      const stV = [
        [-1.18, 0.00,  1.24], [ 1.18, 0.00,  1.24],
        [-1.32, 0.00,  0.10], [ 1.32, 0.00,  0.10],
        [-1.18, 0.00, -1.26], [ 1.18, 0.00, -1.26],
        [-0.96, 0.78,  1.02], [ 0.96, 0.78,  1.02],
        [-1.10, 0.78,  0.06], [ 1.10, 0.78,  0.06],
        [-0.96, 0.78, -1.08], [ 0.96, 0.78, -1.08]
      ];
      const stF = [
        [0,1,7,6], [0,6,8,2], [2,8,10,4], [1,3,9,7], [3,5,11,9], [4,10,11,5],
        [6,7,9,8], [8,9,11,10]
      ];
      const stMesh = this._buildFacetedMesh(stV, stF, matPaint, 0.35);
      stMesh.castShadow = true;
      shilkaTurretPivot.add(stMesh);

      const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.22, 12), matArmorDk);
      cupola.position.set(-0.46, 0.88, 0.26); shilkaTurretPivot.add(cupola);
      const hatch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.12, 10), matArmorDk);
      hatch2.position.set(0.46, 0.84, 0.26); shilkaTurretPivot.add(hatch2);
      const optHood = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.34), matArmorDk);
      optHood.position.set(-0.56, 0.88, 0.86); shilkaTurretPivot.add(optHood);
      for (const sx of [-1, 1]) {
        const ammoBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.94), matArmorDk);
        ammoBox.position.set(sx * 1.24, 0.34, -0.32); shilkaTurretPivot.add(ammoBox);
      }

      const rBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.26, 12), matArmorDk);
      rBase.position.set(0, 0.88, -0.78); shilkaTurretPivot.add(rBase);
      for (const sx of [-0.22, 0.22]) {
        const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.16), matArmorDk);
        yoke.position.set(sx, 1.24, -0.78); shilkaTurretPivot.add(yoke);
      }
      // v17.5 REWORKED SOLID 1RL33 "GUN DISH" RADAR (DoubleSide + Solid Rear Backing Shell — visible from ALL angles!)
      shilkaRadarDish = new THREE.Group();
      shilkaRadarDish.position.set(0, 1.56, -0.78);
      const matDishSolid = matDish.clone();
      matDishSolid.side = THREE.DoubleSide;
      const rTrans = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.40, 0.44), matArmorDk);
      rTrans.position.set(0, 0, -0.24); shilkaRadarDish.add(rTrans);
      // Solid curved parabolic rear shell (zero invisible angles!)
      const dishShell = new THREE.Mesh(new THREE.SphereGeometry(0.78, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), matDishSolid);
      dishShell.rotation.x = -Math.PI / 2;
      dishShell.scale.set(1.0, 0.46, 1.0);
      dishShell.position.z = 0.24;
      shilkaRadarDish.add(dishShell);
      // Heavy rear backing plate & reinforcement hub
      const dishBack = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.34, 0.12, 16), matArmorDk);
      dishBack.rotation.x = Math.PI / 2; dishBack.position.z = -0.06; shilkaRadarDish.add(dishBack);
      const dishRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.042, 8, 24), matSteel);
      dishRim.position.z = 0.14; shilkaRadarDish.add(dishRim);
      for (let fi = 0; fi < 3; fi++) {
        const fa = (fi / 3) * Math.PI * 2;
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 6), matSteel);
        strut.position.set(Math.cos(fa) * 0.28, Math.sin(fa) * 0.28, 0.28);
        strut.rotation.x = Math.PI / 2; strut.rotation.z = fa;
        shilkaRadarDish.add(strut);
      }
      const feedHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.56, 8), matSteel);
      feedHorn.rotation.x = Math.PI / 2; feedHorn.position.z = 0.30; shilkaRadarDish.add(feedHorn);
      const feedTip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), matArmorDk);
      feedTip.position.z = 0.58; shilkaRadarDish.add(feedTip);
      shilkaTurretPivot.add(shilkaRadarDish);

      shilkaGunPitch = new THREE.Group();
      shilkaGunPitch.position.set(0, 0.42, 1.12);
      shilkaTurretPivot.add(shilkaGunPitch);

      const qMantlet = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.48, 0.52), matArmorDk);
      shilkaGunPitch.add(qMantlet);

      shilkaBarrels = [];
      shilkaFlashes = [];
      var shilkaMuzzleTips = [];
      const bOffsets = [[-0.34, 0.12], [0.34, 0.12], [-0.34, -0.12], [0.34, -0.12]];
      const flashMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.94 });
      for (const [bx, by] of bOffsets) {
        const bGrp = new THREE.Group();
        bGrp.position.set(bx, by, 0);
        const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.066, 1.18, 8), matArmorDk);
        jacket.rotation.x = Math.PI / 2; jacket.position.z = 0.62; bGrp.add(jacket);
        if (!matAutoBarrelHot) matAutoBarrelHot = matSteel.clone();
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.040, 1.70, 8), matAutoBarrelHot);
        tube.rotation.x = Math.PI / 2; tube.position.z = 1.66; tube.castShadow = true; bGrp.add(tube);
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.032, 0.22, 8), matSteel);
        cone.rotation.x = Math.PI / 2; cone.position.z = 2.56; bGrp.add(cone);
        const mTip = new THREE.Object3D();
        mTip.position.set(0, 0, 2.68);
        bGrp.add(mTip);
        shilkaMuzzleTips.push(mTip);
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 6), flashMat);
        fl.rotation.x = Math.PI / 2; fl.position.z = 2.98; fl.visible = false; bGrp.add(fl);
        shilkaGunPitch.add(bGrp);
        shilkaBarrels.push(bGrp);
        shilkaFlashes.push(fl);
      }

      hoodPivot.position.set(0, 1.50, -1.25);
      const engDeckHatch = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.08, 1.20), matPaint);
      engDeckHatch.position.set(0, 0.04, -0.62); hoodPivot.add(engDeckHatch);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
    }

    // ========================================================================
    // 14.1B-1. PORSCHE 911 DAKAR (992 RALLY) — Lifted Twin-Turbo AWD Rally Icon!
    // ========================================================================
    else if (vehicleId === "porsche_dakar") {
      // ======================================================================
      // 2026 GRANDEKTOV DONNERIPP 992.2 GT3 — 360° WATERTIGHT SEAMLESS 1:1 REMODEL!
      // Length: 4,570 mm | Width: 1,852 mm | Height: 1,279 mm | Wheelbase: 2,457 mm
      // Single continuous closed-loop perimeter unibody (ZERO front/side/rear corner gaps!),
      // crisp integrated oval Matrix LED frog-eye headlights, sunken carbon-stripe bonnet
      // w/ twin nostrils, smooth 911 teardrop flyline, grounded swan-neck wing & center pipes!
      // ======================================================================
      plateText = "GT-9922"; roundHL = true; hlY = 0.67; hlZ = 1.98; hlSpread = 0.68;
      const w = spec.bodyWidth; // 1.852 m exact

      matPaint.roughness = 0.13;
      matPaint.metalness = 0.24;
      const matGlossCarbon = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.22, metalness: 0.34 });
      const matHoneycomb   = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.80, metalness: 0.18 });
      const matJetBlack    = new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.14, metalness: 0.45 });
      const matMatteBlk    = new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk  = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matSmoked      = new THREE.MeshStandardMaterial({ color: 0x12161e, roughness: 0.16, metalness: 0.65 });
      const matDrl         = new THREE.MeshBasicMaterial({ color: 0xf6fbff });
      const matRedRefl     = new THREE.MeshBasicMaterial({ color: 0xc8121c });
      const mat911Glass    = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.68, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matJetBlack, matMatteBlk, matInteriorDk, matSmoked
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const pHW = (z) => {
        let hw = 0.878;
        hw += 0.022 * Math.exp(-Math.pow((z - 1.250) / 0.44, 2));
        hw += 0.048 * Math.exp(-Math.pow((z + 1.207) / 0.56, 2)); // 0.926m = 1,852mm exact!
        hw -= 0.022 * Math.exp(-Math.pow((z - 0.06) / 0.50, 2));
        if (z > 1.56) hw -= 0.185 * Math.pow(clamp01((z - 1.56) / 0.62), 2.0);
        if (z < -1.58) hw -= 0.155 * Math.pow(clamp01((-1.58 - z) / 0.62), 2.0);
        return hw;
      };
      const pBeltY = (z, isEnd, tx = 0) => {
        if (isEnd === "front") return 0.525 + 0.055 * (tx * tx); // smooth front bumper height rising to fenders!
        if (isEnd === "rear")  return 0.840 + 0.014 * (1 - tx * tx);
        if (z >= 0.68) {
          const u = clamp01((z - 0.68) / (2.14 - 0.68));
          return 0.800 - 0.220 * Math.pow(u, 1.32) + 0.058 * Math.exp(-Math.pow((z - 1.250) / 0.42, 2));
        } else if (z >= -1.62) {
          return 0.800 + 0.095 * sstep(0.15, 1.0, (0.68 - z) / 2.30);
        }
        return 0.895 - 0.055 * Math.pow(clamp01((-1.62 - z) / 0.52), 1.3);
      };
      const pBotY = (z, isEnd) => {
        if (isEnd === "front") return 0.145;
        if (isEnd === "rear")  return 0.265;
        let y = 0.125;
        if (z > 1.90) y += 0.020 * sstep(1.90, 2.14, z);
        else if (z < -1.82) y += 0.140 * sstep(-1.82, -2.14, z);
        const df = Math.abs(z - 1.250); if (df < 0.392) y = Math.max(y, 0.290 + Math.sqrt(Math.max(0, 0.392 * 0.392 - df * df)));
        const dr = Math.abs(z + 1.207); if (dr < 0.415) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.415 * 0.415 - dr * dr)));
        return y;
      };
      const pTopInX = (z) => {
        if (z > 0.68) return 0.65 - 0.13 * Math.pow(clamp01((z - 0.68) / 1.46), 1.3);
        return 0.72;
      };
      const pBonnetY = (px, wz) => {
        const uZ = clamp01((wz - 0.68) / (2.28 - 0.68));
        const halfW = pTopInX(Math.min(2.14, wz)) + 0.02;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfW)));
        return (0.798 - 0.273 * Math.pow(uZ, 1.25)) + 0.015 * (1 - tx * tx);
      };

      const sideZ = [
        -2.14, -2.02, -1.86, -1.64,
        -1.622, -1.585, -1.525, -1.445, -1.350, -1.280, -1.207, -1.134, -1.064, -0.969, -0.889, -0.829, -0.792,
        -0.770, -0.48, -0.16, 0.18, 0.48, 0.68, 0.83,
        0.858, 0.892, 0.945, 1.020, 1.110, 1.180, 1.250, 1.320, 1.390, 1.480, 1.555, 1.608, 1.642,
        1.670, 1.82, 1.98, 2.14
      ];

      // 1. SINGLE 360° WATERTIGHT SEAMLESS 911 UNIBODY HULL (ZERO CORNER GAPS!)
      const perim = this._sampleCarPerimeter({
        zFrontStart: 2.14, zFrontTip: 2.285,
        zRearStart: -2.14, zRearTip: -2.285,
        sideZList: sideZ, hwFn: pHW, beltFn: pBeltY, botFn: pBotY, topInXFn: pTopInX,
        topYFn: (xIn, zIn, kind, tx) => {
          if (kind === "front") return 0.525 + 0.048 * (tx * tx);
          if (kind === "rear")  return 0.840 + 0.014 * (1 - tx * tx);
          return (zIn > 0.72) ? pBonnetY(xIn, zIn) : (pBeltY(zIn, false) - 0.006);
        },
        isArchFn: (z) => (Math.abs(z - 1.250) < 0.392) || (Math.abs(z + 1.207) < 0.415),
        bulgeSide: 0.032, bulgeEnd: 0.024, nEnd: 14
      });
      chassis.add(this._buildSeamlessPerimeterHull(perim.pts, matPaint, 1.2));

      // Rolled dark inner wheel arches + sleek side skirts + door handles + mirrors
      for (const sx of [-1, 1]) {
        for (const [az, cy, rArch] of [[1.250, 0.290, 0.392], [-1.207, 0.295, 0.415]]) {
          const archRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1 - ai / 18);
            const pz = az + Math.cos(ang) * rArch, py = cy + Math.sin(ang) * rArch;
            const xOut = pHW(pz) - 0.010;
            archRings.push([[sx * xOut, py, pz], [sx * (xOut - 0.088), py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matJetBlack, sx < 0, 1.0, false));
        }
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.044, 1.62), matMatteBlk);
        skirt.position.set(sx * 0.845, 0.125, 0.03); chassis.add(skirt);
        const dHandle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.145), matPaint);
        dHandle.position.set(sx * (pHW(-0.22) + 0.010), 0.735, -0.22); chassis.add(dHandle);

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.815, 0.845, 0.44);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.030, 0.056), matJetBlack);
        stalk.position.set(sx * 0.03, -0.020, 0); stalk.rotation.z = sx * 0.34; mGrp.add(stalk);
        const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 8), matGlossCarbon);
        capTop.scale.set(1.36, 0.66, 0.90); capTop.position.set(sx * 0.098, 0.015, -0.01); mGrp.add(capTop);
        chassis.add(mGrp);
      }

      // 2. CLEAN CONTOURED GT3 FRONT INTAKE, CARBON SPLITTER & CRISP FROG-EYE OVAL MATRIX LEDs!
      {
        const nFX = 16;
        // Curved GT3 Front Honeycomb Grille sitting cleanly +0.026m proud of seamless nose surface!
        const gRings = [];
        for (let j = 0; j <= 12; j++) {
          const tx = -0.82 + (1.64 * j) / 12;
          const xW = tx * perim.fCornerHW;
          const zG = perim.fZ(tx) + 0.026;
          gRings.push([[xW, 0.165, zG], [xW, 0.375 - 0.020 * (tx * tx), zG + 0.004]]);
        }
        chassis.add(this._buildSmoothLoft(gRings, matHoneycomb, false, 1.2, false));

        // Matte-Black Wrap-Around Front Chin Splitter
        const lipRings = [];
        for (let j = 0; j <= nFX; j++) {
          const tx = -1 + (2 * j) / nFX;
          const xW = tx * (perim.fCornerHW + 0.032);
          const zTip = perim.fZ(tx) + 0.036;
          lipRings.push([[xW, 0.148, zTip - 0.22], [xW, 0.146, zTip], [xW, 0.114, zTip + 0.008], [xW, 0.114, zTip - 0.22]]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matMatteBlk, true, 1.0, true));

        // Clean Crisp 3D Tilted Oval Porsche Frog-Eye Matrix LED Headlights perched naturally on fender cannons!
        for (const sx of [-1, 1]) {
          const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
          const txD = sx * 0.54;
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.21, 0.048), matGlossCarbon);
          blade.position.set(txD * perim.fCornerHW, 0.268, perim.fZ(txD) + 0.018);
          blade.rotation.set(-0.06, sx * 0.20, sx * -0.18);
          chassis.add(blade);

          // Single clean sculpted tilted oval pod seated directly into the curved fender crown (ZERO messy ribbons!)
          const hlPod = new THREE.Group();
          hlPod.position.set(sx * 0.655, 0.665, 1.88);
          hlPod.rotation.set(-0.78, sx * 0.18, sx * 0.10); // angled backward cleanly along the sloping 911 fender!
          const podBase = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.128, 0.065, 22), matSmoked);
          podBase.scale.set(0.86, 1.0, 1.22); podBase.rotation.x = Math.PI / 2; podBase.position.z = -0.022; hlPod.add(podBase);
          const chromeRing = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.011, 8, 22), matChrome);
          chromeRing.scale.set(0.86, 1.22, 1.0); chromeRing.position.z = 0.008; hlPod.add(chromeRing);
          const optic = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8), sideLensMat);
          optic.scale.set(1.0, 1.0, 0.55); optic.position.z = 0.012; hlPod.add(optic);
          for (const [dx, dy] of [[-0.052, 0.042], [0.052, 0.042], [-0.052, -0.042], [0.052, -0.042]]) {
            const dBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.011, 0.016), matDrl);
            dBar.position.set(dx, dy, 0.016); hlPod.add(dBar);
          }
          chassis.add(hlPod);
        }
      }

      // 3. SEAMLESS SUNKEN 992 GT3 FRUNK BONNET (Snaps 100% flush to perimeter inner edge -> ZERO gaps!)
      {
        const hoodRings = [];
        const hZ = [0.68, 0.90, 1.14, 1.38, 1.62, 1.86, 2.08, 2.24];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isF = (hi === hZ.length - 1);
          const wzB = hZ[hi];
          const noseArc = sstep(0.55, 1.0, (wzB - 0.68) / (2.24 - 0.68));
          const ring = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const wz = isF ? (perim.fZ(tx) - 0.035) : (wzB - 0.125 * (tx * tx) * noseArc);
            const hw = isF ? (perim.fCornerHW * 0.94) : (pTopInX(Math.min(2.14, wz)) + 0.045);
            const px = tx * hw;
            const yT = isF ? (0.525 + 0.048 * (tx * tx) + 0.002) : pBonnetY(px, wz);
            ring.push([px, yT, wz]);
          }
          hoodRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(hoodRings, matPaint, false, 1.0, true));

        // Exposed Carbon Racing Stripe + Twin GT3 Hood Nostrils + Crest
        const stripeRings = [];
        for (let hi = 0; hi < hZ.length; hi++) {
          const wz = Math.min(2.22, hZ[hi]);
          const uZ = clamp01((wz - 0.68) / (2.22 - 0.68));
          const sw = 0.165 - 0.040 * uZ;
          stripeRings.push([[-sw, pBonnetY(-sw, wz) + 0.005, wz], [0, pBonnetY(0, wz) + 0.006, wz], [sw, pBonnetY(sw, wz) + 0.005, wz]]);
        }
        chassis.add(this._buildSmoothLoft(stripeRings, matGlossCarbon, false, 1.0, false));
        for (const sx of [-1, 1]) {
          const nos = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.020, 0.095), matJetBlack);
          nos.position.set(sx * 0.24, pBonnetY(sx * 0.24, 1.88) + 0.004, 1.88);
          nos.rotation.set(0.22, sx * -0.06, 0); chassis.add(nos);
        }
        const crest = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.012, 0.064), new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.8 }));
        crest.position.set(0, pBonnetY(0, 2.06) + 0.007, 2.06); crest.rotation.x = 0.24; chassis.add(crest);
      }

      // 4. CONTINUOUS TEARDROP 911 FLYLINE ROOF (EXACT 1,279 mm HEIGHT) + SOLID INTERIOR + REAR ENGINE DECK!
      const pFlyY = (z) => (z >= -0.22 ? (1.190 + 0.036 * Math.sin(clamp01((0.20 - z) / 0.42) * Math.PI * 0.65)) : (1.224 + (0.875 - 1.224) * Math.pow(clamp01((-0.22 - z) / 1.72), 1.38)));
      const pFlyW = (z) => (z >= -0.22 ? (0.595 - 0.010 * clamp01((0.20 - z) / 0.42)) : (0.585 + (0.725 - 0.585) * Math.pow(clamp01((-0.22 - z) / 1.72), 0.90)));

      {
        const wsRings = [], rwRings = [], roofRings = [], headRings = [], rStripe = [];
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zW = 0.72 + (0.20 - 0.72) * v, yW = 0.800 + (1.190 - 0.800) * Math.pow(v, 0.92), hwW = 0.720 + (0.595 - 0.720) * v;
          const zR = -0.76 + (-1.62 - (-0.76)) * v, yR = pFlyY(zR), hwR = 0.540 + (0.640 - 0.540) * v;
          const rW = [], rR = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            rW.push([tx * hwW, yW + 0.022 * (1 - tx * tx), zW + 0.085 * (1 - 0.22 * v) * (1 - tx * tx)]);
            rR.push([tx * hwR, yR + 0.022 * (1 - tx * tx), zR - 0.022 * (1 - tx * tx)]);
          }
          wsRings.push(rW); rwRings.push(rR);
        }
        chassis.add(this._buildSmoothLoft(wsRings, mat911Glass, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(rwRings, mat911Glass, true, 1.0, false));
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.038, 0.13), matJetBlack); cowl.position.set(0, 0.802, 0.72); chassis.add(cowl);

        for (const z of [0.20, 0.02, -0.18, -0.38, -0.58, -0.78]) {
          const hw = pFlyW(z), yE = pFlyY(z), rT = [], rH = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const d = 0.024 * (1 - tx * tx);
            rT.push([tx * hw, yE + d, z]); rH.push([tx * (hw - 0.012), yE + d - 0.022, z]);
          }
          roofRings.push(rT); headRings.push(rH);
          rStripe.push([[-0.165, yE + 0.025, z], [0, yE + 0.029, z], [0.165, yE + 0.025, z]]);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(rStripe, matGlossCarbon, true, 1.0, false));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));
      }

      const make911P = (p0, p1, r, mat) => {
        const d = new THREE.Vector3().subVectors(p1, p0);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
        m.position.copy(p0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        m.castShadow = true; return m;
      };
      for (const sx of [-1, 1]) {
        chassis.add(make911P(new THREE.Vector3(sx * 0.720, 0.802, 0.705), new THREE.Vector3(sx * 0.595, 1.190, 0.200), 0.030, matPaint));
        const rPts = [0.20, -0.04, -0.28, -0.52, -0.78];
        for (let ri = 0; ri < rPts.length - 1; ri++) chassis.add(make911P(new THREE.Vector3(sx * pFlyW(rPts[ri]), pFlyY(rPts[ri]), rPts[ri]), new THREE.Vector3(sx * pFlyW(rPts[ri + 1]), pFlyY(rPts[ri + 1]), rPts[ri + 1]), 0.030, matPaint));
        chassis.add(make911P(new THREE.Vector3(sx * 0.732, 0.825, -0.44), new THREE.Vector3(sx * 0.592, 1.192, -0.42), 0.019, matJetBlack));
        const cRings = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8, zR = -0.76 + (-1.94 - (-0.76)) * u, zF = -0.68 + (-1.14 - (-0.68)) * Math.pow(u, 0.82);
          const yS = pFlyY(zR), xO = pFlyW(zR) + 0.075 * Math.pow(u, 0.85), xI = pFlyW(zR) - 0.045;
          cRings.push([[sx * xO, yS - 0.014, zF], [sx * (xO + 0.008), yS - 0.004, (zF + zR) * 0.5], [sx * (xO - 0.012), yS + 0.006, zR], [sx * xI, yS + 0.002, zR]]);
        }
        chassis.add(this._buildSmoothLoft(cRings, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cRings, matInteriorDk, sx > 0, 1.0, false));
        const sg = [
          [[sx * 0.722, 0.800,  0.69], [sx * 0.595, 1.188,  0.20]],
          [[sx * 0.730, 0.812,  0.10], [sx * 0.588, 1.224, -0.14]],
          [[sx * 0.735, 0.826, -0.44], [sx * 0.592, 1.196, -0.42]],
          [[sx * 0.742, 0.846, -0.86], [sx * 0.618, 1.132, -0.74]],
          [[sx * 0.758, 0.868, -1.14], [sx * 0.695, 0.960, -1.04]]
        ];
        chassis.add(this._buildSmoothLoft(sg, mat911Glass, sx < 0, 1.0, false));
        const dc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.58, 1.56), matInteriorDk); dc.position.set(sx * 0.74, 0.48, 0.02); chassis.add(dc);
      }
      const fw = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.60, 0.08), matInteriorDk); fw.position.set(0, 0.48, 0.68); chassis.add(fw);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.60, 0.08), matInteriorDk); rb.position.set(0, 0.48, -0.82); chassis.add(rb);

      hoodPivot.position.set(0, pFlyY(-1.60), -1.60); hoodPivot.rotation.x = 0; hoodPivot.userData.openDir = 1; hoodPivot.userData.openAngle = 0.78;
      const deckLid = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.036, 0.42), matJetBlack);
      deckLid.position.set(0, -0.05, -0.22); deckLid.rotation.x = 0.24; hoodPivot.add(deckLid);

      // 5. SEAMLESS REAR DECK, GROUNDED SWAN-NECK WING, DUCKTAIL, FULL-WIDTH LED BAR & DIFFUSER!
      {
        const nRX = 16;
        const deckRings = [];
        for (let di = 0; di < 4; di++) {
          const zBase = [-1.62, -1.86, -2.06, -2.24][di];
          const isLip = (di === 3);
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const zC = isLip ? (perim.rZ(tx) + 0.035) : (zBase + 0.045 * (tx * tx));
            const hw = isLip ? (perim.rCornerHW * 0.94) : (pTopInX(zBase) + 0.045);
            const yB = isLip ? 0.840 : pBeltY(zBase, false);
            ring.push([tx * hw, yB + 0.015 * (1 - tx * tx), zC]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // Integrated Ducktail Lip
        const duckRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.72, zC = -2.18 + 0.065 * (tx * tx), yB = 0.855 + 0.016 * (1 - tx * tx);
          duckRings.push([[xW, yB, zC + 0.14], [xW, yB + 0.062, zC - 0.04], [xW, yB + 0.042, zC - 0.05], [xW, yB - 0.006, zC]]);
        }
        chassis.add(this._buildSmoothLoft(duckRings, matPaint, true, 1.0, true));

        // Razor-Slim Full-Width 992 Crimson LED Taillight Bar proud of seamless rear surface!
        const tlChan = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const zC = perim.rZ(tx) - 0.028;
          tlChan.push([[tx * perim.rCornerHW * 0.96, 0.742, zC], [tx * perim.rCornerHW * 0.96, 0.788, zC]]);
        }
        chassis.add(this._buildSmoothLoft(tlChan, matJetBlack, true, 1.0, false));
        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const barR = [];
          for (let k = 0; k <= 8; k++) {
            const tx = sx * (k / 8);
            const zC = perim.rZ(tx) - 0.034;
            barR.push([[tx * perim.rCornerHW * 0.95, 0.756, zC], [tx * perim.rCornerHW * 0.95, 0.774, zC]]);
          }
          chassis.add(this._buildSmoothLoft(barR, tMat, sx > 0, 1.0, false));
          const rRef = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.024), matRedRefl);
          rRef.position.set(sx * 0.56, 0.625, perim.rZ(sx * 0.74) - 0.020); rRef.rotation.y = sx * -0.18; chassis.add(rRef);
        }
        const platePocket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.175, 0.03), matJetBlack);
        platePocket.position.set(0, 0.505, -2.295); chassis.add(platePocket);

        // Lower Rear Diffuser & Fins framing Twin Center-Exit Exhausts
        const diffRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * perim.rCornerHW, zC = perim.rZ(tx) - 0.012;
          diffRings.push([[xW, 0.15, zC + 0.07], [xW, 0.24, zC - 0.015], [xW, 0.355, zC - 0.004]]);
        }
        chassis.add(this._buildSmoothLoft(diffRings, matMatteBlk, true, 1.0, true));
        for (const fx of [-0.46, -0.28, 0.28, 0.46]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.22), matMatteBlk);
          fin.position.set(fx, 0.235, -2.21); chassis.add(fin);
        }

        // GROUNDED 992.2 GT3 SWAN-NECK WING
        const wingRings = [];
        for (let j = 0; j <= 14; j++) {
          const tx = -1 + (2 * j) / 14;
          const xW = tx * 0.74, yA = 1.095 + 0.020 * (1 - tx * tx), zS = -2.06 - 0.048 * (tx * tx);
          wingRings.push([[xW, yA - 0.004, zS + 0.135], [xW, yA + 0.022, zS + 0.025], [xW, yA + 0.030, zS - 0.145], [xW, yA + 0.015, zS - 0.145], [xW, yA - 0.008, zS + 0.020], [xW, yA - 0.004, zS + 0.135]]);
        }
        chassis.add(this._buildSmoothLoft(wingRings, matPaint, false, 1.0, true));
        for (const sx of [-1, 1]) {
          const snCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(sx * 0.34, 0.760, -1.92),
            new THREE.Vector3(sx * 0.34, 0.940, -1.94),
            new THREE.Vector3(sx * 0.34, 1.132, -1.97),
            new THREE.Vector3(sx * 0.34, 1.158, -2.04),
            new THREE.Vector3(sx * 0.34, 1.112, -2.08)
          ]);
          const snStrut = new THREE.Mesh(new THREE.TubeGeometry(snCurve, 16, 0.022, 8, false), matJetBlack);
          snStrut.castShadow = true; chassis.add(snStrut);
          const deckFoot = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.045, 0.14), matJetBlack);
          deckFoot.position.set(sx * 0.34, 0.875, -1.93); chassis.add(deckFoot);
          const wingCleat = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.036, 0.15), matJetBlack);
          wingCleat.position.set(sx * 0.34, 1.116, -2.08); chassis.add(wingCleat);
          const endp = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.145, 0.31), matJetBlack);
          endp.position.set(sx * 0.745, 1.095, -2.11); endp.rotation.z = sx * -0.06; chassis.add(endp);
        }
      }

      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.065, 4.02), matMatteBlk); floorSpine.position.set(0, 0.135, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.065, 1.58), matMatteBlk); floorMid.position.set(0, 0.135, 0.02); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.24, 0.71);
    }

    else if (vehicleId === "toyota_coaster") {
      plateText = "TRV-BIS"; roundHL = false; hlY = 0.86; hlZ = 3.46; hlSpread = 0.78;
      const w = spec.bodyWidth;
      const matStripe = new THREE.MeshStandardMaterial({ color: 0x24577a, roughness: 0.45 });
      const matSeat   = new THREE.MeshStandardMaterial({ color: 0x3b4e63, roughness: 0.88 });
      const matRoofAc = new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.55 });

      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, -3.46, 3.40, 0.52, spec, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.36)); s.lineTo(3.48, 1.44);
      s.lineTo(3.16, 2.54); s.lineTo(-3.36, 2.54); s.lineTo(-3.48, 1.44); s.closePath();
      chassis.add(this._extrudeSideProfile(s, w - 0.08, matPaint, 0.05, 0.05, cockpitCfg));

      // v16.3 Exterior-only side blue stripes (eliminates the solid blue box cutting through the seats!)
      for (const sx of [-1, 1]) {
        const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 6.82), matStripe);
        sideStripe.position.set(sx * (w * 0.5 - 0.015), 1.18, -0.02); chassis.add(sideStripe);
      }
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 0.08), matRubber);
      grille.position.set(0, 0.90, 3.46); chassis.add(grille);
      const fBump = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.24, 0.26), matRubber);
      fBump.position.set(0, 0.56, 3.48); chassis.add(fBump);
      const rBump = fBump.clone(); rBump.position.z = -3.48; chassis.add(rBump);

      for (const sx of [-1, 1]) {
        for (let wz = 1.65; wz >= -2.55; wz -= 1.05) {
          const pane = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.86, 0.92), matGlass); pane.visible = false;
          pane.position.set(sx * (w * 0.48), 1.94, wz); chassis.add(pane);
        }
      }
      const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.84, 0.06), matGlass); rearGlass.visible = false;
      rearGlass.position.set(0, 1.94, -3.45); chassis.add(rearGlass);
      for (let rz = 1.4; rz >= -2.2; rz -= 1.15) {
        for (const sx of [-0.56, 0.56]) {
          const sb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.14), matSeat);
          sb.position.set(sx, 1.42, rz); chassis.add(sb);
          const sc = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.44), matSeat);
          sc.position.set(sx, 1.14, rz + 0.18); chassis.add(sc);
        }
      }

      const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.26, 2.35), matRoofAc);
      acPod.position.set(0, 2.66, -0.45); acPod.castShadow = true; chassis.add(acPod);
      const rLad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.85, 0.08), matMetal);
      rLad.position.set(-0.62, 1.56, -3.52); chassis.add(rLad);

      hoodPivot.position.set(0, 1.44, 3.20);
      const svcHatch = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 0.06), matPaint);
      svcHatch.position.set(0, -0.22, 0.28); hoodPivot.add(svcHatch);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.52, (cockpitCfg ? cockpitCfg.beltY - 0.06 : 1.36));
      this._addMirrors(chassis, w * 0.50, 1.86, 3.36, matMetal, matRubber, 0.28);
    }

    // ========================================================================
    // 14.1B-3. PANZERKAMPFWAGEN 140A4 "SCHRECKENSFÜRST" (DEV-ONLY: SILVER)
    //          68T | 8.1m Hull (11.5m Gun-Forward) x 3.9m Wide x 2.65m Tall
    //          Taiga Splinter Camo + "For The Imperium!" + Crimson "7"
    //          140mm Rh-140/56 ETC, Remote 40mm AutoKanone, STURM Blade & APS!
    // ========================================================================
    else if (vehicleId === "pzkpfw_140a4") {
      plateText = "SD-140A4"; roundHL = false; hlY = 1.24; hlZ = 3.92; hlSpread = 1.48;

      // 1. MULTI-TONE GEOMETRIC SPLINTER CAMOUFLAGE TEXTURES (Matching Reference Designs!)
      const makeSplinterTex = (mode = "turret") => {
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#313b33"; ctx.fillRect(0, 0, 512, 256);

        // Crisp angular stealth splinter polygons (charcoal, forest pine, slate gunmetal, moss)
        const polys = [
          { col: "#1d2320", pts: [[0,0],[150,0],[95,125],[0,95]] },
          { col: "#445045", pts: [[135,0],[295,0],[245,118],[105,95]] },
          { col: "#252c2d", pts: [[280,0],[440,0],[395,130],[255,105]] },
          { col: "#3c473e", pts: [[420,0],[512,0],[512,140],[380,115]] },
          { col: "#1a201d", pts: [[30,105],[205,90],[165,256],[0,256]] },
          { col: "#4b574c", pts: [[185,110],[355,88],[385,256],[165,256]] },
          { col: "#222928", pts: [[345,105],[512,85],[512,256],[370,256]] },
          { col: "#5a665b", pts: [[85,35],[180,55],[145,145],[65,120]] },
          { col: "#2d3632", pts: [[310,40],[425,25],[405,135],[295,120]] }
        ];
        for (const p of polys) {
          ctx.fillStyle = p.col; ctx.beginPath();
          ctx.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let k = 1; k < p.pts.length; k++) ctx.lineTo(p.pts[k][0], p.pts[k][1]);
          ctx.closePath(); ctx.fill();
        }

        if (mode === "glacis") {
          // Twin crisp white-silver tactical stripes on the sloped front upper glacis!
          ctx.fillStyle = "#dce3ea";
          ctx.beginPath(); ctx.moveTo(165, 0); ctx.lineTo(205, 0); ctx.lineTo(175, 256); ctx.lineTo(135, 256); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(230, 0); ctx.lineTo(270, 0); ctx.lineTo(240, 256); ctx.lineTo(200, 256); ctx.closePath(); ctx.fill();
        } else if (mode === "skirt") {
          // Diagonal silver-white stripe + Imperium/Germanic Cross + "For The Imperium!" & Crimson "7"!
          ctx.fillStyle = "#d9e1e8";
          ctx.beginPath(); ctx.moveTo(278, 0); ctx.lineTo(312, 0); ctx.lineTo(268, 256); ctx.lineTo(234, 256); ctx.closePath(); ctx.fill();

          // Black & White Tactical Cross Emblem
          const cx = 182, cy = 112;
          ctx.fillStyle = "#f2f5f8";
          ctx.fillRect(cx - 28, cy - 10, 56, 20);
          ctx.fillRect(cx - 10, cy - 28, 20, 56);
          ctx.fillStyle = "#121518";
          ctx.fillRect(cx - 24, cy - 6, 48, 12);
          ctx.fillRect(cx - 6, cy - 24, 12, 48);

          // Crimson "7" + "For The Imperium!" Insignia
          ctx.strokeStyle = "#e6ecf2"; ctx.lineWidth = 3;
          ctx.strokeRect(24, 52, 62, 92);
          ctx.fillStyle = "#d62828"; ctx.font = "900 66px monospace"; ctx.textAlign = "center";
          ctx.fillText("7", 55, 120);
          ctx.fillStyle = "#e63946"; ctx.font = "italic bold 24px serif"; ctx.textAlign = "left";
          ctx.fillText("For The Imperium!", 324, 108);
          ctx.fillStyle = "#d8e0e8"; ctx.font = "bold 14px monospace";
          ctx.fillText("SCHRECKENSFÜRST • 140A4", 324, 134);
        } else if (mode === "turret_insig") {
          ctx.strokeStyle = "#f2f4f8"; ctx.lineWidth = 4;
          ctx.strokeRect(22, 48, 86, 118);
          ctx.fillStyle = "#d62828"; ctx.font = "900 84px monospace"; ctx.textAlign = "center";
          ctx.fillText("7", 65, 134);
          ctx.fillStyle = "#e63946"; ctx.font = "italic bold 36px serif"; ctx.textAlign = "left";
          ctx.fillText("For The Imperium!", 132, 118);
          ctx.fillStyle = "#dce4ec"; ctx.font = "bold 17px monospace";
          ctx.fillText("SCHRECKENSFÜRST • 140A4", 134, 152);
        }
        const tex = new THREE.CanvasTexture(cv);
        tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
        return tex;
      };

      const camoTex       = makeSplinterTex("turret");
      const glacisTex     = makeSplinterTex("glacis");
      const skirtTex      = makeSplinterTex("skirt");
      const turretInsig   = makeSplinterTex("turret_insig");

      const matCamo    = new THREE.MeshStandardMaterial({ map: camoTex, roughness: 0.72, metalness: 0.28, flatShading: true });
      const matGlacis  = new THREE.MeshStandardMaterial({ map: glacisTex, roughness: 0.70, metalness: 0.28 });
      const matSkirt   = new THREE.MeshStandardMaterial({ map: skirtTex, roughness: 0.72, metalness: 0.26 });
      const matInsig   = new THREE.MeshStandardMaterial({ map: turretInsig, roughness: 0.72, metalness: 0.26 });
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1d2226, roughness: 0.78, metalness: 0.38 });
      const matNERA    = new THREE.MeshStandardMaterial({ color: 0x343f38, roughness: 0.70, metalness: 0.34, flatShading: true });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x3b424b, roughness: 0.45, metalness: 0.78 });
      const matTrack   = new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.88, metalness: 0.42 });
      const matGrouser = new THREE.MeshStandardMaterial({ color: 0x525a64, roughness: 0.52, metalness: 0.82 });
      const matRedAcc  = new THREE.MeshBasicMaterial({ color: 0xe63946 });
      const matLedWht  = new THREE.MeshBasicMaterial({ color: 0xeaf8ff });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matCamo, matGlacis, matSkirt, matInsig, matArmorDk, matNERA, matSteel, matRubber);

      // 2. LOW-SLUNG SLEEK FRONT-ENGINE STEALTH HULL (8.10m Long x 3.90m Wide!)
      const hullShape = new THREE.Shape();
      hullShape.moveTo(-4.02, 0.76);
      hullShape.lineTo(3.38, 0.74);
      hullShape.lineTo(4.08, 1.18);  // razor-sharp front beak
      hullShape.lineTo(1.72, 1.66);  // shallow-angled front-engine stealth glacis
      hullShape.lineTo(-3.72, 1.66); // low sleek rear capsule deck
      hullShape.lineTo(-4.04, 1.24); // angled rear armored hull plate
      hullShape.closePath();
      chassis.add(this._extrudeSideProfile(hullShape, 2.54, matCamo, 0.03, 0.04));

      // v17.0 140A4 ANGLED UFP GLACIS HOOD (Matches exact 0.20 rad UFP slope + reveals massive V12 Powerpack!)
      hoodPivot.position.set(0, 1.66, 1.72);
      hoodPivot.rotation.x = 0.20;
      const glacisPlate = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.08, 2.42), matGlacis);
      glacisPlate.position.set(0, 0.02, 1.20);
      glacisPlate.castShadow = true;
      hoodPivot.add(glacisPlate);

      const ppGrp = new THREE.Group();
      ppGrp.position.set(0, 0.94, 2.30);
      ppGrp.rotation.x = 0.16;
      ppGrp.scale.set(0.84, 0.84, 0.84);
      const ppMatBlk   = new THREE.MeshStandardMaterial({ color: 0x242a30, roughness: 0.55, metalness: 0.65 });
      const ppMatAlum  = new THREE.MeshStandardMaterial({ color: 0xaab4be, roughness: 0.28, metalness: 0.85 });
      const ppMatBrass = new THREE.MeshStandardMaterial({ color: 0xc8963e, roughness: 0.32, metalness: 0.78 });
      const ppMatRed   = new THREE.MeshStandardMaterial({ color: 0xcc2229, roughness: 0.35, metalness: 0.40 });
      const ppMatGlow  = new THREE.MeshBasicMaterial({ color: 0x00f5d4 });

      const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.64, 1.68), ppMatBlk);
      ppGrp.add(mainBlock);
      for (const sx of [-1, 1]) {
        const bank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 1.56), ppMatRed);
        bank.position.set(sx * 0.56, 0.36, 0); bank.rotation.z = sx * -0.42; ppGrp.add(bank);
        for (let ci = -2; ci <= 3; ci++) {
          const inj = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 6), ppMatBrass);
          inj.position.set(sx * 0.62, 0.52, ci * 0.24 - 0.12); ppGrp.add(inj);
        }
        for (const tz of [-0.42, 0.42]) {
          const turbo = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.055, 8, 12), ppMatAlum);
          turbo.rotation.y = Math.PI / 2; turbo.position.set(sx * 0.84, 0.28, tz); ppGrp.add(turbo);
        }
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.48, 8), ppMatAlum);
        pipe.rotation.x = Math.PI / 2; pipe.position.set(sx * 0.28, 0.54, 0.06); ppGrp.add(pipe);
      }
      const radCore = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 0.22), ppMatAlum);
      radCore.position.set(0, 0.14, 0.98); ppGrp.add(radCore);
      for (const fx of [-0.45, 0.45]) {
        const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 14), ppMatBlk);
        fanRing.position.set(fx, 0.16, 1.12); ppGrp.add(fanRing);
      }
      const ecuCore = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.32), ppMatBlk);
      ecuCore.position.set(0, 0.46, -0.58); ppGrp.add(ecuCore);
      const ecuLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.05), ppMatGlow);
      ecuLed.position.set(0, 0.53, -0.58); ppGrp.add(ecuLed);
      chassis.add(ppGrp);

      // Front Sponson Cheeks w/ Recessed Rectangular White LED Headlights & Engine Louvers!
      for (const sx of [-1, 1]) {
        const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.34, 7.86), matArmorDk);
        sponson.position.set(sx * 1.59, 1.50, 0.02); sponson.castShadow = true; chassis.add(sponson);

        // Recessed Rectangular LED Headlight Pod (Matches all 4 Reference Tank Images!)
        const hlPod = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.42), matArmorDk);
        hlPod.position.set(sx * 1.54, 1.26, 3.84); chassis.add(hlPod);
        const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.05), matLedWht);
        hlLens.position.set(sx * 1.54, 1.25, 4.05); chassis.add(hlLens);

        // Front MDV-16 V16 Cooling Louvers
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.85), matRubber);
        vent.position.set(sx * 1.54, 1.68, 2.85); chassis.add(vent);

        // Scalloped / Sawtooth Modular Side Skirts (Exposing the 7 Titanium/Crimson Roadwheels!)
        const skirtMain = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 7.45), matSkirt);
        skirtMain.position.set(sx * 1.93, 1.38, -0.05); skirtMain.castShadow = true; chassis.add(skirtMain);
        // Upper beveled armor shoulder along side skirt
        const skirtTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 7.55), matArmorDk);
        skirtTop.position.set(sx * 1.90, 1.62, -0.05); skirtTop.rotation.z = -sx * 0.22; chassis.add(skirtTop);
        // Front mudguard fender flap
        const fFlap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.36), matArmorDk);
        fFlap.position.set(sx * 1.60, 1.18, 3.88); fFlap.rotation.x = 0.36; chassis.add(fFlap);
      }

      // Rear Armored Crew Capsule Escape Hatch + Insignia
      const rearHatch = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.78, 0.14), matArmorDk);
      rearHatch.position.set(0, 1.26, -4.05); chassis.add(rearHatch);
      const rearTag = new THREE.Mesh(new THREE.PlaneGeometry(1.20, 0.54), matInsig);
      rearTag.rotation.y = Math.PI; rearTag.position.set(0, 1.28, -4.13); chassis.add(rearTag);

      // Optional STURM Front Wedge Plow (Toggleable in Garage Blueprint; stowed by default so sleek nose shines!)
      p140SturmGroup = new THREE.Group();
      const blade = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.86, 0.22), matArmorDk);
      blade.position.set(0, 0.92, 4.46); blade.rotation.x = 0.28; blade.castShadow = true; p140SturmGroup.add(blade);
      const bladeEdge = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.16, 0.26), matSteel);
      bladeEdge.position.set(0, 0.50, 4.58); p140SturmGroup.add(bladeEdge);
      for (const sx of [-1.25, 1.25]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.85), matSteel);
        arm.position.set(sx, 0.90, 4.06); p140SturmGroup.add(arm);
      }
      p140SturmGroup.visible = false;
      chassis.add(p140SturmGroup);

      // 3. FRONT DRIVE SPROCKETS, REAR IDLERS & 14-WHEEL CLOSED-LOOP TRACKS
      const sprGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.66, 14); sprGeo.rotateZ(Math.PI / 2);
      const idlGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.64, 16); idlGeo.rotateZ(Math.PI / 2);
      const trackIdlers = [], trackSprockets = [];
      for (const sx of [-1, 1]) {
        const spr = new THREE.Mesh(sprGeo, matSteel); spr.position.set(sx * 1.60, 1.06,  3.62); chassis.add(spr); trackSprockets.push(spr);
        const idl = new THREE.Mesh(idlGeo, matSteel); idl.position.set(sx * 1.60, 1.04, -3.58); chassis.add(idl); trackIdlers.push(idl);
      }
      const makeTrackSide = (sx) => {
        const tx = sx * 1.60;
        const loopSpans = [], cleats = [];
        for (let k = 0; k < 17; k++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.095, 1.0), matTrack);
          seg.castShadow = true; seg.receiveShadow = true; root.add(seg); loopSpans.push(seg);
        }
        for (let c = 0; c < 42; c++) {
          const cl = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.064, 0.14), matGrouser);
          root.add(cl); cleats.push(cl);
        }
        return { sx, tx, loopSpans, cleats, isP140: true };
      };
      trackSys = { left: makeTrackSide(-1), right: makeTrackSide(1), idlers: trackIdlers, sprockets: trackSprockets, isP140: true };

      // 4. FACETED STEALTH-POLYHEDRAL ARROWHEAD TURRET (Matches All 4 Reference Tank Images!)
      tankTurretPivot = new THREE.Group();
      tankTurretPivot.position.set(0, 1.68, -0.38);
      chassis.add(tankTurretPivot);

      // Turret Ring Collar
      const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.42, 0.14, 24), matArmorDk);
      turRing.position.set(0, 0.05, 0.05); tankTurretPivot.add(turRing);

      // Custom 16-Vertex Faceted Stealth-Polyhedral Turret Hull (Tapered Chin + Arrowhead Front Cheeks + Cantilevered Bustle!)
      const tVerts = [
        // Bottom Ring Perimeter (y = 0.12) — Undercut stealth bevels!
        [-0.58, 0.12,  1.88], // 0: front-left chin
        [ 0.58, 0.12,  1.88], // 1: front-right chin
        [-1.32, 0.12,  0.75], // 2: mid-front-left lower
        [ 1.32, 0.12,  0.75], // 3: mid-front-right lower
        [-1.28, 0.12, -1.15], // 4: mid-rear-left lower
        [ 1.28, 0.12, -1.15], // 5: mid-rear-right lower
        [-1.02, 0.24, -2.42], // 6: bustle-rear-left lower (undercut!)
        [ 1.02, 0.24, -2.42], // 7: bustle-rear-right lower (undercut!)

        // Mid-Belt Widest Facet Ridge (y = 0.48) — Sharp stealth chine!
        [-0.54, 0.48,  2.26], // 8: nose-left peak
        [ 0.54, 0.48,  2.26], // 9: nose-right peak
        [-1.62, 0.50,  0.82], // 10: widest-left cheek chine
        [ 1.62, 0.50,  0.82], // 11: widest-right cheek chine
        [-1.56, 0.52, -1.15], // 12: mid-rear-left chine
        [ 1.56, 0.52, -1.15], // 13: mid-rear-right chine
        [-1.24, 0.54, -2.56], // 14: bustle-rear-left chine
        [ 1.24, 0.54, -2.56], // 15: bustle-rear-right chine

        // Turret Roof Perimeter (y = 0.84) — Sloped inward stealth upper facets!
        [-0.48, 0.80,  1.68], // 16: roof-front-left
        [ 0.48, 0.80,  1.68], // 17: roof-front-right
        [-1.22, 0.84,  0.62], // 18: roof-mid-front-left
        [ 1.22, 0.84,  0.62], // 19: roof-mid-front-right
        [-1.18, 0.86, -1.12], // 20: roof-mid-rear-left
        [ 1.18, 0.86, -1.12], // 21: roof-mid-rear-right
        [-0.98, 0.86, -2.46], // 22: roof-bustle-left
        [ 0.98, 0.86, -2.46]  // 23: roof-bustle-right
      ];
      const tFaces = [
        // Front arrowhead nose & chin
        [0, 1, 9, 8],
        [8, 9, 17, 16],
        // Angled front-left & front-right stealth cheeks (upper & lower facets!)
        [0, 8, 10, 2],
        [8, 16, 18, 10],
        [1, 3, 11, 9],
        [9, 11, 19, 17],
        // Mid side facets (upper & lower)
        [2, 10, 12, 4],
        [10, 18, 20, 12],
        [3, 5, 13, 11],
        [11, 13, 21, 19],
        // Rear bustle side facets
        [4, 12, 14, 6],
        [12, 20, 22, 14],
        [5, 7, 15, 13],
        [13, 15, 23, 21],
        // Rear bustle plate
        [6, 14, 15, 7],
        [14, 22, 23, 15],
        // Sloped stealth roof deck
        [16, 17, 19, 18],
        [18, 19, 21, 20],
        [20, 21, 23, 22],
        // Bottom belly closure
        [0, 2, 3, 1],
        [2, 4, 5, 3],
        [4, 6, 7, 5]
      ];
      const polyTurret = this._buildFacetedMesh(tVerts, tFaces, matCamo);
      tankTurretPivot.add(polyTurret);

      // Additional Angled NERA Cheek Appliqué Wedges + Side Bustle Stowage Boxes + Insignia Plates!
      for (const sx of [-1, 1]) {
        const cheekSlab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 1.38), matNERA);
        cheekSlab.position.set(sx * 1.14, 0.56, 1.46);
        cheekSlab.rotation.y = sx * 0.62;
        cheekSlab.rotation.z = -sx * 0.28;
        cheekSlab.castShadow = true;
        tankTurretPivot.add(cheekSlab);

        const sideBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 1.24), matArmorDk);
        sideBox.position.set(sx * 1.46, 0.54, -1.78);
        sideBox.rotation.y = -sx * 0.22;
        tankTurretPivot.add(sideBox);

        // Turret Side Insignia Plate ("For The Imperium!" + Crimson "7")
        const sidePl = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.34), matInsig);
        sidePl.position.set(sx * 1.60, 0.52, -0.18);
        sidePl.rotation.y = sx * Math.PI * 0.5;
        tankTurretPivot.add(sidePl);
      }

      // Rear Bustle Blow-Out Panels & Roof Detail Hatches
      for (const bx of [-0.46, 0.46]) {
        const blowOut = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.05), matArmorDk);
        blowOut.position.set(bx, 0.89, -1.78); tankTurretPivot.add(blowOut);
      }

      // Donnerschild A7 APS 4-Corner Sensor Pods + Flash Ring
      for (const [ax, az] of [[-1.36, 0.88], [1.36, 0.88], [-1.24, -2.35], [1.24, -2.35]]) {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.28), matSteel);
        pod.position.set(ax, 0.78, az); tankTurretPivot.add(pod);
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.05), matRedAcc);
        led.position.set(ax, 0.80, az + (az > 0 ? 0.15 : -0.15)); tankTurretPivot.add(led);
      }
      p140ApsFlash = new THREE.Mesh(
        new THREE.SphereGeometry(4.2, 14, 12),
        new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, wireframe: true })
      );
      p140ApsFlash.position.y = 0.55; p140ApsFlash.visible = false; tankTurretPivot.add(p140ApsFlash);

      // Panoramic Zielfalken-IV Electro-Optical Sensor Mast (Left Roof — Reference Image 3!) + Twin Whip Antennas!
      const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 12), matArmorDk);
      mastBase.position.set(-0.68, 0.94, 0.15); tankTurretPivot.add(mastBase);
      const mastStem = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.24), matSteel);
      mastStem.position.set(-0.68, 1.18, 0.15); tankTurretPivot.add(mastStem);
      const mastHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.38), matNERA);
      mastHead.position.set(-0.68, 1.46, 0.15); mastHead.castShadow = true; tankTurretPivot.add(mastHead);
      const mastLens = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.20, 0.06), matRedAcc);
      mastLens.position.set(-0.68, 1.46, 0.35); tankTurretPivot.add(mastLens);

      for (const ax of [-0.92, 0.92]) {
        const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.22, 8), matArmorDk);
        antBase.position.set(ax, 0.96, -2.25); tankTurretPivot.add(antBase);
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 2.95, 5), matSteel);
        ant.position.set(ax, 2.45, -2.25); tankTurretPivot.add(ant);
      }

      // 5. ANCHORED, INDEPENDENTLY ROTATING REMOTE 40mm AUTOKANONE TURRET (`p140RwsPivot` — Rotates 3x Faster!)
      p140RwsPivot = new THREE.Group();
      p140RwsPivot.position.set(0.62, 0.84, 0.18); // Bolted directly into turret roof (y = 0.84) — ZERO floating gap!
      tankTurretPivot.add(p140RwsPivot);

      // Heavy flanged turret ring + armored cylindrical pedestal
      const rwsCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.14, 16), matArmorDk);
      rwsCollar.position.y = 0.07; p140RwsPivot.add(rwsCollar);
      const rwsPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.28, 14), matSteel);
      rwsPedestal.position.y = 0.26; p140RwsPivot.add(rwsPedestal);

      // Trunnion yoke arms holding the elevating 40mm weapon cradle
      for (const yx of [-0.26, 0.26]) {
        const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.22), matArmorDk);
        yoke.position.set(yx, 0.44, 0.02); p140RwsPivot.add(yoke);
      }

      // 2-AXIS ELEVATION / DEPRESSION PIVOT (-10° depression to +55° elevation!)
      p140RwsGunPitch = new THREE.Group();
      p140RwsGunPitch.position.set(0, 0.54, 0.02);
      p140RwsPivot.add(p140RwsGunPitch);

      const rwsCradle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.72), matNERA);
      rwsCradle.position.set(0, 0, 0.02); rwsCradle.castShadow = true; p140RwsGunPitch.add(rwsCradle);
      const rwsAmmoBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.48), matArmorDk);
      rwsAmmoBox.position.set(0.34, -0.02, -0.06); p140RwsGunPitch.add(rwsAmmoBox);
      const rwsOptic = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.34), matArmorDk);
      rwsOptic.position.set(-0.32, 0.04, 0.10); p140RwsGunPitch.add(rwsOptic);
      const rwsLens = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.04), matRedAcc);
      rwsLens.position.set(-0.32, 0.04, 0.28); p140RwsGunPitch.add(rwsLens);

      matAutoBarrelHot = matSteel.clone();
      const akBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.068, 2.35, 10), matAutoBarrelHot);
      akBarrel.rotation.x = Math.PI / 2; akBarrel.position.set(0, 0.02, 1.46); akBarrel.castShadow = true; p140RwsGunPitch.add(akBarrel);
      const akBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.26, 8), matArmorDk);
      akBrake.rotation.x = Math.PI / 2; akBrake.position.set(0, 0.02, 2.70); p140RwsGunPitch.add(akBrake);
      p140RwsMuzzleTip = new THREE.Object3D();
      p140RwsMuzzleTip.position.set(0, 0.02, 2.86);
      p140RwsGunPitch.add(p140RwsMuzzleTip);

      tankCoaxFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 1.35, 8),
        new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.94 })
      );
      tankCoaxFlash.rotation.x = Math.PI / 2; tankCoaxFlash.position.set(0, 0.02, 3.43); tankCoaxFlash.visible = false;
      p140RwsGunPitch.add(tankCoaxFlash);

      // 6. 140mm GLATTROHR-ETK KANONE Rh-140/56 ETC + 4-PORT SLOTTED GERMAN MUZZLE BRAKE!
      tankGunPitch = new THREE.Group();
      tankGunPitch.position.set(0, 0.48, 2.08);
      tankTurretPivot.add(tankGunPitch);

      // Sloped stealth gun mantlet
      const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 0.58), matArmorDk);
      mantlet.rotation.x = -0.14; tankGunPitch.add(mantlet);

      tankBarrelSlide = new THREE.Group();
      tankGunPitch.add(tankBarrelSlide);

      // Multi-stepped thermal-sleeved smoothbore barrel with splinter camo rings
      const bRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.185, 2.45, 16), matCamo);
      bRoot.rotation.x = Math.PI / 2; bRoot.position.z = 1.25; bRoot.castShadow = true; tankBarrelSlide.add(bRoot);
      const bCollar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.24, 16), matArmorDk);
      bCollar1.rotation.x = Math.PI / 2; bCollar1.position.z = 2.45; tankBarrelSlide.add(bCollar1);
      const bEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 1.05, 16), matCamo);
      bEvac.rotation.x = Math.PI / 2; bEvac.position.z = 3.08; bEvac.castShadow = true; tankBarrelSlide.add(bEvac);
      matMainBarrelHot = matSteel.clone();
      const bTip = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.142, 2.35, 16), matMainBarrelHot);
      bTip.rotation.x = Math.PI / 2; bTip.position.z = 4.75; bTip.castShadow = true; tankBarrelSlide.add(bTip);

      // Sculpted 4-Port Slotted German Muzzle Brake (Matches Reference Images 2, 3, 4!)
      const mbCore = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.72), matArmorDk);
      mbCore.position.set(0, 0, 6.18); mbCore.castShadow = true; tankBarrelSlide.add(mbCore);
      for (let slot = 0; slot < 4; slot++) {
        const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.065), matSteel);
        baffle.position.set(0, 0, 5.90 + slot * 0.18); tankBarrelSlide.add(baffle);
      }

      tankMainFlash = new THREE.Mesh(
        new THREE.ConeGeometry(1.25, 3.85, 10),
        new THREE.MeshBasicMaterial({ color: 0x7df9ff, transparent: true, opacity: 0.94 })
      );
      tankMainFlash.rotation.x = Math.PI / 2; tankMainFlash.position.z = 8.20; tankMainFlash.visible = false;
      tankBarrelSlide.add(tankMainFlash);

      // Front Engine Maintenance Deck Hood Pivot
      hoodPivot.position.set(0, 1.66, 1.75);
      const fDeckHatch = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 1.48), matCamo);
      fDeckHatch.position.set(0, 0.04, 0.74); hoodPivot.add(fDeckHatch);

      tankDriverHoodMesh = new THREE.Group();
      const dVis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.30), matArmorDk);
      dVis.position.set(0, 1.72, 1.58); tankDriverHoodMesh.add(dVis);
      chassis.add(tankDriverHoodMesh);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
    }

    // ========================================================================
    // 14. KAMAZ-4310 6x6 HEAVY TRUCK
    // ========================================================================
    else if (vehicleId === "kamaz") {
      plateText = "KMS-4310"; roundHL = true; hlY = 0.72; hlZ = 3.64; hlSpread = 0.92;
      const cabShape = new THREE.Shape();
      cabShape.moveTo(1.18, 0.84); cabShape.lineTo(3.34, 0.84); cabShape.lineTo(3.40, 1.56);
      cabShape.lineTo(3.26, 2.48); cabShape.lineTo(1.22, 2.48); cabShape.closePath();
      chassis.add(this._extrudeSideProfile(cabShape, 2.40, matPaint, 0.08, 0.09, cockpitCfg));
      const visor = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.12, 0.28), matTrim);
      visor.position.set(0, 2.38, 3.44); visor.rotation.x = 0.28; chassis.add(visor);
      for (const sx of [-0.56, 0.56]) {
        const wp = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.58, 0.08), matGlass);
        wp.position.set(sx, 1.94, 3.39); wp.rotation.x = -0.14; chassis.add(wp);
      }
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.54, 0.10), matRubber);
      grille.position.set(0, 1.24, 3.44); chassis.add(grille);
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.38, 0.36), matMetal);
      bumper.position.set(0, 0.70, 3.56); chassis.add(bumper);
      for (const sx of [-1.06, 1.06]) {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.18, 12), matTrim);
        tank.rotation.x = Math.PI / 2; tank.position.set(sx, 0.68, 0.42); chassis.add(tank);
      }
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.40, 16), matTire);
      spare.rotation.z = Math.PI / 2; spare.position.set(0.55, 1.56, 0.88); chassis.add(spare);
      for (const sx of [-1.16, -0.96]) {
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.40, 8), matMetal);
        stack.position.set(sx, 2.00, 1.04); chassis.add(stack);
      }
      const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.22, 4.75), matMetal);
      bedFloor.position.set(0, 1.04, -1.45); chassis.add(bedFloor);
      const sideMat = new THREE.MeshStandardMaterial({ color: 0x4b5738, roughness: 0.90 });
      for (const sx of [-1.18, 1.18]) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.86, 4.75), sideMat);
        side.position.set(sx, 1.56, -1.45); side.castShadow = true; chassis.add(side);
      }
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.86, 0.14), sideMat);
      backWall.position.set(0, 1.56, -3.78); chassis.add(backWall);
      for (let bz = -3.4; bz <= 0.4; bz += 1.25) {
        const bowL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), matMetal);
        bowL.position.set(-1.16, 2.28, bz); chassis.add(bowL);
        const bowR = bowL.clone(); bowR.position.x = 1.16; chassis.add(bowR);
        const bowTop = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.06, 0.06), matMetal);
        bowTop.position.set(0, 2.64, bz); chassis.add(bowTop);
      }
      hoodPivot.position.set(0, 1.48, 3.42);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.48, 0.08), matPaint);
      panel.position.set(0, -0.24, 0.05); hoodPivot.add(panel);
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addMirrors(chassis, 1.24, 1.98, 3.16, matMetal, matRubber, 0.34);
    }

    // ========================================================================
    // v15.1.4 MUSEUM-GRADE PT PINDAD KOMODO 4x4 (STANDARD APC / RECON / CPWS 30mm)
    // Authentic IRL Dimensions:
    //   • Standard APC: 5.65m L × 2.25m W × 2.15m H | 3.60m WB | 1.90m Track | 0.44m Clr
    //   • Recon:        5.50m L × 2.30m W × 2.20m H | 8.0t | Thermal/EO Mast
    //   • Turreted:     5.65m L × 2.25m W × 2.15m H | 8.2t | Cockerill CPWS 30mm
    // Sculpted Tapered Nose, Faceted Tumblehome MRAP Cabin, TNI-AD Jungle Camo
    // + Merah-Putih Insignia, Trapezoidal Mudguards, Bolted Firing Ports & Roof Suites!
    // ========================================================================
    else if (vehicleId === "komodo_std" || vehicleId === "komodo_recon" || vehicleId === "komodo_turret") {
      plateText = vehicleId === "komodo_recon" ? "KMD-RCN" : (vehicleId === "komodo_turret" ? "KMD-30" : "KOMODO");
      roundHL = false; hlY = 1.14; hlZ = spec.bodyLen * 0.485; hlSpread = 0.72;

      // 1. PROCEDURAL TNI-AD TROPIKAN JUNGLE CAMO + MERAH-PUTIH INSIGNIA TEXTURES!
      const makeTniCamoTex = (mode = "hull") => {
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
        const ctx = cv.getContext("2d");
        // Base TNI-AD tropical olive drab
        ctx.fillStyle = "#3f4e34"; ctx.fillRect(0, 0, 512, 256);
        const blobs = [
          { col: "#253121", pts: [[0,0],[165,0],[125,115],[15,135],[0,80]] },
          { col: "#584832", pts: [[140,0],[310,0],[275,95],[175,115],[120,65]] },
          { col: "#1c221b", pts: [[295,0],[440,0],[410,120],[280,105]] },
          { col: "#4a5d3d", pts: [[400,0],[512,0],[512,135],[390,115]] },
          { col: "#54442e", pts: [[25,120],[185,105],[195,256],[0,256]] },
          { col: "#243020", pts: [[180,100],[365,92],[345,256],[165,256]] },
          { col: "#1a2019", pts: [[340,105],[512,95],[512,256],[330,256]] },
          { col: "#61734d", pts: [[95,45],[195,58],[160,155],[75,135]] },
          { col: "#2c3a25", pts: [[290,45],[425,35],[405,145],[290,130]] }
        ];
        for (const p of blobs) {
          ctx.fillStyle = p.col; ctx.beginPath();
          ctx.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let k = 1; k < p.pts.length; k++) ctx.lineTo(p.pts[k][0], p.pts[k][1]);
          ctx.closePath(); ctx.fill();
        }
        // Subtle welded armor plate seams & bolt rivet rows
        ctx.strokeStyle = "rgba(12, 16, 12, 0.42)"; ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, 504, 248);
        ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 256); ctx.moveTo(0, 128); ctx.lineTo(512, 128); ctx.stroke();
        ctx.fillStyle = "rgba(18, 22, 18, 0.55)";
        for (let rx = 18; rx < 500; rx += 26) {
          ctx.fillRect(rx, 10, 4, 4); ctx.fillRect(rx, 242, 4, 4);
        }
        if (mode === "insignia") {
          // Tropikan Merah-Putih Tactical Flag + TNI-AD KOMODO Stencil!
          ctx.fillStyle = "#d62828"; ctx.fillRect(28, 84, 72, 24);
          ctx.fillStyle = "#f4f6f8"; ctx.fillRect(28, 108, 72, 24);
          ctx.strokeStyle = "#121512"; ctx.lineWidth = 3; ctx.strokeRect(28, 84, 72, 48);
          ctx.fillStyle = "#e8ece6"; ctx.font = "900 32px monospace"; ctx.textAlign = "left";
          ctx.fillText("TNI-AD", 118, 114);
          ctx.fillStyle = "#ffd166"; ctx.font = "bold 20px monospace";
          ctx.fillText("PT PINDAD • KOMODO 4x4", 118, 144);
          ctx.fillStyle = "#d8e2d8"; ctx.font = "bold 16px monospace";
          ctx.fillText(vehicleId === "komodo_recon" ? "RECON-04" : (vehicleId === "komodo_turret" ? "CPWS-30" : "APC-01"), 385, 112);
        }
        const tex = new THREE.CanvasTexture(cv);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
      };

      const matCamo    = new THREE.MeshStandardMaterial({ map: makeTniCamoTex("hull"), color: basePaintColor.clone().lerp(new THREE.Color(0xffffff), 0.72), roughness: 0.76, metalness: 0.16, side: THREE.DoubleSide });
      const matInsig   = new THREE.MeshStandardMaterial({ map: makeTniCamoTex("insignia"), roughness: 0.74, metalness: 0.14, side: THREE.DoubleSide });
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1e221d, roughness: 0.80, metalness: 0.42, side: THREE.DoubleSide });
      const matArmorMd = new THREE.MeshStandardMaterial({ color: 0x2e3729, roughness: 0.74, metalness: 0.24, side: THREE.DoubleSide });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x3b4248, roughness: 0.42, metalness: 0.76 });
      const matBrass   = new THREE.MeshStandardMaterial({ color: 0xd4a437, roughness: 0.36, metalness: 0.80 });
      const matLens    = new THREE.MeshStandardMaterial({ color: 0x183c52, emissive: 0x0b4b69, emissiveIntensity: 0.65, roughness: 0.12, metalness: 0.82 });
      const matGoldOpt = new THREE.MeshStandardMaterial({ color: 0xd99b26, emissive: 0x5c3804, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.85 });
      const matGlass   = new THREE.MeshLambertMaterial({ color: 0x7aa4be, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
      const matRedShk  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.48, metalness: 0.45 });
      const matNet     = new THREE.MeshStandardMaterial({ color: 0x384d2c, roughness: 0.96 });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matCamo, matInsig, matArmorDk, matArmorMd, matSteel, matRubber);

      const hl = spec.bodyLen * 0.5;   // 2.825m (std/turret) or 2.75m (recon)
      const hw = spec.bodyWidth * 0.5; // 1.125m (std/turret) or 1.15m (recon)
      const roofY = spec.bodyHeight;   // Exact 2.15m (std/turret) or 2.20m (recon)

      // 2. TRUE V-SHAPED MINE-RESISTANT UNDERBELLY HULL (0.44m exact ground clearance!)
      const bellyVerts = [
        [-0.48, 0.44,  1.65], [ 0.48, 0.44,  1.65],
        [-0.48, 0.44, -2.05], [ 0.48, 0.44, -2.05],
        [-0.92, 0.88,  1.65], [ 0.92, 0.88,  1.65],
        [-0.96, 0.88, -2.25], [ 0.96, 0.88, -2.25]
      ];
      const bellyFaces = [[0,1,3,2],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]];
      chassis.add(this._buildFacetedMesh(bellyVerts, bellyFaces, matArmorDk, 0.35));

      // 3. ICONIC SCULPTED TAPERED ARMORED NOSE / HOOD (Narrows forward like real Komodo / Sherpa!)
      const noseZ = hl - 0.10;
      const cowlZ = 1.24;
      const hoodVerts = [
        // Lower apron (y = 0.86)
        [-0.72, 0.86, noseZ], [ 0.72, 0.86, noseZ],
        [-0.96, 0.88, cowlZ], [ 0.96, 0.88, cowlZ],
        // Upper shoulder chine (y = 1.32 front -> 1.48 cowl)
        [-0.66, 1.30, noseZ - 0.08], [ 0.66, 1.30, noseZ - 0.08],
        [-0.92, 1.48, cowlZ],        [ 0.92, 1.48, cowlZ],
        // Raised central armored power-bulge ridge on hood
        [-0.42, 1.36, noseZ - 0.14], [ 0.42, 1.36, noseZ - 0.14],
        [-0.56, 1.54, cowlZ],        [ 0.56, 1.54, cowlZ]
      ];
      const hoodFaces = [
        [0,1,5,4], [4,5,9,8],
        [0,4,6,2], [1,3,7,5],
        [4,8,10,6], [5,7,11,9],
        [8,9,11,10]
      ];
      chassis.add(this._buildFacetedMesh(hoodVerts, hoodFaces, matCamo, 0.32));

      // Slatted armored radiator grille + recessed dual LED headlights inside protective brush guards!
      const grBox = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.34, 0.10), matArmorDk);
      grBox.position.set(0, 1.12, noseZ - 0.02); chassis.add(grBox);
      for (let sl = 0; sl < 5; sl++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.026, 0.13), matSteel);
        slat.position.set(0, 1.00 + sl * 0.062, noseZ + 0.01); chassis.add(slat);
      }
      // Hood armored cooling louver pods + twin black hood latches
      for (const sx of [-0.50, 0.50]) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.68), matArmorDk);
        vent.position.set(sx, 1.46, cowlZ + 0.62); vent.rotation.x = 0.10; vent.rotation.z = -sx * 0.20; chassis.add(vent);
        const hlCage = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.14), matArmorDk);
        hlCage.position.set(sx * 1.44, 1.14, noseZ - 0.02); chassis.add(hlCage);
      }

      // 4. FACETED TUMBLEHOME ARMORED CABIN (Wide angular waist -> sloped inward ballistic upper walls!)
      const rearZ = -hl + 0.12;
      const cabVerts = [
        // Lower waist skirt (y = 0.88)
        [-0.98, 0.88, cowlZ],        [ 0.98, 0.88, cowlZ],
        [-1.04, 0.88, rearZ + 0.06], [ 1.04, 0.88, rearZ + 0.06],
        // Widest angled armor chine / beltline (y = 1.48)
        [-1.06, 1.48, cowlZ],        [ 1.06, 1.48, cowlZ],
        [-1.08, 1.48, rearZ],        [ 1.08, 1.48, rearZ],
        // Tumblehome inward-canted roof edge (y = roofY = 2.15m / 2.20m)
        [-0.86, roofY, 0.72],        [ 0.86, roofY, 0.72],
        [-0.90, roofY, rearZ + 0.24],[ 0.90, roofY, rearZ + 0.24]
      ];
      const cabFaces = [
        // Lower outward-flared armor sides
        [0,4,6,2], [1,3,7,5],
        // Upper inward-sloped tumblehome ballistic sides
        [4,8,10,6], [5,7,11,9],
        // Rear sloped armored bulkhead
        [2,6,7,3], [6,10,11,7],
        // Armored roof deck
        [8,9,11,10],
        // Front cowl closure (below windshield)
        [0,1,5,4]
      ];
      chassis.add(this._buildFacetedMesh(cabVerts, cabFaces, matCamo, 0.28));

      // Split Sloped Armored Windshield Frame + Thick Ballistic Glass + Twin Wipers!
      const wCenterY = (1.48 + roofY) * 0.5;
      const wCenterZ = (cowlZ + 0.72) * 0.5;
      const wSlope = Math.atan2(cowlZ - 0.72, roofY - 1.48);
      // v15.4.2 HOLLOW SEE-THROUGH ARMORED WINDSHIELD FRAME (Clear 1st-Person Cockpit POV!)
      const wGrp = new THREE.Group();
      wGrp.position.set(0, wCenterY, wCenterZ);
      wGrp.rotation.x = -wSlope;
      const fTopBar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.09, 0.10), matArmorDk); fTopBar.position.y =  0.34; wGrp.add(fTopBar);
      const fBotBar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.09, 0.10), matArmorDk); fBotBar.position.y = -0.34; wGrp.add(fBotBar);
      const fMidBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.10), matArmorDk); wGrp.add(fMidBar);
      for (const sx of [-0.84, 0.84]) {
        const fSide = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.72, 0.10), matArmorDk); fSide.position.x = sx; wGrp.add(fSide);
      }
      for (const wx of [-0.42, 0.42]) {
        const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.58, 0.04), matGlass);
        wPane.position.set(wx, 0, 0.01); wGrp.add(wPane);
        const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.03), matArmorDk);
        wiper.position.set(wx - 0.08, -0.06, 0.06); wiper.rotation.z = 0.28; wGrp.add(wiper);
      }
      chassis.add(wGrp);

      // 5. BOLD TRAPEZOIDAL ARMORED FENDERS / WHEEL WELLS (Exact 2.25m / 2.30m width!)
      for (const sx of [-1, 1]) {
        for (const wz of [1.80, -1.80]) {
          // Flat-top armored fender wing over each wheel
          const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 1.02), matArmorDk);
          fTop.position.set(sx * (hw - 0.22), 1.30, wz); fTop.castShadow = true; chassis.add(fTop);
          // Front & rear angled trapezoidal fender flares
          const fFr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.46), matArmorDk);
          fFr.position.set(sx * (hw - 0.22), 1.15, wz + 0.64); fFr.rotation.x = 0.72; chassis.add(fFr);
          const fRr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.46), matArmorDk);
          fRr.position.set(sx * (hw - 0.22), 1.15, wz - 0.64); fRr.rotation.x = -0.72; chassis.add(fRr);
          // Heavy rubber mudflap behind each wheel
          const mFlap = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.36, 0.05), matRubber);
          mFlap.position.set(sx * (hw - 0.22), 0.78, wz - 0.78); chassis.add(mFlap);
        }

        // Armored side-step running boards + tubular rock sliders between axles
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.24), matArmorDk);
        step.position.set(sx * (hw - 0.14), 0.68, 0.0); chassis.add(step);
        const slider = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 2.20, 8), matSteel);
        slider.rotation.x = Math.PI / 2; slider.position.set(sx * (hw - 0.02), 0.64, 0.0); chassis.add(slider);

        // Side Armored Doors: 3 Ballistic Glass Windows, External Hinges, Handles & Gun Firing Ports!
        const sideTilt = Math.atan2(1.06 - 0.88, roofY - 1.48);
        const winZs = [0.28, -0.68, -1.66];
        for (let wi = 0; wi < winZs.length; wi++) {
          const wz = winZs[wi];
          const wFrm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.68), matArmorDk);
          wFrm.position.set(sx * 0.99, 1.78, wz); wFrm.rotation.z = sx * sideTilt; chassis.add(wFrm);
          const wGl = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.30, 0.56), matGlass);
          wGl.position.set(sx * 0.995, 1.78, wz); wGl.rotation.z = sx * sideTilt; chassis.add(wGl);
          // Circular gun firing port directly below each ballistic window!
          const port = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.08, 10), matSteel);
          port.rotation.z = Math.PI / 2; port.position.set(sx * 1.07, 1.38, wz); chassis.add(port);
        }
        // External armored door hinges & grab handles
        for (const hz of [0.76, -0.20]) {
          for (const hy of [1.06, 1.42]) {
            const hng = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.12), matArmorDk);
            hng.position.set(sx * 1.06, hy, hz); chassis.add(hng);
          }
          const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.18), matSteel);
          hdl.position.set(sx * 1.07, 1.26, hz - 0.56); chassis.add(hdl);
        }
        // TNI-AD Merah-Putih Flag & PT Pindad Insignia Side Plate on Doors!
        const insigPl = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.46), matInsig);
        insigPl.position.set(sx * 1.065, 1.18, -0.18);
        insigPl.rotation.y = sx * Math.PI * 0.5;
        chassis.add(insigPl);

        // Roof tactical rail + LED side marker lights
        const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 2.95), matArmorDk);
        rRail.position.set(sx * 0.80, roofY + 0.06, -0.88); chassis.add(rRail);
      }

      // 6. HEAVY ANGLED WINCH BUMPER, FAIRLEAD, SKID PLATE, SNORKEL, EXHAUST STACK & REAR SPARE!
      const fBump = new THREE.Mesh(new THREE.BoxGeometry(spec.bodyWidth * 0.92, 0.30, 0.38), matArmorDk);
      fBump.position.set(0, 0.86, hl - 0.04); fBump.castShadow = true; chassis.add(fBump);
      const winchBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.28), matSteel);
      winchBox.position.set(0, 0.88, hl + 0.14); chassis.add(winchBox);
      const skid = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.10, 0.86), matSteel);
      skid.position.set(0, 0.62, hl - 0.44); skid.rotation.x = -0.46; chassis.add(skid);
      // Angular front brush guard bullbar + crimson recovery shackles
      const bBarTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.065, 0.065), matArmorDk);
      bBarTop.position.set(0, 1.36, hl + 0.08); chassis.add(bBarTop);
      for (const bx of [-0.56, 0.56]) {
        const bPost = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.52, 0.085), matArmorDk);
        bPost.position.set(bx, 1.12, hl + 0.08); chassis.add(bPost);
        const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.026, 6, 10), matRedShk);
        shackle.position.set(bx * 0.86, 0.84, hl + 0.18); chassis.add(shackle);
      }
      const rBump = new THREE.Mesh(new THREE.BoxGeometry(spec.bodyWidth * 0.94, 0.28, 0.28), matArmorDk);
      rBump.position.set(0, 0.86, -hl + 0.04); chassis.add(rBump);

      // Right A-pillar tactical snorkel with cyclonic pre-cleaner mushroom cap
      const snorkPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 1.12, 10), matArmorDk);
      snorkPipe.position.set(0.96, 1.76, 1.08); snorkPipe.rotation.x = -0.32; chassis.add(snorkPipe);
      const snorkCap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.14, 10), matArmorDk);
      snorkCap.position.set(0.96, 2.28, 0.90); chassis.add(snorkCap);

      // Left vertical armored exhaust stack with perforated heat shield!
      const exhPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.060, 1.25, 8), matSteel);
      exhPipe.position.set(-1.08, 1.68, -2.18); chassis.add(exhPipe);
      const exhGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.92, 8, 1, true), matArmorDk);
      exhGuard.position.set(-1.08, 1.60, -2.18); chassis.add(exhGuard);

      // Rear swing-arm full-size spare tire + jerrycan + rear dual armor door seam
      const rDoorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.18, 0.06), matArmorDk);
      rDoorSeam.position.set(0, 1.50, rearZ - 0.02); chassis.add(rDoorSeam);
      const spT = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 16), matRubber);
      spT.rotation.x = Math.PI / 2; spT.position.set(0.44, 1.38, -hl - 0.06); spT.castShadow = true; chassis.add(spT);
      const spR = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.36, 10), matArmorDk);
      spR.rotation.x = Math.PI / 2; spR.position.set(0.44, 1.38, -hl - 0.06); chassis.add(spR);
      const jcan = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.50, 0.20), matArmorMd);
      jcan.position.set(-0.56, 1.36, -hl + 0.02); chassis.add(jcan);

      // 7. VARIANT-SPECIFIC HERO ROOF SYSTEMS
      if (vehicleId === "komodo_std") {
        // STANDARD APC: WORKING 360° ROTATING & ELEVATING 12.7mm SMB-2 HMG CUPOLA!
        btrTurretPivot = new THREE.Group();
        btrTurretPivot.position.set(0, roofY, -0.22);
        chassis.add(btrTurretPivot);

        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 0.20, 8), matArmorDk);
        ring.position.set(0, 0.10, 0); btrTurretPivot.add(ring);
        // 3-panel angled gunner shield rotating with cupola
        const shCenter = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.58, 0.07), matCamo);
        shCenter.position.set(0, 0.44, 0.48); shCenter.rotation.x = -0.14; btrTurretPivot.add(shCenter);
        const shGlass = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.09), matGlass);
        shGlass.position.set(0, 0.54, 0.47); shGlass.rotation.x = -0.14; btrTurretPivot.add(shGlass);
        for (const sx of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.065), matCamo);
          wing.position.set(sx * 0.48, 0.42, 0.28); wing.rotation.y = -sx * 0.68; btrTurretPivot.add(wing);
        }
        const hatchLid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 8), matArmorDk);
        hatchLid.position.set(0, 0.52, -0.52); hatchLid.rotation.x = 1.35; btrTurretPivot.add(hatchLid);

        // Elevating Pindad SMB-2 / M2HB 12.7mm Heavy Machine Gun (Glows cherry-red on sustained fire!)
        btrGunGroup = new THREE.Group();
        btrGunGroup.visible = true;
        btrGunGroup.position.set(0, 0.54, 0.54);
        btrTurretPivot.add(btrGunGroup);

        const hmgRec = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.72), matArmorDk);
        hmgRec.position.set(0, 0, 0.06); btrGunGroup.add(hmgRec);
        const hmgJkt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.48, 10), matArmorDk);
        hmgJkt.rotation.x = Math.PI / 2; hmgJkt.position.set(0, 0.02, 0.62); btrGunGroup.add(hmgJkt);
        matAutoBarrelHot = matSteel.clone();
        const hmgBar = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.040, 1.38, 10), matAutoBarrelHot);
        hmgBar.rotation.x = Math.PI / 2; hmgBar.position.set(0, 0.02, 1.24); hmgBar.castShadow = true; btrGunGroup.add(hmgBar);
        const hmgFlashHider = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.18, 8), matArmorDk);
        hmgFlashHider.rotation.x = Math.PI / 2; hmgFlashHider.position.set(0, 0.02, 1.98); btrGunGroup.add(hmgFlashHider);
        const ammoCan = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.30), matArmorMd);
        ammoCan.position.set(-0.20, -0.04, 0.02); btrGunGroup.add(ammoCan);
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.14), matBrass);
        belt.position.set(-0.11, 0.02, 0.02); btrGunGroup.add(belt);

        btrMuzzleTip = new THREE.Object3D();
        btrMuzzleTip.position.set(0, 0.02, 2.08);
        btrGunGroup.add(btrMuzzleTip);

        btrMuzzleFlash = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, 0.98, 7),
          new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.94 })
        );
        btrMuzzleFlash.rotation.x = Math.PI / 2; btrMuzzleFlash.position.set(0, 0.02, 2.52); btrMuzzleFlash.visible = false;
        btrGunGroup.add(btrMuzzleFlash);

        const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.020, 2.2, 5), matArmorDk);
        whip.position.set(-0.80, roofY + 1.10, -2.18); chassis.add(whip);
      } else if (vehicleId === "komodo_recon") {
        // RECONNAISSANCE: 3-Stage Telescoping Thermal/EO Surveillance Mast + SATCOM Radome + Roof Rack + Camo Roll!
        const mastHousing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.62), matArmorDk);
        mastHousing.position.set(0, roofY + 0.18, -1.32); chassis.add(mastHousing);
        const stg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.78, 12), matArmorMd);
        stg1.position.set(0, roofY + 0.72, -1.32); chassis.add(stg1);
        const stg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.85, 12), matSteel);
        stg2.position.set(0, roofY + 1.45, -1.32); chassis.add(stg2);
        // Articulated Twin-Sensor Pan/Tilt EO/FLIR/LRF Gimbal Head
        const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.32), matArmorDk);
        yoke.position.set(0, roofY + 1.92, -1.32); chassis.add(yoke);
        const eoPod = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.38, 0.48), matArmorDk);
        eoPod.position.set(0, roofY + 2.15, -1.32); eoPod.castShadow = true; chassis.add(eoPod);
        const flirLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), matGoldOpt);
        flirLens.rotation.x = Math.PI / 2; flirLens.position.set(-0.16, roofY + 2.16, -1.07); chassis.add(flirLens);
        const dayLens = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 12), matLens);
        dayLens.rotation.x = Math.PI / 2; dayLens.position.set(0.16, roofY + 2.16, -1.07); chassis.add(dayLens);
        // Armored SATCOM Dome + Rolled Jungle Camo Net + Twin 2.6m Spring-Base Whip Antennas
        const satDome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), matArmorMd);
        satDome.scale.set(1.0, 0.48, 1.0); satDome.position.set(0, roofY + 0.12, -0.10); chassis.add(satDome);
        const netRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.45, 10), matNet);
        netRoll.rotation.z = Math.PI / 2; netRoll.position.set(0, roofY + 0.18, 0.42); chassis.add(netRoll);
        for (const ax of [-0.82, 0.82]) {
          const springB = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.18, 8), matSteel);
          springB.position.set(ax, roofY + 0.09, -2.18); chassis.add(springB);
          const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 2.6, 5), matArmorDk);
          whip.position.set(ax, roofY + 1.42, -2.18); chassis.add(whip);
        }
      } else if (vehicleId === "komodo_turret") {
        // TURRETED VARIANT: Faceted Polyhedral John Cockerill CPWS Gen 2 (30mm Autocannon Stealth Turret!)
        btrTurretPivot = new THREE.Group();
        btrTurretPivot.position.set(0, roofY, -0.32);
        chassis.add(btrTurretPivot);

        const tRing = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.12, 16), matArmorDk);
        tRing.position.y = 0.06; btrTurretPivot.add(tRing);

        // 16-vertex faceted low-profile CPWS armored turret shroud
        const cpVerts = [
          [-0.44, 0.10,  0.88], [ 0.44, 0.10,  0.88],
          [-0.76, 0.10,  0.22], [ 0.76, 0.10,  0.22],
          [-0.74, 0.10, -0.82], [ 0.74, 0.10, -0.82],
          [-0.56, 0.10, -1.04], [ 0.56, 0.10, -1.04],
          [-0.36, 0.58,  0.66], [ 0.36, 0.58,  0.66],
          [-0.58, 0.62,  0.14], [ 0.58, 0.62,  0.14],
          [-0.56, 0.62, -0.74], [ 0.56, 0.62, -0.74],
          [-0.42, 0.58, -0.94], [ 0.42, 0.58, -0.94]
        ];
        const cpFaces = [
          [0,1,9,8], [0,8,10,2], [1,3,11,9],
          [2,10,12,4], [3,5,13,11], [4,12,14,6], [5,7,15,13], [6,14,15,7],
          [8,9,11,10], [10,11,13,12], [12,13,15,14]
        ];
        btrTurretPivot.add(this._buildFacetedMesh(cpVerts, cpFaces, matCamo, 0.40));

        // 360° Panoramic Optronic Thermal Sight + Twin 4-Tube 76mm Smoke Dischargers
        const sPod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.36), matArmorDk);
        sPod.position.set(0.42, 0.76, 0.16); btrTurretPivot.add(sPod);
        const sLens = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.06), matLens);
        sLens.position.set(0.42, 0.76, 0.35); btrTurretPivot.add(sLens);
        for (const sx of [-1, 1]) {
          for (let tb = 0; tb < 3; tb++) {
            const smk = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.34, 6), matArmorDk);
            smk.rotation.x = Math.PI / 2 - 0.42; smk.rotation.z = sx * (0.18 + tb * 0.12);
            smk.position.set(sx * (0.64 + tb * 0.04), 0.42 + tb * 0.05, 0.34 - tb * 0.08);
            btrTurretPivot.add(smk);
          }
        }

        btrGunGroup = new THREE.Group();
        btrGunGroup.visible = true;
        btrGunGroup.position.set(0, 0.38, 0.80);
        btrTurretPivot.add(btrGunGroup);

        const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.56), matArmorDk);
        btrGunGroup.add(mantlet);
        const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.88), matArmorMd);
        cradle.position.set(0, 0.02, 0.58); btrGunGroup.add(cradle);
        // Boldly protruding 30mm M230LF / Bushmaster Autocannon Barrel (Glows cherry-red -> orange-red on fire!)
        matAutoBarrelHot = matSteel.clone();
        const barrel30 = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.078, 2.90, 14), matAutoBarrelHot);
        barrel30.rotation.x = Math.PI / 2; barrel30.position.set(0, 0.02, 1.70); barrel30.castShadow = true; btrGunGroup.add(barrel30);
        for (let r = 0; r < 5; r++) {
          const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, 0.06, 12), matArmorDk);
          rib.rotation.x = Math.PI / 2; rib.position.set(0, 0.02, 1.04 + r * 0.22); btrGunGroup.add(rib);
        }
        const mBrake = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.40), matAutoBarrelHot);
        mBrake.position.set(0, 0.02, 3.24); mBrake.castShadow = true; btrGunGroup.add(mBrake);
        // Coaxial 7.62mm barrel poking beside the 30mm cannon
        const coaxBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.92, 6), matSteel);
        coaxBar.rotation.x = Math.PI / 2; coaxBar.position.set(-0.20, 0.02, 0.72); btrGunGroup.add(coaxBar);

        btrMuzzleTip = new THREE.Object3D();
        btrMuzzleTip.position.set(0, 0.02, 3.46);
        btrGunGroup.add(btrMuzzleTip);

        btrMuzzleFlash = new THREE.Mesh(
          new THREE.ConeGeometry(0.32, 1.35, 7),
          new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95 })
        );
        btrMuzzleFlash.rotation.x = Math.PI / 2; btrMuzzleFlash.position.set(0, 0.02, 4.05); btrMuzzleFlash.visible = false;
        btrGunGroup.add(btrMuzzleFlash);
      }

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addMirrors(chassis, hw + 0.04, 1.72, 1.12, matArmorDk, matRubber, 0.26);
    }

    // ========================================================================
    // v15.1.4 MUSEUM-GRADE PT PINDAD HARIMAU (KAPLAN MT) — 31.5t MEDIUM TANK!
    // Exact IRL Dimensions:
    //   • Hull: 6.95m (7.0m) L × 3.20m W (3.32m w/ modular STANAG composite skirts)
    //   • Height: 2.46m Turret Roof | 2.90m Peak Hunter-Killer Optic | 9.11m w/ 105mm Gun!
    //   • 24-Vertex Faceted Cockerill 3105 Turret, 105mm Gun w/ Slotted Muzzle Brake,
    //     TNI-AD Woodland Camo + Merah-Putih Insignia, Flexing 12-Roadwheel Tracks!
    // ========================================================================
    else if (vehicleId === "harimau") {
      plateText = "HARIMAU"; roundHL = false; hlY = 1.24; hlZ = 3.44; hlSpread = 1.18;

      // 1. PROCEDURAL TNI-AD KAVALERI TROPICAL CAMO + HARIMAU INSIGNIA TEXTURES!
      const makeHarimauTex = (mode = "hull") => {
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#3f4f33"; ctx.fillRect(0, 0, 512, 256);
        const polys = [
          { col: "#222e1d", pts: [[0,0],[155,0],[115,120],[0,105]] },
          { col: "#57462f", pts: [[135,0],[305,0],[265,105],[125,95]] },
          { col: "#192018", pts: [[285,0],[445,0],[405,125],[270,110]] },
          { col: "#4c5f3d", pts: [[415,0],[512,0],[512,145],[385,115]] },
          { col: "#53422b", pts: [[20,115],[195,100],[180,256],[0,256]] },
          { col: "#253320", pts: [[175,105],[360,95],[350,256],[165,256]] },
          { col: "#1a2119", pts: [[340,105],[512,90],[512,256],[335,256]] },
          { col: "#64764e", pts: [[88,38],[192,54],[155,148],[68,128]] },
          { col: "#2d3c26", pts: [[305,40],[430,30],[410,140],[295,125]] }
        ];
        for (const p of polys) {
          ctx.fillStyle = p.col; ctx.beginPath();
          ctx.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let k = 1; k < p.pts.length; k++) ctx.lineTo(p.pts[k][0], p.pts[k][1]);
          ctx.closePath(); ctx.fill();
        }
        // Armor plate weld seams & hex bolt fasteners
        ctx.strokeStyle = "rgba(10, 14, 10, 0.45)"; ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, 504, 248);
        ctx.fillStyle = "rgba(15, 18, 15, 0.62)";
        for (let bx = 18; bx < 500; bx += 32) {
          ctx.fillRect(bx, 12, 5, 5); ctx.fillRect(bx, 238, 5, 5);
        }
        if (mode === "skirt") {
          // Tropikan Merah-Putih Tactical Flag + HARIMAU KAVALERI Stencil + Yellow Chevron!
          ctx.fillStyle = "#d62828"; ctx.fillRect(34, 78, 76, 26);
          ctx.fillStyle = "#f4f6f8"; ctx.fillRect(34, 104, 76, 26);
          ctx.strokeStyle = "#121512"; ctx.lineWidth = 3; ctx.strokeRect(34, 78, 76, 52);
          ctx.fillStyle = "#f0f4ee"; ctx.font = "900 34px monospace"; ctx.textAlign = "left";
          ctx.fillText("HARIMAU", 128, 112);
          ctx.fillStyle = "#ffd166"; ctx.font = "bold 18px monospace";
          ctx.fillText("TNI-AD • KAPLAN MT 105", 128, 142);
          // Tactical Kavaleri Chevron
          ctx.strokeStyle = "#f2f5f2"; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(415, 145); ctx.lineTo(448, 82); ctx.lineTo(481, 145); ctx.stroke();
        }
        const tex = new THREE.CanvasTexture(cv);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
      };

      const matCamo    = new THREE.MeshStandardMaterial({ map: makeHarimauTex("hull"), color: basePaintColor.clone().lerp(new THREE.Color(0xffffff), 0.74), roughness: 0.76, metalness: 0.18 });
      const matSkirtTx = new THREE.MeshStandardMaterial({ map: makeHarimauTex("skirt"), color: basePaintColor.clone().lerp(new THREE.Color(0xffffff), 0.78), roughness: 0.74, metalness: 0.20 });
      const matArmorDk = new THREE.MeshStandardMaterial({ color: 0x1f251c, roughness: 0.80, metalness: 0.42 });
      const matArmorMd = new THREE.MeshStandardMaterial({ color: 0x333f2b, roughness: 0.74, metalness: 0.26 });
      const matSteel   = new THREE.MeshStandardMaterial({ color: 0x424a52, roughness: 0.42, metalness: 0.78 });
      const matTrack   = new THREE.MeshStandardMaterial({ color: 0x191c1f, roughness: 0.90, metalness: 0.40 });
      const matGrouser = new THREE.MeshStandardMaterial({ color: 0x4a5158, roughness: 0.58, metalness: 0.76 });
      const matLens    = new THREE.MeshStandardMaterial({ color: 0x183c52, emissive: 0x0b4b69, emissiveIntensity: 0.68, roughness: 0.12, metalness: 0.82 });
      const matGoldOpt = new THREE.MeshStandardMaterial({ color: 0xd99b26, emissive: 0x623b04, emissiveIntensity: 0.48, roughness: 0.12, metalness: 0.85 });
      const matRedShk  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.48, metalness: 0.45 });
      const matNet     = new THREE.MeshStandardMaterial({ color: 0x364a2a, roughness: 0.96 });

      if (!chassis.userData.extraShellMats) chassis.userData.extraShellMats = [];
      chassis.userData.extraShellMats.push(matCamo, matSkirtTx, matArmorDk, matArmorMd, matSteel, matRubber);

      // 2. SLEEK MODERN 6.95m WEDGE COMPOSITE HULL (Faceted Polyhedral Lower V-Hull + Deeply Sloped Upper Glacis!)
      const hullVerts = [
        // Lower V-hull mine-resistant belly (y = 0.62)
        [-1.08, 0.62,  2.76], [ 1.08, 0.62,  2.76],
        [-1.08, 0.62, -3.26], [ 1.08, 0.62, -3.26],
        // Mid nose peak & hull chines (y = 1.12 front -> 1.18 rear)
        [-1.16, 1.12,  3.48], [ 1.16, 1.12,  3.48],
        [-1.22, 1.16, -3.47], [ 1.22, 1.16, -3.47],
        // Hull upper glacis deck & engine deck (y = 1.54)
        [-1.18, 1.54,  2.05], [ 1.18, 1.54,  2.05],
        [-1.20, 1.56, -3.12], [ 1.20, 1.56, -3.12]
      ];
      const hullFaces = [
        [0,1,5,4], [4,5,9,8],           // Lower glacis & deeply sloped 72-deg upper glacis
        [8,9,11,10],                    // Flat upper hull & Cat C13 rear deck
        [2,3,7,6], [6,7,11,10],         // Rear engine bulkhead
        [0,4,6,2], [4,8,10,6],          // Left hull cheek
        [1,3,7,5], [5,7,11,9],          // Right hull cheek
        [0,2,3,1]                       // Belly plate
      ];
      chassis.add(this._buildFacetedMesh(hullVerts, hullFaces, matCamo, 0.24));

      // Central Recessed Driver's Armored Station (3 Angled Periscope Vision Blocks + Hinged Hatch!)
      const drvPod = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.62), matArmorDk);
      drvPod.position.set(0, 1.55, 2.34); chassis.add(drvPod);
      for (const [px, ry] of [[-0.20, -0.34], [0, 0], [0.20, 0.34]]) {
        const peri = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.12), matArmorDk);
        peri.position.set(px, 1.64, 2.58 - Math.abs(px) * 0.22); peri.rotation.y = ry; chassis.add(peri);
        const pGl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.04), matLens);
        pGl.position.set(px, 1.64, 2.64 - Math.abs(px) * 0.22); pGl.rotation.y = ry; chassis.add(pGl);
      }
      // Bolted Spare Track Links on Upper Glacis + Front Crimson Tow Shackles + Armored Headlight Brush Guards!
      for (let st = 0; st < 4; st++) {
        const link = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.16), matTrack);
        link.position.set(-0.62 + st * 0.42, 1.24, 3.16); link.rotation.x = 0.28; chassis.add(link);
      }
      for (const sx of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 6, 10), matRedShk);
        sh.position.set(sx * 0.86, 1.06, 3.49); chassis.add(sh);
        // Armored LED Headlight Pod w/ protective cage on front sponsons
        const hlPod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.24), matArmorDk);
        hlPod.position.set(sx * 1.18, 1.32, 3.24); chassis.add(hlPod);
        // Wide Armored Track Sponsons & 7-Segment Modular Bolted STANAG Level 4/5 Side Composite Skirts (3.20-3.32m W!)
        const spons = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.20, 6.82), matCamo);
        spons.position.set(sx * 1.36, 1.46, 0.0); spons.castShadow = true; chassis.add(spons);
        // Continuous angled upper skirt bevel + 7 distinct bolted composite armor modules + lower rubber dust flaps!
        for (let p = 0; p < 7; p++) {
          const pz = 2.86 - p * 0.96;
          const mod = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.91), matCamo);
          mod.position.set(sx * 1.58, 1.18, pz); mod.castShadow = true; chassis.add(mod);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.91), matArmorMd);
          cap.position.set(sx * 1.54, 1.44, pz); cap.rotation.z = sx * 0.34; chassis.add(cap);
          const flap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.88), matRubber);
          flap.position.set(sx * 1.62, 0.84, pz); chassis.add(flap);
        }
        // Crisp TNI-AD HARIMAU Merah-Putih Insignia Plate mounted cleanly along mid side skirts!
        const skPl = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.44), matSkirtTx);
        skPl.position.set(sx * 1.68, 1.18, 0.0);
        skPl.rotation.y = sx * Math.PI * 0.5;
        chassis.add(skPl);
        // Front & Rear Armored Mudguards + Coiled Steel Tow Cable on rear fender
        const fMud = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.34, 0.12), matArmorDk);
        fMud.position.set(sx * 1.36, 1.24, 3.44); fMud.rotation.x = 0.32; chassis.add(fMud);
        const rBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 1.24), matArmorMd);
        rBox.position.set(sx * 1.36, 1.72, -2.52); chassis.add(rBox);
      }

      // 3. REAR CATERPILLAR C13 (711 HP) POWERPACK DECK (Dual Cooling Fan Grilles + Exhaust Louvers!)
      const deckBase = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.08, 2.20), matArmorDk);
      deckBase.position.set(0, 1.59, -2.02); chassis.add(deckBase);
      for (const fx of [-0.56, 0.56]) {
        const fanRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.09, 16), matSteel);
        fanRing.position.set(fx, 1.63, -2.42); chassis.add(fanRing);
        const fanCore = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.10, 14), matArmorDk);
        fanCore.position.set(fx, 1.635, -2.42); chassis.add(fanCore);
      }
      for (let g = 0; g < 6; g++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.035, 0.10), matSteel);
        slat.position.set(0, 1.645, -1.06 - g * 0.18); chassis.add(slat);
      }
      const rExhGrille = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 0.18), matArmorDk);
      rExhGrille.position.set(0, 1.28, -3.48); chassis.add(rExhGrille);

      // 4. REAL FLEXING 12-ROADWHEEL TORSION-BAR CLOSED TRACK SYSTEM!
      const idlerGeo  = new THREE.CylinderGeometry(0.36, 0.36, 0.52, 14); idlerGeo.rotateZ(Math.PI / 2);
      const sprockGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.54, 14); sprockGeo.rotateZ(Math.PI / 2);
      const rollerGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.48, 10); rollerGeo.rotateZ(Math.PI / 2);
      const trackIdlers = [], trackSprockets = [];
      for (const sx of [-1, 1]) {
        const idl = new THREE.Mesh(idlerGeo, matSteel);
        idl.position.set(sx * 1.36, 0.92, 3.12); chassis.add(idl); trackIdlers.push(idl);
        const spr = new THREE.Mesh(sprockGeo, matSteel);
        spr.position.set(sx * 1.36, 0.94, -3.08); chassis.add(spr); trackSprockets.push(spr);
        for (const rz of [1.65, 0.0, -1.65]) {
          const rol = new THREE.Mesh(rollerGeo, matArmorDk);
          rol.position.set(sx * 1.36, 1.18, rz); chassis.add(rol);
        }
      }
      const makeTrackSide = (sx) => {
        const tx = sx * 1.36;
        const loopSpans = [];
        for (let k = 0; k < 16; k++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 1.0), matTrack);
          seg.castShadow = true; seg.receiveShadow = true;
          root.add(seg);
          loopSpans.push(seg);
        }
        const cleats = [];
        for (let c = 0; c < 36; c++) {
          const cl = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.055, 0.12), matGrouser);
          root.add(cl);
          cleats.push(cl);
        }
        return { sx, tx, loopSpans, cleats };
      };
      trackSys = {
        left: makeTrackSide(-1),
        right: makeTrackSide(1),
        idlers: trackIdlers,
        sprockets: trackSprockets
      };

      // 5. ICONIC 24-VERTEX FACETED POLYHEDRAL COCKERILL 3105 TURRET!
      // Hull deck = 1.56m + Turret roof = +0.90m => Exact 2.46m turret roof height!
      tankTurretPivot = new THREE.Group();
      tankTurretPivot.position.set(0, 1.56, 0.14);
      chassis.add(tankTurretPivot);

      const turRing = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.22, 0.12, 20), matArmorDk);
      turRing.position.set(0, 0.05, 0.02); tankTurretPivot.add(turRing);

      const c3105Verts = [
        // Bottom Perimeter (y = 0.10) — Sharp undercut arrowhead cheeks & cantilevered bustle!
        [-0.50, 0.10,  1.66], [ 0.50, 0.10,  1.66],
        [-1.18, 0.10,  0.62], [ 1.18, 0.10,  0.62],
        [-1.16, 0.10, -1.06], [ 1.16, 0.10, -1.06],
        [-0.96, 0.24, -2.42], [ 0.96, 0.24, -2.42],
        // Widest Stealth Belt Chine (y = 0.48)
        [-0.48, 0.48,  1.96], [ 0.48, 0.48,  1.96],
        [-1.34, 0.50,  0.70], [ 1.34, 0.50,  0.70],
        [-1.30, 0.52, -1.08], [ 1.30, 0.52, -1.08],
        [-1.08, 0.54, -2.54], [ 1.08, 0.54, -2.54],
        // Sloped-Inward Modern Turret Roof Perimeter (y = 0.88 -> 2.44m exact roof height!)
        [-0.44, 0.84,  1.42], [ 0.44, 0.84,  1.42],
        [-1.06, 0.88,  0.54], [ 1.06, 0.88,  0.54],
        [-1.04, 0.90, -1.04], [ 1.04, 0.90, -1.04],
        [-0.92, 0.90, -2.44], [ 0.92, 0.90, -2.44]
      ];
      const c3105Faces = [
        [0,1,9,8], [8,9,17,16],
        [0,8,10,2], [8,16,18,10], [1,3,11,9], [9,11,19,17],
        [2,10,12,4], [10,18,20,12], [3,5,13,11], [11,13,21,19],
        [4,12,14,6], [12,20,22,14], [5,7,15,13], [13,15,23,21],
        [6,14,15,7], [14,22,23,15],
        [16,17,19,18], [18,19,21,20], [20,21,23,22],
        [0,2,3,1], [2,4,5,3], [4,6,7,5]
      ];
      tankTurretPivot.add(this._buildFacetedMesh(c3105Verts, c3105Faces, matCamo, 0.30));

      // Modular Turret Cheek Appliqué Armor, Twin 4-Tube 76mm Smoke Launchers, LWR/PULAT Pods & Bustle Basket!
      for (const sx of [-1, 1]) {
        const chMod = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.40, 1.18), matArmorMd);
        chMod.position.set(sx * 0.98, 0.56, 1.26); chMod.rotation.y = sx * 0.58; chMod.rotation.z = -sx * 0.28; chMod.castShadow = true;
        tankTurretPivot.add(chMod);
        // 4 individual angled 76mm smoke grenade dispenser tubes per cheek!
        for (let tb = 0; tb < 4; tb++) {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.38, 8), matArmorDk);
          tube.rotation.x = Math.PI / 2 - 0.44; tube.rotation.z = sx * (0.20 + tb * 0.11);
          tube.position.set(sx * (1.28 + tb * 0.03), 0.56 + (tb % 2) * 0.09, 0.62 - tb * 0.09);
          tankTurretPivot.add(tube);
        }
        // ASELSAN PULAT-style APS launcher box + corner Laser Warning Receiver (LWR)
        const pulat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.34), matArmorDk);
        pulat.position.set(sx * 1.24, 0.52, -1.65); pulat.rotation.y = -sx * 0.18; tankTurretPivot.add(pulat);
        const lwr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.16), matSteel);
        lwr.position.set(sx * 0.88, 0.95, 0.44); tankTurretPivot.add(lwr);
      }

      // 12-Round Bustle Autoloader Roof Blow-Out Panels + Tubular Steel Rear Stowage Basket + Rolled Camo Tarp!
      for (const bx of [-0.42, 0.42]) {
        const bo = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.18), matArmorDk);
        bo.position.set(bx, 0.92, -1.72); tankTurretPivot.add(bo);
      }
      const bFloor = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.62), matArmorDk);
      bFloor.position.set(0, 0.42, -2.86); tankTurretPivot.add(bFloor);
      const bBack = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.42, 0.06), matSteel);
      bBack.position.set(0, 0.63, -3.16); tankTurretPivot.add(bBack);
      for (const bx of [-0.96, 0.96]) {
        const bSide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.62), matSteel);
        bSide.position.set(bx, 0.63, -2.86); tankTurretPivot.add(bSide);
      }
      const tarpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.56, 10), matNet);
      tarpRoll.rotation.z = Math.PI / 2; tarpRoll.position.set(0, 0.62, -2.86); tankTurretPivot.add(tarpRoll);

      // Commander's Hunter-Killer Panoramic Thermal Sight (Reaches exact 2.90m overall tank height!)
      const hkPed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.24, 12), matArmorDk);
      hkPed.position.set(-0.56, 1.00, 0.24); tankTurretPivot.add(hkPed);
      const hkGimbal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.34), matArmorDk);
      hkGimbal.position.set(-0.56, 1.22, 0.24); hkGimbal.castShadow = true; tankTurretPivot.add(hkGimbal);
      const hkOpt1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), matGoldOpt);
      hkOpt1.position.set(-0.62, 1.22, 0.42); tankTurretPivot.add(hkOpt1);
      const hkOpt2 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.08), matLens);
      hkOpt2.position.set(-0.49, 1.22, 0.42); tankTurretPivot.add(hkOpt2);

      // Gunner's Armored Primary Thermal Sight Hood + Crew Hatches + Crosswind Met Mast + Twin Whips!
      const gSight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.48), matArmorDk);
      gSight.position.set(0.56, 0.96, 0.74); tankTurretPivot.add(gSight);
      const gLens = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), matLens);
      gLens.position.set(0.56, 0.96, 0.99); tankTurretPivot.add(gLens);
      for (const hx of [-0.52, 0.52]) {
        const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.09, 12), matArmorMd);
        hatch.position.set(hx, 0.94, -0.46); tankTurretPivot.add(hatch);
      }
      const metMast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.56, 6), matSteel);
      metMast.position.set(-0.78, 1.18, -2.26); tankTurretPivot.add(metMast);
      for (const ax of [-0.92, 0.92]) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 2.35, 5), matArmorDk);
        ant.position.set(ax, 2.02, -2.35); tankTurretPivot.add(ant);
      }

      // Independent 2-Axis Roof 7.62mm MG on Commander Cupola
      matAutoBarrelHot = matSteel.clone();
      p140RwsPivot = new THREE.Group();
      p140RwsPivot.position.set(0.56, 0.94, -0.36);
      tankTurretPivot.add(p140RwsPivot);
      const mgRing = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.10, 12), matArmorDk);
      mgRing.position.y = 0.05; p140RwsPivot.add(mgRing);
      p140RwsGunPitch = new THREE.Group();
      p140RwsGunPitch.position.set(0, 0.24, 0.06);
      p140RwsPivot.add(p140RwsGunPitch);
      const mgRec = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.48), matArmorDk);
      p140RwsGunPitch.add(mgRec);
      const mgAmmo = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.24), matArmorMd);
      mgAmmo.position.set(0.15, -0.02, 0.02); p140RwsGunPitch.add(mgAmmo);
      const mgBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.030, 1.25, 8), matAutoBarrelHot);
      mgBar.rotation.x = Math.PI / 2; mgBar.position.set(0, 0.02, 0.85); p140RwsGunPitch.add(mgBar);
      p140RwsMuzzleTip = new THREE.Object3D(); p140RwsMuzzleTip.position.set(0, 0.02, 1.52); p140RwsGunPitch.add(p140RwsMuzzleTip);
      tankCoaxFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.75, 7),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
      );
      tankCoaxFlash.rotation.x = Math.PI / 2; tankCoaxFlash.position.set(0, 0.02, 1.92); tankCoaxFlash.visible = false;
      p140RwsGunPitch.add(tankCoaxFlash);

      // 6. COCKERILL 105mm HIGH-PRESSURE RIFLED CANNON (Exact 9.11m total vehicle length!)
      tankGunPitch = new THREE.Group();
      tankGunPitch.position.set(0, 0.46, 1.56);
      tankTurretPivot.add(tankGunPitch);

      const mant = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 0.68), matArmorDk);
      tankGunPitch.add(mant);
      // Coaxial 7.62mm barrel port right beside the main gun mantlet
      const coaxPort = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.55, 6), matSteel);
      coaxPort.rotation.x = Math.PI / 2; coaxPort.position.set(-0.30, 0.02, 0.45); tankGunPitch.add(coaxPort);

      tankBarrelSlide = new THREE.Group();
      tankGunPitch.add(tankBarrelSlide);
      // Thermal Shroud Sleeve + Clamping Bands
      const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.132, 2.15, 16), matCamo);
      bBase.rotation.x = Math.PI / 2; bBase.position.z = 1.08; bBase.castShadow = true; tankBarrelSlide.add(bBase);
      for (const cz of [0.65, 1.45, 3.05, 3.85]) {
        const clmp = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.07, 14), matArmorDk);
        clmp.rotation.x = Math.PI / 2; clmp.position.z = cz; tankBarrelSlide.add(clmp);
      }
      // Eccentric Cylindrical Bore Evacuator (Fume Extractor)
      const bEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.64, 16), matArmorMd);
      bEvac.rotation.x = Math.PI / 2; bEvac.position.set(0, 0.015, 2.42); bEvac.castShadow = true; tankBarrelSlide.add(bEvac);
      // Forward Thermal-Sleeved Rifled Tube (Glows cherry-red on repeated fire!)
      matMainBarrelHot = matSteel.clone();
      const bTip = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.098, 2.25, 16), matMainBarrelHot);
      bTip.rotation.x = Math.PI / 2; bTip.position.z = 3.82; bTip.castShadow = true; tankBarrelSlide.add(bTip);
      // Muzzle Reference Sensor (MRS) Collimator + Iconic Multi-Baffle Slotted Rectangular Muzzle Brake!
      const mrs = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.08), matArmorDk);
      mrs.position.set(0, 0.11, 4.78); tankBarrelSlide.add(mrs);
      const mBrakeCore = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.64), matArmorDk);
      mBrakeCore.position.set(0, 0, 5.22); mBrakeCore.castShadow = true; tankBarrelSlide.add(mBrakeCore);
      for (const bz of [5.04, 5.22, 5.40]) {
        const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.07), matSteel);
        baffle.position.set(0, 0, bz); tankBarrelSlide.add(baffle);
      }

      tankMainFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.80, 3.1, 9),
        new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.94 })
      );
      tankMainFlash.rotation.x = Math.PI / 2; tankMainFlash.position.z = 6.95; tankMainFlash.visible = false;
      tankBarrelSlide.add(tankMainFlash);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
    } else if (vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12") {
      // TOROFERRO TEMPESTA V10 & APOCALISSE V12 — CENTERPIECE EXTRUDED WEDGE HYPERCARS WITH HOLLOW SEE-THROUGH CABIN!
      const isV12 = (vehicleId === "toroferro_v12");
      plateText = isV12 ? "APC-V12" : "TMP-V10";
      roundHL = false;
      const w = spec.bodyWidth;
      const hw = w * 0.5;
      const fZ = isV12 ? 2.38 : 2.24;
      const rZ = isV12 ? -2.38 : -2.24;
      hlY = 0.64; hlZ = fZ - 0.04; hlSpread = isV12 ? 0.76 : 0.72;

      const matAccent = new THREE.MeshStandardMaterial({ color: isV12 ? 0xd4af37 : 0xff4500, roughness: 0.30, metalness: 0.35 });
      const matSmoked = new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.24, metalness: 0.58 });
      const matDrl    = new THREE.MeshBasicMaterial({ color: 0xf4faff });
      const matEngGlow = new THREE.MeshStandardMaterial({
        color: isV12 ? 0xd4af37 : 0xd91e26,
        emissive: isV12 ? 0x4d3400 : 0x440808,
        emissiveIntensity: 0.40,
        roughness: 0.32, metalness: 0.75
      });

      // 1. Sculpted Angular Wedge Side Profile with Recessed Wheel Arches & Hollow Cabin Cutout!
      const s = new THREE.Shape();
      this._traceBottomWithWheelArches(s, rZ + 0.04, fZ - 0.04, 0.30, spec, (cockpitCfg ? cockpitCfg.beltY - 0.05 : 0.83));
      s.lineTo(fZ + 0.08, 0.42);                                      // Razor splitter nose tip
      s.quadraticCurveTo(fZ + 0.02, 0.62, fZ - 0.14, 0.73);           // Low wedge front hood
      s.lineTo(isV12 ? 0.96 : 0.88, 0.88);                            // Base of steeply raked windshield
      s.lineTo(isV12 ? 0.22 : 0.16, 1.34);                            // Fighter-jet A-pillar apex
      s.lineTo(isV12 ? -0.64 : -0.62, 1.33);                          // Low sculpted roof
      s.lineTo(isV12 ? -1.86 : -1.76, 0.98);                          // Sweeping fastback rear engine deck
      s.lineTo(rZ - 0.02, 0.93);                                      // Sharp Kammback tail lip
      s.lineTo(rZ - 0.08, 0.38);                                      // Rear diffuser cutout
      s.closePath();
      chassis.add(this._extrudeSideProfile(s, w - 0.05, matPaint, 0.045, 0.055, cockpitCfg, matCarbon));

      // 2. Sculpted Shoulder Haunches, Side Air Scoops, Carbon Skirts & Front Y-DRL Pods
      for (const sx of [-1, 1]) {
        // Rear muscular widebody haunch shoulder (strictly above rear wheel arch)
        const rHaunch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, isV12 ? 1.52 : 1.38), matPaint);
        rHaunch.position.set(sx * (hw - 0.01), 0.89, isV12 ? -1.26 : -1.20); chassis.add(rHaunch);
        // Massive Hexagonal Side Radiator Air Scoop behind doors
        const scoopOuter = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, isV12 ? 0.84 : 0.72), matCarbon);
        scoopOuter.position.set(sx * (hw + 0.01), 0.62, isV12 ? -0.68 : -0.62); chassis.add(scoopOuter);
        const scoopVane = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, isV12 ? 0.78 : 0.66), matPaint);
        scoopVane.position.set(sx * (hw + 0.015), 0.62, isV12 ? -0.68 : -0.62); chassis.add(scoopVane);
        // Carbon Aero Side Skirt + Pinstripe
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.075, isV12 ? 2.48 : 2.32), matCarbon);
        skirt.position.set(sx * (hw + 0.01), 0.31, 0.0); chassis.add(skirt);
        const skirtLine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, isV12 ? 2.48 : 2.32), matAccent);
        skirtLine.position.set(sx * (hw + 0.015), 0.285, 0.0); chassis.add(skirtLine);
        // Front Hexagonal Brake Duct + Signature Y-Shaped LED DRL Headlight!
        const fDuct = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.12), matSmoked);
        fDuct.position.set(sx * 0.64, 0.44, fZ - 0.02); chassis.add(fDuct);
        const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.10, 0.44), matSmoked);
        hlHousing.position.set(sx * hlSpread, 0.68, fZ - 0.22); hlHousing.rotation.x = 0.24; chassis.add(hlHousing);
        const drlMain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.05), matDrl);
        drlMain.position.set(sx * hlSpread, 0.66, fZ - 0.03); drlMain.rotation.z = sx * -0.18; chassis.add(drlMain);
        const drlFork = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.030, 0.05), matDrl);
        drlFork.position.set(sx * (hlSpread - 0.10), 0.69, fZ - 0.03); drlFork.rotation.z = sx * 0.36; chassis.add(drlFork);
      }

      // 3. Aggressive Front Carbon Splitter + Central Intake Grille + Toroferro Nose Crest
      const frontLip = new THREE.Mesh(new THREE.BoxGeometry(w * 1.03, 0.07, 0.46), matCarbon);
      frontLip.position.set(0, 0.30, fZ - 0.06); chassis.add(frontLip);
      const lipLine = new THREE.Mesh(new THREE.BoxGeometry(w * 1.04, 0.025, 0.48), matAccent);
      lipLine.position.set(0, 0.275, fZ - 0.05); chassis.add(lipLine);
      const centerGrille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.20, 0.10), matSmoked);
      centerGrille.position.set(0, 0.44, fZ + 0.01); chassis.add(centerGrille);
      const noseCrest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.03), matAccent);
      noseCrest.position.set(0, 0.66, fZ - 0.08); noseCrest.rotation.x = 0.35; chassis.add(noseCrest);

      // 4. Sculpted Front Frunk Hood Panel (animated when hood opens!)
      hoodPivot.position.set(0, 0.87, isV12 ? 0.96 : 0.88); hoodPivot.rotation.x = 0.135;
      const hoodPanel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.05, isV12 ? 1.24 : 1.18), matPaint);
      hoodPanel.position.set(0, 0.01, isV12 ? 0.62 : 0.59); hoodPivot.add(hoodPanel);
      for (const nx of [-0.30, 0.30]) {
        const crease = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, isV12 ? 1.10 : 1.02), matCarbon);
        crease.position.set(nx, 0.035, isV12 ? 0.58 : 0.54); hoodPivot.add(crease);
      }

      // 5. Louvered Rear Engine Bay Showcase (Flush with Fastback Slope — Visible Glowing V10 / V12 Twin Plenums!)
      const deckBase = new THREE.Mesh(new THREE.BoxGeometry(w * 0.54, 0.06, 1.16), matSmoked);
      deckBase.position.set(0, 1.07, isV12 ? -1.24 : -1.18); deckBase.rotation.x = -0.28; chassis.add(deckBase);
      for (const bx of [-0.18, 0.18]) {
        const plenum = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.88), matEngGlow);
        plenum.position.set(bx, 1.11, isV12 ? -1.24 : -1.18); plenum.rotation.x = -0.28; chassis.add(plenum);
      }
      // Carbon Hexagonal Engine Deck Louver Slats (flush with rear glass angle!)
      for (let lv = 0; lv < 4; lv++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.025, 0.10), matCarbon);
        slat.position.set(0, 1.24 - lv * 0.068, (isV12 ? -0.92 : -0.88) - lv * 0.24);
        slat.rotation.x = -0.26; chassis.add(slat);
      }

      // 6. Active Carbon Swan-Neck GT Rear Wing + Massive 6-Strake Diffuser + Central Hex Exhausts
      const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.055, isV12 ? 0.38 : 0.34), matCarbon);
      wingBlade.position.set(0, 1.26, rZ + 0.16); wingBlade.rotation.x = 0.09; wingBlade.castShadow = true; chassis.add(wingBlade);
      for (const sx of [-1, 1]) {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 0.24), matCarbon);
        pylon.position.set(sx * 0.44, 1.08, rZ + 0.22); chassis.add(pylon);
        const endp = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.42), matCarbon);
        endp.position.set(sx * (w * 0.49), 1.25, rZ + 0.16); chassis.add(endp);
        const endpAcc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.43), matAccent);
        endpAcc.position.set(sx * (w * 0.49), 1.15, rZ + 0.16); chassis.add(endpAcc);
      }
      const rearMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.34, 0.10), matSmoked);
      rearMesh.position.set(0, 0.68, rZ - 0.02); chassis.add(rearMesh);
      const rearDiff = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.24, 0.26), matCarbon);
      rearDiff.position.set(0, 0.38, rZ - 0.04); chassis.add(rearDiff);
      const diffLine = new THREE.Mesh(new THREE.BoxGeometry(w * 0.95, 0.025, 0.27), matAccent);
      diffLine.position.set(0, 0.28, rZ - 0.05); chassis.add(diffLine);
      for (const fx of [-0.56, -0.34, -0.12, 0.12, 0.34, 0.56]) {
        const strake = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.20, 0.28), matCarbon);
        strake.position.set(fx, 0.36, rZ - 0.06); chassis.add(strake);
      }

      // 7. Signature Y-Shaped Brake/Taillights (Cleanly proud of rear fascia, connected to matTaillightL / matTaillightR!)
      for (const sx of [-1, 1]) {
        const tMat = sx < 0 ? matTaillightL : matTaillightR;
        const tBezel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.20, 0.06), matSmoked);
        tBezel.position.set(sx * (hw - 0.34), 0.78, rZ - 0.08); chassis.add(tBezel);
        const tBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.062, 0.06), tMat);
        tBar.position.set(sx * (hw - 0.39), 0.78, rZ - 0.11); chassis.add(tBar);
        const tForkU = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.052, 0.06), tMat);
        tForkU.position.set(sx * (hw - 0.18), 0.82, rZ - 0.11); tForkU.rotation.z = sx * 0.42; chassis.add(tForkU);
        const tForkD = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.052, 0.06), tMat);
        tForkD.position.set(sx * (hw - 0.18), 0.74, rZ - 0.11); tForkD.rotation.z = sx * -0.42; chassis.add(tForkD);
      }

      // 8. FULL HOLLOW-CABIN INTERIOR, SEATED DRIVER AVATAR, WHEEL WELLS, FLARES & MIRRORS!
      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.30, (cockpitCfg ? cockpitCfg.beltY - 0.05 : 0.83));
      this._addFenderFlares(chassis, spec.wheels, spec.wheelRadius, matCarbon, 0.10, 0.36);
      this._addMirrors(chassis, w * 0.49, 1.00, isV12 ? 0.48 : 0.42, matCarbon, matPaint, 0.22);
    } else if (vehicleId === "nsx_typer") {
      // ======================================================================
      // DEV-EXCLUSIVE: 1991 HOKURA AXL-R TYPE-R (NA1 HONDA NSX) — EXACT 1:1 REMODEL!
      // Length: 4,420 mm | Width: 1,810 mm | Height: 1,172 mm | Wheelbase: 2,530 mm
      // Multi-section smooth-lofted curved aluminum monocoque, F-16 jet-black canopy,
      // flush curved pop-up headlights, deep mid-engine side intakes, panoramic rear
      // glass hatch revealing transverse 3.0L C30A DOHC VTEC V6, integrated hoop wing
      // & infamous full-width smoked-ruby rear light bar!
      // ======================================================================
      plateText = "AXL-R90";
      roundHL = false;
      const w = spec.bodyWidth; // 1.810 m exact
      hlY = 0.56; hlZ = 1.94; hlSpread = 0.56;

      matPaint.roughness = 0.13;
      matPaint.metalness = 0.30;
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0c0f14, roughness: 0.11, metalness: 0.48 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.86, metalness: 0.10 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matSmokedTail = new THREE.MeshStandardMaterial({ color: 0x3b080e, emissive: 0x180204, emissiveIntensity: 0.25, roughness: 0.10, metalness: 0.56 });
      const matTurnClear  = new THREE.MeshBasicMaterial({ color: 0xf4f8fc });
      const matTurnAmber  = new THREE.MeshBasicMaterial({ color: 0xff9f0a });
      const matFogLens    = new THREE.MeshStandardMaterial({ color: 0xdce8f4, emissive: 0x3a4856, roughness: 0.18, metalness: 0.35 });
      const matCoolant    = new THREE.MeshStandardMaterial({ color: 0xeaf0f2, roughness: 0.45, metalness: 0.05 });
      const matYellowCap  = new THREE.MeshStandardMaterial({ color: 0xf0c419, roughness: 0.40 });
      const matAlum       = new THREE.MeshStandardMaterial({ color: 0xbac3cd, roughness: 0.30, metalness: 0.82 });
      const matRedBadge   = new THREE.MeshStandardMaterial({ color: 0xd91822, roughness: 0.22, metalness: 0.40 });
      // Reflective Blue-Smoked F-16 Canopy Glass (opacity 0.42 < 0.45 -> auto-hides in 1st-person POV!)
      const matNsxGlass   = new THREE.MeshStandardMaterial({
        color: 0x3a88bd, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.66,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matJetBlack, matMatteBlk, matInteriorDk, matSmokedTail
      ];

      // ----------------------------------------------------------------------
      // EXACT 1:1 1991 NA1 NSX PARAMETRIC CURVE FUNCTIONS
      // Length = 4.420m (z = -2.21..+2.21), Width = 1.810m (hw_max = 0.905m)
      // Wheelbase = 2.530m (Front +1.31, Rear -1.22), Standing Roof Height = 1.172m!
      // ----------------------------------------------------------------------
      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const nsxHW = (z) => {
        let hw = 0.875;
        hw += 0.018 * Math.exp(-Math.pow((z - 1.31) / 0.45, 2)); // Front fender swell (~0.893m)
        hw += 0.030 * Math.exp(-Math.pow((z + 1.22) / 0.55, 2)); // Rear haunch max = 0.905m (1,810 mm!)
        hw -= 0.022 * Math.exp(-Math.pow((z + 0.08) / 0.52, 2)); // Sleek concave door waist
        if (z > 1.56) {
          const u = clamp01((z - 1.56) / 0.66);
          hw -= 0.245 * Math.pow(u, 2.1); // Smooth curved wedge nose corner taper
        }
        if (z < -1.62) {
          const u = clamp01((-1.62 - z) / 0.60);
          hw -= 0.140 * Math.pow(u, 2.0); // Sleek long tail corner taper
        }
        return hw;
      };

      const nsxBeltY = (z) => {
        if (z >= 0.72) {
          const u = clamp01((z - 0.72) / (2.21 - 0.72));
          const base = 0.735 - 0.265 * Math.pow(u, 1.32);
          const archBump = 0.036 * Math.exp(-Math.pow((z - 1.31) / 0.42, 2));
          return base + archBump;
        } else if (z >= -1.62) {
          const u = clamp01((0.72 - z) / (0.72 + 1.62));
          return 0.735 + 0.045 * sstep(0.25, 1.0, u);
        } else {
          const u = clamp01((-1.62 - z) / (2.20 - 1.62));
          return 0.780 - 0.032 * Math.pow(u, 1.3);
        }
      };

      const nsxBotY = (z) => {
        let y = 0.115;
        if (z > 1.88) y += 0.030 * sstep(1.88, 2.21, z);
        else if (z < -1.78) y += 0.065 * sstep(-1.78, -2.20, z);
        const df = Math.abs(z - 1.31);
        if (df < 0.355) y = Math.max(y, 0.265 + Math.sqrt(Math.max(0, 0.355 * 0.355 - df * df)));
        const dr = Math.abs(z + 1.22);
        if (dr < 0.372) y = Math.max(y, 0.275 + Math.sqrt(Math.max(0, 0.372 * 0.372 - dr * dr)));
        return y;
      };

      const nsxTopInnerX = (z) => {
        if (z > 0.72) {
          const u = clamp01((z - 0.72) / (2.21 - 0.72));
          return 0.68 - 0.16 * Math.pow(u, 1.35);
        } else if (z > -1.62) {
          const u = clamp01((0.72 - z) / (0.72 + 1.62));
          return 0.725 - 0.03 * Math.sin(u * Math.PI);
        } else {
          const u = clamp01((-1.62 - z) / (2.20 - 1.62));
          return 0.73 - 0.08 * Math.pow(u, 1.35);
        }
      };

      // Exact curved hood height helper (shared by hood loft, pop-up headlight lids & nose bridge!)
      const nsxHoodY = (px, wz) => {
        const uZ = clamp01((wz - 0.72) / (2.19 - 0.72));
        const halfW = nsxTopInnerX(wz) + 0.014;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfW)));
        const baseY = nsxBeltY(wz);
        const noseBlend = sstep(0.75, 1.0, uZ);
        const camber = (0.022 * (1 - noseBlend) + 0.012 * noseBlend) * (1 - tx * tx);
        const frontTuck = -0.012 * Math.pow(noseBlend, 1.6);
        return baseY + camber + frontTuck;
      };

      const zStations = [
        -2.20, -2.10, -1.96, -1.80, -1.615,
        -1.592, -1.560, -1.510, -1.440, -1.355, -1.285, -1.220, -1.155, -1.085, -1.000, -0.930, -0.880, -0.848,
        -0.830, -0.72, -0.60, -0.45, -0.25, 0.05, 0.38, 0.72, 0.935,
        0.955, 0.985, 1.035, 1.100, 1.180, 1.245, 1.310, 1.375, 1.440, 1.520, 1.585, 1.635, 1.665,
        1.685, 1.82, 1.96, 2.09, 2.20
      ];

      // ----------------------------------------------------------------------
      // 1. SCULPTED CURVED LEFT & RIGHT NA1 ALUMINUM BODY FLANKS + SIDE AIR INTAKE SCOOPS!
      // ----------------------------------------------------------------------
      const vSteps = 10;
      for (const sx of [-1, 1]) {
        const rings = [];
        for (let zi = 0; zi < zStations.length; zi++) {
          const z = zStations[zi];
          const hw = nsxHW(z);
          const yb = nsxBotY(z);
          const yt = nsxBeltY(z);
          const inX = nsxTopInnerX(z);
          const spanY = Math.max(0.055, yt - yb);
          const inArch = (Math.abs(z - 1.31) < 0.355) || (Math.abs(z + 1.22) < 0.372);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            let px, py;
            if (v <= 0.78) {
              const u = v / 0.78;
              py = yb + spanY * Math.pow(u, 0.96);
              const tuckBot = inArch ? 0.012 : 0.052;
              let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + 0.028 * Math.sin(u * Math.PI) - 0.032 * Math.pow(u, 3.0);
              // Iconic sculpted NA1 mid-engine side air intake recess (z = -0.30 .. -0.78, y = 0.25 .. 0.62)!
              if (z < -0.26 && z > -0.82 && py > 0.24 && py < 0.64) {
                const uScoopZ = sstep(-0.26, -0.68, z) * sstep(-0.82, -0.74, z);
                const uScoopY = Math.sin(clamp01((py - 0.24) / 0.40) * Math.PI);
                xMag -= 0.072 * uScoopZ * uScoopY;
              }
              px = sx * xMag;
            } else {
              const u = (v - 0.78) / 0.22;
              const edgeX = hw - 0.032;
              px = sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.92));
              const popDip = (z > 1.56 && z < 1.98)
                ? 0.022 * Math.sin(clamp01((z - 1.56) / 0.42) * Math.PI) * Math.sin(u * Math.PI)
                : 0;
              py = yt + Math.sin(u * Math.PI) * 0.016 - 0.006 * u - popDip;
            }
            ring.push([px, py, z]);
          }
          rings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rings, matPaint, sx > 0, 1.2, true));

        // Rolled dark inner wheel-arch return lips (staggered 15" front, 16" rear!)
        for (const [az, cy, rArch] of [[1.31, 0.265, 0.355], [-1.22, 0.275, 0.372]]) {
          const archRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1.0 - ai / 18);
            const pz = az + Math.cos(ang) * rArch;
            const py = cy + Math.sin(ang) * rArch;
            const xOut = nsxHW(pz) - 0.012;
            const xIn  = xOut - 0.088;
            archRings.push([[sx * xOut, py, pz], [sx * xIn, py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matJetBlack, sx < 0, 1.0, false));
        }

        // Sleek Recessed NA1 Mid-Engine Side Air Duct (tucked inside curved flank cove like image_06d648.jpg!)
        const scoopIn = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.29, 0.14), matJetBlack);
        scoopIn.position.set(sx * (nsxHW(-0.69) - 0.068), 0.435, -0.69);
        chassis.add(scoopIn);
        const scoopVane = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.022, 0.20), matPaint);
        scoopVane.position.set(sx * (nsxHW(-0.66) - 0.056), 0.435, -0.66);
        chassis.add(scoopVane);

        // Matte-Black Lower Rocker Sill Edge
        const sillBlk = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.036, 1.80), matMatteBlk);
        sillBlk.position.set(sx * 0.835, 0.112, 0.04);
        chassis.add(sillBlk);

        // Front Amber Fender Side Marker + Rear Red Quarter Side Marker
        const fMarker = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.036, 0.105), matTurnAmber);
        fMarker.position.set(sx * (nsxHW(1.76) - 0.008), 0.365, 1.76);
        chassis.add(fMarker);
        const rMarker = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.038, 0.115), matRedBadge);
        rMarker.position.set(sx * (nsxHW(-1.78) - 0.006), 0.395, -1.78);
        chassis.add(rMarker);
      }

      // ----------------------------------------------------------------------
      // 2. SLEEK CURVED NA1 FRONT BUMPER, 3-PORT RADIATOR GRILLE, CLEAR+AMBER TURNS & CHIN LIP
      // ----------------------------------------------------------------------
      {
        const nFX = 18;
        const frontRings = [];
        for (let j = 0; j <= nFX; j++) {
          const tx = -1 + (2 * j) / nFX;
          const xW = tx * 0.655;
          const zNose = 2.210 - 0.115 * (tx * tx);
          const yTop  = 0.473 + 0.012 * (1 - tx * tx);
          const ring = [];
          for (let iy = 0; iy <= 6; iy++) {
            const v = iy / 6;
            const y = 0.155 + v * (yTop - 0.155);
            const bulge = 0.036 * Math.sin(Math.pow(v, 0.82) * Math.PI);
            ring.push([xW, y, zNose + bulge]);
          }
          frontRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(frontRings, matPaint, false, 1.0, true));

        // Matte-Black Wrap-Around NA1 Front Chin Lip Spoiler
        const chinRings = [];
        for (let j = 0; j <= nFX; j++) {
          const tx = -1 + (2 * j) / nFX;
          const xW = tx * 0.785;
          const zTip = 2.215 - 0.215 * (tx * tx);
          chinRings.push([
            [xW, 0.158, zTip - 0.20],
            [xW, 0.155, zTip],
            [xW, 0.115, zTip + 0.008],
            [xW, 0.115, zTip - 0.20]
          ]);
        }
        chassis.add(this._buildSmoothLoft(chinRings, matMatteBlk, true, 1.0, true));
      }

      // Recessed Center Lower Radiator Grille + Horizontal Painted Splitter Bar + Flanking Fog Lamps!
      const centerGrille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.125, 0.055), matJetBlack);
      centerGrille.position.set(0, 0.235, 2.208);
      chassis.add(centerGrille);
      const splitterBar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.026, 0.068), matPaint);
      splitterBar.position.set(0, 0.242, 2.222);
      chassis.add(splitterBar);

      // Iconic Silver-Framed Formula-Red H Nose Crest perched on the curved front nose!
      const hBezel = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.060, 0.012), matChrome);
      hBezel.position.set(0, 0.478, 2.138); hBezel.rotation.x = 0.26; chassis.add(hBezel);
      const hCore = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.048, 0.014), matRedBadge);
      hCore.position.set(0, 0.479, 2.140); hCore.rotation.x = 0.26; chassis.add(hCore);

      for (const sx of [-1, 1]) {
        const tGrp = new THREE.Group();
        tGrp.position.set(sx * 0.485, 0.358, 2.178);
        tGrp.rotation.y = sx * 0.26;
        tGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.052, 0.032), matJetBlack));
        const clr = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.040, 0.036), matTurnClear);
        clr.position.set(sx * -0.045, 0, 0.004); tGrp.add(clr);
        const amb = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.040, 0.036), matBlinker);
        amb.position.set(sx * 0.082, 0, 0.004); tGrp.add(amb);
        chassis.add(tGrp);

        const fogGrp = new THREE.Group();
        fogGrp.position.set(sx * 0.515, 0.228, 2.155);
        fogGrp.rotation.y = sx * 0.24;
        fogGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.095, 0.055), matJetBlack));
        const fogL = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.068, 0.032), matFogLens);
        fogL.position.set(sx * -0.02, 0, 0.018); fogGrp.add(fogL);
        chassis.add(fogGrp);
      }

      // ----------------------------------------------------------------------
      // 3. AUTHENTIC REAR-HINGED PURE-PIVOT POP-UP HEADLIGHTS (ZERO FLOATING, ZERO CLOSED POKE!)
      //    Hinged flush at z = 1.60; rotates smoothly around X (-0.44 rad) so the deep black
      //    side shrouds stay planted inside the fender well while twin projectors aim dead-ahead!
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
        const zHinge = 1.60;
        const yHinge = nsxHoodY(sx * 0.555, zHinge);

        // Deep dark recessed headlamp bay pocket tucked strictly below closed lid
        const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.024, 0.36), matJetBlack);
        bayFloor.position.set(sx * 0.555, nsxHoodY(sx * 0.555, 1.77) - 0.095, 1.77);
        bayFloor.rotation.x = 0.24;
        chassis.add(bayFloor);

        const popPivot = new THREE.Group();
        popPivot.position.set(sx * 0.555, yHinge, zHinge);
        popPivot.userData.baseY = yHinge;
        popPivot.userData.purePivot = true;
        popPivot.userData.openAngle = 0.44;

        // 3A. Flush Curved Formula-Red Top Lid (matches exact nsxHoodY contour 100% seamlessly when closed!)
        const lidRings = [];
        for (let li = 0; li <= 4; li++) {
          const lz = (li / 4) * 0.34;
          const wz = zHinge + lz;
          const ring = [];
          for (let lj = 0; lj <= 4; lj++) {
            const tx = -1 + (2 * lj) / 4;
            const lx = tx * 0.142;
            const wy = nsxHoodY(sx * 0.555 + lx, wz) - yHinge;
            ring.push([lx, wy + 0.004, lz]);
          }
          lidRings.push(ring);
        }
        popPivot.add(this._buildSmoothLoft(lidRings, matPaint, false, 1.0, true));
        popPivot.add(this._buildSmoothLoft(lidRings, matJetBlack, true, 1.0, false));

        // 3B. Deep Enclosed Black Shroud Walls reaching from lid edges straight down (-0.255m at front)
        //     so when pivoted open, the entire housing stays planted inside the fender (ZERO floating!)
        const leftSideRings = [], rightSideRings = [];
        for (let li = 0; li <= 4; li++) {
          const u = li / 4;
          const lz = u * 0.34;
          const pL = lidRings[li][0], pR = lidRings[li][4];
          const botY = -0.155 - 0.100 * u; // deep enough to stay buried below fender at -0.44 rad open!
          leftSideRings.push([pL, [pL[0], botY, lz]]);
          rightSideRings.push([pR, [pR[0], botY, lz]]);
        }
        popPivot.add(this._buildSmoothLoft(leftSideRings, matJetBlack, false, 1.0, false));
        popPivot.add(this._buildSmoothLoft(rightSideRings, matJetBlack, true, 1.0, false));

        // 3C. Forward-Aimed Twin Rectangular Projector Faceplate (pre-pitched +0.44 rad to aim straight +Z when open!)
        const lampHead = new THREE.Group();
        lampHead.position.set(0, -0.152, 0.295);
        lampHead.rotation.x = 0.44;
        const faceBack = new THREE.Mesh(new THREE.BoxGeometry(0.278, 0.118, 0.045), matJetBlack);
        lampHead.add(faceBack);
        for (const lx of [-0.064, 0.064]) {
          const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.072, 0.022), matChrome);
          bezel.position.set(lx, 0.006, 0.018); lampHead.add(bezel);
          const proj = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.058, 0.026), sideLensMat);
          proj.position.set(lx, 0.006, 0.022); lampHead.add(proj);
        }
        popPivot.add(lampHead);

        chassis.add(popPivot);
        popupHeadlights.push(popPivot);
      }

      // ----------------------------------------------------------------------
      // 4. STATIONARY SEAMLESS CURVED NA1 FRONT HOOD (ZERO GAP AROUND POP-UP HEADLIGHTS!)
      // ----------------------------------------------------------------------
      {
        // 4A. Rear Wide Hood Deck (z = 0.72 .. 1.605) — full width all the way to the pop-up hinge line!
        const rearHoodRings = [];
        const rHZ = [0.72, 0.94, 1.18, 1.40, 1.54, 1.605];
        const nHX = 12;
        for (let hi = 0; hi < rHZ.length; hi++) {
          const wz = rHZ[hi];
          const halfHoodW = nsxTopInnerX(wz) + 0.068;
          const topRing = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            const px = tx * halfHoodW;
            topRing.push([px, nsxHoodY(px, wz), wz]);
          }
          rearHoodRings.push(topRing);
        }
        chassis.add(this._buildSmoothLoft(rearHoodRings, matPaint, false, 1.0, true));

        // 4B. Center Hood Tongue cleanly filling between left & right pop-up headlights (x = -0.416..+0.416)!
        const frontHoodRings = [];
        const fHZ = [1.595, 1.74, 1.88, 2.02, 2.18];
        for (let hi = 0; hi < fHZ.length; hi++) {
          const wzBase = fHZ[hi];
          const uZ = clamp01((wzBase - 1.595) / (2.18 - 1.595));
          const noseArc = sstep(0.45, 1.0, uZ);
          const halfW = 0.416;
          const topRing = [];
          for (let j = 0; j <= 10; j++) {
            const tx = -1 + (2 * j) / 10;
            const wz = wzBase - 0.045 * (tx * tx) * noseArc;
            const px = tx * halfW;
            const yTop = (hi === fHZ.length - 1)
              ? (0.473 + 0.012 * (1 - tx * tx) + 0.004)
              : nsxHoodY(px, wz);
            topRing.push([px, yTop, wz]);
          }
          frontHoodRings.push(topRing);
        }
        chassis.add(this._buildSmoothLoft(frontHoodRings, matPaint, false, 1.0, true));

        // 4C. Outer Fender Trim Strips beside both pop-up lids (seals outer edge x = 0.694..fender crown!)
        for (const sx of [-1, 1]) {
          const stripRings = [];
          for (const wz of [1.59, 1.72, 1.84, 1.95]) {
            const xIn  = 0.694;
            const xOut = nsxHW(wz) - 0.026;
            stripRings.push([
              [sx * xIn,  nsxHoodY(sx * xIn, wz) - 0.002, wz],
              [sx * xOut, nsxBeltY(wz) - 0.002,           wz]
            ]);
          }
          chassis.add(this._buildSmoothLoft(stripRings, matPaint, sx < 0, 1.0, true));
        }

        // 4D. Smooth Fixed Nose Bridge Ahead of Pop-Ups (overlaps cleanly under lid front!)
        const nbRings = [];
        const nbZ = [1.93, 2.07, 2.21];
        for (let ni = 0; ni < nbZ.length; ni++) {
          const zBase = nbZ[ni];
          const u = ni / (nbZ.length - 1);
          const ring = [];
          for (let j = 0; j <= 14; j++) {
            const tx = -1 + (2 * j) / 14;
            const z = zBase - 0.115 * (tx * tx) * u;
            const px = tx * (ni === nbZ.length - 1 ? 0.655 : (nsxHW(Math.min(2.19, z)) - 0.024));
            const y = (ni === nbZ.length - 1)
              ? (0.473 + 0.012 * (1 - tx * tx))
              : (nsxHoodY(px, Math.min(2.19, z)) - 0.002);
            ring.push([px, y, z]);
          }
          nbRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(nbRings, matPaint, false, 1.0, true));
      }

      // ----------------------------------------------------------------------
      // 5. AUTHENTIC F-16 SMOOTH-ARCHING CANOPY, SWEEPING B-PILLAR SAIL (image_06d648.jpg!)
      //    & OPENING CURVED WRAP-AROUND REAR GLASS ENGINE HATCH ON `hoodPivot`!
      // ----------------------------------------------------------------------
      // Continuous smooth canopy side-profile spine curve from windshield top (z=+0.18) -> rear deck (z=-1.68)!
      const canopyProfileY = (z) => {
        if (z >= -0.52) {
          // Smooth arched dome over cabin: (0.18, 1.078) -> peak (-0.18, 1.106) -> (-0.52, 1.084)
          const u = clamp01((0.18 - z) / 0.70);
          return 1.078 + 0.032 * Math.sin(u * Math.PI) + 0.006 * u;
        }
        // Silky concave-to-convex fastback drop from (-0.52, 1.084) smoothly into rear deck (-1.68, 0.778)!
        const u = clamp01((-0.52 - z) / 1.16);
        return 1.084 + (0.778 - 1.084) * Math.pow(u, 1.12);
      };
      const canopyHalfW = (z) => {
        if (z >= -0.52) {
          const u = clamp01((0.18 - z) / 0.70);
          return 0.585 - 0.015 * u;
        }
        const u = clamp01((-0.52 - z) / 1.16);
        return 0.570 + (0.695 - 0.570) * Math.pow(u, 0.85);
      };

      // 5A. Steeply Raked Curved Wrap-Around Windshield
      {
        const wsRings = [];
        const nWX = 10;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zBase = 0.75 + (0.18 - 0.75) * v;
          const yBase = 0.730 + (1.078 - 0.730) * Math.pow(v, 0.90);
          const halfW = 0.735 + (0.585 - 0.735) * v;
          const bowZ  = 0.088 * (1 - 0.22 * v);
          const ring = [];
          for (let j = 0; j <= nWX; j++) {
            const tx = -1 + (2 * j) / nWX;
            ring.push([tx * halfW, yBase + 0.024 * (1 - tx * tx), zBase + bowZ * (1 - tx * tx)]);
          }
          wsRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matNsxGlass, true, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.038, 0.13), matJetBlack);
        cowl.position.set(0, 0.732, 0.75); chassis.add(cowl);
        // Animated wipers handled cleanly by CockpitBuilder.wiperGroup
      }

      // 5B. Smoothly Arched Glossy Piano-Black F-16 Roof (z = +0.18..-0.54) + Solid Dark Headliner!
      {
        const roofRings = [];
        const headlinerRings = [];
        const rZ = [0.18, 0.04, -0.10, -0.24, -0.38, -0.52];
        const nRX = 10;
        for (let ri = 0; ri < rZ.length; ri++) {
          const z = rZ[ri];
          const halfW = canopyHalfW(z);
          const yEdge = canopyProfileY(z);
          const ring = [];
          const hRing = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const dome = 0.022 * (1 - tx * tx);
            ring.push([tx * halfW, yEdge + dome, z]);
            hRing.push([tx * (halfW - 0.012), yEdge + dome - 0.020, z]);
          }
          roofRings.push(ring);
          headlinerRings.push(hRing);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matJetBlack, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headlinerRings, matInteriorDk, false, 1.0, false));
      }

      const makeNsxPillar = (p0, p1, r0, r1, mat) => {
        const dir = new THREE.Vector3().subVectors(p1, p0);
        const len = dir.length();
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), mat);
        mesh.position.copy(p0).addScaledVector(dir, 0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        mesh.castShadow = true;
        return mesh;
      };

      for (const sx of [-1, 1]) {
        // Steep Glossy Piano-Black F-16 A-Pillar
        chassis.add(makeNsxPillar(
          new THREE.Vector3(sx * 0.728, 0.735, 0.735),
          new THREE.Vector3(sx * 0.585, 1.078, 0.180),
          0.032, 0.030, matJetBlack
        ));
        // Smooth Curved Roof Side Cantrail following exact canopyProfileY(z)
        const railPts = [0.18, -0.02, -0.22, -0.40, -0.52];
        for (let ri = 0; ri < railPts.length - 1; ri++) {
          const z0 = railPts[ri], z1 = railPts[ri + 1];
          chassis.add(makeNsxPillar(
            new THREE.Vector3(sx * canopyHalfW(z0), canopyProfileY(z0), z0),
            new THREE.Vector3(sx * canopyHalfW(z1), canopyProfileY(z1), z1),
            0.030, 0.030, matJetBlack
          ));
        }

        // ICONIC NA1 SWEEPING GLOSSY-BLACK B/C PILLAR SAIL (Matches image_06d648.jpg!)
        // Sweeps forward-angled at top (-0.34..-0.54) and flares smoothly wider into the rear fender beltline (-0.54..-0.86)!
        const sailRings = [];
        for (let si = 0; si <= 7; si++) {
          const u = si / 7; // 0 = roof edge (y=1.084), 1 = fender beltline (y=0.752)
          const yS = 1.086 + (0.748 - 1.086) * Math.pow(u, 0.94);
          // Front edge curves smoothly down & back from rear of door glass (-0.34 -> -0.54)
          const zFront = -0.34 + (-0.54 - (-0.34)) * Math.pow(u, 0.85);
          // Rear edge sweeps cleanly back along the teardrop rear glass opening (-0.54 -> -0.88)
          const zRear  = -0.54 + (-0.88 - (-0.54)) * Math.pow(u, 0.92);
          const xOut   = 0.572 + (0.744 - 0.572) * Math.pow(u, 0.88);
          sailRings.push([
            [sx * xOut, yS, zFront],
            [sx * (xOut + 0.012), yS, (zFront + zRear) * 0.5],
            [sx * (xOut - 0.008), yS, zRear]
          ]);
        }
        // i goes top->bottom (-Y), j goes front->rear (-Z): (-Y x -Z) = +X -> outward for sx=+1 (flip = sx < 0)
        chassis.add(this._buildSmoothLoft(sailRings, matJetBlack, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(sailRings, matInteriorDk, sx > 0, 1.0, false));

        // Sleek Gloss-Black Lower Rear-Glass Trim Sill sitting flush along red fender shoulder (z = -0.84..-1.68)!
        const sillRings = [];
        for (let ti = 0; ti <= 6; ti++) {
          const u = ti / 6;
          const z = -0.84 + (-1.68 - (-0.84)) * u;
          const yB = nsxBeltY(z);
          const xO = nsxTopInnerX(z) + 0.022;
          sillRings.push([
            [sx * xO, yB + 0.004, z],
            [sx * (xO - 0.032), yB + 0.022, z]
          ]);
        }
        chassis.add(this._buildSmoothLoft(sillRings, matJetBlack, sx > 0, 1.0, false));

        // Curved Reflective Blue-Smoked Door Side Glass sealing tightly to the A-pillar & B-pillar sail!
        const sideGlassRings = [
          [[sx * 0.732, 0.730,  0.72], [sx * 0.585, 1.076,  0.18]],
          [[sx * 0.738, 0.735,  0.14], [sx * 0.578, 1.104, -0.08]],
          [[sx * 0.742, 0.746, -0.53], [sx * 0.572, 1.086, -0.34]]
        ];
        chassis.add(this._buildSmoothLoft(sideGlassRings, matNsxGlass, sx < 0, 1.0, false));
      }

      // 5C. OPENING CURVED WRAP-AROUND PANORAMIC REAR GLASS ENGINE HATCH (On `hoodPivot`!)
      //     Hinged cleanly at the rear roof header (z = -0.52, y = 1.084) and lifts UP (+0.85 rad)
      //     when you walk behind the NSX and press [F] — complete with curved glass dome & black frame!
      const zHatchHinge = -0.52;
      const yHatchHinge = canopyProfileY(zHatchHinge);
      hoodPivot.position.set(0, yHatchHinge, zHatchHinge);
      hoodPivot.rotation.x = 0;
      hoodPivot.userData.openDir = 1;       // Positive X rotation swings rear (z < 0) hatch UP!
      hoodPivot.userData.openAngle = 0.85;  // Opens ~49 deg cleanly clear of the C30A VTEC bay!
      {
        const nHX = 16;
        const hatchGlassRings = [];
        const zList = [-0.52, -0.68, -0.86, -1.06, -1.28, -1.48, -1.66];
        for (let row = 0; row < zList.length; row++) {
          const wz = zList[row];
          const lz = wz - zHatchHinge; // 0 .. -1.14
          const u = row / (zList.length - 1);
          const yTop = canopyProfileY(wz) - yHatchHinge;
          const ySill = (nsxBeltY(wz) + 0.010) - yHatchHinge;
          const xTopW = canopyHalfW(wz);
          const xBotW = nsxTopInnerX(wz) + 0.012;
          const ring = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX; // -1..+1
            const absT = Math.abs(tx);
            const signT = tx < 0 ? -1 : 1;
            // Smooth wrap-around dome profile: flat-arched top glass curving gracefully down the sides to the red fender!
            let px, py, pz = lz;
            if (absT <= 0.72) {
              const s = tx / 0.72;
              px = s * xTopW;
              py = yTop + 0.022 * (1 - s * s);
              pz = lz - 0.024 * (1 - s * s) * (0.35 + 0.65 * u);
            } else {
              // Wrap-around curved side flank of the teardrop glass canopy!
              const wU = (absT - 0.72) / 0.28; // 0 = upper shoulder -> 1 = lower fender trim sill
              const easeW = wU * wU * (3 - 2 * wU);
              px = signT * (xTopW + (xBotW - xTopW) * Math.pow(wU, 0.85));
              py = yTop + (ySill - yTop) * easeW;
              // Front of side glass tapers smoothly along the B-pillar sail rear edge (-0.54 -> -0.86)
              const sailEdgeWz = -0.54 + (-0.86 - (-0.54)) * easeW;
              const effWz = Math.min(wz, sailEdgeWz);
              pz = effWz - zHatchHinge;
            }
            ring.push([px, py, pz]);
          }
          hatchGlassRings.push(ring);
        }
        hoodPivot.add(this._buildSmoothLoft(hatchGlassRings, matNsxGlass, true, 1.0, false));

        // Sleek Glossy-Black Curved Perimeter Gasket Frame hugging the rear hatch glass edges!
        const leftFrameRings = [], rightFrameRings = [];
        for (let row = 0; row < zList.length; row++) {
          const pL0 = hatchGlassRings[row][0], pL1 = hatchGlassRings[row][1];
          const pR0 = hatchGlassRings[row][nHX], pR1 = hatchGlassRings[row][nHX - 1];
          leftFrameRings.push([pL0, [pL0[0] + 0.032, pL0[1] + 0.012, pL0[2]]]);
          rightFrameRings.push([[pR0[0] - 0.032, pR0[1] + 0.012, pR0[2]], pR0]);
        }
        hoodPivot.add(this._buildSmoothLoft(leftFrameRings, matJetBlack, true, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft(rightFrameRings, matJetBlack, true, 1.0, false));
        // Rear bottom black trim strip along trailing edge of the hatch glass
        const lastRow = hatchGlassRings[zList.length - 1];
        const prevRow = hatchGlassRings[zList.length - 2];
        const rearTrimRings = [[], []];
        for (let j = 0; j <= nHX; j++) {
          const pA = lastRow[j], pB = prevRow[j];
          rearTrimRings[0].push([pA[0] * 0.99 + pB[0] * 0.01, pA[1] * 0.82 + pB[1] * 0.18 + 0.004, pA[2] * 0.82 + pB[2] * 0.18]);
          rearTrimRings[1].push([pA[0], pA[1] + 0.004, pA[2]]);
        }
        hoodPivot.add(this._buildSmoothLoft(rearTrimRings, matJetBlack, true, 1.0, false));
      }

      // ----------------------------------------------------------------------
      // 5D. VISIBLE TRANSVERSE 3.0L C30A DOHC VTEC V6 ENGINE BAY + 100% SOLID INTERIOR LINER!
      // ----------------------------------------------------------------------
      {
        for (const sx of [-1, 1]) {
          // Door card strictly between front & rear wheel wells (ZERO arch intersection!)
          const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 1.56), matInteriorDk);
          doorCard.position.set(sx * 0.750, 0.44, -0.02);
          chassis.add(doorCard);
          const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.065, 0.96), matJetBlack);
          armRest.position.set(sx * 0.715, 0.54, 0.05);
          chassis.add(armRest);
          const engSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.86), matInteriorDk);
          engSideWall.position.set(sx * 0.65, 0.54, -1.16);
          chassis.add(engSideWall);
        }
        const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.58, 0.08), matInteriorDk);
        firewall.position.set(0, 0.44, 0.72); chassis.add(firewall);
        const midBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 0.08), matInteriorDk);
        midBulkhead.position.set(0, 0.44, -0.62); chassis.add(midBulkhead);
        const engineBayFloor = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.06, 1.05), matInteriorDk);
        engineBayFloor.position.set(0, 0.52, -1.15); chassis.add(engineBayFloor);
        const rearTrunkWall = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.56, 0.06), matInteriorDk);
        rearTrunkWall.position.set(0, 0.44, -2.14); chassis.add(rearTrunkWall);

        // Authentic Transverse 3.0L C30A DOHC VTEC V6 visible through rear glass hatch!
        const vtecCv = document.createElement("canvas");
        vtecCv.width = 256; vtecCv.height = 96;
        const vctx = vtecCv.getContext("2d");
        vctx.fillStyle = "#1a1e24"; vctx.fillRect(0, 0, 256, 96);
        vctx.fillStyle = "#b8c2cc"; vctx.fillRect(10, 14, 236, 68);
        vctx.fillStyle = "#16191e"; vctx.font = "900 32px monospace"; vctx.textAlign = "center"; vctx.textBaseline = "middle";
        vctx.fillText("DOHC VTEC", 128, 48);
        const matVtecPlate = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(vtecCv), roughness: 0.32, metalness: 0.65 });

        const engGrp = new THREE.Group();
        engGrp.position.set(0, 0.64, -1.14);
        engGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.34), matMatteBlk));
        const vtecPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.025, 0.16), matVtecPlate);
        vtecPlate.position.set(-0.04, 0.082, 0); engGrp.add(vtecPlate);
        for (const sz of [-0.22, 0.22]) {
          const vc = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.095, 0.11), matAlum);
          vc.position.set(-0.04, 0.02, sz); engGrp.add(vc);
        }
        const coolTank = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.18), matCoolant);
        coolTank.position.set(0.32, 0.06, 0.24); engGrp.add(coolTank);
        const coolCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.024, 10), matYellowCap);
        coolCap.position.set(0.32, 0.145, 0.24); engGrp.add(coolCap);
        const alt = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.12, 12), matAlum);
        alt.rotation.z = Math.PI / 2; alt.position.set(0.34, 0.02, -0.06); engGrp.add(alt);
        const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.22), matMatteBlk);
        airbox.position.set(-0.44, 0.05, 0.14); engGrp.add(airbox);
        const brace = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.026, 0.038), matJetBlack);
        brace.position.set(0, 0.135, -0.02); brace.rotation.y = 0.26; engGrp.add(brace);
        chassis.add(engGrp);
      }

      // ----------------------------------------------------------------------
      // 6. SEAMLESS LONG NA1 REAR TRUNK DECK, INTEGRATED HOOP WING & FULL-WIDTH TAIL LIGHT BAR!
      // ----------------------------------------------------------------------
      {
        const nRX = 16;
        const deckRings = [];
        const dZ = [-1.62, -1.82, -2.02, -2.14, -2.205];
        for (let di = 0; di < dZ.length; di++) {
          const isLip = (di === dZ.length - 1);
          const zBase = dZ[di];
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const halfW = isLip ? 0.745 : (nsxTopInnerX(zBase) + 0.035);
            const zCurve = isLip
              ? (-2.205 + 0.055 * (tx * tx))
              : (zBase + 0.025 * (tx * tx));
            const yBase = isLip ? 0.748 : nsxBeltY(zBase);
            const yCrown = (isLip ? 0.014 : 0.016) * (1 - tx * tx);
            ring.push([tx * halfW, yBase + yCrown, zCurve]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        // 6A. ICONIC FULL-WIDTH SMOKED-RUBY NA1 TAIL-LIGHT BAR (Curved Edge-to-Edge across z = -2.205!)
        const tailBarRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.745;
          const zCurve = -2.205 + 0.055 * (tx * tx);
          const yTop = 0.748 + 0.014 * (1 - tx * tx);
          const yBot = 0.565 + 0.010 * (1 - tx * tx);
          tailBarRings.push([
            [xW, yBot, zCurve - 0.008],
            [xW, (yBot + yTop) * 0.5, zCurve - 0.016],
            [xW, yTop, zCurve]
          ]);
        }
        chassis.add(this._buildSmoothLoft(tailBarRings, matSmokedTail, true, 1.0, false));

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const segRings = [];
          for (let k = 0; k <= 6; k++) {
            const tx = sx * (0.24 + (k / 6) * 0.68);
            const xW = tx * 0.742;
            const zCurve = -2.222 + 0.055 * (tx * tx);
            segRings.push([
              [xW, 0.585, zCurve],
              [xW, 0.680, zCurve - 0.004]
            ]);
          }
          chassis.add(this._buildSmoothLoft(segRings, tMat, sx > 0, 1.0, false));

          const revLens = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.075, 0.022), matReverse);
          revLens.position.set(sx * 0.165, 0.635, -2.218);
          chassis.add(revLens);
        }
        const browRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.744;
          const zCurve = -2.222 + 0.055 * (tx * tx);
          browRings.push([[xW, 0.692, zCurve], [xW, 0.714, zCurve]]);
        }
        chassis.add(this._buildSmoothLoft(browRings, matJetBlack, true, 1.0, false));
        const rearH = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.058, 0.018), matChrome);
        rearH.position.set(0, 0.635, -2.222);
        chassis.add(rearH);

        // 6B. SMOOTH ROUNDED NA1 REAR BUMPER STEP + RECESSED PLATE POCKET + BLACK LOWER VALANCE!
        const rearBumperRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.760;
          const zTop = -2.205 + 0.055 * (tx * tx);
          const yTop = 0.565 + 0.010 * (1 - tx * tx);
          rearBumperRings.push([
            [xW, 0.255, zTop + 0.045],
            [xW, 0.340, zTop - 0.032],
            [xW, 0.475, zTop - 0.048],
            [xW, 0.538, zTop - 0.038],
            [xW, yTop,  zTop - 0.008]
          ]);
        }
        chassis.add(this._buildSmoothLoft(rearBumperRings, matPaint, true, 1.0, true));

        const plateBox = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.175, 0.055), matJetBlack);
        plateBox.position.set(0, 0.355, -2.185);
        chassis.add(plateBox);
        const lowerVal = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.115, 0.12), matMatteBlk);
        lowerVal.position.set(0, 0.215, -2.14);
        chassis.add(lowerVal);
        for (const ry of [0.185, 0.220, 0.255]) {
          const hRib = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.014, 0.03), matJetBlack);
          hRib.position.set(0, ry, -2.205);
          chassis.add(hRib);
        }

        // 6C. INTEGRATED FLUSH BODY-COLORED WRAP-AROUND HOOP WING + EMBEDDED LED 3RD BRAKE LIGHT!
        const wingRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.795;
          const zW = -2.135 + 0.060 * (tx * tx);
          const sideDrop = 0.075 * Math.pow(Math.abs(tx), 3.6);
          const yW = 0.855 + 0.016 * (1 - tx * tx) - sideDrop;
          wingRings.push([
            [xW, yW,         zW + 0.095],
            [xW, yW + 0.022, zW + 0.015],
            [xW, yW + 0.020, zW - 0.095],
            [xW, yW - 0.014, zW - 0.095],
            [xW, yW - 0.018, zW + 0.015],
            [xW, yW,         zW + 0.095]
          ]);
        }
        chassis.add(this._buildSmoothLoft(wingRings, matPaint, false, 1.0, true));

        for (const sx of [-1, 1]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.165, 0.21), matPaint);
          leg.position.set(sx * 0.770, 0.775, -2.075);
          leg.rotation.z = sx * 0.24;
          leg.castShadow = true;
          chassis.add(leg);
        }
        const thirdBrake = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.022), matTaillightL);
        thirdBrake.position.set(0, 0.858, -2.232);
        chassis.add(thirdBrake);
      }

      // ----------------------------------------------------------------------
      // 7. SLEEK BODY-COLORED AERO WING MIRRORS + SOLID FLOOR TUB + TYPE-R COCKPIT!
      // ----------------------------------------------------------------------
      for (const sx of [-1, 1]) {
        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.775, 0.790, 0.44);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.032, 0.055), matPaint);
        stalk.position.set(sx * 0.028, -0.022, 0);
        stalk.rotation.z = sx * 0.34;
        mGrp.add(stalk);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 8), matPaint);
        cap.scale.set(1.36, 0.68, 0.92);
        cap.position.set(sx * 0.095, 0.014, -0.01);
        mGrp.add(cap);
        const mGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.068), matChrome);
        mGlass.rotation.y = Math.PI;
        mGlass.position.set(sx * 0.095, 0.014, -0.080);
        mGrp.add(mGlass);
        chassis.add(mGrp);
      }

      // Wheel-well-free Floor Tub: narrow center spine (1.04m) + cabin floor strictly between axles!
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.065, 3.94), matJetBlack);
      floorSpine.position.set(0, 0.135, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.065, 1.66), matJetBlack);
      floorMid.position.set(0, 0.135, 0.04); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, false) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.21, 0.65);
    } else if (vehicleId === "gr_gt") {
      // ======================================================================
      // 2026 OREGGA GR GT (TOYOTA GR GT) — EXACT 1:1 CURVED SUPERCAR MODEL!
      // Length: 4,820 mm | Width: 2,000 mm | Height: 1,195 mm | Wheelbase: 2,725 mm
      // Kerb Weight: 1,750 kg | 4.0L Hot-Vee Twin-Turbo V8 Hybrid (650 PS / 850 Nm)
      // ======================================================================
      plateText = "GG-T";
      roundHL = false;
      const w = spec.bodyWidth; // 2.000 m exact
      hlY = 0.60; hlZ = 2.26; hlSpread = 0.72;

      matPaint.roughness = 0.13;
      matPaint.metalness = 0.44;
      const matGlossCarbon = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getCarbonWeaveTex(), roughness: 0.24, metalness: 0.34
      });
      const matHoneycomb = new THREE.MeshStandardMaterial({
        color: 0xffffff, map: this._getHoneycombTex(), roughness: 0.78, metalness: 0.20
      });
      const matJetBlack   = new THREE.MeshStandardMaterial({ color: 0x0b0e13, roughness: 0.12, metalness: 0.48 });
      const matMatteBlk   = new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.84, metalness: 0.12 });
      const matInteriorDk = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.90, metalness: 0.08, side: THREE.DoubleSide });
      const matDarkChrome = new THREE.MeshStandardMaterial({ color: 0x4b5360, roughness: 0.20, metalness: 0.86 });
      const matRedAccent  = new THREE.MeshStandardMaterial({ color: 0xe01824, roughness: 0.24, metalness: 0.30 });
      const matDrl        = new THREE.MeshBasicMaterial({ color: 0xf4faff });
      const matTurnAmber  = new THREE.MeshBasicMaterial({ color: 0xff8c0a });
      const matRedRefl    = new THREE.MeshBasicMaterial({ color: 0xc8121c });
      const matGrGlass    = new THREE.MeshStandardMaterial({
        color: 0x3b8ec4, emissive: 0x092438, emissiveIntensity: 0.22,
        roughness: 0.06, metalness: 0.68,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      });

      chassis.userData.extraShellMats = [
        ...(chassis.userData.extraShellMats || []),
        matGlossCarbon, matJetBlack, matMatteBlk, matInteriorDk, matDarkChrome, matRedAccent
      ];

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

      const grHW = (z) => {
        let hw = 0.960;
        hw += 0.032 * Math.exp(-Math.pow((z - 1.46) / 0.48, 2));  // Muscular front fender (~0.992m)
        hw += 0.040 * Math.exp(-Math.pow((z + 1.24) / 0.56, 2));  // Wide rear haunch max = 1.000m (2,000 mm!)
        hw -= 0.034 * Math.exp(-Math.pow((z - 0.14) / 0.54, 2));  // Sculpted side waist behind front vent
        if (z > 1.78) {
          const u = clamp01((z - 1.78) / 0.65);
          hw -= 0.255 * Math.pow(u, 2.15);
        }
        if (z < -1.68) {
          const u = clamp01((-1.68 - z) / 0.74);
          hw -= 0.195 * Math.pow(u, 2.0);
        }
        return hw;
      };

      const grBeltY = (z) => {
        if (z >= 0.56) {
          const u = clamp01((z - 0.56) / (2.40 - 0.56));
          const base = 0.805 - 0.255 * Math.pow(u, 1.48);
          const fenderCrest = 0.052 * Math.exp(-Math.pow((z - 1.475) / 0.44, 2));
          return base + fenderCrest;
        } else if (z >= -1.68) {
          const u = clamp01((0.56 - z) / (0.56 + 1.68));
          return 0.805 + 0.068 * sstep(0.18, 1.0, u);
        } else {
          const u = clamp01((-1.68 - z) / (2.40 - 1.68));
          return 0.873 - 0.038 * Math.pow(u, 1.3);
        }
      };

      const grBotY = (z) => {
        let y = 0.120;
        if (z > 2.08) y += 0.025 * sstep(2.08, 2.40, z);
        else if (z < -1.96) y += 0.055 * sstep(-1.96, -2.40, z);
        const df = Math.abs(z - 1.475);
        if (df < 0.405) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.405 * 0.405 - df * df)));
        const dr = Math.abs(z + 1.250);
        if (dr < 0.415) y = Math.max(y, 0.295 + Math.sqrt(Math.max(0, 0.415 * 0.415 - dr * dr)));
        return y;
      };

      const grTopInnerX = (z) => {
        if (z > 0.56) {
          const u = clamp01((z - 0.56) / (2.40 - 0.56));
          return 0.74 - 0.16 * Math.pow(u, 1.35);
        } else if (z > -1.68) {
          const u = clamp01((0.56 - z) / (0.56 + 1.68));
          return 0.75 + 0.03 * Math.sin(u * Math.PI);
        } else {
          const u = clamp01((-1.68 - z) / (2.40 - 1.68));
          return 0.76 - 0.10 * Math.pow(u, 1.35);
        }
      };

      const grHoodY = (px, lz) => {
        const wz = 0.56 + lz;
        const uZ = clamp01(lz / 1.80);
        const halfW = grTopInnerX(wz) + 0.018;
        const tx = Math.max(-1, Math.min(1, px / Math.max(0.1, halfW)));
        const baseY = grBeltY(wz) - 0.805;
        const noseBlend = sstep(0.75, 1.0, uZ);
        const camber = (0.024 * (1 - noseBlend) + 0.012 * noseBlend) * (1 - tx * tx);
        const bulge = 0.020 * Math.sin(uZ * Math.PI) * Math.exp(-Math.pow(tx / 0.46, 2));
        const frontTuck = -0.014 * Math.pow(noseBlend, 1.6);
        return baseY + camber + bulge + frontTuck + 0.004;
      };

      const zStations = [
        -2.40, -2.28, -2.12, -1.94, -1.70,
        -1.665, -1.630, -1.575, -1.495, -1.400, -1.325, -1.250, -1.175, -1.100, -1.005, -0.925, -0.870, -0.835,
        -0.815, -0.52, -0.20, 0.12, 0.44, 0.56, 0.76, 0.94, 1.045,
        1.070, 1.100, 1.155, 1.235, 1.325, 1.400, 1.475, 1.550, 1.625, 1.715, 1.795, 1.850, 1.880,
        1.905, 2.02, 2.12, 2.20, 2.27
      ];

      // 1. SCULPTED WIDEBODY FLANKS + MASSIVE VERTICAL GT3 FRONT-FENDER EXTRACTION VENTS!
      const vSteps = 10;
      for (const sx of [-1, 1]) {
        const rings = [];
        for (let zi = 0; zi < zStations.length; zi++) {
          const z = zStations[zi];
          const hw = grHW(z);
          const yb = grBotY(z);
          const yt = grBeltY(z);
          const inX = grTopInnerX(z);
          const spanY = Math.max(0.055, yt - yb);
          const inArch = (Math.abs(z - 1.475) < 0.405) || (Math.abs(z + 1.250) < 0.415);
          const ring = [];
          for (let j = 0; j <= vSteps; j++) {
            const v = j / vSteps;
            let px, py;
            if (v <= 0.78) {
              const u = v / 0.78;
              py = yb + spanY * Math.pow(u, 0.96);
              const tuckBot = inArch ? 0.014 : 0.056;
              let xMag = hw - tuckBot * Math.pow(1 - u, 2.0) + 0.032 * Math.sin(u * Math.PI) - 0.034 * Math.pow(u, 3.0);
              if (z > 0.68 && z < 1.06 && py > 0.14 && py < 0.72) {
                const uV = sstep(0.68, 0.86, z) * sstep(1.06, 0.96, z);
                const uH = Math.sin(clamp01((py - 0.14) / 0.58) * Math.PI);
                xMag -= 0.088 * uV * uH;
              }
              if (z > -0.82 && z < 0.74) {
                xMag -= 0.026 * Math.exp(-Math.pow((py - 0.28) / 0.11, 2));
              }
              px = sx * xMag;
            } else {
              const u = (v - 0.78) / 0.22;
              const edgeX = hw - 0.034;
              px = sx * (edgeX + (inX - edgeX) * Math.pow(u, 0.92));
              py = yt + Math.sin(u * Math.PI) * 0.018 - 0.008 * u;
            }
            ring.push([px, py, z]);
          }
          rings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rings, matPaint, sx > 0, 1.2, true));

        for (const [az, rArch] of [[1.475, 0.405], [-1.250, 0.415]]) {
          const archRings = [];
          for (let ai = 0; ai <= 18; ai++) {
            const ang = Math.PI * (1.0 - ai / 18);
            const pz = az + Math.cos(ang) * rArch;
            const py = 0.295 + Math.sin(ang) * rArch;
            const xOut = grHW(pz) - 0.014;
            const xIn  = xOut - 0.092;
            archRings.push([[sx * xOut, py, pz], [sx * xIn, py - 0.010, pz]]);
          }
          chassis.add(this._buildSmoothLoft(archRings, matJetBlack, sx < 0, 1.0, false));
        }

        const fVentBox = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.54, 0.18), matJetBlack);
        fVentBox.position.set(sx * (grHW(0.92) - 0.072), 0.42, 0.92);
        chassis.add(fVentBox);
        const fVentBlade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.56, 0.095), matPaint);
        fVentBlade.position.set(sx * (grHW(1.02) - 0.018), 0.42, 1.02);
        chassis.add(fVentBlade);

        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 1.78), matGlossCarbon);
        skirt.position.set(sx * 0.945, 0.135, 0.12);
        chassis.add(skirt);
        const rearScoop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.24), matJetBlack);
        rearScoop.position.set(sx * 0.935, 0.22, -0.66);
        chassis.add(rearScoop);

        const fRefl = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.145, 0.026), matTurnAmber);
        fRefl.position.set(sx * (grHW(1.94) - 0.008), 0.42, 1.94);
        fRefl.rotation.x = 0.18;
        chassis.add(fRefl);
        const rRefl = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.145, 0.026), matRedRefl);
        rRefl.position.set(sx * (grHW(-1.74) - 0.006), 0.48, -1.74);
        rRefl.rotation.x = -0.14;
        chassis.add(rRefl);

        const mGrp = new THREE.Group();
        mGrp.position.set(sx * 0.855, 0.840, 0.26);
        const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.060), matJetBlack);
        stalk.position.set(sx * 0.032, -0.022, 0); stalk.rotation.z = sx * 0.34; mGrp.add(stalk);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.084, 12, 8), matJetBlack);
        cap.scale.set(1.38, 0.66, 0.92); cap.position.set(sx * 0.105, 0.016, -0.01); mGrp.add(cap);
        chassis.add(mGrp);
      }

      // 2. RAZOR-SHARP HAMMERHEAD FRONT NOSE, SLIM LED HEADLIGHTS & SLATTED GRILLE!
      {
        const nX = 16;
        const noseRings = [];
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * 0.785;
          const zCurve = 2.410 - 0.135 * (tx * tx);
          const yTop = 0.560 + 0.016 * (1 - tx * tx);
          noseRings.push([
            [xW, yTop + 0.008, zCurve - 0.12],
            [xW, yTop,         zCurve - 0.02],
            [xW, yTop - 0.030, zCurve + 0.016],
            [xW, yTop - 0.056, zCurve - 0.01]
          ]);
        }
        chassis.add(this._buildSmoothLoft(noseRings, matPaint, true, 1.0, true));

        const visorRings = [];
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * 0.82;
          const zCurve = 2.400 - 0.155 * (tx * tx);
          const yTop = 0.525 + 0.014 * (1 - tx * tx);
          visorRings.push([
            [xW, yTop,         zCurve],
            [xW, yTop - 0.058, zCurve - 0.012]
          ]);
        }
        chassis.add(this._buildSmoothLoft(visorRings, matJetBlack, true, 1.0, false));

        const lipRings = [];
        for (let ix = 0; ix <= nX; ix++) {
          const tx = -1 + (2 * ix) / nX;
          const xW = tx * 0.89;
          const zTip = 2.412 - 0.22 * (tx * tx);
          lipRings.push([
            [xW, 0.155, zTip - 0.24],
            [xW, 0.152, zTip],
            [xW, 0.120, zTip + 0.010],
            [xW, 0.120, zTip - 0.24]
          ]);
        }
        chassis.add(this._buildSmoothLoft(lipRings, matGlossCarbon, true, 1.0, true));
      }

      // Seal upper fender-to-nose bridge behind visor so ZERO gap allows seeing inside the engine bay!
      const ggtFrontBulk = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.42, 0.08), matJetBlack);
      ggtFrontBulk.position.set(0, 0.36, 2.24);
      chassis.add(ggtFrontBulk);

      for (const sx of [-1, 1]) {
        const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;

        // Lower Front Bumper Corner Cheek stopping CLEANLY below the Hammerhead headlight visor (y = 0.14..0.468)!
        // Matches exact side flank edge (grHW(2.27), z=2.27) so ZERO gap & headlights are 100% uncovered!
        const cPts = [
          [grHW(2.27) - 0.012, 2.270],
          [0.775,              2.316],
          [0.675,              2.348],
          [0.560,              2.370],
          [0.475,              2.378]
        ];
        const cRings = [];
        for (let ci = 0; ci < cPts.length; ci++) {
          const [cx, cz] = cPts[ci];
          const u = ci / (cPts.length - 1);
          const yTopC = 0.466 + 0.012 * u; // stops right at bottom edge of Hammerhead headlight visor!
          const ring = [];
          for (let jy = 0; jy <= 5; jy++) {
            const v = jy / 5;
            const y = 0.145 + v * (yTopC - 0.145);
            const pxMag = (ci === cPts.length - 1) ? (0.505 - v * 0.060) : (cx - 0.020 * Math.pow(1 - v, 2));
            ring.push([sx * pxMag, y, cz + 0.012 * Math.sin(v * Math.PI)]);
          }
          cRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(cRings, matPaint, sx > 0, 1.0, true));

        // Upper painted fender brow sealing top of headlight pocket seamlessly from flank (z=2.27) to noseRings!
        const browRings = [];
        for (let bi = 0; bi < cPts.length; bi++) {
          const [cx, cz] = cPts[bi];
          const u = bi / (cPts.length - 1);
          const yBotB = 0.530 + 0.008 * u;
          const yTopB = grBeltY(2.27) * (1 - u) + 0.576 * u;
          browRings.push([
            [sx * (cx - 0.010), yBotB, cz + 0.002],
            [sx * (cx - 0.018), yTopB, cz - 0.016]
          ]);
        }
        chassis.add(this._buildSmoothLoft(browRings, matPaint, sx > 0, 1.0, true));

        // Recessed Slatted Outer Brake-Cooling Duct sitting PROUD on the front bumper cheek (never covered!)
        const ductGrp = new THREE.Group();
        ductGrp.position.set(sx * 0.655, 0.295, 2.348);
        ductGrp.rotation.y = sx * 0.28;
        ductGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.23, 0.045), matJetBlack));
        for (let si = 0; si < 4; si++) {
          const sl = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.014, 0.032), matDarkChrome);
          sl.position.set(0, -0.072 + si * 0.048, 0.018);
          ductGrp.add(sl);
        }
        chassis.add(ductGrp);

        // 100% UNCOVERED ULTRA-SLIM HAMMERHEAD LED HEADLIGHT + WHITE HOCKEY-STICK DRL PROUD OF VISOR!
        const hlGrp = new THREE.Group();
        hlGrp.position.set(sx * 0.645, 0.502, 2.358);
        hlGrp.rotation.set(0.06, sx * 0.26, sx * -0.04);
        hlGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.056, 0.055), matJetBlack));
        for (const lx of [-0.065, 0.055]) {
          const led = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.028, 0.028), sideLensMat);
          led.position.set(lx, 0.008, 0.026); hlGrp.add(led);
        }
        const drlBot = new THREE.Mesh(new THREE.BoxGeometry(0.335, 0.015, 0.024), matDrl);
        drlBot.position.set(0, -0.020, 0.032); hlGrp.add(drlBot);
        const drlHook = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.056, 0.024), matDrl);
        drlHook.position.set(sx * 0.160, 0.004, 0.032); drlHook.rotation.z = sx * -0.22; hlGrp.add(drlHook);
        chassis.add(hlGrp);
      }

      const centerMouth = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.285, 0.08), matJetBlack);
      centerMouth.position.set(0, 0.290, 2.325);
      chassis.add(centerMouth);
      for (let si = 0; si < 5; si++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.014, 0.042), matDarkChrome);
        slat.position.set(0, 0.185 + si * 0.050, 2.355);
        chassis.add(slat);
      }
      const grBadgeF = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.044, 0.024), matRedAccent);
      grBadgeF.position.set(-0.34, 0.388, 2.368);
      chassis.add(grBadgeF);

      // 3. ULTRA-LONG SCULPTED GR GT HOOD ON `hoodPivot` (SOLID CARBON UNDERSIDE!)
      hoodPivot.position.set(0, 0.805, 0.56);
      hoodPivot.rotation.x = 0;
      {
        const matHoodUnder = new THREE.MeshStandardMaterial({ color: 0x808892, map: this._getCarbonWeaveTex(), roughness: 0.58, metalness: 0.30 });
        const hoodTopRings = [];
        const hoodBotRings = [];
        const hZ = [0.00, 0.24, 0.50, 0.78, 1.06, 1.34, 1.60, 1.848];
        const nHX = 14;
        for (let hi = 0; hi < hZ.length; hi++) {
          const isFront = (hi === hZ.length - 1);
          const lzBase = hZ[hi];
          const uZ = clamp01(lzBase / 1.848);
          const noseArc = sstep(0.55, 1.0, uZ);
          const topRing = [];
          const botRing = [];
          for (let j = 0; j <= nHX; j++) {
            const tx = -1 + (2 * j) / nHX;
            // Lock front hood edge seamlessly onto exact Hammerhead noseRings (wz = 2.408 - 0.135*tx^2) -> ZERO gap!
            const lz = isFront ? (1.848 - 0.135 * (tx * tx)) : (lzBase - 0.135 * (tx * tx) * noseArc);
            const wz = 0.56 + lz;
            const halfW = isFront ? 0.785 : (grTopInnerX(wz) + 0.042);
            const px = tx * halfW;
            const yTop = isFront
              ? ((0.560 + 0.016 * (1 - tx * tx)) - 0.805 + 0.003)
              : grHoodY(px, lz);
            topRing.push([px, yTop, lz]);
            botRing.push([px * 0.985, yTop - 0.022, lz]);
          }
          hoodTopRings.push(topRing);
          hoodBotRings.push(botRing);
        }
        hoodPivot.add(this._buildSmoothLoft(hoodTopRings, matPaint, false, 1.0, true));
        hoodPivot.add(this._buildSmoothLoft(hoodBotRings, matHoodUnder, true, 1.0, false));

        const lEdge = [], rEdge = [];
        for (let hi = 0; hi < hZ.length; hi++) {
          lEdge.push([hoodTopRings[hi][0], hoodBotRings[hi][0]]);
          rEdge.push([hoodTopRings[hi][nHX], hoodBotRings[hi][nHX]]);
        }
        hoodPivot.add(this._buildSmoothLoft(lEdge, matHoodUnder, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft(rEdge, matHoodUnder, true, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft([hoodTopRings[hZ.length - 1], hoodBotRings[hZ.length - 1]], matHoodUnder, false, 1.0, false));
        hoodPivot.add(this._buildSmoothLoft([hoodTopRings[0], hoodBotRings[0]], matHoodUnder, true, 1.0, false));

        const cVentRings = [];
        for (const lz of [1.06, 1.24]) {
          const ring = [];
          for (let j = 0; j <= 8; j++) {
            const tx = -1 + (2 * j) / 8;
            const px = tx * 0.34;
            ring.push([px, grHoodY(px, lz) + 0.006, lz]);
          }
          cVentRings.push(ring);
        }
        hoodPivot.add(this._buildSmoothLoft(cVentRings, matHoneycomb, false, 1.0, false));
        const cVentLip = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.016, 0.032), matJetBlack);
        cVentLip.position.set(0, grHoodY(0, 1.06) + 0.008, 1.06);
        hoodPivot.add(cVentLip);

        for (const sx of [-1, 1]) {
          const eVentRings = [];
          for (const lz of [0.34, 0.66]) {
            const ring = [];
            for (const dx of [-0.08, 0, 0.08]) {
              const px = sx * 0.28 + dx;
              ring.push([px, grHoodY(px, lz) + 0.006, lz]);
            }
            eVentRings.push(ring);
          }
          hoodPivot.add(this._buildSmoothLoft(eVentRings, matJetBlack, false, 1.0, false));
        }
      }

      // 4. COMPACT LOW REARWARD FASTBACK GREENHOUSE (EXACT 1,195 mm HEIGHT!)
      const grRoofY = (z) => {
        if (z >= -0.78) {
          const u = clamp01((-0.02 - z) / 0.76);
          return 1.112 + 0.032 * Math.sin(u * Math.PI) - 0.006 * u;
        }
        const u = clamp01((-0.78 - z) / 1.18);
        return 1.106 + (0.855 - 1.106) * Math.pow(u, 1.15);
      };
      const grRoofW = (z) => {
        if (z >= -0.78) {
          const u = clamp01((-0.02 - z) / 0.76);
          return 0.625 - 0.035 * u;
        }
        const u = clamp01((-0.78 - z) / 1.18);
        return 0.590 + (0.715 - 0.590) * Math.pow(u, 0.85);
      };

      {
        const wsRings = [];
        const nWX = 10;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const zBase = 0.58 + (-0.02 - 0.58) * v;
          const yBase = 0.798 + (1.112 - 0.798) * Math.pow(v, 0.90);
          const halfW = 0.780 + (0.625 - 0.780) * v;
          const bowZ  = 0.095 * (1 - 0.22 * v);
          const ring = [];
          for (let j = 0; j <= nWX; j++) {
            const tx = -1 + (2 * j) / nWX;
            ring.push([tx * halfW, yBase + 0.022 * (1 - tx * tx), zBase + bowZ * (1 - tx * tx)]);
          }
          wsRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(wsRings, matGrGlass, true, 1.0, false));

        const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.040, 0.14), matJetBlack);
        cowl.position.set(0, 0.802, 0.60); chassis.add(cowl);
        // Animated wipers handled cleanly by CockpitBuilder.wiperGroup
      }

      {
        const roofRings = [];
        const headRings = [];
        const rZ = [-0.02, -0.20, -0.38, -0.58, -0.78];
        const nRX = 10;
        for (let ri = 0; ri < rZ.length; ri++) {
          const z = rZ[ri];
          const halfW = grRoofW(z);
          const yEdge = grRoofY(z);
          const ring = [];
          const hRing = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const dome = 0.024 * (1 - tx * tx);
            ring.push([tx * halfW, yEdge + dome, z]);
            hRing.push([tx * (halfW - 0.012), yEdge + dome - 0.020, z]);
          }
          roofRings.push(ring);
          headRings.push(hRing);
        }
        chassis.add(this._buildSmoothLoft(roofRings, matPaint, true, 1.0, true));
        chassis.add(this._buildSmoothLoft(headRings, matInteriorDk, false, 1.0, false));

        const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 4), matJetBlack);
        sharkFin.scale.set(0.55, 1.0, 1.80); sharkFin.rotation.x = -0.48;
        sharkFin.position.set(0, 1.148, -0.66); chassis.add(sharkFin);
      }

      const makeGrPillar = (p0, p1, r0, r1, mat) => {
        const dir = new THREE.Vector3().subVectors(p1, p0);
        const len = dir.length();
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), mat);
        mesh.position.copy(p0).addScaledVector(dir, 0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        mesh.castShadow = true;
        return mesh;
      };

      for (const sx of [-1, 1]) {
        chassis.add(makeGrPillar(
          new THREE.Vector3(sx * 0.775, 0.802, 0.57),
          new THREE.Vector3(sx * 0.625, 1.110, -0.02),
          0.034, 0.032, matJetBlack
        ));
        const railZ = [-0.02, -0.26, -0.52, -0.78];
        for (let ri = 0; ri < railZ.length - 1; ri++) {
          const z0 = railZ[ri], z1 = railZ[ri + 1];
          chassis.add(makeGrPillar(
            new THREE.Vector3(sx * grRoofW(z0), grRoofY(z0), z0),
            new THREE.Vector3(sx * grRoofW(z1), grRoofY(z1), z1),
            0.032, 0.032, matPaint
          ));
        }
        const cSail = [];
        for (let ci = 0; ci <= 8; ci++) {
          const u = ci / 8;
          const yS = 1.110 + (0.855 - 1.110) * Math.pow(u, 0.94);
          const zFront = -0.64 + (-0.98 - (-0.64)) * Math.pow(u, 0.85);
          const zRear  = -0.78 + (-1.94 - (-0.78)) * u;
          const xOut   = 0.595 + (0.835 - 0.595) * Math.pow(u, 0.86);
          const xIn    = 0.525 + (0.685 - 0.525) * u;
          cSail.push([
            [sx * xOut, yS - 0.008, zFront],
            [sx * (xOut + 0.012), yS - 0.002, (zFront + zRear) * 0.5],
            [sx * (xOut - 0.010), yS + 0.006, zRear],
            [sx * xIn, yS + 0.002, zRear]
          ]);
        }
        chassis.add(this._buildSmoothLoft(cSail, matPaint, sx < 0, 1.0, true));
        chassis.add(this._buildSmoothLoft(cSail, matInteriorDk, sx > 0, 1.0, false));

        const sideGlassRings = [
          [[sx * 0.778, 0.798,  0.56], [sx * 0.625, 1.108, -0.02]],
          [[sx * 0.785, 0.812, -0.05], [sx * 0.610, 1.136, -0.34]],
          [[sx * 0.795, 0.836, -0.94], [sx * 0.595, 1.108, -0.64]]
        ];
        chassis.add(this._buildSmoothLoft(sideGlassRings, matGrGlass, sx < 0, 1.0, false));
      }

      {
        const rwRings = [];
        const nRX = 10;
        for (let row = 0; row <= 5; row++) {
          const v = row / 5;
          const z = -0.78 + (-1.94 - (-0.78)) * v;
          const y = grRoofY(z);
          const halfW = 0.530 + (0.675 - 0.530) * v;
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            ring.push([tx * halfW, y + 0.022 * (1 - tx * tx), z - 0.025 * (1 - tx * tx)]);
          }
          rwRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rwRings, matGrGlass, true, 1.0, false));
      }

      // 100% Solid Dark Interior Cabin Shell
      {
        for (const sx of [-1, 1]) {
          // Door card strictly between front & rear wheel wells (ZERO arch intersection!)
          const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.60, 1.72), matInteriorDk);
          doorCard.position.set(sx * 0.81, 0.48, 0.08); chassis.add(doorCard);
          const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.070, 0.96), matJetBlack);
          armRest.position.set(sx * 0.77, 0.60, -0.18); chassis.add(armRest);
          const engApron = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 1.05), matInteriorDk);
          engApron.position.set(sx * 0.68, 0.36, 1.24); chassis.add(engApron);
        }
        const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.64, 0.08), matInteriorDk);
        firewall.position.set(0, 0.48, 0.56); chassis.add(firewall);
        const parcelShelf = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 1.02), matInteriorDk);
        parcelShelf.position.set(0, 0.815, -1.42); chassis.add(parcelShelf);
        const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.64, 0.08), matInteriorDk);
        rearBulkhead.position.set(0, 0.48, -1.08); chassis.add(rearBulkhead);
        const innerTailWall = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.60, 0.06), matInteriorDk);
        innerTailWall.position.set(0, 0.50, -2.32); chassis.add(innerTailWall);
      }

      // 5. KILLER GR GT REAR END: DUCKTAIL LIP, FULL-WIDTH BOOMERANG RED LED TAIL, SLATTED VENTS & DIFFUSER!
      {
        const nRX = 16;
        const deckRings = [];
        const dZ = [-1.92, -2.10, -2.26, -2.385];
        for (let di = 0; di < dZ.length; di++) {
          const isLip = (di === dZ.length - 1);
          const zBase = dZ[di];
          const ring = [];
          for (let j = 0; j <= nRX; j++) {
            const tx = -1 + (2 * j) / nRX;
            const halfW = isLip ? 0.805 : (grTopInnerX(zBase) + 0.045);
            const zCurve = isLip ? (-2.385 + 0.075 * (tx * tx)) : (zBase + 0.045 * (tx * tx));
            const yBase = isLip ? 0.835 : grBeltY(zBase);
            ring.push([tx * halfW, yBase + 0.016 * (1 - tx * tx), zCurve]);
          }
          deckRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(deckRings, matPaint, true, 1.0, true));

        const duckRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.815;
          const zC = -2.375 + 0.075 * (tx * tx);
          const yB = 0.835 + 0.016 * (1 - tx * tx);
          const lipLift = 0.068 * (1.0 - 0.18 * tx * tx);
          duckRings.push([
            [xW, yB,                   zC + 0.16],
            [xW, yB + lipLift,         zC - 0.035],
            [xW, yB + lipLift - 0.022, zC - 0.045],
            [xW, yB - 0.008,           zC]
          ]);
        }
        chassis.add(this._buildSmoothLoft(duckRings, matPaint, true, 1.0, true));
        const chmsl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.014, 0.020), matTaillightL);
        chmsl.position.set(0, 0.855, -2.410);
        chassis.add(chmsl);

        const rearRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.805;
          const zCurve = -2.385 + 0.075 * (tx * tx);
          const yTop = 0.835 + 0.016 * (1 - tx * tx);
          const ring = [];
          for (let iy = 0; iy <= 5; iy++) {
            const v = iy / 5;
            const y = 0.42 + v * (yTop - 0.42);
            const zPush = -0.022 * Math.sin(v * Math.PI);
            ring.push([xW, y, zCurve + zPush]);
          }
          rearRings.push(ring);
        }
        chassis.add(this._buildSmoothLoft(rearRings, matPaint, true, 1.0, true));

        const tailSlotRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.805;
          const zCurve = -2.404 + 0.075 * (tx * tx);
          const hookUp = Math.pow(Math.max(0, Math.abs(tx) - 0.72) / 0.28, 1.5) * 0.055;
          tailSlotRings.push([
            [xW, 0.675 - hookUp * 0.4, zCurve],
            [xW, 0.745 + hookUp,       zCurve]
          ]);
        }
        chassis.add(this._buildSmoothLoft(tailSlotRings, matJetBlack, true, 1.0, false));

        for (const sx of [-1, 1]) {
          const tMat = sx < 0 ? matTaillightL : matTaillightR;
          const bladeRings = [];
          for (let k = 0; k <= 8; k++) {
            const tx = sx * (k / 8);
            const xW = tx * 0.798;
            const zCurve = -2.412 + 0.075 * (tx * tx);
            const absT = Math.abs(tx);
            const dip = (absT > 0.74) ? (Math.sin(((absT - 0.74) / 0.26) * Math.PI) * -0.042) : 0;
            const rise = (absT > 0.88) ? (((absT - 0.88) / 0.12) * 0.048) : 0;
            const yMid = 0.708 + dip + rise;
            bladeRings.push([
              [xW, yMid - 0.015, zCurve],
              [xW, yMid + 0.015, zCurve]
            ]);
          }
          chassis.add(this._buildSmoothLoft(bladeRings, tMat, sx > 0, 1.0, false));

          const rvGrp = new THREE.Group();
          rvGrp.position.set(sx * 0.61, 0.515, -2.352);
          rvGrp.rotation.y = sx * -0.20;
          rvGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.065), matJetBlack));
          for (let sl = 0; sl < 3; sl++) {
            const vane = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.015, 0.036), matDarkChrome);
            vane.position.set(0, -0.055 + sl * 0.065, -0.025); rvGrp.add(vane);
          }
          const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.024, 0.028), matRedRefl);
          rBar.position.set(sx * 0.04, -0.065, -0.032); rvGrp.add(rBar);
          chassis.add(rvGrp);

          const revDot = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.024, 0.022), matReverse);
          revDot.position.set(sx * 0.34, 0.635, -2.405);
          chassis.add(revDot);
        }

        const platePocket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.20, 0.04), matJetBlack);
        platePocket.position.set(0, 0.445, -2.382);
        chassis.add(platePocket);
        const grRearTag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.040, 0.018), matRedAccent);
        grRearTag.position.set(-0.34, 0.385, -2.392);
        chassis.add(grRearTag);

        const diffRings = [];
        for (let j = 0; j <= nRX; j++) {
          const tx = -1 + (2 * j) / nRX;
          const xW = tx * 0.84;
          const zCurve = -2.365 + 0.13 * (tx * tx);
          diffRings.push([
            [xW, 0.14, zCurve + 0.06],
            [xW, 0.24, zCurve - 0.025],
            [xW, 0.425, zCurve - 0.010]
          ]);
        }
        chassis.add(this._buildSmoothLoft(diffRings, matMatteBlk, true, 1.0, true));

        for (const sx of [-1, 1]) {
          const archBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.036, 0.075), matPaint);
          archBar.position.set(sx * 0.475, 0.345, -2.375);
          chassis.add(archBar);
        }
        for (const fx of [-0.18, -0.06, 0.06, 0.18]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.185, 0.22), matGlossCarbon);
          fin.position.set(fx, 0.235, -2.31);
          chassis.add(fin);
        }
      }

      // Wheel-well-free Floor Tub: narrow center spine (1.16m) + cabin pan strictly between front & rear arches!
      const floorSpine = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.075, 4.34), matJetBlack);
      floorSpine.position.set(0, 0.145, 0.00); chassis.add(floorSpine);
      const floorMid = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.075, 1.80), matJetBlack);
      floorMid.position.set(0, 0.145, 0.10); chassis.add(floorMid);

      cockpit = KK.CockpitBuilder ? KK.CockpitBuilder.buildCockpit(chassis, vehicleId, spec, isLocal, true) : null;
      this._addWheelWellLiners(chassis, spec, matMetal, 0.23, 0.72);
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
    if (vehicleId !== "gtr_r35" && vehicleId !== "nsx_typer" && vehicleId !== "gr_gt" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo") {
      fPlate.position.set(0, 0.48, halfLen + 0.18);
      chassis.add(fPlate);
    }
    const rPlate = fPlate.clone(); rPlate.rotation.y = Math.PI;
    rPlate.position.set(
      0,
      vehicleId === "nsx_typer" ? 0.355 : (vehicleId === "gr_gt" ? 0.445 : (vehicleId === "porsche_dakar" ? 0.505 : (vehicleId === "wrx" ? 0.455 : (vehicleId === "evo" ? 0.465 : (vehicleId === "gtr_r35" ? 0.610 : 0.58))))),
      vehicleId === "nsx_typer" ? -2.216 : (vehicleId === "gr_gt" ? -2.392 : (vehicleId === "porsche_dakar" ? -2.275 : (vehicleId === "wrx" ? -2.222 : (vehicleId === "evo" ? -2.252 : (vehicleId === "gtr_r35" ? -2.356 : (-halfLen - 0.12))))))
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
      if (vehicleId !== "nsx_typer" && vehicleId !== "gtr_r35" && vehicleId !== "gr_gt" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo") {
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
      const spr = new THREE.Sprite(glowWarmMat);
      spr.position.set(sx * hlSpread, hlY, hlZ + 0.14);
      spr.scale.set(1.55, 1.55, 1);
      spr.visible = false;
      chassis.add(spr);
      hlGlows.push(spr);
    }

    // Taillights (Skip default square taillights on cars with bespoke LED taillights!)
    if (vehicleId !== "gtr_r35" && vehicleId !== "gr_gt" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo" && vehicleId !== "toroferro_v10" && vehicleId !== "toroferro_v12" && vehicleId !== "nsx_typer") {
      const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), matTaillightL);
      tlL.position.set(-halfW * 0.72, 0.72, -halfLen - 0.04); chassis.add(tlL);
      const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), matTaillightR);
      tlR.position.set(halfW * 0.72, 0.72, -halfLen - 0.04); chassis.add(tlR);
    }
    if (vehicleId !== "nsx_typer" && vehicleId !== "gtr_r35" && vehicleId !== "gr_gt" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo") {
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
        spotL = new THREE.SpotLight(0xfff4d6, 0, 105, Math.PI / 4.0, 0.48, 1.1);
        spotL.position.set(-hlSpread, hlY + 0.12, hlZ + 0.2);
        spotL.target.position.set(-hlSpread, -1.4, hlZ + 28);
        chassis.add(spotL); chassis.add(spotL.target);

        spotR = new THREE.SpotLight(0xfff4d6, 0, 105, Math.PI / 4.0, 0.48, 1.1);
        spotR.position.set(hlSpread, hlY + 0.12, hlZ + 0.2);
        spotR.target.position.set(hlSpread, -1.4, hlZ + 28);
        chassis.add(spotR); chassis.add(spotR.target);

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

    const cargoGroup = new THREE.Group();
    cargoGroup.position.set(spec.bedOffset.x, spec.bedOffset.y, spec.bedOffset.z);
    chassis.add(cargoGroup);
    const cargoMeshes = [], strapMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const strapGroup = new THREE.Group(); cargoGroup.add(strapGroup);

    // ========================================================================
    // REAL-TIME X-RAY MECHANICAL SKELETON (Visible when Holding [X]!)
    // Shows live health-colored Engine, Pistons, Radiator, Intercooler,
    // Gearbox, Clutch, Transfer Case, Driveshaft & Tie-Rod Rack!
    // ========================================================================
    const engLayout = this._getEngineLayout(vehicleId, spec, hoodPivot);
    if (!spec.isTracked) {
      const engineBlock = new THREE.Mesh(
        new THREE.BoxGeometry(engLayout.engW * 0.86, engLayout.engH * 0.80, engLayout.engL * 0.84),
        matEngineBlk
      );
      engineBlock.position.set(0, engLayout.engY, engLayout.engZ);
      chassis.add(engineBlock);
      const valveCover = new THREE.Mesh(
        new THREE.BoxGeometry(engLayout.engW * 0.64, 0.08, engLayout.engL * 0.70),
        matSpring
      );
      valveCover.position.set(0, engLayout.engY + engLayout.engH * 0.42, engLayout.engZ);
      chassis.add(valveCover);
    }

    const engineBay = isStaticProp ? null : this._buildEngineBay(vehicleId, vState, spec, hoodPivot, engLayout);
    if (engineBay) chassis.add(engineBay);
    // v16.2.1 exhaustTips initialized earlier before flameMeshes!

    const xrayGroup = new THREE.Group();
    xrayGroup.visible = false;
    chassis.add(xrayGroup);

    const makeXrayMat = () => new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.90, depthTest: false });
    const xrayParts = {};
    const addXPart = (key, geo, px, py, pz, rx = 0, rz = 0) => {
      const mat = makeXrayMat();
      const m = new THREE.Mesh(geo, mat);
      m.position.set(px, py, pz);
      if (rx) m.rotation.x = rx;
      if (rz) m.rotation.z = rz;
      m.renderOrder = 10;
      xrayGroup.add(m);
      xrayParts[key] = mat;
    };

    if (spec.isSchreckensfurst) {
      // Tucked strictly INSIDE the armored front-engine glacis bay (never poking through armor!)
      addXPart("engine",      new THREE.BoxGeometry(1.56, 0.62, 1.58), 0, 1.08, 1.88);
      addXPart("radiator",    new THREE.BoxGeometry(1.88, 0.14, 0.88), 0, 1.32, 2.58);
      addXPart("intercooler", new THREE.BoxGeometry(1.54, 0.20, 0.36), 0, 1.06, 2.86);
      addXPart("gearbox",     new THREE.BoxGeometry(1.74, 0.38, 0.54), 0, 0.98, 2.74);
      addXPart("transfer",    new THREE.BoxGeometry(2.58, 0.30, 0.34), 0, 0.96, 3.04);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), 0, 1.00, 2.42, Math.PI / 2);

      const capX = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.86, 2.25), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.45, depthTest: false }));
      capX.position.set(0, 1.18, -2.15); capX.renderOrder = 10; xrayGroup.add(capX);

      const torsionMat = makeXrayMat();
      xrayParts.tieRods = torsionMat;
      for (let k = 0; k < 7; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 3.18, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.80, tz); bar.renderOrder = 10; xrayGroup.add(bar);
      }

      const turX = new THREE.Group(); turX.position.set(0, 1.68, -0.38); xrayGroup.add(turX);
      const matBreech = new THREE.MeshBasicMaterial({ color: 0x2de08b, transparent: true, opacity: 0.94, depthTest: false });
      const matRack   = new THREE.MeshBasicMaterial({ color: 0xffbe0b, transparent: true, opacity: 0.92, depthTest: false });
      const matRam    = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.92, depthTest: false });

      const gunPivotX = new THREE.Group();
      gunPivotX.position.set(0, 0.48, 1.65); turX.add(gunPivotX);
      const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 1.25), matBreech);
      breechX.position.set(0, 0, -0.73); breechX.renderOrder = 12; gunPivotX.add(breechX);
      const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 6.2, 8), matBreech);
      barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 2.87); barrelX.renderOrder = 11; gunPivotX.add(barrelX);

      // Exact 40-shell 1-to-1 bustle ready-rack (4 rows x 10 casings — every single round fired removes 1 casing!)
      const rackShells = [];
      for (let r = 0; r < 40; r++) {
        const row = Math.floor(r / 10), col = r % 10;
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.12, 6), matRack);
        sh.rotation.x = Math.PI / 2;
        sh.position.set(-0.855 + col * 0.19, 0.28 + row * 0.145, -1.56);
        sh.renderOrder = 11; turX.add(sh); rackShells.push(sh);
      }
      const ramShell = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.074, 1.28, 8), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.98, depthTest: false }));
      ramShell.rotation.x = Math.PI / 2; ramShell.position.set(0, 0.46, -1.25); ramShell.visible = false; ramShell.renderOrder = 13; turX.add(ramShell);
      const ramRod = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 1.45), matRam);
      ramRod.position.set(0, 0.46, -2.05); ramRod.renderOrder = 12; turX.add(ramRod);
      p140XrayAnim = { turX, gunPivotX, breechX, rackShells, ramShell, ramRod };
    } else if (spec.isHarimau) {
      // AUTHENTIC PINDAD HARIMAU (KAPLAN MT) X-RAY INTERNALS + 12-ROUND BUSTLE AUTOLOADER!
      addXPart("engine",      new THREE.BoxGeometry(1.48, 0.68, 1.35), 0, 1.04, -1.85);
      addXPart("radiator",    new THREE.BoxGeometry(1.85, 0.16, 0.95), 0, 1.44, -2.42);
      addXPart("intercooler", new THREE.BoxGeometry(1.20, 0.26, 0.42), 0, 1.12, -1.18);
      addXPart("gearbox",     new THREE.BoxGeometry(1.82, 0.42, 0.56), 0, 0.98, -2.76);
      addXPart("transfer",    new THREE.BoxGeometry(2.48, 0.32, 0.36), 0, 0.94, -3.04);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), 0, 0.98, -2.35, Math.PI / 2);

      const torsionMat = makeXrayMat();
      xrayParts.tieRods = torsionMat;
      for (let k = 0; k < 6; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.74, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.76, tz); bar.renderOrder = 10; xrayGroup.add(bar);
      }

      const turX = new THREE.Group(); turX.position.set(0, 1.56, 0.14); xrayGroup.add(turX);
      const matBreech = new THREE.MeshBasicMaterial({ color: 0x2de08b, transparent: true, opacity: 0.94, depthTest: false });
      const matRack   = new THREE.MeshBasicMaterial({ color: 0xffbe0b, transparent: true, opacity: 0.92, depthTest: false });
      const matRam    = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.92, depthTest: false });

      const gunPivotX = new THREE.Group();
      gunPivotX.position.set(0, 0.46, 1.50); turX.add(gunPivotX);
      const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.08), matBreech);
      breechX.position.set(0, 0, -0.65); breechX.renderOrder = 12; gunPivotX.add(breechX);
      const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 5.2, 8), matBreech);
      barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 2.35); barrelX.renderOrder = 11; gunPivotX.add(barrelX);

      // 12-Round Ready-Rack in Cockerill 3105 Rear Bustle (1-to-1 shell removal!)
      const rackShells = [];
      for (let r = 0; r < 12; r++) {
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.98, 6), matRack);
        sh.rotation.x = Math.PI / 2;
        sh.position.set(-0.77 + r * 0.14, 0.48, -1.68);
        sh.renderOrder = 11; turX.add(sh); rackShells.push(sh);
      }
      const ramShell = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 1.04, 8), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.98, depthTest: false }));
      ramShell.rotation.x = Math.PI / 2; ramShell.position.set(0, 0.46, -1.15); ramShell.visible = false; ramShell.renderOrder = 13; turX.add(ramShell);
      const ramRod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.25), matRam);
      ramRod.position.set(0, 0.46, -1.95); ramRod.renderOrder = 12; turX.add(ramRod);
      p140XrayAnim = { turX, gunPivotX, breechX, rackShells, ramShell, ramRod };
    } else if (spec.isShilka) {
      // AUTHENTIC ZSU-23-4 "SHILKA" X-RAY: GM-575 Rear V-6R Engine + DG4M-1 Radar APU + Live Quad-23mm Turret & 1RL33 Gun Dish!
      addXPart("engine",      new THREE.BoxGeometry(1.22, 0.56, 1.04), 0, 0.98, -1.78);
      addXPart("radiator",    new THREE.BoxGeometry(1.52, 0.14, 0.86), 0, 1.34, -2.26);
      addXPart("intercooler", new THREE.CylinderGeometry(0.24, 0.24, 0.44, 12), 0.62, 1.02, -1.60, Math.PI / 2);
      addXPart("gearbox",     new THREE.BoxGeometry(1.46, 0.36, 0.46), 0, 0.94, -2.62);
      addXPart("transfer",    new THREE.BoxGeometry(2.12, 0.28, 0.32), 0, 0.90, -2.88);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.08, 0.08, 0.60, 8), 0, 0.94, -2.20, Math.PI / 2);

      const drvSeatX = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.44), new THREE.MeshBasicMaterial({ color: 0x90e0ef, transparent: true, opacity: 0.72, depthTest: false }));
      drvSeatX.position.set(-0.42, 0.98, 1.78); drvSeatX.renderOrder = 10; xrayGroup.add(drvSeatX);
      const apuX = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.40, 0.76), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.62, depthTest: false }));
      apuX.position.set(0.52, 0.98, 1.62); apuX.renderOrder = 10; xrayGroup.add(apuX);
      const fuelX = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.88), new THREE.MeshBasicMaterial({ color: 0x3a86ff, transparent: true, opacity: 0.68, depthTest: false }));
      fuelX.position.set(0.62, 0.96, -0.92); fuelX.renderOrder = 10; xrayGroup.add(fuelX);

      const torsionMat = makeXrayMat();
      xrayParts.tieRods = torsionMat;
      for (let k = 0; k < 6; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 2.46, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.70, tz); bar.renderOrder = 10;
        xrayGroup.add(bar);
      }

      const matTurX  = new THREE.MeshBasicMaterial({ color: 0x2de08b, transparent: true, opacity: 0.92, depthTest: false });
      const matAmmoX = new THREE.MeshBasicMaterial({ color: 0xffbe0b, transparent: true, opacity: 0.88, depthTest: false });
      const matRadX  = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.86, depthTest: false });

      const turX = new THREE.Group();
      turX.position.set(0, 1.48, -0.05);
      xrayGroup.add(turX);

      const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.045, 8, 22), matRadX);
      tRing.rotation.x = Math.PI / 2; tRing.position.y = 0.04; tRing.renderOrder = 11; turX.add(tRing);

      const ammoBoxesX = [];
      for (const sx of [-1, 1]) {
        const boxX = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.84), matAmmoX);
        boxX.position.set(sx * 0.84, 0.34, -0.18); boxX.renderOrder = 11; turX.add(boxX);
        ammoBoxesX.push(boxX);
      }
      const radarCabX = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.44, 0.56), matRadX);
      radarCabX.position.set(0, 0.38, -0.78); radarCabX.renderOrder = 11; turX.add(radarCabX);

      const radarX = new THREE.Group();
      radarX.position.set(0, 1.56, -0.78);
      const dishCoreX = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.36, 0.14, 14), matRadX);
      dishCoreX.rotation.x = Math.PI / 2; dishCoreX.renderOrder = 11; radarX.add(dishCoreX);
      const feedX = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.50, 8), matRadX);
      feedX.rotation.x = Math.PI / 2; feedX.position.z = 0.28; feedX.renderOrder = 11; radarX.add(feedX);
      turX.add(radarX);

      const gunX = new THREE.Group();
      gunX.position.set(0, 0.42, 1.12);
      turX.add(gunX);

      const barrelsX = [];
      const bOffsetsX = [[-0.34, 0.12], [0.34, 0.12], [-0.34, -0.12], [0.34, -0.12]];
      for (const [bx, by] of bOffsetsX) {
        const bGrpX = new THREE.Group();
        bGrpX.position.set(bx, by, 0);
        const breech = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.56), matTurX);
        breech.position.z = -0.12; breech.renderOrder = 12; bGrpX.add(breech);
        const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 2.38, 7), matTurX);
        brl.rotation.x = Math.PI / 2; brl.position.z = 1.32; brl.renderOrder = 11; bGrpX.add(brl);
        gunX.add(bGrpX);
        barrelsX.push(bGrpX);
      }
      shilkaXrayAnim = { turX, gunX, radarX, barrelsX, ammoBoxesX };
    } else if (spec.isTracked) {
      // AUTHENTIC T-72B X-RAY INTERNALS + LIVE ANIMATED AZ-184 CAROUSEL AUTOLOADER!
      addXPart("engine",      new THREE.BoxGeometry(1.42, 0.68, 1.15), 0, 1.02, -1.78);
      addXPart("radiator",    new THREE.BoxGeometry(1.78, 0.16, 0.96), 0, 1.44, -2.35);
      addXPart("intercooler", new THREE.CylinderGeometry(0.30, 0.30, 0.48, 12), 0.74, 1.12, -1.52, Math.PI / 2);
      addXPart("gearbox",     new THREE.BoxGeometry(1.88, 0.44, 0.52), 0, 0.96, -2.74);
      addXPart("transfer",    new THREE.BoxGeometry(2.58, 0.34, 0.36), 0, 0.94, -3.02);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), 0, 0.96, -2.32, Math.PI / 2);

      const matArmorX = new THREE.MeshBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.48, depthTest: false });
      const glacisX = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 1.45), matArmorX);
      glacisX.position.set(0, 1.24, 2.55); glacisX.rotation.x = 0.24; glacisX.renderOrder = 10; xrayGroup.add(glacisX);
      const fuelX = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.98), new THREE.MeshBasicMaterial({ color: 0x3a86ff, transparent: true, opacity: 0.68, depthTest: false }));
      fuelX.position.set(0.78, 1.04, 2.02); fuelX.renderOrder = 10; xrayGroup.add(fuelX);
      const drvSeatX = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.50), new THREE.MeshBasicMaterial({ color: 0x90e0ef, transparent: true, opacity: 0.72, depthTest: false }));
      drvSeatX.position.set(0, 1.06, 1.92); drvSeatX.renderOrder = 10; xrayGroup.add(drvSeatX);

      const torsionMat = makeXrayMat();
      xrayParts.tieRods = torsionMat;
      for (let k = 0; k < 6; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.86, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.74, tz); bar.renderOrder = 10;
        xrayGroup.add(bar);
      }

      const matShellWar = new THREE.MeshBasicMaterial({ color: 0xffbe0b, transparent: true, opacity: 0.95, depthTest: false });
      const matShellChg = new THREE.MeshBasicMaterial({ color: 0xff6b35, transparent: true, opacity: 0.92, depthTest: false });
      const matLoaderSt = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.88, depthTest: false });
      const matBreechX  = new THREE.MeshBasicMaterial({ color: 0x2de08b, transparent: true, opacity: 0.95, depthTest: false });

      const carouselBase = new THREE.Group();
      carouselBase.position.set(0, 0.96, 0.16);
      xrayGroup.add(carouselBase);

      const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.055, 8, 24), matLoaderSt);
      ringMesh.rotation.x = Math.PI / 2; ringMesh.renderOrder = 11; carouselBase.add(ringMesh);

      const carouselRotor = new THREE.Group();
      carouselBase.add(carouselRotor);
      const carouselShells = [];
      for (let r = 0; r < 22; r++) {
        const ang = (r / 22) * Math.PI * 2;
        const slot = new THREE.Group();
        slot.rotation.y = ang;
        const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.56, 6), matShellWar);
        proj.rotation.x = Math.PI / 2; proj.position.set(0, 0.05, 0.80); proj.renderOrder = 11; slot.add(proj);
        const chg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.42, 6), matShellChg);
        chg.rotation.x = Math.PI / 2; chg.position.set(0, -0.05, 0.86); chg.renderOrder = 11; slot.add(chg);
        carouselRotor.add(slot);
        carouselShells.push(slot);
      }

      const turretXray = new THREE.Group();
      turretXray.position.set(0, 1.62, 0.16);
      xrayGroup.add(turretXray);

      const gunPivotX = new THREE.Group();
      gunPivotX.position.set(0, 0.42, 1.25); turretXray.add(gunPivotX);
      const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.40, 0.98), matBreechX);
      breechX.position.set(0, 0, -0.60); breechX.renderOrder = 12; gunPivotX.add(breechX);
      const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 4.6, 8), matBreechX);
      barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 2.10); barrelX.renderOrder = 11; gunPivotX.add(barrelX);

      const hoistGrp = new THREE.Group();
      hoistGrp.position.set(0, -0.58, -0.52);
      const hoistTray = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.10, 0.95), matLoaderSt);
      hoistTray.renderOrder = 12; hoistGrp.add(hoistTray);
      const liftProj = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.62, 8), matShellWar);
      liftProj.rotation.x = Math.PI / 2; liftProj.position.set(0, 0.09, 0.18); liftProj.renderOrder = 13; hoistGrp.add(liftProj);
      const liftChg = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.44, 8), matShellChg);
      liftChg.rotation.x = Math.PI / 2; liftChg.position.set(0, 0.09, -0.34); liftChg.renderOrder = 13; hoistGrp.add(liftChg);
      hoistGrp.visible = false;
      turretXray.add(hoistGrp);

      const rammerRod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.15), matLoaderSt);
      rammerRod.position.set(0, 0.42, -1.22); rammerRod.renderOrder = 12; turretXray.add(rammerRod);

      const spentStub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.068, 0.16, 8), new THREE.MeshBasicMaterial({ color: 0xff3b5c, transparent: true, opacity: 0.95, depthTest: false }));
      spentStub.rotation.x = Math.PI / 2; spentStub.visible = false; spentStub.renderOrder = 13; turretXray.add(spentStub);

      tankXrayAnim = { carouselRotor, carouselShells, turretXray, gunPivotX, breechX, hoistGrp, liftProj, liftChg, rammerRod, spentStub, spinAngle: 0 };
    } else {
      // v17.6.1 UNIFIED HULL-CLAMPED X-RAY ENGINE & DRIVETRAIN POSITIONS (All 25 Wheeled Vehicles!)
      const L = engLayout;
      addXPart("engine",      new THREE.BoxGeometry(L.engW, L.engH, L.engL), 0, L.engY, L.engZ);
      addXPart("radiator",    new THREE.BoxGeometry(L.radW, L.radH, 0.14),   0, L.radY, L.radZ);
      addXPart("intercooler", new THREE.BoxGeometry(L.icW,  L.icH,  0.12),   0, L.icY,  L.icZ);
      addXPart("gearbox",     new THREE.BoxGeometry(Math.min(0.48, L.engW * 0.72), Math.min(0.36, L.engH * 0.68), L.gbL), 0, Math.max(0.36, L.engY - 0.12), L.gbZ);
      addXPart("transfer",    new THREE.BoxGeometry(Math.min(0.46, L.engW * 0.68), Math.min(0.32, L.engH * 0.60), L.tfL), 0, Math.max(0.34, L.engY - 0.16), L.tfZ);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.065, 0.065, L.dsLen, 8), 0, L.dsY, L.dsZ, Math.PI / 2);
      addXPart("tieRods",     new THREE.BoxGeometry(spec.bodyWidth * 0.84, 0.09, 0.09), 0, L.axleY, L.frontWz);
      addXPart("crankshaft",  new THREE.CylinderGeometry(0.075, 0.075, Math.max(0.46, L.engL * 0.88), 8), 0, L.engY - 0.12, L.engZ, Math.PI / 2);
      addXPart("rearAxle",    new THREE.CylinderGeometry(0.055, 0.055, spec.bodyWidth * 0.86, 8), 0, L.axleY + 0.02, L.rearWz, 0, Math.PI / 2);
      const xraySuspList = [];
      const xrayBrakeList = [];
      for (let wi = 0; wi < spec.wheels.length; wi++) {
        const wd = spec.wheels[wi];
        const cornerKey = (wd.z >= 0) ? (wd.x < 0 ? "shockFL" : "shockFR") : (wd.x < 0 ? "shockRL" : "shockRR");
        const sMat = makeXrayMat();
        const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.58, 6), sMat);
        const baseY = L.suspBaseY;
        sk.position.set(wd.x * 0.82, baseY, wd.z);
        sk.renderOrder = 10;
        xrayGroup.add(sk);
        xraySuspList.push({ mesh: sk, mat: sMat, baseY, partKey: cornerKey });

        // v16.7 X-Ray Brake Rotor/Caliper Disc at each wheel!
        const bMat = makeXrayMat();
        const brk = new THREE.Mesh(new THREE.CylinderGeometry(spec.wheelRadius * 0.52, spec.wheelRadius * 0.52, 0.12, 10), bMat);
        brk.rotation.z = Math.PI / 2;
        brk.position.set(wd.x * 0.90, (wd.y || 0.25) + 0.08, wd.z);
        brk.renderOrder = 10;
        xrayGroup.add(brk);
        xrayBrakeList.push({ mesh: brk, mat: bMat });
      }
      xrayParts._suspList = xraySuspList;
      xrayParts._brakeList = xrayBrakeList;
    }

    // v15.9 Tracked Tank X-Ray: Left & Right Destroyable Track Runs (aligned to actual roadwheel track X!)
    if (spec.isTracked) {
      const trkLen = (spec.bodyLen || 6.4) * 0.88;
      const trkX = (spec.wheels && spec.wheels.length > 0) ? Math.abs(spec.wheels[0].x) : ((spec.bodyWidth || 3.2) * 0.44);
      addXPart("trackL", new THREE.BoxGeometry(0.54, 0.72, trkLen), -trkX, 0.48, 0);
      addXPart("trackR", new THREE.BoxGeometry(0.54, 0.72, trkLen),  trkX, 0.48, 0);
    }

    // v18.0 DYNAMIC BM-21 GRAD 40-ROCKET PITCHING X-RAY RACK + ARMORED COMBAT MODULES IN X-RAY!
    let gradXrayAnim = null;
    if (spec.id === "bm21") {
      const gradTurX = new THREE.Group();
      gradTurX.position.set(0, 1.44, -2.05);
      xrayGroup.add(gradTurX);
      const gradPodX = new THREE.Group();
      gradPodX.position.set(0, 0.92, 0);
      gradTurX.add(gradPodX);
      const matGradFrame = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48, wireframe: true, depthTest: false });
      const frameM = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.04, 3.12), matGradFrame);
      frameM.position.set(0, 0.22, 0.25); frameM.renderOrder = 11; gradPodX.add(frameM);
      const matGradRocket = new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.95, depthTest: false });
      const gradRocketsX = [];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 10; col++) {
          const rk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.85, 6), matGradRocket);
          rk.rotation.x = Math.PI / 2;
          rk.position.set(-0.92 + col * 0.204, -0.08 + row * 0.21, 0.25);
          rk.renderOrder = 12;
          gradPodX.add(rk);
          gradRocketsX.push(rk);
        }
      }
      gradXrayAnim = { gradTurX, gradPodX, gradRocketsX };
    }

    // Combat X-Ray Modules: Turret Ring, LWS Sensor Mast, Secondary Barrel & Komodo/BTR Ammo Box!
    let combatXrayMods = null;
    const isArmoredX = (spec.isTracked || spec.id === "btr80" || spec.id === "komodo_turret" || spec.id === "komodo_std" || spec.id === "komodo_recon");
    if (isArmoredX) {
      const mkModMat = () => new THREE.MeshBasicMaterial({ color: 0x2de08b, transparent: true, opacity: 0.90, depthTest: false });
      const ringMat = mkModMat(), lwsMat = mkModMat(), secMat = mkModMat(), ammoMat = new THREE.MeshBasicMaterial({ color: 0xffbe0b, transparent: true, opacity: 0.88, depthTest: false });
      const ringY = spec.isSchreckensfurst ? 1.66 : (spec.id === "harimau" ? 1.54 : (spec.id === "t72" ? 1.58 : 1.72));
      const ringZ = spec.isSchreckensfurst ? -0.38 : (spec.id === "harimau" ? 0.14 : (spec.id === "t72" ? 0.16 : 0.0));
      const ringRad = spec.isSchreckensfurst ? 1.15 : (spec.isTracked ? 0.95 : 0.52);
      const ringX = new THREE.Mesh(new THREE.TorusGeometry(ringRad, 0.085, 8, 22), ringMat);
      ringX.rotation.x = Math.PI / 2; ringX.position.set(0, ringY, ringZ); ringX.renderOrder = 12; xrayGroup.add(ringX);

      // v18.3 EXACT PIXEL-MATCHED SECONDARY AUTOCANNON / MG X-RAY ALIGNMENT!
      const modTurX = new THREE.Group();
      if (tankTurretPivot) {
        modTurX.position.copy(tankTurretPivot.position);
      } else if (btrTurretPivot) {
        modTurX.position.copy(btrTurretPivot.position);
      } else {
        modTurX.position.set(0, ringY, ringZ);
      }
      xrayGroup.add(modTurX);

      const lwsX = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.30), lwsMat);
      lwsX.position.set(spec.isSchreckensfurst ? -0.68 : -0.56, spec.isSchreckensfurst ? 1.44 : 0.95, spec.isSchreckensfurst ? 0.15 : 0.22);
      lwsX.renderOrder = 12; modTurX.add(lwsX);

      const secPivotX = new THREE.Group();
      if (p140RwsPivot && p140RwsGunPitch) {
        secPivotX.position.set(
          p140RwsPivot.position.x + p140RwsGunPitch.position.x,
          p140RwsPivot.position.y + p140RwsGunPitch.position.y,
          p140RwsPivot.position.z + p140RwsGunPitch.position.z
        );
      } else if (btrGunGroup) {
        secPivotX.position.copy(btrGunGroup.position);
      } else {
        secPivotX.position.set(spec.isSchreckensfurst ? 0.62 : 0.45, 1.32, 0.18);
      }
      const secLen = spec.isSchreckensfurst ? 2.45 : (spec.id === "komodo_turret" ? 2.15 : 1.48);
      const secBarX = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.058, secLen, 8), secMat);
      secBarX.rotation.x = Math.PI / 2; secBarX.position.set(0, 0, secLen * 0.5 + 0.12);
      secBarX.renderOrder = 12; secPivotX.add(secBarX); modTurX.add(secPivotX);

      let lightAmmoBoxX = null;
      if (!spec.isTracked) {
        lightAmmoBoxX = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.56), ammoMat);
        lightAmmoBoxX.position.set(0, -0.18, -0.12); lightAmmoBoxX.renderOrder = 12; modTurX.add(lightAmmoBoxX);
      }
      combatXrayMods = { ringMat, lwsMat, secMat, modTurX, secPivotX, lightAmmoBoxX };
    }

    const shellMaterials = [matPaint, matTrim, matGalv, matMetal, matCarbon, ...(chassis.userData.extraShellMats || [])];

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
      const strutMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.0, 8), matSpring); root.add(strutMesh);
      const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 1.0), matMetal); root.add(armMesh);
      wheelAssemblies.push({ def: wDef, mount, steerPivot, camberPivot, spinGroup, tireRubberGroup, strutMesh, armMesh, baseRadius: wRad, radius: wRad * initTireScale });
    }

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

      applyUpgrades(state) {
        if (!state) return;
        this.baseColor.set(state.paintColor || spec.color);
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
        const cDef = KK.CARGO_TYPES[cargoTypeId] || KK.CARGO_TYPES.standard;
        const cMat = new THREE.MeshStandardMaterial({ color: cDef.color, roughness: 0.78 });
        for (let i = 0; i < count; i++) {
          const row = Math.floor(i / 2), col = i % 2;
          const mesh = (cargoTypeId === "fuel_drums")
            ? new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.68, 10), cMat)
            : new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.62), cMat);
          mesh.position.set((col - 0.5) * 0.70, 0.28 + Math.floor(row / 3) * 0.56, 0.42 - (row % 3) * 0.70);
          mesh.castShadow = true; cargoGroup.add(mesh); cargoMeshes.push(mesh);
        }
        if (count > 0 && strapped) {
          for (let s = 0; s < 2; s++) {
            const st = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.05, 0.08), strapMat);
            st.position.set(0, 0.58, 0.35 - s * 0.75); strapGroup.add(st);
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
          engineBay.visible = (this.hoodOpenCurrent > 0.02 || !!state.xrayActive);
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
        const baseGlossR = (vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "porsche_dakar" || vehicleId === "wrx" || vehicleId === "evo" || vehicleId === "nsx_typer" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12") ? 0.14 : 0.36;
        matPaint.roughness = Math.min(0.96, baseGlossR + dirt * 0.68 + snow * 0.52);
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

        // Real-Time X-Ray Mechanical View ([X] Hold)!
        const isXray = !!state.xrayActive;
        xrayGroup.visible = isXray;
        if (isXray && xrayParts._suspList) {
          const xhObj = state.xrayHealth || {};
          const wOffs = state.wheelOffsets || [];
          for (let si = 0; si < xrayParts._suspList.length; si++) {
            const it = xrayParts._suspList[si];
            const sHp = (xhObj[it.partKey] !== undefined) ? xhObj[it.partKey] : (xhObj.shocksAvg !== undefined ? xhObj.shocksAvg : 100);
            const flashRedS = (Math.sin(performance.now() * 0.018) > 0) ? 0xff1a1a : 0x4a0000;
            const sCol = sHp <= 10 ? flashRedS : (sHp > 65 ? 0x2de08b : (sHp > 30 ? 0xffbe0b : 0xff3b3b));
            it.mat.color.setHex(sCol);
            const comp = wOffs[si] || 0;
            it.mesh.position.y = it.baseY + comp * 0.55;
            it.mesh.scale.y = Math.max(0.55, Math.min(1.35, 1.0 - comp * 0.7));
          }
          if (xrayParts._brakeList) {
            const bHp = xhObj.brakePads !== undefined ? xhObj.brakePads : 100;
            const flashRedB = (Math.sin(performance.now() * 0.018) > 0) ? 0xff1a1a : 0x4a0000;
            const bCol = (state.brakeHeat > 0.55) ? 0xff6b1a : (bHp <= 10 ? flashRedB : (bHp > 65 ? 0x2de08b : (bHp > 30 ? 0xffbe0b : 0xff3b3b)));
            for (let bi = 0; bi < xrayParts._brakeList.length; bi++) {
              xrayParts._brakeList[bi].mat.color.setHex(bCol);
            }
          }
        }
        for (const sm of shellMaterials) {
          sm.transparent = isXray;
          sm.opacity = isXray ? 0.22 : 1.0;
          sm.depthWrite = !isXray;
        }
        const hColor = (pct) => {
          if (pct > 68) return 0x00ff88;
          if (pct > 36) return 0xffd166;
          return 0xff2a4a;
        };
        if (isXray && state.xrayHealth) {
          const xh = state.xrayHealth;
          if (xrayParts.engine)      xrayParts.engine.color.setHex(hColor(xh.engine));
          if (xrayParts.radiator)    xrayParts.radiator.color.setHex(hColor(xh.radiator));
          if (xrayParts.intercooler) xrayParts.intercooler.color.setHex(hColor(xh.intercooler));
          if (xrayParts.gearbox)     xrayParts.gearbox.color.setHex(hColor(xh.gearbox));
          if (xrayParts.transfer)    xrayParts.transfer.color.setHex(hColor(xh.transfer));
          if (xrayParts.driveshaft)  xrayParts.driveshaft.color.setHex(hColor(xh.driveshaft));
          if (xrayParts.tieRods)     xrayParts.tieRods.color.setHex(hColor(xh.tieRods));
          if (xrayParts.trackL)      xrayParts.trackL.color.setHex(hColor(state.trackL !== undefined ? state.trackL : 100));
          if (xrayParts.trackR)      xrayParts.trackR.color.setHex(hColor(state.trackR !== undefined ? state.trackR : 100));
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
          tankXrayAnim.turretXray.rotation.y = typeof state.turretYaw === "number" ? state.turretYaw : 0;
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
          combatXrayMods.ringMat.color.setHex(hColor(mods.turretRing !== undefined ? mods.turretRing : 100));
          combatXrayMods.lwsMat.color.setHex(hColor(mods.lwsSensor !== undefined ? mods.lwsSensor : 100));
          combatXrayMods.secMat.color.setHex(hColor(mods.secBarrel !== undefined ? mods.secBarrel : 100));
          const tYawMod = typeof state.turretYaw === "number" ? state.turretYaw : 0;
          if (combatXrayMods.modTurX) combatXrayMods.modTurX.rotation.y = tYawMod;
          if (combatXrayMods.secPivotX) {
            const rYawMod = typeof state.rwsYaw === "number" ? state.rwsYaw : tYawMod;
            combatXrayMods.secPivotX.rotation.y = rYawMod - tYawMod;
            combatXrayMods.secPivotX.rotation.x = -(state.rwsPitch || state.gunPitch || 0);
          }
          if (tankXrayAnim && tankXrayAnim.breechX && tankXrayAnim.breechX.material) {
            tankXrayAnim.breechX.material.color.setHex(hColor(Math.min(mods.gunBreech ?? 100, mods.gunBarrel ?? 100)));
          }
          if (p140XrayAnim && p140XrayAnim.breechX && p140XrayAnim.breechX.material) {
            p140XrayAnim.breechX.material.color.setHex(hColor(Math.min(mods.gunBreech ?? 100, mods.gunBarrel ?? 100)));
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
          p140XrayAnim.turX.rotation.y = typeof state.turretYaw === "number" ? state.turretYaw : 0;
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

        // Exhaust backfire flash
        hlGroundGlow.visible = !!state.headlights;
        blGroundGlow.visible = !!state.braking;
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
};