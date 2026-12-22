// ============================================================================
// KRASNO-KAMENKA — STATE CONTAINERS & LIFECYCLE RESETS (KK.StateContainers)
// Provides clean, atomic reset helpers for turret, weapon, and sensor state
// when switching vehicles or respawning, preventing stale cross-mode leaks.
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};

  KK.StateContainers = {
    resetTurretAndWeaponState(game) {
      if (!game) return;
      game.turretFrozen = false;
      game._frozenWorldDir = null;
      game.btrTurretYaw = 0;
      game.p140RwsYaw = 0;
      game.p140RwsPitch = 0;
      game.btrAimPitch = 0;
      game.turretSlewErrorDeg = 0;
      game.fcsPitchClamped = "";
      game.btrFireCd = 0;
      game.btrFlashTimer = 0;
      game.t72CoaxCd = 0;
      game.t72CoaxFlash = 0;
      game.t72MainFlash = 0;
      game.t72BarrelRecoil = 0;
      game.shilkaFireCd = 0;
      game.shilkaFlashTimer = 0;
      game.gradFireCd = 0;
      game.gradFlashTimer = 0;
      game.gradSalvoLeft = 0;
      game.gradSalvoCd = 0;
      game.mouseFireHeld = false;
      game.coaxFireHeld = false;
      game._planeCannonHeld = false;
    },

    clearStaleSensorLocks(game, targetDomain = "ground") {
      if (!game) return;
      if (targetDomain !== "air" && targetDomain !== "shilka" && game.planes) {
        game.planes.lockedTargetId = null;
        game.planes.lockProgress = 0;
      }
      if (targetDomain !== "sea" && game.boats) {
        game.boats.lockedTargetId = null;
      }
    },

    resetOnVehicleSwitch(game, newVehicleId = "") {
      this.resetTurretAndWeaponState(game);
      const caps = KK.getVehicleCaps ? KK.getVehicleCaps(newVehicleId) : null;
      this.clearStaleSensorLocks(game, (caps && caps.hasAaRadar) ? "shilka" : "ground");
      if (game && game.events) {
        game.events.emit("vehicle:switched", { vehicleId: newVehicleId, caps });
      }
    }
  };
})();
