// ============================================================================
// js/start_menu.js (v18.5 ONLINE) — Atmospheric 3-Biome Horror Title Menu, Interactive
// Clean Spawn Map (Roads, Rivers & Settlements Only + Survivability Ratings) &
// Account Password Management
// ============================================================================
window.KK = window.KK || {};

KK.StartMenu = class StartMenu {
  constructor(game) {
    this.game = game;
    this.isOpen = true;
    this.activeTab = "character"; // character -> identity -> deploy -> settings
    this.deployStep = "rig";      // rig | map
    this.selectedTownId = 0;
    this.selectedPortId = null;
    this.mapZoom = 1.0;
    this.mapPanX = 0;
    this.mapPanZ = 0;
    this._mapDragging = false;
    this._mapDragMoved = false;
    this._mapLastX = 0;
    this._mapLastY = 0;
    this.selectedVehicleId = game.activeVehicleId || "uaz452";
    this.animT = 0;
    this._raf = null;
    this._previewMode = null;
    this._previewRenderer = null;
    this._previewScene = null;
    this._previewCamera = null;
    this._previewSubject = null;
    this._previewYaw = 0.35;
    this._previewDragging = false;
    this._previewLastX = 0;
    this._faceDataUrlCache = {};

    this.overlay = document.getElementById("start-menu-overlay");
    this.canvas = document.getElementById("start-menu-canvas");
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;

    this._seedSceneData();
    this._bindMenuEvents();
    this.open();
  }

  _seedSceneData() {
    this.trees = [];
    for (let i = 0; i < 64; i++) {
      this.trees.push({
        x: (i / 64) + (Math.sin(i * 19.7) * 0.012),
        layer: i % 3,
        h: 0.14 + (Math.abs(Math.sin(i * 7.3)) * 0.18),
        swayOff: i * 0.7
      });
    }
    this.snow = [];
    for (let i = 0; i < 95; i++) {
      this.snow.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.05 + Math.random() * 0.12, vx: -0.02 - Math.random() * 0.04 });
    }
    this.sand = [];
    for (let i = 0; i < 75; i++) {
      this.sand.push({ x: Math.random(), y: 0.45 + Math.random() * 0.55, len: 8 + Math.random() * 22, v: 0.14 + Math.random() * 0.22 });
    }
  }

  _bindMenuEvents() {
    window.addEventListener("resize", () => this._resizeCanvas());
    document.querySelectorAll(".sm-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.goToTab(btn.dataset.smtab);
      });
    });
  }

  goToTab(tabName) {
    this.activeTab = tabName || "character";
    if (this.activeTab === "deploy") this.deployStep = "rig";
    document.querySelectorAll(".sm-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.smtab === this.activeTab));
    this.renderTab();
  }

  _disposePreview3D() {
    // Detach the single reusable preview canvas from DOM WITHOUT destroying/recreating WebGL contexts!
    // (Prevents Chrome/Firefox "Too many active WebGL contexts. Oldest context will be lost." forever!)
    if (this._previewScene && this._previewSubject) {
      this._previewScene.remove(this._previewSubject);
      if (this.game && this.game._disposeObject3D) {
        this.game._disposeObject3D(this._previewSubject);
      }
      this._previewSubject = null;
    }
    if (this._previewRenderer) {
      if (this._previewRenderer.renderLists) this._previewRenderer.renderLists.dispose();
      // Shrink idle preview framebuffer to 1x1 while gameplay is active to free GPU VRAM
      if (!this.isOpen) this._previewRenderer.setSize(1, 1, false);
    }
    if (this._sharedPreviewCanvas && this._sharedPreviewCanvas.parentNode) {
      this._sharedPreviewCanvas.parentNode.removeChild(this._sharedPreviewCanvas);
    }
    this._previewMode = null;
  }

  _ensureSharedPreviewRenderer() {
    if (this._previewRenderer && this._sharedPreviewCanvas) return true;
    if (typeof THREE === "undefined") return false;
    const cv = document.createElement("canvas");
    cv.width = 360;
    cv.height = 350;
    cv.style.width = "100%";
    cv.style.height = "auto";
    cv.style.display = "block";
    cv.style.cursor = "grab";

    const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    // Bind drag-to-spin listeners ONCE for the lifetime of the app (zero listener leaks!)
    cv.addEventListener("mousedown", (e) => {
      this._previewDragging = true;
      this._previewLastX = e.clientX;
      cv.style.cursor = "grabbing";
    });
    window.addEventListener("mousemove", (e) => {
      if (!this._previewDragging) return;
      this._previewYaw += (e.clientX - this._previewLastX) * 0.014;
      this._previewLastX = e.clientX;
    });
    window.addEventListener("mouseup", () => {
      if (this._previewDragging) {
        this._previewDragging = false;
        cv.style.cursor = "grab";
      }
    });

    this._sharedPreviewCanvas = cv;
    this._previewRenderer = renderer;
    return true;
  }

  _getFaceThumbUrl(faceId, skinHex) {
    const key = `${faceId}|${skinHex || "#e6b89c"}`;
    if (this._faceDataUrlCache[key]) return this._faceDataUrlCache[key];
    if (KK.VehicleBuilder && KK.VehicleBuilder.createCharacterFaceTexture) {
      const tex = KK.VehicleBuilder.createCharacterFaceTexture(faceId, skinHex || "#e6b89c");
      if (tex && tex.image && tex.image.toDataURL) {
        const url = tex.image.toDataURL("image/png");
        this._faceDataUrlCache[key] = url;
        tex.dispose();
        return url;
      }
    }
    return "";
  }

  _mountPreview3D(canvasId, mode) {
    if (!this._ensureSharedPreviewRenderer()) return;
    const placeholder = document.getElementById(canvasId);
    if (!placeholder || !placeholder.parentNode) return;

    const w = parseInt(placeholder.getAttribute("width"), 10) || (mode === "character" ? 290 : 360);
    const h = parseInt(placeholder.getAttribute("height"), 10) || (mode === "character" ? 350 : 210);
    const cv = this._sharedPreviewCanvas;
    cv.id = canvasId;
    cv.width = w;
    cv.height = h;
    placeholder.parentNode.replaceChild(cv, placeholder);
    this._previewRenderer.setSize(w, h, false);

    // Rebuild lightweight Three.js scene (0 new WebGL contexts created!)
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(mode === "character" ? 34 : 38, w / h, 0.1, 100);
    if (mode === "character") {
      cam.position.set(0, 1.32, 3.65);
      cam.lookAt(0, 1.05, 0);
    } else {
      cam.position.set(0, 2.65, 7.6);
      cam.lookAt(0, 0.72, 0);
    }

    const hemi = new THREE.HemisphereLight(0xd8f3ff, 0x162436, 1.05);
    scene.add(hemi);
    const keyL = new THREE.DirectionalLight(0xfff1d6, 1.25);
    keyL.position.set(4, 7, 5);
    scene.add(keyL);
    const rimL = new THREE.DirectionalLight(0x00e5ff, 0.85);
    rimL.position.set(-5, 3, -4);
    scene.add(rimL);

    const pedR = mode === "character" ? 0.92 : 3.45;
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(pedR, pedR * 1.08, 0.14, 32),
      new THREE.MeshStandardMaterial({ color: 0x0e1824, roughness: 0.55, metalness: 0.45 })
    );
    ped.position.y = -0.07;
    scene.add(ped);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(pedR * 0.94, pedR * 1.03, 36),
      new THREE.MeshBasicMaterial({ color: mode === "character" ? 0x00f0ff : 0xffd166, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.008;
    scene.add(ring);

    this._previewScene = scene;
    this._previewCamera = cam;
    this._previewMode = mode;

    if (mode === "character") this._refreshCharacterPreviewMesh();
    else this._refreshVehiclePreviewMesh();
  }

  _refreshCharacterPreviewMesh() {
    if (!this._previewScene || this._previewMode !== "character") return;
    if (this._previewSubject) {
      this._previewScene.remove(this._previewSubject);
      this._previewSubject = null;
    }
    const g = this.game;
    const prof = g.characterProfile || KK.DEFAULT_CHARACTER;
    const cs = (g.network && g.network.callsign) ? g.network.callsign : "";
    const av = KK.VehicleBuilder.buildHumanAvatar(cs, null, prof);
    // Hide floating nametag in close-up creator preview
    av.children.forEach((c) => { if (c.isSprite) c.visible = false; });
    av.rotation.y = this._previewYaw;
    this._previewScene.add(av);
    this._previewSubject = av;
  }

  _refreshVehiclePreviewMesh() {
    if (!this._previewScene || this._previewMode !== "vehicle") return;
    if (this._previewSubject) {
      this._previewScene.remove(this._previewSubject);
      this._previewSubject = null;
    }
    const g = this.game;
    const vid = this.selectedVehicleId || g.activeVehicleId || "uaz452";
    const vst = (g.ownedVehicles && g.ownedVehicles[vid]) ? g.ownedVehicles[vid] : KK.createDefaultVehicleState(vid);
    const rig = KK.VehicleBuilder.buildVehicle(vid, vst, false, true);
    if (!rig || !rig.root) return;
    // Strip un-posed strut/arm helper meshes ("red jack") and settle chassis cleanly on turntable!
    if (rig.chassis) rig.chassis.position.y = -0.34;
    if (rig.wheelAssemblies) {
      for (const wa of rig.wheelAssemblies) {
        if (wa.strutMesh) wa.strutMesh.visible = false;
        if (wa.armMesh) wa.armMesh.visible = false;
      }
    }
    const wrap = new THREE.Group();
    wrap.add(rig.root);
    // Auto-fit scale & ground offset based on bounding box
    const box = new THREE.Box3().setFromObject(rig.root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.z, size.y * 1.4, 3.2);
    const fitScale = 4.6 / maxDim;
    rig.root.scale.setScalar(fitScale);
    rig.root.position.set(-center.x * fitScale, -box.min.y * fitScale + 0.02, -center.z * fitScale);
    wrap.rotation.y = this._previewYaw;
    this._previewScene.add(wrap);
    this._previewSubject = wrap;
  }

  updateCharField(field, value, rerenderUi = false) {
    const patch = {};
    patch[field] = (field === "height" || field === "width") ? parseFloat(value) : value;
    if (field === "gender") {
      const gKey = value === "female" ? "female" : "male";
      const tops = (KK.SHIRT_PATTERNS && KK.SHIRT_PATTERNS[gKey]) || [];
      const bots = (KK.PANTS_PATTERNS && KK.PANTS_PATTERNS[gKey]) || [];
      if (tops.length) patch.shirtPattern = tops[0].id;
      if (bots.length) patch.pantsPattern = bots[0].id;
    }
    this.game.applyCharacterProfile(patch);
    if (rerenderUi) {
      this.renderTab();
    } else {
      this._refreshCharacterPreviewMesh();
      const hLbl = document.getElementById("sm-char-height-val");
      const wLbl = document.getElementById("sm-char-width-val");
      const p = this.game.characterProfile || {};
      if (hLbl) hLbl.textContent = Math.round((p.height || 1) * 100) + "%";
      if (wLbl) wLbl.textContent = Math.round((p.width || 1) * 100) + "%";
    }
  }

  randomizeCharacter() {
    const genders = ["male", "female"];
    const gender = genders[Math.floor(Math.random() * 2)];
    const faces = (KK.CHARACTER_FACES || []).filter((f) => f.gender === gender);
    const faceId = faces.length ? faces[Math.floor(Math.random() * faces.length)].id : "m_stoic";
    const shirts = ["#d96b27", "#2b59c3", "#2a9d8f", "#c1121f", "#5a4d41", "#7209b7", "#e9c46a", "#3a5a40"];
    const pants = ["#1f2937", "#2b3a4a", "#3d342c", "#1e3a5f", "#2f3e46", "#374151"];
    const hairs = ["#1f1510", "#3b2314", "#6b3e26", "#c49a52", "#9e3b24", "#1b1d24", "#b8c0cc"];
    const skins = ["#f4ceb6", "#e6b89c", "#d49b76", "#b57c56", "#8c593b"];
    const tops = (KK.SHIRT_PATTERNS && KK.SHIRT_PATTERNS[gender]) || [];
    const bots = (KK.PANTS_PATTERNS && KK.PANTS_PATTERNS[gender]) || [];
    this.game.applyCharacterProfile({
      gender,
      faceId,
      shirtColor: shirts[Math.floor(Math.random() * shirts.length)],
      pantsColor: pants[Math.floor(Math.random() * pants.length)],
      shirtPattern: tops.length ? tops[Math.floor(Math.random() * tops.length)].id : undefined,
      pantsPattern: bots.length ? bots[Math.floor(Math.random() * bots.length)].id : undefined,
      hairColor: hairs[Math.floor(Math.random() * hairs.length)],
      skinColor: skins[Math.floor(Math.random() * skins.length)],
      height: +(0.90 + Math.random() * 0.22).toFixed(2),
      width: +(0.88 + Math.random() * 0.24).toFixed(2)
    });
    this.renderTab();
  }

  continueAsFreelancer() {
    const uEl = document.getElementById("sm-acc-user");
    const cs = (uEl && uEl.value.trim()) ? uEl.value.trim().slice(0, 18) : ((this.game.network && this.game.network.callsign) || "DRIVER");
    if (this.game.network) this.game.network.callsign = cs;
    try { localStorage.setItem("kk_callsign", cs); } catch (_) {}
    const hudCs = document.getElementById("lan-callsign-input");
    if (hudCs) hudCs.value = cs;
    this.goToTab("deploy");
  }

  _resizeCanvas() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  open() {
    this.isOpen = true;
    this.deployStep = "rig";
    if (!this._hasDeployedOnce) this.activeTab = "character";
    this.selectedVehicleId = this.game.activeVehicleId || "uaz452";
    document.querySelectorAll(".sm-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.smtab === this.activeTab));
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    if (this.overlay) this.overlay.classList.remove("hidden");
    document.body.classList.add("start-menu-open");
    this._resizeCanvas();
    this.renderTab();
    if (!this._raf) this._tick(performance.now());
  }

  _applyMenuNetworkInputs() {
    const g = this.game;
    const csInput = document.getElementById("sm-callsign-input");
    if (csInput && csInput.value.trim()) {
      const cs = csInput.value.trim().slice(0, 18);
      if (g.network) g.network.callsign = cs;
      localStorage.setItem("kk_callsign", cs);
      const hudCs = document.getElementById("lan-callsign-input");
      if (hudCs) hudCs.value = cs;
    }
    const hostInput = document.getElementById("sm-host-input");
    const code = hostInput ? hostInput.value.trim() : "";
    if (code && g.network && g.network.roomCode !== code.toUpperCase()) {
      localStorage.setItem("kk_room_code", code.toUpperCase());
      const hudH = document.getElementById("lan-host-input");
      if (hudH) hudH.value = code.toUpperCase();
      g.network.joinRoom(code, g.network.callsign);
    }
  }

  goToSpawnMap() {
    this._applyMenuNetworkInputs();
    this.deployStep = "map";
    this.renderTab();
  }

  quickDeploy() {
    this._applyMenuNetworkInputs();
    if (this.game && !this.game.tutorialComplete) {
      this.selectedTownId = 0;
      this.selectedPortId = null;
    }
    this.closeAndDeploy();
  }

  backToRigStep() {
    this.deployStep = "rig";
    this.renderTab();
  }

  closeAndDeploy() {
    const g = this.game;
    if (this.selectedVehicleId && g.ownedVehicles[this.selectedVehicleId] && g.activeVehicleId !== this.selectedVehicleId) {
      g.switchVehicle(this.selectedVehicleId, true);
    }

    const selPort = this.selectedPortId ? (KK.PORTS || []).find((p) => p.id === this.selectedPortId) : null;
    const tw = KK.TOWNS[this.selectedTownId] || KK.TOWNS[0];
    const destName = selPort ? ("⚓ " + selPort.name) : tw.name;
    const destX = selPort ? (selPort.approachX !== undefined ? selPort.approachX : selPort.x) : tw.x;
    const destZ = selPort ? (selPort.approachZ !== undefined ? selPort.approachZ : selPort.z) : (tw.z + 18);

    if (!this._hasDeployedOnce || this._spawnTownChanged) {
      const sy = g.world.getTerrainInfo(destX, destZ, true).height;
      g.vehicle.pos.set(destX, sy + 1.35, destZ);
      g.vehicle.vel.set(0, 0, 0);
      g.vehicle.angVel.set(0, 0, 0);
      g.vehicle.quat.set(0, 0, 0, 1);
      g.world.updateChunks(destX, destZ, true);
      this._hasDeployedOnce = true;
      this._spawnTownChanged = false;
    }

    this.isOpen = false;
    this._disposePreview3D();
    if (this.overlay) this.overlay.classList.add("hidden");
    document.body.classList.remove("start-menu-open");
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    g.audio.init();
    g.ui.toast(`Deployed to ${destName} in ${KK.VEHICLES[g.activeVehicleId].name}!`);
  }

  selectStartRig(vid) {
    if (!this.game.ownedVehicles[vid]) return;
    this.selectedVehicleId = vid;
    if (this.activeTab === "deploy" && this.deployStep === "rig" && this._previewMode === "vehicle") {
      document.querySelectorAll(".sm-rig-chip").forEach((el) => {
        el.classList.toggle("selected", el.dataset.vid === vid);
      });
      this._refreshVehiclePreviewMesh();
      this._updateVehiclePreviewInfo();
    } else {
      this.renderTab();
    }
  }

  _updateVehiclePreviewInfo() {
    const info = document.getElementById("sm-veh-preview-info");
    if (!info) return;
    const vid = this.selectedVehicleId || this.game.activeVehicleId || "uaz452";
    const v = KK.VEHICLES[vid];
    const vst = (this.game.ownedVehicles && this.game.ownedVehicles[vid]) || null;
    if (!v) return;
    const eng = KK.ENGINES[(vst && vst.engineId) || v.stockEngineId];
    info.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <b style="color:#ffd166;font-size:13.5px;">${v.name}</b>
        <span class="badge">${v.category}</span>
      </div>
      <div class="small muted" style="margin-top:3px;">${eng ? `${eng.stockHp} HP • ${eng.baseTorqueNm} Nm (${eng.layout})` : ""} • ${(v.massKg || 2000).toLocaleString()} kg</div>`;
  }

  selectStartTown(tid) {
    this.selectedTownId = parseInt(tid, 10) || 0;
    if (this.game && !this.game.tutorialComplete && this.selectedTownId !== 0) {
        this.selectedTownId = 0;
        if (this.game.ui) this.game.ui.toast("Complete (or Skip) the HQ Tutorial to unlock other spawn towns!", true);
      }
      this._spawnTownChanged = true;
    this._drawSpawnMap();
    this._updateSpawnTownCard();
  }

  _updateSpawnTownCard() {
    const card = document.getElementById("sm-spawn-town-card");
    if (!card) return;
    const rig = KK.VEHICLES[this.selectedVehicleId] || KK.VEHICLES.uaz452;
    const selPort = this.selectedPortId ? (KK.PORTS || []).find((p) => p.id === this.selectedPortId) : null;
    if (selPort) {
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <b style="font-size:15px;color:#00e5ff;">⚓ ${selPort.name}</b>
          <span style="padding:2px 8px;border-radius:4px;font-family:monospace;font-size:11px;font-weight:800;color:#081016;background:#00e5ff;">OCEAN PORT • BOAT SUMMON</span>
        </div>
        <div class="small muted" style="margin-top:5px;">Deploys directly at the coastal pier entrance! Drive onto the glowing cyan pad &amp; press [F] to unlock &amp; summon the Zubr Hovercraft, Serna Barge, Patrol Boat, or Strela-X1 Speedboat.</div>
        <div class="small" style="margin-top:6px;color:#80faff;"><b>Selected Rig:</b> ${rig.name}</div>`;
      return;
    }
    const tw = KK.TOWNS[this.selectedTownId] || KK.TOWNS[0];
    const score = tw.survScore || 50;
    const col = tw.survColor || "#ffd166";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <b style="font-size:15px;color:#f0f6fc;">${tw.name}</b>
        <span style="padding:2px 8px;border-radius:4px;font-family:monospace;font-size:11px;font-weight:800;color:#081016;background:${col};">SURVIVABILITY: ${tw.survivability || "MODERATE"} (${score}%)</span>
      </div>
      <div class="sm-surv-track"><div class="sm-surv-fill" style="width:${score}%;background:${col};"></div></div>
      <div class="small muted" style="margin-top:5px;">${tw.survNote || tw.desc}</div>
      <div class="small" style="margin-top:6px;color:#80faff;"><b>Selected Rig:</b> ${rig.name}</div>`;
  }

  zoomSpawnMap(mult) {
    this.mapZoom = Math.max(0.85, Math.min(8.5, this.mapZoom * mult));
    this._drawSpawnMap();
  }

  resetSpawnMap() {
    this.mapZoom = 1.0;
    this.mapPanX = 0;
    this.mapPanZ = 0;
    this._drawSpawnMap();
  }

  focusSpawnIsland(islandId) {
    const isl = (KK.ISLANDS || []).find((x) => x.id === islandId);
    if (!isl) { this.resetSpawnMap(); return; }
    this.mapPanX = isl.cx;
    this.mapPanZ = isl.cz;
    this.mapZoom = islandId === 0 ? 1.85 : (isl.rx < 7000 ? 6.0 : 3.8);
    this._drawSpawnMap();
  }

  // ZOOMABLE & PANNABLE ARCHIPELAGO SPAWN MAP (Scroll to Zoom, Drag to Pan, Click Town!)
  _drawSpawnMap() {
    const cv = document.getElementById("sm-spawn-map-canvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    const baseSpanX = 196000 / this.mapZoom;
    const baseSpanZ = (baseSpanX * H) / W;
    const minX = this.mapPanX - baseSpanX * 0.5;
    const minZ = this.mapPanZ - baseSpanZ * 0.5;
    const toPx = (gx, gz) => [
      ((gx - minX) / baseSpanX) * W,
      ((gz - minZ) / baseSpanZ) * H
    ];

    ctx.fillStyle = "#081c2e"; ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(90, 140, 180, 0.10)"; ctx.lineWidth = 1;
    const gridStep = this.mapZoom > 3.5 ? 5000 : (this.mapZoom > 1.8 ? 10000 : 20000);
    const gx0 = Math.floor(minX / gridStep) * gridStep;
    const gz0 = Math.floor(minZ / gridStep) * gridStep;
    for (let x = gx0; x <= minX + baseSpanX; x += gridStep) {
      const [px] = toPx(x, 0);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
    }
    for (let z = gz0; z <= minZ + baseSpanZ; z += gridStep) {
      const [, py] = toPx(0, z);
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
    }

    if (KK.ISLANDS) {
      for (const isl of KK.ISLANDS) {
        const [ix, iy] = toPx(isl.cx, isl.cz);
        const rxPx = (isl.rx / baseSpanX) * W;
        const ryPx = (isl.rz / baseSpanZ) * H;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ix, iy, rxPx, ryPx, 0, 0, Math.PI * 2);
        const fillCol = isl.biome === "tropical" ? "rgba(38, 138, 72, 0.44)"
          : (isl.biome === "savanna" ? "rgba(186, 148, 56, 0.42)"
          : (isl.biome === "arctic" ? "rgba(165, 208, 232, 0.40)"
          : (isl.biome === "radioactive" ? "rgba(110, 140, 42, 0.48)" : "rgba(58, 76, 62, 0.44)")));
        ctx.fillStyle = fillCol;
        ctx.fill();
        ctx.strokeStyle = "rgba(120, 205, 230, 0.48)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = isl.labelColor || "#cfe3f2";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(isl.name.toUpperCase(), ix, iy - ryPx - 5);
        ctx.restore();
      }
    }

    if (this.game.world && this.game.world.riverSegments) {
      ctx.strokeStyle = "rgba(38, 165, 224, 0.58)"; ctx.lineWidth = Math.max(1.8, 2.2 * Math.sqrt(this.mapZoom)); ctx.lineCap = "round";
      for (const seg of this.game.world.riverSegments) {
        const [x0, y0] = toPx(seg.x0, seg.z0), [x1, y1] = toPx(seg.x1, seg.z1);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }

    if (this.game.world && this.game.world.roadSegments) {
      for (const seg of this.game.world.roadSegments) {
        const [x0, y0] = toPx(seg.x0, seg.z0), [x1, y1] = toPx(seg.x1, seg.z1);
        ctx.strokeStyle = seg.isModernHwy ? "rgba(255, 214, 102, 0.72)" : (seg.isTropikaHell ? "rgba(210, 140, 88, 0.65)" : "rgba(195, 210, 225, 0.55)");
        ctx.lineWidth = seg.isModernHwy ? 2.4 : 1.5;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }

    // 6-Lane Savanna Mega-Bridge Ocean Span (Mainland ↔ Zolotoy Savanna)
    const mb = (this.game && this.game.world && this.game.world.megaBridge) || KK.MEGA_BRIDGE || null;
    if (mb && typeof mb.startX === "number" && typeof mb.endX === "number") {
      const midX = typeof mb.midX === "number" ? mb.midX : (mb.startX + mb.endX) * 0.5;
      const midZ = typeof mb.midZ === "number" ? mb.midZ : (mb.startZ + mb.endZ) * 0.5;
      const [sx, sy] = toPx(mb.startX, mb.startZ);
      const [ex, ey] = toPx(mb.endX, mb.endZ);
      const [mx, my] = toPx(midX, midZ);
      const segLen = Math.hypot(ex - sx, ey - sy);
      if (segLen > 1) {
        const nx = -(ey - sy) / segLen;
        const ny = (ex - sx) / segLen;
        const zScale = Math.sqrt(this.mapZoom);
        const railOff = Math.max(2.3, Math.min(5.2, 2.3 * zScale));

        ctx.save();
        ctx.lineCap = "round";
        // Outer cyan-gold aurora halo
        ctx.strokeStyle = "rgba(0, 229, 255, 0.34)";
        ctx.lineWidth = Math.max(9.0, Math.min(18, 8.5 * zScale));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        // Asphalt deck bed
        ctx.strokeStyle = "#081826";
        ctx.lineWidth = Math.max(5.2, Math.min(11, 5.0 * zScale));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        // Double glowing cyan outer highway rails
        ctx.strokeStyle = "#00f5ff";
        ctx.lineWidth = Math.max(1.3, Math.min(2.4, 1.35 * zScale));
        ctx.beginPath();
        ctx.moveTo(sx + nx * railOff, sy + ny * railOff);
        ctx.lineTo(ex + nx * railOff, ey + ny * railOff);
        ctx.moveTo(sx - nx * railOff, sy - ny * railOff);
        ctx.lineTo(ex - nx * railOff, ey - ny * railOff);
        ctx.stroke();

        // Crisp glowing gold 6-lane highway spine
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = Math.max(1.7, Math.min(3.2, 1.75 * zScale));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        // Bridgehead anchor beacons
        for (const [ax, ay] of [[sx, sy], [ex, ey]]) {
          ctx.fillStyle = "#ffd166";
          ctx.beginPath(); ctx.arc(ax, ay, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#00f5ff";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        // Floating pill label: "6-LANE SAVANNA MEGA-BRIDGE"
        let lx = mx, ly = my;
        if (lx < 40 || lx > W - 40 || ly < 20 || ly > H - 20) {
          const tC = Math.max(0.15, Math.min(0.85, ((W * 0.5 - sx) * (ex - sx) + (H * 0.5 - sy) * (ey - sy)) / (segLen * segLen)));
          lx = sx + (ex - sx) * tC;
          ly = sy + (ey - sy) * tC;
        }
        if (lx >= -60 && lx <= W + 60 && ly >= -20 && ly <= H + 20) {
          const lbl = "6-LANE SAVANNA MEGA-BRIDGE";
          ctx.font = "bold 9.5px monospace";
          ctx.textAlign = "center";
          const padW = ctx.measureText(lbl).width + 12;
          const bx = Math.max(6, Math.min(W - padW - 6, lx - padW * 0.5));
          const by = Math.max(6, Math.min(H - 22, ly - 17));
          ctx.fillStyle = "rgba(6, 18, 30, 0.90)";
          ctx.fillRect(bx, by, padW, 15);
          ctx.strokeStyle = "#00f5ff";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(bx, by, padW, 15);
          ctx.fillStyle = "#ffd166";
          ctx.fillText(lbl, bx + padW * 0.5, by + 10.5);
        }
        ctx.restore();
      }
    }

    this._spawnPts = [];
    const placedLabels = [];
    for (const tw of KK.TOWNS) {
      const [px, py] = toPx(tw.x, tw.z);
      const sel = (tw.id === this.selectedTownId);
      const col = tw.survColor || "#ffd166";
      this._spawnPts.push({ id: tw.id, px, py });

      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;

      if (sel) {
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(px, py, sel ? 7.0 : 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#081016"; ctx.lineWidth = 1.5; ctx.stroke();

      const shortName = tw.name.split(" (")[0];
      const lblY = py - 10;
      let overlaps = false;
      if (!sel && this.mapZoom < 2.2) {
        for (const p of placedLabels) {
          if (Math.abs(p.x - px) < 76 && Math.abs(p.y - lblY) < 13) { overlaps = true; break; }
        }
      }
      if (!overlaps) {
        placedLabels.push({ x: px, y: lblY });
        ctx.font = sel ? "bold 11px monospace" : "bold 9.5px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(8, 16, 24, 0.82)";
        const twW = ctx.measureText(shortName).width + 8;
        ctx.fillRect(px - twW * 0.5, lblY - 10, twW, 13);
        ctx.fillStyle = sel ? "#ffffff" : "#dce8f4";
        ctx.fillText(shortName, px, lblY);
      }
    }

    // Draw all 5 Airstrips & Zolotoy International Airport (Gold/Cyan ✈ markers!)
    if (KK.AIRSTRIPS) {
      for (const a of KK.AIRSTRIPS) {
        const [px, py] = toPx(a.x, a.z);
        if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
        ctx.fillStyle = a.isInternational ? "#ffd166" : "#00f0ff";
        ctx.beginPath(); ctx.arc(px, py, a.isInternational ? 7.2 : 5.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#06101a"; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = "#06101a"; ctx.font = "900 9px monospace"; ctx.textAlign = "center";
        ctx.fillText("✈", px, py + 3);
        const lbl = "✈ " + (a.isInternational ? "Zolotoy Int'l Airport" : a.name.split(" ")[0] + " Strip");
        ctx.font = a.isInternational ? "bold 10px monospace" : "bold 8.5px monospace";
        const twW = ctx.measureText(lbl).width + 8;
        ctx.fillStyle = "rgba(6, 16, 26, 0.88)";
        ctx.fillRect(px - twW * 0.5, py - 21, twW, 13);
        ctx.fillStyle = a.isInternational ? "#ffd166" : "#80faff";
        ctx.fillText(lbl, px, py - 11);
      }
    }

    // Draw all 9 Ocean Ports (Clickable cyan anchor markers!)
    if (KK.PORTS) {
      for (const pt of KK.PORTS) {
        const [px, py] = toPx(pt.x, pt.z);
        const sel = (this.selectedPortId === pt.id);
        this._spawnPts.push({ portId: pt.id, px, py });
        if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
        if (sel) {
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = "#00e5ff";
        ctx.beginPath(); ctx.arc(px, py, sel ? 7.0 : 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#041624"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = "#041624"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
        ctx.fillText("⚓", px, py + 3);
        if (sel || this.mapZoom >= 1.5) {
          const lbl = "⚓ " + pt.name.split(" (")[0];
          ctx.font = sel ? "bold 10.5px monospace" : "bold 9px monospace";
          const twW = ctx.measureText(lbl).width + 8;
          ctx.fillStyle = "rgba(4, 22, 36, 0.85)";
          ctx.fillRect(px - twW * 0.5, py + 9, twW, 13);
          ctx.fillStyle = "#80faff";
          ctx.fillText(lbl, px, py + 19);
        }
      }
    }

    ctx.fillStyle = "rgba(8, 16, 24, 0.72)";
    ctx.fillRect(W - 210, H - 22, 204, 18);
    ctx.fillStyle = "#9ab8cf";
    ctx.font = "10px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`ZOOM ${this.mapZoom.toFixed(1)}x • SCROLL / DRAG`, W - 12, H - 9);
  }

  _bindSpawnMapClick() {
    const cv = document.getElementById("sm-spawn-map-canvas");
    if (!cv || cv._kkMapBound) return;
    cv._kkMapBound = true;

    cv.addEventListener("wheel", (e) => {
      e.preventDefault();
      const rect = cv.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (cv.width / rect.width);
      const my = (e.clientY - rect.top) * (cv.height / rect.height);
      const oldSpanX = 196000 / this.mapZoom;
      const oldSpanZ = (oldSpanX * cv.height) / cv.width;
      const wx = this.mapPanX + (mx / cv.width - 0.5) * oldSpanX;
      const wz = this.mapPanZ + (my / cv.height - 0.5) * oldSpanZ;
      const factor = e.deltaY < 0 ? 1.25 : 0.8;
      this.mapZoom = Math.max(0.85, Math.min(8.5, this.mapZoom * factor));
      const newSpanX = 196000 / this.mapZoom;
      const newSpanZ = (newSpanX * cv.height) / cv.width;
      this.mapPanX = wx - (mx / cv.width - 0.5) * newSpanX;
      this.mapPanZ = wz - (my / cv.height - 0.5) * newSpanZ;
      this._drawSpawnMap();
    }, { passive: false });

    cv.addEventListener("mousedown", (e) => {
      this._mapDragging = true;
      this._mapDragMoved = false;
      this._mapLastX = e.clientX;
      this._mapLastY = e.clientY;
      cv.style.cursor = "grabbing";
    });
    window.addEventListener("mousemove", (e) => {
      if (!this._mapDragging) return;
      const dx = e.clientX - this._mapLastX;
      const dy = e.clientY - this._mapLastY;
      if (Math.hypot(dx, dy) > 3) this._mapDragMoved = true;
      this._mapLastX = e.clientX;
      this._mapLastY = e.clientY;
      const rect = cv.getBoundingClientRect();
      const spanX = 196000 / this.mapZoom;
      const spanZ = (spanX * cv.height) / cv.width;
      this.mapPanX -= (dx / rect.width) * spanX;
      this.mapPanZ -= (dy / rect.height) * spanZ;
      this._drawSpawnMap();
    });
    window.addEventListener("mouseup", () => {
      if (this._mapDragging) {
        this._mapDragging = false;
        cv.style.cursor = "grab";
      }
    });

    cv.addEventListener("click", (e) => {
      if (this._mapDragMoved) return;
      const rect = cv.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (cv.width / rect.width);
      const my = (e.clientY - rect.top) * (cv.height / rect.height);
      let bestPt = null, bestD = 30;
      for (const pt of (this._spawnPts || [])) {
        const d = Math.hypot(pt.px - mx, pt.py - my);
        if (d < bestD) { bestD = d; bestPt = pt; }
      }
      if (bestPt) {
        if (bestPt.portId) {
          this.selectedPortId = bestPt.portId;
        } else {
          this.selectedPortId = null;
          this.selectedTownId = bestPt.id;
        }
        this._spawnTownChanged = true;
        this._drawSpawnMap();
        this._updateSpawnTownCard();
      }
    });
  }

  renderTab() {
    const body = document.getElementById("sm-tab-body");
    if (!body) return;
    const g = this.game;
    const acc = g.account;
    const ownedIds = Object.keys(g.ownedVehicles || {});
    if (!g.ownedVehicles[this.selectedVehicleId]) this.selectedVehicleId = ownedIds[0] || "uaz452";

    const balEl = document.getElementById("sm-header-balance");
    if (balEl) balEl.textContent = "$" + Math.floor(g.money).toLocaleString();
    const accEl = document.getElementById("sm-header-account");
    if (accEl) accEl.textContent = acc ? (acc.isDev ? `★ ${acc.username} (DEV)` : `👤 ${acc.username}`) : "👤 GUEST (OFFLINE)";

    // =========================================================================
    // STAGE 1: CHARACTER CREATOR (FIRST THING YOU SEE ENTERING THE UNIVERSE!)
    // =========================================================================
    if (this.activeTab === "character") {
      const p = g.characterProfile || KK.DEFAULT_CHARACTER;
      const gender = p.gender === "female" ? "female" : "male";
      const genderFaces = (KK.CHARACTER_FACES || []).filter((f) => f.gender === gender);
      const faceTiles = genderFaces.map((f) => {
        const url = this._getFaceThumbUrl(f.id, p.skinColor);
        const act = (p.faceId === f.id);
        return `
          <div class="sm-face-tile ${act ? "active" : ""}" onclick="window.__GAME__.startMenu.updateCharField('faceId','${f.id}',true)">
            <img src="${url}" alt="${f.name}" />
            <span>${f.name}</span>
          </div>`;
      }).join("");

      body.innerHTML = `
        <div class="sm-char-layout">
          <div class="sm-preview-box">
            <div class="sm-preview-badge">3D AVATAR • DRAG TO SPIN</div>
            <canvas id="sm-char-preview-canvas" width="290" height="350" style="width:100%;height:auto;display:block;"></canvas>
            <div class="sm-preview-foot">
              <span>${gender === "female" ? "♀ FEMALE" : "♂ MALE"}</span>
              <span>H:${Math.round((p.height || 1) * 100)}% • W:${Math.round((p.width || 1) * 100)}%</span>
            </div>
          </div>
          <div>
            <div class="sm-universe-banner">
              <div>
                <div style="font-family:monospace;font-size:10.5px;color:#00f5ff;font-weight:900;letter-spacing:1.2px;">STEP 1 OF 3 // CHARACTER</div>
                <div class="small" style="color:#e2e8f0;margin-top:2px;">Customize your courier's look, outfit &amp; proportions.</div>
              </div>
            </div>
            <label class="sm-lbl">BODY TYPE</label>
            <div class="sm-gender-row">
              <button class="sm-gender-btn ${gender === "male" ? "active" : ""}" onclick="window.__GAME__.startMenu.updateCharField('gender','male',true)">♂ MALE</button>
              <button class="sm-gender-btn ${gender === "female" ? "active" : ""}" onclick="window.__GAME__.startMenu.updateCharField('gender','female',true)">♀ FEMALE</button>
            </div>
            <label class="sm-lbl">FACE</label>
            <div class="sm-face-grid">${faceTiles}</div>
            <label class="sm-lbl">TOP PATTERN (${gender === "female" ? "♀" : "♂"} 5 MILITARY &amp; CIVILIAN)</label>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:7px;">
              ${((KK.SHIRT_PATTERNS && KK.SHIRT_PATTERNS[gender]) || []).map((pt) => {
                const curTop = p.shirtPattern || (gender === "female" ? "f_top_wave" : "m_top_racer");
                const act = (curTop === pt.id);
                return `<button class="btn small ${act ? "primary" : ""}" style="font-size:10.5px;padding:4px 7px;" onclick="window.__GAME__.startMenu.updateCharField('shirtPattern','${pt.id}',true)">${pt.cat === "Military" ? "🎖" : "👕"} ${pt.name}</button>`;
              }).join("")}
            </div>
            <label class="sm-lbl">BOTTOM PATTERN (${gender === "female" ? "♀" : "♂"} 5 MILITARY &amp; CIVILIAN)</label>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:7px;">
              ${((KK.PANTS_PATTERNS && KK.PANTS_PATTERNS[gender]) || []).map((pt) => {
                const curBot = p.pantsPattern || (gender === "female" ? "f_bot_denim" : "m_bot_cargo");
                const act = (curBot === pt.id);
                return `<button class="btn small ${act ? "primary" : ""}" style="font-size:10.5px;padding:4px 7px;" onclick="window.__GAME__.startMenu.updateCharField('pantsPattern','${pt.id}',true)">${pt.cat === "Military" ? "🪖" : "👖"} ${pt.name}</button>`;
              }).join("")}
            </div>
            <label class="sm-lbl">COLORS (TINTS PATTERNS LIVE)</label>
            <div class="sm-color-row">
              <label class="sm-color-pill"><span>Shirt</span><input type="color" value="${p.shirtColor || "#d96b27"}" oninput="window.__GAME__.startMenu.updateCharField('shirtColor',this.value,false)" /></label>
              <label class="sm-color-pill"><span>Pants</span><input type="color" value="${p.pantsColor || "#24303c"}" oninput="window.__GAME__.startMenu.updateCharField('pantsColor',this.value,false)" /></label>
              <label class="sm-color-pill"><span>Hair</span><input type="color" value="${p.hairColor || "#2a1d15"}" oninput="window.__GAME__.startMenu.updateCharField('hairColor',this.value,false)" /></label>
              <label class="sm-color-pill"><span>Skin</span><input type="color" value="${p.skinColor || "#e6b89c"}" onchange="window.__GAME__.startMenu.updateCharField('skinColor',this.value,true)" /></label>
            </div>
            <div class="sm-slider-row">
              <div class="sm-slider-box">
                <div style="display:flex;justify-content:space-between;"><span>HEIGHT</span><b id="sm-char-height-val" style="color:#80faff;">${Math.round((p.height || 1) * 100)}%</b></div>
                <input type="range" min="0.84" max="1.18" step="0.01" value="${p.height || 1.0}" oninput="window.__GAME__.startMenu.updateCharField('height',this.value,false)" />
              </div>
              <div class="sm-slider-box">
                <div style="display:flex;justify-content:space-between;"><span>BUILD WIDTH</span><b id="sm-char-width-val" style="color:#ffd166;">${Math.round((p.width || 1) * 100)}%</b></div>
                <input type="range" min="0.82" max="1.20" step="0.01" value="${p.width || 1.0}" oninput="window.__GAME__.startMenu.updateCharField('width',this.value,false)" />
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <button class="btn small" onclick="window.__GAME__.startMenu.randomizeCharacter()">🎲 RANDOMIZE</button>
              <button class="btn primary sm-deploy-btn" style="flex:1.2;" onclick="window.__GAME__.startMenu.goToTab('identity')">NEXT: NAME &amp; PASSWORD ▶</button>
              <button class="btn sm-quick-deploy-btn" style="min-width:155px;flex:0.75;" onclick="window.__GAME__.startMenu.quickDeploy()">⚡ QUICK DEPLOY</button>
            </div>
          </div>
        </div>`;
      this._mountPreview3D("sm-char-preview-canvas", "character");
      return;
    }

    // =========================================================================
    // STAGE 2: IDENTITY & ACCOUNT ACCESS (SELECT NAME & PASSWORD)
    // =========================================================================
    if (this.activeTab === "identity" || this.activeTab === "account") {
      this._disposePreview3D();
      const p = g.characterProfile || KK.DEFAULT_CHARACTER;
      const thumbUrl = this._getFaceThumbUrl(p.faceId || "m_stoic", p.skinColor || "#e6b89c");
      const curCs = ((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER").replace(/"/g, "&quot;");
      body.innerHTML = `
        <div class="sm-universe-banner">
          <img class="sm-universe-avatar-icon" src="${thumbUrl}" alt="Avatar" />
          <div style="flex:1;">
            <div style="font-family:monospace;font-size:10.5px;color:#ffd166;font-weight:900;letter-spacing:1.2px;">STEP 2 OF 3 // IDENTITY</div>
            <div class="small" style="color:#e2e8f0;margin-top:2px;">Sign in to save your fleet &amp; cash, or continue as a Freelancer.</div>
          </div>
          <span class="tag-ok">🔫 MOSIN-NAGANT (35 RDS)</span>
        </div>
        <div class="sm-stat-strip">
          <div><small>CASH BALANCE</small><b style="color:#2de08b;">$${Math.floor(g.money).toLocaleString()}</b></div>
          <div><small>OWNED RIGS</small><b>${ownedIds.length}</b></div>
          <div><small>FIREARMS</small><b style="color:#ffd166;">${Object.keys(g.ownedWeapons || { mosin: 1 }).length} / 7</b></div>
          <div><small>DISTANCE</small><b>${(g.stats.distanceKm || 0).toFixed(1)} km</b></div>
        </div>
        <div class="sm-acc-box">
          ${acc
            ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <div><b style="color:#80faff;">SIGNED IN AS: ${acc.username} ${acc.isDev ? '<span class="sm-secret-tag" style="background:#d62828;">VERIFIED DEV</span>' : ""}</b>
                <div class="small muted">Profile, character &amp; armory save automatically.</div></div>
                <button class="btn warn small" onclick="window.__GAME__.logoutAccount(); setTimeout(() => window.__GAME__.startMenu.renderTab(), 150);">SIGN OUT</button>
              </div>
              <div class="sm-grid-2" style="margin-top:6px;">
                <input id="sm-old-pin" class="sm-input" type="password" placeholder="Current Password / PIN" />
                <input id="sm-new-pin" class="sm-input" type="password" placeholder="New Password / PIN" />
              </div>
              <div class="btn-row" style="margin-top:6px;">
                <button class="btn small accent" onclick="window.__GAME__.startMenu.doChangePass()">CHANGE PASSWORD</button>
              </div>
              ${(acc && acc.username && acc.username.toLowerCase() === "silver" && !acc.isDev) ? `
                <div style="margin-top:10px;padding-top:8px;border-top:1px solid #2b3e52;">
                  <label class="sm-lbl" style="color:#ff6b6b;">HOST DEV AUTHORIZATION (SILVER ONLY)</label>
                  <div style="display:flex;gap:8px;">
                    <input id="sm-dev-key" class="sm-input" type="password" placeholder="Enter Secret Dev Key..." />
                    <button class="btn warn small" onclick="window.__GAME__.startMenu.doClaimDev()">VERIFY DEV</button>
                  </div>
                </div>` : ""}
              <div id="sm-acc-err" class="small" style="color:#ffd166;margin-top:6px;"></div>`
            : `<div class="sm-grid-2">
                <div>
                  <label class="sm-lbl">CALLSIGN / USERNAME</label>
                  <input id="sm-acc-user" class="sm-input" type="text" maxlength="18" value="${curCs}" placeholder="Choose your name..." />
                </div>
                <div>
                  <label class="sm-lbl">PASSWORD / PIN</label>
                  <input id="sm-acc-pass" class="sm-input" type="password" placeholder="Enter 4+ char password..." />
                </div>
              </div>
              <div class="btn-row" style="margin-top:10px;">
                <button class="btn primary small" onclick="window.__GAME__.startMenu.doAuth('login')">🔐 LOGIN ACCOUNT</button>
                <button class="btn accent small" onclick="window.__GAME__.startMenu.doAuth('register')">✨ REGISTER NEW ACCOUNT</button>
                <button class="btn small" onclick="window.__GAME__.startMenu.continueAsFreelancer()">CONTINUE AS FREELANCER ▶</button>
              </div>
              <div id="sm-acc-err" class="small" style="color:#ff6b6b;margin-top:6px;"></div>`}
        </div>
        <div style="display:flex;gap:10px;margin-top:12px;">
          <button class="btn" onclick="window.__GAME__.startMenu.goToTab('character')">◀ EDIT CHARACTER</button>
          <button class="btn primary sm-deploy-btn" style="flex:1;" onclick="window.__GAME__.startMenu.continueAsFreelancer()">NEXT: ENTER YOUR GARAGE ▶</button>
        </div>`;
      return;
    }

    // =========================================================================
    // STAGE 3: GARAGE WITH LIVE 3D VEHICLE PREVIEW BOX & 200KM SPAWN MAP
    // =========================================================================
    if (this.activeTab === "deploy") {
      if (this.deployStep === "rig") {
        const rigChips = ownedIds.map((vid) => {
          const v = KK.VEHICLES[vid];
          if (!v) return "";
          const sel = vid === this.selectedVehicleId;
          const badge = v.devOnly ? `<span class="sm-secret-tag" style="background:#d62828;">DEV ONLY</span>` : (v.secretUnlock ? `<span class="sm-secret-tag">CLASSIFIED</span>` : "");
          return `<div class="sm-rig-chip ${sel ? "selected" : ""}" data-vid="${vid}" onclick="window.__GAME__.startMenu.selectStartRig('${vid}')">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <b>${v.name}</b>${badge}
            </div>
            <div class="small muted">${v.category}</div>
          </div>`;
        }).join("");

        body.innerHTML = `
          <div class="sm-grid-2">
            <div>
              <label class="sm-lbl">DRIVER CALLSIGN</label>
              <input id="sm-callsign-input" class="sm-input" type="text" maxlength="18" value="${((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER").replace(/"/g, "&quot;")}" placeholder="Enter callsign..." />
            </div>
            <div>
              <label class="sm-lbl">ONLINE ROOM CODE (OR CLICK HOST)</label>
              <div style="display:flex;gap:6px;">
                <input id="sm-host-input" class="sm-input" type="text" value="${((g.network && g.network.roomCode) || "").replace(/"/g, "&quot;")}" placeholder="Leave blank for Solo, or KK-A1B2" />
                <button class="btn accent small" style="white-space:nowrap;" onclick="window.__GAME__.startMenu.hostOnlineFromMenu()">HOST ROOM</button>
              </div>
            </div>
          </div>
          <div class="sm-garage-layout">
            <div>
              <label class="sm-lbl">STEP 3 OF 3 — YOUR GARAGE (${ownedIds.length} OWNED • CLICK TO INSPECT)</label>
              <div class="sm-rig-grid" style="max-height:245px;overflow-y:auto;padding-right:4px;">${rigChips}</div>
            </div>
            <div class="sm-veh-preview-box">
              <div class="sm-preview-badge" style="color:#ffd166;border-color:rgba(255,209,102,0.5);">3D GARAGE TURNTABLE • DRAG TO SPIN</div>
              <canvas id="sm-veh-preview-canvas" width="360" height="210" style="width:100%;height:auto;display:block;"></canvas>
              <div id="sm-veh-preview-info" style="padding:4px 4px 2px 4px;"></div>
            </div>
          </div>
          <div class="sm-deploy-actions">
            <button class="btn" onclick="window.__GAME__.startMenu.goToTab('identity')">◀ IDENTITY</button>
            <button class="btn sm-deploy-btn sm-quick-deploy-btn" onclick="window.__GAME__.startMenu.quickDeploy()">🚀 LAUNCH INTO THE OBLAST</button>
            <button class="btn primary sm-deploy-btn" onclick="window.__GAME__.startMenu.goToSpawnMap()">🗺 CHOOSE SPAWN ON MAP ▶</button>
          </div>
          <div class="small muted" style="margin-top:7px;line-height:1.36;">
            <b>Mode:</b> ${(!g.network || g.network.mode === "offline") ? '<span style="color:#ffd166;">SOLO</span>' : '<span style="color:#2de08b;">' + (g.network.isHost ? "HOSTING " : "JOINED ") + (g.network.roomCode || "") + '</span>'}
          </div>`;
        this._mountPreview3D("sm-veh-preview-canvas", "vehicle");
        this._updateVehiclePreviewInfo();
      } else {
        this._disposePreview3D();
        body.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <label class="sm-lbl" style="margin:0;">CLICK ANY SETTLEMENT OR PORT ON THE 200KM ARCHIPELAGO MAP TO DEPLOY</label>
            <span class="small muted"><b style="color:#2de08b;">●</b> High &nbsp; <b style="color:#ffd166;">●</b> Moderate &nbsp; <b style="color:#ff9f1c;">●</b> Low &nbsp; <b style="color:#ff3b5c;">●</b> Extreme</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;align-items:center;">
            <button class="btn small" onclick="window.__GAME__.startMenu.focusSpawnIsland(0)">MAINLAND</button>
            <button class="btn small" style="color:#2de08b;" onclick="window.__GAME__.startMenu.focusSpawnIsland(1)">TROPIKA</button>
            <button class="btn small" style="color:#ffd166;" onclick="window.__GAME__.startMenu.focusSpawnIsland(2)">SAVANNA</button>
            <button class="btn small" style="color:#8ecae6;" onclick="window.__GAME__.startMenu.focusSpawnIsland(3)">ARCTIC</button>
            <button class="btn small" style="color:#48cae4;" onclick="window.__GAME__.startMenu.focusSpawnIsland(4)">CORAL CAY</button>
            <button class="btn small" style="color:#b8ff3b;" onclick="window.__GAME__.startMenu.focusSpawnIsland(5)">SITE-140</button>
            <span style="flex:1;"></span>
            <button class="btn small" onclick="window.__GAME__.startMenu.zoomSpawnMap(1.35)">+</button>
            <button class="btn small" onclick="window.__GAME__.startMenu.zoomSpawnMap(0.74)">−</button>
            <button class="btn small" onclick="window.__GAME__.startMenu.resetSpawnMap()">FIT ALL</button>
          </div>
          <canvas id="sm-spawn-map-canvas" width="780" height="320" style="width:100%;height:auto;border:1px solid #30475e;border-radius:8px;cursor:grab;display:block;" title="Scroll to zoom, drag to pan, click any town dot to deploy"></canvas>
          <div id="sm-spawn-town-card" class="sm-acc-box" style="margin-top:8px;"></div>
          <div style="margin-top:10px;display:flex;gap:10px;align-items:center;">
            <button class="btn" onclick="window.__GAME__.startMenu.backToRigStep()">◀ BACK TO GARAGE</button>
            <button class="btn primary sm-deploy-btn" style="flex:1;" onclick="window.__GAME__.startMenu.closeAndDeploy()">🚀 DEPLOY TO SELECTED LOCATION</button>
          </div>`;
        this._drawSpawnMap();
        this._updateSpawnTownCard();
        this._bindSpawnMapClick();
      }
    } else {
      this._disposePreview3D();
      body.innerHTML = `
        <div class="sm-grid-2">
          <div class="sm-acc-box">
            <label class="sm-lbl">GRAPHICS PRESET (WEAK PC FRIENDLY)</label>
            <div class="btn-row" style="margin-top:6px;">
              <button class="btn small ${g.gfxPreset === 'potato' ? 'accent' : ''}" onclick="window.__GAME__.setGraphicsPreset('potato'); window.__GAME__.startMenu.renderTab();">POTATO</button>
              <button class="btn small ${g.gfxPreset === 'low' ? 'primary' : ''}" onclick="window.__GAME__.setGraphicsPreset('low'); window.__GAME__.startMenu.renderTab();">LOW</button>
              <button class="btn small ${g.gfxPreset === 'med' ? 'primary' : ''}" onclick="window.__GAME__.setGraphicsPreset('med'); window.__GAME__.startMenu.renderTab();">MED</button>
              <button class="btn small ${g.gfxPreset === 'high' ? 'primary' : ''}" onclick="window.__GAME__.setGraphicsPreset('high'); window.__GAME__.startMenu.renderTab();">HIGH</button>
            </div>
            <label class="sm-lbl" style="margin-top:8px;">PARTICLES &amp; EFFECTS</label>
            <div class="btn-row" style="margin-top:5px;">
              <button class="btn small ${g.particles.quality === 'off' ? 'warn' : ''}" onclick="window.__GAME__.setParticleQuality('off'); window.__GAME__.startMenu.renderTab();">OFF</button>
              <button class="btn small ${g.particles.quality === 'low' ? 'primary' : ''}" onclick="window.__GAME__.setParticleQuality('low'); window.__GAME__.startMenu.renderTab();">LOW</button>
              <button class="btn small ${g.particles.quality === 'med' ? 'primary' : ''}" onclick="window.__GAME__.setParticleQuality('med'); window.__GAME__.startMenu.renderTab();">MED</button>
              <button class="btn small ${g.particles.quality === 'high' ? 'primary' : ''}" onclick="window.__GAME__.setParticleQuality('high'); window.__GAME__.startMenu.renderTab();">HIGH</button>
            </div>
            <div class="btn-row" style="margin-top:8px;">
              <button class="btn small ${g.perfOpts && g.perfOpts.weatherFx ? 'primary' : ''}" onclick="window.__GAME__.togglePerfOpt('weatherFx'); window.__GAME__.startMenu.renderTab();">RAIN/SNOW: ${g.perfOpts && g.perfOpts.weatherFx ? 'ON' : 'OFF'}</button>
              <button class="btn small ${g.perfOpts && g.perfOpts.cityDetail ? 'primary' : ''}" onclick="window.__GAME__.togglePerfOpt('cityDetail'); window.__GAME__.startMenu.renderTab();">CITY SKYLINE: ${g.perfOpts && g.perfOpts.cityDetail ? 'ON' : 'OFF'}</button>
              <button class="btn small" onclick="window.__GAME__.toggleAudioMute(); window.__GAME__.startMenu.renderTab();">AUDIO: ${g.audio.muted ? 'MUTED' : 'ON'}</button>
            </div>
          </div>
          <div class="sm-acc-box small" style="line-height:1.5;">
            <label class="sm-lbl">v21.1 ONLINE KEYBIND SUMMARY (FULL LIST IN [O] OPTIONS)</label>
            <b>[F]</b> Universal Interact (Garage, Harbor, Airstrip Hangar, Enter/Exit) • <b>Shift+F</b> Force Exit / Parachute Eject<br/>
            <b>[PLANES — SPAWN AT ANY AIRSTRIP [F]]</b> <b>[W/S]</b> Throttle • <b>[←/→]</b> Roll • <b>[↑/↓]</b> Pitch • <b>[A/D]</b> Rudder • <b>[Space]</b> Air/Wheel Brakes • <b>[G]</b> Gear • <b>[B]</b> 5-Flares • <b>[L]</b> Lights • <b>[,]</b> Smoke • <b>[X]</b> X-Ray • <b>[LMB/RMB]</b> Weapons<br/>
            <b>[ON FOOT]</b> <b>[RMB Unarmed]</b> Radial Emotes • <b>[E]</b> Inventory (Equip Mosin &amp; Guns) • <b>[LMB/RMB Armed]</b> Fire / Aim • <b>[R]</b> Reload<br/>
            <b>[VEHICLES &amp; TANKS]</b> <b>[LMB/RMB/MMB]</b> Cannon / Scope / Lock • <b>[Z]</b> FLIR/NVG • <b>[T/Y]</b> Winch • <b>[M]</b> 200km Map
          </div>
        </div>`;
    }
  }

  async doAuth(mode) {
    const u = document.getElementById("sm-acc-user")?.value?.trim() || "";
    const p = document.getElementById("sm-acc-pass")?.value?.trim() || "";
    if (!u || !p) {
      const e = document.getElementById("sm-acc-err");
      if (e) e.textContent = "Enter both username and PIN/password!";
      return;
    }
    await this.game.submitAccountAuth(mode, u, p);
    this.renderTab();
  }

  hostOnlineFromMenu() {
    const g = this.game;
    const csInput = document.getElementById("sm-callsign-input");
    const cs = (csInput && csInput.value.trim()) ? csInput.value.trim().slice(0, 18) : (g.network ? g.network.callsign : "DRIVER");
    if (g.network) g.network.hostRoom(cs);
  }

  async doClaimDev() {
    const key = document.getElementById("sm-dev-key")?.value?.trim() || "";
    const res = await this.game.claimDevAccount(key);
    const e = document.getElementById("sm-acc-err");
    if (e) e.textContent = res.ok ? 'VERIFIED! PzKpfw 140A4 "Schreckensfürst" unlocked in your fleet!' : (res.error || "Failed.");
    if (res.ok) this.renderTab();
  }

  async doChangePass() {
    const oldP = document.getElementById("sm-old-pin")?.value?.trim() || "";
    const newP = document.getElementById("sm-new-pin")?.value?.trim() || "";
    const res = await this.game.changeAccountPassword(oldP, newP);
    const e = document.getElementById("sm-acc-err");
    if (e) e.textContent = res.ok ? "Password updated successfully!" : (res.error || "Failed.");
  }

  _tick(nowMs) {
    if (!this.isOpen) { this._raf = null; return; }
    this.animT = nowMs * 0.001;
    this._drawBackdrop();
    if (this._previewRenderer && this._previewScene && this._previewCamera) {
      if (!this._previewDragging) this._previewYaw += (this._previewMode === "character" ? 0.009 : 0.007);
      if (this._previewSubject) {
        this._previewSubject.rotation.y = this._previewYaw;
        if (this._previewMode === "character" && this._previewSubject.userData && this._previewSubject.userData.animate) {
          this._previewSubject.userData.animate(0, false, false, false, false, null);
        }
      }
      this._previewRenderer.render(this._previewScene, this._previewCamera);
    }
    this._raf = requestAnimationFrame((t) => this._tick(t));
  }

  _drawBackdrop() {
    const ctx = this.ctx, cv = this.canvas;
    if (!ctx || !cv) return;
    const W = cv.width, H = cv.height, t = this.animT;
    const segDur = 9.0, total = segDur * 3;
    const phase = t % total;
    const idx = Math.floor(phase / segDur);
    const localT = phase - idx * segDur;
    const fadeWindow = 2.0;
    const nextIdx = (idx + 1) % 3;
    const blend = localT > (segDur - fadeWindow) ? (localT - (segDur - fadeWindow)) / fadeWindow : 0;

    const drawBiome = (bIdx, alpha) => {
      if (alpha <= 0.005) return;
      ctx.save(); ctx.globalAlpha = alpha;
      if (bIdx === 0) this._drawTaigaScene(ctx, W, H, t);
      else if (bIdx === 1) this._drawSnowPeaksScene(ctx, W, H, t);
      else this._drawDesertScene(ctx, W, H, t);
      ctx.restore();
    };

    ctx.fillStyle = "#06090d"; ctx.fillRect(0, 0, W, H);
    drawBiome(idx, 1.0);
    if (blend > 0) drawBiome(nextIdx, blend);

    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.25, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(4,7,11,0.82)");
    ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

    const lbls = [
      "SECTOR 01 // BLACK TIMBER TAIGA — ANOMALOUS BROADCAST DETECTED",
      "SECTOR 02 // NORTHERN ALPINE PEAKS — SEISMIC RADIATION SPIKE",
      "SECTOR 03 // RED SANDS DESERT — SUBTERRANEAN TREMORS ACTIVE"
    ];
    const captionEl = document.getElementById("sm-biome-caption");
    if (captionEl) captionEl.textContent = lbls[blend > 0.5 ? nextIdx : idx];
  }

  _drawTaigaScene(ctx, W, H, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0b1318"); sky.addColorStop(0.52, "#1c2c2c"); sky.addColorStop(1, "#09100d");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const moon = ctx.createRadialGradient(W * 0.74, H * 0.24, 6, W * 0.74, H * 0.24, H * 0.26);
    moon.addColorStop(0, "rgba(205, 228, 224, 0.36)"); moon.addColorStop(1, "rgba(28, 44, 44, 0)");
    ctx.fillStyle = moon; ctx.fillRect(0, 0, W, H);

    const shX = W * 0.76 + Math.sin(t * 0.18) * 14, shBaseY = H * 0.72, shH = H * 0.44;
    const shAlpha = 0.22 + 0.10 * Math.sin(t * 0.7);
    ctx.save();
    ctx.fillStyle = `rgba(18, 13, 12, ${shAlpha})`; ctx.strokeStyle = `rgba(26, 18, 16, ${shAlpha + 0.08})`;
    ctx.fillRect(shX - 5, shBaseY - shH * 0.75, 10, shH * 0.75);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(shX - 5, shBaseY - shH * 0.70); ctx.lineTo(shX - 24, shBaseY - shH * 0.22);
    ctx.moveTo(shX + 5, shBaseY - shH * 0.70); ctx.lineTo(shX + 26, shBaseY - shH * 0.20);
    ctx.stroke();
    ctx.fillRect(shX - 3, shBaseY - shH, 6, shH * 0.26);
    ctx.beginPath(); ctx.moveTo(shX - 3, shBaseY - shH * 0.94); ctx.lineTo(shX - 28, shBaseY - shH * 0.99); ctx.lineTo(shX - 28, shBaseY - shH * 0.87); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(shX + 3, shBaseY - shH * 0.86); ctx.lineTo(shX + 28, shBaseY - shH * 0.91); ctx.lineTo(shX + 28, shBaseY - shH * 0.79); ctx.closePath(); ctx.fill();
    ctx.restore();

    const cols = ["#111c19", "#0b1411", "#060b09"];
    for (let layer = 0; layer < 3; layer++) {
      const groundY = H * (0.68 + layer * 0.09);
      ctx.fillStyle = cols[layer]; ctx.fillRect(0, groundY, W, H - groundY);
      for (const tr of this.trees) {
        if (tr.layer !== layer) continue;
        const tx = ((tr.x + t * (0.002 + layer * 0.0015)) % 1.08 - 0.04) * W;
        const th = tr.h * H * (0.85 + layer * 0.28), tw = th * 0.28;
        const sway = Math.sin(t * 0.9 + tr.swayOff) * (3 + layer * 2);
        ctx.beginPath(); ctx.moveTo(tx + sway, groundY - th); ctx.lineTo(tx - tw, groundY + 12); ctx.lineTo(tx + tw, groundY + 12); ctx.closePath(); ctx.fill();
      }
      const mist = ctx.createLinearGradient(0, groundY - 45, 0, groundY + 35);
      mist.addColorStop(0, "rgba(130, 165, 160, 0)"); mist.addColorStop(0.5, `rgba(145, 175, 170, ${0.11 - layer * 0.025})`); mist.addColorStop(1, "rgba(130, 165, 160, 0)");
      ctx.fillStyle = mist; ctx.fillRect(0, groundY - 45, W, 80);
    }
  }

  _drawSnowPeaksScene(ctx, W, H, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#050b16"); sky.addColorStop(0.55, "#112238"); sky.addColorStop(1, "#0a121c");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    const gx = W * 0.72, gy = H * 0.56;
    const pulse = 0.22 + 0.28 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.4), 2);
    ctx.save();
    const aura = ctx.createRadialGradient(gx, gy - H * 0.14, 10, gx, gy - H * 0.14, H * 0.34);
    aura.addColorStop(0, `rgba(0, 229, 255, ${pulse * 0.42})`); aura.addColorStop(1, "rgba(0, 229, 255, 0)");
    ctx.fillStyle = aura; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(8, 16, 26, 0.58)";
    ctx.beginPath(); ctx.moveTo(gx - 95, gy + 60); ctx.lineTo(gx - 58, gy - H * 0.22); ctx.lineTo(gx - 18, gy - H * 0.28); ctx.lineTo(gx + 34, gy - H * 0.24); ctx.lineTo(gx + 16, gy - H * 0.17); ctx.lineTo(gx + 62, gy + 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(60, 235, 255, ${pulse * 0.72})`;
    for (let s = 0; s < 4; s++) {
      const sx = gx - 48 - s * 16, sy = gy - H * 0.18 + s * 22;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 24, sy - 16); ctx.lineTo(sx - 6, sy + 14); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    const drawRidge = (baseY, amp, freq, shift, col) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 24) {
        const y = baseY - Math.abs(Math.sin(x * freq + shift)) * amp - Math.abs(Math.cos(x * freq * 1.9 - shift)) * (amp * 0.45);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    };
    drawRidge(H * 0.62, H * 0.22, 0.0042, 1.2 + t * 0.015, "#152538");
    drawRidge(H * 0.74, H * 0.16, 0.0065, 3.4 + t * 0.028, "#0e1a29");
    drawRidge(H * 0.86, H * 0.10, 0.0090, 5.1 + t * 0.045, "#08101a");

    ctx.fillStyle = "rgba(220, 240, 255, 0.48)";
    for (const sf of this.snow) {
      const sx = ((sf.x + t * sf.vx) % 1 + 1) % 1 * W, sy = ((sf.y + t * sf.v) % 1) * H;
      ctx.beginPath(); ctx.arc(sx, sy, sf.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  _drawDesertScene(ctx, W, H, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#1c110c"); sky.addColorStop(0.48, "#5c3318"); sky.addColorStop(0.72, "#9c5c26"); sky.addColorStop(1, "#24140a");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const sun = ctx.createRadialGradient(W * 0.72, H * 0.46, 12, W * 0.72, H * 0.46, H * 0.30);
    sun.addColorStop(0, "rgba(255, 210, 128, 0.55)"); sun.addColorStop(1, "rgba(156, 92, 38, 0)");
    ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H);

    const drawDune = (baseY, amp, freq, shift, col) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 20) {
        const y = baseY + Math.sin(x * freq + shift) * amp + Math.cos(x * freq * 0.5 - shift) * (amp * 0.4);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    };
    drawDune(H * 0.58, 28, 0.0038, t * 0.06, "#693b1a");

    const wx = ((t * 0.032) % 1.3 - 0.15) * W, wy = H * 0.67;
    ctx.save(); ctx.fillStyle = "rgba(42, 22, 10, 0.52)";
    for (let seg = 0; seg < 6; seg++) {
      const sx = wx - seg * 38, sy = wy + Math.sin(t * 2.2 + seg * 0.8) * 9 - (seg === 0 ? 12 : 0);
      ctx.beginPath(); ctx.arc(sx, sy, 26 - seg * 2.5, Math.PI, Math.PI * 2); ctx.fill();
    }
    const dust = ctx.createRadialGradient(wx, wy - 8, 6, wx, wy - 8, 95);
    dust.addColorStop(0, "rgba(218, 148, 76, 0.32)"); dust.addColorStop(1, "rgba(218, 148, 76, 0)");
    ctx.fillStyle = dust; ctx.fillRect(wx - 110, wy - 110, 220, 140);
    ctx.restore();

    drawDune(H * 0.72, 34, 0.0046, 2.2 + t * 0.09, "#472711");
    drawDune(H * 0.85, 26, 0.0060, 4.4 + t * 0.14, "#261409");

    ctx.strokeStyle = "rgba(240, 185, 118, 0.22)"; ctx.lineWidth = 1.4;
    for (const s of this.sand) {
      const sx = ((s.x + t * s.v) % 1.1 - 0.05) * W, sy = s.y * H;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + s.len, sy - 2); ctx.stroke();
    }
  }
};
