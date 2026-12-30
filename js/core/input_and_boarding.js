// ============================================================================
// KRASNO-KAMENKA — INPUT BINDINGS, ON-FOOT, BOARDING, WINCH & CARGO
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  _bindInputs() {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
    // #3 Block browser default context menu & text-selection popups globally outside text inputs so emoting/clicking never breaks mouse lock!
    const isEditableEl = (t) => !!(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable));
    document.addEventListener("contextmenu", (e) => {
      if (!isEditableEl(e.target)) { e.preventDefault(); }
    }, { capture: true });
    document.addEventListener("selectstart", (e) => {
      if (!isEditableEl(e.target)) { e.preventDefault(); }
    });
    document.addEventListener("dragstart", (e) => {
      if (!isEditableEl(e.target)) { e.preventDefault(); }
    });
    this.canvas.addEventListener("dblclick", (e) => {
      if (this.ui.activeModal || (this.startMenu && this.startMenu.isOpen)) return;
      if (this.planes && this.planes.activePlane) return;
      if (this.footAiming || this.mouseAimHeld || (this.onFoot && this.equippedWeaponId)) return;
      this.camOrbitYaw = 0;
      this.camOrbitPitch = 0;
      this.camZoom = 1.0;
    });
    this.canvas.addEventListener("mousedown", (e) => {
      this.audio.init();
      if (this.ui.activeModal || (this.startMenu && this.startMenu.isOpen) || this.playerDead) return;
      const vid = this.vehicle ? this.vehicle.vState.vehicleId : "";
      const inGroundVeh = !this.onFoot && !this.ridingWithPeerId && !(this.planes && this.planes.activePlane) && !(this.boats && this.boats.activeBoat);
      const isP140 = (inGroundVeh && !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst));
      const isTm = (inGroundVeh && !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isTonkMuseum));
      const isT72 = (inGroundVeh && (vid === "t72" || vid === "harimau" || vid === "spg_koalitsiya" || isP140 || isTm));
      const isBm21 = (inGroundVeh && (vid === "bm21" || vid === "tos1a"));
      const _aaCapM = KK.getVehicleCapabilities ? KK.getVehicleCapabilities(vid) : null;
      const isShilka = (inGroundVeh && (vid === "shilka" || !!(_aaCapM && _aaCapM.isAaVehicle)));
      const isArmedBtr = (inGroundVeh && (vid === "komodo_turret" || vid === "komodo_std" || vid === "humvee_turret" || (vid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)));
      const isArmed = isT72 || isBm21 || isShilka || isArmedBtr;

      const requestLock = () => {
        if (!this.pointerLocked && this.canvas.requestPointerLock) {
          try { const pl = this.canvas.requestPointerLock(); if (pl && typeof pl.catch === "function") pl.catch(() => {}); } catch (err) {}
        }
      };

      if (e.button === 0) {
        // UNIVERSAL MOUSE LOCK IN PLANES: Clicking LMB locks pointer for effortless 360° orbit / cockpit head-look!
        if (this.planes && this.planes.activePlane) {
          requestLock();
          const apL = this.planes.activePlane;
          if (apL.spec.military) {
            const wmL = apL.weaponMode || "CANNON";
            if (wmL === "CANNON" || wmL === "BOMB") this._planeCannonHeld = true;
            this.planes.fireSelectedWeapon(apL, this);
          } else {
            this.isDraggingMouse = true;
          }
          return;
        }
        // UNIVERSAL MOUSE LOCK IN BOATS: Clicking LMB locks pointer; armed vessels fire deck guns!
        if (this.boats && this.boats.activeBoat) {
          requestLock();
          const abL = this.boats.activeBoat;
          if (abL.spec && abL.spec.armed) {
            this.mouseFireHeld = true;
            const aimDir = new THREE.Vector3();
            this.camera.getWorldDirection(aimDir);
            this.boats.fireBoatWeapon(abL, aimDir, this);
          } else {
            this.isDraggingMouse = true;
          }
          return;
        }
        // UNIVERSAL MOUSE LOCK ON FOOT (OUTSIDE CAR, UNARMED, ARMED & PARACHUTING!):
        if (this.onFoot && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
          if (this._radialWheelOpen) {
            this.closeRadialEmoteWheel();
            requestLock();
            return;
          }
          requestLock();
          if (this.playerParachute && this.playerParachute.active) {
            this.isDraggingMouse = true;
            return;
          }
          if (this.equippedWeaponId) {
            const wDef = KK.WEAPONS && KK.WEAPONS[this.equippedWeaponId];
            if (wDef && wDef.auto) this.footFireHeld = true;
            this.fireEquippedWeapon();
            return;
          }
          this.isDraggingMouse = true;
          return;
        }
        if (this.armorViewerActive) {
          if (this.simulateProtectionShot && this.simulateProtectionShot()) return;
          if (!this.pointerLocked) this.isDraggingMouse = true;
          return;
        }
        if (this.artilleryDrone && this.artilleryDrone.active) {
          if (!this.pointerLocked && this.canvas.requestPointerLock) requestLock();
          this.artilleryDrone.fireArtilleryAtMark(this);
          return;
        }
        if (!this.pointerLocked && this.canvas.requestPointerLock) {
          requestLock();
          if (!isArmed) this.isDraggingMouse = true;
          return;
        }
        if (this.vehicle && this.vehicle.vState && this.vehicle.vState.vehicleId === "spg_koalitsiya" && this.indirectFire) {
          this.indirectFire.fireSpgIndirect(this);
        } else if (isT72) {
          this.fireT72MainCannon();
        } else if (isBm21 || (this.vehicle && this.vehicle.vState && this.vehicle.vState.vehicleId === "tos1a")) {
          this.mouseFireHeld = true;
          this.triggerBm21Fire();
        } else if (isShilka) {
          this.mouseFireHeld = true;
          this.fireShilka23mm();
        } else if (isArmedBtr) {
          this.mouseFireHeld = true;
          this.fireBtrTurret();
        } else {
          this.isDraggingMouse = true;
        }
      } else if (e.button === 1) {
        e.preventDefault();
        if (this.planes && this.planes.activePlane) {
          const apM = this.planes.activePlane;
          if (apM.spec.military) {
            const wmM = apM.weaponMode || "CANNON";
            if (wmM === "CANNON" || wmM === "BOMB") this._planeCannonHeld = true;
            this.planes.fireSelectedWeapon(apM, this);
          }
          return;
        }
        if (isArmed) this.toggleTurretFreeze();
      } else if (e.button === 2) {
        if (this.planes && this.planes.activePlane) {
          return;
        }
        // BOAT MODE RMB: Toggles War Thunder Naval Director Binoculars on armed ships & locks pointer!
        if (this.boats && this.boats.activeBoat) {
          e.preventDefault();
          if (this.boats.activeBoat.spec && this.boats.activeBoat.spec.armed) {
            this.navalSightOn = !this.navalSightOn;
            if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
          }
          requestLock();
          this.isDraggingMouse = true;
          return;
        }
        // ON-FOOT RIGHT-CLICK:
        // - Armed: toggles Aim Down Sights (ADS) & locks pointer!
        // - Unarmed: opens / toggles Radial Emote Wheel (exiting pointer lock cleanly so you can click emotes)!
        if (this.onFoot && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
          if (this.playerParachute && this.playerParachute.active) {
            requestLock();
            this.isDraggingMouse = true;
            return;
          }
          if (this.equippedWeaponId) {
            e.preventDefault();
            const nowAim = performance.now();
            if (nowAim - (this._lastRmbAimToggleMs || 0) < 160) return;
            this._lastRmbAimToggleMs = nowAim;
            this.footAiming = !this.footAiming;
            if (this.footAiming) requestLock();
            if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
            return;
          }
          if (this._radialWheelOpen) {
            this.closeRadialEmoteWheel();
            requestLock();
            return;
          }
          this.openRadialEmoteWheel(e.clientX, e.clientY);
          return;
        }
        // DRONE VIEW RMB: Drop 3D Laser Target Mark on ground & auto-slew artillery turret!
        if (this.artilleryDrone && this.artilleryDrone.active) {
          e.preventDefault();
          this.artilleryDrone.markFromCrosshair(this);
          requestLock();
          return;
        }
        if (isArmed) {
          e.preventDefault();
          const nowAimT = performance.now();
          if (nowAimT - (this._lastRmbAimToggleMs || 0) < 160) return;
          this._lastRmbAimToggleMs = nowAimT;
          this.mouseAimHeld = !this.mouseAimHeld;
          if (this.mouseAimHeld) {
            if (this.fcsLaserOn && this.camera) {
              const cd = this._tmpCamDir;
              this.camera.getWorldDirection(cd);
              this.fcsWorldYaw = Math.atan2(cd.x, cd.z);
              this.fcsWorldPitch = Math.max(-0.75, Math.min(0.95, Math.asin(Math.max(-0.98, Math.min(0.98, cd.y)))));
            }
            requestLock();
          }
        } else {
          requestLock();
          this.isDraggingMouse = true;
        }
      }
    });
    document.addEventListener("pointerlockchange", () => {
      this.pointerLocked = (document.pointerLockElement === this.canvas);
      if (!this.pointerLocked) { this.mouseFireHeld = false; this.mouseAimHeld = false; this.navalSightOn = false; this.coaxFireHeld = false; this.footFireHeld = false; this.footAiming = false; }
      const ret = document.getElementById("aim-reticle");
      if (ret) {
        const inPlaneOrBoat = !!(this.ridingPlanePeerId || (this.planes && this.planes.activePlane) || (this.boats && this.boats.activeBoat));
        const showRet = !inPlaneOrBoat && (this.footAiming || (this.pointerLocked && (!this.onFoot || !!this.equippedWeaponId)));
        ret.classList.toggle("hidden", !showRet);
      }
    });
    window.addEventListener("mouseup", (e) => {
      if (e.button === 0 || e.button === 1) { this.mouseFireHeld = false; this._planeCannonHeld = false; this.footFireHeld = false; }
      this.isDraggingMouse = false;
    });
    window.addEventListener("blur", () => { this.mouseFireHeld = false; this._planeCannonHeld = false; this.mouseAimHeld = false; this.navalSightOn = false; this.coaxFireHeld = false; this.footFireHeld = false; this.footAiming = false; this.isDraggingMouse = false; });
    this.canvas.addEventListener("wheel", (e) => {
      if (this.ui.activeModal || (this.startMenu && this.startMenu.isOpen)) return;
      if (this.artilleryDrone && this.artilleryDrone.active) {
        e.preventDefault();
        this.artilleryDrone.cycleZoom(e.deltaY, this);
        return;
      }
      const inPlane = !!(this.planes && this.planes.activePlane);
      if (inPlane) {
        e.preventDefault();
        this.camZoom = Math.max(0.55, Math.min(2.40, this.camZoom * (e.deltaY > 0 ? 1.12 : 0.89)));
        return;
      }
      if (this.boats && this.boats.activeBoat && this.navalSightOn) {
        e.preventDefault();
        if (this.navalZoomIdx === undefined) this.navalZoomIdx = 1;
        this.navalZoomIdx = Math.max(0, Math.min(2, this.navalZoomIdx + (e.deltaY < 0 ? 1 : -1)));
        if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
        return;
      }
      if (this.mouseAimHeld) {
        e.preventDefault();
        if (this.gunnerZoomIdx === undefined) this.gunnerZoomIdx = 1;
        this.gunnerZoomIdx = Math.max(0, Math.min(3, this.gunnerZoomIdx + (e.deltaY < 0 ? 1 : -1)));
        if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
        return;
      }
      if (this.camMode === 3 && !this.onFoot && !this.ridingWithPeerId) return;
      e.preventDefault();
      this.camZoom = Math.max(0.55, Math.min(2.25, this.camZoom * (e.deltaY > 0 ? 1.12 : 0.89)));
    }, { passive: false });
    window.addEventListener("mousemove", (e) => {
      if (this.ui.activeModal || (this.startMenu && this.startMenu.isOpen)) return;
      if (this.artilleryDrone && this.artilleryDrone.active) {
        if (this.pointerLocked || this.isDraggingMouse) {
          this.artilleryDrone.handleMouseMove(e.movementX, e.movementY);
        }
        return;
      }
      const inPlane = !!(this.ridingPlanePeerId || (this.planes && this.planes.activePlane));
      const armedOnFoot = !!(this.onFoot && this.equippedWeaponId && !this._radialWheelOpen && !this.ridingWithPeerId && !this.ridingPlanePeerId && !(this.playerParachute && this.playerParachute.active));
      // In Mode 2 Mouse-Aim without pointer lock, free cursor steers the aircraft instead of spinning the chase camera
      const inMouseFlightFree = !!(this.planes && this.planes.activePlane && this.planeControlMode === 2 && !this.pointerLocked && !this.isDraggingMouse);
      if (inMouseFlightFree) return;
      // In planes OR holding a firearm on foot, moving the mouse freely aims/pitches up & down even without dragging!
      if (!inPlane && !armedOnFoot && !this.pointerLocked && !this.isDraggingMouse && !this.mouseAimHeld) return;
      const sens = this.mouseAimHeld ? 0.55 : ((inPlane || armedOnFoot) && !this.pointerLocked && !this.isDraggingMouse ? 0.72 : 1.0);
      this.camOrbitYaw -= e.movementX * 0.0048 * sens;
      if (this.mouseAimHeld) {
        if (this.fcsLaserOn) {
          this.fcsWorldYaw -= e.movementX * 0.0048 * sens;
          this.fcsWorldPitch = Math.max(-0.75, Math.min(0.95, this.fcsWorldPitch - e.movementY * 0.0036 * sens));
        } else {
          const mvId = this.vehicle ? this.vehicle.vState.vehicleId : "";
          const isModTank = (mvId === "harimau" || !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst));
          const isT72Lim = (mvId === "t72");
          const minEl = isModTank ? -0.175 : (isT72Lim ? -0.12 : -0.14);
          const maxEl = (mvId === "shilka") ? 1.48 : (mvId === "bm21" ? 0.78 : (isModTank ? 0.38 : (isT72Lim ? 0.35 : 0.55)));
          this.btrAimPitch = Math.max(minEl, Math.min(maxEl, this.btrAimPitch - e.movementY * 0.0036 * sens));
        }
      } else {
        const minP = inPlane ? -1.25 : (armedOnFoot ? -1.10 : -0.85);
        const maxP = inPlane ?  1.32 : (armedOnFoot ?  1.05 :  1.05);
        this.camOrbitPitch = Math.max(minP, Math.min(maxP, this.camOrbitPitch + e.movementY * 0.0042 * sens));
      }
    });

    window.addEventListener("mousemove", (e) => {
      this._armorMousePx.x = e.clientX;
      this._armorMousePx.y = e.clientY;
      this._armorMouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      this._armorMouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this._mouseNdcX = this._armorMouseNdc.x;
      this._mouseNdcY = (e.clientY / window.innerHeight) * 2 - 1;
    });
    window.addEventListener("keydown", (e) => {
      if (this.inputRouter && !(this.startMenu && this.startMenu.isOpen) && this.inputRouter.dispatch(e, this)) return;
      if (e.code === "Semicolon" && !this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen)) {
        e.preventDefault();
        if (this.planes && this.planes.activePlane) {
          this.planes.toggleArmorViewer(this.planes.activePlane, this);
          return;
        }
        if (this.progression) this.progression.unlock("armor_inspector");
        this.toggleArmorViewer(); return;
      }
      if (e.code === "Comma" && !this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen)) {
        if (this.planes && this.planes.activePlane) {
          e.preventDefault();
          this.planes.toggleAerobaticSmoke(this.planes.activePlane, this);
          return;
        }
      }
      if (e.code === "Backquote" && !this.ui.activeModal && !(this.startMenu && this.startMenu.isOpen)) {
        e.preventDefault(); this.toggleFcsLaser(); return;
      }
      if (e.code === "Enter") {
        const ae = document.activeElement;
        const isTyping = ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA");
        const tb = document.getElementById("tutorial-box");
        if (!isTyping && tb && !tb.classList.contains("hidden")) { e.preventDefault(); this.advanceTutorialDialog(); return; }
      }
      this.audio.init();
      if (this.startMenu && this.startMenu.isOpen) return;
      if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA")) return;
      const code = e.code; this.keys[code] = true;
      if (code === "Tab" || code === "AltLeft" || code === "AltRight") e.preventDefault();
      if (code === "Enter") {
        if (document.pointerLockElement && document.exitPointerLock) { try { document.exitPointerLock(); } catch (err) {} }
        const ci = document.getElementById("chat-input");
        if (ci) { ci.focus(); e.preventDefault(); }
        return;
      }
      if (code === "Escape") {
        if (this.timedWork) { this.timedWork = null; this.ui.toast("Repair / work cancelled.", true); return; }
        if (this.ui.activeModal) { this.ui.closeModal(); return; }
        if (this.photoMode) { this.togglePhotoMode(); return; }
        return;
      }
      if (this.ui.activeModal) { if (code === "KeyE" && this.ui.activeModal === "inventory") this.ui.closeModal(); else if (code === "KeyM" && this.ui.activeModal === "map") { e.preventDefault(); this.ui.closeModal(); } else if (code === "Tab" && this.ui.activeModal === "players") { e.preventDefault(); this.ui.closeModal(); } return; }

      // 1. UNIVERSAL INTERACT [F] (In flight: exit / parachute eject; Shift+F always force-exits!)
      if (code === "KeyF") {
        if (!e.shiftKey && this.aiFortress && this.aiFortress.tryClaimGoldVault(this)) {
          return;
        }
        if (!e.shiftKey && this.vostokFob && this.vostokFob.tryInteract(this)) {
          return;
        }
        if (this.planes && this.planes.activePlane) {
          this.exitPlane(e.shiftKey);
          return;
        }
        if (e.shiftKey) { this.toggleOnFoot(); return; }
        const acted = this.handleContextInteract();
        if (!acted) this.toggleOnFoot();
      }
      // 2. DEDICATED FLIGHT KEYBINDS (Space = Flaps / Wheel Brake | G = Gear | B = Flares | L = Lights | U = Cargo Ramp | V = VTOL / Load-Unload Car | N = Mouse-Aim/Keyboard | C = Cam | Alt = Free-Look | H = Controls Card | Shift = Target | 1-5 = Wpn!)
      else if (this.planes && this.planes.activePlane && (code === "Space" || code === "KeyG" || code === "KeyB" || code === "KeyL" || code === "KeyU" || code === "KeyV" || code === "KeyN" || code === "KeyC" || code === "KeyH" || code === "KeyE" || code === "KeyR" || code === "ShiftLeft" || code === "ShiftRight" || code === "Digit1" || code === "Digit2" || code === "Digit3" || code === "Digit4" || code === "Digit5")) {
        const apK = this.planes.activePlane;
        if (code === "Space") {
          e.preventDefault();
          if (!e.repeat && !apK.onGround && this.planes.cycleFlaps) {
            this.planes.cycleFlaps(apK, this.ui, this.audio);
          }
          return;
        }
        if (code === "KeyE") return;
        if (code === "KeyH" && !e.repeat) {
          this._planeCardCollapsed = !this._planeCardCollapsed;
          this._lastPlaneCardSig = "";
          this._updatePlaneControlsCard();
        }
        else if (code === "KeyG" && !e.repeat) this.planes.toggleLandingGear(apK, this.ui, this.audio);
        else if (code === "KeyB" && !e.repeat) this.planes.deployFlares(apK, this);
        else if (code === "KeyL" && !e.repeat) this.planes.toggleLights(apK, this.ui, this.audio);
        else if (code === "KeyU" && !e.repeat && apK.spec.cargoTransport) this.planes.toggleCargoRamp(apK, this.ui, this.audio);
        else if (code === "KeyV" && !e.repeat) {
          if (apK.spec.cargoTransport) {
            if (apK.loadedLocalVehicle) {
              if (this.planes.unmountLocalVehicle(apK, this.vehicle, this.ui, this.audio)) {
                if (!apK.spec.slingTransport) {
                  this.planes.activePlane = null;
                  this.onFoot = false;
                }
                if (this._updatePlaneControlsCard) this._updatePlaneControlsCard();
              }
            } else if (this.vehicle) {
              const dVeh = Math.hypot(apK.gx - this.vehicle.pos.x, apK.gz - this.vehicle.pos.z);
              const maxDist = (apK.spec.slingTransport && !apK.onGround) ? 28 : 75;
              if (dVeh <= maxDist) {
                if (this.planes.mountLocalVehicle(apK, this.vehicle, this.ui, this.audio) && this._updatePlaneControlsCard) {
                  this._updatePlaneControlsCard();
                }
              } else if (this.ui) {
                this.ui.toast(
                  apK.spec.slingTransport && !apK.onGround
                    ? `⚠ Hover within ${maxDist}m of your vehicle to hook the sling (currently ${Math.round(dVeh)}m away)!`
                    : `⚠ Park your vehicle within ${maxDist}m of ${apK.spec.name} to load it (currently ${Math.round(dVeh)}m away)!`,
                  true
                );
              }
            }
          } else {
            this.planes.toggleVtol(apK, this);
          }
        }
        else if (code === "KeyN" && !e.repeat) {
          this.planeControlMode = (this.planeControlMode === 2) ? 1 : 2;
          if (this.planeControlMode === 2) {
            this.camOrbitYaw = 0; this.camOrbitPitch = 0;
            if (this.ui) this.ui.toast("🎯 Flight Controls [N]: WAR THUNDER MOUSE-AIM (Aim with Mouse, Hold [Alt] Free-Look, [Q] Flaps, [W/S] Throttle)");
          } else {
            if (this.ui) this.ui.toast("✈ Flight Controls [N]: FULL KEYBOARD MODE (Arrows Pitch/Roll, W/S Throttle, A/D Yaw, [Q] Flaps)");
          }
        }
        else if ((code === "ShiftLeft" || code === "ShiftRight") && !e.repeat && apK.spec.military) {
          this.planes.cycleRadarTarget(this, false);
        }
        else if (code === "Digit1" && !e.repeat && apK.spec.military) {
          this.planes.cycleWeaponMode(apK, 0, this.ui, this.audio, "CANNON");
        }
        else if (code === "Digit2" && !e.repeat && apK.spec.military) {
          this.planes.cycleWeaponMode(apK, 0, this.ui, this.audio, "AAM");
        }
        else if (code === "Digit3" && !e.repeat && apK.spec.military) {
          this.planes.cycleWeaponMode(apK, 0, this.ui, this.audio, "AGM");
        }
        else if (code === "Digit4" && !e.repeat && apK.spec.military) {
          this.planes.cycleWeaponMode(apK, 0, this.ui, this.audio, "BOMB");
        }
        else if (code === "Digit5" && !e.repeat && apK.spec.military) {
          this.planes.cycleWeaponMode(apK, 0, this.ui, this.audio, "ROCKET");
        }
        else if (code === "KeyR" && !e.repeat && apK.spec.military) {
          this.planes.cycleWeaponMode(apK, 1, this.ui, this.audio);
        }
        else if (code === "KeyC" && !e.repeat) {
          this.planeCamMode = (this.planeCamMode + 1) % 2;
          this.camOrbitYaw = 0; this.camOrbitPitch = 0;
          this.ui.toast("Aviation Camera [C]: " + ["Flight Chase (Mouse-Aim)", "Pilot Cockpit View"][this.planeCamMode]);
        }
        return;
      }
      // 2A. PLANE PASSENGER KEYBINDS ([C] Camera)
      else if (this.ridingPlanePeerId && code === "KeyC") {
        if (!e.repeat) {
          this.passengerPlaneCamMode = ((this.passengerPlaneCamMode || 0) + 1) % 2;
          this.camOrbitYaw = 0; this.camOrbitPitch = 0;
          this.ui.toast("Passenger Camera [C]: " + ["Chase Cam", "Cabin Window View"][this.passengerPlaneCamMode]);
        }
        return;
      }
      // 2A. WARSHIP SURFACE & AIR-SEARCH FIRE-CONTROL RADAR LOCK [SHIFT]
      else if ((code === "ShiftLeft" || code === "ShiftRight") && !e.repeat && !this.onFoot && !this.ridingWithPeerId && this.boats && this.boats.activeBoat && this.boats.activeBoat.spec && this.boats.activeBoat.spec.armed) {
        if (this.boats.cycleNavalRadarTarget) this.boats.cycleNavalRadarTarget(this);
        return;
      }
      // 2B. GROUND AA / SAM RADAR & OPTICAL TARGET CYCLING [SHIFT]
      else if ((code === "ShiftLeft" || code === "ShiftRight") && !e.repeat && !this.onFoot && !this.ridingWithPeerId && !(this.boats && this.boats.activeBoat) && this.vehicle && this.planes) {
        const _aaCapSh = KK.getVehicleCapabilities ? KK.getVehicleCapabilities(this.vehicle.vState.vehicleId) : null;
        if (_aaCapSh && (_aaCapSh.hasAaRadar || _aaCapSh.hasOpticalLock)) {
          this.planes.cycleRadarTarget(this, true);
          return;
        }
      }
      // 2C. UNIFIED COMBAT WEAPON SLOTS [1-5] FOR SHIPS & TANKS (matches Planes [1-5] + [R]!)
      else if (!this.onFoot && !this.ridingWithPeerId && (code === "Digit1" || code === "Digit2" || code === "Digit3" || code === "Digit4" || code === "Digit5")) {
        if (e.repeat) return;
        const slotN = Number(code.charAt(5));
        if (this.boats && this.boats.activeBoat && this.boats.activeBoat.spec && this.boats.activeBoat.spec.armed) {
          if (this.boats.selectNavalWeaponSlot && this.boats.selectNavalWeaponSlot(this.boats.activeBoat, slotN, this.audio)) return;
        } else if (this.vehicle && this.selectTankShellSlot && this.selectTankShellSlot(slotN)) {
          return;
        }
        // Not an armed ship or multi-shell tank -> civilian car Digit1-5 actions
        if (code === "Digit1") this.toggleTrailerHitch();
        else if (code === "Digit2") {
          if (KK.canLockAxle && !KK.canLockAxle(this.vehicle.spec, "front")) {
            this.ui.toast(this.vehicle.spec.driveType === "RWD" ? "RWD vehicle has no front differential!" : "Tracked drive has no axle diff locks!", true);
          } else if (!(this.vehicle.spec.hasFactoryFrontLock || this.vehicle.vState.upgrades.diffLocks)) {
            this.ui.toast("Buy Air Diff Locks at a Town Garage!", true);
          } else {
            this.vehicle.frontLock = !this.vehicle.frontLock;
            this.ui.toast("Front Diff Lock [2]: " + (this.vehicle.frontLock ? "LOCKED" : "OPEN"));
          }
        } else if (code === "Digit3") {
          if (KK.canLockAxle && !KK.canLockAxle(this.vehicle.spec, "rear")) {
            this.ui.toast(this.vehicle.spec.driveType === "FWD" ? "FWD vehicle has no rear differential!" : "Tracked drive has no axle diff locks!", true);
          } else if (!(this.vehicle.spec.hasFactoryRearLock || this.vehicle.vState.upgrades.diffLocks)) {
            this.ui.toast("Buy Air Diff Locks at a Town Garage!", true);
          } else {
            this.vehicle.rearLock = !this.vehicle.rearLock;
            this.ui.toast("Rear Diff Lock [3]: " + (this.vehicle.rearLock ? "LOCKED" : "OPEN"));
          }
        } else if (code === "Digit4") {
          this.vehicle.autoShift = !this.vehicle.autoShift;
          this.ui.toast("Transmission [4]: " + (this.vehicle.autoShift ? "AUTOMATIC" : "MANUAL (Q=Down, E=Up)"));
        } else if (code === "Digit5") {
          this.toggleCarCarrierLoad();
        }
        return;
      }
      // 2. ON-FOOT INVENTORY [E] | IN-CAR MANUAL GEAR UP [E] (ONLY when in Manual mode!)
      else if (code === "KeyE") {
        if (this.boats && this.boats.activeBoat) { this.stepOntoBoatDeckOrDisembark(); return; }
        if (this.onFoot) { this.ui.openModal("inventory"); return; }
        if (this.vehicle.autoShift) {
          const nowMs = performance.now();
          if (nowMs > (this._autoShiftHintUntil || 0)) {
            this._autoShiftHintUntil = nowMs + 8000;
            this.ui.toast("In AUTOMATIC mode — press [4] to toggle Manual shifting, or [F] to interact.");
          }
          return;
        }
        this.vehicle.gear = Math.min(this.vehicle.vState.tuning.gears.length, this.vehicle.gear + 1);
      }
      // 3. ALWAYS-AVAILABLE MENUS, PHOTO MODE & WINCH ([T]/[Y] WORK ON FOOT TOO!)
      else if (code === "KeyM") this.ui.openModal("map");
      else if (code === "KeyJ") this.ui.openModal("contracts");
      else if (code === "KeyO") this.ui.openModal("env");
      else if (code === "Tab") { e.preventDefault(); this.ui.openModal("players"); }
      else if (code === "F8") { e.preventDefault(); this.togglePhotoMode(); }
      else if (code === "F9" || code === "Digit9") { e.preventDefault(); this.captureScreenshot(); }
      else if (code === "KeyT") {
        if (this.planes && this.planes.activePlane && this.datalink) {
          if (!e.repeat) this.datalink.paintPriorityTarget(this);
          return;
        }
        if (!this.onFoot && this.boats && this.boats.activeBoat) {
          if (!e.repeat) this.boats.triggerDamageControl(this.boats.activeBoat, this);
          return;
        }
        if (!this.vehicle.winch.active) this.attachWinch();
      }
      else if (code === "Space" && this.boats && (this.boats.activeBoat || this.walkingOnBoat)) {
        e.preventDefault();
        if (!e.repeat) this.toggleShipHelm();
      }
      else if (code === "KeyU" && this.boats && (this.boats.activeBoat || (this.walkingOnBoat && this.walkingOnBoat.boat))) {
        if (!e.repeat) {
          const targetB = this.boats.activeBoat || this.walkingOnBoat.boat;
          this.boats.toggleDeckLock(targetB, this.ui, this.audio);
        }
      }
      else if (code === "KeyL" && this.boats && this.boats.activeBoat) {
        if (!e.repeat) this.boats.toggleNavLights(this.boats.activeBoat, this.ui);
      }
      else if (code === "KeyK" && this.boats && this.boats.activeBoat) {
        if (!e.repeat) this.boats.toggleSpotlight(this.boats.activeBoat, this.ui);
      }
      else if (code === "KeyV" && this.boats && this.boats.activeBoat) {
        if (this.boats.activeBoat.spec && this.boats.activeBoat.spec.hasVlsCruise && this.indirectFire) {
          if (!e.repeat) this.indirectFire.fireCruiserVlsSalvo(this.boats.activeBoat, this);
          return;
        }
        this.boats.toggleMountVehicle(this.boats.activeBoat, this.vehicle, this.ui, this.audio, this.network.remotePlayers);
      }
      else if (code === "KeyY") {
        if (this.vehicle.winch.active) {
          this.vehicle.winch.active = false; this.vehicle.winch.targetPeerId = null;
          this.network.send({ type: "winch_update", active: false }); this.ui.toast("Winch cable released!");
        }
      }
      else if (code === "Digit7") {
        if (!e.repeat) this.toggleCruiseControl();
      }
      else if (code === "KeyN" && !e.repeat) {
        if (!this.onFoot && this.boats && this.boats.activeBoat && this.boats.activeBoat.spec && this.boats.activeBoat.spec.armed) {
          if (this.boats.cycleWeaponGroup) this.boats.cycleWeaponGroup(this.boats.activeBoat, this.ui, this.audio);
          return;
        }
        if (!this.onFoot && !this.ridingWithPeerId && this.vehicle && this.vehicle.vState && this.vehicle.vState.vehicleId === "p1000_ratte") {
          const groups = ["main", "secondary", "aa"];
          const cur = this.ratteWeaponGroup || "main";
          const next = groups[(groups.indexOf(cur) + 1) % groups.length];
          this.ratteWeaponGroup = next;
          if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
          const labels = {
            main: "MAIN TWIN-280mm SCHARNHORST BATTERY [LMB]",
            secondary: "STERN TWIN-128mm MAUS BATTERY [LMB]",
            aa: "4× TWIN-37mm ANTI-AIR FLAK BATTERY [LMB]"
          };
          if (this.ui) this.ui.toast(`🎯 [N] RATTE ACTIVE BATTERY: ${labels[next]}`);
          return;
        }
        const gPos = this.onFoot ? { x: this.playerFoot.x, z: this.playerFoot.z } : { x: this.vehicle.pos.x, z: this.vehicle.pos.z };
        if (this.world && this.world.tryTogglePepelBastionGate) {
          this.world.tryTogglePepelBastionGate(gPos.x, gPos.z, this);
        }
      }
      else if (code === "Equal" || code === "NumpadAdd") {
        this.adjustCruiseSpeed(10);
      }
      else if (code === "Minus" || code === "NumpadSubtract") {
        this.adjustCruiseSpeed(-10);
      }
      else if (code === "KeyG") {
        // When piloting a boat: [G] ALWAYS launches a naval decoy flare (never pops parked T-72 smoke!)
        if (!this.onFoot && this.boats && this.boats.activeBoat) {
          this.throwRoadFlare();
          return;
        }
        // Inside a Racetrack Start Circle: [G] triggers the personal 5->1 race countdown (never throws a road flare!)
        if (!this.onFoot && KK.RaceTimer && KK.RaceTimer.isInStartCircle && KK.RaceTimer.isInStartCircle(this)) {
          KK.RaceTimer.triggerManualStart(this);
          return;
        }
        // v18.3 Garage is strictly [F] only — [G] is exclusively military/flare!
        const vidG = this.vehicle.vState.vehicleId;
        if (!this.onFoot && this.artilleryDrone && KK.ArtilleryDroneSystem && KK.ArtilleryDroneSystem.isSupportedVehicle(vidG)) {
          if (!e.repeat) this.artilleryDrone.toggle(this);
          return;
        }
        const spG = this.vehicle && this.vehicle.spec;
        const _aaCapG = KK.getVehicleCapabilities ? KK.getVehicleCapabilities(vidG) : null;
        const isNonApsTank = !!(spG && spG.isTracked && !spG.isSchreckensfurst && !(_aaCapG && _aaCapG.hasAaRadar) && vidG !== "bm21");
        if (!this.onFoot && (vidG === "t72" || vidG === "harimau" || isNonApsTank)) this.launchT72Smoke();
        else if (!this.onFoot && spG && spG.isSchreckensfurst) this.triggerDonnerschildAps();
        else if (!this.onFoot && _aaCapG && _aaCapG.hasAaRadar) {
          this.shilkaRadarOn = !this.shilkaRadarOn;
          this.audio.playThermalClick();
        } else {
          this.throwRoadFlare();
        }
      }
      else if (code === "Space" && !e.repeat && this.artilleryDrone && this.artilleryDrone.active) {
        e.preventDefault();
        this.artilleryDrone.selfDestruct(this);
        return;
      }
      else if (code === "Backspace" && !e.repeat && this.artilleryDrone && this.artilleryDrone.deployed) {
        this.artilleryDrone.recall(this);
        return;
      }
      else if (code === "KeyB" && !e.repeat && !this.onFoot && this.boats && this.boats.activeBoat) {
        this.boats.toggleBilgePump(this.boats.activeBoat, this);
        return;
      }
      else if (code === "KeyR" && !e.repeat && !this.onFoot && this.boats && this.boats.activeBoat) {
        if (this.boats.activeBoat.spec && this.boats.activeBoat.spec.armed) {
          const order = ["HE", "AP", "VT"];
          const cur = this.boats.activeBoat.shellType || "HE";
          const next = order[(order.indexOf(cur) + 1) % order.length];
          this.boats.selectShellType(this.boats.activeBoat, next, this.audio);
        }
        return;
      }
      // 4. ON-FOOT PLAYER ACTIONS: Reload [R], Flashlight [L], Jump [Space], Parachute Pull [Space], Radio [.]
      else if (code === "Period" && !e.repeat) {
        this.cycleRadioStation();
        return;
      }
      else if (this.onFoot) {
        if ((code === "ShiftLeft" || code === "ShiftRight") && !e.repeat && this.equippedWeaponId === "igla" && this.planes) {
          this.planes.cycleRadarTarget(this, true);
        }
        else if (code === "KeyL" && !e.repeat && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
          this.toggleFlashlight();
        }
        else if (code === "KeyV" && e.shiftKey && !e.repeat) {
          e.preventDefault();
          this.boardNearbyFriendVehicle();
        }
        else if (code === "KeyC" && !e.repeat && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
          this.footCrouching = !this.footCrouching;
        }
        else if (code === "KeyB" && !e.repeat && !this.ridingWithPeerId && !this.ridingPlanePeerId) {
          if (this._radialWheelOpen) this.closeRadialEmoteWheel();
          else this.openRadialEmoteWheel(window.innerWidth * 0.5, window.innerHeight * 0.5);
        }
        else if (code === "KeyR") this.reloadEquippedWeapon();
        else if (code === "KeyH" && !e.repeat) this.startArmoryHoldup();
        else if (code === "Space" && !e.repeat) {
          this.footCrouching = false;
          if (this.playerParachute && this.playerParachute.active) {
            const pa = this.playerParachute;
            if (!pa.deployed) {
              pa.deployed = true;
              pa.manualStowed = false;
              pa.deployTimer = 0;
              if (this.audio && this.audio.playParachutePop) this.audio.playParachutePop();
              this.ui.toast("🪂 Canopy OPEN! [WASD] Steer • [S] Flare • [Space] Cutaway Fast-Fall");
            } else {
              pa.deployed = false;
              pa.manualStowed = true;
              pa.inflate = 0;
              if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
              this.ui.toast("💨 Canopy STOWED — Fast-Fall Dive! Press [Space] to re-open!");
            }
          } else if (!this.ridingWithPeerId && !this.ridingPlanePeerId && this._footJumpY <= 0.02) {
            this._footJumpVy = 7.4;
          }
        }
        return;
      }
      else if (code === "KeyQ") {
        if (this.vehicle.autoShift) {
          const nowMs = performance.now();
          if (nowMs > (this._autoShiftHintUntil || 0)) {
            this._autoShiftHintUntil = nowMs + 8000;
            this.ui.toast("In AUTOMATIC mode — press [4] to toggle Manual shifting, or [F] to interact.");
          }
          return;
        }
        this.vehicle.gear = Math.max(-1, this.vehicle.gear - 1);
      }
      else if (code === "Digit6") {
        this.toggleActiveSnorkel();
      }
      else if (code === "KeyZ") this.cycleThermalVision();
      else if (code === "KeyR") {
        const vidR = this.vehicle.vState.vehicleId;
        const _aaCapR = KK.getVehicleCaps ? KK.getVehicleCaps(vidR) : null;
        if (_aaCapR && _aaCapR.isAaVehicle && _aaCapR.hasAaCannon && _aaCapR.hasSamLauncher) {
          if (!e.repeat) {
            this.aaWeaponMode = (this.aaWeaponMode === "sam") ? "cannon" : "sam";
            if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
            if (this.ui) {
              this.ui.toast(this.aaWeaponMode === "sam"
                ? `🚀 [R] ${_aaCapR.aaLabel || "AA"}: ${_aaCapR.samName || "SAM"} SELECTED [LMB]`
                : `🔫 [R] ${_aaCapR.aaLabel || "AA"}: ${_aaCapR.aaGunLabel || "AUTOCANNON"} SELECTED [LMB]`);
            }
          }
        } else if (vidR === "spg_koalitsiya" && this.indirectFire) {
          if (!e.repeat) this.indirectFire.cycleSpgShell(this);
        } else if (vidR === "t72" || vidR === "harimau" || vidR === "bm21" || vidR === "tos1a" || (this.vehicle && this.vehicle.spec && (this.vehicle.spec.isSchreckensfurst || this.vehicle.spec.isTonkMuseum))) {
          this.toggleT72ShellType();
        } else {
          this.toggleStrapCargo();
        }
      }
      else if (code === "KeyI") {
        if (!e.repeat) this.toggleVehicleIgnition();
      }
      else if (code === "KeyP") {
        if (this.boats && this.boats.activeBoat) {
          if (!e.repeat) this.boats.toggleAnchor(this.boats.activeBoat, this.ui, this.audio);
          return;
        }
        this.vehicle.parkingBrake = !this.vehicle.parkingBrake;
        this.audio.playWrench();
        if (this.planes && !this.planes.activePlane && !this.onFoot) {
          if (this.vehicle.parkingBrake && this.planes.getDriveableSurfaceAt) {
            const gInfoPP = this.world ? this.world.getTerrainInfo(this.vehicle.pos.x, this.vehicle.pos.z, false) : null;
            const baseGHPP = gInfoPP ? gInfoPP.height : this.vehicle.pos.y;
            const onPlP = this.planes.getDriveableSurfaceAt(this.vehicle.pos.x, this.vehicle.pos.z, baseGHPP, this.vehicle.pos.y + 2.0);
            if (onPlP && onPlP.plane && !onPlP.plane.loadedLocalVehicle) {
              if (this.planes.mountLocalVehicle(onPlP.plane, this.vehicle, this.ui, this.audio, { keepRampOpen: true })) return;
            }
          } else if (!this.vehicle.parkingBrake && this.planes.spawnedPlanes) {
            const strappedPlP = this.planes.spawnedPlanes.find((p) => p && p.loadedLocalVehicle);
            if (strappedPlP) {
              strappedPlP.loadedLocalVehicle = false;
              if (this.ui) {
                this.ui.toast(strappedPlP.rampOpen
                  ? `🔓 PARKING BRAKE OFF — Vehicle unstrapped inside ${strappedPlP.spec.name}! Drive straight down the ramp!`
                  : `🔓 PARKING BRAKE OFF — Vehicle unstrapped inside ${strappedPlP.spec.name}! (Ramp is CLOSED — open [U] from cockpit!)`, !strappedPlP.rampOpen);
              }
              return;
            }
          }
        }
        if (this.boats && !this.boats.activeBoat && !this.onFoot) {
          if (this.vehicle.parkingBrake && !this.boats.findLocalMountedBoat() && !this.remoteBoatMount) {
            const underP = this.boats.findBoatUnderPoint(this.vehicle.pos.x, this.vehicle.pos.z, true);
            if (underP && underP.boat && this.boats.spawnedBoats.includes(underP.boat)) {
              if (this.boats.autoSnapAndStrapVehicle(underP.boat, this.vehicle, this.ui, this.audio, this.network.remotePlayers)) return;
            }
          } else if (!this.vehicle.parkingBrake) {
            const ownMP = this.boats.findLocalMountedBoat();
            if (ownMP) { this.boats.autoUnstrapVehicle(ownMP.boat, this.vehicle, this.ui, this.audio); return; }
          }
        }
        // #21 Parking brake icon on dash shows state without toast spam
      }
      else if (code === "KeyC") {
        if (this.boats && this.boats.activeBoat) {
          this.boatCamMode = (this.boatCamMode + 1) % 2;
          this.camOrbitYaw = 0; this.camOrbitPitch = 0;
          this.ui.toast("Naval Camera [C]: " + ["Wide Helm Chase Cam", "First-Person Bridge Helm"][this.boatCamMode]);
          return;
        }
        this.camMode = (this.camMode === 3) ? 0 : 3;
        this.camOrbitYaw = 0; this.camOrbitPitch = 0;
        this.ui.toast("Camera [C]: " + (this.camMode === 3 ? "First-Person Cockpit Cam" : "Chase Cam"));
      }
      else if (code === "KeyB") {
        this.wipersOn = !this.wipersOn;
        this.audio.playWrench();
      }
      else if (code === "KeyL") {
        this.vehicle.headlights = !this.vehicle.headlights;
      }
      else if (code === "KeyK") {
        const isTankSL = !!this.vehicle.spec.isTracked;
        if (!this.vehicle.vState.upgrades.ledLightbar) {
          this.ui.toast(isTankSL ? "Install Armored Turret Xenon Searchlight at a Town Garage!" : "Install Roof LED Lightbar at a Town Garage!", true);
        } else {
          this.vehicle.lightbar = !this.vehicle.lightbar;
        }
      }
      else if (code === "KeyV") {
        if (this.vehicle && this.vehicle.vState && this.vehicle.vState.vehicleId === "spg_koalitsiya" && this.indirectFire) {
          if (!e.repeat) this.indirectFire.toggleSpgSpades(this);
          return;
        }
        const modes = KK.getAvailableDriveModes ? KK.getAvailableDriveModes(this.vehicle.spec) : ["2H", "4H", "4L"];
        if (modes.length <= 1) {
          this.vehicle.driveMode = modes[0];
          const lbl = modes[0] === "AWD" ? "Full-Time AWD" : (modes[0] === "TRK" ? "Tracked Drive" : (modes[0] + " (Fixed)"));
          this.ui.toast("Drivetrain [V]: " + lbl);
        } else {
          const idx = modes.indexOf(this.vehicle.driveMode);
          this.vehicle.driveMode = modes[(idx + 1) % modes.length];
          this.ui.toast("Transfer Case [V]: " + this.vehicle.driveMode);
        }
      }
      else if (code === "KeyU") { this.vehicle.flipUpright(this.world); }
    });
    window.addEventListener("keyup", (e) => { this.keys[e.code] = false; });
  }

});
