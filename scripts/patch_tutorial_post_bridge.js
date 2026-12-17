const fs = require("fs");
const path = require("path");

const root = process.cwd();
const backupDir = "/tmp/kk_patch_backup";

const targets = [
  "js/physics.js",
  "js/core/session_and_tutorial.js"
];

function replaceExact(content, oldStr, newStr, label) {
  if (!content.includes(oldStr)) {
    throw new Error(`Could not find expected block for: ${label}`);
  }
  const occurrences = content.split(oldStr).length - 1;
  if (occurrences > 1) {
    throw new Error(`Expected 1 occurrence for ${label}, found ${occurrences}`);
  }
  return content.replace(oldStr, newStr);
}

// 1. Back up original files first
fs.mkdirSync(backupDir, { recursive: true });
for (const rel of targets) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing target file: ${rel}`);
  }
  fs.copyFileSync(full, path.join(backupDir, path.basename(rel)));
}

// 2. Patch js/physics.js so tutorialSensitiveDmg doesn't fire while on/before the bridge
let physics = fs.readFileSync(path.join(root, "js/physics.js"), "utf8");
physics = replaceExact(
  physics,
  `if (this.tutorialSensitiveDmg && impactSpd > 2.8) { this._wearPart(hitZone === "rear" ? "exhaustManifold" : "radiator", 16); this.emit("tutorial_first_dmg"); }`,
  `if (this.tutorialSensitiveDmg && impactSpd > 2.8 && !this._bridgeIntro && this.pos && this.pos.x > 540) { this._wearPart(hitZone === "rear" ? "exhaustManifold" : "radiator", 16); this.emit("tutorial_first_dmg"); }`,
  "physics.js tutorialSensitiveDmg post-bridge guard"
);
fs.writeFileSync(path.join(root, "js/physics.js"), physics, "utf8");

// 3. Patch js/core/session_and_tutorial.js with revamped copy & post-bridge trigger
let tut = fs.readFileSync(path.join(root, "js/core/session_and_tutorial.js"), "utf8");

tut = replaceExact(
  tut,
  `      this.showTutorialDialog([
        "* HA! Survived a Klaxon Stalker on your VERY FIRST BRIDGE and still delivered on time?! Certified Krasno-Division courier right here. All 31 towns, ports, airstrips & dealerships are unlocked!",
        "* This archipelago is 200 × 200 km: Zolotoy City's neon megacity (our rich southern sponsor), Ostrov Tropika, Site-140, Ocean Ports (barges & hovercraft), Airstrips (jets & VTOLs), and Town Armories.",
        "* Pro tip: if a Klaxon Stalker or a Skinwalker ever chases you, haul tail back to the Rust Basin — our 3 Krasno mechas love target practice. Check [O] Options → Field Manual anytime.",
        "* Keep the rubber side down, watch out for Militsiya, and if Mt. Vulkan starts walking... yeah, don't stop for selfies. Good luck out there, comrade!"
      ],`,
  `      this.showTutorialDialog([
        "* Clean delivery after a bridge ambush. You're officially on the Krasno roster — all 31 settlements, ports, airstrips, and dealers are open.",
        "* 200 × 200 km out here: Zolotoy City down south, Ostrov Tropika, Site-140, coastal barges/hovercraft, airstrips, and town armories.",
        "* If a Klaxon Stalker or Skinwalker locks onto you, fall back toward the Rust Basin where the Krasno mechas can back you up. [O] opens the Field Manual.",
        "* Watch your speed around Militsiya, keep an eye on the ridge line, and don't linger if Mt. Vulkan starts moving. Good hunting."
      ],`,
  "session_and_tutorial.js _completeTutorialStep4 dialog"
);

tut = replaceExact(
  tut,
  `      this.showTutorialDialog([
        "* Rise and shine, rookie! Welcome to Kamenka-Central HQ — yeah, we upgraded from a rusty shack to a whole Soviet city with our own Kremlin. Zolotoy's money, our concrete!",
        "* Your engine's already purring: [WASD] drives, [SPACE] handbrake, [V] cycles 2H/4H/4L, [C] swaps cameras, [I] kills/cranks ignition (remember that one...), and [Shift+F] bails out.",
        "* See that HQ Cargo Warehouse with the bouncing yellow arrow? Pull into the bay and hit [F] to grab your first milk run to Outpost East. Totally peaceful drive. Probably."
      ]);
    }
    if (this.tutorialStep === 2 && !this._tutTipShown && this.vehicle && Math.hypot(this.vehicle.pos.x, this.vehicle.pos.z) > 120) {
      this._tutTipShown = true;
      this.showTutorialDialog([
        "* Quick road rules: mud eats stock tires for breakfast (tap [V] for 4L + [2]/[3] diff locks), and Devil's Plank Bridge up ahead is held together by prayers and Soviet splinters.",
        "* Don't worry though — Rust Basin's the safest valley on the Mainland. Just roll across the bridge nice and easy and... wait, is my radio picking up static?"
      ]);
    }
    if (this.tutorialStep === 2 && !this._tutBridgeDone && !this._bridgeIntro && this.vehicle
      && this.vehicle.pos.x > 426 && this.vehicle.pos.x < 468 && Math.abs(this.vehicle.pos.z - 58) < 22) {
      this._startBridgeIntro();
    }
    if (this._bridgeIntro) {
      this._updateBridgeIntro(dt);
    }
    if (this.tutorialStep === 2 && !this._tutDmgTriggered && this.vehicle && this.vehicle.pos.x > 720) {
      this._triggerTutorialHoodStep();
    }`,
  `      this.showTutorialDialog([
        "* Morning, courier. Welcome to Kamenka-Central HQ — built on Zolotoy coin, Soviet rebar, and three mechas that don't clock out.",
        "* Controls you'll actually need: [WASD] to drive, [SPACE] handbrake, [V] for 2H/4H/4L, [C] camera, [I] ignition, and [Shift+F] to step out.",
        "* Hit the HQ Cargo Warehouse marked by the yellow arrow and press [F] to pick up the run to Outpost East. Keep it smooth."
      ]);
    }
    if (this.tutorialStep === 2 && !this._tutTipShown && this.vehicle && Math.hypot(this.vehicle.pos.x, this.vehicle.pos.z) > 120) {
      this._tutTipShown = true;
      this.showTutorialDialog([
        "* Heads up: deep mud chews up street tires fast — drop into 4L with [V] and lock diffs with [2]/[3] before it bogs you down.",
        "* Devil's Plank Bridge is straight ahead over the Krasnaya. Take it steady... wait. You hear that hum?"
      ]);
    }
    if (this.tutorialStep === 2 && !this._tutBridgeDone && !this._bridgeIntro && this.vehicle
      && this.vehicle.pos.x > 426 && this.vehicle.pos.x < 468 && Math.abs(this.vehicle.pos.z - 58) < 22) {
      this._startBridgeIntro();
    }
    if (this._bridgeIntro) {
      this._updateBridgeIntro(dt);
    }
    if (this.tutorialStep === 2 && this._tutBridgeDone && !this._bridgeIntro && !this._tutDmgTriggered
      && this.vehicle && this.vehicle.pos.x > 760) {
      this._triggerTutorialHoodStep();
    }`,
  "session_and_tutorial.js _updateTutorial dialogs & post-bridge trigger"
);

tut = replaceExact(
  tut,
  `    this._setBridgeIntroBanner("⚠ ACOUSTIC STALL! ENGINE DEAD — MASH [I] TO CRANK IGNITION!");
    this.showTutorialDialog([
      "* OH BLYAT—LOOK FRONT-LEFT ACROSS THE RIVER!!",
      "* A TOWERING KLAXON STALKER ON THE FAR BANK! Its siren fried your ignition — MASH [I] TO CRANK THE STARTER!!"
    ]);`,
  `    this._setBridgeIntroBanner("⚠ ACOUSTIC STALL! IGNITION DEAD — MASH [I] TO CRANK!");
    this.showTutorialDialog([
      "* HOLD UP — FRONT-LEFT ACROSS THE RIVER!",
      "* Klaxon Stalker on the far bank! That siren killed your spark — MASH [I] AND TURN IT OVER!"
    ]);`,
  "session_and_tutorial.js _startBridgeIntro banner & dialog"
);

tut = replaceExact(
  tut,
  `        this.showTutorialDialog([
          "* BOOOOOOM!! EAT SOVIET ROCKETS, YOU WALKING AIR-RAID SIREN! Haha, did you see that?!",
          "* Meet KRASNO-01 'Chasovoy' — he's waving you through! Three of those 42-meter mechas guard the Rust Basin (check your map [M]).",
          "* That thing killed your ignition! Press [I] right now to crank your engine back to life, then follow the yellow arrow to Outpost East!"
        ]);`,
  `        this.showTutorialDialog([
          "* DIRECT HIT! Grad rockets tore that thing right off the ridge.",
          "* That's KRASNO-01 'Chasovoy' covering your crossing. Two more heavy frames patrol the Rust Basin ([M] for map).",
          "* Hit [I] to fire your engine back up and push on to Outpost East."
        ]);`,
  "session_and_tutorial.js salvo wave dialog"
);

tut = replaceExact(
  tut,
  `    this.showTutorialDialog([
      "* CRUNCH! You clipped a boulder and bent your front tie-rod by 5° — feel that steering pull!",
      "* Pull over, press [F] to step out, walk to the front/engine bay, and press [F] to inspect & repair your bent tie-rod.",
      "* (Hold [X] anytime to view your live 3D X-Ray skeleton and spot bent or worn parts!)"
    ]);`,
  `    this.showTutorialDialog([
      "* *CLANG!* Caught a rock edge past the bridge — front tie-rod is tweaked ~5° off true. You'll feel the pull.",
      "* Stop clear of traffic, press [F] to hop out, walk to the front/engine bay, and press [F] to check and straighten it.",
      "* Tip: hold [X] anytime for 3D X-Ray if you want to spot bent or worn parts fast."
    ]);`,
  "session_and_tutorial.js _triggerTutorialHoodStep dialog"
);

fs.writeFileSync(path.join(root, "js/core/session_and_tutorial.js"), tut, "utf8");
console.log("Patched successfully. Backups saved in", backupDir);
