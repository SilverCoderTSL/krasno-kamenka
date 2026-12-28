// Auto-modularized from js/world.js
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _buildOceanAndFarIslands() {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    // v15.3.1 OPAQUE PROCEDURAL WAVE-TEXTURED OCEAN (Zero full-screen alpha-blend overdraw!)
    const ocv = document.createElement("canvas"); ocv.width = 256; ocv.height = 256;
    const octx = ocv.getContext("2d");
    octx.fillStyle = "#0b4668"; octx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) {
      for (let x = 0; x < 256; x += 16) {
        const w = Math.sin(x * 0.08 + y * 0.14) * 0.5 + 0.5;
        octx.fillStyle = w > 0.62 ? "rgba(68, 165, 206, 0.24)" : "rgba(5, 34, 54, 0.26)";
        octx.fillRect(x, y, 14, 4);
        if (w > 0.88) {
          octx.fillStyle = "rgba(215, 245, 255, 0.30)";
          octx.fillRect(x + 2, y + 1, 7, 2);
        }
      }
    }
    this._oceanTex = new THREE.CanvasTexture(ocv);
    this._oceanTex.wrapS = this._oceanTex.wrapT = THREE.RepeatWrapping;
    this._oceanTex.repeat.set(520, 520);
    const oceanMat = new THREE.MeshLambertMaterial({
      map: this._oceanTex, color: 0x16648c, emissive: 0x052032, transparent: false
    });
    this.oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(42000, 42000, 1, 1), oceanMat);
    this.oceanMesh.rotation.x = -Math.PI / 2;
    this.oceanMesh.position.set(0, seaL, 0);
    this.rootGroup.add(this.oceanMesh);

    // Far-horizon low-poly silhouettes for outer islands so you can spot them across the strait!
    this.farIslandsGroup = new THREE.Group();
    if (KK.ISLANDS) {
      for (const isl of KK.ISLANDS) {
        if (isl.id === 0) continue;
        const silCol = isl.biome === "tropical" ? 0x1e5c34
          : (isl.biome === "savanna" ? 0x8f7438
          : (isl.biome === "arctic" ? 0xbcd6e8 : 0x2c2426));
        const silMat = new THREE.MeshLambertMaterial({ color: silCol });
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.0, Math.max(45, isl.peakH * 0.85), 14), silMat);
        cone.scale.set(isl.rx * 0.72, 1.0, isl.rz * 0.72);
        cone.position.set(isl.cx, seaL + Math.max(20, isl.peakH * 0.32), isl.cz);
        this.farIslandsGroup.add(cone);
      }
    }
    this.rootGroup.add(this.farIslandsGroup);
  },

  _initAviationMacroTerrain() {
    const segs = 48;
    const span = 15000;
    const makeGeo = () => {
      const g = new THREE.PlaneGeometry(span, span, segs, segs);
      g.rotateX(-Math.PI * 0.5);
      const colors = new Float32Array(g.attributes.position.count * 3);
      g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      return g;
    };
    const geoFront = makeGeo();
    const geoBack  = makeGeo();
    const mat = new THREE.MeshLambertMaterial({
      vertexColors: true,
      polygonOffset: true,
      polygonOffsetFactor: 3,
      polygonOffsetUnits: 3
    });
    const mesh = new THREE.Mesh(geoFront, mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.receiveShadow = false;
    mesh.castShadow = false;
    this.rootGroup.add(mesh);
    this.macroTerrainMesh = mesh;
    this._macroState = {
      segs, span,
      geoFront, geoBack,
      initialized: false,
      frontCx: 1e9, frontCz: 1e9,
      backCx: 1e9, backCz: 1e9,
      buildingBack: false,
      rowCursor: 0
    };
  },

  _fillMacroTerrainRows(geo, scx, scz, rowStart, rowEnd) {
    const st = this._macroState;
    const rows = st.segs + 1;
    const pos = geo.attributes.position;
    const col = geo.attributes.color;
    const half = st.span * 0.5;
    const step = st.span / st.segs;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    for (let r = rowStart; r < rowEnd; r++) {
      const lz = -half + r * step;
      const gz = scz + lz;
      for (let c = 0; c < rows; c++) {
        const lx = -half + c * step;
        const gx = scx + lx;
        const idx = r * rows + c;
        const h = this.getBaseHeight(gx, gz);

        // Keep underwater macro vertices cleanly beneath oceanMesh (ZERO ocean Z-fighting!)
        if (h < seaL + 0.15) {
          pos.setY(idx, seaL - 8.0);
          col.setXYZ(idx, 0.08, 0.30, 0.46);
          continue;
        }

        // Depress macro skirt cleanly beneath detailed chunks near center, feathering smoothly to -2.2m outside!
        const dCenter = Math.hypot(lx, lz);
        const dropY = dCenter < 420 ? -12.0 : (dCenter < 760 ? (-12.0 + ((dCenter - 420) / 340) * 9.8) : -2.2);
        pos.setY(idx, h + dropY);

        let cr = 0.25, cg = 0.40, cb = 0.22;
        if (h < seaL + 3.8) {
          cr = 0.72; cg = 0.66; cb = 0.48;
        } else {
          const bw = this.getBiomeWeights ? this.getBiomeWeights(gx, gz) : null;
          if (bw) {
            const wT = bw.taiga || 0, wM = bw.mountains || 0, wD = bw.desert || 0, wV = bw.volcanic || 0;
            const wR = bw.rust || 0, wTr = bw.tropical || 0, wS = bw.savanna || 0, wA = bw.arctic || 0, wRad = bw.radioactive || 0;
            const sumW = wT + wM + wD + wV + wR + wTr + wS + wA + wRad;
            if (sumW > 0.05) {
              cr = (wT * 0.23 + wM * 0.56 + wD * 0.74 + wV * 0.24 + wR * 0.48 + wTr * 0.16 + wS * 0.68 + wA * 0.84 + wRad * 0.28) / sumW;
              cg = (wT * 0.37 + wM * 0.58 + wD * 0.63 + wV * 0.22 + wR * 0.33 + wTr * 0.46 + wS * 0.56 + wA * 0.89 + wRad * 0.26) / sumW;
              cb = (wT * 0.20 + wM * 0.62 + wD * 0.42 + wV * 0.24 + wR * 0.22 + wTr * 0.18 + wS * 0.28 + wA * 0.94 + wRad * 0.22) / sumW;
            }
          }
          if (h > 105) {
            const sn = Math.min(1, (h - 105) / 55);
            cr = cr * (1 - sn) + 0.88 * sn;
            cg = cg * (1 - sn) + 0.91 * sn;
            cb = cb * (1 - sn) + 0.95 * sn;
          }
        }
        col.setXYZ(idx, cr, cg, cb);
      }
    }
  },

  updateAviationMacroTerrain(playerGx, playerGz, airborne = false) {
    if (!this.macroTerrainMesh || !this._macroState) return;
    const st = this._macroState;
    if (!airborne) {
      if (this.macroTerrainMesh.visible) this.macroTerrainMesh.visible = false;
      st.buildingBack = false;
      return;
    }

    const rows = st.segs + 1;
    const snapStep = 360;
    const scx = Math.round(playerGx / snapStep) * snapStep;
    const scz = Math.round(playerGz / snapStep) * snapStep;

    // 1. Initial synchronous fill (2,401 verts, ~2ms once) -> NEVER displays a single black vertex!
    if (!st.initialized || Math.hypot(playerGx - st.frontCx, playerGz - st.frontCz) > 4200) {
      this._fillMacroTerrainRows(st.geoFront, scx, scz, 0, rows);
      st.geoFront.attributes.position.needsUpdate = true;
      st.geoFront.attributes.color.needsUpdate = true;
      st.geoFront.computeVertexNormals();
      st.frontCx = scx;
      st.frontCz = scz;
      st.initialized = true;
      st.buildingBack = false;
      this.macroTerrainMesh.geometry = st.geoFront;
      this.macroTerrainMesh.position.set(scx, 0, scz);
      this.macroTerrainMesh.visible = true;
      return;
    }

    if (!this.macroTerrainMesh.visible) this.macroTerrainMesh.visible = true;

    // 2. When player moves past 360m from current front center, silently stream new horizon into `geoBack`!
    if (!st.buildingBack && (Math.abs(playerGx - st.frontCx) > 360 || Math.abs(playerGz - st.frontCz) > 360)) {
      st.backCx = scx;
      st.backCz = scz;
      st.rowCursor = 0;
      st.buildingBack = true;
    }

    // 3. Advance `geoBack` by 12 rows/frame (<0.6ms), then swap atomically when 100% finished!
    if (st.buildingBack) {
      const nextEnd = Math.min(rows, st.rowCursor + 12);
      this._fillMacroTerrainRows(st.geoBack, st.backCx, st.backCz, st.rowCursor, nextEnd);
      st.rowCursor = nextEnd;
      if (st.rowCursor >= rows) {
        st.geoBack.attributes.position.needsUpdate = true;
        st.geoBack.attributes.color.needsUpdate = true;
        st.geoBack.computeVertexNormals();
        // Atomic front/back swap (ZERO teleport jitter, ZERO half-built bands!)
        const tmp = st.geoFront;
        st.geoFront = st.geoBack;
        st.geoBack = tmp;
        st.frontCx = st.backCx;
        st.frontCz = st.backCz;
        st.buildingBack = false;
        this.macroTerrainMesh.geometry = st.geoFront;
        this.macroTerrainMesh.position.set(st.frontCx, 0, st.frontCz);
      }
    }
  },

  _disposeChunkGroup(chunkObj) {
    if (!chunkObj || !chunkObj.group) return;
    this.rootGroup.remove(chunkObj.group);
    if (chunkObj.group.children) {
      for (let i = 0; i < chunkObj.group.children.length; i++) {
        const ch = chunkObj.group.children[i];
        if (ch && ch.isInstancedMesh && typeof ch.dispose === "function") ch.dispose();
        else if (ch && ch.userData && ch.userData.disposeGeo && ch.geometry) ch.geometry.dispose();
      }
    }
    if (chunkObj.mesh && chunkObj.mesh.geometry) {
      if (this._chunkGeoPool && this._chunkGeoPool.length < 32) {
        this._chunkGeoPool.push(chunkObj.mesh.geometry);
      } else {
        chunkObj.mesh.geometry.dispose();
      }
    }
    if (chunkObj.colliders) {
      for (const col of chunkObj.colliders) { if (col.id) this.treeMeshMap.delete(col.id); }
    }
    if (chunkObj.fences) {
      for (const fn of chunkObj.fences) { if (fn.id) this.fenceMeshMap.delete(fn.id); }
    }
  },

  _rebuildActiveChunkLists() {
    if (!this.winchTrees) this.winchTrees = []; else this.winchTrees.length = 0;
    if (!this.activeColliders) this.activeColliders = []; else this.activeColliders.length = 0;
    if (!this.activeFences) this.activeFences = []; else this.activeFences.length = 0;
    for (const chunk of this.chunks.values()) {
      for (const tr of chunk.trees) this.winchTrees.push(tr);
      for (const col of chunk.colliders) this.activeColliders.push(col);
      if (chunk.fences) { for (const fn of chunk.fences) if (!fn.broken) this.activeFences.push(fn); }
    }
  },

  _storeChunk(cx, cz, key, chunk) {
    const intKey = (cx + 32768) * 65536 + (cz + 32768);
    chunk.cx = cx;
    chunk.cz = cz;
    chunk._intKey = intKey;
    if (chunk.mesh && this._lastClutterCx !== undefined) {
      chunk.mesh.receiveShadow = !this._lastClutterAirborne && Math.abs(cx - this._lastClutterCx) <= 1 && Math.abs(cz - this._lastClutterCz) <= 1;
    }
    this.chunks.set(key, chunk);
    this._chunkIntMap.set(intKey, chunk);
  },

  cullChunksToCamera(camera) {
    if (!camera || !this.chunks || this.chunks.size === 0) return;
    if (!this._cullFrustum) {
      this._cullFrustum = new THREE.Frustum();
      this._cullProjMat = new THREE.Matrix4();
      this._cullSphere = new THREE.Sphere();
    }
    camera.updateMatrixWorld();
    this._cullProjMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this._cullFrustum.setFromProjectionMatrix(this._cullProjMat);
    const ox = this.originX || 0;
    const oz = this.originZ || 0;
    const pcx = this._lastClutterCx;
    const pcz = this._lastClutterCz;
    const sph = this._cullSphere;
    const fr = this._cullFrustum;
    for (const ch of this.chunks.values()) {
      if (!ch || !ch.group) continue;
      if (pcx !== undefined && Math.abs(ch.cx - pcx) <= 1 && Math.abs(ch.cz - pcz) <= 1) {
        ch.group.visible = true;
        continue;
      }
      sph.center.set(ch.group.position.x - ox, ch._cullMidY || 0, ch.group.position.z - oz);
      sph.radius = ch._cullRad || 235;
      ch.group.visible = fr.intersectsSphere(sph);
    }
  },

  _removeChunk(key, chunk) {
    this.chunks.delete(key);
    if (chunk && chunk._intKey !== undefined) {
      this._chunkIntMap.delete(chunk._intKey);
    }
  },

  _invalidateChunksNear(gx, gz, padRadius = 40) {
    const minCx = Math.floor((gx - padRadius) / KK.CHUNK_SIZE);
    const maxCx = Math.floor((gx + padRadius) / KK.CHUNK_SIZE);
    const minCz = Math.floor((gz - padRadius) / KK.CHUNK_SIZE);
    const maxCz = Math.floor((gz + padRadius) / KK.CHUNK_SIZE);
    let rebuiltAny = false;
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = `${cx},${cz}`;
        const old = this.chunks.get(key);
        if (old) {
          // Dispose old chunk & IMMEDIATELY rebuild in-place so terrain NEVER disappears!
          this._disposeChunkGroup(old);
          this._removeChunk(key, old);
          this._storeChunk(cx, cz, key, this._createChunk(cx, cz));
          rebuiltAny = true;
        }
      }
    }
    if (rebuiltAny) this._rebuildActiveChunkLists();
  },

  setSecretCampPad(campKey, gx, gz) {
    let sum = this._computeNaturalGroundHeight(gx, gz) * 2.0, wt = 2.0;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      sum += this._computeNaturalGroundHeight(gx + Math.cos(a) * 38, gz + Math.sin(a) * 38);
      wt += 1.0;
    }
    let avgH = sum / wt;
    const rc = this.getRiverChannel(gx, gz);
    if (rc.seg && rc.dist < 140) avgH = Math.max(avgH, rc.waterY + 2.8);
    const pad = { x: gx, z: gz, baseH: avgH, radius: 42 };
    this.secretPads[campKey] = pad;
    if (campKey === "t72") this.milCampPad = pad;
    this._invalidateChunksNear(gx, gz, 85);
  },

  setMilCampLocation(gx, gz) { this.setSecretCampPad("t72", gx, gz); },

  _rebuildCraterBuckets() {
    const b = new Map();
    const cs = KK.CHUNK_SIZE || 180;
    for (let i = 0; i < this.craters.length; i++) {
      const c = this.craters[i];
      const pad = c.r * 1.45;
      const minCx = Math.floor((c.x - pad) / cs);
      const maxCx = Math.floor((c.x + pad) / cs);
      const minCz = Math.floor((c.z - pad) / cs);
      const maxCz = Math.floor((c.z + pad) / cs);
      for (let cx = minCx; cx <= maxCx; cx++) {
        for (let cz = minCz; cz <= maxCz; cz++) {
          const k = (cx + 32768) * 65536 + (cz + 32768);
          let arr = b.get(k);
          if (!arr) { arr = []; b.set(k, arr); }
          arr.push(c);
        }
      }
    }
    this._craterBuckets = b;
  },

  addCrater(gx, gz, radius = 6.0, depth = 1.8) {
    // Don't carve inside town garages/docks or bridges
    for (const tw of KK.TOWNS) if (Math.hypot(gx - tw.x, gz - tw.z) < 95) return false;
    for (const br of KK.BRIDGES) if (Math.hypot(gx - br.x, gz - br.z) < 42) return false;
    const c = { x: gx, z: gz, r: radius, d: depth };
    this.craters.push(c);
    if (this.craters.length > 160) {
      this.craters.shift();
      this._rebuildCraterBuckets();
    } else if (this._craterBuckets) {
      const cs = KK.CHUNK_SIZE || 180;
      const pad = c.r * 1.45;
      const minCx = Math.floor((c.x - pad) / cs);
      const maxCx = Math.floor((c.x + pad) / cs);
      const minCz = Math.floor((c.z - pad) / cs);
      const maxCz = Math.floor((c.z + pad) / cs);
      for (let cx = minCx; cx <= maxCx; cx++) {
        for (let cz = minCz; cz <= maxCz; cz++) {
          const k = (cx + 32768) * 65536 + (cz + 32768);
          let arr = this._craterBuckets.get(k);
          if (!arr) { arr = []; this._craterBuckets.set(k, arr); }
          arr.push(c);
        }
      }
    } else {
      this._rebuildCraterBuckets();
    }
    this._invalidateChunksNear(gx, gz, radius + 12);
    return true;
  },

  _getCraterOffsetInto(gx, gz, out) {
    let off = 0, scorch = 0;
    if (!this.craters || this.craters.length === 0) {
      out.off = 0; out.scorch = 0;
      return out;
    }
    if (!this._craterBuckets) this._rebuildCraterBuckets();
    const cs = KK.CHUNK_SIZE || 180;
    const k = (Math.floor(gx / cs) + 32768) * 65536 + (Math.floor(gz / cs) + 32768);
    const list = this._craterBuckets.get(k);
    if (!list) {
      out.off = 0; out.scorch = 0;
      return out;
    }
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const dx = gx - c.x, dz = gz - c.z;
      const lim = c.r * 1.42;
      if (dx > lim || dx < -lim || dz > lim || dz < -lim) continue;
      const dist = Math.hypot(dx, dz);
      if (dist < c.r) {
        const u = dist / c.r;
        // Deep parabolic blast bowl!
        off -= c.d * (1.0 - u * u);
        scorch = Math.max(scorch, 1.0 - u * 0.75);
      } else if (dist < lim) {
        // Raised dirt ejecta rim berm!
        const u = (dist - c.r) / (c.r * 0.42);
        off += c.d * 0.24 * Math.sin(u * Math.PI);
        scorch = Math.max(scorch, (1.0 - u) * 0.35);
      }
    }
    out.off = off; out.scorch = scorch;
    return out;
  },

  getCraterOffset(gx, gz) {
    return this._getCraterOffsetInto(gx, gz, { off: 0, scorch: 0 });
  },

  updateChunks(playerGx, playerGz, force = false, velX = 0, velZ = 0, airborne = false) {
    // Gentle velocity look-ahead (+90m max) while ALWAYS locking the 3×3 chunks under the player!
    const rawCx = Math.floor(playerGx / KK.CHUNK_SIZE);
    const rawCz = Math.floor(playerGz / KK.CHUNK_SIZE);
    const spd = Math.hypot(velX || 0, velZ || 0);
    const lookT = spd > 24 ? 1.1 : 0;
    const leadX = Math.max(-90, Math.min(90, (velX || 0) * lookT));
    const leadZ = Math.max(-90, Math.min(90, (velZ || 0) * lookT));
    const pcx = Math.floor((playerGx + leadX) / KK.CHUNK_SIZE);
    const pcz = Math.floor((playerGz + leadZ) / KK.CHUNK_SIZE);

    if (this.oceanMesh) {
      this.oceanMesh.position.set(playerGx, KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0, playerGz);
      if (this._oceanTex) {
        const rep = 520 / 42000;
        const tWave = performance.now() * 0.00008;
        this._oceanTex.offset.set(playerGx * rep + tWave, -playerGz * rep + tWave * 0.6);
      }
    }
    if (this.farIslandsGroup && KK.ISLANDS) {
      let cIdx = 0;
      for (const isl of KK.ISLANDS) {
        if (isl.id === 0) continue;
        const m = this.farIslandsGroup.children[cIdx++];
        if (m) m.visible = (Math.hypot(playerGx - isl.cx, playerGz - isl.cz) > Math.max(isl.rx, isl.rz) * 1.12);
      }
    }

    this._updateWorldCullGroups(playerGx, playerGz, force, airborne);
    this.updateAviationMacroTerrain(playerGx, playerGz, airborne);
    if (force || pcx !== this._lastClutterCx || pcz !== this._lastClutterCz || this._lastClutterAirborne !== !!airborne) {
      this._lastClutterAirborne = !!airborne;
      this._lastClutterCx = pcx;
      this._lastClutterCz = pcz;
      for (const ch of this.chunks.values()) {
        if (!ch || !ch.group) continue;
        const nearPlayer = !airborne && Math.abs(ch.cx - pcx) <= 1 && Math.abs(ch.cz - pcz) <= 1;
        if (ch.mesh) ch.mesh.receiveShadow = nearPlayer;
        const chld = ch.group.children;
        for (let ci = 0; ci < chld.length; ci++) {
          if (chld[ci].userData && chld[ci].userData._isClutter) chld[ci].visible = nearPlayer;
        }
      }
    }

    let listDirty = false;
    if (force || pcx !== this._lastCcx || pcz !== this._lastCcz) {
      this._lastCcx = pcx; this._lastCcz = pcz;
      const needed = new Set(), R = KK.CHUNK_RADIUS;
      const missing = [];
      const dirX = spd > 1 ? (velX / spd) : 0;
      const dirZ = spd > 1 ? (velZ / spd) : 0;

      // Always protect the 3×3 chunks directly around the player so ground NEVER vanishes underfoot!
      for (let ax = -1; ax <= 1; ax++) {
        for (let az = -1; az <= 1; az++) {
          needed.add((rawCx + ax) + "," + (rawCz + az));
        }
      }
      // If the chunk directly under the player is missing on the ground, build it immediately;
      // when airborne, macro terrain covers the view so let the 2.5ms incremental queue stream smoothly without frame spikes!
      const underKey = rawCx + "," + rawCz;
      if (!airborne && !this.chunks.has(underKey)) {
        this._storeChunk(rawCx, rawCz, underKey, this._createChunk(rawCx, rawCz));
        listDirty = true;
      }
      for (let dx = -R; dx <= R; dx++) {
        for (let dz = -R; dz <= R; dz++) {
          const cx = pcx + dx, cz = pcz + dz, key = cx + "," + cz;
          needed.add(key);
          if (!this.chunks.has(key)) {
            if (force) {
              this._storeChunk(cx, cz, key, this._createChunk(cx, cz));
              listDirty = true;
            } else {
              // Priority: closest chunks + chunks directly ahead of travel direction build FIRST!
              const cMidX = (cx + 0.5) * KK.CHUNK_SIZE - playerGx;
              const cMidZ = (cz + 0.5) * KK.CHUNK_SIZE - playerGz;
              const dist = Math.hypot(cMidX, cMidZ);
              const aheadDot = (cMidX * dirX + cMidZ * dirZ) / (dist || 1);
              const prio = dist - aheadDot * 140;
              missing.push({ cx, cz, key, prio });
            }
          }
        }
      }
      this._chunkNeeded = needed;
      if (!force && missing.length > 0) {
        missing.sort((a, b) => a.prio - b.prio);
        this._chunkQueue = missing;
      } else if (force) {
        this._chunkQueue = [];
      }

      // Unload out-of-range chunks safely (pooling PlaneGeometry & guarding pure-ocean null mesh!)
      for (const [key, chunk] of this.chunks.entries()) {
        if (!needed.has(key)) {
          this._disposeChunkGroup(chunk);
          this._removeChunk(key, chunk);
          listDirty = true;
        }
      }
    }

    // v15.3.5 MICRO-SLICED INCREMENTAL CHUNK STREAMING (< 2.5ms/frame -> ZERO 60->35 FPS stutters!)
    if (!force) {
      const t0 = performance.now();
      // 1. If no chunk is currently mid-build, pop the next needed chunk from the priority queue
      while (!this._activeChunkBuild && this._chunkQueue && this._chunkQueue.length > 0) {
        const item = this._chunkQueue.shift();
        if (!this._chunkNeeded.has(item.key) || this.chunks.has(item.key)) continue;
        const size = KK.CHUNK_SIZE;
        if (this._isPureDeepOceanChunk(item.cx * size, item.cz * size, size)) {
          this._storeChunk(item.cx, item.cz, item.key, this._createChunk(item.cx, item.cz));
          listDirty = true;
          if (performance.now() - t0 > 2.0) break;
        } else {
          this._activeChunkBuild = this._beginChunkBuild(item.cx, item.cz, item.key);
        }
      }
      // 2. Advance the active chunk build by ~520 vertices (within 2.6ms frame budget!)
      if (this._activeChunkBuild) {
        if (!this._chunkNeeded.has(this._activeChunkBuild.key) || this.chunks.has(this._activeChunkBuild.key)) {
          // Player moved past before completion — recycle or dispose geometry cleanly!
          if (this._activeChunkBuild.geo) {
            if (this._chunkGeoPool && this._chunkGeoPool.length < 32) {
              this._chunkGeoPool.push(this._activeChunkBuild.geo);
            } else {
              this._activeChunkBuild.geo.dispose();
            }
          }
          this._activeChunkBuild = null;
        } else {
          const doneChunk = this._stepChunkBuild(this._activeChunkBuild, t0, 3.2);
          if (doneChunk) {
            this._storeChunk(this._activeChunkBuild.cx, this._activeChunkBuild.cz, this._activeChunkBuild.key, doneChunk);
            this._activeChunkBuild = null;
            listDirty = true;
          }
        }
      }
    }

    if (listDirty) {
      this._rebuildActiveChunkLists();
    }
  },

  _isPureDeepOceanChunk(startX, startZ, size) {
    if (!KK.ISLANDS) return false;
    const midX = startX + size * 0.5, midZ = startZ + size * 0.5;
    const pad = size * 0.95 + 240;
    for (let i = 0; i < KK.ISLANDS.length; i++) {
      const isl = KK.ISLANDS[i];
      const nx = (midX - isl.cx) / (isl.rx * 1.15 + pad);
      const nz = (midZ - isl.cz) / (isl.rz * 1.15 + pad);
      if (nx * nx + nz * nz < 1.0) return false;
    }
    return true;
  },

  _filterChunkRoads(startX, startZ, size) {
    const pad = 42;
    const minX = startX - pad, maxX = startX + size + pad;
    const minZ = startZ - pad, maxZ = startZ + size + pad;
    const list = [];
    if (this._roadGrid) {
      const cell = this._roadGridCell;
      const stamp = ++this._rQueryStamp;
      const ix0 = Math.floor(minX / cell), ix1 = Math.floor(maxX / cell);
      const iz0 = Math.floor(minZ / cell), iz1 = Math.floor(maxZ / cell);
      for (let ix = ix0; ix <= ix1; ix++) {
        const kx = (ix + 32768) * 65536;
        for (let iz = iz0; iz <= iz1; iz++) {
          const bucket = this._roadGrid.get(kx + (iz + 32768));
          if (!bucket) continue;
          for (let i = 0; i < bucket.length; i++) {
            const s = bucket[i];
            if (s._qStamp === stamp) continue;
            s._qStamp = stamp;
            if (s.maxX < minX || s.minX > maxX || s.maxZ < minZ || s.minZ > maxZ) continue;
            list.push(s);
          }
        }
      }
      return list;
    }
    for (let i = 0; i < this.roadSegments.length; i++) {
      const s = this.roadSegments[i];
      if (s.maxX < minX || s.minX > maxX || s.maxZ < minZ || s.minZ > maxZ) continue;
      list.push(s);
    }
    return list;
  },

  _colorChunkVertex(gx, gz, info, col) {
    const b = info.b || this.getBiomeWeights(gx, gz);
    if (info.surface === "race_tarmac") col.setRGB(0.14, 0.15, 0.18);
    else if (info.surface === "tarmac_line") col.setRGB(0.92, 0.94, 0.96);
    else if (info.surface === "kerb") {
      const stripe = (Math.floor((gx + gz) * 0.22) % 2 === 0);
      if (stripe) col.setRGB(0.86, 0.14, 0.16); else col.setRGB(0.94, 0.94, 0.94);
    } else if (info.surface === "bad_road") {
      const wear = this.hash2(Math.floor(gx * 0.5), Math.floor(gz * 0.5)) * 0.10;
      col.setRGB(0.28 + wear, 0.21 + wear * 0.7, 0.14 + wear * 0.4);
    } else if (info.potholeDepth > 0.04) col.setRGB(0.16, 0.13, 0.10);
    else if (info.surface === "pavement" || info.surface === "sidewalk") {
      const gxM = ((gx % 8) + 8) % 8;
      const gzM = ((gz % 8) + 8) % 8;
      const seam = (gxM < 0.45 || gzM < 0.45) ? -0.055 : 0.0;
      const n = (this.hash2(Math.floor(gx * 0.25), Math.floor(gz * 0.25)) - 0.5) * 0.04;
      if ((b.savanna || 0) > 0.35) {
        col.setRGB(0.68 + n + seam, 0.66 + n + seam, 0.62 + n + seam);
      } else if ((b.tropical || 0) > 0.35) {
        col.setRGB(0.56 + n + seam, 0.53 + n + seam, 0.47 + n + seam);
      } else if ((b.arctic || 0) > 0.35 || b.mountains > 0.45) {
        col.setRGB(0.60 + n + seam, 0.63 + n + seam, 0.67 + n + seam);
      } else if (b.desert > 0.45) {
        col.setRGB(0.66 + n + seam, 0.59 + n + seam, 0.48 + n + seam);
      } else {
        col.setRGB(0.50 + n + seam, 0.51 + n + seam, 0.52 + n + seam);
      }
    } else if (info.surface === "asphalt") {
      const wear = this.hash2(Math.floor(gx * 0.5), Math.floor(gz * 0.5)) * 0.05;
      col.setRGB(0.22 + wear, 0.22 + wear, 0.24 + wear);
    } else if (info.surface === "shale") col.setRGB(0.39, 0.36, 0.33);
    else if (info.surface === "gravel") {
      const fdCol = this._getRiverFordInfoInto(gx, gz, this._fordOut);
      if (fdCol.blend > 0.16) {
        // Distinct pale sunlit cobble/gravel shoal so players clearly spot ford entry & exit ramps!
        const spk = (this.hash2(Math.floor(gx * 0.7), Math.floor(gz * 0.7)) - 0.5) * 0.08;
        const fb = Math.min(1.0, fdCol.blend * 1.35);
        col.setRGB(
          0.45 * (1 - fb) + (0.68 + spk) * fb,
          0.42 * (1 - fb) + (0.64 + spk) * fb,
          0.36 * (1 - fb) + (0.54 + spk) * fb
        );
      } else {
        col.setRGB(0.45, 0.42, 0.36);
      }
    } else if (info.surface === "mud") col.setRGB(0.24, 0.17, 0.11);
    else if (info.surface === "volcanic") {
      const vein = Math.abs(Math.sin(gx * 0.032 + Math.cos(gz * 0.028) * 2.5));
      if (vein < 0.07) col.setRGB(0.95, 0.28, 0.04);
      else {
        const vv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.05;
        col.setRGB(0.15 + vv, 0.13 + vv, 0.14 + vv);
      }
    } else if (info.surface === "sand") {
      const sv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.07;
      col.setRGB(0.76 + sv, 0.54 + sv, 0.30 + sv);
    } else if (info.surface === "rock" || info.height > 175) {
      if (info.height > 260) col.setRGB(0.86, 0.90, 0.94);
      else col.setRGB(0.38, 0.38, 0.40);
    } else if (KK.FAT_APE_FARM && Math.hypot(gx - KK.FAT_APE_FARM.x, gz - KK.FAT_APE_FARM.z) < KK.FAT_APE_FARM.radius) {
      const v = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.05;
      col.setRGB(0.24 + v, 0.48 + v, 0.18 + v);
    } else {
      let inPaddyCol = false;
      if (KK.TROPIKA_PADDYFIELDS && gx > 58000 && gz > 52000) {
        for (let pi = 0; pi < KK.TROPIKA_PADDYFIELDS.length; pi++) {
          const pf = KK.TROPIKA_PADDYFIELDS[pi];
          const hw = (pf.width || 165) * 0.5, hd = (pf.depth || 135) * 0.5;
          const dx = gx - pf.x, dz = gz - pf.z;
          if (Math.abs(dx) > hw + 38 || Math.abs(dz) > hd + 38) continue;
          const c = Math.cos(pf.yaw || 0), s = Math.sin(pf.yaw || 0);
          const lx = dx * c - dz * s;
          const lz = dx * s + dz * c;
          const ex = Math.max(0, Math.abs(lx) - hw);
          const ez = Math.max(0, Math.abs(lz) - hd);
          const edgeD = Math.hypot(ex, ez);
          if (edgeD < 26) {
            const u = edgeD <= 0 ? 1.0 : Math.max(0, 1.0 - edgeD / 26);
            const blend = u * u * (3 - 2 * u);
            const tiers = (pf._stepData && pf._stepData.tiers) ? pf._stepData.tiers : (pf.tiers || 5);
            const tierD = (pf._stepData && pf._stepData.tierD) ? pf._stepData.tierD : ((pf.depth || 135) / tiers);
            const tz = (lz + hd) / tierD;
            const tIdx = Math.max(0, Math.min(tiers - 1, Math.floor(tz)));
            const frac = tz - Math.floor(tz);
            const isBund = (edgeD <= 1.5) && (frac < 0.09 || frac > 0.91 || Math.abs(lx) > hw - 2.6);
            const nv = (this.hash2(Math.floor(gx * 0.5), Math.floor(gz * 0.5)) - 0.5) * 0.04;
            // Special vibrant Balinese/Tropikan emerald-chartreuse paddy green vs warm wet earthen bunds!
            const tr = isBund ? (0.31 + nv * 0.6) : ((tIdx % 2 === 0 ? 0.22 : 0.30) + nv);
            const tg = isBund ? (0.27 + nv * 0.5) : ((tIdx % 2 === 0 ? 0.60 : 0.65) + nv);
            const tb = isBund ? (0.14 + nv * 0.4) : ((tIdx % 2 === 0 ? 0.16 : 0.14) + nv * 0.5);
            const baseR = 0.11 + nv * 0.5, baseG = 0.44 + nv, baseB = 0.15 + nv * 0.5;
            col.setRGB(baseR * (1 - blend) + tr * blend, baseG * (1 - blend) + tg * blend, baseB * (1 - blend) + tb * blend);
            inPaddyCol = true;
            break;
          }
        }
      }
      if (inPaddyCol) {
        // Vibrant sawah green applied above
      } else if ((b.radioactive || 0) > 0.35) {
        const rv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.05;
        col.setRGB(0.24 + rv, 0.28 + rv, 0.16 + rv);
      } else if (info.surface === "snow" || (b.arctic || 0) > 0.42) {
        const sv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.04;
        col.setRGB(0.84 + sv, 0.90 + sv, 0.96 + sv);
      } else if ((b.tropical || 0) > 0.35) {
        const tv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.06;
        col.setRGB(0.11 + tv * 0.5, 0.44 + tv, 0.15 + tv * 0.5);
      } else if ((b.savanna || 0) > 0.35) {
        const sv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.06;
        col.setRGB(0.68 + sv, 0.56 + sv * 0.8, 0.22 + sv * 0.4);
      } else {
        const gv = (this.hash2(Math.floor(gx), Math.floor(gz)) - 0.5) * 0.05;
        col.setRGB(0.24 + b.rust * 0.12 + gv, 0.32 + b.taiga * 0.05 + gv, 0.18 + gv);
      }
    }
    // Lush British Motorsport Green manicured turf across Silverstone airfield complex & perimeter!
    if (KK.SMOOTH_TARMAC_ZONES && info.surface !== "race_tarmac" && info.surface !== "tarmac_line" && info.surface !== "kerb" && info.surface !== "asphalt" && info.surface !== "pavement" && info.surface !== "sidewalk") {
      for (let zi = 0; zi < KK.SMOOTH_TARMAC_ZONES.length; zi++) {
        const tz = KK.SMOOTH_TARMAC_ZONES[zi];
        if (!tz || !tz.isAirfieldComplex) continue;
        const dx = gx - tz.cx, dz = gz - tz.cz;
        const maxBound = Math.max(tz.rx, tz.rz) * 1.45;
        if (Math.abs(dx) > maxBound || Math.abs(dz) > maxBound) continue;
        const airR = Math.hypot(dx / (tz.rx * 1.12), dz / (tz.rz * 1.12));
        if (airR < 1.24) {
          const u = airR <= 1.0 ? 1.0 : Math.max(0, 1.0 - (airR - 1.0) / 0.24);
          const gb = u * u * (3 - 2 * u);
          const stripe = Math.sin(dx * 0.085) * 0.022;
          const n = (this.hash2(Math.floor(gx * 0.35), Math.floor(gz * 0.35)) - 0.5) * 0.045;
          const gr = 0.17 + stripe + n;
          const gg = 0.47 + stripe * 1.35 + n;
          const gbl = 0.14 + n * 0.55;
          col.r = col.r * (1 - gb) + gr * gb;
          col.g = col.g * (1 - gb) + gg * gb;
          col.b = col.b * (1 - gb) + gbl * gb;
          break;
        }
      }
    }
    if (this.craters.length > 0) {
      const cr = this._getCraterOffsetInto(gx, gz, this._craterOut);
      if (cr.scorch > 0.05) {
        col.r *= (1 - cr.scorch * 0.78);
        col.g *= (1 - cr.scorch * 0.82);
        col.b *= (1 - cr.scorch * 0.85);
      }
    }
  },

  _beginChunkBuild(cx, cz, key) {
    const size = KK.CHUNK_SIZE, segs = KK.CHUNK_SEGMENTS;
    const startX = cx * size, startZ = cz * size;
    let geo = (this._chunkGeoPool && this._chunkGeoPool.length > 0) ? this._chunkGeoPool.pop() : null;
    if (!geo) {
      geo = new THREE.PlaneGeometry(size, size, segs, segs);
      geo.rotateX(-Math.PI / 2);
    }
    const pos = geo.attributes.position;
    const count = pos.count;
    const heights = new Float32Array(count);
    const surfaceCodes = new Uint8Array(count);
    const mudDepths = new Uint8Array(count);
    const potholeDepths = new Uint8Array(count);
    const existingCol = geo.attributes.color;
    const colors = (existingCol && existingCol.array && existingCol.array.length === count * 3)
      ? existingCol.array
      : new Float32Array(count * 3);
    return {
      cx, cz, key, size, startX, startZ, geo, pos, heights, colors,
      surfaceCodes, mudDepths, potholeDepths,
      waterSurfaceYs: null, hasMud: false, hasPotholes: false,
      roadSubset: this._filterChunkRoads(startX, startZ, size),
      vIdx: 0, col: new THREE.Color()
    };
  },

  _stepChunkBuild(job, t0, budgetMs = 2.6) {
    this._activeRoadSegs = job.roadSubset;
    this._inChunkBuild = true;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const pos = job.pos, heights = job.heights, colors = job.colors, col = job.col;
    const surfaceCodes = job.surfaceCodes, mudDepths = job.mudDepths, potholeDepths = job.potholeDepths;
    const halfX = job.startX + job.size * 0.5, halfZ = job.startZ + job.size * 0.5;
    const total = pos.count;
    let i = job.vIdx;
    const batchEnd = Math.min(total, i + 740);
    while (i < batchEnd) {
      const gx = halfX + pos.getX(i);
      const gz = halfZ + pos.getZ(i);
      const info = this.getTerrainInfo(gx, gz, false);
      pos.setY(i, info.height);
      heights[i] = info.height;
      const sc = KK_SURFACE_TO_CODE[info.surface];
      surfaceCodes[i] = sc !== undefined ? sc : 0;
      if (info.mudDepth > 0.005) {
        job.hasMud = true;
        mudDepths[i] = Math.min(255, Math.round(info.mudDepth * 100));
      }
      if (info.potholeDepth > 0.002) {
        job.hasPotholes = true;
        potholeDepths[i] = Math.min(255, Math.round(info.potholeDepth * 200));
      }
      if (info.waterSurfaceY > -5000 && info.waterSurfaceY > seaL + 0.01) {
        if (!job.waterSurfaceYs) {
          job.waterSurfaceYs = new Float32Array(total);
          job.waterSurfaceYs.fill(-9999);
        }
        job.waterSurfaceYs[i] = info.waterSurfaceY;
      }
      this._colorChunkVertex(gx, gz, info, col);
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
      i++;
      if ((i & 63) === 0 && (performance.now() - t0) > budgetMs) break;
    }
    job.vIdx = i;
    this._activeRoadSegs = null;
    this._inChunkBuild = false;
    if (i < total) return null; // Continue next frame!

    // Finalize mesh + instanced props in one quick pass
    if (job.geo.attributes.color && job.geo.attributes.color.array === colors) {
      job.geo.attributes.color.needsUpdate = true;
    } else {
      job.geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    }
    pos.needsUpdate = true;
    job.geo.computeVertexNormals();
    job.geo.computeBoundingSphere();
    job.geo.computeBoundingBox();
    return this._finalizeChunkFromGeo(job.cx, job.cz, job.geo, heights, job.roadSubset, job);
  },

  _createChunk(cx, cz) {
    const size = KK.CHUNK_SIZE, segs = KK.CHUNK_SEGMENTS;
    const startX = cx * size, startZ = cz * size;
    if (this._isPureDeepOceanChunk(startX, startZ, size)) {
      const group = new THREE.Group();
      group.position.set(startX + size * 0.5, 0, startZ + size * 0.5);
    group.updateMatrix();
    group.matrixAutoUpdate = false;
      this.rootGroup.add(group);
      return { group, mesh: null, heights: null, trees: [], colliders: [], fences: [], isPureOcean: true };
    }
    const job = this._beginChunkBuild(cx, cz, cx + "," + cz);
    this._activeRoadSegs = job.roadSubset;
    this._inChunkBuild = true;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const pos = job.pos, heights = job.heights, colors = job.colors, col = job.col;
    const surfaceCodes = job.surfaceCodes, mudDepths = job.mudDepths, potholeDepths = job.potholeDepths;
    const total = pos.count;
    const halfX = startX + size * 0.5, halfZ = startZ + size * 0.5;
    for (let i = 0; i < total; i++) {
      const gx = halfX + pos.getX(i);
      const gz = halfZ + pos.getZ(i);
      const info = this.getTerrainInfo(gx, gz, false);
      pos.setY(i, info.height);
      heights[i] = info.height;
      const sc = KK_SURFACE_TO_CODE[info.surface];
      surfaceCodes[i] = sc !== undefined ? sc : 0;
      if (info.mudDepth > 0.005) {
        job.hasMud = true;
        mudDepths[i] = Math.min(255, Math.round(info.mudDepth * 100));
      }
      if (info.potholeDepth > 0.002) {
        job.hasPotholes = true;
        potholeDepths[i] = Math.min(255, Math.round(info.potholeDepth * 200));
      }
      if (info.waterSurfaceY > -5000 && info.waterSurfaceY > seaL + 0.01) {
        if (!job.waterSurfaceYs) {
          job.waterSurfaceYs = new Float32Array(total);
          job.waterSurfaceYs.fill(-9999);
        }
        job.waterSurfaceYs[i] = info.waterSurfaceY;
      }
      this._colorChunkVertex(gx, gz, info, col);
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
    }
    this._activeRoadSegs = null;
    this._inChunkBuild = false;
    if (job.geo.attributes.color && job.geo.attributes.color.array === colors) {
      job.geo.attributes.color.needsUpdate = true;
    } else {
      job.geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    }
    pos.needsUpdate = true;
    job.geo.computeVertexNormals();
    job.geo.computeBoundingSphere();
    job.geo.computeBoundingBox();
    return this._finalizeChunkFromGeo(cx, cz, job.geo, heights, job.roadSubset, job);
  },

  _buildChunkRoadRibbons(cx, cz, startX, startZ, size, roadSubset, group, heights) {
    if (!this.roadMats) return;

    const segsN = KK.CHUNK_SEGMENTS;
    const stride = segsN + 1;
    const halfX = startX + size * 0.5;
    const halfZ = startZ + size * 0.5;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    const sampleH = (gx, gz) => {
      const fx = ((gx - startX) / size) * segsN;
      const fz = ((gz - startZ) / size) * segsN;
      if (fx >= 0 && fx <= segsN && fz >= 0 && fz <= segsN && heights) {
        const ix = Math.max(0, Math.min(segsN - 1, Math.floor(fx)));
        const iz = Math.max(0, Math.min(segsN - 1, Math.floor(fz)));
        const u = Math.max(0, Math.min(1, fx - ix));
        const v = Math.max(0, Math.min(1, fz - iz));
        const idxA = iz * stride + ix;
        const hA = heights[idxA], hD = heights[idxA + 1];
        const hB = heights[idxA + stride], hC = heights[idxA + stride + 1];
        return (u + v <= 1.0)
          ? (hA + u * (hD - hA) + v * (hB - hA))
          : (hC + (1.0 - u) * (hB - hC) + (1.0 - v) * (hD - hC));
      }
      return this.getBaseHeight(gx, gz);
    };

    // Stamp clean Town Center Asphalt Plaza for any non-metro town inside this chunk
    const nearTowns = [];
    for (let ti = 0; ti < KK.TOWNS.length; ti++) {
      const tw = KK.TOWNS[ti];
      if (tw.isMetro) continue;
      if (tw.x >= startX - 130 && tw.x <= startX + size + 130 && tw.z >= startZ - 130 && tw.z <= startZ + size + 130) {
        nearTowns.push(tw);
        if (this.geoTownPlaza && this.matTownPlaza && tw.x >= startX && tw.x < startX + size && tw.z >= startZ && tw.z < startZ + size) {
          const pY = sampleH(tw.x, tw.z) + 0.036;
          const plazaM = new THREE.Mesh(this.geoTownPlaza, this.matTownPlaza);
          plazaM.position.set(tw.x - halfX, pY, tw.z - halfZ);
          plazaM.receiveShadow = false;
          plazaM.castShadow = false;
          plazaM.matrixAutoUpdate = false;
          plazaM.updateMatrix();
          group.add(plazaM);
        }
      }
    }

    if (!roadSubset || roadSubset.length === 0) return;

    const clipMinX = startX - 3.0, clipMaxX = startX + size + 3.0;
    const clipMinZ = startZ - 3.0, clipMaxZ = startZ + size + 3.0;
    const clipSeg = (x0, z0, x1, z1) => {
      let t0 = 0.0, t1 = 1.0;
      const dx = x1 - x0, dz = z1 - z0;
      const p = [-dx, dx, -dz, dz];
      const q = [x0 - clipMinX, clipMaxX - x0, z0 - clipMinZ, clipMaxZ - z0];
      for (let i = 0; i < 4; i++) {
        if (Math.abs(p[i]) < 1e-8) {
          if (q[i] < 0) return null;
        } else {
          const r = q[i] / p[i];
          if (p[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
          else { if (r < t0) return null; if (r < t1) t1 = r; }
        }
      }
      return [x0 + dx * t0, z0 + dz * t0, x0 + dx * t1, z0 + dz * t1, t0];
    };

    const buckets = {
      smooth:   { pos: [], uv: [], col: [], idx: [] },
      smooth4:  { pos: [], uv: [], col: [], idx: [] },
      smooth6:  { pos: [], uv: [], col: [], idx: [] },
      pothole:  { pos: [], uv: [], col: [], idx: [] },
      bad:      { pos: [], uv: [], col: [], idx: [] },
      dirt:     { pos: [], uv: [], col: [], idx: [] },
      snow:     { pos: [], uv: [], col: [], idx: [] },
      sidewalk: { pos: [], uv: [], col: [], idx: [] }
    };

    // Winding order (0,1,2) & (1,3,2) produces UPWARD (+Y) normals in Three.js right-handed space!
    const pushQuadC = (bk, x0L, y0L, z0L, x0R, y0R, z0R, x1L, y1L, z1L, x1R, y1R, z1R, v0, v1, r0, g0, b0, r1, g1, b1) => {
      const base = bk.pos.length / 3;
      const cr1 = r1 !== undefined ? r1 : r0;
      const cg1 = g1 !== undefined ? g1 : g0;
      const cb1 = b1 !== undefined ? b1 : b0;
      bk.pos.push(
        x0L, y0L, z0L,
        x0R, y0R, z0R,
        x1L, y1L, z1L,
        x1R, y1R, z1R
      );
      bk.uv.push(0, v0, 1, v0, 0, v1, 1, v1);
      bk.col.push(r0, g0, b0, r0, g0, b0, cr1, cg1, cb1, cr1, cg1, cb1);
      bk.idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    };

    // Gradual biome-border road tinting so asphalt smoothly frosts/dusts/muddies when crossing regions!
    const envTint = (bw, hVal, variant, outRgb) => {
      let r = 1.0, g = 1.0, b = 1.0;
      if (variant === "pothole" || variant === "smooth" || variant === "smooth4" || variant === "smooth6") {
        const snowF = Math.max(
          Math.max(0, Math.min(1, (hVal - 130) / 55)),
          Math.max(0, Math.min(1, ((bw.arctic || 0) - 0.10) / 0.35))
        );
        if (snowF > 0.01) { r += snowF * 0.42; g += snowF * 0.46; b += snowF * 0.52; }
        const sandF = Math.max(0, Math.min(1, ((bw.desert || 0) - 0.12) / 0.34));
        if (sandF > 0.01) { r += sandF * 0.32; g += sandF * 0.16; b -= sandF * 0.18; }
        const volcF = Math.max(0, Math.min(1, ((bw.volcanic || 0) - 0.12) / 0.34));
        if (volcF > 0.01) { r -= volcF * 0.28; g -= volcF * 0.30; b -= volcF * 0.30; }
        const tropF = Math.max(0, Math.min(1, ((bw.tropical || 0) - 0.12) / 0.33));
        if (tropF > 0.01) { r += tropF * 0.12; g -= tropF * 0.08; b -= tropF * 0.16; }
      } else if (variant === "snow") {
        const meltF = Math.max(0, Math.min(1, (210 - hVal) / 28)) * (1.0 - Math.min(1, Math.max(0, ((bw.arctic || 0) - 0.40) / 0.25)));
        if (meltF > 0.01) { r -= meltF * 0.24; g -= meltF * 0.22; b -= meltF * 0.19; }
      } else if (variant === "dirt") {
        const volcF = Math.max(0, Math.min(1, ((bw.volcanic || 0) - 0.22) / 0.34));
        if (volcF > 0.01) { r -= volcF * 0.38; g -= volcF * 0.36; b -= volcF * 0.34; }
        const edgeFade = Math.max(0, Math.min(1, 1.0 - Math.max((bw.desert || 0), (bw.volcanic || 0)) / 0.58));
        if (edgeFade > 0.01) { r -= edgeFade * 0.14; g -= edgeFade * 0.10; b += edgeFade * 0.06; }
      } else if (variant === "bad") {
        const tropEdge = Math.max(0, Math.min(1, 1.0 - (bw.tropical || 0) / 0.58));
        if (tropEdge > 0.01) { r -= tropEdge * 0.06; g += tropEdge * 0.04; b += tropEdge * 0.08; }
      }
      outRgb[0] = Math.max(0.50, Math.min(1.48, r));
      outRgb[1] = Math.max(0.50, Math.min(1.48, g));
      outRgb[2] = Math.max(0.50, Math.min(1.48, b));
    };

    const pickLocalVariant = (s, roadW, bLoc, gx, gz, hVal) => {
      if (s.isCityGrid || s.isModernHwy) {
        return roadW >= 17.5 ? "smooth6" : (roadW >= 10.0 ? "smooth4" : "smooth");
      }
      if ((bLoc.arctic || 0) > 0.45 || hVal > 185) return "snow";
      if ((bLoc.tropical || 0) > 0.45 || this.getBadRoadInfo(gx, gz)) return "bad";
      if (s.isDirtSpur || (bLoc.desert || 0) > 0.46 || (bLoc.volcanic || 0) > 0.46) return "dirt";
      return "pothole";
    };

    const zc = KK.ZOLOTOY_CITY;
    const rgb = [1, 1, 1];
    const rgb1 = [1, 1, 1];
    const inZolZone = !!(zc && startX + size > zc.cx - 980 && startX < zc.cx + 980 && startZ + size > zc.cz - 980 && startZ < zc.cz + 980);
    const nearJunctions = [];
    if (this.roadJunctions && this.roadJunctions.length > 0) {
      for (let ji = 0; ji < this.roadJunctions.length; ji++) {
        const jn = this.roadJunctions[ji];
        if (jn.x >= startX - 24 && jn.x <= startX + size + 24 && jn.z >= startZ - 24 && jn.z <= startZ + size + 24) {
          nearJunctions.push(jn);
        }
      }
    }

    for (let si = 0; si < roadSubset.length; si++) {
      const s = roadSubset[si];
      const clipped = clipSeg(s.x0, s.z0, s.x1, s.z1);
      if (!clipped) continue;
      const [cx0, cz0, cx1, cz1, tClip0] = clipped;
      const segLen = Math.hypot(cx1 - cx0, cz1 - cz0);
      if (segLen < 0.8) continue;

      const fullLen = Math.hypot(s.x1 - s.x0, s.z1 - s.z0) || 1;
      const tClip1 = Math.min(1.0, tClip0 + segLen / fullLen);
      const ux = (cx1 - cx0) / segLen, uz = (cz1 - cz0) / segLen;
      const rawNx = -uz, rawNz = ux;
      const sNx0 = s.nx0 !== undefined ? s.nx0 : rawNx, sNz0 = s.nz0 !== undefined ? s.nz0 : rawNz;
      const sNx1 = s.nx1 !== undefined ? s.nx1 : rawNx, sNz1 = s.nz1 !== undefined ? s.nz1 : rawNz;
      const roadW = s.width || 7.4;
      const halfW = roadW * 0.54;
      // Finer subdivision on mountains so roads hug curves smoothly without protruding spikes!
      const stepLen = s.isMountain ? 5.0 : (s.isCityGrid ? 14.0 : 7.0);
      const nSub = Math.max(1, Math.min(36, Math.ceil(segLen / stepLen)));
      const subL = segLen / nSub;

      const swBk = buckets.sidewalk;
      const uvScale = 1.0 / 12.0;
      const roadLayerBias = s.isCityGrid ? 0 : (((s.roadId || 0) % 7) * 0.0016);
      const liftY = (s.isCityGrid
        ? (roadW >= 20 ? 0.032 : (roadW >= 16 ? 0.027 : 0.022))
        : (s.isModernHwy ? 0.028 : 0.024)) + roadLayerBias;

      for (let k = 0; k < nSub; k++) {
        const a0 = k * subL, a1 = (k + 1) * subL;
        const p0x = cx0 + ux * a0, p0z = cz0 + uz * a0;
        const p1x = cx0 + ux * a1, p1z = cz0 + uz * a1;
        const pmx = (p0x + p1x) * 0.5, pmz = (p0z + p1z) * 0.5;

        let inTownPlaza = false;
        let nearTownWalk = false;
        for (let ti = 0; ti < nearTowns.length; ti++) {
          const tw = nearTowns[ti];
          const dt = Math.hypot(pmx - tw.x, pmz - tw.z);
          if (dt < 36.0) { inTownPlaza = true; break; }
          if (dt < 104.0 && dt > 43.0) nearTownWalk = true;
        }
        if (inTownPlaza) continue;

        const bHit = this.getBridgeInfo(pmx, pmz);
        if (bHit && bHit.onDeck) continue;
        const rc = this._getRiverChannelInto(pmx, pmz, this._riverOut);
        const hMid = sampleH(pmx, pmz);
        if (hMid < seaL + 0.45) continue;
        if (rc && rc.seg && rc.dist < rc.seg.halfWidth + 2.0 && hMid < rc.waterY + 0.15) continue;

        const bLoc = this.getBiomeWeights(pmx, pmz);
        const variant = pickLocalVariant(s, roadW, bLoc, pmx, pmz, hMid);
        const bk = buckets[variant];

        const f0 = tClip0 + (tClip1 - tClip0) * (k / nSub);
        const f1 = tClip0 + (tClip1 - tClip0) * ((k + 1) / nSub);
        const nx0 = sNx0 + (sNx1 - sNx0) * f0, nz0 = sNz0 + (sNz1 - sNz0) * f0;
        const nx1 = sNx0 + (sNx1 - sNx0) * f1, nz1 = sNz0 + (sNz1 - sNz0) * f1;
        const nx = (nx0 + nx1) * 0.5, nz = (nz0 + nz1) * 0.5;

        const g0Lx = p0x - nx0 * halfW, g0Lz = p0z - nz0 * halfW;
        const g0Rx = p0x + nx0 * halfW, g0Rz = p0z + nz0 * halfW;
        const g1Lx = p1x - nx1 * halfW, g1Lz = p1z - nz1 * halfW;
        const g1Rx = p1x + nx1 * halfW, g1Rz = p1z + nz1 * halfW;

        // v22 FLAT LEVEL CROSS-SECTION ROADS: Never twist/spike upward on mountain side-slopes or bumps!
        const h0C = sampleH(p0x, p0z), h1C = sampleH(p1x, p1z);
        const h0LClamped = Math.max(h0C - 0.10, Math.min(h0C + 0.10, sampleH(g0Lx, g0Lz)));
        const h0RClamped = Math.max(h0C - 0.10, Math.min(h0C + 0.10, sampleH(g0Rx, g0Rz)));
        const h1LClamped = Math.max(h1C - 0.10, Math.min(h1C + 0.10, sampleH(g1Lx, g1Lz)));
        const h1RClamped = Math.max(h1C - 0.10, Math.min(h1C + 0.10, sampleH(g1Rx, g1Rz)));
        const y0Flat = (h0C * 0.5 + (h0LClamped + h0RClamped) * 0.25) + liftY + 0.02;
        const y1Flat = (h1C * 0.5 + (h1LClamped + h1RClamped) * 0.25) + liftY + 0.02;
        const y0L = y0Flat, y0R = y0Flat;
        const y1L = y1Flat, y1R = y1Flat;

        const b0 = this.getBiomeWeights(p0x, p0z);
        const b1 = this.getBiomeWeights(p1x, p1z);
        envTint(b0, h0C, variant, rgb);
        envTint(b1, h1C, variant, rgb1);

        const v0 = a0 * uvScale, v1 = a1 * uvScale;
        pushQuadC(
          bk,
          g0Lx - halfX, y0L, g0Lz - halfZ,
          g0Rx - halfX, y0R, g0Rz - halfZ,
          g1Lx - halfX, y1L, g1Lz - halfZ,
          g1Rx - halfX, y1R, g1Rz - halfZ,
          v0, v1, rgb[0], rgb[1], rgb[2], rgb1[0], rgb1[1], rgb1[2]
        );

        let inZolInt = false;
        if (s.isCityGrid && this.zolotoyIntersections) {
          for (let zi = 0; zi < this.zolotoyIntersections.length; zi++) {
            const zint = this.zolotoyIntersections[zi];
            if (Math.hypot(pmx - zint.x, pmz - zint.z) < zint.r + 6.0) { inZolInt = true; break; }
          }
        } else if (nearJunctions.length > 0) {
          for (let ji = 0; ji < nearJunctions.length; ji++) {
            const jn = nearJunctions[ji];
            if (Math.hypot(pmx - jn.x, pmz - jn.z) < jn.r + 5.0) { inZolInt = true; break; }
          }
        }
        const wantWalk = !inZolInt && (s.isCityGrid || (nearTownWalk && (s.isModernHwy || variant === "pothole")));
        if (wantWalk) {
          const swW = s.isCityGrid ? 2.5 : 1.9;
          const swCurb = 0.08;
          const s0Lx = g0Lx - nx0 * swW, s0Lz = g0Lz - nz0 * swW;
          const s1Lx = g1Lx - nx1 * swW, s1Lz = g1Lz - nz1 * swW;
          const sy0L = y0L + swCurb;
          const sy1L = y1L + swCurb;
          pushQuadC(
            swBk,
            s0Lx - halfX, sy0L, s0Lz - halfZ,
            g0Lx - halfX, y0L + swCurb * 0.5, g0Lz - halfZ,
            s1Lx - halfX, sy1L, s1Lz - halfZ,
            g1Lx - halfX, y1L + swCurb * 0.5, g1Lz - halfZ,
            v0 * 1.5, v1 * 1.5, 1, 1, 1
          );
          const s0Rx = g0Rx + nx0 * swW, s0Rz = g0Rz + nz0 * swW;
          const s1Rx = g1Rx + nx1 * swW, s1Rz = g1Rz + nz1 * swW;
          const sy0R = y0R + swCurb;
          const sy1R = y1R + swCurb;
          pushQuadC(
            swBk,
            g0Rx - halfX, y0R + swCurb * 0.5, g0Rz - halfZ,
            s0Rx - halfX, sy0R, s0Rz - halfZ,
            g1Rx - halfX, y1R + swCurb * 0.5, g1Rz - halfZ,
            s1Rx - halfX, sy1R, s1Rz - halfZ,
            v0 * 1.5, v1 * 1.5, 1, 1, 1
          );
        }
      }
    }

    for (const key in buckets) {
      const bk = buckets[key];
      if (bk.idx.length === 0) continue;
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute("position", new THREE.Float32BufferAttribute(bk.pos, 3));
      rGeo.setAttribute("uv", new THREE.Float32BufferAttribute(bk.uv, 2));
      rGeo.setAttribute("color", new THREE.Float32BufferAttribute(bk.col, 3));
      rGeo.setIndex(bk.idx);
      rGeo.computeVertexNormals();
      rGeo.computeBoundingSphere();
      const rMesh = new THREE.Mesh(rGeo, this.roadMats[key]);
      rMesh.receiveShadow = false;
      rMesh.castShadow = false;
      rMesh.frustumCulled = true;
      rMesh.matrixAutoUpdate = false;
      rMesh.updateMatrix();
      rMesh.userData.disposeGeo = true;
      group.add(rMesh);
    }

    // CLEAN ZOLOTOY CITY INTERSECTION CAPS
    if (inZolZone && this.geoCityIntersection && this.matCityIntersection && this.zolotoyIntersections) {
      for (let zi = 0; zi < this.zolotoyIntersections.length; zi++) {
        const zint = this.zolotoyIntersections[zi];
        if (zint.x < startX || zint.x >= startX + size || zint.z < startZ || zint.z >= startZ + size) continue;
        const iY = sampleH(zint.x, zint.z) + 0.042;
        const cap = new THREE.Mesh(this.geoCityIntersection, this.matCityIntersection);
        cap.position.set(zint.x - halfX, iY, zint.z - halfZ);
        cap.scale.set(zint.r, 1.0, zint.r);
        cap.receiveShadow = false;
        cap.castShadow = false;
        cap.matrixAutoUpdate = false;
        cap.updateMatrix();
        group.add(cap);
      }
    }

    // TERRAIN-CONFORMING COUNTRYSIDE & RING-ROAD JUNCTION APRONS (Soft feathered asphalt, 1 draw call per chunk!)
    if (nearJunctions.length > 0 && (this.matRuralIntersection || this.matCityIntersection)) {
      const jPos = [], jUv = [], jIdx = [];
      const segN = 16;
      for (let ji = 0; ji < nearJunctions.length; ji++) {
        const jn = nearJunctions[ji];
        if (jn.x < startX || jn.x >= startX + size || jn.z < startZ || jn.z >= startZ + size) continue;
        const bHitJ = this.getBridgeInfo(jn.x, jn.z);
        if (bHitJ && (bHitJ.onDeck || bHitJ.abutmentBlend > 0.2)) continue;
        const hC = sampleH(jn.x, jn.z);
        if (hC < seaL + 0.6) continue;
        const baseV = jPos.length / 3;
        const liftJ = 0.041;
        jPos.push(jn.x - halfX, hC + liftJ, jn.z - halfZ);
        jUv.push(0.5, 0.5);
        for (let k = 0; k < segN; k++) {
          const ang = (k / segN) * Math.PI * 2;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const wx = jn.x + ca * jn.r, wz = jn.z + sa * jn.r;
          const wy = Math.max(sampleH(wx, wz), hC - 0.16) + liftJ;
          jPos.push(wx - halfX, wy, wz - halfZ);
          jUv.push(0.5 + ca * 0.5, 0.5 + sa * 0.5);
        }
        for (let k = 0; k < segN; k++) {
          const nxt = (k + 1) % segN;
          jIdx.push(baseV, baseV + 1 + nxt, baseV + 1 + k);
        }
      }
      if (jIdx.length > 0) {
        const jGeo = new THREE.BufferGeometry();
        jGeo.setAttribute("position", new THREE.Float32BufferAttribute(jPos, 3));
        jGeo.setAttribute("uv", new THREE.Float32BufferAttribute(jUv, 2));
        jGeo.setIndex(jIdx);
        jGeo.computeVertexNormals();
        jGeo.computeBoundingSphere();
        const jMesh = new THREE.Mesh(jGeo, this.matRuralIntersection || this.matCityIntersection);
        jMesh.receiveShadow = false;
        jMesh.castShadow = false;
        jMesh.renderOrder = 1;
        jMesh.frustumCulled = true;
        jMesh.matrixAutoUpdate = false;
        jMesh.updateMatrix();
        jMesh.userData.disposeGeo = true;
        group.add(jMesh);
      }
    }

    // TRUE SUNKEN 3D POTHOLE CRATER BOWLS — Recessed inner wall + dark gravel floor + jagged rim!
    // 8-sided low-poly craters merged into 1 single draw call per chunk, 100% synced to getPotholeDepth()!
    if (this.matPotholeDecal) {
      const cell = 13.0;
      const ix0 = Math.floor(startX / cell);
      const ix1 = Math.floor((startX + size) / cell);
      const iz0 = Math.floor(startZ / cell);
      const iz1 = Math.floor((startZ + size) / cell);
      const pPos = [], pUv = [], pIdx = [];
      const ringN = 8;

      for (let ix = ix0; ix <= ix1; ix++) {
        for (let iz = iz0; iz <= iz1; iz++) {
          const pData = this._getPotholeCellData(ix, iz);
          if (!pData) continue;
          const px = pData.px, pz = pData.pz;
          if (px < startX || px >= startX + size || pz < startZ || pz >= startZ + size) continue;

          const hP = sampleH(px, pz);
          if (!this._isPotholeEligible(px, pz, hP)) continue;

          const rad = pData.rad;
          const rot = this.hash2(ix * 3, iz * 5) * Math.PI * 2;
          const baseV = pPos.length / 3;
          // Pick visual tier directly from physical maxDepth (0.20..0.44):
          // 0 = Shallow cracked patch, 1 = Medium gravel crater, 2 = Deep muddy/water sinkhole
          const tier = pData.maxDepth >= 0.36 ? 2 : (pData.maxDepth >= 0.27 ? 1 : 0);
          const uBase = tier / 3.0;
          const uSpan = 1.0 / 3.0;

          // Keep EVERY vertex strictly ABOVE road ribbon height (0.024..0.036) so craters NEVER vanish under roads up close!
          const rimLift = tier === 2 ? 0.064 : (tier === 1 ? 0.058 : 0.052);
          const midLift = 0.050;
          const pitLift = 0.046;

          // Center pit vertex
          pPos.push(px - halfX, hP + pitLift, pz - halfZ);
          pUv.push(uBase + 0.5 * uSpan, 0.5);

          // Inner ring (0.62 * rad)
          for (let ri = 0; ri < ringN; ri++) {
            const a = rot + (ri / ringN) * Math.PI * 2;
            const ca = Math.cos(a), sa = Math.sin(a);
            const ixW = px + ca * rad * 0.62, izW = pz + sa * rad * 0.62;
            pPos.push(ixW - halfX, Math.max(sampleH(ixW, izW), hP - 0.10) + midLift, izW - halfZ);
            pUv.push(uBase + (0.5 + ca * 0.31) * uSpan, 0.5 + sa * 0.31);
          }
          // Outer broken-asphalt rim ring (1.0 * rad)
          for (let ri = 0; ri < ringN; ri++) {
            const a = rot + (ri / ringN) * Math.PI * 2;
            const ca = Math.cos(a), sa = Math.sin(a);
            const oxW = px + ca * rad, ozW = pz + sa * rad;
            pPos.push(oxW - halfX, Math.max(sampleH(oxW, ozW), hP - 0.12) + rimLift, ozW - halfZ);
            pUv.push(uBase + (0.5 + ca * 0.5) * uSpan, 0.5 + sa * 0.5);
          }

          for (let ri = 0; ri < ringN; ri++) {
            const next = (ri + 1) % ringN;
            const in0 = baseV + 1 + ri, in1 = baseV + 1 + next;
            const out0 = baseV + 1 + ringN + ri, out1 = baseV + 1 + ringN + next;
            pIdx.push(baseV, in1, in0);
            pIdx.push(in0, in1, out1, in0, out1, out0);
          }
        }
      }

      if (pIdx.length > 0) {
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.Float32BufferAttribute(pPos, 3));
        pGeo.setAttribute("uv", new THREE.Float32BufferAttribute(pUv, 2));
        pGeo.setIndex(pIdx);
        pGeo.computeVertexNormals();
        pGeo.computeBoundingSphere();
        const pMesh = new THREE.Mesh(pGeo, this.matPotholeDecal);
        pMesh.receiveShadow = false;
        pMesh.castShadow = false;
        pMesh.renderOrder = 2;
        pMesh.frustumCulled = true;
        pMesh.matrixAutoUpdate = false;
        pMesh.updateMatrix();
        pMesh.userData.disposeGeo = true;
        group.add(pMesh);
      }
    }
  },

  _finalizeChunkFromGeo(cx, cz, geo, heights, roadSubset, meta = null) {
    const size = KK.CHUNK_SIZE;
    const startX = cx * size, startZ = cz * size;
    this._activeRoadSegs = roadSubset;
    this._inChunkBuild = true;
    const group = new THREE.Group();
    group.position.set(startX + size * 0.5, 0, startZ + size * 0.5);
    const mesh = new THREE.Mesh(geo, this.matTerrain);
    mesh.receiveShadow = true;
    mesh.frustumCulled = true;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    group.add(mesh);

    // Stage 2: High-Resolution Textured Road Ribbons + Raised Urban/Suburban Sidewalks (1-3 batched draw calls/chunk!)
    if (roadSubset && roadSubset.length > 0 && this.roadMats) {
      this._buildChunkRoadRibbons(cx, cz, startX, startZ, size, roadSubset, group, heights);
    }

    const trees = [];
    const colliders = [];
    const bCenter = this.getBiomeWeights(startX + size * 0.5, startZ + size * 0.5);
    const isDesertChunk = bCenter.desert > 0.55;
    const isVolcChunk = bCenter.volcanic > 0.45;
    const isTropChunk = (bCenter.tropical || 0) > 0.40;
    const isSavChunk  = (bCenter.savanna || 0) > 0.40;
    const isArcChunk  = (bCenter.arctic || 0) > 0.40;
    const isRadChunk  = (bCenter.radioactive || 0) > 0.40;
    const isOceanChunk = (bCenter.ocean || 0) > 0.88;
    const treeCount = isOceanChunk ? 0 : (isTropChunk ? 26 : (isSavChunk ? 7 : (isArcChunk ? 6 : (isVolcChunk ? 3 : (isDesertChunk ? 5 : Math.floor(8 + bCenter.taiga * 15 + bCenter.rust * 4))))));
    const chunkKey = cx + "," + cz;

    // v26.4 OPTIMIZED INSTANCED SAVANNA TALL GRASS & TERMITE MOUNDS (Cut 50% for high Savanna FPS!)
    if (isSavChunk && !isOceanChunk) {
      const mMats = [], g1Mats = [];
      const dummy = new THREE.Object3D();
      for (let g = 0; g < 16; g++) {
        const grx = (this.hash2(cx * 47 + g * 3, cz * 23 - g) - 0.5) * (size - 8);
        const grz = (this.hash2(cx * 19 - g, cz * 53 + g * 5) - 0.5) * (size - 8);
        const ggx = startX + size * 0.5 + grx, ggz = startZ + size * 0.5 + grz;
        if (KK.ZOLOTOY_CITY && Math.abs(ggx - KK.ZOLOTOY_CITY.cx) < (KK.ZOLOTOY_CITY.halfSpan + 160) && Math.abs(ggz - KK.ZOLOTOY_CITY.cz) < (KK.ZOLOTOY_CITY.halfSpan + 160)) continue;
        if (KK.ZOLOTOY_AIRPORT && Math.abs(ggx - KK.ZOLOTOY_AIRPORT.cx) < (KK.ZOLOTOY_AIRPORT.halfX + 120) && Math.abs(ggz - KK.ZOLOTOY_AIRPORT.cz) < (KK.ZOLOTOY_AIRPORT.halfZ + 120)) continue;
        const gInfo = this.getTerrainInfo(ggx, ggz, false);
        if (gInfo.roadDist < 8 || gInfo.waterDepth > 0.05 || gInfo.surface === "race_tarmac" || gInfo.surface === "tarmac_line" || gInfo.surface === "pavement" || gInfo.surface === "sidewalk") continue;
        const gs = 0.75 + this.hash2(g * 7 + cx, cz - g * 3) * 1.15;
        if (g < 2) {
          dummy.position.set(grx, gInfo.height + 1.1 * gs, grz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(gs * 0.9, gs * 1.0, gs * 0.9);
          dummy.updateMatrix();
          mMats.push(dummy.matrix.clone());
        } else {
          dummy.position.set(grx, gInfo.height + 0.52 * gs, grz);
          dummy.rotation.set(0, g * 1.1, 0);
          dummy.scale.set(gs * 1.4, gs * 0.85, gs * 1.4);
          dummy.updateMatrix();
          g1Mats.push(dummy.matrix.clone());
        }
      }
      const addInst = (geo, mat, arr) => {
        if (arr.length === 0) return;
        const im = new THREE.InstancedMesh(geo, mat, arr.length);
        for (let i = 0; i < arr.length; i++) im.setMatrixAt(i, arr[i]);
        im.instanceMatrix.needsUpdate = true;
        im.frustumCulled = false;
        im.matrixAutoUpdate = false;
        im.updateMatrix();
        group.add(im);
      };
      addInst(this.geoTermite, this.matTermite, mMats);
      addInst(this.geoSavGrass, this.matSavGrass, g1Mats);
    }

    // v15.3.3 + v6: Instanced Chunk Trees & Fences Batcher (Three.js r128-safe: zero mixed instanceColor crash!)
    const instBuckets = new Map(); // key -> { geo, mat, matrices: [], owners: [] }
    const _pDummy = new THREE.Object3D();
    const _cDummy = new THREE.Object3D();
    const _mComb  = new THREE.Matrix4();
    let _curTreeTint = null;
    const addInstPart = (bKey, geo, mat, ownerId, isFence, cxL, cyL, czL, rxL = 0, ryL = 0, rzL = 0, sxL = 1, syL = 1, szL = 1) => {
      let bk = instBuckets.get(bKey);
      if (!bk) { bk = { geo, mat, matrices: [], owners: [] }; instBuckets.set(bKey, bk); }
      _cDummy.position.set(cxL, cyL, czL);
      _cDummy.rotation.set(rxL, ryL, rzL);
      _cDummy.scale.set(sxL, syL, szL);
      _cDummy.updateMatrix();
      _mComb.multiplyMatrices(_pDummy.matrix, _cDummy.matrix);
      bk.matrices.push(_mComb.clone());
      bk.owners.push({ id: ownerId, isFence });
    };

    for (let t = 0; t < treeCount; t++) {
      const treeId = `${cx}_${cz}_${t}`;
      if (this.brokenTrees.has(treeId)) continue; // Already smashed down!
      const rx = (this.hash2(cx * 31 + t, cz * 17) - 0.5) * (size - 10);
      const rz = (this.hash2(cx * 13, cz * 29 + t) - 0.5) * (size - 10);
      const gx = startX + size * 0.5 + rx, gz = startZ + size * 0.5 + rz;
      const info = this.getTerrainInfo(gx, gz, false);
      const inZCity = (KK.ZOLOTOY_CITY && Math.abs(gx - KK.ZOLOTOY_CITY.cx) < (KK.ZOLOTOY_CITY.halfSpan + 35) && Math.abs(gz - KK.ZOLOTOY_CITY.cz) < (KK.ZOLOTOY_CITY.halfSpan + 35))
        || (KK.ZOLOTOY_AIRPORT && Math.abs(gx - KK.ZOLOTOY_AIRPORT.cx) < (KK.ZOLOTOY_AIRPORT.halfX + 30) && Math.abs(gz - KK.ZOLOTOY_AIRPORT.cz) < (KK.ZOLOTOY_AIRPORT.halfZ + 30));
      if (inZCity) continue;
      const aChk = this.getAirstripInfo(gx, gz);
      let inAirfieldTrack = false;
      if (KK.SMOOTH_TARMAC_ZONES) {
        for (let zi = 0; zi < KK.SMOOTH_TARMAC_ZONES.length; zi++) {
          const tz = KK.SMOOTH_TARMAC_ZONES[zi];
          if (tz && tz.isAirfieldComplex && Math.hypot((gx - tz.cx) / (tz.rx * 1.05), (gz - tz.cz) / (tz.rz * 1.05)) < 1.0) { inAirfieldTrack = true; break; }
        }
      }
      if (inAirfieldTrack || (this.getDistanceToAnyCircuit && this.getDistanceToAnyCircuit(gx, gz) < 10) || info.roadDist < 12 || info.waterDepth > 0.1 || info.height > 290 || info.surface === "race_tarmac" || info.surface === "kerb" || info.surface === "tarmac_line" || info.surface === "pavement" || info.surface === "sidewalk" || (aChk && aChk.blend > 0.1)) continue;
      if (this.getMegaBridgeInfo(gx, gz)) continue;
      if (this._getRiverFordInfoInto(gx, gz, this._fordOut).blend > 0.08) continue;

      let blocked = false;
      for (const tw of KK.TOWNS) { if (Math.hypot(gx - tw.x, gz - tw.z) < 96) { blocked = true; break; } }
      if (!blocked) {
        for (const lm of KK.LANDMARKS) { if (Math.hypot(gx - lm.x, gz - lm.z) < 48) { blocked = true; break; } }
      }
      if (!blocked && this.getTunnelInfoAt && this.getTunnelInfoAt(gx, gz)) blocked = true;
      if (!blocked && KK.PEPEL_TUNNELS && gx > 58000 && gz < -58000) {
        for (let ti = 0; ti < KK.PEPEL_TUNNELS.length; ti++) {
          const tun = KK.PEPEL_TUNNELS[ti];
          const along = tun.axis === "x" ? Math.abs(gx - tun.cx) : Math.abs(gz - tun.cz);
          const across = tun.axis === "x" ? Math.abs(gz - tun.cz) : Math.abs(gx - tun.cx);
          if (along < tun.len * 0.5 + 45 && across < tun.halfW + 18) { blocked = true; break; }
        }
      }
      // Exclude all Ostrov Pepel-140 dead cities, Unit-4 reactor, CZD airfield, dead farms, Duga-140 & bastions from tree spawning!
      if (!blocked && gx > 58000 && gz < -58000) {
        if (KK.PEPEL_CITY && Math.hypot(gx - KK.PEPEL_CITY.cx, gz - KK.PEPEL_CITY.cz) < (KK.PEPEL_CITY.halfSpan || 1350) + 60) blocked = true;
        if (!blocked && KK.PEPEL_DEAD_CITIES) {
          for (let di = 0; di < KK.PEPEL_DEAD_CITIES.length; di++) {
            const dc = KK.PEPEL_DEAD_CITIES[di];
            if (Math.hypot(gx - dc.cx, gz - dc.cz) < (dc.radius || 800) + 45) { blocked = true; break; }
          }
        }
        if (!blocked && KK.PEPEL_REACTOR && Math.abs(gx - KK.PEPEL_REACTOR.cx) < (KK.PEPEL_REACTOR.halfX || 280) + 70 && Math.abs(gz - KK.PEPEL_REACTOR.cz) < (KK.PEPEL_REACTOR.halfZ || 210) + 70) blocked = true;
        if (!blocked && KK.PEPEL_AIRPORT && Math.abs(gx - KK.PEPEL_AIRPORT.cx) < (KK.PEPEL_AIRPORT.halfX || 720) + 50 && Math.abs(gz - KK.PEPEL_AIRPORT.cz) < (KK.PEPEL_AIRPORT.halfZ || 920) + 50) blocked = true;
        if (!blocked && KK.PEPEL_FARMS) {
          for (let fi = 0; fi < KK.PEPEL_FARMS.length; fi++) {
            const fm = KK.PEPEL_FARMS[fi];
            if (Math.hypot(gx - fm.cx, gz - fm.cz) < 165) { blocked = true; break; }
          }
        }
        if (!blocked && Math.hypot(gx - 61200, gz - (-73200)) < 140) blocked = true; // Duga-140 OTH Radar
        if (!blocked && Math.hypot(gx - 69650, gz - (-67200)) < 110) blocked = true; // Anomaly Crater
      }
      if (!blocked && KK.FAT_APE_FARM && Math.hypot(gx - KK.FAT_APE_FARM.x, gz - KK.FAT_APE_FARM.z) < KK.FAT_APE_FARM.radius + 10) blocked = true;
      if (!blocked && KK.HOUSING_DISTRICT && (
        (Math.abs(gx - KK.HOUSING_DISTRICT.x) < 385 && Math.abs(gz - KK.HOUSING_DISTRICT.z) < 250) ||
        (gx > KK.HOUSING_DISTRICT.x - 800 && gx < KK.HOUSING_DISTRICT.x - 340 && Math.abs(gz - KK.HOUSING_DISTRICT.z) < 26)
      )) blocked = true;
      if (!blocked && KK.TROPIKA_PADDYFIELDS && gx > 58000 && gz > 52000) {
        for (let pi = 0; pi < KK.TROPIKA_PADDYFIELDS.length; pi++) {
          const pf = KK.TROPIKA_PADDYFIELDS[pi];
          const hw = (pf.width || 165) * 0.5 + 16, hd = (pf.depth || 135) * 0.5 + 16;
          if (Math.abs(gx - pf.x) < hw + 18 && Math.abs(gz - pf.z) < hd + 18) {
            const c = Math.cos(pf.yaw || 0), s = Math.sin(pf.yaw || 0);
            const lx = (gx - pf.x) * c - (gz - pf.z) * s;
            const lz = (gx - pf.x) * s + (gz - pf.z) * c;
            if (Math.abs(lx) < hw && Math.abs(lz) < hd) { blocked = true; break; }
          }
        }
      }
      if (!blocked && KK.CAPTAIN_SLOW_BAR && Math.hypot(gx - KK.CAPTAIN_SLOW_BAR.x, gz - KK.CAPTAIN_SLOW_BAR.z) < KK.CAPTAIN_SLOW_BAR.radius + 12) blocked = true;
      if (!blocked && KK.BUTTONS_MESA && Math.hypot(gx - KK.BUTTONS_MESA.x, gz - KK.BUTTONS_MESA.z) < KK.BUTTONS_MESA.radius + 20) blocked = true;
      if (!blocked) { for (const pk in this.secretPads) { const sp = this.secretPads[pk]; if (Math.hypot(gx - sp.x, gz - sp.z) < sp.radius + 8) { blocked = true; break; } } }
      if (blocked) continue;

      // Stage 3: 2D Noise-Driven Forest Groves, Natural Clearings & Biome-Locked Synergy!
      const densityNoise = this.fbm(gx * 0.0022 + 19.4, gz * 0.0022 - 7.3, 2);
      const clearThresh = isTropChunk ? 0.24 : (isSavChunk || isDesertChunk || isArcChunk ? 0.28 : 0.36);
      if (densityNoise < clearThresh && this.hash2(cx * 17 + t, cz * 31 - t) > 0.14) continue;

      const groveNoise = this.fbm(gx * 0.0014 - 41.2, gz * 0.0014 + 23.7, 2);
      const localRoll  = this.hash2(cx * 53 + t * 13, cz * 47 - t * 7);

      // Tight natural brightness/warmth variation per tree (keeps hue strictly cohesive!)
      const shadeJ = 0.88 + this.hash2(cx * 29 + t, cz * 19 + t) * 0.20;
      const warmJ  = (this.hash2(cx - t * 3, cz + t * 11) - 0.5) * 0.05;
      _curTreeTint = new THREE.Color(
        Math.min(1.12, shadeJ + warmJ),
        Math.min(1.12, shadeJ),
        Math.min(1.12, shadeJ - warmJ * 0.6)
      );

      // Organic size & height variation (clustered groves feel mature in center, saplings at edges!)
      const groveMaturity = Math.min(1.0, Math.max(0.0, (densityNoise - clearThresh) / 0.45));
      const hSize = this.hash2(cx + t * 5, cz - t * 3);
      const hTall = this.hash2(cx - t * 11, cz + t * 7);
      const hLean = (this.hash2(cx + t * 19, cz + t * 23) - 0.5) * 0.10;
      const scale = (0.58 + groveMaturity * 0.26) + Math.pow(hSize, 1.15) * 1.18;
      const scaleY = scale * (0.76 + Math.pow(hTall, 1.30) * 0.78);
      const ryBase = info.height - 0.18;
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

      if (isTropChunk) {
        const rotY = this.hash2(t * 7, cx + cz) * Math.PI * 2;
        const isCoast = info.height < (seaL + 16.0);
        let species = 1; // 0=Palm, 1=Banyan, 2=Bamboo, 3=Flame(rare), 4=Fern
        if (isCoast) {
          species = localRoll < 0.72 ? 0 : 4;
        } else if (groveNoise < 0.52) {
          // Dense Banyan Rainforest Canopy Stand
          species = localRoll < 0.58 ? 1 : (localRoll < 0.84 ? 4 : 0);
        } else if (groveNoise < 0.84) {
          // Highland Bamboo Thicket
          species = localRoll < 0.65 ? 2 : (localRoll < 0.90 ? 4 : 1);
        } else {
          // Flowering Rainforest Glade (rare Flame Tree accents)
          species = localRoll < 0.55 ? 1 : (localRoll < 0.80 ? 4 : 3);
        }

        if (species === 0) {
          const lean = 0.14 + this.hash2(cx + t, cz - t) * 0.16;
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, 0); _pDummy.scale.set(scale * 1.05, scaleY * 1.18, scale * 1.05); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("palm_t", this.geoPalmSeg, this.matPalmTrunk, treeId, false, 0, 1.35, 0, 0, 0, lean * 0.5);
          addInstPart("palm_t", this.geoPalmSeg, this.matPalmTrunk, treeId, false, -lean * 1.4, 4.0, 0, 0, 0, lean);
          addInstPart("palm_t", this.geoPalmSeg, this.matPalmTrunk, treeId, false, -lean * 3.8, 6.5, 0, 0, 0, lean * 1.2);
          _curTreeTint = savedTint;
          const crownX = -lean * 5.2, crownY = 7.9;
          for (let f = 0; f < 6; f++) {
            const fa = (f / 6) * Math.PI * 2;
            addInstPart("palm_f", this.geoPalmFrond, this.matPalmLeaf, treeId, false, crownX + Math.sin(fa) * 1.5, crownY - 0.15, Math.cos(fa) * 1.5, 0.34, fa, 0);
          }
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "palm", rx, ry: ryBase, rz, scale, rotY, lean });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.42 * scale, h: 9.0 * scaleY, kind: "tree", broken: false });
        } else if (species === 1) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.5, rotY, hLean * 0.5); _pDummy.scale.set(scale * 1.18, scaleY * 1.15, scale * 1.18); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("ban_t", this.geoTrunk, this.matBanyanBark, treeId, false, 0, 0, 0, 0, 0, 0, 1.35, 0.85, 1.35);
          _curTreeTint = savedTint;
          addInstPart("ban_c", this.geoBanyanTop, this.matBanyanLeaf, treeId, false, 0, 9.2, 0, 0, 0, 0, 1.35, 0.78, 1.35);
          addInstPart("ban_c", this.geoBanyanTop, this.matBanyanLeaf, treeId, false, 2.2, 8.0, 1.4, 0, 0, 0, 0.92, 0.65, 0.92);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.68 * scale, h: 11.0 * scaleY, kind: "tree", broken: false });
        } else if (species === 2) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, 0); _pDummy.scale.set(scale, scaleY * 1.25, scale); _pDummy.updateMatrix();
          for (let b = 0; b < 4; b++) {
            const ba = (b / 4) * Math.PI * 2;
            addInstPart("bamb_s", this.geoBambooStalk, this.matBamboo, treeId, false, Math.cos(ba) * 0.55, 4.7, Math.sin(ba) * 0.55, Math.sin(ba) * 0.08, 0, Math.cos(ba) * 0.08);
          }
          addInstPart("bamb_f", this.geoPalmFrond, this.matBamboo, treeId, false, 0, 9.2, 0, 0.25, 0, 0, 1.1, 1, 0.8);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "palm", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.55 * scale, h: 9.5 * scaleY, kind: "tree", broken: false });
        } else if (species === 3) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, hLean * 0.6); _pDummy.scale.set(scale * 1.08, scaleY * 1.02, scale * 1.08); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("flm_t", this.geoTrunk, this.matBanyanBark, treeId, false, 0, 0, 0, 0, 0, 0, 0.95, 0.72, 0.95);
          _curTreeTint = savedTint;
          addInstPart("flm_c", this.geoBroadCrown, this.matFlameLeaf, treeId, false, 0, 7.6, 0, 0, 0, 0, 1.35, 0.62, 1.35);
          addInstPart("flm_c", this.geoBroadCrown, this.matFlameLeaf, treeId, false, -1.8, 7.0, 1.2, 0, 0, 0, 0.90, 0.55, 0.90);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.55 * scale, h: 8.8 * scaleY, kind: "tree", broken: false });
        } else {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, 0); _pDummy.scale.set(scale * 1.2, scaleY * 0.9, scale * 1.2); _pDummy.updateMatrix();
          addInstPart("fern_b", this.geoFernBush, this.matFern, treeId, false, 0, 0.85, 0);
          addInstPart("fern_b", this.geoFernBush, this.matPalmLeaf, treeId, false, 0.9, 0.65, 0.6, 0, 1.2, 0, 0.78, 0.72, 0.78);
        }
      } else if (isSavChunk) {
        const rotY = this.hash2(t * 11, cx - cz) * Math.PI * 2;
        const savSp = groveNoise < 0.68 ? (localRoll < 0.82 ? 0 : 2) : (localRoll < 0.68 ? 1 : 0);
        if (savSp === 0) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.5, rotY, hLean * 0.5); _pDummy.scale.set(scale * 1.15, scaleY * 1.05, scale * 1.15); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("aca_t", this.geoPalmSeg, this.matAcaciaBark, treeId, false, 0, 2.1, 0, 0, 0, 0, 1.25, 1.55, 1.25);
          _curTreeTint = savedTint;
          addInstPart("aca_c", this.geoAcaciaCanopy, this.matAcaciaLeaf, treeId, false, 0, 4.4, 0);
          addInstPart("aca_c", this.geoAcaciaCanopy, this.matAcaciaLeaf, treeId, false, 1.1, 5.0, 0.6, 0, 0, 0, 0.68, 0.75, 0.68);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.55 * scale, h: 6.2 * scaleY, kind: "tree", broken: false });
        } else if (savSp === 1) {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, hLean * 0.4); _pDummy.scale.set(scale * 1.10, scaleY * 1.08, scale * 1.10); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("bao_t", this.geoBaobabTrunk, this.matBaobabBark, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart("bao_c", this.geoBroadCrown, this.matBaobabLeaf, treeId, false, 0, 9.2, 0, 0, 0, 0, 1.35, 0.58, 1.35);
          addInstPart("bao_c", this.geoBroadCrown, this.matBaobabLeaf, treeId, false, 2.2, 8.6, -1.2, 0, 0, 0, 0.85, 0.48, 0.85);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 1.45 * scale, h: 10.5 * scaleY, kind: "tree", broken: false });
        } else {
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.4, rotY, 0); _pDummy.scale.set(scale * 0.95, scaleY * 1.18, scale * 0.95); _pDummy.updateMatrix();
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("cyp_t", this.geoTrunk, this.matAcaciaBark, treeId, false, 0, 0, 0, 0, 0, 0, 0.72, 0.55, 0.72);
          _curTreeTint = savedTint;
          addInstPart("cyp_sav", this.geoCypressCone, this.matSavCypress, treeId, false, 0, 0, 0);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "acacia", rx, ry: ryBase, rz, scale, rotY });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.48 * scale, h: 10.5 * scaleY, kind: "tree", broken: false });
        }
      } else if (isArcChunk) {
        _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.4, 0, hLean * 0.4); _pDummy.scale.set(scale, scaleY, scale); _pDummy.updateMatrix();
        if (groveNoise < 0.35) {
          _curTreeTint = null;
          addInstPart("ice_s", this.geoIceSpire, this.matGlacierIce, treeId, false, 0, 3.6, 0);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "ice", rx, ry: ryBase, rz, scale });
        } else if (localRoll < 0.65) {
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("trk", this.geoTrunk, this.matTrunk, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart("sp1", this.geoPine1, this.matSnowPine, treeId, false, 0, 0, 0);
          addInstPart("sp2", this.geoPine2, this.matSnowPine, treeId, false, 0, 0, 0);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "snowpine", rx, ry: ryBase, rz, scale });
        } else {
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("trk", this.geoTrunk, this.matDeadWood, treeId, false, 0, 0, 0, 0.14, 0, 0.12, 0.75, 0.78, 0.75);
          _curTreeTint = savedTint;
          addInstPart("cyp_s", this.geoCypressCone, this.matSnowPine, treeId, false, 0.4, 0.4, 0.4, 0.12, 0, 0.10, 0.95, 0.85, 0.95);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "snowpine", rx, ry: ryBase, rz, scale });
        }
        colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.60 * scale, h: 8.5 * scaleY, kind: "tree", broken: false });
      } else if (isRadChunk || isVolcChunk) {
        const rotY = this.hash2(t * 17, cx + cz) * Math.PI * 2;
        if (isRadChunk && this.hash2(t * 29 + cx, cz * 13) < 0.24) {
          // Sparse hardy regrowing Red-Forest young conifers pushing back through the radioactive ash!
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.5, rotY, hLean * 0.5);
          _pDummy.scale.set(scale * 0.85, scaleY * 0.92, scale * 0.85); _pDummy.updateMatrix();
          _curTreeTint = null;
          addInstPart("trk", this.geoTrunk, this.matDeadWood, treeId, false, 0, 0, 0, 0, 0, 0, 0.95, 0.85, 0.95);
          addInstPart("sp1", this.geoPine1, this.matSnowPine, treeId, false, 0, 0, 0);
          addInstPart("sp2", this.geoPine2, this.matSnowPine, treeId, false, 0, 0, 0);
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "snowpine", rx, ry: ryBase, rz, scale });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.55 * scale, h: 7.5 * scaleY, kind: "tree", broken: false });
        } else {
          // Larger, thicker blasted charred tree stumps & skeletal dead trunks across the nuclear wasteland!
          const sx = isRadChunk ? 1.65 : 0.85, sy = isRadChunk ? 1.35 : 0.95;
          _curTreeTint = null;
          _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 1.15, rotY, hLean * 1.15); _pDummy.scale.set(scale * sx, scaleY * sy, scale * sx); _pDummy.updateMatrix();
          addInstPart("dead_t", this.geoTrunk, isVolcChunk ? this.matObsidian : this.matDeadWood, treeId, false, 0, 0, 0);
          if (!isRadChunk || (t % 3 !== 0)) {
            addInstPart("dead_b", this.geoDeadBranch, isVolcChunk ? this.matObsidian : this.matDeadWood, treeId, false, 1.0, 5.4, 0, 0, 0, -0.82);
            addInstPart("dead_b", this.geoDeadBranch, isVolcChunk ? this.matObsidian : this.matDeadWood, treeId, false, -0.9, 6.8, 0.4, 0.45, 0, 0.76);
          }
          this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "dead", rx, ry: ryBase, rz, scale });
          colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: (isRadChunk ? 0.78 : 0.50) * scale, h: (isRadChunk ? 9.0 : 8.5) * scaleY, kind: "tree", broken: false });
        }
      } else if (isDesertChunk) {
        const rotY = this.hash2(t * 19, cx - cz) * Math.PI * 2;
        _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(0, rotY, hLean * 0.5); _pDummy.scale.set(scale, scaleY, scale); _pDummy.updateMatrix();
        if (groveNoise < 0.65) {
          addInstPart("cac", this.geoCactus, this.matCactus, treeId, false, 0, 0, 0);
          addInstPart("cac_a", this.geoCactusArm, this.matCactus, treeId, false, 0.75, 3.4, 0, 0, 0, -0.45);
          addInstPart("cac_a", this.geoCactusArm, this.matCactus, treeId, false, -0.75, 2.7, 0, 0, 0, 0.45);
        } else {
          const savedTint = _curTreeTint; _curTreeTint = null;
          addInstPart("josh_t", this.geoTrunk, this.matDeadWood, treeId, false, 0, 0, 0, 0, 0, 0.08, 0.65, 0.45, 0.65);
          _curTreeTint = savedTint;
          addInstPart("josh_c", this.geoBroadCrown, this.matAcaciaLeaf, treeId, false, 0.5, 4.8, 0, 0, 0, 0, 0.65, 0.35, 0.65);
        }
        this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: "cactus", rx, ry: ryBase, rz, scale });
        colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.46 * scale, h: 5.8 * scaleY, kind: "tree", broken: false });
      } else {
        // MAINLAND FRONTIER: COHESIVE BIOME-LOCKED GROVES (Boreal Conifer, Larch Ridge, Silver Birch & Broadleaf Oak Stands!)
        const bLoc = info.b || bCenter;
        const isSnow = info.height > 200;
        const isBoreal = (bLoc.taiga > 0.35 || bLoc.mountains > 0.35 || info.height > 115);
        const rotY = this.hash2(t * 13, cx + cz) * Math.PI * 2;
        let spRoll = 0; // 0=Pine, 1=Birch, 2=Green Oak, 3=Golden Larch, 4=Fir/Cypress, 5=Autumn Oak
        if (isSnow) {
          spRoll = 0;
        } else if (isBoreal) {
          if (groveNoise < 0.62) spRoll = localRoll < 0.78 ? 0 : 4;       // Cohesive deep-green Siberian conifer stand
          else if (groveNoise < 0.80) spRoll = localRoll < 0.70 ? 3 : 0;  // Cohesive golden Siberian larch grove
          else spRoll = localRoll < 0.72 ? 1 : 0;                         // Silver birch clearing edge
        } else {
          // Temperate Rust Basin & Valley Woodlands
          if (groveNoise < 0.45) spRoll = localRoll < 0.60 ? 2 : 1;       // Summer broadleaf oak & silver birch grove
          else if (groveNoise < 0.78) spRoll = localRoll < 0.65 ? 0 : 4;  // Deep conifer pine & fir stand
          else spRoll = localRoll < 0.65 ? 5 : (localRoll < 0.90 ? 2 : 1);// Cohesive autumn oak patch
        }

        _pDummy.position.set(rx, ryBase, rz); _pDummy.rotation.set(hLean * 0.6, rotY, hLean * 0.6); _pDummy.scale.set(scale, scaleY, scale); _pDummy.updateMatrix();
        const savedTint = _curTreeTint;
        if (spRoll === 0) {
          const fMat = isSnow ? this.matSnowPine : this.matPine;
          const pfx = isSnow ? "sp" : "gp";
          _curTreeTint = null; addInstPart("trk", this.geoTrunk, this.matTrunk, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart(pfx + "1", this.geoPine1, fMat, treeId, false, 0, 0, 0);
          addInstPart(pfx + "2", this.geoPine2, fMat, treeId, false, 0, 0, 0);
          addInstPart(pfx + "3", this.geoPine3, fMat, treeId, false, 0, 0, 0);
        } else if (spRoll === 1) {
          _curTreeTint = null; addInstPart("brc_t", this.geoBirchTrunk, this.matBirchBark, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart("brc_c", this.geoBroadCrown, this.matBirchLeaf, treeId, false, 0, 11.2, 0, 0, 0, 0, 0.92, 1.35, 0.92);
          addInstPart("brc_c", this.geoBroadCrown, this.matBirchLeaf, treeId, false, 1.2, 9.2, 0.8, 0, 0, 0, 0.65, 0.85, 0.65);
        } else if (spRoll === 2 || spRoll === 5) {
          const isAutumn = (spRoll === 5);
          const oakMat = isAutumn ? this.matOakLeaf : this.matOakLeafGrn;
          const oKey = isAutumn ? "oak_a" : "oak_g";
          _curTreeTint = null; addInstPart("oak_t", this.geoTrunk, this.matOakBark, treeId, false, 0, 0, 0, 0, 0, 0, 1.25, 0.72, 1.25);
          _curTreeTint = savedTint;
          addInstPart(oKey, this.geoBroadCrown, oakMat, treeId, false, 0, 8.8, 0, 0, 0, 0, 1.45, 0.95, 1.45);
          addInstPart(oKey, this.geoBroadCrown, oakMat, treeId, false, -2.0, 7.6, 1.4, 0, 0, 0, 1.0, 0.78, 1.0);
          addInstPart(oKey, this.geoBroadCrown, oakMat, treeId, false, 1.8, 7.8, -1.2, 0, 0, 0, 0.95, 0.75, 0.95);
        } else if (spRoll === 3) {
          _curTreeTint = null; addInstPart("trk", this.geoTrunk, this.matTrunk, treeId, false, 0, 0, 0);
          _curTreeTint = savedTint;
          addInstPart("lrc1", this.geoPine1, this.matLarchLeaf, treeId, false, 0, 0, 0, 0, 0, 0, 0.88, 1.0, 0.88);
          addInstPart("lrc2", this.geoPine2, this.matLarchLeaf, treeId, false, 0, 0, 0, 0, 0, 0, 0.85, 1.0, 0.85);
          addInstPart("lrc3", this.geoPine3, this.matLarchLeaf, treeId, false, 0, 0, 0, 0, 0, 0, 0.82, 1.0, 0.82);
        } else {
          _curTreeTint = null; addInstPart("trk", this.geoTrunk, this.matOakBark, treeId, false, 0, 0, 0, 0, 0, 0, 0.78, 0.85, 0.78);
          _curTreeTint = savedTint;
          addInstPart("cyp_f", this.geoCypressCone, this.matCypressLeaf, treeId, false, 0, 3.2, 0, 0, 0, 0, 1.15, 1.35, 1.15);
        }
        trees.push({ x: gx, y: info.height + 1.8, z: gz });
        this.treeMeshMap.set(treeId, { instRefs: [], chunkKey, group, style: isSnow ? "snowpine" : "pine", rx, ry: ryBase, rz, scale });
        colliders.push({ id: treeId, x: gx, y: info.height, z: gz, r: 0.56 * scale, h: 9.0 * scaleY, kind: "tree", broken: false });
      }
      _curTreeTint = null;
    }

    const rockCount = Math.floor(4 + bCenter.mountains * 8 + bCenter.desert * 5 + bCenter.volcanic * 9);
    const rockMatrices = [];
    for (let r = 0; r < rockCount; r++) {
      const rx = (this.hash2(cx * 41 + r, cz * 53) - 0.5) * (size - 12);
      const rz = (this.hash2(cx * 61, cz * 71 + r) - 0.5) * (size - 12);
      const gx = startX + size * 0.5 + rx, gz = startZ + size * 0.5 + rz;
      const info = this.getTerrainInfo(gx, gz, false);
      let inAirfieldRock = false;
      if (KK.SMOOTH_TARMAC_ZONES) {
        for (let zi = 0; zi < KK.SMOOTH_TARMAC_ZONES.length; zi++) {
          const tz = KK.SMOOTH_TARMAC_ZONES[zi];
          if (tz && tz.isAirfieldComplex && Math.hypot((gx - tz.cx) / (tz.rx * 1.05), (gz - tz.cz) / (tz.rz * 1.05)) < 1.0) { inAirfieldRock = true; break; }
        }
      }
      if (inAirfieldRock || (this.getDistanceToAnyCircuit && this.getDistanceToAnyCircuit(gx, gz) < 8) || info.roadDist < 8.5 || info.surface === "gravel" || info.surface === "race_tarmac" || info.surface === "tarmac_line" || info.surface === "kerb" || info.surface === "pavement" || info.surface === "sidewalk") continue;
      if (KK.ZOLOTOY_CITY && Math.abs(gx - KK.ZOLOTOY_CITY.cx) < (KK.ZOLOTOY_CITY.halfSpan + 28) && Math.abs(gz - KK.ZOLOTOY_CITY.cz) < (KK.ZOLOTOY_CITY.halfSpan + 28)) continue;
      if (KK.ZOLOTOY_AIRPORT && Math.abs(gx - KK.ZOLOTOY_AIRPORT.cx) < (KK.ZOLOTOY_AIRPORT.halfX + 25) && Math.abs(gz - KK.ZOLOTOY_AIRPORT.cz) < (KK.ZOLOTOY_AIRPORT.halfZ + 25)) continue;
      if (this.getMegaBridgeInfo(gx, gz)) continue;
      if (this._getRiverFordInfoInto(gx, gz, this._fordOut).blend > 0.08) continue;

      if (isRadChunk || (gx > 54000 && gz < -54000)) continue;
      if (this.getTunnelInfoAt && this.getTunnelInfoAt(gx, gz)) continue;
      let blocked = false;
      for (const lm of KK.LANDMARKS) { if (Math.hypot(gx - lm.x, gz - lm.z) < 42) { blocked = true; break; } }
      if (!blocked && KK.FAT_APE_FARM && Math.hypot(gx - KK.FAT_APE_FARM.x, gz - KK.FAT_APE_FARM.z) < KK.FAT_APE_FARM.radius + 12) blocked = true;
      if (!blocked && KK.HOUSING_DISTRICT && Math.abs(gx - KK.HOUSING_DISTRICT.x) < 385 && Math.abs(gz - KK.HOUSING_DISTRICT.z) < 250) blocked = true;
      if (!blocked && KK.TROPIKA_PADDYFIELDS && gx > 58000 && gz > 52000) {
        for (let pi = 0; pi < KK.TROPIKA_PADDYFIELDS.length; pi++) {
          const pf = KK.TROPIKA_PADDYFIELDS[pi];
          const hw = (pf.width || 165) * 0.5 + 14, hd = (pf.depth || 135) * 0.5 + 14;
          if (Math.abs(gx - pf.x) < hw + 18 && Math.abs(gz - pf.z) < hd + 18) {
            const c = Math.cos(pf.yaw || 0), s = Math.sin(pf.yaw || 0);
            const lx = (gx - pf.x) * c - (gz - pf.z) * s;
            const lz = (gx - pf.x) * s + (gz - pf.z) * c;
            if (Math.abs(lx) < hw && Math.abs(lz) < hd) { blocked = true; break; }
          }
        }
      }
      if (!blocked && KK.CAPTAIN_SLOW_BAR && Math.hypot(gx - KK.CAPTAIN_SLOW_BAR.x, gz - KK.CAPTAIN_SLOW_BAR.z) < KK.CAPTAIN_SLOW_BAR.radius + 12) blocked = true;
      if (!blocked && KK.BUTTONS_MESA && Math.hypot(gx - KK.BUTTONS_MESA.x, gz - KK.BUTTONS_MESA.z) < KK.BUTTONS_MESA.radius + 20) blocked = true;
      if (!blocked) { for (const pk in this.secretPads) { const sp = this.secretPads[pk]; if (Math.hypot(gx - sp.x, gz - sp.z) < sp.radius + 8) { blocked = true; break; } } }
      if (blocked) continue;

      const rad = 0.85 + this.hash2(cx + r, cz + r) * 1.95;
      if (!this._tmpRockDummy) this._tmpRockDummy = new THREE.Object3D();
      this._tmpRockDummy.position.set(rx, info.height + rad * 0.35, rz);
      this._tmpRockDummy.rotation.set(0, r * 1.3, 0);
      this._tmpRockDummy.scale.set(rad * 1.15, rad * 0.72, rad);
      this._tmpRockDummy.updateMatrix();
      rockMatrices.push(this._tmpRockDummy.matrix.clone());
      // Solid collidable boulder!
      colliders.push({ x: gx, y: info.height, z: gz, r: rad * 0.92, h: rad * 1.15, kind: "rock" });
    }
    if (rockMatrices.length > 0) {
      const rMat = isVolcChunk ? this.matObsidian : (isDesertChunk ? this.matSandRock : this.matRock);
      const rInst = new THREE.InstancedMesh(this.geoRock, rMat, rockMatrices.length);
      for (let i = 0; i < rockMatrices.length; i++) rInst.setMatrixAt(i, rockMatrices[i]);
      rInst.instanceMatrix.needsUpdate = true;
      rInst.frustumCulled = false;
      group.add(rInst);
    }

    // v17.5 / v32.0.7 WILDFLOWER PATCHES (0 draw calls on LOW/POTATO; 1 signature petal bucket per biome on MED/HIGH!)
    const flCount = KK.LOW_END_LOD ? 0 : 18;
    for (let fi = 0; fi < flCount; fi++) {
      const fx = startX + this.hash2(cx * 31 + fi, cz * 17 + 7) * size;
      const fz = startZ + this.hash2(cx * 19 + 11, cz * 29 + fi) * size;
      const tFl = this.getTerrainInfo(fx, fz, false);
      if (!tFl || tFl.waterDepth > 0.05 || tFl.surface === "asphalt" || tFl.surface === "race_tarmac" || tFl.surface === "pavement" || tFl.surface === "sidewalk" || tFl.surface === "mud") continue;
      const bw = this.getBiomeWeights(fx, fz);
      if (!bw || bw.desert > 0.35 || bw.arctic > 0.35 || bw.volcanic > 0.35 || bw.mountains > 0.45) continue;
      let pKey, pMat;
      if (bw.taiga > 0.35) {
        pKey = "fl_p"; pMat = this.matFlPurple;
      } else if (bw.tropical > 0.35) {
        pKey = "fl_r"; pMat = this.matFlRed;
      } else {
        pKey = "fl_y"; pMat = this.matFlYellow;
      }
      const rxF = fx - (startX + size * 0.5), rzF = fz - (startZ + size * 0.5);
      const scF = 0.75 + this.hash2(fi, cx + cz) * 0.65;
      _pDummy.position.set(rxF, tFl.height, rzF);
      _pDummy.rotation.set(0, fi * 1.3, 0);
      _pDummy.scale.set(scF, scF, scF);
      _pDummy.updateMatrix();
      addInstPart("fl_s", this.geoFlowerStem, this.matFlowerStem, null, false, 0, 0.16, 0);
      addInstPart(pKey, this.geoFlowerPetal, pMat, null, false, 0, 0.36, 0, 0, 0, 0, 1.0, 0.65, 1.0);
    }

        // BREAKABLE ROADSIDE FENCES & GUARDRAILS (Wooden Post-and-Rail + Corrugated Metal!)
    const fences = [];
    const cMinX = startX, cMaxX = startX + size, cMinZ = startZ, cMaxZ = startZ + size;
    let fenceSeq = 0;
    const fenceSegs = roadSubset || this.roadSegments;
    for (let rIdx = 0; rIdx < fenceSegs.length; rIdx++) {
      const seg = fenceSegs[rIdx];
      if (seg.isCityGrid) continue;
      const si = seg._idx !== undefined ? seg._idx : rIdx;
      if (seg.maxX < cMinX || seg.minX > cMaxX || seg.maxZ < cMinZ || seg.minZ > cMaxZ) continue;
      // Place fences along ~55% of road segments (so some stretches stay open and others are fenced!)
      if (this.hash2(si * 19 + 3, 404) < 0.45) continue;

      const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 12) continue;
      const ux = dx / segLen, uz = dz / segLen;
      const nx = -uz, nz = ux;
      const yaw = Math.atan2(dx, dz);
      const isMetal = seg.isMountain || (this.hash2(si, 91) > 0.55);
      const offset = seg.width * 0.72 + 1.4;
      const step = 12.0; // Spaced cleanly along shoulder

      for (let dist = 8; dist < segLen - 8; dist += step) {
        const bx = seg.x0 + ux * dist, bz = seg.z0 + uz * dist;
        if (bx < cMinX + 4 || bx > cMaxX - 4 || bz < cMinZ + 4 || bz > cMaxZ - 4) continue;
        // Skip near towns, bridges, rivers, mega-bridge approaches
        let skip = false;
        for (const tw of KK.TOWNS) { if (Math.hypot(bx - tw.x, bz - tw.z) < 92) { skip = true; break; } }
        if (skip) continue;
        if (this.getBridgeInfo(bx, bz)) continue;
        if (this.getMegaBridgeInfo(bx, bz)) continue;
        if (this.getTunnelInfoAt && this.getTunnelInfoAt(bx, bz)) continue;
        if (KK.PEPEL_TUNNELS && bx > 63000 && bz < -62000) {
          let inTunZone = false;
          for (let ti = 0; ti < KK.PEPEL_TUNNELS.length; ti++) {
            const tun = KK.PEPEL_TUNNELS[ti];
            const along = tun.axis === "x" ? Math.abs(bx - tun.cx) : Math.abs(bz - tun.cz);
            const across = tun.axis === "x" ? Math.abs(bz - tun.cz) : Math.abs(bx - tun.cx);
            if (along < tun.len * 0.5 + 42 && across < tun.halfW + 20) { inTunZone = true; break; }
          }
          if (inTunZone) continue;
        }
        const rcF = this._getRiverChannelInto(bx, bz, this._riverOut);
        if (rcF.seg && rcF.dist < rcF.seg.halfWidth + 16) continue;

        for (const side of [-1, 1]) {
          fenceSeq++;
          const fenceId = `f_${cx}_${cz}_${si}_${fenceSeq}`;
          if (this.brokenFences.has(fenceId)) continue;
          const fx = bx + nx * side * offset;
          const fz = bz + nz * side * offset;
          // v17.3 Skip fences at road intersections / junctions so fences NEVER block crossing roads!
          let blocksOtherRoad = false;
          for (let oi = 0; oi < fenceSegs.length; oi++) {
            const oseg = fenceSegs[oi];
            if (oseg === seg) continue;
            if (fx < oseg.minX || fx > oseg.maxX || fz < oseg.minZ || fz > oseg.maxZ) continue;
            const odx = oseg.x1 - oseg.x0, odz = oseg.z1 - oseg.z0;
            const olen2 = odx * odx + odz * odz || 1;
            const ot = Math.max(0, Math.min(1, ((fx - oseg.x0) * odx + (fz - oseg.z0) * odz) / olen2));
            const opx = oseg.x0 + odx * ot, opz = oseg.z0 + odz * ot;
            if (Math.hypot(fx - opx, fz - opz) < (oseg.width * 0.95 + 6.5)) { blocksOtherRoad = true; break; }
          }
          if (blocksOtherRoad) continue;
          // v22 SLOPED TERRAIN-CONFORMING FENCES: Sample both fence endpoints & angle along hill slope!
          const hPosX = this.getTerrainInfo(fx - ux * 2.4, fz - uz * 2.4, false).height;
          const hNegX = this.getTerrainInfo(fx + ux * 2.4, fz + uz * 2.4, false).height;
          const fy = (hPosX + hNegX) * 0.5 - 0.05;
          const slopeZ = Math.max(-0.58, Math.min(0.58, Math.atan2(hPosX - hNegX, 4.8)));

          const frx = fx - (startX + size * 0.5), frz = fz - (startZ + size * 0.5);
          const fYaw = yaw + Math.PI * 0.5;
          _pDummy.rotation.order = "YXZ";
          _pDummy.position.set(frx, fy, frz); _pDummy.rotation.set(0, fYaw, slopeZ); _pDummy.scale.set(1, 1, 1); _pDummy.updateMatrix();
          const pMat = isMetal ? this.matFenceMetal : this.matFenceWood;
          const pKey = isMetal ? "fp_m" : "fp_w";
          for (const px of [-2.4, 0, 2.4]) {
            addInstPart(pKey, this.geoFencePost, pMat, fenceId, true, px, 0.65, 0);
          }
          if (isMetal) {
            addInstPart("fr_m", this.geoGuardRail, this.matFenceMetal, fenceId, true, 0, 0.85, 0);
          } else {
            addInstPart("fr_w", this.geoFenceRailW, this.matFenceWood, fenceId, true, 0, 1.05, 0);
            addInstPart("fr_w", this.geoFenceRailW, this.matFenceWood, fenceId, true, 0, 0.58, 0);
          }
          this.fenceMeshMap.set(fenceId, { instRefs: [], chunkKey, group, isMetal, rx: frx, ry: fy, rz: frz, yaw: fYaw });
          fences.push({ id: fenceId, x: fx, y: fy, z: fz, ux, uz, halfLen: 2.65, halfThick: 0.16, r: 2.8, isMetal, broken: false });
        }
      }
    }

    // Finalize all batched InstancedMeshes for this chunk (cuts ~1,200+ draw calls -> ~200-350!)
    for (const [bKey, bk] of instBuckets.entries()) {
      const cnt = bk.matrices.length;
      if (cnt === 0) continue;
      const im = new THREE.InstancedMesh(bk.geo, bk.mat, cnt);
      for (let i = 0; i < cnt; i++) {
        im.setMatrixAt(i, bk.matrices[i]);
        const ow = bk.owners[i];
        const map = ow.isFence ? this.fenceMeshMap : this.treeMeshMap;
        const entry = map.get(ow.id);
        if (entry && entry.instRefs) entry.instRefs.push({ im, idx: i });
      }
      im.instanceMatrix.needsUpdate = true;
      // Three.js r128 frustum culling ignores InstancedMesh.boundingSphere and uses base geometry's tiny origin sphere!
      im.frustumCulled = false;
      if (bKey.startsWith("fl_")) {
        im.userData._isClutter = true;
        if (this._lastClutterAirborne || (this._lastClutterCx !== undefined && (Math.abs(cx - this._lastClutterCx) > 1 || Math.abs(cz - this._lastClutterCz) > 1))) im.visible = false;
      }
      im.matrixAutoUpdate = false;
      im.updateMatrix();
      group.add(im);
    }

    // Precompute chunk-level feature overlap flags so getTerrainInfo fast-path skips bridge/ramp/port loops on >95% of chunks!
    const endX = startX + size, endZ = startZ + size;
    let hasBridge = false;
    if (KK.BRIDGES) {
      for (let i = 0; i < KK.BRIDGES.length; i++) {
        const br = KK.BRIDGES[i];
        const reach = Math.max(br.length * 0.5 + 52.0, 132.0);
        if (br.x + reach >= startX && br.x - reach <= endX && br.z + reach >= startZ && br.z - reach <= endZ) {
          hasBridge = true;
          break;
        }
      }
    }
    let hasRamp = false;
    if (KK.LANDMARKS) {
      for (let i = 0; i < KK.LANDMARKS.length; i++) {
        const lm = KK.LANDMARKS[i];
        if (!lm.hasRamp || lm._baseH === undefined) continue;
        if (lm.x + 36 >= startX && lm.x - 36 <= endX && lm.z + 36 >= startZ && lm.z - 36 <= endZ) {
          hasRamp = true;
          break;
        }
      }
    }
    let hasPort = false;
    if (KK.PORTS) {
      for (let i = 0; i < KK.PORTS.length; i++) {
        const pt = KK.PORTS[i];
        if (pt.x + 76 >= startX && pt.x - 76 <= endX && pt.z + 76 >= startZ && pt.z - 76 <= endZ) {
          hasPort = true;
          break;
        }
      }
    }
    let hasMegaBridge = false;
    if (this.megaBridge) {
      const mb = this.megaBridge;
      if (mb.maxX >= startX && mb.minX <= endX && mb.maxZ >= startZ && mb.minZ <= endZ) {
        // Check tight distance from chunk center to Mega-Bridge axis segment
        const cmx = startX + size * 0.5, cmz = startZ + size * 0.5;
        const along = Math.max(0, Math.min(mb.totalLen, (cmx - mb.startX) * mb.dirX + (cmz - mb.startZ) * mb.dirZ));
        const dMb = Math.hypot(cmx - (mb.startX + mb.dirX * along), cmz - (mb.startZ + mb.dirZ * along));
        if (dMb <= size * 0.85 + mb.halfWidth + 45) hasMegaBridge = true;
      }
    }
    let hasCityOverpass = false;
    if (KK.ZOLOTOY_CITY) {
      const zc = KK.ZOLOTOY_CITY;
      const reachZ = (zc.halfSpan || 1680) + 220;
      if (zc.cx + reachZ >= startX && zc.cx - reachZ <= endX && zc.cz + reachZ >= startZ && zc.cz - reachZ <= endZ) {
        hasCityOverpass = true;
      }
    }
    if (!hasCityOverpass && KK.ZOLOTOY_AIRPORT) {
      const za = KK.ZOLOTOY_AIRPORT;
      if (za.cx + za.halfX + 80 >= startX && za.cx - za.halfX - 80 <= endX && za.cz + za.halfZ + 80 >= startZ && za.cz - za.halfZ - 80 <= endZ) {
        hasCityOverpass = true;
      }
    }
    if (!hasCityOverpass && this.cityOverpasses && this.cityOverpasses.length > 0) {
      for (let i = 0; i < this.cityOverpasses.length; i++) {
        const ov = this.cityOverpasses[i];
        const reach = ov.flatHalf + ov.rampLen + 10;
        if (ov.cx + reach >= startX && ov.cx - reach <= endX && ov.cz + reach >= startZ && ov.cz - reach <= endZ) {
          hasCityOverpass = true;
          break;
        }
      }
    }

    if (this._mergeStaticGroupByMaterial) {
      group.updateMatrixWorld(true);
      const _cSkip = new Set();
      if (mesh) _cSkip.add(mesh);
      this._mergeStaticGroupByMaterial(group, _cSkip, { castShadow: false, receiveShadow: false });
    }
    let _minH = Infinity, _maxH = -Infinity;
    if (heights && heights.length) {
      for (let hi = 0; hi < heights.length; hi += 4) {
        const hv = heights[hi];
        if (hv < _minH) _minH = hv;
        if (hv > _maxH) _maxH = hv;
      }
    }
    if (!Number.isFinite(_minH)) { _minH = -40; _maxH = 80; }
    const _topH = _maxH + 45; // 45m headroom for tallest Siberian pines / cliffs
    const _cullMidY = (_minH + _topH) * 0.5;
    const _cullRad = Math.hypot(size * 0.72, (_topH - _minH) * 0.5) + 52;
    this.rootGroup.add(group);
    this._activeRoadSegs = null;
    this._inChunkBuild = false;
    return {
      group, mesh, heights,
      _cullMidY, _cullRad,
      surfaceCodes: meta ? meta.surfaceCodes : null,
      mudDepths: (meta && meta.hasMud) ? meta.mudDepths : null,
      potholeDepths: (meta && meta.hasPotholes) ? meta.potholeDepths : null,
      waterSurfaceYs: meta ? meta.waterSurfaceYs : null,
      hasBridge, hasRamp, hasPort, hasMegaBridge, hasCityOverpass,
      biomeWeights: bCenter,
      trees, colliders, fences
    };
  },

  damageTreesAt(gx, gy, gz, dmg = 35, blastRad = 0, dirX = 1, dirZ = 0) {
    const res = { hit: false, broken: [] };
    if (!this.activeColliders || this.activeColliders.length === 0) return res;
    const isBlast = blastRad > 0.5;
    for (let i = 0; i < this.activeColliders.length; i++) {
      const c = this.activeColliders[i];
      if (c.broken || c.kind !== "tree") continue;
      const dx = c.x - gx, dz = c.z - gz;
      const hitR = (c.r || 0.55) + (isBlast ? blastRad : 0.95);
      if (Math.abs(dx) > hitR || Math.abs(dz) > hitR) continue;
      const d = Math.hypot(dx, dz);
      if (d > hitR) continue;
      if (!isBlast && (gy < c.y - 0.5 || gy > c.y + (c.h || 7.5) + 0.8)) continue;
      if (isBlast && Math.abs(gy - c.y) > Math.max(10.0, blastRad * 1.1)) continue;

      res.hit = true;
      const falloff = isBlast ? Math.max(0.25, 1.0 - d / hitR) : 1.0;
      if (typeof c.hp !== "number") c.hp = 100;
      c.hp -= dmg * falloff;
      if (c.hp <= 0) {
        const fx = isBlast && d > 0.2 ? dx : dirX;
        const fz = isBlast && d > 0.2 ? dz : dirZ;
        this.knockDownTree(c.id, fx, fz);
        res.broken.push({ treeId: c.id, x: c.x, y: c.y, z: c.z, dirX: fx, dirZ: fz });
      }
      if (!isBlast) break;
    }
    return res;
  },

  knockDownTree(treeId, dirX = 1, dirZ = 0) {
    if (!treeId || this.brokenTrees.has(treeId)) return;
    this.brokenTrees.add(treeId);
    for (let i = 0; i < this.activeColliders.length; i++) {
      if (this.activeColliders[i].id === treeId) {
        this.activeColliders[i].broken = true;
      }
    }
    const entry = this.treeMeshMap.get(treeId);
    if (entry) {
      let fallMesh = entry.mesh || null;
      if (!fallMesh && entry.instRefs && entry.instRefs.length > 0) {
        if (!this._zeroMat4) this._zeroMat4 = new THREE.Matrix4().makeScale(0, 0, 0);
        for (const ref of entry.instRefs) {
          ref.im.setMatrixAt(ref.idx, this._zeroMat4);
          ref.im.instanceMatrix.needsUpdate = true;
        }
        // Spawn lightweight falling tree mesh so smashing trees looks identical!
        if (entry.group) {
          const tGrp = new THREE.Group();
          const st = entry.style || "pine";
          if (st === "cactus") {
            tGrp.add(new THREE.Mesh(this.geoCactus, this.matCactus));
          } else if (st === "ice") {
            const sp = new THREE.Mesh(this.geoIceSpire, this.matGlacierIce); sp.position.y = 3.6; tGrp.add(sp);
          } else if (st === "dead") {
            tGrp.add(new THREE.Mesh(this.geoTrunk, this.matObsidian));
          } else if (st === "acacia") {
            const trk = new THREE.Mesh(this.geoPalmSeg, this.matAcaciaBark); trk.scale.set(1.25, 1.55, 1.25); trk.position.y = 2.1; tGrp.add(trk);
            const c1 = new THREE.Mesh(this.geoAcaciaCanopy, this.matAcaciaLeaf); c1.position.y = 4.4; tGrp.add(c1);
          } else if (st === "palm") {
            const p1 = new THREE.Mesh(this.geoPalmSeg, this.matPalmTrunk); p1.position.y = 2.8; p1.scale.y = 2.4; tGrp.add(p1);
          } else {
            const fMat = st === "snowpine" ? this.matSnowPine : this.matPine;
            tGrp.add(new THREE.Mesh(this.geoTrunk, this.matTrunk));
            tGrp.add(new THREE.Mesh(this.geoPine1, fMat));
            tGrp.add(new THREE.Mesh(this.geoPine2, fMat));
          }
          const s = entry.scale || 1.0;
          tGrp.scale.set(s, s, s);
          tGrp.position.set(entry.rx, entry.ry, entry.rz);
          entry.group.add(tGrp);
          fallMesh = tGrp;
        }
      }
      if (fallMesh) {
        const len = Math.hypot(dirX, dirZ) || 1;
        this.fallingTrees.push({
          mesh: fallMesh,
          ax: -dirZ / len,
          az: dirX / len,
          angle: 0,
          timer: 2.8
        });
      }
    }
  },

  updateFallingTrees(dt) {
    for (let i = this.fallingTrees.length - 1; i >= 0; i--) {
      const ft = this.fallingTrees[i];
      ft.timer -= dt;
      if (ft.angle < Math.PI * 0.48) {
        ft.angle = Math.min(Math.PI * 0.48, ft.angle + dt * 3.4);
        ft.mesh.rotation.x = ft.ax * ft.angle;
        ft.mesh.rotation.z = ft.az * ft.angle;
      }
      if (ft.timer <= 0) {
        ft.mesh.visible = false;
        this.fallingTrees.splice(i, 1);
      }
    }
  },

  smashFence(fenceId, dirX = 1, dirZ = 0) {
    if (!fenceId || this.brokenFences.has(fenceId)) return;
    this.brokenFences.add(fenceId);
    for (let i = 0; i < this.activeFences.length; i++) {
      if (this.activeFences[i].id === fenceId) this.activeFences[i].broken = true;
    }
    const entry = this.fenceMeshMap.get(fenceId);
    if (entry) {
      let flyMesh = entry.mesh || null;
      if (!flyMesh && entry.instRefs && entry.instRefs.length > 0) {
        if (!this._zeroMat4) this._zeroMat4 = new THREE.Matrix4().makeScale(0, 0, 0);
        for (const ref of entry.instRefs) {
          ref.im.setMatrixAt(ref.idx, this._zeroMat4);
          ref.im.instanceMatrix.needsUpdate = true;
        }
        if (entry.group) {
          const fGrp = new THREE.Group();
          fGrp.position.set(entry.rx, entry.ry, entry.rz);
          fGrp.rotation.y = entry.yaw || 0;
          const pMat = entry.isMetal ? this.matFenceMetal : this.matFenceWood;
          for (const px of [-2.4, 0, 2.4]) {
            const post = new THREE.Mesh(this.geoFencePost, pMat);
            post.position.set(px, 0.65, 0); fGrp.add(post);
          }
          if (entry.isMetal) {
            const rail = new THREE.Mesh(this.geoGuardRail, this.matFenceMetal);
            rail.position.set(0, 0.85, 0); fGrp.add(rail);
          } else {
            const r1 = new THREE.Mesh(this.geoFenceRailW, this.matFenceWood); r1.position.set(0, 1.05, 0); fGrp.add(r1);
            const r2 = new THREE.Mesh(this.geoFenceRailW, this.matFenceWood); r2.position.set(0, 0.58, 0); fGrp.add(r2);
          }
          entry.group.add(fGrp);
          flyMesh = fGrp;
        }
      }
      if (flyMesh) {
        const len = Math.hypot(dirX, dirZ) || 1;
        this.fallingFences.push({
          mesh: flyMesh,
          vx: (dirX / len) * 9.5 + (Math.random() - 0.5) * 3.0,
          vy: 4.2 + Math.random() * 2.5,
          vz: (dirZ / len) * 9.5 + (Math.random() - 0.5) * 3.0,
          rx: (Math.random() - 0.5) * 6.0,
          rz: (Math.random() - 0.5) * 6.0,
          timer: 2.2
        });
      }
    }
  },

  updateFallingFences(dt) {
    for (let i = this.fallingFences.length - 1; i >= 0; i--) {
      const ff = this.fallingFences[i];
      ff.timer -= dt;
      ff.vy -= 14.0 * dt;
      ff.mesh.position.x += ff.vx * dt;
      ff.mesh.position.y += ff.vy * dt;
      ff.mesh.position.z += ff.vz * dt;
      ff.mesh.rotation.x += ff.rx * dt;
      ff.mesh.rotation.z += ff.rz * dt;
      if (ff.timer <= 0) {
        ff.mesh.visible = false;
        this.fallingFences.splice(i, 1);
      }
    }
  }
});
