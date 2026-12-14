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
      if (ejectArmedNow) {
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
      const npPl = this.planes.findNearbyPlane(pxA, pzA, 20);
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
      const b = this.boats.activeBoat;
      const hasDeck = (b.spec.maxPayloadKg || 0) > 0;
      const mounted = !!this.boats.getLocalMountedEntry(b);
      const ancTxt = b.anchored ? "[SPACE] Lift/Weigh" : "[SPACE] Anchor/Dump";
      const deckTxt = hasDeck ? ` • [U] ${b.deckLocked ? "Unlock Deck" : "Lock Deck"} • [V] ${mounted ? "Unload Car" : "Load Car"}` : "";
      const walkTxt = b.spec.walkBounds ? " • [E] Walk Deck" : " • [E] Disembark";
      const lkBtn = hasDeck ? `<button class="btn ${b.deckLocked ? 'warn' : 'primary'}" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_lock')">${b.deckLocked ? '⬇ OPEN RAMP [U]' : '⬆ CLOSE RAMP [U]'}</button>` : '';
      const exBtn = `<button class="btn" onmousedown="event.stopPropagation()" onclick="window.__GAME__.boatDeckAction('toggle_helm')">🚶 EXIT HELM [SPACE]</button>`;
      setDeckBar(`helm_${b.id}_${b.deckLocked}`, lkBtn + exBtn);
      el.textContent = `⚓ ${b.spec.name} • [WASD] Drive • [P] Anchor • [U] Ramp • [L/K] Lights • [C] Cam • [SPACE] Exit Helm`;
      el.classList.remove("hidden");
      return;
    }
    if (this.walkingOnBoat && this.onFoot) {
      const wb = this.walkingOnBoat;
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
      if (nb) {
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
      if (!prompt && this.world && this.world.tropikaWarungs) {
        for (const wr of this.world.tropikaWarungs) {
          if (Math.hypot(this.vehicle.pos.x - wr.x, this.vehicle.pos.z - wr.z) < 13.5) {
            prompt = `[F] Pit Stop at ${wr.name} (Fuel Top-Up + Volcanic Mud Wash + Local Radio)`;
            break;
          }
        }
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
    const card = this._elPlaneCard || (this._elPlaneCard = document.getElementById("plane-controls-card"));
    if (!card) return;
    const ap = this.planes ? this.planes.activePlane : null;
    const rp = (!ap && this.ridingPlanePeerId && this.planes && this.planes.remotePlanes.has(this.ridingPlanePeerId))
      ? this.planes.remotePlanes.get(this.ridingPlanePeerId) : null;
    if ((!ap && !rp) || this.ui.activeModal || this.photoMode) {
      if (this._lastPlaneCardSig !== "hidden") {
        this._lastPlaneCardSig = "hidden";
        card.classList.add("hidden");
      }
      return;
    }
    const armed = !!(this._planeEjectConfirmUntil && performance.now() < this._planeEjectConfirmUntil);
    const col = !!this._planeCardCollapsed;
    const sig = ap
      ? `P|${ap.id}|${ap.spec.military ? 1 : 0}|${ap.spec.vtol ? 1 : 0}|${ap.loadedLocalVehicle ? 1 : 0}|${this.planeControlMode === 2 ? 2 : 1}|${col ? 1 : 0}|${armed ? 1 : 0}`
      : `R|${rp.id}|${rp.callsign}|${col ? 1 : 0}|${armed ? 1 : 0}`;
    if (sig === this._lastPlaneCardSig) return;
    this._lastPlaneCardSig = sig;
    card.classList.remove("hidden");
    card.classList.toggle("collapsed", col);
    card.classList.toggle("eject-armed", armed);

    if (ap) {
      if (col) {
        card.innerHTML = `<div class="pcc-hdr"><span class="pcc-title">✈ ${ap.spec.name}</span><span class="pcc-hint">[H] Controls • [F×2] Air Eject</span></div>${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO EJECT!</div>' : ''}`;
        return;
      }
      const combatSec = ap.spec.military ? `
        <div class="pcc-sec">
          <div class="pcc-sec-lbl">WEAPONS &amp; COUNTERMEASURES</div>
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">LMB</span> Fire Wpn</div>
            <div class="pcc-row"><span class="pcc-k">1/2/3</span> Gun/AAM/AGM</div>
            <div class="pcc-row"><span class="pcc-k">SHIFT</span> Radar Lock</div>
            <div class="pcc-row"><span class="pcc-k">B</span> 10x Flares</div>
          </div>
        </div>` : "";
      const vtolRow = ap.spec.slingTransport
        ? `<div class="pcc-row"><span class="pcc-k">V</span> ${ap.loadedLocalVehicle ? "Drop Sling" : "Hook Sling (35t)"}</div>`
        : (ap.spec.cargoTransport
          ? `<div class="pcc-row"><span class="pcc-k">U/V</span> Ramp / ${ap.loadedLocalVehicle ? "Unload" : "Load"}</div>`
          : (ap.spec.vtol ? `<div class="pcc-row"><span class="pcc-k">V</span> VTOL Hover</div>` : `<div class="pcc-row"><span class="pcc-k">2×RMB</span> Center Cam</div>`));
      card.innerHTML = `
        <div class="pcc-hdr"><span class="pcc-title">✈ ${ap.spec.name}</span><span class="pcc-hint">[H] Hide</span></div>
        <div class="pcc-sec">
          <div class="pcc-sec-lbl">FLIGHT CONTROLS</div>
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">W/S</span> Throttle</div>
            <div class="pcc-row"><span class="pcc-k">↑/↓</span> Pitch</div>
            <div class="pcc-row"><span class="pcc-k">←/→</span> Roll</div>
            <div class="pcc-row"><span class="pcc-k">A/D</span> Rudder</div>
            <div class="pcc-row"><span class="pcc-k">N</span> ${this.planeControlMode === 2 ? "Mouse-Aim ✓" : "Keyboard"}</div>
            <div class="pcc-row"><span class="pcc-k">SPC</span> Airbrake</div>
            <div class="pcc-row"><span class="pcc-k">C</span> Camera</div>
          </div>
        </div>
        <div class="pcc-sec">
          <div class="pcc-sec-lbl">AIRCRAFT SYSTEMS</div>
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">G</span> Gear</div>
            <div class="pcc-row"><span class="pcc-k">L</span> Lights</div>
            <div class="pcc-row"><span class="pcc-k">,</span> Smoke</div>
            <div class="pcc-row"><span class="pcc-k">X</span> X-Ray</div>
            ${vtolRow}
            <div class="pcc-row"><span class="pcc-k warn">F×2</span> Air Eject</div>
          </div>
        </div>
        ${combatSec}
        ${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO EJECT!</div>' : ""}`;
    } else {
      const spR = KK.PLANES && KK.PLANES[rp.id];
      const pName = spR ? spR.name : "Aircraft";
      if (col) {
        card.innerHTML = `<div class="pcc-hdr"><span class="pcc-title">✈ PASSENGER (${rp.callsign})</span><span class="pcc-hint">[H] Controls</span></div>${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO BAIL OUT!</div>' : ''}`;
        return;
      }
      card.innerHTML = `
        <div class="pcc-hdr"><span class="pcc-title">✈ ${pName} (${rp.callsign})</span><span class="pcc-hint">[H] Hide</span></div>
        <div class="pcc-sec">
          <div class="pcc-grid">
            <div class="pcc-row"><span class="pcc-k">MOUSE</span> Orbit View</div>
            <div class="pcc-row"><span class="pcc-k">C</span> Cabin / Chase</div>
            <div class="pcc-row"><span class="pcc-k">F</span> Exit (Ground)</div>
            <div class="pcc-row"><span class="pcc-k warn">F×2</span> Air Skydive</div>
          </div>
        </div>
        ${armed ? '<div class="pcc-eject-banner">⚠ PRESS [F] AGAIN TO BAIL OUT!</div>' : ""}`;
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
      const spdBoost = Math.min(20, Math.max(0, (spdKmhNow - 240) / 42));
      const targetFov = (!isPassOnly && this.planeCamMode === 1 ? 72 : 62) + spdBoost;
      if (Math.abs(this.camera.fov - targetFov) > 0.15) {
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 10);
        this.camera.updateProjectionMatrix();
      }
      const activeModeP = isPassOnly ? (this.passengerPlaneCamMode || 0) : this.planeCamMode;
      if (activeModeP === 1) {
        // v21.2 Detailed Pilot Cockpit View w/ FIXED Natural Mouse Head-Look inside recessed canopy!
        const eyeDef = (ap.mesh && ap.mesh.userData && ap.mesh.userData.cockpitEye) || null;
        const cX = eyeDef ? eyeDef.x : ((ap.id === "su34" || ap.id === "sokol700") ? 0.44 : 0);
        const cY = eyeDef ? eyeDef.y : 1.48;
        const cZ = eyeDef ? eyeDef.z : 4.25;
        // Clamp head-look comfortably inside cockpit (up to ±135° shoulder-check & pitch down to see joystick/throttle/radar!)
        this.camOrbitYaw = Math.max(-2.35, Math.min(2.35, this.camOrbitYaw));
        this.camOrbitPitch = Math.max(-0.82, Math.min(0.95, this.camOrbitPitch));
        const eyeOff = this._tmpLocalAim.set(cX, cY, cZ).applyQuaternion(qP);
        this.camera.position.set(px + eyeOff.x, py + eyeOff.y, pz + eyeOff.z);
        this.camera.up.copy(upP);
        // Plane local +X is LEFT, -X is RIGHT, +Z is FORWARD: mouse left (camOrbitYaw > 0) -> +Math.sin -> looks LEFT!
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
        // Smooth quaternion-derived chase direction (ZERO jitter at 1,400 km/h & ZERO yaw-flip during 360° loops!)
        if (!this._planeChaseFwd) this._planeChaseFwd = fwdP.clone();
        const followAlpha = 1.0 - Math.exp(-8.0 * dt);
        this._planeChaseFwd.lerp(fwdP, followAlpha).normalize();
        const horizLen = Math.hypot(this._planeChaseFwd.x, this._planeChaseFwd.z);
        const baseYaw = horizLen > 0.08 ? Math.atan2(this._planeChaseFwd.x, this._planeChaseFwd.z) : (this._lastSmoothPlaneYaw || 0);
        this._lastSmoothPlaneYaw = baseYaw;
        const basePitch = -Math.asin(Math.max(-0.82, Math.min(0.82, this._planeChaseFwd.y))) * 0.45;

        this.camera.up.set(0, 1, 0);
        const dist = 26 * this.camZoom;
        const yawC = baseYaw + this.camOrbitYaw;
        const elevC = Math.max(-1.25, Math.min(1.32, 0.16 + basePitch + this.camOrbitPitch));
        const horiz = Math.cos(elevC) * dist;
        let cx = px - Math.sin(yawC) * horiz;
        let cy = py + 3.2 + Math.sin(elevC) * dist;
        let cz = pz - Math.cos(yawC) * horiz;
        const gY = this.world.getTerrainInfo(cx + this.world.originX, cz + this.world.originZ, false).height + 1.2;
        if (cy < gY) cy = gY;
        this.camera.position.set(cx, cy, cz);
        this.camera.lookAt(px, py + 1.1, pz);
      }
      return;
    }

    if (this.boats && this.boats.activeBoat) {
      const retB = this._elAimReticle || (this._elAimReticle = document.getElementById("aim-reticle"));
      if (retB && !retB.classList.contains("hidden")) retB.classList.add("hidden");
      const b = this.boats.activeBoat;
      // Smooth vertical target independently of wave bob so sailing feels buttery-smooth!
      const rawY = focusLocal.y;
      if (this._boatCamSmoothY === null || Math.abs(rawY - this._boatCamSmoothY) > 12) this._boatCamSmoothY = rawY;
      this._boatCamSmoothY += (rawY - this._boatCamSmoothY) * (1.0 - Math.exp(-5.0 * dt));
      const baseY = this._boatCamSmoothY;
      const sy = Math.sin(b.yaw), cy = Math.cos(b.yaw);

      const bAlpha = 1.0 - Math.exp(-10.5 * dt);
      if (this.boatCamMode === 1) {
        // MODE 1: BRIDGE / FIRST-PERSON HELM VIEW (Locked directly to bridge — ZERO lag!)
        const hl = (b.id === "zubr") ? { x: 7.8, y: 9.85, z: 8.6 }
          : (b.id === "serna" ? { x: 0, y: 4.90, z: -10.4 }
          : (b.id === "patrol" ? { x: 0, y: 3.22, z: 2.8 }
          : { x: 0, y: 1.55, z: -0.5 }));
        const eyeW = this.boats.boatLocalToWorld(b, hl.x, hl.y, hl.z);
        const eyeL = this.world.toLocal(eyeW.x, eyeW.y, eyeW.z, this._tmpBoatEye);
        const lookYaw = b.yaw + this.camOrbitYaw;
        const lookP = Math.max(-0.45, Math.min(0.45, -0.08 - this.camOrbitPitch * 0.6));
        this.camera.position.copy(eyeL);
        this.camera.lookAt(
          eyeL.x + Math.sin(lookYaw) * 45 * Math.cos(lookP),
          eyeL.y + Math.sin(lookP) * 45,
          eyeL.z + Math.cos(lookYaw) * 45 * Math.cos(lookP)
        );
        return;
      }

      let offX, offY, offZ, lookX = focusLocal.x, lookY = baseY + 2.0, lookZ = focusLocal.z;
      if (this.boatCamMode === 2) {
        // MODE 2: CARGO DECK / LOADING CAM
        const dOff = Math.max(14, b.spec.len * 0.42) * this.camZoom;
        offX = cy * (b.spec.width * 0.55 + 6.0) - sy * dOff * 0.35;
        offY = Math.max(12, b.spec.len * 0.36) * this.camZoom;
        offZ = -sy * (b.spec.width * 0.55 + 6.0) - cy * dOff * 0.35;
        lookX = focusLocal.x + sy * (b.spec.len * 0.14);
        lookY = baseY + 1.2;
        lookZ = focusLocal.z + cy * (b.spec.len * 0.14);
      } else if (this.boatCamMode === 3) {
        // MODE 3: LOW WATERLINE CINEMATIC CAM
        const sideD = (b.spec.width * 0.95 + 10.0) * this.camZoom;
        const backD = (b.spec.len * 0.52 + 6.0) * this.camZoom;
        offX = cy * sideD - sy * backD;
        offY = 2.2;
        offZ = -sy * sideD - cy * backD;
        lookX = focusLocal.x + sy * (b.spec.len * 0.15);
        lookY = baseY + 2.6;
        lookZ = focusLocal.z + cy * (b.spec.len * 0.15);
      } else {
        // MODE 0: WIDE HELM CHASE CAM
        const dist = (Math.min(46, b.spec.len * 0.90) + 9.0) * this.camZoom;
        const yaw = b.yaw + this.camOrbitYaw;
        offX = -Math.sin(yaw) * dist;
        offY = (Math.min(17, b.spec.len * 0.28) + 5.2) * this.camZoom + Math.sin(this.camOrbitPitch) * dist * 0.50;
        offZ = -Math.cos(yaw) * dist;
      }

      this._boatCamOffsetSmooth.x += (offX - this._boatCamOffsetSmooth.x) * bAlpha;
      this._boatCamOffsetSmooth.y += (offY - this._boatCamOffsetSmooth.y) * bAlpha;
      this._boatCamOffsetSmooth.z += (offZ - this._boatCamOffsetSmooth.z) * bAlpha;
      this.camera.position.set(
        focusLocal.x + this._boatCamOffsetSmooth.x,
        baseY + this._boatCamOffsetSmooth.y,
        focusLocal.z + this._boatCamOffsetSmooth.z
      );
      this.camera.lookAt(lookX, lookY, lookZ);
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
          const eyeOff = new THREE.Vector3(seat.x, (seat.y || 1.05) + 0.18, (seat.z || 0.10) + 0.05).applyQuaternion(rp.quat);
          this.camera.position.set(focusLocal.x + eyeOff.x, focusLocal.y + eyeOff.y, focusLocal.z + eyeOff.z);
          this.camera.up.set(0, 1, 0).applyQuaternion(rp.quat);
          const lookDir = new THREE.Vector3(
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

      const elev = this.camOrbitPitch;
      const r = isAimingGun ? 2.05 : ((isParachuting ? 8.6 : 5.4) * this.camZoom);
      const horiz = Math.cos(elev) * r;
      const fAlpha = 1.0 - Math.exp(-(isAimingGun ? 20.0 : 10.5) * dt);
      // Align ADS camera directly behind right-shoulder rifle line (-0.32m) for true 1:1 human scale!
      const shoulderR = isAimingGun ? 0.32 : 0;
      const rightX = -Math.cos(this.camOrbitYaw) * shoulderR;
      const rightZ =  Math.sin(this.camOrbitYaw) * shoulderR;
      const desX = -Math.sin(this.camOrbitYaw) * horiz + rightX;
      const desY = (isAimingGun ? 1.42 : (isParachuting ? 2.40 : 1.43)) + Math.sin(elev) * r;
      const desZ = -Math.cos(this.camOrbitYaw) * horiz + rightZ;
      this._camOffsetSmooth.x += (desX - this._camOffsetSmooth.x) * fAlpha;
      this._camOffsetSmooth.y += (desY - this._camOffsetSmooth.y) * fAlpha;
      this._camOffsetSmooth.z += (desZ - this._camOffsetSmooth.z) * fAlpha;
      let fX = focusLocal.x + this._camOffsetSmooth.x, fY = focusLocal.y + this._camOffsetSmooth.y, fZ = focusLocal.z + this._camOffsetSmooth.z;
      const footRefY = (this.playerFoot && this.playerFoot.y !== undefined) ? (this.playerFoot.y + 1.65) : Infinity;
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
          focusLocal.y + 1.40 + aimDirY * 80,
          focusLocal.z + rightZ + aimDirZ * 80
        );
      } else {
        this._gunRecoilKick = (this._gunRecoilKick || 0) * Math.exp(-14.0 * dt);
        const lookUpBias = elev < -0.05 ? ((-elev - 0.05) * 11.0) : 0;
        this.camera.lookAt(focusLocal.x, focusLocal.y + (isParachuting ? 2.02 : 1.34) + lookUpBias, focusLocal.z);
      }
      return;
    }

    // Smooth FOV zoom when holding Right-Click Gunner Aim in rearmed BTR-80!
    const aVid = this.vehicle.vState.vehicleId;
    const isTankAim = (aVid === "t72" || aVid === "harimau" || aVid === "pzkpfw_140a4");
    const isBm21Aim = (aVid === "bm21");
    const isShilkaAim = (aVid === "shilka");
    const aimingGunner = (!this.onFoot && !this.ridingWithPeerId && !this.ui.activeModal && this.mouseAimHeld &&
                          (isTankAim || isBm21Aim || isShilkaAim || aVid === "komodo_turret" || aVid === "komodo_std" || (aVid === "btr80" && !!this.vehicle.vState.upgrades.btrTurret)));
    const speedFovBoost = Math.min(14, Math.max(0, ((this.vehicle.speedKmh || 0) - 85) / 11));
    const targetFov = aimingGunner ? (isTankAim ? 28 : (isBm21Aim ? 46 : 32)) : (62 + speedFovBoost);
    if (Math.abs(this.camera.fov - targetFov) > 0.15) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 14);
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
      if (aVid === "pzkpfw_140a4") opticLocal = rotTur(0, 1.80, -0.45, -0.58, 1.06, 2.25);
      else if (isTankAim)          opticLocal = rotTur(0, 1.62,  0.16, -0.46, 0.96, 1.82); // Clears T-72B & Harimau turret front cheek 360°!
      else if (isShilkaAim) opticLocal = rotTur(0, 1.50, -0.05,  0.00, 0.96, 1.52); // Clears Shilka turret & radar 360°!
      else if (isBm21Aim)   opticLocal = rotTur(0, 2.36, -2.05,  0.00, 1.24, 1.70); // Clears BM-21 cab & 40-tube rack!
      else if (aVid === "komodo_turret") opticLocal = rotTur(0, 2.15, -0.32,  0.42, 0.92, 0.85);
      else if (aVid === "komodo_std")    opticLocal = rotTur(0, 2.15, -0.22,  0.00, 0.82, 0.62);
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
    const baseRadius = (this.camMode === 2 ? 15.5 : (this.vehicle.spec.id === "pzkpfw_140a4" ? 12.6 : (this.vehicle.spec.id === "toyota_coaster" ? 10.8 : (this.vehicle.spec.id === "t72" ? 10.6 : (isGiant ? 12.2 : 8.2))))) * this.camZoom;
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
    if (this.world.getOverheadCeilingAt && this.vehicle && this.vehicle.pos) {
      const ceilVeh = this.world.getOverheadCeilingAt(this.vehicle.pos.x, this.vehicle.pos.z, this.vehicle.pos.y + 0.8);
      const ceilCam = this.world.getOverheadCeilingAt(camX + this.world.originX, camZ + this.world.originZ, this.vehicle.pos.y + 0.8);
      const ceilY = Math.min(ceilVeh, ceilCam);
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
