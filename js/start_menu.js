// ============================================================================
// js/start_menu.js (v25.5 ONLINE) — Full-Bleed 3D Interactive Showroom Stage,
// Left-Rail Command Hub, Live 3D Vehicle + Avatar Turntable & 200km Spawn Map
// ============================================================================
window.KK = window.KK || {};

KK.StartMenu = class StartMenu {
  constructor(game) {
    this.game = game;
    this.isOpen = true;
    this.activeTab = "deploy"; // deploy | character | identity | settings
    this.deployStep = "rig";   // rig | map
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
    this.garageSearch = "";
    this.garageCategory = "all";
    this.favoriteVehicles = this._loadFavoriteVehicles();
    this.animT = 0;
    this._raf = null;
    this._faceDataUrlCache = {};

    // Full-screen 3D Showroom Stage state (single reusable WebGL context)
    this._stageRenderer = null;
    this._stageScene = null;
    this._stageCamera = null;
    this._stageTurntable = null;
    this._stageVehicle = null;
    this._stageAvatar = null;
    this._stageParticles = null;
    this._stageRing = null;
    this._stageKeyLight = null;
    this._stageRimLight = null;
    this._stageFog = null;
    this._stageReady = false;

    // Interactive orbit & smooth camera interpolation (tight 1:1 car + driver framing)
    this._camPreset = "hero";
    this._orbitYaw = 0.62;
    this._orbitPitch = 0.16;
    this._orbitDist = 6.8;
    this._targetYaw = 0.62;
    this._targetPitch = 0.16;
    this._targetDist = 6.8;
    this._lookTarget = (typeof THREE !== "undefined") ? new THREE.Vector3(-1.35, 0.95, 0.25) : { x: -1.35, y: 0.95, z: 0.25, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
    this._curLookTarget = (typeof THREE !== "undefined") ? new THREE.Vector3(-1.35, 0.95, 0.25) : { x: -1.35, y: 0.95, z: 0.25, lerp() {} };
    this._stageDragging = false;
    this._stageLastX = 0;
    this._stageLastY = 0;
    this._mouseNX = 0;
    this._mouseNY = 0;
    this._autoOrbit = true;
    this._lastDragTime = 0;

    // Shared secondary preview renderer (used by KK.GarageBlueprint 3D X-Ray modal)
    this._previewRenderer = null;
    this._sharedPreviewCanvas = null;

    this.overlay = document.getElementById("start-menu-overlay");
    this.canvas = document.getElementById("start-menu-canvas");
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.stageCanvas = document.getElementById("start-menu-3d-canvas");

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

    // Interactive 3D Stage Orbit + Zoom + Parallax
    if (this.stageCanvas) {
      this.stageCanvas.addEventListener("mousedown", (e) => {
        if (!this.isOpen) return;
        this._stageDragging = true;
        this._autoOrbit = false;
        this._stageLastX = e.clientX;
        this._stageLastY = e.clientY;
        this.stageCanvas.style.cursor = "grabbing";
      });
      this.stageCanvas.addEventListener("wheel", (e) => {
        if (!this.isOpen) return;
        e.preventDefault();
        this._targetDist = Math.max(2.3, Math.min(11.0, this._targetDist + e.deltaY * 0.0055));
      }, { passive: false });
    }
    window.addEventListener("mousemove", (e) => {
      if (!this.isOpen) return;
      this._mouseNX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      this._mouseNY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      if (!this._stageDragging) return;
      const dx = e.clientX - this._stageLastX;
      const dy = e.clientY - this._stageLastY;
      this._stageLastX = e.clientX;
      this._stageLastY = e.clientY;
      this._targetYaw -= dx * 0.0085;
      this._targetPitch = Math.max(0.04, Math.min(1.18, this._targetPitch + dy * 0.0065));
      this._lastDragTime = performance.now();
    });
    window.addEventListener("mouseup", () => {
      if (this._stageDragging) {
        this._stageDragging = false;
        if (this.stageCanvas) this.stageCanvas.style.cursor = "grab";
        this._lastDragTime = performance.now();
      }
    });
  }

  setStageCamera(preset) {
    this._camPreset = preset || "hero";
    this._autoOrbit = (preset !== "driver");
    document.querySelectorAll(".sm-cam-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.smcam === this._camPreset);
    });
    const narrow = window.innerWidth < 960;
    const xShift = narrow ? 0.15 : -1.35;
    if (this._camPreset === "driver") {
      // Close-up framing of the 3D avatar standing beside the rig
      this._targetYaw = 0.36;
      this._targetPitch = 0.10;
      this._targetDist = 3.1;
      this._lookTarget.set(narrow ? 2.15 : 1.55, 1.05, 1.25);
    } else if (this._camPreset === "low") {
      this._targetYaw = 0.72;
      this._targetPitch = 0.05;
      this._targetDist = 5.6;
      this._lookTarget.set(xShift * 0.85, 0.82, 0.25);
    } else if (this._camPreset === "top") {
      this._targetYaw = 0.52;
      this._targetPitch = 0.68;
      this._targetDist = 9.4;
      this._lookTarget.set(xShift * 0.85, 0.55, 0.15);
    } else {
      // "hero" — tight 1:1 automotive + driver framing filling the right stage
      this._targetYaw = 0.62;
      this._targetPitch = 0.16;
      this._targetDist = 6.8;
      this._lookTarget.set(xShift, 0.95, 0.25);
    }
  }

  goToTab(tabName) {
    this.activeTab = tabName || "deploy";
    if (this.activeTab === "deploy") this.deployStep = "rig";
    document.querySelectorAll(".sm-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.smtab === this.activeTab));
    if (this.activeTab === "character") this.setStageCamera("driver");
    else if (this.activeTab === "settings") this.setStageCamera("top");
    else if (this.activeTab === "identity") this.setStageCamera("low");
    else this.setStageCamera("hero");
    this.renderTab();
  }

  // =========================================================================
  // FULL-SCREEN 3D SHOWROOM STAGE (THREE.JS)
  // =========================================================================
  _ensureStage3D() {
    if (this._stageReady && this._stageRenderer) return true;
    if (typeof THREE === "undefined" || !this.stageCanvas) return false;

    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: this.stageCanvas,
        alpha: false,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch (e) {
      return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(w, h, false);
    if (renderer.shadowMap) renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070c12);
    const fog = new THREE.FogExp2(0x070c12, 0.048);
    scene.fog = fog;
    this._stageFog = fog;

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    camera.position.set(3.4, 1.9, 4.8);

    // Atmospheric Studio / Hangar Lighting
    const hemi = new THREE.HemisphereLight(0xb8dcff, 0x101822, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe6c2, 1.45);
    keyLight.position.set(8, 12, 9);
    scene.add(keyLight);
    this._stageKeyLight = keyLight;

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.05);
    rimLight.position.set(-10, 5, -8);
    scene.add(rimLight);
    this._stageRimLight = rimLight;

    const fillLight = new THREE.PointLight(0xf59e0b, 0.85, 22);
    fillLight.position.set(4.5, 2.8, 4.5);
    scene.add(fillLight);

    // Infinite Industrial Floor + Subtle Tactical Grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({ color: 0x090f17, roughness: 0.72, metalness: 0.35 })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.y = -0.14;
    scene.add(floor);

    const grid = new THREE.GridHelper(90, 45, 0x1f3a52, 0x102030);
    grid.position.y = -0.13;
    if (grid.material) {
      grid.material.transparent = true;
      grid.material.opacity = 0.42;
    }
    scene.add(grid);

    // Illuminated 3D Turntable Platform
    const turntable = new THREE.Group();
    const pedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(4.35, 4.75, 0.22, 48),
      new THREE.MeshStandardMaterial({ color: 0x101924, roughness: 0.48, metalness: 0.62 })
    );
    pedBase.position.y = -0.11;
    turntable.add(pedBase);

    const pedTop = new THREE.Mesh(
      new THREE.CylinderGeometry(4.05, 4.05, 0.04, 48),
      new THREE.MeshStandardMaterial({ color: 0x152232, roughness: 0.55, metalness: 0.5 })
    );
    pedTop.position.y = 0.01;
    turntable.add(pedTop);

    // Glowing Primary Amber Rim + Outer Cyan Tactical Ring
    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(4.04, 4.18, 64),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    innerRing.rotation.x = -Math.PI * 0.5;
    innerRing.position.y = 0.032;
    turntable.add(innerRing);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(4.85, 4.94, 64),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
    );
    outerRing.rotation.x = -Math.PI * 0.5;
    outerRing.position.y = -0.11;
    turntable.add(outerRing);
    this._stageRing = outerRing;

    // 4 Tick Marks around turntable compass
    const tickMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.48), tickMat);
      tick.position.set(Math.sin(ang) * 4.55, -0.09, Math.cos(ang) * 4.55);
      tick.rotation.y = ang;
      turntable.add(tick);
    }
    scene.add(turntable);
    this._stageTurntable = turntable;

    // Subtle close studio backdrop glow ring (keeps focus purely on vehicle & character)
    const rimLight2 = new THREE.PointLight(0x38bdf8, 0.9, 14);
    rimLight2.position.set(-4.5, 3.2, -3.5);
    scene.add(rimLight2);

    // Floating 3D Atmospheric Dust / Snow Embers
    const pCount = 260;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 34;
      pPos[i * 3 + 1] = 0.2 + Math.random() * 11;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xaad8ff,
      size: 0.085,
      transparent: true,
      opacity: 0.52,
      depthWrite: false
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);
    this._stageParticles = particles;

    this._stageRenderer = renderer;
    this._stageScene = scene;
    this._stageCamera = camera;
    this._stageReady = true;

    this._refreshStageVehicle();
    this._refreshStageAvatar();
    return true;
  }

  // Preserved for KK.GarageBlueprint 3D X-Ray diagnostic viewport
  _ensureSharedPreviewRenderer() {
    if (this._previewRenderer && this._sharedPreviewCanvas) return true;
    if (typeof THREE === "undefined") return false;
    const cv = document.createElement("canvas");
    cv.width = 560;
    cv.height = 430;
    cv.style.width = "100%";
    cv.style.height = "auto";
    cv.style.display = "block";
    const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this._sharedPreviewCanvas = cv;
    this._previewRenderer = renderer;
    return true;
  }

  _disposeStageSubject(obj) {
    if (!obj || !this._stageScene) return;
    this._stageScene.remove(obj);
    if (this.game && this.game._disposeObject3D) {
      this.game._disposeObject3D(obj);
    }
  }

  _refreshStageVehicle() {
    if (!this._stageScene) return;
    if (this._stageVehicle) {
      this._disposeStageSubject(this._stageVehicle);
      this._stageVehicle = null;
    }
    const g = this.game;
    const vid = this.selectedVehicleId || g.activeVehicleId || "uaz452";
    const vst = (g.ownedVehicles && g.ownedVehicles[vid]) ? g.ownedVehicles[vid] : KK.createDefaultVehicleState(vid);
    const rig = KK.VehicleBuilder && KK.VehicleBuilder.buildVehicle
      ? KK.VehicleBuilder.buildVehicle(vid, vst, true, true)
      : null;
    if (!rig || !rig.root) return;

    // Keep engineered ride height (do NOT drop chassis into wheel wells!)
    if (rig.wheelAssemblies) {
      for (const wa of rig.wheelAssemblies) {
        if (wa.strutMesh) wa.strutMesh.visible = false;
        if (wa.armMesh) wa.armMesh.visible = false;
      }
    }

    const wrap = new THREE.Group();
    wrap.add(rig.root);
    rig.root.updateMatrixWorld(true);

    // Measure ONLY visible mesh geometry (ignore distant SpotLight targets / helper anchors!)
    const box = new THREE.Box3();
    let meshCount = 0;
    rig.root.traverse((child) => {
      if (child.isMesh && child.visible && child.geometry) {
        // Skip oversized invisible/effect planes or distant light cones
        if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
        const gb = child.geometry.boundingBox;
        if (gb) {
          const gSize = new THREE.Vector3();
          gb.getSize(gSize);
          if (Math.max(gSize.x, gSize.y, gSize.z) > 18) return;
        }
        box.expandByObject(child);
        meshCount++;
      }
    });
    if (meshCount === 0 || box.isEmpty()) box.setFromObject(rig.root);

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    // Pure 1:1 natural proportions — NEVER rescale the vehicle!
    rig.root.scale.setScalar(1.0);
    rig.root.position.set(-center.x, -box.min.y + 0.03, -center.z);
    wrap.position.set(-0.35, 0, -0.1);
    wrap.rotation.y = 0.42;
    this._stageScene.add(wrap);
    this._stageVehicle = wrap;

    // Step the driver slightly outward for wide tanks/trucks so they never clip into the hull
    const halfW = Math.min(3.5, Math.max(1.0, size.x * 0.5));
    this._avatarX = Math.max(2.05, halfW + 0.95);
    if (this._stageAvatar) this._stageAvatar.position.x = this._avatarX;

    this._updateStageRigCard();
  }

  _refreshStageAvatar() {
    if (!this._stageScene) return;
    if (this._stageAvatar) {
      this._disposeStageSubject(this._stageAvatar);
      this._stageAvatar = null;
    }
    if (!KK.VehicleBuilder || !KK.VehicleBuilder.buildHumanAvatar) return;
    const g = this.game;
    const prof = g.characterProfile || KK.DEFAULT_CHARACTER;
    const cs = (g.network && g.network.callsign) ? g.network.callsign : "";
    const av = KK.VehicleBuilder.buildHumanAvatar(cs, null, prof);
    av.children.forEach((c) => { if (c.isSprite) c.visible = false; });
    av.position.set(this._avatarX || 2.15, 0.03, 1.35);
    av.rotation.y = -0.25;
    this._stageScene.add(av);
    this._stageAvatar = av;
  }

  _updateStageRigCard() {
    const card = document.getElementById("sm-stage-rig-card");
    if (!card) return;
    const g = this.game;
    const vid = this.selectedVehicleId || g.activeVehicleId || "uaz452";
    const v = KK.VEHICLES[vid];
    const vst = (g.ownedVehicles && g.ownedVehicles[vid]) || null;
    if (!v) return;
    const eng = KK.ENGINES[(vst && vst.engineId) || v.stockEngineId];
    const tw = KK.TOWNS[this.selectedTownId] || KK.TOWNS[0];
    const selPort = this.selectedPortId ? (KK.PORTS || []).find((p) => p.id === this.selectedPortId) : null;
    const spawnLbl = selPort ? selPort.name : (tw ? tw.name.split(" (")[0] : "HQ");
    card.innerHTML = `
      <div class="sm-rig-card-top">
        <div>
          <div class="sm-rig-card-kicker">ACTIVE RIG // ${v.category}</div>
          <div class="sm-rig-card-name">${v.name}</div>
        </div>
        <span class="sm-rig-card-spawn">SPAWN: ${spawnLbl}</span>
      </div>
      <div class="sm-rig-card-stats">
        <div><small>OUTPUT</small><b>${eng ? eng.stockHp + " HP" : "--"}</b></div>
        <div><small>TORQUE</small><b>${eng ? eng.baseTorqueNm + " Nm" : "--"}</b></div>
        <div><small>ENGINE</small><b>${eng ? eng.layout : "--"}</b></div>
        <div><small>MASS</small><b>${(v.massKg || 2000).toLocaleString()} kg</b></div>
      </div>`;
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
    this._refreshStageAvatar();
    if (rerenderUi) {
      this.renderTab();
    } else {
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
    this._refreshStageAvatar();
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
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    if (this.canvas) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    if (this._stageRenderer && this._stageCamera && this.isOpen) {
      this._stageRenderer.setSize(w, h, false);
      this._stageCamera.aspect = w / h;
      this._stageCamera.updateProjectionMatrix();
    }
  }

  open() {
    this.isOpen = true;
    this.deployStep = "rig";
    if (!this._hasDeployedOnce && !this.activeTab) this.activeTab = "deploy";
    this.selectedVehicleId = this.game.activeVehicleId || "uaz452";
    document.querySelectorAll(".sm-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.smtab === this.activeTab));
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    if (this.overlay) this.overlay.classList.remove("hidden");
    document.body.classList.add("start-menu-open");
    this._ensureStage3D();
    this._resizeCanvas();
    this._refreshStageVehicle();
    this._refreshStageAvatar();
    this.setStageCamera(this.activeTab === "character" ? "driver" : "hero");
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
    if (this._stageRenderer) {
      if (this._stageRenderer.renderLists) this._stageRenderer.renderLists.dispose();
      // Shrink idle showroom framebuffer to 1x1 during gameplay to free GPU VRAM
      this._stageRenderer.setSize(1, 1, false);
    }
    if (this.overlay) this.overlay.classList.add("hidden");
    document.body.classList.remove("start-menu-open");
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    g.audio.init();
    g.ui.toast(`Deployed to ${destName} in ${KK.VEHICLES[g.activeVehicleId].name}!`);
  }

  selectStartRig(vid) {
    if (!this.game.ownedVehicles[vid]) return;
    this.selectedVehicleId = vid;
    document.querySelectorAll(".sm-rig-chip").forEach((el) => {
      el.classList.toggle("selected", el.dataset.vid === vid);
    });
    this._refreshStageVehicle();
  }

  selectStartTown(tid) {
    this.selectedPortId = null;
    this.selectedTownId = parseInt(tid, 10) || 0;
    this._spawnTownChanged = true;
    this._drawSpawnMap();
    this._updateSpawnTownCard();
    this._updateStageRigCard();
  }

  _updateSpawnTownCard() {
    const card = document.getElementById("sm-spawn-town-card");
    if (!card) return;
    const rig = KK.VEHICLES[this.selectedVehicleId] || KK.VEHICLES.uaz452;
    const selPort = this.selectedPortId ? (KK.PORTS || []).find((p) => p.id === this.selectedPortId) : null;
    if (selPort) {
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <b style="font-size:14px;color:#38bdf8;">⚓ ${selPort.name}</b>
          <span style="padding:2px 8px;border-radius:4px;font-family:monospace;font-size:10.5px;font-weight:800;color:#081016;background:#38bdf8;">OCEAN PORT</span>
        </div>
        <div class="small muted" style="margin-top:5px;">Deploys directly at the coastal pier entrance. Drive onto the cyan pad &amp; press [F] to summon vessels.</div>
        <div class="small" style="margin-top:6px;color:#80faff;"><b>Selected Rig:</b> ${rig.name}</div>`;
      return;
    }
    const tw = KK.TOWNS[this.selectedTownId] || KK.TOWNS[0];
    const score = tw.survScore || 50;
    const col = tw.survColor || "#f59e0b";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <b style="font-size:14px;color:#f0f6fc;">${tw.name}</b>
        <span style="padding:2px 8px;border-radius:4px;font-family:monospace;font-size:10.5px;font-weight:800;color:#081016;background:${col};">SURVIVABILITY: ${tw.survivability || "MODERATE"} (${score}%)</span>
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

  // ZOOMABLE & PANNABLE ARCHIPELAGO SPAWN MAP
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

    ctx.fillStyle = "#081826"; ctx.fillRect(0, 0, W, H);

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
        ctx.strokeStyle = "rgba(0, 229, 255, 0.34)";
        ctx.lineWidth = Math.max(9.0, Math.min(18, 8.5 * zScale));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        ctx.strokeStyle = "#081826";
        ctx.lineWidth = Math.max(5.2, Math.min(11, 5.0 * zScale));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = Math.max(1.3, Math.min(2.4, 1.35 * zScale));
        ctx.beginPath();
        ctx.moveTo(sx + nx * railOff, sy + ny * railOff);
        ctx.lineTo(ex + nx * railOff, ey + ny * railOff);
        ctx.moveTo(sx - nx * railOff, sy - ny * railOff);
        ctx.lineTo(ex - nx * railOff, ey - ny * railOff);
        ctx.stroke();

        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = Math.max(1.7, Math.min(3.2, 1.75 * zScale));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        for (const [ax, ay] of [[sx, sy], [ex, ey]]) {
          ctx.fillStyle = "#ffd166";
          ctx.beginPath(); ctx.arc(ax, ay, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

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
          ctx.strokeStyle = "#38bdf8";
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
      const sel = (tw.id === this.selectedTownId && !this.selectedPortId);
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

    if (KK.AIRSTRIPS) {
      for (const a of KK.AIRSTRIPS) {
        const [px, py] = toPx(a.x, a.z);
        if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
        ctx.fillStyle = a.isInternational ? "#ffd166" : "#38bdf8";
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
        ctx.fillStyle = "#38bdf8";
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
    if (!this._spawnMapWinBound) {
      this._spawnMapWinBound = true;
      window.addEventListener("mousemove", (e) => {
        if (!this._mapDragging) return;
        const liveCv = document.getElementById("sm-spawn-map-canvas");
        if (!liveCv) { this._mapDragging = false; return; }
        const dx = e.clientX - this._mapLastX;
        const dy = e.clientY - this._mapLastY;
        if (Math.hypot(dx, dy) > 3) this._mapDragMoved = true;
        this._mapLastX = e.clientX;
        this._mapLastY = e.clientY;
        const rect = liveCv.getBoundingClientRect();
        if (!rect.width) return;
        const spanX = 196000 / this.mapZoom;
        const spanZ = (spanX * liveCv.height) / liveCv.width;
        this.mapPanX -= (dx / rect.width) * spanX;
        this.mapPanZ -= (dy / rect.height) * spanZ;
        this._drawSpawnMap();
      });
      window.addEventListener("mouseup", () => {
        if (this._mapDragging) {
          this._mapDragging = false;
          const liveCv = document.getElementById("sm-spawn-map-canvas");
          if (liveCv) liveCv.style.cursor = "grab";
        }
      });
    }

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
        this._updateStageRigCard();
      }
    });
  }

  _loadFavoriteVehicles() {
    try {
      const raw = localStorage.getItem("kk_fav_vehicles_v1");
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          const map = {};
          for (const id of arr) if (typeof id === "string") map[id] = true;
          return map;
        }
      }
    } catch (_) {}
    return {};
  }

  _saveFavoriteVehicles() {
    try {
      localStorage.setItem("kk_fav_vehicles_v1", JSON.stringify(Object.keys(this.favoriteVehicles).filter((k) => this.favoriteVehicles[k])));
    } catch (_) {}
  }

  toggleFavoriteVehicle(vid, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (!vid) return;
    if (this.favoriteVehicles[vid]) delete this.favoriteVehicles[vid];
    else this.favoriteVehicles[vid] = true;
    this._saveFavoriteVehicles();
    this.renderTab();
  }

  _classifyStartVehicle(v) {
    if (!v) return "offroad";
    const id = String(v.id || "").toLowerCase();
    const hay = `${v.category || ""} ${v.name || ""} ${v.desc || ""}`.toLowerCase();
    if (v.isTracked || /tank|apc|btr|military|missile|anti-air|sam|armored|spaa|howitzer|flak/.test(hay)) return "military";
    if ((v.massKg || 0) >= 5000 || /truck|haul|heavy|8x8|6x6|tractor|bus|semi/.test(hay)) return "heavy";
    if (["nsx_typer", "gtr_r35", "gr_gt", "toroferro_v10", "toroferro_v12", "porsche_dakar", "wrx", "evo", "dacia_sandero"].includes(id) ||
        /supercar|hypercar|sport|gt3|rally|sedan|coupe|drift|race|muscle|jdm|track|v12|v10|mid-engine|vtec|type-r|nsx|na1|exotic|roadster/.test(hay)) return "street";
    return "offroad";
  }

  _renderRigGrid() {
    const grid = document.getElementById("sm-rig-grid");
    const countLbl = document.getElementById("sm-fleet-count");
    if (!grid) return;
    const g = this.game;
    const ownedIds = Object.keys(g.ownedVehicles || {});
    const searchQ = (this.garageSearch || "").trim().toLowerCase();
    const cat = this.garageCategory || "all";

    const filteredIds = ownedIds.filter((vid) => {
      const v = KK.VEHICLES[vid];
      if (!v) return false;
      if (cat === "fav" && !this.favoriteVehicles[vid]) return false;
      if (cat !== "all" && cat !== "fav" && this._classifyStartVehicle(v) !== cat) return false;
      if (searchQ) {
        const hay = `${v.name} ${v.category || ""} ${v.brand || ""}`.toLowerCase();
        if (!hay.includes(searchQ)) return false;
      }
      return true;
    });

    filteredIds.sort((a, b) => {
      const fa = this.favoriteVehicles[a] ? 1 : 0;
      const fb = this.favoriteVehicles[b] ? 1 : 0;
      if (fa !== fb) return fb - fa;
      const va = KK.VEHICLES[a], vb = KK.VEHICLES[b];
      return (va ? va.name : a).localeCompare(vb ? vb.name : b);
    });

    if (countLbl) countLbl.textContent = `YOUR FLEET (${filteredIds.length}/${ownedIds.length} OWNED)`;

    grid.innerHTML = filteredIds.length > 0 ? filteredIds.map((vid) => {
      const v = KK.VEHICLES[vid];
      if (!v) return "";
      const sel = vid === this.selectedVehicleId;
      const isFav = !!this.favoriteVehicles[vid];
      const badge = v.devOnly
        ? `<span class="sm-secret-tag" style="background:#d62828;">DEV</span>`
        : (v.secretUnlock ? `<span class="sm-secret-tag">CLASSIFIED</span>` : "");
      return `<div class="sm-rig-chip ${sel ? "selected" : ""} ${isFav ? "favorited" : ""}" data-vid="${vid}" onclick="window.__GAME__.startMenu.selectStartRig('${vid}')">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
          <b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${v.name}</b>
          <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
            ${badge}
            <button class="sm-fav-btn ${isFav ? "active" : ""}" title="${isFav ? "Remove from Favorites" : "Pin to Favorites"}" onclick="window.__GAME__.startMenu.toggleFavoriteVehicle('${vid}', event)">${isFav ? "★" : "☆"}</button>
          </div>
        </div>
        <div class="small muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${v.category}</div>
      </div>`;
    }).join("") : `<div class="small muted" style="grid-column:1/-1;text-align:center;padding:18px 8px;">No vehicles match this filter. Try clearing search or switching category.</div>`;
  }

  renderTab() {
    const body = document.getElementById("sm-tab-body");
    const shell = document.querySelector(".start-menu-shell");
    if (!body) return;
    const g = this.game;
    const acc = g.account;
    const ownedIds = Object.keys(g.ownedVehicles || {});
    if (!g.ownedVehicles[this.selectedVehicleId]) this.selectedVehicleId = ownedIds[0] || "uaz452";

    if (shell) shell.classList.toggle("sm-shell-wide", this.activeTab === "deploy" && this.deployStep === "map");

    const balEl = document.getElementById("sm-header-balance");
    if (balEl) balEl.textContent = "$" + Math.floor(g.money).toLocaleString();
    const accEl = document.getElementById("sm-header-account");
    const hdrCs = (g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER";
    if (accEl) accEl.textContent = `${hdrCs} (LOCAL SAVE)`;

    this._updateStageRigCard();

    // =========================================================================
    // TAB 1: GARAGE & DEPLOY (3D STAGE LIVE ON RIGHT)
    // =========================================================================
    if (this.activeTab === "deploy") {
      if (this.deployStep === "rig") {
        const cat = this.garageCategory || "all";
        const favCount = ownedIds.filter((id) => !!this.favoriteVehicles[id]).length;
        const catChip = (cid, lbl) => `<button class="sm-cat-chip ${cat === cid ? "active" : ""}" onclick="window.__GAME__.startMenu.garageCategory='${cid}'; window.__GAME__.startMenu.renderTab();">${lbl}</button>`;

        body.innerHTML = `
          <div class="sm-section-card">
            <div class="sm-grid-2">
              <div>
                <label class="sm-lbl">DRIVER CALLSIGN</label>
                <input id="sm-callsign-input" class="sm-input" type="text" maxlength="18" value="${((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER").replace(/"/g, "&quot;")}" placeholder="Enter callsign..." />
              </div>
              <div>
                <label class="sm-lbl">ONLINE ROOM CODE</label>
                <div style="display:flex;gap:5px;">
                  <input id="sm-host-input" class="sm-input" type="text" value="${((g.network && g.network.roomCode) || "").replace(/"/g, "&quot;")}" placeholder="Solo / KK-A1B2" />
                  <button class="btn accent small" style="white-space:nowrap;" onclick="window.__GAME__.startMenu.hostOnlineFromMenu()">HOST</button>
                </div>
              </div>
            </div>
            <div class="small muted" style="margin-top:6px;">
              <b>SESSION:</b> ${(!g.network || g.network.mode === "offline") ? '<span style="color:#f59e0b;">SOLO SANDBOX</span>' : '<span style="color:#4ade80;">' + (g.network.isHost ? "HOSTING " : "JOINED ") + (g.network.roomCode || "") + '</span>'}
            </div>
          </div>

          <div class="sm-section-card" style="margin-top:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
              <label id="sm-fleet-count" class="sm-lbl" style="margin:0;">YOUR FLEET (${ownedIds.length} OWNED)</label>
              <input id="sm-garage-search" class="sm-input sm-garage-search" type="text" placeholder="Search cars..." value="${(this.garageSearch || "").replace(/"/g, "&quot;")}"
                oninput="window.__GAME__.startMenu.garageSearch=this.value; window.__GAME__.startMenu._renderRigGrid();" />
            </div>
            <div class="sm-cat-bar">
              ${catChip("all", "ALL")}
              ${catChip("fav", `★ FAVS${favCount > 0 ? " (" + favCount + ")" : ""}`)}
              ${catChip("offroad", "4×4")}
              ${catChip("street", "STREET")}
              ${catChip("heavy", "HEAVY")}
              ${catChip("military", "MILITARY")}
            </div>
            <div id="sm-rig-grid" class="sm-rig-grid"></div>
          </div>

          <div class="sm-deploy-actions">
            <button class="btn accent sm-deploy-btn" style="flex:1.15;" onclick="window.__GAME__.startMenu.quickDeploy()">LAUNCH INTO OBLAST</button>
            <button class="btn primary sm-deploy-btn" style="flex:0.95;" onclick="window.__GAME__.startMenu.goToSpawnMap()">SPAWN MAP ▶</button>
          </div>`;
        this._renderRigGrid();
        return;
      }

      // 200KM SPAWN MAP SUB-STEP
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;flex-wrap:wrap;">
          <label class="sm-lbl" style="margin:0;">CLICK ANY SETTLEMENT OR PORT TO DEPLOY</label>
          <span class="small muted"><b style="color:#2de08b;">●</b> High &nbsp;<b style="color:#ffd166;">●</b> Mod &nbsp;<b style="color:#ff9f1c;">●</b> Low &nbsp;<b style="color:#ff3b5c;">●</b> Extreme</span>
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
          <button class="btn small" onclick="window.__GAME__.startMenu.resetSpawnMap()">FIT</button>
        </div>
        <canvas id="sm-spawn-map-canvas" width="760" height="310" style="width:100%;height:auto;border:1px solid #2b4259;border-radius:8px;cursor:grab;display:block;" title="Scroll to zoom, drag to pan, click any town dot to deploy"></canvas>
        <div id="sm-spawn-town-card" class="sm-acc-box" style="margin-top:8px;"></div>
        <div style="margin-top:10px;display:flex;gap:8px;align-items:center;">
          <button class="btn" onclick="window.__GAME__.startMenu.backToRigStep()">◀ GARAGE</button>
          <button class="btn primary sm-deploy-btn" style="flex:1;" onclick="window.__GAME__.startMenu.closeAndDeploy()">DEPLOY TO SELECTED LOCATION</button>
        </div>`;
      this._drawSpawnMap();
      this._updateSpawnTownCard();
      this._bindSpawnMapClick();
      return;
    }

    // =========================================================================
    // TAB 2: CHARACTER CREATOR (CAMERA ZOOMS IN ON 3D AVATAR LIVE!)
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
        <div class="sm-section-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="sm-lbl" style="margin:0;color:#38bdf8;">LIVE 3D COURIER CUSTOMIZER</span>
            <button class="btn small" onclick="window.__GAME__.startMenu.randomizeCharacter()">RANDOMIZE</button>
          </div>
          <label class="sm-lbl">BODY TYPE</label>
          <div class="sm-gender-row">
            <button class="sm-gender-btn ${gender === "male" ? "active" : ""}" onclick="window.__GAME__.startMenu.updateCharField('gender','male',true)">MALE</button>
            <button class="sm-gender-btn ${gender === "female" ? "active" : ""}" onclick="window.__GAME__.startMenu.updateCharField('gender','female',true)">FEMALE</button>
          </div>

          <label class="sm-lbl">FACE</label>
          <div class="sm-face-grid">${faceTiles}</div>

          <label class="sm-lbl">TOP PATTERN</label>
          <div class="sm-chip-wrap">
            ${((KK.SHIRT_PATTERNS && KK.SHIRT_PATTERNS[gender]) || []).map((pt) => {
              const curTop = p.shirtPattern || (gender === "female" ? "f_top_wave" : "m_top_racer");
              const act = (curTop === pt.id);
              return `<button class="btn small ${act ? "primary" : ""}" onclick="window.__GAME__.startMenu.updateCharField('shirtPattern','${pt.id}',true)">${pt.name}</button>`;
            }).join("")}
          </div>

          <label class="sm-lbl">BOTTOM PATTERN</label>
          <div class="sm-chip-wrap">
            ${((KK.PANTS_PATTERNS && KK.PANTS_PATTERNS[gender]) || []).map((pt) => {
              const curBot = p.pantsPattern || (gender === "female" ? "f_bot_denim" : "m_bot_cargo");
              const act = (curBot === pt.id);
              return `<button class="btn small ${act ? "primary" : ""}" onclick="window.__GAME__.startMenu.updateCharField('pantsPattern','${pt.id}',true)">${pt.name}</button>`;
            }).join("")}
          </div>

          <label class="sm-lbl">HEADWEAR</label>
          <div class="sm-chip-wrap">
            ${[
              { id: "none", name: "None" },
              { id: "ushanka", name: "Ushanka" },
              { id: "cap", name: "Cap" },
              { id: "beanie", name: "Beanie" }
            ].map((ht) => {
              const curHat = p.hatStyle || "none";
              const act = (curHat === ht.id);
              return `<button class="btn small ${act ? "primary" : ""}" onclick="window.__GAME__.startMenu.updateCharField('hatStyle','${ht.id}',true)">${ht.name}</button>`;
            }).join("")}
          </div>

          <label class="sm-lbl">PALETTE</label>
          <div class="sm-color-row">
            <label class="sm-color-pill"><span>Shirt</span><input type="color" value="${p.shirtColor || "#d96b27"}" oninput="window.__GAME__.startMenu.updateCharField('shirtColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Pants</span><input type="color" value="${p.pantsColor || "#24303c"}" oninput="window.__GAME__.startMenu.updateCharField('pantsColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Hair</span><input type="color" value="${p.hairColor || "#2a1d15"}" oninput="window.__GAME__.startMenu.updateCharField('hairColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Hat</span><input type="color" value="${p.hatColor || "#2a313b"}" oninput="window.__GAME__.startMenu.updateCharField('hatColor',this.value,false)" /></label>
            <label class="sm-color-pill"><span>Skin</span><input type="color" value="${p.skinColor || "#e6b89c"}" onchange="window.__GAME__.startMenu.updateCharField('skinColor',this.value,true)" /></label>
          </div>

          <div class="sm-slider-row">
            <div class="sm-slider-box">
              <div style="display:flex;justify-content:space-between;"><span>HEIGHT</span><b id="sm-char-height-val" style="color:#38bdf8;">${Math.round((p.height || 1) * 100)}%</b></div>
              <input type="range" min="0.84" max="1.18" step="0.01" value="${p.height || 1.0}" oninput="window.__GAME__.startMenu.updateCharField('height',this.value,false)" />
            </div>
            <div class="sm-slider-box">
              <div style="display:flex;justify-content:space-between;"><span>BUILD</span><b id="sm-char-width-val" style="color:#f59e0b;">${Math.round((p.width || 1) * 100)}%</b></div>
              <input type="range" min="0.82" max="1.20" step="0.01" value="${p.width || 1.0}" oninput="window.__GAME__.startMenu.updateCharField('width',this.value,false)" />
            </div>
          </div>
        </div>

        <div class="sm-deploy-actions">
          <button class="btn primary sm-deploy-btn" style="flex:1;" onclick="window.__GAME__.startMenu.goToTab('deploy')">DONE • BACK TO GARAGE</button>
        </div>`;
      return;
    }

    // =========================================================================
    // TAB 3: COURIER PROFILE (100% LOCAL BROWSER SAVE — NO SIGN-IN REQUIRED)
    // =========================================================================
    if (this.activeTab === "identity" || this.activeTab === "account") {
      const p = g.characterProfile || KK.DEFAULT_CHARACTER;
      const thumbUrl = this._getFaceThumbUrl(p.faceId || "m_stoic", p.skinColor || "#e6b89c");
      const curCs = ((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER").replace(/"/g, "&quot;");
      const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
      body.innerHTML = `
        <div class="sm-universe-banner">
          <img class="sm-universe-avatar-icon" src="${thumbUrl}" alt="Avatar" />
          <div style="flex:1;">
            <div class="sm-lbl" style="margin:0;color:#f59e0b;">COURIER PROFILE</div>
            <div class="small muted">Fleet, cash &amp; armory save automatically in your browser.</div>
          </div>
        </div>
        <div class="sm-stat-strip">
          <div><small>CASH</small><b style="color:#2de08b;">$${Math.floor(g.money).toLocaleString()}</b></div>
          <div><small>RIGS</small><b>${ownedIds.length}</b></div>
          <div><small>ARMS</small><b style="color:#f59e0b;">${Object.keys(g.ownedWeapons || { mosin: 1 }).length}/7</b></div>
          <div><small>DIST</small><b>${(g.stats.distanceKm || 0).toFixed(1)}k</b></div>
        </div>
        <div class="sm-acc-box">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div>
              <label class="sm-lbl">RADIO CALLSIGN</label>
              <input id="sm-acc-user" class="sm-input" type="text" maxlength="18" value="${curCs}" placeholder="Choose your callsign..." />
            </div>
            <div class="small muted">No account or server needed — your progress stays right in this browser and carries into P2P rooms.</div>
          </div>
          <div class="btn-row" style="margin-top:10px;">
            <button class="btn primary small" onclick="window.__GAME__.startMenu.continueAsFreelancer()">SAVE CALLSIGN &amp; DEPLOY ▶</button>
          </div>
        </div>
        <div class="sm-acc-box" style="margin-top:10px;border-color:${isDev ? 'rgba(45,224,139,0.55)' : 'rgba(245,158,11,0.4)'};">
          <label class="sm-lbl" style="color:${isDev ? '#2de08b' : '#f59e0b'};">🔑 DEVELOPER ACCESS CODE ${isDev ? "— VERIFIED ✓" : ""}</label>
          ${isDev ? `
            <div class="small muted" style="margin-bottom:8px;">Dev vehicles, F-205E &amp; Zolotoy MG-3 are unlocked in your fleet.</div>
            <div class="btn-row">
              <button class="btn accent small" onclick="window.__GAME__.grantDevTestFunds()">+$2M TEST FUNDS</button>
              <button class="btn warn small" onclick="window.__GAME__.revokeDevAccess()">🔒 LOCK DEV MODE</button>
            </div>` : `
            <div style="display:flex;gap:6px;margin-top:4px;">
              <input id="sm-dev-code" class="sm-input" type="password" placeholder="Enter dev access code..." onkeydown="if(event.key==='Enter') window.__GAME__.submitDevAccessCode('sm-dev-code','sm-dev-msg')" />
              <button class="btn primary small" style="white-space:nowrap;" onclick="window.__GAME__.submitDevAccessCode('sm-dev-code','sm-dev-msg')">VERIFY</button>
            </div>
            <div id="sm-dev-msg" class="small" style="margin-top:5px;min-height:14px;"></div>`}
        </div>`;
      return;
    }

    // =========================================================================
    // TAB 4: SETTINGS & KEYBINDS (Synced with In-Game Command Center [O])
    // =========================================================================
    const hudDens = (g.ui && g.ui.hudDensity) || "full";
    const quickKbs = (KK.KEYBINDS || []).filter((k) => ["interact", "force_exit", "drive", "drivemode", "winch", "map", "contracts", "options", "players", "flt_stick", "inventory"].includes(k.id));
    body.innerHTML = `
      <div class="sm-section-card" style="margin-bottom:10px;">
        <label class="sm-lbl">GRAPHICS PRESET</label>
        <div class="kk-seg" style="margin-top:4px;">
          <button class="kk-seg-btn ${g.gfxPreset === 'potato' ? 'active amber' : ''}" onclick="window.__GAME__.setGraphicsPreset('potato'); window.__GAME__.startMenu.renderTab();">POTATO</button>
          <button class="kk-seg-btn ${g.gfxPreset === 'low' ? 'active' : ''}" onclick="window.__GAME__.setGraphicsPreset('low'); window.__GAME__.startMenu.renderTab();">LOW</button>
          <button class="kk-seg-btn ${g.gfxPreset === 'med' ? 'active' : ''}" onclick="window.__GAME__.setGraphicsPreset('med'); window.__GAME__.startMenu.renderTab();">MED</button>
          <button class="kk-seg-btn ${g.gfxPreset === 'high' ? 'active' : ''}" onclick="window.__GAME__.setGraphicsPreset('high'); window.__GAME__.startMenu.renderTab();">HIGH</button>
        </div>

        <label class="sm-lbl" style="margin-top:10px;">PARTICLES &amp; EFFECTS</label>
        <div class="kk-seg" style="margin-top:4px;">
          <button class="kk-seg-btn ${g.particles.quality === 'off' ? 'active warn' : ''}" onclick="window.__GAME__.setParticleQuality('off'); window.__GAME__.startMenu.renderTab();">OFF</button>
          <button class="kk-seg-btn ${g.particles.quality === 'low' ? 'active' : ''}" onclick="window.__GAME__.setParticleQuality('low'); window.__GAME__.startMenu.renderTab();">LOW</button>
          <button class="kk-seg-btn ${g.particles.quality === 'med' ? 'active' : ''}" onclick="window.__GAME__.setParticleQuality('med'); window.__GAME__.startMenu.renderTab();">MED</button>
          <button class="kk-seg-btn ${g.particles.quality === 'high' ? 'active' : ''}" onclick="window.__GAME__.setParticleQuality('high'); window.__GAME__.startMenu.renderTab();">HIGH</button>
        </div>

        <label class="sm-lbl" style="margin-top:10px;">HUD DENSITY</label>
        <div class="kk-seg" style="margin-top:4px;">
          <button class="kk-seg-btn ${hudDens === 'full' ? 'active amber' : ''}" onclick="if(window.__GAME__.ui){window.__GAME__.ui.hudDensity='full'; window.__GAME__.ui.applyHudPrefs(); window.__GAME__.ui._saveHudPrefs();} window.__GAME__.startMenu.renderTab();">FULL</button>
          <button class="kk-seg-btn ${hudDens === 'minimal' ? 'active amber' : ''}" onclick="if(window.__GAME__.ui){window.__GAME__.ui.hudDensity='minimal'; window.__GAME__.ui.applyHudPrefs(); window.__GAME__.ui._saveHudPrefs();} window.__GAME__.startMenu.renderTab();">MINIMAL</button>
          <button class="kk-seg-btn ${hudDens === 'clean' ? 'active amber' : ''}" onclick="if(window.__GAME__.ui){window.__GAME__.ui.hudDensity='clean'; window.__GAME__.ui.applyHudPrefs(); window.__GAME__.ui._saveHudPrefs();} window.__GAME__.startMenu.renderTab();">CLEAN</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px;">
          <div class="kk-toggle-row" onclick="window.__GAME__.togglePerfOpt('weatherFx'); window.__GAME__.startMenu.renderTab();">
            <div class="kk-toggle-meta"><b>Weather FX</b><span>3D rain &amp; snow particles</span></div>
            <div class="kk-switch ${g.perfOpts && g.perfOpts.weatherFx ? 'on' : ''}"></div>
          </div>
          <div class="kk-toggle-row" onclick="window.__GAME__.togglePerfOpt('cityDetail'); window.__GAME__.startMenu.renderTab();">
            <div class="kk-toggle-meta"><b>City Skyline Detail</b><span>Zolotoy towers &amp; props</span></div>
            <div class="kk-switch ${g.perfOpts && g.perfOpts.cityDetail ? 'on' : ''}"></div>
          </div>
          <div class="kk-toggle-row" onclick="window.__GAME__.toggleAudioMute(); window.__GAME__.startMenu.renderTab();">
            <div class="kk-toggle-meta"><b>Master Audio</b><span>Engines, radio, weapons &amp; ambience</span></div>
            <div class="kk-switch ${!g.audio.muted ? 'on' : ''}"></div>
          </div>
        </div>
      </div>

      <div class="sm-section-card">
        <label class="sm-lbl">CORE KEYBINDS</label>
        <div style="display:flex;flex-direction:column;gap:4px;margin-top:4px;">
          ${quickKbs.map((kb) => `
            <div class="qpop-row">
              <span>${kb.label}</span>
              <span class="qpop-keys">${kb.keys.map((k) => `<kbd>${k}</kbd>`).join("")}</span>
            </div>`).join("")}
        </div>
      </div>`;
  }

  hostOnlineFromMenu() {
    const g = this.game;
    const csInput = document.getElementById("sm-callsign-input");
    const cs = (csInput && csInput.value.trim()) ? csInput.value.trim().slice(0, 18) : (g.network ? g.network.callsign : "DRIVER");
    if (g.network) g.network.hostRoom(cs);
  }

  _tick(nowMs) {
    if (!this.isOpen) { this._raf = null; return; }
    this.animT = nowMs * 0.001;

    // Cycle sector caption & atmospheric 3D lighting mood
    const segDur = 11.0;
    const phase = this.animT % (segDur * 3);
    const idx = Math.floor(phase / segDur);
    const lbls = [
      "SECTOR 01 // BLACK TIMBER TAIGA — HANGAR BAY 04",
      "SECTOR 02 // NORTHERN ALPINE PEAKS — RADAR CLEAR",
      "SECTOR 03 // RED SANDS DESERT — OUTPOST TELEMETRY LIVE"
    ];
    const captionEl = document.getElementById("sm-biome-caption");
    if (captionEl) captionEl.textContent = lbls[idx];

    if (this._stageReady && this._stageRenderer && this._stageScene && this._stageCamera) {
      // Resume slow auto-orbit 4s after user finishes dragging (except in driver close-up)
      if (!this._stageDragging && this._camPreset !== "driver" && (nowMs - this._lastDragTime > 4000)) {
        this._autoOrbit = true;
      }
      if (this._autoOrbit) {
        this._targetYaw += 0.0022;
      }

      // Smoothly interpolate orbit + lookAt + subtle mouse parallax
      const lerp = 0.085;
      this._orbitYaw += (this._targetYaw - this._orbitYaw) * lerp;
      this._orbitPitch += (this._targetPitch - this._orbitPitch) * lerp;
      this._orbitDist += (this._targetDist - this._orbitDist) * lerp;
      this._curLookTarget.lerp(this._lookTarget, lerp);

      const parYaw = this._stageDragging ? 0 : this._mouseNX * 0.055;
      const parPitch = this._stageDragging ? 0 : this._mouseNY * 0.03;
      const yaw = this._orbitYaw + parYaw;
      const pitch = Math.max(0.03, Math.min(1.22, this._orbitPitch + parPitch));

      const cx = this._curLookTarget.x + Math.sin(yaw) * Math.cos(pitch) * this._orbitDist;
      const cy = this._curLookTarget.y + Math.sin(pitch) * this._orbitDist;
      const cz = this._curLookTarget.z + Math.cos(yaw) * Math.cos(pitch) * this._orbitDist;
      this._stageCamera.position.set(cx, cy, cz);
      this._stageCamera.lookAt(this._curLookTarget);

      // Subtle living motion on stage elements
      if (this._stageRing) this._stageRing.rotation.z = this.animT * 0.18;
      if (this._stageAvatar && this._stageAvatar.userData && this._stageAvatar.userData.animate) {
        this._stageAvatar.userData.animate(0, false, false, false, false, null);
      }
      if (this._stageParticles) {
        this._stageParticles.rotation.y = this.animT * 0.03;
        this._stageParticles.position.y = Math.sin(this.animT * 0.45) * 0.25;
      }

      // Subtle biome lighting mood shift (zero-GC pre-allocated colors)
      if (this._stageRimLight && this._stageFog) {
        if (!this._stageRimTargets) {
          this._stageRimTargets = [new THREE.Color(0x38bdf8), new THREE.Color(0x7dd3fc), new THREE.Color(0xf59e0b)];
          this._stageFogTargets = [new THREE.Color(0x070d14), new THREE.Color(0x07101c), new THREE.Color(0x120c08)];
        }
        this._stageRimLight.color.lerp(this._stageRimTargets[idx], 0.015);
        this._stageFog.color.lerp(this._stageFogTargets[idx], 0.015);
        this._stageScene.background.copy(this._stageFog.color);
      }

      this._stageRenderer.render(this._stageScene, this._stageCamera);
    } else {
      // Graceful 2D fallback if WebGL is unavailable
      this._drawBackdrop();
    }

    this._raf = requestAnimationFrame((t) => this._tick(t));
  }

  _drawBackdrop() {
    const ctx = this.ctx, cv = this.canvas;
    if (!ctx || !cv) return;
    const W = cv.width, H = cv.height;
    const grad = ctx.createRadialGradient(W * 0.65, H * 0.45, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
    grad.addColorStop(0, "#102030");
    grad.addColorStop(1, "#05090e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
};
