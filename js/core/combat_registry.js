// ============================================================================
// KRASNO-KAMENKA — UNIFIED COMBAT & SENSOR REGISTRY (KK.CombatRegistry)
// Centralizes raycast hits, explosion splashes, and radar target queries across
// ground, air, sea, and structure domains so weapons and sensors never need to
// hardcode 10+ separate subsystem loops.
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};

  class CombatRegistry {
    constructor() {
      this._providers = new Map();
    }

    registerProvider(provider) {
      if (!provider || !provider.id) return false;
      const domains = Array.isArray(provider.domains) && provider.domains.length
        ? provider.domains
        : ["ground"];
      this._providers.set(provider.id, Object.assign({ domains }, provider));
      return true;
    }

    unregisterProvider(id) {
      return this._providers.delete(id);
    }

    clear() {
      this._providers.clear();
    }

    _matchesDomain(provider, domains) {
      if (!domains || domains.length === 0) return true;
      const pd = provider.domains || [];
      for (let i = 0; i < domains.length; i++) {
        if (pd.indexOf(domains[i]) !== -1) return true;
      }
      return false;
    }

    /**
     * Cast a projectile ray across all registered target providers matching opts.domains.
     * Returns the closest hit { providerId, t, x, y, z, hit } or null.
     */
    raycast(ox, oy, oz, dx, dy, dz, maxDist, opts = {}) {
      let bestT = maxDist;
      let best = null;
      const domains = opts.domains || null;
      const exclude = opts.excludeIds || null;
      for (const [id, prov] of this._providers) {
        if (exclude && exclude.indexOf(id) !== -1) continue;
        if (!prov.raycast || !this._matchesDomain(prov, domains)) continue;
        try {
          const res = prov.raycast(ox, oy, oz, dx, dy, dz, bestT, opts);
          if (res && typeof res.t === "number" && res.t >= 0 && res.t <= bestT) {
            bestT = res.t;
            best = {
              providerId: id,
              t: res.t,
              x: res.x !== undefined ? res.x : ox + dx * res.t,
              y: res.y !== undefined ? res.y : oy + dy * res.t,
              z: res.z !== undefined ? res.z : oz + dz * res.t,
              hit: res
            };
          }
        } catch (err) {
          if (typeof console !== "undefined" && console.warn) {
            console.warn(`[KK.CombatRegistry] raycast error in "${id}":`, err);
          }
        }
      }
      return best;
    }

    /**
     * Broadcast an explosion splash to all registered providers matching opts.domains.
     * Returns number of providers that reported at least one damaged entity.
     */
    applyExplosion(gx, gy, gz, radius, dmg, opts = {}) {
      let hitCount = 0;
      const domains = opts.domains || null;
      const exclude = opts.excludeIds || null;
      for (const [id, prov] of this._providers) {
        if (exclude && exclude.indexOf(id) !== -1) continue;
        if (!prov.applyExplosion || !this._matchesDomain(prov, domains)) continue;
        try {
          if (prov.applyExplosion(gx, gy, gz, radius, dmg, opts)) hitCount++;
        } catch (err) {
          if (typeof console !== "undefined" && console.warn) {
            console.warn(`[KK.CombatRegistry] applyExplosion error in "${id}":`, err);
          }
        }
      }
      return hitCount;
    }

    /**
     * Collect radar contacts from all registered providers within maxRange.
     * Each contact: { id, gx, gy, gz, vx, vy, vz, label, type, domain, dist, ref }
     */
    queryRadar(ox, oy, oz, maxRange = 4000, domains = null, opts = {}) {
      const results = [];
      const exclude = opts.excludeIds || null;
      for (const [id, prov] of this._providers) {
        if (exclude && exclude.indexOf(id) !== -1) continue;
        if (!prov.getRadarContacts || !this._matchesDomain(prov, domains)) continue;
        try {
          const list = prov.getRadarContacts(ox, oy, oz, maxRange, domains, opts);
          if (Array.isArray(list)) {
            for (let i = 0; i < list.length; i++) {
              const c = list[i];
              if (!c) continue;
              if (c.dist === undefined) {
                c.dist = Math.hypot((c.gx || 0) - ox, (c.gy || 0) - oy, (c.gz || 0) - oz);
              }
              if (c.dist <= maxRange) results.push(c);
            }
          }
        } catch (err) {
          if (typeof console !== "undefined" && console.warn) {
            console.warn(`[KK.CombatRegistry] queryRadar error in "${id}":`, err);
          }
        }
      }
      results.sort((a, b) => (a.dist || 0) - (b.dist || 0));
      return results;
    }
  }

  KK.CombatRegistryClass = CombatRegistry;
  KK.CombatRegistry = new CombatRegistry();
})();
