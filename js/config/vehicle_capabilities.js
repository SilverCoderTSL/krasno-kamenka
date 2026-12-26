// ============================================================================
// KRASNO-KAMENKA — DATA-DRIVEN VEHICLE CAPABILITIES (KK.VehicleCapabilities)
// Replaces scattered hardcoded `vid === "t72" || vid === "pzkpfw_140a4"` checks
// across core gameplay loops with a single declarative capability lookup.
// Any new vehicle can either add an entry here or declare `spec.caps = { ... }`.
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};

  const DEFAULT_CAPS = {
    isArmored: false,
    isTank: false,
    isHeavyMbt: false,
    hasTurret: false,
    hasRws: false,
    hasStabilizer: false,
    hasAaRadar: false,
    hasMlrs: false,
    turretYawRate: 0.88,
    turretFrozenYawRate: 0.92,
    turretPitchRate: 0.65,
    turretFrozenPitchRate: 0.65,
    rwsYawRate: 2.18,
    rwsPitchRate: 1.36,
    minPitch: -0.14,
    maxPitch: 0.42,
    mainCaliberMm: 0,
    secondaryCaliberMm: 0
  };

  const PROFILES = {
    pzkpfw_140a4: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: true, hasStabilizer: true,
      turretYawRate: 0.70, turretFrozenYawRate: 0.95,
      turretPitchRate: 0.45, turretFrozenPitchRate: 0.65,
      minPitch: -0.18, maxPitch: 0.36,
      mainCaliberMm: 140, secondaryCaliberMm: 40
    },
    pzkpfw_140_2: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: true, hasStabilizer: true,
      isTwinBarrel: true, isQuadTrack: true,
      turretYawRate: 0.64, turretFrozenYawRate: 0.88,
      turretPitchRate: 0.44, turretFrozenPitchRate: 0.62,
      rwsYawRate: 2.85, rwsPitchRate: 1.85,
      minPitch: -0.18, maxPitch: 0.42,
      mainCaliberMm: 140, secondaryCaliberMm: 30
    },
    pzkpfw_maus_m: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: true, hasStabilizer: true,
      turretYawRate: 0.56, turretFrozenYawRate: 0.78,
      turretPitchRate: 0.40, turretFrozenPitchRate: 0.58,
      rwsYawRate: 2.65, rwsPitchRate: 1.75,
      minPitch: -0.14, maxPitch: 0.40,
      mainCaliberMm: 128, secondaryCaliberMm: 30
    },
    pzkpfw_tiger_m: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: true, hasStabilizer: true,
      turretYawRate: 0.76, turretFrozenYawRate: 0.96,
      turretPitchRate: 0.52, turretFrozenPitchRate: 0.72,
      rwsYawRate: 2.75, rwsPitchRate: 1.80,
      minPitch: -0.15, maxPitch: 0.42,
      mainCaliberMm: 88, secondaryCaliberMm: 30
    },
    pzkpfw_kingtiger_m: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: true, hasStabilizer: true,
      turretYawRate: 0.72, turretFrozenYawRate: 0.92,
      turretPitchRate: 0.48, turretFrozenPitchRate: 0.68,
      rwsYawRate: 2.75, rwsPitchRate: 1.80,
      minPitch: -0.16, maxPitch: 0.42,
      mainCaliberMm: 88, secondaryCaliberMm: 30
    },
    t72: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: true, hasStabilizer: true,
      turretYawRate: 0.42, turretFrozenYawRate: 0.62,
      turretPitchRate: 0.30, turretFrozenPitchRate: 0.45,
      minPitch: -0.10, maxPitch: 0.28,
      mainCaliberMm: 125, secondaryCaliberMm: 12.7
    },
    tm_sherman_fury: {
      isArmored: true, isTank: true, isHeavyMbt: false,
      hasTurret: true, hasRws: false, hasStabilizer: true,
      turretYawRate: 0.42, turretFrozenYawRate: 0.48,
      turretPitchRate: 0.34, turretFrozenPitchRate: 0.38,
      minPitch: -0.175, maxPitch: 0.436,
      mainCaliberMm: 76, secondaryCaliberMm: 12.7
    },
    tm_t34_85: {
      isArmored: true, isTank: true, isHeavyMbt: false,
      hasTurret: true, hasRws: false, hasStabilizer: false,
      turretYawRate: 0.44, turretFrozenYawRate: 0.48,
      turretPitchRate: 0.30, turretFrozenPitchRate: 0.34,
      minPitch: -0.087, maxPitch: 0.384,
      mainCaliberMm: 85, secondaryCaliberMm: 7.62
    },
    tm_panther_g: {
      isArmored: true, isTank: true, isHeavyMbt: false,
      hasTurret: true, hasRws: false, hasStabilizer: false,
      turretYawRate: 0.35, turretFrozenYawRate: 0.42,
      turretPitchRate: 0.28, turretFrozenPitchRate: 0.32,
      minPitch: -0.140, maxPitch: 0.314,
      mainCaliberMm: 75, secondaryCaliberMm: 7.92
    },
    tm_tiger_131: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: false, hasStabilizer: false,
      turretYawRate: 0.22, turretFrozenYawRate: 0.28,
      turretPitchRate: 0.24, turretFrozenPitchRate: 0.28,
      minPitch: -0.140, maxPitch: 0.262,
      mainCaliberMm: 88, secondaryCaliberMm: 7.92
    },
    tm_centurion_mk13: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: false, hasStabilizer: true,
      turretYawRate: 0.42, turretFrozenYawRate: 0.52,
      turretPitchRate: 0.32, turretFrozenPitchRate: 0.38,
      minPitch: -0.175, maxPitch: 0.349,
      mainCaliberMm: 105, secondaryCaliberMm: 12.7
    },
    tm_t55: {
      isArmored: true, isTank: true, isHeavyMbt: false,
      hasTurret: true, hasRws: true, hasStabilizer: true,
      turretYawRate: 0.45, turretFrozenYawRate: 0.54,
      turretPitchRate: 0.34, turretFrozenPitchRate: 0.40,
      rwsYawRate: 1.85, rwsPitchRate: 1.25,
      minPitch: -0.087, maxPitch: 0.314,
      mainCaliberMm: 100, secondaryCaliberMm: 12.7
    },
    tm_m48_patton: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: true, hasStabilizer: false,
      turretYawRate: 0.48, turretFrozenYawRate: 0.56,
      turretPitchRate: 0.34, turretFrozenPitchRate: 0.40,
      rwsYawRate: 1.85, rwsPitchRate: 1.25,
      minPitch: -0.157, maxPitch: 0.332,
      mainCaliberMm: 90, secondaryCaliberMm: 12.7
    },
    tm_chieftain_mk10: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: false, hasStabilizer: true,
      turretYawRate: 0.44, turretFrozenYawRate: 0.54,
      turretPitchRate: 0.34, turretFrozenPitchRate: 0.40,
      minPitch: -0.175, maxPitch: 0.349,
      mainCaliberMm: 120, secondaryCaliberMm: 7.62
    },
    tm_leopard_1a5: {
      isArmored: true, isTank: true, isHeavyMbt: false,
      hasTurret: true, hasRws: false, hasStabilizer: true,
      turretYawRate: 0.58, turretFrozenYawRate: 0.68,
      turretPitchRate: 0.42, turretFrozenPitchRate: 0.48,
      minPitch: -0.157, maxPitch: 0.349,
      mainCaliberMm: 105, secondaryCaliberMm: 7.62
    },
    tm_challenger_2: {
      isArmored: true, isTank: true, isHeavyMbt: true,
      hasTurret: true, hasRws: false, hasStabilizer: true,
      turretYawRate: 0.62, turretFrozenYawRate: 0.74,
      turretPitchRate: 0.44, turretFrozenPitchRate: 0.52,
      minPitch: -0.175, maxPitch: 0.349,
      mainCaliberMm: 120, secondaryCaliberMm: 7.62
    },
    harimau: {
      isArmored: true, isTank: true, isHeavyMbt: false,
      hasTurret: true, hasRws: true, hasStabilizer: true,
      turretYawRate: 0.88, turretFrozenYawRate: 0.92,
      turretPitchRate: 0.65, turretFrozenPitchRate: 0.65,
      minPitch: -0.175, maxPitch: 0.73,
      mainCaliberMm: 105, secondaryCaliberMm: 12.7
    },
    shilka: {
      isArmored: true, isTank: true,
      hasTurret: true, hasStabilizer: true, hasAaRadar: true,
      turretYawRate: 1.68, turretFrozenYawRate: 1.68,
      turretPitchRate: 1.38, turretFrozenPitchRate: 1.38,
      minPitch: -0.07, maxPitch: 1.48,
      mainCaliberMm: 23, secondaryCaliberMm: 0
    },
    bm21: {
      isArmored: false, isTank: false,
      hasTurret: true, hasMlrs: true,
      turretYawRate: 0.36, turretFrozenYawRate: 0.36,
      turretPitchRate: 0.45, turretFrozenPitchRate: 0.45,
      minPitch: 0.0, maxPitch: 0.96,
      mainCaliberMm: 122, secondaryCaliberMm: 0
    },
    btr80: {
      isArmored: true, hasTurret: true,
      turretYawRate: 0.88, turretFrozenYawRate: 0.92,
      turretPitchRate: 0.65, turretFrozenPitchRate: 0.65,
      minPitch: -0.10, maxPitch: 1.05,
      mainCaliberMm: 14.5, secondaryCaliberMm: 7.62
    },
    komodo_turret: {
      isArmored: true, hasTurret: true,
      turretYawRate: 0.88, turretFrozenYawRate: 0.92,
      turretPitchRate: 0.65, turretFrozenPitchRate: 0.65,
      minPitch: -0.14, maxPitch: 0.85,
      mainCaliberMm: 30, secondaryCaliberMm: 7.62
    },
    komodo_std: {
      isArmored: true, hasTurret: true,
      turretYawRate: 0.95, turretFrozenYawRate: 0.95,
      turretPitchRate: 0.72, turretFrozenPitchRate: 0.72,
      minPitch: -0.14, maxPitch: 0.78,
      mainCaliberMm: 12.7, secondaryCaliberMm: 0
    },
    komodo_recon: {
      isArmored: true, hasTurret: false
    }
  };

  KK.VehicleCapabilities = {
    DEFAULT_CAPS,
    PROFILES,
    register(vehicleId, caps) {
      if (!vehicleId || !caps) return;
      PROFILES[vehicleId] = Object.assign({}, PROFILES[vehicleId] || {}, caps);
    },
    get(specOrId) {
      const id = typeof specOrId === "string" ? specOrId : (specOrId && specOrId.id);
      const spec = typeof specOrId === "object" ? specOrId : null;
      const base = PROFILES[id] || {};
      const inline = (spec && spec.caps) ? spec.caps : {};
      const merged = Object.assign({}, DEFAULT_CAPS, base, inline);
      if (spec) {
        if (spec.isSchreckensfurst) { merged.isHeavyMbt = true; merged.isTank = true; merged.isArmored = true; }
        if (spec.isTracked) { merged.isTank = true; merged.isArmored = true; }
      }
      return merged;
    }
  };

  KK.getVehicleCaps = function (specOrId) {
    return KK.VehicleCapabilities.get(specOrId);
  };
})();
