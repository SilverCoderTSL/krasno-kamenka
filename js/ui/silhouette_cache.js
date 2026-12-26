// ============================================================================
// js/ui/silhouette_cache.js — Lazy 1:1 Orthographic 3D Vehicle Silhouette Cache
// Renders exact 1:1 side-profile silhouettes of every car, tank, plane, heli,
// and warship from their live 3D builders into cached PNG data URLs (zero lag,
// zero VRAM leak).
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK || (window.KK = {});

  const W = 280;
  const H = 112;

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
        sc.add(new THREE.AmbientLight(0x88c8e8, 0.72));
        const key = new THREE.DirectionalLight(0xe0f4ff, 1.05);
        key.position.set(14, 16, 8);
        sc.add(key);
        const rim = new THREE.DirectionalLight(0x38bdf8, 0.85);
        rim.position.set(-10, 12, -14);
        sc.add(rim);

        const cam = new THREE.OrthographicCamera(-5, 5, 2, -2, 0.1, 400);
        this._renderer = r;
        this._scene = sc;
        this._cam = cam;
        this._silMat = new THREE.MeshStandardMaterial({
          color: 0xb8d4e8,
          emissive: 0x0e2438,
          emissiveIntensity: 0.42,
          roughness: 0.52,
          metalness: 0.28,
          flatShading: false
        });
        return true;
      } catch (e) {
        return false;
      }
    },

    _disposeTemp(root) {
      if (!root) return;
      root.traverse((o) => {
        if (o.isMesh && o.geometry && typeof o.geometry.dispose === "function") {
          o.geometry.dispose();
        }
      });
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
          const rig = KK.VehicleBuilder.buildVehicle(id, st, false, false);
          root = rig && rig.root ? rig.root : null;
        } else if (kind === "plane" && g && g.planes && g.planes._buildAircraftMesh) {
          const built = g.planes._buildAircraftMesh(id);
          root = built && built.mesh ? built.mesh : (built && built.root ? built.root : (built && built.isObject3D ? built : null));
        } else if (kind === "boat" && g && g.boats && g.boats._buildBoatMesh) {
          const built = g.boats._buildBoatMesh(id);
          root = built && built.mesh ? built.mesh : (built && built.root ? built.root : (built && built.isObject3D ? built : null));
        }
      } catch (e) {
        return null;
      }
      if (!root) return null;

      // Apply unified sleek blueprint silhouette material (skipping hidden/xray/helper meshes)
      root.traverse((o) => {
        if (!o) return;
        if (o.name === "xrayGroup" || (o.userData && (o.userData.xrayModId || o.userData.isXray))) {
          o.visible = false;
          return;
        }
        if (o.isMesh && o.visible) {
          // Hide muzzle flashes / flame cones / invisible hitboxes
          if (o.material && o.material.transparent && o.material.opacity < 0.08) {
            o.visible = false;
            return;
          }
          o.material = this._silMat;
        }
      });

      this._scene.add(root);
      root.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(root);
      if (box.isEmpty()) {
        this._scene.remove(root);
        this._disposeTemp(root);
        return null;
      }

      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      // Side profile view along +X looking at -X (vehicle faces +Z -> nose points RIGHT on card!)
      // Slight 8° elevation tilt for planes/ships so wings/decks read super clearly!
      const aspect = W / H;
      const lenZ = Math.max(1.2, size.z);
      const hY   = Math.max(0.8, size.y);
      const pad  = 1.16;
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
      cam.far    = Math.max(250, size.x * 4 + lenZ * 2 + 80);
      cam.updateProjectionMatrix();

      const camDist = Math.max(18, size.x * 2.0 + lenZ * 1.1);
      const elevOff = kind === "plane" ? camDist * 0.18 : (kind === "boat" ? camDist * 0.10 : camDist * 0.05);
      // Place camera at -X looking toward +X so +Z (nose of vehicle) points to the RIGHT
      cam.position.set(center.x - camDist, center.y + elevOff, center.z);
      cam.lookAt(center.x, center.y, center.z);

      this._renderer.render(this._scene, cam);
      const url = this._renderer.domElement.toDataURL("image/png");

      this._scene.remove(root);
      this._disposeTemp(root);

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
      const t0 = performance.now();
      let rendered = 0;
      while (this._queue.length > 0 && rendered < 2 && (performance.now() - t0) < 14) {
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
        rendered++;
      }
      if (this._queue.length > 0) {
        this._rafId = requestAnimationFrame(() => this._drain());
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
