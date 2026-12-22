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
    const c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 256, 512);
    for (let i = 0; i < 60; i++) {
      const t = i / 60;
      const y = 32 + t * 448;
      const spread = 12 + t * 72;
      const x = 128 + (Math.sin(i * 2.1) * 0.4 + (Math.random() - 0.5) * 0.7) * spread;
      const rx = 10 + t * 32 + Math.random() * 12;
      const ry = 18 + t * 42 + Math.random() * 16;
      const a = Math.max(0, Math.sin(t * Math.PI) * (0.16 + Math.random() * 0.16));
      const grd = g.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
      grd.addColorStop(0, `rgba(248,254,255,${a.toFixed(3)})`);
      grd.addColorStop(0.5, `rgba(205,244,255,${(a * 0.52).toFixed(3)})`);
      grd.addColorStop(1, "rgba(180,235,255,0)");
      g.fillStyle = grd;
      g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
    }
    const texL = new THREE.CanvasTexture(c);
    texL.wrapS = THREE.ClampToEdgeWrapping;
    texL.wrapT = THREE.RepeatWrapping;
    const texR = texL.clone(); texR.needsUpdate = true;
    const texC = texL.clone(); texC.needsUpdate = true;

    const grp = new THREE.Group();
    grp.visible = false;
    const mkMat = (tex, op) => new THREE.MeshBasicMaterial({
      color: 0xeefbff, map: tex, transparent: true, opacity: op,
      side: THREE.DoubleSide, depthWrite: false
    });
    const wakeL = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 42), mkMat(texL, 0.55));
    wakeL.rotation.x = -Math.PI * 0.5; wakeL.position.set(5.2, 0.08, -22); wakeL.rotation.z = 0.25; grp.add(wakeL);
    const wakeR = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 42), mkMat(texR, 0.55));
    wakeR.rotation.x = -Math.PI * 0.5; wakeR.position.set(-5.2, 0.08, -22); wakeR.rotation.z = -0.25; grp.add(wakeR);
    const wakeC = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 34), mkMat(texC, 0.50));
    wakeC.rotation.x = -Math.PI * 0.5; wakeC.position.set(0, 0.11, -18); grp.add(wakeC);
    this.scene.add(grp);
    this.boatWake = { grp, wakeL, wakeR, wakeC, texL, texR, texC };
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
    if (boatSpec && boatSpec.id === "liberty") {
      // 112m Liberty Ship spawns well offshore in deep open water facing out to sea!
      const centerZ = pierLipZ + 128.0;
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

  _buildBoatMesh(boatId) {
    const grp = new THREE.Group();
    const fans = [];
    const radars = [];
    let helmWheel = null;
    let helmLever = null;
    let skirtMesh = null;
    let rampPivot = null;
    let rampRestRotX = 0.0;
    let rampOpenRotX = 1.25;
    const navLightsGroup = new THREE.Group();
    let spotCone = null;
    let spotMountLocal = { x: 0, y: 4.0, z: 6.0 };
    const bayChains = [];

    const matHullDark = new THREE.MeshStandardMaterial({ color: 0x2f3840, roughness: 0.72, metalness: 0.38 });
    const matNavalGry = new THREE.MeshStandardMaterial({ map: this._getNavalTex("naval_steel"), color: 0xdbe3ea, roughness: 0.68, metalness: 0.30 });
    const matNavalLt  = new THREE.MeshStandardMaterial({ color: 0x7a8a96, roughness: 0.58, metalness: 0.28 });
    const matDeck     = new THREE.MeshStandardMaterial({ map: this._getNavalTex("steel_deck"), roughness: 0.86, metalness: 0.24 });
    const matRampTx   = new THREE.MeshStandardMaterial({ map: this._getNavalTex("hazard_ramp"), roughness: 0.76, metalness: 0.32 });
    const matRedOxide = new THREE.MeshStandardMaterial({ color: 0x7c2520, roughness: 0.78, metalness: 0.20 });
    const matSkirt    = new THREE.MeshStandardMaterial({ color: 0x171a1e, roughness: 0.94 });
    const matRed      = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.42, metalness: 0.25 });
    const matWhite    = new THREE.MeshStandardMaterial({ color: 0xedf2f7, roughness: 0.34, metalness: 0.16 });
    const matChrome   = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, roughness: 0.22, metalness: 0.88 });
    const matOrange   = new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.48 });
    const matGlass    = new THREE.MeshStandardMaterial({ color: 0x10293a, emissive: 0x0b3850, emissiveIntensity: 0.65, roughness: 0.14, metalness: 0.72 });
    const matRail     = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, roughness: 0.48, metalness: 0.68 });
    const matStripeY  = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const matNavRed   = new THREE.MeshBasicMaterial({ color: 0xff2a38 });
    const matNavGrn   = new THREE.MeshBasicMaterial({ color: 0x1cff68 });
    const matNavWht   = new THREE.MeshBasicMaterial({ color: 0xf4fcff });
    const matChainY   = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0x6b4400, roughness: 0.4, metalness: 0.65 });

    const addNavLight = (x, y, z, mat, rad = 0.28) => {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), mat);
      orb.position.set(x, y, z);
      navLightsGroup.add(orb);
    };

    const addTieDownBayVisual = (bx, by, bz, bw, bl) => {
      const lineL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, bl), matStripeY);
      lineL.position.set(bx - bw * 0.46, by + 0.03, bz); grp.add(lineL);
      const lineR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, bl), matStripeY);
      lineR.position.set(bx + bw * 0.46, by + 0.03, bz); grp.add(lineR);

      const chGrp = new THREE.Group();
      chGrp.position.set(bx, by + 0.06, bz);
      for (const cx of [-bw * 0.36, bw * 0.36]) {
        for (const cz of [-bl * 0.32, bl * 0.32]) {
          const chock = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.38), matChainY);
          chock.position.set(cx, 0.12, cz); chGrp.add(chock);
        }
      }
      for (const cz of [-bl * 0.30, bl * 0.30]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.72, 0.09, 0.09), matChainY);
        bar.position.set(0, 0.22, cz); chGrp.add(bar);
      }
      chGrp.visible = false;
      grp.add(chGrp);
      bayChains.push(chGrp);
    };

    const attachSearchlightHousing = (sx, sy, sz) => {
      spotMountLocal = { x: sx, y: sy, z: sz };
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.52, 10), matWhite);
      lamp.rotation.x = Math.PI / 2; lamp.position.set(sx, sy, sz); grp.add(lamp);
      spotCone = new THREE.Mesh(
        new THREE.ConeGeometry(7.5, 44, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: 0.12, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      spotCone.rotation.x = -Math.PI / 2 + 0.08;
      spotCone.position.set(sx, sy - 1.5, sz + 22.5);
      spotCone.visible = false;
      grp.add(spotCone);
    };

    const matConsole = new THREE.MeshStandardMaterial({ color: 0x1a222a, roughness: 0.72, metalness: 0.35 });
    const matRadarSc = new THREE.MeshBasicMaterial({ color: 0x19ff6e });
    const matPlotSc  = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const matBrass   = new THREE.MeshStandardMaterial({ color: 0xd9a016, roughness: 0.35, metalness: 0.8 });
    const matBridgeGlass = new THREE.MeshStandardMaterial({ color: 0x1a445c, emissive: 0x0a2636, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.6, transparent: true, opacity: 0.32 });

    const buildBridgeInterior = (bx, by, bz, bw, bl, scale = 1.0) => {
      const bGrp = new THREE.Group();
      bGrp.position.set(bx, by, bz);
      // Sloped Helm Console Dashboard
      const cons = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.86, 0.95 * scale, 0.95 * scale), matConsole);
      cons.position.set(0, 0.48 * scale, bl * 0.30); bGrp.add(cons);
      const topPanel = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.84, 0.14 * scale, 0.72 * scale), matHullDark);
      topPanel.position.set(0, 1.00 * scale, bl * 0.28); topPanel.rotation.x = 0.28; bGrp.add(topPanel);
      // Glowing Green Radar PPI Scope & Cyan Sonar/GPS Chart Plotter!
      const radSc = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.24 * scale, 0.05 * scale, 12), matRadarSc);
      radSc.rotation.x = Math.PI / 2 + 0.28; radSc.position.set(-bw * 0.24, 1.06 * scale, bl * 0.25); bGrp.add(radSc);
      const gpsSc = new THREE.Mesh(new THREE.BoxGeometry(0.55 * scale, 0.34 * scale, 0.05 * scale), matPlotSc);
      gpsSc.rotation.x = -0.25; gpsSc.position.set(bw * 0.24, 1.12 * scale, bl * 0.27); bGrp.add(gpsSc);
      // Brass Compass Binnacle on Centerline
      const binn = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.20 * scale, 0.42 * scale, 10), matBrass);
      binn.position.set(0, 1.16 * scale, bl * 0.32); bGrp.add(binn);
      // Animated Ship's Helm Wheel!
      helmWheel = new THREE.Group();
      helmWheel.position.set(0, 1.06 * scale, bl * 0.10);
      const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.32 * scale, 0.04 * scale, 8, 16), matBrass);
      helmWheel.add(wRim);
      for (let sp = 0; sp < 4; sp++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.78 * scale, 6), matBrass);
        spoke.rotation.z = (sp / 4) * Math.PI; helmWheel.add(spoke);
      }
      bGrp.add(helmWheel);
      // Animated Engine Telegraph Throttle Lever!
      helmLever = new THREE.Group();
      helmLever.position.set(bw * 0.16, 1.02 * scale, bl * 0.16);
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.42 * scale, 6), matChrome);
      stalk.position.y = 0.20 * scale; helmLever.add(stalk);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 6), matRed);
      knob.position.y = 0.42 * scale; helmLever.add(knob);
      bGrp.add(helmLever);
      // Captain's Swivel Helm Chair
      const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, 0.65 * scale, 8), matHullDark);
      chairBase.position.set(0, 0.32 * scale, -bl * 0.16); bGrp.add(chairBase);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62 * scale, 0.14 * scale, 0.58 * scale), matSkirt);
      seat.position.set(0, 0.68 * scale, -bl * 0.16); bGrp.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.60 * scale, 0.72 * scale, 0.12 * scale), matSkirt);
      back.position.set(0, 1.05 * scale, -bl * 0.26); bGrp.add(back);
      // Overhead VHF Radio & Instrument Box
      const ovh = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.70, 0.28 * scale, 0.48 * scale), matConsole);
      ovh.position.set(0, 2.05 * scale, bl * 0.22); bGrp.add(ovh);
      // Corner Structural Window Mullions + Translucent Bridge Glass!
      for (const mx of [-bw * 0.46, -bw * 0.16, bw * 0.16, bw * 0.46]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.14 * scale, 1.45 * scale, 0.14 * scale), matNavalLt);
        pil.position.set(mx, 1.55 * scale, bl * 0.44); bGrp.add(pil);
      }
      const fwdGlass = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.90, 1.25 * scale, 0.06 * scale), matBridgeGlass);
      fwdGlass.position.set(0, 1.55 * scale, bl * 0.46); bGrp.add(fwdGlass);
      grp.add(bGrp);
    };

    if (boatId === "zubr") {
      // ======================================================================
      // PROJEKT 12322 "ZUBR" LCAC HOVERCRAFT — MUSEUM-GRADE 52.0m × 22.0m!
      // ======================================================================
      const matZubrSide = new THREE.MeshStandardMaterial({ map: this._getNavalTex("zubr_side"), roughness: 0.66, metalness: 0.30 });

      // 1. Segmented Pleated Rubber Air-Cushion Skirt Group (deflates smoothly on Anchor!)
      skirtMesh = new THREE.Group();
      const skirtCore = new THREE.Mesh(new THREE.BoxGeometry(20.6, 2.05, 49.4), matSkirt);
      skirtCore.position.set(0, 1.02, 0); skirtMesh.add(skirtCore);
      // Pleated rubber cushion fingers along both sides & bow!
      const fingerGeo = new THREE.CylinderGeometry(0.95, 1.05, 2.08, 7);
      for (let fz = -22.5; fz <= 22.5; fz += 2.5) {
        for (const sx of [-10.5, 10.5]) {
          const fg = new THREE.Mesh(fingerGeo, matSkirt);
          fg.position.set(sx, 1.04, fz); skirtMesh.add(fg);
        }
      }
      for (let fx = -9.0; fx <= 9.0; fx += 2.25) {
        const fg = new THREE.Mesh(fingerGeo, matSkirt);
        fg.position.set(fx, 1.04, 24.9); skirtMesh.add(fg);
      }
      grp.add(skirtMesh);

      // 2. Faceted Tapered Armored Hull Base + Ribbed Steel Well-Deck!
      const zHullV = [
        [-10.4, 2.02, -24.5], [ 10.4, 2.02, -24.5], [-10.4, 2.02, 16.5], [ 10.4, 2.02, 16.5],
        [-7.6,  2.02,  24.2], [  7.6, 2.02,  24.2],
        [-10.2, 3.10, -24.2], [ 10.2, 3.10, -24.2], [-10.2, 3.10, 16.5], [ 10.2, 3.10, 16.5],
        [-7.2,  3.10,  23.8], [  7.2, 3.10,  23.8]
      ];
      const zHullF = [
        [0,1,7,6], [0,6,8,2], [1,3,9,7], [2,8,10,4], [3,5,11,9], [4,10,11,5],
        [6,7,9,8], [8,9,11,10]
      ];
      grp.add(this._buildFacetedMesh(zHullV, zHullF, matNavalGry, 0.05));

      const deck = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.16, 36.2), matDeck);
      deck.position.set(0, 3.14, 2.0); deck.receiveShadow = true; grp.add(deck);
      for (const b of KK.BOATS.zubr.bays) addTieDownBayVisual(b.x, 3.20, b.z, 5.4, 9.2);

      // 3. Faceted Port & Starboard Armored Sponsons with "770" Hull Number, Intakes, Life-Rafts & Bollards!
      for (const sx of [-1, 1]) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.6, 41.5), matNavalGry);
        sp.position.set(sx * 8.4, 4.4, -1.2); grp.add(sp);
        const noseBevel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.5, 5.2), matNavalGry);
        noseBevel.position.set(sx * 7.8, 4.35, 20.6); noseBevel.rotation.y = -sx * 0.28; grp.add(noseBevel);
        // Hull number "770" plaque on forward flank
        const sidePl = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 2.2), matZubrSide);
        sidePl.position.set(sx * 10.24, 4.45, 8.5); sidePl.rotation.y = sx * Math.PI * 0.5; grp.add(sidePl);
        // Walkable catwalk handrails + safety stanchions
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 40.8), matRail);
        rail.position.set(sx * 10.1, 6.55, -1.2); grp.add(rail);
        for (let rz = -20; rz <= 18; rz += 6.3) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 5), matRail);
          st.position.set(sx * 10.1, 6.1, rz); grp.add(st);
        }
        // Turbine air-intake louvers + twin white inflatable life-raft canisters + mooring bollards
        for (let lv = 0; lv < 5; lv++) {
          const intake = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.15, 2.4), matHullDark);
          intake.position.set(sx * 10.25, 4.45, -15 + lv * 4.4); grp.add(intake);
        }
        for (const lz of [-8.0, -5.8]) {
          const raft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.45, 10), matWhite);
          raft.rotation.x = Math.PI / 2; raft.position.set(sx * 9.3, 6.05, lz); grp.add(raft);
        }
        for (const bz of [17.5, 2.0, -14.5]) {
          const boll = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.65, 8), matHullDark);
          boll.position.set(sx * 7.0, 5.95, bz); grp.add(boll);
        }
      }

      // 4. Multi-Tier Starboard Armored Bridge + Sloped Glass + Spinning Radar + Exhaust Stacks + Twin AK-630 CIWS!
      const bridgeLower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 10.8), matNavalGry);
      bridgeLower.position.set(7.8, 6.9, 7.6); grp.add(bridgeLower);
      const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 7.6), matNavalLt);
      bridgeRoof.position.set(7.8, 10.65, 8.4); grp.add(bridgeRoof);
      const bridgeBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.3, 1.6), matNavalLt);
      bridgeBack.position.set(7.8, 9.45, 5.4); grp.add(bridgeBack);
      buildBridgeInterior(7.8, 8.32, 9.2, 3.6, 5.6, 1.05);
      // Exterior bridge wing walkway + whip radio antennas!
      const wingDeck = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 4.6), matDeck);
      wingDeck.position.set(10.5, 8.32, 8.8); grp.add(wingDeck);
      for (const az of [6.4, 7.6]) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 5.2, 5), matChrome);
        ant.position.set(9.7, 13.2, az); grp.add(ant);
      }
      const bVisor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 1.2), matHullDark);
      bVisor.position.set(7.8, 9.9, 12.2); bVisor.rotation.x = 0.22; grp.add(bVisor);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 6.8, 8), matHullDark);
      mast.position.set(7.8, 13.2, 6.4); grp.add(mast);
      const radBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.34, 0.48), matWhite);
      radBar.position.set(7.8, 15.8, 6.4); grp.add(radBar);
      radars.push(radBar);

      // Twin angled gas-turbine exhaust stacks behind bridge
      for (const sx of [-7.6, 7.6]) {
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 2.8, 10), matHullDark);
        stack.position.set(sx, 6.9, -12.5); stack.rotation.x = -0.25; grp.add(stack);
        // Twin AK-630 30mm Rotary CIWS Turrets with barrels!
        const ciws = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.12, 1.65, 12), matNavalLt);
        ciws.position.set(sx, 6.45, 16.6); grp.add(ciws);
        const ciwsBar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.2, 8), matHullDark);
        ciwsBar.rotation.x = Math.PI / 2 - 0.12; ciwsBar.position.set(sx, 6.65, 18.2); grp.add(ciwsBar);
      }

      // 5. Ribbed Hazard-Striped Articulating Hydraulic Bow Ramp!
      rampPivot = new THREE.Group();
      rampPivot.position.set(0, 3.08, 20.2);
      const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.40, 7.0), matRampTx);
      rampSlab.position.set(0, 0, 3.5); rampPivot.add(rampSlab);
      rampRestRotX = -1.18; rampOpenRotX = 0.26;
      rampPivot.rotation.x = rampRestRotX;
      grp.add(rampPivot);

      // 6. Three 5.2m Shrouded Propulsor Ducts + Rudder Vanes + 4-Blade Turbines!
      for (const fx of [-6.0, 0, 6.0]) {
        const duct = new THREE.Mesh(new THREE.CylinderGeometry(2.68, 2.68, 2.4, 16, 1, true), matHullDark);
        duct.rotation.x = Math.PI / 2; duct.position.set(fx, 6.25, -21.5); grp.add(duct);
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.70, 2.7, 2.0), matNavalGry);
        pylon.position.set(fx, 3.9, -21.5); grp.add(pylon);
        for (const vx of [-0.9, 0.9]) {
          const vane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.4, 1.2), matNavalLt);
          vane.position.set(fx + vx, 6.25, -23.0); grp.add(vane);
        }
        const hub = new THREE.Group(); hub.position.set(fx, 6.25, -21.4);
        const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 8), matHullDark);
        noseCone.rotation.x = Math.PI / 2; hub.add(noseCone);
        for (let b = 0; b < 4; b++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.8, 0.12), matWhite);
          bl.rotation.z = (b / 4) * Math.PI; hub.add(bl);
        }
        grp.add(hub); fans.push(hub);
      }

      addNavLight(-10.2, 6.8,  16.5, matNavRed, 0.44);
      addNavLight( 10.2, 6.8,  16.5, matNavGrn, 0.44);
      addNavLight(  7.8, 16.6,  6.4, matNavWht, 0.46);
      addNavLight(  0.0, 6.9, -23.2, matNavWht, 0.40);
      attachSearchlightHousing(7.8, 10.2, 12.2);

    } else if (boatId === "serna") {
      // ======================================================================
      // PROJEKT 11770 "SERNA" TANK LANDING BARGE — MUSEUM-GRADE 28.0m × 9.2m!
      // ======================================================================
      const matSernaSide = new THREE.MeshStandardMaterial({ map: this._getNavalTex("serna_side"), roughness: 0.68, metalness: 0.30 });

      // Chined Faceted Steel Hull + Red-Oxide Anti-Fouling Waterline!
      const sVerts = [
        [-4.0, -0.30, -13.6], [ 4.0, -0.30, -13.6], [-4.1, -0.30, 10.8], [ 4.1, -0.30, 10.8], [-3.4, -0.10, 13.6], [ 3.4, -0.10, 13.6],
        [-4.6,  1.92, -13.8], [ 4.6,  1.92, -13.8], [-4.6,  1.92, 11.2], [ 4.6,  1.92, 11.2], [-3.6,  2.10, 14.0], [ 3.6,  2.10, 14.0]
      ];
      const sFaces = [
        [0,1,7,6], [0,6,8,2], [1,3,9,7], [2,8,10,4], [3,5,11,9], [4,10,11,5],
        [6,7,9,8], [8,9,11,10]
      ];
      grp.add(this._buildFacetedMesh(sVerts, sFaces, matNavalGry, 0.08));
      const waterline = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.55, 26.8), matRedOxide);
      waterline.position.set(0, 0.05, 0.0); grp.add(waterline);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 20.0), matDeck);
      deck.position.set(0, 1.96, 2.2); deck.receiveShadow = true; grp.add(deck);
      for (const b of KK.BOATS.serna.bays) addTieDownBayVisual(b.x, 2.02, b.z, 5.2, 8.2);

      // Thick Bulwarks, Rubber Dock Fenders, "D-144" Hull Numbers, Catwalks & Ramp Winch Drums!
      for (const sx of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.55, 22.8), matNavalGry);
        wall.position.set(sx * 3.95, 2.66, 0.8); grp.add(wall);
        const sidePl = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 1.45), matSernaSide);
        sidePl.position.set(sx * 4.58, 2.68, 3.0); sidePl.rotation.y = sx * Math.PI * 0.5; grp.add(sidePl);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 22.0), matRail);
        rail.position.set(sx * 4.5, 4.18, 0.8); grp.add(rail);
        for (let fz = -9; fz <= 9; fz += 4.5) {
          const fender = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.15, 8), matSkirt);
          fender.position.set(sx * 4.68, 1.25, fz); grp.add(fender);
        }
        // Bow ramp winch drum & lift cable stanchion
        const winch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.65, 8), matHullDark);
        winch.rotation.z = Math.PI / 2; winch.position.set(sx * 3.85, 3.65, 11.4); grp.add(winch);
      }

      // Detailed Aft Wheelhouse, Brow Visor, Life Buoys, Exhaust Pipes & Spinning Radar!
      const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.6, 5.4), matNavalLt);
      cabinBase.position.set(0, 2.75, -10.8); grp.add(cabinBase);
      const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.28, 5.8), matNavalLt);
      cabinRoof.position.set(0, 5.38, -10.8); grp.add(cabinRoof);
      const cabinBack = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.85, 1.4), matNavalLt);
      cabinBack.position.set(0, 4.42, -12.8); grp.add(cabinBack);
      buildBridgeInterior(0, 3.55, -10.2, 5.6, 4.2, 0.90);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 0.85), matHullDark);
      visor.position.set(0, 4.82, -7.85); visor.rotation.x = 0.22; grp.add(visor);
      for (const sx of [-3.95, 3.95]) {
        const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 8, 14), matOrange);
        buoy.rotation.y = Math.PI / 2; buoy.position.set(sx, 3.6, -10.6); grp.add(buoy);
        const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.4, 8), matHullDark);
        exh.position.set(sx * 0.65, 5.8, -12.6); grp.add(exh);
      }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 4.5, 8), matHullDark);
      mast.position.set(0, 7.2, -11.0); grp.add(mast);
      const radBar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.36), matWhite);
      radBar.position.set(0, 9.2, -11.0); grp.add(radBar);
      radars.push(radBar);

      rampPivot = new THREE.Group();
      rampPivot.position.set(0, 1.94, 12.2);
      const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 4.8), matRampTx);
      rampSlab.position.set(0, 0, 2.4); rampPivot.add(rampSlab);
      rampRestRotX = -1.20; rampOpenRotX = 0.24;
      rampPivot.rotation.x = rampRestRotX;
      grp.add(rampPivot);

      addNavLight(-4.5, 4.2,  10.5, matNavRed, 0.30);
      addNavLight( 4.5, 4.2,  10.5, matNavGrn, 0.30);
      addNavLight( 0.0, 9.6, -11.0, matNavWht, 0.34);
      addNavLight( 0.0, 4.8, -13.6, matNavWht, 0.28);
      attachSearchlightHousing(0, 5.4, -8.1);

    } else if (boatId === "patrol") {
      // ======================================================================
      // KRASNAYA UTILITY PATROL BOAT — DEEP-V FACETED 14.8m × 5.0m!
      // ======================================================================
      const matPatSide = new THREE.MeshStandardMaterial({ map: this._getNavalTex("patrol_side"), roughness: 0.44, metalness: 0.22 });
      const pVerts = [
        [-2.0, -0.10, -6.6], [ 2.0, -0.10, -6.6], [-2.1, -0.10, 3.6], [ 2.1, -0.10, 3.6], [0, 0.05, 8.2],
        [-2.5,  1.42, -6.7], [ 2.5,  1.42, -6.7], [-2.5,  1.52, 4.0], [ 2.5,  1.52, 4.0], [0, 1.85, 8.8]
      ];
      const pFaces = [
        [0,1,6,5], [0,5,7,2], [1,3,8,6], [2,7,9,4], [3,4,9,8],
        [5,6,8,7], [7,8,9]
      ];
      grp.add(this._buildFacetedMesh(pVerts, pFaces, matPatSide, 0.14));

      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 7.4), matDeck);
      deck.position.set(0, 1.44, -2.6); deck.receiveShadow = true; grp.add(deck);
      addTieDownBayVisual(0, 1.50, -2.6, 3.2, 5.6);

      // Black rubber rub-rail along gunwales + chrome bow rails
      for (const sx of [-1, 1]) {
        const rub = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 10.8), matSkirt);
        rub.position.set(sx * 2.52, 1.42, -1.4); grp.add(rub);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 7.0), matChrome);
        rail.position.set(sx * 2.35, 2.18, -2.6); grp.add(rail);
      }

      // Detailed Wheelhouse with Brow Visor, Radar Dome & Life Buoy
      const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.88, 4.0), matWhite);
      cabinBase.position.set(0, 1.86, 2.8); grp.add(cabinBase);
      const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.20, 4.2), matWhite);
      cabinRoof.position.set(0, 3.58, 2.8); grp.add(cabinRoof);
      buildBridgeInterior(0, 2.26, 2.9, 2.9, 3.4, 0.65);
      // Articulating Stern Car Loading Ramp!
      rampPivot = new THREE.Group();
      rampPivot.position.set(0, 1.44, -6.5);
      const pRamp = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 4.0), matRampTx);
      pRamp.position.set(0, 0, -2.0); rampPivot.add(pRamp);
      rampRestRotX =  1.25; // Folded up against transom in transit
      rampOpenRotX = -0.22; // Lowered back onto pier when UNLOCKED!
      rampPivot.rotation.x = rampRestRotX;
      grp.add(rampPivot);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.12, 0.72), matHullDark);
      visor.position.set(0, 3.44, 4.78); visor.rotation.x = 0.24; grp.add(visor);
      const radome = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.36, 12), matWhite);
      radome.position.set(0, 3.72, 2.6); grp.add(radome);

      // Twin High-Output Marine Outboards with Lower Units & Chrome Props!
      for (const ox of [-1.05, 1.05]) {
        const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.92), matSkirt);
        cowl.position.set(ox, 1.55, -7.1); grp.add(cowl);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.42), matHullDark);
        leg.position.set(ox, 0.65, -7.15); grp.add(leg);
        const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 6), matChrome);
        prop.rotation.x = Math.PI / 2; prop.position.set(ox, 0.25, -7.42); grp.add(prop);
      }
      addNavLight(-2.4, 2.7, 4.3, matNavRed, 0.22);
      addNavLight( 2.4, 2.7, 4.3, matNavGrn, 0.22);
      addNavLight( 0.0, 4.2, 2.6, matNavWht, 0.24);
      attachSearchlightHousing(0, 3.65, 4.7);

    } else if (boatId === "strela") {
      // ======================================================================
      // STRELA-X1 OFFSHORE SPEEDBOAT — RAZOR-SHARP 9.4m × 2.5m RACING HYDROPLANE!
      // ======================================================================
      const matStrela = new THREE.MeshStandardMaterial({ map: this._getNavalTex("strela_livery"), roughness: 0.28, metalness: 0.32 });
      const stVerts = [
        [-1.05, 0.02, -4.1], [ 1.05, 0.02, -4.1], [-1.10, 0.04, 1.6], [ 1.10, 0.04, 1.6], [0, 0.28, 5.3],
        [-1.25, 0.78, -4.1], [ 1.25, 0.78, -4.1], [-1.28, 0.86, 1.8], [ 1.28, 0.86, 1.8], [0, 0.88, 5.4]
      ];
      const stFaces = [
        [0,1,6,5], [0,5,7,2], [1,3,8,6], [2,7,9,4], [3,4,9,8],
        [5,6,8,7], [7,8,9]
      ];
      grp.add(this._buildFacetedMesh(stVerts, stFaces, matStrela, 0.16));

      // Tinted Wrap-Around Fighter Canopy + Visible Bucket Seat & Steering Wheel!
      const cockpitWell = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.26, 2.1), matSkirt);
      cockpitWell.position.set(0, 0.82, -0.35); grp.add(cockpitWell);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.20), matRed);
      seat.position.set(0, 1.06, -0.95); seat.rotation.x = -0.22; grp.add(seat);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12), matChrome);
      wheel.position.set(0, 1.08, 0.25); wheel.rotation.x = -0.35; grp.add(wheel);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.50, 2.45), matGlass);
      canopy.position.set(0, 1.08, -0.15); grp.add(canopy);
      const cowlScoop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 1.85), matRed);
      cowlScoop.position.set(0, 0.96, -2.45); grp.add(cowlScoop);

      // Aggressive Rear Racing Aero Wing + Twin Chrome Exhaust Tips + Twin Racing Outboards!
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.10, 0.56), matRed);
      wing.position.set(0, 1.48, -3.75); grp.add(wing);
      for (const sx of [-0.95, 0.95]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.34), matSkirt);
        strut.position.set(sx, 1.15, -3.75); grp.add(strut);
      }
      for (const ox of [-0.52, 0.52]) {
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 8), matChrome);
        tip.rotation.x = Math.PI / 2; tip.position.set(ox, 0.72, -4.25); grp.add(tip);
        const ob = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.58), matSkirt);
        ob.position.set(ox, 0.55, -4.35); grp.add(ob);
      }
      addNavLight(-1.24, 0.88, 2.2, matNavRed, 0.16);
      addNavLight( 1.24, 0.88, 2.2, matNavGrn, 0.16);
      addNavLight( 0.0,  1.60, -3.75, matNavWht, 0.16);
      attachSearchlightHousing(0, 0.95, 2.4);
    } else if (boatId === "liberty") {
      // ======================================================================
      // MUSEUM-GRADE WW2 EC2-S-C1 LIBERTY-CLASS CARGO SHIP ("SS KRASNAYA LIBERTY")
      // 112m LOA × 16.8m Beam • Extruded Raked Flared Bow • Cruiser Stern
      // 5 Cargo Holds • 3 Kingpost Masts • 3-Tier Bridge • Funnel • Rotating Guns
      // ======================================================================
      const matLibGrey  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("naval_steel"), color: 0x86929d, roughness: 0.72, metalness: 0.28 });
      const matLibDark  = new THREE.MeshStandardMaterial({ color: 0x434d57, roughness: 0.76, metalness: 0.34 });
      const matBootBlk  = new THREE.MeshStandardMaterial({ color: 0x161a1e, roughness: 0.85, metalness: 0.22 });
      const matTarp     = new THREE.MeshStandardMaterial({ color: 0x3a443b, roughness: 0.94, metalness: 0.05 });
      const matBuff     = new THREE.MeshStandardMaterial({ color: 0xd1a256, roughness: 0.64, metalness: 0.16 });
      const matGunSteel = new THREE.MeshStandardMaterial({ color: 0x353d46, roughness: 0.42, metalness: 0.74 });

      // Helper: mathematically exact 2D WW2 Liberty Ship hull planform (100% outward normals via ExtrudeGeometry!)
      // Shape coords (x = beam, y = -z so after rotateX(-PI/2) +z is Bow and -z is Stern!)
      const makeShipPlanform = (halfB, bowZ, sternZ, shoulderFwdZ, shoulderAftZ) => {
        const sh = new THREE.Shape();
        sh.moveTo(0, -bowZ);
        sh.quadraticCurveTo(halfB * 0.68, -(bowZ - 5.5), halfB, -shoulderFwdZ);
        sh.lineTo(halfB, -shoulderAftZ);
        sh.quadraticCurveTo(halfB * 0.94, -(sternZ + 3.2), halfB * 0.42, -sternZ);
        sh.quadraticCurveTo(0, -(sternZ - 1.2), -halfB * 0.42, -sternZ);
        sh.quadraticCurveTo(-halfB * 0.94, -(sternZ + 3.2), -halfB, -shoulderAftZ);
        sh.lineTo(-halfB, -shoulderFwdZ);
        sh.quadraticCurveTo(-halfB * 0.68, -(bowZ - 5.5), 0, -bowZ);
        return sh;
      };
      const addExtrudedTier = (shape, height, yBottom, mat) => {
        const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 14 });
        geo.rotateX(-Math.PI * 0.5);
        const m = new THREE.Mesh(geo, mat);
        m.position.y = yBottom;
        grp.add(m);
        return m;
      };

      // 1. Multi-tier raked hull: Red-oxide underwater hull -> Black boot-topping -> Haze-grey freeboard -> Steel weather deck
      addExtrudedTier(makeShipPlanform(7.85, 53.0, -53.2, 34.0, -37.0), 3.15, -2.80, matRedOxide);
      addExtrudedTier(makeShipPlanform(8.15, 54.4, -54.2, 35.0, -37.5), 0.90,  0.35, matBootBlk);
      addExtrudedTier(makeShipPlanform(8.40, 56.0, -55.0, 36.0, -38.0), 3.55,  1.25, matLibGrey);
      addExtrudedTier(makeShipPlanform(8.20, 55.6, -54.6, 35.8, -37.8), 0.14,  4.78, matDeck);

      // 2. Raised Forecastle Deck (bow z = +39..+56) with anchor windlass & twin hawsepipes
      const focsleShape = new THREE.Shape();
      focsleShape.moveTo(0, -56.0);
      focsleShape.quadraticCurveTo(8.4 * 0.68, -50.5, 8.2, -39.0);
      focsleShape.lineTo(-8.2, -39.0);
      focsleShape.quadraticCurveTo(-8.4 * 0.68, -50.5, 0, -56.0);
      addExtrudedTier(focsleShape, 1.45, 4.82, matLibGrey);
      const windlass = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 2.2), matLibDark);
      windlass.position.set(0, 6.82, 43.0); grp.add(windlass);
      for (const sx of [-5.2, 5.2]) {
        const hawse = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 6, 10), matBootBlk);
        hawse.position.set(sx, 4.6, 49.5); hawse.rotation.y = sx > 0 ? 0.55 : -0.55; grp.add(hawse);
      }

      // 3. Raised Aft Poop Deck (stern z = -43..-54.5, cleanly clear of the aft transom ramp!)
      const poopShape = new THREE.Shape();
      poopShape.moveTo(-8.1, 43.0);
      poopShape.lineTo(8.1, 43.0);
      poopShape.quadraticCurveTo(7.7, 50.8, 3.4, 54.4);
      poopShape.quadraticCurveTo(0, 55.2, -3.4, 54.4);
      poopShape.quadraticCurveTo(-7.7, 50.8, -8.1, 43.0);
      addExtrudedTier(poopShape, 1.40, 4.82, matLibGrey);

      // Side bulwarks along forward & aft well decks
      for (const sx of [-8.22, 8.22]) {
        const bwFwd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 31.5), matLibGrey);
        bwFwd.position.set(sx, 5.38, 23.2); grp.add(bwFwd);
        const bwAft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 31.0), matLibGrey);
        bwAft.position.set(sx, 5.38, -27.5); grp.add(bwAft);
      }

      // 4. 5 Cargo Holds (Coamings + Canvas Tarps; Holds 2 & 4 flush-plated for 4 vehicle tie-down bays!)
      const hatchZ = [34.5, 23.5, 13.0, -25.0, -36.5];
      for (let hi = 0; hi < hatchZ.length; hi++) {
        const hz = hatchZ[hi];
        const isVehHold = (hi === 1 || hi === 3);
        const coaming = new THREE.Mesh(new THREE.BoxGeometry(7.2, isVehHold ? 0.16 : 0.90, 7.4), matLibDark);
        coaming.position.set(0, 4.92 + (isVehHold ? 0.04 : 0.42), hz); grp.add(coaming);
        const tarp = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 7.0), matTarp);
        tarp.position.set(0, 4.96 + (isVehHold ? 0.10 : 0.88), hz); grp.add(tarp);
      }

      // 5. 3 Static Kingpost Mast Houses + Paired Rigged Cargo Derrick Booms
      const mastZ = [29.0, 18.2, -30.8];
      for (let mi = 0; mi < mastZ.length; mi++) {
        const mz = mastZ[mi];
        const mastHouse = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.1, 4.0), matLibGrey);
        mastHouse.position.set(0, 5.95, mz); grp.add(mastHouse);
        const mainMast = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.40, 21.0, 8), matLibDark);
        mainMast.position.set(0, 16.4, mz); grp.add(mainMast);
        const crossTree = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 0.42), matLibDark);
        crossTree.position.set(0, 20.6, mz); grp.add(crossTree);
        for (const sx of [-2.2, 2.2]) {
          for (const dz of [-1, 1]) {
            const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 12.8, 6), matBuff);
            boom.position.set(sx, 11.2, mz + dz * 4.2);
            boom.rotation.x = dz * 0.62;
            boom.rotation.z = sx > 0 ? -0.12 : 0.12;
            grp.add(boom);
          }
        }
      }

      // 6. Iconic 3-Tier Midship Bridge Superstructure (z = -12..+8) + Detailed Helm Interior
      const deckHouse1 = new THREE.Mesh(new THREE.BoxGeometry(13.8, 3.2, 19.0), matLibGrey);
      deckHouse1.position.set(0, 6.45, -2.0); grp.add(deckHouse1);
      const deckHouse2 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.8, 14.2), matWhite);
      deckHouse2.position.set(0, 9.45, -1.6); grp.add(deckHouse2);
      const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.25, 3.4), matWhite);
      bridgeWings.position.set(0, 11.45, 2.2); grp.add(bridgeWings);
      const wheelhouseBack = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.7, 3.4), matWhite);
      wheelhouseBack.position.set(0, 12.2, 0.4); grp.add(wheelhouseBack);
      const wheelhouseRoof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 5.4), matWhite);
      wheelhouseRoof.position.set(0, 13.65, 1.4); grp.add(wheelhouseRoof);
      buildBridgeInterior(0, 10.95, 2.1, 7.4, 3.2, 1.05);

      // Tall Raked Buff-and-Black Steam Funnel (aft of wheelhouse)
      const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.70, 2.05, 8.8, 14), matBuff);
      funnel.position.set(0, 15.0, -5.0); funnel.rotation.x = -0.10; grp.add(funnel);
      const funnelTop = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.78, 2.2, 14), matBootBlk);
      funnelTop.position.set(0, 18.4, -5.35); funnelTop.rotation.x = -0.10; grp.add(funnelTop);

      // 4 Davit-Mounted Orange/White Lifeboats on Boat Deck
      for (const sx of [-6.4, 6.4]) {
        for (const lz of [-5.6, -0.2]) {
          const lboat = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.90, 4.4), matOrange);
          lboat.position.set(sx, 10.6, lz); grp.add(lboat);
          const lcap = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.24, 4.1), matWhite);
          lcap.position.set(sx, 11.10, lz); grp.add(lcap);
        }
      }

      // Clean Static Bridge Signal Mast (no mystery floating spinning bars!)
      const sigMast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.20, 6.5, 6), matLibDark);
      sigMast.position.set(0, 17.0, 1.2); grp.add(sigMast);
      const yardArm = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 0.16), matLibDark);
      yardArm.position.set(0, 18.8, 1.2); grp.add(yardArm);

      // 7. Clean Stern Transom Vehicle Ramp (hinged cleanly at aft edge z = -54.8, folds UPWARD!)
      rampPivot = new THREE.Group();
      rampPivot.position.set(0, 4.82, -54.8);
      const libRamp = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.32, 12.5), matRampTx);
      libRamp.position.set(0, 0, -6.25);
      rampPivot.add(libRamp);
      rampRestRotX =  1.28; // Folded cleanly upward against stern transom in transit
      rampOpenRotX = -0.20; // Lowered smoothly onto harbor pier when UNLOCKED [U]!
      rampPivot.rotation.x = rampRestRotX;
      grp.add(rampPivot);

      // Standard yellow vehicle tie-down bay markings & lock chocks for the 4 heavy bays
      const libBays = KK.BOATS.liberty ? KK.BOATS.liberty.bays : [];
      for (let bi = 0; bi < libBays.length; bi++) {
        addTieDownBayVisual(libBays[bi].x, 4.94, libBays[bi].z, 4.8, 9.6);
      }

      // 8. ARTICULATED WW2 NAVAL TURRETS: Bow 3"/50 (76mm) + Stern 5"/38 (127mm) Main Gun!
      // Smoothly slew in yaw & elevate in pitch toward live aim every frame, with visible barrel recoil!
      const buildDeckGun = (gx, gy, gz, calScale, isMain) => {
        const tub = new THREE.Mesh(new THREE.CylinderGeometry(2.55 * calScale, 2.75 * calScale, 1.25, 14), matLibDark);
        tub.position.set(gx, gy, gz); grp.add(tub);
        const tubFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.35 * calScale, 2.35 * calScale, 0.16, 14), matDeck);
        tubFloor.position.set(gx, gy + 0.58, gz); grp.add(tubFloor);

        const yawPiv = new THREE.Group();
        yawPiv.position.set(gx, gy + 0.85, gz);
        // Pedestal + armored gun shield
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * calScale, 0.72 * calScale, 0.95 * calScale, 10), matGunSteel);
        ped.position.y = 0.45 * calScale; yawPiv.add(ped);
        const shieldFront = new THREE.Mesh(new THREE.BoxGeometry(2.1 * calScale, 1.55 * calScale, 0.24 * calScale), matGunSteel);
        shieldFront.position.set(0, 0.95 * calScale, 0.95 * calScale); shieldFront.rotation.x = -0.18; yawPiv.add(shieldFront);
        for (const sx of [-1, 1]) {
          const shieldSide = new THREE.Mesh(new THREE.BoxGeometry(0.20 * calScale, 1.45 * calScale, 1.9 * calScale), matGunSteel);
          shieldSide.position.set(sx * 1.05 * calScale, 0.92 * calScale, 0.05 * calScale); yawPiv.add(shieldSide);
        }
        const shieldRoof = new THREE.Mesh(new THREE.BoxGeometry(2.2 * calScale, 0.18 * calScale, 1.6 * calScale), matGunSteel);
        shieldRoof.position.set(0, 1.65 * calScale, 0.18 * calScale); yawPiv.add(shieldRoof);

        // Elevating trunnion + recoiling barrel group
        const pitchPiv = new THREE.Group();
        pitchPiv.position.set(0, 1.02 * calScale, 0.35 * calScale);
        const barrelGrp = new THREE.Group();
        const breech = new THREE.Mesh(new THREE.BoxGeometry(0.52 * calScale, 0.50 * calScale, 1.35 * calScale), matLibDark);
        breech.position.z = -0.25 * calScale; barrelGrp.add(breech);
        const brlLen = isMain ? 6.4 : 4.4;
        const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * calScale, 0.22 * calScale, brlLen, 10), matGunSteel);
        brl.rotation.x = Math.PI * 0.5;
        brl.position.z = brlLen * 0.5;
        barrelGrp.add(brl);
        pitchPiv.add(barrelGrp);
        yawPiv.add(pitchPiv);
        grp.add(yawPiv);
        return {
          yawPiv, pitchPiv, barrelGrp, recoil: 0,
          localPos: { x: gx, y: gy + 1.85, z: gz },
          group: isMain ? "main" : "secondary", isMain, cal: isMain ? 127 : 76,
          traverseRate: isMain ? 0.28 : 0.36, elevRate: 0.32, rpm: isMain ? 24 : 42,
          barrelLen: brlLen + 0.5
        };
      };
      grp.userData._deckGuns = [
        buildDeckGun(0, 6.90, 48.8, 0.92, false),  // Bow 3"/50 (76mm) DP Turret (Secondary)
        buildDeckGun(0, 6.85, -49.2, 1.25, true)   // Stern 5"/38 (127mm) Main Naval Turret (Main)
      ];
      // 4× 20mm Oerlikon AA Gun Tubs (bridge wings + aft corners — switchable via [N]!)
      for (const [ox, oy, oz] of [[-7.2, 12.5, 2.2], [7.2, 12.5, 2.2], [-5.4, 6.75, -44.2], [5.4, 6.75, -44.2]]) {
        const aaTub = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.92, 8), matLibDark);
        aaTub.position.set(ox, oy, oz); grp.add(aaTub);
        const aaBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.65, 6), matGunSteel);
        aaBrl.rotation.x = Math.PI * 0.35; aaBrl.position.set(ox, oy + 0.72, oz + 0.45); grp.add(aaBrl);
        grp.userData._deckGuns.push({
          yawPiv: null, pitchPiv: null, barrelGrp: null, recoil: 0,
          localPos: { x: ox, y: oy + 0.85, z: oz },
          group: "aa", isMain: false, cal: 20, barrels: 1, barrelLen: 1.8,
          traverseRate: 0.95, elevRate: 0.95, rpm: 420
        });
      }

      addNavLight(-8.3, 12.5, 2.6, matNavRed, 0.34);
      addNavLight( 8.3, 12.5, 2.6, matNavGrn, 0.34);
      addNavLight( 0.0, 20.4, 1.2, matNavWht, 0.36);
      attachSearchlightHousing(0, 14.0, 3.8);
    } else if (boatId === "marat" || boatId === "sovetsky_soyuz") {
      // ======================================================================
      // MUSEUM-GRADE SOVIET BATTLESHIPS (v32.10.2 HYPER-DETAILED REMODEL):
      // 1) "MARAT" (Gangut/Sevastopol-Class Dreadnought, 1931 Refit — 184m × 27m, 4×3 305mm)
      // 2) "SOVETSKY SOYUZ" (Project 23 Scrapped 1938 Super-Battleship — 269m × 38.9m, 3×3 406mm)
      // ======================================================================
      const isSoyuz = (boatId === "sovetsky_soyuz");
      const matHullGrey  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_steel"), color: isSoyuz ? 0xc0ccd6 : 0xd2dce4, roughness: 0.58, metalness: 0.44 });
      const matSuperGrey = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_steel"), color: isSoyuz ? 0xd4dfe8 : 0xe0e8ee, roughness: 0.62, metalness: 0.36 });
      const matBeltSteel = new THREE.MeshStandardMaterial({ color: 0x37414b, roughness: 0.46, metalness: 0.68 });
      const matBootBlk   = new THREE.MeshStandardMaterial({ color: 0x14181d, roughness: 0.85, metalness: 0.25 });
      const matTeakDeck  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_teak"), roughness: 0.84, metalness: 0.06 });
      const matGunSteel  = new THREE.MeshStandardMaterial({ color: 0x2b323a, roughness: 0.34, metalness: 0.84 });
      const matBlastBag  = new THREE.MeshStandardMaterial({ color: 0xddd9ce, roughness: 0.92, metalness: 0.04 });
      const matFunnelCap = new THREE.MeshStandardMaterial({ color: 0x161a1f, roughness: 0.78, metalness: 0.35 });
      const matBrass     = new THREE.MeshStandardMaterial({ color: 0xd4a446, roughness: 0.35, metalness: 0.85 });
      const matPorthole  = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffa62b, emissiveIntensity: 0.65, roughness: 0.3, metalness: 0.2 });
      const matWhiteTrim = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65, metalness: 0.10 });
      const matBoatWood  = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.76, metalness: 0.08 });
      const matRedStar   = new THREE.MeshStandardMaterial({ color: 0xc92a2a, emissive: 0x450a0a, emissiveIntensity: 0.35, roughness: 0.45, metalness: 0.2 });
      const matEnsignWht = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75, side: THREE.DoubleSide });
      const matEnsignBlu = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.75, side: THREE.DoubleSide });
      const matRailDark  = new THREE.MeshStandardMaterial({ color: 0x222830, roughness: 0.6, metalness: 0.6 });

      const makeWarshipPlanform = (halfB, bowZ, sternZ, shFwdZ, shAftZ) => {
        const sh = new THREE.Shape();
        sh.moveTo(0, -bowZ);
        sh.quadraticCurveTo(halfB * 0.56, -(bowZ - (bowZ - shFwdZ) * 0.45), halfB, -shFwdZ);
        sh.lineTo(halfB, -shAftZ);
        sh.quadraticCurveTo(halfB * 0.90, -(sternZ + (shAftZ - sternZ) * 0.35), halfB * 0.36, -sternZ);
        sh.quadraticCurveTo(0, -(sternZ - 2.2), -halfB * 0.36, -sternZ);
        sh.quadraticCurveTo(-halfB * 0.90, -(sternZ + (shAftZ - sternZ) * 0.35), -halfB, -shAftZ);
        sh.lineTo(-halfB, -shFwdZ);
        sh.quadraticCurveTo(-halfB * 0.56, -(bowZ - (bowZ - shFwdZ) * 0.45), 0, -bowZ);
        return sh;
      };
      const addTier = (shape, h, yBot, mat) => {
        const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 10 });
        geo.rotateX(-Math.PI * 0.5);
        const m = new THREE.Mesh(geo, mat);
        m.position.y = yBot;
        grp.add(m);
        return m;
      };

      const halfB  = isSoyuz ? 19.45 : 13.5;
      const bowZ   = isSoyuz ? 134.5 : 92.0;
      const sternZ = isSoyuz ? -134.5 : -92.0;
      const shFwd  = isSoyuz ? 62.0 : 44.0;
      const shAft  = isSoyuz ? -78.0 : -56.0;
      const deckY  = isSoyuz ? 7.4 : 5.8;

      // 1. Multi-tier Armored Warship Hull (Anti-Fouling -> Boot-Top -> Flared Freeboard -> Planked Teak Deck)
      addTier(makeWarshipPlanform(halfB * 0.90, bowZ - 5.5, sternZ + 4.5, shFwd - 2, shAft + 2), 4.2, -3.6, matRedOxide);
      addTier(makeWarshipPlanform(halfB * 0.945, bowZ - 3.2, sternZ + 2.5, shFwd - 1, shAft + 1), 1.25, 0.6, matBootBlk);
      addTier(makeWarshipPlanform(halfB * 0.985, bowZ - 1.2, sternZ + 1.0, shFwd, shAft), deckY - 1.85, 1.85, matHullGrey);
      addTier(makeWarshipPlanform(halfB * 0.962, bowZ - 1.5, sternZ + 1.4, shFwd, shAft), 0.22, deckY - 0.12, matTeakDeck);

      // Sloped Main Armored Citadel Belt Strake + Anti-Torpedo Bulges + Warm-Lit Brass Porthole Rows
      const beltLen = isSoyuz ? 156 : 112;
      for (const sx of [-1, 1]) {
        const belt = new THREE.Mesh(new THREE.BoxGeometry(1.15, isSoyuz ? 3.4 : 2.6, beltLen), matBeltSteel);
        belt.position.set(sx * (halfB * 0.985), 3.1, -3); grp.add(belt);
        // Anti-torpedo underwater bulge
        const bulge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, beltLen * 0.85), matBootBlk);
        bulge.position.set(sx * (halfB * 0.96), 0.7, -3); grp.add(bulge);
        // Illuminated brass cabin porthole row along upper freeboard
        const pStep = isSoyuz ? 9.5 : 7.8;
        for (let pz = shAft + 8; pz <= shFwd - 6; pz += pStep) {
          const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 8), matPorthole);
          ph.rotation.z = Math.PI * 0.5;
          ph.position.set(sx * (halfB * 0.992), deckY - 1.25, pz);
          grp.add(ph);
        }
        // Perimeter Deck Stanchion Railings (Port & Starboard)
        const railLen = shFwd - shAft;
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, railLen), matRailDark);
        topRail.position.set(sx * (halfB * 0.955), deckY + 1.15, (shFwd + shAft) * 0.5); grp.add(topRail);
        const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, railLen), matRailDark);
        midRail.position.set(sx * (halfB * 0.955), deckY + 0.60, (shFwd + shAft) * 0.5); grp.add(midRail);
        // Twin Mooring Bollards along deck edge
        for (let bz = shAft + 10; bz <= shFwd - 10; bz += 26) {
          const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.75, 8), matBootBlk);
          bol.position.set(sx * (halfB * 0.90), deckY + 0.42, bz); grp.add(bol);
        }
      }

      // Raised Forecastle Sheer at Bow + V-Shaped Armored Wave Breakwater + Twin Brass Capstans + Recessed Hall Anchors
      const focsleZ0 = isSoyuz ? 66.0 : 48.0;
      const focsleH  = isSoyuz ? 2.1 : 1.4;
      const focsleShape = new THREE.Shape();
      focsleShape.moveTo(0, -bowZ);
      focsleShape.quadraticCurveTo(halfB * 0.56, -(bowZ - (bowZ - shFwd) * 0.45), halfB * 0.97, -focsleZ0);
      focsleShape.lineTo(-halfB * 0.97, -focsleZ0);
      focsleShape.quadraticCurveTo(-halfB * 0.56, -(bowZ - (bowZ - shFwd) * 0.45), 0, -bowZ);
      addTier(focsleShape, focsleH, deckY, matHullGrey);
      addTier(focsleShape, 0.18, deckY + focsleH - 0.02, matTeakDeck);

      const fcTopY = deckY + focsleH + 0.16;
      // V-shaped steel bow wave breakwater
      for (const sx of [-1, 1]) {
        const bw = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 10.5 : 7.2, 1.15, 0.45), matBeltSteel);
        bw.position.set(sx * (isSoyuz ? 4.4 : 3.0), fcTopY + 0.55, bowZ - (isSoyuz ? 32 : 21));
        bw.rotation.y = sx * -0.42;
        grp.add(bw);
        // Heavy stud-link anchor chain + brass anchor capstan + recessed Hall anchor on hull side
        const chain = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.24, isSoyuz ? 26 : 17), matBootBlk);
        chain.position.set(sx * (isSoyuz ? 3.8 : 2.7), fcTopY + 0.12, bowZ - (isSoyuz ? 21 : 15));
        chain.rotation.y = sx * -0.18; grp.add(chain);
        const capstan = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 1.35, 12), matBrass);
        capstan.position.set(sx * (isSoyuz ? 4.8 : 3.4), fcTopY + 0.65, bowZ - (isSoyuz ? 36 : 24)); grp.add(capstan);
        const hawse = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.28, 6, 12), matBeltSteel);
        hawse.rotation.y = Math.PI * 0.5;
        hawse.position.set(sx * (halfB * 0.55), deckY + 0.2, bowZ - (isSoyuz ? 18 : 13)); grp.add(hawse);
        const anchorFluke = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.8, 1.8), matBootBlk);
        anchorFluke.position.set(sx * (halfB * 0.56), deckY - 1.2, bowZ - (isSoyuz ? 18 : 13)); grp.add(anchorFluke);
      }
      // Bow Soviet Crest & Jackstaff
      const bowStar = new THREE.Mesh(new THREE.CylinderGeometry(isSoyuz ? 1.75 : 1.2, isSoyuz ? 1.75 : 1.2, 0.38, 5), matRedStar);
      bowStar.rotation.x = Math.PI * 0.5;
      bowStar.position.set(0, deckY + (isSoyuz ? 0.9 : 0.45), bowZ - 1.3); grp.add(bowStar);
      const jackStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 7.5, 6), matSuperGrey);
      jackStaff.position.set(0, fcTopY + 3.7, bowZ - 3.2); grp.add(jackStaff);

      // Helper: Detailed Admiral's Motor Launch / Ship's Boat in Steel Davit Cradles
      const addShipsBoat = (bx, by, bz, scale = 1.0) => {
        const bg = new THREE.Group();
        bg.position.set(bx, by, bz);
        const bh = new THREE.Mesh(new THREE.BoxGeometry(2.1 * scale, 1.05 * scale, 7.6 * scale), matWhiteTrim);
        bg.add(bh);
        const bd = new THREE.Mesh(new THREE.BoxGeometry(1.85 * scale, 0.22 * scale, 6.8 * scale), matBoatWood);
        bd.position.y = 0.55 * scale; bg.add(bd);
        const bc = new THREE.Mesh(new THREE.BoxGeometry(1.5 * scale, 0.85 * scale, 2.4 * scale), matWhiteTrim);
        bc.position.set(0, 0.95 * scale, 0.4 * scale); bg.add(bc);
        const bgl = new THREE.Mesh(new THREE.BoxGeometry(1.54 * scale, 0.35 * scale, 1.6 * scale), matGlass);
        bgl.position.set(0, 1.05 * scale, 0.6 * scale); bg.add(bgl);
        for (const dz of [-2.4 * scale, 2.4 * scale]) {
          const cr = new THREE.Mesh(new THREE.BoxGeometry(2.4 * scale, 0.7 * scale, 0.32 * scale), matBeltSteel);
          cr.position.set(0, -0.55 * scale, dz); bg.add(cr);
        }
        grp.add(bg);
      };

      // Helper: Museum-Grade Quad 37mm 46-K / Twin 37mm 70-K Flak AA Gun Tub (Armored Parapet, Ready-Ammo Lockers, Gun Shield, Hoppers & Conical Flash Hiders — ZERO toothpicks!)
      const addAaGunTub = (ax, ay, az, isQuad = true) => {
        const tubG = new THREE.Group();
        tubG.position.set(ax, ay, az);
        // Thick armored splinter-shield parapet wall + deck floor
        const tubWall = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.45, 1.35, 16, 1, true), matSuperGrey);
        tubWall.position.y = 0.68; tubG.add(tubWall);
        const tubRim = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.12, 6, 16), matBeltSteel);
        tubRim.rotation.x = Math.PI * 0.5; tubRim.position.y = 1.35; tubG.add(tubRim);
        const tubFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.32, 2.32, 0.16, 14), matBeltSteel);
        tubFloor.position.y = 0.08; tubG.add(tubFloor);
        // Ready-use ammunition lockers around inner parapet
        for (const lx of [-1.45, 1.45]) {
          const lkr = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 1.15), matBeltSteel);
          lkr.position.set(lx, 0.45, -0.8); tubG.add(lkr);
        }
        // Rotating heavy pedestal, trunnion cradle & sloped armored gun shield
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.95, 1.15, 10), matBeltSteel);
        ped.position.y = 0.62; tubG.add(ped);
        const shield = new THREE.Mesh(new THREE.BoxGeometry(isQuad ? 2.15 : 1.55, 1.35, 0.24), matHullGrey);
        shield.position.set(0, 1.45, 0.42); shield.rotation.x = -0.22; tubG.add(shield);
        const breechBox = new THREE.Mesh(new THREE.BoxGeometry(isQuad ? 1.85 : 1.15, 0.68, 1.25), matGunSteel);
        breechBox.position.set(0, 1.42, -0.15); tubG.add(breechBox);
        // Chunky water-cooled/jacketed 37mm barrels with ammo feed hoppers & conical flash hiders!
        const bCnt = isQuad ? 4 : 2;
        for (let bi = 0; bi < bCnt; bi++) {
          const off = (bi - (bCnt - 1) * 0.5) * 0.42;
          const bGrp = new THREE.Group();
          bGrp.position.set(off, 1.55, 0.25);
          bGrp.rotation.x = -0.58; // Elevated ready for air attack!
          const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 1.35, 8), matGunSteel);
          jacket.rotation.x = Math.PI * 0.5; jacket.position.z = 0.65; bGrp.add(jacket);
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.125, 1.75, 8), matGunSteel);
          tube.rotation.x = Math.PI * 0.5; tube.position.z = 2.05; bGrp.add(tube);
          const flash = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 0.36, 8), matBrass);
          flash.rotation.x = Math.PI * 0.5; flash.position.z = 3.02; bGrp.add(flash);
          const hopper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.32), matBrass);
          hopper.position.set(0, 0.35, 0.15); bGrp.add(hopper);
          tubG.add(bGrp);
        }
        grp.add(tubG);
      };

      // Helper: Museum-Grade Sculpted Polygonal Triple-Barrel Battleship Main Turret (305mm or 406mm!)
      const bbDeckGuns = [];
      const addTripleTurret = (zPos, yBase, defaultYaw, calMm, barbetteH = 2.4, hasTopAa = false) => {
        const is406 = calMm >= 380;
        const barbR = is406 ? 7.0 : 5.0;
        const tW = is406 ? 13.4 : 9.6;
        const tH = is406 ? 4.8 : 3.6;
        const tL = is406 ? 17.6 : 12.4;
        const bLen = is406 ? 22.8 : 16.8;
        const bRad = is406 ? 0.54 : 0.38;
        const bSpread = is406 ? 3.35 : 2.42;

        // Heavy Riveted Cylindrical Armored Barbette + Stepped Glacis Collar + Turret Ring
        const barb = new THREE.Mesh(new THREE.CylinderGeometry(barbR, barbR * 1.07, barbetteH, 20), matBeltSteel);
        barb.position.set(0, yBase + barbetteH * 0.5, zPos); grp.add(barb);
        const barbCollar = new THREE.Mesh(new THREE.CylinderGeometry(barbR * 1.04, barbR * 1.10, 0.65, 20), matHullGrey);
        barbCollar.position.set(0, yBase + 0.32, zPos); grp.add(barbCollar);
        const barbRing = new THREE.Mesh(new THREE.TorusGeometry(barbR * 1.03, 0.30, 6, 20), matGunSteel);
        barbRing.rotation.x = Math.PI * 0.5;
        barbRing.position.set(0, yBase + barbetteH - 0.15, zPos); grp.add(barbRing);

        const yawPiv = new THREE.Group();
        yawPiv.position.set(0, yBase + barbetteH, zPos);
        yawPiv.rotation.y = defaultYaw;

        // Sculpted Polygonal Stalin-Era Armored Turret House (chamfered front cheeks + tapered rear counterweight!)
        const tShape = new THREE.Shape();
        tShape.moveTo(-tW * 0.38, -tL * 0.46);
        tShape.lineTo( tW * 0.38, -tL * 0.46);
        tShape.lineTo( tW * 0.50, -tL * 0.22);
        tShape.lineTo( tW * 0.50,  tL * 0.24);
        tShape.lineTo( tW * 0.40,  tL * 0.52);
        tShape.lineTo(-tW * 0.40,  tL * 0.52);
        tShape.lineTo(-tW * 0.50,  tL * 0.24);
        tShape.lineTo(-tW * 0.50, -tL * 0.22);
        tShape.closePath();
        const tGeo = new THREE.ExtrudeGeometry(tShape, { depth: tH, bevelEnabled: true, bevelThickness: 0.38, bevelSize: 0.35, bevelSegments: 2 });
        tGeo.rotateX(-Math.PI * 0.5);
        const house = new THREE.Mesh(tGeo, matSuperGrey);
        house.position.y = 0.1; yawPiv.add(house);

        // Heavily Sloped 495mm Armored Front Glacis Faceplate + Recessed Gun-Port Hoods
        const face = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.80, tH * 0.90, tL * 0.22), matHullGrey);
        face.position.set(0, tH * 0.48, tL * 0.40);
        face.rotation.x = 0.32; yawPiv.add(face);
        // Armored Roof Plate + Ventilation Grilles + White Air-Recognition Band + Twin Periscope Sight Hoods
        const roof = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.82, 0.46, tL * 0.68), matBeltSteel);
        roof.position.set(0, tH + 0.32, -tL * 0.04); yawPiv.add(roof);
        const airBand = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.78, 0.10, 1.55), matWhiteTrim);
        airBand.position.set(0, tH + 0.58, -tL * 0.18); yawPiv.add(airBand);
        for (const px of [-tW * 0.27, 0, tW * 0.27]) {
          const hood = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.95, 1.65), matGunSteel);
          hood.position.set(px, tH + 0.85, tL * 0.16); yawPiv.add(hood);
        }
        // Rear Bustle Ventilation Louvers & Armored Access Hatch
        const vent = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.52, tH * 0.42, 0.55), matBootBlk);
        vent.position.set(0, tH * 0.55, -tL * 0.54); yawPiv.add(vent);

        // Armored Side Optical Rangefinder Sponsons + Optical Glass Lenses
        const rfBar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, tW + 5.2, 12), matBeltSteel);
        rfBar.rotation.z = Math.PI * 0.5;
        rfBar.position.set(0, tH * 0.80, -tL * 0.24); yawPiv.add(rfBar);
        for (const sx of [-1, 1]) {
          const rfCap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.35), matHullGrey);
          rfCap.position.set(sx * (tW * 0.5 + 2.3), tH * 0.80, -tL * 0.24); yawPiv.add(rfCap);
          const lens = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.85), matGlass);
          lens.position.set(sx * (tW * 0.5 + 2.65), tH * 0.80, -tL * 0.24); yawPiv.add(lens);
        }

        if (hasTopAa) {
          const topTub = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 1.0, 12, 1, true), matSuperGrey);
          topTub.position.set(0, tH + 1.0, -tL * 0.26); yawPiv.add(topTub);
          const tSh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.2), matHullGrey);
          tSh.position.set(0, tH + 1.35, -tL * 0.26 + 0.4); yawPiv.add(tSh);
          for (const abx of [-0.42, 0, 0.42]) {
            const ab = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 3.2, 8), matGunSteel);
            ab.rotation.x = Math.PI * 0.34;
            ab.position.set(abx, tH + 1.65, -tL * 0.26 + 0.9); yawPiv.add(ab);
          }
        }

        // Pitch Pivot + Recoiling 3-Barrel Assembly: Blast Bags, Recoil Cradles, 4-Stage Tapered Rifles & Hollow Bore Muzzles!
        const pitchPiv = new THREE.Group();
        pitchPiv.position.set(0, tH * 0.56, tL * 0.44);
        const barrelGrp = new THREE.Group();
        for (const bx of [-bSpread, 0, bSpread]) {
          // Pleated Armored Blast-Bag Mantlet
          const bag = new THREE.Mesh(new THREE.SphereGeometry(bRad * 2.25, 10, 8), matBlastBag);
          bag.scale.set(1.05, 0.88, 1.65);
          bag.position.set(bx, 0, 0.85); barrelGrp.add(bag);
          // Hydraulic Recoil-Cylinder Cradle beneath breech
          const recCyl = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 0.45, bRad * 0.45, bLen * 0.28, 8), matBeltSteel);
          recCyl.rotation.x = Math.PI * 0.5;
          recCyl.position.set(bx, -bRad * 1.15, bLen * 0.16); barrelGrp.add(recCyl);
          // 4-Stage Stepped Naval Rifle Barrel
          const s1 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 1.38, bRad * 1.62, bLen * 0.28, 14), matGunSteel);
          s1.rotation.x = Math.PI * 0.5; s1.position.set(bx, 0, bLen * 0.15); barrelGrp.add(s1);
          const s2 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 1.15, bRad * 1.34, bLen * 0.26, 14), matGunSteel);
          s2.rotation.x = Math.PI * 0.5; s2.position.set(bx, 0, bLen * 0.41); barrelGrp.add(s2);
          const s3 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 0.94, bRad * 1.12, bLen * 0.26, 14), matGunSteel);
          s3.rotation.x = Math.PI * 0.5; s3.position.set(bx, 0, bLen * 0.66); barrelGrp.add(s3);
          const s4 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 0.78, bRad * 0.92, bLen * 0.22, 14), matGunSteel);
          s4.rotation.x = Math.PI * 0.5; s4.position.set(bx, 0, bLen * 0.89); barrelGrp.add(s4);
          // Machined Brass Muzzle Ring & Dark Hollow Bore Cavity
          const mRing = new THREE.Mesh(new THREE.TorusGeometry(bRad * 0.80, bRad * 0.20, 6, 14), matBrass);
          mRing.position.set(bx, 0, bLen * 0.995); barrelGrp.add(mRing);
          const bore = new THREE.Mesh(new THREE.CircleGeometry(bRad * 0.62, 10), matBootBlk);
          bore.position.set(bx, 0, bLen * 1.005); barrelGrp.add(bore);
        }
        pitchPiv.add(barrelGrp);
        yawPiv.add(pitchPiv);
        grp.add(yawPiv);

        bbDeckGuns.push({
          yawPiv, pitchPiv, barrelGrp,
          localPos: { x: 0, y: yBase + barbetteH + tH * 0.55, z: zPos },
          group: "main", isMain: true, cal: calMm, barrels: 3, barrelSpread: bSpread, barrelLen: bLen,
          traverseRate: is406 ? 0.08 : 0.105, elevRate: is406 ? 0.10 : 0.12, rpm: is406 ? 12 : 11, recoil: 0
        });
      };

      // Helper: Build Working First-Person Bridge Helm Console (Animated 8-Spoke Wheel, Brass Engine Telegraph & Glowing Binnacle Compass!)
      const addBridgeHelmConsole = (hx, hy, hz) => {
        const coam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.05, 0.35), matBeltSteel);
        coam.position.set(hx, hy - 0.65, hz + 1.45); grp.add(coam);
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.15, 0.55), matBeltSteel);
        stand.position.set(hx, hy - 0.85, hz + 0.95); grp.add(stand);
        // Animated 8-Spoke Wooden & Brass Ship's Wheel
        const wGrp = new THREE.Group();
        wGrp.position.set(hx, hy - 0.32, hz + 0.66);
        const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 16), matBoatWood);
        wGrp.add(wRim);
        const wHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 8), matBrass);
        wHub.rotation.x = Math.PI * 0.5; wGrp.add(wHub);
        for (let si = 0; si < 8; si++) {
          const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.02, 5), matBrass);
          sp.rotation.z = (si / 8) * Math.PI;
          wGrp.add(sp);
        }
        grp.add(wGrp);
        helmWheel = wGrp;
        // Glowing Binnacle Compass Dome ahead of wheel
        const binn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.95, 10), matBrass);
        binn.position.set(hx, hy - 0.72, hz + 1.15); grp.add(binn);
        const compGlow = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), matPorthole);
        compGlow.position.set(hx, hy - 0.22, hz + 1.15); grp.add(compGlow);
        // Animated Brass Engine-Order Telegraph Lever to starboard of wheel
        const telBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.92, 8), matBrass);
        telBase.position.set(hx + 0.75, hy - 0.72, hz + 0.95); grp.add(telBase);
        const telDial = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12), matWhiteTrim);
        telDial.rotation.z = Math.PI * 0.5; telDial.position.set(hx + 0.75, hy - 0.24, hz + 0.95); grp.add(telDial);
        const lGrp = new THREE.Group();
        lGrp.position.set(hx + 0.75, hy - 0.24, hz + 0.95);
        const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), matBrass);
        lArm.position.y = 0.20; lGrp.add(lArm);
        const lKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), matRedStar);
        lKnob.position.y = 0.42; lGrp.add(lKnob);
        grp.add(lGrp);
        helmLever = lGrp;
      };

      // Helper: Wire-rope Rigging Cable between two local points
      const addRigCable = (x1, y1, z1, x2, y2, z2) => {
        const len = Math.hypot(x2 - x1, y2 - y1, z2 - z1);
        const cMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 4), matRailDark);
        cMesh.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
        cMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1).normalize());
        grp.add(cMesh);
      };

      if (!isSoyuz) {
        // === SOVIET BATTLESHIP "MARAT" (GANGUT-CLASS DREADNOUGHT, 1931 REFIT) ===
        // 4× Triple 305mm Obukhovskii Main Turrets (12× 305mm guns!)
        addTripleTurret( 55.0, deckY + focsleH, 0,       305, 2.0, false);
        addTripleTurret( 11.0, deckY,           Math.PI, 305, 2.2, true);
        addTripleTurret(-26.0, deckY,           Math.PI, 305, 2.2, true);
        addTripleTurret(-64.0, deckY,           Math.PI, 305, 2.0, false);

        // Forward Armored Conning Tower & Multi-Tier Bridge Superstructure (z = +32)
        const fwdCit = new THREE.Mesh(new THREE.BoxGeometry(12.2, 7.2, 17.5), matSuperGrey);
        fwdCit.position.set(0, deckY + 3.6, 32.0); grp.add(fwdCit);
        const conTower = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 11.8, 14), matBeltSteel);
        conTower.position.set(0, deckY + 9.2, 34.2); grp.add(conTower);
        const conSlit = new THREE.Mesh(new THREE.CylinderGeometry(4.28, 4.28, 0.55, 14), matBootBlk);
        conSlit.position.set(0, deckY + 13.4, 34.2); grp.add(conSlit);
        const bridgeTier1 = new THREE.Mesh(new THREE.BoxGeometry(16.0, 2.8, 8.0), matSuperGrey);
        bridgeTier1.position.set(0, deckY + 11.8, 32.5); grp.add(bridgeTier1);
        const bridgeTier2 = new THREE.Mesh(new THREE.BoxGeometry(11.8, 2.6, 6.4), matSuperGrey);
        bridgeTier2.position.set(0, deckY + 14.5, 31.8); grp.add(bridgeTier2);
        const brGlass = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.15, 0.35), matGlass);
        brGlass.position.set(0, deckY + 14.8, 35.0); grp.add(brGlass);
        // Working First-Person Bridge Helm Platform right at eye position (y=20.9, z=35.6)!
        addBridgeHelmConsole(0, 20.9, 35.6);
        for (const sx of [-1, 1]) {
          const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.95, 10), matBrass);
          sl.rotation.x = Math.PI * 0.5;
          sl.position.set(sx * 7.4, deckY + 13.7, 34.0); grp.add(sl);
          const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.55, 10), matPorthole);
          slLens.position.set(sx * 7.4, deckY + 13.7, 34.5); grp.add(slLens);
        }

        // Iconic Marat Tripod Foremast + Armored Fighting Top + Rotating KDP-6 Director + Yardarms
        const mastC = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.4, 24.0, 10), matSuperGrey);
        mastC.position.set(0, deckY + 21.8, 29.0); grp.add(mastC);
        for (const sx of [-1, 1]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 21.5, 8), matSuperGrey);
          leg.position.set(sx * 3.2, deckY + 19.6, 27.0);
          leg.rotation.z = sx * 0.24; leg.rotation.x = -0.10; grp.add(leg);
        }
        const fTop = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.8, 5.8), matBeltSteel);
        fTop.position.set(0, deckY + 28.2, 29.0); grp.add(fTop);
        const dirBar = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.0, 1.4), matGunSteel);
        dirBar.position.set(0, deckY + 30.6, 29.0); grp.add(dirBar);
        radars.push(dirBar);
        const fwdYard = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.35, 0.35), matSuperGrey);
        fwdYard.position.set(0, deckY + 25.0, 29.0); grp.add(fwdYard);

        // ICONIC 1931 MARAT CURVED-BACKWARD FORWARD FUNNEL + AFT FUNNEL + STEAM PIPES + SEARCHLIGHT GALLERY
        const fwdFunBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.05, 9.5, 14), matHullGrey);
        fwdFunBase.position.set(0, deckY + 10.5, 23.5); grp.add(fwdFunBase);
        const fwdFunBend = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.65, 7.2, 14), matHullGrey);
        fwdFunBend.position.set(0, deckY + 16.5, 20.8);
        fwdFunBend.rotation.x = -0.78; grp.add(fwdFunBend);
        const fwdFunCap = new THREE.Mesh(new THREE.CylinderGeometry(2.58, 2.58, 1.5, 14), matFunnelCap);
        fwdFunCap.position.set(0, deckY + 18.8, 18.4);
        fwdFunCap.rotation.x = -0.78; grp.add(fwdFunCap);

        const aftSuper = new THREE.Mesh(new THREE.BoxGeometry(11.4, 6.2, 15.0), matSuperGrey);
        aftSuper.position.set(0, deckY + 3.1, -7.5); grp.add(aftSuper);
        const aftFun = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.95, 14.8, 14), matHullGrey);
        aftFun.position.set(0, deckY + 11.4, -7.5); grp.add(aftFun);
        const aftCap = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.62, 1.9, 14), matFunnelCap);
        aftCap.position.set(0, deckY + 18.8, -7.5); grp.add(aftCap);
        const sirenPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 12.5, 6), matBrass);
        sirenPipe.position.set(0, deckY + 11.5, -4.4); grp.add(sirenPipe);
        const funGal = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.1, 0.55, 14), matBeltSteel);
        funGal.position.set(0, deckY + 11.8, -7.5); grp.add(funGal);

        // Aft Mainmast, Yardarm, Lattice Boat Derrick Crane & Rigging Cables
        const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.78, 21.5, 8), matSuperGrey);
        aftMast.position.set(0, deckY + 15.5, -45.0); grp.add(aftMast);
        const aftYard = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.35, 0.35), matSuperGrey);
        aftYard.position.set(0, deckY + 21.5, -45.0); grp.add(aftYard);
        const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 15.5), matBeltSteel);
        craneBoom.position.set(3.8, deckY + 11.5, -14.0);
        craneBoom.rotation.x = -0.45; craneBoom.rotation.y = 0.25; grp.add(craneBoom);
        addRigCable(0, deckY + 28.0, 29.0, 0, deckY + 23.0, -45.0);
        addRigCable(-7.2, deckY + 25.0, 29.0, -halfB * 0.88, deckY + 1.2, 28.0);
        addRigCable( 7.2, deckY + 25.0, 29.0,  halfB * 0.88, deckY + 1.2, 28.0);

        // 4× Admiral's Launches in Davits + 4× Functional AA Gun Tubs (switchable via [N]!)
        for (const sx of [-1, 1]) {
          addShipsBoat(sx * 9.8, deckY + 2.2, 22.0, 0.92);
          addShipsBoat(sx * 9.4, deckY + 2.2, -14.0, 0.92);
          for (const az of [32.0, -6.5]) {
            addAaGunTub(sx * 8.0, deckY + 6.5, az, false);
            bbDeckGuns.push({
              yawPiv: null, pitchPiv: null, barrelGrp: null,
              localPos: { x: sx * 8.0, y: deckY + 8.0, z: az },
              group: "aa", isMain: false, cal: 76, barrels: 1, barrelSpread: 0, barrelLen: 3.2,
              traverseRate: 0.82, elevRate: 0.85, rpm: 140, recoil: 0
            });
          }
        }

        // 16× Casemate 120mm Secondary Guns in Armored Hull Embrasures (8 port, 8 starboard — switchable via [N]!)
        for (const sx of [-1, 1]) {
          for (const cz of [40, 32, 24, 16, -2, -10, -18, -38]) {
            const embr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 2.2), matBeltSteel);
            embr.position.set(sx * (halfB * 0.97), deckY - 1.35, cz); grp.add(embr);
            const cas = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 5.2, 8), matGunSteel);
            cas.rotation.z = Math.PI * 0.5;
            cas.position.set(sx * (halfB + 1.6), deckY - 1.35, cz); grp.add(cas);
          }
          bbDeckGuns.push({
            yawPiv: null, pitchPiv: null, barrelGrp: null,
            localPos: { x: sx * (halfB + 1.6), y: deckY - 1.2, z: 10.0 },
            group: "secondary", isMain: false, cal: 120, barrels: 2, barrelSpread: 4.5, barrelLen: 5.0,
            traverseRate: 0.30, elevRate: 0.32, rpm: 42, recoil: 0
          });
        }
      } else {
        // === PROJECT 23 "SOVETSKY SOYUZ" (SCRAPPED 1938 SOVIET SUPER-BATTLESHIP — MUSEUM MASTERWORK) ===
        // 3× Sculpted Polygonal Triple 406mm B-37 Superfiring Main Turrets (9× 406mm 16-inch guns!)
        addTripleTurret( 80.0, deckY + focsleH, 0,       406, 2.6, false); // Turret A (Bow)
        addTripleTurret( 55.0, deckY + focsleH, 0,       406, 6.6, true);  // Turret B (Superfiring!)
        addTripleTurret(-74.0, deckY,           Math.PI, 406, 3.4, true);  // Turret X (Aft)

        // Towering Stalin-Era Stepped Armored Citadel + Wrap-Around Catwalk Galleries + Armored Deck Hatches
        const citBase = new THREE.Mesh(new THREE.BoxGeometry(22.0, 9.6, 72.0), matSuperGrey);
        citBase.position.set(0, deckY + 4.8, -2.0); grp.add(citBase);
        const citTrim = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.65, 72.8), matBeltSteel);
        citTrim.position.set(0, deckY + 9.6, -2.0); grp.add(citTrim);
        // Illuminated Citadel Side Portholes & Armored Blast Doors
        for (const sx of [-1, 1]) {
          for (let cz = -32; cz <= 28; cz += 10) {
            const cph = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 8), matPorthole);
            cph.rotation.z = Math.PI * 0.5;
            cph.position.set(sx * 11.05, deckY + 7.2, cz); grp.add(cph);
          }
          // Upper citadel deck catwalk stanchion rail
          const cRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 72.0), matRailDark);
          cRail.position.set(sx * 11.2, deckY + 10.7, -2.0); grp.add(cRail);
        }

        // Iconic Conical-Tiered Armored Command Tower (425mm Conning Tower + Mushroom Roof Cap + Bridge Wings!)
        const fwdTower1 = new THREE.Mesh(new THREE.BoxGeometry(17.2, 10.6, 20.5), matSuperGrey);
        fwdTower1.position.set(0, deckY + 13.6, 25.0); grp.add(fwdTower1);
        const conCyl = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 14.8, 18), matBeltSteel);
        conCyl.position.set(0, deckY + 16.2, 30.2); grp.add(conCyl);
        const conCap = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.7, 1.8, 18), matBeltSteel);
        conCap.position.set(0, deckY + 24.4, 30.2); grp.add(conCap);
        const conSlit = new THREE.Mesh(new THREE.CylinderGeometry(5.62, 5.62, 0.72, 18), matBootBlk);
        conSlit.position.set(0, deckY + 21.0, 30.2); grp.add(conSlit);
        const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(29.0, 3.2, 8.6), matSuperGrey);
        bridgeWings.position.set(0, deckY + 19.6, 28.5); grp.add(bridgeWings);
        const brWingTrim = new THREE.Mesh(new THREE.BoxGeometry(29.6, 0.45, 9.2), matBeltSteel);
        brWingTrim.position.set(0, deckY + 21.3, 28.5); grp.add(brWingTrim);
        const fwdTower2 = new THREE.Mesh(new THREE.BoxGeometry(13.2, 7.8, 13.6), matSuperGrey);
        fwdTower2.position.set(0, deckY + 23.4, 25.5); grp.add(fwdTower2);
        const brGlass = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.55, 0.45), matGlass);
        brGlass.position.set(0, deckY + 22.0, 32.3); grp.add(brGlass);
        // Working First-Person Bridge Helm Platform right at eye position (y=29.8, z=33.4)!
        addBridgeHelmConsole(0, 29.8, 33.4);
        // Twin Glowing 1.5m Bridge Searchlights + Rangefinder Pelorus Sponsons
        for (const sx of [-1, 1]) {
          const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.3, 12), matBrass);
          sl.rotation.x = Math.PI * 0.5;
          sl.position.set(sx * 13.2, deckY + 22.1, 31.0); grp.add(sl);
          const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.74, 12), matPorthole);
          slLens.position.set(sx * 13.2, deckY + 22.1, 31.7); grp.add(slLens);
        }

        // Armored Fire-Control Mast + Rotating KDP-8 Optical Director + Redut-K Lattice Mattress Radar Array!
        const topMast = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.55, 17.5, 14), matBeltSteel);
        topMast.position.set(0, deckY + 33.0, 25.0); grp.add(topMast);
        const kdpDome = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 3.0, 14), matSuperGrey);
        kdpDome.position.set(0, deckY + 37.5, 25.0); grp.add(kdpDome);
        // Rotating KDP-8 Director + Redut-K Mattress Radar Lattice Frame
        const kdpFwd = new THREE.Group();
        kdpFwd.position.set(0, deckY + 39.2, 25.0);
        const kdpArms = new THREE.Mesh(new THREE.BoxGeometry(13.0, 1.6, 2.2), matGunSteel);
        kdpFwd.add(kdpArms);
        const radFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.6, 0.35), matBeltSteel);
        radFrame.position.set(0, 3.2, 0); kdpFwd.add(radFrame);
        for (let rx = -2.8; rx <= 2.8; rx += 0.95) {
          const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.4, 0.45), matBrass);
          rBar.position.set(rx, 3.2, 0); kdpFwd.add(rBar);
        }
        grp.add(kdpFwd);
        radars.push(kdpFwd);
        const yardArm1 = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.48, 0.48), matSuperGrey);
        yardArm1.position.set(0, deckY + 34.5, 25.0); grp.add(yardArm1);
        const yardArm2 = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.36, 0.36), matSuperGrey);
        yardArm2.position.set(0, deckY + 31.0, 25.0); grp.add(yardArm2);

        // Twin Massive Raked Armored Funnels + Black Hollow Flue Tops + Searchlight Galleries + Brass Steam Pipes
        for (const fz of [8.0, -22.0]) {
          const fun = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 5.2, 19.2, 18), matHullGrey);
          fun.scale.set(0.78, 1.0, 1.42);
          fun.position.set(0, deckY + 15.8, fz);
          fun.rotation.x = -0.14; grp.add(fun);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(4.48, 4.48, 2.7, 18), matFunnelCap);
          cap.scale.set(0.78, 1.0, 1.42);
          cap.position.set(0, deckY + 24.8, fz - 1.28);
          cap.rotation.x = -0.14; grp.add(cap);
          const flue = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 0.3, 14), matBootBlk);
          flue.scale.set(0.78, 1.0, 1.42);
          flue.position.set(0, deckY + 26.2, fz - 1.45);
          flue.rotation.x = -0.14; grp.add(flue);
          const fBand = new THREE.Mesh(new THREE.CylinderGeometry(4.78, 4.78, 0.80, 18), matBeltSteel);
          fBand.scale.set(0.78, 1.0, 1.42);
          fBand.position.set(0, deckY + 19.2, fz - 0.5);
          fBand.rotation.x = -0.14; grp.add(fBand);
          // Wrap-around Searchlight Sponson Gallery on each funnel
          const fGal = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.8, 0.65, 16), matBeltSteel);
          fGal.scale.set(0.84, 1.0, 1.32);
          fGal.position.set(0, deckY + 13.8, fz + 0.2); grp.add(fGal);
          const sPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 16.5, 8), matBrass);
          sPipe.position.set(0, deckY + 16.0, fz + 6.0);
          sPipe.rotation.x = -0.14; grp.add(sPipe);
        }

        // Aft Armored Command Superstructure + Aft KDP-8 Director, Mainmast, Lattice Cranes & Rigging
        const aftTower = new THREE.Mesh(new THREE.BoxGeometry(14.2, 9.0, 17.5), matSuperGrey);
        aftTower.position.set(0, deckY + 13.2, -42.0); grp.add(aftTower);
        const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.32, 24.5, 10), matSuperGrey);
        aftMast.position.set(0, deckY + 24.8, -45.0); grp.add(aftMast);
        const aftYard = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.42, 0.42), matSuperGrey);
        aftYard.position.set(0, deckY + 30.5, -45.0); grp.add(aftYard);
        const kdpAft = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.5, 2.2), matGunSteel);
        kdpAft.position.set(0, deckY + 19.2, -42.0); grp.add(kdpAft);
        radars.push(kdpAft);
        addRigCable(0, deckY + 37.5, 25.0, 0, deckY + 34.5, -45.0);
        addRigCable(-9.5, deckY + 34.5, 25.0, -halfB * 0.90, deckY + 1.5, 25.0);
        addRigCable( 9.5, deckY + 34.5, 25.0,  halfB * 0.90, deckY + 1.5, 25.0);

        // 6× Sculpted Armored Twin 152mm B-38 Secondary Turrets + 6× Sculpted Enclosed Twin 100mm B-54 Heavy AA Turrets!
        for (const sx of [-1, 1]) {
          for (const sz of [22.0, -4.0, -34.0]) {
            const sBarb = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 2.2, 14), matBeltSteel);
            sBarb.position.set(sx * 14.8, deckY + 4.1, sz); grp.add(sBarb);
            const st = new THREE.Group();
            st.position.set(sx * 14.8, deckY + 4.8, sz);
            st.rotation.y = sx * Math.PI * 0.5;
            const sh = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.7, 6.2), matSuperGrey);
            sh.position.y = 1.35; st.add(sh);
            const sFace = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.4, 1.4), matHullGrey);
            sFace.position.set(0, 1.25, 2.9); sFace.rotation.x = 0.25; st.add(sFace);
            const sRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.38, 5.6), matBeltSteel);
            sRoof.position.y = 2.75; st.add(sRoof);
            const sRf = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 6.2, 8), matBeltSteel);
            sRf.rotation.z = Math.PI * 0.5; sRf.position.set(0, 2.2, -1.2); st.add(sRf);
            const spPiv = new THREE.Group();
            spPiv.position.set(0, 1.4, 3.0);
            const sbGrp = new THREE.Group();
            for (const bx of [-0.88, 0.88]) {
              const sBag = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), matBlastBag);
              sBag.position.set(bx, 0, 0.2); sbGrp.add(sBag);
              const sb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.6, 10), matGunSteel);
              sb1.rotation.x = Math.PI * 0.5; sb1.position.set(bx, 0, 1.9); sbGrp.add(sb1);
              const sb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.27, 5.8, 10), matGunSteel);
              sb2.rotation.x = Math.PI * 0.5; sb2.position.set(bx, 0, 6.4); sbGrp.add(sb2);
              const sRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.05, 6, 10), matBrass);
              sRing.position.set(bx, 0, 9.25); sbGrp.add(sRing);
            }
            spPiv.add(sbGrp); st.add(spPiv);
            grp.add(st);
            bbDeckGuns.push({
              yawPiv: st, pitchPiv: spPiv, barrelGrp: sbGrp,
              localPos: { x: sx * 14.8, y: deckY + 6.3, z: sz },
              group: "secondary", isMain: false, cal: 152, barrels: 2, barrelSpread: 1.76, barrelLen: 9.4,
              traverseRate: 0.24, elevRate: 0.28, rpm: 36, recoil: 0
            });
          }
          // 6× Sculpted Enclosed Twin 100mm B-54 Heavy Dual-Purpose AA Turrets (chunky stepped barrels + recoil sleeves — ZERO toothpicks!)
          for (const az of [11.0, -16.0, -44.0]) {
            const aaBarb = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 1.1, 12), matBeltSteel);
            aaBarb.position.set(sx * 12.2, deckY + 9.4, az); grp.add(aaBarb);
            const aaT = new THREE.Group();
            aaT.position.set(sx * 12.2, deckY + 9.8, az);
            aaT.rotation.y = sx * Math.PI * 0.5;
            const ah = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.4, 4.6), matSuperGrey);
            ah.position.y = 1.2; aaT.add(ah);
            const aFace = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 1.1), matHullGrey);
            aFace.position.set(0, 1.15, 2.1); aFace.rotation.x = 0.28; aaT.add(aFace);
            const aRoof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.32, 4.2), matBeltSteel);
            aRoof.position.y = 2.45; aaT.add(aRoof);
            const apPiv = new THREE.Group();
            apPiv.position.set(0, 1.5, 2.1);
            const abGrp = new THREE.Group();
            for (const bx of [-0.68, 0.68]) {
              const aBag = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), matBlastBag);
              aBag.position.set(bx, 0, 0.15); abGrp.add(aBag);
              const ab1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.6, 10), matGunSteel);
              ab1.rotation.x = Math.PI * 0.5; ab1.position.set(bx, 0, 1.4); abGrp.add(ab1);
              const ab2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.21, 4.2, 10), matGunSteel);
              ab2.rotation.x = Math.PI * 0.5; ab2.position.set(bx, 0, 4.6); abGrp.add(ab2);
              const aFlash = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.14, 0.42, 8), matBrass);
              aFlash.rotation.x = Math.PI * 0.5; aFlash.position.set(bx, 0, 6.8); abGrp.add(aFlash);
            }
            apPiv.add(abGrp); aaT.add(apPiv);
            grp.add(aaT);
            bbDeckGuns.push({
              yawPiv: aaT, pitchPiv: apPiv, barrelGrp: abGrp,
              localPos: { x: sx * 12.2, y: deckY + 11.4, z: az },
              group: "aa", isMain: false, cal: 100, barrels: 2, barrelSpread: 1.36, barrelLen: 6.8,
              traverseRate: 0.78, elevRate: 0.85, rpm: 160, recoil: 0
            });
          }
          addAaGunTub(sx * 14.5, deckY + 0.2, 38.0, true);
          addAaGunTub(sx * 14.5, deckY + 0.2, -52.0, true);
          addAaGunTub(sx * 9.5,  deckY + 13.8, 16.0, true);
          addAaGunTub(sx * 9.5,  deckY + 13.8, -32.0, true);
          addShipsBoat(sx * 13.2, deckY + 10.6, -5.0, 1.15);
          addShipsBoat(sx * 13.2, deckY + 10.6, -24.0, 1.15);
          const cr = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 22.0), matBeltSteel);
          cr.position.set(sx * 11.8, deckY + 14.5, -56.0);
          cr.rotation.x = -0.38; cr.rotation.y = sx * 0.22; grp.add(cr);
        }

        // Quarterdeck Armored Seaplane Hangar Deckhouse + Stern Catapult + Hyper-Detailed Kor-2 Seaplane!
        const hangarBox = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 11.0), matSuperGrey);
        hangarBox.position.set(0, deckY + 2.1, -93.0); grp.add(hangarBox);
        const hangarDoor = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.35), matBeltSteel);
        hangarDoor.position.set(0, deckY + 1.8, -98.6); grp.add(hangarDoor);
        const catRail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 21.0), matBeltSteel);
        catRail.position.set(0, deckY + 1.2, -109.5); grp.add(catRail);
        const seaplane = new THREE.Group();
        seaplane.position.set(0, deckY + 3.6, -109.5);
        const spFus = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.82, 10.2, 10), matSuperGrey);
        spFus.rotation.x = Math.PI * 0.5; seaplane.add(spFus);
        const spCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 1.2, 10), matGunSteel);
        spCowl.rotation.x = Math.PI * 0.5; spCowl.position.set(0, 0, 5.2); seaplane.add(spCowl);
        const spProp = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 0.08), matBootBlk);
        spProp.position.set(0, 0, 5.9); seaplane.add(spProp);
        const spCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 2.8), matGlass);
        spCanopy.position.set(0, 0.72, 1.2); seaplane.add(spCanopy);
        const spWing = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.28, 2.5), matSuperGrey);
        spWing.position.set(0, 0.52, 0.6); seaplane.add(spWing);
        for (const wx of [-4.6, 4.6]) {
          const wStar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 5), matRedStar);
          wStar.position.set(wx, 0.68, 0.6); seaplane.add(wStar);
          const wFloat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.2, 8), matHullGrey);
          wFloat.rotation.x = Math.PI * 0.5; wFloat.position.set(wx, -0.75, 0.8); seaplane.add(wFloat);
        }
        const spTail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 1.4), matSuperGrey);
        spTail.position.set(0, 0.55, -4.4); seaplane.add(spTail);
        const spFin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.0, 1.8), matSuperGrey);
        spFin.position.set(0, 1.2, -4.4); seaplane.add(spFin);
        const spFloat = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 7.6, 8), matHullGrey);
        spFloat.rotation.x = Math.PI * 0.5; spFloat.position.set(0, -1.35, 0.8); seaplane.add(spFloat);
        grp.add(seaplane);
      }

      // Stern Flagstaff & Iconic Soviet Navy Ensign (White Field + Blue Bottom Stripe + Red Star)
      const staffZ = sternZ + 4.5;
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 12.5, 6), matSuperGrey);
      staff.position.set(0, deckY + 6.2, staffZ); grp.add(staff);
      const ensWht = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.6), matEnsignWht);
      ensWht.rotation.y = Math.PI * 0.5;
      ensWht.position.set(0, deckY + 10.0, staffZ - 3.8); grp.add(ensWht);
      const ensBlu = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.0), matEnsignBlu);
      ensBlu.rotation.y = Math.PI * 0.5;
      ensBlu.position.set(0.03, deckY + 8.7, staffZ - 3.8); grp.add(ensBlu);
      const ensStar = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), matRedStar);
      ensStar.rotation.y = Math.PI * 0.5;
      ensStar.position.set(0.05, deckY + 10.2, staffZ - 2.2); grp.add(ensStar);

      grp.userData._deckGuns = bbDeckGuns;
      addNavLight(-halfB * 0.92, deckY + 14.0, isSoyuz ? 29.0 : 32.5, matNavRed, 0.45);
      addNavLight( halfB * 0.92, deckY + 14.0, isSoyuz ? 29.0 : 32.5, matNavGrn, 0.45);
      addNavLight( 0.0, deckY + (isSoyuz ? 40.5 : 32.0), isSoyuz ? 25.0 : 29.0, matNavWht, 0.48);
      attachSearchlightHousing(0, deckY + (isSoyuz ? 25.0 : 16.8), isSoyuz ? 32.2 : 34.8);
    }

    // Separate exterior meshes into exteriorGroup so Naval X-Ray [X] cleanly turns the hull translucent cyan!
    const exteriorGroup = new THREE.Group();
    const moveList = grp.children.slice();
    for (let ci = 0; ci < moveList.length; ci++) {
      const ch = moveList[ci];
      if (ch === navLightsGroup || ch === spotCone) continue;
      grp.remove(ch);
      exteriorGroup.add(ch);
    }
    grp.add(exteriorGroup);

    // Build full animated Naval X-Ray internals (hidden when X-Ray is off -> 0 draw call overhead!)
    const internalGroup = new THREE.Group();
    internalGroup.visible = false;
    const xrayData = this._buildNavalXrayInternals(boatId, internalGroup);
    grp.add(internalGroup);
    grp.add(navLightsGroup);

    const deckGuns = grp.userData._deckGuns || (boatId === "zubr" ? [
      { yawPiv: null, localPos: { x: -5.4, y: 5.5, z: 16.5 }, isMain: false, barrelLen: 2.2 },
      { yawPiv: null, localPos: { x:  5.4, y: 5.5, z: 16.5 }, isMain: false, barrelLen: 2.2 }
    ] : []);

    // v32.11.2 HIGH-FPS DRAW-CALL BATCHING: Collapse 600+ battleship/Liberty static meshes into ~13 draw calls
    // and each moving turret's 30+ sub-meshes into ~4 draw calls — 100% identical visuals at locked 60+ FPS!
    if (boatId === "sovetsky_soyuz" || boatId === "marat" || boatId === "liberty") {
      const extSkip = new Set();
      for (const r of radars) if (r) extSkip.add(r);
      if (helmWheel) extSkip.add(helmWheel);
      if (helmLever) extSkip.add(helmLever);
      if (spotCone) extSkip.add(spotCone);
      for (const dg of deckGuns) {
        if (dg.yawPiv) extSkip.add(dg.yawPiv);
        if (dg.pitchPiv) extSkip.add(dg.pitchPiv);
        if (dg.barrelGrp) extSkip.add(dg.barrelGrp);
      }
      this._mergeStaticGroupByMaterial(exteriorGroup, extSkip);
      for (const dg of deckGuns) {
        if (dg.yawPiv) this._mergeStaticGroupByMaterial(dg.yawPiv, dg.pitchPiv ? new Set([dg.pitchPiv]) : null);
        if (dg.barrelGrp) this._mergeStaticGroupByMaterial(dg.barrelGrp, null);
      }
      if (xrayData) {
        const xSkip = new Set();
        for (const s of (xrayData.xrayShafts || [])) xSkip.add(s);
        for (const p of (xrayData.xrayPistons || [])) xSkip.add(p);
        for (const f of (xrayData.xrayFloodMeshes || [])) xSkip.add(f);
        if (xrayData.xrayRudder) xSkip.add(xrayData.xrayRudder);
        this._mergeStaticGroupByMaterial(internalGroup, xSkip);
      }
    }

    grp.userData.exteriorGroup = exteriorGroup;
    grp.userData.internalGroup = internalGroup;
    grp.userData.xrayData = xrayData;
    grp.userData.deckGuns = deckGuns;

    return {
      grp, exteriorGroup, internalGroup, xrayData, deckGuns,
      fans, radars, helmWheel, helmLever, skirtMesh,
      rampPivot, rampRestRotX, rampOpenRotX,
      navLightsGroup, spotCone, spotMountLocal, bayChains
    };
  }

  _buildNavalXrayInternals(boatId, internalGroup) {
    const sp = KK.BOATS[boatId] || { len: 15, width: 5, compartments: 3, deckY: 1.5 };
    const moduleXrayMats = {};
    const regMat = (key, hex, emHex = 0x0a1c14, op = 0.92) => {
      const m = new THREE.MeshStandardMaterial({
        color: hex, emissive: emHex, emissiveIntensity: 0.45,
        roughness: 0.4, metalness: 0.55, transparent: op < 0.99, opacity: op
      });
      if (!moduleXrayMats[key]) moduleXrayMats[key] = [];
      moduleXrayMats[key].push(m);
      return m;
    };

    const mEng    = regMat("engine", 0x22c55e, 0x0b4a24);
    const mBoiler = regMat("boiler", 0xf97316, 0x9a3412);
    const mShaft  = regMat("engine", 0x94a3b8, 0x1e293b);
    const mRudder = regMat("rudder", 0x38bdf8, 0x0c4a6e);
    const mFuel   = regMat("fuel",   0xf59e0b, 0x78350f, 0.84);
    const mBilge  = regMat("bilge",  0x06b6d4, 0x0e7490);
    const mBulk   = regMat("hull",   0x64748b, 0x1e293b, 0.52);
    const mAmmo   = regMat("ammo",   0xef4444, 0x7f1d1d);

    const xrayShafts = [];
    const xrayPistons = [];
    const xrayBoilerGlows = [];
    const xrayFloodMeshes = [];
    let xrayRudder = null;

    const L = sp.len || 15;
    const W = sp.width || 5;
    const nComp = sp.compartments || 3;
    const compLen = (L * 0.78) / nComp;
    const startZ = (L * 0.39);
    const isBB = (boatId === "marat" || boatId === "sovetsky_soyuz");
    const baseY = isBB ? -0.8 : (boatId === "liberty" ? 0.2 : (boatId === "zubr" ? 0.5 : -0.4));
    const compH = boatId === "sovetsky_soyuz" ? 7.2 : (boatId === "marat" ? 5.6 : (boatId === "liberty" ? 4.2 : (boatId === "zubr" ? 2.2 : 1.4)));

    // 1. Transverse Watertight Bulkheads & Dynamic Rising Compartment Floodwater Volumes!
    for (let ci = 0; ci < nComp; ci++) {
      const cz = startZ - (ci + 0.5) * compLen;
      if (ci > 0) {
        const bhd = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, compH, 0.22), mBulk);
        bhd.position.set(0, baseY + compH * 0.5, startZ - ci * compLen);
        internalGroup.add(bhd);
      }
      const fMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.48, depthWrite: false });
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, compH * 0.88, compLen * 0.90), fMat);
      fMesh.position.set(0, baseY + 0.05, cz);
      fMesh.scale.y = 0.01;
      fMesh.visible = false;
      fMesh.userData._baseY = baseY;
      fMesh.userData._maxH = compH * 0.88;
      internalGroup.add(fMesh);
      xrayFloodMeshes.push(fMesh);
    }

    if (boatId === "marat" || boatId === "sovetsky_soyuz") {
      // MUSEUM-GRADE SOVIET BATTLESHIP CUTAWAY X-RAY (v32.10.2):
      // Multi-Deck Barbettes, Brass 305mm/406mm AP Shell Racks, Propellant Magazines, Animated Hoists,
      // Boiler Rooms + Steam-Header Pipes + Funnel Uptakes, Geared Turbines, Reduction Gearboxes & Plotting Room!
      const isSoyuz = (boatId === "sovetsky_soyuz");
      const mBrassShell = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x92400e, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.8 });
      const mCopperPipe = new THREE.MeshStandardMaterial({ color: 0xe07a5f, emissive: 0x7c2d12, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.7 });
      const mPlotCyan   = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
      const turretZs = isSoyuz ? [80.0, 55.0, -74.0] : [55.0, 11.0, -26.0, -64.0];
      const magR = isSoyuz ? 6.2 : 4.4;

      // 1. Armored Turret Barbettes, Stacked Brass AP Shell Handling Rooms, Silk Powder Magazines & Animated Shell Hoists!
      for (let ti = 0; ti < turretZs.length; ti++) {
        const tz = turretZs[ti];
        const barbH = (isSoyuz && ti === 1) ? (compH + 6.0) : (compH + 2.4);
        // Translucent armored barbette trunk rising to turret ring
        const barb = new THREE.Mesh(new THREE.CylinderGeometry(magR * 0.96, magR * 0.96, barbH, 16, 1, true), mBulk);
        barb.position.set(0, baseY + barbH * 0.5, tz);
        internalGroup.add(barb);
        // Lower Propellant Powder Magazine (crimson glow)
        const powMag = new THREE.Mesh(new THREE.CylinderGeometry(magR * 0.84, magR * 0.84, compH * 0.34, 14), mAmmo);
        powMag.position.set(0, baseY + compH * 0.19, tz);
        internalGroup.add(powMag);
        // Upper Shell-Handling Room: Concentric ring of 10 gleaming brass 305mm/406mm AP shells!
        const shellRingR = magR * 0.62;
        const shRad = isSoyuz ? 0.34 : 0.25;
        const shH   = isSoyuz ? 1.85 : 1.45;
        for (let si = 0; si < 10; si++) {
          const ang = (si / 10) * Math.PI * 2;
          const shellMesh = new THREE.Mesh(new THREE.ConeGeometry(shRad, shH, 7), mBrassShell);
          shellMesh.position.set(Math.cos(ang) * shellRingR, baseY + compH * 0.54, tz + Math.sin(ang) * shellRingR);
          internalGroup.add(shellMesh);
        }
        // Central Animated Vertical Ammunition Hoist Column (oscillates smoothly like pistons!)
        const hoist = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, compH * 0.65, 8), mBrassShell);
        hoist.position.set(0, baseY + compH * 0.52, tz);
        hoist.userData._baseY = baseY + compH * 0.52;
        hoist.userData._phase = ti * 1.57;
        internalGroup.add(hoist);
        xrayPistons.push(hoist);
      }

      // 2. Forward Fire-Control Plotting Room & Vertical Armored Conning Communications Tube
      const conZ = isSoyuz ? 30.2 : 34.2;
      const plotRoom = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 9.0 : 6.4, 2.6, 6.2), mRudder);
      plotRoom.position.set(0, baseY + compH * 0.55, conZ);
      internalGroup.add(plotRoom);
      const plotTable = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 5.2 : 3.6, 0.45, 3.6), mPlotCyan);
      plotTable.position.set(0, baseY + compH * 0.55 + 0.6, conZ);
      internalGroup.add(plotTable);
      const conTubeH = isSoyuz ? 24.0 : 16.5;
      const conTube = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, conTubeH, 10), mRudder);
      conTube.position.set(0, baseY + compH * 0.6 + conTubeH * 0.5, conZ);
      internalGroup.add(conTube);

      // 3. High-Pressure Water-Tube Boilers, Glowing Fireboxes, Funnel Smoke Uptakes & Copper Steam Headers!
      const boilerZs = isSoyuz ? [12.0, -8.0, -28.0] : [20.0, -6.0];
      const funnelZs = isSoyuz ? [8.0, -22.0] : [22.5, -7.5];
      for (let bi = 0; bi < boilerZs.length; bi++) {
        const bz = boilerZs[bi];
        const targetFz = funnelZs[Math.min(funnelZs.length - 1, bi)];
        for (const sx of [-1, 1]) {
          const bx = sx * (isSoyuz ? 6.8 : 4.6);
          const bBox = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 7.2 : 5.0, compH * 0.60, 11.2), mBoiler);
          bBox.position.set(bx, baseY + compH * 0.36, bz);
          internalGroup.add(bBox);
          // Boiler steam drum cylinder on top
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 10.6, 10), mCopperPipe);
          drum.rotation.x = Math.PI * 0.5;
          drum.position.set(bx, baseY + compH * 0.72, bz);
          internalGroup.add(drum);
          // Glowing orange furnace firebox
          const gMat = new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.80 });
          const fBox = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 5.6 : 3.8, 1.8, 9.2), gMat);
          fBox.position.set(bx, baseY + 1.4, bz);
          internalGroup.add(fBox);
          xrayBoilerGlows.push(gMat);
          // Angled Smoke-Uptake Duct climbing from boiler into the ship's funnel!
          const upH = isSoyuz ? 19.5 : 14.5;
          const uptake = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.55, upH, 8), mBoiler);
          uptake.position.set(bx * 0.45, baseY + compH * 0.65 + upH * 0.45, (bz + targetFz) * 0.5);
          uptake.rotation.z = sx * 0.24;
          internalGroup.add(uptake);
        }
      }
      // Twin Longitudinal Copper High-Pressure Steam-Header Pipes connecting Boilers -> Turbine Engine Rooms!
      const headerLen = isSoyuz ? 62.0 : 58.0;
      const headerZ   = isSoyuz ? -18.0 : -10.0;
      for (const sx of [-1, 1]) {
        const hdr = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, headerLen, 8), mCopperPipe);
        hdr.rotation.x = Math.PI * 0.5;
        hdr.position.set(sx * (isSoyuz ? 3.4 : 2.4), baseY + compH * 0.76, headerZ);
        internalGroup.add(hdr);
      }

      // 4. Multi-Shaft Geared Steam Turbines, Reduction Gearboxes, Thrust Bearings, Spinning Shafts & Bronze Screws!
      const shaftXs = isSoyuz ? [-7.4, 0, 7.4] : [-6.0, -2.2, 2.2, 6.0];
      const turbZ = isSoyuz ? -44.0 : -36.0;
      const sternPropZ = isSoyuz ? -124.0 : -85.0;
      for (const sx of shaftXs) {
        // High-Pressure & Low-Pressure Steam Turbine Cylinders
        const turbHP = new THREE.Mesh(new THREE.CylinderGeometry(isSoyuz ? 1.8 : 1.3, isSoyuz ? 2.1 : 1.5, 8.5, 10), mEng);
        turbHP.rotation.x = Math.PI * 0.5;
        turbHP.position.set(sx, baseY + 2.3, turbZ + 5.0);
        internalGroup.add(turbHP);
        const turbLP = new THREE.Mesh(new THREE.CylinderGeometry(isSoyuz ? 2.4 : 1.7, isSoyuz ? 2.7 : 1.9, 9.5, 10), mEng);
        turbLP.rotation.x = Math.PI * 0.5;
        turbLP.position.set(sx, baseY + 2.3, turbZ - 4.5);
        internalGroup.add(turbLP);
        // Boxy Armored Reduction Gearbox casing
        const gbox = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 4.2 : 2.9, isSoyuz ? 3.8 : 2.8, 5.2), mShaft);
        gbox.position.set(sx, baseY + 2.0, turbZ - 11.2);
        internalGroup.add(gbox);
        // Full-Length Spinning Steel Propeller Shaft + Thrust Bearing Collars
        const shStart = turbZ - 13.5;
        const shLen = Math.abs(sternPropZ - shStart);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, shLen, 8), mShaft);
        shaft.rotation.x = Math.PI * 0.5;
        shaft.position.set(sx, baseY + 1.2, (sternPropZ + shStart) * 0.5);
        internalGroup.add(shaft);
        xrayShafts.push(shaft);
        for (let ci = 1; ci <= 3; ci++) {
          const collar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.2), mBulk);
          collar.position.set(sx, baseY + 1.2, shStart - shLen * (ci / 4));
          internalGroup.add(collar);
        }
        // 4-Blade Bronze Propeller Screw
        const screw = new THREE.Group();
        screw.position.set(sx, baseY + 1.2, sternPropZ);
        for (let bi = 0; bi < 4; bi++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.48, isSoyuz ? 4.0 : 2.9, 0.20), mBrassShell);
          bl.rotation.z = (bi / 4) * Math.PI * 2;
          bl.position.set(Math.sin(bl.rotation.z) * (isSoyuz ? 1.9 : 1.35), Math.cos(bl.rotation.z) * (isSoyuz ? 1.9 : 1.35), 0);
          screw.add(bl);
        }
        internalGroup.add(screw);
        xrayShafts.push(screw);
      }

      // 5. Armored Steering-Gear Engine Room, Quadrant & Live Rudder Blade
      const rudZ = sternPropZ - 5.5;
      const steerRoom = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 6.8 : 4.8, 3.0, 5.6), mRudder);
      steerRoom.position.set(0, baseY + 3.4, rudZ + 1.5);
      internalGroup.add(steerRoom);
      xrayRudder = new THREE.Group();
      xrayRudder.position.set(0, baseY + 1.8, rudZ);
      const rBlade = new THREE.Mesh(new THREE.BoxGeometry(0.68, isSoyuz ? 7.0 : 5.4, isSoyuz ? 4.6 : 3.5), mRudder);
      rBlade.position.set(0, -1.5, -1.6);
      xrayRudder.add(rBlade);
      internalGroup.add(xrayRudder);

      // 6. Side Torpedo-Defense Fuel Oil Bunkers & Central Bilge Pump Manifold
      for (const sx of [-1, 1]) {
        const fuelB = new THREE.Mesh(new THREE.BoxGeometry(3.0, compH * 0.56, isSoyuz ? 96.0 : 64.0), mFuel);
        fuelB.position.set(sx * (W * 0.39), baseY + compH * 0.30, -8.0);
        internalGroup.add(fuelB);
      }
      const bilgeBB = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 4.0, 10), mBilge);
      bilgeBB.position.set(0, baseY + 2.2, 0);
      internalGroup.add(bilgeBB);
    } else if (boatId === "liberty") {
      // MUSEUM-GRADE LIBERTY SHIP MACHINERY SPACE:
      // 3-Cylinder Vertical Triple-Expansion Steam Engine (HP / IP / LP cylinders + moving pistons & spinning crankshaft!)
      const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 7.6, 10), mShaft);
      crank.rotation.x = Math.PI * 0.5;
      crank.position.set(0, 0.85, -3.0);
      internalGroup.add(crank);
      xrayShafts.push(crank);

      const cylRadii = [0.72, 0.95, 1.22]; // Authentic HP, IP, LP expanding bore diameters!
      for (let pi = 0; pi < 3; pi++) {
        const pz = -0.6 - pi * 2.4;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(cylRadii[pi], cylRadii[pi], 2.4, 12), mEng);
        cyl.position.set(0, 3.0, pz);
        internalGroup.add(cyl);
        const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.2, 8), mShaft);
        piston.position.set(0, 1.85, pz);
        piston.userData._baseY = 1.85;
        piston.userData._phase = pi * 2.094; // 120° crank throw spacing!
        internalGroup.add(piston);
        xrayPistons.push(piston);
      }

      // Twin Babcock & Wilcox Oil-Fired Water-Tube Boilers + Glowing Fireboxes + Steam Uptake to Funnel
      for (const sx of [-3.6, 3.6]) {
        const boiler = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 5.2), mBoiler);
        boiler.position.set(sx, 2.1, -6.5);
        internalGroup.add(boiler);
        const glowMat = new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.72 });
        const firebox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 4.4), glowMat);
        firebox.position.set(sx, 1.1, -6.5);
        internalGroup.add(firebox);
        xrayBoilerGlows.push(glowMat);
        const uptake = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 11.0, 8), mBoiler);
        uptake.position.set(sx * 0.42, 8.2, -5.8);
        uptake.rotation.z = sx > 0 ? 0.24 : -0.24;
        internalGroup.add(uptake);
      }

      // Full-Length Propeller Shaft Tunnel + 4-Blade Bronze Screw!
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 46.0, 8), mShaft);
      shaft.rotation.x = Math.PI * 0.5;
      shaft.position.set(0, 0.4, -29.5);
      internalGroup.add(shaft);
      xrayShafts.push(shaft);
      const screw = new THREE.Group();
      screw.position.set(0, 0.4, -52.8);
      for (let bi = 0; bi < 4; bi++) {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 0.14), mFuel);
        bl.rotation.z = (bi / 4) * Math.PI * 2;
        bl.position.set(Math.sin(bl.rotation.z) * 1.1, Math.cos(bl.rotation.z) * 1.1, 0);
        screw.add(bl);
      }
      internalGroup.add(screw);
      xrayShafts.push(screw);

      // Steering Gear Quadrant & Live Pivoting Rudder Blade
      xrayRudder = new THREE.Group();
      xrayRudder.position.set(0, 1.2, -54.2);
      const rudBlade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.2, 2.4), mRudder);
      rudBlade.position.set(0, -1.1, -1.1);
      xrayRudder.add(rudBlade);
      const quad = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.25, 10, 1, false, 0, Math.PI), mRudder);
      quad.position.set(0, 1.8, 0);
      xrayRudder.add(quad);
      internalGroup.add(xrayRudder);

      // Bunker Fuel Oil Tanks, Bilge Manifold & Bow/Stern Gun Ammunition Magazines!
      for (const sx of [-5.8, 5.8]) {
        const fuelT = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 14.0), mFuel);
        fuelT.position.set(sx, 1.0, 4.0);
        internalGroup.add(fuelT);
      }
      const bilgePump = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.4, 10), mBilge);
      bilgePump.position.set(3.2, 1.2, 1.2);
      internalGroup.add(bilgePump);
      for (const [mz, mSz] of [[46.5, 3.2], [-47.8, 4.2]]) {
        const mag = new THREE.Mesh(new THREE.BoxGeometry(mSz, 2.1, mSz), mAmmo);
        mag.position.set(0, 3.2, mz);
        internalGroup.add(mag);
      }
    } else {
      // Standardized high-detail Naval X-Ray for Patrol, Strela, Serna & Zubr!
      const engScale = boatId === "zubr" ? 2.4 : (boatId === "serna" ? 1.5 : 0.85);
      const engOffX = boatId === "strela" ? 0.5 : (W * 0.24);
      const engZ = boatId === "zubr" ? -12.0 : (boatId === "serna" ? -7.0 : -L * 0.22);
      for (const sx of [-1, 1]) {
        const eng = new THREE.Mesh(new THREE.BoxGeometry(1.1 * engScale, 0.9 * engScale, 2.6 * engScale), mEng);
        eng.position.set(sx * engOffX, baseY + 0.65 * engScale, engZ);
        internalGroup.add(eng);
        const shLen = L * 0.24;
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * engScale, 0.11 * engScale, shLen, 8), mShaft);
        sh.rotation.x = Math.PI * 0.5;
        sh.position.set(sx * engOffX, baseY + 0.35 * engScale, engZ - shLen * 0.55);
        internalGroup.add(sh);
        xrayShafts.push(sh);
      }
      const fuel = new THREE.Mesh(new THREE.BoxGeometry(W * 0.42, compH * 0.45, L * 0.18), mFuel);
      fuel.position.set(0, baseY + compH * 0.32, 0);
      internalGroup.add(fuel);
      const bilge = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * engScale, 0.32 * engScale, 0.85 * engScale, 8), mBilge);
      bilge.position.set(0, baseY + 0.45 * engScale, engZ + 2.4 * engScale);
      internalGroup.add(bilge);
      xrayRudder = new THREE.Group();
      xrayRudder.position.set(0, baseY + 0.4, -L * 0.44);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(0.22 * engScale, 1.1 * engScale, 1.2 * engScale), mRudder);
      rb.position.set(0, -0.25, -0.5 * engScale);
      xrayRudder.add(rb);
      internalGroup.add(xrayRudder);
      if (boatId === "zubr") {
        for (const sx of [-5.4, 5.4]) {
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.4, 10), mAmmo);
          drum.position.set(sx, 3.6, 16.5);
          internalGroup.add(drum);
        }
      }
    }

    return { moduleXrayMats, xrayShafts, xrayPistons, xrayBoilerGlows, xrayFloodMeshes, xrayRudder };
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
    if (comps.length > 0 && (opts.breachRate > 0 || amount >= 18)) {
      const hitCount = Math.min(comps.length, Math.max(1, opts.multiComp || 1));
      const addBreach = opts.breachRate || Math.min(0.14, amount / (boat.maxHp * 1.4));
      for (let hi = 0; hi < hitCount; hi++) {
        const ci = (hi === 0 && opts.breachComp !== undefined && opts.breachComp >= 0 && opts.breachComp < comps.length)
          ? opts.breachComp
          : Math.floor(Math.random() * comps.length);
        comps[ci].breach = Math.min(0.36, (comps[ci].breach || 0) + addBreach);
        comps[ci].flood = Math.min(1.0, (comps[ci].flood || 0) + addBreach * 1.35);
      }
    }
    if (opts.engineDmg > 0) boat.engineHp = Math.max(0, (boat.engineHp || 100) - opts.engineDmg);
    if (opts.rudderDmg > 0) boat.rudderHp = Math.max(0, (boat.rudderHp || 100) - opts.rudderDmg);
    if (opts.fireChance && Math.random() < opts.fireChance) {
      boat.fireLevel = Math.min(1.0, (boat.fireLevel || 0) + 0.32);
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
    boat.dcRepairCd = 12.0;
    boat.fireLevel = 0;
    for (let i = 0; i < (boat.compartments || []).length; i++) {
      boat.compartments[i].breach = 0;
      boat.compartments[i].flood = Math.max(0, boat.compartments[i].flood - 0.18);
    }
    boat.hp = Math.min(boat.maxHp, boat.hp + boat.maxHp * 0.18);
    boat.engineHp = Math.min(100, (boat.engineHp || 0) + 28);
    boat.rudderHp = Math.min(100, (boat.rudderHp || 0) + 32);
    if (g && g.ui) g.ui.toast("🔧 DAMAGE CONTROL TEAM: Breaches welded, fires extinguished, +18% hull patched!");
    return true;
  }

  repairBoatAtPort(boat, game = null) {
    if (!boat) return false;
    this._initBoatVitalState(boat);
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

  getNavalRadarRange(boat) {
    if (!boat) return 2500;
    return boat.id === "sovetsky_soyuz" ? 8500 : (boat.id === "marat" ? 6000 : (boat.id === "liberty" ? 3800 : 2800));
  }

  collectNavalRadarTargets(boat, game) {
    const out = [];
    if (!boat || !game) return out;
    const rangeM = this.getNavalRadarRange(boat);
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const px = boat.gx, pz = boat.gz;
    const addTgt = (id, name, kind, gx, gy, gz, vx = 0, vy = 0, vz = 0, hp = 100, maxHp = 100) => {
      const dist = Math.hypot(gx - px, gz - pz);
      if (dist > rangeM) return;
      out.push({ id, name, kind, gx, gy, gz, vx, vy, vz, dist, hp, maxHp });
    };

    if (this.enemyBoats) {
      for (let i = 0; i < this.enemyBoats.length; i++) {
        const eb = this.enemyBoats[i];
        if (!eb || eb.sinking) continue;
        addTgt(`eb_${i}_${eb.name}`, eb.name, "SURF", eb.gx, eb.gy + 3.0, eb.gz, Math.sin(eb.yaw) * eb.spd, 0, Math.cos(eb.yaw) * eb.spd, eb.hp, eb.maxHp);
      }
    }
    if (game.oceanCryptids) {
      const oc = game.oceanCryptids;
      if (oc.yamato && oc.yamato.state !== "dormant") {
        addTgt("yamato", "IJN YAMATO", "KAIJU", oc.yamato.gx, (oc.yamato.gy || seaL) + 14.0, oc.yamato.gz, oc.yamato.vx || 0, 0, oc.yamato.vz || 0, 100, 100);
      }
      if (oc.kraken && oc.kraken.state !== "dormant") {
        addTgt("kraken", "ABYSSAL KRAKEN", "KAIJU", oc.kraken.gx, (oc.kraken.gy || seaL) + 14.0, oc.kraken.gz, 0, 0, 0, oc.kraken.hp || 100, oc.kraken.maxHp || 100);
      }
      if (oc.megalodon && oc.megalodon.state !== "dormant") {
        addTgt("megalodon", "MEGALODON", "KAIJU", oc.megalodon.gx, (oc.megalodon.gy || seaL) + 2.0, oc.megalodon.gz, 0, 0, 0, oc.megalodon.hp || 100, 110);
      }
    }
    // Bastion-140 AI Fortress Island: Coastal 203mm Guns, SAMs, AA Batteries, Pillboxes & UCAV Drones!
    if (game.aiFortress) {
      const fort = game.aiFortress;
      if (fort.installations) {
        for (let i = 0; i < fort.installations.length; i++) {
          const ins = fort.installations[i];
          if (!ins || ins.dead) continue;
          addTgt(`fort_ins_${ins.id || i}`, ins.label || "FORTRESS GUN", "GND", ins.gx, ins.gy, ins.gz, 0, 0, 0, ins.hp, ins.maxHp);
        }
      }
      if (fort.pillboxes) {
        for (let i = 0; i < fort.pillboxes.length; i++) {
          const pb = fort.pillboxes[i];
          if (!pb || pb.dead) continue;
          addTgt(`fort_pb_${pb.id || i}`, pb.label || "PILLBOX", "GND", pb.gx, pb.gy, pb.gz, 0, 0, 0, pb.hp, pb.maxHp);
        }
      }
      const hasAAF = !!(boat.deckGuns && boat.deckGuns.some((g) => g.group === "aa" || g.cal <= 40));
      if (hasAAF && fort.drones) {
        for (let i = 0; i < fort.drones.length; i++) {
          const dr = fort.drones[i];
          if (!dr || dr.dead) continue;
          addTgt(`fort_dr_${dr.id || i}`, dr.label || "UCAV DRONE", "AIR", dr.gx, dr.gy, dr.gz, dr.vx || 0, dr.vy || 0, dr.vz || 0, dr.hp || 100, dr.maxHp || 100);
        }
      }
    }
    if (game.militaryCamp && game.militaryCamp.enemies) {
      for (let i = 0; i < game.militaryCamp.enemies.length; i++) {
        const en = game.militaryCamp.enemies[i];
        if (!en || en.dead) continue;
        addTgt(`armor_${i}`, en.name || "HOSTILE ARMOR", "GND", en.gx, (en.gy || 0) + 1.8, en.gz, 0, 0, 0, en.hp || 100, en.maxHp || 100);
      }
    }
    if (game.cryptids && game.cryptids.allList) {
      for (let i = 0; i < game.cryptids.allList.length; i++) {
        const c = game.cryptids.allList[i];
        if (!c || c.state === "dormant") continue;
        addTgt(`cryp_${i}_${c.kind}`, c.kind === "godzilla" ? "KAIJU" : c.kind.toUpperCase(), "KAIJU", c.gx, (c.gy || 0) + 8.0, c.gz, 0, 0, 0, 100, 100);
      }
    }
    const hasAA = !!(boat.deckGuns && boat.deckGuns.some((g) => g.group === "aa" || g.cal <= 40));
    if (hasAA && game.world && game.world.reconJets) {
      for (let i = 0; i < game.world.reconJets.length; i++) {
        const j = game.world.reconJets[i];
        if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
        addTgt(`jet_${i}`, "BANDIT JET", "AIR", j.gx, j.gy, j.gz, j.vx || 0, j.vy || 0, j.vz || 0, 100, 100);
      }
    }
    out.sort((a, b) => a.dist - b.dist);
    return out;
  }

  cycleNavalRadarTarget(game) {
    const boat = this.activeBoat;
    if (!boat || !boat.spec || !boat.spec.armed) return null;
    const tgts = this.collectNavalRadarTargets(boat, game);
    this.navalRadarTargets = tgts;
    if (!tgts.length) {
      this.lockedNavalTargetId = null;
      this.lockedNavalTarget = null;
      const km = (this.getNavalRadarRange(boat) / 1000).toFixed(1);
      if (game && game.ui) game.ui.toast(`📡 NAVAL RADAR: No targets within ${km}km — Manual Aim`, true);
      return null;
    }
    const curIdx = tgts.findIndex((t) => t.id === this.lockedNavalTargetId);
    if (curIdx >= tgts.length - 1) {
      this.lockedNavalTargetId = null;
      this.lockedNavalTarget = null;
      if (game && game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      if (game && game.ui) game.ui.toast("📡 NAVAL RADAR UNLOCKED — Manual Turret Aim");
      return null;
    }
    const next = tgts[curIdx + 1];
    this.lockedNavalTargetId = next.id;
    this.lockedNavalTarget = next;
    if (next.kind === "AIR" && boat.weaponGroup !== "aa" && this.getAvailableWeaponGroups(boat).includes("aa")) {
      boat.weaponGroup = "aa";
      boat.shellType = "VT";
    }
    if (game && game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
    if (game && game.ui) {
      game.ui.toast(`📡 RADAR LOCK [SHIFT]: ${next.name} • ${Math.round(next.dist)}m — FCS AUTO-TRACKING!`);
    }
    return next;
  }

  getLockedNavalTarget(boat, game) {
    if (!this.lockedNavalTargetId || !boat || !game) {
      this.lockedNavalTarget = null;
      return null;
    }
    const tgts = this.collectNavalRadarTargets(boat, game);
    this.navalRadarTargets = tgts;
    const found = tgts.find((t) => t.id === this.lockedNavalTargetId) || null;
    if (!found) this.lockedNavalTargetId = null;
    this.lockedNavalTarget = found;
    return found;
  }

  // Exact parabolic gravity-compensated + target-velocity lead Fire-Control Solution!
  computeNavalFcsSolution(boat, tgt, cal = 305) {
    if (!boat || !tgt) return null;
    const isAA = (tgt.kind === "AIR" || cal <= 105);
    const v0 = isAA ? 720 : (cal >= 380 ? 560 : (cal >= 200 ? 480 : 420));
    const g = 12.5;
    const ox = boat.gx, oy = (boat.gy || -32) + (boat.spec.deckY || 5) + 4.0, oz = boat.gz;
    const dist0 = Math.hypot(tgt.gx - ox, tgt.gz - oz);
    const tof = dist0 / Math.max(120, v0);
    const lx = tgt.gx + (tgt.vx || 0) * tof - (boat.vx || 0) * tof;
    const ly = tgt.gy + (tgt.vy || 0) * tof;
    const lz = tgt.gz + (tgt.vz || 0) * tof - (boat.vz || 0) * tof;
    const dx = lx - ox, dz = lz - oz, dy = ly - oy;
    const dH = Math.hypot(dx, dz) || 1;
    const tReal = dH / Math.max(120, v0);
    const reqVy = (dy + 0.5 * g * tReal * tReal) / Math.max(0.15, tReal);
    const maxElev = isAA ? 1.48 : 0.78;
    const elevPitch = Math.max(-0.20, Math.min(maxElev, Math.atan2(reqVy, v0)));
    const worldYaw = Math.atan2(dx, dz);
    return { worldYaw, elevPitch, dist: dH, tof: tReal };
  }

  // v32.12.2 3D-TO-2D ON-SCREEN WARSHIP RADAR SQUARES, CONTACT DIAMONDS & LOCK BRACKET!
  updateNavalRadarHUD(camera, game, planes) {
    if (!planes || !planes._ensureRadarDom || !planes._ensureRadarDom() || !camera) return;
    const boat = this.activeBoat;
    if (!boat || !boat.spec || !boat.spec.armed) {
      if (planes._radarOverlayEl) planes._radarOverlayEl.classList.add("hidden");
      return;
    }
    planes._radarOverlayEl.classList.remove("hidden");
    const tgts = this.collectNavalRadarTargets(boat, game);
    this.navalRadarTargets = tgts;
    const locked = this.lockedNavalTargetId ? (tgts.find((t) => t.id === this.lockedNavalTargetId) || null) : null;
    this.lockedNavalTarget = locked;
    if (!locked && this.lockedNavalTargetId) this.lockedNavalTargetId = null;

    const W = window.innerWidth, H = window.innerHeight;
    const vProj = this._tmpNavProj || (this._tmpNavProj = new THREE.Vector3());
    if (planes._radarLeadEl) planes._radarLeadEl.classList.add("hidden");
    const leadLine = document.getElementById("wt-lead-line");
    if (leadLine) leadLine.setAttribute("opacity", "0");

    // 1. Project up to 12 on-screen 3D contact diamonds for all nearby targets (Bastion-140 guns, ships, Yamato, aircraft!)
    const els = planes._radarContactEls || [];
    let ci = 0;
    for (let i = 0; i < tgts.length && ci < els.length; i++) {
      const t = tgts[i];
      if (locked && t.id === locked.id) continue;
      this.world.toLocal(t.gx, t.gy, t.gz, vProj);
      vProj.project(camera);
      if (vProj.z < 1.0 && Math.abs(vProj.x) <= 0.96 && Math.abs(vProj.y) <= 0.96) {
        const sx = (vProj.x * 0.5 + 0.5) * W;
        const sy = (-vProj.y * 0.5 + 0.5) * H;
        const el = els[ci++];
        el.classList.remove("hidden");
        el.classList.toggle("air-tgt", t.kind === "AIR");
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      }
    }
    for (; ci < els.length; ci++) els[ci].classList.add("hidden");

    // 2. Project the main 3D Lock-On Square (#radar-lock-box) over the [SHIFT]-locked target!
    if (locked && planes._radarBoxEl) {
      this.world.toLocal(locked.gx, locked.gy, locked.gz, vProj);
      vProj.project(camera);
      const inFront = vProj.z < 1.0;
      const onScreen = inFront && Math.abs(vProj.x) <= 0.96 && Math.abs(vProj.y) <= 0.96;
      if (onScreen) {
        const sx = (vProj.x * 0.5 + 0.5) * W;
        const sy = (-vProj.y * 0.5 + 0.5) * H;
        const slErr = boat.turretAlignErrDeg || 0;
        const onTgt = slErr <= 5;
        planes._radarBoxEl.classList.remove("hidden");
        planes._radarBoxEl.classList.toggle("locked", onTgt);
        planes._radarBoxEl.classList.toggle("air-tgt", locked.kind === "AIR");
        planes._radarBoxEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        const hpPct = Math.max(0, Math.round(((locked.hp || 100) / Math.max(1, locked.maxHp || 100)) * 100));
        const distTxt = locked.dist >= 1000 ? `${(locked.dist / 1000).toFixed(2)} km` : `${Math.round(locked.dist)} m`;
        const stTxt = onTgt ? "● FCS ON TARGET" : `SLEWING ${slErr}°`;
        const sig = `nav|${locked.id}|${distTxt}|${hpPct}|${stTxt}`;
        if (this._lastNavLockSig !== sig) {
          this._lastNavLockSig = sig;
          planes._radarBoxEl.innerHTML = `
            <div class="rlb-top">[${locked.kind}] ${locked.name}</div>
            <div class="rlb-bot">${distTxt} • ${stTxt}</div>
            <div class="rlb-hp"><i style="width:${hpPct}%"></i></div>`;
        }
        if (planes._radarOffEl) planes._radarOffEl.classList.add("hidden");
      } else {
        planes._radarBoxEl.classList.add("hidden");
        if (planes._radarOffEl) {
          let nx = vProj.x, ny = -vProj.y;
          if (!inFront) { nx = -nx; ny = -ny; }
          const ang = Math.atan2(ny, nx);
          const rx = W * 0.5 + Math.cos(ang) * (W * 0.42);
          const ry = H * 0.5 + Math.sin(ang) * (H * 0.40);
          planes._radarOffEl.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) rotate(${(ang * 180 / Math.PI + 90).toFixed(1)}deg)`;
          planes._radarOffEl.classList.remove("hidden");
        }
      }
    } else {
      if (planes._radarBoxEl) planes._radarBoxEl.classList.add("hidden");
      if (planes._radarOffEl) planes._radarOffEl.classList.add("hidden");
    }
  }

  _spawnNavalMuzzleBlast(gx, gy, gz, dx, dy, dz, cal, particles = null) {
    if (!this._navalMuzzleFlashes) this._navalMuzzleFlashes = [];
    if (!this._muzzleGeoSphere) {
      this._muzzleGeoSphere = new THREE.SphereGeometry(1.0, 10, 8);
      this._muzzleGeoRing   = new THREE.TorusGeometry(1.0, 0.24, 6, 18);
    }
    const is406 = cal >= 380;
    const isBB  = cal >= 200;
    const baseR = is406 ? 3.8 : (isBB ? 2.8 : (cal >= 100 ? 1.4 : 0.65));

    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.96, depthWrite: false });
    const core = new THREE.Mesh(this._muzzleGeoSphere, coreMat);
    core.scale.set(baseR * 1.1, baseR * 1.1, baseR * 2.2);
    this.world.toLocal(gx + dx * baseR * 0.7, gy + dy * baseR * 0.7, gz + dz * baseR * 0.7, core.position);
    core.lookAt(core.position.x + dx * 10, core.position.y + dy * 10, core.position.z + dz * 10);
    this.scene.add(core);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff8811, transparent: true, opacity: 0.88, depthWrite: false });
    const ring = new THREE.Mesh(this._muzzleGeoRing, ringMat);
    ring.scale.set(baseR * 0.8, baseR * 0.8, baseR * 0.8);
    this.world.toLocal(gx + dx * baseR * 0.4, gy + dy * baseR * 0.4, gz + dz * baseR * 0.4, ring.position);
    ring.lookAt(ring.position.x + dx * 10, ring.position.y + dy * 10, ring.position.z + dz * 10);
    this.scene.add(ring);

    this._navalMuzzleFlashes.push({
      core, ring, coreMat, ringMat,
      age: 0, maxAge: is406 ? 0.36 : (isBB ? 0.28 : 0.16), baseR
    });

    if (particles) {
      const smokeCnt = is406 ? 7 : (isBB ? 5 : 2);
      for (let k = 0; k < smokeCnt; k++) {
        const sp = is406 ? 8.5 : 5.5;
        particles.emitRGB(
          gx + dx * (2.5 + k * 2.2) + (Math.random() - 0.5) * 2.5,
          gy + 0.6 + (Math.random() - 0.5) * 1.8,
          gz + dz * (2.5 + k * 2.2) + (Math.random() - 0.5) * 2.5,
          dx * (14 + Math.random() * 12) + (Math.random() - 0.5) * sp,
          3.2 + Math.random() * 4.5,
          dz * (14 + Math.random() * 12) + (Math.random() - 0.5) * sp,
          k < 2 ? 0.95 : 0.72, k < 2 ? 0.52 : 0.68, k < 2 ? 0.18 : 0.62,
          is406 ? (4.8 + k * 0.9) : (isBB ? (3.5 + k * 0.6) : 1.6),
          0, is406 ? 3.4 : 2.2
        );
      }
    }
  }

  _fireSingleTurretSalvo(boat, gun, aimDir, shellType, game) {
    if (!boat || !gun || (boat.gunAmmo || 0) <= 0 || boat.sinking || boat.sunk) return { fired: 0, cal: 0 };
    const sp = boat.spec;
    const cal = gun.cal || (gun.isMain ? (sp.gunCal || 127) : (sp.id === "liberty" ? 76 : (sp.gunCal || 30)));
    const numBarrels = Math.max(1, gun.barrels || 1);
    const bSpread = gun.barrelSpread || 0;
    const bLen = gun.barrelLen || 3.0;
    const tracerColors = { HE: 0xffb703, AP: 0x38bdf8, VT: 0xfef08a };

    gun.recoil = 1.0;
    const lockedTgt = (boat === this.activeBoat && game) ? this.getLockedNavalTarget(boat, game) : null;
    const fcsSol = lockedTgt ? this.computeNavalFcsSolution(boat, lockedTgt, cal) : null;
    const isAAFire = (shellType === "VT" || gun.group === "aa" || cal <= 105);
    const maxElevF = isAAFire ? 1.48 : 0.78;
    const fireYaw = gun.yawPiv ? ((boat.yaw || 0) + gun.yawPiv.rotation.y) : (fcsSol ? fcsSol.worldYaw : Math.atan2(aimDir.x, aimDir.z));
    const elevPitch = fcsSol
      ? (gun.pitchPiv ? Math.max(-0.22, Math.min(maxElevF, -gun.pitchPiv.rotation.x)) : fcsSol.elevPitch)
      : (gun.pitchPiv
        ? Math.max(-0.22, Math.min(maxElevF, -gun.pitchPiv.rotation.x + (cal >= 200 ? 0.055 : (cal >= 75 ? 0.030 : 0.012))))
        : Math.max(-0.25, Math.min(maxElevF, Math.asin(Math.max(-1, Math.min(1, aimDir.y))) + (isAAFire ? 0.015 : 0.040))));
    const cosP = Math.cos(elevPitch);
    const fDirX = Math.sin(fireYaw) * cosP;
    const fDirY = Math.sin(elevPitch);
    const fDirZ = Math.cos(fireYaw) * cosP;

    const rightX = Math.cos(fireYaw), rightZ = -Math.sin(fireYaw);
    this.boatLocalToWorld(boat, gun.localPos.x, gun.localPos.y, gun.localPos.z, this._tmpV);
    const baseOx = this._tmpV.x, baseOy = this._tmpV.y + 0.5, baseOz = this._tmpV.z;

    let fired = 0;
    for (let bi = 0; bi < numBarrels; bi++) {
      if ((boat.gunAmmo || 0) <= 0) break;
      boat.gunAmmo--;
      fired++;

      const latOff = numBarrels === 3 ? (bi - 1) * bSpread : (numBarrels === 2 ? (bi === 0 ? -bSpread * 0.5 : bSpread * 0.5) : 0);
      const spread = cal >= 200 ? 0.014 : (cal >= 75 ? 0.012 : 0.022);
      const rx = fDirX + (Math.random() - 0.5) * spread;
      const ry = fDirY + (Math.random() - 0.5) * spread * 0.5;
      const rz = fDirZ + (Math.random() - 0.5) * spread;
      const rl = Math.hypot(rx, ry, rz) || 1;
      const dx = rx / rl, dy = ry / rl, dz = rz / rl;

      const ox = baseOx + rightX * latOff + dx * (bLen * 0.92);
      const oy = baseOy + dy * (bLen * 0.92);
      const oz = baseOz + rightZ * latOff + dz * (bLen * 0.92);

      const v0 = isAAFire ? 720 : (cal >= 380 ? 560 : (cal >= 200 ? 480 : 420));
      const shScale = cal >= 380 ? 2.25 : (cal >= 300 ? 1.75 : (cal >= 150 ? 1.05 : (cal >= 120 ? 0.90 : (cal >= 90 ? 0.72 : (cal >= 70 ? 0.58 : 0.40)))));
      const mesh = (KK.OrdnanceMeshFactory && KK.OrdnanceMeshFactory.createShellMesh)
        ? KK.OrdnanceMeshFactory.createShellMesh(cal, { scale: shScale, bodyColor: 0x262d36, tracerColor: tracerColors[shellType] || 0xffb703 })
        : new THREE.Mesh(this._navalShellGeo, this._navalShellMats[shellType] || this._navalShellMats.HE);
      this.world.toLocal(ox, oy, oz, mesh.position);
      mesh.lookAt(mesh.position.x + dx * 10, mesh.position.y + dy * 10, mesh.position.z + dz * 10);
      this.scene.add(mesh);

      this.activeNavalShells.push({
        mesh, fromPlayer: true, shellType, cal,
        gx: ox, gy: oy, gz: oz,
        vx: dx * v0 + (boat.vx || 0), vy: dy * v0, vz: dz * v0 + (boat.vz || 0),
        life: cal >= 380 ? 24.0 : (cal >= 200 ? 20.0 : (cal >= 75 ? 12.0 : 6.0)), smokeCd: 0
      });

      if (numBarrels === 1 || bi === 1) {
        this._spawnNavalMuzzleBlast(ox, oy, oz, dx, dy, dz, cal, game ? game.particles : null);
      }
    }
    return { fired, cal };
  }

  fireBoatWeapon(boat, aimDir, game) {
    if (!boat || !boat.spec || !boat.spec.armed || boat.sinking || boat.sunk) return false;
    if (boat.gunCd > 0) return false;
    if ((boat.gunAmmo || 0) <= 0) {
      if (game && game.ui && (!boat._emptyAmmoAt || performance.now() - boat._emptyAmmoAt > 3000)) {
        boat._emptyAmmoAt = performance.now();
        game.ui.toast("⚓ Deck gun magazines EMPTY — rearm at any Harbor!", true);
      }
      return false;
    }
    const sp = boat.spec;
    const allGuns = boat.deckGuns || [];
    if (!allGuns.length) return false;
    const activeGroup = boat.weaponGroup || this.getAvailableWeaponGroups(boat)[0] || "main";
    const guns = allGuns.filter((g) => (g.group || (g.isMain ? "main" : "secondary")) === activeGroup);
    if (!guns.length) return false;

    const shellType = activeGroup === "aa" ? "VT" : (boat.shellType || "HE");
    const grpRpm = guns[0].rpm || sp.gunRpm || 26;
    boat.gunCd = Math.max(0.11, 60.0 / Math.max(10, grpRpm));
    if (!this.activeNavalShells) this.activeNavalShells = [];
    if (!this._pendingSalvos) this._pendingSalvos = [];
    if (!this._navalShellGeo) {
      this._navalShellGeo = new THREE.SphereGeometry(0.42, 7, 6);
      this._navalShellMats = {
        HE: new THREE.MeshBasicMaterial({ color: 0xffaa22 }),
        AP: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
        VT: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
        ENEMY: new THREE.MeshBasicMaterial({ color: 0xff4d5a })
      };
    }

    const isRippleBB = (activeGroup === "main" && (guns[0].cal || 0) >= 200 && guns.length > 1);
    let firedAny = false;
    let totalBarrelsFired = 0;
    let maxCalFired = 0;
    const aimCopy = { x: aimDir.x, y: aimDir.y, z: aimDir.z };

    for (let gi = 0; gi < guns.length; gi++) {
      const gun = guns[gi];
      if (isRippleBB && gi > 0) {
        // Staggered Ripple Broadside down the 269m hull (Turret A -> +110ms Turret B -> +220ms Turret X!)
        this._pendingSalvos.push({ boat, gun, aimDir: aimCopy, shellType, delay: gi * 0.115 });
        totalBarrelsFired += (gun.barrels || 3);
        if ((gun.cal || 0) > maxCalFired) maxCalFired = gun.cal;
        firedAny = true;
      } else {
        const res = this._fireSingleTurretSalvo(boat, gun, aimCopy, shellType, game);
        if (res.fired > 0) {
          firedAny = true;
          totalBarrelsFired += res.fired;
          if (res.cal > maxCalFired) maxCalFired = res.cal;
        }
      }
    }

    if (firedAny && game) {
      if (maxCalFired >= 200) {
        const relAim = Math.atan2(aimDir.x, aimDir.z) - (boat.yaw || 0);
        const sideKick = Math.sin(relAim) * (maxCalFired >= 380 ? 0.095 : 0.065);
        this.applyWaveShock(boat, -aimDir.x * 1.6, -aimDir.z * 1.6, -sideKick, 0.015, false);
        game.camShake = Math.max(game.camShake || 0, maxCalFired >= 380 ? 0.78 : 0.52);
      }
      if (game.audio) {
        if (maxCalFired >= 200 && game.audio.playBattleshipBroadside) game.audio.playBattleshipBroadside(maxCalFired, totalBarrelsFired);
        else if (maxCalFired >= 75 && game.audio.playTank125mmBlast) game.audio.playTank125mmBlast(maxCalFired);
        else if (maxCalFired >= 75 && game.audio.playTankCannon) game.audio.playTankCannon(maxCalFired, false);
        else if (game.audio.playPlaneCannon) game.audio.playPlaneCannon(maxCalFired, false, 0, 0.9, false);
        else if (game.audio.playShilka23mm) game.audio.playShilka23mm();
      }
    }
    return firedAny;
  }

  _buildEnemyCorvetteMesh(isHeavy = false) {
    const grp = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: isHeavy ? 0x3b444e : 0x4b5563, roughness: 0.65, metalness: 0.35 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: 0.78, metalness: 0.25 });
    const redMat  = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.72, metalness: 0.2 });
    const len = isHeavy ? 46 : 32;
    const wid = isHeavy ? 8.2 : 6.0;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(wid, 3.6, len), hullMat);
    hull.position.y = 1.1; grp.add(hull);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.12, 1.3, len + 0.1), redMat);
    boot.position.y = -0.35; grp.add(boot);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(wid * 0.56, len * 0.28, 4), hullMat);
    bow.rotation.x = Math.PI * 0.5; bow.rotation.y = Math.PI * 0.25;
    bow.position.set(0, 1.25, len * 0.5 + len * 0.11); grp.add(bow);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.5, 0.22, len - 2), deckMat);
    deck.position.y = 2.95; grp.add(deck);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.68, isHeavy ? 5.2 : 3.8, len * 0.24), hullMat);
    bridge.position.set(0, 2.95 + (isHeavy ? 2.6 : 1.9), -len * 0.05); grp.add(bridge);
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.2, 4.2, 10), deckMat);
    funnel.position.set(0, 2.95 + (isHeavy ? 5.5 : 4.2), -len * 0.16); grp.add(funnel);
    // Rotating Bow Deck Turret
    const turPiv = new THREE.Group();
    turPiv.position.set(0, 3.3, len * 0.30);
    const turBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 3.2), hullMat);
    turBox.position.y = 0.7; turPiv.add(turBox);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, isHeavy ? 6.2 : 4.6, 8), deckMat);
    barrel.rotation.x = Math.PI * 0.5;
    barrel.position.set(0, 0.8, isHeavy ? 3.2 : 2.4); turPiv.add(barrel);
    grp.add(turPiv);
    return { grp, turPiv, len, wid };
  }

  summonEnemyFleet(refBoat, game) {
    if (!this.enemyBoats) this.enemyBoats = [];
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const bx = refBoat ? refBoat.gx : (game && game.vehicle ? game.vehicle.pos.x : 0);
    const bz = refBoat ? refBoat.gz : (game && game.vehicle ? game.vehicle.pos.z : 0);
    const byaw = refBoat ? (refBoat.yaw || 0) : 0;
    const specs = [
      { name: "HOSTILE CORVETTE-01", heavy: false, hp: 520, angOff: -0.45, dist: 440 },
      { name: "HOSTILE CORVETTE-02", heavy: false, hp: 520, angOff:  0.45, dist: 490 },
      { name: "HEAVY GUNBOAT KRAKEN-CLASS", heavy: true, hp: 920, angOff: 0.0, dist: 560 }
    ];
    let spawned = 0;
    for (const s of specs) {
      const ang = byaw + s.angOff;
      const gx = bx + Math.sin(ang) * s.dist;
      const gz = bz + Math.cos(ang) * s.dist;
      const built = this._buildEnemyCorvetteMesh(s.heavy);
      this.world.toLocal(gx, seaL + 0.2, gz, built.grp.position);
      this.scene.add(built.grp);
      this.enemyBoats.push({
        name: s.name, heavy: s.heavy, hp: s.hp, maxHp: s.hp,
        gx, gy: seaL + 0.2, gz, yaw: ang + Math.PI * 0.5,
        spd: s.heavy ? 9.5 : 13.5, fireCd: 2.8 + spawned * 1.4,
        mesh: built.grp, turPiv: built.turPiv, len: built.len, wid: built.wid,
        sinking: false, sinkT: 0
      });
      spawned++;
    }
    return spawned;
  }

  _updateNavalShellsAndEnemies(dt, game) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const ap = this.activeBoat;

    // 0a. Step staggered ripple battleship broadside salvos (Turret A -> +115ms Turret B -> +230ms Turret X!)
    if (this._pendingSalvos && this._pendingSalvos.length > 0) {
      for (let i = this._pendingSalvos.length - 1; i >= 0; i--) {
        const ps = this._pendingSalvos[i];
        ps.delay -= dt;
        if (ps.delay <= 0) {
          this._fireSingleTurretSalvo(ps.boat, ps.gun, ps.aimDir, ps.shellType, game);
          this._pendingSalvos.splice(i, 1);
        }
      }
    }

    // 0b. Animate 3D volumetric muzzle blast fireballs, expanding shockwave rings & deck PointLight flash!
    if (this._navalMuzzleFlashes && this._navalMuzzleFlashes.length > 0) {
      for (let i = this._navalMuzzleFlashes.length - 1; i >= 0; i--) {
        const mf = this._navalMuzzleFlashes[i];
        mf.age += dt;
        const p = Math.min(1, mf.age / mf.maxAge);
        const coreSc = mf.baseR * (1.0 + p * 2.2);
        mf.core.scale.set(coreSc, coreSc, coreSc * (2.0 - p * 0.9));
        mf.coreMat.opacity = Math.max(0, (1 - p) * (1 - p) * 0.95);
        mf.coreMat.color.setHex(p < 0.35 ? 0xfff3b0 : (p < 0.7 ? 0xff922b : 0xd9480f));
        const ringSc = mf.baseR * (0.9 + p * 3.8);
        mf.ring.scale.set(ringSc, ringSc, ringSc);
        mf.ringMat.opacity = Math.max(0, (1 - p) * 0.85);
        if (mf.flashLight) mf.flashLight.intensity = Math.max(0, (1 - p) * (1 - p) * 16.0);
        if (mf.age >= mf.maxAge) {
          this.scene.remove(mf.core);
          this.scene.remove(mf.ring);
          mf.coreMat.dispose();
          mf.ringMat.dispose();
          if (mf.flashLight) mf.flashLight.intensity = 0;
          this._navalMuzzleFlashes.splice(i, 1);
        }
      }
    }

    // 1. Step AI Hostile Naval Corvettes / Gunboats
    if (this.enemyBoats && this.enemyBoats.length > 0) {
      for (let i = this.enemyBoats.length - 1; i >= 0; i--) {
        const eb = this.enemyBoats[i];
        if (eb.sinking) {
          eb.sinkT += dt;
          eb.gy -= dt * 1.8;
          eb.mesh.rotation.z += dt * 0.22;
          eb.mesh.rotation.x += dt * 0.08;
          this.world.toLocal(eb.gx, eb.gy, eb.gz, eb.mesh.position);
          if (game && game.particles && Math.random() < dt * 12) {
            game.particles.emitRGB(eb.gx, seaL + 1.5, eb.gz, (Math.random() - 0.5) * 2, 5.5, (Math.random() - 0.5) * 2, 0.18, 0.18, 0.18, 1.4, 1.2, 1.8);
          }
          if (eb.sinkT > 8.0) {
            this.scene.remove(eb.mesh);
            this.enemyBoats.splice(i, 1);
          }
          continue;
        }
        const tx = ap ? ap.gx : (game && game.vehicle ? game.vehicle.pos.x : 0);
        const tz = ap ? ap.gz : (game && game.vehicle ? game.vehicle.pos.z : 0);
        const dx = tx - eb.gx, dz = tz - eb.gz;
        const dist = Math.hypot(dx, dz) || 1;
        // Broadside orbit at ~380m
        const toPlayerYaw = Math.atan2(dx, dz);
        const desiredYaw = dist > 460 ? toPlayerYaw : (toPlayerYaw + Math.PI * 0.48);
        let dY = desiredYaw - eb.yaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        eb.yaw += Math.max(-0.35 * dt, Math.min(0.35 * dt, dY));
        eb.gx += Math.sin(eb.yaw) * eb.spd * dt;
        eb.gz += Math.cos(eb.yaw) * eb.spd * dt;
        const wY = this.world.getWaterSurfaceY ? this.world.getWaterSurfaceY(eb.gx, eb.gz, this.wavePhase) : seaL;
        eb.gy = wY + 0.15;
        this.world.toLocal(eb.gx, eb.gy, eb.gz, eb.mesh.position);
        eb.mesh.rotation.set(0, eb.yaw, Math.sin(this.wavePhase + i) * 0.04);
        if (eb.turPiv) eb.turPiv.rotation.y = toPlayerYaw - eb.yaw;

        if (eb.hp < eb.maxHp * 0.65 && game && game.particles && Math.random() < dt * 8) {
          game.particles.emitRGB(eb.gx, eb.gy + 3.5, eb.gz, 0, 4.2, 0, 0.2, 0.2, 0.2, 1.2, 0.8, 1.5);
        }

        // Fire physical parabolic naval salvos at player vessel within 900m!
        if (ap && !ap.sinking && dist < 900) {
          eb.fireCd -= dt;
          if (eb.fireCd <= 0) {
            eb.fireCd = eb.heavy ? 4.6 : 5.8;
            if (!this.activeNavalShells) this.activeNavalShells = [];
            if (!this._navalShellGeo) {
              this._navalShellGeo = new THREE.SphereGeometry(0.42, 7, 6);
              this._navalShellMats = {
                HE: new THREE.MeshBasicMaterial({ color: 0xffaa22 }),
                AP: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
                VT: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
                ENEMY: new THREE.MeshBasicMaterial({ color: 0xff4d5a })
              };
            }
            const v0E = 260;
            const tofE = dist / v0E;
            const aimX = tx + (ap.vx || 0) * tofE * 0.55 + (Math.random() - 0.5) * 32;
            const aimZ = tz + (ap.vz || 0) * tofE * 0.55 + (Math.random() - 0.5) * 32;
            const adx = aimX - eb.gx, adz = aimZ - eb.gz;
            const dH = Math.hypot(adx, adz) || 1;
            const vyE = (0.5 * 12.5 * tofE * tofE) / Math.max(0.25, tofE);
            const msh = new THREE.Mesh(this._navalShellGeo, this._navalShellMats.ENEMY);
            this.world.toLocal(eb.gx, eb.gy + 4.5, eb.gz, msh.position);
            this.scene.add(msh);
            this.activeNavalShells.push({
              mesh: msh, fromPlayer: false, shellType: "HE", cal: eb.heavy ? 120 : 76,
              gx: eb.gx, gy: eb.gy + 4.5, gz: eb.gz,
              vx: (adx / dH) * v0E, vy: vyE, vz: (adz / dH) * v0E,
              life: 8.5, smokeCd: 0
            });
            if (game && game.particles) game.particles.emitCrashBurst(eb.gx, eb.gy + 4.8, eb.gz, 1.3, "rock", "clear");
            if (game && game.audio && game.audio.playTank125mmBlast) game.audio.playTank125mmBlast(eb.heavy ? 120 : 76, dist);
          }
        }
      }
    }

    // 2. Step Physical Parabolic Naval Shells
    if (!this.activeNavalShells || this.activeNavalShells.length === 0) return;
    for (let i = this.activeNavalShells.length - 1; i >= 0; i--) {
      const sh = this.activeNavalShells[i];
      sh.life -= dt;
      sh.vy -= 12.5 * dt;
      sh.gx += sh.vx * dt;
      sh.gy += sh.vy * dt;
      sh.gz += sh.vz * dt;
      this.world.toLocal(sh.gx, sh.gy, sh.gz, sh.mesh.position);
      sh.mesh.lookAt(sh.mesh.position.x + sh.vx, sh.mesh.position.y + sh.vy, sh.mesh.position.z + sh.vz);
      sh.smokeCd -= dt;
      if (sh.smokeCd <= 0 && game && game.particles) {
        sh.smokeCd = 0.04;
        game.particles.emitRGB(sh.gx, sh.gy, sh.gz, 0, 0.3, 0, 0.9, 0.85, 0.78, 0.55, 0, 0.85);
      }

      let exploded = (sh.life <= 0);
      let hitWater = false;

      // HE-VT Proximity Flak Airburst vs Enemy AI Patrol Jets & Bastion-140 UCAV Drones!
      if (!exploded && sh.fromPlayer && sh.shellType === "VT") {
        if (this.world && this.world.reconJets) {
          for (const j of this.world.reconJets) {
            if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
            if (Math.hypot(sh.gx - j.gx, sh.gy - j.gy, sh.gz - j.gz) < 38) {
              exploded = true;
              if (game && game.particles) game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, 2.8, "rock", "clear");
              if (game && game.planes && game.planes._destroyPatrolJet) game.planes._destroyPatrolJet(j, game, "NAVAL HE-VT FLAK");
              break;
            }
          }
        }
        if (!exploded && game && game.aiFortress && game.aiFortress.drones) {
          for (const dr of game.aiFortress.drones) {
            if (!dr || dr.dead) continue;
            if (Math.hypot(sh.gx - dr.gx, sh.gy - dr.gy, sh.gz - dr.gz) < 42) {
              exploded = true;
              if (game.particles) {
                game.particles.emitCrashBurst(sh.gx, sh.gy, sh.gz, 3.2, "rock", "clear");
                game.particles.emitRGB(sh.gx, sh.gy, sh.gz, 0, 1.5, 0, 0.14, 0.14, 0.16, 4.2, 0, 2.4);
              }
              if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.72);
              if (game.aiFortress.damageTarget) game.aiFortress.damageTarget(dr.id, sh.cal >= 90 ? 115 : 68, game, false);
              if (game.showCombatHitmarker) game.showCombatHitmarker(dr.dead ? "kill" : "crit", dr.dead ? "UCAV DRONE DESTROYED!" : "HE-VT FLAK AIRBURST!");
              break;
            }
          }
        }
      }

      // Player Naval Shell vs AI Hostile Corvettes / Gunboats!
      if (!exploded && sh.fromPlayer && this.enemyBoats && this.enemyBoats.length > 0) {
        for (const eb of this.enemyBoats) {
          if (eb.sinking) continue;
          if (Math.hypot(sh.gx - eb.gx, sh.gz - eb.gz) < (eb.len * 0.48) && sh.gy < eb.gy + 9.0 && sh.gy > seaL - 3.0) {
            exploded = true;
            const relZ = (sh.gx - eb.gx) * Math.sin(eb.yaw) + (sh.gz - eb.gz) * Math.cos(eb.yaw);
            const isCitadel = Math.abs(relZ) < eb.len * 0.22;
            const isMagDet = (sh.shellType === "AP" && isCitadel && sh.cal >= 75) || (sh.cal >= 300 && isCitadel);
            const dmg = isMagDet ? (eb.hp + 999) : (sh.cal >= 380 ? 780 : (sh.cal >= 200 ? 520 : (sh.cal >= 100 ? (sh.shellType === "AP" ? 260 : 195) : 115)));
            eb.hp -= dmg;
            const zoneLbl = isCitadel ? "CITADEL / MAGAZINES" : (relZ > 0 ? "BOW COMPARTMENT" : "STERN / BOILERS");
            const killed = eb.hp <= 0;
            if (killed) {
              eb.sinking = true;
              const cash = eb.heavy ? 5000 : 3200;
              const xp = eb.heavy ? 300 : 180;
              if (game) {
                game.money = (game.money || 0) + cash;
                if (game.progression && game.progression.addXp) game.progression.addXp(xp, `Sank ${eb.name}`);
                if (game.planes && game.planes.showCritBanner) {
                  game.planes.showCritBanner("💥 SHIP SUNK — TARGET DESTROYED", "kill", `${eb.name}${isMagDet ? " (MAGAZINE DETONATION!)" : ""}  •  +$${cash.toLocaleString()}  •  +${xp} XP`);
                }
              }
            }
            if (game && game.particles) {
              game.particles.emitCrashBurst(sh.gx, Math.max(seaL + 1.5, sh.gy), sh.gz, isMagDet ? 5.6 : (sh.cal >= 200 ? 4.4 : 2.8), "rock", "clear");
            }
            if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(isMagDet ? 1.15 : (sh.cal >= 200 ? 1.0 : 0.75));
            if (game && game.showCombatHitmarker) game.showCombatHitmarker(killed ? "kill" : "pen", isMagDet ? "MAGAZINE DETONATION!" : `${sh.cal}mm ${sh.shellType} HIT!`);
            if (game && game.showTankHitCam) {
              game.showTankHitCam({
                verdict: killed ? (isMagDet ? "MAGAZINE DETONATION" : "VESSEL SUNK") : "PENETRATION",
                isKill: killed, targetName: eb.name, zone: zoneLbl,
                penMm: sh.cal >= 380 ? 680 : (sh.cal >= 200 ? 460 : (sh.shellType === "AP" ? 210 : 55)), effMm: eb.heavy ? 85 : 40, angleDeg: 24,
                sideKey: isCitadel ? "side" : (relZ > 0 ? "front" : "rear"),
                modules: isMagDet ? ["MAGAZINE", "BOILERS", "HULL BREACH"] : (isCitadel ? ["BOILERS", "FLOODING"] : ["SUPERSTRUCTURE", "FIRE"])
              });
            }
            break;
          }
        }
      }

      // Player Naval Shell In-Flight Direct Hit vs IJN Yamato (Immortal), Kraken & Megalodon!
      if (!exploded && sh.fromPlayer && game && game.oceanCryptids && typeof game.oceanCryptids.applyWeaponHit === "function") {
        const bbDmg = sh.cal >= 380 ? (sh.shellType === "AP" ? 580 : 460) : (sh.cal >= 200 ? (sh.shellType === "AP" ? 410 : 320) : (sh.cal >= 75 ? (sh.shellType === "AP" ? 210 : 155) : 45));
        const hitOc = game.oceanCryptids.applyWeaponHit(sh.gx, sh.gy, sh.gz, bbDmg, ap ? ap.gx : sh.gx, ap ? ap.gz : sh.gz, null, game.audio, game.ui, game.network);
        if (hitOc && hitOc.hit) {
          exploded = true;
          if (game.particles) {
            game.particles.emitCrashBurst(sh.gx, Math.max(seaL + 1.5, sh.gy), sh.gz, sh.cal >= 200 ? 5.2 : 2.8, "rock", "clear");
          }
          if (game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(sh.cal >= 200 ? 1.05 : 0.75);
          if (game.showCombatHitmarker) game.showCombatHitmarker("crit", `${hitOc.name.toUpperCase()} — ${sh.cal}mm ${sh.shellType} HIT!`);
          if (game.showTankHitCam && hitOc.name === "Phantom Dreadnought") {
            const isHigh = sh.gy > seaL + 14;
            game.showTankHitCam({
              verdict: sh.cal >= 300 ? "PENETRATION (IMMORTAL HULL)" : "NON-PENETRATION",
              isKill: false, targetName: "IJN YAMATO (PHANTOM)",
              zone: isHigh ? "PAGODA SUPERSTRUCTURE" : "410mm MAIN ARMORED BELT",
              penMm: sh.cal >= 380 ? 680 : (sh.cal >= 200 ? 460 : 210),
              effMm: isHigh ? 140 : 485, angleDeg: 28,
              sideKey: isHigh ? "turret" : "side",
              modules: ["SPECTRAL ARMOR", "460mm RETALIATION"]
            });
          }
        }
      }

      // Enemy Naval Shell vs Player Ship!
      if (!exploded && !sh.fromPlayer && ap && !ap.sinking) {
        const pRad = Math.max(8, (ap.spec.len || 20) * 0.36);
        if (Math.hypot(sh.gx - ap.gx, sh.gz - ap.gz) < pRad && sh.gy < ap.gy + 12.0 && sh.gy > seaL - 3.0) {
          exploded = true;
          this.applyBoatDamage(ap, sh.cal >= 100 ? 42 : 24, { breach: 0.045, fire: 0.25, source: `HOSTILE ${sh.cal}mm SHELL` }, game);
          if (game && game.particles) game.particles.emitCrashBurst(sh.gx, Math.max(seaL + 1.2, sh.gy), sh.gz, 2.6, "rock", "clear");
          if (game && game.audio && game.audio.playArtilleryExplosion) game.audio.playArtilleryExplosion(0.75);
        }
      }

      // Sea surface / Terrain impact
      const th = this.world.getTerrainInfo(sh.gx, sh.gz, false).height;
      if (!exploded && (sh.gy <= seaL + 0.3 || sh.gy <= th + 0.3)) {
        exploded = true;
        hitWater = (th <= seaL + 0.3);
        const iy = Math.max(seaL + 0.4, th + 0.4);
        if (game && game.particles) {
          if (hitWater) {
            const isBBSh = sh.cal >= 200;
            game.particles.emitWaterSplash(sh.gx, seaL + 0.8, sh.gz, isBBSh ? 12.5 : (sh.cal >= 100 ? 6.8 : 3.8));
            game.particles.emitWaterSplash(sh.gx, seaL + (isBBSh ? 9.5 : 4.5), sh.gz, isBBSh ? 8.5 : (sh.cal >= 100 ? 4.2 : 2.2));
            if (isBBSh) game.particles.emitWaterSplash(sh.gx, seaL + 16.5, sh.gz, 5.2);
          } else {
            game.particles.emitCrashBurst(sh.gx, iy, sh.gz, sh.cal >= 200 ? 6.2 : (sh.cal >= 100 ? 3.2 : 1.6), "rock", "clear");
          }
        }
        if (sh.fromPlayer && game) {
          const bbDmg = sh.cal >= 380 ? (sh.shellType === "AP" ? 580 : 460) : (sh.cal >= 200 ? (sh.shellType === "AP" ? 410 : 320) : (sh.cal >= 75 ? (sh.shellType === "AP" ? 210 : 155) : 45));
          if (game.oceanCryptids && typeof game.oceanCryptids.applyWeaponHit === "function") {
            const hitOc = game.oceanCryptids.applyWeaponHit(sh.gx, iy, sh.gz, bbDmg, ap ? ap.gx : sh.gx, ap ? ap.gz : sh.gz, null, game.audio, game.ui, game.network);
            if (hitOc && hitOc.hit && game.showCombatHitmarker) game.showCombatHitmarker("crit", `NAVAL ${sh.cal}mm ${sh.shellType} HIT!`);
          }
          if (game.aiFortress && game.aiFortress.applyExplosionAt) {
            game.aiFortress.applyExplosionAt(sh.gx, iy, sh.gz, sh.cal >= 200 ? 42 : (sh.cal >= 75 ? 24 : 10), bbDmg * 1.2, game);
          }
        }
      }

      if (exploded) {
        this.scene.remove(sh.mesh);
        this.activeNavalShells.splice(i, 1);
      }
    }
  }

  // Called by ocean_cryptids.js, hazards.js, or applyBoatDamage when massive waves/cryptids strike a boat!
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
      if (isPiloted && input) {
        throttle = (input.throttle || 0) - (input.brake || 0);
        steer = input.steer || 0;
        boost = !!input.boost;
        if ((input.brake || 0) > 0.12 && b.cruiseOn) b.cruiseOn = false;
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
          b.sunk = true;
          b.sinking = false;
          if (this.activeBoat === b) this.activeBoat = null;
          if (b.mesh) b.mesh.visible = false;
          const g = window._kkGame;
          if (g && g.ui) g.ui.toast(`⚓ ${sp.name} HAS SUNK! Visit any Harbor to Salvage & Repair.`, true);
        }
        continue;
      }

      // Compartmental flooding, open-ramp downflooding, bilge pump & deck fire simulation!
      const comps = b.compartments || [];
      let totalFlood = 0;
      let fwdFlood = 0, aftFlood = 0;
      const pumpPower = (b.bilgePumpOn && (b.engineHp || 0) > 10) ? 0.048 : 0.0;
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
      // Smooth rudder angle + rotational angular inertia (damaged rudder reduces turning!)
      const rudMult = 0.30 + 0.70 * Math.max(0, Math.min(1, (b.rudderHp || 100) / 100));
      const baseTurnRate = sp.turnRate || (sp.amphibious ? 0.65 : (sp.id === "strela" ? 1.45 : (sp.id === "serna" ? 0.72 : 1.0)));
      const steerAuth = sp.amphibious ? 1.0 : Math.min(1.0, Math.abs(fwdSpd) / 5.0 + 0.34);
      b.rudderAngle = (b.rudderAngle || 0) + (steer - (b.rudderAngle || 0)) * Math.min(1, dt * (sp.len > 45 ? 2.4 : 5.5));
      const tgtAngVel = b.rudderAngle * baseTurnRate * rudMult * steerAuth * (fwdSpd >= -0.5 ? 1 : -1);
      b.angVel = (b.angVel || 0) + (tgtAngVel - (b.angVel || 0)) * Math.min(1, dt * (sp.len > 45 ? 1.8 : 4.8));
      b.yaw += b.angVel * dt;

      const nFwdX = Math.sin(b.yaw), nFwdZ = Math.cos(b.yaw);
      if (Math.abs(throttle) > 0.01) {
        const accel = sp.accelMs2 * weightAccelMult * (boost ? 1.26 : 1.0);
        b.vx += nFwdX * throttle * accel * dt;
        b.vz += nFwdZ * throttle * accel * dt;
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

      const drag = Math.exp(-dt * (sp.amphibious ? 0.62 : (sp.len > 60 ? 0.42 : 0.90)));
      b.vx *= drag; b.vz *= drag;
      if (!sp.amphibious) {
        const rightX = Math.cos(b.yaw), rightZ = -Math.sin(b.yaw);
        const latV = b.vx * rightX + b.vz * rightZ;
        const latKill = Math.min(1, dt * (hInt > 0.25 && !inEye ? 2.6 : 3.8));
        b.vx -= rightX * latV * latKill;
        b.vz -= rightZ * latV * latKill;
      }
      const spd = Math.hypot(b.vx, b.vz);
      const effMaxMs = maxMs + (hInt > 0.1 && !inEye ? 7.5 * hInt : 0);
      if (spd > effMaxMs) { b.vx *= effMaxMs / spd; b.vz *= effMaxMs / spd; }

      // MULTI-POINT HULL TERRAIN COLLISION (Bow, Stern, Port, Starboard + Center — stops big ships clipping islands!)
      const nextX = b.gx + b.vx * dt;
      const nextZ = b.gz + b.vz * dt;
      const tiCenter = this.world.getTerrainInfo(nextX, nextZ, false);
      let maxHullGroundH = tiCenter.height;
      if (!sp.amphibious && sp.len > 12) {
        const hl = sp.len * 0.44, hw = sp.width * 0.42;
        const fX = Math.sin(b.yaw), fZ = Math.cos(b.yaw);
        const rX = Math.cos(b.yaw), rZ = -Math.sin(b.yaw);
        const hBow  = this.world.getTerrainInfo(nextX + fX * hl, nextZ + fZ * hl, false).height;
        const hStn  = this.world.getTerrainInfo(nextX - fX * hl, nextZ - fZ * hl, false).height;
        const hPort = this.world.getTerrainInfo(nextX - rX * hw, nextZ - rZ * hw, false).height;
        const hStbd = this.world.getTerrainInfo(nextX + rX * hw, nextZ + rZ * hw, false).height;
        maxHullGroundH = Math.max(maxHullGroundH, hBow, hStn, hPort, hStbd);
      }
      b.waterDepth = Math.max(0, seaL - tiCenter.height);
      b.isBeached = maxHullGroundH >= seaL - 0.5;

      const targetCushion = b.anchored ? 0.0 : 1.0;
      b.cushionAnim += (targetCushion - b.cushionAnim) * Math.min(1, dt * 3.8);
      if (b.skirtMesh) {
        b.skirtMesh.scale.y = 0.38 + b.cushionAnim * 0.62;
      }

      const hullWaveDamp = sp.hullWaveDamp || (sp.id === "zubr" ? 0.65 : (sp.id === "serna" ? 0.78 : (sp.id === "patrol" ? 1.05 : 1.28)));
      const primaryAmp = (sp.id === "strela" ? 0.24 : 0.16) * (1.0 + roughness * 4.6 * hullWaveDamp);
      const rogueSwell = b.isBeached ? 0.0 : (
        Math.sin(this.wavePhase + b.gx * 0.032 + b.gz * 0.018) * primaryAmp +
        Math.sin(this.chopPhase * 0.85 - b.gx * 0.055 + b.gz * 0.048) * (primaryAmp * 0.42 * Math.min(1.0, roughness))
      );

      // Flooding progressively lowers freeboard!
      const floodSink = b.floodLevel * (sp.deckY * 0.68);
      const trimSink = loadRatio * (sp.amphibious ? 0.35 : 0.42) + floodSink;
      if (sp.amphibious) {
        const maxSlopeH = seaL + 22.0;
        if (tiCenter.height <= maxSlopeH) { b.gx = nextX; b.gz = nextZ; }
        else { b.vx *= -0.22; b.vz *= -0.22; }
        const cushionLift = -0.85 * (1.0 - b.cushionAnim);
        b.gy = Math.max(seaL, tiCenter.height) + 0.30 + cushionLift - trimSink + rogueSwell * 0.78 * b.cushionAnim;
      } else {
        if (maxHullGroundH < seaL + 0.45) {
          b.gx = nextX; b.gz = nextZ;
        } else {
          // Grounding impact: bounce off shoal/island and scrape keel if hitting fast!
          if (spd > 5.5 && b._groundScrapeCd <= 0) {
            b._groundScrapeCd = 2.0;
            this.applyBoatDamage(b, spd * 3.2, { breachRate: 0.04, source: "SHOAL GROUNDING" });
            if (audio && audio.playImpact) audio.playImpact(0.75);
          }
          b.vx *= -0.20; b.vz *= -0.20;
        }
        b.gy = seaL - trimSink + rogueSwell;
      }

      const lim = KK.HALF_WORLD - 400;
      b.gx = Math.max(-lim, Math.min(lim, b.gx));
      b.gz = Math.max(-lim, Math.min(lim, b.gz));
      b.speedKmh = Math.hypot(b.vx, b.vz) * 3.6;

      const targetRamp = b.deckLocked ? 0.0 : 1.0;
      b.rampAnim += (targetRamp - b.rampAnim) * Math.min(1, dt * 3.4);
      if (b.rampPivot) b.rampPivot.rotation.x = b.rampRestRotX + (b.rampOpenRotX - b.rampRestRotX) * b.rampAnim;

      // Decay wave-shock kicks (slower decay when heavily flooded -> real capsize risk!)
      const shockDecay = Math.exp(-dt * (b.floodLevel > 0.35 ? 1.2 : 2.3));
      b.shockRoll = (b.shockRoll || 0) * shockDecay;
      b.shockPitch = (b.shockPitch || 0) * shockDecay;

      const bowLift = Math.min(0.11, (b.speedKmh / 145) * 0.09);
      const wavePitchAmp = 0.025 + roughness * 0.088 * hullWaveDamp;
      const waveRollAmp = roughness * 0.165 * hullWaveDamp;
      const crossWindRoll = (!b.isBeached && (windX !== 0 || windZ !== 0))
        ? Math.max(-0.34, Math.min(0.34, (windX * Math.cos(b.yaw) - windZ * Math.sin(b.yaw)) * 0.0085 * hullWaveDamp))
        : 0;
      const floodTrimPitch = (fwdFlood - aftFlood) * 0.16;
      const floodListRoll = b.floodLevel * 0.28 * (Math.sin(b.yaw * 2.0) >= 0 ? 1 : -1);
      const wavePitch = b.isBeached ? 0 : (
        Math.sin(this.wavePhase * 1.15 + b.gz * 0.025) * wavePitchAmp +
        Math.cos(this.chopPhase * 0.72 + b.gx * 0.038) * wavePitchAmp * 0.42 - bowLift
      );
      const bankRoll = b.rudderAngle * Math.min(0.18, (b.speedKmh / 95) * 0.15) * (sp.id === "strela" ? 1.35 : 0.45);
      const stormRoll = b.isBeached ? 0 : (Math.sin(this.chopPhase * 0.92 + b.gx * 0.035) * waveRollAmp + crossWindRoll);
      const maxRollLim = (sp.capsizeRad || 1.05) + 0.25;
      const targetPitch = Math.max(-0.65, Math.min(0.65, wavePitch + floodTrimPitch + b.shockPitch));
      const targetRoll = Math.max(-maxRollLim, Math.min(maxRollLim, bankRoll + stormRoll + floodListRoll + b.shockRoll));
      b.pitch += (targetPitch - b.pitch) * Math.min(1, dt * 6.5);
      b.roll  += (targetRoll  - b.roll)  * Math.min(1, dt * 6.5);

      // Real Capsize check in extreme seas / cryptid hits!
      if (!b.isBeached && Math.abs(b.roll) > (sp.capsizeRad || 1.05)) {
        b.capsized = true;
        b.sinking = true;
        const g = window._kkGame;
        if (g && g.ui) g.ui.toast(`🌊 ${sp.name.toUpperCase()} CAPSIZED IN HEAVY SEAS!`, true);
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
          const sol = this.computeNavalFcsSolution(b, lockedTgt, repGun ? (repGun.cal || 305) : 305);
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
        if (this.boatWake) {
          const wk = this.boatWake;
          const spdF = Math.min(1.0, Math.max(0, (b.speedKmh - 5) / 55));
          if (spdF > 0.02) {
            wk.grp.visible = true;
            const bScW = Math.max(0.55, (sp.width || 5) / 5.5);
            const bScL = Math.max(0.55, (sp.len || 14) / 16.0);
            const seaLW = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
            const waterSurf = (b.gy !== undefined && isFinite(b.gy)) ? Math.max(seaLW, b.gy) : seaLW;
            this.world.toLocal(b.gx, waterSurf + 0.12, b.gz, wk.grp.position);
            wk.grp.rotation.y = b.yaw;
            const scr = dt * (0.35 + spdF * 1.45);
            wk.texL.offset.y = (wk.texL.offset.y - scr) % 1.0;
            wk.texR.offset.y = (wk.texR.offset.y - scr) % 1.0;
            wk.texC.offset.y = (wk.texC.offset.y - scr * 1.4) % 1.0;
            const lenS = bScL * (0.45 + spdF * 0.95);
            const widS = bScW * (0.65 + spdF * 0.55);
            wk.wakeL.scale.set(widS, lenS, 1);
            wk.wakeR.scale.set(widS, lenS, 1);
            wk.wakeC.scale.set(widS * 0.85, lenS * 0.85, 1);
            wk.wakeL.material.opacity = spdF * 0.65;
            wk.wakeR.material.opacity = spdF * 0.65;
            wk.wakeC.material.opacity = spdF * 0.58;
          } else {
            wk.grp.visible = false;
          }
        }
        if (b.speedKmh > 12 && Math.random() < Math.min(0.92, 0.55 + roughness * 0.30)) {
          particles.emitWaterSplash(b.gx - nFwdX * (sp.len * 0.44), b.gy + 0.3, b.gz - nFwdZ * (sp.len * 0.44), Math.min(3.2, (b.speedKmh / 48) * (1.0 + roughness * 0.55)));
        }
        if (roughness > 0.35 && Math.random() < Math.min(0.90, roughness * 0.58)) {
          const sideSign = Math.random() < 0.5 ? -1 : 1;
          const rX = Math.cos(b.yaw), rZ = -Math.sin(b.yaw);
          const bowDist = sp.len * (0.28 + Math.random() * 0.22);
          const sideDist = sp.width * (0.35 + Math.random() * 0.25) * sideSign;
          particles.emitWaterSplash(b.gx + nFwdX * bowDist + rX * sideDist, b.gy + 0.6 + roughness * 0.5, b.gz + nFwdZ * bowDist + rZ * sideDist, 1.1 + roughness * 1.4);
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
      this.scene.remove(rb.mesh);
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
          mesh: built.grp, fans: built.fans, radars: built.radars, helmWheel: built.helmWheel, helmLever: built.helmLever, skirtMesh: built.skirtMesh,
          rampPivot: built.rampPivot, rampRestRotX: built.rampRestRotX, rampOpenRotX: built.rampOpenRotX,
          navLightsGroup: built.navLightsGroup, spotCone: built.spotCone, bayChains: built.bayChains,
          gx: bData.x, gy: bData.y, gz: bData.z, yaw: bData.yaw || 0, pitch: 0, roll: 0,
          vx: bData.vx || 0, vz: bData.vz || 0, speedKmh: bData.spd || 0,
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
      rb.anchored = !!bData.anc;
      rb.deckLocked = bData.lock !== undefined ? !!bData.lock : true;
      rb.navLightsOn = bData.nav !== undefined ? !!bData.nav : true;
      rb.spotLightOn = !!bData.spot;

      rb.rampAnim += ((rb.deckLocked ? 0.0 : 1.0) - rb.rampAnim) * Math.min(1, dt * 4);
      if (rb.rampPivot) rb.rampPivot.rotation.x = rb.rampRestRotX + (rb.rampOpenRotX - rb.rampRestRotX) * rb.rampAnim;
      rb.cushionAnim += ((rb.anchored ? 0.0 : 1.0) - rb.cushionAnim) * Math.min(1, dt * 4);
      if (rb.skirtMesh) rb.skirtMesh.scale.y = 0.38 + rb.cushionAnim * 0.62;

      rb.pitch = Math.sin(this.wavePhase * 1.15 + rb.gz * 0.025) * 0.025;
      rb.roll = 0;
      this.world.toLocal(rb.gx, rb.gy, rb.gz, rb.mesh.position);
      rb.mesh.rotation.set(rb.pitch, rb.yaw, rb.roll, "YXZ");

      if (rb.navLightsGroup) rb.navLightsGroup.visible = !!rb.navLightsOn;
      if (rb.spotCone) rb.spotCone.visible = !!rb.spotLightOn;
      if (rb.fans && rb.fans.length > 0) {
        const fSpd = rb.anchored ? 1.8 : (8 + Math.min(26, rb.speedKmh * 0.3));
        for (const fn of rb.fans) fn.rotation.z += dt * fSpd;
      }
      if (rb.radars && rb.radars.length > 0) {
        for (const rd of rb.radars) rd.rotation.y += dt * 2.2;
      }
      if (rb.speedKmh > 14 && particles && Math.random() < 0.42) {
        const len = spec.len || 14;
        particles.emitWaterSplash(rb.gx - Math.sin(rb.yaw) * len * 0.44, rb.gy + 0.3, rb.gz - Math.cos(rb.yaw) * len * 0.44, 1.3);
      }
    }
    for (const pid of Array.from(this.remoteBoats.keys())) {
      if (!activeIds.has(pid)) this.removeRemoteBoat(pid);
    }
  }
};
