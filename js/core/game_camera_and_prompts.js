// ============================================================================
// js/core/game_camera_and_prompts.js — Dynamic Multi-Mode Camera Controller, Context Prompts & Flight Controls HUD Card
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  _updateContextPrompt() {
    const el = this._elContextPrompt || (this._elContextPrompt = document.getElementById("context-prompt"));
    if (!el) return;
    const deckBar = this._elDeckBar || (this._elDeckBar = document.getElementById("boat-deck-bar"));
    const setDeckBar = (sig, html) => {
      if (!deckBar) return;
      if (!sig) {
        if (this._lastDeckBarSig !== "") { this._lastDeckBarSig = ""; deckBar.classList.add("hidden"); deckBar.innerHTML = ""; }
        return;
      }
      if (sig !== this._lastDeckBarSig) {
        this._lastDeckBarSig = sig;
        deckBar.innerHTML = html;
        deckBar.classList.remove("hidden");
      }
    };
    this._updatePlaneControlsCard();
    let prompt = "";
    const ejectArmedNow = !!(this._planeEjectConfirmUntil && performance.now() < this._planeEjectConfirmUntil);
    if (this.planes && this.planes.activePlane) {
      if (this.planes.activePlane.brokenUp) {
        const warnTxt = "🔥 AIRFRAME SPLIT IN TWO — PRESS [F] TO BAIL OUT (PARACHUTE)!";
        if (this._lastCtxPromptTxt !== warnTxt) { this._lastCtxPromptTxt = warnTxt; el.textContent = warnTxt; }
        el.classList.remove("hidden");
      } else if (ejectArmedNow) {
        const warnTxt = "⚠ EJECT ARMED — PRESS [F] AGAIN TO BAIL OUT!";
        if (this._lastCtxPromptTxt !== warnTxt) { this._lastCtxPromptTxt = warnTxt; el.textContent = warnTxt; }
        el.classList.remove("hidden");
      } else {
        this._lastCtxPromptTxt = "";
        el.classList.add("hidden");
      }
      return;
    }
    if (this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId)) {
      if (ejectArmedNow) {
        const warnTxt = "⚠ BAILOUT ARMED — PRESS [F] AGAIN TO SKYDIVE!";
        if (this._lastCtxPromptTxt !== warnTxt) { this._lastCtxPromptTxt = warnTxt; el.textContent = warnTxt; }
        el.classList.remove("hidden");
      } else {
        this._lastCtxPromptTxt = "";
        el.classList.add("hidden");
      }
      return;
    }
    if (this.onFoot && this.playerParachute && this.playerParachute.active) {
      const pTxt = this.playerParachute.deployed
        ? "🪂 Canopy OPEN • [WASD] Steer • [S] Flare • [SPACE] Cutaway / Fast-Fall"
        : "💨 FREEFALL DIVE • [WASD] Steer • [SPACE] Open Parachute";
      if (this._lastCtxPromptTxt !== pTxt) { this._lastCtxPromptTxt = pTxt; el.textContent = pTxt; }
      el.classList.remove("hidden");
      return;
    }
    if (this.planes) {
      const pxA = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
      const pyA = this.onFoot ? this.playerFoot.y : this.vehicle.pos.y;
      const pzA = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
      const npPl = this.planes.findNearbyPlane(pxA, pzA, 20, pyA, 3.6);
      if (npPl) {
        el.textContent = `[F] Board & Fly ${npPl.plane.spec.name}`;
        el.classList.remove("hidden");
        return;
      }
      if (this.onFoot && this.planes.findNearbyRemotePlane) {
        const nRpPl = this.planes.findNearbyRemotePlane(pxA, pyA, pzA, 26);
        if (nRpPl) {
          el.textContent = `[Shift+V] Board ${nRpPl.entry.callsign}'s ${nRpPl.spec.name} as Passenger (${nRpPl.spec.passengerSeats} Seats)`;
          el.classList.remove("hidden");
          return;
        }
      }
      // #10 Strictly inside the glowing square hangar pad!
      const nStrip = this.planes.findNearbyAirstrip(pxA, pzA, 20, true);
      if (nStrip) {
        el.textContent = `[F] Open ${nStrip.strip.name} Hangar`;
        el.classList.remove("hidden");
        return;
      }
    }
    if (this.boats && this.boats.activeBoat) {
      setDeckBar("", "");
      if (this.boats.activeBoat.sinking || this.boats.activeBoat.sunk) {
        el.textContent = "🚨 SHIP SINKING! Press [SPACE] or [F] to Abandon Ship (Coast Guard Rescue)";
        el.classList.remove("hidden");
      } else {
        el.classList.add("hidden");
      }
      return;
    }
    if (this.walkingOnBoat && this.onFoot) {
      const wb = this.walkingOnBoat;
      if (wb.boat && (wb.boat.sinking || wb.boat.sunk)) {
        setDeckBar("", "");
        el.textContent = "🚨 SHIP SINKING! Press [SPACE] or [F] for Coast Guard Rescue!";
        el.classList.remove("hidden");
        return;
      }
      const dCar = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
      const helmBtn = `<button class="btn primary" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_helm')">⚓ DRIVE SHIP [SPACE]</button>`;
      const carBtn = (dCar < 36) ? `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('board_car')">🚗 GET IN CAR [F]</button>` : '';
      const rBtn = (wb.boat.spec && wb.boat.spec.maxPayloadKg > 0) ? `<button class="btn" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_lock')">${wb.boat.deckLocked ? '⬇ OPEN RAMP [U]' : '⬆ CLOSE RAMP [U]'}</button>` : '';
      setDeckBar(`walk_${wb.boat.id}_${wb.boat.deckLocked}_${dCar < 36}`, helmBtn + carBtn + rBtn);
      el.textContent = `🚶 On ${wb.boat.spec.name} Deck • [SPACE] Drive Ship • [F] Get in Car • [U] Ramp`;
      el.classList.remove("hidden");
      return;
    }
    if (this.boats) {
      const ownM = !this.onFoot ? this.boats.findLocalMountedBoat() : null;
      if (ownM) {
        const startBtn = `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_ignition')">🔑 START ENGINE [I] (Unlock &amp; Go)</button>`;
        const outBtn   = `<button class="btn primary" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('step_deck')">🚶 STEP OUT [F]</button>`;
        setDeckBar(`ownm_${ownM.boat.id}_${ownM.boat.deckLocked}`, startBtn + outBtn);
        el.textContent = `🔒 CAR LOCKED in [${ownM.entry.label}] • [F] Step Out • [I] Start Engine to Unlock`;
        el.classList.remove("hidden");
        return;
      }
      if (!this.onFoot && !this.remoteBoatMount) {
        const underNow = this.boats.findBoatUnderPoint(this.vehicle.pos.x, this.vehicle.pos.z, true);
        if (underNow && underNow.boat) {
          const lockBtn = `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_ignition')">🔑 ENGINE OFF [I] (Auto-Lock to Bay)</button>`;
          const outBtn  = `<button class="btn" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('step_deck')">🚶 STEP OUT [F]</button>`;
          setDeckBar(`park_${underNow.boat.id}`, lockBtn + outBtn);
          el.textContent = `⚓ ON ${underNow.boat.spec.name} DECK • Turn OFF Ignition [I] to Auto-Lock Car!`;
          el.classList.remove("hidden");
          return;
        }
      }
      if (!this.onFoot && this.remoteBoatMount) {
        const startBtn = `<button class="btn accent" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_ignition')">🔑 START ENGINE [I] (Unlock &amp; Go)</button>`;
        const outBtn   = `<button class="btn primary" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('step_deck')">🚶 STEP OUT [F]</button>`;
        setDeckBar(`remm_locked`, startBtn + outBtn);
        el.textContent = `🔒 CAR LOCKED on Ship • [F] Step Out • [I] Start Engine to Unlock`;
        el.classList.remove("hidden");
        return;
      }
      setDeckBar("", "");
      const pxC = this.onFoot ? this.playerFoot.x : this.vehicle.pos.x;
      const pzC = this.onFoot ? this.playerFoot.z : this.vehicle.pos.z;
      const nb = this.boats.findNearbyBoat(pxC, pzC, 34, true);
      if (nb && nb.boat && !nb.boat.sinking && !nb.boat.sunk) {
        el.textContent = nb.isRemote
          ? (this.onFoot ? `[F] Climb Aboard ${nb.boat.spec.name}` : `[F] Load ${this.vehicle.spec.name} onto ${nb.boat.spec.name}`)
          : `[F] Board Helm of ${nb.boat.spec.name}`;
        el.classList.remove("hidden");
        return;
      }
      const np = this.boats.findNearbyPort(pxC, pzC, 48);
      if (np) {
        el.textContent = `[F] Open ${np.port.name} — Unlock & Summon Boats`;
        el.classList.remove("hidden");
        return;
      }
    }
    if (this.isStrandedInOpenOcean && this.isStrandedInOpenOcean()) {
      el.textContent = "🚁 Stranded in Open Ocean — Press [F] for Coast Guard Rescue (Nearest Harbor)";
      el.classList.remove("hidden");
      return;
    }
    if (this.isVehicleHydrolockedInWater && this.isVehicleHydrolockedInWater()) {
      el.textContent = "🌊 Engine Hydrolocked in Water — Press [F] for Emergency Tow to Nearest Town";
      el.classList.remove("hidden");
      return;
    }
    if (this.onFoot) {
      if (this.playerFoot.carryingCrate) {
        prompt = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z) < 5.5
          ? "[F] Load Crate into Flatbed" : "[E] Drop Crate on Ground";
      } else {
        const nearC = this.entities.findNearestCrate(this.playerFoot.x, this.playerFoot.z, 3.2);
        const atEngineBay = this._isAtEngineBay(this.playerFoot.x, this.playerFoot.z, this.vehicle);
        const dTruck = Math.hypot(this.playerFoot.x - this.vehicle.pos.x, this.playerFoot.z - this.vehicle.pos.z);
        const bIdxP = this.findNearbyBlownWheel(this.playerFoot.x, this.playerFoot.z, 2.7);
        const supFP = this.findNearbySupportTrailer(this.playerFoot.x, this.playerFoot.z, 9.5);
        const nearFrCar = this.findNearbyRemoteCar(this.playerFoot.x, this.playerFoot.z, 6.8);
        if (this.ridingWithPeerId) prompt = "[F] Hop Out of Friend's Car  |  [4] Throw Road Flare";
        else if (this.fatApeFarm && this.fatApeFarm.isNearFatApe(this.playerFoot.x, this.playerFoot.z)) prompt = "[E] Ask Fat Ape to Fix Your Car (FREE!)";
        else if (this.world && this.world.pepelBastions && this.world.pepelBastions.some((b) => Math.hypot(this.playerFoot.x - b.gateX, this.playerFoot.z - b.gateZ) < 38)) {
          const nbG = this.world.pepelBastions.find((b) => Math.hypot(this.playerFoot.x - b.gateX, this.playerFoot.z - b.gateZ) < 38);
          prompt = nbG && nbG.gateOpen ? `🔒 [N] Seal ${nbG.name} Steel Blast Gate` : `🔓 [N] Open ${nbG.name} Steel Blast Gate`;
        }
        else if (this.fatApeFarm && this.fatApeFarm.isNearLamboTractor(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Hop Into Fat Ape's Toroferro Tractor!";
        else if (this.captainSlowBar && this.captainSlowBar.isNearParkedSandero(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Steal Captain Slow's GD Niws Sander-5!";
        else if (this.captainSlowBar && this.captainSlowBar.isNearPubDock(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Talk to Captain Slow / Deliver Beer Kegs!";
        else if (this.buttonsMesa && this.buttonsMesa.isNearButtons(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Talk to Buttons (BTR-80 KPVT Rearm!)";
        else if (this.milCamp && this.milCamp.isNearCamp(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Inspect Broken T-72B Relic & Claim Stash!";
        else if (this.bm21Camp && this.bm21Camp.isNearCamp(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Inspect Broken BM-21 Grad Relic & Claim Stash!";
        else if (this.shilkaCamp && this.shilkaCamp.isNearCamp(this.playerFoot.x, this.playerFoot.z)) prompt = "[F] Inspect Broken ZSU-23-4 Shilka Relic & Claim Stash!";
        else if (this.findNearbyRemoteBlownWheel(this.playerFoot.x, this.playerFoot.z, 3.1)) {
          const rf = this.findNearbyRemoteBlownWheel(this.playerFoot.x, this.playerFoot.z, 3.1);
          prompt = `[F] Co-op Swap ${rf.rp.callsign}'s Blown ${rf.label} Tire (5s)!`;
        } else if (bIdxP >= 0) prompt = `[F] Swap Blown ${this.vehicle.spec.wheels[bIdxP].id} Tire with Spare (${this.vehicle.vState.spareTires || 0} left)`;
        else if (supFP) prompt = `[F] FULL REFUEL, TIRE SWAP & REPAIR AT ${supFP.owner} SUPPORT TRAILER!`;
        else if (nearC) prompt = "[F] Pick Up Loose Cargo Crate";
        else if (atEngineBay) prompt = this.vehicle.spec.rearEngine ? "[F] Rear Engine Repair" : "[F] Hood Field Repair";
        else if (dTruck < 6.5 && nearFrCar) prompt = `[F] Enter Your Rig  •  [Shift+V] Ride Shotgun with ${nearFrCar.callsign}`;
        else if (dTruck < 6.5) prompt = "[F] Enter Your Rig  •  [T] Hook Winch";
        else if (nearFrCar) prompt = `[Shift+V] Ride Shotgun with ${nearFrCar.callsign}${nearFrCar.onFoot ? "  •  [F] Co-op Pit Crew" : ""}`;
      }
      if (!prompt && this.playerFoot && this.playerFoot.sleeping) {
        prompt = `🛏️ Sleeping in ${this.playerFoot.sleeping.label || "Bed"} — Move [WASD] or press [Space] to get up`;
      }
      if (!prompt && this.playerFoot && this.playerFoot.seated) {
        prompt = `🛋️ Sitting on ${this.playerFoot.seated.label || "Seat"} — Move [WASD] or press [Space] to stand up`;
      }
      if (!prompt && this.housingDistrict && this.playerFoot) {
        const hItem = this.housingDistrict.findNearestInteractable(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z);
        if (hItem && hItem.getLabel) prompt = hItem.getLabel();
      }
      const nearLmF = this.world.getNearbyLandmark(this.playerFoot.x, this.playerFoot.z);
      if (!prompt && nearLmF && !this.claimedLandmarks[nearLmF.landmark.id]) {
        prompt = `[E] CLAIM $${nearLmF.landmark.rewardCash.toLocaleString()} STASH AT ${nearLmF.landmark.name.toUpperCase()}!`;
      }
      if (!prompt) {
        const nearTownF = this.world.getNearbyTownInteraction(this.playerFoot.x, this.playerFoot.z);
        if (nearTownF) {
          if (nearTownF.type === "armory") prompt = this.equippedWeaponId
            ? `🔫 [F] Gun Shop (${nearTownF.town.name}) • [H] Hold Up Vault (3★)`
            : `🔫 [F] Open Gun Shop & Armory (${nearTownF.town.name})`;
          else if (nearTownF.type === "motel") {
            const tod = this.weather ? this.weather.timeOfDay : 12;
            const canSleep = (tod >= 19.0 || tod < 5.5);
            prompt = canSleep
              ? `🛏️ [F] Rent Room & Sleep at ${nearTownF.town.name} Motel ($70 — Full HP + Partial Armor)`
              : `☀️ ${nearTownF.town.name} Motel — Too bright to sleep (Open 19:00–05:30)`;
          }
          else if (nearTownF.type === "garage") prompt = `[F] Open Garage (${nearTownF.town.name})`;
          else if (nearTownF.type === "dock") prompt = `[F] or [J] Open Delivery Contracts (${nearTownF.town.name})`;
        }
      }
    } else {
      const nearGasP = this.gasStations ? this.gasStations.getNearbyStation(this.vehicle.pos.x, this.vehicle.pos.z, 11.5) : null;
      if (nearGasP) prompt = nearGasP.outageTimer > 0 ? `AZS GAS STATION DESTROYED (OFFLINE ${Math.ceil(nearGasP.outageTimer)}s)` : `[F] Refuel at ${nearGasP.townName} AZS Gas Station`;
      if (!prompt && this.world && this.world.pepelBastions) {
        const nbG = this.world.pepelBastions.find((b) => Math.hypot(this.vehicle.pos.x - b.gateX, this.vehicle.pos.z - b.gateZ) < 38);
        if (nbG) prompt = nbG.gateOpen ? `🔒 [N] Seal ${nbG.name} Steel Blast Gate` : `🔓 [N] Open ${nbG.name} Steel Blast Gate`;
      }
      if (!prompt && this.world && this.world.tropikaWarungs) {
        for (const wr of this.world.tropikaWarungs) {
          if (Math.hypot(this.vehicle.pos.x - wr.x, this.vehicle.pos.z - wr.z) < 13.5) {
            prompt = `[F] Pit Stop at ${wr.name} (Fuel Top-Up + Volcanic Mud Wash + Local Radio)`;
            break;
          }
        }
      }
      if (!prompt && this.housingDistrict && this.housingDistrict.isVehicleInTownGarage && this.housingDistrict.isVehicleInTownGarage(this.vehicle)) {
        prompt = `🔧 [F] Solnechny Town Garage — Swap Vehicles, Repair & Tune Right Here!`;
      }
      const nearLm = this.world.getNearbyLandmark(this.vehicle.pos.x, this.vehicle.pos.z);
      if (nearLm && !this.claimedLandmarks[nearLm.landmark.id]) {
        prompt = `[E] CLAIM $${nearLm.landmark.rewardCash.toLocaleString()} STASH AT ${nearLm.landmark.name.toUpperCase()}!`;
      }
      const near = this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z);
      if (near) {
        if (near.type === "armory") prompt = `🔫 [F] Open Gun Shop & Armory (${near.town.name})`;
        else if (near.type === "motel") {
          const tod = this.weather ? this.weather.timeOfDay : 12;
          const canSleep = (tod >= 19.0 || tod < 5.5);
          prompt = canSleep
            ? `🛏️ [F] Rent Room & Sleep at ${near.town.name} Motel ($70 — Full HP + Partial Armor)`
            : `☀️ ${near.town.name} Motel — Too bright to sleep (Open 19:00–05:30)`;
        }
        else if (near.type === "garage") prompt = `[F] Open Garage (${near.town.name})`;
        else if (near.type === "dock") {
          const loadedCntP = this.vehicle.cargoCount + (this.trailer && this.trailer.hitched ? this.trailer.cargoCount : 0);
          if (this.activeContract && !this.activeContract.pickedUp && near.town.id === this.activeContract.fromTown) {
            prompt = `[F] LOAD CONTRACT CARGO AT ${near.town.name.toUpperCase()} DOCK!`;
          } else if (this.activeContract && this.activeContract.pickedUp && !this.activeContract.toBar && near.town.id === this.activeContract.toTown && loadedCntP > 0) {
            prompt = `[F] COMPLETE DELIVERY AT ${near.town.name.toUpperCase()} DOCK!`;
          } else {
            prompt = `[F] or [J] Open Delivery Contracts (${near.town.name})`;
          }
        }
      }
    }
    if (prompt) { el.textContent = prompt; el.classList.remove("hidden"); } else { el.classList.add("hidden"); }
  },

  _updatePlaneControlsCard() {
    // Removed [H] plane controls card (#26) — controls are already accessible via bottom HUD button
    const card = this._elPlaneCard || (this._elPlaneCard = document.getElementById("plane-controls-card"));
    if (card && !card.classList.contains("hidden")) {
      card.classList.add("hidden");
      this._lastPlaneCardSig = "hidden";
    }
  },

  _updateCamera(dt, focusLocal) {
    // 0. v19.4 ZERO-JITTER AVIATION CAMERA MODES (Pilot OR Multiplayer Passenger aboard a friend's plane!)
    const camPlaneObj = (this.planes && this.planes.activePlane)
      ? this.planes.activePlane
      : ((this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId)) ? this.planes.remotePlanes.get(this.ridingPlanePeerId) : null);
    if (camPlaneObj) {
      const retP = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retP && !retP.classList.contains("hidden")) retP.classList.add("hidden");
      const ap = camPlaneObj;
      const isPassOnly = !(this.planes && this.planes.activePlane === ap);
      // Anchor directly to exact rendered mesh position THIS frame (eliminates 1-frame high-speed Mach 1 jitter!)
      const px = ap.mesh ? ap.mesh.position.x : focusLocal.x;
      const py = ap.mesh ? ap.mesh.position.y : focusLocal.y;
      const pz = ap.mesh ? ap.mesh.position.z : focusLocal.z;
      const qP = ap.quat ? this._tmpQ1.copy(ap.quat) : this._tmpQ1.setFromEuler(this._tmpEuler.set(ap.pitch || 0, ap.yaw || 0, ap.roll || 0, "YXZ"));
      const fwdP = this._tmpCamFwd.set(0, 0, 1).applyQuaternion(qP).normalize();
      const upP  = this._tmpCamRight.set(0, 1, 0).applyQuaternion(qP).normalize();
      const spdKmhNow = ap.speedKmh || (Math.hypot(ap.vx || 0, ap.vy || 0, ap.vz || 0) * 3.6);
      const maxKmhRef = Math.max(200, (ap.spec && ap.spec.maxKmh) || 800);
      const spdBoost = Math.min(18, Math.max(0, (spdKmhNow / maxKmhRef - 0.30) * 24));
      const targetFov = (!isPassOnly && this.planeCamMode === 1 ? 72 : 62) + spdBoost;
      const activeModeP = isPassOnly ? (this.passengerPlaneCamMode || 0) : this.planeCamMode;
      const wantNear = (activeModeP === 1) ? 0.08 : 0.5;
      if (Math.abs(this.camera.fov - targetFov) > 0.08 || Math.abs(this.camera.near - wantNear) > 0.01) {
        this.camera.fov += (targetFov - this.camera.fov) * (1.0 - Math.exp(-3.0 * dt));
        this.camera.near = wantNear;
        this.camera.updateProjectionMatrix();
      }
      if (activeModeP === 1) {
        // Clip-free Pilot Cockpit View (#46): tighter head-look bounds + 0.08m near plane + forward eye clearance
        const eyeDef = (ap.mesh && ap.mesh.userData && ap.mesh.userData.cockpitEye) || null;
        const cX = eyeDef ? eyeDef.x : ((ap.id === "su34" || ap.id === "sokol700") ? 0.44 : 0);
        const cY = (eyeDef ? eyeDef.y : 1.48) + 0.05;
        const cZ = (eyeDef ? eyeDef.z : 4.25) + 0.14;
        this.camOrbitYaw = Math.max(-1.65, Math.min(1.65, this.camOrbitYaw));
        this.camOrbitPitch = Math.max(-0.52, Math.min(0.68, this.camOrbitPitch));
        const eyeOff = this._tmpLocalAim.set(cX, cY, cZ).applyQuaternion(qP);
        this.camera.position.set(px + eyeOff.x, py + eyeOff.y, pz + eyeOff.z);
        this.camera.up.copy(upP);
        const lookLocal = this._tmpLookLocal.set(
          Math.sin(this.camOrbitYaw) * Math.cos(this.camOrbitPitch),
          -Math.sin(this.camOrbitPitch),
          Math.cos(this.camOrbitYaw) * Math.cos(this.camOrbitPitch)
        ).applyQuaternion(qP);
        this.camera.lookAt(
          this.camera.position.x + lookLocal.x * 80,
          this.camera.position.y + lookLocal.y * 80,
          this.camera.position.z + lookLocal.z * 80
        );
      } else {
        // Smooth War Thunder Dynamic Chase Cam: wingspan-scaled distance, damped G-pullback & overspeed shake
        if (!this._planeChaseFwd) this._planeChaseFwd = fwdP.clone();
        const followAlpha = 1.0 - Math.exp(-6.2 * dt);
        this._planeChaseFwd.lerp(fwdP, followAlpha).normalize();
        const horizLen = Math.hypot(this._planeChaseFwd.x, this._planeChaseFwd.z);
        const baseYaw = horizLen > 0.08 ? Math.atan2(this._planeChaseFwd.x, this._planeChaseFwd.z) : (this._lastSmoothPlaneYaw || 0);
        this._lastSmoothPlaneYaw = baseYaw;
        const basePitch = -Math.asin(Math.max(-0.85, Math.min(0.85, this._planeChaseFwd.y))) * 0.65;

        this.camera.up.set(0, 1, 0);
        const baseDist = (ap.spec && ap.spec.camDist) || Math.max(20, ((ap.spec && ap.spec.wingspan) || 16) * 1.35);
        const targetGPull = Math.min(4.2, Math.max(0, (Math.abs(ap.gLoad || 1) - 2.4) * 0.42));
        if (this._planeCamGPull === undefined) this._planeCamGPull = 0;
        this._planeCamGPull += (targetGPull - this._planeCamGPull) * (1.0 - Math.exp(-2.8 * dt));
        const dist = (baseDist + this._planeCamGPull) * this.camZoom;
        const yawC = baseYaw + this.camOrbitYaw;
        const elevC = Math.max(-1.25, Math.min(1.32, 0.16 + basePitch + this.camOrbitPitch));
        const horiz = Math.cos(elevC) * dist;
        const shake = (ap.buffetLevel || 0) * 0.24;
        const sx = shake > 0.005 ? (Math.random() - 0.5) * shake : 0;
        const sy = shake > 0.005 ? (Math.random() - 0.5) * shake : 0;
        let cx = px - Math.sin(yawC) * horiz + sx;
        let cy = py + Math.max(3.0, baseDist * 0.14) + Math.sin(elevC) * dist + sy;
        let cz = pz - Math.cos(yawC) * horiz;
        const gY = this.world.getTerrainInfo(cx + this.world.originX, cz + this.world.originZ, false).height + 1.2;
        if (cy < gY) cy = gY;
        this.camera.position.set(cx, cy, cz);
        this.camera.lookAt(px + fwdP.x * 6.0, py + 1.5 + fwdP.y * 3.5, pz + fwdP.z * 6.0);
      }
      return;
    }

    if (this.boats && this.boats.activeBoat) {
      const retB = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retB && !retB.classList.contains("hidden")) retB.classList.add("hidden");
      const b = this.boats.activeBoat;
      const boatFocus = this.world.toLocal(b.gx, b.gy + (b.spec.deckY || 2.0), b.gz, this._tmpBoatFocus || (this._tmpBoatFocus = new THREE.Vector3()));
      // Smooth vertical target independently of wave bob so sailing & WIG cruising feel buttery-smooth!
      const rawY = boatFocus.y;
      if (this._boatCamSmoothY === null || Math.abs(rawY - this._boatCamSmoothY) > 12) this._boatCamSmoothY = rawY;
      this._boatCamSmoothY += (rawY - this._boatCamSmoothY) * (1.0 - Math.exp(-5.0 * dt));
      const baseY = this._boatCamSmoothY;
      const sy = Math.sin(b.yaw), cy = Math.cos(b.yaw);

      const bAlpha = 1.0 - Math.exp(-10.5 * dt);
      const navSight = !!(this.navalSightOn && b.spec && b.spec.armed && !this.ui.activeModal);
      const navFovs = [32, 17, 9.5];
      const wantBoatFov = navSight ? navFovs[Math.max(0, Math.min(2, this.navalZoomIdx !== undefined ? this.navalZoomIdx : 1))] : 62;
      if (Math.abs(this.camera.fov - wantBoatFov) > 0.12) {
        this.camera.fov += (wantBoatFov - this.camera.fov) * (1.0 - Math.exp(-10.0 * dt));
        this.camera.updateProjectionMatrix();
      }
      if (this.boatCamMode === 1 || navSight) {
        // MODE 1: WORKING FIRST-PERSON BRIDGE HELM OR WAR THUNDER NAVAL DIRECTOR BINOCULARS!
        const hl = (b.id === "sovetsky_soyuz") ? { x: 0, y: navSight ? 38.5 : 29.8, z: 33.4 }
          : (b.id === "marat" ? { x: 0, y: navSight ? 29.0 : 20.9, z: 35.6 }
          : (b.id === "cruiser_atlant" ? { x: 0, y: navSight ? 28.5 : 19.4, z: 24.5 }
          : (b.id === "lun_ekranoplan" ? { x: 0, y: navSight ? 10.5 : 7.8, z: 24.5 }
          : (b.id === "liberty" ? { x: 0, y: navSight ? 16.5 : 12.75, z: 2.35 }
          : (b.id === "zubr" ? { x: 7.8, y: navSight ? 12.2 : 9.85, z: 8.6 }
          : (b.id === "serna" ? { x: 0, y: navSight ? 6.8 : 4.90, z: -10.4 }
          : (b.id === "patrol" ? { x: 0, y: navSight ? 4.8 : 3.22, z: 2.8 }
          : { x: 0, y: 1.55, z: -0.5 })))))));
        const eyeW = this.boats.boatLocalToWorld(b, hl.x, hl.y, hl.z);
        const eyeL = this.world.toLocal(eyeW.x, eyeW.y, eyeW.z, this._tmpBoatEye);
        const lookYaw = b.yaw + this.camOrbitYaw;
        const lookP = Math.max(-0.45, Math.min(0.65, (navSight ? 0.02 : -0.06) - this.camOrbitPitch * 0.65));
        this.camera.position.copy(eyeL);
        this.camera.lookAt(
          eyeL.x + Math.sin(lookYaw) * 85 * Math.cos(lookP),
          eyeL.y + Math.sin(lookP) * 85,
          eyeL.z + Math.cos(lookYaw) * 85 * Math.cos(lookP)
        );
        return;
      }

      // MODE 0: WIDE HELM CHASE CAM (scales gracefully up to 269m super-battleships!)
      const lookX = boatFocus.x, lookY = baseY + (b.spec.isBattleship ? 9.5 : 2.0), lookZ = boatFocus.z;
      const dist = (b.spec.isBattleship
        ? (Math.min(185, b.spec.len * 0.70) + 18.0)
        : (Math.min(46, b.spec.len * 0.90) + 9.0)) * this.camZoom;
      const yaw = b.yaw + this.camOrbitYaw;
      const offX = -Math.sin(yaw) * dist;
      const offY = (b.spec.isBattleship
        ? (Math.min(54, b.spec.len * 0.21) + 12.0)
        : (Math.min(17, b.spec.len * 0.28) + 5.2)) * this.camZoom + Math.sin(this.camOrbitPitch) * dist * 0.50;
      const offZ = -Math.cos(yaw) * dist;

      this._boatCamOffsetSmooth.x += (offX - this._boatCamOffsetSmooth.x) * bAlpha;
      this._boatCamOffsetSmooth.y += (offY - this._boatCamOffsetSmooth.y) * bAlpha;
      this._boatCamOffsetSmooth.z += (offZ - this._boatCamOffsetSmooth.z) * bAlpha;
      this.camera.position.set(
        boatFocus.x + this._boatCamOffsetSmooth.x,
        baseY + this._boatCamOffsetSmooth.y,
        boatFocus.z + this._boatCamOffsetSmooth.z
      );
      this.camera.lookAt(lookX, lookY, lookZ);
      return;
    }
    if (this.artilleryDrone && this.artilleryDrone.updateCamera(dt, this)) {
      return;
    }
    if (this.camMode !== 3 || this.onFoot || this.ridingWithPeerId) this.camera.up.set(0, 1, 0);

    if (this.ridingWithPeerId && Math.abs(this.camera.fov - 62) > 0.15) {
      this.camera.fov += (62 - this.camera.fov) * Math.min(1, dt * 14);
      this.camera.updateProjectionMatrix();
    }

    // 1. Passenger Seat View (with zoom, look-up & [C] interior cockpit view #84!)
    if (this.ridingWithPeerId) {
      const rp = this.network.remotePlayers.get(this.ridingWithPeerId);
      if (rp) {
        if (this.camMode === 3 && rp.quat) {
          const seats = (KK.CockpitBuilder && KK.CockpitBuilder.getPassengerSeats)
            ? KK.CockpitBuilder.getPassengerSeats(rp.vehicleId)
            : [{ x: 0.42, y: 1.05, z: 0.10 }];
          const seat = seats[Math.min(seats.length - 1, Math.max(0, (this.ridingSeatIdx || 0)))] || { x: 0.42, y: 1.05, z: 0.10 };
          const eyeOff = (this._tmpPassEye || (this._tmpPassEye = new THREE.Vector3()))
            .set(seat.x, (seat.y || 1.05) + 0.18, (seat.z || 0.10) + 0.05).applyQuaternion(rp.quat);
          this.camera.position.set(focusLocal.x + eyeOff.x, focusLocal.y + eyeOff.y, focusLocal.z + eyeOff.z);
          this.camera.up.set(0, 1, 0).applyQuaternion(rp.quat);
          const lookDir = (this._tmpPassLook || (this._tmpPassLook = new THREE.Vector3())).set(
            Math.sin(this.camOrbitYaw) * Math.cos(this.camOrbitPitch),
            Math.sin(this.camOrbitPitch),
            Math.cos(this.camOrbitYaw) * Math.cos(this.camOrbitPitch)
          ).applyQuaternion(rp.quat);
          this.camera.lookAt(
            this.camera.position.x + lookDir.x * 40,
            this.camera.position.y + lookDir.y * 40,
            this.camera.position.z + lookDir.z * 40
          );
          return;
        }
        const r = 8.4 * this.camZoom;
        const elev = this.camOrbitPitch;
        const horiz = Math.cos(elev) * r;
        const pAlpha = 1.0 - Math.exp(-10.5 * dt);
        this._camOffsetSmooth.x += (-Math.sin(this.camOrbitYaw) * horiz - this._camOffsetSmooth.x) * pAlpha;
        this._camOffsetSmooth.y += ((1.6 + Math.sin(elev) * r) - this._camOffsetSmooth.y) * pAlpha;
        this._camOffsetSmooth.z += (-Math.cos(this.camOrbitYaw) * horiz - this._camOffsetSmooth.z) * pAlpha;
        let pX = focusLocal.x + this._camOffsetSmooth.x, pY = focusLocal.y + this._camOffsetSmooth.y, pZ = focusLocal.z + this._camOffsetSmooth.z;
        const gY = this.world.getTerrainInfo(pX + this.world.originX, pZ + this.world.originZ, false).height + 0.65;
        if (pY < gY) pY = gY;
        this.camPosSmooth.set(pX, pY, pZ);
        this.camera.position.copy(this.camPosSmooth);
        const lookUpBias = elev < -0.05 ? ((-elev - 0.05) * 14.0) : 0;
        this.camera.lookAt(focusLocal.x, focusLocal.y + 1.5 + lookUpBias, focusLocal.z);
        return;
      }
    }

    // 2. On-Foot & Parachute View (with zoom, full upward look & Right-Click Over-The-Shoulder ADS Aim!)
    if (this.onFoot) {
      const isParachuting = !!(this.playerParachute && this.playerParachute.active);
      const isAimingGun = !!(this.footAiming && this.equippedWeaponId && !isParachuting && !this.ui.activeModal);
      const aimFov = isAimingGun ? ((this.equippedWeaponId === "mosin" || this.equippedWeaponId === "svd") ? 34 : 44) : (isParachuting ? 70 : 62);
      if (Math.abs(this.camera.fov - aimFov) > 0.15) {
        this.camera.fov += (aimFov - this.camera.fov) * Math.min(1, dt * 14);
        this.camera.updateProjectionMatrix();
      }
      const retEl = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retEl) retEl.classList.toggle("hidden", !(isAimingGun || (this.pointerLocked && !!this.equippedWeaponId)));

      const isCrouching = !!(this.footCrouching || (this.keys && this.keys.ControlLeft)) && !isParachuting;
      this._crouchCamDrop = (this._crouchCamDrop || 0) + ((isCrouching ? 0.46 : 0) - (this._crouchCamDrop || 0)) * Math.min(1, dt * 14);
      const cDrop = this._crouchCamDrop;
      const elev = this.camOrbitPitch;
      const r = isAimingGun ? 2.05 : ((isParachuting ? 8.6 : 5.4) * this.camZoom);
      const horiz = Math.cos(elev) * r;
      const fAlpha = 1.0 - Math.exp(-(isAimingGun ? 20.0 : 10.5) * dt);
      // Align ADS camera directly behind right-shoulder rifle line (-0.32m) for true 1:1 human scale!
      const shoulderR = isAimingGun ? 0.32 : 0;
      const rightX = -Math.cos(this.camOrbitYaw) * shoulderR;
      const rightZ =  Math.sin(this.camOrbitYaw) * shoulderR;
      const desX = -Math.sin(this.camOrbitYaw) * horiz + rightX;
      const desY = ((isAimingGun ? 1.42 : (isParachuting ? 2.40 : 1.43)) - cDrop) + Math.sin(elev) * r;
      const desZ = -Math.cos(this.camOrbitYaw) * horiz + rightZ;
      this._camOffsetSmooth.x += (desX - this._camOffsetSmooth.x) * fAlpha;
      this._camOffsetSmooth.y += (desY - this._camOffsetSmooth.y) * fAlpha;
      this._camOffsetSmooth.z += (desZ - this._camOffsetSmooth.z) * fAlpha;
      let fX = focusLocal.x + this._camOffsetSmooth.x, fY = focusLocal.y + this._camOffsetSmooth.y, fZ = focusLocal.z + this._camOffsetSmooth.z;
      const footRefY = (this.playerFoot && this.playerFoot.y !== undefined) ? (this.playerFoot.y + 1.65 - cDrop) : Infinity;
      const gY = this.world.getTerrainInfo(fX + this.world.originX, fZ + this.world.originZ, false, footRefY).height + 0.45;
      if (fY < gY) fY = gY;
      if (this.world.getOverheadCeilingAt && this.playerFoot && this.playerFoot.y !== undefined) {
        const ceilPlayer = this.world.getOverheadCeilingAt(this.playerFoot.x, this.playerFoot.z, this.playerFoot.y + 0.5);
        const ceilCam = this.world.getOverheadCeilingAt(fX + this.world.originX, fZ + this.world.originZ, this.playerFoot.y + 0.5);
        const ceilY = Math.min(ceilPlayer, ceilCam);
        if (ceilY < Infinity && fY > ceilY - 0.45) fY = Math.max(gY, ceilY - 0.45);
      }
      this.camPosSmooth.set(fX, fY, fZ);
      this.camera.position.copy(this.camPosSmooth);
      if (isAimingGun) {
        // Face character toward camera aim yaw & look forward downrange along exact rifle barrel line!
        this.playerFoot.yaw = this.camOrbitYaw;
        this._gunRecoilKick = (this._gunRecoilKick || 0) * Math.exp(-14.0 * dt);
        const effElev = elev - (this._gunRecoilKick || 0);
        const aimDirX = Math.sin(this.camOrbitYaw) * Math.cos(effElev);
        const aimDirY = -Math.sin(effElev);
        const aimDirZ = Math.cos(this.camOrbitYaw) * Math.cos(effElev);
        this.camera.lookAt(
          focusLocal.x + rightX + aimDirX * 80,
          focusLocal.y + (1.40 - cDrop) + aimDirY * 80,
          focusLocal.z + rightZ + aimDirZ * 80
        );
      } else {
        this._gunRecoilKick = (this._gunRecoilKick || 0) * Math.exp(-14.0 * dt);
        const lookUpBias = elev < -0.05 ? ((-elev - 0.05) * 11.0) : 0;
        this.camera.lookAt(focusLocal.x, focusLocal.y + ((isParachuting ? 2.02 : 1.34) - cDrop) + lookUpBias, focusLocal.z);
      }
      return;
    }

    // Smooth FOV zoom when holding Right-Click Gunner Aim in armed ground vehicles!
    const aVid = this.vehicle.vState.vehicleId;
    const _camCaps = KK.getVehicleCaps ? KK.getVehicleCaps(aVid) : null;
    const isShilkaAim = (aVid === "shilka" || !!(_camCaps && _camCaps.isAaVehicle));
    const isTankAim = (!isShilkaAim && (aVid === "t72" || aVid === "harimau" || aVid === "spg_koalitsiya" || !!(this.vehicle && this.vehicle.spec && (this.vehicle.spec.isSchreckensfurst || this.vehicle.spec.isTonkMuseum))));
    const isBm21Aim = (aVid === "bm21" || aVid === "tos1a");
    const aimingGunner = (!this.onFoot && !this.ridingWithPeerId && !this.ui.activeModal && this.mouseAimHeld &&
                          (isTankAim || isBm21Aim || isShilkaAim || aVid === "komodo_turret" || aVid === "komodo_std" || aVid === "humvee_turret" || (aVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)));
    const speedFovBoost = Math.min(14, Math.max(0, ((this.vehicle.speedKmh || 0) - 85) / 11));
    const gzIdx = Math.max(0, Math.min(3, this.gunnerZoomIdx !== undefined ? this.gunnerZoomIdx : 1));
    const tankFovs = [34, 18, 9.5, 6.0];
    const ifvFovs  = [38, 22, 12.0, 8.0];
    const targetFov = aimingGunner ? (isTankAim ? tankFovs[gzIdx] : (isBm21Aim ? 44 : ifvFovs[gzIdx])) : (62 + speedFovBoost);
    if (Math.abs(this.camera.fov - targetFov) > 0.12) {
      this.camera.fov += (targetFov - this.camera.fov) * (1.0 - Math.exp(-11.0 * dt));
      this.camera.updateProjectionMatrix();
    }

    const fwd = this._tmpCamFwd.set(0, 0, 1).applyQuaternion(this.vehicle.quat);
    const up = this._tmpCamRight.set(0, 1, 0).applyQuaternion(this.vehicle.quat);

    // 2B. TURRET-MOUNTED UNOBSTRUCTED GUNNER OPTIC AIM VIEW (Moves WITH rotating turret 360° — ZERO self-blocking!)
    if (aimingGunner) {
      const chassisLiftY = (this.vehicle.vState.tuning.rideHeight || 0) - 0.34;
      const tYaw = this.btrTurretYaw || 0;
      const sinY = Math.sin(tYaw), cosY = Math.cos(tYaw);
      const rotTur = (cx, cy, cz, ox, oy, oz) => this._tmpLocalAim.set(
        cx + ox * cosY + oz * sinY,
        cy + oy + chassisLiftY,
        cz - ox * sinY + oz * cosY
      );
      let opticLocal;
      if (aVid === "p1000_ratte")             opticLocal = rotTur(0, 5.85, 4.65, -1.50, 4.60, 6.25);
      else if (aVid === "pzkpfw_maus_m")      opticLocal = rotTur(0, 2.22, -1.18, -0.82, 1.92, 2.55);
      else if (aVid === "pzkpfw_tiger_m")     opticLocal = rotTur(0, 1.92, 0.18, -0.58, 1.54, 1.85);
      else if (aVid === "pzkpfw_kingtiger_m") opticLocal = rotTur(0, 1.92, 0.08, -0.58, 1.60, 2.10);
      else if (aVid === "pzkpfw_140_2")       opticLocal = rotTur(0, 2.02, 0.12, -0.96, 1.38, 2.65);
      else if (aVid === "pzkpfw_140a4")       opticLocal = rotTur(0, 1.80, -0.45, -0.58, 1.06, 2.25);
      else if (aVid === "spg_koalitsiya")     opticLocal = rotTur(0, 1.44, -0.42, -0.86, 2.18, 2.35);
      else if (aVid === "tos1a")              opticLocal = rotTur(0, 1.44,  0.06, -0.92, 1.86, 2.25);
      else if (aVid === "pantsir_dev")        opticLocal = rotTur(0, 1.62, -2.15,  0.72, 2.15, 1.75);
      else if (aVid === "megacruiser_sam")    opticLocal = rotTur(0, 2.04, -1.26,  0.00, 0.96, 0.95);
      else if (aVid === "tm_m42_duster")      opticLocal = rotTur(0, 1.50,  0.10,  0.00, 1.06, 1.08);
      else if (aVid === "hilux_aa")           opticLocal = rotTur(0, 1.38, -1.62,  0.00, 0.98, 0.72);
      else if (aVid === "hilux_sam")          opticLocal = rotTur(0, 1.38, -1.62,  0.00, 0.94, 0.65);
      else if (isTankAim)          opticLocal = rotTur(0, 1.62,  0.16, -0.46, 0.96, 1.82); // Clears T-72B & Harimau turret front cheek 360°!
      else if (isShilkaAim) opticLocal = rotTur(0, 1.50, -0.05,  0.00, 0.96, 1.52); // Clears Shilka turret & radar 360°!
      else if (isBm21Aim)   opticLocal = rotTur(0, 2.36, -2.05,  0.00, 1.24, 1.70); // Clears BM-21 cab & 40-tube rack!
      else if (aVid === "komodo_turret") opticLocal = rotTur(0, 2.15, -0.32,  0.42, 0.92, 0.85);
      else if (aVid === "komodo_std")    opticLocal = rotTur(0, 2.15, -0.22,  0.00, 0.82, 0.62);
      else if (aVid === "humvee_turret") opticLocal = rotTur(0, 1.80, -0.10,  0.22, 0.72, 0.42);
      else                  opticLocal = rotTur(0, 2.02,  0.92,  0.30, 0.76, 1.22); // Clears BTR-80 turret 360°!
      const opticPos = opticLocal.applyQuaternion(this.vehicle.quat).add(focusLocal);

      const fcsSightOn = !!(this.fcsLaserOn && isTankAim);
      let aimDir;
      if (fcsSightOn) {
        // 2-Axis Gyro-Stabilized Gunner Optic: stays dead-level on world target regardless of mountain slope or rough terrain!
        aimDir = this._tmpCamDir.set(
          Math.sin(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch),
          Math.sin(this.fcsWorldPitch),
          Math.cos(this.fcsWorldYaw) * Math.cos(this.fcsWorldPitch)
        ).normalize();
      } else {
        // Hull-relative Gunner Optic transformed by vehicle.quat: matches physical barrel 100% on steep mountain slopes!
        const viewYaw = this.turretFrozen ? tYaw : this.camOrbitYaw;
        const viewPitch = this.btrAimPitch || 0;
        aimDir = this._tmpCamDir.set(
          Math.sin(viewYaw) * Math.cos(viewPitch),
          Math.sin(viewPitch),
          Math.cos(viewYaw) * Math.cos(viewPitch)
        ).applyQuaternion(this.vehicle.quat).normalize();
      }
      this.camera.position.copy(opticPos);
      if ((!this.perfOpts || this.perfOpts.screenShake !== false) && this.cameraShake > 0.008) {
        const sh = this.cameraShake * 0.18;
        this.camera.position.x += (Math.random() - 0.5) * sh;
        this.camera.position.y += (Math.random() - 0.5) * sh;
        this.camera.position.z += (Math.random() - 0.5) * sh;
      }
      if (Math.abs(aimDir.y) > 0.98) this.camera.up.copy(up);
      else this.camera.up.set(0, 1, 0);
      this.camera.lookAt(opticPos.x + aimDir.x * 40, opticPos.y + aimDir.y * 40, opticPos.z + aimDir.z * 40);
      return;
    }

    // 3. Hood / Bumper Cam
    if (this.camMode === 1) {
      const hoodCam = this._tmpLocalAim.set(0, this.vehicle.spec.bodyHeight * 0.72, this.vehicle.spec.bodyLen * 0.16).applyQuaternion(this.vehicle.quat).add(focusLocal);
      this.camera.position.copy(hoodCam);
      this.camera.lookAt(hoodCam.x + fwd.x * 25, hoodCam.y + fwd.y * 25, hoodCam.z + fwd.z * 25);
      return;
    }

    // 4. First-Person Cockpit Cam (Zero per-frame allocations!)
    if (this.camMode === 3) {
      const chassisLiftY = (this.vehicle.vState.tuning.rideHeight || 0) - 0.34;
      const eyeBase = this._tmpLocalAim;
      if (this.vehicleRig && this.vehicleRig.cockpit && this.vehicleRig.cockpit.eyeLocal) {
        eyeBase.copy(this.vehicleRig.cockpit.eyeLocal);
      } else {
        eyeBase.set(0, this.vehicle.spec.bodyHeight * 0.72, 0.1);
      }
      // Dynamic roof ceiling guard: driver camera ALWAYS stays safely under the actual 3D roof mesh (zero clipping!)
      if (this.vehicleRig && typeof this.vehicleRig.detectedRoofY === "number") {
        const maxEyeY = this.vehicleRig.detectedRoofY - 0.145;
        if (eyeBase.y > maxEyeY) eyeBase.y = maxEyeY;
      }
      eyeBase.y += chassisLiftY;
      const eyePos = eyeBase.applyQuaternion(this.vehicle.quat).add(focusLocal);

      this.camOrbitYaw = Math.max(-1.40, Math.min(1.40, this.camOrbitYaw));
      this.camOrbitPitch = Math.max(-0.52, Math.min(0.58, this.camOrbitPitch));
      const lookLocal = this._tmpCamDir.set(
        Math.sin(this.camOrbitYaw) * Math.cos(this.camOrbitPitch),
        -Math.sin(this.camOrbitPitch) * 0.85,
        Math.cos(this.camOrbitYaw) * Math.cos(this.camOrbitPitch)
      ).applyQuaternion(this.vehicle.quat);

      this.camera.position.copy(eyePos);
      if ((!this.perfOpts || this.perfOpts.screenShake !== false) && this.cameraShake > 0.008) {
        const sh = this.cameraShake * 0.24;
        this.camera.position.x += (Math.random() - 0.5) * sh;
        this.camera.position.y += (Math.random() - 0.5) * sh;
        this.camera.position.z += (Math.random() - 0.5) * sh;
      }
      this.camera.up.copy(up);
      this.camera.lookAt(eyePos.x + lookLocal.x * 24, eyePos.y + lookLocal.y * 24, eyePos.z + lookLocal.z * 24);
      return;
    }

    // 5. Outside Chase / Wide Convoy Cam (360° Orbit + Mouse-Wheel Zoom + Full Upward Look!)
    this.camera.up.set(0, 1, 0);
    const isGiant = (this.vehicle.spec.id === "kamaz" || this.vehicle.spec.id === "btr80" || this.vehicle.spec.id === "maz537" || this.vehicle.spec.id === "lambo_tractor" || this.vehicle.spec.id === "t72" || this.vehicle.spec.id === "bm21" || this.vehicle.spec.id === "shilka");
    const baseRadius = (this.camMode === 2 ? 15.5 : (this.vehicle.spec.id === "p1000_ratte" ? 38.0 : (this.vehicle.spec.id === "pzkpfw_maus_m" ? 15.6 : (this.vehicle.spec.id === "pzkpfw_140_2" ? 14.4 : (this.vehicle.spec.id === "pantsir_dev" ? 13.8 : (this.vehicle.spec.id === "pzkpfw_140a4" ? 12.6 : (this.vehicle.spec.id === "toyota_coaster" ? 10.8 : (this.vehicle.spec.id === "t72" ? 10.6 : (isGiant ? 12.2 : 8.2))))))))) * this.camZoom;
    const baseYaw = Math.atan2(fwd.x, fwd.z) + this.camOrbitYaw;
    const elev = this.camOrbitPitch;
    const horizDist = Math.cos(elev) * baseRadius;
    const desiredOffX = -Math.sin(baseYaw) * horizDist;
    const desiredOffY = 1.75 + Math.sin(elev) * baseRadius;
    const desiredOffZ = -Math.cos(baseYaw) * horizDist;
    const smoothAlpha = 1.0 - Math.exp(-10.5 * dt);
    this._camOffsetSmooth.x += (desiredOffX - this._camOffsetSmooth.x) * smoothAlpha;
    this._camOffsetSmooth.y += (desiredOffY - this._camOffsetSmooth.y) * smoothAlpha;
    this._camOffsetSmooth.z += (desiredOffZ - this._camOffsetSmooth.z) * smoothAlpha;

    // Subtle weight-transfer lateral sway in Chase Cam (adds weighty cornering feel; off when Shake disabled!)
    const shakeOk = (!this.perfOpts || this.perfOpts.screenShake !== false);
    const targetSway = (shakeOk && this.camMode === 0)
      ? Math.max(-0.55, Math.min(0.55, -(this.vehicle.angVel ? this.vehicle.angVel.y : 0) * Math.min(1.0, (this.vehicle.speedKmh || 0) / 55) * 0.42))
      : 0;
    this._driveSwayX += (targetSway - this._driveSwayX) * (1.0 - Math.exp(-6.5 * dt));
    const swayOffX = Math.cos(baseYaw) * this._driveSwayX;
    const swayOffZ = -Math.sin(baseYaw) * this._driveSwayX;

    let camX = focusLocal.x + this._camOffsetSmooth.x + swayOffX;
    let camY = focusLocal.y + this._camOffsetSmooth.y;
    let camZ = focusLocal.z + this._camOffsetSmooth.z + swayOffZ;
    const vehRefY = (this.vehicle && this.vehicle.pos) ? (this.vehicle.pos.y + 2.2) : Infinity;
    const groundY = this.world.getTerrainInfo(camX + this.world.originX, camZ + this.world.originZ, false, vehRefY).height + 0.65;
    if (camY < groundY) camY = groundY;
    if ((this.world.getOverheadCeilingAt || this.world.getTunnelCeilingAt) && this.vehicle && this.vehicle.pos) {
      let ceilY = Infinity;
      if (this.world.getOverheadCeilingAt) {
        ceilY = Math.min(ceilY,
          this.world.getOverheadCeilingAt(this.vehicle.pos.x, this.vehicle.pos.z, this.vehicle.pos.y + 0.8),
          this.world.getOverheadCeilingAt(camX + this.world.originX, camZ + this.world.originZ, this.vehicle.pos.y + 0.8));
      }
      if (this.world.getTunnelCeilingAt) {
        const tcV = this.world.getTunnelCeilingAt(this.vehicle.pos.x, this.vehicle.pos.z);
        const tcC = this.world.getTunnelCeilingAt(camX + this.world.originX, camZ + this.world.originZ);
        if (tcV < Infinity && this.vehicle.pos.y < tcV + 1.0) ceilY = Math.min(ceilY, tcV);
        if (tcC < Infinity && this.vehicle.pos.y < tcC + 1.0) ceilY = Math.min(ceilY, tcC);
      }
      if (ceilY < Infinity && camY > ceilY - 0.55) camY = Math.max(groundY, ceilY - 0.55);
    }
    this.camPosSmooth.set(camX, camY, camZ);
    this.camera.position.copy(this.camPosSmooth);
    if (shakeOk && this.cameraShake > 0.008) {
      const sh = this.cameraShake * 0.42;
      this.camera.position.x += (Math.random() - 0.5) * sh;
      this.camera.position.y += (Math.random() - 0.5) * sh;
      this.camera.position.z += (Math.random() - 0.5) * sh;
    }
    const skyTiltY = elev < -0.05 ? ((-elev - 0.05) * 16.5) : 0;
    this.camera.lookAt(focusLocal.x, focusLocal.y + 1.35 + up.y * 0.2 + skyTiltY, focusLocal.z);
  }
});
