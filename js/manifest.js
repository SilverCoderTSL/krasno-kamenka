// ============================================================================
// KRASNO-KAMENKA — LAYERED MODULE MANIFEST & SEQUENTIAL BOOT LOADER
// Single source of truth for script dependency ordering and ?v= cache-busting.
// Uses async=false dynamic scripts so browsers download in parallel while
// executing in strict deterministic dependency order (zero bundler required).
// ============================================================================
(function () {
  "use strict";
  const VER = "32.36.6";
  window.__KK_MANIFEST_VER__ = VER;
  const _verFull = "v" + VER + " ONLINE";
  document.title = "Krasno-Kamenka Oblast " + _verFull + " — Oblast Free-Roam Edition";
  const _kicker = document.querySelector(".kk-boot-kicker");
  if (_kicker) _kicker.textContent = "KRASNO-KAMENKA OBLAST // " + _verFull;
  const _badge = document.querySelector(".sm-ver-badge");
  if (_badge) _badge.textContent = _verFull;

  const LAYERS = [
    // Layer 0: Core Services & Config
    [
      "js/core/event_bus.js",
      "js/core/combat_registry.js",
      "js/core/input_router.js",
      "js/core/state_containers.js",
      "js/config/world_and_map.js",
      "js/config/vehicles_and_parts.js",
      "js/config/vehicle_capabilities.js",
      "js/config/upgrade_registry.js",
      "js/config/weapons_and_planes.js",
      "js/tracks/registry.js"
    ],

    // Layer 1: World, Settlements, Islands & Race Tracks
    [
      "js/settlements.js",
      "js/town_npcs.js",
      "js/gas_stations.js",
      "js/zolotoy_city.js",
      "js/zolotoy_airport.js",
      "js/world/world_core.js",
      "js/world/road_river_network.js",
      "js/world/chunk_streamer.js",
      "js/world/mainland/settlements.js",
      "js/world/mainland/kamenka_hq_city.js",
      "js/world/outer_islands/ports_airports.js",
      "js/world/outer_islands/site140_arctic.js",
      "js/world/structures/elephants_foot_reactor.js",
      "js/world/structures/pepel_dead_farms.js",
      "js/world/structures/pepel_czd_airfield.js",
      "js/world/outer_islands/pepel140_chernograd.js",
      "js/world/tropika_archipelago/tropika_world.js",
      "js/world/tropika_archipelago/tropika_ruins.js",
      "js/world/zolotoy_savanna/savanna_infra.js",
      "js/world/zolotoy_savanna/zolotoy_city.js",
      "js/tracks/track_builder.js",
      "js/tracks/zolotoy_gp_circuit.js",
      "js/tracks/zolotoy_nordschleife.js",
      "js/tracks/tropika_rally_stage.js"
    ],

    // Layer 2: Weather, Audio, Particles & Projectiles
    [
      "js/weather.js",
      "js/audio/audio_core.js",
      "js/audio/audio_engines.js",
      "js/audio/audio_weapons.js",
      "js/audio/audio_aviation.js",
      "js/audio/audio_world_and_sfx.js",
      "js/particles.js",
      "js/core/projectiles.js"
    ],

    // Layer 3: Cockpits, Vehicle Builders & Ground Vehicles
    [
      "js/vehicles/cockpits/cockpit_core.js",
      "js/vehicles/cockpits/cockpit_tank.js",
      "js/vehicles/cockpits/nsx_typer.js",
      "js/vehicles/cockpits/gtr_r35.js",
      "js/vehicles/cockpits/toroferro_v10.js",
      "js/vehicles/cockpits/toroferro_v12.js",
      "js/vehicles/cockpits/gr_gt.js",
      "js/vehicles/cockpits/adder_vx.js",
      "js/vehicles/cockpits/porsche_dakar.js",
      "js/vehicles/cockpits/wrx.js",
      "js/vehicles/cockpits/evo.js",
      "js/vehicles/cockpits/dacia_sandero.js",
      "js/vehicles/cockpits/lambo_tractor.js",
      "js/vehicles/cockpits/btr80.js",
      "js/vehicles/cockpits/jeep_wrangler.js",
      "js/vehicles/cockpits/american_trucks_muscle.js",
      "js/vehicles/registry.js",
      "js/vehicles/builder_materials_and_helpers.js",
      "js/vehicles/builder_weapons_and_avatar.js",
      "js/vehicles/builder_vehicle_assembly.js",
      "js/avatar/avatar_builder.js",
      "js/vehicles/cars/amgeneral/humvee.js",
      "js/vehicles/cars/dacia/dacia_sandero.js",
      "js/vehicles/cars/dagger/adder_vx.js",
      "js/vehicles/cars/gaz/btr80.js",
      "js/vehicles/cars/hokura/nsx_typer.js",
      "js/vehicles/cars/jeep/jeep_wrangler.js",
      "js/vehicles/cars/kamaz/kamaz.js",
      "js/vehicles/cars/lamborghini/lambo_tractor.js",
      "js/vehicles/cars/lamborghini/toroferro_v10.js",
      "js/vehicles/cars/lamborghini/toroferro_v12.js",
      "js/vehicles/cars/landrover/rangerover.js",
      "js/vehicles/cars/maz/maz537.js",
      "js/vehicles/cars/mitsubishi/delica.js",
      "js/vehicles/cars/mitsubishi/evo.js",
      "js/vehicles/cars/nissan/gtr_r35.js",
      "js/vehicles/cars/nissan/patrol_y61.js",
      "js/vehicles/cars/pindad/harimau.js",
      "js/vehicles/cars/pindad/komodo.js",
      "js/vehicles/cars/porsche/porsche_dakar.js",
      "js/vehicles/cars/silver_directive/silver_directive_kit.js",
      "js/vehicles/cars/silver_directive/pzkpfw_140a4.js",
      "js/vehicles/cars/silver_directive/pzkpfw_140_2.js",
      "js/vehicles/cars/silver_directive/pzkpfw_maus_m.js",
      "js/vehicles/cars/silver_directive/pzkpfw_tiger_m.js",
      "js/vehicles/cars/silver_directive/pzkpfw_kingtiger_m.js",
      "js/vehicles/cars/tonk_museum/tonk_museum_kit.js",
      "js/vehicles/cars/tonk_museum/sherman_fury.js",
      "js/vehicles/cars/tonk_museum/t34_85.js",
      "js/vehicles/cars/tonk_museum/panther_g.js",
      "js/vehicles/cars/tonk_museum/tiger_131.js",
      "js/vehicles/cars/tonk_museum/centurion_mk13.js",
      "js/vehicles/cars/tonk_museum/t55.js",
      "js/vehicles/cars/tonk_museum/m48_patton.js",
      "js/vehicles/cars/tonk_museum/chieftain_mk10.js",
      "js/vehicles/cars/tonk_museum/leopard_1a5.js",
      "js/vehicles/cars/tonk_museum/challenger_2.js",
      "js/vehicles/cars/subaru/wrx.js",
      "js/vehicles/cars/suzuki/jimny.js",
      "js/vehicles/cars/toyota/fortuner.js",
      "js/vehicles/cars/toyota/gr_gt.js",
      "js/vehicles/cars/toyota/hilux.js",
      "js/vehicles/cars/toyota/lc100.js",
      "js/vehicles/cars/toyota/mega_cruiser.js",
      "js/vehicles/cars/toyota/toyota_coaster.js",
      "js/vehicles/cars/uaz/uaz452.js",
      "js/vehicles/cars/uvz/bm21.js",
      "js/vehicles/cars/uvz/shilka.js",
      "js/vehicles/cars/uvz/t72.js",
      "js/vehicles/cars/valford/stallion_gt.js",
      "js/vehicles/cars/valford/valford_v150.js",
      "js/vehicles/cars/valford/valford_tauron.js",
      "js/vehicles/cars/bowline/corsair_ss.js",
      "js/vehicles/cars/bowline/bowline_silvano1500.js",
      "js/vehicles/cars/bowline/bowline_malibay.js",
      "js/vehicles/trailer.js"
    ],

    // Layer 4: Naval (Modularized) & Aviation
    [
      "js/vehicles/boats/boat_core.js",
      "js/vehicles/boats/boat_mesh_builder.js",
      "js/vehicles/boats/lun_ekranoplan.js",
      "js/vehicles/boats/boat_radar_hud.js",
      "js/vehicles/boats/boat_combat.js",
      "js/vehicles/planes/plane_hardpoints.js",
      "js/vehicles/planes/plane_core.js",
      "js/vehicles/planes/plane_mesh_builder.js",
      "js/vehicles/planes/plane_cockpit_hud.js",
      "js/vehicles/planes/plane_combat.js",
      "js/vehicles/planes/plane_physics.js",
      "js/vehicles/planes/il76.js",
      "js/vehicles/planes/an225.js",
      "js/vehicles/planes/mi8.js",
      "js/vehicles/planes/mi24.js",
      "js/vehicles/planes/uh60_zolotoy.js",
      "js/vehicles/planes/ka52_dev.js"
    ],

    // Layer 5: Progression, Physics, AI, Cryptids, Bastion-140 & Network
    [
      "js/progression.js",
      "js/physics.js",
      "js/ai_entities.js",
      "js/hazards.js",
      "js/fat_ape_farm.js",
      "js/captain_slow_bar.js",
      "js/buttons_mesa.js",
      "js/military_camp.js",
      "js/skinwalker.js",
      "js/cryptids/cryptids_core.js",
      "js/cryptids/cryptids_meshes.js",
      "js/cryptids/wraith_mesh.js",
      "js/cryptids/wraith_audio.js",
      "js/cryptids/wraith_ai.js",
      "js/cryptids/cryptids_ai_and_fx.js",
      "js/ocean_cryptids.js",
      "js/savanna_mechas.js",
      "js/krasno_mechas.js",
      "js/ai_fortress.js",
      "js/north_islands.js",
      "js/network.js"
    ],

    // Layer 6: UI & HUD
    [
      "js/garage_blueprint.js",
      "js/ui/ui_icons.js",
      "js/ui/ui_keybinds.js",
      "js/map_ui.js",
      "js/start_menu.js",
      "js/ui/silhouette_cache.js",
      "js/ui/ui_core.js",
      "js/ui/ui_modals.js",
      "js/ui/ui_hud_and_radar.js"
    ],

    // Layer 7: KK.Game Coordinator & Boot Entry
    [
      "js/core/perf_recorder.js",
      "js/core/game_boot.js",
      "js/core/session_and_tutorial.js",
      "js/core/input_and_boarding.js",
      "js/core/garage_and_tuning.js",
      "js/core/police_and_wanted.js",
      "js/core/world_and_settings.js",
      "js/core/ballistics_and_armor.js",
      "js/core/vehicle_weapons_and_events.js",
      "js/core/game_loop_main.js",
      "js/core/game_camera_and_prompts.js",
      "js/tracks/race_timer.js",
      "js/live_trailer.js",
      "js/live_trailer_v2.js",
      "js/main.js"
    ]
  ];

  const parent = document.body || document.head || document.documentElement;
  for (let l = 0; l < LAYERS.length; l++) {
    const group = LAYERS[l];
    for (let i = 0; i < group.length; i++) {
      const s = document.createElement("script");
      s.src = `${group[i]}?v=${VER}`;
      s.async = false;
      parent.appendChild(s);
    }
  }
})();
