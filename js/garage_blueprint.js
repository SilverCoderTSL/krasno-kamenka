// ============================================================================
// js/garage_blueprint.js (v13.8) — Interactive 2D Car Blueprint Workbench,
// Brand/Material Color-Coded Modules, Contextual Tuning & Quick Presets!
// ============================================================================
window.KK = window.KK || {};

KK.GarageBlueprint = {
  viewMode: "3d", // "3d" (Real-Model Interactive 3D X-Ray!) or "2d" (Classic 2D Blueprint)
  _xrayRaf: null,
  _xrayScene: null,
  _xrayCam: null,
  _xrayRig: null,
  _xrayMeshes: [],
  _xrayPins: [],
  _xrayYaw: 0.68,
  _xrayPitch: 0.28,
  _xrayZoom: 1.0,
  _xrayTargetYaw: 0.68,
  _xrayTargetPitch: 0.28,
  _xrayTargetZoom: 1.0,
  _xrayLookY: 0.88,
  _xrayLookZ: 0.0,
  _xrayTargetLookY: 0.88,
  _xrayTargetLookZ: 0.0,
  _xrayAutoSpin: true,
  _xrayShellOn: true,
  _xrayHoodOpen: false,
  _xrayLightsOn: false,
  _xrayMode: "xray", // "xray" | "showroom"
  _xraySelectedMod: "engine_swap",
  _xrayDragging: false,
  _xrayHovered: null,
  _xrayHoveredMod: null,
  _xrayRaycaster: null,
  _xrayFocusPreset: "all",
  _xrayVs: null,

  _syncToggleButtons() {
    const bShell = document.getElementById("gx-btn-shell");
    if (bShell) bShell.classList.toggle("active", this._xrayShellOn);
    const bHood = document.getElementById("gx-btn-hood");
    if (bHood) bHood.classList.toggle("active", this._xrayHoodOpen);
    const bSpin = document.getElementById("gx-btn-spin");
    if (bSpin) bSpin.classList.toggle("active", this._xrayAutoSpin);
    const bLights = document.getElementById("gx-btn-lights");
    if (bLights) bLights.classList.toggle("active", this._xrayLightsOn);
  },

  _getModHp(vs, modId) {
    if (!vs) return 100;
    if (modId === "engine_swap") return Math.round(KK.getEngineOverallHealth(vs));
    if (modId === "tires_psi") {
      const arr = vs.tiresHP || [100];
      return Math.round(arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length));
    }
    if (vs.parts && vs.parts[modId] && typeof vs.parts[modId].hp === "number") {
      return Math.round(vs.parts[modId].hp);
    }
    if (vs.health && typeof vs.health[modId] === "number") {
      return Math.round(vs.health[modId]);
    }
    return 100;
  },

  _getAddonIds(vehicleId, modId) {
    if (KK.UpgradeRegistry && KK.UpgradeRegistry.listIdsForSlot) {
      return KK.UpgradeRegistry.listIdsForSlot(vehicleId, modId);
    }
    if (vehicleId === "pzkpfw_140a4") {
      return modId === "addon_front" ? ["sturmKit", "hdWinch"] : ["ledLightbar"];
    }
    if (vehicleId === "t72") {
      return modId === "addon_front"
        ? ["t72Kontakt5", "t72EmpShield", "hdWinch", "bullbar"]
        : ["t72Snorkel", "t72AcousticJammer", "t72SeismicFcs", "ledLightbar"];
    }
    return modId === "addon_front" ? ["bullbar", "hdWinch"] : ["snorkel", "ledLightbar"];
  },

  setViewMode(mode) {
    this.viewMode = (mode === "2d") ? "2d" : "3d";
    if (this.viewMode === "2d") this.unmount3D();
    if (window.__GAME__ && window.__GAME__.ui) window.__GAME__.ui.renderGarage();
  },

  setCameraPreset(preset) {
    this._xrayFocusPreset = preset || "all";
    this._xrayAutoSpin = (preset === "all" || preset === "showroom");
    if (preset === "engine") {
      this._xrayTargetYaw = 0.42; this._xrayTargetPitch = 0.34; this._xrayTargetZoom = 0.62;
      this._xrayTargetLookY = 0.92; this._xrayTargetLookZ = 1.25;
      this._xrayHoodOpen = true;
    } else if (preset === "drivetrain") {
      this._xrayTargetYaw = 1.48; this._xrayTargetPitch = 0.22; this._xrayTargetZoom = 0.78;
      this._xrayTargetLookY = 0.62; this._xrayTargetLookZ = 0.0;
      this._xrayShellOn = true;
    } else if (preset === "suspension" || preset === "wheels") {
      this._xrayTargetYaw = 1.05; this._xrayTargetPitch = 0.14; this._xrayTargetZoom = 0.62;
      this._xrayTargetLookY = 0.54; this._xrayTargetLookZ = 1.05;
    } else if (preset === "side") {
      this._xrayTargetYaw = Math.PI * 0.5; this._xrayTargetPitch = 0.14; this._xrayTargetZoom = 0.94;
      this._xrayTargetLookY = 0.78; this._xrayTargetLookZ = 0.0;
    } else if (preset === "rear") {
      this._xrayTargetYaw = Math.PI - 0.48; this._xrayTargetPitch = 0.24; this._xrayTargetZoom = 0.95;
      this._xrayTargetLookY = 0.85; this._xrayTargetLookZ = 0.0;
    } else {
      this._xrayTargetYaw = 0.68; this._xrayTargetPitch = 0.26; this._xrayTargetZoom = 0.98;
      this._xrayTargetLookY = 0.86; this._xrayTargetLookZ = 0.0;
      this._xrayHoodOpen = false;
    }
    document.querySelectorAll(".gx-cam-btn").forEach((b) => b.classList.toggle("active", b.dataset.preset === this._xrayFocusPreset));
    this._syncToggleButtons();
  },

  toggleShowroomLights() {
    this._xrayLightsOn = !this._xrayLightsOn;
    const b = document.getElementById("gx-btn-lights");
    if (b) b.classList.toggle("active", this._xrayLightsOn);
  },

  setSelectedMod(modId) {
    this._xraySelectedMod = modId;
    for (let i = 0; i < (this._xrayPins || []).length; i++) {
      this._xrayPins[i].el.classList.toggle("selected", this._xrayPins[i].modId === modId);
    }
    document.querySelectorAll(".bp-pill").forEach((el) => {
      el.classList.toggle("active", el.dataset.mod === modId);
    });
  },

  refreshRigVisuals(vs, rebuildMesh = false) {
    if (!this._xrayScene || !this._xrayRig || !vs) return;
    this._xrayVs = vs;
    if (rebuildMesh) {
      if (this._xrayRig.root) {
        this._xrayScene.remove(this._xrayRig.root);
        if (window.__GAME__ && window.__GAME__._disposeObject3D) {
          window.__GAME__._disposeObject3D(this._xrayRig.root);
        }
      }
      const newRig = KK.VehicleBuilder.buildVehicle(vs.vehicleId, vs, false, false);
      this._xrayScene.add(newRig.root);
      this._xrayRig = newRig;
      this._xrayMeshes = Array.isArray(newRig.xrayMeshes) ? newRig.xrayMeshes.slice() : [];
      if (this._xrayPins && this._xrayPins.length > 0) {
        const byMod = {};
        for (const m of this._xrayMeshes) {
          if (m && m.userData && m.userData.xrayModId && !byMod[m.userData.xrayModId]) {
            byMod[m.userData.xrayModId] = m;
          }
        }
        const wheelMount = (newRig.wheelAssemblies && newRig.wheelAssemblies.length > 0)
          ? newRig.wheelAssemblies[newRig.wheelAssemblies.length - 1].mount
          : null;
        for (const pin of this._xrayPins) {
          if (pin.modId && byMod[pin.modId]) {
            pin.mesh = byMod[pin.modId];
          } else if (pin.modId === "tires_psi" && wheelMount) {
            pin.mesh = wheelMount;
          }
        }
      }
    } else {
      if (this._xrayRig.applyUpgrades) this._xrayRig.applyUpgrades(vs);
      if (vs.tuning) {
        if (this._xrayRig.setTireSizeScale && vs.tuning.tireSizeScale !== undefined) {
          this._xrayRig.setTireSizeScale(vs.tuning.tireSizeScale);
        }
        if (this._xrayRig.setWheelOffset && vs.tuning.wheelOffset !== undefined) {
          this._xrayRig.setWheelOffset(vs.tuning.wheelOffset);
        }
      }
    }
  },

  toggleXrayShell() {
    this._xrayShellOn = !this._xrayShellOn;
    const b = document.getElementById("gx-btn-shell");
    if (b) b.classList.toggle("active", this._xrayShellOn);
  },

  toggleXrayHood() {
    this._xrayHoodOpen = !this._xrayHoodOpen;
    const b = document.getElementById("gx-btn-hood");
    if (b) b.classList.toggle("active", this._xrayHoodOpen);
  },

  toggleAutoSpin() {
    this._xrayAutoSpin = !this._xrayAutoSpin;
    const b = document.getElementById("gx-btn-spin");
    if (b) b.classList.toggle("active", this._xrayAutoSpin);
  },

  unmount3D() {
    if (this._xrayRaf) { cancelAnimationFrame(this._xrayRaf); this._xrayRaf = null; }
    if (this._xrayScene && this._xrayRig && this._xrayRig.root) {
      this._xrayScene.remove(this._xrayRig.root);
      if (window.__GAME__ && window.__GAME__._disposeObject3D) {
        window.__GAME__._disposeObject3D(this._xrayRig.root);
      }
      this._xrayRig = null;
    }
    if (this._xrayScene && Array.isArray(this._xrayStageExtras)) {
      for (const obj of this._xrayStageExtras) {
        this._xrayScene.remove(obj);
        if (window.__GAME__ && window.__GAME__._disposeObject3D) window.__GAME__._disposeObject3D(obj);
      }
      this._xrayStageExtras = [];
    }
    this._xrayScene = null;
    this._xrayCam = null;
    this._xrayVs = null;
    this._xrayMeshes = [];
    this._xrayPins = [];
    this._xrayHovered = null;
    this._xrayHoveredMod = null;
    const sm = window.__GAME__ && window.__GAME__.startMenu;
    if (sm && sm._sharedPreviewCanvas && sm._sharedPreviewCanvas.parentNode && sm._sharedPreviewCanvas.id === "gbp-xray-canvas") {
      sm._sharedPreviewCanvas.parentNode.removeChild(sm._sharedPreviewCanvas);
      if (sm._previewRenderer && !sm.isOpen) sm._previewRenderer.setSize(1, 1, false);
    }
  },

  mount3D(vs, spec, selId, opts = null) {
    const isShowroom = !!(opts && opts.showroom);
    if (!isShowroom && this.viewMode !== "3d") { this.unmount3D(); return; }
    const holder = document.getElementById("gbp-xray-holder");
    const pinLayer = document.getElementById("gbp-xray-pins");
    const game = window.__GAME__;
    if (!holder || !game || !game.startMenu || typeof THREE === "undefined") return;
    if (!game.startMenu._ensureSharedPreviewRenderer()) return;

    this.unmount3D();
    this._xrayMode = isShowroom ? "showroom" : "xray";
    this._xraySelectedMod = selId || "engine_swap";
    this._xrayVs = vs;
    const renderer = game.startMenu._previewRenderer;
    const cv = game.startMenu._sharedPreviewCanvas;
    const W = 560, H = 430;
    cv.id = "gbp-xray-canvas";
    cv.width = W; cv.height = H;
    cv.style.width = "100%"; cv.style.height = "auto"; cv.style.display = "block"; cv.style.borderRadius = "10px";
    holder.innerHTML = "";
    holder.appendChild(cv);
    renderer.setSize(W, H, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b13);
    const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 70);

    // Sleek industrial diagnostic bay lighting
    scene.add(new THREE.AmbientLight(0x94b8d8, 0.95));
    const keyL = new THREE.DirectionalLight(0xeef8ff, 1.45); keyL.position.set(5, 9, 6); scene.add(keyL);
    const rimL = new THREE.DirectionalLight(0x00e5ff, 1.15); rimL.position.set(-7, 4, -6); scene.add(rimL);
    const warmL = new THREE.DirectionalLight(0xffb703, 0.45); warmL.position.set(3, 2, -6); scene.add(warmL);

    // Holographic Garage Turntable Platform & Diagnostic Floor Grid
    const grid = new THREE.GridHelper(12, 24, 0x00e5ff, 0x102235);
    grid.position.y = -0.02;
    scene.add(grid);
    const platR = Math.max(2.9, (spec.bodyLen || 4.4) * 0.64);
    const ringGeo = new THREE.RingGeometry(platR - 0.08, platR, 48);
    ringGeo.rotateX(-Math.PI * 0.5);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.48, side: THREE.DoubleSide });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.005;
    scene.add(ringMesh);
    this._xrayStageExtras = [grid, ringMesh];

    // Build the REAL vehicle rig with full built-in 3D X-Ray internals AND live engineBay!
    const rig = KK.VehicleBuilder.buildVehicle(vs.vehicleId, vs, false, false);
    scene.add(rig.root);

    // Collect the vehicle's REAL built-in xrayMeshes for direct 3D raycasting + projected callout pins!
    const realXrayMeshes = Array.isArray(rig.xrayMeshes) ? rig.xrayMeshes.slice() : [];
    const modLabels = {
      engine_swap: "ENGINE", radiator: "RADIATOR", intercooler: "INTERCOOLER",
      gearboxGears: "GEARBOX", transferCase: "4WD / DIFF", driveshaft: "DRIVESHAFT",
      tieRods: "STEERING", crankshaft: "CRANK", coilSprings: "AXLE / SPRINGS",
      shockFL: "FL SHOCK", shockFR: "FR SHOCK", shockRL: "RL SHOCK", shockRR: "RR SHOCK",
      brakeSystem: "BRAKES", tires_psi: "TIRES"
    };
    // Pick 1 clean anchor mesh per key assembly for floating 3D-to-2D holographic pins (X-Ray mode only)
    const pinOrder = ["radiator", "engine_swap", "gearboxGears", "transferCase", "shockFL", "brakeSystem", "tires_psi"];
    const pins = [];
    if (pinLayer) pinLayer.innerHTML = "";
    const usedMods = new Set();
    if (!isShowroom) {
      for (const m of realXrayMeshes) {
        const modId = m.userData && m.userData.xrayModId;
        if (!modId || usedMods.has(modId) || !pinOrder.includes(modId)) continue;
        usedMods.add(modId);
        const hp = this._getModHp(vs, modId);
        const el = document.createElement("button");
        el.className = "gx-pin" + (modId === selId ? " selected" : "") + (hp < 40 ? " crit" : (hp < 75 ? " warn" : ""));
        el.innerHTML = `<span class="gx-pin-dot"></span><b>${modLabels[modId] || modId}</b><em>${hp}%</em>`;
        el.onclick = (e) => {
          e.stopPropagation();
          window.__GAME__.ui.selectBlueprintModule(modId);
        };
        el.onmouseenter = () => { this._xrayHoveredMod = modId; };
        el.onmouseleave = () => { if (this._xrayHoveredMod === modId) this._xrayHoveredMod = null; };
        if (pinLayer) pinLayer.appendChild(el);
        pins.push({ mesh: m, modId, el, label: modLabels[modId] || modId, hp });
      }
      // Also add a tire pin anchored to the rear-right wheel if not already present (wheeled vehicles only)
      if (!spec.isTracked && !usedMods.has("tires_psi") && rig.wheelAssemblies && rig.wheelAssemblies.length > 0) {
        const wRef = rig.wheelAssemblies[rig.wheelAssemblies.length - 1];
        if (wRef && wRef.mount) {
          const hp = this._getModHp(vs, "tires_psi");
          const el = document.createElement("button");
          el.className = "gx-pin" + (selId === "tires_psi" ? " selected" : "") + (hp < 40 ? " crit" : (hp < 75 ? " warn" : ""));
          el.innerHTML = `<span class="gx-pin-dot"></span><b>TIRES</b><em>${hp}%</em>`;
          el.onclick = (e) => { e.stopPropagation(); window.__GAME__.ui.selectBlueprintModule("tires_psi"); };
          el.onmouseenter = () => { this._xrayHoveredMod = "tires_psi"; };
          el.onmouseleave = () => { if (this._xrayHoveredMod === "tires_psi") this._xrayHoveredMod = null; };
          if (pinLayer) pinLayer.appendChild(el);
          pins.push({ mesh: wRef.mount, modId: "tires_psi", el, label: "TIRES", hp });
        }
      }
    }

    this._xrayScene = scene;
    this._xrayCam = cam;
    this._xrayRig = rig;
    this._xrayMeshes = realXrayMeshes;
    this._xrayPins = pins;
    this._xrayRideHeight = (vs && vs.tuning && typeof vs.tuning.rideHeight === "number") ? vs.tuning.rideHeight : 0;
    this._xrayRaycaster = this._xrayRaycaster || new THREE.Raycaster();
    const baseRadius = Math.max(4.8, (spec.bodyLen || 4.4) * 1.18);
    const tmpV = new THREE.Vector3();
    const tmpColCyan = new THREE.Color(0x00f5ff);

    // Bind orbit drag, scroll zoom, hover raycast & click once per canvas
    if (!cv.dataset.gbpBound) {
      cv.dataset.gbpBound = "1";
      let downX = 0, downY = 0, moved = false;
      cv.addEventListener("mousedown", (e) => {
        if (cv.id !== "gbp-xray-canvas") return;
        this._xrayDragging = true; this._xrayAutoSpin = false;
        this._syncToggleButtons();
        downX = e.clientX; downY = e.clientY; moved = false;
      });
      cv.addEventListener("wheel", (e) => {
        if (cv.id !== "gbp-xray-canvas") return;
        e.preventDefault();
        this._xrayTargetZoom = Math.max(0.52, Math.min(1.45, this._xrayTargetZoom + (e.deltaY > 0 ? 0.08 : -0.08)));
      }, { passive: false });
      window.addEventListener("mousemove", (e) => {
        if (cv.id !== "gbp-xray-canvas" || !this._xrayScene || !this._xrayCam) return;
        if (this._xrayDragging) {
          const dx = e.clientX - downX, dy = e.clientY - downY;
          if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
          this._xrayTargetYaw += dx * 0.012;
          this._xrayYaw = this._xrayTargetYaw;
          this._xrayTargetPitch = Math.max(0.06, Math.min(1.12, this._xrayTargetPitch + dy * 0.008));
          this._xrayPitch = this._xrayTargetPitch;
          downX = e.clientX; downY = e.clientY;
          return;
        }
        if (this._xrayMode === "showroom") {
          cv.style.cursor = "grab";
          return;
        }
        const rect = cv.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
          this._xrayHovered = null;
          const tip = document.getElementById("gbp-3d-tip");
          if (tip) tip.style.display = "none";
          return;
        }
        const ndc = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: -((e.clientY - rect.top) / rect.height) * 2 + 1
        };
        this._xrayRaycaster.setFromCamera(ndc, this._xrayCam);
        const hits = this._xrayRaycaster.intersectObjects(this._xrayMeshes, false);
        const tip = document.getElementById("gbp-3d-tip");
        if (hits.length > 0) {
          this._xrayHovered = hits[0].object;
          const modId = this._xrayHovered.userData.xrayModId;
          this._xrayHoveredMod = modId;
          cv.style.cursor = "pointer";
          if (tip && modId) {
            const liveVs = (window.__GAME__ && window.__GAME__.vehicle && window.__GAME__.vehicle.vState) || this._xrayVs;
            const liveHp = this._getModHp(liveVs, modId);
            tip.style.display = "block";
            tip.innerHTML = `<b style="color:#00f5ff;">${modLabels[modId] || modId}</b> • <span style="color:${this._hpColor(liveHp)};font-weight:800;">${liveHp}% HP</span> <span class="muted">• Click to Inspect</span>`;
          }
        } else {
          this._xrayHovered = null;
          this._xrayHoveredMod = null;
          cv.style.cursor = "grab";
          if (tip) tip.style.display = "none";
        }
      });
      window.addEventListener("mouseup", () => {
        if (cv.id !== "gbp-xray-canvas") return;
        if (this._xrayDragging) {
          this._xrayDragging = false;
          if (!moved && this._xrayHovered && this._xrayHovered.userData && this._xrayHovered.userData.xrayModId) {
            window.__GAME__.ui.selectBlueprintModule(this._xrayHovered.userData.xrayModId);
          }
        }
      });
    }

    let prevMs = performance.now();
    const tick = (nowMs) => {
      if ((this._xrayMode !== "showroom" && this.viewMode !== "3d") || !this._xrayScene || !this._xrayRig || cv.id !== "gbp-xray-canvas") {
        this._xrayRaf = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - prevMs) * 0.001));
      prevMs = nowMs;
      const liveRig = this._xrayRig;
      const liveVs = (window.__GAME__ && window.__GAME__.vehicle) ? window.__GAME__.vehicle.vState : vs;

      // Drive the vehicle's REAL built-in X-Ray + Engine Bay + Hood + True Equilibrium Suspension Ride Height (#39)!
      const tgtRideH = (liveVs && liveVs.tuning && typeof liveVs.tuning.rideHeight === "number") ? liveVs.tuning.rideHeight : 0;
      const stiffMult = (liveVs && liveVs.tuning && typeof liveVs.tuning.springStiffness === "number") ? liveVs.tuning.springStiffness : 1.0;
      if (this._xrayRideHeight === undefined) this._xrayRideHeight = tgtRideH;
      this._xrayRideHeight += (tgtRideH - this._xrayRideHeight) * Math.min(1, dt * 11.0);
      const specG = (KK.VEHICLES && liveVs && KK.VEHICLES[liveVs.vehicleId]) ? KK.VEHICLES[liveVs.vehicleId] : null;
      let eqOffsets = null;
      if (specG && Array.isArray(specG.wheels)) {
        const effRest = (specG.restLength || 0.45) + this._xrayRideHeight;
        const staticSag = Math.max(0.05, Math.min(effRest * 0.72, (effRest * 0.42) / Math.max(0.6, stiffMult)));
        const suspVal = -(effRest - staticSag);
        eqOffsets = new Array(specG.wheels.length).fill(suspVal);
        if (liveRig.root) {
          liveRig.root.position.y = Math.max(-0.25, Math.min(0.45, this._xrayRideHeight * 0.85));
        }
      }
      if (liveRig.updateVisuals) {
        const lt = liveVs.tuning || {};
        liveRig.updateVisuals(dt, {
          xrayActive: this._xrayMode === "showroom" ? false : this._xrayShellOn,
          hoodOpen: this._xrayMode === "showroom" ? false : this._xrayHoodOpen,
          engineRunning: true,
          rpm: 920,
          rideHeight: this._xrayRideHeight,
          wheelOffsets: eqOffsets,
          camberDeg: lt.camberDeg || 0,
          camberDegF: typeof lt.camberDegF === "number" ? lt.camberDegF : (lt.camberDeg || 0),
          camberDegR: typeof lt.camberDegR === "number" ? lt.camberDegR : (lt.camberDeg || 0),
          toeDeg: lt.toeDeg || 0,
          wheelOffset: lt.wheelOffset || 0,
          parts: liveVs.parts,
          health: liveVs.health,
          tiresHP: liveVs.tiresHP,
          blownTires: liveVs.blownTires,
          dirtLevel: 0,
          snowLevel: 0,
          headlights: this._xrayMode === "showroom" ? this._xrayLightsOn : false,
          lightbar: false
        });
      }

      // Highlight hovered/selected real 3D X-Ray parts in glowing cyan (X-Ray mode only)!
      if (this._xrayMode !== "showroom") {
        const activeMod = this._xrayHoveredMod || this._xraySelectedMod;
        const pulse = 1.0 + Math.sin(nowMs * 0.007) * 0.08;
        for (let i = 0; i < this._xrayMeshes.length; i++) {
          const m = this._xrayMeshes[i];
          const isHit = (m.userData && m.userData.xrayModId === activeMod);
          const sc = isHit ? (1.16 * pulse) : 1.0;
          m.scale.set(sc, sc, sc);
          if (isHit && m.material && m.material.color) {
            m.material.color.lerp(tmpColCyan, 0.72);
          }
        }
      }

      // Smooth camera interpolation + auto-orbit
      if (this._xrayAutoSpin && !this._xrayDragging && !this._xrayHoveredMod) {
        this._xrayTargetYaw += dt * 0.34;
      }
      const lerpF = Math.min(1, dt * 7.5);
      this._xrayYaw += (this._xrayTargetYaw - this._xrayYaw) * lerpF;
      this._xrayPitch += (this._xrayTargetPitch - this._xrayPitch) * lerpF;
      this._xrayZoom += (this._xrayTargetZoom - this._xrayZoom) * lerpF;
      this._xrayLookY += (this._xrayTargetLookY - this._xrayLookY) * lerpF;
      this._xrayLookZ += (this._xrayTargetLookZ - this._xrayLookZ) * lerpF;

      const rad = baseRadius * this._xrayZoom;
      cam.position.set(
        Math.sin(this._xrayYaw) * Math.cos(this._xrayPitch) * rad,
        this._xrayLookY + Math.sin(this._xrayPitch) * rad,
        this._xrayLookZ + Math.cos(this._xrayYaw) * Math.cos(this._xrayPitch) * rad
      );
      cam.lookAt(0, this._xrayLookY, this._xrayLookZ);
      ringMesh.rotation.z = nowMs * 0.0003;

      renderer.render(scene, cam);

      // Project real 3D X-Ray part world positions into crisp 2D holographic callout pins!
      if (this._xrayPins.length > 0 && pinLayer && this._xrayRig && this._xrayRig.root) {
        this._xrayRig.root.updateMatrixWorld(true);
        for (let i = 0; i < this._xrayPins.length; i++) {
          const pin = this._xrayPins[i];
          pin.mesh.getWorldPosition(tmpV);
          tmpV.project(cam);
          const visible = (tmpV.z > -1 && tmpV.z < 1 && Math.abs(tmpV.x) <= 0.96 && Math.abs(tmpV.y) <= 0.94);
          if (!visible) {
            pin.el.style.display = "none";
          } else {
            const sx = (tmpV.x * 0.5 + 0.5) * 100;
            const sy = (-tmpV.y * 0.5 + 0.5) * 100;
            pin.el.style.display = "inline-flex";
            pin.el.style.left = sx.toFixed(1) + "%";
            pin.el.style.top = sy.toFixed(1) + "%";
            pin.el.classList.toggle("hovered", pin.modId === this._xrayHoveredMod);
          }
        }
      }

      this._xrayRaf = requestAnimationFrame(tick);
    };
    this._xrayRaf = requestAnimationFrame(tick);
  },

  MODULES: [
    // --- FRONT BUMPER & COOLING ---
    { id: "addon_front",     kind: "addon", cat: "addons",       x: 210, y: 34,  w: 136, h: 28, short: "BULLBAR / WINCH",  label: "Front Armor & Winch" },
    { id: "intercooler",     kind: "part",  cat: "engine",       x: 210, y: 74,  w: 108, h: 26, short: "INTERCOOLER" },
    { id: "radiator",        kind: "part",  cat: "engine",       x: 210, y: 106, w: 120, h: 26, short: "RADIATOR" },

    // --- FRONT SUSPENSION, STEERING & BRAKES ---
    { id: "shockFL",         kind: "part",  cat: "suspension",   x: 78,  y: 136, w: 72,  h: 34, short: "FL SHOCK" },
    { id: "shockFR",         kind: "part",  cat: "suspension",   x: 342, y: 136, w: 72,  h: 34, short: "FR SHOCK" },
    { id: "tieRods",         kind: "part",  cat: "suspension",   x: 146, y: 144, w: 80,  h: 26, short: "TIE-RODS" },
    { id: "antiRollBar",     kind: "part",  cat: "suspension",   x: 274, y: 144, w: 80,  h: 26, short: "SWAY BAR" },
    { id: "brakeSystem",     kind: "part",  cat: "suspension",   x: 78,  y: 178, w: 72,  h: 30, short: "BRAKES" },
    { id: "wheelHubs",       kind: "part",  cat: "suspension",   x: 342, y: 178, w: 72,  h: 30, short: "HUBS" },

    // --- ENGINE BAY (LEFT = FUEL/AIR, CENTER = BLOCK/INTERNALS, RIGHT = COOLING/EXHAUST) ---
    { id: "airFilter",       kind: "part",  cat: "engine",       x: 136, y: 184, w: 68,  h: 28, short: "AIR INTAKE" },
    { id: "fuelRails",       kind: "part",  cat: "engine",       x: 136, y: 218, w: 68,  h: 28, short: "FUEL RAIL" },
    { id: "fuelInjectors",   kind: "part",  cat: "engine",       x: 136, y: 252, w: 68,  h: 28, short: "INJECTORS" },
    { id: "sparkPlugs",      kind: "part",  cat: "engine",       x: 136, y: 286, w: 68,  h: 26, short: "SPARKS" },

    { id: "engine_swap",     kind: "swap",  cat: "engine",       x: 210, y: 182, w: 72,  h: 28, short: "ENGINE SWAP", label: "Powerplant & Swaps" },
    { id: "pistons",         kind: "part",  cat: "engine",       x: 210, y: 216, w: 72,  h: 28, short: "PISTONS" },
    { id: "camshaft",        kind: "part",  cat: "engine",       x: 210, y: 250, w: 72,  h: 28, short: "CAMSHAFT" },
    { id: "crankshaft",      kind: "part",  cat: "engine",       x: 210, y: 284, w: 72,  h: 28, short: "CRANK" },

    { id: "waterPump",       kind: "part",  cat: "engine",       x: 284, y: 184, w: 68,  h: 28, short: "W-PUMP" },
    { id: "headGasket",      kind: "part",  cat: "engine",       x: 284, y: 218, w: 68,  h: 28, short: "HEAD GSKT" },
    { id: "exhaustManifold", kind: "part",  cat: "engine",       x: 284, y: 254, w: 68,  h: 34, short: "TURBO / EXH" },

    // --- CENTER DRIVETRAIN TUNNEL ---
    { id: "flywheel",        kind: "part",  cat: "transmission", x: 162, y: 332, w: 76,  h: 28, short: "FLYWHEEL" },
    { id: "clutchPack",      kind: "part",  cat: "transmission", x: 258, y: 332, w: 76,  h: 28, short: "CLUTCH" },
    { id: "gearboxGears",    kind: "part",  cat: "transmission", x: 210, y: 368, w: 106, h: 32, short: "GEARBOX" },
    { id: "transferCase",    kind: "part",  cat: "transmission", x: 210, y: 408, w: 106, h: 30, short: "4WD / DIFFS" },
    { id: "driveshaft",      kind: "part",  cat: "transmission", x: 210, y: 446, w: 94,  h: 26, short: "DRIVESHAFT" },

    // --- EXPEDITION ROOF ADD-ONS ---
    { id: "addon_roof",      kind: "addon", cat: "addons",       x: 342, y: 342, w: 74,  h: 48, short: "ROOF / LED",  label: "Snorkel & LED Bar" },

    // --- REAR SUSPENSION & TIRES ---
    { id: "shockRL",         kind: "part",  cat: "suspension",   x: 78,  y: 472, w: 72,  h: 34, short: "RL SHOCK" },
    { id: "shockRR",         kind: "part",  cat: "suspension",   x: 342, y: 472, w: 72,  h: 34, short: "RR SHOCK" },
    { id: "coilSprings",     kind: "part",  cat: "suspension",   x: 210, y: 486, w: 112, h: 30, short: "COIL SPRINGS" },
    { id: "tires_psi",       kind: "tires", cat: "suspension",   x: 210, y: 534, w: 152, h: 32, short: "TIRES & PSI",  label: "Tires, Spares & PSI" }
  ],

  _hpColor(hp) {
    if (hp < 30) return "#ff3b5c";
    if (hp < 65) return "#ffd166";
    return "#2de08b";
  },

  _materialName(brandId) {
    const map = {
      krasnyscrap: "Salvaged Scrap Iron",
      volgaworks:  "Factory Cast Steel",
      boreal:      "Hardened Siberian Alloy",
      kurogane:    "Forged Rally Chromoly",
      valkyrie:    "CNC Billet Titanium"
    };
    return map[brandId] || "Factory Steel";
  },

  renderWorkbench(ui, vs, spec, totalRepairCost, fuelCost) {
    const filter = ui.bpFilter || "all";
    const selId = ui.selectedModuleId || "pistons";
    const curEng = KK.ENGINES[vs.engineId];

    const brandCounts = {};
    for (const pid of Object.keys(KK.PARTS_CATALOG)) {
      const p = vs.parts[pid];
      brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1;
    }

    const svgNodes = this.MODULES.map((m) => {
      const isSelected = (m.id === selId);
      const dimmed = (filter !== "all" && m.cat !== filter);
      const opacity = dimmed ? 0.24 : 1.0;

      let strokeCol = "#5c768f";
      let fillCol = "#16202c";
      let badgeTxt = "";
      let hpPct = 100;
      let showHpBar = false;
      let isCritical = false;

      if (m.kind === "part") {
        const pState = vs.parts[m.id];
        const br = KK.BRANDS[pState.brand] || KK.BRANDS.volgaworks;
        strokeCol = br.color;
        fillCol = br.color + "22";
        badgeTxt = br.short;
        hpPct = Math.round(pState.hp);
        showHpBar = true;
        isCritical = hpPct < 35;
      } else if (m.kind === "swap") {
        strokeCol = "#00e5ff";
        fillCol = "#00e5ff1e";
        badgeTxt = curEng.stockHp + " HP";
        hpPct = Math.round(KK.getEngineOverallHealth(vs));
        showHpBar = true;
      } else if (m.kind === "addon") {
        const listIds = this._getAddonIds(vs.vehicleId, m.id);
        const cnt = listIds.filter((id) => !!vs.upgrades[id]).length;
        strokeCol = cnt === listIds.length ? "#2de08b" : (cnt > 0 ? "#ffd166" : "#647a91");
        fillCol = cnt > 0 ? "#2de08b1f" : "#151f2b";
        badgeTxt = `${cnt}/${listIds.length} ON`;
      } else if (m.kind === "tires") {
        const blownCnt = (vs.blownTires || []).filter(Boolean).length;
        const avgT = (vs.tiresHP || [100]).reduce((a, b) => a + b, 0) / Math.max(1, (vs.tiresHP || [100]).length);
        hpPct = Math.round(avgT);
        showHpBar = true;
        isCritical = blownCnt > 0 || hpPct < 35;
        const tb = KK.TIRE_BRANDS[vs.tireBrand] || KK.TIRE_BRANDS.volgaworks;
        const tc = KK.TIRE_COMPOUNDS[vs.tireCompound] || KK.TIRE_COMPOUNDS.all_terrain;
        strokeCol = blownCnt > 0 ? "#ff3b5c" : tb.color;
        fillCol = blownCnt > 0 ? "#ff3b5c2a" : (tb.color + "22");
        badgeTxt = blownCnt > 0 ? `${blownCnt} FLAT!` : `${tb.short} ${tc.short}`;
      }

      const rx = m.x - m.w * 0.5;
      const ry = m.y - m.h * 0.5;
      const hpCol = this._hpColor(hpPct);
      const bw = Math.max(2, ((m.w - 8) * Math.max(0, Math.min(100, hpPct))) / 100);

      const tutTireNode = (m.kind === "tires" && window.__GAME__ && !window.__GAME__.tutorialComplete && window.__GAME__.tutorialStep === 4);
      return `
        <g class="bp-node ${isSelected ? "selected" : ""} ${isCritical ? "crit" : ""}" style="opacity:${opacity};"
           onclick="window.__GAME__.ui.selectBlueprintModule('${m.id}')">
          ${tutTireNode ? `<rect x="${rx - 5}" y="${ry - 5}" width="${m.w + 10}" height="${m.h + 10}" rx="9" fill="none" stroke="#ffbe0b" stroke-width="3.2" stroke-dasharray="6 3"/>` : ""}
          ${isSelected ? `<rect x="${rx - 3}" y="${ry - 3}" width="${m.w + 6}" height="${m.h + 6}" rx="8" fill="none" stroke="#00f5ff" stroke-width="2.4"/>` : ""}
          <rect x="${rx}" y="${ry}" width="${m.w}" height="${m.h}" rx="5" fill="${fillCol}" stroke="${tutTireNode ? "#ffbe0b" : strokeCol}" stroke-width="${(isSelected || tutTireNode) ? 2.4 : 1.5}"/>
          <text x="${m.x}" y="${ry + 11}" text-anchor="middle" fill="${tutTireNode ? "#ffbe0b" : "#f0f6fc"}" font-family="monospace" font-size="8.6" font-weight="800">${tutTireNode ? "👉 " + m.short : m.short}</text>
          <text x="${m.x}" y="${ry + 21}" text-anchor="middle" fill="${strokeCol}" font-family="monospace" font-size="7.4" font-weight="700">${badgeTxt}</text>
          ${showHpBar ? `
            <rect x="${rx + 4}" y="${ry + m.h - 5}" width="${m.w - 8}" height="3" rx="1.5" fill="#0c1219"/>
            <rect x="${rx + 4}" y="${ry + m.h - 5}" width="${bw}" height="3" rx="1.5" fill="${hpCol}"/>
          ` : ""}
        </g>`;
    }).join("");

    const isTank = !!spec.isTracked;
    const wCount = spec.wheels.length;
    const wheelYPos = isTank ? [115, 185, 255, 325, 395, 465] : (wCount >= 8 ? [138, 224, 396, 474] : (wCount >= 6 ? [142, 412, 480] : [142, 474]));
    const wheelsSvg = (isTank ? `
      <rect x="18"  y="76" width="38" height="442" rx="6" fill="#18201a" stroke="#6b8e4e" stroke-width="2.2"/>
      <rect x="364" y="76" width="38" height="442" rx="6" fill="#18201a" stroke="#6b8e4e" stroke-width="2.2"/>
    ` : "") + wheelYPos.map((wy, rowIdx) => {
      const iL = rowIdx * 2, iR = rowIdx * 2 + 1;
      const bL = !!(vs.blownTires && vs.blownTires[iL]);
      const bR = !!(vs.blownTires && vs.blownTires[iR]);
      return `
        <rect x="22"  y="${wy - 22}" width="26" height="44" rx="5" fill="${bL ? '#4a151f' : '#1b232e'}" stroke="${bL ? '#ff3b5c' : '#4a5f75'}" stroke-width="1.6"/>
        <rect x="372" y="${wy - 22}" width="26" height="44" rx="5" fill="${bR ? '#4a151f' : '#1b232e'}" stroke="${bR ? '#ff3b5c' : '#4a5f75'}" stroke-width="1.6"/>
        <line x1="48" y1="${wy}" x2="372" y2="${wy}" stroke="#2b3d52" stroke-width="2" stroke-dasharray="4 4"/>`;
    }).join("");

    const filterBtn = (fid, lbl) => `<button class="sub-tab-btn ${filter === fid ? "active" : ""}" onclick="window.__GAME__.ui.bpFilter='${fid}'; window.__GAME__.ui.renderGarage();">${lbl}</button>`;

    // 4 Clean CPM2 Part Categories (replaces 11-pill clutter)
    const CAT_MAP = {
      engine: [
        { id: "engine_swap", lbl: "Engine Swap" },
        { id: "exhaustManifold", lbl: "Turbo / Exh" },
        { id: "radiator", lbl: "Cooling" },
        { id: "pistons", lbl: "Internals" }
      ],
      drivetrain: [
        { id: "gearboxGears", lbl: "Gearbox" },
        { id: "transferCase", lbl: "4WD / Diffs" },
        { id: "clutchPack", lbl: "Clutch" },
        { id: "driveshaft", lbl: "Driveshaft" }
      ],
      chassis: [
        { id: "tires_psi", lbl: spec.isTracked ? "Tracks" : "Tires" },
        { id: "shockFL", lbl: "Shocks" },
        { id: "tieRods", lbl: "Steering" },
        { id: "brakeSystem", lbl: "Brakes" }
      ],
      addons: [
        { id: "addon_front", lbl: "Front / Armor" },
        { id: "addon_roof", lbl: "Roof / Gear" }
      ]
    };
    const catOfMod = (mid) => {
      for (const [ck, arr] of Object.entries(CAT_MAP)) {
        if (arr.some((p) => p.id === mid)) return ck;
      }
      if (mid && mid.startsWith("addon_")) return "addons";
      if (mid && (mid.startsWith("shock") || mid === "coilSprings" || mid === "antiRollBar" || mid === "wheelHubs" || mid === "brakePads")) return "chassis";
      if (mid === "flywheel" || mid === "rearDiff") return "drivetrain";
      return "engine";
    };
    const activeCat = ui.bpCategory || catOfMod(selId);
    const catParts = CAT_MAP[activeCat] || CAT_MAP.engine;
    const activeModId = catParts.some((p) => p.id === selId) ? selId : catParts[0].id;
    if (ui.selectedModuleId !== activeModId) ui.selectedModuleId = activeModId;

    const getModHp = (mid) => {
      if (mid === "engine_swap") return Math.round(KK.getEngineOverallHealth(vs));
      if (mid === "tires_psi") {
        const arr = vs.tiresHP || [100];
        return Math.round(arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length));
      }
      return (vs.parts && vs.parts[mid]) ? Math.round(vs.parts[mid].hp) : 100;
    };

    const catTabsHtml = [
      { id: "engine", lbl: "ENGINE" },
      { id: "drivetrain", lbl: "DRIVETRAIN" },
      { id: "chassis", lbl: "CHASSIS" },
      { id: "addons", lbl: "ADD-ONS" }
    ].map((c) => {
      const minHp = Math.min(...(CAT_MAP[c.id] || []).map((p) => getModHp(p.id)));
      const stCls = minHp < 40 ? " crit" : (minHp < 75 ? " warn" : "");
      const tutP = (c.id === "chassis" && window.__GAME__ && !window.__GAME__.tutorialComplete && window.__GAME__.tutorialStep === 4) ? " tut-highlight-pulse" : "";
      const firstId = CAT_MAP[c.id][0].id;
      return `<button class="cpm-subtab${activeCat === c.id ? " active" : ""}${stCls}${tutP}" onclick="window.__GAME__.ui.bpCategory='${c.id}'; window.__GAME__.ui.selectBlueprintModule('${firstId}'); window.__GAME__.ui.renderGarage();">${c.lbl}</button>`;
    }).join("");

    const partStripHtml = catParts.map((qp) => {
      const hp = getModHp(qp.id);
      const cls = (activeModId === qp.id ? " active" : "") + (hp < 40 ? " crit" : (hp < 75 ? " warn" : ""));
      const tutPulse = (qp.id === "tires_psi" && window.__GAME__ && !window.__GAME__.tutorialComplete && window.__GAME__.tutorialStep === 4) ? " tut-highlight-pulse" : "";
      return `<button class="cpm-part-btn${cls}${tutPulse}" data-mod="${qp.id}" onclick="window.__GAME__.ui.selectBlueprintModule('${qp.id}'); window.__GAME__.ui.renderGarage();">${qp.lbl}${hp < 95 ? ` <span style="opacity:0.8;">${hp}%</span>` : ""}</button>`;
    }).join("");

    const inspectorHtml = this._renderInspector(ui, activeModId, vs, spec);

    return `
      ${(() => {
        const p = vs.parts || {};
        const h = vs.health || {};
        const avgOf = (ids) => {
          let sum = 0, cnt = 0;
          for (const id of ids) { if (p[id]) { sum += p[id].hp; cnt++; } }
          return cnt > 0 ? Math.round(sum / cnt) : 100;
        };
        const engPct = Math.round(KK.getEngineOverallHealth(vs));
        const coolPct = Math.round(Math.min(avgOf(["radiator", "waterPump", "intercooler"]), Math.max(0, 100 - (h.mudClog || 0))));
        const drvtPct = avgOf(["flywheel", "clutchPack", "gearboxGears", "transferCase", "driveshaft"]);
        const suspPct = Math.round(Math.min(avgOf(["shockFL", "shockFR", "shockRL", "shockRR", "tieRods", "brakePads", "brakeSystem"]), Math.max(20, 100 - Math.abs(h.tieRodBias || 0) * 400)));
        const bodyPct = Math.round(Math.min(h.body ?? 100, h.glass ?? 100, h.headlightL ?? 100, h.headlightR ?? 100));
        const blownCnt = (vs.blownTires || []).filter(Boolean).length;
        const tirePct = spec.isTracked
          ? Math.round(Math.min(h.trackL ?? 100, h.trackR ?? 100))
          : (blownCnt > 0 ? Math.max(0, 40 - blownCnt * 20) : Math.round(h.tires ?? 100));

        const cards = [
          { key: "engine",       ico: "⚙️", lbl: "ENGINE",     pct: engPct,  warn: vs.burnedOut ? "BURNED" : "" },
          { key: "cooling",      ico: "❄️", lbl: "COOLING",    pct: coolPct, warn: (h.mudClog || 0) > 35 ? "CLOGGED" : "" },
          { key: "drivetrain",   ico: "⚡", lbl: "DRIVETRAIN", pct: drvtPct, warn: "" },
          { key: "suspension",   ico: "🛞", lbl: "SUSPENSION", pct: suspPct, warn: Math.abs(h.tieRodBias || 0) > 0.02 ? "BENT" : "" },
          { key: "body_lights",  ico: "💡", lbl: "BODY",       pct: bodyPct, warn: (h.glass ?? 100) < 55 ? "CRACKED" : "" },
          { key: "tires_tracks", ico: spec.isTracked ? "🛡️" : "⭕", lbl: spec.isTracked ? "TRACKS" : "TIRES", pct: tirePct, warn: blownCnt > 0 ? (blownCnt + " FLAT") : "" }
        ];
        const brokenCount = cards.filter((c) => c.pct < 92 || c.warn).length;
        const showGrid = (ui.bpRepairOpen !== undefined) ? !!ui.bpRepairOpen : (brokenCount > 0);
        return `
        <div class="cpm-repair-bar ${brokenCount > 0 ? "has-dmg" : ""}">
          <span style="color:${brokenCount === 0 ? "#2de08b" : "#fde047"};">${brokenCount === 0 ? "✓ ALL 6 SYSTEMS 100% HEALTHY" : `⚠️ ${brokenCount} SYSTEM${brokenCount > 1 ? "S" : ""} DAMAGED`}</span>
          <div style="display:flex;gap:6px;align-items:center;">
            ${vs.vehicleId === "t72" ? `<button class="btn warn small" onclick="window.__GAME__.ui.bpCategory='addons'; window.__GAME__.ui.selectBlueprintModule('addon_roof'); window.__GAME__.ui.renderGarage();">☢ T-72B KITS</button>` : ""}
            <button class="btn small ghost" onclick="window.__GAME__.ui.bpRepairOpen=${!showGrid}; window.__GAME__.ui.renderGarage();">${showGrid ? "HIDE SYSTEMS ▲" : "SYSTEMS ▼"}</button>
          </div>
        </div>
        ${showGrid ? `
        <div class="vfix-grid" style="margin-bottom:8px;">
          ${cards.map((c) => {
            const col = c.pct >= 80 ? "#2de08b" : (c.pct >= 45 ? "#ffd166" : "#ff3b5c");
            const isBad = c.pct < 92 || !!c.warn;
            const repMult = (window.__GAME__ && window.__GAME__.getEffectiveRepairMult) ? window.__GAME__.getEffectiveRepairMult(spec) : (spec.repairCostMult || 1.0);
            const estCost = Math.max(10, Math.round(((100 - c.pct) * 4.5 + (c.warn ? 80 : 0)) * repMult));
            return `<div class="vfix-card ${c.pct < 45 || c.warn ? "crit" : (isBad ? "warn" : "ok")}">
              <div class="vfix-row">
                <span class="vfix-ico">${c.ico}</span>
                <span class="vfix-lbl">${c.lbl}</span>
                <span class="vfix-pct" style="color:${col};">${c.warn || (c.pct + "%")}</span>
              </div>
              <div class="vfix-bar"><div class="vfix-fill" style="width:${Math.max(4, c.pct)}%;background:${col};"></div></div>
              ${isBad
                ? `<button class="btn primary small vfix-btn" onclick="window.__GAME__.garageRepairSystem('${c.key}', ${estCost})">FIX $${estCost}</button>`
                : `<div class="vfix-ok">✓ OK</div>`}
            </div>`;
          }).join("")}
        </div>` : ""}`;
      })()}

      <div class="bp-layout">
        <div class="bp-canvas-panel">
          <div class="bp-filter-row" style="justify-content:space-between;align-items:center;gap:6px;">
            ${this.viewMode === "3d" ? `
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <button id="gx-btn-shell" class="btn small gx-tog ${this._xrayShellOn ? "active" : ""}" onclick="KK.GarageBlueprint.toggleXrayShell()">X-RAY</button>
              <button id="gx-btn-hood" class="btn small gx-tog ${this._xrayHoodOpen ? "active" : ""}" onclick="KK.GarageBlueprint.toggleXrayHood()">HOOD</button>
              <button id="gx-btn-spin" class="btn small gx-tog ${this._xrayAutoSpin ? "active" : ""}" onclick="KK.GarageBlueprint.toggleAutoSpin()">SPIN</button>
            </div>` : `
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              ${filterBtn("all", "ALL")}
              ${filterBtn("engine", "ENG")}
              ${filterBtn("transmission", "DRVT")}
              ${filterBtn("suspension", "SUSP")}
              ${filterBtn("addons", "ADD")}
            </div>`}
            <button class="btn small ghost" title="Toggle 2D Blueprint Diagram" onclick="KK.GarageBlueprint.setViewMode('${this.viewMode === "3d" ? "2d" : "3d"}')">${this.viewMode === "3d" ? "📐 2D" : "🩻 3D"}</button>
          </div>

          <div class="bp-svg-wrap" style="${this.viewMode === "3d" ? "position:relative;padding:0;background:transparent;border:none;" : ""}">
            ${this.viewMode === "3d" ? `
              <div class="gx-stage">
                <div id="gbp-xray-holder" class="gx-canvas-holder"></div>
                <div id="gbp-xray-pins" class="gx-pins-layer"></div>
                <div id="gbp-3d-tip" class="gx-hover-tip"></div>
                <div class="gx-cam-bar">
                  <button class="gx-cam-btn ${this._xrayFocusPreset === "all" ? "active" : ""}" data-preset="all" onclick="KK.GarageBlueprint.setCameraPreset('all')">FULL</button>
                  <button class="gx-cam-btn ${this._xrayFocusPreset === "engine" ? "active" : ""}" data-preset="engine" onclick="KK.GarageBlueprint.setCameraPreset('engine')">ENGINE</button>
                  <button class="gx-cam-btn ${this._xrayFocusPreset === "drivetrain" ? "active" : ""}" data-preset="drivetrain" onclick="KK.GarageBlueprint.setCameraPreset('drivetrain')">DRVT</button>
                  <button class="gx-cam-btn ${this._xrayFocusPreset === "suspension" ? "active" : ""}" data-preset="suspension" onclick="KK.GarageBlueprint.setCameraPreset('suspension')">SUSP</button>
                </div>
              </div>
            ` : `
            <svg viewBox="0 0 420 580" class="bp-svg">
              <defs>
                <pattern id="bpGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(75,130,180,0.10)" stroke-width="1"/>
                </pattern>
              </defs>
              <rect x="0" y="0" width="420" height="580" fill="#0b1118"/>
              <rect x="0" y="0" width="420" height="580" fill="url(#bpGrid)"/>

              <line x1="210" y1="10" x2="210" y2="570" stroke="rgba(0,229,255,0.14)" stroke-dasharray="6 4"/>
              <text x="16" y="20" fill="#4f6c8a" font-family="monospace" font-size="9" font-weight="700">▲ FRONT</text>
              <text x="16" y="568" fill="#4f6c8a" font-family="monospace" font-size="9" font-weight="700">▼ REAR</text>
              <text x="404" y="20" text-anchor="end" fill="#4f6c8a" font-family="monospace" font-size="9">${spec.driveType}</text>

              ${wheelsSvg}

              ${isTank ? `
                <rect x="68" y="64" width="284" height="466" rx="14" fill="rgba(34, 46, 28, 0.76)" stroke="#6b8e4e" stroke-width="2.4"/>
                <circle cx="210" cy="272" r="88" fill="rgba(48, 66, 38, 0.35)" stroke="#85b865" stroke-width="2.2" stroke-dasharray="6 3"/>
                <rect x="202" y="10" width="16" height="190" rx="4" fill="rgba(120, 145, 110, 0.42)" stroke="#a3c98a" stroke-width="1.6"/>
                <text x="210" y="52" text-anchor="middle" fill="#a3c98a" font-family="monospace" font-size="8" font-weight="800">${spec.gunName || "MAIN GUN"}</text>
              ` : `
                <path d="M 102 48 Q 210 18 318 48 L 350 96 L 356 492 Q 354 548 310 554 L 110 554 Q 66 548 64 492 L 70 96 Z"
                      fill="rgba(22, 34, 48, 0.72)" stroke="#3b5875" stroke-width="2.2"/>
              `}
              <path d="M 96 168 L 324 168 L 336 226 L 84 226 Z" fill="rgba(0, 229, 255, 0.04)" stroke="#2c445c" stroke-width="1.2"/>
              <path d="M 96 312 L 324 312 L 328 456 L 92 456 Z" fill="rgba(16, 26, 36, 0.50)" stroke="#273b4f" stroke-width="1.2" stroke-dasharray="3 3"/>
              <line x1="210" y1="210" x2="210" y2="495" stroke="#425a70" stroke-width="6" stroke-linecap="round"/>
              <line x1="284" y1="265" x2="284" y2="545" stroke="#614232" stroke-width="3.5" stroke-dasharray="5 3"/>

              ${svgNodes}
            </svg>`}
          </div>
        </div>

        <div class="bp-inspector-panel">
          <div class="cpm-subtabs">${catTabsHtml}</div>
          <div class="cpm-part-strip">${partStripHtml}</div>
          <div id="bp-inspector-panel">${inspectorHtml}</div>
        </div>
      </div>`;
  },

  _renderInspector(ui, selId, vs, spec) {
    const mod = this.MODULES.find((m) => m.id === selId) || this.MODULES[0];
    const curEng = KK.ENGINES[vs.engineId];

    if (mod.kind === "swap") {
      const compatList = spec.compatibleEngines || Object.keys(KK.ENGINES);
      return `
        <div class="insp-head" style="border-color:#00e5ff;">
          <div>
            <div class="insp-kicker" style="color:#00e5ff;">ENGINE &amp; FORCED INDUCTION</div>
            <h4>${curEng.name}</h4>
          </div>
          <span class="badge">${curEng.fuelType.toUpperCase()}</span>
        </div>
        <div class="insp-metrics">
          <div><span>Power</span><b>${curEng.stockHp} HP</b></div>
          <div><span>Torque</span><b>${curEng.baseTorqueNm} Nm</b></div>
          <div><span>Redline</span><b>${curEng.redlineRpm}</b></div>
          <div><span>Health</span><b style="color:${this._hpColor(KK.getEngineOverallHealth(vs))}">${KK.getEngineOverallHealth(vs).toFixed(0)}%</b></div>
        </div>
        <div class="insp-section">
          <div class="btn-row">
            ${!vs.upgrades.turboKit && !vs.upgrades.twinTurboKit ? `<button class="btn accent small" onclick="window.__GAME__.buyUpgrade('turboKit')">+ SINGLE TURBO ($${KK.UPGRADES.turboKit.price.toLocaleString()})</button>` : ""}
            ${vs.upgrades.twinTurboKit
              ? `<span class="tag-ok">✓ TWIN-TURBO</span><button class="btn warn small" onclick="window.__GAME__.detuneTwinTurbo()">REMOVE TT</button>`
              : (curEng.fuelType === "petrol"
                  ? `<button class="btn warn small" onclick="window.__GAME__.buyUpgrade('twinTurboKit')">${(vs.stowedUpgrades && vs.stowedUpgrades.twinTurboKit) ? "RE-INSTALL TT (FREE)" : `+ TWIN-TURBO ($${KK.UPGRADES.twinTurboKit.price.toLocaleString()})`}</button>`
                  : `<span class="small muted" style="padding:4px 6px;">TT: PETROL ONLY</span>`)}
          </div>
        </div>
        <div class="insp-section">
          <div class="insp-sec-title">ENGINE SWAPS</div>
          <div class="upgrade-list" style="max-height:260px;">
            ${compatList.map((eid) => {
              const e = KK.ENGINES[eid]; if (!e) return "";
              const inst = (vs.engineId === eid), isFac = (spec.stockEngineId === eid);
              return `<div class="upg-row ${inst ? "installed" : ""}">
                <div><b>${e.name}</b> ${isFac ? '<span class="badge">STOCK</span>' : ''}
                  <div class="small muted">${e.stockHp} HP • ${e.baseTorqueNm} Nm • ${e.redlineRpm} RPM</div></div>
                ${inst ? `<span class="tag-ok">ACTIVE</span>` : `<button class="btn accent small" onclick="window.__GAME__.installEngine('${eid}')">$${isFac ? 0 : e.price.toLocaleString()}</button>`}
              </div>`;
            }).join("")}
          </div>
        </div>`;
    }

    if (mod.kind === "addon") {
      const uids = this._getAddonIds(vs.vehicleId, mod.id);
      return `
        <div class="insp-head" style="border-color:#2de08b;">
          <div>
            <div class="insp-kicker" style="color:#2de08b;">HARDWARE &amp; ADD-ONS</div>
            <h4>${mod.label}</h4>
          </div>
        </div>
        <div class="insp-section">
          <div class="upgrade-list">
            ${uids.map((uid) => {
              const u = KK.UPGRADES[uid], has = !!vs.upgrades[uid];
              return `<div class="upg-row ${has ? "installed" : ""}">
                <div><b>${(spec.isTracked && uid === "ledLightbar") ? "OU-3GK Turret Searchlight ([K])" : u.name}</b>
                <div class="small muted">${(spec.isTracked && uid === "ledLightbar") ? "Turret-mounted xenon spotlight." : u.desc}</div></div>
                ${has
                  ? `<button class="btn small ${(vs.stowedUpgrades && vs.stowedUpgrades[uid]) ? "primary" : "warn"}" onclick="window.__GAME__.toggleStowUpgrade('${uid}')">${(vs.stowedUpgrades && vs.stowedUpgrades[uid]) ? "MOUNT" : "REMOVE"}</button>`
                  : `<button class="btn accent small" onclick="window.__GAME__.buyUpgrade('${uid}')">$${u.price.toLocaleString()}</button>`}
              </div>`;
            }).join("")}
          </div>
        </div>`;
    }

    if (mod.kind === "tires") {
      if (spec.isTracked) {
        const tL = Math.round(vs.health.trackL ?? 100);
        const tR = Math.round(vs.health.trackR ?? 100);
        return `
          <div class="insp-head" style="border-color:#4aa3df;">
            <div>
              <div class="insp-kicker" style="color:#4aa3df;">ARMORED RUNNING GEAR • STEEL TRACK SHOES</div>
              <h4>Tracks &amp; Grousers</h4>
            </div>
          </div>
          <div class="tire-chip-grid" style="grid-template-columns:repeat(2,1fr);">
            <div class="tire-mini-chip ${tL <= 15 ? "blown" : ""}">
              <b>LEFT TRACK</b>
              <span style="color:${tL <= 15 ? "#ff3b5c" : this._hpColor(tL)};">${tL <= 15 ? "SNAPPED" : tL + "%"}</span>
            </div>
            <div class="tire-mini-chip ${tR <= 15 ? "blown" : ""}">
              <b>RIGHT TRACK</b>
              <span style="color:${tR <= 15 ? "#ff3b5c" : this._hpColor(tR)};">${tR <= 15 ? "SNAPPED" : tR + "%"}</span>
            </div>
          </div>
          <div class="insp-section">
            <div class="insp-sec-title">TRACK SYSTEM</div>
            <div class="small muted" style="padding:6px 2px;line-height:1.45;">
              Forged manganese-steel track links with heavy torsion-bar suspension. Tire compounds and civilian wheel rims do not apply to tracked armored vehicles. Use Garage Repair or Roadside Field Repair [F] to re-pin snapped tracks.
            </div>
          </div>`;
      }

      const curComp = KK.TIRE_COMPOUNDS[vs.tireCompound] || KK.TIRE_COMPOUNDS.all_terrain;
      const curBr   = KK.TIRE_BRANDS[vs.tireBrand] || KK.TIRE_BRANDS.volgaworks;
      const wheelCards = spec.wheels.map((wDef, i) => {
        const blown = !!(vs.blownTires && vs.blownTires[i]);
        const hp = Math.round((vs.tiresHP && vs.tiresHP[i] !== undefined) ? vs.tiresHP[i] : 100);
        return `<div class="tire-mini-chip ${blown ? "blown" : ""}">
          <b>${wDef.id}</b>
          <span style="color:${blown ? '#ff3b5c' : this._hpColor(hp)};">${blown ? "FLAT" : hp + "%"}</span>
        </div>`;
      }).join("");

      const compCards = Object.values(KK.TIRE_COMPOUNDS).map((tc) => {
        const isCur = (vs.tireCompound === tc.id);
        return `<div class="insp-brand-card ${isCur ? "current" : ""}" style="border-color:${isCur ? "#00e5ff" : "#2c3e50"};background:${isCur ? "#00e5ff1c" : "#111923"};"
          onclick="window.__GAME__.installTireCompound('${tc.id}')">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="color:#eef5fc;font-size:12px;">${tc.name}</strong>
            ${isCur ? `<span class="tag-ok" style="font-size:10px;">MOUNTED</span>` : `<b style="color:#ffd166;font-size:12px;">$${tc.price.toLocaleString()}</b>`}
          </div>
          <div class="small muted">${tc.desc}</div>
        </div>`;
      }).join("");

      const brandCards = KK.BRAND_ORDER.map((bid) => {
        const tb = KK.TIRE_BRANDS[bid];
        const isCur = (vs.tireBrand === bid);
        const price = Math.round(1150 * tb.priceMult);
        return `<div class="insp-brand-card ${isCur ? "current" : ""}" style="border-color:${tb.color};background:${isCur ? tb.color + "26" : "#111923"};"
          onclick="window.__GAME__.installTireBrand('${bid}')">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="color:${tb.color};font-size:12px;">${tb.name}</strong>
            ${isCur ? `<span class="tag-ok" style="font-size:10px;">MOUNTED</span>` : `<b style="color:#ffd166;font-size:12px;">$${price.toLocaleString()}</b>`}
          </div>
          <div class="small muted">Grip <b>${Math.round(tb.gripMult * 100)}%</b> • Puncture Resist <b>${Math.round(tb.punctureResist * 100)}%</b></div>
        </div>`;
      }).join("");

      return `
        <div class="insp-head" style="border-color:${curBr.color};">
          <div>
            <div class="insp-kicker" style="color:${curBr.color};">${curBr.name.toUpperCase()} • ${curComp.short}</div>
            <h4>Tires &amp; Compounds</h4>
          </div>
          ${!vs.upgrades.mudTires
            ? `<button class="btn accent small ${(!window.__GAME__.tutorialComplete && window.__GAME__.tutorialStep === 4) ? "tut-highlight-pulse" : ""}" onclick="window.__GAME__.buyUpgrade('mudTires')">+ 37" TIRES ($${KK.UPGRADES.mudTires.price.toLocaleString()})</button>`
            : `<button class="btn small ${(vs.stowedUpgrades && vs.stowedUpgrades.mudTires) ? "primary" : "warn"}" onclick="window.__GAME__.toggleStowUpgrade('mudTires')">${(vs.stowedUpgrades && vs.stowedUpgrades.mudTires) ? 'MOUNT 37"' : 'REMOVE 37"'}</button>`}
        </div>
        <div class="tire-chip-grid">${wheelCards}</div>
        <div class="insp-section">
          <div class="insp-sec-title">TREAD COMPOUND</div>
          <div class="insp-brand-list">${compCards}</div>
        </div>
        <div class="insp-section">
          <div class="insp-sec-title">TIRE BRAND</div>
          <div class="insp-brand-list">${brandCards}</div>
        </div>`;
    }

    const def = KK.PARTS_CATALOG[mod.id];
    const cur = vs.parts[mod.id];
    const br = KK.BRANDS[cur.brand] || KK.BRANDS.volgaworks;
    const hp = Math.max(0, Math.min(100, cur.hp));
    const hpCol = this._hpColor(hp);
    const repMult = (window.__GAME__ && window.__GAME__.getEffectiveRepairMult) ? window.__GAME__.getEffectiveRepairMult(spec) : (spec.repairCostMult || 1.0);
    const repCost = Math.max(5, Math.ceil((100 - hp) * (def.basePrice * 0.008) * repMult));

    // Hardware-only upgrades (all tuning sliders live exclusively in TUNING & DYNO!)
    let hwButtons = "";
    if (mod.id === "exhaustManifold" || mod.id === "intercooler") {
      hwButtons = `<div class="btn-row" style="margin-bottom:8px;">
        ${!vs.upgrades.turboKit && !vs.upgrades.twinTurboKit ? `<button class="btn accent small" onclick="window.__GAME__.buyUpgrade('turboKit')">+ SINGLE TURBO ($${KK.UPGRADES.turboKit.price.toLocaleString()})</button>` : ""}
        ${vs.upgrades.twinTurboKit
          ? `<span class="tag-ok">✓ TWIN-TURBO</span><button class="btn warn small" onclick="window.__GAME__.detuneTwinTurbo()">REMOVE TT</button>`
          : (curEng.fuelType === "petrol"
              ? `<button class="btn warn small" onclick="window.__GAME__.buyUpgrade('twinTurboKit')">${(vs.stowedUpgrades && vs.stowedUpgrades.twinTurboKit) ? "RE-INSTALL TT" : `+ TWIN-TURBO ($${KK.UPGRADES.twinTurboKit.price.toLocaleString()})`}</button>`
              : "")}
      </div>`;
    } else if (mod.id === "gearboxGears" || mod.id === "transferCase") {
      hwButtons = !vs.upgrades.diffLocks
        ? `<div style="margin-bottom:8px;"><button class="btn accent small" onclick="window.__GAME__.buyUpgrade('diffLocks')">+ AIR DIFF LOCKS ($${KK.UPGRADES.diffLocks.price.toLocaleString()})</button></div>`
        : `<div class="tag-ok" style="margin-bottom:8px;">✓ DIFF LOCKS INSTALLED ([2]/[3])</div>`;
    } else if (mod.id === "coilSprings" || mod.id.startsWith("shock")) {
      hwButtons = !vs.upgrades.hdSuspension
        ? `<div style="margin-bottom:8px;"><button class="btn accent small" onclick="window.__GAME__.buyUpgrade('hdSuspension')">+ 28cm LIFT KIT ($${KK.UPGRADES.hdSuspension.price.toLocaleString()})</button></div>`
        : `<div class="tag-ok" style="margin-bottom:8px;">✓ +28cm LIFT KIT INSTALLED</div>`;
    } else if ((mod.id === "tieRods" || mod.id === "antiRollBar") && !spec.isTracked) {
      hwButtons = !vs.upgrades.driftAngleKit
        ? `<div style="margin-bottom:8px;"><button class="btn accent small" onclick="window.__GAME__.buyUpgrade('driftAngleKit')">+ 62° DRIFT ANGLE KIT ($${KK.UPGRADES.driftAngleKit.price.toLocaleString()})</button></div>`
        : `<div class="tag-ok" style="margin-bottom:8px;">✓ 62° DRIFT ANGLE KIT INSTALLED</div>`;
    }

    const brandCards = KK.BRAND_ORDER.map((bid) => {
      const b = KK.BRANDS[bid];
      const price = KK.getPartPrice(mod.id, bid);
      const isCur = (cur.brand === bid);
      return `
        <div class="insp-brand-card ${isCur ? "current" : ""}" style="border-color:${b.color};background:${isCur ? b.color + '26' : '#111923'};"
             onclick="window.__GAME__.installBrandedPart('${mod.id}','${bid}')">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="color:${b.color};font-size:12px;">${b.name}</strong>
            ${isCur ? `<span class="tag-ok" style="font-size:10px;">INSTALLED</span>` : `<b style="color:#ffd166;font-size:12px;">$${price.toLocaleString()}</b>`}
          </div>
          <div class="small muted">${this._materialName(bid)} • Perf <b>${Math.round(b.perfMult * 100)}%</b> • Wear <b>${b.wearMult}x</b></div>
        </div>`;
    }).join("");

    const catParts = Object.values(KK.PARTS_CATALOG).filter((p) => p.cat === def.cat);
    return `
      <div class="insp-head" style="border-color:${br.color};">
        <div>
          <div class="insp-kicker" style="color:${br.color};">${br.name.toUpperCase()} • ${this._materialName(cur.brand)}</div>
          <h4>${def.name}</h4>
        </div>
        ${hp < 99 ? `<button class="btn primary small" onclick="window.__GAME__.repairSinglePart('${mod.id}', ${repCost})">FIX $${repCost}</button>` : `<span class="tag-ok">100%</span>`}
      </div>
      <div class="insp-hp-box" style="margin-top:6px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;font-size:11px;">
          <span>HP <b style="color:${hpCol};">${hp.toFixed(0)}%</b></span>
          <span>Output <b>${Math.round(KK.getPartPerf(vs, mod.id) * 100)}%</b></span>
        </div>
        <div class="bar-bg" style="height:6px;"><div class="bar-fill" style="width:${hp}%;background:${hpCol};"></div></div>
      </div>

      ${hwButtons}

      <div class="insp-section">
        <div class="insp-sec-title">PART QUALITY</div>
        <div class="insp-brand-list">${brandCards}</div>
      </div>

      <div class="insp-section" style="border-top:1px solid #223244;padding-top:8px;">
        <div class="small muted" style="margin-bottom:5px;"><b>Upgrade All ${def.cat.toUpperCase()} (${catParts.length}):</b></div>
        <div class="btn-row">
          ${KK.BRAND_ORDER.map((bid) => {
            const b = KK.BRANDS[bid];
            let sum = 0;
            for (const cp of catParts) if (vs.parts[cp.id].brand !== bid) sum += KK.getPartPrice(cp.id, bid);
            if (sum === 0) return "";
            return `<button class="btn small" style="border:1px solid ${b.color};color:${b.color};background:#101822;"
              onclick="window.__GAME__.installCategoryBrand('${def.cat}','${bid}')">${b.short} $${sum.toLocaleString()}</button>`;
          }).join("")}
        </div>
      </div>`;
  },

  renderCosmeticsStudio(ui, vs, spec) {
    const g = ui.game;
    const isTank = !!spec.isTracked;
    const curRim = vs.rimStyle || (KK.getDefaultRimStyle ? KK.getDefaultRimStyle(vs.vehicleId) : "sport5");
    const curFinish = (vs.paintFinish && KK.PAINT_FINISHES && KK.PAINT_FINISHES[vs.paintFinish]) ? vs.paintFinish : "gloss";
    const finishList = Object.values(KK.PAINT_FINISHES || {});
    const paintSwatches = [
      { hex: "#4a5d42", name: "Soviet Olive" },
      { hex: "#1c222b", name: "Midnight Obsidian" },
      { hex: "#e5e9f0", name: "Arctic White" },
      { hex: "#c82333", name: "Crimson Red" },
      { hex: "#1d4ed8", name: "Rally Blue" },
      { hex: "#00b4d8", name: "Electric Cyan" },
      { hex: "#d4a359", name: "Desert Sand" },
      { hex: "#f59e0b", name: "Steppe Gold" },
      { hex: "#ea580c", name: "Vulkan Orange" },
      { hex: "#65a30d", name: "Radioactive Lime" },
      { hex: "#6d28d9", name: "Directive Violet" },
      { hex: "#64748b", name: "Gunmetal Steel" }
    ];
    const rimSwatches = ["#d8dee9", "#1e242c", "#d4af37", "#b45309", "#00e5ff", "#dc2626"];
    const caliperSwatches = ["#dc2626", "#f59e0b", "#22c55e", "#00e5ff", "#e2e8f0", "#7c3aed"];
    const rimList = Object.values(KK.RIM_STYLES || {});

    // Tank-aware Exterior sub-tabs (tanks only show PAINT — zero dead rim/plate controls!)
    const extTab = isTank ? "paint" : (ui.extSubTab || "paint");
    const extTabsHtml = isTank ? "" : `
      <div class="cpm-subtabs">
        <button class="cpm-subtab ${extTab === "paint" ? "active" : ""}" onclick="window.__GAME__.ui.extSubTab='paint'; window.__GAME__.ui.renderGarage();">PAINT</button>
        <button class="cpm-subtab ${extTab === "wheels" ? "active" : ""}" onclick="window.__GAME__.ui.extSubTab='wheels'; window.__GAME__.ui.renderGarage();">WHEELS</button>
        <button class="cpm-subtab ${extTab === "plate" ? "active" : ""}" onclick="window.__GAME__.ui.extSubTab='plate'; window.__GAME__.ui.renderGarage();">PLATE</button>
      </div>`;

    let panelHtml = "";
    if (extTab === "paint") {
      panelHtml = `
        <div class="cos-card">
          <div class="cos-card-title">
            <span>BODY COLOR ${g.wantedStars > 0 ? "<b style='color:#ff5c77;'>• CLEARS WANTED</b>" : ""}</span>
            <input type="color" value="${vs.paintColor}" oninput="window.__GAME__.setPaintColor(this.value, true)" onchange="window.__GAME__.setPaintColor(this.value, false)" style="width:36px;height:22px;cursor:pointer;border:none;background:transparent;" title="Custom Paint Color" />
          </div>
          <div class="swatch-row">
            ${paintSwatches.map((sw) => `<button class="color-swatch ${(vs.paintColor || "").toLowerCase() === sw.hex ? "active" : ""}" style="background:${sw.hex};" title="${sw.name}" onclick="window.__GAME__.setPaintColor('${sw.hex}'); this.parentNode.querySelectorAll('.color-swatch').forEach(b=>b.classList.remove('active')); this.classList.add('active');"></button>`).join("")}
          </div>
        </div>
        <div class="cos-card">
          <div class="cos-card-title">
            <span>FINISH</span>
            <span id="val-pfinish-cos" class="small muted">${(KK.PAINT_FINISHES && KK.PAINT_FINISHES[curFinish]) ? KK.PAINT_FINISHES[curFinish].name : curFinish}</span>
          </div>
          <div class="finish-grid">
            ${finishList.map((fn) => `<button class="finish-chip ${curFinish === fn.id ? "active" : ""}" data-finish="${fn.id}" title="${fn.desc || fn.name}" onclick="window.__GAME__.setPaintFinish('${fn.id}'); this.parentNode.querySelectorAll('.finish-chip').forEach(b=>b.classList.remove('active')); this.classList.add('active'); const lbl=document.getElementById('val-pfinish-cos'); if(lbl) lbl.textContent='${fn.name}';"><span class="finish-orb finish-orb-${fn.id}"></span><span class="finish-lbl">${fn.name}</span></button>`).join("")}
          </div>
        </div>`;
    } else if (extTab === "wheels") {
      panelHtml = `
        <div class="cos-card">
          <div class="cos-card-title">
            <span>RIM STYLE</span>
            <span id="val-rimstyle-cos" class="small muted">${(KK.RIM_STYLES && KK.RIM_STYLES[curRim]) ? KK.RIM_STYLES[curRim].name : curRim}</span>
          </div>
          <div class="rim-grid">
            ${rimList.map((r) => `<button class="rim-chip ${curRim === r.id ? "active" : ""}" onclick="window.__GAME__.setRimStyle('${r.id}'); this.parentNode.querySelectorAll('.rim-chip').forEach(b=>b.classList.remove('active')); this.classList.add('active'); const lbl=document.getElementById('val-rimstyle-cos'); if(lbl) lbl.textContent='${r.name.replace(/'/g, "\\'")}';">${r.name}</button>`).join("")}
          </div>
        </div>
        <div class="cos-card">
          <div class="cos-card-title"><span>RIM &amp; CALIPER COLOR</span></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <div class="small muted" style="margin-bottom:5px;display:flex;justify-content:space-between;align-items:center;">
                <span>Rims</span>
                <input id="cos-rim-picker" type="color" value="${vs.rimColor || "#c8d0d8"}" oninput="window.__GAME__.setRimColor(this.value, true)" onchange="window.__GAME__.setRimColor(this.value, false)" style="width:28px;height:18px;cursor:pointer;" />
              </div>
              <div class="swatch-row">
                ${rimSwatches.map((hex) => `<button class="color-swatch" style="width:20px;height:20px;background:${hex};" onclick="window.__GAME__.setRimColor('${hex}', false)"></button>`).join("")}
              </div>
            </div>
            <div>
              <div class="small muted" style="margin-bottom:5px;display:flex;justify-content:space-between;align-items:center;">
                <span>Calipers</span>
                <input id="cos-caliper-picker" type="color" value="${vs.caliperColor || "#d92626"}" oninput="window.__GAME__.setCaliperColor(this.value, true)" onchange="window.__GAME__.setCaliperColor(this.value, false)" style="width:28px;height:18px;cursor:pointer;" />
              </div>
              <div class="swatch-row">
                ${caliperSwatches.map((hex) => `<button class="color-swatch" style="width:20px;height:20px;background:${hex};" onclick="window.__GAME__.setCaliperColor('${hex}', false)"></button>`).join("")}
              </div>
            </div>
          </div>
        </div>`;
    } else {
      panelHtml = `
        <div class="cos-card">
          <div class="cos-card-title">
            <span>LICENSE PLATE</span>
            <button class="btn small" onclick="window.__GAME__.resetLicensePlate()">↺ STOCK</button>
          </div>
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">
            <input id="cos-plate-input" type="text" maxlength="9"
              value="${(vs.customPlate || "").replace(/"/g, "&quot;")}"
              placeholder="${(g.vehicleRig && g.vehicleRig.defaultPlateText) ? g.vehicleRig.defaultPlateText : "KK-452"}"
              onkeydown="event.stopPropagation()" onkeyup="event.stopPropagation()"
              oninput="window.__GAME__.setLicensePlate(this.value, undefined, true)"
              onchange="window.__GAME__.setLicensePlate(this.value, undefined, false)"
              style="flex:1;background:#10151c;color:#f2f6fb;border:1px solid #304254;border-radius:6px;padding:6px 10px;font-family:monospace;font-weight:700;font-size:14px;letter-spacing:1.5px;text-transform:uppercase;outline:none;" />
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${[
              { id: "white", label: "CLASSIC", bg: "#f2f4f7", fg: "#111418" },
              { id: "black", label: "BLACKOUT", bg: "#14171d", fg: "#f4f7fb" },
              { id: "gold",  label: "VIP GOLD", bg: "#e8c452", fg: "#16120a" },
              { id: "red",   label: "DIPLOMAT", bg: "#b51d29", fg: "#ffffff" },
              { id: "green", label: "MILITARY", bg: "#293b26", fg: "#e8eee2" }
            ].map((ps) => `<button class="rim-chip plate-style-chip ${(vs.plateStyle || "white") === ps.id ? "active" : ""}" data-pstyle="${ps.id}" onclick="window.__GAME__.setLicensePlate(undefined, '${ps.id}', false); this.parentNode.querySelectorAll('.plate-style-chip').forEach(b=>b.classList.remove('active')); this.classList.add('active');" style="display:inline-flex;align-items:center;gap:5px;"><span style="width:10px;height:10px;border-radius:2px;background:${ps.bg};border:1px solid rgba(255,255,255,0.35);display:inline-block;"></span>${ps.label}</button>`).join("")}
          </div>
        </div>`;
    }

    return `
      <div class="cosmetics-layout">
        <div>
          <div class="bp-filter-row" style="justify-content:flex-end;gap:4px;margin-bottom:6px;">
            <button id="gx-btn-lights" class="btn small gx-tog ${this._xrayLightsOn ? "active" : ""}" onclick="KK.GarageBlueprint.toggleShowroomLights()">LIGHTS</button>
            <button id="gx-btn-spin" class="btn small gx-tog ${this._xrayAutoSpin ? "active" : ""}" onclick="KK.GarageBlueprint.toggleAutoSpin()">SPIN</button>
          </div>
          <div class="gx-stage">
            <div id="gbp-xray-holder" class="gx-canvas-holder"></div>
            <div class="gx-cam-bar">
              <button class="gx-cam-btn active" data-preset="showroom" onclick="KK.GarageBlueprint.setCameraPreset('showroom')">3/4</button>
              ${isTank ? "" : `<button class="gx-cam-btn" data-preset="wheels" onclick="KK.GarageBlueprint.setCameraPreset('wheels')">WHEELS</button>`}
              <button class="gx-cam-btn" data-preset="side" onclick="KK.GarageBlueprint.setCameraPreset('side')">SIDE</button>
              <button class="gx-cam-btn" data-preset="rear" onclick="KK.GarageBlueprint.setCameraPreset('rear')">REAR</button>
            </div>
          </div>
        </div>

        <div class="cosmetics-panel">
          ${extTabsHtml}
          ${panelHtml}
        </div>
      </div>`;
  },

  renderTuningStudio(ui, vs, spec) {
    const curEng = KK.ENGINES[vs.engineId];
    const t = vs.tuning;
    const isTank = !!spec.isTracked;
    const maxLift = vs.upgrades.hdSuspension ? 0.28 : 0.16;
    const maxBoost = vs.upgrades.twinTurboKit ? 30 : (vs.upgrades.turboKit ? 24 : (curEng.stockTurbo ? (curEng.stockBoostPsi || 14) : 0));
    const tuneTab = ui.tuneSubTab || "stance";

    const gearsHtml = t.gears.map((gr, idx) =>
      `<div class="gear-box"><label>G${idx + 1}: <b id="val-gear-${idx}">${gr.toFixed(2)}</b></label>
       <input type="range" min="0.55" max="8.20" step="0.05" value="${gr}" oninput="document.getElementById('val-gear-${idx}').textContent=parseFloat(this.value).toFixed(2); window.__GAME__.setGearRatio(${idx}, parseFloat(this.value))" /></div>`
    ).join("");

    const bbPct = Math.round((typeof t.brakeBias === "number" ? t.brakeBias : 0.68) * 100);
    const isAwdCar = (spec.driveType === "AWD_FULL" && spec.wheels && spec.wheels.length === 4);
    const curAwdF = (typeof t.awdFrontBias === "number") ? t.awdFrontBias : (spec.id === "evo" ? 0.45 : (spec.id === "wrx" ? 0.35 : 0.25));
    const awdFPct = Math.round(curAwdF * 100);
    const hasWingAero = (typeof spec.aeroDownforceCl === "number" && spec.aeroDownforceCl >= 0.15);
    const aeroTrimVal = (typeof t.aeroTrim === "number") ? t.aeroTrim : 1.0;
    const aeroPct = Math.round(aeroTrimVal * 100);

    let rightPanel = "";
    if (tuneTab === "power") {
      rightPanel = `
        <div class="cos-card">
          <div class="cos-card-title"><span>BOOST &amp; FINAL DRIVE</span></div>
          <div class="slider-group">
            <label>Turbo Boost: <b id="val-boost">${t.boostPsi.toFixed(1)} PSI</b> ${maxBoost === 0 ? "(Stock N/A)" : ""}</label>
            <input type="range" min="0" max="${Math.max(1, maxBoost)}" step="0.5" value="${t.boostPsi}" ${maxBoost === 0 ? "disabled" : ""}
              oninput="window.__GAME__.setTune('boostPsi', parseFloat(this.value))" />
          </div>
          <div class="slider-group" style="margin-bottom:0;">
            <label>Final Drive: <b id="val-fd">${t.finalDrive.toFixed(2)} : 1</b></label>
            <input type="range" min="2.80" max="7.50" step="0.05" value="${t.finalDrive}" oninput="window.__GAME__.setTune('finalDrive', parseFloat(this.value))" />
          </div>
        </div>
        <div class="cos-card">
          <div class="cos-card-title"><span>GEAR RATIOS (${t.gears.length}-SPD)</span></div>
          <div class="gears-grid">${gearsHtml}</div>
        </div>`;
    } else if (tuneTab === "handling") {
      rightPanel = `
        <div class="cos-card">
          <div class="cos-card-title"><span>BRAKE BALANCE</span></div>
          <div class="slider-group" style="margin-bottom:0;">
            <label>Front / Rear Bias: <b id="val-bb">${bbPct}% F / ${100 - bbPct}% R</b></label>
            <input type="range" min="0.45" max="0.85" step="0.01" value="${(bbPct / 100).toFixed(2)}"
              oninput="const p=Math.round(parseFloat(this.value)*100); document.getElementById('val-bb').textContent=p+'% F / '+(100-p)+'% R'; window.__GAME__.setTune('brakeBias', parseFloat(this.value))" />
          </div>
        </div>
        ${isAwdCar ? `
        <div class="cos-card">
          <div class="cos-card-title">
            <span>AWD TORQUE SPLIT</span>
            <button class="btn small ghost" onclick="window.__GAME__.setTune('awdFrontBias', null); document.getElementById('val-awdsplit').textContent='AUTO';">AUTO</button>
          </div>
          <div class="slider-group" style="margin-bottom:0;">
            <label>Split: <b id="val-awdsplit">${typeof t.awdFrontBias === "number" ? (awdFPct + "% F / " + (100 - awdFPct) + "% R") : "AUTO"}</b></label>
            <input type="range" min="0.10" max="0.50" step="0.05" value="${curAwdF.toFixed(2)}"
              oninput="const p=Math.round(parseFloat(this.value)*100); document.getElementById('val-awdsplit').textContent=p+'% F / '+(100-p)+'% R'; window.__GAME__.setTune('awdFrontBias', parseFloat(this.value))" />
          </div>
        </div>` : ""}
        ${hasWingAero ? `
        <div class="cos-card">
          <div class="cos-card-title"><span>AERO WING ANGLE</span></div>
          <div class="slider-group" style="margin-bottom:0;">
            <label>Downforce: <b id="val-aero">${aeroPct}%</b></label>
            <input type="range" min="0.50" max="1.50" step="0.05" value="${aeroTrimVal.toFixed(2)}"
              oninput="document.getElementById('val-aero').textContent=Math.round(parseFloat(this.value)*100)+'%'; window.__GAME__.setTune('aeroTrim', parseFloat(this.value))" />
          </div>
        </div>` : ""}`;
    } else {
      const sprF = typeof t.springStiffnessF === "number" ? t.springStiffnessF : t.springStiffness;
      const sprR = typeof t.springStiffnessR === "number" ? t.springStiffnessR : t.springStiffness;
      const dmpB = typeof t.damperBump === "number" ? t.damperBump : t.damperRebound;
      const dmpR = typeof t.damperRebound === "number" ? t.damperRebound : 1.0;
      const arbF = typeof t.antiRollF === "number" ? t.antiRollF : t.antiRoll;
      const arbR = typeof t.antiRollR === "number" ? t.antiRollR : t.antiRoll;
      const camF = typeof t.camberDegF === "number" ? t.camberDegF : t.camberDeg;
      const camR = typeof t.camberDegR === "number" ? t.camberDegR : t.camberDeg;
      rightPanel = `
        <div class="cos-card">
          <div class="cos-card-title">
            <span>SUSPENSION &amp; LIVE STANCE</span>
            <button class="btn small" onclick="window.__GAME__.resetSuspensionDefaults()">↺ RESET</button>
          </div>
          <div class="tune-card-grid">
            <div class="slider-group"><label>Ride Height: <b id="val-rh">${(t.rideHeight * 100).toFixed(0)} cm</b></label>
              <input type="range" min="-0.08" max="${maxLift}" step="0.01" value="${t.rideHeight}" oninput="document.getElementById('val-rh').textContent=(this.value*100).toFixed(0)+' cm'; window.__GAME__.setTune('rideHeight', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Bump Damp: <b id="val-bump">${(dmpB * 100).toFixed(0)}%</b></label>
              <input type="range" min="0.40" max="2.20" step="0.05" value="${dmpB}" oninput="document.getElementById('val-bump').textContent=Math.round(this.value*100)+'%'; window.__GAME__.setTune('damperBump', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Front Springs: <b id="val-stiff-f">${(sprF * 100).toFixed(0)}%</b></label>
              <input type="range" min="0.50" max="2.20" step="0.05" value="${sprF}" oninput="document.getElementById('val-stiff-f').textContent=Math.round(this.value*100)+'%'; window.__GAME__.setTune('springStiffnessF', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Rear Springs: <b id="val-stiff-r">${(sprR * 100).toFixed(0)}%</b></label>
              <input type="range" min="0.50" max="2.20" step="0.05" value="${sprR}" oninput="document.getElementById('val-stiff-r').textContent=Math.round(this.value*100)+'%'; window.__GAME__.setTune('springStiffnessR', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Rebound Damp: <b id="val-damp">${(dmpR * 100).toFixed(0)}%</b></label>
              <input type="range" min="0.40" max="2.20" step="0.05" value="${dmpR}" oninput="document.getElementById('val-damp').textContent=Math.round(this.value*100)+'%'; window.__GAME__.setTune('damperRebound', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Front ARB: <b id="val-arb-f">${(arbF * 100).toFixed(0)}%</b></label>
              <input type="range" min="0.30" max="2.20" step="0.05" value="${arbF}" oninput="document.getElementById('val-arb-f').textContent=Math.round(this.value*100)+'%'; window.__GAME__.setTune('antiRollF', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Rear ARB: <b id="val-arb-r">${(arbR * 100).toFixed(0)}%</b></label>
              <input type="range" min="0.30" max="2.20" step="0.05" value="${arbR}" oninput="document.getElementById('val-arb-r').textContent=Math.round(this.value*100)+'%'; window.__GAME__.setTune('antiRollR', parseFloat(this.value))" /></div>
            ${!isTank ? `
            <div class="slider-group"><label>Toe: <b id="val-toe">${t.toeDeg.toFixed(1)}°</b></label>
              <input type="range" min="-3.0" max="3.0" step="0.2" value="${t.toeDeg}" oninput="document.getElementById('val-toe').textContent=parseFloat(this.value).toFixed(1)+'°'; window.__GAME__.setTune('toeDeg', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Front Camber: <b id="val-camb-f">${camF.toFixed(1)}°</b></label>
              <input type="range" min="-8.0" max="4.0" step="0.5" value="${camF}" oninput="document.getElementById('val-camb-f').textContent=parseFloat(this.value).toFixed(1)+'°'; window.__GAME__.setTune('camberDegF', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Rear Camber: <b id="val-camb-r">${camR.toFixed(1)}°</b></label>
              <input type="range" min="-8.0" max="4.0" step="0.5" value="${camR}" oninput="document.getElementById('val-camb-r').textContent=parseFloat(this.value).toFixed(1)+'°'; window.__GAME__.setTune('camberDegR', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Tire Size: <b id="val-tsize-tune">${Math.round((t.tireSizeScale || 1.0) * 100)}%</b></label>
              <input type="range" min="0.78" max="1.30" step="0.02" value="${(t.tireSizeScale || 1.0).toFixed(2)}" oninput="document.getElementById('val-tsize-tune').textContent=Math.round(parseFloat(this.value)*100)+'%'; window.__GAME__.setTune('tireSizeScale', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Wheel Offset: <b id="val-woff-tune">${Math.round((t.wheelOffset || 0) * 100) >= 0 ? "+" : ""}${Math.round((t.wheelOffset || 0) * 100)} cm</b></label>
              <input type="range" min="-0.16" max="0.18" step="0.01" value="${(t.wheelOffset || 0).toFixed(2)}" oninput="const cm=Math.round(parseFloat(this.value)*100); document.getElementById('val-woff-tune').textContent=(cm>=0?'+':'')+cm+' cm'; window.__GAME__.setTune('wheelOffset', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Front PSI: <b id="val-fpsi">${t.frontPsi}</b></label>
              <input type="range" min="10" max="42" step="1" value="${t.frontPsi}" oninput="document.getElementById('val-fpsi').textContent=this.value; window.__GAME__.setTune('frontPsi', parseFloat(this.value))" /></div>
            <div class="slider-group"><label>Rear PSI: <b id="val-rpsi">${t.rearPsi}</b></label>
              <input type="range" min="10" max="42" step="1" value="${t.rearPsi}" oninput="document.getElementById('val-rpsi').textContent=this.value; window.__GAME__.setTune('rearPsi', parseFloat(this.value))" /></div>
            ` : ""}
          </div>
        </div>`;
    }

    return `
      <div class="preset-strip" style="margin-bottom:8px;">
        <span class="small" style="font-weight:800;color:#38bdf8;">PRESETS:</span>
        <button class="btn small" onclick="window.__GAME__.applyTuningPreset('stock')">STOCK</button>
        <button class="btn small primary" onclick="window.__GAME__.applyTuningPreset('tarmac')">GRIP</button>
        <button class="btn small danger" onclick="window.__GAME__.applyTuningPreset('drift')">DRIFT</button>
        <button class="btn small accent" onclick="window.__GAME__.applyTuningPreset('mud')">MUD</button>
        <button class="btn small warn" onclick="window.__GAME__.applyTuningPreset('dune')">DUNE</button>
      </div>

      <div class="cpm-tune-layout">
        <div>
          <div class="gx-stage" style="height:260px;">
            <div id="gbp-xray-holder" class="gx-canvas-holder"></div>
            <div class="gx-cam-bar">
              <button class="gx-cam-btn active" data-preset="showroom" onclick="KK.GarageBlueprint.setCameraPreset('showroom')">3/4</button>
              ${isTank ? "" : `<button class="gx-cam-btn" data-preset="wheels" onclick="KK.GarageBlueprint.setCameraPreset('wheels')">WHEELS</button>`}
              <button class="gx-cam-btn" data-preset="side" onclick="KK.GarageBlueprint.setCameraPreset('side')">SIDE</button>
              <button class="gx-cam-btn" data-preset="rear" onclick="KK.GarageBlueprint.setCameraPreset('rear')">REAR</button>
            </div>
          </div>
          <div class="cpm-dyno-wrap">
            <canvas id="dyno-canvas" width="420" height="145"></canvas>
          </div>
        </div>

        <div>
          <div class="cpm-subtabs">
            <button class="cpm-subtab ${tuneTab === "stance" ? "active" : ""}" onclick="window.__GAME__.ui.tuneSubTab='stance'; window.__GAME__.ui.renderGarage();">SUSPENSION &amp; STANCE</button>
            <button class="cpm-subtab ${tuneTab === "power" ? "active" : ""}" onclick="window.__GAME__.ui.tuneSubTab='power'; window.__GAME__.ui.renderGarage();">POWER &amp; GEARS</button>
            <button class="cpm-subtab ${tuneTab === "handling" ? "active" : ""}" onclick="window.__GAME__.ui.tuneSubTab='handling'; window.__GAME__.ui.renderGarage();">HANDLING</button>
          </div>
          ${rightPanel}
        </div>
      </div>`;
  }
};
