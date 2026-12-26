// ============================================================================
// js/ui/silhouette_cache.js — Lazy 1:1 Orthographic 3D Vehicle Silhouette Cache
// Renders exact 1:1 side-profile silhouettes of every car, tank, plane, heli,
// and warship from their live 3D builders into cached PNG data URLs (zero lag,
// zero VRAM leak).
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK || (window.KK = {});

  const W = 360;
  const H = 150;

  const SilhouetteCache = {
    _cache: Object.create(null),
    _pending: Object.create(null),
    _queue: [],
    _rafId: 0,
    _renderer: null,
    _scene: null,
    _cam: null,
    _silMat: null,
    _accentMat: null,

    _ensureRenderer() {
      if (this._renderer) return true;
      if (typeof THREE === "undefined") return false;
      try {
        const cv = document.createElement("canvas");
        cv.width = W;
        cv.height = H;
        const r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
        r.setPixelRatio(1);
        r.setSize(W, H, false);
        r.setClearColor(0x000000, 0);

        const sc = new THREE.Scene();
        // Clean studio rim lighting so 1:1 silhouettes show subtle sculptural contours
        sc.add(new THREE.AmbientLight(0x88c8e8, 0.78));
        const key = new THREE.DirectionalLight(0xe0f4ff, 1.12);
        key.position.set(14, 16, 8);
        sc.add(key);
        const rim = new THREE.DirectionalLight(0x38bdf8, 0.90);
        rim.position.set(-10, 12, -14);
        sc.add(rim);

        const cam = new THREE.OrthographicCamera(-5, 5, 2, -2, 0.1, 800);
        this._renderer = r;
        this._scene = sc;
        this._cam = cam;
        this._silMat = new THREE.MeshStandardMaterial({
          color: 0xc2def0,
          emissive: 0x0e2840,
          emissiveIntensity: 0.46,
          roughness: 0.48,
          metalness: 0.28,
          flatShading: false
        });
        return true;
      } catch (e) {
        return false;
      }
    },

    _disposeTemp(root, origMats) {
      if (root) {
        root.traverse((o) => {
          if (o.isMesh && o.geometry && !(o.geometry.userData && o.geometry.userData.shared) && typeof o.geometry.dispose === "function") {
            o.geometry.dispose();
          }
        });
      }
      if (origMats) {
        origMats.forEach((m) => {
          if (!m || m === this._silMat || (m.userData && m.userData.shared)) return;
          if (typeof m.dispose === "function") m.dispose();
        });
      }
    },

    _releaseRenderer() {
      if (this._idleTimer) { clearTimeout(this._idleTimer); this._idleTimer = 0; }
      if (this._silMat && typeof this._silMat.dispose === "function") this._silMat.dispose();
      if (this._renderer) {
        try {
          this._renderer.dispose();
          if (this._renderer.forceContextLoss) this._renderer.forceContextLoss();
        } catch (_) {}
      }
      this._renderer = null;
      this._scene = null;
      this._cam = null;
      this._silMat = null;
    },

    _scheduleIdleRelease() {
      if (this._idleTimer) clearTimeout(this._idleTimer);
      this._idleTimer = setTimeout(() => {
        this._idleTimer = 0;
        if (this._queue.length === 0) this._releaseRenderer();
      }, 6000);
    },

    _buildStubCarState(vid) {
      const spec = KK.VEHICLES && KK.VEHICLES[vid];
      if (!spec) return null;
      if (KK.createDefaultVehicleState) return KK.createDefaultVehicleState(vid);
      return {
        vehicleId: vid,
        color: spec.defaultColor || "#607080",
        engineId: spec.stockEngineId,
        tireCompound: "all_terrain",
        tireBrand: "volgaworks",
        rimStyle: "steel_stock",
        upgrades: {},
        stowedUpgrades: {},
        tuning: { rideHeight: 0, camberDeg: 0, toeDeg: 0, wheelOffset: 0, tireSizeScale: 1 },
        health: { body: 100, glass: 100, trackL: 100, trackR: 100 },
        blownTires: [],
        tiresHP: [],
        parts: {}
      };
    },

    _computeVisibleBox(root) {
      const box = new THREE.Box3();
      const tmpBox = new THREE.Box3();
      const walk = (obj) => {
        if (!obj || !obj.visible) return;
        if (obj.isMesh && obj.geometry) {
          if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
          if (obj.geometry.boundingBox && !obj.geometry.boundingBox.isEmpty()) {
            tmpBox.copy(obj.geometry.boundingBox).applyMatrix4(obj.matrixWorld);
            box.union(tmpBox);
          }
        }
        const ch = obj.children;
        for (let i = 0; i < ch.length; i++) walk(ch[i]);
      };
      walk(root);
      return box;
    },

    _renderOne(kind, id) {
      const key = `${kind}:${id}`;
      if (this._cache[key]) return this._cache[key];
      if (!this._ensureRenderer()) return null;

      let root = null;
      const g = window.__GAME__;
      try {
        if (kind === "car" && KK.VehicleBuilder && KK.VehicleBuilder.buildVehicle) {
          const st = this._buildStubCarState(id);
          if (!st) return null;
          // Pass isStaticProp=true so un-animated strutMesh/armMesh stay hidden (no ugly cross under car!)
          const rig = KK.VehicleBuilder.buildVehicle(id, st, true, false);
          root = rig && rig.root ? rig.root : null;
          if (rig && Array.isArray(rig.wheelAssemblies)) {
            for (let wi = 0; wi < rig.wheelAssemblies.length; wi++) {
              const wa = rig.wheelAssemblies[wi];
              if (wa.strutMesh) wa.strutMesh.visible = false;
              if (wa.armMesh) wa.armMesh.visible = false;
            }
          }
        } else if (kind === "plane" && g && g.planes && g.planes._buildAircraftMesh) {
          const built = g.planes._buildAircraftMesh(id);
          root = built && built.mesh ? built.mesh : (built && built.root ? built.root : (built && built.isObject3D ? built : null));
        } else if (kind === "boat" && g && g.boats && g.boats._buildBoatMesh) {
          const built = g.boats._buildBoatMesh(id);
          root = built && (built.grp || built.mesh || built.root || (built.isObject3D ? built : null));
          if (built) {
            if (built.internalGroup) built.internalGroup.visible = false;
            if (built.spotCone) built.spotCone.visible = false;
            if (built.navLightsGroup) built.navLightsGroup.visible = false;
          }
        }
      } catch (e) {
        return null;
      }
      if (!root) return null;

      // Hide X-Ray internals, helper cones, afterburner flames, and track original materials for safe disposal
      if (root.userData) {
        if (root.userData.internalGroup) root.userData.internalGroup.visible = false;
        if (root.userData.navLightsGroup) root.userData.navLightsGroup.visible = false;
        if (root.userData.damageVisuals) {
          for (const dk in root.userData.damageVisuals) {
            if (root.userData.damageVisuals[dk]) root.userData.damageVisuals[dk].visible = false;
          }
        }
      }

      const origMats = new Set();
      root.traverse((o) => {
        if (!o) return;
        if (o.isMesh && o.material) {
          if (Array.isArray(o.material)) {
            for (let mi = 0; mi < o.material.length; mi++) origMats.add(o.material[mi]);
          } else {
            origMats.add(o.material);
          }
        }
        if (
          o.name === "xrayGroup" ||
          o.name === "internalGroup" ||
          (o.userData && (o.userData.xrayModId || o.userData.isXray || o.userData.isAfterburner || o.userData.isLightCone))
        ) {
          o.visible = false;
          return;
        }
        if (o.isMesh && o.visible) {
          // Hide muzzle flashes / flame cones / spotlight cones / invisible hitboxes
          if (o.material && o.material.transparent && o.material.opacity < 0.12) {
            o.visible = false;
            return;
          }
          o.material = this._silMat;
        }
      });

      this._scene.add(root);
      root.updateMatrixWorld(true);

      // Compute tight bounding box strictly from VISIBLE meshes only!
      const box = this._computeVisibleBox(root);
      if (box.isEmpty()) {
        this._scene.remove(root);
        this._disposeTemp(root, origMats);
        return null;
      }

      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      // Side profile view along -X looking toward +X (vehicle faces +Z -> nose points RIGHT on card!)
      const aspect = W / H;
      const lenZ = Math.max(1.2, size.z);
      const hY   = Math.max(0.8, size.y);
      const pad  = 1.05;
      let halfH  = (hY * 0.5) * pad;
      let halfW  = (lenZ * 0.5) * pad;
      if (halfW / halfH > aspect) {
        halfH = halfW / aspect;
      } else {
        halfW = halfH * aspect;
      }

      const cam = this._cam;
      cam.left   = -halfW;
      cam.right  =  halfW;
      cam.top    =  halfH;
      cam.bottom = -halfH;
      cam.near   = 0.1;
      cam.far    = Math.max(400, size.x * 5 + lenZ * 4 + 120);
      cam.updateProjectionMatrix();

      const camDist = Math.max(18, size.x * 2.2 + lenZ * 1.15);
      const elevOff = kind === "plane" ? camDist * 0.16 : (kind === "boat" ? camDist * 0.08 : camDist * 0.04);
      cam.position.set(center.x - camDist, center.y + elevOff, center.z);
      cam.lookAt(center.x, center.y, center.z);

      this._renderer.render(this._scene, cam);
      const url = this._renderer.domElement.toDataURL("image/png");

      this._scene.remove(root);
      this._disposeTemp(root, origMats);

      this._cache[key] = url;
      return url;
    },

    getCached(kind, id) {
      return this._cache[`${kind}:${id}`] || null;
    },

    request(kind, id) {
      const key = `${kind}:${id}`;
      if (this._cache[key] || this._pending[key]) return;
      this._pending[key] = true;
      this._queue.push({ kind, id, key });
      if (!this._rafId) {
        this._rafId = requestAnimationFrame(() => this._drain());
      }
    },

    _drain() {
      this._rafId = 0;
      if (this._queue.length > 0) {
        const item = this._queue.shift();
        delete this._pending[item.key];
        const url = this._renderOne(item.kind, item.id);
        if (url) {
          const imgs = document.querySelectorAll(`img[data-sil-key="${item.key}"]`);
          for (let i = 0; i < imgs.length; i++) {
            imgs[i].src = url;
            imgs[i].classList.add("loaded");
          }
        }
      }
      if (this._queue.length > 0) {
        this._rafId = requestAnimationFrame(() => this._drain());
      } else {
        this._scheduleIdleRelease();
      }
    },

    renderTag(kind, id, alt = "") {
      const key = `${kind}:${id}`;
      const cached = this._cache[key];
      if (!cached) this.request(kind, id);
      const safeAlt = String(alt || id).replace(/"/g, "&quot;");
      return `<div class="veh-sil-stage">
        <img class="veh-sil-img ${cached ? "loaded" : ""}" data-sil-key="${key}" ${cached ? `src="${cached}"` : ""} alt="${safeAlt}" />
      </div>`;
    }
  };

  KK.SilhouetteCache = SilhouetteCache;
})();
