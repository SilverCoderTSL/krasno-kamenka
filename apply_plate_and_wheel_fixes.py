#!/usr/bin/env python3
import pathlib
import shutil
import sys

DEFAULT_TARGET = pathlib.Path("js/vehicles/builder_vehicle_assembly.js")
target = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_TARGET

if not target.exists():
    local_candidate = pathlib.Path("builder_vehicle_assembly.js")
    if local_candidate.exists():
        target = local_candidate
    else:
        print(f"Error: Could not find {target}", file=sys.stderr)
        sys.exit(1)

backup = target.with_suffix(target.suffix + ".bak")
shutil.copy2(target, backup)
src = target.read_text(encoding="utf-8")

# 1. Keep stallion_gt and corsair_ss out of front plates; set front plate Z slightly proud
no_front_old = (
    'const NO_FRONT_PLATE = new Set(["gtr_r35", "nsx_typer", "gr_gt", "adder_vx", '
    '"porsche_dakar", "wrx", "evo", "toroferro_v10", "toroferro_v12"]);'
)
no_front_new = (
    'const NO_FRONT_PLATE = new Set(["gtr_r35", "nsx_typer", "gr_gt", "adder_vx", '
    '"porsche_dakar", "wrx", "evo", "toroferro_v10", "toroferro_v12", '
    '"stallion_gt", "corsair_ss"]);'
)
if no_front_old in src and '"stallion_gt", "corsair_ss"' not in src:
    src = src.replace(no_front_old, no_front_new, 1)

front_anchor = '      dacia_sandero:  [0, 0.420, 2.081],'
front_addition = """      dacia_sandero:  [0, 0.420, 2.081],
      valford_tauron: [0, 0.415, 2.582],
      valford_v150:   [0, 0.575, 3.032],
      bowline_malibay:[0, 0.425, 2.442],
      bowline_silvano1500:[0, 0.555, 3.032],"""
if front_anchor in src and "valford_tauron: [0, 0.415, 2.582]," not in src:
    src = src.replace(front_anchor, front_addition, 1)

# 2. Rear plate Z pushed slightly outward (-Z) so it clears the rear recess/bumper
rear_anchor = '      dacia_sandero:  [0,     0.445, -2.069],'
rear_addition = """      dacia_sandero:  [0,     0.445, -2.069],
      stallion_gt:    [0,     0.550, -2.390],
      valford_tauron: [0,     0.420, -2.595],
      valford_v150:   [0,     0.490, -3.045],
      bowline_malibay:[0,     0.515, -2.452],
      bowline_silvano1500:[0, 0.480, -3.035],
      corsair_ss:     [0,     0.565, -2.430],"""
if rear_anchor in src and "stallion_gt:    [0,     0.550, -2.390]," not in src:
    src = src.replace(rear_anchor, rear_addition, 1)

# 3. Replace any earlier CAR_ARCH_Z override and use wa.def.z + wAlign.dz cleanly
arch_block_start = "          const CAR_ARCH_Z = {"
arch_block_end = "          const suspY = rawSuspY * wAlign.suspScale + wAlign.dy;"
if arch_block_start in src and arch_block_end in src:
    i0 = src.index(arch_block_start)
    i1 = src.index(arch_block_end) + len(arch_block_end)
    clean_wheel_block = """          const CAR_WHEEL_ALIGN = {
            stallion_gt:         { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            valford_v150:        { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            valford_tauron:      { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            corsair_ss:          { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            bowline_silvano1500: { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 },
            bowline_malibay:     { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 }
          };
          const wAlign = CAR_WHEEL_ALIGN[vehicleId] || { dx: 0.0, dy: 0.0, dz: 0.0, suspScale: 1.0 };
          const rawSuspY = (state.wheelOffsets && state.wheelOffsets[i] !== undefined) ? state.wheelOffsets[i] : -spec.restLength * 0.45;
          const suspY = rawSuspY * wAlign.suspScale + wAlign.dy;"""
    src = src[:i0] + clean_wheel_block + src[i1:]

mount_target_z = "          wa.mount.position.set(effWx + sideSign * wAlign.dx, wa.def.y + suspY, targetZ + wAlign.dz);"
mount_def_z = "          wa.mount.position.set(effWx + sideSign * wAlign.dx, wa.def.y + suspY, wa.def.z + wAlign.dz);"
if mount_target_z in src:
    src = src.replace(mount_target_z, mount_def_z, 1)

target.write_text(src, encoding="utf-8")
print(f"Updated {target} (backup saved at {backup})")
