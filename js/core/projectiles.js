// ============================================================================
// UNIFIED PROJECTILE & ORDNANCE ARCHITECTURE (#7, #64, #90)
// Shared parent classes (BaseProjectile, BallisticShell, RocketProjectile,
// GuidedMissile) and shared 3D OrdnanceMeshFactory used across Tanks,
// Aircraft, MANPADS, AI Fortress, and Ghost Dreadnought Yamato.
// ============================================================================
(function () {
  window.KK = window.KK || {};

  // Shared cached geometries & materials for realistic ordnance models
  const _cache = {};
  function _getMat(key, factory) {
    if (!_cache[key]) _cache[key] = factory();
    return _cache[key];
  }

  class BaseProjectile {
    constructor(opts = {}) {
      this.id = opts.id || ("proj_" + Math.random().toString(36).slice(2, 9));
      this.kind = opts.kind || "ballistic"; // ballistic | rocket | missile | bullet
      this.shellType = opts.shellType || "he";
      this.caliberMm = opts.caliberMm || 30;
      this.damage = opts.damage || 50;
      this.splashRadius = opts.splashRadius || 0;
      this.gx = opts.gx || 0;
      this.gy = opts.gy || 0;
      this.gz = opts.gz || 0;
      this.ox = this.gx;
      this.oy = this.gy;
      this.oz = this.gz;
      this.vx = opts.vx || 0;
      this.vy = opts.vy || 0;
      this.vz = opts.vz || 0;
      this.gravity = opts.gravity !== undefined ? opts.gravity : 9.81;
      this.drag = opts.drag || 0;
      this.age = 0;
      this.life = opts.life || 8.0;
      this.isOwner = !!opts.isOwner;
      this.shooterPeerId = opts.shooterPeerId || null;
      this.mesh = opts.mesh || null;
      this.alive = true;
    }

    stepKinematics(dt) {
      const prevGx = this.gx, prevGy = this.gy, prevGz = this.gz;
      this.age += dt;
      this.life -= dt;
      if (this.drag > 0) {
        const damp = Math.max(0, 1 - this.drag * dt);
        this.vx *= damp; this.vy *= damp; this.vz *= damp;
      }
      this.vy -= this.gravity * dt;
      this.gx += this.vx * dt;
      this.gy += this.vy * dt;
      this.gz += this.vz * dt;
      return { prevGx, prevGy, prevGz };
    }

    syncMesh(world) {
      if (!this.mesh || !world) return;
      world.toLocal(this.gx, this.gy, this.gz, this.mesh.position);
      const spd = Math.hypot(this.vx, this.vy, this.vz);
      if (spd > 0.5) {
        if (!BaseProjectile._tmpTarget) BaseProjectile._tmpTarget = new THREE.Vector3();
        BaseProjectile._tmpTarget.set(
          this.mesh.position.x + this.vx,
          this.mesh.position.y + this.vy,
          this.mesh.position.z + this.vz
        );
        this.mesh.lookAt(BaseProjectile._tmpTarget);
      }
    }

    dispose(scene) {
      this.alive = false;
      if (this.mesh && scene) {
        scene.remove(this.mesh);
      }
    }

    static segHitsSphere(ax, ay, az, bx, by, bz, cx, cy, cz, r) {
      const dx = bx - ax, dy = by - ay, dz = bz - az;
      const len2 = dx * dx + dy * dy + dz * dz;
      let t = 0;
      if (len2 > 1e-8) {
        t = ((cx - ax) * dx + (cy - ay) * dy + (cz - az) * dz) / len2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
      }
      const px = ax + dx * t, py = ay + dy * t, pz = az + dz * t;
      const d2 = (px - cx) * (px - cx) + (py - cy) * (py - cy) + (pz - cz) * (pz - cz);
      return d2 <= r * r ? { x: px, y: py, z: pz, t } : null;
    }
  }

  class BallisticShell extends BaseProjectile {
    constructor(opts = {}) {
      super(Object.assign({ kind: "ballistic", gravity: 24.0 }, opts));
    }
  }

  class RocketProjectile extends BaseProjectile {
    constructor(opts = {}) {
      super(Object.assign({ kind: "rocket", gravity: 9.2 }, opts));
      this.isRpg = !!opts.isRpg;
    }
  }

  class GuidedMissile extends BaseProjectile {
    constructor(opts = {}) {
      super(Object.assign({ kind: "missile", gravity: 0 }, opts));
      this.target = opts.target || null;
      this.maxSpd = opts.maxSpd || 475;
      this.turnRate = opts.turnRate || 3.4;
    }
  }

  // Shared 3D Ordnance Mesh Factory (ogive warheads + copper driving bands + hot tracer base)
  const OrdnanceMeshFactory = {
    createShellMesh(caliberMm = 125, opts = {}) {
      const grp = new THREE.Group();
      const scale = opts.scale || Math.max(0.25, Math.min(3.2, caliberMm / 155));
      const bodyColor = opts.bodyColor !== undefined ? opts.bodyColor : (caliberMm >= 300 ? 0x2a313a : 0x3b4238);
      const tracerColor = opts.tracerColor !== undefined ? opts.tracerColor : 0xffb703;
      const bandColor = opts.bandColor !== undefined ? opts.bandColor : 0xb87333;

      const matBody = _getMat("shell_body_" + bodyColor, () =>
        new THREE.MeshStandardMaterial({ color: bodyColor, metalness: 0.78, roughness: 0.34 })
      );
      const matBand = _getMat("shell_band_" + bandColor, () =>
        new THREE.MeshStandardMaterial({ color: bandColor, metalness: 0.85, roughness: 0.28 })
      );
      const matTracer = _getMat("shell_tracer_" + tracerColor, () =>
        new THREE.MeshBasicMaterial({ color: tracerColor })
      );

      // Cylindrical body along +Z
      const bodyGeo = _getMat("geo_shell_body", () => {
        const g = new THREE.CylinderGeometry(0.18, 0.19, 0.95, 10);
        g.rotateX(Math.PI * 0.5);
        return g;
      });
      const body = new THREE.Mesh(bodyGeo, matBody);
      grp.add(body);

      // Pointed ogive nose cone
      const noseGeo = _getMat("geo_shell_nose", () => {
        const g = new THREE.ConeGeometry(0.18, 0.62, 10);
        g.rotateX(Math.PI * 0.5);
        return g;
      });
      const nose = new THREE.Mesh(noseGeo, matBody);
      nose.position.z = 0.78;
      grp.add(nose);

      // Copper driving band
      const bandGeo = _getMat("geo_shell_band", () => {
        const g = new THREE.CylinderGeometry(0.205, 0.205, 0.12, 10);
        g.rotateX(Math.PI * 0.5);
        return g;
      });
      const band = new THREE.Mesh(bandGeo, matBand);
      band.position.z = -0.32;
      grp.add(band);

      // Glowing tracer tail + streak
      const tracerGeo = _getMat("geo_shell_tracer", () => new THREE.SphereGeometry(0.19, 8, 6));
      const tracer = new THREE.Mesh(tracerGeo, matTracer);
      tracer.position.z = -0.52;
      grp.add(tracer);

      const streakGeo = _getMat("geo_shell_streak", () => {
        const g = new THREE.ConeGeometry(0.15, 1.35, 6);
        g.rotateX(-Math.PI * 0.5);
        return g;
      });
      const streak = new THREE.Mesh(streakGeo, matTracer);
      streak.position.z = -1.22;
      grp.add(streak);

      grp.scale.setScalar(scale);
      return grp;
    }
  };

  KK.BaseProjectile = BaseProjectile;
  KK.BallisticShell = BallisticShell;
  KK.RocketProjectile = RocketProjectile;
  KK.GuidedMissile = GuidedMissile;
  KK.OrdnanceMeshFactory = OrdnanceMeshFactory;
})();
