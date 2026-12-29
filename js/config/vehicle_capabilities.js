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
    isApc: false,
    isTank: false,
    isHeavyMbt: false,
    isSuperHeavy: false,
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
      hasTurret: true, hasRws: true, hasStabilizer: true,
      turretYawRate: 0.42, turretFrozenYawRate: 0.52,
      turretPitchRate: 0.32, turretFrozenPitchRate: 0.38,
      rwsYawRate: 1.85, rwsPitchRate: 1.25,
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
      isArmored: true, isTank: true, isAaVehicle: true,
      hasTurret: true, hasStabilizer: true, hasAaRadar: true,
      hasAaCannon: true, aaCannonCal: 23, aaCannonAmmoMax: 800, aaFireCd: 0.085, aaBarrels: 4, aaRange: 1650, aaV0: 980, aaAirDmg: 24, aaGndDmg: 52, aaLabel: "ZSU-23-4M4 SHILKA", aaGunLabel: "QUAD-23mm",
      hasSamLauncher: true, samAmmoMax: 4, samRange: 4200, samSpeed: 215, samFireCd: 0.85, samName: "IGLA SAM",
      turretYawRate: 1.68, turretFrozenYawRate: 1.68,
      turretPitchRate: 1.38, turretFrozenPitchRate: 1.38,
      minPitch: -0.07, maxPitch: 1.48,
      mainCaliberMm: 23, secondaryCaliberMm: 0
    },
    hilux_aa: {
      isArmored: false, isTank: false, isAaVehicle: true,
      hasTurret: true, hasStabilizer: false, hasAaRadar: false,
      hasAaCannon: true, aaCannonCal: 14.5, aaCannonAmmoMax: 500, aaFireCd: 0.105, aaBarrels: 2, aaRange: 1350, aaV0: 940, aaAirDmg: 17, aaGndDmg: 32, aaLabel: "TAURUS ZPU-2", aaGunLabel: "TWIN-14.5mm AA",
      hasSamLauncher: false,
      turretYawRate: 2.15, turretFrozenYawRate: 2.15,
      turretPitchRate: 1.65, turretFrozenPitchRate: 1.65,
      minPitch: -0.10, maxPitch: 1.48,
      mainCaliberMm: 14.5, secondaryCaliberMm: 0
    },
    hilux_sam: {
      isArmored: false, isTank: false, isAaVehicle: true,
      hasTurret: true, hasStabilizer: false, hasAaRadar: false, hasOpticalLock: true,
      hasAaCannon: false,
      hasSamLauncher: true, samAmmoMax: 4, samRange: 3400, samSpeed: 205, samFireCd: 0.95, samName: "STRELA-2M SAM", aaLabel: "TAURUS SAM-TECH",
      turretYawRate: 1.85, turretFrozenYawRate: 1.85,
      turretPitchRate: 1.45, turretFrozenPitchRate: 1.45,
      minPitch: -0.05, maxPitch: 1.35,
      mainCaliberMm: 72, secondaryCaliberMm: 0
    },
    megacruiser_sam: {
      isArmored: false, isTank: false, isAaVehicle: true,
      hasTurret: true, hasStabilizer: true, hasAaRadar: false, hasOpticalLock: true,
      hasAaCannon: false,
      hasSamLauncher: true, samAmmoMax: 8, samRange: 5200, samSpeed: 255, samFireCd: 0.72, samName: "TYPE-91 KIN-SAM", aaLabel: "MAMMOTH TYPE-93",
      turretYawRate: 2.10, turretFrozenYawRate: 2.10,
      turretPitchRate: 1.65, turretFrozenPitchRate: 1.65,
      minPitch: -0.08, maxPitch: 1.40,
      mainCaliberMm: 80, secondaryCaliberMm: 0
    },
    tm_m42_duster: {
      isArmored: true, isTank: true, isAaVehicle: true,
      hasTurret: true, hasStabilizer: false, hasAaRadar: false,
      hasAaCannon: true, aaCannonCal: 40, aaCannonAmmoMax: 240, aaFireCd: 0.24, aaBarrels: 2, aaRange: 1750, aaV0: 880, aaAirDmg: 58, aaGndDmg: 72, aaLabel: "M42 DUSTER", aaGunLabel: "TWIN-40mm BOFORS",
      hasSamLauncher: false,
      turretYawRate: 1.15, turretFrozenYawRate: 1.15,
      turretPitchRate: 0.92, turretFrozenPitchRate: 0.92,
      minPitch: -0.05, maxPitch: 1.48,
      mainCaliberMm: 40, secondaryCaliberMm: 0
    },
    pantsir_dev: {
      isArmored: true, isTank: false, isAaVehicle: true, hasCiwsDefense: true,
      hasTurret: true, hasStabilizer: true, hasAaRadar: true,
      hasAaCannon: true, aaCannonCal: 30, aaCannonAmmoMax: 2000, aaFireCd: 0.055, aaBarrels: 4, aaRange: 3200, aaV0: 1120, aaAirDmg: 36, aaGndDmg: 78, aaLabel: "PANTSIR-S1M AEGIS", aaGunLabel: "QUAD-30mm 2A38M",
      hasSamLauncher: true, samAmmoMax: 12, samRange: 7800, samSpeed: 310, samFireCd: 0.48, samName: "57E6M HYPER-SAM",
      turretYawRate: 4.5, turretFrozenYawRate: 4.5,
      turretPitchRate: 3.6, turretFrozenPitchRate: 3.6,
      minPitch: -0.10, maxPitch: 1.48,
      mainCaliberMm: 30, secondaryCaliberMm: 0
    },
    p1000_ratte: {
      isArmored: true, isTank: true, isHeavyMbt: true, isRatte: true, hasAutoFlak: true,
      hasTurret: true, hasRws: true, hasStabilizer: true,
      turretYawRate: 0.42, turretFrozenYawRate: 0.50,
      turretPitchRate: 0.34, turretFrozenPitchRate: 0.40,
      rwsYawRate: 1.15, rwsPitchRate: 0.85,
      minPitch: -0.14, maxPitch: 0.52,
      mainCaliberMm: 280, secondaryCaliberMm: 128
    },
    bm21: {
      isArmored: false, isTank: false,
      hasTurret: true, hasMlrs: true,
      turretYawRate: 0.36, turretFrozenYawRate: 0.36,
      turretPitchRate: 0.45, turretFrozenPitchRate: 0.45,
      minPitch: 0.0, maxPitch: 0.96,
      mainCaliberMm: 122, secondaryCaliberMm: 0
    },
    spg_koalitsiya: {
      isArmored: true, isTank: true, isSpg: true,
      hasTurret: true, hasRws: true, hasStabilizer: false,
      turretYawRate: 0.52, turretFrozenYawRate: 0.56,
      turretPitchRate: 0.48, turretFrozenPitchRate: 0.48,
      rwsYawRate: 2.15, rwsPitchRate: 1.35,
      minPitch: -0.08, maxPitch: 1.22,
      mainCaliberMm: 152, secondaryCaliberMm: 12.7
    },
    tos1a: {
      isArmored: true, isTank: true,
      hasTurret: true, hasMlrs: true,
      turretYawRate: 0.44, turretFrozenYawRate: 0.44,
      turretPitchRate: 0.48, turretFrozenPitchRate: 0.48,
      minPitch: 0.0, maxPitch: 0.96,
      mainCaliberMm: 220, secondaryCaliberMm: 0
    },
    btr80: {
      isArmored: true, isApc: true, hasTurret: true,
      turretYawRate: 0.88, turretFrozenYawRate: 0.92,
      turretPitchRate: 0.65, turretFrozenPitchRate: 0.65,
      minPitch: -0.10, maxPitch: 1.05,
      mainCaliberMm: 14.5, secondaryCaliberMm: 7.62
    },
    komodo_turret: {
      isArmored: true, isApc: true, hasTurret: true,
      turretYawRate: 0.88, turretFrozenYawRate: 0.92,
      turretPitchRate: 0.65, turretFrozenPitchRate: 0.65,
      minPitch: -0.14, maxPitch: 0.85,
      mainCaliberMm: 30, secondaryCaliberMm: 7.62
    },
    komodo_std: {
      isArmored: true, isApc: true, hasTurret: true,
      turretYawRate: 0.95, turretFrozenYawRate: 0.95,
      turretPitchRate: 0.72, turretFrozenPitchRate: 0.72,
      minPitch: -0.14, maxPitch: 0.78,
      mainCaliberMm: 12.7, secondaryCaliberMm: 0
    },
    komodo_recon: {
      isArmored: true, isApc: true, hasTurret: false
    },
    humvee_turret: {
      isArmored: true, isApc: true, hasTurret: true,
      turretYawRate: 1.05, turretFrozenYawRate: 1.05,
      turretPitchRate: 0.78, turretFrozenPitchRate: 0.78,
      minPitch: -0.14, maxPitch: 0.78,
      mainCaliberMm: 12.7, secondaryCaliberMm: 0
    },
    humvee_recon: {
      isArmored: true, isApc: true, hasTurret: false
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
        if (spec.isSchreckensfurst) { merged.isSuperHeavy = true; merged.isHeavyMbt = true; merged.isTank = true; merged.isArmored = true; }
        if (spec.isTracked) { merged.isTank = true; merged.isArmored = true; }
      }
      return merged;
    }
  };

  KK.getVehicleCaps = function (specOrId) {
    return KK.VehicleCapabilities.get(specOrId);
  };
  KK.getVehicleCapabilities = KK.getVehicleCaps;

  // Shared single-point hull HP damage helper so systems don't scatter raw `vs.health.body` mutations
  KK.applyVehicleBodyDamage = function (vehicle, amount, minFloor = 0) {
    if (!vehicle || !vehicle.vState || !vehicle.vState.health) return 0;
    const hlth = vehicle.vState.health;
    const prev = (typeof hlth.body === "number") ? hlth.body : 100;
    const next = Math.max(minFloor, prev - Math.max(0, Number(amount) || 0));
    hlth.body = next;
    return prev - next;
  };
})();
