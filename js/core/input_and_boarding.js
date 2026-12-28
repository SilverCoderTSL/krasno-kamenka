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
      const isT72 = (inGroundVeh && (vid === "t72" || vid === "harimau" || isP140 || isTm));
      const isBm21 = (inGroundVeh && vid === "bm21");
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
            if ((apL.weaponMode || "CANNON") === "CANNON") this._planeCannonHeld = true;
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
        if (this.armorViewerActive && !this.pointerLocked) {
          if (this.simulateProtectionShot && this.simulateProtectionShot()) return;
          this.isDraggingMouse = true;
          return;
        }
        if (!this.pointerLocked && this.canvas.requestPointerLock) {
          requestLock();
          if (!isArmed) this.isDraggingMouse = true;
          return;
        }
        if (isT72) {
          this.fireT72MainCannon();
        } else if (isBm21) {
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
            if ((apM.weaponMode || "CANNON") === "CANNON") this._planeCannonHeld = true;
            this.planes.fireSelectedWeapon(apM, this);
          }
          return;
        }
        if (isArmed) this.toggleTurretFreeze();
      } else if (e.button === 2) {
        // AVIATION ORDNANCE + MOUSE LOCK: RMB fires rockets/missiles on military warplanes, or locks mouse on civil planes!
        if (this.planes && this.planes.activePlane) {
          // v21.1 RMB in planes: single-click does nothing; double-clicking RMB re-centers camera cleanly!
          const nowRmb = performance.now();
          if (this._lastPlaneRmbMs && (nowRmb - this._lastPlaneRmbMs) < 340) {
            this.camOrbitYaw = 0;
            this.camOrbitPitch = 0;
            this._lastPlaneRmbMs = 0;
            if (this.ui) this.ui.toast("🎯 Flight Camera Re-Centered");
          } else {
            this._lastPlaneRmbMs = nowRmb;
          }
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
        const isTmSm = !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isTonkMuseum && this.vehicle.spec.hasSmoke);
        const _aaCapG = KK.getVehicleCapabilities ? KK.getVehicleCapabilities(vidG) : null;
        if (!this.onFoot && (vidG === "t72" || vidG === "harimau" || isTmSm)) this.launchT72Smoke();
        else if (!this.onFoot && this.vehicle && this.vehicle.spec && this.vehicle.spec.isSchreckensfurst) this.triggerDonnerschildAps();
        else if (!this.onFoot && _aaCapG && _aaCapG.hasAaRadar) {
          this.shilkaRadarOn = !this.shilkaRadarOn;
          this.audio.playThermalClick();
        } else {
          this.throwRoadFlare();
        }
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
        } else if (vidR === "t72" || vidR === "harimau" || vidR === "bm21" || (this.vehicle && this.vehicle.spec && (this.vehicle.spec.isSchreckensfurst || this.vehicle.spec.isTonkMuseum))) {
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
  },

  findNearbyRemoteCar(gx, gz, maxDist = 6.8, requireDriverInside = false) {
    let best = null, bestD = maxDist;
    for (const rp of this.network.remotePlayers.values()) {
      if (requireDriverInside && rp.onFoot) continue;
      const d = Math.hypot(rp.gx - gx, rp.gz - gz);
      if (d < bestD) { bestD = d; best = rp; }
    }
    return best;
  },

  getLocalProfileSummary() {
    const vehIds = Object.keys(this.ownedVehicles || {});
    const planeIds = Object.keys(this.ownedPlanes || {}).filter((k) => !!this.ownedPlanes[k]);
    const boatIds = Object.keys(this.ownedBoats || {}).filter((k) => !!this.ownedBoats[k]);
    const gunIds = Object.keys(this.ownedWeapons || { mosin: 1 });
    let assetVal = 0;
    for (const v of vehIds) assetVal += (KK.VEHICLES && KK.VEHICLES[v] && KK.VEHICLES[v].price) ? KK.VEHICLES[v].price : 0;
    for (const p of planeIds) assetVal += (KK.PLANES && KK.PLANES[p] && KK.PLANES[p].price) ? KK.PLANES[p].price : 0;
    for (const b of boatIds) assetVal += (KK.BOATS && KK.BOATS[b] && KK.BOATS[b].price) ? KK.BOATS[b].price : 0;
    for (const w of gunIds) assetVal += (KK.WEAPONS && KK.WEAPONS[w] && KK.WEAPONS[w].price) ? KK.WEAPONS[w].price : 0;
    const cash = Math.floor(this.money || 0);
    const ri = this.progression ? this.progression.getRankInfo() : { level: 1, xp: 0 };
    const cp = this.characterProfile || KK.DEFAULT_CHARACTER || {};
    return {
      cash,
      nw: cash + assetVal,
      del: (this.stats && this.stats.deliveries) || 0,
      km: +(((this.stats && this.stats.distanceKm) || 0).toFixed(1)),
      lv: ri.level,
      xp: ri.xp,
      ach: this.progression ? Object.keys(this.progression.unlocked || {}) : [],
      vehs: vehIds,
      pls: planeIds,
      bts: boatIds,
      guns: gunIds,
      face: cp.faceId || "m_stoic",
      skin: cp.skinColor || "#e6b89c",
      gen: cp.gender || "male"
    };
  },

  // ==========================================================================
  // v19.0 HANGAR & AIRCRAFT BOARDING / BUY / SMOKE / PARACHUTE EJECT!
  // ==========================================================================
  buyPlane(planeId) {
    const sp = KK.PLANES && KK.PLANES[planeId];
    if (!sp) return;
    if (sp.devOnly) {
      if (!this.isDevVerifiedUser || !this.isDevVerifiedUser()) {
        this.ui.toast(`🔒 ${sp.name} is DEV-EXCLUSIVE!`, true);
        return;
      }
    }
    if (!this.ownedPlanes) this.ownedPlanes = {};
    if (this.ownedPlanes[planeId]) { this.summonPlaneFromHangar(planeId, true); return; }
    const disc = (this.progression && this.progression.getCostDiscountMult) ? this.progression.getCostDiscountMult() : 1.0;
    const price = Math.round(sp.price * disc);
    if (this.money < price) {
      this.ui.toast(`Need $${price.toLocaleString()} to unlock ${sp.name}!`, true);
      return;
    }
    this.money -= price;
    this.ownedPlanes[planeId] = true;
    if (this.audio) this.audio.playCash();
    if (this.progression) this.progression.addXp(220, "Unlocked " + sp.name);
    this._saveProgress(true);
    this.ui.renderHangar();
    this.ui.toast(`✈ Unlocked ${sp.name}! Click SUMMON & FLY to roll onto the runway!`);
  },

  setPlaneSmokeColor(colorId) {
    if (!this.planes) return;
    this.planes.setSmokeColor(colorId);
    if (this.ui.activeModal === "hangar") this.ui.renderHangar();
  },

  summonPlaneFromHangar(planeId, boardNow = true) {
    if (!this.planes || !this.ownedPlanes || !this.ownedPlanes[planeId]) return;
    const strip = (this.activeHangarStrip && this.activeHangarStrip.strip) || (KK.AIRSTRIPS && KK.AIRSTRIPS[0]);
    const plane = this.planes.spawnPlaneAtAirstrip(planeId, strip, this.ui, this.audio);
    if (!plane) return;
    if (boardNow) {
      this.ui.closeModal();
      this.boardPlane(plane);
    } else {
      this.ui.renderHangar();
    }
  },

  mountCurrentCarOnPlane(planeId) {
    if (!this.planes || !this.ownedPlanes || !this.ownedPlanes[planeId] || !this.vehicle) return;
    let plane = this.planes.spawnedPlanes.find((p) => p.id === planeId && !p.crashed);
    if (!plane) {
      const strip = (this.activeHangarStrip && this.activeHangarStrip.strip) || (KK.AIRSTRIPS && KK.AIRSTRIPS[0]);
      plane = this.planes.spawnPlaneAtAirstrip(planeId, strip, this.ui, this.audio);
    }
    if (!plane) return;
    if (this.planes.mountLocalVehicle(plane, this.vehicle, this.ui, this.audio)) {
      this.ui.closeModal();
      this.boardPlane(plane);
    }
  },

  boardPlane(plane) {
    if (!plane || !this.planes || plane.brokenUp || plane.hp <= 0) return;
    if (this.boats && this.boats.activeBoat) this.boats.activeBoat = null;
    this.planes.activePlane = plane;
    this.onFoot = false;
    this.playerParachute = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.passengerPlaneCamMode = 0;
    this.walkingOnBoat = null;
    // Completely isolate plane from ground tank turret/optics/weapon state!
    this.mouseAimHeld = false;
    this.mouseFireHeld = false;
    this.coaxFireHeld = false;
    this.turretFrozen = false;
    if (this.thermalMode !== 0) { this.thermalMode = 0; this._applyThermalVisuals(); }
    if (this.armorViewerActive) this.toggleArmorViewer();
    if (this.localAvatar) this.localAvatar.visible = false;
    this.planeCamMode = 0;
    this.camOrbitYaw = 0; this.camOrbitPitch = 0;
    this._planeEjectConfirmUntil = 0;
    this._planeCardCollapsed = false;
    this._lastPlaneCardSig = "";
    this._updatePlaneControlsCard();
    this.ui.toast(`✈ Piloting ${plane.spec.name} • [H] Hide Controls`);
    this.showContextualTip("aviation", "✈ FIELD TIP — AVIATION & EJECTION", [
      "* Cleared for takeoff! [W/S] controls throttle, [↑/↓] pitch, [←/→] roll, [A/D] rudder, [Space] airbrake/wheel brake, [G] landing gear, and [C] camera.",
      "* On military jets: [1/2/3] selects Cannon/AAM/AGM, [Shift] locks radar, [LMB] fires, and [B] pops flares. Need out mid-air? Press [F] twice (or [Shift+F]) to parachute eject! Press [H] anytime to toggle the flight card."
    ]);
  },

  _startParachuteJump(x, y, z, vx = 0, vy = 4.5, vz = 0, yaw = 0, toastMsg = null) {
    this.onFoot = true;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.walkingOnBoat = null;
    this.footAiming = false;
    this.footFireHeld = false;
    this._gunReloadTimer = 0;
    this.playerFoot.x = x;
    this.playerFoot.y = y;
    this.playerFoot.z = z;
    this.playerFoot.yaw = yaw || 0;
    this.playerParachute = {
      active: true,
      deployed: false,
      deployTimer: 0.72,
      inflate: 0,
      vx: Number(vx) || 0,
      vy: Number(vy) || 0,
      vz: Number(vz) || 0,
      swayPhase: 0,
      glideFwd: 0,
      glideSide: 0
    };
    if (this.localAvatar) {
      this.localAvatar.visible = true;
      this.world.toLocal(x, y, z, this.localAvatar.position);
      this.localAvatar.rotation.y = this.playerFoot.yaw;
    }
    this.camOrbitYaw = this.playerFoot.yaw;
    this.camOrbitPitch = 0.22;
    this.ui.toast(toastMsg || "🪂 EJECTED! Freefalling — parachute auto-deploying ([Space] pull early)!");
  },

  exitPlane(isEject = false) {
    const ap = this.planes && this.planes.activePlane;
    if (!ap) return;
    const sY = Math.sin(ap.yaw), cY = Math.cos(ap.yaw);
    const ex = ap.gx + cY * 4.5;
    const ez = ap.gz - sY * 4.5;
    const groundY = Math.max(KK.SEA_LEVEL || -32, this.world.getTerrainInfo(ex, ez, false).height);
    const aglReal = ap.gy - groundY;
    const isBrokenUp = !!ap.brokenUp;
    const midAir = isBrokenUp ? (!ap.onGround && aglReal > 3.0) : (!ap.onGround && aglReal > 8.0);
    // #11 Double-[F] mid-air eject confirmation: bypassed for broken-up falling planes so single [F] bails out immediately!
    if (midAir && !isBrokenUp) {
      const nowMs = performance.now();
      if (!this._planeEjectConfirmUntil || nowMs > this._planeEjectConfirmUntil) {
        this._planeEjectConfirmUntil = nowMs + 2500;
        if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
        this._lastPlaneCardSig = "";
        this._updatePlaneControlsCard();
        this.ui.toast("⚠ Press [F] AGAIN within 2.5s to EJECT!", true);
        return;
      }
    }
    this._planeEjectConfirmUntil = 0;
    this.planes.activePlane = null;
    this._planeCannonHeld = false;
    if (this.audio && this.audio.updatePlaneEngine) this.audio.updatePlaneEngine(null, 0, 0.016);
    if (midAir) {
      // REAL MID-AIR EJECTION & PARACHUTE DESCENT from actual aircraft altitude!
      this._startParachuteJump(
        ap.gx + cY * 2.4,
        ap.gy + 2.2,
        ap.gz - sY * 2.4,
        (ap.vx || 0) * 0.42,
        Math.max(6.8, (ap.vy || 0) * 0.35 + 7.5),
        (ap.vz || 0) * 0.42,
        ap.yaw,
        isBrokenUp
          ? `🪂 BAILED OUT of falling ${ap.spec.name} at ${Math.round(aglReal)}m AGL! Parachute deploying!`
          : `🪂 EJECTED from ${ap.spec.name} at ${Math.round(aglReal)}m AGL! Canopy deploying — [WASD] steer!`
      );
      return;
    }
    this.onFoot = true;
    this.playerParachute = null;
    this.playerFoot.x = ex;
    this.playerFoot.z = ez;
    this.playerFoot.y = groundY;
    this.playerFoot.yaw = ap.yaw;
    if (this.localAvatar) {
      this.localAvatar.visible = true;
      this.world.toLocal(ex, groundY, ez, this.localAvatar.position);
    }
    this.ui.toast(`🚶 Stepped out of ${ap.spec.name}.`);
  },

  _getLiveListenerPos() {
    if (this.planes && this.planes.activePlane) {
      return { x: this.planes.activePlane.gx, y: this.planes.activePlane.gy, z: this.planes.activePlane.gz };
    }
    if (this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId)) {
      const rp = this.planes.remotePlanes.get(this.ridingPlanePeerId);
      return { x: rp.gx, y: rp.gy, z: rp.gz };
    }
    if (this.boats && this.boats.activeBoat) {
      return { x: this.boats.activeBoat.gx, y: this.boats.activeBoat.gy, z: this.boats.activeBoat.gz };
    }
    if (this.onFoot) return { x: this.playerFoot.x, y: this.playerFoot.y, z: this.playerFoot.z };
    return { x: this.vehicle.pos.x, y: this.vehicle.pos.y, z: this.vehicle.pos.z };
  },

  // #8 Dedicated [Shift+V] passenger boarding for friend cars & multi-seat planes (NEVER hijacked by [F]!)
  boardNearbyFriendVehicle() {
    if (this.playerDead || !this.onFoot) return;
    if (this.ridingPlanePeerId || this.ridingWithPeerId) {
      this.toggleOnFoot();
      return;
    }
    if (this.planes && this.planes.findNearbyRemotePlane) {
      const nearRpPl = this.planes.findNearbyRemotePlane(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, 26);
      if (nearRpPl) {
        const cap = nearRpPl.spec.passengerSeats || 0;
        let occ = 0;
        for (const other of this.network.remotePlayers.values()) {
          if (other.ridingPlanePeerId === nearRpPl.peerId) occ++;
        }
        if (occ >= cap) {
          this.ui.toast(`🚫 ${nearRpPl.entry.callsign}'s ${nearRpPl.spec.name} cabin is FULL (${occ}/${cap})!`, true);
          return;
        }
        this.ridingPlanePeerId = nearRpPl.peerId;
        this.ridingWithPeerId = null;
        this.onFoot = true;
        this.localAvatar.visible = false;
        this.passengerPlaneCamMode = 0;
        this._planeEjectConfirmUntil = 0;
        this._planeCardCollapsed = false;
        this._lastPlaneCardSig = "";
        this._updatePlaneControlsCard();
        this.ui.toast(`✈ Boarded ${nearRpPl.entry.callsign}'s ${nearRpPl.spec.name} (${occ + 1}/${cap}) • [C] Cam • [F×2] Air Bail`);
        return;
      }
    }
    const nearFriend = this.findNearbyRemoteCar(this.playerFoot.x, this.playerFoot.z, 8.5);
    if (nearFriend) {
      const seatCap = (KK.CockpitBuilder && KK.CockpitBuilder.getPassengerSeats) ? KK.CockpitBuilder.getPassengerSeats(nearFriend.vehicleId).length : 1;
      let curOcc = 0;
      for (const other of this.network.remotePlayers.values()) {
        if (other.ridingWithPeerId === nearFriend.peerId) curOcc++;
      }
      if (curOcc >= seatCap) {
        this.ui.toast(`🚫 ${nearFriend.callsign}'s car is FULL (${curOcc}/${seatCap} seats occupied)!`, true);
        return;
      }
      this.ridingWithPeerId = nearFriend.peerId;
      this.localAvatar.visible = false;
      this.ui.toast(`🚗 Seated in ${nearFriend.callsign}'s rig (${curOcc + 1}/${seatCap}) • [F] or [Shift+V] Hop Out`);
      return;
    }
    this.ui.toast("Move closer to a friend's car or plane and press [Shift+V] to board as passenger!", true);
  },

  toggleOnFoot() {
    if (this.playerDead) return;
    if (this.ridingPlanePeerId) {
      const rEntry = this.planes && this.planes.remotePlanes.get(this.ridingPlanePeerId);
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const ex = rEntry ? (rEntry.gx + 4.5) : this.playerFoot.x;
      const ez = rEntry ? (rEntry.gz + 4.5) : this.playerFoot.z;
      const gy = Math.max(seaL, this.world.getTerrainInfo(ex, ez, false).height);
      const aglReal = rEntry ? (rEntry.gy - gy) : 0;
      // #11 Double-[F] mid-air bailout confirm for plane passengers too!
      if (rEntry && aglReal > 8.0) {
        const nowMs = performance.now();
        if (!this._planeEjectConfirmUntil || nowMs > this._planeEjectConfirmUntil) {
          this._planeEjectConfirmUntil = nowMs + 2500;
          if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
          this._lastPlaneCardSig = "";
          this._updatePlaneControlsCard();
          this.ui.toast("⚠ Press [F] AGAIN within 2.5s to BAIL OUT!", true);
          return;
        }
      }
      this._planeEjectConfirmUntil = 0;
      this.ridingPlanePeerId = null;
      this.passengerPlaneCamMode = 0;
      if (rEntry && aglReal > 8.0) {
        this._startParachuteJump(
          rEntry.gx + 2.5,
          rEntry.gy - 1.4,
          rEntry.gz + 2.5,
          (rEntry.vx || 0) * 0.42,
          -1.2,
          (rEntry.vz || 0) * 0.42,
          rEntry.yaw || 0,
          `🪂 Bailed out at ${Math.round(aglReal)}m AGL! [WASD] Steer • [Space] Cutaway/Open`
        );
        return;
      }
      this.onFoot = true;
      this.playerParachute = null;
      this.playerFoot.x = ex; this.playerFoot.z = ez; this.playerFoot.y = gy;
      if (this.localAvatar) { this.localAvatar.visible = true; this.world.toLocal(ex, gy, ez, this.localAvatar.position); }
      this.ui.toast("🚶 Stepped off passenger aircraft!");
      return;
    }
    if (this.carriedByPeerId) {
      this.carriedByPeerId = null;
      this.vehicle.pos.y += 0.6;
      this.vehicle.vel.set(0, 0, 0);
      this.ui.toast("Unloaded off the Car-Carrier Trailer!");
      return;
    }
    if (this.ridingWithPeerId) {
      const rp = this.network.remotePlayers.get(this.ridingWithPeerId);
      if (rp) {
        this.playerFoot.x = rp.gx + 2.6;
        this.playerFoot.z = rp.gz + 2.6;
        this.playerFoot.y = this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true).height;
      }
      this.ridingWithPeerId = null;
      this.ridingPlanePeerId = null;
      this.passengerPlaneCamMode = 0;
      this.onFoot = true;
      this.localAvatar.visible = true;
      this.ui.toast("Hopped out of passenger seat!");
      return;
    }

    if (!this.onFoot) {
      if (this.vehicle.speedKmh > 12) { this.ui.toast("Slow down under 12 km/h before jumping out!", true); return; }
      this.onFoot = true;
      const side = new THREE.Vector3(-1, 0, 0).applyQuaternion(this.vehicle.quat);
      this.playerFoot.x = this.vehicle.pos.x + side.x * (this.vehicle.spec.bodyWidth * 0.65 + 1.1);
      this.playerFoot.z = this.vehicle.pos.z + side.z * (this.vehicle.spec.bodyWidth * 0.65 + 1.1);
      this.playerFoot.y = this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, true).height;
      this.localAvatar.visible = true;
      // #21 Clean exit without text spam
    } else {
      // #8 [F] ALWAYS prioritizes YOUR own vehicle — NEVER hijacks you into a friend's passenger seat!
      const dOwn = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
      if (dOwn > 7.5) {
        const nearFriend = this.findNearbyRemoteCar(this.playerFoot.x, this.playerFoot.z, 8.5);
        const nearRpPl = (this.planes && this.planes.findNearbyRemotePlane) ? this.planes.findNearbyRemotePlane(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, 26) : null;
        if (nearFriend || nearRpPl) {
          this.ui.toast("Press [Shift+V] to ride as passenger in a friend's vehicle, or walk to your own rig!", true);
        } else {
          this.ui.toast("Walk closer to your rig to climb in! (Or open a Garage to summon it here)", true);
        }
        return;
      }
      this.onFoot = false; this.vehicle.hoodOpen = false; this.localAvatar.visible = false;
      // #21 Clean re-entry without text spam
    }
  },

  _getActiveGarageBay() {
    const px = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
    const pz = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
    const near = this.world.getNearbyTownInteraction(px, pz);
    if (near && (near.type === "garage" || near.type === "armory")) {
      const tw = near.town;
      const bx = (tw.garageX !== undefined) ? tw.garageX : ((tw.armoryX !== undefined) ? tw.armoryX : tw.x);
      const bz = (tw.garageZ !== undefined) ? tw.garageZ : ((tw.armoryZ !== undefined) ? tw.armoryZ : tw.z);
      return { x: bx, z: bz, name: tw.name || "Town" };
    }
    let best = null, bestD = 36;
    for (const t of KK.TOWNS) {
      if (!t.hasGarage) continue;
      const gxT = (t.garageX !== undefined) ? t.garageX : t.x;
      const gzT = (t.garageZ !== undefined) ? t.garageZ : t.z;
      const d = Math.hypot(gxT - px, gzT - pz);
      if (d < bestD) { bestD = d; best = { x: gxT, z: gzT, name: t.name || "Town" }; }
    }
    if (best) return best;
    if (this.fatApeFarm && this.fatApeFarm.isNearFatApe(px, pz)) return { x: px + 4.5, z: pz + 4.5, name: "Farm Workshop" };
    if (this.buttonsMesa && this.buttonsMesa.isNearButtons(px, pz)) return { x: px + 4.5, z: pz + 4.5, name: "Mesa Outpost" };
    if (this.housingDistrict && this.housingDistrict.cfg) {
      const gxS = this.housingDistrict.cfg.x + 36, gzS = this.housingDistrict.cfg.z + 88;
      if (Math.hypot(px - gxS, pz - gzS) < 26) return { x: gxS, z: gzS, name: "Solnechny Town Garage" };
    }
    return null;
  },

  _recallVehicleToActiveGarage(onlyIfFar = true, showToast = true) {
    const bay = this._getActiveGarageBay();
    if (!bay || !this.vehicle) return false;
    const isOversizedRatte = !!(this.vehicle.vState && this.vehicle.vState.vehicleId === "p1000_ratte");
    const dist = Math.hypot(this.vehicle.pos.x - bay.x, this.vehicle.pos.z - bay.z);
    if (onlyIfFar && dist < 30 && !isOversizedRatte) return false;
    // Safely clear any cross-island boat/trailer attachments and deliver vehicle to THIS garage!
    if (this.boats) {
      if (this.boats.activeBoat) this.boats.activeBoat = null;
      const ownM = this.boats.findLocalMountedBoat ? this.boats.findLocalMountedBoat() : null;
      if (ownM && this.boats.autoUnstrapVehicle) this.boats.autoUnstrapVehicle(ownM.boat, this.vehicle, null, null);
    }
    this.walkingOnBoat = null;
    this.remoteBoatMount = null;
    this.carriedByPeerId = null;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    // Offset slightly from player if standing right on the bay center — or place oversized 35m Ratte outside the garage yard!
    let sx = bay.x, sz = bay.z;
    if (isOversizedRatte) {
      sx = bay.x + 28.0;
      sz = bay.z + 24.0;
    } else if (this.onFoot && Math.hypot(this.playerFoot.x - sx, this.playerFoot.z - sz) < 3.6) {
      sx += 4.2; sz += 1.2;
    }
    const ty = this.world.getTerrainInfo(sx, sz, true).height;
    this.vehicle.pos.set(sx, ty + (isOversizedRatte ? 1.55 : 1.15), sz);
    this.vehicle.vel.set(0, 0, 0);
    this.vehicle.angVel.set(0, 0, 0);
    this.vehicle.quat.identity();
    this.vehicle.inWaterDepth = 0;
    this.vehicle.hydrolocked = false;
    if (this.trailer && this.trailer.hitched) {
      this.trailer.pos.set(sx, ty + 1.1, sz - 7.5);
      this.trailer.vel.set(0, 0, 0);
    }
    if (this.vehicleRig) {
      this.world.toLocal(this.vehicle.pos.x, this.vehicle.pos.y, this.vehicle.pos.z, this.vehicleRig.root.position);
      this.vehicleRig.root.quaternion.copy(this.vehicle.quat);
    }
    if (showToast && this.ui) {
      const cName = (this.vehicle.spec && this.vehicle.spec.name) ? this.vehicle.spec.name : "Vehicle";
      this.ui.toast(`🚗 Delivered ${cName} to ${bay.name} Garage!`);
    }
    return true;
  },

  isInGarageZone() {
    return !!this._getActiveGarageBay();
  },

  buyBoat(boatId) {
    const b = KK.BOATS[boatId];
    if (!b) return;
    if (this.ownedBoats[boatId]) { this.ui.toast("You already own this boat!"); return; }
    if (this.money < b.price) { this.ui.toast(`Need $${b.price.toLocaleString()} to unlock ${b.name}!`, true); return; }
    this.money -= b.price;
    this.ownedBoats[boatId] = true;
    if (this.audio) this.audio.playCash();
    this._saveProgress(true);
    this.ui.renderHarbor();
    this.ui.toast(`UNLOCKED ${b.name}! Click SUMMON TO WATER to launch it into the harbor!`);
  },

  summonAndOptionallyBoardBoat(boatId, autoBoard = false) {
    const bSpec = KK.BOATS && KK.BOATS[boatId];
    const isDev = !!(this.isDevVerifiedUser && this.isDevVerifiedUser());
    if (!this.ownedBoats[boatId] && !(bSpec && bSpec.devOnly && isDev)) { this.ui.toast("Unlock this boat first!", true); return; }
    const portInfo = this.activeHarborPort || (this.boats && this.boats.findNearbyPort(
      this.onFoot ? this.playerFoot.x : this.vehicle.pos.x,
      this.onFoot ? this.playerFoot.z : this.vehicle.pos.z, 90
    ));
    if (!portInfo || !portInfo.port) { this.ui.toast("You must be at an Ocean Port Boat Summon Pad!", true); return; }
    const boat = this.boats.summonBoatAtPort(boatId, portInfo.port);
    if (!boat) return;
    this.ui.toast(`${boat.spec.name} launched into ${portInfo.port.name} water! Your vehicle remains parked safely.`);
    if (autoBoard) {
      this.ui.closeModal();
      this.boardBoat(boat);
    } else {
      this.ui.renderHarbor();
    }
  },

  mountCurrentCarOnBoat(boatId) {
    const boat = this.boats && this.boats.spawnedBoats.find((x) => x.id === boatId);
    if (!boat) { this.ui.toast("Summon the boat into the harbor first!", true); return; }
    if (this.boats.mountLocalVehicle(boat, this.vehicle, this.ui, this.audio, this.network.remotePlayers)) {
      this.remoteBoatMount = null;
      this.ui.closeModal();
      this.boardBoat(boat);
    }
  },

  repairBoatAtHarbor(boatId) {
    const boat = this.boats && this.boats.spawnedBoats.find((x) => x.id === boatId);
    if (!boat) { this.ui.toast("Vessel is not currently launched.", true); return; }
    const wasSunk = !!(boat.sunk || boat.sinking);
    if (this.boats.repairBoatAtPort) this.boats.repairBoatAtPort(boat, this);
    if (wasSunk) {
      const portInfo = this.activeHarborPort || (this.boats && this.boats.findNearbyPort(
        this.onFoot ? this.playerFoot.x : this.vehicle.pos.x,
        this.onFoot ? this.playerFoot.z : this.vehicle.pos.z, 90
      ));
      if (portInfo && portInfo.port) this.boats.summonBoatAtPort(boatId, portInfo.port);
    }
    this.ui.renderHarbor();
  },

  // v18.3 ULTRA-SIMPLE SHIP HELM [SPACE]: Enter or Exit Helm (ANYONE can drive!)
  toggleShipHelm() {
    if (!this.boats) return;
    if (this.boats.activeBoat) {
      if (this.boats.activeBoat.sinking || this.boats.activeBoat.sunk) {
        if (this.coastGuardRescueToNearestPort) {
          this.coastGuardRescueToNearestPort(`Abandoned sinking ${this.boats.activeBoat.spec ? this.boats.activeBoat.spec.name : "ship"}`);
        }
        return;
      }
      this.stepOntoBoatDeckOrDisembark();
      return;
    }
    if (this.walkingOnBoat && this.walkingOnBoat.boat) {
      let b = this.walkingOnBoat.boat;
      if (b.sinking || b.sunk) {
        if (this.coastGuardRescueToNearestPort) {
          this.coastGuardRescueToNearestPort(`Abandoned sinking ${b.spec ? b.spec.name : "ship"}`);
        }
        return;
      }
      if (this.walkingOnBoat.isRemote) {
        b = this.boats.claimRemoteBoatForHelm(b);
      }
      if (b && !b.sinking && !b.sunk) this.boardBoat(b);
      return;
    }
    if (this.onFoot) {
      const nb = this.boats.findNearbyBoat(this.playerFoot.x, this.playerFoot.z, 22, true);
      if (nb && nb.boat && !nb.boat.sinking && !nb.boat.sunk) {
        const b = nb.isRemote ? this.boats.claimRemoteBoatForHelm(nb.boat) : nb.boat;
        if (b) this.boardBoat(b);
      }
    }
  },

  // v18.3 SATISFYING IGNITION [I] WITH REALISTIC STARTER CRANK PAUSE + AUTO-LOCK ON SHIP DECKS!
  toggleVehicleIgnition() {
    if (this.onFoot || this.ridingWithPeerId || (this.boats && this.boats.activeBoat)) return;
    if (this._introEngineLocked) {
      this._introCrankCount = (this._introCrankCount || 0) + 1;
      this.vehicle.ignitionOn = false;
      this.vehicle.engineRunning = false;
      this.cameraShake = Math.max(this.cameraShake || 0, 0.24);
      const engSp = KK.ENGINES && KK.ENGINES[this.vehicle.vState.engineId];
      const isDiesel = !!(engSp && engSp.fuelType === "diesel");
      if (this.audio && this.audio.playEngineStarter) {
        this.audio.playEngineStarter(0.42, isDiesel, engSp, this.vehicle.spec && this.vehicle.spec.id, this.vehicle.coolantTemp);
      }
      const msgs = [
        "🔑 *KRR-KRR-KRR!* Starter won't catch! Keep mashing [I]!",
        "🔑 *CHUG-CLUNK!* Acoustic interference — keep cranking [I]!",
        "🔑 *KRR-SPUTTER!* Almost... come on, turn over! [I]!"
      ];
      if (this.ui) this.ui.toast(msgs[(this._introCrankCount - 1) % msgs.length], true);
      return;
    }
    if (this._engineCrankingTimer > 0) {
      this._engineCrankingTimer = 0;
      this.vehicle.ignitionOn = false;
      this.vehicle.engineRunning = false;
      this.ui.toast("Engine Ignition [I]: OFF");
      return;
    }
    const wantOn = !this.vehicle.ignitionOn;
    if (!wantOn) {
      const wasRunning = !!this.vehicle.engineRunning;
      this.vehicle.ignitionOn = false;
      if (wasRunning && this.audio && this.audio.playEngineShutdown) {
        this.audio.playEngineShutdown(KK.ENGINES && KK.ENGINES[this.vehicle.vState.engineId], this.vehicle.spec && this.vehicle.spec.id);
      }
      if (this.planes && this.planes.getDriveableSurfaceAt) {
        const gInfoP = this.world ? this.world.getTerrainInfo(this.vehicle.pos.x, this.vehicle.pos.z, false) : null;
        const baseGHP = gInfoP ? gInfoP.height : this.vehicle.pos.y;
        const onPlane = this.planes.getDriveableSurfaceAt(this.vehicle.pos.x, this.vehicle.pos.z, baseGHP, this.vehicle.pos.y + 2.0);
        if (onPlane && onPlane.plane && !onPlane.plane.loadedLocalVehicle) {
          if (this.planes.mountLocalVehicle(onPlane.plane, this.vehicle, this.ui, this.audio, { keepRampOpen: true })) return;
        }
      }
      if (this.boats && !this.boats.findLocalMountedBoat() && !this.remoteBoatMount) {
        const under = this.boats.findBoatUnderPoint(this.vehicle.pos.x, this.vehicle.pos.z, true);
        if (under && under.boat) {
          if (this.boats.spawnedBoats.includes(under.boat)) {
            if (this.boats.autoSnapAndStrapVehicle(under.boat, this.vehicle, this.ui, this.audio, this.network.remotePlayers)) return;
          } else if (under.boat.ownerPeerId) {
            this._tryBoardRemoteBoatWithVehicle(under.boat, under.boat.ownerPeerId);
            return;
          }
        }
      }
      this.ui.toast("Engine Ignition [I]: OFF");
    } else {
      if (this.planes && this.planes.spawnedPlanes) {
        const strappedPlane = this.planes.spawnedPlanes.find((p) => p && p.loadedLocalVehicle);
        if (strappedPlane) {
          strappedPlane.loadedLocalVehicle = false;
          this.vehicle.ignitionOn = true;
          if (this.audio && this.audio.playWrench) this.audio.playWrench();
          this.ui.toast(strappedPlane.rampOpen
            ? `🔓 IGNITION ON — Vehicle unstrapped inside ${strappedPlane.spec.name}! Drive straight down the ramp!`
            : `🔓 IGNITION ON — Vehicle unstrapped inside ${strappedPlane.spec.name}! (Ramp is CLOSED — open [U] from cockpit before driving out!)`, !strappedPlane.rampOpen);
          return;
        }
      }
      if (this.boats) {
        const ownM = this.boats.findLocalMountedBoat();
        if (ownM) {
          this.vehicle.ignitionOn = true;
          this.boats.autoUnstrapVehicle(ownM.boat, this.vehicle, this.ui, this.audio);
          return;
        }
        if (this.remoteBoatMount) {
          this.vehicle.ignitionOn = true;
          const rb = this.boats.remoteBoats.get(this.remoteBoatMount.ownerPeerId);
          this.remoteBoatMount = null;
          if (this.audio && this.audio.playWrench) this.audio.playWrench();
          this.ui.toast((rb && rb.deckLocked)
            ? "🔓 IGNITION ON — Car unlocked! (Ramp is CLOSED [U] — open ramp or you'll ram it!)"
            : "🔓 IGNITION ON — Car unlocked! Vroom off the ship!", !!(rb && rb.deckLocked));
          return;
        }
      }
      // Realistic starter-motor cranking pause tailored to engine class (exotic fast-crank / heavy diesel lug / cold)
      const engSp = KK.ENGINES && KK.ENGINES[this.vehicle.vState.engineId];
      const isDiesel = !!(engSp && engSp.fuelType === "diesel");
      const arch = (this.audio && this.audio._classifyStarterArchetype) ? this.audio._classifyStarterArchetype(engSp, isDiesel) : (isDiesel ? "diesel" : "compact");
      const crankDur = arch === "heavy_diesel" ? 1.08 : (arch === "exotic" ? 0.66 : (isDiesel ? 0.90 : 0.74));
      this._engineCrankingTimer = crankDur;
      this.vehicle.ignitionOn = false;
      this.vehicle.engineRunning = false;
      if (this.audio && this.audio.playEngineStarter) {
        this.audio.playEngineStarter(crankDur, isDiesel, engSp, this.vehicle.spec && this.vehicle.spec.id, this.vehicle.coolantTemp);
      }
      this.ui.toast("🔑 Cranking starter...");
    }
  },

  boardBoat(boat) {
    if (!boat || !this.boats) return;
    this.boats.activeBoat = boat;
    this.walkingOnBoat = null;
    this.onFoot = false;
    this.mouseAimHeld = false;
    if (this.localAvatar) this.localAvatar.visible = false;
    this.ui.toast(`⚓ AT THE HELM: ${boat.spec.name}! [WASD] Drive • [U] Open/Close Ramp • [L/K] Lights • [SPACE] Exit Helm`);
    this.showContextualTip("naval", "⚓ FIELD TIP — NAVAL HELM & OPEN OCEAN", [
      "* Welcome aboard! [WASD] steers & throttles, [U] opens/closes barge ramps (drive vehicles straight onto Serna & Zubr decks!), [P] drops anchor, and [Space] lets you walk the deck.",
      "* Open ocean hazards are real: watch your barometer for Cat 1–5 Hurricanes (calm eye in the center!) and sonar alerts for abyssal sea cryptids like El Gran Maja, The Bloop, and the Ghost Yamato."
    ]);
  },

  stepOntoBoatDeckOrDisembark() {
    if (!this.boats || !this.boats.activeBoat) return;
    const b = this.boats.activeBoat;
    if (b.sinking || b.sunk) {
      if (this.coastGuardRescueToNearestPort) {
        this.coastGuardRescueToNearestPort(`Abandoned sinking ${b.spec ? b.spec.name : "ship"}`);
      }
      return;
    }
    if (b.spec && b.spec.walkBounds) {
      this.boats.activeBoat = null;
      const hl = b.spec.helmLocal || { x: 0, z: 0 };
      const clamped = this.boats.clampToWalkDeck(b, hl.x * 0.72, hl.z - 2.0);
      this.walkingOnBoat = { boat: b, isRemote: false, ownerPeerId: null, lx: clamped.x, lz: clamped.z };
      this.onFoot = true;
      if (this.localAvatar) this.localAvatar.visible = true;
      const wP = this.boats.boatLocalToWorld(b, clamped.x, b.spec.deckY + 0.12, clamped.z);
      this.playerFoot.x = wP.x; this.playerFoot.y = wP.y; this.playerFoot.z = wP.z;
      this.ui.toast(`Walking on ${b.spec.name} deck! [F] near Helm to retake bridge, [F] near car to board turret/cab, or [F] at ramp to step ashore.`);
      return;
    }
    this.disembarkBoat();
  },

  disembarkBoat() {
    if (!this.boats || !this.boats.activeBoat) return;
    const b = this.boats.activeBoat;
    // Patch 5: Prevent accidentally dumping car/player into deep open ocean from small boats!
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const rawH = this.world ? this.world.getTerrainInfo(b.gx, b.gz, false).height : seaL;
    const nearPort = this.boats.findNearbyPort ? this.boats.findNearbyPort(b.gx, b.gz, 65) : null;
    if (rawH < seaL - 2.0 && !nearPort) {
      const nowMs = performance.now();
      if (!this._deepBoatExitWarnAt || (nowMs - this._deepBoatExitWarnAt) > 3200) {
        this._deepBoatExitWarnAt = nowMs;
        if (this.ui) this.ui.toast("⚠ DEEP OCEAN! Press [F] or [Space] again within 3s for Coast Guard Rescue to nearest Harbor!", true);
        return;
      }
      this._deepBoatExitWarnAt = 0;
      if (this.coastGuardRescueToNearestPort) {
        this.coastGuardRescueToNearestPort("Evacuated from open ocean");
        return;
      }
    }
    this.boats.activeBoat = null;
    this.walkingOnBoat = null;
    if (this.boats.getLocalMountedEntry(b)) {
      if (!this.boats.unmountLocalVehicle(b, this.vehicle, this.ui, this.audio, !b.deckLocked)) {
        this.boats.activeBoat = b;
        return;
      }
    }
    this.ui.toast(`Disembarked ${b.spec.name}! Returned to ${this.vehicle.spec.name}.`);
  },

  _tryBoardRemoteBoatWithVehicle(rb, ownerPeerId) {
    if (!rb || !rb.spec || !rb.spec.maxPayloadKg) {
      this.ui.toast(`${rb ? rb.spec.name : "Boat"} cannot carry vehicles!`, true);
      return false;
    }
    if (rb.deckLocked) {
      this.ui.toast(`Shipmaster has the deck LOCKED! Ask them to press [U] to lower the ramp & unlock!`, true);
      return false;
    }
    const chk = this.boats.canMountVehicle(rb, this.vehicle, this.network.remotePlayers);
    if (!chk.ok) { this.ui.toast(chk.reason, true); return false; }
    this.remoteBoatMount = {
      ownerPeerId, boatId: rb.id, bayIdx: chk.bay.bayIdx,
      bx: chk.bay.x, bz: chk.bay.z, deckY: rb.spec.deckY, label: chk.bay.label
    };
    this.vehicle.hydrolocked = false;
    this.vehicle.inWaterDepth = 0;
    this.vehicle.vel.set(0, 0, 0);
    this.vehicle.angVel.set(0, 0, 0);
    if (this.audio && this.audio.playWrench) this.audio.playWrench();
    this.ui.toast(`BOARDED ${rb.spec.name} [${chk.bay.label}]! Stay inside to fire turrets or press [F] to walk the deck!`);
    return true;
  },

  handleContextInteract() {
    if (this.playerDead) return true;
    if (this.boats && this.boats.activeBoat) {
      this.stepOntoBoatDeckOrDisembark();
      return true;
    }

    // Walking on a moving boat deck: [F] near car boards car, [F] near shore steps ashore, [F] on own boat retakes helm!
    if (this.walkingOnBoat && this.onFoot) {
      const wb = this.walkingOnBoat;
      const b = wb.boat;
      if (!b || b.sinking || b.sunk) {
        if (this.coastGuardRescueToNearestPort) {
          this.coastGuardRescueToNearestPort(`Abandoned sinking ${b && b.spec ? b.spec.name : "ship"}`);
        }
        return true;
      }
      const dCar = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
      if (dCar < 6.5) {
        this.walkingOnBoat = null;
        this.onFoot = false;
        if (this.localAvatar) this.localAvatar.visible = false;
        this.ui.toast(`Boarded ${this.vehicle.spec.name} on deck! Turrets live — if deck is UNLOCKED [U], drive [W] to roll off!`);
        return true;
      }
      // Step ashore if near bow ramp & land is close
      const shorePt = this.boats.boatLocalToWorld(b, 0, 0, b.spec.len * 0.56 + 3.0);
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const shoreH = this.world.getTerrainInfo(shorePt.x, shorePt.z, false).height;
      if (wb.lz > (b.spec.walkBounds.maxZ - 4.0) && shoreH >= seaL - 0.8) {
        this.walkingOnBoat = null;
        this.playerFoot.x = shorePt.x; this.playerFoot.z = shorePt.z; this.playerFoot.y = shoreH;
        this.ui.toast(`Stepped ashore off ${b.spec.name}!`);
        return true;
      }
      if (!wb.isRemote) {
        this.boardBoat(b);
        return true;
      }
      // On a remote friend's boat: jump off into water or shore
      const sidePt = this.boats.boatLocalToWorld(b, (wb.lx >= 0 ? 1 : -1) * (b.spec.width * 0.55 + 2.5), 0, wb.lz);
      this.walkingOnBoat = null;
      this.playerFoot.x = sidePt.x; this.playerFoot.z = sidePt.z;
      this.playerFoot.y = Math.max(seaL, this.world.getTerrainInfo(sidePt.x, sidePt.z, false).height);
      this.ui.toast(`Stepped off ${b.spec.name}!`);
      return true;
    }

    if (this.isStrandedInOpenOcean && this.isStrandedInOpenOcean()) {
      this.coastGuardRescueToNearestPort("Airlifted from open ocean");
      return true;
    }
    if (this.isVehicleHydrolockedInWater && this.isVehicleHydrolockedInWater()) {
      this.emergencyTowNearestTown(true);
      return true;
    }

    // Sitting inside a car on a boat deck (strapped OR just parked!): [F] hops out onto the walkable boat deck!
    if (!this.onFoot && this.boats) {
      const ownM = this.boats.findLocalMountedBoat();
      if (!ownM && !this.remoteBoatMount) {
        const underCar = this.boats.findBoatUnderPoint(this.vehicle.pos.x, this.vehicle.pos.z);
        if (underCar && underCar.boat && underCar.boat.spec && underCar.boat.spec.walkBounds) {
          const b = underCar.boat;
          const isRem = !this.boats.spawnedBoats.includes(b);
          const cl = this.boats.clampToWalkDeck(b, underCar.lx + 2.4, underCar.lz);
          this.walkingOnBoat = { boat: b, isRemote: isRem, ownerPeerId: isRem ? b.ownerPeerId : null, lx: cl.x, lz: cl.z };
          this.onFoot = true;
          if (this.localAvatar) this.localAvatar.visible = true;
          this.ui.toast(`Stepped onto ${b.spec.name} deck! Walk to the Bridge Helm & press [F] to take command (tip: strap car [R]/[V] before sailing!).`);
          return true;
        }
      }
      if (ownM) {
        const b = ownM.boat;
        if (b.spec.walkBounds) {
          const cl = this.boats.clampToWalkDeck(b, ownM.entry.x + 2.6, ownM.entry.z);
          this.walkingOnBoat = { boat: b, isRemote: false, ownerPeerId: null, lx: cl.x, lz: cl.z };
          this.onFoot = true;
          if (this.localAvatar) this.localAvatar.visible = true;
          this.ui.toast(`Stepped out onto ${b.spec.name} deck! Press [F] to take the helm or re-enter your car.`);
          return true;
        }
      }
      if (this.remoteBoatMount) {
        const rb = this.boats.remoteBoats.get(this.remoteBoatMount.ownerPeerId);
        if (rb && rb.spec && rb.spec.walkBounds) {
          const cl = this.boats.clampToWalkDeck(rb, this.remoteBoatMount.bx + 2.6, this.remoteBoatMount.bz);
          this.walkingOnBoat = { boat: rb, isRemote: true, ownerPeerId: this.remoteBoatMount.ownerPeerId, lx: cl.x, lz: cl.z };
          this.onFoot = true;
          if (this.localAvatar) this.localAvatar.visible = true;
          this.ui.toast(`Walking on ${rb.spec.name} deck! Press [F] near your car to hop back in.`);
          return true;
        }
      }
    }

    const ix = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
    const iy = this.onFoot ? this.playerFoot.y : this.vehicle.pos.y;
    const iz = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
    if (this.planes) {
      const nearPlane = this.planes.findNearbyPlane(ix, iz, 20, iy, 3.6);
      if (nearPlane) {
        this.boardPlane(nearPlane.plane);
        return true;
      }
      const nearStrip = this.planes.findNearbyAirstrip(ix, iz, 20, true);
      if (nearStrip) {
        this.activeHangarStrip = nearStrip;
        this.ui.openModal("hangar");
        return true;
      }
    }
    if (this.boats) {
      const nearBoat = this.boats.findNearbyBoat(ix, iz, 34, true);
      if (nearBoat) {
        if (!nearBoat.isRemote) {
          this.boardBoat(nearBoat.boat);
          return true;
        } else if (this.onFoot) {
          // Climb aboard friend's moving ship deck (also works as Man-Overboard boarding ladder!)
          if (nearBoat.boat.spec && nearBoat.boat.spec.walkBounds) {
            const loc = this.boats.worldToBoatLocal(nearBoat.boat, ix, iz);
            const cl = this.boats.clampToWalkDeck(nearBoat.boat, loc.x, loc.z);
            this.walkingOnBoat = { boat: nearBoat.boat, isRemote: true, ownerPeerId: nearBoat.ownerPeerId, lx: cl.x, lz: cl.z };
            this.ui.toast(`Climbed aboard ${nearBoat.boat.spec.name}!`);
            return true;
          }
        } else {
          // Driving a car near a friend's unlocked ship -> load into free bay!
          if (this._tryBoardRemoteBoatWithVehicle(nearBoat.boat, nearBoat.ownerPeerId)) return true;
        }
      }
      const nearPort = this.boats.findNearbyPort(ix, iz, 48);
      if (nearPort) {
        this.activeHarborPort = nearPort;
        this.ui.openModal("harbor");
        return true;
      }
    }
    if (!this.onFoot) {
      const px = this.vehicle.pos.x, pz = this.vehicle.pos.z;
      if (this.fatApeFarm && this.fatApeFarm.isNearFatApe(px, pz)) { this.fatApeFarm.repairPlayerVehicle(this); return true; }
      if (this.fatApeFarm && this.fatApeFarm.isNearLamboTractor(px, pz)) { this.fatApeFarm.borrowLamboTractor(this); return true; }
      if (this.captainSlowBar && this.captainSlowBar.isNearParkedSandero(px, pz)) { this.captainSlowBar.stealDaciaSandero(this); return true; }
      if (this.captainSlowBar && this.captainSlowBar.isNearPubDock(px, pz)) { this.captainSlowBar.interactWithCaptainSlow(this); return true; }
      if (this.buttonsMesa && this.buttonsMesa.isNearButtons(px, pz)) { this.buttonsMesa.interactWithButtons(this); return true; }

      const canHoist = !!(this.trailer && this.trailer.hitched && (this.trailer.spec.isCarCarrier || this.trailer.trailerId === "flatbed_trailer") && !this.trailer.carriedCar);
      if (canHoist && ((this.milCamp && this.milCamp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24)) ||
                       (this.bm21Camp && this.bm21Camp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24)) ||
                       (this.shilkaCamp && this.shilkaCamp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24)))) {
        this.toggleCarCarrierLoad(); return true;
      }
      if (this.milCamp && this.milCamp.isNearCamp(px, pz)) { this.milCamp.interact(this); return true; }
      if (this.bm21Camp && this.bm21Camp.isNearCamp(px, pz)) { this.bm21Camp.interact(this); return true; }
      if (this.shilkaCamp && this.shilkaCamp.isNearCamp(px, pz)) { this.shilkaCamp.interact(this); return true; }

      const nearSup = this.findNearbySupportTrailer(px, pz, 11.5);
      if (nearSup) { this.serviceAtSupportTrailer(nearSup.owner); return true; }
      const nearGas = this.gasStations ? this.gasStations.getNearbyStation(px, pz, 11.5) : null;
      if (nearGas) {
        this.gasStations.refuelAtStation(nearGas, this);
        this.showContextualTip("refuel", "⛽ FIELD TIP — FUEL & EXPEDITION SUPPORT", [
          "* Tank topped off! You can refuel at any roadside gas station or town garage. For deep 200 km expeditions, hitch a Fuel & Repair Support Trailer from the Contracts Board [J]!"
        ]);
        return true;
      }
      // v18.5 INTERACTIVE LANTERN-LIT TROPIKA WARUNG PIT STOPS (Fuel Top-Up + Mud/Radiator Scrub + Radio Chatter!)
      if (this.world && this.world.tropikaWarungs) {
        for (const wr of this.world.tropikaWarungs) {
          if (Math.hypot(px - wr.x, pz - wr.z) < 13.5) {
            const vs = this.vehicle.vState;
            vs.fuel = Math.min(this.vehicle.spec.fuelCapacity, (vs.fuel || 0) + this.vehicle.spec.fuelCapacity * 0.45);
            vs.dirtLevel = 0; vs.snowLevel = 0;
            if (vs.health) vs.health.mudClog = 0;
            if (vs.parts && vs.parts.radiator) vs.parts.radiator.hp = Math.min(100, Math.max(vs.parts.radiator.hp, 88));
            if (this.vehicle.engineTemp !== undefined) this.vehicle.engineTemp = Math.min(this.vehicle.engineTemp, 82);
            const chatter = [
              "☕ Kopi & Solar topped off! Local radio: 'Careful on Gunung Api hairpins—sulfur mist ahead!'",
              "☕ Radiator scrubbed clean of volcanic mud! Warung owner: 'Pelan-pelan asal selamat, boss!'",
              "☕ Diesel topped off! Harbor radio: 'Menara Pantau spotted Coral Cay runners near Pulau Naga tonight...'",
              "☕ Mud washed & tank topped up! Trucker chatter: 'DT Trindad just rolled fresh Harimaus out on Pulau Batu Api!'"
            ];
            if (this.audio && this.audio.playImpact) this.audio.playImpact(0.18);
            this.ui.toast(`${wr.name}: ${chatter[Math.floor(Math.random() * chatter.length)]}`);
            return true;
          }
        }
      }
      if (this.housingDistrict && this.housingDistrict.isVehicleInTownGarage && this.housingDistrict.isVehicleInTownGarage(this.vehicle)) {
        this.ui.openModal("garage");
        return true;
      }
      const nearLm = this.world.getNearbyLandmark(px, pz);
      if (nearLm && !this.claimedLandmarks[nearLm.landmark.id]) { this.claimLandmarkCash(nearLm.landmark); return true; }

      const near = this.world.getNearbyTownInteraction(px, pz);
      if (near && near.type === "armory") { this.ui.openModal("gunshop"); return true; }
      if (near && near.type === "motel") { this.rentMotelRoom(near.town); return true; }
      if (near && near.type === "garage") { this.ui.openModal("garage"); return true; }
      if (near && near.type === "dock") {
        if (this.activeContract && !this.activeContract.pickedUp && near.town.id === this.activeContract.fromTown) {
          this.pickupContractCargo(); return true;
        }
        const loaded = this.vehicle.cargoCount + (this.trailer && this.trailer.hitched ? this.trailer.cargoCount : 0);
        if (this.activeContract && this.activeContract.pickedUp && !this.activeContract.toBar && near.town.id === this.activeContract.toTown && loaded > 0) {
          this.completeDelivery(); return true;
        }
        this.ui.openModal("contracts");
        return true;
      }
      return false;
    }

    const fx = this.playerFoot.x, fz = this.playerFoot.z;
    if (this.playerFoot.carryingCrate) {
      if (Math.hypot(fx - this.vehicle.pos.x, fz - this.vehicle.pos.z) < 5.5) {
        if (this.vehicle.cargoCount < this.vehicle.spec.cargoSlots) {
          this.vehicle.cargoCount++; this.vehicle.cargoType = this.playerFoot.carryingCrate.cargoType;
          this.vehicle.cargoStrapped = false;
          this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, false);
          this.playerFoot.carryingCrate = null; this.audio.playImpact(0.25);
          this.ui.toast("Loaded crate onto bed! Press [R] to STRAP IT DOWN before driving!");
        } else { this.ui.toast("Truck bed is FULL (" + this.vehicle.spec.cargoSlots + " max)!", true); }
      } else {
        this.entities.spawnLooseCrate(fx, fz, this.playerFoot.carryingCrate.cargoType);
        this.playerFoot.carryingCrate = null; this.ui.toast("Dropped crate on the ground.");
      }
      return true;
    }

    const nearCrate = this.entities.findNearestCrate(fx, fz, 3.2);
    if (nearCrate) {
      this.playerFoot.carryingCrate = { cargoType: nearCrate.cargoType };
      this.entities.removeCrate(nearCrate);
      this.ui.toast("Picked up crate! Walk to your truck bed & press [F] to load it.");
      return true;
    }

    const remFlat = this.findNearbyRemoteBlownWheel(fx, fz, 3.6);
    if (remFlat) { this.assistFriendTireSwapById(remFlat.rp.peerId, remFlat.wheelIdx); return true; }

    const blownIdx = this.findNearbyBlownWheel(fx, fz, 2.7);
    if (blownIdx >= 0) { this.swapTireAtWheel(blownIdx); return true; }

    if (this.fatApeFarm && this.fatApeFarm.isNearFatApe(fx, fz)) { this.fatApeFarm.repairPlayerVehicle(this); return true; }
    if (this.fatApeFarm && this.fatApeFarm.isNearLamboTractor(fx, fz)) { this.fatApeFarm.borrowLamboTractor(this); return true; }
    if (this.captainSlowBar && this.captainSlowBar.isNearParkedSandero(fx, fz)) { this.captainSlowBar.stealDaciaSandero(this); return true; }
    if (this.captainSlowBar && this.captainSlowBar.isNearPubDock(fx, fz)) { this.captainSlowBar.interactWithCaptainSlow(this); return true; }
    if (this.buttonsMesa && this.buttonsMesa.isNearButtons(fx, fz)) { this.buttonsMesa.interactWithButtons(this); return true; }
    if (this.milCamp && this.milCamp.isNearCamp(fx, fz)) { this.milCamp.interact(this); return true; }
    if (this.bm21Camp && this.bm21Camp.isNearCamp(fx, fz)) { this.bm21Camp.interact(this); return true; }
    if (this.shilkaCamp && this.shilkaCamp.isNearCamp(fx, fz)) { this.shilkaCamp.interact(this); return true; }

    const nearSupF = this.findNearbySupportTrailer(fx, fz, 9.5);
    if (nearSupF) { this.serviceAtSupportTrailer(nearSupF.owner); return true; }

    if (this._isAtEngineBay(fx, fz, this.vehicle)) {
      this.vehicle.hoodOpen = true; this.ui.openModal("field_repair");
        if (!this.tutorialComplete && this.tutorialStep === 3) {
          this.showTutorialDialog(["* Good as new. Patch up anything damaged, hop back in with [F], and finish that delivery to Outpost East!"]);
        }
        return true;
    }

    const nearGasF = this.gasStations ? this.gasStations.getNearbyStation(fx, fz, 11.5) : null;
    if (nearGasF) { this.gasStations.refuelAtStation(nearGasF, this); return true; }
    const nearLmFoot = this.world.getNearbyLandmark(fx, fz);
    if (nearLmFoot && !this.claimedLandmarks[nearLmFoot.landmark.id]) { this.claimLandmarkCash(nearLmFoot.landmark); return true; }

    if (this.housingDistrict && this.playerFoot) {
      const hItem = this.housingDistrict.findNearestInteractable(fx, this.playerFoot.y, fz);
      if (hItem) {
        this.housingDistrict.interact(hItem, this);
        return true;
      }
    }

    const nearTown = this.world.getNearbyTownInteraction(fx, fz);
    if (nearTown && nearTown.type === "armory") { this.ui.openModal("gunshop"); return true; }
    if (nearTown && nearTown.type === "motel") { this.rentMotelRoom(nearTown.town); return true; }
    if (nearTown && nearTown.type === "garage") { this.ui.openModal("garage"); return true; }
    if (nearTown && nearTown.type === "dock") {
      if (this.activeContract && !this.activeContract.pickedUp && nearTown.town.id === this.activeContract.fromTown) {
        this.pickupContractCargo(); return true;
      }
      if (this.activeContract && this.activeContract.pickedUp && !this.activeContract.toBar && nearTown.town.id === this.activeContract.toTown && this.vehicle.cargoCount > 0) {
        this.completeDelivery(); return true;
      }
      this.ui.openModal("contracts"); return true;
    }

    // #8 Only open co-op pit crew on [F] if NOT standing right beside your own car door!
    const dOwnF = Math.hypot(fx - this.vehicle.pos.x, fz - this.vehicle.pos.z);
    const remCarE = this.findNearbyRemoteCar(fx, fz, 5.2);
    if (remCarE && dOwnF > 5.0 && Math.hypot(fx - remCarE.gx, fz - remCarE.gz) < dOwnF && remCarE.onFoot) {
      this.coopTargetPeerId = remCarE.peerId; this.ui.openModal("coop_pit"); return true;
    }

    return false;
  },

  toggleStrapCargo() {
    if (this.vehicle.cargoCount <= 0) { this.ui.toast("No cargo in bed to strap down!"); return; }
    this.vehicle.cargoStrapped = !this.vehicle.cargoStrapped;
    this.vehicleRig.setCargoVisual(this.vehicle.cargoCount, this.vehicle.cargoType, this.vehicle.cargoStrapped);
    this.audio.playWrench();
    this.ui.toast(this.vehicle.cargoStrapped ? "Cargo STRAPPED tight!" : "Cargo UNSTRAPPED — careful on turns!");
  },

  // Pick the optimal anchor socket on YOUR vehicle (Front / Rear / Left / Right / Roof) facing the aimed target!
  _pickOptimalVehicleAnchor(targetGlobal) {
    const spec = this.vehicle.spec;
    const hL = spec.bodyLen * 0.50, hW = spec.bodyWidth * 0.52;
    const candidates = [
      { label: "FRONT BUMPER", local: new THREE.Vector3(0, 0.58,  hL) },
      { label: "REAR HITCH",   local: new THREE.Vector3(0, 0.58, -hL) },
      { label: "LEFT SIDE",    local: new THREE.Vector3(-hW, 0.65, 0) },
      { label: "RIGHT SIDE",   local: new THREE.Vector3( hW, 0.65, 0) },
      { label: "ROOF RACK",    local: new THREE.Vector3(0, spec.bodyHeight + 0.15, 0) }
    ];
    let best = candidates[0], bestD = 999999;
    for (const c of candidates) {
      const worldPt = c.local.clone().applyQuaternion(this.vehicle.quat).add(this.vehicle.pos);
      const d = worldPt.distanceTo(targetGlobal);
      if (d < bestD) { bestD = d; best = c; }
    }
    return best;
  },

  // CURSOR-AIMED DIRECTIONAL WINCH / PULLEY ([T] fires along crosshair ray -> optimal vehicle anchor!)
  attachWinch() {
    const maxReach = this.vehicle.vState.upgrades.hdWinch ? 120 : 62;
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    const camGlobal = new THREE.Vector3(
      this.camera.position.x + this.world.originX,
      this.camera.position.y,
      this.camera.position.z + this.world.originZ
    );

    // Helper: perpendicular distance of a global point from the center crosshair ray
    const scoreTarget = (gx, gy, gz, bonusCone = 1.0) => {
      const toT = new THREE.Vector3(gx - camGlobal.x, gy - camGlobal.y, gz - camGlobal.z);
      const along = toT.dot(camDir);
      if (along < 2.0 || along > maxReach + 18) return null;
      const distFromVeh = Math.hypot(gx - this.vehicle.pos.x, gz - this.vehicle.pos.z);
      if (distFromVeh < 2.5 || distFromVeh > maxReach) return null;
      const proj = camDir.clone().multiplyScalar(along);
      const perp = toT.sub(proj).length();
      const angleRad = Math.atan2(perp, along);
      if (angleRad > 0.24 * bonusCone) return null; // ~14 degree aim cone!
      return { angleRad, distFromVeh };
    };

    // Priority 1: Aimed LAN Friend Vehicle!
    let bestPeer = null, bestPeerScore = 99;
    for (const rp of this.network.remotePlayers.values()) {
      const sc = scoreTarget(rp.gx, rp.gy + 0.9, rp.gz, 1.35);
      if (sc && sc.angleRad < bestPeerScore) { bestPeerScore = sc.angleRad; bestPeer = { rp, dist: sc.distFromVeh }; }
    }
    if (bestPeer) {
      const targetVec = new THREE.Vector3(bestPeer.rp.gx, bestPeer.rp.gy + 0.9, bestPeer.rp.gz);
      const sock = this._pickOptimalVehicleAnchor(targetVec);
      this.vehicle.winch = {
        active: true, targetPeerId: bestPeer.rp.peerId, anchorPos: targetVec,
        localAttach: sock.local, attachLabel: sock.label, length: bestPeer.dist, reeling: 0
      };
      this.network.send({ type: "winch_update", active: true, targetPeerId: bestPeer.rp.peerId, length: bestPeer.dist });
      this.audio.playWrench();
      this.ui.toast(`RESCUE WINCH [${sock.label}] -> ${bestPeer.rp.callsign} (${Math.round(bestPeer.dist)}m)! Hold [T] to PULL THEM OUT (Hold [Space] to anchor brakes!) | [Y] Cut`);
      return;
    }

    // Priority 2: Aimed Tree or Boulder along crosshair!
    let bestObj = null, bestObjScore = 99;
    for (const c of this.world.activeColliders) {
      if (c.broken) continue;
      const sc = scoreTarget(c.x, c.y + 1.4, c.z, 1.15);
      if (sc && sc.angleRad < bestObjScore) { bestObjScore = sc.angleRad; bestObj = { x: c.x, y: c.y + 1.4, z: c.z, kind: c.kind, dist: sc.distFromVeh }; }
    }
    if (bestObj) {
      const targetVec = new THREE.Vector3(bestObj.x, bestObj.y, bestObj.z);
      const sock = this._pickOptimalVehicleAnchor(targetVec);
      this.vehicle.winch = {
        active: true, targetPeerId: null, anchorPos: targetVec,
        localAttach: sock.local, attachLabel: sock.label, length: bestObj.dist, reeling: 0
      };
      this.network.send({ type: "winch_update", active: true, anchorPos: { x: bestObj.x, y: bestObj.y, z: bestObj.z }, length: bestObj.dist });
      this.audio.playWrench();
      this.ui.toast(`WINCH [${sock.label}] -> ${bestObj.kind.toUpperCase()} (${Math.round(bestObj.dist)}m)! Hold [T] Reel, [Shift+T] Slack, [Y] Cut.`);
      return;
    }

    // Priority 3: Aimed Terrain Ground Anchor Stake! (Ray-march crosshair onto hillside/ground!)
    let hitGround = null;
    for (let step = 4; step <= maxReach + 12; step += 2.0) {
      const rx = camGlobal.x + camDir.x * step;
      const ry = camGlobal.y + camDir.y * step;
      const rz = camGlobal.z + camDir.z * step;
      const gh = this.world.getTerrainInfo(rx, rz, true).height;
      if (ry <= gh + 0.35) {
        const dVeh = Math.hypot(rx - this.vehicle.pos.x, rz - this.vehicle.pos.z);
        if (dVeh >= 3.5 && dVeh <= maxReach) {
          hitGround = new THREE.Vector3(rx, gh + 0.25, rz);
        }
        break;
      }
    }
    if (hitGround) {
      const dVeh = hitGround.distanceTo(this.vehicle.pos);
      const sock = this._pickOptimalVehicleAnchor(hitGround);
      this.vehicle.winch = {
        active: true, targetPeerId: null, anchorPos: hitGround,
        localAttach: sock.local, attachLabel: sock.label, length: dVeh, reeling: 0
      };
      this.network.send({ type: "winch_update", active: true, anchorPos: { x: hitGround.x, y: hitGround.y, z: hitGround.z }, length: dVeh });
      this.audio.playWrench();
      this.ui.toast(`GROUND ANCHOR WINCH [${sock.label}] (${Math.round(dVeh)}m)! Hold [T] Reel, [Shift+T] Slack, [Y] Cut.`);
      return;
    }

    this.ui.toast(`Aim crosshair at a tree, boulder, friend, or hillside within ${maxReach}m & press [T]!`, true);
  },

  // CAR-CARRIER TRAILER LOAD / UNLOAD ([5]) — Tow Broken Friends or Your Own Fleet Cars!
  toggleCarCarrierLoad() {
    if (this.carriedByPeerId) {
      this.carriedByPeerId = null;
      this.vehicle.pos.y += 0.6;
      this.vehicle.vel.set(0, 0, 0);
      this.audio.playWrench();
      this.ui.toast("Unloaded your vehicle off the Car-Carrier Trailer!");
      return;
    }
    const canHoistT72 = !!(this.trailer && (this.trailer.spec.isCarCarrier || this.trailer.trailerId === "flatbed_trailer"));
    // PRIORITY 0: Hoist the Secret Broken T-72 Relic onto your Car-Carrier or Flatbed Trailer!
    if (canHoistT72 && !this.trailer.carriedCar && this.milCamp && this.milCamp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24.0)) {
      if (this.ownedVehicles.t72) {
        this.ui.toast("You already restored the T-72B into your personal garage!", false);
        return;
      }
      this.startTimedWork("HOISTING 41.5T BROKEN T-72 RELIC ONTO TRAILER", [
        { label: "Rigging heavy steel tow chains to rusted T-72B hull...", dur: 2.6, sfx: "wrench" },
        { label: "Winching broken Soviet tank up hydraulic ramps...", dur: 3.2, sfx: "impact" },
        { label: "Locking heavy tie-downs — haul south to Buttons' Desert Mesa!", dur: 2.2, sfx: "wrench" }
      ], () => {
        this.trailer.carriedCar = { vid: "t72", col: "#3b4832", peerId: null, isT72Relic: true, label: "Broken T-72B Relic Hull" };
        this.trailerRig.setCarriedCarVisual(this.trailer.carriedCar);
        this.milCamp.setRelicVisible(false);
        this.audio.playCash();
        this.setWaypoint(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z, "Buttons' Desert Mesa (T-72 Restore)");
        this.ui.toast("BROKEN T-72 RELIC LOADED!! Haul it all the way south to Buttons' Desert Mesa (Watch wooden bridges!)!");
      });
      return;
    }
    if (canHoistT72 && !this.trailer.carriedCar && this.bm21Camp && this.bm21Camp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24.0)) {
      if (this.ownedVehicles.bm21) { this.ui.toast("You already restored the BM-21 Grad into your garage!"); return; }
      this.startTimedWork('HOISTING BROKEN BM-21 "GRAD" RELIC ONTO TRAILER', [
        { label: "Rigging heavy chains to Ural-4320 rocket chassis...", dur: 2.4, sfx: "wrench" },
        { label: "Winching BM-21 Grad up trailer ramps...", dur: 2.8, sfx: "impact" }
      ], () => {
        this.trailer.carriedCar = { vid: "bm21", col: "#43533a", peerId: null, isBm21Relic: true, label: 'Broken BM-21 "Grad" Relic' };
        this.trailerRig.setCarriedCarVisual(this.trailer.carriedCar);
        this.bm21Camp.setRelicVisible(false);
        this.audio.playCash();
        this.setWaypoint(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z, "Buttons' Desert Mesa (BM-21 Restore)");
        this.ui.toast('BM-21 "GRAD" RELIC LOADED!! Haul it to Buttons\'s Desert Mesa ($65,000 restore)!');
      });
      return;
    }
    if (canHoistT72 && !this.trailer.carriedCar && this.shilkaCamp && this.shilkaCamp.isNearRelic(this.trailer.pos.x, this.trailer.pos.z, 24.0)) {
      if (this.ownedVehicles.shilka) { this.ui.toast("You already restored the ZSU-23-4 Shilka into your garage!"); return; }
      this.startTimedWork('HOISTING BROKEN ZSU-23-4 "SHILKA" RELIC ONTO TRAILER', [
        { label: "Chaining GM-575 tracked hull to heavy recovery winch...", dur: 2.4, sfx: "wrench" },
        { label: "Winching ZSU-23-4 Shilka onto trailer deck...", dur: 2.8, sfx: "impact" }
      ], () => {
        this.trailer.carriedCar = { vid: "shilka", col: "#4a5942", peerId: null, isShilkaRelic: true, label: 'Broken ZSU-23-4 "Shilka" Relic' };
        this.trailerRig.setCarriedCarVisual(this.trailer.carriedCar);
        this.shilkaCamp.setRelicVisible(false);
        this.audio.playCash();
        this.setWaypoint(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z, "Buttons' Desert Mesa (Shilka Restore)");
        this.ui.toast('ZSU-23-4 "SHILKA" RELIC LOADED!! Haul it to Buttons\'s Desert Mesa ($70,000 restore)!');
      });
      return;
    }
    if (!this.trailer || !this.trailer.spec.isCarCarrier) {
      this.ui.toast("Buy & hitch the Car-Carrier Recovery Trailer inside Contracts [J] first!", true);
      return;
    }
    if (this.trailer.carriedCar) {
      const prev = this.trailer.carriedCar;
      this.trailer.carriedCar = null;
      this.trailerRig.setCarriedCarVisual(null);
      if (prev.peerId) {
        this.network.send({ type: "carrier_sync", targetPeerId: prev.peerId, carrierPeerId: this.network.peerId, sender: this.network.callsign, action: "unload" });
      }
      if (prev.isT72Relic && this.milCamp && !this.ownedVehicles.t72) {
        this.milCamp.setRelicVisible(true);
      }
      if (prev.isBm21Relic && this.bm21Camp && !this.ownedVehicles.bm21) this.bm21Camp.setRelicVisible(true);
      if (prev.isShilkaRelic && this.shilkaCamp && !this.ownedVehicles.shilka) this.shilkaCamp.setRelicVisible(true);
      this.audio.playWrench();
      this.ui.toast(`Unloaded ${prev.label || "vehicle"} off the Car-Carrier Trailer!`);
      return;
    }
    let bestPeer = null, bestD = 15.0;
    for (const rp of this.network.remotePlayers.values()) {
      const d = Math.hypot(rp.gx - this.trailer.pos.x, rp.gz - this.trailer.pos.z);
      if (d < bestD) { bestD = d; bestPeer = rp; }
    }
    if (bestPeer) {
      this.trailer.carriedCar = { vid: bestPeer.vehicleId, col: bestPeer.paintColor, peerId: bestPeer.peerId, label: bestPeer.callsign + "'s " + KK.VEHICLES[bestPeer.vehicleId].name };
      this.trailerRig.setCarriedCarVisual(null);
      this.network.send({ type: "carrier_sync", targetPeerId: bestPeer.peerId, carrierPeerId: this.network.peerId, sender: this.network.callsign, action: "load" });
      this.audio.playWrench();
      this.ui.toast(`Locked ${this.trailer.carriedCar.label} onto Car-Carrier Deck (Zero Duplicates)! Press [5] to unload.`);
      return;
    }
    const otherOwned = Object.keys(this.ownedVehicles).find((vid) => vid !== this.activeVehicleId);
    const loadVid = otherOwned || "uaz452";
    const loadCol = otherOwned ? this.ownedVehicles[otherOwned].paintColor : "#6e4b3a";
    this.trailer.carriedCar = { vid: loadVid, col: loadCol, peerId: null, label: otherOwned ? KK.VEHICLES[loadVid].name : "Broken Salvage Argent-452" };
    this.trailerRig.setCarriedCarVisual(this.trailer.carriedCar);
    this.audio.playWrench();
    this.ui.toast(`Loaded ${this.trailer.carriedCar.label} onto Car-Carrier Trailer! Press [5] to unload.`);
  },

  toggleFlashlight(forceState) {
    if (!this.onFoot) {
      if (this.ui) this.ui.toast("Step out of your vehicle [F] to use your handheld flashlight!", true);
      return;
    }
    this.flashlightOn = (typeof forceState === "boolean") ? forceState : !this.flashlightOn;
    if (this.audio && this.audio.playSwitch) this.audio.playSwitch();
    else if (this.audio && this.audio.playWrench) this.audio.playWrench();
    if (this.ui) {
      this.ui.toast(this.flashlightOn ? "🔦 Tactical Flashlight ON [L]" : "🔦 Tactical Flashlight OFF");
      if (this.ui.activeModal === "inventory") this.ui.renderInventory();
    }
  }

});
