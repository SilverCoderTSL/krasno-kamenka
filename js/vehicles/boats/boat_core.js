// ============================================================================
// js/boats.js (v15.3.1 ONLINE) — Museum-Grade Naval Models & 60 FPS Optimization!
// • Faceted Sculpted Hulls + Procedural Naval CanvasTextures ("770", "D-144", "STRELA-X1")
// • Single Shared Pooled Bridge Searchlight (Zero per-boat shader tax!)
// • Realistic Full-Scale Vessels:
//   - Projekt 12322 "Zubr" LCAC Hovercraft (52m × 22m, 150t, 6 Bays, Pleated Skirt, AK-630 CIWS)
//   - Projekt 11770 "Serna" Tank Landing Barge (28m × 9.2m, 75t, Chined Hull, Ramp Winches)
//   - Krasnaya Utility Patrol Boat (14.8m × 5.0m, 4.5t, Deep-V Planing Hull, Twin Outboards)
//   - Strela-X1 Offshore Speedboat (9.4m × 2.5m, 155 km/h, Stepped Hull, Cockpit & Aero Wing)
// • Shipmaster Deck Lock [U], Anchor [Space], Nav Lights [L], Searchlight [K]
// ============================================================================
window.KK = window.KK || {};

KK.BoatManager = class BoatManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.spawnedBoats = [];
    this.activeBoat = null;
    this.remoteBoats = new Map();
    this.wavePhase = 0;
    this.chopPhase = 0;

    // Reusable scratch math objects (zero per-frame GC allocations!)
    this._tmpQ = new THREE.Quaternion();
    this._tmpE = new THREE.Euler(0, 0, 0, "YXZ");
    this._tmpV = new THREE.Vector3();
    this._tmpT = new THREE.Vector3();

    // v20.1 SINGLE SHARED POOLED SEARCHLIGHT (Always visible=true, intensity=0 when off — zero shader-recompile freeze!)
    this.sharedSpotLight = new THREE.SpotLight(0xdaf6ff, 0.0, 320, 0.56, 0.48, 1.0);
    this.sharedSpotLight.visible = true;
    this.sharedSpotTarget = new THREE.Object3D();
    this.sharedSpotLight.target = this.sharedSpotTarget;
    this.scene.add(this.sharedSpotLight);
    this.scene.add(this.sharedSpotTarget);

    // Cached procedural naval textures
    this._texCache = {};
    this._initBoatWake();
  }

  _initBoatWake() {
    // High-detail turbulent sea-foam ribbon texture (seamless V-scroll, soft lateral edges)
    const c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 256, 512);
    // Soft aerated turquoise-white core band
    const baseG = g.createLinearGradient(0, 0, 256, 0);
    baseG.addColorStop(0.0, "rgba(180,238,255,0)");
    baseG.addColorStop(0.22, "rgba(210,248,255,0.42)");
    baseG.addColorStop(0.50, "rgba(255,255,255,0.82)");
    baseG.addColorStop(0.78, "rgba(210,248,255,0.42)");
    baseG.addColorStop(1.0, "rgba(180,238,255,0)");
    g.fillStyle = baseG;
    g.fillRect(0, 0, 256, 512);
    // Organic churning foam lace & bubbly eddies
    for (let i = 0; i < 140; i++) {
      const x = 36 + Math.random() * 184;
      const y = Math.random() * 512;
      const rx = 6 + Math.random() * 24;
      const ry = 14 + Math.random() * 38;
      const edgeFade = 1.0 - Math.min(1, Math.abs(x - 128) / 112);
      const a = edgeFade * (0.14 + Math.random() * 0.24);
      const grd = g.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
      grd.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`);
      grd.addColorStop(0.55, `rgba(215,248,255,${(a * 0.5).toFixed(3)})`);
      grd.addColorStop(1, "rgba(185,238,255,0)");
      g.fillStyle = grd;
      g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
    }
    const texWash = new THREE.CanvasTexture(c);
    texWash.wrapS = THREE.ClampToEdgeWrapping;
    texWash.wrapT = THREE.RepeatWrapping;

    // Crisp foaming Kelvin V-wave crest texture
    const ck = document.createElement("canvas");
    ck.width = 128; ck.height = 256;
    const gk = ck.getContext("2d");
    gk.clearRect(0, 0, 128, 256);
    const kg = gk.createLinearGradient(0, 0, 128, 0);
    kg.addColorStop(0.0, "rgba(200,244,255,0)");
    kg.addColorStop(0.35, "rgba(235,252,255,0.65)");
    kg.addColorStop(0.55, "rgba(255,255,255,0.96)");
    kg.addColorStop(0.80, "rgba(205,245,255,0.38)");
    kg.addColorStop(1.0, "rgba(180,235,255,0)");
    gk.fillStyle = kg;
    gk.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 65; i++) {
      const x = 24 + Math.random() * 80, y = Math.random() * 256;
      const r = 5 + Math.random() * 14;
      const gr = gk.createRadialGradient(x, y, 0.5, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,0.35)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      gk.fillStyle = gr;
      gk.beginPath(); gk.arc(x, y, r, 0, Math.PI * 2); gk.fill();
    }
    const texKelvin = new THREE.CanvasTexture(ck);
    texKelvin.wrapS = THREE.ClampToEdgeWrapping;
    texKelvin.wrapT = THREE.RepeatWrapping;

    const MAX_PTS = 56;
    const makeRibbon = (tex, opacity) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(MAX_PTS * 2 * 3);
      const uv  = new Float32Array(MAX_PTS * 2 * 2);
      const col = new Float32Array(MAX_PTS * 2 * 3);
      const idx = [];
      for (let i = 0; i < MAX_PTS - 1; i++) {
        const a = i * 2, b = a + 1, c2 = a + 2, d = a + 3;
        idx.push(a, c2, b, b, c2, d);
      }
      geo.setIndex(idx);
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const mat = new THREE.MeshBasicMaterial({
        map: tex, vertexColors: true, transparent: true, opacity,
        side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 12;
      return { mesh, geo, pos, uv, col, mat };
    };

    const grp = new THREE.Group();
    grp.visible = false;
    const wash = makeRibbon(texWash, 0.78);
    const kelvinL = makeRibbon(texKelvin, 0.85);
    const kelvinR = makeRibbon(texKelvin, 0.85);
    grp.add(wash.mesh, kelvinL.mesh, kelvinR.mesh);
    this.scene.add(grp);

    this.boatWake = {
      grp, wash, kelvinL, kelvinR, texWash, texKelvin,
      maxPts: MAX_PTS, trail: [], boatId: null, uvDist: 0
    };
  }

  _buildFacetedMesh(verts, faces, mat, uvScale = 0.08) {
    const pos = [], uvs = [];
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
    mesh.receiveShadow = true;
    return mesh;
  }

  // v32.11.2 HIGH-FPS DRAW-CALL BATCHER: Merges static sub-meshes sharing the same material into 1 BufferGeometry!
  // Preserves 100% identical museum-grade detail while cutting 600+ battleship draw calls down to ~50!
  _mergeStaticGroupByMaterial(root, skipSet = null) {
    if (!root) return;
    root.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const relMat = new THREE.Matrix4();
    const byMat = new Map();
    const toRemove = [];

    const collect = (node) => {
      if (skipSet && skipSet.has(node)) return;
      if (node.isMesh && node.geometry && node.material && !Array.isArray(node.material)) {
        const mat = node.material;
        if (!byMat.has(mat)) byMat.set(mat, []);
        byMat.get(mat).push(node);
        toRemove.push(node);
        return;
      }
      const ch = node.children;
      for (let i = 0; i < ch.length; i++) collect(ch[i]);
    };
    const topKids = root.children.slice();
    for (let i = 0; i < topKids.length; i++) collect(topKids[i]);

    for (const [mat, meshes] of byMat.entries()) {
      if (meshes.length <= 1) {
        // Leave single-mesh materials untouched
        const idx = toRemove.indexOf(meshes[0]);
        if (idx >= 0) toRemove.splice(idx, 1);
        continue;
      }
      let totalVerts = 0;
      const prepared = [];
      for (let i = 0; i < meshes.length; i++) {
        const m = meshes[i];
        const g0 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        relMat.multiplyMatrices(invRoot, m.matrixWorld);
        g0.applyMatrix4(relMat);
        if (!g0.attributes.normal) g0.computeVertexNormals();
        const posAttr = g0.attributes.position;
        if (!posAttr) { g0.dispose(); continue; }
        totalVerts += posAttr.count;
        prepared.push(g0);
      }
      if (totalVerts === 0) continue;
      const posArr = new Float32Array(totalVerts * 3);
      const normArr = new Float32Array(totalVerts * 3);
      const uvArr = new Float32Array(totalVerts * 2);
      let vOff = 0;
      for (let i = 0; i < prepared.length; i++) {
        const g0 = prepared[i];
        const pa = g0.attributes.position;
        const na = g0.attributes.normal;
        const ua = g0.attributes.uv;
        const cnt = pa.count;
        posArr.set(pa.array, vOff * 3);
        if (na && na.array.length >= cnt * 3) normArr.set(na.array.subarray(0, cnt * 3), vOff * 3);
        if (ua && ua.array.length >= cnt * 2) uvArr.set(ua.array.subarray(0, cnt * 2), vOff * 2);
        vOff += cnt;
        g0.dispose();
      }
      const mergedGeo = new THREE.BufferGeometry();
      mergedGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      mergedGeo.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
      mergedGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
      const mergedMesh = new THREE.Mesh(mergedGeo, mat);
      root.add(mergedMesh);
    }

    for (let i = 0; i < toRemove.length; i++) {
      const m = toRemove[i];
      if (m.parent) m.parent.remove(m);
      if (m.geometry && m.geometry.dispose) m.geometry.dispose();
    }
    // Prune now-empty static sub-groups
    const prune = (node) => {
      for (let i = node.children.length - 1; i >= 0; i--) {
        const c = node.children[i];
        if (skipSet && skipSet.has(c)) continue;
        if (!c.isMesh) {
          prune(c);
          if (c.children.length === 0) node.remove(c);
        }
      }
    };
    prune(root);
  }

  _getNavalTex(key) {
    if (this._texCache[key]) return this._texCache[key];
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 256;
    const ctx = cv.getContext("2d");

    if (key === "naval_steel" || key === "zubr_side" || key === "serna_side") {
      ctx.fillStyle = "#5f6e7a"; ctx.fillRect(0, 0, 512, 256);
      // Welded steel hull plate grid & subtle weathering
      ctx.strokeStyle = "rgba(22, 30, 38, 0.42)"; ctx.lineWidth = 2;
      for (let x = 0; x < 512; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
      for (let y = 0; y < 256; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
      // Vertical rust streaks below deck edge
      for (let r = 0; r < 14; r++) {
        const rx = (r * 37 + 19) % 490;
        const grad = ctx.createLinearGradient(0, 20, 0, 140 + (r % 3) * 30);
        grad.addColorStop(0, "rgba(116, 62, 36, 0.36)");
        grad.addColorStop(1, "rgba(116, 62, 36, 0.0)");
        ctx.fillStyle = grad;
        ctx.fillRect(rx, 20, 8 + (r % 4) * 3, 130);
      }
      if (key === "zubr_side") {
        // Bold Russian Navy Hull Number "770" + Naval Ensign Stripe!
        ctx.fillStyle = "#f2f6fa"; ctx.font = "900 84px monospace"; ctx.textAlign = "center";
        ctx.fillText("770", 145, 148);
        ctx.fillStyle = "#dce6f0"; ctx.font = "bold 22px monospace";
        ctx.fillText("PROJEKT 12322 • ZUBR", 348, 128);
        ctx.fillStyle = "#ffd166"; ctx.fillRect(250, 144, 195, 7);
      } else if (key === "serna_side") {
        ctx.fillStyle = "#f2f6fa"; ctx.font = "900 72px monospace"; ctx.textAlign = "center";
        ctx.fillText("D-144", 155, 146);
        ctx.fillStyle = "#dce6f0"; ctx.font = "bold 20px monospace";
        ctx.fillText("SERNA • 11770", 362, 136);
      }
    } else if (key === "steel_deck") {
      ctx.fillStyle = "#3e474e"; ctx.fillRect(0, 0, 512, 256);
      // Diamond treadplate & non-skid wear ribs
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let y = 0; y < 256; y += 16) {
        for (let x = 0; x < 512; x += 16) {
          ctx.fillRect(x + ((y / 16) % 2) * 8, y, 6, 3);
        }
      }
      // Tire track wear lanes
      ctx.fillStyle = "rgba(16, 20, 24, 0.25)";
      ctx.fillRect(0, 42, 512, 34); ctx.fillRect(0, 180, 512, 34);
    } else if (key === "hazard_ramp") {
      ctx.fillStyle = "#2d343b"; ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = "#ffd166";
      for (let x = -256; x < 768; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 24, 0); ctx.lineTo(x + 84, 52); ctx.lineTo(x + 60, 52); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x, 204); ctx.lineTo(x + 24, 204); ctx.lineTo(x + 84, 256); ctx.lineTo(x + 60, 256); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "rgba(180, 195, 210, 0.16)"; ctx.lineWidth = 3;
      for (let y = 64; y < 196; y += 18) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    } else if (key === "patrol_side") {
      ctx.fillStyle = "#194d78"; ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = "#f2f6fa"; ctx.fillRect(0, 0, 512, 58);
      ctx.fillStyle = "#d62828";
      ctx.beginPath(); ctx.moveTo(115, 0); ctx.lineTo(155, 0); ctx.lineTo(115, 256); ctx.lineTo(75, 256); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "900 38px monospace"; ctx.textAlign = "left";
      ctx.fillText("KRASNAYA-04", 185, 148);
    } else if (key === "strela_livery") {
      ctx.fillStyle = "#f4f7fa"; ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = "#d62828";
      ctx.beginPath(); ctx.moveTo(0, 95); ctx.lineTo(512, 65); ctx.lineTo(512, 138); ctx.lineTo(0, 152); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#141920";
      ctx.beginPath(); ctx.moveTo(0, 154); ctx.lineTo(512, 140); ctx.lineTo(512, 175); ctx.lineTo(0, 185); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "italic 900 34px monospace"; ctx.textAlign = "center";
      ctx.fillText("STRELA-X1", 275, 118);
    } else if (key === "bb_teak") {
      // Authentic Battleship Planked Teak Wood Deck with tarred black caulking seams & plank tone variation
      ctx.fillStyle = "#9a7c54"; ctx.fillRect(0, 0, 512, 256);
      for (let py = 0; py < 256; py += 12) {
        const shade = ((py * 17) % 19) - 9;
        ctx.fillStyle = `rgb(${152 + shade},${122 + shade},${82 + Math.round(shade * 0.7)})`;
        ctx.fillRect(0, py, 512, 11);
        ctx.fillStyle = "rgba(24,18,12,0.52)";
        ctx.fillRect(0, py + 11, 512, 1);
        // Staggered plank butt-joints
        const off = ((py / 12) % 3) * 140 + 40;
        for (let bx = off; bx < 512; bx += 192) {
          ctx.fillRect(bx, py, 2, 12);
        }
      }
    } else if (key === "bb_steel") {
      // Riveted Soviet Baltic Fleet Armored Hull Steel with horizontal strakes, weld seams & salt streaks
      ctx.fillStyle = "#6c7a86"; ctx.fillRect(0, 0, 512, 256);
      for (let sy = 0; sy < 256; sy += 32) {
        const d = ((sy * 13) % 11) - 5;
        ctx.fillStyle = `rgb(${106 + d},${119 + d},${131 + d})`;
        ctx.fillRect(0, sy, 512, 31);
        ctx.fillStyle = "rgba(20,28,36,0.45)";
        ctx.fillRect(0, sy + 31, 512, 1.5);
        // Rivet dots along strake seam
        ctx.fillStyle = "rgba(200,215,228,0.28)";
        for (let rx = 8; rx < 512; rx += 16) ctx.fillRect(rx, sy + 28, 2, 2);
      }
      ctx.strokeStyle = "rgba(22,30,38,0.38)"; ctx.lineWidth = 1.5;
      for (let x = 0; x < 512; x += 85) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
      for (let r = 0; r < 12; r++) {
        const rx = (r * 43 + 17) % 496;
        const grad = ctx.createLinearGradient(0, 0, 0, 145);
        grad.addColorStop(0, "rgba(110,60,34,0.28)");
        grad.addColorStop(1, "rgba(110,60,34,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(rx, 0, 6 + (r % 3) * 3, 145);
      }
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    if (key === "bb_teak") tex.repeat.set(0.14, 0.14);
    else if (key === "bb_steel") tex.repeat.set(0.08, 0.08);
    this._texCache[key] = tex;
    return tex;
  }

  getPortPadWorldPos(pt) {
    const yaw = pt.yaw || 0;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    return {
      x: pt.x + 26 * s,
      z: pt.z + 26 * c,
      seaY: (KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0) + 2.2
    };
  }

  getPortMoatSpawnPos(pt, boatSpec = null) {
    const yaw = pt.yaw || 0;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    // Exact front lip of each port's pier deck, plus generous deep-water offshore clearance so ships never ground!
    const pierLipZ = (pt.islandId === 2) ? 52.0 : ((pt.islandId === 4) ? 30.0 : ((pt.islandId === 1) ? 36.0 : ((pt.islandId === 5) ? 34.0 : 38.0)));
    if (boatSpec && (boatSpec.id === "marat" || boatSpec.id === "sovetsky_soyuz")) {
      // 184m–269m Capital Battleships launch well offshore in deep open water facing out to sea!
      const centerZ = pierLipZ + (boatSpec.id === "sovetsky_soyuz" ? 260.0 : 195.0);
      return { x: pt.x + centerZ * s, z: pt.z + centerZ * c, yaw: yaw };
    }
    if (boatSpec && (boatSpec.id === "liberty" || boatSpec.id === "lun_ekranoplan")) {
      // 112m Liberty Ship & 73.8m × 44m Lun-Class Ekranoplan spawn well offshore in open water facing out to sea!
      const centerZ = pierLipZ + (boatSpec.id === "lun_ekranoplan" ? 120.0 : 128.0);
      return { x: pt.x + centerZ * s, z: pt.z + centerZ * c, yaw: yaw };
    }
    if (boatSpec && (boatSpec.id === "zubr" || boatSpec.id === "serna")) {
      const offshoreDist = (boatSpec.id === "zubr") ? 74.0 : 58.0;
      const centerZ = pierLipZ + offshoreDist;
      return { x: pt.x + centerZ * s, z: pt.z + centerZ * c, yaw: yaw };
    }
    if (boatSpec && boatSpec.id === "patrol") {
      const centerZ = pierLipZ + 46.0;
      return { x: pt.x + centerZ * s, z: pt.z + centerZ * c, yaw: yaw };
    }
    // Strela-X1 launches cleanly offshore clear of the pier & shoals
    const sideOff = 14.0, fwdOff = pierLipZ + 40.0;
    return {
      x: pt.x + (sideOff * c + fwdOff * s),
      z: pt.z + (-sideOff * s + fwdOff * c),
      yaw: yaw
    };
  }

  // v15.4 PHYSICAL DRIVE-ON RAMP & CARGO DECK SURFACE QUERY (Called by world.getTerrainInfo!)
  getDriveableSurfaceAt(gx, gz, groundH = null) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    if (!this._tmpBoatList) this._tmpBoatList = [];
    const checkList = this._tmpBoatList;
    checkList.length = 0;
    for (let si = 0; si < this.spawnedBoats.length; si++) checkList.push(this.spawnedBoats[si]);
    for (const rb of this.remoteBoats.values()) checkList.push(rb);
    for (let i = 0; i < checkList.length; i++) {
      const b = checkList[i];
      if (b.sunk) continue;
      const sp = b.spec;
      if (!sp || !sp.maxPayloadKg) continue;
      const dx = gx - b.gx, dz = gz - b.gz;
      const maxR = sp.len * 0.72 + 16;
      if (Math.abs(dx) > maxR || Math.abs(dz) > maxR) continue;
      const c = Math.cos(-(b.yaw || 0)), s = Math.sin(-(b.yaw || 0));
      const lx = dx * c + dz * s;
      const lz = -dx * s + dz * c;
      const deckH = b.gy + sp.deckY;

      if (b.id === "liberty") {
        // Main flush cargo deck (Holds 2 & 4 vehicle bays + side catwalks)
        if (Math.abs(lx) <= 7.2 && lz >= -44.0 && lz <= 40.0) {
          return { height: deckH, boat: b, onRamp: false, lx, lz };
        }
        // Stern loading ramp meeting pier lip smoothly
        if (!b.deckLocked && b.rampAnim > 0.35 && Math.abs(lx) <= 5.5 && lz < -43.5 && lz >= -60.5) {
          const u = Math.max(0, Math.min(1, (-43.5 - lz) / 16.5));
          const su = u * u * (3 - 2 * u);
          const tipY = (groundH !== null) ? Math.min(deckH - 0.08, Math.max(seaL + 0.12, groundH)) : Math.max(seaL + 2.55, b.gy + 1.85);
          return { height: deckH * (1 - su) + tipY * su, boat: b, onRamp: true, lx, lz };
        }
      } else if (b.id === "zubr") {
        // Main 13.4m × 36m steel well-deck
        if (Math.abs(lx) <= 6.7 && lz >= -16.5 && lz <= 20.5) {
          return { height: deckH, boat: b, onRamp: false, lx, lz };
        }
        // v16.7 Smoothstep feathered bow loading ramp (meets actual pier/beach height flush — zero bump!)
        if (!b.deckLocked && b.rampAnim > 0.35 && Math.abs(lx) <= 6.6 && lz > 20.2 && lz <= 31.0) {
          const u = Math.max(0, Math.min(1, (lz - 20.2) / 10.6));
          const su = u * u * (3 - 2 * u);
          const tipY = (groundH !== null) ? Math.min(deckH - 0.08, Math.max(seaL + 0.12, groundH)) : Math.max(seaL + 2.55, b.gy + 1.65);
          return { height: deckH * (1 - su) + tipY * su, boat: b, onRamp: true, lx, lz };
        }
      } else if (b.id === "serna") {
        if (Math.abs(lx) <= 3.4 && lz >= -7.8 && lz <= 12.4) {
          return { height: deckH, boat: b, onRamp: false, lx, lz };
        }
        if (!b.deckLocked && b.rampAnim > 0.35 && Math.abs(lx) <= 3.4 && lz > 12.2 && lz <= 20.2) {
          const u = Math.max(0, Math.min(1, (lz - 12.2) / 7.8));
          const su = u * u * (3 - 2 * u);
          const tipY = (groundH !== null) ? Math.min(deckH - 0.08, Math.max(seaL + 0.12, groundH)) : Math.max(seaL + 2.55, b.gy + 1.45);
          return { height: deckH * (1 - su) + tipY * su, boat: b, onRamp: true, lx, lz };
        }
      } else if (b.id === "patrol") {
        if (Math.abs(lx) <= 2.15 && lz >= -6.6 && lz <= 1.2) {
          return { height: deckH, boat: b, onRamp: false, lx, lz };
        }
        if (!b.deckLocked && b.rampAnim > 0.35 && Math.abs(lx) <= 2.05 && lz < -6.4 && lz >= -12.2) {
          const u = Math.max(0, Math.min(1, (-6.4 - lz) / 5.6));
          const su = u * u * (3 - 2 * u);
          const tipY = (groundH !== null) ? Math.min(deckH - 0.08, Math.max(seaL + 0.12, groundH)) : Math.max(seaL + 2.55, b.gy + 1.10);
          return { height: deckH * (1 - su) + tipY * su, boat: b, onRamp: true, lx, lz };
        }
      }
    }
    return null;
  }

  findBoatUnderPoint(gx, gz, allowRamp = false) {
    const s = this.getDriveableSurfaceAt(gx, gz);
    if (!s) return null;
    return (allowRamp || !s.onRamp) ? s : null;
  }

  // v15.4.3 SOLID CLOSED-RAMP & DECK BULWARK COLLISION (Ram into closed ramp if UP!)
  resolveDeckWallCollisions(vehicle) {
    if (!vehicle || !vehicle.pos) return { hitRamp: false, hitWall: false };
    // Skip if already strapped/welded to deck
    if (this.findLocalMountedBoat()) return { hitRamp: false, hitWall: false };
    const gx = vehicle.pos.x, gz = vehicle.pos.z;
    const surf = this.getDriveableSurfaceAt(gx, gz);
    if (!surf || !surf.boat) return { hitRamp: false, hitWall: false };
    const b = surf.boat;
    const sp = b.spec;
    if (!sp || !sp.maxPayloadKg) return { hitRamp: false, hitWall: false };

    const c = Math.cos(-(b.yaw || 0)), s = Math.sin(-(b.yaw || 0));
    const dx = gx - b.gx, dz = gz - b.gz;
    let lx = dx * c + dz * s;
    let lz = -dx * s + dz * c;
    const halfCarW = (vehicle.spec.bodyWidth || 2.0) * 0.45;
    const halfCarL = (vehicle.spec.bodyLen || 4.6) * 0.44;
    const rampClosed = !!(b.deckLocked || b.rampAnim < 0.50);

    let minX, maxX, minZ, maxZ, rampIsFront = true;
    if (b.id === "liberty") {
      minX = -7.0 + halfCarW; maxX = 7.0 - halfCarW;
      minZ = rampClosed ? (-43.2 + halfCarL) : -62.0; maxZ = 39.5 - halfCarL;
      rampIsFront = false;
    } else if (b.id === "zubr") {
      minX = -6.5 + halfCarW; maxX = 6.5 - halfCarW;
      minZ = -16.0 + halfCarL; maxZ = rampClosed ? (19.6 - halfCarL) : 32.0;
      rampIsFront = true;
    } else if (b.id === "serna") {
      minX = -3.25 + halfCarW; maxX = 3.25 - halfCarW;
      minZ = -7.5 + halfCarL; maxZ = rampClosed ? (11.8 - halfCarL) : 22.0;
      rampIsFront = true;
    } else if (b.id === "patrol") {
      minX = -2.05 + halfCarW; maxX = 2.05 - halfCarW;
      minZ = rampClosed ? (-6.2 + halfCarL) : -14.0; maxZ = 0.8 - halfCarL;
      rampIsFront = false;
    } else {
      return { hitRamp: false, hitWall: false };
    }

    let clamped = false, hitRamp = false;
    if (lx < minX) { lx = minX; clamped = true; }
    else if (lx > maxX) { lx = maxX; clamped = true; }
    if (lz < minZ) {
      lz = minZ; clamped = true;
      if (!rampIsFront && rampClosed) hitRamp = true;
    } else if (lz > maxZ) {
      lz = maxZ; clamped = true;
      if (rampIsFront && rampClosed) hitRamp = true;
    }

    if (clamped) {
      const cw = Math.cos(b.yaw || 0), sw = Math.sin(b.yaw || 0);
      vehicle.pos.x = b.gx + (lx * cw - lz * sw);
      vehicle.pos.z = b.gz + (lx * sw + lz * cw);
      // v18.1 Smooth wall-sliding in boat-local frame (zero boarding stutter when brushing Zubr ramp rails!)
      const relVx = vehicle.vel.x - (b.vx || 0);
      const relVz = vehicle.vel.z - (b.vz || 0);
      let vLocX = relVx * c + relVz * s;
      let vLocZ = -relVx * s + relVz * c;
      if (lx <= minX + 0.01 && vLocX < 0) vLocX = 0;
      else if (lx >= maxX - 0.01 && vLocX > 0) vLocX = 0;
      if (lz <= minZ + 0.01 && vLocZ < 0) vLocZ = hitRamp ? -vLocZ * 0.25 : 0;
      else if (lz >= maxZ - 0.01 && vLocZ > 0) vLocZ = hitRamp ? -vLocZ * 0.25 : 0;
      vehicle.vel.x = (b.vx || 0) + (vLocX * cw - vLocZ * sw);
      vehicle.vel.z = (b.vz || 0) + (vLocX * sw + vLocZ * cw);
      return { hitRamp, hitWall: true };
    }
    return { hitRamp: false, hitWall: false };
  }

  // v15.4.3 ANYONE CAN DRIVE: Claim a friend's remote ship into local control when pressing [P]!
  claimRemoteBoatForHelm(remoteBoat) {
    if (!remoteBoat || !remoteBoat.id || !KK.BOATS[remoteBoat.id]) return null;
    let existing = this.spawnedBoats.find((b) => b.id === remoteBoat.id);
    if (!existing) {
      const built = this._buildBoatMesh(remoteBoat.id);
      this.scene.add(built.grp);
      existing = {
        id: remoteBoat.id, spec: KK.BOATS[remoteBoat.id],
        mesh: built.grp, exteriorGroup: built.exteriorGroup, internalGroup: built.internalGroup,
        xrayData: built.xrayData, deckGuns: built.deckGuns || [],
        fans: built.fans, radars: built.radars, helmWheel: built.helmWheel, helmLever: built.helmLever, skirtMesh: built.skirtMesh,
        rampPivot: built.rampPivot, rampRestRotX: built.rampRestRotX, rampOpenRotX: built.rampOpenRotX,
        navLightsGroup: built.navLightsGroup, spotCone: built.spotCone, spotMountLocal: built.spotMountLocal,
        bayChains: built.bayChains,
        gx: remoteBoat.gx, gy: remoteBoat.gy, gz: remoteBoat.gz, yaw: remoteBoat.yaw || 0, pitch: 0, roll: 0,
        vx: 0, vz: 0, speedKmh: 0, throttleCmd: 0, boostCmd: false,
        anchored: false, deckLocked: !!remoteBoat.deckLocked, unlockWarnUntil: 0,
        navLightsOn: true, spotLightOn: false, waterDepth: 12, isBeached: false,
        rampAnim: remoteBoat.deckLocked ? 0.0 : 1.0, cushionAnim: 1.0, deckVehicles: []
      };
      this._initBoatVitalState(existing);
      this.spawnedBoats.push(existing);
    } else {
      existing.gx = remoteBoat.gx; existing.gy = remoteBoat.gy; existing.gz = remoteBoat.gz;
      existing.yaw = remoteBoat.yaw || 0; existing.deckLocked = !!remoteBoat.deckLocked;
      existing.rampAnim = existing.deckLocked ? 0.0 : 1.0;
    }
    return existing;
  }

  findNearbyPort(gx, gz, maxDist = 48) {
    if (!KK.PORTS) return null;
    let best = null, bestD = maxDist;
    for (const pt of KK.PORTS) {
      const pad = this.getPortPadWorldPos(pt);
      const d = Math.min(Math.hypot(gx - pad.x, gz - pad.z), Math.hypot(gx - pt.x, gz - pt.z));
      if (d < bestD) { bestD = d; best = { port: pt, pad, dist: d }; }
    }
    return best;
  }

  findNearbyBoat(gx, gz, maxDist = 36, includeRemote = true) {
    let best = null, bestD = maxDist;
    for (const b of this.spawnedBoats) {
      const reach = Math.max(maxDist, b.spec.len * 0.72);
      const d = Math.hypot(gx - b.gx, gz - b.gz);
      if (d < reach && d < bestD) { bestD = d; best = { boat: b, dist: d, isRemote: false, ownerPeerId: null }; }
    }
    if (includeRemote) {
      for (const [pid, rb] of this.remoteBoats.entries()) {
        const reach = Math.max(maxDist, (rb.spec ? rb.spec.len : 18) * 0.72);
        const d = Math.hypot(gx - rb.gx, gz - rb.gz);
        if (d < reach && d < bestD) { bestD = d; best = { boat: rb, dist: d, isRemote: true, ownerPeerId: pid }; }
      }
    }
    return best;
  }

  boatLocalToWorld(boat, lx, ly, lz, outVec = new THREE.Vector3()) {
    this._tmpE.set(boat.pitch || 0, boat.yaw || 0, boat.roll || 0, "YXZ");
    this._tmpQ.setFromEuler(this._tmpE);
    outVec.set(lx, ly, lz).applyQuaternion(this._tmpQ);
    outVec.x += boat.gx;
    outVec.y += boat.gy;
    outVec.z += boat.gz;
    return outVec;
  }

  worldToBoatLocal(boat, gx, gz) {
    const dx = gx - boat.gx, dz = gz - boat.gz;
    const c = Math.cos(-(boat.yaw || 0)), s = Math.sin(-(boat.yaw || 0));
    return { x: dx * c + dz * s, z: -dx * s + dz * c };
  }

  clampToWalkDeck(boat, lx, lz) {
    const wb = boat.spec && boat.spec.walkBounds;
    if (!wb) return { x: 0, z: 0 };
    return {
      x: Math.max(wb.minX, Math.min(wb.maxX, lx)),
      z: Math.max(wb.minZ, Math.min(wb.maxZ, lz))
    };
  }

  summonBoatAtPort(boatId, port) {
    const spec = KK.BOATS[boatId];
    if (!spec || !port) return null;

    const existing = this.spawnedBoats.find((b) => b.id === boatId);
    const sp = this.getPortMoatSpawnPos(port, spec);
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    if (existing) {
      if (this.activeBoat === existing) this.activeBoat = null;
      existing.deckVehicles = [];
      existing.deckLocked = false;
      existing.rampAnim = 1.0;
      existing.anchored = true;
      existing.gx = sp.x; existing.gy = seaL; existing.gz = sp.z;
      existing.yaw = sp.yaw; existing.pitch = 0; existing.roll = 0;
      existing.vx = 0; existing.vz = 0; existing.speedKmh = 0;
      this._initBoatVitalState(existing);
      this.world.toLocal(existing.gx, existing.gy, existing.gz, existing.mesh.position);
      existing.mesh.rotation.set(0, existing.yaw, 0);
      return existing;
    }

    const built = this._buildBoatMesh(boatId);
    this.scene.add(built.grp);
    const boat = {
      id: boatId, spec,
      mesh: built.grp, exteriorGroup: built.exteriorGroup, internalGroup: built.internalGroup,
      xrayData: built.xrayData, deckGuns: built.deckGuns || [],
      fans: built.fans, radars: built.radars, helmWheel: built.helmWheel, helmLever: built.helmLever, skirtMesh: built.skirtMesh,
      rampPivot: built.rampPivot, rampRestRotX: built.rampRestRotX, rampOpenRotX: built.rampOpenRotX,
      navLightsGroup: built.navLightsGroup, spotCone: built.spotCone, spotMountLocal: built.spotMountLocal,
      bayChains: built.bayChains,
      gx: sp.x, gy: seaL, gz: sp.z, yaw: sp.yaw, pitch: 0, roll: 0,
      vx: 0, vz: 0, speedKmh: 0, throttleCmd: 0, boostCmd: false,
      anchored: true,
      deckLocked: false,
      unlockWarnUntil: 0,
      navLightsOn: true,
      spotLightOn: false,
      waterDepth: 12.0,
      isBeached: false,
      rampAnim: 1.0,
      cushionAnim: 0.0,
      shockRoll: 0.0,
      shockPitch: 0.0,
      deckVehicles: []
    };
    this._initBoatVitalState(boat);
    this.world.toLocal(boat.gx, boat.gy, boat.gz, boat.mesh.position);
    boat.mesh.rotation.set(0, boat.yaw, 0);
    this.spawnedBoats.push(boat);
    return boat;
  }

  spawnBoatAtPosition(boatId, gx, gz, yaw = 0, anchored = false) {
    const spec = KK.BOATS[boatId];
    if (!spec) return null;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    let boat = this.spawnedBoats.find((b) => b.id === boatId);
    if (boat) {
      boat.gx = gx; boat.gy = seaL; boat.gz = gz;
      boat.yaw = yaw; boat.pitch = 0; boat.roll = 0;
      boat.vx = 0; boat.vz = 0; boat.speedKmh = 0;
      boat.shockRoll = 0; boat.shockPitch = 0;
      boat.anchored = !!anchored;
      boat.deckLocked = true;
      boat.rampAnim = 0.0;
      boat.cushionAnim = anchored ? 0.0 : 1.0;
      this._initBoatVitalState(boat);
      this.world.toLocal(boat.gx, boat.gy, boat.gz, boat.mesh.position);
      boat.mesh.rotation.set(0, boat.yaw, 0);
      return boat;
    }
    const built = this._buildBoatMesh(boatId);
    this.scene.add(built.grp);
    boat = {
      id: boatId, spec,
      mesh: built.grp, exteriorGroup: built.exteriorGroup, internalGroup: built.internalGroup,
      xrayData: built.xrayData, deckGuns: built.deckGuns || [],
      fans: built.fans, radars: built.radars, helmWheel: built.helmWheel, helmLever: built.helmLever, skirtMesh: built.skirtMesh,
      rampPivot: built.rampPivot, rampRestRotX: built.rampRestRotX, rampOpenRotX: built.rampOpenRotX,
      navLightsGroup: built.navLightsGroup, spotCone: built.spotCone, spotMountLocal: built.spotMountLocal,
      bayChains: built.bayChains,
      gx, gy: seaL, gz, yaw, pitch: 0, roll: 0,
      vx: 0, vz: 0, speedKmh: 0, throttleCmd: 0, boostCmd: false,
      anchored: !!anchored,
      deckLocked: true,
      unlockWarnUntil: 0,
      navLightsOn: true,
      spotLightOn: true,
      waterDepth: 28.0,
      isBeached: false,
      rampAnim: 0.0,
      cushionAnim: anchored ? 0.0 : 1.0,
      shockRoll: 0.0,
      shockPitch: 0.0,
      deckVehicles: []
    };
    this._initBoatVitalState(boat);
    this.world.toLocal(boat.gx, boat.gy, boat.gz, boat.mesh.position);
    boat.mesh.rotation.set(0, boat.yaw, 0);
    this.spawnedBoats.push(boat);
    return boat;
  }

  _initBoatVitalState(boat) {
    if (!boat || !boat.spec) return;
    const sp = boat.spec;
    const nComp = sp.compartments || 3;
    boat.maxHp = sp.maxHp || 300;
    boat.hp = boat.maxHp;
    boat.engineHp = 100;
    boat.rudderHp = 100;
    boat.compartments = [];
    for (let i = 0; i < nComp; i++) boat.compartments.push({ flood: 0, breach: 0 });
    boat.floodLevel = 0;
    boat.fireLevel = 0;
    boat.bilgePumpOn = false;
    boat.dcRepairCd = 0;
    boat.sinking = false;
    boat.sunk = false;
    boat.capsized = false;
    boat.sinkProgress = 0;
    boat.rudderAngle = 0;
    boat.angVel = 0;
    boat.xrayOn = false;
    boat.gunAmmo = sp.gunAmmo || 0;
    boat.gunCd = 0;
    boat._gunIdx = 0;
    boat._groundScrapeCd = 0;
    boat._smokeCd = 0;
    boat._steamPhase = 0;
  }

  setBoatXray(boat, on) {
    if (!boat || !boat.exteriorGroup || !boat.internalGroup) return;
    const want = !!on;
    if (boat.xrayOn === want) return;
    boat.xrayOn = want;
    if (!this._sharedBoatXrayMat) {
      this._sharedBoatXrayMat = new THREE.MeshStandardMaterial({
        color: 0x0e2a40, emissive: 0x0b4f7a, emissiveIntensity: 0.36,
        transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide
      });
    }
    boat.exteriorGroup.traverse((o) => {
      if (!o.isMesh) return;
      if (want) {
        if (!o.userData._baseMat) o.userData._baseMat = o.material;
        o.material = this._sharedBoatXrayMat;
      } else if (o.userData._baseMat) {
        o.material = o.userData._baseMat;
      }
    });
    boat.internalGroup.visible = want;
  }

  setBoatArmorViewerMode(boat, on) {
    if (!boat || !boat.exteriorGroup) return;
    const want = !!on;
    boat.armorViewerOn = want;
    if (want && boat.xrayOn) this.setBoatXray(boat, false);
    if (!this._boatArmorMats) {
      const mk = (hex, em) => new THREE.MeshStandardMaterial({ color: hex, emissive: em, emissiveIntensity: 0.25, roughness: 0.45, metalness: 0.35 });
      this._boatArmorMats = {
        heavy:  mk(0xef4444, 0x7f1d1d), // 300–495mm Main Turrets / Citadel Belt / Conning Tower
        medium: mk(0xf59e0b, 0x78350f), // 100–255mm Armored Deck / Barbettes / Marat Belt
        light:  mk(0x22c55e, 0x14532d), // 18–75mm Steel Hull / Superstructure
        thin:   mk(0x38bdf8, 0x0c4a6e)  // 6–16mm Unarmored Craft / Fiberglass
      };
    }
    const sp = boat.spec || { deckY: 2.0 };
    const isSoyuz = boat.id === "sovetsky_soyuz";
    const isMarat = boat.id === "marat";
    const isBB = isSoyuz || isMarat;
    const deckY = sp.deckY || 2.0;
    const gunPivs = new Set((boat.deckGuns || []).map((g) => g.yawPiv).filter(Boolean));
    boat.exteriorGroup.traverse((o) => {
      if (!o.isMesh) return;
      if (want) {
        if (!o.userData._baseMat) o.userData._baseMat = o.material;
        let isTur = false;
        let cur = o;
        while (cur && cur !== boat.exteriorGroup) {
          if (gunPivs.has(cur)) { isTur = true; break; }
          cur = cur.parent;
        }
        if (isBB) {
          if (isTur) o.material = this._boatArmorMats.heavy;
          else if (o.position.y > deckY + 6.0) o.material = o.position.z > 0 ? (isSoyuz ? this._boatArmorMats.heavy : this._boatArmorMats.medium) : this._boatArmorMats.light;
          else if (o.position.y >= deckY - 0.5) o.material = this._boatArmorMats.medium;
          else o.material = isSoyuz ? this._boatArmorMats.heavy : this._boatArmorMats.medium;
        } else {
          o.material = (boat.id === "liberty" || boat.id === "zubr" || boat.id === "serna") ? this._boatArmorMats.light : this._boatArmorMats.thin;
        }
      } else if (o.userData._baseMat) {
        o.material = o.userData._baseMat;
      }
    });
  }

  applyBoatDamage(boat, dmg, opts = {}) {
    if (!boat || boat.sunk) return;
    if (boat.hp === undefined) this._initBoatVitalState(boat);
    const amount = Math.max(0, Number(dmg) || 0);
    boat.hp = Math.max(0, boat.hp - amount);

    // Breach watertight compartment(s) -> progressive flooding, list & sinking!
    const comps = boat.compartments || [];
    let majorBreach = !!(opts.penetration || opts.isMagDet);
    if (comps.length > 0 && (opts.breachRate > 0 || (opts.breachRate === undefined && amount >= 35))) {
      const hitCount = Math.min(comps.length, Math.max(1, opts.multiComp || 1));
      const addBreach = opts.breachRate !== undefined ? opts.breachRate : Math.min(0.06, amount / (boat.maxHp * 3.5));
      if (addBreach >= 0.05) majorBreach = true;
      if (addBreach > 0) {
        for (let hi = 0; hi < hitCount; hi++) {
          const ci = (hi === 0 && opts.breachComp !== undefined && opts.breachComp >= 0 && opts.breachComp < comps.length)
            ? opts.breachComp
            : Math.floor(Math.random() * comps.length);
          comps[ci].breach = Math.min(0.16, (comps[ci].breach || 0) + addBreach);
          comps[ci].flood = Math.min(1.0, (comps[ci].flood || 0) + addBreach * 0.75);
        }
      }
    }
    const _gBoat = opts.game || window._kkGame || null;
    if (majorBreach && boat === this.activeBoat && _gBoat && _gBoat.triggerShellShock) {
      _gBoat.triggerShellShock(opts.isMagDet ? 1.0 : 0.72, !!opts.isMagDet || amount >= 120);
    }
    if (opts.engineDmg > 0) boat.engineHp = Math.max(0, (boat.engineHp || 100) - opts.engineDmg);
    if (opts.rudderDmg > 0) boat.rudderHp = Math.max(0, (boat.rudderHp || 100) - opts.rudderDmg);
    if (opts.fireChance && Math.random() < opts.fireChance) {
      boat.fireLevel = Math.min(1.0, (boat.fireLevel || 0) + 0.24);
    }
    if (opts.rollKick || opts.pitchKick || opts.pushX || opts.pushZ) {
      this.applyWaveShock(boat, opts.pushX || 0, opts.pushZ || 0, opts.rollKick || 0, opts.pitchKick || 0, true);
    }

    const g = opts.game || window._kkGame || null;
    if (g && g.ui && amount >= 12 && (!boat._dmgToastAt || performance.now() - boat._dmgToastAt > 2400)) {
      boat._dmgToastAt = performance.now();
      const hpPct = Math.round((boat.hp / Math.max(1, boat.maxHp)) * 100);
      const src = opts.source ? `${opts.source}: ` : "";
      g.ui.toast(`⚓ ${src}HULL ${hpPct}%${boat.fireLevel > 0.1 ? " • 🔥 FIRE!" : ""}${boat.floodLevel > 0.15 ? " • 💧 FLOODING! [B] Bilge / [R] Patch" : ""}`, true);
    }
    if (boat.hp <= 0 && !boat.sinking) {
      boat.sinking = true;
      boat.capsized = Math.abs(boat.roll || 0) > 0.65;
      if (g && g.ui) g.ui.toast(`🚨 ${boat.spec.name.toUpperCase()} FATALLY BREACHED — ABANDON SHIP!`, true);
      if (!boat._sinkDetonated && this.triggerNavalCatastrophicExplosion) {
        boat._sinkDetonated = true;
        this.triggerNavalCatastrophicExplosion(boat.gx, Math.max(this.world.seaLevel || -32, boat.gy || -32), boat.gz, boat.spec, {
          isMagDet: !!opts.isMagDet, sourceBoat: boat, game: g, broadcast: true
        });
      }
    }
  }

  toggleBilgePump(boat, game = null) {
    if (!boat || boat.sunk) return false;
    if (boat.hp === undefined) this._initBoatVitalState(boat);
    boat.bilgePumpOn = !boat.bilgePumpOn;
    const g = game || window._kkGame;
    if (g && g.ui) {
      g.ui.toast(boat.bilgePumpOn ? "💧 BILGE PUMPS ENGAGED — Pumping flooded compartments!" : "💧 Bilge pumps OFF.");
    }
    return boat.bilgePumpOn;
  }

  triggerDamageControl(boat, game = null) {
    if (!boat || boat.sunk) return false;
    if (boat.hp === undefined) this._initBoatVitalState(boat);
    const g = game || window._kkGame;
    if (boat.dcRepairCd > 0) {
      if (g && g.ui) g.ui.toast(`🔧 Damage Control reloading (${Math.ceil(boat.dcRepairCd)}s)...`);
      return false;
    }
    boat.dcRepairCd = 10.0;
    boat.fireLevel = 0;
    for (let i = 0; i < (boat.compartments || []).length; i++) {
      boat.compartments[i].breach = 0;
      boat.compartments[i].flood = Math.max(0, boat.compartments[i].flood - 0.28);
    }
    boat.hp = Math.min(boat.maxHp, boat.hp + boat.maxHp * 0.22);
    boat.engineHp = Math.min(100, (boat.engineHp || 0) + 32);
    boat.rudderHp = Math.min(100, (boat.rudderHp || 0) + 36);
    if (g && g.ui) g.ui.toast("🔧 DAMAGE CONTROL TEAM: Breaches welded, fires extinguished, +22% hull patched!");
    return true;
  }

  repairBoatAtPort(boat, game = null) {
    if (!boat) return false;
    this._initBoatVitalState(boat);
    boat._sinkDetonated = false;
    boat.pitch = 0; boat.roll = 0;
    boat.shockRoll = 0; boat.shockPitch = 0;
    if (boat.mesh) boat.mesh.visible = true;
    const g = game || window._kkGame;
    if (g && g.ui) g.ui.toast(`⚓ ${boat.spec.name} fully repaired & salvaged at Drydock!`);
    return true;
  }

  selectShellType(boat, type = "HE", audio = null) {
    if (!boat) return false;
    const valid = ["HE", "AP", "VT"];
    if (!valid.includes(type)) return false;
    boat.shellType = type;
    if (audio && audio.playThermalClick) audio.playThermalClick();
    return true;
  }

  getAvailableWeaponGroups(boat) {
    const guns = (boat && boat.deckGuns) || [];
    const seen = [];
    for (const g of guns) {
      const grp = g.group || (g.isMain ? "main" : "secondary");
      if (!seen.includes(grp)) seen.push(grp);
    }
    const order = ["main", "secondary", "aa"];
    seen.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    return seen.length ? seen : ["main"];
  }

  cycleWeaponGroup(boat, ui = null, audio = null) {
    if (!boat || !boat.spec || !boat.spec.armed) return false;
    const groups = this.getAvailableWeaponGroups(boat);
    const cur = boat.weaponGroup || groups[0];
    const next = groups[(groups.indexOf(cur) + 1) % groups.length];
    boat.weaponGroup = next;
    // Automatically select HE-VT Flak when switching to Anti-Air battery!
    if (next === "aa") boat.shellType = "VT";
    else if (boat.shellType === "VT") boat.shellType = "HE";
    if (audio && audio.playThermalClick) audio.playThermalClick();
    const names = { main: "MAIN BATTERY", secondary: "SECONDARY BATTERY", aa: "ANTI-AIR FLAK BATTERY" };
    if (ui) ui.toast(`🎯 [N] Active Battery: ${names[next] || next.toUpperCase()}`);
    return true;
  }

  // Unified [1-4] Combat Weapon Slot Selector (matches Tanks & Planes!)
  // [1] Main HE-FRAG | [2] Main SAP-AP | [3] AA Flak (HE-VT) | [4] Secondary Battery
  selectNavalWeaponSlot(boat, slotNum, audio = null) {
    if (!boat || !boat.spec || !boat.spec.armed) return false;
    const groups = this.getAvailableWeaponGroups(boat);
    if (slotNum === 1) {
      boat.weaponGroup = groups.includes("main") ? "main" : groups[0];
      boat.shellType = "HE";
    } else if (slotNum === 2) {
      boat.weaponGroup = groups.includes("main") ? "main" : groups[0];
      boat.shellType = "AP";
    } else if (slotNum === 3) {
      boat.weaponGroup = groups.includes("aa") ? "aa" : (groups.includes("main") ? "main" : groups[0]);
      boat.shellType = "VT";
    } else if (slotNum === 4) {
      if (groups.includes("secondary")) {
        boat.weaponGroup = "secondary";
        if (boat.shellType === "VT") boat.shellType = "HE";
      } else {
        return false;
      }
    } else {
      return false;
    }
    if (audio && audio.playThermalClick) audio.playThermalClick();
    return true;
  }

  applyWaveShock(boat, pushX = 0, pushZ = 0, rollKick = 0, pitchKick = 0, allowCapsize = false) {
    if (!boat) return;
    const massScale = (boat.spec && boat.spec.massScale) || (boat.id === "zubr" ? 0.36 : (boat.id === "serna" ? 0.56 : (boat.id === "patrol" ? 0.92 : 1.25)));
    boat.vx = (boat.vx || 0) + pushX * massScale;
    boat.vz = (boat.vz || 0) + pushZ * massScale;
    const rollLim = allowCapsize ? 1.45 : 0.85;
    const pitchLim = allowCapsize ? 0.85 : 0.52;
    boat.shockRoll = Math.max(-rollLim, Math.min(rollLim, (boat.shockRoll || 0) + rollKick * massScale));
    boat.shockPitch = Math.max(-pitchLim, Math.min(pitchLim, (boat.shockPitch || 0) + pitchKick * massScale));
  }

  getPayloadKg(boat, remotePlayersMap = null) {
    if (!boat) return 0;
    let sum = 0;
    if (boat.deckVehicles) {
      for (const dv of boat.deckVehicles) sum += (dv.massKg || 0);
    }
    if (remotePlayersMap && boat._ownerPeerIdForCheck) {
      for (const rp of remotePlayersMap.values()) {
        if (rp.boatMount && rp.boatMount.ownerPeerId === boat._ownerPeerIdForCheck) {
          const rSpec = KK.VEHICLES[rp.vehicleId];
          sum += (rSpec && rSpec.massKg) || 2500;
        }
      }
    }
    return sum;
  }

  getLocalMountedEntry(boat) {
    if (!boat || !boat.deckVehicles) return null;
    return boat.deckVehicles.find((dv) => dv.key === "local") || null;
  }

  findLocalMountedBoat() {
    for (const b of this.spawnedBoats) {
      const e = this.getLocalMountedEntry(b);
      if (e) return { boat: b, entry: e };
    }
    return null;
  }

  _findFreeBay(boat, massKg, bodyLen, occupiedBaysSet = null) {
    const bays = boat.spec.bays || [];
    if (bays.length === 0) return null;
    const used = new Set((boat.deckVehicles || []).map((d) => d.bayIdx));
    if (occupiedBaysSet) for (const bi of occupiedBaysSet) used.add(bi);

    if (boat.spec.centerHeavyBay && (massKg > 12000 || bodyLen > 7.0)) {
      if (used.size === 0) {
        return { bayIdx: 0, spanBoth: true, x: boat.spec.centerHeavyBay.x, z: boat.spec.centerHeavyBay.z, label: boat.spec.centerHeavyBay.label };
      }
      return null;
    }
    if ((boat.deckVehicles || []).some((d) => d.spanBoth)) return null;

    for (let i = 0; i < bays.length; i++) {
      if (!used.has(i)) return { bayIdx: i, spanBoth: false, x: bays[i].x, z: bays[i].z, label: bays[i].label };
    }
    return null;
  }

  canMountVehicle(boat, vehicle, remotePlayersMap = null) {
    const maxPay = boat && boat.spec ? (boat.spec.maxPayloadKg || 0) : 0;
    if (!boat || !vehicle || maxPay <= 0) {
      return { ok: false, reason: `${boat ? boat.spec.name : "Vessel"} is strictly 1-person / no vehicle deck!` };
    }
    const mass = vehicle.spec.massKg || 2000;
    const curPay = this.getPayloadKg(boat, remotePlayersMap);
    if (curPay + mass > maxPay) {
      return { ok: false, reason: `OVERWEIGHT! ${vehicle.spec.name} (${(mass / 1000).toFixed(1)}t) exceeds remaining deck budget (${((maxPay - curPay) / 1000).toFixed(1)}t left of ${Math.round(maxPay / 1000)}t)!` };
    }
    const occSet = new Set();
    if (remotePlayersMap) {
      for (const rp of remotePlayersMap.values()) {
        if (rp.boatMount && typeof rp.boatMount.bayIdx === "number" && rp.boatMount.boatId === boat.id) {
          occSet.add(rp.boatMount.bayIdx);
        }
      }
    }
    const bay = this._findFreeBay(boat, mass, vehicle.spec.bodyLen || 5.0, occSet);
    if (!bay) {
      return { ok: false, reason: `All vehicle bays on ${boat.spec.name} are full!` };
    }
    return { ok: true, bay };
  }

  // v15.4.3 IGNITION-OFF AUTO-LOCK TO NEAREST FREE PARKING BAY!
  autoSnapAndStrapVehicle(boat, vehicle, ui, audio, remotePlayersMap = null) {
    if (!boat || !vehicle) return null;
    const existing = this.getLocalMountedEntry(boat);
    if (existing) return existing;
    const maxPay = boat.spec.maxPayloadKg || 0;
    const mass = vehicle.spec.massKg || 2000;
    if (maxPay <= 0) return null;
    const curPay = this.getPayloadKg(boat, remotePlayersMap);
    if (curPay + mass > maxPay) {
      if (ui) ui.toast(`OVERWEIGHT! ${vehicle.spec.name} (${(mass / 1000).toFixed(1)}t) exceeds ${Math.round(maxPay / 1000)}t deck limit!`, true);
      return null;
    }
    const loc = this.worldToBoatLocal(boat, vehicle.pos.x, vehicle.pos.z);
    const bays = boat.spec.bays || [];
    const used = new Set((boat.deckVehicles || []).map((d) => d.bayIdx));
    if (remotePlayersMap) {
      for (const rp of remotePlayersMap.values()) {
        if (rp.boatMount && typeof rp.boatMount.bayIdx === "number" && rp.boatMount.boatId === boat.id) used.add(rp.boatMount.bayIdx);
      }
    }
    // Snap cleanly to the nearest FREE parking bay (or keep current spot if bays full)
    let bestBay = null, bestIdx = 0, bestD = 9999;
    for (let i = 0; i < bays.length; i++) {
      if (used.has(i)) continue;
      const d = Math.hypot(loc.x - bays[i].x, loc.z - bays[i].z);
      if (d < bestD) { bestD = d; bestBay = bays[i]; bestIdx = i; }
    }
    const snapX = bestBay ? bestBay.x : loc.x;
    const snapZ = bestBay ? bestBay.z : loc.z;
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(vehicle.quat);
    const vehYaw = Math.atan2(fwd.x, fwd.z);
    let relYaw = vehYaw - (boat.yaw || 0);
    while (relYaw > Math.PI) relYaw -= Math.PI * 2;
    while (relYaw < -Math.PI) relYaw += Math.PI * 2;
    // Align neatly straight forward (0) or straight backward (PI) in the parking bay!
    const alignedYaw = (Math.abs(relYaw) > Math.PI * 0.5) ? Math.PI : 0;

    const entry = {
      key: "local", peerId: null,
      vehicleId: vehicle.vState.vehicleId,
      massKg: mass, bayIdx: bestIdx, spanBoth: false,
      x: snapX, z: snapZ, relYaw: alignedYaw,
      label: (bestBay && bestBay.label) || "Deck"
    };
    boat.deckVehicles.push(entry);
    vehicle.hydrolocked = false;
    vehicle.inWaterDepth = 0;
    vehicle.vel.set(0, 0, 0);
    vehicle.angVel.set(0, 0, 0);
    if (audio && audio.playWrench) audio.playWrench();
    if (ui) ui.toast(`🔒 IGNITION OFF — Auto-locked ${vehicle.spec.name} into [${entry.label}]! Press [F] to step out & [P] to drive ship!`);
    return entry;
  }

  // v15.4.3 IGNITION-ON AUTO-UNLOCK RIGHT ON DECK!
  autoUnstrapVehicle(boat, vehicle, ui, audio) {
    if (!boat || !vehicle) return false;
    const idx = (boat.deckVehicles || []).findIndex((d) => d.key === "local");
    if (idx < 0) return false;
    boat.deckVehicles.splice(idx, 1);
    vehicle.vel.set(boat.vx || 0, 0, boat.vz || 0);
    vehicle.angVel.set(0, 0, 0);
    const wRadU = (vehicle.spec && vehicle.spec.wheelRadius) ? vehicle.spec.wheelRadius : 0.44;
    const rHgtU = (vehicle.vState && vehicle.vState.tuning && vehicle.vState.tuning.rideHeight) ? vehicle.vState.tuning.rideHeight : 0.34;
    const minDeckY = boat.gy + boat.spec.deckY + wRadU + rHgtU + 0.12;
    if (vehicle.pos.y < minDeckY) vehicle.pos.y = minDeckY;
    if (audio && audio.playWrench) audio.playWrench();
    if (ui) {
      if (boat.deckLocked) {
        ui.toast(`🔓 IGNITION ON — Car unlocked! (Note: Ramp is CLOSED [U] — open ramp at helm or you'll ram it!)`, true);
      } else {
        ui.toast(`🔓 IGNITION ON — Car unlocked! Ramp is DOWN — vroom off the ship!`);
      }
    }
    return true;
  }

  strapVehicleAtCurrentPos(boat, vehicle, ui, audio, remotePlayersMap = null) {
    if (!boat || !vehicle) return null;
    const existing = this.getLocalMountedEntry(boat);
    if (existing) {
      // Unstrap in-place right on the deck so you can drive off the ramp!
      const idx = boat.deckVehicles.indexOf(existing);
      if (idx >= 0) boat.deckVehicles.splice(idx, 1);
      if (audio && audio.playWrench) audio.playWrench();
      if (ui) ui.toast(`UNSTRAPPED ${vehicle.spec.name} on ${boat.spec.name} deck! Drive off the ramp or re-strap [R]/[V].`);
      return null;
    }
    const maxPay = boat.spec.maxPayloadKg || 0;
    const mass = vehicle.spec.massKg || 2000;
    const curPay = this.getPayloadKg(boat, remotePlayersMap);
    if (curPay + mass > maxPay) {
      if (ui) ui.toast(`OVERWEIGHT! ${vehicle.spec.name} (${(mass / 1000).toFixed(1)}t) exceeds ${Math.round(maxPay / 1000)}t deck limit!`, true);
      return null;
    }
    // Keep exact parked position & relative heading on deck!
    const loc = this.worldToBoatLocal(boat, vehicle.pos.x, vehicle.pos.z);
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(vehicle.quat);
    const vehYaw = Math.atan2(fwd.x, fwd.z);
    const relYaw = vehYaw - (boat.yaw || 0);
    // Find nearest bay index for visual chocks
    let nearBay = 0, bestD = 999;
    const bays = boat.spec.bays || [];
    for (let i = 0; i < bays.length; i++) {
      const d = Math.hypot(loc.x - bays[i].x, loc.z - bays[i].z);
      if (d < bestD) { bestD = d; nearBay = i; }
    }
    const entry = {
      key: "local", peerId: null,
      vehicleId: vehicle.vState.vehicleId,
      massKg: mass, bayIdx: nearBay, spanBoth: false,
      x: loc.x, z: loc.z, relYaw,
      label: (bays[nearBay] && bays[nearBay].label) || "Deck"
    };
    boat.deckVehicles.push(entry);
    vehicle.hydrolocked = false;
    vehicle.inWaterDepth = 0;
    vehicle.vel.set(0, 0, 0);
    vehicle.angVel.set(0, 0, 0);
    if (audio && audio.playWrench) audio.playWrench();
    const totalT = (this.getPayloadKg(boat, remotePlayersMap) / 1000).toFixed(1);
    const maxT = Math.round(maxPay / 1000);
    if (ui) ui.toast(`STRAPPED & CHOCKED ${vehicle.spec.name} on ${boat.spec.name} (${totalT}t / ${maxT}t)! Press [F] to step out & walk to the Bridge Helm!`);
    return entry;
  }

  mountLocalVehicle(boat, vehicle, ui, audio, remotePlayersMap = null) {
    if (!boat || !vehicle) return null;
    const existing = this.getLocalMountedEntry(boat);
    if (existing) return existing;
    const chk = this.canMountVehicle(boat, vehicle, remotePlayersMap);
    if (!chk.ok) { if (ui) ui.toast(chk.reason, true); return null; }

    const reach = Math.max(62, boat.spec.len * 1.45);
    const d = Math.hypot(vehicle.pos.x - boat.gx, vehicle.pos.z - boat.gz);
    if (d > reach) {
      if (ui) ui.toast(`Drive your ${vehicle.spec.name} closer to the pier/ramp (< ${Math.round(reach)}m) to board it onto the deck!`, true);
      return null;
    }

    const entry = {
      key: "local", peerId: null,
      vehicleId: vehicle.vState.vehicleId,
      massKg: vehicle.spec.massKg || 2000,
      bayIdx: chk.bay.bayIdx, spanBoth: chk.bay.spanBoth,
      x: chk.bay.x, z: chk.bay.z, label: chk.bay.label
    };
    boat.deckVehicles.push(entry);
    vehicle.hydrolocked = false;
    vehicle.inWaterDepth = 0;
    vehicle.vel.set(0, 0, 0);
    vehicle.angVel.set(0, 0, 0);
    if (audio && audio.playWrench) audio.playWrench();
    const totalT = (this.getPayloadKg(boat, remotePlayersMap) / 1000).toFixed(1);
    const maxT = Math.round(boat.spec.maxPayloadKg / 1000);
    if (ui) ui.toast(`LOADED ${vehicle.spec.name} into [${chk.bay.label}] on ${boat.spec.name} (${totalT}t / ${maxT}t)!`);
    return entry;
  }

  unmountLocalVehicle(boat, vehicle, ui, audio, forceOverboard = false) {
    if (!boat || !vehicle) return false;
    const idx = (boat.deckVehicles || []).findIndex((d) => d.key === "local");
    if (idx < 0) return false;
    const fwdX = Math.sin(boat.yaw), fwdZ = Math.cos(boat.yaw);
    const dropDist = boat.spec.len * 0.54 + 4.5;
    const dropX = boat.gx + fwdX * dropDist;
    const dropZ = boat.gz + fwdZ * dropDist;
    const ti = this.world.getTerrainInfo(dropX, dropZ, false);
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    if (!forceOverboard && ti.height < seaL - 1.6) {
      if (ui) ui.toast("Sail closer to a beach, shoreline, or port ramp (or unlock deck [U] twice to drop overboard)!", true);
      return false;
    }

    boat.deckVehicles.splice(idx, 1);
    vehicle.pos.set(dropX, Math.max(ti.height, seaL) + 1.15, dropZ);
    vehicle.vel.set(fwdX * 3.5, 0, fwdZ * 3.5);
    vehicle.angVel.set(0, 0, 0);
    vehicle.hydrolocked = false;
    vehicle.inWaterDepth = 0;
    if (audio && audio.playWrench) audio.playWrench();
    if (ui) ui.toast(`UNLOADED ${vehicle.spec.name} off ${boat.spec.name}!`);
    return true;
  }

  toggleMountVehicle(boat, vehicle, ui, audio, remotePlayersMap = null) {
    if (!boat || !vehicle) return false;
    if (this.getLocalMountedEntry(boat)) {
      return this.unmountLocalVehicle(boat, vehicle, ui, audio, !boat.deckLocked);
    }
    return !!this.mountLocalVehicle(boat, vehicle, ui, audio, remotePlayersMap);
  }

  toggleDeckLock(boat, ui, audio) {
    if (!boat || !boat.spec.maxPayloadKg) {
      if (ui) ui.toast("This vessel has no vehicle cargo deck!", true);
      return;
    }
    if (!boat.deckLocked) {
      boat.deckLocked = true;
      boat.unlockWarnUntil = 0;
      if (audio && audio.playRampHydraulics) audio.playRampHydraulics();
      if (ui) ui.toast("DECK LOCKED [U]: Tie-down chains secured & bow ramp raised for transit!");
      return;
    }
    const now = performance.now();
    if (boat.waterDepth > 3.0 && !boat.isBeached && now > (boat.unlockWarnUntil || 0)) {
      boat.unlockWarnUntil = now + 4500;
      if (ui) ui.toast(`⚠ DEEP OCEAN (${Math.round(boat.waterDepth)}m)! Press [U] AGAIN within 4s to unlock & allow driving overboard!`, true);
      return;
    }
    boat.deckLocked = false;
    boat.unlockWarnUntil = 0;
    if (audio && audio.playRampHydraulics) audio.playRampHydraulics();
    if (ui) ui.toast("DECK UNLOCKED [U]: Chains released & bow ramp lowered — drivers can roll on/off!");
  }

  toggleAnchor(boat, ui, audio) {
    if (!boat) return;
    boat.anchored = !boat.anchored;
    if (audio && audio.playAnchorClank) audio.playAnchorClank();
    if (boat.spec.amphibious) {
      if (ui) ui.toast(boat.anchored ? "AIR CUSHION DUMPED [P]: Hovercraft settled flat as a motionless landing pad!" : "AIR CUSHION INFLATED [P]: Turbines spooled — ready to glide!");
    } else {
      if (ui) ui.toast(boat.anchored ? "ANCHOR DROPPED [P]: Vessel holding station!" : "ANCHOR WEIGHED [P]: All ahead ready!");
    }
  }

  toggleNavLights(boat, ui) {
    if (!boat) return;
    boat.navLightsOn = !boat.navLightsOn;
    if (ui) ui.toast(`MARITIME NAV LIGHTS [L]: ${boat.navLightsOn ? "ON (Port Red / Stbd Green / Masthead)" : "OFF"}`);
  }

  toggleSpotlight(boat, ui) {
    if (!boat) return;
    boat.spotLightOn = !boat.spotLightOn;
    if (ui) ui.toast(`BRIDGE SEARCHLIGHT [K]: ${boat.spotLightOn ? "ON" : "OFF"}`);
  }

  update(dt, input, vehicle, particles, audio, ui = null, remotePlayersMap = null, localPeerId = null, seaState = null) {
    const hEff = (seaState && seaState.hurricaneEffect !== undefined)
      ? seaState.hurricaneEffect
      : ((seaState && (seaState.waveBoost !== undefined || seaState.windX !== undefined || seaState.inEye !== undefined || seaState.intensity !== undefined)) ? seaState : null);
    const weather = (seaState && seaState.weather) || "clear";
    const seaDread = (seaState && typeof seaState.seaDread === "number") ? seaState.seaDread : 0;

    const hActive = !!(hEff && hEff.active);
    const hInt = hActive ? Math.max(0, Math.min(1, hEff.intensity || 0)) : 0;
    const hWave = hActive ? Math.max(0, hEff.waveBoost !== undefined ? hEff.waveBoost : hInt) : 0;
    const inEye = !!(hActive && hEff.inEye);
    const windX = (hActive && !inEye) ? (hEff.windX || 0) : 0;
    const windZ = (hActive && !inEye) ? (hEff.windZ || 0) : 0;

    const baseWeatherRough = weather === "hurricane" ? 0.92 : (weather === "storm" ? 0.56 : (weather === "rain" ? 0.18 : 0.0));
    const roughness = inEye ? 0.08 : Math.min(1.65, Math.max(baseWeatherRough, hWave * 1.38) + seaDread * 0.35);

    this.wavePhase += dt * (2.1 + roughness * 2.15);
    this.chopPhase = (this.chopPhase || 0) + dt * (3.3 + roughness * 3.05);
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    let spotUsed = false;

    for (const b of this.spawnedBoats) {
      b._ownerPeerIdForCheck = localPeerId;
      const isPiloted = (this.activeBoat === b);
      const sp = b.spec;
      let throttle = 0, steer = 0, boost = false;
      const useTelegraph = !!(sp.len >= 30 && !sp.amphibious && !sp.isEkranoplan);
      if (isPiloted && input) {
        const rawThr = (input.throttle || 0) - (input.brake || 0);
        steer = input.steer || 0;
        boost = !!input.boost;
        if (useTelegraph) {
          if (b.telegraphCmd === undefined) b.telegraphCmd = 0;
          if (input.handbrake) {
            b.telegraphCmd = 0;
            if (b.cruiseOn) b.cruiseOn = false;
          } else if (Math.abs(rawThr) > 0.05) {
            const prevT = b.telegraphCmd;
            const rate = rawThr > 0 ? 0.72 : 0.88;
            let nextT = Math.max(-0.75, Math.min(1.0, prevT + rawThr * rate * dt));
            // Gentle detent at ALL STOP (0.0) when reversing across zero
            if ((prevT > 0.04 && nextT < 0) || (prevT < -0.04 && nextT > 0)) nextT = 0;
            b.telegraphCmd = nextT;
            if (rawThr < -0.12 && b.cruiseOn) b.cruiseOn = false;
          }
          throttle = b.telegraphCmd;
        } else {
          throttle = rawThr;
          if ((input.brake || 0) > 0.12 && b.cruiseOn) b.cruiseOn = false;
        }
      } else if (useTelegraph && b.telegraphCmd !== undefined && !b.anchored && !b.sinking && !b.sunk) {
        // Large ships hold their set telegraph order when player steps onto the deck!
        throttle = b.telegraphCmd;
      }
      // v18.1 HANDS-OFF SHIP CRUISE CONTROL: Continues cruising automatically even after leaving the helm!
      if (b.cruiseOn) {
        if (b.anchored) {
          b.cruiseOn = false;
        } else if (Math.abs(throttle) < 0.05) {
          const targetKmh = b.cruiseKmh || 45;
          const errB = targetKmh - (b.speedKmh || 0);
          if (errB > 0.4) {
            throttle = Math.max(0.22, Math.min(1.0, errB * 0.10));
            if (targetKmh > sp.topSpeedKmh * 0.99) boost = true;
          } else {
            throttle = 0.20; // Maintain steady cruising headway
          }
        }
      }
      b.throttleCmd = throttle;
      b.boostCmd = boost;

      if (isPiloted && b.anchored && Math.abs(throttle) > 0.1) {
        b.anchored = false;
        if (audio && audio.playAnchorClank) audio.playAnchorClank();
      }
      if (!isPiloted && !b.cruiseOn && b.speedKmh < 12) {
        b.anchored = true;
      }
      if (b.anchored) {
        throttle = 0; steer = 0;
        const holdDrag = Math.exp(-dt * 4.5);
        b.vx *= holdDrag; b.vz *= holdDrag;
      }
      if (b._ancWarnCd > 0) b._ancWarnCd -= dt;

      if (b.hp === undefined) this._initBoatVitalState(b);
      if (b.gunCd > 0) b.gunCd = Math.max(0, b.gunCd - dt);
      if (b.dcRepairCd > 0) b.dcRepairCd = Math.max(0, b.dcRepairCd - dt);
      if (b._groundScrapeCd > 0) b._groundScrapeCd = Math.max(0, b._groundScrapeCd - dt);

      // Sinking / Sunk vessel state machine
      if (b.sunk) {
        if (b.mesh) b.mesh.visible = false;
        continue;
      }
      if (b.sinking) {
        b.sinkProgress = Math.min(1.0, (b.sinkProgress || 0) + dt * 0.14);
        b.vx *= Math.exp(-dt * 2.2);
        b.vz *= Math.exp(-dt * 2.2);
        b.gy = seaL - b.sinkProgress * (sp.len * 0.24 + 5.5);
        b.roll += ((b.capsized ? Math.sign(b.roll || 1) * 2.6 : 0.72) - b.roll) * Math.min(1, dt * 1.4);
        b.pitch += (0.52 - b.pitch) * Math.min(1, dt * 1.2);
        this.world.toLocal(b.gx, b.gy, b.gz, b.mesh.position);
        b.mesh.rotation.set(b.pitch, b.yaw, b.roll, "YXZ");
        if (particles && Math.random() < 0.65) {
          particles.emitWaterSplash(b.gx + (Math.random() - 0.5) * sp.width, seaL + 0.5, b.gz + (Math.random() - 0.5) * sp.len * 0.6, 2.2);
        }
        if (b.sinkProgress >= 1.0) {
          const g = window.__GAME__ || window._kkGame;
          const wasHelm = (this.activeBoat === b);
          const wasWalking = !!(g && g.walkingOnBoat && g.walkingOnBoat.boat === b);
          const hadMounted = !!this.getLocalMountedEntry(b);
          b.sunk = true;
          b.sinking = false;
          if (wasHelm) this.activeBoat = null;
          if (b.mesh) b.mesh.visible = false;
          if (g && (wasHelm || wasWalking || hadMounted) && typeof g.coastGuardRescueToNearestPort === "function") {
            g.coastGuardRescueToNearestPort(`${sp.name} sank — salvage at any Harbor`);
          } else if (g && g.ui) {
            g.ui.toast(`⚓ ${sp.name} HAS SUNK! Visit any Harbor to Salvage & Repair.`, true);
          }
        }
        continue;
      }

      // Compartmental flooding, open-ramp downflooding, bilge pump & deck fire simulation!
      const comps = b.compartments || [];
      let totalFlood = 0;
      let fwdFlood = 0, aftFlood = 0;
      const pumpPower = (b.bilgePumpOn && (b.engineHp || 0) > 10) ? 0.065 : 0.0;
      // Leaving the cargo ramp unlocked/open [U] in rough seas causes green-water downflooding!
      if (!b.deckLocked && !b.isBeached && roughness > 0.35 && comps.length > 0) {
        const rampComp = (b.id === "patrol" || b.id === "liberty") ? (comps.length - 1) : 0;
        comps[rampComp].flood = Math.min(1.0, comps[rampComp].flood + roughness * 0.055 * dt);
      }
      for (let ci = 0; ci < comps.length; ci++) {
        const cObj = comps[ci];
        if (cObj.breach > 0) cObj.flood = Math.min(1.0, cObj.flood + cObj.breach * dt);
        if (pumpPower > 0 && cObj.flood > 0) cObj.flood = Math.max(0, cObj.flood - pumpPower * dt);
      }
      // Progressive bulkhead overflow: once a compartment exceeds 62% flood, water spills over into neighboring holds!
      for (let ci = 0; ci < comps.length; ci++) {
        const fCur = comps[ci].flood;
        if (fCur > 0.62) {
          const spill = (fCur - 0.62) * 0.24 * dt;
          if (ci > 0) comps[ci - 1].flood = Math.min(1.0, comps[ci - 1].flood + spill);
          if (ci < comps.length - 1) comps[ci + 1].flood = Math.min(1.0, comps[ci + 1].flood + spill);
        }
      }
      for (let ci = 0; ci < comps.length; ci++) {
        const fCur = comps[ci].flood;
        totalFlood += fCur;
        if (ci < comps.length * 0.5) fwdFlood += fCur;
        else aftFlood += fCur;
      }
      b.floodLevel = comps.length > 0 ? (totalFlood / comps.length) : 0;
      if (b.fireLevel > 0.01) {
        b.hp = Math.max(0, b.hp - b.fireLevel * 4.8 * dt);
        b.engineHp = Math.max(0, (b.engineHp || 100) - b.fireLevel * 2.2 * dt);
        if (particles && Math.random() < 0.45) {
          particles.emitRGB(b.gx + (Math.random() - 0.5) * sp.width * 0.5, b.gy + sp.deckY + 1.2, b.gz + (Math.random() - 0.5) * sp.len * 0.3, (Math.random() - 0.5) * 2, 4.5, (Math.random() - 0.5) * 2, 1.0, 0.38, 0.08, 1.8, 0, 1.4);
        }
      }
      if (b.floodLevel >= 0.90 || b.hp <= 0) {
        b.sinking = true;
        const g = window._kkGame;
        if (g && g.ui) g.ui.toast(`🚨 ${sp.name.toUpperCase()} IS SINKING (${b.floodLevel >= 0.90 ? "FLOODED" : "HULL DESTROYED"})!`, true);
        if (!b._sinkDetonated && this.triggerNavalCatastrophicExplosion) {
          b._sinkDetonated = true;
          this.triggerNavalCatastrophicExplosion(b.gx, Math.max(seaL, b.gy || seaL), b.gz, sp, {
            isMagDet: false, sourceBoat: b, game: g, broadcast: true
          });
        }
      }

      const payloadKg = this.getPayloadKg(b, remotePlayersMap);
      const loadRatio = sp.maxPayloadKg > 0 ? Math.min(1.0, payloadKg / sp.maxPayloadKg) : 0;
      const engMult = 0.25 + 0.75 * Math.max(0, Math.min(1, (b.engineHp || 100) / 100));
      const floodSpdMult = Math.max(0.28, 1.0 - b.floodLevel * 0.65);
      const weightSpeedMult = (1.0 - loadRatio * 0.14) * engMult * floodSpdMult;
      const weightAccelMult = (1.0 - loadRatio * 0.20) * engMult * floodSpdMult;
      const maxMs = (sp.topSpeedKmh / 3.6) * weightSpeedMult * (boost ? 1.18 : 1.0);

      const fwdX = Math.sin(b.yaw), fwdZ = Math.cos(b.yaw);
      const fwdSpd = b.vx * fwdX + b.vz * fwdZ;
      const isPlaningHull = !!(sp.id === "strela" || sp.id === "patrol");
      const isHeavyShip   = !!(sp.len >= 40 && !sp.amphibious && !sp.isEkranoplan);

      // 1. Propeller Shaft RPM Spool-Up Inertia (massive warships build thrust smoothly!)
      const shaftSpoolRate = sp.len > 100 ? 0.58 : (sp.len > 35 ? 1.15 : 3.4);
      const targetShaft = b.anchored ? 0 : throttle;
      b.shaftThrust = (b.shaftThrust || 0) + (targetShaft - (b.shaftThrust || 0)) * Math.min(1, dt * shaftSpoolRate);

      // 2. Flow-Driven Rudder Authority + Prop-Wash (no spinning in place at 0 knots!)
      const rudMult = 0.30 + 0.70 * Math.max(0, Math.min(1, (b.rudderHp || 100) / 100));
      const baseTurnRate = sp.turnRate || (sp.amphibious ? 0.65 : (sp.id === "strela" ? 1.45 : (sp.id === "serna" ? 0.72 : 1.0)));
      const propWashAuth = Math.abs(b.shaftThrust) * 0.14;
      const flowAuth = Math.min(1.0, Math.abs(fwdSpd) / (sp.len > 60 ? 8.5 : 5.0));
      const steerAuth = sp.amphibious ? 1.0 : Math.min(1.0, 0.08 + flowAuth * 0.85 + propWashAuth);
      b.rudderAngle = (b.rudderAngle || 0) + (steer - (b.rudderAngle || 0)) * Math.min(1, dt * (sp.len > 80 ? 1.6 : (sp.len > 45 ? 2.4 : 5.5)));
      const tgtAngVel = b.rudderAngle * baseTurnRate * rudMult * steerAuth * (fwdSpd >= -0.4 ? 1 : -1);
      b.angVel = (b.angVel || 0) + (tgtAngVel - (b.angVel || 0)) * Math.min(1, dt * (sp.len > 80 ? 1.25 : (sp.len > 45 ? 1.8 : 4.8)));
      b.yaw += b.angVel * dt;

      // 3. Thrust + True Quadratic Hydrodynamic Drag (v²) + Planing Transition + Turning Speed Bleed
      const nFwdX = Math.sin(b.yaw), nFwdZ = Math.cos(b.yaw);
      const curSpd = Math.hypot(b.vx, b.vz);
      const planingFrac = isPlaningHull ? Math.max(0, Math.min(1, (curSpd - 9.5) / 8.0)) : 0;
      if (Math.abs(b.shaftThrust) > 0.005) {
        const revMult = b.shaftThrust < 0 ? 0.62 : 1.0;
        const accel = sp.accelMs2 * weightAccelMult * revMult * (boost ? 1.26 : 1.0) * (1.0 + planingFrac * 0.16);
        b.vx += nFwdX * b.shaftThrust * accel * dt;
        b.vz += nFwdZ * b.shaftThrust * accel * dt;
      }

      // Cyclonic hurricane wind drift & crosswind yaw buffeting!
      if (!b.isBeached && (windX !== 0 || windZ !== 0)) {
        const hullWindMult = (sp.massScale || 0.5) * 0.36;
        const anchorMult = b.anchored ? 0.25 : 1.0;
        b.vx += windX * hullWindMult * anchorMult * dt;
        b.vz += windZ * hullWindMult * anchorMult * dt;
        if (!b.anchored && hInt > 0.2) {
          const rX = Math.cos(b.yaw), rZ = -Math.sin(b.yaw);
          const crossW = windX * rX + windZ * rZ;
          b.yaw += Math.max(-0.50, Math.min(0.50, crossW * 0.0085)) * dt * Math.min(1.0, (sp.massScale || 0.6) + 0.2);
        }
      }

      // Quadratic hydrodynamic drag (ships coast realistically at low speed, hit real wave resistance at hull speed!)
      const linDrag = sp.amphibious ? 0.45 : (sp.len > 100 ? 0.075 : (sp.len > 40 ? 0.14 : (0.34 - planingFrac * 0.12)));
      const quadDrag = (curSpd / Math.max(6, maxMs)) * (sp.amphibious ? 0.35 : (sp.len > 100 ? 0.26 : (sp.len > 40 ? 0.36 : (0.58 - planingFrac * 0.18))));
      const turnBleedDrag = Math.abs(b.rudderAngle || 0) * (curSpd / Math.max(6, maxMs)) * (isHeavyShip ? 0.34 : 0.24);
      const anchorDrag = b.anchored ? 1.85 : 0;
      const totalDrag = Math.exp(-dt * (linDrag + quadDrag + turnBleedDrag + anchorDrag));
      b.vx *= totalDrag;
      b.vz *= totalDrag;

      // Realistic Stern Swing / Drift Angle (keel lateral resistance scales with hull length!)
      if (!sp.amphibious) {
        const rightX = Math.cos(b.yaw), rightZ = -Math.sin(b.yaw);
        const latV = b.vx * rightX + b.vz * rightZ;
        const baseLatRate = sp.len > 100 ? 1.35 : (sp.len > 40 ? 2.05 : 3.35);
        const latKill = Math.min(1, dt * (hInt > 0.25 && !inEye ? baseLatRate * 0.72 : baseLatRate));
        b.vx -= rightX * latV * latKill;
        b.vz -= rightZ * latV * latKill;
      }
      const spd = Math.hypot(b.vx, b.vz);
      const effMaxMs = maxMs + (hInt > 0.1 && !inEye ? 7.5 * hInt : 0);
      if (spd > effMaxMs) { b.vx *= effMaxMs / spd; b.vz *= effMaxMs / spd; }

      // MULTI-POINT HULL TERRAIN COLLISION (skip 5-point queries on motionless anchored unpiloted ships!)
      const nextX = b.gx + b.vx * dt;
      const nextZ = b.gz + b.vz * dt;
      const hl = Math.max(4, (sp.len || 16) * 0.44), hw = Math.max(1.8, (sp.width || 5) * 0.42);
      const fX = nFwdX, fZ = nFwdZ;
      const rX = Math.cos(b.yaw), rZ = -Math.sin(b.yaw);
      let tiCenter = null;
      let maxHullGroundH = seaL - 10;
      if (b.anchored && spd < 0.06 && !isPiloted && b._cachedCenterGroundH !== undefined) {
        maxHullGroundH = b._cachedHullGroundH;
        tiCenter = { height: b._cachedCenterGroundH };
      } else {
        tiCenter = this.world.getTerrainInfo(nextX, nextZ, false);
        maxHullGroundH = tiCenter.height;
        if (!sp.amphibious && sp.len > 12) {
          const hBow  = this.world.getTerrainInfo(nextX + fX * hl, nextZ + fZ * hl, false).height;
          const hStn  = this.world.getTerrainInfo(nextX - fX * hl, nextZ - fZ * hl, false).height;
          const hPort = this.world.getTerrainInfo(nextX - rX * hw, nextZ - rZ * hw, false).height;
          const hStbd = this.world.getTerrainInfo(nextX + rX * hw, nextZ + rZ * hw, false).height;
          maxHullGroundH = Math.max(maxHullGroundH, hBow, hStn, hPort, hStbd);
        }
        b._cachedCenterGroundH = tiCenter.height;
        b._cachedHullGroundH = maxHullGroundH;
      }
      b.waterDepth = Math.max(0, seaL - tiCenter.height);
      b.isBeached = maxHullGroundH >= seaL - 0.5;

      const targetCushion = b.anchored ? 0.0 : 1.0;
      b.cushionAnim += (targetCushion - b.cushionAnim) * Math.min(1, dt * 3.8);
      if (b.skirtMesh) {
        b.skirtMesh.scale.y = 0.38 + b.cushionAnim * 0.62;
      }

      const hullWaveDamp = sp.hullWaveDamp || (sp.id === "zubr" ? 0.65 : (sp.id === "serna" ? 0.78 : (sp.id === "patrol" ? 1.05 : 1.28)));
      // Size-dynamic seakeeping: small boats bob briskly on every ripple; 180–270m battleships have slow, heavy, damped ocean inertia!
      const shipLen = Math.max(8, sp.len || 16);
      const sizeBobScale  = Math.max(0.10, Math.min(1.15, Math.pow(18.0 / shipLen, 0.78)));
      const sizeFreqScale = Math.max(0.26, Math.min(1.05, Math.sqrt(18.0 / shipLen)));
      const sizeRespRate  = Math.max(1.8, Math.min(7.0, 2.0 + sizeBobScale * 4.8));
      const effWavePhase  = this.wavePhase * sizeFreqScale;
      const effChopPhase  = this.chopPhase * sizeFreqScale;

      const primaryAmp = (sp.id === "strela" ? 0.24 : 0.16) * (0.28 + 0.72 * sizeBobScale) * (1.0 + roughness * 4.2 * hullWaveDamp);
      const chopAmp = primaryAmp * 0.42 * Math.min(1.0, roughness);
      const chopP85 = effChopPhase * 0.85;
      let wBow = 0, wStn = 0, wPort = 0, wStbd = 0;
      if (!b.isBeached && (!b.mesh || b.mesh.visible)) {
        const bx1 = b.gx + fX * hl, bz1 = b.gz + fZ * hl;
        const bx2 = b.gx - fX * hl, bz2 = b.gz - fZ * hl;
        const bx3 = b.gx - rX * hw, bz3 = b.gz - rZ * hw;
        const bx4 = b.gx + rX * hw, bz4 = b.gz + rZ * hw;
        wBow  = Math.sin(effWavePhase + bx1 * 0.032 + bz1 * 0.018) * primaryAmp + Math.sin(chopP85 - bx1 * 0.055 + bz1 * 0.048) * chopAmp;
        wStn  = Math.sin(effWavePhase + bx2 * 0.032 + bz2 * 0.018) * primaryAmp + Math.sin(chopP85 - bx2 * 0.055 + bz2 * 0.048) * chopAmp;
        wPort = Math.sin(effWavePhase + bx3 * 0.032 + bz3 * 0.018) * primaryAmp + Math.sin(chopP85 - bx3 * 0.055 + bz3 * 0.048) * chopAmp;
        wStbd = Math.sin(effWavePhase + bx4 * 0.032 + bz4 * 0.018) * primaryAmp + Math.sin(chopP85 - bx4 * 0.055 + bz4 * 0.048) * chopAmp;
      }
      const rogueSwell = b.isBeached ? 0.0 : ((wBow + wStn + wPort + wStbd) * 0.25);

      // Flooding progressively lowers freeboard!
      const floodSink = b.floodLevel * (sp.deckY * 0.68);
      const trimSink = loadRatio * (sp.amphibious ? 0.35 : 0.42) + floodSink;
      const isWig = !!sp.isEkranoplan;
      const wigFrac = isWig ? Math.max(0, Math.min(1, ((b.speedKmh || 0) - 85) / 115)) : 0;
      const wigAlt  = isWig ? (wigFrac * (4.8 + Math.min(2.8, Math.max(0, ((b.speedKmh || 0) - 200) / 150) * 2.4))) : 0;
      b.wigAlt = wigAlt;
      if (sp.amphibious) {
        const maxSlopeH = seaL + 22.0;
        if (tiCenter.height <= maxSlopeH) { b.gx = nextX; b.gz = nextZ; }
        else { b.vx *= Math.exp(-dt * 4.5); b.vz *= Math.exp(-dt * 4.5); }
        const cushionLift = -0.85 * (1.0 - b.cushionAnim);
        b.gy = Math.max(seaL, tiCenter.height) + 0.30 + cushionLift - trimSink + rogueSwell * 0.78 * b.cushionAnim;
      } else {
        const clearanceY = seaL + 0.45 + (isWig ? wigAlt * 0.75 : 0);
        if (maxHullGroundH < clearanceY) {
          b.gx = nextX; b.gz = nextZ;
        } else {
          // Progressive shoal grounding drag instead of arcadey pinball bounce!
          if (spd > 5.5 && b._groundScrapeCd <= 0) {
            b._groundScrapeCd = 2.0;
            this.applyBoatDamage(b, spd * (isWig ? 1.8 : 3.2), { breachRate: 0.04, source: isWig ? "TERRAIN IMPACT" : "SHOAL GROUNDING" });
            if (audio && audio.playImpact) audio.playImpact(0.75);
          }
          const gDamp = Math.exp(-dt * 5.2);
          b.vx *= gDamp; b.vz *= gDamp;
          if (b.telegraphCmd && b.telegraphCmd > 0) b.telegraphCmd = 0;
        }
        const surfH = Math.max(seaL, maxHullGroundH);
        const targetGy = isWig
          ? (seaL + (surfH - seaL) * wigFrac + wigAlt - trimSink * (1.0 - wigFrac * 0.85) + rogueSwell * (1.0 - wigFrac * 0.78))
          : (seaL - trimSink + rogueSwell);
        if (isWig) b.gy += (targetGy - (b.gy || seaL)) * Math.min(1, dt * 4.5);
        else b.gy = targetGy;
      }

      const lim = KK.HALF_WORLD - 400;
      b.gx = Math.max(-lim, Math.min(lim, b.gx));
      b.gz = Math.max(-lim, Math.min(lim, b.gz));
      b.speedKmh = Math.hypot(b.vx, b.vz) * 3.6;

      // Dynamic Bow-Slam Spray when cutting through wave crests at speed!
      if (!b.isBeached && !isWig && particles && fwdSpd > 6.5 && wBow > 0.24 && (b._bowSprayCd || 0) <= 0) {
        b._bowSprayCd = 0.22;
        particles.emitWaterSplash(b.gx + fX * hl * 0.96, seaL + 0.65, b.gz + fZ * hl * 0.96, Math.min(3.2, 0.8 + (fwdSpd / 16) * (0.7 + roughness)));
      }
      if (b._bowSprayCd > 0) b._bowSprayCd -= dt;

      const targetRamp = b.deckLocked ? 0.0 : 1.0;
      b.rampAnim += (targetRamp - b.rampAnim) * Math.min(1, dt * 3.4);
      if (b.rampPivot) b.rampPivot.rotation.x = b.rampRestRotX + (b.rampOpenRotX - b.rampRestRotX) * b.rampAnim;

      // Decay wave-shock kicks (slower decay when heavily flooded -> real capsize risk!)
      const shockDecay = Math.exp(-dt * (b.floodLevel > 0.35 ? 1.2 : 2.3));
      b.shockRoll = (b.shockRoll || 0) * shockDecay;
      b.shockPitch = (b.shockPitch || 0) * shockDecay;

      // 4. 4-Point Wave Seakeeping + Authentic Inward (Planing) vs. Outward (Displacement Warship) Turn Heel!
      const bowLift = isWig
        ? (0.045 * Math.sin(wigFrac * Math.PI) + 0.025 * wigFrac)
        : (isPlaningHull ? (0.04 + planingFrac * 0.085) : (Math.min(0.06, (b.speedKmh / 145) * 0.05) * sizeBobScale));
      const crossWindRoll = (!b.isBeached && (windX !== 0 || windZ !== 0))
        ? Math.max(-0.34, Math.min(0.34, (windX * Math.cos(b.yaw) - windZ * Math.sin(b.yaw)) * 0.0085 * hullWaveDamp))
        : 0;
      const floodTrimPitch = (fwdFlood - aftFlood) * 0.16;
      const floodListRoll = b.floodLevel * 0.28 * (Math.sin(b.yaw * 2.0) >= 0 ? 1 : -1);
      const geomWavePitch = b.isBeached ? 0 : Math.atan2(wStn - wBow, Math.max(8, hl * 2.0)) * (1.0 - wigFrac * 0.82) * Math.min(1.4, 0.75 + hullWaveDamp * 0.35);
      const geomWaveRoll  = b.isBeached ? 0 : Math.atan2(wPort - wStbd, Math.max(3, hw * 2.0)) * (1.0 - wigFrac * 0.78) * Math.min(1.35, 0.55 + hullWaveDamp * 0.45);
      const wavePitch = geomWavePitch - bowLift;
      // Planing boats & WIG bank INWARD into turns; heavy displacement warships heel OUTWARD from centrifugal force!
      const spdFrac = Math.min(1.15, (b.speedKmh || 0) / Math.max(25, sp.topSpeedKmh || 55));
      const bankRoll = (isWig || isPlaningHull)
        ? (-b.rudderAngle * Math.min(0.28, spdFrac * (isWig ? 0.26 : 0.22)))
        : (b.rudderAngle * Math.min(0.14, spdFrac * 0.11) * (isHeavyShip ? 1.15 : 0.65));
      const stormRoll = b.isBeached ? 0 : (geomWaveRoll + crossWindRoll);
      const maxRollLim = (sp.capsizeRad || 1.05) + 0.25;
      const targetPitch = Math.max(-0.65, Math.min(0.65, wavePitch + floodTrimPitch + b.shockPitch));
      const targetRoll = Math.max(-maxRollLim, Math.min(maxRollLim, bankRoll + stormRoll + floodListRoll + b.shockRoll));
      b.pitch += (targetPitch - b.pitch) * Math.min(1, dt * sizeRespRate);
      b.roll  += (targetRoll  - b.roll)  * Math.min(1, dt * sizeRespRate);

      // Real Capsize check in extreme seas / cryptid hits!
      if (!b.isBeached && !isWig && Math.abs(b.roll) > (sp.capsizeRad || 1.05)) {
        b.capsized = true;
        b.sinking = true;
        const g = window._kkGame;
        if (g && g.ui) g.ui.toast(`🌊 ${sp.name.toUpperCase()} CAPSIZED IN HEAVY SEAS!`, true);
        if (!b._sinkDetonated && this.triggerNavalCatastrophicExplosion) {
          b._sinkDetonated = true;
          this.triggerNavalCatastrophicExplosion(b.gx, Math.max(seaL, b.gy || seaL), b.gz, sp, {
            isMagDet: false, sourceBoat: b, game: g, broadcast: true
          });
        }
      }

      this.world.toLocal(b.gx, b.gy, b.gz, b.mesh.position);
      b.mesh.rotation.set(b.pitch, b.yaw, b.roll, "YXZ");

      // Live rotating deck gun turrets slew at realistic slow IRL angular rates — auto-tracking [SHIFT] locked radar target with ballistic lead!
      if (b.deckGuns && b.deckGuns.length > 0) {
        const gRef = window._kkGame;
        let targetYawLocal = null, targetPitch = 0;
        const activeGrp = b.weaponGroup || "main";
        const lockedTgt = (b === this.activeBoat && gRef) ? this.getLockedNavalTarget(b, gRef) : null;
        if (lockedTgt) {
          const repGun = b.deckGuns.find((g) => (g.group || (g.isMain ? "main" : "secondary")) === activeGrp) || b.deckGuns[0];
          const repCal = repGun ? (repGun.cal || 305) : 305;
          const isAA = (activeGrp === "aa" || b.shellType === "VT" || repCal <= 105);
          const sol = this.computeNavalFcsSolution(b, lockedTgt, repCal, isAA);
          if (sol) {
            targetYawLocal = sol.worldYaw - (b.yaw || 0);
            targetPitch = -sol.elevPitch;
          }
        } else if (b === this.activeBoat && gRef && gRef.camera) {
          if (!this._tmpAim) this._tmpAim = new THREE.Vector3();
          gRef.camera.getWorldDirection(this._tmpAim);
          const worldAimYaw = Math.atan2(this._tmpAim.x, this._tmpAim.z);
          targetYawLocal = worldAimYaw - (b.yaw || 0);
          const minPitch = (activeGrp === "aa") ? -1.48 : -0.78;
          targetPitch = Math.max(minPitch, Math.min(0.16, -Math.asin(Math.max(-1, Math.min(1, this._tmpAim.y)))));
        }
        let maxAlignErr = 0;
        for (let gi = 0; gi < b.deckGuns.length; gi++) {
          const dg = b.deckGuns[gi];
          const dgGrp = dg.group || (dg.isMain ? "main" : "secondary");
          const isSelected = (dgGrp === activeGrp);
          if (dg.yawPiv && targetYawLocal !== null && isSelected) {
            let diff = targetYawLocal - dg.yawPiv.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const maxStep = (dg.traverseRate || (dg.isMain ? 0.14 : 0.35)) * dt;
            if (Math.abs(diff) <= maxStep) dg.yawPiv.rotation.y = targetYawLocal;
            else dg.yawPiv.rotation.y += Math.sign(diff) * maxStep;
            if (Math.abs(diff) > maxAlignErr) maxAlignErr = Math.abs(diff);
          }
          if (dg.pitchPiv && targetYawLocal !== null && isSelected) {
            const pDiff = targetPitch - dg.pitchPiv.rotation.x;
            const pStep = (dg.elevRate || 0.22) * dt;
            if (Math.abs(pDiff) <= pStep) dg.pitchPiv.rotation.x = targetPitch;
            else dg.pitchPiv.rotation.x += Math.sign(pDiff) * pStep;
            if (Math.abs(pDiff) > maxAlignErr) maxAlignErr = Math.abs(pDiff);
          }
          if (dg.barrelGrp) {
            if (dg.recoil > 0.001) {
              dg.recoil = Math.max(0, dg.recoil - dt * ((dg.cal || 0) >= 200 ? 2.4 : 4.2));
              const recDist = (dg.cal || 0) >= 380 ? 2.85 : ((dg.cal || 0) >= 200 ? 2.15 : (dg.isMain ? 1.15 : 0.72));
              dg.barrelGrp.position.z = -dg.recoil * recDist;
            } else if (dg.barrelGrp.position.z !== 0) {
              dg.barrelGrp.position.z = 0;
            }
          }
        }
        b.turretAlignErrDeg = Math.round(maxAlignErr * 180 / Math.PI);
      }

      // Liberty Ship & Soviet Battleships authentic coal/oil funnel smoke plumes when underway!
      if ((b.id === "liberty" || b.id === "marat" || b.id === "sovetsky_soyuz") && particles && !b.anchored && b.mesh.visible) {
        b._smokeCd = (b._smokeCd || 0) - dt;
        if (b._smokeCd <= 0) {
          b._smokeCd = 0.16;
          const th = Math.abs(throttle) + 0.25;
          const stacks = b.id === "sovetsky_soyuz"
            ? [[0, 33.2, 6.6], [0, 33.2, -23.4]]
            : (b.id === "marat" ? [[0, 25.0, 17.8], [0, 25.4, -7.5]] : [[0, 19.8, -5.8]]);
          for (const [fx, fy, fz] of stacks) {
            this.boatLocalToWorld(b, fx, fy, fz, this._tmpV);
            const sz = b.id === "sovetsky_soyuz" ? (4.4 + th * 2.4) : (b.id === "marat" ? (3.2 + th * 1.8) : (2.2 + th * 1.4));
            particles.emitRGB(this._tmpV.x, this._tmpV.y, this._tmpV.z, -nFwdX * 4.2 + (Math.random() - 0.5) * 1.8, 5.2 + th * 3.4, -nFwdZ * 4.2 + (Math.random() - 0.5) * 1.8, 0.18, 0.19, 0.21, sz, 0, 3.8);
          }
        }
      }

      // Project 903 Lun-Class Ekranoplan: 8× NK-87 turbofan glow cones & roaring WIG ocean spray rooster tail!
      if (sp.isEkranoplan && b.mesh && b.mesh.visible) {
        const absT = b.anchored ? 0 : Math.min(1.0, Math.abs(throttle) + (b.speedKmh || 0) / 360);
        const absList = b.mesh.userData && b.mesh.userData.lunAfterburners;
        if (absList) {
          const glowOp = absT > 0.18 ? Math.min(0.82, (absT - 0.15) * 0.95) : 0.0;
          const flick = 0.85 + Math.random() * 0.30;
          for (let ai = 0; ai < absList.length; ai++) {
            const ab = absList[ai];
            ab.visible = glowOp > 0.02;
            if (ab.visible) {
              ab.material.opacity = glowOp * flick;
              ab.scale.set(1.0, 0.65 + absT * 0.95 * flick, 1.0);
            }
          }
        }
        if (particles && !b.anchored && (b.speedKmh || 0) > 25) {
          b._lunSprayCd = (b._lunSprayCd || 0) - dt;
          if (b._lunSprayCd <= 0) {
            b._lunSprayCd = 0.045;
            const sprayInt = Math.min(1.0, (b.speedKmh || 0) / 220);
            // Massive twin sea-skim spray plumes behind the wingtip hydro-skis & 8-engine wash
            for (const s of [-1, 1]) {
              this.boatLocalToWorld(b, s * 11.0, 0.5, -18.0, this._tmpV);
              particles.emitRGB(
                this._tmpV.x, seaL + 1.2 + Math.random() * 1.4, this._tmpV.z,
                -nFwdX * (16 + sprayInt * 24) + s * Math.cos(b.yaw) * (4 + sprayInt * 6),
                2.5 + sprayInt * 6.5,
                -nFwdZ * (16 + sprayInt * 24) - s * Math.sin(b.yaw) * (4 + sprayInt * 6),
                0.86, 0.94, 1.0, 3.6 + sprayInt * 3.4, -3.2, 1.35
              );
            }
          }
        }
      }

      // Live Naval X-Ray Animation (only runs when X-Ray [X] is active -> 0 idle overhead!)
      if (b.xrayOn && b.xrayData) {
        const xd = b.xrayData;
        const rpmSpd = b.anchored ? 1.2 : (3.5 + (b.speedKmh / Math.max(15, sp.topSpeedKmh)) * 16.0);
        b._steamPhase = (b._steamPhase || 0) + dt * rpmSpd;
        for (let si = 0; si < xd.xrayShafts.length; si++) {
          const shObj = xd.xrayShafts[si];
          // Horizontal CylinderGeometry shafts (rotation.x = PI/2) must spin around local Y (their own axis), NOT Z (which swings the whole shaft sideways!)
          if (shObj.isMesh) shObj.rotation.y += dt * rpmSpd;
          else shObj.rotation.z += dt * rpmSpd;
        }
        for (let pi = 0; pi < xd.xrayPistons.length; pi++) {
          const pMesh = xd.xrayPistons[pi];
          pMesh.position.y = pMesh.userData._baseY + Math.sin(b._steamPhase + pMesh.userData._phase) * 0.55;
        }
        if (xd.xrayRudder) xd.xrayRudder.rotation.y = -(b.rudderAngle || 0) * 0.65;
        for (let bi = 0; bi < xd.xrayBoilerGlows.length; bi++) {
          xd.xrayBoilerGlows[bi].opacity = 0.35 + Math.min(0.60, (Math.abs(throttle) * 0.55) + Math.sin(b._steamPhase * 2) * 0.08);
        }
        for (let fi = 0; fi < xd.xrayFloodMeshes.length; fi++) {
          const fm = xd.xrayFloodMeshes[fi];
          const fl = (comps[fi] && comps[fi].flood) || 0;
          fm.visible = fl > 0.02;
          if (fm.visible) {
            const sc = Math.max(0.05, fl);
            fm.scale.y = sc;
            fm.position.y = fm.userData._baseY + (fm.userData._maxH * sc) * 0.5;
          }
        }
        // Color-code Engine & Rudder X-Ray modules by live HP!
        const colorMod = (key, hpFrac) => {
          const arr = xd.moduleXrayMats[key];
          if (!arr) return;
          const hex = hpFrac > 0.65 ? 0x22c55e : (hpFrac > 0.30 ? 0xf59e0b : 0xef4444);
          for (let mi = 0; mi < arr.length; mi++) arr[mi].color.setHex(hex);
        };
        colorMod("engine", (b.engineHp || 0) / 100);
        colorMod("rudder", (b.rudderHp || 0) / 100);
      }

      // v32.0.7 FPS Overhaul: Distance-cull unoccupied parked boats far from camera
      const bDistSq = b.mesh.position.x * b.mesh.position.x + b.mesh.position.z * b.mesh.position.z;
      const bMaxDist = (this.world && this.world._isAirborne) ? 4000 : 2000;
      const bVis = isPiloted || b.cruiseOn || bDistSq <= (bMaxDist * bMaxDist);
      if (b.mesh.visible !== bVis) b.mesh.visible = bVis;

      if (b.navLightsGroup) b.navLightsGroup.visible = bVis && !!b.navLightsOn;
      if (b.spotCone) b.spotCone.visible = bVis && !!b.spotLightOn;
      if (isPiloted && b.spotLightOn && b.spotMountLocal) {
        spotUsed = true;
        const sm = b.spotMountLocal;
        this.boatLocalToWorld(b, sm.x, sm.y, sm.z + 0.5, this._tmpV);
        this.world.toLocal(this._tmpV.x, this._tmpV.y, this._tmpV.z, this.sharedSpotLight.position);
        this.boatLocalToWorld(b, sm.x, sm.y - 7.5, sm.z + 65, this._tmpT);
        this.world.toLocal(this._tmpT.x, this._tmpT.y, this._tmpT.z, this.sharedSpotTarget.position);
        this.sharedSpotLight.intensity = 5.2;
      }

      if (b.bayChains && b.bayChains.length > 0) {
        const occBays = new Set((b.deckVehicles || []).map((d) => d.bayIdx));
        if (remotePlayersMap && localPeerId) {
          for (const rp of remotePlayersMap.values()) {
            if (rp.boatMount && rp.boatMount.ownerPeerId === localPeerId && typeof rp.boatMount.bayIdx === "number") {
              occBays.add(rp.boatMount.bayIdx);
            }
          }
        }
        for (let ci = 0; ci < b.bayChains.length; ci++) {
          b.bayChains[ci].visible = occBays.has(ci);
        }
      }

      if (b.fans && b.fans.length > 0) {
        const fSpd = b.anchored ? 1.8 : (isPiloted ? (10 + Math.abs(throttle) * 24) : 4.0);
        for (const fn of b.fans) fn.rotation.z += dt * fSpd;
      }
      if (b.radars && b.radars.length > 0) {
        for (const rd of b.radars) rd.rotation.y += dt * 2.2;
      }
      if (b.helmWheel) b.helmWheel.rotation.z += (-steer * 2.2 - b.helmWheel.rotation.z) * Math.min(1, dt * 8);
      if (b.helmLever) b.helmLever.rotation.x += (throttle * 0.65 - b.helmLever.rotation.x) * Math.min(1, dt * 8);

      if (isPiloted && !b.isBeached && particles) {
        if (this.boatWake && this.boatWake.wash) {
          const wk = this.boatWake;
          const seaLW = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
          const spdF = Math.min(1.0, Math.max(0, (b.speedKmh - 4) / (sp.isEkranoplan ? 140 : 48)));
          const halfBeam = Math.max(2.2, (sp.width || 6) * 0.48);
          const halfLen  = Math.max(5.0, (sp.len || 16) * 0.42);
          const rX = Math.cos(b.yaw), rZ = -Math.sin(b.yaw);
          const fX = Math.sin(b.yaw), fZ = Math.cos(b.yaw);

          if (wk.boatId !== b.id) { wk.boatId = b.id; wk.trail.length = 0; wk.uvDist = 0; }

          // Age existing breadcrumb nodes & cull faded tail
          const maxAge = sp.isBattleship ? 22.0 : (sp.isEkranoplan ? 12.0 : 10.0);
          for (let ti = wk.trail.length - 1; ti >= 0; ti--) {
            wk.trail[ti].age += dt;
            if (wk.trail[ti].age > maxAge) wk.trail.pop();
          }

          // Sample a new world-space node behind the hull whenever we travel minStep meters
          const sternX = b.gx - fX * (halfLen * 0.68);
          const sternZ = b.gz - fZ * (halfLen * 0.68);
          const minStep = Math.max(2.6, (sp.len || 16) * 0.085);
          if (spdF > 0.02) {
            const head = wk.trail[0];
            const distFromHead = head ? Math.hypot(sternX - head.x, sternZ - head.z) : 999;
            if (!head || distFromHead >= minStep) {
              wk.uvDist += head ? distFromHead : 0;
              wk.trail.unshift({
                x: sternX, z: sternZ,
                rx: rX, rz: rZ,
                beam: halfBeam,
                spd: spdF,
                uv: wk.uvDist / Math.max(16, halfBeam * 3.8),
                age: 0
              });
              if (wk.trail.length > wk.maxPts) wk.trail.pop();
            }
          }

          // Live bow/stern anchor + curved trail -> build 3 continuous world-space ocean ribbons!
          if (wk.trail.length >= 2) {
            wk.grp.visible = true;
            wk.grp.position.set(0, 0, 0);
            wk.grp.rotation.set(0, 0, 0);
            const n = wk.trail.length;
            const wakeY = seaLW + 0.16;
            const kSpreadRate = (sp.isBattleship ? 5.2 : (sp.isEkranoplan ? 9.5 : 4.2)) * (0.45 + spdF * 0.75);
            const wSpreadRate = (sp.isBattleship ? 2.4 : (sp.isEkranoplan ? 3.8 : 1.7));

            const fillRibbon = (rib, mode) => {
              const pArr = rib.pos, uArr = rib.uv, cArr = rib.col;
              for (let i = 0; i < n; i++) {
                const pt = wk.trail[i];
                const isLive = (i === 0 && spdF > 0.02);
                const px = isLive ? sternX : pt.x;
                const pz = isLive ? sternZ : pt.z;
                const prx = isLive ? rX : pt.rx;
                const prz = isLive ? rZ : pt.rz;
                const age = isLive ? 0 : pt.age;
                const lifeFrac = Math.max(0, 1.0 - age / maxAge);
                const fade = lifeFrac * lifeFrac * pt.spd * (i < n ? 1.0 : 0.0);

                let centerOff = 0, halfW = 1.0;
                if (mode === 0) {
                  // Center foaming prop-wash ribbon (curves right along the ship's turning path!)
                  centerOff = 0;
                  halfW = pt.beam * 0.68 + age * wSpreadRate;
                } else {
                  // Port (-1) / Starboard (+1) diverging Kelvin V-wave crest
                  const side = mode;
                  centerOff = side * (pt.beam * 0.92 + age * kSpreadRate);
                  halfW = Math.max(1.4, pt.beam * 0.34) + age * (kSpreadRate * 0.24);
                }

                const lx = px + prx * (centerOff - halfW);
                const lz = pz + prz * (centerOff - halfW);
                const rx2 = px + prx * (centerOff + halfW);
                const rz2 = pz + prz * (centerOff + halfW);
                const yOff = wakeY + (mode === 0 ? 0.02 : 0.06);

                this.world.toLocal(lx, yOff, lz, this._tmpV);
                const vi = i * 6;
                pArr[vi] = this._tmpV.x; pArr[vi + 1] = this._tmpV.y; pArr[vi + 2] = this._tmpV.z;
                this.world.toLocal(rx2, yOff, rz2, this._tmpV);
                pArr[vi + 3] = this._tmpV.x; pArr[vi + 4] = this._tmpV.y; pArr[vi + 5] = this._tmpV.z;

                const ui = i * 4;
                const vCoord = isLive ? (wk.uvDist / Math.max(16, halfBeam * 3.8)) : pt.uv;
                uArr[ui] = 0; uArr[ui + 1] = vCoord;
                uArr[ui + 2] = 1; uArr[ui + 3] = vCoord;

                // Bright white froth near hull -> turquoise aerated water -> dark fade at tail
                const br = fade;
                const cR = br * (0.72 + 0.28 * lifeFrac);
                const cG = br * (0.90 + 0.10 * lifeFrac);
                const cB = br;
                cArr[vi] = cR; cArr[vi + 1] = cG; cArr[vi + 2] = cB;
                cArr[vi + 3] = cR; cArr[vi + 4] = cG; cArr[vi + 5] = cB;
              }
              rib.geo.setDrawRange(0, (n - 1) * 6);
              rib.geo.attributes.position.needsUpdate = true;
              rib.geo.attributes.uv.needsUpdate = true;
              rib.geo.attributes.color.needsUpdate = true;
            };

            fillRibbon(wk.wash, 0);
            fillRibbon(wk.kelvinL, -1);
            fillRibbon(wk.kelvinR, 1);
            // Center prop-wash drifts gently backward away from stern (+uv); Kelvin crests stay anchored to ocean surface!
            wk.texWash.offset.y = (wk.texWash.offset.y + dt * (0.18 + spdF * 0.32)) % 1.0;
            wk.texKelvin.offset.y = (wk.texKelvin.offset.y + dt * (0.04 + spdF * 0.08)) % 1.0;
          } else {
            wk.grp.visible = false;
          }
        }
        // Crisp bow-cut wave sheets peeling off both sides of the prow (stronger in turns & speed!)
        if (!sp.isEkranoplan && b.speedKmh > 10 && Math.random() < Math.min(0.95, 0.35 + (b.speedKmh / 55) * 0.55)) {
          const seaLW = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
          const rX = Math.cos(b.yaw), rZ = -Math.sin(b.yaw);
          const bowDist = (sp.len || 16) * 0.42;
          const halfW = (sp.width || 6) * 0.34;
          const bowSpd = Math.min(3.6, (b.speedKmh / 42) * (1.0 + roughness * 0.45));
          for (const side of [-1, 1]) {
            const turnBoost = (side * (b.rudderAngle || 0) < 0) ? 1.45 : 0.85;
            particles.emitWaterSplash(
              b.gx + nFwdX * bowDist + rX * halfW * side,
              seaLW + 0.65,
              b.gz + nFwdZ * bowDist + rZ * halfW * side,
              bowSpd * turnBoost
            );
          }
        }
        // Churning stern prop-wash rooster tail
        if (b.speedKmh > 12 && Math.random() < Math.min(0.92, 0.55 + roughness * 0.30)) {
          const seaLW = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
          particles.emitWaterSplash(b.gx - nFwdX * (sp.len * 0.44), seaLW + 0.45, b.gz - nFwdZ * (sp.len * 0.44), Math.min(3.4, (b.speedKmh / 46) * (1.0 + roughness * 0.55)));
        }
      } else if (isPiloted && this.boatWake) {
        this.boatWake.grp.visible = false;
      }

      const localEntry = this.getLocalMountedEntry(b);
      if (localEntry && vehicle) {
        const wRadV = (vehicle.spec && vehicle.spec.wheelRadius) ? vehicle.spec.wheelRadius : 0.44;
        const rHgtV = (vehicle.vState && vehicle.vState.tuning && vehicle.vState.tuning.rideHeight) ? vehicle.vState.tuning.rideHeight : 0.34;
        const deckCarLift = wRadV + rHgtV + 0.10;
        this.boatLocalToWorld(b, localEntry.x, sp.deckY + deckCarLift, localEntry.z, this._tmpV);
        vehicle.pos.copy(this._tmpV);
        vehicle.vel.set(b.vx, 0, b.vz);
        vehicle.angVel.set(0, 0, 0);
        this._tmpE.set(b.pitch, b.yaw + (localEntry.relYaw || 0), b.roll, "YXZ");
        vehicle.quat.setFromEuler(this._tmpE);
        vehicle.inWaterDepth = 0;
        vehicle.hydrolocked = false;
      }
    }

    this._updateNavalShellsAndEnemies(dt, window.__GAME__ || window._kkGame);
    if (!this.activeBoat && this.boatWake) this.boatWake.grp.visible = false;
    if (!spotUsed && this.sharedSpotLight.intensity > 0) {
      this.sharedSpotLight.intensity = 0.0;
    }
  }

  removeRemoteBoat(peerId) {
    const rb = this.remoteBoats.get(peerId);
    if (rb) {
      if (rb.mesh) {
        rb.mesh.traverse((o) => {
          if (o.geometry && !(o.geometry.userData && o.geometry.userData.shared)) o.geometry.dispose();
          if (o.material) {
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            for (let i = 0; i < mats.length; i++) {
              const m = mats[i];
              if (m && !(m.userData && m.userData.shared) && m.dispose) m.dispose();
            }
          }
        });
        this.scene.remove(rb.mesh);
      }
      this.remoteBoats.delete(peerId);
    }
  }

  updateRemoteBoats(dt, remotePlayersMap, particles) {
    if (!remotePlayersMap) return;
    const activeIds = new Set();
    const lf = Math.min(1, dt * 11);
    for (const [pid, rp] of remotePlayersMap.entries()) {
      const bData = rp.boat;
      if (!bData || !bData.id || !KK.BOATS[bData.id]) {
        this.removeRemoteBoat(pid);
        continue;
      }
      activeIds.add(pid);
      let rb = this.remoteBoats.get(pid);
      const spec = KK.BOATS[bData.id];
      if (!rb || rb.id !== bData.id) {
        this.removeRemoteBoat(pid);
        const built = this._buildBoatMesh(bData.id);
        this.scene.add(built.grp);
        rb = {
          id: bData.id, spec, ownerPeerId: pid,
          mesh: built.grp, deckGuns: built.deckGuns || [], fans: built.fans, radars: built.radars, helmWheel: built.helmWheel, helmLever: built.helmLever, skirtMesh: built.skirtMesh,
          rampPivot: built.rampPivot, rampRestRotX: built.rampRestRotX, rampOpenRotX: built.rampOpenRotX,
          navLightsGroup: built.navLightsGroup, spotCone: built.spotCone, bayChains: built.bayChains,
          gx: bData.x, gy: bData.y, gz: bData.z, yaw: bData.yaw || 0, pitch: bData.pt || 0, roll: bData.rl || 0,
          vx: bData.vx || 0, vz: bData.vz || 0, speedKmh: bData.spd || 0,
          hp: bData.hp !== undefined ? bData.hp : (spec.maxHp || 1000), maxHp: bData.mhp || spec.maxHp || 1000,
          floodLevel: bData.fl || 0, fireLevel: bData.fr || 0, sinking: !!bData.snk, sunk: !!bData.sk,
          anchored: !!bData.anc, deckLocked: bData.lock !== undefined ? !!bData.lock : true,
          navLightsOn: bData.nav !== undefined ? !!bData.nav : true,
          spotLightOn: !!bData.spot, rampAnim: 0, cushionAnim: 1, deckVehicles: []
        };
        this.remoteBoats.set(pid, rb);
      }

      rb.vx = bData.vx || 0; rb.vz = bData.vz || 0;
      rb.gx += rb.vx * dt; rb.gz += rb.vz * dt;
      rb.gx += (bData.x - rb.gx) * lf;
      rb.gy += (bData.y - rb.gy) * lf;
      rb.gz += (bData.z - rb.gz) * lf;
      let dy = (bData.yaw || 0) - rb.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      rb.yaw += dy * lf;
      rb.speedKmh = bData.spd || 0;
      rb.hp = bData.hp !== undefined ? bData.hp : rb.hp;
      rb.maxHp = bData.mhp || rb.maxHp;
      rb.floodLevel = bData.fl || 0;
      rb.fireLevel = bData.fr || 0;
      rb.sinking = !!bData.snk;
      rb.sunk = !!bData.sk;
      rb.anchored = !!bData.anc;
      rb.deckLocked = bData.lock !== undefined ? !!bData.lock : true;
      rb.navLightsOn = bData.nav !== undefined ? !!bData.nav : true;
      rb.spotLightOn = !!bData.spot;

      rb.rampAnim += ((rb.deckLocked ? 0.0 : 1.0) - rb.rampAnim) * Math.min(1, dt * 4);
      if (rb.rampPivot) rb.rampPivot.rotation.x = rb.rampRestRotX + (rb.rampOpenRotX - rb.rampRestRotX) * rb.rampAnim;
      rb.cushionAnim += ((rb.anchored ? 0.0 : 1.0) - rb.cushionAnim) * Math.min(1, dt * 4);
      if (rb.skirtMesh) rb.skirtMesh.scale.y = 0.38 + rb.cushionAnim * 0.62;

      const tgtPt = (bData.pt !== undefined) ? bData.pt : (Math.sin(this.wavePhase * 1.15 + rb.gz * 0.025) * 0.015);
      const tgtRl = (bData.rl !== undefined) ? bData.rl : 0;
      rb.pitch += (tgtPt - rb.pitch) * lf;
      rb.roll  += (tgtRl - rb.roll)  * lf;
      this.world.toLocal(rb.gx, rb.gy, rb.gz, rb.mesh.position);
      rb.mesh.rotation.set(rb.pitch, rb.yaw, rb.roll, "YXZ");

      // Sync remote main turret yaw smoothly!
      if (bData.ty !== undefined && rb.deckGuns && rb.deckGuns.length > 0) {
        for (let gi = 0; gi < rb.deckGuns.length; gi++) {
          const dg = rb.deckGuns[gi];
          if (dg && dg.isMain && dg.yawPiv) {
            let td = bData.ty - dg.yawPiv.rotation.y;
            while (td > Math.PI) td -= Math.PI * 2;
            while (td < -Math.PI) td += Math.PI * 2;
            dg.yawPiv.rotation.y += td * lf;
          }
        }
      }

      if (rb.navLightsGroup) rb.navLightsGroup.visible = !!rb.navLightsOn;
      if (rb.spotCone) rb.spotCone.visible = !!rb.spotLightOn;
      if (rb.fans && rb.fans.length > 0) {
        const fSpd = rb.anchored ? 1.8 : (8 + Math.min(26, rb.speedKmh * 0.3));
        for (const fn of rb.fans) fn.rotation.z += dt * fSpd;
      }
      if (rb.radars && rb.radars.length > 0) {
        for (const rd of rb.radars) rd.rotation.y += dt * 2.2;
      }
      if (particles) {
        if ((rb.fireLevel > 0.08 || rb.sinking) && Math.random() < dt * 10) {
          const deckH = rb.gy + (spec.deckY || 4) + 1.5;
          particles.emitRGB(rb.gx + (Math.random() - 0.5) * (spec.width || 8) * 0.5, deckH, rb.gz + (Math.random() - 0.5) * (spec.len || 18) * 0.3, (Math.random() - 0.5) * 2.5, 6.5 + Math.random() * 4.0, (Math.random() - 0.5) * 2.5, rb.fireLevel > 0.12 ? 1.0 : 0.16, rb.fireLevel > 0.12 ? 0.42 : 0.16, rb.fireLevel > 0.12 ? 0.08 : 0.18, rb.sinking ? 4.5 : 2.6, 0.4, 2.2);
        }
        if (rb.speedKmh > 14 && Math.random() < 0.42) {
          const len = spec.len || 14;
          const seaLW = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
          particles.emitWaterSplash(rb.gx - Math.sin(rb.yaw) * len * 0.44, seaLW + 0.45, rb.gz - Math.cos(rb.yaw) * len * 0.44, 1.3);
        }
      }
    }
    for (const pid of Array.from(this.remoteBoats.keys())) {
      if (!activeIds.has(pid)) this.removeRemoteBoat(pid);
    }
  }
};
