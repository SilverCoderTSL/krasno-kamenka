// ============================================================================
// KRASNO-KAMENKA — PLUG-AND-PLAY UPGRADE REGISTRY & STAT MODIFIER PIPELINE
// Register any new upgrade in ONE declarative call (`KK.UpgradeRegistry.register`)
// and it automatically:
//   1. Syncs into legacy KK.UPGRADES
//   2. Appears in the Garage Blueprint under its declared `slot`
//   3. Validates eligibility (`appliesTo`) & runs `onInstall` / `onStow` hooks
//   4. Contributes to unified physics, turret & armor stat modifiers!
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.UPGRADES = KK.UPGRADES || {};

  const _registry = new Map();

  function _defaultMods() {
    return {
      hpMult: 1.0,
      torqueMult: 1.0,
      brakeMult: 1.0,
      tractionMult: 1.0,
      intakeHeightAdd: 0.0,
      maxBoostPsi: 0,
      turretSlewMult: 1.0,
      reloadMult: 1.0,
      armorBonusMm: 0,
      impactDmgMult: 1.0,
      winchPullMult: 1.0,
      winchReachAdd: 0.0
    };
  }

  function _mergeStats(out, st) {
    if (!st) return;
    if (st.hpMult) out.hpMult *= st.hpMult;
    if (st.torqueMult) out.torqueMult *= st.torqueMult;
    if (st.brakeMult) out.brakeMult *= st.brakeMult;
    if (st.tractionMult) out.tractionMult *= st.tractionMult;
    if (st.intakeHeightAdd) out.intakeHeightAdd += st.intakeHeightAdd;
    if (st.maxBoostPsi && st.maxBoostPsi > out.maxBoostPsi) out.maxBoostPsi = st.maxBoostPsi;
    if (st.turretSlewMult) out.turretSlewMult *= st.turretSlewMult;
    if (st.reloadMult) out.reloadMult *= st.reloadMult;
    if (st.armorBonusMm) out.armorBonusMm += st.armorBonusMm;
    if (st.impactDmgMult) out.impactDmgMult *= st.impactDmgMult;
    if (st.winchPullMult) out.winchPullMult *= st.winchPullMult;
    if (st.winchReachAdd) out.winchReachAdd += st.winchReachAdd;
  }

  const UpgradeRegistry = {
    register(def) {
      if (!def || !def.id) return null;
      const existing = KK.UPGRADES[def.id] || {};
      const entry = Object.assign({
        slot: "addon_front",
        category: "utility",
        stowable: true,
        requiresRebuild: false,
        stats: null,
        appliesTo: null,
        onInstall: null,
        onStow: null,
        onRemount: null
      }, existing, def);

      _registry.set(entry.id, entry);
      // Keep legacy KK.UPGRADES synchronized for 100% backwards compatibility
      KK.UPGRADES[entry.id] = entry;
      return entry;
    },

    get(uid) {
      return _registry.get(uid) || KK.UPGRADES[uid] || null;
    },

    all() {
      return Array.from(_registry.values());
    },

    isActive(vState, uid) {
      if (!vState || !vState.upgrades || !vState.upgrades[uid]) return false;
      if (vState.stowedUpgrades && vState.stowedUpgrades[uid]) return false;
      return true;
    },

    canApplyTo(defOrId, specOrId, vState = null) {
      const def = typeof defOrId === "string" ? this.get(defOrId) : defOrId;
      if (!def) return { ok: false, reason: "Unknown upgrade." };
      const vid = typeof specOrId === "string" ? specOrId : (specOrId && specOrId.id);
      const spec = typeof specOrId === "object" ? specOrId : (KK.VEHICLES && KK.VEHICLES[vid]) || { id: vid };
      if (def.t72Only && vid !== "t72") return { ok: false, reason: "T-72B only." };
      if (def.pzkpfwOnly && vid !== "pzkpfw_140a4") return { ok: false, reason: "PzKpfw 140A4 only." };
      if (typeof def.appliesTo === "function") {
        const res = def.appliesTo(spec, vState);
        if (res === false) return { ok: false, reason: def.ineligibleMsg || "Not compatible with this vehicle." };
        if (typeof res === "string") return { ok: false, reason: res };
      }
      return { ok: true };
    },

    listIdsForSlot(vehicleId, slotId, vState = null) {
      const spec = (KK.VEHICLES && KK.VEHICLES[vehicleId]) || { id: vehicleId };
      const out = [];
      for (const def of _registry.values()) {
        if (def.slot !== slotId) continue;
        if (!this.canApplyTo(def, spec, vState).ok) continue;
        out.push(def.id);
      }
      return out;
    },

    /**
     * Aggregate declarative stat modifiers for all currently mounted (non-stowed)
     * upgrades on `vState`. Extra/custom upgrades registered via `register()` take
     * effect automatically in physics, turret slew, reload, and armor!
     */
    computeModifiers(vState, spec = null) {
      const mods = _defaultMods();
      if (!vState || !vState.upgrades) return mods;
      for (const [uid, owned] of Object.entries(vState.upgrades)) {
        if (!owned) continue;
        if (vState.stowedUpgrades && vState.stowedUpgrades[uid]) continue;
        const def = _registry.get(uid);
        if (!def || !def.stats) continue;
        const st = typeof def.stats === "function" ? def.stats(vState, spec) : def.stats;
        _mergeStats(mods, st);
      }
      return mods;
    }
  };

  // ==========================================================================
  // SEED ALL BUILT-IN UPGRADES WITH DECLARATIVE METADATA & LIFECYCLE HOOKS
  // ==========================================================================
  const SEED_DEFS = [
    {
      id: "turboKit", slot: "engine", category: "powertrain",
      stats: { maxBoostPsi: 24 },
      onInstall: (game, vs) => { if (vs.tuning && vs.tuning.boostPsi < 10) vs.tuning.boostPsi = 14; }
    },
    {
      id: "twinTurboKit", slot: "engine", category: "powertrain",
      stats: { maxBoostPsi: 30 },
      appliesTo: (spec, vs) => {
        if (!vs) return true;
        const curEng = KK.ENGINES && KK.ENGINES[vs.engineId];
        return (curEng && curEng.fuelType === "petrol") ? true : "Twin-Turbo Kit is for PETROL engines only!";
      },
      onInstall: (game, vs) => {
        vs.upgrades.turboKit = true;
        if (vs.tuning) vs.tuning.boostPsi = Math.max(20, vs.tuning.boostPsi || 0);
      }
    },
    {
      id: "mudTires", slot: "tires", category: "chassis",
      requiresRebuild: true,
      stats: { tractionMult: 1.0 } // mudTires traction is handled natively in tire model; keep 1.0 to avoid double-stacking
    },
    { id: "diffLocks", slot: "drivetrain", category: "drivetrain", stowable: false },
    { id: "hdSuspension", slot: "suspension", category: "chassis", stowable: false },
    { id: "driftAngleKit", slot: "suspension", category: "chassis", stowable: false, appliesTo: (spec) => !spec.isTracked },

    // Front Hardware Add-ons
    {
      id: "sturmKit", slot: "addon_front", category: "armor", pzkpfwOnly: true
    },
    {
      id: "eisenOverdrive", slot: "addon_front", category: "armor",
      name: "Eisenkoloss Siege Overpressure Package",
      price: 0,
      desc: "Bolts extra depleted-uranium NERA plates (+150mm RHA) & high-torque hydraulic turret drives (+22% slew speed) onto the Eisenkoloss!",
      appliesTo: (spec) => spec.id === "pzkpfw_140_2",
      stats: { armorBonusMm: 150, turretSlewMult: 1.22, hpMult: 1.12 }
    },
    {
      id: "mausModernArmor", slot: "addon_front", category: "armor",
      name: "Maus-M Composite Bunker-Plating & Overdrive",
      price: 0,
      desc: "Bolts extra Silver Directive composite skirts (+220mm RHA) & boosts Porsche-Directive hybrid traction motors (+25% torque & +25% turret traverse)!",
      appliesTo: (spec) => spec.id === "pzkpfw_maus_m",
      stats: { armorBonusMm: 220, turretSlewMult: 1.25, torqueMult: 1.25, hpMult: 1.18 }
    },
    {
      id: "tigerModernArmor", slot: "addon_front", category: "armor",
      name: "Tiger I-M NERA Flank Applique & Drive Boost",
      price: 0,
      desc: "Bolts extra Silver Directive NERA flank panels (+120mm RHA) & boosts hybrid torque (+18% HP & +20% turret slew)!",
      appliesTo: (spec) => spec.id === "pzkpfw_tiger_m",
      stats: { armorBonusMm: 120, turretSlewMult: 1.20, hpMult: 1.18 }
    },
    {
      id: "kingTigerModernArmor", slot: "addon_front", category: "armor",
      name: "Königstiger-M NERA Assault Package",
      price: 0,
      desc: "Bolts heavy composite flank armor (+160mm RHA) & high-torque electric turret drives (+22% slew & +18% HP)!",
      appliesTo: (spec) => spec.id === "pzkpfw_kingtiger_m",
      stats: { armorBonusMm: 160, turretSlewMult: 1.22, hpMult: 1.18 }
    },
    {
      id: "t72Kontakt5", slot: "addon_front", category: "armor", t72Only: true
    },
    {
      id: "t72EmpShield", slot: "addon_front", category: "electronics", t72Only: true
    },
    {
      id: "bullbar", slot: "addon_front", category: "armor",
      appliesTo: (spec) => !spec.isSchreckensfurst
    },
    {
      id: "hdWinch", slot: "addon_front", category: "utility"
    },

    // Roof / Turret Hardware Add-ons
    {
      id: "t72Snorkel", slot: "addon_roof", category: "utility", t72Only: true
    },
    {
      id: "t72AcousticJammer", slot: "addon_roof", category: "electronics", t72Only: true
    },
    {
      id: "t72SeismicFcs", slot: "addon_roof", category: "electronics", t72Only: true,
      onInstall: (game, vs) => {
        vs.t72ThermAmmo = 10;
        vs.t72ShellType = "therm";
      }
    },
    {
      id: "snorkel", slot: "addon_roof", category: "utility",
      appliesTo: (spec) => spec.id !== "t72" && !spec.isSchreckensfurst
    },
    {
      id: "ledLightbar", slot: "addon_roof", category: "utility"
    }
  ];

  for (let i = 0; i < SEED_DEFS.length; i++) {
    UpgradeRegistry.register(SEED_DEFS[i]);
  }
  // Register any additional keys already present on KK.UPGRADES
  for (const uid of Object.keys(KK.UPGRADES)) {
    if (!_registry.has(uid)) UpgradeRegistry.register(KK.UPGRADES[uid]);
  }

  KK.UpgradeRegistry = UpgradeRegistry;
})();
